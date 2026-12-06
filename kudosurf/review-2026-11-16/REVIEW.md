# Kudo Surf offer review — 16 Nov 2026

## Executive answer

1. **Ready to send?** No. The draft attaches the v1.5 PDF with an open [date], and v1.6 promises a Shopify-chat upgrade, a WhatsApp connection and a bot the pack does not support.
2. **Monthly cost?** Rates are known, the total is not: Chatwoot and Meta rates are confirmed; AI, hosting, seat count and message volume are unknown.
3. **Board features?** They add Messenger/Instagram intake, suggested replies and contact history; only Messenger belongs in the offer now, and nothing needs repricing.
4. **Lessons?** They trace to your own 11 Nov test questions and your "(?)" edit, not to anything James is shown to sell; hedge as a question or drop.
5. **Board sales?** It should raise answered enquiries and captured leads; the effect on surfboard sales is unproven, and a mid-November whole-shop pilot cannot isolate it.
6. **Versus other shops?** Kudo would match OK Surf on WhatsApp and lead on visible channels, but still lack the rental model; competitor data is thin.

## 1. Ready to send? No

**Packaging blockers**
- The Gmail draft attaches `Kudo-Surf-proposal-v1.5.pdf`; the live doc is v1.6.
- `[date]` is unfilled in the draft body and in the v1.6 access-check line (the other two v1.6 placeholders are legitimately "set later").
- The draft thanks James for time "at the shop"; its subject and the doc say Greenhouse. Make these agree.
- The byline is 14 Nov and the doc says "start this week"; that must be true on the send date.
- v1.7 was never written, so none of the research corrections landed.

**Doc vs build mismatch**
- **Site chat.** v1.6 says you upgrade the existing Shopify chat via "a Shopify app setting plus a small snippet", with "no theme editing". The build is a Chatwoot widget, which has no Shopify app and installs by pasting a snippet into `theme.liquid` or GTM (Chatwoot test report, GO condition 4). So the honest path is v1.6's fallback ("I replace it in the same spot"), and it needs theme or GTM access.
- **WhatsApp.** v1.6 promises to connect James's existing account, hedged only by "(if understood correctly)". The Meta research says coexistence launched excluding the Philippines and warns "do not assume PH works". If he is ineligible, the options are API-only or a second number. The demo uses a Meta test number.
- **The bot.** Nothing in the pack shows a bot answering from KS knowledge. The Agent Bot test proved webhook plumbing on a self-hosted box; the board's suggested replies are keyword templates for staff.
- **Other promised pieces.** The pack shows no work on qualification, staff alerts, the missed-questions loop, the waitlist, the surfboard-page button, QRs, the scorecard (planned as PR5) or the newsletter agent.
- **Setup time.** v1.6 says setup "depends mostly on how fast access comes through". With this much unbuilt, that is not accurate.
- **Outcome marking.** v1.6 says staff mark the outcome on the ticket. Tickets are client read-only, and only your two accounts can sign in.
- **Channels.** v1.6's ticket line lists email, site chat and WhatsApp. The build also takes Messenger and Instagram, which need James's Page and IG admin access; that is not in "What I need".

**Content problems in v1.6**
- "The next 60 days are low season" is unsourced, and the only seasonality in the pack puts Sep–Dec as peak and Dec–Mar as holiday season.
- "lessons (?)" would go to James as a visible draft mark (see section 4).
- "I will check the current rates" is stale; the rates were checked on 15 Nov.
- The 11 Nov finding said opening hours are not on the site, but the 15 Nov fulfilment research reports shop hours on the homepage. v1.6's contact-page wording holds; re-check the quick-wins "opening hours" item.

**Board demo**
- Sending is OFF.
- The only audit (at a62d981) said NOT READY. Nine later commits target the draft carry-over, queued-reply expiry, the quota pattern and delivery status.
- No commit in the log addresses must-fix 3 (no recipient filter; Messenger/IG are your [page redacted] assets per the PLAN).
- There is no re-audit at 5ebe242 and no briefs for QC11–16. Treat board-send as unproven.

## 2. Monthly cost

