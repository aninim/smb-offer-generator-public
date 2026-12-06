# QC10: deploy eb47d1f (sending OFF), then two should-fixes, no second deploy

You are the Cursor agent CLI (`agent -p --trust --model auto --force`). Stay on cursor auto. Do all work yourself. If you cannot complete a step, STOP and report. Do not edit rules.py. Do not use Fable.

rules.py model check already allowed:
`{"verdict":"allow","rule_ids":[],"reasons":[],"warnings":[],"urgent":false}`
(`--bot builder --action model --model cursor-auto --runtime cursor`). You may rerun it.

Hard constraints:
- Repo: `/workspace/kudosurf/board-demo/aninim-projects`, folder `ks-board-demo/`.
- Master only: no branches, no PRs, no force-push.
- Project/site `ks-board-demo` ONLY. Never touch `[host redacted]*`. No billing.
- **Do not click Send. Do not create live replies docs. Do not POST outgoing Chatwoot messages.** Do not set `KS_REPLY_SEND=1` or `KS_REPLY_SEND_OPERATOR=1`. Do not pass `--enable-send`. Sending stays OFF.
- Never print secrets. Do not `cat` env/SA files. Do not `curl -v` with Authorization.
- Env: `/workspace/kudosurf/secrets/chatwoot-cloud.env`
- SA: `/workspace/kudosurf/board-demo/aninim-projects/ks-board-demo/secrets/ks-board-demo-poller-serviceAccount.json`
- Users env (signed-in verify, never print): `/workspace/kudosurf/secrets/ks-board-demo-users.env`
- Before commit (part 2 only): `python3 /workspace/ops/rules/rules.py check --bot builder --action commit --repo aninim/Projects --via direct --file <msg-file>` and obey the verdict. Credential helper if needed: `git config --local credential.https://github.com.helper '!/usr/local/bin/gh auth git-credential'`. Push: `env -u GITHUB_TOKEN -u GH_TOKEN git push origin master` (never `--force`).
- There is no `rules.py --action deploy`; do not invent one. Use `demo-deploy.sh` guards. If ambient `CLOUDSDK_CORE_PROJECT` is `[host redacted]`, do not change global gcloud config; pin/unset env for the script only.

Current HEAD is already `eb47d1f3d45831eab8f7203dd79f444b1aad10b2` and the tree is clean. Current poller: lock `2553718`, worker `2553748` (should already be on eb47d1f with sending off). Leave it running through the deploy if it stays on eb47d1f with sending off; restart it after the fix commit.

## Part 1 — Deploy exactly eb47d1f, then verify (sending OFF)

1. Confirm a **clean checkout of exactly `eb47d1f`**: `git status` clean, `HEAD` is `eb47d1f3d45831eab8f7203dd79f444b1aad10b2`. If anything is dirty, stop and report; do not deploy a dirty tree. Do not commit part-2 work before this deploy.
2. From `ks-board-demo/`:
   ```
   DEMO_DEPLOY_DRY_RUN=0 ./scripts/demo-deploy.sh
   ```
   Deploy only `hosting:demo` + `firestore:rules` to project `ks-board-demo`. If the script would touch another project, STOP.
3. Verify live at https://ks-board-demo.web.app (HTTP 200):
   - Sign in as `[email redacted]` (password from the users env file; never print it). **Do not click Send.**
   - A **LIVE** card’s detail shows a suggested reply **with line breaks** (sign-off on its own line) and an **enabled** Send button.
   - A **DEMO** card’s Send is **disabled**.
   - Signed-out gate still works (login form, no ticket data).
4. **Overwrite** `/workspace/kudosurf/board-demo/proof/reply-ui.png` — a live card open with its suggested reply visible, including line breaks if possible (no password in frame).
5. Confirm the poller is on **eb47d1f or later**, sending disabled, `replies=0`. Live Firestore `replies` count must stay 0. `KS_REPLY_SEND` / `KS_REPLY_SEND_OPERATOR` must remain unset in the poller env. Log should still show the startup line `reply sending disabled (set KS_REPLY_SEND=1 to enable)` (once per start, not each tick).

## Part 2 — QC should-fixes, commit to master, NO deploy, sending stays off

Only after Part 1 is done, fix these on master (smallest diffs, a test per item):

(1) **`firestore.rules` (~45):** treat U+00A0 and other Unicode spaces as whitespace, matching the client. A text that is only NBSP / Unicode spaces, or padded with them, must be denied; a normal trimmed template with internal newlines still allowed. Add a **rules test**. Keep client and rules consistent.

(2) **`run-poller-live.sh`:** source the env file in a **subshell that only exports the Chatwoot/Firebase vars the poller needs** (or a readonly capture made before sourcing), so **no file line can enable sending**. After this, even if the env file contains `KS_REPLY_SEND=1` and/or `KS_REPLY_SEND_OPERATOR=1`, default start stays off. Enable only from an explicit caller flag / captured operator value as already documented. Add a **script test**: an env file containing both lines → sending stays off.

Run full `npm test` (`JAVA_HOME=/tmp/jdk17/jdk-17.0.13+11-jre` or `$HOME/.local/jre`). If fail, STOP, do not commit, leave the poller on eb47d1f with sending off.

If tests pass, commit + push (one focused commit). **Do not deploy the fix.**

Then gracefully restart the poller via `./scripts/run-poller-live.sh` on the **new** commit, sending off (no flags, no operator env). SIGTERM the old tree only; do not kill unrelated node/firebase MCP. If a worker hangs after SIGTERM waiting on an in-flight tick, you may SIGKILL that orphan only after a short wait, then ensure a single instance. Lock+log 0600. Confirm:
- Startup log line once: `reply sending disabled (set KS_REPLY_SEND=1 to enable)`
- Ticks do not repeat that line; `replies=0`
- Send env vars unset in the process env
- Live Firestore `replies` count stays 0

## Report

- CLI / model used
- Deploy result (project, site, URL, SHA `eb47d1f`)
- Verification: 200, LIVE suggested reply with line breaks + enabled Send, DEMO Send disabled, signed-out OK; did not click Send
- Screenshot path
- Fix SHA and one-line summary
- `npm test` total
- Poller commit SHA, pid, and the exact startup log line proving sending is off
- No secrets
