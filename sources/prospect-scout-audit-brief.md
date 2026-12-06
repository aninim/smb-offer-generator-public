# Prospect scout and footprint audit — working notes

**Source:** Oren's "Claude Code brief 2: automated footprint audit + prospect scout"  
**Written for:** a proposed repo, smb-pitch-kit. The ideas were folded into this skill (aninim/smb-offer-generator) instead. aninim/smb-pitch-kit does not exist and was not created.

## Scout: who gets a full audit

- One area and one business type per pass.
- About 30 businesses per pass, no more.
- Skip Airbnb-only listings (guests can only message inside Airbnb).
- Light audit of each, then rank by a gap score from 0 to 100, capped at 100.
- Every point needs evidence: where it was seen, and the date.

| Gap | Points |
|---|---|
| Reviews complain about replies or contact | +25 |
| No one-tap WhatsApp (or equivalent one-tap chat) on key pages | +20 |
| Listed on 2 or more booking or marketplace sites | +15 |
| Slow on mobile: LCP over 4 seconds | +15 |
| Right size for the segment | +15 |
| A working direct booking or checkout path | +10 |

**Right size, generalised.** The brief said 15–60 rooms for hotels and resorts. For shops, activity operators and the like, use the same idea: independently owned, not a chain, big enough to have a real inbox, small enough that the owner still decides.

The score ranks who to audit first. It does not replace qualifying: a lead still needs 3 need signals, 2 can-pay signals and no disqualifier.

## Audit checks

- **Contact paths.** One-tap contact on the key pages: home, contact, booking or checkout, dining or events (or the segment's equivalent). Note visible prices and dead links.
- **Stack.** Booking engine or shop, chat widget, other fingerprints when visible. Record the product name and where it was seen.
- **Mobile speed.** PageSpeed Insights, Lighthouse as fallback. Record score, LCP, CLS, TBT, and a plain verdict ("slow: LCP 5.2s").
- **Google Maps.** Rating, review count, hours. Keyword-scan first, then flag recent reviews that complain about replies or contact. Quotes: at most 25 words, attributed "a Google review, <month year>". Never reviewer names.
- **Price parity.** One check only: direct price against one OTA or marketplace, for a Friday–Sunday stay (or equivalent booking) about 3 weeks out. Keep the screenshots with the audit. No bulk OTA scraping.
- **Evidence.** Every finding has its evidence and a verified / to-confirm flag.
- **Manners.** Cache results 7 days. Keep volume low. No proxies.

## Tools

- gosom/google-maps-scraper (MIT): map listings and reviews.
- enthec/webappanalyzer fingerprints: stack detection. Check the licence before use.
- PageSpeed Insights API, Lighthouse as fallback.
- Playwright: pages and the one price-parity screenshot.
- lead-finder-agent and Localscout: checklist references only, not tools to run from this repo.

## Nothing sends messages

No outreach or staff messages. Automated chat widgets and bots may be tested; outreach stays in stage 4.

---

*This file is a short working summary of an internal brief. The playbook text is in SKILL.md stages 1–2.*
