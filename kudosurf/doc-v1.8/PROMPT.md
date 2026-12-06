# Task: write Kudo Surf proposal v1.8 for James

You are the Claude CLI on Oren Elimelech's Claude Pro plan. You MUST run as Fable 5.2 (`--model claude-fable-5-2`). If you are not Fable 5.2, stop and say so. Do not use Opus, Sonnet, Haiku, or any other model.

Do not use tools. Do not browse the web. Do not invent numbers, prices, stock, sources, or findings. If a figure is missing, leave it as a placeholder or omit it. Do not add new claims beyond the live v1.7 text and the instructions below.

## What to write

A complete, clean, James-facing proposal in Markdown, ready to send as a Google Doc titled **Kudo Surf — proposal for James**. This is v1.8.

Start from the current v1.7 text in the pack (`PROPOSAL.md`). Keep the same voice and the same section headings, in this order, with one new section added:

Title; Byline (keep 14 November 2026 and the Greenhouse meeting on 12 November); Summary; What I saw; What I propose; **Surfboard lead flow** (NEW); How the pilot works; What we measure; Costs; What I need from you; Next steps; Appendix: a short look at your e-shop and the WSL collection.

Write in first person as Oren ("I", "I connect it"). Address James as "you". Warm, plain, direct, BS-free. No marketing slogans. No AI-isms. No commentary to Oren in the output. No empty headings. No strikethrough. No author notes.

v1.7 is 2,497 words. v1.8 may be a little longer because of the new section, but the total must be at most about 2,800 words. Trim elsewhere so the new section fits. Every paragraph earns its place. Each point appears once.

Reply with the revised proposal only. No preamble, no notes, no list of what you changed.

## Apply all of these changes

### A) Add a section: Surfboard lead flow

Write it in full, but tight. This is the main addition. Place it after **What I propose** and before **How the pilot works**. It is how the surfboard part of the bot works, not a fifth product. Keep the "Four things" in What I propose.

Say plainly, in this section, that this lead flow was not tested in the 16 November demo and will be built and tested in the pilot. Add it to the unbuilt list in How the pilot works (alongside the bot, the missed-questions list, the waitlist, the scorecard, and outcome marking). Go-live is still when those pieces are ready and the access check is done. No promised calendar dates beyond the existing [date] placeholders.

Cover all of the following, once, without padding:

- **Trigger.** Board-intent signals on any channel: site chat, WhatsApp, Messenger, Instagram, and email. A person asking about a surfboard, scanning a rack QR, or tapping "Ask about this surfboard" starts this flow.
- **Answer while warming up.** The bot answers what it can (stock, models, price ranges, consignment, repairs) while naturally asking warm-up questions, a few at a time, never like an interrogation. The questions to cover, over the conversation not all at once: skill level; board type and size; height and weight; budget; new vs used or consignment; dates on the island or in Siargao; when they could visit the shop; preferred contact; and name.
- **Lead record.** What the dashboard / inbox ticket captures from that conversation, plus a hot / warm / cold score with simple, plain rules. Do not invent percentages or conversion rates. Keep the rules honest and short, for example: hot if they can visit soon and enough fit details are known; warm if they are interested but a visit or some details are still open; cold if they are only browsing, a long way off, or there is no fit yet.
- **Hand-offs.** Three paths only: (1) a shop visit, with a suggested time and a short note for staff; (2) staff follow-up, within the Meta 24-hour messaging window, or with a WhatsApp template if that window has closed; (3) a waitlist or back-in-stock sign-up if there is no fit right now. Staff still close the sale, in person, in the shop.
- **Staff follow-up and outcomes.** Short steps for staff, and outcome marking on the ticket: visited, bought, lost, and why. This is how surfboard-sale lift is measured. Do not invent a lift figure.
- **Sample.** A short bot exchange, 3 to 5 lines. No invented prices, no invented stock, no invented board models. You may use a generic mid-length / size question. Do not quote the PHP 61,500 Seaside Fish as if it is in this sample conversation unless the customer mentions it, and even then do not invent availability.
- **Offerings.** Only what KS actually sells: boards, consignment, gear, and repairs. No surf lessons. No rentals as an offering. The existing one-line question to James about whether he would want to offer rentals may stay in "What I need from you", as an idea only.

Tighten the existing "The bot qualifies, your staff close" bullet, the Summary line about collecting a warm lead, and any waitlist mention so they point to this section instead of repeating it.

### B) All-channel auto-answer

In the Summary and in **§1 One bot, one inbox**, use this wording (you may split it across two adjacent sentences, but keep the meaning exact):

