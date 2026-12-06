"""Kudo Surf 60-day pilot deck v4 — same look as ORIGINAL build.py, updated copy."""
from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from pptx.enum.shapes import MSO_SHAPE

DOC = "https://docs.google.com/document/d/1g7fl8DA4RtBqZruJUHR8xs38SVNrY1R2NifSHd_a_So/edit"
INK = RGBColor(0x20, 0x22, 0x23)
BLACK = RGBColor(0, 0, 0)
WHITE = RGBColor(255, 255, 255)
GRAY = RGBColor(0x5F, 0x63, 0x68)
LGRAY = RGBColor(0xB8, 0xBB, 0xBE)
SURF = RGBColor(0xF4, 0xF4, 0xF2)
SUN = RGBColor(0xF6, 0xA5, 0x29)
H = "Archivo"
B = "Montserrat"
A = "/workspace/kudosurf/deck/"
OUT = "/workspace/kudosurf/v4-work/Kudo Surf x Oren Elimelech – 60-day free pilot v4.pptx"

p = Presentation()
p.slide_width = Inches(13.333)
p.slide_height = Inches(7.5)
L = p.slide_layouts[6]


def bg(s, c):
    f = s.background.fill
    f.solid()
    f.fore_color.rgb = c


def rect(s, x, y, w, h, c):
    r = s.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(x), Inches(y), Inches(w), Inches(h))
    r.fill.solid()
    r.fill.fore_color.rgb = c
    r.line.fill.background()
    r.shadow.inherit = False
    return r


def text(s, x, y, w, h, paras, anchor=MSO_ANCHOR.TOP, align=PP_ALIGN.LEFT):
    tb = s.shapes.add_textbox(Inches(x), Inches(y), Inches(w), Inches(h))
    tf = tb.text_frame
    tf.word_wrap = True
    tf.margin_left = tf.margin_right = tf.margin_top = tf.margin_bottom = 0
    tf.vertical_anchor = anchor
    for i, pp in enumerate(paras):
        t, font, size, color = pp[:4]
        o = pp[4] if len(pp) > 4 else {}
        para = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
        para.alignment = align
        if "sb" in o:
            para.space_before = Pt(o["sb"])
        para.line_spacing = o.get("ls", 1.1)
        r = para.add_run()
        r.text = t
        r.font.name = font
        r.font.size = Pt(size)
        r.font.color.rgb = color
        r.font.bold = o.get("b", False)
        if "link" in o:
            r.hyperlink.address = o["link"]
            r.font.color.rgb = color
    return tb


def kicker(s, x, y, t, c=GRAY, w=8):
    text(s, x, y, w, 0.3, [(t.upper(), B, 12, c, {"b": True})])


def pic(s, f, x, y, w=None, h=None):
    return s.shapes.add_picture(
        f, Inches(x), Inches(y), Inches(w) if w else None, Inches(h) if h else None
    )


def foot(s, c=LGRAY):
    text(s, 0.7, 6.95, 8, 0.3, [("Kudo Surf x Oren Elimelech  ·  60-day free pilot", B, 9, c)])


def bullets(s, x, y, w, items, bar=True, title_font=H, body_font=B):
    for i, (t, d) in enumerate(items):
        yy = y + i * 1.02
        if bar:
            rect(s, x, yy + 0.06, 0.08, 0.7, SUN)
            tx = x + 0.32
        else:
            tx = x
        text(
            s,
            tx,
            yy,
            w - (0.32 if bar else 0),
            0.95,
            [(t, title_font, 17, INK, {"b": True}), (d, body_font, 12, GRAY, {"sb": 2, "ls": 1.15})],
        )


