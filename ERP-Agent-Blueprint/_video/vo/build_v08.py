"""Video 08 temp VO (en-GB-RyanNeural, later swapped for Fish Audio).
Screen-section paragraphs follow V08_Screen_Recording_Prompts.md, rewritten where the live data of 1 Dec 2026 differs
(the script's numbers were captured on 17 Nov 2026; the script says to use your own live numbers).
Usage: <venv>/python -I vo/build_v08.py [--only KEY]"""
import asyncio, json, re, sys, pathlib, subprocess
import edge_tts
ROOT = pathlib.Path(__file__).resolve().parents[1]
VO = ROOT / 'vo08'; VO.mkdir(exist_ok=True)
SRC = ROOT.parent / 'Video_08/source/V08_Screen_Recording_Prompts.md'
FF = str(ROOT / 'bin/ffmpeg'); FP = str(ROOT / 'bin/ffprobe')
NARR = 'en-GB-RyanNeural'

S1 = [
    "Remember from Video 3, an API is a waiter. You don't walk into the kitchen; you give your order to the waiter and they bring back exactly what you asked for. Today we're visiting three new restaurants. And here's the lovely part: none of them asks for a key card. No sign-up, no API key, no credit card. You can test all three right now in your browser.",
    "First, weather, from a service called Open-Meteo. Let me read this web address like a restaurant order. \"forecast\" is the menu. Latitude 22.54, longitude 114.06: that's the map pin for Shenzhen. \"daily equals precipitation sum, wind speed max\" means: for each day, tell me total rain and the strongest wind. \"timezone equals auto\" means use Shenzhen's local time. And \"forecast days equals 7\" means the next week.",
    "And here's the answer, a labelled shopping list. Tick pretty-print and it's easy to read. Rain for the next seven days, in millimetres: zeros, with less than one millimetre on two of the days. Wind, in kilometres per hour: between ten and eighteen, nowhere near forty. That's a calm week in Shenzhen. For comparison, a typhoon brings winds of 120 kilometres an hour and more, and 100-plus millimetres of rain in a day.",
    "Here are the map pins for all five BrightLeaf supplier cities. Shenzhen, Dubai, Monterrey in Mexico, Chicago, and Columbus, right here at home. Notice the minus signs on the longitudes for the three American cities: minus just means west of London. You find these by searching the city name plus the word \"coordinates\". They're in your activity file too, so no need to write them down.",
    "Second window: currency, from a service called Frankfurter. You met it in Video 3, and remember, the restaurant moved: the old frankfurter dot app address now forwards to frankfurter dot dev, so that's the one we use. \"latest\", from USD, to the Chinese yuan and the Mexican peso. Our Columbus and Chicago suppliers bill in dollars, so they need no exchange rate at all. And the answer: one US dollar buys 6.65 yuan and 19.70 pesos. The date says the 30th of November, because the rates are published once per working day. Now, did you notice I didn't ask for the UAE dirham, AED, for our Dubai supplier?",
    "That's on purpose. As we said in Video 3, an API only serves what its kitchen stocks. Frankfurter uses the European Central Bank's reference rates, and the ECB doesn't publish the dirham, so it isn't on the menu. And it turns out we don't need it, because the UAE dirham is pegged to the US dollar at about 3.67 dirhams per dollar, and has been since 1997. It basically never moves. So for Gulf Lubricants in Dubai, dollar-to-dirham currency risk is zero. That's the kind of thing an experienced buyer knows, and we'll teach it to Stocky.",
    "Swap \"latest\" for a date, and you get the rate on that day. I asked for the 1st of November, thirty days ago. That was a Sunday, and there are no rates at weekends, so it gives me Friday, the 30th of October. Back then the dollar bought 18.91 pesos. Today it buys 19.70. That's a move of about 4.2% in a month, a big one. The yuan barely moved at all. Keep those numbers in mind.",
    "Third window: public holidays, from Nager.Date. The address is the year, 2026, and the country code, CN for China. Back comes the list: New Year, Chinese New Year on the 17th of February, Labour Day, Dragon Boat Festival, Mid-Autumn Festival on the 25th of September, and National Day on the 1st of October.",
    "Change CN to US: Thanksgiving on the 26th of November, and Christmas on the 25th of December. MX for Mexico: Revolution Day on the 16th of November, and Christmas again. Now watch. AE for the UAE. Nothing comes back. Not an error, just an empty answer. Nager.Date doesn't cover every country, and the UAE isn't on its list today. That's real life with free tools. So for the UAE, we'll give Stocky a short holiday list in its rulebook instead. Good agents work around gaps; they don't pretend.",
]
S3 = [
    "Here's Stocky from Video 6. I've duplicated it and called it \"Stocky, Risk Radar\", so the original stays safe. You can see the brain, the memory and the three Odoo tools hanging underneath the agent. Today we hang three more tools there.",
    "Click the plus under Tool, search HTTP, and choose HTTP Request Tool. This is a waiter that the agent can call whenever it decides it needs to. That's the big difference from a normal workflow step. We don't say \"call the weather at step 3\". We give Stocky the waiter's phone number, and Stocky decides when to call.",
    "Name it \"get weather\". Then the description, which is the most important box on this screen. This is how Stocky knows what the tool is for. Write it like you're briefing the intern: \"Gets the seven-day weather forecast for one supplier city. Give it the latitude and longitude. Returns daily rain and maximum wind.\"",
    "Method: GET, which just means \"fetch me something\". URL: the Open-Meteo forecast address, only up to the word \"forecast\". We'll add the rest as separate fields so it's easy to read.",
    "Switch on \"Send Query Parameters\". These are the blanks on the order form. Add \"latitude\", and instead of typing a number, click this little sparkle button: \"Let the model define this parameter\". The box now says \"Defined by agent\": Stocky fills in this blank itself, depending on which city it's checking. Same for longitude. The other three never change, so we type them in: daily, precipitation sum comma wind speed 10m max. Timezone, auto. Forecast days, seven.",
    "Let's test it. Execute step, and n8n asks for the values Stocky would normally fill in. Let's use Dubai: 25.20 and 55.27. And back comes Dubai's week. Practically no rain, about a millimetre on a single day, and light wind. Exactly what you'd expect in December.",
    "If you're curious what the sparkle button did, it wrote a little placeholder that says \"the AI fills this in\". You never need to type it yourself. One tool down, two to go.",
]
S4 = [
    "Second tool: get exchange rates. The description tells Stocky three things: what it gets, how to ask for today or for a past date, and, importantly, not to ask for the dirham, and why. If we don't say that, Stocky might order something the kitchen doesn't stock and think the tool is broken.",
    "For the URL, paste this from the activity file. The part in curly brackets is the same placeholder the sparkle button makes. It means \"Stocky, fill in the date here: either the word latest, or a date\". Then two fixed blanks: from, USD; to, CNY comma MXN.",
    "Test with \"latest\". 6.65 yuan, 19.70 pesos. Working.",
    "Third tool: get public holidays. Again, the description says what's covered and what isn't. And the URL has two blanks for Stocky to fill: the year and the country code.",
    "Let's test with next year: 2027, China. And there it is: Chinese New Year, 6th of February 2027. If you buy from China, put that date in your calendar right now. Factories often close for two to three weeks around it, not just the official days.",
    "Zoom out and look at Stocky now. One brain, one memory, and six tools: the three Odoo tools inside the building, and three windows to the outside world. No code, and no API keys to manage for any of the new ones.",
]
S5 = [
    "Now the rulebook. Open the agent, Options, System Message, and paste this in. It's in your activity file. Let me walk you through it, because it's all plain English. First, today's date: that little placeholder fills in today automatically, so Stocky knows what \"next 30 days\" means. Then the six suppliers, with their cities, map pins, currencies and longest lead times. Then the scoring rules we just agreed on. Then the holidays the API can't give us, for the UAE. And then the rules of behaviour. Use the tools, never invent a number. If something fails, say so. Give me a table, then one plain sentence for anything medium or high, or for the top scorer if everything is low. And always end with \"guidance, not truth\".",
    "Let's try it. Open chat. \"Good morning Stocky. Give me today's supplier risk scores.\"",
    "Watch the logs. This is the bit I love. Stocky called the weather tool five times, once per city. It didn't call it twice for Shenzhen, even though two suppliers are there. It called the holiday tool three times, for China, Mexico and the US, and skipped the UAE, because it knows the UAE isn't covered. And it called the currency tool twice: today, and thirty days ago. Nobody told it that order. It worked it out from the descriptions.",
    "Click any line and you see exactly what Stocky sent. Here: latitude 22.54, longitude 114.06. That's Shenzhen. And here, the currency tool asked for \"latest\", then the 1st of November. These logs are your receipts. You can always check exactly what the agent looked at.",
    "And here's the answer, about twenty seconds later. Calm weather everywhere this week. The Shenzhen suppliers score two, low, purely because of their long lead times. Gulf Lubricants gets two holiday points for UAE National Day, on the 2nd and 3rd of December, straight from our written list. And Christmas Day adds a point for Mexico and the US.",
    "And one supplier stands out: SafeHands Co. in Monterrey. Four out of ten, MEDIUM. Why? The peso moved about 4.2% in thirty days, the same move we saw in the browser. So the sentence is: place or lock in orders early, and check whether the price is fixed in dollars. That's a buyer's sentence. And notice: Stocky even shows its working, and its own judgement calls, then ends exactly as instructed. Guidance, not truth.",
    "Now, one medium supplier is useful, but let's test the alarm properly. Let's run a fire drill. A fire drill is when you feed the agent a pretend emergency to check it reacts properly, the same way you'd test a smoke alarm.",
    "I'll type: \"Fire drill. Pretend today is the 24th of September 2026. Use the real holiday and currency tools. For weather, assume Shenzhen shows 110 kilometres an hour of wind and 140 millimetres of rain on the 29th and 30th. Score Shenzhen BrightTech.\" This is the exact week from Sarah's story.",
    "Look at the logs this time: just two calls, both to the currency tool, for the 25th of August and the 24th of September. No weather call, because we gave it the weather. And no holiday call either: it already had China's 2026 holidays from the morning run, in its memory.",
    "Eight out of ten. HIGH. And read the reasons. Weather three: typhoon strength. Holiday three: the Mid-Autumn Festival on the 25th, then National Day on the 1st of October, which starts Golden Week. Currency zero: the yuan moved about 0.1%. And lead time two: twenty-eight days.",
    "And then the advice Sarah needed back in September. The factory could be out of action from about the 29th of September to the 7th of October or later. So: place any urgent LED light orders now, before the storm, ask about air freight or a backup supplier, and check whether current stock covers the gap. That's not the agent taking over. That's the agent making sure Sarah never gets surprised again.",
]
EXTRA = {
    'PT5': "Pause and think. Stocky says: place any urgent orders now, before the storm. Before you act on that, what would you check?",
}

