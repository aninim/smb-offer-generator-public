# Task: correct the WhatsApp coexistence line in v1.8

You are the Claude CLI on Oren Elimelech's Claude Pro plan. You MUST run as Fable 5.2 (`--model claude-fable-5-2`). If you are not Fable 5.2, stop and say so. Do not use Opus, Sonnet, Haiku, or any other model.

Do not use tools. Do not browse the web. Do not invent numbers, prices, stock, sources, or findings. Use only the verified facts below.

## What to do

The pack is the current v1.8 draft (2,787 words). Keep the same voice, section order, and all content except the WhatsApp coexistence bullet in §1 (the bullet that now says "Meta left the Philippines out when it launched that option"). Word cap: at most about 2,800 words. If the new wording is a little longer, trim a few words nearby, not the lead-flow entry points.

Reply with the full revised proposal in Markdown only. No preamble, no notes, no list of what you changed.

## Verified facts (live Meta and Chatwoot docs, checked 16 November 2026)

- Today the Philippines IS supported for WhatsApp Business app coexistence. Meta changelog, 23 October 2025: "The following countries/regions are now supported for Coexistence… Philippines…" No later removal found. Source: https://developers.facebook.com/docs/whatsapp/business-platform/changelog/
- At launch it WAS excluded. Meta blog, 19 March 2025: "This will be a global rollout excluding businesses in India, UK, EEA, Turkey, Japan, Nigeria, Australia, Philippines, South Korea, South Africa and Russia." Source: https://developers.facebook.com/blog/post/2025/03/19/introducing-api-solutions-for-whatsapp-business-users-launched/
- Do not leave the old line as the main claim: it is historically true but misleading now, because it reads as if the Philippines may still be left out.
- 14-day rule is still accurate: Meta documents `PRIMARY_INACTIVITY` as the primary device inactive for approximately 14 days. Source: https://developers.facebook.com/documentation/business-messaging/whatsapp/embedded-signup/onboarding-business-app-users/
- Documented fallbacks if coexistence / signup is not available for this number: (a) add a new number on the Cloud API; or (b) delete the WhatsApp Business app account and register that same number on the Cloud API (the phone app then stops working on that number, and chat history is not kept). Chatwoot coexistence works through Quick setup with Meta, not the manual/Twilio path.
- Still confirm in week 1 for James's specific number (eligibility is not verified until signup is tried).

## Replacement (plain words, tight)

Rewrite that one WhatsApp bullet so a reader learns: Meta now lets one number work in both the phone app and the inbox in the Philippines (added 23 October 2025); the plan is to connect the shop's existing number and keep the app working alongside the inbox; open the app at least about every 14 days; we confirm this for your number in week 1; if signup blocks it, the fallback is a new Cloud API number, or moving this number onto the API after removing it from the Business app (the phone app then stops working on that number).

Do not mention the March 2025 launch exclusion in the proposal (it is background only). Do not add source URLs to the proposal. Do not change the four lead-flow entry points, the auto-answer wording, Instagram, costs, appendix, or the contact line ([phone redacted] and [email redacted]).

----- BEGIN PACK: v1.8 PROPOSAL-pass5.md (2,787 words) -----
# Kudo Surf — proposal for James

From Oren Elimelech · 14 November 2026 · following our meeting at Greenhouse on 12 November

## Summary

James, you have seen the slides. This is the offer in writing.

The aim is to sell more surfboards (and anything people ask about: consignment, gear, repairs), with little extra work for your staff.

I propose a 60-day pilot with no fee. I replace the chat on your site with one that knows your surfboards, in the same spot. In the shop, a QR code on each rack opens your surfboards page with that chat already open. The same bot auto-answers prepared Q&A on site chat, WhatsApp, Messenger, Instagram and email. Staff see a conversation in the inbox only when the bot can't answer or the customer asks for a person.

When someone asks about a surfboard, the bot answers from your information and hands your staff a warm lead (see Surfboard lead flow). Your people close the sale in the shop.

We count surfboard enquiries and sales first, then what the bot does across the whole shop. Some pieces are still being built, so the 60 days start when they are ready. On day 60 you decide whether to keep it.

## What I saw

Everything here comes from your public site and shop, checked on 11 and 12 November with no login. A short audit is in the appendix.

