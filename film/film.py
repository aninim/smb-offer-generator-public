#!/usr/bin/env python3
"""Render a business's demo film from its profile and board.

  python film/film.py profiles/<id>                     -> profiles/<id>/out/<id>-film.mp4
  python film/film.py profiles/<id> --minutes 2.5       (default: profile film.minutes, else 1.5)
  python film/film.py profiles/<id> --music song.wav    (optional; licensed music only)
  python film/film.py profiles/<id> --only s04_a        (re-render one scene; the rest are reused)
  python film/film.py profiles/<id> --stills            (check frames only: one PNG per scene, no video)

Story (scenes):
  s01 every   guests write from every channel          (designed)
  s02 leak    what happens today                        (designed)
  s03 board   one board: three example threads ringed   (board)
  s04..       one scene per thread: open, translate, reply, send, log   (board)
  s07 mgr     manager view, follow-up due               (board, if a thread has followUp)
  s08 fu      follow-up drafted, edited, sent            (board, same)
  s09 sale    all three close                            (board)
  s10 gm      the week in numbers                        (designed)
  s11 end     logo, line, pilot offer, contact           (designed)

Timing: a dry run measures camera/cursor motion and reading holds, then the holds are scaled so the
whole film lands on the target length. Motion speed is never changed.
"""
import argparse, base64, colorsys, datetime, json, mimetypes, os, shutil, subprocess, sys
from zoneinfo import ZoneInfo

HERE = os.path.dirname(os.path.abspath(__file__))
KIT = os.path.dirname(HERE)
sys.path.insert(0, HERE)
sys.path.insert(0, os.path.join(KIT, 'board'))
from engine import Film, OVERLAY, FPS  # noqa: E402
import fonts  # noqa: E402
import build_board  # noqa: E402
import check_profile  # noqa: E402  (tools/, put on the path by build_board)
from playwright.sync_api import sync_playwright  # noqa: E402

DESIGNED = {'s01_every': ('every', 6.0), 's02_leak': ('leak', 6.0), 's10_gm': ('gm', 5.5), 's11_end': ('end', 5.5)}
MGR, SALE = '#2f8f6a', '#4e9a2f'


def shade(h, k):
    r, g, b = (int(h[i:i + 2], 16) / 255 for i in (1, 3, 5))
    hh, l, s = colorsys.rgb_to_hls(r, g, b)
    l = max(0.0, min(1.0, l * (1 + k))) if k < 0 else l + (1 - l) * k
    return '#%02x%02x%02x' % tuple(round(x * 255) for x in colorsys.hls_to_rgb(hh, l, s))


def dim_of(h):
    r, g, b = (int(h[i:i + 2], 16) for i in (1, 3, 5))
    return 'rgba(%d,%d,%d,.64)' % (r * 0.2, g * 0.2, b * 0.2)


def data_uri(path):
    if not path or not os.path.exists(path):
        return ''
    return 'data:%s;base64,%s' % (mimetypes.guess_type(path)[0] or 'image/png', base64.b64encode(open(path, 'rb').read()).decode())


def card(i):
    return 'article.card[data-id="%s"]' % i


def act(i, a):
    return 'article.card[data-id="%s"] [data-act="%s"]' % (i, a)


def cap(t, s, c):
    return {'t': t, 's': s, 'color': c}


