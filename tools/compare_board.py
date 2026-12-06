#!/usr/bin/env python3
"""Pixel-compare two board HTML files in four views (pilot, full, events, open card).
  python tools/compare_board.py reference.html profiles/greenhouse/out/greenhouse-board.html
Prints the bounding box of any difference (None = identical) and page errors."""
import datetime, os, sys, tempfile
from PIL import Image, ImageChops
from playwright.sync_api import sync_playwright
sys.path.insert(0, os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'film'))
import fonts  # noqa: E402

A, B = (os.path.abspath(x) for x in sys.argv[1:3])
FAM = sys.argv[3:] or ['Gotu', 'Crimson Pro']
T = datetime.datetime(2026, 11, 11, 2, 0, 0, tzinfo=datetime.timezone.utc)
tmp = tempfile.mkdtemp()
cache = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), '.cache', 'fonts')
with sync_playwright() as p:
    b = p.chromium.launch(args=['--no-sandbox'])

    def shot(src, q, path):
        pg = b.new_page(viewport={'width': 1500, 'height': 1000})
        fonts.setup(pg, FAM, cache)
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.clock.install(time=T); pg.clock.pause_at(T)
        pg.goto('file://' + src + q, wait_until='load'); pg.wait_for_timeout(1200)
        pg.screenshot(path=path, full_page=True); pg.close()
        return errs
    ok = True
    for q, tag in (('?mode=pilot', 'pilot'), ('?mode=full', 'full'), ('?mode=full&view=events', 'events'), ('?mode=full&open=b1', 'open')):
        pa, pb = os.path.join(tmp, 'a_' + tag + '.png'), os.path.join(tmp, 'b_' + tag + '.png')
        e1, e2 = shot(A, q, pa), shot(B, q, pb)
        ia, ib = Image.open(pa).convert('RGB'), Image.open(pb).convert('RGB')
        box = None if ia.size != ib.size else ImageChops.difference(ia, ib).getbbox()
        same = ia.size == ib.size and box is None and not e1 and not e2
        ok &= same
        print('%-7s size %s/%s diff %s errors %s %s' % (tag, ia.size, ib.size, box, e1, e2))
    b.close()
print('IDENTICAL' if ok else 'DIFFERENT', '(screenshots in %s)' % tmp)
sys.exit(0 if ok else 1)
