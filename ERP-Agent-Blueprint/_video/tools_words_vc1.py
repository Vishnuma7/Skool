"""Claude course Lesson 1: whisper -> src/data/words_c1.json + work/vc1/clips.json (from/to trims).
Trims: start after the OBS screen and just before the first word; end just after the last real word (whisper
invents 'Thank you for being with us' over the silent tail of clip 2 and 'Okay' at the end of clip 1)."""
import json, re, subprocess, pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from tools_words import words_of
ROOT = pathlib.Path(__file__).resolve().parent
FP = str(ROOT / 'bin/ffprobe')
CONTENT = {2: (1.30, 59.4), 3: (1.0, 72.9), 4: (1.3, 124.7), 5: (1.3, 43.9)}  # OBS-free window per screen clip
LAST = {1: 'operation.', 2: 'jobs.'}  # cut everything after this word
out, clips = {}, {}
for i in range(1, 7):
    ws = [w for w in words_of(ROOT / f'work/vc1/tx/{i}.json') if not w[0].startswith('[') and w[0] not in ('-', ']')]
    if i in LAST:
        k = max(j for j, w in enumerate(ws) if w[0] == LAST[i]); ws = ws[:k + 1]
    out[str(i)] = ws
    dur = float(subprocess.check_output([FP, '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(ROOT / f'work/vc1/oncam/{i}.mp4')]))
    a0, b0 = CONTENT.get(i, (0.0, dur))
    clips[str(i)] = {'duration': round(dur, 3), 'from': round(max(a0, ws[0][1] - 0.3), 3), 'to': round(min(b0, ws[-1][2] + 0.45), 3)}
    print(i, clips[str(i)], '|', ' '.join(w[0] for w in ws[:4]), '...', ' '.join(w[0] for w in ws[-4:]))
(ROOT / 'src/data/words_c1.json').write_text(json.dumps(out))
(ROOT / 'work/vc1/clips.json').write_text(json.dumps(clips, indent=1))
