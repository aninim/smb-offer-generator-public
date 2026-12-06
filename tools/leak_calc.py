#!/usr/bin/env python3
"""Money left on the floor: a monthly leak estimate for one prospect, with every assumption labelled.

  python tools/leak_calc.py profiles/<id>              -> prints the estimate, writes out/leak-report.md
  python tools/leak_calc.py profiles/<id> --json       -> the numbers as JSON (used by pipeline.py and tests)

Reads profiles/<id>/leak.json. Only leaks our add-ons fix are counted (we reply; we never push marketing).
Each input is a number or a [low, high] range, and each driver says
where its inputs came from ("assumption", "owner", "measured: ..."). Drivers:
  missed      enquiries/month x share answered late or never x close rate when answered fast
              x share of those lost because of the delay x value per sale
  commission  commission-channel sales/month x value per sale x commission % x share movable to direct
  other       a fixed monthly amount with its own basis
The fee to compare against is the board baseline from deck/pricing.py (or offer.overrideUSD in leak.json).
This is an estimate to open a conversation, never a quote: the report says so and lists what to confirm.
"""
import json, os, sys

KIT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(KIT, 'deck'))
import pricing  # noqa: E402
import audit_check  # noqa: E402


def jload(path):
    with open(path, encoding='utf-8') as fh:
        return json.load(fh)

DRIVERS = {
    'missed': ('Enquiries lost to slow or missing replies',
               ['enquiriesPerMonth', 'lateOrUnansweredShare', 'closeRateFast', 'lostWhenLate', 'valuePerSale']),
    'commission': ('Commission that direct sales would keep',
                   ['commissionSalesPerMonth', 'valuePerSale', 'commissionPct', 'movableShare']),
    'other': ('Other', ['amountPerMonth']),
}


def rng(v):
    if isinstance(v, (int, float)):
        return float(v), float(v)
    if isinstance(v, list) and len(v) == 2 and all(isinstance(x, (int, float)) for x in v):
        lo, hi = float(min(v)), float(max(v))
        return lo, hi
    raise ValueError('expected a number or [low, high], got %r' % (v,))


def driver_value(kind, d):
    """(low, high) monthly amount for one driver."""
    if kind == 'commission':
        n, v, pct, mov = (rng(d[k]) for k in DRIVERS[kind][1])
        return n[0] * v[0] * pct[0] / 100 * mov[0], n[1] * v[1] * pct[1] / 100 * mov[1]
    lo = hi = 1.0
    for k in DRIVERS[kind][1]:
        a, b = rng(d[k])
        lo, hi = lo * a, hi * b
    return lo, hi


def fee_local(leak):
    off = leak.get('offer', {})
    usd = off.get('overrideUSD') or pricing.BASE_USD
    return usd * (leak.get('usdToLocal') or 1), usd


def problems(leak, catalog):
    p = []
    for k in ('id', 'currency', 'signals', 'drivers'):
        if k not in leak:
            p.append('leak.json: missing "%s"' % k)
    known = set(catalog['signals'])
    for s in leak.get('signals', []):
        if s not in known:
            p.append('leak.json: unknown signal "%s" (see catalog/addons.json)' % s)
    ids = {a['id'] for a in catalog['addons']}
    for a in leak.get('exclude', {}):
        if a not in ids:
            p.append('leak.json: exclude names unknown add-on "%s"' % a)
    for s in leak.get('evidence', {}):
        if s not in leak.get('signals', []):
            p.append('leak.json: evidence for "%s", which is not in signals' % s)
    for kind, d in leak.get('drivers', {}).items():
        if kind not in DRIVERS:
            p.append('leak.json: unknown driver "%s" (use %s)' % (kind, ', '.join(DRIVERS)))
            continue
        for k in DRIVERS[kind][1]:
            if k not in d:
                p.append('leak.json: driver %s is missing "%s"' % (kind, k))
            else:
                try:
                    lo, hi = rng(d[k])
                    if lo < 0:
                        p.append('leak.json: %s.%s is negative' % (kind, k))
                    if k.endswith(('Share', 'Rate', 'Fast', 'Late')) and hi > 1:
                        p.append('leak.json: %s.%s is a share and must be between 0 and 1' % (kind, k))
                except ValueError as e:
                    p.append('leak.json: %s.%s: %s' % (kind, k, e))
        if 'basis' not in d:
            p.append('leak.json: driver %s needs a "basis" (assumption / owner / measured: ...)' % kind)
    return p


