"""Video 07 temp VO: screen-section paragraphs (from V07_Screen_Recording_Prompts.md, matched to the REAL Stocky answers),
spoken Pause & Think questions, and the two third-party voices in the Confident Intern story (Mr. Harrison, Jake).
Usage: <venv>/python -I vo/build_v06.py [--only KEY]"""
import asyncio, json, re, sys, pathlib, subprocess
import edge_tts
ROOT = pathlib.Path(__file__).resolve().parents[1]
VO = ROOT / 'vo07'; VO.mkdir(exist_ok=True)
SRC = ROOT.parent / 'Video_07/source/V07_Screen_Recording_Prompts.md'
FF = str(ROOT / 'bin/ffmpeg'); FP = str(ROOT / 'bin/ffprobe')
NARR = 'en-GB-RyanNeural'

# Wording matched to what Stocky really answered on screen (real n8n runs, 27 Nov).
FIXES = [
    # Real Odoo vendor id for Global Lift Parts is 12 (brightleaf-supplies.odoo.com).
    ('The number at the end, 14 in my case, is the vendor ID.', 'The number at the end, 12 in my case, is the vendor ID.'),
    # Real Claude output (27 Nov run): no lead time in the brief, so it explained where stock would land instead.
    ("Look at that. Clear, polite, and it even mentioned the 14-day lead time on its own.",
     "Look at that. Clear, polite, and it even worked out that this order brings the oil back up to eighty drums."),
    # Odoo filled in the vendor price on the line, but not a description.
    ('Odoo fills in the description and the vendor price by itself.', 'Odoo fills in the vendor price by itself.'),
]
EXTRA = {
    'PT1': "Pause and think. Look at your own job. Name one task that is green, just looking, one that is amber, preparing a draft, and one that is red, committing money. Which one would you hand to an intern first?",
    'S3_10q': "Pause and think. The Hydraulic Oil order is two thousand six hundred and forty-six dollars. Who at BrightLeaf should approve that, and why? Pause and decide before I show you.",
    'PT3': "Pause and think. What is your company's approval limit, and who signs above it? If you don't know, that's your first question to ask on Monday.",
}
CHAR = {}

def paragraphs():
    md = SRC.read_text(encoding='utf-8')
    blocks = re.findall(r'<!-- VOICEOVER START -->.*?```text\n(.*?)```', md, re.S)
    out = {}
    for s, b in enumerate(blocks, 1):
        for p, para in enumerate([x.strip() for x in b.split('\n\n') if x.strip()], 1):
            for a, c in FIXES: para = para.replace(a, c)
            out[f'S{s}_{p:02d}'] = para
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
        data[k] = await synth(k, t); print(k, data[k]['duration'])
    for k, (t, v, r, p) in CHAR.items():
        if only and k != only: continue
        (VO / f'{k.lower()}.json').write_text(json.dumps(await synth(k, t, v, r, p), indent=1)); print(k)
    tj.write_text(json.dumps(data, indent=1))
    keys = sorted(data, key=lambda k: (k[:2], k))
    edit = ROOT.parent / 'Video_07/Edit'; edit.mkdir(exist_ok=True)
    (edit / 'VO_for_FishAudio.txt').write_text(
        'Generate ONE audio file per block, named exactly as the [label] (e.g. S1_01.wav). Put them in _video/vo07/fish/.\n'
        'Mr. Harrison and Jake (third-party voices) are NOT in this list.\n\n' + '\n\n'.join(f'[{k}]\n{data[k]["text"]}' for k in keys))
asyncio.run(main())
