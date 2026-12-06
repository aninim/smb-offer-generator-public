# Kudo Surf pitch deck v4

**CLI / session:** Cursor agent CLI, logged in as [email redacted] (workspace task run in `/workspace/kudosurf/v4-work`; no separate one-line shell invocation — build via `python3 build_v4.py`).

**Model:** Composer (language model trained by Cursor).

**Confirmation:** I (this Cursor agent CLI session, [email redacted]) wrote all copy and built the deck. I did not use Gemini, Claude CLI, Codex, or Fable.

**Output:** `/workspace/kudosurf/v4-work/Kudo Surf x Oren Elimelech – 60-day free pilot v4.pptx`

**Build script:** `/workspace/kudosurf/v4-work/build_v4.py` (palette, fonts, photos, and layouts from `/workspace/kudosurf/deck/build.py`).

**Renders:** `/workspace/kudosurf/v4-work/renders/slide-01.png` … `slide-11.png` (LibreOffice PDF export + `pdftoppm` at 150 DPI; visual check for overflow/contrast).

**ORIGINAL base (unchanged):** `/workspace/kudosurf/v4-work/Kudo Surf x Oren Elimelech – 60-day free pilot ORIGINAL.pptx`

---

## Slides (11 total — original 10 + one WSL slide)

| # | Kicker / title |
|---|----------------|
| 1 | **Cover** — 60-DAY FREE PILOT |
| 2 | **Siargao's visitors** |
| 3 | **After our talk — looking ahead** |
| 4 | **The idea · step 1 · week 1** — bot lead |
| 5 | **The idea · step 2 · if you want it** — newsletter agent |
| 6 | **The deal** |
| 7 | **How we measure** |
| 8 | **Costs, honestly** |
| 9 | **A free gift, pilot or not** |
| 10 | **WSL · public research only** |
| 11 | **Next step** — integration plan |

Original slide order through slide 9 is preserved; WSL is inserted before the close (slide 11).

---

## What changed vs the ORIGINAL deck (slide by slide)

### 1. Cover
- **Kept:** Logo, shop photo, “60-DAY FREE PILOT”, “Kudo Surf x Oren Elimelech”, “More repeat sales, set up once, no risk to you”, “KS Boardriders · Cloud 9, Siargao”.
- **Added:** Goal line (high-ticket boards, no extra staff work) and a one-line plan (bot → newsletter → site quick wins → your call / WSL). Folded comment 2 here instead of a new slide.

### 2. Siargao's visitors
- **Unchanged:** Headline, 82% / 69% / 27–35% stats, body copy, sources, layout, surf image.

### 3. Questions
- **Was:** “First, a few questions for you” / “You know your customers best” + six pre-meeting questions (including “Would you add WhatsApp Business?”).
- **Now:** “After our talk — looking ahead” / “What else do you have in mind?” Intro mentions site gaps from the walkthrough (no WhatsApp on site, chat misses, shipping pages mismatch). Six forward-looking questions, each with a short note on what the answer changes. Numbered 01–06 grid unchanged.

### 4. The idea · step 1 (was: monthly newsletter)
- **Was:** “A monthly newsletter” + Shopify subscriber bullets + “No WhatsApp fees…” footer.
- **Now:** Business goal (sell more high-ticket boards). “One bot · WhatsApp and the site.” Board fit, stock, reminders, walk-ins, shop links. Three bullets: connect WhatsApp Business (never connected), short-stay visitors / competitors, minimal ops board + knowledge updates (dashboard folded in, not a new slide). kids.jpg layout kept.

### 5. The idea · step 2 (was: site chat + optional WhatsApp)
- **Was:** “Instant answers on your site + WhatsApp, if you want it” + price/size chips.
- **Now:** “Who researches and writes the newsletter each month?” Optional newsletter agent: topic research, voice from past issues, shop/news/swell/promo coverage, review by email reply, they still send from existing tool. No bot mention. rock.jpg layout kept.

