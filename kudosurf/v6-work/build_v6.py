# Kudo Surf pilot deck v6. python-pptx only. Run: python3 -I build_v6.py
import os
from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from pptx.enum.shapes import MSO_SHAPE

ASSETS = "/workspace/kudosurf/deck/"
OUT = "/workspace/kudosurf/v6-work/Kudo Surf pitch v6.pptx"
DOC = "https://docs.google.com/document/d/1g7fl8DA4RtBqZruJUHR8xs38SVNrY1R2NifSHd_a_So/edit"

INK = RGBColor(0x20, 0x22, 0x23); BLACK = RGBColor(0, 0, 0); WHITE = RGBColor(255, 255, 255)
GRAY = RGBColor(0x5F, 0x63, 0x68); LGRAY = RGBColor(0xB8, 0xBB, 0xBE)
SURF = RGBColor(0xF4, 0xF4, 0xF2); SUN = RGBColor(0xF6, 0xA5, 0x29)
EDGE = RGBColor(0xE2, 0xE2, 0xDD)
H = "Archivo"; B = "Montserrat"

MX = 0.65                      # side margin
CW = 13.333 - 2 * MX           # content width
TOP = 2.3                      # where content starts under the header
BOT = 6.6                      # where content ends above the footer

p = Presentation(); p.slide_width = Inches(13.333); p.slide_height = Inches(7.5)
LAY = p.slide_layouts[6]
page = [0]


def bg(s, c):
    f = s.background.fill; f.solid(); f.fore_color.rgb = c


def rect(s, x, y, w, h, c, line=None, shape=MSO_SHAPE.RECTANGLE):
    r = s.shapes.add_shape(shape, Inches(x), Inches(y), Inches(w), Inches(h))
    r.fill.solid(); r.fill.fore_color.rgb = c
    if line is None: r.line.fill.background()
    else: r.line.color.rgb = line; r.line.width = Pt(0.75)
    r.shadow.inherit = False
    for el in r._element.xpath('.//a:effectRef'): el.set('idx', '0')
    return r


def text(s, x, y, w, h, paras, anchor=MSO_ANCHOR.TOP, align=PP_ALIGN.LEFT):
    tb = s.shapes.add_textbox(Inches(x), Inches(y), Inches(w), Inches(h)); tf = tb.text_frame
    tf.word_wrap = True
    tf.margin_left = tf.margin_right = tf.margin_top = tf.margin_bottom = 0
    tf.vertical_anchor = anchor
    for i, pp in enumerate(paras):
        t, font, size, color = pp[:4]; o = pp[4] if len(pp) > 4 else {}
        para = tf.paragraphs[0] if i == 0 else tf.add_paragraph(); para.alignment = align
        if 'sb' in o: para.space_before = Pt(o['sb'])
        para.line_spacing = o.get('ls', 1.12)
        r = para.add_run(); r.text = t; r.font.name = font; r.font.size = Pt(size)
        r.font.color.rgb = color; r.font.bold = o.get('b', False)
    return tb


def pic(s, f, x, y, w=None, h=None):
    return s.shapes.add_picture(ASSETS + f, Inches(x), Inches(y),
                                Inches(w) if w else None, Inches(h) if h else None)


def pic_fill(s, f, x, y, w, h):
    """Place a photo to fill a w x h box, cropping the overflow evenly."""
    from PIL import Image
    iw, ih = Image.open(ASSETS + f).size
    pa = s.shapes.add_picture(ASSETS + f, Inches(x), Inches(y), Inches(w), Inches(h))
    box = w / h; img = iw / ih
    if img > box:
        c = (1 - box / img) / 2; pa.crop_left = c; pa.crop_right = c
    else:
        c = (1 - img / box) / 2; pa.crop_top = c; pa.crop_bottom = c
    return pa


def new(color=SURF):
    s = p.slides.add_slide(LAY); bg(s, color); page[0] += 1
    return s


