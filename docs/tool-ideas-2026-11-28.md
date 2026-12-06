# SMB niche tool ideas — 28 Nov 2026

*28 Nov 2026 (Asia/Manila). Drafted with Claude (Opus) from the SMB offer skill and canvases. Gemini (agy) sanity-checked it; three small wording and ranking fixes were applied.*

The core offer already exists: one bot and one shared Chatwoot inbox across site chat, WhatsApp, Instagram, Messenger and email, run as a no-fee 60-day pilot and then a flat monthly fee. This memo lists eleven narrower tools that are not yet planned. Some help Oren find and close clients. Others are set-up-once products he can install for clients on their own, or add to the core system. Each one is filtered for low running cost, client-owned accounts, a person approving anything outbound, and builds that can move to another vendor.

## Already planned (not in this list)

- Public digital-footprint audit (contact paths, booking tools, mobile speed, reviews, proof for each finding).
- Prospect scout with the gap score (review complaints, no WhatsApp, 2+ booking sites, slow mobile, 15–60 rooms, direct booking; skip Airbnb-only places).
- Direct vs Booking.com price-parity check.
- Deck and business-board skills in smb-pitch-kit.
- Free website-fix gift list.
- Pilot-to-rollout checklist in the skill.
- Core inbox and bot, including the W1–W10 design notes.

## (a) Sales-side tools

### 1. Owner-call kit (call notes → pilot bar draft)

- **What it does:** Holds a question script for each niche. After the call, it turns Oren's rough notes into a draft pilot bar: a one-line success definition, a data-source list with an owner for each source, an exception-capacity estimate, and open questions.
- **Pain / niche:** Every deal stalls on the same missing facts (which CRM, who answers at night, commission paid, which services still run). This covers all niches. It uses the Greenhouse and Kudo owner-question lists.
- **Effort:** S. A prompt, three niche question lists, and one markdown template.
- **Running cost:** A few thousand tokens per call. Nothing else.
- **Reuse:** Skill sections 5–6, the Greenhouse owner-question pattern, the Kudo pitch flow, and the "% reviewed × volume × minutes" sizing.
- **Risk:** Low. Do not record calls without consent. The canvas already flags call recording for a lawyer to review. Store notes in Oren's own files, not a third-party note app with unclear terms.

### 2. Five-minute demo bot from public pages

- **What it does:** Reads a prospect's public site pages, including FAQ, catalog, hours and policies, and builds a private demo chat. The demo answers only from those pages, shows the source page for each answer, and says "I'd hand this to staff" when the pages don't cover a question. It runs from a link that expires after the meeting.
- **Pain / niche:** The skill says "a short demo beats a long document." It works well for Kudo-type shops (strong catalog, weak answers) and for Israeli sites with a deep FAQ but no chat.
- **Effort:** M. A small page fetcher that respects robots.txt and sticks to a short page cap, a plain knowledge file, a simple web chat page, and an expiry setting.
- **Running cost:** Tokens per demo, small with a short page cap. Free static hosting or a small serverless function. It doesn't use Chatwoot, so no inbox seat is needed.
- **Reuse:** The same "answer only from their info, hand off when unsure" rules and knowledge-file format as the core bot. The audit's 6–10 test questions become the demo script.
- **Risk:** Read only a few public pages, follow robots.txt and site terms, and don't publish or index the demo. Label it clearly as a demo. Don't connect real customer channels. Delete the copied content if the prospect says no.

### 3. Pilot scorecard builder