# 1 cover — original wording + folded talk / plan (comment 2)
s = p.slides.add_slide(L)
bg(s, WHITE)
pic(s, A + "shop.jpg", 6.4, 0, 6.933, 7.5)
pic(s, A + "logo_black.png", 0.8, 0.7, h=1.45)
text(
    s,
    0.8,
    2.75,
    5.4,
    2.0,
    [
        ("60-DAY", H, 60, INK, {"b": True, "ls": 0.95}),
        ("FREE PILOT", H, 60, INK, {"b": True, "ls": 0.95}),
    ],
)
text(
    s,
    0.8,
    4.85,
    5.35,
    1.55,
    [
        ("Kudo Surf x Oren Elimelech", B, 20, INK),
        ("More repeat sales, set up once, no risk to you", B, 14, GRAY, {"sb": 6}),
        (
            "Goal: sell more high-ticket boards — without more work for staff.",
            B,
            12,
            INK,
            {"sb": 8, "ls": 1.2},
        ),
        (
            "Plan: (1) Q&A bot that improves  (2) more from the newsletter  "
            "(3) site quick wins  (4) your call on what's next — including WSL.",
            B,
            11,
            GRAY,
            {"sb": 4, "ls": 1.2},
        ),
    ],
)
text(s, 0.8, 6.55, 5.4, 0.3, [("KS Boardriders  ·  Cloud 9, Siargao", B, 11, GRAY)])

# 2 visitors — unchanged
s = p.slides.add_slide(L)
bg(s, BLACK)
pic(s, A + "surf.jpg", 0, 0, 5.0, 7.5)
kicker(s, 5.8, 0.8, "Siargao's visitors", SUN)
text(s, 5.8, 1.25, 6.8, 0.9, [("Most are Filipino. A third come back.", H, 30, WHITE, {"b": True})])
text(s, 5.8, 2.55, 3.0, 1.2, [("82%", H, 66, WHITE, {"b": True})])
text(
    s,
    5.8,
    3.85,
    2.9,
    1.3,
    [
        ("of 2024 visitors were domestic", B, 14, WHITE),
        ("69% in Jan–Aug 2025", B, 12, LGRAY, {"sb": 6}),
    ],
)
text(s, 9.0, 2.55, 4.2, 1.2, [("27–35%", H, 66, WHITE, {"b": True})])
text(s, 9.0, 3.85, 3.6, 1.3, [("of visitors had been to Siargao before", B, 14, WHITE)])
text(
    s,
    5.8,
    5.55,
    7.0,
    0.7,
    [
        (
            "They fly home, then can come back on a domestic flight and order boards shipped within the Philippines.",
            B,
            13,
            LGRAY,
        )
    ],
)
text(
    s,
    5.8,
    6.75,
    7.2,
    0.5,
    [
        (
            "Sources: DOT data via BusinessMirror (2025) and The Chronicle (2025); DOT 2022 survey via ILO (2024); "
            "Caraga State University survey (2023).",
            B,
            8,
            LGRAY,
        )
    ],
)