def foot(s, dark=False):
    c = LGRAY if dark else GRAY
    text(s, MX, 6.98, 8, 0.25, [("Kudo Surf x Oren Elimelech  ·  60-day free pilot", B, 11, c)])
    text(s, 13.333 - MX - 1, 6.98, 1, 0.25, [(f"{page[0]:02d}", B, 11, c)], align=PP_ALIGN.RIGHT)


def header(s, kick, title, sub=None, dark=False, x=MX, w=CW):
    rect(s, x, 0.45, 0.5, 0.05, SUN)
    text(s, x, 0.6, w, 0.25, [(kick.upper(), B, 12, LGRAY if dark else GRAY, {'b': True})])
    text(s, x, 0.95, w, 0.6, [(title, H, 32, WHITE if dark else INK, {'b': True, 'ls': 1.0})])
    if sub:
        text(s, x, 1.62, w, 0.4, [(sub, B, 16, LGRAY if dark else GRAY)])


def card(s, x, y, w, h, fill=WHITE, line=EDGE):
    return rect(s, x, y, w, h, fill, line=line if fill == WHITE else None)


def num(s, x, y, n, d=0.46, fill=SUN, color=INK, size=16):
    c = rect(s, x, y, d, d, fill, shape=MSO_SHAPE.OVAL)
    tf = c.text_frame; tf.margin_left = tf.margin_right = tf.margin_top = tf.margin_bottom = 0
    tf.vertical_anchor = MSO_ANCHOR.MIDDLE
    para = tf.paragraphs[0]; para.alignment = PP_ALIGN.CENTER
    r = para.add_run(); r.text = str(n); r.font.name = H; r.font.size = Pt(size); r.font.bold = True
    r.font.color.rgb = color


def link(shape, url):
    shape.click_action.hyperlink.address = url


def lines(s, x, y, w, items, size=14, color=INK, step=0.42, marker=SUN):
    """Short list: one SUN square marker per line, fixed row step."""
    for i, t in enumerate(items):
        yy = y + i * step
        rect(s, x, yy + 0.08, 0.09, 0.09, marker)
        text(s, x + 0.25, yy, w - 0.25, step, [(t, B, size, color)])


def ticket(s, x, y, w, label, tag, h=0.42, tw=0.75):
    """One ticket row: light card, SUN edge, label left, owner/tag right."""
    rect(s, x, y, w, h, SURF, line=EDGE)
    rect(s, x, y, 0.06, h, SUN)
    text(s, x + 0.2, y, w - tw - 0.35, h, [(label, B, 12, INK, {'b': True})], anchor=MSO_ANCHOR.MIDDLE)
    text(s, x + w - tw - 0.15, y, tw, h, [(tag, B, 11, GRAY)], anchor=MSO_ANCHOR.MIDDLE, align=PP_ALIGN.RIGHT)


# ---------------------------------------------------------------- 1 cover
s = new(WHITE)
pic(s, 'shop.jpg', 6.4, 0, 6.933, 7.5)
pic(s, 'logo_black.png', 0.8, 0.7, h=1.3)
text(s, 0.8, 2.55, 5.4, 2.2, [("60-DAY", H, 60, INK, {'b': True, 'ls': 0.95}),
                              ("FREE PILOT", H, 60, INK, {'b': True, 'ls': 0.95})])
rect(s, 0.8, 4.65, 0.9, 0.06, SUN)
text(s, 0.8, 4.9, 5.4, 1.2, [("Helping you sell more boards.", B, 22, INK, {'b': True}),
                             ("Set up once. No risk to you.", B, 18, GRAY, {'sb': 4})])
text(s, 0.8, 6.6, 5.4, 0.3, [("Kudo Surf x Oren Elimelech  ·  KS Boardriders, Cloud 9, Siargao", B, 11, GRAY)])

# ---------------------------------------------------------------- 2 our talk: findings by area, goal, plan
s = new()
header(s, "Our talk", "What we found, and the plan",
       "From the public site and shop, checked 11–12 Nov. Small gaps that can cost board sales.")
