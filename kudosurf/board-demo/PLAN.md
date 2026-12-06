# Kudo Surf test/demo board — BUILD PLAN

**Goal:** A demo owner board (ticket cards + biweekly scorecard) fed by Chatwoot Cloud, adapted from the Greenhouse venue board in `aninim/board` — never writing to production Firebase `[host redacted]`.

**Architecture:** Chatwoot is the inbox hub. One Cloud Function ingest maps conversation webhooks into Firestore ticket cards. A thin board UI (fork of the hosted Board tab) shows columns, assign/reply/outcome, and a scorecard view computed from those cards. Demo lives on its own Firebase project and hosting site.

**Stack:** Chatwoot Cloud (account `197369`, Startups target), Firebase Hosting + Functions + Firestore (demo project only), board patterns from `/workspace/consol-board` (`hosted/` Board tab, `cards/{id}`, Admin-SDK-only rules).

**Out of scope for this demo:** Bookings / letsbook.me, Greenhouse recruiting plugin, production deploy to `[host redacted]` / `[host redacted]-dashboard`, live Shopify widget on James’s site, paid Meta campaigns.

**Process:** QC review before every merge. No merge without QC. Demo-only deploys. This document is not a license to open PRs now.

---

## 1. Data shape first

### Reuse from Greenhouse / `aninim/board`

| Piece | Keep |
|---|---|
| Card doc at `cards/{id}` + optimistic `v` | Yes |
| `meta/board` (columns, next_id, updated) | Yes |
| Column flow (open → owned → waiting → done) | Yes, rename labels for shop |
| Thread / reply append on the card | Yes |
| Gate + session cookie pattern for hub UI | Yes (demo password) |
| Firestore rules: client deny-all; Admin SDK only | Yes |
| Bot token on `/api/*` for machine writers | Yes (ingest uses Admin SDK or bot token) |

### New for KS (do not assume venue fields are final)

Proposed ticket card fields (Firestore `cards/{id}`):

| Field | Purpose | Chatwoot source (typical) |
|---|---|---|
| `id` | Board id (`cN`) | Assigned by board on create |
| `cw_conversation_id` | Dedupe / upsert key | `conversation.id` |
| `cw_inbox_id` | Which inbox | `conversation.inbox_id` |
| `channel` | `email` \| `whatsapp` \| `messenger` \| `instagram` \| `website` | Inbox channel type / name map |
| `title` | Card headline | Contact name + short last message, or `conversation.meta` subject |
| `contact` | `{name, email?, phone?, ig_handle?}` | `contact` / `meta.sender` |
| `status` | Board column id | Mapped from open/pending/resolved + owner |
| `owner` | Staff assignee | `conversation.meta.assignee` or board assign |
| `created_at` / `updated_at` | Timestamps | conversation created/updated |
| `last_message` | Preview text + `at` + `direction` | Latest `message` |
| `thread[]` | Recent messages (capped) | Messages on conversation |
| `labels` | Chatwoot labels | `conversation.labels` |
| `outcome` | Pilot result | Staff set on board: `enquired` \| `lead_handed` \| `sale_bot_first` \| `waitlist` \| `missed_q` \| `closed_no_sale` \| `spam` \| null |
| `scorecard` | Flags for metrics | Derived + staff: `surfboard`, `after_hours`, `bot_touched`, `rental` \| `lesson` \| `gear`, `missed_question` |
| `origin` | `seed` \| `live` | Set by seed script vs ingest |
| `demo_tag` | Free string e.g. `walkthrough-A` | Optional filter |
| `links[]` | Tracked URLs if any | Manual / later bot |

### Suggested columns (demo)

`new` → `owned` → `waiting` → `follow_up` → `done`  
(Map to Greenhouse’s needs-you / on-it / waiting / later / done idea; drop bot trust/proof lanes for the demo.)

### Mapping rules (one place)

- Upsert by `cw_conversation_id`. Never create a second card for the same conversation.
- Channel from inbox id → static map in demo config (not four code paths).
- Inbound customer message → ensure card in `new` (or bump `last_message` if already owned).
- Chatwoot resolved → do **not** auto-`done` until staff set `outcome` (or map resolved → `done` with outcome `closed_no_sale` only if configured).
- Labels `lead-*` / `source-*` (from Chatwoot test notes) copy onto `labels[]`; surfboard interest may also set `scorecard.surfboard`.

---

## 2. Intake path (one shared path)

```
[Email | WhatsApp | Messenger | Instagram | (Website widget)]
        → Chatwoot Cloud inboxes (account 197369)
        → webhook (message_created, conversation_created/updated/status_changed)
        → HTTPS Cloud Function `ksIngest` on DEMO Firebase project
        → normalize → upsert Firestore card
        → Board UI reads via /api/board (same pattern as hosted board)
```

### Per channel (connect in Chatwoot; same ingest)

