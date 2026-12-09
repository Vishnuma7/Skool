"""Extract VO paragraphs from the V05 prompts markdown, synthesise
temp British VO with edge-tts and write vo/timings.json (durations + word timings).
Usage: python -I vo/build_vo.py [--only S1_04]"""
import asyncio, json, re, sys, pathlib, subprocess
import edge_tts

ROOT = pathlib.Path(__file__).resolve().parent
SRC = ROOT.parents[1] / "Video_05/source/V05_Screen_Recording_Prompts.md"
FFPROBE = str(ROOT.parent / "bin/ffprobe")
VOICE, RATE = "en-GB-RyanNeural", "+0%"

# Whole-paragraph rewrites, read off the real screens captured 27-28 Nov 2026 (public/cap/*):
#  n8n Cloud sign-up is now email-first; run buttons are "Execute workflow" (by the trigger) / "Execute";
#  Claude Console lives at platform.claude.com (Keys, Spending & usage > Billing / Spend limits,
#  "Where does your code run?" > "Somewhere else", keys expire after 30 days by default);
#  the real 10-day email got firmer but did not ask to escalate; Odoo saas-19.5: "My Preferences" > "Security",
#  "Access Control" password check, "Create Key" with Scope RPC/MCP and Expires 1 Day/1 Month/1 Year/Never;
#  the real Odoo is brightleaf-supplies.
REWRITE: dict[str, str] = {
    "S1_02": "Type your work email and click Continue. I'm signing up as Sarah. Use an email you actually check, "
             "because n8n will send you a confirmation link. The cloud trial is free for fourteen days and you don't need "
             "a credit card to start.",
    "S2_07": "Now the Execute workflow button, right next to the trigger. Click it. Green ticks. That means each step ran "
             "successfully. And see \"1 item\" on the line? That's n8n telling you one piece of information travelled down "
             "the connection. Later, when Stocky reads ten products from Odoo, this will say \"10 items\".",
    "S3_01": "Our intern's brain will be Claude, made by a company called Anthropic. Claude is what we call an LLM, a large "
             "language model. In plain English: the intern's brain. Go to platform dot claude dot com. This is the Claude "
             "Console. It is NOT the normal Claude chat website. It's the developer side, where you get keys and pay for "
             "usage. Sign in with Google or with your email.",
    "S3_02": "The first time, it asks how you'll use the Claude API. Pick Individual if it's just you, or Organization if "
             "your team will share keys and billing. Then add your name, or your company's name.",
    "S3_03": "Before we make a key, let's add a little money. On the Buy credits page, I pick five dollars, the smallest "
             "amount. You'll also see an option called auto reload. Leave it OFF. Later, under Spending and usage, then "
             "Billing, you can check it: auto reload is off, so when the five dollars is used up, Claude simply stops. No "
             "surprises. Five dollars will comfortably carry you through the exercises in this course.",
    "S3_04": "Next, still in Spending and usage, open Spend limits. Here you can set a monthly spending limit, and an email "
             "alert before you reach it. I'll set the limit to ten dollars a month and an alert at five. This is your "
             "safety rail. Even if you build a workflow with a mistake that runs in a loop all night, it can't cost more "
             "than this number.",
    "S3_05": "Now the key itself. Click Keys, then Create key. Claude first asks where your code runs. n8n is a tool that "
             "needs a key, so pick \"Somewhere else\". Give the key a name that tells future-you where it's used. I'll call "
             "it \"n8n stocky brightleaf\". New keys expire after thirty days unless you change it, so note the date. Click "
             "Create key. And here's your key. It starts with \"sk-ant\". Read this message: you won't be able to view it "
             "again. If you close this window without copying it, it's gone, and you simply make a new one.",
    "S3_06": "Click Copy key. Now, don't paste it into a notepad, don't email it to yourself. We go straight to n8n and put "
             "it in the locked cabinet.",
    "S4_01": "Back in n8n, on the Overview page, click the \"Credentials\" tab. This is the locked key cabinet. Now click "
             "\"Create credential\".",
    "S4_02": "Search for \"Anthropic\", select it, and click \"Continue\". The field that matters is API Key. Paste your key "
             "here.",
    "S4_04": "Watch this. If I open it again, I can't see the key. Only dots. That's the whole point. From now on, any "
             "workflow can use \"Anthropic, BrightLeaf\", but nobody can read the key, not even me. If you ever need it "
             "again, you don't copy it from here. You create a new one in the Claude Console.",
    "S5_10": "Try that challenge yourself. When I changed the delay to ten days, the email got noticeably firmer. The "
             "subject line now says \"Delivery Update Needed\", the order became \"urgent\", and it thanked them for their "
             "prompt attention. Same recipe card, different facts, different email. That's the power of a good "
             "instruction. Now, one more key before we finish: the key to Odoo.",
    "S6_02": "Now click your profile picture in the top right, then \"My Preferences\". You've seen this screen before, in "
             "Video 3. Open the tab called \"Security\". And there's the button: \"Create API Key\". Click it.",
    "S6_03": "Odoo asks for your password first, to be sure it's really you. Then give the key a name. I'll write \"n8n "
             "Stocky\". Leave Scope on RPC, that's how n8n talks to Odoo. For Expires, pick a sensible length. I'll choose "
             "one year, so it lasts the whole course, and I'll write the expiry date in my Credentials Safety Log. Click "
             "\"Create Key\". Same rule as before: Odoo shows this key once. Copy it, and go straight to n8n.",
    "S6_04": "Back in n8n: \"Create credential\", search \"Odoo\", and select \"Odoo API\". This one has four fields. Think "
             "of it as a delivery address with four lines. Get any line wrong, and the waiter can't find the kitchen. You "
             "may also see a yellow note saying Odoo will retire this connection method in 2027. It works fine for this "
             "course, so carry on.",
}
FIXES: list[tuple[str, str]] = [
    ("My address is brightleaf-demo dot odoo dot com, so my database is called \"brightleaf-demo\".",
     "My address is brightleaf-supplies dot odoo dot com, so my database is called \"brightleaf-supplies\"."),
    # v3 review: capitals made the voice spell the word out ("I S", "O F F")
    ("This node IS the intern", "This node is the intern"),
    ("Leave it OFF", "Leave it off"),
    ("It is NOT the normal", "It is not the normal"),
]