areas = [("Site", ["FAQ link opens the Terms page", "Five numbers, three emails, no hours",
                   "Mobile score 40 of 100, popup over the chat"]),
         ("Shop", ["Strongest online shop I saw in Siargao", "Pesos, cash on delivery, free PH shipping",
                   "Shipping pages disagree. Overseas: kudosurf.com"]),
         ("Chat and bot", ["No bot running yet, so no bot results", "Chat asks for sign-in. 3 of 8 answered (11 Nov test)",
                           "No WhatsApp link anywhere on the site"]),
         ("Newsletter", ["Signups collected: footer and 10% popup", "The 10% does not include surfboards",
                         "Sends and results can't be seen from outside"])]
cw = (CW - 3 * 0.2) / 4; ch = 2.55; y0 = 2.1
for i, (t, items) in enumerate(areas):
    x = MX + i * (cw + 0.2)
    card(s, x, y0, cw, ch); rect(s, x, y0, 0.07, ch, SUN)
    text(s, x + 0.3, y0 + 0.2, cw - 0.5, 0.3, [(t, H, 16, INK, {'b': True})])
    for j, it in enumerate(items):
        yy = y0 + 0.68 + j * 0.6
        rect(s, x + 0.3, yy + 0.07, 0.08, 0.08, SUN)
        text(s, x + 0.5, yy, cw - 0.7, 0.55, [(it, B, 12, GRAY, {'ls': 1.08})])
by = y0 + ch + 0.25; bh = BOT + 0.05 - by
rect(s, MX, by, CW, bh, INK)
text(s, MX + 0.35, by + 0.3, 3.5, 0.25, [("THE MAIN GOAL", B, 12, SUN, {'b': True})])
text(s, MX + 0.35, by + 0.65, 3.5, 1.0, [("Help you sell more boards.", H, 20, WHITE, {'b': True}),
                                         ("Minimal extra work for your staff.", B, 13, LGRAY, {'sb': 4})])
steps = ["A Q&A bot that keeps improving", "Get more out of the newsletter", "Site quick wins", "What else do you have in mind?"]
sw = 2.0; sx0 = MX + 4.05
for i, t in enumerate(steps):
    x = sx0 + i * sw
    text(s, x, by + 0.3, sw - 0.15, 0.25, [(("PLAN  ·  " if i == 0 else "") + str(i + 1), B, 12, SUN, {'b': True})])
    text(s, x, by + 0.67, sw - 0.2, 0.9, [(t, B, 13, WHITE, {'b': True})])
foot(s)

# ---------------------------------------------------------------- 3 visitors (numbers and sources unchanged)
s = new(BLACK)
pic(s, 'surf.jpg', 0, 0, 5.0, 7.5)
X = 5.8
rect(s, X, 0.45, 0.5, 0.05, SUN)
text(s, X, 0.6, 6, 0.25, [("SIARGAO'S VISITORS FACTS", B, 12, LGRAY, {'b': True})])
text(s, X, 0.95, 7.0, 1.2, [("Most are Filipino.", H, 32, WHITE, {'b': True, 'ls': 1.0}),
                            ("A third come back.", H, 32, WHITE, {'b': True, 'ls': 1.0})])
text(s, X, 2.75, 3.0, 1.2, [("82%", H, 66, WHITE, {'b': True})])
text(s, X, 4.05, 3.0, 1.3, [("of 2024 visitors were domestic", B, 15, WHITE), ("69% in Jan–Aug 2025", B, 13, LGRAY, {'sb': 6})])
text(s, 9.2, 2.75, 4.0, 1.2, [("27–35%", H, 66, WHITE, {'b': True})])
text(s, 9.2, 4.05, 3.5, 1.3, [("of visitors had been to Siargao before", B, 15, WHITE)])
text(s, X, 5.45, 7.0, 0.7, [("They fly domestic, and can order gear and boards shipped within the Philippines.", B, 14, LGRAY)])
text(s, X, 6.45, 7.0, 0.5, [("Sources: DOT data via BusinessMirror (2025) and The Chronicle (2025); DOT 2022 survey via ILO (2024); Caraga State University survey (2023).", B, 11, LGRAY, {'ls': 1.1})])

