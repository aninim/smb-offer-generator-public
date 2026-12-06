# Kudo Surf deck v6: report

**CLI invocation:** `claude -p --model opus --dangerously-skip-permissions --add-dir /workspace/kudosurf` (read from the parent process command line in this session, so this is the actual invocation).
**Model:** alias `opus`. I am Claude Opus 5.5, full model id `claude-opus-5-5`.
**Confirmation:** I ran as Opus, not Sonnet. No Sonnet, Fable, Cursor, Gemini or Codex was used. I did all copy, layout and slide building in this session.

## Output
- Deck: `/workspace/kudosurf/v6-work/Kudo Surf pitch v6.pptx` (13 slides, 13.333 x 7.5 in)
- Build script: `/workspace/kudosurf/v6-work/build_v6.py` (python-pptx only). `render.sh` rebuilds and re-renders.
- PNG renders: `/workspace/kudosurf/v6-work/renders/slide-01.png` … `slide-13.png` (soffice → PDF → pdftoppm, 150 DPI)
- The v5 base file and the v5 work folder were not changed. No Drive comments were resolved or replied to.

## Starting point
The Drive export of v5 differs from the local v5 build. Oren had reordered the slides (bot 4, newsletter 5, quick wins 6, board 7, support 8, questions 9, deal 10) and edited wording on most slides. v6 keeps **his order and his wording**. It uses the v5 builder for layout, palette, fonts, margins, header and footer. Page numbers are now correct (the export still showed the old v5 numbers).

Small fixes to Oren's live edits (typos only):
- Slide 2 subtitle: "can cost in board sales" → "can cost board sales"
- Slide 8: "support your stuff" → "support your staff"
- Slide 9: "your/ team's" → "your team's"
- Slide 5: "last minute" → "last-minute"
- Slide 10: removed a trailing comma
- Slide 12: "Public sources only. ." → "Public sources only."

## Slides, in order
1. **Cover.** 60-day free pilot. "Helping you sell more boards." Set up once. No risk to you.
2. **What we found, and the plan.** Findings in four short cards: site, shop, chat and bot, newsletter. Then the goal band and plan 1–4.
3. **Most are Filipino. A third come back.** Visitor figures and sources, unchanged.
4. **One bot to help you sell more boards.** Goal, what you gain, and one brain on WhatsApp Business and the shop chat.
5. **Who researches and writes your monthly letter?** The newsletter agent, unchanged.
6. **Site quick wins, yours to keep.** Five gifts and the link to the full list, unchanged.
7. **One simple board for what I provide.** Stats and health, intake (external tickets), to-dos by role (internal tickets). Layout sketch only.
8. **I monitor the system and support your staff.** Monthly and on demand, events and launches, every week, and the monthly report.
9. **What else do you have in mind?** Four questions about what comes next.
10. **Free for 60 days. No risk.** What you get, what I need, what stays on your bill.
11. **Real numbers, not promises.** Timeline and how a sale is tracked.
12. **What I found about WSL and the shop.** Three public-source insights, ending on "What are your goals here?"
13. **Integration plan, top to bottom.** Six steps, starting with "Validate access", plus "What I need to start" and contact details.

## The four comments

