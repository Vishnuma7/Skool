"""Off-camera test of the human controller + recorder, in a window this script creates itself
(never in your own apps). About 60 seconds.  usage: py -3.13 _production/human/test_safe.py"""
import pathlib, sys, threading, time, tkinter as tk
sys.path.insert(0, str(pathlib.Path(__file__).parent))
from human import H, user32, place, focus
from rec import Recorder

OUT = pathlib.Path(__file__).resolve().parents[1] / 'takes' / 'test_safe.mp4'
root = tk.Tk(); root.title('HUMAN INPUT TEST (safe window)'); root.geometry('1200x700+360+180')
txt = tk.Text(root, font=('Consolas', 16), wrap='word', bg='#FDFBF8', fg='#141414'); txt.pack(fill='both', expand=True)
root.update(); hwnd = user32.GetParent(root.winfo_id()) or root.winfo_id()
result = {}

def run():
    time.sleep(1.0); focus(hwnd); time.sleep(0.5)
    h = H(seed=7, typo_rate=0.02); h.guard = [hwnd, root.winfo_id(), txt.winfo_id()]
    r = Recorder(OUT); r.start(); h.t0 = time.perf_counter()
    try:
        h.move(250, 950); h.wait(1.0)
        h.click(900, 520)
        h.type('Low stock check for Ridgeline, warehouse B.\n')
        h.type('BRG-6204 ball bearings: 40 on hand, minimum 150.\n')
        h.wait(1.5)
        h.move(1400, 300); h.wait(0.8)
        h.click(700, 260); h.key('end'); h.type(' Order today!')
        h.wait(1.5)
    except Exception as e:
        result['error'] = str(e)
    finally:
        r.stop(events=h.log, t0=h.t0); result['events'] = len(h.log); result['typos'] = sum(e['what'] == 'typo' for e in h.log)
        root.after(0, root.destroy)

# guard check uses the foreground window: accept the toplevel and its children
threading.Thread(target=run, daemon=True).start(); root.mainloop()
print('saved', OUT, result)
