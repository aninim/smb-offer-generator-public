#!/usr/bin/env python3
"""Pilot scorecard: does the add-on make the business more than it costs? Run it every two weeks.

  python tools/scorecard.py profiles/<id>            -> prints the verdict, writes out/scorecard.md
  python tools/scorecard.py path/to/pilot.json       (a pilot file anywhere, e.g. tests/fixtures/)
  add --json for the numbers

Reads profiles/<id>/pilot.json: a baseline window measured before go-live and one entry per period
(usually two weeks). For each period:
  attributed sales  = the smaller of (a) sales carrying our tracking ref and (b) direct sales above the
                      baseline rate. The smaller one, so sales that would have happened anyway don't count.
  gross profit      = attributed sales x the owner's margin
  cost              = monthly fee pro rata + third-party fees (Meta, tools) + staff review hours x hourly cost
The pilot passes when total gross profit >= bar.multiple x total cost. The fee counts even while the
pilot is free, because the question is whether the fee after the pilot would pay for itself.
Small samples are flagged: fewer than 5 attributed sales is a story, not a rate.
"""
import json, os, sys

KIT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(KIT, 'deck'))
import pricing  # noqa: E402


def jload(path):
    with open(path, encoding='utf-8') as fh:
        return json.load(fh)

SMALL = 5
NEED = ('id', 'currency', 'marginPct', 'hourlyCost', 'bar', 'baseline', 'periods')
PERIOD_NEED = ('label', 'days', 'enquiries', 'unanswered', 'trackedSales', 'reviewHours')


def load(path):
    p = path if path.endswith('.json') else os.path.join(path, 'pilot.json')
    d = jload(p)
    probs = ['pilot.json: missing "%s"' % k for k in NEED if k not in d]
    for i, per in enumerate(d.get('periods', [])):
        probs += ['pilot.json: period %d is missing "%s"' % (i + 1, k) for k in PERIOD_NEED if k not in per]
    b = d.get('baseline', {})
    probs += ['pilot.json: baseline is missing "%s"' % k for k in ('days', 'enquiries', 'unanswered') if k not in b]
    if not 0 < d.get('marginPct', 0) <= 100:
        probs.append('pilot.json: marginPct must be the owner\'s gross margin, 1-100')
    if probs:
        raise ValueError('\n'.join(probs))
    return d, p


def fee_month(d):
    usd = d.get('overrideUSD') or pricing.BASE_USD
    return usd * (d.get('usdToLocal') or 1)


def score(d):
    b, fee = d['baseline'], fee_month(d)
    m, hr, mult = d['marginPct'] / 100, d['hourlyCost'], d['bar'].get('multiple', 1)
    base_rate = (b.get('directSalesValue') or 0) / b['days'] if b.get('directSalesValue') is not None else None
    rows, tot = [], {'gp': 0.0, 'cost': 0.0, 'attr': 0.0, 'n': 0}
    for per in d['periods']:
        tracked = sum(s['value'] for s in per['trackedSales'])
        if base_rate is not None and per.get('directSalesValue') is not None:
            incr = per['directSalesValue'] - base_rate * per['days']
            attr = max(0.0, min(tracked, incr))
            how = 'min(tracked %s, above-baseline %s)' % (round(tracked), round(incr))
        else:
            attr, how = float(tracked), 'tracked only (no baseline direct sales given)'
        gp = attr * m
        fee_part = fee * per['days'] / 30
        cost = fee_part + per.get('thirdPartyFees', 0) + per['reviewHours'] * hr
        n = len(per['trackedSales'])
        rows.append({'label': per['label'], 'days': per['days'], 'tracked': tracked, 'attributed': attr, 'how': how,
                     'grossProfit': gp, 'fee': fee_part, 'thirdParty': per.get('thirdPartyFees', 0),
                     'review': per['reviewHours'] * hr, 'cost': cost, 'net': gp - cost, 'sales': n,
                     'unansweredRate': per['unanswered'] / per['enquiries'] if per['enquiries'] else None,
                     'medianFirstReplyMin': per.get('medianFirstReplyMin')})
        tot['gp'] += gp; tot['cost'] += cost; tot['attr'] += attr; tot['n'] += n
    base_un = b['unanswered'] / b['enquiries'] if b['enquiries'] else None
    passed = tot['gp'] >= mult * tot['cost'] if tot['cost'] else tot['gp'] > 0
    return {'id': d['id'], 'currency': d['currency'], 'feeMonth': fee, 'multiple': mult, 'periods': rows,
            'grossProfit': tot['gp'], 'cost': tot['cost'], 'net': tot['gp'] - tot['cost'], 'attributed': tot['attr'],
            'ratio': tot['gp'] / tot['cost'] if tot['cost'] else None, 'sales': tot['n'], 'smallSample': tot['n'] < SMALL,
            'pass': passed, 'baseline': {'unansweredRate': base_un, 'medianFirstReplyMin': b.get('medianFirstReplyMin')}}


