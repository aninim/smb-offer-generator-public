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


---

# Source: Oren's edited v1.4.1

# Kudo Surf — proposal for James

*From Oren Elimelech · 14 November 2026 · following our meeting at Greenhouse on 12 November*

## Summary

James, you have seen the slides. This is the same offer in writing, tightened after our talk, so we can agree on it and get to work.

The aim is to help you sell more surfboards (and basically anything people ask about), with little extra work for your staff.

I propose a 60-day pilot with no fee. I upgrade the chat you already have on your site with surfboard knowledge. In the shop, a QR code on each rack opens your surfboards page with that chat already open. Then I connect the WhatsApp Business account you have but never connected (if understood correctly), and put the same bot there. The bot answers surfboard questions from your own information, collects what your staff need to fit a surfboard, and hands them a warm lead. Your people close the sale, in person, whenever they are in the shop.   
We count surfboard enquiries and surfboard sales before and after, and on day 60 you decide whether to keep it.

## What I saw

Everything here comes from your public site and shop, checked on 11 and 12 November with no login. ~~Where a test is from the 11th only, I say so.~~

**The shop is good.** It is the strongest online/shop I saw in Siargao: pesos, cash on delivery, free shipping in the Philippines. That is my view from looking around, not a market study.

**A surfboard buyer has no easy way to ask a question.**

- There is no WhatsApp link anywhere on the site. The WhatsApp Business account exists (as I recall from our talk) but was never connected.  
- Your site already has a chat: Shopify's own chat widget (Shopify Inbox). On 11 Nov it asked for sign-in and answered 3 of 8 typical tourist questions. I did not re-run that test on the 12th. By 12 Nov the greeting was "Welcome to KS Boardriders Surf Shop. How can I help?"  
- The "Help & FAQs" link opens the Terms page. There is no FAQ page.  
- I counted five phone numbers and three emails across the site and listings. The contact page shows no opening hours.  
- The two shipping pages disagree on courier and delivery times. Both send international orders to kudosurf.com, and the chat on 11 Nov said surfboards ship only within the Philippines.

**Surfboard pages carry a lot of weight.** A Firewire Seaside Fish is listed at about PHP 61,500, and people ask questions before spending that. The 10% sign-up offer does not include surfboards, so it gives a surfboard shopper nothing.

**Mobile speed.** The mobile score was 40 of 100 on 11 Nov. ~~It was not re-measured on the 12th.~~

**Newsletter.** You collect signups in the footer and the popup, and you told me you send a letter monthly. I can't see sends or results from outside.

**Who visits Siargao.** Most visitors are Filipino: 82% in 2024 and 69% in January to August 2025 (DOT data reported by BusinessMirror and The Chronicle, 2025). They can have a surfboard shipped within the country. In two surveys (DOT 2022, via ILO; Caraga State University, 2023), 27–35% of visitors had been to Siargao before. That is not a return rate, and it says nothing about who buys surfboards.

**Foreign visitors.** Israelis and many Europeans use WhatsApp for everything at home (99% of adults in Israel, Israel Internet Association 2025; about 91% of internet users in Spain, Statista Q3 2024), and travelers look for a number they can tap. Because your surfboards ship only within the Philippines, a foreign visitor who wants one buys it on the island. WhatsApp helps before the trip and during the stay. It is not a way to ship surfboards overseas.

I don't yet know where your surfboard questions arrive today. If local customers write to you on Messenger, that stays. It is the first thing I will ask you.

## What I propose

Four things, each set up once. No custom projects.

**1\. One bot, in two places.** One knowledge base, behind the chat already on your site and behind WhatsApp (I connect it).

