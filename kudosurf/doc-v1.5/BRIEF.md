# Task: write Kudo Surf proposal v1.5 for James

You are the Claude CLI on Oren Elimelech's Claude Pro plan. You MUST run as Opus (`--model opus`). If you are not Opus, stop and say so. Do not use Sonnet, Fable, Haiku, or any other model.

Do not use tools. Do not browse the web. Do not invent numbers, prices, conversion rates, performance scores, or new findings. If a figure is missing, weak, or unconfirmed, leave it labeled as such. Dates on the 11 and 12 Nov tests stay dated. Previous TBDs stay TBD (access-check date, go-live date, day-60 meeting date, post-pilot pricing amounts, Meta rates, 15-minute cadence not yet agreed, Shopify stock vs racks, case-study permission, last year's sales if James has them, whether he wants the newsletter agent, what would make him say "keep it"). Do not invent a staff-time-saved figure; we will count it, not forecast it.

## What to write

A complete, clean, James-facing proposal in Markdown, ready to send as a Google Doc titled **Kudo Surf — proposal for James**. This is v1.5.

Start from Oren's edited v1.4.1 text (in the context). Keep all of his additions. Remove every passage marked with ~~strikethrough~~. Then apply the v1.5 changes below.

Write in first person as Oren ("I", "I connect it"). Address James as "you". Warm, plain, direct, BS-free. No marketing slogans. No AI-isms. No commentary to Oren in the output. No empty headings. No author notes.

Reply with the revised proposal only. No preamble.

## Keep all of Oren's v1.4.1 edits

These are already in the source text. Keep them (cleaned only of strikethrough and of empty headings / the appendix author note):

- Byline: "following our meeting at Greenhouse on 12 November"
- Aim: "sell more surfboards (and basically anything people ask about)"
- WhatsApp account: "you have but never connected (if understood correctly)"
- Rack QR: "If shy or staff is busy, they can scan the rack QR..."
- Tickets: "a timely reply and optional follow-up"
- Access check: on Zoom (not at the shop). He wrote "we can do it on zoom meeting [date]." Keep that intent, in plain English: we can do it on Zoom on [date]. Leave the date as a placeholder.
- His contact details at the end: [phone redacted] and [email redacted]

Remove the struck text, and do not put it back:

- ~~Where a test is from the 11th only, I say so.~~
- ~~It was not re-measured on the 12th.~~ after the 11 Nov mobile score of 40 of 100. Keep "The mobile score was 40 of 100 on 11 Nov." Do not claim it was re-measured.
- ~~, not one per surfboard~~ after "One QR code per rack"
- ~~The pilot does not need this.~~ after the newsletter agent paragraph. The newsletter stays optional. Just drop that struck sentence.

Also remove: empty headings (there is a blank `##` before "How the pilot works", and a blank `##` before the appendix), and the author note "This should be the wsl eshop screening…"

## v1.5 changes

### 1. Knowledge ownership

Oren does not want to be the only one updating the bot's knowledge. Word it this way, and keep it consistent in **How the pilot works**, **Staff time**, and **What I need**:

- Staff keep the bot's knowledge current.
- Oren supports them: he guides them and gives them simple tools so it takes minimal effort.
- Example of a tool: a missed-questions list on the tickets, which staff answer in a line.

Rewrite the old "Every week I read what the bot missed or answered badly, and fix it with your staff. I update the knowledge base monthly and on request" so it matches this. Oren still supports, prepares ahead of events and launches, and sends a short monthly report, but the staff own the everyday knowledge updates, with his guidance and tools. Do not dump extra work on staff; stress that the tools keep the effort small.

### 2. Measurement goes shop-wide, not surfboards only

Keep surfboards as the headline (high-ticket, the main aim). Also count, across the shop:

- all enquiries the bot answered
- after-hours contacts caught
- rentals, lessons and gear sales the bot touched
- staff time saved (count it; do not invent a number or a percentage)
- missed questions

Add that the next 60 days are low season, so judge against the same period last year where possible, and that value shows across the shop even if surfboard sales rise only a little.

Update "What we measure", the owner-view scorecard line, the summary's "we count…" sentence, and the baseline, so they match. Still report counts and stories, not fake percentages. Still use tickets plus links. Still ask James what would make him say "keep it" on day 60.

### 3. Appendix: short WSL / e-shop audit

Replace the current appendix with a **short** WSL / e-shop audit of kudosurf.com / ksboardriders.com (the shop sells the WSL collection). A few sentences, not a long bullet list. Focus on:

- converting to sales
- the e-shop
- the user journey and UX
- site quality on desktop and laptop, plus mobile

Use only the allowed findings in the context (web-findings, quickwins including the sold-out WSL row on the homepage, Lighthouse/psi notes, and facts already in the v1.4 appendix). Date the 11 and 12 Nov tests. Do not invent anything.

Important: `psi_desktop.json` and `psi_mobile.json` are quota errors, not scores. There is **no desktop or laptop performance score**. Do not invent one. You may say desktop was not scored, and use the 11 Nov mobile lab figures (40 of 100, about 9.7 seconds to main content, about 6.1 MB) plus the sourced UX issues that are not device-specific (sold-out WSL items first on the homepage, 10% popup, chat sign-in, shipping pages that disagree, missing FAQ, and so on).

The shop is strong (catalog, specs, pesos, cash on delivery, free PH shipping). The audit should be honest about both the strengths and the conversion/UX gaps, in a few sentences, as something James can read quickly.

### 4. Small fixes

- Change "online/shop" to "online shop".
- Use **"web guy"** consistently, everywhere that now says "web person" (quick-wins list, setup, costs, "What I need").
- Keep **surfboard** for the product and **owner view** / **dashboard** / **tickets** for the system. The button stays "Ask about this surfboard".

## Standing offer (still applies)

- Repeatable, set-up-once products only: one bot (upgrade the existing Shopify Inbox / site chat + WhatsApp), optional newsletter agent, owner view / dashboard. No custom website-fixing as paid work. Quick wins are a free list for the web guy; the pilot does not depend on him.
- The bot qualifies; a person closes. In person when staff are present.
- Rack QR: one per rack, opens the surfboards page with the shop chat open; works without WhatsApp.
- WhatsApp QR only on the door sign ("Closed? Talk to us on WhatsApp" + number) and at the till. Until WhatsApp Business is connected, those two point to the site chat.
- Shopify access: limited staff or collaborator account, apps, products, and orders only. No payments, payouts, or theme editing. James can remove it anytime.
- No fee during the 60-day pilot; Oren covers AI/cloud; James pays Meta, Shopify add-ons, and email. Switch off any time. Do not say "no risk."
- Post-pilot pricing: proposal by day 45, amounts TBD, James can say no.
- Surfboards ship only within the Philippines.
- Setup first; the 60 measured days start at go-live.
- Leave the dated placeholders: access check on Zoom on [date], go-live [date, set at the access check], day-60 meeting [date, set once go-live is fixed].
- Length: a document James can read in one sitting. Short sections, short paragraphs. The appendix is only a few sentences.

## Section order

Keep: Summary; What I saw; What I propose; How the pilot works; What we measure; Costs; What I need from you; Next steps; Appendix (the short WSL / e-shop audit).

