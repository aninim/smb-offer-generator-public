# Chatwoot Cloud cost validation (live sources)

**Validated:** 2026-11-15 (UTC)  
**Scenario:** one shared agent login (1 seat)  
**Primary source:** https://www.chatwoot.com/pricing  

Figures below are taken only from live fetches (curl / page HTML / pricing JS / Meta rate-card workbook linked from Meta docs). Anything not confirmed on those pages is marked **UNVERIFIED**.

---

## 1. Price per agent per month (1 seat)

| Plan | Exact price / agent / month | Billing period shown | Separate monthly vs annual price? | Cost for 1 shared agent login |
|------|-----------------------------|----------------------|-----------------------------------|--------------------------------|
| **Hacker** | **$0** | `/agent/month` | **UNVERIFIED** — no annual toggle or alternate annual price on pricing page | **$0** |
| **Startups** | **$19** | `/agent/month` | **UNVERIFIED** — same; only `/agent/month` published | **$19** |
| **Business** | **$39** | `/agent/month` | **UNVERIFIED** | **$39** |
| **Enterprise** | **$99** | `/agent/month` | **UNVERIFIED** | **$99** |

**Sources**

- Plan cards + schema.org offers (`Hacker` 0, `Startups` 19, `Business` 39, `Enterprise` 99 USD, unit “per agent, per month”): https://www.chatwoot.com/pricing  
- Same values in pricing page JS plan definitions (`priceMonthly: 0 | 19 | 39 | 99`): bundled from https://www.chatwoot.com/pricing (`/_nuxt/BEdAtm_c.js`)

**Notes on billing period**

- Live pricing UI labels every cloud plan as **`/agent/month`**. No monthly/annual switch, no “billed annually” price, and no annual total were present on the pricing page when fetched.  
- An old promo block exists in JS (`offerPrice` 15 / 29 / 75 for Startups / Business / Enterprise) with window **23 Jun 2023 – 5 Jul 2023** — **expired**, not current pricing.  
- Self-hosted Enterprise copy mentions “annual contracts” only for dedicated account manager / video-voice eligibility — **not** a Cloud monthly vs annual price list.

---

## 2. Minimum seat count

| Plan | Seat rule verified | Implication for 1 shared login |
|------|--------------------|--------------------------------|
| **Hacker** | **Maximum** “Up to 2 agents” | 1 agent allowed; capped at 2 |
| **Startups / Business / Enterprise** | **No minimum seat count stated** on pricing page | 1 seat appears allowed; **UNVERIFIED** if checkout enforces a higher minimum |

**Source:** https://www.chatwoot.com/pricing (Hacker description “Up to 2 agents”; paid plans have empty description / no min-seat line in plan JS).

---

## 3. WhatsApp / Facebook / Instagram channels

| Plan | WhatsApp | Facebook | Instagram | Summary |
|------|----------|----------|-----------|---------|
| **Hacker** | No | No | No | Channels = **Live chat** only |
| **Startups** | Yes | Yes | Yes | Channels = **All** |
| **Business** | Yes | Yes | Yes | Channels = **All** |
| **Enterprise** | Yes | Yes | Yes | Channels = **All** |

Feature matrix (pricing JS): Website Live Chat on all plans; Email / Facebook / Instagram / WhatsApp / TikTok / SMS / Telegram / LINE / API Channel are **excluded on Hacker** (`tiers: e(["Hacker"])`). Hover “All” on paid plans lists WhatsApp, Messenger, Instagram among channel icons.

**Sources:** https://www.chatwoot.com/pricing ; feature matrix in `/_nuxt/BEdAtm_c.js` from that page.

**Meta fees:** Chatwoot plan price does **not** include Meta WhatsApp per-message charges (see §7).

---

## 4. Agent bots / webhooks / API

| Capability | Hacker | Startups / Business / Enterprise | Source |
|------------|--------|----------------------------------|--------|
| **API access** | **Not available** on Free/Hacker (Cloud) | **Available** on paid Cloud plans | Blog 2026-07-16 |
| **Webhooks** | **Not available** on Free/Hacker (Cloud) | **Available** on paid Cloud plans | Same |
| **Agent bots** | **Not plan-row on pricing table**; product pages describe Agent Bot API via webhooks/REST. Given API/webhook restriction, Cloud agent bots effectively need a **paid** plan. Dialogflow row in compare matrix is marked included for **all** tiers including Hacker — treat Dialogflow-vs-custom-bot nuance as partially conflicting; custom Agent Bot API follows API/webhook rule. | Marketed for Cloud + self-hosted | https://www.chatwoot.com/features/chatbots , https://www.chatwoot.com/features/integrations , blog below |

**Source (API/webhooks gating):** https://www.chatwoot.com/blog/updating-api-and-webhook-access-on-chatwoot-cloud  
(Published Jul 16, 2026: Cloud API + webhooks restricted to **paid** plans; Hacker/Free no longer gets them for new users; existing Hacker users had a two-week transition.)

**UNVERIFIED:** Exact Agent Bot / Dialogflow entitlement called out row-by-row on the current pricing compare table (Agent Bots / Webhooks are **not** named rows there).

---

## 5. Mobile app

- Product page: iOS App Store + Google Play; marketed for Cloud and self-hosted.  
  **Source:** https://www.chatwoot.com/mobile-apps  
