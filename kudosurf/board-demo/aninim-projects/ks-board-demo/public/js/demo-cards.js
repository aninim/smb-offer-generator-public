/* KS Boardriders / Kudo Surf demo story cards for local preview + seed.
 * Realistic Siargao shop content. No lessons. No invented live stock lists.
 */

const DESK = [{ id: "desk", role: "desk" }];
const OWNER = [{ id: "owner-james", role: "owner" }];

function msg(direction, text, at) {
  return { direction, text, at: at || null };
}

/** Story cards for the Open / Waiting / Reminder board (+ Done chip) without live Chatwoot. */
export function demoStoryCards() {
  return [
    // 1) Site chat — ordinary Desk enquiry
    {
      id: "demo-site-hours",
      origin: "seed",
      channel: "website",
      status: "new",
      ticket_status: "New",
      title: "Site chat · shop hours in General Luna",
      contact: { name: "Mia Torres" },
      owner: "Desk",
      assignees: DESK,
      topic: "Other",
      demo_tag: "story:site-chat",
      last_message: {
        text: "What time do you open tomorrow?",
        direction: "incoming",
      },
      thread: [
        msg("incoming", "Hi — what time does KS Boardriders open tomorrow in General Luna?"),
        msg("outgoing", "We're open 8am–6pm most days. Come by the shop near the Cloud 9 road."),
        msg("incoming", "What time do you open tomorrow?"),
      ],
      scorecard: {
        bot_touched: true,
        auto_answered: true,
        first_reply_minutes: 1,
      },
      labels: ["source-site"],
    },

    // 2) WhatsApp — bot auto-answer then escalate to Desk (full thread) → Waiting
    {
      id: "demo-wa-bot-escalate",
      origin: "seed",
      channel: "whatsapp",
      status: "waiting",
      ticket_status: "Handed to staff",
      title: "WhatsApp · rental dates the bot couldn't finish",
      contact: { name: "Chris Nguyen", phone: "+63 917 000 2211" },
      owner: "Desk",
      assignees: DESK,
      topic: "Rental",
      demo_tag: "story:bot-escalate",
      last_message: {
        text: "Can you hold two soft-tops for our kids on Thursday morning?",
        direction: "incoming",
      },
      thread: [
        msg("incoming", "Hi, do you rent soft-tops near Cloud 9?"),
        msg(
          "outgoing",
          "Yes — KS Boardriders rents soft-tops by the half-day or day. Tell us date, group size, and skill level and the desk will confirm."
        ),
        msg(
          "incoming",
          "We're a family of four, kids are 8 and 11, first time in Siargao. Can you hold two soft-tops for our kids on Thursday morning? Also do you have rashies in kids sizes?"
        ),
        msg(
          "outgoing",
          "I'm forwarding this to the shop desk so they can check kids sizes and hold the boards. Someone from KS will reply here shortly."
        ),
      ],
      scorecard: {
        bot_touched: true,
        rental: true,
        missed_question: true,
        handed_to_staff: true,
        first_reply_minutes: 2,
      },
      labels: ["bot-escalated", "rental"],
    },

    // 3) Full surfboard lead-flow — Ask about this board → warm-up → Hot → Owner
    {
      id: "demo-surfboard-hot",
      origin: "seed",
      channel: "website",
      status: "owned",
      ticket_status: "Handed to staff",
      title: "Ask about this surfboard · Firewire Seaside Fish",
      contact: { name: "Alex Rivera", email: "alex.r@example.test" },
      owner: "Owner",
      assignees: OWNER,
      topic: "Surfboard",
      demo_tag: "story:surfboard-hot",
      last_message: {
        text: "Budget is around that — can James hold it for a visit Friday?",
        direction: "incoming",
      },
      thread: [
        msg(
          "incoming",
          "Ask about this surfboard: Firewire Seaside Fish listed around PHP 61,500 on the KS board page."
        ),
        msg(
          "outgoing",
          "Nice pick — the Seaside Fish is a fun small-wave board. Quick warm-up so we can help: what's your level, height/weight (or board size you're on now), budget range, and which dates are you on the island?"
        ),
        msg(
          "incoming",
          "Intermediate, 178cm / 75kg, usually ride a 5'10. Budget is around that PHP 61,500 range. We're in General Luna until Sunday."
        ),
        msg(
          "outgoing",
          "Lead scored Hot — handing to James (Owner) for hold / shop visit. He can confirm the board and set a time."
        ),
        msg(
          "incoming",
          "Budget is around that — can James hold it for a visit Friday?"
        ),
        msg(
          "outgoing",
          "James here — I'll hold the Seaside Fish for a Friday visit. Come by KS Boardriders mid-morning and we'll set you up on it."
        ),
      ],
      scorecard: {
        surfboard: true,
        bot_touched: true,
        lead_stage: "hot",
        handed_to_staff: true,
        first_reply_minutes: 3,
      },
      labels: ["lead-hot", "source-board-page", "ask-about-this-surfboard"],
    },

    // 4) Instagram — rack QR scan → warm Desk lead → Reminder (follow up)
    {
      id: "demo-ig-rack-qr",
      origin: "seed",
      channel: "instagram",
      status: "follow_up",
      ticket_status: "Warm lead",
      title: "IG · rack QR scan · warm lead",
      contact: { name: "sam.waves", ig_handle: "sam.waves" },
      owner: "Desk",
      assignees: DESK,
      topic: "Surfboard",
      demo_tag: "story:rack-qr",
      last_message: {
        text: "Scanned the rack tag — still looking at that mid-length",
        direction: "incoming",
      },
      thread: [
        msg(
          "incoming",
          "Scanned rack QR KS-RACK-14 at the shop. Interested in the mid-length on that rack."
        ),
        msg(
          "outgoing",
          "Thanks for scanning KS-RACK-14 — the desk got your lead. Someone at KS Boardriders will follow up about that mid-length."
        ),
        msg("incoming", "Scanned the rack tag — still looking at that mid-length"),
      ],
      scorecard: {
        surfboard: true,
        bot_touched: true,
        lead_stage: "warm",
        rack_qr_scan: true,
        first_reply_minutes: 4,
      },
      labels: ["rack:KS-RACK-14", "source-qr", "warm-lead"],
    },

    // 5) Messenger — lost lead + warm goodbye + newsletter opt-in yes
    {
      id: "demo-msgr-lost-newsletter",
      origin: "seed",
      channel: "messenger",
      status: "done",
      ticket_status: "Closed lost",
      outcome: "closed_no_sale",
      title: "Messenger · not buying this trip · newsletter yes",
      contact: { name: "Jordan Lee" },
      owner: "Desk",
      assignees: DESK,
      topic: "Gear",
      demo_tag: "story:lost-newsletter",
      last_message: {
        text: "Yes — add me to the newsletter",
        direction: "incoming",
      },
      thread: [
        msg("incoming", "Do you have a cheap leash and wax for tomorrow's session?"),
        msg(
          "outgoing",
          "Yes — basic leash + wax at the counter. Want us to set some aside?"
        ),
        msg(
          "incoming",
          "Actually we're flying out tonight — not buying this trip. Thanks anyway!"
        ),
        msg(
          "outgoing",
          "Safe flights — enjoy the last evening in Siargao. Want the KS Boardriders newsletter for boards and shop news next time you're back?"
        ),
        msg("incoming", "Yes — add me to the newsletter"),
      ],
      scorecard: {
        gear: true,
        bot_touched: true,
        newsletter_opt_in: true,
        warm_followup_done: true,
        auto_answered: true,
        first_reply_minutes: 2,
      },
      labels: ["newsletter-yes", "closed-lost"],
    },

    // 6) Business email — supplier / invoice → Owner
    {
      id: "demo-email-supplier",
      origin: "seed",
      channel: "email",
      status: "new",
      ticket_status: "New",
      title: "Email · supplier invoice · leash & wax shipment",
      contact: {
        name: "Pacific Surf Supply",
        email: "accounts@pacific-surf-supply.example",
      },
      owner: "Owner",
      assignees: OWNER,
      topic: "Other",
      demo_tag: "story:business-email",
      last_message: {
        text: "Invoice INV-4482 attached for the wholesale leash & wax shipment — Net 30.",
        direction: "incoming",
      },
      thread: [
        msg(
          "incoming",
          "Hi James / KS Boardriders — attached is tax invoice INV-4482 for the wholesale leash & wax shipment from your supplier account. Terms Net 30. Please confirm receipt."
        ),
      ],
      scorecard: {},
      labels: ["business", "invoice", "supplier"],
    },

    // Extra Open cards so the board looks busy (channels already covered above)
    {
      id: "demo-wa-repair",
      origin: "seed",
      channel: "whatsapp",
      status: "new",
      ticket_status: "New",
      title: "WhatsApp · ding repair before the weekend",
      contact: { name: "Pat Okada" },
      owner: "Desk",
      assignees: DESK,
      topic: "Repair",
      demo_tag: "story:repair",
      last_message: {
        text: "Rail ding on my shortboard — can you fix it by Saturday?",
        direction: "incoming",
      },
      thread: [
        msg("incoming", "Rail ding on my shortboard — can you fix it by Saturday?"),
      ],
      scorecard: {},
      labels: ["repair"],
    },
    {
      id: "demo-email-consign",
      origin: "seed",
      channel: "email",
      status: "waiting",
      ticket_status: "Handed to staff",
      title: "Email · consign my longboard?",
      contact: { name: "Riley Chen", email: "riley@example.test" },
      owner: "Owner",
      assignees: OWNER,
      topic: "Consignment",
      demo_tag: "story:consign",
      last_message: {
        text: "Can I consign my 9'0 longboard with KS?",
        direction: "incoming",
      },
      thread: [
        msg("incoming", "Can I consign my 9'0 longboard with KS Boardriders in Siargao?"),
        msg(
          "outgoing",
          "Thanks Riley — consignment is James's call, so I've passed this to him. He'll reply here about the longboard."
        ),
      ],
      scorecard: {},
      labels: ["consignment"],
    },
    {
      id: "demo-msgr-fins",
      origin: "seed",
      channel: "messenger",
      status: "new",
      ticket_status: "New",
      title: "Messenger · thruster fins?",
      contact: { name: "Kim Santos" },
      owner: "Desk",
      assignees: DESK,
      topic: "Gear",
      demo_tag: "story:gear",
      last_message: {
        text: "Any thruster fins in stock at the shop?",
        direction: "incoming",
      },
      thread: [msg("incoming", "Any thruster fins in stock at the shop?")],
      scorecard: { gear: true },
      labels: ["gear"],
    },

    // Done cards
    {
      id: "demo-ig-done-wax",
      origin: "seed",
      channel: "instagram",
      status: "done",
      ticket_status: "Closed won",
      outcome: "enquired",
      title: "IG · wax pickup sorted",
      contact: { name: "luna.grom" },
      owner: "Desk",
      assignees: DESK,
      topic: "Gear",
      demo_tag: "story:done-gear",
      last_message: { text: "Picked up the wax — thanks!", direction: "incoming" },
      thread: [
        msg("incoming", "Got tropical wax?"),
        msg("outgoing", "Yes — at the counter."),
        msg("incoming", "Picked up the wax — thanks!"),
      ],
      scorecard: {
        gear: true,
        auto_answered: true,
        first_reply_minutes: 1,
      },
      labels: ["closed-won"],
    },
    {
      id: "demo-wa-done-rental",
      origin: "seed",
      channel: "whatsapp",
      status: "done",
      ticket_status: "Closed won",
      outcome: "enquired",
      title: "WA · half-day rental returned",
      contact: { name: "Demo Guest I" },
      owner: "Desk",
      assignees: DESK,
      topic: "Rental",
      demo_tag: "story:done-rental",
      last_message: { text: "Returned the soft-top, thanks", direction: "incoming" },
      thread: [
        msg("incoming", "Half-day soft-top rental please"),
        msg("outgoing", "Sorted — see you at the shop."),
        msg("incoming", "Returned the soft-top, thanks"),
      ],
      scorecard: {
        rental: true,
        auto_answered: true,
        first_reply_minutes: 3,
      },
      labels: ["closed-won", "rental"],
    },
    // Cold surfboard looker — browsed, never warmed (for Owner overview stages)
    {
      id: "demo-site-board-cold",
      origin: "seed",
      channel: "website",
      status: "done",
      ticket_status: "Closed lost",
      outcome: "closed_no_sale",
      title: "Site chat · board browse · went cold",
      contact: { name: "Taylor Kim" },
      owner: "Desk",
      assignees: DESK,
      topic: "Surfboard",
      demo_tag: "story:surfboard-cold",
      last_message: {
        text: "Just browsing for now, thanks",
        direction: "incoming",
      },
      thread: [
        msg("incoming", "Do you still have used shortboards around 6'0?"),
        msg(
          "outgoing",
          "We rotate used shortboards often — want a quick warm-up (level, size, budget) so we can check?"
        ),
        msg("incoming", "Just browsing for now, thanks"),
      ],
      scorecard: {
        surfboard: true,
        bot_touched: true,
        lead_stage: "cold",
        auto_answered: true,
        first_reply_minutes: 2,
      },
      labels: ["cold-lead", "closed-lost", "source-site"],
    },
  ];
}
