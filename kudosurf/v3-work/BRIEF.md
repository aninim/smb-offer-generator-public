# Task: make Kudo Surf pitch deck v3

You are the Cursor agent CLI, logged in as [email redacted]. Do ALL copy and slide editing yourself. Do not use Gemini, Claude CLI, Codex, or Fable. Do not invent numbers. Write a report when done.

## Files

- START from this v2 export (do not overwrite it, and do not overwrite anything in /workspace/kudosurf/v2-work/):
  `/workspace/kudosurf/v3-work/Kudo Surf x Oren Elimelech – 60-day free pilot v2.pptx`
- Save the finished deck as:
  `/workspace/kudosurf/v3-work/Kudo Surf x Oren Elimelech – 60-day free pilot v3.pptx`
- Also write:
  `/workspace/kudosurf/v3-work/REPORT.md`
  And PNG renders of every finished slide in `/workspace/kudosurf/v3-work/renders/` (slide-01.png …)
- Reuse the v2 builder, palette, fonts, photos, logo, and layout:
  `/workspace/kudosurf/v2-work/build_v2.py`
  `/workspace/kudosurf/deck/build.py`
  Assets: `/workspace/kudosurf/deck/` (logo_black.png, logo_white.png, rock.jpg, shop.jpg, shop_n.jpg, surf.jpg, kids.jpg, s7.png)
  v2 renders for visual match: `/workspace/kudosurf/v2-work/renders/`
  v2 notes: `/workspace/kudosurf/v2-work/REPORT.md`

Keep the same look (Archivo and Montserrat, the shop photos, the logo, the same colors and footer). Warm, plain copy. No AI-isms. 10 to 12 slides, no more.

## Current v2 slide order (10 slides)

1. Cover — “60-DAY FREE PILOT / Kudo Surf x Oren Elimelech / Sell more boards. Set up once, no risk to you.”
2. Lead offer — connect the WhatsApp Business account they already have, then add a WhatsApp bot for board sales, rentals and lessons. (Website bot is currently a separate extra on slide 5.)
3. Siargao’s visitors — keep the sourced stats (82%, 69%, 27–35%) and sources. Do not change the numbers.
4. Questions
5. Also, if you want it — two extras: a bot on the shop site, and restock alerts on the monthly newsletter they already send.
6. The deal — 60-day free pilot
7. How we measure
8. Costs, honestly
9. A free gift / site quick wins — leave this gift list as it is in v2 unless a wording tweak is needed for consistency. Do not invent new web findings.
10. Next step — “Can I connect WhatsApp this week?” then add the bot.

## Required changes for v3

1. KEEP a newsletter offer, but change what it is. Their monthly newsletter is probably written by hand. Pitch a newsletter *agent* that drafts each monthly issue for them, from new stock, restocks, swell and events. The owner approves it and sends it from their existing tool. Frame this as saving them time, not replacing their newsletter. It is a SECONDARY offer, after the bot, not the lead.

2. WhatsApp and the website bot are ONE bot, not two products. One brain and one knowledge base (stock, prices, rentals, lessons, FAQs) that answers on both WhatsApp and the website chat. This remains the LEAD slide, immediately after the cover. Still: connect the WhatsApp Business account they already have (it was never connected), and also put the same bot on the site chat. Goal: grow the business and sell more boards.

3. ADD a slide on the bot backend. This is part of the same set-up-once, repeatable product, not custom work. Cover two things, in plain words:
   - An owner dashboard with stats: conversations, top questions, leads, which boards were asked about, handoffs to staff, and sales or bookings the bot led to.
   - An improvement loop: Oren reviews unanswered or poorly answered questions weekly and updates the bot’s answers and knowledge, plus a short monthly report.
   Do not invent numbers, sample KPIs with fake figures, or fake screenshots of data. Describe the dashboard and the loop; do not pretend there are already results.

4. Update these slides so they stay consistent with the one-bot + newsletter-agent story:
   - “Also, if you want it” — the website bot is no longer a separate extra. The secondary offer is the newsletter agent (and, if you still want a small add-on, restock alerts can sit with that newsletter agent). Do not list a second, separate website bot.
   - How we measure — measure the one bot across WhatsApp and the site, plus (if they take it) the newsletter drafts they approve. Keep the 60-day before/after frame. No invented numbers.
   - Costs — still: for these first showcase clients, only third-party model and cloud costs are covered by Oren / treated as the running cost of the product. The owner pays WhatsApp (Meta) fees, Shopify add-on costs, and email costs. Be honest. Do not invent price figures. Do not put back the unverified “$1 per 1,000 emails” line.
   - Next step — still start with connecting WhatsApp, then get the one bot answering on WhatsApp and the site. The newsletter agent can follow if they want it. Do not go back to “start with the newsletter.”

Keep the 60-day free-pilot frame, the deal slide, the visitors stats, and the gift slide (unchanged unless a consistency tweak is needed). Offers stay repeatable, set-up-once products only: the one bot (WhatsApp + site), the newsletter agent, and the dashboard/improvement loop as part of the bot product. Never custom site-fixing work.

Suggested order (you may adjust slightly, but the one-bot lead MUST be immediately after the cover, and the newsletter agent must be clearly secondary):

1. Cover
2. Lead: one bot on WhatsApp and the website, one brain, one knowledge base
3. Bot backend: owner dashboard and the weekly improvement loop
4. Siargao visitors (same sourced stats)
5. Questions (updated for one bot, not “would you add WhatsApp”)
6. Also, if you want it: newsletter agent that drafts the monthly issue for them to approve and send
7. The deal
8. How we measure
9. Costs, honestly
10. Free gift / site quick wins (leave v2 wording unless a consistency tweak is needed)
11. Next step

That is 11 slides, which is inside the 10–12 limit. Do not go past 12.

Rebuild in Python (python-pptx) from the v2 builder rather than fragile XML edits, so the look stays the same. After writing, render each slide to PNG (LibreOffice/soffice or equivalent) and visually check for overflow, contrast, and collisions. Fix any problems.

## REPORT.md must include

- The new slide list, in order, with titles
- Which slides changed from v2 and how
- Output path of the v3 pptx
- Confirmation you (the Cursor agent CLI, logged in as [email redacted]) did the copy and the edits
- Anything you could not do

Do the work now. Do not ask questions.
