# Chatwoot test report — Kudo Surf 60-day pilot

**Date:** 15 Nov 2026  
**Subject:** KS Boardriders / Kudo Surf (Siargao, PH) — unified inbox + AI first-reply + staff handoff + owner dashboard  
**Staff assumption:** 3–5 agents  
**Live stack tested:** Chatwoot self-hosted **v4.19.1** (CE image with enterprise flags present)  
**Docs research:** public pricing/docs only (same day). No production Meta/Shopify/email connected.

---

## 1. Verdict

Chatwoot fits the pilot: website widget, Agent Bot webhook (first reply then handoff), labels/custom attributes, and v2 reports APIs all work on v4.19.1.
Bot reply ~1.7s and human handoff ~1.3s on this box; container RAM ~1.15 GiB (fine for a 4 GB VPS).
WhatsApp, Messenger, Instagram, and real email were **not** live-tested; requirements come from docs only.
Hacker ($0) is live chat only and cannot do WhatsApp. Paid Cloud or self-host CE is required for the channel mix.
Cloud Startups/Business uses Chatwoot’s approved Meta app (no App Review) and supports WhatsApp coexistence via Quick setup / Embedded Signup.
Self-host CE is free software but needs own Meta app + App Review, business verification, Google OAuth for Gmail, public HTTPS, and ongoing ops.
For a 60-day pilot with James’s existing WhatsApp Business app number and FB/IG page, Cloud is the lower-risk path.
Our own Agent Bot covers AI; Captain credits are optional.

---

## 2. Go / No-go for the pilot

**Call: GO on Chatwoot Cloud (Startups, or Business if teams/automation matter), not self-host, for the 60-day pilot.**

**Why Cloud for 60 days**
- Facebook, Instagram, and WhatsApp Quick setup ride Chatwoot’s already-approved Meta app. No Meta App Review wait.
- WhatsApp coexistence (keep Business app on the same number) is documented only on Quick setup / Embedded Signup, which Cloud exposes without building a Meta app.
- No VPS, SSL, backups, Meta developer console, or Google OAuth app for Gmail during the pilot window.
- 15-day free trial exists; WhatsApp on trial needs “Request access.” Captain is not on the free trial (irrelevant if we use our webhook bot).

**When self-host would win later**
- After the pilot, if agent seat cost dominates and someone owns Linux ops: CE is $0 license, ~$24/mo DO 4 GB, plus S3/backups/domain.
- Self-host still means: own Meta app + App Review (`pages_messaging`, IG business message perms, `human_agent`, WhatsApp Embedded Signup config), Meta business verification, own Google OAuth for Gmail, public HTTPS for webhooks and mobile push.

**Conditions for GO**
1. James (or Meta Business admin) grants Page + IG + WhatsApp Business Account access for Chatwoot Cloud Embedded Signup.
2. WhatsApp Business app stays on the latest version; phone stays active (Meta ~14-day primary device rule).
3. Plan is Startups ($19/agent) or Business ($39/agent), **not** Hacker.
4. Shopify theme access to paste the widget snippet.
5. We wire Agent Bot + labels (`lead-*`, `source-*`) + dashboard pulls via API; treat Captain as optional.

**No-go if:** Meta access cannot be granted in week 1, or they refuse any paid Chatwoot plan and will not staff Meta App Review for self-host.

---

## 3. Tested live vs documented only

