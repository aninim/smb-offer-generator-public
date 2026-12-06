"""Tests for the flow tools: catalog, leak estimate, pilot scorecard, pipeline, profile check.

  .venv/bin/python -m unittest discover -s tests -v
  SMB_FULL_TESTS=1 .venv/bin/python -m unittest discover -s tests -v   # also the slow browser checks
"""
import copy, json, os, shutil, subprocess, sys, tempfile, unittest

KIT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(KIT, 'tools'))
sys.path.insert(0, os.path.join(KIT, 'deck'))
import leak_calc  # noqa: E402
import scorecard  # noqa: E402
import pipeline  # noqa: E402
import audit_check  # noqa: E402
import pricing  # noqa: E402


def jload(path):
    with open(path, encoding='utf-8') as fh:
        return json.load(fh)

PY = sys.executable
FIX = os.path.join(KIT, 'tests', 'fixtures', 'pilot-sample.json')
CATALOG = jload(os.path.join(KIT, 'catalog', 'addons.json'))


def run(*args):
    return subprocess.run([PY] + list(args), cwd=KIT, capture_output=True, text=True)


class Catalog(unittest.TestCase):
    def test_addons_are_complete(self):
        sig = set(CATALOG['signals'])
        for a in CATALOG['addons']:
            self.assertIn(a['status'], ('built', 'offer', 'planned'), a['id'])
            self.assertTrue(a['fixes'], a['id'])
            self.assertTrue(set(a['fixes']) <= sig, (a['id'], set(a['fixes']) - sig))
            for k in ('metric', 'baseline', 'attribution'):
                self.assertTrue(a['proof'].get(k), (a['id'], k))
            self.assertTrue(a['monitor'], a['id'])
            self.assertTrue(a['sitsOn'], a['id'])

    def test_every_signal_has_a_fix(self):
        fixed = {s for a in CATALOG['addons'] for s in a['fixes']}
        self.assertEqual(set(CATALOG['signals']) - fixed, set())

    def test_no_prices_in_catalog(self):
        text = json.dumps(CATALOG)
        self.assertNotRegex(text, r'\$\d+ ?(a|per) month|/mo\b')

    def test_reply_only_policy(self):
        self.assertIn('never send marketing pushes', CATALOG['policy'])
        self.assertIn('paid by the owner', CATALOG['policy'])
        for a in CATALOG['addons']:
            self.assertNotRegex(a['does'].lower(), r'newsletter|broadcast|cart reminder|reactivat', a['id'])
        self.assertNotIn('newsletter', pricing.CATALOG)

    def test_no_banned_word(self):
        self.assertNotRegex(json.dumps(CATALOG).lower(), r'\bperk')


class Leak(unittest.TestCase):
    def leak(self):
        return jload(os.path.join(KIT, 'profiles', 'greenhouse', 'leak.json'))

    def test_driver_maths(self):
        d = {'enquiriesPerMonth': [10, 20], 'lateOrUnansweredShare': 0.5, 'closeRateFast': 0.2, 'lostWhenLate': 0.5, 'valuePerSale': 1000}
        self.assertEqual(leak_calc.driver_value('missed', d), (500.0, 1000.0))
        c = {'commissionSalesPerMonth': 10, 'valuePerSale': 1000, 'commissionPct': 20, 'movableShare': [0.1, 0.2]}
        self.assertEqual(leak_calc.driver_value('commission', c), (200.0, 400.0))
        self.assertNotIn('cart', leak_calc.DRIVERS)   # nothing we sell fixes it: we reply, we don't push

    def test_ranges_are_ordered(self):
        self.assertEqual(leak_calc.rng([5, 2]), (2.0, 5.0))
        with self.assertRaises(ValueError):
            leak_calc.rng('lots')

    def test_validation_catches_bad_input(self):
        bad = self.leak()
        bad['signals'] = bad['signals'] + ['made-up']
        bad['drivers']['missed']['lateOrUnansweredShare'] = [0.2, 1.5]
        del bad['drivers']['commission']['basis']
        bad['exclude'] = {'nope': 'x'}
        probs = '\n'.join(leak_calc.problems(bad, CATALOG))
        for needle in ('unknown signal "made-up"', 'must be between 0 and 1', 'needs a "basis"', 'unknown add-on "nope"'):
            self.assertIn(needle, probs)

    def test_real_profiles_estimate(self):
        for pid in ('greenhouse', 'kudosurf'):
            e = leak_calc.estimate(os.path.join(KIT, 'profiles', pid))
            self.assertGreater(e['low'], 0, pid)
            self.assertGreaterEqual(e['high'], e['low'], pid)
            self.assertEqual(e['fee'], pricing.BASE_USD * 60, pid)
            self.assertTrue(e['addons'], pid)

    def test_excluded_addon_is_never_suggested(self):
        e = leak_calc.estimate(os.path.join(KIT, 'profiles', 'greenhouse'))
        self.assertNotIn('qa-chat', [a['id'] for a in e['addons']])

    def test_report_says_estimate_not_quote(self):
        r = leak_calc.report(leak_calc.estimate(os.path.join(KIT, 'profiles', 'kudosurf')))
        self.assertIn('not a quote', r)
        self.assertIn('not profit', r)
        self.assertIn('To confirm with the owner', r)


