"""Silence horn/background-noise moments that fall in pauses (clip seconds). Keeps a backup in work/vNN/oncam_orig/."""
import subprocess, pathlib, shutil
ROOT = pathlib.Path(__file__).resolve().parent
FF = str(ROOT / 'bin/ffmpeg')
CUTS = {'06': {1: [(3.95, 4.62)], 14: [(0.3, 1.2)], 21: [(13.08, 13.58)], 22: [(4.45, 4.88)], 31: [(4.30, 4.95)]},
        '07': {21: [(7.15, 8.06)]}}
for v, clips in CUTS.items():
    bak = ROOT / f'work/v{v}/oncam_orig'; bak.mkdir(exist_ok=True)
    for c, ivs in clips.items():
        src = ROOT / f'work/v{v}/oncam/{c}.mp4'; b = bak / f'{c}.mp4'
        if not b.exists(): shutil.copy2(src, b)
        af = ','.join(f"volume=enable='between(t,{a},{z})':volume=0" for a, z in ivs)
        tmp = src.with_suffix('.tmp.mp4')
        subprocess.run([FF, '-v', 'error', '-y', '-i', str(b), '-c:v', 'copy', '-af', af, '-c:a', 'aac', '-b:a', '256k', '-movflags', '+faststart', str(tmp)], check=True)
        tmp.replace(src); print('dehorned', v, c, ivs)
