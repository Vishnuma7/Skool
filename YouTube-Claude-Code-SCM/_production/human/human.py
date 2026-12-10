"""Human-like mouse and keyboard for real-time screen recordings (Windows, no extra packages).

Drives the REAL Windows cursor and keyboard (SendInput), so the recording shows the
real pointer, real typing and real app reactions. Pace is deliberately calm (tutorial).

    from human import H
    h = H(seed=4)                      # same seed = same "personality" of moves/typos
    h.move(960, 540); h.click()
    h.type("claude", typos=False); h.key('enter')
    h.wait(3)                          # idle with tiny natural drift
    h.log                              # list of timed events (for the edit / voice sync)
"""
import ctypes, ctypes.wintypes as W, math, random, time

user32 = ctypes.WinDLL('user32', use_last_error=True)
try: ctypes.windll.shcore.SetProcessDpiAwareness(2)      # physical pixels
except Exception: user32.SetProcessDPIAware()

# ---------- low-level SendInput
ULONG_PTR = ctypes.c_size_t
class MOUSEINPUT(ctypes.Structure): _fields_ = [('dx', W.LONG), ('dy', W.LONG), ('mouseData', W.DWORD), ('dwFlags', W.DWORD), ('time', W.DWORD), ('dwExtraInfo', ULONG_PTR)]
class KEYBDINPUT(ctypes.Structure): _fields_ = [('wVk', W.WORD), ('wScan', W.WORD), ('dwFlags', W.DWORD), ('time', W.DWORD), ('dwExtraInfo', ULONG_PTR)]
class HARDWAREINPUT(ctypes.Structure): _fields_ = [('uMsg', W.DWORD), ('wParamL', W.WORD), ('wParamH', W.WORD)]
class _I(ctypes.Union): _fields_ = [('mi', MOUSEINPUT), ('ki', KEYBDINPUT), ('hi', HARDWAREINPUT)]
class INPUT(ctypes.Structure): _anonymous_ = ('u',); _fields_ = [('type', W.DWORD), ('u', _I)]
M_LDOWN, M_LUP, M_RDOWN, M_RUP, M_WHEEL = 0x2, 0x4, 0x8, 0x10, 0x800
K_UP, K_UNICODE = 0x2, 0x4

def _send(*inputs):
    arr = (INPUT * len(inputs))(*inputs)
    if user32.SendInput(len(inputs), arr, ctypes.sizeof(INPUT)) != len(inputs):
        raise OSError(ctypes.get_last_error())
def _mouse(flags, data=0):
    i = INPUT(type=0); i.mi = MOUSEINPUT(0, 0, data & 0xFFFFFFFF, flags, 0, 0); _send(i)
def _vk(vk, up=False):
    i = INPUT(type=1); i.ki = KEYBDINPUT(vk, 0, K_UP if up else 0, 0, 0); _send(i)
def _uni(ch):
    a = INPUT(type=1); a.ki = KEYBDINPUT(0, ord(ch), K_UNICODE, 0, 0)
    b = INPUT(type=1); b.ki = KEYBDINPUT(0, ord(ch), K_UNICODE | K_UP, 0, 0); _send(a, b)
def pos():
    p = W.POINT(); user32.GetCursorPos(ctypes.byref(p)); return p.x, p.y
def screen(): return user32.GetSystemMetrics(0), user32.GetSystemMetrics(1)

VK = {'enter': 0x0D, 'tab': 0x09, 'esc': 0x1B, 'backspace': 0x08, 'space': 0x20, 'up': 0x26, 'down': 0x28,
      'left': 0x25, 'right': 0x27, 'home': 0x24, 'end': 0x23, 'pgup': 0x21, 'pgdn': 0x22, 'delete': 0x2E,
      'ctrl': 0x11, 'shift': 0x10, 'alt': 0x12, 'win': 0x5B, 'f5': 0x74}
# neighbours on a QWERTY keyboard, for realistic typos
ROWS = ['1234567890-', 'qwertyuiop[', 'asdfghjkl;\'', 'zxcvbnm,./']
NEAR = {}
for r, row in enumerate(ROWS):
    for c, ch in enumerate(row):
        n = [row[c + d] for d in (-1, 1) if 0 <= c + d < len(row)]
        for rr in (r - 1, r + 1):
            if 0 <= rr < len(ROWS):
                n += [ROWS[rr][cc] for cc in (c, c + 1) if 0 <= cc < len(ROWS[rr])]
        NEAR[ch] = n

