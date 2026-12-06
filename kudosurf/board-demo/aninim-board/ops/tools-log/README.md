# Tools log

One place to log every tool we build. It is the main view of the DevOps tab on the hosted board (the inventory/cloud-agent registry in `ops/registry/` stays underneath as a collapsed snapshot).

`tools.json` here is canonical. `hosted/server/private/data/tools.json` is the served copy behind the password gate. The two must stay byte-identical; `add.js` writes both.

## Fields

| field | meaning |
| --- | --- |
| `id` | kebab-case, unique |
| `name`, `what` | human name; one line on what it does |
| `where` | one or more of `Asi`, `Mac`, `box`, `HA`, `cloud` |
| `trigger` | schedule or event, one line |
| `owner` | owner bot or human role |
| `status` | exactly one of `working`, `partial`, `blocked`, `disabled` |
| `last_verified` | `YYYY-MM-DD` of the evidence, or `""` if none |
| `path` | path or public link. No secrets |
| `unverified` | `true` if you could not verify it |

Be honest: `working` only when evidence supports it. An unverified tool cannot be `working`; use `partial` plus `unverified: true`. `last_verified` is the date of the evidence, not today.

## Add or update a tool

```bash
node ops/tools-log/add.js --id my-tool --name "My tool" --what "Does X." \
  --where Mac,box --trigger "daily 06:00" --owner "DevOps bot" \
  --status working --last_verified 2026-11-10 --path ops/tools/my_tool.py
echo '{"id":"my-tool","status":"blocked"}' | node ops/tools-log/add.js --stdin
node ops/tools-log/add.js --sync   # re-copy tools.json to the hosted folder
```

Same `id` updates in place (only the fields you pass change); a new `id` needs every field except `last_verified` and `unverified`. Or edit `tools.json` by hand and run `--sync`, which validates first.

## Rules

- No secrets: no tokens, passwords, cookies, emails or keys. The helper refuses secret-looking keys and values.
- Do not delete rows. Set `status` to `disabled` instead.
- Grok bot routines live in the inventory registry, not here.
- `cd hosted/server && npm test` checks the schema and that both copies match.
