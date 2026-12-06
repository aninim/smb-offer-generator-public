# Map WhatsApp inbox, theme the board with real Kudo Surf brand, deploy

You are the Cursor agent CLI (`agent -p --trust --model auto --force`). Stay on cursor auto. Do all work yourself. If you cannot complete a step, STOP and report. Do not edit rules.py. Do not use Fable.

rules.py model check already allowed:
`{"verdict":"allow","rule_ids":[],"reasons":[],"warnings":[],"urgent":false}`
(`--bot builder --action model --model cursor-auto --runtime cursor`). You may rerun it.

Hard constraints:
- Repo: `/workspace/kudosurf/board-demo/aninim-projects`, folder `ks-board-demo/`. Start from current master (`cc317412dbdca4b81d4da5a9e82597a3ce9991e8` or later master only).
- Master only: no branches, no PRs, no force-push.
- Project/site `ks-board-demo` ONLY. Never touch `[host redacted]*`. No billing changes.
- Never print secrets (Chatwoot token, passwords, SA keys, ID tokens). Do not `cat` env/SA files. Do not `curl -v` with Authorization.
- Chatwoot env: `/workspace/kudosurf/secrets/chatwoot-cloud.env`
- User passwords (for live sign-in verify only, never print): `/workspace/kudosurf/secrets/ks-board-demo-users.env`
- Poller SA: `/workspace/kudosurf/board-demo/aninim-projects/ks-board-demo/secrets/ks-board-demo-poller-serviceAccount.json`
- Do not delete the 4 fixture tickets.
- Prefer two small master commits: (A) WhatsApp inbox map, (B) theme + logo + LIVE/DEMO badges. Run `python3 /workspace/ops/rules/rules.py check --bot builder --action commit --repo aninim/Projects --via direct --file <msg-file>` before each commit; obey the verdict. Credential helper if needed: `git config --local credential.https://github.com.helper '!/usr/local/bin/gh auth git-credential'`. Push with `env -u GITHUB_TOKEN -u GH_TOKEN git push origin master` (never `--force`).
- Tests: root `npm test` with `JAVA_HOME=/tmp/jdk17/jdk-17.0.13+11-jre` or `$HOME/.local/jre`. If tests fail, STOP and do not commit/deploy.

## 1. Map WhatsApp inbox and restart the poller

Inbox now exists: **'KS WhatsApp (test)', id 156950**, `Channel::Whatsapp`.

- Set `"156950": "whatsapp"` in `server/lib/chatwoot-config.js` (replace `__whatsapp_inbox_id__`). Keep existing: messenger `156878`, instagram `156880`, website `156872`, email `156949`, Channel::* fallback, fixture ids 9001–9003.
- Run `npm test`. If pass, commit (commit A) and push.
- Restart the poller **cleanly, one process only**. Current process (if still up) is pid `2407685` / `2407686` (`node scripts/poller.js`), log `/tmp/ks-board-demo-poller.log`. Stop that tree only (do not kill unrelated node/firebase MCP). Then start `./scripts/run-poller-live.sh` from `ks-board-demo/`. Confirm a single poller pid is alive. Do not wait two full cycles here if time is tight; confirm start line and that it is pinned to `ks-board-demo`. No secrets in the log excerpt.

## 2. Real Kudo Surf theme and logo

Oren (t109u): "spice up the board with KS theme and logo."

**Find the real brand first (do not invent a logo):**
- Search the web for Kudo Surf.
- Check existing research/assets first:
  - Sites already documented: `https://www.kudosurf.com` and `https://www.ksboardriders.com` (see `/workspace/kudosurf/doc-v1/CONTEXT.md`, `/workspace/kudosurf/doc-v1.7/v1.6-live.md`).
  - Saved site copy / fonts: `/workspace/kudosurf/site/` (home.html mentions Montserrat and Archivo from the ksboardriders CDN).
  - Existing logo files (reference only; still download a fresh official file and cite its public URL): `/workspace/kudosurf/site/img/ksb_logo_black.png`, `ksb_logo_white_a1bf31fb-49e1-456f-a513-86b91c3f0b64.png`, `/workspace/kudosurf/deck/logo_black.png`, `logo_white.png`.
- Open the live official site and extract brand colors and fonts from **their** CSS (not guessed). Download the real logo file (svg or png; prefer the header/logo asset they actually use). Save it under `ks-board-demo/public/` (e.g. `public/img/kudo-surf-logo.png` or `.svg`). Note the **source URL** in the ks-board-demo README (and a short comment near the img if useful). The downloaded file is what the board must use.
- If you truly cannot find a real official logo, use a clean "Kudo Surf" wordmark in their fonts/colors and say so clearly. Do not invent a mark or pull a random third-party logo.

**Restyle login gate + board** (tasteful, mobile-friendly, fast; no new frameworks; keep the current HTML/CSS/vanilla JS stack):
- Logo in the board header and on the login page.
- Brand colors on columns/cards (and the gate).
- Channel chips with clear icons and distinct colors for Messenger, Instagram, WhatsApp, Email (Site chat may stay deferred).
- A small **LIVE** vs **DEMO** badge per card from the ticket `origin` field: `live` → LIVE, `seed` (or fixture/demo_tag) → DEMO. Channel chips alone are not enough.
- Do not break Auth, Firestore read-only rules, or leak ticket data on the signed-out gate.
- Isolation tests: do not mention production project `[host redacted]` in new files except where existing allowlists already permit (README/tests). Brand use of the shop name is fine; do not point Firebase config at [host redacted].

Run `npm test` after the theme work. If pass, commit (commit B) and push.

## 3. Deploy and verify live

Deploy is authorized by Oren's earlier go plus this request. There is **no** `rules.py --action deploy`; do not invent one and do not edit rules.py. Use `demo-deploy.sh` guards. If shell/gcloud default project is `[host redacted]`, do not change the global gcloud config; run the script with env pinned to `ks-board-demo`.

From `ks-board-demo/`:

```
DEMO_DEPLOY_DRY_RUN=0 ./scripts/demo-deploy.sh
```

Must deploy only `hosting:demo` + `firestore:rules` to project `ks-board-demo`. If the script would touch another project, STOP.

Then verify:
- `https://ks-board-demo.web.app` returns HTTP 200.
- Sign in as `[email redacted]` (password from the users env file; never print it) via the page or Auth REST + browser. Cards must load. Prefer a screenshot that shows the new logo, theme, channel chips, and LIVE/DEMO badges if both origins are present (fixtures are DEMO; live tickets LIVE if any exist).
- Signed-out view shows no ticket data (login gate only).
- Save screenshots to:
  - `/workspace/kudosurf/board-demo/proof/themed-signed-in.png`
  - `/workspace/kudosurf/board-demo/proof/themed-signed-out.png`
  - a mobile-width signed-in shot, e.g. `/workspace/kudosurf/board-demo/proof/themed-signed-in-mobile.png`
  No password in any frame.

## Report

- CLI / model used
- WhatsApp map commit SHA and poller pid (single process)
- Theme commit SHA
- Logo source URL and the path saved under `public/`
- Brand colors and fonts actually used (from their CSS)
- Deploy result (project, site, URL, hosting+rules)
- HTTP 200, cards loaded for [email redacted], signed-out has no data
- Screenshot paths
- Any problem (e.g. no official logo found; no live tickets yet)
- No secrets
