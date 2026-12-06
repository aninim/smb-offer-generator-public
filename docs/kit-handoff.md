# Claude Code brief: finish the SMB pitch kit

> **Status, 28 Nov 2026.** The kit was folded into `smb-offer-generator` as stage 3 ("Prescribe & build") of the flow in `SKILL.md` (6 stages since flow v2; see `docs/PRD.md`), instead of a separate `smb-pitch-kit` repo. Steps 1–7 are done. Step 7 ran on Kudo Surf (`profiles/kudosurf/`), the first shop build. The original brief follows, with the checklist updated.

## Goal
Turn the Greenhouse work into a repeatable kit: business footprint → **board** → **film** → **offer deck (Google Slides)**, driven by one `business-profile.json` per prospect, with three Claude Code skills in `.claude/skills/`.

## Already built and tested (don't redo)
| Part | State |
|---|---|
| `board/template.html` + `board/build_board.py` | Done. Greenhouse rebuilt from its profile is **pixel-identical** to the delivered board in pilot, full, events and open-card views, with no page errors. The theme recolours to any brand's bg/band/accent (tested with a blue/teal test brand). |
| `profiles/greenhouse/` | The worked example: profile, sample data and logos. |
| `film/` (engine, overlay, designed scenes, `film.py`, `fonts.py`) | Done. The story is driven by `profile.film`, with a dry-run timing pass. The 90 s mode skips the manager scene and trims threads B and C. `--stills` gives one PNG per scene. |
| `deck/pricing.py` | Done. Board baseline is $200/mo flat; anything beyond that is quoted per case (`offer.overrideUSD`), and extras are quoted per business. Greenhouse: $200 / ₱12,000, with 2 direct stays to break even. |
| `.claude/skills/*/SKILL.md` | Drafts of all three skills. |

## Stack
Python 3.11+, Playwright (Chromium), ffmpeg, npm (for `@fontsource` fonts), and the Google Drive and Google Slides connectors plus the google-workspace skill (its `slides_helper.py build`) for the deck.

## File structure
```
board/     template.html  build_board.py  shots.py*  DATA.md*
film/      film.py  engine.py  overlay.js  designed.html  fonts.py
deck/      pricing.py  make_deck_spec.py*
tools/     check_profile.py*
profiles/<id>/  business-profile.json  board-data.js  assets/  out/ (git-ignored)
.claude/skills/  business-board  business-film  business-offer-deck
```
`*` = to build in this brief.

## Steps (in order)
1. ~~**Repo.**~~ Done differently: folded into the private repo `aninim/smb-offer-generator` (`.gitignore` also covers `.venv/`).
2. **`tools/check_profile.py <profile_dir>`.** Fail with a clear message if:
   - a required key is missing
   - a film thread id is not in `board-data.js` (load it with node, or regex `id:'…'`)
   - a role in `views` is not in `roles`
   - a lane id has no cards
   - a logo file is missing
   - a caption is longer than 60 characters

   Run it at the start of `build_board.py` and `film.py`.
3. **`board/shots.py <profile_dir>`.** Write PNGs at 2× to `out/shots/`: `overview-pilot.png`, `overview-full.png`, `thread-a-reply.png` (thread A open on the reply tab), `events-view.png` and `experiences-view.png`. Reuse `film/fonts.py` and a fixed clock, as `film.py` does.
4. **`deck/make_deck_spec.py <profile_dir>`.** Emit a `slides_helper.py build` spec for the 12 slides listed in the business-offer-deck skill:
   - Size: 10 × 5.625 in.
   - Style: brand colours and Google fonts from the profile; titles bold, 28–32 pt.
   - Numbers: take every number from `pricing.quote()`.
   - Screenshots: labelled placeholder rects with ids `sN_img`, plus `out/deck-images.json` mapping each id to a PNG.
   - Check: zero build warnings except the allowed small-text ones.
