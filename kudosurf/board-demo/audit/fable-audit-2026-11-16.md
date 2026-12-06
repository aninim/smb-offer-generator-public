> **Run notes (added by the executor, not by the model).** Model: `claude-fable-5-2` via Claude Code CLI 2.1.307 (`claude -p --model claude-fable-5-2 --safe-mode --tools Read,Grep,Glob --permission-mode dontAsk`). This is a one-time exception to R5 that Oren approved in chat at 11:06 and 11:07 Manila time on 16 Nov 2026; rules.py still returns block for R5 and R16. The run was read-only, on a `git archive a62d981` copy in /tmp/ks-audit (gitignored secrets excluded; `secrets/` held only `.gitkeep`), inside bwrap with /workspace, /home/box/sand-data and ~/.ssh hidden. 58 turns, about $0.96.
> Evidence gathered before the run:
> - `npm test`: server 94/94 and root 36/36 pass. The rules suite was rerun afterwards with a portable JRE: **18/18 pass**. This supersedes the report's line that the "emulator did not run".
> - gitleaks 8.21.2: one hit, the gcp-api-key rule on `public/js/firebase-config.js:7` (commit 887e6399). That is the Firebase web apiKey, which is public by design; its API restrictions were not checked.
> - Signed-out curl: all 9 deployed public files match the repo byte for byte. Security headers are present; there is no CSP.
> - Must-fix 1 was spot-checked by hand at `public/js/board.js:470-474` and confirmed: `prevSelected` is read after the click handler has already set `selectedId`, so the old card's draft is always carried over.

# KS board demo — full-build audit (Fable) — 2026-11-16

## Executive verdict

**NOT READY** to enable sending for real customers.

The send pipeline itself is sound: the conversation comes from the ticket, the claim is transactional, there is no resend path, and the kill switch, pins and rules shape all hold. I found no XSS, no secret leak and no route to any `[host redacted]*` project. The blockers sit around that core. The live UI carries one customer's draft into another customer's card. Replies queued while sending is OFF are flushed, however old, the moment it is turned ON. Per PLAN.md the Messenger and Instagram inboxes are the live [page redacted] Page and IG, so a "— Kudo Surf team" message would go to real non-KS contacts. The poller's Firestore usage will exhaust Spark quota at very small volumes. Operations are also thin: `unknown` has no resolution path, the stop procedure is not reliable, and there is no global send cap.

## Summary counts (must-fix / should-fix / nice)

**4 / 10 / 10**

## Must-fix

1. **Reply draft carries over from one card to another (wrong-customer content)**
   - **Where:** `public/js/board.js:389-392`, `public/js/board.js:471-474`, `public/js/board.js:494-497`
   - **What happens:** The click handler sets `selectedId` before calling `paintBoard`. Inside, `prevSelected = selectedId` is read after that change, so `selectedId === prevSelected` is always true. `keepText` is therefore the previous card's textarea value, and it overwrites the new card's suggested reply.
   - **Impact:** Opening card A and then clicking card B shows A's text ("Hi Dana, …", or A's hand-edited draft) in B's box, and Send posts it to B's conversation. The templates look alike, so this is easy to miss. It is live (deployed JS matches the repo) and has no test.
   - **Fix:** Keep the draft only when the rendered detail's `data-ticket-id` (already emitted at `board.js:281`) equals the new `selectedId`. Better, keep a per-ticket draft map. Add a DOM test for A→B switching.

2. **Stale queued replies are sent when sending is enabled or the poller restarts**
   - **Where:** `server/lib/reply-outbox.js:134-175`, `server/lib/reply-outbox.js:442-455`, `public/js/app.js:153-161`, `firestore.rules:69`
   - **What happens:** With sending OFF, the UI and rules still accept Send; the doc sits at `queued` ("Reply queued…"). `processQueuedReplies` and `claimQueuedReply` check only status and ticket, never `createdAt`.
   - **Impact:** The first tick after `--enable-send`, or after any poller outage, sends every queued reply regardless of age, up to 10 per tick with no ordering. Anything clicked during the demo period goes out.
   - **Fix:** In the claim transaction, reject (`failed_rejected`, "expired") when `createdAt` is older than about 10 minutes. Before first enable, audit and purge `replies` where `status == 'queued'`. Ideally show a "sending is off" state on the board.