| Channel | How it enters Chatwoot | Notes for demo |
|---|---|---|
| **Email** | Email inbox (forwarding or OAuth) | Need a dedicated test address (open question) |
| **WhatsApp** | Meta test number via Cloud Quick setup / Embedded Signup | Test-number limits; not James’s shop number |
| **Messenger** | Facebook Page **[page redacted]** connected in Chatwoot | **Live Page — real DMs appear** (risk) |
| **Instagram** | `[handle redacted]` (Professional, linked to that Page) | Same Meta connect flow as Messenger |
| **Website** (optional) | Website inbox + widget on a throwaway HTML page | Cheap; proposal includes site chat; not a substitute for the four |

### Shared ingest responsibilities

1. Verify Chatwoot webhook signature / shared secret (secret in env only).
2. Resolve channel from inbox map.
3. Upsert card; append thread snippet; update `last_message`.
4. Ignore agent-only noise if needed (config: ingest contact messages + status changes).
5. Idempotent: webhook retries must not duplicate cards.

Outbound reply from the board back into Chatwoot is **nice-to-have for later**; demo can reply in Chatwoot UI and show the board reflecting webhook updates.

---

## 3. Demo isolation

### Concrete approach

| Item | Production (do not touch for writes) | Demo |
|---|---|---|
| Firebase project | `[host redacted]` | **New project** e.g. `ks-board-demo` (name TBD — open question) |
| Hosting site | `[host redacted]-dashboard` → live Greenhouse/personal hub | New site e.g. `ks-board-demo` |
| Firestore | Prod `cards/` etc. | Separate DB in demo project only |
| Functions | `dashboard` codebase on `[host redacted]` | Demo codebase or same source with `--project ks-board-demo` only |
| Deploy path | `scripts/deploy-guard.cjs` → live lineage vs `[host redacted]-dashboard` | **Separate** `scripts/demo-deploy.sh` that: (1) refuses `--project [host redacted]`, (2) does **not** run prod deploy-guard against the live board, (3) deploys only demo targets |

### deploy-guard

- Prod rule stays: real board deploys only through `scripts/deploy-guard.cjs` from an `aninim/board` checkout on master with live-lineage checks.
- Demo never calls that guard with prod live URL; never sets Firebase project to `[host redacted]`.
- Optional hard check in demo deploy script: exit 1 if `GCLOUD_PROJECT` / `--project` is `[host redacted]`.
- Later real KS production (if any) still goes through deploy-guard (or a future KS-specific guard) — not through the demo script.

### Repo placement (decision needed)

Prefer a **branch or worktree under `aninim/board`** with demo paths isolated (`hosted/demo/` or feature-flagged site), **or** a private fork `aninim/ks-board-demo`. Do not write into the read-only clone at `/workspace/consol-board`.

---

## 4. Seeded demo data vs live test messages

| Kind | `origin` | What | Use |
|---|---|---|---|
| Seed | `seed` | 8–12 fake tickets across channels, mixed outcomes, 1–2 after-hours, 1 missed question, 2 surfboard leads | Walkthrough before any live send |
| Live | `live` | Real Chatwoot → ingest during test | Prove four channels |

- Seed script writes only to demo Firestore; tags `demo_tag: walkthrough`.
- Board filter: All / Seed only / Live only.
- Scorecard default for demos: include both, with a toggle to **Live only** so seed numbers do not confuse a later pilot read.
- Do not seed with real customer PII from the [page redacted] Page.

---

## 5. Scorecard view (view on tickets, not a second system)

From the proposal (item 3 + “What we measure”), every 2 weeks:

**Surfboards**

- Enquiries by channel
- Leads passed to staff + reply latency (first staff reply − first inbound)
- Sales where buyer talked to bot first (`outcome = sale_bot_first`)
- Waitlist sign-ups

**Across shop**

- Bot-answered count (`scorecard.bot_touched` / labels)
- After-hours contacts
- Rentals / lessons / gear touched
- Missed questions (+ whether staff filled)

**UI:** one Scorecard tab/panel on the demo board. Aggregates query `cards` where `origin` filter applies; no separate metrics DB. Tracked links can add `links[]` hits later; for this demo, ticket fields + outcomes are enough.

---

## 6. Build chunks (PR-sized)

Work against `aninim/board` (branch) or a called-out fork — plan only; open nothing now.  
**QC reviews before every merge. No merge without QC. No production deploy.**

### PR1 — Demo Firebase + empty board shell  
**Branch (example):** `demo/ks-firebase-shell`  
**Does:** Create/configure demo Firebase project + hosting site; copy minimal gate + Board UI wired to demo project; deny-all Firestore rules; deploy script that refuses `[host redacted]`.  
**Verify:** Health/login on demo URL; `firebase deploy --project [host redacted]` from demo script fails closed; empty board loads.  
**QC:** Isolation checks + no secrets in repo.

### PR2 — KS ticket schema + API  
**Branch:** `demo/ks-ticket-schema`  
**Does:** Card fields above; columns; create/patch/assign/outcome endpoints; seed script.  
**Verify:** Unit tests for validate/upsert; seed script loads walkthrough set; UI shows seed cards with channel chips.  
**QC:** Schema diff vs prod board (no shared Firestore).

