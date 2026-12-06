# ks-board-demo

Kudo Surf **demo** owner board. Lives under `aninim/Projects` so production `aninim/board` and production Firebase stay untouched.

| Item | Value |
|---|---|
| Firebase project | `ks-board-demo` (Spark / **no billing** — do not upgrade to Blaze) |
| Hosting site | `ks-board-demo` → https://ks-board-demo.web.app |
| Chatwoot account | `197369` |
| Inbox ids | Messenger `156878`, Instagram `156880`, Website `156872`, Email `156949`, WhatsApp `156950` |
| Replies | Chatwoot UI only |
| Website widget | Live inbox `156872` (Site chat tile enabled) |

## Architecture (Spark-safe)

| Layer | What |
|---|---|
| **Hosting** | Static board shell under `public/` (SPA rewrite → `index.html`). **No Cloud Functions. No Secret Manager.** |
| **Auth** | Firebase Auth email/password (or email-link). Allowlist enforced in **Firestore rules** + client UX. |
| **Data** | Tickets only in Firestore (`tickets` collection). Same ticket shape as `server/lib/ticket-schema.js`. |
| **Poller** | Off-Firebase (box / local). `CHATWOOT_API_TOKEN` from env; Admin SDK writes via a service-account key **outside git**. |

Allowlisted emails (rules + shell):

- `[email redacted]`
- `[email redacted]`

The static shell **may be public**. It must never contain ticket data, Chatwoot tokens, gate passwords, or service-account keys. The Firebase *web* config (`apiKey`, `projectId`, `authDomain`, `appId`) is OK in the client once filled in — it is not a secret.

## Brand (from live KS Boardriders CSS)

Official shop: https://www.ksboardriders.com (same store as https://www.kudosurf.com).

- **Logo (header asset they use):** black `https://www.ksboardriders.com/cdn/shop/files/ksb_logo_black.png` → saved as `public/img/kudo-surf-logo.png`; white variant `…/ksb_logo_white_a1bf31fb-49e1-456f-a513-86b91c3f0b64.png` → `public/img/kudo-surf-logo-white.png`
- **Fonts (from their CSS):** Archivo (headings), Montserrat (body / logo / nav)
- **Colors:** calm light-grey palette — text `#2f3337`, page `#f4f4f5`, cards `#ffffff`, header `#e9eaec`, active chip / primary button `#dfe1e4` with dark grey text (no black surfaces). KS accent `#f13e3e` only for small marks (unread dot, focus ring, header rule); leaf `#60a57e`, ok `#108043`
- **Channel chips:** Messenger `#0084ff`, Instagram `#e1306c`, WhatsApp `#25d366`, Email `#5b6b7c`, Site chat (CSS `--ch-website`)
- **Card origin badges:** `origin: live` → LIVE; `origin: seed` / `demo_tag` → DEMO

Layout: one filter row (`Done | All | channel chips … topic dropdown | Owner overview`), then Open / Waiting / Reminder columns on the left 2/3 and the reading pane on the right 1/3, full width. Statuses map `new`/`owned` → Open, `waiting` → Waiting, `follow_up` → Reminder; `done` is the Done chip, not a column. Proof shots: `python3 ../../shots/take-shots.py` (serves `shots/preview.html` with the demo story cards).

### KS chip set

| Kind | Values |
|---|---|
| **Channels** | Email (`--ch-email`), WhatsApp (`--ch-whatsapp`), Messenger (`--ch-messenger`), Instagram (`--ch-instagram`), Site chat (`--ch-website`) |
| **Topics** | Surfboard / Rental / Lesson / Gear / Other |
| **Status** | New / Qualifying / Warm lead / Handed to staff / Closed won / Closed lost |
| **Owners** | Unassigned / Alex (demo) / Sam (demo) / Jordan (demo) — never Greenhouse role names |

## Local run

### Hosted-path preview (static + Auth)

Serve `public/` — public web config is filled in and Auth users/provider are set up on the demo project (deploy still waits for QC; poller key stays outside git). Prefer Firebase Hosting emulator or any static file server.

### Local password-gate preview (optional, not deployed)

```bash
cd ks-board-demo/server
DEMO_GATE_PASSWORD='local-only-password' npm run dev
```

Open `http://127.0.0.1:8099/login`. Board loads from in-memory `GET /api/board`.

**Login throttle caveat:** failed-login throttling keys on the first `X-Forwarded-For` hop (spoofable). Acceptable for this empty demo; **do not rely on it once the board holds real messages** — tighten before production-like data.

### Off-box Chatwoot → Firestore poller

```bash
# From ks-board-demo/ (preferred helper; single instance + 0600 lock/log)
./scripts/run-poller-live.sh
```