class Story:
    def __init__(self, pdir, prof, short=False):
        self.pdir, self.p, self.short = pdir, prof, short
        self.F = prof['film']
        self.T = self.F['threads']
        b = prof['brand']['colors']
        self.main = self.F.get('mainColor') or shade(b['accent'], -0.42)
        tz = ZoneInfo(prof['locale']['tz'])
        start = datetime.datetime.fromisoformat(self.F.get('clock', '2026-11-11T10:00')).replace(tzinfo=tz)
        self.t0 = start.astimezone(datetime.timezone.utc)
        self.tz = tz
        self.legDef = [[t['label'], t['color']] for t in self.T]
        self.fu = next((t for t in self.T if t.get('followUp')), None)

    def label(self, dt, fmt='%a %H:%M'):
        return dt.astimezone(self.tz).strftime(fmt)

    def key(self, t):
        return '%s · %s' % (t['key'], t['label'])

    def board_scenes(self):
        s = [('s03_board', self.s_board)]
        for i, t in enumerate(self.T):
            s.append(('s%02d_%s' % (4 + i, t['key'].lower()), lambda f, t=t, i=i: self.s_thread(f, t, i)))
        if self.fu and self.F.get('managerView'):
            if not self.short:
                s.append(('s07_mgr', self.s_mgr))
            s.append(('s08_fu', self.s_fu))
        s.append(('s09_sale', self.s_sale))
        return s

    # ---- scenes
    def s_board(self, f):
        f.set(leg=[1] * len(self.T), legDef=self.legDef, fade=1,
              rings=[{'sel': card(t['id']), 'color': t['color'], 'label': self.key(t)} for t in self.T],
              cap=cap('One board', 'Every message lands here. Follow %d of them to a sale.' % len(self.T), self.main))
        rs = [f.lay(card(t['id'])) for t in self.T]
        x0 = min(r['x'] for r in rs); x1 = max(r['x'] + r['w'] for r in rs)
        y0 = min(r['y'] for r in rs) - 60; y1 = max(r['y'] + r['h'] for r in rs)
        se = min(1180 / (x1 - x0), 800 / (y1 - y0), 1.2)
        cx = (x0 + x1) / 2 - (700 - 960) / se; cy = (y0 + y1) / 2 - (510 - 540) / se
        f.st['cam'] = {'cx': cx, 'cy': cy, 's': se * 0.9}
        f.fade(0, 0.5)
        f.cam(at=(cx, cy), s=se, dur=2.6)
        f.hold(2.0)
        f.fade(1, 0.4)

    def s_thread(self, f, t, i):
        C, cid, capx = t['color'], t['id'], t.get('captions', {})
        k = self.key(t)
        now = self.t0 + datetime.timedelta(minutes=3 * i)
        cur = datetime.datetime.fromtimestamp(f.pg.evaluate('Date.now()') / 1000, datetime.timezone.utc)
        if now > cur:
            f.pg.clock.pause_at(now)
        else:
            now = cur
        f.set(rings=[], cur=None, spot=None, chip={'text': t.get('role', 'Desk'), 'sub': self.label(now), 'color': C})
        spot = {'sel': card(cid), 'color': C, 'dim': dim_of(C)}
        if t.get('view'):
            f.set(cap=cap(k, capx.get('view', 'Each team sees its own work.'), C))
            r = f.lay('[data-view="%s"]' % t['view'])
            f.st['cam'] = {'cx': r['x'] - 120, 'cy': r['y'] + 140, 's': 1.9}
            f.fade(0, 0.5)
            f.hold(0.6)
            f.click('[data-view="%s"]' % t['view'], C, 0.5)
            if t.get('kpi') and f.exists('.kpi::' + t['kpi']):
                f.cam('.kpi::' + t['kpi'], s=1.9, dx=-120, dur=1.2)
                f.set(cap=cap(k, capx.get('kpi', t['kpi'] + ' at a glance.'), C))
                f.hold(2.0)
            f.set(spot=spot)
            f.cam(card(cid), s=1.75, top=170, dur=1.3)
        else:
            f.set(spot=spot)
            r = f.lay(card(cid))
            f.st['cam'] = {'cx': r['x'] + r['w'] / 2, 'cy': r['y'] + (540 - 190) / 1.75, 's': 1.75}
            f.fade(0, 0.5)
        f.set(cap=cap(k, capx.get('start', t.get('summary', '')), C))
        f.hold(1.8)
        steps = t.get('steps', ['reply', 'send'])
        if self.short and i > 0:
            steps = t.get('shortSteps', ['reply', 'send'])
        for step in steps:
            if step == 'foldorig':
                f.click(act(cid, 'foldorig'), C, 0.3)
                f.cam(card(cid), s=1.75, top=150, dur=0.9)
                f.hold(1.2)
            elif step == 'translate':
                f.click(act(cid, 'translate'), C, 0.2)
                f.set(cap=cap(k, capx.get('translate', 'The desk reads it in English.'), C))
                f.hold(2.0)
            elif step == 'reply':
                f.click(act(cid, 'reply'), C, 0.3)
                f.cam(act(cid, 'send'), s=1.55, dy=-200, dur=1.3)
                f.set(cap=cap(k, capx.get('reply', 'The reply is ready, in the house voice.'), C))
                f.hold(2.6)
            elif step == 'langl':
                if f.exists(act(cid, 'langl')):
                    f.click(act(cid, 'langl'), C, 0.2)
                    f.set(cap=cap(k, capx.get('langl', 'One tap: the same reply in their language.'), C))
                    f.hold(2.2)
            elif step == 'send':
                f.click(act(cid, 'send'), C, 0.2)
                f.set(cap=cap(k, capx.get('send', 'Staff check it and send. Nothing goes out on its own.'), C))
                f.st['leg'][i] = 2
                f.hold(1.0)
                f.cam(card(cid), s=1.75, top=170, dur=1.2)
                f.hold(1.2)
            elif step == 'crm':
                if f.exists(act(cid, 'crm')):
                    f.click(act(cid, 'crm'), C, 0.2)
                    f.set(cap=cap(k, capx.get('crm', 'Logged once for the guest bill. No retyping.'), C))
                    f.hold(2.0)
        f.fade(1, 0.4)

    def jump_days(self, pg):
        pg.evaluate("document.querySelector('[data-view=\"all\"]').click()")
        pg.clock.pause_at(self.t0 + datetime.timedelta(days=3, hours=4))
        keep = json.dumps([self.fu['id']] + self.F.get('keepWaiting', []))
        pg.evaluate("""k=>{const B=window.__b; B.cards().forEach(c=>{ if(c.col!=='done' && k.indexOf(c.id)<0 && c.repliedAfter==null) c.repliedAfter=2; }); B.render();}""",
                    json.loads(keep))

    def s_mgr(self, f):
        self.jump_days(f.pg)
        now = self.t0 + datetime.timedelta(days=3, hours=4)
        v = self.F['managerView']
        mgr = next((x[1] for x in self.p['board']['views'] if x[0] == v), 'Manager')   # "Desk Manager" for Greenhouse
        f.set(spot=None, cur=None, chip={'text': mgr, 'sub': self.label(now, '%a %d %b') + ' · 3 days later', 'color': MGR},
              cap=cap(mgr, 'Three days later: who is waiting, what needs a follow-up.', MGR))
        r = f.lay('[data-view="%s"]' % v)
        f.st['cam'] = {'cx': r['x'] - 60, 'cy': r['y'] + 140, 's': 1.9}
        f.fade(0, 0.5)
        f.hold(0.5)
        f.click('[data-view="%s"]' % v, MGR, 0.5)
        if f.exists('.kpi::Follow-ups'):
            f.cam('.kpi::Follow-ups', s=1.9, dx=-200, dur=1.2)
            f.set(cap=cap(mgr, 'Follow-ups due today are counted for you.', MGR))
            f.hold(2.2)
        C = self.fu['color']
        f.set(spot={'sel': card(self.fu['id']), 'color': C, 'dim': dim_of(C)})
        f.cam(card(self.fu['id']), s=1.6, top=200, dur=1.3)
        f.hold(1.0)

    def s_fu(self, f):
        t = self.fu; C, cid, k = t['color'], t['id'], self.key(t)
        i = self.T.index(t)
        if self.short:  # no manager scene: jump straight to three days later
            self.jump_days(f.pg)
            f.set(spot={'sel': card(cid), 'color': C, 'dim': dim_of(C)}, cur=None)
            r = f.lay(card(cid))
            f.st['cam'] = {'cx': r['x'] + r['w'] / 2, 'cy': r['y'] + (540 - 170) / 1.75, 's': 1.75}
            f.set(chip={'text': k, 'sub': '3 days later · follow-up', 'color': C},
                  cap=cap(k, t.get('fuCaption', 'No booking yet. The card is back on top.'), C))
            f.st['leg'][i] = 3
            f.fade(0, 0.5)
        f.st['fade'] = 0
        f.set(chip={'text': k, 'sub': 'Follow-up' if not self.short else '3 days later · follow-up', 'color': C},
              cap=cap(k, t.get('fuCaption', 'No booking yet. The card is back on top.'), C))
        f.st['leg'][i] = 3
        f.cam(card(cid), s=1.75, top=170, dur=1.0)
        f.hold(1.6)
        f.click(act(cid, 'reply'), C, 0.3)
        f.cam(act(cid, 'send'), s=1.55, dy=-200, dur=1.2)
        f.set(cap=cap(k, 'A short follow-up is drafted, with the same link.', C))
        if f.exists(act(cid, 'langen')):
            f.click(act(cid, 'langen'), C, 0.2)
        f.hold(2.0)
        f.click(act(cid, 'edit'), C, 0.3)
        f.set(cap=cap(k, 'Staff can edit it before sending.', C))
        ta = 'article.card[data-id="%s"] textarea[data-draft]' % cid
        base = f.pg.evaluate("s=>document.querySelector(s).value", ta).rstrip()
        f.cam(ta, s=1.55, dy=40, dur=0.7)
        f.type(ta, base, t.get('fuAdd', ' Happy to help with anything else.'), dur=2.2)
        f.hold(0.5)
        f.click(act(cid, 'edit'), C, 0.4)
        f.cam(act(cid, 'send'), s=1.55, dy=-200, dur=0.7)
        f.click(act(cid, 'send'), C, 0.3)
        f.set(cap=cap(k, 'Sent. The follow-up reminder clears.', C))
        f.cam(card(cid), s=1.75, top=170, dur=1.0)
        f.hold(1.4)
        f.fade(1, 0.4)

    def s_sale(self, f):
        pg = f.pg
        pg.evaluate("document.querySelector('[data-view=\"all\"]').click()")
        when = self.t0 + datetime.timedelta(days=3, hours=4, minutes=30)
        pg.clock.pause_at(when)
        ids = [t['id'] for t in self.T]
        pg.evaluate("""ids=>{const B=window.__b; ids.forEach((id,i)=>{const c=B.byId(id); c.home=c.col; c.col='done'; c.doneAt='Done'; c.doneTs=Date.now()+i*60000; c.open=false; c.openOrig=false; c.editing=false;}); B.render();}""", ids)
        f.set(spot={'sel': 'section.col[data-col="done"]', 'color': SALE, 'dim': 'rgba(14,28,10,.55)'}, cur=None,
              chip={'text': 'Lead to sale', 'sub': self.label(when, '%a %d %b'), 'color': SALE},
              rings=[{'sel': card(t['id']), 'color': t['color']} for t in self.T],
              cap=cap('Lead to sale', 'All %d close, and each card moves to Done.' % len(self.T), SALE))
        rs = [f.lay(card(i)) for i in ids]
        y0 = min(r['y'] for r in rs); y1 = max(r['y'] + r['h'] for r in rs)
        f.st['cam'] = {'cx': min(r['x'] for r in rs) - 120, 'cy': (y0 + y1) / 2 + 60, 's': min(1.35, 760 / max(1, y1 - y0))}
        f.st['leg'] = list(f.st['leg'] or [2] * len(self.T))
        f.fade(0, 0.5)
        f.hold(0.4)
        pills = []
        for i, t in enumerate(self.T):
            pills.append({'sel': card(t['id']), 'side': 'left', 'color': t['color'], 'text': t.get('sale', 'Closed'), 'o': 0})
            f.st['leg'][i] = 4
            for kk in range(1, 10):
                pills[-1]['o'] = kk / 9
                f.set(pills=pills)
                f.frame()
            f.hold(0.8)
        if self.F.get('closedTotal'):
            f.set(pills=pills + [{'big': True, 'x': 300, 'y': 820, 'text': self.F['closedTotal']}])
        f.hold(2.2)
        f.fade(1, 0.4)


