# BRIEF: PR1 only — KS demo board shell (CLI: Cursor agent CLI, model auto)

You are on Oren's box. Do this work yourself in the checkout at:
`/workspace/kudosurf/board-demo/aninim-board`
(repo `aninim/board`, already cloned). Do not write into `/workspace/consol-board`.

## Goal
Implement **PLAN PR1 only** (Demo Firebase + empty board shell) as defined in
`/workspace/kudosurf/board-demo/PLAN.md` §6 PR1, with Oren's defaults applied.

This is a **plan implementation slice**, not later PRs (no ticket schema, no Chatwoot ingest, no channel wiring, no scorecard, no walkthrough polish).

## Oren's defaults (already decided — do not re-ask)
- Separate Firebase project name: `ks-board-demo` (STUB only — see below)
- Long-lived branch of `aninim/board`: `ks-demo`
- [page redacted] Page for Messenger/IG test (document only; no connect work in PR1)
- Email inbox: `[email redacted]` (document only)
- Replies from Chatwoot only (document only)
- Website widget deferred (do not add it)

## HARD CONSTRAINTS
- **Do NOT create a Firebase project. Do NOT deploy anything. Do NOT run `firebase deploy`. Do NOT call Firebase APIs that create projects, sites, or billing.**
- **Never touch the prod board or project `[host redacted]`.** Do not deploy to it, do not change its live hosting/functions, do not point demo deploys at it, do not use prod secrets.
- **Do not modify `scripts/deploy-guard.cjs` behavior** for the prod board. Prod deploys still go only through that guard.
- **Do not change the root `.firebaserc` default project** (it is `[host redacted]` for prod). Do not add demo targets under the `[host redacted]` project. Demo config lives in an isolated path.
- **Do not copy personal/family hub data** into the demo (no `finance.json`, Meitav, Zaphod personal tabs, account numbers, family names). The demo is a *minimal* password gate + empty Board UI only.
- **No secrets** in the repo, commits, PR body, or docs (no passwords, tokens, API keys, vault refs). Demo gate password is env/secret-manager later; stub the name only.
- **Do not merge.** Do not force-push. **Never commit to `master` or `ks-demo` directly** (except you may have already been given `ks-demo` as a remote branch pointing at current master — do not add commits on `ks-demo` itself). Never checkout-and-commit on `master`.
- Default branch of this repo is **`master`**, not `main`.
- `gh` must be run as: `env -u GITHUB_TOKEN -u GH_TOKEN gh`
- If a step is blocked (no Firebase project, missing creds), stub config, list what's needed in the PR body / a short `hosted/demo/README.md`, and continue with code + tests.

## Git workflow
1. Confirm `origin/ks-demo` exists (created from `master` if it was missing). If it does not exist, create it from `origin/master` and push with `env -u GITHUB_TOKEN -u GH_TOKEN git push -u origin ks-demo` — no force, no commits on master. Then stop writing on `ks-demo`.
2. Create / checkout feature branch `demo/ks-firebase-shell` **from `origin/ks-demo`** (not from a dirty tree).
3. Implement, test, then commit **only on `demo/ks-firebase-shell`**.
4. Open a PR **into `ks-demo`** (base = `ks-demo`, head = `demo/ks-firebase-shell`). Do **not** open the PR against `master`.
5. Do not merge. Do not request or perform a merge.

## What PR1 must contain
Plan text: "Create/configure demo Firebase project + hosting site; copy minimal gate + Board UI wired to demo project; deny-all Firestore rules; deploy script that refuses `[host redacted]`."

Because the Firebase project must not be created in this task, **stub** the config:

