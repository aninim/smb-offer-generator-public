# Kudo Surf deck v2

Done in this Cursor agent CLI session ([email redacted]). I wrote the copy, did the public web check, and edited the deck. I did not use Codex, Fable, Gemini, or Claude CLI.

Finished deck:

`/workspace/kudosurf/v2-work/Kudo Surf x Oren Elimelech – 60-day free pilot v2.pptx`

The 11 Nov start file was not overwritten. Slide PNGs are in `/workspace/kudosurf/v2-work/renders/` (`slide-01.png` through `slide-10.png`).

The deck keeps the same palette, Archivo and Montserrat, photos, and logo as `deck/build.py`. It was rebuilt in Python (`v2-work/build_v2.py`) rather than edited inside the old file.

## Slides

1. **Cover.** Subline is now “Sell more boards. Set up once, no risk to you.” The 60-day free pilot frame stays.
2. **The idea · first.** New lead slide, straight after the cover. Connect the WhatsApp Business account they already have (it was never connected), then add a bot for board sales, rentals and lessons. The point on the slide is more board sales.
3. **Siargao’s visitors.** Same sourced stats: 82% of 2024 visitors domestic, 69% in Jan–Aug 2025, 27–35% had been before. Numbers and sources were not changed. It moved from slide 2 to slide 3 so WhatsApp could lead.
4. **First, a few questions for you.** Dropped “Would you add WhatsApp Business?” Questions now assume the bot and ask who buys boards, who comes back, what else should grow, what the bot should answer first, who takes over, and who answers messages today.
5. **Also, if you want it.** Replaces the old “build a monthly newsletter” slide and the old “WhatsApp, if you want it” slide. Two set-up-once extras only: a bot on ksboardriders.com, and restock alerts on the monthly newsletter they already send. Not a new newsletter.
6. **The deal.** Still free for 60 days, no monthly fee, switch it off, customer list stays theirs. “Your Shopify setup doesn’t change” is now “Your shop stays as it is.”
7. **How we measure.** First two weeks now count messages and board sales as they are today. The scorecard, the day-60 before and after, and the “then you choose” box stay. No new numbers.
8. **Costs, honestly.** My setup stays free for 60 days, and I cover the model and the cloud. WhatsApp is no longer optional: Meta bills the account they already have. Email is only the restock add-on, billed by Shopify, and only if they want it. I dropped the old “10,000 free emails, then $1 per 1,000” line because I could not re-check that rate (see below). No new price figures.
9. **A free gift, pilot or not.** Still a list for their web person, not a paid site-fix. Only line 4 changed, to “Make the two shipping pages match, including overseas.” The other four lines were left as they were. See findings below.
10. **Next step.** Now “Can I connect WhatsApp this week?” Then add the bot. It no longer asks to start with the newsletter or for Shopify email access.

## Web findings (short)

Full notes: `v2-work/web-findings.md`. Checked 12 Nov 2026.

- Newsletter signup and the 10% popup are still on the site. Unchanged. They already have a newsletter; this check cannot see the monthly sends.
- No WhatsApp link on the KS homepage. Unchanged.
- Chat greeting is now filled in. I did not re-run the 11 Nov chat test, so that line on the gift slide stayed.
- Help & FAQs still opens Terms & Privacy. Several phone numbers and emails are still on the policy pages. Unchanged.
- Shipping pages disagree (J&T times on the page, LBC on the policy) and both send overseas shoppers to kudosurf.com. This is why slide 9 line 4 changed.
- Homepage still leads with WSL Philippines Pro tees, including sold-out items. The 10% popup still opens on a phone and covers that row. The chat button was visible beside it. Line 3 was left as written.
- No rental or lesson pages. Membership is still “email us.” Unchanged, so line 5 stayed.
- Judge.me is still installed. I could not re-confirm a review count, so I did not change that line.
- wslstore.com is the official WSL store on Shopify, in USD, with email support and long “other countries” shipping. No WhatsApp link on the homepage. Noted only. Not added to the gift slide.

The web-issues slide was updated in that one shipping line only.

## What I could not do

- No PageSpeed score. The API quota files in the folder are errors, and I did not guess a score. The 11 Nov mobile score of 40 was not re-run.
- Shopify’s email price page returned a bot check, so I did not repeat the old $1 per 1,000 figure.
- I did not log in, did not open WhatsApp Business, and did not re-test the chat with tourist questions.
- I did not re-count product images, alt text, or single-photo products.
- I did not re-check the Google listing phone number.
- I did not confirm a live review total on the ₱61,500 board.
- wslstore.com was a light public look, not an audit.