"The same bot auto-answers prepared Q&A on site chat, WhatsApp, Messenger, Instagram and email. Staff see a conversation in the inbox only when the bot can't answer or the customer asks for a person."

Also note, once, that WhatsApp, Messenger, Instagram, and email auto-answers are documented in Chatwoot but will be tested in week 1. Do not claim they were live-proven in the demo. The site chat path is the one already shown.

Update the one-inbox channel list everywhere so it is: site chat, WhatsApp, Messenger, Instagram, and email.

### C) Add Instagram DMs back

Instagram DMs are in the offer again. The shop's Instagram is ks.boardriders.surf.shop, with about 12,000 followers. Connecting it uses the same Meta access as Messenger, at no extra cost to us (Oren's fee / the one inbox seat). Meta message fees, if any, still sit on the shop's bill, as with WhatsApp and Messenger.

In week 1, ask for Meta asset access to: the WhatsApp Business account, the Facebook page, and the Instagram professional account linked to that page. Remove the v1.7 line "Not Instagram."

### D) Keep everything else from v1.7

Keep the 60-day no-fee pilot; "No fee, switch off any time"; Oren covers AI and cloud during the pilot, including the one inbox seat in the shop's name; James pays Meta message fees (quote the same confirmed Philippines rates already in v1.7; do not invent a monthly total); staff close in person; one QR per rack to the site surfboards page with shop chat open, not WhatsApp; WhatsApp QRs only on the door and till; the week-1 WhatsApp coexistence verify and the 14-day app-open note; Chatwoot replacing Shopify Inbox, with theme or GTM access; no board-send in the offer; no "low season" claim; "shop" vs "Greenhouse" used consistently; [date] placeholders; the short WSL/e-shop appendix with the 11/12 November facts; contact after Next steps and before the appendix: [phone redacted] and [email redacted]; the existing rentals-as-an-idea question to James; no lessons.

Do not add competitor names, fulfilment-abroad offers, or new costs. Do not apply other review fixes except as listed above, or by deleting leftover repetition.

## Output

The full proposal in Markdown only. No preamble, no notes, no list of what you changed.

----- BEGIN PACK: v1.7 PROPOSAL.md -----
# Kudo Surf — proposal for James

From Oren Elimelech · 14 November 2026 · following our meeting at Greenhouse on 12 November

## Summary

James, you have seen the slides. This is the offer in writing, tightened after our talk, so we can agree on it and get to work.

The aim is to help you sell more surfboards (and basically anything people ask about: consignment, gear, repairs), with little extra work for your staff.

I propose a 60-day pilot with no fee. I replace the chat on your site with one that knows your surfboards, in the same spot. In the shop, a QR code on each rack opens your surfboards page with that chat already open. The same bot answers on WhatsApp and Messenger, and every message, email included, lands in one inbox.

The bot answers questions from your own information, collects what your staff need to fit a surfboard, and hands them a warm lead. Your people close the sale, in person, whenever they are in the shop.

We count surfboard enquiries and sales first, then what the bot does across the whole shop. Some pieces are still being built, so the 60 days start when they are ready. On day 60 you decide whether to keep it.

## What I saw

Everything here comes from your public site and shop, checked on 11 and 12 November with no login. A short audit is in the appendix.

The shop is good. It is the strongest online & shop I saw in Siargao: pesos, cash on delivery, free shipping in the Philippines. That is my view from looking around, not a market study.

But a surfboard buyer has no easy way to ask a question.

- There is no WhatsApp link anywhere on the site.
- The site chat (Shopify Inbox) asked for sign-in on 11 Nov and answered 3 of 8 typical tourist questions. I did not re-run that test on the 12th.
- The "Help & FAQs" link opens the Terms page. There is no FAQ page.
- I counted five phone numbers and three emails across the site and listings. The contact page shows no opening hours.
- The two shipping pages disagree on courier and delivery times.

A Firewire Seaside Fish is listed at about PHP 61,500, and people ask questions before spending that. The 10% sign-up offer does not include surfboards, so it gives a surfboard shopper nothing.

**Who visits Siargao.** Most visitors are Filipino: 82% in 2024 and 69% in January to August 2025 (DOT data reported by BusinessMirror and The Chronicle, 2025). They can have a surfboard shipped within the country. Israelis and many Europeans use WhatsApp for everything at home (99% of adults in Israel, Israel Internet Association 2025; about 91% of internet users in Spain, Statista Q3 2024), and travelers look for a number they can tap. The chat on 11 Nov said surfboards ship only within the Philippines, so a foreign visitor who wants one buys it on the island. WhatsApp helps before the trip and during the stay. It is not a way to ship surfboards overseas.

## What I propose