- **What it does:** Every two weeks it pulls inbox numbers and drafts the scorecard and the day-45 flat-fee proposal. The numbers are conversations handled by the bot, hand-offs and their reasons, how long hand-offs waited, gaps when no reviewer was on, and missed questions added. The draft states its assumptions, gives small-sample counts and short stories, and says "not a quote."
- **Pain / niche:** A pilot only becomes a paid client if the owner sees net benefit. The skill requires tracking wait time and reviewer gaps, not only answers sent. This covers every pilot client.
- **Effort:** M. Read the Chatwoot reports API, or a CSV export as the portable fallback. Add a summary prompt and a fixed template.
- **Running cost:** Tokens for each report, small. The Chatwoot API needs a paid plan (Hacker no longer gets API or webhooks), but the pilot already needs a paid plan for WhatsApp and Instagram. The CSV route keeps it independent of any one vendor.
- **Reuse:** Skill section 6 (metrics, net benefit, ownership), the Kudo scorecard idea, and the Chatwoot cost notes.
- **Risk:** Keep customer names and messages out of the report. Use counts and anonymised quotes. The client owns the data, so the report goes only to the named client owner.

### 4. Compliant outreach drafter (Hebrew / English)

- **What it does:** Turns one audit's findings into a short first email to a public business address. Hebrew versions get "פרסומת" in the subject line and a clear opt-out line. It keeps a do-not-contact list, refuses to draft for anyone on it, and logs the date and the source of the address. Oren reviews and sends every email himself.
- **Pain / niche:** Israeli SMB outreach without breaking the consent rules. It also works for Australian and other leads with their own footer rules.
- **Effort:** S. A template, a prompt, a checklist step that blocks the draft if the "פרסומת" marker or opt-out is missing, and a sheet for the do-not-contact list.
- **Running cost:** Tokens per draft. A free Google Sheet.
- **Reuse:** Audit output, skill section 7 (consent or one-time business offer, public contacts only), and the website-fix gift as the reason to write.
- **Risk:** Israeli spam law (section 30A) and other countries' rules need a lawyer's check of the template. No bulk sending and no auto-send. Use public business addresses only, never personal ones. Act on opt-outs right away.

### 5. Leak calculator (one page, assumptions shown)

- **What it does:** A one-sheet calculator Oren fills in with the owner during the call: enquiries per week, share arriving after hours, typical order or booking value, commission rate, and minutes per repeat question. It shows a range and lists every assumption, with "not a quote" at the top.
- **Pain / niche:** It puts the main leak into numbers the owner gives, which suits Greenhouse-style resorts (overnight gap, commission) and high-ticket custom studios (one lost enquiry costs real money).
- **Effort:** S. A spreadsheet template with three niche tabs.
- **Running cost:** None.
- **Reuse:** Skill section 3 (name the leak, list assumptions) and the Greenhouse habit of treating occupancy and commission figures as assumptions to confirm.
- **Risk:** Low. The risk is overpromising: never present the output as a forecast or a guarantee.

## (b) Client-side products

### 6. FAQ miner (past messages → approved FAQ and bot source file)

- **What it does:** The owner exports a sample of their own past emails or WhatsApp chats using the platform's own export. The tool removes personal details, groups the repeated questions, and drafts answers for the owner to approve. The result is an FAQ page text and a clean source file for any bot, each answer tagged with who owns it.
- **Pain / niche:** Staff answer the same questions differently. Many sites have no real FAQ or a broken FAQ link (Kudo), and Israeli sites have deep but unanswered question sets. This covers all niches. It is also the "data readiness" step of every pilot.
- **Effort:** S–M. Export parsers, a step that strips personal details before any AI step, a grouping prompt, and an approval sheet.
- **Running cost:** A one-off token spend per client. Nothing after. Sold as a fixed one-time job, it can stand alone without the bot.
- **Reuse:** The catalog and FAQ knowledge-file pattern, the pilot data-sources-with-owners rule, and the "missed questions get answered once and added" habit.
- **Risk:** Privacy. The client controls the export and the data, and personal details are removed before processing. The client's lawyer should check Israel privacy law (Amendment 13) and other local rules. Don't keep raw exports after delivery.

### 7. "Where's my order?" answer for WooCommerce

