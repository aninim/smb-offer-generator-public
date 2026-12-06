# Task: tighten v1.8 back to the word cap, keeping the new entry points

You are the Claude CLI on Oren Elimelech's Claude Pro plan. You MUST run as Fable 5.2 (`--model claude-fable-5-2`). If you are not Fable 5.2, stop and say so. Do not use Opus, Sonnet, Haiku, or any other model.

Do not use tools. Do not browse the web. Do not invent numbers, prices, stock, sources, or findings. Do not invent the shop's WhatsApp number.

## What to do

The pack is the current v1.8 draft after adding the lead-flow entry points. It is 2,969 words. The cap is at most about 2,800 words. Cut about 170 to 200 words by tightening sentences and removing leftover repetition. Do not drop required content. Do not add new claims.

Keep the same section order, voice, byline (14 November 2026, Greenhouse on 12 November), contact line ([phone redacted] and [email redacted]), and [date] placeholders.

Reply with the full tightened proposal in Markdown only. No preamble, no notes, no list of what you changed.

## Must keep, uncut in substance

- The exact auto-answer wording in the Summary and §1: "The same bot auto-answers prepared Q&A on site chat, WhatsApp, Messenger, Instagram and email. Staff see a conversation in the inbox only when the bot can't answer or the customer asks for a person."
- Instagram DMs: ks.boardriders.surf.shop, about 12,000 followers, same Meta access as Messenger, no extra cost to Oren's fee or the inbox seat.
- The four **Entry points** in Surfboard lead flow, still in full though you may tighten wording slightly:
  1. Board-intent messages on any channel (site chat, WhatsApp, Messenger, Instagram, email).
  2. The WhatsApp click-to-chat button (wa.me in the header and on product pages; feeds this flow once WhatsApp is connected).
  3. The "Ask about this surfboard" button on each product page: opens site chat with that board already in the conversation (model, size, price, link); the bot answers, then asks a short set of qualifying questions to filter serious buyers and prepare staff for an efficient warm follow-up; the lead record shows the board, the answers, and the score.
  4. One QR per rack: shy customer or staff busy; opens the surfboards page with the shop chat already open, NOT WhatsApp; the bot asks which board they are looking at, or their level and size, links that board's page and/or suggests suitable others, then follows the same flow; the rack ID is tagged on the lead so in-store scans are measurable.
- The note that the button and rack QRs need theme access (or GTM) and are built and tested in the pilot; they stay on the unbuilt list before go-live. Theme access in "What I need from you" also covers the button and rack QRs.
- The rest of the lead flow: not tested on 16 November; warmup questions; hot/warm/cold; three hand-offs; outcome marking (visited, bought, lost and why); 3-5 line sample with no invented prices or stock; only boards, consignment, gear and repairs.
- 60-day no-fee pilot; Meta Philippines rates as already written; Chatwoot; WhatsApp coexistence verify and 14-day app-open; door and till as the only two WhatsApp QRs; no WhatsApp link on the site (fix in the quick-wins list); the WhatsApp click-to-chat quick-win; appendix facts; rentals only as an idea to ask James; no lessons.

Target: 2,800 words or a little under. Count as you write. Do not go back over 2,800.

----- BEGIN PACK: v1.8 PROPOSAL-pass4.md (2,969 words) -----
# Kudo Surf — proposal for James

From Oren Elimelech · 14 November 2026 · following our meeting at Greenhouse on 12 November

## Summary

James, you have seen the slides. This is the offer in writing.

The aim is to help you sell more surfboards (and anything people ask about: consignment, gear, repairs), with little extra work for your staff.

I propose a 60-day pilot with no fee. I replace the chat on your site with one that knows your surfboards, in the same spot. In the shop, a QR code on each rack opens your surfboards page with that chat already open. The same bot auto-answers prepared Q&A on site chat, WhatsApp, Messenger, Instagram and email. Staff see a conversation in the inbox only when the bot can't answer or the customer asks for a person.

When someone asks about a surfboard, the bot answers from your own information and hands your staff a warm lead (see Surfboard lead flow). Your people close the sale, in person, in the shop.

We count surfboard enquiries and sales first, then what the bot does across the whole shop. Some pieces are still being built, so the 60 days start when they are ready. On day 60 you decide whether to keep it.

## What I saw

Everything here comes from your public site and shop, checked on 11 and 12 November with no login. A short audit is in the appendix.

The shop is good, the strongest online & shop I saw in Siargao: pesos, cash on delivery, free shipping in the Philippines. That is my view, not a market study.