# 3 questions — post-meeting, forward-looking (comment 6)
s = p.slides.add_slide(L)
bg(s, WHITE)
kicker(s, 0.8, 0.8, "After our talk — looking ahead")
text(s, 0.8, 1.25, 11, 0.9, [("What else do you have in mind?", H, 34, INK, {"b": True})])
text(
    s,
    0.8,
    1.95,
    11.2,
    0.45,
    [
        (
            "We covered a lot in the room — including site gaps (no WhatsApp on the site, chat that still misses key questions, "
            "shipping pages that don't match). Those leaks cost sales after people leave the island.",
            B,
            12,
            GRAY,
            {"ls": 1.15},
        ),
        (
            "Your answers below shape what we build first and how we measure the pilot.",
            B,
            12,
            GRAY,
            {"sb": 4, "ls": 1.15},
        )
    ],
)
qs = [
    (
        "What should the bot answer first — board fit, stock, rentals, or something else?",
        "Sets the knowledge base and which products get deep links.",
    ),
    (
        "Who researches and writes the newsletter each month?",
        "Tells us whether the draft agent is worth turning on.",
    ),
    (
        "After the CT, what's the sales priority — walk-ins, nationwide boards, or official merch?",
        "Shapes WhatsApp answers and where we send people.",
    ),
    (
        "How hands-on should staff be — running the bot board, or mostly handoffs?",
        "Sets roles, to-dos, and how much you want in the loop.",
    ),
    (
        "If the pilot works, what makes it a yes — more board sales, less chat load, or a better newsletter?",
        "Sets what we optimise for in the 60 days.",
    ),
    (
        "What do you want help with on WSL ecomm and wslstore.com?",
        "Your goals set scope — see the WSL slide later in this deck.",
    ),
]
for i, (q, note) in enumerate(qs):
    col = i % 2
    row = i // 2
    x = 0.8 + col * 6.0
    y = 2.72 + row * 1.38
    text(s, x, y, 0.8, 0.8, [(f"{i + 1:02d}", H, 26, SUN, {"b": True})])
    text(
        s,
        x + 0.85,
        y + 0.02,
        4.95,
        1.35,
        [
            (q, B, 14, INK, {"ls": 1.12}),
            (note, B, 10, GRAY, {"sb": 3, "ls": 1.1}),
        ],
    )
foot(s, GRAY)

# 4 step 1 — bot lead (comments 1, 4, 5)
s = p.slides.add_slide(L)
bg(s, WHITE)
pic(s, A + "kids.jpg", 8.333, 0, 5.0, 7.5)
kicker(s, 0.8, 0.72, "The idea · step 1 · week 1")
text(
    s,
    0.8,
    1.08,
    7.15,
    1.15,
    [
        ("Sell more high-ticket boards", H, 34, INK, {"b": True, "ls": 0.98}),
        ("One bot · WhatsApp and the site", H, 26, INK, {"b": True, "ls": 0.98, "sb": 2}),
    ],
)
text(
    s,
    0.8,
    2.15,
    7.05,
    0.55,
    [
        (
            "Answer in detail: board fit, real-time stock, reminders, and low-ticket walk-ins — "
            "with direct links back to the shop.",
            B,
            13,
            GRAY,
            {"ls": 1.15},
        )
    ],
)
items = [
    (
        "Connect WhatsApp Business",
        "The account you already have — never connected. Same engine as the shop chat.",
    ),
    (
        "Catch short-stay visitors",
        "Real-time WhatsApp, closer to what competitors offer, with insight into what people ask for.",
    ),
    (
        "A minimal board for our tools only",
        "Stats, to-dos by role, notes for you. Staff can run the routine; I update the knowledge monthly or on demand — "
        "including ahead of events and launches.",
    ),
]
bullets(s, 0.8, 2.75, 7.0, items)
text(
    s,
    0.8,
    6.35,
    7.2,
    0.55,
    [
        (
            "One brain for both channels. No custom dev on your Shopify theme — set up once.",
            B,
            11,
            INK,
            {"b": True, "ls": 1.15},
        )
    ],
)

# 5 step 2 — newsletter agent optional (comment 3)
s = p.slides.add_slide(L)
bg(s, WHITE)
pic(s, A + "rock.jpg", 0, 0, 5.0, 7.5)
kicker(s, 5.8, 0.72, "The idea · step 2 · if you want it")
text(
    s,
    5.8,
    1.08,
    7.0,
    1.05,
    [
        ("Who researches and writes", H, 30, INK, {"b": True, "ls": 0.98}),
        ("the newsletter each month?", H, 28, INK, {"b": True, "ls": 0.98, "sb": 2}),
    ],
)
text(
    s,
    5.8,
    2.25,
    6.85,
    0.5,
    [
        (
            "Optional: a newsletter agent that drafts in your voice — it learns from past issues. "
            "It saves time; it does not replace your newsletter.",
            B,
            13,
            GRAY,
            {"ls": 1.15},
        )
    ],
)
nl_items = [
    ("Structured topic ideas", "New and restock shop updates; news, events, swells, co-ops, promos."),
    ("Draft lands in your inbox", "You or staff review. Approve, adjust, or add last-minute topics by replying to the email."),
    ("You still send it", "From the tool you already use. Change cadence or timing any time."),
]
for i, (t, d) in enumerate(nl_items):
    y = 2.95 + i * 1.12
    rect(s, 5.8, y + 0.06, 0.08, 0.72, SUN)
    text(s, 6.1, y, 6.5, 1.05, [(t, H, 17, INK, {"b": True}), (d, B, 12, GRAY, {"sb": 2, "ls": 1.15})])

