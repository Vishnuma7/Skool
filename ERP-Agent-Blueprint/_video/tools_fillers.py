"""Find filler sounds ('aaa', 'uh') between words: voiced gaps after a word's estimated end, each checked by
transcribing the gap alone. usage: python tools_fillers.py vc2 <clips...>"""
import numpy as np, wave, sys, subprocess, pathlib, json
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from tools_words import words_of
ROOT = pathlib.Path(__file__).resolve().parent
FF = str(ROOT / 'bin/ffmpeg'); WH = ROOT / 'whisper.cpp'
V = sys.argv[1]; clips = sys.argv[2:]
TMP = ROOT / f'work/{V}/fill'; TMP.mkdir(parents=True, exist_ok=True)
cj = json.loads((ROOT / f'work/{V}/clips.json').read_text())
for c in clips:
    src = ROOT / f'work/{V}/oncam/{c}.mp4'; wav = TMP / f'{c}.wav'
    subprocess.run([FF, '-v', 'error', '-y', '-i', str(src), '-vn', '-ac', '1', '-ar', '16000', '-c:a', 'pcm_s16le', str(wav)], check=True)
    w = wave.open(str(wav)); x = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768
    hop = 320; n = len(x) // hop
    db = np.array([20 * np.log10(np.sqrt((x[i*hop:(i+1)*hop] ** 2).mean()) + 1e-9) for i in range(n)])
    ws = [w for w in words_of(ROOT / f'work/{V}/tx/{c}.json') if not w[0].startswith('[') and w[0] not in ('-', ']', 'Silence')]
    lo, hi = cj[c]['from'], cj[c]['to']
    for i in range(len(ws) - 1):
        s0, s1 = ws[i][1], ws[i + 1][1]
        a = s0 + 0.07 * len(ws[i][0]) + 0.15; b = s1 - 0.06
        if b - a < 0.3 or a < lo or b > hi: continue
        seg = db[int(a / 0.02):int(b / 0.02)]; vf = (seg > -40).mean()
        if vf < 0.35: continue
        snip = TMP / f'{c}_{a:.2f}.wav'
        subprocess.run([FF, '-v', 'error', '-y', '-f', 'lavfi', '-t', '0.5', '-i', 'anullsrc=r=16000:cl=mono', '-ss', f'{a:.2f}', '-t', f'{b - a:.2f}', '-i', str(wav),
                        '-f', 'lavfi', '-t', '0.5', '-i', 'anullsrc=r=16000:cl=mono', '-filter_complex', '[0:a][1:a][2:a]concat=n=3:v=0:a=1', '-c:a', 'pcm_s16le', str(snip)], check=True)
        r = subprocess.run([str(WH / 'main'), '-m', str(WH / 'ggml-medium.en.bin'), '-f', str(snip), '-np', '-nt', '-t', '8', '--prompt', 'Umm, uh, aah, hmm.'], capture_output=True, text=True).stdout.strip().replace('\n', ' ')
        print(f'clip {c} {a:7.2f}-{b:7.2f} ({b - a:.2f}s) voiced {vf:.0%}  "{ws[i][0]}" -> "{ws[i + 1][0]}"  heard: [{r}]', flush=True)
