# Task: verify live WhatsApp links, then finish Kudo Surf proposal v1.8

You are the Claude CLI on Oren Elimelech's Claude Pro plan. You MUST run as Fable 5.2 (`--model claude-fable-5-2`). If you are not Fable 5.2, stop and say so. Do not use Opus, Sonnet, Haiku, or any other model.

You MAY use tools only to (1) fetch public pages on ksboardriders.com and kudosurf.com, and (2) write the two output files named below. Do not browse other sites except to follow links on those two domains. Do not edit any Google Doc, Gmail draft, or any file outside /workspace/kudosurf/doc-v1.8/. Do not send anything. Do not invent a phone number.

## Step 1 — live site check (do this first)

Oren's claim: ksboardriders.com has no WhatsApp link anywhere, so a prospect on the move cannot reach the shop in real time.

Verify this on the LIVE site today, not from memory or from the proposal. Check at least:

- The homepage header and footer: https://ksboardriders.com/
- The contact page (find it from the site nav or footer)
- At least one product / surfboard page (find a current surfboard or product URL from the site)
- Also check https://kudosurf.com/ (same shop) homepage header/footer, and follow to its contact and a product page if the domain serves a site

Search page HTML and visible UI for any of: wa.me, api.whatsapp.com, whatsapp.com/send, WhatsApp click-to-chat, a WhatsApp icon or button, "WhatsApp" in a href or widget. Check header, footer, contact, and product pages carefully.

Write a short findings file to `/workspace/kudosurf/doc-v1.8/wa-site-check.md` with:
- The date/time of the check (Asia/Manila)
- Each URL you fetched and whether it returned a page
- Every WhatsApp-related link or button you found (quote the href or say "none on this page")
- A one-line verdict: CONFIRMED no WhatsApp link, or FOUND, with the URL(s)

Be factual. If a page is blocked, login-walled, or fails to load, say so and do not guess.

## Step 2 — write the proposal

Start from the pack draft (v1.8 pass 2, 2,788 words). Keep the same voice, section order, and all required content. Word cap: at most about 2,800 words.

**If the verdict is CONFIRMED (no WhatsApp link):**
Add one short quick-win line, not a new section. Best place: in **4. A free quick-wins list for your web guy**. The line: a click-to-chat WhatsApp button (a wa.me link) on the site header and product pages, so a prospect on the move can reach the shop in real time; that chat feeds the same bot and the surfboard lead flow (once WhatsApp is connected). Do not invent the shop's WhatsApp number. Do not add a third in-shop QR: door and till remain the only two WhatsApp QRs in the shop; this is a site button. You may also tighten the "No WhatsApp link anywhere on the site" bullet in What I saw so it still holds and briefly points to this fix, without repeating it. Trim a few words elsewhere if needed so the total stays at or under about 2,800 words.

**If the verdict is FOUND (there is already a WhatsApp link):**
Do not add that quick-win line. Keep the proposal otherwise as in the pack. If the live site now has a WhatsApp link, correct the "No WhatsApp link anywhere on the site" bullet so it is not false. Write the URLs you found in the findings file. The proposal should not claim a gap that is not there.

Do not add any other new claims. Do not drop: the exact auto-answer wording in the Summary and §1; Instagram DMs (ks.boardriders.surf.shop, about 12,000 followers, same Meta access, no extra cost to Oren's fee or the inbox seat); the full Surfboard lead flow (not tested on 16 November, built and tested in the pilot; trigger, warmup questions, hot/warm/cold, three hand-offs, outcome marking, 3-5 line sample with no invented prices or stock); unbuilt list before go-live; 60-day no-fee pilot; Meta Philippines rates as already written; Chatwoot / theme or GTM; WhatsApp coexistence verify and 14-day app-open; rack QRs to site chat; contact line [phone redacted] and [email redacted]; [date] placeholders; appendix facts; rentals only as an idea to ask James; no lessons.

## Output files

1. `/workspace/kudosurf/doc-v1.8/wa-site-check.md` — the findings
2. `/workspace/kudosurf/doc-v1.8/PROPOSAL.md` — the full proposal in Markdown, no preamble, no notes

In your final reply, print only: the verdict line, the proposal word count, and whether the quick-win line was added.