def paragraphs():
    md = SRC.read_text(encoding="utf-8")
    blocks = re.findall(r"<!-- VOICEOVER START -->.*?```text\n(.*?)```", md, re.S)
    out = {}
    for s, b in enumerate(blocks, 1):
        for p, para in enumerate([x.strip() for x in b.split("\n\n") if x.strip()], 1):
            k = f"S{s}_{p:02d}"
            para = REWRITE.get(k, para)
            for a, c in FIXES:
                para = para.replace(a, c)
            out[k] = para
    return out

async def synth(key, text):
    com = edge_tts.Communicate(text, VOICE, rate=RATE, boundary="WordBoundary")
    words, audio = [], bytearray()
    async for ch in com.stream():
        if ch["type"] == "audio": audio += ch["data"]
        elif ch["type"] == "WordBoundary":
            words.append({"w": ch["text"], "t": ch["offset"]/1e7, "d": ch["duration"]/1e7})
    (ROOT / f"{key}.mp3").write_bytes(bytes(audio))
    (ROOT / f"{key}.txt").write_text(text, encoding="utf-8")
    dur = float(subprocess.check_output([FFPROBE, "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(ROOT / f"{key}.mp3")]))
    return {"text": text, "duration": round(dur, 3), "words": words}

async def main():
    only = sys.argv[2] if len(sys.argv) > 2 and sys.argv[1] == "--only" else None
    tj = ROOT / "timings.json"
    data = json.loads(tj.read_text(encoding="utf-8")) if (tj.exists() and only) else {}
    for k, t in paragraphs().items():
        if only and k != only: continue
        data[k] = await synth(k, t)
        print(k, data[k]["duration"])
    tj.write_text(json.dumps(data, indent=1), encoding="utf-8")
    fish = "\n\n".join(f"[{k}]\n{v['text']}" for k, v in sorted(data.items()))
    (ROOT.parents[1] / "Video_05/Edit").mkdir(exist_ok=True)
    (ROOT.parents[1] / "Video_05/Edit/VO_for_FishAudio.txt").write_text(encoding="utf-8", data=
        "Generate ONE audio file per block, named exactly as the [label] (e.g. S1_01.wav). Put them in _video_V05/vo/fish/.\n\n" + fish)
asyncio.run(main())
