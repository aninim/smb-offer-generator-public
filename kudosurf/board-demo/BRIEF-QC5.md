# QC round 5 fixes — ks-board-demo

You are the Cursor agent CLI (`agent -p --trust --model auto --force`). Stay on cursor auto. Do all work yourself. If you cannot complete a step, STOP and report. Do not edit rules.py. Do not use Fable.

rules.py model check already allowed:
`{"verdict":"allow","rule_ids":[],"reasons":[],"warnings":[],"urgent":false}`
(`--bot builder --action model --model cursor-auto --runtime cursor`). You may rerun it.

Hard constraints:
- Repo: `/workspace/kudosurf/board-demo/aninim-projects`, folder `ks-board-demo/`.
- Start from current **master** `c3b3478e92ee0e042f3195f7a9a9673e5644d229` (theme + WhatsApp map already landed after QC's `cc31741`; do **not** revert those). Master only: no branches, no PRs, no force-push.
- Smallest diffs. **Add a test per fix.** Do not delete the 4 fixture tickets in Firestore (`c1`–`c4`).
- Project `ks-board-demo` ONLY. Never touch `[host redacted]*`. No billing.
- Never print secrets. Do not `cat` env/SA files. Do not `curl -v` with Authorization.
- Env: `/workspace/kudosurf/secrets/chatwoot-cloud.env`
- SA: `/workspace/kudosurf/board-demo/aninim-projects/ks-board-demo/secrets/ks-board-demo-poller-serviceAccount.json`
- Users env (only if needed for signed-in verify, never print): `/workspace/kudosurf/secrets/ks-board-demo-users.env`
- Before each commit: `python3 /workspace/ops/rules/rules.py check --bot builder --action commit --repo aninim/Projects --via direct --file <msg-file>` and obey the verdict. Credential helper if needed: `git config --local credential.https://github.com.helper '!/usr/local/bin/gh auth git-credential'`. Push: `env -u GITHUB_TOKEN -u GH_TOKEN git push origin master` (never `--force`).
- Root `npm test` with `JAVA_HOME=/tmp/jdk17/jdk-17.0.13+11-jre` or `$HOME/.local/jre`. If tests fail, STOP, do not commit/restart/deploy. Report the single `npm test` total.

You may use one or two focused master commits, but all must-fix and should-fix items below must land.

## MUST-FIX (live now)

1. **`server/lib/firestore-board-store.js:50` — collision-proof ids.**
   `Number(doc.id)` ignores `c1`, `c2`, … so every restart starts `nextId` at 1 and the next new conversation `set()`s over an existing ticket.
   - Make ids collision-proof: key **live** tickets by the Chatwoot conversation id, e.g. `cw-<inboxId>-<convId>` (stable, unique).
   - Or a transactional counter that parses prefixed ids — prefer the Chatwoot-keyed id (simpler, no overwrite risk).
   - **Never overwrite a doc you didn't create for that conversation.** If a doc id already exists and its `cw_conversation_id` / inbox does not match, refuse / write a new unique id; do not clobber `c1`–`c4`.
   - Seed fixtures keep their existing `c1`–`c4` ids (seed path must not start minting `1`, `2`, … or `cw-…` over fixtures).
   - Tests: restart/nextId must not propose `1` when `c1` exists; upserting a live conversation must not overwrite `c1`; two conversations get distinct `cw-…` ids; upsert of the same Chatwoot conversation is idempotent on the same id.

2. **`server/lib/chatwoot-poller.js:100` — overlapping ticks + `run-poller-live.sh` pid lock.**
   - In-flight lock: if a tick is still running, skip (or queue-skip) the next interval.
   - AbortController request timeout on Chatwoot fetches (choose a sensible timeout, e.g. 15–20s; document it).
   - Pid lock file in `scripts/run-poller-live.sh` (around the nohup start, previously line 59): refuse a second instance if the lock pid is alive. Stale lock (dead pid) may be replaced. Write the lock with mode 0600. Put the lock next to the new log location (not world-writable `/tmp` if you can avoid it).
   - Tests for the in-flight skip and (if practical) the lock-file refusal / stale-lock replace. Shell lock can be tested by sourcing/running a dry path or a small extracted helper; keep it small.

## SHOULD-FIX (all of them)

(1) `ingest.js` (~194): dedupe messages by Chatwoot message id. Test: duplicate message ids in one payload → one stored message.

(2) `chatwoot-client.js` (~52): page through conversations (don't only fetch the first page). Test with a fake fetch that returns two pages.

(3) poller (~94): handle HTTP 429 Retry-After and exponential backoff. Test: 429 with Retry-After delays; backoff increases; no crash.

(4) `chatwoot-client.js` (~20): hard-pin account **197369** and base **`https://app.chatwoot.com`**. Refuse any other `CHATWOOT_ACCOUNT_ID` / `CHATWOOT_BASE_URL` (including trailing-slash variants you should normalize, or refuse if not exactly the pin — pick one and test both the pin and a refusal). Re-pin in `run-poller-live.sh` (around line 35) after sourcing the env file (override whatever the env says if it differs, or refuse — **refuse is safer**: if env has a different account/base, die without starting). Also **unset `CLOUDSDK_CORE_PROJECT`** in the start script (so ambient gcloud default cannot leak). Tests for pin + refusal.

(5) `run-poller-live.sh` (~29): refuse to start if the env file or SA JSON is not mode **0600**. Create the log with `umask 077`. **Move the log out of `/tmp`** to `ks-board-demo/secrets/` (gitignored) or `~/.local/state/ks-board-demo/` with mode **0600**. Prefer `ks-board-demo/secrets/poller.log` or `~/.local/state/ks-board-demo/poller.log`. Update any README mention of `/tmp/ks-board-demo-poller.log`. Test the mode check if you can do it without printing file contents.

(6) `.gitignore`: cover `chatwoot-cloud.env` and `secrets/chatwoot-cloud.env`. Test: isolation or a git check-ignore test (no secret values).

(7) `ingest.js` (~121): if there's no subject, title from the first message snippet or the contact, **never** the `Channel::*` string. Test: missing subject does not become `Channel::Email` / `Channel::Whatsapp` etc.

(8) poller.js (~42): on SIGINT/SIGTERM, **await the in-flight tick** before exit. Test: if a tick is running, shutdown waits for it.

(9) `firestore-board-store.js` (~20): remove the `FIREBASE_PROJECT` fallback. Use the pin helper only (`resolvePinnedDemoProject` / literal `ks-board-demo` after the pin check). Tests already exist for the pin module; add/adjust a store test if the store no longer reads `FIREBASE_PROJECT` itself.

(10) Update `chatwoot-config.js` comment and README with the **real** ids: website `156872`, messenger `156878`, instagram `156880`, email `156949`, whatsapp `156950`. Add tests asserting each mapping.

(11) `seed-fixtures.js` (~56): log `err.message` / `err.code` only (no full error objects that might include credentials). Test if practical (spy on console).

(12) `public/js/board.js` (~21) / UI: **enable the website tile** (inbox `156872` maps to `website`). Site chat should no longer look fully disabled/deferred if the tile is enabled — keep it honest: it is a real inbox now. Don't invent tickets. Test or isolation assert the tile is enabled.

## After the code is committed and tests pass

1. **Stop** the current poller **gracefully** (pid `2415723`, parent `2415722` `sh -c node scripts/poller.js`). SIGTERM the tree only; do not kill unrelated node/firebase MCP. Wait until it exits. Confirm no poller remains.

2. **Confirm Firestore** on `ks-board-demo` only (poller SA / Admin SDK; refuse any other project): still **exactly the 4 fixtures `c1`–`c4`**, no clobbering (no docs `1`/`2`/`3`/`4` overwriting them; fixture `origin` still `seed`). Report ids + origin + channel. Do not dump message bodies.

3. **Start** the fixed poller via `./scripts/run-poller-live.sh` from `ks-board-demo/`. Verify:
   - a single instance
   - the pid lock refuses a second start
   - log path is not `/tmp`, and log (and lock) perms are 0600
   - clean ticks in the log (no secrets). If a second start is refused, that is success for the lock test; leave only one process running.

4. **Redeploy hosting only if `board.js` (or other public/ hosting files) changed.** Use `DEMO_DEPLOY_DRY_RUN=0 ./scripts/demo-deploy.sh` from `ks-board-demo/`, env pinned to `ks-board-demo`. If ambient `CLOUDSDK_CORE_PROJECT` is `[host redacted]`, do not change global gcloud config; unset it or set it to `ks-board-demo` for the script only. Deploy only `hosting:demo` + `firestore:rules` to `ks-board-demo`. If board.js did not change, skip deploy and say so. After a deploy (or if you skipped it but the theme is already live), verify `https://ks-board-demo.web.app` returns **200** and the signed-in view loads (sign in as `[email redacted]` via REST or headless; never print the password). Cards should load (the 4 fixtures). No need for new themed screenshots unless you already take them; a 200 + signed-in card count is enough.

## Report

- CLI / model used
- Fix SHA(s) and a one-line each
- Single `npm test` total (pass count)
- Poller pid, lock path, log path + perms, single-instance check
- Fixture check (c1–c4 still present, no clobber)
- Deploy result or “skipped, board.js unchanged”
- Site 200 + signed-in load
- No secrets