class Scorecard(unittest.TestCase):
    def sample(self):
        return jload(FIX)

    def test_sample_numbers(self):
        s = scorecard.score(self.sample())
        self.assertAlmostEqual(s['periods'][0]['attributed'], 108000)   # above-baseline beats tracked 111,000
        self.assertAlmostEqual(s['periods'][1]['attributed'], 38000)
        self.assertAlmostEqual(s['grossProfit'], 58400)
        self.assertAlmostEqual(s['cost'], 12850)
        self.assertTrue(s['pass'])
        self.assertTrue(s['smallSample'])

    def test_fee_counts_and_bar_can_fail(self):
        d = self.sample()
        d['bar']['multiple'] = 10
        self.assertFalse(scorecard.score(d)['pass'])

    def test_no_lift_means_nothing_counted(self):
        d = self.sample()
        for p in d['periods']:
            p['directSalesValue'] = 0        # direct sales fell: tracked sales were not extra
        s = scorecard.score(d)
        self.assertEqual(s['attributed'], 0)
        self.assertFalse(s['pass'])

    def test_tracked_only_without_baseline_sales(self):
        d = self.sample()
        del d['baseline']['directSalesValue']
        self.assertAlmostEqual(scorecard.score(d)['attributed'], 156000)

    def test_margin_is_required(self):
        d = self.sample()
        d['marginPct'] = 0
        tmp = tempfile.mkdtemp()
        p = os.path.join(tmp, 'pilot.json')
        with open(p, 'w') as fh:
            json.dump(d, fh)
        with self.assertRaises(ValueError):
            scorecard.load(p)
        shutil.rmtree(tmp)


class Audit(unittest.TestCase):
    def audit(self):
        return jload(os.path.join(KIT, 'profiles', 'kudosurf', 'audit.json'))

    def test_reference_audits_pass(self):
        for pid in ('greenhouse', 'kudosurf'):
            self.assertEqual(audit_check.check(os.path.join(KIT, 'profiles', pid)), [], pid)

    def test_audit_covers_channels_traction_newsletter_and_operations(self):
        a = self.audit()
        del a['owned']['newsletter']
        a['channels'][0].pop('traction')
        del a['operations']['tools']
        a['checked'] = 'last week'
        a.pop('ai')
        probs = '\n'.join(audit_check.problems(a))
        for needle in ('owned is missing "newsletter"', 'is missing "traction"', 'operations is missing "tools"',
                       '"checked" must be a date', 'missing "ai"'):
            self.assertIn(needle, probs)

    def test_missing_audit_is_reported(self):
        tmp = tempfile.mkdtemp()
        self.assertIn('missing audit.json', audit_check.check(tmp)[0])
        shutil.rmtree(tmp)

    def test_leak_report_carries_the_fix_list(self):
        r = leak_calc.report(leak_calc.estimate(os.path.join(KIT, 'profiles', 'kudosurf')))
        self.assertIn('Free fix list', r)


class Pipeline(unittest.TestCase):
    def lead(self):
        return jload(os.path.join(KIT, 'profiles', 'greenhouse', 'lead.json'))

    def test_repo_leads_pass(self):
        r = run('tools/pipeline.py', '--check')
        self.assertEqual(r.returncode, 0, r.stdout + r.stderr)
        self.assertIn('reference examples', r.stdout)
        self.assertRegex(r.stdout, r'greenhouse .*reference .*x fee')

    def test_reference_needs_no_next_action_but_a_lead_does(self):
        L = self.lead()
        L['next'] = {'date': None, 'action': None}
        self.assertFalse(any('next action' in p for p in pipeline.problems(L)))
        L['reference'] = False
        self.assertTrue(any('next action' in p for p in pipeline.problems(L)))

    def test_qualify_rule(self):
        L = self.lead()
        L['signals']['pay'] = L['signals']['pay'][:1]
        self.assertTrue(any('can-pay' in p for p in pipeline.problems(L)))

    def test_three_silent_touches_means_stop(self):
        L = self.lead()
        L['stage'] = 'reached'
        L['touches'] = [{'date': '2026-11-0%d' % i, 'channel': 'email', 'what': 'x', 'result': 'no reply'} for i in (1, 2, 3)]
        self.assertTrue(any('stop' in p for p in pipeline.problems(L)))

    def test_no_outreach_without_leak_estimate(self):
        L = copy.deepcopy(self.lead())
        L['id'] = 'no-such-lead'
        L['stage'] = 'reached'
        self.assertTrue(any('leak estimate' in p for p in pipeline.problems(L)))


class ProfileCheck(unittest.TestCase):
    def test_greenhouse_profile_ok(self):
        r = run('tools/check_profile.py', 'profiles/greenhouse')
        self.assertEqual(r.returncode, 0, r.stdout + r.stderr)


@unittest.skipUnless(os.environ.get('SMB_FULL_TESTS'), 'set SMB_FULL_TESTS=1 for the browser checks')
class Full(unittest.TestCase):
    def test_greenhouse_board_identical(self):
        self.assertEqual(run('board/build_board.py', 'profiles/greenhouse').returncode, 0)
        r = run('tools/compare_board.py', 'tools/reference/greenhouse-board-delivered.html', 'profiles/greenhouse/out/greenhouse-board.html')
        self.assertIn('IDENTICAL', r.stdout, r.stdout + r.stderr)

    def test_greenhouse_deck_spec(self):
        r = run('deck/make_deck_spec.py', 'profiles/greenhouse', '--check')
        self.assertEqual(r.returncode, 0, r.stdout + r.stderr)


if __name__ == '__main__':
    unittest.main()
