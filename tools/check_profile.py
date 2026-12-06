#!/usr/bin/env python3
"""Check a prospect profile before building anything from it.

  python tools/check_profile.py profiles/<id>

Fails (exit 1) with one line per problem when:
  - a required key is missing
  - a film thread id is not a card in board-data.js
  - a role named in board.views is not in board.roles
  - a board lane has no cards
  - a logo file is missing
  - a film caption is longer than 60 characters
  - on-screen copy uses a banned word ("perk") or a name listed in research.doNotShow
build_board.py and film.py call check() first, so a bad profile stops before rendering.
"""
import json, os, re, shutil, subprocess, sys

REQUIRED = [
    'id', 'brand.name', 'brand.short', 'brand.colors.bg', 'brand.colors.band', 'brand.colors.accent', 'brand.logos.icon',
    'locale.tz', 'locale.tzLabel', 'locale.currency', 'locale.numberLocale',
    'business.type', 'business.unitName',
    'board.views', 'board.roles', 'board.lanes', 'board.channels', 'board.categories', 'board.bookDirect', 'board.promo',
    'copy.digestTitle', 'copy.digestFull', 'copy.digestPilot', 'copy.footFull', 'copy.footPilot', 'copy.footTargets',
    'research.sources', 'film.threads', 'film.incoming', 'film.gm', 'offer',
]
MAX_CAPTION = 60
BANNED = ('perk',)  # Oren's rule: say "tracking code" or "promo"

# Reads board-data.js the way the board does (window.BOARD_DATA(helpers)) and prints what the checks need.
NODE_JS = r"""
const fs=require('fs'), vm=require('vm');
const ctx={window:{}}; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(process.argv[1],'utf8'), ctx);
const d=ctx.window.BOARD_DATA({ago:m=>Date.now()-m*60000, fmtTS:t=>String(t)});
const cards=(d.cards||[]).map(c=>({id:c.id,col:c.col,owner:c.owner}));
const pool=(d.pool||[]).map(c=>({col:c.col,owner:c.owner}));
process.stdout.write(JSON.stringify({cards,pool,guests:Object.keys(d.guests||{})}));
"""


def get(d, path):
    for k in path.split('.'):
        if not isinstance(d, dict) or k not in d:
            return None
        d = d[k]
    return d


def load_data(path):
    """Card ids, lanes and owners from board-data.js: via node if present, else a regex over the cards block."""
    if shutil.which('node'):
        r = subprocess.run(['node', '-e', NODE_JS, path], capture_output=True, text=True)
        if r.returncode == 0:
            return json.loads(r.stdout), None
        return None, 'board-data.js does not load: ' + (r.stderr.strip().splitlines() or ['?'])[-1]
    src = open(path, encoding='utf-8').read()
    block = src[src.find('cards:'):src.find('pool:')]
    cards = [{'id': i, 'col': c, 'owner': None} for i, c in re.findall(r"\{id:'([^']+)'[^\n]*?col:'([^']+)'", block)]
    return {'cards': cards, 'pool': [], 'guests': []}, None


def visible_copy(prof):
    """Every profile string that ends up on screen (board, film, deck)."""
    out = []
    def walk(x, where):
        if isinstance(x, str):
            out.append((where, x))
        elif isinstance(x, list):
            for i, v in enumerate(x):
                walk(v, '%s[%d]' % (where, i))
        elif isinstance(x, dict):
            for k, v in x.items():
                walk(v, where + '.' + k)
    for sec in ('copy', 'film'):
        walk(prof.get(sec), sec)
    walk(get(prof, 'board.promo'), 'board.promo')
    walk(get(prof, 'board.followUp'), 'board.followUp')
    walk(get(prof, 'research.pains'), 'research.pains')
    walk(get(prof, 'research.leaks'), 'research.leaks')
    walk(get(prof, 'research.visitPoints'), 'research.visitPoints')
    return out


def check(pdir):
    """Return a list of problems (empty = fine)."""
    probs = []
    pf = os.path.join(pdir, 'business-profile.json')
    if not os.path.exists(pf):
        return ['missing %s' % pf]
    try:
        prof = json.load(open(pf, encoding='utf-8'))
    except ValueError as e:
        return ['business-profile.json is not valid JSON: %s' % e]
    for k in REQUIRED:
        if get(prof, k) in (None, '', []):
            probs.append('missing required key: %s' % k)

    board = prof.get('board', {})
    roles = set(board.get('roles') or [])
    for v in board.get('views') or []:
        for r in (v[2] or []) if len(v) > 2 else []:
            if r not in roles:
                probs.append('view "%s" uses role "%s", which is not in board.roles' % (v[0], r))
    for r in board.get('asRoles') or []:
        if r not in roles:
            probs.append('board.asRoles has "%s", which is not in board.roles' % r)

    for k, rel in (get(prof, 'brand.logos') or {}).items():
        if rel and not os.path.exists(os.path.join(pdir, rel)):
            probs.append('logo file missing: brand.logos.%s = %s' % (k, rel))

    dpath = os.path.join(pdir, 'board-data.js')
    data, err = (load_data(dpath) if os.path.exists(dpath) else (None, 'missing %s' % dpath))
    if err:
        probs.append(err)
    if data:
        ids = {c['id'] for c in data['cards']}
        cols = {c['col'] for c in data['cards']}
        for t in get(prof, 'film.threads') or []:
            if t.get('id') not in ids:
                probs.append('film thread %s ("%s") has id "%s", which is not a card in board-data.js'
                             % (t.get('key'), t.get('label'), t.get('id')))
        for ln in board.get('lanes') or []:
            if ln['id'] not in cols:
                probs.append('lane "%s" has no cards in board-data.js' % ln['id'])
        lane_ids = {ln['id'] for ln in board.get('lanes') or []}
        for c in data['cards'] + data['pool']:
            if c['col'] not in lane_ids:
                probs.append('card %s is in lane "%s", which is not in board.lanes' % (c.get('id', '(pool)'), c['col']))
            if c.get('owner') and c['owner'] not in roles:
                probs.append('card %s has owner "%s", which is not in board.roles' % (c.get('id', '(pool)'), c['owner']))

    for t in get(prof, 'film.threads') or []:
        caps = dict(t.get('captions') or {})
        if t.get('fuCaption'):
            caps['fuCaption'] = t['fuCaption']
        for k, s in caps.items():
            if len(s) > MAX_CAPTION:
                probs.append('caption %s.%s is %d characters (max %d): "%s"' % (t.get('key'), k, len(s), MAX_CAPTION, s))

    hidden = [n for n in get(prof, 'research.doNotShow') or [] if n]
    for where, s in visible_copy(prof):
        low = s.lower()
        for w in BANNED:
            if re.search(r'\b%s\b' % w, low):
                probs.append('%s uses the word "%s": write "tracking code" or "promo"' % (where, w))
        for n in hidden:
            if n.lower() in low:
                probs.append('%s shows "%s", which research.doNotShow keeps off screen' % (where, n))
    return probs


def require(pdir):
    """Exit with the problem list if the profile fails. Called by the build scripts."""
    probs = check(pdir)
    if probs:
        sys.exit('profile check failed for %s:\n  - %s' % (pdir, '\n  - '.join(probs)))


if __name__ == '__main__':
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    probs = check(sys.argv[1])
    if probs:
        print('FAIL %s' % sys.argv[1])
        for p in probs:
            print('  - ' + p)
        sys.exit(1)
    print('OK %s' % sys.argv[1])