| # | Comment (short) | What changed |
|---|---|---|
| 1 | "change the 'sell more boards'… too direct and promising" | **Cover:** "Sell more boards." → "Helping you sell more boards." **Slide 2 goal band:** "Sell more boards." → "Help you sell more boards." (still labelled "The main goal"; "Minimal extra work for your staff" kept). **Slide 4 title:** "One bot to sell more boards" → "One bot to help you sell more boards". **Slide 4 goal:** "Sell more high-ticket boards" → "Aimed at more high-ticket board sales". I checked the whole deck and found no other uses of the phrase. "Real numbers, not promises" on slide 11 was kept because it already says the same thing. |
| 2 | Board: remove handover; add site/bot/NL health and stats; internal to-dos like Greenhouse tickets; email/site-bot/WA-bot intake as tickets answered on time; remove or merge Notes | Slide 7 now has three cards. **Stats and health:** health tiles for Site, Bot and Newsletter (grey placeholder dots, no status shown). Stats: conversations and top questions, boards people look for, newsletter opens and clicks, sales from the unique links. "Handoffs to staff" is gone. **Intake (external):** Email, Site bot and WhatsApp bot, each shown as a ticket row. The card says "Every message gets an owner and a timely reply" and "A live inbox, not just a number" (from the strong part of the WhatsApp memo). **To-dos by role (internal):** ticket rows with an owner: Fill knowledge gaps (Staff), Approve the newsletter (Owner), Approvals and blockers (Owner), System requests (Me). **Notes** merged: "Staff and owner notes live on each ticket." No separate Notes column. The subtitle still says it is not for running the shop. The footer line says it is a layout sketch, not a screenshot, with no numbers until the pilot. |
| 3 | "add: the site/shop/bot/newsletter findings in short. dont guess anything" | Slide 2's six leak cards became four area cards, so the findings sit on the second slide without adding a slide. The subtitle gives the source and dates (public site and shop, 11–12 Nov). **Site:** FAQ link opens the Terms page. Five numbers, three emails, no hours. Mobile score 40 of 100, popup over the chat (11 Nov lab test). **Shop:** strongest online shop seen in Siargao. Pesos, cash on delivery, free PH shipping. Shipping pages disagree, and overseas buyers are sent to kudosurf.com. **Chat and bot:** no bot running yet, so no bot results. Chat asks for sign-in, 3 of 8 answered (11 Nov test). No WhatsApp link on the site. **Newsletter:** signups collected through the footer and a 10% popup. The 10% does not include surfboards. Sends and results can't be seen from outside. Every line comes from `web-findings.md` or `quickwins.md`. No new scores or metrics. |
| 4 | "access is repeating. point 1 should be more general like validate access to tools" | **Slide 13 step 1** is now "Validate access: we check together that every tool connects, before anything goes live." It names no tools. The **"What I need to start" panel** names the tools once ("Access to your tools: WhatsApp Business, Shopify, and your newsletter tool if you take it"). The separate "The WhatsApp account" item was removed because it repeated WhatsApp. "A little time" now reads "Your shop info, and short feedback every 2 weeks." **Slide 10** now says "Access to the tools we use" with no list, so the tool names appear once, on the close. |

## Optional WhatsApp memo: what I used and left out
- **Used (strong-sourced):** Slide 4 says "Most Israeli and many European visitors already use it" (Israel 99% of adults; Spain about 91% and Italy about 90% of internet users). Slide 7 says "A live inbox, not just a number."
- **Left out:** all percentages on slides, the Australia, US and Korea figures, the vendor and case-study conversion numbers, and everything in "Weak or unsourced numbers". I also left out "keep Messenger for locals". The memo supports that Messenger is the local channel in general, but nothing in the sources says KS uses Messenger, so the claim would be a guess about the shop.

## Needs Oren's decision / flags
- **No source confirms a monthly newsletter send.** `web-findings.md` says the check "cannot see whether a monthly send went out." The findings card only says signups are collected and sends and results can't be seen from outside. Slide 5 still says "your monthly letter", as in v5 and from your own comments. Confirm this is right.
- **Bot and newsletter performance:** none exists (nothing is running), so none is shown. The board's health and stats are labels only.
- **Leak cards replaced by area cards on slide 2.** All earlier leak facts are still there, but the wording is shorter, and "Popup and mobile" and "Mixed contact numbers" are now lines in the Site card. If you'd rather keep slide 2 exactly as James saw it, the findings could go on their own slide instead (that would make 14 slides).
- **Not re-confirmed in the 12 Nov check:** the 11 Nov chat test (3 of 8) and the 40/100 mobile score. Both come from the 11 Nov notes and are dated on the slide.
- **Intake rows** show "Ticket" and to-dos show the owner role. "Me" means Oren. Change these labels if you prefer names.
- Carried over and still unconfirmed from v5: "15 minutes every 2 weeks", the case study, contact details, and "Weeks 3–8".

## Not done or limited
- No Drive upload and no change to the Google deck. This is a local file only.
- No new site checks. Findings use only the existing source files.
- Rendered in LibreOffice only. Archivo and Montserrat are installed here. On a machine without them, PowerPoint or Slides will substitute fonts and line breaks may shift.
- The quick-wins link reuses the v3 doc URL and was not re-checked.
