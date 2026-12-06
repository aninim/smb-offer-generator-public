# Urgent: poller reports total=0 while Chatwoot has 2 open conversations

You are the Cursor agent CLI (`agent -p --trust --model auto --force`). Stay on cursor auto. Do all investigation and coding yourself. If you cannot complete a step, STOP and report. Do not edit rules.py. Do not use Fable.

rules.py model check already allowed:
`{"verdict":"allow","rule_ids":[],"reasons":[],"warnings":[],"urgent":false}`
(`--bot builder --action model --model cursor-auto --runtime cursor`). You may rerun it.

Hard constraints:
- Repo: `/workspace/kudosurf/board-demo/aninim-projects`, folder `ks-board-demo/`. Current master: `020cb5424746e868bb1578e4c121bc4d18c322d7`.
- Master only: no branches, no PRs, no force-push.
- Project `ks-board-demo` ONLY. Never touch `[host redacted]*`. No billing. No hosting deploy unless a public/ UI change is required to show the cards (likely not).
- Never print secrets. Do not `cat` env/SA files. Do not `curl -v` with Authorization. If you GET Chatwoot inboxes/conversations, print only ids, inbox_id, channel, status, title/snippet, and meta keys/counts — never tokens or raw headers.
- Env: `/workspace/kudosurf/secrets/chatwoot-cloud.env`
- SA: `/workspace/kudosurf/board-demo/aninim-projects/ks-board-demo/secrets/ks-board-demo-poller-serviceAccount.json`
- Users env (signed-in verify only, never print): `/workspace/kudosurf/secrets/ks-board-demo-users.env`
- Before commit: `python3 /workspace/ops/rules/rules.py check --bot builder --action commit --repo aninim/Projects --via direct --file <msg-file>` and obey the verdict. Credential helper if needed: `git config --local credential.https://github.com.helper '!/usr/local/bin/gh auth git-credential'`. Push: `env -u GITHUB_TOKEN -u GH_TOKEN git push origin master` (never `--force`).
- Root `npm test` with `JAVA_HOME=/tmp/jdk17/jdk-17.0.13+11-jre` or `$HOME/.local/jre`. If tests fail, STOP, do not commit/restart.

## Symptom

Oren sent WhatsApp and email tests. A direct curl to
`GET https://app.chatwoot.com/api/v1/accounts/197369/conversations?status=open`
(header `api_access_token`) returns **all_count 2**:
- conv **1**, inbox **156950** (WhatsApp), content like "Hi, do you have a beginner surf lesson tomorrow..."
- conv **2**, inbox **156949** (email)

The poller log at `ks-board-demo/secrets/poller.log` had many `tick ok upserted=0 total=0` lines. A later peek also showed two recent `tick ok upserted=2 total=2` lines — do not assume victory. Root-cause the zeros, confirm whether Firestore actually has the live tickets, and fix any parse/filter bug so this cannot silently miss `data.payload` again.

Current poller if still up: node `2453807` / `sh` `2453806` / lock likely `2453754`. Log/lock under `ks-board-demo/secrets/` (0600).

## Investigate (must do)

Check, in order:
1. The `api()` helper in `server/lib/chatwoot-client.js`: base URL + path it builds (`baseUrl + /api/v1/accounts/{id} + pathname`). Double `/api`, missing `/api`, wrong account, query string issues (`URLSearchParams` with `status=open` & `page`).
2. Auth header name: must be `api_access_token` (not `Authorization: Bearer`).
3. **Response shape parsing** in `extractConversationPage` and the poller tick unwrap (`data.data || data.payload`). The real Cloud shape is **`data.meta` + `data.payload`**. A known footgun: if `data.data` is a non-array or an empty array, it can win over `data.payload` and yield `total=0` even when `meta.all_count` is 2. Fix extract to prefer an actual conversation array (`data.payload`, or `data.data.payload` when `data.data` is an object, or `data.data` when it is a non-empty array). Do not treat a non-array `data.data` as the list.
4. Any `assignee_type` / inbox / mine filter that would hide unassigned conversations (curl used only `status=open`). Default list query must be unfiltered except `status=open` unless there is a very good reason.
5. Ingest filtering (`conversationToPayload`, unknown-inbox skips, seed/live isolation). Skips would log `upserted=0 total=2`, not `total=0` — still check titles, channel map 156950/156949, and that live upserts don't fail.

You may do a read-only Chatwoot GET (same pin: account 197369, https://app.chatwoot.com) to inspect the real JSON shape (keys only + conversation id/inbox_id/status; no token).

## Fix + test

- Smallest diff that makes `listConversations` return both conversations from the real shape.
- **Regression test** that feeds the **real** response shape (`data.meta` + `data.payload`, including a nested `{ data: { meta, payload } }` variant if that is what Cloud returns) with two convos (ids 1/2, inboxes 156950/156949) and asserts the client/poller sees `total=2` and ingest would produce whatsapp + email live tickets (ids `cw-156950-1` / `cw-156949-2` or the project's actual `cw-<inboxId>-<convId>` scheme). Also assert that an empty/non-array `data.data` does not hide `payload`.
- Keep existing paging/all_count tests passing.

Commit and push if code changes. If you discover the zeros were only because messages arrived after those ticks, still harden parsing + add the regression test if the current extract is fragile; if it is already correct and tickets are already in Firestore as specified, say so clearly, skip a no-op commit, and go to verify/screenshot. If tickets are missing or wrong, fix and restart.

## After a code fix (or if tickets are missing)

Gracefully restart via `./scripts/run-poller-live.sh` (SIGTERM the existing poller tree only; do not kill unrelated node/firebase MCP). Single instance, lock+log 0600, second start refused. Wait at least one successful tick (not `total=0` if Chatwoot still has the 2 open convs).

## Confirm + screenshot

Firestore `ks-board-demo` only (SA, refuse other projects):
- Exactly 2 **live** tickets: `origin=live`, ids `cw-…`, channels **whatsapp** and **email**, sensible titles (lesson question / email subject or snippet — not `Channel::*`).
- Fixtures `c1`–`c4` untouched (`origin=seed`, conv ids `-51001`…`-51004`).
- Do not dump full message bodies.

Then verify https://ks-board-demo.web.app returns 200, sign in as `[email redacted]` (password from users env, never print), confirm both live cards show (LIVE badges, correct channels). Screenshot: `/workspace/kudosurf/board-demo/proof/live-intake.png` (no password in frame).

## Report

- Root cause (precise: which function/condition dropped the list)
- Commit SHA (or “no code change”)
- `npm test` total if you ran it
- The two live tickets (id, channel, origin, title)
- Fixture check
- Poller pid if restarted
- Screenshot path
- No secrets