class H:
    def __init__(self, seed=None, wpm=38, typo_rate=0.012, speed=1.0):
        self.r = random.Random(seed); self.wpm = wpm; self.typo_rate = typo_rate; self.speed = speed
        self.t0 = time.perf_counter(); self.log = []
        self.guard = None   # set to a window handle (or list): typing/keys stop if focus is elsewhere

    def _check(self):
        if self.guard is None: return
        g = self.guard if isinstance(self.guard, (list, tuple, set)) else [self.guard]
        fg = user32.GetForegroundWindow()
        if fg not in g:
            raise RuntimeError('focus moved to another window: stopped so nothing is typed there')

    # ---------- timing helpers
    def now(self): return time.perf_counter() - self.t0
    def mark(self, what, **kw): self.log.append({'t': round(self.now(), 3), 'what': what, **kw})
    def sleep(self, s): time.sleep(max(0.0, s) / self.speed)
    def jit(self, a, b): return self.r.uniform(a, b)

    # ---------- mouse
    def move(self, x, y, dur=None, overshoot=True):
        """Curved, eased move with Fitts-like duration, optional small overshoot + correction."""
        x0, y0 = pos(); dx, dy = x - x0, y - y0; dist = math.hypot(dx, dy)
        if dist < 2: return
        self.mark('move', x=x, y=y)
        if dur is None: dur = 0.35 + 0.16 * math.log2(1 + dist / 18) + self.jit(-0.05, 0.12)
        tx, ty = x, y
        if overshoot and dist > 350 and self.r.random() < 0.55:      # overshoot a little, then correct
            k = self.jit(0.015, 0.04); tx, ty = x + dx * k + self.jit(-4, 4), y + dy * k + self.jit(-4, 4)
        # cubic bezier with control points bent off the straight line
        nx, ny = -dy / dist, dx / dist; bend = self.jit(-0.18, 0.18) * dist
        c1 = (x0 + dx * 0.3 + nx * bend, y0 + dy * 0.3 + ny * bend)
        c2 = (x0 + dx * 0.7 + nx * bend * 0.4, y0 + dy * 0.7 + ny * bend * 0.4)
        steps = max(12, int(dur * 120)); t_start = time.perf_counter()
        for i in range(1, steps + 1):
            u = i / steps; e = u * u * u * (10 - 15 * u + 6 * u * u)  # minimum-jerk ease
            bx = (1-e)**3*x0 + 3*(1-e)**2*e*c1[0] + 3*(1-e)*e*e*c2[0] + e**3*tx
            by = (1-e)**3*y0 + 3*(1-e)**2*e*c1[1] + 3*(1-e)*e*e*c2[1] + e**3*ty
            tremor = 0.6 * (1 - e)
            user32.SetCursorPos(int(round(bx + self.jit(-tremor, tremor))), int(round(by + self.jit(-tremor, tremor))))
            target = t_start + (dur * u) / self.speed
            while time.perf_counter() < target: time.sleep(0.001)
        if (tx, ty) != (x, y):
            self.sleep(self.jit(0.06, 0.14)); self.move(x, y, dur=self.jit(0.12, 0.22), overshoot=False)
        else:
            user32.SetCursorPos(int(x), int(y))

    def click(self, x=None, y=None, button='left', double=False):
        if x is not None: self.move(x, y)
        self.sleep(self.jit(0.12, 0.32))                 # aim before clicking
        down, up = (M_LDOWN, M_LUP) if button == 'left' else (M_RDOWN, M_RUP)
        self.mark('click', at=pos(), button=button, double=double)
        for k in range(2 if double else 1):
            _mouse(down); self.sleep(self.jit(0.06, 0.11)); _mouse(up)
            if double and k == 0: self.sleep(self.jit(0.07, 0.12))
        self.sleep(self.jit(0.08, 0.2))

    def scroll(self, notches, pause=(0.05, 0.14)):
        """Scroll in single notches like a real wheel (negative = down)."""
        self.mark('scroll', notches=notches); step = -120 if notches < 0 else 120
        for _ in range(abs(notches)):
            _mouse(M_WHEEL, step); self.sleep(self.jit(*pause))
            if self.r.random() < 0.15: self.sleep(self.jit(0.2, 0.5))  # read a bit

    def drift(self, seconds, radius=6):
        """Idle hand on the mouse: tiny slow drift, not perfectly still."""
        end = self.now() + seconds / self.speed
        while self.now() < end:
            if self.r.random() < 0.25:
                x, y = pos(); self.move(x + self.jit(-radius, radius), y + self.jit(-radius, radius), dur=self.jit(0.3, 0.8), overshoot=False)
            self.sleep(self.jit(0.4, 1.2))

    def wait(self, seconds, drift=True):
        self.mark('wait', s=seconds)
        self.drift(seconds) if drift else self.sleep(seconds)

    # ---------- keyboard
    def key(self, name, times=1):
        for _ in range(times):
            self._check()
            self.mark('key', key=name); _vk(VK[name]); self.sleep(self.jit(0.05, 0.1)); _vk(VK[name], up=True)
            self.sleep(self.jit(0.12, 0.3))

    def hotkey(self, *names):
        self._check(); self.mark('hotkey', keys=names)
        for n in names: _vk(VK[n] if n in VK else ord(n.upper())); self.sleep(self.jit(0.04, 0.08))
        for n in reversed(names): _vk(VK[n] if n in VK else ord(n.upper()), up=True); self.sleep(self.jit(0.03, 0.06))
        self.sleep(self.jit(0.15, 0.35))

    def _char_delay(self, prev, ch):
        base = 60 / (self.wpm * 5)                       # seconds per character
        d = base * self.r.lognormvariate(0, 0.35)
        if ch == ' ': d *= self.jit(1.1, 1.6)
        if prev in '.,:;?!' : d += self.jit(0.15, 0.45)
        if ch.isupper() or ch in '_()[]{}"\'<>|:/\\=+*&%$#@!?': d += self.jit(0.05, 0.16)  # shift / reach
        if prev == ' ' and self.r.random() < 0.06: d += self.jit(0.3, 0.9)               # think about the next word
        return d

    def type(self, text, typos=True, wpm=None):
        """Type character by character with a natural rhythm and occasional corrected typos."""
        old = self.wpm; self.wpm = wpm or self.wpm
        self.mark('type', text=text); prev = ''; i = 0
        while i < len(text):
            self._check(); ch = text[i]
            if typos and ch.lower() in NEAR and ch.isalpha() and self.r.random() < self.typo_rate:
                wrong = self.r.choice(NEAR[ch.lower()]); wrong = wrong.upper() if ch.isupper() else wrong
                extra = self.r.choice([0, 0, 1, 2])                  # notice it now, or a few letters later
                seq = wrong + text[i + 1:i + 1 + extra]
                for c in seq: self.sleep(self._char_delay(prev, c)); _uni(c); prev = c
                self.sleep(self.jit(0.25, 0.6))                      # "oops"
                for _ in seq: _vk(VK['backspace']); self.sleep(self.jit(0.07, 0.14)); _vk(VK['backspace'], up=True)
                self.mark('typo', wrong=seq)
                self.sleep(self.jit(0.15, 0.35))
            self.sleep(self._char_delay(prev, ch))
            if ch == '\n': _vk(VK['enter']); self.sleep(0.03); _vk(VK['enter'], up=True)
            else: _uni(ch)
            prev = ch; i += 1
        self.wpm = old

# ---------- windows
EnumWindows = user32.EnumWindows; WNDENUMPROC = ctypes.WINFUNCTYPE(W.BOOL, W.HWND, W.LPARAM)
def find_window(part):
    hits = []
    def cb(hwnd, _):
        if user32.IsWindowVisible(hwnd):
            n = user32.GetWindowTextLengthW(hwnd)
            if n:
                b = ctypes.create_unicode_buffer(n + 1); user32.GetWindowTextW(hwnd, b, n + 1)
                if part.lower() in b.value.lower(): hits.append((hwnd, b.value))
        return True
    EnumWindows(WNDENUMPROC(cb), 0); return hits[0] if hits else (None, None)
def window_rect(hwnd):
    r = W.RECT(); user32.GetWindowRect(hwnd, ctypes.byref(r)); return r.left, r.top, r.right, r.bottom
def focus(hwnd):
    user32.ShowWindow(hwnd, 9); user32.SetForegroundWindow(hwnd)
def place(hwnd, x, y, w, h):
    user32.ShowWindow(hwnd, 9); user32.MoveWindow(hwnd, x, y, w, h, True)