- **The site chat is the one you already have.** I do not add a second chat. I upgrade your existing Shopify chat with surfboard knowledge. If the Shopify widget cannot host the bot, I replace it in the same spot, so you and your customers still see one chat where it is today.  
- **Asking without sign-in.** On 11 Nov the chat asked for sign-in before it took a question. The upgrade aims to let people ask without getting stuck there. The chat's settings include a "Continue without signing in" option, but I have not tested it, so I will confirm it at the access check and not promise it now.  
- **The bot qualifies, your staff close.** Nobody buys a PHP 61,500 surfboard from a bot. It asks about level, weight, the waves they surf, and budget. Then it alerts your staff with a short summary, and a person takes over. When staff are in the shop, they close the sale in person. When they are not, they pick it up in the channel the enquiry came through.  
- **On the site.** An "Ask about this surfboard" button on surfboard pages opens that same chat, with that surfboard already loaded in the conversation.  
- **On the racks.** One QR code per rack~~, not one per surfboard~~. It opens the general surfboards page on your site, with the shop chat already open. The bot asks which surfboard they are looking at, or asks their level and size, and links them to that surfboard's page: photos, specs, price, and stock. Someone who walked in for wax can start a surfboard conversation. The rack QRs do not use WhatsApp, so they work before the WhatsApp Business account is connected.  
- **On the door and at the till.** These are the only two WhatsApp QRs. The door sign reads "Closed? Talk to us on WhatsApp", with the QR and the number. The second QR sits at the till. Both are for talking to a person, or for following up later. When a WhatsApp thread starts, the bot answers first, and staff pick up.  
- **Until the WhatsApp Business account is connected,** the door-sign and till QRs point to the site chat instead.  
- **Your best seller's knowledge.** I sit for about 30 minutes with you and the person who sells surfboards best, and load how they fit a surfboard into the knowledge base.  
- **Restock waitlist.** When a surfboard is out of stock or the buyer is not ready, the bot takes the model, size, contact, and their permission to be contacted.  
- **Stock answers.** I will first confirm that Shopify inventory matches the racks. Until that is checked, the bot does not promise live stock. The surfboard page shows whatever Shopify shows.

The bot answers only from your information and hands off to staff when unsure. You review sample answers before anything goes live.

**2\. Newsletter agent (optional).** An agent researches and writes the first draft of your monthly letter and emails it to you. You remain the editor and send it from the tool you already use. Each issue gets a fixed surfboard slot: new, restocked, or consignment surfboards, with a tracked link and an "ask which fits" line. ~~The pilot does not need this.~~

**3\. An owner view.** One simple dashboard for what I provide. It is not a system for running the shop.

- Stats and health for the site, the bot, and the newsletter.  
- Messages from email, the site chat, and WhatsApp as tickets, so each gets an owner, a timely reply and optional follow-up.  
- Short internal to-dos (optional).

For the pilot, the scorecard at the top of the owner view shows surfboard enquiries, leads handed to staff, and surfboard sales.

**4\. A free quick-wins list for your web guy (optional).** Yours to keep, pilot or not. This is the only part that waits for your web person, and the pilot does not depend on it. I will support whoever does it for you. The list covers:

- Surfboard pages first: reviews, more than one photo, and one clear answer on surfboard shipping within the Philippines.  
- A real FAQ page, one contact number, and opening hours.  
- Shipping pages that match.  
- A faster mobile site.

**Support.** Every week I read what the bot missed or answered badly, and fix it with your staff. I update the knowledge base monthly and on request. Before events and launches we prepare the likely questions. Once a month you get a short report on what people asked and what changed.

## 

## How the pilot works

Setup comes first, and the 60 measured days start on the day we go live.

**Setup (before the 60 days)**

- **Access check.** We confirm together that every tool connects.  
- **Baseline.** Your recent surfboard sales, written down before anything changes.  
- **Knowledge.** Shop information, plus the 30-minute session with the person who sells surfboards best.  
- **Site chat.** The chat update and the "Ask about this surfboard" button are a Shopify app setting plus a small snippet. You can switch them on yourself and I will show you how, or you can give me limited access for just that work. Neither waits for your web person.  
- **Rack QRs.** I give you one QR code per rack to print. Each opens the surfboards page with the shop chat already open. They do not wait for WhatsApp.  
- **WhatsApp.** I start with the site chat, then connect WhatsApp.  
- **Door and till.** I give you the door sign and the till QR to print. These are the WhatsApp QRs. Until the WhatsApp Business account is connected, they point to the site chat.  
- **Review.** You read sample answers and approve them.

How long setup takes depends mostly on how fast access comes through. I will give you a go-live date at the access check.

**Live (day 1 to day 60\)**

1. A customer reaches the bot in one of three ways. It is the same bot each time, and it answers and qualifies.  
   - **On the site:** they tap "Ask about this surfboard" on a surfboard page. It opens your shop chat with that surfboard already in the conversation.  
   - **At a rack:** If shy or staff is busy, they can scan the rack QR. It opens the surfboards page with the shop chat already open. The bot asks which surfboard they are looking at, or their level and size, and links them to that surfboard's page.  
   - **At the door or the till:** they scan the WhatsApp QR, or write to you on WhatsApp directly.  
