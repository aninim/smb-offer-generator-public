# Ready reply + Send on KS board cards (after leftover snippet verify)

You are the Cursor agent CLI (`agent -p --trust --model auto --force`). Stay on cursor auto. Do all work yourself. If you cannot complete a step, STOP and report. Do not edit rules.py. Do not use Fable.

rules.py model check already allowed:
`{"verdict":"allow","rule_ids":[],"reasons":[],"warnings":[],"urgent":false}`
(`--bot builder --action model --model cursor-auto --runtime cursor`). You may rerun it.

Hard constraints:
- Repo: `/workspace/kudosurf/board-demo/aninim-projects`, folder `ks-board-demo/`.
- **Do not start over.** Snippet-filter commit already landed: `fff4a37ea943f2b9fb47b07ebf993329eb40adae`. Build on it. Master only: no branches, no PRs, no force-push.
- Smallest diffs. Project `ks-board-demo` ONLY. Never touch `[host redacted]*`. No billing.
- **Do not deploy.** **Do not send any test reply** (do not POST a real Chatwoot outgoing message, do not enqueue a live outbox doc against the real conversations).
- Never print secrets. Do not `cat` env/SA files. Do not `curl -v` with Authorization.
- Env: `/workspace/kudosurf/secrets/chatwoot-cloud.env`
- SA: `/workspace/kudosurf/board-demo/aninim-projects/ks-board-demo/secrets/ks-board-demo-poller-serviceAccount.json`
- Users env (verify sign-in only if you refresh the screenshot): `/workspace/kudosurf/secrets/ks-board-demo-users.env`
- Before each commit: `python3 /workspace/ops/rules/rules.py check --bot builder --action commit --repo aninim/Projects --via direct --file <msg-file>` and obey the verdict. Credential helper if needed: `git config --local credential.https://github.com.helper '!/usr/local/bin/gh auth git-credential'`. Push: `env -u GITHUB_TOKEN -u GH_TOKEN git push origin master` (never `--force`).
- Root `npm test` with `JAVA_HOME=/tmp/jdk17/jdk-17.0.13+11-jre` or `$HOME/.local/jre`. If tests fail, STOP, do not commit.

Allowlisted Auth UIDs (already in firestore.rules):
- `AUfBJr1j6ETCdGDndoeRyaZ0LX82` ([email redacted])
- `G5dU5MCNlRZgO2BE0khLSgz7CE22` ([email redacted])

Current poller if up: worker `2478500` / parent `2478499`, lock pid `2478473`. Lock/log under `ks-board-demo/secrets/` (0600).

## Part A — leftover from the interrupted snippet task (do this first, small)

`fff4a37` already ignores activity messages for title/thread. After that commit, Firestore `cw-156949-2` has title `Board inquiry test 101` (good) but **snippet.text is still** `Assigned to Oren by Default Policy` (direction incoming). The fresh screenshot was not written (`proof/live-intake.png` is still 06:26).

- Find why snippet still picks the activity (maybe the list payload’s last_message has no `message_type: 2`, or a last_activity field is used). Inspect a read-only Chatwoot message list if needed (print only id, message_type, content_type, private, and a short content flag — not tokens). Tighten the filter if required, with a test for that live shape.
- Re-derive `cw-156949-2` via the poller (update of that live doc is OK). Do not touch fixtures `c1`–`c4` except leaving them intact.
- If a poller restart is needed for Part A, do it gracefully via `run-poller-live.sh` (single instance). You may defer a restart until after Part B if you will restart then anyway, but the snippet on `cw-156949-2` must be clean before the screenshot.
- Refresh `/workspace/kudosurf/board-demo/proof/live-intake.png` (signed in as [email redacted]; no password in frame; email LIVE card must not show the assignment activity).
- Commit Part A only if you changed code. If snippet can be fixed by a re-upsert with existing code, no extra commit is required.

## Part B — ready reply + Send (Oren t116, approved)

Design, smallest typable/HTML/CSS/vanilla JS diff, no new frameworks:

1. **Card detail** shows a textarea prefilled with a **suggested reply**.
   - Deterministic templates picked by keywords in the **latest customer message** (message_type 0): lessons/booking, rentals/boards, kids, session times/weather, and a generic fallback.
   - Friendly Kudo Surf tone, greet by first name when known.
   - **NO invented prices or times.** Placeholders like `[time]` only if needed; prefer a clarifying question.
   - Textarea is editable.

2. **Send button**
   - Enabled only for `origin=live` tickets.
   - Disabled with a tooltip on DEMO / `origin=seed` cards.
   - Click writes an outbox doc `replies/{autoId}` with exactly:
     `{ ticketId, conversationId, inboxId, text (1..1000 chars), createdBy: auth.uid, createdAt: serverTimestamp(), status: 'queued' }`
   - No extra keys from the client.

3. **firestore.rules**
   - Tickets stay client **read-only**.
   - `replies`: allow **create** only for the existing UID allowlist, with strict field/shape validation: `createdBy == request.auth.uid`, `status == 'queued'`, text length 1..1000, required ticketId/conversationId/inboxId types, `createdAt` is request time / timestamp, **no extra keys**.
   - No client update or delete on replies.
   - Unauthenticated / non-allowlisted / anonymous denied.
   - Add rules tests (emulator is already wired via `npm test` / `test:rules`).

4. **Poller** (Admin SDK, same pin to ks-board-demo + Chatwoot account 197369 / https://app.chatwoot.com)
   - Each tick, pick `status=='queued'` replies (after or as part of the conversation poll).
   - **Idempotent:** in a transaction, mark `sending` only if still `queued`, then POST. A reply must never be sent twice.
   - POST ` /api/v1/accounts/197369/conversations/{id}/messages` with `{ content, message_type: 'outgoing', private: false }` (use the pinned client; reuse `api()` if you can extend it).
   - On success: `status: 'sent'`, store `chatwootMessageId` (no tokens).
   - On failure: `status: 'failed'`, store error text **with no secrets**. Surface Chatwoot errors (including WhatsApp 24h-window failures) on the card.
   - Sent outgoing messages appear on the card thread as the **KS** side (message_type 1 / outgoing).

5. **Tests**
   - Template picking (each category + generic; no invented prices).
   - Rules: allowlisted create of a valid reply; reject extra keys, bad status, too-long text, wrong createdBy, unauthenticated, and client update/delete; tickets still not client-writable.
   - Send-once path: transaction marks sending, POST once; a second pass must not POST again. Failed POST marks failed and does not retry as a duplicate send in the same way as a successful one (define clearly). Mock Chatwoot; do not hit the live API in tests.

6. `npm test` must be green. Commit Part B to master (one focused commit is fine; two if you also needed a snippet follow-up).

7. **STOP before deploying.** Do not run `demo-deploy.sh`. Do not start a live send. You may restart the poller after the send-outbox code lands so the process is running the new code — that is OK, but it must not already have a queued reply to send. Confirm no `replies` docs were created in live Firestore.

## Report (for QC)

- CLI / model used
- Part A: whether snippet needed a further fix; new `cw-156949-2` title/snippet text; screenshot path
- Part B commit SHA(s)
- Single `npm test` total
- Short diff summary (files + behavior) for QC
- Confirmation: **not deployed**, **no test reply sent**
- Poller pid if restarted
- No secrets
