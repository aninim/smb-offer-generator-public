# WhatsApp Business Platform (Cloud API) rules for Kudo Surf

Research date (access): **2026-11-15**. Focus: Siargao / Philippines (+63) surf shop; Cloud API; possible coexistence with WhatsApp Business app; business-specific AI support bot. Prefer primary Meta/WhatsApp docs. Never invent rates; partner/forum claims marked.

---

## 24h customer service window

### Takeaway
When a WhatsApp user messages or calls the business, a **24-hour customer service window (CSW)** opens or resets; non-template (“service”) messages may only be sent while that window is open. Outside the window, only approved **templates** can be used to message the user.

### Cited Findings
- “When a WhatsApp user messages you or calls you, a 24-hour timer called a customer service window starts. If the user messages or calls you again before the timer expires, the timer resets to 24 hours.” Businesses can only send non-template messages while the window is open; otherwise only templates. — [Pricing on the WhatsApp Business Platform](https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing) (accessed 2026-11-15; page reflects pricing effective **Oct 1, 2026**)
- Platform policy: reply without a Message Template only within the 24-hour CSW; outside it, only approved Message Templates. — [WhatsApp Business Messaging Policy](https://business.whatsapp.com/policy) (Last updated: **September 23, 2026**; accessed 2026-11-15)
- Opt-in still required even inside the window: “you can only send messages to WhatsApp users who have opted in.” — [Pricing](https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing) (accessed 2026-11-15)
- **Coexistence nuance:** CSW restriction applies to messages sent via **Cloud API**. Messages sent from the WhatsApp Business **app** are not subject to the CSW and do not create/extend/affect Cloud API conversation windows or Cloud API pricing. — [Onboard WhatsApp Business app users (Coexistence)](https://developers.facebook.com/documentation/business-messaging/whatsapp/embedded-signup/onboarding-business-app-users) (accessed 2026-11-15)
- After coexistence onboarding, a CSW opens for Cloud API only when a user messages a business that is **already** onboarded; a pre-onboarding user message does not leave an open Cloud API CSW. — same coexistence doc (accessed 2026-11-15)

### Inferences
- For Kudo Surf support chat (bot or human via API/Chatwoot), free-form replies need a recent customer message/call within 24h; proactive outreach needs templates + opt-in.

### Gaps
- Exact behavior when user messages via username-only / phone-number-omitted identity (newer ID model) was not fully mapped for CSW edge cases in this pass.

---

## Template categories: marketing / utility / authentication

### Takeaway
Template messages are the only type that can be sent outside a CSW. Meta categorizes templates as **Marketing**, **Utility**, or **Authentication**; the business accepts charges for the category assigned at time of use.

### Cited Findings
- Template categories: Marketing (promotional), Utility (transactional/informational), Authentication (identity verification). — [Pricing](https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing) (accessed 2026-11-15)
- Non-template messages are categorized as **Service** (not Meta Business Agent) or **Meta Business Agent** (as of July 1, 2026 introduction of that category). — same Pricing page (accessed 2026-11-15)
- Utility categorization criteria (non-promotional + user-specific/requested or essential): order management, account alerts, opt-in confirmation, feedback tied to a specific order/visit, etc. Promotional content is Marketing. — [Template categorization](https://developers.facebook.com/documentation/business-messaging/whatsapp/templates/template-categorization) (accessed 2026-11-15)
- “Businesses are responsible for reviewing the category assigned to their approved templates. Whenever a template is used, a business accepts the charges associated with the category…” — older/alternate pricing explainer still linked from docs ecosystem; current page reiterates category-based charging — [Pricing](https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing) (accessed 2026-11-15)
- Platform: only initiate conversations with approved Message Templates; Meta may review/approve/pause/reject templates. — [Business Messaging Policy](https://business.whatsapp.com/policy) (Sep 23, 2026)

### Inferences
- Surf shop promos (lessons, board sales, packages) → Marketing templates. Booking confirmations / payment receipts / lesson reminders without upsell → Utility if they meet Meta’s utility criteria. OTPs/login → Authentication.

### Gaps
- Live template-approval turnaround times for PH businesses not stated in official docs reviewed.

---

## Opt-in requirements for WhatsApp messaging

### Takeaway
Opt-in is mandatory before messaging: user must have given their mobile number **and** confirmed they want messages/calls from the business. Opt-in may be **general** (not WhatsApp-specific) if it meets Meta’s clarity rules and local law (Nov 2024 policy update).

### Cited Findings
- Businesses may contact people if: (a) they gave mobile phone number or username; and (b) opt-in permission confirming wish to receive subsequent messages or calls. Business solely responsible for method and local-law compliance. — [Business Messaging Policy](https://business.whatsapp.com/policy) (Sep 23, 2026)
- Developer opt-in guide (Updated **Jun 16, 2026**): required before messaging; per Nov 2024 policy update, opt-in can be general (not specifically for WhatsApp) if local laws complied with. Requirements: clearly state person is opting in to receive communication; clearly state **business name**; comply with applicable law. Example methods: SMS, website, IVR phone, in person/paper. Tips: set expectations by category; honor opt-outs; monitor quality rating. — [Get opt-in for WhatsApp](https://developers.facebook.com/documentation/business-messaging/whatsapp/getting-opt-in) (accessed 2026-11-15)
- Must respect block/discontinue/opt-out requests on or off WhatsApp. — [Business Messaging Policy](https://business.whatsapp.com/policy) (Sep 23, 2026)

### Inferences
- Website booking forms and in-shop signup sheets can collect opt-in if they name “Kudo Surf” / KS Boardriders and state messaging categories; keep proof for audits/enforcement.

### Gaps
- Philippines-specific telecom/consent statute mapping was not in Meta docs (must be handled with local counsel — not researched here).

---

## Per-message pricing (from 1 July 2025) and Philippines rates

### Takeaway
**Per-message pricing** replaced conversation-based pricing for all businesses effective **July 1, 2025**. As of **October 1, 2026**, Meta’s current rate cards apply; Philippines (+63) maps to **Rest of Asia Pacific**, not a standalone PH market. Official USD list rates for that region (effective Oct 1, 2026): Marketing **0.0842**, Utility **0.0113**, Authentication **0.0113**, Service **0.0113** (Auth-International n/a).

### Cited Findings
- Effective July 1, 2025: Meta charges on a per-message basis; charges by category–market; only business→user; charge on **delivery** not send. — [Pricing](https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing) (accessed 2026-11-15; reflects Oct 1, 2026 updates)
- Rate cards “effective October 1, 2026” by Messaging account timezone; also linked from WhatsApp Business website platform pricing. — same page; interactive rates: [business.whatsapp.com platform pricing](https://business.whatsapp.com/products/platform-pricing) (accessed 2026-11-15; redirects to whatsappbusiness.com)
- Country mapping: **Philippines (PH) - 63** listed under **Rest of Asia Pacific** (16 markets in that regional bucket as of Oct 1, 2026 docs). — [Pricing § pricing regions / calling codes](https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing) (accessed 2026-11-15)
- Official USD list-rate asset (XLSX served as “USD rates” from the pricing page), effective **October 1, 2026**, row **Rest of Asia Pacific**: Currency USD; Marketing **0.0842**; Utility **0.0113**; Authentication **0.0113**; Authentication-International **n/a**; Service **0.0113**; Meta Business Agent **$2.00 USD / 1 M tokens**. — Meta rate card file linked from [Pricing](https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing) (downloaded 2026-11-15)
- Volume tiers (utility & authentication only), Rest of Asia Pacific USD: Utility list rate **0.0113** for messages 0–150,000/month; Authentication list rate **0.0113** for 0–100,000/month (higher tiers exist in same sheet). — Meta USD volume-tiers asset linked from Pricing page (downloaded 2026-11-15)
- Oct 1, 2026 rate-card note: **Rest of Asia Pacific – Marketing – Increase**. — [Pricing § Prior updates / Effective October 1, 2026](https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing) (accessed 2026-11-15)
- Pricing calendar: Meta may update rates only on quarter starts (Jan/Apr/Jul/Oct 1) with notice rules. — same Pricing page
- Partner PDF rate cards (Gupshup/Salesforce) also showed Rest of Asia Pacific / similar figures historically — **third-party copies**; prefer Meta’s linked rate card above. Gupshup PDF: [USD_July2025.pdf](https://www.gupshup.ai/resources/wp-content/uploads/2025/09/USD_July2025.pdf) (anecdotal/partner copy of Jul 2025 rates; superseded for current billing by Meta Oct 2026 card)

### Inferences
- For Kudo Surf, most **inbound tourist** customers may have non-PH numbers (AU, EU, US, etc.) → billed at **recipient** country/region rates, not shop location. PH locals (+63) → Rest of Asia Pacific rates above.
- Meta Business Agent (Meta’s own agent product) is token-priced separately (~$2/1M tokens); distinct from a third-party support bot sending “Service” messages.

### Gaps
- Full volume-tier ladder beyond list rate for Rest of Asia Pacific not fully transcribed here (only list-rate band confirmed from official sheet).
- Exact “Marketing increase” delta for Rest of Asia Pacific vs Sep 30, 2026 not numerically stated in the prior-updates table (only “Increase”).

---

## Free service conversations and free utility templates inside the window

### Takeaway
**As of Oct 1, 2026**, the July 2025 “utility templates free inside CSW” rule was **ended** (those utility deliveries are billable again). **Service** (non-template) messages are **no longer universally free**: Meta gives **1,000 free service messages per business phone number per month**, then charges list service rates. FEP remains a separate free path (below).

### Cited Findings
- “When Meta does not charge”: (1) messages in an open **free entry point window** (marketing/utility/auth/service free; Meta Business Agent still charged); (2) **first 1,000 service messages each month** per business phone number (no rollover). — [Pricing § When Meta does not charge](https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing) (accessed 2026-11-15)
- Free monthly service tier details effective Oct 1, 2026 12am Messaging-account timezone. — [Pricing § Free tier of monthly service messages](https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing)
- Effective Oct 1, 2026: Meta resumed charging for (a) service messages (free since Nov 1, 2024, now free-tier + paid) and (b) **utility messages sent in an open CSW** (which had been free since July 1, 2025); webhook `pricing_type` for such utility moved from `free_customer_service` to `regular`. — [Pricing § Effective October 1, 2026](https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing)
- Historical (pre-Oct 2026) docs/partners still say “utility in CSW free” — **outdated for current billing** if citing Jul 2025–Sep 2026 rules. Example of older language remains on some mirrored pages; current canonical page is the Oct 2026 Pricing doc above.
- Government/non-profit exemption: service messages can remain free beyond free tier for eligible orgs through Dec 31, 2027 — not applicable to a commercial surf shop. — same Pricing page

### Inferences
- A Chatwoot AI/human support bot that sends many free-form replies can burn the 1,000 free service msgs/month quickly in peak season; then Rest of Asia Pacific service rate **0.0113 USD** (or other market rates) applies per delivered service message.
- Utility templates (order/booking confirmations) are charged even when replying inside the CSW, as of Oct 1, 2026.

### Gaps
- Whether Meta Business Agent volume for Kudo would ever apply depends on adopting Meta’s agent product — not assumed.

---

## Free-entry-point (click-to-WhatsApp ads)

### Takeaway
Click-to-WhatsApp (CTWA) ads / Page CTA can open a **Free Entry Point (FEP)** window after the business responds within the CSW. **Current official pricing docs (Oct 2026) say FEP may remain open for up to 7 days** (not 72 hours). While FEP is open, marketing/utility/auth/service messages are free; Meta Business Agent still charged. Desktop/web CTWA entry is not supported for FEP.

### Cited Findings
- If user messages via CTWA ad on Android/iOS (desktop/web not supported): CSW opens; if business responds within CSW with marketing/utility/auth/service message → that message free and opens FEP from response time; **“The FEP window may remain open for up to 7 days”**; while open, no charge for those categories; Meta Business Agent still charged. — [Pricing § Free entry point window](https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing) (accessed 2026-11-15)
- Older Cloud API pricing language (still present on some `developers.facebook.com/docs/whatsapp/pricing` mirrors/snippets in search) described **72-hour** FEP — **conflicts with current Oct 2026 documentation**. Prefer the Oct 2026 “up to 7 days” language on the current Pricing page for decisions as of 2026-11-15.
- Salesforce partner rate-card PDF still describes 72h FEP — **(anecdotal/partner; outdated vs Meta’s current Pricing page)**. — [Salesforce WA rate card Jul 1 2025](https://www.salesforce.com/en-us/wp-content/uploads/sites/4/assets/pdf/misc/WhatsApp_Business-Messaging-WhatsApp-Rate_Card_Jul_1_2025.pdf)
- FEP is shared across Messaging accounts on the same business phone number. — [Pricing](https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing)

### Inferences
- CTWA for surf lessons/rentals is economically important: respond within 24h to open FEP and keep follow-up templates free for up to 7 days under current docs.

### Gaps
- Exact conditions that **close** FEP early (if any) beyond the “up to 7 days” phrasing were not detailed in the section reviewed.

---

## Messaging limits / tiers (2025–2026; business-portfolio level)

### Takeaway
Messaging limits = max unique WhatsApp user numbers you can deliver to **outside a CSW** in a moving 24h period. Limits are at **business portfolio** level and **shared** across all numbers in the portfolio. New portfolios start at **250**; scale to 2,000 / 10,000 / 100,000 / Unlimited.

### Cited Findings
- Definition and portfolio-level sharing; new portfolios **250**; increases to 2,000 (scaling path), then 10k / 100k / Unlimited via automatic scaling. Updated **May 21, 2026**. Deprecated field `messaging_limit_tier`; use `whatsapp_business_manager_messaging_limit`. — [Messaging Limits](https://developers.facebook.com/documentation/business-messaging/whatsapp/messaging-limits/) (accessed 2026-11-15)
- Scaling paths to 2,000: verify business; partner-led verification; **or** send 2,000 delivered messages outside CSW to unique users in 30 days using **high quality** templates. Then Meta analyzes quality for auto-scaling eligibility. — same
- Automatic scaling criteria after 2,000: high-quality messages across numbers/templates; used ≥ half of current limit in last 7 days → increase one level within 6 hours. — same
- Meta Business Help Center: before scaling, initiate conversations with 250 unique customers per portfolio / 24h; after scaling 2,000 (then auto-scale); also notes phone-number registration caps and display name after scaling. — [Increase your WhatsApp Business message limits](https://www.facebook.com/business/help/531346453015034) (accessed 2026-11-15)
- Partner/Alibaba notice that portfolio-level change started **Oct 7, 2025** — **(partner secondary)**; Meta’s current Messaging Limits page is the primary source for mechanics. — [Alibaba notice](https://www.alibabacloud.com/help/en/chatapp/notice-on-changes-to-whatsapp-messaging-limits) (anecdotal/partner)
- Claim that verified businesses jump straight to 100K in 2026 — found only on BSP blogs (e.g. WhatChimp) — **(anecdotal; not confirmed on Meta Messaging Limits page accessed 2026-11-15)**.

### Inferences
- For a single-number Siargao shop, portfolio-level limits mainly matter after adding more numbers or if quality issues block scaling; start planning business verification early to leave the 250 tier.

### Gaps
- Exact calendar date Meta flipped all accounts from per-number to portfolio-level limits is clearer in partner notices than in the Messaging Limits page body reviewed.

---

## Quality rating

### Takeaway
Both **phone numbers** and **templates** have quality ratings driven by recent user feedback/engagement (blocks, reports, reads). Poor quality can block limit increases and lead to template pause/disable.

### Cited Findings
- Phone Number API: `quality_rating` values **GREEN** (High), **YELLOW** (Medium), **RED** (Low), **NA** (not yet determined); based on how recipients received messages in recent days. — [WhatsApp Business Account Phone Number API](https://developers.facebook.com/documentation/business-messaging/whatsapp/reference/whatsapp-business-phone-number/whatsapp-business-account-phone-number-api) (accessed 2026-11-15)
- Template quality (Updated **Jun 17, 2026**): GREEN / YELLOW / RED / UNKNOWN; affects pacing/pausing; non-APPROVED status blocks sends. — [Template quality rating](https://developers.facebook.com/documentation/business-messaging/whatsapp/templates/template-quality) (accessed 2026-11-15)
- Opt-in doc: systems rate-limit businesses if quality is low for a sustained period; users can stop marketing messages, block, or report. — [Get opt-in](https://developers.facebook.com/documentation/business-messaging/whatsapp/getting-opt-in) (Jun 16, 2026)
- Messaging limits scaling requires high-quality templates / high-quality messaging. — [Messaging Limits](https://developers.facebook.com/documentation/business-messaging/whatsapp/messaging-limits/)

### Inferences
- Broadcast marketing without tight opt-in will hit quality and then messaging limits — more dangerous than underrunning the 1,000 free service msgs.

### Gaps
- Dedicated “About your WhatsApp Business phone number’s quality rating” Help Center article URL used historically returned 404 in this session; rely on API + template-quality docs until Help Center permalink is reconfirmed.

---

## Business verification and display name approval

### Takeaway
**Business verification** is a primary path to raise messaging limits (and unlock further capabilities). **Display names** are required at phone registration; formal display-name verification/approval is tied to reaching higher messaging limits / guidelines review.

### Cited Findings
- Scaling path includes “Verify your business” / partner-led verification. — [Messaging Limits](https://developers.facebook.com/documentation/business-messaging/whatsapp/messaging-limits/) (May 21, 2026)
- Meta Business Help Center guide exists: “How to verify your business in Meta Business Suite” — [Help Center](https://www.facebook.com/business/help/2058515294227817) (accessed 2026-11-15; page title confirmed; full step body not extracted in this pass)
- Display names (Updated **Jun 16, 2026**): must provide display name when registering; can appear in chats after **display name verification**; when you reach a higher messaging limit, display name automatically undergoes verification per guidelines; webhook `phone_number_name_update` with APPROVED/REJECTED; change name ≤10 times / 30 days; after approval, **re-register** phone within 14 days. — [Display names](https://developers.facebook.com/documentation/business-messaging/whatsapp/display-names) (accessed 2026-11-15)
- Help Center also links display name guidelines from that doc.

### Inferences
- For Kudo Surf branding, pick a display name matching the legal/trade name used in Meta Business verification docs to reduce REJECTED risk.

### Gaps
- Exact document checklist Meta requires for PH business verification (IDs, DTI/SEC papers) not pulled from Help Center body in this pass.

---

## Coexistence with WhatsApp Business app (same number)

### Takeaway
**Coexistence** (official docs: “Onboard WhatsApp Business app users”) lets an existing WhatsApp Business **app** number also use **Cloud API** via Embedded Signup: high-volume API messaging + continued 1:1 app messaging, with history sync. Fixed API throughput **20 messages/second**. Many app features stop syncing to API; broadcast lists disabled on app after onboarding.

### Cited Findings
- After onboarding, customer can send high volumes via partner app and still send 1:1 via WhatsApp Business app; WhatsApp keeps messaging history in sync. — [Onboard WhatsApp Business app users](https://developers.facebook.com/documentation/business-messaging/whatsapp/embedded-signup/onboarding-business-app-users) (accessed 2026-11-15)
- Requirements: Business app **≥ 2.24.17**; implementer must be Solution Partner or Tech Provider; webhooks; Embedded Signup with session logging. — same
- Limitations: coexistence numbers have **fixed throughput of 20 mps**. — same
- Pricing: app-sent messages remain **free**; Cloud API messages use Cloud API pricing. — same
- Feature comparison (official table): 1:1 chats mirrored; last **6 months** history syncable; contacts sync; **groups not synced**; disappearing / view-once / live location **disabled** on 1:1 after onboarding; **broadcast lists disabled** (no new; existing read-only); voice/video calls, catalog/orders/status, marketing/greeting/away/quick replies/labels, business profile edits, **Channels** — not supported on Cloud API side (app may keep some locally). — same
- Linked devices: up to 4 companions; Windows & WearOS unsupported; all companions unlinked at onboarding then can re-link supported ones. — same
- Partner must start contacts/history sync within **24 hours** of onboarding or customer must offboard and redo flow. — same
- Meta blog announcing API solutions for Business app users: [Mar 19, 2025](https://developers.facebook.com/blog/post/2025/03/19/introducing-api-solutions-for-whatsapp-business-users-launched/) (accessed via search 2026-11-15)
- **Country exclusions:** Official Meta coexistence doc reviewed does **not** list “unavailable in Nigeria/South Africa.” Infobip partner docs claim onboarding “currently not supported for numbers registered in Nigeria and South Africa” and “max 4 coexistence WABAs per portfolio” — **(anecdotal/partner; verify with Meta/BSP for PH — PH not listed as excluded there)**. — [Infobip coexistence](https://www.infobip.com/docs/whatsapp/manage-integration/coexistence)

### Inferences
- Viable path for Kudo Surf if James wants to keep phone-app chats while Chatwoot/API runs the bot — expect broadcast-list loss on the app and 20 mps cap (usually fine for a shop).
- Cannot convert an **already API-only** number “back” into coexistence per multiple BSPs — **(partner consensus; confirm with chosen BSP)**.

### Gaps
- Official Meta confirmation of country availability matrix for coexistence (beyond partner claims) not found on the Meta page reviewed.

---

## WhatsApp Business Messaging Policy & Commerce Policy (surf-shop relevance)

### Takeaway
Core messaging policy covers quality experience, opt-in, templates/CSW, **automation + human escalation paths**, data rules, and prohibited goods. Typical surf retail (boards, apparel, lessons, bookings) is not on the prohibited list; avoid alcohol/tobacco promos, weapons, drugs, adult content, MLM, etc. Commerce/catalog features also inherit Meta Commerce Policy restrictions.

### Cited Findings
- Policy last updated **September 23, 2026**; covers Business App + Business Platform. — [WhatsApp Business Messaging Policy](https://business.whatsapp.com/policy) (accessed 2026-11-15)
- Automation allowed in 24h window **but** must have prompt, clear, direct escalation paths: In-Chat Human Agent transfer; Phone; Email; Web support; In-store visits; or Support form. — same §2
- Prohibited/restricted goods & services include: firearms; alcohol and tobacco; drugs; medical/healthcare products; endangered species; live animals (excl. livestock); hazardous goods; currencies/ICOs; body parts; fraudulent/deceptive models; real-money gambling; adult products/services; dating; MLM; payday loans/debt collection/bail bonds — regardless of local licenses. — same §4
- If using Catalogs/commerce experiences for goods prohibited by **Meta Commerce Policy**, Meta may restrict WhatsApp for Business. — same §4
- Meta Commerce Policy (policies center) prohibits commerce content promoting drugs/drug paraphernalia, hazardous goods/materials, tobacco, counterfeits, human trafficking/sexual services, etc. — [Meta Commerce Policy / policies_center/commerce](https://www.facebook.com/policies_center/commerce) (accessed 2026-11-15; page language localized)
- Regulated verticals (alcohol, OTC drugs, etc.) have limited country allow-lists for Platform messaging; **Philippines appears on OTC drugs allow-list** in the policy page excerpt — still must follow local law; **alcohol/tobacco remain generally prohibited** for messaging under §4 unless an exception chart applies. — [Business Messaging Policy §5](https://business.whatsapp.com/policy)

### Inferences
- Selling surfboards, wax, rashguards, lessons, transfers: OK under these lists. Do **not** promote alcohol packages, tobacco, CBD/drugs, or adult content on WA. Counterfeit branded surf gear would violate Commerce Policy.

### Gaps
- Full English dump of every Commerce Policy category line was not captured (page returned localized text); use Meta’s English Commerce Policy UI for final checklist before launching catalog.

---

## AI provider rules (effective 15 Jan 2026) vs business-specific support bot

### Takeaway
Meta’s terms ban **AI Providers** from using WhatsApp Business Platform to offer **general-purpose** AI assistants when that AI is the **primary** product. A **business-specific** support/sales bot for Kudo Surf is the intended Business API use case and is **not** the banned pattern — but the Business Messaging Policy still requires **human escalation paths**. Official announcement surfaces: Meta Terms §4.7; AI Providers pricing docs referencing the Jan 15, 2026 ToS update; TechCrunch/OpenAI confirmations of the Jan 15, 2026 cutover for ChatGPT-on-WA.

### Cited Findings
- **Official terms (§4.7 AI Providers):** “Providers and developers of artificial intelligence or machine learning technologies, including but not limited to large language models, generative artificial intelligence platforms, general-purpose artificial intelligence assistants, or similar technologies as determined by Meta in its sole discretion (“AI Providers”), are strictly prohibited from accessing or using the WhatsApp Business Platform… when such technologies are the **primary (rather than incidental or ancillary)** functionality being made available for use… provided, however, that such technologies may be made available to businesses in certain countries as set forth here.” May retain AI Provider as Solution Provider with restrictions on training on WhatsApp Business Platform Data (exclusive fine-tune exception). — [Meta Terms for WhatsApp Business Platform](https://www.facebook.com/legal/Meta-Terms-for-WhatsApp-Business-Platform) (accessed 2026-11-15; also linked from whatsapp.com/legal/business-solution-terms)
- **AI Providers pricing doc** (Updated **Oct 15, 2026**): “Effective January 15, 2026, WhatsApp’s Terms of Service update — ‘AI Providers’ are only permitted to offer general-purpose AI assistants on the WhatsApp Business Platform where Meta is legally required to permit this use case.” Explicitly: this does **NOT** change how Meta charges **all other businesses**; those still follow main pricing (including free tier mechanics for service). — [New pricing policy for AI Providers](https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing/ai-providers) (accessed 2026-11-15)
- **Human escalation (all businesses using automation):** must offer prompt escalation paths (in-chat human transfer, phone, email, web, in-store, or form). — [Business Messaging Policy §2](https://business.whatsapp.com/policy) (Sep 23, 2026)
- Press confirmation: TechCrunch reports Meta confirmed to them that businesses using AI for customer service (e.g. travel company support bot) are **not** barred; ban targets distributing general-purpose chatbots via Business API; terms effective **Jan 15, 2026**. — [TechCrunch, Oct 18, 2025 / update Jan 15, 2026](https://techcrunch.com/2025/10/18/whatssapp-changes-its-terms-to-bar-general-purpose-chatbots-from-its-platform/) **(journalism summarizing Meta; use Terms as primary)**
- OpenAI: ChatGPT unavailable on WhatsApp after Jan 15, 2026 due to WhatsApp policy/terms change. — [OpenAI notice](https://openai.com/index/chatgpt-whatsapp-transition/)
- Regulatory carve-outs (Italy, Brazil, later Türkiye, etc.) for general-purpose AI Providers are documented on the AI Providers pricing page — irrelevant to a PH surf-shop support bot that is not an AI Provider product. — [AI Providers pricing](https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing/ai-providers)

### Inferences
- Kudo Surf’s Chatwoot Agent Bot that answers shop FAQs and hands off to James/staff fits “incidental/ancillary AI for a business,” not “primary general-purpose AI product.” Still implement: clear bot disclosure (best practice), and at least one of the required escalation paths (in-chat human handoff is the natural fit).
- Do not let the BSP/LLM vendor train shared foundation models on WhatsApp thread data unless exclusive fine-tune terms are met (§4.7).

### Gaps
- Meta did not publish a separate “blog post titled AI chatbot ban” in the materials fetched; the binding text is **Terms §4.7** + AI Providers developer page. TechCrunch is secondary confirmation of effective date and Meta spokesperson framing.

---

## Cross-cutting notes for report writer

1. Prefer URLs under `developers.facebook.com/documentation/business-messaging/whatsapp/…` and `business.whatsapp.com/policy` as of **2026-11-15**.
2. **Pricing gotcha:** July 2025 “utility free in CSW / service free” lore is **obsolete after Oct 1, 2026**.
3. **FEP gotcha:** use **up to 7 days** from current Pricing page; treat “72h FEP” as historical/partner-stale unless Meta reverts.
4. **PH rates:** use **Rest of Asia Pacific** official Oct 1, 2026 USD card — not a dedicated “Philippines” row.
5. Mark Infobip/Gupshup/Salesforce/WhatChimp figures as partner unless mirrored on Meta.