# 6 deal — fold what you get / need (comments 2 partial, 8 partial)
s = p.slides.add_slide(L)
bg(s, SURF)
kicker(s, 0.8, 0.8, "The deal")
text(s, 0.8, 1.25, 11.5, 0.9, [("Free for 60 days. No risk.", H, 38, INK, {"b": True})])
cols = [
    (
        "From me",
        WHITE,
        INK,
        GRAY,
        [
            "Free setup, no monthly fee",
            "One bot on WhatsApp + site chat",
            "Optional newsletter drafts",
            "Your Shopify setup doesn't change",
            "Switch it off any time · your list stays yours",
        ],
    ),
    (
        "In return",
        BLACK,
        WHITE,
        LGRAY,
        [
            "Real customers use it",
            "~15 minutes of feedback every 2 weeks",
            "Shopify + WhatsApp Business access",
            "A little staff time for handoffs",
            "You pay Meta / Shopify costs as today",
        ],
    ),
]
for i, (h, fill, tc, sc, lines) in enumerate(cols):
    x = 0.8 + i * 6.0
    rect(s, x, 2.45, 5.7, 4.25, fill)
    paras = [(h.upper(), B, 13, SUN if fill == BLACK else GRAY, {"b": True})] + [
        (ln, B, 15, tc, {"sb": 12, "ls": 1.12}) for ln in lines
    ]
    text(s, x + 0.45, 2.85, 4.85, 3.75, paras)
text(
    s,
    0.8,
    6.72,
    11.5,
    0.35,
    [
        (
            "Weeks 1–2: define, integrate, baseline. Weeks 3–60: live pilot and improve.",
            B,
            11,
            GRAY,
            {"ls": 1.1},
        )
    ],
)

# 7 measure (comment 7)
s = p.slides.add_slide(L)
bg(s, WHITE)
kicker(s, 0.8, 0.75, "How we measure")
text(s, 0.8, 1.15, 11.5, 0.75, [("Real numbers, not promises.", H, 36, INK, {"b": True})])
steps = [
    (
        "Weeks 1–2",
        "Define goals, integrate WhatsApp + site, set today's baseline",
    ),
    (
        "Every 2 weeks",
        "Scorecard: questions answered, speed, handoffs, sales tagged by source",
    ),
    (
        "Day 60",
        "Before/after report. Bot and newsletter (if used) in one view",
    ),
]
for i, (t, d) in enumerate(steps):
    x = 0.8 + i * 2.55
    rect(s, x, 2.55, 2.35, 0.06, BLACK)
    text(s, x, 2.78, 2.35, 0.55, [(f"{i + 1}", H, 32, SUN, {"b": True})])
    text(s, x, 3.25, 2.35, 1.35, [(t, H, 17, INK, {"b": True}), (d, B, 11, GRAY, {"sb": 5, "ls": 1.12})])
