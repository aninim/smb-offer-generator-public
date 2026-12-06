# brain-dump — Planning

## Status

**Phase:** Phase 2 built. Brain Dump now combines the offline outliner with a
local AI-system-work scanner, a generated cross-project portfolio backlog, and
the seven-item Next surface.

**Plan of record:** [docs/PDD.md](docs/PDD.md) — product definition, competitive
research, and the blockers in the design. Read it first.
[docs/PLAN.md](docs/PLAN.md) still holds the engineering decisions it does not
repeat (capture latency budget, data model, draft-only enforcement, Gmail auth);
its *product* section is superseded.

**Operating rules:** [AGENTS.md](AGENTS.md). **Repo:** `aninim/brain-dump`.

**Staging:** <https://[host redacted]-brain-dump.web.app> — Firebase Hosting, site
`[host redacted]-brain-dump` under the `[host redacted]` project. HTTPS, so the service worker
registers and the app installs to a home screen. Redeploy with
`npm run build && firebase deploy --only hosting:brain-dump --project [host redacted]`.

**Next step:** Phase 1 trial confirmed done (Oren, 2026-09-07). Phase 3 (voice,
attachments, proposal chip) is now in progress.

**Open items needing Oren's call:** start the two-week trial; later define the
family-habit source and market watchlist rules. The `aninim-memory` 20-query
relevance eval still blocks two projects.

**The one risk that decides this project:** unchanged in substance, changed in
shape. It is no longer "building Phase 4–6 too early" — it is **letting structure
creep back to capture time** (a form behind the `+`) and **letting five monitoring
agents turn the dashboard into a feed**. Both are the same failure: the tool
starts asking something of you at the moment you needed it to ask nothing.
See PDD §3.1 and §3.2.

## Milestones

- [x] **Phase 1 — The outliner.** Offline, zero network calls. Commit `30c2330`.
<!-- backlog-id: brain-dump-live-trial backlog-owner: oren -->
- [x] **Phase 1 trial — two weeks of real use.** Confirmed done by Oren, 2026-09-07.
      Acceptance was a stopwatch: cold launch on the phone to blinking cursor
      under 500ms, then 10 lines dumped rapid-fire without re-tapping the field.
- [x] **Phase 2 — AI-system-work domain + Next surface.** Project plans remain
      canonical; `npm run backlog` generates the root portfolio view, and the
      same normalized tasks feed the seven-item Next surface.
- [x] **Staged for phone testing** — Firebase Hosting under `[host redacted]`, 2026-08-30.
      Next is empty on the staged build by design: the scanner reads this
      machine's filesystem, which a hosted app cannot. Import `.local/signals.json`
      to exercise it until sync lands in Phase 4.
- [x] **Phase 3 — Voice (local-first) + attachments + proposal chip.** Built
      2026-09-07 on branch `claude/phase-3-voice-attachments-proposal-chip`.
      Web Speech API dictation (he-IL/en-US toggle) into the same `text`
      field; local `attachments` table (photo/file, thumbnailed); rule-based
      `proposals` table (task/reminder/reference) with instant accept/dismiss
      chips; background review pass wired to a `/api/proposal-review` Worker
      endpoint that doesn't exist yet — fails silently until Phase 5/6's
      Worker lands, exactly like `refreshFromScanner` does for the scanner today.
- [ ] **Phase 4 — Sync + push,** capped at one push per day.
- [ ] **Phase 5 — Calendar, then Gmail.** Calendar first: sensitive scope, no CASA.
- [ ] **Phase 6 — Market watchlist + family habits.**
- [ ] **Phase 7 — Memory recall, advisory only.** Blocked on the memory-layer eval.

## Decisions

