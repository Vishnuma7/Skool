"""Claude course Lesson 3: whisper -> src/data/words_c3.json + work/vc3/clips.json (from/to trims).
Screen clips start/end on the OBS window: CONTENT = OBS-free window (found by frame difference)."""
import json, subprocess, pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from tools_words import words_of
ROOT = pathlib.Path(__file__).resolve().parent
FP = str(ROOT / 'bin/ffprobe')
NAMES = ['1', '2a', '2b', '2c', '2d', '3', '4a', '4b', '4c', '5a', '5b', '6', 'outro']
CONTENT = {'2a': (1.15, 62.3), '2b': (1.05, 93.3), '2c': (0.75, 130.5), '2d': (0.85, 104.5), '3': (0.85, 88.5), '4a': (1.35, 96.1),
           '4b': (1.45, 91.0), '4c': (0.95, 57.35), '5a': (0.85, 57.65), '5b': (0.85, 161.95), '6': (0.85, 45.5)}
# 4b: the production note read aloud ("The important note is ... force a mistake") is cut (user, 10 Dec).
END = {'4b': 70.85}
out, clips = {}, {}
for i in NAMES:
    ws = [w for w in words_of(ROOT / f'work/vc3/tx/{i}.json') if '[' not in w[0] and ']' not in w[0] and w[0] not in ('-', ']', '.', '..', 'Silence')]
    if i in END: ws = [w for w in ws if w[1] < END[i]]
    if i == '1' and ws[-1][0] == ws[-2][0]: ws = ws[:-1]  # 'work. work.' = one word
    out[i] = ws
    dur = float(subprocess.check_output([FP, '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(ROOT / f'work/vc3/oncam/{i}.mp4')]))
    a0, b0 = CONTENT.get(i, (0.0, dur))
    clips[i] = {'duration': round(dur, 3), 'from': round(max(a0, ws[0][1] - 0.3), 3), 'to': round(min(b0, ws[-1][2] + 0.45), 3)}
    print(i, clips[i], '|', ' '.join(w[0] for w in ws[:4]), '...', ' '.join(w[0] for w in ws[-4:]))
(ROOT / 'src/data/words_c3.json').write_text(json.dumps(out))
(ROOT / 'work/vc3/clips.json').write_text(json.dumps(clips, indent=1))
