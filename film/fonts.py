"""Serve the brand's Google fonts to Playwright from local @fontsource packages.

Why: headless recording must not depend on Google Fonts loading in time (and some sandboxes block it).
If npm or the package is not available, nothing is routed and the page loads fonts normally."""
import os, pathlib, subprocess

WEIGHTS = (400, 500, 600, 700)


def _slug(fam):
    return fam.lower().replace(' ', '-')


def _ensure(fam, cache):
    d = pathlib.Path(cache) / 'node_modules' / '@fontsource' / _slug(fam) / 'files'
    if not d.exists():
        os.makedirs(cache, exist_ok=True)
        subprocess.run(['npm', 'install', '--silent', '--no-audit', '--no-fund', '--prefix', str(cache), '@fontsource/' + _slug(fam)],
                       stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    return d if d.exists() else None


def setup(pg, families, cache):
    faces, files = [], {}
    for fam in dict.fromkeys(f for f in families if f):
        d = _ensure(fam, cache)
        if not d:
            print('font not available locally, using the live Google font:', fam)
            continue
        for w in WEIGHTS:
            p = d / ('%s-latin-%d-normal.woff2' % (_slug(fam), w))
            if p.exists():
                key = '%s-%d.woff2' % (_slug(fam), w)
                files[key] = p
                faces.append("@font-face{font-family:'%s';font-weight:%d;src:url(https://fonts.local/%s) format('woff2')}" % (fam, w, key))
    if not faces:
        return False
    css = '\n'.join(faces)
    pg.route('**/fonts.googleapis.com/**', lambda r: r.fulfill(status=200, content_type='text/css', body=css, headers={'Access-Control-Allow-Origin': '*'}))
    pg.route('https://fonts.local/**', lambda r: r.fulfill(status=200, content_type='font/woff2',
                                                           body=files[r.request.url.rsplit('/', 1)[1]].read_bytes(), headers={'Access-Control-Allow-Origin': '*'}))
    pg.route('**/fonts.gstatic.com/**', lambda r: r.abort())
    return True