def money(n, cur):
    return ('-' if n < 0 else '') + '%s%s' % (cur, '{:,.0f}'.format(abs(n)))


def pct(x):
    return '—' if x is None else '%d%%' % round(100 * x)


def report(s):
    c = s['currency']
    verdict = ('PASSES' if s['pass'] else 'does not pass yet') + ' the bar of %gx cost' % s['multiple']
    L = ['# Pilot scorecard: %s' % s['id'], '',
         '**Gross profit %s against cost %s: %s.** Net %s.' % (money(s['grossProfit'], c), money(s['cost'], c), verdict, money(s['net'], c)), '']
    if s['smallSample']:
        L += ['Small sample: %d attributed sales so far. Read these as stories, not rates.' % s['sales'], '']
    L += ['| Period | Days | Tracked sales | Counted | Gross profit | Fee | Third-party | Review time | Net | Unanswered | Median first reply |',
          '|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|',
          '| Baseline | | | | | | | | | %s | %s |' % (pct(s['baseline']['unansweredRate']),
                                                     '%s min' % s['baseline']['medianFirstReplyMin'] if s['baseline']['medianFirstReplyMin'] is not None else '—')]
    for r in s['periods']:
        L.append('| %s | %d | %s (%d) | %s | %s | %s | %s | %s | %s | %s | %s |' % (
            r['label'], r['days'], money(r['tracked'], c), r['sales'], money(r['attributed'], c), money(r['grossProfit'], c),
            money(r['fee'], c), money(r['thirdParty'], c), money(r['review'], c), money(r['net'], c), pct(r['unansweredRate']),
            '%s min' % r['medianFirstReplyMin'] if r['medianFirstReplyMin'] is not None else '—'))
    L += ['', 'Counted = the smaller of sales with our tracking ref and direct sales above the baseline rate. '
          'The fee counts even while the pilot is free. Fee: %s a month (deck/pricing.py).' % money(s['feeMonth'], c), '']
    return '\n'.join(L)


def main():
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    try:
        d, path = load(sys.argv[1])
    except (ValueError, FileNotFoundError) as x:
        sys.exit('scorecard failed: %s' % x)
    s = score(d)
    if '--json' in sys.argv:
        print(json.dumps(s, ensure_ascii=False, indent=1))
        return
    out = os.path.join(os.path.dirname(os.path.abspath(path)), 'out')
    os.makedirs(out, exist_ok=True)
    rp = os.path.join(out, 'scorecard.md')
    open(rp, 'w', encoding='utf-8').write(report(s))
    print('%s: gross profit %s vs cost %s -> %s (%.1fx)%s' % (s['id'], money(s['grossProfit'], s['currency']), money(s['cost'], s['currency']),
                                                             'PASS' if s['pass'] else 'not yet', s['ratio'] or 0, ' · small sample' if s['smallSample'] else ''))
    print(os.path.relpath(rp))


if __name__ == '__main__':
    main()
