# Prepare ks-board-demo poller for live Chatwoot Cloud intakes

You are the Cursor agent CLI (`agent -p --trust --model auto --force`). Stay on cursor auto. Do not use Fable (rules.py blocks it even though Oren allowed it as a perk). Do all coding yourself. If you cannot complete a step, STOP and report.

The rules.py model check for this task already returned allow:
`{"verdict":"allow","rule_ids":[],"reasons":[],"warnings":[],"urgent":false}`
with `--bot builder --action model --model cursor-auto --runtime cursor`. You may rerun it; do not edit rules.py.

Hard constraints:
- Work only in `/workspace/kudosurf/board-demo/aninim-projects` under `ks-board-demo/`.
- Current master SHA is `81cca3ee2ec89399e6cf14e4e288f6fc82a6e03d` (or later if already ahead). Master only: no branches, no PRs, no force-push.
- Never touch `[host redacted]*`. No billing changes. No Firebase deploy unless a tiny code fix requires none (do not deploy).
- Never print, log, or write secrets (Chatwoot token, passwords, service-account private keys, ID tokens). Do not `cat` env or SA files. If you must confirm `chatwoot-cloud.env` has the expected keys, print only the *names* of variables present, never values.
- Do not run the live poller. Do not start nohup. Prepare the script only.
- Do not delete or unseed the 4 demo fixture tickets.

Context:
- Live board: project `ks-board-demo`, https://ks-board-demo.web.app
- Chatwoot Cloud account 197369. A browser agent is saving (or has saved) `/workspace/kudosurf/secrets/chatwoot-cloud.env` with `CHATWOOT_API_TOKEN`, `CHATWOOT_ACCOUNT_ID`, `CHATWOOT_BASE_URL`. File may already exist (chmod 600). Treat it as secret.
- Poller SA key (gitignored): `/workspace/kudosurf/board-demo/aninim-projects/ks-board-demo/secrets/ks-board-demo-poller-serviceAccount.json`
- User passwords file is unrelated; do not use it for this task.
- Channels needed: Messenger, Instagram, WhatsApp, email. Confirm the poller maps Chatwoot types `Channel::FacebookPage` (Messenger), `Channel::Instagram`, `Channel::Whatsapp`, `Channel::Email`.
- Messenger inbox id previously documented as 156878; verify from code/config, do not invent other inbox ids if they are not in the repo or safe non-secret docs.

## 1. Report what the poller needs to run live

Inspect `server/scripts/poller.js`, `server/lib/chatwoot-poller.js`, ingest/mapper, inbox-id mapping, pin-demo-project, and README/tests.

Report exactly:
- Required env var names (Chatwoot + Firebase/SA + any optional ones) and which are fail-closed if unset
- Inbox-id → channel mapping: where it lives, the current map, whether Channel::FacebookPage / Channel::Instagram / Channel::Whatsapp / Channel::Email are all handled (and how inbox_id vs channel_type is used)
- Poll interval (default and override env)
- How to run it as a long-lived background process on Oren's computer, pinned to `ks-board-demo`, using the SA key from `secrets/`. Include the working directory, env files to source, nohup/log path, and how to confirm it is up — as documentation in your report (the start script in step 3 is the concrete form).

## 2. Smallest fixes so it can run live

If anything would block a live run (missing channel types, wrong env names, pin/SA path issues, crash on Cloud payloads, interval not honored, logging secrets, etc.), make the smallest diff that fixes it. Add/adjust tests. Run root `npm test` (Java for rules tests: try `JAVA_HOME=/tmp/jdk17/jdk-17.0.13+11-jre` or `$HOME/.local/jre`). If tests fail, STOP and do not commit.

If no code change is needed, say so and do not make a cosmetic commit.

If you change code, commit and push to master:
- Write a clear commit message (no secrets) to a file
- `python3 /workspace/ops/rules/rules.py check --bot builder --action commit --repo aninim/Projects --via direct --file <msg-file>` and obey the verdict
- Local git credential helper if needed: `git config --local credential.https://github.com.helper '!/usr/local/bin/gh auth git-credential'`
- `env -u GITHUB_TOKEN -u GH_TOKEN git push origin master` (never `--force`)
- Report the SHA and what changed

## 3. Prepare, do not run, a start script

Add e.g. `ks-board-demo/scripts/run-poller-live.sh` (executable) that:
- Sources `/workspace/kudosurf/secrets/chatwoot-cloud.env` and uses the poller SA via `GOOGLE_APPLICATION_CREDENTIALS` (path to the gitignored SA under `ks-board-demo/secrets/`). You may also source or set only the non-secret pin (`ks-board-demo`). Do not source the users password file.
- Does not `echo` or `set -x` secret values; `set -a` is ok if you then source and never print the environment
- Refuses to start if required vars/files are missing (name the missing var, not its value) or if the pin would not be `ks-board-demo`
- Runs the poller with `nohup` in the background and a log file (e.g. under `/tmp` or `ks-board-demo/logs/` if gitignored). The log must never contain tokens, passwords, or private keys (sanitize or rely on the poller not logging them — if the poller might log env/headers, fix that)
- Prints only the pid, log path, and project id

Do not execute this script. Do not start the poller.

Commit the script in the same commit as fixes, or a focused follow-up commit if you prefer small commits (still master only, rules.py commit check first).

## 4. Fixture vs live tickets in the UI

Do not remove the 4 demo fixture tickets. Inspect the ticket schema, seed origin (`origin` / `demo_tag` / similar), and the board UI. Report whether the live board can tell a live Chatwoot ticket apart from a fixture (source/channel badge, demo tag, etc.). If it cannot, do **not** implement a large UI change unless a very small, tested badge/tag already has a hook and a tiny visible distinction is clearly needed and easy. Prefer reporting the gap over scope creep. Channel chips themselves are not enough if both live and fixture tickets use the same channels.

## 5. Report

Return a concise report with:
- Cursor agent CLI / model used
- Findings from (1): env vars, mapping, interval, how to run in background
- Whether Channel::FacebookPage, Channel::Instagram, Channel::Whatsapp, Channel::Email are mapped, and any gap
- Commit SHA(s) and what changed (or “no code change needed”)
- Start script path and what it does (not run)
- Whether the UI can distinguish live vs fixture tickets
- What you need from the parent/Oren to go live (e.g. confirmation the Chatwoot env file is complete, approval to start the poller, test-message plan)
- No secrets