Four things, each set up once. No custom projects.

**1. One bot, one inbox.** One knowledge base answers on your site chat, WhatsApp, and Messenger. Those three and your email land in one shared inbox (Chatwoot), where your staff reply.

- **Site chat.** I replace your existing Shopify chat with the new one in the same spot, so there is still one chat, where it is today. The aim is that people can ask without getting stuck at sign-in.
- **On surfboard pages.** The aim is an "Ask about this surfboard" button that opens the chat with that surfboard already in the conversation.
- **On the racks.** One QR code per rack. If shy or staff is busy, a customer scans it. It opens the surfboards page on your site with the shop chat already open, not WhatsApp. The bot asks which surfboard they are looking at, or their level and size, and links them to that surfboard's page.
- **WhatsApp.** The plan is to connect your existing WhatsApp Business number, so the app on the shop phone keeps working alongside the inbox. Meta left the Philippines out when it launched that option, so we verify it in week 1. If it is not available, we agree the fallback then. If it is, the app must be opened at least every 14 days to stay connected.
- **On the door and at the till.** These are the only two WhatsApp QRs. The door sign reads "Closed? Talk to us on WhatsApp", with the QR and the number. Until WhatsApp is connected, both point to the site chat.
- **Messenger.** It stays, in the same inbox, if that is how local customers write.
- **The bot qualifies, your staff close.** Nobody buys a PHP 61,500 surfboard from a bot. It asks about level, weight, the waves they surf, and budget, then alerts your staff with a short summary. If staff are not in the shop, they pick it up in the inbox.
- **Your best seller's knowledge.** I sit for about 30 minutes with you and the person who sells surfboards best, and load how they fit a surfboard into the knowledge base.
- **Restock waitlist.** When a surfboard is out of stock or the buyer is not ready, the bot takes the model, size, contact, and their permission to be contacted.
- **Stock answers.** I will first confirm that Shopify inventory matches the racks. Until then, the bot does not promise live stock.

The bot answers only from your information and hands off to staff when unsure. You review sample answers before anything goes live.

**2. Newsletter agent (optional).** An agent researches and writes the first draft of your monthly letter and emails it to you. You remain the editor and send it from the tool you already use. Each issue gets a fixed surfboard slot: new, restocked, or consignment surfboards, with a tracked link and an "ask which fits" line.

**3. An owner view.** One simple dashboard for what I provide. It is not a system for running the shop. It shows the pilot scorecard, and stats and health for the site, the bot, and the newsletter. Every message in the inbox becomes a ticket, so each gets an owner, a timely reply and optional follow-up. Staff reply in the inbox, not from this view.

**4. A free quick-wins list for your web guy (optional).** Yours to keep, pilot or not, and the pilot does not depend on it. It covers surfboard pages first (reviews, more than one photo, one clear answer on shipping within the Philippines), a real FAQ page, one contact number, opening hours, shipping pages that match, and a faster mobile site. I will support whoever does it for you.

**Keeping the bot current.** Your staff keep the bot's knowledge current, and my job is to make that easy. I guide them and give them simple tools, in place by go-live. When the bot misses a question, it lands on a missed-questions list, a staff member answers it in a line, and the bot uses that answer from then on. I watch what the bot missed or answered badly and help with anything tricky. Once a month you get a short report on what people asked and what changed.

## How the pilot works

Setup comes first, and the 60 measured days start on the day we go live. Setup is not only access: the bot, the missed-questions list, the waitlist, the scorecard, and outcome marking are not built yet. We go live when they are ready and the access check is done. I will give you a date when I can keep it.

**Setup**

- Access check. We confirm together that every tool connects, and verify WhatsApp on your number.
- Baseline. Your recent sales, written down before anything changes.
- Site chat and button. I install them with a small snippet in your theme or Google Tag Manager.
- Print. I give you the rack QRs, the door sign, and the till QR.
- Staff tools. I show your staff the inbox and the missed-questions list.

**Live (day 1 to day 60)**

- Each enquiry is a ticket. Staff mark the outcome on it, including whether the buyer talked to the bot first. There is no separate log to keep.
- Every 2 weeks you get a short scorecard.
- On day 45 you get my pricing proposal. On day 60 we meet and you decide.

**Staff time.** I am proposing the one 30-minute session during setup, then about 15 minutes of feedback every 2 weeks. We have not agreed on this yet, so tell me if it does not fit.

## What we measure

Surfboards are the headline. But the bot answers questions about everything you sell, so we count across the whole shop. Everything comes from the tickets plus tracked links, because surfboards also close in the shop and on WhatsApp.

**Surfboards**