| Line | Figure | Status | Source and gaps |
|---|---|---|---|
| Chatwoot Cloud Startups | $19 per agent per month; $57–95 for 3–5 seats | **Confirmed** list price | Pricing page, fetched 15 Nov. Unverified: monthly vs annual billing, minimum seats, whether account 197369 is paid or on trial. Seat count is undecided (one doc assumes 1 shared login, the other 3–5 agents). |
| Meta WhatsApp rates (PH) | Marketing $0.0842; utility, authentication and service $0.0113 per delivered message; first 1,000 service messages per number per month free; inbound free | **Confirmed** rates | Meta rate card, effective 1 Oct 2026, fetched 15 Nov. Chatwoot markup: none stated, unverified. |
| Meta WhatsApp monthly total | Unknown | **Estimated** | No enquiry volume or baseline. It is $0 only if replies stay in the 24-hour window and under 1,000 a month. Waitlist or restock notices outside the window need paid templates; their category is unverified. |
| Messenger / Instagram | Free in-window | **Confirmed** as a platform rule | Meta Messenger overview. |
| Board hosting | $0 on Firebase Spark (demo) | **Confirmed** for the demo only | Status notes. The audit calculated Spark quota exhaustion at small volume; a later commit targets it, unmeasured. A webhook path needs Blaze, price not in the pack. |
| Poller and bot host | Unknown | **Missing** | Runs "off-box"; no cost recorded. |
| Shopify app | Unknown | **Missing** | The Chatwoot widget is a script, not an app. No priced Shopify add-on is named anywhere. |
| AI model | Unknown | **Missing** | No model, token price or volume in the pack. Captain is optional: 300 credits included, $20 per 1,000 extra (confirmed list). |
| Other | Unknown | **Missing** | QR and sign printing (payer unassigned), James's newsletter tool, his web guy, your time. |

**Can you give James a monthly number today?**
- **Pilot:** you can honestly say there is no fixed fee from you, that Meta's per-message rates are as above, and that you will agree a cap. You cannot give a Meta total.
- **After the pilot:** no. Your fee is deferred to day 45, and your own cost base is incomplete (AI, hosting, seats).
- **Chatwoot seats:** v1.6 never names them. Presumably they sit under "cloud costs" you cover; confirm that before sending.

## 3. Board features vs the offer

| Feature | State in the pack | In v1.6? | Offer change |
|---|---|---|---|
| Five-channel intake to ticket cards (WhatsApp, email, site chat, Messenger, Instagram) | Built. Live intake shown for the WhatsApp test number and email only. | Partly: email, site chat and WhatsApp are tickets; Messenger only "stays"; Instagram is absent. | Add Messenger to the one-inbox line. Instagram DMs are a possible add. Both need Meta asset access in "What I need". No cost change: Startups includes all channels. |
| Suggested reply templates (keyword-picked, editable, no prices or times) | Built and tested. | No. | A staff aid, not the bot. The categories (lessons, rentals, kids, session times) come from your test message, not James's information. Do not promise them yet. |
| Send from board, with caps, 10-minute expiry and delivery status | Built; OFF by default; not re-audited. | v1.6 does not say where staff reply. | Keep out. Staff reply in Chatwoot, which is what drives seat count. |
| Previous tickets per contact | Built 16 Nov. | No. | Fits "owner view". At most one clause; no price effect. |
| Topic, status and owner chips; LIVE/DEMO badges; KS theme | Built. | Owner and outcome are covered in principle. | No change. Staff cannot yet set outcome or owner on the board. |
| Login allowlist and read-only rules | Built; your two accounts only. | Implied. | Staff accounts are needed before the owner view is real. |
| Scorecard | Planned, not built. | Promised. | Build before go-live. |

Net: nothing to cut or reprice.

## 4. Where lessons came from

- **11 Nov.** Lessons first appear as one of your eight "typical tourist questions"; the chat gave no reply or passed it on. This was a test input, not a KS service.
- **11 and 12 Nov site facts.** There are no rental or lesson pages, and v1.6's own appendix says so.
- **15 Nov, 10:21 AM.** You added "lessons (?)" to the v1.5 summary. The question mark is your own doubt.
- **15 Nov, 5:21 PM.** The outside research was pasted after the edit, so it did not cause it. It describes "leading shops" in general as bundling lessons, and its KS entry lists no lessons or rentals.
- **16 Nov.** Lessons spread into the build: your test message ("beginner surf lesson tomorrow"), the "lessons/booking" template, the Lesson chip and the scorecard flag.
- **Transcripts.** The search returned nothing, so there is no evidence James mentioned lessons on 12 Nov. Earlier doc versions are not in the pack.

