# WhatsApp link check — ksboardriders.com / kudosurf.com

**Checked:** Monday 16 November 2026, about 16:28 (Asia/Manila)

**Method:** plain HTTP fetch of each page's served HTML with a desktop browser user agent, no login. Case-insensitive search of the full HTML for `wa.me`, `whatsapp` (covers `api.whatsapp.com`, `whatsapp.com/send`, icons, widget names), `wa.link`, and common chat-button widget names. JavaScript was not executed (see Limits).

## Pages fetched

| URL | Result | WhatsApp link or button |
|---|---|---|
| https://ksboardriders.com/ | 200, redirects to https://www.ksboardriders.com/ (homepage, header and footer) | none on this page |
| https://www.ksboardriders.com/pages/contact-us | 200 (Contact Us, linked from the site nav/footer) | none on this page |
| https://www.ksboardriders.com/products/firewire-54-seaside-helium | 200 (Firewire Seaside Fish 5'4 Surfboard - Helium) | none on this page |
| https://www.ksboardriders.com/products/ks-94-longboard-coral | 200 (9'4 Longboard Surfboard - Coral Pink) | none on this page |
| https://www.ksboardriders.com/collections/surfboards | 200 (surfboards collection) | none on this page |
| https://www.ksboardriders.com/cart | 200 (cart, same header and footer) | none on this page |
| https://kudosurf.com/ | 200, redirects to https://www.ksboardriders.com/ (same homepage, byte-identical size) | none on this page |
| https://kudosurf.com/pages/contact-us | 404 Not Found | no page served |
| https://kudosurf.com/products/firewire-54-seaside-helium | 404 Not Found | no page served |

kudosurf.com does not serve its own site: the root redirects to www.ksboardriders.com, and the two deeper paths I tried return 404. Its contact and product pages are therefore the ksboardriders.com ones above.

## What the pages do link to

- Zero matches for `wa.me`, `whatsapp`, or `wa.link` in the HTML of any page that loaded.
- Social links in header/footer: Facebook (facebook.com/KSBoardriders/), Instagram (instagram.com/ks.boardriders.surf.shop/), TikTok (@ksboardriders), YouTube. No Messenger (m.me), Viber, or Telegram link either.
- No `tel:` or `mailto:` links found in the served HTML.
- Chat on the site: Shopify's chat component (`cdn.shopify.com/storefront/web-components/chat.js`). Not WhatsApp.
- No third-party WhatsApp widget among the loaded scripts (seen: Shopify chat, HulkApps form builder, Judge.me, Bundler, Ahrefs analytics, Google Tag Manager).

## Limits

- This is a check of the served HTML, not a rendered browser session. A button injected only at runtime by JavaScript (for example through the Google Tag Manager container on the site) would not appear in it. I did not open the GTM container, as it is hosted off the two domains. Nothing in the HTML or script list suggests such a widget.
- Not every page on the site was fetched; the header and footer are shared across the pages checked.

## Verdict

**CONFIRMED no WhatsApp link** on ksboardriders.com (homepage header/footer, contact page, two surfboard product pages, surfboards collection, cart); kudosurf.com redirects to the same site.