def contact_line():
    """End-card contact from operator.json at the repo root (who is pitching)."""
    op = json.load(open(os.path.join(KIT, 'operator.json'), encoding='utf-8'))
    return ' · '.join(x for x in ('<b>%s</b>' % op['name'], op.get('whatsapp') and 'WhatsApp ' + op['whatsapp'], op.get('email')) if x)


def film_cfg(prof, pdir, story):
    b, F = prof['brand'], prof['film']
    c = b['colors']
    lg = b.get('logos', {})
    names = [x['name'] for x in prof['board']['channels'].values() if x['name'] != 'Website']
    return {
        'main': story.main, 'accent': c['accent'], 'band': c['band'], 'bg': c['bg'], 'ink': F.get('inkColor', shade(c['band'], -0.3)),
        'bgA': shade(c['accent'], -0.33), 'bgB': shade(c['band'], -0.55),
        'headFont': "'%s',Georgia,serif" % b.get('fonts', {}).get('body', 'Georgia'),
        'logoIcon': data_uri(os.path.join(pdir, lg.get('iconLight') or lg.get('icon', ''))),
        'logoWord': data_uri(os.path.join(pdir, lg.get('wordLight') or lg.get('word', ''))),
        'everyTitle': F.get('everyTitle', 'Guests write from everywhere'),
        'incoming': F['incoming'], 'channelsLine': F.get('channelsLine', ' · '.join(names)),
        'leakTags': F.get('leakTags', []), 'badReplies': F.get('badReplies', []),
        'leakCaption': F.get('leakCaption', ['Today', 'Slow replies, no follow-up, a different voice on every shift.']),
        'gm': F['gm'], 'legDef': story.legDef, 'endLine': F.get('endLine', 'Every guest message on one board.'),
        'cta': F.get('cta', 'Free 30 to 60 day pilot'), 'contact': F.get('contact') or contact_line(),
    }


