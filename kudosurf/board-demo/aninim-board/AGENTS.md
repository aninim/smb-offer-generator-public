# brain-dump AGENTS.md

## What this is

A personal assistant — offload anything in one gesture, see what's next, and let background agents watch five domains. Independent repo in the GTR workspace (not GTI: this is personal, uses personal Gmail).

**Status:** Phase 1 (offline outliner) built. Product redefined 2026-08-30. Status and milestones live in [PLANNING.md](PLANNING.md); the plan of record is [docs/PDD.md](docs/PDD.md), with [docs/PLAN.md](docs/PLAN.md) still holding the engineering decisions the PDD does not repeat.

## How to start

1. Read `PLANNING.md` from `## Status`, then `docs/PDD.md` in full before proposing architecture — the decisions there are researched, not defaults. `docs/PLAN.md` remains authoritative for the data model, latency budget, Gmail auth, and draft-only enforcement; its *product* section is superseded.
2. Build the current phase only. Do not skip ahead to Gmail/market/memory.

## Non-negotiables

These came from a user interview and from the documented reasons prior attempts were abandoned. Do not "improve" them without asking.

- **Capture is never blocked.** The input is focused and typable before the outline mounts and before any integration initiates. Cold launch → cursor < 500ms; keystroke → screen < 16ms; Enter → ready for next < 50ms. Writes are optimistic; UI never awaits them.
- **`status: null` is the default.** A raw dumped line has no status dot. Only deliberately promoted lines get one. If every line demands a state, the outline nags and dumping stops feeling free.
- **Exactly 3 tappable states**: Open / Doing / Done. Agent-working is a pulsing ring derived at render from `agentJobs` — never stored in `status`, so it cannot become a 4th state.
- **Orphans are normal.** `parentId: null` is the unsorted inbox, not an error case. Zero decisions at capture time — no folder picker, no tag prompt.
- **Agent is draft-only, enforced structurally.** Read-only Gmail scope means no send capability exists in the environment; closed tool allowlist; `awaiting_review` is terminal with no path to an outbound action. Never rely on prompting for this.
- **Integrations degrade to a chip.** A broken Gmail or weather call must leave the outline completely untouched.
- **The `+` opens one field, never a form.** Structure is proposed after capture as a reviewable chip, never demanded at the moment of the thought. A capture-time form is the documented reason four previous note apps were abandoned. (PDD §3.1)
- **Suppression is the product.** At most 7 items on the Next surface and 1 push per day, plus a separate hard interrupt for real deadlines. Every domain agent must be able to return nothing; one that always finds something to say is broken. (PDD §3.2)
- **The watch layer runs in the Worker, never in the client.** iOS has no Background Sync API, and each agent needs an explicit `lastRunAt` — Cron Triggers do not retry a failed tick. (PDD §3.3)

## Stack

Vite + React + TS, Dexie/IndexedDB local-first, Cloudflare Worker + D1 + Pages, Open-Meteo (no key), Claude API via Worker only (key never in the browser).

Chosen for near-zero maintenance. Avoid services that suspend on inactivity — a dead backend on the morning a thought needs capturing is the abandonment trigger.

## Gotchas

- `gmail.readonly` is a **restricted** scope (CASA if a server stores the data); `calendar.*` is only **sensitive** (no CASA). Calendar is therefore materially cheaper and lands first.
- The `aninim-memory` layer has **no relevance floor** — it confidently returns a hit for nonsense queries. Memory recall must stay advisory and labelled until that is fixed. (PDD §3.7)
- Google OAuth publishing status must be **"In Production"**, not "Testing". Testing issues refresh tokens that expire in 7 days. Unverified + In Production is fine for one user: one click-through warning, permanent 100-user cap, no CASA cost.
- Gmail refresh tokens are revoked on Google password change. Reconnect is a permanent first-class UI affordance, not an error state.
- `sort` is a fractional index string, not an integer — required for conflict-free inserts across devices.

## Conventions

- Independent git repo; gitignored from the parent `code` workspace.
- Node 24 / npm 11. ESM.
