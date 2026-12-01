"""Scan a rendered video's soundtrack for noise: background floor per 10 s, broadband transients (clicks/bumps) and tonal hums/horns.
usage: python tools_noisescan.py video.mp4"""
import sys, subprocess, pathlib
import numpy as np
FF = str(pathlib.Path(__file__).resolve().parent / 'bin/ffmpeg')
SR = 16000
x = np.frombuffer(subprocess.run([FF, '-v', 'error', '-i', sys.argv[1], '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout, dtype=np.float32)
N = 512; H = 160
fr = np.lib.stride_tricks.sliding_window_view(x, N)[::H] * np.hanning(N)
S = np.abs(np.fft.rfft(fr, axis=1)) + 1e-9
rms = 20 * np.log10(np.sqrt((fr ** 2).mean(1)) + 1e-9)
flat = np.exp(np.log(S).mean(1)) / S.mean(1)
t = np.arange(len(rms)) * H / SR
def mm(s): return '%d:%05.2f' % (s // 60, s % 60)
# noise floor: 10th percentile per 10 s window
print('== floor (10th pct dB) per minute')
for m in range(int(t[-1] // 60) + 1):
    sel = rms[(t >= m * 60) & (t < m * 60 + 60)]
    print(m, round(float(np.percentile(sel, 10)), 1), end=' | ')
print()
# transients: frame 12+ dB above median of +-150 ms, flat spectrum (broadband), short
print('== transients')
med = np.array([np.median(rms[max(0, i - 15):i + 15]) for i in range(len(rms))])
hit = (rms - med > 12) & (flat > 0.35) & (rms > -45)
last = -1
for i in np.where(hit)[0]:
    if t[i] - last > 0.5: print(mm(t[i]), round(float(rms[i] - med[i]), 1), round(float(flat[i]), 2)); last = t[i]