- Enquiries, by channel.
- Leads passed to staff, and how fast staff replied.
- Sales where the buyer talked to the bot first.
- Waitlist sign-ups.

**Across the shop**

- Everything the bot answered, on any topic.
- Contacts that came in while the shop was closed.
- Gear sales, and consignment and repair enquiries, the bot touched.
- Staff time saved, counted from the questions the bot handled without staff. I will not forecast a figure.
- Missed questions, and whether staff filled the gap.

**Baseline.** Surfboard units and revenue for the 60 days before go-live. Where possible, we also judge against the same period last year.

Surfboard sales may rise only a little. The value can still show across the shop: questions answered at night, staff spared the same question for the tenth time. Surfboard numbers over 60 days will probably be small, so I will report counts and the story of each sale, not percentages.

## Costs

During the pilot my fee is none: no set-up fee, no professional fee, no monthly fee. I cover the AI and cloud costs, including the one inbox seat the pilot runs on, set up in the shop's name. Setup, the staff tools, the quick-wins list, and my support are included.

**What stays on your bill**

- WhatsApp message fees, billed by Meta to your account. Meta's list rates for the Philippines (rate card effective 1 October 2026) are $0.0842 per delivered marketing message and $0.0113 per delivered utility, authentication, or service message, with the first 1,000 service messages per number each month free. I cannot give a monthly total before we know your volume, so we set a cap you approve before the bot sends any outbound message.
- Any Shopify add-on or email and newsletter cost.
- Any work your web guy does on the optional quick wins. I do not bill for site work.

Nothing else. I ask before any new cost.

**Terms.** No fee, switch off any time. No contract. Your customer list stays yours.

No fee does not mean no cost: some staff time, the Meta fees, and the risk of a wrong answer, which your sample-answer review, the hand-off rule, and the missed-questions list are there to limit.

**After the pilot.** The day-45 pricing proposal will be based on what the pilot actually shows. I have no amounts today and would rather not guess. After day 60 you choose a monthly fee, a share of sales, or I remove everything. You can say no.

## What I need from you

- In week 1 of setup, access to your Meta assets: the WhatsApp Business account and the Facebook page, so I can connect WhatsApp and Messenger. Not Instagram.
- Theme access in Shopify, or Google Tag Manager, so I can install the site chat in place of the existing Shopify chat.
- A limited Shopify staff or collaborator account, products and orders only, so the bot does not push surfboards you don't have and we can count sales. No payments, no payouts. It is written down, and you can remove it at any time.
- Your last 60 days of surfboard sales, in units and revenue, and the same period last year if you have it.
- 30 minutes with you and the person who sells surfboards best.
- Shop information: stock, prices, consignment, repairs, and FAQs.
- One or two staff who keep the bot's knowledge current.
- Access to your newsletter tool, only if you want the newsletter agent.
- Optional: an introduction to your web guy, only if you want the quick wins done during the pilot.

And four answers:

- Where your surfboard questions arrive today.
- Whether you want the newsletter agent.
- Whether rentals are something you would want to offer. It is only an idea, and nothing here assumes it.
- What would make you say "keep it" on day 60. That is the test I will work toward.

One request that is not a condition: if the pilot goes well, I would like to write it up as a case study. Nothing is shared unless you have read and approved it.

## Next steps

If you are willing, the first step is the access check.

- Access check: we can do it on Zoom on [date].
- Go-live: [date, set once the build is ready and the access check is done].
- Day-60 decision meeting: [date, set once go-live is fixed].

After the access check I will send you these terms in one short message, so we both have them in writing. If any events or launches are coming up, tell me the dates and I will have the answers ready before the crowd arrives.

Oren Elimelech · [phone redacted] · [email redacted]

## Appendix: a short look at your e-shop and the WSL collection

This is what I could see on kudosurf.com / ksboardriders.com, where you sell the WSL collection, without a login on 11 and 12 November. Where the shop loses sales is the path from looking to buying.

- **First impression.** The homepage opens with a row of WSL collection items, several labeled sold out (11 Nov, still there on 12 Nov), so the first thing a visitor sees is something they cannot buy. On 12 Nov a phone screenshot showed the 10% popup covering that row with an offer that excludes surfboards.
- **Surfboard pages.** On 11 Nov the PHP 61,500 Seaside Fish page showed no reviews, and 326 products had only one photo.
- **Speed.** On a phone, the homepage scored 40 of 100 in a lab test on 11 Nov, with about 9.7 seconds to the main content and about 6.1 MB of page. Desktop and laptop were not scored, because the test tool hit its quota.

Apart from speed and the popup, everything above shows on any screen, desktop and laptop included.

----- END PACK -----
