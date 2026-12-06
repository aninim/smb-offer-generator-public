# QC round 6 should-fixes — ks-board-demo

You are the Cursor agent CLI (`agent -p --trust --model auto --force`). Stay on cursor auto. Do all work yourself. If you cannot complete a step, STOP and report. Do not edit rules.py. Do not use Fable.

rules.py model check already allowed:
`{"verdict":"allow","rule_ids":[],"reasons":[],"warnings":[],"urgent":false}`
(`--bot builder --action model --model cursor-auto --runtime cursor`). You may rerun it.

Hard constraints:
- Repo: `/workspace/kudosurf/board-demo/aninim-projects`, folder `ks-board-demo/`.
- Start from current master `9de9d6c92d656eaaaa67fc93b41078e18c191e77` (QC6 passed here). Master only: no branches, no PRs, no force-push.
- Smallest diffs. Add a test per fix. Do not delete the 4 fixture tickets in Firestore (`c1`–`c4` docs must stay).
- Project `ks-board-demo` ONLY. Never touch `[host redacted]*`. No billing. No hosting deploy unless you must (you should not need one for this).
- Never print secrets. Do not `cat` env/SA files. Do not `curl -v` with Authorization.
- Env: `/workspace/kudosurf/secrets/chatwoot-cloud.env`
- SA: `/workspace/kudosurf/board-demo/aninim-projects/ks-board-demo/secrets/ks-board-demo-poller-serviceAccount.json`
- Before commit: `python3 /workspace/ops/rules/rules.py check --bot builder --action commit --repo aninim/Projects --via direct --file <msg-file>` and obey the verdict. Credential helper if needed: `git config --local credential.https://github.com.helper '!/usr/local/bin/gh auth git-credential'`. Push: `env -u GITHUB_TOKEN -u GH_TOKEN git push origin master` (never `--force`).
- Root `npm test` with `JAVA_HOME=/tmp/jdk17/jdk-17.0.13+11-jre` or `$HOME/.local/jre`. If tests fail, STOP, do not commit or restart the poller. Report the single `npm test` total.

## Fixes (all three)

(1) **`server/lib/chatwoot-client.js` (~122): paging must use Chatwoot's `meta.all_count`** (or keep fetching until a page returns fewer than the page size), **not only `meta.total_pages`**. Chatwoot Cloud often omits or mis-sets `total_pages`. Tests: (a) when `total_pages` is missing/wrong but `all_count` says there are more, fetch the next page(s); (b) when a page returns fewer than the page size, stop even if meta looks incomplete; (c) existing two-page test still passes.

(2) **`server/lib/chatwoot-poller.js` (~137): back off on 5xx the same way as on 429.** Treat 500–599 like 429 (Retry-After if present, otherwise exponential backoff). Do not crash the interval loop. Tests: a 503 (and ideally 500) triggers backoff similar to 429; 429 still works.

(3) **`server/lib/chatwoot-ingest.js` (~262): never let a live conversation touch an `origin=seed` doc.** Today a live conversation whose Chatwoot id matches a fixture conv id (`51001`–`51004`) merges onto a `cN` doc and flips `origin`. Fix both:
   - Key the lookup so live upserts do not match `origin=seed` documents (lookup by origin, or only consider non-seed docs when origin is live).
   - **Also** move the fixture conv ids to an impossible range (e.g. negative numbers or a `fixture-` prefix) in the seed fixtures, ingest defaults, and tests, so they cannot collide with real Chatwoot ids.
   - **Update the seeded docs in Firestore `ks-board-demo`** to match: **do not delete** `c1`–`c4`; only replace their conv-id field (e.g. `cw_conversation_id`) with the new impossible ids. Leave other fixture fields, `origin=seed`, and doc ids `c1`–`c4` intact. Pin the Admin SDK to `ks-board-demo` only (refuse any other project, including `[host redacted]*`).
   - Tests: upserting a live conversation with conv id 51001 (or whatever the old fixture ids were) must **not** modify a seed doc `c1`; it must create/update a separate live `cw-…` ticket. Seed fixtures use the new impossible ids. Live lookup ignores seed origin.

## After tests pass and the commit is pushed

1. **Gracefully restart** the poller via `./scripts/run-poller-live.sh` (single instance). Current process if still up: node `2440372` / parent `2440371` (`sh -c node scripts/poller.js`), lock pid likely `2440251`. SIGTERM the existing poller tree only (do not kill unrelated node/firebase MCP). Wait until it exits and the lock is clear, then start the script. Confirm a single instance, lock+log still 0600 under `ks-board-demo/secrets/`, and a second start is refused. Clean ticks in the log (no secrets).

2. **Confirm Firestore** on `ks-board-demo` only: `c1`–`c4` still exist, `origin=seed`, conv-id fields updated to the new impossible range, no clobber, no bare numeric ids `1`–`4`. Report live ticket count **by channel** (`origin=live`) and the fixture count. Do not dump message bodies.

## Report

- CLI / model used
- Commit SHA
- Single `npm test` total (pass count)
- Poller pid, lock/log paths + perms, single-instance check
- Fixture check (`c1`–`c4` intact, new conv ids, origin still seed)
- Current live ticket count by channel
- No secrets
