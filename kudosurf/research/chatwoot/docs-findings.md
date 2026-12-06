# Chatwoot documented-requirements findings

**Research date:** 15 Nov 2026  
**Scope:** Current public docs/pricing pages only. No sign-ups.  
**KS context:** Kudo Surf (Siargao) — Shopify + FB/IG/WhatsApp Business app + email → unified inbox, AI first-reply, staff handoff, owner dashboard.

---

## 1. Chatwoot Cloud pricing

Fetched: [chatwoot.com/pricing](https://www.chatwoot.com/pricing) (15 Nov 2026). Page promotes **15-day free trial**.

| Plan | Price | Conversations | Channels (stated) | Captain AI | Help center | Teams | Automation | Voice | SSO/SAML | Audit logs | Data retention |
|---|---|---|---|---|---|---|---|---|---|---|---|
| **Hacker** | $0 /agent/mo | 500/mo | Live chat only | Not included | No | No | No | No | No | No | 30 days |
| **Startups** | $19 /agent/mo | not listed as capped on page | (paid features; WhatsApp etc. per channel docs) | 300 credits | Yes | No | No | No | No | No | 1 year |
| **Business** | $39 /agent/mo (marked “Most popular”) | — | — | 500 credits | Yes | Yes | Yes | Yes | No | No | 2 years |
| **Enterprise** | $99 /agent/mo | — | — | 800 credits | Yes | Yes | Yes | Yes | Yes | Yes | 3 years |

- Trial: 15-day free trial (pricing page). [pricing](https://www.chatwoot.com/pricing)
- Captain not available during free trial. [Captain intro](https://www.chatwoot.com/hc/user-guide/articles/1738101283-captain-_-introduction) (user guide)
- WhatsApp: Startups+ and trial (with Request access on trial); **not** on Hacker. [WhatsApp in Chatwoot](https://www.chatwoot.com/hc/user-guide/articles/1677832735-how-to-setup-a-whats_app-channel) (updated Oct 20, 2026)
- Data hosted on AWS US. [pricing FAQ](https://www.chatwoot.com/pricing)
- **UNVERIFIED on official pricing page:** “billed annually” claim and “Hacker up to 2 agents” appear in third-party roundups ([eesel](https://www.eesel.ai/blog/chatwoot-pricing), [altidesk](https://altidesk.io/blog/chatwoot-captain-pricing/)) — confirm in-app Billing UI before budgeting.

### Captain AI pricing

- Included monthly credits: Startups 300 / Business 500 / Enterprise 800 (shared per **account**, not per agent). [pricing](https://www.chatwoot.com/pricing)
- Overage: **$20 per 1,000** additional credits; non-refundable. [pricing FAQ](https://www.chatwoot.com/pricing)
- 1 credit each for: assistant reply, Playground message, Copilot request, editor action (rephrase/summarize/suggest), audio transcription, auto-translate when Captain is the translation service. [Captain AI credits](https://www.chatwoot.com/hc/user-guide/articles/1765223602-how-ai-credits-work-in-captain) (**Last updated Oct 28, 2026**)
- Bought credits expire after 6 months; unused monthly credits do not roll over; 80% usage banner; no auto top-up. [same](https://www.chatwoot.com/hc/user-guide/articles/1765223602-how-ai-credits-work-in-captain)

---

## 2. Self-host

### License / editions

- Community Edition: **$0**, MIT-licensed open source (marketplace lists MIT). [self-hosted plans](https://www.chatwoot.com/pricing/self-hosted-plans), [DO Marketplace](https://marketplace.digitalocean.com/apps/chatwoot)
- **Premium Support:** $19 /agent/mo — Captain AI, voice, agent capacity, roles & permissions, priority email support. No SSO/SAML, no SLA. [self-hosted plans](https://www.chatwoot.com/pricing/self-hosted-plans)
- **Enterprise Edition:** $99 /agent/mo — everything in Premium + custom branding, SSO/SAML, SLA policies, phone support / office hours. Enterprise non-refundable. [same](https://www.chatwoot.com/pricing/self-hosted-plans)
- FAQ: Premium = Captain + custom branding + agent capacity + roles & permissions + priority email; Enterprise adds SSO/SAML + SLA. [same](https://www.chatwoot.com/pricing/self-hosted-plans)
- Enterprise distribution requires valid Enterprise subscription / seats. [self-hosted FAQ](https://developers.chatwoot.com/self-hosted/faq)

### Min requirements

- Production FAQ on pricing page: **≥4 GB RAM, 2 CPU cores**; Linux + PostgreSQL + Redis; S3-compatible storage for uploads. [self-hosted plans](https://www.chatwoot.com/pricing/self-hosted-plans)
- Formal requirements: **4 GB RAM / 4 cores** recommended min for ≤10k conversations/day; 8 GB / 8 cores for ≤20k/day; +1 GB swap for upgrades; Redis ≥7.0; Ubuntu 20.04 officially called out. [System Requirements](https://developers.chatwoot.com/self-hosted/deployment/requirements) (fetched 15 Nov 2026; Ruby 3.4.4 / Node 24 / pnpm 10 for current release)

### Hosting cost (illustrative)

- DigitalOcean Basic **4 GiB / 2 vCPU:** **$24/mo**. [DO Droplet pricing](https://www.digitalocean.com/pricing/droplets) (page notes per-second billing from 1 Jan 2026)
- DigitalOcean Marketplace: Chatwoot **1-Click as Kubernetes** app (example uses `s-4vcpu-8gb` cluster — heavier than a single 4 GB VM). [marketplace](https://marketplace.digitalocean.com/apps/chatwoot)
- Hetzner ~4 GB (CX23 cited ~€5.49/mo + IPv4): third-party 2026 pricing summaries — treat as **UNVERIFIED** vs Hetzner’s live catalog (availability/price changes). No official Chatwoot Hetzner one-click found.
- Docker Compose production guide is the standard self-host path. [Docker deployment](https://developers.chatwoot.com/self-hosted/deployment/docker)

### Maintenance effort (docs-implied)

- Upgrades: re-run DB prepare / migrations on image updates. [Docker guide](https://developers.chatwoot.com/self-hosted/deployment/docker)
- Object storage: S3/MinIO/DO Spaces etc. recommended as attachments grow. [requirements](https://developers.chatwoot.com/self-hosted/deployment/requirements)
- SMTP + email ingress / OAuth apps required for mail channels (see §5). [Email intro](https://developers.chatwoot.com/self-hosted/configuration/features/email-channel/introduction)
- Own Meta apps for Facebook/Instagram/WhatsApp Embedded Signup. [FB setup](https://developers.chatwoot.com/self-hosted/configuration/features/integrations/facebook-channel-setup), [WhatsApp](https://www.chatwoot.com/hc/user-guide/articles/1677832735-how-to-setup-a-whats_app-channel)
- CE WhatsApp inbox works; Campaign analytics and Calling need paid self-host flags / Enterprise (Calling from v4.15.0). [WhatsApp plan table](https://www.chatwoot.com/hc/user-guide/articles/1677832735-how-to-setup-a-whats_app-channel)
- Self-host Captain: Premium/Enterprise + **own OpenAI key**. [Captain intro](https://www.chatwoot.com/hc/user-guide/articles/1738101283-captain-_-introduction)

---

## 3. WhatsApp

### Chatwoot Cloud vs self-host setup

| Method | Coexistence (Business app + API) | Notes |
|---|---|---|
| **Quick setup with Meta** (Embedded Signup) | ✅ | Cloud: Startups+; trial needs Request access. Self-host: needs own Meta app WhatsApp App ID / Configuration ID / App Secret in Super Admin. [WhatsApp](https://www.chatwoot.com/hc/user-guide/articles/1677832735-how-to-setup-a-whats_app-channel) (Oct 20, 2026) |
| **Manual Cloud API** | ❌ | Own Meta app, system user token, webhook. Cloud + self-host. |
| **Twilio** | ❌ | Cloud + self-host; no campaigns/calling/account health. |

- Provider (Meta/Twilio) fees are **separate** from Chatwoot. [same](https://www.chatwoot.com/hc/user-guide/articles/1677832735-how-to-setup-a-whats_app-channel)

### 24h window & templates

- Free-form replies for 24h after customer’s last message; after that only Meta-approved templates; templates also needed to start outbound. [Templates & 24h](https://www.chatwoot.com/hc/user-guide/articles/1754940076-whatsapp-templates) (**updated Oct 22, 2026**)
- Templates created in WhatsApp Manager (or Twilio), synced into Chatwoot. Auth/OTP, list, product/catalog, carousel, etc. not usable in Chatwoot. [same](https://www.chatwoot.com/hc/user-guide/articles/1754940076-whatsapp-templates)

### Meta per-message pricing (Philippines)

- Model (current Meta docs, effective **1 Oct 2026** by Messaging account timezone): charge **per delivered** business→user message by category + recipient country; user→business free. [Meta WhatsApp pricing](https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing)
- Philippines (+63) is in **Rest of Asia Pacific**. [same market list](https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing)
- Commonly cited Rest of Asia Pacific **list rates (USD, Oct 2026)** from Meta-aligned rate-card republishers: Marketing **$0.0842**, Utility **$0.0113**, Authentication **$0.0113**, Service (after free tier) **$0.0113**. Primary CSV rate cards linked from Meta page; secondary corroboration: [Telerivet PH](https://www.telerivet.com/product/whatsapp/country/ph), [Broadchat Rest of APAC](https://broadchat.in/whatsapp-api-pricing/rest-of-asia-pacific). Exact cell values: confirm Meta’s current USD CSV before budgeting.
- **1,000 free service messages / phone number / month** (no rollover), then service charged at utility-like rates (as of Oct 1, 2026). [Meta pricing](https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing)
- Utility/auth have volume tiers; marketing does not use those tiers the same way. [Meta pricing](https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing)

### Coexistence (Business app + Cloud API on same number)

**Meta supports it** via Embedded Signup “onboard WhatsApp Business app users.” [Meta coexistence docs](https://developers.facebook.com/documentation/business-messaging/whatsapp/embedded-signup/onboarding-business-app-users)

**Chatwoot supports it** only via **Quick setup with Meta** (✅ coexistence). Manual and Twilio: ❌. [Chatwoot WhatsApp](https://www.chatwoot.com/hc/user-guide/articles/1677832735-how-to-setup-a-whats_app-channel)

**Other BSPs:** respond.io documents coexistence. [respond.io coexistence](https://respond.io/help/whatsapp/whatsapp-coexistence)

**Meta limitations (post-onboarding):** [Meta feature table](https://developers.facebook.com/documentation/business-messaging/whatsapp/embedded-signup/onboarding-business-app-users)

- Throughput fixed at **20 messages/second**
- 1:1 history: most recent **6 months** can sync; messages mirrored between app and API
- **Groups:** not synced / not supported on Cloud API for coexistence numbers
- **Broadcast lists:** disabled in app (existing read-only); not on API
- **View once, disappearing messages, live location:** disabled for 1:1 / not on API
- Voice/video calls, catalog/orders/status, Channels, many in-app messaging tools: stay app-only / not on API
- Cloud API 24h window / pricing rules apply to API sends; app-sent messages do not create/extend Cloud API windows
- Primary device inactivity ~**14 days** can disconnect (`PRIMARY_INACTIVITY`)
- Media history: media asset IDs only for media within **14 days** of onboarding (per Meta history notes)

---

## 4. Facebook Messenger + Instagram

### Cloud

- Cloud: log in with Facebook, pick Page (Messenger) / IG account — uses Chatwoot’s approved Meta app. Reauthorize button in inbox settings. [FB channel](https://www.chatwoot.com/hc/user-guide/articles/1677778588-how-to-setup-a-facebook-channel) (**updated Apr 28, 2026**)

### Self-host

- Own Facebook/Meta app + env (`FB_APP_ID`, `FB_APP_SECRET`, `FB_VERIFY_TOKEN`). Production needs App Review / advanced access including **`pages_messaging`**, `pages_show_list`, `pages_manage_metadata`, `pages_read_engagement`, `business_management`, Business Asset User Profile Access. [FB self-host setup](https://developers.chatwoot.com/self-hosted/configuration/features/integrations/facebook-channel-setup)
- Instagram via FB Login (legacy path): professional IG + linked FB Page; permissions include **`instagram_basic`**, **`instagram_manage_messages`**, plus page perms. [IG via FB Login](https://developers.chatwoot.com/self-hosted/configuration/features/integrations/instagram-channel-setup)
- Preferred path: **Instagram Business Login**; FB Login path deprecated “from v4.1 onwards.” Cloud IG via FB login guide (**updated Apr 28, 2026**). [IG via FB login user guide](https://www.chatwoot.com/hc/user-guide/articles/1677829420-how-to-setup-an-instagram-channel)
- Instagram Business Login App Review permissions documented as `instagram_business_basic`, `instagram_business_manage_messages`, `human_agent`. [Instagram App Review](https://developers.chatwoot.com/self-hosted/instagram-app-review)

### Windows & HUMAN_AGENT

- Standard 24h messaging window; with **`human_agent`** tag, human agents can reply within **7 days** of last user message. Enabled on Chatwoot Cloud; self-host must pass App Review. [HUMAN_AGENT](https://www.chatwoot.com/hc/user-guide/articles/1745225158-what-is-human-agent-tag-in-instagram-messenger-channel) (**updated Apr 23, 2025**)
- Channel restrictions table: FB/IG cannot create outbound first; promotional outside 24h (7 days if Human Agent). [Supported features](https://developers.chatwoot.com/self-hosted/supported-features)

### Limits / gaps

- Marketing feature page: Instagram **DMs, story replies, mentions**; **“Social comments and community posts are not supported.”** [Marketing solutions](https://www.chatwoot.com/solutions/teams/marketing), [IG feature page](https://www.chatwoot.com/features/instagram-integration)
- IG read receipts: “Not supported” in delivery-status matrix. [Supported features](https://developers.chatwoot.com/self-hosted/supported-features)

---

## 5. Email channel

Self-host configs (five patterns): [Email introduction](https://developers.chatwoot.com/self-hosted/configuration/features/email-channel/introduction)

1. **Google OAuth** — own Google OAuth app; `GOOGLE_OAUTH_CLIENT_ID` / `SECRET`; Gmail scopes. [Google Workspace setup](https://developers.chatwoot.com/self-hosted/configuration/features/email-channel/google-workspace-setup)
2. **Microsoft OAuth** — Entra app; `AZURE_APP_ID` / `SECRET`; IMAP/SMTP Graph perms. [Azure app setup](https://developers.chatwoot.com/self-hosted/configuration/features/email-channel/azure-app-setup)
3. **Standard SMTP + IMAP**
4. **Forwarding** to Chatwoot ingress (needs cloud storage + `MAILER_INBOUND_EMAIL_DOMAIN`). [Forwarding](https://developers.chatwoot.com/self-hosted/configuration/features/email-channel/forwarding-emails-to-chatwoot)
5. **IMAP inbound + Chatwoot mailer outbound**

Product marketing: forwarding (fast) vs IMAP (full sync); Gmail/Outlook/any IMAP. [Email integration](https://www.chatwoot.com/features/email-integration)

**Cloud vs self-host OAuth:** Cloud uses Chatwoot’s provider flows; **self-host must register its own Google/Microsoft OAuth apps** (above). Exact Cloud plan gates for email: **UNVERIFIED** on pricing matrix (not itemized on pricing page).

---

## 6. Website widget on Shopify

- Create **Website** inbox → copy install script from Configuration. Official install paths include WordPress plugin and **GTM custom HTML**; no first-party Shopify App for the widget. Shopify **order sidebar** integration is separate and “does not install a live chat widget.” [Website live chat category](https://app.chatwoot.com/hc/user-guide/en/categories/website-live-chat), [GTM install](https://app.chatwoot.com/hc/user-guide/articles/1677588225-how-to-install-live-chat-using-google-tag-manager), [Shopify integration notes](https://app.chatwoot.com/hc/user-guide/en/categories/apps-and-integrations)
- Shopify embed practice: paste script into **`theme.liquid`** before `</body>` (community/tutorial; not a Chatwoot Shopify doc). [example write-up](https://eke.hashnode.dev/integrating-live-chat-to-your-wordpress-shopify-or-webflow-site-has-never-been-this-easy) — treat Shopify theme steps as **UNVERIFIED** vs official Chatwoot docs.
- **Identity validation:** HMAC-SHA256 of identifier with inbox secret; optional “require for all conversations.” [Identity validation](https://www.chatwoot.com/hc/user-guide/articles/1677587479-how-to-enable-identity-validation-in-chatwoot), [Contact identity](https://app.chatwoot.com/hc/user-guide/articles/1782283175-understanding-contact-identity-and-identity-validation-in-chatwoot)
- **Pre-chat form:** website inbox only; standard + custom attributes. [Pre-chat forms](https://www.chatwoot.com/hc/user-guide/articles/1677688647-how-to-use-pre_chat-forms)
- **Locale:** `window.chatwootSettings.locale` or `$chatwoot.setLocale`; `useBrowserLanguage: true` uses browser locale with fallbacks. [Languages](https://www.chatwoot.com/hc/user-guide/articles/1677695546-languages-supported-in-chatwoot) (**updated Dec 13, 2024**), [Website live chat SDK](https://app.chatwoot.com/hc/user-guide/en/categories/website-live-chat)
- **Mobile:** widget is responsive web; supported browsers listed in website docs. Separate **staff** mobile app (§9). Mobile widget quirks beyond browser support: **UNVERIFIED**.

---

## 7. Agent Bot / webhook API

- AgentBot: connect external bot URL to inbox → new conversations start **`pending`**; Chatwoot posts webhook events; bot replies via Create Message API; set status **`open`** to hand off to humans; agents can set status back to **`pending`** to return to bot. [Agent bots](https://www.chatwoot.com/hc/user-guide/articles/1677497472-how-to-use-agent-bots)
- **Captain** = built-in AI (credits); **AgentBot** = BYO webhook bot. Both can first-reply then hand off (different mechanisms).
- **Dialogflow:** native hook; custom payload `{"action":"handoff"}`; same pending/open pattern. [Dialogflow](https://app.chatwoot.com/hc/user-guide/articles/1677743452-how-to-integrate-your-dialogflow-chatbot-with-chatwoot)
- **Rasa:** official demo repo via Agent Bot REST channel (not a first-class Settings → Applications tile like Dialogflow). [rasa-agent-bot-demo](https://github.com/chatwoot/rasa-agent-bot-demo)
- **Rate limits (self-host defaults):** 3000 req/IP/min; widget limits if `ENABLE_RACK_ATTACK_WIDGET_API` (e.g. 6 conversation creates / 12h). [Rate limiting](https://developers.chatwoot.com/self-hosted/monitoring/rate-limiting)
- Cloud-specific API rate limits beyond rack_attack defaults: **UNVERIFIED**.

---

## 8. Reports API

- `GET /api/v2/accounts/{account_id}/reports` — metrics enum: `conversations_count`, `incoming_messages_count`, `outgoing_messages_count`, `avg_first_response_time`, `avg_resolution_time`, `resolutions_count`. Types: `account` | `agent` | `inbox` | `label` | `team`. Query: `id`, `since`, `until`. [Get Account reports](https://developers.chatwoot.com/api-reference/reports/get-account-reports)
- Also: reports summary endpoint (linked from API index). [llms-full / API](https://developers.chatwoot.com/llms-full.txt)
- Auth: user API token / Bearer (Bearer preferred from v4.19.0+). [same OpenAPI](https://developers.chatwoot.com/api-reference/reports/get-account-reports)
- Known hard quota/pagination limits for reports: **UNVERIFIED** (not documented on the endpoint page beyond 403/404).

---

## 9. Staff mobile app

- Official **iOS + Android** apps; works with **self-hosted** URL; push supported. [Mobile apps marketing](https://www.chatwoot.com/mobile-apps), [mobile-app repo](https://github.com/chatwoot/chatwoot-mobile-app) (Chatwoot ≥3.13.0; iOS 13.4+; Android 6.0+)
- Push paths: [Push handbook](https://www.chatwoot.com/hc/handbook/articles/1687935909-push-notification), [Custom mobile build](https://developers.chatwoot.com/self-hosted/custom-mobile-app)
  - No Firebase credentials + `ENABLE_PUSH_RELAY_SERVER` true → **Chatwoot relay** → official apps
  - Firebase Project ID + credentials set → **direct FCM** (custom-branded apps)
  - Neither + relay false → **no push**
  - Must use official apps on both platforms **or** custom builds on both — no mix

---

## 10. Multilingual

- Dashboard/widget locales: 30+ listed; **Tagalog (`tl`) not in shipped supported list** (Arabic, ID, TH, VI, ZH, etc. are). Crowdin Tagalog project was enabled for translation (2024) but not listed as natively supported in Dec 2024 guide. [Languages](https://www.chatwoot.com/hc/user-guide/articles/1677695546-languages-supported-in-chatwoot), [GH #9442](https://github.com/chatwoot/chatwoot/issues/9442)
- Site language is account-wide admin setting; older languages doc says no per-agent dashboard language. [Languages](https://www.chatwoot.com/hc/user-guide/articles/1677695546-languages-supported-in-chatwoot)
- **Auto-translate:** admin enables in Settings → Conversation Workflows; services **Captain** or **Google Translate**; language detection; two-way translate; agents can have preferred language (auto-translate product page). Captain translations consume credits. [Auto-translate feature](https://www.chatwoot.com/features/auto-translate), [Google Translate how-to](https://app.chatwoot.com/hc/user-guide/articles/1679916448-how-to-translate-your-messages-with-google-translate)

---

## 11. Known gotchas (GitHub / docs)

1. **Instagram token expiry (error 190)** — short-lived tokens expire; need long-lived token / reauth. [#12989](https://github.com/chatwoot/chatwoot/issues/12989) (closed Dec 2025–Jan 2026 discussion)
2. **Instagram reauthorization flow** added (admin notify + Reauthorize UI). [commit / #11221](https://github.com/chatwoot/chatwoot/commit/246deab6842904a2b6841bfb577bc20a11b0f93b); Business Login PR notes **60-day** tokens + refresh. [#11054](https://github.com/chatwoot/chatwoot/pull/11054)
3. **WhatsApp invalid tokens / Account Health → reauthorization**; Embedded/Coexistence get “Reconfigure inbox”; manual Cloud API needs token update. [#15101](https://github.com/chatwoot/chatwoot/pull/15101)
4. **WhatsApp template sync** can need a separate **Business Management token** (60-day or never); expiry breaks sync while messaging may still work. [Templates doc](https://www.chatwoot.com/hc/user-guide/articles/1754940076-whatsapp-templates) (Oct 22, 2026)
5. **Facebook disconnect / reauthorize** historically noisy (mark reauth on broad errors). [#3133](https://github.com/chatwoot/chatwoot/issues/3133); ongoing Messenger OAuth scope hygiene PRs [#14695](https://github.com/chatwoot/chatwoot/pull/14695), [#15077](https://github.com/chatwoot/chatwoot/pull/15077)
6. Meta inbox Settings always expose **Reauthorize** for FB — expect periodic Meta reauth as ops burden. [FB channel](https://www.chatwoot.com/hc/user-guide/articles/1677778588-how-to-setup-a-facebook-channel)

---

## 12. respond.io (brief comparison)

Fetched: [respond.io/pricing](https://respond.io/pricing) (15 Nov 2026). **7-day free trial**, no credit card.

| Plan | Price (yearly billing shown) | Notes from page |
|---|---|---|
| **Starter** | $79/mo ($948/yr) | Team/custom inboxes, mobile app, AI Prompt/Assist, basic reports, 2FA, Growth Widgets |
| **Growth** | $159/mo ($1,908/yr) | + Broadcasts, Workflows, **AI Agents**, Advanced Reports, Zapier/Make, Developer API |
| **Advanced** | $279/mo ($3,348/yr) | + Mask PII, multi-workspace, HTTP in workflows, webhooks, SSO, custom channels |
| **Enterprise** | Custom | Unlimited users, higher workspace/API limits |

- Billing model: **Monthly Active Contacts (MAC)** — contact who messages/calls (non-broadcast) in billing month. [Billing & Usage](https://respond.io/help/organization-settings/billing-usage)
- Pricing UI selector: 1,000 / 2,500 / 5,000 / 10,000 MACs; Growth/Advanced “Starts with 1,000”; Starter shows Unlimited MACs in compare table. [pricing](https://respond.io/pricing)
- Users: Starter 5 (+$12/user); Growth/Advanced 10 (+$20 / +$24); Enterprise unlimited. [pricing compare](https://respond.io/pricing)
- On-demand MAC overage (FAQ): **$12 / 100** Growth, **$15 / 100** Advanced. [pricing FAQ](https://respond.io/pricing)
- AI credits in compare: Starter 5k → Growth starts 10k → Advanced 20k → Enterprise 40k. [pricing](https://respond.io/pricing)
- WhatsApp fees **not** included (Meta separate). [pricing FAQ](https://respond.io/pricing)
- **WhatsApp coexistence: yes** — Business App + API same number; echo messages; open app ≥ every **14 days**; groups/calls/view-once limitations similar to Meta. [respond.io coexistence](https://respond.io/help/whatsapp/whatsapp-coexistence)

**KS-relevant contrast:** Chatwoot bills **per agent** (+ Captain credits); respond.io bills **per MAC** (+ seats). For a small staff shop with many IG/WhatsApp contacts, seat-based vs MAC-based can invert cost rankings — run both calculators with real agent count and monthly unique chatters.

---

## Gaps / UNVERIFIED checklist

- Official Cloud channel matrix by plan (email/FB/IG beyond WhatsApp + live chat)
- Whether public Cloud prices are annual-only or monthly toggle
- Hacker agent seat cap
- Exact Meta USD CSV cells for Rest of Asia Pacific (use Meta-linked CSV; third parties agree on $0.0842 / $0.0113)
- Hetzner one-click / live CX23 availability
- Official Shopify theme.liquid install guide from Chatwoot
- Cloud API rate limits for AgentBot / Reports
- Tagalog dashboard locale GA status after Crowdin enablement

---

## Primary source index

- https://www.chatwoot.com/pricing
- https://www.chatwoot.com/pricing/self-hosted-plans
- https://www.chatwoot.com/hc/user-guide/articles/1765223602-how-ai-credits-work-in-captain
- https://www.chatwoot.com/hc/user-guide/articles/1677832735-how-to-setup-a-whats_app-channel
- https://www.chatwoot.com/hc/user-guide/articles/1754940076-whatsapp-templates
- https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing
- https://developers.facebook.com/documentation/business-messaging/whatsapp/embedded-signup/onboarding-business-app-users
- https://developers.chatwoot.com/self-hosted/deployment/requirements
- https://developers.chatwoot.com/api-reference/reports/get-account-reports
- https://developers.chatwoot.com/self-hosted/monitoring/rate-limiting
- https://www.chatwoot.com/hc/handbook/articles/1687935909-push-notification
- https://respond.io/pricing
- https://respond.io/help/whatsapp/whatsapp-coexistence
- https://www.digitalocean.com/pricing/droplets