3. **Messenger/Instagram send as the live [page redacted] Page to real non-KS contacts; no recipient filter**
   - **Where:** `PLAN.md:85-86`, `PLAN.md:210`, `PLAN.md:231`, `server/lib/reply-outbox.js:18-20`, `server/lib/chatwoot-poller.js:90`
   - **What happens:** PLAN says Messenger is the live Page "[page redacted]" and Instagram is `[handle redacted]`, where "real friend/customer DMs" land. Its mitigation ("filter by known testers") does not exist in code. The poller ingests every open conversation, and all five inboxes are sendable.
   - **Impact:** A Kudo Surf–signed message would go out under the [page redacted] identity to people who never contacted Kudo Surf. Their DMs are also copied into Firestore, readable by both allowlisted accounts.
   - **Uncertainty:** I could not confirm which Page or IG account is connected today; this rests on PLAN.md.
   - **Fix:** Confirm channel ownership before enabling. Until the channels are KS-owned, restrict `LIVE_INBOX_IDS` for sending to website and email, or add a tester contact allowlist. PLAN also says WhatsApp is a Meta test number, which is not a customer channel.

4. **Poller Firestore usage will exhaust the Spark daily quota**
   - **Where:** `server/lib/firestore-board-store.js:84-97`, `server/lib/firestore-board-store.js:133-152`, `server/lib/chatwoot-ingest.js:300`, `server/lib/chatwoot-poller.js:104-109`
   - **What happens:** For each open conversation on each tick, `upsertFromChatwoot` reads the whole `tickets` collection, does one more `get`, and writes unconditionally because `updated_at` is always "now". Tickets are never pruned.
   - **Numbers:** With N open conversations and M tickets at a 30 s interval (2,880 ticks/day), that is N×(M+1) reads and N writes per tick. N=M=4 gives about 57.6k reads/day against the 50k limit. N=7 gives about 20.2k writes/day against the 20k limit. Each write also bills a listener read per signed-in board.
   - **Impact:** Once quota is exhausted, the board errors and poller writes fail. A send whose `sent` write fails ends up `unknown`, which blocks the ticket (safe, but messy).
   - **Fix:** Read the single doc by its deterministic id (`cw-<inbox>-<conv>`). Skip the write when nothing changed. Stop stamping `updated_at` with wall-clock time. Consider a longer interval.

## Should-fix

1. **`unknown` is a permanent, client-unresolvable block, and definite non-sends are classed as unknown**
   - **Where:** `server/lib/reply-outbox.js:87-94`, `server/lib/reply-outbox.js:413-426`, `server/lib/chatwoot-client.js:213-217`, `firestore.rules:70`, `public/js/board.js:245-249`
   - **Impact:** Any error without an HTTP status becomes `unknown`. That includes DNS or connection-refused failures and the pre-POST `CHATWOOT_BAD_CONTENT` check. The ticket's Send is then disabled forever, and every later reply is `failed_rejected`. No script, runbook or UI clears it.
   - **Fix:** Classify pre-POST and connect-phase errors as `failed`. Add an admin "resolve unknown" script (→ `sent_confirmed` / `failed_confirmed`) and document it.

2. **Kill switch is hard to operate**
   - **Where:** `scripts/run-poller-live.sh:210-214`, `server/lib/reply-outbox.js:65-72`, `README.md:78-82`
   - **Impact:**
     - The lock stores the pid of `npm run poller`, a wrapper two levels above node. Killing it may leave node running and still sending while the lock looks stale. I could not test npm's signal forwarding.
     - There is no stop script.
     - Nothing is logged when sending is ON (only the OFF line exists), and the start output does not print `send=on`.
     - The README's manual `npm run poller` path bypasses the lock and the operator gate; a bare `KS_REPLY_SEND=1` enables sending.
     - Turning OFF needs shell access to the box.
   - **Fix:** `exec node server/scripts/poller.js` so the lock holds the real pid. Add `stop-poller.sh`. Log a loud "REPLY SENDING ENABLED" line. Add a second switch read each tick (for example an Admin-only Firestore doc) so sending can be halted remotely.

