#!/usr/bin/env python3
"""Build a business's demo board: one self-contained HTML file.

  python board/build_board.py profiles/<id>            -> profiles/<id>/out/<id>-board.html
  python board/build_board.py profiles/<id> -o x.html

Reads  profiles/<id>/business-profile.json   (brand, locale, board config, copy)
       profiles/<id>/board-data.js           (sample guests, tickets, incoming pool)
       profiles/<id>/assets/*                (logos, as named in brand.logos)
Fills  board/template.html, and recolours the template theme to the brand colours.
"""
import argparse, base64, colorsys, html, json, mimetypes, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(os.path.dirname(HERE), 'tools'))
import check_profile  # noqa: E402

# The template's own palette (Greenhouse). Brand colours are mapped from these.
BASE = {'bg': '#e9ebe5', 'band': '#4c4e40', 'accent': '#8caa50'}
BASE_ROOT = """  --sage:#e9ebe5; --olive:#4c4e40; --leaf:#8caa50;
  --bg:#e9ebe5; --col:#dfe3d6; --card:#f8f9f4; --card-hi:#eceee6; --line:#d1d7c5; --line-strong:#b9c1a8; --field:#f1f3ec;
  --ink:#3b3d31; --text:#3b3d31; --muted:#626655; --faint:#6b6f5c;
  --booking:#c99a2e; --messages:#a0785a; --events:#5f8aa8; --extras:#8d6fa6; --desk:#4f9c88; --team:#8caa50;
  --ch-email:#6f8296; --ch-whatsapp:#3fa46a; --ch-instagram:#8d6fa6; --ch-bookings:#5f8aa8; --ch-website:#4f9c88;
  --danger:#b84e3c; --ok:#6a9a3a; --warn:#c48a1f; --info:#3f6c8c;
  --shadow:0 1px 2px rgba(60,62,45,.08),0 10px 22px -12px rgba(60,62,45,.28);
  --head:{HEAD};
  --body:{BODY};
  --meta:'Helvetica Neue',Helvetica,Arial,sans-serif;
  color-scheme:light;"""
# vars whose colours carry meaning (status, channel, category) and must not be recoloured
FIXED_VARS = ('--booking', '--messages', '--events', '--extras', '--desk', '--ch-', '--danger', '--ok', '--warn', '--info')


def hx(c):
    c = c.lstrip('#')
    if len(c) == 3:
        c = ''.join(x * 2 for x in c)
    return tuple(int(c[i:i + 2], 16) / 255 for i in (0, 2, 4))


def hls(c):
    return colorsys.rgb_to_hls(*hx(c))


class Theme:
    """Maps the template's olive/sage/leaf palette onto the brand's bg / band / accent."""

    def __init__(self, colors):
        self.new = {k: colors.get(k, BASE[k]).lower() for k in BASE}
        self.identity = self.new == BASE
        h0, _, s0 = hls(BASE['accent']); h1, _, s1 = hls(self.new['accent'])
        self.dh = h1 - h0
        self.sa = min(3.0, s1 / s0) if s0 else 1.0
        hb0, _, sb0 = hls(BASE['bg']); hb1, _, sb1 = hls(self.new['bg'])
        hn1, _, sn1 = hls(self.new['band'])
        # neutrals take the hue of the brand's background (or band if the background is grey)
        self.nh = hb1 if sb1 > 0.03 else hn1
        self.sn = min(3.0, max(sb1, sn1 * 0.6) / sb0) if sb0 else 1.0

    def rgb(self, r, g, b):
        if self.identity:
            return r, g, b
        h, l, s = colorsys.rgb_to_hls(r / 255, g / 255, b / 255)
        deg = h * 360
        if s < 0.25 and (50 <= deg <= 115 or s < 0.05):      # olive-tinted neutrals
            h, s = self.nh, min(1.0, s * self.sn)
        elif 50 <= deg <= 115:                                # leaf-green accents
            h, s = (h + self.dh) % 1.0, min(1.0, s * self.sa)
        else:
            return r, g, b
        r2, g2, b2 = colorsys.hls_to_rgb(h, l, s)
        return round(r2 * 255), round(g2 * 255), round(b2 * 255)

    def css(self, text):
        if self.identity:
            return text
        def hexsub(m):
            r, g, b = (round(x * 255) for x in hx(m.group(0)))
            return '#%02x%02x%02x' % self.rgb(r, g, b)
        def rgbasub(m):
            r, g, b = self.rgb(int(m.group(1)), int(m.group(2)), int(m.group(3)))
            return 'rgba(%d,%d,%d,' % (r, g, b)
        text = re.sub(r'#[0-9a-fA-F]{6}\b', hexsub, text)
        return re.sub(r'rgba\((\d+),\s*(\d+),\s*(\d+),', rgbasub, text)

    def root(self, head, body):
        out = []
        for line in BASE_ROOT.replace('{HEAD}', head).replace('{BODY}', body).split('\n'):
            parts = []
            for decl in re.split(r'(?<=;)\s', line.strip()):
                name = decl.split(':', 1)[0].strip()
                parts.append(decl if name.startswith(FIXED_VARS) else self.css(decl))
            out.append('  ' + ' '.join(parts))
        r = '\n'.join(out)
        # exact brand colours for the three anchors
        r = re.sub(r'--sage:#[0-9a-f]{6}', '--sage:' + self.new['bg'], r)
        r = re.sub(r'--bg:#[0-9a-f]{6}', '--bg:' + self.new['bg'], r)
        r = re.sub(r'--olive:#[0-9a-f]{6}', '--olive:' + self.new['band'], r)
        r = re.sub(r'--leaf:#[0-9a-f]{6}', '--leaf:' + self.new['accent'], r)
        r = re.sub(r'--team:#[0-9a-f]{6}', '--team:' + self.new['accent'], r)
        return r


