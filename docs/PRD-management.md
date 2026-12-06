# SMB AI add-ons: managerial PRD

| | |
|---|---|
| Owner | Oren |
| Date | 28 Nov 2026 |
| Status | The system is built and tested, and ready for its first real lead. Technical detail: `docs/PRD.md`. Research: `docs/research-flow-v2.md`. |
| Shared doc | [SMB AI Add-ons: managerial PRD](https://claude.ai/artifact/EkTYuMMQLgVGz7piGreXN3) (editable; includes the system diagram) |

## 1. Summary

We find small businesses that lose sales because they answer customers slowly, in too many places, or not at all. We put a number on that loss before we contact them. We then fix it with one AI add-on that sits on top of the tools they already use, and run it in a free pilot. They pay a flat monthly fee only if the pilot shows it earns them more than it costs. After that, agents monitor every client daily, and the next add-on follows.

The system that does this is one repo on `master`. It holds:
- the playbook that our Claude Code agents and bots share
- the tools that audit a business, estimate its loss, and build a demo board, film and deck from its own data
- the scorecard that proves the result

## 2. Problem and opportunity

- **Lost sales in plain sight.** Customers ask on WhatsApp, Instagram, email, site chat and booking or marketplace inboxes. Small teams answer late or not at all. Speed decides who gets the sale: firms that contacted a web lead within an hour were nearly 7× more likely to qualify it, and 23% of firms never replied (HBR, 2011).
- **AI is used, not built in.** 76–87% of small businesses use AI, but only 14–18% have it in their core operations; most use a chat window and copy answers by hand (Goldman Sachs 10KSB and Bluehost, 2026).
- **They know what they want.** Tools specific to their type of business, and pre-packaged setups rather than configuring their own (Bluehost, 2026).
- **Paying for results is now normal.** AI service vendors bill per outcome (for example, Intercom Fin at $0.99), so "pay only if it pays" is a familiar promise.

## 3. Who we sell to

**Ideal customer.** Owner-run businesses where messages are the sales channel and each enquiry is worth a lot:
- small resorts and boutique hotels
- surf, dive and activity shops

We start in one tourist cluster (General Luna, Siargao) and expand cluster by cluster. Agents can work from anywhere.

**Qualifies when** we see at least:
- 3 need signals: slow replies, channel sprawl, no after-hours cover, commission dependence, weak answers on a deep catalog, unanswered reviews, manual retyping
- 2 can-pay signals: one sale covers the fee, they already pay to sell, paid staff answer messages, they are established, the owner decides fast

**We don't sell to:**
- Airbnb-only hosts
- centrally run chains
- businesses with too few messages to leak
- businesses where nobody who decides can be reached

## 4. Value proposition

> We show you the money you are losing on customer messages, fix it on top of the tools you already use, and you pay only if it earns more than it costs.

What makes it convert:
1. **Their own number first.** Every business gets an audit and a monthly loss estimate (a range, with every assumption shown) before we contact them.
2. **A demo of their own business,** built before the first message: their board, a 90-second film and a deck.
3. **No risk.** A free pilot, and the fee starts only if it pays.
4. **No spam, no lock-in.** We only reply to customers who contacted them. They own every account, number and list, and everything is removed if they stop.

## 5. Offer and pricing

| Item | Terms |
|---|---|
| Pilot | Free, 30 to 60 days. We cover the Chatwoot seat and the AI costs. |
| After the pilot | $200 a month flat baseline per business. Larger scope (several outlets, a second add-on) is quoted per case. |
| The bar | The fee starts only if the pilot scorecard shows gross profit ≥ cost. A higher bar only if the owner asks. |
| Meta / WhatsApp fees | Always paid by the owner, directly to Meta, with a monthly cap agreed |
| Free gift | A website-fix list, theirs to keep either way |
| Never | Profit share, commission, marketing pushes (newsletters, broadcasts, cart reminders), website rebuilds |

Prices live in one place (`deck/pricing.py`).

## 6. Products (add-ons)

| Add-on | Fixes | Status | How the pilot proves it |
|---|---|---|---|
| Smart Board: every message in one shared inbox, with an owner, a timer and a ready reply with a tracked link. Staff send. | Slow replies, channel sprawl, after-hours gaps, retyping | Built (demo); runs on Chatwoot | Sales through tracked links, above the pre-pilot rate |
| Follow-up on quiet quotes | Slow replies | Built | Sales after a follow-up |
| Direct link with tracking | Commission paid to booking sites or marketplaces | Built | Direct bookings or orders with the tracking code, and the commission kept |
| Smart Q&A chat (opt-in) | Weak answers on a deep catalog | Offered | Questions answered without staff; sales from those chats |
| Missed call → WhatsApp reply | Missed calls | Planned | Missed calls turned into conversations and sales |
| Review replies (owner approves each) | Unanswered reviews | Planned | Reply rate and rating trend |

## 7. How the system works

| Stage | What happens | Done by | Gate to the next stage |
|---|---|---|---|
| 1. Detect | Find businesses in a cluster and check need and can-pay signals | Agents | Qualifies (3 need + 2 can-pay, no disqualifier) |
| 2. Audit & quantify | Full business audit: every social channel and its traction, reviews, sales paths, newsletter and owned audience, ads, how they operate today, existing AI. Then a monthly loss estimate. | Agents, reviewed by Oren | Low end of the loss ≥ our fee |
| 3. Prescribe & build | Pick one add-on for the biggest leak; build their board, film and deck | Agents | Checks pass (profile check, deck build) |
| 4. Reach | Warm intro first, else one short message with their number, the fix list and the film; 3 touches, then stop | Oren sends; agents draft | Meeting; assumptions and margin confirmed |
| 5. Prove | Signed bar, baseline before go-live, tracked links, scorecard every two weeks | Oren with the owner; agents run the scorecard | Gross profit ≥ cost, so the fee starts (otherwise everything is removed) |
| 6. Monitor & expand | Daily checks, weekly owner digest, next add-on, referrals | Agents; Oren for decisions | Next add-on clears its own bar |

## 8. Operating model

- **People.** Oren approves anything that leaves the building: outreach, meetings, pilot terms, the fee decision. Owners' staff send every customer reply.
- **Agents.** Claude Code skills run detection, audit, the loss estimate, demo builds, scorecards and monitoring. Grok and the other bots use the same playbook (`SKILL.md`), synced from `master`.
- **Platform.** Chatwoot Cloud (in an account the client owns) until we have 2–3 paying clients; then we decide whether to build our own board app.
- **Guardrails.**
  - Official WhatsApp only.
  - Answers come only from the business's own information.
  - No fake leads when testing.
  - Spam law is checked per country (Israel: "פרסומת").
  - No legal advice; privacy and sector rules go to the client's lawyer.

## 9. Economics

**For the client.** The pilot must show gross profit at least equal to our fee plus their Meta fees and staff review time. In the two reference examples, the low end of the loss estimate is 4.1× our fee (a resort) and 1.1× (a surf shop). These are estimates to confirm with the owner, not results.

**For us.** Revenue is $200 a month per business per baseline. Costs to measure in the first pilots:
- the Chatwoot seat and AI during the pilot
- setup time
- monitoring time
- time per lead from links to demo (target: under one hour)

We set price and capacity targets after the first three pilots.

## 10. KPIs

| Area | KPIs |
|---|---|
| Funnel | Businesses audited a week · share qualified · share whose low-end loss covers the fee · reply rate per message · meetings · pilots started |
| Proof | Pilots that pass the bar · attributed sales and net benefit per pilot · time to the first scorecard |
| Business | Paying clients · monthly recurring revenue · months retained · add-ons per client · introductions per client |
| Delivery | Time from links to demo · client first-reply time and unanswered share against their baseline |

Targets are set after the first 20 audited businesses.

## 11. Milestones

| Milestone | Definition | Next step it unlocks |
|---|---|---|
| M0: System ready | Playbook, audit, loss estimate, demo kit, scorecard, tests on `master` | Done (28 Nov 2026) |
| M1: First real lead | A new business runs through stages 1–4 and the build is timed | Agent-run detection per cluster |
| M2: First pilot | A signed bar and a baseline; the scorecard runs every two weeks | The missed-call add-on |
| M3: First paying client | The scorecard clears the bar and the fee starts | Monitoring runtime on Chatwoot |
| M4: 2–3 paying clients | Proof in one cluster, plus case studies | The decision on our own board app; the next cluster |

## 12. Risks and mitigations

| Risk | Mitigation |
|---|---|
| Loss estimates rest on assumptions | Always a range with a stated basis, "not a quote"; confirmed with the owner before the pilot |
| Disputes over who caused a sale | Bar and tracking agreed before measuring; count only sales above the pre-pilot rate |
| Meta fees or policy change | The owner pays Meta directly with a cap; official API only; replies only, no marketing |
| Spam and privacy law | Consent rules per country; public business contacts only; flag to the client's lawyer |
| Staff don't adopt it | Run the last part of the pilot with the normal team and cover; staff stay in control of every reply |
| Depending on Chatwoot | Accepted until 2–3 clients, then reviewed |
| Operator capacity | Agents do detection, audit, builds and monitoring; Oren keeps only the decisions |

## 13. Decisions and open items

**Decided (28 Nov 2026):**
- The bar is gross profit ≥ cost; 2× is not required.
- Chatwoot until 2–3 clients.
- Meta fees are always the owner's.
- We reply to customers only, with no marketing pushes.
- The whole system lives on `master`.
- Greenhouse and Kudo Surf are reference examples, not leads.

**Open:**
1. Confirm the pricing wording: a $200 a month baseline after the pilot.
2. The bots' copy of the playbook: a re-sync was requested from Grok ([aninim/ops#72](https://github.com/aninim/ops/issues/72)), and Grok's confirmation is pending.
3. Choose the first real cluster and lead for M1.
