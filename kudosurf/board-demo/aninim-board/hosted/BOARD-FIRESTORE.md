# Task board on Firestore — phases 1 + 2 (LIVE since 2026-10-11)

Plan: `/workspace/ops/board/MIGRATION-PLAN.md` (box). Phase 1 = Firestore + import + read API.
Phase 2 = write API, Board tab (first tab), scheduled outbox/reminders/backup.

**Parallel run:** the box board (`/workspace/ops/board`, `board.json`) is still the source of
truth and keeps running, including its reminder loop. Firestore is a copy refreshed by re-running
the import, which overwrites anything written in the cloud meanwhile. The Board tab shows a banner
saying so while `meta/flags.mode` is `parallel`.

## Project / region
- Firestore `(default)`, Native mode, **nam5** (US multi-region). It already existed (created
  2026-09-14, used by `captureEmail` → `email_captures`), and a database location cannot be
  changed, so nam5 it is. It includes us-central1, where `dashboardgate` runs.
- APIs on: firestore, cloudscheduler, pubsub (checked 2026-10-11).

## Schema (1) — see `server/board/schema.js`
| Path | Content |
|---|---|
| `cards/{id}` | id = `c<n>`. The card **verbatim** from board.json (all fields: column, title, owner, who, context, links[], due, remind_at, reminded_at, created, updated, done_at, estimate, machine, thread[] in order, …) + `order` (index in board.json `cards[]`) + `v` (version, +1 per write). |
| `meta/board` | `version, columns[{id,title}], next_id, general[] (the "general" thread), updated` from board.json + `schema: 1, source_sha256, imported_at`. |
| `audit/{auto}` | append-only `{at, server_at, actor, op, card_ids, …}`; one doc per import run that changed anything. |
| `outbox/{auto}` | webhook buffer: `{card_id, kind: action\|reminder, events[] or body, status: pending\|sending\|sent\|failed, first_at, ready_ms, attempts, last_error, sent_at}`. One pending doc per card collects events for 60 s. |
| `meta/flags` | `{reminders_enabled (default false), mode: parallel\|live}` — set with `tools/board-flags.js`. |
| `backups/{YYYY-MM-DD}` | nightly `{at, sha256, cards, board_json}` (board.json text), last 30 kept. |

Note: `next_id` keeps board.json's snake_case (the plan draft said `nextId`), so the API returns
exactly the board.json shape.

## Rules — `dashboard/firestore.rules`
`allow read, write: if false` on every path. Only the Admin SDK (functions, import tool) touches
data. Safe for `captureEmail` (Admin SDK) and there are no registered web/mobile apps.

## Import — `server/tools/import-board.js`
```
cd dashboard/server
node tools/import-board.js --dry-run     # plan only
node tools/import-board.js               # write changed cards, then verify (exit 2 on mismatch)
node tools/import-board.js --verify-only
```
Reads board.json once (sha256 recorded), validates, writes only changed cards (v+1), never deletes
unless `--prune`, then re-reads Firestore and compares totals, per-column counts, id set, order,
thread entries, general thread, per-card hashes and the whole board. Uses ADC. On the box it runs
over REST with uncompressed responses (`tools/no-compress-fetch.js`) because the box egress
breaks gzip for node-fetch v2 and drops gRPC auth metadata; `--grpc` elsewhere.

## API (`dashboardgate`, `server/board/api.js`, logic in `board/store.js` + `board/rules.js`)
Auth: the hub session cookie (actor `web`) **or** `Authorization: Bearer <BOARD_BOT_TOKEN>` (also
accepted as `X-Board-Token`; actor `bot:<X-Board-Actor>`). Neither → `401` JSON, never a redirect.
The bot token only works on `/api/*`, never on hub pages. Missing/short secret = bot access off.
Writes need `Content-Type: application/json` (415) and `X-Board: 1` (403).

