# Continue ks-board-demo deploy (steps 4–7)

You are the Cursor agent CLI (`agent -p --trust --model auto --force`). Do every remaining deploy/seed/verify step yourself. If you cannot complete a step, STOP and report; do not leave a partial live state undocumented.

Oren authorized this deploy (16 Nov 2026 04:33 Asia/Manila, t102s383) after QC round 4 passed. The earlier `--action deploy` check was a brief error: do **not** edit `/workspace/ops/rules/rules.py`. Deploy is guarded by `scripts/demo-deploy.sh` ([host redacted] refusal) plus the model check below.

Hard constraints:
- Checkout and deploy SHA must be `81cca3ee2ec89399e6cf14e4e288f6fc82a6e03d` on `master` of aninim/Projects (`/workspace/kudosurf/board-demo/aninim-projects`). If HEAD is anything else, STOP.
- Project/site `ks-board-demo` ONLY. Never touch `[host redacted]*`. No billing changes. No force-push. No new commits unless a typo/blocker requires a fix — prefer not to commit.
- Never print, log, or write passwords, ID tokens, refresh tokens, API tokens, or service-account private keys. Do not `cat` secret files into the terminal. Redact tokens if a tool would show them.
- Do not enable Identity Platform or attach billing.

Secrets (use, never print):
- Passwords: `/workspace/kudosurf/secrets/ks-board-demo-users.env`
- Poller SA: `/workspace/kudosurf/board-demo/aninim-projects/ks-board-demo/secrets/ks-board-demo-poller-serviceAccount.json`
- Public web config (API key is public): `ks-board-demo/public/js/firebase-config.js`
- Proof dir: `/workspace/kudosurf/board-demo/proof/` (create if needed)

If the shell/gcloud default project is `[host redacted]`, do **not** change the global gcloud config. Run deploy/seed with env pinned to `ks-board-demo` so the script guards pass, without targeting [host redacted].

## 4. Model check, then deploy

Write a short note (no secrets) that this is the ks-board-demo hosting+rules deploy at 81cca3e, then run:

```
python3 /workspace/ops/rules/rules.py check --bot builder --action model --model cursor-auto --runtime cursor --file <note-file>
```

`--model cursor-auto --runtime cursor` is the accepted token pair for this Cursor agent CLI. Print the JSON verdict in your report. If the verdict is not `allow`, STOP and do not deploy. Do not edit rules.py. Do not retry `--action deploy`.

If allowed, from `ks-board-demo/`:

```
DEMO_DEPLOY_DRY_RUN=0 ./scripts/demo-deploy.sh
```

This must deploy only `hosting:demo` + `firestore:rules` to project `ks-board-demo`. If the script refuses because `CLOUDSDK_CORE_PROJECT` / `FIREBASE_PROJECT` / similar is `[host redacted]*`, rerun with those env vars set to `ks-board-demo` or unset — never deploy to [host redacted]. If firebase wants another project or billing, STOP.

Capture: project id, hosting site, URL, what was deployed, whether it succeeded. No secrets.

## 5. Seed synthetic fixtures

From the app, run the seed script with:
- `GOOGLE_APPLICATION_CREDENTIALS` pointing at the poller SA above
- `KS_BOARD_SEED_CONFIRM=1`
- project pinned to `ks-board-demo` (the script now uses `pin-demo-project.js`)

Report how many tickets were seeded. Never point credentials at [host redacted].

## 6. Verify the live artifact

(a) Sign in as EACH allowlisted user (`[email redacted]`, `[email redacted]`) via Identity Toolkit `accounts:signInWithPassword` using the public web API key and the passwords from the env file. Then, with the ID token (do not print it), read Firestore tickets on project `ks-board-demo` (REST `.../projects/ks-board-demo/databases/(default)/documents/tickets` or the collection the app actually uses). Confirm tickets load for both. Report the ticket count each user saw.

(b) An unauthenticated Firestore read of the same collection must be denied. The public page without a session must show no ticket data.

(c) Public `accounts:signUp` (random email; do not leave a user behind) must return `ADMIN_ONLY_OPERATION`. If a user is accidentally created, delete it via admin API immediately.

(d) `https://ks-board-demo.web.app` must return HTTP 200.

Take a headless screenshot of the signed-in board (tickets visible; no password in the frame) and one of the signed-out page, saved under `/workspace/kudosurf/board-demo/proof/`. If screenshots fail, say why; still complete the REST checks.

## 7. Report

Return a concise report with:
- Cursor agent CLI and model actually used
- rules.py model-check verdict (the JSON)
- Deploy commit SHA (`81cca3e…`)
- Deploy result (project, site, URL, hosting+rules)
- Ticket count each user saw
- Denial results (unauth read, signed-out page, public signUp)
- HTTP status for https://ks-board-demo.web.app
- Screenshot paths
- Any problem
- No passwords or tokens
