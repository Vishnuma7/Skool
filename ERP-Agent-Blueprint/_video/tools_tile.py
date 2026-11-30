"""Contact sheet: python3 tools_tile.py <dir of pngs> <out prefix> <cols> <per sheet> [tile width]"""
import sys, glob, subprocess, pathlib
F = str(pathlib.Path(__file__).resolve().parent / 'bin/ffmpeg')
src, out, cols, per = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
W = int(sys.argv[5]) if len(sys.argv) > 5 else 640; H = W * 9 // 16
fs = sorted(glob.glob(src + '/*.png'))
for s in range(0, len(fs), per):
    g = fs[s:s + per]; n = len(g); args = []
    for x in g: args += ['-i', x]
    lab = ''.join(f"[{i}]scale={W}:{H},drawtext=text='{pathlib.Path(g[i]).stem}':fontcolor=yellow:fontsize=22:x=6:y=6:fontfile=/System/Library/Fonts/Helvetica.ttc[v{i}];" for i in range(n))
    lay = '|'.join(f'{(i % cols) * W}_{(i // cols) * H}' for i in range(n))
    fc = lab + ''.join(f'[v{i}]' for i in range(n)) + (f'xstack=inputs={n}:layout={lay}:fill=black' if n > 1 else 'null')
    subprocess.run([F, '-v', 'error', '-y', *args, '-filter_complex', fc, f'{out}_{s // per:02d}.jpg'], check=True)
