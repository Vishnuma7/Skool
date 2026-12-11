"""Build a Google Apps Script that creates Knowledge Check quizzes (Google Forms).
Usage: python build_quiz_gs.py OUT.gs 5 6 7"""
import json, re, sys, os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TITLES = {1: 'Why Your ERP Needs an AI Agent', 2: 'ERP Demystified', 5: 'Your No-Code Toolkit: Setting Up n8n and Your AI Brain',
          6: 'Your First Agent: Stocky Reads the ERP',
          7: 'Agents That Take Action: Draft Purchase Orders with Human Approval',
          8: 'Seeing Beyond the ERP: Connecting Outside APIs for Supply Chain Risk',
          10: 'Going Live Safely + Your Capstone Project'}

def from_existing(n):
    f = 'Skool_Quiz_Forms_Lessons_1-2.gs' if n in (1, 2) else 'Skool_Quiz_Forms_Lessons_5-7.gs'
    src = open(os.path.join(ROOT, f)).read()
    data = json.loads(src[src.index('['):src.index('\n];') + 2])
    return next(q for q in data if q['lesson'] == n)

def parse_bold(n):
    md = open(os.path.join(ROOT, f'Video_{n:02d}/source/V{n:02d}_Quiz.md')).read()
    qpart, kpart = md.split('## Answer Key')
    items = []
    for m in re.finditer(r'\*\*(\d+)\. (.+?)\*\*\n((?:- [A-D]\) .+\n?)+)', qpart):
        opts = [re.sub(r'^- [A-D]\) ', '', l).strip() for l in m.group(3).strip().split('\n')]
        items.append({'q': f"{m.group(1)}. {m.group(2).strip()}", 'opts': opts})
    for m in re.finditer(r'\*\*(\d+)\. ([A-D])(?: \([^)]*\))?\.\*\* (.+)', kpart):
        it = items[int(m.group(1)) - 1]
        it['correct'] = 'ABCD'.index(m.group(2)); it['why'] = m.group(3).strip()
    assert len(items) == 10 and all('why' in i for i in items), n
    return items

quizzes = []
for n in map(int, sys.argv[2:]):
    if n in (1, 2, 5, 6):
        q = from_existing(n)
    else:
        q = {'lesson': n, 'items': parse_bold(n)}
    q['title'] = q.get('title') or TITLES[n]
    q['next'] = f'Lesson {n + 1}' if n < 10 else 'your capstone project'
    quizzes.append({'lesson': q['lesson'], 'title': q['title'], 'next': q['next'], 'items': q['items']})

tpl = open(os.path.join(ROOT, 'Skool_Quiz_Forms_Lessons_5-7.gs')).read()
fn = tpl[tpl.index('function createQuizzes'):]
ls = [str(q['lesson']) for q in quizzes]
names = (', '.join(ls[:-1]) + ' and ' + ls[-1]) if len(ls) > 1 else ls[0]
head = f"""/**
 * The ERP Agent Blueprint: builds the Lesson {names} Knowledge Check quizzes as Google Forms.
 * How to use: script.google.com > New project > paste this whole file > Save > select "createQuizzes" > Run.
 * Use a NEW project, and run it only once (each run creates new forms).
 * The form links appear in the Execution log.
 */
const QUIZZES = """
open(sys.argv[1], 'w').write(head + json.dumps(quizzes, indent=2, ensure_ascii=False) + ';\n\n' + fn)
print('ok', [(q['lesson'], len(q['items'])) for q in quizzes])
