# BRIEF: PR1 KS demo shell — commit on aninim/Projects master
CLI: Cursor agent CLI (`agent -p --trust --model auto`). Do this work yourself.

Checkout (already cloned): `/workspace/kudosurf/board-demo/aninim-projects`
Repo: `https://github.com/aninim/Projects` (private). Default branch: **`master`**.
Source to copy from (READ ONLY): `/workspace/kudosurf/board-demo/aninim-board` (aninim/board). Do not write, commit, branch, or push there. Do not write into `/workspace/consol-board`.

Plan: `/workspace/kudosurf/board-demo/PLAN.md` §6 PR1 only.

## Goal
Implement PR1 (demo Firebase stub + empty board shell) under **`ks-board-demo/`** in aninim/Projects. Commit **directly to `master`** as several **small, clear commits**, then push (normal push, never force). **No feature branches. No PRs. Do not merge anything** (there is no PR). QC will review the commits after the fact.

## Oren's defaults (already decided)
- Firebase project name (stub only): `ks-board-demo`
- Messenger/IG test Page: [page redacted] (document only; no connect work in PR1)
- Email inbox: `[email redacted]` (document only)
- Replies from Chatwoot only (document only)
- Website widget deferred (do not add it)

## HARD CONSTRAINTS
- **Do not commit, push, branch, or open PRs on `aninim/board`.** A leftover remote branch `ks-demo` (sha `eee54d90a8b2dd65b4b1b7b3c5fe04df3711af7f`, same as board master) already exists there — leave it; do not delete, force-push, or add commits.
- **Do NOT create a Firebase project. Do NOT deploy. Do NOT run `firebase deploy`. Do NOT call Firebase APIs that create projects, sites, or billing.**
- **Never touch prod project `[host redacted]` or the live board.** Demo config must not use project `[host redacted]` or site `[host redacted]-dashboard`.
- **Copy only what you need** from aninim/board (minimal password gate + empty Board UI patterns, deny-all Firestore rules idea, `/api` shape). **No secrets. No personal/family hub data** (no `finance.json`, Meitav, Zaphod personal tabs, account numbers, family names, prod `.firebaserc`, prod deploy-guard wired to the live URL).
- Keep the existing root `README.md` (it already says: "External/client projects, one subfolder each"). You may add a single short bullet pointing at `ks-board-demo/`; do not rewrite the repo.
- No secrets in commits, docs, or messages (no passwords, tokens, API keys, vault refs). Stub secret *names* only.
- Never force-push. Never rewrite `07daefa` (the initial README commit). Only fast-forward `master`.
- `gh` / git: see auth section below.
- If Firebase project creation is required for a live URL, stub config and list what's needed in `ks-board-demo/README.md`.

## What to build (PR1 only — no schema/ingest/scorecard/channels)
Put everything under `ks-board-demo/`:

1. Stub Firebase config (`firebase.json` / `.firebaserc` or equivalent) for project **`ks-board-demo`** and hosting site `ks-board-demo`. Not under project `[host redacted]`.
2. Deny-all Firestore rules (client deny-all; Admin SDK later).
3. Minimal gate + empty Board UI (login + board shell that can load empty). Reuse patterns from `aninim-board/hosted/server` (gate, login, board tab) but keep it thin. Empty board is enough; do not implement the KS ticket schema (PR2).
4. `scripts/demo-deploy.sh` (under the subfolder) that:
   - Uses only project `ks-board-demo`.
   - **Refuses** `--project [host redacted]` and refuses if `GCLOUD_PROJECT` / `FIREBASE_PROJECT` / aliased project is `[host redacted]`. Exit non-zero, clear error, do not call firebase deploy in that case.
   - Does not invoke prod `scripts/deploy-guard.cjs` against the live board.
   - You must not run a real deploy, even on the happy path. Tests may invoke the script in a dry/refusal mode.
5. Tests: deploy script fails closed on `[host redacted]`; isolation test that demo config does not mention project `[host redacted]` or site `[host redacted]-dashboard`; any local gate/board smoke that can run without Firebase. Run them. No live demo URL is required (blocked until the project exists).
6. `ks-board-demo/README.md`: how to run locally, how deploy will work later, decided defaults, and a clear **Blocked / needed from Oren or QC** list (create Firebase project `ks-board-demo`, hosting site, IAM, set demo gate password in secret manager / env — no value in git — then run the demo deploy script after QC review).

Keep the tree self-contained under `ks-board-demo/` (its own package.json/tests if needed). Do not add the full board PWA, portfolio scanner, or prod hosting targets.

## Git workflow (master only)
1. Work on local `master` in `/workspace/kudosurf/board-demo/aninim-projects`, tracking `origin/master`.
2. Make **small, clear commits** (example split, adjust if cleaner):
   - stub Firebase config + deny-all rules + deploy script + tests that it refuses `[host redacted]`
   - minimal gate + empty board UI + local tests
   - README / blocked list (and optional one-line root README pointer)
3. **Before every commit and before push**, write the commit message to `/tmp/ks-board-pr1/commit-msg.txt` and run:
   ```
   python3 /workspace/ops/rules/rules.py check --bot builder --action commit --repo aninim/Projects --via direct --file /tmp/ks-board-pr1/commit-msg.txt
   ```
   R9 may warn (cloud agent preferred) — expected, because Oren ordered the Cursor agent CLI; proceed if verdict is `allow`. If `block` / `needs_oren` / exit 20 or 30, **STOP**, do not commit or push, report the checker output.
4. Push `master` with a normal (non-force) push using the git auth command below.
5. Write `/tmp/ks-board-pr1/REPORT.md` with: repo URL, each commit SHA and GitHub commit URL, what each commit contains, test results, anything blocked. Then print that report and exit.

## GitHub auth on this box
`gh` is `/usr/local/bin/gh`. Global git credential helper points at missing `/usr/bin/gh`. Do **not** edit global `~/.gitconfig`. For every `git fetch`/`git push`/`git ls-remote`:
```
env -u GITHUB_TOKEN -u GH_TOKEN git -c credential.helper= -c credential.https://github.com.helper='!/usr/local/bin/gh auth git-credential' <command>
```
For `gh`: `env -u GITHUB_TOKEN -u GH_TOKEN gh ...`
Local repo credential helper may already be set to `/usr/local/bin/gh`.

## Done when
- PR1 files are on `origin/master` under `ks-board-demo/`, as small commits, not force-pushed.
- No branches or PRs created. No Firebase project, no deploy, nothing pushed to aninim/board.
- rules-check ran; no secrets committed.
