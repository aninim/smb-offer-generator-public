# QC round 9 fixes — ticket-authoritative ids, newline-safe rules, script env capture

You are the Cursor agent CLI (`agent -p --trust --model auto --force`). Stay on cursor auto. Do all work yourself. If you cannot complete a step, STOP and report. Do not edit rules.py. Do not use Fable.

rules.py model check already allowed:
`{"verdict":"allow","rule_ids":[],"reasons":[],"warnings":[],"urgent":false}`
(`--bot builder --action model --model cursor-auto --runtime cursor`). You may rerun it.

Hard constraints:
- Repo: `/workspace/kudosurf/board-demo/aninim-projects`, folder `ks-board-demo/`.
- Start from current master `ae467cc2eee194a45291e1c332701136c365c7df`. Master only: no branches, no PRs, no force-push.
- Smallest diffs. Add a test for each fix. Rules tests use the existing Firebase emulator (`npm test` / `test:rules`).
- Project `ks-board-demo` ONLY. Never touch `[host redacted]*`. No billing.
- **No deploy. No test reply.** Do not set `KS_REPLY_SEND=1` or `KS_REPLY_SEND_OPERATOR=1`. Do not pass `--enable-send`. Do not create live `replies` docs. Do not POST outgoing Chatwoot messages.
- Never print secrets. Do not `cat` env/SA files. Do not `curl -v` with Authorization.
- Env: `/workspace/kudosurf/secrets/chatwoot-cloud.env`
- SA: `/workspace/kudosurf/board-demo/aninim-projects/ks-board-demo/secrets/ks-board-demo-poller-serviceAccount.json`
- Before commit: `python3 /workspace/ops/rules/rules.py check --bot builder --action commit --repo aninim/Projects --via direct --file <msg-file>` and obey the verdict. Credential helper if needed: `git config --local credential.https://github.com.helper '!/usr/local/bin/gh auth git-credential'`. Push: `env -u GITHUB_TOKEN -u GH_TOKEN git push origin master` (never `--force`).
- Root `npm test` with `JAVA_HOME=/tmp/jdk17/jdk-17.0.13+11-jre` or `$HOME/.local/jre`. If tests fail, STOP, do not commit, leave the poller on `ae467cc` with sending off.

Current poller (sending off, ae467cc): lock `2536224`, worker `2536251`. Lock/log under `ks-board-demo/secrets/` (0600). Restart only after the new commit is pushed, still sending off.

## MUST-FIX

1. **`reply-outbox.js` (~167) cap still uses the reply's stored conversationId.**
   Make the stored `conversationId` / `inboxId` **authoritative from the ticket**:
   - Inside the **SAME transaction as the claim**, load `tickets/{ticketId}`, require `origin == 'live'`, overwrite `conversationId` and `inboxId` on the reply doc from the ticket **before anything else** (and still ignore client values). If the ticket is missing or not live, mark `failed_rejected` and do not POST.
   - Also **backfill** those ticket-derived ids in startup reclaim (~195) when moving stale `sending` docs to `unknown`.
   - Then the per-conversation cap check uses the **ticket's conversationId** over **ALL replies** for that conversation: query by the ticket-derived conv **plus** by `ticketId`.
   - **Regression test for QC's repro:** an `unknown` doc with **client** `conversationId` `999999` for ticket A (real ticket conv **2**) plus a **queued** reply on a second live ticket B that also has conv **2** → **no POST for B** within the 5-minute cap. The cap must see A's real conv 2, not 999999.

2. **`firestore.rules` (~44) regex rejects internal newlines**, so templates with a sign-off are denied.
   - Allow newlines: require `text.trim()` non-empty **and** `text == text.trim()` (or an equivalent regex that permits `\n` inside, still rejecting leading/trailing whitespace and whitespace-only).
   - Add a rules test that **queues EVERY template output** from `reply-templates.js` **verbatim** and expects **allow**; plus whitespace-only and padded (leading/trailing space) expect **deny**.
   - Make **client validation identical** (same trim/non-empty/no-pad rules; newlines in the middle OK). Test the client helper the same way.

## SHOULD-FIX

(1) **`board.js` (~426):** the snapshot path must set Send **disabled immediately** when blocking (queued/sending/unknown). Test if the check is extractable.

(2) **`run-poller-live.sh` (~82):** capture `KS_REPLY_SEND_OPERATOR` from the **caller env BEFORE** sourcing the env file, then **unset both** `KS_REPLY_SEND` and `KS_REPLY_SEND_OPERATOR` after sourcing. Enable only from the **captured caller value** or the explicit flag (`--enable-send`). Document this in the script comment/README.
   - Add a **script test**: an env file containing **both** `KS_REPLY_SEND=1` and `KS_REPLY_SEND_OPERATOR=1` → sending stays **off** when the script is started the default way (no caller flag, no caller operator env). Do not print secret file contents.

## After tests pass

Commit + push to master (one focused commit is fine). **Do not deploy.**

Then gracefully restart the poller via `./scripts/run-poller-live.sh` on the **new** commit, sending off (no flags, no operator env). SIGTERM the old tree only (lock `2536224` / worker `2536251`); do not kill unrelated node/firebase MCP. Single instance, lock+log 0600. Confirm:
- Startup log line once: `reply sending disabled (set KS_REPLY_SEND=1 to enable)`
- Ticks do not repeat that line; `replies=0`
- `KS_REPLY_SEND` / `KS_REPLY_SEND_OPERATOR` unset in the process env
- Live Firestore `replies` count stays 0

## Report

- CLI / model used
- Commit SHA and one-line summary
- `npm test` total
- Poller commit SHA, pid, and the exact startup log line proving sending is off
- Confirmation: not deployed, no test reply, live replies = 0
- No secrets
