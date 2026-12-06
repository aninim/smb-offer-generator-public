# brain-dump — Product Definition

**Supersedes the product definition in [PLAN.md](PLAN.md).** PLAN.md's engineering
decisions (local-first, capture latency budget, three-layer draft-only enforcement)
survive intact and are referenced, not repeated. What changed is the *product*:
from an outliner that can dispatch, to a personal assistant that captures, decides
what matters next, and watches five domains in the background.

**Date:** 2026-08-30 · **Status:** definition · **Phase 1 outliner:** built, commit `30c2330`

---

## 1. What this is

A personal assistant with three surfaces over one store:

1. **Offload** — one gesture to dump a task or thought as text, speech, or an
   attachment. The assistant then schedules it, fetches what it needs, sets the
   reminder, and surfaces the blocker.
2. **Next** — a micro-dashboard answering one question: *what is the most
   important thing to do or work on, and when.* Agenda, top news, actions,
   reminders, market moves. Every item is clickable into the action it implies.
3. **Watch** — background agents over five domains that generate the items in (2)
   from external triggers, not from you remembering to check.

The store underneath all three is the memory layer, so the assistant can recall
what you already know rather than asking you again.

---

## 2. Landscape — what already exists

Researched 2026-08-30. The honest summary: **each of your three surfaces is a
crowded market on its own, and the combination is still unoccupied — but not for
the reason the original plan assumed.**

| Surface | Best-in-class today | What they do well | Where they stop |
|---|---|---|---|
| Outliner + AI agents | **Tana** ($8–10/mo) — supertags, agentic nodes, meeting agents that produce specs and PRs from graph context | Closest thing to your whole idea. Self-organizing once configured | 2–3 tutorials before supertags click; the graph is *its* graph, not your repos or your machine |
| Autonomous EA | **Lindy, alfred\_, Carly** | Triage inbox, draft replies, manage calendar unprompted; 260+ app connectors | Work stack only. No concept of "my dev system is blocked" or "my kid's activity" |
| Voice capture | **AudioPen** (~$99/yr), **Voicenotes**, **Granola** | Ramble in, clean structured prose out; searchable archive | Capture and tidy only — nothing acts on the result |
| Dashboards | Homepage, Dashy, Homarr | Live tiles | Read-only. No capture, no action |

**Consequence for the build:** surfaces (1) and (2) are commodity. Do not spend
your differentiation budget there — spend the minimum that clears your own bar,
and put the effort into (3), where the corpus is the moat.

### 2.1 Where the actual gap is

Every product above works over **its own** data — the notes you put in Tana, the
mail in your Gmail. None of them can see:

- your repos, your agent runs, your `PLANNING.md` backlogs, what is awaiting *your*
  approval across `[host redacted]`, `ilanel-studio`, `aninim-memory`, `home-assistant`
- your local memory index at `C:\Users\anini\code\aninim-memory`
- the family habits you keep meaning to start

**Domain 3.2 — "AI system work: blocked / needs approval / test / ended" — is the
only one of your five with no vendor at all.** It is also the cheapest to build:
no OAuth, no market-data licence, no restricted scope. Just git and local files.
That combination — highest differentiation, lowest cost, zero external blockers —
makes it domain **#1**, not #2.

---

## 3. Blockers in your design

This is the part worth reading twice. Five are technical; the first two are
design blockers, and they matter more.

### 3.1 ⚠ "A simple + that opens a form" is the failure mode you already documented

PLAN.md's founding research finding was that capture apps die from
**organizational overhead, not missing features — users format instead of
writing**, and that every note app you tried lost to paper for exactly this reason.

A form is organizational overhead. A form with fields for type, due date, project,
and reminder asks you to make four decisions at the moment you have one thought.
That is the thing that killed the last four attempts, re-introduced as the primary
interaction.

**Recommendation — keep the `+`, delete the form.**

- `+` opens **one field** with the cursor already in it, plus a mic button and a
  paperclip. Nothing else. This is what commit `30c2330` already ships.
- Enter commits and stays focused. Zero decisions at capture time — unchanged from
  PLAN.md's non-negotiables.
- **The structure is the assistant's job, not yours.** A background pass proposes
  `due`, `project`, `reminder`, `domain` and attaches them as a reviewable chip on
  the line. One tap accepts, swipe dismisses. You are correcting a guess, not
  filling a form — and you are doing it later, not at the moment of the thought.
- The full form still exists, reachable by tapping the chip. It is the escape
  hatch, never the entry point.

This preserves everything you asked for. It only moves *when* the structure is
supplied — and that timing is the whole difference between a tool you use and the
four you abandoned.

### 3.2 ⚠ Five monitoring agents will produce more noise than you can absorb