def data_uri(path):
    mt = mimetypes.guess_type(path)[0] or 'image/png'
    return 'data:%s;base64,%s' % (mt, base64.b64encode(open(path, 'rb').read()).decode())


def font_stack(name, fallback):
    return "'%s',%s" % (name, fallback) if name else fallback


def build(pdir, out=None):
    check_profile.require(pdir)
    prof = json.load(open(os.path.join(pdir, 'business-profile.json'), encoding='utf-8'))
    data_js = open(os.path.join(pdir, 'board-data.js'), encoding='utf-8').read()
    tpl = open(os.path.join(HERE, 'template.html'), encoding='utf-8').read()
    b, copy = prof['brand'], prof['copy']
    th = Theme(b.get('colors', {}))
    f = b.get('fonts', {})
    head = font_stack(f.get('head'), "'%s',Georgia,serif" % f.get('body', 'Georgia') if f.get('body') else 'Georgia,serif')
    body = font_stack(f.get('body'), "Georgia,'Times New Roman',serif")
    if th.identity and f.get('head') == 'Gotu' and f.get('body') == 'Crimson Pro':
        head, body = "'Gotu','Crimson Pro',Georgia,serif", "'Crimson Pro',Georgia,'Times New Roman',serif"
    logos = b['logos']
    lg = lambda k: data_uri(os.path.join(pdir, logos.get(k) or logos['icon']))
    li = lambda xs: '\n'.join('    <li>%s</li>' % x for x in xs)
    # board-only profile subset (keeps research/offer text out of the page)
    page_prof = {'id': prof['id'], 'brand': {'name': b['name'], 'short': b['short']}, 'locale': prof['locale'], 'board': prof['board']}
    fill = {
        'TITLE': html.escape(b.get('boardTitle', b['short'] + ' Smart Board')),
        'FAVICON': lg('favicon'), 'LOGO_ICON': lg('icon'), 'LOGO_WORD': lg('word'), 'LOGO_FOOT': lg('foot'),
        'GOOGLE_FONTS': f.get('google', 'family=Crimson+Pro:wght@400;500;600'),
        'BRAND_SHORT': html.escape(b['short']), 'BRAND_NAME': html.escape(b['name']), 'BRAND_ADDRESS': html.escape(b.get('address', '')),
        'ROLE_OPTIONS': ''.join('<option>%s</option>' % html.escape(r) for r in prof['board'].get('asRoles', prof['board']['roles'][:4])),
        'DIGEST_TITLE': html.escape(copy['digestTitle']),
        'DIGEST_FULL': '\n' + li(copy['digestFull']) + '\n  ', 'DIGEST_PILOT': '\n' + li(copy['digestPilot']) + '\n  ',
        'FOOT_FULL': copy['footFull'], 'FOOT_PILOT': copy['footPilot'], 'FOOT_TARGETS': copy['footTargets'],
        'THEME_VARS': th.root(head, body),
        'PROFILE_JSON': json.dumps(page_prof, ensure_ascii=False),
        'BOARD_DATA_JS': data_js.strip(),
    }
    # recolour the CSS (outside :root) before filling, so profile text is never touched
    i, j = tpl.index('<style>'), tpl.index('</style>')
    css = tpl[i:j]
    k = css.index(':root{'); k2 = css.index('}', k)
    css = th.css(css[:k]) + css[k:k2] + th.css(css[k2:])
    tpl = tpl[:i] + css + tpl[j:]
    for k, v in fill.items():
        if '{{%s}}' % k not in tpl:
            sys.exit('template is missing {{%s}}' % k)
        tpl = tpl.replace('{{%s}}' % k, v)
    left = [x for x in re.findall(r'\{\{([A-Z_]+)\}\}', tpl) if not x.startswith('BOOK_LINK')]  # BOOK_LINK* are data tokens
    if left:
        sys.exit('unfilled placeholders: %s' % left)
    out = out or os.path.join(pdir, 'out', prof['id'] + '-board.html')
    os.makedirs(os.path.dirname(os.path.abspath(out)), exist_ok=True)
    open(out, 'w', encoding='utf-8').write(tpl)
    return out


if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('profile_dir')
    ap.add_argument('-o', '--out')
    a = ap.parse_args()
    print(build(a.profile_dir, a.out))
