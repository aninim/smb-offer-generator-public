# Kudo Surf — proposal for James v1 (run record)

Date: 14 Nov 2026, 5:38–5:40 AM Asia/Manila (UTC+8) for the Fable write; Google Doc created shortly after.

## CLI / model
- CLI: Claude Code 2.1.307 (`/home/box/.local/bin/claude`), [email redacted] (Pro)
- Requested model: `claude-fable-5-2`
- Model that ran: `claude-fable-5-2` (provider: firstParty; canonicalModel: claude-fable-5-2)
- Flags: `-p --model claude-fable-5-2 --tools '' --permission-mode plan --permission-prompts none --disable-slash-commands --safe-mode --no-chrome --effort high --output-format json --no-session-persistence`
- CLI printed `[claude-code:unrecognized_model]` (local binary list stops at Fable 5.1); the API still served Fable 5.2. Same as the 13 Nov review.
- duration_api_ms: 94095 (~94.1s); is_error: False; stop_reason: end_turn; num_turns: 1
- tokens: input 2, cache_creation 22918, cache_read 649, output 9929 (thinking 5757)
- total_cost_usd: 0.1910309 (CLI estimate; costBasis=unknown; billed against the Pro plan)
- session_id: 966ae948-788c-4801-9ca7-150a78aa82df
- result: 2194 words

## Authorization
Oren explicitly asked (t1250u) to get Fable to turn the deck and what was learned into a serious business doc for James. `rules.py check --action model --model claude-fable-5-2` exited 20 with R5 (Fable forbidden) and R16 (Claude hold). This run is that one-time owner exception only. Do not use Fable or Codex again.

## Deliverable
- Google Doc: Kudo Surf - proposal for James v1
- File id: 1rPLF-NRfoLCr0ManIEAsARgfyy42JgEakHPB9VW0vm0
- Link: https://docs.google.com/document/d/1rPLF-NRfoLCr0ManIEAsARgfyy42JgEakHPB9VW0vm0/edit
- Folder: 1OAjJ7-btmLU4MI3LwjK2t9R9TpQxGeUx (GROK-BOT / Builder / Kudos Surf / KDsurf pitch docs)
- Not shared, not sent.

## Local files
- BRIEF.md, CONTEXT.md, PROMPT.md, PROPOSAL.md (raw Fable output), run-fable.sh, fable-raw.json, fable-err.log, fable-run.log
