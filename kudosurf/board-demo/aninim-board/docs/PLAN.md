# Brain Dump Command Center

## Context

Oren has repeatedly failed to adopt digital note apps — tried existing ones, tried building one, all "too complicated to use" — and keeps reverting to paper. Research confirms this is the dominant, well-documented failure mode: capture apps die from **organizational overhead**, not missing features. Users format instead of writing.

The sketch proposes something the market does not currently offer. Verified gap:

| Category | Examples | What's missing |
|---|---|---|
| Outliners | Workflowy, Dynalist, Logseq, Roam | Inert — no status, no live data, no execution |
| Dashboards | Homepage, Dashy, Homarr | Read-only monitors — no capture |
| Quick capture | Google Keep | Flat, no nesting, no status, no delegation |

**Nobody merges outliner + live dashboard + execution layer.** The "Topic row + status dot + attachment icons + dispatch" is the joint that doesn't exist. That is the thesis worth testing.

Intended outcome: a personal command center that beats paper on time-to-first-character, and can then *act* on what was dumped.

## Confirmed requirements (from interview — fixed)

1. Loose inbox lines AND structured topics coexist on one screen (capture path depends on urgency).
2. Exactly **3 tappable** states: Open / Doing / Done. Agent-working = pulsing ring on the Doing dot, visual only.
3. Header: urgent banner + day, date, time, weather, wind.
4. Gmail: link threads to topics, surface their links/attachments on the topic row.
5. Agent dispatch is **draft-only** — model may read and prepare, never sends. Parks as "awaiting review."
6. Attachments: phone photos/screenshots + pulled from linked Gmail threads.
7. Phone (capture) + desktop browser (command center), same data.
8. **Integrations must never block capture.** Offline-first; failures degrade to a small chip.
9. Full scope approved — but sequenced so capture is standalone-usable from day one.

## Key research findings that shape the build

- **Gmail CASA cost is avoidable.** `gmail.readonly` is a restricted scope, but the $540–1,000/yr + 4–12wk CASA Tier 2 assessment applies to *public* apps. Verified against Google docs: the 7-day refresh-token expiry is tied to **publishing status = "Testing"**, not to being unverified. Setting the project to **"In Production" while unverified** removes the 7-day clock. Cost: one click-through warning + a permanent 100-user project cap. Irrelevant for personal use.
- **Gmail tokens are revoked on Google password change** (unavoidable at any tier) → reconnect must be a permanent first-class UI affordance.
- **Open-Meteo**: no API key, no account, wind at multiple altitudes, 16-day forecast. Zero-friction header.
- **Agent async**: webhook/push on completion, not polling.

## Stack

Chosen against one criterion: **this must never become maintenance work.** That is what killed prior attempts.

| Layer | Choice | Why |
|---|---|---|
| App | Vite + React + TypeScript | Static SPA. No SSR, no server to keep alive, no upgrade treadmill |
| Local store | Dexie.js / IndexedDB | Survives restarts, holds image blobs, `liveQuery` = reactive reads, no state library |
| Server | Single Cloudflare Worker + D1 | Free tier, scale-to-zero, no VM/OS/Docker to patch |
| Hosting | Cloudflare Pages | Push-to-deploy, free TLS (PWA requires HTTPS) |
| Weather | Open-Meteo direct from browser | No key, no proxy, no secret |
| Agent | Claude API **via Worker only** | API key lives in a Worker secret, never in the bundle |
| Auth | None initially | Sole user — do not build a login for yourself |

Avoided: Supabase/Render free tiers suspend inactive projects. A suspended DB on the morning you need to dump a thought is precisely the abandonment trigger.

## Data model

**Single `nodes` table** — not separate topics/lines. Any line must be promotable to a topic without a type change.

- `id` — UUID v7 (time-sortable, offline-generatable, collision-free across devices)
- `parentId: string | null` — **`null` = unsorted inbox.** Orphans are the normal case, not an exception
- `sort` — **fractional index** (`"a0"`, `"a0V"`), not integer. Two devices insert between the same siblings without renumbering
- `text`, `collapsed`
- `status: 'open' | 'doing' | 'done' | null` — **`null` is the default.** A raw dumped line has no dot at all. Only deliberately promoted lines get one. This is what stops the outline nagging like a to-do app
- `createdAt`, `updatedAt`, `deletedAt` (soft delete → enables undo + sync)