2. Staff get the alert and summary. If they are in the shop with the customer, they close in person. If not, they pick it up in the channel the enquiry came through.  
3. Each surfboard enquiry is a ticket in the owner view. Staff mark the outcome on that ticket, including whether the buyer talked to the bot first. There is no separate log to keep.  
4. Every 2 weeks you get a short scorecard.  
5. On day 45 you get my pricing proposal. On day 60 we meet and you decide.

**Staff time.** I am proposing the one 30-minute session during setup, then about 15 minutes of feedback every 2 weeks. We have not agreed on this yet, so tell me if it does not fit.   
Beyond that, staff answer the leads the bot hands over and mark the outcomes on the tickets.

## What we measure

Surfboard leads and closed sales, not just link clicks. Unique links help count online orders, but surfboards also close in the shop and on WhatsApp, so links alone would miss them.

- **Baseline:** surfboard units and revenue for the 60 days before go-live. If you have the same period last year, that helps too, because the season and the WSL event can skew a plain before-and-after.  
- **Enquiries:** surfboard enquiries, by channel.  
- **Handoffs:** leads passed to staff, and how fast staff replied.  
- **Sales:** surfboard sales where the buyer talked to the bot first, from the tickets plus the links.  
- **Waitlist:** sign-ups.  
- **Bot quality:** how many questions it answered, and the ones it missed.

Surfboard numbers over 60 days will probably be small, so I will report counts and the story of each sale, not percentages.

Before we start, I would like you to tell me what would make you say "keep it" on day 60\. That is the test I will work toward.

## Costs

**Free during the pilot**

- No set-up fee, no professional fee, and no monthly fee from me.  
- I cover the AI and cloud costs of the systems.  
- The chat update and the "Ask about this surfboard" button are part of my setup. You switch them on, or give me limited access for just that.  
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

- **Access to the WhatsApp Business account,** so I can connect it.   
- Until it is connected, the door-sign and till QRs can point to the site chat. The rack QRs do not depend on it.  
    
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

And three answers: where your surfboard questions arrive today, whether you want the newsletter agent, and what would make you say "keep it" on day 60\.

One request that is not a condition: if the pilot goes well, I would like to write it up as a case study. Nothing is shared unless you have read and approved it.

## Next steps

I would like to start this week, if you are willing.

- **Access check:** we can do it on zoom meeting \[date\].  
- **Go-live:** \[date, set at the access check\].  
- **Day-60 decision meeting:** \[date, set once go-live is fixed\].

After the access check I will send you these terms in one short message, so we both have them in writing. If any events or launches are coming up, tell me the dates and I will have the answers ready before the crowd arrives.

Oren Elimelech [phone redacted] · [email redacted]

##  

## Appendix: short public review of the site, mobile, and shop

This should be the wsl eshop screening…  
This is what I could see without a login on 11 and 12 November. Tests from the 11th are dated, and I have not re-run them.

**Shop**

- **Basics:** prices in pesos, cash on delivery, and free shipping in the Philippines. This is the strong part.  
- **Surfboard pages:** on 11 Nov the Seaside Fish page showed no reviews, and I noted 326 products with one photo. Neither was re-checked on 12 Nov.  
- **Sign-up offer:** the 10% offer does not include surfboards.  
- **Shipping pages:** one gives J\&T delivery times. The other describes LBC on Tuesdays and Fridays, 6–8 business days. Both send international orders to kudosurf.com.

**Site**

- **Contact:** no WhatsApp link, five phone numbers and three emails across the site and listings, and no opening hours on the contact page.  
- **FAQ:** the "Help & FAQs" link opens the Terms page. There is no FAQ page.  
- **Chat:** the site uses Shopify's own chat (Shopify Inbox). On 11 Nov it asked for sign-in and answered 3 of 8 tourist questions. I did not re-run the test on 12 Nov. By then the greeting was "Welcome to KS Boardriders Surf Shop. How can I help?", and the chat's settings include a "Continue without signing in" option. This is the chat I would upgrade, not replace with a second one.

**Mobile**

- **Speed:** the mobile score was 40 of 100 on 11 Nov. It was not re-measured on 12 Nov.  
- **Popup:** one phone screenshot on 12 Nov showed the 10% popup over the first product row. The chat button was still visible beside it. I did not open the chat under the popup, so I am not claiming it blocks the chat.
---

# Allowed findings for the v1.5 appendix only

Use only these. Do not invent scores, counts, or checks. Date every test. If a figure was not measured, say so; do not guess a desktop or laptop score.

## Lighthouse mobile, 11 Nov 2026

