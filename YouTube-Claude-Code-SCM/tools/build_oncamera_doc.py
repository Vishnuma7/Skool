# Builds the on-camera script (all 26 intros + outros) from scripts/free/F*.md.
# usage: py -3.13 tools/build_oncamera_doc.py   (run from YouTube-Claude-Code-SCM)
import io, re, glob, os
from docx import Document
from docx.shared import Pt, RGBColor, Cm
from docx.enum.text import WD_BREAK

ORANGE = RGBColor(0xE8, 0x62, 0x2C); INK = RGBColor(0x14, 0x14, 0x14); MUTED = RGBColor(0x6E, 0x68, 0x63)
SESSIONS = [  # (session, outfit, videos)
    (1, 'A', ['F01', 'F02', 'F03', 'F04', 'F05']),
    (2, 'B', ['F06', 'F07', 'F08', 'F09', 'F10']),
    (3, 'C', ['F11', 'F12', 'F13', 'F14', 'F15']),
    (4, 'A', ['F16', 'F17', 'F18', 'F19', 'F20']),
    (5, 'B', ['F21', 'F22', 'F23', 'F24', 'F25', 'F26']),
]

def scenes(md):
    parts = re.split(r'^#### ', md, flags=re.M)
    return [p for p in parts[1:]]

def parse(scene):
    head = scene.split('\n', 1)[0]
    quote = ' '.join(l[2:].strip() for l in scene.split('\n') if l.startswith('> '))
    dn = re.search(r'Delivery(?: note)?:\s*([^\n]*)', scene) or re.search(r'\*\*Do:\*\*\s*Record(?: from the \w+ batch)?\.\s*([^\n]+)', scene)
    cap = re.search(r'\*\*On-screen text / captions:\*\*\s*([^\n]*)', scene)
    dur = re.search(r'about (\d+) seconds', scene)
    return head, quote, (dn.group(1).strip() if dn else ''), (cap.group(1).strip() if cap else ''), (dur.group(1) if dur else ('15' if head.startswith('Scene 2 ') else '30'))

def video(code):
    md = io.open(f'scripts/free/{code}.md', encoding='utf-8').read()
    title = md.split('\n', 1)[0].replace('## ', '').split(' · ', 1)[1].strip()
    sc = scenes(md)
    intro = next(parse(s) for s in sc if re.match(r'Scene 2 ', s))
    outro = next(parse(s) for s in reversed(sc) if re.match(r'Scene \d+ · Outro', s))
    return title, intro, outro

def run(p, text, size=None, bold=False, color=None, italic=False):
    r = p.add_run(text); r.bold = bold; r.italic = italic
    if size: r.font.size = Pt(size)
    if color: r.font.color.rgb = color
    return r

doc = Document()
st = doc.styles['Normal']; st.font.name = 'Calibri'; st.font.size = Pt(12)
for s in doc.sections: s.left_margin = s.right_margin = Cm(2); s.top_margin = s.bottom_margin = Cm(1.8)

h = doc.add_heading('On-camera script: 26 intros and outros (v3)', 0)
p = doc.add_paragraph(); run(p, 'Claude Code for Supply Chain, free YouTube series (F01–F26). Read straight from this document while recording. ', color=MUTED)
run(p, 'The words come from each video\'s full script in scripts/free/. If you change a line here, tell me so I update the script too.', color=MUTED)

doc.add_heading('Before you start each session', 1)
for t in [
    'Record the intro AND the outro of a video in the same session and outfit. They belong to the same video.',
    'Before each take, say the slate out loud: "F04 intro, take 1". I use it to find and match the clips. Then pause 2 seconds and start.',
    'After the last word, hold your look at the lens for 2 seconds before moving. It gives a clean cut.',
    'Look into the lens. Eye correction fixes small glances at the screen, not reading a long way off to the side.',
    'If you stumble, just restart the sentence. No need to stop the recording. I keep the best take.',
    'Same framing, light and background for every take in a session. Check the webcam image once before you start.',
    'Intros are about 15 to 20 seconds (around 45 words), outros about 30 seconds (around 80 words). Calm pace: the narration in the videos is calm too.',
    'Each intro carries on straight from the screen hook the viewer has just watched, so it never repeats it. Some even start mid-thought ("That difference comes from...", "A spike like that..."): say them as if you are reacting to what was just on screen.',
    'Your name only appears in F01, F11 and F21 (where new viewers are most likely to join). The lower third shows it in every video anyway.',
    'Outros move from the result, to why you might want more, to Agentic SCM, the link and free trial, the live session, and then a reason to watch the next video. Odd videos mention the free Tuesday community live; even videos mention the Saturday member builds; F26 mentions both.',
    'These are speaking notes, not a teleprompter script. If a phrase feels unnatural in your mouth, say it your way, but keep the facts, the free trial, the live day and the next-video topic.',
]:
    doc.add_paragraph(t, style='List Bullet')

doc.add_heading('Sessions overview', 1)
tbl = doc.add_table(rows=1, cols=4); tbl.style = 'Light Grid Accent 2'
for c, t in zip(tbl.rows[0].cells, ['Session', 'Outfit', 'Videos', 'Takes']):
    c.text = t
for n, o, vids in SESSIONS:
    r = tbl.add_row().cells
    r[0].text = str(n); r[1].text = o; r[2].text = ', '.join(vids); r[3].text = f'{len(vids)} intros + {len(vids)} outros'
doc.add_paragraph()
p = doc.add_paragraph(); run(p, 'Outfits A, B and C are only a suggestion: change them freely. Sessions next to each other use different outfits, so the look changes every 5 videos or so in the playlist. About 25 to 35 minutes per session, including retakes.', color=MUTED)

for n, o, vids in SESSIONS:
    doc.add_page_break()
    doc.add_heading(f'Session {n} · Outfit {o}', 1)
    p = doc.add_paragraph(); run(p, 'Videos: ' + ', '.join(vids), color=MUTED)
    for code in vids:
        title, intro, outro = video(code)
        hh = doc.add_heading(level=2); run(hh, f'{code} · {title}')
        for label, (head, quote, dn, cap, dur) in [('INTRO', intro), ('OUTRO', outro)]:
            p = doc.add_paragraph(); p.paragraph_format.space_before = Pt(10)
            run(p, f'{label}', bold=True, color=ORANGE, size=13)
            run(p, f'   about {dur} seconds' if dur else '', color=MUTED, size=11)
            if dn:
                q = doc.add_paragraph(); run(q, 'How: ' + dn, italic=True, color=MUTED, size=11)
            q = doc.add_paragraph(); q.paragraph_format.line_spacing = 1.35
            run(q, quote, size=17, color=INK)
            if cap:
                q = doc.add_paragraph(); run(q, 'On screen (added in the edit): ' + cap, color=MUTED, size=10)

import sys
out = sys.argv[1] if len(sys.argv) > 1 else 'Agentic_SCM_OnCamera_Intros_Outros_v3.docx'
doc.save(out); print('saved', out)
