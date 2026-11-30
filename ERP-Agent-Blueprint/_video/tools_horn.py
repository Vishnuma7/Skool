"""Find horn-like tonal noises (steady narrow-band tones 1.8-4 kHz) in on-camera clips.
usage: python tools_horn.py 06 [clip ...]  -> prints candidate intervals (clip seconds) and writes work/vNN/horns.json"""
import sys, json, subprocess, pathlib
import numpy as np
ROOT = pathlib.Path(__file__).resolve().parent
V = sys.argv[1]
FF = str(ROOT / 'bin/ffmpeg')
SR, N, HOP = 16000, 2048, 256
words = json.loads((ROOT / f'src/data/words{V}.json').read_text())
clips = sys.argv[2:] or sorted(words, key=int)
out = {}
for c in clips:
    raw = subprocess.run([FF, '-v', 'error', '-i', str(ROOT / f'work/v{V}/oncam/{c}.mp4'), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout
    x = np.frombuffer(raw, dtype=np.float32)
    if len(x) < N: continue
    win = np.hanning(N)
    frames = np.lib.stride_tricks.sliding_window_view(x, N)[::HOP] * win
    S = 20 * np.log10(np.abs(np.fft.rfft(frames, axis=1)) + 1e-9)
    f = np.fft.rfftfreq(N, 1 / SR)
    band = (f > 1800) & (f < 4000)
    B = S[:, band]
    # tonal score: strongest peak minus the band median (horn = sharp harmonic lines)
    score = B.max(axis=1) - np.median(B, axis=1)
    peakf = f[band][B.argmax(axis=1)]
    t = np.arange(len(score)) * HOP / SR + N / 2 / SR
    import os; hit = score > float(os.environ.get("TH", 38))
    # steadiness: the peak frequency stays within 60 Hz over neighbouring frames
    steady = np.zeros_like(hit)
    for i in range(3, len(peakf) - 3):
        steady[i] = np.ptp(peakf[i - 3:i + 4]) < 60
    flag = hit & steady
    ivs = []; i = 0
    while i < len(flag):
        if flag[i]:
            j = i
            while j < len(flag) and flag[j]: j += 1
            a, b = t[i], t[j - 1]
            if b - a >= 0.18: ivs.append([round(a - 0.05, 2), round(b + 0.08, 2), int(np.median(peakf[i:j]))])
            i = j
        else: i += 1
    # merge close
    m = []
    for iv in ivs:
        if m and iv[0] - m[-1][1] < 0.25: m[-1][1] = iv[1]
        else: m.append(iv)
    if m:
        out[c] = m
        print(c, m)
(ROOT / f'work/v{V}/horns.json').write_text(json.dumps(out, indent=1))