- **Not listed** as a plan-differentiated feature on https://www.chatwoot.com/pricing compare matrix.  
- **UNVERIFIED:** whether Hacker (free) Cloud accounts can use the mobile app, or if any paid-plan gate exists beyond the marketing page.

---

## 6. Message / conversation caps & fair use

### Hard / stated conversation caps (pricing)

| Plan | Conversations | Source |
|------|---------------|--------|
| **Hacker** | **500 / month** | https://www.chatwoot.com/pricing |
| **Startups / Business / Enterprise** | **Unlimited \*** subject to fair use | https://www.chatwoot.com/pricing → https://www.chatwoot.com/fair-use-policy |

### Fair use guidelines (not hard limits)

**Source:** https://www.chatwoot.com/fair-use-policy (last updated **6 Oct 2026**)

| Plan | Messages (fair use) | Contacts (fair use) | Inboxes |
|------|---------------------|---------------------|---------|
| Hacker | Up to **500 conversations per account** | Up to **1,000** contacts / account | Fixed **20** / account |
| Startups | ~**10,000 messages / agent / month** | **10,000** contacts / agent | Default 20 + **5** / agent |
| Business | ~**20,000 messages / agent / month** | **25,000** contacts / agent | Default 20 + **8** / agent |
| Enterprise | ~**50,000 messages / agent / month** | **50,000** contacts / agent | Default 20 + **10** / agent |

Data retention on pricing + fair use: Hacker 30 days; Startups 1 year; Business 2 years; Enterprise 3 years (or contract).

---

## 7. Captain AI credits / pricing

| Plan | Included Captain credits / month | Captain included? |
|------|----------------------------------|-------------------|
| Hacker | — | **No** |
| Startups | **300** | Yes |
| Business | **500** | Yes |
| Enterprise | **800** | Yes |

- **Additional credits:** **$20 per 1,000 credits**  
- Bought credits: expire after **6 months**; non-refundable; need active subscription; monthly included credits do not roll over.

**Sources**

- https://www.chatwoot.com/pricing (FAQ: “How does Captain AI pricing work?”)  
- https://www.chatwoot.com/hc/user-guide/articles/1765223602-how-ai-credits-work-in-captain (updated Oct 28, 2026)

---

## 8. WhatsApp Meta per-message rates — Philippines (Rest of Asia Pacific)

**Official docs:** https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing  
**Effective:** October 1, 2026 (Messaging account timezone)  
**Market mapping:** Philippines (**PH**, calling code **+63**) → **Rest of Asia Pacific** (same docs page, country calling codes section).  
**USD list rates workbook** (linked from that docs page as “USD list rates”): Meta CDN rate card fetched 2026-11-15.

### List rates — Rest of Asia Pacific (USD, per delivered message)

| Category | Rate (USD) |
|----------|------------|
| Marketing | **0.0842** |
| Utility | **0.0113** |
| Authentication | **0.0113** |
| Authentication-International | **n/a** |
| Service | **0.0113** |
| Meta Business Agent | **$2.00 USD / 1 M tokens** |

### Service free tier (platform-wide, not PH-specific)

- First **1,000 service messages / month / business phone number** free; charged from the 1,001st.  
**Source:** same Meta pricing docs page.

### Utility / authentication volume tiers — Rest of Asia Pacific (USD)

From Meta “USD volume tiers” workbook linked on the same docs page:

**Utility**

| Messages / month | Rate |
|------------------|------|
| 1 – 150,000 | 0.0113 (list) |
| 150,001 – 1,000,000 | 0.0107 |
| 1,000,001 – 4,000,000 | 0.0102 |
| 4,000,001 – 25,000,000 | 0.0096 |
| 25,000,001 – 50,000,000 | 0.0090 |
| 50,000,001+ | 0.0085 |

**Authentication**

| Messages / month | Rate |
|------------------|------|
| 1 – 100,000 | 0.0113 (list) |
| 100,001 – 300,000 | 0.0107 |
| 300,001 – 1,000,000 | 0.0102 |
| 1,000,001 – 10,000,000 | 0.0096 |
| 10,000,001 – 20,000,000 | 0.0090 |
| 20,000,001+ | 0.0085 |

These Meta charges are **in addition to** Chatwoot seat fees when using WhatsApp via Meta’s Business Platform.

---

## 9. One-seat cost snapshot (Chatwoot only)

Assuming **1 agent seat**, published `/agent/month` list price, **no** active promo:

| Plan | Chatwoot / month | WhatsApp/FB/IG | API / webhooks (Cloud) | Captain included credits |
|------|------------------|----------------|------------------------|---------------------------|
| Hacker | $0 | No | No (paid only) | None |
| Startups | **$19** | Yes | Yes | 300 |
| Business | **$39** | Yes | Yes | 500 |
| Enterprise | **$99** | Yes | Yes | 800 |

Plus Meta WhatsApp delivery rates in §8 if messaging PH (+63) users.

---

## 10. Could not verify

1. **Distinct annual vs monthly Cloud seat prices** (only `/agent/month` published).  
2. **Minimum paid seat count** at checkout (none stated on pricing).  
3. **Mobile app** entitlement by Cloud plan.  
4. Whether **Dialogflow** remains usable on Hacker after API/webhook restriction (matrix still shows it for Hacker; blog restricts API/webhooks).  
5. Chatwoot **pass-through / markup** on Meta WhatsApp (none stated; Meta rates are Meta’s own).  
6. Firecrawl MCP was **unauthenticated** in this environment; validation used curl + direct page/JS/docs fetches instead.