But a surfboard buyer has no easy way to ask a question.

- No WhatsApp link anywhere on the site (a fix is in the quick-wins list).
- The site chat (Shopify Inbox) asked for sign-in on 11 Nov and answered 3 of 8 typical tourist questions. I did not re-run that test on the 12th.
- The "Help & FAQs" link opens the Terms page. There is no FAQ page.
- I counted five phone numbers and three emails across the site and listings. The contact page shows no opening hours.
- The two shipping pages disagree on courier and delivery times.

A Firewire Seaside Fish is listed at about PHP 61,500, and people ask questions before spending that. The 10% sign-up offer excludes surfboards, so it gives a surfboard shopper nothing.

**Who visits Siargao.** Most visitors are Filipino: 82% in 2024 and 69% in January to August 2025 (DOT data reported by BusinessMirror and The Chronicle, 2025). They can have a surfboard shipped within the country. Israelis and many Europeans use WhatsApp for everything at home (99% of adults in Israel, Israel Internet Association 2025; about 91% of internet users in Spain, Statista Q3 2024), and travelers look for a number they can tap. The chat on 11 Nov said surfboards ship only within the Philippines, so a foreign visitor who wants one buys it on the island. WhatsApp helps before the trip and during the stay, not for shipping surfboards overseas.

## What I propose

Four things, each set up once. No custom projects.

**1. One bot, one inbox.** The same bot auto-answers prepared Q&A on site chat, WhatsApp, Messenger, Instagram and email. Staff see a conversation in the inbox only when the bot can't answer or the customer asks for a person. The inbox is one shared place (Chatwoot) for all five channels. The site chat path is the one I have already shown you. Auto-answers on WhatsApp, Messenger, Instagram and email are documented in Chatwoot, and I test them in week 1 of setup.

- **Site chat.** I replace your existing Shopify chat with the new one in the same spot, so there is still one chat. The aim is that people can ask without getting stuck at sign-in.
- **On surfboard pages.** An "Ask about this surfboard" button opens the chat on that board (see Surfboard lead flow).
- **On the racks.** One QR code per rack opens the site chat, not WhatsApp (see Surfboard lead flow).
- **WhatsApp.** The plan is to connect your existing WhatsApp Business number, so the app on the shop phone keeps working alongside the inbox. Meta left the Philippines out when it launched that option, so we verify it in week 1. If it is not available, we agree the fallback then. If it is, the app must be opened at least every 14 days to stay connected.
- **On the door and at the till.** These are the only two WhatsApp QRs. The door sign reads "Closed? Talk to us on WhatsApp", with the QR and the number. Until WhatsApp is connected, both point to the site chat.
- **Messenger.** It stays, in the same inbox, if that is how local customers write.
- **Instagram DMs.** Your Instagram, ks.boardriders.surf.shop, has about 12,000 followers. It connects through the same Meta access as Messenger and adds nothing to my fee or to the one inbox seat.
- **The bot qualifies, your staff close.** Nobody buys a PHP 61,500 surfboard from a bot.
- **Your best seller's knowledge.** I sit about 30 minutes with you and your best surfboard seller, and load how they fit a surfboard into the knowledge base.
- **Stock answers.** I first confirm that Shopify inventory matches the racks. Until then, the bot does not promise live stock.

The bot answers only from your information and hands off to staff when unsure. You review sample answers before anything goes live.

**2. Newsletter agent (optional).** An agent researches and writes the first draft of your monthly letter and emails it to you. You remain the editor and send it from the tool you already use. Each issue gets a fixed surfboard slot: new, restocked, or consignment surfboards, with a tracked link and an "ask which fits" line.

**3. An owner view.** One simple dashboard for what I provide, not a system for running the shop. It shows the pilot scorecard, and stats and health for the site, the bot, and the newsletter. Every message in the inbox becomes a ticket, so each gets an owner, a timely reply and optional follow-up. Staff reply in the inbox, not from this view.

**4. A free quick-wins list for your web guy (optional).** Yours to keep, pilot or not. The pilot does not depend on it. It covers surfboard pages first (reviews, more than one photo, one clear answer on shipping within the Philippines), a real FAQ page, one contact number, opening hours, shipping pages that match, and a faster mobile site. Plus a WhatsApp click-to-chat button (a wa.me link) in the site header and on product pages, so a prospect on the move can reach the shop in real time (see Surfboard lead flow). I support whoever does it.

