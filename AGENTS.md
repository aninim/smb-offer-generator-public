# SMB offer generator

- The playbook is `SKILL.md` (6 stages); the map and commands are in `README.md`. Read both before changing either.
- `SKILL.md` is also the text of the bots' "SMB AI agent offer" skill. Keep it self-contained (no "see file X" for anything a bot needs), and tell Oren when it changes so the bots' copy is re-synced.
- Use `.venv/bin/python`. Any change to `board/template.html` must keep `tools/compare_board.py` printing IDENTICAL for Greenhouse.
- Prices live only in `deck/pricing.py`. Every number in a deck or film traces to the profile or `pricing.quote()`.
- On-screen copy: sample data, roles not real staff names (list names to hide in `research.doNotShow`), staff send every reply, never "perk", unverified = "to confirm". `tools/check_profile.py` enforces what it can.
- Run `.venv/bin/python -m unittest discover -s tests` before committing; `SMB_FULL_TESTS=1` adds the browser checks.
- Add-ons, their leaks, proof metrics and monitor checks live in `catalog/addons.json`; prices never go there.
- Policy: we reply to customers, never marketing pushes; Meta fees are always the owner's; production runs on Chatwoot until 2–3 clients.
- `profiles/*/out/` is generated and git-ignored.