def run_board(pw, board, prof, story, out, only, pace, dry, stills):
    b = pw.chromium.launch(args=['--no-sandbox'])
    pg = b.new_page(viewport={'width': 1920, 'height': 1080})
    fonts.setup(pg, [prof['brand'].get('fonts', {}).get(k) for k in ('head', 'body')], os.path.join(KIT, '.cache', 'fonts'))
    errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.clock.install(time=story.t0 - datetime.timedelta(minutes=2))
    pg.goto('file://' + os.path.abspath(board) + '?mode=full&film=1', wait_until='load')
    pg.wait_for_timeout(1500)
    pg.evaluate('localStorage.clear()')
    pg.clock.pause_at(story.t0)
    pg.evaluate(OVERLAY)
    fixed = holds = 0
    st = {}
    for name, fn in story.board_scenes():
        rec = not dry and (not only or name in only)
        f = Film(pg, os.path.join(out, name + '.mp4'), pace=pace, dry=(not rec) or stills, speed=story.speed)
        f.st.update({k: v for k, v in st.items() if k in ('leg', 'legDef', 'cam', 'spot', 'cur')})
        f.st['legDef'] = story.legDef
        f.st['fade'] = 1
        fn(f)
        if stills and rec:
            f.st['fade'] = 0
            pg.evaluate('s=>window.__film.apply(s)', f.st)
            pg.screenshot(path=os.path.join(out, name + '.png'))
        d = f.close()
        fixed += f.frames - f.hold_frames
        holds += f.hold_frames
        if rec and not stills:
            print('%-12s %5.1f s' % (name, d), flush=True)
        elif dry and os.environ.get('FILM_DEBUG'):
            print('%-12s motion %5.1f  holds %5.1f' % (name, (f.frames - f.hold_frames) / FPS, f.hold_frames / FPS), flush=True)
        st = dict(f.st)
    b.close()
    if errs:
        print('page errors:', errs)
    return fixed, holds


