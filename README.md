> Public copy of an SMB offer generator. Contact details redacted.

# SMB offer generator

Find small businesses that leave money on the table through slow or scattered customer messages, put a number on the leak, offer one AI add-on on top of the tools they already use, and prove in a free pilot that it earns more than it costs. Agents then monitor every client, and the next add-on follows.

The playbook is [`SKILL.md`](SKILL.md), the "SMB AI agent offer" skill that the bots use. Their copy should match this file. This repo also holds the kit that builds the demos.

## The flow

```
 1 Detect ─▶ 2 Audit & quantify ─▶ 3 Prescribe & build ─▶ 4 Reach ─▶ 5 Prove ─▶ 6 Monitor & expand
    ▲                                                                        │
    └──────────────────── warm introductions, next add-on ───────────────────┘
```

| Stage | Playbook | Tools | What it leaves in `profiles/<id>/` |
|---|---|---|---|
| 1. Detect: who leaks, can they pay? | SKILL.md §1 | `business-leads` skill · `tools/pipeline.py` | `lead.json`: signals with evidence, stage, next action |
| 2. Audit and quantify: what they run today, and the leak vs our fee | SKILL.md §2 | `tools/audit_check.py` · `tools/leak_calc.py` · `catalog/addons.json` | `audit.json` (channels and traction, reviews, sales paths, newsletter and owned audience, ads, operations, existing AI, fix list), `leak.json`, `out/leak-report.md` |
| 3. Prescribe & build: one add-on, demo, deck | SKILL.md §3 | `business-board`, `business-film`, `business-offer-deck` skills | `business-profile.json`, `board-data.js`, `assets/`, `out/` |
| 4. Reach: cold and warm | SKILL.md §4 | `business-outreach` skill | touches in `lead.json` |
| 5. Prove: pays for itself or they don't pay | SKILL.md §5 | `business-pilot` skill · `tools/scorecard.py` | `pilot.json`, `out/scorecard.md` |
| 6. Monitor & expand | SKILL.md §6 | monitor checks per add-on in `catalog/addons.json` | next add-on, introductions (new leads) |

Managerial PRD: [`docs/PRD-management.md`](docs/PRD-management.md). Technical PRD: [`docs/PRD.md`](docs/PRD.md). Research behind the flow: [`docs/research-flow-v2.md`](docs/research-flow-v2.md).

## Commands

Setup (Python 3.11 to 3.13, Node, ffmpeg):

```bash
python3.13 -m venv .venv && .venv/bin/pip install playwright pillow && .venv/bin/python -m playwright install chromium
```

```bash
python tools/pipeline.py --check                 # every lead: stage, fit, leak vs fee, what's built, next action
python tools/audit_check.py profiles/<id>        # business audit complete (channels, traction, newsletter, operations...)
python tools/leak_calc.py profiles/<id>          # money-on-the-floor range + out/leak-report.md (with the free fix list)
python tools/check_profile.py profiles/<id>      # profile sanity + copy rules (runs before every build)
python board/build_board.py profiles/<id>        # out/<id>-board.html
python board/shots.py profiles/<id>              # out/shots/*.png for the deck
python film/film.py profiles/<id> --stills       # one PNG per scene; drop --stills for the film (about 90 s)
python deck/make_deck_spec.py profiles/<id> --check   # out/deck-spec.json for slides_helper.py build
python deck/pricing.py profiles/<id>/business-profile.json   # the quote
python tools/scorecard.py profiles/<id>          # pilot proof from pilot.json + out/scorecard.md
python -m unittest discover -s tests -v          # tests; SMB_FULL_TESTS=1 adds the browser checks
python tools/compare_board.py tools/reference/greenhouse-board-delivered.html profiles/greenhouse/out/greenhouse-board.html
```

The last one is the template regression test. It must print `IDENTICAL` after any change to `board/template.html`.

## Layout

```
SKILL.md            the playbook (6 stages)            README.md  this map
catalog/            addons.json: leaks, signals, add-ons, proof metric, monitor checks (no prices)
board/              template.html, build_board.py, shots.py, DATA.md (sample-data fields)
film/               film.py, engine.py, overlay.js, designed.html, fonts.py
deck/               pricing.py (the only place prices live), make_deck_spec.py
tools/              pipeline.py, audit_check.py, leak_calc.py, scorecard.py, check_profile.py, compare_board.py, reference/
tests/              test_flow.py, fixtures/pilot-sample.json (sample pilot data, not a real business)
profiles/<id>/      lead.json (all stages), audit.json + leak.json (stage 2), business-profile.json + board-data.js + assets/ (stage 3), pilot.json (stage 5), out/ (git-ignored)
operator.json       who is pitching (film end card, deck contact slide)
.claude/skills/     business-leads, business-board, business-film, business-offer-deck, business-outreach, business-pilot
sources/            the canvases and notes the playbook was written from; prospect-scout-audit-brief.md is the scout and audit notes
docs/               PRD-management.md (managerial PRD), PRD.md (technical), research-flow-v2.md, kit-handoff.md
```

## Reference examples

The real solutions for these two businesses already exist. Here they are fixtures that every tool and test runs against, not leads (`"reference": true` in `lead.json`).

- `profiles/greenhouse/`: a resort. Board, film and deck, with room-and-date links.
- `profiles/kudosurf/`: a surf shop. Board, film and deck, with product links.
