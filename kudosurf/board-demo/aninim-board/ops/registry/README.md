# Registry

Historical snapshots and the append-only log. Not a live feed. The hub shows only the allowlisted export. The main DevOps tab view is now the tools log in `ops/tools-log/`; this registry is the collapsed "Inventory snapshot" section beneath it.

```bash
node ops/registry/import.js
node ops/registry/import.js --source path/to/evidence.json
```

`--source` takes one JSON object with `type` (`snapshot`, `change`, or `reversal`), `subject`, `source`, `snapshot_at`, and either `nodes` or `record`. `snapshot_at` is copied from that file. The importer does not invent an observation time and does not schedule itself.

A snapshot source is written to `sources/<event_id>/snapshot.json` with `SHA256SUMS`. That directory is an input to the next plain import. The log line for it stores the count, not the rows. Repeating the same identity does not replace the file. Seed files in `snapshots/` are not edited.

A change or reversal record that omits `evidence.snapshot_at` inherits the file's `snapshot_at`. A record that already has one keeps it.

The projection keeps the latest evidence time for each id. Older snapshot files and older log lines stay. Arrival order does not pick the winner. Two different records with the same time, or a time that is not `YYYY-MM-DDT...`, are refused. A different `kind` for the same id is refused. A duplicate id inside one snapshot file is refused. A reversal becomes the current row only when its evidence time is later than the other observations for that id.

`events/log.jsonl` is append-only. Event identity is the sha256 of `type`, `subject`, `source`, and `snapshot_at`. A caller-supplied `event_id` is ignored, and repeating that content is a no-op. Earlier lines are not rewritten. Change and reversal records stay in this log. The hosted export does not include them. A later rotation, if a person does one, moves a finished segment to `events/archive/` and appends a `log_rotated` event. This directory does not do that by itself.

## Rollback

The tab code and these data files are separate commits.

- The data commit is `7328c18c5d2091ede90d2f9f1e055e1b976fd59d` (`snapshots/`, `registry.json`, `events/`, and `hosted/server/private/data/devops.json`). Do not revert it if the registry should stay.
- Revert every code commit on this branch except that data commit: `1a51cc5723911c710d00a3dbe2f5caba3967ccaf`, `7eaf11354066c985c3609edef196f92b51f9b650`, `a5d9dc5bc12840d3e739fa7ef08b0e5f4167833d`, and later importer commits. Those reverts remove the tab and keep this directory. Leave `sources/` in place when imported snapshots should stay.
- To roll the projection back, add a `reversal` whose evidence time is later than the row it replaces and run the importer again. Do not delete log lines.
- Reverting the whole pull request removes this directory too.
