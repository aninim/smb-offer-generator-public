"""Kudo Surf 60-day pilot deck, v2. Same palette, type, and photos as deck/build.py."""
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


def kicker(s, x, y, t, c=GRAY, w=6):
    text(s, x, y, w, 0.3, [(t.upper(), B, 12, c, {"b": True})])


def pic(s, f, x, y, w=None, h=None):
    return s.shapes.add_picture(
        f, Inches(x), Inches(y), Inches(w) if w else None, Inches(h) if h else None
    )


def foot(s, c=LGRAY):
    text(s, 0.7, 6.95, 8, 0.3, [("Kudo Surf x Oren Elimelech  ·  60-day free pilot", B, 9, c)])


# 1 cover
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
    5.4,
    0.9,
    [
        ("Kudo Surf x Oren Elimelech", B, 20, INK),
        ("Sell more boards. Set up once, no risk to you", B, 14, GRAY, {"sb": 6}),
    ],
)
text(s, 0.8, 6.7, 5.4, 0.3, [("KS Boardriders  ·  Cloud 9, Siargao", B, 11, GRAY)])

# 2 WhatsApp lead, immediately after the cover
s = p.slides.add_slide(L)
bg(s, WHITE)
pic(s, A + "kids.jpg", 8.333, 0, 5.0, 7.5)
kicker(s, 0.8, 0.7, "The idea  ·  first")
text(
    s,
    0.8,
    1.1,
    7.2,
    1.35,
    [("Connect the WhatsApp you already have", H, 32, INK, {"b": True, "ls": 1.0})],
)
text(
    s,
    0.8,
    2.5,
    7.0,
    0.55,
    [("Then a bot for board sales, rentals and lessons.", B, 16, GRAY)],
)
items = [
    ("The account is already there", "It was never connected. We connect that one. No new account."),
    ("A bot for the usual questions", "Boards, rentals and lessons. If it gets stuck, someone in the shop takes over."),
    ("The point is more board sales", "Grow the shop. Sell more boards. Set up once."),
]
for i, (t, d) in enumerate(items):
    y = 3.25 + i * 1.05
    rect(s, 0.8, y + 0.08, 0.08, 0.72, SUN)
    text(s, 1.1, y, 6.8, 0.95, [(t, H, 18, INK, {"b": True}), (d, B, 14, GRAY, {"sb": 2})])
foot(s, GRAY)

# 3 visitors (sourced stats unchanged)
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
            "Sources: DOT data via BusinessMirror (2025) and The Chronicle (2025); DOT 2022 survey via ILO (2024); Caraga State University survey (2023).",
            B,
            8,
            LGRAY,
        )
    ],
)

# 4 questions
s = p.slides.add_slide(L)
bg(s, WHITE)
kicker(s, 0.8, 0.8, "First, a few questions for you")
text(s, 0.8, 1.25, 11, 0.9, [("You know your customers best.", H, 34, INK, {"b": True})])
qs = [
    "Who buys boards: locals or foreigners, and from where?",
    "How many come back, or reorder from home?",
    "Besides boards, what else should grow?",
    "What should the bot answer first?",
    "Who takes over when the bot can't finish?",
    "Who answers messages today, and is that a pain?",
]
for i, q in enumerate(qs):
    col = i % 2
    row = i // 2
    x = 0.8 + col * 6.0
    y = 2.65 + row * 1.35
    text(s, x, y, 0.8, 0.8, [(f"{i+1:02d}", H, 26, SUN, {"b": True})])
    text(s, x + 0.85, y + 0.08, 4.9, 1.05, [(q, B, 16, INK)])
foot(s, GRAY)