def suggest(signals, catalog, exclude=()):
    """Add-ons that fix the seen signals, most signals covered first; built before offer before planned."""
    order = {'built': 0, 'offer': 1, 'planned': 2}
    out = []
    for a in catalog['addons']:
        if a['id'] in exclude:
            continue
        hit = [s for s in a['fixes'] if s in signals]
        if hit:
            out.append((-len(hit), order.get(a['status'], 3), a['id'], a, hit))
    return [(a, hit) for *_, a, hit in sorted(out, key=lambda x: x[:3])]


def estimate(pdir):
    pdir = os.path.abspath(pdir)
    leak = jload(os.path.join(pdir, 'leak.json'))
    catalog = jload(os.path.join(KIT, 'catalog', 'addons.json'))
    probs = problems(leak, catalog)
    if probs:
        raise ValueError('\n'.join(probs))
    rows, lo, hi = [], 0.0, 0.0
    for kind, d in leak['drivers'].items():
        a, b = driver_value(kind, d)
        lo, hi = lo + a, hi + b
        rows.append({'driver': kind, 'label': d.get('label', DRIVERS[kind][0]), 'low': a, 'high': b, 'basis': d['basis'],
                     'inputs': {k: d[k] for k in DRIVERS[kind][1]}})
    fee, usd = fee_local(leak)
    return {'id': leak['id'], 'currency': leak['currency'], 'low': lo, 'high': hi, 'fee': fee, 'feeUSD': usd,
            'lowToFee': lo / fee if fee else None, 'drivers': rows,
            'addons': [{'id': a['id'], 'name': a['name'], 'status': a['status'], 'fixes': hit} for a, hit in suggest(leak['signals'], catalog, leak.get('exclude', {}))],
            'confirm': leak.get('confirm', []), 'signals': leak['signals'], 'evidence': leak.get('evidence', {}), 'fixList': audit_check.fix_list(pdir), 'catalog': catalog}


def money(n, cur):
    return '%s%s' % (cur, '{:,.0f}'.format(n))


def report(e):
    cur = e['currency']
    sig = e['catalog']['signals']
    L = ['# Leak estimate: %s' % e['id'], '',
         '**%s to %s a month** may be left on the table. The board costs %s a month after a free pilot.'
         % (money(e['low'], cur), money(e['high'], cur), money(e['fee'], cur)),
         '', 'Estimate to start a conversation, not a quote. Amounts are sales value, not profit. Every input is listed with where it came from.', '',
         '| Leak | Low | High | Basis |', '|---|---:|---:|---|']
    for r in e['drivers']:
        L.append('| %s | %s | %s | %s |' % (r['label'], money(r['low'], cur), money(r['high'], cur), r['basis']))
    L += ['', '## Inputs', '']
    for r in e['drivers']:
        L.append('- **%s**: ' % r['label'] + '; '.join('%s %s' % (k, v) for k, v in r['inputs'].items()))
    L += ['', '## What we saw', '']
    L += ['- %s%s' % (sig[s]['label'], ': ' + e['evidence'][s] if e['evidence'].get(s) else '') for s in e['signals']]
    L += ['', '## What fixes it', '']
    lc = lambda t: t[:1].lower() + t[1:]
    L += ['- **%s** (%s): fixes %s' % (a['name'], a['status'], ', '.join(lc(sig[s]['label']) for s in a['fixes'])) for a in e['addons']]
    if e['fixList']:
        L += ['', '## Free fix list (yours to keep)', ''] + ['%d. %s' % (i + 1, x) for i, x in enumerate(e['fixList'])]
    if e['confirm']:
        L += ['', '## To confirm with the owner', ''] + ['- ' + c for c in e['confirm']]
    return '\n'.join(L) + '\n'


def main():
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    pdir = sys.argv[1]
    try:
        e = estimate(pdir)
    except (ValueError, FileNotFoundError) as x:
        sys.exit('leak estimate failed for %s:\n%s' % (pdir, x))
    if '--json' in sys.argv:
        e = dict(e)
        e.pop('catalog')
        print(json.dumps(e, ensure_ascii=False, indent=1))
        return
    out = os.path.join(os.path.abspath(pdir), 'out')
    os.makedirs(out, exist_ok=True)
    path = os.path.join(out, 'leak-report.md')
    open(path, 'w', encoding='utf-8').write(report(e))
    print('%s: %s to %s a month vs fee %s (low end = %.1fx the fee)'
          % (e['id'], money(e['low'], e['currency']), money(e['high'], e['currency']), money(e['fee'], e['currency']), e['lowToFee']))
    print('add-ons:', ', '.join('%s (%s)' % (a['id'], a['status']) for a in e['addons']))
    print(os.path.relpath(path))


if __name__ == '__main__':
    main()
