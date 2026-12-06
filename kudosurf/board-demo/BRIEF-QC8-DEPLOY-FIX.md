# QC8: deploy d482551 (sending OFF), then fix should-items, no second deploy

You are the Cursor agent CLI (`agent -p --trust --model auto --force`). Stay on cursor auto. Do all work yourself. If you cannot complete a step, STOP and report. Do not edit rules.py. Do not use Fable.

rules.py model check already allowed:
`{"verdict":"allow","rule_ids":[],"reasons":[],"warnings":[],"urgent":false}`
(`--bot builder --action model --model cursor-auto --runtime cursor`). You may rerun it.

Hard constraints:
- Repo: `/workspace/kudosurf/board-demo/aninim-projects`, folder `ks-board-demo/`.
- Master only: no branches, no PRs, no force-push.
- Project/site `ks-board-demo` ONLY. Never touch `[host redacted]*`. No billing.
- **Do not click Send. Do not create live replies docs. Do not POST outgoing Chatwoot messages. Do not set `KS_REPLY_SEND=1`.** Sending stays OFF.
- Never print secrets. Do not `cat` env/SA files. Do not `curl -v` with Authorization.
- Env: `/workspace/kudosurf/secrets/chatwoot-cloud.env`
- SA: `/workspace/kudosurf/board-demo/aninim-projects/ks-board-demo/secrets/ks-board-demo-poller-serviceAccount.json`
- Users env (signed-in verify, never print): `/workspace/kudosurf/secrets/ks-board-demo-users.env`
- Before commit (part 2 only): `python3 /workspace/ops/rules/rules.py check --bot builder --action commit --repo aninim/Projects --via direct --file <msg-file>` and obey the verdict. Credential helper if needed: `git config --local credential.https://github.com.helper '!/usr/local/bin/gh auth git-credential'`. Push: `env -u GITHUB_TOKEN -u GH_TOKEN git push origin master` (never `--force`).
- There is no `rules.py --action deploy`; do not invent one. Use `demo-deploy.sh` guards. If ambient `CLOUDSDK_CORE_PROJECT` is `[host redacted]`, do not change global gcloud config; pin/unset env for the script only.

Current HEAD is already `d482551314db229b27e357ce997ba9e82cbf7c6e` and the tree is clean. Current poller: lock `2513597`, worker `2513624`. Leave it running through the deploy if it stays on d482551 with sending off; you will restart it after the fix commit.

## Part 1 — Deploy exactly d482551, then verify (sending OFF)

1. Confirm a **clean checkout of exactly `d482551`**: `git status` clean, `HEAD` is `d482551314db229b27e357ce997ba9e82cbf7c6e`. If anything is dirty, stop and report; do not deploy a dirty tree. Do not commit part-2 work before this deploy.
2. From `ks-board-demo/`:
   ```
   DEMO_DEPLOY_DRY_RUN=0 ./scripts/demo-deploy.sh
   ```
   Deploy only `hosting:demo` + `firestore:rules` to project `ks-board-demo`. If the script would touch another project, STOP.
3. Verify live at https://ks-board-demo.web.app (HTTP 200):
   - Sign in as `[email redacted]` (password from the users env file; never print it). **Do not click Send.**
   - Open a **LIVE** card’s detail: it must show the suggested-reply textarea and an enabled Send button.
   - A **DEMO** card’s Send is disabled (tooltip is fine).
   - Signed-out gate still works (login form, no ticket data).
4. Save screenshot: `/workspace/kudosurf/board-demo/proof/reply-ui.png` — a **live card open** with its suggested reply visible (no password in frame).
5. Confirm the poller still logs sending disabled (`reply sending disabled (set KS_REPLY_SEND=1 to enable)`) and `replies=0`. Live Firestore `replies` count must stay 0. `KS_REPLY_SEND` must remain unset in the poller env.

## Part 2 — QC r8 fixes, commit to master, NO deploy, sending stays off

Only after Part 1 is done, fix these on master (smallest diffs, a test per item):

(a) `reply-outbox.js` (~156): the per-conversation cap must key on the **TICKET’s** `conversationId` (resolve the ticket **before** the cap check, or write the ticket ids first). Do not use client-supplied conversationId for the cap. Test: a queued reply with a forged/mismatched client conversationId is capped/rejected using the ticket’s id, not the forged one.

(b) `scripts/run-poller-live.sh`: after sourcing the env file with `set -a`, **`unset KS_REPLY_SEND`**. Sending enables only via an **explicit flag/operator env passed to the script** (e.g. `--enable-send` or `KS_REPLY_SEND_OPERATOR=1`), documented in the script comment/README. Default start (how we run it) must leave sending off even if the sourced env file contained `KS_REPLY_SEND=1`. **Do not pass the enable flag when you restart.** Test the unset/default-off behavior if you can without printing env secrets (a small helper or documented test script is fine).

(1) `board.js` (~405/414/425): Send stays disabled while the ticket has **any** blocking reply (queued/sending/unknown); the **click handler** also checks blocking status and must not write a reply if blocked. Test the check.

(2) `app.js` (~86): compute blocking from **ALL** replies per ticket, not just the newest (a older `unknown`/`queued` must still block if a newer `failed` exists). Test.

(3) `app.js` (~139) vs rules: make trimming consistent — either reject padded text in rules, or store trimmed text and validate the same way in client and rules. Test both sides of the chosen behavior.

(4) `reply-outbox.js` (~308): log the “sending disabled” line **once at startup**, not each tick. Test or a clear assertion that one startup log is emitted and ticks do not repeat it.

Run full `npm test` (`JAVA_HOME=/tmp/jdk17/jdk-17.0.13+11-jre` or `$HOME/.local/jre`). If fail, STOP, do not commit, and leave the poller on d482551 with sending off.

If tests pass, commit + push (one focused commit is fine). **Do not deploy the fix.**

Then gracefully restart the poller via `./scripts/run-poller-live.sh` on the **new** commit, sending off (no `--enable-send`, no `KS_REPLY_SEND`, no `KS_REPLY_SEND_OPERATOR`). SIGTERM the old tree only. Single instance, lock+log 0600. Confirm the log shows the disabled line **once at startup**, ticks with `replies=0`, and no per-tick disabled spam. Live `replies` count stays 0.

## Report

- CLI / model used
- Deploy result (project, site, URL, SHA `d482551`)
- Verification: 200, LIVE detail has suggested reply + Send, DEMO Send disabled, signed-out OK; did not click Send
- Screenshot path
- Fix SHA and one-line summary
- `npm test` total
- Poller commit SHA, pid, and the exact startup log line proving sending is off
- No secrets
