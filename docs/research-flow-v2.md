# Flow v2: research and recommendation

28 Nov 2026. This is the research behind the move from the 5-stage flow (signals → segment → build → reach → pilot) to the 6-stage flow in `SKILL.md` (detect → audit & quantify → prescribe & build → reach → prove → monitor & expand).

## The goal

Find small businesses that leave money on the table because they are slow in a fast sales world. Offer them tailored add-ons that we design, build, deploy and support on top of the systems they already have. Prove in a pilot that they make more than they pay us. Keep products that agents can monitor from anywhere.

## What the research says

**1. Small businesses use AI, but almost none have it inside how they sell.**

- Adoption is wide but shallow:
  - 76% of US small businesses use AI, but only 14% have it fully built into core operations (Goldman Sachs 10,000 Small Businesses Voices, 1,256 owners, Jan–Feb 2026).
  - A later survey of 2,473 alumni found 86% using AI and 15% fully integrated, and 86% of users rely on standalone chatbots (Goldman Sachs 10KSB, Aug 2026).
- ChatGPT is in 73% of small businesses, while chatbots on websites, sales tools and other specialized tools each show up in fewer than 12%. The report's words: "the owner is the integration layer" (Bluehost with ListenLabs, 350 owners, May 2026).
- What holds them back:
  - 27% of owners say the tools they tried are not specific to their type of business.
  - 19% want pre-packaged solutions instead of configuring their own (Bluehost, May 2026).
  - Among non-users, quality (33%), cost and compliance are the top reasons (US Chamber of Commerce, 3,732 businesses, Jul–Aug 2026).

*So:* the gap is integration and packaging, not awareness. Sell small, business-specific add-ons that live inside their existing channels and tools, set up and run for them. We are the integration layer they lack.

**2. Response speed and answers decide who gets the sale.**

- Lead response:
  - Firms that tried to contact a web lead within an hour were nearly 7x as likely to qualify it as firms that waited longer (HBR, "The Short Life of Online Sales Leads", Mar 2011, 1.25M leads).
  - In an audit of 2,241 firms, 23% never answered a test enquiry, and the average reply among those that did was 42 hours (same HBR article).
  - Calling within 5 instead of 30 minutes raised the odds of qualifying a lead 21x (Oldroyd / InsideSales Lead Response Management study, 2007, 15,000 leads, phone calls).
- Messaging and phones:
  - Among WhatsApp users who had a bad experience with a brand, the top reason was a slow reply (43%), and 69% said they are more likely to buy from a brand they can message on WhatsApp (74% in Asia-Pacific) (Spectrm, 2,700 users, 2022).
  - 62% of calls to 85 monitored small businesses never reached a person (411 Locals, 2016).
- Caveats:
  - These studies are old.
  - They report odds ratios.
  - They measure contact or qualification, not closed sales.

*So:* lead with the response leak, but measure it for each prospect rather than quoting old averages to an owner. A measured fact about their own business converts better than any statistic.

**3. Outcome-based pricing is now the norm for AI agents.**

- Intercom Fin charges $0.99 per outcome and nothing when it can't answer or the customer asks for a person.
- Zendesk has billed only LLM-verified resolutions since 18 May 2026.
- Salesforce Agentforce offers $2 per conversation or per resolution. (Vendor pricing pages, checked Oct–Nov 2026.)

*So:* "pay only if it pays" is a promise buyers already understand. For a small business, per-outcome billing is hard to verify. A flat fee that starts only when a scorecard clears an agreed profit bar is simpler and just as safe for them.

**4. The money is measurable, add-on by add-on.**

- Carts: about 70% of online carts are abandoned (Baymard, average of 50 studies, Oct 2026). Abandoned-cart flows earn the most per recipient of any automated flow: $6.77 by email and $4.48 by text (Klaviyo 2026, 110,000+ brands).
- Reviews:
  - Hotels that respond to reviews were 21% more likely to get a booking inquiry (TripAdvisor, 2014).
  - Revenue gains level off above about a 40% response rate, and replies to negative reviews matter most (Cornell CHR, Anderson & Han, 80 hotels, 2017).
  - A 1-point rise in review score let hotels charge 11.2% more at the same occupancy (Cornell CHR, Anderson).
- Commission: every booking moved from an OTA to the direct path keeps the commission. Greenhouse reports more than 20% per stay.

*So:* keep a catalog of add-ons, each tied to a leak, a public signal, a proof metric and a monitoring check. That catalog is `catalog/addons.json`.

*Decided 28 Nov 2026:* we only reply to customers who contacted the business. Cart reminders, newsletters and broadcasts are marketing pushes, so they are out of scope, even though the cart numbers above are real.

**5. WhatsApp costs changed, and they belong in the proof.**

- Meta has charged per delivered message since 1 July 2025.
- Since 1 October 2026, service messages are charged after the first 1,000 a month per business phone number (Meta developer docs).

*So:* third-party fees are a cost line in every scorecard, with a cap agreed up front, and an agent watches them.

## What changed in the flow

