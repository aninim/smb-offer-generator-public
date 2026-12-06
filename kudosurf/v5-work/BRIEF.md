# Task: redesign Kudo Surf pitch deck as v5

You are the Claude CLI on Oren's Claude Pro plan. Use Sonnet only (`--model sonnet`). Do NOT use Opus, Fable, Cursor, Gemini, or Codex. If you are running as Opus, stop and say so. At the top of REPORT.md, write the exact CLI invocation and the exact model name (alias and full model id if you know it).

Do ALL copy, visual design, and slide editing yourself. Do not invent numbers, prices, or dashboard figures.

## Why this version exists

v4 looked poor and folded several of Oren's comments into short mentions. Start again from v3 and apply every comment properly. Redesign the visuals to professional pitch-deck quality. Keep the messaging close to what Oren already showed James (the owner) in the first deck: a 60-day free pilot, set up once, no risk, sell more boards, honest costs, a gift list of site quick wins, warm plain talk. No AI-isms.

## Files

- BASE (do not overwrite): `/workspace/kudosurf/v5-work/Kudo Surf x Oren Elimelech – 60-day free pilot v3.pptx`
  (Drive v3 / v3.1: https://docs.google.com/presentation/d/1X-YTFhZsIvYv-A3aOqYRCzFChc-ETnFcLDgsVFX4M6s/edit)
- Comments, already captured: `/workspace/kudosurf/v5-work/COMMENTS.md` — apply all nine, properly, not as buried bullets
- Original look/brand (colors and type to keep as the base, not the cramped v4 layouts): `/workspace/kudosurf/deck/build.py`
  Palette: INK #202223, BLACK #000000, WHITE #FFFFFF, GRAY #5F6368, light gray #B8BBBE, SURF #F4F4F2, SUN #F6A529
  Fonts: Archivo (headings), Montserrat (body)
  Photos/logo: `/workspace/kudosurf/deck/` — logo_black.png, logo_white.png, rock.jpg, shop.jpg, shop_n.jpg, surf.jpg, kids.jpg
- WSL insights only from: `/workspace/kudosurf/research/wsl-merch-ecommerce-brief.md` — do not invent findings
- Earlier public site notes (for the talk-summary leaks, do not invent new metrics): `/workspace/kudosurf/v2-work/web-findings.md` and `/workspace/kudosurf/out/quickwins.md`
- v3 report for the current v3 wording: `/workspace/kudosurf/v3-work/REPORT.md` and `/workspace/kudosurf/v3-work/build_v3.py`

Save:
- `/workspace/kudosurf/v5-work/Kudo Surf x Oren Elimelech – 60-day free pilot v5.pptx`
- `/workspace/kudosurf/v5-work/REPORT.md`
- `/workspace/kudosurf/v5-work/build_v5.py`
- PNG renders of every slide at `/workspace/kudosurf/v5-work/renders/slide-01.png` … (LibreOffice/soffice → PDF → pdftoppm at 150 DPI or better)
- After rendering, open the PNGs, check for overflow, clipping, crowding, low contrast, uneven gaps, and cramped type. Fix and re-render until clean.

## Visual redesign (this is a hard requirement)

Professional pitch-deck quality. Do not copy the cramped v3/v4 text packing.

- Widescreen 13.333" × 7.5" (or the original deck's size if that is already 16:9)
- Clean, consistent layout on every slide: same margins (about 0.55–0.65" sides, 0.45" top/bottom), same title position and size, same footer treatment
- Strong hierarchy: one large title, optional one-line kicker or subtitle, then a small number of short points or cards
- One clear message per slide. No walls of text. Prefer 3–5 short lines or cards over paragraphs
- Generous whitespace. If content does not fit, cut words — do not shrink type below comfortable sizes (titles ~28–36 pt, body ~14–18 pt, captions no smaller than 11–12 pt)
- Surf-shop feel using the original brand colors: SURF sand backgrounds, INK type, SUN only as a spare accent (rules, numbers, one highlight). Photos as one strong image, not clutter. Logo where it helps, not on every crowded corner
- Even gaps between peer cards. Text must contrast with the fill behind it (dark on SURF/white, white on black or dark photo scrims)
- Warm, plain copy. Short sentences. This is a shop in Siargao, not a tech pitch

Rebuild in Python with python-pptx (`build_v5.py`). Do not do fragile XML edits.

## Content: apply every comment properly

Read COMMENTS.md. Required treatments (not one-line fold-ins):

1. **Talk-summary slide** (comment 2): a real slide summarising the talk. Surface the leaks and how they affect the business (no WhatsApp on the public site; chat gaps; two shipping pages that disagree and send overseas to kudosurf.com; popup/mobile issues; FAQ link going to terms; mixed contact numbers — use only what is in the findings files). Goal: sell more high-ticket boards, without adding work for staff. The plan: (1) a Q&A bot that improves over time, (2) make more of the newsletter, (3) site quick wins, (4) do not invent a fourth product — leave the “?” as an open ask or point to WSL / what they have in mind.

2. **One bot lead** (comment 1): start with business goals. Sell more high-ticket boards by answering in more detail (board fit, real-time stock, reminders, low-ticket walk-ins) with direct links back to the shop. Gains: closer to competitors; real-time WhatsApp for one-time / short-stay island visitors; same engine as the site chat; insight into what clients are looking for. One brain, one knowledge base, on the WhatsApp Business account they already have (never connected) and on the shop chat.

3. **Unified tailored board / dashboard** (comment 5): a real slide, not a bullet. A minimal, effective board only for what we provide (not for running the shop): stats, to-dos by role, staff can operate it and leave notes for the owner. No fake numbers or fake screenshots of data.

4. **Staff support / knowledge loop** (comment 4): a real treatment (own slide, or a full equal half of the board slide if both stay clear and uncrowded). Oren supports their staff monthly or on demand, improving and updating the knowledge base, and can prepare ahead of events or new launches. Plus the weekly review of misses / weak answers and a short monthly report, as in v3.

5. **Newsletter agent slide** (comment 3): a real slide. Start with “who researches and writes the newsletter every month?” Leave any bot line off this slide. Describe the agent: structured, topic-based research suggestions, drafted in their voice (learns from previous issues); new/restock shop updates; news, events, swells, co-ops, promos; lands in the owner’s or staff email for review; they approve, adjust, or add last-minute topics for the next issue by replying to the email; they can easily change cadence or timing. They still send from the tool they already use. Saves time; does not replace their newsletter.

6. **Questions** (comment 6): those questions were already asked in the meeting. Change to “what else do you have in mind” and looking ahead after the pilot. Update the questions and add short context for what an answer would change.

7. **How we measure** (comment 7): first 2 weeks = define, integration, and setting the baseline. How sales from the bot and the newsletter are tracked: unique links (present as the method, not as fake results). Add the newsletter to that flow. Keep the 60-day before/after and “then you choose” idea from the original.

8. **Integration plan / next step** (comment 8): change the close to an integration plan, top to bottom. Site fix: I support your web guy. Say what you need to start (access, a little time, the WhatsApp account). Do not go back to “start with the newsletter next week.”

9. **WSL research slide** (comment 9): a real slide, only insights from the research brief. End by asking what their goals are here. The owner also runs / is tied to WSL merch e-commerce at wslstore.com — do not assert more than the brief supports.

Also keep, in a clear structured flow so the owner sees what to expect and what is needed:

- Cover still a 60-day free pilot, sell more boards, set up once, no risk
- Siargao visitors slide with the same sourced stats (82%, 69%, 27–35%) and sources — do not change the numbers
- The deal (free 60 days)
- An explicit sense of “what you get” and “what we need from you” (access, info, time, costs they pay) — own slide or a very clear full half, not a tucked line
- A simple 60-day timeline (weeks 1–2 define / integrate / baseline, then the live pilot)
- Costs, honestly: for the showcase pilot Oren covers model and cloud; the owner pays Meta for WhatsApp and any Shopify or email cost. No invented prices. Do not put back the unverified “$1 per 1,000 emails” line
- Site quick wins as a gift, with “I support your web guy” — not custom paid site-fixing work

## Suggested flow (12–13 slides, one message each; you may tighten, but do not drop a required comment treatment)

1. Cover
2. Our talk: leaks, how they hurt, goal, the plan
3. Siargao visitors (unchanged stats)
4. Looking ahead: what else do you have in mind / after the pilot
5. One bot on WhatsApp and the site (business goals)
6. The board: a minimal dashboard for what we provide
7. I support your staff: knowledge updates, events, weekly review
8. Your monthly letter, drafted (optional newsletter agent)
9. What you get / what we need, plus a simple 60-day timeline (the deal)
10. How we measure (baseline, unique links, newsletter in the flow)
11. Site quick wins (gift; I support your web guy) — costs can live here or on slide 9 if that stays clear
12. WSL research insights, ending with “what are your goals here?”
13. Next step: integration plan, top to bottom, and what I need to start

If costs need their own slide, that is fine, still cap at 14. Prefer fewer, clearer slides over packing.

Offers stay repeatable, set-up-once products only.

## REPORT.md must include

- Exact CLI and exact model (sonnet alias and full name if known)
- Confirmation you used Sonnet, not Opus
- The slide list, in order, with titles, one line each
- How each of the nine comments was handled (quote briefly + what you did)
- Any comment you could not fully apply, or that needs Oren’s decision
- Output path of the v5 pptx and the PNG renders
- Anything you could not do

Do the work now. Do not ask questions. Do not resolve or reply to Drive comments. Do not overwrite v3.
