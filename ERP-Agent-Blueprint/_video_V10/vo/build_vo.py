"""Extract VO paragraphs from the V10 prompts markdown, synthesise
temp British VO with edge-tts and write vo/timings.json (durations + word timings).
Usage: python -I vo/build_vo.py [--only S1_04]"""
import asyncio, json, re, sys, pathlib, subprocess
import edge_tts

ROOT = pathlib.Path(__file__).resolve().parent
SRC = ROOT.parents[1] / "Video_10/source/V10_Screen_Recording_Prompts.md"
FFPROBE = str(ROOT.parent / "bin/ffprobe")
VOICE, RATE = "en-GB-RyanNeural", "+0%"

# Whole-paragraph rewrites, read off the real screens captured 1 Dec 2026 (public/cap/*):
#  Odoo 20 user form: Role (Light / User / Administrator) + per-app dropdowns (Supply Chain: Purchase, Inventory);
#  Change Password lives in the gear menu and Odoo first asks the admin to confirm their own password;
#  bot key: My Preferences > Security > Create API Key, Scope RPC, Expires 1 Day / 1 Month (normal users max 1 month);
#  a NEW n8n credential "Odoo – Stocky Bot (LIVE)" (the Video 5 one is kept); the live lock test asks for sales ORDERS
#  (the bot can read invoices, there just aren't any); Claude Console: Spending & usage > Spend limits;
#  n8n 2.x: "Publish", and an error workflow must be published before it can be picked; Download = "Export JSON".
REWRITE: dict[str, str] = {
    "S1_04": "Now the Access Rights tab, the most important screen in this video. First, the Role: User, not Administrator. "
             "Then, under Supply Chain: Purchase, User. Inventory, User. Everything else stays at No. No Sales, no "
             "Accounting, no Employees. If someone ever tricked Stocky into \"show me everyone's salaries\" or \"delete all "
             "customers\", Odoo itself would say no. The rule isn't just in the prompt. It's in the lock.",
    "S1_05": "I give the bot a long password from the gear menu, Change Password. Odoo asks for my own password first, to be "
             "sure it's really me. On a paid Odoo plan, an extra user may cost a licence seat, so check with whoever "
             "manages Odoo. On your trial, it's free.",
    "S1_07": "Now the bot's own key card. In a private window, I log in as Stocky Bot, click the avatar, My Preferences, "
             "Security, Create API Key. Odoo asks for the bot's password, then I name the key \"n8n Stocky 2026-12\", so I "
             "know where it's used and when it was made. Scope: RPC. And notice the expiry: a normal user's key can last "
             "one month at most. Create Key, and copy it. Odoo shows it only once.",
    "S1_08": "In n8n, I open Credentials and create a new Odoo credential: the same site address, the bot's username, the "
             "new key and the same database. I call it \"Odoo, Stocky Bot, LIVE\". Save. Green tick, connection tested. "
             "Every Stocky workflow uses this one credential, so they're all on the safe key card.",
    "S1_09": "Let's test the lock. I ask Stocky for last month's sales orders. And it can't. Odoo says no, and Stocky tells me "
             "it doesn't have access to sales data. Not because it chose to behave, but because the door is locked. That's "
             "what safe looks like.",
    "S2_02": "Rule two: rotate them. Hotels change key cards when a guest leaves. Odoo even forces it here: the bot's key "
             "expires after a month, so you rotate it every month, or the same day someone with access leaves the team. "
             "It takes five minutes.",
    "S2_03": "Here's the five-minute rotation. As the bot, I make a new key, \"n8n Stocky 2027-01\". I paste it into the n8n "
             "credential, save, test. Green tick. Only then do I go back to Odoo and delete the old key with the Delete "
             "button. New one first, old one last, so Stocky never goes offline.",
    "S2_05": "Now money. The AI brain charges by usage, a tiny amount per question. Tiny, unless something loops. So in the "
             "Claude Console, under Spending and usage, Spend limits, I set a monthly spend limit of twenty dollars, with "
             "an email alert at ten. On OpenAI it's the same idea under Settings, Limits. Now the worst case is twenty "
             "dollars, not a nasty surprise.",
    "S2_06": "Inside n8n, the AI Agent node has an option called Max Iterations. Add Option, Max Iterations. It caps how "
             "many times the agent can use a tool in one run. I set it to ten. A confused intern can't run in circles "
             "forever.",
    "S3_01": "Rule one of going live: never practise on the real thing. On a paid Odoo plan, you go to odoo dot com, My "
             "Databases, click the gear next to your database and choose Duplicate, then tick \"For testing purposes\". "
             "That switches off outgoing emails and scheduled jobs in the copy, so a test can't accidentally email a real "
             "supplier. On a free trial like ours, that option isn't there: the gear only shows Domain Names, Tags, Hide and "
             "Manage. So for now, the trial itself is our sandbox. Before your company goes live, ask your Odoo admin for a "
             "test copy.",
    "S3_02": "In n8n, the test system gets its own credential, with TEST in capital letters in its name. So now we have two: "
             "LIVE and TEST. Whenever I'm trying something new, the workflow points at TEST. Only when it passes do I switch "
             "it to LIVE.",
    "S3_06": "Let's prove it works. One detail: the Error Trigger only fires for automatic runs, not when you click Execute. "
             "So I make a TEST copy of the reorder check, break its key on purpose, set the schedule to every minute, and "
             "publish it. A minute later, the run fails at Get Products with \"Access Denied\", and the alarm goes off. "
             "Sarah's inbox: \"ALERT: Stocky failed. Step that failed: Get Products. Error: Access Denied.\" Perfect. I "
             "unpublish the copy and fix the key. Now Sarah hears about problems before anyone else does.",
    "S3_03":"Now the smoke alarm. Things will fail sometimes. The Odoo trial expires, a password changes, Google is having "
             "a bad day. That's normal. What's not okay is finding out from Mr. Harrison on Monday that the report never "
             "came. So I create a new workflow called \"Stocky, Error Alerts\", click Add first step, and add an Error "
             "Trigger. This doorbell rings whenever any other workflow fails.",
    "S3_05": "Now I connect the alarm to every Stocky workflow. In each one, the three-dot menu, Settings, Error Workflow, "
             "pick \"Stocky, Error Alerts\", Save. One catch: n8n only lets you pick an alarm that's already published, so "
             "publish Error Alerts first. Four workflows, about one minute.",
    "S4_01": "Time to go live. Here are all our workflows. In n8n, a workflow with a schedule only runs by itself when it's "
             "published. In older versions this switch was called Active. I publish the Error Alerts first, so the alarm "
             "is on before anything else starts. Then the reorder check, the risk check, the Monday report and the chat.",
    "S4_02": "Now, versioning. Before you edit a workflow that's working, always make a copy. Three dots, Duplicate, and I "
             "name it with the word BACKUP and today's date. I leave the backup unpublished. I also click Export JSON, "
             "which downloads the whole recipe card as one small file, and keep it in a Google Drive folder called "
             "\"Stocky Backups\". If an edit goes wrong, I can be back to the working version in thirty seconds.",
}
FIXES: list[tuple[str, str]] = [
    ("Stocky \ufffd Error Alerts", "Stocky, Error Alerts"), ("Stocky – Error Alerts", "Stocky, Error Alerts"),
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
    (ROOT.parents[1] / "Video_10/Edit").mkdir(exist_ok=True)
    (ROOT.parents[1] / "Video_10/Edit/VO_for_FishAudio.txt").write_text(encoding="utf-8", data=
        "Generate ONE audio file per block, named exactly as the [label] (e.g. S1_01.wav). Put them in _video_V10/vo/fish/.\n\n" + fish)
asyncio.run(main())
