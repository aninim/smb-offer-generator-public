# Meta bulk/broadcast messaging rules and App Review / business verification (as of 2026-11-15)

Research scope: Kudo Surf (small retail shop) using a hosted inbox like **Chatwoot Cloud** (provider’s approved Meta app). Access date for all fetches/searches unless noted: **2026-11-15**. Never invent numeric caps Meta does not publish. Practitioner/forum material labeled **(anecdotal)**.

---

## Per-channel broadcast: what is allowed vs what gets restricted/banned?

### Takeaway
Broadcast/promotional “blast” rules differ sharply by channel: **WhatsApp** allows business-initiated marketing only via **approved marketing templates** (plus opt-in and quality/enforcement rules); **Messenger** allows promo inside the standard window and paid **Marketing Messages** outside it (legacy Recurring Notifications largely sunset); **Instagram Messaging** is the most restrictive for out-of-window promo (no Sponsored Messages / One-time Notification / News messaging). Abuse of tags, spam, or policy violations can restrict the **Page/account**, not just one campaign.

### Cited Findings

#### Cross-cutting (Messenger + Instagram Messaging API)
- Developer Policies §5 require legally sufficient **opt-in** before contacting people on Messenger/Instagram Messaging; businesses must honor opt-out immediately. — [Meta Developer Policies](https://developers.facebook.com/devpolicy) (accessed 2026-11-15)
- Within the **standard messaging window**, messages may include promotional content. For most user actions the window is **24 hours**; for first message after Click-to-Messenger / Click-to-Direct ads it **may last up to 7 days**. — [Messenger Platform and IG Messaging API policy](https://developers.facebook.com/documentation/business-messaging/messenger-platform/policy) (updated Sep 28, 2026; accessed 2026-11-15); [Send Messages](https://developers.facebook.com/docs/messenger-platform/send-messages/) (accessed 2026-11-15)
- **Message Tags** are for personally relevant non-promotional 1:1 updates outside the window. Using tags for deals/offers/coupons/discounts (or other unapproved uses) **may result in restrictions** on the Page or Instagram account’s ability to send messages. — [Send Messages](https://developers.facebook.com/docs/messenger-platform/send-messages/); [Developer Policies](https://developers.facebook.com/devpolicy) (accessed 2026-11-15)
- Developer Policies explicitly ban using Message Tags/utility messages for promotional content; promotional use should go through **Marketing Messages**. — [Developer Policies](https://developers.facebook.com/devpolicy) (accessed 2026-11-15)
- Effective **April 27, 2026**, API requests with Message Tags `CONFIRMED_EVENT_UPDATE`, `ACCOUNT_UPDATE`, and `POST_PURCHASE_UPDATE` receive **error code 100**. — [Send Messages](https://developers.facebook.com/docs/messenger-platform/send-messages/) (accessed 2026-11-15). *Conflict:* Marketing Messages FAQ states these tags “will be deprecated on **January 12, 2026**.” — [Marketing Message API FAQ](https://developers.facebook.com/documentation/business-messaging/messenger-platform/marketing-messages-on-messenger/faq) (updated Sep 28, 2026; accessed 2026-11-15). Treat exact cutover date as **source-conflicting**; plan as if tags are unavailable by mid‑2026.

#### Messenger-specific (broadcast / marketing)
- **Marketing Messages** (paid re-engagement): businesses must get subscribers (Ads that Click to Messenger, CRM list match, or opt-in templates), then send via partner platform / Marketing API. Can send **outside** the standard window; user reply can open a new 24h window. — [Marketing Message API FAQ](https://developers.facebook.com/documentation/business-messaging/messenger-platform/marketing-messages-on-messenger/faq) (accessed 2026-11-15)
- Official FAQ: “An individual Page can send **up to one marketing message to a unique user per day**.” — [same FAQ](https://developers.facebook.com/documentation/business-messaging/messenger-platform/marketing-messages-on-messenger/faq) (accessed 2026-11-15)
- Changelog documents additional **frequency-cap enforcement** on marketing messages (weekly/daily marketing-to-organic ratios and minimum organic threads); blocked sends return errors such as `WEEKLY_MM_LOAD_CAP_REACHED`, `DAILY_MM_LOAD_CAP_REACHED`, `MIN_ORGANIC_THREAD_NOT_REACHED`. — [Marketing Message API Changelog](https://developers.facebook.com/documentation/business-messaging/messenger-platform/marketing-messages-on-messenger/changelog) (accessed 2026-11-15). These are **ratio/eligibility rules**, not a single published “N per week” integer beyond the FAQ’s one-per-day Page→user rule.
- **Legacy Recurring Notifications** (old free marketing-style API): Help Center: feature on Messenger API goes away **February 10, 2026**; from Sep 1, 2025 no new integrations; cooldown moved to **one send per subscriber every 48 hours**. — [Meta Business Help Center](https://www.facebook.com/business/help/1321849029608125) (accessed 2026-11-15 via search snippets). FAQ: Recurring Notifications discontinued **Feb 10, 2026** globally except AU, EU, JP, KR, UK; also mentions deprecate language for **Jan 12, 2026** in one FAQ answer. — [FAQ](https://developers.facebook.com/documentation/business-messaging/messenger-platform/marketing-messages-on-messenger/faq) (accessed 2026-11-15). **Source conflict** on Jan 12 vs Feb 10; Help Center + primary FAQ answer emphasize **Feb 10, 2026**.
- Philippines is listed among locations tech providers can serve for Marketing Message API for Messenger (relevant for Siargao/KS). — [FAQ availability list](https://developers.facebook.com/documentation/business-messaging/messenger-platform/marketing-messages-on-messenger/faq) (accessed 2026-11-15)
- **Sponsored Messages**: promotional outside window; annotated “Sponsored”; **not available for IG Messaging API**; FAQ states Sponsored Messages **deprecated July 31, 2024**. — [Platform policy](https://developers.facebook.com/documentation/business-messaging/messenger-platform/policy); [FAQ](https://developers.facebook.com/documentation/business-messaging/messenger-platform/marketing-messages-on-messenger/faq) (accessed 2026-11-15)
- **One-time Notification**: single follow-up after window with explicit user request; **not available for IG**. — [Platform policy](https://developers.facebook.com/documentation/business-messaging/messenger-platform/policy) (accessed 2026-11-15)
- Policy violation: Page may be restricted; admins notified via Page Support Inbox; failure to fix within **7 days** may limit messaging. Temporary restriction error example: subcode for “temporarily restricted from sending messages.” — [Platform policy](https://developers.facebook.com/documentation/business-messaging/messenger-platform/policy); [Error codes](https://developers.facebook.com/documentation/business-messaging/messenger-platform/error-codes) (accessed 2026-11-15)

#### Instagram Messaging-specific
- Same standard window + Message Tags model as Messenger for IG Messaging API, but **One-time Notification, News messaging, and Sponsored Messages are not available**. — [Platform policy](https://developers.facebook.com/documentation/business-messaging/messenger-platform/policy) (accessed 2026-11-15)
- Implication for “broadcast”: Instagram has **no** documented free/paid out-of-window promotional broadcast equivalent to Messenger Marketing Messages / Sponsored Messages in these policy pages. Promo is effectively **inside the open window** (or non-promo tags / Human Agent). — [Platform policy](https://developers.facebook.com/documentation/business-messaging/messenger-platform/policy); [Send Messages](https://developers.facebook.com/docs/messenger-platform/send-messages/) (accessed 2026-11-15)

#### WhatsApp-specific
- Business-initiated conversations outside the **24-hour customer service window** require an **approved Message Template** used only for its designated purpose. Free-form replies allowed only inside the window (resets on each user message). — [WhatsApp Business Messaging Policy](https://whatsappbusiness.com/policy/) (last updated Sep 23, 2026; accessed 2026-11-15)
- Marketing outreach = **marketing category templates** (subject to template review, quality, pacing, and per-user marketing limits). Utility/auth templates are separate categories. — Platform docs navigation / [Per-user marketing limits](https://developers.facebook.com/documentation/business-messaging/whatsapp/templates/marketing-templates/per-user-limits) (updated Jun 17, 2026; accessed 2026-11-15)
- Enforcement for repeated policy/spam/template misclassification: start with warning; then escalating blocks (e.g. **1 or 3 day** block on template sends + adding numbers; **5/7/30 day** block on any messages; **account lock** until appeal; eventual permanent disable). Severe harm cases can be offboarded immediately. Excessive negative user feedback can also limit/offboard. — [Policy and spam enforcement](https://developers.facebook.com/docs/whatsapp/overview/policy-enforcement) (accessed 2026-11-15 via search/synthesis; content consistent with Meta docs)
- About.fb: WhatsApp limits how many marketing messages people can receive; API businesses only initiate with pre-approved templates; repeated violations → messaging restrictions increasing in duration/severity. Business-app “business broadcasts” described as a **paid** feature (Business app context, distinct from Cloud API templates). — [Ways To Manage Your Businesses Chats On WhatsApp](https://about.fb.com/news/2025/04/ways-to-manage-your-businesses-chats-on-whatsapp/) (Apr 2025; accessed 2026-11-15)

### Inferences
- For KS, “broadcast” on **WhatsApp Cloud API** means **template campaigns** (especially marketing templates) to opted-in numbers—not an unlimited free blast list.
- On **Instagram**, treat mass promo outside an open conversation as **generally not supported** by official IG Messaging API features documented here; use in-window service replies, ads that open DMs, or other Meta ad products instead of assuming Messenger-style marketing broadcasts.
- On **Messenger**, unpaid Recurring Notifications are largely gone after early 2026; ongoing promo outside the window is the **paid Marketing Messages** path (partner-dependent; Chatwoot may or may not expose this—**verify product support separately**).

### Gaps
- Exact Chatwoot Cloud UI support for Messenger Marketing Messages API / WhatsApp marketing template campaigns was not verified in Chatwoot product docs during this pass.
- Quality-rating ↔ messaging-limit tables (non–per-user) were not fully fetched from Meta Business Help (`896873687365001` timed out); do not invent tier numbers.

---

## Opt-in proof expectations?

### Takeaway
Meta requires **opt-in before messaging**, with the **business responsible** for choosing a lawful method and retaining compliance; WhatsApp and Messenger/IG policies describe **what** must be clear (business identity + consent to communications), not a single mandated “upload proof to Meta before each send” workflow. Best practices urge category-specific consent and clear opt-out.

### Cited Findings
- **WhatsApp Business Messaging Policy**: contact only if (a) person gave mobile number or username, and (b) business received **opt-in permission** confirming they wish to receive subsequent messages/calls; business solely responsible for method/lawfulness; must honor opt-outs (on or off WhatsApp). — [whatsappbusiness.com/policy](https://whatsappbusiness.com/policy/) (accessed 2026-11-15)
- **WhatsApp developer “Get opt-in”** (search synthesis of official page): as of Nov 2024 policy update, opt-in can be **general (not WhatsApp-specific)** if local laws are met; must clearly state **business name** and that person is opting in to receive communications; methods may include in-person/paper, phone/IVR, website, SMS. Updated date cited in search: Nov 3, 2025. — [developers.facebook.com/docs/whatsapp/overview/getting-opt-in](https://developers.facebook.com/docs/whatsapp/overview/getting-opt-in/) (accessed 2026-11-15; full page fetch timed out / JS-heavy—content from Meta search snippets)
- Best practices (policy): opt-in covering message categories; separate opt-in by category; clear opt-out instructions; Meta may **reactively evaluate** opt-in flows via user feedback. — [WhatsApp Business Messaging Policy](https://whatsappbusiness.com/policy/) (accessed 2026-11-15)
- **Messenger/IG Developer Policies**: don’t contact unless you (or party you service) obtained legally sufficient opt-in; provide ongoing opt-out; immediately respect block/discontinue requests. Method determined by business under applicable law. — [Developer Policies](https://developers.facebook.com/devpolicy) (accessed 2026-11-15)
- Messenger Marketing Messages: subscribers via CTM ads, CRM match upload, or **opt-in templates**; users can stop notifications (error when sending after stop). — [FAQ](https://developers.facebook.com/documentation/business-messaging/messenger-platform/marketing-messages-on-messenger/faq); [Error codes](https://developers.facebook.com/documentation/business-messaging/messenger-platform/error-codes) (accessed 2026-11-15)
- **(anecdotal / vendor)** Klaviyo summarizes Meta rules as needing phone number + explicit opt-in, clear business name, local-law compliance, and **maintaining records**—useful practice framing but not Meta primary law. — [Klaviyo Help](https://help.klaviyo.com/hc/en-us/articles/40116301104539) (accessed 2026-11-15)

### Inferences
- For KS: store checkout/WA click-to-chat/ads should collect **named business consent** and keep records (CRM logs, form timestamps). Meta does not publish a universal “proof file format” requirement in the pages reviewed; enforcement is policy + user reports + quality signals.
- Phone number alone ≠ consent under WhatsApp policy text (needs opt-in permission as well).

### Gaps
- No official Meta page found in this pass that defines a mandatory retention period (e.g. “keep opt-in logs N years”) for WhatsApp Cloud API audits. Treat retention as **legal/compliance** matter for PH/local counsel.

---

## WhatsApp marketing-message per-user frequency caps (official)?

### Takeaway
**Official Meta docs do not publish a fixed integer cap** (e.g. “2 per day”). Limits are **adaptive per recipient**, based on engagement/inbox factors, apply **across businesses**, return **error 131049** when blocked, and marketing templates inside an open **24h customer service window after user reply** do not count. US (+1) recipients currently do not receive marketing templates.

### Cited Findings
- “WhatsApp **may limit** the number of marketing template messages a WhatsApp user receives from **any business** in a given period” when less likely to engage; factors include recent marketing **read rate** and inbox load; limit **adapts automatically**. — [Per-user marketing template message limits](https://developers.facebook.com/documentation/business-messaging/whatsapp/templates/marketing-templates/per-user-limits) (updated Jun 17, 2026; accessed 2026-11-15)
- Each **delivered** marketing template counts; if user responds, a **24-hour customer service window** starts and marketing messages **in that window do not count**. — [same](https://developers.facebook.com/documentation/business-messaging/whatsapp/templates/marketing-templates/per-user-limits) (accessed 2026-11-15)
- On limit hit / excessive retries: wait **at least 24 hours** before resend; excessive retries within 24h may block further attempts up to 24h; webhook **failed** with **error code 131049**. — [same](https://developers.facebook.com/documentation/business-messaging/whatsapp/templates/marketing-templates/per-user-limits) (accessed 2026-11-15)
- **United States phone numbers**: WhatsApp does **not currently deliver** marketing template messages to US (+1 area code) numbers; attempts error. — [same](https://developers.facebook.com/documentation/business-messaging/whatsapp/templates/marketing-templates/per-user-limits) (accessed 2026-11-15)
- **No numeric N** appears on the official per-user limits page. Third-party blogs claiming fixed “N/day” are **unofficial**. — Official page vs e.g. [Wap2b help](https://www.wap2b.com/help/how-whatsapp-works/marketing-message-limits) (vendor; accessed 2026-11-15) which correctly notes Meta discloses no fixed figure.
- Older BSP articles (Vonage/Twilio) describe historical conversation-era behavior (e.g. one additional marketing message in open marketing conversation); Meta’s current Cloud API page above is the **authoritative 2026** description for adaptive caps. Prefer Meta page over older BSP posts when they conflict. — [Vonage](https://api.support.vonage.com/hc/en-us/articles/17270698783516-WhatsApp-Per-User-Marketing-Template-Messaging-Limits); [Twilio](https://help.twilio.com/articles/34591224178331) (accessed 2026-11-15)

### Inferences
- KS should plan WhatsApp marketing as **engagement-sensitive delivery**, not a guaranteed schedule; handle 131049 with ≥24h backoff; prioritize utility templates for order/booking updates so they are not competing with marketing caps.

### Gaps
- Official page in this fetch did **not** include the geographic exception list sometimes quoted by vendors (EEA/UK/JP/KR inactive limits keyed to business number). Mark that exception list **unverified against Meta’s current page** unless re-fetched later.

---

## When is App Review required for pages_messaging / Instagram messaging / WhatsApp?

### Takeaway
**App Review is required to get Advanced Access** when the Meta **app** will be used by people/businesses **without a role on the app** (or to act on assets the developer doesn’t own/manage). A shop using **only its own** Page/IG/WABA under Standard Access as a direct developer often **does not** need Advanced Access/App Review; a **Tech Provider / Solution Partner / multi-tenant inbox** that onboards other businesses **does**.

### Cited Findings
- **Access levels**: Standard Access = default; permissions only requestable by users with a **role on the app**. Advanced Access needed if app used by people **without** a role; Advanced Access approved per permission via App Review. — [Graph API access levels](https://developers.facebook.com/docs/graph-api/overview/access-levels) (accessed 2026-11-15; extracted from page JSON/HTML)
- Instagram Platform overview: Standard Access sufficient if app only serves Instagram accounts **you own or manage**; Advanced Access required if serving accounts you **don’t own/manage**, and requires **App Review and Business Verification**. — [Instagram Platform overview](https://developers.facebook.com/docs/instagram-platform/overview) (updated Jun 30, 2026; accessed 2026-11-15)
- Create-an-app guidance: App Review required if app used by people without a role on the app or on the connected business. — [Create an App](https://developers.facebook.com/docs/development/create-an-app) (accessed 2026-11-15)
- Messenger permissions commonly requested: `pages_show_list`, `pages_manage_metadata`, `pages_messaging`, `pages_read_engagement`, `business_management`; for IG also `instagram_basic`, `instagram_manage_messages`; `business_management` is a dependency to call out in App Review. — [Messenger Platform overview](https://developers.facebook.com/documentation/business-messaging/messenger-platform/overview) (accessed 2026-11-15)
- WhatsApp Embedded Signup App Review doc: Business apps auto-approved for **Standard Access**; **Direct Developer using API for yourself does not need Advanced Access/App Review**; **Solution Partner developing on behalf of others** must request Advanced Access via App Review. Average turnaround cited “about **24 hours**” (process estimate, not approval rate). Requesting unnecessary permissions is a common rejection reason. — [WhatsApp Embedded Signup App Review](https://developers.facebook.com/docs/whatsapp/embedded-signup/app-review/) (accessed 2026-11-15)
- Tech Provider path requires Advanced Access to `whatsapp_business_messaging` and `whatsapp_business_management` after **business verification**, with screencasts of send + template creation. — [Become a Tech Provider](https://developers.facebook.com/documentation/business-messaging/whatsapp/solution-providers/get-started-for-tech-providers/) (updated Aug 20, 2026; accessed 2026-11-15)

### Inferences
- **KS as end customer of Chatwoot Cloud**: App Review burden sits on **Chatwoot’s Meta app**, not on KS creating and reviewing its own app (see next section).
- **KS self-hosting Chatwoot** (or building its own multi-client tool): would need own Meta app; if only own assets + app roles, Standard Access may suffice for development/self-use; Embedded Signup for coexistence/quick WA onboarding typically implies Tech Provider–style Advanced Access.

### Gaps
- Exact permission matrix Chatwoot currently holds (approved list) is not published in Meta docs; rely on Chatwoot docs for cloud vs self-host requirements.

---

## Standard vs Advanced Access; Tech Provider / BSP path?

### Takeaway
**Standard** = role-gated testing/self-use; **Advanced** = production use by external app users / other businesses’ assets, via App Review (+ often Business Verification). Meta’s partner model uses **Tech Provider** and **Solution Partner** (BSP is industry shorthand overlapping Solution Partner / resellers). Tech Providers onboard clients via **Embedded Signup**; clients own WABAs; Meta bills clients.

### Cited Findings
- Standard vs Advanced definitions as above. — [Access levels](https://developers.facebook.com/docs/graph-api/overview/access-levels); [Instagram overview](https://developers.facebook.com/docs/instagram-platform/overview) (accessed 2026-11-15)
- As of Feb 1, 2023, Advanced Access requests **may require connection to a verified business**. — [Access levels page](https://developers.facebook.com/docs/graph-api/overview/access-levels) (accessed 2026-11-15)
- Tech Provider steps: verify business → App Review (icon, privacy policy, category; videos of message send + template create) → Advanced Access to `whatsapp_business_messaging` + `whatsapp_business_management`. Can partner with a Solution Partner (enter partner app ID). — [Become a Tech Provider](https://developers.facebook.com/documentation/business-messaging/whatsapp/solution-providers/get-started-for-tech-providers/) (accessed 2026-11-15)
- Industry explainer of Direct vs BSP vs Tech Provider (secondary): BSP resells/markup; Tech Provider uses Embedded Signup and Meta bills clients. — [Lava IT Consulting](https://lavaitconsulting.com/2026/10/02/whatsapp-cloud-api-chatwoot-direct-bsp-tech-provider/) (Oct 2026; accessed 2026-11-15; **secondary**)

### Inferences
- “BSP” in marketing materials is not always Meta’s current legal term; when contracting, ask whether the vendor is **Solution Partner**, **Tech Provider**, or both, and **who Meta bills**.

### Gaps
- Meta’s full Solution Partner vs Tech Provider commercial distinctions beyond developer docs were not exhaustively mapped.

---

## Does using Chatwoot Cloud / a BSP mean the shop uses THEIR approved Meta app and typically does not need its own App Review?

### Takeaway
**Yes for Chatwoot Cloud’s Quick setup / Facebook login channel flows**: the shop connects its Page/IG/WhatsApp through Chatwoot’s hosted OAuth/Embedded Signup, so **KS typically does not submit its own Meta App Review**. Self-hosted Chatwoot is the opposite (own Meta app + Advanced Access). The shop may still complete **Meta Business Portfolio / WhatsApp business verification** as the asset owner.

### Cited Findings
- Chatwoot Cloud Facebook channel: log in with Facebook, select Page—cloud instructions; **self-hosted** told to set up **your Facebook app**. — [How to setup a Facebook channel](https://www.chatwoot.com/hc/user-guide/articles/1677778588-how-to-setup-a-facebook-channel) (updated Apr 28, 2026; accessed 2026-11-15)
- Chatwoot WhatsApp Quick setup with Meta (Embedded Signup): Chatwoot sets webhook/token/number; Cloud from Startups plan; self-hosted only if installation configured with **own** WhatsApp App ID / Configuration ID / App Secret. — [Chatwoot Quick setup with Meta](https://app.chatwoot.com/hc/user-guide/articles/1752129193-how-to-use-whatsapp-embedded-signup) (accessed 2026-11-15)
- Prior KS research notes (internal synthesis of Chatwoot docs): Cloud uses Chatwoot’s approved Meta app for FB/IG; self-host needs App Review including `pages_messaging` etc. — `/workspace/kudosurf/research/chatwoot/docs-findings.md` (workspace; cites Chatwoot docs)
- Meta WhatsApp App Review: direct developer for **own** use ≠ Solution Partner needing Advanced Access. — [Embedded Signup App Review](https://developers.facebook.com/docs/whatsapp/embedded-signup/app-review/) (accessed 2026-11-15)
- Self-hosters trying to become Tech Providers still need verification + App Review + Tech Provider terms (GitHub issue discussion). — [chatwoot/chatwoot#14859](https://github.com/chatwoot/chatwoot/issues/14859) (**anecdotal** practitioner thread; accessed 2026-11-15)

### Inferences
- For a **60-day KS pilot on Chatwoot Cloud**, expect **no KS-owned App Review** for channel connect; expect Meta business/WABA onboarding steps inside the Embedded Signup window (portfolio, number verify, possibly verification docs).
- Manual Cloud API / self-host paths **reintroduce** App Review for KS or its ops partner.

### Gaps
- Whether Chatwoot is formally listed by Meta as Tech Provider vs Solution Partner is not asserted on Chatwoot’s public channel page; treat as “Cloud uses Chatwoot’s Meta app” based on Chatwoot docs, not a Meta partner directory lookup.

---

## Business verification requirements?

### Takeaway
Business verification confirms the **business portfolio** is a legitimate entity. Tech Provider / many Advanced Access paths **require verification before App Review**. Typical inputs: legal name, address, phone, email, website; if not found in public records, upload accepted official documents; confirm connection via code/domain.

### Cited Findings
- Tech Provider Step 1: verify business details (name, address, phone, email, website); confirm connection; upload documents if business not found; **must be verified before App Review**. — [Become a Tech Provider](https://developers.facebook.com/documentation/business-messaging/whatsapp/solution-providers/get-started-for-tech-providers/) (accessed 2026-11-15)
- Accepted document types (Meta Help, via secondary mirrors of Help Center): Certificate/Articles of incorporation; business registration/licence; government-issued business tax document (**not** self-filed); business bank statement; utility bill **only** for address/phone (not alone for legal name). Documents must validate legal name + official address or phone; not expired. — [Meta Help 159334372093366](https://www.facebook.com/business/help/159334372093366) (accessed 2026-11-15; page JS-heavy—content corroborated by Telnyx/Tofu summaries citing same article)
- Create-an-app: verification confirms portfolio belongs to a legitimate business; not all businesses need/have option to verify. — [Create an App](https://developers.facebook.com/docs/development/create-an-app) (accessed 2026-11-15)
- Infobip (BSP docs): business verification can take **up to 14 business days** (vendor guidance, not Meta SLA). — [Infobip Tech Provider setup](https://www.infobip.com/docs/whatsapp/tech-provider-program/setup-and-integration) (accessed 2026-11-15; **secondary timing**)

### Inferences
- KS connecting WhatsApp via Chatwoot may still be asked to verify **KS’s** Meta Business Portfolio if Meta cannot match the entity—independent of Chatwoot’s own verification.

### Gaps
- Official Meta published SLA for verification duration was not captured from a live Help Center paragraph in this pass (vendor quotes vary: ~2 days vs up to 14). Do **not** treat any single day-count as official without Meta Help confirmation.

---

## Meta publishes no official App Review approval rate — confirm absence

### Takeaway
**Confirmed for this research pass:** Meta’s current App Review / WhatsApp App Review documentation discusses process, common mistakes, turnaround estimates, and rejection causes—but **does not publish an overall approval/success rate percentage**. No official “X% of submissions approved” figure was found on developers.facebook.com App Review pages reviewed.

### Cited Findings
- WhatsApp App Review page: explains need for videos/explanations; common rejection = unnecessary permissions; turnaround “about 24 hours”—**no approval rate**. — [App Review](https://developers.facebook.com/docs/whatsapp/embedded-signup/app-review/) (accessed 2026-11-15)
- Common Mistakes / Screen Recordings guides: procedural rejection causes—**no rate**. — [Common Mistakes](https://developers.facebook.com/docs/app-review/submission-guide/common-mistakes/); [Screen Recordings](https://developers.facebook.com/docs/app-review/submission-guide/screen-recordings/) (accessed 2026-11-15)
- Web search for `site:developers.facebook.com App Review approval rate` returned process docs, not a published rate. A **2015** blog mentions historical review volume/login metrics, **not** a current App Review approval rate. — [2015 migration blog](https://developers.facebook.com/blog/post/2015/04/28/april-30-migration/) (accessed 2026-11-15)

### Inferences
- Any “approval rate” quoted by agencies/blogs is **unofficial**.

### Gaps
- None material: absence itself is the finding.

---

## Practitioner reports on review difficulty and common rejection reasons (anecdotal)

### Takeaway
**(anecdotal)** Practitioners repeatedly cite **screencast quality/completeness**, **privacy policy / data deletion URL**, **app accessibility**, and **requesting unused permissions** as top rejection drivers—aligning with Meta’s official Common Mistakes list. Difficulty is often “iterate screencasts,” not opaque policy.

### Cited Findings — official (not anecdotal)
- Missing/inadequate screen recordings; inaccessible app; incomplete/developing app; requesting future permissions; broken Facebook Login; **fake accounts** → rejection. — [Common Mistakes](https://developers.facebook.com/docs/app-review/submission-guide/common-mistakes/) (accessed 2026-11-15)
- Recordings must show login, grant of each permission, and what the app **does with the data**; omit a permission → that permission not approved. — [Screen Recordings](https://developers.facebook.com/docs/app-review/submission-guide/screen-recordings/) (accessed 2026-11-15)
- WhatsApp: separate screencast/explanation **per permission**; do not reuse identical clip for each permission. — [WhatsApp App Review](https://developers.facebook.com/docs/whatsapp/embedded-signup/app-review/) (accessed 2026-11-15)
- Tech Provider videos: send message received in WhatsApp client; create template (or curl / WhatsApp Manager alternatives). Privacy policy required in app settings. — [Become a Tech Provider](https://developers.facebook.com/documentation/business-messaging/whatsapp/solution-providers/get-started-for-tech-providers/) (accessed 2026-11-15)

### Cited Findings — (anecdotal)
- Reddit r/MetaAppDevelopers: #1 rejection = screencast doesn’t show permission in use; also unused permissions, inaccessible app, **404 privacy policy / broken data deletion**. Tips: 1080p, start from login, narrate, wait 24h before resubmit. — [Reddit thread](https://www.reddit.com/r/MetaAppDevelopers/comments/1rux5y1/common_reasons_meta_app_review_gets_rejected_and/) (accessed 2026-11-15)
- Meta Developer Community: repeated screencast rejections (date/time, privacy policy click-through, store download flow); later restriction notice. — [Community thread 1345677516499499](https://developers.facebook.com/community/threads/1345677516499499/) (accessed 2026-11-15)
- Stack Overflow: rejection for “missing end-to-end experience” despite long screencast; confusion over test vs fake accounts. — [SO 79954630](https://stackoverflow.com/questions/79954630/meta-app-review-user-birthday-rejected-for-missing-end-to-end-experience-desp) (accessed 2026-11-15)

### Inferences
- For any path where KS **does** need App Review (self-host), budget time for **screencast iteration** and a live HTTPS privacy/deletion URL—not for guessing a published approval probability.

### Gaps
- No reliable statistical difficulty measure; only qualitative forum/blog reports.

---

## KS decision snapshot (synthesis)

| Channel | Bulk/promo outside open window? | Main ban/restriction drivers |
|--------|----------------------------------|------------------------------|
| WhatsApp | Marketing **templates** + opt-in; adaptive per-user caps; no fixed official N | Spam/template misuse, commerce policy, negative feedback, quality |
| Messenger | Paid **Marketing Messages** (opt-in subscribers); 1/user/day FAQ + load caps; legacy RN largely sunset 2026 | Tag abuse, spam, policy violations → Page messaging restriction |
| Instagram Messaging | **No** Sponsored / OTN / News; promo mainly **in-window** | Same tag/spam/policy enforcement as Messenger Platform |

| Path | Own Meta App Review? | Business verification |
|------|----------------------|------------------------|
| Chatwoot Cloud Quick setup | **Typically no** (uses Chatwoot app) | May still verify **KS** portfolio/WABA |
| Self-host / own Tech Provider | **Yes** for Advanced Access / other businesses | Required before Tech Provider App Review |

**Access date:** 2026-11-15 for all sources above unless an article’s own “Last updated” date is cited.
