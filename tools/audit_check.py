#!/usr/bin/env python3
"""Check a business audit (stage 2a): profiles/<id>/audit.json.

  python tools/audit_check.py profiles/<id>

The audit records what the business runs today, from public pages and any visit, before any contact:
  checked     date of the check (YYYY-MM-DD)
  channels    every social and messaging channel, with traction (followers, posting, engagement,
              whether they answer comments and DMs)
  reviews     per platform: rating, count, recent pace, owner reply rate, themes
  sales       where sales happen (booking engine, shop, OTAs/marketplaces, DMs, phone, walk-in)
  owned       newsletter, WhatsApp channel or broadcast list, loyalty (we never send marketing,
              but this shows how they reach customers today)
  ads         ads running now and what they promote
  website     chat test, forms, WhatsApp button, hours, FAQ, conflicts, phone speed
  operations  who answers what and when, hours, languages, tools behind the scenes, how orders and
              extras get recorded, team, who decides
  ai          existing chatbots, auto-replies, AI-written posts or answers
  fixList     the free website-fix list (easiest first)
Unknown values are written "to confirm", never left out. tools/pipeline.py runs this check for every
lead that has a leak estimate, and tools/leak_calc.py puts the fix list in the leak report.
"""
import json, os, re, sys

SECTIONS = ('checked', 'channels', 'reviews', 'sales', 'owned', 'ads', 'website', 'operations', 'ai', 'fixList')
CHANNEL_KEYS = ('channel', 'traction', 'answers')
OPERATIONS_KEYS = ('whoAnswers', 'hours', 'languages', 'tools', 'recording', 'decides')
OWNED_KEYS = ('newsletter', 'broadcast', 'loyalty')


def load(pdir):
    p = os.path.join(pdir, 'audit.json')
    if not os.path.exists(p):
        return None, ['missing audit.json (stage 2a business audit)']
    try:
        with open(p, encoding='utf-8') as fh:
            return json.load(fh), []
    except ValueError as e:
        return None, ['audit.json is not valid JSON: %s' % e]


def problems(a):
    p = ['audit.json: missing "%s"' % k for k in SECTIONS if a.get(k) in (None, '', [], {})]
    if a.get('checked') and not re.match(r'^\d{4}-\d{2}(-\d{2})?$', str(a['checked'])):
        p.append('audit.json: "checked" must be a date (YYYY-MM-DD)')
    for i, c in enumerate(a.get('channels') or []):
        p += ['audit.json: channels[%d] (%s) is missing "%s"' % (i, c.get('channel', '?'), k) for k in CHANNEL_KEYS if not c.get(k)]
    ops = a.get('operations') or {}
    p += ['audit.json: operations is missing "%s"' % k for k in OPERATIONS_KEYS if isinstance(ops, dict) and not ops.get(k)]
    own = a.get('owned') or {}
    p += ['audit.json: owned is missing "%s"' % k for k in OWNED_KEYS if isinstance(own, dict) and not own.get(k)]
    for i, r in enumerate(a.get('reviews') or []):
        if not r.get('platform'):
            p.append('audit.json: reviews[%d] has no "platform"' % i)
    return p


def check(pdir):
    a, p = load(pdir)
    return p if a is None else problems(a)


def fix_list(pdir):
    a, _ = load(pdir)
    return list((a or {}).get('fixList') or [])


if __name__ == '__main__':
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    probs = check(sys.argv[1])
    if probs:
        print('FAIL %s' % sys.argv[1])
        for x in probs:
            print('  - ' + x)
        sys.exit(1)
    print('OK %s' % sys.argv[1])
