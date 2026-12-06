# Canvas: SMB AI agents (30–31 Oct 2026)

Source canvas id 045431d6-7e02-40bc-8968-584d5156fee1
This page is the early offer and project board. Market-research detail also lives in prospects.md and the leads sheet.

## Goal
Sell setup plus ongoing care of an AI-agents system to Israeli SMBs, running on the client's own accounts and AI plan.

## Early product decisions (29 Oct)
- The client uses our board as the UI (Hebrew RTL board in the client's own cloud project).
- Intake runs as code: Gmail API and official WhatsApp (360dialog or Meta Cloud API); a worker routes items to the board.
- AI runs on the client's own subscription via CLI, not our API. No Grok Bot plan needed for clients.
- The owner approves every outbound message. AI only reads and drafts; every step is logged.
- Recommended hybrid: a CLI for batch work; a cheap API key for live WhatsApp and website replies (CLI too slow for live chat).
- Product = setup + board + ongoing care. Setup fee plus monthly retainer. The client owns every account.

## Workflows designed
W1 Inbox sorting and reply drafts; W2 WhatsApp recap; W3 Board and morning digest; W4 WhatsApp front desk (opt-in, 24h window only); W5 Missed call to text-back to booking; W6 Store manager; W7 Website catalog bot; W8 Reminders, no-shows, review requests; W9 Invoice chasing; W10 Lead qualification.

## Blockers noted before a real client
Meta business verification and approved templates; client opt-ins; a WhatsApp Business number per client; lawyer review of Israeli spam law section 30A, call recording, and privacy law Amendment 13; self-employment setup before invoicing.

## Later evolution (keep these in the skill; they override early optional pricing ideas)
See kudosurf-v1.9.2-PROPOSAL.md and CHANGES.md, plus the Greenhouse canvases. The live offer that should be taught:
- One bot across site chat, WhatsApp, Instagram, Messenger and email, feeding one inbox. Chatwoot Cloud was picked.
- The bot never invents answers and hands off when unsure, or when the customer asks for a person.
- After a pilot, a flat monthly fee. No profit share, no share of sales.
- The client pays Meta / WhatsApp message fees (and their own existing tools).
- A free website-fix list is a gift, whether or not they take the pilot. Paid work is the system, not custom site rebuilds.
- Audit the public digital footprint first.
- Ask the owner questions before pitching.
