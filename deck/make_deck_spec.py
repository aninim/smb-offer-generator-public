#!/usr/bin/env python3
"""Build the 12-slide offer deck spec for Google Slides from a prospect profile.

  python deck/make_deck_spec.py profiles/<id>            -> out/deck-spec.json + out/deck-images.json
  python deck/make_deck_spec.py profiles/<id> --check    also runs slides_helper.py build on it and fails on
                                                         any warning except the allowed small-text ones

The spec is the input of the google-workspace skill's `slides_helper.py build` (10 x 5.625 in page).
Every number comes from deck/pricing.quote() or the profile. Screenshots are labelled placeholder boxes
(ids sN_img...); out/deck-images.json maps each id to its PNG (from board/shots.py) and its box, so the
image can be dropped in with createImage at the same place once it has a public URL.
"""
import argparse, datetime, glob, json, os, re, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
KIT = os.path.dirname(HERE)
sys.path.insert(0, HERE)
sys.path.insert(0, os.path.join(KIT, 'tools'))
import pricing  # noqa: E402
import check_profile  # noqa: E402

PW, PH = 10.0, 5.625
M = 0.5                       # side margin
TITLE = dict(x=M, y=0.3, w=PW - 2 * M, h=1.2, size=28, bold=True)   # holds two lines at 28 pt
BODY = 16
HELPER_GLOBS = [os.path.expanduser('~/.claude/skills/**/google-workspace/scripts/slides_helper.py'),
                os.path.expanduser('~/Library/Application Support/Claude/**/google-workspace/scripts/slides_helper.py')]
ALLOWED_WARN = re.compile(r'under 14 ?pt|below 14 ?pt|< ?14 ?pt|small text', re.I)


def join(xs, last='and'):
    xs = [x for x in xs if x]
    return xs[0] if len(xs) == 1 else ', '.join(xs[:-1]) + ' %s %s' % (last, xs[-1]) if xs else ''


class Deck:
    def __init__(self, prof):
        b = prof['brand']
        c, f = b['colors'], b.get('fonts', {})
        self.bg, self.band, self.accent = c['bg'], c['band'], c['accent']
        self.ink = b.get('deckInk', c['band'])
        self.card = b.get('deckCard', '#ffffff')
        self.head, self.body = f.get('head', 'Georgia'), f.get('body', 'Georgia')
        self.slides, self.images = [], {}

    def slide(self, n, dark=False):
        s = {'id': 's%d_slide' % n, 'layout': 'BLANK', 'index': n - 1, 'elements': [
            {'id': 's%d_bg' % n, 'type': 'rect', 'x': 0, 'y': 0, 'w': PW, 'h': PH, 'fill': self.band if dark else self.bg}]}
        self.slides.append(s)
        return s

    def add(self, s, eid, **el):
        el.setdefault('type', 'text')
        if el['type'] in ('text', 'rect', 'round_rect') and 'text' in el:
            el.setdefault('font', self.body)
            el.setdefault('color', self.ink)
            el.setdefault('size', BODY)
        s['elements'].append(dict(id='%s_%s' % (s['id'][:-6], eid), **el))

    def title(self, s, text, **kw):
        self.add(s, 'title', text=text, font=self.head, color=kw.pop('color', self.ink), **{**TITLE, **kw})

    def image(self, s, eid, png, x, y, w, h, label):
        iid = '%s_%s' % (s['id'][:-6], eid)
        self.add(s, eid, type='rect', x=x, y=y, w=w, h=h, fill=self.card, text='Screenshot: %s\n%s' % (label, os.path.basename(png)),
                 size=14, color=self.ink, align='CENTER')
        self.images[iid] = {'file': png, 'x': x, 'y': y, 'w': w, 'h': h, 'label': label}

    def footer(self, s, text, color=None):
        self.add(s, 'foot', text=text, x=M, y=PH - 0.5, w=PW - 2 * M, h=0.35, size=10, color=color or self.ink)