- **What it does:** The customer enters an order number plus the email or postcode on the order. The tool uses a read-only WooCommerce key and replies with the order status, the made-to-order stage (if the shop keeps one in an order note or field), and the courier tracking link (if stored in a tracking plugin or order note). Anything unclear goes to staff. It can be added to the bot or run as a standalone order-status page.
- **Pain / niche:** ILANEL-type studios (made-to-order lighting, export shipping), and any WooCommerce shop with long lead times. A Shopify version could follow for Kudo-type shops.
- **Effort:** M. WooCommerce REST read-only calls, an identity check, a short reply template in Hebrew and English, and a hand-off rule.
- **Running cost:** Near zero. A small serverless function, plus a few tokens only if the reply is AI-worded (a fixed template avoids even that).
- **Reuse:** ILANEL WooCommerce experience, the core bot's hand-off rules, and the skill's "do not promise live data until the system matches reality."
- **Risk:** Privacy. Never show order details without the two-part check. Use a read-only key the client creates and can revoke. Don't give out delivery dates the shop hasn't set.

### 8. Extras request sheet (pre-arrival add-ons without retyping)

- **What it does:** Guests ask for extras (pickup, boat trips, spa, tastings, restaurant) through a short form or a bot question flow. Each request becomes one structured row (guest, dates, item, number of people, notes) in the client's own sheet or CRM. Staff confirm price and availability and send the reply themselves.
- **Pain / niche:** At Greenhouse, extras are arranged by message, then retyped by hand into a CRM. The same applies to boutique resorts, tour operators, and surf shops selling lessons and rentals.
- **Effort:** M. A free form (Google Forms or a similar tool), a sheet, an optional push into the client's CRM if it has an API, and a staff-confirm step.
- **Running cost:** Near zero on free form and sheet tools. Tokens only if the bot fills in the form.
- **Reuse:** The Greenhouse "extras-to-CRM" later idea, W8-style reminders kept as a manual step, and the core inbox for any follow-up.
- **Risk:** Don't take payments or confirm bookings automatically: a person confirms. Guest data stays in the client's accounts. Check CRM terms before connecting to it.

### 9. Custom-quote brief (high-ticket and trade intake)

- **What it does:** A guided intake for custom work: size, finish, quantity, deadline, country, budget range, and photos or plans. Every enquiry arrives as one complete brief, so staff can price it in one pass. Staff write and send the quote.
- **Pain / niche:** Trade, specifier and "price on request" flows that wait from 24 hours to 2 business days. This fits ILANEL-type made-to-order studios, Israeli furniture and lighting showrooms, and Greenhouse weddings, retreats and events.
- **Effort:** M. A form builder for each niche plus a short summary written for staff. It is narrower than the W10 lead-qualification note: it handles intake only and never quotes prices.
- **Running cost:** Near zero, with a few tokens for the summary.
- **Reuse:** The leads-sheet signals (custom, trade, long lead times), the core inbox as the delivery point, and the "human approves binding sends" rule.
- **Risk:** Low. Never auto-quote. Uploaded files may hold client or project data, so keep them in the client's storage.

### 10. Review reply drafter (owner approves and posts)

- **What it does:** Pulls new reviews from the client's own Google Business Profile through the official API, and from booking-site extranets by owner copy-paste where no API exists. It drafts a reply in the reviewer's language, matched to the facts, and the owner edits and posts it.
- **Pain / niche:** The prospect scout gives "review reply complaints" a high score, and Kudo-type competitors won on reviews. This covers resorts and shops with many reviews and nobody answering them.
- **Effort:** S–M. The Google API needs an access application and the client's own login. The copy-paste route works from day one.
- **Running cost:** Tokens per reply, small.
- **Reuse:** Audit review findings, the business facts in the FAQ-miner output, and the inbox tone rules.
- **Risk:** Follow Google's and each booking site's review rules: no review gating, no offers or rewards for reviews, no fake reviews. Use the official API or manual posting only, with no scraping. Don't reveal guest details in replies.