The shop is good, the strongest online & shop I saw in Siargao: pesos, cash on delivery, free shipping in the Philippines. That is my view, not a market study.

But a surfboard buyer has no easy way to ask a question.

- No WhatsApp link anywhere on the site (a fix is in the quick-wins list).
- The site chat (Shopify Inbox) asked for sign-in on 11 Nov and answered 3 of 8 typical tourist questions. I did not re-run that test on the 12th.
- The "Help & FAQs" link opens the Terms page. There is no FAQ page.
- Five phone numbers and three emails across the site and listings. The contact page shows no opening hours.
- The two shipping pages disagree on courier and delivery times.

A Firewire Seaside Fish is listed at about PHP 61,500, and people ask questions before spending that. The 10% sign-up offer excludes surfboards, so a surfboard shopper gets nothing.

**Who visits Siargao.** Most visitors are Filipino: 82% in 2024 and 69% in January to August 2025 (DOT data reported by BusinessMirror and The Chronicle, 2025). They can have a surfboard shipped within the country. Israelis and many Europeans use WhatsApp for everything at home (99% of adults in Israel, Israel Internet Association 2025; about 91% of internet users in Spain, Statista Q3 2024), and travelers look for a number to tap. The chat on 11 Nov said surfboards ship only within the Philippines, so a foreign visitor buys on the island. WhatsApp helps before the trip and during the stay, not with overseas shipping.

## What I propose

Four things, each set up once. No custom projects.

**1. One bot, one inbox.** The same bot auto-answers prepared Q&A on site chat, WhatsApp, Messenger, Instagram and email. Staff see a conversation in the inbox only when the bot can't answer or the customer asks for a person. The inbox is one shared place (Chatwoot) for all five channels. I have already shown you the site chat path. Auto-answers on the other four channels are documented in Chatwoot, and I test them in week 1 of setup.

- **Site chat.** The new chat replaces your Shopify chat in the same spot, so there is still one chat. The aim: people can ask without getting stuck at sign-in.
- **On surfboard pages and racks.** An "Ask about this surfboard" button and one QR code per rack open the site chat, not WhatsApp (see Surfboard lead flow).
- **WhatsApp.** I plan to connect your existing WhatsApp Business number, so the shop phone's app keeps working alongside the inbox. Meta left the Philippines out when it launched that option, so we verify it in week 1. If it is unavailable, we agree the fallback then. If it is, the app must be opened at least every 14 days to stay connected.
- **On the door and at the till.** These are the only two WhatsApp QRs. The door sign reads "Closed? Talk to us on WhatsApp", with the QR and the number. Until WhatsApp is connected, both point to the site chat.
- **Messenger.** It stays, in the same inbox, if that is how local customers write.
- **Instagram DMs.** Your Instagram, ks.boardriders.surf.shop, has about 12,000 followers. It connects through the same Meta access as Messenger and adds nothing to my fee or the one inbox seat.
- **The bot qualifies, your staff close.** Nobody buys a PHP 61,500 surfboard from a bot.
- **Your best seller's knowledge.** I sit about 30 minutes with you and your best surfboard seller, and load how they fit a surfboard into the knowledge base.
- **Stock answers.** I first confirm that Shopify inventory matches the racks. Until then, the bot does not promise live stock.

The bot answers only from your information and hands off to staff when unsure. You review sample answers before anything goes live.

**2. Newsletter agent (optional).** An agent researches and drafts your monthly letter and emails it to you. You remain the editor and send it from your usual tool. Each issue gets a fixed surfboard slot: new, restocked, or consignment surfboards, with a tracked link and an "ask which fits" line.

**3. An owner view.** One simple dashboard for what I provide, not a system for running the shop. It shows the pilot scorecard, and stats and health for the site, the bot, and the newsletter. Every inbox message becomes a ticket, so each gets an owner, a timely reply and optional follow-up. Staff reply in the inbox, not here.

**4. A free quick-wins list for your web guy (optional).** Yours to keep, pilot or not. It covers surfboard pages first (reviews, more than one photo, one clear answer on shipping within the Philippines), a real FAQ page, one contact number, opening hours, shipping pages that match, and a faster mobile site. Plus a WhatsApp click-to-chat button (a wa.me link) in the site header and on product pages, so a prospect on the move can reach the shop in real time. I support whoever does it.