# 5 site bot + newsletter add-on
s = p.slides.add_slide(L)
bg(s, WHITE)
pic(s, A + "rock.jpg", 0, 0, 5.0, 7.5)
kicker(s, 5.8, 0.75, "Also, if you want it")
text(
    s,
    5.8,
    1.15,
    6.9,
    1.3,
    [("Two more things, set up once", H, 32, INK, {"b": True, "ls": 1.0})],
)
blocks = [
    (
        "A bot on the shop site",
        "Instant answers on ksboardriders.com: price, size, stock, shipping. Anything tricky goes to your staff.",
    ),
    (
        "Restock notes, not a new newsletter",
        "You already send a newsletter every month. We leave that as it is. If you want, we add restock alerts on top. You still approve each one.",
    ),
]
for i, (t, d) in enumerate(blocks):
    y = 2.7 + i * 1.85
    rect(s, 5.8, y, 6.7, 1.65, SURF)
    text(
        s,
        6.1,
        y + 0.22,
        6.2,
        1.25,
        [(t, H, 20, INK, {"b": True}), (d, B, 14, GRAY, {"sb": 8, "ls": 1.15})],
    )

# 6 deal
s = p.slides.add_slide(L)
bg(s, SURF)
kicker(s, 0.8, 0.8, "The deal")
text(s, 0.8, 1.25, 11.5, 0.9, [("Free for 60 days. No risk.", H, 38, INK, {"b": True})])
cols = [
    (
        "From me",
        WHITE,
        INK,
        [
            "Free setup, no monthly fee",
            "Your shop stays as it is",
            "Switch it off any time",
            "Your customer list stays yours",
        ],
    ),
    (
        "In return",
        BLACK,
        WHITE,
        [
            "Real customers use it",
            "15 minutes of feedback every 2 weeks",
            "A pilot to test and prove real gain",
            "Results shared as a case study",
        ],
    ),
]
for i, (h, fill, tc, lines) in enumerate(cols):
    x = 0.8 + i * 6.0
    rect(s, x, 2.5, 5.7, 4.1, fill)
    paras = [(h.upper(), B, 13, SUN if fill == BLACK else GRAY, {"b": True})] + [
        (line, B, 17, tc, {"sb": 14}) for line in lines
    ]
    text(s, x + 0.5, 2.95, 4.8, 3.4, paras)

# 7 measure
s = p.slides.add_slide(L)
bg(s, WHITE)
kicker(s, 0.8, 0.8, "How we measure")
text(s, 0.8, 1.25, 11.5, 0.9, [("Real numbers, not promises.", H, 38, INK, {"b": True})])
steps = [
    ("First 2 weeks", "We count messages and board sales as they are today"),
    ("Every 2 weeks", "A scorecard: questions answered, speed, sales in pesos"),
    ("Day 60", "A before and after. Every sale is tagged by source"),
]
for i, (t, d) in enumerate(steps):
    x = 0.8 + i * 2.6
    rect(s, x, 2.75, 2.4, 0.06, BLACK)
    text(s, x, 3.0, 2.3, 0.6, [(f"{i+1}", H, 36, SUN, {"b": True})])
    text(s, x, 3.85, 2.35, 2.3, [(t, H, 18, INK, {"b": True}), (d, B, 14, GRAY, {"sb": 8, "ls": 1.15})])
rect(s, 8.75, 2.45, 3.8, 3.35, SUN)
text(
    s,
    9.1,
    2.75,
    3.2,
    2.8,
    [
        ("4", H, 44, BLACK, {"b": True}),
        ("Then you choose", H, 22, BLACK, {"b": True, "sb": 4}),
        ("A monthly fee, a share of sales, or I remove it. No contract.", B, 15, BLACK, {"sb": 10, "ls": 1.15}),
    ],
)
foot(s, GRAY)

