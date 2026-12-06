# QC round 7 fixes — kill switch first, then outbox hardening

You are the Cursor agent CLI (`agent -p --trust --model auto --force`). Stay on cursor auto. Do all work yourself. If you cannot complete a step, STOP and report. Do not edit rules.py. Do not use Fable.

rules.py model check already allowed:
`{"verdict":"allow","rule_ids":[],"reasons":[],"warnings":[],"urgent":false}`
(`--bot builder --action model --model cursor-auto --runtime cursor`). You may rerun it.

Hard constraints:
- Repo: `/workspace/kudosurf/board-demo/aninim-projects`, folder `ks-board-demo/`.
- Start from current master `72001af1aa1afd376e06851a91b28fc64340208f`. Master only: no branches, no PRs, no force-push.
- Smallest diffs. Add a test for each fix. Rules tests go through the existing Firebase emulator (`npm test` / `test:rules`).
- Project `ks-board-demo` ONLY. Never touch `[host redacted]*`. No billing.
- **No deploy. No test reply.** Do not set `KS_REPLY_SEND=1`. Do not create live `replies` docs. Do not POST outgoing Chatwoot messages.
- Never print secrets. Do not `cat` env/SA files. Do not `curl -v` with Authorization.
- Env: `/workspace/kudosurf/secrets/chatwoot-cloud.env`
- SA: `/workspace/kudosurf/board-demo/aninim-projects/ks-board-demo/secrets/ks-board-demo-poller-serviceAccount.json`
- Before each commit: `python3 /workspace/ops/rules/rules.py check --bot builder --action commit --repo aninim/Projects --via direct --file <msg-file>` and obey the verdict. Credential helper if needed: `git config --local credential.https://github.com.helper '!/usr/local/bin/gh auth git-credential'`. Push: `env -u GITHUB_TOKEN -u GH_TOKEN git push origin master` (never `--force`).
- Root `npm test` with `JAVA_HOME=/tmp/jdk17/jdk-17.0.13+11-jre` or `$HOME/.local/jre`. For the **first** kill-switch commit, a focused test of the switch plus existing tests that still apply is OK if a full `npm test` would delay the poller restart; **after all fixes**, full `npm test` must be green before the last commit. If final tests fail, STOP, do not leave sending on.

Current poller (UNGUARDED sending, must not stay on 72001af):
- lock pid `2495775`, parent `2495817`, worker `2495818`
- lock/log: `ks-board-demo/secrets/poller.pid` and `poller.log` (0600)
- Restart via `./scripts/run-poller-live.sh` only. SIGTERM the existing tree only (do not kill unrelated node/firebase MCP). Never export `KS_REPLY_SEND=1`. `run-poller-live.sh` must not set it either.

## STEP 0 — NOW, before anything else

The running poller is 72001af with unguarded sending. Land **SHOULD-FIX 1** first as **its own small commit**, then restart the poller on that commit immediately. Do not leave the poller down for long.

Kill switch:
- Sending is **OFF** unless env `KS_REPLY_SEND=1`.
- Default off. **Do not set the env var.** Do not put it in `run-poller-live.sh` or the Chatwoot env file.
- When off, the poller still polls conversations as today, but **must not** claim queued replies, mark sending, or POST to Chatwoot. Log a clear line such as `reply sending disabled (set KS_REPLY_SEND=1 to enable)` (no secrets).
- Add a test that the outbox/poller does not POST when the flag is unset/false, and does (in a mock) when it is `1`.

Commit + push this kill switch alone (e.g. “Disable Chatwoot reply sending unless KS_REPLY_SEND=1”). Then:
1. Gracefully stop the 72001af poller (SIGTERM lock pid `2495775` / worker `2495818` tree).
2. Start `./scripts/run-poller-live.sh` (single instance, lock+log 0600, no `KS_REPLY_SEND`).
3. Confirm the new process is alive and the log shows sending disabled.
4. Confirm no `replies` were sent (live replies count should stay 0).

Only after the poller is back up on the kill-switch commit, continue with the remaining fixes.

## MUST-FIX (after Step 0)

1. **Client can queue a reply to any conversation** (`firestore.rules` ~31 + `reply-outbox.js` ~54).
   - Poller must `get` `tickets/{ticketId}`, require `origin == 'live'`, and take **`conversationId` and `inboxId` FROM THE TICKET** (ignore client-provided values).
   - Require the inbox id is in the pinned inbox map (the real ids: messenger 156878, instagram 156880, website 156872, email 156949, whatsapp 156950). Else mark status **`failed_rejected`** and **do not POST**.
   - Also add to **firestore.rules**: `exists()`/`get()` on `tickets/{ticketId}` with `origin == 'live'` as a condition of reply create. Allowlisted UIDs stay as they are (`AUfBJr1j6ETCdGDndoeRyaZ0LX82`, `G5dU5MCNlRZgO2BE0khLSgz7CE22`).
   - Tests: rules emulator — create rejected when ticket missing, origin=seed, or (if you also validate ids in rules) mismatched; poller unit — live ticket supplies conv/inbox, seed/unknown inbox → `failed_rejected` and zero POSTs; client ids ignored.

2. **Ambiguous outcomes** (`reply-outbox.js` ~62).
   - Timeout, 5xx, or a failed Firestore `sent` write after a successful POST → status **`unknown`** (not retryable from the UI; display copy: “may have sent, check Chatwoot”).
   - Only a **definite 4xx before delivery** is **`failed`**.
   - Tests for 4xx → failed, timeout/5xx → unknown, POST ok but sent-write fails → unknown, no second POST.

3. **Stale sending on startup** (`reply-outbox.js` ~83).
   - On poller start, move stale `sending` docs to `unknown` and log them (id only, no secrets). **Never resend.**
   - Test: a `sending` doc becomes `unknown` at startup and is not POSTed.

## SHOULD-FIX (rest)

1. Kill switch — already done in Step 0.

2. **At most one queued/sending/unknown reply per ticket** (enforce in the poller; reject extras as `failed_rejected` or equivalent, no POST) **plus a per-conversation rate limit** (pick a small conservative limit, e.g. no more than one send to the same conversation within a few minutes, or a small daily cap — document it in a comment/test; extras rejected, no POST). Tests for both.

3. **`board.js`**: disable Send while the ticket has a queued, sending, or unknown reply (tooltip is fine). Test or a small unit if the check is extractable; at least a clear function + test of “has blocking reply”.

4. **`chatwoot-client.js`**: do **not** trim at send time. Validate the trimmed text in rules/client; **send the stored text exactly**. Test: stored text with surrounding spaces is POSTed unchanged.

5. **`firestore.rules`**: require at least one **non-whitespace** character in `text`. Rules test: whitespace-only create is denied; a valid non-empty trimmed text is allowed (for an allowlisted user + live ticket).

## After all code is in

- Full `npm test` green, then commit + push remaining work (one or two focused commits after the kill-switch commit is fine).
- Poller must be running the **latest** master commit, still with sending OFF. If you committed more after the first restart, gracefully restart once more onto the final SHA (still no `KS_REPLY_SEND`). Confirm log still says sending disabled. Single instance, lock+log 0600.
- Do not deploy. Do not send a test reply.

## Report

- CLI / model used
- Commit SHAs (kill-switch SHA first, then the rest) and one line each
- Final `npm test` total
- Which commit the poller is running now (SHA)
- Poller pid, and the **exact log line** proving sending is off
- Confirmation: not deployed, no test reply, live `replies` count
- No secrets