# ---------------------------------------------------------------- 4 one bot
s = new()
header(s, "The Q&A bot", "One bot to help you sell more boards", "On the WhatsApp Business account you already have, and on the shop chat.")
cy = 2.3; chh = 2.95; cw = (CW - 0.25) / 2
card(s, MX, cy, cw, chh); rect(s, MX, cy, cw, 0.07, SUN)
text(s, MX + 0.35, cy + 0.3, cw - 0.7, 0.3, [("THE GOAL", B, 12, GRAY, {'b': True})])
text(s, MX + 0.35, cy + 0.62, cw - 0.7, 0.4, [("Aimed at more high-ticket board sales", H, 20, INK, {'b': True})])
text(s, MX + 0.35, cy + 1.1, cw - 0.7, 0.3, [("By answering in more detail:", B, 13, GRAY)])
lines(s, MX + 0.35, cy + 1.5, cw - 0.7, ["Which board fits the surfer", "Real-time stock", "Reminders of restock and new collections",
                                         "Low-ticket walk-ins, exposed to the vast selection"], 14, INK, 0.36)
x2 = MX + cw + 0.25
card(s, x2, cy, cw, chh); rect(s, x2, cy, cw, 0.07, SUN)
text(s, x2 + 0.35, cy + 0.3, cw - 0.7, 0.3, [("WHAT YOU GAIN", B, 12, GRAY, {'b': True})])
lines(s, x2 + 0.35, cy + 0.7, cw - 0.7,
      ["Closer to what competitors offer", "Real-time answers for short-stay visitors",
       "Insight into what clients look for"], 14, INK, 0.55)
text(s, x2 + 0.35, cy + 2.3, cw - 0.9, 0.5, [("Every answer links back to the shop and services.", B, 13, INK, {'b': True})])
by = cy + chh + 0.25; bh = BOT - by
rect(s, MX, by, CW, bh, INK)
text(s, MX + 0.35, by + 0.2, 3.3, 0.3, [("ONE BRAIN", H, 20, WHITE, {'b': True})])
text(s, MX + 0.35, by + 0.62, 3.3, 0.5, [("One knowledge base, two places.", B, 12, LGRAY)])
for i, (t, d) in enumerate([("WhatsApp Business", "Yours, connected. Most Israeli and many European visitors already use it."),
                            ("Shop chat", "Same engine, your staff as fallback.")]):
    x = MX + 4.2 + i * 4.0
    rect(s, x, by + 0.2, 0.07, 0.65, SUN)
    text(s, x + 0.22, by + 0.15, 3.5, 0.35, [(t, H, 16, WHITE, {'b': True})])
    text(s, x + 0.22, by + 0.52, 3.6, 0.45, [(d, B, 12, LGRAY, {'ls': 1.05})])
foot(s)

# ---------------------------------------------------------------- 5 newsletter agent
s = new()
header(s, "Your monthly letter, optional", "Who researches and writes your monthly letter?",
       "An agent can do the research and the first draft. You stay the editor.")
cw = (CW - 2 * 0.25) / 3; cy = 2.3; chh = 3.1
cols = [("1  Researched by topic", ["New and restock updates", "News and events", "Swells, co-ops and promos", "Anything else you want here?"]),
        ("2  Drafted in your voice", ["Learns from past issues", "Writes the way you write", "Nothing goes out without you"]),
        ("3  Lands in your email", ["Yours or your staff's, for review", "Reply to approve or adjust", "Reply to add a last-minute topic"])]
for i, (t, items) in enumerate(cols):
    x = MX + i * (cw + 0.25)
    card(s, x, cy, cw, chh); rect(s, x, cy, cw, 0.07, SUN)
    text(s, x + 0.3, cy + 0.3, cw - 0.6, 0.4, [(t, H, 18, INK, {'b': True})])
    lines(s, x + 0.3, cy + 0.95, cw - 0.6, items, 14, INK, 0.5)
by = cy + chh + 0.25
rect(s, MX, by, CW, BOT - by, INK)
text(s, MX + 0.35, by, CW - 0.7, BOT - by,
     [("You still send it from the tool you already use. You set the timing and can change it any time.", B, 14, WHITE, {'b': True}),
      ("It saves you the time. It does not replace your newsletter.", B, 13, LGRAY, {'sb': 3})], anchor=MSO_ANCHOR.MIDDLE)
