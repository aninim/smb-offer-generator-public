# BRIEF: Spark-safe hosted demo (no Functions, no Secret Manager)
CLI: Cursor agent CLI (`agent -p --trust --model auto --force`). Do this work yourself.

Checkout: `/workspace/kudosurf/board-demo/aninim-projects` (repo `aninim/Projects`, **master** only).
HEAD is `9454a1c`. Do not rewrite earlier commits. Fast-forward only. No branches, no PRs, never force-push.
Do not write to `aninim/board`, `/workspace/consol-board`, or project `[host redacted]`.
Do **not deploy**. Do **not enable billing / Blaze**. Do **not** enable Auth providers or create users in the Firebase console (browser). Document those console/setup steps only.

QC round 2 **blocker** at `9454a1c`: the password gate is a 2nd-gen Cloud Function (`server/index.js` `demogate` + Secret Manager `DEMO_GATE_PASSWORD` / `BOARD_BOT_TOKEN`); `firebase.json` rewrites `**` to `demogate`; `demo-deploy.sh` deploys `hosting:demo,functions,firestore:rules`. Spark has no Functions and no Secret Manager, so that deploy cannot work. Blaze is not approved.

## Goal
Redesign so the **hosted** demo deploys on **Spark** with **no Cloud Functions and no Secret Manager**.

### Hosting
- A **static board shell** on Firebase Hosting (files under `public/` or a built static dir that hosting already points at).
- Remove the `functions` block from `firebase.json` and the rewrite to `demogate`. Use ordinary static hosting (SPA rewrite to `index.html` if needed). Keep noindex/security headers.
- The shell **may be public**. **No ticket data and no secrets** in the static bundle (no Chatwoot token, no service-account key, no gate password). The Firebase *web* config (`apiKey`, `projectId`, `authDomain`, `appId` once known) is OK in the client — it is not a secret — but if the web app is not created yet, stub placeholders and list the exact console/CLI step to fill them in. Do not invent a fake private key.
- Keep the existing Greenhouse-template visual style and the KS chip set (Email / WhatsApp / Messenger / Instagram + disabled Site chat; topics; status; owner chips). Keep the X-Forwarded-For throttle note in the README **as is** (even if the hosted path no longer uses that gate).

### Auth + Firestore
- Ticket data lives **only in Firestore** (same ticket shape as now).
- Firebase Auth: email/password **or** email-link, limited to an **allowlist**. Start with:
  - `[email redacted]`
  - `[email redacted]`
- Firestore rules: **allow read, write only for allowlisted signed-in users**; **deny-all otherwise** (anonymous, signed-out, any other email). Put the allowlist in the rules (not only in client JS).
- Add **rules tests** proving anonymous and non-allowlisted authenticated users are denied (read and write). Use the Firebase emulator / `@firebase/rules-unit-testing` if available (`firebase emulators:exec` is fine; it is local). If the emulator cannot be installed or run, STOP that part and report — do not skip silently. Existing isolation + deploy-guard tests must still pass.

### Poller (off-Firebase)
- The Chatwoot poller **keeps running off-Firebase** (box / local `dev` script), with `CHATWOOT_API_TOKEN` from env (fail closed if unset; never in git or the static bundle).
- It writes tickets to Firestore via the **Admin SDK**, using a **service-account key kept outside git** (`.env` and/or an ignored path already covered by `*serviceAccount*.json` / `*-firebase-adminsdk-*.json`). Document the path (e.g. `secrets/` or env `GOOGLE_APPLICATION_CREDENTIALS`). Add a sample `.env.example` with **names only**.
- Seed demo data **only from the existing synthetic fixtures** (not live Chatwoot, not prod data). A local seed script that uses Admin SDK + fixtures is fine; do not run it against the live project.

### demo-deploy.sh
- Change the deploy target to **`hosting:demo,firestore:rules` only** (both in the dry-run message and the real command).
- **Keep every existing guard**: `[host redacted]*` refusal (case-insensitive), `.firebaserc` aliases / any `[host redacted]` in the RC, `CLOUDSDK_CORE_PROJECT` and the other env vars, bad/missing `.firebaserc` fail-closed, dry-run default (`DEMO_DEPLOY_DRY_RUN=1`).
- Update tests that assert the old `functions` deploy string.
- **Run a dry-run** (`DEMO_DEPLOY_DRY_RUN=1 ./scripts/demo-deploy.sh`) and put the exact output in `/tmp/ks-board-pr1/REPORT-SPARK.md`, proving only hosting+firestore:rules are targeted (no `functions`).

### Root lockfile
Add a root `ks-board-demo/package-lock.json` so `npm ci` works at the package root (QC non-blocker from last round). Generate with npm; do not hand-write it.

### Console / setup steps (document only — do not perform if they need the console/browser)
In README + the report, list the exact remaining steps, including at least:
1. Enable the Auth provider (email/password and/or email link) on project `ks-board-demo`
2. Create the two allowlisted users (`[email redacted]`, `[email redacted]`)
3. Create a web app if needed and put the public Firebase web config into the shell
4. Create a service-account key for the off-box poller, store it **outside git**, set `GOOGLE_APPLICATION_CREDENTIALS` / documented path
5. Deploy still waits for QC (`DEMO_DEPLOY_DRY_RUN=0` later)

You may retire `server/index.js` / Function entry from the **hosted** path. Local tests for the old password gate may stay if still useful, but hosted deploy must not reference Functions or Secret Manager.

## Git
Small, clear commits on master (e.g. static shell + Auth/rules; poller Admin SDK; deploy-script + tests + lockfile + README). Before each commit and before push:
```
python3 /workspace/ops/rules/rules.py check --bot builder --action commit --repo aninim/Projects --via direct --file /tmp/ks-board-pr1/commit-msg.txt
```
R9 warn is expected; proceed if `allow`. Stop on block / needs_oren / exit 20 or 30.
Push:
```
env -u GITHUB_TOKEN -u GH_TOKEN git -c credential.helper= -c credential.https://github.com.helper='!/usr/local/bin/gh auth git-credential' push origin master
```
Do not edit global `~/.gitconfig`. For `gh`: `env -u GITHUB_TOKEN -u GH_TOKEN gh ...`

Run tests (`npm --prefix ks-board-demo test`, plus rules tests and a root `npm ci` check). Write `/tmp/ks-board-pr1/REPORT-SPARK.md` with: commit SHAs and URLs, test counts, exact remaining console/setup steps, dry-run deploy output, then print it and exit.
