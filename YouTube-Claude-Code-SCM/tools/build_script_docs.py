# Rebuilds the two Word "production bibles" from the markdown sources:
#   Agentic_SCM_Free_YouTube_Scripts.docx  <- 01_FREE_YouTube_Use_Cases.md (Parts 1, 3) + scripts/free/F01–F26.md
#   Agentic_SCM_Premium_Skool_Scripts.docx <- 02_PREMIUM_Skool_Companions.md (Parts 1, 2, 5, 6) + scripts/premium/P01–P26.md, S1–S5.md
# usage (from YouTube-Claude-Code-SCM): py -3.13 tools/build_script_docs.py
import io, re, glob
from docx import Document
from docx.shared import Pt, RGBColor, Cm
from docx.oxml import OxmlElement
from docx.oxml.ns import qn

ORANGE = RGBColor(0xE8, 0x62, 0x2C); MUTED = RGBColor(0x6E, 0x68, 0x63)
read = lambda p: io.open(p, encoding='utf-8').read()

def inline(par, text, base_italic=False):
    text = re.sub(r'\[([^\]]+)\]\(([^)]+)\)', r'\1', text)  # links -> text
    for tok in re.split(r'(\*\*[^*]+\*\*|`[^`]+`)', text):
        if not tok: continue
        if tok.startswith('**') and tok.endswith('**'):
            r = par.add_run(tok[2:-2]); r.bold = True
        elif tok.startswith('`') and tok.endswith('`'):
            r = par.add_run(tok[1:-1]); r.font.name = 'Consolas'; r.font.size = Pt(10)
        else:
            r = par.add_run(tok)
        if base_italic: r.italic = True

def toc(doc):
    p = doc.add_paragraph(); r = p.add_run()
    for kind, txt in [('begin', None), (None, 'TOC \\o "1-2" \\h \\z \\u'), ('separate', None), (None, None), ('end', None)]:
        if kind:
            f = OxmlElement('w:fldChar'); f.set(qn('w:fldCharType'), kind); r._r.append(f)
        elif txt:
            t = OxmlElement('w:instrText'); t.set(qn('xml:space'), 'preserve'); t.text = txt; r._r.append(t)
    doc.add_paragraph('If the contents list is empty, right-click it in Word → Update Field.')

def md(doc, text, shift):
    """shift: markdown '##' level -> Word heading level = hashes - shift"""
    lines = text.split('\n'); i = 0
    while i < len(lines):
        l = lines[i]
        if l.startswith('```'):
            i += 1
            while i < len(lines) and not lines[i].startswith('```'):
                p = doc.add_paragraph(); r = p.add_run(lines[i]); r.font.name = 'Consolas'; r.font.size = Pt(9.5)
                p.paragraph_format.space_after = Pt(0); p.paragraph_format.left_indent = Cm(0.6)
                i += 1
            i += 1; continue
        m = re.match(r'^(#{1,6}) (.*)', l)
        if m:
            lvl = max(1, min(4, len(m.group(1)) - shift)); h = doc.add_heading(level=lvl); inline(h, m.group(2))
            i += 1; continue
        if l.startswith('|'):
            rows = []
            while i < len(lines) and lines[i].startswith('|'):
                cells = [c.strip() for c in lines[i].strip().strip('|').split('|')]
                if not all(re.fullmatch(r':?-{2,}:?', c) for c in cells if c): rows.append(cells)
                i += 1
            n = max(len(r) for r in rows); t = doc.add_table(rows=0, cols=n); t.style = 'Table Grid'
            for k, row in enumerate(rows):
                cs = t.add_row().cells
                for j in range(n):
                    par = cs[j].paragraphs[0]; inline(par, row[j] if j < len(row) else '')
                    if k == 0:
                        for r in par.runs: r.bold = True
            doc.add_paragraph(); continue
        if l.startswith('> '):
            q = []
            while i < len(lines) and lines[i].startswith('>'):
                q.append(lines[i][1:].strip()); i += 1
            p = doc.add_paragraph(); p.paragraph_format.left_indent = Cm(0.6)
            r = p.add_run('🎙 '); inline(p, ' '.join(x for x in q if x), base_italic=True); continue
        m = re.match(r'^(\s*)[-*] (.*)', l)
        if m:
            p = doc.add_paragraph(style='List Bullet 2' if len(m.group(1)) >= 2 else 'List Bullet'); inline(p, m.group(2)); i += 1; continue
        m = re.match(r'^(\s*)(\d+)\. (.*)', l)
        if m:
            p = doc.add_paragraph(style='List Paragraph'); p.paragraph_format.left_indent = Cm(0.6 + (0.6 if m.group(1) else 0))
            inline(p, m.group(2) + '. ' + m.group(3)); i += 1; continue
        if l.strip() in ('', '---'):
            i += 1; continue
        p = doc.add_paragraph(); inline(p, l); i += 1

