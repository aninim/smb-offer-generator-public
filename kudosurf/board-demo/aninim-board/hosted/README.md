# dashboard/ — personal hub, behind a password

One Firebase Hosting site (`[host redacted]-dashboard` → `[host redacted]`), one page, several
boards behind a tab bar. The boards are static files, but they are **not** served as static
Hosting files any more: everything goes through a Cloud Function that checks a password
first. See [Auth model](#auth-model) for why, and [Deploy](#deploy) for what that costs.

## Layout

```
dashboard/
├── public/          ← what Hosting serves with no password. Keep it boring.
│   └── robots.txt
└── server/          ← the Cloud Functions codebase (firebase.json → functions.source)
    ├── index.js     Cloud Function entrypoint: binds the DASHBOARD_PASSWORD secret
    ├── gate.js      The gate. Auth + static serving, no framework, no Firebase import
    ├── board/       Task board on Firestore: schema + /api/board (see ../BOARD-FIRESTORE.md)
    ├── tools/       import-board.js, board-flags.js, backup-to-git.sh. Not deployed
    ├── dev.js       Local server, same gate, throwaway password from the environment
    ├── login/       The public login page
    ├── test/        npm test
    └── private/     ← the hub. Only gate.js can read this
```

`private/` is the hub as it was before the gate, unchanged in the browser — every path in it
is relative, and the gate serves it back at the site root.

| Path under `private/` | What it is |
|------|-----------|
| `board/` | Board tab (first tab): `board.js` + `board.css`, talks to `/api/*`. |
| `index.html` | Hub shell: tab bar + one `<section class="hub-panel">` per board. The Meitav board is markup here. |
| `hub.css` | Everything the hub renders, including Workflows. The legacy health page under `ops/` keeps its own stylesheet. |
| `hub.js` | Tab router (URL hash + `localStorage`, arrow-key navigation). `#ops` and `#more` rewrite to `#workflows`. |
| `finance.js` | Renders the My Finance board from `data/finance.json` and `data/track-menu.json`. |
| `data/finance.json` | The finance book: accounts, Oren's house totals, 2026 returns, track switches, firm comparison, open items. |
| `data/track-menu.json` | CMA track menu (Aug 2026): one group per house and product. |
| `meitav.js` | Allocation scenario switcher for the Meitav board. |
| `img/meitav/*.png` | Pre-rendered allocation pies and the sleeve comparison chart. |
| `zaphod.js` | Renders the Zaphod board from `data/zaphod.json`. |
| `data/zaphod.json` | Routines, bot usage, outliers and rules for the Zaphod tab. |
| `workflows.js` | Renders the Workflows board from `data/workflows.json`, including deployments. |
| `data/workflows.json` | Workflow items plus the Ours / Clients deployment list. |
| `ops/` | Static read-only copy of the MeBot / MeClaw dashboard. The Workflows footer links it as Legacy health. |

The weekly Monday **Token hygiene cleanup** run regenerates `data/zaphod.json` and `data/workflows.json` through a data-only PR.

Tabs are addressable: `#board` (default), `#workflows`, `#zaphod`, `#finance`, `#meitav`.
`#ops` and `#more` open Workflows. The Board tab reads/writes Firestore through `/api/*` —
see [BOARD-FIRESTORE.md](BOARD-FIRESTORE.md).

## Auth model

`data/finance.json` carries account numbers and balances. `robots.txt` and `noindex` keep the
hub out of search results; they are not access control. So:

**Nothing sensitive lives in a Hosting public directory.** Hosting answers from the CDN before
any rewrite runs, so a file under `dashboard/public/` is world-readable whatever the function
does. The hub sits in `server/private/`, which Hosting has never heard of. That is the part of
the design that does not depend on the code being right.

**Hosting rewrites `**` to the `dashboardgate` function.** Every path — HTML, CSS, JS, the
finance JSON, the ops copy, the PNGs — is a function invocation.

**A signed cookie is the session.** `POST /login` compares the submitted password against the
`DASHBOARD_PASSWORD` secret in constant time, then sets a cookie holding
`v1.<expiry>.<nonce>.<HMAC-SHA256 over those>`. The signing key is stretched out of the
password with scrypt, so there is one secret to manage and changing it invalidates every live
session. Cookie flags: `HttpOnly`, `Secure`, `SameSite=Lax`, `Path=/`, 14 days, absolute
expiry — no sliding renewal, so a stolen cookie cannot be extended.

**The cookie is called `__session` and has to be.** Hosting strips every other cookie name
before the request reaches a function, so any other name silently logs everyone out on the
deployed site while working perfectly on localhost.

**Every response says `Cache-Control: private`.** Hosting deletes `Set-Cookie` from any
response whose `Cache-Control` does not contain `private`, so a login page that said plain
`no-store` would 303 as if it had worked and hand the browser nothing. Both failure modes are
invisible locally on a bare node server and caught by `firebase emulators:start`, which
implements them — and by `npm test`, which asserts the cookie name and the `private` directive.

**Unauthenticated requests never see hub bytes.** A browser navigation gets `302 → /login`.
Everything else — `fetch`, `<img>`, `curl`, a crawler — gets `401`. If the secret is not bound
at all the gate serves `503` to everything, including the login page: it fails closed.

Gated responses carry `Cache-Control: private, max-age=0, must-revalidate` plus an `ETag`, so
the Hosting CDN never stores them, the cookie is re-checked on every hit, and unchanged files
still answer `304`.

Public, by design: `GET /login`, `GET /login.css`, `GET /healthz` (`{"ok":true,"gate":"armed"}`
— it says whether the secret is bound, nothing else), and `public/robots.txt`.

### What this does not do

- **One shared password, no accounts.** There is nothing to tell two people apart in the logs.
- **Login throttling is per instance.** Eight failures per IP per 10 minutes, held in the
  memory of one Cloud Run instance. It slows a single attacker; it is not a global budget.
- **A stolen cookie is valid for up to 14 days.** Rotating `DASHBOARD_PASSWORD` is the
  revocation mechanism — there is no session list to kill.
- **The boards are still readable by anyone who has the password.** This is a lock on the
  door, not per-board authorisation.

## Set the secret

Once per project, or whenever the password changes:

```bash
firebase functions:secrets:set DASHBOARD_PASSWORD --project [host redacted]
```

It prompts for the value and writes it to Cloud Secret Manager. Never put it in
`dashboard/server/.env`, a `firebase.json`, or anything git can see — `.env*` is gitignored
here as a backstop. After changing it, redeploy the function so it picks up the new version:

```bash
firebase deploy --only functions --project [host redacted]
```

Everyone signed in gets logged out at that point, which is the intended behaviour.

## Deploy

The function has to exist before Hosting points at it, otherwise the site 404s. Deploying both
in one command gets the order right:

```bash
firebase deploy --only functions:dashboard,hosting:dashboard --project [host redacted]
```

- `functions:dashboard` is the `dashboard` codebase declared in `firebase.json`; it is the only
  codebase in this repo, so there is nothing else to catch. The function inside it is
  `dashboardgate` in `us-central1` — Hosting's rewrite names both, so they have to stay in
  step. Private files ship inside the function bundle, so a hosting-only deploy misses them.
- `hosting:trip` and `hosting:visayas` are untouched by all of this and still deploy on their
  own.
- **Cloud Functions needs the Blaze plan.** If `[host redacted]` is still on Spark, the deploy fails
  before anything changes and the gate cannot be used. Nothing else here can substitute:
  Hosting on its own cannot check a password.

## Verify a deploy

`$SITE` is `https://[host redacted]-dashboard.web.app` or `https://[host redacted]`.

```bash
# The gate is up and has a secret bound.
curl -s "$SITE/healthz"                       # {"ok":true,"gate":"armed"}

# Locked. None of these may return 200 with content.
curl -si "$SITE/data/finance.json" | head -1  # HTTP/2 401
curl -si "$SITE/index.html"        | head -1  # HTTP/2 401
curl -si "$SITE/ops/status.json"   | head -1  # HTTP/2 401
curl -si -H 'Accept: text/html' "$SITE/" | grep -E '^(HTTP|location)'
                                              # HTTP/2 302 + location: /login?next=%2F

# Unlock, then read the finance data through the session.
read -rsp 'password: ' HUB_PW; echo
curl -s -c /tmp/hub.jar -o /dev/null --data-urlencode "password=$HUB_PW" "$SITE/login"
unset HUB_PW
curl -s -b /tmp/hub.jar "$SITE/data/finance.json" | head -c 80
rm /tmp/hub.jar
```

`read -rs` keeps the password out of the shell history and off the screen;
`--data-urlencode` keeps `&` and `=` in it from corrupting the form body.

The cookie jar holds a live session — delete it when you are done. If the 401s come back as
200, stop and check that `firebase.json` still has the `**` rewrite and that nothing has been
dropped into `dashboard/public/`; `npm test` asserts both.

## Local development

```bash
cd dashboard/server
npm install
DASHBOARD_PASSWORD='anything-you-like-locally' npm run dev   # http://127.0.0.1:8099
```

Same `gate.js` as production, two deliberate differences: cookies drop `Secure` because this
listens on plain http, and files are read fresh per request so edits under `private/` show up
on reload. Use a throwaway password — the real one only exists in Secret Manager.

`dev.js` does not go through Hosting, so it cannot show you the two Hosting-specific failure
modes above. To exercise the real rewrite path, run the emulator from the repo root:

```bash
DASHBOARD_PASSWORD='anything-you-like-locally' \
  firebase emulators:start --only functions,hosting:dashboard --project [host redacted]
```

Hosting comes up on `:5000` and proxies to the function exactly as production does, cookie
filtering and `Set-Cookie` rules included. Note that `curl -c`/`-b` will not resend the
`Secure` cookie over the emulator's plain http — pass it by hand with
`-H "Cookie: __session=..."`.

```bash
npm test
```

Runs the gate over a real HTTP server with a fixture password: the fail-closed paths (forged,
tampered, expired and rotated cookies, traversal attempts, a missing secret), the login flow
and throttle, cache headers, and the two structural invariants the gate rests on — that
`dashboard/public/` contains nothing but its allowlist, and that `firebase.json` still routes
`**` through the function.

## Editing a board

- **My Finance** — edit `private/data/finance.json` and `private/data/track-menu.json` only.
  Accounts, house totals, 2026 returns, track switches, the firm comparison, the track menu
  and open items are read from those files. A missing figure shows as `—`. `finance.js` does
  not estimate a balance, a return or a fee. An account with `"balance_ils": null` shows `—`.
- **Meitav** — regenerate the PNGs into `private/img/meitav/` keeping the filenames, then
  update the snapshot numbers and the swap table in `private/index.html`. Prices are a fixed
  close, not live.
- **Ops** — copy the four files from the `ops` repo into `private/ops/`. Two lines there are
  local edits worth re-applying: the `<title>` and the `<h1>` say "Ops board" so the board
  does not read as the whole site, and a `noindex` meta was added.

## DevOps tools log

The DevOps tab opens on a tools log: one card per tool we built. Canonical data is `ops/tools-log/tools.json`; the gated served copy is `private/data/tools.json` and must stay identical. Add or update a tool with `node ops/tools-log/add.js` (see `ops/tools-log/README.md`); it validates, refuses secrets, and syncs the copy. The registry below appears in the same tab as a collapsed "Inventory snapshot — not a live feed" section.

## DevOps registry

Canonical snapshots, the projection, and the append-only log live in `ops/registry/` at the repo root. That directory is outside `hosted/public`, `public/`, and the Cloud Function source, so Hosting cannot serve it and the brain-dump SPA fallback cannot either. The hub only fetches the allowlisted export `private/data/devops.json`, behind the existing gate.

```bash
node ops/registry/import.js
node ops/registry/import.js --source path/to/evidence.json
```

`--source` reads one evidence object (`type` of `snapshot`, `change`, or `reversal`, plus `subject`, `source`, `snapshot_at`, and `nodes` or `record`). A snapshot is stored under `ops/registry/sources/<event_id>/` with `SHA256SUMS`. The next plain import reads it back. A change or reversal record with no `evidence.snapshot_at` inherits the file time; an explicit record time stays. The projection keeps the latest evidence time per id and leaves older files and log lines in place. Equal times that disagree are refused. Nothing in this repo schedules that command.

Code and data are separate commits. The snapshot data commit is `7328c18c5d2091ede90d2f9f1e055e1b976fd59d`. To roll the tab and importer back and keep the registry, revert every code commit on this branch except that data commit: `1a51cc5723911c710d00a3dbe2f5caba3967ccaf`, `7eaf11354066c985c3609edef196f92b51f9b650`, `a5d9dc5bc12840d3e739fa7ef08b0e5f4167833d`, and later importer commits. Do not revert `7328c18c5d2091ede90d2f9f1e055e1b976fd59d`. Leave `ops/registry/sources/` in place when imported snapshots should stay. To roll the data back, add a reversal whose evidence time is later than the row it replaces and run the importer again. Do not delete or rewrite earlier log lines. Reverting the whole pull request drops the data commit too.

## Add a board

1. Add a `<button class="hub-tab">` to the tab bar in `private/index.html`.
2. Add a matching `<section class="hub-panel" id="panel-<name>">`.
3. Keep data in `private/data/<name>.json` and assets in `private/img/<name>/`. Those paths
   stay under `private/`, so the new board is gated like the rest.
4. Deploy with `firebase deploy --only functions:dashboard,hosting:dashboard --project [host redacted]`.
   The private files ship inside the function bundle, so this step deploys `functions:dashboard`
   together with `hosting:dashboard`.

No new Firebase site and no new DNS record — that is the point of the hub.

## Content-Security-Policy

The gate sends one on every response:

```
default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:;
connect-src 'self'; frame-src 'self'; frame-ancestors 'self'; form-action 'self';
base-uri 'none'; object-src 'none'
```

`style-src` allows inline styles because `finance.js` writes bar widths as `style` attributes
through `innerHTML`. Everything else is locked to same-origin, which the hub already was — no
CDNs, no fonts, no analytics. A new board that reaches for an external script or stylesheet
will be blocked; self-host it instead, which is the house rule anyway.
