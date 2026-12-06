"""Frame-by-frame recorder for the board page: camera, cursor, click ripples and overlays.

Each Film writes one scene MP4 (1920x1080, 30 fps, H.264 crf 18). The page clock is paused and
advanced by exactly one frame per frame, so timers and animations are deterministic.
dry=True runs the same steps without screenshots, to measure how long a scene will be.
pace scales the still holds (reading time); speed scales camera, cursor and fade motion."""
import subprocess, math, os

FPS = 30
OVERLAY = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'overlay.js')).read()


def ease(k):
    k = max(0.0, min(1.0, k))
    return 4 * k * k * k if k < 0.5 else 1 - pow(-2 * k + 2, 3) / 2


class Film:
    def __init__(self, pg, out, pace=1.0, dry=False, speed=1.0):
        self.pg, self.out, self.pace, self.dry, self.speed = pg, out, pace, dry, speed
        self.tmp = out[:-4] + '.tmp.mp4'
        self.p = None
        if not dry:
            self.p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'image2pipe', '-framerate', str(FPS), '-c:v', 'mjpeg', '-i', '-',
                                       '-vf', 'format=yuv420p', '-c:v', 'libx264', '-crf', '18', '-preset', 'veryfast', '-pix_fmt', 'yuv420p',
                                       '-r', str(FPS), self.tmp], stdin=subprocess.PIPE)
        self.st = {'cam': {'cx': 960, 'cy': 540, 's': 1.0}, 'cur': None, 'spot': None, 'rings': [], 'chip': None,
                   'leg': None, 'legDef': [], 'cap': None, 'pills': [], 'fade': 0}
        self.frames = 0
        self.hold_frames = 0

    # --- low level
    def frame(self):
        self.pg.clock.run_for(int(1000 / FPS))
        self.pg.evaluate('s=>window.__film.apply(s)', self.st)
        if not self.dry:
            self.p.stdin.write(self.pg.screenshot(type='jpeg', quality=92))
        self.frames += 1

    def lay(self, sel):
        r = self.pg.evaluate('s=>window.__film.lay(s)', sel)
        if r is None:
            raise RuntimeError('not found: ' + sel)
        return r

    def exists(self, sel):
        return bool(self.pg.evaluate('s=>window.__film.find(s)', sel))

    # --- steps
    def hold(self, sec):
        n = int(round(sec * self.pace * FPS))
        for _ in range(n):
            self.frame()
        self.hold_frames += n

    def cam(self, sel=None, s=None, dur=1.4, dy=0, dx=0, at=None, top=None):
        """Move the camera so the element's centre (plus offset) is centred, at scale s.
        top: place the element's top this many screen px from the top instead of centring."""
        c0 = dict(self.st['cam'])
        s = s or c0['s']

        def target():
            if at is not None:
                return at
            r = self.lay(sel)
            if top is not None:
                return r['x'] + r['w'] / 2 + dx, r['y'] + (540 - top) / s + dy
            return r['x'] + r['w'] / 2 + dx, r['y'] + r['h'] / 2 + dy
        n = max(1, int(round(dur * self.speed * FPS)))
        for i in range(1, n + 1):
            cx, cy = target()  # re-read each frame: the board may re-sort while the camera moves
            k = ease(i / n)
            self.st['cam'] = {'cx': c0['cx'] + (cx - c0['cx']) * k, 'cy': c0['cy'] + (cy - c0['cy']) * k,
                              's': c0['s'] * math.pow(s / c0['s'], k)}
            self.frame()

    def move(self, sel, dur=0.8):
        r = self.lay(sel)
        tx, ty = r['x'] + min(r['w'] / 2, 60), r['y'] + r['h'] / 2
        if not self.st['cur']:
            s = self.st['cam']['s']
            self.st['cur'] = {'x': tx + 260 / s, 'y': ty + 200 / s}
        x0, y0 = self.st['cur']['x'], self.st['cur']['y']
        n = max(1, int(round(dur * self.speed * FPS)))
        for i in range(1, n + 1):
            k = ease(i / n)
            self.st['cur'] = {'x': x0 + (tx - x0) * k, 'y': y0 + (ty - y0) * k}
            self.frame()

    def click(self, sel, color='#fff', after=0.5):
        """Visible click: cursor moves there, pauses, ripples, and the real button is clicked."""
        self.move(sel)
        self.hold(0.15)
        n = max(6, int(0.4 * self.speed * FPS))
        for i in range(n):
            self.st['cur']['rip'] = i / n
            self.st['cur']['ripc'] = color
            if i == 3:
                if not self.pg.evaluate('s=>window.__film.click(s)', sel):
                    raise RuntimeError('click target missing: ' + sel)
            self.frame()
        self.st['cur'].pop('rip', None)
        self.hold(after)

    def type(self, sel, base, add, dur=2.4):
        n = max(1, int(round(dur * FPS)))
        for i in range(1, n + 1):
            txt = base + add[:int(round(len(add) * i / n))]
            self.pg.evaluate('([s,v])=>window.__film.setText(s,v)', [sel, txt])
            self.frame()

    def fade(self, to, dur=0.4):
        f0 = self.st['fade']
        n = max(1, int(round(dur * self.speed * FPS)))
        for i in range(1, n + 1):
            self.st['fade'] = f0 + (to - f0) * (i / n)
            self.frame()

    def set(self, **kw):
        self.st.update(kw)

    def close(self):
        if self.dry:
            return self.frames / FPS
        self.p.stdin.close()
        self.p.wait()
        if self.p.returncode == 0:
            os.replace(self.tmp, self.out)
        return self.frames / FPS
