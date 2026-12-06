# Implementation plan: DevOps registry

Written after the tree inspection recorded in `docs/superpowers/specs/2026-11-07-devops-registry-design.md`. Branch `cursor/devops-registry-91fe` from `6718089d3ec221604cf20e389866b973c8ba0a03`. Two commits: code, then data. No merge and no deploy in this change.

Claude CLI was not installed in the implementation environment. The work uses the session default. No API key is added.

## Code commit

1. `ops/registry/schema.js` — record/event checks, href allowlist, status, freshness, usage label, chip/tile projection. No dependency.
2. `ops/registry/import.js` — `node ops/registry/import.js` and `--source <file>`. Persists a `--source` snapshot under `sources/<event_id>/` with `SHA256SUMS`, rebuilds the projection from snapshots plus change and reversal events, and keeps the latest record per id. Appends unseen events, writes the allowlisted export. Refuses numeric usage, unknown kinds, a checksum gap, an ambiguous evidence time, and a kind change for an existing id. Never calls `Date.now()` for an observation time.
3. `hosted/server/private/devops-model.js` — re-exports the view helpers for the browser and for tests.
4. `hosted/server/private/devops.js` — read-only DOM. `textContent` only. 401 to login.
5. `hosted/server/private/index.html` — DevOps tab and panel after Zaphod, scripts included.
6. `hosted/server/private/hub.css` — tile, chip, drawer, 390px, focus, contrast. Existing tokens only.
7. `hosted/server/test/devops.test.js` — schema rejection, idempotent import, append-only prefix, sanitization, XSS/URL cases, partial dates, freshness boundary, usage scope, unknown cost, full id coverage, gate 401/404.
8. `hosted/server/test/layout.test.js` — raw registry is outside `hosted/public`, `public/`, and `hosted/server`.
9. `hosted/README.md` — import command and the code/data rollback procedure.
10. This plan and the spec.

`hosted/server/gate.js` stays as it is.

## Data commit

Copy the approved seeds verbatim to `ops/registry/snapshots/2026-11-07/`:

- `nodes.snapshot.json`
- `cloud-agents.snapshot.json`
- `events.seed.jsonl`
- `SHA256SUMS`

Run `node ops/registry/import.js` once. Commit only the generated projection, log, gated export, and `ops/registry/README.md` (the procedure that must survive a code revert).

Do not commit a second generated body if a second run changes bytes. A second run must be a no-op.

## Tests

`cd hosted/server && BOARD_BACKEND=file npm test`

The two deploy-guard failures that compare `HEAD` to `origin/master` on a feature branch are pre-existing and are not fixed here.

## Not in this change

New paid services, model calls, polling, schedules, machine actions, retirement controls, finance figures, gate redesign, and the hygiene items excluded by the approval.