foot(s)

# ---------------------------------------------------------------- 6 quick wins
s = new()
pic_fill(s, 'shop.jpg', 8.333, 0, 5.0, 7.5)
header(s, "A free gift, pilot or not", "Site quick wins, yours to keep",
       "I support your web guy. No paid site work.", w=7.2)
wins = ["A chat that answers before sign-in, with WhatsApp hand-off", "A real FAQ page and one contact number",
        "Faster mobile, and a popup that doesn't cover the chat", "Shipping pages that match, overseas included",
        "Service pages and more reviews"]
for i, t in enumerate(wins):
    y = 2.35 + i * 0.78
    num(s, MX, y + 0.07, i + 1)
    text(s, MX + 0.75, y, 6.4, 0.6, [(t, B, 15, INK)], anchor=MSO_ANCHOR.MIDDLE)
    if i < 4: rect(s, MX + 0.75, y + 0.64, 6.4, 0.01, EDGE)
btn = rect(s, MX, 6.35, 2.6, 0.5, INK, shape=MSO_SHAPE.ROUNDED_RECTANGLE)
tf = btn.text_frame; tf.vertical_anchor = MSO_ANCHOR.MIDDLE
para = tf.paragraphs[0]; para.alignment = PP_ALIGN.CENTER
r = para.add_run(); r.text = "Open the full list  →"; r.font.name = B; r.font.size = Pt(13); r.font.bold = True; r.font.color.rgb = WHITE
link(btn, DOC)
text(s, MX + 2.85, 6.35, 4.4, 0.5, [("Hand it to your web person.", B, 13, GRAY)], anchor=MSO_ANCHOR.MIDDLE)

# ---------------------------------------------------------------- 7 the board: stats, intake (external), to-dos (internal)
s = new()
header(s, "The board", "One simple board for what I provide",
       "To monitor the bot, the site and the newsletter. Not for running the shop.")
cw = (CW - 2 * 0.25) / 3; cy = 2.3; chh = 3.95
heads = [("Stats and health", "What the owner looks at"),
         ("Intake", "External. Each message is a ticket"),
         ("To-dos by role", "Internal. Short tickets, one routine")]
for i, (t, sub) in enumerate(heads):
    x = MX + i * (cw + 0.25)
    card(s, x, cy, cw, chh); rect(s, x, cy, cw, 0.07, SUN)
    text(s, x + 0.3, cy + 0.3, cw - 0.6, 0.4, [(t, H, 20, INK, {'b': True})])
    text(s, x + 0.3, cy + 0.75, cw - 0.6, 0.3, [(sub, B, 12, GRAY)])
iw = cw - 0.6; ty = cy + 1.25; st = 0.52
chws = [0.8, 0.8, iw - 1.8]
# stats and health
x = MX + 0.3
text(s, x, ty - 0.02, iw, 0.25, [("HEALTH", B, 11, GRAY, {'b': True})])
for j, t in enumerate(["Site", "Bot", "Newsletter"]):
    cx = x + sum(chws[:j]) + j * 0.1; chw = chws[j]
    rect(s, cx, ty + 0.3, chw, 0.4, SURF, line=EDGE)
    rect(s, cx + 0.12, ty + 0.3 + 0.145, 0.11, 0.11, LGRAY, shape=MSO_SHAPE.OVAL)
    text(s, cx + 0.3, ty + 0.3, chw - 0.35, 0.4, [(t, B, 12, INK, {'b': True})], anchor=MSO_ANCHOR.MIDDLE)
text(s, x, ty + 0.92, iw, 0.25, [("STATS", B, 11, GRAY, {'b': True})])
lines(s, x, ty + 1.25, iw, ["Conversations and top questions", "Boards people look for",
                            "Newsletter opens and clicks", "Sales from the unique links"], 13, INK, 0.35)
# intake, external
x = MX + cw + 0.25 + 0.3
for j, t in enumerate(["Email", "Site bot", "WhatsApp bot"]):
    ticket(s, x, ty + j * st, iw, t, "Ticket")