Agent-working state is **never stored in `status`** — it is derived at render from `agentJobs`. This structurally guarantees it can't become a 4th tappable state; there is no value it could be set to.

**`attachments`** — `nodeId`, `kind: 'photo'|'gmail_link'|'gmail_attachment'`, `blob`, `remoteUrl`, `thumbnail` (small dataURL so rows render instantly), `mime`, `name`

**`emailLinks`** — `nodeId`, `threadId`, `subject`, `from`, `snippet`, `permalink`, `lastSyncedAt`. **Display fields cached** so email chips render with Gmail offline/disconnected.

**`agentJobs`** — `nodeId`, `prompt`, `status: 'queued'|'running'|'awaiting_review'|'approved'|'rejected'|'failed'`, `result`, `error`

**`meta`** — cached weather payload + fetch time, Gmail connection state, sync cursor

Indexes: `[parentId+sort]` (outline render), `[status]` (urgent banner).

## Capture interaction — the make-or-break

Benchmark is paper: ~1s to first character, never fails.

**Non-negotiable rule:** the capture input is focused and typable *before* the outline finishes mounting, and long before weather/Gmail/agent are even initiated. Capture bar renders in the initial HTML shell; everything else streams in behind it.

**Latency budget — a hard check each phase, not an aspiration:**
- Cold launch → blinking cursor: **< 500ms**
- Keystroke → on screen: **< 16ms**
- Enter → committed and ready for next: **< 50ms**

Writes go to Dexie optimistically; the UI never awaits them.

**Phone (thumb):**
- PWA on home screen, service worker caches shell → instant, works in airplane mode
- **Opens directly into a focused field with keyboard up** — not a list you must tap into. Outline sits below the fold
- Enter commits and **keeps the field focused** for the next line. Rapid-fire dumping without re-tapping — this is what beats paper
- New lines land in inbox (`parentId: null`). **Zero decisions at capture time** — no folder picker, no tag prompt
- Tap the dot to cycle Open → Doing → Done. Swipe right/left to indent/outdent

**Desktop (keyboard)** — mirror Workflowy, that muscle memory is standard:
- `Enter` sibling · `Tab`/`Shift+Tab` indent · `Cmd+↑↓` move · `Backspace` on empty deletes+merges up · `Cmd+.` collapse
- `Cmd+K` palette (dispatch, link email, jump to topic) · `Cmd+1/2/3` status
- Global hotkey quick-capture window in Phase 3 (a tab you must hunt for is already too slow)

## Gmail auth (single personal user)

1. GCP project → OAuth client (Web) → scope `gmail.readonly`
2. **Set publishing status to "In Production"** (not Testing) — this is the whole fix for the 7-day expiry
3. Consent once, clicking through the unverified-app interstitial

**Token custody:** refresh token stored in the Worker (D1/secret), **never in the browser**. Browser asks the Worker for email metadata; the Worker holds credentials and does the exchange. Keeps the OAuth client secret off the client too.

**Revocation handling:** on `invalid_grant`, Worker flips state to `disconnected`, UI shows a grey "Gmail — reconnect" chip. **Outline entirely unaffected.** Cached `emailLinks` keep rendering subject/sender; only new fetches are lost.

**Read-only is enforced by scope**, permanently. The app never requests `gmail.send`/`gmail.compose`.

## Agent dispatch — "never sends" as structure, not prompting

A prompt saying "don't send" is a request, not a guarantee. Three independent layers, any one sufficient:

1. **Credential absence (the real guarantee).** The Worker's Gmail token carries only `gmail.readonly`. No send scope, no SMTP credential, no outbound mail path exists in the environment. A fully jailbroken model has nothing to send *with* — not forbidden, **physically unable**.
2. **Tool allowlist.** Closed set: `web_search`, `read_email_thread`, `read_node`, `write_draft`. No `send_*`/`delete_*`/`execute_*` is defined; anything outside is rejected by the dispatcher before execution.
3. **Terminal state.** `write_draft` is the only successful exit, writing to `agentJobs.result` with `awaiting_review`. **No transition exists from `awaiting_review` to any external action.** Approval is a human click that copies the draft into the node — approval itself performs no outbound action.