Research on alert triage is blunt about the pattern: organisations receiving ~3,000
alerts a day leave **63% unaddressed**, because "each tool assumes it deserves an
immediate response". Five domain agents polling continuously is that architecture,
scaled to one person.

The dashboard's value is **suppression, not surfacing**. Its job is to throw away
95% of what the agents find.

**Recommendation — make quiet a hard constraint, enforced in code:**

- **Surface budget:** at most **7 items** on the Next surface. An 8th item can only
  appear by evicting a lower-scored one. No infinite feed, no "see all".
- **Push budget:** at most **1 push notification per day**, plus a separate hard
  interrupt reserved for real deadlines (a market stop hit, a meeting in 10 min).
  Anything that does not clear that bar waits for the next time you open the app.
- **Every agent must be able to return nothing.** An agent that always finds
  something to say is a broken agent. Score, threshold, then drop — the eval for a
  domain agent is *how often it correctly stays silent.*
- **One digest, not five streams.** Domains feed a single ranked list. You never
  browse per-domain unless you ask.

### 3.3 Background monitoring cannot live in the app

iOS does not support the **Background Sync API** at all, and PWA push requires the
app to be **installed to the home screen** on iOS 16.4+. A browser tab receives
nothing. So "in the background it gathers and monitors" cannot run in the client.

**Consequence:** the watch layer is a **Cloudflare Worker on Cron Triggers**, and
the app is a thin reader of what the Worker already decided. This is a good
outcome — it means the phone stays fast and the monitoring keeps running when the
phone is off.

Cron constraints to design around: **1-minute minimum interval, 3–5 triggers per
script, 100k requests/day on free, and no automatic retries** — a scheduled run
that throws is simply lost until the next tick. Each agent therefore needs an
explicit `lastRunAt` / `lastOkAt` in D1 and a catch-up pass, not an assumption
that the tick fired.

### 3.4 Gmail and Calendar are *different* verification tiers — this changes the sequencing

PLAN.md researched Gmail correctly. The new scope adds Calendar, and the
distinction is worth money:

| Scope | Tier | Consequence |
|---|---|---|
| `gmail.readonly` | **Restricted** | CASA assessment if a server stores or transmits the data. Avoided only by staying a personal, unverified, "In Production" app under the permanent 100-user cap |
| `calendar.readonly` / `calendar.events` | **Sensitive**, not restricted | Verification, but **no CASA** |

So **Calendar is materially cheaper to integrate than Gmail** and should land
first, despite you listing them together in 3.3. Both still need publishing status
**"In Production"**, not "Testing", or refresh tokens expire every 7 days — and
both are revoked on a Google password change, so the reconnect chip from PLAN.md
stays a permanent first-class affordance.

### 3.5 Real-time market data has no viable free tier — so don't build one

