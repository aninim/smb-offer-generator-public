# BRIEF: commit public Firebase web config for ks-board-demo
CLI: Cursor agent CLI (`agent -p --trust --model auto --force`). Do this work yourself.

Checkout: `/workspace/kudosurf/board-demo/aninim-projects` (aninim/Projects, **master** only).
No branches, no PRs, never force-push, do not rewrite earlier commits. Do not deploy. Do not touch `[host redacted]` or `aninim/board`.

## Task
Replace the `YOUR_*` placeholders in `ks-board-demo/public/js/firebase-config.js` with the **public** Firebase web app config already created for project `ks-board-demo` (this is client-side Firebase config — not a service-account private key, not Auth passwords).

Use exactly these values from the official `firebase apps:sdkconfig` output (also in `/tmp/ks-board-pr1/web-sdkconfig.json`):

```
apiKey: "AIza[REDACTED]"
authDomain: "ks-board-demo.firebaseapp.com"
projectId: "ks-board-demo"
storageBucket: "ks-board-demo.firebasestorage.app"
messagingSenderId: "369833829472"
appId: "1:369833829472:web:66e01018090f658d188f05"
```

Keep the existing module shape (`export const firebaseConfig` and `isConfigStubbed()`). After the change, `isConfigStubbed()` must return false. Do not add any service-account JSON, passwords, or Chatwoot tokens. Do not commit anything under `ks-board-demo/secrets/` or `/workspace/kudosurf/secrets/`.

If README still says the web config is stubbed / YOUR_* placeholders, update that one sentence to say the public web config is filled in and Auth users/provider are set up in the project (still: deploy waits for QC; poller key stays outside git).

## Git
One small commit on master. Before commit and push, write the message to `/tmp/ks-board-pr1/commit-msg.txt` and run:
```
python3 /workspace/ops/rules/rules.py check --bot builder --action commit --repo aninim/Projects --via direct --file /tmp/ks-board-pr1/commit-msg.txt
```
R9 warn is expected; proceed if `allow`. Stop on block / needs_oren / exit 20 or 30.
Push:
```
env -u GITHUB_TOKEN -u GH_TOKEN git -c credential.helper= -c credential.https://github.com.helper='!/usr/local/bin/gh auth git-credential' push origin master
```
Do not edit global `~/.gitconfig`.

After push, confirm `git status` does **not** include `ks-board-demo/secrets/*.json` (must stay ignored). Write `/tmp/ks-board-pr1/REPORT-SETUP.md` with the commit SHA and URL, then print it and exit. No secret values in the report.
