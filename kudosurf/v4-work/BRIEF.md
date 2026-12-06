# Task: make Kudo Surf pitch deck v4 from the ORIGINAL deck

You are the Cursor agent CLI, logged in as [email redacted]. Do ALL copy and slide editing yourself. Do not use Gemini, Claude CLI, Codex, or Fable. Do not invent numbers. At the top of REPORT.md, write the exact CLI command you ran under and the exact model name you are (from your system / this session). Write a report when done.

## The most important constraint

Oren showed the owner the ORIGINAL 10-slide deck. He said the first versions were good and not to stray too much from what the owner already saw.

BASE FILE (start from this, do not overwrite it):
`/workspace/kudosurf/v4-work/Kudo Surf x Oren Elimelech – 60-day free pilot ORIGINAL.pptx`

This is the deck at https://docs.google.com/presentation/d/1-yNxq1Jcx4KgWpHzb455ESEEkbiPOpnugltY08g0tdY/edit

How it was built (reuse palette, fonts, photos, logo, layout, and as much wording as possible):
`/workspace/kudosurf/deck/build.py`
Assets: `/workspace/kudosurf/deck/` (logo_black.png, logo_white.png, rock.jpg, shop.jpg, shop_n.jpg, surf.jpg, kids.jpg, s7.png)
Original slide PNGs: `/workspace/kudosurf/slide-01.png` through `slide-10.png`

Do NOT start from v2 or v3. You may read v3 notes only to understand comments, not to copy v3 structure or wording:
`/workspace/kudosurf/v4-work/COMMENTS.md`
`/workspace/kudosurf/v3-work/REPORT.md`

Save the finished deck as:
`/workspace/kudosurf/v4-work/Kudo Surf x Oren Elimelech – 60-day free pilot v4.pptx`

Also write:
`/workspace/kudosurf/v4-work/REPORT.md`
PNG renders of every finished slide in `/workspace/kudosurf/v4-work/renders/` (slide-01.png …)

Keep the original look, slide order, and wording as much as possible. Make only the minimum changes needed. Do not add many new slides. Prefer editing an existing slide, or folding a short mention into one, over creating a new slide. If you must add a slide, add as few as possible (ideally at most one or two: a short “our talk / the plan” only if it will not fit, and a WSL insights slide because that comment explicitly asks for a slide). Stay close to 10 slides; do not go past 12.

Warm, plain copy. No AI-isms. Offers stay repeatable, set-up-once products. Never offer custom site-fixing as a paid product (supporting their web person is fine). No invented prices or dashboard figures. Do not put back the unverified “$1 per 1,000 emails” line unless you can re-verify it.

## Original 10-slide order and wording (keep this skeleton)

1. COVER — “60-DAY FREE PILOT / Kudo Surf x Oren Elimelech / More repeat sales, set up once, no risk to you / KS Boardriders · Cloud 9, Siargao”
2. SIARGAO'S VISITORS — 82% of 2024 visitors domestic, 69% Jan–Aug 2025, 27–35% had been before. KEEP these sourced stats and sources. Do not change the numbers. Do not move this slide unless you have no other choice.
3. FIRST, A FEW QUESTIONS FOR YOU — six questions, including “Would you add WhatsApp Business?” This must be updated (see comment 6) because those questions were already asked in the meeting.
4. THE IDEA · STEP 1 · WEEK 1 — originally “A monthly newsletter” as the first build. This must change: WhatsApp Business + one bot (WhatsApp and the site) is now the lead offer, first idea slide after the questions (keep visitors and questions where they are in the original order).
5. THE IDEA · STEP 2 — originally “Instant answers on your site + WhatsApp, if you want it.” Reframe as the optional newsletter-draft agent (monthly, probably written by hand). Not a newsletter build, and not a second separate website bot.
6. THE DEAL — Free for 60 days. Keep this frame and as much wording as you can. This is a good place to fold a light “What you get / What we need from you” so the owner sees what to expect and what’s needed, without a big new section.
7. HOW WE MEASURE — update per comment 7. A simple timeline can be folded in here (first 2 weeks = define, integrate, set the baseline; then the rest of the 60 days).
8. COSTS, HONESTLY — keep the honest split. Owner pays WhatsApp (Meta), Shopify add-on and email. For the showcase pilot, Oren covers model and cloud / his setup. No invented figures.
9. A FREE GIFT, PILOT OR NOT — Site quick wins, hand it to their web person. Keep this gift list. You may add that Oren will support their web guy. Do not turn this into custom paid site work.
10. NEXT STEP — originally “Can I start with the newsletter next week?” Change per comment 8 to an integration plan, top to bottom, including site fix support and what you need to start.