**Queue/write-back:** dispatch inserts `queued` and returns immediately; UI never blocks. Worker runs it and **pushes** status via SSE (no polling); client reconciles on focus for anything missed while closed. Ring pulses while `running`, review chip on `awaiting_review`. A failed job stops the ring and **never corrupts the line's own status**.

## Phased milestones

Each phase is independently useful. **If you stop after Phase 1, you still have a tool that beats paper** — that is the test each phase must pass.

- **Phase 1 — The outliner.** Vite+React+TS+Dexie. Single-table outline, collapse, indent/outdent, inbox+topics coexisting, 3-state dots, full keyboard model, PWA+service worker, phone capture-first screen, JSON export. **Zero network calls.** → then **use it for two weeks before writing another line of code.**
- **Phase 2 — Header + weather.** Open-Meteo with wind at altitude, urgent banner from local status counts. Rendered from `meta` cache first; failed fetch shows a stale chip. First proof of the degradation pattern, on the one integration with no auth to get wrong.
- **Phase 3 — Photos + desktop quick-capture.** Camera/screenshot attach with local thumbnails; global hotkey window.
- **Phase 4 — Sync.** Dexie Cloud (or Worker+D1). Fractional indexes + tombstones from Phase 1 make this mostly configuration. Last-write-wins per field; do not build CRDT merge for one user.
- **Phase 5 — Gmail.** Worker OAuth, In-Production publishing, thread linking, cached chips, attachment surfacing, reconnect chip.
- **Phase 6 — Agent dispatch.** Job queue, three-layer draft-only enforcement, SSE write-back, pulsing ring, approve/reject review UI.

## Risks

**The one most likely to make you abandon this again: building Phases 4–6 before Phase 1 has earned its place.** The gravitational pull is toward the interesting problems — agent, OAuth, sync. Each adds a surface that can break *on a morning when you just need to write down a thought*. A tool that fails at capture twice loses to paper permanently, because paper has never once failed. **The two-week bare-outliner trial is the most important item in this plan** and costs nothing but patience.

- **Capture latency creep.** Every phase adds startup work, each individually "just a few ms." Enforce the <500ms budget per phase; keep the invariant that capture is interactive before any integration initiates.
- **Inbox becomes a landfill.** Frictionless capture guarantees hundreds of orphans. Needs a low-effort triage gesture (drag / `Cmd+K` → move to topic) designed in Phase 1, not bolted on later.
- **Status dots becoming a chore** — mitigated by `status: null` default.
- **100-user cap is permanent** on an unverified GCP project. Use a disposable project name so a future public version can start clean.
- **Agent cost/latency.** Cap concurrent jobs, set a spend limit. A surprise bill is an abandonment trigger.

## Location — needs your call

Per workspace `AGENT.md`, each child folder is its own git repo. But that file also says *"keep corporate/private material inside this workspace only; do not copy GTI assets into unrelated personal projects."* This app is **personal** (your Gmail, your brain dump). Recommendation: build it in `C:\Users\<user>\code\` rather than the GTI work container. If it goes in GTI instead, it needs: own repo + `AGENT.md`, registration in `GTI.code-workspace`, and an entry in the parent `.gitignore`.

## Verification

- **Phase 1 acceptance is a stopwatch, not a test suite.** Cold-launch the PWA on the phone and time to blinking cursor — must be <500ms. Dump 10 lines rapid-fire without re-tapping the field.
- Airplane mode: full outline loads, capture works, edits persist across app restart.
- Indent/outdent/collapse/move round-trip; reload and confirm order and collapse state survive.
- Phase 2+: kill network mid-session → header shows stale chip, **outline unaffected**.
- Phase 5: revoke the token in Google account settings → reconnect chip appears, cached email chips still render, capture unaffected.
- Phase 6: dispatch a job, confirm it terminates at `awaiting_review`. Inspect the Worker's tool list and token scopes to confirm no send capability exists. Force a job failure → ring stops, line status uncorrupted.