3. **No global send cap; rules allow unlimited creates**
   - **Where:** `firestore.rules:69`, `server/lib/reply-outbox.js:29`, `server/lib/reply-outbox.js:449`
   - **Impact:** A compromised or careless allowlisted account can send arbitrary 1000-character text to every live conversation once per 5 minutes, about 20 messages a minute overall. It can also flood `replies` with creates; each extra costs quota and triggers per-ticket full scans in `findBlockingSibling`.
   - **Fix:** Add daily and hourly global caps and a per-`createdBy` cap in the outbox. Consider a deterministic reply id per ticket in the rules to bound creates.

4. **"Sent to Chatwoot." means accepted, not delivered; no 24h-window awareness**
   - **Where:** `server/lib/reply-outbox.js:383-395`, `public/js/board.js:213-237`, `public/js/board.js:250-252`
   - **Impact:** To my knowledge Chatwoot accepts the API message and reports channel delivery failures asynchronously on the message. That covers Messenger/IG outside the 24h window and WhatsApp needing a template. I could not verify this here. The board would show "Sent" for an undelivered message. The thread also shows no timestamps, although `at` is stored, so the operator cannot judge message age.
   - **Fix:** Show message times. Warn or block when the last incoming message is older than 24h on Messenger, IG or WhatsApp. Poll message status back, or say "check Chatwoot for delivery".

5. **Greeting inserts the customer-controlled contact name unfiltered**
   - **Where:** `public/js/reply-templates.js:5-18`, `server/lib/reply-templates.js:7-20`
   - **Impact:** The first token of `contact.name` goes into "Hi X,". A phone number, email address or URL used as a name produces "Hi +63,", "Hi jane@x.com," or "Hi http://…,". That breaks the "no digits" intent. The static template bodies themselves contain no digits, prices or times (verified).
   - **Fix:** Use the name only if it matches a letters-only pattern of bounded length; otherwise "Hi,". Add a test.

6. **One bad conversation aborts the whole tick; a 401 leaves a silent zombie**
   - **Where:** `server/lib/chatwoot-poller.js:104-117`, `server/lib/chatwoot-poller.js:176-184`
   - **Impact:** Any ingest error other than `INGEST_UNKNOWN_INBOX` is rethrown, so ingest and the outbox are skipped on every tick. On a 401 the interval is cleared but the process does not exit. Whether it lingers holding the lock is uncertain. The board has no "last poll" indicator, so a dead poller looks like a quiet day and feeds must-fix 2.
   - **Fix:** Catch and log per conversation. `process.exit(1)` on fatal auth errors. Write a heartbeat doc and show staleness on the board.

7. **Send UI swallows errors and loses focus every poll**
   - **Where:** `public/js/board.js:412-418`, `public/js/app.js:98-100`, `public/js/board.js:481`
   - **Impact:** A rejected `sendHandler` (rules deny, offline) is not caught, so the operator sees nothing. Replies-listener errors are silently ignored, which removes client-side blocking and status display; the server caps still hold. Each tickets snapshot rebuilds `innerHTML`, roughly every 30 s given must-fix 4, so the textarea loses focus and caret while typing.
   - **Fix:** Catch and show the error. Surface listener failures. Avoid a full repaint when the detail pane is open.

8. **Resolved conversations stay as sendable LIVE tickets; threads are partial**
   - **Where:** `server/lib/chatwoot-poller.js:27-29`, `server/lib/chatwoot-poller.js:90`, `server/lib/chatwoot-ingest.js:23-43`
   - **Impact:** Only `status: open` is polled and tickets are never closed or removed. Send stays enabled on long-resolved conversations, and a send would presumably reopen them. Pending and snoozed conversations never appear. The list payload carries only the latest message, so several messages within one interval are partly missed and the operator replies on incomplete context.
   - **Fix:** Mark tickets not seen in the open list as closed and block sending on them. Fetch conversation messages for changed conversations.

9. **README contradicts the build and has no send runbook**
   - **Where:** `README.md:11`, `README.md:75`, `README.md:80`, `README.md:141`, `README.md:148`
   - **Impact:** It says "Replies: Chatwoot UI only" and lists board→Chatwoot send as out of scope. It says the env file is sourced in a subshell (it is now parsed). The SA filename differs from the script default at `scripts/run-poller-live.sh:26`. It says the token is "not created yet". There is no procedure for enabling, disabling, verifying or cleaning up `unknown`.
   - **Fix:** Rewrite the README, including an enable/disable/incident runbook.

