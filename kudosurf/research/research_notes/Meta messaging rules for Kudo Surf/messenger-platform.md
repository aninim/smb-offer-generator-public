# Messenger Platform messaging rules (Kudo Surf / KS Boardriders — Chatwoot Cloud)

Research access date: **2026-11-15**. Scope: official Meta Messenger Platform rules for a Siargao surf shop using unified inbox + AI bot via Chatwoot Cloud. Prefer `developers.facebook.com` / `facebook.com/business`. Numbers only when stated in cited sources; otherwise marked `(unverified)`.

**Context for Kudo Surf:** Philippines is listed for Marketing Messages business availability and for Utility Messages (launch geos). Chatwoot Cloud typically connects via Meta’s partner/app flow; own-Page vs multi-tenant App Review rules still matter for any custom Meta app.

---

## 24h standard messaging window: exact rules

### Takeaway
Most conversations open a **24-hour** standard messaging window after a user action; Click-to-Messenger / Click-to-Direct ad first replies may extend that window to **up to 7 days**. Inside the window, promotional content is allowed.

### Cited Findings
- Conversation must be initiated by the person; the business cannot freely open cold Messenger threads via the free Send API. — [Send a message - Messenger Platform](https://developers.facebook.com/documentation/business-messaging/messenger-platform/send-messages) (Updated: Sep 28, 2026; accessed 2026-11-15)
- “For most user actions, it lasts **24 hours**. When the user action is a person sending their first message after clicking a **Click-to-Messenger or Click-to-Direct ad**, the window may last **up to 7 days** from that message.” — [Send a message](https://developers.facebook.com/documentation/business-messaging/messenger-platform/send-messages) (Updated: Sep 28, 2026); same wording in [Messenger Platform and IG Messaging API policy](https://developers.facebook.com/documentation/business-messaging/messenger-platform/policy) (Updated: Sep 28, 2026); [Overview](https://developers.facebook.com/documentation/business-messaging/messenger-platform/overview) (Updated: Sep 28, 2026); [Developer Policies §5.6.1.a](https://developers.facebook.com/devpolicy/) (accessed 2026-11-15)
- Messages sent **within** the standard messaging window **may contain promotional content**. — [Send a message](https://developers.facebook.com/documentation/business-messaging/messenger-platform/send-messages); [Policy](https://developers.facebook.com/documentation/business-messaging/messenger-platform/policy) (both Updated: Sep 28, 2026)
- User actions that open the window (non-exhaustive): user sends a message; clicks Get Started / CTA; Click-to-Messenger/Direct ad then first message (up to 7 days); Send to Messenger / Checkbox plugin; m.me / ig.me into existing thread; reacts to a message (e.g. marketing message); comments on a Page/IG post; visitor post on Page. — [Send a message](https://developers.facebook.com/documentation/business-messaging/messenger-platform/send-messages); [Policy – Standard messaging](https://developers.facebook.com/documentation/business-messaging/messenger-platform/policy) (Updated: Sep 28, 2026)
- Users may **block or mute** a conversation at any time. — [Policy](https://developers.facebook.com/documentation/business-messaging/messenger-platform/policy) (Updated: Sep 28, 2026)
- Messaging types inside the window: `RESPONSE` (reply to a received message) and `UPDATE` (proactive, not a reply)—both may be promotional/non-promotional **only during** the standard window. Outside the window requires a tagged (non-promotional) message. — [Send a message – Messaging types](https://developers.facebook.com/documentation/business-messaging/messenger-platform/send-messages) (Updated: Sep 28, 2026)
- Graph `messaging_type` enum includes `RESPONSE`, `UPDATE`, `MESSAGE_TAG`, and `UTILITY`. — [Graph API Page Messages](https://developers.facebook.com/docs/graph-api/reference/page/messages/) (accessed 2026-11-15)
- Outside-window promotional re-engagement paths officially pointed to include Message Tags (non-promo), Utility Messaging, Marketing Messages, Sponsored Messages, OTN (policy cross-links). — [Policy – Standard messaging](https://developers.facebook.com/documentation/business-messaging/messenger-platform/policy) (Updated: Sep 28, 2026)

### Inferences
- For organic Page inbox (typical surf-shop DMs about boards, lessons, shipping), plan on **24 hours** unless the thread started from a Click-to-Messenger/Direct ad where Meta may grant up to 7 days.
- AI bot + human inbox (Chatwoot hybrid) should treat “reply while window open” as the default free channel for promos (stock drops, packages); after window close, use only allowed tags/utility/OTN/marketing/sponsored paths.

### Gaps
- Exact clock start/stop for edge cases (timezone, delayed delivery) not specified beyond “from that message.”
- Whether Chatwoot Cloud’s connector automatically applies the correct `messaging_type` / tags is product-specific, not documented in Meta’s platform pages reviewed here.

---

## Currently allowed message tags in 2026 (ACCOUNT_UPDATE, POST_PURCHASE_UPDATE, CONFIRMED_EVENT_UPDATE, HUMAN_AGENT)

### Takeaway
As of the access date (after **April 27, 2026**), official Send docs say API requests with `CONFIRMED_EVENT_UPDATE`, `ACCOUNT_UPDATE`, and `POST_PURCHASE_UPDATE` receive **error code 100**. **HUMAN_AGENT** remains described as the escalation tag for manual replies within **7 days**. Utility messages are the intended replacement for the three retired tags.

### Cited Findings
- “**Effective April 27th, 2026**, all API requests containing the Message Tags **CONFIRMED_EVENT_UPDATE**, **ACCOUNT_UPDATE**, and **POST_PURCHASE_UPDATE** will receive **error code 100**.” — [Send a message – Message tags](https://developers.facebook.com/documentation/business-messaging/messenger-platform/send-messages) (Updated: Sep 28, 2026; accessed 2026-11-15)
- Message Tags are for personally relevant updates outside the standard window (examples: shipping/delivery, reservation/flight, account alerts). They **must not** be used for promotional content (deals, offers, coupons, discounts). Misuse may restrict Page/IG messaging. — [Send a message](https://developers.facebook.com/documentation/business-messaging/messenger-platform/send-messages); [Policy – Message tags](https://developers.facebook.com/documentation/business-messaging/messenger-platform/policy) (Updated: Sep 28, 2026); [Developer Policies §5.6.2.c](https://developers.facebook.com/devpolicy/) (accessed 2026-11-15)
- “For messaging flows that require an escalation path, the **Human Agent** tag allows a business representative to manually respond to a person’s messages within a **7-day period**.” — [Send a message](https://developers.facebook.com/documentation/business-messaging/messenger-platform/send-messages); [Policy](https://developers.facebook.com/documentation/business-messaging/messenger-platform/policy) (Updated: Sep 28, 2026)
- Utility messages are designed to replace Post Purchase Update, Confirmed Event Update, and Account Update tags. — [Utility messages blog](https://developers.facebook.com/blog/post/2025/07/29/simplify-customer-updates-with-utility-messages-on-messenger/) (July 29, 2025); [Marketing Messages FAQ](https://developers.facebook.com/documentation/business-messaging/messenger-platform/marketing-messages-on-messenger/faq) (Updated: Sep 28, 2026)
- Marketing FAQ also states those three tags “will be deprecated on **January 12, 2026**” (date wording conflicts with Send doc’s April 27, 2026 error-100 date; both dates are **before** access date 2026-11-15). — [Marketing Messages FAQ](https://developers.facebook.com/documentation/business-messaging/messenger-platform/marketing-messages-on-messenger/faq) (Updated: Sep 28, 2026)
- News publishers may use `NON_PROMOTIONAL_SUBSCRIPTION` (NPI-registered pages only)—not applicable to a surf shop. — [Policy – News messaging](https://developers.facebook.com/documentation/business-messaging/messenger-platform/policy) (Updated: Sep 28, 2026)
- Outside-window `messaging_type` for tagged sends: `MESSAGE_TAG` = non-promotional message outside the 24-hour window with a message tag. — [Graph API Page Messages](https://developers.facebook.com/docs/graph-api/reference/page/messages/) (accessed 2026-11-15)

### Inferences
- For Kudo Surf as of 2026-11-15: do **not** plan Chatwoot/automation flows on ACCOUNT_UPDATE / POST_PURCHASE_UPDATE / CONFIRMED_EVENT_UPDATE; use **Utility Messages** (Philippines listed) for order/appointment/account-style updates.
- The only classic tag still clearly positioned for general businesses in current Send/Policy text is **HUMAN_AGENT** (plus news-only `NON_PROMOTIONAL_SUBSCRIPTION`).

### Gaps
- Current Send doc no longer enumerates a full live tag table in the fetched page body; complete residual tag list beyond HUMAN_AGENT / news tag not exhaustively confirmed in one table on that page.
- Whether Chatwoot Cloud already maps “human takeover” to `HUMAN_AGENT` / feature review is **(unverified)** in Meta docs alone.

---

## HUMAN_AGENT tag: 7-day window, permission / feature review

### Takeaway
`human_agent` / Human Agent feature allows a **human** to reply within **7 days** of the user’s message when the issue cannot be resolved in the standard window. It requires **App Review** and **business verification** for live data; Meta marks it optional and only for custom inbox / escalation use cases.

### Cited Findings
- Feature: human agent may respond using the **human_agent** tag **within 7 days of a user’s message**. Allowed usage: human support when the issue cannot be resolved in the standard messaging window (e.g. weekend closure, issue needs >24 hours). — [Human Agent feature reference](https://developers.facebook.com/docs/features-reference/human-agent/) (Updated: Jul 1, 2026; accessed 2026-11-15)
- Requires successful **App Review** before live data access; only available with **business verification**; additional contracts may be required. — [Human Agent](https://developers.facebook.com/docs/features-reference/human-agent/) (Updated: Jul 1, 2026)
- For apps processing only your own Instagram Professional account: Human Agent is **optional**; request only if you have a custom inbox for human escalations and agents need up to 7 days via message tags. App Review description must explain why replies may take up to 7 days instead of 24 hours; screencast of human agent responding required (or reuse prior screencast if submitted with IG permission). — [Apps For Your Own Business](https://developers.facebook.com/documentation/business-messaging/instagram-messaging/app-review/apps-for-your-own-business) (Updated: Jun 30, 2026; accessed 2026-11-15)
- Policy overview: Human Agent tag allows manual response within a **separate 7-day period**. — [Policy](https://developers.facebook.com/documentation/business-messaging/messenger-platform/policy) (Updated: Sep 28, 2026)

### Inferences
- Relevant to Chatwoot human agents handling board orders / lesson booking issues that spill past 24h—but only if the connecting Meta app has Human Agent Advanced Access approved.
- If using Chatwoot Cloud’s Meta app (not a Kudo-owned app), feature access depends on **Chatwoot’s** approved features **(unverified here)**.

### Gaps
- Exact API parameter casing (`HUMAN_AGENT` vs `human_agent`) appears as `human_agent` in the feature reference and “Human Agent tag” in Send/Policy; live enum string should be confirmed in Send API reference (that page fetch returned thin/empty HTML in this pass).
- Whether HUMAN_AGENT content may include any promotional language: Send/Policy ban promotional content for Message Tags generally—assume no promos.

---

## One-time notification (OTN), recurring notifications, “Marketing Messages on Messenger” status (2026)

### Takeaway
**OTN** remains documented (still labeled Beta in Policy): one user-requested follow-up, **one-use token**, expires within **1 year**, Messenger-only. **Recurring Notifications** (legacy marketing/subscription API) were scheduled for discontinuation by early 2026 (docs conflict on Jan 12 vs Feb 10). **Marketing Message API for Messenger** is the paid successor; Philippines is in the business availability list; limit **up to one marketing message per unique user per day** per Page.

### Cited Findings

**OTN**
- OTN lets a Page request permission to send **one** follow-up after the standard window for time-sensitive, personally relevant use cases (e.g. back-in-stock). Token = single send; **can only be used once**; **expires within 1 year** of creation. Not available for IG Messaging API. Policy still labels “One-Time Notification API **(Beta)**.” — [Policy – One-time notification](https://developers.facebook.com/documentation/business-messaging/messenger-platform/policy) (Updated: Sep 28, 2026)
- Send overview: ask permission for one follow-up; examples appointment reminder / back in stock; not on IG Messaging API. — [Send a message – One-time notifications](https://developers.facebook.com/documentation/business-messaging/messenger-platform/send-messages) (Updated: Sep 28, 2026)
- Dedicated OTN URL under new docs path returned HTTP 200 but near-empty body via curl in this research pass; policy text above is the reliable official summary (accessed 2026-11-15).

**Recurring Notifications → Marketing Messages**
- Meta Business Help Center: “Marketing messages (also known as Recurring Notifications) … on Messenger API will go away on **February 10, 2026**.” From Sep 1, 2025: no new integrations; cooldown 24h → 48h. Migrate to Marketing Messages API. — [Recurring Notifications will go away in 2026](https://www.facebook.com/business/help/1321849029608125) (accessed 2026-11-15)
- Marketing FAQ (Updated Sep 28, 2026): “Recurring Notifications will be deprecated on **January 12, 2026**” *and* “On **February 10th, 2026**, Recurring Notifications … discontinued … globally, **except** AU, EU, JP, KR, and UK” with API errors elsewhere; urge migration before end of 2025. — [Marketing Messages FAQ](https://developers.facebook.com/documentation/business-messaging/messenger-platform/marketing-messages-on-messenger/faq) (Updated: Sep 28, 2026)
- Same FAQ: Marketing Message API for Messenger launched to tech providers **July 1, 2025**; businesses via tech providers only in listed countries including **Philippines**. — [FAQ – Availability](https://developers.facebook.com/documentation/business-messaging/messenger-platform/marketing-messages-on-messenger/faq)
- Blog (July 2, 2025): marketing messages available in Marketing API to developers globally; business access limited to listed countries including **Philippines**. — [Re-engage customers with marketing messages on Messenger](https://developers.facebook.com/blog/post/2025/07/02/re-engage-customers-with-marketing-messages-on-messenger/)
- Marketing messages are a **paid** solution; businesses pay **per delivered** message; billed with Meta ads. — [FAQ](https://developers.facebook.com/documentation/business-messaging/messenger-platform/marketing-messages-on-messenger/faq) (Updated: Sep 28, 2026)
- “An individual Page can send **up to one marketing message to a unique user per day**.” — [FAQ](https://developers.facebook.com/documentation/business-messaging/messenger-platform/marketing-messages-on-messenger/faq)
- Changelog: subscription_token cooldown updated from 24 hours to **12 hours** for Marketing Message API sends. — [Marketing Message API Changelog](https://developers.facebook.com/documentation/business-messaging/messenger-platform/marketing-messages-on-messenger/changelog) (accessed 2026-11-15)
- FAQ troubleshooting also references **12 hours** and **90 day** limits on send failures (exact 90-day rule text not fully expanded in the excerpt beyond error-on-limit). — [FAQ](https://developers.facebook.com/documentation/business-messaging/messenger-platform/marketing-messages-on-messenger/faq)
- User reply to a marketing message opens a **new 24-hour** free response window; businesses not charged for those replies. — [FAQ](https://developers.facebook.com/documentation/business-messaging/messenger-platform/marketing-messages-on-messenger/faq)
- Subscriber acquisition: Ads that Click to Messenger; CRM list upload (email/phone); in-thread opt-in templates. PSID cannot be uploaded in CRM list. Subscription tokens do not expire unless opt-out. — [FAQ](https://developers.facebook.com/documentation/business-messaging/messenger-platform/marketing-messages-on-messenger/faq)
- Partner prerequisites include Business-type app, Advanced access permissions, Facebook Login for Business / system user token, webhooks. Permission `marketing_messages_messenger` (deps: `ads_management`, `pages_messaging`) exists for paid marketing sends. — [FAQ](https://developers.facebook.com/documentation/business-messaging/messenger-platform/marketing-messages-on-messenger/faq); [Permissions Reference](https://developers.facebook.com/docs/permissions/) (Updated: Oct 19, 2026)

### Inferences
- As of 2026-11-15, Kudo Surf should treat **Marketing Messages API** (not Recurring Notifications) as the promotional outside-window channel if Chatwoot/partner supports it; Philippines is in Meta’s listed business geos.
- OTN fits one-shot “notify me when board size X is back” better than paid marketing, but still needs user opt-in UI support in the bot.

### Gaps
- Exact PHP / Philippines **pricing** per delivered marketing message: not published as a fixed number in the FAQ (estimate APIs exist; no public flat rate found) → **(unverified)**.
- Whether Chatwoot Cloud exposes Marketing Messages / OTN natively: not covered in Meta docs.
- OTN detailed request/send API samples: dedicated page content incomplete via curl/WebFetch in this pass.

---

## Sponsored messages status

### Takeaway
**Conflict across official Meta surfaces:** Marketing Messages FAQ states Sponsored Messages were **deprecated July 31, 2024**, while Messenger Send/Policy docs (Updated Sep 28, 2026) and Meta for Business ads pages still describe Sponsored Messages as a re-engagement ad format. Treat status as **contested / verify in Ads Manager before planning**.

### Cited Findings
- Marketing FAQ: “**Sponsored Messages, deprecated on July 31, 2024**, was an ephemeral ad format that appeared in inbox. Marketing messages is a persistent paid message … within the chat thread.” — [Marketing Messages FAQ](https://developers.facebook.com/documentation/business-messaging/messenger-platform/marketing-messages-on-messenger/faq) (Updated: Sep 28, 2026; accessed 2026-11-15)
- Send docs still describe Sponsored Messages: promotional or non-promotional after window expiry to people who previously messaged the Page; annotated “Sponsored”; must comply with advertising policies; not available for IG Messaging API. — [Send a message – Sponsored messages](https://developers.facebook.com/documentation/business-messaging/messenger-platform/send-messages) (Updated: Sep 28, 2026)
- Policy still lists Sponsored Messages as allowing promotional content outside the standard window (Messenger only). — [Policy](https://developers.facebook.com/documentation/business-messaging/messenger-platform/policy) (Updated: Sep 28, 2026)
- Meta for Business Messenger ads page still markets: “Retarget your customers with Sponsored messages” for people who already talked to the business in Messenger. — [Messenger Ads](https://www.facebook.com/business/ads/messenger-ads) (accessed 2026-11-15)
- Send Message tags section still says businesses wanting promotional messages outside the window should use “Sponsored Messages or One-Time Notifications” (does not mention Marketing Messages in that sentence). — [Send a message](https://developers.facebook.com/documentation/business-messaging/messenger-platform/send-messages) (Updated: Sep 28, 2026)

### Inferences
- For planning Chatwoot + Meta ads: prefer **Marketing Messages** as the documented 2025–2026 re-engagement product; confirm Sponsored Message campaign creation still works in Ads Manager for the Page before relying on it.

### Gaps
- No Ads Manager screenshot/status check performed (read-only research; no login). Live create-flow availability **(unverified)**.

---

## Messenger Platform Policy key points for businesses

### Takeaway
Core business rules: user-initiated / consented messaging; 24h (or up-to-7-day ad) window for free promo-capable replies; tags/utility only for intended non-promo use; marketing via Marketing Messages API; bots must meet responsiveness rules; disclose automated experiences where required; no spam/healthcare P2P/payment-card sharing.

### Cited Findings
- Platform free to use for Page/IG messaging when people initiate; person must initiate. — [Overview](https://developers.facebook.com/documentation/business-messaging/messenger-platform/overview) (Updated: Sep 28, 2026)
- Developer Policies §5: obtain legally sufficient **opt-in**; provide **opt-out** and honor immediately; tech providers must bind clients to Meta policies; avoid excessive negative feedback (can cause feature limits / rate limits / removal); maintain Page with accurate support contact (mailing address + email/web/phone). — [Developer Policies §5](https://developers.facebook.com/devpolicy/) (accessed 2026-11-15)
- Acceptable: message within standard window or send Marketing Messages per Developer Docs; Message Tags / templates / utility messages only for intended purposes. — [Developer Policies §5.6.1](https://developers.facebook.com/devpolicy/)
- Unacceptable: spam/bots at high frequency; Message Tags or utility messages used for promotional content—use **Marketing Messages API** for marketing. — [Developer Policies §5.6.2.b–c](https://developers.facebook.com/devpolicy/)
- Don’t share/ask for payment card / financial account numbers in messages; don’t sell digital goods via Messenger/IG messaging features. — [Developer Policies §5.6.6](https://developers.facebook.com/devpolicy/)
- Automated disclosure: when required by law, disclose bot at conversation start, after significant lapse, or when switching human→automated; special attention CA and DE users; recommend disclosure even when not legally required. — [Policy](https://developers.facebook.com/documentation/business-messaging/messenger-platform/policy); [Send a message](https://developers.facebook.com/documentation/business-messaging/messenger-platform/send-messages) (Updated: Sep 28, 2026)
- Responsiveness: **automated** bots must respond to **any and all** user input (freeform, quick replies, CTAs, persistent menu; Get Started excluded) within **30 seconds**. Applies to bots identified as automated in App Dashboard. Hybrid/manual types differ. Violations: Page Support Inbox notice; failure to fix within **7 days** may limit sending. — [Policy – Responsiveness](https://developers.facebook.com/documentation/business-messaging/messenger-platform/policy) (Updated: Sep 28, 2026)
- App Review guidance: keep average response time under **one minute** (best practice, distinct from 30-second automated policy). — [Messenger Platform app review](https://developers.facebook.com/documentation/business-messaging/messenger-platform/app-review) (Updated: Mar 24, 2026)
- Private replies: single message within **7 days** of comment/visitor post. — [Policy](https://developers.facebook.com/documentation/business-messaging/messenger-platform/policy); [Send a message](https://developers.facebook.com/documentation/business-messaging/messenger-platform/send-messages) (Updated: Sep 28, 2026)
- Utility messages: order/account/appointment templates; **no marketing materials**; require `page_utility_messaging`; Philippines included in July 2025 launch geos. — [Send a utility message](https://developers.facebook.com/documentation/business-messaging/messenger-platform/send-messages/utility-messages) (Updated: Mar 13, 2026); [Utility blog](https://developers.facebook.com/blog/post/2025/07/29/simplify-customer-updates-with-utility-messages-on-messenger/) (July 29, 2025)

### Inferences
- Chatwoot AI bot for Kudo Surf should: (1) disclose automation, (2) answer within 30s if classified as automated, (3) hand off to humans with HUMAN_AGENT where approved, (4) never use tags/utility for surfboard promo blasts—use Marketing Messages or in-window RESPONSE/UPDATE.

### Gaps
- How Meta classifies Chatwoot Cloud bots (automated vs hybrid vs manual) for a given Page: not in public docs **(unverified)**.

---

## pages_messaging permission: App Review vs standard access when messaging your own Page

### Takeaway
**Standard Access** covers users/roles on the app; **Advanced Access** needed for people without a role and requires App Review (+ Business Verification for advanced access). Messenger Overview states App Review is **not required if you only send/receive for your own Facebook Page**. `pages_messaging` manages Page Messenger conversations/calls; dependencies include `pages_manage_metadata` and `pages_show_list` (and `business_management` as dependency called out for review).

### Cited Findings
- Access levels: Standard Access (default) limits data to users with a Role on the app or Page; Advanced Access extends to all app users and requires App Review. — [Overview – Key concepts](https://developers.facebook.com/documentation/business-messaging/messenger-platform/overview) (Updated: Sep 28, 2026); [Access levels](https://developers.facebook.com/documentation/development/graph-api/overview/access-levels) (Updated: Jun 30, 2026)
- “App Review (if your app needs Advanced Access). **Not required if you only send and receive messages for your own Facebook Page.**” Business Verification required if app is used by people without a Role on the app. — [Overview – Before you begin](https://developers.facebook.com/documentation/business-messaging/messenger-platform/overview) (Updated: Sep 28, 2026)
- Permissions for Messenger: `pages_show_list`, `pages_manage_metadata`, `pages_messaging`, `pages_read_engagement`, `business_management`. `business_management` is a dependency for `pages_messaging` / `pages_show_list` / `instagram_manage_messages`. Page token requester needs `MESSAGING` and `MODERATE` Page tasks. — [Overview – Permissions](https://developers.facebook.com/documentation/business-messaging/messenger-platform/overview) (Updated: Sep 28, 2026)
- `pages_messaging`: manage/access Page conversations and calling in Messenger. Allowed: user-initiated interactive experiences; confirm purchases/orders/bookings; customer support messages; inbound/outbound calls. Dependencies: `pages_manage_metadata`, `pages_show_list`. App Review screencast: login + send message shown in Messenger client (or calling demos). — [Permissions Reference](https://developers.facebook.com/docs/permissions/) (Updated: Oct 19, 2026; accessed 2026-11-15)
- Advanced Access requires Business Verification (policy as of Feb 1, 2023 blog callout on access-levels page). Permissions with Standard Access only requestable from users with a role on the app. — [Access levels](https://developers.facebook.com/documentation/development/graph-api/overview/access-levels) (Updated: Jun 30, 2026)
- Messenger app review (public release checklist): policies, Community Standards, published Page, webhook `200 OK` within **20 seconds**, etc. — [Messenger Platform app review](https://developers.facebook.com/documentation/business-messaging/messenger-platform/app-review) (Updated: Mar 24, 2026)

### Inferences
- Solo shop owning Page + own Meta app: can develop with Standard Access / own-Page exception for basic send/receive; multi-tenant inbox (Chatwoot Cloud serving many Pages) requires Advanced Access / App Review on the **provider** app.
- HUMAN_AGENT is a separate feature review on top of `pages_messaging`.

### Gaps
- Exact Chatwoot Cloud permission set / whether Kudo’s admins grant Advanced Access tokens through Chatwoot’s app: product docs not fetched here.

---

## Rate limits / recipient limits for Messenger API

### Takeaway
Official Graph rate-limit docs give clear Messenger API formulas: **200 × engaged users** calls per rolling 24 hours; Send API **300 calls/sec/Page** for text/links/reactions/stickers and **10 calls/sec/Page** for audio/video; Conversations API **2 calls/sec/Page**; per-thread throttling possible. Marketing Messages add product-specific recipient cadence (**≤1/user/day** per Page). No separate global “max recipients” cap found for free Send API beyond engagement-based call budgets.

### Cited Findings
- Messenger API: `Calls within 24 hours = 200 * Number of Engaged Users`, where Engaged Users = number of people the business can message via Messenger. — [Rate Limits – Messenger API](https://developers.facebook.com/docs/graph-api/overview/rate-limiting/) (accessed 2026-11-15)
- Conversations API: **2 calls per second per Facebook Page**. — same source
- Send API: **300 calls per second per Page** for text, links, reactions, stickers; **10 calls per second per Page** for audio or video; may be rate limited if too many messages sent to a **single thread**. — same source
- Private Replies API: **750 calls per hour per Page** for private replies to comments on Instagram posts and reels (listed under Messenger Platform section). — same source
- Error **613** = rate limit exceeded on Send API error table. — [Send a message – Error handling](https://developers.facebook.com/documentation/business-messaging/messenger-platform/send-messages) (Updated: Sep 28, 2026)
- Overview notes high-volume messaging can temporarily disable inbox functionality. — [Overview](https://developers.facebook.com/documentation/business-messaging/messenger-platform/overview) (Updated: Sep 28, 2026)
- Marketing Messages: up to **one** marketing message to a unique user **per day** per Page; FAQ also references **12-hour** token cooldown (changelog) and errors when **12 hours** / **90 day** limits reached. — [FAQ](https://developers.facebook.com/documentation/business-messaging/messenger-platform/marketing-messages-on-messenger/faq); [Changelog](https://developers.facebook.com/documentation/business-messaging/messenger-platform/marketing-messages-on-messenger/changelog)
- Multiple images in one message: limited to **30 images** at once. — [Send a message](https://developers.facebook.com/documentation/business-messaging/messenger-platform/send-messages) (Updated: Sep 28, 2026)

### Inferences
- For a small Siargao shop volume, Send API throughput limits are unlikely to bind; the **24h messaging window** and tag/marketing policy matter far more than 300 cps.
- Broadcast-style promo to many PSIDs outside the window is not a free Send API use case—use Marketing Messages (paid, capped frequency) or Sponsored Messages if still creatable.

### Gaps
- Precise definition/measurement of “Number of Engaged Users” (dashboard metric name) not further detailed in the fetched section.
- Hard cap on distinct PSIDs messaged per day via free API: **not stated** in reviewed official rate-limit text → do not invent; mark **(unverified)**.

---

## Cross-cutting source conflicts (for report writer)

| Topic | Source A | Source B | Note |
| --- | --- | --- | --- |
| Utility tag kill date | Send docs: error 100 from **Apr 27, 2026** | Marketing FAQ: tags deprecated **Jan 12, 2026** | Both before access date; treat tags as dead |
| Recurring Notifications end | Business Help: **Feb 10, 2026** | FAQ also says deprecated **Jan 12, 2026** + Feb 10 geo carve-outs | Prefer Feb 10 + FAQ geo exceptions; note Jan 12 wording |
| Sponsored Messages | FAQ: deprecated **Jul 31, 2024** | Send/Policy (Sep 28, 2026) + facebook.com/business ads still describe them | Contested—verify in Ads Manager |

---

## Sources (primary)

- [Send a message - Messenger Platform](https://developers.facebook.com/documentation/business-messaging/messenger-platform/send-messages) — Updated Sep 28, 2026; accessed 2026-11-15
- [Messenger Platform and IG Messaging API policy](https://developers.facebook.com/documentation/business-messaging/messenger-platform/policy) — Updated Sep 28, 2026; accessed 2026-11-15
- [Overview for the Messenger Platform](https://developers.facebook.com/documentation/business-messaging/messenger-platform/overview) — Updated Sep 28, 2026; accessed 2026-11-15
- [Messenger Platform app review](https://developers.facebook.com/documentation/business-messaging/messenger-platform/app-review) — Updated Mar 24, 2026; accessed 2026-11-15
- [Human Agent feature](https://developers.facebook.com/docs/features-reference/human-agent/) — Updated Jul 1, 2026; accessed 2026-11-15
- [Apps For Your Own Business (IG App Review)](https://developers.facebook.com/documentation/business-messaging/instagram-messaging/app-review/apps-for-your-own-business) — Updated Jun 30, 2026; accessed 2026-11-15
- [Marketing Messages FAQ](https://developers.facebook.com/documentation/business-messaging/messenger-platform/marketing-messages-on-messenger/faq) — Updated Sep 28, 2026; accessed 2026-11-15
- [Marketing Message API Changelog](https://developers.facebook.com/documentation/business-messaging/messenger-platform/marketing-messages-on-messenger/changelog) — accessed 2026-11-15
- [Marketing messages blog](https://developers.facebook.com/blog/post/2025/07/02/re-engage-customers-with-marketing-messages-on-messenger/) — July 2, 2025
- [Utility messages blog](https://developers.facebook.com/blog/post/2025/07/29/simplify-customer-updates-with-utility-messages-on-messenger/) — July 29, 2025
- [Send a utility message](https://developers.facebook.com/documentation/business-messaging/messenger-platform/send-messages/utility-messages) — Updated Mar 13, 2026; accessed 2026-11-15
- [Graph API Rate Limits](https://developers.facebook.com/docs/graph-api/overview/rate-limiting/) — accessed 2026-11-15
- [Graph API Page Messages](https://developers.facebook.com/docs/graph-api/reference/page/messages/) — accessed 2026-11-15
- [Permissions Reference](https://developers.facebook.com/docs/permissions/) — Updated Oct 19, 2026; accessed 2026-11-15
- [Access levels](https://developers.facebook.com/documentation/development/graph-api/overview/access-levels) — Updated Jun 30, 2026; accessed 2026-11-15
- [Developer Policies](https://developers.facebook.com/devpolicy/) — accessed 2026-11-15
- [Recurring Notifications sunset (Meta Business Help)](https://www.facebook.com/business/help/1321849029608125) — accessed 2026-11-15
- [Messenger Ads / Sponsored messages (Meta for Business)](https://www.facebook.com/business/ads/messenger-ads) — accessed 2026-11-15

Raw HTML/text captures also under: `research_notes/Meta messaging rules for Kudo Surf/_raw/`
