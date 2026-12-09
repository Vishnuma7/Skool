"""Free lesson (copy of tools_about_keeps.py): jump-cut keeps per take, limited to the spoken words (drops trailing "Thank you"/"Thanks").

Reads the raw takes, writes src/fl/keeps.json  {"lo_N": [[start, end], ...]} in take seconds.
Silences longer than GAP are cut out (fast-cut style); shorter pauses stay so the delivery breathes.
"""
import json, pathlib, subprocess
import numpy as np

ROOT = pathlib.Path(__file__).resolve().parent
WIN = 0.01   # analysis window (s)
PRE, POST = 0.18, 0.22  # padding kept before/after speech
GAP = 0.38   # pauses longer than this are cut
MIN_SPEECH = 0.08
MIN_CUT = 0.20
HEAD = {"lo_1": 1.25}  # lead-in before the very first word


def envelope(path: pathlib.Path) -> np.ndarray:
    pcm = subprocess.run(["ffmpeg", "-v", "error", "-i", str(path), "-ac", "1", "-ar", "16000", "-f", "f32le", "-"],
                         capture_output=True, check=True).stdout
    x = np.frombuffer(pcm, np.float32)
    n = int(16000 * WIN)
    x = x[: len(x) // n * n].reshape(-1, n)
    return 20 * np.log10(np.sqrt((x ** 2).mean(axis=1)) + 1e-9)


def keeps(db: np.ndarray, dur: float):
    floor = np.percentile(db, 10)
    thr = max(floor + 14, -45)
    on = db > thr
    runs, i = [], 0
    while i < len(on):
        if on[i]:
            j = i
            while j < len(on) and on[j]:
                j += 1
            if (j - i) * WIN >= MIN_SPEECH:
                runs.append([i * WIN, j * WIN])
            i = j
        else:
            i += 1
    merged = []
    for a, b in runs:
        if merged and a - merged[-1][1] < GAP:
            merged[-1][1] = b
        else:
            merged.append([a, b])
    out = [[round(max(0.0, a - PRE), 3), round(min(dur, b + POST), 3)] for a, b in merged]
    # padding can make neighbours overlap, and a cut that saves < MIN_CUT s only jumps: join them
    res = []
    for a, b in out:
        if res and a <= res[-1][1] + MIN_CUT:
            res[-1][1] = b
        else:
            res.append([a, b])
    return res, thr


REC = ROOT.parent.parent / "Intro-Video-Launch" / "recording" / "Long_Intro"

if __name__ == "__main__":
    words = json.loads((ROOT / "src" / "fl" / "words.json").read_text(encoding="utf-8"))
    out = {}
    for i in range(1, 43):
        n = f"lo_{i}"
        db = envelope(REC / f"{n}.mp4")
        dur = len(db) * WIN
        k, thr = keeps(db, dur)
        w0, w1 = words[n][0][1] - 0.38, words[n][-1][2] + 0.32   # stay inside the spoken script words
        k = [[max(a, w0), min(b, w1)] for a, b in k if b > w0 and a < w1]
        k = [[round(a, 3), round(b, 3)] for a, b in k if b - a > 0.12]
        # v2 (review notes): every take opens with a breath before the first word and lets the last word ring out,
        # so first words are never clipped and there is a natural beat between takes.
        k[0][0] = round(max(0.0, min(k[0][0], words[n][0][1] - 0.32)), 3)
        k[-1][1] = round(min(dur, max(k[-1][1], words[n][-1][2] + 0.28)), 3)
        if n in HEAD:
            k[0][0] = max(0.0, min(k[0][0], words[n][0][1] - HEAD[n]))
        out[n] = k
        kept = sum(b - a for a, b in k)
        print(f"{n}: {dur:.2f}s -> {kept:.2f}s kept  (thr {thr:.0f} dB)  {k}")
    print("total kept:", round(sum(b - a for v in out.values() for a, b in v), 2), "s")
    (ROOT / "src" / "fl" / "keeps.json").write_text(json.dumps(out))
