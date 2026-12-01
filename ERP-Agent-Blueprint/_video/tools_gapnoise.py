"""Find (and optionally silence) noise in the pauses between spoken words of on-camera clips.
usage: python tools_gapnoise.py VV [--apply] [TH_dB]
Uses whisper word timings (src/data/wordsVV.json). A pause is any gap > 0.3 s between words (plus clip head/tail).
Noisy pauses (peak above TH, default -42 dBFS) are attenuated to room-tone level (-30 dB) with 40 ms fades,
keeping 90 ms after a word ends and 70 ms before the next starts. Originals backed up to work/vVV/oncam_pre_gap/."""
import sys, json, pathlib, subprocess, shutil
import numpy as np
ROOT = pathlib.Path(__file__).resolve().parent
V = sys.argv[1]; APPLY = '--apply' in sys.argv
TH = float(next((a for a in sys.argv[2:] if a != '--apply'), -42))
FF, FP = str(ROOT / 'bin/ffmpeg'), str(ROOT / 'bin/ffprobe')
SR = 16000
words = json.loads((ROOT / f'src/data/words{V}.json').read_text())
OC = ROOT / f'work/v{V}/oncam'; BAK = ROOT / f'work/v{V}/oncam_pre_gap'
report = {}
for c in sorted(words, key=int):
    src = OC / f'{c}.mp4'
    if not src.exists(): continue
    raw = subprocess.run([FF, '-v', 'error', '-i', str(src), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout
    x = np.frombuffer(raw, dtype=np.float32); dur = len(x) / SR
    ws = sorted([(w[1], w[2]) for w in words[c]])
    edges = [(0.0, ws[0][0])] + [(ws[i][1], ws[i + 1][0]) for i in range(len(ws) - 1)] + [(ws[-1][1], dur)] if ws else [(0, dur)]
    bad = []
    for a, b in edges:
        a2, b2 = a + 0.09, b - 0.07
        if b2 - a2 < 0.2: continue
        seg = x[int(a2 * SR):int(b2 * SR)]
        if not len(seg): continue
        # 20 ms windows: peak RMS
        n = int(0.02 * SR); m = len(seg) // n
        if m == 0: continue
        rms = np.sqrt((seg[:m * n].reshape(m, n) ** 2).mean(1) + 1e-12)
        pk = 20 * np.log10(rms.max())
        if pk > TH: bad.append([round(a2, 2), round(b2, 2), round(float(pk), 1)])
    if bad: report[c] = bad
    if APPLY and bad:
        BAK.mkdir(exist_ok=True)
        if not (BAK / f'{c}.mp4').exists(): shutil.copy(src, BAK / f'{c}.mp4')
        # piecewise gain: -30 dB inside bad gaps with 40 ms ramps
        expr = '*'.join(f"(1-0.968*clip(min((t-{a})/0.04,({b}-t)/0.04),0,1))" for a, b, _ in bad)
        tmp = OC / f'{c}.gap.mp4'
        subprocess.run([FF, '-v', 'error', '-y', '-i', str(BAK / f'{c}.mp4' if (BAK / f'{c}.mp4').exists() else src), '-c:v', 'copy',
                        '-af', f"volume='{expr}':eval=frame", '-c:a', 'aac', '-b:a', '256k', '-movflags', '+faststart', str(tmp)], check=True)
        tmp.replace(src)
for c, b in report.items(): print(c, len(b), b[:6])
print('clips with noisy pauses:', len(report), 'total pauses:', sum(len(b) for b in report.values()))
(ROOT / f'work/v{V}/gapnoise.json').write_text(json.dumps(report, indent=1))
