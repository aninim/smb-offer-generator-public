#!/usr/bin/env bash
set -euo pipefail
cd /workspace/kudosurf/doc-v1
START_ISO=$(date --iso-8601=seconds)
echo "start $START_ISO" | tee fable-run.log
echo "cli: /home/box/.local/bin/claude 2.1.307 (Claude Code)" | tee -a fable-run.log
echo "model requested: claude-fable-5-2" | tee -a fable-run.log
echo "auth: [email redacted] Pro" | tee -a fable-run.log
echo "rules.py: block R5+R16; proceeding on Oren one-time Fable 5.2 approval (t1250u) for this proposal doc only" | tee -a fable-run.log
START=$(date +%s)
# Empty tools list: disable all built-in tools so the model cannot browse or edit.
# --safe-mode: no skills/plugins/MCP. --permission-mode plan + prompts none: no writes.
printf '%s' "$(cat /workspace/kudosurf/doc-v1/PROMPT.md)" | /home/box/.local/bin/claude -p \
  --model claude-fable-5-2 \
  --tools '' \
  --permission-mode plan \
  --permission-prompts none \
  --disable-slash-commands \
  --safe-mode \
  --no-chrome \
  --effort high \
  --output-format json \
  --no-session-persistence \
  > /workspace/kudosurf/doc-v1/fable-raw.json \
  2> /workspace/kudosurf/doc-v1/fable-err.log
EC=$?
END=$(date +%s)
END_ISO=$(date --iso-8601=seconds)
echo "end $END_ISO exit:$EC elapsed=$((END-START))s" | tee -a fable-run.log fable-err.log
exit $EC