**Keeping the bot current.** Your staff keep the bot's knowledge current, and I make that easy, with guidance and simple tools by go-live. A question the bot misses lands on a missed-questions list, a staff member answers it in a line, and the bot uses that answer from then on. I watch what the bot missed or answered badly and help with anything tricky. A short monthly report shows what people asked and what changed.

## Surfboard lead flow

This part of the bot was not tested in the 16 November demo. I build and test it in the pilot.

**Entry points.** Four, alongside each other:

1. **Board-intent messages on any channel.** Anyone who asks about a surfboard on site chat, WhatsApp, Messenger, Instagram, or email.
2. **The WhatsApp click-to-chat button.** The wa.me link in the site header and on product pages, from the quick-wins list. Once WhatsApp is connected, that chat feeds this flow.
3. **The "Ask about this surfboard" button, on each product page.** It opens the site chat with that board already in the conversation: model, size, price, and link. The bot answers what it can, then asks a short set of qualifying questions, to filter serious buyers and prepare staff for an efficient warm follow-up. The lead record shows the board, the answers, and the score.
4. **One QR code per rack, in the shop.** For a customer who is shy, or when staff are busy. It opens your surfboards page with the shop chat already open, not WhatsApp. The bot asks which board they are looking at, or their level and size, links that board's page or suggests suitable others, then follows the same flow. The rack ID is tagged on the lead, so in-store scans are measurable.

The button and the rack QRs need theme access (or Google Tag Manager), and are built and tested in the pilot.

**Answer while warming up.** The bot answers what it can (stock, models, price ranges, consignment, repairs) and asks its own questions, a few at a time, never like an interrogation. It covers: skill level; board type and size; height and weight; budget; new, used, or consignment; Siargao dates; when they could visit; preferred contact; and name.

**Lead record.** Those answers land on the ticket in the inbox and the dashboard, with a score:

- **Hot:** can visit soon and enough fit details are known.
- **Warm:** interested, but a visit or some details are still open.
- **Cold:** only browsing, a long way off, or no fit yet.

**Hand-offs.** Three paths only:

1. A shop visit, with a suggested time and a short note for staff.
2. Staff follow-up, inside Meta's 24-hour messaging window, or with a WhatsApp template after it closes.
3. A waitlist or back-in-stock sign-up if nothing fits now. The bot takes the model, size, contact, and permission to contact them.

**Staff follow-up and outcomes.** Staff open the ticket, read the note, and reply or meet the customer. They mark the outcome: visited, bought, or lost, and why. That is how we measure whether surfboard sales lift.

**Sample.**

> **Customer:** Hi, I'm looking for a mid-length. What sizes do you have?
> **Bot:** So I point you to the right ones: how long have you been surfing, and roughly what are your height and weight?
> **Customer:** About two years. 178 cm, 80 kg. I'm here for another week.
> **Bot (later):** Could you come by the shop tomorrow afternoon? Tell me your name and the best way to reach you, and the staff will have options ready.

The flow covers only what you sell: boards, consignment, gear, and repairs.

## How the pilot works

Setup comes first; the 60 measured days start at go-live. Setup is not only access: the bot, the surfboard lead flow with its product-page button and rack QRs, the missed-questions list, the waitlist, the scorecard, and outcome marking are not built yet. We go live when they are ready and the access check is done. I will give you a date when I can keep it.

**Setup**

- **Access check.** Together we confirm every tool connects, and verify WhatsApp on your number.
- **Site chat, button, and rack-QR link.** I install them with a small snippet in your theme or Google Tag Manager.
- **Print.** I give you the rack QRs, the door sign, and the till QR.
- **Staff tools.** I show your staff the inbox and the missed-questions list.

**Live (day 1 to day 60)**

- Staff mark the outcome on each enquiry's ticket, including whether the buyer talked to the bot first. No separate log.
- A short scorecard every 2 weeks.
- Day 45: my pricing proposal. Day 60: we meet and you decide.

**Staff time.** One 30-minute session during setup, then about 15 minutes of feedback every 2 weeks.

## What we measure

Everything comes from the tickets plus tracked links, because surfboards also close in the shop and on WhatsApp.

**Surfboards**

