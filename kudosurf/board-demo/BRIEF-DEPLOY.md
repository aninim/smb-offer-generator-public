# Deploy Kudo Surf demo board to ks-board-demo ONLY

You are the Cursor agent CLI (`agent -p --trust --model auto --force`). Do every step yourself. If you cannot complete a step, STOP and report; do not skip ahead to deploy.

Oren approved this deploy (16 Nov 2026 04:33 Asia/Manila, card t102s383). QC round 4 passed at aninim/Projects master `1bf70b9`.

Hard constraints:
- Project/site `ks-board-demo` ONLY. Never touch `[host redacted]*`. No billing changes. No force-push. No deploy to any other Firebase project or hosting site.
- Never print, log, or write passwords, ID tokens, refresh tokens, API tokens, or service-account private keys. Redact them if a tool would show them. Do not `cat` secret files; read values in a way that they do not appear in your output.
- Do not enable Identity Platform, do not attach a billing account, do not create users, do not change Auth except if a live check shows anonymous or signup unexpectedly enabled — then STOP and report (do not "fix" Auth as part of deploy unless needed to keep anonymous off / signup disabled, and never touch [host redacted]).
- Master-only repo: no branches, no PRs. Normal push only if you make the optional seed-pin commit.

Repo path: `/workspace/kudosurf/board-demo/aninim-projects` (folder `ks-board-demo/`).
Passwords (use, never print): `/workspace/kudosurf/secrets/ks-board-demo-users.env` (chmod 600, outside git).
Poller service-account key (use, never print): `/workspace/kudosurf/board-demo/aninim-projects/ks-board-demo/secrets/ks-board-demo-poller-serviceAccount.json` (gitignored).
Public web config: `ks-board-demo/public/js/firebase-config.js`.
Proof dir: `/workspace/kudosurf/board-demo/proof/` (create if needed).

## 1. Confirm checkout

`git fetch` if needed, then confirm HEAD is `1bf70b965186cdedfc112da568ca21c607c034c8` on `master`, OR a later `master` commit whose only change is the optional seed-fixtures pin fix below. If HEAD has any other uncommitted or later work, STOP and report.

If the local `gcloud` / shell default project is `[host redacted]`, do not change the global gcloud config. For this task, run commands with env pinned to `ks-board-demo` so deploy guards pass, without targeting [host redacted].

## 2. Confirm live Auth on ks-board-demo only

Using `gcloud auth print-access-token` + Identity Toolkit admin REST (`x-goog-user-project: ks-board-demo`), confirm:

- Users `[email redacted]` (uid `AUfBJr1j6ETCdGDndoeRyaZ0LX82`) and `[email redacted]` (uid `G5dU5MCNlRZgO2BE0khLSgz7CE22`) exist and `emailVerified=true`.
- Anonymous auth is disabled (`signIn.anonymous` not enabled).
- `client.permissions.disabledUserSignup` is true.

If any of that is wrong, STOP and report. Do not print hashConfig/signer keys or tokens.

## 3. Optional, non-blocking: pin seed-fixtures.js

Switch `server/scripts/seed-fixtures.js` to use `server/lib/pin-demo-project.js` the same way `server/scripts/poller.js` does (hard-pin to `ks-board-demo`, refuse other project env vars and credentials `project_id`, including `[host redacted]*`). Add tests if needed.

Then run root `npm test` (Java is required for rules tests; try `JAVA_HOME=/tmp/jdk17/jdk-17.0.13+11-jre` or `$HOME/.local/jre` and put `$JAVA_HOME/bin` on PATH).

If tests pass, commit and push to `master` only:
- Run `python3 /workspace/ops/rules/rules.py check --bot builder --action commit --repo aninim/Projects --via direct --file <commit-msg-file>` first; follow the verdict (do not commit if blocked).
- Set local credential helper if needed: `git config --local credential.https://github.com.helper '!/usr/local/bin/gh auth git-credential'`
- Push with `env -u GITHUB_TOKEN -u GH_TOKEN git push origin master` (never `--force`).
- This later SHA is then the deploy SHA (allowed: seed pin fix only).

If this step fails, leave it uncommitted / revert it, report the problem, and continue the deploy from `1bf70b9`. It must not block the deploy.

## 4. rules-check, then deploy (only if allowed)

Write a short deploy note (no secrets) and run exactly:

```
python3 /workspace/ops/rules/rules.py check --bot builder --action deploy --repo aninim/Projects --via direct --target ks-board-demo --file <deploy-note-file>
```

Print the JSON verdict in your summary. If the verdict is not `allow`, STOP. Do not deploy. Do not retry with a different `--action` to get around a block.

If allowed, from `ks-board-demo/`:

```
DEMO_DEPLOY_DRY_RUN=0 ./scripts/demo-deploy.sh
```

This must deploy only `hosting:demo` + `firestore:rules` to project `ks-board-demo`. If the script refuses because `CLOUDSDK_CORE_PROJECT` or similar is `[host redacted]*`, rerun with those env vars set to `ks-board-demo` (or unset if the script prefers that) — do not deploy to [host redacted] and do not change billing. If the script or firebase CLI wants to touch another project, STOP.

Capture the deploy result (project, site, hosting URL, rules release) with no secrets.

## 5. Seed synthetic fixtures

Use the poller service-account key (GOOGLE_APPLICATION_CREDENTIALS) and `KS_BOARD_SEED_CONFIRM=1`. Pin to `ks-board-demo`. Run the existing seed script (npm run seed:fixtures or `node server/scripts/seed-fixtures.js` from the right cwd). Confirm it writes only to `ks-board-demo`. Report how many tickets were seeded and any errors. Never point credentials at [host redacted].

## 6. Verify the live artifact

Public API key is in `public/js/firebase-config.js` (not a secret). Passwords stay in the env file — never printed.

(a) Sign in as EACH allowlisted user via Identity Toolkit `accounts:signInWithPassword` (email/password + web API key). Then, with that ID token only (do not print it), read Firestore tickets on project `ks-board-demo` (e.g. REST `https://firestore.googleapis.com/v1/projects/ks-board-demo/databases/(default)/documents/tickets` or the actual tickets collection used by the app). Confirm tickets load for both users. Report the ticket count each user saw (same dataset expected). If you also use a headless browser, that is fine, but the REST check is required.

(b) An unauthenticated Firestore read of the same collection must be denied. The public page without a session must show no ticket data (no document fields leaked).

(c) Public `accounts:signUp` (random email, do not leave a user behind) must return `ADMIN_ONLY_OPERATION`. If a user is accidentally created, delete it via admin API immediately.

(d) `https://ks-board-demo.web.app` must return HTTP 200.

Take a headless screenshot of the signed-in board (tickets visible; no password in the frame) and one of the signed-out page, saved under `/workspace/kudosurf/board-demo/proof/`. If screenshots are not possible, say why; do not fail the whole report if REST verification already succeeded.

## 7. Report

Return a concise report with:
- Cursor agent CLI and model actually used
- Checkout / deploy commit SHA (and optional seed-pin SHA if different)
- rules.py verdict
- Deploy result (project, site, URL, what was deployed)
- Ticket count each user saw
- Denial results (unauth read, signed-out page, public signUp)
- HTTP status for https://ks-board-demo.web.app
- Screenshot paths
- Auth confirmation (verified flags, anonymous off, signup disabled)
- Any problem
- No passwords or tokens