1. Isolated demo tree, e.g. `hosted/demo/` (preferred, as the plan says), with:
   - Its own `firebase.json` / `.firebaserc` (or equivalent) pointing at project **`ks-board-demo`** and a hosting site name like `ks-board-demo`. Not nested under project `[host redacted]`.
   - Deny-all Firestore rules (same idea as `hosted/firestore.rules`: client deny-all; Admin SDK later). Do **not** edit prod `hosted/firestore.rules` unless strictly necessary (prefer a copy under the demo path).
   - Minimal gate + empty Board UI wired as a demo app (login page + board shell that can load empty). Reuse patterns from `hosted/server` (gate, login, board tab, `/api` shape) but keep it thin. No finance/Meitav/Zaphod/ops personal data. An empty board is enough; do not implement the KS ticket schema (that's PR2).
   - A short `hosted/demo/README.md`: how to run locally (if possible), how deploy will work later, and a clear **Blocked / needed from Oren or QC** list (create Firebase project `ks-board-demo`, hosting site, IAM, set demo gate password in secret manager / env — no value in git, then run the demo deploy script after QC merge). Also record the decided defaults above.

2. `scripts/demo-deploy.sh` (or similar) that:
   - Uses only the demo firebase config / project `ks-board-demo`.
   - **Refuses** `--project [host redacted]` and refuses if `GCLOUD_PROJECT` / `FIREBASE_PROJECT` / aliased project is `[host redacted]`. Exit non-zero, print a clear error, do not call firebase deploy in that case.
   - Does **not** invoke prod `scripts/deploy-guard.cjs` against the live board URL.
   - Even the happy path should not actually deploy in this PR's verification; the script may exist and be testable, but **you must not run a real deploy**.

3. Tests (keep the diff small, add only what PR1 needs):
   - The demo deploy script fails closed when aimed at `[host redacted]` (unit/shell test; do not need a real firebase login).
   - Isolation: demo config does not use project `[host redacted]` or site `[host redacted]-dashboard`.
   - Existing repo tests must still pass.
   - Local build: run the repo's tests and build (`npm test` and `npm run build` at repo root; `npm test` in `hosted/server` if you touch that tree). If you add demo-local tests, run those too. If a local gate/board smoke can run without Firebase (e.g. existing `hosted/server` test style), do it. Do not require a live demo URL — that is blocked until the project exists. Document that "Health/login on demo URL; empty board loads" is deferred until the project is created and a deploy is approved.

## Process before commit and push
1. Keep the diff small. No drive-by refactors. No secrets.
2. Run repo tests + build locally; fix failures you caused.
3. **Before every commit and before push**, run:
   ```
   python3 /workspace/ops/rules/rules.py check --bot builder --action commit --repo aninim/board --via direct --file /tmp/ks-board-pr1/commit-msg.txt
   ```
   Put the commit message in that file first. R9 may warn (private repo commits prefer a cloud agent) — that is expected because Oren ordered this work through the Cursor agent CLI; proceed if verdict is `allow` (warnings ok). If verdict is `block` or `needs_oren` or exit 20/30, **STOP**, do not commit or push, and report the checker output.
4. Commit on `demo/ks-firebase-shell` only. Then push that branch (no force) with `env -u GITHUB_TOKEN -u GH_TOKEN git push -u origin demo/ks-firebase-shell`.
5. Open the PR with `env -u GITHUB_TOKEN -u GH_TOKEN gh pr create --base ks-demo --head demo/ks-firebase-shell ...`. PR body must include: what landed, test/build results, isolation notes, blocked Firebase project creation / deploy, and "QC reviews before merge — do not merge yet."
6. Write a short report to `/tmp/ks-board-pr1/REPORT.md` with: PR URL, files changed, test/build results, anything blocked, and stop.

## Done when
- PR is open against `ks-demo`, not merged.
- No Firebase project created, no deploy performed.
- Tests/build ran, rules-check ran, no secrets committed.
Print the PR URL and a 5-line summary, then exit.

## GitHub auth on this box
`gh` lives at `/usr/local/bin/gh`. Global git credential helper points at a missing `/usr/bin/gh`. Do **not** edit global `~/.gitconfig`. For every `git fetch`/`git push`/`git ls-remote` against GitHub, use:
```
env -u GITHUB_TOKEN -u GH_TOKEN git -c credential.helper= -c credential.https://github.com.helper='!/usr/local/bin/gh auth git-credential' <command>
```
For `gh` itself: `env -u GITHUB_TOKEN -u GH_TOKEN gh ...`
`origin/ks-demo` is already pushed and currently points at the same commit as `origin/master` (`eee54d9`). Start your feature branch from `origin/ks-demo`. You may set the same helper as a **local** (repo-only) git config if useful.
