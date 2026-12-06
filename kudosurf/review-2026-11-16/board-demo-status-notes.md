# Board-demo file inventory and status notes (assembled 16 Nov 2026, mechanical)

- Live demo URL: https://ks-board-demo.web.app
- Firebase project/site: ks-board-demo (Spark, no billing). Production [host redacted] was not used.
- Chatwoot Cloud account 197369. Inboxes: Messenger 156878, Instagram 156880, Website 156872, Email 156949, WhatsApp 156950.
- ks-board-demo git HEAD at assembly: 5ebe242 (QC16), master clean and in sync with origin.
- Earlier Fable board audit (`/workspace/kudosurf/board-demo/audit/fable-audit-2026-11-16.md`) was run against a git-archive of a62d981 and said NOT READY to enable sending. Nine commits landed after that audit (0dd0806 through 5ebe242), including a fix for the reply-draft carry-over must-fix, queued-reply expiry, delivery status, previous-tickets context, and further QC. This pack includes the audit plus the later git log. Sending was kept OFF in the QC briefs through QC10; no later BRIEF-QC11+ files were in /workspace/kudosurf/board-demo/ (QC11–QC16 exist as git commits only).
- Widget test page: /workspace/kudosurf/widget-test/index.html — a local HTML page loading Chatwoot Cloud widget SDK (website token redacted in this pack).
- Proof screenshots exist under board-demo/proof/ (signed in/out, themed, live intake, reply UI). verify-rest.json: allowlisted users could read 4 tickets; unauth Firestore 403; public signup denied; page HTTP 200.
- README.md in ks-board-demo may be partly stale relative to later QC (it still lists some "blocked/pending" and "out of scope" items that later commits and briefs moved). Prefer git log + audit + later briefs over the README where they disagree.
