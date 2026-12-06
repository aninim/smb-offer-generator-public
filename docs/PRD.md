# PRD: SMB offer generator

| | |
|---|---|
| Owner | Oren |
| Repo | `aninim/smb-offer-generator`, branch `master` (one system: kit + playbook) |
| Date | 28 Nov 2026 |
| Status | The system (flow v2, kit and tools) is built and tested. Greenhouse and Kudo Surf are reference examples: their real solutions already exist, and here they serve as fixtures for the kit and the tests. |

## 1. Problem

Small businesses lose sales because customers ask on WhatsApp, Instagram, email, site chat and booking or marketplace inboxes, and nobody answers fast, in one voice, or at all.

- Most of these businesses already "use AI", but through ChatGPT, with the owner copying answers by hand. Only 14–18% have AI built into core operations (Goldman Sachs 10KSB, 2026).
- They ask for tools specific to their business, and for pre-packaged setups (Bluehost, 2026).
- They will not buy "AI". They will buy back money they can see they are losing, if the risk is ours.

## 2. Goals and non-goals

**Goals**

1. Find businesses that leave money on the table because they are slow, and that can pay: rank them by the money at stake.
2. Put a number on each business's leak before contacting it, with every assumption visible.
3. Offer one tailored add-on on top of the tools they already use, with a demo built from their own business.
4. Prove in a free pilot that the add-on earns more than it costs, measured conservatively. If it doesn't, they don't pay.
5. Keep every paying client under daily agent monitoring, and grow by the next add-on and referrals.
6. Make each new prospect cheap: from links to board, film and deck in under an hour, and every number traceable.

**Non-goals (for now)**

- Replacing their systems (PMS, Shopify, booking engine, CRM). We add on, read only where possible.
- Custom website rebuilds. The website fix list is a free gift.
- Profit share, revenue share or commission pricing.
- Airbnb-only hosts (there is no inbox to work on).
- Sending anything on a client's behalf without a person's approval.

## 3. Users

