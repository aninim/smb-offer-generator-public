# DevOps registry, event log, and read-only tab

Approved by Oren on Sat 7 Nov 2026 at 10:13 Manila. This spec was written after inspecting `aninim/board` at `6718089d3ec221604cf20e389866b973c8ba0a03`. The GitHub repo is private (`visibility: PRIVATE`). Canonical operational data is stored in this repo and nowhere else.

Cleanup work (HA News, EOD/GitSync, Gmail reauth) is out of scope.

## What was inspected

- Dashboard hosting target `dashboard` publishes `hosted/public` (only `robots.txt`) and rewrites `**` to function `dashboardgate`. That is not an SPA fallback.
- Brain-dump hosting target `brain-dump` publishes `dist` and rewrites `**` to `/index.html`. Its Vite inputs are `public/` (icons and `robots.txt` only). `ops/registry/` is not under `public/`, `dist`, or `hosted/`.
- `hosted/server/gate.js` `createGate` checks the `__session` cookie before `serveGated`. The file root is `hosted/server/private`. Unauthenticated fetches get 401 JSON. A missing file, after auth, gets `Not found\n`. `resolveInside` refuses paths that leave that root. This gate is server-side and is reused unchanged.
- Tabs today: Board, Workflows, Zaphod, My Finance, Meitav. Hub routing is `hosted/server/private/hub.js`.
- Function source is `hosted/server` only, so a repo-root `ops/registry/` is not in the function bundle.
- Tests run with `cd hosted/server && BOARD_BACKEND=file npm test`.

## Data placement

| Path | Role | Deployed? |
| --- | --- | --- |
| `ops/registry/snapshots/2026-11-07/` | Verbatim sanitized seeds and `SHA256SUMS` | No |
| `ops/registry/sources/<event_id>/` | Canonical `--source` snapshot rows and `SHA256SUMS`, written only when a new snapshot identity arrives | No |
| `ops/registry/registry.json` | Schema-valid projection, one record per source row | No |
| `ops/registry/events/log.jsonl` | Append-only redacted event log | No |
| `ops/registry/schema.js`, `import.js` | `schema.js` re-exports the gated model so the CLI and the page share one implementation. `import.js` is the zero-model importer | No (outside the function source) |
| `hosted/server/private/data/devops.json` | Allowlisted export the tab fetches | Yes, behind the existing gate |
| `hosted/server/private/devops-model.js`, `devops.js` | Read-only view | Yes, behind the existing gate |

Raw snapshot, registry, and log paths are not files the gate can read. An unauthenticated request is 401. An authenticated request for `/ops/registry/...` is 404 with body `Not found\n` and none of the snapshot bytes. HTML navigation without a session is the existing 302 to `/login` (no file body). The brain-dump SPA rewrite does not see these files.

## Records

The seeds are historical evidence, not a live feed.

- `nodes.snapshot.json`: 40 rows. 13 `bot_total`, 27 `node`. No `aggregate` or `group` rows. Owners on the node rows are Zaphod (6 child routines), Asi (15), Box (1), Cloudflare (1), GitHub (2), Vercel (1), Cursor cloud (1). There is no Mac row and no HA row. Empty groups are not invented.
- `cloud-agents.snapshot.json`: 88 `cloud_agent` rows. 87 use snapshot `2026-11-07T10:05:00+08:00`. `agent-88` uses `2026-11-07T10:10:00+08:00`. `source_id` keeps the original agent id. PR state is the stored value.
- `events.seed.jsonl`: two `snapshot_imported` lines. Their `event_id` and `at` values are copied verbatim. The importer does not stamp `Date.now()` onto source evidence.

`bot_total` rows overlap their children (`B2` covers `B2a`–`B2f`). They are not summed and are not counted as extra machines. A child is a node whose `source_id` is the parent `source_id` plus a letter. `B10` is not a child of `B1`.

Missing brief fields (`last_success`, `next_run`, `replaced_by`, `retire_date`, `rollback_ref`) stay null. The UI says `unknown`. A null or unparseable evidence time is `unknown`, not amber and not zero. `running_observed` values `n/a`, `-`, and `unknown` stay unknown. `none` usage stays the word `none` with its window. `unmeasured` displays as `unknown`. Numeric usage is rejected so a zero cannot be stored by coercion.

Usage scope on every inventory row is the non-additive Grok Bot share for the 7-day window 31 Oct–7 Nov UTC. The UI does not add those shares.

Kind `aggregate`, if a future file contains one, is stored as `group` and is not expanded into invented children. Any other unknown kind fails the import.

## Events

The log is append-only. Re-import skips an `event_id` that is already present and does not rewrite earlier lines. New change events use `event_id = sha256(type, subject, source, snapshot_at)` and do not include a wall clock in that hash. `snapshot_at` comes from the evidence file. Seed lines keep their original ids.

Rotation, when a human does it later, moves a closed segment to `ops/registry/events/archive/` and appends a `log_rotated` event. Nothing in this change deletes or rewrites a segment, and nothing schedules that rotation.

## Import interface

```bash
node ops/registry/import.js
node ops/registry/import.js --source <evidence.json>
```

