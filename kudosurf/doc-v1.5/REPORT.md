# Kudo Surf proposal v1.5 — run record

Date: 15 Nov 2026, 12:00–12:06 AM Asia/Manila (UTC+8)

## CLI / model (write)
- CLI: Claude Code 2.1.307, [email redacted] (Pro)
- Requested: `--model opus`
- Ran: `claude-opus-5-5` (provider: firstParty)
- session: bce5b64d-01b0-4717-b694-1d3e1439416c
- window: 15 Nov 2026, 12:00:21–12:01:34 AM Asia/Manila
- duration_api_ms: 71703; ~3,379 words; cost ~$0.293
- rules.py: allow (exit 0) with `--runtime claude --reason needs_opus` after the Claude hold ended at 00:00

## CLI / model (review)
- Same CLI. Requested and ran: `claude-fable-5-2` (provider: firstParty)
- Local unrecognized-model warning; API served Fable 5.2
- session: 244018bd-0025-496a-882f-be99aa9a88d7
- window: 15 Nov 2026, 12:02:50–12:05:55 AM Asia/Manila
- duration_api_ms: 184507
- rules.py blocked R5; proceeded only on Oren's explicit 14 Nov 23:58 Manila one-off for this review
- Fixes listed in REVIEW.md; not applied to the Doc

## Deliverable
- New Google Doc: Kudo Surf - proposal for James v1.5
- File id: 1fbgzCkzAXgm9JA1sf_m9gdwGY4mIRH8PkvhXP5tgQJE
- Link: https://docs.google.com/document/d/1fbgzCkzAXgm9JA1sf_m9gdwGY4mIRH8PkvhXP5tgQJE/edit
- Folder: 1OAjJ7-btmLU4MI3LwjK2t9R9TpQxGeUx
- PDF: /workspace/kudosurf/doc-v1.5/Kudo-Surf-proposal-v1.5.pdf (8 pages, 124,625 bytes)
- TITLE style + italic byline applied; contact line restored
- v1.4 and earlier docs were not modified; doc not shared

## 4-line change summary (v1.4.1 → v1.5)
1. Knowledge ownership is consistent: staff keep the bot's knowledge current; Oren supports, guides, and gives simple tools (including a missed-questions list on tickets, answered in a line).
2. Measurement is shop-wide, with surfboards still the headline: all enquiries answered, after-hours contacts, rentals/lessons/gear the bot touched, staff time saved (counted, not invented), missed questions; next 60 days judged vs the same period last year.
3. The appendix is now a short WSL / e-shop audit of kudosurf.com / ksboardriders.com, using only 11/12 Nov findings; desktop was not scored (quota), and that is stated.
4. "online/shop" is "online shop"; "web guy" is used throughout; empty headings, the appendix author note, and struck text are gone; Oren's 1.4.1 additions are kept.

## Draft
- Updated Gmail draft r7008479128470951842 ([email redacted])
- Still labeled DRAFT; not sent
- To and subject unchanged: [email redacted] / "Proposal from our talk at the Greenhouse"
- Attached Kudo-Surf-proposal-v1.5.pdf (124,625 bytes)
- Body change only: "an access check at the shop" → "an access check on Zoom"
- "(v1.4)" was already gone and stayed gone; Oren's signature (phone tel link, no email in the body) was left as he had it
- Re-read after update at 15 Nov 2026, 12:06 AM Asia/Manila

## Fable review — top 5
See /workspace/kudosurf/doc-v1.5/REVIEW.md. The five highest-priority points:

1. The rack QR rests on untested chat behaviour, and the findings show two phone blockers (email sign-in + 6-digit code; 10% popup covering the chat). Auto-open, preload, "small snippet", and "switch them on yourself" are stated as fact but are not in the sources. The popup is missing from v1.5. "Small snippet" sits badly with "no theme editing".
2. Sourcing is incomplete, and one sentence is untrue as written. "Everything here comes from your public site and shop, checked on 11 and 12 November" also includes what James said and third-party statistics. Visitor / WhatsApp figures (82%/69%, 27–35%, 99% Israel, 91% Spain) should be checked against v1.4.1 before sending.
3. "Surfboards ship only within the Philippines" is stated as fact from one 11 Nov chat answer (3 of 8 helpful). Shipping pages send international orders to kudosurf.com. Present it as "the chat said, 11 Nov" and ask James.
4. Shop-wide metrics are listed correctly, but the setup behind them is incomplete: baseline/data requests cover surfboards only; no last-year comparison for rentals, lessons or gear; after-hours needs opening hours (not requested); "staff time saved" still needs a minutes assumption; Summary says "helped sell" vs "touched" elsewhere; "the next 60 days are low season" is unsourced and depends on go-live.
5. The door and till signs break in the interim: the sign says "Closed? Talk to us on WhatsApp" with "the number", while the QR points to the site chat. Needs interim wording and a QR that can be repointed without reprinting. WhatsApp Business is hedged but not asked of James; unclear whether go-live waits for WhatsApp.
