---
name: SMB AI agent offer
description: Load when finding, quantifying, pitching, piloting or monitoring a small business that leaves money on the table through slow or scattered customer messages, and could use AI add-ons on top of its existing tools. Covers the whole flow, from leak signals to a proven pilot, monitoring and the next add-on.
---

# SMB AI agent offer

Find small businesses that leave money on the table because they answer customers too slowly, in too many places, or not at all. Put a number on the leak before contacting them. Then offer one add-on that sits on top of the tools they already use, and prove in a pilot that it earns them more than it costs. After that, agents watch it every day, and the next add-on follows. Real problems first, pitch second.

**Why this works now**

- Most small businesses already use AI, but through a chat window, not inside the business. In 2026 surveys:
  - 76–87% use AI, but only 14–18% have it built into core operations (Goldman Sachs 10KSB, 2026).
  - ChatGPT is in 73% of them, and "the owner is the integration layer" (Bluehost, May 2026).
  - Their top asks are tools specific to their kind of business and pre-packaged setups.
- Speed decides who gets the sale. Firms that tried to reach a web lead within an hour were nearly 7x as likely to qualify it, and 23% of firms never answered at all (HBR, March 2011).
- Outcome-based pricing is now normal for AI agents (for example, Intercom Fin at $0.99 per outcome), so "pay only if it pays" is a familiar promise.

## The flow

| Stage | Question | Output |
|---|---|---|
| 1. Detect | Who is leaking, and can they pay? | `profiles/<id>/lead.json` with signals and evidence |
| 2. Audit and quantify | What do they run today, and how much leaks a month against our fee? | `audit.json` (channels, traction, reviews, sales paths, owned audience, operations, existing AI), `leak.json` and a leak report |
| 3. Prescribe and build | Which one add-on fixes the biggest leak? | The add-on choice, plus demo board, film and deck |
| 4. Reach | How do we get the owner's attention? | A meeting, or a clean stop |
| 5. Prove | Does it pay for itself? | A signed pilot bar, a baseline, a scorecard every two weeks, the fee decision |
| 6. Monitor and expand | Does it keep paying, and what's next? | Daily agent checks, an owner digest, the next add-on, introductions |

Stage 6 feeds new warm leads back into stage 1. In the kit repo, `python tools/pipeline.py` lists every lead with its stage, its leak against our fee, and its next action. Leads with the bigger money leak come first.

## 1. Detect: who is leaking and can pay

**Need signals.** These are the leaks; each one maps to an add-on that fixes it.

| Signal | How to see it from outside |
|---|---|
| Slow or missing replies | Reviews that mention no reply; their chat or bot tested with 6–10 real questions; unanswered public comments asking for prices |
| Channel sprawl | Count phones, emails, WhatsApp, Instagram, Messenger, marketplace and booking inboxes; conflicting contacts |
| No after-hours cover | Opening hours; customers in other time zones |
| Commission dependence | Most sales on OTAs or marketplaces; weak or stale direct path; stale listings |
| Deep catalog, weak answers | Large catalog or menu with no chat, a gated chat, or wrong answers in a test |
| Reviews left unanswered | Share of reviews with an owner reply; negative reviews unanswered |
| Manual retyping | Forms that only send email; extras arranged by message |

**Can-pay signals.** It needs at least two:

- One typical sale covers the monthly fee.
- It already pays to sell: commission, ads, a paid booking engine or shop plan.
- Someone is paid to answer customers.
- It's established: a year or more of reviews, and active social accounts.
- The owner or a manager decides in one meeting.

**Disqualifiers.** Stop if any applies:

- Airbnb-only hosts (guests can only message inside Airbnb, so there is no inbox to work on).
- A chain or franchise whose systems are run centrally.
- So few messages that nothing leaks.
- No way to reach someone who decides.

**Qualify** a lead when it shows at least 3 need signals and 2 can-pay signals and no disqualifier. Record each signal with where it was seen, and date the check.

**Test honestly.** Test automated channels (chat widgets, bots) with real questions. Never send fake bookings or fake leads to staff, and never waste their time. Ask a staff member a question only if you really are a prospective customer.