The default command rebuilds `registry.json` and the gated export from the snapshot files, any persisted `--source` snapshots, and the log. It appends seed or source events that are not already present. `--source` accepts one evidence JSON object with `type` (`snapshot`, `change`, or `reversal`), `subject`, `source`, `snapshot_at`, and either `nodes` or `record`. The timestamp is taken from that file. There is no cron, webhook, or machine-side install in this change.

A `--source` snapshot is written to `ops/registry/sources/<event_id>/snapshot.json` with `SHA256SUMS` before the projection is saved. The log line stores the count, not the rows. The next plain import reads that directory, so the rows survive a new process and a rebuild that deletes `registry.json` and the gated export. The same identity does not overwrite the stored file and does not append another event. Seed files under `snapshots/` are not edited.

## History

The projection keeps one current record per stable `id`. Every snapshot row and every `change` or `reversal` record is an observation. The later evidence time wins. The earlier snapshot file and the earlier log line stay where they are. Arrival order does not choose the winner. `registry.json` and the gated export are derived and can be deleted and rebuilt.

A `change` or `reversal` record that omits `evidence.snapshot_at` inherits the file's `snapshot_at`. A record that already has one keeps it. The importer does not invent a time when the file has none.

The same `id` in one snapshot file is refused. The same `id` with two different kinds is refused, and neither file is deleted. Two different records with the same evidence time, or with a time that is not an ISO `YYYY-MM-DDT` value, are refused as ambiguous. Identical records at that time collapse to one. The candidate projection is checked before the log, a source snapshot, the registry, or the export is written. A rejected source leaves those files byte for byte as they were, and a later plain import still rebuilds.

A reversal is an observation. It is the current row only when its evidence time is later than the other observations for that id. It does not delete log lines. The hosted export still allowlists the same event keys and does not include change records or snapshot row payloads. Those stay in `ops/registry/`.

## Tab

A DevOps tab on the existing hub, after Zaphod and before My Finance. It fetches `./data/devops.json` with `cache: "no-store"`. A 401 sends the browser to `/login?next=`.

The view is graphics first and read-only:

- Header counts are source records: 40 inventory records and 88 cloud agents. It says the snapshots are last observed, not live.
- 13 bot totals are summary chips. Zaphod’s chip drilldown includes `B2a`–`B2f`. Chips are not tiles.
- Provider tiles are only groups that have node rows: Asi, Box, Cloudflare, GitHub, Vercel. Cursor cloud is one tile whose drilldown lists inventory row `inv-X6` and all 88 agents (89 source records in that drawer). The header still states 88 agents so the tile count is not mistaken for the agent count.
- Every source id appears once, in a chip drawer or a tile drawer.
- Status words: running, idle, failing, offline, unknown. `finished` cloud agents display as finished and filter with idle. Offline is only used when the evidence says offline. Amber (`stale`) is computed at render when `evidence.snapshot_at` is strictly older than 7 days. The Nov 7 seeds are not stale on 7 Nov.
- Usage shows the measured share or the recorded non-numeric phrase, plus scope and window. Unknown stays the word unknown. No finance figures.
- Drawer fields and a timeline from the log. Links render only for `https://github.com/...` and `https://cursor.com/agents/...` (optional `www`). Everything else is omitted, not shown as a URL.
- DOM text is assigned with `textContent`. The tab script does not use `innerHTML`.
- Keyboard: the tab bar already uses arrows; filters, chips, and tiles are buttons; the drawer is a `dialog` (Escape and focus). At 390px the grid is one column and the drawer fills the viewport. Status is a word plus a dot.

No buttons retire, delete, start, or roll back a machine.

## Rollback

Code and data are separate commits.

- Revert every code commit on this branch except the data commit. That includes `1a51cc5723911c710d00a3dbe2f5caba3967ccaf`, `7eaf11354066c985c3609edef196f92b51f9b650`, `a5d9dc5bc12840d3e739fa7ef08b0e5f4167833d`, and later importer commits. Those touch this spec, the plan, `ops/registry/schema.js`, `ops/registry/import.js`, `hosted/server/private/devops*.js`, hub tab/CSS, tests, and the rollback paragraphs. Do not revert the data commit. `ops/registry/sources/` created by a later import is data too: leave it if those imported snapshots should stay.
- The data commit is `7328c18c5d2091ede90d2f9f1e055e1b976fd59d`: `ops/registry/snapshots/`, `ops/registry/registry.json`, `ops/registry/events/`, the original `ops/registry/README.md`, and `hosted/server/private/data/devops.json`. Those files remain after a code revert. Later edits to the README rollback text are part of the code commits above.
- A data rollback appends a new event whose `type` is `reversal` and whose `snapshot_at` is the evidence time being restored. It does not delete or rewrite earlier log lines. Rebuild the projection with `node ops/registry/import.js` after the reversal snapshot is added.
- Do not revert the whole pull request if the goal is to keep the registry. Reverting both commits drops the data commit too.

## Auth decision

The existing gate is server-side and already returns 401 for unauthenticated fetches of every path under `hosted/server/private`, including new JS and JSON. No gate change is required. Bot tokens stay limited to `/api/*` and are not accepted for hub pages.