text(s, x, ty + 3 * st + 0.12, iw, 0.9, [("Every message gets an owner and a timely reply.", B, 12, GRAY, {'ls': 1.1}),
                                          ("A live inbox, not just a number.", B, 13, INK, {'b': True, 'sb': 6})])
# to-dos, internal (notes live on the tickets)
x = MX + 2 * (cw + 0.25) + 0.3
for j, (t, who) in enumerate([("Fill knowledge gaps", "Staff"), ("Approve the newsletter", "Owner"),
                              ("Approvals, blockers", "Owner"), ("System requests", "Me")]):
    ticket(s, x, ty + j * st, iw, t, who)
text(s, x, ty + 4 * st + 0.1, iw, 0.5, [("Staff and owner notes live on each ticket.", B, 12, GRAY, {'ls': 1.1})])
text(s, MX, cy + chh + 0.2, CW, 0.35, [("A layout sketch, not a screenshot. Staff can run it day to day. No numbers yet, they come from the pilot.", B, 13, GRAY)])
foot(s)

# ---------------------------------------------------------------- 8 support
s = new()
header(s, "Support", "I monitor the system and support your staff",
       "The bot is only as good as what it knows. I keep that running and growing.")
cw = (CW - 2 * 0.25) / 3; cy = 2.3; chh = 2.95
cards = [("Monthly and on demand", "I support your staff monthly and when needed, improving and updating the knowledge base together."),
         ("Events and launches", "We prepare ahead. New shop items, event dates and the likely questions are ready before the crowd arrives."),
         ("Every week", "We read what the bot missed or answered badly, and fix it. The same mistake does not come back.")]
for i, (t, d) in enumerate(cards):
    x = MX + i * (cw + 0.25)
    card(s, x, cy, cw, chh); rect(s, x, cy, cw, 0.07, SUN)
    num(s, x + 0.3, cy + 0.35, i + 1)
    text(s, x + 0.3, cy + 1.0, cw - 0.6, 0.4, [(t, H, 19, INK, {'b': True})])
    text(s, x + 0.3, cy + 1.5, cw - 0.6, 1.4, [(d, B, 13, GRAY, {'ls': 1.15})])
rect(s, MX, cy + chh + 0.25, CW, 0.75, INK)
text(s, MX + 0.35, cy + chh + 0.25, CW - 0.7, 0.75,
     [("Once a month you get a short report: what people asked, what changed.", B, 15, WHITE, {'b': True})], anchor=MSO_ANCHOR.MIDDLE)
foot(s)

# ---------------------------------------------------------------- 9 looking ahead
s = new()
header(s, "Looking ahead", "What else do you have in mind?",
       "We covered the first questions when we met. These are about what comes next.")
qs = [("What else do you have in mind for the shop?", "Tells me what to look at first once the pilot is running."),
      ("What would you want six months from now, if the pilot works?", "Tells me whether to keep it small or go wider after day 60."),
      ("Which events or launches are coming up?", "Gives me dates, so answers and newsletter are ready before."),
      ("What takes your team's time that you would like gone?", "Points to the next set-up-once thing, if there is one.")]
