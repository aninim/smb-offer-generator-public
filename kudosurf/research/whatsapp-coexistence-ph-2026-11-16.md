# WhatsApp Business app coexistence — Philippines check

Checked: 16 November 2026, 4:34–4:36 PM Asia/Manila
CLI: Cursor agent CLI `agent --model auto` (2026.11.13-eacade1), session `a3355f57-1caa-4fab-89ec-379533ae02a4`
Model reported: Composer (Auto / Cursor agent router)
Read-only. Live Meta and Chatwoot docs.

## Result

Verifying the coexistence claim against Meta and Chatwoot live docs. Gathering URL pointers from local notes, then fetching the official pages.Fetching Meta launch/coexistence docs and Chatwoot pages live.Checking Meta's changelog and the coexistence doc for the 14-day rule, country list, and migration fallback.1. **Yes.** Meta changelog (23 Oct 2025): “The following countries/regions are now supported for Coexistence… Philippines…” — no later removal found; coexistence guide has no PH exclusion. https://developers.facebook.com/docs/whatsapp/business-platform/changelog/ (last fetched 16 Nov 2026).

2. **Yes.** Launch blog **19 Mar 2025**: “This will be a global rollout excluding businesses in India, UK, EEA, Turkey, Japan, Nigeria, Australia, Philippines, South Korea, South Africa and Russia.” https://developers.facebook.com/blog/post/2025/03/19/introducing-api-solutions-for-whatsapp-business-users-launched/ (changelog first noted coexistence 11 Feb 2025 without a country list).

3. **Fallback (Meta):** keep app via partner coexistence onboarding; or delete the Business-app account and register that number on Cloud API (history lost; app unusable on that number until Cloud API deregister); or add a **new** API number. Chatwoot: coexistence only via Quick setup with Meta; Manual/Twilio = no app coexistence. https://developers.facebook.com/documentation/business-messaging/whatsapp/solution-providers/migrate-existing-whatsapp-number-to-a-business-account/ (Updated Jun 16, 2026); https://www.chatwoot.com/hc/user-guide/articles/1791465157-2-choose-how-to-connect-whats_app (Last updated Oct 20, 2026).

4. **Yes.** `PRIMARY_INACTIVITY` = “primary device inactive for approximately 14 days.” https://developers.facebook.com/documentation/business-messaging/whatsapp/embedded-signup/onboarding-business-app-users/ (last fetched 16 Nov 2026).

5. Meta now supports WhatsApp Business app coexistence in the Philippines (added 23 Oct 2025), so we can connect the shop’s existing number and keep the phone app working with the inbox; open the app at least about every 14 days so the link stays up.

6. If signup still blocks this number, fallbacks are a new Cloud API number, or moving the existing number onto the API after deleting it from the Business app (that ends app use on that number and drops chat history unless we use coexistence).

7. Unverified: live Embedded Signup success for James’s specific PH number (activity/eligibility); Meta’s coexistence page itself no longer publishes a country list.

8. Composer (Auto / Cursor agent router).
