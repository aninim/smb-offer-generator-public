# BRIEF: ks-board-demo style + Chatwoot intake (Spark)
CLI: Cursor agent CLI (`agent -p --trust --model auto --force`). Do this work yourself.

Checkout: `/workspace/kudosurf/board-demo/aninim-projects` (aninim/Projects, branch **master** only).
Do not write to `/workspace/consol-board` or `/workspace/kudosurf/board-demo/aninim-board`.
Do not commit, branch, or push on `aninim/board`.

Plan: `/workspace/kudosurf/board-demo/PLAN.md` — start the **schema + ingest** steps (PLAN §§1–2 / former PR2+PR3 data path). Scorecard and live channel connect stay out of scope.

## Already done (do not redo, do not undo)
- Firebase project **`ks-board-demo`** already exists (project number `369833829472`). Display name "KS Board Demo".
- **Spark / no billing:** `billingEnabled: false`, no billing account. **Do not enable billing. Do not upgrade to Blaze. Do not link a billing account.**
- Default Hosting site already exists: site id **`ks-board-demo`**, URL `https://ks-board-demo.web.app`. Do not create another site.
- **Do not deploy** (`firebase deploy`, `DEMO_DEPLOY_DRY_RUN=0`, Hosting, Functions, or Firestore). Deploys wait for QC.
- Never use or change project **`[host redacted]`**. If a CLI has a current project of `[host redacted]`, do not `use` or `config set` it; always pass `--project ks-board-demo` if you must call firebase/gcloud at all (read-only is enough — config already matches).
- Stub config already points at project+site `ks-board-demo`. Only change it if you find a mismatch.
- Existing tree under `ks-board-demo/` (gate, empty board, deny-all rules, deploy script that refuses `[host redacted]`) stays the base. Extend it.

## 1) Visual style — THIS TEMPLATE ONLY
Use the single file:
`/workspace/kudosurf/board-demo/template/greenhouse-board-fixed.html`
(167 KB, copied from Oren’s Drive). This is the latest Greenhouse board look.

**Do not** take style from `aninim/board` master or from `/workspace/video/board-film/stills/`. Those are the wrong source.

Take **only CSS and markup patterns** into `ks-board-demo`:
- Palette and tokens (`:root` vars: sage `#e9ebe5`, olive `#4c4e40`, leaf `#8caa50`, card/column surfaces, channel colors, type stacks).
- Typography: Gotu (headings), Crimson Pro (body), Helvetica Neue (labels/controls). You may link Google Fonts for Gotu + Crimson Pro.
- Layout patterns: olive header band, tabs, intake tiles, stage tabs, board columns/lanes, cards, chips, drawer/detail if useful.
- Adapt channels for KS: **email, WhatsApp, Messenger, Instagram** (template has Bookings/Website — do not keep Bookings as a KS channel; website widget is deferred).
- Adapt columns to the plan: `new` → `owned` → `waiting` → `follow_up` → `done`.
- Wordmark / tagline must say this is the Kudo Surf **demo** board, not Greenhouse.

**Strip all Greenhouse data:** no venue name as the product title if it would look like the live Greenhouse board, no guest/staff names, no contacts, phones, emails, booking details, or copy from the template HTML/JS data. Rebuild the board chrome as empty or with clearly fake KS-demo placeholders only if needed for layout (prefer empty + test fixtures).

**Do not commit** `greenhouse-board-fixed.html` or the `template/` directory into aninim/Projects. Extract what you need into `ks-board-demo` CSS/HTML/JS.

In `ks-board-demo/README.md` add a short **“Style reused from template”** list (which CSS tokens, fonts, and layout pieces you copied). The final report must include the same list.

## 2) Ticket schema + Chatwoot ingest (Spark-safe)
Implement the ticket/conversation record from PLAN §1 and a single ingest path from PLAN §2 for **email, WhatsApp, Messenger, Instagram**.

- Chatwoot Cloud account **`197369`**.
- Messenger inbox id **`156878`** (put in demo config). Other inbox ids (email / WhatsApp / Instagram) are not known yet — leave them in a config map as placeholders, keyed so they can be filled later without code forks. Channel must still be resolvable in tests via the map (and via fixtures that set inbox ids).
- **API token is not created yet.** Read it from an env var (e.g. `CHATWOOT_API_TOKEN`). Never commit the value, never write it into fixtures, README examples, or logs. If unset, poller/client must fail closed with a clear error (no crash loop).
- **Webhook hosting must work on Spark.** Cloud Functions / a hosted HTTPS webhook on Firebase **needs Blaze**. **Do not upgrade. Do not deploy a Function.** Choose the simplest Spark-safe option and document why in the README. Recommended:
  - A **pure ingest library** (normalize Chatwoot webhook/API payloads → upsert ticket by `cw_conversation_id`; mapping rules from the plan).
  - **Tests on recorded sample payloads** (synthetic fixtures you write for the four channels: email, WhatsApp, Messenger, Instagram). No real customer PII.
  - A **local poller or the existing `dev.js` gate proxy** that, when the token is set, can pull conversations from the Chatwoot API (account 197369) and upsert into the in-memory board used by local dev. Client-side poll of Chatwoot with the token in the browser is **not** OK (it would leak the token).
  - Document clearly: a public Cloud Function webhook is **blocked pending Blaze / QC**; Spark path is library + local/dev poll or proxy.