| Item | Live / documented | Result | Evidence |
|---|---|---|---|
| Docker + compose stack | Live | Works; apt/get.docker.com failed (Debian mirror 500); static Docker 29.9.3 + Compose v5.7.1 | live-log [1] |
| Chatwoot boot v4.19.1 | Live | HTTP ready; account “KS Test”; ~1.15 GiB containers | live-log SUMMARY, [2][9] |
| Website inbox + widget SDK | Live | Inbox + `:8099` test page + `/api/v1/widget/*` visitor path | live-log [4][5] |
| Public client API | Live | Works **only** for `Channel::Api` identifier; website_token → 404 | live-log [5] |
| API inbox webhooks | Live | `message_created` / `conversation_*` delivered to bot listener | live-log [6] |
| Agent Bot create | Live | Bot created; outgoing_url set | live-log [6] |
| `set_agent_bot` API | Live | HTTP 200 but **not persisted**; fixed via `AgentBotInbox` in rails | live-log [6] |
| SafeFetch / private bot URL | Live | SSRF blocked `host.docker.internal` until `SAFE_FETCH_ALLOW_PRIVATE_NETWORK=true` | live-log [6] |
| Bot reply latency | Live | ~1673 ms | live-log [6] |
| Handoff (“I want a human”) | Live | Status → open; ~1296 ms | live-log [6] |
| Labels + custom attrs | Live | lead/source labels; `lead_source`, `language` applied | live-log [7] |
| Reports summary + time series | Live | `/reports/summary`, `reports?metric=...&type=account` OK | live-log [8] |
| `reports?type=label\|agent\|inbox` | Live | 404; use `summary_reports/{label,inbox,agent}` or `reports/labels\|inboxes\|agents` | live-log [8][9] |
| `reports/bot_summary` | Live | 500 Internal Server Error | live-log [9] |
| `reports/bot_metrics` | Live | OK (incl. handoff_rate) | live-log [9] |
| Email inbox record | Live | Created; no send/receive without SMTP/IMAP | live-log [4], SUMMARY |
| Multilingual message store | Live | Spanish + Tagalog/Bisaya stored; contact `language` set | live-log [9] |
| Captain prefs API | Live | Present (`enterprise=true`); features off without LLM keys; not E2E | live-log [9] |
| Mobile app | Documented only | Needs public HTTPS; not verifiable on localhost | live-log SUMMARY; [mobile apps](https://www.chatwoot.com/mobile-apps) |
| WhatsApp / FB / IG connect | Documented only | Cloud Quick setup vs self-host Meta app + review | [WA](https://www.chatwoot.com/hc/user-guide/articles/1677832735-how-to-setup-a-whats_app-channel), [FB](https://www.chatwoot.com/hc/user-guide/articles/1677778588-how-to-setup-a-facebook-channel), [IG](https://www.chatwoot.com/hc/user-guide/articles/1677829420-how-to-setup-an-instagram-channel) |
| Cloud pricing / Captain credits | Documented only | Hacker $0; Startups $19; Business $39; Enterprise $99 /agent/mo | [pricing](https://www.chatwoot.com/pricing) |
| Meta WA PH rates | Documented only | Rest of APAC; 1,000 free service msgs/number/mo | [Meta pricing](https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing) |
| respond.io comparison | Documented only | MAC + seat pricing; coexistence yes | [respond.io pricing](https://respond.io/pricing) |

---

## 4. Channels

### Email
- **Cloud:** forwarding or provider OAuth via Chatwoot flows. Exact plan gates for email: **UNVERIFIED** on pricing matrix.
- **Self-host:** Google OAuth (own app), Microsoft OAuth, SMTP+IMAP, or forwarding to ingress (`MAILER_INBOUND_EMAIL_DOMAIN`). [Email intro](https://developers.chatwoot.com/self-hosted/configuration/features/email-channel/introduction)
- Live: inbox record only; no real mail tested.

### Website widget (Shopify kudosurf.com)
- Create Website inbox → copy install script. No first-party Shopify App for the widget; Shopify order sidebar does not install live chat.
- Practical install: paste snippet in `theme.liquid` before `</body>` (community practice; **UNVERIFIED** as official Chatwoot Shopify doc). GTM custom HTML also documented.
- Optional: pre-chat form, HMAC identity validation, `window.chatwootSettings.locale` / `useBrowserLanguage`.
- Live: widget path exercised on localhost.

### WhatsApp (incl. coexistence)
- **Cloud Startups+:** Quick setup with Meta (Embedded Signup) → coexistence ✅. Trial needs Request access. Hacker: no WhatsApp.
- **Manual Cloud API / Twilio:** coexistence ❌.
- **Self-host Quick setup:** needs own Meta app WhatsApp App ID / Configuration ID / App Secret in Super Admin.
- **24h window:** free-form reply for 24h after customer’s last message; after that Meta-approved templates only; templates also for outbound first contact. Sync from WhatsApp Manager into Chatwoot. Auth/OTP, list, product/catalog, carousel templates not usable in Chatwoot.
- **Meta fees (PH = Rest of Asia Pacific):** user→business free; business→user charged by category. Commonly cited list rates (Oct 2026, confirm Meta CSV): Marketing ~$0.0842, Utility/Auth/Service (after free tier) ~$0.0113. **1,000 free service messages / phone number / month** (no rollover). Exact CSV cells: mark budgeting as **UNVERIFIED** until Meta CSV checked.
- **Coexistence limits (Meta):** 20 msg/s; ~6 months 1:1 history sync; no groups on API; broadcast lists disabled; view-once / disappearing / live location limited; app-sent messages do not extend Cloud API 24h window; keep primary phone active (~14 days) or risk `PRIMARY_INACTIVITY`.

### Facebook Messenger
- **Cloud:** Facebook login → pick Page (Chatwoot’s Meta app). Reauthorize in inbox settings.
- **Self-host:** own Meta app + App Review (`pages_messaging`, page list/metadata/engagement, `business_management`, etc.).
- **Window:** 24h standard; with `human_agent`, humans can reply within **7 days** of last user message (Cloud enabled; self-host needs App Review for the tag). No agent-initiated first outbound promo outside window rules.

### Instagram
- Professional IG linked to FB Page. Cloud: connect via Chatwoot flow. Self-host: Instagram Business Login preferred (FB Login path deprecated from v4.1); App Review for `instagram_business_basic`, `instagram_business_manage_messages`, `human_agent`.
- Same 24h / HUMAN_AGENT 7d pattern as Messenger.
- **DMs, story replies, mentions:** supported per marketing docs. **Social comments / community posts: not supported.** IG read receipts: not supported in delivery matrix.

---

## 5. Setup steps James must do (access list)

### Cloud path (recommended)
1. **Meta Business Suite admin:** confirm James (or his agency) is admin on the FB Page (~67K), the Instagram professional account, and the WhatsApp Business Account (WABA) for the shop number.
2. **Link IG ↔ Page** if not already (professional/business IG required).
3. **WhatsApp Business app:** same number they use today; update to latest app; keep that phone online/active at least every ~14 days after coexistence onboarding.
4. **Grant Chatwoot Cloud** access during Embedded Signup / Facebook login when creating Messenger, Instagram, and WhatsApp inboxes (James clicks through; no partner “developer app” if staying on Cloud’s Meta app).
5. **Shopify:** theme edit access (or Staff collaborator) so we can paste the Chatwoot widget snippet into `theme.liquid` (or via GTM if they prefer).
6. **Email:** either approve forwarding from the shop inbox to Chatwoot’s forwarding address, or complete Google Workspace / Gmail OAuth consent when connecting the email channel in Cloud.
7. **Staff seats:** list of 3–5 agent emails for invites; decide Startups vs Business.
8. **Mobile:** each agent installs Chatwoot iOS/Android and logs into the Cloud account.
9. **Us (builders):** API access token + Agent Bot registration pointing at our bot webhook; labels/custom attributes for dashboard.

### Self-host extra (only if rejecting Cloud)
10. Public HTTPS hostname + DNS + TLS cert.
11. Meta developer: create app, complete **business verification**, submit **App Review** for Messenger/IG/`human_agent`/WhatsApp Embedded Signup; set `FB_APP_ID` / `FB_APP_SECRET` / WhatsApp config IDs in Super Admin.
12. Register **own Google OAuth** app for Gmail (`GOOGLE_OAUTH_CLIENT_ID` / `SECRET`) if using Google mail.
13. VPS (≥4 GB RAM), object storage (S3/Spaces), backups, SMTP for system mail.
14. Mobile push: enable Chatwoot push relay (`ENABLE_PUSH_RELAY_SERVER`) for official apps, or ship custom FCM builds (do not mix).
15. Ops owner for upgrades, token reauth, and disk/DB health.

---

## 6. Monthly cost

Captain: optional for KS (we use our own Agent Bot). Included credits below are account-shared if you turn Captain on.

| Line item | Cloud 3 agents | Cloud 5 agents | Self-host CE 3 agents | Self-host CE 5 agents |
|---|---|---|---|---|
| Chatwoot seats | Startups $57 or Business $117 | Startups $95 or Business $195 | $0 CE license | $0 CE license |
| Optional Premium Support (self-host, Captain etc.) | n/a | n/a | +$57 if bought | +$95 if bought |
| Captain included credits | 300 (S) / 500 (B) | same (per account) | none on free CE; needs Premium + own OpenAI key | same |
| Captain overage | $20 / 1k credits | same | own LLM bill | same |
| VPS (DO 4 GB) | $0 | $0 | ~$24 | ~$24 |
| Backups + S3/Spaces + domain | $0 (Cloud) | $0 | ~$5–15 **UNVERIFIED** | ~$5–15 **UNVERIFIED** |
| Meta WhatsApp (PH) | 1k free service msgs/number/mo; then ~$0.0113/service; marketing ~$0.0842 (**confirm Meta CSV**) | same | same Meta fees | same |
| Our ops time | Low (inbox connect + bot) | Low | Higher (server, Meta app, OAuth, upgrades) | Higher |
| Hacker $0 | Live chat only — **cannot** do WhatsApp | same | n/a | n/a |

**Ballpark software+hosting (ex-Meta message fees, ex-our labor):** Cloud Startups ~$57–$95/mo; Cloud Business ~$117–$195/mo; self-host CE ~$30–$40 infra if ops is free. respond.io Starter alone is $79/mo (yearly display) with different MAC math (see §9).

**UNVERIFIED:** whether Cloud list prices are monthly vs annual-only; Hacker seat cap; exact Meta CSV cells; DO Spaces/backup add-ons.

---

## 7. Shopify widget fit, staff mobile app, multilingual

### Shopify widget
Fits as a script embed, not an App Store install. Paste into theme (or GTM). Live test confirmed widget API + SDK JS load. Pre-chat form and HMAC identity available if checkout identity matters later.

### Staff mobile app
Official iOS/Android. Cloud: works out of the box. Self-host: enter installation URL; must be public HTTPS. Push via Chatwoot relay if no Firebase creds and `ENABLE_PUSH_RELAY_SERVER` is true; or direct FCM for custom builds. Not live-verified on this localhost stack.

### Multilingual
- Dashboard locales: 30+; **Tagalog (`tl`) is not a shipped dashboard locale** (Crowdin project existed; still not in Dec 2024 supported list).
- Widget: set `locale` or `useBrowserLanguage: true`.
- Auto-translate: Settings → Conversation Workflows; **Google Translate** or **Captain** (Captain burns credits). Language detection + two-way translate.
- Live: Spanish and Tagalog/Bisaya message bodies stored without error; contact `language` attribute set.

---

## 8. Limits and gotchas

- **`set_agent_bot` API** may return 200 without creating `AgentBotInbox` (seen on 4.19.1); verify assignment in DB/UI.
- **SafeFetch SSRF:** private/bot hostnames need `SAFE_FETCH_ALLOW_PRIVATE_NETWORK=true` (or a public HTTPS bot URL in production).
- **Reports:** prefer `summary_reports/label|inbox|agent`; `reports?type=label` 404’d; `bot_summary` 500’d; `bot_metrics` worked.
- **Public client API** is for API-channel inboxes only; website uses widget API + `website_token`.
- **Meta reauth / tokens:** expect periodic Reauthorize on FB/IG/WA. IG short-lived token issues [#12989](https://github.com/chatwoot/chatwoot/issues/12989); reauth UI [#11221](https://github.com/chatwoot/chatwoot/commit/246deab6842904a2b6841bfb577bc20a11b0f93b) / Business Login ~60-day tokens [#11054](https://github.com/chatwoot/chatwoot/pull/11054); WA invalid token / Account Health reauth [#15101](https://github.com/chatwoot/chatwoot/pull/15101); template sync may need separate Business Management token ([templates doc](https://www.chatwoot.com/hc/user-guide/articles/1754940076-whatsapp-templates)); historic FB disconnect noise [#3133](https://github.com/chatwoot/chatwoot/issues/3133).
- **Instagram comments** not supported (DMs/story replies/mentions only).
- **WhatsApp coexistence:** no API groups; broadcast lists disabled; 14-day phone activity; app messages ≠ Cloud API session window; 20 msg/s cap.
- **Hacker plan:** no WhatsApp.
- **Captain** not on free trial; our webhook bot does not need it.

---

## 9. Chatwoot vs respond.io

Pricing pages: [Chatwoot](https://www.chatwoot.com/pricing) · [respond.io](https://respond.io/pricing)

| | Chatwoot Cloud | respond.io |
|---|---|---|
| Pricing model | Per agent (+ optional Captain credits) | Per Monthly Active Contact (MAC) + seats |
| Price for this shop (3–5 agents, modest MAC) | Startups ~$57–$95 or Business ~$117–$195 /mo | Starter $79/mo (5 users) or Growth $159/mo (AI Agents); MAC overage possible |
| WA coexistence | Yes (Quick setup / Embedded Signup) | Yes ([docs](https://respond.io/help/whatsapp/whatsapp-coexistence)) |
| AI agent | Agent Bot (BYO) + optional Captain | Built-in AI Agents on Growth+ |
| API / webhooks | Strong (Agent Bot, reports, labels) | Developer API; webhooks on Advanced |
| Self-host | Yes (CE MIT) | No |

**Conclusion:** For KS with our own bot and a small agent count, Chatwoot Cloud is cheaper and more controllable than respond.io Growth; respond.io wins only if they want a turnkey MAC-priced suite and will not run a webhook bot.

---

## 10. Test stack

| | |
|---|---|
| Where | This research box; compose project **`chatwoot-test`** under `/workspace/kudosurf/research/chatwoot/stack/` |
| UI | `http://127.0.0.1:3000` (bound localhost only) |
| Side services | Widget test `:8099` (pid from log); bot listener `:8098` |
| Version | chatwoot/chatwoot:latest → **4.19.1** |
| Secrets | `/workspace/kudosurf/research/chatwoot/stack/.env` (chmod 600). **Not printed in this report.** |
| Logs | `/workspace/kudosurf/research/chatwoot/live-log.md`; bot events `chatwoot/bot/events.jsonl`; dockerd `/tmp/dockerd.log` if used |

**Stop commands** (from live-log summary):

```bash
kill 2072866 2080002
cd /workspace/kudosurf/research/chatwoot/stack && sudo docker compose -p chatwoot-test down
sudo kill 2035888
```

(PIDs were current at summary write time; re-check with `ps` / `docker compose ps` if the box has been reused.)

---

## 11. Sources

- https://www.chatwoot.com/pricing
- https://www.chatwoot.com/pricing/self-hosted-plans
- https://www.chatwoot.com/hc/user-guide/articles/1677832735-how-to-setup-a-whats_app-channel
- https://www.chatwoot.com/hc/user-guide/articles/1754940076-whatsapp-templates
- https://www.chatwoot.com/hc/user-guide/articles/1677778588-how-to-setup-a-facebook-channel
- https://www.chatwoot.com/hc/user-guide/articles/1677829420-how-to-setup-an-instagram-channel
- https://www.chatwoot.com/hc/user-guide/articles/1745225158-what-is-human-agent-tag-in-instagram-messenger-channel
- https://www.chatwoot.com/hc/user-guide/articles/1677497472-how-to-use-agent-bots
- https://www.chatwoot.com/hc/user-guide/articles/1765223602-how-ai-credits-work-in-captain
- https://www.chatwoot.com/hc/user-guide/articles/1677695546-languages-supported-in-chatwoot
- https://www.chatwoot.com/features/auto-translate
- https://www.chatwoot.com/mobile-apps
- https://www.chatwoot.com/hc/handbook/articles/1687935909-push-notification
- https://www.chatwoot.com/features/instagram-integration
- https://developers.chatwoot.com/self-hosted/deployment/requirements
- https://developers.chatwoot.com/self-hosted/deployment/docker
- https://developers.chatwoot.com/self-hosted/configuration/features/email-channel/introduction
- https://developers.chatwoot.com/self-hosted/configuration/features/integrations/facebook-channel-setup
- https://developers.chatwoot.com/self-hosted/instagram-app-review
- https://developers.chatwoot.com/api-reference/reports/get-account-reports
- https://developers.chatwoot.com/self-hosted/supported-features
- https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing
- https://developers.facebook.com/documentation/business-messaging/whatsapp/embedded-signup/onboarding-business-app-users
- https://www.digitalocean.com/pricing/droplets
- https://respond.io/pricing
- https://respond.io/help/whatsapp/whatsapp-coexistence
- https://github.com/chatwoot/chatwoot/issues/12989
- https://github.com/chatwoot/chatwoot/pull/11054
- https://github.com/chatwoot/chatwoot/pull/15101
- https://github.com/chatwoot/chatwoot/issues/3133
- Live evidence: `/workspace/kudosurf/research/chatwoot/live-log.md`
- Docs research: `/workspace/kudosurf/research/chatwoot/docs-findings.md`
