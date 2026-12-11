"""Claude course Lesson 3: on-camera clips (1, outro) get a light, airy grade; screen clips (2-5) keep their picture.
All clips: 1920x1080 30fps + the V08 voice clean-up chain. Output work/vc3/oncam/N.mp4 (same timing as the source)."""
import subprocess, pathlib, concurrent.futures as cf
ROOT = pathlib.Path(__file__).resolve().parent
SRC = ROOT.parent.parent / 'Claude course/Lesson 3'
FF = str(ROOT / 'bin/ffmpeg')
OUT = ROOT / 'work/vc3/oncam'; OUT.mkdir(parents=True, exist_ok=True)
MODEL = str(ROOT / 'work/models/sh.rnnn')
GRADE = ("scale=1920:1080:flags=lanczos,eq=brightness=0.04:gamma=1.10:contrast=1.03:saturation=1.05,"
         "colorbalance=rs=0.006:bs=-0.008:rm=0.01:bm=-0.006,curves=master='0/0.025 0.25/0.29 0.5/0.56 0.8/0.84 1/1',unsharp=5:5:0.45,fps=30")
SCREEN = "scale=1920:1080:flags=lanczos,fps=30"
AUDIO = (f"adeclick=w=55:o=75,highpass=f=75,arnndn=m={MODEL}:mix=0.85,afftdn=nf=-32:nr=8,"
         "agate=threshold=0.015:ratio=1.8:range=0.35:attack=4:release=180,"
         "equalizer=f=140:t=q:w=1.0:g=1.8,equalizer=f=320:t=q:w=1.3:g=-3,equalizer=f=3300:t=q:w=1.2:g=2.5,"
         "treble=g=2.0:f=9000,deesser=i=0.4,acompressor=threshold=-24dB:ratio=2.2:attack=8:release=120:makeup=1.5,"
         "acompressor=threshold=-14dB:ratio=4:attack=3:release=60:makeup=1,alimiter=limit=0.89:attack=3:release=40,"
         "loudnorm=I=-16:TP=-1.5:LRA=8,aresample=48000")
NAMES = ['1', '2a', '2b', '2c', '2d', '3', '4a', '4b', '4c', '5a', '5b', '6', 'outro']
def job(i):
    vf = GRADE if i in ('1', 'outro') else SCREEN
    subprocess.run([FF, '-v', 'error', '-y', '-i', str(SRC / f'{i}.mp4'), '-vf', vf, '-af', AUDIO, '-c:v', 'h264_videotoolbox', '-b:v', '16M',
                    '-profile:v', 'high', '-tag:v', 'avc1', '-c:a', 'aac', '-b:a', '256k', '-movflags', '+faststart', str(OUT / f'{i}.mp4')], check=True)
    return i
with cf.ThreadPoolExecutor(3) as ex:
    for i in ex.map(job, NAMES): print('done', i, flush=True)