- Replies stay Chatwoot-only (do not build board → Chatwoot send).
- Website widget still deferred.
- Keep existing isolation tests (no project `[host redacted]`, no site `[host redacted]-dashboard` in config). Demo deploy script must still refuse `[host redacted]`.
- Existing gate/login/session tests should still pass (restyle may change markup; update selectors if needed).

## Git workflow (master only)
- Small, clear commits on **`master`** of aninim/Projects. Suggested split:
  1. Restyle the demo board from the template CSS/markup (no Greenhouse data, no template file in git).
  2. Ticket schema + fixture payloads + ingest mapper tests.
  3. Spark-safe poller/proxy + README (style reuse list, Firebase project+site exist on Spark, no deploy, token env, Blaze blocked for hosted webhook).
- **No feature branches. No PRs.** Never force-push. Do not rewrite `07daefa` or the earlier PR1 commits; only fast-forward.
- Before every commit and before push, write the message to `/tmp/ks-board-pr1/commit-msg.txt` and run:
  ```
  python3 /workspace/ops/rules/rules.py check --bot builder --action commit --repo aninim/Projects --via direct --file /tmp/ks-board-pr1/commit-msg.txt
  ```
  R9 warn is expected (proceed if `allow`). If block / needs_oren / exit 20 or 30, STOP and report.
- Push with:
  ```
  env -u GITHUB_TOKEN -u GH_TOKEN git -c credential.helper= -c credential.https://github.com.helper='!/usr/local/bin/gh auth git-credential' push origin master
  ```
  Do not edit global `~/.gitconfig`. For `gh`: `env -u GITHUB_TOKEN -u GH_TOKEN gh ...`
- Run the package tests (`npm --prefix ks-board-demo test`) and fix failures you cause.
- Write `/tmp/ks-board-pr1/REPORT.md` with: Firebase project id + site URL, commit SHAs and GitHub URLs, test results, style parts reused, what’s blocked (Chatwoot API token, Blaze/webhook, deploys, unknown inbox ids), then print it and exit.

## Done when
- Style is visibly based on the Drive template (tokens, type, header/intake/columns/cards), with no Greenhouse data and no template file committed.
- Schema + ingest mapper + four-channel fixture tests exist; Spark-safe poll/proxy documented and/or implemented for local dev.
- Commits are on `origin/master`. No deploy, no Blaze, no secrets, no `[host redacted]` touch.

## 3) Kudo Surf chip set (Oren t89u — required, do not keep Greenhouse chips)

Keep the **chip look and spacing exactly** as in the template CSS (copy these rules, do not restyle):
- `.chips` flex wrap, `gap: 6px`
- `.chip` height 23px, padding 0 9px, gap 5px, radius 999px, font 500 11.5px `var(--meta)`, border + background as in the template
- `.chip .ci` for the icon slot; `.chip.tint` for tinted chips; tighter `.card .chip` padding (0 6px, gap 4px, font-size 11px) as in the template
- Channel chips use the template `chChip` pattern: color via `--c` + icon in `.ci` + label

**Replace** the Greenhouse status, role, and type chips entirely. Do not ship chips for Approved, Saved to answers, Events mgr, Spa team, Boat ops, Concierge, Duty mgr, Night guard, booking types, or other venue roles.

### Final chip set to implement

**Channel chips** (intake tiles + card source chips), each with its own color and icon in the template chip style:
| Channel | Notes |
|---|---|
| Email | use template `--ch-email` + mail icon |
| WhatsApp | use template `--ch-whatsapp` + WhatsApp-style icon |
| Messenger | add `--ch-messenger` (new token, same chip style; a distinct color that still fits the sage/olive/leaf palette — do not reuse Bookings) + Messenger-style icon |
| Instagram | use template `--ch-instagram` + IG-style icon |
| Site chat | optional / **disabled** in the UI (visible in the intake row but clearly disabled/muted; website widget is deferred). You may reuse `--ch-website` for its color. |

**Topic chips** (one per ticket, from the plan’s shop topics):
Surfboard / Rental / Lesson / Gear / Other

**Status chips** (ticket status; this is the set Oren wants on the cards — use these labels, not Greenhouse ones):
New / Qualifying / Warm lead / Handed to staff / Closed won / Closed lost

**Owner chips** for staff (who owns the ticket). Use clearly fake KS-demo staff labels or Unassigned — never Greenhouse role names or real people from the template.

Document this exact chip set in `ks-board-demo/README.md` and in `/tmp/ks-board-pr1/REPORT.md` (the final report must list the chip set).