### 6. The deal
- **Kept:** “Free for 60 days. No risk.”, two-column SURF layout, footer pilot name (via build pattern).
- **Updated:** Column headers back to **From me** / **In return** (original frame). Bullets expanded lightly for bot, optional drafts, access, and costs they pay. Timeline line under boxes: weeks 1–2 define/integrate/baseline, weeks 3–60 live pilot.

### 7. How we measure
- **Kept:** “Real numbers, not promises.”, numbered steps visual, “Then you choose” outcome, footer.
- **Updated:** Step 1 = weeks 1–2 define, integrate, baseline. Step 2 scorecard includes newsletter if used. Step 3 day 60 covers bot + newsletter. Grey box: **unique links** as the tracking method (not fake results). Removed separate “4” step number in the box (merged into tracking + then you choose text) — same intent as original step 4.

### 8. Costs, honestly
- **Kept:** Three-card layout, honest tone, closing line about asking before other costs.
- **Updated:** “My setup” card — I cover model/cloud for the showcase pilot (no invented figures). Newsletter card renamed to drafts; **removed** unverified “$1 per 1,000 emails” line. WhatsApp card no longer “optional” label — it's the lead channel.

### 9. A free gift, pilot or not
- **Kept:** All five numbered quick wins, doc link button, shop_n photo, black slide.
- **Added:** “I'll support them” for the web person (not paid custom site work).

### 10. WSL · public research only (new)
- Insights only from `/workspace/kudosurf/research/wsl-merch-ecommerce-brief.md`. Ends with goals question for ksboardriders / wslstore / post-CT. surf.jpg on the right (s7.png was a slide screenshot — not used).

### 11. Next step (was slide 10)
- **Was:** “Can I start with the newsletter next week?” + Shopify email access only.
- **Now:** “Integration plan, top to bottom” — five ordered steps (WhatsApp + site bot, baseline/pilot, site quick wins with web-guy support, optional newsletter after bot live, WSL scoped after goals). “To start” lists access and time. Contact block unchanged.

---

## Nine comments — what changed

1. **Business goals / bot lead** — Step 1 slide rewritten around high-ticket boards, detailed answers, shop links, WhatsApp + site one brain, competitor alignment, short-stay visitors, insights; minimal board mention on same slide.

2. **Summarise talk / plan** — Folded into cover (goal + plan) and questions intro (site leaks). No extra slide.

3. **Newsletter agent** — Step 2 slide; opens with who writes the NL; agent description; no bot line on that slide.

4. **Support staff / knowledge base** — Folded into step 1 third bullet (monthly or on demand updates, events/launches).

5. **Unified minimal board** — Same bullet on step 1 (stats, to-dos by role, staff notes; only what we provide).

6. **Questions already asked** — Slide 3 retitled and six new forward-looking questions with context notes.

7. **How we measure** — Weeks 1–2 integration/baseline clarified; unique links for bot + newsletter; newsletter in day-60 flow.

8. **Next step → integration plan** — Slide 11; site fix as support for web guy; what’s needed to start.

9. **WSL research slide** — New slide 10 from brief only; ends with goals question.

---

## Could not fully apply / needs Oren’s decision

- **Site leak list** on slide 3 is a short summary from `v2-work/web-findings.md`, not a fresh live audit (popup-over-chat not re-tested).
- **WSL slide** does not assert the owner operates global wslstore.com — brief says that remains a question; slide says so explicitly.
- **Shopify Email pricing** — left qualitative; did not re-verify per-email pricing before omitting the old $1/1k line.
- **Comment 2 “?” fourth plan item** — on cover as “your call on what's next — including WSL” rather than a literal “?” bullet.

---

## What I could not do

- Did not open Google Drive, resolve comments, or reply in Drive.
- Did not re-run PageSpeed or live chat tests on ksboardriders.com.
- Did not log into WhatsApp Business or verify Meta fee tiers.
- `CURSOR_MODEL` was not set in the environment; model name above is from the session system identity (Composer).