### PR3 — Chatwoot ingest (shared path)  
**Branch:** `demo/ks-chatwoot-ingest`  
**Does:** `ksIngest` webhook; inbox→channel map; upsert by `cw_conversation_id`; env-based secrets.  
**Verify:** Fixture payloads for email/WA/Messenger/IG → four cards; retry idempotent; website fixture optional.  
**QC:** No prod project ids; signature verification present.

### PR4 — Chatwoot channel connect (ops checklist, tiny code if needed)  
**Branch:** `demo/ks-channel-wiring` (or docs-only under kudosurf if preferred)  
**Does:** Connect four inboxes on account `197369` (Startups); map inbox ids into demo config; optional website test page.  
**Verify:** One manual message per channel appears as `origin:live` on demo board.  
**QC:** Confirm Startups (API/webhooks) active; document live-Page risk acceptance.

### PR5 — Scorecard view  
**Branch:** `demo/ks-scorecard`  
**Does:** Aggregate panel from ticket fields; seed/live toggle; 14-day window control.  
**Verify:** Seed data produces known counts; marking outcomes updates scorecard on refresh.  
**QC:** Metrics match proposal list; no second datastore.

### PR6 — Demo hardening + script  
**Branch:** `demo/ks-walkthrough`  
**Does:** Filters, outcome control polish, written demo script in-repo (link to §8), teardown notes (disconnect inboxes / wipe demo data).  
**Verify:** Full §8 walkthrough on demo project only.  
**QC:** Final isolation + secrets audit.

---

## 7. Open risks

| Risk | Why it matters | Mitigation |
|---|---|---|
| **Meta App Review** | Self-host needs own app + review; Cloud uses Chatwoot’s app | Stay on Chatwoot Cloud Startups+ for demo |
| **Live [page redacted] Page** | Real friend/customer DMs land in the test inbox and can create live cards | Filter by known testers; pause ingest; or use a throwaway Page if available |
| **WhatsApp test-number limits** | Rate / quality / template limits; not production shop number | Inbound-only test; few messages; no marketing templates |
| **Chatwoot Startups upgrade in flight** | Hacker has no WA/FB/IG and no API/webhooks for new Cloud users | Treat Startups as required; do not start PR3 live tests until paid plan confirmed |
| **Captain / AI** | Captain credits / trial limits; not required for board demo | Demo does not depend on Captain; optional later Agent Bot |
| **Email inbox setup** | Needs a real mailbox + forwarding/OAuth | Pick address before PR4 |
| **Secrets** | Tokens, bot keys, webhook secrets | Env files / secret manager only; never in PLAN, git, or screenshots |
| **PH WhatsApp coexistence** | Meta launch excluded PH historically | Demo uses Meta **test** number, not James’s shop coexistence |
| **Accidental prod deploy** | `[host redacted]` / deploy-guard confusion | Demo deploy refuses `[host redacted]`; no prod hosting target in demo config |

---

## 8. Short demo script

1. Open demo board (seed filter on). Show columns + 2–3 seed tickets + scorecard baseline.  
2. Flip filter to Live (or All).  
3. Send **one** test message on each: email, WhatsApp (test number), Messenger ([page redacted] — expect possible noise), Instagram (`[handle redacted]`).  
4. Refresh board: four `origin:live` cards with correct channel chips.  
5. Assign one card, add a short reply in Chatwoot (or board if wired), confirm `last_message` / thread update.  
6. Set outcomes on two cards (e.g. lead handed, waitlist).  
7. Open Scorecard: channel mix, reply time on the assigned card, outcome counts.  
8. Optional: one website widget message if connected.  
9. Stop. Do not leave ingest unattended on the live Page without a filter.

---

## 9. Chatwoot / Meta checklist (no secrets)

- Account: `197369` — https://app.chatwoot.com/app/accounts/197369/dashboard  
- Plan target: Startups ($19/agent/mo); confirm upgrade before webhook work  
- Assets: Page [page redacted]; IG `[handle redacted]`; Meta WhatsApp test number; email inbox TBD  
- Login: Oren’s work email (password not stored here)  
- Labels: reuse `lead-*` / `source-*` from Chatwoot test notes when useful  

---

## Open questions for Oren

1. **Firebase demo project id / hosting site name** — confirm `ks-board-demo` (or another name) before PR1.  
2. **Fork vs branch** — private fork vs long-lived branch/worktree on `aninim/board` for demo work?  
3. **Live [page redacted] Page** — acceptable for Messenger/IG test despite real DMs, or require a throwaway Page first?  
4. **Email address** for the Chatwoot email inbox in this test?  
5. **Reply path** — board → Chatwoot send in scope for this demo, or Chatwoot-only replies OK?  
6. **Website widget** — include the cheap test page in PR4, or defer?  
7. **Startups payment** — confirmed active (API + WhatsApp/FB/IG unlocked) before scheduling live channel tests?
