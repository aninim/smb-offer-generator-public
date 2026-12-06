# Allowed findings for the v1.5 appendix only

Use only these. Do not invent scores, counts, or checks. Date every test. If a figure was not measured, say so; do not guess a desktop or laptop score.

## Lighthouse mobile, 11 Nov 2026

File: /workspace/kudosurf/lh_mobile.json
fetchTime: 2026-11-11T11:58:19.870Z (11 Nov 2026, 7:58 PM Asia/Manila, UTC+8)
URL: https://www.ksboardriders.com/

- Performance: 0.40 (40 of 100)
- Accessibility: 0.84
- Best Practices: 0.77
- SEO: 0.92
- First Contentful Paint: 1.4 s
- Largest Contentful Paint: 9.7 s
- Time to Interactive: 30.1 s
- Speed Index: 11.9 s
- Total Blocking Time: 1,310 ms
- Cumulative Layout Shift: 0.002
- Total page weight: 6,140 KiB (about 6.1 MB)

This is a lab test on a simulated phone. The 11 Nov quick-wins note already said it is worth checking with real-visitor data in Google's tools too.

## PageSpeed API files (not scores)

`/workspace/kudosurf/psi_mobile.json` and `psi_desktop.json` are quota errors (HTTP 429), not scores. There is **no desktop or laptop performance score** in the source files. Do not invent one. You may say desktop was not measured, and report the mobile lab figures above.

## From out/quickwins.md (11 Nov 2026)

- Of the Siargao surf shops looked at, this was the strongest online shop: deep catalog, real board specs, cash on delivery, free shipping in the Philippines.
- Chat asked for an email sign-in and a 6-digit code before it answered. Two suggested questions only ("Track my order" and "How long is the shipping?"). Custom greeting was empty on 11 Nov. Test: 3 of 8 typical tourist questions got a helpful answer. Questions about rentals, lessons and shop hours got no reply or were passed on. No WhatsApp link on the site.
- "Help & FAQs" opens the Terms & Privacy page. No FAQ page. At least five phone numbers and three emails. Opening hours are not on the site.
- Mobile performance 40/100; main content about 9.7 seconds; page 6.1 MB. On a phone-size screen, the 10%-off email popup opened over the chat window and covered it. **The homepage opens with a row of sold-out WSL collection items.**
- Prices show only in pesos; store set to the Philippines only. When asked about shipping to Australia or Israel, the chat said surfboard deliveries are limited to the Philippines but couldn't confirm either country for other items.
- No pages for board rentals, ding repair, lessons or consignment. Custom-board page has no online booking. Membership page says "Email us to know more".
- Judge.me is installed; a ₱61,500 board page shows 0 reviews. Google rating noted as 4.6–4.7★ (62–98 reviews).
- None of 4,381 product images have alt text. 326 products have only one photo.

## From v2-work/web-findings.md (12 Nov 2026, light check, no login, PageSpeed not called)

- Still a Shopify store. 10% popup still in the homepage HTML; small print says it does not include surfboards. Newsletter signups collected; cannot see whether a monthly send went out.
- No WhatsApp / wa.me link on the homepage. Unchanged.
- Chat still Shopify's widget. Greeting by 12 Nov: "Welcome to KS Boardriders Surf Shop. How can I help?" (on 11 Nov the custom greeting was empty). Config includes both "Continue without signing in" and "Sign in to continue." Live chat was not re-run; the 11 Nov 3 of 8 result was not re-tested.
- FAQ link still goes to /pages/terms-privacy. No FAQ page in the sitemap.
- Contact and shipping facts unchanged in substance: shipping pages disagree (J&T vs LBC details); both send international shipments to www.kudosurf.com; board prices in pesos.
- **Homepage merch:** the first products in the HTML are still 2026 Philippines Pro / WSL tees, and sold-out labels are still on the homepage. One phone screenshot showed the 10% popup over that product row. The chat button was still visible beside the popup. The chat was not opened under the popup.
- No rental or lesson page. Repair kits are a product collection. Custom boards and consignment are collections, not booking pages.
- Reviews: ₱61,500 Firewire Seaside Fish page; 11 Nov "0 reviews" was not re-confirmed on 12 Nov.
- Speed and image counts were not re-measured on 12 Nov.

The same memo has a light look at wslstore.com (separate official WSL store in USD). The appendix is about **kudosurf.com / ksboardriders.com**, where the shop sells the WSL collection. Mention wslstore.com only if a single sourced clause is useful; do not turn the appendix into a wslstore.com review.

## From the v1.4 appendix (already shown to James, now being replaced)

Same public-site points as above, dated 11 and 12 Nov. Do not copy that appendix structure back in. Replace it with a short WSL / e-shop audit in a few sentences, as the brief says.
