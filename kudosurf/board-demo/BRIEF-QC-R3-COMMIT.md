# Commit and push QC R3 blocker fixes (master only)

Repo: `/workspace/kudosurf/board-demo/aninim-projects` (aninim/Projects, branch master).
rules.py already allowed this commit. Do not deploy. Do not touch [host redacted]. No force-push. No secrets.

1. If needed, set the local git credential helper:
   `git config --local credential.https://github.com.helper '!/usr/local/bin/gh auth git-credential'`
2. Stage ONLY these paths (nothing else — not firestore-debug.log, not secrets/, not anything outside ks-board-demo):
   - ks-board-demo/firestore.rules
   - ks-board-demo/package.json
   - ks-board-demo/server/scripts/poller.js
   - ks-board-demo/server/lib/pin-demo-project.js
   - ks-board-demo/server/test/pin-demo-project.test.js
   - ks-board-demo/test/isolation.test.js
   - ks-board-demo/test/rules/firestore.rules.test.js
3. Commit with this exact message (use `git commit -F /tmp/ks-board-pr1/commit-msg.txt`):

Pin Firestore rules to verified password UIDs (read-only) and hard-pin the poller.

Allowlist only the two demo Auth UIDs, require email_verified and password
sign-in, and deny all client writes. The Chatwoot poller refuses any project
env var or credentials project_id that is not ks-board-demo (including [host redacted]*).
Root npm test now runs the Firestore rules tests as well.

4. Normal push to origin master: `env -u GITHUB_TOKEN -u GH_TOKEN git push origin master`
   Never `--force`. If push is rejected, stop and report.
5. Print the commit SHA and `git status -sb`.