Reply sending stays **OFF** by default. The helper captures `KS_REPLY_SEND_OPERATOR` from the caller env **before** loading the Chatwoot env file, then sources that file in a subshell that only exports Chatwoot/Firebase poller vars (so `KS_REPLY_SEND*` lines in the file never enter the process). Enable only with an explicit operator flag: `./scripts/run-poller-live.sh --enable-send` or `KS_REPLY_SEND_OPERATOR=1 ./scripts/run-poller-live.sh`.

```bash
# Manual start (see .env.example for names only)
export CHATWOOT_API_TOKEN='…'
export GOOGLE_APPLICATION_CREDENTIALS="$PWD/secrets/ks-board-demo-sa.json"
npm run poller
```

If `CHATWOOT_API_TOKEN` is unset, the poller **fails closed**. Never put the token or the service-account JSON in git or the static bundle.

### Seed synthetic fixtures only (do not run against live/prod)

```bash
export GOOGLE_APPLICATION_CREDENTIALS="$PWD/secrets/ks-board-demo-sa.json"
export FIREBASE_PROJECT=ks-board-demo
export KS_BOARD_SEED_CONFIRM=1
npm run seed:fixtures
```

Uses `server/fixtures/chatwoot/*.json` only — not live Chatwoot, not prod data.

```bash
cd ks-board-demo && npm ci && npm test && npm run test:rules
```

## Spark-safe intake (why no hosted webhook)

A public HTTPS Cloud Function webhook on Firebase **requires Blaze**. This demo stays on **Spark** (`billingEnabled: false`). Do **not** enable billing, upgrade to Blaze, or deploy a Function webhook until QC says so.

**Spark path (implemented):**

1. Pure ingest library: `server/lib/chatwoot-ingest.js` (normalize → upsert by `cw_conversation_id`)
2. Tests on synthetic fixtures for email / WhatsApp / Messenger / Instagram (`server/fixtures/chatwoot/`)
3. Off-box poller + Admin SDK Firestore store (`server/scripts/poller.js`, `server/lib/firestore-board-store.js`)
4. Static Hosting shell with Firebase Auth allowlist + Firestore rules (no Functions rewrite)

Inbox → channel map: `server/lib/chatwoot-config.js` — website `156872`, messenger `156878`, instagram `156880`, email `156949`, whatsapp `156950`.

`server/index.js` (2nd-gen `demogate` + Secret Manager) is **retired from the hosted path**. Hosting deploys static files only.

## Deploy later (after QC — do not deploy now)

Use only `scripts/demo-deploy.sh`. It refuses production project `[host redacted]` / any `[host redacted]*` site or project id (case-insensitive), scans `.firebaserc` aliases/targets, does not call prod deploy-guard, and defaults to dry-run. Deploys **`hosting:demo,firestore:rules` only** (no `functions`).

```bash
./scripts/demo-deploy.sh                          # dry-run
# DEMO_DEPLOY_DRY_RUN=0 ./scripts/demo-deploy.sh  # only after QC
```

Env / secret **names** only (values never in git):

- `CHATWOOT_API_TOKEN` (off-box poller — never in the browser)
- `GOOGLE_APPLICATION_CREDENTIALS` (path to ignored service-account JSON under `secrets/` or elsewhere)
- `DEMO_GATE_PASSWORD` / `BOARD_BOT_TOKEN` (local gate preview only; not used by hosted Spark shell)

## Console / setup steps (document only — do not skip QC)

1. **Enable Auth provider** on project `ks-board-demo`: Email/Password and/or Email link (passwordless) in Firebase console → Authentication → Sign-in method.
2. **Create allowlisted users**: `[email redacted]` and `[email redacted]` (Authentication → Users). Set passwords out-of-band; do not commit them.
3. **Web app config** — public SDK values are in `public/js/firebase-config.js` (not a service-account private key).
4. **Service account for the poller**: Project settings → Service accounts → Generate new private key. Store **outside git** (e.g. `ks-board-demo/secrets/ks-board-demo-sa.json`, already gitignored). Set `GOOGLE_APPLICATION_CREDENTIALS` to that path.
5. **Deploy still waits for QC** — keep `DEMO_DEPLOY_DRY_RUN=1` until approved, then `DEMO_DEPLOY_DRY_RUN=0 ./scripts/demo-deploy.sh`.

## Blocked / pending

1. **Chatwoot API token** — not created yet; set `CHATWOOT_API_TOKEN` in env when ready
2. **Hosted webhook / Blaze** — blocked on Spark; no Function deploy for ingest
3. **Poller service account** — keep SA JSON outside git; see step 4 above
4. Scorecard view + live channel connect — out of scope for this chunk

## Out of scope (later)

Scorecard UI, live Meta/email inbox connect checklist, board → Chatwoot send, website widget, production `[host redacted]`.