def run_designed(pw, cfg, prof, out, only, scale, stills):
    b = pw.chromium.launch(args=['--no-sandbox', '--allow-file-access-from-files'])
    pg = b.new_page(viewport={'width': 1920, 'height': 1080})
    bf = prof['brand'].get('fonts', {})
    fonts.setup(pg, [bf.get('head'), bf.get('body')], os.path.join(KIT, '.cache', 'fonts'))
    pg.goto('file://' + os.path.join(HERE, 'designed.html'), wait_until='load')
    if bf.get('google'):
        pg.evaluate('''g=>new Promise(r=>{const l=document.createElement('link'); l.rel='stylesheet'; l.href='https://fonts.googleapis.com/css2?'+g+'&display=swap'; l.onload=l.onerror=r; document.head.appendChild(l);})''', bf['google'])
    pg.evaluate('c=>{window.FILM=c}', cfg)
    pg.evaluate("()=>{render('gm',3,6);render('end',3,6);return document.fonts.ready.then(()=>1)}")
    for name, (sc, dur) in DESIGNED.items():
        if only and name not in only:
            continue
        dur = dur * scale
        if stills:
            pg.evaluate('([s,t,d])=>render(s,t,d)', [sc, dur * 0.7, dur])
            pg.screenshot(path=os.path.join(out, name + '.png'))
            continue
        tmp = os.path.join(out, name + '.tmp.mp4')
        pr = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'image2pipe', '-framerate', str(FPS), '-c:v', 'mjpeg', '-i', '-', '-vf', 'format=yuv420p',
                               '-c:v', 'libx264', '-crf', '18', '-preset', 'veryfast', '-pix_fmt', 'yuv420p', '-r', str(FPS), tmp], stdin=subprocess.PIPE)
        for i in range(int(dur * FPS)):
            pg.evaluate('([s,t,d])=>render(s,t,d)', [sc, i / FPS, dur])
            pr.stdin.write(pg.screenshot(type='jpeg', quality=92))
        pr.stdin.close(); pr.wait()
        if pr.returncode == 0:
            os.replace(tmp, os.path.join(out, name + '.mp4'))
        print('%-12s %5.1f s' % (name, dur), flush=True)
    b.close()


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('profile_dir')
    ap.add_argument('--minutes', type=float)
    ap.add_argument('--music')
    ap.add_argument('--only', default='')
    ap.add_argument('--stills', action='store_true')
    a = ap.parse_args()
    pdir = os.path.abspath(a.profile_dir)
    check_profile.require(pdir)
    prof = json.load(open(os.path.join(pdir, 'business-profile.json'), encoding='utf-8'))
    out = os.path.join(pdir, 'out', 'film')
    os.makedirs(out, exist_ok=True)
    board = build_board.build(pdir, os.path.join(pdir, 'out', prof['id'] + '-board.html'))
    target = 60 * (a.minutes or prof['film'].get('minutes', 1.5))
    story = Story(pdir, prof, short=target < 100)
    story.speed = 0.8 if story.short else 1.0
    cfg = film_cfg(prof, pdir, story)
    only = set(x for x in a.only.split(',') if x)
    designed = sum(d for _, d in DESIGNED.values())
    with sync_playwright() as pw:
        fixed, holds = run_board(pw, board, prof, story, out, set(), 1.0, True, False)
        fixed_s, holds_s = fixed / FPS, holds / FPS
        # short films also trim the designed scenes a little
        dscale = 0.85 if target < 100 else 1.0
        pace = max(0.75, min(1.6, (target - designed * dscale - fixed_s) / holds_s))  # below 0.75 captions get hard to read
        print('motion %.1f s, holds %.1f s, designed %.1f s -> pace %.2f for %.0f s' % (fixed_s, holds_s, designed * dscale, pace, target))
        if not only or any(n.startswith(('s01', 's02', 's10', 's11')) for n in only):
            run_designed(pw, cfg, prof, out, only, dscale, a.stills)
        run_board(pw, board, prof, story, out, only, pace, False, a.stills)
    if a.stills:
        print('stills in', out)
        return
    order = ['s01_every', 's02_leak'] + [n for n, _ in story.board_scenes()] + ['s10_gm', 's11_end']
    missing = [n for n in order if not os.path.exists(os.path.join(out, n + '.mp4'))]
    if missing:
        sys.exit('missing scenes: %s' % missing)
    lst = os.path.join(out, 'list.txt')
    open(lst, 'w').write(''.join("file '%s.mp4'\n" % n for n in order))
    silent = os.path.join(out, 'joined.mp4')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', lst, '-c', 'copy', silent], check=True)
    final = os.path.join(pdir, 'out', prof['id'] + '-film.mp4')
    music = a.music or prof['film'].get('music')
    if music:
        dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', silent], capture_output=True, text=True).stdout)
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', silent, '-stream_loop', '-1', '-i', music, '-map', '0:v', '-map', '1:a', '-c:v', 'copy',
                        '-af', 'afade=t=in:d=1,afade=t=out:st=%.2f:d=2.5,volume=0.8' % (dur - 2.5), '-c:a', 'aac', '-b:a', '160k', '-t', '%.2f' % dur, final], check=True)
    else:
        shutil.copy(silent, final)
    d = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', final], capture_output=True, text=True).stdout.strip()
    print('film', final, '%.1f s' % float(d))


if __name__ == '__main__':
    main()