- Enquiries, by channel and by rack.
- Leads passed to staff, and how fast staff replied.
- Sales where the buyer talked to the bot first.
- Waitlist sign-ups.

**Across the shop**

- Everything the bot answered, on any topic.
- Contacts while the shop was closed.
- Gear sales, and consignment and repair enquiries, the bot touched.
- Staff time saved, counted from questions the bot handled without staff. I will not forecast a figure.
- Missed questions, and whether staff filled the gap.

**Baseline.** Surfboard units and revenue for the 60 days before go-live and, where possible, the same period last year.

Surfboard sales may rise only a little, and 60-day numbers will probably be small, so I report counts and the story of each sale, not percentages. The value can still show across the shop.

## Costs

During the pilot I charge no set-up, professional, or monthly fee. I cover the AI and cloud costs, including the one inbox seat the pilot runs on, set up in the shop's name.

**What stays on your bill**

- Meta message fees, if any, on WhatsApp, Messenger, and Instagram, billed by Meta to your account. Meta's WhatsApp list rates for the Philippines (rate card effective 1 October 2026) are $0.0842 per delivered marketing message and $0.0113 per delivered utility, authentication, or service message, with the first 1,000 service messages per number each month free. I cannot give a monthly total before we know your volume, so we set a cap you approve before the bot sends any outbound message.
- Any Shopify add-on or email and newsletter cost.
- Any work your web guy does on the optional quick wins. I do not bill for site work.

Nothing else. I ask before any new cost.

**Terms.** Switch off any time. No contract. Your customer list stays yours.

No fee does not mean no cost: some staff time, the Meta fees, and the risk of a wrong answer, which your sample-answer review, the hand-off rule, and the missed-questions list limit.

**After the pilot.** The day-45 proposal follows what the pilot shows. I have no amounts today. After day 60 you choose a monthly fee, a share of sales, or I remove everything.

## What I need from you

- In week 1 of setup, access to your Meta assets: the WhatsApp Business account, the Facebook page, and the Instagram professional account linked to it.
- Theme access in Shopify, or Google Tag Manager, to replace the Shopify chat with the site chat. It also covers the button and the rack QRs.
- A limited Shopify staff or collaborator account, products and orders only, so the bot does not push surfboards you don't have and we can count sales. No payments, no payouts. It is written down, and you can remove it any time.
- Your last 60 days of surfboard sales, in units and revenue, and the same period last year if you have it.
- 30 minutes with you and your best surfboard seller.
- Shop information: stock, prices, consignment, repairs, and FAQs.
- One or two staff who keep the bot's knowledge current.
- Newsletter tool access, only if you want the newsletter agent.
- Optional: an introduction to your web guy, if you want the quick wins done during the pilot.

And four answers:

- Where your surfboard questions arrive today.
- Whether you want the newsletter agent.
- Whether you would want to offer rentals. It is only an idea, and nothing here assumes it.
- What would make you say "keep it" on day 60.

One request, not a condition: if the pilot goes well, I would like to write it up as a case study. Nothing is shared until you approve it.

## Next steps

- Access check: on Zoom, [date].
- Go-live: [date, set once the build is ready and the access check is done].
- Day-60 decision meeting: [date, set once go-live is fixed].

After the access check I will send these terms in one short message. If events or launches are coming, tell me the dates and I will have answers ready before the crowd arrives.

Oren Elimelech · [phone redacted] · [email redacted]

## Appendix: a short look at your e-shop and the WSL collection

This is what I could see on kudosurf.com / ksboardriders.com, where you sell the WSL collection, on 11 and 12 November. The shop loses sales on the path from looking to buying.

- **First impression.** The homepage opens with a row of WSL collection items, several labeled sold out (11 Nov, still there on 12 Nov), so a visitor first sees something they cannot buy. On 12 Nov a phone screenshot showed the 10% popup covering that row with an offer that excludes surfboards.
- **Surfboard pages.** On 11 Nov the PHP 61,500 Seaside Fish page showed no reviews, and 326 products had only one photo.
- **Speed.** On a phone, the homepage scored 40 of 100 in a lab test on 11 Nov, with about 9.7 seconds to the main content and about 6.1 MB of page. Desktop and laptop were not scored, because the test tool hit its quota.

Apart from speed and the popup, everything above shows on any screen.

----- END PACK -----
