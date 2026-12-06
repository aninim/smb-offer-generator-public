#!/usr/bin/env bash
set -euo pipefail
cd /workspace/kudosurf/doc-v1.5
START_ISO=$(date --iso-8601=seconds)
echo "start $START_ISO" | tee fable-run.log
# log name kept for continuity; this is the Opus write
echo "cli: /home/box/.local/bin/claude $(/home/box/.local/bin/claude --version 2>/dev/null | head -1) (Claude Code)" | tee -a fable-run.log
echo "model requested: opus" | tee -a fable-run.log
echo "auth: [email redacted] Pro, loggedIn true" | tee -a fable-run.log
echo "rules.py: allow --runtime claude --model opus --reason needs_opus; Oren approved Opus for v1.5 (t1273u/t1274u); go-now at hold end" | tee -a fable-run.log
START=$(date +%s)
printf '%s' "$(cat /workspace/kudosurf/doc-v1.5/PROMPT.md)" | /home/box/.local/bin/claude -p \
  --model opus \
  --tools '' \
  --permission-mode plan \
  --permission-prompts none \
  --disable-slash-commands \
  --safe-mode \
  --no-chrome \
  --effort high \
  --output-format json \
  --no-session-persistence \
  > /workspace/kudosurf/doc-v1.5/opus-raw.json \
  2> /workspace/kudosurf/doc-v1.5/opus-err.log
EC=$?
END=$(date +%s)
END_ISO=$(date --iso-8601=seconds)
echo "end $END_ISO exit:$EC elapsed=$((END-START))s" | tee -a fable-run.log opus-err.log
exit $EC
