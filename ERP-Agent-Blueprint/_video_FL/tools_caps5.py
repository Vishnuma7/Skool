"""Merge the Video 5 capture rects (public/cap/{s1..s6,c3}_*.json + reused Video 3 odoo_*) into src/data/caps5.json."""
import json, pathlib, re
ROOT = pathlib.Path(__file__).resolve().parent
out = {}
for f in sorted((ROOT / 'public/cap').glob('*.json')):
    if re.match(r'(s[1-6]_|c3_|odoo_|d[123]_|c1_|k_|g_|o_)', f.stem):
        out[f.stem] = json.loads(f.read_text(encoding='utf-8'))
(ROOT / 'src/data/caps5.json').write_text(json.dumps(out, indent=0), encoding='utf-8')
print(len(out), 'captures:', ' '.join(out))
