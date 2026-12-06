# Task: review the Kudo Surf offer for Oren (16 Nov 2026)

You are the Claude CLI on Oren Elimelech's Claude Pro plan. You MUST run as Fable 5.2 (`--model claude-fable-5-2`). If you are not Fable 5.2, stop and say so. Do not use Opus, Sonnet, Haiku, or any other model.

Do not use tools. Do not browse the web. Do not invent numbers, prices, or findings. If a figure is missing, write unknown or estimated and name the source that is weak or missing. Kudo / ksboardriders site facts in the pack beat unsourced research when they conflict.

Write a review memo for Oren, saved as Markdown. Concise, no repetition, no preamble, no commentary about being an AI. First person is not required; write as a direct brief to Oren.

## Answer these six questions

1. **Are we ready to send the offer to James?** A clear yes or no, plus the blocking gaps. This means the James-facing offer (current live doc is v1.6, plus the Gmail draft), not only whether the demo board can send replies. Consider: doc vs demo mismatch, cost clarity, the draft still attaching a v1.5 PDF, unfilled [date] placeholders, v1.7 research never landed in a new doc, board-demo readiness, and anything else in the pack that would make sending premature.

2. **Is the monthly cost clear and known?** List each line: Chatwoot plan, Meta per-message, hosting, Shopify app, AI model, and anything else. Mark each as **confirmed** or **estimated**, with its source from the pack. Say whether Oren can honestly tell James a monthly number today.

3. **How do the features added to the board change the current offer?** List each added feature (from the demo board, plan, later git commits, and tests). Say whether v1.6 already covers it, and what to add, cut, or reprice in the offer. Do not treat unfinished or sending-OFF work as a live James promise.

4. **Where did surf lessons come from?** Trace it in the docs, the research, and any transcript notes in the pack. `lessons (?)` was added by Oren in the live v1.5 Doc (15 Nov 2026, 10:21 AM Asia/Manila). Say whether it is grounded in what James actually sells (site facts: no rental or lesson pages; chat on 11 Nov did not answer lesson questions). Recommend keep / hedge / drop.

5. **Will it help board sales?** An honest view: the mechanism (how the bot, rack QR, WhatsApp/Messenger, and owner board could lead to a sale), and the caveat that the pilot is whole-shop and that a mid-November start is not April–August off-peak. No invented conversion rates.

6. **How would Kudo compare to other Siargao surf shops after the proposal is deployed?** Use only competitor info already in the research pack (OK Surf Shop, Fat Lips, Bravo, etc.). Don't invent figures. Mark gaps.

## Output shape

1. A **6-line executive answer** at the top (one short line per question, in order).
2. Then a short section for each question, only as long as needed.
3. End with **Top fixes needed before sending** (a ranked list).

Do not draft a new proposal. Do not rewrite v1.6. Do not propose sending the email.

Reply with the full review Markdown only.

-----
# Pack notes