10. **Public sign-in page lists both valid login emails; account hardening unverified**
    - **Where:** `public/index.html:42`
    - **Impact:** With sending ON, two passwords protect customer messaging. Publishing the usernames helps targeted guessing and phishing.
    - **Fix:** Remove the line. Confirm strong unique passwords, email-enumeration protection, and that sign-up is disabled or irrelevant (the uid allowlist already blocks data access for other accounts).

## Nice-to-have

1. **Rules catch-all read.** `firestore.rules:73-76` lets allowlisted users read any future collection. Prefer `allow read, write: if false` there. The rules could also require `conversationId`/`inboxId` to equal the ticket's fields; the server already overrides them.
2. **`.gitignore` secrets coverage.** `.gitignore:8-9,19-21` ignores specific files under `secrets/`, not the directory. A differently named env or key file there would be committable. Use `secrets/*` plus `!secrets/.gitkeep`. Also, a tracked `server/.gitignore` exists, contrary to the "only one .gitignore" note.
3. **Deploy script hardening.** `scripts/demo-deploy.sh:64-77,132` scans `.firebaserc` but not `firebase.json`. A future `"site": "[host redacted]-…"` entry would be caught only by `test/isolation.test.js:36-47`, which the deploy does not run. Scan `firebase.json` and run tests before a real deploy. Unknown arguments are silently dropped at `demo-deploy.sh:41-43`, which is safe but surprising.
4. **No Content-Security-Policy on Hosting.** `firebase.json:33-58` has none. The board renders by `innerHTML` and imports the SDK from gstatic, so a CSP would be cheap defence in depth.
5. **Lock and reclaim races.** `scripts/poller-lock.sh:10-22` is check-then-write. `server/lib/reply-outbox.js:281-302` reclaims non-transactionally and could overwrite a concurrent `sent` with `unknown`. Both matter only if two pollers run.
6. **Local clock for rate limit and stale reclaim.** `server/lib/reply-outbox.js:250-257,277-288` compare the box clock with server timestamps. A box clock running fast weakens the 5-minute cap.
7. **Fail-open origin default and a real inbox id in a fixture.** `server/lib/ticket-schema.js:126` maps any origin other than `seed` to `live`. `server/fixtures/chatwoot/messenger.json:7` uses the real inbox 156878. Seeds are protected only by `origin: seed`; default to non-live instead.
8. **Unbounded replies listener and log.** `public/js/app.js:80` reads the whole `replies` collection on every load. `poller.log` has no rotation, and the start script does not check that the poller survived startup (`scripts/run-poller-live.sh:210-219`).
9. **Length units.** `firestore.rules:50-51` and JS `.length` (`server/lib/chatwoot-client.js:213`) may count astral characters differently. That mismatch is uncertain. Combined with should-fix 1, it could turn a direct-SDK write into `unknown`.
10. **Small UI items.** Cards have `role="button"` but no keyboard handler (`public/js/board.js:197,388-393`). `foldRepliesByTicket` uses a plain object keyed by ticket id (`public/js/reply-blocking.js:19`); a `Map` would be cleaner.

## Readiness checklist for enabling sending

Already satisfied (verified in code):

- [x] **Conversation source.** Conversation and inbox come from the ticket inside the claim transaction; client-supplied ids are ignored (`reply-outbox.js:105-126,134-175`).
- [x] **No duplicate sends.** One POST per doc; `sending` never returns to `queued`; `unknown` is never resent (`reply-outbox.js:381-434,274-307`).
- [x] **Caps.** One blocking reply per ticket and a 5-minute per-conversation limit are enforced server-side (`reply-outbox.js:198-262,350-379`).
- [x] **Kill switch default.** Sending is OFF unless the caller sets `KS_REPLY_SEND_OPERATOR=1` or passes `--enable-send`. The env file cannot set it and is never sourced (`run-poller-live.sh:41-42,65-123,146-164`).
- [x] **Pins.** Chatwoot account and base URL are pinned in both the script and the client. The Firestore project is pinned by env and by the SA `project_id` (`chatwoot-client.js:22-39`, `pin-demo-project.js`, `run-poller-live.sh:45-50,126-141,173-176`).
- [x] **Rules.** Tickets are client read-only. Replies are create-only with the strict shape. Update and delete are denied (`firestore.rules:32-71`).
- [x] **XSS.** Every customer-controlled field in the deployed UI goes through `esc()`. No `href` or `src` is built from data. Errors use `textContent`.
- [x] **Secrets.** The token goes only into a request header and is never logged. Errors are scrubbed. Gitleaks found only the public Firebase web apiKey.
- [x] **Templates.** The static text has no digits, prices or times.