def build(pdir):
    pdir = os.path.abspath(pdir)
    prof = json.load(open(os.path.join(pdir, 'business-profile.json'), encoding='utf-8'))
    op = json.load(open(os.path.join(KIT, 'operator.json'), encoding='utf-8'))
    q = pricing.quote(prof)
    b, biz, res, F, brd = prof['brand'], prof['business'], prof.get('research', {}), prof.get('film', {}), prof['board']
    short, unit = b['short'], q['unitName']
    shots = os.path.join(pdir, 'out', 'shots')
    shot = lambda n: os.path.relpath(os.path.join(shots, n), KIT)
    thread_a = next((t for t in F.get('threads', []) if t.get('key') == 'A'), None)
    cust = brd.get('terms', {}).get('customer', 'Guest')          # "Guest" for hotels, "Customer" for shops
    counted = 'sales from board links' if q.get('sale') else 'direct bookings'
    D = Deck(prof)
    days = q['pilotDays']

    # 1 Cover
    s = D.slide(1, dark=True)
    D.title(s, b['name'], y=1.5, h=0.8, size=32, color=D.bg)
    D.add(s, 'promise', text=F.get('endLine', 'Every guest message on one board.'), x=M, y=2.35, w=9, h=0.6, size=22, color=D.bg)
    D.add(s, 'cta', type='round_rect', text='Free %s day pilot' % days, x=M, y=3.2, w=3.6, h=0.55, fill=D.accent, color=D.band, bold=True, size=16, align='CENTER')
    D.footer(s, 'Prepared for %s by %s · %s' % (short, op['name'], datetime.date.today().strftime('%B %Y')), color=D.bg)

    # 2 Why I'm writing
    s = D.slide(2)
    D.title(s, "Why I'm writing to %s" % short)
    pts = res.get('visitPoints') or ['I looked at how %ss reach %s online: %s.' % (cust.lower(), short, join(c['channel'] for c in res.get('channelsFound', [])))]
    if biz.get('otas'):
        pts = pts + ['Guests book through %s, and through your own booking page.' % join(biz['otas'])]
    D.add(s, 'body', text='\n'.join(pts), x=M, y=1.5, w=9, h=3.2, bullets=True, space_below=10)

    # 3 What booking sites cost
    s = D.slide(3)
    if q.get('commission'):
        D.title(s, 'Each %d-night booking-site stay costs about %s in commission' % (q['nights'], q['commissionText']))
        cards = [(q['stayText'], 'a typical stay: %d nights at %s (%s)' % (q['nights'], q['rateText'], biz['rates'][0].get('room', 'lowest rate'))),
                 (q['commissionText'], 'commission at %d%% on that stay' % q['pct']),
                 (str(q['breakEvenStays']), 'direct stays a month cover the %s monthly fee' % q['localText'])]
        for i, (big, small) in enumerate(cards):
            x = M + i * 3.05
            D.add(s, 'c%d' % i, type='round_rect', x=x, y=1.65, w=2.85, h=2.4, fill=D.card, text=big + '\n' + small,
                  size=16, align='CENTER')
        D.add(s, 'c_note', text=biz.get('otaCommissionNote', ''), x=M, y=4.3, w=9, h=0.4, size=14)
        D.footer(s, 'Rate: %s rate card. Commission: %d%% (%s). Fee: deck/pricing.py.' % (short, q['pct'], 'to confirm' if not biz.get('otaCommissionNote') else 'their own figure'))
    elif q.get('sale'):
        D.title(s, 'A typical sale is %s. The board is %s a month' % (q['saleText'], q['localText']))
        be = q.get('breakEvenSales')
        cards = [(q['saleText'], 'a typical sale: %s' % q['saleItem']),
                 (q['localText'], 'the board, a month after the free pilot'),
                 (str(be) if be else 'To confirm', 'sales a month cover the fee' if be else 'sales a month cover the fee: depends on your margin')]
        for i, (big, small) in enumerate(cards):
            D.add(s, 'c%d' % i, type='round_rect', x=M + i * 3.05, y=1.65, w=2.85, h=2.4, fill=D.card, text=big + '\n' + small,
                  size=16, align='CENTER')
        D.add(s, 'c_note', text='One %s enquiry that goes unanswered is a sale that may go elsewhere.' % biz.get('saleNoun', 'customer'),
              x=M, y=4.3, w=9, h=0.4, size=14)
        D.footer(s, 'Sale value, not profit. Price from %s. Fee: deck/pricing.py.' % (biz.get('typicalSale', {}).get('source') or 'their own site'))
    else:
        D.title(s, 'Every lost enquiry is a sale that went elsewhere')
        D.add(s, 'body', text='Rates to confirm with %s.' % short, x=M, y=1.6, w=9, h=1)

    # 4 Where messages come from
    s = D.slide(4)
    ch = res.get('channelsFound', [])
    D.title(s, '%s messages arrive in %d places' % (cust, len(ch)) if ch else 'Where %s messages come from' % cust.lower())
    D.add(s, 'chan', text='\n'.join('%s: %s' % (c['channel'], c['where']) for c in ch), x=M, y=1.5, w=4.3, h=3.4, bullets=True, space_below=8, size=15)
    D.add(s, 'pains', type='round_rect', x=5.1, y=1.5, w=4.4, h=3.4, fill=D.card, text='\n'.join(res.get('pains', [])[:6]), size=15, bullets=True)

    # 5 The fix
    s = D.slide(5)
    D.title(s, F.get('endLine', 'Every guest message on one board.').rstrip('.'), h=0.7)
    D.image(s, 'img', shot('overview-pilot.png'), 1.4, 1.0, 7.2, 4.05, 'the board, pilot view')   # 16:9, like the shot
    D.footer(s, 'Look and feel; sample data.')

    # 6 Example: thread A
    s = D.slide(6)
    if thread_a:
        caps = thread_a.get('captions', {})
        D.title(s, 'A %s enquiry, start to finish' % thread_a.get('label', '').lower(), w=5.2)
        lines = [caps[k] for k in ('start', 'translate', 'reply', 'langl', 'send') if caps.get(k)]
        D.add(s, 'steps', text='\n'.join(lines), x=M, y=1.6, w=5.3, h=3.2, bullets=True, space_below=6, size=15)
        D.image(s, 'img', shot('thread-a-reply.png'), 6.2, 0.3, 2.95, 4.65, 'thread A, reply tab')   # tall card crop
        D.add(s, 'foot', text='Sample data. %s in the demo.' % thread_a.get('sale', ''), x=M, y=PH - 0.5, w=5.3, h=0.35, size=10, color=D.ink)

    # 7 Beyond the core unit
    s = D.slide(7)
    D.title(s, 'Beyond %s: %s' % (unit, join([l.get('meta') or l['name'].lower() for l in brd['lanes'][1:] if l['id'] != 'done'])), h=0.7)
    outlets = biz.get('outlets', [])
    D.add(s, 'outlets', text='\n'.join(outlets), x=M, y=1.3, w=2.8, h=3.6, bullets=True, space_below=6, size=15)
    views = [v for v in brd['views'] if v[0] not in ('all',)]
    lane_ids = {l['id'] for l in brd['lanes'][1:]}
    pick = [v for v in views if v[0] in ('events', 'experiences') or v[0] in lane_ids] or views[:2]
    for i, v in enumerate(pick[:2]):
        D.image(s, 'img' if i == 0 else 'img_b', shot('%s-view.png' % v[0]), 3.5 + i * 3.1, 1.5, 2.9, 1.63, '%s view' % v[1])  # 16:9
    D.footer(s, 'Each team sees its own lane. Sample data.')

    # 8 What I found
    s = D.slide(8)
    D.title(s, 'What I found on your site and listings', h=0.7)
    leaks = res.get('leaks', [])
    D.add(s, 'leaks', text='\n'.join(leaks) or 'Nothing to report yet.', x=M, y=1.3, w=9, h=3.0, bullets=True, space_below=8)
    srcs = res.get('sources', [])
    hosts = list(dict.fromkeys(re.sub(r'^(https?://)?(www\.)?([^/]+).*$', r'\3', u) for u in srcs))
    D.footer(s, 'Sources: %d page%s on %s.' % (len(srcs), '' if len(srcs) == 1 else 's', join(hosts[:3])) + (' "To confirm" = not verified yet.' if any('to confirm' in l.lower() for l in leaks) else ''))

    # 9 How the pilot works
    s = D.slide(9)
    D.title(s, 'A %s day pilot, measured on your own %s' % (days, 'sales' if q.get('sale') else 'bookings'))
    steps = [('1  Set up', 'I connect your channels and load your rates, answers and house voice.'),
             ('2  Run', '%s days of real %s enquiries on the board.' % (days, cust.lower())),
             ('3  Count', '%s by tracking code, against last month as the baseline.' % (counted[0].upper() + counted[1:])),
             ('4  Decide', 'You keep it for the monthly fee, or it is switched off.')]
    for i, (h, t) in enumerate(steps):
        D.add(s, 'p%d' % i, type='round_rect', x=M + i * 2.3, y=1.7, w=2.1, h=2.7, fill=D.card, text=h + '\n' + t, size=14)
    D.footer(s, 'Scorecard every two weeks. The fee proposal comes before the pilot ends.')

    # 10 Safe by design
    s = D.slide(10)
    D.title(s, 'Your staff send every reply', h=0.7)
    eng = brd.get('bookDirect', {}).get('engineName', 'your booking engine')
    safe = [('Staff send everything', 'Replies are drafted and waiting. A person checks and sends each one.'),
            ('One tracking code', 'Nothing changes in %s except one tracking code to count %s.' % (eng, counted)),
            ('Off any time', 'Switch it off whenever you like. Your accounts and %s lists stay yours.' % cust.lower())]
    for i, (h, t) in enumerate(safe):
        D.add(s, 'f%d' % i, type='round_rect', x=M + i * 3.05, y=1.5, w=2.85, h=2.8, fill=D.card, text=h + '\n' + t, size=15)

    # 11 Products and your quote
    s = D.slide(11)
    if q.get('breakEvenStays'):
        D.title(s, '%s a month after the pilot, covered by %d direct stays' % (q['localText'], q['breakEvenStays']))
    elif q.get('breakEvenSales'):
        D.title(s, '%s a month after the pilot, covered by %d sales' % (q['localText'], q['breakEvenSales']))
    else:
        D.title(s, '%s a month after the free pilot' % q['localText'])
    board = q['board']
    rows = [['Product', 'What it does', 'Price'],
            [board['name'], board['short'], '%s / month after the pilot' % q['localText']]]
    rows += [[e['name'], e['short'], e['price']] for e in q['extras']]
    D.add(s, 'table', type='table', x=M, y=1.6, w=9, rows=rows, header=True, size=14, col_widths=[2.2, 4.8, 2.0], row_h=0.72,
          col_align=['START', 'START', 'END'])
    D.footer(s, '%s = %s. Message fees from Meta / WhatsApp and your other tools are paid by you directly.' % (q['localText'], q['usdText']) if q['localText'] != q['usdText']
             else 'Message fees from Meta / WhatsApp and your other tools are paid by you directly.')

    # 12 Next step
    s = D.slide(12, dark=True)
    D.title(s, 'Next step: pick a start date', color=D.bg, h=0.7)
    need = ['A start date', 'One person who owns the pilot on your side', 'Access to: ' + join([c['name'] for c in brd['channels'].values()])]
    give = ['Setup, at no cost during the pilot', 'The board, in your colours', 'The website fix list, yours to keep', 'A scorecard every two weeks']
    D.add(s, 'need', text='What I need from you\n' + '\n'.join(need), x=M, y=1.3, w=4.3, h=2.6, color=D.bg, size=15)
    D.add(s, 'give', text='What you get from me\n' + '\n'.join(give), x=5.2, y=1.3, w=4.3, h=2.6, color=D.bg, size=15)
    D.add(s, 'ask', text='If the pilot works, would you be open to a short case study? Not a condition.', x=M, y=4.0, w=9, h=0.5, color=D.bg, size=14)
    D.footer(s, ' · '.join(x for x in (op['name'], op.get('whatsapp') and 'WhatsApp ' + op['whatsapp'], op.get('email')) if x), color=D.bg)

    return prof, {'slides': D.slides}, D.images


