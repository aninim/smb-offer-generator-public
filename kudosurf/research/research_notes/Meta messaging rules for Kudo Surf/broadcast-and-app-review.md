# Meta messaging rules for Kudo Surf — broadcast and App Review

Research date: **2026-11-15**. Scope: Facebook Messenger, Instagram Messaging API, WhatsApp Business Platform for Kudo Surf (Siargao surf shop) via **Chatwoot Cloud** (BSP / partner path). Prefer official Meta docs; practitioner sources labeled **(anecdotal)**. Every claim has a source URL; page “Updated” dates cited when present; otherwise accessed 2026-11-15.

---

## Messenger: what broadcast / OTN / marketing messages allow; bans and restrictions for spam

### Takeaway
Messenger is **not** a free-form blast channel: the conversation must start with the user; promotional content is allowed inside the standard messaging window; outside that window you need tags (non-promotional), One-Time Notification, Sponsored Messages, or the **paid Marketing Message API for Messenger** (legacy Recurring Notifications were deprecated **2026-02-10**). Spam / excessive negative feedback can restrict messaging.

### Cited Findings
- Conversations on Messenger/Instagram must be **initiated by the person**; Send API requires Page ID, recipient ID, Page access token, permission from the recipient, messaging type, and content. — [Send a message - Messenger Platform](https://developers.facebook.com/docs/messenger-platform/send-messages/) (accessed 2026-11-15)
- **Standard messaging window**: for most user actions lasts **24 hours**; after a first message following a Click-to-Messenger / Click-to-Direct ad it may last up to **7 days**. Messages inside the window **may contain promotional content**. Users may block or mute anytime. — [Messenger Platform and IG Messaging API policy](https://developers.facebook.com/documentation/business-messaging/messenger-platform/policy) (Updated: Sep 28, 2026); [Send a message](https://developers.facebook.com/docs/messenger-platform/send-messages/) (accessed 2026-11-15)
- User actions that open the window include: user message; Get Started CTA; Click-to-Messenger/Direct ad then first message; Send to Messenger / Checkbox plugins; m.me / ig.me into an existing thread; reactions (e.g. to a marketing message); comments/visitor posts on the Page. — [Send a message](https://developers.facebook.com/docs/messenger-platform/send-messages/); [Platform policy](https://developers.facebook.com/documentation/business-messaging/messenger-platform/policy) (Updated: Sep 28, 2026)
- **Messaging types**: `RESPONSE` and `UPDATE` (promotional OK, must be in window); `MESSAGE_TAG` / tagged messages (outside window, **non-promotional only**, approved tag use cases). — [Send a message](https://developers.facebook.com/docs/messenger-platform/send-messages/)
- **Message Tags** may **not** be used for promotional content (deals, offers, coupons, discounts). Misuse “may result in restrictions on the Page or Instagram account’s ability to send messages.” Human Agent tag allows a human to reply within a separate **7-day** period after the user’s message. — [Send a message](https://developers.facebook.com/docs/messenger-platform/send-messages/); [Platform policy](https://developers.facebook.com/documentation/business-messaging/messenger-platform/policy) (Updated: Sep 28, 2026)
- Effective **April 27, 2026**, API requests with Message Tags `CONFIRMED_EVENT_UPDATE`, `ACCOUNT_UPDATE`, and `POST_PURCHASE_UPDATE` receive error code **100**. — [Send a message](https://developers.facebook.com/docs/messenger-platform/send-messages/) (accessed 2026-11-15)
- **One-Time Notification (OTN)**: Page can request one time-sensitive follow-up after the window; token used once, expires within **1 year**; **not available for IG Messaging API**. — [Platform policy](https://developers.facebook.com/documentation/business-messaging/messenger-platform/policy) (Updated: Sep 28, 2026)
- **Sponsored Messages**: paid re-engagement outside the window (annotated “Sponsored”); **not available for IG Messaging API**. — [Platform policy](https://developers.facebook.com/documentation/business-messaging/messenger-platform/policy) (Updated: Sep 28, 2026)
- **Legacy Marketing Messages / Recurring Notifications** on Messenger API **went away February 10, 2026**. From Sep 1, 2025: no new integrations; subscription_token cooldown moved from one send / 24h to one send / **48h**. Migration target: new Marketing Messages API for Messenger. — [Recurring Notifications will go away in 2026](https://www.facebook.com/business/help/1321849029608125) (accessed 2026-11-15); also mirrored on [Marketing Messages (legacy docs)](https://developers.facebook.com/docs/messenger-platform/marketing-messages/) (accessed 2026-11-15)
- **Marketing Message API for Messenger** (successor path): available **exclusively to tech providers** whose app passed App Review for `ads_management`, `pages_messaging`, and `paid_marketing_messages` **or** `marketing_messages_messenger`; Web apps only; Meta charges the sending business per marketing message. — [Marketing Message API for Messenger](https://developers.facebook.com/docs/marketing-messages-on-messenger/) (accessed 2026-11-15); [Send Messages on Marketing Message API](https://developers.facebook.com/documentation/business-messaging/messenger-platform/marketing-messages-on-messenger/send-messages) (Updated: Jun 30, 2026)
- That paid API may serve **businesses** in a listed set of regions including the **Philippines**; messages may be sent to subscribers in all regions **except** EU, Japan, South Korea, Australia, and United Kingdom. — [Send Messages on Marketing Message API](https://developers.facebook.com/documentation/business-messaging/messenger-platform/marketing-messages-on-messenger/send-messages) (Updated: Jun 30, 2026)
- Product page states customers must **subscribe** before marketing messages and can **opt out anytime**. — [Marketing messages on Messenger (product)](https://developers.facebook.com/products/messenger/marketing-messages/) (accessed 2026-11-15)
- Legacy MM requirements (still useful for opt-in hygiene concepts documented pre-deprecation): opt-in requests only inside the standard window; no excessive negative feedback (capabilities “may be restricted or removed”); no spam / duplicate high-frequency opt-in requests; one opt-in request per week with the same title; subscription_token cooldown (24h, later 48h). — [Marketing Messages docs](https://developers.facebook.com/docs/messenger-platform/marketing-messages/) (accessed 2026-11-15)
- Developer Policies: sending **spam** (high-frequency bots, deceptive URLs, inauthentic behavior, etc.) is not allowed on Messenger/IG messaging APIs. — [Developer Policies §5](https://developers.facebook.com/devpolicy) (accessed 2026-11-15)
- Policy violation path: Page gets explanation in Page Support Inbox; if bot fails responsiveness policy and no fix within **7 days**, ability to send messages may be limited. Automated bots must respond to all inputs within **30 seconds**. — [Platform policy](https://developers.facebook.com/documentation/business-messaging/messenger-platform/policy) (Updated: Sep 28, 2026)

### Inferences
- For Kudo Surf, “broadcast” on Messenger means either (1) replies/updates inside open 24h/7-day windows to people who already messaged, or (2) opt-in marketing via a partner that implements the **paid** Marketing Message API—not free unlimited blasts.
- Siargao/PH business location is in Meta’s listed MM API business regions; EU/UK/AU tourist subscribers may be excluded from that paid MM delivery set even if KS is in PH.

### Gaps
- Exact Chatwoot Cloud support (or lack thereof) for the post-2026-02-10 **paid** Marketing Message API for Messenger was not verified in Chatwoot docs during this pass.
- Meta Help Center page for Recurring Notifications deprecation returned a thin/JS-heavy body on curl; substance confirmed via developers.facebook.com mirrors and search snippets from the same Help URL.
- Meta does not publish a numeric “spam ban threshold” (e.g. X blocks = ban) for Messenger Pages in the policy docs reviewed.

---

## Instagram: broadcast via API and restrictions

### Takeaway
Instagram Messaging API supports **1:1 replies** to people who messaged (or otherwise opened the window)—**not** a follower-wide broadcast endpoint. OTN, news messaging, and Sponsored Messages are **Messenger-only**. Promotional content is OK inside the standard window; outside it only approved non-promotional tags. Misuse of tags can restrict the IG account’s messaging.

### Cited Findings
- Same standard-window rules apply to Instagram Professional accounts (24h typical; up to 7 days after Click-to-Direct ad first message); promotional content allowed in-window. — [Platform policy](https://developers.facebook.com/documentation/business-messaging/messenger-platform/policy) (Updated: Sep 28, 2026); [Send a message](https://developers.facebook.com/docs/messenger-platform/send-messages/)
- **Not available on IG Messaging API**: One-time Notification; News messaging; Sponsored Messages. Some message tags are Messenger-only. — [Platform policy](https://developers.facebook.com/documentation/business-messaging/messenger-platform/policy) (Updated: Sep 28, 2026)
- Sending an IG message via API requires Page linked to IG Professional account, Instagram-scoped ID of a customer who messaged, Page access token with MESSAGE task, and `instagram_manage_messages` (or newer Instagram Business messaging permissions depending on login path). Standard Access apps can only message people with a role on the app. — [Send a Message (Instagram)](https://developers.facebook.com/docs/messenger-platform/instagram/features/send-message/) (accessed 2026-11-15)
- Message Tags outside approved use cases “may result in restrictions” on the Instagram account’s ability to send messages; tags must not carry promotional content. — [Send a message](https://developers.facebook.com/docs/messenger-platform/send-messages/)
- Private Replies: Page can send a **single** message in reply to a post comment/visitor post within **7 days** (IG has its own Private Replies docs). — [Platform policy](https://developers.facebook.com/documentation/business-messaging/messenger-platform/policy) (Updated: Sep 28, 2026)
- Chatwoot Cloud: connect Instagram via Meta sign-in; DMs land in inbox. — [What is a channel? / Adding inboxes](https://www.chatwoot.com/hc/user-guide/articles/1677492191-adding-inboxes) (accessed 2026-11-15)
- Chatwoot: `HUMAN_AGENT` extends human replies to **7 days** after last user message; **already enabled on Chatwoot Cloud**; self-hosted must pass App Review. — [Human Agent tag](https://www.chatwoot.com/hc/user-guide/articles/1745225158-what-is-human-agent-tag-in-instagram-messenger-channel) (Last updated Apr 23, 2025)
- **(anecdotal)** Third-party guide: no official API endpoint to DM all followers; mass-DM-to-followers tools that automate logged-in sessions are the anti-automation risk pattern; compliant “broadcast” = message people already inside the 24h window (and queue others when they message). — [Reachlee: Can You Send a Broadcast DM on Instagram? 2026 Rules](https://www.reachlee.co/guides/instagram-broadcast-messages/) (accessed 2026-11-15)

### Inferences
- KS should treat IG as support/sales **inbox**, not a newsletter list. Promo drops work as replies to recent DMs or after users open the window (comment → private reply once, ads that click to Direct, etc.), not as follower blasts.

### Gaps
- Whether Instagram Broadcast Channels (in-app product) have any official Chatwoot/API automation path: not found in Meta Messaging API policy (channels appear separate from Messaging API).
- Exact current Instagram permission names (`instagram_manage_messages` vs `instagram_business_manage_messages`) vary by login product; Chatwoot Cloud hides this; self-host docs still list both paths.

---

## WhatsApp: template broadcasts, opt-in proof, marketing-message per-user frequency caps

### Takeaway
Outside the **24-hour customer service window**, KS may only send **pre-approved templates**. Marketing template sends are further constrained by **portfolio messaging limits**, **adaptive per-user marketing caps** (error **131049**), template quality/pausing, and opt-in + Commerce/Business policy. Chatwoot Cloud “campaigns” = send one approved template to labeled contacts (Business plan+), still subject to Meta’s rules.

### Cited Findings

#### Windows, templates, and Chatwoot campaigns
- Outside the 24-hour customer service window, businesses may only send messages via **approved Message Templates**. Inside the window, free-form (service) replies are allowed. — [WhatsApp Business Policy](https://whatsappbusiness.com/policy/) (accessed 2026-11-15); [Service messages / customer service windows](https://developers.facebook.com/documentation/business-messaging/whatsapp/messages/send-messages/) (accessed 2026-11-15 via markdown fetch)
- Chatwoot: templates sync from the WABA; campaigns send **one approved template** to contacts with chosen labels; campaigns on Cloud require **Business plan and above**. — [WhatsApp in Chatwoot](https://www.chatwoot.com/hc/user-guide/articles/1677832735-how-to-setup-a-whats_app-channel) (Last updated Oct 20, 2026)

#### Opt-in
- Businesses may contact people on WhatsApp only if: (a) they have the person’s mobile number or username; and (b) they received **opt-in** confirming the person wishes to receive subsequent messages/calls. Business is responsible for lawful opt-in method. Must honor opt-outs (including removing from contacts). — [WhatsApp Business Policy](https://whatsappbusiness.com/policy/) (accessed 2026-11-15)
- Meta developer opt-in guide: as of the **November 2024** Business Messaging Policy update, opt-in may be **general and not WhatsApp-specific**, if local laws are met; still require number + permission. Must clearly state that the person is opting in to receive communication from the business and state the **business name**. Example methods: SMS, website, IVR, in person/paper. Tips: separate opt-in by category; clear opt-out; monitor quality rating when rolling out new opt-in methods. — [Get opt-in for WhatsApp](https://developers.facebook.com/docs/whatsapp/overview/getting-opt-in/) (accessed 2026-11-15)
- Meta may **reactively evaluate** opt-in flows (including user feedback) for policy violations. — [WhatsApp Business Policy](https://whatsappbusiness.com/policy/); [Get opt-in](https://developers.facebook.com/docs/whatsapp/overview/getting-opt-in/)
- **(anecdotal / partner PDF)** Meta-distributed best-practices PDF: ask for **explicit consent for promotional messages**; do not bundle with transactional consent; monitor daily/weekly marketing volume; cool down low engagers. Note in one-sheet: “WhatsApp specific opt-in consent is no longer required” (aligns with Nov 2024 policy). — [Best Practices for Marketing Messages on WhatsApp (PDF)](https://whatsappbusiness.com/wp-content/uploads/2026/04/Best-Practices-for-Marketing-Messages-on-WhatsApp-.pdf) (path dated 2026/04; accessed 2026-11-15); [One-Sheet 2025 Marketing Messages](https://whatsappbusiness.com/wp-content/uploads/2026/04/One-Sheet-2025-Marketing-Messages_EN-.pdf) (accessed 2026-11-15)
- Meta does **not** require businesses to upload “opt-in proof files” to Meta as a gate in the developer opt-in doc reviewed; proof is a **business responsibility** for law/policy compliance and reactive review. — [Get opt-in for WhatsApp](https://developers.facebook.com/docs/whatsapp/overview/getting-opt-in/)

#### Per-user marketing frequency caps
- WhatsApp may limit how many **marketing template** messages a user receives from **any business** in a period based on the user’s recent marketing read rate and inbox load; limit is **adaptive**. — [Per-user marketing template message limits](https://developers.facebook.com/documentation/business-messaging/whatsapp/templates/marketing-templates/per-user-limits) (Updated: Jun 17, 2026)
- Each delivered marketing template counts toward the per-user limit; if the user **responds**, a 24h customer service window opens and marketing messages **inside that window do not count**. — same source (Updated: Jun 17, 2026)
- On limit / excessive retries: messages webhook `failed` with error **131049**; wait **at least 24 hours** before resend; excessive retries within 24h can make further attempts unavailable for up to 24h. — same source (Updated: Jun 17, 2026)
- WhatsApp does **not currently deliver marketing template messages** to WhatsApp users with **United States** phone numbers (+1 US area code); attempts error. — same source (Updated: Jun 17, 2026)
- Meta does **not** publish a fixed numeric “N marketing messages per user per week” cap in that doc—the limit is described as dynamic/adaptive. — same source (Updated: Jun 17, 2026)

#### Portfolio messaging limits (throughput for business-initiated sends)
- Messaging limits = max unique user numbers a business can message **outside** customer service windows in a moving **24-hour** period; calculated at **business portfolio** level and shared across numbers. New portfolios start at **250**; can increase to 2,000 / 10,000 / 100,000 / Unlimited via scaling paths and automatic scaling. — [Messaging Limits](https://developers.facebook.com/docs/whatsapp/messaging-limits/) (accessed 2026-11-15)
- Paths to 2,000 include: verify business; partner-led verification; or send 2,000 delivered outside-window messages to unique users in 30 days using **high quality** templates. Further auto-scaling needs high-quality messages and utilizing at least **half** of current limit in last 7 days. — same source

### Inferences
- KS WhatsApp “broadcast” in Chatwoot is template campaigns under Meta’s caps—not SMS-style unlimited marketing.
- Opt-in records should still be kept internally (especially separate promo consent) even though WhatsApp-specific wording is no longer strictly required by Meta’s Nov 2024 policy.

### Gaps
- No official published fixed integer for “max marketing templates per user per day/week” beyond adaptive limits + error 131049.
- Whether Chatwoot Cloud campaigns automatically suppress 131049 retries / US numbers was not checked in product docs.

---

## What typically causes quality rating drops, restrictions, and bans

### Takeaway
Two related but separate systems: (1) **quality signals** (phone/template quality from blocks, reports, engagement) that throttle growth and pause bad templates; (2) **policy enforcement** (spam, template misclassification, prohibited categories, unauthorized scale messaging) that escalates to timed blocks, account lock, or permanent disablement.

### Cited Findings

#### Phone / account quality (WhatsApp)
- Meta Business Help: quality rating is based on recent messages customers received over the past **7 days**, driven by feedback such as **block reasons** and other reporting; shown under Phone numbers in WhatsApp Manager; states include **Green: High quality**, **Yellow: Medium quality**, **Red: Low quality**. Hover Yellow/Red for block-reason insights when available. Block reason examples include **No longer needed**. Flagged/Restricted phone statuses **discontinued as of Oct 7, 2025**. — [About WhatsApp Business quality ratings and message limits](https://www.facebook.com/business/help/896873687365001) (accessed 2026-11-15; content extracted from Help Center page body)
- Messaging limits doc ties limit increases to **message quality** / high-quality templates. — [Messaging Limits](https://developers.facebook.com/docs/whatsapp/messaging-limits/)
- Opt-in doc: systems will **rate limit** businesses if quality is low for a sustained period; users can stop marketing messages, block, or report. — [Get opt-in for WhatsApp](https://developers.facebook.com/docs/whatsapp/overview/getting-opt-in/)

#### Template quality and pausing
- Template quality scores via API: `GREEN` / `YELLOW` / `RED` / `UNKNOWN` based on usage, customer feedback, engagement. — [Template quality rating](https://developers.facebook.com/documentation/business-messaging/whatsapp/templates/template-quality) (accessed 2026-11-15)
- If a template reaches lowest quality (**Active - Low quality** / `RED`), it is auto-paused: 1st instance **3 hours**, 2nd **6 hours**, 3rd **Disabled**. Consistent low-quality templates can eventually impact the phone number. — [Template pausing](https://developers.facebook.com/documentation/business-messaging/whatsapp/templates/template-pausing/) (accessed 2026-11-15)

#### Policy / spam enforcement
- Enforcement for repeated violations of Business Messaging Policy, Commerce Policy, or Business Terms—examples: **sending spam**, **template misclassifications**, high-risk categories (adult content, alcohol/tobacco, drugs, gambling, unsafe supplements). Escalation: **1 or 3 day** block on marketing/utility/authentication templates (+ adding numbers); **5, 7, or 30 day** block on **any** messages; **account lock** (indefinite, appeal only); eventually **permanent disablement**. Severe harm (child exploitation, scams, terrorism, illegal drugs) → immediate offboarding. Excessive negative feedback may also limit/offboard. — [WhatsApp Business Platform policy and spam enforcement](https://developers.facebook.com/docs/whatsapp/overview/policy-enforcement) (accessed 2026-11-15)
- Business Policy: WhatsApp may limit messaging based on user feedback; unauthorized messaging **at scale** can lead to limited/removed access; termination for ToS/policy violations may prohibit future WhatsApp product use. — [WhatsApp Business Policy §7](https://whatsappbusiness.com/policy/) (accessed 2026-11-15)

#### Messenger / IG
- Tag misuse and news-messaging misuse may result in **restrictions** on ability to send messages. Excessive negative feedback on Marketing Messages may restrict/remove capabilities. Spam prohibited under Developer Policies. — [Platform policy](https://developers.facebook.com/documentation/business-messaging/messenger-platform/policy) (Updated: Sep 28, 2026); [Developer Policies](https://developers.facebook.com/devpolicy); [Marketing Messages](https://developers.facebook.com/docs/messenger-platform/marketing-messages/)

#### Practitioner framing (anecdotal)
- **(anecdotal)** Common field causes of red quality: messaging without opt-in, no opt-out, high frequency, irrelevance, bad timing, misclassified templates, sudden volume on new numbers. — [dmly.io: WhatsApp Quality Rating, Limits and Bans](https://dmly.io/whatsapp-quality-rating-messaging-limits-bans/) (accessed 2026-11-15)

### Inferences
- For KS, the highest ban risk is unsolicited WhatsApp marketing (bought lists / no consent) and treating marketing copy as “utility” templates—not Chatwoot itself.
- Hitting the portfolio messaging limit is a **temporary send throttle**, distinct from a policy ban.

### Gaps
- Full Help Center article body for quality ratings was JS-rendered; Green/Yellow/Red and 7-day window were confirmed from embedded article text, but finer print (exact “what lowers limit vs only blocks growth”) should be re-checked live in WhatsApp Manager docs if needed.
- Meta publishes no numeric “approval rate” or “ban rate” for messaging accounts (see App Review section).

---

## When App Review is required (own Page/assets vs other businesses; Standard vs Advanced; Tech Provider / BSP)

### Takeaway
**App Review + Advanced Access** is required when an app will be used by people/businesses **without a role on the app** (e.g. platforms/BSPs accessing clients’ assets). A **direct integrator** using the API only for **their own** WhatsApp/Page assets with app-role users can stay on **Standard Access** without App Review. Chatwoot Cloud customers ride **Chatwoot’s** already-reviewed app; KS does not submit App Review for that path.

### Cited Findings
- If the app will be used by anyone **without** a role on the app (or qualifying Business role that claimed the app), it **must** undergo App Review. If only role users use it, App Review is **not** required. Unapproved permissions only work for role users. — [App Review process](https://developers.facebook.com/docs/app-review/) (accessed 2026-11-15)
- **Standard Access**: auto-approved for Business/Consumer/Gaming app types; permissions only for users with an app role. **Advanced Access**: for any app user; approved per permission/feature via App Review; **Business Verification required** for Advanced Access (as of Feb 1, 2023). — [Access Levels](https://developers.facebook.com/docs/graph-api/overview/access-levels/) (Updated: Jun 30, 2026)
- WhatsApp Embedded Signup App Review doc: Business apps auto-approved for Standard Access for testing. **“If you are using the API for yourself as a Direct Developer, you do not need Advanced access or app review.”** **“If you are building an app that other businesses will be using, you must request Advanced access.”** Common Advanced permissions: `whatsapp_business_management`, `whatsapp_business_messaging` (videos + written explanations required per permission). Doc states average turnaround “about **24 hours**” (aspirational; see anecdotal section). Requesting unnecessary permissions is a common rejection reason. — [WhatsApp app review](https://developers.facebook.com/docs/whatsapp/embedded-signup/app-review/) (accessed 2026-11-15)
- **Tech Provider** onboarding: verify business **before** App Review; Advanced Access to `whatsapp_business_messaging` and `whatsapp_business_management` required to message/manage **clients’** accounts; without Advanced management, API calls on non-owned accounts return error **200**. — [Become a Tech Provider](https://developers.facebook.com/documentation/business-messaging/whatsapp/solution-providers/get-started-for-tech-providers/) (accessed 2026-11-15)
- Oct 9, 2026: Meta **retired Access Verification** for Tech Provider apps; **Business Verification** and **App Review for advanced permissions** still required before accessing other businesses’ data. — [Retiring Access Verification for Tech Provider Apps](https://developers.facebook.com/blog/post/2026/10/09/retiring-access-verification-for-tech-provider-apps/) (October 9, 2026)
- Older Tech Providers doc listed many permissions gated on Tech Provider verification; Access Verification retirement blog says classification now follows explicit upgrade / advanced permissions requested. — [Tech Providers](https://developers.facebook.com/docs/development/release/tech-providers/) (accessed 2026-11-15); [Access Verification retirement](https://developers.facebook.com/blog/post/2026/10/09/retiring-access-verification-for-tech-provider-apps/)

### Inferences
- KS connecting **own** Page/IG/WABA through Chatwoot Cloud ≈ client of a Tech Provider/BSP: **Chatwoot** holds Advanced Access; KS grants assets via Embedded Signup / Facebook Login—not a new Meta app under KS.
- Self-host Chatwoot with **only KS’s own** assets can be a Direct Developer path (Standard Access) for own WABA, but Facebook/Instagram production messaging to real customers typically still needs Advanced Access for Page/IG permissions once non-role end users are involved—Chatwoot self-host docs still require App Review for production.

### Gaps
- Meta’s product naming (“BSP” vs “Solution Partner” vs “Tech Provider”) is partner-program specific; Chatwoot Cloud publicly documents Embedded Signup / Quick setup, not a public “we are Meta BSP #N” certificate page found in this pass.

---

## Business verification requirements

### Takeaway
Business Verification is required for **Advanced Access** and for apps that let **other businesses** access their data. WhatsApp scaling and Tech Provider onboarding also push verification. KS on Chatwoot Cloud may still face **WABA display-name review / business verification prompts** for their own WhatsApp assets even without App Review.

### Cited Findings
- Apps requesting Advanced Access “may have to be connected to a verified business” (Feb 1, 2023). Apps that allow other Businesses to access their data must connect to a verified Business; until then, other businesses’ users cannot grant permissions and features stay inactive. Role-only apps do not need verification for those role users. — [Business Verification](https://developers.facebook.com/documentation/development/release/business-verification/) (accessed 2026-11-15); [Access Levels](https://developers.facebook.com/docs/graph-api/overview/access-levels/) (Updated: Jun 30, 2026)
- Tech Provider Step 1: verify business (name, address, phone, email, website; possible document upload) **before** App Review. — [Become a Tech Provider](https://developers.facebook.com/documentation/business-messaging/whatsapp/solution-providers/get-started-for-tech-providers/)
- Messaging limit increase path explicitly includes **Verify your business**. — [Messaging Limits](https://developers.facebook.com/docs/whatsapp/messaging-limits/)
- Chatwoot Quick setup guide (product UI docs): Meta may ask you to **verify your business** (upload documents) and will review display name; track in Account Health. — [Connect with Quick setup with Meta](https://app.chatwoot.com/hc/user-guide/articles/1752129193-how-to-use-whatsapp-embedded-signup) (accessed 2026-11-15 via search/fetch)

### Inferences
- Cloud path removes **App Review for the messaging app**, not all Meta trust gates on the **business/phone/display name**.

### Gaps
- Exact document list for PH businesses is on Meta Business Help “About Business Verification,” not fully fetched here; process pointer: [About Business Verification](https://www.facebook.com/business/help/1095661473946872).

---

## Meta App Review approval rates and practitioner rejection reasons

### Takeaway
**Meta does not publish an App Review approval rate.** Official docs list common rejection causes (inaccessible app, missing screencasts, incomplete app, unnecessary permissions, broken Facebook Login, fake accounts). Practitioner reports emphasize screencast end-to-end gaps, privacy policy failures, and long/variable wait times **(anecdotal)**.

### Cited Findings
- Searches of Meta developer documentation and App Review guides in this research found **no published approval-rate percentage**. Official materials describe process, common mistakes, and outcomes (pass / partial / fail) without rates. — [App Review](https://developers.facebook.com/docs/app-review/); [Common Mistakes](https://developers.facebook.com/docs/app-review/submission-guide/common-mistakes/) (accessed 2026-11-15); confirmation statement based on absence in official docs reviewed 2026-11-15
- Official common mistakes: app inaccessible → entire submission rejected; **missing screen recording** per permission/feature → that item not approved; still developing / incomplete app → rejected; requesting permissions “you might need later” → rejected; Facebook Login broken/not findable → entire rejection; **fake Facebook account** credentials → entire rejection. — [Common Mistakes](https://developers.facebook.com/docs/app-review/submission-guide/common-mistakes/)
- Screen recordings must show end-to-end use of **each** permission; omission → rejection for that permission. — [Screen Recordings](https://developers.facebook.com/docs/app-review/submission-guide/screen-recordings/) (accessed 2026-11-15)
- WhatsApp-specific: unnecessary permissions common rejection reason; need **separate** video per permission; written description **and** recording both required; screenshots not accepted. Stated average turnaround ~**24 hours**. — [WhatsApp app review](https://developers.facebook.com/docs/whatsapp/embedded-signup/app-review/)
- **(anecdotal)** Stack Overflow (2026): repeated rejection for screencast failing to show “end-to-end experience” despite long video (login, consent, use of permission). — [SO: Meta App Review user_birthday rejected…](https://stackoverflow.com/questions/79954630/meta-app-review-user-birthday-rejected-for-missing-end-to-end-experience-desp) (accessed 2026-11-15)
- **(anecdotal)** Data Protocol guides (Meta-adjacent practitioner docs): privacy policy VRC failures common—must be live HTTPS, public, organization-specific, with deletion instructions for all users. — [Privacy Policy Evaluation](https://docs.dataprotocol.com/guides/privacy-policy-evaluation); [Passing commonly failed VRCs](https://docs.dataprotocol.com/how-to-guides/passing-the-most-commonly-failed-vrcs) (accessed 2026-11-15)
- **(anecdotal)** Bundle.social blog claims Meta dashboard warns of ~**20-day** waits in mid-2026 (not an official Meta SLA). — [Meta App Review Now Takes 20 Days](https://bundle.social/blog/meta-app-review-20-days) (accessed 2026-11-15)
- **(anecdotal)** VentureBeat (2018 era): developers reported slow/confusing review; incomplete explanation of data use and weak screencasts as failure modes—historical context only. — [VentureBeat on Facebook app review](https://venturebeat.com/ai/developers-report-facebooks-revised-app-review-is-slow-and-confusing) (accessed 2026-11-15)
- **(anecdotal)** Self-hosted Chatwoot App Review pain: webhook/TLS gaps, unreproducible inbox demos, CDN/media handling rejection for Instagram. — [singhamandeep.com Chatwoot App Review](https://singhamandeep.com/chatwoot-app-review/) (accessed 2026-11-15); [GitHub chatwoot#8498](https://github.com/chatwoot/chatwoot/issues/8498) (accessed 2026-11-15)
- **(anecdotal)** SuperPyme Nov 12, 2026 write-up of submitting Chatwoot-related FB/IG permissions; stress that using a known platform does **not** auto-approve **your** app. — [SuperPyme Meta revisión Chatwoot](https://superpyme.cl/revision-meta-facebook-instagram-chatwoot/) (accessed 2026-11-15)

### Inferences
- Approval-rate absence is intentional opacity; plan Cloud path to avoid KS owning that queue.
- Official “~24 hours” WhatsApp App Review average conflicts with 2026 practitioner wait reports—treat timing as **unreliable**.

### Gaps
- No official Meta statistic for % approved / % rejected / median calendar days in 2026 was found.

---

## Chatwoot Cloud BSP path: no App Review for Kudo Surf themselves

### Takeaway
Verified against Chatwoot docs: **Cloud** connects Messenger/Instagram/WhatsApp via Chatwoot’s Meta flows (login / Quick setup Embedded Signup) without KS creating a Meta app or submitting App Review. **Self-host** requires KS’s (or the installer’s) own Meta app + App Review. Meta’s Direct Developer vs multi-business Advanced Access rules align with that split. KS may still complete WhatsApp **business/display-name** verification for their own number.

### Cited Findings
- Chatwoot Cloud Facebook channel: log in with Facebook, select Page—no “create your Facebook app” steps. Self-hosted is redirected to create/configure own Facebook app. — [How to setup a Facebook channel](https://www.chatwoot.com/hc/user-guide/articles/1677778588-how-to-setup-a-facebook-channel) (Last updated Apr 28, 2026)
- Chatwoot: `HUMAN_AGENT` “already enabled for our **cloud** instance”; “self-hosted installations must undergo and pass the **App Review** process.” — [Human Agent tag](https://www.chatwoot.com/hc/user-guide/articles/1745225158-what-is-human-agent-tag-in-instagram-messenger-channel) (Last updated Apr 23, 2025)
- WhatsApp Cloud Quick setup: Cloud includes Quick setup from Startups plan (trial needs Request access). Self-host Quick setup only if super admin configured **own** Meta app WhatsApp App ID / Configuration ID / App Secret; else manual. Quick setup = “few minutes in a Meta window. **No developer setup.**” — [WhatsApp in Chatwoot](https://www.chatwoot.com/hc/user-guide/articles/1677832735-how-to-setup-a-whats_app-channel) (Last updated Oct 20, 2026)
- Self-host Facebook docs explicitly require production App Review / advanced access for `pages_messaging`, `pages_show_list`, `pages_manage_metadata`, etc. — [Setting Up Facebook (self-hosted)](https://developers.chatwoot.com/self-hosted/configuration/features/integrations/facebook-channel-setup) (accessed 2026-11-15)
- Meta: Direct Developer using API for yourself → no Advanced Access/App Review; app for **other businesses** → Advanced Access required. — [WhatsApp app review](https://developers.facebook.com/docs/whatsapp/embedded-signup/app-review/)
- Meta: Tech Providers (platforms) need Business Verification + App Review for client messaging permissions. — [Become a Tech Provider](https://developers.facebook.com/documentation/business-messaging/whatsapp/solution-providers/get-started-for-tech-providers/); [Access Verification retirement](https://developers.facebook.com/blog/post/2026/10/09/retiring-access-verification-for-tech-provider-apps/) (Oct 9, 2026)
- Chatwoot Quick setup still notes Meta may require **business verification** and display name review for the connected WhatsApp number. — [Quick setup with Meta](https://app.chatwoot.com/hc/user-guide/articles/1752129193-how-to-use-whatsapp-embedded-signup) (accessed 2026-11-15)

### Inferences
- For the KS 60-day pilot on Chatwoot Cloud: **no Meta App Review ticket for KS**; compliance focus shifts to **messaging policy** (opt-in, templates, frequency, quality)—not developer review.
- Self-host later would reopen App Review + Business Verification ownership for the installer’s Meta app.

### Gaps
- Chatwoot does not publish a single sentence “Chatwoot Cloud is a Meta-approved BSP; customers never need App Review” on one marketing page; conclusion is assembled from Cloud vs self-host setup docs + HUMAN_AGENT statement + Meta Direct/Tech Provider rules.
- Whether Chatwoot Cloud’s Meta app includes Marketing Message API for Messenger (`paid_marketing_messages` / `marketing_messages_messenger`) is **unknown** from public docs checked.

---

## KS practical summary (for report writer)

| Channel | Allowed “broadcast-like” behavior | Main restriction / ban risk |
| --- | --- | --- |
| Messenger | In-window promo replies/updates; OTN (1 follow-up); Sponsored; paid MM API via eligible tech provider (PH business region OK; some subscriber geos blocked) | Tag abuse, spam, negative feedback; legacy RN gone since 2026-02-10 |
| Instagram | In-window DMs to people who messaged; private reply once to comments; HUMAN_AGENT 7-day human replies on Cloud | No follower blast API; no OTN/Sponsored/News; tag abuse |
| WhatsApp | Approved templates outside 24h; Chatwoot campaigns (Business+); service free-form inside 24h | Opt-in violations, spam, misclassified templates, quality → pauses/limits/blocks; per-user marketing cap 131049; portfolio tier caps |

| Path | App Review for KS? | Still may need |
| --- | --- | --- |
| Chatwoot Cloud | No (use Chatwoot’s approved app / Quick setup) | WABA display name + possible Business Verification; messaging policy compliance |
| Self-host Chatwoot | Yes (own Meta app Advanced Access) | Business Verification + screencasts/privacy policy per Meta App Review |
