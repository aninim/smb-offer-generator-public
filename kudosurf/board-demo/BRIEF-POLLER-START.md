# Go live: validate Chatwoot token, set inbox ids, start poller

You are the Cursor agent CLI (`agent -p --trust --model auto --force`). Stay on cursor auto. Do all work yourself. If you cannot complete a step, STOP and report.

rules.py model check already allowed:
`{"verdict":"allow","rule_ids":[],"reasons":[],"warnings":[],"urgent":false}`
(`--bot builder --action model --model cursor-auto --runtime cursor`). You may rerun it. Do not edit rules.py. Do not use Fable.

Hard constraints:
- Repo: `/workspace/kudosurf/board-demo/aninim-projects`, folder `ks-board-demo/`. Start from current master (`493e86c2d4d4abe0475931e1b7c56446d118d73e` or later master). Master only: no branches, no PRs, no force-push.
- Project `ks-board-demo` ONLY. Never touch `[host redacted]*`. No billing changes. No Firebase hosting/rules deploy in this task.
- Never print, log, or write secrets: Chatwoot token, cloud password, service-account private keys, ID tokens. Do not `cat` env or SA files. Do not `curl -v` with Authorization. Redact tokens if a tool would show them.
- Chatwoot env (source, never print): `/workspace/kudosurf/secrets/chatwoot-cloud.env`
- Poller SA (gitignored): `/workspace/kudosurf/board-demo/aninim-projects/ks-board-demo/secrets/ks-board-demo-poller-serviceAccount.json`
- Do not delete the 4 fixture tickets (`origin: "seed"`).

Oren approved going live (t104u, “do all”).

## 1. Validate the token (read-only)

Source the Chatwoot env without echoing values. GET the inboxes for account 197369 from Chatwoot Cloud (use `CHATWOOT_BASE_URL` and `CHATWOOT_ACCOUNT_ID` from the env if set, otherwise `https://app.chatwoot.com` and `197369`). Use the documented Chatwoot API (typically `GET /api/v1/accounts/{account_id}/inboxes` with `api_access_token` header).

Print **only** inbox `name`, `id`, and `channel_type` (and maybe `phone_number` masked if useful — no tokens, no access tokens from the payload). If the HTTP call fails, STOP and report the status/code (not the token).

Known ids to expect if present:
- Website 156872
- Messenger 156878
- Instagram 156880
WhatsApp and email inboxes may still be getting created; include them if they already appear.

## 2. Set real ids, test, commit

Update `ks-board-demo/server/lib/chatwoot-config.js`:
- Instagram: `156880`
- Messenger already `156878` (keep)
- Website: `156872` if that inbox exists
- WhatsApp and email: set the real ids if they appeared in step 1; if they do not exist yet, leave placeholders and say so
- Keep the `Channel::*` fallback
- Do not invent ids

Run root `npm test` (Java for rules tests: `JAVA_HOME=/tmp/jdk17/jdk-17.0.13+11-jre` or `$HOME/.local/jre`). If tests fail, STOP and do not commit.

If tests pass, commit and push to master:
- Commit message file, no secrets
- `python3 /workspace/ops/rules/rules.py check --bot builder --action commit --repo aninim/Projects --via direct --file <msg-file>` and obey the verdict
- Credential helper if needed: `git config --local credential.https://github.com.helper '!/usr/local/bin/gh auth git-credential'`
- `env -u GITHUB_TOKEN -u GH_TOKEN git push origin master` (never `--force`)

## 3. Start the poller on the box

From `ks-board-demo/` run `./scripts/run-poller-live.sh` (do not change its secret-handling). Confirm the printed pid is alive (`ps`). Tail the log (`/tmp/ks-board-demo-poller.log` unless the script printed another path) for **two poll cycles** (default interval 30s, so wait at least ~70s and include the first tick). Redact any secret if it accidentally appears; if the log contains a token, stop posting it and say that a leak occurred (do not paste the token).

Confirm the process stayed up and that ticks succeeded (or report errors without secrets).

Existing Chatwoot conversations (e.g. earlier Messenger/IG test chats) should be upserted as `origin: "live"`. Do not remove fixture tickets.

## 4. Live ticket counts from Firestore (ks-board-demo only)

Using the poller SA (Admin SDK or Firestore REST with a SA access token — pin to `ks-board-demo`, refuse any other project), read the tickets collection and report:
- Count of tickets with `origin: "live"`, broken down by `channel`
- Count of remaining fixture tickets (`origin: "seed"`)
- Whether earlier Messenger/IG (or other) conversations showed up as live

Do not print full ticket documents if they contain message PII you can avoid; names/channels/ids/origin are enough.

## 5. Report

Concise report with:
- Cursor agent CLI / model used
- Inbox list: name, id, channel_type only
- Which ids were written into chatwoot-config.js
- Commit SHA
- Poller pid, log path, whether it stayed alive, and a secret-free summary of two poll cycles
- Live ticket counts by channel from Firestore, plus fixture count
- Anything still missing (e.g. WhatsApp/email inboxes not created yet)
- No secrets
