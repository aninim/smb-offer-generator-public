# WhatsApp Business Platform (Cloud API) rules — Philippines / Siargao surf shop

**Access date:** 2026-11-15  
**Scope:** Cloud API / Business Platform policy, pricing, limits, coexistence, AI rules. Dense official-source notes. No invented figures; calculator/API rates labeled as retrieved from Meta’s official pricing endpoint on access date.

---

## 1. 24h customer service window

### Takeaway
A user message or call opens a 24-hour customer service window (CSW); each new user message/call resets it. Inside the CSW you may send non-template “service” messages; outside it you may only send approved template messages (marketing / utility / authentication).

### Cited Findings
- When a WhatsApp user messages or calls the business, a 24-hour customer service window starts; if the user messages or calls again before expiry, the timer resets to 24 hours. — [Pricing (developer docs)](https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing); [Send messages / service messages](https://developers.facebook.com/documentation/business-messaging/whatsapp/messages/send-messages/)
- While the window is open, businesses can send non-template service message types; when it closes, only pre-approved template messages can be sent. — [Send messages](https://developers.facebook.com/documentation/business-messaging/whatsapp/messages/send-messages/)
- WhatsApp Business Messaging Policy: you may reply without a Message Template within the 24-hour customer service window; outside it, only approved Message Templates. — [WhatsApp Business Messaging Policy](https://www.whatsapp.com/legal/business-policy) (Last updated: September 23, 2026)
- You may only send messages to users who have opted in. — [Pricing](https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing); [Business Messaging Policy](https://www.whatsapp.com/legal/business-policy)
- Known issue noted in docs: in rare cases you may receive a user message but be unable to respond within the CSW. — [Send messages](https://developers.facebook.com/documentation/business-messaging/whatsapp/messages/send-messages/)

### Inferences
- For a Siargao surf shop, booking questions, board rental availability, and reply threads are free-form only while a guest’s CSW is open; proactive outreach after the window needs an approved template.

### Gaps
- Exact list of all allowed non-template message types lives in the send-messages docs and was not exhaustively recopied here.

---

## 2. Template categories: marketing / utility / authentication

### Takeaway
Templates are categorized as Marketing, Utility, or Authentication; category drives when/how you can message outside a CSW and what you are charged. Miscategorized utility content can be auto-reclassified to marketing.

### Cited Findings
- Message templates can be categorized as: **Marketing** (awareness → sales / retargeting); **Utility** (follow up on user actions/requests; typically user-triggered); **Authentication** (verify identity). — [Template categorization](https://developers.facebook.com/documentation/business-messaging/whatsapp/templates/template-categorization)
- Marketing guidelines include sales, offers, coupons, product recommendations, and **mixed content** (e.g., order update + promo) as marketing. — [Template categorization](https://developers.facebook.com/documentation/business-messaging/whatsapp/templates/template-categorization)
- Utility templates must be **non-promotional** (no promotional/persuasive intent) and typically triggered by a user action/request; essential/critical use cases are enumerated in the same guide. — [Template categorization](https://developers.facebook.com/documentation/business-messaging/whatsapp/templates/template-categorization)
- Only authentication templates may send one-time passcodes for identity verification; marketing and utility cannot be used for that purpose. — [Template categorization](https://developers.facebook.com/documentation/business-messaging/whatsapp/templates/template-categorization)
- Effective April 9, 2025: if you select UTILITY but WhatsApp determines MARKETING, the template is approved as MARKETING; `allow_category_change` to marketing is now default behavior. — [Template categorization](https://developers.facebook.com/documentation/business-messaging/whatsapp/templates/template-categorization)
- Automatic category updates: recurring process since July 1, 2024; typically 1-day advance notice before utility→marketing updates; as of April 16, 2025, businesses warned for categorization abuse get **no** 24-hour notice. — [Template categorization](https://developers.facebook.com/documentation/business-messaging/whatsapp/templates/template-categorization)
- Platform policy: initiate conversations outside the CSW only with approved Message Templates used for their designated purpose; Meta may review, approve, pause, or reject templates anytime. — [Business Messaging Policy](https://www.whatsapp.com/legal/business-policy)
- Business site category blurbs: Marketing = offers/promos/abandoned cart etc.; Utility = typically triggered by user action, non-promotional; Authentication = OTPs; Service = responses in the 24h window via agent or conversational AI. — [Business Platform Pricing](https://business.whatsapp.com/products/platform-pricing)

### Inferences
- Surf-shop “session deal / board sale / lesson promo” = marketing templates. “Booking confirmation / pickup reminder / payment receipt” = utility only if strictly non-promotional. Login/OTP for a customer portal = authentication.

### Gaps
- Full utility “essential/critical” use-case table was not fully transcribed; see the categorization PDF linked from the docs.

---

## 3. Opt-in requirements

### Takeaway
Opt-in is mandatory before messaging: recipient must have given a mobile number **and** confirmed they want subsequent messages/calls from that business. Opt-in may be general (not WhatsApp-specific) if local law is followed (per Nov 2024 policy update described in Meta docs).

### Cited Findings
- Businesses are required to obtain opt-in before messaging; per the November 2024 WhatsApp Business Messaging Policy update, opt-in can be general and not specifically for WhatsApp, as long as businesses comply with all local laws. — [Get opt-in for WhatsApp](https://developers.facebook.com/docs/whatsapp/overview/getting-opt-in/) (Updated: Jun 16, 2026)
- Contact allowed if: (a) person gave mobile phone number; and (b) business received opt-in confirming they wish to receive subsequent messages or calls from that business. — [Get opt-in](https://developers.facebook.com/docs/whatsapp/overview/getting-opt-in/); [Business Messaging Policy §1](https://www.whatsapp.com/legal/business-policy)
- Requirements when obtaining opt-in: clearly state the person is opting in to receive communication from the business; clearly state the business’s name; comply with applicable law. Method is up to the business if those requirements and local law are met. — [Get opt-in](https://developers.facebook.com/docs/whatsapp/overview/getting-opt-in/)
- Example supported methods: SMS, website, phone/IVR, in person or on paper. — [Get opt-in](https://developers.facebook.com/docs/whatsapp/overview/getting-opt-in/)
- Tips: opt-in covering message categories (order updates, offers, recommendations) or separate opt-in by category; clear opt-out instructions and honor them; monitor quality rating when rolling out new opt-in methods. — [Get opt-in](https://developers.facebook.com/docs/whatsapp/overview/getting-opt-in/); [Business Messaging Policy — Best Practices for Opt-In](https://www.whatsapp.com/legal/business-policy)
- Must respect all requests (on or off WhatsApp) to block, discontinue, or opt out, including removing the person from contacts. — [Business Messaging Policy](https://www.whatsapp.com/legal/business-policy)
- Policy also requires username **or** phone number in the contact condition wording: “they have given you their mobile phone number or username” **and** opt-in. — [Business Messaging Policy](https://www.whatsapp.com/legal/business-policy)

### Inferences
- A Siargao shop should collect explicit consent (web form / in-store / booking flow) naming the shop and message types (e.g., booking updates vs promos), and honor opt-outs—especially for marketing.

### Gaps
- Philippines-specific statutory consent overlay (e.g., Data Privacy Act) not researched here; Meta defers to applicable local law.

---

## 4. Per-message pricing (effective 1 July 2025) and Philippines rates

### Takeaway
Per-message pricing replaced conversation-based pricing on **1 July 2025**. Charges apply on **delivery**, by template category × recipient market (country calling code). Philippines (+63) is mapped to **Rest of Asia Pacific (APAC)**, not a standalone PH rate card row. Official interactive rates retrieved 2026-11-15 from Meta’s pricing API.

### Cited Findings
- Effective July 1, 2025, Meta charges on a per-message basis; charged when a template message is delivered; rates vary by template category and recipient country calling code. Conversation-based pricing is deprecated. — [Pricing](https://developers.facebook.com/docs/whatsapp/pricing/); [Pricing (business-messaging docs)](https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing)
- Meta does not charge for messages from users to businesses. — [Pricing](https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing)
- Philippines (PH) calling code **63** is listed under **Rest of Asia Pacific**. — [Pricing — country calling codes](https://developers.facebook.com/docs/whatsapp/pricing/); [Pricing](https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing)
- Official public rate explorer: [Business Platform Pricing](https://business.whatsapp.com/products/platform-pricing#rates). Developer pages also link currency-specific “list rates (CSV) / volume tiers (CSV) / PDF” rate cards (USD and others); direct CSV URLs are not exposed as plain hrefs in the fetched HTML (labels only). — [Pricing](https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing); [Pricing (legacy path)](https://developers.facebook.com/docs/whatsapp/pricing/)
- **APAC / Rest of Asia Pacific — USD rates retrieved 2026-11-15** from Meta’s official calculator API `https://whatsappbusiness.com/wp-json/wab/v1/pricing?market=APAC&currency=USD&category=…` (same backend as [business.whatsapp.com pricing](https://business.whatsapp.com/products/platform-pricing)):
  - **Marketing:** list rate **0.0842** USD per delivered message; no volume tiers in response.
  - **Utility:** list rate **0.0113** USD; volume tiers: 0–150000 @ 0.0113; 150001–1000000 @ 0.0107; 1000001–4000000 @ 0.0102; 4000001–25000000 @ 0.0096; 25000001–50000000 @ 0.009; 50000001+ @ 0.0085.
  - **Authentication:** list rate **0.0113** USD; volume tiers: 0–100000 @ 0.0113; 100001–300000 @ 0.0107; 300001–1000000 @ 0.0102; 1000001–10000000 @ 0.0096; 10000001–20000000 @ 0.009; 20000001+ @ 0.0085.
  - **Service:** quote **0.0113** USD; empty `tier_list`.
  — Source: Meta WAB pricing API via [platform-pricing](https://business.whatsapp.com/products/platform-pricing) (access date 2026-11-15)
- Volume tiers apply to utility and authentication only; messages aggregated at business portfolio level; only charged messages count toward tiers. — [Pricing](https://developers.facebook.com/docs/whatsapp/pricing/)
- **Service / non-template messages — timeline conflict to note:**
  - Service conversations became free for all businesses effective **November 1, 2024**. — [Pricing changelog](https://developers.facebook.com/docs/whatsapp/pricing/)
  - Utility templates delivered **within an open CSW** became free as of **July 1, 2025** (per older pricing explainer still published). — [Pricing](https://developers.facebook.com/docs/whatsapp/pricing/)
  - AI Providers pricing page (Updated: **Oct 15, 2026**): “Meta resumed charging for these [service] messages on a per-message basis as of **October 1, 2026** for all businesses.” — [AI Providers pricing](https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing/ai-providers)
  - Non-template / upcoming pricing doc describes charging for service messages and for utility messages inside the CSW effective **October 1, 2026**, with a **1,000 free service messages per month per business phone number** (no rollover). — [Non-template messages pricing](https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing/non-template-messages.md); [Pricing](https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing)
  - Marketing page copy on [business.whatsapp.com/products/platform-pricing](https://business.whatsapp.com/products/platform-pricing) still states Meta does not charge for service messages or for utility messages sent in response to users — **conflicts** with Oct 2026 developer docs above.
- Free entry point: all messages free for 72 hours when FEP window is open (see Q5). — [Pricing](https://developers.facebook.com/docs/whatsapp/pricing/)

### Inferences
- For PH (+63) recipients, use **Rest of Asia Pacific** rates, not a PH-named row. As of 2026-11-15 (after Oct 1, 2026), treat service charging + 1,000 free service msgs/phone/month as the current developer-documented model, while noting marketing-site copy still says “free service.”

### Gaps
- Standalone “Philippines” named rate row: **not published**; PH is regionalized under Rest of Asia Pacific.
- Direct downloadable USD CSV/PDF URLs could not be captured as plain links from HTML (button labels only); use the [interactive rate card](https://business.whatsapp.com/products/platform-pricing#rates) or developer rate-card section.
- Whether utility-inside-CSW is billable vs free on 2026-11-15 remains **ambiguous** across Meta pages (developer Oct-2026 docs vs business.whatsapp.com marketing copy vs older pricing explainer). Mark operational assumption carefully.

---

## 5. Free-entry-point 72h (Click-to-WhatsApp ads)

### Takeaway
If a user messages via a Click-to-WhatsApp ad or Facebook Page CTA (Android/iOS apps only), responding within 24 hours opens a **72-hour Free Entry Point (FEP)** window during which delivered messages are not charged—but CSW rules for non-templates still apply independently.

### Cited Findings
- If a WhatsApp user messages via a Click to WhatsApp Ad or Facebook Page Call-to-Action button using Android or iOS (desktop/web not supported): a normal 24h CSW opens; if you respond within 24 hours with any message type, that response is free and an FEP window opens from the time you responded. — [Pricing — Free entry point windows](https://developers.facebook.com/docs/whatsapp/pricing/)
- FEP windows remain open **72 hours**; while open, any message type can be sent at no charge; however the CSW is independent—if CSW closes, only templates can be sent (still free under FEP). — [Pricing](https://developers.facebook.com/docs/whatsapp/pricing/)
- Business site: when customers message from an ad that clicks to WhatsApp or Facebook Page CTA, for the following 3 days (72 hours), messages are not charged. — [Business Platform Pricing](https://business.whatsapp.com/products/platform-pricing)
- FEP is tracked per business–user pair / phone number; Messaging accounts sharing a phone number share the FEP window. — [Pricing](https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing)
- Under deprecated conversation-based model docs (historical): FEP conversation lasts 72 hours and closes other open conversations; same Android/iOS + respond-within-24h rules. — [Conversation-based pricing (Deprecated)](https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing/conversation-based-pricing)

### Inferences
- CTWA campaigns for a Siargao shop create a 3-day free messaging window if the shop replies within a day—useful for booking conversion—but free-form replies still need an open CSW.

### Gaps
- None material for mechanics; ad product setup details outside scope.

---

## 6. Messaging limits / tiers (2025–2026), including business-portfolio level

### Takeaway
Messaging limits are **business-portfolio level** (shared across all phone numbers): max unique users you can message **outside a CSW** in a moving 24 hours. New portfolios start at **250**, then 2,000 / 10,000 / 100,000 / Unlimited via scaling paths and automatic scaling.

### Cited Findings
- Definition: maximum unique WhatsApp user phone numbers your business can deliver messages to, outside a CSW, within a moving 24-hour period. — [Messaging Limits](https://developers.facebook.com/documentation/business-messaging/whatsapp/messaging-limits/) (Updated: May 21, 2026); also [docs/whatsapp/messaging-limits](https://developers.facebook.com/docs/whatsapp/messaging-limits) (Updated: Nov 26, 2025)
- Limits calculated/set at **business portfolio level** and shared by all business phone numbers; one number can consume the whole portfolio capability. — [Messaging Limits](https://developers.facebook.com/documentation/business-messaging/whatsapp/messaging-limits/)
- Newly created business portfolios: limit **250**; can increase to **2,000** (scaling path), then **10,000**, **100,000**, **Unlimited** via automatic scaling. — [Messaging Limits](https://developers.facebook.com/documentation/business-messaging/whatsapp/messaging-limits/)
- Scaling paths to 2,000: verify business; or partner-led verification; or send 2,000 delivered messages outside CSWs to unique users within a 30-day moving period using high-quality-rated templates—then Meta analyzes quality for auto-scale eligibility. — [Messaging Limits](https://developers.facebook.com/documentation/business-messaging/whatsapp/messaging-limits/)
- Automatic scaling (after 2,000): high-quality messages across numbers/templates **and** utilized at least half of current limit in last 7 days → increase one level within 6 hours. — [Messaging Limits](https://developers.facebook.com/documentation/business-messaging/whatsapp/messaging-limits/)
- API field `messaging_limit_tier` deprecated; use `whatsapp_business_manager_messaging_limit` (example value `TIER_250`). — [Messaging Limits](https://developers.facebook.com/documentation/business-messaging/whatsapp/messaging-limits/)
- Meta Business Help: before scaling — initiate with 250 unique customers per portfolio / 24h, unlimited customer-initiated, register up to two phone numbers; after scaling — 2,000 unique / 24h (then auto-scale), up to 20 phone numbers, display business name in chats (additional notes on that Help page). — [Increase your WhatsApp Business message limits](https://www.facebook.com/business/help/531346453015034)
- Docs also link “Upcoming changes to messaging limits” and “Per-user marketing template limits” as related. — [Messaging Limits nav](https://developers.facebook.com/documentation/business-messaging/whatsapp/messaging-limits/)

### Inferences
- A small surf shop on a new portfolio should expect a 250 unique-user/day business-initiated cap until verification/quality scaling; customer-initiated chats are not what this limit counts.

### Gaps
- Full text of “Upcoming changes to messaging limits” page not fetched in this pass.
- Exact date the portfolio-level change took effect is widely reported as around Oct 2025 in partner blogs (**anecdotal** unless confirmed on Meta’s upcoming-changes page).

---

## 7. Quality rating

### Takeaway
Phone-number quality (GREEN/YELLOW/RED/NA) reflects recent recipient experience; template quality is separately rated (High/Medium/Low) and can pause templates. Low quality can constrain messaging via rate limits / status.

### Cited Findings
- Phone number `quality_rating`: **GREEN** (High), **YELLOW** (Medium), **RED** (Low), **NA** (not yet determined). Based on how recipients have been receiving messages in recent days. — [WhatsApp Business Account Phone Number API](https://developers.facebook.com/documentation/business-messaging/whatsapp/reference/whatsapp-business-phone-number/whatsapp-business-account-phone-number-api); [Business phone numbers](https://developers.facebook.com/documentation/business-messaging/whatsapp/business-phone-numbers/phone-numbers)
- Business phone numbers have a status reflecting quality rating and messaging limit; must be **CONNECTED** to send/receive via API. Status visible in WhatsApp Manager → Account tools → Phone numbers. — [Business phone numbers](https://developers.facebook.com/documentation/business-messaging/whatsapp/business-phone-numbers/phone-numbers)
- Help Center: template quality rating based on how messages were received in a rolling past-24-hours window; Green/Yellow/Red; low quality can move template to Flagged/Disabled with email notification; Flagged may return to Approved after 7 continuous days of high/medium quality. — [About Your WhatsApp Business Message Template’s Quality Rating](https://www.facebook.com/business/help/766346674749731)
- Template fundamentals: quality rating evaluates templates based on usage, customer feedback, and engagement; statuses include Active–Low Quality and Paused due to recurring negative feedback / low read rates. — [Template fundamentals / guidelines](https://developers.facebook.com/docs/whatsapp/message-templates/guidelines/)
- Opt-in docs: systems will rate-limit businesses if quality is low for a sustained period; users can stop marketing messages, block, or report. — [Get opt-in](https://developers.facebook.com/docs/whatsapp/overview/getting-opt-in/)
- Business Messaging Policy: systems may limit messages/calls based on user feedback; significant negative feedback can limit or remove access. — [Business Messaging Policy §7](https://www.whatsapp.com/legal/business-policy)

### Inferences
- Marketing blasts with weak opt-in are the main quality risk for a surf shop; utility booking updates are safer if expected.

### Gaps
- Full Help Center mapping of Connected / Flagged / Restricted / Disabled phone statuses not fully transcribed here (linked from phone-numbers docs).

---

## 8. Business verification; display name approval

### Takeaway
Business verification unlocks scaling and Official Business Account (OBA) eligibility. Display names are reviewed (`name_status` / webhook outcomes); approved display name is required for OBA and is part of normal phone-number setup.

### Cited Findings
- Messaging-limit scaling paths include **Verify your business** or partner-led verification. — [Messaging Limits](https://developers.facebook.com/documentation/business-messaging/whatsapp/messaging-limits/); [Help Center — increase limits](https://www.facebook.com/business/help/531346453015034)
- OBA eligibility: comply with Business Messaging Policy; registered on platform ≥30 days; **business portfolio verified** via Business Verification; phone has two-step verification; **display name approved**. Not granted to employees, test accounts, or WhatsApp Business **app** phone numbers. — [Official Business Accounts](https://developers.facebook.com/documentation/business-messaging/whatsapp/official-business-accounts)
- Must provide display name when registering a business phone number; appears on profile and can appear at top of chats/chat list under conditions. — [Business phone numbers](https://developers.facebook.com/documentation/business-messaging/whatsapp/business-phone-numbers/phone-numbers)
- `name_status` values: APPROVED, AVAILABLE_WITHOUT_REVIEW, DECLINED, EXPIRED, PENDING_REVIEW, NONE. — [Phone Number API](https://developers.facebook.com/documentation/business-messaging/whatsapp/reference/whatsapp-business-phone-number/whatsapp-business-account-phone-number-api); [Business phone numbers](https://developers.facebook.com/documentation/business-messaging/whatsapp/business-phone-numbers/phone-numbers)
- `phone_number_name_update` webhook outcomes include APPROVED, DEFERRED, PENDING, REJECTED; rejection reasons include NAME_FORMAT_UNACCEPTABLE, NAME_NOT_CONSISTENT, NAME_EMPLOYEE_ISSUE, etc.; edit via WhatsApp Manager. — [phone_number_name_update](https://developers.facebook.com/documentation/business-messaging/whatsapp/webhooks/reference/phone_number_name_update)
- Newly edited display names must undergo review again. — [Business customer support — Display names](https://developers.facebook.com/documentation/business-messaging/whatsapp/solution-providers/support/business-customer-support/)

### Inferences
- Siargao shop should pick a display name consistent with brand (e.g., shop name as used publicly), complete Meta Business Verification early to unlock higher messaging limits / OBA path.

### Gaps
- Full Display names guidelines page body did not render via fetch in this session; use linked Display names doc from phone-numbers page.
- Exact Business Verification document checklist not re-fetched beyond Help Center / eligibility references.

---

## 9. Coexistence with WhatsApp Business app on the same number

### Takeaway
“Coexistence” (Embedded Signup for Business app users) lets the same number stay on the WhatsApp Business **app** while connecting to Cloud API: 1:1 chats and contacts can sync; groups/broadcasts and several app features do not. Throughput fixed at **20 mps**. History sync window is **24 hours** after onboarding; history up to **180 days** (media assets only for last **14 days**). Primary device inactivity ~**14 days** can disconnect.

### Cited Findings
- Businesses can onboard existing WhatsApp Business app account/phone to Cloud API; still send one-to-one via the app; WhatsApp keeps messaging history between apps in sync. — [Onboard WhatsApp Business app users (Coexistence)](https://developers.facebook.com/documentation/business-messaging/whatsapp/embedded-signup/onboarding-business-app-users/)
- Numbers in use with both Business app and Cloud API have fixed throughput of **20 mps**. — [Coexistence docs](https://developers.facebook.com/documentation/business-messaging/whatsapp/embedded-signup/onboarding-business-app-users/)
- Feature matrix (post-onboarding): **1:1 chats** supported; messages mirrored; most recent **6 months** of chats can be synchronized (doc table). **Contacts** sync supported. **Group chats** not synchronized. **Disappearing messages** turned off for 1:1; not supported on API. View-once and live location disabled for 1:1; not supported. **Broadcast lists** disabled (existing become read-only); not supported on API. Business tools (catalog, orders, status), messaging tools (greeting/away/quick replies/labels), business profile edits, Channels: no change on app side / **not supported** on Cloud API per table. Voice/video calls: no change (app). — [Coexistence docs](https://developers.facebook.com/documentation/business-messaging/whatsapp/embedded-signup/onboarding-business-app-users/)
- After onboarding, partner has **24 hours** to synchronize messaging history (and contacts); otherwise customer must be offboarded and redo the flow. — [Coexistence docs](https://developers.facebook.com/documentation/business-messaging/whatsapp/embedded-signup/onboarding-business-app-users/)
- History webhooks: if shared, messages within **180 days** of onboarding; group chats excluded; media asset IDs only for media within **14 days** of onboarding. — [Coexistence docs — History](https://developers.facebook.com/documentation/business-messaging/whatsapp/embedded-signup/onboarding-business-app-users/)
- App-sent messages trigger `smb_message_echoes` webhooks for partners to mirror. — [Coexistence docs](https://developers.facebook.com/documentation/business-messaging/whatsapp/embedded-signup/onboarding-business-app-users/)
- Disconnect reasons include `PRIMARY_INACTIVITY` (primary device inactive ~**14 days**), `COMPANION_INACTIVITY` (~30 days), change number, downgrade to consumer app, etc. — [Coexistence docs](https://developers.facebook.com/documentation/business-messaging/whatsapp/embedded-signup/onboarding-business-app-users/)

### Inferences
- Suitable if the Siargao owner wants to keep answering from the phone app while a BSP/CRM uses Cloud API—accepting loss of broadcast lists and no group sync, plus 20 mps cap and needing to open the primary app regularly.

### Gaps
- Official docs fetched do **not** list a country allowlist/blocklist for coexistence; country availability **unverified** beyond “feature exists in Cloud API Embedded Signup.”
- “6 months” sync in feature table vs “180 days” in history webhook section—both official; treat as the same ~180-day window unless Meta clarifies.

---

## 10. Business Messaging Policy & Commerce Policy — surf shop relevance

### Takeaway
A typical surf shop (boards, lessons, apparel, bookings) is generally within allowed commerce, but must follow opt-in, accurate profile, no prohibited verticals, and Meta Commerce Policy if using Catalog/payments. Alcohol messaging is allowed in **Philippines** under regulated-vertical rules on the **Business Platform** (with age/geo gating); still prohibited on the Business **App** for regulated verticals and for commerce features selling regulated goods.

### Cited Findings
- Business Messaging Policy last updated **September 23, 2026**; applies to Business App, Business Platform, and other WhatsApp for Business offerings. — [Business Messaging Policy](https://www.whatsapp.com/legal/business-policy)
- Quality experience: accurate profile with support contact + email/website/phone; no impersonation; opt-in rules; honor opt-outs. — [Business Messaging Policy §1](https://www.whatsapp.com/legal/business-policy)
- Platform-specific: templates only to initiate outside CSW; automation allowed in 24h window **but** must have prompt, clear, direct escalation paths (in-chat human agent, phone, email, web support, in-store, or support form). — [Business Messaging Policy §2](https://www.whatsapp.com/legal/business-policy)
- Data: necessary notices/consents; don’t use WhatsApp-derived data (other than thread content) to build profiles beyond supporting messaging; don’t share/ask for full payment card numbers, financial account numbers, personal ID numbers, or other sensitive identifiers. — [Business Messaging Policy §3](https://www.whatsapp.com/legal/business-policy)
- Prohibited organizations/uses include illegal products/services and a long restricted list: firearms; alcohol and tobacco; drugs; medical/healthcare products; endangered species; live non-endangered animals (excl. livestock); hazardous goods; currencies/ICOs/binary options; body parts/fluids; fraudulent/misleading models; real-money gambling/gaming; adult products/services; dating; MLM; payday loans/debt collection/bail bonds—**irrespective of local licenses**—plus discrimination and offensive content bans. — [Business Messaging Policy §4](https://www.whatsapp.com/legal/business-policy)
- **Exceptions (Regulated Verticals)** on Business Platform only, limited countries, with extra requirements (age ≥18 targeting, licenses, geo gating). Alcohol allowed countries **include Philippines**. OTC drugs allowed countries also **include Philippines**. Online gambling allowed countries list does **not** include Philippines in the fetched excerpt (AU, JP, CO, MX, PE). Regulated vertical messaging **prohibited on WhatsApp Business App**; commerce experiences to buy/sell regulated verticals prohibited. — [Business Messaging Policy §5](https://www.whatsapp.com/legal/business-policy)
- If using Catalogs or other commerce experiences, must comply with **Meta Commerce Policy**; WhatsApp is not responsible for transactions/taxes. — [Business Messaging Policy — Commerce Features](https://www.whatsapp.com/legal/business-policy)
- Meta Commerce Policy (English): commerce content on WhatsApp must comply with Policy for WhatsApp Commerce Features; products must comply with Commerce Policies. Prohibited examples include: adult products; alcohol; body parts/fluids; drugs/drug paraphernalia/prescription products; hazardous goods; weapons/ammunition/explosives; tobacco; animals/animal parts; medical/healthcare products and ingestible supplements; stolen/recalled goods; human exploitation/sexual services; jobs; land in ecological conservation areas; unauthorized digital streaming devices; used cosmetics; certain vehicle parts; plus restricted items e.g. event tickets (except approved sellers), gift cards/vouchers (with restrictions). — [Meta Commerce Policies](https://www.facebook.com/policies/commerce/)

### Inferences
- Selling surfboards, wax, lessons, rentals, apparel via WhatsApp chat/catalog is aligned if products aren’t on prohibited lists. Avoid promoting alcohol/tobacco/drugs via commerce catalog even if Platform messaging exceptions exist for alcohol in PH. Don’t collect full card numbers in chat.

### Gaps
- Full Meta Commerce Policy prohibited/restricted inventory is longer than the excerpts captured; consult the full [Commerce Policies](https://www.facebook.com/policies/commerce/) before launching Catalog.
- Note: `whatsapp.com/legal/commerce-policy` currently redirects/renders the **Business Messaging Policy** page content in fetches—use Meta Commerce Policies URL for product catalog rules.

---

## 11. AI provider rules (effective 15 Jan 2026) — general-purpose chatbot ban

### Takeaway
Effective **January 15, 2026**, WhatsApp Terms restrict **AI Providers** from offering **general-purpose AI assistants** on the Business Platform except where Meta is legally required to allow it. Official Meta developer docs say this pricing/terms track does **not** change how ordinary businesses (e.g., a shop’s own support bot) are charged. Business Messaging Policy still requires human-accessible escalation paths when using automation in the 24h window.

### Cited Findings
- Meta AI Providers pricing page (Updated: **Oct 15, 2026**) quotes Terms of Service updated **January 15, 2026**, defining AI Providers as: “Providers and developers of artificial intelligence or machine learning technologies, such as large language models, generative artificial intelligence platforms, general-purpose artificial intelligence assistants, or similar technologies who provide certain services on WhatsApp Business Platform.” — [AI Providers pricing](https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing/ai-providers)
- Effective January 15, 2026, per that Terms update: “AI Providers” are **only permitted to offer general-purpose AI assistants** on the WhatsApp Business Platform **where Meta is legally required to permit this use case**. — [AI Providers pricing](https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing/ai-providers)
- The same page states this does **NOT** change how Meta charges **all other businesses** on the platform, and does not change CSW dynamics (service messages still only in response during open 24h window). — [AI Providers pricing](https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing/ai-providers)
- Markets where Meta was legally required to allow AI Provider general-purpose use (and related charging windows) include e.g. Brazil (+55), Italy (+39), and various EU numbers for limited periods; Türkiye noted as allowed without charge—**Philippines (+63) is not listed** among those exception markets in the fetched page. — [AI Providers pricing](https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing/ai-providers)
- Business Messaging Policy §2: automation OK in 24h window, but must have available prompt, clear, direct escalation paths (in-chat human transfer, phone, email, web support, in-store, or support form). — [Business Messaging Policy](https://www.whatsapp.com/legal/business-policy)
- News (secondary): TechCrunch (Oct 18, 2025; updated Jan 15, 2026) published a longer excerpt stating AI Providers are “strictly prohibited from accessing or using the WhatsApp Business Solution… when such technologies are the **primary** (rather than incidental or ancillary) functionality,” and reported Meta saying business customer-service bots are unaffected. — [TechCrunch](https://techcrunch.com/2025/10/18/whatssapp-changes-its-terms-to-bar-general-purpose-chatbots-from-its-platform/) **(news; not a primary legal page)**
- Full `facebook.com/legal/Meta-Terms-for-WhatsApp-Business-Platform` / Business Solution Terms HTML did **not** yield extractable AI clause text via curl/fetch in this session (likely heavily JS-rendered). Primary citable Meta text used above is from the developer AI Providers page quoting the Terms.

### Inferences
- A **shop-specific** support bot (FAQs, bookings, order status) whose AI is incidental to the business service—not a ChatGPT-like open-domain product distributed as the main offering—aligns with Meta’s stated non-target use case, provided escalation paths exist. Operating a general-purpose assistant as the product on WhatsApp would fall under AI Provider restrictions (and is not permitted for PH users under the listed legal-exception markets).

### Gaps
- Exact full Terms clause beyond Meta’s quoted definition/restriction could not be scraped from the legal HTML; longer “primary vs incidental” wording is **(news / TechCrunch)** until confirmed on Meta’s Terms page.
- No official numeric SLA for “prompt” human escalation time found.

---

## 12. Marketing-message per-user frequency caps

### Takeaway
There is a **dynamic per-user marketing template limit** across businesses—not a fixed published daily/weekly number. Marketing templates sent inside a CSW opened by a user reply to marketing do not count. Error **131049** signals limit/retry enforcement; wait ≥24 hours before resending.

### Cited Findings
- WhatsApp may limit how many marketing template messages a user receives from **any business** in a period when they are less likely to engage; based on factors including recent marketing read rate and inbox load from friends/family/businesses. Limit adapts over time. — [Per-user marketing template message limits](https://developers.facebook.com/documentation/business-messaging/whatsapp/templates/marketing-templates/per-user-limits) (Updated: Jun 17, 2026)
- Each delivered marketing template counts toward the limit. If the user responds, a 24h CSW starts; marketing messages **within that window do not count** toward the limit. — [Per-user limits](https://developers.facebook.com/documentation/business-messaging/whatsapp/templates/marketing-templates/per-user-limits)
- Retry guidance: wait at least **24 hours** before resending to a user who hit the limit; excessive retries within 24 hours can block further attempts to those users for up to 24 hours with error **131049**. — [Per-user limits](https://developers.facebook.com/documentation/business-messaging/whatsapp/templates/marketing-templates/per-user-limits)
- US phone numbers (+1 US area codes): WhatsApp does not currently deliver marketing template messages. — [Per-user limits](https://developers.facebook.com/documentation/business-messaging/whatsapp/templates/marketing-templates/per-user-limits)
- Users can use “Offers and announcements” settings (interested/not interested; stop/resume marketing from a business). — [Marketing templates overview](https://developers.facebook.com/documentation/business-messaging/whatsapp/templates/marketing-templates)
- Ads Manager “marketing messages as placement” Help text notes Meta controls so people don’t get multiple marketing messages at once; a separate **Ads Manager** cadence claim of one message per number every three days appears in some Help/secondary summaries — **treat fixed “every 3 days” as Ads Manager placement-specific unless confirmed for Cloud API** (Cloud API docs emphasize dynamic limits, not a fixed 3-day cap). — [About marketing messages as a placement](https://www.facebook.com/business/help/740422481582970); [Per-user limits](https://developers.facebook.com/documentation/business-messaging/whatsapp/templates/marketing-templates/per-user-limits)

### Inferences
- For Cloud API promo blasts to PH guests, expect engagement-based throttling (131049) rather than a shop-chosen hard “X messages/week” Meta rule; keep marketing high-quality and respect opt-outs.

### Gaps
- Meta does **not** publish a fixed numeric universal per-user marketing cap for Cloud API; any specific “N per day” figure found elsewhere should be marked **(unverified)** unless it appears on the official per-user-limits page.

---

## Source index (primary)

| Topic | URL | Doc date / note |
| --- | --- | --- |
| Pricing (per-message) | https://developers.facebook.com/docs/whatsapp/pricing/ | Includes Jul 1 2025 model; rate card table |
| Pricing (current BM docs) | https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing | Rates effective references incl. Oct 1 2026 |
| Interactive / API rates | https://business.whatsapp.com/products/platform-pricing | Official calculator; API `wp-json/wab/v1/pricing` |
| AI Providers | https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing/ai-providers | Updated Oct 15, 2026; Terms quote Jan 15, 2026 |
| Messaging limits | https://developers.facebook.com/documentation/business-messaging/whatsapp/messaging-limits/ | Updated May 21, 2026 |
| Per-user marketing limits | https://developers.facebook.com/documentation/business-messaging/whatsapp/templates/marketing-templates/per-user-limits | Updated Jun 17, 2026 |
| Template categories | https://developers.facebook.com/documentation/business-messaging/whatsapp/templates/template-categorization | Includes Apr 2025 auto-reclass rules |
| Opt-in | https://developers.facebook.com/docs/whatsapp/overview/getting-opt-in/ | Updated Jun 16, 2026 |
| Coexistence | https://developers.facebook.com/documentation/business-messaging/whatsapp/embedded-signup/onboarding-business-app-users/ | Feature matrix + sync limits |
| Business Messaging Policy | https://www.whatsapp.com/legal/business-policy | Last updated Sep 23, 2026 |
| Meta Commerce Policies | https://www.facebook.com/policies/commerce/ | Catalog/commerce prohibitions |
| OBA / verification | https://developers.facebook.com/documentation/business-messaging/whatsapp/official-business-accounts | Eligibility checklist |

**Researcher note:** Access date 2026-11-15. Prefer developer.facebook.com + whatsapp.com/legal + business.whatsapp.com over BSP blogs. PH monetary rates above are from Meta’s official pricing API for market `APAC` (Rest of Asia Pacific), not a PH-named line item.