| Date | Decision |
|---|---|
| 2026-09-10 | **Fixed the post-reorg `codeRoot` bug and put the portfolio sync on a schedule.** `sync-portfolio-backlog.mjs` derives `codeRoot` from its own script location (`HERE/../..`), which resolved to `code/` before the 2026-09-06 ws reorg moved this repo to `ws/system/brain-dump/` — after the move it silently resolved to `ws/system/` instead and either crashed (`ENOENT` on `ws/system/PLANNING.md`) or, if `codeRoot` was overridden by hand, only scanned `portfolio.config.json`'s `workspaces` list, which itself still only named `personal` (`code/`) and `kids` (`kids-project/`) — 8 of the real ~23 project files. Nobody ran it manually during that window, so the drift went unnoticed for 4+ days. Fixed both: `portfolio.config.json` gained a `codeRoot` key (`../../../code`, resolved relative to the config file) that `buildPortfolio()` now prefers over the script-location guess, and gained `system`/`life`/`career`/`[host redacted]-ws`/`ilanel` workspace entries covering every `ws/*` container — 21 files now scan correctly. `ops/tools/portfolio-backlog-sync.ps1` + the weekly "Portfolio Backlog Sync" Scheduled Task (Mondays 05:15) now rerun it automatically so a silent multi-day drift can't recur. `ops` itself is a known remaining gap: its open items sit under a `### Immediate` heading the scanner's `TASK_HEADING` pattern doesn't match, so they're absent from every rollup regardless of this fix — not touched, since renaming that repo's own heading convention wasn't this session's call to make. |
| 2026-09-07 | **Phase 3 built to the PDD §5 data model, not the incoming request's assumptions.** A task-runner request arrived proposing to repurpose the `status` field for the proposal lifecycle and use an `attachments: []` array on the node. Both contradict this repo: `status` is the live Open/Doing/Done feature (AGENTS.md non-negotiable, "do not improve without asking"), and PDD §5 already specifies separate `proposals` and `attachments` tables so a wrong guess never mutates the line. Built to the documented model instead. Voice also deviates from PDD §3.6's plan (record locally, Worker-side Whisper patches in later): no Worker exists yet in this repo, so Phase 3 uses the Web Speech API directly (he-IL/en-US toggle) rather than standing up a Cloudflare Worker as a Phase-3 side effect. |
| 2026-08-30 | **All hosting lives under `[host redacted].com`** — Oren's only domain. Staged as Firebase site `[host redacted]-brain-dump` in the `[host redacted]` project, which was already authenticated, so staging needed no new credential. The domain-boundary objection (personal app in a Dads'42 project) was raised and overruled by Oren. Netlify config dropped rather than left as a second, unauthenticated deploy path. |
| 2026-08-30 | **Firebase cache policy is inverted:** never-stale by default, immutable only for `/assets/**`. Firebase defaults to `max-age=3600` and its header globs do not match the root document — neither `"/"` nor `"/index.html"` took against the live site — so a redeploy would have taken up to an hour to reach an installed app. Content-hashed asset names are what keep a repeat launch fast. |
| 2026-08-30 | **Overall backlog uses the generated hybrid.** Project `PLANNING.md` files remain canonical; Brain Dump generates the root Portfolio Backlog and filters the same normalized tasks into Next. The app is not a competing task database. |
| 2026-08-30 | **Product redefined** to assistant-shaped: offload, next, watch. Five domains. [docs/PDD.md](docs/PDD.md) is the plan of record. |
| 2026-08-30 | **The `+` opens one field, never a form.** Structure is proposed afterwards as a reviewable chip. A capture-time form is the documented reason the previous four note apps were abandoned. (PDD §3.1) |
| 2026-08-30 | **Suppression is the product.** ≤7 items on the Next surface, ≤1 push/day plus a separate deadline interrupt. An agent that never returns nothing is broken. (PDD §3.2) |
| 2026-08-30 | **AI-system-work is domain 1, not 2** — the only one of the five with no competing vendor, and the only one needing no external service. (PDD §2.1) |
| 2026-08-30 | **Calendar before Gmail** — sensitive scope, so no CASA assessment. (PDD §3.4) |
| 2026-08-30 | Market domain watches a watchlist and your stated decision rules, never a live ticker — no viable free real-time tier exists. (PDD §3.5) |
| 2026-08-27 | **Location resolved** — personal `code/` workspace as its own repo, not the GTI container. Personal Gmail, personal material. |
| 2026-08-27 | Renamed `AGENT.md` → `AGENTS.md` to match the workspace standard. |