cw = (CW - 0.25) / 2; ch = 2.0
for i, (q, d) in enumerate(qs):
    x = MX + (i % 2) * (cw + 0.25); y = 2.35 + (i // 2) * (ch + 0.25)
    card(s, x, y, cw, ch)
    num(s, x + 0.3, y + 0.3, i + 1)
    text(s, x + 1.0, y + 0.28, cw - 1.3, 0.8, [(q, H, 18, INK, {'b': True, 'ls': 1.05})])
    text(s, x + 1.0, y + 1.1, cw - 1.3, 0.8, [("Your answer changes this: ", B, 12, GRAY, {'b': True}), (d, B, 12, GRAY)])
foot(s)

# ---------------------------------------------------------------- 10 the deal
s = new()
header(s, "The deal", "Free for 60 days. No risk.", "Set up once. What you get, what I need, and what stays on your bill.")
cw = (CW - 2 * 0.25) / 3; cy = 2.3; chh = 4.3
cols = [("What you get", ["Free set-up, no monthly fee", "I cover the systems' AI and cloud", "Switch it off any time", "Your customer list stays yours"]),
        ("What I need from you", ["Access to the tools we use", "A little time: 15 minutes of feedback every 2 weeks",
                                  "Shop info: stock, prices, rentals, FAQs", "OK to share the results as a case study"]),
        ("What stays on your bill", ["WhatsApp message fees, billed by Meta to your account", "Any Shopify add-on or email cost",
                                     "Nothing else. I ask before any new cost."])]
for i, (t, items) in enumerate(cols):
    x = MX + i * (cw + 0.25)
    card(s, x, cy, cw, chh); rect(s, x, cy, cw, 0.07, SUN)
    text(s, x + 0.3, cy + 0.3, cw - 0.6, 0.4, [(t, H, 19, INK, {'b': True})])
    yy = cy + 0.95
    for j, it in enumerate(items):
        rect(s, x + 0.3, yy + 0.08, 0.09, 0.09, SUN)
        text(s, x + 0.55, yy, cw - 0.85, 0.8, [(it, B, 13, INK, {'ls': 1.1})])
        yy += 0.8
foot(s)

# ---------------------------------------------------------------- 11 how we measure
s = new()
header(s, "How we measure", "Real numbers, not promises", "60 days, with a before and an after.")
segs = [("Weeks 1–2", "Define, integrate, set the baseline", "Today's messages and board sales, written down first."),
        ("Weeks 3–8", "Live pilot", "A short scorecard every 2 weeks."),
        ("Day 60", "Before and after", "Same numbers, compared with the baseline."),
        ("Then", "You choose", "A monthly fee, a share of sales, or I remove it. No contract.")]
sw = (CW - 3 * 0.2) / 4; sy = 2.15; sh = 2.1
for i, (a, b_, d) in enumerate(segs):
    x = MX + i * (sw + 0.2)
    dark = i == 3
    card(s, x, sy, sw, sh, INK if dark else WHITE)
    rect(s, x, sy, sw, 0.07, SUN)
    text(s, x + 0.25, sy + 0.22, sw - 0.5, 0.25, [(a.upper(), B, 12, SUN if dark else GRAY, {'b': True})])
    text(s, x + 0.25, sy + 0.55, sw - 0.5, 0.6, [(b_, H, 16, WHITE if dark else INK, {'b': True, 'ls': 1.05})])
    text(s, x + 0.25, sy + 1.2, sw - 0.5, 0.7, [(d, B, 12, LGRAY if dark else GRAY, {'ls': 1.1})])
ty = sy + sh + 0.25
text(s, MX, ty, CW, 0.3, [("HOW A SALE IS TRACKED", B, 12, GRAY, {'b': True})])
fy = ty + 0.4; fh = BOT - fy
cwid = 3.15; gap = (CW - 3 * cwid) / 2
flow = [("A bot answer or a newsletter issue", "Each one carries its own unique link."),
        ("The customer clicks through", "From WhatsApp, the shop chat or the email, back to your shop."),
        ("The order is counted", "Bot sales and newsletter sales, reported separately.")]
for i, (t, d) in enumerate(flow):
    x = MX + i * (cwid + gap)
    card(s, x, fy, cwid, fh)
    text(s, x + 0.25, fy + 0.2, cwid - 0.5, 0.6, [(t, H, 14, INK, {'b': True, 'ls': 1.05})])
    text(s, x + 0.25, fy + 0.85, cwid - 0.5, 0.6, [(d, B, 12, GRAY, {'ls': 1.1})])
    if i < 2:
        a = rect(s, x + cwid + gap / 2 - 0.14, fy + fh / 2 - 0.16, 0.28, 0.32, SUN, shape=MSO_SHAPE.ISOSCELES_TRIANGLE)
        a.rotation = 90
foot(s)

# ---------------------------------------------------------------- 12 WSL
s = new()
header(s, "WSL, from public sources", "What I found about WSL and the shop", "Public sources only.")
ins = [("Kudo Surf is the named merch partner", "WSL's event guide lists Kudo Surf official event merchandise for the 2026 Philippines Pro. The official store's PH Pro collection says it was made with Kudo Surf."),
       ("Two stores, two kinds of buyer", "wslstore.com is one Shopify store in US dollars. Delivery to other countries is listed at 29–50 working days. Your shop sells in pesos with cash on delivery."),
       ("Some official-store items sold out", "Some PH Pro items on wslstore.com showed Sold out or More stock coming soon.")]
rh = 0.95
for i, (t, d) in enumerate(ins):
    y = 2.2 + i * (rh + 0.15)
    card(s, MX, y, CW, rh); rect(s, MX, y, 0.07, rh, SUN)
    text(s, MX + 0.35, y + 0.17, 3.9, rh - 0.2, [(t, H, 16, INK, {'b': True, 'ls': 1.05})])
    text(s, MX + 4.4, y + 0.17, CW - 4.7, rh - 0.2, [(d, B, 12, GRAY, {'ls': 1.12})])
by = 2.2 + 3 * (rh + 0.15) + 0.1; bh = BOT + 0.05 - by
rect(s, MX, by, CW, bh, INK)
text(s, MX + 0.4, by, 7.2, bh, [("What are your goals here?", H, 28, WHITE, {'b': True})], anchor=MSO_ANCHOR.MIDDLE)
foot(s)

# ---------------------------------------------------------------- 13 integration plan
s = new()
header(s, "Next step", "Integration plan, top to bottom", w=7.4)
plan = [("Validate access", "We check together that every tool connects, before anything goes live."),
        ("Knowledge", "You share stock, prices, rentals and FAQs. I load them."),
        ("Connect", "WhatsApp first, then the same bot on the shop chat."),
        ("Site fix", "I support your web guy with the quick-wins list."),
        ("Newsletter", "Optional. If you want it, the agent starts drafting to your email."),
        ("Baseline, then live", "Unique links on. The 60 days start.")]
ry = 1.75; rs = 0.78
for i, (t, d) in enumerate(plan):
    y = ry + i * rs
    num(s, MX, y + 0.05, i + 1)
    text(s, MX + 0.75, y, 2.3, 0.6, [(t, H, 15, INK, {'b': True, 'ls': 1.0})], anchor=MSO_ANCHOR.MIDDLE)
    text(s, MX + 3.1, y, 4.1, 0.6, [(d, B, 12, GRAY, {'ls': 1.1})], anchor=MSO_ANCHOR.MIDDLE)
    if i < 5: rect(s, MX + 0.23, y + 0.55, 0.01, 0.23, LGRAY)
px = 8.15; pw = 13.333 - px
rect(s, px, 0, pw, 7.5, INK)
tx = px + 0.5; tw = pw - 1.0
text(s, tx, 0.75, tw, 0.3, [("WHAT I NEED TO START", B, 12, SUN, {'b': True})])
text(s, tx, 1.2, tw, 2.6, [("Access to your tools", H, 24, WHITE, {'b': True}),
                           ("WhatsApp Business, Shopify, and your newsletter tool if you take it.", B, 13, LGRAY, {'sb': 2}),
                           ("A little time", H, 24, WHITE, {'b': True, 'sb': 16}),
                           ("Your shop info, and short feedback every 2 weeks.", B, 13, LGRAY, {'sb': 2})])
pic(s, 'logo_white.png', tx, 5.15, h=0.8)
ph = text(s, tx + 1.05, 5.3, 3.5, 0.3, [("[phone redacted]", B, 13, WHITE)]); link(ph, "https://wa.me/[redacted]")
em = text(s, tx + 1.05, 5.65, 3.5, 0.3, [("[email redacted]", B, 13, WHITE)]); link(em, "mailto:[email redacted]")
text(s, tx, 6.55, tw, 0.3, [("Oren Elimelech", B, 11, LGRAY)])
text(s, MX, 6.98, 6, 0.25, [("Kudo Surf x Oren Elimelech  ·  60-day free pilot", B, 11, GRAY)])

p.save(OUT)
print("saved", OUT)
