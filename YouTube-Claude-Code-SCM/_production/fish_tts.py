"""Fish Audio TTS with the user's own voice clone (model drama-3).
usage: py -3.13 _production/fish_tts.py <out.mp3> "<text>" """
import json, pathlib, sys, urllib.request
ENV = dict(l.split('=', 1) for l in (pathlib.Path(__file__).parent / '.env').read_text().split() if '=' in l)
out, text = sys.argv[1], sys.argv[2]
body = json.dumps({"text": text, "reference_id": ENV['FISH_REFERENCE_ID'], "format": "mp3", "mp3_bitrate": 192}).encode()
req = urllib.request.Request('https://api.fish.audio/v1/tts', data=body, method='POST', headers={
    'Authorization': 'Bearer ' + ENV['FISH_API_KEY'], 'Content-Type': 'application/json', 'model': 'drama-3'})
with urllib.request.urlopen(req, timeout=300) as r: pathlib.Path(out).write_bytes(r.read())
print('ok', out, pathlib.Path(out).stat().st_size)