rect(s, 8.55, 2.35, 4.0, 3.55, SURF)
text(
    s,
    8.85,
    2.6,
    3.45,
    1.35,
    [
        ("Tracking sales", H, 20, BLACK, {"b": True}),
        (
            "Unique links in bot replies and newsletter drafts — each tagged so Shopify can show what came from where.",
            B,
            12,
            BLACK,
            {"sb": 6, "ls": 1.2},
        ),
    ],
)
text(
    s,
    8.85,
    4.15,
    3.45,
    1.45,
    [
        ("Then you choose", H, 22, BLACK, {"b": True}),
        (
            "A monthly fee, a share of sales, or I remove it. No contract.",
            B,
            16,
            BLACK,
            {"b": True, "sb": 8, "ls": 1.15},
        ),
    ],
)
foot(s, GRAY)

# 8 costs — honest split, no invented figures (comment from brief)
s = p.slides.add_slide(L)
bg(s, WHITE)
kicker(s, 0.8, 0.8, "Costs, honestly")
text(s, 0.8, 1.25, 11.5, 0.9, [("What's free, and what's yours.", H, 38, INK, {"b": True})])
cards = [
    (
        "My setup and running",
        "Free for 60 days",
        "No setup fee from me. For this showcase pilot I cover the model and cloud costs.",
        BLACK,
        WHITE,
        LGRAY,
    ),
    (
        "Newsletter drafts",
        "Shopify Email",
        "If you use drafts, sending stays on your Shopify plan — billed by Shopify, not by me.",
        SURF,
        INK,
        GRAY,
    ),
    (
        "WhatsApp",
        "Meta fees",
        "Message fees are billed by Meta to your WhatsApp Business account.",
        SURF,
        INK,
        GRAY,
    ),
]
for i, (lab, big, d, fill, tc, sc) in enumerate(cards):
    x = 0.8 + i * 4.0
    rect(s, x, 2.5, 3.7, 3.6, fill)
    text(
        s,
        x + 0.4,
        2.85,
        2.95,
        3.1,
        [
            (lab.upper(), B, 11, SUN if fill == BLACK else GRAY, {"b": True}),
            (big, H, 26, tc, {"b": True, "sb": 10}),
            (d, B, 12, sc, {"sb": 12, "ls": 1.2}),
        ],
    )
text(
    s,
    0.8,
    6.35,
    11.5,
    0.4,
    [
        (
            "Your existing Shopify apps stay as they are, on your account. I'll ask before any other cost.",
            B,
            13,
            INK,
        )
    ],
)

# 9 gift — support web person
s = p.slides.add_slide(L)
bg(s, BLACK)
pic(s, A + "shop_n.jpg", 8.333, 0, 5.0, 7.5)
kicker(s, 0.8, 0.8, "A free gift, pilot or not", SUN)
text(s, 0.8, 1.25, 7.2, 0.9, [("Site quick wins, yours to keep", H, 32, WHITE, {"b": True})])
text(
    s,
    0.8,
    2.05,
    7,
    0.55,
    [
        ("Hand it to your web person. I'll support them — not custom paid site work.", B, 15, LGRAY, {"ls": 1.15}),
    ],
)
wins = [
    "A chat that answers everything, with WhatsApp hand-off",
    "A real FAQ page and one contact number",
    "Faster mobile; a popup that doesn't cover the chat",
    "Clear international shipping",
    "Service pages and more reviews",
]
for i, w in enumerate(wins):
    y = 2.75 + i * 0.58
    text(s, 0.8, y, 0.5, 0.5, [(f"{i + 1}", H, 18, SUN, {"b": True})])
    text(s, 1.3, y + 0.03, 6.8, 0.5, [(w, B, 14, WHITE)])
btn = rect(s, 0.8, 5.95, 2.6, 0.55, SUN)
btn.click_action.hyperlink.address = DOC
tf = btn.text_frame
tf.vertical_anchor = MSO_ANCHOR.MIDDLE
pp = tf.paragraphs[0]
pp.alignment = PP_ALIGN.CENTER
rr = pp.add_run()
rr.text = "Open the list  →"
rr.font.name = B
rr.font.size = Pt(14)
rr.font.bold = True
rr.font.color.rgb = BLACK