def part(text, title_prefix):
    """markdown between '## <title_prefix>' and the next '## ' heading (title line included)"""
    a = text.index('## ' + title_prefix); b = text.find('\n## ', a + 3)
    return text[a:] if b < 0 else text[a:b]

def cover(doc, title, sub):
    for s in doc.sections: s.left_margin = s.right_margin = Cm(2.2)
    doc.styles['Normal'].font.name = 'Calibri'; doc.styles['Normal'].font.size = Pt(11)
    p = doc.add_paragraph(); r = p.add_run('AGENTIC SCM'); r.bold = True; r.font.color.rgb = ORANGE; r.font.size = Pt(14)
    p = doc.add_paragraph(); r = p.add_run(title); r.bold = True; r.font.size = Pt(28)
    p = doc.add_paragraph(); r = p.add_run(sub); r.font.size = Pt(14); r.font.color.rgb = MUTED
    doc.add_paragraph()
    p = doc.add_paragraph(); r = p.add_run('Production bible · Adithyan P B · Version 2 · December 2026 (live sessions: Tuesday community + Saturday build, 9 PM IST; all 26 videos published at once)'); r.font.color.rgb = MUTED
    doc.add_paragraph('Internal working document: verify items marked [verify] on recording day.')
    doc.add_paragraph(); doc.add_heading('Contents', 1); toc(doc)

def intro(doc, text):
    body = text.split('\n## ', 1)[0].split('\n', 1)[1]  # after the '# title' line
    doc.add_heading('How to use this document', 1); md(doc, body, 1)

# ---- free
F = read('01_FREE_YouTube_Use_Cases.md'); d = Document()
cover(d, 'Free YouTube Video Scripts', 'Claude Code for Supply Chain · 26 videos, shot by shot (F01–F26)')
intro(d, F); md(d, part(F, 'Part 1.'), 1)
d.add_heading('Part 2. Full video scripts (F01–F26)', 1)
for f in sorted(glob.glob('scripts/free/F*.md')): md(d, read(f), 0); d.add_page_break()
md(d, part(F, 'Part 3.'), 1)
d.save('Agentic_SCM_Free_YouTube_Scripts.docx'); print('free saved')

# ---- premium
P = read('02_PREMIUM_Skool_Companions.md'); d = Document()
cover(d, 'Premium Skool Lesson Scripts', 'Companion lessons P01–P26 and flagship systems S1–S5')
intro(d, P); md(d, part(P, 'Part 1.'), 1); md(d, part(P, 'Part 2.'), 1)
d.add_heading('Part 3. Companion lesson scripts (P01–P26)', 1)
for f in sorted(glob.glob('scripts/premium/P*.md')): md(d, read(f), 0); d.add_page_break()
d.add_heading('Part 4. Premium-only flagship systems (S1–S5)', 1)
for f in sorted(glob.glob('scripts/premium/S*.md')): md(d, read(f), 0); d.add_page_break()
md(d, part(P, 'Part 5.'), 1); md(d, part(P, 'Part 6.'), 1)
d.save('Agentic_SCM_Premium_Skool_Scripts.docx'); print('premium saved')
