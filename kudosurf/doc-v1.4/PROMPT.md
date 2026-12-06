# Task: revise the Kudo Surf proposal to v1.4

You are Fable 5.2, running a one-off revision authorized by Oren Elimelech for this document only. Fable is otherwise banned; this is a one-time exception.

Do not use tools. Do not browse the web. Do not read or write files. Do not invent numbers, prices, conversion rates, or new findings. If a figure is missing, weak, or unconfirmed, leave it labeled as such. Dates on the 11 Nov tests stay dated. All previous TBDs stay TBD (access-check date, go-live date, day-60 meeting date, post-pilot pricing amounts, Meta rates, 15-minute cadence not yet agreed, Shopify stock vs racks, case-study permission, last year's sales if James has them, whether he wants the newsletter agent, what would make him say "keep it").

## What to write

A complete, clean, James-facing proposal in Markdown, ready to send as a Google Doc titled **Kudo Surf — proposal for James**. This is v1.4. Start from the current v1.3 text in the context. Apply the three change groups below, and keep everything else that still holds.

Write in first person as Oren ("I", "I connect it"). Address James as "you". Warm, plain, direct, BS-free. No marketing slogans. No AI-isms. No commentary to Oren in the output.

Reply with the revised proposal only. No preamble.

## Changes you must make

### 1. Rack QR: one per rack, opens the site (not WhatsApp)

There is **one QR code per rack, not one per surfboard**.

A rack QR opens the **general surfboards page on the site, with the shop chat already open**. It does **not** open WhatsApp.

The bot then asks which surfboard they are looking at, or asks their level and size, and **links them to that surfboard's page** (photos, specs, price, and stock).

Rack QRs **work without WhatsApp**. They do not wait for the WhatsApp Business account to be connected.

Update every place v1.3 said rack QRs open WhatsApp, or grouped the rack QR with the till and the door sign as WhatsApp QRs.

### 2. WhatsApp QR only on the door and at the till

WhatsApp QRs are **only**:

- on the **door sign**: "Closed? Talk to us on WhatsApp", plus the number
- **at the till**

These are for talking to a person, or for following up later. The bot can still answer first and staff pick up, as before, when a WhatsApp thread starts.

**Until the WhatsApp Business account is connected**, the door-sign and till QRs point to the **site chat** instead.

Do not put a WhatsApp QR on the racks.

### 3. Rename the button everywhere

The button on surfboard pages is now **"Ask about this surfboard"** — not "Ask about this board". Change every occurrence, including setup, live steps, costs, and any other mention. It still opens the same existing shop chat, with that surfboard already loaded in the conversation.

## Standing rules that still apply

- Only repeatable, set-up-once products: one bot (upgrade the existing Shopify Inbox / site chat + WhatsApp), optional newsletter agent, owner view / dashboard (stats, intake tickets, optional internal to-dos, weekly improvements). No custom website-fixing as paid work.
- The bot qualifies; a person closes. In person when staff are present; otherwise in the channel the enquiry came through.
- If the Shopify widget cannot host the bot, replace it in the same spot. One bot behind the site chat and WhatsApp.
- The chat update and the "Ask about this surfboard" button are a Shopify app setting plus a small snippet. James can enable them, or give Oren limited access for just that. The pilot does not depend on the web person. Only the optional quick-wins list waits for the web person.
- Shopify access: limited staff or collaborator account, apps, products, and orders only (install/configure the chat app, read catalog and stock, count orders). No payments, payouts, or theme editing. James can remove it anytime.
- No fee during the 60-day pilot; Oren covers AI/cloud; James pays Meta WhatsApp fees, Shopify add-ons, and email. Switch off any time. Do not say "no risk."
- Post-pilot pricing: proposal by day 45, amounts TBD, James can say no.
- Surfboards ship only within the Philippines.
- Use **surfboard** for the product. Use **owner view**, **dashboard**, or **tickets** for the system. Do not use "board" for both. The button label is now "Ask about this surfboard".
- Keep: "(as I recall from our talk)"; "You remain the editor"; tickets include "a timely reply and a follow-up"; internal to-dos optional; weekly fixes "with your staff"; setup first, 60 days from go-live; intake tickets carry the outcome, including whether the buyer talked to the bot first.
- Length: still a document James can read in one sitting. Short sections, short paragraphs.
- Contact, if you include it: [phone redacted], [email redacted].
- Leave the dated next-step placeholders: access check on [date], go-live [date, set at the access check], day-60 meeting [date, set once go-live is fixed].

## Section order

Keep the same headings: Summary; What I saw; What I propose; How the pilot works; What we measure; Costs; What I need from you; Next steps; Appendix (short public site / mobile / shop review). Be consistent about rack QRs vs door/till WhatsApp QRs in setup, live steps, and "What I need."

---

# Current v1.3 text (source)

The live Google Doc "Kudo Surf - proposal for James v1.3" (https://docs.google.com/document/d/167mrGkZptR5dJGERmjptzPbqI8V8gjL_LlKSeWA5SgU/edit) was re-read on 14 November 2026, about 12:18 PM Asia/Manila, via the user-Google-drive connector ([email redacted]), including comments. No further Oren edits or Drive comments were found. The text below is that current v1.3 proposal. Revise from this, not from an older draft.

# Kudo Surf — proposal for James

From Oren Elimelech · 14 November 2026 · following our meeting at the shop on 12 November

## Summary

James, you have seen the slides. This is the same offer in writing, tightened after our talk, so we can agree on it and get to work.

The aim is to help you sell more surfboards, with little extra work for your staff.

I propose a 60-day pilot with no fee. I upgrade the chat you already have on your site with surfboard knowledge. Then I connect the WhatsApp Business account you have but never connected, and put the same bot there. The bot answers surfboard questions from your own information, collects what your staff need to fit a surfboard, and hands them a warm lead. Your people close the sale, in person whenever they are in the shop. We count surfboard enquiries and surfboard sales before and after, and on day 60 you decide whether to keep it.

## What I saw

Everything here comes from your public site and shop, checked on 11 and 12 November with no login. Where a test is from the 11th only, I say so.

**The shop is good.** It is the strongest online shop I saw in Siargao: pesos, cash on delivery, free shipping in the Philippines. That is my view from looking around, not a market study.

**A surfboard buyer has no easy way to ask a question.**

- There is no WhatsApp link anywhere on the site. The WhatsApp Business account exists (as I recall from our talk) but was never connected.
- Your site already has a chat: Shopify's own chat widget (Shopify Inbox). On 11 Nov it asked for sign-in and answered 3 of 8 typical tourist questions. I did not re-run that test on the 12th. By 12 Nov the greeting was "Welcome to KS Boardriders Surf Shop. How can I help?"
- The "Help & FAQs" link opens the Terms page. There is no FAQ page.
- I counted five phone numbers and three emails across the site and listings. The contact page shows no opening hours.
- The two shipping pages disagree on courier and delivery times. Both send international orders to kudosurf.com, and the chat on 11 Nov said surfboards ship only within the Philippines.

**Surfboard pages carry a lot of weight.** A Firewire Seaside Fish is listed at about PHP 61,500, and people ask questions before spending that. The 10% sign-up offer does not include surfboards, so it gives a surfboard shopper nothing.

**Mobile speed.** The mobile score was 40 of 100 on 11 Nov. It was not re-measured on the 12th.

**Newsletter.** You collect signups in the footer and the popup, and you told me you send a letter monthly. I can't see sends or results from outside.

**Who visits Siargao.** Most visitors are Filipino: 82% in 2024 and 69% in January to August 2025 (DOT data reported by BusinessMirror and The Chronicle, 2025). They can have a surfboard shipped within the country. In two surveys (DOT 2022, via ILO; Caraga State University, 2023), 27–35% of visitors had been to Siargao before. That is not a return rate, and it says nothing about who buys surfboards.

**Foreign visitors.** Israelis and many Europeans use WhatsApp for everything at home (99% of adults in Israel, Israel Internet Association 2025; about 91% of internet users in Spain, Statista Q3 2024), and travelers look for a number they can tap. Because your surfboards ship only within the Philippines, a foreign visitor who wants one buys it on the island. WhatsApp helps before the trip and during the stay. It is not a way to ship surfboards overseas.

I don't yet know where your surfboard questions arrive today. If local customers write to you on Messenger, that stays. It is the first thing I will ask you.

## What I propose

Four things, each set up once. No custom projects.

**1. One bot, in two places.** One knowledge base, behind the chat already on your site and behind WhatsApp (I connect it).

- **The site chat is the one you already have.** I do not add a second chat. I upgrade your existing Shopify chat with surfboard knowledge. If the Shopify widget cannot host the bot, I replace it in the same spot, so you and your customers still see one chat where it is today.
- **Asking without sign-in.** On 11 Nov the chat asked for sign-in before it took a question. The upgrade aims to let people ask without getting stuck there. The chat's settings include a "Continue without signing in" option, but I have not tested it, so I will confirm it at the access check and not promise it now.
- **The bot qualifies, your staff close.** Nobody buys a PHP 61,500 surfboard from a bot. It asks about level, weight, the waves they surf, and budget. Then it alerts your staff with a short summary, and a person takes over. When staff are in the shop, they close the sale in person. When they are not, they pick it up in WhatsApp or the site chat.
- **On the site.** An "Ask about this board" button on surfboard pages opens that same chat, with the surfboard already loaded in the conversation.
- **In the shop.** QR codes on the surfboard racks and at the till open WhatsApp. The bot answers first, and staff pick up. Someone who walked in for wax can start a surfboard conversation.
- **On the door.** A sign: "Closed? Talk to us on WhatsApp", with the QR and the number.
- **Until WhatsApp is connected,** the QR codes and the door sign point to the site chat instead.
- **Your best seller's knowledge.** I sit for about 30 minutes with you and the person who sells surfboards best, and load how they fit a surfboard into the knowledge base.
- **Restock waitlist.** When a surfboard is out of stock or the buyer is not ready, the bot takes the model, size, contact, and their permission to be contacted.
- **Stock answers.** I will first confirm that Shopify inventory matches the racks. Until that is checked, the bot does not promise live stock.

The bot answers only from your information and hands off to staff when unsure. You review sample answers before anything goes live.

**2. Newsletter agent (optional).** An agent researches and writes the first draft of your monthly letter and emails it to you. You remain the editor and send it from the tool you already use. Each issue gets a fixed surfboard slot: new, restocked, or consignment surfboards, with a tracked link and an "ask which fits" line. The pilot does not need this.

**3. An owner view.** One simple dashboard for what I provide. It is not a system for running the shop.

- Stats and health for the site, the bot, and the newsletter.
- Messages from email, the site chat, and WhatsApp as tickets, so each gets an owner, a timely reply and a follow-up.
- Short internal to-dos (optional).

For the pilot, the scorecard at the top of the owner view shows surfboard enquiries, leads handed to staff, and surfboard sales.

**4. A free quick-wins list for your web person (optional).** Yours to keep, pilot or not. This is the only part that waits for your web person, and the pilot does not depend on it. I will support whoever does it for you. The list covers:

- Surfboard pages first: reviews, more than one photo, and one clear answer on surfboard shipping within the Philippines.
- A real FAQ page, one contact number, and opening hours.
- Shipping pages that match.
- A faster mobile site.

**Support.** Every week I read what the bot missed or answered badly, and fix it with your staff. I update the knowledge base monthly and on request. Before events and launches we prepare the likely questions. Once a month you get a short report on what people asked and what changed.

## How the pilot works

Setup comes first, and the 60 measured days start on the day we go live.

**Setup (before the 60 days)**

- **Access check.** We confirm together that every tool connects.
- **Baseline.** Your recent surfboard sales, written down before anything changes.
- **Knowledge.** Shop information, plus the 30-minute session with the person who sells surfboards best.
- **Site chat.** The chat update and the "Ask about this board" button are a Shopify app setting plus a small snippet. You can switch them on yourself and I will show you how, or you can give me limited access for just that work. Neither waits for your web person.
- **WhatsApp.** I start with the site chat, then connect WhatsApp.
- **In the shop.** I give you the QR codes and the door sign to print. Until WhatsApp is connected, they point to the site chat.
- **Review.** You read sample answers and approve them.

How long setup takes depends mostly on how fast access comes through. I will give you a go-live date at the access check.

**Live (day 1 to day 60)**

1. On the site, a customer taps "Ask about this board" on a surfboard page. It opens your shop chat with that surfboard already in the conversation. In the shop, the QR codes on the racks, at the till, and on the door sign open WhatsApp. Or they write to you on WhatsApp directly. It is the same bot each time, and it answers and qualifies.
2. Staff get the alert and summary. If they are in the shop with the customer, they close in person. If not, they pick it up in the channel the enquiry came through.
3. Each surfboard enquiry is a ticket in the owner view. Staff mark the outcome on that ticket, including whether the buyer talked to the bot first. There is no separate log to keep.
4. Every 2 weeks you get a short scorecard.
5. On day 45 you get my pricing proposal. On day 60 we meet and you decide.

**Staff time.** I am proposing the one 30-minute session during setup, then about 15 minutes of feedback every 2 weeks. We have not agreed this yet, so tell me if it does not fit. Beyond that, staff answer the leads the bot hands over and mark the outcomes on the tickets.

## What we measure

Surfboard leads and closed sales, not just link clicks. Unique links help count online orders, but surfboards also close in the shop and on WhatsApp, so links alone would miss them.

- **Baseline:** surfboard units and revenue for the 60 days before go-live. If you have the same period last year, that helps too, because the season and the WSL event can skew a plain before-and-after.
- **Enquiries:** surfboard enquiries, by channel.
- **Handoffs:** leads passed to staff, and how fast staff replied.
- **Sales:** surfboard sales where the buyer talked to the bot first, from the tickets plus the links.
- **Waitlist:** sign-ups.
- **Bot quality:** how many questions it answered, and the ones it missed.

Surfboard numbers over 60 days will probably be small, so I will report counts and the story of each sale, not percentages.

Before we start, I would like you to tell me what would make you say "keep it" on day 60. That is the test I will work toward.

## Costs

**Free during the pilot**

- No set-up fee, no professional fee, and no monthly fee from me.
- I cover the AI and cloud costs of the systems.
- The chat update and the "Ask about this board" button are part of my setup. You switch them on, or give me limited access for just that.
- The quick-wins list, and my support for whoever does that work.

**What stays on your bill**

- WhatsApp message fees, billed by Meta to your account. I will check the current rates, and we set a cap you approve before the bot sends any outbound message.
- Any Shopify add-on or email and newsletter cost.
- Any work your web person does on the site. That would only be the optional quick wins, and it is between you and them. I do not bill for site work.
- Nothing else. I ask before any new cost.

**Terms**

- You can switch it off at any time.
- Your customer list stays yours.
- No contract.

There is no fee, but it is not free of cost. It takes some staff time, there are the Meta fees, there is whatever your web person charges if you have the quick wins done, and the bot can give a wrong answer. Your sample-answer review, the hand-off rule, and the weekly fixes are there to limit the wrong answers.

**After the pilot.** By day 45 you get a pricing proposal based on what the pilot actually shows. I have no amounts today and would rather not guess. After day 60 you choose a monthly fee, a share of sales, or I remove everything. You can say no.

## What I need from you

- **Access to the WhatsApp Business account,** so I can connect it. Until it is connected, the QR codes in the shop and the door sign point to the site chat.
- **A limited Shopify staff or collaborator account,** with apps, products, and orders only. It is written down, and you can remove it at any time. It lets me:
  - install and configure the chat app
  - read the catalog and stock, so the bot does not push surfboards you don't have
  - count orders, so we can show surfboard sales

  No payments, no payouts, no theme editing.
- **Your last 60 days of surfboard sales,** in units and revenue, and the same period last year if you have it.
- **30 minutes** with you and the person who sells surfboards best.
- **Shop information:** stock, prices, rentals, and FAQs.
- **Access to your newsletter tool,** only if you want the newsletter agent.

Optional: an introduction to your web person, only if you want the quick wins done during the pilot.

And three answers: where your surfboard questions arrive today, whether you want the newsletter agent, and what would make you say "keep it" on day 60.

One request that is not a condition: if the pilot goes well, I would like to write it up as a case study. Nothing is shared unless you have read and approved it.

## Next steps

I would like to start this week, if you are willing.

- **Access check:** we can do it at the shop on [date].
- **Go-live:** [date, set at the access check].
- **Day-60 decision meeting:** [date, set once go-live is fixed].

After the access check I will send you these terms in one short message, so we both have them in writing. If any events or launches are coming up, tell me the dates and I will have the answers ready before the crowd arrives.

Oren Elimelech
[phone redacted] · [email redacted]

## Appendix: short public review of the site, mobile, and shop

This is what I could see without a login on 11 and 12 November. Tests from the 11th are dated, and I have not re-run them.

**Shop**

- **Basics:** prices in pesos, cash on delivery, and free shipping in the Philippines. This is the strong part.
- **Surfboard pages:** on 11 Nov the Seaside Fish page showed no reviews, and I noted 326 products with one photo. Neither was re-checked on 12 Nov.
- **Sign-up offer:** the 10% offer does not include surfboards.
- **Shipping pages:** one gives J&T delivery times. The other describes LBC on Tuesdays and Fridays, 6–8 business days. Both send international orders to kudosurf.com.

**Site**

- **Contact:** no WhatsApp link, five phone numbers and three emails across the site and listings, and no opening hours on the contact page.
- **FAQ:** the "Help & FAQs" link opens the Terms page. There is no FAQ page.
- **Chat:** the site uses Shopify's own chat (Shopify Inbox). On 11 Nov it asked for sign-in and answered 3 of 8 tourist questions. I did not re-run the test on 12 Nov. By then the greeting was "Welcome to KS Boardriders Surf Shop. How can I help?", and the chat's settings include a "Continue without signing in" option. This is the chat I would upgrade, not replace with a second one.

**Mobile**

- **Speed:** the mobile score was 40 of 100 on 11 Nov. It was not re-measured on 12 Nov.
- **Popup:** one phone screenshot on 12 Nov showed the 10% popup over the first product row. The chat button was still visible beside it. I did not open the chat under the popup, so I am not claiming it blocks the chat.