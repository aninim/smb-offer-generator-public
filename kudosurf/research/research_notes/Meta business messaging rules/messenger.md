# Meta Messenger Platform messaging rules (as of 2026-11-15)

Research focus: rules relevant to Kudo Surf (Siargao, Philippines) planning Chatwoot Cloud + AI bot with staff handoff on their own Facebook Page. Access date for all claims unless noted: **2026-11-15**. Prefer official Meta developer / Business Help sources.

**Kudo Surf implication (context, not a Meta claim):** Day-to-day support (AI + staff) mostly lives inside the standard messaging window. Outside-window staff replies need `HUMAN_AGENT` (feature review). Booking/order-style updates should use Utility Messages (Philippines is an early utility geo). Promotional re-engagement after opt-in is Marketing Messages API (Philippines is an eligible business location), not legacy Recurring Notifications or Sponsored Messages.

---

## What is the 24h standard messaging window?

### Takeaway
For most user actions the standard messaging window lasts **24 hours**; promotional content is allowed inside it. A special case: first message after a Click-to-Messenger / Click-to-Direct ad may open a window of **up to 7 days**.

### Cited Findings
- The duration of the standard messaging window depends on the user action that opens it; for most user actions it lasts **24 hours**; when the action is a person sending their first message after clicking a Click-to-Messenger or Click-to-Direct ad, the window **may last up to 7 days** from that message — [Send a message – Messenger Platform](https://developers.facebook.com/documentation/business-messaging/messenger-platform/send-messages) (page accessed 2026-11-15; doc also mirrored on policy page Updated: Sep 28, 2026).
- Messages sent within the standard messaging window **may contain promotional content** — [Send a message](https://developers.facebook.com/documentation/business-messaging/messenger-platform/send-messages); [Messenger Platform and IG Messaging API policy](https://developers.facebook.com/documentation/business-messaging/messenger-platform/policy) (Updated: Sep 28, 2026).
- User actions that open the window include (non-exhaustive): person sends a message; clicks Get Started / CTA; Click-to-Messenger/Direct ad then first message; Send to Messenger / Checkbox plugin; m.me or ig.me link into an existing conversation; reacts to a message (e.g. marketing message); comments on a Page/IG post; publishes a visitor post on the Page — [Send a message](https://developers.facebook.com/documentation/business-messaging/messenger-platform/send-messages).
- Messaging types inside the window: **RESPONSE** (reply to a received message) and **UPDATE** (proactive, not a reply); both may be promotional or non-promotional and must be sent during the window — [Send a message](https://developers.facebook.com/documentation/business-messaging/messenger-platform/send-messages).
- Outside the window, **Tagged Message** (`MESSAGE_TAG`) must include an allowed message tag and **non-promotional** content — [Send a message](https://developers.facebook.com/documentation/business-messaging/messenger-platform/send-messages).
- People may **block or mute** a conversation at any time; Meta encourages responding as soon as possible — [Send a message](https://developers.facebook.com/documentation/business-messaging/messenger-platform/send-messages); [policy](https://developers.facebook.com/documentation/business-messaging/messenger-platform/policy).
- Overview restates: a person must initiate the conversation; the Messenger Platform is **free to use**; respond within the standard messaging window (24h typical / up to 7 days for CTM/CTD ad first message) — [Overview for the Messenger Platform](https://developers.facebook.com/documentation/business-messaging/messenger-platform/overview) (Updated: Sep 28, 2026).
- Private Replies (comment / visitor post → single Messenger message) are allowed within **7 days** of the referenced user action (separate from the standard window) — [policy](https://developers.facebook.com/documentation/business-messaging/messenger-platform/policy); [Send a message](https://developers.facebook.com/documentation/business-messaging/messenger-platform/send-messages).

### Inferences
- For a surf-shop support bot + handoff, nearly all organic customer chats start a **24-hour** RESPONSE/UPDATE window; promo (lessons, packages) is fine *inside* that window without tags.
- Click-to-Messenger ads may buy a longer first-reply window (up to 7 days) — useful for lead ads, not a general free 7-day messaging entitlement for every thread.
- Handover-protocol “extend_thread_control” (up to 7 days) is about **which app controls the thread**, not a substitute for messaging-policy windows; do not conflate with HUMAN_AGENT or the standard window — [Conversation Control](https://developers.facebook.com/docs/messenger-platform/handover-protocol/conversation-control/) (handover docs; verify against current Send policy for send eligibility).

### Gaps
- Exact clock start (message_received timestamp vs webhook delivery) is not spelled out beyond “from that message” / last user action language on the pages cited.
- Whether every reaction type reopens a full 24h window for all content types is described at high level only (“reacts to a message”).

---

## Which message tags still exist in 2026: ACCOUNT_UPDATE, POST_PURCHASE_UPDATE, CONFIRMED_EVENT_UPDATE, HUMAN_AGENT?

### Takeaway
As of **2026-11-15** (after Meta’s 2026 cutover dates), **ACCOUNT_UPDATE, POST_PURCHASE_UPDATE, and CONFIRMED_EVENT_UPDATE are retired** (API error 100). **HUMAN_AGENT remains**. Utility Messages are the intended replacement for the three retired tags; **CUSTOMER_FEEDBACK** still appears in Send API tag documentation for surveys (Messenger-only).

### Cited Findings
- **Effective April 27th, 2026**, all API requests containing Message Tags `CONFIRMED_EVENT_UPDATE`, `ACCOUNT_UPDATE`, and `POST_PURCHASE_UPDATE` will receive **error code 100** — [Send a message – Message tags](https://developers.facebook.com/documentation/business-messaging/messenger-platform/send-messages) (accessed 2026-11-15).
- Marketing Messages FAQ also states Utility templates replace those three tags and that the tags **will be deprecated on January 12, 2026** — [FAQs for the Marketing Message API for Messenger](https://developers.facebook.com/documentation/business-messaging/messenger-platform/marketing-messages-on-messenger/faq) (Updated: Sep 28, 2026). **Date conflict:** FAQ says Jan 12, 2026; Send Messages page says April 27, 2026 for hard error 100. Both dates are **before** research date 2026-11-15, so for current ops treat the three tags as **dead**.
- July 2025 Meta blog: Utility messages are designed **eventually to replace** Post Purchase Update, Confirmed Event Update, and Account Update message tags; utility messages available in Messenger Platform for developers/businesses/users in **Philippines, Thailand, USA, and Vietnam** — [Simplify customer updates with utility messages on Messenger](https://developers.facebook.com/blog/post/2025/07/29/simplify-customer-updates-with-utility-messages-on-messenger/) (blog date 2025-07-29; accessed via search 2026-11-15).
- Send Messages still documents **Human Agent** as allowing a business representative to **manually** respond within a **7-day** period for escalation paths; Message Tags may **not** be used for promotional content (deals, offers, coupons, discounts) — [Send a message](https://developers.facebook.com/documentation/business-messaging/messenger-platform/send-messages).
- Policy overview still lists Message Tags generally and names the Human Agent tag’s **separate 7-day period** — [policy](https://developers.facebook.com/documentation/business-messaging/messenger-platform/policy) (Updated: Sep 28, 2026).
- Human Agent feature page (Updated: **Jul 1, 2026**): Human Agent allows response with the `human_agent` tag **within 7 days** of a user’s message; allowed for issues that cannot be resolved in the standard window (e.g. weekend closure, needs >24h) — [Human Agent – Features Reference](https://developers.facebook.com/docs/features-reference/human-agent/).
- Send API reference (search/snippet of official docs; page body often JS-rendered): tags described include `ACCOUNT_UPDATE`, `CONFIRMED_EVENT_UPDATE`, `CUSTOMER_FEEDBACK`, `HUMAN_AGENT`; `CUSTOMER_FEEDBACK` only with Customer Feedback Template within 7 days; `HUMAN_AGENT` for human support within 7 days; **disallowed for HUMAN_AGENT includes automated messages** and content unrelated to the user inquiry — cited via Meta developers Send API / message-tag documentation surfaces such as [Send API reference](https://developers.facebook.com/docs/messenger-platform/reference/send-api) (content confirmed via search snippets 2026-11-15; full HTML fetch did not include tag bodies—JS-rendered).
- Customer Feedback Template docs: standard window 24h preferred; `CUSTOMER_FEEDBACK` tag allows sending the template within **7 days** of the customer’s last message; tag only with that template — [Customer Feedback Template](https://developers.facebook.com/docs/messenger-platform/send-messages/templates/customer-feedback-template/).
- Utility Messages (current product): pre-approved templates for orders, account updates, appointments; personalized fields and CTAs — [Send a message – Utility messages](https://developers.facebook.com/documentation/business-messaging/messenger-platform/send-messages). Graph `messaging_type` includes **`UTILITY`** alongside RESPONSE / UPDATE / MESSAGE_TAG — [Page Messages Graph API reference](https://developers.facebook.com/docs/graph-api/reference/page/messages/).

### Tag status table (researcher synthesis from citations above)

| Tag | Status as of 2026-11-15 | Notes |
|-----|-------------------------|--------|
| `ACCOUNT_UPDATE` | **Retired** | Error 100 after Apr 27, 2026 (Send Messages); FAQ deprecation Jan 12, 2026 |
| `POST_PURCHASE_UPDATE` | **Retired** | Same |
| `CONFIRMED_EVENT_UPDATE` | **Retired** | Same |
| `HUMAN_AGENT` | **Active** | 7-day human-only support; feature review required |
| `CUSTOMER_FEEDBACK` | **Appears still documented** | Survey template only; Messenger-only per Send API snippets |

### Inferences
- Kudo Surf should **not** plan booking reminders / order updates on the three retired tags; use **Utility Messages** (PH is an early utility market per Meta’s 2025 blog) or stay inside the 24h window.
- For Chatwoot staff handoff after the 24h window, **`HUMAN_AGENT` is the relevant remaining tag**—not ACCOUNT/POST_PURCHASE/CONFIRMED_EVENT.

### Gaps
- Could not re-fetch a fully rendered English Send API “supported tags” table in this session (JS shell); status of lesser-known tags beyond the four asked + CUSTOMER_FEEDBACK is incomplete from primary fetch.
- Whether `CUSTOMER_FEEDBACK` remains fully live post–utility rollout is documented on template docs but not cross-confirmed against a 2026 changelog entry in this pass.

---

## HUMAN_AGENT tag: 7-day window, permission / feature review?

### Takeaway
**Yes — 7 days** from the user’s message for **human** agent replies when the issue cannot be resolved in the standard window. The **Human Agent** feature requires **App Review** and **business verification**; it is **not** available under Standard Access / development mode alone (per Send API permission notes in official snippets).

### Cited Findings
- Feature allows a human agent to respond using the `human_agent` tag **within 7 days** of a user’s message; examples: business closed for weekend, issue needs more than 24 hours — [Human Agent](https://developers.facebook.com/docs/features-reference/human-agent/) (Updated: Jul 1, 2026).
- **Requires successful completion of the App Review process** before the app can access live data; **only available with business verification**; additional contracts may be required — [Human Agent](https://developers.facebook.com/docs/features-reference/human-agent/).
- Send Messages: Human Agent tag allows a business representative to **manually** respond within a **7-day** period — [Send a message](https://developers.facebook.com/documentation/business-messaging/messenger-platform/send-messages).
- Policy: Message tags include a Human Agent tag for manual responses within a **separate 7-day period** — [policy](https://developers.facebook.com/documentation/business-messaging/messenger-platform/policy).
- Instagram Messaging changelog (historical): Human Agent available to all developers for Messenger and Instagram; apply via App dashboard → Permissions and Features → Human Agent; previously approved beta apps must still apply — [Instagram messaging changelog](https://developers.facebook.com/documentation/business-messaging/instagram-messaging/changelog/).
- Send API snippets: Apps must apply for Human Agent via App dashboard → App review → Permissions & Features → Human Agent; **Human Agent permission is not available in standard access or development mode**; complete app review and provide clear instructions/demo of how the tag will be leveraged; **disallowed usages include automated messages** — [Send API reference](https://developers.facebook.com/docs/messenger-platform/reference/send-api) (via search snippets 2026-11-15).

### Inferences
- For Kudo Surf + Chatwoot: if Chatwoot Cloud is the Meta app (tech provider), **Chatwoot** must hold Advanced Access to Human Agent for post-24h human handoff to work on customer Pages; if Kudo uses its **own** Meta app, Kudo must pass Human Agent App Review + business verification even though own-Page messaging may not need Advanced Access for `pages_messaging` alone.
- AI/automated bot replies **must not** use `HUMAN_AGENT`; only human staff after escalation.

### Gaps
- Exact App Review questionnaire text / current approval latency: not found on the feature page (no SLA published).
- Whether Chatwoot Cloud already has Human Agent Advanced Access: **not researched** (product-specific; outside Meta docs).

---

## One-time notification / recurring notifications / “Marketing Messages on Messenger” status in 2026?

### Takeaway
**Marketing Messages on Messenger (paid, opt-in)** is the current re-engagement product; **Philippines is an eligible business location**. Legacy **Recurring Notifications** are discontinued for PH as of Feb 10, 2026 (exceptions only AU/EU/JP/KR/UK). **One-Time Notification (OTN)** is still described in policy/send docs as Beta (single follow-up after opt-in; token once; expires within 1 year)—separate from marketing messages.

### Cited Findings

**Marketing Messages**
- Marketing Message API for Messenger: tech providers need App Review for `ads_management`, `pages_messaging`, and `paid_marketing_messages` or `marketing_messages_messenger`; **Web apps only**; business locations include **Philippines**; subscribers **cannot** be messaged in EU, Japan, South Korea, Australia, United Kingdom — [Send Messages on Marketing Message API](https://developers.facebook.com/documentation/business-messaging/messenger-platform/marketing-messages-on-messenger/send-messages); [FAQ](https://developers.facebook.com/documentation/business-messaging/messenger-platform/marketing-messages-on-messenger/faq) (Updated: Sep 28, 2026); [Get started / overview](https://developers.facebook.com/documentation/business-messaging/messenger-platform/marketing-messages-on-messenger/get-started).
- FAQ: Marketing Message API launched to all tech providers **July 1, 2025**; PH listed among served business locations — [FAQ](https://developers.facebook.com/documentation/business-messaging/messenger-platform/marketing-messages-on-messenger/faq).
- Customers must **opt in**; can opt out anytime; reply to a marketing message opens a **new 24-hour** window; businesses not charged for replies inside that window — [FAQ](https://developers.facebook.com/documentation/business-messaging/messenger-platform/marketing-messages-on-messenger/faq); product page [Marketing messages on Messenger](https://developers.facebook.com/products/messenger/marketing-messages/).
- Frequency: FAQ — “An individual Page can send **up to one marketing message to a unique user per day**” — [FAQ](https://developers.facebook.com/documentation/business-messaging/messenger-platform/marketing-messages-on-messenger/faq). Send API guide — “You can only send **one message every 12 hours** per `subscription_token`” — [Send Messages (Marketing Message API)](https://developers.facebook.com/documentation/business-messaging/messenger-platform/marketing-messages-on-messenger/send-messages). **Conflict:** “per day” vs “every 12 hours”; both official; treat as **at most one per day**, with API also documenting a 12-hour gap—verify in integration testing.
- Paid per delivered message; billed with Meta ads — [FAQ](https://developers.facebook.com/documentation/business-messaging/messenger-platform/marketing-messages-on-messenger/faq).
- Send Messages (general) still describes Marketing Messages as asking permission for multiple automated recurring promotional messages after the standard window — [Send a message](https://developers.facebook.com/documentation/business-messaging/messenger-platform/send-messages).

**Recurring Notifications (legacy)**
- FAQ: Recurring Notifications **deprecated Jan 12, 2026**; no new integrations from Sep 1, 2025; frequency tightened to 1 per 48 hours before end; on **Feb 10, 2026** discontinued globally **except AU, EU, JP, KR, UK**; API returns errors outside those geos; migrate to Marketing Messages — [FAQ](https://developers.facebook.com/documentation/business-messaging/messenger-platform/marketing-messages-on-messenger/faq).
- Meta Business Help: Recurring Notifications / marketing messages on Messenger API go away **Feb 10, 2026**; migrate to Marketing Messages API — [Recurring Notifications on Messenger will go away in 2026](https://www.facebook.com/business/help/1321849029608125) (Help Center; search snippet accessed 2026-11-15; full page fetch timed out).
- **Philippines is not** in the AU/EU/JP/KR/UK exception list → Recurring Notifications should be **dead** for Kudo Surf as of research date.

**One-Time Notification (OTN)**
- Policy: One-Time Notification API **(Beta)** — page requests permission for one time-sensitive, personally relevant follow-up (e.g. back-in-stock); token usable **once**, expires within **1 year**; **not available for IG Messaging API** — [policy](https://developers.facebook.com/documentation/business-messaging/messenger-platform/policy).
- Send Messages: OTN = ask permission for **one** follow-up after standard window (appointment reminder, back in stock); not for Instagram — [Send a message](https://developers.facebook.com/documentation/business-messaging/messenger-platform/send-messages).
- Dedicated OTN docs URL returned a Meta “Your Request Couldn’t be Processed” error page when fetched — [one-time-notification docs URL](https://developers.facebook.com/docs/messenger-platform/send-messages/one-time-notification) (accessed 2026-11-15). **Gap:** implementation guide may be broken or moved; product still referenced on policy/send pages.

### Inferences
- For PH surf-shop promos outside 24h: path is **opt-in Marketing Messages** (via a tech provider with Advanced Access), not Recurring Notifications.
- OTN may still suit single transactional “notify me” flows if the API remains callable; do not assume OTN replaces Marketing Messages for campaigns.

### Gaps
- Exact OTN endpoint status / deprecation after Marketing Messages + Utility rollout: policy still lists Beta; dedicated doc page failed.
- Ads Manager availability for marketing messages: FAQ says “no launch date to share” for Ads Manager (as of FAQ Updated Sep 28, 2026)—API path is the documented partner path.
- Pricing per message for PH: FAQ describes pay-per-delivery but **no published PHP/USD rate** found (unverified; use Ads Manager estimates / Estimation API).

---

## Sponsored messages status?

### Takeaway
**Sponsored Messages were deprecated July 31, 2024** per Marketing Messages FAQ. Some older Send/Policy pages still describe them; prefer the explicit deprecation FAQ for 2026 planning and use **Marketing Messages** instead.

### Cited Findings
- FAQ: “Sponsored Messages, **deprecated on July 31, 2024**, was an ephemeral ad format that appeared in inbox. Marketing messages is a persistent paid message sent outside the standard messaging window that appears within the chat thread.” — [FAQ](https://developers.facebook.com/documentation/business-messaging/messenger-platform/marketing-messages-on-messenger/faq) (Updated: Sep 28, 2026).
- **Conflict:** Policy (Updated Sep 28, 2026) and Send Messages still describe Sponsored Messages (promotional/non-promotional outside window; annotated “Sponsored”; not for IG) and even tell businesses wanting promo outside the window to use “Sponsored Messages or One-Time Notifications” — [policy](https://developers.facebook.com/documentation/business-messaging/messenger-platform/policy); [Send a message](https://developers.facebook.com/documentation/business-messaging/messenger-platform/send-messages).

### Inferences
- For Kudo Surf planning, treat Sponsored Messages as **legacy / deprecated**; do not build new Sponsored Message flows. Stale cross-links on Send/Policy pages are a documentation lag risk.

### Gaps
- Whether any Sponsored Message API endpoint still accepts traffic in 2026: not verified with a live call (disallowed / unnecessary); FAQ deprecation is authoritative for product status.

---

## Messenger Platform Policy key points for automated messaging?

### Takeaway
Automated bots must reply to **all** user inputs (except Get Started) within **30 seconds**; disclose automation where required (esp. CA/DE); respect block/mute/opt-out; use tags/utility/marketing only for approved use cases; hybrid/human bot types have different responsiveness expectations; policy strikes can limit sending (7 days to remediate after notice).

### Cited Findings
- **Responsiveness:** Automated bots must respond to **any and all input** (freeform text, quick replies, CTA buttons, persistent menu clicks); Get Started excluded; composer-disabled bots must still respond to other inputs; respond **within 30 seconds** — [policy – Responsiveness](https://developers.facebook.com/documentation/business-messaging/messenger-platform/policy) (Updated: Sep 28, 2026).
- Applies to bots identified as **“automated”** (not hybrid/human) submitted via App Dashboard — [policy](https://developers.facebook.com/documentation/business-messaging/messenger-platform/policy).
- Bot types: **Automated** (all programmed); **Manual Reply** (live reps only); **Hybrid** (automated + human, e.g. flight status + agent) — [policy](https://developers.facebook.com/documentation/business-messaging/messenger-platform/policy).
- **Automation disclosure:** When required by law, disclose automated service at conversation start, after significant lapse, or when moving from human to automated; special attention for California and German users/markets; recommended even when not legally required — [policy](https://developers.facebook.com/documentation/business-messaging/messenger-platform/policy).
- Message tags: personally relevant non-promo updates only; misuse may restrict messaging ability — [policy](https://developers.facebook.com/documentation/business-messaging/messenger-platform/policy); [Send a message](https://developers.facebook.com/documentation/business-messaging/messenger-platform/send-messages).
- Outside-window promotional options pointed to Message Tags, Utility Messaging, Marketing Messages, and Sponsored Messages (latter deprecated per FAQ—see above) — [policy](https://developers.facebook.com/documentation/business-messaging/messenger-platform/policy).
- Policy violations: notification via Page Support Inbox; if responsiveness violation, Page admins notified; **7 days** to fix or messaging may be limited; expect Policy team response within **3 business days** if questioned via inbox — [policy](https://developers.facebook.com/documentation/business-messaging/messenger-platform/policy).
- Hybrid/human experiences: update bot response setting in Page Settings → Advanced Messaging if not meant to be fully automated — [policy](https://developers.facebook.com/documentation/business-messaging/messenger-platform/policy).
- Marketing messages subject to Messenger integrity policies enforced at **Page** level (strikes affect all message types including marketing) — [FAQ](https://developers.facebook.com/documentation/business-messaging/messenger-platform/marketing-messages-on-messenger/faq).
- Platform Terms, Developer Policies, Community Standards apply — [policy](https://developers.facebook.com/documentation/business-messaging/messenger-platform/policy).

### Inferences
- Chatwoot + AI bot for Kudo Surf should be configured as **hybrid** (AI + staff handoff), not pure automated, if human delays >30s are expected—otherwise automated classification risks the 30-second rule on every user input.
- Disclose bot identity early in PH ops as best practice even if PH-specific legal disclosure rules were not separately verified here.

### Gaps
- Philippines-specific legal chatbot disclosure requirements: not covered in Meta policy pages (local law).
- Exact criteria Meta uses to classify a Page’s experience as automated vs hybrid in 2026 App Dashboard: high-level only.

---

## pages_messaging permission: when needed; App Review vs Standard Access for own Page?

### Takeaway
`pages_messaging` is required to manage/send Page Messenger conversations. **App Review for Advanced Access is not required if you only message your own Facebook Page** (Standard Access). Advanced Access + App Review is required to message on behalf of **other** businesses’ Pages, and **Human Agent** / Marketing Message permissions have their own Advanced Access reviews.

### Cited Findings
- Overview: permissions for Messenger conversations include `pages_show_list`, `pages_manage_metadata`, `pages_messaging`, `pages_read_engagement`, `business_management`; `business_management` is a dependency for `pages_messaging` / `pages_show_list` / `instagram_manage_messages`; Page access token requester must perform **MESSAGING** and **MODERATE** Page tasks — [Overview](https://developers.facebook.com/documentation/business-messaging/messenger-platform/overview) (Updated: Sep 28, 2026).
- **App Review (if Advanced Access) — Not required if you only send and receive messages for your own Facebook Page.** Business Verification if the app is used by people without a Role on the app — [Overview](https://developers.facebook.com/documentation/business-messaging/messenger-platform/overview).
- Access levels: **Standard Access** = permissions only for users with a role on the app; **Advanced Access** = any app user, requires App Review; Business/Consumer/Gaming apps auto-approved for Standard Access — [Access Levels](https://developers.facebook.com/docs/graph-api/overview/access-levels/) (search/snippet + overview link; full fetch timed out 2026-11-15).
- Permissions Reference: `pages_messaging` allows managing/accessing Page conversations and calling in Messenger; allowed usage includes interactive experiences, confirm purchases/orders/bookings, customer support messages, calls; depends on `pages_manage_metadata`, `pages_show_list` — [Permissions Reference](https://developers.facebook.com/docs/permissions/).
- Create-an-app / Messenger use case lists `pages_messaging` as required; optional add-ons include `pages_utility_messaging`, `paid_marketing_messages` — [Create an app for Messenger Platform](https://developers.facebook.com/documentation/business-messaging/messenger-platform/create-an-app).
- Marketing Messages API requires Advanced Access for `ads_management`, `pages_messaging`, and `paid_marketing_messages` or `marketing_messages_messenger` for **tech providers** serving clients — [Marketing Message API get-started](https://developers.facebook.com/documentation/business-messaging/messenger-platform/marketing-messages-on-messenger/get-started).
- Human Agent: App Review + business verification required (see HUMAN_AGENT section) — [Human Agent](https://developers.facebook.com/docs/features-reference/human-agent/).

### Inferences
- **Own Meta app, only Kudo Surf Page, in-window messaging:** Standard Access to `pages_messaging` can suffice per Overview; still need Human Agent Advanced Access for post-24h human replies.
- **Chatwoot Cloud as SaaS:** Chatwoot’s app acts for many Pages → that provider needs Advanced Access to `pages_messaging` (and Human Agent if offering post-window human send). Kudo connects Page via Facebook Login for Business / Page permissions, not by skipping provider App Review.

### Gaps
- Whether “own Page” Standard Access still allows Live mode production traffic to real customers (vs only role-users) is framed as Standard Access limited to role holders on the **app**—Page customers messaging the Page are recipients, not app users; Meta’s “own Page” exception is explicit on Overview but the recipient-vs-role nuance should be validated in Meta App Dashboard for the chosen architecture.
- Chatwoot Cloud’s exact permission set: not in Meta docs.

---

## Any rate limits or broadcast restrictions on Messenger?

### Takeaway
Yes. Documented per-Page API quotas (200 × engaged users / 24h; Send API 300 cps text / 10 cps A/V; Conversations API 2 cps; single-thread throttling). High-volume inbox freeze above **40 messages/second**. Marketing Messages: roughly **one per user per day** (and API 12h gap). No free unlimited broadcast; promo outside window is paid Marketing Messages (or deprecated Sponsored). Tag misuse / integrity strikes can restrict sending.

### Cited Findings
- Rolling 24h Messenger API pool: `Calls within 24 hours = 200 * Number of Engaged Users` (engaged users = people the business can message through Messenger) — [Messenger Platform rate limits](https://developers.facebook.com/documentation/business-messaging/messenger-platform/overview/rate-limiting) (Updated: **Mar 23, 2026**).
- Conversations API: **2 calls/second** per Facebook Page — [rate limits](https://developers.facebook.com/documentation/business-messaging/messenger-platform/overview/rate-limiting).
- Send API: **300 calls/second** per Page for text, links, reactions, stickers; **10 calls/second** for audio/video; may rate-limit if **too many messages to a single thread** (no numeric single-thread cap published) — [rate limits](https://developers.facebook.com/documentation/business-messaging/messenger-platform/overview/rate-limiting).
- Private Replies API: **750 calls/hour** per Page for private replies to comments on Instagram posts and reels (listed under Messenger API section) — [rate limits](https://developers.facebook.com/documentation/business-messaging/messenger-platform/overview/rate-limiting).
- High-volume Messenger: if a Page sends **more than 40 messages per second** or constantly sends/receives in a large number of conversations at once, new messages are not displayed in Page Inbox and the Page cannot send until volume decreases; get-all-conversations API fails; single-conversation fetch still works — [rate limits](https://developers.facebook.com/documentation/business-messaging/messenger-platform/overview/rate-limiting).
- Marketing Messages: max **one marketing message per unique user per day** (FAQ); **one every 12 hours** per subscription_token (Send guide) — [FAQ](https://developers.facebook.com/documentation/business-messaging/messenger-platform/marketing-messages-on-messenger/faq); [Marketing send messages](https://developers.facebook.com/documentation/business-messaging/messenger-platform/marketing-messages-on-messenger/send-messages).
- FAQ: no limit stated on number of marketing **campaigns** a Page can have — [FAQ](https://developers.facebook.com/documentation/business-messaging/messenger-platform/marketing-messages-on-messenger/faq).
- News messaging / `NON_PROMOTIONAL_SUBSCRIPTION`: only NPI-registered news Pages — not a general broadcast path for a surf shop — [policy](https://developers.facebook.com/documentation/business-messaging/messenger-platform/policy).
- Send API error **613** = rate limit exceeded — [Send a message – Error handling](https://developers.facebook.com/documentation/business-messaging/messenger-platform/send-messages).

### Inferences
- Kudo Surf volume will not hit 40 msg/s; focus is policy windows and marketing opt-in, not throughput.
- “Broadcast” of promos to all past messengers without opt-in is **not** allowed via free Send API; use Marketing Messages subscribers or stay in-window.

### Gaps
- Numeric single-thread Send throttle: explicitly undocumented beyond “may be rate limited.”
- Exact definition/update cadence of “Number of Engaged Users” beyond the one-sentence definition.

---

## Cross-cutting notes for report writer

### Source freshness
- Primary docs used show “Updated” stamps into **2026** (e.g. policy/overview/FAQ Sep 28, 2026; rate limits Mar 23, 2026; Human Agent Jul 1, 2026).
- Several pages still mention Sponsored Messages and OTN alongside Marketing/Utility—treat FAQ deprecation and April 2026 tag error language as higher priority for “current status.”

### Conflicts to preserve in synthesis
1. Retired tags hard-stop: **Jan 12, 2026** (FAQ) vs **Apr 27, 2026** error 100 (Send Messages)—both past as of 2026-11-15.
2. Marketing message cadence: **1/day** (FAQ) vs **1/12 hours** (Marketing Send guide).
3. Sponsored Messages: **deprecated Jul 31, 2024** (FAQ) vs still described (Policy / Send Messages Updated Sep 28, 2026).

### Not invented
- No per-message PHP price, no Chatwoot approval status, no unverified App Review turnaround times.
