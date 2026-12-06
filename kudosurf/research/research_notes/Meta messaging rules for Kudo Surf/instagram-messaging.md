# Instagram Messaging API rules (as of 2026-11-15)

Research date: **2026-11-15**. Scope: current official Meta Instagram Messaging / Messenger API support for Instagram rules relevant to Kudo Surf / KS Boardriders (Siargao) planning a Chatwoot Cloud unified inbox + AI bot. Primary sources: developers.facebook.com. No signup/login/send performed. Numbers below are only those stated in retrieved official docs.

**Paths covered:** (A) Messenger Platform Instagram Messaging (Page-linked Professional account) — typical for unified Page+IG inbox tools; (B) Instagram API with Instagram Login messaging (no Facebook Page required).

---

## Account / API path requirements (Professional account + Page vs Instagram Login)

### Takeaway
Messenger Platform Instagram Messaging requires an Instagram Professional (Business or Creator) account linked to a Facebook Page, Meta app permissions, Connected Tools message access, and (for production beyond app roles) App Review. Separately, Instagram API with Instagram Login (and Unified Login) can message without a Facebook Page.

### Cited Findings
- Instagram Messaging (Messenger Platform) is available for any Instagram Professional account for a business or for a Creator. — [Overview of Instagram Messaging API](https://developers.facebook.com/documentation/business-messaging/instagram-messaging/overview) (Updated Sep 28, 2026)
- How it works: the Facebook Page linked to the Instagram Professional account facilitates conversations via Messenger Platform; when a person DMs the Instagram account, Instagram delivers to the Instagram Inbox and sends a webhook. — [Overview of Instagram Messaging API](https://developers.facebook.com/documentation/business-messaging/instagram-messaging/overview) (Updated Sep 28, 2026)
- If app users do not have a Facebook Page linked to their Instagram account, Meta directs developers to the Instagram Platform’s Messaging API instead. — [Overview of Instagram Messaging API](https://developers.facebook.com/documentation/business-messaging/instagram-messaging/overview) (Updated Sep 28, 2026); [Get started with Instagram Messaging](https://developers.facebook.com/documentation/business-messaging/instagram-messaging/get-started) (Updated Apr 1, 2026)
- Get-started prerequisites for Messenger API support for Instagram: Instagram professional account; Facebook Page connected to that account; Meta Developer account that can perform the `MODERATE` task on that Page; Meta App with Facebook Login use case and basic settings. — [Get started with Instagram Messaging](https://developers.facebook.com/documentation/business-messaging/instagram-messaging/get-started) (Updated Apr 1, 2026)
- Login: Facebook Login for Business or Business Login for Instagram; Business Login for Instagram can convert an account to Professional, create a Facebook Page, and connect Page↔IG during the flow. — [Get started with Instagram Messaging](https://developers.facebook.com/documentation/business-messaging/instagram-messaging/get-started) (Updated Apr 1, 2026)
- Permissions called out for Messenger Platform Instagram Messaging setup/overview: `instagram_basic`, `instagram_manage_messages`, `pages_manage_metadata`, `pages_showlist`, `business_management`. — [Overview of Instagram Messaging API](https://developers.facebook.com/documentation/business-messaging/instagram-messaging/overview) (Updated Sep 28, 2026)
- Get-started token grant example asks for `instagram_basic`, `instagram_manage_messages`, and `pages_manage_metadata`. — [Get started with Instagram Messaging](https://developers.facebook.com/documentation/business-messaging/instagram-messaging/get-started) (Updated Apr 1, 2026)
- Page access token (PAT) of the Page linked to the Instagram professional account is required for Instagram Messaging API calls; short-lived User token → PAT valid 1 hour; long-lived User token → PAT with no expiration date (per this guide). — [Get started with Instagram Messaging](https://developers.facebook.com/documentation/business-messaging/instagram-messaging/get-started) (Updated Apr 1, 2026)
- Connected Tools must be enabled: Instagram Settings → Messages and story replies → Message controls → Connected Tools → toggle **Allow Access to Messages**. — [Get started with Instagram Messaging](https://developers.facebook.com/documentation/business-messaging/instagram-messaging/get-started) (Updated Apr 1, 2026)
- Conversations queried via `GET /{page-id}/conversations?platform=instagram`. — [Get started with Instagram Messaging](https://developers.facebook.com/documentation/business-messaging/instagram-messaging/get-started) (Updated Apr 1, 2026)
- Instagram Platform overview: **Messenger API support for Instagram** (aka Instagram Messaging API in Developer Policies) requires Instagram Business or Creator account **linked to a Facebook Page**, and can manage Instagram and Facebook Page messages from one platform. — [Instagram Platform](https://developers.facebook.com/documentation/instagram-platform) (Updated Sep 16, 2026)
- Alternate path — **Instagram API with Instagram Login**: manage Instagram Business/Creator accounts for messaging, publishing, comments, mentions, insights **without requiring a Facebook Page**. — [Instagram Platform](https://developers.facebook.com/documentation/instagram-platform) (Updated Sep 16, 2026)
- Alternate path — **Instagram API with Unified Login**: recommended for new integrations; connect Instagram professional account with Instagram or Facebook login **without a Facebook Page**; supports send/receive messages among other capabilities. — [Instagram Platform](https://developers.facebook.com/documentation/instagram-platform) (Updated Sep 16, 2026)
- Instagram Login messaging permissions differ: `instagram_business_basic`, `instagram_business_manage_messages`; host `graph.instagram.com`; Instagram User access token; endpoints `/<IG_ID>/messages` or `/me/messages`. — [Send Messages (Instagram Login)](https://developers.facebook.com/documentation/instagram-platform/instagram-api-with-instagram-login/messaging-api) (Updated Sep 28, 2026)
- `instagram_manage_messages` (Graph permissions reference): allows reading/responding to Instagram Direct messages; allowed usages include retrieving Direct inbox threads/messages, managing customer messages, and using third-party CRM tools for IG Direct; dependencies listed as `instagram_basic`, `pages_read_engagement`, `pages_show_list`. — [Permissions Reference](https://developers.facebook.com/docs/permissions/) (Updated Oct 19, 2026)
- `pages_messaging`: manage/access Page conversations (and calling) in Messenger; dependencies `pages_manage_metadata`, `pages_show_list`. — [Permissions Reference](https://developers.facebook.com/docs/permissions/) (Updated Oct 19, 2026)
- Private Replies (Page-linked IG Messaging) additionally requires `instagram_manage_comments` and `pages_messaging`, MESSAGING task on the Page, Human Agent feature, and Advanced Access. — [Private replies - Instagram Messaging](https://developers.facebook.com/documentation/business-messaging/instagram-messaging/features/private-replies) (Updated Jul 2, 2026)
- Limitation: one customer per conversation; group messaging not supported. Creator accounts must send an Instagram Conversations API request before they can receive webhooks. Requests-folder conversations inactive 30 days are not returned in API calls. — [Overview of Instagram Messaging API](https://developers.facebook.com/documentation/business-messaging/instagram-messaging/overview) (Updated Sep 28, 2026)
- Third-party app replies move conversations to the Instagram **General** folder regardless of inbox settings; API/webhooks do not include folder info; messages not marked Read in Instagram app until a reply is sent. — [Overview of Instagram Messaging API](https://developers.facebook.com/documentation/business-messaging/instagram-messaging/overview) (Updated Sep 28, 2026)

### Inferences
- For Chatwoot Cloud unified inbox covering the same Facebook Page + Instagram handle, the **Messenger Platform / Page-linked** path is the documented Meta path that co-manages Page and IG messages; Instagram Login / Unified Login are Page-free alternatives that would not use the same Page-centric Messenger integration model. (Inference from [Instagram Platform](https://developers.facebook.com/documentation/instagram-platform) Sep 16, 2026 and [Get started](https://developers.facebook.com/documentation/business-messaging/instagram-messaging/get-started) Apr 1, 2026.)
- Kudo Surf must operate (or convert to) an Instagram **Professional** account and enable Connected Tools before API-managed DMs work on the Page-linked path.

### Gaps
- Exact Chatwoot Cloud product wiring (which Meta app, which login path, which permissions Chatwoot already holds) was not verified in Chatwoot docs in this pass — Meta rules only.
- Permissions overview lists `pages_showlist` while App Review dependency text uses `pages_show_list` — naming inconsistency across Meta pages (both official); treat as same permission family, confirm spelling in App Dashboard when implementing.

---

## 24-hour (standard) messaging window for Instagram DMs via API

### Takeaway
For most qualifying user actions, the standard messaging window is **24 hours**. For conversations that start when the person sends their **first message after clicking a Click-to-Direct (or Click-to-Messenger) ad**, the window **may last up to 7 days** from that first message. Within the window, promotional content is allowed. Outside it, use approved message tags (e.g. Human Agent) under separate rules.

### Cited Findings
- Standard messaging window duration depends on the user action that opens it; for most actions it lasts **24 hours**; when the action is the person sending their first message after clicking a Click-to-Direct ad, the window **may last up to 7 days** from that message. — [Overview of Instagram Messaging API](https://developers.facebook.com/documentation/business-messaging/instagram-messaging/overview) (Updated Sep 28, 2026)
- Same rule stated for Instagram Login messaging path. — [Send Messages (Instagram Login)](https://developers.facebook.com/documentation/instagram-platform/instagram-api-with-instagram-login/messaging-api) (Updated Sep 28, 2026)
- Policy (Messenger Platform and IG Messaging API): most actions → 24 hours; first message after Click-to-Messenger or Click-to-Direct ad → may last up to 7 days from that message; messages inside the window may contain promotional content; respond ASAP encouraged. — [Messenger Platform and IG Messaging API policy](https://developers.facebook.com/documentation/business-messaging/messenger-platform/policy) (Updated Sep 28, 2026)
- Changelog documents the policy/overview update that Click-to-Messenger / Click-to-Direct ad first messages may get up to 7 days; other entry points remain 24 hours. — [Instagram Messaging changelog](https://developers.facebook.com/documentation/business-messaging/instagram-messaging/changelog/) (page retrieved 2026-11-15; changelog entry text as published)
- Send-messages guide (Messenger/Instagram): user actions that open the window include: person sends a message to Page or Instagram Professional account; clicks CTA like Get Started; clicks Click-to-Messenger or Click-to-Direct ad then sends first message (may last up to 7 days); Send to Messenger / Checkbox plugin; m.me link to existing conversation; ig.me link to existing conversation; reacts to a message (e.g. marketing message); comments on a post on Page or Instagram Professional account; publishes a visitor post on the Page. — [Send a message - Messenger Platform](https://developers.facebook.com/docs/messenger-platform/send-messages/) (Updated Sep 28, 2026)
- Messaging types: `RESPONSE` and `UPDATE` must be sent during the standard messaging window (promotional and non-promotional allowed); tagged messages are for outside the window and must include a matching tag and non-promotional content. — [Send a message - Messenger Platform](https://developers.facebook.com/docs/messenger-platform/send-messages/) (Updated Sep 28, 2026)
- Conversation must be initiated by the person; only after they message can the app reply (Instagram Login messaging). — [Send Messages (Instagram Login)](https://developers.facebook.com/documentation/instagram-platform/instagram-api-with-instagram-login/messaging-api) (Updated Sep 28, 2026)
- After a Private Reply, continued conversation within the 24-hour window is allowed **only when the Instagram user responds** to the private message. — [Private replies - Instagram Messaging](https://developers.facebook.com/documentation/business-messaging/instagram-messaging/features/private-replies) (Updated Jul 2, 2026)

### Inferences
- For organic DM / ig.me / ice-breaker / comment-started flows (non-Click-to-Direct-ad), plan on a **24-hour** reply window unless Human Agent (or another allowed tag) applies.
- The “up to 7 days” Click-to-Direct window is **not** a general 7-day DM window; it is tied to that ad entry path.

### Gaps
- Official wording is “may last up to 7 days” for Click-to-Direct/Messenger — exact eligibility edge cases beyond that phrase were not further quantified in the retrieved pages.
- Whether every comment-on-post action opens a full IG DM standard window the same way as Messenger Page comments is stated in the shared send-messages list; product UX nuances beyond that list are (unverified) here.

---

## Human Agent tag on Instagram (existence, duration, review)

### Takeaway
**Yes — Human Agent exists for Instagram** as the `human_agent` message tag / Human Agent feature: a **separate 7-day** window from the user’s message for **human** agent support when the issue cannot be resolved in the standard window. It requires App Review success and business verification; App Review docs call the feature **optional** unless agents need up to 7 days via message tags. Separately, Instagram Messaging apps **must** provide an escalation path to a human agent (inbox/handover), which is not the same as requesting the Human Agent **tag**.

### Cited Findings
- Human Agent feature: human agent may respond using the **`human_agent` tag within 7 days of a user’s message**; allowed usage is human agent support when the issue cannot be resolved in the standard messaging window (e.g. weekend closure, issue needs more than 24 hours). — [Human Agent (Features Reference)](https://developers.facebook.com/docs/features-reference/human-agent/) (Updated Jul 1, 2026)
- Human Agent requires successful App Review before live data access; only available with business verification; additional contracts may be required. — [Human Agent (Features Reference)](https://developers.facebook.com/docs/features-reference/human-agent/) (Updated Jul 1, 2026)
- Overview: if a human agent needs more time, add a tag to send outside the standard window under the Human Agent tag’s separate rules; Human Agent feature listed under requirements as enabling escalation path. — [Overview of Instagram Messaging API](https://developers.facebook.com/documentation/business-messaging/instagram-messaging/overview) (Updated Sep 28, 2026)
- Apps using Instagram Messaging APIs **must** have an escalation path to a human agent (start with human, or automation then escalate). Single-app custom inbox or multi-app Handover Protocol. — [Overview of Instagram Messaging API](https://developers.facebook.com/documentation/business-messaging/instagram-messaging/overview) (Updated Sep 28, 2026)
- Instagram Login messaging: human-agent responses can be tagged to use the separate **7-day Human Agent window**. — [Send Messages (Instagram Login)](https://developers.facebook.com/documentation/instagram-platform/instagram-api-with-instagram-login/messaging-api) (Updated Sep 28, 2026)
- Policy: Message Tags include a Human Agent tag allowing businesses to **manually** respond within a separate **7-day** period; some tags are Messenger-only, some shared with IG Messaging API. — [Messenger Platform and IG Messaging API policy](https://developers.facebook.com/documentation/business-messaging/messenger-platform/policy) (Updated Sep 28, 2026)
- Send-messages: Human Agent tag allows a business representative to **manually** respond within a **7-day** period for escalation-path flows; message tags may not be used for promotional content (deals, offers, coupons, discounts). — [Send a message - Messenger Platform](https://developers.facebook.com/docs/messenger-platform/send-messages/) (Updated Sep 28, 2026)
- App Review (own business): Human Agent feature is **optional**; request only if you have a custom inbox for human escalations and agents need **up to 7 days** to respond using message tags; description must explain why reply may take up to 7 days instead of 24 hours; screencast of human agent responding if not bundled with `instagram_manage_messages` recording. — [Apps For Your Own Business](https://developers.facebook.com/documentation/business-messaging/instagram-messaging/app-review/apps-for-your-own-business) (Updated Jun 30, 2026)
- Changelog (historical): Human Agent message tag opened to all developers for Messenger and Instagram; apply for Human Agent via App Dashboard Permissions and Features even if previously approved. — [Instagram Messaging changelog](https://developers.facebook.com/documentation/business-messaging/instagram-messaging/changelog/) (retrieved 2026-11-15)
- Forum discussion of Human Agent screencast for Instagram (implementation anecdotes) — (anecdotal) [Developer Community thread](https://developers.facebook.com/community/threads/2015099882724696/) (not used as rule source)

### Inferences
- For Chatwoot + AI bot: Meta requires a **human escalation path**; the **Human Agent tag** is the documented way to keep **manual** replies possible for up to **7 days** after the user’s message when outside the standard window. AI/bot replies should not assume Human Agent tag covers automated promotional or generic bot content outside the window.
- “Must escalate to human” ≠ “must request Human Agent feature,” but Private Replies docs list Human Agent feature among prerequisites.

### Gaps
- Dedicated “Human Agent Escalation” Instagram Messaging doc URL under conversation-features returned empty / Page Not Found for `.md` when fetched 2026-11-15 — detailed escalation API steps beyond Features Reference / Overview not captured from that page.
- Exact list of **all** message tags still available on IG vs Messenger-only after the Apr 27, 2026 CONFIRMED_EVENT_UPDATE / ACCOUNT_UPDATE / POST_PURCHASE_UPDATE deprecation (error 100) was only partially retrieved from send-messages; full tag matrix page did not yield usable HTML body in curl.

---

## Rate limits for Instagram messaging API

### Takeaway
Meta publishes **Messenger API for Instagram** rate limits per Instagram Professional account (and separate Messenger API limits per Facebook Page). Key IG figures: Conversations API **2 calls/sec**; Send API **300/sec** text/links/reactions/stickers and **10/sec** audio/video; Private Replies **100/sec** for Live comments and **750/hour** for post/reel comments; high-volume IG inbox threshold **72,000** messages (send+receive) before inbox display/send blockage until volume decreases.

### Cited Findings
- Page updated Mar 23, 2026. — [Messenger Platform rate limits](https://developers.facebook.com/documentation/business-messaging/messenger-platform/overview/rate-limiting) (Updated Mar 23, 2026)

**Messenger API for Instagram** (per Instagram Professional account):
- Conversations API: **2 calls per second** per Instagram Professional account. — same source
- Send API: **300 calls per second** per Instagram Professional account for messages with text, links, reactions, and stickers. — same source
- Send API: **10 calls per second** per Instagram Professional account for messages with audio or video. — same source
- App may be rate limited if too many messages are sent to a single thread. — same source
- Private Replies: **100 calls per second** per Instagram Professional account for private replies to Instagram Live comments. — same source
- Private Replies: **750 calls per hour** per Instagram Professional account for private replies to comments on Instagram posts and reels. — same source

**Messenger API** (Facebook Page — for comparison / same Page):
- Rolling 24-hour app calls: `200 * Number of Engaged Users` (people the business can message through Messenger). — same source
- Conversations API: **2 calls per second** per Facebook Page. — same source
- Send API: **300/sec** text/links/reactions/stickers; **10/sec** audio/video per Facebook Page; possible per-thread limiting. — same source
- Private Replies: **750 calls per hour** per Facebook Page for private replies to comments on Instagram posts and reels (listed under Messenger API Private Replies). — same source

**High-volume messaging:**
- Instagram: if an Instagram Professional account sends and receives **more than 72,000 messages**, new messages are not displayed in Instagram Inbox and the account cannot send new messages until volume decreases; banners include delayed / not delivered messaging. — same source
- Messenger Page: more than **40 messages per second** or constant large concurrent conversations can block Page Inbox display/send until volume decreases; get-all-conversations API fails at limit, single-conversation fetch may still work. — same source

### Inferences
- For a surf-shop volume, Send API 300/sec is unlikely to be the binding constraint; high-volume **72,000** IG message threshold and Private Reply **750/hour** (comment campaigns) are more operationally relevant if running comment→DM automations.

### Gaps
- Whether Chatwoot Cloud aggregates calls under Chatwoot’s Meta app vs the shop’s Page/IG identity for counting was not stated in Meta rate-limit docs (platform-integrator behavior (unverified)).
- Exact definition of “72,000 messages” time window (rolling period vs absolute) is **not** spelled out beyond “sends and receives more than 72,000 messages” on the retrieved page — treat windowing details as (unverified).

---

## Ice Breakers

### Takeaway
Ice Breakers are supported for Instagram Messaging: FAQ-style starter questions (API max **4**), set via Messenger Profile with `platform=instagram`, not available on desktop, and fire `messaging_postbacks` webhooks under the Instagram topic.

### Cited Findings
- Ice Breakers let users start a conversation with a list of frequently asked questions; Ice Breaker API sets a **maximum of 4 questions**. — [Ice breakers - Instagram Messaging](https://developers.facebook.com/documentation/business-messaging/instagram-messaging/features/ice-breakers) (Updated Jul 2, 2026)
- Limitation: Ice Breakers are currently **not available on desktop**. — same source
- Set via `POST` to `https://graph.facebook.com/v11.0/me/messenger_profile?platform=instagram&access_token=<PAGE_ACCESS_TOKEN>` with `platform: "instagram"` and `ice_breakers` locales; **default locale is REQUIRED**. — same source
- Get via `GET .../messenger_profile?fields=ice_breakers&platform=instagram`. — same source
- Delete by DELETE with `fields: ["ice_breakers"]` on messenger_profile with platform=instagram. — same source
- Webhook: subscribe to `messaging_postbacks` under Instagram topic; payload includes selected question title and user-defined payload. — same source
- App Review (own business) screencast should show processing of ice breakers if implemented. — [Apps For Your Own Business](https://developers.facebook.com/documentation/business-messaging/instagram-messaging/app-review/apps-for-your-own-business) (Updated Jun 30, 2026)

### Inferences
- Suitable for Kudo Surf FAQs (lessons, rentals, shop hours) as conversation openers; opening via ice breaker is a user-initiated action that participates in standard messaging window rules (see window section).

### Gaps
- Character limits per ice-breaker question string were not stated on the retrieved Ice Breakers page.
- Older `/docs/messenger-platform/instagram/features/ice-breakers/` URL also exists; content aligned with business-messaging doc in search snippets (prefer business-messaging URL dated Jul 2, 2026).

---

## Private replies to comments (comment-to-DM, 7-day limit, one-message constraint)

### Takeaway
Private Replies let the business send **one** API message to a commenter on a Professional account’s post, ads post, reel, or live story, within **7 days** of comment creation (Live: **only during the live broadcast**). Continuing the thread in the normal 24-hour window requires the user to reply to that private message. Needs Advanced Access, Human Agent feature, `instagram_manage_comments` + `pages_messaging`, and Page MESSAGING task.

### Cited Findings
- Private Replies: send a **single message** to an Instagram user who commented on the app user’s Instagram professional account **post, ads post, reel, or live story**. — [Private replies - Instagram Messaging](https://developers.facebook.com/documentation/business-messaging/instagram-messaging/features/private-replies) (Updated Jul 2, 2026)
- Trigger: webhook `comments` or `live_comments`; use comment ID to send private reply; delivered to commenter’s Inbox if they follow the pro account, else Requests. — same source
- Timing: private replies within **7 days** of comment creation, **except Instagram Live**, where reply can only be sent **during the live broadcast**; after live ends, private replies can no longer be sent. — same source
- Message includes a link to the post the user commented on. — same source
- Limitations explicitly: **Only one message** can be sent to the Instagram user who commented; 7-day window for post/ads/reel comments; Live-only-during-broadcast; only when the Instagram user responds to the private message can you continue within the **24-hour** messaging window; Standard Access apps limited to people with a role on the app. — same source
- Prerequisites: Page ID linked to IG pro account; comment ID; `instagram_manage_comments` and `pages_messaging` via Facebook Login; Page access token from user with **MESSAGING** task; **Human Agent feature**; **Advanced Access**. — same source
- Send: `POST /<PAGE_ID>/messages` with `recipient: { comment_id: <COMMENT_ID> }` and message text. — same source
- Policy (general Private replies): single message within **7 days** of referenced user action; IG details point to Instagram Private Replies doc. — [Messenger Platform and IG Messaging API policy](https://developers.facebook.com/documentation/business-messaging/messenger-platform/policy) (Updated Sep 28, 2026)
- Rate limits for IG private replies: **100/sec** Live; **750/hour** posts/reels — [Messenger Platform rate limits](https://developers.facebook.com/documentation/business-messaging/messenger-platform/overview/rate-limiting) (Updated Mar 23, 2026)
- Ads/boosted post comments may include `ad_id` / `ad_title` and can produce **duplicate** webhook notifications. — [Private replies - Instagram Messaging](https://developers.facebook.com/documentation/business-messaging/instagram-messaging/features/private-replies) (Updated Jul 2, 2026)

### Inferences
- Comment→DM is a one-shot opener, not a multi-message outbound campaign; design Chatwoot/AI flows accordingly (one private reply, then wait for user reply to open the 24h window).

### Gaps
- Whether “one message per comment” vs “one message per commenter” is absolute when the same user comments multiple times is worded as “Only one message can be sent to the Instagram user who commented” — finer multi-comment edge cases (unverified) beyond that sentence.

---

## App Review / Advanced Access for Instagram messaging permissions

### Takeaway
Anyone beyond people with a role on the app requires App Review. Own-business vs other-businesses submission guides differ. Request `instagram_manage_messages` (and typically `business_management` as dependency), demonstrate send/receive (and ice breakers/templates/media/unsend if used). Human Agent is a separate optional feature request. Advanced Access + Business Verification apply when accessing data for users/accounts beyond owned/managed Standard Access; Private Replies explicitly require Advanced Access.

### Cited Findings
- Before the app can be used by anyone other than people with a direct role on the app, it must undergo App Review. — [App Review for Messenger API support for Instagram Apps](https://developers.facebook.com/documentation/business-messaging/instagram-messaging/app-review) (Updated Jun 21, 2026)
- Before submit: comply with Meta terms/policies; Facebook Page connected to Instagram Professional account; webhooks correct; digest webhooks and Send API (and Conversation API if custom inbox); successful calls on all APIs used. — same source
- Submit via App Dashboard → App Review → Requests → Request Permissions or Features; then follow Apps For Other Businesses or Apps For Your Own Business. — same source
- Own business: automated experience and/or custom inbox for **your own** Instagram Professional account only. Screencast must show: initiate conversation; process message; quick replies / ice breakers / generic templates if implemented; rich media; unsent messages; same app as submission. — [Apps For Your Own Business](https://developers.facebook.com/documentation/business-messaging/instagram-messaging/app-review/apps-for-your-own-business) (Updated Jun 30, 2026)
- `instagram_manage_messages` review: state automated / custom inbox / both; how to initiate conversation; test commands if automated; Instagram profile handle; Primary experience Automated vs Live Agent. — same source
- `business_management`: call out dependency for `pages_messaging` and `pages_show_list`; for Instagram Messaging call out dependency for `instagram_manage_messages`; screencast Page admin Facebook Login granting pages/IG handles; inform Page admin they must explicitly grant business asset permissions. — same source
- Human Agent: optional; only if custom inbox escalations need up to 7 days via message tags. — same source
- Overview testing limitations: Standard Access apps can only interact with people who have a role on the app; some features may not work properly until Advanced Access; testers need app role, all required permissions, and a role on the Instagram Professional account. — [Overview of Instagram Messaging API](https://developers.facebook.com/documentation/business-messaging/instagram-messaging/overview) (Updated Sep 28, 2026)
- Instagram Login messaging access levels: Advanced Access if serving Instagram professional accounts you don’t own/manage; Standard Access if you own/manage or added them in App Dashboard; some features may not work until Advanced Access. — [Send Messages (Instagram Login)](https://developers.facebook.com/documentation/instagram-platform/instagram-api-with-instagram-login/messaging-api) (Updated Sep 28, 2026)
- Permissions reference requirements: Meta App Review for apps needing access to data you do not own or manage; Business Verification required for all apps requesting Advanced Access. — [Permissions Reference](https://developers.facebook.com/docs/permissions/) (Updated Oct 19, 2026)
- `instagram_manage_messages` App Review screencast: show Facebook login granting permission; show app sending a message and Instagram inbox (web or mobile) receiving it; generate cURL via API Integration Helper; must be recording of send from app, not screenshots of received messages. — [Permissions Reference](https://developers.facebook.com/docs/permissions/) (Updated Oct 19, 2026)
- Allowed usage for `instagram_manage_messages` explicitly includes third-party CRM tools managing IG Direct inbox. — [Permissions Reference](https://developers.facebook.com/docs/permissions/) (Updated Oct 19, 2026)
- Automated experience disclosure (when required by law): disclose bot at start of thread, after significant lapse, or when moving from human to automated; California and German markets called out; recommended even when not legally required. — [Overview](https://developers.facebook.com/documentation/business-messaging/instagram-messaging/overview) (Updated Sep 28, 2026); [Policy](https://developers.facebook.com/documentation/business-messaging/messenger-platform/policy) (Updated Sep 28, 2026)
- Responsiveness policy for **automated** bots on Messenger Platform: respond to any/all user input within **30 seconds**; applies to bots identified as automated (not hybrid/human) submitted for approval. Hybrid/manual categories defined. — [Messenger Platform and IG Messaging API policy](https://developers.facebook.com/documentation/business-messaging/messenger-platform/policy) (Updated Sep 28, 2026)

### Inferences
- Chatwoot Cloud as a multi-tenant inbox is Meta’s “apps for other businesses” pattern from Chatwoot’s side; Kudo Surf as end customer mainly needs Professional IG + Page link + Connected Tools + granting Chatwoot’s requested permissions. Building a **first-party** Meta app for only KS Boardriders would follow **Apps For Your Own Business**.
- AI bot + human inbox ⇒ treat as **hybrid** for policy/disclosure; still provide human escalation; request Human Agent if agents must reply after 24h up to 7 days.

### Gaps
- Full text of “Apps For Other Businesses” Instagram Messaging App Review guide was not WebFetched in this pass (search hit exists); own-business guide was fully retrieved.
- Exact current Chatwoot Cloud Meta App Review status / already-approved permissions (unverified) — not in Meta docs.

---

## Differences vs Messenger Platform for the same Page

### Takeaway
Same Page can use Messenger Platform for Page chats and Instagram Messaging for the linked IG Professional account, but IG Messaging lacks several Messenger-only outbound tools (One-time Notification, News messaging, Sponsored Messages). Shared concepts: standard window (24h / up-to-7d CTD), Human Agent 7-day tag, private replies pattern. IG has Instagram-specific constraints (no group chats, Connected Tools, ice breakers not on desktop, Creator webhook prerequisite, IG-specific rate limits and 72k high-volume rule).

### Cited Findings
- Instagram Messaging via Messenger Platform manages Instagram **and** Facebook Page messages from one platform when IG Business/Creator is linked to a Page. — [Instagram Platform](https://developers.facebook.com/documentation/instagram-platform) (Updated Sep 16, 2026)
- Features mostly similar to Messenger API; IG requires `instagram_manage_messages` in Page token and Instagram topic webhooks. — [Get started with Instagram Messaging](https://developers.facebook.com/documentation/business-messaging/instagram-messaging/get-started) (Updated Apr 1, 2026)
- **Not available for IG Messaging API:** One-time Notification; News messaging; Sponsored Messages. — [Messenger Platform and IG Messaging API policy](https://developers.facebook.com/documentation/business-messaging/messenger-platform/policy) (Updated Sep 28, 2026)
- Some message tags available on both platforms; others only Messenger Platform. — same source
- Shared standard messaging window rules (24h / Click-to-Direct or Click-to-Messenger up to 7 days) and Human Agent separate 7-day manual window. — same source; [Overview](https://developers.facebook.com/documentation/business-messaging/instagram-messaging/overview) (Updated Sep 28, 2026)
- Rate limits are separate sections: Messenger API counted vs engaged users / per Page; Messenger API for Instagram per Instagram Professional account (different Private Reply Live limit 100/sec; IG high-volume 72,000 vs Messenger 40 msg/sec). — [Rate limits](https://developers.facebook.com/documentation/business-messaging/messenger-platform/overview/rate-limiting) (Updated Mar 23, 2026)
- IG-only ops requirements: Connected Tools “Allow Access to Messages”; conversations use `platform=instagram`; ice breakers require `platform=instagram`. — [Get started](https://developers.facebook.com/documentation/business-messaging/instagram-messaging/get-started) (Updated Apr 1, 2026); [Ice breakers](https://developers.facebook.com/documentation/business-messaging/instagram-messaging/features/ice-breakers) (Updated Jul 2, 2026)
- IG limitations not typical of Messenger group chats: no group messaging; Creator must call Conversations API before webhooks; Requests inactive 30 days omitted from API. — [Overview](https://developers.facebook.com/documentation/business-messaging/instagram-messaging/overview) (Updated Sep 28, 2026)
- Effective **April 27th, 2026**, API requests with message tags `CONFIRMED_EVENT_UPDATE`, `ACCOUNT_UPDATE`, and `POST_PURCHASE_UPDATE` receive error code **100** (shared send-messages doc covering Messenger or Instagram sends). — [Send a message - Messenger Platform](https://developers.facebook.com/docs/messenger-platform/send-messages/) (Updated Sep 28, 2026)
- Page-free Instagram Login messaging uses different permissions (`instagram_business_*`), `graph.instagram.com`, and Instagram User tokens — parallel stack to Page Messenger. — [Send Messages (Instagram Login)](https://developers.facebook.com/documentation/instagram-platform/instagram-api-with-instagram-login/messaging-api) (Updated Sep 28, 2026)

### Inferences
- Do not plan IG re-engagement on Sponsored Messages, One-time Notifications, or News tags; rely on user-initiated window, Click-to-Direct extended window when ads apply, Private Reply one-shot, and Human Agent for delayed **human** support.
- Unified inbox on one Page should treat Messenger and Instagram as related but separately rate-limited / feature-gated channels.

### Gaps
- Complete side-by-side feature matrix (every template/button type supported on IG vs Messenger) was not exhaustively scraped; overview points to “feature list” without reproducing the full table in retrieved pages.
- Messenger responsiveness 30-second automated-bot rule’s precise enforcement on Instagram-only automated experiences is stated under the shared policy page but categorization UI is described in Page Settings / Discover terms — IG-specific enforcement detail beyond that page (unverified).

---

## Source index (official pages retrieved 2026-11-15)

| Doc | URL | Page “Updated” date |
|---|---|---|
| Instagram Messaging Overview | https://developers.facebook.com/documentation/business-messaging/instagram-messaging/overview | Sep 28, 2026 |
| Get started | https://developers.facebook.com/documentation/business-messaging/instagram-messaging/get-started | Apr 1, 2026 |
| App Review (IG Messaging) | https://developers.facebook.com/documentation/business-messaging/instagram-messaging/app-review | Jun 21, 2026 |
| Apps For Your Own Business | https://developers.facebook.com/documentation/business-messaging/instagram-messaging/app-review/apps-for-your-own-business | Jun 30, 2026 |
| Ice breakers | https://developers.facebook.com/documentation/business-messaging/instagram-messaging/features/ice-breakers | Jul 2, 2026 |
| Private replies | https://developers.facebook.com/documentation/business-messaging/instagram-messaging/features/private-replies | Jul 2, 2026 |
| Rate limits | https://developers.facebook.com/documentation/business-messaging/messenger-platform/overview/rate-limiting | Mar 23, 2026 |
| Policy | https://developers.facebook.com/documentation/business-messaging/messenger-platform/policy | Sep 28, 2026 |
| Send a message (Messenger/IG) | https://developers.facebook.com/docs/messenger-platform/send-messages/ | Sep 28, 2026 |
| Human Agent feature | https://developers.facebook.com/docs/features-reference/human-agent/ | Jul 1, 2026 |
| Instagram Platform | https://developers.facebook.com/documentation/instagram-platform | Sep 16, 2026 |
| Instagram Login messaging | https://developers.facebook.com/documentation/instagram-platform/instagram-api-with-instagram-login/messaging-api | Sep 28, 2026 |
| Permissions Reference | https://developers.facebook.com/docs/permissions/ | Oct 19, 2026 |
| Changelog | https://developers.facebook.com/documentation/business-messaging/instagram-messaging/changelog/ | retrieved 2026-11-15 |

Raw HTML captures (where curled): `research_notes/Meta messaging rules for Kudo Surf/_raw/`.