**Where to look, and where we scale.** Work one local cluster and one segment at a time, so one case study opens the next door. A segment is worth working when:

- messages are the sales channel
- each enquiry is worth a lot
- visitors speak several languages
- a commission channel takes a cut
- owners decide fast
- businesses sit close together

| Segment | Example | Template |
|---|---|---|
| Small resort or boutique hotel | Greenhouse Siargao | Full board: rooms, events, experiences; desk and duty roles; Book Direct link. Built. |
| Surf, dive or activity shop | Kudo Surf / KS Boardriders | Shop board: boards, custom orders, online orders; product links; no night guard. Being built. |

Add a segment only after two qualified leads in it. Each segment gets one template, so a new prospect is a profile to fill, not a build.

**Scout pass: who gets a full audit.** Work one area and one business type at a time, at most about 30 businesses per pass. Skip Airbnb-only listings. Give each a light audit (map listing, reviews, site on a phone, and PageSpeed) and rank by a gap score from 0 to 100. Every point needs evidence: where it was seen, and the date. Cap the score at 100.

| Gap | Points |
|---|---|
| Reviews complain about replies or contact | +25 |
| No one-tap WhatsApp (or equivalent one-tap chat) on key pages | +20 |
| Listed on 2 or more booking or marketplace sites | +15 |
| Slow on mobile: LCP over 4 seconds | +15 |
| Right size for the segment | +15 |
| A working direct booking or checkout path | +10 |

Right size: independently owned, not a chain, big enough for a real inbox, small enough that the owner still decides (hotels and resorts: about 15–60 rooms). Then qualify as above (3 need, 2 can-pay, no disqualifier). The score decides who gets a full Stage 2 audit first; it never replaces qualifying.

## 2. Audit and quantify: what they run today, and what it costs them

### 2a. Business audit

Do this before any contact. Use public pages only, no login, and date every check. Subscribe to a newsletter only with a dedicated research address. Test chat widgets and bots, never staff. Record everything in `profiles/<id>/audit.json`. Every finding carries its evidence (where, and the date) and a flag: verified, or "to confirm". Cache results for 7 days, keep volume low, and use no proxies. No outreach or staff messages are sent in this stage (only automated chat widgets and bots may be tested); outreach is stage 4.

- [ ] **Channels and traction.** Cover every channel the business uses: WhatsApp, Instagram, Facebook and Messenger, TikTok, YouTube, X, LinkedIn, Google Business Profile, email, phone, site chat, and marketplace or booking-site inboxes. For each, record:
  - the handle or address
  - followers or audience size
  - how often they post, and the last post
  - typical engagement
  - whether they answer comments and DMs
  - anything stale or conflicting (old names, numbers)
- [ ] **Reviews.** Per platform (Google, TripAdvisor, Booking.com, Agoda, Facebook, the shop), record:
  - rating and count
  - reviews per month lately
  - owner replies on the last 10
  - recurring themes, especially slow or missing replies
  - on Google Maps, also the hours; keyword-scan recent reviews first and flag those that complain about replies or contact. Quote at most 25 words, attributed "a Google review, <month year>". Never write reviewer names.