def paragraphs():
    md = SRC.read_text(encoding='utf-8')
    blocks = re.findall(r'<!-- VOICEOVER START -->.*?```text\n(.*?)```', md, re.S)
    s2 = [x.strip() for x in blocks[1].split('\n\n') if x.strip()]
    out = {}
    for s, paras in ((1, S1), (2, s2), (3, S3), (4, S4), (5, S5)):
        for p, para in enumerate(paras, 1): out[f'S{s}_{p:02d}'] = para
    out.update(EXTRA)
    return out

async def synth(key, text, voice=NARR, rate='+0%', pitch='+0Hz'):
    com = edge_tts.Communicate(text, voice, rate=rate, pitch=pitch, boundary='WordBoundary')
    audio, words = bytearray(), []
    async for ch in com.stream():
        if ch['type'] == 'audio': audio += ch['data']
        elif ch['type'] == 'WordBoundary': words.append({'w': ch['text'], 't': ch['offset'] / 1e7, 'd': ch['duration'] / 1e7})
    out = VO / f'{key}.mp3'; raw = VO / f'{key}.raw.mp3'; raw.write_bytes(bytes(audio))
    subprocess.run([FF, '-v', 'error', '-y', '-i', str(raw), '-af', 'highpass=f=70,loudnorm=I=-16:TP=-1.5:LRA=9,aresample=48000', '-c:a', 'libmp3lame', '-q:a', '2', str(out)], check=True)
    raw.unlink()
    (VO / f'{key}.txt').write_text(text, encoding='utf-8')
    dur = float(subprocess.check_output([FP, '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(out)]))
    return {'text': text, 'duration': round(dur, 3), 'words': words}

async def main():
    only = sys.argv[sys.argv.index('--only') + 1] if '--only' in sys.argv else None
    tj = VO / 'timings.json'
    data = json.loads(tj.read_text()) if tj.exists() else {}
    for k, t in paragraphs().items():
        if only and k != only: continue
        if not only and k in data and data[k]['text'] == t: continue
        data[k] = await synth(k, t); print(k, data[k]['duration'], flush=True)
    tj.write_text(json.dumps(data, indent=1))
    keys = sorted(data, key=lambda k: (k[:2], k))
    edit = ROOT.parent / 'Video_08/Edit'; edit.mkdir(exist_ok=True)
    (edit / 'VO_for_FishAudio.txt').write_text(
        'Generate ONE audio file per block, named exactly as the [label] (e.g. S1_01.wav). Put them in _video/vo08/fish/.\n\n'
        + '\n\n'.join(f'[{k}]\n{data[k]["text"]}' for k in keys))
asyncio.run(main())