## Minimum required changes (apply every comment)

Read `/workspace/kudosurf/v4-work/COMMENTS.md` and apply all nine comments, but in the spirit of minimum change to the original.

1. Lead idea slide (replaces old Step 1 newsletter as the lead): start with business goals. Sell more high-ticket boards by answering in more detail (board fit, real-time stock, reminders, and low-ticket walk-ins) with direct links back to the shop. Gains: closer to what competitors do; real-time WhatsApp to catch one-time / short-stay island visitors; same engine as the site chat; insight into what clients are looking for. One bot, one brain, on the WhatsApp Business account they already have (never connected) and on the shop chat.

2. Summarise the talk / leaks / plan: sum the surfaced site issues and how they affect the business; goal is to sell more high-ticket boards without adding work for staff; plan: (1) a Q&A bot that improves over time, (2) make more of the newsletter, (3) site quick wins, (4) do not invent a fourth product — the “?” can stay as an open ask, or point ahead to WSL / what they have in mind. Prefer folding this into the cover, the questions slide, or a very short slide after the cover. Add a whole new slide only if it will not fit.

3. Newsletter slide (now the secondary / “if you want it” idea, after the bot): start by asking who researches and writes the newsletter every month. Leave any “bot” line out of this slide (it is confusing here). Describe a newsletter agent: structured, topic-based research suggestions, drafted in their voice (learns from previous issues); covers new/restock shop updates; news, events, swells, co-ops, promos; lands in the owner’s or staff email for review; they approve, adjust, or add last-minute topics for the next issue by replying to the email; they can easily change cadence or timing. They still send from the tool they already use. This saves time; it does not replace their newsletter.

4 and 5. Dashboard / weekly review: do NOT add a full dedicated backend slide like v3. Fold a SHORT mention into the bot slide (or the deal / measure slide). Unified, minimal board only for what we provide (not for running the shop): stats, to-dos by role, staff can operate it and leave notes for the owner. Oren supports their staff monthly or on demand, improving and updating the knowledge base, and can prepare ahead of events or new launches.

6. Questions slide: those questions were already asked in the meeting. Change the slide toward “what else do you have in mind” and looking ahead after the pilot. Update the questions and add a short note on what an answer would change. Keep the original layout (numbered questions).

7. How we measure: make it clearer. First 2 weeks = define, integration, and setting the baseline. Explain how sales from the bot and the newsletter are tracked (unique links is the suggested method — present it as the method, not as a fake result). Add the newsletter to that flow. Fold a simple 60-day timeline here if it fits.

8. Next step: change to an integration plan, top to bottom. Site fix: I support your web guy. Say what you need to start (access, a little time, the WhatsApp account, answers to any remaining questions). Do not go back to “start with the newsletter next week.”

9. Add one slide on WSL research: only insights already written in `/workspace/kudosurf/research/wsl-merch-ecommerce-brief.md`. Do not invent findings. End by asking what their goals are here. The owner also runs https://wslstore.com. Place this late, after the gift or before/with next step, so the original flow stays intact until then.

Also fold, rather than adding slides:
- A light “What you get” and “What we need from you” (access, info, time, and the costs they pay). Best home: The Deal and/or Costs and/or Next step.
- A simple timeline of the 60-day pilot, week by week at a high level. Best home: How we measure, or a short addition on The Deal. First 2 weeks = define, integrate, baseline.

Each existing slide should still have one clear message, and the original order should still feel like the deck the owner already saw, with the lead offer now the bot instead of the newsletter.

Rebuild in Python (python-pptx) from `/workspace/kudosurf/deck/build.py` if that is more reliable than in-place XML edits, but the finished v4 must look like the original, not like a redesign. After writing, render each slide to PNG (LibreOffice/soffice or equivalent) and visually check for overflow, contrast, and collisions. Fix any problems.

## REPORT.md must include

- Exact CLI and exact model name
- The slide list, in order, with titles
- EXACTLY what changed vs the original deck, slide by slide (including wording you left alone)
- Each of the nine comments, quoted briefly, and what you changed for it
- Any comment you could not fully apply, or that needs Oren’s decision
- Output path of the v4 pptx
- Confirmation you (the Cursor agent CLI, logged in as [email redacted]) did the copy and the edits
- Anything you could not do

Do the work now. Do not ask questions. Do not resolve or reply to Drive comments.