**Verdict:** not grounded in what James sells. The same gap applies to rentals, which v1.6 states without a hedge.

**Recommendation: hedge by asking, and drop the "(?)".**
- v1.6 is inconsistent. The summary hedges, but three places do not: the metric "Rentals, lessons, and gear sales the bot touched", "a lesson booked", and the shop-information ask.
- Keep lessons and rentals only as a question to James until he confirms.
- A bot that answers "only from your information" has nothing to say about lessons today.

## 5. Will it help surfboard sales?

**Mechanism**
- **Today's barrier.** The site chat asked for sign-in and answered 3 of 8 questions, there is no WhatsApp link, and a PHP 61,500 surfboard page shows no reviews.
- **In the shop.** The rack QR gives a shy or unattended customer a way to ask, and captures a contact.
- **The bot.** It qualifies the buyer and hands staff a lead with a summary.
- **Channels.** WhatsApp reaches foreign visitors before and during the trip. Messenger reaches Filipino buyers, who are most visitors and the only ones who can have a surfboard shipped; v1.6 underweights it.
- **The board.** It gives each lead an owner and a measured reply time. The waitlist keeps out-of-stock demand.

**Caveats**
- It produces leads; staff still close. Slow replies waste it.
- There is no baseline yet: enquiry volume, channel mix and the last 60 days of sales are all unknown. No conversion rate can be claimed.
- The pilot is whole-shop. Surfboard counts over 60 days will be small and mixed with everything else, so attribution rests on staff marking tickets, which is not built.
- A mid-November start runs through peak and holiday season per the outside research (itself unsourced), not April–August. Any rise is confounded with seasonal lift, even against last year.
- Staff are busiest in that period, and the pilot will not show what happens off-peak.
- Foreign buyers must carry the surfboard home or ship within the Philippines. The airline length limit is outside research, unverified.
- The quick wins (reviews, photos, one shipping answer) may matter as much as the bot, and they depend on the web guy.

## 6. Kudo vs other Siargao shops after deployment

| Shop | Public channels (from the pack) | Other notes (outside research, unsourced) |
|---|---|---|
| OK Surf Shop | WhatsApp-first ("fastest reply"), WeChat, Instagram, booking form | "Reserve on WhatsApp"; rental fleet rotated into used stock; bundles |
| Fat Lips | Facebook, Instagram, email; no WhatsApp on Find Us page | 100+ rental fleet, ding repair, Aframe boards |
| Bravo | Phone, email, Instagram; WhatsApp not clearly labelled | Retail inside a resort and skate hub |
| Single Fin | WhatsApp/Viber | Hostel, not a surfboard retailer |
| Kudo today | Phone, Shopify chat, email; no WhatsApp link | Strongest online shop of those you looked at (your view) |

**After deployment**
- Kudo would match OK Surf on WhatsApp reach.
- It would add an automated first reply, after-hours cover, an in-shop QR, and one inbox across channels.
- No shop in the pack shows any of those three additions publicly.

**Where Kudo would still trail**
- Rentals and the rental-to-ownership path (OK Surf, Fat Lips).
- WeChat (OK Surf).
- Ding repair (Fat Lips).

**Gaps**
- Only public contact pages were checked. Competitors' reply times, back-office tools, prices, sales and online stores are unknown.
- Only three retailers are covered.
- The pack supports "strongest online shop" only, not v1.6's "online & shop".

## Top fixes needed before sending

1. Describe the real site-chat path (Chatwoot replaces Shopify Inbox) and correct the access ask, which now needs a theme or GTM snippet.
2. Verify WhatsApp coexistence for a Philippine number, or hedge the "connect your existing account" promise with the fallback.
3. Make setup timing honest: the bot, missed-questions loop, waitlist, scorecard and outcome marking are unbuilt. Tie the go-live date to build, not only to access.
4. Remove the "low season" claim.
5. Resolve lessons and rentals: ask James, and drop the "(?)".
6. Fix your cost base: seat count, Chatwoot plan status, and AI and hosting estimates. State the confirmed Meta rates in place of "I will check".
7. Add Messenger to the one-inbox line and Meta asset access to "What I need"; decide on Instagram.
8. Land one final version, export its PDF, replace the v1.5 attachment, fill the access-check date in the doc and draft, and align "shop" vs "Greenhouse".
9. Keep board-send out of the offer until a re-audit at the current head clears it and channel ownership is settled.
