# Instagram Messaging API rules (as of 2026-11-15)

Research for Kudo Surf / KS Boardriders planning Chatwoot Cloud + AI bot with staff handoff. Access date for all fetches: **2026-11-15**. Prefer page “Updated” dates when Meta shows them.

---

## Account / login requirements (Professional + Page vs Instagram Login)

### Takeaway
Messenger Platform Instagram Messaging still expects an Instagram Professional account linked to a Facebook Page; separately, Instagram Platform messaging via Instagram Login (and Unified Login) can work without a linked Page. Chatwoot-style inbox integrations commonly use the Page-linked Messenger path.

### Cited Findings
- Messenger Platform “Get started with Instagram Messaging” (Updated Apr 1, 2026) requires: Instagram professional account; Facebook Page connected to that account; Meta Developer account that can perform the `MODERATE` task on that Page; Meta App with Facebook Login Use Case. — [Get started](https://developers.facebook.com/documentation/business-messaging/instagram-messaging/get-started) (accessed 2026-11-15)
- Same page notes: if app users don’t have a Facebook Page linked to their Instagram professional account, use Instagram API with Instagram Login instead. — [Get started](https://developers.facebook.com/documentation/business-messaging/instagram-messaging/get-started) (accessed 2026-11-15)
- Login can use Facebook Login for Business or Business Login for Instagram; Business Login for Instagram can convert to professional, create a Page, and connect Page to Instagram during the flow. — [Get started](https://developers.facebook.com/documentation/business-messaging/instagram-messaging/get-started) (accessed 2026-11-15)
- Permissions called out in get-started flow: `instagram_basic`, `instagram_manage_messages`, `pages_manage_metadata`; Page access token (PAT) used for API calls. — [Get started](https://developers.facebook.com/documentation/business-messaging/instagram-messaging/get-started) (accessed 2026-11-15)
- Professional accounts must enable Connected Tools: Instagram Settings → Messages and story replies → Message controls → Connected Tools → Allow Access to Messages. — [Get started](https://developers.facebook.com/documentation/business-messaging/instagram-messaging/get-started) (accessed 2026-11-15)
- Instagram Messaging overview: available for Instagram Professional accounts for business and Creator; Page-linked conversations use Messenger Platform; if no Page linked, use Instagram Platform Messaging API instead. — [Overview](https://developers.facebook.com/documentation/business-messaging/instagram-messaging/overview) (Updated Sep 28, 2026; accessed 2026-11-15)
- Overview permissions list for Messenger IG path: `instagram_basic`, `instagram_manage_messages`, `pages_manage_metadata`, `pages_showlist`, `business_management`, plus Human Agent feature. — [Overview](https://developers.facebook.com/documentation/business-messaging/instagram-messaging/overview) (accessed 2026-11-15)
- Instagram Platform overview documents three setups: Unified Login (recommended for new integrations; Page not required), Instagram Login (Page not required; `graph.instagram.com`; `instagram_business_*` permissions including `instagram_business_manage_messages`), Facebook Login (Page required; messaging via Messenger Platform). — [Instagram Platform overview](https://developers.facebook.com/documentation/instagram-platform/overview) (accessed 2026-11-15)
- Send-a-message guide (Messenger IG): requires Page ID linked to Instagram Professional account, IGSID, Page access token from someone who can perform `MESSAGE` task, and `instagram_manage_messages`. — [Send a message](https://developers.facebook.com/docs/messenger-platform/instagram/features/send-message/) (accessed 2026-11-15)

### Inferences
- For a single surf shop connecting Chatwoot Cloud, the shop still needs a Professional IG account; whether a Facebook Page is mandatory depends on which Meta product/path Chatwoot implements (Page-linked Messenger IG vs Instagram Login).
- Enabling “Allow Access to Messages” / Connected Tools is an operational prerequisite beyond OAuth.

### Gaps
- Exact path Chatwoot Cloud uses (Page-linked vs Instagram Login / Unified Login) is not in Meta docs (product-specific; unverified here).
- Whether Unified Login fully replaces Page-linked Messenger for third-party inboxes like Chatwoot is not verified in this pass.

---

## 24-hour messaging window (same as Messenger?)

### Takeaway
Yes for the shared policy model: most entry points open a ~24-hour standard messaging window; Click-to-Messenger / Click-to-Direct ad first replies may extend up to 7 days. Promotional content is allowed inside the standard window.

### Cited Findings
- Policy (Updated Sep 28, 2026): standard messaging window duration depends on the user action; for most actions it lasts 24 hours; when the user sends their first message after clicking a Click-to-Messenger or Click-to-Direct ad, the window may last up to 7 days from that message; messages within the window may contain promotional content. Applies to Messenger Platform and IG Messaging API. — [Messenger Platform and IG Messaging API policy](https://developers.facebook.com/documentation/business-messaging/messenger-platform/policy) (accessed 2026-11-15)
- Instagram Messaging overview repeats the same 24-hour / up-to-7-days-for-CTD-ad wording. — [Overview](https://developers.facebook.com/documentation/business-messaging/instagram-messaging/overview) (accessed 2026-11-15)
- Policy examples of actions that open the window include: user sends a message; CTA like Get Started; Click-to-Messenger/Direct ad then first message (up to 7 days); plugins; m.me or ig.me link with ref on existing thread; user reacts to a message. — [Policy](https://developers.facebook.com/documentation/business-messaging/messenger-platform/policy) (accessed 2026-11-15)
- Send Messages docs (search/snippet from official send-messages page): Standard Messaging Window described as 24 hours for Page or Instagram Professional account; lists IG-relevant openers including ig.me links and comments on Instagram Professional account posts. — [Send messages](https://developers.facebook.com/docs/messenger-platform/send-messages/) (accessed 2026-11-15; full HTML fetch timed out / JS-heavy—snippet corroborated by overview + policy)

### Inferences
- For Chatwoot AI + staff: treat the window as shared with Messenger; CTD ads are the main documented exception extending beyond 24h without tags.
- Promo/sales replies are fine inside the open window; outside-window promo needs a different mechanism (not HUMAN_AGENT).

### Gaps
- Exact clock start for every IG entry point (e.g., ice breaker tap vs first freeform message) is not exhaustively tabulated in the pages successfully fetched as markdown.
- Whether “comment on post” alone opens a DM messaging window vs only enabling private-reply is partly described across docs; private-reply docs say continuation only after user responds to the private reply (see Private replies section).

---

## HUMAN_AGENT / human agent tag — availability and duration

### Takeaway
`human_agent` / Human Agent tag allows a human to reply outside the standard window for up to 7 days after the user’s message; it requires App Review + business verification for live use, and IG messaging apps must provide a human escalation path regardless.

### Cited Findings
- Feature reference (Updated Jul 1, 2026): Human Agent lets a human agent respond using the `human_agent` tag within 7 days of a user’s message; allowed for cases that cannot be resolved in the standard messaging window (e.g., weekend closure, issue needs more than 24 hours). Requires App Review before live data access; only available with business verification. — [Human Agent feature](https://developers.facebook.com/docs/features-reference/human-agent/) (accessed 2026-11-15)
- Policy: Message Tags include a Human Agent tag that allows businesses to manually respond within a separate 7-day period; some tags are Messenger-only, some shared with IG Messaging API. — [Policy](https://developers.facebook.com/documentation/business-messaging/messenger-platform/policy) (accessed 2026-11-15)
- Instagram Messaging overview: if a human agent needs more time, add a tag to send outside the standard window under Human Agent tag’s separate rules; apps using IG Messaging APIs must have an escalation path to a human agent (automation may qualify intent first but users must be able to chat with a human). — [Overview](https://developers.facebook.com/documentation/business-messaging/instagram-messaging/overview) (accessed 2026-11-15)
- Human Agent Escalation guide (Updated Jul 2, 2026): custom inbox-only or automated escalation via fallback intent/keyword/quick replies; escalate via same-app custom inbox or Conversation Routing API to Instagram Inbox or another app’s inbox. — [Human Agent Escalation](https://developers.facebook.com/documentation/business-messaging/instagram-messaging/features/human-agent-escalation) (accessed 2026-11-15)
- Own-business App Review guide (Updated Jun 30, 2026): Human Agent feature is optional; request only if custom inbox processes escalations and agents need up to 7 days to respond using message tags; describe why replies may take up to 7 days instead of 24 hours. — [Apps For Your Own Business](https://developers.facebook.com/documentation/business-messaging/instagram-messaging/app-review/apps-for-your-own-business) (accessed 2026-11-15)
- Apps for other businesses guide: Human Agent optional; only if custom inbox needs up to 7 days for escalations using message tags. — [Apps For Other Businesses](https://developers.facebook.com/docs/messenger-platform/instagram/app-review/apps-for-other-businesses/) (accessed 2026-11-15)
- Changelog note (from Meta IG messaging changelog search hit): Human Agent message tag available to developers; apply for Human Agent permission via App Dashboard Permissions and Features even if previously approved. — [Changelog](https://developers.facebook.com/documentation/business-messaging/instagram-messaging/changelog/) (accessed 2026-11-15)
- Forum report that unapproved Human Agent returns error 10 / 403 until reviewed. — [Developer Community thread](https://developers.facebook.com/community/threads/2015099882724696/) (anecdotal; accessed 2026-11-15)

### Inferences
- For AI bot → staff handoff: Meta expects a real human escalation path (Chatwoot inbox / Conversation Routing), not only the tag.
- Tag is for human replies outside the 24h window (up to 7 days), not a license for automated marketing after the window.

### Gaps
- Official allowed/disallowed content list for HUMAN_AGENT beyond “human agent support” / non-resolution in standard window is thin on the feature page; promotional misuse is covered generally under Message Tags policy (no promo via tags).
- Exact tag string casing in Send API (`HUMAN_AGENT` vs `human_agent`) appears as `human_agent` on the feature page; Send API reference page did not return clean markdown in this pass—(unverified) which casing production endpoints accept today.
- Whether Chatwoot Cloud already holds Advanced Access for Human Agent on their Meta app—(unverified; Chatwoot product question).

---

## Rate limits for Instagram messaging API

### Takeaway
Official Graph API rate-limit docs publish per–Instagram-professional-account caps for Conversations, Send, and Private Replies APIs. Two sections on the same page disagree on Send API text throughput (100/sec vs 300/sec)—treat as an internal doc conflict.

### Cited Findings
- Under **Instagram Platform → Messaging Rate Limits**: Conversations API 2 calls/sec per IG professional account; Private Replies 100 calls/sec for Live comments and 750 calls/hour for posts/reels; Send API 100 calls/sec for text/links/reactions/stickers and 10 calls/sec for audio/video. — [Rate Limits](https://developers.facebook.com/docs/graph-api/overview/rate-limiting/) (accessed 2026-11-15)
- Under **Messenger API for Instagram** on the same page: Conversations API 2 calls/sec; Send API **300** calls/sec for text/links/reactions/stickers and 10/sec for audio/video; may be rate limited if too many messages to a single thread; Private Replies 100/sec Live and 750/hour posts/reels. — [Rate Limits](https://developers.facebook.com/docs/graph-api/overview/rate-limiting/) (accessed 2026-11-15)
- Non-messaging Instagram Platform calls use a separate BUC formula: `4800 * Number of Impressions` per 24 hours (messaging excluded from that bucket). — [Rate Limits](https://developers.facebook.com/docs/graph-api/overview/rate-limiting/) (accessed 2026-11-15)
- For comparison, Messenger API (Facebook Page) Send API is listed as 300 calls/sec text and 10/sec audio/video. — [Rate Limits](https://developers.facebook.com/docs/graph-api/overview/rate-limiting/) (accessed 2026-11-15)

### Inferences
- Surf-shop volume is unlikely to hit Send API caps; Private Replies 750/hour is the more relevant ceiling for comment-to-DM campaigns.
- Prefer confirming live headers (`X-Business-Use-Case` / app usage) in integration testing because the page conflicts on Send API text rate.

### Gaps
- Which of 100/sec vs 300/sec is authoritative for current Messenger API for Instagram is unresolved (same official page, conflicting subsections).
- No verified burst/daily message-recipient soft caps beyond “may be rate limited if too many messages to a single thread.”

---

## Ice breakers

### Takeaway
Ice Breakers are supported for Instagram Messaging: up to 4 FAQ-style questions via Messenger Profile API with `platform=instagram`; not available on desktop; taps arrive as `messaging_postbacks`.

### Cited Findings
- Ice Breakers provide a way for users to start a conversation with a list of frequently asked questions; Ice Breaker API sets a maximum of 4 questions. — [Ice Breakers](https://developers.facebook.com/docs/messenger-platform/instagram/features/ice-breakers/) (accessed 2026-11-15)
- Limitation: Ice Breakers are currently not available on desktop. — [Ice Breakers](https://developers.facebook.com/docs/messenger-platform/instagram/features/ice-breakers/) (accessed 2026-11-15)
- Set via `POST` to `/me/messenger_profile?platform=instagram` with `ice_breakers` array; `locale: "default"` is required; additional locales supported (example `en_GB`). — [Ice Breakers](https://developers.facebook.com/docs/messenger-platform/instagram/features/ice-breakers/) (accessed 2026-11-15)
- GET and DELETE of `ice_breakers` field documented on same page. — [Ice Breakers](https://developers.facebook.com/docs/messenger-platform/instagram/features/ice-breakers/) (accessed 2026-11-15)
- Webhook: subscribe to `messaging_postbacks` under Instagram topic; payload includes postback `title` (selected question) and `payload`. — [Ice Breakers](https://developers.facebook.com/docs/messenger-platform/instagram/features/ice-breakers/) (accessed 2026-11-15)
- Own-business App Review screencast guidance includes showing ice breakers if implemented. — [Apps For Your Own Business](https://developers.facebook.com/documentation/business-messaging/instagram-messaging/app-review/apps-for-your-own-business) (accessed 2026-11-15)

### Inferences
- Useful for surf-shop FAQs (hours, rental rates, shipping) as conversation openers that also start/qualify bot flows.
- Desktop customers won’t see them—plan alternate CTAs (ig.me, bio link, story sticker).

### Gaps
- Whether configuring ice breakers is required for ig.me referral delivery is claimed on third-party blogs (anecdotal); not confirmed on the ice-breaker page fetched here.
- Character limits per question—(unverified) on the ice-breaker page excerpt retrieved.

---

## Private replies to comments (comment-to-DM)

### Takeaway
One private DM per comment, within 7 days of comment creation (Live: only during broadcast); further messaging only after the user replies, then inside the 24-hour window. Docs also list Advanced Access, Human Agent feature, and comment/messaging permissions among prerequisites for the Messenger IG private-reply path.

### Cited Findings
- Private Replies: send a single message to an Instagram user who commented on the professional account’s post, ads post, reel, or live story; use comment ID from `comments` / `live_comments` webhooks; delivery to Inbox if follower, Requests if not; message includes link to the post. — [Private Replies](https://developers.facebook.com/docs/messenger-platform/instagram/features/private-replies) (accessed 2026-11-15)
- Timing: within 7 days of comment creation, except Instagram Live—only during the live broadcast; after broadcast ends, private replies cannot be sent. — [Private Replies](https://developers.facebook.com/docs/messenger-platform/instagram/features/private-replies) (accessed 2026-11-15)
- Limitations: only one message to the commenter; 7-day rule for post/ads/reel; Live broadcast-only; only when the Instagram user responds to the private message can you continue within the 24-hour messaging window; Standard Access apps limited to people with a role on the app. — [Private Replies](https://developers.facebook.com/docs/messenger-platform/instagram/features/private-replies) (accessed 2026-11-15)
- Before you start (Messenger IG private replies): Page ID linked to IG professional account; comment ID; `instagram_manage_comments` and `pages_messaging` via Facebook Login; Page access token from user who can perform `MESSAGING` task; Human Agent feature; Advanced Access. — [Private Replies](https://developers.facebook.com/docs/messenger-platform/instagram/features/private-replies) (accessed 2026-11-15)
- Send: `POST /<PAGE_ID>/messages` with `recipient: { comment_id: <COMMENT_ID> }` and message text. — [Private Replies](https://developers.facebook.com/docs/messenger-platform/instagram/features/private-replies) (accessed 2026-11-15)
- Policy overview also states private replies currently allowed within 7 days of the referenced user action; points to IG private replies docs. — [Policy](https://developers.facebook.com/documentation/business-messaging/messenger-platform/policy) (accessed 2026-11-15)
- Rate limits: 750 calls/hour per IG professional account for private replies to posts/reels; 100 calls/sec for Live comment private replies. — [Rate Limits](https://developers.facebook.com/docs/graph-api/overview/rate-limiting/) (accessed 2026-11-15)

### Inferences
- Comment-to-DM is a strong lead capture for a surf shop, but strictly one outbound per comment until the customer replies.
- Private-reply “Before you start” listing Advanced Access + Human Agent suggests production private replies are gated beyond basic messaging—(verify with Chatwoot which of these they already hold).

### Gaps
- Whether story replies (non-live) support private replies the same way as feed/reel comments is not explicit in the limitations list (post, ads post, reel, live story are named).
- Instagram Login / `graph.instagram.com` private-reply variant details were seen in third-party Postman mirrors (anecdotal); official Messenger IG page above is the primary cite used here.

---

## App Review / Advanced Access for Instagram messaging

### Takeaway
Standard Access can suffice for an app that only serves a business you own/manage; Advanced Access + App Review (and typically Tech Provider status for multi-business tools) is required to serve other businesses’ accounts or non-role users. Chatwoot Cloud is in the “other businesses” category; Human Agent and some private-reply paths explicitly call for review/Advanced Access.

### Cited Findings
- Instagram Platform access levels: Standard Access default—limits data; intended for people with roles / development / own or managed account; Advanced Access required if app serves accounts you don’t own/manage or users without roles—requires App Review and Business Verification. — [Instagram Platform overview](https://developers.facebook.com/documentation/instagram-platform/overview) (accessed 2026-11-15)
- App Review scenarios table: own/manage business + Standard Access → App Review not required; Tech Provider serving multiple businesses + Advanced Access → App Review required (Instagram Login or Facebook Login). — [App Review for Instagram API](https://developers.facebook.com/documentation/instagram-platform/app-review) (accessed 2026-11-15)
- Permissions/features listed for Advanced Access submissions include Human Agent and `instagram_manage_messages` / `instagram_business_manage_messages` depending on login type. — [App Review for Instagram API](https://developers.facebook.com/documentation/instagram-platform/app-review) (accessed 2026-11-15)
- Instagram Messaging has separate App Review guides: [Apps For Your Own Business](https://developers.facebook.com/documentation/business-messaging/instagram-messaging/app-review/apps-for-your-own-business) (Updated Jun 30, 2026) and [Apps For Other Businesses](https://developers.facebook.com/docs/messenger-platform/instagram/app-review/apps-for-other-businesses/) (accessed 2026-11-15)
- Own-business review: screencast must show initiating conversation, message processing, quick replies/ice breakers/generic templates if implemented, rich media, unsent messages; `instagram_manage_messages` description must state automated vs custom inbox vs both; Human Agent optional with 7-day justification. — [Apps For Your Own Business](https://developers.facebook.com/documentation/business-messaging/instagram-messaging/app-review/apps-for-your-own-business) (accessed 2026-11-15)
- Other-businesses review: screencast must show login, Facebook Login for Business permission grant, setup of automated/custom inbox, ice breakers/templates if offered, testing conversation/unsent/custom inbox reply/delete. — [Apps For Other Businesses](https://developers.facebook.com/docs/messenger-platform/instagram/app-review/apps-for-other-businesses/) (accessed 2026-11-15)
- Webhooks docs (search hit): to receive webhooks for data owned/managed by people without a role on your app, App Review approval is required; unpublished apps / pending review only get webhooks for role users; app must be published to receive webhooks. — [Webhooks for Instagram Messaging](https://developers.facebook.com/documentation/business-messaging/instagram-messaging/webhooks) (accessed 2026-11-15)
- Human Agent feature requires App Review + business verification for live data. — [Human Agent](https://developers.facebook.com/docs/features-reference/human-agent/) (accessed 2026-11-15)
- Forum reports that own-business apps may be forced into Tech Provider onboarding when requesting `instagram_manage_messages` / Human Agent (anecdotal friction). — [Community thread](https://developers.facebook.com/community/threads/1035707419264953/) (anecdotal; accessed 2026-11-15)

### Inferences
- KS Boardriders using **Chatwoot Cloud** means Chatwoot (not the shop) is the Meta app / Tech Provider that must hold Advanced Access; the shop connects assets and grants permissions.
- Self-hosted own Meta app for only KS would follow “Apps For Your Own Business” and might stay on Standard Access for own-account messaging—but Human Agent + private replies docs still push review/Advanced Access for those features.

### Gaps
- Current Chatwoot Cloud Meta App Review / permission status—(unverified).
- Whether Standard Access alone is enough for Connected Tools + production webhooks for a single owned account without Human Agent—(partially documented; some features “may not work properly until Advanced Access”).

---

## Differences vs Messenger for marketing / broadcast

### Takeaway
Shared: standard window (incl. CTD up-to-7-day variant) and promotional content inside that window; Human Agent and some message tags. IG-specific gaps: One-time Notification, News messaging, and Sponsored Messages are explicitly not available on IG Messaging API. Recurring marketing opt-in (`notification_messages`) is documented on Instagram Product Template docs (Updated Jun 30, 2026)—so opt-in marketing exists on IG, but not the same as unrestricted broadcast.

### Cited Findings
- Policy: One-time notifications **not available** for IG Messaging API. — [Policy](https://developers.facebook.com/documentation/business-messaging/messenger-platform/policy) (accessed 2026-11-15)
- Policy: News messaging **not available** for IG Messaging API. — [Policy](https://developers.facebook.com/documentation/business-messaging/messenger-platform/policy) (accessed 2026-11-15)
- Policy: Sponsored Messages **not available** for IG Messaging API. — [Policy](https://developers.facebook.com/documentation/business-messaging/messenger-platform/policy) (accessed 2026-11-15)
- Policy: Some message tags available on both Messenger and IG; others only Messenger. — [Policy](https://developers.facebook.com/documentation/business-messaging/messenger-platform/policy) (accessed 2026-11-15)
- Send Messages docs: Message Tags must not be used for promotional content (deals, offers, coupons, discounts); businesses wanting promo outside 24h on Messenger should use Sponsored Messages or One-Time Notifications—(those two are IG-unavailable per policy). — [Send messages](https://developers.facebook.com/docs/messenger-platform/send-messages/) (accessed 2026-11-15)
- Instagram Product Template page (Updated Jun 30, 2026) documents sending an opt-in request for recurring marketing messages via `template_type: notification_messages` to an Instagram-scoped ID, with frequencies DAILY (1/24h for 6 months), WEEKLY (1/7 days for 9 months), MONTHLY (1/month for 12 months). — [Product Template](https://developers.facebook.com/documentation/business-messaging/instagram-messaging/features/product-template) (accessed 2026-11-15)
- Same page: after opt-in, “learn how to send your marketing messages” (next steps). — [Product Template](https://developers.facebook.com/documentation/business-messaging/instagram-messaging/features/product-template) (accessed 2026-11-15)
- Effective April 27th, 2026: API requests with Message Tags `CONFIRMED_EVENT_UPDATE`, `ACCOUNT_UPDATE`, and `POST_PURCHASE_UPDATE` receive error code 100 (send-messages doc snippet). — [Send messages](https://developers.facebook.com/docs/messenger-platform/send-messages/) (accessed 2026-11-15)
- IG vs Messenger structural limits from overview: one customer per conversation (no group messaging); Requests folder inactive 30 days not returned; Creator accounts must call Conversations API before receiving webhooks; third-party app replies move conversation to General folder. — [Overview](https://developers.facebook.com/documentation/business-messaging/instagram-messaging/overview) (accessed 2026-11-15)
- Automated experiences must disclose bot interaction when required by law (esp. California / Germany); recommended even when not required. — [Overview](https://developers.facebook.com/documentation/business-messaging/instagram-messaging/overview); [Policy](https://developers.facebook.com/documentation/business-messaging/messenger-platform/policy) (accessed 2026-11-15)
- Responsiveness policy for automated bots: respond to any/all input within 30 seconds (Messenger Platform policy page; applies to bots identified as automated). — [Policy](https://developers.facebook.com/documentation/business-messaging/messenger-platform/policy) (accessed 2026-11-15)

### Inferences
- Do **not** plan cold broadcast / scraped DM lists via API—outside allowed model.
- Outside-window promo on IG is narrower than Messenger: no Sponsored Messages / OTN; rely on standard window, private replies (one-shot), Human Agent (human support only), and/or opt-in marketing messages where supported.
- Product Template marketing opt-in on IG is a documented path for consented recurring promo—confirm Chatwoot supports `notification_messages` for Instagram before planning campaigns on it.

### Gaps
- Full Marketing Messages send API reference dedicated solely to Instagram (beyond Product Template opt-in section) was not fetched as a standalone page—(partial coverage).
- Whether Marketing Messages on IG are fully GA for all developers vs partner-gated after Messenger Recurring Notifications deprecation changes—(unverified; Messenger blog notes RN deprecation/restrictions in 2025–2026 but that blog is Messenger-focused).
- Complete list of which message tags work on IG vs Messenger-only was not retrieved from the supported-tags reference page in this pass.

---

## Cross-cutting notes for Chatwoot Cloud + AI bot + staff handoff

### Cited Findings
- Escalation path to human is mandatory for IG Messaging API apps; hybrid pattern: automation qualifies intent, then custom inbox or Conversation Routing hands off. — [Overview](https://developers.facebook.com/documentation/business-messaging/instagram-messaging/overview); [Human Agent Escalation](https://developers.facebook.com/documentation/business-messaging/instagram-messaging/features/human-agent-escalation) (accessed 2026-11-15)
- Conversation Routing can pass control to Instagram Inbox with `target_app_id=1217981644879628` (and Page Inbox `263902037430900`). — [Conversation Control APIs](https://developers.facebook.com/documentation/business-messaging/instagram-messaging/features/conversation-routing/apis) (accessed 2026-11-15)
- Connected Tools toggle must be on for API message management. — [Get started](https://developers.facebook.com/documentation/business-messaging/instagram-messaging/get-started) (accessed 2026-11-15)

### Inferences
- Product fit: Chatwoot as custom inbox + AI bot maps cleanly to Meta’s hybrid escalation model; staff handoff should be a first-class designed path for App Review (Chatwoot’s) and for user experience.
- Shop checklist (asset side): Professional IG account; typically linked Facebook Page for Messenger IG path; Connected Tools enabled; Page roles with messaging/moderate tasks; expect Chatwoot to drive OAuth/`instagram_manage_messages` (or Instagram Login equivalent).

### Gaps
- Chatwoot-specific Meta app IDs, supported features (ice breakers, private replies, HUMAN_AGENT, marketing opt-in), and Cloud vs self-host differences—(unverified; out of Meta docs scope).