| Method | Path | Who | Notes |
|---|---|---|---|
| GET | `/api/board` | web, bot | board.json shape + per-card `v` + `source{mode, reminders, imported_at, …}` |
| POST | `/api/move` | web, bot | `{card_id, column, who?, v?}`; local only, no wake (server.py) |
| POST | `/api/action` | web, bot | `{card_id\|"general", action: reply\|ask\|remind\|done\|ping, text, v?}`; same wake filter as server.py: ping and empty done never wake; reply/ask/remind (and done with text) go to `outbox`, debounced 60 s per card |
| GET | `/api/cards/{id}` | web, bot | show (`general` = Ask box thread) |
| POST | `/api/cards` | bot | add (board.py add fields); id from `meta/board.next_id` in the transaction |
| PATCH | `/api/cards/{id}` | bot | `title estimate machine owner context who due remind(_at) links add_links clear_links column reminded reply{text,from}`; `general` takes only `reply` |
| GET | `/api/due?hours=24` | web, bot | board.py due (OVERDUE/soon/reminded) |
| GET | `/api/export` | bot | `{sha256, board_json}` for backup / rollback |

Every write is one Firestore transaction: re-read the card, `409 {error:"conflict", v}` if the
caller's `v` is stale, write with `v+1`, bump `meta/board.updated`, append `audit/`. Errors: 400
validation, 404 unknown card, 503 Firestore down / not imported.