# 8 costs
s = p.slides.add_slide(L)
bg(s, WHITE)
kicker(s, 0.8, 0.7, "Costs, honestly")
text(s, 0.8, 1.1, 11.5, 0.7, [("What's free, and what's yours.", H, 36, INK, {"b": True})])
cards = [
    (
        "My setup and running",
        "Free",
        "No setup fee and no monthly fee for 60 days. I cover the model and the cloud.",
        BLACK,
        WHITE,
        LGRAY,
    ),
    (
        "WhatsApp",
        "Meta fees",
        "Your account, your bill. Message fees are billed by Meta to the WhatsApp Business account you already have.",
        SURF,
        INK,
        GRAY,
    ),
    (
        "Email add-on",
        "Only if you want it",
        "Restock notes on the monthly newsletter you already send. Shopify bills your shop. I ask before any new email cost.",
        SURF,
        INK,
        GRAY,
    ),
]
for i, (lab, big, d, fill, tc, sc) in enumerate(cards):
    x = 0.8 + i * 4.1
    rect(s, x, 2.15, 3.85, 4.0, fill)
    text(
        s,
        x + 0.32,
        2.4,
        3.2,
        3.5,
        [
            (lab.upper(), B, 12, SUN if fill == BLACK else GRAY, {"b": True}),
            (big, H, 26, tc, {"b": True, "sb": 12}),
            (d, B, 14, sc, {"sb": 12, "ls": 1.15}),
        ],
    )
text(
    s,
    0.8,
    6.4,
    11.5,
    0.45,
    [("You pay WhatsApp, and any Shopify or email cost. I'll ask before anything else.", B, 14, INK)],
)
foot(s, GRAY)

# 9 gift. Line 4 updated: two public shipping pages disagree; overseas still points off-site.
s = p.slides.add_slide(L)
bg(s, BLACK)
pic(s, A + "shop_n.jpg", 8.333, 0, 5.0, 7.5)
kicker(s, 0.8, 0.8, "A free gift, pilot or not", SUN)
text(s, 0.8, 1.25, 7.2, 0.9, [("Site quick wins, yours to keep", H, 32, WHITE, {"b": True})])
text(s, 0.8, 2.1, 7, 0.5, [("Hand it to your web person.", B, 16, LGRAY)])
wins = [
    "A chat that answers everything, with WhatsApp hand-off",
    "A real FAQ page and one contact number",
    "Faster mobile; a popup that doesn't cover the chat",
    "Make the two shipping pages match, including overseas",
    "Service pages and more reviews",
]
for i, w in enumerate(wins):
    y = 2.85 + i * 0.58
    text(s, 0.8, y, 0.5, 0.5, [(f"{i+1}", H, 18, SUN, {"b": True})])
    text(s, 1.3, y + 0.02, 6.7, 0.52, [(w, B, 15, WHITE)])
btn = rect(s, 0.8, 6.05, 2.6, 0.6, SUN)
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

# 10 next step
s = p.slides.add_slide(L)
bg(s, WHITE)
pic(s, A + "surf.jpg", 8.333, 0, 5.0, 7.5)
kicker(s, 0.8, 1.35, "Next step")
text(
    s,
    0.8,
    1.8,
    6.9,
    2.2,
    [("Can I connect WhatsApp this week?", H, 36, INK, {"b": True, "ls": 1.0})],
)
text(
    s,
    0.8,
    4.2,
    6.8,
    1.15,
    [
        (
            "You already have the Business account. I connect it, then we add the bot for boards, rentals and lessons.",
            B,
            16,
            GRAY,
        )
    ],
)
pic(s, A + "logo_black.png", 0.8, 6.05, h=0.8)
text(s, 1.85, 6.12, 6.0, 0.3, [("Oren Elimelech  ·  Siargao", B, 14, INK, {"b": True})])
ph = text(s, 1.85, 6.5, 1.9, 0.3, [("[phone redacted]", B, 12, GRAY)])
ph.click_action.hyperlink.address = "https://wa.me/[redacted]"
text(s, 3.7, 6.5, 0.2, 0.3, [("·", B, 12, GRAY)])
em = text(s, 3.9, 6.5, 2.6, 0.3, [("[email redacted]", B, 12, GRAY)])
em.click_action.hyperlink.address = "mailto:[email redacted]"

out = "/workspace/kudosurf/v2-work/Kudo Surf x Oren Elimelech – 60-day free pilot v2.pptx"
p.save(out)
print(out)
