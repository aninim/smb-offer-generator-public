#!/usr/bin/env python3
"""The lead pipeline: every prospect in profiles/, its stage, fit, money leak and next action.

  python tools/pipeline.py            table of all leads, furthest stage first
  python tools/pipeline.py --check    also fail on a lead.json that is missing fields or breaks a rule

A lead is profiles/<id>/lead.json (stages 1, 2, 4 and 5 of SKILL.md). business-profile.json joins it at stage 3.
Rules checked: qualified needs >= 3 need and >= 2 can-pay signals and no disqualifier; three touches with no
reply means stop (stage lost or parked); a next action is required unless the lead is paid, lost or parked;
no outreach (stage reached or later) without a leak estimate (profiles/<id>/leak.json, see tools/leak_calc.py).
A lead.json with "reference": true is a worked example (Greenhouse, Kudo Surf): listed apart, never a lead to work.
"""
import datetime, glob, json, os, sys

KIT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import leak_calc  # noqa: E402
import audit_check  # noqa: E402
STAGES = ['found', 'qualified', 'built', 'reached', 'meeting', 'pilot', 'paid', 'parked', 'lost']
OPEN_ENDED = ('paid', 'parked', 'lost')
NEED, PAY, MAX_TOUCHES = 3, 2, 3
REQUIRED = ('id', 'name', 'segment', 'stage', 'source', 'signals', 'touches', 'next')


def load():
    leads = []
    for f in sorted(glob.glob(os.path.join(KIT, 'profiles', '*', 'lead.json'))):
        try:
            leads.append((f, json.load(open(f, encoding='utf-8'))))
        except ValueError as e:
            leads.append((f, {'_error': str(e)}))
    return leads


def assets(pid):
    out = os.path.join(KIT, 'profiles', pid, 'out')
    have = [('profile', os.path.exists(os.path.join(KIT, 'profiles', pid, 'business-profile.json'))),
            ('board', os.path.exists(os.path.join(out, pid + '-board.html'))),
            ('film', os.path.exists(os.path.join(out, pid + '-film.mp4'))),
            ('deck', os.path.exists(os.path.join(out, 'deck-spec.json')))]
    return ' '.join(k for k, ok in have if ok) or '-'


def problems(L):
    if '_error' in L:
        return ['not valid JSON: ' + L['_error']]
    p = ['missing "%s"' % k for k in REQUIRED if k not in L]
    st = L.get('stage')
    if st not in STAGES:
        p.append('stage "%s" is not one of %s' % (st, ', '.join(STAGES)))
    sig = L.get('signals', {})
    n, y, d = len(sig.get('need', [])), len(sig.get('pay', [])), sig.get('disqualifiers', [])
    if st in STAGES and STAGES.index(st) >= 1 and st not in ('parked', 'lost'):
        if n < NEED or y < PAY:
            p.append('stage %s but only %d need / %d can-pay signals (need %d / %d)' % (st, n, y, NEED, PAY))
        if d:
            p.append('stage %s despite disqualifier: %s' % (st, '; '.join(d)))
    t = L.get('touches', [])
    silent = 0
    for x in t:
        silent = silent + 1 if not x.get('result') or x.get('result') == 'no reply' else 0
    if silent >= MAX_TOUCHES and st not in ('parked', 'lost'):
        p.append('%d touches with no reply: stop (set stage parked or lost)' % silent)
    if st not in OPEN_ENDED and not L.get('reference') and not (L.get('next') or {}).get('action'):
        p.append('no next action')
    pdir = os.path.join(KIT, 'profiles', L.get('id', ''))
    if st in ('reached', 'meeting', 'pilot', 'paid') and not os.path.exists(os.path.join(pdir, 'leak.json')):
        p.append('stage %s without a leak estimate: add leak.json before reaching out' % st)
    if os.path.exists(os.path.join(pdir, 'leak.json')):
        p += ['business audit: ' + x for x in audit_check.check(pdir)]
    return p


def leak_low(pid):
    """(low monthly leak, low-to-fee ratio) or (None, None) when there is no leak.json or it is invalid."""
    if not os.path.exists(os.path.join(KIT, 'profiles', pid, 'leak.json')):
        return None, None
    try:
        e = leak_calc.estimate(os.path.join(KIT, 'profiles', pid))
        return e['low'], e['lowToFee']
    except (ValueError, KeyError) as x:
        return None, str(x).splitlines()[0]


def main():
    check = '--check' in sys.argv
    leads = load()
    if not leads:
        sys.exit('no leads yet: add profiles/<id>/lead.json')
    today = datetime.date.today().isoformat()
    rows, bad, ref = [], [], []
    for f, L in leads:
        pr = problems(L)
        if pr:
            bad.append((os.path.relpath(f, KIT), pr))
        if '_error' in L:
            continue
        sig = L.get('signals', {})
        nx = L.get('next') or {}
        due = nx.get('date') or ''
        flag = ' (overdue)' if due and due < today else ''
        last = (L.get('touches') or [{}])[-1]
        low, ratio = leak_low(L.get('id', ''))
        if isinstance(ratio, str):
            bad.append((os.path.relpath(f, KIT), ['leak.json: ' + ratio]))
            low, ratio = None, None
        leak = '%.1fx fee' % ratio if ratio else '-'
        if L.get('reference'):
            ref.append([L.get('id', '?'), L.get('segment', ''), 'reference', leak, assets(L.get('id', ''))])
            continue
        rows.append((STAGES.index(L['stage']) if L.get('stage') in STAGES else 99, -(low or 0), [
            L.get('id', '?'), L.get('segment', ''), L.get('stage', ''),
            '%d/%d%s' % (len(sig.get('need', [])), len(sig.get('pay', [])), ' X' if sig.get('disqualifiers') else ''),
            leak, assets(L.get('id', '')), (last.get('date', '') + ' ' + last.get('channel', '')).strip() or '-',
            (due + flag + ' ' + nx.get('action', '')).strip()]))
    head = ['lead', 'segment', 'stage', 'need/pay', 'leak (low)', 'built', 'last touch', 'next']
    # furthest stage first; within a stage, the biggest money leak first
    rows = [r for _, _, r in sorted(rows, key=lambda x: (-x[0] if x[0] < 7 else 99, x[1], x[2][0]))]
    if rows:
        w = [max(len(str(r[i])) for r in rows + [head]) for i in range(len(head) - 1)]
        for r in [head] + rows:
            print('  '.join(str(c).ljust(w[i]) for i, c in enumerate(r[:-1])) + '  ' + r[-1])
    else:
        print('no open leads yet: add profiles/<id>/lead.json (business-leads skill)')
    if ref:
        print('\nreference examples (already built elsewhere; fixtures, not leads):')
        for r in ref:
            print('  ' + '  '.join(r))
    if bad:
        print()
        for f, pr in bad:
            for x in pr:
                print('! %s: %s' % (f, x))
    if check and bad:
        sys.exit(1)


if __name__ == '__main__':
    main()