- [ ] **Sales paths.** Where sales actually happen: booking engine, online shop, OTAs or marketplaces, DMs, phone, walk-in. Note which channels take commission, and the payment methods shown.
  - One price-parity check: the direct price against one OTA or marketplace, for a Friday–Sunday stay (or the segment's equivalent booking) about 3 weeks out. Keep the screenshots with the audit. No bulk OTA scraping.
- [ ] **Owned audience.** Newsletter (signup form, archive, how often, last send), WhatsApp channel or broadcast list, loyalty or repeat-customer scheme. We don't send marketing, but this shows how they reach customers today.
- [ ] **Ads.** Ads running now (Meta Ad Library, Google) and what they promote.
- [ ] **Website.**
  - Test the chat with 6–10 real customer questions. Record answered, wrong, deflected, no reply, and sign-in walls.
  - Check that every form and button reaches an address or number the business owns.
  - Check for one-tap contact (WhatsApp or chat) on the key pages: home, contact, booking or shop checkout, dining or events (or the segment's equivalent). Note visible prices, opening hours, a real FAQ, and dead or wrong links.
  - Find conflicting pages, and services or extras with no price or way to ask.
  - Detect the stack where visible: booking engine or shop, chat widget, other fingerprints. Record the product name and where you saw it.
  - Mobile speed in PageSpeed Insights (Lighthouse as fallback): score, LCP, CLS, TBT, and a plain verdict ("slow: LCP 5.2s"). Note popups covering the chat.
  - Count phone numbers and emails across the site, policy pages, map listing and directories.
- [ ] **How they operate today.** From public information and any visit first; the rest goes on the owner question list:
  - who answers which channel, and when
  - hours and after-hours cover
  - languages
  - the tools behind the scenes (booking engine or shop, PMS or CRM, channel manager, inbox, payments)
  - how bookings, orders and extras get recorded
  - team size and roles
  - who decides
- [ ] **Existing AI and automation.** Chatbots, auto-replies, AI-written posts or answers. Look for signs of the "ChatGPT loop": pasted answers, a voice that changes from reply to reply.

**Tools for scout and audit.** gosom/google-maps-scraper (MIT) for map listings and reviews; enthec/webappanalyzer fingerprints for stack detection (check the licence before use); the PageSpeed Insights API, with Lighthouse as fallback; Playwright for pages and the one price-parity screenshot. lead-finder-agent and Localscout are checklist references only, not tools to run here. Scout and audit tools only read public pages and never send messages.

Split findings three ways:
- leaks (the product)
- website fixes (the free fix list, in `audit.json` `fixList`)
- owner questions

### 2b. Leak estimate

Before any contact, estimate the monthly leak in `leak.json`. Each input is a number or a low–high range, and each says where it came from (assumption, owner, or measured). Count only leaks our add-ons fix. There are two drivers:

- **Missed:** enquiries a month × share answered late or never × close rate when answered fast × share lost because of the delay × value per sale.
- **Commission:** commission-channel sales a month × value per sale × commission % × share that could move to direct.

`python tools/leak_calc.py profiles/<id>` prints the range against our fee and writes `out/leak-report.md`. The report lists what we saw, what fixes it, the free fix list from the audit, and what to confirm with the owner. `pipeline.py --check` refuses a leak estimate without an audit.

- Pursue the lead when the **low end** of the range covers the fee. Prioritise it when the low end is twice the fee or more.
- The estimate opens a conversation. It is never a quote. It shows sales value, not profit, and lists every assumption.

## 3. Prescribe and build

### 3a. Prescribe one add-on

Pick **one** add-on for the biggest leak; at most two. Prefer one that is already built. Each add-on sits on top of what the business already uses: no rip-and-replace, and they keep every account.

| Add-on | Fixes | Status |
|---|---|---|
| Smart Board (shared inbox): every message on one board, with an owner, a timer and a ready reply with a tracked link; staff send | Slow replies, channel sprawl, after-hours gaps, retyping | Built |
| Follow-up on quiet quotes | Slow replies | Built |
| Direct link with tracking (exact room or product, tracking ref, optional promo) | Commission dependence | Built |
| Smart Q&A chat (opt-in): answers from their own information only, hands the rest to the board | Weak answers on a deep catalog, after-hours gaps | Offered |
| Missed call to WhatsApp reply | Slow replies, after-hours gaps | Planned |
| Review replies (owner approves each) | Unanswered reviews | Planned |

- **We reply; we don't push.** Every add-on answers a customer who contacted the business (a message, a call, a review). We never send marketing pushes: no newsletters, broadcasts or cart reminders.
- Follow-ups stay inside the customer's own conversation: on WhatsApp within the 24-hour window, otherwise by email. Never a marketing template.
- Never offer the Q&A chat to a business that was promised "staff send every reply".
- Do not sell custom website rebuilds. The website fix list is a free gift.

**Production setup.** Until we have 2–3 paying clients, every add-on runs on **Chatwoot Cloud**: the shared inbox, in an account the client owns. During the pilot, we cover the Chatwoot seat and the AI costs.
- The demo board shows the workflow. At setup, map each demo feature to Chatwoot, and list anything Chatwoot can't do as "not in the pilot".
- Decide on our own board app only after 2–3 clients.

### 3b. Build the demo and the deck

One profile per prospect drives everything. In the kit repo:

```
python tools/check_profile.py profiles/<id>
python board/build_board.py profiles/<id>
python film/film.py profiles/<id> --stills      # then without --stills (about 90 s)
python board/shots.py profiles/<id>
python deck/make_deck_spec.py profiles/<id> --check
```

Demo rules:

- Use sample data only, and say so on screen.
- Name roles, not real staff.
- Staff send every reply. Never imply that anything replies on its own (the opt-in Q&A chat is labelled as such).
- Write "tracking code" or "promo", never "perk".
- Write the house voice in the business's own tone.
- Every number traces to the profile, the quote or the leak estimate.

### 3c. Offer and pricing

Prices live in one place, the kit's `deck/pricing.py`.

- Pilot: free for 30 to 60 days. No setup or monthly fee, and it can be switched off any time.
- After the pilot: $200 a month flat baseline per business. Anything beyond the baseline, such as several outlets or a second add-on, is quoted per case once the pilot shows the scope.
- **Pay only if it pays.** The fee starts only if the scorecard shows the add-on earns more than it costs: gross profit from attributed sales at least equal to the cost. A higher bar is optional, if the owner asks for one.
- No profit share, no share of sales, no commission.
- **Meta fees are always the owner's.** The owner pays Meta / WhatsApp, including during the pilot, along with any other third-party fees, directly to the provider.
  - Since 1 Oct 2026, Meta charges WhatsApp service messages per message after the first 1,000 a month per number.
  - A missed-call reply needs a utility template, which Meta also charges for.
  - Never say "no cost" if those fees exist. Quote live rates, and agree a monthly cap.

System rules:

- Answers come only from the business's own information, and nothing is invented. Hand off when unsure, or when the customer asks for a person.
- The owner reviews sample answers before go-live. Missed questions are answered once by staff and added.
- Do not promise live stock until the system matches reality.
- Use official WhatsApp access only.
- The client owns every account, number and customer list from day one.
- A person approves anything binding or risky before it is sent.

## 4. Reach: cold and warm

**Lead with their number, not our product.** The order of assets is:

1. The leak report and the free fix list
2. The 90-second film
3. The live board
4. The deck

Never open with the price.

**Warm first, in this order:**

1. An introduction from a client in the same cluster.
2. A visit or stay: be a customer and show one leak in person.
3. Someone who already used a fix from the free list.

**Cold.** Send one short message on the channel they answer fastest. Name the one leak you measured and the range it costs, offer the report and fix list free, and link the film. Use public business contacts only, and no attachments on the first touch.

**Cadence.** Stop after three unanswered touches. Log every touch in `lead.json`; `pipeline.py --check` flags leads that should have stopped and blocks outreach without a leak estimate.

| Day | Message |
|---|---|
| 0 | The first message |
| 3 | The film |
| 10 | A last note that hands over the report and fix list, then stop |

**Message shapes.** Short, in the owner's language.

- *Warm intro ask:* "Who else here loses messages the way you did? I'd show them the same board, free for a month."
- *First touch:* "Hi, I'm [name]. I tested how [business] answers customers: [one measured fact]. By my rough estimate that costs [low–high] a month. Here's the report and a free fix list, yours either way: [link]. And a 90-second film of how it could look: [link]."
- *Follow-up:* "Here's the film again: [link]. It's built from your own [rooms/catalog] with sample messages."
- *Last note:* "I'll stop here. The report and fix list are yours to keep: [link]."

**Legal**

- Israel: cold email needs consent, unless it is a one-time business offer marked "פרסומת" with a clear opt-out.
- Elsewhere: check the local rules before cold email.
- No legal advice. Flag privacy and sector rules for the client's lawyer.

**The meeting**

1. Warm up, ask and listen.
2. Confirm the leak-report assumptions with the owner: volumes, close rate, margin, commission.
3. Offer only if they show pain.
4. Show the film, then their board.
5. Not interested? Leave the report and fix list, and stop.
6. Interested? Close on four things:
   - a start date
   - a named owner for the pilot bar
   - the access list
   - the owner's gross margin (the scorecard needs it)

## 5. Prove: the pilot pays for itself, or they don't pay

**The pilot bar.** A named client owner signs it before the measured days start.

- **Success definition:** who uses it, the task, the output, and a measurable quality bar, in one line.
- **Money bar:** gross profit from attributed sales ≥ cost (fee pro rata + third-party fees + staff review time). Use a higher multiple only if the owner asks for one.
- **Data readiness:** which sources may be used (FAQ, prices, hours, policies), and who owns each. With no owner or file, there is no answer on that topic.
- **Exception capacity:** estimate review load at real volume. *Illustration only (a LinkedIn comment, not the official guide):* 2% of 50,000 cases a day at 10 minutes each ≈ 167 review-hours a day. Scale that idea to the business's leftover volume against normal staff hours.
- **Tiered oversight:** sample routine replies. Review anything binding, outbound or high-stakes before it is sent. Hand off when unsure.
- **Real staffing:** run the last part of the window with the usual team at normal cover.
- **Ownership after go-live:** name who fixes wrong answers later and who owns the source files.

**Baseline first.** Measure one to two weeks before go-live:

- enquiries
- median first-reply time
- unanswered count
- direct sales value

Every link and code the add-on sends carries a tracking ref.

**Scorecard every two weeks.** `python tools/scorecard.py profiles/<id>` reads `pilot.json`.

- It counts only the smaller of sales with our tracking ref and direct sales above the baseline rate, so sales that would have happened anyway don't count.
- It charges the fee even while the pilot is free.
- It flags small samples: fewer than 5 sales is a story, not a rate.

**Decision.** Send the fee proposal at least two weeks before the end (day 45 of a 60-day pilot). At the end, the bar decides:

- If it clears, the flat fee starts.
- If it doesn't, everything is removed.

The client keeps accounts and lists either way. If they continue, name the ongoing owner and what is handed over.

## 6. Monitor and expand

After go-live, agents watch every client every day, from anywhere, against the add-on's own checks. While we run on Chatwoot, the agents read those checks from Chatwoot:

- first-reply time against target, per channel
- messages over target or unanswered
- answers flagged wrong
- follow-ups due
- tracked links against sales
- WhatsApp and other fees (paid by the owner) against the agreed cap

People fix what the agents flag. The owner gets a short weekly digest, and the scorecard continues monthly so the fee keeps proving itself.

**Expand.** Once the first add-on clears its bar, offer the next one for the next-biggest leak, with its own pilot bar. One add-on at a time.

**Refer.** Ask for a short case study (never a condition) and two introductions in the same cluster. They go back into stage 1 as warm leads.

## Worked examples

**Greenhouse Siargao (boutique eco resort)**

- Reached warm: a three-week family stay. Two website leaks shown in person were fixed the same week.
- Leaks seen:
  - five unowned channels
  - no reception after hours
  - most volume on OTAs
  - extras retyped into a CRM
- Estimate: ₱48,960–₱315,000 a month against a ₱12,000 fee (low end 4.1x). Assumptions are to confirm.
- Add-ons: Smart Board with direct links. Staff send every reply, so no Q&A chat.
- Built: board, 96-second film, 12-slide deck.

**Kudo Surf / KS Boardriders (surf shop)**

- Leaks seen:
  - The site chat asked for sign-in and helped on 3 of 8 test questions, and one answer named the wrong board.
  - Five phone numbers and three emails.
  - No WhatsApp on the site.
- Estimate: ₱12,960–₱192,188 a month (low end 1.1x the fee). Assumptions are to confirm.
- Add-ons: Smart Board, plus the opt-in Q&A chat on a deep catalog.
- Offer: free 60-day pilot, with Meta fees paid by the owner and a day-45 fee proposal.
