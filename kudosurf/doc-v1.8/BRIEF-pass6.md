# Task: correct the WhatsApp coexistence line in v1.8

You are the Claude CLI on Oren Elimelech's Claude Pro plan. You MUST run as Fable 5.2 (`--model claude-fable-5-2`). If you are not Fable 5.2, stop and say so. Do not use Opus, Sonnet, Haiku, or any other model.

Do not use tools. Do not browse the web. Do not invent numbers, prices, stock, sources, or findings. Use only the verified facts below.

## What to do

The pack is the current v1.8 draft (2,787 words). Keep the same voice, section order, and all content except the WhatsApp coexistence bullet in §1 (the bullet that now says "Meta left the Philippines out when it launched that option"). Word cap: at most about 2,800 words. If the new wording is a little longer, trim a few words nearby, not the lead-flow entry points.

Reply with the full revised proposal in Markdown only. No preamble, no notes, no list of what you changed.

## Verified facts (live Meta and Chatwoot docs, checked 16 November 2026)

- Today the Philippines IS supported for WhatsApp Business app coexistence. Meta changelog, 23 October 2025: "The following countries/regions are now supported for Coexistence… Philippines…" No later removal found. Source: https://developers.facebook.com/docs/whatsapp/business-platform/changelog/
- At launch it WAS excluded. Meta blog, 19 March 2025: "This will be a global rollout excluding businesses in India, UK, EEA, Turkey, Japan, Nigeria, Australia, Philippines, South Korea, South Africa and Russia." Source: https://developers.facebook.com/blog/post/2025/03/19/introducing-api-solutions-for-whatsapp-business-users-launched/
- Do not leave the old line as the main claim: it is historically true but misleading now, because it reads as if the Philippines may still be left out.
- 14-day rule is still accurate: Meta documents `PRIMARY_INACTIVITY` as the primary device inactive for approximately 14 days. Source: https://developers.facebook.com/documentation/business-messaging/whatsapp/embedded-signup/onboarding-business-app-users/
- Documented fallbacks if coexistence / signup is not available for this number: (a) add a new number on the Cloud API; or (b) delete the WhatsApp Business app account and register that same number on the Cloud API (the phone app then stops working on that number, and chat history is not kept). Chatwoot coexistence works through Quick setup with Meta, not the manual/Twilio path.
- Still confirm in week 1 for James's specific number (eligibility is not verified until signup is tried).

## Replacement (plain words, tight)

Rewrite that one WhatsApp bullet so a reader learns: Meta now lets one number work in both the phone app and the inbox in the Philippines (added 23 October 2025); the plan is to connect the shop's existing number and keep the app working alongside the inbox; open the app at least about every 14 days; we confirm this for your number in week 1; if signup blocks it, the fallback is a new Cloud API number, or moving this number onto the API after removing it from the Business app (the phone app then stops working on that number).

Do not mention the March 2025 launch exclusion in the proposal (it is background only). Do not add source URLs to the proposal. Do not change the four lead-flow entry points, the auto-answer wording, Instagram, costs, appendix, or the contact line ([phone redacted] and [email redacted]).