**Keeping the bot current.** Your staff keep the bot's knowledge current. My job is to make that easy, with guidance and simple tools by go-live. A question the bot misses lands on a missed-questions list, a staff member answers it in a line, and the bot uses that answer from then on. I watch what the bot missed or answered badly and help with anything tricky. Each month you get a short report on what people asked and what changed.

## Surfboard lead flow

This part of the bot was not tested in the 16 November demo. I build and test it in the pilot.

**Entry points.** Four, alongside each other:

1. **Board-intent messages on any channel.** Anyone who asks about a surfboard on site chat, WhatsApp, Messenger, Instagram, or email.
2. **The WhatsApp click-to-chat button.** The wa.me link in the site header and on product pages, from the quick-wins list. Once WhatsApp is connected, that chat feeds this same flow.
3. **The "Ask about this surfboard" button, on each surfboard product page.** It opens the site chat with that board already in the conversation: model, size, price, and link. The bot answers what it can about that board, then asks a short set of qualifying questions, to filter serious buyers and prepare staff for an efficient warm follow-up. The lead record shows the board, the answers, and the score.
4. **One QR code per rack, in the shop.** A customer who is shy, or comes when staff are busy, scans it. It opens the surfboards page on your site with the shop chat already open, not WhatsApp. The bot asks which board they are looking at, or their level and size, links that board's page or suggests suitable others, then follows the same flow. The rack ID is tagged on the lead, so in-store scans are measurable.

The button and the rack QRs both need theme access (or Google Tag Manager), and are built and tested in the pilot.

**Answer while warming up.** The bot answers what it can (stock, models, price ranges, consignment, repairs) and asks its own questions, a few at a time, never like an interrogation. It covers: skill level; board type and size; height and weight; budget; new, used, or consignment; their dates in Siargao; when they could visit the shop; preferred contact; and name.

**Lead record.** Those answers land on the ticket in the inbox and the dashboard, with a score:

- **Hot:** can visit soon and enough fit details are known.
- **Warm:** interested, but a visit or some details are still open.
- **Cold:** only browsing, a long way off, or no fit yet.

**Hand-offs.** Three paths only:

1. A shop visit, with a suggested time and a short note for staff.
2. Staff follow-up, inside Meta's 24-hour messaging window, or with a WhatsApp template after it closes.
3. A waitlist or back-in-stock sign-up if nothing fits now. The bot takes the model, size, contact, and permission to contact them.

**Staff follow-up and outcomes.** Staff open the ticket, read the note, and reply or meet the customer. They mark the outcome on the ticket: visited, bought, or lost, and why. That marking is how we measure whether surfboard sales lift.

**Sample.**

> **Customer:** Hi, I'm looking for a mid-length. What sizes do you have?
> **Bot:** So I point you to the right ones: how long have you been surfing, and roughly what are your height and weight?
> **Customer:** About two years. 178 cm, 80 kg. I'm here for another week.
> **Bot:** Thanks. New only, or are used and consignment fine too? And is there a budget to stay within?
> **Bot (later):** Could you come by the shop tomorrow afternoon? Tell me your name and the best way to reach you, and the staff will have options ready.

The flow covers only what you sell: boards, consignment, gear, and repairs.

## How the pilot works

Setup comes first, and the 60 measured days start at go-live. Setup is not only access: the bot, the surfboard lead flow with its product-page button and rack QRs, the missed-questions list, the waitlist, the scorecard, and outcome marking are not built yet. We go live when they are ready and the access check is done. I will give you a date when I can keep it.

**Setup**

- Access check. We confirm together that every tool connects, and verify WhatsApp on your number.
- Baseline. Your recent sales, written down before anything changes.
- Site chat, button, and rack-QR link. I install them with a small snippet in your theme or Google Tag Manager.
- Print. I give you the rack QRs, the door sign, and the till QR.
- Staff tools. I show your staff the inbox and the missed-questions list.

**Live (day 1 to day 60)**

- Each enquiry is a ticket. Staff mark the outcome on it, including whether the buyer talked to the bot first. No separate log.
- Every 2 weeks you get a short scorecard.
- On day 45 you get my pricing proposal. On day 60 we meet and you decide.

**Staff time.** I propose one 30-minute session during setup, then about 15 minutes of feedback every 2 weeks.

## What we measure

Surfboards are the headline, but we count across the whole shop. Everything comes from the tickets plus tracked links, because surfboards also close in the shop and on WhatsApp.

**Surfboards**

