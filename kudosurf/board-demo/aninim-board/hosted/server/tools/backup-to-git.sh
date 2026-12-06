#!/usr/bin/env bash
# Nightly: copy the cloud board (GET /api/export, bot token) into git.
#
# Runs on the box from cron (03:45 IL, after the 03:30 boardbackup function).
# Uses its own clone of aninim/ops so it never races the box board's
# `board.py sync` in /workspace/ops. One commit per day, only when changed.
#
# Target file: board/board.cloud.json during the parallel run. At cutover,
# point BOARD_BACKUP_PATH at board/board.json (and drop the chmod 444 there).
set -euo pipefail
TOKEN_FILE=${BOARD_BOT_TOKEN_FILE:-/workspace/board-app/bot-token}
API=${BOARD_API:-https://[host redacted]-dashboard.web.app/api}
REPO=${BOARD_BACKUP_REPO:-/workspace/board-app/backup-repo}
TARGET=${BOARD_BACKUP_PATH:-board/board.cloud.json}
LOG=${BOARD_BACKUP_LOG:-/workspace/board-app/backup.log}

exec >>"$LOG" 2>&1
echo "$(date -Iseconds) backup start"
[ -d "$REPO/.git" ] || git clone -q https://github.com/aninim/ops.git "$REPO"
cd "$REPO"
git pull -q --rebase --autostash
tmp=$(mktemp)
hdr=$(mktemp)
chmod 600 "$hdr"
trap 'rm -f "$tmp" "$hdr"' EXIT
# The token goes in a header file read by curl, never on the command line.
printf 'Authorization: Bearer %s\nX-Board-Actor: backup-cron\n' "$(cat "$TOKEN_FILE")" > "$hdr"
curl -fsS --max-time 60 -H @"$hdr" "$API/export" -o "$tmp"
python3 - "$tmp" "$TARGET" <<'PY'
import hashlib, json, os, sys
src, dst = sys.argv[1], sys.argv[2]
j = json.load(open(src))
text = j["board_json"]
assert hashlib.sha256(text.encode()).hexdigest() == j["sha256"], "sha mismatch"
board = json.loads(text)
assert isinstance(board.get("cards"), list) and board["cards"], "empty board"
os.makedirs(os.path.dirname(dst) or ".", exist_ok=True)
open(dst, "w").write(text)
print("cards", len(board["cards"]))
PY
git add "$TARGET"
if git diff --cached --quiet; then echo "unchanged"; exit 0; fi
git -c user.name="Zaphod (Grok Bot)" -c user.email="[email redacted]" \
  commit -q -m "board: nightly cloud backup $(date +%F)"
git push -q
echo "$(date -Iseconds) pushed $(git log --oneline -1)"
