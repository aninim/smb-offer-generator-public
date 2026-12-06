# board

Oren's Board, one private repo (renamed from brain-dump 2026-10-26):

- `hosted/` - the live Board at https://[host redacted]-dashboard.web.app (Firebase project `[host redacted]`, site `[host redacted]-dashboard`):
  Cloud Functions codebase `dashboard` (`dashboardgate`, `boardreminders`, `boardoutbox`, `boardbackup`), Firestore rules,
  password gate, hub tabs. Moved here from aninim/[host redacted]-extras `dashboard/` with full history (keeps personal/family data
  out of the public-brand repo). Deploy: `firebase deploy --only functions:dashboard,hosting:dashboard --project [host redacted]`.
- `src/`, `scripts/` - the brain-dump outliner PWA (site `[host redacted]-brain-dump`) and the Portfolio Backlog scan.
- Bot CLI: aninim/ops `board/board.py` (unchanged).

Later (P4b): move Firestore to a private Firebase project with export, count check and a dual-read period.

---

# brain-dump

A personal assistant with three surfaces over one store: **offload** anything in one
gesture, see **what's next** and when, and let background agents **watch** the
domains you keep forgetting to check.

**Status:** Phase 2 built — offline outliner, generated cross-project Portfolio
Backlog, local AI-system-work scanner, and the seven-item Next surface. See
[docs/PDD.md](docs/PDD.md).

## Why

Every note app tried so far was too complicated and lost to paper. Research confirmed the failure mode is *organizational overhead*, not missing features — people format instead of writing.

The gap this fills is real and currently unoccupied:

| Category | Examples | Missing |
|---|---|---|
| Outliners | Workflowy, Logseq, Roam | Inert — no status, no live data, no execution |
| Dashboards | Homepage, Dashy, Homarr | Read-only — no capture |
| Quick capture | Google Keep | Flat, no nesting, no status, no delegation |

Nobody merges **outliner + live dashboard + execution layer**. That is the thesis.

## The one rule

**Nothing may ever stand between launching the app and a blinking cursor.**

Cold launch → cursor must be under 500ms. Weather, Gmail, and agents load behind capture and degrade to a small chip when they fail. Capture works offline, always.

The benchmark is paper: ~1 second, never fails. An app that fails at capture twice loses permanently, because paper never has.

## Shape

- Collapsible topics + loose inbox lines coexisting on one screen
- 3 tappable states (Open / Doing / Done); no dot at all by default
- Header: urgent banner, day/date/time, weather + wind
- Gmail threads linked to topics, their links/attachments surfaced on the row
- Dispatch a line to a model — **draft-only, never sends** — with live status back

## The five domains it watches

1. **AI system work** — what's blocked, what needs your approval, what finished
2. **Calendar** — today, conflicts, meetings you haven't prepared for
3. **Family** — the habits and kid activities you keep meaning to start
4. **Gmail** — threads actually waiting on you
5. **Market** — news and filings against your watchlist and your own decision rules

Domains 1 and 3 need no third-party service. Deliberately: the assistant should be
useful before it is granted a single OAuth scope.

## Overall backlog

Project `PLANNING.md` files remain the editable sources of truth. Run:

```powershell
npm run backlog
```

Brain Dump scans the `ws/` clusters including `kids/`, removes
completed and historical items, deduplicates known cross-project tasks, and
rebuilds the generated `## Portfolio Backlog` section in the root workspace
`PLANNING.md`. The same normalized tasks feed Next; Next remains capped at seven.
GTI is deliberately excluded.

## Two rules that outrank features

**Capture is one field, never a form.** Structure is the assistant's job — proposed
afterwards as a chip you accept or dismiss. Asking for four decisions at the moment
you had one thought is exactly what killed the note apps that came before this.

**Suppression is the product.** At most 7 items on the surface and 1 push a day.
An agent that always finds something to say is a broken agent.

## Docs

- [docs/PDD.md](docs/PDD.md) — product definition, landscape research, blockers. **Start here.**
- [docs/PLAN.md](docs/PLAN.md) — engineering decisions: data model, latency budget, Gmail auth, draft-only enforcement
- [PLANNING.md](PLANNING.md) — status and milestones

## Build order

Phase 1 is built — a bare offline outliner, zero network calls. **Live in it for two
weeks.** If it doesn't survive contact with a Tuesday morning, no integration would
have saved it.

Phase 2 is built and runs alongside that trial. Then voice → sync → Calendar →
Gmail → market → memory.