### 11. Listing drift check (one source of truth for name, phone, policies)

- **What it does:** The client keeps one "facts file" (name, phones, email, hours, policies, services). Each month the tool turns that file into a checklist of every listing (Google, booking sites, directories). Staff tick each listing against the file inside their own extranet logins. For Google, the check can run through the official API. Each differing field becomes a short fix task.
- **Pain / niche:** Greenhouse's booking sites showed an old name, phone, cash-only deposit and "no airport transfers." Kudo had five phone numbers and three emails. This covers resorts and multi-location shops.
- **Effort:** M. A facts-file template, the checklist builder, and the Google comparison. Booking sites stay manual.
- **Running cost:** None or near zero.
- **Reuse:** The audit's contact-count and stale-listing steps (but run as an ongoing client check, not a one-time sales audit), and the same facts file that feeds the bot.
- **Risk:** Don't scrape booking-site pages or log in with automation against their terms. Use official APIs where they exist, otherwise people check by hand.

## Top 5 to build first

| Rank | Name | Side | What it does | Niche | Effort | Why this rank |
|---|---|---|---|---|---|---|
| 1 | Owner-call kit | Sales | Turns call notes into a draft pilot bar | All | S | Days to build, used on every deal, and it fills the pilot bar the skill already requires |
| 2 | FAQ miner | Client | Past messages → approved FAQ and bot source file | All | S–M | Speeds up every install, can be sold alone, and fixes "staff answer differently" |
| 3 | Five-minute demo bot | Sales | Private demo chat built from the prospect's public pages | Shops, deep-FAQ sites | M | A demo wins more than a document, and it reuses the core bot rules |
| 4 | Pilot scorecard builder | Sales | Fortnightly scorecard and day-45 proposal draft | All pilots | M | Turns free pilots into paid flat fees, which is where the income starts |
| 5 | "Where's my order?" for WooCommerce | Client | Order status and tracking after an order-number check | ILANEL-type studios, WooCommerce shops | M | The most common shop question, near-zero running cost, and builds on existing WooCommerce experience |

**Build order:** Owner-call kit (with leak calculator) → FAQ miner → demo bot → pilot scorecard → WooCommerce order status → outreach drafter → extras sheet → quote brief → review drafter → listing drift.

## The rest, in brief

- **Compliant outreach drafter:** S effort and cheap. Build it once outreach volume grows past what Oren can draft by hand.
- **Leak calculator:** A spreadsheet that puts owner-given numbers next to the leak. Build it with the owner-call kit.
- **Extras request sheet:** A strong add-on for resorts. Build it when the first resort pilot starts.
- **Custom-quote brief:** Good for trade and custom studios. It works best after the order-status tool proves the WooCommerce path.
- **Review reply drafter:** Apply for Google API access early. Start with the copy-paste version.
- **Listing drift check:** Useful ongoing work for resorts. Mostly a checklist until official APIs cover more listings.

## Notes

- **Chatwoot plan:** The scorecard and any bot hook need a paid Chatwoot plan for API and webhooks. Keep the CSV fallback so the tools aren't locked to one vendor.
- **The facts file:** The FAQ miner's output feeds the demo bot's rules, the review drafter's facts, and the listing drift file. Build it first and make it the single format for client facts.
- **Do not build yet:** Anything that sends WhatsApp messages first (reminders, follow-ups, newsletters), and never use unofficial WhatsApp Web wrappers or scrapers (official Meta Cloud API only). Wait until the client has Meta business verification, approved templates, opt-ins, and an agreed spending cap.
- **Lawyer review:** Hold the outreach drafter's Hebrew template until a lawyer has checked it. The same goes for the FAQ miner's personal-data step and Israel privacy law (Amendment 13). This memo flags these; it is not legal advice.
- **No outcomes promised:** None of these tools has client results yet. Don't quote outcomes from them until a pilot measures them.