- Enquiries, by channel and by rack.
- Leads passed to staff, and how fast staff replied.
- Sales where the buyer talked to the bot first.
- Waitlist sign-ups.

**Across the shop**

- Everything the bot answered, on any topic.
- Contacts that came in while the shop was closed.
- Gear sales, and consignment and repair enquiries, the bot touched.
- Staff time saved, counted from questions the bot handled without staff. I will not forecast a figure.
- Missed questions, and whether staff filled the gap.

**Baseline.** Surfboard units and revenue for the 60 days before go-live. Where possible, also against the same period last year.

Surfboard sales may rise only a little. The value can still show across the shop: questions answered at night, staff spared repeat questions. Surfboard numbers over 60 days will probably be small, so I report counts and the story of each sale, not percentages.

## Costs

During the pilot I charge no set-up, professional, or monthly fee. I cover the AI and cloud costs, including the one inbox seat the pilot runs on, set up in the shop's name. Setup, the staff tools, the quick-wins list, and my support are included.

**What stays on your bill**

- Meta message fees, if any, on WhatsApp, Messenger, and Instagram, billed by Meta to your account. Meta's WhatsApp list rates for the Philippines (rate card effective 1 October 2026) are $0.0842 per delivered marketing message and $0.0113 per delivered utility, authentication, or service message, with the first 1,000 service messages per number each month free. I cannot give a monthly total before we know your volume, so we set a cap you approve before the bot sends any outbound message.
- Any Shopify add-on or email and newsletter cost.
- Any work your web guy does on the optional quick wins. I do not bill for site work.

Nothing else. I ask before any new cost.

**Terms.** Switch off any time. No contract. Your customer list stays yours.

No fee does not mean no cost: some staff time, the Meta fees, and the risk of a wrong answer, which your sample-answer review, the hand-off rule, and the missed-questions list limit.

**After the pilot.** The day-45 proposal will be based on what the pilot shows. I have no amounts today. After day 60 you choose a monthly fee, a share of sales, or I remove everything.

## What I need from you

- In week 1 of setup, access to your Meta assets: the WhatsApp Business account, the Facebook page, and the Instagram professional account linked to that page.
- Theme access in Shopify, or Google Tag Manager, to install the site chat in place of the Shopify chat. It also covers the button and the rack QRs.
- A limited Shopify staff or collaborator account, products and orders only, so the bot does not push surfboards you don't have and we can count sales. No payments, no payouts. It is written down, and you can remove it at any time.
- Your last 60 days of surfboard sales, in units and revenue, and the same period last year if you have it.
- 30 minutes with you and your best surfboard seller.
- Shop information: stock, prices, consignment, repairs, and FAQs.
- One or two staff who keep the bot's knowledge current.
- Access to your newsletter tool, only if you want the newsletter agent.
- Optional: an introduction to your web guy, if you want the quick wins done during the pilot.

And four answers:

- Where your surfboard questions arrive today.
- Whether you want the newsletter agent.
- Whether rentals are something you would want to offer. It is only an idea, and nothing here assumes it.
- What would make you say "keep it" on day 60.

One request, not a condition: if the pilot goes well, I would like to write it up as a case study. Nothing is shared until you have approved it.

## Next steps

- Access check: on Zoom, [date].
- Go-live: [date, set once the build is ready and the access check is done].
- Day-60 decision meeting: [date, set once go-live is fixed].

After the access check I will send you these terms in one short message. If events or launches are coming up, tell me the dates and I will have answers ready before the crowd arrives.

Oren Elimelech · [phone redacted] · [email redacted]

## Appendix: a short look at your e-shop and the WSL collection

This is what I could see on kudosurf.com / ksboardriders.com, where you sell the WSL collection, on 11 and 12 November. Where the shop loses sales is the path from looking to buying.

- **First impression.** The homepage opens with a row of WSL collection items, several labeled sold out (11 Nov, still there on 12 Nov), so the first thing a visitor sees is something they cannot buy. On 12 Nov a phone screenshot showed the 10% popup covering that row with an offer that excludes surfboards.
- **Surfboard pages.** On 11 Nov the PHP 61,500 Seaside Fish page showed no reviews, and 326 products had only one photo.
- **Speed.** On a phone, the homepage scored 40 of 100 in a lab test on 11 Nov, with about 9.7 seconds to the main content and about 6.1 MB of page. Desktop and laptop were not scored, because the test tool hit its quota.

Apart from speed and the popup, everything above shows on any screen.

----- END PACK -----
