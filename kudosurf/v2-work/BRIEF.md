# Task: update the Kudo Surf (KS Boardriders, Siargao) pitch deck

You are the Cursor agent CLI. Do ALL content work and editing yourself. Write a report when done. Do not invent numbers. Do not use Codex, Fable, Gemini, or Claude CLI.

## Files

- START / EDIT THIS FILE (Drive export, current live deck):
  `/workspace/kudosurf/v2-work/Kudo Surf x Oren Elimelech – 60-day free pilot.pptx`
- Save the finished deck as:
  `/workspace/kudosurf/v2-work/Kudo Surf x Oren Elimelech – 60-day free pilot v2.pptx`
  Do not overwrite the start file.
- Also write:
  `/workspace/kudosurf/v2-work/REPORT.md`
  `/workspace/kudosurf/v2-work/web-findings.md`
  And PNG renders of every finished slide (slide-01.png …) in `/workspace/kudosurf/v2-work/renders/`
- How the current deck was built (reuse palette, fonts, layout, photo assets, logo):
  `/workspace/kudosurf/deck/build.py`
  Assets in `/workspace/kudosurf/deck/` (logo_black.png, logo_white.png, rock.jpg, shop.jpg, shop_n.jpg, surf.jpg, kids.jpg, s7.png)
  Current slide PNGs: `/workspace/kudosurf/slide-01.png` … `slide-10.png`
- Previous (Nov 11) site notes, for comparison only, do not copy blindly:
  `/workspace/kudosurf/out/quickwins.md`
  Screenshots: `/workspace/kudosurf/m_home.png`, `m_popup.png`, `m_chat.png`, `m_chat2.png`
  `/workspace/kudosurf/prod.html`, `/workspace/kudosurf/sitemap.xml`
  Note: `/workspace/kudosurf/psi_desktop.json` and `psi_mobile.json` are only PageSpeed quota errors, not scores. Do not treat them as findings.

## Current deck text (10 slides), in order

1. COVER — "60-DAY FREE PILOT / Kudo Surf x Oren Elimelech / More repeat sales, set up once, no risk to you / KS Boardriders · Cloud 9, Siargao"
2. SIARGAO'S VISITORS — 82% of 2024 visitors domestic, 69% Jan–Aug 2025, 27–35% had been before. Keep these sourced stats; do not change numbers.
3. FIRST, A FEW QUESTIONS FOR YOU — includes "Would you add WhatsApp Business?" which is now outdated.
4. THE IDEA · STEP 1 · WEEK 1 — "A monthly newsletter" as the lead build. THIS MUST BE DROPPED OR REFRAMED. They already have a newsletter and already send it MONTHLY. Do not pitch building a newsletter. At most a light add-on (e.g. restock alerts on top of what they already send). Acknowledge the monthly newsletter they already have.
5. THE IDEA · STEP 2 · WEEKS 3–4 — "Instant answers on your site + WhatsApp, if you want it." WhatsApp is treated as optional. This is now wrong. WhatsApp is the lead offer.
6. THE DEAL — Free for 60 days. Keep the 60-day free-pilot frame unless a wording tweak is needed for the new lead offer.
7. HOW WE MEASURE
8. COSTS, HONESTLY — currently newsletter = Shopify Email; WhatsApp optional Meta fees; "I cover my own costs."
9. A FREE GIFT, PILOT OR NOT — "Site quick wins" (the web-issues / 'web leaks' slide). Update ONLY where a fresh check changes the findings. Do not invent numbers. Keep this as a gift list of observations, not a custom site-fixing work offer. "Hand it to your web person" can stay if still accurate.
10. NEXT STEP — currently "Can I start with the newsletter next week? I just need Shopify access for the email." MUST CHANGE. The next step is connecting the WhatsApp Business account they already have, and adding the WhatsApp bot.

## Required changes

a) Newsletter: they already have one and send it MONTHLY. Drop the newsletter-build pitch. Acknowledge the existing monthly newsletter. At most mention a light add-on, not a build.

b) WhatsApp Business: they already have a WhatsApp Business account that was never connected. This is now the TOP and LEAD offer, first slide after the cover. Offer: connect WhatsApp Business and add a WhatsApp bot for board sales, rentals and lessons. The goal is growing the business and selling more boards (the owner said this). Update the cover line if needed so the goal is grow the business / sell more boards, still warm and plain. Update the questions slide so it no longer asks "Would you add WhatsApp Business?"

c) Fresh light PUBLIC check of website issues ('web leaks') on https://www.ksboardriders.com. Also note that the owner also runs the WSL merch e-commerce at https://wslstore.com — a light public look only, enough for a brief accurate note, not a full audit. Update slide 9 only where findings actually changed. Do not invent numbers. If a previous point is still true, leave it. If you cannot verify something, say so in the report and leave the slide wording as-is for that point.

## Offer and pricing rules

- Offers must be repeatable, set-up-once products only: WhatsApp bot, website bot, newsletter agent (as a light add-on, not a build). NEVER offer custom site-fixing work as a paid/pilot product.
- Pricing for these first showcase clients: only third-party model and cloud costs. The owner pays the WhatsApp (Meta) costs, Shopify add-on costs, and email costs. Be honest on the costs slide. Do not invent price figures you cannot source.
- Warm, plain copy. No AI-isms (no "delve", "leverage", "elevate", "robust", "seamless", "cutting-edge", "unlock", "empower", "game-changer", em-dashes used as stylish asides, etc.). Short sentences. This is a shop on Siargao, not a tech pitch.

Suggested new order (you may adjust if layout requires it, but WhatsApp MUST be immediately after the cover):

1. Cover (goal: grow the business, sell more boards)
2. Lead offer: connect the WhatsApp Business account they already have, plus a WhatsApp bot for board sales, rentals and lessons
3. Siargao visitors (keep sourced stats)
4. Questions (updated)
5. Other set-up-once products: website bot for instant answers on the shop site; at most a light add-on on their existing monthly newsletter
6. The deal
7. How we measure
8. Costs, honestly (updated)
9. Site quick wins / web issues — only if findings changed
10. Next step: connect WhatsApp Business, then add the bot

Keep the visual system of the current deck (colors, type, photo style, logos, footer). You may rebuild slides in Python (python-pptx) from build.py rather than fragile in-place XML edits, as long as the finished v2.pptx matches the look of the current deck. After writing, render each slide to PNG (LibreOffice/soffice or equivalent) and visually check for overflow, contrast, and collisions. Fix any problems.

## Fresh web check (you must do this)

Light, public, no login, no heavy browser audit. Allowed: curl, wget, a single pass of a local headless screenshot or Lighthouse if already installed, reading HTML/headers, DNS, obvious third-party widgets, shipping/FAQ/contact/chat/popup issues. If PageSpeed API quota is exhausted, skip it and say so — do not guess scores.

Check at least:
- https://www.ksboardriders.com (and a couple of key inner pages if clearly linked: shop, contact, shipping, FAQ)
- https://wslstore.com (light only: what it is, any obvious public issues worth a one-line note; the owner runs this WSL merch store)

Write findings in web-findings.md: one or two lines each, with what changed vs the Nov 11 quickwins notes, or "unchanged". No invented metrics.

## REPORT.md must include

- Which slides changed and how (by slide number and title)
- The fresh web findings, one or two lines each, and whether the web-issues slide was updated
- Output path of the v2 pptx
- Confirmation you (the Cursor agent CLI, logged in as [email redacted]) did the content, the web check, and the edits
- Anything you could not do

Do the work now. Do not ask questions.
