# BRIEF: QC should-fixes for ks-board-demo (before any deploy)
CLI: Cursor agent CLI (`agent -p --trust --model auto --force`). Do this work yourself.

Checkout: `/workspace/kudosurf/board-demo/aninim-projects` (aninim/Projects, **master** only).
HEAD should already be `94a405c` (style + schema + Spark poller already pushed). Do not rewrite those commits. Do not start the style/ingest work over.

QC passed `d1cff77` with should-fixes that must land **before any deploy**. Implement them now, as one or two small commits on master, then push (normal, never force). No branches, no PRs, no deploy, no Blaze, no `[host redacted]` project changes, no writes to `aninim/board`.

## Fixes required

### 1) Harden `ks-board-demo/scripts/demo-deploy.sh`
Current script only exact-matches project id `[host redacted]` on a few env vars and the `.firebaserc` *default* field. QC wants:

- **Resolve `.firebaserc` aliases**, *or* refuse if the string `[host redacted]` appears **anywhere** in `.firebaserc` (aliases, project values, targets, site ids). If default is e.g. `prod` and `projects.prod` is `[host redacted]`, that must be refused.
- **Reject `[host redacted]*` hosting site ids** (e.g. `[host redacted]-dashboard`, `[host redacted]-brain-dump`, `[host redacted]-flow-*`), not only the exact project id.
- Also check **`CLOUDSDK_CORE_PROJECT`** (in addition to existing `GCLOUD_PROJECT` / `FIREBASE_PROJECT` / `GOOGLE_CLOUD_PROJECT` / `--project`).
- Comparisons must be **case-insensitive** (uppercase `[page redacted]` must be refused).
- A **malformed / unreadable `.firebaserc`** must fail closed (non-zero), not be skipped.

Do not invoke prod `deploy-guard.cjs`. Do not run a real `firebase deploy`. Keep default dry-run.

### 2) `.gitignore`
In `ks-board-demo/.gitignore` (and server gitignore if appropriate) add:

- `.firebase/`
- `*serviceAccount*.json`
- `*-firebase-adminsdk-*.json`
- `.runtimeconfig.json`

Do not commit any of those files.

### 3) Tests + lockfile
Extend `ks-board-demo/test/demo-deploy.test.js` (and isolation tests if needed) to cover:

- uppercase (`[page redacted]`, mixed case)
- `[host redacted]-flow-*` (and similar `[host redacted]*` site/project forms)
- `GOOGLE_CLOUD_PROJECT` (if not already tested) and `CLOUDSDK_CORE_PROJECT`
- a **bad / unparseable `.firebaserc`**
- the **alias case** (`.firebaserc` default alias pointing at `[host redacted]`)

All existing tests must still pass.

**Commit a `package-lock.json`** so `npm ci` works (root `ks-board-demo/` and/or `ks-board-demo/server/` — whichever `npm ci` needs for the existing test scripts). Generate it with npm; do not hand-write it. Verify `npm ci` then `npm test` (from the right prefix) succeed.

### 4) Flag the login throttle (do not “fix” spoofing now)
The login throttle in `server/gate.js` uses the first `X-Forwarded-For` hop (spoofable). QC says this is **fine for the empty demo**, but **flag it before real data**. Add a short, clear warning in `ks-board-demo/README.md` (and a code comment next to the throttle key if there isn’t one): not safe to rely on once the board holds real messages. Do not change throttle behavior in this pass.

## Git
- Before each commit and before push:
  ```
  python3 /workspace/ops/rules/rules.py check --bot builder --action commit --repo aninim/Projects --via direct --file /tmp/ks-board-pr1/commit-msg.txt
  ```
  R9 warn is expected; proceed if `allow`. Stop on block / needs_oren / exit 20 or 30.
- Push:
  ```
  env -u GITHUB_TOKEN -u GH_TOKEN git -c credential.helper= -c credential.https://github.com.helper='!/usr/local/bin/gh auth git-credential' push origin master
  ```
  Do not edit global `~/.gitconfig`. Never force-push. Fast-forward only.
- Write `/tmp/ks-board-pr1/REPORT-QC.md` with: new commit SHAs and GitHub URLs, test + `npm ci` results, a short list of what the guard now refuses, the X-Forwarded-For flag, then print it and exit.

## Still blocked (do not do)
No Firebase deploy. No Blaze upgrade. No Chatwoot token in git. No template HTML in git.