File: /workspace/kudosurf/lh_mobile.json
fetchTime: 2026-11-11T11:58:19.870Z (11 Nov 2026, 7:58 PM Asia/Manila, UTC+8)
URL: https://www.ksboardriders.com/

- Performance: 0.40 (40 of 100)
- Accessibility: 0.84
- Best Practices: 0.77
- SEO: 0.92
- First Contentful Paint: 1.4 s
- Largest Contentful Paint: 9.7 s
- Time to Interactive: 30.1 s
- Speed Index: 11.9 s
- Total Blocking Time: 1,310 ms
- Cumulative Layout Shift: 0.002
- Total page weight: 6,140 KiB (about 6.1 MB)

This is a lab test on a simulated phone. The 11 Nov quick-wins note already said it is worth checking with real-visitor data in Google's tools too.

## PageSpeed API files (not scores)

`/workspace/kudosurf/psi_mobile.json` and `psi_desktop.json` are quota errors (HTTP 429), not scores. There is **no desktop or laptop performance score** in the source files. Do not invent one. You may say desktop was not measured, and report the mobile lab figures above.

## From out/quickwins.md (11 Nov 2026)

- Of the Siargao surf shops looked at, this was the strongest online shop: deep catalog, real board specs, cash on delivery, free shipping in the Philippines.
- Chat asked for an email sign-in and a 6-digit code before it answered. Two suggested questions only ("Track my order" and "How long is the shipping?"). Custom greeting was empty on 11 Nov. Test: 3 of 8 typical tourist questions got a helpful answer. Questions about rentals, lessons and shop hours got no reply or were passed on. No WhatsApp link on the site.
- "Help & FAQs" opens the Terms & Privacy page. No FAQ page. At least five phone numbers and three emails. Opening hours are not on the site.
- Mobile performance 40/100; main content about 9.7 seconds; page 6.1 MB. On a phone-size screen, the 10%-off email popup opened over the chat window and covered it. **The homepage opens with a row of sold-out WSL collection items.**
- Prices show only in pesos; store set to the Philippines only. When asked about shipping to Australia or Israel, the chat said surfboard deliveries are limited to the Philippines but couldn't confirm either country for other items.
- No pages for board rentals, ding repair, lessons or consignment. Custom-board page has no online booking. Membership page says "Email us to know more".
- Judge.me is installed; a ₱61,500 board page shows 0 reviews. Google rating noted as 4.6–4.7★ (62–98 reviews).
- None of 4,381 product images have alt text. 326 products have only one photo.

## From v2-work/web-findings.md (12 Nov 2026, light check, no login, PageSpeed not called)

- Still a Shopify store. 10% popup still in the homepage HTML; small print says it does not include surfboards. Newsletter signups collected; cannot see whether a monthly send went out.
- No WhatsApp / wa.me link on the homepage. Unchanged.
- Chat still Shopify's widget. Greeting by 12 Nov: "Welcome to KS Boardriders Surf Shop. How can I help?" (on 11 Nov the custom greeting was empty). Config includes both "Continue without signing in" and "Sign in to continue." Live chat was not re-run; the 11 Nov 3 of 8 result was not re-tested.
- FAQ link still goes to /pages/terms-privacy. No FAQ page in the sitemap.
- Contact and shipping facts unchanged in substance: shipping pages disagree (J&T vs LBC details); both send international shipments to www.kudosurf.com; board prices in pesos.
- **Homepage merch:** the first products in the HTML are still 2026 Philippines Pro / WSL tees, and sold-out labels are still on the homepage. One phone screenshot showed the 10% popup over that product row. The chat button was still visible beside the popup. The chat was not opened under the popup.
- No rental or lesson page. Repair kits are a product collection. Custom boards and consignment are collections, not booking pages.
- Reviews: ₱61,500 Firewire Seaside Fish page; 11 Nov "0 reviews" was not re-confirmed on 12 Nov.
- Speed and image counts were not re-measured on 12 Nov.

The same memo has a light look at wslstore.com (separate official WSL store in USD). The appendix is about **kudosurf.com / ksboardriders.com**, where the shop sells the WSL collection. Mention wslstore.com only if a single sourced clause is useful; do not turn the appendix into a wslstore.com review.

## From the v1.4 appendix (already shown to James, now being replaced)

Same public-site points as above, dated 11 and 12 Nov. Do not copy that appendix structure back in. Replace it with a short WSL / e-shop audit in a few sentences, as the brief says.
