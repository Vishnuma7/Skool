"""Free lesson: screen-section voice-over paragraphs -> temp British VO (edge-tts, en-GB-RyanNeural) + vo/timings.json
(durations + word timings), and the Fish Audio paste file. Wording = Intro_Long_Script.md SAY lines, adjusted to the real
demo captured 28 Nov 2026, plus the new ERP Time Drain Calculator mention (C_01) that was not said on camera.
Usage: python -I vo/build_vo_fl.py [--only K_03]"""
import asyncio, json, sys, pathlib, subprocess
import edge_tts

ROOT = pathlib.Path(__file__).resolve().parent
FFPROBE = str(ROOT.parent / "bin/ffprobe")
VOICE, RATE = "en-GB-RyanNeural", "+0%"

VO: dict[str, str] = {
    # 3 doors (screen)
    "D_01": "Every supply chain agent walks through one of three doors.",
    "D_02": "Door one is your ERP: the company's central filing cabinet, plus the rulebook. Stock levels, purchase orders, "
            "suppliers: it all lives here. This is Odoo, a free ERP we use in the course, but SAP, Oracle and NetSuite work "
            "the same way.",
    "D_03": "Door two is an API. An API is a waiter. You don't walk into the kitchen; you give your order, and the waiter "
            "brings back exactly what you asked for. I just asked a free weather service: what's the weather in Shenzhen "
            "right now? That's where two of BrightLeaf's suppliers are. No code. I opened a link.",
    "D_04": "Door three is a database: a super-organised Excel workbook. This is where the agent writes down everything it "
            "did, so there's always a paper trail. For beginners, a Google Sheet works perfectly.",
    "D_05": "Quick question: which door holds the data you copy most often? Your ERP, an outside website, or a spreadsheet? "
            "Most people say the ERP.",
    # NEW: the free activity (not said on camera)
    "C_01": "Want your own number? This lesson comes with a free ERP Time Drain Calculator. Here's Sarah's week: twelve hours, which is five hundred and seventy-six hours a year. Put in your own tasks and minutes, and it shows what copy-paste really costs you.",
    "C_02": "It's a free activity, attached to this lesson. Type in the yellow cells, and the blue cells do the maths for you. Then post your yearly hours in the comments. I read every one.",
    # Meet Stocky, live (screen)
    "K_01": "This is Stocky, BrightLeaf's inventory and procurement agent. Each box is one step, like a Lego block. No code "
            "anywhere. And this is the exact agent you build, step by step, in The ERP Agent Blueprint.",
    "K_02": "Let me ask it the question Sarah asks every single morning: what's running low, and who should I order from?",
    "K_03": "Watch. It went into Odoo, read the live stock, compared it with the reorder points, and answered in plain "
            "English. Four products are low. Safety gloves from SafeHands Co. in Monterrey, pallet jack wheels from Global "
            "Lift Parts in Shenzhen, and so on. It even suggests how many to order.",
    "K_04": "Now the important bit. I ask it to draft the purchase order for the gloves. It doesn't go and buy things. It "
            "emails Sarah for approval, and nothing happens until she clicks Approve.",
    "K_05": "One click. The draft is in Odoo, and the decision is logged in the sheet. Under a minute, start to finish. "
            "It used to take Sarah half her morning.",
    "K_06": "What you just watched is what you'll build. The ERP Agent Blueprint takes you from a blank screen to this exact workflow, step by step, without writing code. Because watching an agent work is one thing. Knowing how to build one yourself is a completely different skill.",
    "K_07": 'So how do you go from watching this agent work to building one yourself? Let me show you the exact path, from your first setup to a complete supply chain agent.',
    # Your path + what you get (screen)
    "P_01": "Right now, you're the one moving information between your ERP, Excel, and email. By the end of The ERP Agent Blueprint, you'll have built an agent that reads your stock, identifies what needs attention, prepares purchase orders, and waits for your approval. Here's how we get you from one to the other, step by step.",
    "P_02": "In the first three videos, you have your own free ERP running, loaded with real products, and you've called a "
            "live API from your browser.",
    "P_03": "By video 5, you've set up your no-code toolkit and your AI brain, and built your first working workflow.",
    "P_04": "By video 7, your agent reads your ERP, answers \"what's running low?\", and drafts purchase orders, only with "
            "your approval.",
    "P_05": "And by video 10, it scores supplier risk with weather and currency data, logs every decision, writes the Monday "
            "report on its own, and you've taken it live, safely.",
    "P_06": "Every step of the Blueprint is shown on screen, with activity files you can practise on as you build. You don't have to figure everything out yourself. Just follow the process and build your own agent, one step at a time.",
    "P_07": "And you won't be building alone. When you get stuck, bring it to our weekly live sessions. Copy our workflow "
            "templates instead of starting from blank. And every new course we release comes with your membership. The ERP "
            "Agent Blueprint is the first. It's not the last.",
}

async def synth(key, text):
    com = edge_tts.Communicate(text, VOICE, rate=RATE, boundary="WordBoundary")
    words, audio = [], bytearray()
    async for ch in com.stream():
        if ch["type"] == "audio": audio += ch["data"]
        elif ch["type"] == "WordBoundary":
            words.append({"w": ch["text"], "t": ch["offset"] / 1e7, "d": ch["duration"] / 1e7})
    (ROOT / f"{key}.mp3").write_bytes(bytes(audio))
    (ROOT / f"{key}.txt").write_text(text, encoding="utf-8")
    dur = float(subprocess.check_output([FFPROBE, "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(ROOT / f"{key}.mp3")]))
    return {"text": text, "duration": round(dur, 3), "words": words}

async def main():
    only = sys.argv[2] if len(sys.argv) > 2 and sys.argv[1] == "--only" else None
    tj = ROOT / "timings.json"
    data = json.loads(tj.read_text(encoding="utf-8")) if (tj.exists() and only) else {}
    for k, t in VO.items():
        if only and k != only: continue
        data[k] = await synth(k, t)
        print(k, data[k]["duration"])
    tj.write_text(json.dumps(data, indent=1), encoding="utf-8")
    fish = "\n\n".join(f"[{k}]\n{VO[k]}" for k in VO)
    out = ROOT.parents[2] / "Intro-Video-Launch/audio/Free_Lesson_VO_for_FishAudio.txt"
    out.write_text("Free lesson (long intro): screen-section voice-over. Generate ONE audio file per block, named exactly as the "
                   "[label] (e.g. D_01.wav), into ERP-Agent-Blueprint/_video_FL/vo/fish/.\n\n" + fish, encoding="utf-8")
    print("total", round(sum(v["duration"] for v in data.values()), 1), "s")
asyncio.run(main())
