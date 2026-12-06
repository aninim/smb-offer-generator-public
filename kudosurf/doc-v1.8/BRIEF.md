# Task: write Kudo Surf proposal v1.8 for James

You are the Claude CLI on Oren Elimelech's Claude Pro plan. You MUST run as Fable 5.2 (`--model claude-fable-5-2`). If you are not Fable 5.2, stop and say so. Do not use Opus, Sonnet, Haiku, or any other model.

Do not use tools. Do not browse the web. Do not invent numbers, prices, stock, sources, or findings. If a figure is missing, leave it as a placeholder or omit it. Do not add new claims beyond the live v1.7 text and the instructions below.

## What to write

A complete, clean, James-facing proposal in Markdown, ready to send as a Google Doc titled **Kudo Surf — proposal for James**. This is v1.8.

Start from the current v1.7 text in the pack (`PROPOSAL.md`). Keep the same voice and the same section headings, in this order, with one new section added:

Title; Byline (keep 14 November 2026 and the Greenhouse meeting on 12 November); Summary; What I saw; What I propose; **Surfboard lead flow** (NEW); How the pilot works; What we measure; Costs; What I need from you; Next steps; Appendix: a short look at your e-shop and the WSL collection.

Write in first person as Oren ("I", "I connect it"). Address James as "you". Warm, plain, direct, BS-free. No marketing slogans. No AI-isms. No commentary to Oren in the output. No empty headings. No strikethrough. No author notes.

v1.7 is 2,497 words. v1.8 may be a little longer because of the new section, but the total must be at most about 2,800 words. Trim elsewhere so the new section fits. Every paragraph earns its place. Each point appears once.

Reply with the revised proposal only. No preamble, no notes, no list of what you changed.

## Apply all of these changes

### A) Add a section: Surfboard lead flow

Write it in full, but tight. This is the main addition. Place it after **What I propose** and before **How the pilot works**. It is how the surfboard part of the bot works, not a fifth product. Keep the "Four things" in What I propose.

Say plainly, in this section, that this lead flow was not tested in the 16 November demo and will be built and tested in the pilot. Add it to the unbuilt list in How the pilot works (alongside the bot, the missed-questions list, the waitlist, the scorecard, and outcome marking). Go-live is still when those pieces are ready and the access check is done. No promised calendar dates beyond the existing [date] placeholders.

Cover all of the following, once, without padding:

- **Trigger.** Board-intent signals on any channel: site chat, WhatsApp, Messenger, Instagram, and email. A person asking about a surfboard, scanning a rack QR, or tapping "Ask about this surfboard" starts this flow.
- **Answer while warming up.** The bot answers what it can (stock, models, price ranges, consignment, repairs) while naturally asking warm-up questions, a few at a time, never like an interrogation. The questions to cover, over the conversation not all at once: skill level; board type and size; height and weight; budget; new vs used or consignment; dates on the island or in Siargao; when they could visit the shop; preferred contact; and name.
- **Lead record.** What the dashboard / inbox ticket captures from that conversation, plus a hot / warm / cold score with simple, plain rules. Do not invent percentages or conversion rates. Keep the rules honest and short, for example: hot if they can visit soon and enough fit details are known; warm if they are interested but a visit or some details are still open; cold if they are only browsing, a long way off, or there is no fit yet.
- **Hand-offs.** Three paths only: (1) a shop visit, with a suggested time and a short note for staff; (2) staff follow-up, within the Meta 24-hour messaging window, or with a WhatsApp template if that window has closed; (3) a waitlist or back-in-stock sign-up if there is no fit right now. Staff still close the sale, in person, in the shop.
- **Staff follow-up and outcomes.** Short steps for staff, and outcome marking on the ticket: visited, bought, lost, and why. This is how surfboard-sale lift is measured. Do not invent a lift figure.
- **Sample.** A short bot exchange, 3 to 5 lines. No invented prices, no invented stock, no invented board models. You may use a generic mid-length / size question. Do not quote the PHP 61,500 Seaside Fish as if it is in this sample conversation unless the customer mentions it, and even then do not invent availability.
- **Offerings.** Only what KS actually sells: boards, consignment, gear, and repairs. No surf lessons. No rentals as an offering. The existing one-line question to James about whether he would want to offer rentals may stay in "What I need from you", as an idea only.

Tighten the existing "The bot qualifies, your staff close" bullet, the Summary line about collecting a warm lead, and any waitlist mention so they point to this section instead of repeating it.

### B) All-channel auto-answer

In the Summary and in **§1 One bot, one inbox**, use this wording (you may split it across two adjacent sentences, but keep the meaning exact):

"The same bot auto-answers prepared Q&A on site chat, WhatsApp, Messenger, Instagram and email. Staff see a conversation in the inbox only when the bot can't answer or the customer asks for a person."

Also note, once, that WhatsApp, Messenger, Instagram, and email auto-answers are documented in Chatwoot but will be tested in week 1. Do not claim they were live-proven in the demo. The site chat path is the one already shown.

Update the one-inbox channel list everywhere so it is: site chat, WhatsApp, Messenger, Instagram, and email.

### C) Add Instagram DMs back

Instagram DMs are in the offer again. The shop's Instagram is ks.boardriders.surf.shop, with about 12,000 followers. Connecting it uses the same Meta access as Messenger, at no extra cost to us (Oren's fee / the one inbox seat). Meta message fees, if any, still sit on the shop's bill, as with WhatsApp and Messenger.

In week 1, ask for Meta asset access to: the WhatsApp Business account, the Facebook page, and the Instagram professional account linked to that page. Remove the v1.7 line "Not Instagram."

### D) Keep everything else from v1.7

Keep the 60-day no-fee pilot; "No fee, switch off any time"; Oren covers AI and cloud during the pilot, including the one inbox seat in the shop's name; James pays Meta message fees (quote the same confirmed Philippines rates already in v1.7; do not invent a monthly total); staff close in person; one QR per rack to the site surfboards page with shop chat open, not WhatsApp; WhatsApp QRs only on the door and till; the week-1 WhatsApp coexistence verify and the 14-day app-open note; Chatwoot replacing Shopify Inbox, with theme or GTM access; no board-send in the offer; no "low season" claim; "shop" vs "Greenhouse" used consistently; [date] placeholders; the short WSL/e-shop appendix with the 11/12 November facts; contact after Next steps and before the appendix: [phone redacted] and [email redacted]; the existing rentals-as-an-idea question to James; no lessons.

Do not add competitor names, fulfilment-abroad offers, or new costs. Do not apply other review fixes except as listed above, or by deleting leftover repetition.

## Output

The full proposal in Markdown only. No preamble, no notes, no list of what you changed.
