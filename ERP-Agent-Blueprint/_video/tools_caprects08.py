"""Merge public/cap08/*.json rect files into src/v08/caprects.json {shot: {key: rect}} (params files under 'shot.params')."""
import json, pathlib
ROOT = pathlib.Path(__file__).resolve().parent
out = {}
for p in sorted((ROOT / 'public/cap08').glob('*.json')):
    k = p.name[:-5]
    try: d = json.loads(p.read_text())
    except Exception: continue
    if isinstance(d, dict): out[k] = {kk: v for kk, v in d.items() if isinstance(v, dict) or v is None}
(ROOT / 'src/v08/caprects.json').write_text(json.dumps(out))
print(len(out), 'shots')