# 10 WSL research (comment 9)
s = p.slides.add_slide(L)
bg(s, WHITE)
pic(s, A + "surf.jpg", 8.333, 0, 5.0, 7.5)
kicker(s, 0.8, 0.75, "WSL · public research only")
text(
    s,
    0.8,
    1.12,
    7.2,
    0.85,
    [
        ("What we found on wslstore.com", H, 30, INK, {"b": True}),
        ("and your Philippines Pro role", H, 24, GRAY, {"b": True, "sb": 2}),
    ],
)
insights = [
    (
        "Official store",
        "wslstore.com is Shopify, USD, run under WSL Merchandising LLC — not a separate PH storefront.",
    ),
    (
        "Philippines Pro",
        "Kudo Surf is named official event merch; PH Pro jerseys on the global store list vendor Kudo Surf.",
    ),
    (
        "Two shops, two speeds",
        "Global shipping to other countries can be 29–50 working days; ksboardriders.com has COD and free PH shipping over ₱1,500.",
    ),
    (
        "Public picture of your role",
        "Sources show Kudo as long-running WSL apparel partner — not proof you operate all global WSL ecomm.",
    ),
]
for i, (t, d) in enumerate(insights):
    y = 2.15 + i * 1.02
    rect(s, 0.8, y + 0.05, 0.08, 0.68, SUN)
    text(s, 1.12, y, 6.75, 0.95, [(t, H, 16, INK, {"b": True}), (d, B, 11, GRAY, {"sb": 2, "ls": 1.12})])
text(
    s,
    0.8,
    6.35,
    7.4,
    0.65,
    [
        (
            "What are your goals here — ksboardriders, wslstore.com fulfilment, or post-CT restock?",
            B,
            14,
            INK,
            {"b": True, "ls": 1.2},
        )
    ],
)
foot(s, GRAY)

# 11 next step — integration plan (comment 8)
s = p.slides.add_slide(L)
bg(s, WHITE)
pic(s, A + "surf.jpg", 8.333, 0, 5.0, 7.5)
kicker(s, 0.8, 1.15, "Next step")
text(
    s,
    0.8,
    1.55,
    6.95,
    1.05,
    [("Integration plan, top to bottom", H, 34, INK, {"b": True, "ls": 1.0})],
)
plan = [
    "Connect WhatsApp Business and the shop chat — one bot, same knowledge.",
    "Baseline week 1–2, then live pilot through day 60.",
    "Site quick wins: I support your web guy with the handoff list.",
    "Newsletter drafts only if you want them — after the bot is live.",
    "WSL goals: we scope only after you tell us what you need.",
]
for i, line in enumerate(plan):
    y = 2.75 + i * 0.52
    text(s, 0.8, y, 6.9, 0.48, [(f"{i + 1}.  {line}", B, 13, INK, {"ls": 1.12})])
text(
    s,
    0.8,
    5.35,
    6.9,
    0.7,
    [
        (
            "To start: Shopify access, WhatsApp Business access, a little time from you or staff, "
            "and answers to the questions earlier in this deck.",
            B,
            13,
            GRAY,
            {"ls": 1.15},
        )
    ],
)
pic(s, A + "logo_black.png", 0.8, 6.05, h=0.8)
text(s, 1.85, 6.12, 6.3, 0.3, [("Oren Elimelech  ·  Siargao", B, 14, INK, {"b": True})])
ph = text(s, 1.85, 6.5, 1.75, 0.3, [("[phone redacted]", B, 12, GRAY)])
ph.click_action.hyperlink.address = "https://wa.me/[redacted]"
text(s, 3.52, 6.5, 0.2, 0.3, [("·", B, 12, GRAY)])
em = text(s, 3.72, 6.5, 2.2, 0.3, [("[email redacted]", B, 12, GRAY)])
em.click_action.hyperlink.address = "mailto:[email redacted]"

p.save(OUT)
print("saved", OUT, "slides", len(p.slides))