Free tiers in 2026 are rate-limited (Alpha Vantage, Finnhub, Marketstack at 100
requests/*month*), delayed, and several are **explicitly non-commercial**. Building
a quotes dashboard means either a paid data licence or a product that quietly
breaks its terms.

**Recommendation:** you asked for "news and actions to perform/decisions" — not a
ticker. Build exactly that. Watch **your positions and your thesis**, not the
market: news and filings against a small watchlist, plus decisions you already
told it you were waiting on ("sell if X reports below Y"). That is a handful of
calls a day, fits every free tier, needs no redistribution rights, and is the part
a broker app does not do for you.

### 3.6 Speech must not put the network between you and the thought

Whisper is the accuracy leader at **$0.006/minute** (~$0.02/day at 10 min/day —
cost is a non-issue). The Web Speech API is free but Safari support is poor and
it is cloud-backed on Chrome anyway.

The blocker is not cost or accuracy, it is **latency and failure mode**. If the mic
button waits on a transcription round-trip, capture fails whenever the network
does — the abandonment trigger.

**Recommendation:** record to a local blob and commit the line **immediately** as
`transcript: pending`, with the audio playable offline. Transcription happens in
the Worker afterwards and patches the line in. You are never waiting, and a failed
transcription costs you a text field, not the recording.

### 3.7 The memory layer is a hard dependency and it is currently blocked on you

Domain 3.5 depends on `aninim-memory`, which is at **P1, BM25-only**, and its own
PLANNING.md records two problems that are disqualifying for an assistant:

- **No relevance floor.** `"zzzz nonexistent unicorn topic"` confidently returned a
  [host redacted] note. Retrieval always returns *something*.
- **Ranking is fragile to one word.** `"[host redacted] brand voice"` ranks the right doc at
  2; `"brand voice rules"` drops it out of the top 3.

An assistant that recalls confidently-wrong context is **worse than one with no
memory**, because you will act on it. Until there is a score threshold below which
recall returns nothing, brain-dump must treat memory as *suggestive only* — shown
as "related, maybe", never as fact, and never injected silently into an agent
prompt.

That repo's backlog says the **20-query relevance eval can only be written by you**
and nothing moves until it is. It is now on brain-dump's critical path too.

### 3.8 Attachments and cost, briefly

- Photos/audio as blobs in IndexedDB locally (PLAN.md), R2 when sync lands. Do not
  put binaries in D1.
- Cap concurrent agent jobs and set a hard monthly spend limit before the first
  agent ships. A surprise bill is an abandonment trigger.

---

## 4. Decisions that follow

| # | Decision | Because |
|---|---|---|
| D1 | The `+` opens one field. Structure is proposed afterwards as a reviewable chip. | §3.1 — a form is the documented failure mode |
| D2 | Next surface caps at 7 items; 1 push/day plus a separate deadline interrupt. | §3.2 — suppression is the product |
| D3 | Domain **3.2 (AI system work) ships first**, not the market. | §2.1 — highest differentiation, lowest cost, no external blockers |
| D4 | Calendar before Gmail. | §3.4 — sensitive scope, no CASA |
| D5 | Market domain watches a watchlist + your stated decisions, never a live ticker. | §3.5 — no viable free real-time tier |
| D6 | Voice commits locally first; transcription patches in later. | §3.6 — never put the network before the thought |
| D7 | Memory recall is advisory and labelled until a relevance floor exists. | §3.7 — confident wrong recall is worse than none |
| D8 | The watch layer lives in a Worker on Cron; the app only reads its output. | §3.3 — iOS has no background sync |
| D9 | Agent stays **draft-only**, enforced by the three structural layers in PLAN.md. | Unchanged. Nothing here adds a send path |
| D10 | Project `PLANNING.md` files stay canonical; Brain Dump generates the overall Portfolio Backlog and filters it into Next. | One task must not have two editable sources of truth |

---

## 5. Data model — additions to PLAN.md

The `nodes` table from commit `30c2330` is unchanged. `status: null` stays the
default, and the three tappable states stay three. New tables:

- **`proposals`** — `nodeId`, `kind: 'due'|'reminder'|'project'|'domain'|'transcript'`,
  `value`, `confidence`, `state: 'suggested'|'accepted'|'dismissed'`, `source`.
  This is D1's mechanism: structure lives *beside* the line as a suggestion until
  you accept it, so a wrong guess never mutates what you wrote.
- **`signals`** — `domain`, `externalId`, `title`, `body`, `link`, `score`,
  `firstSeenAt`, `expiresAt`, `dismissedAt`. Raw agent output. Deduped by
  `externalId` so re-runs cannot re-surface something you dismissed.
- **`surface`** — the ≤7 ranked items currently on Next. Derived, rebuilt, never
  authored by hand. Keeping it as a table rather than a computed view is what makes
  D2's budget enforceable and auditable.
- **`agentRuns`** — `domain`, `startedAt`, `finishedAt`, `ok`, `itemsFound`,
  `itemsSurfaced`, `error`. Also the §3.3 catch-up record, and the evidence for
  "how often does this agent correctly stay silent".
- **`watchlist`** — `symbol`, `thesis`, `decisionRule`, for D5.

`emailLinks`, `attachments`, `agentJobs`, `meta` are as specified in PLAN.md.

---

## 6. The five domains

Each is a Worker module with the same contract: run on a tick, emit zero or more
scored `signals`, never write to `nodes`. **All five must be independently
disableable**, and any one failing must leave capture and the outline untouched.

| # | Domain | First useful version | Depends on | Cost |
|---|---|---|---|---|
| 1 | **AI system work** | Scan workspace `PLANNING.md` files + git state for `blocked on`, unchecked "For Oren" items, stale branches, failing runs → "3 things are waiting on you" | Local filesystem / git only | Free |
| 2 | **Calendar** | Today + tomorrow, conflicts, unprepared meetings, travel gaps | Sensitive scope, no CASA | Free |
| 3 | **Family** | Recurring habit nudges you defined once; a weekly "you said you'd do this with the kids" prompt | Nothing external | Free |
| 4 | **Gmail** | Threads awaiting *your* reply; anything referencing a linked node | Restricted scope, In Production, 100-user cap | Free |
| 5 | **Market** | News + filings on watchlist symbols; fires your own stated decision rules | Free tier, non-commercial, delayed | Free |

Domains 1 and 3 need no third party at all. That is deliberate: **the assistant
should be demonstrably useful before it is granted a single OAuth scope.**

---

## 7. Architecture

```
Phone / desktop PWA                    Cloudflare Worker (cron: */15)
┌──────────────────────────┐          ┌────────────────────────────────┐
│ + → one field  (< 500ms) │          │  domain modules 1–5            │
│ mic → local blob first   │          │    ↓ scored signals            │
│ Next: ≤ 7 ranked items   │◀── SSE ──│  ranker → surface (≤7)         │
│ outline (commit 30c2330) │          │  proposal pass (structure)     │
│ Dexie — full offline     │──sync──▶ │  D1 · R2 · Claude API key      │
└──────────────────────────┘          └────────────────────────────────┘
                                              │ advisory, labelled
                                              ▼
                                       aninim-memory (local, P1)
