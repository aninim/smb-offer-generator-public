# Ignore Chatwoot activity/system messages in title, snippet, and thread

You are the Cursor agent CLI (`agent -p --trust --model auto --force`). Stay on cursor auto. Do all work yourself. If you cannot complete a step, STOP and report. Do not edit rules.py. Do not use Fable.

rules.py model check already allowed:
`{"verdict":"allow","rule_ids":[],"reasons":[],"warnings":[],"urgent":false}`
(`--bot builder --action model --model cursor-auto --runtime cursor`). You may rerun it.

Hard constraints:
- Repo: `/workspace/kudosurf/board-demo/aninim-projects`, folder `ks-board-demo/`. Start from master `705822c35ff87a35d154c6a7d6814c65d3d627b1`.
- Master only: no branches, no PRs, no force-push.
- Smallest diff. Add a test. Project `ks-board-demo` ONLY. Never touch `[host redacted]*`. No billing. No hosting deploy needed unless a public JS change is required (this should be ingest/poller only).
- Never print secrets. Do not `cat` env/SA files. Do not `curl -v` with Authorization.
- Env: `/workspace/kudosurf/secrets/chatwoot-cloud.env`
- SA: `/workspace/kudosurf/board-demo/aninim-projects/ks-board-demo/secrets/ks-board-demo-poller-serviceAccount.json`
- Users env (signed-in verify only, never print): `/workspace/kudosurf/secrets/ks-board-demo-users.env`
- Before commit: `python3 /workspace/ops/rules/rules.py check --bot builder --action commit --repo aninim/Projects --via direct --file <msg-file>` and obey the verdict. Credential helper if needed: `git config --local credential.https://github.com.helper '!/usr/local/bin/gh auth git-credential'`. Push: `env -u GITHUB_TOKEN -u GH_TOKEN git push origin master` (never `--force`).
- Root `npm test` with `JAVA_HOME=/tmp/jdk17/jdk-17.0.13+11-jre` or `$HOME/.local/jre`. If tests fail, STOP, do not commit/restart.

## Bug

Live email card `cw-156949-2` currently shows:
`Board inquiry test 101 — Assigned to Oren by Default Policy`

"Assigned to Oren by Default Policy" is a Chatwoot **activity** message (`message_type` **2**), not customer text. Activity, template, and system messages must be **ignored** when building:
- the snippet
- the title
- the stored message list / thread

Use the **latest incoming customer message** (`message_type` **0**). Outgoing agent messages are type 1; do not use those for the customer snippet/title either. If there is an email subject, a title may still include the subject, but must not append activity/system text.

Typical Chatwoot types: `0` incoming, `1` outgoing, `2` activity; also filter `content_type` / `message_type` values that mean template or system if present (`activity`, `template`, `system`, or `private` notes if those appear). Smallest correct filter: drop `message_type === 2` and any message flagged as activity/template/system; prefer the latest `message_type === 0` for snippet/title fallback.

Add a regression test: a conversation with a real incoming message plus a later `message_type: 2` activity ("Assigned to Oren by Default Policy") must title/snippet from the incoming text (and/or subject), and the thread must not include the activity message.

## After tests pass, commit and push

Then **gracefully restart** the poller via `./scripts/run-poller-live.sh` (single instance). Current worker if still up: `2465797` / parent `2465796`, lock pid `2465664`. SIGTERM that tree only; do not kill unrelated node/firebase MCP. Wait for exit, start the script, confirm one instance, lock+log 0600 under `ks-board-demo/secrets/`.

**Re-derive the existing ticket** `cw-156949-2`: an update of that live doc is OK (do not delete it; do not touch fixtures `c1`–`c4`). The poller tick should upsert from Chatwoot and rewrite title/snippet/thread without activity text. If one tick is not enough, wait for a successful tick or trigger a single in-process upsert using the same pin/SA — prefer the restarted poller. Confirm in Firestore (`ks-board-demo` only): `cw-156949-2` origin=live, channel=email, title/snippet without "Assigned to Oren by Default Policy", still a sensible customer title; `cw-156950-1` still live whatsapp; fixtures intact. Do not dump full bodies.

## Verify + screenshot

https://ks-board-demo.web.app 200, sign in as `[email redacted]` (never print the password). Confirm the email LIVE card text is clean. **Overwrite** `/workspace/kudosurf/board-demo/proof/live-intake.png` with a fresh signed-in board screenshot (no password in frame).

## Report

- Commit SHA
- `npm test` total
- New card text for `cw-156949-2` (title / snippet as shown)
- Poller pid
- Screenshot path
- No secrets