5. **`board/DATA.md`.** A field reference for tickets, guests and pool items, taken from `profiles/greenhouse/board-data.js`: what each field does and which are required.
6. **Finish the skills.** Point each SKILL.md at the real scripts and commands. Keep them short.
7. **End-to-end test on a new business.** Oren names one (for example Kudo Surf, or another Siargao resort). Run board → film (`--stills`, then the full render) → deck. Fix anything the template assumes about hotels; surf shops have lessons and rentals instead of rooms.
   **Done 28 Nov on Kudo Surf.** Board, film (96.1 s, no page errors, one-line captions) and deck spec (261 requests, 0 warnings). On-screen wording now comes from `board.terms` (customer, shop link, order instead of bill, no night guard). `book.item` and `bookDirect.products` make product links instead of room-and-date links, and lanes take their own `color` and `meta`. The quote uses `business.typicalSale` (and `marginPct` when known) where there is no booking-site commission. Products and prices come from the store's own product feed. Rentals, lessons and ding repair are not on the site, so they stay "to confirm" and no sample card claims them.

## Acceptance criteria
- [x] `python board/build_board.py profiles/greenhouse` matches the delivered Greenhouse board pixel for pixel. Check it with `python tools/compare_board.py tools/reference/greenhouse-board-delivered.html profiles/greenhouse/out/greenhouse-board.html`, which passes today. Keep it passing after template changes.
- [x] `python film/film.py profiles/greenhouse` renders 85–100 s with no page errors, and every caption is one line. (96.1 s on 28 Nov; pace hits its 0.75 floor, so the film runs a little over the 90 s target.)
- [x] `python deck/make_deck_spec.py profiles/greenhouse` gives a spec that `slides_helper.py build` accepts with no warnings beyond the allowed ones. (`--check`: 252 requests, 0 warnings. Not yet pushed to a real Slides deck.)
- [ ] One new business goes from links to board + film + deck in under an hour, with every number traceable to the profile. (Kudo Surf: every number traces to the store feed or `pricing.py`. It wasn't timed, and this first run included the template work, so the one-hour target is still unproven. Try it on the next shop.)
- [x] Nothing in the outputs says "perk", names real staff, or implies auto-replies. (`check_profile.py` and the deck guard enforce "perk" and `research.doNotShow`. The Greenhouse pilot footer said "chat perk code"; it now says "tracking code", and the reference board got the same one-phrase edit.)

## Known gaps and decisions for Oren
- **Pricing wording (decided in the merge, check it).** The playbook used to say "no amounts in advance; fee set by what the pilot shows". It now follows `deck/pricing.py`: $200/mo flat baseline after a free 30–60 day pilot, anything beyond that quoted per case, paid only if the pilot shows it earns more than it costs.
- **Board vs Chatwoot (decided 28 Nov 2026).** Production runs on Chatwoot Cloud until 2–3 clients. The kit's Smart Board is the demo of the workflow. Revisit our own board app after that.
- **Bot copy.** `SKILL.md` changed (5 stages). The bots' copy of "SMB AI agent offer" needs re-syncing.
- **Out of scope: Airbnb-only hosts.** Guests can only message them inside Airbnb, so there is no inbox to put on a board.
- **Template assumptions (after step 7).** Roles, lanes, views, wording and links are now per profile. What is still hotel-shaped:
  - Night hours are fixed at 22:00–07:00.
  - The extra KPIs only appear for view ids `events`, `experiences`, `desk`/`deskmgr` and `duty`, so other views get the generic set.
  - Room-and-date links still say "adults/children".
  - Some tooltips and aria labels say "guest".
  - The film's default captions ("guest bill", "No booking yet") are hotel wording, which a profile overrides in `film.threads[].captions`.
  - A monochrome brand (Kudo Surf) has no colour accent, so the grey used is to confirm with the owner.
- **Theme.** Recolouring maps only the template's olive and leaf family; status and channel colours stay fixed. Brands with a very light or very saturated band colour need a visual check.
- **Short Book Direct link.** It's demo-only. A real pilot needs the redirect.
- **Deck images.** Google Slides needs a public image URL. The Drive-share route isn't tested yet, and the placeholder box is the fallback.
- **Music.** It's not in the repo. Pass a licensed file with `--music`.
