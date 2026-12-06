#!/usr/bin/env python3
"""Board screenshots for the offer deck, at 2x, with the film's fixed clock and local fonts.

  python board/shots.py profiles/<id>          -> profiles/<id>/out/shots/*.png

Writes
  overview-pilot.png     the board as the pilot would start (pilot channels only)
  overview-full.png      the full board, every channel
  thread-a-reply.png     film thread A's card, open on the reply tab (Book Direct link visible)
  <view>-view.png        one per focused view in board.views (e.g. events-view.png, experiences-view.png)
Rebuilds the board first (which runs the profile check).
"""
import datetime, json, os, sys
from zoneinfo import ZoneInfo

HERE = os.path.dirname(os.path.abspath(__file__))
KIT = os.path.dirname(HERE)
sys.path.insert(0, HERE)
sys.path.insert(0, os.path.join(KIT, 'film'))
import build_board  # noqa: E402
import fonts  # noqa: E402
from playwright.sync_api import sync_playwright  # noqa: E402

W, H, SCALE = 1600, 900, 2   # 16:9, so a shot fills a slide frame without letterboxing


def clock(prof):
    tz = ZoneInfo(prof['locale']['tz'])
    t = datetime.datetime.fromisoformat(prof.get('film', {}).get('clock', '2026-11-11T10:00')).replace(tzinfo=tz)
    return t.astimezone(datetime.timezone.utc)


def main(pdir):
    pdir = os.path.abspath(pdir)
    prof = json.load(open(os.path.join(pdir, 'business-profile.json'), encoding='utf-8'))
    board = build_board.build(pdir)
    out = os.path.join(pdir, 'out', 'shots')
    os.makedirs(out, exist_ok=True)
    fams = [prof['brand'].get('fonts', {}).get(k) for k in ('head', 'body')]
    t0 = clock(prof)
    thread_a = next((t for t in prof.get('film', {}).get('threads', []) if t.get('key') == 'A'), None)
    errors, written = [], []
    with sync_playwright() as pw:
        b = pw.chromium.launch(args=['--no-sandbox'])

        def page(query):
            pg = b.new_page(viewport={'width': W, 'height': H}, device_scale_factor=SCALE)
            fonts.setup(pg, fams, os.path.join(KIT, '.cache', 'fonts'))
            pg.on('pageerror', lambda e: errors.append('%s: %s' % (query, e)))
            pg.clock.install(time=t0)
            pg.clock.pause_at(t0)
            pg.goto('file://' + board + query, wait_until='load')
            pg.evaluate('localStorage.clear()')
            pg.wait_for_timeout(1200)
            return pg

        def save(pg, name, **kw):
            path = os.path.join(out, name)
            (pg.locator(kw.pop('el')).screenshot(path=path, **kw) if 'el' in kw else pg.screenshot(path=path, **kw))
            written.append(path)

        for mode in ('pilot', 'full'):
            pg = page('?mode=%s&view=all' % mode)
            save(pg, 'overview-%s.png' % mode)
            pg.close()

        if thread_a:
            cid = thread_a['id']
            pg = page('?mode=full&view=all')   # not ?open=: that already opens the card, and a click would close it
            card = 'article.card[data-id="%s"]' % cid
            pg.locator(card + ' [data-act="reply"]').first.click()
            pg.wait_for_timeout(400)
            if pg.locator(card + ' [data-act="send"]').count() == 0:
                sys.exit('thread A card %s did not open on the reply tab' % cid)
            # unpin sticky bars so they don't cover the card, then crop: guest's message -> Send button
            clip = pg.evaluate("""c=>{
              document.querySelectorAll('*').forEach(e=>{const p=getComputedStyle(e).position; if(p==='sticky'||p==='fixed') e.style.position='static';});
              const card=document.querySelector(c), ins=card.querySelectorAll('.msg.in'), send=card.querySelector('[data-act="send"]');
              const top=(ins.length?ins[ins.length-1]:card).getBoundingClientRect(), bot=send.getBoundingClientRect(), r=card.getBoundingClientRect();
              const y=scrollY;
              return {x:r.left-8, y:top.top+y-16, width:r.width+16, height:bot.bottom-top.top+32};}""", card)
            path = os.path.join(out, 'thread-a-reply.png')
            pg.screenshot(path=path, full_page=True, clip=clip)
            written.append(path)
            pg.close()

        for v in prof['board']['views']:
            if v[0] == 'all':
                continue
            pg = page('?mode=full&view=%s' % v[0])
            save(pg, '%s-view.png' % v[0])
            pg.close()
        b.close()
    for p in written:
        print(os.path.relpath(p))
    if errors:
        sys.exit('page errors:\n  ' + '\n  '.join(errors))


if __name__ == '__main__':
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    main(sys.argv[1])
