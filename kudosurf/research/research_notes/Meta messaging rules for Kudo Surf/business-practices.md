# Meta messaging business practices for Kudo Surf (as of 2026-11-15)

Research date: **2026-11-15**. Scope: how small businesses run Messenger / Instagram / WhatsApp messaging, customer reactions to bots vs humans, and practical implications for a Siargao surf shop/school (≈67K FB Page followers) piloting Chatwoot Cloud + AI bot with human handoff. Source types are labeled: **(official Meta)**, **(survey / primary)**, **(BSP docs / features)**, **(anecdotal)**, **(unverified)** where primary text could not be fully retrieved.

---

## Typical small-business setups: Meta Business Suite Inbox vs BSPs (Chatwoot, respond.io, WATI, etc.)

### Takeaway
Meta’s free path is **Meta Business Suite Inbox** (Messenger + Instagram + WhatsApp in one UI, with basic automations). Teams that need shared assignment, AI handoff, campaigns/templates at scale, or multi-agent workflows commonly add a **BSP / unified inbox** (Chatwoot Cloud, respond.io, WATI, etc.); feature sets differ, and Meta message fees remain separate from software subscription.

### Cited Findings
- **(official Meta)** Inbox in Meta Business Suite is designed so businesses can manage communications across **Messenger, Instagram and WhatsApp in one place**—read/reply together or filter by platform, organize folders, filter ad responses, search, manage customer labels/notes, and set availability. — [About Inbox in Meta Business Suite](https://www.facebook.com/help/messenger-app/294426838452244/) (fetched 2026-11-15)
- **(official Meta)** Business Suite Inbox automations include greetings, Page info, away messages, and **custom keyword automations**. — same source (fetched 2026-11-15)
- **(official Meta)** Meta’s overview of business messaging tools positions Inbox for SMB-to-enterprise use managing Facebook/Messenger/Instagram (and related WhatsApp sync flows elsewhere). — [Overview of business messaging tools on Meta technologies](https://en-gb.facebook.com/business/help/419420149025345) (search snippet / Help Centre, cited 2026-11-15)
- **(official Meta / WhatsApp)** WhatsApp for Business materials describe organizing inbox with lists, quick replies, greeting/away messages, linked devices (up to **4** on the WhatsApp Business app), and managing Messenger/Instagram/WhatsApp together in Meta Business Suite. — [Organize your inbox… WhatsApp Business / Meta Business Suite](https://whatsappbusiness.com/resources/resource-library/organize-whatsapp-inbox-meta-business-suite/) (fetched via search 2026-11-15)
- **(BSP docs)** Chatwoot WhatsApp (Cloud): shared inbox (assign/label/reply/resolve), approved **templates**, **campaigns** (Business plan+ on Cloud), **CSAT**, **calling**, account-health (status, messaging limit, display name), plus shared features Automation / Canned responses / Captain / Reports. WhatsApp on Chatwoot Cloud requires **Startups+** (not free Hacker). Meta (and Twilio if used) charges are **separate**. — [WhatsApp in Chatwoot](https://app.chatwoot.com/hc/user-guide/articles/1677832735-how-to-setup-a-whats_app-channel) (page last updated Oct 20, 2026; fetched 2026-11-15)
- **(BSP docs)** Chatwoot connection methods: Quick setup with Meta (Cloud API + coexistence with WhatsApp Business app), Manual Cloud API, or Twilio; campaigns/calling/account health depend on Cloud API path. — same Chatwoot article (2026-11-15)
- **(third-party comparison, treat as secondary)** Comparison pieces describe respond.io / WATI as hosted Meta BSPs (channels via vendor Meta app); Chatwoot as open-source/self-host or cloud with own Meta app option; WATI often framed WhatsApp-first for small teams; respond.io multi-channel + AI agents. Pricing claims vary by site and date. — [UnoInbox vs respond.io vs Wati vs Chatwoot](https://unoinbox.app/compare/); [respond.io alternatives (dmly)](https://dmly.io/respond-io-alternatives/); [Wati vs respond.io](https://respond.io/blog/wati-vs-respondio) (all cited 2026-11-15; vendor/competitor blogs)
- **No primary Meta statistic** was found stating what % of SMBs use Business Suite alone vs BSPs. (gap)

### Inferences
- For a 67K-follower Page with booking volume spikes, Business Suite alone may cover basic multi-channel reply + keyword auto-replies, but **team assignment, AI bot + explicit human handoff, CSAT, and WhatsApp template campaigns** align with Chatwoot Cloud’s documented feature set—matching the planned pilot stack.
- Coexistence (Chatwoot Quick setup) matters operationally if shop staff still need the WhatsApp Business app on phones during transition.

### Gaps
- No official Meta adoption stats for Business Suite vs BSP among PH tourism SMBs.
- Full current Chatwoot Captain AI handoff UX details not fully fetched beyond “Captain” listed as a shared channel feature.
- Competitor pricing/feature tables above are **not** Meta-official and may be outdated or biased; treat as orientation only.

---

## Click-to-WhatsApp / click-to-Messenger ads patterns for local services

### Takeaway
Meta documents **click-to-WhatsApp (CTWA)** and **click-to-Messenger (CTM)** as first-class destinations: ads open a chat with the business. Prerequisites include a linked WhatsApp number (Page or business portfolio) / Messenger-enabled Page; objectives commonly include traffic, engagement, leads, and sales. Multi-destination “Message destinations” can auto-route among Messenger / IG Direct / WhatsApp.

### Cited Findings
- **(official Meta)** “Ads that click to WhatsApp send people that click on your ads directly into conversations with your business on WhatsApp.” Requires a WhatsApp number **connected to the Facebook Page or business portfolio**; createable from Ads Manager; can support awareness, traffic/engagement, leads, sales. Steps vary by objective. Before create: create WhatsApp Business account (app or API), connect number to Page (admin) or portfolio. — [How to create ads that click to WhatsApp in Ads Manager](https://www.facebook.com/business/help/447934475640650) (HTML extract 2026-11-15)
- **(official Meta)** Related Help articles cover CTWA requirements and creating CTWA from the WhatsApp Business app. — [WhatsApp Business required for click to WhatsApp campaigns](https://www.facebook.com/business/help/372008982225441); [Create Ads That Click to WhatsApp from The WhatsApp Business App](https://www.facebook.com/business/help/199357208512411) (titles/URLs confirmed via search 2026-11-15; full bodies not fully retrieved)
- **(official Meta)** Click-to-Messenger ads in Ads Manager: work with **traffic, engagement, leads, sales**; traffic sends people into Messenger; engagement optimizes for replies; leads collect leads in Messenger; sales for purchase likelihood / Pixel events. — [How to set up click to Messenger ads in Ads Manager](https://www.facebook.com/business/help/212519562595207) (search synthesis quoting Help Center, 2026-11-15)
- **(official Meta)** Boost Page post → goal “Get more messages” can create Messenger conversation ads from the Page. Note: customer must interact (comment, click CTM ad, or opt in) before business-initiated messaging. — [Create Ads That Click to Messenger from your Facebook Business Page](https://www.facebook.com/business/help/288604395197694) (search snippet, 2026-11-15)
- **(official Meta)** Ads can use **multiple message destinations** (Messenger / Instagram Direct / WhatsApp) with automatic destination when multiple accounts are linked. — [Create an Ad That Clicks to Multiple Message Destinations](https://www.facebook.com/business/help/1192884166182156) (search snippet, 2026-11-15)
- **(official Meta / developers)** Embedded Signup v4 supports onboarding products including **Click to WhatsApp Ads (CTWA)**, **Click to Messenger Ads (CTM)**, **Click to Direct Ads (CTD)**, Cloud API, Marketing Messages API, etc. (Updated note on page: Sep 3, 2026; release date Oct 8, 2025.) — [Embedded Signup Version 4](https://developers.facebook.com/documentation/business-messaging/whatsapp/embedded-signup/version-4) (fetched via search 2026-11-15)
- **(anecdotal / PH practitioner marketing)** PH local-service blogs claim Messenger dominates first contact for many local SMBs (“Hm po?”, booking questions from Page/ads), while WhatsApp is stronger for foreign guests / OFWs / resorts (incl. Siargao named). Recommend counting last ~100 enquiries by channel; automate where volume is; one shared calendar. — [Messenger vs Viber vs WhatsApp for PH Business (NextReply)](https://nextreply.io/blog/messenger-vs-viber-vs-whatsapp-philippines/) (2026 blog; anecdotal/vendor)

### Inferences
- For Kudo Surf: CTM likely fits FB Page + local PH demand; CTWA fits tourist/international lesson bookings—especially if WhatsApp is already where foreign guests start chats.
- Ad → chat volume will stress response-time badge metrics unless bot/human coverage is continuous during ad spend hours.

### Gaps
- No official Meta benchmark for CTWA/CTM CTR, cost-per-conversation, or conversion for tourism/surf SMBs in PH.
- Full “WhatsApp Business required for CTWA” article body not retrieved (timeout); prerequisite details beyond Page/portfolio link remain partially **(unverified)** beyond CTWA Ads Manager page extract.

---

## Page “Very responsive” / response-time badge criteria (official Meta)

### Takeaway
**Current Meta Help Center criteria (badge):** over the **last 7 days**, achieve **≥90% response rate** and **response time of 15 minutes**. Separately, Help defines how rate/time are calculated (first messages after a quiet period; rate/time windows described as 30-day based). Older Meta marketing posts said **5 minutes**—treat as historical conflict; prefer current Help Center.

### Cited Findings
- **(official Meta — current Help)** To get the “Very responsive to messages” badge, over the **last 7 days** the Page must achieve: **response rate of 90%** and **response time of 15 minutes**. When present, anyone can see the badge; when absent, only Page managers see responsiveness info. — [How Facebook Pages get the Very responsive to messages badge](https://www.facebook.com/help/475643069256244) (WebSearch full text quote, 2026-11-15; page title confirmed via curl)
- **(official Meta)** Response rate and response time measure how quickly/consistently Page managers respond; high rate + fast time → badge. Search snippet of same Help article: “Facebook Page response rate is the percentage of first messages responded to within a 30 day window, while response time is the average of the fastest 90 percent of those res…” — [Learn how response rate and response time are defined for your Page](https://www.facebook.com/help/1625715647696553/) (2026-11-15)
- **(official Meta)** Away messages / messages while Page status is away are **not** included in response rate or response time. Away status can be set for up to **12 hours**. — [Set your Page’s messaging status to away](https://www.facebook.com/help/800788243369168); [Create an away message…](https://www.facebook.com/help/546874462185280?locale=en_GB) (search snippets, 2026-11-15)
- **(historical official Meta — conflicting threshold)** Meta for Business news “Pages Messaging…” stated badge for Pages responding to **90%** with **median response time &lt; five minutes**, dynamic over last seven days. — [Pages Messaging: New Ways…](https://www.facebook.com/business/news/pages-messaging-updates) (undated older launch post; conflicts with current 15-minute Help)
- **(historical official Meta — conflicting)** “Admin’s Guide to Page Messaging” says responding to **90% within five minutes** earns the badge. — [The Admin’s Guide to Page Messaging](https://www.facebook.com/business/news/pages-messaging-tips) (search snippet, 2026-11-15)
- **(official Meta)** Messenger for Business Help also states badge for **≥90% response rate** and **response time under 15 minutes**. — [About Messenger for Business](https://www.facebook.com/business/help/499491430453591) (search snippet, 2026-11-15)
- **(secondary / third-party restatement — not Meta primary)** Page One Digital restates (claimed from Meta definitions): a message counts if it is the **first** after **≥24h** with no messages either way; rate based on last **30 days** (or last 10 messages if fewer than 10 in window); response time = average of **fastest 90%** of those times; includes manual + API/bot replies; excludes away messages, instant replies, messages while away, Done/Spam, and messages within first 24h responding to Page-initiated messages (private reply/broadcast). — [Facebook Messenger Rates & Responses](https://www.pageonedigital.com/blog/facebook-messenger-rates-amp-responses) (**secondary**; aligns with Meta Help snippets but full exclusion list not confirmed on Meta HTML fetch)

### Inferences
- For Kudo Surf’s pilot: an AI bot that answers first messages **within minutes** can help earn/retain the badge **if** those replies count (Meta/Page One say API/bot replies count)—but human handoff still needed for booking accuracy so badge speed does not produce bad bookings.
- Use **Away** carefully during closed hours so overnight tourist messages do not tank rate/time—while still setting expectations via away message.

### Gaps
- Full English body of response-rate Help page did not render in curl (JS shell only); the “first message after 24h / fastest 90% / exclusions” detail is only partially on Meta via search snippet—remainder relies on secondary restatement (**partially unverified against live Meta HTML**).
- Exact meaning of “response time of 15 minutes” (median vs average of fastest 90%, vs “under 15 minutes”) is slightly differently worded across Meta pages—Help badge page says “a response time of 15 minutes”; Messenger for Business says “under 15 minutes.”

---

## Customer reactions to bots vs humans (survey data)

### Takeaway
Recent **consumer** surveys show strong preference for humans in support (e.g., HubSpot×SurveyMonkey **82% prefer human** even when outcome/wait equal; **53%** dislike/hate AI in customer service). Business-leader surveys (HubSpot State of Service; Zendesk CX Trends) are more AI-optimistic. Design implication: bot for FAQs/triage + **clear human handoff**, not bot-only.

### Cited Findings
- **(survey / primary PDF)** HubSpot × SurveyMonkey “In AI We Trust?” (fielded **June 2025**): ~**1,800+ business leaders** and **15,000 consumers**, seven markets. **82%** of consumers prefer human support even when outcome and wait time are the same. ~**1 in 4** like/love AI brand touchpoints; customer service: **53%** dislike or hate AI use (chart values in PDF). **70%** noticed AI in emails/ads/customer service. Methodology: SurveyMonkey platform sample; modeled error ±2.5pp leaders / ±1.0pp consumers. Boomers **91%** prefer human (PDF guidance section). — Primary PDF: [HubSpot Report – AI brand trust](https://53.fs1.hubspotusercontent-na1.net/hubfs/53/Hubspot%20Report%20-%20AI%20brand%20trust%2008.08.pdf); landing: [offers.hubspot.com/ai-report-surveymonkey](https://offers.hubspot.com/ai-report-surveymonkey) (fetched 2026-11-15)
- **(secondary citing same survey)** CX Dive (Aug 15, 2025) reports same 82% / 53% / ~25% like-or-love figures and quotes SurveyMonkey’s Zoe Padgett on empathy/nuance; cites Five9 March survey that **86%** say empathy/human connection &gt; quick response (**Five9 primary not re-fetched here**—treat Five9 % as **(unverified)** unless checked on Five9). — [Customers still don’t love AI in customer service](https://www.customerexperiencedive.com/news/customers-dislike-ai-customer-service/757711/) (fetched 2026-11-15)
- **(survey / primary newsroom)** Zendesk 2025 CX Trends (published Nov 20, 2024; data June–July 2024): ~**5,100 consumers** + **5,400** leaders/agents/buyers, 22 countries. **64%** of consumers more likely to trust AI agents that feel friendly/empathetic; **61%** expect AI interactions personalized; **63%** would switch after one bad experience (+9% YoY). **73%** of agents say AI copilot would help them; **75%** of CX leaders expect **80%** of interactions resolved without human intervention “in the next few years” (leader expectation, not consumer preference). — [Zendesk 2025 CX Trends Report newsroom](https://www.zendesk.com/newsroom/articles/2025-cx-trends-report/) (fetched 2026-11-15)
- **(survey / HubSpot 2024 leaders)** HubSpot 2024 State of Service (survey of **1,537** CX leaders, March 2024): **86%** of CRM leaders who use AI say it positively impacted CSAT; **83%** say AI improved response times; discusses AI chatbots for 24/7 and escalation. — [2024 HubSpot State of Service PDF](https://www.hubspot.com/hubfs/2024%20HubSpot%20State%20of%20Service.pdf) (fetched 2026-11-15)
- **(survey / Zendesk 2024)** Zendesk CX Trends 2024 ungated page: **51%** of consumers say they prefer interacting with bots over humans when they want **immediate** service (context: instant experiences). — [CX Trends 2024 – instant experiences](https://www.zendesk.com/publications/cx-trends-2024-ungated/businesses-are-heavily-focused-on-being-able-to-instantly-modify-user-experiences.html) (search snippet, 2026-11-15)
- **(older HubSpot consumer mini-survey)** HubSpot blog: survey of **100** US consumers—**59%** only want live chat with humans; **30%** prefer humans but will use bots if needed; **66%** expect response within **five minutes**. Small n. — [How Consumers Use Live Chat…](https://blog.hubspot.com/service/live-chat-consumer-behavior) (search snippet, 2026-11-15)

### Inferences
- Consumer preference data supports Kudo Surf’s **AI + human handoff** design: use bot for speed (hours, prices, location, “are you open”, lesson FAQ) and escalate bookings/payments/complaints to humans.
- Leader-reported CSAT gains from AI (HubSpot 2024) can coexist with consumer aversion (2025 HubSpot×SurveyMonkey)—measure **guest CSAT on Chatwoot**, not vendor claims.

### Gaps
- No Meta-published consumer survey specifically on Messenger/WhatsApp bot satisfaction for tourism SMBs found.
- Philippines-specific chatbot preference breakdown not found in these primary reports (seven markets for HubSpot×SurveyMonkey—PH membership **(unverified)** without full market list check).
- Five9 “86% empathy” figure not verified on Five9 primary.

---

## Broadcast opt-out / block rates and quality-rating impacts

### Takeaway
Meta/WhatsApp publish **mechanisms and qualitative enforcement** (quality rating Green/Yellow/Red from ~7 days of user feedback including blocks/reports; opt-in required; honor opt-outs; marketing suspensions after significant blocks/reports) but **do not publish numeric industry-wide opt-out or block rate benchmarks**. No official “X% block rate” threshold was found.

### Cited Findings
- **(official Meta / developers)** Message quality is based on how users received messages over the **past seven days**, weighted by recency; signals include **blocks, reports, mutes, archives**, and block reasons. Guidelines: follow Business Messaging Policy; only message opted-in users; personalize; avoid open-ended welcome blasts; avoid too many messages/day; optimize length. Quality rating + messaging limits shown in WhatsApp Manager → Account tools → Phone numbers. High-traffic numbers can change quality **within minutes**. — [Service messages / Message quality](https://developers.facebook.com/documentation/business-messaging/whatsapp/messages/send-messages/) (Updated Nov 4, 2026; fetched 2026-11-15)
- **(official Meta Business Help)** Quality rating based on messages customers received over past **7 days**, from feedback such as block reasons and reporting. States: **Green = High**, **Yellow = Medium**, **Red = Low**. Green helps eligibility for more features. Yellow/Red: hover for block-reason insights when available. Customer-selectable block reasons include: **No longer needed**, **Didn’t sign up**, **Spam**, **Offensive messages**, **No reason**. 30-day quality history via Settings icon. Note: phone number statuses **Flagged** and **Restricted discontinued as of Oct 7, 2025**. — [About WhatsApp Business quality ratings and message limits](https://www.facebook.com/business/help/896873687365001) (HTML extract 2026-11-15)
- **(official WhatsApp Business Policy)** Contact only if you have number/username **and** opt-in; respect all block/discontinue/opt-out requests (including removing from contacts); systems may limit messages/calls based on user feedback; significant negative feedback can limit/remove access. Best practices: category-specific opt-in, separate call opt-in, clear opt-out. — [WhatsApp Business Policy](https://whatsappbusiness.com/policy/) (fetched 2026-11-15)
- **(official WhatsApp Help)** If a **significant number** of users report/block due to unwanted messages → warning; continued spam → **marketing messages suspended for three days**, then auto-reinstate. Repeated restrictions may lengthen suspensions. Advice: only message opted-in; remove inactive contacts; match signup expectations. No numeric % published. — [Can't send marketing messages](https://faq.whatsapp.com/740266744985664) (fetched 2026-11-15)
- **(official WhatsApp marketing best-practices PDF)** Quality system uses user controls, quality ratings, template pausing, messaging limits. Opt-in requirements restated; monitor quality especially when rolling out new opt-in methods; template insights include **top block reason**; experiment gradually and monitor warnings **7–10 days**. Claims such as “79% of online adults message with a business at least once a week” appear in this Meta/WhatsApp marketing PDF (attribution methodology inside PDF not independently audited here). — [Best Practices for Marketing Messages on WhatsApp](https://whatsappbusiness.com/wp-content/uploads/2026/04/Best-Practices-for-Marketing-Messages-on-WhatsApp-.pdf) (path dated 2026/04; fetched 2026-11-15)
- **Official numeric opt-out/block rate thresholds:** **not found** in sources above.

### Inferences
- For Kudo Surf broadcasts (lesson promos, swell/shop drops): obtain **explicit category opt-in**, include easy opt-out, keep frequency low, and watch Chatwoot/WhatsApp Manager quality + block reasons—especially after first campaigns.
- “Significant number” enforcement is intentionally vague; operate conservatively rather than chasing an unpublished %.

### Gaps
- No official Meta percentage for typical SMB broadcast unsubscribe, block, or report rates.
- No public formula mapping block rate → Green/Yellow/Red.
- Anecdotal practitioner “% blocked after blast” forum claims were not systematically collected in this pass.

---

## Practical tips for a PH surf shop: bookings, lessons, shop sales via WhatsApp/Messenger

### Takeaway
PH tourism practitioners consistently (anecdotally) advise: **Messenger for local/Page/ad demand**, **WhatsApp for foreign guests**; answer fast; don’t run inventory only inside chat threads; send a **booking link + deposit**; keep **one calendar**; use automation for FAQs with human close for payment/schedule. Pair with Meta badge/away rules and WhatsApp quality/opt-in rules above.

### Cited Findings
- **(anecdotal / PH vendor blog)** Messenger = most local “how much / open tomorrow / book Saturday” via Page & ads; WhatsApp stronger for resorts/dive shops in Boracay, El Nido, **Siargao** with foreign guests; suggest audit last 100 enquiries by app; automate both if needed; one Google Calendar; optionally move booked guests to WhatsApp for reminders/templates. — [NextReply: Messenger vs Viber vs WhatsApp PH](https://nextreply.io/blog/messenger-vs-viber-vs-whatsapp-philippines/) (2026; anecdotal)
- **(anecdotal / PH resort ops)** Stop running reservations solely on Messenger: put inventory in a live calendar; require deposit; put booking link in FB bio/pinned post/QR; keep Messenger for questions/directions; reconcile payments from records not chat scroll; own guest list for re-marketing. — [SunEasy: How to Manage Beach Resort Reservations (PH)](https://suneasy.app/en/stop-running-your-resort-on-messenger) (anecdotal/product blog)
- **(anecdotal)** Small hotels lose Messenger bookings before payment due to slow replies, manual availability checks, friction typing details, untrusted personal payment instructions, slow confirmation—recommend clear rates/availability, business-tied payment link, fast confirmation. — [iuvareai: Messenger booking flow](https://iuvareai.com/blog/how-small-hotels-can-increase-direct-bookings-by-fixing-the-messenger-booking-flow) (anecdotal)
- **(anecdotal)** Tour-guide WhatsApp automation PH: auto-replies for after-hours, quick replies for package price/inclusions, buttons/lists, booking confirmations; keep tone personal (“kuya”/“ate” where appropriate). — [BossBot: WhatsApp Automation for PH Tour Guides](https://bossbot.uk/blog/whatsapp-tour-guide-philippines) (anecdotal)
- **(official Meta — applicable ops)** Use Away + away messages so closed hours don’t destroy response metrics; keyword automations for common questions; Business Suite or BSP for multi-channel. — Meta Inbox Help + Away Help (links above)
- **(official WhatsApp — applicable ops)** Prefer expected, timely, relevant messages; separate promotional opt-in; monitor quality when adding bots/broadcasts; CTWA can itself be an opt-in surface per best-practices PDF. — Policy + Best Practices PDF + CTWA Help (links above)
- **(survey-informed, not PH-specific)** Prefer human for complex/payment; bot OK when guests want immediate answers—disclose AI and offer easy “talk to a person.” — HubSpot×SurveyMonkey + Zendesk findings (links above)

### Inferences (Kudo Surf–specific recommendations grounded in cited patterns)
- Pilot Chatwoot: route **FB/IG Messenger** and **WhatsApp** into one inbox; bot handles FAQs (lesson lengths, prices, meeting point, gear rental, shop hours); **handoff** on “book/pay/custom dates/group size/complaints.”
- Run CTM for local/PH reach from the 67K Page; CTWA for tourist campaigns; staff the inbox during ad flight windows to protect the Very responsive badge.
- Move confirmation out of free-text chat: canned reply with **booking link + deposit instructions branded to the business**; shared lesson calendar to avoid double-booking instructors.
- For broadcasts (swell alerts, shop promos): only opted-in WhatsApp contacts; start small; watch quality rating for 7–10 days.

### Gaps
- No primary research study specific to Siargao surf schools’ channel mix or bot CSAT.
- No official Meta playbook for surf/tourism SMBs.
- Payment-rail specifics (GCash, Maya, card links) for PH chat checkout not researched in this pass.

---

## Cross-cutting notes for the report writer

| Claim type | How marked |
|---|---|
| Meta Help / developers / WhatsApp policy | **(official Meta)** |
| HubSpot, SurveyMonkey, Zendesk survey publications | **(survey / primary)** |
| Chatwoot user guide | **(BSP docs)** |
| PH tourism/inbox vendor blogs | **(anecdotal)** |
| Stats only seen via secondary press without primary PDF/HTML | **(unverified)** |

**Conflicts to preserve, not smooth over:** Very responsive badge **15 minutes** (current Help) vs **5 minutes** (older Meta news/admin guide). Consumer aversion to AI support (2025 HubSpot×SurveyMonkey) vs leader optimism (HubSpot 2024 / Zendesk leaders expecting autonomous resolution).
