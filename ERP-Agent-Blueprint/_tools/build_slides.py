"""Build the Video 1 and Video 2 lesson slide decks on the Slidesgo 'ADAPTADA' theme.

Usage:  .venv/bin/python ERP-Agent-Blueprint/_tools/build_slides.py <assets_dir>
assets_dir holds  icons/<Name>_<w|g|m|r>.png, icons/logo_<name>.png and img/*.jpg (frames from the final videos).
Output: Video_01/V01_Slides.pptx, Video_02/V02_Slides.pptx
"""
import copy, os, sys
from pptx import Presentation
from pptx.util import Inches, Pt, Emu
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from pptx.oxml.ns import qn
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
THEME = os.path.join(ROOT, 'ADAPTADA - Technology Consulting Toolkit by Slidesgo.pptx')
A = sys.argv[1]
ICON = os.path.join(A, 'icons')
IMG = os.path.join(A, 'img')
CAP = os.path.join(ROOT, '_video', 'public')
os.makedirs(os.path.join(A, 'crops'), exist_ok=True)

# Theme palette (from the template's theme3.xml)
G, M, T, LM, TX = '305C54', '44D4B4', '4C9484', '93E6D3', '212121'
MUTED, CARD, TINT, LINE, RED = '55625F', 'FFFFFF', 'E2F5EF', 'C9D6D2', 'C0392B'
BODY, HEAD = 'Open Sans', 'Inconsolata'


def rgb(h):
    return RGBColor.from_string(h)


# ------------------------------------------------------------------ deck plumbing
def new_deck():
    p = Presentation(THEME)
    lst = p.slides._sldIdLst
    for sid in list(lst):
        p.part.drop_rel(sid.get(qn('r:id')))
        lst.remove(sid)
    return p


def layout(p, name):
    for l in p.slide_masters[0].slide_layouts:
        if l.name == name:
            return l
    raise KeyError(name)


def slide(p, lay='TITLE_ONLY', title=None, notes=None):
    s = p.slides.add_slide(layout(p, lay))
    if title is not None:
        s.shapes.title.text = title
    for ph in list(s.placeholders):  # remove unused placeholders
        if ph.has_text_frame and not ph.text_frame.text.strip():
            ph._element.getparent().remove(ph._element)
    if notes:
        s.notes_slide.notes_text_frame.text = notes
    return s


def _bullet(par, on, color=T):
    pPr = par._p.get_or_add_pPr()
    for tag in ('a:buNone', 'a:buChar', 'a:buClr', 'a:buSzPct', 'a:buFont'):
        for e in pPr.findall(qn(tag)):
            pPr.remove(e)
    if on:
        pPr.set('marL', str(Emu(Inches(0.22))))
        pPr.set('indent', str(-Emu(Inches(0.2))))
        clr = pPr.makeelement(qn('a:buClr'), {})
        c = clr.makeelement(qn('a:srgbClr'), {'val': color}); clr.append(c)
        pPr.append(clr)
        pPr.append(pPr.makeelement(qn('a:buFont'), {'typeface': 'Arial'}))
        pPr.append(pPr.makeelement(qn('a:buChar'), {'char': '•'}))
    else:
        pPr.set('marL', '0'); pPr.set('indent', '0')
        pPr.append(pPr.makeelement(qn('a:buNone'), {}))


def text(s, x, y, w, h, paras, size=14, color=TX, bold=False, align='l', anchor='t', font=BODY,
         bullets=False, space=4, line=None, name=None):
    """paras: str | list of (str | list of runs). run = str | (str, {bold,color,size,font,italic})."""
    tb = s.shapes.add_textbox(Inches(x), Inches(y), Inches(w), Inches(h))
    if name: tb.name = name
    tf = tb.text_frame
    tf.word_wrap = True
    tf.margin_left = tf.margin_right = tf.margin_top = tf.margin_bottom = 0
    tf.vertical_anchor = {'t': MSO_ANCHOR.TOP, 'm': MSO_ANCHOR.MIDDLE, 'b': MSO_ANCHOR.BOTTOM}[anchor]
    if isinstance(paras, str):
        paras = [paras]
    for i, para in enumerate(paras):
        par = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
        par.alignment = {'l': PP_ALIGN.LEFT, 'c': PP_ALIGN.CENTER, 'r': PP_ALIGN.RIGHT}[align]
        par.space_after = Pt(space)
        if line: par.line_spacing = line
        _bullet(par, bullets)
        runs = para if isinstance(para, list) else [para]
        for r in runs:
            t, o = (r, {}) if isinstance(r, str) else r
            run = par.add_run(); run.text = t
            f = run.font
            f.name = o.get('font', font); f.size = Pt(o.get('size', size))
            f.bold = o.get('bold', bold); f.italic = o.get('italic', False)
            f.color.rgb = rgb(o.get('color', color))
    return tb


def box(s, x, y, w, h, fill=CARD, line=None, radius=0.12, shape=MSO_SHAPE.ROUNDED_RECTANGLE, shadow=False, name=None):
    sh = s.shapes.add_shape(shape, Inches(x), Inches(y), Inches(w), Inches(h))
    if name: sh.name = name
    if shape == MSO_SHAPE.ROUNDED_RECTANGLE:
        sh.adjustments[0] = min(0.5, radius / min(w, h))
    if fill is None:
        sh.fill.background()
    else:
        sh.fill.solid(); sh.fill.fore_color.rgb = rgb(fill)
    if line:
        sh.line.color.rgb = rgb(line); sh.line.width = Pt(1)
    else:
        sh.line.fill.background()
    if shadow:
        sp = sh._element.spPr
        eff = sp.makeelement(qn('a:effectLst'), {})
        sd = eff.makeelement(qn('a:outerShdw'), {'blurRad': '190500', 'dist': '38100', 'dir': '5400000', 'algn': 't', 'rotWithShape': '0'})
        c = sd.makeelement(qn('a:srgbClr'), {'val': '1F3A34'})
        a = c.makeelement(qn('a:alpha'), {'val': '16000'}); c.append(a); sd.append(c); eff.append(sd); sp.append(eff)
    else:
        sh.shadow.inherit = False
    sh.text_frame.text = ''
    return sh


def icon(s, name, x, y, d, color='w', bg=G):
    """Icon in a filled circle (bg) or bare (bg=None)."""
    if bg:
        box(s, x, y, d, d, fill=bg, shape=MSO_SHAPE.OVAL)
        pad = d * 0.24
        s.shapes.add_picture(os.path.join(ICON, f'{name}_{color}.png'), Inches(x + pad), Inches(y + pad), Inches(d - 2 * pad), Inches(d - 2 * pad))
    else:
        s.shapes.add_picture(os.path.join(ICON, f'{name}_{color}.png'), Inches(x), Inches(y), Inches(d), Inches(d))


def logo(s, name, x, y, w, h):
    path = os.path.join(ICON, f'logo_{name}.png')
    iw, ih = Image.open(path).size
    sc = min(w / iw, h / ih)
    s.shapes.add_picture(path, Inches(x + (w - iw * sc) / 2), Inches(y + (h - ih * sc) / 2), Inches(iw * sc), Inches(ih * sc))


def crop(src, bx, key):
    out = os.path.join(A, 'crops', key + '.jpg')
    im = Image.open(src).convert('RGB')
    if bx: im = im.crop(bx)
    im.thumbnail((2400, 2400))
    im.save(out, quality=90)
    return out


def pic(s, path, x, y, w, h, frame=True, align='c'):
    """Fit image inside (x,y,w,h), keep aspect, optional white card frame with shadow."""
    iw, ih = Image.open(path).size
    sc = min(w / iw, h / ih)
    pw, ph = iw * sc, ih * sc
    px = x + (w - pw) / 2 if align == 'c' else x
    py = y + (h - ph) / 2
    if frame:
        box(s, px - 0.06, py - 0.06, pw + 0.12, ph + 0.12, fill=CARD, radius=0.08, shadow=True)
    pc = s.shapes.add_picture(path, Inches(px), Inches(py), Inches(pw), Inches(ph))
    pc.line.color.rgb = rgb('DCE3E1'); pc.line.width = Pt(0.75)
    return px, py, pw, ph


def pill(s, x, y, w, h, label, fill=G, color='FFFFFF', size=12, bold=True):
    box(s, x, y, w, h, fill=fill, radius=h / 2)
    text(s, x, y, w, h, label, size=size, color=color, bold=bold, align='c', anchor='m')


def numdot(s, n, x, y, d=0.42, fill=M, color=G, size=14):
    box(s, x, y, d, d, fill=fill, shape=MSO_SHAPE.OVAL)
    text(s, x, y, d, d, str(n), size=size, color=color, bold=True, align='c', anchor='m', font=HEAD)


def card(s, x, y, w, h, head, body, ic=None, fill=CARD, head_size=15, body_size=12, icon_bg=G, shadow=True):
    box(s, x, y, w, h, fill=fill, shadow=shadow)
    tx = x + 0.2
    if ic:
        icon(s, ic, x + 0.2, y + 0.2, 0.46, bg=icon_bg)
        text(s, x + 0.78, y + 0.2, w - 0.95, 0.46, head, size=head_size, bold=True, color=G, anchor='m')
        text(s, tx, y + 0.78, w - 0.4, h - 0.9, body, size=body_size, color=TX)
    else:
        text(s, tx, y + 0.18, w - 0.4, 0.4, head, size=head_size, bold=True, color=G)
        text(s, tx, y + 0.62, w - 0.4, h - 0.75, body, size=body_size, color=TX)


def tag(s, label):
    """Small kicker label, top right, like the template's section tags."""
    text(s, 4.2, 0.12, 5.4, 0.25, label, size=10, color=T, bold=True, align='r')


def credits(p, video):
    s = slide(p, 'TITLE_ONLY', 'Credits')
    text(s, 0.78, 1.4, 8.2, 2.4, [
        'Presentation template: ADAPTADA Technology Consulting Toolkit by Slidesgo (slidesgo.com), with infographics by Freepik.',
        'Icons: Lucide (lucide.dev). Portraits: Unsplash (Unsplash License).',
        'Screenshots: Odoo, n8n, Claude, Gmail and Google Sheets, captured for this course. All BrightLeaf data is fictional.',
    ], size=13, color=MUTED, bullets=True, space=10)
    text(s, 0.78, 4.6, 8.4, 0.4, f'The ERP Agent Blueprint · {video}', size=12, color=T, bold=True)