Webhook body = the box's (`card_id, action, text, owner, title, column, events?`) plus
`origin: "cloud-board"`; reminder bodies are identical to reminders.py (`source: board-reminder-loop`).
Same intake routine (secrets `BOARD_WEBHOOK_URL`, `BOARD_WEBHOOK_KEY` = the box's config.json).

## Scheduled functions (us-central1, Asia/Jerusalem)
| Function | Schedule | Does |
|---|---|---|
| `boardoutbox` | every 1 min | sends outbox docs past their 60 s window, one POST each; retry with backoff (1, 2, 4, 8 min), `failed` after 5; Oren's messages flip `pending → sent` (or `queued`) |
| `boardreminders` | `27,57 7-22 * * *` | reminders.py port. **No-op unless `meta/flags.reminders_enabled` is true** (deployed off, so it cannot double-fire with the box loop) |
| `boardbackup` | 03:30 daily | board.json-format snapshot into `backups/{date}` |

Box side: cron `45 3 * * * /workspace/board-app/backup-to-git.sh` (copy of `tools/backup-to-git.sh`)
pulls `/api/export` with the bot token (`/workspace/board-app/bot-token`, chmod 600) and commits
`board/board.cloud.json` to aninim/ops from its own clone (`/workspace/board-app/backup-repo`).

## Board tab
`private/board/board.js` + `board.css`, first tab and landing view (a `#hash` still picks another
tab). Port of `ops/board/index.html`: same columns, chips, Today strip, Waiting-on filter, threads,
Send / Done / Remind / Later / Waiting on / Reopen / Ask. Differences: same-origin `./api/*`;
move and done send `v` (409 → reload + "try again"); delegated listeners (the hub CSP forbids
inline handlers); no device enrollment; refreshes every 30 s only while the tab is visible.

## IAM
2nd-gen functions run as the default compute service account, which had no Firestore role
(phase 1's deployed `/api/board` was failing with PERMISSION_DENIED). Granted
`roles/datastore.user` to `[email redacted]` on 2026-10-11.

## Cutover — DONE 2026-10-11 23:30 IL
- `board.py` v2 (aninim/ops `board/board.py`): same CLI, HTTP backend to `/api/*` with the bot token
  (`BOARD_TOKEN` / `BOARD_TOKEN_FILE`, `BOARD_API`, `BOARD_ACTOR`); new `ask`, `ping`, `export`;
  `BOARD_BACKEND=file` = rollback to board.json.
- Box server stopped (SIGTERM, queue empty). Frozen board.json sha256
  `bbc5db37debf68e064864f57c5bc5ca2b878f00c4fa20f853f9c9e8bc2307376`; final import VERIFY OK on that hash.
- Flags: `reminders_enabled=true mode=live` (API reports `reminders: cloud`). start.sh exports
  `BOARD_REMINDERS=0`; board.json + BOARD.md chmod 444 with a pointer header; BOTS.md updated.

### Backlog
- Board UI: yes/no buttons on decision cards (Oren, 2026-10-11) — one tap posts `reply` "yes"/"no".
- Step 6/7 below still open (backup path, retire Ops tab / Tailscale board URL / enroll links — Oren to approve).

### Original checklist
0. Build `board.py` v2 (HTTP backend to this API with the bot token, same CLI, `BOARD_BACKEND=file`
   for rollback). Until it exists every bot still writes board.json, so cutover would lose writes.
1. Freeze the box board: `kill -TERM $(cat /workspace/board-app/server.pid)` (flushes the debounce
   buffer; do not run start.sh again), then `python3 board.py drain` until empty and
   `python3 board.py sync -m "board: freeze for cutover"`. Record `sha256sum board.json`.
2. Final import: `cd dashboard/server && node tools/import-board.js` → must print VERIFY OK with the
   recorded sha256.
3. Flip reminders and banner: `node tools/board-flags.js reminders_enabled=true mode=live`.
4. Keep the box loop off for good: add `export BOARD_REMINDERS=0` to `ops/board/start.sh` (before the
   `nohup` line) so any restart cannot double-fire.
5. Make the box copy read-only: `chmod 444 board.json BOARD.md`, header note in BOARD.md, old
   board.py exits with a pointer (or flips to `BOARD_BACKEND=api`). Update BOTS.md wording.
6. Backups: set `BOARD_BACKUP_PATH=board/board.json` in the cron line (or keep board.cloud.json).
7. Later: retire the Ops tab, remove Tailscale board URL / enroll links (Oren to approve).

Rollback: `node tools/board-flags.js reminders_enabled=false mode=parallel`, `chmod 644`, `start.sh`;
take the newest `/api/export` (or `backups/`) back into board.json if cloud writes must be kept.


## Proof before done + trust levels (2026-10-19, changes 2 and 3)

Code: `server/board/trust.js` (pure rules), wired into `store.js` move/action/patch transactions. Tests: `server/test/board-trust.test.js`.

- **Proof gate.** When any bot (bot token, any `X-Board-Actor`) moves a card to `done`, the write has to carry `proof`: an http(s) URL, a Drive link, a CI run link, or a screenshot/file path (.png/.jpg/.webp/.gif/.pdf/.mp4). Without valid proof the card goes to the new `review` column instead, with `review_reason` and `done_by` set. Valid proof is saved as `card.proof {value, kind, by, at}`. Oren's own moves (actor `web`, the hub session) are exempt, and he can approve a review card with ✓ Approve done.
- **Trust lanes.** `meta/trust.lanes.<lane>` holds `{level, streak, clean_total, misses, promotion_suggested, last_miss, history[≤20]}`. The lane is the `X-Board-Actor` name, falling back to the card owner. Levels: L0 asks Oren at each step, L1 acts and then reports, L2 acts alone in its lane. Every lane starts at L1.
  - A clean run (bot done with proof) adds +1 to the streak. At 10 clean runs `promotion_suggested` becomes true, but the level never changes on its own.
  - A miss (Oren reopens or sends back a bot-done or review card, or uses ✎ Correct, `action: "correct"`) drops one level (floor L0), resets the streak and wakes Zaphod with the correction text.
  - Only Oren changes a level, with `POST /api/trust {lane, level}` (web session only; bots get 403) or the ↑ button on a lane badge.
  - Sending and deleting stay capped at "draft for Oren" at every level (`caps` in `GET /api/trust`).
- **UI.** The Board tab gains a trust strip (one level/streak badge per lane), a Review column, a 🧾 proof chip on done cards, and ✎ Correct on bot-done cards.
- `review` is added to the board's `columns` (in the API and in backups) only once a card sits there, so untouched boards still round-trip byte for byte.