def screen_text(spec):
    for s in spec['slides']:
        for el in s['elements']:
            if el.get('text'):
                yield el['id'], el['text']
            for r in el.get('rows', []):
                for c in r:
                    yield el['id'], c


def guard(prof, spec):
    """The deck's own copy rules: no "perk", no names from research.doNotShow."""
    hidden = [n for n in prof.get('research', {}).get('doNotShow', []) if n]
    probs = []
    for eid, t in screen_text(spec):
        if re.search(r'\bperk', t, re.I):
            probs.append('%s says "perk"' % eid)
        probs += ['%s shows "%s" (research.doNotShow)' % (eid, n) for n in hidden if n.lower() in t.lower()]
    return probs


def helper_path():
    if os.environ.get('SLIDES_HELPER'):
        return os.environ['SLIDES_HELPER']
    for g in HELPER_GLOBS:
        hits = glob.glob(g, recursive=True)
        if hits:
            return hits[0]
    return None


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('profile_dir')
    ap.add_argument('--check', action='store_true', help='run slides_helper.py build and fail on disallowed warnings')
    a = ap.parse_args()
    check_profile.require(a.profile_dir)
    prof, spec, images = build(a.profile_dir)
    probs = guard(prof, spec)
    if probs:
        sys.exit('deck copy check failed:\n  - ' + '\n  - '.join(probs))
    out = os.path.join(os.path.abspath(a.profile_dir), 'out')
    os.makedirs(out, exist_ok=True)
    sp, ip = os.path.join(out, 'deck-spec.json'), os.path.join(out, 'deck-images.json')
    json.dump(spec, open(sp, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    json.dump(images, open(ip, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    missing = [v['file'] for v in images.values() if not os.path.exists(os.path.join(KIT, v['file']))]
    print(os.path.relpath(sp))
    print(os.path.relpath(ip))
    if missing:
        print('screenshots not made yet (run board/shots.py): %s' % ', '.join(os.path.basename(m) for m in missing))
    if a.check:
        h = helper_path()
        if not h:
            sys.exit('slides_helper.py not found; set SLIDES_HELPER to its path')
        r = subprocess.run([sys.executable, h, 'build', sp, '--page', '10x5.625'], capture_output=True, text=True)
        if r.returncode != 0:
            sys.exit('slides_helper build failed:\n' + r.stderr)
        warns = [w for w in r.stderr.splitlines() if w.strip()]
        bad = [w for w in warns if not ALLOWED_WARN.search(w)]
        print('slides_helper build: %d requests, %d warnings (%d allowed small-text)'
              % (len(json.loads(r.stdout).get('requests', [])), len(warns), len(warns) - len(bad)))
        for w in warns:
            print('  ' + ('ok   ' if w not in bad else 'FIX  ') + w)
        if bad:
            sys.exit(1)


if __name__ == '__main__':
    main()
