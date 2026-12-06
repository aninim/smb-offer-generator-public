# BRIEF: Kudo Surf test/demo board — BUILD PLAN only
CLI: Cursor agent CLI (`agent -p --trust`), model auto. Do this work yourself. Write the plan; do not ask questions.

## Goal
Write a BUILD PLAN (plan only — no code, no deploys, no git writes, no PRs, no live changes) for a Kudo Surf test/demo built on a *version of the Greenhouse board*.

Save the plan to exactly:
`/workspace/kudosurf/board-demo/PLAN.md`

If that directory is missing, create it. Overwrite PLAN.md if a stub exists.

## What "Greenhouse board" means
This is the venue live board in repo `aninim/board` (Firebase project `[host redacted]`), NOT the Greenhouse recruiting plugin. Do not propose installing that plugin.

A local read-only clone already exists at `/workspace/consol-board` (origin https://github.com/aninim/board.git). Use it. Do not modify that clone (no checkout, no commits, no file writes inside it). If you need a fresh copy, clone read-only with `env -u GITHUB_TOKEN -u GH_TOKEN gh repo clone aninim/board /tmp/aninim-board` and leave it unused after reading. Do not push, force-push, or deploy anything.

Deploys of the real board go only through `scripts/deploy-guard.cjs`. The demo must never target the production board or the production Firebase project `[host redacted]` for writes.

## Context (read these; do not copy secrets if any appear)
- KS proposal owner-view (item 3) and pilot scorecard: `/workspace/kudosurf/doc-v1.7/v1.6-live.md`
  Item 3: an owner view. Messages from email, site chat, and WhatsApp become tickets (owner, timely reply, optional follow-up). Short internal to-dos optional. Scorecard every 2 weeks. Tickets plus tracked links feed the metrics.
- Chatwoot test notes: `/workspace/kudosurf/research/chatwoot-test.md`
- Meta messaging rules: `/workspace/kudosurf/research/meta-messaging-rules.md`
- Chatwoot cost validation: `/workspace/kudosurf/research/chatwoot-cost-validation.md`
- Broader KS context: `/workspace/kudosurf/doc-v1/CONTEXT.md`
- Greenhouse board feature list (film, source-backed): `/workspace/video/board-film/GREENHOUSE-FEATURES.md`
  Note: Greenhouse's five channels include Email, WhatsApp, Instagram, Bookings, Website. For this Kudo Surf demo, Oren requires intake from **email, WhatsApp, Messenger, and Instagram**. Site chat may still appear (it is in the proposal) but the four named channels are mandatory. Bookings/letsbook.me is a Greenhouse-venue feature — do not treat it as a KS requirement.
- Board repo (read-only): `/workspace/consol-board` — especially README, PLANNING, docs, hosted/BOARD-FIRESTORE.md, firestore rules/shape, and how tickets/cards are modeled today. Adapt; do not assume the venue schema is the final KS schema.

## Inbox hub for the test
Chatwoot Cloud, account 197369, dashboard https://app.chatwoot.com/app/accounts/197369/dashboard, being upgraded to the Startups plan ($19/mo; payment may still be in progress — plan as if Startups is the target, note the current-state risk if the upgrade is not confirmed).
Login identity is Oren's work email; do not write passwords, tokens, or vault refs into PLAN.md.
Test assets:
- Facebook Page: [page redacted] (live Page — real DMs will show in the test inbox; call this out as a risk)
- Instagram: [handle redacted] (Professional, linked to that Page) for the Messenger/IG test
- Meta's test WhatsApp number (note limits)
- An email inbox in Chatwoot
- Website widget is useful for site-chat intake but is not a substitute for the four required channels

## What the plan MUST cover (keep tight and plain, no sprawl)
1. **Data shape first.** A ticket/conversation record and the fields the board shows (channel, contact, status/owner, timestamps, last message, labels/outcome, scorecard-relevant flags). Map from Chatwoot conversation/contact/message fields into the board/Firestore shape. Say what is reused from the Greenhouse board and what is new for KS.
2. **Intake path per channel.** Email, WhatsApp, Messenger, and Instagram: how a message in Chatwoot becomes a card on the demo board (webhooks or API into Firestore). Include site chat if it is cheap to add. One shared ingest path, not four one-offs.
3. **Demo isolation.** A separate Firebase target or site — never the prod board, never write to project `[host redacted]`. Name a concrete isolation approach (new Firebase project, or a demo site/hosting target + demo Firestore) and how deploy-guard stays out of the way / still governs any later real deploy.
4. **Seeded demo data vs live test messages.** What is preloaded for a walkthrough, vs what arrives live from the four channels during a test. How they are tagged so they do not get mixed up.
5. **Scorecard view.** What the pilot scorecard shows (from the proposal) and how the board surfaces it. Keep it a view on ticket data, not a second system.
6. **Build steps as small PR-sized chunks.** Each chunk has a test/verification step. QC reviews before every merge. No merge without QC. No production deploy in this plan (demo only). Name likely branches/PRs at a high level against `aninim/board` or a clearly called-out fork/worktree — but this document is a plan, not a license to open PRs now.
7. **Open risks.** At least: Meta app review, the live [page redacted] Page (real customer/friend DMs in the test inbox), WhatsApp test-number limits, Chatwoot Startups upgrade still in flight, Captain/AI availability, email inbox setup, secrets handling (env files only, never in the plan or the repo).
8. **A short demo script.** A walkthrough Oren (or James, later) can follow: seed the board, send one test message on each of the four channels, show tickets landing, assign/reply/mark outcome, show the scorecard. Keep it to a short sequence, not a screenplay.

## Constraints
- Plan only. Do not write application code, do not edit the board repo, do not deploy, do not send messages, do not touch Chatwoot or Meta, do not spend money, do not create PRs or issues.
- No secrets in PLAN.md (no passwords, tokens, API keys, vault refs, card numbers). If a source file has a secret, do not copy it.
- Do not mention or use Codex or Fable. Do not install anything heavy.
- Tight and plain. Aim for a readable plan a busy owner can scan: short sections, lists, no essay, no marketing language, no "as an AI".
- End the plan with an "Open questions for Oren" section if any decision is blocked (Firebase target name, whether to fork vs branch, whether the live Page is acceptable for the IG/Messenger test, email address to use for the Chatwoot email inbox, etc.). Only real questions.

## Done
Write `/workspace/kudosurf/board-demo/PLAN.md`. Print a 3-line summary, the absolute path, and the open questions, then exit.
