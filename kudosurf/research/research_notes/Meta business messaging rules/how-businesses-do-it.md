# How small businesses run Meta messaging (2025–2026) — practice notes for Kudo Surf

Research date / access date for all URLs unless noted: **2026-11-15**.  
Scope: typical SMB setups (Business Suite vs BSPs), CTWA/CTM ads, response badges, bot-vs-human survey data, broadcast quality/opt-out, PH/SEA practice, and a James vs Oren checklist for Chatwoot Cloud + AI bot with human handoff.  
Epistemic rule: numbers only when found on a cited source; practitioner block-rate thresholds labeled **anecdotal**; Meta Help Center article *bodies* were often JS-gated — where only title/meta/snippet was recoverable, that is stated.

---

## Typical small-business setups: Meta Business Suite inbox vs BSPs (Chatwoot, respond.io, WATI, etc.)

### Takeaway
Most very small teams start in free **Meta Business Suite Inbox** (Messenger + Instagram + WhatsApp in one place); teams that need multi-agent routing, campaigns/templates at scale, CRM sync, or an AI bot with handoff move to a **shared inbox / BSP** (Chatwoot, respond.io, WATI, etc.). Product docs describe capabilities; vendor comparison blogs describe market positioning (treat vendor blogs as secondary).

### Cited Findings
- Meta describes Inbox in Meta Business Suite as managing messages, comments, automations and customer information across **Messenger, Instagram and WhatsApp** — [About Inbox in Meta Business Suite (Meta Business Help Center)](https://www.facebook.com/business/help/294426838452244) (meta description retrieved 2026-11-15; full body JS-gated).
- Meta’s overview of business messaging tools states Inbox helps manage communication across Facebook/Messenger/Instagram in one place, including replies, filters, labels, and automated responses — [Overview of business messaging tools on Meta technologies](https://en-gb.facebook.com/business/help/419420149025345) (title/overview confirmed via search + Help Centre listing, 2026-11-15).
- Chatwoot Cloud documents WhatsApp (Cloud API / Quick setup with Meta, including coexistence where eligible), Facebook Messenger, and Instagram DM as separate inboxes with shared assignment/labels/automation; WhatsApp supports approved templates, campaigns (Business plan+ on Cloud), CSAT, calling, and account health — [WhatsApp in Chatwoot](https://www.chatwoot.com/hc/user-guide/articles/1677832735-how-to-setup-a-whats_app-channel) (last updated Oct 20, 2026; accessed 2026-11-15); [What is a channel / inbox](https://www.chatwoot.com/hc/user-guide/articles/1677492191-adding-inboxes).
- Chatwoot Quick setup with Meta notes coexistence keeps the WhatsApp **Business** app (not personal WhatsApp); Meta decides number eligibility; on connect Meta unlinks linked devices; group chats are not synced into Chatwoot — [Connect with Quick setup with Meta](https://app.chatwoot.com/hc/user-guide/articles/1752129193-how-to-use-whatsapp-embedded-signup) (accessed 2026-11-15).
- Meta announced API solutions so businesses can use **WhatsApp Business app + Cloud API on the same number** (“coexistence”); March 19, 2025 post said global rollout **excluding** India, UK, EEA, Turkey, Japan, Nigeria, Australia, **Philippines**, South Korea, South Africa and Russia, with intent to extend — [New API Solutions for WhatsApp Business Users (Meta Developers blog)](https://developers.facebook.com/blog/post/2025/03/19/introducing-api-solutions-for-whatsapp-business-users-launched/) (accessed 2026-11-15).
- Industry/vendor framing (secondary): Meta Business Suite = lowest-complexity native start; WATI often positioned as WhatsApp-first SMB; respond.io as multi-channel mid-market; Chatwoot as omnichannel shared inbox — [Sekin: WhatsApp automation tools 2026](https://sekin.in/top-10-whatsapp-automation-tools-for-business-in-2026/); [respond.io: Wati vs respond.io](https://respond.io/blog/wati-vs-respondio); [360dialog comparison](https://360dialog.com/blog/360dialog-inbox-vs-wati-respond-io-trengo/) (accessed 2026-11-15; vendor-interested).
- **Anecdotal / practitioner (PH):** Filipino SMBs commonly juggle Messenger + Instagram + Viber + WhatsApp; shared inbox recommended when >1 agent or history must stay with the business — [Remarketly: One Inbox for Filipino SMBs](https://remarketly.io/blog/one-inbox-for-viber-messenger-whatsapp-and-instagram-how-filipino-smbs-stop-jugg) (dated Sep 6, 2026; vendor blog; accessed 2026-11-15).

### Inferences
- For Kudo Surf (~67K FB followers, on-site owner + remote tech): Business Suite alone is workable only if James is mostly solo on chat; Chatwoot Cloud matches the planned multi-channel + AI bot + human handoff pattern once WA API path is decided.
- **Coexistence for a Philippines number is a live risk:** Meta’s 2025 launch post excluded PH; Chatwoot still documents coexistence as Meta-gated. KS must verify eligibility in Meta’s signup UI before assuming James can keep the phone app.

### Gaps
- No reliable public census of “% of SMBs on Business Suite vs BSP” in 2025–2026.
- Could not re-confirm from Meta whether Philippines coexistence exclusion was lifted by 2026-11-15 (no later Meta primary source found in this pass).
- Full step-by-step body of Meta Business Suite Inbox article not retrieved (JS-gated).

---

## Click-to-WhatsApp / click-to-Messenger ads practice

### Takeaway
Click-to-message (CTM) ads — including click-to-WhatsApp (CTWA) and click-to-Messenger — are a standard Meta acquisition path: ad on FB/IG opens a chat. Official Help Center documents CTWA creation in Ads Manager; best-practice guidance emphasizes greeting/automation, linking assets, and optimizing for conversations/leads/purchases.

### Cited Findings
- Meta Help Center documents **how to create ads that click to WhatsApp in Ads Manager** for any objective — [How to create ads that click to WhatsApp in Ads Manager](https://www.facebook.com/business/help/447934475640650) (title + meta description: “Learn how to create ads that click to WhatsApp in Ads Manager for any objective.”; accessed 2026-11-15; full steps JS-gated).
- Meta publishes a related requirement article: WhatsApp Business required for click-to-WhatsApp campaigns — [WhatsApp Business required for click to WhatsApp campaigns](https://www.facebook.com/business/help/372008982225441) (title confirmed via search, 2026-11-15).
- Meta publishes advanced best practices for click-to-message ads on Messenger, Instagram and WhatsApp — [Advanced best practices for click to message ads](https://www.facebook.com/business/help/1451473636259991) (title confirmed, 2026-11-15).
- Secondary summary of Meta’s CTM tips (greeting, link FB/WA/IG, select engagement objective / multiple apps, conversational copy, lookalikes, catalog sync noted for PH/TH/VN at time of article) — [Social Media Today summarizing Meta CTM tips](https://www.socialmediatoday.com/news/meta-shares-click-to-messaging-ad-tips/745595/) (accessed 2026-11-15; secondary).
- Third-party setup guides (non-Meta) commonly describe Ads Manager flow: objective → Message destinations → select WhatsApp → message template / conversation starters — e.g. [Connectly CTWA setup guide](https://docs.connectly.ai/business-hub/campaigns/ctwa) (accessed 2026-11-15; not official Meta).
- Meta SEA retail messaging investment and rising use of click-to-message ads noted in trade press — [Retail Asia: Meta investing in business messaging](https://retailasia.com/e-commerce/exclusive/meta-investing-big-in-business-messaging) (accessed 2026-11-15; secondary).

### Inferences
- For KS, CTWA/CTM is how paid traffic should land in Chatwoot (not a website form-first funnel), provided response SLA and bot/human handoff are ready — ads that open chat without staffing will burn the responsive badge and ad quality.
- Ad click that starts a customer-initiated chat is a strong consent/context signal for **service** replies; it is not automatically perpetual **marketing** broadcast consent (see opt-in section).

### Gaps
- Official Ads Manager step list (exact objective names / UI labels as of late 2026) not fully extractable without JS rendering.
- No KS-specific historical CTWA performance data in this research.

---

## Page “Very responsive to messages” badge criteria (official)

### Takeaway
**Official (current Help Center text retrieved):** over the last **7 days**, a Page needs **≥90% response rate** and **response time of 15 minutes** to earn the public “Very responsive to messages” badge. Older Meta marketing posts cited a **5-minute** threshold — treat those as historical/conflicting, not current Help Center criteria.

### Cited Findings
- **Official — current Help Center (mobile Help, English, Meta © 2026):** “To get the badge, your Page must have achieved both of the following over the last 7 days: A response rate of 90%; A response time of 15 minutes.” When the badge is earned, anyone can see it; without it, only people who help manage the Page see responsiveness info — [How Facebook Pages get the Very responsive to messages badge](https://www.facebook.com/help/475643069256244) (full text retrieved via `m.facebook.com` Help, 2026-11-15).
- Meta Help Center also defines how response rate and response time are measured (linked from the badge article) — [Learn how response rate and response time are defined for your Page](https://www.facebook.com/help/1625715647696553/) (page exists; **full definition body not available on Basic Mobile Browser Help** in this environment; desktop body JS-gated).
- Search-indexed snippet of that definition page (verify on desktop when possible): response rate as percentage of first messages responded to; response time related to fastest portion of responses — [same URL via WebSearch snippet](https://www.facebook.com/help/1625715647696553/) (**snippet only — treat precise “30-day / fastest 90%” wording as unverified until desktop Help loads**).
- Meta Business Help “About Messenger for Business” reiterates badge availability at **≥90% response rate and response time under 15 minutes** — [About Messenger for Business](https://www.facebook.com/business/help/499491430453591) (search snippet, 2026-11-15).
- **Historical / conflicting Meta marketing content:** older Meta posts described badge as 90% with median response **under five minutes** — [Pages Messaging partner news](https://www.facebook.com/business/marketing-partners/partner-news/pages-messaging-new-ways-for-people-and-businesses-to-connect); [Admin’s Guide to Page Messaging](https://www.facebook.com/business/news/pages-messaging-tips) (accessed via search, 2026-11-15). Prefer the 2026 Help Center article (15 minutes / 7 days).

### Inferences
- Instant auto-ack + bot triage can protect the badge; human SLA should target first meaningful reply well inside 15 minutes for Messenger/IG Page DMs that count toward the metric.
- Turning messaging off after hours (Meta historically suggested this) may protect rate/time metrics vs leaving chats unanswered — confirm current Page settings behaviour with James before relying on it.

### Gaps
- Exact inclusion/exclusion rules (instant replies, away messages, which message types count) require the full “how rate/time are defined” desktop article — not retrieved here.
- Whether Instagram professional messaging uses the same public badge UX as Facebook Page was not separately confirmed.

---

## Customer reactions to bots vs humans — survey / research data

### Takeaway
Published surveys (2024–2025) consistently show **hybrid preference**: openness to AI/bots for speed and routine tasks, strong desire for **human escalation** especially under stress or complexity. Figures below are only those found on named publisher pages; sample/geography noted.

### Cited Findings
- **HubSpot Blog survey (updated 2025-05-23):** when reaching out to a company online, respondents preferred messaging a **human** representative (**45%**); second preference described as a **mix of chatbots and humans**; bots OK for routine tasks (order tracking, status, order changes). Article does **not** state full sample size/geography for that blog survey in the retrieved body — [HubSpot: We asked customers how they like to communicate with brands](https://blog.hubspot.com/marketing/forms-chat-phone-buyer-journey) (accessed 2026-11-15).
- **HubSpot (older live-chat consumer survey, n=100 US):** **59%** only want to live chat with human representatives; **30%** prefer humans but will use automated if needed; **66%** expect response within five minutes — [HubSpot: How Consumers Use Live Chat](https://blog.hubspot.com/service/live-chat-consumer-behavior) (accessed 2026-11-15; small sample).
- **Zendesk / YouGov (June 4–10, 2025; ~10,000 respondents across US, UK, Germany, France, Brazil, Mexico, Australia, Singapore, India, Japan):** **55%** prefer a human rather than a bot in stressful situations; **54%** believe AI assistants will make brand support faster/more efficient; **84%** believe human interaction should always remain an option; **52%** comfortable relying on personal AI assistants for everyday tasks — [Zendesk press release](https://www.zendesk.com/newsroom/press-releases/global-survey-reveals-growing-consumer-trust-in-personal-ai-assistants/) (accessed 2026-11-15). Note: this survey frames “personal AI assistants,” not only brand chatbots.
- **Zendesk CX Trends 2024 (ungated article, search snippet):** **51%** of customers prefer interacting with bots over humans when they want **immediate** service — [Zendesk CX Trends 2024 ungated](https://www.zendesk.com/publications/cx-trends-2024-ungated/businesses-are-heavily-focused-on-being-able-to-instantly-modify-user-experiences.html) (**HTTP 403 on direct fetch 2026-11-15 — figure from search snippet only; mark as needs primary re-check**).
- **Five9 2025 CX Report (Zogby Analytics; n=1,006; US, UK, Canada):** **72%** open to AI-powered interactions **if they can escalate to a human**; **59%** prefer an instant AI chatbot over waiting for a live agent; **86%** say human connection matters more than a quick response; **54%** expect GenAI to improve how companies serve customers — [Five9 news release](https://www.five9.com/news/news-releases/new-five9-research-reveals-balancing-ai-human-connection-key-winning-customer) (accessed 2026-11-15).

### Inferences
- KS AI bot should be scoped to **business support** (hours, lessons, board rental, location, payment links, FAQ) with a visible/path-clear handoff to James — matching the dominant survey pattern (speed + human escape hatch).
- Do not cite a single “customers hate bots” or “customers prefer bots” headline; the data is situational.

### Gaps
- No Philippines- or surf-tourism-specific bot-vs-human survey found.
- Zendesk CX Trends 2024 “51%” not re-verified on primary page (403).
- HubSpot blog “45%” lacks disclosed sample methodology in the retrieved article body.

---

## Broadcast opt-out / block rates and quality-rating impacts — official Meta vs anecdotal

### Takeaway
**Official Meta:** quality is driven by recipient feedback over a recent window; businesses must obtain opt-in, provide clear opt-out, and honor stops; low quality leads to limits/enforcement. Meta does **not** publish a public numeric “block rate % that triggers Red.” **Anecdotal** practitioner docs invent operational thresholds (e.g. &lt;0.5%, 2–3%) — useful as caution, not as Meta law.

### Cited Findings — Official / near-official
- Meta developer docs (**updated Nov 3, 2025**): businesses must obtain opt-in before messaging; Nov 2024 policy update allows opt-in that is general (not WhatsApp-specific) if local law is met; must clearly state business name and that the person is opting in to receive communication; example methods: website, SMS, IVR, in-person/paper; tips include clear opt-out, category-specific opt-in, and monitoring quality rating — [Get opt-in for WhatsApp](https://developers.facebook.com/docs/whatsapp/overview/getting-opt-in/) (accessed 2026-11-15).
- WhatsApp Business Messaging Policy: may contact people only if they gave mobile number (or username) **and** opt-in; must respect block/discontinue/opt-out; best practices for opt-in/opt-out — [WhatsApp Business Policy](https://whatsappbusiness.com/policy/) (accessed 2026-11-15).
- Meta Help Center documents quality ratings and message limits (title/meta: “Learn how to check your WhatsApp quality rating and raise your message limit”) — [About WhatsApp Business quality ratings and message limits](https://www.facebook.com/business/help/896873687365001) (accessed 2026-11-15; full body JS-gated).
- Meta Help Center tips article meta: driving high-quality conversations and improving quality rating; search/snippet guidance includes optimize opt-in UX, clear opt-out, relevant/timely messages, avoid excessive frequency — [Tips for Driving High-quality Conversations…](https://www.facebook.com/business/help/687938765816627) (meta + prior search snippet, 2026-11-15).
- WhatsApp Help: when users block/report a business, WhatsApp receives last five messages and related metadata for enforcement — [About detecting violations](https://faq.whatsapp.com/1805617343145907) (accessed via search, 2026-11-15).
- **BSP/secondary documenting Meta model:** phone-number quality from recipient feedback over past **7 days**, recency-weighted; ratings **Green / Yellow / Red**; blocks with reasons (e.g. No longer needed, Didn’t sign up, Spam, Offensive) lower quality; separate template quality can pause/disable templates; portfolio messaging limits start at **250**/24h and can scale (2K → 10K → 100K → unlimited) with quality/verification — [Iterable: WhatsApp Quality Ratings and Messaging Limits](https://support.iterable.com/hc/en-us/articles/41728674882836-WhatsApp-Quality-Ratings-and-Messaging-Limits) (accessed 2026-11-15; cites Meta; not Meta primary).

### Cited Findings — Anecdotal / practitioner (not Meta official percentages)
- Practitioner guide states Meta does not publish exact ban thresholds; claims from their campaigns that **~2–5%** report/block on a campaign can pause a template; advises aim **well under 1%**; says even **2–3%** block rate can trigger quality drop — [Invent: WhatsApp Best Practices](https://docs.useinvent.com/guides/broadcasts/whatsapp-best-practices) (**anecdotal / vendor**; accessed 2026-11-15).
- Another vendor “ban prevention” table proposes operational targets e.g. block rate **&lt;0.5%** green, **&gt;2%** pause — [Ominiflow](https://ominiflow.com/blog/whatsapp-account-ban-prevention) (**anecdotal**; accessed 2026-11-15). Same publisher notes Meta does not publish a magic block-rate percentage — [Ominiflow quality rating guide](https://ominiflow.com/blog/whatsapp-api-quality-rating-guide).
- Reddit r/WhatsappBusinessAPI practitioners emphasize explicit opt-in (TOS alone insufficient), unsubscribe buttons, and volume ramp discipline — [spam classification thread](https://www.reddit.com/r/WhatsappBusinessAPI/comments/1tgtf42/whatsapp_business_account_marked_as_sending_spam/); [promo restriction experiences](https://www.reddit.com/r/WhatsappBusinessAPI/comments/1ppst5c/has_anyone_been_bannedrestricted_on_whatsapp/) (**anecdotal**, 2025–2026).
- LinkedIn practitioner note: marketing templates without opt-out → blocks/reports → quality window damage; STOP button useless without suppression list — [Lakshit Ukani LinkedIn post](https://www.linkedin.com/posts/lakshit-ukani_whatsappbusinessapi-metaapi-aiautomation-activity-7500898017030627330-6nxy) (**anecdotal**).

### Inferences
- KS should treat **opt-in capture + STOP/suppression + Marketing vs Utility category honesty** as first-class product work before any Chatwoot broadcast campaign.
- Quality recovery playbook (official tips + practitioner consensus): stop marketing, keep utility to engaged opted-in users, staff human replies, wait out the ~7-day window.

### Gaps
- Meta’s exact quality formula and numeric thresholds remain unpublished.
- No primary Meta documentation of “X% block rate = Yellow/Red” found — correctly absent.

---

## Philippines / SEA SMB messaging practice notes

### Takeaway
In the Philippines, **Messenger (and often Viber) dominate local chat commerce**; WhatsApp is strong for OFWs/expats/international; Instagram DMs matter for visual discovery. SEA SMEs lean conversational commerce (sell inside chat). Label below as **anecdotal/secondary** except where Meta/trade press.

### Cited Findings
- **Anecdotal (PH vendor blog):** customers split across Viber, Messenger, Instagram, WhatsApp; Messenger ubiquity via Facebook; WhatsApp for OFWs/expats; recommend unified inbox, Taglish auto-replies, instant first response, don’t force one channel — [Remarketly](https://remarketly.io/blog/one-inbox-for-viber-messenger-whatsapp-and-instagram-how-filipino-smbs-stop-jugg) (Sep 6, 2026).
- **Anecdotal (SEA agency blog):** PH → Messenger + Viber alongside WhatsApp; MY/SG → WhatsApp-first; Instagram Shopping/Stories to chat — [Spicelab: Conversational Commerce for SEA SMEs](https://www.spicelab.ai/blog/conversational-commerce-for-sea-smes-selling-inside-whatsapp-and-instagram-fk92) (accessed 2026-11-15). **Note:** blog asserts “2–3x” inquiry lifts for WA buttons/CTAs — **not independently verified**; treat multipliers as unverified marketing claims.
- Meta investment in SEA business messaging and CTM ad adoption; Meta Verified for businesses pilot including Philippines — [Retail Asia](https://retailasia.com/e-commerce/exclusive/meta-investing-big-in-business-messaging).
- Academic PH SME survey (San Pablo, Laguna; n=374 owners/managers) studied social media marketing utilization including Facebook, TikTok, Instagram, WhatsApp, Messenger — descriptive study, not messaging-ops benchmarks — [ICCEPH PDF](https://icceph.com/wp-content/uploads/2024/08/SOCIAL-MEDIA-MARKETING-IN-THE-SELECTED-ENTERPRISES-IN-THE-CITY-OF-SAN-PABLO%5EJ-LAGUNA.pdf) (accessed 2026-11-15).
- Meta coexistence launch explicitly **excluded Philippines** as of Mar 19, 2025 — [Meta Developers blog](https://developers.facebook.com/blog/post/2025/03/19/introducing-api-solutions-for-whatsapp-business-users-launched/).

### Inferences
- KS should keep **Messenger/IG as primary local demand**, WhatsApp for international guests; Chatwoot unifying those three Meta channels is aligned with PH practice (Viber optional later).
- On-site Taglish / Filipino tone for auto-replies will matter more than English-corporate bot copy.

### Gaps
- No official Meta “market share by messaging app in PH” table found in this pass.
- Coexistence eligibility for PH numbers in late 2026 still unverified from Meta primary.

---

## Concrete checklist ingredients for Kudo Surf (James vs Oren / tech)

### Takeaway
Split ownership: **James** owns Meta business identity, phone verification, on-site reply SLA, and customer language; **Oren’s tech team** owns Chatwoot/AI configuration, templates pipeline, opt-in/suppression, privacy URL, and monitoring. Coexistence is a **decision gate**, not a default, for a PH surf shop.

### Cited Findings (checklist grounded in sources above)
- Meta assets + Inbox prerequisites: Facebook Page, Instagram professional linked to Page, WhatsApp Business — [Meta Business Suite Inbox](https://www.facebook.com/business/help/294426838452244); Chatwoot Instagram prerequisites (Business IG + Page link) — [Chatwoot Instagram channel docs](https://app.chatwoot.com/hc/user-guide/articles/1677829420-how-to-setup-an-instagram-channel.md).
- WhatsApp Cloud connect paths and coexistence caveats — [Chatwoot WhatsApp](https://www.chatwoot.com/hc/user-guide/articles/1677832735-how-to-setup-a-whats_app-channel); [Quick setup](https://app.chatwoot.com/hc/user-guide/articles/1752129193-how-to-use-whatsapp-embedded-signup); PH exclusion at coexistence launch — [Meta blog](https://developers.facebook.com/blog/post/2025/03/19/introducing-api-solutions-for-whatsapp-business-users-launched/).
- Opt-in / opt-out requirements — [Meta Get opt-in](https://developers.facebook.com/docs/whatsapp/overview/getting-opt-in/); [WhatsApp Business Policy](https://whatsappbusiness.com/policy/).
- Responsive badge targets for Page messaging — [Meta Help badge](https://www.facebook.com/help/475643069256244).
- Survey support for bot + mandatory human option — [Zendesk/YouGov 2025](https://www.zendesk.com/newsroom/press-releases/global-survey-reveals-growing-consumer-trust-in-personal-ai-assistants/); [Five9 2025](https://www.five9.com/news/news-releases/new-five9-research-reveals-balancing-ai-human-connection-key-winning-customer); [HubSpot](https://blog.hubspot.com/marketing/forms-chat-phone-buyer-journey).

### Inferences — Checklist (operational, not a Meta quote)

**James (owner, on-site) — must do**
1. Confirm he is **admin** on Meta Business Manager / business portfolio, Facebook Page (Kudo Surf), and linked Instagram professional account.
2. Confirm the **WhatsApp Business** number customers already use; keep Business app updated; decide whether keeping the phone app is non-negotiable (coexistence eligibility check during signup).
3. Complete **phone number verification** / embedded signup steps on the phone when Meta prompts.
4. Approve **display name / business profile** details (address, website, hours) so Meta review passes.
5. Agree **staff handoff SLA** (e.g. first human reply target compatible with ≤15-minute average for badge; after-hours Taglish auto-ack promising next reply window).
6. Define which topics **must** be human-only (pricing exceptions, custom boards, complaints, refunds, safety).
7. Provide real FAQ content (lessons, rentals, surf conditions caveats, location, payment methods) for bot grounding — business support only.
8. Approve tone (Taglish vs English) and sample greetings for CTM ads and chatbot.

**Oren / tech team — must do**
1. Chatwoot Cloud workspace, agent roles, inboxes for **Messenger, Instagram, WhatsApp**.
2. Guide Meta **Business Manager** access grants for tech without removing James as owner.
3. Run WhatsApp connect (**Quick setup vs manual**); document coexistence result; if coexistence unavailable for PH number, plan API-only vs dual-number strategy **before** cutover.
4. Host/publish a **privacy policy URL** and ensure business profile / Chatwoot/Meta fields point to it as required for compliance UX.
5. Build **opt-in capture** (web/booking/forms/CTWA flows) with business name + messaging purpose; store timestamp/source; implement **STOP / unsubscribe** → suppression list (button alone is insufficient — practitioner consensus).
6. Create/submit **WhatsApp message templates** (Utility vs Marketing correctly categorized); wire Chatwoot campaigns only after opt-in hygiene.
7. Scope **AI bot to business support** (not general-purpose chat): inventory, hours, FAQ, lead qualify, then **handoff to human**; never claim to be James if it is a bot.
8. Automations: away message, assignment rules, CSAT optional; monitor Page responsiveness + WhatsApp **quality rating / messaging limits**.
9. CTWA/CTM ad setup in Ads Manager only after inbox + SLA live; conversational openers; route into Chatwoot.
10. Observability: quality Yellow/Red playbook (pause marketing, audit list, wait ~7 days).

### Gaps
- Exact Meta “privacy policy URL” field requirements per channel were not re-fetched as a dedicated Help article in this pass — confirm in Business Manager UI during setup.
- KS’s current number type (Business app vs already on API) and whether Page already has the responsive badge are unknown.

---

## Cross-cutting source quality notes
- Prefer Meta Help / developers.facebook.com / whatsappbusiness.com/policy for rules.
- Iterable / Chatwoot / HubSpot / Zendesk / Five9 used for product behaviour or survey stats as labeled.
- Reddit, LinkedIn, Ominiflow, Invent, Remarketly, Spicelab, respond.io blogs = **anecdotal or vendor-interested**.
- Several Meta Help article **bodies** remain JS-gated from this research environment; badge criteria were confirmed via mobile Help HTML; quality/CTWA/Inbox relied on titles, meta descriptions, secondary documenters, and search snippets where noted.