| User | Needs |
|---|---|
| Oren (operator) | A ranked list of who to pitch, demos ready before contact, proof he can show, one place for prices and rules |
| Agents and bots (Claude Code skills, the bots' copy of `SKILL.md`) | A self-contained playbook, structured files per prospect, commands that fail loudly on bad input |
| The business owner (recipient) | Their own number, a demo of their own business, no risk, keeping ownership of every account |

## 4. The flow (v2)

```
 1 Detect ─▶ 2 Audit & quantify ─▶ 3 Prescribe & build ─▶ 4 Reach ─▶ 5 Prove ─▶ 6 Monitor & expand
    ▲                                                                        │
    └──────────────────── warm introductions, next add-on ───────────────────┘
```

| Stage | What happens | Gate to the next stage |
|---|---|---|
| 1. Detect | Need signals (each tied to an add-on), can-pay signals, disqualifiers, evidence and dates | ≥3 need, ≥2 can-pay, no disqualifier |
| 2. Audit and quantify | Business audit (every social and messaging channel with traction, reviews, sales paths, newsletter and owned audience, ads, website, how they operate today, existing AI, free fix list), then a monthly leak range from labelled inputs; add-ons suggested | Audit complete; low end of the leak ≥ the monthly fee (≥2× = priority) |
| 3. Prescribe & build | Audit; one add-on for the biggest leak; board, film, deck | Profile check passes, deck spec builds clean |
| 4. Reach | Leak report and fix list as the hook; warm first; 3 touches, then stop | Meeting booked; assumptions and margin confirmed |
| 5. Prove | Signed bar, baseline, tracked refs, scorecard every two weeks | Gross profit ≥ cost (higher only if the owner asks), or everything is removed |
| 6. Monitor & expand | Daily checks per add-on, weekly digest, monthly scorecard, next add-on, referrals | Next add-on clears its own bar |

The full playbook is `SKILL.md`. The research behind v2 is `docs/research-flow-v2.md`.

## 5. What is built

### 5.1 Playbook and skills

| Item | File | Notes |
|---|---|---|
| Playbook (6 stages) | `SKILL.md` | Self-contained; it is also the bots' "SMB AI agent offer" skill, whose copy needs re-syncing |
| Repo rules | `AGENTS.md` | Python venv, regression test, prices in one place, copy rules, tests before commit |
| Stage 1–2 skill | `.claude/skills/business-leads` | Find, qualify, write `lead.json` + `leak.json` |
| Stage 3 skills | `.claude/skills/business-board`, `business-film`, `business-offer-deck` | Profile → board → film → Slides deck |
| Stage 4 skill | `.claude/skills/business-outreach` | Drafts for Oren to send, touch log, stop rule |
| Stage 5–6 skill | `.claude/skills/business-pilot` | Bar, baseline, scorecard, decision, monitoring, expansion |

### 5.2 Data model: one folder per prospect, `profiles/<id>/`

| File | Stage | Holds | Checked by |
|---|---|---|---|
| `lead.json` | all | segment, stage, source, need/can-pay signals with evidence, touches, next action, pilot block | `tools/pipeline.py --check` |
| `audit.json` | 2 | channels with traction, reviews, sales paths, owned audience (newsletter, broadcast, loyalty), ads, website, operations (who answers, hours, languages, tools, recording, who decides), existing AI, fix list | `tools/audit_check.py` (also run by `pipeline.py`) |
| `leak.json` | 2 | signal ids + evidence, drivers (ranges with a basis), add-ons to exclude, questions to confirm | `tools/leak_calc.py` |
| `business-profile.json` | 3 | brand, locale, business, board config and vocabulary (`board.terms`), copy, research, film, offer | `tools/check_profile.py` |
| `board-data.js` | 3 | sample cards, guests or customers, live pool (fields in `board/DATA.md`) | `tools/check_profile.py` |
| `pilot.json` | 5 | margin, hourly cost, bar, baseline, periods with tracked sales and costs | `tools/scorecard.py` |
| `out/` | — | generated board, shots, film, deck spec, leak report, scorecard (git-ignored) | — |

Shared files:

- `catalog/addons.json`: the reply-only policy, 7 signals and 6 add-ons, each with what it fixes, what it sits on, its proof (metric, baseline, attribution) and its monitor checks. No prices.
- `deck/pricing.py`: the only place prices live.
- `operator.json`: who is pitching (contact on the film end card and the last deck slide).

### 5.3 Tools

| Tool | Does | Proof it works |
|---|---|---|
| `tools/pipeline.py` | Lists leads by stage, then by leak; enforces the qualify rule, the 3-touch stop, the next action, and "no outreach without a leak estimate" | Unit tests; `--check` passes on the repo |
| `tools/audit_check.py` | Checks the business audit is complete; unknowns must be written "to confirm" | Unit tests; both reference audits pass |
| `tools/leak_calc.py` | Monthly leak range (missed, commission, other), counting only leaks our add-ons fix against the fee; add-on suggestions; `out/leak-report.md` | Unit tests for the maths, validation, exclusions and report wording. Greenhouse ₱48,960–₱315,000 (4.1× fee); Kudo Surf ₱12,960–₱192,188 (1.1×) |
| `tools/scorecard.py` | Pilot proof: counts the smaller of tracked and above-baseline sales; cost = fee pro rata + third-party + review time; pass at bar × cost; small-sample flag | Unit tests: sample counts ₱108,000 (not ₱111,000) in period 1; ₱58,400 gross profit vs ₱12,850 cost = PASS 4.5×; no lift = nothing counted |
| `tools/check_profile.py` | Required keys, thread ids, roles, lanes, logos, 60-char captions, "perk", hidden names | Catches all 8 seeded faults in a broken profile; Greenhouse OK |
| `board/build_board.py` + `template.html` | One-file demo board in the brand's colours; vocabulary from `board.terms` (hotel defaults); room-and-date or product links with tracking refs | `tools/compare_board.py`: Greenhouse IDENTICAL in 4 views after every change |
| `board/shots.py` | 2× screenshots: overview pilot and full, thread A reply crop, one per view | Run on Greenhouse; reply tab verified open |
| `film/film.py` | About 90 s demo film from the profile (stills mode first) | Greenhouse and Kudo Surf: 96.1 s each, no page errors, one-line captions |
| `deck/make_deck_spec.py` | 12-slide Slides spec from `pricing.quote()` (booking-site commission for hotels, typical sale for shops); image placeholders + map; `--check` runs `slides_helper.py build` | Greenhouse: 252 requests, Kudo Surf: 261 requests, 0 warnings each. Not yet pushed to a real Slides deck |
| `tests/test_flow.py` | 22 unittest cases; 2 browser checks behind `SMB_FULL_TESTS=1` | All 22 pass |

## 6. Requirements and acceptance

| # | Requirement | Status |
|---|---|---|
| R1 | Every lead has a stage, evidence-backed signals and a next action; bad leads fail `pipeline.py --check` | Done |
| R2 | Leak estimate before outreach; ranges, labelled basis, "not a quote", "sales value, not profit" | Done |
| R3 | Leads ranked by money at stake | Done (low end against the fee) |
| R4 | Add-ons tied to signals, proof metric and monitor checks; excluded add-ons never suggested | Done (Greenhouse never gets the Q&A chat) |
| R5 | Greenhouse board pixel-identical to the delivered one after template changes | Done |
| R6 | Film 85–100 s, no page errors, one-line captions | Done (Greenhouse, Kudo Surf) |
| R7 | Deck spec builds with no warnings beyond the allowed ones; every number from the quote | Done (Greenhouse, Kudo Surf) |
| R8 | No "perk", no real staff names, no implied auto-replies on screen | Done (enforced by the profile check and deck guard) |
| R9 | Pilot proof that is hard to dispute: baseline, tracked refs, conservative attribution, all costs counted | Done (`scorecard.py`); not yet run on a real pilot |
| R10 | A new business from links to board, film and deck in under an hour | Not proven. Kudo Surf was built from links with every number traced to the store feed or `pricing.py`, but it wasn't timed and the run included template work. Time it on the next shop |
| R11 | Non-hotel businesses supported by the template | Done for shops (Kudo Surf): wording from `board.terms`, product links, shop lanes and roles, no night guard, Messenger channel, Tagalog second language. Remaining hotel-shaped bits are listed in section 9 |
| R12 | A full business audit before any estimate or contact: all social channels and traction, reviews, newsletters and owned audience, ads, current method of operation, existing AI | Done (`audit.json` + `audit_check.py`; leak estimates are refused without it) |

## 7. Guardrails

- **On screen:** sample data, roles instead of names, staff send every reply, "tracking code" or "promo", and "to confirm" for anything unverified.
- **Testing prospects:** test bots and widgets with real questions. Never send fake leads to staff.
- **Reach:** public business contacts only. Israel's "פרסומת" rule; check local spam law elsewhere. Oren sends every message himself.
- **Product:**
  - official WhatsApp only
  - answers from the business's own information only
  - hand off when unsure
  - we reply to customers who contacted the business; never marketing pushes (no newsletters, broadcasts or cart reminders)
  - a person approves anything binding or risky
  - the client owns every account and list
  - everything is removed if they stop
- **Costs:** Meta / WhatsApp fees are always the owner's, including during the pilot, paid directly to Meta. Service messages are billed after 1,000 a month per number (since 1 Oct 2026), and missed-call replies use a paid utility template. A monthly cap is agreed. We cover the Chatwoot seat and AI costs during the pilot.

## 8. Success metrics for the system

To be measured from the first 20 leads, then targets set. Track:

- leads detected
- share qualified
- share whose low-end leak covers the fee
- reply rate per message shape
- meeting rate
- pilot starts
- pilots that pass the bar
- months paid
- add-ons per client
- introductions per client
- time from links to demo

## 9. Reference examples

Greenhouse and Kudo Surf are not leads to work. Their real solutions were built before this repo. They stay as fixtures: one resort and one shop that every tool and test runs against. `tools/pipeline.py` lists them apart from leads.

| Lead | Stage | Leak (low end vs fee) | Built |
|---|---|---|---|
| Greenhouse Siargao (resort) | reference | 4.1× | lead, leak, profile, board, film (96 s), deck spec |
| Kudo Surf / KS Boardriders (surf shop) | reference | 1.1× | lead, leak, profile (17 tickets, 6 live arrivals, prices and product links from the store feed), board, film (96 s), deck spec |

Still hotel-shaped in the template after the Kudo Surf build:

- Night hours are fixed at 22:00–07:00.
- The extra KPIs only appear for the view ids `events`, `experiences`, `desk`/`deskmgr` and `duty`.
- Room-and-date links say "adults/children".
- Some tooltips say "guest".
- The film's default captions use hotel wording, which a profile overrides.
- Kudo Surf's brand is monochrome, so the grey accent used is to confirm with the owner.

Unverified for Kudo Surf, and kept off its sample cards: whether it offers rentals, lessons or ding repair.

## 10. Decisions (Oren, 28 Nov 2026)

1. **Money bar.** The add-on has to earn more than it costs: gross profit ≥ cost. 2× is not required; use a higher multiple only if the owner asks.
2. **Production inbox.** Chatwoot Cloud until 2–3 paying clients, in an account the client owns. The kit's Smart Board is the demo of the workflow. Revisit our own board app after that.
3. **Meta costs.** Always the owner's.
4. **Scope.** We reply to customers who contacted the business. No marketing pushes, so the newsletter, reactivation and cart recovery are out.
5. **One system on `master`.** The kit and Grok's offer skill are one repo and one playbook, and the bots' copy of the skill is re-synced from `master`.

Still open: the pricing wording ($200 a month flat baseline after the pilot, which replaced the earlier "no amounts in advance").

## 11. Roadmap

1. Agent-run detection per cluster: draft `lead.json` + `leak.json` for review. This is the next build, because it fills the top of the system.
2. Run the first real new lead through all six stages. Time links to demo (R10), and test the Slides deck with images (the Drive-share route is untested).
3. Build planned add-ons: missed call to WhatsApp, then review replies.
4. Monitoring runtime on Chatwoot: daily catalog checks, weekly owner digest, alerts.
5. Funnel logging and targets after 20 leads; partner channel; a pricing experiment after three pilots.

## 12. How to run

```bash
python3.13 -m venv .venv && .venv/bin/pip install playwright pillow && .venv/bin/python -m playwright install chromium
```

```bash
.venv/bin/python -m unittest discover -s tests -v
```

```bash
.venv/bin/python tools/pipeline.py --check
```

The full command list is in `README.md`.
