# Continue go-live (do not start over)

You are the Cursor agent CLI (`agent -p --trust --model auto --force`). Stay on cursor auto. Do all remaining work yourself. If you cannot complete a step, STOP and report. Do not edit rules.py. Do not use Fable.

rules.py model check allowed with `--bot builder --action model --model cursor-auto --runtime cursor`.

Hard constraints (same as before):
- Repo: `/workspace/kudosurf/board-demo/aninim-projects`, folder `ks-board-demo/`. Master only, no force-push, no branches/PRs.
- `ks-board-demo` ONLY. Never touch `[host redacted]*`. No billing. No hosting/rules deploy.
- Never print secrets (Chatwoot token, passwords, SA keys, ID tokens). Do not `cat` env/SA files. Do not `curl -v` with Authorization.
- Env: `/workspace/kudosurf/secrets/chatwoot-cloud.env`
- SA: `/workspace/kudosurf/board-demo/aninim-projects/ks-board-demo/secrets/ks-board-demo-poller-serviceAccount.json`
- Do not delete the 4 fixture tickets.

## Already done (do not redo / do not revert)

The previous CLI run was interrupted mid go-live. It already:
- Validated the token and committed **`a7519225b1fa3a712b11dc93ff4b43de1eb56649`** (`Set live Chatwoot inbox ids for Instagram and Website`) on master, pushed. Current map: Messenger `156878`, Instagram `156880`, Website `156872`. Email/WhatsApp still placeholders.
- Started `./scripts/run-poller-live.sh`. The log at `/tmp/ks-board-demo-poller.log` shows a clean start (`interval 30000ms, account 197369`, `project=ks-board-demo`) but the process is **no longer running** (killed when the CLI was interrupted). It did not finish two poll cycles.

## New information from Oren

The Chatwoot email inbox now exists: **'KS Email (test)', id 156949, Channel::Email**. Map it. WhatsApp is still being created; leave the placeholder and rely on `Channel::Whatsapp` fallback unless a fresh inbox list already shows a WhatsApp inbox (then map that real id too).

## Remaining work

1. **Re-GET inboxes** for account 197369 (read-only; same as before). Print only `name`, `id`, `channel_type`. Confirm 156872 / 156878 / 156880 / 156949 and include WhatsApp if it now appears. If the call fails, STOP and report status only.

2. **Update `server/lib/chatwoot-config.js`**: set `"156949": "email"` (replace `__email_inbox_id__`). Keep existing messenger/instagram/website ids. Set WhatsApp only if present. Keep `Channel::*` fallback and fixture test ids 9001–9003. Smallest diff.

3. **`npm test`** (JAVA_HOME `/tmp/jdk17/jdk-17.0.13+11-jre` or `$HOME/.local/jre`). If fail, STOP, no commit.

4. **Commit + push** to master: rules.py `check --bot builder --action commit --repo aninim/Projects --via direct --file <msg-file>` first; obey verdict. Credential helper `git config --local credential.https://github.com.helper '!/usr/local/bin/gh auth git-credential'` if needed. `env -u GITHUB_TOKEN -u GH_TOKEN git push origin master` (never `--force`).

5. **Start the poller** with `./scripts/run-poller-live.sh` from `ks-board-demo/`. If a stale pid is somehow still up, do not start a second one — reuse it. Confirm the pid is alive. Tail the log for **two poll cycles** (~70s at 30s interval, include the first tick). Redact secrets if any appear; if a token leaked into the log, say so without pasting it.

6. **Firestore counts** on `ks-board-demo` only (poller SA / Admin SDK; refuse other projects): live tickets (`origin: "live"`) by `channel`, plus remaining fixture (`origin: "seed"`) count. Say whether earlier Messenger/IG (or email) conversations showed up as live. Do not dump full message bodies.

## Report

- CLI / model used
- Inbox list (name, id, channel_type only)
- Ids now in chatwoot-config.js
- Commit SHA(s): existing `a751922` plus the new email-id commit
- Poller pid, log path, alive?, secret-free two-cycle summary
- Live ticket counts by channel, fixture count
- WhatsApp still missing or not
- No secrets
