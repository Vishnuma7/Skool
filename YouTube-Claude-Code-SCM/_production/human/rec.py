"""Real-time screen recorder (ffmpeg desktop duplication, real cursor, 1920x1080 @ 30 fps).

    from rec import Recorder
    r = Recorder('takes/F04_take1.mp4'); r.start()
    ...drive the screen with human.H...
    r.stop()        # also writes takes/F04_take1.events.json if you pass events=h.log

Constant 30 fps (static moments are duplicated frames), x264 CRF 16, no audio
(the Fish voice is added in the edit).
"""
import json, pathlib, subprocess, time

class Recorder:
    def __init__(self, out, fps=30, crf=16, monitor=0):
        self.out = pathlib.Path(out); self.out.parent.mkdir(parents=True, exist_ok=True)
        self.cmd = ['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', '-f', 'lavfi', '-i',
                    f'ddagrab=output_idx={monitor}:framerate={fps}:draw_mouse=1,hwdownload,format=bgra',
                    '-pix_fmt', 'yuv420p', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', str(crf),
                    '-tune', 'stillimage', '-movflags', '+faststart', str(self.out)]
        self.p = None; self.t_start = None

    def start(self, settle=1.0):
        self.p = subprocess.Popen(self.cmd, stdin=subprocess.PIPE)
        self.t_start = time.perf_counter()
        time.sleep(settle)                     # let capture start before anything moves
        return self.t_start

    def stop(self, events=None, t0=None):
        if not self.p: return
        try: self.p.communicate(b'q', timeout=30)
        except subprocess.TimeoutExpired: self.p.kill()
        if events is not None:
            off = (t0 - self.t_start) if t0 else 0.0   # event times -> video times
            ev = [{**e, 't_video': round(e['t'] + off, 3)} for e in events]
            self.out.with_suffix('.events.json').write_text(json.dumps(ev, indent=1))
        self.p = None
