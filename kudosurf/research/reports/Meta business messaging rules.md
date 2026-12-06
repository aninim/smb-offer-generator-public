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
