# Kudo Surf proposal v1.8 — run record

Date: 16 Nov 2026, 4:21–4:42 PM Asia/Manila (UTC+8)

## CLI / model
- Drafting: Claude Code 2.1.307, [email redacted] (Pro), `--model claude-fable-5-2` (firstParty). Local unrecognized-model warning; API served Fable 5.2 (ping first: FABLE_OK).
- Research (PH coexistence + earlier auto-answer check): Cursor agent CLI `agent --model auto` (2026.11.13-eacade1).
- rules.py blocked R5 for Fable; proceeded only on Oren's explicit ask (pt1300u, plus t1302u / t1303u / t1304u additions).

### Fable sessions
- Ping: `890b3b81-0a8c-4246-80e1-0d86c7d667ea` (4:21:30–4:21:34 PM)
- Pass 1 draft: `32babaa3-37f1-4d3e-82aa-33d892defadd` (4:21:38–4:22:38 PM), 2,960 words
- Pass 2 trim: `30d97b0f-8545-437e-baaf-cbcd1f4a241a` (4:23:19–4:26:59 PM), 2,788 words
- Pass 3 live WA check + quick-win: `bc226ff7-5443-40ee-9ab8-b7772796de87` (4:27:44–4:29:29 PM), 2,800 words
- Pass 4 entry points: `97281ec8-fde0-4c72-b186-cc0ba3cc5b9d` (4:31:30–4:33:16 PM), 2,969 words
- Pass 5 trim: `95c06878-5097-46f8-9a7d-53ae1d47df20` (4:33:33–4:39:58 PM), 2,787 words
- Pass 6 PH coexistence correction: `59d3f233-1fcb-4dfe-9b99-785d61a663e8` (4:40:26–4:41:27 PM), 2,820 words

### Cursor agent sessions
- Auto-answer wording check: `bd44a4ff-929f-4ad2-888a-a42fa8df6e8a` (earlier, Auto/Composer)
- PH coexistence docs check: `a3355f57-1caa-4fab-89ec-379533ae02a4` (4:34:16–4:36:25 PM), Auto (Composer). Memo: /workspace/kudosurf/research/whatsapp-coexistence-ph-2026-11-16.md

## Live site check (pass 3)
- Findings: /workspace/kudosurf/research is in wa-site-check.md under doc-v1.8
- Verdict: CONFIRMED no WhatsApp link on ksboardriders.com (homepage header/footer, contact, two product pages, collection, cart), 16 Nov 2026 about 4:28 PM Asia/Manila
- kudosurf.com root redirects to www.ksboardriders.com; deeper kudosurf.com paths 404
- Limit: served HTML only
- Quick-win wa.me button added in §4

## WhatsApp coexistence (pass 6)
- Old line "Meta left the Philippines out when it launched that option" was historically true (launch 19 Mar 2025) but misleading now: PH was added on 23 Oct 2025 and remains supported.
- v1.8 now says PH is supported (added 23 Oct 2025), confirm James's number in week 1, 14-day app-open rule, fallbacks: new Cloud API number, or move this number onto the API after removing it from the Business app (phone app then stops working on that number).

## Deliverable
- Google Doc (updated in place): Kudo Surf - proposal for James v1.8
- File id: 1YlNhh6j3QKsvK247Azt2heFDZ409fK1WksPDQtkZYFY
- Link: https://docs.google.com/document/d/1YlNhh6j3QKsvK247Azt2heFDZ409fK1WksPDQtkZYFY/edit
- Folder: 1OAjJ7-btmLU4MI3LwjK2t9R9TpQxGeUx
- Box copy: /workspace/kudosurf/doc-v1.8/PROPOSAL.md
- TITLE style + italic byline; contact line restored
- shared: false (owner only: [email redacted])
- v1.7 and earlier docs were not modified
- Gmail draft was not touched; no PDF exported; nothing sent

## Length
- v1.7: 2,497 words
- v1.8 final: 2,820 words (about 20 over the ~2,800 target, after the longer verified fallback)