| v1 | v2 | Why |
|---|---|---|
| 1 Signals | **1 Detect** | Each signal now maps to an add-on that fixes it, with how to see it from outside. Rule: test bots and widgets, never send fake leads to staff. |
| — | **2 Quantify** (new) | Before contact, estimate the monthly leak as a low–high range with every assumption labelled (`tools/leak_calc.py`). Pursue a lead when the low end covers the fee; rank leads by leak against the fee. |
| 2 Segment | folded into Detect | Segments stay (one template per segment, one cluster at a time) but are chosen where the leak is biggest. |
| 3 Build | **3 Prescribe & build** | Pick one add-on from the catalog for the biggest leak, then build the demo. Add-ons sit on existing tools; no rip-and-replace. |
| 4 Reach | **4 Reach** | The hook is their own number (the leak report plus the free fix list), not a generic gift. The meeting confirms the assumptions and gets the gross margin. |
| 5 Pilot | **5 Prove** | Baseline before go-live, tracking refs on everything, a scorecard every two weeks (`tools/scorecard.py`) with conservative attribution, and a fee that starts only when the add-on earns more than it costs (gross profit ≥ cost; a higher bar only if the owner asks). |
| — | **6 Monitor & expand** (new) | Agents run each add-on's monitor checks daily, the owner gets a weekly digest, and the next add-on follows once the first one has paid. Referrals feed stage 1. |

## Why v2 should convert better

- **Their number, not our product.** An owner reacts to "your chat missed 5 of 8 questions; that's roughly ₱19k–₱312k a month" far more than to "AI for your business".
- **Risk reversal.** Free pilot, and the fee starts only if the scorecard shows it earns more than it costs. The fee counts in the scorecard even while it's free, so the proof is honest.
- **One decision.** One add-on and one metric per pilot. Expansion comes after proof, not in the first meeting.
- **Credible proof.** The scorecard counts only the smaller of tracked sales and sales above the pre-pilot rate. It charges Meta fees and staff review time, and it flags small samples.

## Why v2 is more efficient

- Time goes to the biggest leak against the fee first (`pipeline.py` ranks by it), and to no lead whose low-end leak can't cover the fee.
- The catalog makes every add-on reusable across segments, and each segment has one template. A new prospect is a profile to fill.
- Agents can draft stages 1–3 (detect, quantify, build). People approve outreach, every send, and the fee decision.
- Monitoring turns retention and expansion into a routine instead of a sales effort.

## Recommended next (not built yet)

1. **Agent-run detection at scale.** Per cluster, scan map and OTA listings, run the chat-widget test, and count review replies. Draft `lead.json` and `leak.json` for a person to review.
2. **Build the planned add-ons** in this order:
   - missed call to WhatsApp (businesses that rely on the phone)
   - review replies (hotels)
3. **Monitoring runtime.** Run the catalog checks daily per client, with a weekly digest and alerts. It runs on Chatwoot: decided 28 Nov 2026, Chatwoot until 2–3 clients.
4. **Funnel metrics.** Log each stage per lead. After the first 20 leads, set targets for:
   - qualified share
   - share of leads whose low-end leak covers the fee
   - reply rate
   - meeting rate
   - pilot starts
   - pilots that pass
   - paid months
   - add-ons per client
5. **Partner channel.** Local web designers, and booking-engine or Shopify partners, who see these leaks every day.
6. **Pricing experiment, later.** After three pilots, compare the flat fee with a per-attributed-sale fee for one segment.

## Guardrails

- Quote studies with their year and what they measured. Prefer facts measured on the prospect.
- Estimates are ranges with a stated basis, never quotes. Confirm them with the owner.
- Agree the bar and the tracking refs before measuring, so attribution is never a debate.
- No fake leads, no unofficial WhatsApp, and owner approval for outbound sends. Check local spam law before cold email ("פרסומת" in Israel).
- The client owns every account and list, and everything is removed if they stop.

## Sources

- Goldman Sachs 10,000 Small Businesses Voices survey, press release, 17 Mar 2026: goldmansachs.com/pressroom/press-releases/2026/small-businesses-embrace-ai-but-need-training-and-support-to-fully-harness-it
- Goldman Sachs 10KSB, "The AI Economy Is a Small Business Economy", alumni survey Aug 2026: goldmansachs.com/pdfs/community-transformation/small-business-ai-institute/ai-impact-report.pdf
- Bluehost, "State of Small Business AI Confidence 2026", May 2026: bluehost.com (AI market study PDF)
- US Chamber of Commerce, "The Impact of Technology on U.S. Small Business", 2026: uschamber.com
- Oldroyd, McElheran, Elkington, "The Short Life of Online Sales Leads", HBR, Mar 2011: hbr.org/2011/03/the-short-life-of-online-sales-leads
- Lead Response Management study (Oldroyd / InsideSales.com, 2007): leadresponsemanagement.org/lrm_study
- Spectrm, "State of WhatsApp Business Messaging", Nov 2022: spectrm.io
- 411 Locals call study (2016), as summarised in thisandthat.chat, Aug 2026
- Intercom Fin pricing: fin.ai/pricing; vendor comparison (Zendesk, Fin, Agentforce), Oct 2026: aissist.io/insights/zendesk-ai-vs-intercom-fin-vs-salesforce-agentforce
- Baymard Institute, cart abandonment rate, Oct 2026: baymard.com/blog/cart-abandonment-rate
- Klaviyo 2026 abandoned-cart benchmarks, as reported in racetoscale.com and popupsmart.com
- TripAdvisor, "Responding to Reviews Online Drives Booking Inquiries", 3 Sep 2014: ir.tripadvisor.com
- Anderson & Han, "Hotel Performance Impact of Socially Engaging with Consumers", Cornell CHR; Cornell news, 13 Feb 2017
- Meta, Pricing on the WhatsApp Business Platform (rates effective 1 Oct 2026): developers.facebook.com/documentation/business-messaging/whatsapp/pricing