# ------------------------------------------------------------------ VIDEO 1
def build_v01():
    p = new_deck()
    V = 'VIDEO 1 · WHY YOUR ERP NEEDS AN AI AGENT'

    # 1 Title
    s = slide(p, 'TITLE', 'Why Your ERP Needs an AI Agent', notes='Welcome. In this lesson: what an AI agent really is, a demo of Stocky, and the map of the course.')
    text(s, 0.78, 3.9, 5.6, 0.4, 'The ERP Agent Blueprint · Video 1', size=16, color=G, bold=True)
    text(s, 0.78, 4.3, 5.6, 0.4, 'Beginner · 16 minutes · No code', size=13, color=MUTED)
    icon(s, 'Bot', 6.85, 1.25, 2.3, bg=G)
    pill(s, 6.95, 3.75, 2.1, 0.42, 'Meet Stocky', fill=M, color=G, size=13)

    # 2 576 hours
    s = slide(p, 'TITLE_ONLY', 'The 576-hour problem', notes='12 hours a week of copying numbers, chasing suppliers and building the Monday report adds up to 576 hours a year.')
    tag(s, V)
    text(s, 0.78, 1.35, 4.2, 1.4, '576', size=96, bold=True, color=G, font=HEAD)
    text(s, 0.82, 2.75, 4.2, 0.4, 'hours a year on repetitive ERP work', size=15, color=TX, bold=True)
    rows = [('12 h', 'a week: copying ERP numbers, chasing suppliers, the Monday report'), ('× 48', 'working weeks'), ('≈ 14', 'working weeks: three and a half months')]
    for i, (a, b) in enumerate(rows):
        y = 3.3 + i * 0.55
        text(s, 0.82, y, 0.85, 0.45, a, size=17, bold=True, color=T, font=HEAD, anchor='m')
        text(s, 1.7, y, 3.4, 0.45, b, size=12, color=TX, anchor='m')
    # 52-week calendar, 14 weeks shaded
    box(s, 5.35, 1.35, 3.9, 3.75, fill=CARD, shadow=True)
    text(s, 5.6, 1.5, 3.4, 0.35, 'One year = 52 weeks', size=13, bold=True, color=G)
    for k in range(52):
        cx, cy = 5.6 + (k % 8) * 0.43, 1.98 + (k // 8) * 0.38
        box(s, cx, cy, 0.34, 0.28, fill=(G if k >= 38 else 'E7ECEA'), radius=0.05)
    pill(s, 5.6, 4.62, 3.4, 0.34, '14 weeks lost to copy-and-paste', fill=TINT, color=G, size=11)

    # 3 BrightLeaf
    s = slide(p, 'TITLE_ONLY', 'Meet BrightLeaf Supplies', notes='Our case study for the whole course. Fictional distributor in Columbus, Ohio, running on Odoo.')
    tag(s, V)
    box(s, 0.78, 1.35, 3.0, 3.75, fill=G, shadow=True)
    icon(s, 'Warehouse', 1.0, 1.6, 0.6, color='g', bg=M)
    text(s, 1.0, 2.35, 2.6, 0.7, 'BrightLeaf Supplies', size=18, bold=True, color='FFFFFF')
    text(s, 1.0, 3.0, 2.6, 2.0, ['Industrial & packaging supplies', 'Warehouse in Columbus, Ohio', 'Customers across the US and Canada', 'Runs on Odoo'], size=12, color='FFFFFF', bullets=True, space=6)
    cast = [('sarah', 'Sarah Mitchell', 'Procurement & Inventory Manager', 'Our hero. 12 h a week on manual ERP work.'),
            ('tom', 'Tom', 'Warehouse lead', 'Knows what is really on the shelf.'),
            ('harrison', 'Mr. Harrison', 'Operations Director', 'Wants the Monday stock report.')]
    for i, (f, n, r, d) in enumerate(cast):
        y = 1.35 + i * 1.28
        box(s, 4.05, y, 5.17, 1.13, fill=CARD, shadow=True)
        s.shapes.add_picture(os.path.join(CAP, 'faces', f + '.jpg'), Inches(4.22), Inches(y + 0.14), Inches(0.85), Inches(0.85))
        text(s, 5.25, y + 0.12, 3.8, 0.3, n, size=14, bold=True, color=G)
        text(s, 5.25, y + 0.42, 3.8, 0.25, r, size=11, bold=True, color=T)
        text(s, 5.25, y + 0.7, 3.8, 0.3, d, size=11, color=MUTED)

    # 4 Promise
    s = slide(p, 'TITLE_ONLY', 'The promise of this course', notes='By the end you will have built a working agent that does these four things, without writing code.')
    tag(s, V)
    text(s, 0.78, 1.2, 8.4, 0.4, 'By the end, you will have built a working AI agent that:', size=14, color=MUTED)
    items = [('Archive', 'Reads your ERP', 'Stock levels from Odoo'), ('CloudRain', 'Checks outside data', 'Weather, currency, holidays'),
             ('FileSpreadsheet', 'Writes to a database', 'Every decision logged'), ('Mail', 'Alerts you', 'Email with Approve / Decline')]
    for i, (ic, h, b) in enumerate(items):
        x = 0.78 + i * 2.15
        box(s, x, 1.8, 1.95, 2.2, fill=CARD, shadow=True)
        icon(s, ic, x + 0.65, 2.0, 0.65, bg=G)
        text(s, x + 0.12, 2.8, 1.71, 0.5, h, size=14, bold=True, color=G, align='c')
        text(s, x + 0.12, 3.3, 1.71, 0.6, b, size=11, color=MUTED, align='c')
    pill(s, 3.1, 4.35, 3.8, 0.5, '0 lines of code', fill=M, color=G, size=16)

    # 5 Monday email
    s = slide(p, 'TITLE_ONLY', "Stocky's Monday 7:00 AM email", notes='The finished agent. It checked 10 products, found 4 below reorder point and explains its reasoning. BL-1005 gets a risk note.')
    tag(s, V)
    pic(s, os.path.join(IMG, 'email.jpg'), 0.78, 1.3, 5.6, 3.85)
    facts = [('10', 'products checked'), ('4', 'below reorder point'), ('$7,281', 'total suggested spend')]
    for i, (a, b) in enumerate(facts):
        y = 1.3 + i * 0.72
        text(s, 6.7, y, 1.25, 0.6, a, size=22, bold=True, color=G, font=HEAD, anchor='m')
        text(s, 7.95, y, 1.3, 0.6, b, size=11, color=TX, anchor='m')
    box(s, 6.7, 3.55, 2.55, 1.3, fill=TINT)
    text(s, 6.85, 3.65, 2.3, 1.15, [[('BL-1005 risk: ', {'bold': True, 'color': RED}), 'storms in Shenzhen, US Thanksgiving next week, 21-day lead time. '], [('"Order today."', {'bold': True, 'color': G})]], size=11)

    # 6 Behind the curtain
    s = slide(p, 'TITLE_ONLY', 'Behind the curtain: the Stocky workflow', notes='Every box is one step in n8n. No code.')
    tag(s, V)
    pic(s, crop(os.path.join(CAP, 'cap', 'n8n_stocky.png'), (0, 260, 3840, 1560), 'n8n_stocky'), 0.78, 1.25, 8.44, 2.75)
    steps = [('Timer', 'Timer'), ('Archive', 'Odoo'), ('Bot', 'AI Agent'), ('CloudRain', 'Weather · FX · Holidays'), ('FileSpreadsheet', 'Sheet log'), ('Mail', 'Email + approval'), ('ShoppingCart', 'Draft RFQs')]
    for i, (ic, lb) in enumerate(steps):
        x = 0.78 + i * 1.22
        icon(s, ic, x + 0.3, 4.2, 0.42, bg=(M if ic == 'Bot' else G), color=('g' if ic == 'Bot' else 'w'))
        text(s, x - 0.05, 4.68, 1.12, 0.45, lb, size=10, color=TX, bold=True, align='c')

    # 7 Human click
    s = slide(p, 'TITLE_ONLY', 'The human click', notes='Stocky prepares; Sarah approves. Draft RFQs appear in Odoo only after she clicks Approve.')
    tag(s, V)
    box(s, 0.78, 1.3, 2.7, 3.8, fill='EEF1F0', shadow=False)
    icon(s, 'Clock', 1.08, 1.55, 0.55, bg=MUTED)
    text(s, 1.08, 2.25, 2.2, 0.4, 'Before', size=13, bold=True, color=MUTED)
    text(s, 1.08, 2.6, 2.3, 0.8, '~3 hours', size=30, bold=True, color=MUTED, font=HEAD)
    text(s, 1.08, 3.35, 2.2, 1.5, 'every Monday morning: export, copy, check, email', size=12, color=MUTED)
    box(s, 3.68, 1.3, 2.7, 3.8, fill=G, shadow=True)
    icon(s, 'Hand', 3.98, 1.55, 0.55, color='g', bg=M)
    text(s, 3.98, 2.25, 2.2, 0.4, 'With Stocky', size=13, bold=True, color=M)
    text(s, 3.98, 2.6, 2.3, 0.8, '90 sec', size=30, bold=True, color='FFFFFF', font=HEAD)
    text(s, 3.98, 3.35, 2.2, 0.8, 'read the email, click Approve', size=12, color='FFFFFF')
    pill(s, 3.98, 4.35, 1.2, 0.4, 'Approve', fill='1E9E50', size=12)
    box(s, 6.6, 1.3, 2.62, 2.55, fill=CARD, shadow=True)
    text(s, 6.78, 1.4, 2.3, 0.3, 'DRAFT RFQs IN ODOO', size=10, bold=True, color=T)
    rfqs = [('P00001', 'PackRight', '$1,547'), ('P00002', 'SafeHands', '$1,872'), ('P00003', 'Global Lift', '$1,216'), ('P00004', 'Gulf Lubricants', '$2,646')]
    for i, (a, b, c) in enumerate(rfqs):
        y = 1.75 + i * 0.42
        text(s, 6.78, y, 0.75, 0.35, a, size=10, bold=True, color=G, anchor='m')
        text(s, 7.5, y, 1.0, 0.35, b, size=10, anchor='m')
        text(s, 8.35, y, 0.75, 0.35, c, size=10, align='r', anchor='m')
    text(s, 6.78, 3.45, 2.32, 0.3, [[('Total ', {'color': MUTED}), ('$7,281', {'bold': True, 'color': G})]], size=11, align='r')
    text(s, 6.6, 4.05, 2.62, 1.05, [[('Only after Approve. ', {'bold': True, 'color': G}), 'Stocky prepares; Sarah decides.']], size=12)

    # 8 Sarah's Monday before
    s = slide(p, 'TITLE_ONLY', "Sarah's Monday before Stocky", notes='The job asked her to be a copy machine, a calculator and an analyst at once.')
    tag(s, V)
    tasks = ['Export stock from Odoo', 'Copy & paste into Excel', 'Fix broken formulas', 'Highlight the red rows', 'Email suppliers for dates', "Build Mr. Harrison's report"]
    text(s, 0.78, 1.25, 4, 0.35, '8:30 AM → 11:00 AM', size=14, bold=True, color=T, font=HEAD)
    for i, t in enumerate(tasks):
        y = 1.7 + i * 0.56
        numdot(s, i + 1, 0.78, y, d=0.4, size=12)
        text(s, 1.35, y, 3.6, 0.4, t, size=13, anchor='m')
    # 60-row sheet with row 41 red
    box(s, 5.5, 1.25, 3.72, 3.9, fill=CARD, shadow=True)
    text(s, 5.7, 1.38, 3.3, 0.3, 'Monday report: 60 rows', size=12, bold=True, color=G)
    for r in range(60):
        cx, cy = 5.7 + (r // 20) * 1.08, 1.78 + (r % 20) * 0.135
        box(s, cx, cy, 0.98, 0.09, fill=(RED if r == 40 else 'E2E8E6'), radius=0.02)
    text(s, 5.7, 4.55, 3.3, 0.5, [[('Stretch wrap', {'bold': True, 'color': RED}), ' was on the report... in row 41.']], size=12)

    # 9 Three words
    s = slide(p, 'TITLE_ONLY', 'Three words, three different things', notes='Chatbot talks. Automation follows a fixed recipe. An agent reasons toward a goal, uses tools and acts with approval.')
    tag(s, V)
    cols = [('MessageSquare', 'Chatbot', 'e.g. Claude, ChatGPT', ['Talks', 'No access to your systems', 'You do the work']),
            ('ListOrdered', 'Automation', 'e.g. an n8n IF rule', ['Follows fixed steps', 'Fast and reliable', 'No judgement']),
            ('Bot', 'AI Agent', 'e.g. Stocky', ['Reasons toward a goal', 'Uses tools', 'Acts with approval'])]
    for i, (ic, h, e, bl) in enumerate(cols):
        x = 0.78 + i * 2.88
        dark = i == 2
        box(s, x, 1.3, 2.68, 3.8, fill=(G if dark else CARD), shadow=True)
        icon(s, ic, x + 0.25, 1.5, 0.6, bg=(M if dark else G), color=('g' if dark else 'w'))
        text(s, x + 0.25, 2.25, 2.3, 0.4, h, size=18, bold=True, color=('FFFFFF' if dark else G))
        text(s, x + 0.25, 2.65, 2.3, 0.3, e, size=11, color=(LM if dark else T))
        text(s, x + 0.25, 3.15, 2.3, 1.8, bl, size=13, color=('FFFFFF' if dark else TX), bullets=True, space=8)

    # 10 Chatbot test
    s = slide(p, 'TITLE_ONLY', 'Test 1: the chatbot', notes='A brilliant brain in a room with no doors. It can only think about what you type into it.')
    tag(s, V)
    pic(s, crop(os.path.join(CAP, 'cap', 'claude_answer.png'), (1100, 180, 2900, 1500), 'claude'), 0.78, 1.25, 4.3, 3.9)
    box(s, 5.4, 1.3, 3.82, 1.0, fill=TINT)
    text(s, 5.55, 1.38, 3.55, 0.85, [[('Question: ', {'bold': True, 'color': G}), '"How many Steel Hex Bolts M10 do we have in stock right now?"']], size=12, anchor='m')
    box(s, 5.4, 2.45, 3.82, 0.85, fill=CARD, shadow=True)
    text(s, 5.55, 2.5, 3.55, 0.75, [[('Answer: ', {'bold': True, 'color': G}), "it can't see BrightLeaf's inventory system."]], size=12, anchor='m')
    icon(s, 'Lock', 5.4, 3.6, 0.6, bg=G)
    text(s, 6.15, 3.55, 3.1, 1.2, [[('A brilliant brain in a room with no doors.', {'bold': True, 'color': G})], 'It talks. It cannot open Odoo or send an email.'], size=13)

    # 11 Automation test
    s = slide(p, 'TITLE_ONLY', 'Test 2: the automation', notes='The rule follows the recipe exactly, even when the rule is wrong. 26 is one above 25, so it stays silent.')
    tag(s, V)
    pic(s, crop(os.path.join(CAP, 'cap', 'n8n_old_if.png'), (900, 120, 2500, 800), 'n8n_if'), 0.78, 1.25, 4.6, 2.6)
    box(s, 0.78, 4.05, 4.6, 1.05, fill=G)
    text(s, 0.98, 4.1, 4.2, 0.95, [[('IF ', {'bold': True, 'color': M}), 'quantity on hand < reorder point'], [('THEN ', {'bold': True, 'color': M}), 'send an email']], size=14, color='FFFFFF', anchor='m', font=HEAD)
    box(s, 5.65, 1.25, 3.57, 3.85, fill=CARD, shadow=True)
    text(s, 5.85, 1.4, 3.2, 0.3, 'WHAT IF…', size=11, bold=True, color=T)
    text(s, 5.85, 1.7, 3.2, 0.5, 'Pallet jack wheels: 26 on hand', size=14, bold=True, color=G)
    text(s, 5.85, 2.2, 3.2, 0.3, 'Reorder point 25  →  26 > 25', size=12, color=TX)
    text(s, 5.85, 2.65, 3.2, 1.3, ['Supplier in Shenzhen', 'Storms and a holiday coming', '21-day lead time'], size=12, bullets=True, space=4)
    pill(s, 5.85, 4.4, 3.2, 0.44, 'No alert. It stays silent.', fill=RED, size=12)

    # 12 Agent test
    s = slide(p, 'TITLE_ONLY', 'Test 3: the agent', notes="Nobody wrote a 'Shenzhen plus rain plus holiday' rule. The agent worked it out from a goal, tools and rules.")
    tag(s, V)
    pic(s, crop(os.path.join(CAP, 'cap', 'n8n_agent_panel.png'), (720, 300, 2240, 1950), 'agent'), 0.78, 1.25, 3.4, 3.9)
    box(s, 4.45, 1.25, 4.77, 2.05, fill=G, shadow=True)
    text(s, 4.65, 1.35, 4.4, 0.3, "STOCKY'S INSTRUCTIONS (PLAIN ENGLISH)", size=10, bold=True, color=M)
    text(s, 4.65, 1.65, 4.4, 1.6, '"Check every product against its reorder point. For suppliers outside the US, consider weather, currency and holidays. Never send a purchase order without Sarah\'s approval. Explain your reasoning."', size=11, color='FFFFFF')
    tools = [('Archive', 'Odoo'), ('CloudRain', 'Weather'), ('Coins', 'Currency'), ('CalendarDays', 'Holidays'), ('FileSpreadsheet', 'Sheets')]
    for i, (ic, lb) in enumerate(tools):
        x = 4.45 + i * 0.96
        icon(s, ic, x + 0.17, 3.48, 0.5, bg=M, color='g')
        text(s, x - 0.05, 4.02, 1.0, 0.3, lb, size=10, bold=True, align='c')
    text(s, 4.45, 4.45, 4.77, 0.65, [[('It worked it out. ', {'bold': True, 'color': G}), 'Goal + tools + rules, and it decides which tool to use and when.']], size=12)

    # 13 Pause & Think
    s = slide(p, 'TITLE_ONLY', 'Pause & think: which tool fits?', notes='Pause the video and decide for each task before you look at the answers.')
    tag(s, V)
    tasks = [('Every night, copy yesterday\'s sales orders from Odoo into a Google Sheet', 'Automation', 'Same steps, every time'),
             ('Read 40 supplier emails and work out which shipments are delayed', 'AI Agent', 'Messy text + judgement + stock data'),
             ('Rewrite an email to a late supplier: polite but firm', 'Chatbot', 'Just words to draft')]
    for i, (t, a, why) in enumerate(tasks):
        y = 1.3 + i * 1.28
        box(s, 0.78, y, 8.44, 1.1, fill=CARD, shadow=True)
        numdot(s, i + 1, 1.0, y + 0.32, d=0.46)
        text(s, 1.65, y + 0.12, 4.9, 0.86, t, size=13, anchor='m')
        pill(s, 6.75, y + 0.18, 2.25, 0.4, a, fill=(G if a == 'AI Agent' else (T if a == 'Automation' else M)), color=('FFFFFF' if a != 'Chatbot' else G), size=12)
        text(s, 6.75, y + 0.64, 2.3, 0.35, why, size=10, color=MUTED, align='c')

    # 14 Five parts
    s = slide(p, 'TITLE_ONLY', 'The five parts of every agent', notes='Miss one and you do not have an agent you can trust. Beginner mistake: full power on day one. Start with read and suggest.')
    tag(s, V)
    parts = [('Brain', '1 Brain', 'The AI model (LLM): Claude or ChatGPT'), ('ClipboardList', '2 Instructions', 'The day-one briefing'),
             ('Wrench', '3 Tools', 'The doors you open: Odoo, weather, email'), ('NotebookPen', '4 Memory', 'A notebook: the Google Sheet log'),
             ('UserCheck', '5 Human supervisor', 'You approve before money moves')]
    for i, (ic, h, b) in enumerate(parts):
        x = 0.78 + i * 1.7
        dark = i == 4
        box(s, x, 1.3, 1.56, 2.6, fill=(G if dark else CARD), shadow=True)
        icon(s, ic, x + 0.45, 1.5, 0.66, bg=(M if dark else G), color=('g' if dark else 'w'))
        text(s, x + 0.1, 2.3, 1.36, 0.6, h, size=13, bold=True, color=('FFFFFF' if dark else G), align='c')
        text(s, x + 0.1, 2.88, 1.36, 0.95, b, size=10, color=('FFFFFF' if dark else MUTED), align='c')
    box(s, 0.78, 4.15, 8.44, 0.95, fill=TINT)
    icon(s, 'TriangleAlert', 1.0, 4.36, 0.5, bg=RED)
    text(s, 1.7, 4.2, 7.3, 0.85, [[('Beginner mistake: ', {'bold': True, 'color': RED}), 'giving full power on day one. Start with "read and suggest", then "draft", and keep "send" and "spend" behind a human click.']], size=12, anchor='m')

    # 15 Course map + toolkit
    s = slide(p, 'TITLE_ONLY', 'Your course map and toolkit', notes='Videos 1 to 5 are the foundations. Videos 6 to 10 build Stocky step by step. Every tool has a free tier or trial.')
    tag(s, V)
    found = ['Why agents', 'ERP & Odoo', 'APIs', 'Databases', 'No-code toolkit']
    build = ['Reads the ERP', 'Drafts POs', 'Outside risk', 'Memory & report', 'Go live + capstone']
    text(s, 0.78, 1.2, 4.0, 0.3, 'FOUNDATIONS', size=11, bold=True, color=T)
    text(s, 0.78, 2.35, 4.0, 0.3, 'BUILD STOCKY', size=11, bold=True, color=T)
    for row, (items, y, off) in enumerate([(found, 1.5, 0), (build, 2.65, 5)]):
        for i, lb in enumerate(items):
            x = 0.78 + i * 1.7
            box(s, x, y, 1.56, 0.66, fill=(G if row else CARD), shadow=True)
            text(s, x + 0.1, y + 0.04, 0.4, 0.58, str(off + i + 1), size=18, bold=True, color=(M if row else T), font=HEAD, anchor='m')
            text(s, x + 0.48, y + 0.04, 1.03, 0.58, lb, size=10, bold=True, color=('FFFFFF' if row else G), anchor='m')
    text(s, 0.78, 3.55, 4.0, 0.3, 'YOUR TOOLKIT (ALL FREE TIERS OR TRIALS)', size=11, bold=True, color=T)
    logos = [('odoo_mark', 'Odoo'), ('n8n_mark', 'n8n'), ('claude_mark', 'Claude'), ('openai_mark', 'ChatGPT'), ('sheets', 'Sheets'), ('gmail', 'Gmail')]
    for i, (lg, lb) in enumerate(logos):
        x = 0.78 + i * 1.0
        box(s, x, 3.85, 0.88, 0.85, fill=CARD, shadow=True)
        logo(s, lg, x + 0.22, 3.93, 0.44, 0.4)
        text(s, x, 4.38, 0.88, 0.25, lb, size=9, bold=True, color=G, align='c')
    text(s, 6.85, 3.9, 2.4, 0.75, ['Open-Meteo (weather)', 'Frankfurter (currency)', 'Nager.Date (holidays)'], size=10, color=TX, space=1)
    text(s, 0.78, 4.85, 8.4, 0.3, 'Nothing to install on your computer. Odoo and n8n both run in your browser.', size=11, color=MUTED)

    # 16 Recap + activity
    s = slide(p, 'TITLE_ONLY', 'Recap and your next steps', notes='Three takeaways, then the activity workbook and the quiz before Video 2.')
    tag(s, V)
    tk = [('A chatbot talks, an automation follows, an agent reasons and acts.'), ('Every agent = brain + instructions + tools + memory + human.'), ("The goal: give Sarah back her 576 hours, not replace her.")]
    for i, t in enumerate(tk):
        y = 1.3 + i * 0.78
        numdot(s, i + 1, 0.78, y + 0.08, d=0.46)
        text(s, 1.42, y, 3.75, 0.66, t, size=12, anchor='m')
    box(s, 0.78, 3.85, 4.35, 1.25, fill=TINT)
    text(s, 1.0, 3.9, 3.95, 1.15, [[('Keep your wishlist. ', {'bold': True, 'color': G}), 'Your #1 task is a great candidate for your capstone in Video 10.']], size=12, anchor='m')
    acts = [('FileSpreadsheet', 'Activity (25-35 min)', 'V01_Activity_Agent_or_Not.xlsx: sort 20 tasks, then build your Automation Wishlist'),
            ('HelpCircle', 'Knowledge check', '10 questions, about 10 minutes'),
            ('PlayCircle', 'Next: Video 2', 'ERP Demystified: A Supply Chain Pro\'s Tour of Odoo')]
    for i, (ic, h, b) in enumerate(acts):
        y = 1.3 + i * 1.28
        box(s, 5.4, y, 3.82, 1.12, fill=(G if i == 0 else CARD), shadow=True)
        icon(s, ic, 5.58, y + 0.2, 0.5, bg=(M if i == 0 else G), color=('g' if i == 0 else 'w'))
        text(s, 6.25, y + 0.1, 2.85, 0.32, h, size=13, bold=True, color=('FFFFFF' if i == 0 else G))
        text(s, 6.25, y + 0.43, 2.85, 0.65, b, size=10, color=('FFFFFF' if i == 0 else MUTED))
    credits(p, 'Video 1')
    return p


# ------------------------------------------------------------------ VIDEO 2
def build_v02():
    p = new_deck()
    V = 'VIDEO 2 · ERP DEMYSTIFIED'
    C2 = os.path.join(CAP, 'cap02')

    s = slide(p, 'TITLE', 'ERP Demystified', notes='In this lesson you set up your own free Odoo, learn module, record and field, and load BrightLeaf.')
    text(s, 0.78, 2.9, 5.6, 0.5, "A Supply Chain Pro's Tour of Odoo", size=22, color=G, bold=True)
    text(s, 0.78, 3.9, 5.6, 0.4, 'The ERP Agent Blueprint · Video 2', size=16, color=G, bold=True)
    text(s, 0.78, 4.3, 5.6, 0.4, 'Beginner · 18 minutes · Your own free Odoo', size=13, color=MUTED)
    icon(s, 'Archive', 6.85, 1.25, 2.3, bg=G)
    pill(s, 6.95, 3.75, 2.1, 0.42, 'The filing cabinet', fill=M, color=G, size=13)

    # 2 One question three answers
    s = slide(p, 'TITLE_ONLY', 'One question, three answers', notes='Three systems, three numbers. An agent is only as good as the data it reads.')
    tag(s, V)
    box(s, 0.78, 1.3, 8.44, 0.8, fill=G)
    text(s, 1.0, 1.3, 8.0, 0.8, [[('Customer: ', {'bold': True, 'color': M}), '"Do you have 200 rolls of stretch wrap for tomorrow?"']], size=15, color='FFFFFF', anchor='m')
    ans = [('FileSpreadsheet', 'Sales spreadsheet', '220'), ('Warehouse', 'Warehouse shelf', '150'), ('Mail', 'Purchasing email', '"ordered 300?"')]
    for i, (ic, h, n) in enumerate(ans):
        x = 0.78 + i * 2.88
        box(s, x, 2.35, 2.68, 1.75, fill=CARD, shadow=True)
        icon(s, ic, x + 0.25, 2.55, 0.5, bg=T)
        text(s, x + 0.9, 2.55, 1.7, 0.5, h, size=12, bold=True, color=G, anchor='m')
        text(s, x + 0.25, 3.2, 2.3, 0.7, n, size=26, bold=True, color=RED, font=HEAD, anchor='m')
    text(s, 0.78, 4.4, 8.44, 0.6, [[('An agent is only as good as the data it reads. ', {'bold': True, 'color': G}), 'An ERP gives everyone one number.']], size=14)

    # 3 Today
    s = slide(p, 'TITLE_ONLY', "What you'll do today", notes='Your own private test system. You cannot break anything.')
    tag(s, V)
    todo = [('Rocket', 'Set up your own free Odoo', 'About 5 minutes'), ('BookOpen', 'Learn three words', 'Module, record, field'),
            ('Boxes', "Load BrightLeaf's 10 products", 'Plus stock and reorder rules'), ('ShieldCheck', 'Practise safely', "It's your private test system")]
    for i, (ic, h, b) in enumerate(todo):
        x, y = 0.78 + (i % 2) * 4.32, 1.3 + (i // 2) * 1.9
        card(s, x, y, 4.12, 1.7, h, b, ic=ic, icon_bg=(M if i == 3 else G))
    # 4 What an ERP is
    s = slide(p, 'TITLE_ONLY', 'What an ERP really is', notes='Forget the name Enterprise Resource Planning. It is the central filing cabinet plus its rulebook.')
    tag(s, V)
    box(s, 3.55, 1.65, 2.9, 2.6, fill=G, shadow=True)
    icon(s, 'Archive', 4.55, 1.85, 0.9, color='g', bg=M)
    text(s, 3.7, 2.85, 2.6, 0.4, 'Filing cabinet', size=16, bold=True, color='FFFFFF', align='c')
    text(s, 3.7, 3.25, 2.6, 0.4, '+ rulebook', size=14, color=LM, align='c')
    text(s, 3.7, 3.65, 2.6, 0.5, 'One place, one truth', size=11, color='FFFFFF', align='c')
    depts = [('ShoppingCart', 'Purchasing', 0.78, 1.55), ('Truck', 'Sales', 0.78, 3.25), ('Warehouse', 'Warehouse', 6.75, 1.55), ('Coins', 'Finance', 6.75, 3.25)]
    for ic, lb, x, y in depts:
        box(s, x, y, 2.47, 1.1, fill=CARD, shadow=True)
        icon(s, ic, x + 0.2, y + 0.27, 0.56, bg=T)
        text(s, x + 0.9, y + 0.2, 1.5, 0.7, lb, size=14, bold=True, color=G, anchor='m')
    text(s, 0.78, 4.6, 8.44, 0.5, '50 boxes arrive → the stock number goes up for everyone, instantly. No emailing spreadsheets around.', size=12, color=MUTED, align='c')

    # 5 Free trial
    s = slide(p, 'TITLE_ONLY', 'Create your free Odoo trial', notes='Tick Inventory, Purchase and Sales. Contacts comes automatically.')
    tag(s, V)
    pic(s, crop(os.path.join(C2, 'com_trial_3.png'), (300, 0, 2900, 1000), 'trial'), 0.78, 1.25, 5.2, 2.4)
    steps = ['odoo.com → "Start now - It\'s free"', 'Tick Inventory, Purchase, Sales (Contacts is added for you)', 'Company name: BrightLeaf Supplies', 'Settings → Main Currency = USD']
    for i, t in enumerate(steps):
        y = 1.3 + i * 0.6
        numdot(s, i + 1, 6.25, y, d=0.4, size=12)
        text(s, 6.8, y - 0.05, 2.45, 0.55, t, size=11, anchor='m')
    box(s, 0.78, 3.95, 8.44, 1.15, fill=TINT)
    icon(s, 'Timer', 1.0, 4.22, 0.6, bg=G)
    text(s, 1.8, 4.0, 7.3, 1.05, [[('15-day trial. ', {'bold': True, 'color': G}), 'Plenty for this course. If it expires, start a fresh trial and re-import the products in about 5 minutes.']], size=12, anchor='m')

    # 6 Write these down
    s = slide(p, 'TITLE_ONLY', 'Write these down now', notes='You need the URL and database name in Video 6, when Stocky connects to Odoo.')
    tag(s, V)
    box(s, 0.78, 1.35, 8.44, 0.85, fill=CARD, shadow=True)
    text(s, 1.05, 1.35, 8.0, 0.85, [[('https://', {'color': MUTED}), ('brightleaf-yourname', {'bold': True, 'color': G}), ('.odoo.com', {'color': MUTED})]], size=22, anchor='m', font=HEAD)
    box(s, 2.35, 2.28, 3.95, 0.07, fill=M, radius=0.03)
    text(s, 2.35, 2.4, 3.95, 0.3, '↑ your database name', size=11, bold=True, color=T, align='c')
    wd = [('Link2', 'Your Odoo URL', 'e.g. brightleaf-yourname.odoo.com'), ('Database', 'Your database name', 'The part before .odoo.com'), ('Mail', 'Your login email', 'The one you signed up with')]
    for i, (ic, h, b) in enumerate(wd):
        card(s, 0.78 + i * 2.88, 2.95, 2.68, 1.6, h, b, ic=ic, head_size=13, body_size=11)
    text(s, 0.78, 4.7, 8.44, 0.35, 'There is a box for all three on the Setup Checklist sheet of your workbook.', size=11, color=MUTED)

    # 7 Modules
    s = slide(p, 'TITLE_ONLY', 'Apps are modules: drawers in the cabinet', notes='Same cabinet, same data underneath, different drawers.')
    tag(s, V)
    pic(s, crop(os.path.join(C2, 'odoo_home.png'), (700, 40, 2900, 620), 'home'), 0.78, 1.25, 4.1, 1.5)
    mods = [('Warehouse', 'Inventory', 'What is on the shelf: Receipts in, Delivery Orders out'), ('ShoppingCart', 'Purchase', 'RFQ → Purchase Order'),
            ('Truck', 'Sales', 'Quotation → Sales Order'), ('Users', 'Contacts', 'One shared address book for suppliers and customers')]
    for i, (ic, h, b) in enumerate(mods):
        x, y = 5.15 + (i % 2) * 2.07, 1.25 + (i // 2) * 1.95
        box(s, x, y, 1.95, 1.8, fill=CARD, shadow=True)
        icon(s, ic, x + 0.18, y + 0.18, 0.46, bg=G)
        text(s, x + 0.72, y + 0.18, 1.2, 0.46, h, size=13, bold=True, color=G, anchor='m')
        text(s, x + 0.18, y + 0.75, 1.65, 1.0, b, size=10, color=TX)
    box(s, 0.78, 3.0, 4.1, 2.05, fill=TINT)
    text(s, 1.0, 3.1, 3.7, 1.9, [[('Ignore the extras. ', {'bold': True, 'color': G}), 'Invoicing appears because sales and purchases turn into invoices. Discuss is the internal chat. We won\'t need either.']], size=12, anchor='m')

    # 8 Menu pattern
    s = slide(p, 'TITLE_ONLY', 'The same menu pattern everywhere', notes='Learn the pattern in one app and you know it in all of them.')
    tag(s, V)
    pic(s, crop(os.path.join(C2, 'odoo_inventory.png'), (0, 0, 2600, 560), 'inv_menu'), 0.78, 1.25, 8.44, 1.75)
    menu = [('Settings', 'Operations', 'Day-to-day work'), ('Boxes', 'Products', 'Your catalogue'), ('Gauge', 'Reporting', 'Numbers out'), ('Lock', 'Configuration', 'The rulebook settings')]
    for i, (ic, h, b) in enumerate(menu):
        x = 0.78 + i * 2.15
        box(s, x, 3.25, 1.98, 1.85, fill=(G if i == 0 else CARD), shadow=True)
        icon(s, ic, x + 0.2, 3.45, 0.5, bg=(M if i == 0 else G), color=('g' if i == 0 else 'w'))
        text(s, x + 0.2, 4.05, 1.7, 0.4, h, size=14, bold=True, color=('FFFFFF' if i == 0 else G))
        text(s, x + 0.2, 4.45, 1.7, 0.55, b, size=11, color=('FFFFFF' if i == 0 else MUTED))

    # 9 Drawers talk
    s = slide(p, 'TITLE_ONLY', 'The drawers talk to each other', notes='One action, every department updated. Stocky reads one place and sees the whole truth.')
    tag(s, V)
    flows = [[('ShoppingCart', 'Confirm a purchase order'), ('ArrowDownToLine', 'Receipt expected'), ('Boxes', 'Stock goes up')],
             [('Truck', 'Confirm a sales order'), ('ArrowUpFromLine', 'Delivery prepared'), ('Boxes', 'Stock goes down')]]
    for r, fl in enumerate(flows):
        y = 1.4 + r * 1.55
        for i, (ic, lb) in enumerate(fl):
            x = 0.78 + i * 2.95
            box(s, x, y, 2.4, 1.2, fill=(G if i == 2 else CARD), shadow=True)
            icon(s, ic, x + 0.2, y + 0.32, 0.56, bg=(M if i == 2 else T), color=('g' if i == 2 else 'w'))
            text(s, x + 0.9, y + 0.1, 1.42, 1.0, lb, size=12, bold=True, color=('FFFFFF' if i == 2 else G), anchor='m')
            if i < 2:
                icon(s, 'ArrowRight', x + 2.5, y + 0.4, 0.4, color='m', bg=None)
    text(s, 0.78, 4.6, 8.44, 0.5, [[('One action, every department updated. ', {'bold': True, 'color': G}), 'That is why an agent connected to an ERP beats a pile of spreadsheets.']], size=12)

    # 10 Module record field
    s = slide(p, 'TITLE_ONLY', 'Module, record, field', notes='Agents ask for data in exactly these words. Your Excel skills transfer directly.')
    tag(s, V)
    mrf = [('Archive', 'Module', 'A drawer', 'Inventory, Purchase', 'The workbook'), ('FolderOpen', 'Record', 'A folder', 'One product, one PO', 'A row'),
           ('Tag', 'Field', 'A labelled box', 'Cost, Internal Reference', 'A column')]
    for i, (ic, h, a, e, xl) in enumerate(mrf):
        x = 0.78 + i * 2.88
        box(s, x, 1.3, 2.68, 3.0, fill=CARD, shadow=True)
        icon(s, ic, x + 0.25, 1.5, 0.62, bg=G)
        text(s, x + 1.0, 1.5, 1.6, 0.62, h, size=20, bold=True, color=G, anchor='m')
        text(s, x + 0.25, 2.3, 2.3, 0.35, a, size=14, bold=True, color=T)
        text(s, x + 0.25, 2.7, 2.3, 0.5, 'e.g. ' + e, size=11, color=MUTED)
        box(s, x + 0.25, 3.45, 2.18, 0.6, fill=TINT)
        text(s, x + 0.25, 3.45, 2.18, 0.6, [[('In Excel: ', {'color': MUTED}), (xl, {'bold': True, 'color': G})]], size=12, align='c', anchor='m')
    text(s, 0.78, 4.55, 8.44, 0.5, 'Cabinet → drawer → folder → labelled box. Agents ask for data in exactly these words.', size=12, color=MUTED, align='c')

    # 11 Anatomy
    s = slide(p, 'TITLE_ONLY', 'Anatomy of a product record: BL-1001', notes='Goods plus Track Inventory is the most important setting on the form.')
    tag(s, V)
    pic(s, crop(os.path.join(C2, 'p_type.png'), (0, 120, 2000, 1150), 'ptype'), 0.78, 1.25, 4.9, 2.3)
    fields = [('Product name', 'Steel Hex Bolts M10 (box of 100)'), ('Sales / Purchase', 'both ticked'), ('Product Type', 'Goods + Track Inventory'),
              ('Sales Price · Cost', '$16.88 · $12.50 (35% mark-up)'), ('Reference', 'BL-1001: your SKU'), ('Purchase tab', 'Apex Fasteners · $12.50 · 7 days')]
    for i, (k, v) in enumerate(fields):
        y = 1.25 + i * 0.64
        numdot(s, i + 1, 5.95, y + 0.04, d=0.38, size=11)
        text(s, 6.45, y - 0.02, 2.8, 0.3, k, size=11, bold=True, color=G)
        text(s, 6.45, y + 0.25, 2.8, 0.3, v, size=10, color=TX)
    box(s, 0.78, 3.8, 4.9, 1.3, fill=TINT)
    text(s, 1.0, 3.85, 4.5, 1.2, [[('Older Odoo? ', {'bold': True, 'color': G}), 'If you see "Storable Product" instead of Goods + Track Inventory, choose Storable Product. It means the same thing.']], size=11, anchor='m')

    # 12 Beginner mistake
    s = slide(p, 'TITLE_ONLY', 'Beginner mistake: no inventory tracking', notes='Without the Track Inventory tick, the product is never counted, so alerts, reports and agents cannot see it.')
    tag(s, V)
    for i, (ok, h, oh) in enumerate([(True, 'Track Inventory ticked', '145'), (False, 'Not tracked', '?')]):
        x = 0.78 + i * 4.32
        box(s, x, 1.3, 4.12, 2.65, fill=CARD, shadow=True)
        icon(s, 'CircleCheck' if ok else 'CircleX', x + 0.25, 1.5, 0.6, bg=('1E9E50' if ok else RED))
        text(s, x + 1.0, 1.5, 3.0, 0.6, h, size=16, bold=True, color=G, anchor='m')
        text(s, x + 0.25, 2.35, 1.6, 0.35, 'On Hand', size=12, color=MUTED)
        text(s, x + 0.25, 2.7, 3.6, 0.9, oh, size=44, bold=True, color=(G if ok else RED), font=HEAD)
        text(s, x + 1.7, 2.8, 2.3, 0.8, 'Counted, visible to Stocky' if ok else 'Bought and sold, never counted', size=11, color=MUTED, anchor='m')
    box(s, 0.78, 4.2, 8.44, 0.9, fill=G)
    text(s, 1.0, 4.2, 8.0, 0.9, 'No on-hand number = invisible to alerts, reports and agents.', size=15, bold=True, color='FFFFFF', anchor='m')

    # 13 Import
    s = slide(p, 'TITLE_ONLY', 'Import nine products in four seconds', notes='Headers match Odoo field labels, so the columns map automatically. Always click Test before Import.')
    tag(s, V)
    pic(s, crop(os.path.join(C2, 'i_test.png'), (0, 80, 1980, 1600), 'itest'), 0.78, 1.25, 4.6, 3.85)
    steps = ['Products list → ⋮ menu next to "Products" → Import', 'Upload File → V02_Activity_BrightLeaf_Product_Import.xlsx', 'Check the mapping: File Column → Odoo Field', 'Click Test → "Everything seems valid"', 'Click Import']
    for i, t in enumerate(steps):
        y = 1.25 + i * 0.6
        numdot(s, i + 1, 5.65, y + 0.03, d=0.38, size=11)
        text(s, 6.15, y - 0.03, 3.1, 0.55, t, size=11, anchor='m')
    box(s, 5.65, 4.3, 3.57, 0.8, fill=TINT)
    text(s, 5.8, 4.3, 3.35, 0.8, [[('BL-1001 is not in the file: ', {'bold': True, 'color': G}), 'no duplicate bolts.']], size=11, anchor='m')

    # 14 GIGO
    s = slide(p, 'TITLE_ONLY', 'Garbage in, garbage out', notes='A distributor set up a stock alert that ran for three months and never flagged their biggest product, because it was not tracked.')
    tag(s, V)
    box(s, 0.78, 1.3, 3.3, 3.8, fill=G, shadow=True)
    text(s, 1.0, 1.5, 2.9, 0.3, 'A REAL STORY', size=11, bold=True, color=M)
    text(s, 1.0, 1.85, 2.9, 1.0, '3 months', size=40, bold=True, color='FFFFFF', font=HEAD)
    text(s, 1.0, 2.85, 2.9, 2.1, 'A stock alert ran for three months and never flagged their biggest product. It was never tracked.', size=12, color='FFFFFF')
    mis = [('Boxes', 'No inventory tracking', 'The product is never counted'), ('Tag', 'Messy SKUs', '"M10 bolts" vs "Hex Bolt M10"'), ('Clock', 'Missing lead times', 'No warning before it is too late')]
    text(s, 4.35, 1.3, 4.8, 0.3, 'TOP 3 MISTAKES', size=11, bold=True, color=T)
    for i, (ic, h, b) in enumerate(mis):
        y = 1.65 + i * 0.92
        box(s, 4.35, y, 4.87, 0.8, fill=CARD, shadow=True)
        icon(s, ic, 4.5, y + 0.16, 0.48, bg=RED)
        text(s, 5.15, y + 0.06, 3.9, 0.35, h, size=13, bold=True, color=G)
        text(s, 5.15, y + 0.4, 3.9, 0.35, b, size=11, color=MUTED)
    text(s, 4.35, 4.5, 4.87, 0.6, [[('Agents turn bad data into confident wrong answers.', {'bold': True, 'color': RED})]], size=12)

    # 15 Stock & rules
    s = slide(p, 'TITLE_ONLY', 'Starting stock and reorder rules', notes='Four products are deliberately below their reorder point. Leave them low: they are Stocky\'s first job in Video 6.')
    tag(s, V)
    rows = [('SKU', 'Product', 'On hand', 'Min'), ('BL-1002', 'Shipping boxes', '1,180', '1,500'), ('BL-1004', 'Safety gloves', '420', '600'),
            ('BL-1005', 'Pallet jack wheels', '18', '25'), ('BL-1007', 'Hydraulic oil 20L', '31', '40')]
    tbl = s.shapes.add_table(5, 4, Inches(0.78), Inches(1.3), Inches(4.6), Inches(2.3)).table
    widths = [0.95, 1.65, 0.95, 1.05]
    for j, w in enumerate(widths): tbl.columns[j].width = Inches(w)
    for i, r in enumerate(rows):
        for j, v in enumerate(r):
            c = tbl.cell(i, j); c.text = v
            c.fill.solid(); c.fill.fore_color.rgb = rgb(G if i == 0 else ('FFFFFF' if i % 2 else 'F2F7F5'))
            par = c.text_frame.paragraphs[0]; par.alignment = PP_ALIGN.RIGHT if j >= 2 else PP_ALIGN.LEFT
            f = par.runs[0].font; f.size = Pt(12); f.name = BODY; f.bold = i == 0 or j == 0
            f.color.rgb = rgb('FFFFFF' if i == 0 else (RED if j == 2 else TX))
            c.margin_left = c.margin_right = Inches(0.08)
    text(s, 0.78, 3.75, 4.6, 0.3, 'Inventory → Operations → Physical Inventory', size=11, color=MUTED)
    box(s, 5.65, 1.3, 3.57, 3.8, fill=G, shadow=True)
    text(s, 5.85, 1.45, 3.2, 0.3, 'REORDER RULE · BL-1005', size=11, bold=True, color=M)
    text(s, 5.85, 1.8, 3.2, 0.4, 'Min 25 · Max 50', size=18, bold=True, color='FFFFFF', font=HEAD)
    text(s, 5.85, 2.35, 3.2, 0.9, '50 − 18 = 32', size=30, bold=True, color=M, font=HEAD)
    text(s, 5.85, 3.2, 3.2, 1.0, 'Replenishment suggests "To Order 32". At BrightLeaf, Max = 2 × reorder point.', size=11, color='FFFFFF')
    pill(s, 5.85, 4.45, 3.1, 0.42, "Don't click Order", fill=M, color=G, size=12)
    text(s, 0.78, 4.2, 4.6, 0.85, [[('Leave them low. ', {'bold': True, 'color': G}), "These four are Stocky's first job in Video 6."]], size=12)

    # 16 Paper trail
    s = slide(p, 'TITLE_ONLY', 'The paper trail', notes='The In / Out smart button shows every stock move. Nobody can quietly change a number.')
    tag(s, V)
    pic(s, crop(os.path.join(C2, 'mv_list.png'), (0, 140, 3840, 470), 'mvlist'), 0.78, 1.25, 8.44, 0.9)
    cols3 = [('History', 'Every move recorded', 'Date, from, to, quantity and who did it'), ('ShieldCheck', 'Nobody changes it quietly', 'The rulebook side of the ERP'),
             ('Sparkles', 'Gold for an agent', '"145 boxes of bolts will last under 4 weeks. Fine for now, but watch it."')]
    for i, (ic, h, b) in enumerate(cols3):
        card(s, 0.78 + i * 2.88, 2.45, 2.68, 2.0, h, b, ic=ic, head_size=13, body_size=11, icon_bg=(M if i == 2 else G))

    # 17 Recap
    s = slide(p, 'TITLE_ONLY', 'Recap and your next steps', notes='Three takeaways, the two activity files, the quiz, then Video 3 on APIs.')
    tag(s, V)
    tk = ['An ERP is the central filing cabinet + rulebook.', 'Module, record, field = drawer, folder, labelled box.', 'Your agent is only as good as your data.']
    for i, t in enumerate(tk):
        y = 1.3 + i * 0.78
        numdot(s, i + 1, 0.78, y + 0.08, d=0.46)
        text(s, 1.42, y, 3.75, 0.66, t, size=12, anchor='m')
    box(s, 0.78, 3.85, 4.35, 1.25, fill=TINT)
    text(s, 1.0, 3.9, 3.95, 1.15, [[('Pause & think: ', {'bold': True, 'color': G}), 'which drawers do you open most each week? Jot them on the Map My ERP sheet.']], size=12, anchor='m')
    acts = [('FileSpreadsheet', 'Activity (30-40 min)', 'V02_Activity_Odoo_Setup_Workbook.xlsx + the Product Import file'),
            ('HelpCircle', 'Knowledge check', '10 questions, about 10 minutes'),
            ('PlayCircle', 'Next: Video 3', 'APIs Explained Like You\'re Ordering at a Restaurant')]
    for i, (ic, h, b) in enumerate(acts):
        y = 1.3 + i * 1.28
        box(s, 5.4, y, 3.82, 1.12, fill=(G if i == 0 else CARD), shadow=True)
        icon(s, ic, 5.58, y + 0.2, 0.5, bg=(M if i == 0 else G), color=('g' if i == 0 else 'w'))
        text(s, 6.25, y + 0.1, 2.85, 0.32, h, size=13, bold=True, color=('FFFFFF' if i == 0 else G))
        text(s, 6.25, y + 0.43, 2.85, 0.65, b, size=10, color=('FFFFFF' if i == 0 else MUTED))
    credits(p, 'Video 2')
    return p


MONO = 'Courier New'


def code(s, x, y, w, h, lines, size=12, fill='1F2A2A', color='E6F4EF'):
    box(s, x, y, w, h, fill=fill, radius=0.1)
    text(s, x + 0.2, y + 0.12, w - 0.4, h - 0.24, lines, size=size, color=color, font=MONO, space=2)


def recap(s, tk, acts, extra=None):
    for i, t in enumerate(tk):
        y = 1.3 + i * 0.78
        numdot(s, i + 1, 0.78, y + 0.08, d=0.46)
        text(s, 1.42, y, 3.75, 0.66, t, size=12, anchor='m')
    if extra:
        box(s, 0.78, 3.85, 4.35, 1.25, fill=TINT)
        text(s, 1.0, 3.9, 3.95, 1.15, extra, size=12, anchor='m')
    for i, (ic, h, b) in enumerate(acts):
        y = 1.3 + i * 1.28
        box(s, 5.4, y, 3.82, 1.12, fill=(G if i == 0 else CARD), shadow=True)
        icon(s, ic, 5.58, y + 0.2, 0.5, bg=(M if i == 0 else G), color=('g' if i == 0 else 'w'))
        text(s, 6.25, y + 0.1, 2.85, 0.32, h, size=13, bold=True, color=('FFFFFF' if i == 0 else G))
        text(s, 6.25, y + 0.43, 2.85, 0.65, b, size=10, color=('FFFFFF' if i == 0 else MUTED))


def build_v03():
    p = new_deck()
    V = 'VIDEO 3 · APIs EXPLAINED'
    s = slide(p, 'TITLE', 'APIs Explained', notes='In this lesson: what an API is, two live API calls, JSON, GET vs POST, status codes and API keys.')
    text(s, 0.78, 2.9, 5.6, 0.5, "Like You're Ordering at a Restaurant", size=22, color=G, bold=True)
    text(s, 0.78, 3.9, 5.6, 0.4, 'The ERP Agent Blueprint · Video 3', size=16, color=G, bold=True)
    text(s, 0.78, 4.3, 5.6, 0.4, 'Beginner · No code · Just your web browser', size=13, color=MUTED)
    icon(s, 'ConciergeBell', 6.85, 1.25, 2.3, bg=G)
    pill(s, 6.95, 3.75, 2.1, 0.42, 'The waiter', fill=M, color=G, size=13)

    s = slide(p, 'TITLE_ONLY', 'The copy-paste problem', notes='Sarah copied numbers from websites into Excel 31 times in one month.')
    tag(s, V)
    text(s, 0.78, 1.3, 3.0, 1.3, '31', size=96, bold=True, color=G, font=HEAD)
    text(s, 0.82, 2.75, 4.2, 0.6, 'times Sarah copied numbers from websites into Excel in one month', size=14, bold=True)
    rows = [('Coins', 'USD → CNY and USD → MXN rates, every Monday'), ('CloudRain', 'Shenzhen weather, every week'), ('CalendarDays', 'Supplier holidays')]
    for i, (ic, t) in enumerate(rows):
        y = 3.5 + i * 0.52
        icon(s, ic, 0.82, y, 0.4, bg=T)
        text(s, 1.35, y, 3.7, 0.4, t, size=12, anchor='m')
    box(s, 5.4, 1.3, 3.82, 3.8, fill=CARD, shadow=True)
    text(s, 5.6, 1.45, 3.4, 0.3, 'One month of copy… paste… repeat', size=12, bold=True, color=G)
    for k in range(31):
        cx, cy = 5.65 + (k % 8) * 0.42, 1.9 + (k // 8) * 0.55
        box(s, cx, cy, 0.08, 0.42, fill=(RED if k == 30 else G), radius=0.02, shape=MSO_SHAPE.RECTANGLE)
    text(s, 5.6, 4.15, 3.4, 0.8, [[('4-5 min each = ', {'color': MUTED}), ('2+ hours a month', {'bold': True, 'color': RED})]], size=14)

    s = slide(p, 'TITLE_ONLY', "What you'll learn today", notes='Five stops on today\'s road.')
    tag(s, V)
    steps = [('ConciergeBell', 'What an API is', 'The restaurant'), ('CloudRain', 'Live call: weather', 'Shenzhen, no sign-up'),
             ('Banknote', 'Live call: currency', 'USD → CNY, MXN'), ('Receipt', 'GET, POST, codes', 'Asking vs submitting'), ('KeyRound', 'API keys', 'Hotel key cards')]
    for i, (ic, h1, b1) in enumerate(steps):
        x = 0.78 + i * 1.7
        box(s, x, 1.5, 1.56, 2.6, fill=(G if i == 0 else CARD), shadow=True)
        icon(s, ic, x + 0.45, 1.7, 0.66, bg=(M if i == 0 else G), color=('g' if i == 0 else 'w'))
        text(s, x + 0.1, 2.55, 1.36, 0.6, h1, size=13, bold=True, color=('FFFFFF' if i == 0 else G), align='c')
        text(s, x + 0.1, 3.2, 1.36, 0.8, b1, size=10, color=('FFFFFF' if i == 0 else MUTED), align='c')
    text(s, 0.78, 4.45, 8.44, 0.5, 'No code, no sign-up: you only need a web browser.', size=13, color=MUTED, align='c')

    s = slide(p, 'TITLE_ONLY', 'An API is a waiter', notes='You never walk into the kitchen. You give your order to the waiter, who brings back exactly what you asked for.')
    tag(s, V)
    trio = [('Bot', 'You (Stocky)', 'The customer'), ('ConciergeBell', 'The API', 'The waiter'), ('Archive', 'Odoo', 'The kitchen')]
    for i, (ic, h1, b1) in enumerate(trio):
        x = 0.78 + i * 2.95
        box(s, x, 1.4, 2.4, 1.9, fill=(G if i == 1 else CARD), shadow=True)
        icon(s, ic, x + 0.85, 1.55, 0.7, bg=(M if i == 1 else G), color=('g' if i == 1 else 'w'))
        text(s, x + 0.1, 2.35, 2.2, 0.4, h1, size=15, bold=True, color=('FFFFFF' if i == 1 else G), align='c')
        text(s, x + 0.1, 2.75, 2.2, 0.4, b1, size=12, color=(LM if i == 1 else MUTED), align='c')
        if i < 2:
            icon(s, 'ArrowRight', x + 2.5, 2.1, 0.4, color='m', bg=None)
    text(s, 0.78, 3.6, 8.44, 1.5, ['You never walk into the kitchen.', 'The waiter brings back exactly what you asked for.', 'The kitchen stays safe and decides what can leave it.'], size=14, bullets=True, space=6)

    s = slide(p, 'TITLE_ONLY', 'Request, response, endpoint', notes='The request is the order; the response is what comes back; an endpoint is one dish on the menu.')
    tag(s, V)
    words = [('Send', 'Request', 'The order you give'), ('Download', 'Response', 'What comes back to your table'), ('Utensils', 'Endpoint', 'One dish on the menu')]
    for i, (ic, h1, b1) in enumerate(words):
        card(s, 0.78, 1.3 + i * 1.28, 4.6, 1.12, h1, b1, ic=ic)
    box(s, 5.75, 1.3, 3.47, 3.8, fill=CARD, shadow=True)
    text(s, 5.95, 1.45, 3.1, 0.35, 'THE MENU (ENDPOINTS)', size=11, bold=True, color=T)
    for i, (e, d) in enumerate([('/forecast', 'Weather'), ('/latest', 'Exchange rates'), ('/PublicHolidays', 'Holidays')]):
        y = 1.95 + i * 0.95
        text(s, 5.95, y, 3.1, 0.35, e, size=15, bold=True, color=G, font=MONO)
        text(s, 5.95, y + 0.35, 3.1, 0.3, d, size=11, color=MUTED)

    s = slide(p, 'TITLE_ONLY', 'Anatomy of a real order', notes='The web address is an order slip: restaurant address, the dish, and the order details.')
    tag(s, V)
    parts = [('https://api.open-meteo.com', G, 'Restaurant address', 3.1), ('/v1/forecast', T, 'The dish (endpoint)', 1.65), ('?latitude=22.54&longitude=114.06…', M, 'Order details (parameters)', 3.45)]
    x = 0.78
    for t, c, lb, w in parts:
        box(s, x, 1.55, w, 0.8, fill=c, radius=0.08)
        text(s, x, 1.55, w, 0.8, t, size=12, bold=True, color=('FFFFFF' if c != M else G), align='c', anchor='m', font=MONO)
        text(s, x, 2.45, w, 0.4, lb, size=12, bold=True, color=G, align='c')
        x += w + 0.12
    for i, (k, v) in enumerate([('?', '"here come my order details"'), ('&', '"and also"')]):
        y = 3.3 + i * 0.75
        box(s, 0.78, y, 0.6, 0.6, fill=TINT)
        text(s, 0.78, y, 0.6, 0.6, k, size=22, bold=True, color=G, align='c', anchor='m', font=MONO)
        text(s, 1.55, y, 6.0, 0.6, v, size=15, anchor='m')

    s = slide(p, 'TITLE_ONLY', 'The Shenzhen rainstorm', notes='The warning was public on Sunday. Sarah found out from the supplier email the next Monday.')
    tag(s, V)
    facts = [('60 sets', 'BL-1005 wheels'), ('21 days', 'lead time'), ('9 days', 'late')]
    for i, (a, b1) in enumerate(facts):
        x = 0.78 + i * 2.88
        box(s, x, 1.3, 2.68, 1.0, fill=CARD, shadow=True)
        text(s, x + 0.2, 1.33, 2.3, 0.55, a, size=22, bold=True, color=G, font=HEAD)
        text(s, x + 0.2, 1.85, 2.3, 0.35, b1, size=11, color=MUTED)
    for r, (lbl, pts, col) in enumerate([('Without an API', [('Sunday', 'Warning public'), ('Tuesday', 'Storm, port slowed 3 days'), ('Next Monday', 'Supplier email')], RED),
                                          ('With Stocky', [('Sunday', 'Stocky alert'), ('', ''), ('', '4-day head start')], '1E9E50')]):
        y = 2.6 + r * 1.25
        text(s, 0.78, y, 1.6, 0.9, lbl, size=12, bold=True, color=col, anchor='m')
        box(s, 2.45, y + 0.42, 6.7, 0.06, fill=col, radius=0.02, shape=MSO_SHAPE.RECTANGLE)
        for i, (d, e) in enumerate(pts):
            if not d and not e: continue
            x = 2.45 + i * 2.6
            if d:
                box(s, x, y + 0.3, 0.3, 0.3, fill=col, shape=MSO_SHAPE.OVAL)
                text(s, x - 0.1, y - 0.05, 2.4, 0.3, d, size=11, bold=True, color=col)
            text(s, x - 0.1, y + 0.62, 2.5, 0.3, e, size=10, color=TX, bold=not d)

    s = slide(p, 'TITLE_ONLY', 'Live call #1: weather in Shenzhen', notes='Paste the address into any browser. No sign-up, no key. The answer arrives in under a second.')
    tag(s, V)
    code(s, 0.78, 1.3, 8.44, 0.75, ['https://api.open-meteo.com/v1/forecast?latitude=22.54&longitude=114.06', '  &daily=precipitation_sum,wind_speed_10m_max&timezone=auto'], size=11)
    tips = [('Globe', 'Any browser', 'Paste the address, press Enter'), ('ShieldCheck', 'No sign-up, no key', 'Open-Meteo is free'), ('Timer', 'Under a second', 'The response is a JSON list'), ('CircleCheck', 'Tick Pretty-print', 'In Chrome, to make it readable')]
    for i, (ic, h1, b1) in enumerate(tips):
        card(s, 0.78 + (i % 2) * 4.32, 2.3 + (i // 2) * 1.42, 4.12, 1.25, h1, b1, ic=ic, head_size=14, body_size=11)

    s = slide(p, 'TITLE_ONLY', 'JSON = a labelled shopping list', notes='Label on the left, value on the right. Square brackets mean a list, like an Excel column.')
    tag(s, V)
    box(s, 0.78, 1.3, 3.6, 2.5, fill='FFF8E6', shadow=True)
    text(s, 1.0, 1.45, 3.2, 0.4, 'Shopping list', size=14, bold=True, color=G)
    text(s, 1.0, 1.95, 3.2, 2.5, ['Milk: 2 L', 'Eggs: 12', 'Bread: 1 loaf'], size=16, space=10)
    code(s, 4.6, 1.3, 4.62, 2.5, ['{', '  "timezone": "Asia/Shanghai",', '  "daily_units": {', '    "precipitation_sum": "mm",', '    "wind_speed_10m_max": "km/h"', '  },', '  "daily": { "time": [ … ] }', '}'], size=11)
    text(s, 4.6, 4.0, 4.62, 1.1, [[('Label', {'bold': True, 'color': G}), ' on the left, ', ('value', {'bold': True, 'color': G}), ' on the right. ', ('[ ]', {'bold': True, 'color': G, 'font': MONO}), ' = a list, like an Excel column.']], size=12)

    s = slide(p, 'TITLE_ONLY', 'Read the lists like columns', notes='The first date goes with the first rain number and the first wind number.')
    tag(s, V)
    rows = [('Date', 'Rain (mm)', 'Wind (km/h)'), ('22 Nov', '0', '16.8'), ('23 Nov', '0.1', '20.9'), ('24 Nov', '48.4', '20.7'), ('25-28 Nov', 'mostly 0', '…')]
    tbl = s.shapes.add_table(5, 3, Inches(0.78), Inches(1.3), Inches(4.6), Inches(2.5)).table
    for i, r in enumerate(rows):
        for j, v in enumerate(r):
            c = tbl.cell(i, j); c.text = v; c.fill.solid(); c.fill.fore_color.rgb = rgb(G if i == 0 else ('FFFFFF' if i % 2 else 'F2F7F5'))
            f = c.text_frame.paragraphs[0].runs[0].font; f.size = Pt(13); f.name = BODY; f.bold = i == 0; f.color.rgb = rgb('FFFFFF' if i == 0 else TX)
    text(s, 0.78, 3.95, 4.6, 0.4, 'Recorded on 22 November. Your live numbers will differ.', size=11, color=MUTED)
    box(s, 5.65, 1.3, 3.57, 3.8, fill=TINT)
    icon(s, 'TriangleAlert', 5.85, 1.5, 0.55, bg=RED)
    text(s, 5.85, 2.2, 3.2, 0.4, 'The worry zone', size=16, bold=True, color=RED)
    text(s, 5.85, 2.65, 3.2, 1.2, ['Rain 50+ mm a day', 'Wind 60+ km/h'], size=14, bullets=True, space=6)
    text(s, 5.85, 3.75, 3.2, 1.2, '48.4 mm on the 24th is a seriously wet day: time for Sarah to call Global Lift Parts.', size=12, color=MUTED)

    s = slide(p, 'TITLE_ONLY', 'Change the order, change the dish', notes='Swap the coordinates to Dubai and the same request checks Gulf Lubricants.')
    tag(s, V)
    cities = [('Shenzhen', '22.54, 114.06', 'Global Lift Parts · BrightTech'), ('Dubai', '25.20, 55.27', 'Gulf Lubricants'), ('Monterrey', '25.69, -100.32', 'SafeHands Co.'), ('Chicago', '41.88, -87.63', 'PackRight Industries'), ('Columbus', '39.96, -83.00', 'Apex Fasteners')]
    for i, (c, ll, sp) in enumerate(cities):
        y = 1.3 + i * 0.75
        box(s, 0.78, y, 5.2, 0.62, fill=(G if i == 1 else CARD), shadow=True)
        icon(s, 'MapPin', 0.92, y + 0.11, 0.4, bg=(M if i == 1 else T), color=('g' if i == 1 else 'w'))
        text(s, 1.45, y, 1.3, 0.62, c, size=13, bold=True, color=('FFFFFF' if i == 1 else G), anchor='m')
        text(s, 2.75, y, 1.45, 0.62, ll, size=11, color=('FFFFFF' if i == 1 else TX), anchor='m', font=MONO)
        text(s, 4.2, y, 1.75, 0.62, sp, size=10, color=(LM if i == 1 else MUTED), anchor='m')
    box(s, 6.25, 1.3, 2.97, 3.67, fill=TINT)
    text(s, 6.45, 1.45, 2.6, 3.4, [[('Same request, different details.', {'bold': True, 'color': G})], 'Change latitude and longitude to 25.20, 55.27 and the waiter brings back Dubai\'s forecast.', 'That\'s all Stocky does to check five supplier cities in seconds.'], size=12, space=8)

    s = slide(p, 'TITLE_ONLY', 'Live call #2: the currency waiter', notes='The old address forwards to frankfurter.dev. Recording day (20 Nov): 1 USD = 6.6777 CNY and 19.0673 MXN.')
    tag(s, V)
    code(s, 0.78, 1.3, 8.44, 0.6, 'https://api.frankfurter.dev/v1/latest?from=USD&to=CNY,MXN', size=12)
    code(s, 0.78, 2.1, 4.3, 1.4, ['{"amount": 1.0, "base": "USD",', ' "date": "2026-11-20",', ' "rates": {"CNY": 6.6777,', '           "MXN": 19.0673}}'], size=11)
    text(s, 0.78, 3.65, 4.3, 1.4, 'Old address api.frankfurter.app forwards here, like a "we\'ve moved" note on the restaurant door.', size=11, color=MUTED)
    box(s, 5.35, 2.1, 3.87, 3.0, fill=G, shadow=True)
    text(s, 5.55, 2.2, 3.5, 0.3, 'WHY IT MATTERS: BL-1005', size=10, bold=True, color=M)
    text(s, 5.55, 2.55, 3.5, 1.6, ['60 × $38 = $2,280 ≈ ¥15,200', 'Yuan 3% stronger (≈ 6.48 per $):', '¥15,200 ≈ $2,350'], size=12, color='FFFFFF', space=4)
    text(s, 5.55, 4.0, 3.5, 0.9, '$68 more, same price', size=20, bold=True, color=M, font=HEAD)

    s = slide(p, 'TITLE_ONLY', "Where's the dirham?", notes='We asked for three currencies and got two. Always check that what came back matches what you asked for.')
    tag(s, V)
    for i, (cur, ok) in enumerate([('CNY', True), ('MXN', True), ('AED', False)]):
        x = 0.78 + i * 2.0
        box(s, x, 1.4, 1.8, 1.6, fill=CARD, shadow=True)
        icon(s, 'CircleCheck' if ok else 'CircleX', x + 0.6, 1.55, 0.6, bg=('1E9E50' if ok else RED))
        text(s, x, 2.3, 1.8, 0.5, cur, size=20, bold=True, color=(G if ok else RED), align='c', font=HEAD)
    box(s, 6.95, 1.4, 2.27, 1.6, fill=TINT)
    text(s, 7.1, 1.45, 2.0, 1.5, [[('AED', {'bold': True, 'color': G}), ' is pegged at about ', ('3.67', {'bold': True, 'color': G}), ' per USD.']], size=12, anchor='m')
    box(s, 0.78, 3.35, 8.44, 1.7, fill=G)
    text(s, 1.0, 3.4, 8.0, 1.6, [[('The kitchen doesn\'t stock it. ', {'bold': True, 'color': M}), 'The European Central Bank data behind this API has no dirham.'], [('Lesson: ', {'bold': True, 'color': M}), 'always check that what came back matches what you asked for.']], size=14, color='FFFFFF', anchor='m', space=8)

    s = slide(p, 'TITLE_ONLY', 'GET vs POST: asking vs submitting', notes='Stocky can GET freely. Important POSTs need Sarah\'s approval.')
    tag(s, V)
    for i, (h1, ic, ex, rule, dark) in enumerate([('GET = asking', 'Search', '"How many BL-1002 boxes do we have?"', 'Safe: changes nothing', False),
                                                 ('POST = submitting', 'PencilLine', '"Create a PO for 1,820 boxes from PackRight"', 'Creates or changes something', True)]):
        x = 0.78 + i * 4.32
        box(s, x, 1.3, 4.12, 2.2, fill=(G if dark else CARD), shadow=True)
        icon(s, ic, x + 0.25, 1.5, 0.55, bg=(M if dark else G), color=('g' if dark else 'w'))
        text(s, x + 0.95, 1.5, 3.0, 0.55, h1, size=17, bold=True, color=('FFFFFF' if dark else G), anchor='m')
        text(s, x + 0.25, 2.2, 3.7, 0.7, ex, size=12, color=('FFFFFF' if dark else TX))
        text(s, x + 0.25, 2.95, 3.7, 0.4, rule, size=12, bold=True, color=(M if dark else T))
    box(s, 0.78, 3.7, 8.44, 1.4, fill=TINT)
    text(s, 1.0, 3.75, 8.0, 0.35, 'PAUSE & THINK: GET OR POST?', size=11, bold=True, color=T)
    text(s, 1.0, 4.1, 8.0, 0.95, ['Checking a supplier\'s lead time', 'Updating the reorder point for BL-1004 to 700', 'Sending a reminder email to SafeHands Co.', 'Reading this week\'s sales orders'], size=11, bullets=True, space=1)

    s = slide(p, 'TITLE_ONLY', 'Status codes = receipts', notes='2xx good news, 4xx a problem with your order, 5xx a problem in their kitchen.')
    tag(s, V)
    codes = [('200', 'OK', 'CircleCheck', '1E9E50'), ('401', 'Wrong key card', 'KeyRound', RED), ('404', 'Wrong address', 'MapPin', RED), ('429', 'Too many orders', 'Timer', 'E0A100')]
    for i, (c, m, ic, col) in enumerate(codes):
        x = 0.78 + i * 2.15
        box(s, x, 1.3, 1.98, 2.3, fill=CARD, shadow=True)
        icon(s, ic, x + 0.69, 1.45, 0.6, bg=col)
        text(s, x, 2.15, 1.98, 0.7, c, size=34, bold=True, color=col, align='c', font=HEAD)
        text(s, x, 2.95, 1.98, 0.4, m, size=12, bold=True, color=G, align='c')
    for i, (a, b1) in enumerate([('2xx', 'good news'), ('4xx', "your order's problem"), ('5xx', "their kitchen's problem")]):
        x = 0.78 + i * 2.88
        pill(s, x, 3.9, 2.68, 0.45, f'{a} = {b1}', fill=(TINT if i else G), color=(G if i else 'FFFFFF'), size=12)
    text(s, 0.78, 4.55, 8.44, 0.5, 'Live demo: a typo ("forecst") gives 404 Not Found. "daily=banana" gives 400, a bad request.', size=11, color=MUTED)

    s = slide(p, 'TITLE_ONLY', 'API keys = hotel key cards', notes='A key opens only certain doors, belongs to one user and can be cancelled.')
    tag(s, V)
    box(s, 0.78, 1.3, 3.3, 2.1, fill=G, shadow=True)
    icon(s, 'KeyRound', 1.0, 1.5, 0.6, color='g', bg=M)
    text(s, 1.0, 2.2, 2.9, 0.4, 'Room 412 · Gym · Pool', size=13, bold=True, color='FFFFFF')
    text(s, 1.0, 2.6, 2.9, 0.6, "NOT the manager's office", size=12, color=M, bold=True)
    text(s, 0.78, 3.6, 3.3, 1.5, ['Opens only certain doors', 'Belongs to one user', 'Can be cancelled'], size=12, bullets=True, space=4)
    box(s, 4.35, 1.3, 4.87, 2.1, fill=CARD, shadow=True)
    text(s, 4.55, 1.42, 4.5, 0.3, 'WHERE ODOO KEEPS THEM', size=10, bold=True, color=T)
    text(s, 4.55, 1.75, 4.5, 1.6, ['Settings → Activate the developer mode', 'Your avatar → My Profile / Preferences', 'Account Security → API Keys'], size=11, bullets=True, space=4)
    for i, rr in enumerate(['Never share in chats', 'One key per tool', 'Cancel if in doubt']):
        x = 4.35 + i * 1.66
        box(s, x, 3.65, 1.55, 1.45, fill=TINT)
        icon(s, ['Ban', 'KeyRound', 'CircleX'][i], x + 0.53, 3.8, 0.48, bg=G)
        text(s, x + 0.05, 4.35, 1.45, 0.7, rr, size=11, bold=True, color=G, align='c')

    s = slide(p, 'TITLE_ONLY', 'Recap and your next steps', notes='Three takeaways, the Treasure Hunt activity and the quiz, then Video 4 on databases.')
    tag(s, V)
    recap(s, ['An API is a waiter: request, endpoint, parameters, response.', 'JSON is a labelled shopping list; status codes are receipts.', 'GET is safe, POST needs a signature, keys are key cards.'],
          [('FileSpreadsheet', 'Activity (about 30 min)', 'V03_Activity_API_Treasure_Hunt.xlsx: call 3 real APIs and decode their answers'),
           ('HelpCircle', 'Knowledge check', '10 questions, about 10 minutes'), ('PlayCircle', 'Next: Video 4', 'Databases Without Fear: Your Data\'s Home')],
          [[('Beginner mistakes: ', {'bold': True, 'color': G}), 'typos in the address, ignoring units, not noticing a missing item, careless keys.']])
    credits(p, 'Video 3')
    return p


def build_v04():
    p = new_deck()
    V = 'VIDEO 4 · DATABASES WITHOUT FEAR'
    C4 = os.path.join(CAP, 'cap04')
    s = slide(p, 'TITLE', 'Databases Without Fear', notes='In this lesson: what a database is, unique IDs, Stocky\'s two tables, the five golden rules and a messy-data makeover.')
    text(s, 0.78, 2.9, 5.6, 0.5, "Your Data's Home", size=22, color=G, bold=True)
    text(s, 0.78, 3.9, 5.6, 0.4, 'The ERP Agent Blueprint · Video 4', size=16, color=G, bold=True)
    text(s, 0.78, 4.3, 5.6, 0.4, 'Beginner · 22 minutes · Google Sheets', size=13, color=MUTED)
    icon(s, 'Database', 6.85, 1.25, 2.3, bg=G)
    pill(s, 6.95, 3.75, 2.1, 0.42, 'Your data\'s home', fill=M, color=G, size=13)

    s = slide(p, 'TITLE_ONLY', 'The $1,840 cell', notes='The number was right; the unit was missing. Messy data makes an agent confidently wrong, at speed.')
    tag(s, V)
    box(s, 0.78, 1.3, 3.0, 2.2, fill=CARD, shadow=True)
    text(s, 0.98, 1.4, 2.6, 0.3, 'BL-1003 Stretch Wrap · stock sheet', size=10, bold=True, color=T)
    text(s, 0.78, 1.75, 3.0, 1.3, '21', size=72, bold=True, color=RED, align='c', font=HEAD)
    text(s, 0.98, 3.05, 2.6, 0.35, 'Reorder point: 200 rolls', size=11, color=MUTED, align='c')
    box(s, 4.05, 1.3, 5.17, 2.2, fill=G, shadow=True)
    text(s, 4.25, 1.4, 4.8, 0.3, 'THE REALITY', size=10, bold=True, color=M)
    text(s, 4.25, 1.75, 4.8, 0.6, '21 cartons × 12 rolls + 8 loose', size=15, color='FFFFFF', bold=True)
    text(s, 4.25, 2.35, 4.8, 0.9, '= 260 rolls', size=32, bold=True, color=M, font=HEAD)
    box(s, 0.78, 3.75, 8.44, 1.35, fill=TINT)
    icon(s, 'TriangleAlert', 1.0, 4.12, 0.6, bg=RED)
    text(s, 1.8, 3.8, 7.3, 1.25, [[('200 rolls ordered for nothing: about $1,840. ', {'bold': True, 'color': RED}), 'The number was right; the unit was missing. Messy data makes an agent confidently wrong, at speed.']], size=13, anchor='m')

    s = slide(p, 'TITLE_ONLY', "What you'll learn today", notes='Five steps today.')
    tag(s, V)
    steps = [('FileSpreadsheet', 'What a database is', 'You know 90% already'), ('IdCard', 'Unique IDs', 'Names vary, IDs don\'t'), ('Table', "Stocky's tables", 'Suppliers + Stock_Log'),
             ('Trophy', '5 golden rules', 'Agent-ready data'), ('Eraser', 'Messy makeover', '7 fixes, live')]
    for i, (ic, h1, b1) in enumerate(steps):
        x = 0.78 + i * 1.7
        box(s, x, 1.5, 1.56, 2.6, fill=(G if i == 0 else CARD), shadow=True)
        icon(s, ic, x + 0.45, 1.7, 0.66, bg=(M if i == 0 else G), color=('g' if i == 0 else 'w'))
        text(s, x + 0.1, 2.55, 1.36, 0.6, h1, size=13, bold=True, color=('FFFFFF' if i == 0 else G), align='c')
        text(s, x + 0.1, 3.2, 1.36, 0.8, b1, size=10, color=('FFFFFF' if i == 0 else MUTED), align='c')
    text(s, 0.78, 4.45, 8.44, 0.5, 'All you need is a free Google account.', size=13, color=MUTED, align='c')

    s = slide(p, 'TITLE_ONLY', 'A database = a super-organised workbook', notes='Table = sheet, row = record, column = field, database = the whole workbook.')
    tag(s, V)
    pic(s, crop(os.path.join(C4, 's1_list.png'), (0, 330, 3800, 1720), 'v4_list'), 0.78, 1.25, 5.0, 2.8)
    text(s, 0.78, 4.25, 5.0, 0.8, "Odoo's Inventory → Products list is a table.", size=12, color=MUTED)
    for i, (k, v) in enumerate([('Table', 'a sheet'), ('Row', 'a record'), ('Column', 'a field'), ('Database', 'the whole workbook')]):
        y = 1.3 + i * 0.95
        box(s, 6.05, y, 3.17, 0.8, fill=(G if i == 3 else CARD), shadow=True)
        text(s, 6.25, y, 1.4, 0.8, k, size=15, bold=True, color=(M if i == 3 else G), anchor='m')
        text(s, 7.6, y, 1.6, 0.8, '= ' + v, size=12, color=('FFFFFF' if i == 3 else TX), anchor='m')

    s = slide(p, 'TITLE_ONLY', 'Every record has an ID', notes='Odoo shows the record\'s internal ID at the end of the web address. Rename it, change the price: the ID never changes.')
    tag(s, V)
    box(s, 0.78, 1.3, 8.44, 0.75, fill=CARD, shadow=True)
    text(s, 1.0, 1.3, 8.0, 0.75, [[('brightleaf-supplies.odoo.com/odoo/action-703/', {'color': MUTED}), ('45', {'bold': True, 'color': RED, 'size': 22})]], size=17, anchor='m', font=MONO)
    pic(s, crop(os.path.join(C4, 's1_form.png'), (0, 140, 2100, 800), 'v4_form'), 0.78, 2.3, 4.6, 2.8)
    box(s, 5.65, 2.3, 3.57, 2.8, fill=G, shadow=True)
    text(s, 5.85, 2.45, 3.2, 0.4, 'ID 45 = BL-1005', size=17, bold=True, color=M, font=HEAD)
    text(s, 5.85, 3.0, 3.2, 2.0, ['Rename the product: still 45', 'Change the price: still 45', 'Like a passport number: it never changes'], size=12, color='FFFFFF', bullets=True, space=6)

    s = slide(p, 'TITLE_ONLY', 'Why Google Sheets?', notes='Free, online so n8n can reach it, and transparent. Airtable is an alternative.')
    tag(s, V)
    for i, (ic, h1, b1) in enumerate([('Tag', 'Free', 'And familiar if you know Excel'), ('Cloud', 'Online', 'n8n can reach it. A laptop Excel file can\'t be reached.'), ('Eye', 'Transparent', 'You can see everything Stocky writes')]):
        x = 0.78 + i * 2.88
        box(s, x, 1.4, 2.68, 2.6, fill=(G if i == 1 else CARD), shadow=True)
        icon(s, ic, x + 0.99, 1.6, 0.7, bg=(M if i == 1 else G), color=('g' if i == 1 else 'w'))
        text(s, x + 0.15, 2.45, 2.38, 0.45, h1, size=18, bold=True, color=('FFFFFF' if i == 1 else G), align='c')
        text(s, x + 0.15, 2.95, 2.38, 0.9, b1, size=11, color=('FFFFFF' if i == 1 else MUTED), align='c')
    text(s, 0.78, 4.35, 8.44, 0.5, 'Alternative: Airtable works the same way.', size=12, color=MUTED, align='c')

    s = slide(p, 'TITLE_ONLY', 'The supplier who existed three times', notes='Three spellings hid PackRight\'s real share of packaging spend: 41%, not 18%.')
    tag(s, V)
    for i, n in enumerate(['PackRight Industries', 'Pack Right Ind.', 'PACKRIGHT (Chicago)']):
        y = 1.35 + i * 0.75
        box(s, 0.78, y, 3.3, 0.6, fill=CARD, shadow=True)
        text(s, 0.95, y, 3.0, 0.6, n, size=13, bold=True, color=RED, anchor='m')
    icon(s, 'ArrowRight', 4.25, 2.0, 0.5, color='m', bg=None)
    box(s, 4.95, 1.35, 1.9, 2.1, fill=G, shadow=True)
    icon(s, 'IdCard', 5.55, 1.5, 0.7, color='g', bg=M)
    text(s, 4.95, 2.35, 1.9, 0.5, 'SUP-002', size=20, bold=True, color='FFFFFF', align='c', font=HEAD)
    text(s, 4.95, 2.85, 1.9, 0.4, 'one passport number', size=10, color=LM, align='c')
    box(s, 7.1, 1.35, 2.12, 2.1, fill=CARD, shadow=True)
    text(s, 7.1, 1.45, 2.12, 0.3, 'Share of packaging spend', size=9, bold=True, color=T, align='c')
    text(s, 7.1, 1.8, 2.12, 0.5, '18%', size=18, color=MUTED, align='c', font=HEAD)
    text(s, 7.1, 2.3, 2.12, 0.8, '41%', size=34, bold=True, color=G, align='c', font=HEAD)
    box(s, 0.78, 3.75, 8.44, 1.35, fill=TINT)
    text(s, 1.0, 3.8, 8.0, 1.25, [[('Never make your agent guess who you mean. ', {'bold': True, 'color': G}), 'Give every supplier a unique ID, like a passport number, and use it everywhere.']], size=14, anchor='m')

    s = slide(p, 'TITLE_ONLY', 'Building the Suppliers table', notes='One table per thing, one header row, frozen. Latitude and longitude feed the weather API; Currency feeds the currency API.')
    tag(s, V)
    pic(s, crop(os.path.join(C4, 's2_dv_done.png'), (0, 500, 3320, 940), 'v4_sup'), 0.78, 1.25, 8.44, 1.5)
    tips = [('Table', 'One header row', 'Supplier_ID, Supplier_Name, City… underscores, no spaces'), ('Layers', 'Freeze it', 'View → Freeze → 1 row'), ('CloudRain', 'Feeds Video 3', 'Lat/long → weather · Currency → exchange rates')]
    for i, (ic, h1, b1) in enumerate(tips):
        card(s, 0.78 + i * 2.88, 3.05, 2.68, 1.5, h1, b1, ic=ic, head_size=13, body_size=10)
    text(s, 0.78, 4.7, 8.44, 0.4, [[('Pause & think: ', {'bold': True, 'color': T}), 'why do SUP-004 and SUP-006 share a city but have different IDs?']], size=12)

    s = slide(p, 'TITLE_ONLY', 'Guard dogs for your data', notes='Dropdowns and checkboxes stop typos at the door. Mark old records inactive; never delete them.')
    tag(s, V)
    for i, (ic, h1, b1) in enumerate([('Filter', 'Dropdowns', 'Data → Data validation → Dropdown: US, MX, CN, AE and USD, MXN, CNY, AED'),
                                     ('CircleCheck', 'Checkbox', 'Insert → Checkbox for the "Active" column'), ('Archive', 'Never delete', 'Untick Active instead. Old orders and logs still point to the record.')]):
        card(s, 0.78 + i * 2.88, 1.4, 2.68, 2.6, h1, b1, ic=ic, icon_bg=(M if i == 2 else G))
    box(s, 0.78, 4.25, 8.44, 0.85, fill=G)
    text(s, 1.0, 4.25, 8.0, 0.85, 'Stop mess at the door, so you never have to clean it up later.', size=14, bold=True, color='FFFFFF', anchor='m')

    s = slide(p, 'TITLE_ONLY', 'Building the Stock Log', notes='A logbook: every check gets a new row; never overwrite.')
    tag(s, V)
    pic(s, crop(os.path.join(C4, 's3_final.png'), (0, 500, 3720, 770), 'v4_log'), 0.78, 1.25, 8.44, 1.1)
    for i, (ic, h1, b1) in enumerate([('NotebookPen', 'A logbook', 'Every check adds a new row. Never overwrite.'), ('Ruler', 'One fact per cell', '18 in Qty, "set" in Unit, comments in Note'),
                                     ('CalendarCheck', 'Dates: yyyy-mm-dd', '03/04 means different days in Mexico and the USA'), ('Sparkles', 'A Status formula', '=IF(D2<=F2,"REORDER","OK")')]):
        card(s, 0.78 + (i % 2) * 4.32, 2.6 + (i // 2) * 1.27, 4.12, 1.15, h1, b1, ic=ic, head_size=13, body_size=11)

    s = slide(p, 'TITLE_ONLY', 'IDs connect tables', notes='XLOOKUP pulls the supplier name from the ID. Change the name once and it updates everywhere.')
    tag(s, V)
    for i, (t, rows_) in enumerate([('Stock_Log', [('LOG-0001', 'BL-1005', 'SUP-004'), ('LOG-0002', 'BL-1002', 'SUP-002'), ('LOG-0003', 'BL-1001', 'SUP-001')]),
                                   ('Suppliers', [('SUP-001', 'Apex Fasteners', ''), ('SUP-002', 'PackRight Industries', ''), ('SUP-004', 'Global Lift Parts', '')])]):
        x = 0.78 + i * 4.6
        box(s, x, 1.3, 3.85, 2.4, fill=CARD, shadow=True)
        text(s, x + 0.2, 1.38, 3.4, 0.35, t, size=13, bold=True, color=G)
        for j, r in enumerate(rows_):
            y = 1.85 + j * 0.58
            box(s, x + 0.2, y, 3.45, 0.48, fill=('F2F7F5' if j % 2 else 'FFFFFF'), line='DCE5E2', radius=0.04)
            cells = [c for c in r if c]
            for k, c in enumerate(cells):
                hi = c.startswith('SUP')
                text(s, x + 0.3 + k * (3.3 / len(cells)), y, 3.3 / len(cells), 0.48, c, size=10, bold=hi, color=(RED if hi else TX), anchor='m')
    icon(s, 'Link2', 4.8, 2.3, 0.5, color='m', bg=None)
    code(s, 0.78, 3.95, 8.44, 0.55, '=XLOOKUP(H2, Suppliers!A:A, Suppliers!B:B)', size=13)
    text(s, 0.78, 4.6, 8.44, 0.5, [[('The name lives in one place. ', {'bold': True, 'color': G}), 'Change it once and it updates everywhere.']], size=12)

    s = slide(p, 'TITLE_ONLY', 'The five golden rules of agent-ready data', notes='Agents read values, not formatting.')
    tag(s, V)
    rules = ['One table per thing', 'One header row, in row 1', 'One fact per cell', 'A unique ID on every row', 'Consistent types and units']
    for i, r in enumerate(rules):
        y = 1.3 + i * 0.62
        box(s, 0.78, y, 5.4, 0.52, fill=(G if i % 2 == 0 else CARD), shadow=True)
        text(s, 0.95, y, 0.5, 0.52, str(i + 1), size=18, bold=True, color=(M if i % 2 == 0 else T), anchor='m', font=HEAD)
        text(s, 1.45, y, 4.6, 0.52, r, size=14, bold=True, color=('FFFFFF' if i % 2 == 0 else G), anchor='m')
    box(s, 6.45, 1.3, 2.77, 3.0, fill=TINT)
    icon(s, 'Trophy', 6.65, 1.5, 0.6, bg=G)
    text(s, 6.65, 2.25, 2.4, 0.35, 'BONUS RULES', size=11, bold=True, color=T)
    text(s, 6.65, 2.6, 2.4, 1.6, ['No merged cells', 'No colours that carry meaning', 'No totals inside the table'], size=12, bullets=True, space=4)
    text(s, 0.78, 4.55, 8.44, 0.5, [[('Pause & think: ', {'bold': True, 'color': T}), 'which of these rules does your most-used spreadsheet break?']], size=12)

    s = slide(p, 'TITLE_ONLY', 'The messy export: spot the crimes', notes='Merged cells, units mixed into numbers, inconsistent codes, five date formats, colours and a TOTAL row.')
    tag(s, V)
    pic(s, crop(os.path.join(C4, 's4_messy.png'), (0, 500, 3000, 1580), 'v4_messy'), 0.78, 1.25, 5.3, 3.85)
    crimes = ['Merged title and supplier cells', '"145 boxes", "approx 1,850", "18 - urgent!!"', '"BL 1002" vs "BL-1002"', 'A blank SKU and a duplicate row', '5 different date formats', 'Red cells and a TOTAL row of "lots"']
    for i, c in enumerate(crimes):
        y = 1.3 + i * 0.62
        numdot(s, i + 1, 6.3, y + 0.04, d=0.38, fill=RED, color='FFFFFF', size=11)
        text(s, 6.8, y - 0.02, 2.45, 0.55, c, size=11, anchor='m')

    s = slide(p, 'TITLE_ONLY', 'The makeover in 7 fixes', notes='Seven fixes turn the messy export into a clean table Stocky can read.')
    tag(s, V)
    fixes = ['Delete the title rows', 'Unmerge and fill down', 'Replace "BL " with "BL-", trim spaces', 'Remove duplicates (2,360 → 1,180 boxes)', 'Split quantity and unit (21 cartons + 8 → 260 rolls)', 'Fill the blank ID (BL-1004)', 'Colours → words; delete the TOTAL row']
    for i, f_ in enumerate(fixes):
        y = 1.25 + i * 0.5
        numdot(s, i + 1, 0.78, y + 0.03, d=0.36, size=11)
        text(s, 1.25, y, 3.9, 0.44, f_, size=11, anchor='m')
    pic(s, crop(os.path.join(C4, 's4_final.png'), (0, 500, 1960, 1180), 'v4_final'), 5.3, 1.25, 3.92, 2.3)
    box(s, 5.3, 3.7, 3.92, 1.4, fill=TINT)
    text(s, 5.45, 3.75, 3.65, 1.3, [[('Surprises: ', {'bold': True, 'color': G}), 'packing tape in red was fine (1,850 vs 1,000). Hydraulic oil nobody flagged is short: 31 vs 40, with a 14-day lead time.']], size=11, anchor='m')

    s = slide(p, 'TITLE_ONLY', 'Recap and your next steps', notes='Three takeaways, the Messy Data Makeover activity and the quiz, then Video 5.')
    tag(s, V)
    recap(s, ['A database is a super-organised workbook.', 'Use IDs, not names, to connect your tables.', 'Follow the five golden rules: agents read values, not formatting.'],
          [('FileSpreadsheet', 'Activity (30-40 min)', 'V04_Activity_Messy_Data_Makeover.xlsx: spot 12 problems and rebuild a clean table'),
           ('HelpCircle', 'Knowledge check', '10 questions, about 10 minutes'), ('PlayCircle', 'Next: Video 5', 'Your No-Code Toolkit: Setting Up n8n and Your AI Brain')],
          [[('Common mistakes: ', {'bold': True, 'color': G}), 'cleaning once then letting mess back in, making the database "pretty", one giant 40-column sheet.']])
    credits(p, 'Video 4')
    return p


def steps5(s, steps, y=1.5, hi=0):
    n = len(steps); w = (8.44 - 0.14 * (n - 1)) / n
    for i, (ic, h1, b1) in enumerate(steps):
        x = 0.78 + i * (w + 0.14)
        d = i == hi
        box(s, x, y, w, 2.6, fill=(G if d else CARD), shadow=True)
        icon(s, ic, x + (w - 0.66) / 2, y + 0.2, 0.66, bg=(M if d else G), color=('g' if d else 'w'))
        text(s, x + 0.1, y + 1.05, w - 0.2, 0.6, h1, size=13, bold=True, color=('FFFFFF' if d else G), align='c')
        text(s, x + 0.1, y + 1.7, w - 0.2, 0.8, b1, size=10, color=('FFFFFF' if d else MUTED), align='c')


def think(s, q, lines):
    box(s, 0.78, 1.3, 8.44, 3.8, fill='FFF4CC', shadow=True)
    icon(s, 'Lightbulb', 1.05, 1.55, 0.7, bg='E0A100')
    text(s, 1.95, 1.55, 6.9, 0.35, 'PAUSE & THINK', size=12, bold=True, color='9A6B00')
    text(s, 1.95, 1.9, 6.9, 1.0, q, size=20, bold=True, color=TX)
    text(s, 1.95, 3.1, 6.9, 1.9, lines, size=13, bullets=True, space=6)


def build_v05():
    p = new_deck()
    V = 'VIDEO 5 · YOUR NO-CODE TOOLKIT'
    s = slide(p, 'TITLE', 'No-Code Toolkit', notes='In this lesson: set up n8n, connect an AI brain with an API key, keep keys safe, build a hello-world email and prepare the Odoo credential.')
    text(s, 0.78, 2.9, 5.6, 0.5, 'Setting Up n8n and Your AI Brain', size=22, color=G, bold=True)
    text(s, 0.78, 3.9, 5.6, 0.4, 'The ERP Agent Blueprint · Video 5', size=16, color=G, bold=True)
    text(s, 0.78, 4.3, 5.6, 0.4, 'Beginner · No code · n8n Cloud + Claude', size=13, color=MUTED)
    icon(s, 'Workflow', 6.85, 1.25, 2.3, bg=G)
    pill(s, 6.75, 3.75, 2.5, 0.42, 'Desk · brain · keys', fill=M, color=G, size=13)

    s = slide(p, 'TITLE_ONLY', 'Monday 8:10 at BrightLeaf', notes='Videos 1-4 were about understanding. From Video 5 on, we build.')
    tag(s, V)
    for i, (ic, who, line) in enumerate([('Clock', 'Mr. Harrison', '"Report by 11:00!"'), ('TriangleAlert', 'Tom', '"Wheels nearly gone!" (BL-1005)'), ('Mail', 'Inbox', '3 suppliers to chase')]):
        y = 1.3 + i * 0.95
        box(s, 0.78, y, 4.6, 0.8, fill=CARD, shadow=True)
        icon(s, ic, 0.95, y + 0.15, 0.5, bg=(RED if i == 1 else G))
        text(s, 1.6, y + 0.05, 3.7, 0.35, who, size=12, bold=True, color=G)
        text(s, 1.6, y + 0.38, 3.7, 0.4, line, size=12)
    box(s, 5.65, 1.3, 3.57, 2.7, fill=G, shadow=True)
    text(s, 5.85, 1.45, 3.2, 0.3, 'THE COURSE SO FAR', size=10, bold=True, color=M)
    text(s, 5.85, 1.85, 3.2, 2.0, [[('Videos 1-4: ', {'bold': True, 'color': M}), 'understanding'], [('Video 5: ', {'bold': True, 'color': M}), 'building starts']], size=16, color='FFFFFF', space=10)
    text(s, 0.78, 4.35, 8.44, 0.6, 'Today Stocky the intern gets a desk, a brain and a set of keys.', size=14, bold=True, color=G)

    s = slide(p, 'TITLE_ONLY', "What you'll set up today", notes='Desk, brain, keys, and a first result.')
    tag(s, V)
    steps5(s, [('Laptop', 'The desk', 'n8n, the workflow builder'), ('Brain', 'The brain', 'Claude (or ChatGPT) via an API key'),
               ('KeyRound', 'The keys', 'Stored safely in n8n Credentials'), ('Mail', 'Hello world', 'A first AI-written supplier email'), ('Database', 'Odoo key', 'Ready for Video 6')])
    text(s, 0.78, 4.45, 8.44, 0.5, 'No code. Free trials. A few dollars of prepaid AI credit.', size=13, color=MUTED, align='c')

    s = slide(p, 'TITLE_ONLY', 'Meet n8n', notes='Pronounced n-eight-n, short for nodemation. We use the Cloud trial; self-hosting is optional and not needed.')
    tag(s, V)
    logo(s, 'n8n', 0.9, 1.4, 3.2, 1.3)
    text(s, 0.78, 2.95, 3.6, 0.5, '"n-eight-n" = nodemation', size=16, bold=True, color=G)
    text(s, 0.78, 3.5, 3.6, 1.5, 'A visual workflow builder: you drag steps onto a canvas and join them. No code.', size=12, color=MUTED)
    for i, (ic, h1, b1) in enumerate([('Cloud', 'Cloud trial', 'Free for 14 days, no credit card'), ('Ban', 'Self-hosting', 'Optional, NOT needed for this course'), ('Bot', 'AI Agent node', 'The reason we chose n8n (Make.com is an alternative)')]):
        card(s, 4.75, 1.3 + i * 1.28, 4.47, 1.12, h1, b1, ic=ic, head_size=14, body_size=11)

    s = slide(p, 'TITLE_ONLY', 'A workflow is a recipe card', notes='Step 1, step 2, step 3, read left to right.')
    tag(s, V)
    box(s, 0.78, 1.3, 8.44, 0.5, fill=G)
    text(s, 1.0, 1.3, 8.0, 0.5, 'Recipe card: "Monday Stock Check"', size=15, bold=True, color='FFFFFF', anchor='m')
    for i, (ic, t) in enumerate([('BellRing', 'Doorbell rings at 8:00'), ('Database', 'Read stock from Odoo'), ('Mail', 'Email low items to Tom')]):
        x = 0.78 + i * 2.95
        box(s, x, 2.1, 2.45, 2.1, fill=CARD, shadow=True)
        numdot(s, i + 1, x + 0.15, 2.25)
        icon(s, ic, x + 0.9, 2.35, 0.66, bg=G)
        text(s, x + 0.15, 3.2, 2.15, 0.9, t, size=13, bold=True, color=G, align='c')
        if i < 2:
            icon(s, 'ArrowRight', x + 2.5, 2.95, 0.4, color='m', bg=None)
    text(s, 0.78, 4.45, 8.44, 0.5, 'Each step is one Lego block. Read the card from left to right.', size=13, color=MUTED, align='c')

    s = slide(p, 'TITLE_ONLY', 'The four words of n8n', notes='Trigger, node, connection, execution.')
    tag(s, V)
    for i, (ic, h1, b1) in enumerate([('BellRing', 'Trigger', 'The doorbell that starts the recipe'), ('Puzzle', 'Node', 'One step, one Lego block'),
                                     ('ArrowRight', 'Connection', 'The "and then" arrow. No connection, no data.'), ('History', 'Execution', 'One run, saved in the logbook (Executions tab)')]):
        card(s, 0.78 + (i % 2) * 4.32, 1.3 + (i // 2) * 1.9, 4.12, 1.7, h1, b1, ic=ic, head_size=17, body_size=13)

    s = slide(p, 'TITLE_ONLY', 'Triggers you will use in this course', notes='Manual today; chat in Video 6; schedule for the Monday report; webhook for other apps.')
    tag(s, V)
    trig = [('MousePointerClick', 'Trigger manually', 'Today: a button you click'), ('MessageSquare', 'On chat message', 'Video 6: Stocky answers questions'),
            ('CalendarDays', 'On a schedule', 'The Monday 8:00 report'), ('Webhook', 'On webhook call', 'A doorbell another app can press')]
    for i, (ic, h1, b1) in enumerate(trig):
        card(s, 0.78 + (i % 2) * 4.32, 1.3 + (i // 2) * 1.9, 4.12, 1.7, h1, b1, ic=ic, head_size=16, body_size=12, icon_bg=(M if i == 0 else G))

    s = slide(p, 'TITLE_ONLY', 'Pause & think', notes='Pause the video and sketch your own recipe card.')
    tag(s, V)
    think(s, 'Think of one task you do every week. What rings the doorbell? What are the first two steps?',
          ['Example: every Monday 8:00 → read stock from the ERP → email low items to Tom', 'Write it as three boxes: doorbell → step 1 → step 2'])

    s = slide(p, 'TITLE_ONLY', 'The key on the noticeboard', notes='A master key hung by the noticeboard: 11 batteries missing and nobody accountable.')
    tag(s, V)
    box(s, 0.78, 1.3, 4.1, 3.8, fill=CARD, shadow=True)
    icon(s, 'KeyRound', 1.0, 1.5, 0.66, bg=RED)
    text(s, 1.0, 2.3, 3.7, 0.4, 'The warehouse cage master key', size=14, bold=True, color=G)
    text(s, 1.0, 2.75, 3.7, 0.4, 'hung on a hook by the noticeboard', size=12, color=MUTED)
    text(s, 1.0, 3.3, 3.7, 0.8, 'Batteries: -11', size=30, bold=True, color=RED, font=HEAD)
    text(s, 1.0, 4.25, 3.7, 0.6, 'Anyone could use it. Nobody was accountable.', size=12)
    box(s, 5.15, 1.3, 4.07, 3.8, fill=G, shadow=True)
    text(s, 5.35, 1.45, 3.7, 0.3, 'AN API KEY = A HOTEL KEY CARD', size=10, bold=True, color=M)
    text(s, 5.35, 1.9, 3.7, 3.0, ['Opens only certain doors', 'Can be cancelled at any time', 'But anyone holding it can use it, and you pay'], size=14, color='FFFFFF', bullets=True, space=10)

    s = slide(p, 'TITLE_ONLY', 'Three places a key must NEVER go', notes='One place only: n8n Credentials, encrypted and hidden after saving.')
    tag(s, V)
    for i, (ic, h1, b1) in enumerate([('MessagesSquare', 'Chats', 'ChatGPT, Claude, WhatsApp, Slack'), ('Sheet', 'Spreadsheets & docs', 'Including your Google Sheet database'), ('Mail', 'Emails & screenshots', 'Even "just to myself"')]):
        x = 0.78 + i * 2.15
        box(s, x, 1.3, 1.98, 2.5, fill=CARD, shadow=True)
        icon(s, ic, x + 0.66, 1.45, 0.66, bg=RED)
        text(s, x + 0.1, 2.25, 1.78, 0.4, 'NEVER', size=11, bold=True, color=RED, align='c')
        text(s, x + 0.1, 2.6, 1.78, 0.45, h1, size=13, bold=True, color=G, align='c')
        text(s, x + 0.1, 3.05, 1.78, 0.7, b1, size=10, color=MUTED, align='c')
    box(s, 7.23, 1.3, 1.99, 2.5, fill=G, shadow=True)
    icon(s, 'Lock', 7.89, 1.45, 0.66, bg=M, color='g')
    text(s, 7.33, 2.25, 1.79, 0.4, 'ALWAYS', size=11, bold=True, color=M, align='c')
    text(s, 7.33, 2.6, 1.79, 0.45, 'n8n Credentials', size=13, bold=True, color='FFFFFF', align='c')
    text(s, 7.33, 3.05, 1.79, 0.7, 'Encrypted, hidden after saving', size=10, color=LM, align='c')
    box(s, 0.78, 4.1, 8.44, 1.0, fill=TINT)
    text(s, 1.0, 4.1, 8.0, 1.0, [[('Keep a key register, not a key store: ', {'bold': True, 'color': G}), 'write down WHERE each key lives and when to renew it, never the key itself.']], size=13, anchor='m')

    s = slide(p, 'TITLE_ONLY', 'Getting your Claude API key', notes='console.anthropic.com is the developer console, not the chat website.')
    tag(s, V)
    logo(s, 'claude', 0.9, 1.35, 2.6, 0.8)
    text(s, 0.78, 2.3, 4.0, 0.4, 'console.anthropic.com', size=16, bold=True, color=G, font=MONO)
    text(s, 0.78, 2.75, 4.0, 0.4, 'The developer console, not the chat website', size=12, color=MUTED)
    box(s, 0.78, 3.35, 4.0, 1.75, fill=TINT)
    text(s, 1.0, 3.45, 3.6, 1.6, [[('Claude Pro / ChatGPT Plus do NOT cover API usage. ', {'bold': True, 'color': RED}), 'The API is billed separately, pay-as-you-go.']], size=12, anchor='m')
    for i, t_ in enumerate(['API Keys', 'Create Key and give it a name', 'Copy it (shown only once!)', 'Paste it straight into n8n']):
        y = 1.35 + i * 0.72
        numdot(s, i + 1, 5.1, y + 0.06)
        text(s, 5.65, y, 3.55, 0.55, t_, size=14, anchor='m')
    text(s, 5.1, 4.35, 4.1, 0.7, 'OpenAI instead? platform.openai.com → API keys → Create new secret key', size=11, color=MUTED)

    s = slide(p, 'TITLE_ONLY', 'Your spending safety rail', notes='Prepaid credits, auto reload off, a monthly limit and an email alert.')
    tag(s, V)
    for i, (ic, h1, b1) in enumerate([('Wallet', 'Prepaid credits', 'Start with the minimum top-up'), ('Ban', 'Auto reload OFF', 'Usage simply stops when credit runs out'), ('Gauge', 'Monthly limit + alert', 'e.g. a $10 limit and a $5 email alert')]):
        x = 0.78 + i * 2.88
        box(s, x, 1.4, 2.68, 2.6, fill=(G if i == 1 else CARD), shadow=True)
        icon(s, ic, x + 0.99, 1.6, 0.7, bg=(M if i == 1 else G), color=('g' if i == 1 else 'w'))
        text(s, x + 0.15, 2.45, 2.38, 0.45, h1, size=16, bold=True, color=('FFFFFF' if i == 1 else G), align='c')
        text(s, x + 0.15, 2.95, 2.38, 0.9, b1, size=11, color=('FFFFFF' if i == 1 else MUTED), align='c')
    text(s, 0.78, 4.35, 8.44, 0.5, 'Even if a workflow misbehaves, you stay in control of the bill.', size=13, color=MUTED, align='c')

    s = slide(p, 'TITLE_ONLY', 'What does it cost?', notes='Prices change: always check the current pricing page.')
    tag(s, V)
    box(s, 0.78, 1.3, 3.6, 1.6, fill=G, shadow=True)
    text(s, 0.98, 1.4, 3.2, 0.3, 'BILLED IN TOKENS', size=10, bold=True, color=M)
    text(s, 0.98, 1.75, 3.2, 1.1, [[('1,000 tokens', {'bold': True, 'color': M, 'size': 20})], 'about 750 words'], size=14, color='FFFFFF')
    for i, (a, b1, c) in enumerate([('Hello world email', '≈ 350 tokens in + 200 out', '≈ $0.003'), ('One Stocky question', 'reads stock data, then answers', '2-4 cents'), ('20 questions a day', '× 22 working days', '≈ $13 / month')]):
        y = 1.3 + i * 1.1
        box(s, 4.65, y, 4.57, 0.95, fill=CARD, shadow=True)
        text(s, 4.85, y + 0.08, 2.6, 0.4, a, size=13, bold=True, color=G)
        text(s, 4.85, y + 0.48, 2.6, 0.4, b1, size=10, color=MUTED)
        text(s, 7.3, y, 1.8, 0.95, c, size=17, bold=True, color=T, align='r', anchor='m', font=HEAD)
    box(s, 0.78, 3.15, 3.6, 1.95, fill=TINT)
    text(s, 1.0, 3.2, 3.2, 1.85, [[('AI is cheap when you brief it well. ', {'bold': True, 'color': G}), 'Example prices at the time of recording; check the current pricing page.']], size=12, anchor='m')

    s = slide(p, 'TITLE_ONLY', 'Anatomy of the hello-world workflow', notes='Manual Trigger → AI Agent, with the Anthropic Chat Model plugged into the Chat Model plug.')
    tag(s, V)
    for i, (ic, t_, col) in enumerate([('MousePointerClick', 'Manual Trigger', G), ('Bot', 'AI Agent', G)]):
        x = 1.2 + i * 3.6
        box(s, x, 1.4, 2.4, 1.1, fill=CARD, shadow=True)
        icon(s, ic, x + 0.2, 1.62, 0.66, bg=col)
        text(s, x + 1.0, 1.4, 1.35, 1.1, t_, size=14, bold=True, color=G, anchor='m')
    icon(s, 'ArrowRight', 3.85, 1.75, 0.5, color='m', bg=None)
    for i, (ic, h1, b1, on) in enumerate([('Brain', 'Chat Model', 'the brain: Anthropic Chat Model, credential "Anthropic – BrightLeaf"', True),
                                         ('NotebookPen', 'Memory', 'the notepad (Video 6)', False), ('Wrench', 'Tool', 'the hands (Video 6)', False)]):
        x = 0.78 + i * 2.88
        box(s, x, 3.0, 2.68, 2.0, fill=(G if on else CARD), line=(None if on else 'C9D6D2'), shadow=on)
        icon(s, ic, x + 0.2, 3.2, 0.55, bg=(M if on else 'B8C4C0'), color=('g' if on else 'w'))
        text(s, x + 0.9, 3.2, 1.7, 0.55, h1, size=15, bold=True, color=('FFFFFF' if on else MUTED), anchor='m')
        text(s, x + 0.2, 3.9, 2.3, 1.0, b1, size=11, color=('FFFFFF' if on else MUTED))
    text(s, 0.78, 2.6, 8.44, 0.35, "THE AI AGENT'S THREE PLUGS (TODAY ONLY THE BRAIN IS CONNECTED)", size=10, bold=True, color=T)

    s = slide(p, 'TITLE_ONLY', 'System message vs user message', notes='The system message stays the same; the user message changes every run.')
    tag(s, V)
    box(s, 0.78, 1.3, 4.12, 2.4, fill=G, shadow=True)
    icon(s, 'IdCard', 0.98, 1.48, 0.55, bg=M, color='g')
    text(s, 1.65, 1.48, 3.1, 0.55, 'System message', size=16, bold=True, color='FFFFFF', anchor='m')
    text(s, 0.98, 2.15, 3.75, 1.5, [[('The job description. ', {'bold': True, 'color': M}), 'Stays the same.'], '"You are Stocky… polite… under 120 words… never invent facts."'], size=12, color='FFFFFF', space=6)
    box(s, 5.1, 1.3, 4.12, 2.4, fill='FFF4CC', shadow=True)
    icon(s, 'StickyNote', 5.3, 1.48, 0.55, bg='E0A100')
    text(s, 5.97, 1.48, 3.1, 0.55, 'User message', size=16, bold=True, color=G, anchor='m')
    text(s, 5.3, 2.15, 3.75, 1.5, [[("Today's task. ", {'bold': True, 'color': G}), 'Changes every run.'], 'PO P00027 · BL-1005 · 40 sets · 3 days late · stock 18 vs reorder point 25'], size=12, space=6)
    box(s, 0.78, 3.95, 8.44, 1.15, fill=TINT)
    icon(s, 'Mail', 1.0, 4.25, 0.55, bg=T)
    text(s, 1.75, 3.95, 7.3, 1.15, [[('Result: ', {'bold': True, 'color': G}), 'a polite, specific supplier follow-up email in about 4 seconds.']], size=14, anchor='m')

    s = slide(p, 'TITLE_ONLY', 'The Odoo key + n8n credential', notes='Settings → Activate the developer mode → Users → your user → Account Security → New API Key.')
    tag(s, V)
    text(s, 0.78, 1.3, 4.2, 0.3, 'IN ODOO', size=10, bold=True, color=T)
    text(s, 0.78, 1.6, 4.2, 2.0, ['Settings → Activate the developer mode', 'Users & Companies → Users → your user', 'Account Security → New API Key'], size=12, bullets=True, space=6)
    text(s, 0.78, 3.1, 4.2, 0.3, 'TOP 3 ERRORS', size=10, bold=True, color=RED)
    text(s, 0.78, 3.4, 4.2, 1.7, ['Extra text after .odoo.com in the Site URL', 'A typo in the database name', 'Your password instead of the API key'], size=12, bullets=True, space=6)
    box(s, 5.2, 1.3, 4.02, 3.8, fill=CARD, shadow=True)
    text(s, 5.4, 1.42, 3.6, 0.3, 'n8n "ODOO API" CREDENTIAL = 4 LINES', size=10, bold=True, color=T)
    for i, (k, v) in enumerate([('Site URL', 'https://brightleaf-demo.odoo.com'), ('Username', 'sarah@…'), ('API Key', '••••••••••••'), ('Database Name', 'brightleaf-demo')]):
        y = 1.8 + i * 0.62
        text(s, 5.4, y, 3.6, 0.25, k, size=10, bold=True, color=MUTED)
        text(s, 5.4, y + 0.24, 3.6, 0.32, v, size=11, color=G, font=MONO)
    pill(s, 5.4, 4.4, 3.6, 0.45, 'Connection tested successfully', fill='1E9E50', size=11)

    s = slide(p, 'TITLE_ONLY', 'Recap and your next steps', notes='Three takeaways, the Toolkit Setup activity and the quiz, then Video 6.')
    tag(s, V)
    recap(s, ['n8n is a recipe card: trigger, nodes, connections, executions.', 'Keys live only in n8n Credentials, with a spending safety rail.', 'AI is cheap when you brief it well.'],
          [('FileSpreadsheet', 'Activity (25-35 min)', 'V05_Activity_Toolkit_Setup.xlsx: setup checklist, credentials safety log, cost estimator'),
           ('HelpCircle', 'Knowledge check', '10 questions, about 10 minutes'), ('PlayCircle', 'Next: Video 6', 'Your First Agent: Stocky Reads the ERP')],
          [[('Common mistakes: ', {'bold': True, 'color': G}), 'a key pasted in a chat or sheet, no spending limit, extra text in the Odoo Site URL.']])
    credits(p, 'Video 5')
    return p


def build_v06():
    p = new_deck()
    V = 'VIDEO 6 · YOUR FIRST AGENT'
    C6 = os.path.join(CAP, 'cap06')
    s = slide(p, 'TITLE', 'Your First Agent', notes='In this lesson: build Stocky v1, a read-only chat agent that answers stock questions from live Odoo data.')
    text(s, 0.78, 2.9, 5.6, 0.5, 'Stocky Reads the ERP', size=22, color=G, bold=True)
    text(s, 0.78, 3.9, 5.6, 0.4, 'The ERP Agent Blueprint · Video 6', size=16, color=G, bold=True)
    text(s, 0.78, 4.3, 5.6, 0.4, 'Beginner · 22 minutes · n8n + Odoo + Claude', size=13, color=MUTED)
    icon(s, 'Bot', 6.85, 1.25, 2.3, bg=G)
    pill(s, 6.75, 3.75, 2.5, 0.42, "What's running low?", fill=M, color=G, size=13)

    s = slide(p, 'TITLE_ONLY', '40 minutes vs 10 seconds', notes="Sarah's morning stock check takes about 40 minutes a day. With Stocky, one question.")
    tag(s, V)
    box(s, 0.78, 1.3, 4.6, 3.8, fill=CARD, shadow=True)
    text(s, 1.0, 1.42, 4.2, 0.3, "SARAH'S MORNING TODAY", size=10, bold=True, color=RED)
    for i, t_ in enumerate(['Export stock from Odoo', "Open last week's Excel", 'VLOOKUP the reorder points', 'Colour the red rows', 'Email Tom']):
        y = 1.8 + i * 0.46
        numdot(s, i + 1, 1.0, y, d=0.34, fill=TINT, size=11)
        text(s, 1.45, y - 0.03, 3.8, 0.4, t_, size=12, anchor='m')
    text(s, 1.0, 4.2, 4.2, 0.7, [[('≈ 40 min a day', {'bold': True, 'color': RED, 'size': 20})], '3+ hours a week'], size=12, color=MUTED)
    box(s, 5.65, 1.3, 3.57, 3.8, fill=G, shadow=True)
    text(s, 5.85, 1.42, 3.2, 0.3, 'WITH STOCKY', size=10, bold=True, color=M)
    box(s, 5.85, 2.0, 3.17, 0.7, fill='FFFFFF', radius=0.3)
    text(s, 5.85, 2.0, 3.17, 0.7, '"What\'s running low?"', size=15, bold=True, color=G, align='c', anchor='m')
    text(s, 5.85, 3.2, 3.17, 1.0, '≈ 10 sec', size=40, bold=True, color=M, align='c', font=HEAD)

    s = slide(p, 'TITLE_ONLY', 'What we build today: Stocky v1', notes='Chat Trigger, AI Agent, Claude, Simple Memory and three read-only Odoo tools.')
    tag(s, V)
    pic(s, crop(os.path.join(C6, 's2_full_canvas.png'), (760, 700, 3160, 1600), 'v6_canvas'), 0.78, 1.25, 5.4, 2.6)
    for i, (ic, h1, b1) in enumerate([('MessageSquare', 'Chat Trigger', 'the doorbell'), ('Brain', 'Claude', 'the brain'), ('NotebookPen', 'Simple Memory', 'the notepad'), ('Wrench', '3 Odoo tools', 'the hands')]):
        y = 1.25 + i * 0.68
        icon(s, ic, 6.45, y + 0.05, 0.48, bg=G)
        text(s, 7.05, y, 2.2, 0.3, h1, size=13, bold=True, color=G)
        text(s, 7.05, y + 0.3, 2.2, 0.3, b1, size=11, color=MUTED)
    box(s, 0.78, 4.15, 8.44, 0.95, fill=TINT)
    icon(s, 'Eye', 1.0, 4.35, 0.55, bg=T)
    text(s, 1.75, 4.15, 7.3, 0.95, [[('Read-only: ', {'bold': True, 'color': G}), 'Stocky can look, not touch. Safe to experiment with.']], size=14, anchor='m')

    s = slide(p, 'TITLE_ONLY', 'A brain without tools is just a chatbot', notes='The first test, with no tools: Stocky cannot see the inventory.')
    tag(s, V)
    for i, (ic, h1, q, a, dark) in enumerate([('MessageSquare', 'Chatbot: brain only', '"How many Pallet Jack Wheels do we have?"', '"I don\'t have access to your inventory data."', False),
                                             ('Bot', 'Agent: brain + tools', '"How many Pallet Jack Wheels do we have?"', '"18 sets of BL-1005, below the reorder point of 25."', True)]):
        x = 0.78 + i * 4.32
        box(s, x, 1.3, 4.12, 2.6, fill=(G if dark else CARD), shadow=True)
        icon(s, ic, x + 0.25, 1.5, 0.55, bg=(M if dark else 'B8C4C0'), color=('g' if dark else 'w'))
        text(s, x + 0.95, 1.5, 3.0, 0.55, h1, size=16, bold=True, color=('FFFFFF' if dark else G), anchor='m')
        text(s, x + 0.25, 2.25, 3.7, 0.6, q, size=12, color=(LM if dark else MUTED))
        text(s, x + 0.25, 2.9, 3.7, 0.9, a, size=13, bold=True, color=('FFFFFF' if dark else RED))
    box(s, 0.78, 4.15, 8.44, 0.95, fill=TINT)
    text(s, 1.0, 4.15, 8.0, 0.95, [[('Agent = ', {'bold': True, 'color': G}), ('brain + tools + instructions', {'bold': True, 'color': T})]], size=18, anchor='m', align='c')

    s = slide(p, 'TITLE_ONLY', "Simple Memory = the intern's notepad", notes='Context Window Length 10: Stocky remembers the last 10 messages of this conversation.')
    tag(s, V)
    box(s, 0.78, 1.3, 4.0, 3.8, fill='FFF4CC', shadow=True)
    icon(s, 'NotebookPen', 1.0, 1.5, 0.6, bg='E0A100')
    text(s, 1.75, 1.5, 2.9, 0.6, 'Context Window Length = 10', size=14, bold=True, color=G, anchor='m')
    text(s, 1.0, 2.35, 3.6, 2.6, ['"Which supplier provides BL-1005?"', '→ Global Lift Parts, 21 days', '"And what about the hydraulic oil?"', '→ Gulf Lubricants, 14 days'], size=12, space=6)
    for i, (ic, h1, b1, ok) in enumerate([('CircleCheck', 'Remembers', 'the last 10 messages of THIS conversation', True), ('CircleCheck', 'Makes follow-ups work', '"And what about…?" makes sense', True), ('CircleX', 'Does NOT remember forever', 'A new chat starts with a blank page', False)]):
        card(s, 5.05, 1.3 + i * 1.28, 4.17, 1.12, h1, b1, ic=ic, icon_bg=('1E9E50' if ok else RED), head_size=14, body_size=11)

    s = slide(p, 'TITLE_ONLY', 'Three drawers, three tools', notes='Each tool opens one drawer in Odoo and reads only the fields it needs.')
    tag(s, V)
    for i, (nm, model, fl) in enumerate([('get_products_and_stock', 'product.product', 'default_code · name · qty_available · standard_price'),
                                       ('get_reorder_rules', 'stock.warehouse.orderpoint', 'product_id · product_min_qty · product_max_qty'),
                                       ('get_supplier_info', 'product.supplierinfo', 'partner_id · product_tmpl_id · price · min_qty · delay')]):
        y = 1.3 + i * 1.12
        box(s, 0.78, y, 8.44, 0.98, fill=(G if i == 0 else CARD), shadow=True)
        numdot(s, i + 1, 0.98, y + 0.27, fill=(M if i == 0 else TINT))
        text(s, 1.6, y + 0.1, 4.0, 0.4, nm, size=14, bold=True, color=('FFFFFF' if i == 0 else G), font=MONO)
        text(s, 5.6, y + 0.1, 3.5, 0.4, model, size=11, color=(LM if i == 0 else T), align='r', font=MONO)
        text(s, 1.6, y + 0.52, 7.5, 0.4, fl, size=11, color=('FFFFFF' if i == 0 else MUTED))
    text(s, 0.78, 4.7, 8.44, 0.4, [[('Watch out: ', {'bold': True, 'color': RED}), 'in Odoo, delay = the lead time in days, not "late".']], size=13)

    s = slide(p, 'TITLE_ONLY', 'Setting up an Odoo tool', notes='Credential, Custom Resource, Get Many, Return All, and only the fields you need.')
    tag(s, V)
    pic(s, crop(os.path.join(C6, 's2_tool1_ndv.png'), (1480, 180, 2380, 1480), 'v6_tool'), 0.78, 1.2, 3.4, 3.9)
    for i, (k, v) in enumerate([('Credential', 'Odoo – BrightLeaf'), ('Resource', 'Custom Resource → product.product'), ('Operation', 'Get Many · Return All ON'),
                                ('Fields to Include', 'only what the job needs'), ('Tool Description', 'the label on the drawer, in plain English')]):
        y = 1.3 + i * 0.75
        numdot(s, i + 1, 4.55, y + 0.08, d=0.4, size=12)
        text(s, 5.1, y, 4.1, 0.3, k, size=13, bold=True, color=G)
        text(s, 5.1, y + 0.3, 4.1, 0.35, v, size=11, color=MUTED)

    s = slide(p, 'TITLE_ONLY', 'Give the intern the page, not the binder', notes='Empty Fields to Include means dozens of fields per product: more tokens, more cost, more confusion.')
    tag(s, V)
    box(s, 0.78, 1.3, 4.0, 2.6, fill=CARD, shadow=True)
    icon(s, 'BookOpen', 1.0, 1.5, 0.6, bg=RED)
    text(s, 1.75, 1.5, 2.9, 0.6, 'The whole binder', size=15, bold=True, color=RED, anchor='m')
    text(s, 1.0, 2.3, 3.6, 1.5, ['Fields to Include left empty', 'Dozens of fields per product'], size=12, bullets=True, space=4)
    box(s, 5.22, 1.3, 4.0, 2.6, fill=G, shadow=True)
    icon(s, 'FileText', 5.44, 1.5, 0.6, bg=M, color='g')
    text(s, 6.19, 1.5, 2.9, 0.6, 'The page they need', size=15, bold=True, color='FFFFFF', anchor='m')
    text(s, 5.44, 2.3, 3.6, 1.5, ['default_code (the SKU)', 'name · qty_available · standard_price'], size=12, color='FFFFFF', bullets=True, space=4)
    for i, t_ in enumerate(['Fewer tokens = lower cost', 'Faster answers', 'Less room for confusion']):
        pill(s, 0.78 + i * 2.88, 4.3, 2.68, 0.5, t_, fill=TINT, color=G, size=12)

    s = slide(p, 'TITLE_ONLY', 'The prompt anatomy', notes='A system prompt is a job description in five parts.')
    tag(s, V)
    pic(s, crop(os.path.join(C6, 's3_sys_full.png'), (1480, 780, 2300, 1960), 'v6_sys'), 6.2, 1.2, 3.0, 3.9)
    for i, (h1, b1) in enumerate([('Role', 'Who it is and who it works for'), ('Goal', 'What success looks like'), ('Tools', 'What it can use, and when'),
                                  ('Rules', 'Guardrails and business definitions'), ('Output format', 'How the answer should look')]):
        y = 1.3 + i * 0.75
        box(s, 0.78, y, 5.1, 0.62, fill=(G if i % 2 == 0 else CARD), shadow=True)
        text(s, 0.98, y, 1.8, 0.62, h1, size=15, bold=True, color=(M if i % 2 == 0 else G), anchor='m')
        text(s, 2.8, y, 3.0, 0.62, b1, size=11, color=('FFFFFF' if i % 2 == 0 else TX), anchor='m')

    s = slide(p, 'TITLE_ONLY', 'Rules are where your expertise lives', notes='The rules turn your business knowledge into instructions.')
    tag(s, V)
    for i, (ic, h1, b1, red) in enumerate([('ShieldCheck', 'Only answer from tool data', 'Never guess numbers, dates or orders', True), ('MessageCircleQuestion', 'Say "I don\'t know"', 'Then point to where to check in Odoo', True),
                                         ('TriangleAlert', 'Running low', 'On hand at or below the reorder point', False), ('Eye', 'Watch list', 'Above the reorder point by 15% or less', False),
                                         ('Lock', 'Read-only', "Can't create, change or delete anything", False), ('IdCard', 'Show the SKU', 'Always with the product name, e.g. BL-1005', False)]):
        card(s, 0.78 + (i % 2) * 4.32, 1.25 + (i // 2) * 1.3, 4.12, 1.18, h1, b1, ic=ic, icon_bg=(RED if red else G), head_size=14, body_size=11)

    s = slide(p, 'TITLE_ONLY', 'Output format', notes='One-line answer, a table sorted by percentage shortfall, and a source line.')
    tag(s, V)
    for i, t_ in enumerate(['Start with a one-line answer', 'Table: SKU | Product | On hand | Reorder point | Gap', 'Sort by % shortfall, the most urgent first', 'End with "Source: Odoo (live) –" + the tools used']):
        y = 1.3 + i * 0.95
        numdot(s, i + 1, 0.78, y + 0.12)
        text(s, 1.35, y, 4.2, 0.7, t_, size=13, anchor='m')
    pic(s, crop(os.path.join(C6, 's4_q1_answer.png'), (60, 560, 1180, 2100), 'v6_answer'), 5.7, 1.2, 3.5, 3.9)

    s = slide(p, 'TITLE_ONLY', '"What\'s running low?" The answer', notes='Sorted by percentage shortfall, not units. That is why the boxes are last.')
    tag(s, V)
    rows = [('BL-1004', 'Safety Gloves', 420, 600, '-30%'), ('BL-1005', 'Pallet Jack Wheels', 18, 25, '-28%'), ('BL-1007', 'Hydraulic Oil 20L', 31, 40, '-23%'), ('BL-1002', 'Shipping Box', 1180, 1500, '-21%'), ('BL-1008', 'LED Light (watch)', 34, 30, '+13%')]
    for i, (sku, nm, oh, rp, pc) in enumerate(rows):
        y = 1.3 + i * 0.66
        watch = i == 4
        col = 'E0A100' if watch else RED
        text(s, 0.78, y, 0.95, 0.5, sku, size=11, bold=True, color=G, anchor='m', font=MONO)
        text(s, 1.75, y, 1.75, 0.5, nm, size=11, anchor='m')
        frac = min(oh / rp, 1.2) / 1.2
        box(s, 3.55, y + 0.1, 3.6, 0.3, fill='EEF2F1', radius=0.05, shape=MSO_SHAPE.RECTANGLE)
        box(s, 3.55, y + 0.1, 3.6 * frac, 0.3, fill=col, radius=0.05, shape=MSO_SHAPE.RECTANGLE)
        box(s, 3.55 + 3.6 / 1.2 - 0.01, y + 0.02, 0.03, 0.46, fill=TX, shape=MSO_SHAPE.RECTANGLE)
        text(s, 7.25, y, 1.2, 0.5, f'{oh:,} / {rp:,}', size=11, anchor='m')
        text(s, 8.4, y, 0.82, 0.5, pc, size=12, bold=True, color=col, anchor='m', align='r')
    text(s, 3.55, 4.6, 5.6, 0.45, 'Bars: on hand vs reorder point (the black line). Boxes are last because they are sorted by % shortfall (-21%), not by units (-320).', size=10, color=MUTED)

    s = slide(p, 'TITLE_ONLY', 'Supplier, lead time and memory', notes='The follow-up question works because of Simple Memory.')
    tag(s, V)
    for i, (q, sup, city, days, extra) in enumerate([('"Which supplier provides BL-1005 and what\'s the lead time?"', 'Global Lift Parts', 'Shenzhen', '21 days', '$38.00 per set · minimum order 10'),
                                                     ('"And what about the hydraulic oil?"', 'Gulf Lubricants', 'Dubai', '14 days', '$54.00 per unit · memory at work')]):
        x = 0.78 + i * 4.32
        box(s, x, 1.3, 4.12, 3.0, fill=(G if i else CARD), shadow=True)
        text(s, x + 0.2, 1.45, 3.7, 0.8, q, size=12, color=(LM if i else MUTED))
        icon(s, 'Truck', x + 0.2, 2.35, 0.55, bg=(M if i else G), color=('g' if i else 'w'))
        text(s, x + 0.9, 2.3, 3.0, 0.35, sup, size=15, bold=True, color=('FFFFFF' if i else G))
        text(s, x + 0.9, 2.65, 3.0, 0.3, city, size=11, color=(LM if i else MUTED))
        text(s, x + 0.2, 3.1, 3.7, 0.6, days, size=26, bold=True, color=(M if i else T), font=HEAD)
        text(s, x + 0.2, 3.75, 3.7, 0.4, extra, size=11, color=('FFFFFF' if i else TX))
    text(s, 0.78, 4.55, 8.44, 0.5, '"And what about…?" only works because Simple Memory keeps the conversation.', size=12, color=MUTED, align='c')

    s = slide(p, 'TITLE_ONLY', 'Pause & think', notes='Compare the gap with the lead time.')
    tag(s, V)
    think(s, 'If you were Sarah, which product would you order FIRST, and why?',
          ['Wheels (BL-1005): 7 below the reorder point, 21-day lead time from Shenzhen', 'Boxes (BL-1002): 320 below the reorder point, 5-day lead time from Chicago', 'Hint: compare the gap with the lead time, not just the size of the gap.'])

    s = slide(p, 'TITLE_ONLY', 'Watch the agent think', notes='The Logs panel is the step-by-step diary; the Executions tab is the permanent logbook.')
    tag(s, V)
    for i, (ic, t_) in enumerate([('Brain', 'Think'), ('Wrench', 'Use a tool'), ('Search', 'Read the result'), ('MessageSquare', 'Answer')]):
        x = 0.78 + i * 2.15
        box(s, x, 1.3, 1.85, 1.5, fill=(G if i == 3 else CARD), shadow=True)
        icon(s, ic, x + 0.6, 1.45, 0.62, bg=(M if i == 3 else G), color=('g' if i == 3 else 'w'))
        text(s, x, 2.2, 1.85, 0.45, t_, size=13, bold=True, color=('FFFFFF' if i == 3 else G), align='c')
        if i < 3:
            icon(s, 'ArrowRight', x + 1.88, 1.85, 0.25, color='m', bg=None)
    text(s, 0.78, 2.9, 8.44, 0.35, 'Loop: think → use a tool → read can repeat several times before the answer.', size=11, color=MUTED)
    for i, (ic, h1, b1) in enumerate([('Activity', 'Logs panel', 'The step-by-step diary of one run'), ('History', 'Executions tab', 'The permanent logbook of every run')]):
        card(s, 0.78 + i * 2.6, 3.4, 2.45, 1.7, h1, b1, ic=ic, head_size=13, body_size=11)
    code(s, 6.0, 3.4, 3.22, 1.7, ['{"partner_id":', ' "Global Lift Parts",', ' "price": 38.0,', ' "delay": 21}'], size=11)

    s = slide(p, 'TITLE_ONLY', 'The confident intern', notes='Jake said "Tuesday, sir." The LED lights had a 28-day lead time.')
    tag(s, V)
    box(s, 0.78, 1.3, 4.0, 2.4, fill=CARD, shadow=True)
    icon(s, 'ThumbsUp', 1.0, 1.5, 0.6, bg=RED)
    text(s, 1.75, 1.5, 2.9, 0.6, 'Jake, the intern', size=15, bold=True, color=G, anchor='m')
    text(s, 1.0, 2.3, 3.6, 0.6, '"Tuesday, sir."', size=22, bold=True, color=RED, font=HEAD)
    text(s, 1.0, 2.95, 3.6, 0.7, 'The LED lights had a 28-day lead time from Shenzhen.', size=12, color=MUTED)
    box(s, 5.05, 1.3, 4.17, 2.4, fill=G, shadow=True)
    text(s, 5.25, 1.45, 3.8, 0.3, 'AI HALLUCINATION', size=10, bold=True, color=M)
    text(s, 5.25, 1.85, 3.8, 1.8, ['AI produces the most likely-sounding words', 'Without data, it can still sound sure'], size=13, color='FFFFFF', bullets=True, space=8)
    box(s, 0.78, 3.95, 8.44, 1.15, fill=TINT)
    icon(s, 'TriangleAlert', 1.0, 4.25, 0.55, bg=RED)
    text(s, 1.75, 3.95, 7.3, 1.15, [[('In supply chain, a confident wrong answer is worse than no answer.', {'bold': True, 'color': G})]], size=15, anchor='m')

    s = slide(p, 'TITLE_ONLY', 'Catch it, then fix it', notes='Weak prompt: invents an arrival date. Full prompt: I don\'t know, plus where to check.')
    tag(s, V)
    for i, (h1, a, b1, col) in enumerate([('Weak prompt', '"You are a helpful inventory assistant."', '"Expected to arrive in about three weeks, around the end of the month." Made up: Stocky never saw P00027.', RED),
                                         ('Full prompt', 'Role · Goal · Tools · Rules · Output format', '"I don\'t know. That information isn\'t in the Odoo data I can see." Then: check Purchase → Orders.', '1E9E50')]):
        x = 0.78 + i * 2.6
        box(s, x, 1.3, 2.45, 3.8, fill=CARD, shadow=True)
        pill(s, x + 0.2, 1.45, 2.05, 0.4, h1, fill=col, size=12)
        text(s, x + 0.2, 2.0, 2.05, 0.8, a, size=10, bold=True, color=G)
        text(s, x + 0.2, 2.8, 2.05, 2.2, b1, size=10)
    box(s, 6.08, 1.3, 3.14, 3.8, fill=G, shadow=True)
    text(s, 6.28, 1.42, 2.8, 0.3, '5 WAYS TO REDUCE HALLUCINATION', size=9, bold=True, color=M)
    for i, t_ in enumerate(['Give real data through tools', '"Only answer from tool data"', '"Say I don\'t know"', 'Ask for the source', 'Test with trap questions']):
        y = 1.8 + i * 0.62
        numdot(s, i + 1, 6.28, y, d=0.36, size=11)
        text(s, 6.75, y - 0.05, 2.4, 0.46, t_, size=11, color='FFFFFF', anchor='m')

    s = slide(p, 'TITLE_ONLY', 'Recap and your next steps', notes='Three takeaways, two activities and the quiz, then Video 7.')
    tag(s, V)
    recap(s, ['Agent = brain + tools + instructions, with clear tool names, descriptions and fields.', 'Prompt anatomy: Role, Goal, Tools, Rules, Output format.', 'Trust but verify: logs, ERP checks, trap questions.'],
          [('FileText', 'Activities (about 1 hour)', 'V06_Activity_Stocky_Prompt_Builder.docx + V06_Activity_Test_Question_Bank.xlsx (target 18/20)'),
           ('HelpCircle', 'Knowledge check', '10 questions, about 10 minutes'), ('PlayCircle', 'Next: Video 7', 'Agents That Take Action: draft purchase orders with human approval')],
          [[('Common mistakes: ', {'bold': True, 'color': G}), 'empty Fields to Include, vague tool descriptions, a one-line prompt, never testing with traps.']])
    credits(p, 'Video 6')
    return p

def build_v07():
    p = new_deck()
    V = 'VIDEO 7 · AGENTS THAT TAKE ACTION'
    C7 = os.path.join(CAP, 'cap07')
    AMB = 'E0A100'
    s = slide(p, 'TITLE', 'Agents That Take Action', notes='In this lesson: Stocky prepares draft purchase orders every morning and asks a human to approve them.')
    text(s, 0.78, 2.9, 5.6, 0.5, 'Draft POs with Human Approval', size=22, color=G, bold=True)
    text(s, 0.78, 3.9, 5.6, 0.4, 'The ERP Agent Blueprint · Video 7', size=16, color=G, bold=True)
    text(s, 0.78, 4.3, 5.6, 0.4, 'Beginner · 25 minutes · n8n + Odoo + Gmail', size=13, color=MUTED)
    icon(s, 'ClipboardList', 6.85, 1.25, 2.3, bg=G)
    pill(s, 6.75, 3.75, 2.5, 0.42, 'Shall I order it?', fill=M, color=G, size=13)

    s = slide(p, 'TITLE_ONLY', '"What\'s low?" → "Shall I order it?"', notes='Video 6: Stocky reads and answers. Today: Stocky prepares the order and asks for a signature.')
    tag(s, V)
    box(s, 0.78, 1.3, 4.1, 3.8, fill=CARD, shadow=True)
    text(s, 1.0, 1.42, 3.7, 0.3, 'VIDEO 6: STOCKY READS', size=10, bold=True, color=T)
    icon(s, 'Search', 1.0, 1.85, 0.6, bg=G)
    text(s, 1.0, 2.6, 3.7, 1.2, ['Answers "What\'s running low?"', 'Sarah still clicks through Odoo to create every RFQ'], size=12, bullets=True, space=6)
    text(s, 1.0, 4.0, 3.7, 0.9, [[('≈ 25 min', {'bold': True, 'color': RED, 'size': 22})], 'every morning'], size=12, color=MUTED)
    box(s, 5.12, 1.3, 4.1, 3.8, fill=G, shadow=True)
    text(s, 5.32, 1.42, 3.7, 0.3, 'TODAY: STOCKY PREPARES THE ORDER', size=10, bold=True, color=M)
    icon(s, 'UserCheck', 5.32, 1.85, 0.6, bg=M, color='g')
    text(s, 5.32, 2.6, 3.7, 1.2, ['Drafts the RFQs at 8am', 'Sarah taps Approve or Reject'], size=12, color='FFFFFF', bullets=True, space=6)
    text(s, 5.32, 4.0, 3.7, 0.9, [[('≈ 40 sec', {'bold': True, 'color': M, 'size': 22})], '≈ 2.5 hours saved a week'], size=12, color=LM)

    s = slide(p, 'TITLE_ONLY', 'The traffic-light rule', notes='Green = read, amber = draft, red = commit. Stocky works in amber.')
    tag(s, V)
    for i, (col, ic, h1, ex, worst) in enumerate([('1E9E50', 'Search', 'GREEN = Read', 'Look at stock, prices, suppliers', 'Worst case: a wrong answer'),
                                                 (AMB, 'FileText', 'AMBER = Draft', 'Create an RFQ, nothing sent', 'Worst case: delete it in 2 clicks'),
                                                 (RED, 'Banknote', 'RED = Commit', 'Confirm a PO, email a supplier, approve a payment', 'Real money, real suppliers')]):
        y = 1.3 + i * 1.28
        box(s, 0.78, y, 8.44, 1.12, fill=CARD, shadow=True)
        box(s, 0.78, y, 0.16, 1.12, fill=col, shape=MSO_SHAPE.RECTANGLE)
        icon(s, ic, 1.15, y + 0.26, 0.6, bg=col)
        text(s, 1.95, y + 0.12, 3.2, 0.4, h1, size=16, bold=True, color=G)
        text(s, 1.95, y + 0.55, 3.4, 0.5, ex, size=11, color=MUTED)
        text(s, 5.5, y, 3.5, 1.12, worst, size=13, bold=True, color=col, anchor='m', align='r')

    s = slide(p, 'TITLE_ONLY', 'Human-in-the-loop', notes="The manager's signature before the check goes out.")
    tag(s, V)
    box(s, 0.78, 1.3, 4.6, 3.8, fill=G, shadow=True)
    icon(s, 'PencilLine', 1.0, 1.5, 0.7, bg=M, color='g')
    text(s, 1.0, 2.4, 4.2, 0.9, "= the manager's signature before the check goes out", size=18, bold=True, color='FFFFFF')
    text(s, 1.0, 3.5, 4.2, 1.4, ['The agent prepares the paperwork', 'A human signs'], size=13, color=LM, bullets=True, space=6)
    box(s, 5.65, 1.3, 3.57, 3.8, fill='FFF4CC', shadow=True)
    icon(s, 'Hand', 5.85, 1.5, 0.6, bg=AMB)
    text(s, 5.85, 2.3, 3.2, 2.6, [[('Would you let a week-one intern sign POs?', {'bold': True, 'color': G})], 'Neither should your agent.'], size=15, space=10)

    s = slide(p, 'TITLE_ONLY', 'Pause & think', notes='Pause the video and sort three of your own tasks.')
    tag(s, V)
    think(s, 'Name one GREEN, one AMBER and one RED task in your job.',
          ['Green: something you only look at', 'Amber: something you prepare but nobody sees yet', 'Red: something that spends money or reaches a supplier or customer. Which would you hand to an intern first?'])

    s = slide(p, 'TITLE_ONLY', "Today's recipe card", notes='The whole workflow: 13 nodes from the 8am doorbell to the confirmation email.')
    tag(s, V)
    pic(s, crop(os.path.join(C7, 'c13_full.png'), (640, 150, 3300, 1470), 'v7_canvas'), 0.78, 1.2, 8.44, 3.3)
    for i, (lab, col) in enumerate([('READ', '1E9E50'), ('DECIDE', MUTED), ('ASK A HUMAN', 'E07A00'), ('DRAFT', AMB)]):
        pill(s, 0.78 + i * 2.15, 4.65, 1.98, 0.36, lab, fill=col, size=11)

    s = slide(p, 'TITLE_ONLY', 'The 8am doorbell', notes='Schedule Trigger every day at 8am, and the workflow timezone set to America/New_York.')
    tag(s, V)
    card(s, 0.78, 1.3, 4.12, 1.75, 'Schedule Trigger', 'Trigger Interval: Days · Every 1 day · Hour 8am · Minute 0', ic='Clock', head_size=16, body_size=12)
    card(s, 0.78, 3.3, 4.12, 1.8, 'Settings → Timezone', 'America/New_York: Columbus is on Eastern Time', ic='Settings', head_size=16, body_size=12)
    box(s, 5.12, 1.3, 4.1, 3.8, fill=G, shadow=True)
    text(s, 5.32, 1.42, 3.7, 0.3, 'THE TIMEZONE TRAP', size=10, bold=True, color=M)
    for i, (a, b1) in enumerate([('8:00', 'Columbus (America/New_York)'), ('8:00 UTC', '= 3:00am in Columbus')]):
        y = 1.9 + i * 1.4
        text(s, 5.32, y, 3.7, 0.6, a, size=30, bold=True, color=(M if i == 0 else 'FF8A80'), font=HEAD)
        text(s, 5.32, y + 0.65, 3.7, 0.4, b1, size=12, color='FFFFFF')

    s = slide(p, 'TITLE_ONLY', 'Read stock and keep the low ones', notes='Odoo Get Many with five fields, then a Filter that keeps only the items below the reorder point.')
    tag(s, V)
    box(s, 0.78, 1.3, 4.1, 3.8, fill=CARD, shadow=True)
    text(s, 1.0, 1.42, 3.7, 0.3, 'ODOO NODE: ONLY FIVE FIELDS', size=10, bold=True, color=T)
    text(s, 1.0, 1.75, 3.7, 0.3, 'Custom Resource → product.product → Get Many → Return All', size=10, color=MUTED)
    for i, (k, v) in enumerate([('default_code', 'SKU'), ('name', 'Name'), ('qty_available', 'On hand'), ('reordering_min_qty', 'Reorder point'), ('standard_price', 'Cost')]):
        y = 2.25 + i * 0.55
        text(s, 1.0, y, 2.3, 0.45, k, size=11, bold=True, color=G, font=MONO, anchor='m')
        text(s, 3.3, y, 1.45, 0.45, v, size=11, color=MUTED, anchor='m', align='r')
    box(s, 5.12, 1.3, 4.1, 3.8, fill=G, shadow=True)
    icon(s, 'Filter', 5.32, 1.5, 0.6, bg=M, color='g')
    text(s, 6.05, 1.5, 3.0, 0.6, 'Filter: "Below Reorder Point"', size=13, bold=True, color='FFFFFF', anchor='m')
    text(s, 5.32, 2.3, 3.7, 1.0, ['On hand < reorder point', 'AND reorder point > 0'], size=13, color='FFFFFF', bullets=True, space=6)
    text(s, 5.32, 3.5, 3.7, 0.6, 'Kept 4 · Discarded 6', size=20, bold=True, color=M, font=HEAD)
    text(s, 5.32, 4.15, 3.7, 0.8, 'BL-1002 · BL-1004 · BL-1005 · BL-1007', size=12, color=LM, font=MONO)

    s = slide(p, 'TITLE_ONLY', 'The order rule', notes='Fill the shelf back up to twice the reorder point. Predictable beats clever in week one.')
    tag(s, V)
    box(s, 0.78, 1.3, 8.44, 1.0, fill=G, shadow=True)
    text(s, 0.98, 1.3, 8.04, 1.0, [[('Suggested qty = ', {'color': 'FFFFFF'}), ('Reorder point × 2 − On hand', {'color': M})]], size=22, bold=True, anchor='m', align='c', font=HEAD)
    text(s, 0.78, 2.5, 8.44, 0.4, '"Fill the shelf back up to twice the reorder point."', size=14, color=MUTED, align='c')
    box(s, 0.78, 3.1, 4.6, 2.0, fill=CARD, shadow=True)
    text(s, 1.0, 3.2, 4.2, 0.35, 'Pallet Jack Wheels (BL-1005)', size=13, bold=True, color=G)
    text(s, 1.0, 3.65, 4.2, 1.3, ['25 × 2 = 50', '50 − 18 on hand = 32'], size=16, color=TX, font=HEAD, space=4)
    text(s, 3.3, 4.1, 1.9, 0.9, '32', size=44, bold=True, color=T, font=HEAD, align='r')
    box(s, 5.65, 3.1, 3.57, 2.0, fill=TINT)
    text(s, 5.85, 3.1, 3.2, 2.0, [[('Predictable beats clever ', {'bold': True, 'color': G}), 'in week one. Let the calculator do the maths and the brain do the words.']], size=13, anchor='m')

    s = slide(p, 'TITLE_ONLY', "This morning's numbers", notes='Four low SKUs; the hydraulic oil is over the $2,000 limit.')
    tag(s, V)
    for i, (sku, nm, q, pr, tot, big) in enumerate([('BL-1002', 'Corrugated Shipping Box', '1,820', '$0.85', '$1,547.00', False), ('BL-1004', 'Industrial Safety Gloves', '780', '$2.40', '$1,872.00', False),
                                                    ('BL-1005', 'Pallet Jack Wheels', '32', '$38.00', '$1,216.00', False), ('BL-1007', 'Hydraulic Oil 20L', '49', '$54.00', '$2,646.00', True)]):
        x = 0.78 + (i % 2) * 4.32; y = 1.3 + (i // 2) * 1.8
        box(s, x, y, 4.12, 1.6, fill=('FFE7CC' if big else CARD), line=('E07A00' if big else None), shadow=True)
        text(s, x + 0.2, y + 0.12, 2.5, 0.3, sku, size=11, bold=True, color=T, font=MONO)
        text(s, x + 0.2, y + 0.42, 3.7, 0.35, nm, size=13, bold=True, color=G)
        text(s, x + 0.2, y + 0.85, 2.2, 0.6, f'{q} × {pr}', size=13, color=MUTED, anchor='m')
        text(s, x + 2.0, y + 0.85, 1.95, 0.6, tot, size=19, bold=True, color=('C25E00' if big else G), align='r', anchor='m', font=HEAD)
        if big:
            pill(s, x + 2.55, y + 0.12, 1.4, 0.3, 'over $2,000', fill='E07A00', size=10)
    text(s, 0.78, 4.85, 8.44, 0.3, 'Suggested total $7,281. Sarah rejected the gloves, so 3 draft RFQs ($5,409) reached Odoo.', size=12, color=MUTED, align='c')

    s = slide(p, 'TITLE_ONLY', 'The order that was ten times too big', notes='Gloves changed from pairs to packs of 10, and the automation was never told.')
    tag(s, V)
    box(s, 0.78, 1.3, 4.6, 3.8, fill=CARD, shadow=True)
    icon(s, 'Boxes', 1.0, 1.5, 0.6, bg=RED)
    text(s, 1.75, 1.5, 3.5, 0.6, 'Gloves: pairs → packs of 10', size=14, bold=True, color=G, anchor='m')
    text(s, 1.0, 2.3, 4.2, 2.6, ['Nobody told the automation', 'It ordered 600 packs = 6,000 pairs', 'Auto-confirmed Friday 11pm, shipped Monday', '20% restocking fee to send it back'], size=12, bullets=True, space=6)
    box(s, 5.65, 1.3, 3.57, 3.8, fill=G, shadow=True)
    text(s, 5.85, 1.42, 3.2, 0.3, 'THE BILL', size=10, bold=True, color=M)
    text(s, 5.85, 1.9, 3.2, 0.8, '$14,400', size=36, bold=True, color='FF8A80', font=HEAD)
    text(s, 5.85, 2.75, 3.2, 0.4, 'instead of $1,440', size=14, color='FFFFFF')
    text(s, 5.85, 3.5, 3.2, 1.4, 'The automation did exactly what it was told.', size=13, bold=True, color=LM)

    s = slide(p, 'TITLE_ONLY', 'The three guardrails', notes='Any one of these would have caught the glove order. Stocky has all three.')
    tag(s, V)
    steps5(s, [('UserCheck', 'Human approval', 'Before anything is created in Odoo'), ('Scale', 'Maximum value', 'Over $2,000 → Mr. Harrison · over $10,000 → blocked'),
               ('TriangleAlert', 'Sanity check', 'Qty > 3 × reorder point or value > $5,000 → "CHECK THIS FIRST"')], hi=0)
    text(s, 0.78, 4.45, 8.44, 0.5, 'Guardrails beat cleverness.', size=15, bold=True, color=G, align='c')

    s = slide(p, 'TITLE_ONLY', 'Finding the supplier', notes='The vendor ID is the number at the end of the Odoo contact URL. A Google Sheets Get rows node works like a VLOOKUP.')
    tag(s, V)
    pic(s, crop(os.path.join(C7, 's4_sheet_map.png'), (110, 494, 1110, 1360), 'v7_map'), 0.78, 1.2, 3.9, 3.9)
    for i, (h1, b1) in enumerate([('Vendor ID', 'The number at the end of the Odoo contact URL, e.g. /odoo/contacts/12'), ('"Supplier Map" tab', 'SKU · Supplier · Odoo Vendor ID'),
                                  ('Get row(s) in sheet', 'Filter column SKU = {{ $json.default_code }}: a VLOOKUP as a block')]):
        y = 1.3 + i * 1.25
        numdot(s, i + 1, 5.0, y + 0.05)
        text(s, 5.55, y, 3.65, 0.35, h1, size=14, bold=True, color=G)
        text(s, 5.55, y + 0.38, 3.65, 0.8, b1, size=11, color=MUTED)

    s = slide(p, 'TITLE_ONLY', 'Stocky writes the request', notes='Facts are dragged in from earlier nodes; the system message holds the rules.')
    tag(s, V)
    box(s, 0.78, 1.3, 4.1, 3.8, fill=CARD, shadow=True)
    text(s, 1.0, 1.42, 3.7, 0.3, 'FACTS DRAGGED IN', size=10, bold=True, color=T)
    text(s, 1.0, 1.8, 3.7, 3.2, ['Product and SKU', 'On hand and reorder point', 'Suggested quantity and unit price', 'Order value', 'Supplier'], size=13, bullets=True, space=8)
    box(s, 5.12, 1.3, 4.1, 3.8, fill=G, shadow=True)
    text(s, 5.32, 1.42, 3.7, 0.3, 'RULES (SYSTEM MESSAGE)', size=10, bold=True, color=M)
    text(s, 5.32, 1.8, 3.7, 3.2, ['Max 5 sentences', 'Start with "Approval needed: …"', 'Sanity check → "CHECK THIS FIRST:"', 'Never say the order is placed'], size=13, color='FFFFFF', bullets=True, space=8)

    s = slide(p, 'TITLE_ONLY', 'Wait for a human', notes='Send message and wait for response, with Approve and Reject buttons and a one-day limit.')
    tag(s, V)
    pic(s, crop(os.path.join(C7, 's5_gmail_approval.png'), (1520, 520, 2320, 1260), 'v7_gmail'), 0.78, 1.2, 2.7, 3.9)
    for i, (h1, b1) in enumerate([('Gmail → Send message and wait for response', 'Response Type: Approval · Approve and Disapprove'), ('Limit Wait Time: 1 day', 'Silence never means yes.'),
                                  ('Over $2,000?', 'An IF node sends the email to Mr. Harrison instead of Sarah')]):
        card(s, 3.65, 1.25 + i * 1.3, 5.57, 1.15, h1, b1, head_size=13, body_size=11)
    s.notes_slide.notes_text_frame.text += ' Sarah rejected the safety gloves: 500 pairs are already arriving on Thursday.'

    s = slide(p, 'TITLE_ONLY', 'The draft RFQ in Odoo', notes='Status stays RFQ. The Confirm Order button stays with Sarah.')
    tag(s, V)
    pic(s, crop(os.path.join(C7, 'o_rfqs.png'), (0, 0, 3840, 780), 'v7_rfqs'), 0.78, 1.2, 8.44, 1.75)
    for i, (ic, h1, b1, col) in enumerate([('FileText', 'Header + line', 'Purchase Order (vendor, Source "Stocky") + product line (qty)', G),
                                           ('Lock', 'Status stays RFQ', 'Confirm Order is a human-only button', RED),
                                           ('TriangleAlert', 'Sarah rejected the gloves', '500 pairs already arriving Thursday', AMB)]):
        card(s, 0.78 + i * 2.88, 3.2, 2.68, 1.9, h1, b1, ic=ic, icon_bg=col, head_size=13, body_size=10)

    s = slide(p, 'TITLE_ONLY', 'Recap and your next steps', notes='Three takeaways, two activities and the quiz, then Video 8.')
    tag(s, V)
    recap(s, ['Green / Amber / Red: Stocky works in amber.', 'Human-in-the-loop is one block: send and wait for approval.', 'Guardrails beat cleverness.'],
          [('FileSpreadsheet', 'Activities (about 50 min)', 'V07_Activity_ReorderSimulator.xlsx + V07_Activity_ApprovalRules.docx'),
           ('HelpCircle', 'Knowledge check', '10 questions, about 10 minutes'), ('PlayCircle', 'Next: Video 8', 'Seeing Beyond the ERP: weather, currency and holiday APIs')],
          [[('Common mistakes: ', {'bold': True, 'color': G}), 'auto-confirming in week one, ignoring incoming stock (use Forecasted Quantity), an over-powered API key, vague emails.']])
    credits(p, 'Video 7')
    return p

def build_v08():
    p = new_deck()
    V = 'VIDEO 8 · SEEING BEYOND THE ERP'
    C8 = os.path.join(CAP, 'cap08')
    AMB = 'E0A100'
    s = slide(p, 'TITLE', 'Beyond the ERP', notes='In this lesson: three free outside APIs give Stocky a view of weather, currency and holidays, combined into a Supplier Risk Score.')
    text(s, 0.78, 2.9, 5.6, 0.5, 'Outside APIs for Supply Chain Risk', size=22, color=G, bold=True)
    text(s, 0.78, 3.9, 5.6, 0.4, 'The ERP Agent Blueprint · Video 8', size=16, color=G, bold=True)
    text(s, 0.78, 4.3, 5.6, 0.4, 'Beginner · 24 minutes · n8n + free APIs + Claude', size=13, color=MUTED)
    icon(s, 'Globe', 6.85, 1.25, 2.3, bg=G)
    pill(s, 6.75, 3.75, 2.5, 0.42, 'Weather · FX · Holidays', fill=M, color=G, size=12)

    s = slide(p, 'TITLE_ONLY', "The LED lights that didn't arrive", notes='Odoo said 28 days. It could not see Golden Week, the storm or the backlog.')
    tag(s, V)
    for i, (d, t, col) in enumerate([('24 Sept', 'Order placed · lead time 28 days', G), ('29–30 Sept', 'Storm closes the port for 2 days', AMB), ('1–7 Oct', 'Golden Week: factories close', RED), ('22 Oct', 'Planned arrival ("plenty of time")', T), ('2 Nov', 'Actual arrival: 11 days late', RED)]):
        y = 1.3 + i * 0.72
        numdot(s, i + 1, 0.78, y + 0.06, fill=(TINT if col in (G, T) else col), color=(G if col in (G, T) else 'FFFFFF'))
        text(s, 1.35, y, 1.6, 0.55, d, size=14, bold=True, color=col, anchor='m', font=HEAD)
        text(s, 3.0, y, 3.4, 0.55, t, size=13, anchor='m')
    box(s, 6.6, 1.3, 2.62, 3.4, fill=G, shadow=True)
    text(s, 6.8, 1.45, 2.3, 0.3, 'THE POINT', size=10, bold=True, color=M)
    text(s, 6.8, 1.85, 2.3, 2.7, 'None of it was secret. The forecast and the holiday dates were public. They just were not inside the ERP.', size=14, color='FFFFFF', bold=True)

    s = slide(p, 'TITLE_ONLY', 'Your ERP only sees inside the building', notes='Stock, orders, suppliers, prices and lead times are inside. Weather, holidays, currency and ports are outside.')
    tag(s, V)
    box(s, 0.78, 1.3, 4.1, 3.8, fill=G, shadow=True)
    text(s, 1.0, 1.42, 3.7, 0.3, 'INSIDE (THE ERP SEES IT)', size=10, bold=True, color=M)
    text(s, 1.0, 1.85, 3.7, 3.0, ['Stock', 'Orders', 'Suppliers', 'Prices', 'Lead times'], size=15, color='FFFFFF', bullets=True, space=8)
    box(s, 5.12, 1.3, 4.1, 3.8, fill=CARD, shadow=True)
    text(s, 5.32, 1.42, 3.7, 0.3, "OUTSIDE (THE ERP CAN'T SEE IT)", size=10, bold=True, color=RED)
    text(s, 5.32, 1.85, 3.7, 3.0, ['Storms and typhoons', 'Public holidays and shutdowns', 'Exchange-rate jumps', 'Port closures'], size=15, bullets=True, space=8)

    s = slide(p, 'TITLE_ONLY', 'Three free windows', notes='No sign-up, no API key, no credit card. You can test all three in your browser.')
    tag(s, V)
    for i, (ic, h1, b1) in enumerate([('CloudRain', 'Weather', 'Open-Meteo'), ('Coins', 'Currency', 'Frankfurter'), ('CalendarDays', 'Holidays', 'Nager.Date')]):
        x = 0.78 + i * 2.88
        box(s, x, 1.4, 2.68, 2.7, fill=CARD, shadow=True)
        icon(s, ic, x + 0.99, 1.6, 0.7, bg=G)
        text(s, x + 0.15, 2.45, 2.38, 0.45, h1, size=18, bold=True, color=G, align='c')
        text(s, x + 0.15, 2.9, 2.38, 0.4, b1, size=13, color=MUTED, align='c')
        pill(s, x + 0.44, 3.45, 1.8, 0.38, 'FREE · NO KEY', fill='1E9E50', size=11)
    text(s, 0.78, 4.45, 8.44, 0.5, 'An API is a waiter: you order, it brings back exactly what you asked for.', size=13, color=MUTED, align='c')

    s = slide(p, 'TITLE_ONLY', 'Reading a weather order', notes='Read the web address like a restaurant order.')
    tag(s, V)
    code(s, 0.78, 1.3, 8.44, 0.75, ['api.open-meteo.com/v1/forecast?latitude=22.54&longitude=114.06', '&daily=precipitation_sum,wind_speed_10m_max&timezone=auto&forecast_days=7'], size=12)
    for i, (k, v) in enumerate([('forecast', 'the menu'), ('latitude=22.54 & longitude=114.06', 'the map pin for Shenzhen'), ('daily=precipitation_sum, wind_speed_10m_max', 'each day: total rain + strongest wind'), ('timezone=auto', "Shenzhen's local time"), ('forecast_days=7', 'the next week')]):
        y = 2.25 + i * 0.55
        text(s, 0.78, y, 4.9, 0.45, k, size=12, bold=True, color=G, font=MONO, anchor='m')
        text(s, 5.8, y, 3.4, 0.45, '→ ' + v, size=13, anchor='m')

    s = slide(p, 'TITLE_ONLY', 'Supplier map pins', notes='Minus on a longitude just means west of London. Search "<city> coordinates".')
    tag(s, V)
    for i, (c, sup, la, lo) in enumerate([('Shenzhen', 'Shenzhen BrightTech, Global Lift Parts', '22.54', '114.06'), ('Dubai', 'Gulf Lubricants', '25.20', '55.27'), ('Monterrey', 'SafeHands Co.', '25.69', '-100.32'), ('Chicago', 'PackRight Industries', '41.88', '-87.63'), ('Columbus (HQ)', 'Apex Fasteners', '39.96', '-83.00')]):
        y = 1.3 + i * 0.72
        box(s, 0.78, y, 8.44, 0.62, fill=(TINT if i % 2 == 0 else CARD))
        icon(s, 'MapPin', 0.92, y + 0.1, 0.42, bg=RED)
        text(s, 1.5, y, 1.8, 0.62, c, size=14, bold=True, color=G, anchor='m')
        text(s, 3.35, y, 3.6, 0.62, sup, size=12, anchor='m')
        text(s, 7.0, y, 1.0, 0.62, la, size=13, font=MONO, anchor='m')
        text(s, 8.0, y, 1.15, 0.62, lo, size=13, font=MONO, anchor='m', bold=lo.startswith('-'), color=(RED if lo.startswith('-') else TX))

    s = slide(p, 'TITLE_ONLY', 'Currency: today vs 30 days ago', notes='Live run of 1 Dec 2026: 1 Nov was a Sunday, so Frankfurter returned Friday 30 Oct.')
    tag(s, V)
    pic(s, crop(os.path.join(C8, 's1_fx.png'), (0, 0, 1000, 680), 'v8_fx'), 0.78, 1.25, 3.0, 2.1)
    for i, (cur, a, b, mv, col) in enumerate([('MXN (Mexico)', '18.908', '19.6989', '≈ +4.2%', RED), ('CNY (China)', '6.6529', '6.6525', '≈ 0%', '1E9E50')]):
        y = 1.3 + i * 1.05
        box(s, 4.1, y, 5.12, 0.9, fill=CARD, shadow=True)
        text(s, 4.3, y + 0.05, 2.0, 0.4, cur, size=14, bold=True, color=G)
        text(s, 4.3, y + 0.45, 3.2, 0.4, f'30 Oct {a} → 30 Nov {b}', size=12, color=MUTED, font=MONO)
        text(s, 7.6, y, 1.5, 0.9, mv, size=20, bold=True, color=col, align='r', anchor='m', font=HEAD)
    box(s, 0.78, 3.6, 8.44, 1.5, fill=TINT)
    text(s, 1.0, 3.65, 8.0, 1.4, [[('No AED on the menu: ', {'bold': True, 'color': G}), "Frankfurter uses ECB rates, which don't include the dirham. It is pegged at about 3.67 per USD, so Dubai's currency risk is about 0."],
                                  [('US suppliers ', {'bold': True, 'color': G}), 'bill in dollars: no exchange rate needed.']], size=12, anchor='m', space=6)

    s = slide(p, 'TITLE_ONLY', 'Holidays, and the gaps', notes='Blank does not mean "no holidays". It means "no data for this country".')
    tag(s, V)
    for i, (cc, lines) in enumerate([('CN', ['Mid-Autumn 25 Sept', 'National Day 1 Oct', 'Chinese New Year 2027: 6 Feb']), ('US', ['Thanksgiving 26 Nov', 'Christmas 25 Dec']), ('MX', ['Revolution Day 16 Nov', 'Christmas 25 Dec'])]):
        x = 0.78 + i * 2.15
        box(s, x, 1.3, 1.98, 2.6, fill=CARD, shadow=True)
        text(s, x + 0.15, 1.42, 1.7, 0.45, cc, size=24, bold=True, color=G, font=HEAD)
        text(s, x + 0.15, 2.0, 1.75, 1.8, lines, size=11, bullets=True, space=4)
    box(s, 7.23, 1.3, 1.99, 2.6, fill='FFF4CC', shadow=True)
    text(s, 7.38, 1.42, 1.7, 0.45, 'AE', size=24, bold=True, color=RED, font=HEAD)
    text(s, 7.38, 2.0, 1.75, 1.8, ['Blank: not covered', 'Fix: a written UAE list in the rulebook (National Day 2–3 Dec, Eid)'], size=11, bullets=True, space=4)
    text(s, 0.78, 4.3, 8.44, 0.6, 'date.nager.at/api/v3/PublicHolidays/2026/CN', size=13, color=T, font=MONO, align='c')

    s = slide(p, 'TITLE_ONLY', 'Pause & think', notes='Keep these suppliers in mind for the activity.')
    tag(s, V)
    think(s, 'Your top 3 suppliers: which city is each one in?', ['What outside event has hurt you there before: a storm, a holiday, a strike?', 'Write it down. You will score these suppliers in the activity.'])

    s = slide(p, 'TITLE_ONLY', 'The Supplier Risk Score (out of 10)', notes='Four simple parts, three bands.')
    tag(s, V)
    x = 0.78
    for lab, pts, col in [('Weather 0–3', 3, '3B82F6'), ('Holiday 0–3', 3, AMB), ('Currency 0–2', 2, '1E9E50'), ('Lead time 0–2', 2, T)]:
        w = 8.44 * pts / 10
        box(s, x, 1.5, w - 0.04, 1.0, fill=col, radius=0.05)
        text(s, x, 1.5, w - 0.04, 1.0, lab, size=14, bold=True, color='FFFFFF', align='c', anchor='m')
        x += w
    for i, (b, rng, col) in enumerate([('LOW', '0–3', '1E9E50'), ('MEDIUM', '4–6', AMB), ('HIGH', '7–10', RED)]):
        x = 0.78 + i * 2.88
        box(s, x, 3.0, 2.68, 1.4, fill=col, shadow=True)
        text(s, x, 3.05, 2.68, 0.7, b, size=24, bold=True, color='FFFFFF', align='c', anchor='m', font=HEAD)
        text(s, x, 3.7, 2.68, 0.5, rng, size=16, color='FFFFFF', align='c', anchor='m')

    s = slide(p, 'TITLE_ONLY', 'The rules, on one page', notes='If you can\'t explain a score on a napkin, an agent can\'t either. These are the rules from the activity file.')
    tag(s, V)
    pic(s, crop(os.path.join(C8, 's2_rules.png'), (0, 300, 3160, 2030), 'v8_rules'), 0.78, 1.2, 8.44, 3.9)

    s = slide(p, 'TITLE_ONLY', 'Tools = waiters the agent can call', notes='We give Stocky the waiter\'s phone number; Stocky decides when to call.')
    tag(s, V)
    pic(s, crop(os.path.join(C8, 'cv_all.png'), (300, 700, 3600, 1500), 'v8_canvas'), 0.78, 1.2, 8.44, 2.1)
    for i, (ic, h1, b1) in enumerate([('Wrench', 'HTTP Request Tool', 'Hangs under the AI Agent, like the Odoo tools'), ('MessageCircleQuestion', 'Stocky decides when', 'from the tool Description'), ('Sparkles', 'Sparkle button', '"Defined by agent": Stocky fills latitude, date, country')]):
        card(s, 0.78 + i * 2.88, 3.5, 2.68, 1.6, h1, b1, ic=ic, head_size=13, body_size=10)

    s = slide(p, 'TITLE_ONLY', 'Writing a good tool description', notes='The agent picks tools by their descriptions.')
    tag(s, V)
    box(s, 0.78, 1.3, 3.0, 2.4, fill=CARD, shadow=True)
    icon(s, 'CircleX', 1.0, 1.5, 0.55, bg=RED)
    text(s, 1.0, 2.3, 2.6, 0.8, '"weather tool"', size=20, bold=True, color=RED, font=HEAD)
    text(s, 1.0, 3.0, 2.6, 0.6, 'Never used, or used at the wrong time', size=11, color=MUTED)
    pic(s, crop(os.path.join(C8, 's3_w_full.png'), (1520, 240, 2360, 560), 'v8_desc'), 4.05, 1.3, 5.17, 1.6)
    icon(s, 'CircleCheck', 4.05, 3.15, 0.5, bg='1E9E50')
    text(s, 4.7, 3.1, 4.5, 0.6, 'Says what it gets, what to give it, and what comes back.', size=12, bold=True, color=G, anchor='m')
    text(s, 0.78, 4.3, 8.44, 0.6, 'Say what is NOT covered too: "Do not ask for AED" · "The UAE is NOT covered".', size=13, color=MUTED, align='c')

    s = slide(p, 'TITLE_ONLY', "Stocky's rulebook (system message)", notes='Paste it from the activity file (n8n Copy-Paste sheet).')
    tag(s, V)
    for i, (h1, b1) in enumerate([("Today's date", "{{ $now }} fills in today, so \"next 30 days\" makes sense"), ('6 suppliers', 'city, map pin, currency, longest lead time'), ('Scoring rules', 'weather · holiday · currency · lead time · bands'),
                                  ('Holidays not in the API', 'UAE: Eid breaks, National Day 2–3 Dec'), ('Rules of behaviour', 'never invent a number · "not checked" if missing · table + one sentence · "guidance, not truth"')]):
        y = 1.3 + i * 0.75
        box(s, 0.78, y, 8.44, 0.62, fill=(G if i % 2 == 0 else CARD), shadow=True)
        text(s, 0.98, y, 2.6, 0.62, h1, size=14, bold=True, color=(M if i % 2 == 0 else G), anchor='m')
        text(s, 3.6, y, 5.5, 0.62, b1, size=11, color=('FFFFFF' if i % 2 == 0 else TX), anchor='m')

    s = slide(p, 'TITLE_ONLY', 'Live run (1 Dec 2026)', notes='Real answer about 20 seconds after "Good morning Stocky". Logs: weather x5, holidays x3 (CN, MX, US), currency x2.')
    tag(s, V)
    pic(s, crop(os.path.join(C8, 'r1_ans0.png'), (120, 700, 1580, 1560), 'v8_answer'), 0.78, 1.2, 4.6, 3.9)
    for i, (h1, b1, col) in enumerate([('SafeHands Co.: 4/10 MEDIUM', 'Peso moved ≈ 4.2% in 30 days + Christmas Day', AMB), ('Gulf Lubricants: 3/10 LOW', 'UAE National Day 2–3 Dec (from our own list)', '1E9E50'), ('Shenzhen suppliers: 2/10 LOW', 'Only their long lead times', '1E9E50')]):
        y = 1.25 + i * 1.0
        box(s, 5.6, y, 3.62, 0.88, fill=CARD, shadow=True)
        box(s, 5.6, y, 0.12, 0.88, fill=col, shape=MSO_SHAPE.RECTANGLE)
        text(s, 5.85, y + 0.06, 3.3, 0.35, h1, size=12, bold=True, color=G)
        text(s, 5.85, y + 0.44, 3.3, 0.4, b1, size=10, color=MUTED)
    text(s, 5.6, 4.35, 3.62, 0.7, 'Logs = receipts: weather × 5, holidays × 3, currency × 2. Nobody told it the order.', size=11, color=G, bold=True)

    s = slide(p, 'TITLE_ONLY', 'Fire drill: Golden Week + typhoon', notes='Pretend date 24 Sept 2026, assumed 110 km/h wind and 140 mm rain. Only 2 tool calls: China holidays were already in memory.')
    tag(s, V)
    pic(s, crop(os.path.join(C8, 'r2_ans0.png'), (120, 700, 1580, 1740), 'v8_drill'), 0.78, 1.2, 4.0, 3.9)
    box(s, 5.0, 1.3, 4.22, 1.1, fill=RED, shadow=True)
    text(s, 5.0, 1.3, 4.22, 1.1, 'HIGH · 8/10', size=30, bold=True, color='FFFFFF', align='c', anchor='m', font=HEAD)
    text(s, 5.0, 2.55, 4.22, 0.4, 'Weather 3 + Holiday 3 + Currency 0 + Lead time 2', size=12, bold=True, color=G, align='c')
    box(s, 5.0, 3.1, 4.22, 2.0, fill=TINT)
    text(s, 5.2, 3.15, 3.85, 1.9, 'Place any urgent LED light orders now, before 29 Sep. Ask about air freight or a backup supplier, and check whether current stock covers the gap.', size=12, anchor='m')

    s = slide(p, 'TITLE_ONLY', 'Guidance, not truth', notes='Take the umbrella. Don\'t cancel your life.')
    tag(s, V)
    for i, (ic, h1, b1, red) in enumerate([('TriangleAlert', 'HIGH = look at it today', 'Not "cancel" or "double the order"', True), ('ShieldCheck', 'No invented data', 'Gaps are reported as "not checked"', False),
                                         ('History', 'Check monthly', 'Did HIGH suppliers really deliver late? Adjust the rules', False), ('CloudRain', 'Forecasts are not warnings', 'Check the official weather service', False)]):
        card(s, 0.78 + (i % 2) * 4.32, 1.25 + (i // 2) * 1.6, 4.12, 1.45, h1, b1, ic=ic, icon_bg=(RED if red else G), head_size=14, body_size=11)
    text(s, 0.78, 4.55, 8.44, 0.5, '80% chance of rain: take the umbrella. Don\'t cancel your day.', size=13, color=MUTED, align='c')

    s = slide(p, 'TITLE_ONLY', 'Recap and your next steps', notes='Three takeaways, the activity and the quiz, then Video 9.')
    tag(s, V)
    recap(s, ['Your ERP sees inside; free APIs see outside.', 'Tools + clear descriptions = a smart agent.', 'The score is guidance, not truth.'],
          [('FileSpreadsheet', 'Activity (30-40 min)', 'V08_Activity_SupplierRiskScorecard.xlsx: score BrightLeaf and your own suppliers with today\'s data'),
           ('HelpCircle', 'Knowledge check', '10 questions, about 10 minutes'), ('PlayCircle', 'Next: Video 9', 'Memory and Reports: a decision log and the Monday report')],
          [[('Common mistakes: ', {'bold': True, 'color': G}), 'vague tool descriptions, treating blank data as "no holidays", acting on HIGH automatically.']])
    credits(p, 'Video 8')
    return p


def build_v10():
    p = new_deck()
    V = 'VIDEO 10 · GOING LIVE SAFELY'
    AMB = 'E0A100'; OK = '1E9E50'
    s = slide(p, 'TITLE', 'Going Live Safely', notes='The finale: make Stocky safe, measurable and ready for real use, then plan your own capstone agent.')
    text(s, 0.78, 2.9, 5.6, 0.5, '+ Your Capstone Project', size=22, color=G, bold=True)
    text(s, 0.78, 3.9, 5.6, 0.4, 'The ERP Agent Blueprint · Video 10 (the finale)', size=16, color=G, bold=True)
    text(s, 0.78, 4.3, 5.6, 0.4, 'Beginner · 26 minutes · Odoo + n8n + Claude', size=13, color=MUTED)
    icon(s, 'ShieldCheck', 6.85, 1.25, 2.3, bg=G)
    pill(s, 6.75, 3.75, 2.5, 0.42, 'Safe · Measured · Live', fill=M, color=G, size=12)

    s = slide(p, 'TITLE_ONLY', 'Sarah, 10 weeks later', notes='From 12 hours a week of manual work to a few minutes of review.')
    tag(s, V)
    box(s, 0.78, 1.3, 4.1, 3.8, fill=CARD, shadow=True)
    text(s, 1.0, 1.42, 3.7, 0.3, 'BEFORE', size=10, bold=True, color=RED)
    text(s, 1.0, 1.75, 3.7, 0.6, '12 hours a week', size=24, bold=True, color=RED, font=HEAD)
    text(s, 1.0, 2.5, 3.7, 2.4, ['Copying figures out of Odoo', 'Chasing suppliers by email', 'Building the Monday report by hand'], size=14, bullets=True, space=8)
    box(s, 5.12, 1.3, 4.1, 3.8, fill=G, shadow=True)
    text(s, 5.32, 1.42, 3.7, 0.3, 'NOW, WITH STOCKY', size=10, bold=True, color=M)
    text(s, 5.32, 1.75, 3.7, 3.3, ['Answers questions in plain English', 'Prepares RFQs, only after Sarah approves', 'Checks weather, currency and holidays', 'Logs every decision', 'Sends the Monday report at 7 am'], size=13, color='FFFFFF', bullets=True, space=6)

    s = slide(p, 'TITLE_ONLY', "Mr. Harrison's questions", notes='These questions separate an impressive demo from a system a business can trust.')
    tag(s, V)
    for i, (ic, q) in enumerate([('ShieldCheck', 'Is it safe?'), ('Boxes', 'What if it orders 10,000 boxes?'), ('KeyRound', 'What if a password is stolen?'), ('Coins', 'What does it cost?'), ('BellRing', 'What if it breaks at 2 am?')]):
        x = 0.78 + i * 1.7
        box(s, x, 1.5, 1.58, 2.6, fill=CARD, shadow=True)
        icon(s, ic, x + 0.52, 1.7, 0.55, bg=G)
        text(s, x + 0.1, 2.45, 1.38, 1.5, q, size=13, bold=True, color=G, align='c')
    text(s, 0.78, 4.45, 8.44, 0.5, 'This video answers every one of them.', size=14, color=MUTED, align='c')

    s = slide(p, 'TITLE_ONLY', 'Least privilege = the right key card', notes='The intern does not get the master key. Settings → Users & Companies → Users → New: Stocky Bot.')
    tag(s, V)
    text(s, 0.78, 1.25, 8.44, 0.5, 'Give the agent ONLY the access it needs to do its job. Nothing more.', size=15, bold=True, color=G)
    for i, (app, right, on) in enumerate([('Inventory', 'User', True), ('Purchase', 'User', True), ('Sales', 'blank', False), ('Accounting', 'blank', False), ('Employees', 'blank', False), ('Administration', 'blank', False)]):
        x = 0.78 + (i % 3) * 2.88; y = 1.95 + (i // 3) * 1.1
        box(s, x, y, 2.68, 0.95, fill=(TINT if on else CARD), shadow=True)
        icon(s, 'CircleCheck' if on else 'Lock', x + 0.15, y + 0.22, 0.5, bg=(OK if on else RED))
        text(s, x + 0.8, y + 0.08, 1.8, 0.4, app, size=14, bold=True, color=G)
        text(s, x + 0.8, y + 0.48, 1.8, 0.4, right, size=12, color=(OK if on else MUTED))
    text(s, 0.78, 4.35, 8.44, 0.7, 'User "Stocky Bot": every RFQ shows "Created by Stocky Bot". The rule is in the lock, not just in the prompt.', size=12, color=MUTED, align='c')

    s = slide(p, 'TITLE_ONLY', 'Two locks on the same door', notes='Purchase → Configuration → Settings → Purchase Order Approval, minimum amount 5,000.')
    tag(s, V)
    for i, (ic, h1, b1) in enumerate([('Mail', 'Lock 1: Sarah approves', 'Every order waits for Approve / Reject in her email (Video 7)'), ('ShieldCheck', 'Lock 2: Odoo above $5,000', 'Purchase Order Approval: a Purchase manager must approve inside Odoo')]):
        card(s, 0.78 + i * 4.32, 1.4, 4.12, 2.4, h1, b1, ic=ic, head_size=16, body_size=13)
    text(s, 0.78, 4.2, 8.44, 0.6, 'That answers "What if it orders 10,000 boxes?"', size=15, bold=True, color=G, align='c')

    s = slide(p, 'TITLE_ONLY', "The bot's own API key", notes='Odoo shows a new key only once. Every Stocky workflow uses the one credential, so they all switch at once.')
    tag(s, V)
    for i, (t, d) in enumerate([('Private window', 'Log in as Stocky Bot'), ('My Profile → Account Security', 'New API Key, confirm password'), ('Name it', 'Purpose + date: n8n-Stocky-2026-11'), ('n8n Credentials', 'Bot username + new key → "Odoo – Stocky Bot (LIVE)"'), ('Test the lock', '"Show me last month\'s sales invoices" → no access')]):
        y = 1.3 + i * 0.75
        numdot(s, i + 1, 0.78, y + 0.08)
        text(s, 1.4, y, 3.4, 0.6, t, size=14, bold=True, color=G, anchor='m')
        text(s, 4.9, y, 4.3, 0.6, d, size=12, anchor='m')

    s = slide(p, 'TITLE_ONLY', 'Three rules for keys', notes='A key lives in exactly one place: n8n Credentials, stored encrypted.')
    tag(s, V)
    for i, (ic, h1, b1, red) in enumerate([('Ban', 'Never share', 'Not in email, WhatsApp, Slack, a screenshot, a sheet, a prompt or a Loom', False),
                                          ('Repeat', 'Rotate every 90 days', 'Or the day someone leaves. New key first, test, then delete the old one', False),
                                          ('TriangleAlert', 'Leaked? Delete it', 'Delete it in Odoo immediately and make a new one', True)]):
        card(s, 0.78 + i * 2.88, 1.4, 2.68, 3.0, h1, b1, ic=ic, icon_bg=(RED if red else G), head_size=15, body_size=12)
    text(s, 0.78, 4.6, 8.44, 0.4, 'See a key in a chat message? Treat it as stolen.', size=13, color=MUTED, align='c')

    s = slide(p, 'TITLE_ONLY', 'Cost controls', notes='Anthropic Console → Settings → Limits (OpenAI: Settings → Limits). n8n AI Agent → Add Option → Max Iterations.')
    tag(s, V)
    box(s, 0.78, 1.3, 4.1, 3.6, fill=G, shadow=True)
    icon(s, 'Gauge', 1.0, 1.5, 0.6, bg=M, color='g')
    text(s, 1.0, 2.3, 3.7, 0.4, 'AI spend limit', size=16, bold=True, color='FFFFFF')
    text(s, 1.0, 2.75, 3.7, 0.8, '$20 / month', size=30, bold=True, color=M, font=HEAD)
    text(s, 1.0, 3.6, 3.7, 1.2, 'Email alert at $10. The worst case is $20, not a nasty surprise.', size=12, color='FFFFFF')
    box(s, 5.12, 1.3, 4.1, 3.6, fill=CARD, shadow=True)
    icon(s, 'Repeat', 5.32, 1.5, 0.6, bg=G)
    text(s, 5.32, 2.3, 3.7, 0.4, 'Max Iterations', size=16, bold=True, color=G)
    text(s, 5.32, 2.75, 3.7, 0.8, '10', size=30, bold=True, color=G, font=HEAD)
    text(s, 5.32, 3.6, 3.7, 1.2, 'Caps the tool calls in one run, so a confused agent can\'t run in circles.', size=12, color=MUTED)

    s = slide(p, 'TITLE_ONLY', 'What Stocky costs per month', notes='From the Monthly_Cost_Estimator sheet. Prices change: always check the current pricing pages.')
    tag(s, V)
    rows = [('Daily Reorder Check', '30', '$0.03', '$0.90'), ('Supplier Risk Check', '30', '$0.03', '$0.90'), ('Monday Report', '4', '$0.08', '$0.32'), ('Chat questions (Sarah + Tom)', '150', '$0.02', '$3.00'), ('Error alerts (no AI)', '5', '$0.00', '$0.00'), ('Total', '219 runs', '', '$5.12')]
    for i, r in enumerate([('Workflow', 'Runs', 'AI / run', 'AI / month')] + rows):
        y = 1.25 + i * 0.42
        hd = i == 0; tot = i == len(rows)
        box(s, 0.78, y, 5.2, 0.38, fill=(G if hd else TINT if tot else CARD if i % 2 else 'F2F7F5'), radius=0.05)
        for j, (v, x, w) in enumerate(zip(r, [0.9, 3.25, 4.05, 4.85], [2.3, 0.8, 0.8, 1.05])):
            text(s, x, y, w, 0.38, v, size=10.5, bold=(hd or tot), color=('FFFFFF' if hd else G if tot else TX), anchor='m', align=('l' if j == 0 else 'r'))
    box(s, 6.2, 1.25, 3.02, 3.0, fill=G, shadow=True)
    text(s, 6.4, 1.35, 2.6, 0.3, 'ALL IN, PER MONTH', size=10, bold=True, color=M)
    text(s, 6.4, 1.7, 2.6, 2.0, [[('AI ', {}), ('≈ $5', {'bold': True})], [('n8n starter ', {}), ('≈ $20–25', {'bold': True})], [('Sheets + Gmail ', {}), ('free', {'bold': True})]], size=13, color='FFFFFF', space=6)
    text(s, 6.4, 3.05, 2.6, 0.7, '≈ $32', size=34, bold=True, color=M, font=HEAD)
    text(s, 6.2, 4.4, 3.02, 0.6, 'Less than a team lunch.', size=13, bold=True, color=G, align='c')

    s = slide(p, 'TITLE_ONLY', 'Pause & think', notes='Count the triggers before you open the estimator.')
    tag(s, V)
    think(s, 'How many times a month would YOUR agent run?', ['Count the triggers: daily, weekly, and the questions people ask.', 'Write the number down before you open the Monthly Cost Estimator.'])

    s = slide(p, 'TITLE_ONLY', 'The weekend the bot ran wild', notes='Based on a combination of real situations.')
    tag(s, V)
    for i, (d, t, col) in enumerate([('Friday', 'Tested once with the boss\'s admin account, then switched on in the live database', G), ('Weekend', 'A supplier\'s email system sent the same price list 40 times', AMB), ('Monday', 'Hundreds of runs, several hundred dollars of AI charges, thousands of prices overwritten', RED)]):
        y = 1.3 + i * 1.0
        numdot(s, i + 1, 0.78, y + 0.1, fill=(TINT if col == G else col), color=(G if col == G else 'FFFFFF'))
        text(s, 1.35, y, 1.3, 0.65, d, size=14, bold=True, color=col, anchor='m', font=HEAD)
        text(s, 2.7, y, 3.3, 0.9, t, size=12, anchor='m')
    box(s, 6.3, 1.3, 2.92, 3.8, fill=G, shadow=True)
    text(s, 6.5, 1.42, 2.6, 0.3, 'MISSING SAFETY NETS', size=10, bold=True, color=M)
    text(s, 6.5, 1.8, 2.6, 3.2, ['Admin account', 'No spend limit', 'No test database', 'No error alert', 'No record of changes', 'No backup copy'], size=13, color='FFFFFF', bullets=True, space=6)

    s = slide(p, 'TITLE_ONLY', 'Test database first', notes='odoo.com → My Databases → gear → Duplicate → tick "For testing purposes".')
    tag(s, V)
    for i, (h1, b1, col, ic) in enumerate([('LIVE', 'Real money. Odoo – Stocky Bot (LIVE)', RED, 'Lock'), ('TEST', 'Your sandbox. Odoo – Stocky Bot (TEST)', OK, 'FlaskConical')]):
        x = 0.78 + i * 4.32
        box(s, x, 1.3, 4.12, 2.2, fill=CARD, line=col, shadow=True)
        icon(s, ic, x + 0.25, 1.5, 0.6, bg=col)
        text(s, x + 1.05, 1.5, 2.9, 0.6, h1, size=26, bold=True, color=col, font=HEAD, anchor='m')
        text(s, x + 0.25, 2.35, 3.7, 1.0, b1, size=13)
    box(s, 0.78, 3.75, 8.44, 1.3, fill=TINT)
    text(s, 1.0, 3.8, 8.0, 1.2, [[('"For testing purposes" ', {'bold': True, 'color': G}), 'switches off outgoing emails and scheduled jobs in the copy, so a test can\'t email a real supplier.'],
                                 [('Always write LIVE or TEST ', {'bold': True, 'color': G}), 'in the credential name. Not "Odoo" and "Odoo 2".']], size=12, anchor='m', space=6)

    s = slide(p, 'TITLE_ONLY', 'The smoke alarm: Error Trigger', notes='The Error Trigger only fires for automatic runs. To test it, use a scheduled test copy with a broken key.')
    tag(s, V)
    for i, w in enumerate(['Stocky – Chat', 'Daily Reorder Check', 'Supplier Risk Check', 'Monday Report']):
        box(s, 0.78, 1.3 + i * 0.85, 2.6, 0.65, fill=CARD, shadow=True)
        text(s, 0.95, 1.3 + i * 0.85, 2.3, 0.65, w, size=12, bold=True, color=G, anchor='m')
    icon(s, 'ArrowRight', 3.6, 2.45, 0.5, bg=T)
    box(s, 4.3, 1.9, 2.3, 1.6, fill=RED, shadow=True)
    icon(s, 'BellRing', 5.15, 2.05, 0.55, bg='FFFFFF', color='r')
    text(s, 4.3, 2.7, 2.3, 0.7, 'Stocky – Error Alerts', size=13, bold=True, color='FFFFFF', align='c', anchor='m')
    icon(s, 'ArrowRight', 6.8, 2.45, 0.5, bg=T)
    box(s, 7.5, 1.9, 1.72, 1.6, fill=CARD, shadow=True)
    icon(s, 'Mail', 8.08, 2.05, 0.55, bg=G)
    text(s, 7.5, 2.7, 1.72, 0.7, 'Email to Sarah', size=12, bold=True, color=G, align='c', anchor='m')
    text(s, 4.3, 3.75, 4.92, 1.3, ['Says which step failed, the error and the time', 'Links straight to the run in n8n', 'Each workflow: Settings → Error Workflow'], size=11, bullets=True, space=4)

    s = slide(p, 'TITLE_ONLY', 'Go live: activate, back up, maintain', notes='Activate the Error Alerts first, so the alarm is on before anything else starts.')
    tag(s, V)
    for i, (h1, b1) in enumerate([('1 · Backup copy', 'Duplicate → "BACKUP 2026-11-16", leave it inactive, and Download the file'), ('2 · Test on TEST', 'Edit the copy on the TEST credential and test it'), ('3 · Swap to LIVE', 'Only when it passes')]):
        x = 0.78 + i * 2.88; y = 3.0 - i * 0.7
        box(s, x, y, 2.68, 5.05 - y, fill=(G if i == 2 else CARD), shadow=True)
        text(s, x + 0.18, y + 0.15, 2.35, 0.4, h1, size=15, bold=True, color=(M if i == 2 else G))
        text(s, x + 0.18, y + 0.6, 2.35, 1.4, b1, size=12, color=('FFFFFF' if i == 2 else TX))
    text(s, 0.78, 1.3, 5.0, 0.9, 'Golden rule: never edit the live workflow directly.', size=15, bold=True, color=RED)

    s = slide(p, 'TITLE_ONLY', 'The 10-minute Friday check', notes='An agent is like a car: a quick check every week keeps it running for years.')
    tag(s, V)
    for i, t in enumerate(['Any failed runs this week?', 'Monday Report arrived and numbers match?', 'Skim the Decision Log', 'Spot-check 3 answers against Odoo', 'AI spend vs limit', 'n8n runs used vs plan', 'Rejections: should a rule change?', 'Key rotation due?']):
        x = 0.78 + (i % 2) * 4.32; y = 1.3 + (i // 2) * 0.92
        box(s, x, y, 4.12, 0.78, fill=CARD, shadow=True)
        numdot(s, i + 1, x + 0.15, y + 0.18)
        text(s, x + 0.75, y, 3.25, 0.78, t, size=13, anchor='m')

    s = slide(p, 'TITLE_ONLY', 'Measuring ROI', notes='Use your own hourly cost. $20 is BrightLeaf\'s example including salary and benefits.')
    tag(s, V)
    code(s, 0.78, 1.3, 8.44, 0.7, ['(12 − 2) hours × $20 × 48 weeks = $9,600 a year'], size=18)
    for i, (big, lab, col) in enumerate([('$9,600', 'time saved per year', OK), ('$384', 'tool cost per year', MUTED), ('≈ 25x', 'return', G), ('< 1 week', 'payback', G)]):
        x = 0.78 + i * 2.15
        box(s, x, 2.3, 1.98, 1.6, fill=CARD, shadow=True)
        text(s, x, 2.4, 1.98, 0.8, big, size=24, bold=True, color=col, align='c', anchor='m', font=HEAD)
        text(s, x, 3.2, 1.98, 0.5, lab, size=12, color=MUTED, align='c')
    text(s, 0.78, 4.25, 8.44, 0.7, 'Plus: fewer stock-outs, fewer duplicate orders and more time to negotiate better prices.', size=13, color=MUTED, align='c')

    s = slide(p, 'TITLE_ONLY', 'The one-page pitch', notes='Bosses don\'t buy AI. They buy hours back, fewer mistakes and less risk. Template: One_Page_Pitch sheet.')
    tag(s, V)
    for i, (h1, b1) in enumerate([('1 · The problem', 'Hours lost and what frustrates the team'), ('2 · What it does', 'Three clear points'), ('3 · The proof', '4 weeks of Decision Log + 1 real Monday report'), ('4 · Cost + safety nets', 'Limited rights, approvals, spend limit, error alerts'), ('5 · The ask', '"Let me run it for 3 months. I\'ll report the hours saved."')]):
        y = 1.25 + i * 0.77
        box(s, 0.78, y, 8.44, 0.66, fill=(G if i == 4 else CARD), shadow=True)
        text(s, 0.98, y, 2.9, 0.66, h1, size=14, bold=True, color=(M if i == 4 else G), anchor='m')
        text(s, 3.9, y, 5.2, 0.66, b1, size=12, color=('FFFFFF' if i == 4 else TX), anchor='m')

    s = slide(p, 'TITLE_ONLY', 'Pause & think', notes='This might be your capstone.')
    tag(s, V)
    think(s, 'What ONE task eats the most hours in your week?', ['The one you would love an agent to take.', 'Write it down. That might be your capstone.'])

    s = slide(p, 'TITLE_ONLY', 'Your capstone in 5 steps', notes='Small and painful beats big and impressive.')
    tag(s, V)
    steps5(s, [('Target', 'Pick ONE', 'A small, painful use case'), ('NotebookPen', 'Design', 'On paper, with the capstone brief'), ('FlaskConical', 'Build on TEST', 'Using Videos 5-9'), ('ListOrdered', 'Test 10 questions', '5 normal · 3 tricky · 2 refuse'), ('PlayCircle', 'Share', 'A 2-minute Loom in the Community')])

    s = slide(p, 'TITLE_ONLY', 'Capstone ideas', notes='Part B of the brief is a full example: Stocky – Late Shipment Chaser.')
    tag(s, V)
    for i, (ic, h1, b1) in enumerate([('Truck', 'Late shipment chaser', 'Finds late POs and drafts a follow-up'), ('PackageSearch', 'Slow-moving stock spotter', 'Stock that ties up cash'), ('Scale', 'Supplier quote comparer', 'Compares 3 quotes, recommends one'),
                                      ('MessageCircleQuestion', '"Where\'s my order?" helper', 'Answers the sales team'), ('Bot', 'Stocky for your products', 'Adapt what you built')]):
        x = 0.78 + (i % 3) * 2.88; y = 1.25 + (i // 3) * 1.95
        card(s, x, y, 2.68, 1.8, h1, b1, ic=ic, head_size=13, body_size=11)
    text(s, 6.54, 3.5, 2.68, 1.4, 'Do one. Share it. Improve it next month.', size=14, bold=True, color=G, anchor='m', align='c')

    s = slide(p, 'TITLE_ONLY', 'Recording your Loom demo', notes='Use your test database, and close the Credentials page before you hit record.')
    tag(s, V)
    for i, (t, d) in enumerate([('20 s', 'The problem'), ('60 s', 'The agent working'), ('20 s', 'The result'), ('20 s', 'What you\'d improve next')]):
        w = [1.6, 3.6, 1.6, 1.64][i]; x = 0.78 + sum([1.6, 3.6, 1.6][:i])
        box(s, x, 1.4, w - 0.06, 1.3, fill=(G if i == 1 else CARD), radius=0.08, shadow=True)
        text(s, x, 1.45, w - 0.06, 0.6, t, size=20, bold=True, color=(M if i == 1 else G), align='c', anchor='m', font=HEAD)
        text(s, x + 0.05, 2.05, w - 0.16, 0.6, d, size=11, color=('FFFFFF' if i == 1 else TX), align='c')
    text(s, 0.78, 3.0, 8.44, 1.2, ['Post in the Community: Write something → category Capstone', 'Title: "Capstone: Late Shipment Chaser for BrightLeaf" + Loom link + 3 lines (problem, what it does, hours saved)', 'Give helpful feedback on two other capstones'], size=13, bullets=True, space=6)
    box(s, 0.78, 4.4, 8.44, 0.65, fill='FFF4CC')
    text(s, 1.0, 4.4, 8.0, 0.65, 'Never show an API key, password or real customer name on screen.', size=13, bold=True, color='9A6B00', anchor='m')

    s = slide(p, 'TITLE_ONLY', 'Your journey: Video 1 to Video 10', notes='From "not sure about tech" to agent builder.')
    tag(s, V)
    for i, t in enumerate(['Agents', 'ERP', 'APIs', 'Databases', 'n8n + brain', 'Stocky reads', 'Stocky acts', 'Outside data', 'Memory + reports', 'Live safely']):
        x = 0.78 + (i % 5) * 1.7; y = 1.35 + (i // 5) * 1.75
        box(s, x, y, 1.58, 1.45, fill=(G if i == 9 else CARD), shadow=True)
        numdot(s, i + 1, x + 0.55, y + 0.15, d=0.48, fill=(M if i == 9 else TINT))
        text(s, x + 0.05, y + 0.75, 1.48, 0.6, t, size=12, bold=True, color=('FFFFFF' if i == 9 else G), align='c', anchor='m')
    text(s, 0.78, 4.75, 8.44, 0.4, 'No code written. A real agent built.', size=13, color=MUTED, align='c')

    s = slide(p, 'TITLE_ONLY', 'Congratulations!', notes='Sarah got ten hours a week back. What could you do with yours?')
    tag(s, V)
    recap(s, ['Least privilege, protected keys and spending limits.', 'Test first, error alerts, backups and a 10-minute Friday check.', 'Measure the hours saved; pitch in time, money and risk.'],
          [('FileSpreadsheet', 'Activity 1 (about 30 min)', 'V10_Activity_GoLive_Checklist_ROI.xlsx: readiness %, cost, ROI and your pitch'),
           ('FileText', 'Activity 2: Capstone brief', 'V10_Activity_Capstone_Brief.docx: plan, build, test and share'), ('Trophy', 'Final quiz + Capstone post', '10 questions, then post your Loom with the "Capstone" tag')],
          [[('Go build it. ', {'bold': True, 'color': G}), 'Questions? Bring them to the weekly live sessions or send a DM.']])
    credits(p, 'Video 10')
    return p


if __name__ == '__main__':
    only = sys.argv[2:]
    for v, fn in [('01', build_v01), ('02', build_v02), ('03', build_v03), ('04', build_v04), ('05', build_v05), ('06', build_v06), ('07', build_v07), ('08', build_v08), ('10', build_v10)]:
        if not only or v in only:
            fn().save(os.path.join(ROOT, f'Video_{v}', f'V{v}_Slides.pptx'))
    print('ok')