Live v1.6 Google Doc (1ysVZk0-2vgkgFe4LHdeiOU3pXki_9TUx6Ej0ievsKUU) was re-read 16 Nov 2026, 1:43 PM Asia/Manila. Last modified 15 Nov 2026, 5:12 PM Asia/Manila; no later edits; no comments; 2,497 words, identical to the local v1.6 extract. v1.7 was briefed but never written: both Claude Fable passes on 15 Nov timed out with empty output, and no v1.7 Doc was created. A SearchTranscripts call in this executor session returned no messages; use the document trail in this pack for the lessons question (especially Oren's live v1.5 edit adding 'lessons (?)').

-----
# Current live offer (v1.6)

# Kudo Surf — proposal for James

From Oren Elimelech · 14 November 2026 · following our meeting at Greenhouse on 12 November

## Summary

James, you have seen the slides. This is the same offer in writing, tightened after our talk, so we can agree on it and get to work.

The aim is to help you sell more surfboards (and basically anything people ask about), with little extra work for your staff.

I propose a 60-day pilot with no fee. I upgrade the chat you already have on your site with surfboard knowledge. In the shop, a QR code on each rack opens your surfboards page with that chat already open. Then I connect the WhatsApp Business account you have but never connected (if understood correctly), and put the same bot there.

The bot answers questions from your own information, collects what your staff need to fit a surfboard, and hands them a warm lead. Your people close the sale, in person, whenever they are in the shop.

We count surfboard enquiries and sales first, then what the bot does across the whole shop: enquiries answered, after-hours contacts, rentals, lessons (?) and gear it helped sell, staff time saved, and the questions it missed.

On day 60 you decide whether to keep it.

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

Who visits Siargao. Most visitors are Filipino: 82% in 2024 and 69% in January to August 2025 (DOT data reported by BusinessMirror and The Chronicle, 2025). They can have a surfboard shipped within the country. Israelis and many Europeans use WhatsApp for everything at home (99% of adults in Israel, Israel Internet Association 2025; about 91% of internet users in Spain, Statista Q3 2024), and travelers look for a number they can tap. The chat on 11 Nov said surfboards ship only within the Philippines, so a foreign visitor who wants one buys it on the island. WhatsApp helps before the trip and during the stay. It is not a way to ship surfboards overseas.

## What I propose

Four things, each set up once. No custom projects.

1. One bot, in two places. One knowledge base, behind the chat already on your site and behind WhatsApp (I connect it).

- Site chat. I upgrade your existing Shopify chat. I do not add a second one. If the Shopify widget cannot host the bot, I replace it in the same spot, so you and your customers still see one chat where it is today. The aim is that people can ask without getting stuck at sign-in. The chat's settings include a "Continue without signing in" option, but I have not tested it, so I will confirm it at the access check and not promise it now.

- On surfboard pages. An "Ask about this surfboard" button opens that chat with the surfboard already in the conversation.

- On the racks. One QR code per rack. If shy or staff is busy, a customer scans it. It opens the surfboards page on your site with the shop chat already open, not WhatsApp, so it works before WhatsApp is connected. The bot asks which surfboard they are looking at, or their level and size, and links them to that surfboard's page.

- On the door and at the till. These are the only two WhatsApp QRs. The door sign reads "Closed? Talk to us on WhatsApp", with the QR and the number. Until the WhatsApp Business account is connected, both point to the site chat.

- The bot qualifies, your staff close. Nobody buys a PHP 61,500 surfboard from a bot. It asks about level, weight, the waves they surf, and budget, then alerts your staff with a short summary. If staff are not in the shop, they pick it up in the channel the enquiry came through.

- Your best seller's knowledge. I sit for about 30 minutes with you and the person who sells surfboards best, and load how they fit a surfboard into the knowledge base.

- Restock waitlist. When a surfboard is out of stock or the buyer is not ready, the bot takes the model, size, contact, and their permission to be contacted.

- Stock answers. I will first confirm that Shopify inventory matches the racks. Until then, the bot does not promise live stock.

The bot answers only from your information and hands off to staff when unsure. You review sample answers before anything goes live.

2. Newsletter agent (optional). An agent researches and writes the first draft of your monthly letter and emails it to you. You remain the editor and send it from the tool you already use. Each issue gets a fixed surfboard slot: new, restocked, or consignment surfboards, with a tracked link and an "ask which fits" line.

3. An owner view. One simple dashboard for what I provide. It is not a system for running the shop. It shows the pilot scorecard, and stats and health for the site, the bot, and the newsletter. Messages from email, the site chat, and WhatsApp become tickets, so each gets an owner, a timely reply and optional follow-up. Short internal to-dos are optional.

4. A free quick-wins list for your web guy (optional). Yours to keep, pilot or not. This is the only part that waits for your web guy, and the pilot does not depend on it. It covers surfboard pages first (reviews, more than one photo, one clear answer on shipping within the Philippines), a real FAQ page, one contact number, opening hours, shipping pages that match, and a faster mobile site. I will support whoever does it for you.

Keeping the bot current. Your staff keep the bot's knowledge current, and my job is to make that easy. I guide them and give them simple tools. When the bot misses a question, it lands on a missed-questions list on the tickets, a staff member answers it in a line, and the bot uses that answer from then on. I watch what the bot missed or answered badly and help with anything tricky. Before events and launches we prepare the likely questions together. Once a month you get a short report on what people asked and what changed.

## How the pilot works

Setup comes first, and the 60 measured days start on the day we go live. How long setup takes depends mostly on how fast access comes through. I will give you a go-live date at the access check.

Setup

- Access check. We confirm together that every tool connects.

- Baseline. Your recent sales, written down before anything changes.

- Site chat and button. These are a Shopify app setting plus a small snippet. You can switch them on yourself and I will show you how, or you can give me limited access for just that work. Neither waits for your web guy.

- Print. I give you the rack QRs, the door sign, and the till QR.

- WhatsApp. I start with the site chat, then connect WhatsApp.

- Staff tools. I show your staff the tickets and the missed-questions list.

Live (day 1 to day 60)

- Each enquiry is a ticket in the owner view. Staff mark the outcome on that ticket, including whether the buyer talked to the bot first. There is no separate log to keep.

- Every 2 weeks you get a short scorecard.

- On day 45 you get my pricing proposal. On day 60 we meet and you decide.

Staff time. I am proposing the one 30-minute session during setup, then about 15 minutes of feedback every 2 weeks. We have not agreed on this yet, so tell me if it does not fit.

## What we measure

Surfboards are the headline, because they are the high-ticket sale and the main aim. But the bot answers questions about everything you sell, so we count across the whole shop. Everything comes from the tickets plus tracked links. Surfboards also close in the shop and on WhatsApp, so links alone would miss them.

Surfboards

- Enquiries, by channel.

- Leads passed to staff, and how fast staff replied.

- Sales where the buyer talked to the bot first.

- Waitlist sign-ups.

Across the shop

- Everything the bot answered, on any topic.

- Contacts that came in while the shop was closed.

- Rentals, lessons, and gear sales the bot touched.

- Staff time saved, counted from the questions the bot handled without staff. I will not forecast a figure.

- Missed questions, and whether staff filled the gap.

Baseline. Surfboard units and revenue for the 60 days before go-live. The next 60 days are low season, so a plain before-and-after will mislead. Where possible, we judge against the same period last year instead.

In low season, surfboard sales may rise only a little. The value can still show across the shop: questions answered at night, a lesson booked, staff spared the same question for the tenth time. Surfboard numbers over 60 days will probably be small, so I will report counts and the story of each sale, not percentages.

## Costs

During the pilot there is no set-up fee, no professional fee, and no monthly fee from me. I cover the AI and cloud costs. Setup, the staff tools, the quick-wins list, and my support are included.

What stays on your bill

- WhatsApp message fees, billed by Meta to your account. I will check the current rates, and we set a cap you approve before the bot sends any outbound message.

- Any Shopify add-on or email and newsletter cost.

- Any work your web guy does on the optional quick wins. That is between you and them. I do not bill for site work.

Nothing else. I ask before any new cost.

Terms. No fee, switch off any time. No contract. Your customer list stays yours.

No fee does not mean no cost. It takes some staff time, there are the Meta fees, and the bot can give a wrong answer. Your sample-answer review, the hand-off rule, and the missed-questions list are there to limit that.

After the pilot. On day 45 you get a pricing proposal based on what the pilot actually shows. I have no amounts today and would rather not guess. After day 60 you choose a monthly fee, a share of sales, or I remove everything. You can say no.

## What I need from you

- Access to the WhatsApp Business account, so I can connect it.

- A limited Shopify staff or collaborator account, with apps, products, and orders only. It lets me install and configure the chat app, read the catalog and stock so the bot does not push surfboards you don't have, and count orders so we can show sales. No payments, no payouts, no theme editing. It is written down, and you can remove it at any time.

- Your last 60 days of surfboard sales, in units and revenue, and the same period last year if you have it.

- 30 minutes with you and the person who sells surfboards best.

- Shop information: stock, prices, rentals, lessons, and FAQs.

- One or two staff who keep the bot's knowledge current.

- Access to your newsletter tool, only if you want the newsletter agent.

- Optional: an introduction to your web guy, only if you want the quick wins done during the pilot.

And three answers:

- Where your surfboard questions arrive today. If local customers write to you on Messenger, that stays.

- Whether you want the newsletter agent.

- What would make you say "keep it" on day 60. That is the test I will work toward.

One request that is not a condition: if the pilot goes well, I would like to write it up as a case study. Nothing is shared unless you have read and approved it.

## Next steps

I would like to start this week, if you are willing.

- Access check: we can do it on Zoom on [date].

- Go-live: [date, set at the access check].

- Day-60 decision meeting: [date, set once go-live is fixed].

After the access check I will send you these terms in one short message, so we both have them in writing. If any events or launches are coming up, tell me the dates and I will have the answers ready before the crowd arrives.

## Appendix: a short look at your e-shop and the WSL collection

This is what I could see on kudosurf.com / ksboardriders.com, where you sell the WSL collection, without a login on 11 and 12 November.

The shop itself is strong: a deep catalog, real surfboard specs, prices in pesos, cash on delivery, and free shipping in the Philippines. Where it loses sales is the path from looking to buying.

- First impression. The homepage opens with a row of WSL collection items, several labeled sold out (11 Nov, still there on 12 Nov), so the first thing a visitor sees is something they cannot buy. On 12 Nov a phone screenshot showed the 10% popup covering that row with an offer that excludes surfboards.

- Questions. A shopper with a question meets the gaps listed under "What I saw". There are also no pages for rentals or lessons.

- Surfboard pages. On 11 Nov the PHP 61,500 Seaside Fish page showed no reviews, and 326 products had only one photo.

- Speed. On a phone, the homepage scored 40 of 100 in a lab test on 11 Nov, with about 9.7 seconds to the main content and about 6.1 MB of page. Desktop and laptop were not scored, because the test tool hit its quota.

Apart from speed and the popup, everything above shows on any screen, desktop and laptop included.

Oren Elimelech · [phone redacted] · [email redacted]

-----
# Gmail draft r7008479128470951842 (context only — do not edit or send)

- Status: still DRAFT (labelIds: DRAFT). Not sent.
- From: oren elimelech <[email redacted]>
- To: [email redacted]
- Subject: Proposal from our talk at the Greenhouse
- Date on draft: 2026-11-14T16:06:51Z = 15 Nov 2026, 12:06 AM Asia/Manila
- Attachment: Kudo-Surf-proposal-v1.5.pdf (124,625 bytes) — this is the v1.5 PDF, not v1.6
- Body (plain):

Hi James,

Thanks for making time at the shop on 12 November. I enjoyed the conversation, and it cleared up a few things for me.

The proposal is attached. It's the offer we talked about, written down and tightened after that talk.

The idea in short: upgrade the shop chat you already have, connect it to WhatsApp, and run it as a 60-day pilot with no fee, so you can judge it on how it works in the shop.

The next step would be an access check on Zoom, so I can confirm I can get into what I need before we start. Would [date] work? If not, name a day that suits you better.

If anything in the PDF differs from what you understood, tell me straight and I'll fix it.

Oren
[phone redacted]

-----
# v1.7 brief (no v1.7 Doc exists)

# Task: write Kudo Surf proposal v1.7 for James

You are the Claude CLI on Oren Elimelech's Claude Pro plan. You MUST run as Fable 5.2 (`--model claude-fable-5-2`). If you are not Fable 5.2, stop and say so. Do not use Opus, Sonnet, Haiku, or any other model.

Do not use tools. Do not browse the web. Do not invent numbers, prices, conversion rates, performance scores, sources, or new findings. Do not add new claims beyond the live v1.6 text and the allowed research points below.

## What to write

A complete, clean, James-facing proposal in Markdown, ready to send as a Google Doc titled **Kudo Surf — proposal for James**. This is v1.7.

Start from the current live v1.6 (in the context). Same voice and the same section structure. First person as Oren ("I", "I connect it"). Address James as "you". Warm, plain, direct, BS-free. No marketing slogans. No AI-isms. No commentary to Oren in the output. No empty headings. No author notes.

Reply with the revised proposal only. No preamble.

## Length and concision (standing ask)

v1.6 is 2,497 words. v1.7 must NOT be longer than that. Aim shorter. Every paragraph must earn its place. Each point appears once. Do not add sections. Weave the research in by replacing weaker or overlapping text, not by appending.

Keep these headings, in this order: Title; Byline (14 November 2026, Greenhouse meeting on 12 November); Summary; What I saw; What I propose; How the pilot works; What we measure; Costs; What I need from you; Next steps; Appendix: a short look at your e-shop and the WSL collection.

Keep the offer and Oren's decisions exactly: 60-day no-fee pilot; he covers AI/cloud; James pays Meta WhatsApp, Shopify add-ons, email; "No fee, switch off any time"; day-45 pricing, James can say no; upgrade existing Shopify Inbox, button "Ask about this surfboard"; one QR per rack to the site surfboards page with shop chat open (not WhatsApp); "If shy or staff is busy"; WhatsApp QR only on the door and till, until connected those two point to the site chat; "(if understood correctly)"; staff close in person; pilot does not depend on the web guy; limited Shopify access (apps, products, orders; no payments, payouts, or theme editing); staff keep knowledge current, Oren guides and tools them (missed-questions list); shop-wide metrics with surfboards first; "and basically anything people ask about"; "online & shop"; "lessons (?)"; access check on Zoom on [date]; short WSL/e-shop appendix with dated 11/12 Nov facts, mobile 40/100, 9.7 seconds, 6.1 MB, and desktop/laptop not scored because of quota; contact line after Next steps and before the appendix: [phone redacted] and [email redacted].

## How to use the outside research

Oren asked to use external research on Siargao surfboard buyers. Treat it as outside research, not as Kudo's own facts.

- Attribute stats lightly, e.g. "DOT 2024 figures", "airline rules as published".
- Do not invent sources.
- Do not state airline rules or percentages as if they were Kudo's own facts or promises.
- If research conflicts with something already established from Kudo's public site or the 11/12 November checks, the site facts win. Skip the conflicting research point.
- KS Boardriders is James's shop. Do not present his own features (Shopify inventory, "Pickup today – Siargao", nationwide PH shipping, Shaper Directory, brand list) back to him as competitor news.

### Use only these points, and only where they fit the offer

1. **Four buying moments inside a stay**, mapped to the bot and the rack QR (replace the weaker visitor / WhatsApp-only explanation, don't add a new heading):
   - Pre-trip (2–6 weeks out): the bot on WhatsApp or site chat, so they can check a surfboard before they pack.
   - First days: the rack QR and shop chat, once they are in the shop.
   - Mid-stay: the highest-conversion moment (a rental shape that works, or a snapped or damaged travel board) — the bot and staff already in place.
   - Pre-departure: baggage limits or domestic shipping. Use the Cebu Pacific 6'0" ATR limit vs PAL, as published airline rules, as a pre-departure hook the bot can mention. Optionally, buy-back or rental-credit-toward-purchase as an idea for James to decide — not a commitment, and only if it stays one short clause.
2. **Five qualifying questions**, replacing the looser current list: arrival and departure dates; skill level and the waves they plan to surf; height and weight; preferred board type or dimensions; pickup in Siargao or PH domestic shipping.
3. **The bot's useful reply:** 2–3 matches from the rack, with live photos and a bundle price, plus a small hold deposit. Staff still close in person.
4. **"Siargao pickup or PH shipping only" stated upfront** in the chat / WhatsApp greeting. This aligns with the 11 Nov chat saying surfboards ship only within the Philippines. Do not claim overseas shipping. Do not invent courier names or transit times unless they are already in v1.6.
5. **Messenger for Filipino buyers, alongside WhatsApp, in one inbox.** Fold this into the existing owner-view / tickets line and into "where questions arrive today." Do not add a new channel section. v1.6 already says Messenger stays if that is how local customers write; keep that, and make the one inbox include it.
6. **Seasonality supporting whole-shop metrics:** off-peak is April–August (more soft-tops, repairs, wax, fins, apparel); December–March is the holiday / Amihan mix (European and Israeli travelers). Use this in "What we measure." Do not keep the v1.6 line that "the next 60 days are low season" — a mid-November start would fall in the holiday / peak period, and that line was unsourced. Judge against the same period last year still. Value can show across the shop even if surfboard sales rise only a little, especially in the April–August mix.
7. **Baseline:** fold "audit the last 30–50 surfboard enquiries by channel" into the existing ask (where questions arrive today / last 60 days of sales). Do not add a new section.
8. **Optional, one line only:** OK Surf Shop (Cloud 9) uses a "Reserve on WhatsApp" call to action. Skip other competitor detail. Never describe KS Boardriders as a competitor.

### Leave out of the proposal

Spend-tier peso/USD ranges; resort/wholesale fleets; import price-shock percentages; Wise/Revolut/ATM payment methods; custom-order lead times; Viber unless it would take a few words inside the Messenger line (prefer Messenger only); Fat Lips, Bravo, Single Fin; a live Instagram rack sheet as a new workstream; any "50–60%" buy-back figure (too specific — if you mention buy-back, leave the rate to James); courier brand names not already in v1.6.

You may lightly refresh the existing DOT visitor figures with the more precise DOT 2024 numbers (557,094 visitors, 81.7% domestic / 18.3% foreign) and the 2025 shift (~69% domestic / ~31% foreign, Jan–Aug), still attributed, if it does not add length. The ILO/DOT repeat-visitor caveat already in v1.6 can stay in short form if it still earns its place; do not expand it.

## Output

The full proposal in Markdown only. No preamble, no notes, no list of what you changed.

-----
# Research: chatwoot cost validation

# Chatwoot Cloud cost validation (live sources)

**Validated:** 2026-11-15 (UTC)  
**Scenario:** one shared agent login (1 seat)  
**Primary source:** https://www.chatwoot.com/pricing  

Figures below are taken only from live fetches (curl / page HTML / pricing JS / Meta rate-card workbook linked from Meta docs). Anything not confirmed on those pages is marked **UNVERIFIED**.

---

## 1. Price per agent per month (1 seat)

| Plan | Exact price / agent / month | Billing period shown | Separate monthly vs annual price? | Cost for 1 shared agent login |
|------|-----------------------------|----------------------|-----------------------------------|--------------------------------|
| **Hacker** | **$0** | `/agent/month` | **UNVERIFIED** — no annual toggle or alternate annual price on pricing page | **$0** |
| **Startups** | **$19** | `/agent/month` | **UNVERIFIED** — same; only `/agent/month` published | **$19** |
| **Business** | **$39** | `/agent/month` | **UNVERIFIED** | **$39** |
| **Enterprise** | **$99** | `/agent/month` | **UNVERIFIED** | **$99** |

**Sources**

- Plan cards + schema.org offers (`Hacker` 0, `Startups` 19, `Business` 39, `Enterprise` 99 USD, unit “per agent, per month”): https://www.chatwoot.com/pricing  
- Same values in pricing page JS plan definitions (`priceMonthly: 0 | 19 | 39 | 99`): bundled from https://www.chatwoot.com/pricing (`/_nuxt/BEdAtm_c.js`)

**Notes on billing period**

- Live pricing UI labels every cloud plan as **`/agent/month`**. No monthly/annual switch, no “billed annually” price, and no annual total were present on the pricing page when fetched.  
- An old promo block exists in JS (`offerPrice` 15 / 29 / 75 for Startups / Business / Enterprise) with window **23 Jun 2023 – 5 Jul 2023** — **expired**, not current pricing.  
- Self-hosted Enterprise copy mentions “annual contracts” only for dedicated account manager / video-voice eligibility — **not** a Cloud monthly vs annual price list.

---

## 2. Minimum seat count

| Plan | Seat rule verified | Implication for 1 shared login |
|------|--------------------|--------------------------------|
| **Hacker** | **Maximum** “Up to 2 agents” | 1 agent allowed; capped at 2 |
| **Startups / Business / Enterprise** | **No minimum seat count stated** on pricing page | 1 seat appears allowed; **UNVERIFIED** if checkout enforces a higher minimum |

**Source:** https://www.chatwoot.com/pricing (Hacker description “Up to 2 agents”; paid plans have empty description / no min-seat line in plan JS).

---

## 3. WhatsApp / Facebook / Instagram channels

| Plan | WhatsApp | Facebook | Instagram | Summary |
|------|----------|----------|-----------|---------|
| **Hacker** | No | No | No | Channels = **Live chat** only |
| **Startups** | Yes | Yes | Yes | Channels = **All** |
| **Business** | Yes | Yes | Yes | Channels = **All** |
| **Enterprise** | Yes | Yes | Yes | Channels = **All** |

Feature matrix (pricing JS): Website Live Chat on all plans; Email / Facebook / Instagram / WhatsApp / TikTok / SMS / Telegram / LINE / API Channel are **excluded on Hacker** (`tiers: e(["Hacker"])`). Hover “All” on paid plans lists WhatsApp, Messenger, Instagram among channel icons.

**Sources:** https://www.chatwoot.com/pricing ; feature matrix in `/_nuxt/BEdAtm_c.js` from that page.

**Meta fees:** Chatwoot plan price does **not** include Meta WhatsApp per-message charges (see §7).

---

## 4. Agent bots / webhooks / API

| Capability | Hacker | Startups / Business / Enterprise | Source |
|------------|--------|----------------------------------|--------|
| **API access** | **Not available** on Free/Hacker (Cloud) | **Available** on paid Cloud plans | Blog 2026-07-16 |
| **Webhooks** | **Not available** on Free/Hacker (Cloud) | **Available** on paid Cloud plans | Same |
| **Agent bots** | **Not plan-row on pricing table**; product pages describe Agent Bot API via webhooks/REST. Given API/webhook restriction, Cloud agent bots effectively need a **paid** plan. Dialogflow row in compare matrix is marked included for **all** tiers including Hacker — treat Dialogflow-vs-custom-bot nuance as partially conflicting; custom Agent Bot API follows API/webhook rule. | Marketed for Cloud + self-hosted | https://www.chatwoot.com/features/chatbots , https://www.chatwoot.com/features/integrations , blog below |

**Source (API/webhooks gating):** https://www.chatwoot.com/blog/updating-api-and-webhook-access-on-chatwoot-cloud  
(Published Jul 16, 2026: Cloud API + webhooks restricted to **paid** plans; Hacker/Free no longer gets them for new users; existing Hacker users had a two-week transition.)

**UNVERIFIED:** Exact Agent Bot / Dialogflow entitlement called out row-by-row on the current pricing compare table (Agent Bots / Webhooks are **not** named rows there).

---

## 5. Mobile app

- Product page: iOS App Store + Google Play; marketed for Cloud and self-hosted.  
  **Source:** https://www.chatwoot.com/mobile-apps  
- **Not listed** as a plan-differentiated feature on https://www.chatwoot.com/pricing compare matrix.  
- **UNVERIFIED:** whether Hacker (free) Cloud accounts can use the mobile app, or if any paid-plan gate exists beyond the marketing page.

---

## 6. Message / conversation caps & fair use

### Hard / stated conversation caps (pricing)

| Plan | Conversations | Source |
|------|---------------|--------|
| **Hacker** | **500 / month** | https://www.chatwoot.com/pricing |
| **Startups / Business / Enterprise** | **Unlimited \*** subject to fair use | https://www.chatwoot.com/pricing → https://www.chatwoot.com/fair-use-policy |

### Fair use guidelines (not hard limits)

**Source:** https://www.chatwoot.com/fair-use-policy (last updated **6 Oct 2026**)

| Plan | Messages (fair use) | Contacts (fair use) | Inboxes |
|------|---------------------|---------------------|---------|
| Hacker | Up to **500 conversations per account** | Up to **1,000** contacts / account | Fixed **20** / account |
| Startups | ~**10,000 messages / agent / month** | **10,000** contacts / agent | Default 20 + **5** / agent |
| Business | ~**20,000 messages / agent / month** | **25,000** contacts / agent | Default 20 + **8** / agent |
| Enterprise | ~**50,000 messages / agent / month** | **50,000** contacts / agent | Default 20 + **10** / agent |

Data retention on pricing + fair use: Hacker 30 days; Startups 1 year; Business 2 years; Enterprise 3 years (or contract).

---

## 7. Captain AI credits / pricing

| Plan | Included Captain credits / month | Captain included? |
|------|----------------------------------|-------------------|
| Hacker | — | **No** |
| Startups | **300** | Yes |
| Business | **500** | Yes |
| Enterprise | **800** | Yes |

- **Additional credits:** **$20 per 1,000 credits**  
- Bought credits: expire after **6 months**; non-refundable; need active subscription; monthly included credits do not roll over.

**Sources**

- https://www.chatwoot.com/pricing (FAQ: “How does Captain AI pricing work?”)  
- https://www.chatwoot.com/hc/user-guide/articles/1765223602-how-ai-credits-work-in-captain (updated Oct 28, 2026)

---

## 8. WhatsApp Meta per-message rates — Philippines (Rest of Asia Pacific)

**Official docs:** https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing  
**Effective:** October 1, 2026 (Messaging account timezone)  
**Market mapping:** Philippines (**PH**, calling code **+63**) → **Rest of Asia Pacific** (same docs page, country calling codes section).  
**USD list rates workbook** (linked from that docs page as “USD list rates”): Meta CDN rate card fetched 2026-11-15.

### List rates — Rest of Asia Pacific (USD, per delivered message)

| Category | Rate (USD) |
|----------|------------|
| Marketing | **0.0842** |
| Utility | **0.0113** |
| Authentication | **0.0113** |
| Authentication-International | **n/a** |
| Service | **0.0113** |
| Meta Business Agent | **$2.00 USD / 1 M tokens** |

### Service free tier (platform-wide, not PH-specific)

- First **1,000 service messages / month / business phone number** free; charged from the 1,001st.  
**Source:** same Meta pricing docs page.

### Utility / authentication volume tiers — Rest of Asia Pacific (USD)

From Meta “USD volume tiers” workbook linked on the same docs page:

**Utility**

| Messages / month | Rate |
|------------------|------|
| 1 – 150,000 | 0.0113 (list) |
| 150,001 – 1,000,000 | 0.0107 |
| 1,000,001 – 4,000,000 | 0.0102 |
| 4,000,001 – 25,000,000 | 0.0096 |
| 25,000,001 – 50,000,000 | 0.0090 |
| 50,000,001+ | 0.0085 |

**Authentication**

| Messages / month | Rate |
|------------------|------|
| 1 – 100,000 | 0.0113 (list) |
| 100,001 – 300,000 | 0.0107 |
| 300,001 – 1,000,000 | 0.0102 |
| 1,000,001 – 10,000,000 | 0.0096 |
| 10,000,001 – 20,000,000 | 0.0090 |
| 20,000,001+ | 0.0085 |

These Meta charges are **in addition to** Chatwoot seat fees when using WhatsApp via Meta’s Business Platform.

---

## 9. One-seat cost snapshot (Chatwoot only)

Assuming **1 agent seat**, published `/agent/month` list price, **no** active promo:

| Plan | Chatwoot / month | WhatsApp/FB/IG | API / webhooks (Cloud) | Captain included credits |
|------|------------------|----------------|------------------------|---------------------------|
| Hacker | $0 | No | No (paid only) | None |
| Startups | **$19** | Yes | Yes | 300 |
| Business | **$39** | Yes | Yes | 500 |
| Enterprise | **$99** | Yes | Yes | 800 |

Plus Meta WhatsApp delivery rates in §8 if messaging PH (+63) users.

---

## 10. Could not verify

1. **Distinct annual vs monthly Cloud seat prices** (only `/agent/month` published).  
2. **Minimum paid seat count** at checkout (none stated on pricing).  
3. **Mobile app** entitlement by Cloud plan.  
4. Whether **Dialogflow** remains usable on Hacker after API/webhook restriction (matrix still shows it for Hacker; blog restricts API/webhooks).  
5. Chatwoot **pass-through / markup** on Meta WhatsApp (none stated; Meta rates are Meta’s own).  
6. Firecrawl MCP was **unauthenticated** in this environment; validation used curl + direct page/JS/docs fetches instead.

-----
# Research: chatwoot test

# Chatwoot test report — Kudo Surf 60-day pilot

**Date:** 15 Nov 2026  
**Subject:** KS Boardriders / Kudo Surf (Siargao, PH) — unified inbox + AI first-reply + staff handoff + owner dashboard  
**Staff assumption:** 3–5 agents  
**Live stack tested:** Chatwoot self-hosted **v4.19.1** (CE image with enterprise flags present)  
**Docs research:** public pricing/docs only (same day). No production Meta/Shopify/email connected.

---

## 1. Verdict

Chatwoot fits the pilot: website widget, Agent Bot webhook (first reply then handoff), labels/custom attributes, and v2 reports APIs all work on v4.19.1.
Bot reply ~1.7s and human handoff ~1.3s on this box; container RAM ~1.15 GiB (fine for a 4 GB VPS).
WhatsApp, Messenger, Instagram, and real email were **not** live-tested; requirements come from docs only.
Hacker ($0) is live chat only and cannot do WhatsApp. Paid Cloud or self-host CE is required for the channel mix.
Cloud Startups/Business uses Chatwoot’s approved Meta app (no App Review) and supports WhatsApp coexistence via Quick setup / Embedded Signup.
Self-host CE is free software but needs own Meta app + App Review, business verification, Google OAuth for Gmail, public HTTPS, and ongoing ops.
For a 60-day pilot with James’s existing WhatsApp Business app number and FB/IG page, Cloud is the lower-risk path.
Our own Agent Bot covers AI; Captain credits are optional.

---

## 2. Go / No-go for the pilot

**Call: GO on Chatwoot Cloud (Startups, or Business if teams/automation matter), not self-host, for the 60-day pilot.**

**Why Cloud for 60 days**
- Facebook, Instagram, and WhatsApp Quick setup ride Chatwoot’s already-approved Meta app. No Meta App Review wait.
- WhatsApp coexistence (keep Business app on the same number) is documented only on Quick setup / Embedded Signup, which Cloud exposes without building a Meta app.
- No VPS, SSL, backups, Meta developer console, or Google OAuth app for Gmail during the pilot window.
- 15-day free trial exists; WhatsApp on trial needs “Request access.” Captain is not on the free trial (irrelevant if we use our webhook bot).

**When self-host would win later**
- After the pilot, if agent seat cost dominates and someone owns Linux ops: CE is $0 license, ~$24/mo DO 4 GB, plus S3/backups/domain.
- Self-host still means: own Meta app + App Review (`pages_messaging`, IG business message perms, `human_agent`, WhatsApp Embedded Signup config), Meta business verification, own Google OAuth for Gmail, public HTTPS for webhooks and mobile push.

**Conditions for GO**
1. James (or Meta Business admin) grants Page + IG + WhatsApp Business Account access for Chatwoot Cloud Embedded Signup.
2. WhatsApp Business app stays on the latest version; phone stays active (Meta ~14-day primary device rule).
3. Plan is Startups ($19/agent) or Business ($39/agent), **not** Hacker.
4. Shopify theme access to paste the widget snippet.
5. We wire Agent Bot + labels (`lead-*`, `source-*`) + dashboard pulls via API; treat Captain as optional.

**No-go if:** Meta access cannot be granted in week 1, or they refuse any paid Chatwoot plan and will not staff Meta App Review for self-host.

---

## 3. Tested live vs documented only

| Item | Live / documented | Result | Evidence |
|---|---|---|---|
| Docker + compose stack | Live | Works; apt/get.docker.com failed (Debian mirror 500); static Docker 29.9.3 + Compose v5.7.1 | live-log [1] |
| Chatwoot boot v4.19.1 | Live | HTTP ready; account “KS Test”; ~1.15 GiB containers | live-log SUMMARY, [2][9] |
| Website inbox + widget SDK | Live | Inbox + `:8099` test page + `/api/v1/widget/*` visitor path | live-log [4][5] |
| Public client API | Live | Works **only** for `Channel::Api` identifier; website_token → 404 | live-log [5] |
| API inbox webhooks | Live | `message_created` / `conversation_*` delivered to bot listener | live-log [6] |
| Agent Bot create | Live | Bot created; outgoing_url set | live-log [6] |
| `set_agent_bot` API | Live | HTTP 200 but **not persisted**; fixed via `AgentBotInbox` in rails | live-log [6] |
| SafeFetch / private bot URL | Live | SSRF blocked `host.docker.internal` until `SAFE_FETCH_ALLOW_PRIVATE_NETWORK=true` | live-log [6] |
| Bot reply latency | Live | ~1673 ms | live-log [6] |
| Handoff (“I want a human”) | Live | Status → open; ~1296 ms | live-log [6] |
| Labels + custom attrs | Live | lead/source labels; `lead_source`, `language` applied | live-log [7] |
| Reports summary + time series | Live | `/reports/summary`, `reports?metric=...&type=account` OK | live-log [8] |
| `reports?type=label\|agent\|inbox` | Live | 404; use `summary_reports/{label,inbox,agent}` or `reports/labels\|inboxes\|agents` | live-log [8][9] |
| `reports/bot_summary` | Live | 500 Internal Server Error | live-log [9] |
| `reports/bot_metrics` | Live | OK (incl. handoff_rate) | live-log [9] |
| Email inbox record | Live | Created; no send/receive without SMTP/IMAP | live-log [4], SUMMARY |
| Multilingual message store | Live | Spanish + Tagalog/Bisaya stored; contact `language` set | live-log [9] |
| Captain prefs API | Live | Present (`enterprise=true`); features off without LLM keys; not E2E | live-log [9] |
| Mobile app | Documented only | Needs public HTTPS; not verifiable on localhost | live-log SUMMARY; [mobile apps](https://www.chatwoot.com/mobile-apps) |
| WhatsApp / FB / IG connect | Documented only | Cloud Quick setup vs self-host Meta app + review | [WA](https://www.chatwoot.com/hc/user-guide/articles/1677832735-how-to-setup-a-whats_app-channel), [FB](https://www.chatwoot.com/hc/user-guide/articles/1677778588-how-to-setup-a-facebook-channel), [IG](https://www.chatwoot.com/hc/user-guide/articles/1677829420-how-to-setup-an-instagram-channel) |
| Cloud pricing / Captain credits | Documented only | Hacker $0; Startups $19; Business $39; Enterprise $99 /agent/mo | [pricing](https://www.chatwoot.com/pricing) |
| Meta WA PH rates | Documented only | Rest of APAC; 1,000 free service msgs/number/mo | [Meta pricing](https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing) |
| respond.io comparison | Documented only | MAC + seat pricing; coexistence yes | [respond.io pricing](https://respond.io/pricing) |

---

## 4. Channels

### Email
- **Cloud:** forwarding or provider OAuth via Chatwoot flows. Exact plan gates for email: **UNVERIFIED** on pricing matrix.
- **Self-host:** Google OAuth (own app), Microsoft OAuth, SMTP+IMAP, or forwarding to ingress (`MAILER_INBOUND_EMAIL_DOMAIN`). [Email intro](https://developers.chatwoot.com/self-hosted/configuration/features/email-channel/introduction)
- Live: inbox record only; no real mail tested.

### Website widget (Shopify kudosurf.com)
- Create Website inbox → copy install script. No first-party Shopify App for the widget; Shopify order sidebar does not install live chat.
- Practical install: paste snippet in `theme.liquid` before `</body>` (community practice; **UNVERIFIED** as official Chatwoot Shopify doc). GTM custom HTML also documented.
- Optional: pre-chat form, HMAC identity validation, `window.chatwootSettings.locale` / `useBrowserLanguage`.
- Live: widget path exercised on localhost.

### WhatsApp (incl. coexistence)
- **Cloud Startups+:** Quick setup with Meta (Embedded Signup) → coexistence ✅. Trial needs Request access. Hacker: no WhatsApp.
- **Manual Cloud API / Twilio:** coexistence ❌.
- **Self-host Quick setup:** needs own Meta app WhatsApp App ID / Configuration ID / App Secret in Super Admin.
- **24h window:** free-form reply for 24h after customer’s last message; after that Meta-approved templates only; templates also for outbound first contact. Sync from WhatsApp Manager into Chatwoot. Auth/OTP, list, product/catalog, carousel templates not usable in Chatwoot.
- **Meta fees (PH = Rest of Asia Pacific):** user→business free; business→user charged by category. Commonly cited list rates (Oct 2026, confirm Meta CSV): Marketing ~$0.0842, Utility/Auth/Service (after free tier) ~$0.0113. **1,000 free service messages / phone number / month** (no rollover). Exact CSV cells: mark budgeting as **UNVERIFIED** until Meta CSV checked.
- **Coexistence limits (Meta):** 20 msg/s; ~6 months 1:1 history sync; no groups on API; broadcast lists disabled; view-once / disappearing / live location limited; app-sent messages do not extend Cloud API 24h window; keep primary phone active (~14 days) or risk `PRIMARY_INACTIVITY`.

### Facebook Messenger
- **Cloud:** Facebook login → pick Page (Chatwoot’s Meta app). Reauthorize in inbox settings.
- **Self-host:** own Meta app + App Review (`pages_messaging`, page list/metadata/engagement, `business_management`, etc.).
- **Window:** 24h standard; with `human_agent`, humans can reply within **7 days** of last user message (Cloud enabled; self-host needs App Review for the tag). No agent-initiated first outbound promo outside window rules.

### Instagram
- Professional IG linked to FB Page. Cloud: connect via Chatwoot flow. Self-host: Instagram Business Login preferred (FB Login path deprecated from v4.1); App Review for `instagram_business_basic`, `instagram_business_manage_messages`, `human_agent`.
- Same 24h / HUMAN_AGENT 7d pattern as Messenger.
- **DMs, story replies, mentions:** supported per marketing docs. **Social comments / community posts: not supported.** IG read receipts: not supported in delivery matrix.

---

## 5. Setup steps James must do (access list)

### Cloud path (recommended)
1. **Meta Business Suite admin:** confirm James (or his agency) is admin on the FB Page (~67K), the Instagram professional account, and the WhatsApp Business Account (WABA) for the shop number.
2. **Link IG ↔ Page** if not already (professional/business IG required).
3. **WhatsApp Business app:** same number they use today; update to latest app; keep that phone online/active at least every ~14 days after coexistence onboarding.
4. **Grant Chatwoot Cloud** access during Embedded Signup / Facebook login when creating Messenger, Instagram, and WhatsApp inboxes (James clicks through; no partner “developer app” if staying on Cloud’s Meta app).
5. **Shopify:** theme edit access (or Staff collaborator) so we can paste the Chatwoot widget snippet into `theme.liquid` (or via GTM if they prefer).
6. **Email:** either approve forwarding from the shop inbox to Chatwoot’s forwarding address, or complete Google Workspace / Gmail OAuth consent when connecting the email channel in Cloud.
7. **Staff seats:** list of 3–5 agent emails for invites; decide Startups vs Business.
8. **Mobile:** each agent installs Chatwoot iOS/Android and logs into the Cloud account.
9. **Us (builders):** API access token + Agent Bot registration pointing at our bot webhook; labels/custom attributes for dashboard.

### Self-host extra (only if rejecting Cloud)
10. Public HTTPS hostname + DNS + TLS cert.
11. Meta developer: create app, complete **business verification**, submit **App Review** for Messenger/IG/`human_agent`/WhatsApp Embedded Signup; set `FB_APP_ID` / `FB_APP_SECRET` / WhatsApp config IDs in Super Admin.
12. Register **own Google OAuth** app for Gmail (`GOOGLE_OAUTH_CLIENT_ID` / `SECRET`) if using Google mail.
13. VPS (≥4 GB RAM), object storage (S3/Spaces), backups, SMTP for system mail.
14. Mobile push: enable Chatwoot push relay (`ENABLE_PUSH_RELAY_SERVER`) for official apps, or ship custom FCM builds (do not mix).
15. Ops owner for upgrades, token reauth, and disk/DB health.

---

## 6. Monthly cost

Captain: optional for KS (we use our own Agent Bot). Included credits below are account-shared if you turn Captain on.

| Line item | Cloud 3 agents | Cloud 5 agents | Self-host CE 3 agents | Self-host CE 5 agents |
|---|---|---|---|---|
| Chatwoot seats | Startups $57 or Business $117 | Startups $95 or Business $195 | $0 CE license | $0 CE license |
| Optional Premium Support (self-host, Captain etc.) | n/a | n/a | +$57 if bought | +$95 if bought |
| Captain included credits | 300 (S) / 500 (B) | same (per account) | none on free CE; needs Premium + own OpenAI key | same |
| Captain overage | $20 / 1k credits | same | own LLM bill | same |
| VPS (DO 4 GB) | $0 | $0 | ~$24 | ~$24 |
| Backups + S3/Spaces + domain | $0 (Cloud) | $0 | ~$5–15 **UNVERIFIED** | ~$5–15 **UNVERIFIED** |
| Meta WhatsApp (PH) | 1k free service msgs/number/mo; then ~$0.0113/service; marketing ~$0.0842 (**confirm Meta CSV**) | same | same Meta fees | same |
| Our ops time | Low (inbox connect + bot) | Low | Higher (server, Meta app, OAuth, upgrades) | Higher |
| Hacker $0 | Live chat only — **cannot** do WhatsApp | same | n/a | n/a |

**Ballpark software+hosting (ex-Meta message fees, ex-our labor):** Cloud Startups ~$57–$95/mo; Cloud Business ~$117–$195/mo; self-host CE ~$30–$40 infra if ops is free. respond.io Starter alone is $79/mo (yearly display) with different MAC math (see §9).

**UNVERIFIED:** whether Cloud list prices are monthly vs annual-only; Hacker seat cap; exact Meta CSV cells; DO Spaces/backup add-ons.

---

## 7. Shopify widget fit, staff mobile app, multilingual

### Shopify widget
Fits as a script embed, not an App Store install. Paste into theme (or GTM). Live test confirmed widget API + SDK JS load. Pre-chat form and HMAC identity available if checkout identity matters later.

### Staff mobile app
Official iOS/Android. Cloud: works out of the box. Self-host: enter installation URL; must be public HTTPS. Push via Chatwoot relay if no Firebase creds and `ENABLE_PUSH_RELAY_SERVER` is true; or direct FCM for custom builds. Not live-verified on this localhost stack.

### Multilingual
- Dashboard locales: 30+; **Tagalog (`tl`) is not a shipped dashboard locale** (Crowdin project existed; still not in Dec 2024 supported list).
- Widget: set `locale` or `useBrowserLanguage: true`.
- Auto-translate: Settings → Conversation Workflows; **Google Translate** or **Captain** (Captain burns credits). Language detection + two-way translate.
- Live: Spanish and Tagalog/Bisaya message bodies stored without error; contact `language` attribute set.

---

## 8. Limits and gotchas

- **`set_agent_bot` API** may return 200 without creating `AgentBotInbox` (seen on 4.19.1); verify assignment in DB/UI.
- **SafeFetch SSRF:** private/bot hostnames need `SAFE_FETCH_ALLOW_PRIVATE_NETWORK=true` (or a public HTTPS bot URL in production).
- **Reports:** prefer `summary_reports/label|inbox|agent`; `reports?type=label` 404’d; `bot_summary` 500’d; `bot_metrics` worked.
- **Public client API** is for API-channel inboxes only; website uses widget API + `website_token`.
- **Meta reauth / tokens:** expect periodic Reauthorize on FB/IG/WA. IG short-lived token issues [#12989](https://github.com/chatwoot/chatwoot/issues/12989); reauth UI [#11221](https://github.com/chatwoot/chatwoot/commit/246deab6842904a2b6841bfb577bc20a11b0f93b) / Business Login ~60-day tokens [#11054](https://github.com/chatwoot/chatwoot/pull/11054); WA invalid token / Account Health reauth [#15101](https://github.com/chatwoot/chatwoot/pull/15101); template sync may need separate Business Management token ([templates doc](https://www.chatwoot.com/hc/user-guide/articles/1754940076-whatsapp-templates)); historic FB disconnect noise [#3133](https://github.com/chatwoot/chatwoot/issues/3133).
- **Instagram comments** not supported (DMs/story replies/mentions only).
- **WhatsApp coexistence:** no API groups; broadcast lists disabled; 14-day phone activity; app messages ≠ Cloud API session window; 20 msg/s cap.
- **Hacker plan:** no WhatsApp.
- **Captain** not on free trial; our webhook bot does not need it.

---

## 9. Chatwoot vs respond.io

Pricing pages: [Chatwoot](https://www.chatwoot.com/pricing) · [respond.io](https://respond.io/pricing)

| | Chatwoot Cloud | respond.io |
|---|---|---|
| Pricing model | Per agent (+ optional Captain credits) | Per Monthly Active Contact (MAC) + seats |
| Price for this shop (3–5 agents, modest MAC) | Startups ~$57–$95 or Business ~$117–$195 /mo | Starter $79/mo (5 users) or Growth $159/mo (AI Agents); MAC overage possible |
| WA coexistence | Yes (Quick setup / Embedded Signup) | Yes ([docs](https://respond.io/help/whatsapp/whatsapp-coexistence)) |
| AI agent | Agent Bot (BYO) + optional Captain | Built-in AI Agents on Growth+ |
| API / webhooks | Strong (Agent Bot, reports, labels) | Developer API; webhooks on Advanced |
| Self-host | Yes (CE MIT) | No |

**Conclusion:** For KS with our own bot and a small agent count, Chatwoot Cloud is cheaper and more controllable than respond.io Growth; respond.io wins only if they want a turnkey MAC-priced suite and will not run a webhook bot.

---

## 10. Test stack

| | |
|---|---|
| Where | This research box; compose project **`chatwoot-test`** under `/workspace/kudosurf/research/chatwoot/stack/` |
| UI | `http://127.0.0.1:3000` (bound localhost only) |
| Side services | Widget test `:8099` (pid from log); bot listener `:8098` |
| Version | chatwoot/chatwoot:latest → **4.19.1** |
| Secrets | `/workspace/kudosurf/research/chatwoot/stack/.env` (chmod 600). **Not printed in this report.** |
| Logs | `/workspace/kudosurf/research/chatwoot/live-log.md`; bot events `chatwoot/bot/events.jsonl`; dockerd `/tmp/dockerd.log` if used |

**Stop commands** (from live-log summary):

```bash
kill 2072866 2080002
cd /workspace/kudosurf/research/chatwoot/stack && sudo docker compose -p chatwoot-test down
sudo kill 2035888
```

(PIDs were current at summary write time; re-check with `ps` / `docker compose ps` if the box has been reused.)

---

## 11. Sources

- https://www.chatwoot.com/pricing
- https://www.chatwoot.com/pricing/self-hosted-plans
- https://www.chatwoot.com/hc/user-guide/articles/1677832735-how-to-setup-a-whats_app-channel
- https://www.chatwoot.com/hc/user-guide/articles/1754940076-whatsapp-templates
- https://www.chatwoot.com/hc/user-guide/articles/1677778588-how-to-setup-a-facebook-channel
- https://www.chatwoot.com/hc/user-guide/articles/1677829420-how-to-setup-an-instagram-channel
- https://www.chatwoot.com/hc/user-guide/articles/1745225158-what-is-human-agent-tag-in-instagram-messenger-channel
- https://www.chatwoot.com/hc/user-guide/articles/1677497472-how-to-use-agent-bots
- https://www.chatwoot.com/hc/user-guide/articles/1765223602-how-ai-credits-work-in-captain
- https://www.chatwoot.com/hc/user-guide/articles/1677695546-languages-supported-in-chatwoot
- https://www.chatwoot.com/features/auto-translate
- https://www.chatwoot.com/mobile-apps
- https://www.chatwoot.com/hc/handbook/articles/1687935909-push-notification
- https://www.chatwoot.com/features/instagram-integration
- https://developers.chatwoot.com/self-hosted/deployment/requirements
- https://developers.chatwoot.com/self-hosted/deployment/docker
- https://developers.chatwoot.com/self-hosted/configuration/features/email-channel/introduction
- https://developers.chatwoot.com/self-hosted/configuration/features/integrations/facebook-channel-setup
- https://developers.chatwoot.com/self-hosted/instagram-app-review
- https://developers.chatwoot.com/api-reference/reports/get-account-reports
- https://developers.chatwoot.com/self-hosted/supported-features
- https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing
- https://developers.facebook.com/documentation/business-messaging/whatsapp/embedded-signup/onboarding-business-app-users
- https://www.digitalocean.com/pricing/droplets
- https://respond.io/pricing
- https://respond.io/help/whatsapp/whatsapp-coexistence
- https://github.com/chatwoot/chatwoot/issues/12989
- https://github.com/chatwoot/chatwoot/pull/11054
- https://github.com/chatwoot/chatwoot/pull/15101
- https://github.com/chatwoot/chatwoot/issues/3133
- Live evidence: `/workspace/kudosurf/research/chatwoot/live-log.md`
- Docs research: `/workspace/kudosurf/research/chatwoot/docs-findings.md`

-----
# Research: meta messaging rules

# Meta messaging rules for Kudo Surf

Chatwoot Cloud uses Chatwoot’s approved Meta app, so Kudo Surf (KS) typically skips its own App Review; KS still owns opt-in, templates, quality, verification prompts, and human handoff.
Messenger / Instagram / WhatsApp all require user initiation or approved templates / opt-in — no free cold broadcast.
Inside the standard ~24h window (up to 7 days after Click-to-Messenger/Direct first message), promo replies are allowed; outside it, paths diverge by channel.
Messenger tags ACCOUNT_UPDATE / POST_PURCHASE_UPDATE / CONFIRMED_EVENT_UPDATE are retired (error 100 after Apr 27 2026; FAQ also cites Jan 12 2026); HUMAN_AGENT remains (7 days, human-only).
WhatsApp is per-message priced since Jul 1 2025; PH (+63) = Rest of Asia Pacific (Oct 1 2026 USD list: Marketing 0.0842, Utility/Auth/Service 0.0113).
Service messages: 1,000 free/month per business phone then charged; utility inside CSW is billable on the Oct 2026 pricing path (older pages still say free — prefer Oct 2026).
Shop-specific AI support with human escalation fits Meta’s intended model; Jan 15 2026 Terms restrict general-purpose AI Providers as a primary product.
Coexistence launched Mar 19 2025 excluding Philippines — verify eligibility at Embedded Signup; do not assume PH works.

## Messenger

| rule | detail | source |
| --- | --- | --- |
| Conversation start | Person must initiate; Messenger Platform is free to use for in-window messaging. | [Overview](https://developers.facebook.com/documentation/business-messaging/messenger-platform/overview) (Updated Sep 28, 2026; accessed 2026-11-15) |
| Standard messaging window | Most user actions → **24 hours**. First message after Click-to-Messenger / Click-to-Direct ad → **may last up to 7 days**. In-window messages may be promotional. | [Send a message](https://developers.facebook.com/documentation/business-messaging/messenger-platform/send-messages); [Policy](https://developers.facebook.com/documentation/business-messaging/messenger-platform/policy) (Updated Sep 28, 2026; accessed 2026-11-15) |
| In-window types | `RESPONSE` and `UPDATE` allowed in window (promo OK). Outside window needs allowed tag / utility / OTN / Marketing Messages. | [Send a message](https://developers.facebook.com/documentation/business-messaging/messenger-platform/send-messages) |
| Retired tags | `ACCOUNT_UPDATE`, `POST_PURCHASE_UPDATE`, `CONFIRMED_EVENT_UPDATE` → **error 100** after **Apr 27, 2026**. FAQ also says deprecated **Jan 12, 2026**. Both dates are past; treat as dead. | [Send a message](https://developers.facebook.com/documentation/business-messaging/messenger-platform/send-messages); [Marketing Messages FAQ](https://developers.facebook.com/documentation/business-messaging/messenger-platform/marketing-messages-on-messenger/faq) (Updated Sep 28, 2026) |
| HUMAN_AGENT | Human may reply within **7 days** of user’s message when issue cannot finish in standard window. Non-promotional; **not** for automated messages. Needs App Review + business verification on the connecting app. | [Human Agent](https://developers.facebook.com/docs/features-reference/human-agent/) (Updated Jul 1, 2026); [Send a message](https://developers.facebook.com/documentation/business-messaging/messenger-platform/send-messages) |
| Utility Messages | Intended replacement for retired tags (orders / account / appointments). Philippines listed among early utility geos. | [Send a message – Utility](https://developers.facebook.com/documentation/business-messaging/messenger-platform/send-messages); [Utility blog](https://developers.facebook.com/blog/post/2025/07/29/simplify-customer-updates-with-utility-messages-on-messenger/) (Jul 29, 2025) |
| CUSTOMER_FEEDBACK | Still documented for Customer Feedback Template within 7 days; Messenger-only. | [Customer Feedback Template](https://developers.facebook.com/docs/messenger-platform/send-messages/templates/customer-feedback-template/) |
| Marketing Messages | Paid opt-in re-engagement; **PH eligible**. FAQ: up to **1 marketing message per unique user per day per Page**. Send guide also: one every **12 hours** per `subscription_token` (conflict — treat as ≤1/day and verify in testing). | [FAQ](https://developers.facebook.com/documentation/business-messaging/messenger-platform/marketing-messages-on-messenger/faq); [Send MM API](https://developers.facebook.com/documentation/business-messaging/messenger-platform/marketing-messages-on-messenger/send-messages) |
| Recurring Notifications | Largely discontinued; Help: **Feb 10, 2026**. Exceptions AU/EU/JP/KR/UK only — **PH not included**. | [Help](https://www.facebook.com/business/help/1321849029608125); [FAQ](https://developers.facebook.com/documentation/business-messaging/messenger-platform/marketing-messages-on-messenger/faq) |
| Sponsored Messages | **Deprecated Jul 31, 2024** (FAQ). Some Policy/Send pages still describe them — prefer FAQ. | [FAQ](https://developers.facebook.com/documentation/business-messaging/messenger-platform/marketing-messages-on-messenger/faq) |
| One-Time Notification (OTN) | Beta: one follow-up after opt-in; token once; expires within 1 year; **not** for IG. | [Policy](https://developers.facebook.com/documentation/business-messaging/messenger-platform/policy) |
| Automated bot policy | Automated bots must respond to all user input within **30 seconds** (Get Started excluded). Hybrid/manual types differ. Disclose automation when required (esp. CA/DE). Policy notice → **7 days** to fix or messaging may be limited. | [Policy](https://developers.facebook.com/documentation/business-messaging/messenger-platform/policy) |
| Opt-in / opt-out | Legally sufficient opt-in before contact; honor opt-out immediately. | [Developer Policies](https://developers.facebook.com/devpolicy) |
| Rate limits | Rolling 24h pool = **200 × engaged users**; Send API **300/sec** text, **10/sec** A/V; Conversations API **2/sec**; inbox freeze risk above **40 msg/sec**. | [Rate limiting](https://developers.facebook.com/documentation/business-messaging/messenger-platform/overview/rate-limiting) (Updated Mar 23, 2026) |
| pages_messaging / App Review | Required for Page messaging. Advanced Access **not** required if only own Page; Advanced Access + App Review when acting for others. HUMAN_AGENT / Marketing permissions have separate review. | [Overview](https://developers.facebook.com/documentation/business-messaging/messenger-platform/overview); [Access levels](https://developers.facebook.com/docs/graph-api/overview/access-levels/) |
| Private Replies | Comment / visitor post → one Messenger message within **7 days** of action. | [Policy](https://developers.facebook.com/documentation/business-messaging/messenger-platform/policy); [Send a message](https://developers.facebook.com/documentation/business-messaging/messenger-platform/send-messages) |

## Instagram

| rule | detail | source |
| --- | --- | --- |
| Account / login | Professional IG account; Messenger-path expects Page link + Connected Tools → Allow Access to Messages. Instagram Login / Unified Login can work without Page. | [Get started](https://developers.facebook.com/documentation/business-messaging/instagram-messaging/get-started) (Updated Apr 1, 2026); [Overview](https://developers.facebook.com/documentation/business-messaging/instagram-messaging/overview) (Updated Sep 28, 2026); [Instagram Platform](https://developers.facebook.com/documentation/instagram-platform/overview) |
| Permissions (Page path) | `instagram_basic`, `instagram_manage_messages`, `pages_manage_metadata` (+ related Page/business perms). | [Get started](https://developers.facebook.com/documentation/business-messaging/instagram-messaging/get-started); [Overview](https://developers.facebook.com/documentation/business-messaging/instagram-messaging/overview) |
| Standard window | Same model as Messenger: **24h** typical; Click-to-Direct first message **may last up to 7 days**; promo OK in window. | [Policy](https://developers.facebook.com/documentation/business-messaging/messenger-platform/policy); [Overview](https://developers.facebook.com/documentation/business-messaging/instagram-messaging/overview) |
| HUMAN_AGENT | Same **7-day** human reply tag; App Review + business verification. IG Messaging apps **must** provide human escalation. | [Human Agent](https://developers.facebook.com/docs/features-reference/human-agent/); [Overview](https://developers.facebook.com/documentation/business-messaging/instagram-messaging/overview); [Human Agent Escalation](https://developers.facebook.com/documentation/business-messaging/instagram-messaging/features/human-agent-escalation) |
| Retired tags | Same Apr 27, 2026 error 100 for ACCOUNT / POST_PURCHASE / CONFIRMED_EVENT. | [Send messages](https://developers.facebook.com/docs/messenger-platform/send-messages/) |
| Not available on IG | One-Time Notification, News messaging, Sponsored Messages — **not** on IG Messaging API. | [Policy](https://developers.facebook.com/documentation/business-messaging/messenger-platform/policy) |
| Private replies | **One** DM per comment within **7 days** (Live: only during broadcast). Continue only after user replies → 24h window. Docs list Advanced Access + Human Agent among prerequisites. | [Private Replies](https://developers.facebook.com/docs/messenger-platform/instagram/features/private-replies) |
| Ice Breakers | Up to **4** FAQ starters; `platform=instagram`; not on desktop. | [Ice Breakers](https://developers.facebook.com/docs/messenger-platform/instagram/features/ice-breakers/) |
| Opt-in marketing | Product Template documents `notification_messages` opt-in (DAILY / WEEKLY / MONTHLY frequencies). Confirm Chatwoot support before planning. | [Product Template](https://developers.facebook.com/documentation/business-messaging/instagram-messaging/features/product-template) (Updated Jun 30, 2026) |
| Rate limits | Conversations **2/sec**. Same rate-limit page lists Send **100/sec** (Instagram Platform Messaging) vs **300/sec** (Messenger API for Instagram) — internal doc conflict. Private Replies: Live **100/sec**; posts/reels **750/hour**. | [Graph rate limiting](https://developers.facebook.com/docs/graph-api/overview/rate-limiting/) |
| App Review | Standard Access can suffice for own/managed account; Advanced Access + App Review (+ Business Verification) to serve others. Chatwoot Cloud = provider holds Advanced Access. | [Instagram Platform overview](https://developers.facebook.com/documentation/instagram-platform/overview); [App Review for Instagram API](https://developers.facebook.com/documentation/instagram-platform/app-review) |
| Structural limits | One customer per conversation (no groups); Requests inactive 30 days not returned; third-party replies move to General folder. | [Overview](https://developers.facebook.com/documentation/business-messaging/instagram-messaging/overview) |

## WhatsApp

| rule | detail | source |
| --- | --- | --- |
| Customer service window (CSW) | User message/call opens **24h** window (resets on new message/call). Non-template service messages only while open; outside → approved templates only. | [Pricing](https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing); [Send messages](https://developers.facebook.com/documentation/business-messaging/whatsapp/messages/send-messages/); [Business Messaging Policy](https://www.whatsapp.com/legal/business-policy) (Last updated Sep 23, 2026) |
| Opt-in | Need mobile number (or username) **and** opt-in. Since Nov 2024 update, opt-in may be general (not WA-specific) if local law met; state business name + consent to communications. Honor opt-outs. | [Get opt-in](https://developers.facebook.com/docs/whatsapp/overview/getting-opt-in/) (Updated Jun 16, 2026); [Policy](https://www.whatsapp.com/legal/business-policy) |
| Templates | Marketing / Utility / Authentication. Miscategorized utility can auto-reclassify to marketing. | [Template categorization](https://developers.facebook.com/documentation/business-messaging/whatsapp/templates/template-categorization) |
| Per-message pricing | Since **Jul 1, 2025**; charge on delivery by category × recipient market. | [Pricing](https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing); [business.whatsapp.com rates](https://business.whatsapp.com/products/platform-pricing#rates) |
| Philippines rates (Oct 1, 2026 USD list) | PH (+63) → **Rest of Asia Pacific**: Marketing **0.0842**; Utility **0.0113**; Authentication **0.0113**; Service **0.0113** USD. | Official USD rate card via [Pricing](https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing) / [platform-pricing](https://business.whatsapp.com/products/platform-pricing#rates) (downloaded/accessed 2026-11-15) |
| Free / billable (Oct 1, 2026 path) | **1,000 free service messages / business phone / month** (no rollover), then charged. Utility inside CSW **no longer free** (pricing type regular). Older `docs/whatsapp/pricing` / marketing copy may still say free — **prefer Oct 2026 business-messaging pricing doc**. | [Pricing](https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing); conflict: [docs/whatsapp/pricing](https://developers.facebook.com/docs/whatsapp/pricing/); [platform-pricing](https://business.whatsapp.com/products/platform-pricing) |
| Free Entry Point (FEP) | CTWA / Page CTA (Android/iOS): reply within 24h opens FEP. **Conflict:** current business-messaging pricing doc says FEP **may remain open up to 7 days**; older docs/whatsapp/pricing and business.whatsapp.com copy still say **72 hours / 3 days**. Prefer Oct-2026-updated documentation path; note both. | [Pricing (BM)](https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing); [docs/whatsapp/pricing](https://developers.facebook.com/docs/whatsapp/pricing/); [platform-pricing](https://business.whatsapp.com/products/platform-pricing) |
| Messaging limits | Max unique users messaged **outside CSW** / rolling 24h; **portfolio-level**. New portfolios start **250** → 2,000 / 10,000 / 100,000 / Unlimited. | [Messaging Limits](https://developers.facebook.com/documentation/business-messaging/whatsapp/messaging-limits/) (Updated May 21, 2026) |
| Per-user marketing caps | Adaptive across businesses; **no fixed N published**. Error **131049**; wait ≥**24h**. In-window marketing after user reply does not count. No marketing templates to US (+1). | [Per-user limits](https://developers.facebook.com/documentation/business-messaging/whatsapp/templates/marketing-templates/per-user-limits) (Updated Jun 17, 2026) |
| Quality | Phone quality GREEN/YELLOW/RED; template quality can pause/disable. Low quality → rate limits / enforcement. Meta publishes **no** numeric block-rate threshold. | [Phone numbers](https://developers.facebook.com/documentation/business-messaging/whatsapp/business-phone-numbers/phone-numbers); [Template quality Help](https://www.facebook.com/business/help/766346674749731); [Policy enforcement](https://developers.facebook.com/docs/whatsapp/overview/policy-enforcement) |
| Coexistence | Same number: Business app + Cloud API; 1:1 sync; groups/broadcasts not supported on API; **20 mps**; history sync window after onboard. **Mar 19, 2025 launch excluded Philippines.** Current onboarding docs describe coexistence generally without a clear PH allowlist — **verify at Embedded Signup; do not assume PH works**. | [Coexistence](https://developers.facebook.com/documentation/business-messaging/whatsapp/embedded-signup/onboarding-business-app-users/); [Launch blog](https://developers.facebook.com/blog/post/2025/03/19/introducing-api-solutions-for-whatsapp-business-users-launched/) (Mar 19, 2025) |
| AI / automation | Automation OK in 24h window **with** clear human escalation. Effective **Jan 15, 2026**, AI Providers restricted from offering **general-purpose** AI assistants except where legally required. Shop-specific support bot with human escalation is the intended non-target. | [AI Providers pricing](https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing/ai-providers) (Updated Oct 15, 2026); [Policy §2](https://www.whatsapp.com/legal/business-policy) |
| Commerce / prohibited | Typical surf retail/lessons/apparel OK if not on prohibited lists; don’t collect full card numbers in chat. Alcohol messaging exception exists for PH on Platform (regulated rules); commerce catalog still restrictive. | [Business Messaging Policy](https://www.whatsapp.com/legal/business-policy); [Meta Commerce Policies](https://www.facebook.com/policies/commerce/) |
| Business verification / display name | Verification unlocks scaling / OBA path; display name reviewed (`name_status`). | [Messaging Limits](https://developers.facebook.com/documentation/business-messaging/whatsapp/messaging-limits/); [Official Business Accounts](https://developers.facebook.com/documentation/business-messaging/whatsapp/official-business-accounts) |

## Broadcast / multiple messaging

**Messenger.** No free unlimited blast. Promo inside open window; outside → Utility Messages, HUMAN_AGENT (support only), OTN (one-shot), or paid **Marketing Messages** (opt-in; ≤1/user/day per FAQ; PH eligible). Recurring Notifications discontinued for PH (Feb 10, 2026). Sponsored Messages deprecated Jul 31, 2024. Tag misuse / integrity strikes can restrict the Page. ([Send a message](https://developers.facebook.com/documentation/business-messaging/messenger-platform/send-messages); [MM FAQ](https://developers.facebook.com/documentation/business-messaging/messenger-platform/marketing-messages-on-messenger/faq); [Dev Policies](https://developers.facebook.com/devpolicy))

**Instagram.** Narrowest for out-of-window promo: no Sponsored / OTN / News. In-window promo OK; one private reply per comment; Ice Breakers as openers; optional `notification_messages` opt-in if product supports it. No follower mass-DM API. ([Policy](https://developers.facebook.com/documentation/business-messaging/messenger-platform/policy); [Private Replies](https://developers.facebook.com/docs/messenger-platform/instagram/features/private-replies))

**WhatsApp.** Outside CSW = approved templates only. “Broadcast” = marketing/utility/auth template campaigns under portfolio messaging limits, adaptive per-user marketing caps (131049), and quality enforcement. Opt-in + honor STOP. Mislabeling marketing as utility risks reclassification and enforcement. ([Policy](https://www.whatsapp.com/legal/business-policy); [Per-user limits](https://developers.facebook.com/documentation/business-messaging/whatsapp/templates/marketing-templates/per-user-limits); [Messaging Limits](https://developers.facebook.com/documentation/business-messaging/whatsapp/messaging-limits/))

**Cross-channel for KS.** Messenger/IG for fast local/Page demand; WhatsApp for international guests + templates. Never buy lists or misuse tags/utility for promos.

## App Review

Meta **publishes no App Review approval rate**. Docs cover process, common mistakes, and turnaround estimates — not success percentages. ([App Review](https://developers.facebook.com/docs/app-review/); [Common Mistakes](https://developers.facebook.com/docs/app-review/submission-guide/common-mistakes/); [WA Embedded Signup App Review](https://developers.facebook.com/docs/whatsapp/embedded-signup/app-review/) — accessed 2026-11-15)

**Standard vs Advanced.** Standard Access = users with a role on the app. Advanced Access = people/businesses without a role; requires App Review (often + Business Verification). Own-Page / own-WABA direct use often stays Standard; Tech Provider / multi-tenant inbox serving other businesses needs Advanced Access. ([Access levels](https://developers.facebook.com/docs/graph-api/overview/access-levels/); [Become a Tech Provider](https://developers.facebook.com/documentation/business-messaging/whatsapp/solution-providers/get-started-for-tech-providers/))

**Chatwoot Cloud = KS typically skips own App Review.** Cloud Facebook / Instagram / WhatsApp Quick setup uses Chatwoot’s Meta app and Embedded Signup. Self-host requires KS (or partner) to build/review its own Meta app. KS may still complete **Business Verification** / **display-name** steps as asset owner. Confirm which features Chatwoot’s app already holds (e.g. HUMAN_AGENT, Marketing Messages) — Exact Chatwoot permission set is product-specific (**unverified** in Meta docs). ([Chatwoot Facebook](https://www.chatwoot.com/hc/user-guide/articles/1677778588-how-to-setup-a-facebook-channel); [Quick setup](https://app.chatwoot.com/hc/user-guide/articles/1752129193-how-to-use-whatsapp-embedded-signup); [Chatwoot WhatsApp](https://www.chatwoot.com/hc/user-guide/articles/1677832735-how-to-setup-a-whats_app-channel))

**Common rejection causes (official + anecdotal).** Official: bad/missing screencasts, inaccessible app, unused permissions, broken Login, fake accounts. Practitioner forums echo screencast + privacy/data-deletion URL failures (**anecdotal**). ([Common Mistakes](https://developers.facebook.com/docs/app-review/submission-guide/common-mistakes/); [Reddit](https://www.reddit.com/r/MetaAppDevelopers/comments/1rux5y1/common_reasons_meta_app_review_gets_rejected_and/) anecdotal)

## How businesses do it

**Setups.** Small teams often start in free **Meta Business Suite Inbox** (Messenger + Instagram + WhatsApp). Teams needing multi-agent routing, AI + handoff, or template campaigns move to a shared inbox / BSP (Chatwoot, respond.io, WATI, etc.). No official Meta census of Suite vs BSP share. ([Business Suite Inbox](https://www.facebook.com/business/help/294426838452244); [Chatwoot WhatsApp](https://www.chatwoot.com/hc/user-guide/articles/1677832735-how-to-setup-a-whats_app-channel))

**CTWA / CTM ads.** Standard acquisition: ads open WhatsApp / Messenger / IG chat. Reply quickly to protect quality and (on WA) open FEP. Ad click is strong context for service replies — not automatic perpetual marketing consent. ([CTWA Help](https://www.facebook.com/business/help/447934475640650); [CTM best practices](https://www.facebook.com/business/help/1451473636259991))

**Very responsive badge.** Current Meta Help: over trailing **7 days**, **~90% response rate** and **~15 minute response time**. Older Meta posts cited 5 minutes — prefer current Help. ([Very responsive badge](https://www.facebook.com/help/475643069256244); [About Messenger for Business](https://www.facebook.com/business/help/499491430453591))

**Bot vs human (published survey figures only).** HubSpot blog: **45%** prefer messaging a human when reaching out online. Older HubSpot live-chat survey (n=100 US): **59%** only want humans; **66%** expect reply within five minutes. Zendesk/YouGov Jun 2025 (~10,000 across 10 markets): **55%** prefer human in stressful situations; **84%** say human interaction should always remain an option. Five9 2025 (n=1,006 US/UK/Canada): **72%** open to AI if they can escalate to a human; **59%** prefer instant AI over waiting; **86%** say human connection matters more than a quick response. Design: shop FAQ bot + clear handoff. ([HubSpot](https://blog.hubspot.com/marketing/forms-chat-phone-buyer-journey); [HubSpot live chat](https://blog.hubspot.com/service/live-chat-consumer-behavior); [Zendesk press](https://www.zendesk.com/newsroom/press-releases/global-survey-reveals-growing-consumer-trust-in-personal-ai-assistants/); [Five9](https://www.five9.com/news/news-releases/new-five9-research-reveals-balancing-ai-human-connection-key-winning-customer))

**Quality / opt-out.** Official: obtain opt-in, clear opt-out, monitor quality. Meta does **not** publish a block-rate % that triggers Red. Vendor thresholds (e.g. &lt;0.5%, 2–3%) are **anecdotal**. ([Get opt-in](https://developers.facebook.com/docs/whatsapp/overview/getting-opt-in/); [Invent](https://docs.useinvent.com/guides/broadcasts/whatsapp-best-practices) anecdotal)

**PH / SEA practice (anecdotal).** Messenger often dominates local chat commerce; WhatsApp stronger for OFWs/expats/international; Instagram for visual discovery. Taglish auto-replies common. ([Remarketly](https://remarketly.io/blog/one-inbox-for-viber-messenger-whatsapp-and-instagram-how-filipino-smbs-stop-jugg) anecdotal)

## Checklist (James vs Oren / tech)

| step | owner | notes |
| --- | --- | --- |
| Confirm admin on Meta Business portfolio, Facebook Page, linked IG Professional | James | Asset ownership before Chatwoot connect ([IG Get started](https://developers.facebook.com/documentation/business-messaging/instagram-messaging/get-started)) |
| Enable IG Connected Tools → Allow Access to Messages | James | Required for API/inbox management ([Get started](https://developers.facebook.com/documentation/business-messaging/instagram-messaging/get-started)) |
| Confirm WhatsApp Business number customers already use; keep Business app updated | James | Decide if phone-app coexistence is non-negotiable |
| Connect Page + IG (+ WA) via Chatwoot Cloud Meta login / Quick setup | James + Oren/tech | Cloud uses Chatwoot’s approved app → KS typically skips App Review ([Chatwoot Facebook](https://www.chatwoot.com/hc/user-guide/articles/1677778588-how-to-setup-a-facebook-channel); [Quick setup](https://app.chatwoot.com/hc/user-guide/articles/1752129193-how-to-use-whatsapp-embedded-signup)) |
| Verify coexistence eligibility at Embedded Signup (PH excluded at Mar 19 2025 launch) | James + Oren/tech | Do not assume PH works; plan API-only or dual-number if ineligible ([Launch blog](https://developers.facebook.com/blog/post/2025/03/19/introducing-api-solutions-for-whatsapp-business-users-launched/)) |
| Complete phone verification / display-name / Business Verification if prompted | James | Still may apply on Cloud for WABA trust ([OBA](https://developers.facebook.com/documentation/business-messaging/whatsapp/official-business-accounts)) |
| Collect & store opt-in (business name + message purpose); honor STOP → suppression list | James + Oren/tech | WA general opt-in OK if local law met ([Get opt-in](https://developers.facebook.com/docs/whatsapp/overview/getting-opt-in/)) |
| Approve WA templates: Utility = bookings/receipts; Marketing = promos (never misclassify) | James + Oren/tech | Category drives billing ([Template categorization](https://developers.facebook.com/documentation/business-messaging/whatsapp/templates/template-categorization)) |
| Scope AI bot to shop FAQ/support only + mandatory human escalation; disclose automation | Oren/tech (+ James for SLA topics) | Jan 15 2026 AI Provider ban targets general-purpose assistants; Policy still requires escalation ([AI Providers](https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing/ai-providers); [WA Policy](https://www.whatsapp.com/legal/business-policy)) |
| Confirm Chatwoot Cloud supports HUMAN_AGENT for post-24h human replies; do not use retired tags | Oren/tech | ACCOUNT/POST_PURCHASE/CONFIRMED_EVENT → error 100; Chatwoot permission set **unverified** in Meta notes ([Send a message](https://developers.facebook.com/documentation/business-messaging/messenger-platform/send-messages)) |
| Target Very responsive badge: ≥90% / ~15 min over trailing 7 days; Taglish away/auto-ack overnight | James (coverage) + Oren/tech (bot first reply) | Prefer current Help ([Badge](https://www.facebook.com/help/475643069256244)) |
| Staff inbox during CTM/CTWA flights; reply within 24h to open WA FEP | James + Oren/tech | FEP: prefer Oct-2026 “up to 7 days”; older docs say 72h ([Pricing](https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing)) |
| Budget Rest of Asia Pacific rates + 1,000 free service msgs/mo; utility-in-CSW billable on Oct 2026 path | Oren/tech | Marketing 0.0842; Utility/Auth/Service 0.0113 USD ([platform-pricing](https://business.whatsapp.com/products/platform-pricing#rates)) |
| Soft-launch marketing templates; handle 131049 with ≥24h backoff; no bought lists | James + Oren/tech | Adaptive caps; no fixed N ([Per-user limits](https://developers.facebook.com/documentation/business-messaging/whatsapp/templates/marketing-templates/per-user-limits)) |
| Skip KS Meta App Review while on Cloud; revisit only if self-hosting | Oren/tech | Self-host = own app + Advanced Access path |
| Confirm Chatwoot support for Messenger Marketing Messages / IG notification_messages / Utility before promising | Oren/tech | Product gap (**unverified**) |
| Define human-only topics (custom pricing, complaints, refunds, safety); provide FAQ content + tone | James | Grounding for bot; handoff rules |
| Publish privacy policy URL where Meta/Chatwoot fields require it | Oren/tech | Confirm fields in Business Manager UI during setup |

## Sources

1. https://developers.facebook.com/documentation/business-messaging/messenger-platform/send-messages — Updated Sep 28, 2026; accessed 2026-11-15  
2. https://developers.facebook.com/documentation/business-messaging/messenger-platform/policy — Updated Sep 28, 2026; accessed 2026-11-15  
3. https://developers.facebook.com/documentation/business-messaging/messenger-platform/overview — Updated Sep 28, 2026; accessed 2026-11-15  
4. https://developers.facebook.com/docs/features-reference/human-agent/ — Updated Jul 1, 2026; accessed 2026-11-15  
5. https://developers.facebook.com/blog/post/2025/07/29/simplify-customer-updates-with-utility-messages-on-messenger/ — Jul 29, 2025; accessed 2026-11-15  
6. https://developers.facebook.com/documentation/business-messaging/messenger-platform/marketing-messages-on-messenger/faq — Updated Sep 28, 2026; accessed 2026-11-15  
7. https://developers.facebook.com/documentation/business-messaging/messenger-platform/marketing-messages-on-messenger/send-messages — accessed 2026-11-15  
8. https://www.facebook.com/business/help/1321849029608125 — Recurring Notifications sunset; accessed 2026-11-15  
9. https://developers.facebook.com/docs/messenger-platform/send-messages/templates/customer-feedback-template/ — accessed 2026-11-15  
10. https://developers.facebook.com/devpolicy — accessed 2026-11-15  
11. https://developers.facebook.com/documentation/business-messaging/messenger-platform/overview/rate-limiting — Updated Mar 23, 2026; accessed 2026-11-15  
12. https://developers.facebook.com/docs/graph-api/overview/access-levels/ — accessed 2026-11-15  
13. https://developers.facebook.com/documentation/business-messaging/instagram-messaging/overview — Updated Sep 28, 2026; accessed 2026-11-15  
14. https://developers.facebook.com/documentation/business-messaging/instagram-messaging/get-started — Updated Apr 1, 2026; accessed 2026-11-15  
15. https://developers.facebook.com/documentation/instagram-platform/overview — accessed 2026-11-15  
16. https://developers.facebook.com/docs/messenger-platform/instagram/features/private-replies — accessed 2026-11-15  
17. https://developers.facebook.com/docs/messenger-platform/instagram/features/ice-breakers/ — accessed 2026-11-15  
18. https://developers.facebook.com/documentation/business-messaging/instagram-messaging/features/human-agent-escalation — Updated Jul 2, 2026; accessed 2026-11-15  
19. https://developers.facebook.com/documentation/business-messaging/instagram-messaging/features/product-template — Updated Jun 30, 2026; accessed 2026-11-15  
20. https://developers.facebook.com/docs/graph-api/overview/rate-limiting/ — accessed 2026-11-15  
21. https://developers.facebook.com/documentation/instagram-platform/app-review — accessed 2026-11-15  
22. https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing — accessed 2026-11-15 (Oct 1, 2026 path)  
23. https://developers.facebook.com/docs/whatsapp/pricing/ — older path; conflict on free service/utility-in-CSW and FEP duration; accessed 2026-11-15  
24. https://business.whatsapp.com/products/platform-pricing#rates — accessed 2026-11-15  
25. https://www.whatsapp.com/legal/business-policy — Last updated Sep 23, 2026; accessed 2026-11-15  
26. https://developers.facebook.com/docs/whatsapp/overview/getting-opt-in/ — Updated Jun 16, 2026; accessed 2026-11-15  
27. https://developers.facebook.com/documentation/business-messaging/whatsapp/templates/template-categorization — accessed 2026-11-15  
28. https://developers.facebook.com/documentation/business-messaging/whatsapp/messaging-limits/ — Updated May 21, 2026; accessed 2026-11-15  
29. https://developers.facebook.com/documentation/business-messaging/whatsapp/templates/marketing-templates/per-user-limits — Updated Jun 17, 2026; accessed 2026-11-15  
30. https://developers.facebook.com/documentation/business-messaging/whatsapp/embedded-signup/onboarding-business-app-users/ — accessed 2026-11-15  
31. https://developers.facebook.com/blog/post/2025/03/19/introducing-api-solutions-for-whatsapp-business-users-launched/ — Mar 19, 2025; accessed 2026-11-15  
32. https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing/ai-providers — Updated Oct 15, 2026; accessed 2026-11-15  
33. https://developers.facebook.com/documentation/business-messaging/whatsapp/official-business-accounts — accessed 2026-11-15  
34. https://www.facebook.com/policies/commerce/ — accessed 2026-11-15  
35. https://developers.facebook.com/docs/app-review/ — accessed 2026-11-15  
36. https://developers.facebook.com/docs/app-review/submission-guide/common-mistakes/ — accessed 2026-11-15  
37. https://developers.facebook.com/docs/whatsapp/embedded-signup/app-review/ — accessed 2026-11-15  
38. https://developers.facebook.com/documentation/business-messaging/whatsapp/solution-providers/get-started-for-tech-providers/ — accessed 2026-11-15  
39. https://www.chatwoot.com/hc/user-guide/articles/1677778588-how-to-setup-a-facebook-channel — Updated Apr 28, 2026; accessed 2026-11-15  
40. https://www.chatwoot.com/hc/user-guide/articles/1677832735-how-to-setup-a-whats_app-channel — Updated Oct 20, 2026; accessed 2026-11-15  
41. https://app.chatwoot.com/hc/user-guide/articles/1752129193-how-to-use-whatsapp-embedded-signup — accessed 2026-11-15  
42. https://www.facebook.com/business/help/294426838452244 — Business Suite Inbox; accessed 2026-11-15  
43. https://www.facebook.com/business/help/447934475640650 — CTWA; accessed 2026-11-15  
44. https://www.facebook.com/business/help/1451473636259991 — CTM best practices; accessed 2026-11-15  
45. https://www.facebook.com/help/475643069256244 — Very responsive badge; accessed 2026-11-15  
46. https://www.facebook.com/business/help/499491430453591 — About Messenger for Business; accessed 2026-11-15  
47. https://blog.hubspot.com/marketing/forms-chat-phone-buyer-journey — HubSpot survey (45% prefer human); accessed 2026-11-15  
48. https://blog.hubspot.com/service/live-chat-consumer-behavior — HubSpot n=100 US; accessed 2026-11-15  
49. https://www.zendesk.com/newsroom/press-releases/global-survey-reveals-growing-consumer-trust-in-personal-ai-assistants/ — Zendesk/YouGov Jun 2025; accessed 2026-11-15  
50. https://www.five9.com/news/news-releases/new-five9-research-reveals-balancing-ai-human-connection-key-winning-customer — Five9 2025; accessed 2026-11-15  
51. https://www.facebook.com/business/help/766346674749731 — Template quality rating; accessed 2026-11-15  
52. https://developers.facebook.com/docs/whatsapp/overview/policy-enforcement — accessed 2026-11-15  
53. https://remarketly.io/blog/one-inbox-for-viber-messenger-whatsapp-and-instagram-how-filipino-smbs-stop-jugg — anecdotal PH practice; Sep 6, 2026; accessed 2026-11-15  

Research notes: `research_notes/Meta business messaging rules/`. Report date: 2026-11-15.

-----
# Research: foreign fulfilment options

# Foreign fulfilment options for KS Boardriders / Kudo Surf

**Date:** 15 November 2026  
**For:** Oren Elimelech (research for shop-chat / WhatsApp / Messenger pilot — not a proposal rewrite)  
**Shop context:** James, KS Boardriders / Kudo Surf (Greenhouse / Cloud 9, Siargao). Sites: [ksboardriders.com](https://ksboardriders.com), [kudosurf.com](https://kudosurf.com).

---

## Summary for Oren

Filipino buyers mostly reach shops on **Messenger** (and often **Viber**); foreign guests on Siargao are pushed to **WhatsApp** by competitors who publish a number. KS’s public site shows **phone + Shopify chat + email**, not a WhatsApp CTA. Public KS shipping pages describe **Philippines-only courier fulfilment** (J&T / LBC / JRS) and send “international” to kudosurf.com without a clear board-export policy. Firewire / Slater / …Lost sell through **authorized dealer networks**; no public dropship or referral commission for a Siargao dealer was found. Published affiliate % exist for **apparel** brands (e.g. Quiksilver) and some **western surf retailers** (e.g. Hansen) — not for Firewire/Lost board referrals. International **board** freight is costly and damage-prone; soft goods via **Shopify Markets** is the cleanest “set up once” path. Most realistic board path: **refer / credit into a home-country authorized stockist**, cut unknown until James asks brands and one partner shop.

---

## 1. Local communication channels

### Market usage (Philippines — general data, not Siargao-specific)

| Channel | What public sources say | Use for surf gear |
| --- | --- | --- |
| **Facebook Messenger** | DataReportal Digital 2026 PH: Messenger ad reach ~65.8M (late 2025); GWI (via GMA): **90.6%** of internet users 16+ used Messenger in the prior month. Infobip country table: Messenger ~**95%** penetration. | Default ask-and-buy chat for locals; Marketplace deals close in Messenger. |
| **Viber** | Infobip: ~**71%** PH penetration; Manila Times / BusinessWorld citing Infobip Messaging Trends 2026: Viber interactions **+47%** in 2025; framed as strong for formal / business messaging. | Common for bookings and business replies alongside Messenger. |
| **WhatsApp** | Infobip: ~**40%** PH penetration; same Infobip trends piece: WhatsApp interactions **+1,416%** YoY on their PH platform (growth from a smaller base). | Weaker for locals than Messenger/Viber; strong for **foreign** guests (see prior WA memo / competitor CTAs below). |
| **Instagram DMs** | GMA / DataReportal: Instagram used by **71.2%** of internet users 16+ (time on app lower than FB/TikTok). Infobip lists Instagram lower than Messenger/Viber for messaging penetration. | Discovery + DM for tourists and younger buyers; not the primary PH close channel. |
| **FB Marketplace / groups** | Meta docs: Marketplace buying runs through **Messenger**. PH press/guides treat Marketplace + buy/sell groups as common for local second-hand and peer deals (cash/GCash meetup or LBC). | Used / local gear and “is this available?” — not branded new-board ecommerce. |
| **Shopee / Lazada / TikTok Shop** | US Trade.gov: top PH platforms include Shopee, Lazada, TikTok Shop. Cube Tradewinds FY2025 (among those three): Shopee ~55% GMV share, TikTok Shop ~29%, Lazada ~16%. Agile Data / survey-style pieces: Shopee often “most used”; many baskets are small-ticket. | Apparel/accessories fit; **premium hardboards are a poor match** for typical marketplace AOV (general market practice — no KS marketplace storefront verified here). |
| **Phone / SMS** | KS and Bravo publish phone numbers; Infobip trends: SMS still growing for transactional use. | Hotline / OTP / “call the shop”; not the main browse channel. |
| **TikTok Shop** | Growing social commerce (see Cube / Unbox summaries above). | Impulse apparel/soft goods more than custom boards. |

Sources: [DataReportal Digital 2026 Philippines](https://datareportal.com/reports/digital-2026-philippines) · [GMA on DataReportal time-spent](https://www.gmanetwork.com/news/scitech/technology/991811/filipinos-time-tiktok-facebook-report/story/) · [Infobip messaging by country](https://www.infobip.com/blog/most-popular-messaging-apps-by-country) · [Manila Times messaging surge](https://www.manilatimes.net/2026/08/23/business/sunday-business-it/ph-messaging-app-use-surges/2410285) · [BusinessWorld channel complexity](https://bworldonline.com/technology/2026/07/23/765185/more-channels-more-complexity-the-philippines-now-has-more-ways-than-ever-to-reach-customers/) · [Meta Marketplace buying](https://www.facebook.com/marketplace/learn-more/buying/) · [US Trade.gov PH eCommerce](https://www.trade.gov/country-commercial-guides/philippines-ecommerce) · [Cube PH e-commerce 2026](https://cube.asia/e-commerce-in-philippines/)

### What KS actually shows (checked on public pages)

- **Homepage / shop:** Shopify storefront; brands named include Firewire, Slater Designs, Lost, Thunderbolt, **home-grown Kudo Surf**, Vissla, etc. Shop hours + phone **+63 966 411 7807**. ([ksboardriders.com](https://ksboardriders.com), [kudosurf.com](https://kudosurf.com) — same shop content in this fetch.)
- **Contact page:** Address + phone **(0966) 4117807** only — no WhatsApp / Messenger / IG link on that page. ([Contact Us](https://www.ksboardriders.com/pages/contact-us))
- **Shipping pages:** PH delivery via **J&T** (times by region) and/or **LBC / JRS**; “For international shipments please visit www.kudosurf.com.” No public schedule for overseas **surfboard** freight found on those pages. ([Shipping and Delivery](https://ksboardriders.com/pages/shipping-policy) · [policies/shipping-policy](https://www.ksboardriders.com/policies/shipping-policy))
- **Social (public handles found via directories / store metadata, not logged-in scrape):** Facebook [KSBoardriders](https://www.facebook.com/KSBoardriders); Instagram [ks.boardriders.surf.shop](https://www.instagram.com/ks.boardriders.surf.shop/) and brand [@kudosurf](https://www.instagram.com/kudosurf/); TikTok listed as [@ksboardriders](https://www.tiktok.com/@ksboardriders) in a third-party store index. CTA behavior inside those apps: **not verified in this pass** (login wall).
- **WhatsApp on site:** No `wa.me` / WhatsApp CTA found on homepage HTML in prior local web check (12 Nov 2026 notes) or this fetch.

Shop-chat statement that **boards ship only within the Philippines** matches the PH-courier shipping pages; treat live-chat wording as operational, not a published legal policy text.

### Other Siargao shops — public contact CTAs

| Shop | Public CTA (checked) | Channels |
| --- | --- | --- |
| **OK Surf Shop** | Contact page: “Fastest reply” **WhatsApp +63 962 422 5438**; WeChat ID `lily_barrel`; Instagram @ok_surf; booking form that says they reply on WhatsApp. ([oksurf.shop/contact](https://oksurf.shop/contact/)) | WhatsApp-first for foreigners; WeChat for Chinese guests. |
| **Fat Lips** | Find Us: Facebook `fatlipssurfshopsiargao`, Instagram `Fatlips_surfco`, email `info@fatlipssurfshop.com`. Phone also listed on maps aggregators (+639476786422) — treat aggregator phone as secondary. ([surfsiargao.com/find-us-shop](https://www.surfsiargao.com/find-us-shop)) | FB + IG + email; no WhatsApp on the Find Us page. |
| **Bravo** | Contact: front-desk phones, restaurant phone, emails including **shop@bravoresort.com**. Skate Bowl page lists call **+63 952 570 4932** + shop email. Instagram @bravosiargao / shop IG referenced as @bravoshopsiargao on skate pages. ([Bravo contact](https://www.bravosiargao.com/contact-us/contact-bravo-beach-resort-siargao.html)) | Phone + email + IG; WhatsApp not clearly labeled on the main contact page. |
| **Single Fin** | Hostel listings (not a primary board retailer): “WhatsApp or Viber at +63 917 796 5039”; Instagram @singlefinsiargao. (Third-party hostel directories; fetch of one host page returned 403 — cite as directory claim.) | WA + Viber for lodging; useful as island messaging pattern, not as a gear competitor. |

**Bot takeaway (one line):** Put **Messenger + WhatsApp** (and optionally **IG DMs**) in one inbox; keep phone/SMS for callbacks — do not centre the pilot on Shopee/Lazada/TikTok Shop or Viber-only.

---

## 2. Selling to foreigners with fulfilment in their home country

Goal: guest tries / falls for a board in Siargao; board is delivered from stock in AU / EU / US / IL (or soft goods shipped from PH / a 3PL), not as a fragile export from the island.

### (a) Brand dropship or referral programs (Firewire, Slater Designs, …Lost, Kudo Surf)

| | |
| --- | --- |
| **How it works** | Guest pays James (or is referred); brand or authorized warehouse ships in the guest’s country. |
| **What is public** | **Firewire / Slater:** Official [store locator](https://www.firewiresurfboards.com/pages/store-locator); EU FAQ describes **consignment** and rental fleets for select shops — not a public “refer overseas for X%” program. A 2018 retailer letter says Firewire prefers not to go DTC in major markets and mentions **online affiliates + a dropship program for those affiliates** — terms/rates **unknown** on public pages today. FIREWIRE FLEETS (2024 press) is **try-before-you-buy / rental** at select partners, not home-country retail dropship for Siargao sales. ([Shop Eat Surf fleets](https://shop-eat-surf-outdoor.com/press-releases/firewire-surfboards-announces-launch-of-firewire-fleets/536955/) · [2018 no-DTC letter](https://shop-eat-surf-outdoor.com/press-releases/firewire-tells-retailers-it-will-not-sell-direct/84198/) · [EU prestige FAQ](https://eu.firewiresurfboards.com/pages/prestige-faq)) |
| | **…Lost:** Public [online dealers](https://lostsurfboards.net/online-dealers/) and regional sites (e.g. AU store locator). Lists international sellers such as Surfboard Empire, Boardshop UK, etc. No public dealer-application commission or dropship rate found. |
| | **Kudo Surf:** Checked on shop copy as **home-grown / own brand** ([homepage](https://ksboardriders.com), [KUDOSURF collection](https://www.ksboardriders.com/collections/kudosurf)). Own-brand apparel can, in principle, be fulfilled wherever James controls stock/production. Board dropship network for Kudo Surf shapes: **unknown** publicly. |
| **Who earns what** | **Unknown** (no published referral % for Firewire / Slater / Lost to a PH dealer). |
| **Effort** | High: brand/distributor approval; contract; ops for handoff. |
| **Main blocker** | Authorized-dealer / territory rules; brand must agree. MAP or price floors: **unknown** on public pages. |
| **Repeatable?** | Yes **if** approved once — then referrals are a playbook. Unlikely as an open self-serve program today. |

### (b) Affiliate / referral with western retailers

| | |
| --- | --- |
| **How it works** | James sends the guest a tracked link or intro to an authorized retailer (e.g. Lost’s listed [Surfboard Empire](https://surfboardempire.com.au/), Boardshop UK, Hansen, etc.); retailer ships locally. |
| **Published commissions (examples — not Firewire/Lost dealer cuts)** | **Quiksilver** (Boardriders apparel) via Commission Factory AU listing: **8%** no voucher / **5%** with voucher; coupon sites **3%**, loyalty **6%**. ([Commission Factory Quiksilver](https://www.commissionfactory.com/advertiser-directory/quiksilver-affiliate-program/36113)) · **Hansen Surf** affiliate directories: **~6%**, ~90-day cookie (listed on AWIN / affiliate roundups — confirm live in network before relying). · **Surfboard Empire:** no public affiliate % found on site T&Cs. · **Firewire / Lost board referral fee to KS:** **unknown**. |
| **Effort** | Medium: join public affiliate networks where they exist; or negotiate a private referral with one stockist. |
| **Main blocker** | Board brands may forbid grey cross-territory selling; affiliate programs found are mostly **apparel/lifestyle**, not “Siargao demo → AU Firewire drop.” |
| **Repeatable?** | Yes for soft goods with published programs; for boards, only with a negotiated private deal. |

### (c) Partner shop in AU / EU / US / IL fulfils for a cut

| | |
| --- | --- |
| **How it works** | One trusted shop holds / orders the model; James closes the guest in Siargao; partner ships; parties split margin. |
| **Who earns what** | **Unknown** (no public rate card for this model). |
| **Effort** | High upfront (relationship, SKU alignment, payment, returns), then low per order. |
| **Main blocker** | Both shops’ brand agreements; who “owns” the customer; warranty/returns; MAP if enforced (**unknown** publicly). |
| **Repeatable?** | Yes once one partner per region is live — best operational fit for **boards**. |

### (d) Custom shape ordered in Siargao, shaped/shipped by a shaper abroad

| | |
| --- | --- |
| **How it works** | Guest dims / feedback taken in shop; order placed with an AU/EU/US/IL shaper or brand custom program; board never leaves that country. |
| **Who earns what** | James’s design/consult cut: **unknown** (private). Brand custom lead times e.g. “4 to 6 weeks OR MORE” appear on some US dealer pages for Lost customs — treat as dealer-stated, not universal. |
| **Effort** | Medium–high per order (spec quality, deposits, revisions). |
| **Main blocker** | Shaper capacity; deposit risk; guest patience after holiday ends. |
| **Repeatable?** | Partially — process can be templated; each board is bespoke. |

### (e) Gear and apparel (not boards) via Shopify Markets or 3PL

| | |
| --- | --- |
| **How it works** | Enable destination markets on existing Shopify; ship tees, boardshorts, soft goods with clear duties; or hand fulfilment to a 3PL nearer the customer. Shopify documents **Markets** duties/taxes at checkout and DDP vs DAP carrier terms. ([Shopify duties at checkout](https://help.shopify.com/en/manual/international/duties-and-import-taxes/charging-duties) · [Markets duties customization](https://help.shopify.com/en/manual/markets/customizations/duties-and-taxes) · [carriers / DDP](https://help.shopify.com/en/manual/international/duties-and-import-taxes/carriers-and-shipping-terms)) |
| **Who earns what** | Full retail margin minus shipping, duties tooling fees (Shopify publishes temporary **0.5%** duties-calc fee and standard **0.85% / 1.5%** tiers depending on payments setup — see Shopify help; confirm live in admin). 3PL fees: **unknown** until quoted. |
| **Effort** | Medium once (HS codes, origin, shipping rates); fits current stack. |
| **Main blocker** | From Siargao: transit time/cost still real; for **boards**, size/damage/customs make this the wrong tool. Soft goods only. |
| **Repeatable?** | **Yes — strongest “set up once” option for non-boards.** |

### (f) “Try in Siargao, buy at home” voucher or credit

| | |
| --- | --- |
| **How it works** | Guest pays a deposit or receives store credit after a rental/demo; redeemable against a home-country partner order or KS soft-goods international order. |
| **Who earns what** | Credit value and expiry: **unknown** (James would set). Rental-to-purchase credit is common island practice but **no published KS rate** found on public pages this pass. |
| **Effort** | Low–medium to design; needs partner (c) or own-brand path (a/e) to redeem. |
| **Main blocker** | Without a redemption partner or shippable SKU, the voucher is a promise James cannot keep. |
| **Repeatable?** | Yes as a packaged offer once redemption is real. |

---

## 3. Why James might not do this today

1. **Dealer territory / selective distribution** — Firewire’s public stance historically prioritises retail partners over brand DTC in major markets and routes customers to dealers ([2018 letter](https://shop-eat-surf-outdoor.com/press-releases/firewire-tells-retailers-it-will-not-sell-direct/84198/); [store locator](https://www.firewiresurfboards.com/pages/store-locator)). Lost publishes authorized [online dealers](https://lostsurfboards.net/online-dealers/) by region. Cross-border “I’ll sell you this Firewire and ship from PH” can collide with those networks. Exact PH territory clauses in James’s contracts: **unknown** (not public).

2. **Shipping cost and damage** — Public shipping guides put international board courier ballparks roughly in the **hundreds of USD** (examples: ~US$300–600 international hard-case courier in one US-oriented guide; AU freight blogs cite overseas ~A$200–600+). Airlines treat boards as oversized baggage with damage risk; Montreal Convention liability caps for checked baggage are limited relative to a ₱50k–₱75k board. ([GirthCalculator shipping guide](https://girthcalculator.com/blog/shipping-a-surfboard/) · [Couriers & Freight AU](https://www.couriersandfreight.com.au/blog/how-to-ship-a-surfboard) · [SurfPoint / Montreal Convention summary](https://www.surfpoint.io/guides/surfboard-insurance)). Island → world board export is high risk vs local PH LBC/J&T.

3. **Margins** — Paying international freight + insurance + possible duties can erase dealer margin on a board already priced in pesos for the PH market. Soft goods absorb shipping better; boards do not. Specific KS landed margins: **unknown** (not published).

4. **Ops reality on the public site** — Shipping policy is built for **PH couriers**; international is a redirect, not a documented board lane ([shipping policy](https://ksboardriders.com/pages/shipping-policy)). That matches “we don’t ship boards overseas” as the default.

---

## Top 2 recommendations (most realistic for a Siargao shop)

1. **Soft goods first — Shopify Markets (option e), especially Kudo Surf apparel.** Already on Shopify; own brand; duties tooling is documented; no dealer-territory fight on house tees/boardshorts. Use chat to upsell shippable SKUs when the guest cannot take a board home.

2. **Boards — one home-country partner + voucher (options c + f), not PH export.** Pick one AU (and later EU) authorized Firewire/Lost stockist; script “try here → redeem credit / intro there.” Public commission: **unknown** — James must ask. Do not depend on unpublished brand dropship.

Affiliate links for Quiksilver/Hansen are a side path for **apparel**, not a substitute for board fulfilment.

---

## One question for James

**Do your Firewire / Slater Designs / …Lost dealer agreements allow you to earn a referral fee (or issue store credit) when a Siargao guest buys the same model from an authorized dealer in their home country — and if not, will the brands approve a named partner shop?**

---

## Sources

- [ksboardriders.com](https://ksboardriders.com) / [kudosurf.com](https://kudosurf.com) — shop, brands, hours, phone  
- [KS Contact Us](https://www.ksboardriders.com/pages/contact-us)  
- [KS Shipping and Delivery](https://ksboardriders.com/pages/shipping-policy) · [policies/shipping-policy](https://www.ksboardriders.com/policies/shipping-policy)  
- [OK Surf contact](https://oksurf.shop/contact/)  
- [Fat Lips Find Us](https://www.surfsiargao.com/find-us-shop)  
- [Bravo contact](https://www.bravosiargao.com/contact-us/contact-bravo-beach-resort-siargao.html)  
- [DataReportal Digital 2026 Philippines](https://datareportal.com/reports/digital-2026-philippines)  
- [GMA / DataReportal platform use](https://www.gmanetwork.com/news/scitech/technology/991811/filipinos-time-tiktok-facebook-report/story/)  
- [Infobip messaging apps by country](https://www.infobip.com/blog/most-popular-messaging-apps-by-country)  
- [Manila Times — PH messaging surge](https://www.manilatimes.net/2026/08/23/business/sunday-business-it/ph-messaging-app-use-surges/2410285)  
- [BusinessWorld — more channels](https://bworldonline.com/technology/2026/07/23/765185/more-channels-more-complexity-the-philippines-now-has-more-ways-than-ever-to-reach-customers/)  
- [US Trade.gov Philippines eCommerce](https://www.trade.gov/country-commercial-guides/philippines-ecommerce)  
- [Cube — PH e-commerce platforms](https://cube.asia/e-commerce-in-philippines/)  
- [Meta Marketplace buying](https://www.facebook.com/marketplace/learn-more/buying/)  
- [Firewire store locator](https://www.firewiresurfboards.com/pages/store-locator)  
- [Firewire EU prestige FAQ](https://eu.firewiresurfboards.com/pages/prestige-faq)  
- [Firewire fleets press](https://shop-eat-surf-outdoor.com/press-releases/firewire-surfboards-announces-launch-of-firewire-fleets/536955/)  
- [Firewire 2018 no-DTC letter](https://shop-eat-surf-outdoor.com/press-releases/firewire-tells-retailers-it-will-not-sell-direct/84198/)  
- [Lost online dealers](https://lostsurfboards.net/online-dealers/)  
- [Quiksilver Commission Factory](https://www.commissionfactory.com/advertiser-directory/quiksilver-affiliate-program/36113)  
- [Shopify duties / Markets help](https://help.shopify.com/en/manual/international/duties-and-import-taxes/charging-duties)  
- [International board shipping cost/damage guides](https://girthcalculator.com/blog/shipping-a-surfboard/) · [Couriers & Freight](https://www.couriersandfreight.com.au/blog/how-to-ship-a-surfboard) · [SurfPoint insurance / Montreal](https://www.surfpoint.io/guides/surfboard-insurance)

*Figures not found on a public page are marked unknown. Affiliate rates change — re-check the network before pitching a number to James.*

-----
# Research: Siargao buyer notes (Oren)

Oren pasted external research (15 Nov 2026, 5:21 PM Manila). Full text in chat transcript message t1284u. Key points:
- DOT 2024: 557,094 visitors (455,375 domestic 81.7%, 101,719 foreign 18.3%); Q1 2025 112,510 (68.6% dom / 31.4% foreign). ILO survey n=428: 64.7% first-timers, 35.3% repeat.
- Segments: long-stay foreign surfers P25k-85k; domestic PH surfers P18k-45k online+shipping; locals/beginners P10k-18k used; resorts bulk.
- Seasons: Sep-Dec peak; Dec-Mar Amihan, Europeans/Israelis, mid-lengths/twins; Apr-Aug off-peak, softtops, repairs, apparel.
- Buying moments: pre-trip (2-6 wks, check rack via WhatsApp/IG), first days (rent), mid-stay (highest conversion), pre-departure (baggage limits).
- Rental-to-ownership: rental fees credited toward purchase.
- Flights from Sayak (IAO): Cebu Pacific ATR max 6'0", 20kg, 2 boards/flight; PAL Dash 8 no 6ft cap.
- Domestic shipping via AP Cargo, 2GO, LBC (3-10 days); KS Boardriders ships nationwide.
- Channels: WhatsApp for foreigners (Israel 99%, Spain ~91%); Messenger/Viber for Filipinos.
- Funnel: transparent listing w/ dims+price+"WhatsApp to reserve"+"Siargao pickup or PH shipping only"; 5 qualifying Qs (dates, level/waves, height/weight, board type, pickup vs ship); 2-3 rack matches w/ live photos + bundle price; small deposit hold; fulfilment.
- Blockers/fixes: live rack sheet; state no intl shipping; 6'0" bottleneck -> advise PAL or buy-back 50-60%; payment friction -> Wise/Revolut/card/GCash; import price shock -> pre-trip custom orders, PH shapers; one shared inbox.
- Competitors: OK Surf Shop (WhatsApp reserve CTA, rental->used), KS Boardriders (Shopify live inventory, "Pickup today - Siargao", PH shipping, Shaper Directory), Fat Lips (100+ rental fleet, Aframe), Bravo, Single Fin (WhatsApp/Viber routing).
- Next step: audit last 30-50 board enquiries by channel + inventory mix.

-----
# Research: Siargao buyer research (full)

# Siargao Surfboard Purchaser & Funnel Research (Merged Synthesis)

Saved 15 Nov 2026 from Oren's message t1284u ("use external research"). This is the full pasted text. Oren's key-point notes: siargao-buyer-research-oren-2026-11-15.md

Here is the merged, unified research combining the strongest data points, behavioral insights, and operational mechanics from both analyses.

## 1. Executive Summary & Verified Market Baseline

- Core Commercial Insight: While Filipinos make up the majority of total island visitors, the highest-intent near-term buyers are foreign and domestic surfers already on the island (or arriving within days) who need a board matched to local reef breaks—plus Manila/Cebu surfers ordering online for domestic shipping.
- Verified Tourism Data (DOT & ILO):
  - 2024 Arrivals: 557,094 total visitors — 455,375 domestic (81.7%) and 101,719 foreign (18.3%), with foreign arrivals roughly doubling year-over-year.
  - 2025 Shift: In Q1 2025, Siargao recorded 112,510 arrivals (77,202 domestic / 68.6% and 35,308 foreign / 31.4%), extending to ~69% domestic / ~31% foreign across Jan–Aug 2025. Foreign visitors concentrate disproportionately in the General Luna / Cloud 9 surf corridor.
  - Prior Visitation (ILO-reported DOT Survey, n=428): 277 first-timers (64.7%), 81 visited twice (18.9%), and 70 visited 3+ times (16.4%) (35.3% repeat visitors overall). Caveat: This measures prior island visitation, not repeat surfboard purchase rate—though returning visitors convert faster because they already know their preferred dimensions.
- Strategic Positioning: Leading shops do not operate as passive retail racks; they run a board-selection and rental-to-ownership service (Rentals + Retail + Ding Repair + Lessons + Chat Concierge).

## 2. Buyer Segments & Spend Tiers

- Long-Stay Foreign Surf Travelers (Australia, Europe (Spain, France, UK, Germany), Israel, US; growing share; 101.7k in 2024, 31% of Q1 2025): In-shop on Siargao (often after renting/testing); performance shortboards, fish, mid-lengths (new & clean used). Typical spend ₱25,000–₱85,000 ($430–$1,450). Drivers: 3–12+ week stays (buying beats multi-week rental fees), airline board damage, or snapping a board at Cloud 9 / Tuason.
- Domestic Filipino Surfers (Metro Manila, Cebu, La Union, Baler, Davao; 455.4k domestic visitors in 2024): Online/chat reservation + domestic PH shipping or in-shop pickup; local custom shapes, mid-lengths, discounted imports. Typical spend ₱18,000–₱45,000 ($310–$770). Drivers: upgrading from beginner soft-tops, ordering from reputable PH shapers, and ability to ship nationwide.
- Local Surfers, Expats & Beginners (General Luna, Pacifico, Burgos, Santa Monica): Used fleet boards, entry-level boards, or local shapes discovered via surf schools & rental racks. Typical spend ₱10,000–₱18,000 ($170–$310). Drivers: natural upgrade path from lessons/rentals, competition quivers, or buying discounted boards from departing tourists.
- Resorts, Camps & Rental Operators (General Luna / Cloud 9 corridor): Bulk soft-tops, durable epoxy funboards, 8'–9' longboards. Fleet / wholesale pricing. Pre-season fleet expansion ahead of September swells.

## 3. Seasonality & Trip-Stage Buying Windows

Macro Seasonality (Annual)

- Peak Buying Window (September – December): Combines peak Pacific typhoon swells (Cloud 9 / WSL competition season) with surging tourist arrivals. Experienced surfers dominate lineups; heavy reef waves drive urgent replacement purchases.
- Amihan / Holiday Season (December – March): High volume of European and Israeli winter travelers. Demand shifts toward versatile mid-lengths, twin-fins, and funboards suited for windier east-coast conditions and northern spots like Pacifico.
- Off-Peak / Summer Season (April – August): Dominated by domestic Filipino family/leisure tourists and calmer waves. Hardboard sales dip; revenue shifts to beginner soft-tops, ding repairs, wax, fins, zinc, and apparel.

Micro-Timing (Inside a Traveler's Stay)

Because many surf trips last only 1–2 weeks, purchase decisions happen in four distinct moments:

1. Pre-Trip (2–6 weeks out): Traveler checks live rack inventory/dimensions via WhatsApp or Instagram before packing their quiver.
2. First Days on Island: Rents a board, takes a surf check/lesson, and assesses local wave power.
3. Mid-Stay (Highest Conversion): Decides to buy after finding a rental shape that works on Cloud 9 / Rock Island—or after snapping/damaging their travel board.
4. Pre-Departure: Urgent decision driven by flight baggage limits (buy-and-carry home) or arranging domestic freight.

## 4. How They Buy: Channels, Flywheel & Logistics

- Dominant Buyer Journey: Discover online (IG / Google / Facebook) → Message to verify dims & price → Inspect/test in General Luna → Buy and carry (or ship domestically).
- Rental-to-Ownership Flywheel: Shops offering daily rentals with wave-condition swaps turn hesitant buyers into owners by crediting rental fees toward a purchase or liquidating well-maintained fleet boards.
- Buy-and-Carry Flight Rules at Sayak Airport (IAO):
  - Cebu Pacific / Cebgo (ATR-72 turboprop): Enforces a strict 6'0" (1.83 m) max length, 20 kg weight limit, app-only add-on booking, and a hard cap of 2 surfboards per flight. Mid-lengths and longboards cannot fly out on Cebu Pacific.
  - Philippine Airlines / PAL Express (Dash 8 Q400): Accepts oversized sports baggage without Cebu Pacific's 6-foot hard cap or 2-board flight bottleneck.
- Domestic Inland Shipping (Philippines Only): Established shops (e.g., KS Boardriders, Aframe) ship nationwide via AP Cargo (Air Express or RoRo), 2GO Forwarding (sea/land freight), and LBC (3–10 days transit).

## 5. Channel Strategy & WhatsApp Qualification Funnel

Channel Split by Market

- WhatsApp (Foreign Travelers): Essential for WhatsApp-first markets (99% adult usage in Israel; ~91% in Spain; dominant across Europe/Australia). Used for pre-arrival reservation and on-island concierge sales—not overseas shipping.
- Facebook Messenger & Viber (Domestic Filipinos): Filipino buyers default to Messenger (and Viber in Metro Manila) due to mobile data promos and local Facebook Buy-and-Sell habits. Keep Messenger active for domestic inquiries.

5-Step WhatsApp Conversion Funnel

1. High-Transparency Listing: Instagram, Facebook, and Google Business listings show actual board photos, exact dimensions/liters, condition, price, and a "WhatsApp to Reserve" link—plus an explicit note: "Pickup in Siargao or Philippine-wide shipping only."
2. Instant Qualification Auto-Reply: Asks 5 quick questions:
   - Arrival & departure dates
   - Surfing skill level & waves you plan to surf
   - Height & weight
   - Preferred board type / dimensions
   - Pickup in General Luna or PH domestic shipping?
3. Curated Rack Match (Within Hours): Staff reply with 2–3 matching boards on the rack (live phone photos/video, dimensions, fin system, and bundle price with fins/leash/wax).
4. Low-Friction Reservation: Buyer holds the board with a small deposit or books an in-shop viewing/test session.
5. Fulfillment: In-person inspection and payment in General Luna (with optional hotel delivery), or GCash/bank transfer + AP Cargo airway bill for domestic PH buyers.

## 6. Main Blockers & Practical Fixes

1. Unclear Live Inventory — Tourists won't message if they can't see exact dims, volume, condition, and prices. Fix: Maintain a simple live rack sheet/highlight on IG & Google with dims, liters, and PHP/USD prices.
2. International Shipping Misalignment — Foreigners may assume overseas shipping exists, wasting staff time in DMs. Fix: State "In-island pickup & Philippines shipping only" in bio, auto-replies, and FAQ.
3. The 6'0" Turboprop Bottleneck — Flyers on Cebu Pacific cannot take boards >6'0" home, so they rent instead of buy. Fix: Advise buyers on PAL vs. Cebu Pacific rules upfront, or offer a guaranteed end-of-trip buy-back (e.g., 50–60% credit/refund).
4. Trust & Payment Friction — Hesitation to pay deposits unseen; General Luna ATM outages; cash-only friction. Fix: Offer Wise/Revolut/card tap-to-pay alongside GCash/BPI; use refundable viewing holds.
5. Import Price Shock & Lead Times — Imported boards (₱48k–₱85.5k) cost 25–40% more than abroad; custom shapes take 2–4 weeks. Fix: Promote pre-trip WhatsApp custom orders 4+ weeks out, and highlight local/PH shapers (₱18k–₱38k).
6. Seasonal Cash-Flow & Inbox Split — Sept–Dec drives peak cash while Apr–Aug is slow; leads split across IG, Messenger, WhatsApp, and walk-ins. Fix: Centralize Messenger, IG, and WhatsApp into one shared inbox; use off-peak months for fleet repair and pre-season custom builds.

## 7. Leading Siargao Surf Shop Trends

- OK Surf Shop (Cloud 9): Publishes direct WhatsApp CTAs ("Reserve on WhatsApp"), sells new, used, and custom boards ($200–$600 USD), bundles fins/leash/wax, and rotates rental fleet boards into used inventory.
- KS Boardriders (Catangnan / Tourism Rd): Combines flagship retail (Firewire, Slater Designs, Lost, Kudo Surf) with a live Shopify inventory ("Pickup today – Siargao"), nationwide PH shipping, and a Philippine Shaper Directory.
- Fat Lips Surf Shop (Tourism Rd): Anchors on longevity with a 100+ board rental fleet, ding repair, hardware, and Cebu-shaped Aframe surfboards.
- Bravo Shop & Single Fin: Bravo integrates surfboard retail into a lifestyle/hospitality/skate hub; Single Fin routes urgent customer inquiries directly to WhatsApp or Viber.

Immediate Operational Next Step

Before configuring automation, audit where your last 30–50 surfboard inquiries actually arrived (Facebook Messenger, Instagram DMs, WhatsApp, phone, or walk-ins) and what your current inventory mix looks like (new imports vs. local/PH shapes vs. used boards). That determines whether WhatsApp becomes your primary intake funnel or runs alongside Messenger in a single unified inbox.

-----
# Site findings used in v1.5 (ALLOWED-FINDINGS)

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

-----
# Board demo status notes

# Board-demo file inventory and status notes (assembled 16 Nov 2026, mechanical)

- Live demo URL: https://ks-board-demo.web.app
- Firebase project/site: ks-board-demo (Spark, no billing). Production [host redacted] was not used.
- Chatwoot Cloud account 197369. Inboxes: Messenger 156878, Instagram 156880, Website 156872, Email 156949, WhatsApp 156950.
- ks-board-demo git HEAD at assembly: 5ebe242 (QC16), master clean and in sync with origin.
- Earlier Fable board audit (`/workspace/kudosurf/board-demo/audit/fable-audit-2026-11-16.md`) was run against a git-archive of a62d981 and said NOT READY to enable sending. Nine commits landed after that audit (0dd0806 through 5ebe242), including a fix for the reply-draft carry-over must-fix, queued-reply expiry, delivery status, previous-tickets context, and further QC. This pack includes the audit plus the later git log. Sending was kept OFF in the QC briefs through QC10; no later BRIEF-QC11+ files were in /workspace/kudosurf/board-demo/ (QC11–QC16 exist as git commits only).
- Widget test page: /workspace/kudosurf/widget-test/index.html — a local HTML page loading Chatwoot Cloud widget SDK (website token redacted in this pack).
- Proof screenshots exist under board-demo/proof/ (signed in/out, themed, live intake, reply UI). verify-rest.json: allowlisted users could read 4 tickets; unauth Firestore 403; public signup denied; page HTTP 200.
- README.md in ks-board-demo may be partly stale relative to later QC (it still lists some "blocked/pending" and "out of scope" items that later commits and briefs moved). Prefer git log + audit + later briefs over the README where they disagree.

-----
# ks-board-demo git log

07daefa 2026-11-15 23:32 Initial commit
183b6af 2026-11-15 23:38 Add ks-board-demo Firebase stub, deny-all rules, and deploy guard script.
0c7ff8e 2026-11-15 23:38 Add minimal password gate and empty board shell for ks-board-demo.
d1cff77 2026-11-15 23:38 Document ks-board-demo local run, deploy path, and blocked Firebase setup.
4b12633 2026-11-15 23:52 Restyle ks-board-demo board chrome from Greenhouse template tokens.
338c3a6 2026-11-15 23:54 Add KS ticket schema and Chatwoot ingest mapper with four-channel fixtures.
94a405c 2026-11-15 23:55 Add Spark-safe Chatwoot poller/proxy and document style reuse.
175ce6e 2026-11-15 23:59 Harden demo-deploy isolation checks and commit server lockfile.
9454a1c 2026-11-16 00:00 Flag login throttle X-Forwarded-For spoofing before real data.
2da7ca4 2026-11-16 00:14 Host Spark demo as static shell with Auth allowlist and Firestore rules.
976d248 2026-11-16 00:14 Write Chatwoot poller tickets to Firestore via Admin SDK off-box.
2f0401f 2026-11-16 00:14 Point demo-deploy at hosting and rules only; add rules tests and lockfile.
887e639 2026-11-16 00:21 Fill public Firebase web config for ks-board-demo.
1bf70b9 2026-11-16 00:30 Pin Firestore rules to verified password UIDs (read-only) and hard-pin the poller.
81cca3e 2026-11-16 04:38 Hard-pin seed-fixtures to ks-board-demo via pin-demo-project.
493e86c 2026-11-16 04:50 Enable live Chatwoot poller path: Channel::* fallback, env overrides, start script.
a751922 2026-11-16 04:53 Set live Chatwoot inbox ids for Instagram and Website.
94ca98e 2026-11-16 04:56 Map live Chatwoot email inbox 156949 in channel config.
cc31741 2026-11-16 04:59 Keep Chatwoot poller alive across intervals (drop timer.unref).
b4d59c9 2026-11-16 05:04 Map Chatwoot WhatsApp inbox 156950 for KS board demo poller.
c3b3478 2026-11-16 05:05 Theme KS board demo with official brand logo, colors, and LIVE/DEMO badges.
9de9d6c 2026-11-16 05:29 Fix QC5 poller safety: collision-proof ticket ids, in-flight/pid locks, and Chatwoot pin hardening.
020cb54 2026-11-16 05:43 Fix QC6 Chatwoot paging, 5xx backoff, and seed/live ticket isolation.
705822c 2026-11-16 06:24 fix(ks-board-demo): prefer Chatwoot payload over empty data.data
fff4a37 2026-11-16 06:32 fix(ks-board-demo): ignore Chatwoot activity messages in title, snippet, and thread
9910fba 2026-11-16 06:42 fix(ks-board-demo): use last_non_activity_message for list-payload snippets
72001af 2026-11-16 06:42 feat(ks-board-demo): ready-reply templates and Chatwoot Send outbox
f1c17b0 2026-11-16 06:53 Disable Chatwoot reply sending unless KS_REPLY_SEND=1
d482551 2026-11-16 06:58 Harden Chatwoot reply outbox: ticket-sourced ids, unknown outcomes, rate limits
ae467cc 2026-11-16 07:18 Fix QC8 reply outbox caps, Send blocking, trim rules, and poller send-off.
eb47d1f 2026-11-16 07:37 QC9: ticket-authoritative reply ids, newline-safe rules, capture poller send operator from caller.
6dd86da 2026-11-16 08:05 QC10: Unicode-space trim in reply rules; isolate poller env so send flags cannot enable.
307327b 2026-11-16 08:24 QC11: parse poller env without source/eval; VT/NEL trim; stale-sending clock.
a62d981 2026-11-16 08:42 QC12: strip CRLF and trim spaces at '=' in poller env; reject NEL in client reply trim.
0dd0806 2026-11-16 11:30 Fix board reply draft so it stays per ticket and does not carry into another card.
5fd9cbd 2026-11-16 11:32 Expire queued replies older than 10 minutes in the outbox claim step.
2a46466 2026-11-16 11:34 Skip unchanged poller ticket writes and stop full-collection reads per upsert.
599a407 2026-11-16 11:37 Record Chatwoot delivery status on sent replies and show failures on the card.
a3d942c 2026-11-16 11:39 Show a contact's previous tickets on the board card for context.
f88b228 2026-11-16 11:45 Find Chatwoot messages by listing the conversation, not GET-by-id.
3f5bc49 2026-11-16 12:11 QC14: expire-label, Firestore clock for queued age, drop double ticket read, page getMessage to cap.
f1db7b0 2026-11-16 12:27 QC15: treat unknown-stale delivery as terminal; cap --queued-max-age-ms at 10 minutes.
5ebe242 2026-11-16 12:42 QC16: bound library queued-age to 1..600000; reject unknown poller args and space form.

-----
# Board demo PLAN

# Kudo Surf test/demo board — BUILD PLAN

**Goal:** A demo owner board (ticket cards + biweekly scorecard) fed by Chatwoot Cloud, adapted from the Greenhouse venue board in `aninim/board` — never writing to production Firebase `[host redacted]`.

**Architecture:** Chatwoot is the inbox hub. One Cloud Function ingest maps conversation webhooks into Firestore ticket cards. A thin board UI (fork of the hosted Board tab) shows columns, assign/reply/outcome, and a scorecard view computed from those cards. Demo lives on its own Firebase project and hosting site.

**Stack:** Chatwoot Cloud (account `197369`, Startups target), Firebase Hosting + Functions + Firestore (demo project only), board patterns from `/workspace/consol-board` (`hosted/` Board tab, `cards/{id}`, Admin-SDK-only rules).

**Out of scope for this demo:** Bookings / letsbook.me, Greenhouse recruiting plugin, production deploy to `[host redacted]` / `[host redacted]-dashboard`, live Shopify widget on James’s site, paid Meta campaigns.

**Process:** QC review before every merge. No merge without QC. Demo-only deploys. This document is not a license to open PRs now.

---

## 1. Data shape first

### Reuse from Greenhouse / `aninim/board`

| Piece | Keep |
|---|---|
| Card doc at `cards/{id}` + optimistic `v` | Yes |
| `meta/board` (columns, next_id, updated) | Yes |
| Column flow (open → owned → waiting → done) | Yes, rename labels for shop |
| Thread / reply append on the card | Yes |
| Gate + session cookie pattern for hub UI | Yes (demo password) |
| Firestore rules: client deny-all; Admin SDK only | Yes |
| Bot token on `/api/*` for machine writers | Yes (ingest uses Admin SDK or bot token) |

### New for KS (do not assume venue fields are final)

Proposed ticket card fields (Firestore `cards/{id}`):

| Field | Purpose | Chatwoot source (typical) |
|---|---|---|
| `id` | Board id (`cN`) | Assigned by board on create |
| `cw_conversation_id` | Dedupe / upsert key | `conversation.id` |
| `cw_inbox_id` | Which inbox | `conversation.inbox_id` |
| `channel` | `email` \| `whatsapp` \| `messenger` \| `instagram` \| `website` | Inbox channel type / name map |
| `title` | Card headline | Contact name + short last message, or `conversation.meta` subject |
| `contact` | `{name, email?, phone?, ig_handle?}` | `contact` / `meta.sender` |
| `status` | Board column id | Mapped from open/pending/resolved + owner |
| `owner` | Staff assignee | `conversation.meta.assignee` or board assign |
| `created_at` / `updated_at` | Timestamps | conversation created/updated |
| `last_message` | Preview text + `at` + `direction` | Latest `message` |
| `thread[]` | Recent messages (capped) | Messages on conversation |
| `labels` | Chatwoot labels | `conversation.labels` |
| `outcome` | Pilot result | Staff set on board: `enquired` \| `lead_handed` \| `sale_bot_first` \| `waitlist` \| `missed_q` \| `closed_no_sale` \| `spam` \| null |
| `scorecard` | Flags for metrics | Derived + staff: `surfboard`, `after_hours`, `bot_touched`, `rental` \| `lesson` \| `gear`, `missed_question` |
| `origin` | `seed` \| `live` | Set by seed script vs ingest |
| `demo_tag` | Free string e.g. `walkthrough-A` | Optional filter |
| `links[]` | Tracked URLs if any | Manual / later bot |

### Suggested columns (demo)

`new` → `owned` → `waiting` → `follow_up` → `done`  
(Map to Greenhouse’s needs-you / on-it / waiting / later / done idea; drop bot trust/proof lanes for the demo.)

### Mapping rules (one place)

- Upsert by `cw_conversation_id`. Never create a second card for the same conversation.
- Channel from inbox id → static map in demo config (not four code paths).
- Inbound customer message → ensure card in `new` (or bump `last_message` if already owned).
- Chatwoot resolved → do **not** auto-`done` until staff set `outcome` (or map resolved → `done` with outcome `closed_no_sale` only if configured).
- Labels `lead-*` / `source-*` (from Chatwoot test notes) copy onto `labels[]`; surfboard interest may also set `scorecard.surfboard`.

---

## 2. Intake path (one shared path)

```
[Email | WhatsApp | Messenger | Instagram | (Website widget)]
        → Chatwoot Cloud inboxes (account 197369)
        → webhook (message_created, conversation_created/updated/status_changed)
        → HTTPS Cloud Function `ksIngest` on DEMO Firebase project
        → normalize → upsert Firestore card
        → Board UI reads via /api/board (same pattern as hosted board)
```

### Per channel (connect in Chatwoot; same ingest)

| Channel | How it enters Chatwoot | Notes for demo |
|---|---|---|
| **Email** | Email inbox (forwarding or OAuth) | Need a dedicated test address (open question) |
| **WhatsApp** | Meta test number via Cloud Quick setup / Embedded Signup | Test-number limits; not James’s shop number |
| **Messenger** | Facebook Page **[page redacted]** connected in Chatwoot | **Live Page — real DMs appear** (risk) |
| **Instagram** | `[handle redacted]` (Professional, linked to that Page) | Same Meta connect flow as Messenger |
| **Website** (optional) | Website inbox + widget on a throwaway HTML page | Cheap; proposal includes site chat; not a substitute for the four |

### Shared ingest responsibilities

1. Verify Chatwoot webhook signature / shared secret (secret in env only).
2. Resolve channel from inbox map.
3. Upsert card; append thread snippet; update `last_message`.
4. Ignore agent-only noise if needed (config: ingest contact messages + status changes).
5. Idempotent: webhook retries must not duplicate cards.

Outbound reply from the board back into Chatwoot is **nice-to-have for later**; demo can reply in Chatwoot UI and show the board reflecting webhook updates.

---

## 3. Demo isolation

### Concrete approach

| Item | Production (do not touch for writes) | Demo |
|---|---|---|
| Firebase project | `[host redacted]` | **New project** e.g. `ks-board-demo` (name TBD — open question) |
| Hosting site | `[host redacted]-dashboard` → live Greenhouse/personal hub | New site e.g. `ks-board-demo` |
| Firestore | Prod `cards/` etc. | Separate DB in demo project only |
| Functions | `dashboard` codebase on `[host redacted]` | Demo codebase or same source with `--project ks-board-demo` only |
| Deploy path | `scripts/deploy-guard.cjs` → live lineage vs `[host redacted]-dashboard` | **Separate** `scripts/demo-deploy.sh` that: (1) refuses `--project [host redacted]`, (2) does **not** run prod deploy-guard against the live board, (3) deploys only demo targets |

### deploy-guard

- Prod rule stays: real board deploys only through `scripts/deploy-guard.cjs` from an `aninim/board` checkout on master with live-lineage checks.
- Demo never calls that guard with prod live URL; never sets Firebase project to `[host redacted]`.
- Optional hard check in demo deploy script: exit 1 if `GCLOUD_PROJECT` / `--project` is `[host redacted]`.
- Later real KS production (if any) still goes through deploy-guard (or a future KS-specific guard) — not through the demo script.

### Repo placement (decision needed)

Prefer a **branch or worktree under `aninim/board`** with demo paths isolated (`hosted/demo/` or feature-flagged site), **or** a private fork `aninim/ks-board-demo`. Do not write into the read-only clone at `/workspace/consol-board`.

---

## 4. Seeded demo data vs live test messages

| Kind | `origin` | What | Use |
|---|---|---|---|
| Seed | `seed` | 8–12 fake tickets across channels, mixed outcomes, 1–2 after-hours, 1 missed question, 2 surfboard leads | Walkthrough before any live send |
| Live | `live` | Real Chatwoot → ingest during test | Prove four channels |

- Seed script writes only to demo Firestore; tags `demo_tag: walkthrough`.
- Board filter: All / Seed only / Live only.
- Scorecard default for demos: include both, with a toggle to **Live only** so seed numbers do not confuse a later pilot read.
- Do not seed with real customer PII from the [page redacted] Page.

---

## 5. Scorecard view (view on tickets, not a second system)

From the proposal (item 3 + “What we measure”), every 2 weeks:

**Surfboards**

- Enquiries by channel
- Leads passed to staff + reply latency (first staff reply − first inbound)
- Sales where buyer talked to bot first (`outcome = sale_bot_first`)
- Waitlist sign-ups

**Across shop**

- Bot-answered count (`scorecard.bot_touched` / labels)
- After-hours contacts
- Rentals / lessons / gear touched
- Missed questions (+ whether staff filled)

**UI:** one Scorecard tab/panel on the demo board. Aggregates query `cards` where `origin` filter applies; no separate metrics DB. Tracked links can add `links[]` hits later; for this demo, ticket fields + outcomes are enough.

---

## 6. Build chunks (PR-sized)

Work against `aninim/board` (branch) or a called-out fork — plan only; open nothing now.  
**QC reviews before every merge. No merge without QC. No production deploy.**

### PR1 — Demo Firebase + empty board shell  
**Branch (example):** `demo/ks-firebase-shell`  
**Does:** Create/configure demo Firebase project + hosting site; copy minimal gate + Board UI wired to demo project; deny-all Firestore rules; deploy script that refuses `[host redacted]`.  
**Verify:** Health/login on demo URL; `firebase deploy --project [host redacted]` from demo script fails closed; empty board loads.  
**QC:** Isolation checks + no secrets in repo.

### PR2 — KS ticket schema + API  
**Branch:** `demo/ks-ticket-schema`  
**Does:** Card fields above; columns; create/patch/assign/outcome endpoints; seed script.  
**Verify:** Unit tests for validate/upsert; seed script loads walkthrough set; UI shows seed cards with channel chips.  
**QC:** Schema diff vs prod board (no shared Firestore).

### PR3 — Chatwoot ingest (shared path)  
**Branch:** `demo/ks-chatwoot-ingest`  
**Does:** `ksIngest` webhook; inbox→channel map; upsert by `cw_conversation_id`; env-based secrets.  
**Verify:** Fixture payloads for email/WA/Messenger/IG → four cards; retry idempotent; website fixture optional.  
**QC:** No prod project ids; signature verification present.

### PR4 — Chatwoot channel connect (ops checklist, tiny code if needed)  
**Branch:** `demo/ks-channel-wiring` (or docs-only under kudosurf if preferred)  
**Does:** Connect four inboxes on account `197369` (Startups); map inbox ids into demo config; optional website test page.  
**Verify:** One manual message per channel appears as `origin:live` on demo board.  
**QC:** Confirm Startups (API/webhooks) active; document live-Page risk acceptance.

### PR5 — Scorecard view  
**Branch:** `demo/ks-scorecard`  
**Does:** Aggregate panel from ticket fields; seed/live toggle; 14-day window control.  
**Verify:** Seed data produces known counts; marking outcomes updates scorecard on refresh.  
**QC:** Metrics match proposal list; no second datastore.

### PR6 — Demo hardening + script  
**Branch:** `demo/ks-walkthrough`  
**Does:** Filters, outcome control polish, written demo script in-repo (link to §8), teardown notes (disconnect inboxes / wipe demo data).  
**Verify:** Full §8 walkthrough on demo project only.  
**QC:** Final isolation + secrets audit.

---

## 7. Open risks

| Risk | Why it matters | Mitigation |
|---|---|---|
| **Meta App Review** | Self-host needs own app + review; Cloud uses Chatwoot’s app | Stay on Chatwoot Cloud Startups+ for demo |
| **Live [page redacted] Page** | Real friend/customer DMs land in the test inbox and can create live cards | Filter by known testers; pause ingest; or use a throwaway Page if available |
| **WhatsApp test-number limits** | Rate / quality / template limits; not production shop number | Inbound-only test; few messages; no marketing templates |
| **Chatwoot Startups upgrade in flight** | Hacker has no WA/FB/IG and no API/webhooks for new Cloud users | Treat Startups as required; do not start PR3 live tests until paid plan confirmed |
| **Captain / AI** | Captain credits / trial limits; not required for board demo | Demo does not depend on Captain; optional later Agent Bot |
| **Email inbox setup** | Needs a real mailbox + forwarding/OAuth | Pick address before PR4 |
| **Secrets** | Tokens, bot keys, webhook secrets | Env files / secret manager only; never in PLAN, git, or screenshots |
| **PH WhatsApp coexistence** | Meta launch excluded PH historically | Demo uses Meta **test** number, not James’s shop coexistence |
| **Accidental prod deploy** | `[host redacted]` / deploy-guard confusion | Demo deploy refuses `[host redacted]`; no prod hosting target in demo config |

---

## 8. Short demo script

1. Open demo board (seed filter on). Show columns + 2–3 seed tickets + scorecard baseline.  
2. Flip filter to Live (or All).  
3. Send **one** test message on each: email, WhatsApp (test number), Messenger ([page redacted] — expect possible noise), Instagram (`[handle redacted]`).  
4. Refresh board: four `origin:live` cards with correct channel chips.  
5. Assign one card, add a short reply in Chatwoot (or board if wired), confirm `last_message` / thread update.  
6. Set outcomes on two cards (e.g. lead handed, waitlist).  
7. Open Scorecard: channel mix, reply time on the assigned card, outcome counts.  
8. Optional: one website widget message if connected.  
9. Stop. Do not leave ingest unattended on the live Page without a filter.

---

## 9. Chatwoot / Meta checklist (no secrets)

- Account: `197369` — https://app.chatwoot.com/app/accounts/197369/dashboard  
- Plan target: Startups ($19/agent/mo); confirm upgrade before webhook work  
- Assets: Page [page redacted]; IG `[handle redacted]`; Meta WhatsApp test number; email inbox TBD  
- Login: Oren’s work email (password not stored here)  
- Labels: reuse `lead-*` / `source-*` from Chatwoot test notes when useful  

---

## Open questions for Oren

1. **Firebase demo project id / hosting site name** — confirm `ks-board-demo` (or another name) before PR1.  
2. **Fork vs branch** — private fork vs long-lived branch/worktree on `aninim/board` for demo work?  
3. **Live [page redacted] Page** — acceptable for Messenger/IG test despite real DMs, or require a throwaway Page first?  
4. **Email address** for the Chatwoot email inbox in this test?  
5. **Reply path** — board → Chatwoot send in scope for this demo, or Chatwoot-only replies OK?  
6. **Website widget** — include the cheap test page in PR4, or defer?  
7. **Startups payment** — confirmed active (API + WhatsApp/FB/IG unlocked) before scheduling live channel tests?

-----
# ks-board-demo README (may be partly stale; see git log and audit)

# ks-board-demo

Kudo Surf **demo** owner board. Lives under `aninim/Projects` so production `aninim/board` and production Firebase stay untouched.

| Item | Value |
|---|---|
| Firebase project | `ks-board-demo` (Spark / **no billing** — do not upgrade to Blaze) |
| Hosting site | `ks-board-demo` → https://ks-board-demo.web.app |
| Chatwoot account | `197369` |
| Inbox ids | Messenger `156878`, Instagram `156880`, Website `156872`, Email `156949`, WhatsApp `156950` |
| Replies | Chatwoot UI only |
| Website widget | Live inbox `156872` (Site chat tile enabled) |

## Architecture (Spark-safe)

| Layer | What |
|---|---|
| **Hosting** | Static board shell under `public/` (SPA rewrite → `index.html`). **No Cloud Functions. No Secret Manager.** |
| **Auth** | Firebase Auth email/password (or email-link). Allowlist enforced in **Firestore rules** + client UX. |
| **Data** | Tickets only in Firestore (`tickets` collection). Same ticket shape as `server/lib/ticket-schema.js`. |
| **Poller** | Off-Firebase (box / local). `CHATWOOT_API_TOKEN` from env; Admin SDK writes via a service-account key **outside git**. |

Allowlisted emails (rules + shell):

- `[email redacted]`
- `[email redacted]`

The static shell **may be public**. It must never contain ticket data, Chatwoot tokens, gate passwords, or service-account keys. The Firebase *web* config (`apiKey`, `projectId`, `authDomain`, `appId`) is OK in the client once filled in — it is not a secret.

## Brand (from live KS Boardriders CSS)

Official shop: https://www.ksboardriders.com (same store as https://www.kudosurf.com).

- **Logo (header asset they use):** black `https://www.ksboardriders.com/cdn/shop/files/ksb_logo_black.png` → saved as `public/img/kudo-surf-logo.png`; white variant `…/ksb_logo_white_a1bf31fb-49e1-456f-a513-86b91c3f0b64.png` → `public/img/kudo-surf-logo-white.png`
- **Fonts (from their CSS):** Archivo (headings), Montserrat (body / logo / nav)
- **Colors (from their CSS vars):** ink/logo `#202223`, surfaces `#ffffff` / `#f6f6f6`, accent `#f13e3e`, leaf `#60a57e`, ok `#108043`, new-badge yellow `#ffe802`
- **Channel chips:** Messenger `#0084ff`, Instagram `#e1306c`, WhatsApp `#25d366`, Email `#5b6b7c`, Site chat (CSS `--ch-website`)
- **Card origin badges:** `origin: live` → LIVE; `origin: seed` / `demo_tag` → DEMO

Layout still follows the earlier board template (intake tiles, stage tabs, columns, chips) but tokens/type/logo are KS brand — not Greenhouse.

### KS chip set

| Kind | Values |
|---|---|
| **Channels** | Email (`--ch-email`), WhatsApp (`--ch-whatsapp`), Messenger (`--ch-messenger`), Instagram (`--ch-instagram`), Site chat (`--ch-website`) |
| **Topics** | Surfboard / Rental / Lesson / Gear / Other |
| **Status** | New / Qualifying / Warm lead / Handed to staff / Closed won / Closed lost |
| **Owners** | Unassigned / Alex (demo) / Sam (demo) / Jordan (demo) — never Greenhouse role names |

## Local run

### Hosted-path preview (static + Auth)

Serve `public/` — public web config is filled in and Auth users/provider are set up on the demo project (deploy still waits for QC; poller key stays outside git). Prefer Firebase Hosting emulator or any static file server.

### Local password-gate preview (optional, not deployed)

```bash
cd ks-board-demo/server
DEMO_GATE_PASSWORD='local-only-password' npm run dev
```

Open `http://127.0.0.1:8099/login`. Board loads from in-memory `GET /api/board`.

**Login throttle caveat:** failed-login throttling keys on the first `X-Forwarded-For` hop (spoofable). Acceptable for this empty demo; **do not rely on it once the board holds real messages** — tighten before production-like data.

### Off-box Chatwoot → Firestore poller

```bash
# From ks-board-demo/ (preferred helper; single instance + 0600 lock/log)
./scripts/run-poller-live.sh
```

Reply sending stays **OFF** by default. The helper captures `KS_REPLY_SEND_OPERATOR` from the caller env **before** loading the Chatwoot env file, then sources that file in a subshell that only exports Chatwoot/Firebase poller vars (so `KS_REPLY_SEND*` lines in the file never enter the process). Enable only with an explicit operator flag: `./scripts/run-poller-live.sh --enable-send` or `KS_REPLY_SEND_OPERATOR=1 ./scripts/run-poller-live.sh`.

```bash
# Manual start (see .env.example for names only)
export CHATWOOT_API_TOKEN='…'
export GOOGLE_APPLICATION_CREDENTIALS="$PWD/secrets/ks-board-demo-sa.json"
npm run poller
```

If `CHATWOOT_API_TOKEN` is unset, the poller **fails closed**. Never put the token or the service-account JSON in git or the static bundle.

### Seed synthetic fixtures only (do not run against live/prod)

```bash
export GOOGLE_APPLICATION_CREDENTIALS="$PWD/secrets/ks-board-demo-sa.json"
export FIREBASE_PROJECT=ks-board-demo
export KS_BOARD_SEED_CONFIRM=1
npm run seed:fixtures
```

Uses `server/fixtures/chatwoot/*.json` only — not live Chatwoot, not prod data.

```bash
cd ks-board-demo && npm ci && npm test && npm run test:rules
```

## Spark-safe intake (why no hosted webhook)

A public HTTPS Cloud Function webhook on Firebase **requires Blaze**. This demo stays on **Spark** (`billingEnabled: false`). Do **not** enable billing, upgrade to Blaze, or deploy a Function webhook until QC says so.

**Spark path (implemented):**

1. Pure ingest library: `server/lib/chatwoot-ingest.js` (normalize → upsert by `cw_conversation_id`)
2. Tests on synthetic fixtures for email / WhatsApp / Messenger / Instagram (`server/fixtures/chatwoot/`)
3. Off-box poller + Admin SDK Firestore store (`server/scripts/poller.js`, `server/lib/firestore-board-store.js`)
4. Static Hosting shell with Firebase Auth allowlist + Firestore rules (no Functions rewrite)

Inbox → channel map: `server/lib/chatwoot-config.js` — website `156872`, messenger `156878`, instagram `156880`, email `156949`, whatsapp `156950`.

`server/index.js` (2nd-gen `demogate` + Secret Manager) is **retired from the hosted path**. Hosting deploys static files only.

## Deploy later (after QC — do not deploy now)

Use only `scripts/demo-deploy.sh`. It refuses production project `[host redacted]` / any `[host redacted]*` site or project id (case-insensitive), scans `.firebaserc` aliases/targets, does not call prod deploy-guard, and defaults to dry-run. Deploys **`hosting:demo,firestore:rules` only** (no `functions`).

```bash
./scripts/demo-deploy.sh                          # dry-run
# DEMO_DEPLOY_DRY_RUN=0 ./scripts/demo-deploy.sh  # only after QC
```

Env / secret **names** only (values never in git):

- `CHATWOOT_API_TOKEN` (off-box poller — never in the browser)
- `GOOGLE_APPLICATION_CREDENTIALS` (path to ignored service-account JSON under `secrets/` or elsewhere)
- `DEMO_GATE_PASSWORD` / `BOARD_BOT_TOKEN` (local gate preview only; not used by hosted Spark shell)

## Console / setup steps (document only — do not skip QC)

1. **Enable Auth provider** on project `ks-board-demo`: Email/Password and/or Email link (passwordless) in Firebase console → Authentication → Sign-in method.
2. **Create allowlisted users**: `[email redacted]` and `[email redacted]` (Authentication → Users). Set passwords out-of-band; do not commit them.
3. **Web app config** — public SDK values are in `public/js/firebase-config.js` (not a service-account private key).
4. **Service account for the poller**: Project settings → Service accounts → Generate new private key. Store **outside git** (e.g. `ks-board-demo/secrets/ks-board-demo-sa.json`, already gitignored). Set `GOOGLE_APPLICATION_CREDENTIALS` to that path.
5. **Deploy still waits for QC** — keep `DEMO_DEPLOY_DRY_RUN=1` until approved, then `DEMO_DEPLOY_DRY_RUN=0 ./scripts/demo-deploy.sh`.

## Blocked / pending

1. **Chatwoot API token** — not created yet; set `CHATWOOT_API_TOKEN` in env when ready
2. **Hosted webhook / Blaze** — blocked on Spark; no Function deploy for ingest
3. **Poller service account** — keep SA JSON outside git; see step 4 above
4. Scorecard view + live channel connect — out of scope for this chunk

## Out of scope (later)

Scorecard UI, live Meta/email inbox connect checklist, board → Chatwoot send, website widget, production `[host redacted]`.

-----
# Board demo Fable audit 16 Nov 2026 (against a62d981; later commits exist)

> **Run notes (added by the executor, not by the model).** Model: `claude-fable-5-2` via Claude Code CLI 2.1.307 (`claude -p --model claude-fable-5-2 --safe-mode --tools Read,Grep,Glob --permission-mode dontAsk`). This is a one-time exception to R5 that Oren approved in chat at 11:06 and 11:07 Manila time on 16 Nov 2026; rules.py still returns block for R5 and R16. The run was read-only, on a `git archive a62d981` copy in /tmp/ks-audit (gitignored secrets excluded; `secrets/` held only `.gitkeep`), inside bwrap with /workspace, /home/box/sand-data and ~/.ssh hidden. 58 turns, about $0.96.
> Evidence gathered before the run:
> - `npm test`: server 94/94 and root 36/36 pass. The rules suite was rerun afterwards with a portable JRE: **18/18 pass**. This supersedes the report's line that the "emulator did not run".
> - gitleaks 8.21.2: one hit, the gcp-api-key rule on `public/js/firebase-config.js:7` (commit 887e6399). That is the Firebase web apiKey, which is public by design; its API restrictions were not checked.
> - Signed-out curl: all 9 deployed public files match the repo byte for byte. Security headers are present; there is no CSP.
> - Must-fix 1 was spot-checked by hand at `public/js/board.js:470-474` and confirmed: `prevSelected` is read after the click handler has already set `selectedId`, so the old card's draft is always carried over.

# KS board demo — full-build audit (Fable) — 2026-11-16

## Executive verdict

**NOT READY** to enable sending for real customers.

The send pipeline itself is sound: the conversation comes from the ticket, the claim is transactional, there is no resend path, and the kill switch, pins and rules shape all hold. I found no XSS, no secret leak and no route to any `[host redacted]*` project. The blockers sit around that core. The live UI carries one customer's draft into another customer's card. Replies queued while sending is OFF are flushed, however old, the moment it is turned ON. Per PLAN.md the Messenger and Instagram inboxes are the live [page redacted] Page and IG, so a "— Kudo Surf team" message would go to real non-KS contacts. The poller's Firestore usage will exhaust Spark quota at very small volumes. Operations are also thin: `unknown` has no resolution path, the stop procedure is not reliable, and there is no global send cap.

## Summary counts (must-fix / should-fix / nice)

**4 / 10 / 10**

## Must-fix

1. **Reply draft carries over from one card to another (wrong-customer content)**
   - **Where:** `public/js/board.js:389-392`, `public/js/board.js:471-474`, `public/js/board.js:494-497`
   - **What happens:** The click handler sets `selectedId` before calling `paintBoard`. Inside, `prevSelected = selectedId` is read after that change, so `selectedId === prevSelected` is always true. `keepText` is therefore the previous card's textarea value, and it overwrites the new card's suggested reply.
   - **Impact:** Opening card A and then clicking card B shows A's text ("Hi Dana, …", or A's hand-edited draft) in B's box, and Send posts it to B's conversation. The templates look alike, so this is easy to miss. It is live (deployed JS matches the repo) and has no test.
   - **Fix:** Keep the draft only when the rendered detail's `data-ticket-id` (already emitted at `board.js:281`) equals the new `selectedId`. Better, keep a per-ticket draft map. Add a DOM test for A→B switching.

2. **Stale queued replies are sent when sending is enabled or the poller restarts**
   - **Where:** `server/lib/reply-outbox.js:134-175`, `server/lib/reply-outbox.js:442-455`, `public/js/app.js:153-161`, `firestore.rules:69`
   - **What happens:** With sending OFF, the UI and rules still accept Send; the doc sits at `queued` ("Reply queued…"). `processQueuedReplies` and `claimQueuedReply` check only status and ticket, never `createdAt`.
   - **Impact:** The first tick after `--enable-send`, or after any poller outage, sends every queued reply regardless of age, up to 10 per tick with no ordering. Anything clicked during the demo period goes out.
   - **Fix:** In the claim transaction, reject (`failed_rejected`, "expired") when `createdAt` is older than about 10 minutes. Before first enable, audit and purge `replies` where `status == 'queued'`. Ideally show a "sending is off" state on the board.

3. **Messenger/Instagram send as the live [page redacted] Page to real non-KS contacts; no recipient filter**
   - **Where:** `PLAN.md:85-86`, `PLAN.md:210`, `PLAN.md:231`, `server/lib/reply-outbox.js:18-20`, `server/lib/chatwoot-poller.js:90`
   - **What happens:** PLAN says Messenger is the live Page "[page redacted]" and Instagram is `[handle redacted]`, where "real friend/customer DMs" land. Its mitigation ("filter by known testers") does not exist in code. The poller ingests every open conversation, and all five inboxes are sendable.
   - **Impact:** A Kudo Surf–signed message would go out under the [page redacted] identity to people who never contacted Kudo Surf. Their DMs are also copied into Firestore, readable by both allowlisted accounts.
   - **Uncertainty:** I could not confirm which Page or IG account is connected today; this rests on PLAN.md.
   - **Fix:** Confirm channel ownership before enabling. Until the channels are KS-owned, restrict `LIVE_INBOX_IDS` for sending to website and email, or add a tester contact allowlist. PLAN also says WhatsApp is a Meta test number, which is not a customer channel.

4. **Poller Firestore usage will exhaust the Spark daily quota**
   - **Where:** `server/lib/firestore-board-store.js:84-97`, `server/lib/firestore-board-store.js:133-152`, `server/lib/chatwoot-ingest.js:300`, `server/lib/chatwoot-poller.js:104-109`
   - **What happens:** For each open conversation on each tick, `upsertFromChatwoot` reads the whole `tickets` collection, does one more `get`, and writes unconditionally because `updated_at` is always "now". Tickets are never pruned.
   - **Numbers:** With N open conversations and M tickets at a 30 s interval (2,880 ticks/day), that is N×(M+1) reads and N writes per tick. N=M=4 gives about 57.6k reads/day against the 50k limit. N=7 gives about 20.2k writes/day against the 20k limit. Each write also bills a listener read per signed-in board.
   - **Impact:** Once quota is exhausted, the board errors and poller writes fail. A send whose `sent` write fails ends up `unknown`, which blocks the ticket (safe, but messy).
   - **Fix:** Read the single doc by its deterministic id (`cw-<inbox>-<conv>`). Skip the write when nothing changed. Stop stamping `updated_at` with wall-clock time. Consider a longer interval.

## Should-fix

1. **`unknown` is a permanent, client-unresolvable block, and definite non-sends are classed as unknown**
   - **Where:** `server/lib/reply-outbox.js:87-94`, `server/lib/reply-outbox.js:413-426`, `server/lib/chatwoot-client.js:213-217`, `firestore.rules:70`, `public/js/board.js:245-249`
   - **Impact:** Any error without an HTTP status becomes `unknown`. That includes DNS or connection-refused failures and the pre-POST `CHATWOOT_BAD_CONTENT` check. The ticket's Send is then disabled forever, and every later reply is `failed_rejected`. No script, runbook or UI clears it.
   - **Fix:** Classify pre-POST and connect-phase errors as `failed`. Add an admin "resolve unknown" script (→ `sent_confirmed` / `failed_confirmed`) and document it.

2. **Kill switch is hard to operate**
   - **Where:** `scripts/run-poller-live.sh:210-214`, `server/lib/reply-outbox.js:65-72`, `README.md:78-82`
   - **Impact:**
     - The lock stores the pid of `npm run poller`, a wrapper two levels above node. Killing it may leave node running and still sending while the lock looks stale. I could not test npm's signal forwarding.
     - There is no stop script.
     - Nothing is logged when sending is ON (only the OFF line exists), and the start output does not print `send=on`.
     - The README's manual `npm run poller` path bypasses the lock and the operator gate; a bare `KS_REPLY_SEND=1` enables sending.
     - Turning OFF needs shell access to the box.
   - **Fix:** `exec node server/scripts/poller.js` so the lock holds the real pid. Add `stop-poller.sh`. Log a loud "REPLY SENDING ENABLED" line. Add a second switch read each tick (for example an Admin-only Firestore doc) so sending can be halted remotely.

3. **No global send cap; rules allow unlimited creates**
   - **Where:** `firestore.rules:69`, `server/lib/reply-outbox.js:29`, `server/lib/reply-outbox.js:449`
   - **Impact:** A compromised or careless allowlisted account can send arbitrary 1000-character text to every live conversation once per 5 minutes, about 20 messages a minute overall. It can also flood `replies` with creates; each extra costs quota and triggers per-ticket full scans in `findBlockingSibling`.
   - **Fix:** Add daily and hourly global caps and a per-`createdBy` cap in the outbox. Consider a deterministic reply id per ticket in the rules to bound creates.

4. **"Sent to Chatwoot." means accepted, not delivered; no 24h-window awareness**
   - **Where:** `server/lib/reply-outbox.js:383-395`, `public/js/board.js:213-237`, `public/js/board.js:250-252`
   - **Impact:** To my knowledge Chatwoot accepts the API message and reports channel delivery failures asynchronously on the message. That covers Messenger/IG outside the 24h window and WhatsApp needing a template. I could not verify this here. The board would show "Sent" for an undelivered message. The thread also shows no timestamps, although `at` is stored, so the operator cannot judge message age.
   - **Fix:** Show message times. Warn or block when the last incoming message is older than 24h on Messenger, IG or WhatsApp. Poll message status back, or say "check Chatwoot for delivery".

5. **Greeting inserts the customer-controlled contact name unfiltered**
   - **Where:** `public/js/reply-templates.js:5-18`, `server/lib/reply-templates.js:7-20`
   - **Impact:** The first token of `contact.name` goes into "Hi X,". A phone number, email address or URL used as a name produces "Hi +63,", "Hi jane@x.com," or "Hi http://…,". That breaks the "no digits" intent. The static template bodies themselves contain no digits, prices or times (verified).
   - **Fix:** Use the name only if it matches a letters-only pattern of bounded length; otherwise "Hi,". Add a test.

6. **One bad conversation aborts the whole tick; a 401 leaves a silent zombie**
   - **Where:** `server/lib/chatwoot-poller.js:104-117`, `server/lib/chatwoot-poller.js:176-184`
   - **Impact:** Any ingest error other than `INGEST_UNKNOWN_INBOX` is rethrown, so ingest and the outbox are skipped on every tick. On a 401 the interval is cleared but the process does not exit. Whether it lingers holding the lock is uncertain. The board has no "last poll" indicator, so a dead poller looks like a quiet day and feeds must-fix 2.
   - **Fix:** Catch and log per conversation. `process.exit(1)` on fatal auth errors. Write a heartbeat doc and show staleness on the board.

7. **Send UI swallows errors and loses focus every poll**
   - **Where:** `public/js/board.js:412-418`, `public/js/app.js:98-100`, `public/js/board.js:481`
   - **Impact:** A rejected `sendHandler` (rules deny, offline) is not caught, so the operator sees nothing. Replies-listener errors are silently ignored, which removes client-side blocking and status display; the server caps still hold. Each tickets snapshot rebuilds `innerHTML`, roughly every 30 s given must-fix 4, so the textarea loses focus and caret while typing.
   - **Fix:** Catch and show the error. Surface listener failures. Avoid a full repaint when the detail pane is open.

8. **Resolved conversations stay as sendable LIVE tickets; threads are partial**
   - **Where:** `server/lib/chatwoot-poller.js:27-29`, `server/lib/chatwoot-poller.js:90`, `server/lib/chatwoot-ingest.js:23-43`
   - **Impact:** Only `status: open` is polled and tickets are never closed or removed. Send stays enabled on long-resolved conversations, and a send would presumably reopen them. Pending and snoozed conversations never appear. The list payload carries only the latest message, so several messages within one interval are partly missed and the operator replies on incomplete context.
   - **Fix:** Mark tickets not seen in the open list as closed and block sending on them. Fetch conversation messages for changed conversations.

9. **README contradicts the build and has no send runbook**
   - **Where:** `README.md:11`, `README.md:75`, `README.md:80`, `README.md:141`, `README.md:148`
   - **Impact:** It says "Replies: Chatwoot UI only" and lists board→Chatwoot send as out of scope. It says the env file is sourced in a subshell (it is now parsed). The SA filename differs from the script default at `scripts/run-poller-live.sh:26`. It says the token is "not created yet". There is no procedure for enabling, disabling, verifying or cleaning up `unknown`.
   - **Fix:** Rewrite the README, including an enable/disable/incident runbook.

10. **Public sign-in page lists both valid login emails; account hardening unverified**
    - **Where:** `public/index.html:42`
    - **Impact:** With sending ON, two passwords protect customer messaging. Publishing the usernames helps targeted guessing and phishing.
    - **Fix:** Remove the line. Confirm strong unique passwords, email-enumeration protection, and that sign-up is disabled or irrelevant (the uid allowlist already blocks data access for other accounts).

## Nice-to-have

1. **Rules catch-all read.** `firestore.rules:73-76` lets allowlisted users read any future collection. Prefer `allow read, write: if false` there. The rules could also require `conversationId`/`inboxId` to equal the ticket's fields; the server already overrides them.
2. **`.gitignore` secrets coverage.** `.gitignore:8-9,19-21` ignores specific files under `secrets/`, not the directory. A differently named env or key file there would be committable. Use `secrets/*` plus `!secrets/.gitkeep`. Also, a tracked `server/.gitignore` exists, contrary to the "only one .gitignore" note.
3. **Deploy script hardening.** `scripts/demo-deploy.sh:64-77,132` scans `.firebaserc` but not `firebase.json`. A future `"site": "[host redacted]-…"` entry would be caught only by `test/isolation.test.js:36-47`, which the deploy does not run. Scan `firebase.json` and run tests before a real deploy. Unknown arguments are silently dropped at `demo-deploy.sh:41-43`, which is safe but surprising.
4. **No Content-Security-Policy on Hosting.** `firebase.json:33-58` has none. The board renders by `innerHTML` and imports the SDK from gstatic, so a CSP would be cheap defence in depth.
5. **Lock and reclaim races.** `scripts/poller-lock.sh:10-22` is check-then-write. `server/lib/reply-outbox.js:281-302` reclaims non-transactionally and could overwrite a concurrent `sent` with `unknown`. Both matter only if two pollers run.
6. **Local clock for rate limit and stale reclaim.** `server/lib/reply-outbox.js:250-257,277-288` compare the box clock with server timestamps. A box clock running fast weakens the 5-minute cap.
7. **Fail-open origin default and a real inbox id in a fixture.** `server/lib/ticket-schema.js:126` maps any origin other than `seed` to `live`. `server/fixtures/chatwoot/messenger.json:7` uses the real inbox 156878. Seeds are protected only by `origin: seed`; default to non-live instead.
8. **Unbounded replies listener and log.** `public/js/app.js:80` reads the whole `replies` collection on every load. `poller.log` has no rotation, and the start script does not check that the poller survived startup (`scripts/run-poller-live.sh:210-219`).
9. **Length units.** `firestore.rules:50-51` and JS `.length` (`server/lib/chatwoot-client.js:213`) may count astral characters differently. That mismatch is uncertain. Combined with should-fix 1, it could turn a direct-SDK write into `unknown`.
10. **Small UI items.** Cards have `role="button"` but no keyboard handler (`public/js/board.js:197,388-393`). `foldRepliesByTicket` uses a plain object keyed by ticket id (`public/js/reply-blocking.js:19`); a `Map` would be cleaner.

## Readiness checklist for enabling sending

Already satisfied (verified in code):

- [x] **Conversation source.** Conversation and inbox come from the ticket inside the claim transaction; client-supplied ids are ignored (`reply-outbox.js:105-126,134-175`).
- [x] **No duplicate sends.** One POST per doc; `sending` never returns to `queued`; `unknown` is never resent (`reply-outbox.js:381-434,274-307`).
- [x] **Caps.** One blocking reply per ticket and a 5-minute per-conversation limit are enforced server-side (`reply-outbox.js:198-262,350-379`).
- [x] **Kill switch default.** Sending is OFF unless the caller sets `KS_REPLY_SEND_OPERATOR=1` or passes `--enable-send`. The env file cannot set it and is never sourced (`run-poller-live.sh:41-42,65-123,146-164`).
- [x] **Pins.** Chatwoot account and base URL are pinned in both the script and the client. The Firestore project is pinned by env and by the SA `project_id` (`chatwoot-client.js:22-39`, `pin-demo-project.js`, `run-poller-live.sh:45-50,126-141,173-176`).
- [x] **Rules.** Tickets are client read-only. Replies are create-only with the strict shape. Update and delete are denied (`firestore.rules:32-71`).
- [x] **XSS.** Every customer-controlled field in the deployed UI goes through `esc()`. No `href` or `src` is built from data. Errors use `textContent`.
- [x] **Secrets.** The token goes only into a request header and is never logged. Errors are scrubbed. Gitleaks found only the public Firebase web apiKey.
- [x] **Templates.** The static text has no digits, prices or times.

To do before enabling:

- [ ] Fix must-fix 1 and redeploy; verify A→B card switching by hand.
- [ ] Add the queued-reply expiry and purge existing `queued`/`sending` docs (must-fix 2).
- [ ] Decide channel scope and confirm who owns the Messenger, IG and WhatsApp assets; restrict sendable inboxes to match (must-fix 3).
- [ ] Fix the poller read/write pattern and confirm daily usage in the Firebase console (must-fix 4).
- [ ] Write the runbook: enable, confirm ON in the log, stop, and resolve `unknown`.
- [ ] Use a dedicated least-privilege Chatwoot agent for the token, limited to the needed inboxes. Chatwoot user tokens are not scopable, and the account pin is client-side only.
- [ ] Add a global send cap and message-age (24h) display.
- [ ] Sanitise the greeting name.
- [ ] Run the rules emulator suite on the final rules.
- [ ] Do a first live send to a tester on each enabled channel and confirm delivery in Chatwoot, not just "Sent".

## Test coverage and gaps

**What ran:** server 94/94 and root 36/36 pass (`_context/tests-run.log`). The rules suite did not run here because Java is missing; I only read its 18 cases.

**Well covered:**
- Outbox state machine, kill switch, forged conversation ids, caps and reclaim.
- Chatwoot pin and paging.
- Env parser injection cases.
- `[host redacted]` refusals in the deploy script and project pin.
- Ingest mapping.
- Rules shape and trim cases.

**Gaps:**
- **Board DOM.** No test for `paintBoard`, card switching (must-fix 1), escaping, or Send-handler errors. Only pure helpers are tested.
- **Queued-reply age.** No test for expiry or the backlog flush on enable.
- **Send error classes.** Network or pre-POST errors becoming `unknown` are untested, as is a 429 on POST.
- **Poller tick failures.** A poisoned conversation aborting the tick, the 401 stop path, and the Firestore read/write count per tick are all untested.
- **Start script.** Tested only in load-only mode. Real start, pid recording, stop, and a double start are not.
- **Templates.** Tests assert only `$N`, `HH:MM` and a few currency patterns, not "no digits". There is no hostile-name test and no browser-vs-server template equality test.
- **Rules.** Missing: list queries, the catch-all on other collections, client-supplied `createdAt`, wrong field types, the unverified or second user creating a reply, and the exact 1000-character boundary.
- **Deploy.** `firebase.json` contents are checked by a test but not by the script. The non-dry-run path is untested.

## What was not verified

- **Live Firebase state.** Deployed rules version, Auth providers, sign-up and enumeration settings, password strength, API-key restrictions, and the actual contents of `tickets` and `replies`, including how many `queued` docs exist now.
- **Chatwoot side.** Which Page, IG account and WhatsApp number are actually connected. The token's owner and role. Whether the API returns 200 for out-of-window messages and how failures surface. Rate limits. Whether a send reopens a resolved conversation.
- **Rules behaviour.** No emulator here: the RE2 trim regex and `size()` semantics were read, not executed.
- **Runtime behaviour.** npm signal forwarding to the node child, the poller's exit behaviour after a 401, and real quota consumption. The must-fix 4 figures are calculated from the code, not measured.
- **Box hygiene.** I read no `.env` or `secrets` file; file modes, log contents and whether a poller is running with or without send are unknown.
- **Dependencies.** Lockfiles, `firebase-admin` and gstatic SDK 11.6.0 were not audited for known vulnerabilities.
- **Local-only code.** `server/gate.js`, `server/index.js`, `server/dev.js` and `server/private/` were skimmed only; they are not deployed.
- **Firebase CLI behaviour.** The premise of nice-to-have 3 — that a `site` in `firebase.json` can target another project's site despite `--project` — is from memory, not tested.
-----
# Feature-related briefs: live intake, reply send, activity snippet, theme/WA deploy

# Urgent: poller reports total=0 while Chatwoot has 2 open conversations

You are the Cursor agent CLI (`agent -p --trust --model auto --force`). Stay on cursor auto. Do all investigation and coding yourself. If you cannot complete a step, STOP and report. Do not edit rules.py. Do not use Fable.

rules.py model check already allowed:
`{"verdict":"allow","rule_ids":[],"reasons":[],"warnings":[],"urgent":false}`
(`--bot builder --action model --model cursor-auto --runtime cursor`). You may rerun it.

Hard constraints:
- Repo: `/workspace/kudosurf/board-demo/aninim-projects`, folder `ks-board-demo/`. Current master: `020cb5424746e868bb1578e4c121bc4d18c322d7`.
- Master only: no branches, no PRs, no force-push.
- Project `ks-board-demo` ONLY. Never touch `[host redacted]*`. No billing. No hosting deploy unless a public/ UI change is required to show the cards (likely not).
- Never print secrets. Do not `cat` env/SA files. Do not `curl -v` with Authorization. If you GET Chatwoot inboxes/conversations, print only ids, inbox_id, channel, status, title/snippet, and meta keys/counts — never tokens or raw headers.
- Env: `/workspace/kudosurf/secrets/chatwoot-cloud.env`
- SA: `/workspace/kudosurf/board-demo/aninim-projects/ks-board-demo/secrets/ks-board-demo-poller-serviceAccount.json`
- Users env (signed-in verify only, never print): `/workspace/kudosurf/secrets/ks-board-demo-users.env`
- Before commit: `python3 /workspace/ops/rules/rules.py check --bot builder --action commit --repo aninim/Projects --via direct --file <msg-file>` and obey the verdict. Credential helper if needed: `git config --local credential.https://github.com.helper '!/usr/local/bin/gh auth git-credential'`. Push: `env -u GITHUB_TOKEN -u GH_TOKEN git push origin master` (never `--force`).
- Root `npm test` with `JAVA_HOME=/tmp/jdk17/jdk-17.0.13+11-jre` or `$HOME/.local/jre`. If tests fail, STOP, do not commit/restart.

## Symptom

Oren sent WhatsApp and email tests. A direct curl to
`GET https://app.chatwoot.com/api/v1/accounts/197369/conversations?status=open`
(header `api_access_token`) returns **all_count 2**:
- conv **1**, inbox **156950** (WhatsApp), content like "Hi, do you have a beginner surf lesson tomorrow..."
- conv **2**, inbox **156949** (email)

The poller log at `ks-board-demo/secrets/poller.log` had many `tick ok upserted=0 total=0` lines. A later peek also showed two recent `tick ok upserted=2 total=2` lines — do not assume victory. Root-cause the zeros, confirm whether Firestore actually has the live tickets, and fix any parse/filter bug so this cannot silently miss `data.payload` again.

Current poller if still up: node `2453807` / `sh` `2453806` / lock likely `2453754`. Log/lock under `ks-board-demo/secrets/` (0600).

## Investigate (must do)

Check, in order:
1. The `api()` helper in `server/lib/chatwoot-client.js`: base URL + path it builds (`baseUrl + /api/v1/accounts/{id} + pathname`). Double `/api`, missing `/api`, wrong account, query string issues (`URLSearchParams` with `status=open` & `page`).
2. Auth header name: must be `api_access_token` (not `Authorization: Bearer`).
3. **Response shape parsing** in `extractConversationPage` and the poller tick unwrap (`data.data || data.payload`). The real Cloud shape is **`data.meta` + `data.payload`**. A known footgun: if `data.data` is a non-array or an empty array, it can win over `data.payload` and yield `total=0` even when `meta.all_count` is 2. Fix extract to prefer an actual conversation array (`data.payload`, or `data.data.payload` when `data.data` is an object, or `data.data` when it is a non-empty array). Do not treat a non-array `data.data` as the list.
4. Any `assignee_type` / inbox / mine filter that would hide unassigned conversations (curl used only `status=open`). Default list query must be unfiltered except `status=open` unless there is a very good reason.
5. Ingest filtering (`conversationToPayload`, unknown-inbox skips, seed/live isolation). Skips would log `upserted=0 total=2`, not `total=0` — still check titles, channel map 156950/156949, and that live upserts don't fail.

You may do a read-only Chatwoot GET (same pin: account 197369, https://app.chatwoot.com) to inspect the real JSON shape (keys only + conversation id/inbox_id/status; no token).

## Fix + test

- Smallest diff that makes `listConversations` return both conversations from the real shape.
- **Regression test** that feeds the **real** response shape (`data.meta` + `data.payload`, including a nested `{ data: { meta, payload } }` variant if that is what Cloud returns) with two convos (ids 1/2, inboxes 156950/156949) and asserts the client/poller sees `total=2` and ingest would produce whatsapp + email live tickets (ids `cw-156950-1` / `cw-156949-2` or the project's actual `cw-<inboxId>-<convId>` scheme). Also assert that an empty/non-array `data.data` does not hide `payload`.
- Keep existing paging/all_count tests passing.

Commit and push if code changes. If you discover the zeros were only because messages arrived after those ticks, still harden parsing + add the regression test if the current extract is fragile; if it is already correct and tickets are already in Firestore as specified, say so clearly, skip a no-op commit, and go to verify/screenshot. If tickets are missing or wrong, fix and restart.

## After a code fix (or if tickets are missing)

Gracefully restart via `./scripts/run-poller-live.sh` (SIGTERM the existing poller tree only; do not kill unrelated node/firebase MCP). Single instance, lock+log 0600, second start refused. Wait at least one successful tick (not `total=0` if Chatwoot still has the 2 open convs).

## Confirm + screenshot

Firestore `ks-board-demo` only (SA, refuse other projects):
- Exactly 2 **live** tickets: `origin=live`, ids `cw-…`, channels **whatsapp** and **email**, sensible titles (lesson question / email subject or snippet — not `Channel::*`).
- Fixtures `c1`–`c4` untouched (`origin=seed`, conv ids `-51001`…`-51004`).
- Do not dump full message bodies.

Then verify https://ks-board-demo.web.app returns 200, sign in as `[email redacted]` (password from users env, never print), confirm both live cards show (LIVE badges, correct channels). Screenshot: `/workspace/kudosurf/board-demo/proof/live-intake.png` (no password in frame).

## Report

- Root cause (precise: which function/condition dropped the list)
- Commit SHA (or “no code change”)
- `npm test` total if you ran it
- The two live tickets (id, channel, origin, title)
- Fixture check
- Poller pid if restarted
- Screenshot path
- No secrets

-----
# Ready reply + Send on KS board cards (after leftover snippet verify)

You are the Cursor agent CLI (`agent -p --trust --model auto --force`). Stay on cursor auto. Do all work yourself. If you cannot complete a step, STOP and report. Do not edit rules.py. Do not use Fable.

rules.py model check already allowed:
`{"verdict":"allow","rule_ids":[],"reasons":[],"warnings":[],"urgent":false}`
(`--bot builder --action model --model cursor-auto --runtime cursor`). You may rerun it.

Hard constraints:
- Repo: `/workspace/kudosurf/board-demo/aninim-projects`, folder `ks-board-demo/`.
- **Do not start over.** Snippet-filter commit already landed: `fff4a37ea943f2b9fb47b07ebf993329eb40adae`. Build on it. Master only: no branches, no PRs, no force-push.
- Smallest diffs. Project `ks-board-demo` ONLY. Never touch `[host redacted]*`. No billing.
- **Do not deploy.** **Do not send any test reply** (do not POST a real Chatwoot outgoing message, do not enqueue a live outbox doc against the real conversations).
- Never print secrets. Do not `cat` env/SA files. Do not `curl -v` with Authorization.
- Env: `/workspace/kudosurf/secrets/chatwoot-cloud.env`
- SA: `/workspace/kudosurf/board-demo/aninim-projects/ks-board-demo/secrets/ks-board-demo-poller-serviceAccount.json`
- Users env (verify sign-in only if you refresh the screenshot): `/workspace/kudosurf/secrets/ks-board-demo-users.env`
- Before each commit: `python3 /workspace/ops/rules/rules.py check --bot builder --action commit --repo aninim/Projects --via direct --file <msg-file>` and obey the verdict. Credential helper if needed: `git config --local credential.https://github.com.helper '!/usr/local/bin/gh auth git-credential'`. Push: `env -u GITHUB_TOKEN -u GH_TOKEN git push origin master` (never `--force`).
- Root `npm test` with `JAVA_HOME=/tmp/jdk17/jdk-17.0.13+11-jre` or `$HOME/.local/jre`. If tests fail, STOP, do not commit.

Allowlisted Auth UIDs (already in firestore.rules):
- `AUfBJr1j6ETCdGDndoeRyaZ0LX82` ([email redacted])
- `G5dU5MCNlRZgO2BE0khLSgz7CE22` ([email redacted])

Current poller if up: worker `2478500` / parent `2478499`, lock pid `2478473`. Lock/log under `ks-board-demo/secrets/` (0600).

## Part A — leftover from the interrupted snippet task (do this first, small)

`fff4a37` already ignores activity messages for title/thread. After that commit, Firestore `cw-156949-2` has title `Board inquiry test 101` (good) but **snippet.text is still** `Assigned to Oren by Default Policy` (direction incoming). The fresh screenshot was not written (`proof/live-intake.png` is still 06:26).

- Find why snippet still picks the activity (maybe the list payload’s last_message has no `message_type: 2`, or a last_activity field is used). Inspect a read-only Chatwoot message list if needed (print only id, message_type, content_type, private, and a short content flag — not tokens). Tighten the filter if required, with a test for that live shape.
- Re-derive `cw-156949-2` via the poller (update of that live doc is OK). Do not touch fixtures `c1`–`c4` except leaving them intact.
- If a poller restart is needed for Part A, do it gracefully via `run-poller-live.sh` (single instance). You may defer a restart until after Part B if you will restart then anyway, but the snippet on `cw-156949-2` must be clean before the screenshot.
- Refresh `/workspace/kudosurf/board-demo/proof/live-intake.png` (signed in as [email redacted]; no password in frame; email LIVE card must not show the assignment activity).
- Commit Part A only if you changed code. If snippet can be fixed by a re-upsert with existing code, no extra commit is required.

## Part B — ready reply + Send (Oren t116, approved)

Design, smallest typable/HTML/CSS/vanilla JS diff, no new frameworks:

1. **Card detail** shows a textarea prefilled with a **suggested reply**.
   - Deterministic templates picked by keywords in the **latest customer message** (message_type 0): lessons/booking, rentals/boards, kids, session times/weather, and a generic fallback.
   - Friendly Kudo Surf tone, greet by first name when known.
   - **NO invented prices or times.** Placeholders like `[time]` only if needed; prefer a clarifying question.
   - Textarea is editable.

2. **Send button**
   - Enabled only for `origin=live` tickets.
   - Disabled with a tooltip on DEMO / `origin=seed` cards.
   - Click writes an outbox doc `replies/{autoId}` with exactly:
     `{ ticketId, conversationId, inboxId, text (1..1000 chars), createdBy: auth.uid, createdAt: serverTimestamp(), status: 'queued' }`
   - No extra keys from the client.

3. **firestore.rules**
   - Tickets stay client **read-only**.
   - `replies`: allow **create** only for the existing UID allowlist, with strict field/shape validation: `createdBy == request.auth.uid`, `status == 'queued'`, text length 1..1000, required ticketId/conversationId/inboxId types, `createdAt` is request time / timestamp, **no extra keys**.
   - No client update or delete on replies.
   - Unauthenticated / non-allowlisted / anonymous denied.
   - Add rules tests (emulator is already wired via `npm test` / `test:rules`).

4. **Poller** (Admin SDK, same pin to ks-board-demo + Chatwoot account 197369 / https://app.chatwoot.com)
   - Each tick, pick `status=='queued'` replies (after or as part of the conversation poll).
   - **Idempotent:** in a transaction, mark `sending` only if still `queued`, then POST. A reply must never be sent twice.
   - POST ` /api/v1/accounts/197369/conversations/{id}/messages` with `{ content, message_type: 'outgoing', private: false }` (use the pinned client; reuse `api()` if you can extend it).
   - On success: `status: 'sent'`, store `chatwootMessageId` (no tokens).
   - On failure: `status: 'failed'`, store error text **with no secrets**. Surface Chatwoot errors (including WhatsApp 24h-window failures) on the card.
   - Sent outgoing messages appear on the card thread as the **KS** side (message_type 1 / outgoing).

5. **Tests**
   - Template picking (each category + generic; no invented prices).
   - Rules: allowlisted create of a valid reply; reject extra keys, bad status, too-long text, wrong createdBy, unauthenticated, and client update/delete; tickets still not client-writable.
   - Send-once path: transaction marks sending, POST once; a second pass must not POST again. Failed POST marks failed and does not retry as a duplicate send in the same way as a successful one (define clearly). Mock Chatwoot; do not hit the live API in tests.

6. `npm test` must be green. Commit Part B to master (one focused commit is fine; two if you also needed a snippet follow-up).

7. **STOP before deploying.** Do not run `demo-deploy.sh`. Do not start a live send. You may restart the poller after the send-outbox code lands so the process is running the new code — that is OK, but it must not already have a queued reply to send. Confirm no `replies` docs were created in live Firestore.

## Report (for QC)

- CLI / model used
- Part A: whether snippet needed a further fix; new `cw-156949-2` title/snippet text; screenshot path
- Part B commit SHA(s)
- Single `npm test` total
- Short diff summary (files + behavior) for QC
- Confirmation: **not deployed**, **no test reply sent**
- Poller pid if restarted
- No secrets

-----
# Ignore Chatwoot activity/system messages in title, snippet, and thread

You are the Cursor agent CLI (`agent -p --trust --model auto --force`). Stay on cursor auto. Do all work yourself. If you cannot complete a step, STOP and report. Do not edit rules.py. Do not use Fable.

rules.py model check already allowed:
`{"verdict":"allow","rule_ids":[],"reasons":[],"warnings":[],"urgent":false}`
(`--bot builder --action model --model cursor-auto --runtime cursor`). You may rerun it.

Hard constraints:
- Repo: `/workspace/kudosurf/board-demo/aninim-projects`, folder `ks-board-demo/`. Start from master `705822c35ff87a35d154c6a7d6814c65d3d627b1`.
- Master only: no branches, no PRs, no force-push.
- Smallest diff. Add a test. Project `ks-board-demo` ONLY. Never touch `[host redacted]*`. No billing. No hosting deploy needed unless a public JS change is required (this should be ingest/poller only).
- Never print secrets. Do not `cat` env/SA files. Do not `curl -v` with Authorization.
- Env: `/workspace/kudosurf/secrets/chatwoot-cloud.env`
- SA: `/workspace/kudosurf/board-demo/aninim-projects/ks-board-demo/secrets/ks-board-demo-poller-serviceAccount.json`
- Users env (signed-in verify only, never print): `/workspace/kudosurf/secrets/ks-board-demo-users.env`
- Before commit: `python3 /workspace/ops/rules/rules.py check --bot builder --action commit --repo aninim/Projects --via direct --file <msg-file>` and obey the verdict. Credential helper if needed: `git config --local credential.https://github.com.helper '!/usr/local/bin/gh auth git-credential'`. Push: `env -u GITHUB_TOKEN -u GH_TOKEN git push origin master` (never `--force`).
- Root `npm test` with `JAVA_HOME=/tmp/jdk17/jdk-17.0.13+11-jre` or `$HOME/.local/jre`. If tests fail, STOP, do not commit/restart.

## Bug

Live email card `cw-156949-2` currently shows:
`Board inquiry test 101 — Assigned to Oren by Default Policy`

"Assigned to Oren by Default Policy" is a Chatwoot **activity** message (`message_type` **2**), not customer text. Activity, template, and system messages must be **ignored** when building:
- the snippet
- the title
- the stored message list / thread

Use the **latest incoming customer message** (`message_type` **0**). Outgoing agent messages are type 1; do not use those for the customer snippet/title either. If there is an email subject, a title may still include the subject, but must not append activity/system text.

Typical Chatwoot types: `0` incoming, `1` outgoing, `2` activity; also filter `content_type` / `message_type` values that mean template or system if present (`activity`, `template`, `system`, or `private` notes if those appear). Smallest correct filter: drop `message_type === 2` and any message flagged as activity/template/system; prefer the latest `message_type === 0` for snippet/title fallback.

Add a regression test: a conversation with a real incoming message plus a later `message_type: 2` activity ("Assigned to Oren by Default Policy") must title/snippet from the incoming text (and/or subject), and the thread must not include the activity message.

## After tests pass, commit and push

Then **gracefully restart** the poller via `./scripts/run-poller-live.sh` (single instance). Current worker if still up: `2465797` / parent `2465796`, lock pid `2465664`. SIGTERM that tree only; do not kill unrelated node/firebase MCP. Wait for exit, start the script, confirm one instance, lock+log 0600 under `ks-board-demo/secrets/`.

**Re-derive the existing ticket** `cw-156949-2`: an update of that live doc is OK (do not delete it; do not touch fixtures `c1`–`c4`). The poller tick should upsert from Chatwoot and rewrite title/snippet/thread without activity text. If one tick is not enough, wait for a successful tick or trigger a single in-process upsert using the same pin/SA — prefer the restarted poller. Confirm in Firestore (`ks-board-demo` only): `cw-156949-2` origin=live, channel=email, title/snippet without "Assigned to Oren by Default Policy", still a sensible customer title; `cw-156950-1` still live whatsapp; fixtures intact. Do not dump full bodies.

## Verify + screenshot

https://ks-board-demo.web.app 200, sign in as `[email redacted]` (never print the password). Confirm the email LIVE card text is clean. **Overwrite** `/workspace/kudosurf/board-demo/proof/live-intake.png` with a fresh signed-in board screenshot (no password in frame).

## Report

- Commit SHA
- `npm test` total
- New card text for `cw-156949-2` (title / snippet as shown)
- Poller pid
- Screenshot path
- No secrets

-----
# Map WhatsApp inbox, theme the board with real Kudo Surf brand, deploy

You are the Cursor agent CLI (`agent -p --trust --model auto --force`). Stay on cursor auto. Do all work yourself. If you cannot complete a step, STOP and report. Do not edit rules.py. Do not use Fable.

rules.py model check already allowed:
`{"verdict":"allow","rule_ids":[],"reasons":[],"warnings":[],"urgent":false}`
(`--bot builder --action model --model cursor-auto --runtime cursor`). You may rerun it.

Hard constraints:
- Repo: `/workspace/kudosurf/board-demo/aninim-projects`, folder `ks-board-demo/`. Start from current master (`cc317412dbdca4b81d4da5a9e82597a3ce9991e8` or later master only).
- Master only: no branches, no PRs, no force-push.
- Project/site `ks-board-demo` ONLY. Never touch `[host redacted]*`. No billing changes.
- Never print secrets (Chatwoot token, passwords, SA keys, ID tokens). Do not `cat` env/SA files. Do not `curl -v` with Authorization.
- Chatwoot env: `/workspace/kudosurf/secrets/chatwoot-cloud.env`
- User passwords (for live sign-in verify only, never print): `/workspace/kudosurf/secrets/ks-board-demo-users.env`
- Poller SA: `/workspace/kudosurf/board-demo/aninim-projects/ks-board-demo/secrets/ks-board-demo-poller-serviceAccount.json`
- Do not delete the 4 fixture tickets.
- Prefer two small master commits: (A) WhatsApp inbox map, (B) theme + logo + LIVE/DEMO badges. Run `python3 /workspace/ops/rules/rules.py check --bot builder --action commit --repo aninim/Projects --via direct --file <msg-file>` before each commit; obey the verdict. Credential helper if needed: `git config --local credential.https://github.com.helper '!/usr/local/bin/gh auth git-credential'`. Push with `env -u GITHUB_TOKEN -u GH_TOKEN git push origin master` (never `--force`).
- Tests: root `npm test` with `JAVA_HOME=/tmp/jdk17/jdk-17.0.13+11-jre` or `$HOME/.local/jre`. If tests fail, STOP and do not commit/deploy.

## 1. Map WhatsApp inbox and restart the poller

Inbox now exists: **'KS WhatsApp (test)', id 156950**, `Channel::Whatsapp`.

- Set `"156950": "whatsapp"` in `server/lib/chatwoot-config.js` (replace `__whatsapp_inbox_id__`). Keep existing: messenger `156878`, instagram `156880`, website `156872`, email `156949`, Channel::* fallback, fixture ids 9001–9003.
- Run `npm test`. If pass, commit (commit A) and push.
- Restart the poller **cleanly, one process only**. Current process (if still up) is pid `2407685` / `2407686` (`node scripts/poller.js`), log `/tmp/ks-board-demo-poller.log`. Stop that tree only (do not kill unrelated node/firebase MCP). Then start `./scripts/run-poller-live.sh` from `ks-board-demo/`. Confirm a single poller pid is alive. Do not wait two full cycles here if time is tight; confirm start line and that it is pinned to `ks-board-demo`. No secrets in the log excerpt.

## 2. Real Kudo Surf theme and logo

Oren (t109u): "spice up the board with KS theme and logo."

**Find the real brand first (do not invent a logo):**
- Search the web for Kudo Surf.
- Check existing research/assets first:
  - Sites already documented: `https://www.kudosurf.com` and `https://www.ksboardriders.com` (see `/workspace/kudosurf/doc-v1/CONTEXT.md`, `/workspace/kudosurf/doc-v1.7/v1.6-live.md`).
  - Saved site copy / fonts: `/workspace/kudosurf/site/` (home.html mentions Montserrat and Archivo from the ksboardriders CDN).
  - Existing logo files (reference only; still download a fresh official file and cite its public URL): `/workspace/kudosurf/site/img/ksb_logo_black.png`, `ksb_logo_white_a1bf31fb-49e1-456f-a513-86b91c3f0b64.png`, `/workspace/kudosurf/deck/logo_black.png`, `logo_white.png`.
- Open the live official site and extract brand colors and fonts from **their** CSS (not guessed). Download the real logo file (svg or png; prefer the header/logo asset they actually use). Save it under `ks-board-demo/public/` (e.g. `public/img/kudo-surf-logo.png` or `.svg`). Note the **source URL** in the ks-board-demo README (and a short comment near the img if useful). The downloaded file is what the board must use.
- If you truly cannot find a real official logo, use a clean "Kudo Surf" wordmark in their fonts/colors and say so clearly. Do not invent a mark or pull a random third-party logo.

**Restyle login gate + board** (tasteful, mobile-friendly, fast; no new frameworks; keep the current HTML/CSS/vanilla JS stack):
- Logo in the board header and on the login page.
- Brand colors on columns/cards (and the gate).
- Channel chips with clear icons and distinct colors for Messenger, Instagram, WhatsApp, Email (Site chat may stay deferred).
- A small **LIVE** vs **DEMO** badge per card from the ticket `origin` field: `live` → LIVE, `seed` (or fixture/demo_tag) → DEMO. Channel chips alone are not enough.
- Do not break Auth, Firestore read-only rules, or leak ticket data on the signed-out gate.
- Isolation tests: do not mention production project `[host redacted]` in new files except where existing allowlists already permit (README/tests). Brand use of the shop name is fine; do not point Firebase config at [host redacted].

Run `npm test` after the theme work. If pass, commit (commit B) and push.

## 3. Deploy and verify live

Deploy is authorized by Oren's earlier go plus this request. There is **no** `rules.py --action deploy`; do not invent one and do not edit rules.py. Use `demo-deploy.sh` guards. If shell/gcloud default project is `[host redacted]`, do not change the global gcloud config; run the script with env pinned to `ks-board-demo`.

From `ks-board-demo/`:

```
DEMO_DEPLOY_DRY_RUN=0 ./scripts/demo-deploy.sh
```

Must deploy only `hosting:demo` + `firestore:rules` to project `ks-board-demo`. If the script would touch another project, STOP.

Then verify:
- `https://ks-board-demo.web.app` returns HTTP 200.
- Sign in as `[email redacted]` (password from the users env file; never print it) via the page or Auth REST + browser. Cards must load. Prefer a screenshot that shows the new logo, theme, channel chips, and LIVE/DEMO badges if both origins are present (fixtures are DEMO; live tickets LIVE if any exist).
- Signed-out view shows no ticket data (login gate only).
- Save screenshots to:
  - `/workspace/kudosurf/board-demo/proof/themed-signed-in.png`
  - `/workspace/kudosurf/board-demo/proof/themed-signed-out.png`
  - a mobile-width signed-in shot, e.g. `/workspace/kudosurf/board-demo/proof/themed-signed-in-mobile.png`
  No password in any frame.

## Report

- CLI / model used
- WhatsApp map commit SHA and poller pid (single process)
- Theme commit SHA
- Logo source URL and the path saved under `public/`
- Brand colors and fonts actually used (from their CSS)
- Deploy result (project, site, URL, hosting+rules)
- HTTP 200, cards loaded for [email redacted], signed-out has no data
- Screenshot paths
- Any problem (e.g. no official logo found; no live tickets yet)
- No secrets

-----
# Widget test page (website token redacted)

<!doctype html><html><head><meta charset="utf-8"><title>Kudo Surf (demo widget test)</title></head>
<body><h1>Kudo Surf demo site</h1><p>Use the chat bubble at the bottom right.</p>
<script>
(function(d,t){var BASE_URL="https://app.chatwoot.com";var g=d.createElement(t),s=d.getElementsByTagName(t)[0];
g.src=BASE_URL+"/packs/js/sdk.js";g.defer=true;g.async=true;s.parentNode.insertBefore(g,s);
g.onload=function(){window.chatwootSDK.run({websiteToken:'[REDACTED]',baseUrl:BASE_URL})}})(document,"script");
</script></body></html>
