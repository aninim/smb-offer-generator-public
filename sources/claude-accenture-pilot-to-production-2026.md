# Deploying AI from pilot to production — working notes

**Authors:** Anthropic (Claude for Business) with Accenture  
**Guide PDF created:** 12 September 2026  
**Public article:** [claude.com/resources/articles/deploying-ai-from-pilot-to-production](https://claude.com/resources/articles/deploying-ai-from-pilot-to-production)  
**PDF:** [assets.claude.com PDF](https://assets.claude.com/0d69a04dfb7b9c9d405655d8c1a20c3b8ff95180.pdf)  
**LinkedIn post (entry point):** [Accenture share on pilot vs production](https://www.linkedin.com/posts/a-successful-pilot-doesnt-guarantee-a-successful-share-7528189273892773888-WVt-/)

## Why a winning pilot may not scale

Pilots often run on curated data, protected budgets, narrow scope, and teams picked for enthusiasm—not the same conditions as day-to-day operations. They also sidestep the people who will own the system later. Success in a demo window is a weak predictor of success at scale unless governance, ownership, economics, and real staffing are designed into the pilot itself.

## Seven considerations (guide order)

| # | Topic | Phase in guide |
|---|--------|----------------|
| 1 | Strategic objectives, ROI, and ownership | Pre-pilot |
| 2 | Data readiness and integration | Pre-pilot |
| 3 | Infrastructure and architecture | Pre-pilot |
| 4 | Security, compliance, and trust | Pre-pilot |
| 5 | Organizational readiness | Pilot → production |
| 6 | Governance and risk management | In production |
| 7 | Scale and evolution | In production |

## Ideas we borrow for SMB pilots (not a CIO playbook)

- **Four-part job definition:** defined user, task, output, measurable quality threshold—before measured days start.
- **Lightweight cost model pre-pilot:** API and tool fees, review time, maintenance; revisit before rollout.
- **Four-tier oversight (enterprise framing, SMB translation):** (1) automated for low-risk internal use, (2) sampled checks on routine customer answers, (3) human review before binding or outbound sends, (4) advisory—AI suggests, human decides on high-stakes cases.
- **Named ownership:** Accenture Tokenomics, September 2026—42% of organizations rely on shared IT and finance accountability with no single owner for AI costs and outcomes. Pulse of Change, July 2026—only 23% of C-suite leaders report sustained enterprise-wide AI impact.
- **Representative conditions:** last weeks of the pilot with normal staff, not a protected demo team.
- **Metrics beyond model vanity:** exception wait time, reviewer gaps, net benefit after review and fees.

## Lessons applied in our SMB offer skill

- Client owner signs a one-line success bar before the measured window.
- Listed sources (FAQ, prices, hours, policies) each have a named owner.
- Exception capacity estimated using the same “% reviewed × volume × minutes” logic at shop scale.
- Tiered oversight: sample routine; review binding, outbound, and high-stakes; hand off when unsure.
- Track wait time and reviewer availability, not only automated answers.
- Net hours or money saved after review and Meta/tool costs; small samples, labelled assumptions.
- Named owner for wrong answers later and for the rule files the bot may use.
- Post-pilot handover or full removal spelled out.

## LinkedIn discussion (not in the PDF)

A comment on the LinkedIn post (not a figure from the official guide) observed that if even 2% of 50,000 cases per day need 10 minutes of human review, that is roughly 167 reviewer-hours per day—why tiered oversight and realistic capacity matter before scale. We use this only as an illustration when sizing SMB review load.

---

*This file is a short working summary with attribution. The authoritative guide is at the URLs above; do not treat this as a substitute for the full PDF.*