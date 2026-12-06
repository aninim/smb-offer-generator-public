# Task: revise Kudo Surf pitch deck as v6, from v5 plus Oren’s new comments

You are the Claude CLI on Oren’s Claude Pro plan. You MUST run as Opus (`--model opus`). At the top of REPORT.md write the exact CLI invocation and the exact model name (alias and full model id). If you are not Opus, STOP and say so. Do not use Sonnet, Fable, Cursor, Gemini, or Codex.

Do ALL copy, layout, and slide editing yourself. Do not invent numbers, prices, dashboard figures, or findings.

## Why this version exists

Oren reviewed v5 and left four new comments. Learn from them and revise accordingly. Keep the v5 structure, flow, and visual system (palette, type, margins, card style, whitespace, one message per slide). Do not stray far from the messaging he already showed James. This is a revision, not a redesign from scratch.

## Files

- BASE (do not overwrite): `/workspace/kudosurf/v6-work/Kudo Surf x Oren Elimelech – 60-day free pilot v5.pptx`
  This is a fresh Drive export of v5 and may include small wording tweaks Oren made on the live deck. Prefer this file and `/workspace/kudosurf/v5-work/build_v5.py` as the starting layout.
- Comments (apply all four, properly): `/workspace/kudosurf/v6-work/COMMENTS.md`
- v5 builder and report: `/workspace/kudosurf/v5-work/build_v5.py`, `/workspace/kudosurf/v5-work/REPORT.md`, `/workspace/kudosurf/v5-work/renders/`
- Brand assets: `/workspace/kudosurf/deck/` (logo, shop.jpg, shop_n.jpg, surf.jpg, kids.jpg, rock.jpg)
- Palette still: INK #202223, BLACK, WHITE, GRAY #5F6368, LGRAY #B8BBBE, SURF #F4F4F2, SUN #F6A529. Fonts: Archivo headings, Montserrat body.
- Site / shop findings (use only what is written here; do not guess): `/workspace/kudosurf/v2-work/web-findings.md`, `/workspace/kudosurf/out/quickwins.md`, and the leaks already on v5 slide 2
- Optional support, WhatsApp for foreign clients: `/workspace/kudosurf/research/wa-foreign-clients.md`
  Use ONLY strong-sourced points if they genuinely help a slide (for example: WhatsApp is the habitual channel for many European and Israeli visitors; Messenger remains the local/PH lane; turn WhatsApp on for foreigners, keep Messenger for locals; promise a live inbox, not just a number). Do NOT use the memo’s “Weak or unsourced numbers” section, vendor conversion figures treated as careful/weak, or any figure you cannot stand behind. If a point is not strong, leave it out.
- Greenhouse “tickets” analogy, for the board comment only (do not copy hotel offers into this deck): `/workspace/slides/greenhouse-pitch-iUHwHE/greenhouse-owner-v4.md`
  The relevant idea: messages arrive in several places; each becomes a card/ticket with an owner, to be answered in a timely way; internal work is also tickets on the same kind of board; the board is not a full shop-management system.

Save:
- `/workspace/kudosurf/v6-work/Kudo Surf pitch v6.pptx`  (this exact filename)
- `/workspace/kudosurf/v6-work/build_v6.py`
- `/workspace/kudosurf/v6-work/REPORT.md`
- PNG renders of every slide at `/workspace/kudosurf/v6-work/renders/slide-01.png` … (soffice → PDF → pdftoppm, 150 DPI or better)
- After rendering, inspect the PNGs for overflow, clipped text, overlaps, crowding, low contrast, and uneven gaps. Fix and re-render until clean.

Do not resolve or reply to Drive comments. Do not overwrite v5.

## The four comments, and how to apply them

1. **“Sell more boards” is too direct and promising.** Soften that line everywhere it reads as a guarantee or a hard promise: at least the cover, the talk-summary goal band, and the bot lead title/goal. Keep the aim — more high-ticket board sales, without extra work for staff — but make the wording honest (help, set up to, aimed at), not a promise of results. Do not invent new slogans that sound like marketing fluff. Warm, plain copy. Check the whole deck for the same phrase and fix those too.

2. **The board (v5 slide 6).** Rebuild that slide clearly:
   - **Stats:** remove “handoffs to staff” / handover. Add site, bot, and newsletter health and stats (conversations, top questions, boards asked about, sales from unique links can stay if they fit; health of site / bot / NL is the new requirement). No fake numbers.
   - **To-dos by role (internal):** like Greenhouse tickets — internal work items with an owner, a short list, a routine (approvals, knowledge gaps, system requests, newsletter approve, etc.).
   - **Intake, external:** email / site-bot / WhatsApp-bot each arrives as a ticket to be answered in a timely manner (same Greenhouse idea). This is a visible third area, not a buried line.
   - **Notes block:** remove it, or merge it into the to-dos (staff and owner notes live on the tickets). Do not keep a separate Notes column if it duplicates to-dos.
   Keep the subtitle that this board is only for what we provide, not for running the shop. Layout sketch only, no fake screenshot or figures.

3. **Add the site / shop / bot / newsletter findings in short. Do not guess anything.** Add a short, clearly sourced findings summary. If we have no live bot or newsletter performance (they are not running yet), do not invent any. Say only what the source files actually support (public site/shop findings; that WhatsApp is not on the public site; that a newsletter already exists and is sent monthly — if that is in the notes — and nothing about bot or NL results we do not have). If a fact is missing, omit it and flag it in REPORT.md. Place this so it is easy to see; do not invent metrics such as a new PageSpeed score or a new chat-test score.

4. **Access is repeating. Point 1 should be more general, like “validate access to tools.”** On the integration-plan close (v5 slide 13), do not list Access as step 1 in the same words as the “What I need to start” panel. Make step 1 more general: validate access to the tools. Then the later steps and/or the side panel can name WhatsApp, Shopify, and the newsletter tool once, not twice. Check slide 9 (“What I need from you”) so the access wording is consistent and not copy-pasted in three places.

## Visual and flow bar

Keep professional pitch-deck quality: same 13.333" × 7.5" size, same margins, same header/footer system as v5, generous whitespace, one message per slide, no walls of text. If the board slide needs a slightly different card structure to fit four ideas (stats, internal tickets, external intake, and merged notes), redesign that one slide carefully so it does not become cramped. Prefer 12–13 slides; add a slide only if the findings or the board truly will not fit. Stay close to v5’s order.

Warm, plain copy. No AI-isms. Offers stay set-up-once products. No invented prices. Do not put back “$1 per 1,000 emails.”

## REPORT.md must include

- Exact CLI and exact model (opus alias and full id). Confirmation you ran as Opus, not Sonnet.
- Slide list, in order, one line each
- A table or list of each of the four comments, quoted briefly, and what you changed
- Any comment you could not fully apply, or that needs Oren’s decision
- Output paths of the pptx and the PNG renders
- Anything you could not do

Do the work now. Do not ask questions.