To do before enabling:

- [ ] Fix must-fix 1 and redeploy; verify A→B card switching by hand.
- [ ] Add the queued-reply expiry and purge existing `queued`/`sending` docs (must-fix 2).
- [ ] Decide channel scope and confirm who owns the Messenger, IG and WhatsApp assets; restrict sendable inboxes to match (must-fix 3).
- [ ] Fix the poller read/write pattern and confirm daily usage in the Firebase console (must-fix 4).
- [ ] Write the runbook: enable, confirm ON in the log, stop, and resolve `unknown`.
- [ ] Use a dedicated least-privilege Chatwoot agent for the token, limited to the needed inboxes. Chatwoot user tokens are not scopable, and the account pin is client-side only.
- [ ] Add a global send cap and message-age (24h) display.
- [ ] Sanitise the greeting name.
- [ ] Run the rules emulator suite on the final rules.
- [ ] Do a first live send to a tester on each enabled channel and confirm delivery in Chatwoot, not just "Sent".

## Test coverage and gaps

**What ran:** server 94/94 and root 36/36 pass (`_context/tests-run.log`). The rules suite did not run here because Java is missing; I only read its 18 cases.

**Well covered:**
- Outbox state machine, kill switch, forged conversation ids, caps and reclaim.
- Chatwoot pin and paging.
- Env parser injection cases.
- `[host redacted]` refusals in the deploy script and project pin.
- Ingest mapping.
- Rules shape and trim cases.

**Gaps:**
- **Board DOM.** No test for `paintBoard`, card switching (must-fix 1), escaping, or Send-handler errors. Only pure helpers are tested.
- **Queued-reply age.** No test for expiry or the backlog flush on enable.
- **Send error classes.** Network or pre-POST errors becoming `unknown` are untested, as is a 429 on POST.
- **Poller tick failures.** A poisoned conversation aborting the tick, the 401 stop path, and the Firestore read/write count per tick are all untested.
- **Start script.** Tested only in load-only mode. Real start, pid recording, stop, and a double start are not.
- **Templates.** Tests assert only `$N`, `HH:MM` and a few currency patterns, not "no digits". There is no hostile-name test and no browser-vs-server template equality test.
- **Rules.** Missing: list queries, the catch-all on other collections, client-supplied `createdAt`, wrong field types, the unverified or second user creating a reply, and the exact 1000-character boundary.
- **Deploy.** `firebase.json` contents are checked by a test but not by the script. The non-dry-run path is untested.

## What was not verified

- **Live Firebase state.** Deployed rules version, Auth providers, sign-up and enumeration settings, password strength, API-key restrictions, and the actual contents of `tickets` and `replies`, including how many `queued` docs exist now.
- **Chatwoot side.** Which Page, IG account and WhatsApp number are actually connected. The token's owner and role. Whether the API returns 200 for out-of-window messages and how failures surface. Rate limits. Whether a send reopens a resolved conversation.
- **Rules behaviour.** No emulator here: the RE2 trim regex and `size()` semantics were read, not executed.
- **Runtime behaviour.** npm signal forwarding to the node child, the poller's exit behaviour after a 401, and real quota consumption. The must-fix 4 figures are calculated from the code, not measured.
- **Box hygiene.** I read no `.env` or `secrets` file; file modes, log contents and whether a poller is running with or without send are unknown.
- **Dependencies.** Lockfiles, `firebase-admin` and gstatic SDK 11.6.0 were not audited for known vulnerabilities.
- **Local-only code.** `server/gate.js`, `server/index.js`, `server/dev.js` and `server/private/` were skimmed only; they are not deployed.
- **Firebase CLI behaviour.** The premise of nice-to-have 3 — that a `site` in `firebase.json` can target another project's site despite `--project` — is from memory, not tested.