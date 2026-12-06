#!/usr/bin/env bash
set -euo pipefail
cd /workspace/kudosurf/doc-v1.2
START_ISO=$(date --iso-8601=seconds)
echo "start $START_ISO" | tee fable-run.log
echo "cli: /home/box/.local/bin/claude 2.1.307 (Claude Code)" | tee -a fable-run.log
echo "model requested: claude-fable-5-2" | tee -a fable-run.log
echo "auth: [email redacted] Pro" | tee -a fable-run.log
echo "rules.py: block R5+R16; proceeding on Oren one-time Fable 5.2 approval (t1251u) for this proposal revision only" | tee -a fable-run.log
START=$(date +%s)
printf '%s' "$(cat /workspace/kudosurf/doc-v1.2/PROMPT.md)" | /home/box/.local/bin/claude -p \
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
  > /workspace/kudosurf/doc-v1.2/fable-raw.json \
  2> /workspace/kudosurf/doc-v1.2/fable-err.log
EC=$?
END=$(date +%s)
END_ISO=$(date --iso-8601=seconds)
echo "end $END_ISO exit:$EC elapsed=$((END-START))s" | tee -a fable-run.log fable-err.log
exit $EC