```

Capture works with every box on the right removed. That property is the product,
and it is the acceptance test for every phase.

---

## 8. Phasing

Phase 1 exists. The two-week trial from PLAN.md is still the gate — but it now
runs **concurrently** with Phase 2, because Phase 2 touches no external service
and cannot break capture.

| Phase | Ships | Gate |
|---|---|---|
| **1 ✅** | Offline outliner, one-field capture, PWA | Cold launch → cursor < 500ms on the phone. **Two-week live trial — start now** |
| **2 ✅** | Domain 1 (AI system work), generated Portfolio Backlog, and Next surface with the 7-item budget. Local/git only, no OAuth | Does the surface tell you something true you did not already know, three days running? |
| **3** | Voice capture (local-first) + attachments + the proposal chip | Do you accept more proposals than you dismiss? If not, D1 is wrong and structure should be manual |
| **4** | Sync (fractional indexes + tombstones already in place) + push, with the 1/day budget | A week without a push you resented |
| **5** | Calendar, then Gmail. Reconnect chip. | Revoke the token deliberately: outline unaffected, cached chips still render |
| **6** | Market domain + family habits | Agents correctly stay silent on quiet days |
| **7** | Memory recall, advisory only | **Blocked on the `aninim-memory` 20-query eval and a relevance floor** |

---

## 9. Open — needs your call

1. **The two-week trial.** Start it now alongside the completed read-only Phase 2.
2. **Domain 1 scope — resolved 2026-08-30.** Scan the personal `code/` and
   `kids-project/` workspaces. GTI stays excluded by the personal/work boundary.
3. **Family domain source.** Do the habits live as nodes in brain-dump, or is
   there an existing list to import?
4. **Watchlist.** Which symbols, and what decision rules are you actually waiting
   on? D5 is worthless without your theses — it cannot invent them.
5. **The memory eval** (§3.7). Still blocking, now for two projects.

---

## Sources

- [Tana Review 2026 — Saner.AI](https://www.saner.ai/blogs/tana-reviews) · [Tana Current, March 2026](https://outliner.tana.inc/articles/tana-current-march-2026)
- [The 9 best AI personal assistant apps in 2026 — Zapier](https://zapier.com/blog/ai-personal-assistant/) · [Best AI Personal Assistant 2026, 12 tested on real inboxes — alfred_](https://get-alfred.ai/blog/best-ai-personal-assistants)
- [Best AI note takers for capturing ideas in 2026 — Plaud](https://www.plaud.ai/blogs/articles/best-ai-note-takers-for-capturing-ideas)
- [PWA iOS Limitations and Safari Support 2026 — MagicBell](https://www.magicbell.com/blog/pwa-ios-limitations-safari-support-complete-guide) · [Progressive Web Apps in 2026: what actually works](https://blog.codercops.com/blog/progressive-web-apps-2026)
- [Restricted scope verification — Google for Developers](https://developers.google.com/identity/protocols/oauth2/production-readiness/restricted-scope-verification) · [Sensitive scope verification](https://developers.google.com/identity/protocols/oauth2/production-readiness/sensitive-scope-verification) · [Choose Google Calendar API scopes](https://developers.google.com/workspace/calendar/api/auth)
- [Cloudflare Workers Cron Triggers limits, 2026 reference — Runhooks](https://runhooks.app/blog/cloudflare-workers-cron-triggers-limits/) · [Durable Objects free tier — Cloudflare changelog](https://developers.cloudflare.com/changelog/2025-04-07-durable-objects-free-tier/)
- [Best Free Stock Market APIs in 2026 — DEV](https://dev.to/nexgendata/best-free-stock-market-apis-and-data-tools-in-2026-a-developers-honest-comparison-1926) · [Marketstack](https://marketstack.com/)
- [Top free speech-to-text APIs and open-source engines — AssemblyAI](https://www.assemblyai.com/blog/the-top-free-speech-to-text-apis-and-open-source-engines) · [Best Speech-to-Text APIs in 2026 benchmarks — Camb.ai](https://www.camb.ai/blog-post/guide-to-speech-to-text-apis)
- [Alert Fatigue Reduction with AI Agents — IBM](https://www.ibm.com/think/insights/alert-fatigue-reduction-with-ai-agents) · [What is alert fatigue — Vectra AI](https://www.vectra.ai/topics/alert-fatigue)
- Internal: `aninim-memory/PLANNING.md` (P1 state, relevance-floor gap), `code/AGENTS.md` (domain boundaries)
