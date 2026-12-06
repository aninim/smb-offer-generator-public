# QC round 3 blockers — implement in ks-board-demo, do not commit, do not deploy

Work in `/workspace/kudosurf/board-demo/aninim-projects/ks-board-demo` only.
Repo is already cloned; do not clone again. Do not touch [host redacted]. Do not deploy.
Do not enable billing. Do not print or write secrets (no passwords, no private keys).
Do not invent UIDs — use the two listed below (looked up from ks-board-demo Auth).

## 1. firestore.rules — UID allowlist, verified password sign-in, client read-only

Replace the email allowlist with a UID allowlist. The only allowed Auth users are:

- [email redacted] → uid `AUfBJr1j6ETCdGDndoeRyaZ0LX82`
- [email redacted] → uid `G5dU5MCNlRZgO2BE0khLSgz7CE22`

`isAllowlisted()` must require ALL of:

1. `request.auth != null`
2. `request.auth.uid` is one of the two UIDs above
3. `request.auth.token.email_verified == true`
4. `request.auth.token.firebase.sign_in_provider == 'password'`

Client access is READ-ONLY everywhere:

- `allow read: if isAllowlisted();`
- `allow write: if false;`

Admin SDK (off-box poller / seed) bypasses rules — do not add a service-account clause in rules.

Remove any client-writable allowlist documents or collections (there should be none).
Do not put an allowlist document in Firestore that clients can write.
`public/js/allowlist.js` may stay as a client UX email hint; it is not a Firestore doc.

Comments in `firestore.rules` may mention the two emails next to the UIDs for humans.

## 2. Rules tests — replace the existing ones

Update `test/rules/firestore.rules.test.js` (and `test/isolation.test.js` if it still asserts an email allowlist in rules).

Use `@firebase/rules-unit-testing` with the same emulator pattern already in that file.
For allowlisted tests, pass the REAL uids above, plus claims:

```
{ email_verified: true, firebase: { sign_in_provider: "password" } }
```

Required cases (names can vary, coverage cannot):

1. Unauthenticated / signed-out: read denied, write denied.
2. Anonymous auth (`sign_in_provider: "anonymous"`): read denied, write denied.
3. Unverified allowlisted email/uid: authenticated as one of the two real UIDs, but `email_verified: false` and `sign_in_provider: "password"` — read denied, write denied.
4. Self-signup with a random email: authenticated as some other uid, verified, `sign_in_provider: "password"`, email like `random-signup@example.com` — read denied, write denied.
5. Signed-in allowlisted user write denied: real UID + verified + password provider — `setDoc` / write fails.
6. Allowlisted UID read allowed: real UID + verified + password provider — `getDoc` succeeds (seed a doc with `testEnv.withSecurityRulesDisabled` first so there is something to read).
7. Also deny: allowlisted UID with verified email but `sign_in_provider` not `password` (e.g. `anonymous` or `google.com`).

Remove the old tests that allowed allowlisted users to write.

Update `test/isolation.test.js` "firestore rules allowlist…" to assert UIDs + `email_verified` + `sign_in_provider == 'password'` + read-only (`allow write: if false`), not "allows write".

## 3. Wire rules tests into root `npm test`

In root `package.json`, change `test` so ONE command runs everything, including rules tests. Example:

```
"test": "npm --prefix server test && node --test test/*.test.js && npm run test:rules"
```

Keep `test:rules` as the existing firebase-tools emulator exec of `test/rules/*.test.js`.
Do not drop existing server tests or `test/*.test.js`.

## 4. Harden `server/scripts/poller.js` project pin

`seed-fixtures.js` already refuses a project that is not `ks-board-demo`, but it still *takes* `FIREBASE_PROJECT` / `GCLOUD_PROJECT` / `GOOGLE_CLOUD_PROJECT` as the project if set. The poller must be stricter.

Hard-pin the Firestore project to `ks-board-demo`. Never use a different project id.

Before initializing the Admin SDK / store, refuse (print a clear error, exit 1) if ANY of these is set and is not exactly `ks-board-demo`:

- `FIREBASE_PROJECT`
- `GCLOUD_PROJECT`
- `GOOGLE_CLOUD_PROJECT`
- `CLOUDSDK_CORE_PROJECT`

Also refuse those values if they match `[host redacted]*` (any prefix, case-insensitive) even after typo/whitespace — be explicit about [host redacted], not only "not equal to ks-board-demo".

Also read the service-account JSON at `GOOGLE_APPLICATION_CREDENTIALS` (already required) and refuse if its `project_id` is missing or is not exactly `ks-board-demo`. Refuse `[host redacted]*` there too (case-insensitive). Do not print the private key.

The project passed to `createFirestoreBoardStore` must always be the literal `ks-board-demo` after the checks pass.

Extract the refusal helper into a small testable module (e.g. `server/lib/pin-demo-project.js`) so tests do not start the live poller loop or need a real Chatwoot token / real service-account private key.

Add tests (under `server/test/`, so they run with `npm --prefix server test`):

- unset env + a temp credentials JSON with `"project_id":"ks-board-demo"` → allowed, resolved project is `ks-board-demo`
- each of FIREBASE_PROJECT / GCLOUD_PROJECT / GOOGLE_CLOUD_PROJECT / CLOUDSDK_CORE_PROJECT set to `[host redacted]` → refuse
- uppercase `[page redacted]` → refuse
- `[host redacted]-flow-x` (or similar [host redacted]* prefix) → refuse
- those env vars set to some other non-demo project (e.g. `some-other-project`) → refuse
- those env vars set to `ks-board-demo` + matching credentials → allowed
- credentials `project_id` `[host redacted]` / `[host redacted]-something` / `other-proj` → refuse, even if env vars say `ks-board-demo`
- credentials `project_id` missing → refuse
- temp JSON files in the tests only; never write into `secrets/` or git.

Keep existing chatwoot poller tests working.

## 5. Do not commit or push

Leave the working tree dirty so it can be reviewed. Do not `git add`, `git commit`, or `git push`.
Do not edit files outside `ks-board-demo/`.
Do not put secrets in any committed-path file.

When done, print a short summary of files changed and how to run the tests.
