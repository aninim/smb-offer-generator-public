# Board sample data (`profiles/<id>/board-data.js`)

The board loads `window.BOARD_DATA(h)`, a function that returns the sample data. `h.ago(min)` gives a timestamp that many minutes before the board's clock, and `h.fmtTS(ts)` formats one ("Wed 10:03"). Everything in it is made up. Real staff names never go here: owners are roles from `board.roles`.

`tools/check_profile.py` checks that every card's `col` is a lane in `board.lanes`, that every lane has a card, that every `owner` is in `board.roles`, and that each film thread id is a card. The worked example is `profiles/greenhouse/board-data.js`.

## Top level

| Key | Required | What it does |
|---|---|---|
| `cards` | yes | The tickets on the board when it opens. Aim for 14–20 across every lane and channel. |
| `pool` | yes | 5–8 messages that arrive live while the demo runs (pilot channels first). Same fields as cards, without `id`. |
| `guests` | yes | The guest database, keyed `g1`, `g2`…; cards link to it with `gid`. |
| `full` | no | Unmasked contact details per guest, shown only by "Reveal contact details" (the reveal is logged). Use `example.com` addresses. |
| `counters` | yes | Starting numbers for the digest: `repliesSent`, `followupsSent`, `linksSent`. |
| `pilotQueue` | no | Order (as pool indexes) in which pool messages arrive in pilot mode. |
| `audit` | no | Starting rows of the Audit tab: `ts`, `who` (a role), `what`, `item`, `detail`. |

## Card (ticket)

**Required on every card**

| Field | What it does |
|---|---|
| `id` | Unique id (`b1`, `e2`…). Film threads point at these. |
| `col` | Lane id from `board.lanes` (`booking`, `events`, `extras`, `done`…). |
| `cat` | Category from `board.categories`. It sets the colour stripe and the reply target timer (`board.replyTargets[cat]`). |
| `owner` | Role from `board.roles`. It decides which focused view shows the card. |
| `title` | Card headline, short: "Villa Dec 12–15 · direct enquiry". |
| `orig` | The guest's message in the guest's own words and language. |
| `thread` | Earlier messages in the same conversation: `[{d:'in'|'out', t:'Feb 9', x:'text'}]`. Use `[]` for none. |
| `reply` | One-line summary of the ready reply ("villa rate + live availability link"). |
| `src` | Where the reply's facts come from ("rate card", "experiences menu"). Shown as "Draft · from …". |
| `full` | The ready reply in the house voice. `{{BOOK_LINK}}` becomes the Book Direct short link plus the promo line. |

**Required when the card came from a guest channel**

| Field | What it does |
|---|---|
| `channel` | Key from `board.channels` (`whatsapp`, `email`, `instagram`, `bookings`, `website`). Leave it out only for internal team notes, and set `originText` instead. |
| `from`, `handle` | Sender name and a masked handle (`+39 3•• ••• 8812`, `m.bel•••@gmail.com`). |

**Optional**

| Field | What it does |
|---|---|
| `gid` | Links the card to a guest record (database chip, history, reveal). |
| `at` | `ago(n)`: when the message arrived; starts the reply timer. Without it, no timer. |
| `due` | Key date chip ("Today", "Nov 15"). |
| `value` | Money at stake, in local currency ("₱75,000 est."). Feeds "Value in play". |
| `urgent` | Pins the card to the top and colours the date. |
| `emergency` | At night, alerts the night guard and duty manager (hotel template only). |
| `lang`, `tr` | For non-English messages: the language name and an English translation (the Translate button). For notifications, `lang` labels the source ("Website form", "Trip.com notification"). |
| `fullL` | The same reply in the guest's language (`locale.lang2`); `{{BOOK_LINK_IT}}` for its link. Enables the EN / second-language switch. |
| `book` | `{room, in, out, adults, children, ages?}`: builds the Book Direct link. `room` must be a key of `board.bookDirect.rooms`; `in`/`out` are dates or `TONIGHT`/`TOMORROW`. |
| `noPerk` | Book Direct link without the promo line (internal field name; on screen it is the "promo"). |
| `ev` | Events lane: `{month:'Dec 2026', d:20261201, on:'Dec, dates TBC', venue, guests}` for the events manager's grouping. |
| `xk` | Experiences lane: the experience kind ("Spa", "Boat tour", "Transfers") for grouping by experience. |
| `via` | Sub-source for `bookings` or `website` cards ("Agoda", "Booking.com"). If it equals `bookDirect.engineName`, it shows as "Book Direct". |
| `status` | "New", "Changed" or "Cancelled" chip for booking notifications. |
| `approveLabel` | Adds a confirm button ("Accept change", "Release room"). |
| `replyVia` | Send the reply on another channel than it came in on (website forms answered by "Email"). |
| `anon` | Anonymous website chat visitor: no database record, prompts to ask for an email. |
| `page`, `teach` | Website chat: the page the question came from, and an "Add to answers" button for a question with no saved answer. |
| `handover`, `replyLabel:'Ready note'`, `originText`, `crm:false` | Internal team note (night handover): no channel, a note instead of a reply, no "log for bill". |
| `repliedAfter` | Minutes after arrival when it was answered; marks a card as already replied. |
| `sent` | Messages already sent from the board: `[{x, t, ts, ch, s}]`; `s` is the delivery state (sent, delivered, read). |
| `titlePilot` | Different headline in pilot mode (when the full-mode title names a system the pilot doesn't connect). |

**Done lane only**: `home` (the lane it came from, for Reopen), `doneAt` (label, `fmtTS(ago(n))`), `doneTs` (timestamp), `flags:{crm:true}` (already logged), `chatLink:true` and `extraChips` (a booking made through a chat link, counted in the digest).

## Guest

| Field | Required | What it does |
|---|---|---|
| `name`, `cc` | yes | Name and country. |
| `type` | yes | "Guest", "Lead" or "In-house". |
| `tags` | yes | Chips: "Repeat guest", "Direct booker", "Agoda", "Lead"… |
| `since`, `stays`, `spend`, `last` | yes | First contact, number of stays, total spend (a number, local currency), last stay. |
| `stay`, `upcoming` | yes | Current or next stay line, or `null`. |
| `contacts` | yes | Masked handles: `[['whatsapp','+39 3•• ••• 8812'], ['email','m.bel•••@gmail.com']]`. |
| `prefs`, `notes`, `history` | yes | Lists; may be empty. `notes`: `{by (a role), when, text}`. `history`: `{when, ch, text}`. |
| `dupOf`, `reason` | no | Marks a duplicate record of another guest, with the matching reason ("same email address"), to show the merge prompt. |

## Pool item (arrives live)

Same fields as a card, without `id`, `at` or the Done-lane fields: the board gives each one an id and timestamp when it arrives. In pilot mode only items on `board.pilotLive` channels arrive. Use it for what makes the demo feel live: a new enquiry with a Book Direct link, a late arrival at night (`emergency`), a booking-site notification with `approveLabel`, an anonymous website chat.

## Non-hotel businesses

The fields are the same for a shop or activity business. What changes is the vocabulary in the profile: `business.unitName` ("lessons", "rentals"), `board.bookDirect.rooms` keyed by product, lanes and roles for the business's own teams. The template's night-guard and room-release wording is still hotel-specific (see `docs/kit-handoff.md`, step 7).
