"""Build the Skool Classroom setup guide (HTML) for Lessons 1-2. Render to PDF with skool_guide_pdf.cjs.

Usage: .venv/bin/python ERP-Agent-Blueprint/_tools/build_skool_guide.py <out.html>
"""
import html, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
E = html.escape


def quiz(path):
    md = open(path, encoding='utf-8').read()
    qpart = md.split('## Questions', 1)[1].split('## Answer Key', 1)[0]
    apart = md.split('## Answer Key', 1)[1]
    qs = []
    for block in re.split(r'\n(?=\*\*\d+\. )', qpart.strip()):
        m = re.match(r'\*\*(\d+)\. (.+?)\*\*\s*(.*)', block, re.S)
        if not m:
            continue
        opts = [o.strip()[2:] for o in m.group(3).strip().splitlines() if o.strip().startswith('- ')]
        qs.append((m.group(1), m.group(2), opts))
    ans = re.findall(r'\*\*(\d+)\. (.+?)\*\*\s*(.+)', apart)
    return qs, [(n, a.strip(), x.strip()) for n, a, x in ans]


# ------------------------------------------------------------------ building blocks
def tag(t):
    return f'<span class="tag">{E(t)}</span>'


def h(text, level='H3'):
    return f'<div class="bh">{tag(level)}<span>{E(text)}</span></div>'


def p(text):
    return f'<p>{text}</p>'


def ul(items):
    return tag('• list') + '<ul>' + ''.join(f'<li>{i}</li>' for i in items) + '</ul>'


def ol(items):
    return tag('1. list') + '<ol>' + ''.join(f'<li>{i}</li>' for i in items) + '</ol>'


def hr():
    return f'<div class="hr">{tag("— divider")}</div>'


def b(t):
    return f'<b>{E(t)}</b>'


def skool_page(n, total, lesson, title, add, body, note=None):
    if lesson.startswith('LESSON'):
        title = f"Lesson {lesson.split()[1]} · {title}"
    adds = ''.join(f'<div class="add"><span class="addk">{E(k)}</span><span>{v}</span></div>' for k, v in add)
    nt = f'<div class="note">{note}</div>' if note else ''
    return f'''
<section class="spage">
  <div class="sphead"><span class="num">{n}</span><span class="spl">PAGE {n} OF {total} · {E(lesson)}</span></div>
  <div class="field"><div class="flabel">1 · TITLE BOX <i>(required: Skool won't save without it)</i></div><div class="title-in">{E(title)}</div></div>
  <div class="field"><div class="flabel">2 · ADD TO THE PAGE</div>{adds}</div>
  <div class="field"><div class="flabel">3 · TEXT TO PASTE <i>(under the video / at the top of the page)</i></div><div class="body">{body}</div></div>
  {nt}
  <div class="save">4 · Leave <b>Published</b> on → click <b>SAVE</b></div>
</section>'''


def quiz_body(qs, ans, nxt):
    out = [p('Answer all 10 questions first, then scroll down to check your answers. Takes about 10 minutes.'), h('Questions')]
    for n, q, opts in qs:
        out.append(f'<p class="q"><b>{n}. {E(q)}</b><br>' + '<br>'.join(E(o) for o in opts) + '</p>')
    out.append(hr())
    out.append(h('Answer key (only after you\'ve tried them all!)'))
    for n, a, x in ans:
        out.append(f'<p class="q"><b>{n}. {E(a)}</b> {E(x)}</p>')
    out.append(p(f'Got 8 or more? You\'re ready for {E(nxt)}. Fewer than 8? Re-watch the sections behind the questions you missed.'))
    return ''.join(out)


# ------------------------------------------------------------------ content
def start_here():
    L = 'START HERE'
    pages = [
        ('Welcome: How This Course Works',
         [('Video (optional)', 'Your free-lesson video, if you want one here. Otherwise text only.')],
         p('Welcome to <b>The ERP Agent Blueprint</b>. Over 10 lessons (about 4 hours) you will build a working AI agent that reads your ERP, checks outside data, writes to a database and alerts you, without writing a single line of code.')
         + h('How each lesson works')
         + ol(['<b>Watch</b> the video.', '<b>Slides & Notes</b>: download the slides and read the key terms.', '<b>Activity</b>: do the hands-on exercise (20-40 minutes).', '<b>Knowledge Check</b>: 10 quick questions.', '<b>Share Your Result</b>: post what you did in the Community.'])
         + p('Tick <b>Mark as complete</b> on each page to move your progress bar.')),
        ('Meet BrightLeaf and Stocky',
         [('Nothing to attach', '—')],
         p('Every lesson uses the same company, so you can follow along step by step.')
         + ul(['<b>BrightLeaf Supplies</b>: a distributor of industrial and packaging supplies in Columbus, Ohio, with customers across the US and Canada. It runs on Odoo.',
               '<b>Sarah Mitchell</b>, Procurement & Inventory Manager: our hero. She spends about 12 hours a week on manual ERP work.',
               '<b>Tom</b>, warehouse lead, and <b>Mr. Harrison</b>, operations director, who wants the Monday stock report.',
               '<b>Stocky</b>: the AI agent we build together to give Sarah her time back.'])),
        ('Your Free Toolkit',
         [('Nothing to attach', '—')],
         p('Every tool has a free tier or free trial. Nothing to install on your computer.')
         + ul(['<b>Lesson 2</b>: Odoo (free 15-day trial), our ERP.', '<b>Lesson 4</b>: Google Sheets, our database.',
               '<b>Lesson 5</b>: n8n Cloud (free trial) and a Claude API key (a few dollars of prepaid credit, with a spending limit).',
               '<b>Lessons 7-9</b>: Gmail for alerts and approvals.'])
         + p('Don\'t create the accounts yet. Each lesson tells you exactly when.')),
        ('How to Get Help',
         [('Nothing to attach', '—')],
         p('Stuck? That\'s normal, and you can\'t break anything in your test system.')
         + ol(['Post in the <b>Community</b> tab.', 'Start the post with the lesson and step, e.g. <b>"Lesson 2, step 10"</b>.', 'Add a <b>screenshot</b> of what you see.'])
         + p('<b>Never post an API key or password</b>, not even in a screenshot.')),
    ]
    return ''.join(skool_page(i + 1, len(pages), L, t, a, bd) for i, (t, a, bd) in enumerate(pages))


def lesson1():
    L = 'LESSON 1'
    qs, ans = quiz(os.path.join(ROOT, 'Video_01', 'source', 'V01_Quiz.md'))
    out = []
    out.append(skool_page(1, 5, L, 'Watch: Why Your ERP Needs an AI Agent',
        [('Video', 'Upload <code>Final_4K/V01_Final_4K.mp4</code> with the ▶ (video) button. Captions are already in the video.')],
        p('Sarah spends 12 hours a week copying ERP numbers, chasing suppliers and building the Monday report. That\'s 576 hours a year. In this lesson you\'ll meet Stocky, the AI agent we\'ll build together, and learn exactly what makes an agent different from a chatbot or a simple automation.')
        + h('In this video, you\'ll see:')
        + ul(['Stocky\'s Monday 7:00 AM email: 10 products checked, 4 below reorder point, and a risk warning on the pallet jack wheels',
              'The Stocky workflow in n8n, and the human "Approve" click that creates draft orders in Odoo',
              'The same question given to a chatbot, an automation and an AI agent',
              'The five parts of every agent: brain, instructions, tools, memory and a human supervisor',
              'The course map and your free toolkit'])
        + h('Key takeaways')
        + ol(['A chatbot talks, an automation follows, an agent reasons and acts.', 'Every agent = brain + instructions + tools + memory + human.', 'The goal is to give Sarah back her 576 hours, not to replace her.'])))
    out.append(skool_page(2, 5, L, 'Slides & Notes',
        [('File', 'Attach <code>Video_01/V01_Slides.pdf</code> (the PDF, not the PowerPoint).')],
        p('Download the slides to review the lesson at your own pace.')
        + h('Key terms')
        + ul(['<b>Chatbot</b>: a brain that talks. No access to your systems; you do the work.',
              '<b>Automation</b>: a recipe card. Same steps, same order, every time.',
              '<b>AI Agent</b>: a smart new intern who reads, thinks, uses tools and acts toward a goal, with instructions and supervision.',
              '<b>LLM</b> (Claude, ChatGPT): the intern\'s brain.',
              '<b>Human in the loop</b>: the manager\'s signature before the check goes out.'])))
    out.append(skool_page(3, 5, L, 'Activity: Agent or Not? + Wishlist',
        [('File', 'Attach <code>Video_01/V01_Activity_Agent_or_Not.xlsx</code>.')],
        p('<b>Time:</b> 25-35 minutes · <b>No technical skills needed.</b> Works in Excel or Google Sheets.')
        + h('Step by step')
        + ol(['Download the workbook and open the <b>Agent_or_Not</b> sheet.',
              'For each of the 20 BrightLeaf tasks, choose Chatbot, Automation, AI Agent or Not worth automating in the yellow column.',
              'Write a one-line reason for each. Ask yourself: is it the same every time? Does it need judgement? Does it need company data?',
              'Check your score at the top. Only then open the <b>Answer_Key</b> sheet.',
              'Read <b>Sarah_Example</b> to see how 12 hours a week becomes 576 hours a year.',
              'On <b>My_Wishlist</b>, list your own repetitive tasks. Fill in the yellow cells only; the grey cells calculate themselves.'])
        + p('<b>You\'re done when:</b> you have a score out of 20 and at least 5 tasks in your Wishlist. Keep the file: your #1 task is a great candidate for your capstone in Lesson 10.')))
    out.append(skool_page(4, 5, L, 'Knowledge Check', [('Link', 'Select the line starting with 👉 and use the link button (🔗) to add your Lesson 1 Google Form "share" link.')],
        p('<b>Test what you\'ve learned: 10 quick questions, about 10 minutes.</b>')
        + p('👉 <b>Start the Lesson 1 Knowledge Check</b>')
        + p('As soon as you submit, click <b>View score</b> to see your result, the correct answers and a short explanation for each question. Got 8 or more? You\'re ready for Lesson 2. Fewer than 8? Re-watch the sections behind the questions you missed and try again. You can take it as many times as you like.')
        + h('Share your score')
        + p('Post your score in the <b>Community</b> tab, for example <b>"Lesson 1 quiz: 9/10"</b>. Have a doubt about any question or answer? Send me a <b>DM</b> on Skool (the chat icon at the top of the page) and I\'ll help you out.')))
    out.append(skool_page(5, 5, L, 'Share Your Result', [('Nothing to attach', '—')],
        p('Head to the <b>Community</b> tab and post:')
        + ul(['Your <b>#1 task</b> from the Automation Wishlist', 'How many <b>hours a year</b> it takes', 'Whether it\'s a job for a <b>chatbot, an automation or an AI agent</b>, and why'])
        + p('Read two other posts and reply to one. Seeing other people\'s lists is the fastest way to spot ideas for your own company.')))
    return ''.join(out)


def lesson2():
    L = 'LESSON 2'
    qs, ans = quiz(os.path.join(ROOT, 'Video_02', 'source', 'V02_Quiz.md'))
    out = []
    out.append(skool_page(1, 5, L, 'Watch: ERP Demystified, a Tour of Odoo',
        [('Video', 'Upload <code>Final_4K/V02_Final_4K.mp4</code> with the ▶ (video) button.')],
        p('Before Stocky can read an ERP, you need to understand one. In this lesson you\'ll set up your own free Odoo, learn the three words every ERP uses (module, record and field) and load BrightLeaf\'s 10 products, stock and reorder rules. It\'s your private test system, so you can\'t break anything.')
        + h('In this video, you\'ll see:')
        + ul(['What an ERP really is: the company\'s filing cabinet plus its rulebook',
              'Creating a free Odoo trial with Inventory, Purchase and Sales',
              'A tour of the modules, and the menu pattern every Odoo app shares',
              'Creating product BL-1001 by hand, then importing 9 more in seconds',
              'Starting stock, reorder rules and the paper trail of every stock move'])
        + h('Key takeaways')
        + ol(['An ERP is the central filing cabinet + rulebook.', 'Module, record, field = drawer, folder, labelled box.', 'Your agent is only as good as your data.'])
        + p('<b>Tip:</b> keep the video and your Odoo side by side and follow along step by step.')))
    out.append(skool_page(2, 5, L, 'Slides & Notes',
        [('File', 'Attach <code>Video_02/V02_Slides.pdf</code>.')],
        p('Download the slides to review the lesson at your own pace.')
        + h('Key terms')
        + ul(['<b>ERP</b>: the company\'s central filing cabinet + rulebook.',
              '<b>Module</b>: a drawer in the cabinet (Inventory, Purchase, Sales, Contacts).',
              '<b>Record</b>: one folder in a drawer (one product, one supplier, one purchase order). In Excel: a row.',
              '<b>Field</b>: a labelled box on the form (Cost, Internal Reference). In Excel: a column.',
              '<b>SKU / Internal Reference</b>: the product code, e.g. BL-1001. Never skip it.',
              '<b>Reorder rule</b>: Min and Max. When stock drops below Min, refill up to Max.'])))
    out.append(skool_page(3, 5, L, 'Activity: Build BrightLeaf in Your Odoo',
        [('File 1', 'Attach <code>Video_02/V02_Activity_Odoo_Setup_Workbook.xlsx</code>.'),
         ('File 2', 'Attach <code>Video_02/V02_Activity_BrightLeaf_Product_Import.xlsx</code>.')],
        p('<b>Time:</b> 30-40 minutes · Keep the workbook open next to Odoo while you work.')
        + h('Step by step')
        + ol(['Download both files. Open the <b>Setup Workbook</b> and go to <b>Setup_Checklist</b>.',
              'Follow the 16 steps with Odoo open beside it. Mark each one Yes, No or Stuck.',
              'Write your <b>Odoo URL</b> and <b>database name</b> at the top of the checklist. You\'ll need them in Lesson 6.',
              'Import BL-1002 to BL-1010 from the <b>Product Import</b> file: Products → ⋮ menu → Import → Upload File → Test → Import. Don\'t rename its column headers.',
              'Enter the starting stock and reorder rules from <b>Starting_Stock_Reorder</b>. Leave the 4 low products low: they\'re Stocky\'s first job.',
              'Play <b>Field_Detective</b> (11 questions), then fill in <b>Map_My_ERP</b> for your own company.'])
        + p('<b>You\'re done when:</b> Inventory → Operations → Replenishment shows BL-1005 with "To Order 32", and your checklist reads 100%.')))
    out.append(skool_page(4, 5, L, 'Knowledge Check', [('Link', 'Select the line starting with 👉 and use the link button (🔗) to add your Lesson 2 Google Form "share" link.')],
        p('<b>Test what you\'ve learned: 10 quick questions, about 10 minutes.</b>')
        + p('👉 <b>Start the Lesson 2 Knowledge Check</b>')
        + p('As soon as you submit, click <b>View score</b> to see your result, the correct answers and a short explanation for each question. Got 8 or more? You\'re ready for Lesson 3. Fewer than 8? Re-watch the sections behind the questions you missed and try again. You can take it as many times as you like.')
        + h('Share your score')
        + p('Post your score in the <b>Community</b> tab, for example <b>"Lesson 2 quiz: 9/10"</b>. Have a doubt about any question or answer? Send me a <b>DM</b> on Skool (the chat icon at the top of the page) and I\'ll help you out.')))
    out.append(skool_page(5, 5, L, 'Share Your Result', [('Nothing to attach', '—')],
        p('Head to the <b>Community</b> tab and post:')
        + ul(['A <b>screenshot of your Replenishment screen</b> showing BL-1005 → 32', 'One area marked <b>"Messy"</b> on your Map My ERP sheet, and what you\'d clean up first'])
        + p('<b>Stuck on a step?</b> Post the step number from the checklist and a screenshot. Hide your email and never share passwords.')))
    return ''.join(out)


SET = os.environ.get('SKOOL_SET', '12')


def kc(n, nxt):
    return skool_page(4, 5, f'LESSON {n}', 'Knowledge Check', [('Link', f'Select the line starting with 👉 and use the link button (🔗) to add your Lesson {n} Google Form "share" link.')],
        p('<b>Test what you\'ve learned: 10 quick questions, about 10 minutes.</b>')
        + p(f'👉 <b>Start the Lesson {n} Knowledge Check</b>')
        + p(f'As soon as you submit, click <b>View score</b> to see your result, the correct answers and a short explanation for each question. Got 8 or more? You\'re ready for {nxt}. Fewer than 8? Re-watch the sections behind the questions you missed and try again. You can take it as many times as you like.')
        + h('Share your score')
        + p(f'Post your score in the <b>Community</b> tab, for example <b>"Lesson {n} quiz: 9/10"</b>. Have a doubt about any question or answer? Send me a <b>DM</b> on Skool (the chat icon at the top of the page) and I\'ll help you out.'))


def lesson3():
    L = 'LESSON 3'
    out = [skool_page(1, 5, L, 'Watch: APIs, the Restaurant Way',
        [('Video', 'Upload <code>Final_4K/V03_Final_4K.mp4</code> with the ▶ (video) button. Captions are already in the video.')],
        p('Last month Sarah copied numbers from websites into Excel 31 times: exchange rates, the weather near suppliers and holiday calendars. That\'s over two hours of copy-and-paste. In this lesson you\'ll learn what an API is, using a waiter in a restaurant, and you\'ll make two real API calls from your own browser. No code and no sign-up.')
        + h('In this video, you\'ll see:')
        + ul(['How an API works: the customer, the waiter and the kitchen',
              'A live weather call for Shenzhen, and how to read the JSON answer like a shopping list',
              'A live currency call (USD to yuan and pesos), and the currency that never came back',
              'GET vs POST, and status codes as restaurant receipts',
              'API keys as hotel key cards, and where Odoo keeps them'])
        + h('Key takeaways')
        + ol(['An API is a waiter: request, endpoint, parameters, response.', 'JSON is a labelled shopping list; status codes are receipts.', 'GET is safe, POST needs a signature, and keys are key cards.'])),
        skool_page(2, 5, L, 'Slides & Notes',
        [('File', 'Attach <code>Video_03/V03_Slides.pdf</code> · Label: <b>Lesson 3 Slides (PDF)</b>')],
        p('Download the slides to review the lesson at your own pace.')
        + h('Key terms')
        + ul(['<b>API</b>: a waiter. You give your order; it brings back exactly what you asked for from the kitchen.',
              '<b>Endpoint</b>: one dish on the menu, e.g. <i>/forecast</i> or <i>/latest</i>.',
              '<b>Parameters</b>: the order details after the <b>?</b> in a web address, joined with <b>&amp;</b>.',
              '<b>JSON</b>: a labelled shopping list, e.g. "timezone": "Asia/Shanghai".',
              '<b>GET / POST</b>: asking (safe, changes nothing) vs submitting (creates or changes something).',
              '<b>Status code</b>: the receipt. 200 OK · 401 wrong key · 404 wrong address · 429 too many orders.',
              '<b>API key</b>: a hotel key card. It opens only certain doors and can be cancelled.'])),
        skool_page(3, 5, L, 'Activity: API Treasure Hunt',
        [('File', 'Attach <code>Video_03/V03_Activity_API_Treasure_Hunt.xlsx</code> · Label: <b>Activity: API Treasure Hunt (Excel)</b>')],
        p('<b>Time:</b> about 30 minutes · <b>No code, no sign-up:</b> just your web browser. Works in Excel or Google Sheets.')
        + h('Step by step')
        + ol(['Download the workbook and read the <b>Instructions</b> sheet.',
              '<b>Treasure_Hunt</b>: open each of the 3 web addresses in a new browser tab and answer the questions in the yellow cells. Live numbers change daily, so your answers will be different from anyone else\'s.',
              '<b>Decode_JSON</b>: read a saved weather answer from a stormy week in Shenzhen and copy the values into the table. The sheet checks your work and works out a risk level.',
              '<b>Status_Codes</b>: match each status code (the "receipt") to its meaning.',
              '<b>GET_or_POST</b>: for each BrightLeaf task, decide whether Stocky is asking (GET) or submitting (POST).',
              '<b>My_Suppliers</b>: enter 3 to 5 of <i>your</i> suppliers\' cities, coordinates and currencies. The sheet builds ready-to-click weather, currency and holiday links for each one.'])
        + p('<b>Tip:</b> in Chrome, tick <b>Pretty-print</b> at the top of the answer page to make it readable. You can\'t break anything: these APIs only answer questions.')
        + p('<b>You\'re done when:</b> your total score shows on the Instructions sheet and the links on My_Suppliers open for at least 3 of your suppliers.')),
        kc(3, 'Lesson 4'),
        skool_page(5, 5, L, 'Share Your Result', [('Nothing to attach', '—')],
        p('Head to the <b>Community</b> tab and post:')
        + ul(['Your <b>Treasure Hunt score</b> (out of 46)', 'One <b>live number</b> you got from an API today, e.g. the rain forecast near one of your suppliers or today\'s USD → MXN rate', 'Which of your own suppliers you\'d want Stocky to check first, and why'])
        + p('<b>Never post an API key</b>, not even in a screenshot.'))]
    return ''.join(out)


def lesson4():
    L = 'LESSON 4'
    out = [skool_page(1, 5, L, 'Watch: Databases Without Fear',
        [('Video', 'Upload <code>Final_4K/V04_Final_4K.mp4</code> with the ▶ (video) button. Captions are already in the video.')],
        p('One cell in BrightLeaf\'s stock sheet said "21". It cost about $1,840. The number was right; the unit was missing. Before Stocky can read your data, it has to be clean. In this lesson you\'ll learn what a database really is (you already know 90% of it from Excel), build Stocky\'s two starter tables in Google Sheets and clean up a messy export live.')
        + h('In this video, you\'ll see:')
        + ul(['Why a database is just a super-organised workbook, and why every record needs an ID',
              'The supplier who existed three times, and how one ID fixed it',
              'Building the <b>Suppliers</b> and <b>Stock_Log</b> tables in Google Sheets, with dropdowns, checkboxes and formulas',
              'The five golden rules of agent-ready data',
              'A messy stock export cleaned up in 7 fixes'])
        + h('Key takeaways')
        + ol(['A database is a super-organised workbook: tables, rows (records) and columns (fields).', 'Use IDs, not names, to connect your tables.', 'Follow the five golden rules: agents read values, not formatting.'])),
        skool_page(2, 5, L, 'Slides & Notes',
        [('File', 'Attach <code>Video_04/V04_Slides.pdf</code> · Label: <b>Lesson 4 Slides (PDF)</b>')],
        p('Download the slides to review the lesson at your own pace.')
        + h('The five golden rules')
        + ol(['One table per thing', 'One header row, in row 1', 'One fact per cell', 'A unique ID on every row', 'Consistent types and units'])
        + p('<b>Bonus:</b> no merged cells, no colours that carry meaning, no totals inside the table.')
        + h('Key terms')
        + ul(['<b>Database</b>: a super-organised workbook.', '<b>Table / Record / Field</b>: a sheet / a row / a column.',
              '<b>Unique ID</b>: like a passport number, e.g. SUP-002. Names vary; IDs don\'t.',
              '<b>Relationship</b>: an ID in one table pointing to a row in another (Stock_Log → Suppliers).',
              '<b>Data validation</b>: dropdowns and checkboxes that stop mess at the door.'])),
        skool_page(3, 5, L, 'Activity: Messy Data Makeover',
        [('File', 'Attach <code>Video_04/V04_Activity_Messy_Data_Makeover.xlsx</code> · Label: <b>Activity: Messy Data Makeover (Excel)</b>')],
        p('<b>Time:</b> 30-40 minutes · Works in Excel or Google Sheets.')
        + h('Step by step')
        + ol(['<b>Messy_Export</b>: just look, don\'t fix anything. How many problems can you spot in 2 minutes?',
              '<b>Problem_Spotter</b>: 12 problems are listed. Pick the problem type from the dropdown and write how you\'d fix it.',
              '<b>Clean_Stock_Log</b>: rebuild the messy data as a clean table: one row per product, one fact per cell. Rows 2-3 are done as examples.',
              '<b>Suppliers</b>: complete the yellow cells. Tip: SUP-006 is in the same city as SUP-004.',
              '<b>Checklist</b>: score the clean BrightLeaf table and one spreadsheet from your own job against the 13 clean-data rules.',
              '<b>My_Company</b>: design a clean, agent-ready version of a spreadsheet you use every week.'])
        + p('<b>Want to follow the video step by step?</b> In Google Sheets, go to File → Import → Upload, choose this file and pick <i>Insert new sheet(s)</i>. Then practise the 7 fixes on the Messy_Export tab.')
        + p('<b>You\'re done when:</b> Clean Stock Log shows 8/8 and Suppliers shows 6/6 on the Instructions score panel.')),
        kc(4, 'Lesson 5'),
        skool_page(5, 5, L, 'Share Your Result', [('Nothing to attach', '—')],
        p('Head to the <b>Community</b> tab and post:')
        + ul(['Which <b>golden rule</b> your most-used work spreadsheet breaks', 'A <b>before and after</b> screenshot of one table you cleaned (hide any sensitive numbers or names)', 'Your Messy Data Makeover score'])
        + p('Seeing other people\'s messy sheets is oddly satisfying, and it\'s the fastest way to spot problems in your own.'))]
    return ''.join(out)


def lesson5():
    L = 'LESSON 5'
    out = [skool_page(1, 5, L, 'Watch: Your No-Code Toolkit',
        [('Video', 'Already uploaded. Just paste the title and text below.')],
        p('Monday, 8:10 at BrightLeaf: three suppliers to chase, Mr. Harrison\'s report due at 11:00 and the pallet jack wheels almost gone. Videos 1-4 were about understanding. Now we build. In this lesson Stocky the intern gets a desk (n8n), a brain (Claude, through an API key) and a safe place for the keys, and writes its first supplier email.')
        + h('In this video, you\'ll see:')
        + ul(['n8n explained as a recipe card: triggers, nodes, connections and executions',
              'Why an API key is a hotel key card, and the three places a key must never go',
              'Getting a Claude API key, with a spending safety rail (prepaid credit, auto reload off, a monthly limit)',
              'What AI really costs: tokens, and why a supplier email costs a fraction of a cent',
              'A hello-world workflow: an AI Agent writes a polite follow-up email for PO P00027',
              'Creating the Odoo API key and the n8n Odoo credential, ready for Video 6'])
        + h('Key takeaways')
        + ol(['n8n is a recipe card: trigger, nodes, connections, executions.', 'Keys live only in n8n Credentials, with a spending safety rail.', 'AI is cheap when you brief it well.'])),
        skool_page(2, 5, L, 'Slides & Notes',
        [('File', 'Attach <code>Video_05/V05_Slides.pdf</code> · Label: <b>Lesson 5 Slides (PDF)</b>')],
        p('Download the slides to review the lesson at your own pace.')
        + h('Key terms')
        + ul(['<b>Trigger</b>: the doorbell that starts a workflow (manual, chat message, schedule or webhook).',
              '<b>Node</b>: one step, one Lego block on the recipe card.',
              '<b>Connection</b>: the "and then" arrow. A node with no connection never runs.',
              '<b>Execution</b>: one run, saved in the Executions tab (your logbook).',
              '<b>API key</b>: a hotel key card. Store it only in <b>n8n Credentials</b>, never in chats, sheets, emails or screenshots.',
              '<b>Token</b>: how AI is billed. 1,000 tokens is about 750 words.',
              '<b>System message vs user message</b>: the job description (stays the same) vs today\'s task (changes every run).'])
        + h('Your spending safety rail')
        + ol(['Prepaid credits (start with the minimum)', 'Auto reload OFF', 'A monthly spending limit plus an email alert'])),
        skool_page(3, 5, L, 'Activity: Toolkit Setup',
        [('File', 'Attach <code>Video_05/V05_Activity_Toolkit_Setup.xlsx</code> · Label: <b>Activity: Toolkit Setup (Excel)</b>')],
        p('<b>Time:</b> 25-35 minutes · Works in Excel or Google Sheets.')
        + h('Step by step')
        + ol(['Read the <b>Instructions</b> sheet. Yellow cells are for you; blue cells are formulas.',
              '<b>Setup Checklist</b>: work through every setup step from the video and set each Status (Not started / In progress / Done / Stuck). The progress bar updates itself.',
              '<b>Credentials Safety Log</b>: record each key you created (Anthropic or OpenAI, and Odoo). Write <i>where</i> it lives (the n8n credential name) and when to renew it, never the key itself.',
              '<b>Cost Estimator</b>: change the yellow cells to estimate the monthly AI cost, first for BrightLeaf, then in the <b>My Company</b> column for your own team.'])
        + p('<b>Golden rule:</b> never type or paste a real API key anywhere in this workbook.')
        + p('<b>You\'re done when:</b> you have a "V05 Hello World" workflow that writes a supplier email, two saved credentials (Anthropic and Odoo), a spending limit set, and a monthly cost estimate for your own company.')),
        kc(5, 'Lesson 6'),
        skool_page(5, 5, L, 'Share Your Result', [('Nothing to attach', '—')],
        p('Head to the <b>Community</b> tab and post:')
        + ul(['A screenshot of your <b>hello-world email</b> (the AI Agent output)', 'Your <b>monthly cost estimate</b> from the Cost Estimator, and how many hours a week you think it could save', 'Which trigger you\'d use first for your own weekly task: manual, chat, schedule or webhook'])
        + p('<b>Never post an API key</b>, not even in a screenshot. Check your image before you share it.'))]
    return ''.join(out)


def lesson6():
    L = 'LESSON 6'
    out = [skool_page(1, 5, L, 'Watch: Your First Agent',
        [('Video', 'Upload <code>Final_4K/V06_Final_4K.mp4</code> with the ▶ (video) button. Captions are already in the video.')],
        p('Every morning Sarah exports stock from Odoo, opens last week\'s Excel, runs a VLOOKUP, colours the red rows and emails Tom: about 40 minutes a day. Today she types one question, "What\'s running low?", and gets the answer in about 10 seconds. In this lesson you\'ll build Stocky v1, a read-only agent that answers stock questions from live Odoo data, and learn how to stop it from making things up.')
        + h('In this video, you\'ll see:')
        + ul(['Building Stocky v1 in n8n: Chat Trigger, AI Agent, Claude, Simple Memory and three Odoo tools',
              'Why a brain without tools is just a chatbot',
              'Setting up the Odoo tools, and why you give the intern the page, not the binder',
              'The prompt anatomy: Role, Goal, Tools, Rules, Output format',
              'Live answers: what\'s running low, supplier lead times and a follow-up question',
              'Watching the agent think in the Logs panel and the Executions tab',
              'Catching a hallucination with trap questions, and fixing it with the prompt'])
        + h('Key takeaways')
        + ol(['Agent = brain + tools + instructions, with clear tool names, descriptions and fields.', 'Prompt anatomy: Role, Goal, Tools, Rules, Output format.', 'Trust but verify: logs, ERP checks and trap questions.'])),
        skool_page(2, 5, L, 'Slides & Notes',
        [('File', 'Attach <code>Video_06/V06_Slides.pdf</code> · Label: <b>Lesson 6 Slides (PDF)</b>')],
        p('Download the slides to review the lesson at your own pace.')
        + h('Stocky\'s three tools')
        + ul(['<b>get_products_and_stock</b>: SKU, name, quantity on hand and unit cost (product.product).',
              '<b>get_reorder_rules</b>: reorder point and maximum quantity (stock.warehouse.orderpoint).',
              '<b>get_supplier_info</b>: vendor, price, minimum order quantity and lead time (product.supplierinfo). In Odoo, <b>delay</b> means the lead time in days, not "late".'])
        + h('Key terms')
        + ul(['<b>Simple Memory</b>: the intern\'s notepad. It remembers the last 10 messages of this conversation, not forever.',
              '<b>Fields to Include</b>: only the fields the job needs. Fewer fields = lower cost, faster answers, less confusion.',
              '<b>System prompt</b>: the job description: Role, Goal, Tools, Rules, Output format.',
              '<b>Running low</b>: on hand at or below the reorder point. <b>Watch list</b>: above it by 15% or less.',
              '<b>Hallucination</b>: a confident, plausible answer that isn\'t based on real data.'])),
        skool_page(3, 5, L, 'Activity: Prompt Builder & Test Bank',
        [('File 1', 'Attach <code>Video_06/V06_Activity_Stocky_Prompt_Builder.docx</code> · Label: <b>Activity 1: Stocky Prompt Builder (Word)</b>'),
         ('File 2', 'Attach <code>Video_06/V06_Activity_Test_Question_Bank.xlsx</code> · Label: <b>Activity 2: Test Question Bank (Excel)</b>')],
        p('<b>Time:</b> about 1 hour in total · Works in Word or Google Docs, and Excel or Google Sheets.')
        + h('Activity 1: Stocky Prompt Builder (25-35 min)')
        + ol(['Study Stocky\'s full v1 prompt, part by part: Role, Goal, Tools, Rules, Output format.',
              'Warm-up: for five lines of the prompt, name the part and what could go wrong without it.',
              'Answer the eight "manager questions" about your own company: your agent\'s name, goal, the ERP drawers it needs, your "running low" and watch-list rules, a never-do list and your "I don\'t know" sentence.',
              'Write your own prompt (v1), paste it into the AI Agent node (Options → System Message) and test it.'])
        + h('Activity 2: Test Question Bank (30-40 min)')
        + ol(['Check the <b>BrightLeaf Data</b> sheet matches your Odoo trial. Update it first if your numbers differ.',
              'Open your "Stocky v1 – Reads the ERP" workflow, click <b>Chat</b> and start a new session.',
              'On the <b>Test Bank</b> sheet, ask the 20 questions in order and paste each answer. Mark each one Pass, Fail or Partial.',
              'For every Fail, open the <b>Logs</b> panel and note why: a data problem, the wrong tool or the wrong reasoning.',
              'Fix the prompt and re-test only the failed questions.'])
        + p('<b>Trap questions:</b> the only correct answer is an honest "I don\'t know" or "I can\'t do that". A confident number, date or "Done!" is a Fail.')
        + p('<b>You\'re done when:</b> the Summary sheet shows 18 of 20 or better, and your own prompt passes at least 3 trap questions on the <b>My Company Tests</b> sheet.')),
        kc(6, 'Lesson 7'),
        skool_page(5, 5, L, 'Share Your Result', [('Nothing to attach', '—')],
        p('Head to the <b>Community</b> tab and post:')
        + ul(['Your <b>Test Bank score</b> (out of 20)', 'Your agent\'s <b>Role</b> line and your <b>"running low"</b> definition', 'The best <b>trap question</b> you found: one that caught Stocky out, or one it handled well'])
        + p('No company secrets and no API keys, please. Seeing how other supply chain pros define "running low" is one of the best ways to sharpen your own rules.'))]
    return ''.join(out)


def lesson7():
    L = 'LESSON 7'
    out = [skool_page(1, 5, L, 'Watch: Agents That Take Action',
        [('Video', 'Upload <code>Final_4K/V07_Final_4K.mp4</code> with the ▶ (video) button. Captions are already in the video.')],
        p('In Video 6, Stocky could tell Sarah what was running low. She still spent about 25 minutes every morning clicking through Odoo to create the purchase requests. Today Stocky prepares them for her at 8am and asks for a signature: Sarah taps <b>Approve</b> or <b>Reject</b> in an email, and only approved orders become draft RFQs in Odoo.')
        + h('In this video, you\'ll see:')
        + ul(['The traffic-light rule: green = read, amber = draft, red = commit, and why Stocky works in amber',
              'Human-in-the-loop: the manager\'s signature before the check goes out',
              'An 8am Schedule Trigger, and the timezone trap',
              'Reading stock from Odoo, keeping only the low items and calculating the order: reorder point × 2 − on hand',
              'Finding the supplier with a Google Sheets "Supplier Map" (a VLOOKUP as a block)',
              'Stocky writing the approval request, and the email that waits for Approve or Reject',
              'The story of the order that was ten times too big, and the three guardrails that stop it',
              'Draft RFQs appearing in Odoo, with Confirm Order left to a human'])
        + h('Key takeaways')
        + ol(['Green / Amber / Red: Stocky works in amber.', 'Human-in-the-loop is one block: send and wait for approval.', 'Guardrails beat cleverness.'])),
        skool_page(2, 5, L, 'Slides & Notes',
        [('File', 'Attach <code>Video_07/V07_Slides.pdf</code> · Label: <b>Lesson 7 Slides (PDF)</b>')],
        p('Download the slides to review the lesson at your own pace.')
        + h('The traffic-light rule')
        + ul(['<b>Green = Read</b>: look at stock, prices and suppliers. Worst case: a wrong answer.',
              '<b>Amber = Draft</b>: create an RFQ that nobody has seen yet. Worst case: delete it in two clicks.',
              '<b>Red = Commit</b>: confirm a PO, email a supplier, approve a payment. Real money. Stays with a human.'])
        + h('Key terms')
        + ul(['<b>Human-in-the-loop</b>: the agent prepares the work, a person approves the important action.',
              '<b>Schedule Trigger</b>: the alarm-clock doorbell. Set <b>Settings → Timezone</b> to where your warehouse is.',
              '<b>Order rule</b>: suggested quantity = reorder point × 2 − on hand ("fill the shelf back up to twice the reorder point").',
              '<b>Send message and wait for response</b>: the Gmail action that sends Approve / Reject buttons and pauses the workflow. Limit Wait Time: 1 day. Silence never means yes.',
              '<b>RFQ</b>: a Request for Quotation, a draft purchase order. Nothing is committed until someone clicks <b>Confirm Order</b>.',
              '<b>Forecasted Quantity</b>: on hand plus incoming orders. Use it so you don\'t reorder stock that is already on the way.'])
        + h('The three guardrails')
        + ol(['Human approval before anything is created in Odoo', 'A maximum order value: over $2,000 goes to Mr. Harrison, over $10,000 is blocked', 'A sanity check: more than 3 × the reorder point or over $5,000 starts the email with "CHECK THIS FIRST"'])),
        skool_page(3, 5, L, 'Activity: Reorder Simulator & Approval Rules',
        [('File 1', 'Attach <code>Video_07/V07_Activity_ReorderSimulator.xlsx</code> · Label: <b>Activity 1: Reorder Simulator (Excel)</b>'),
         ('File 2', 'Attach <code>Video_07/V07_Activity_ApprovalRules.docx</code> · Label: <b>Activity 2: Approval Rules Designer (Word)</b>')],
        p('<b>Time:</b> about 1 hour in total · Works in Excel or Google Sheets, and Word or Google Docs.')
        + h('Activity 1: Reorder Simulator (30-40 min)')
        + p('The workbook does exactly what the n8n workflow does. You play Sarah and make the final call.')
        + ol(['<b>Simulator</b>: check the Settings box (multiplier 2, Mr. Harrison\'s limit $2,000, sanity multiple 3, hard ceiling $10,000). See which SKUs need a reorder, and check one quantity with a calculator.',
              'Read the <b>Notes from Sarah\'s desk</b>, then choose Approve / Reject / Change qty for every SKU and write your reason.',
              '<b>Scenarios</b>: work through the 5 what-if questions. Scenario 4 recreates the "ten times too big" story. Does the sanity check catch it?',
              '<b>Your Company</b> (optional): type 5-10 of your own products and set your own approval limit.'])
        + h('Activity 2: Approval Rules Designer (about 25 min)')
        + ol(['Sort 6 actions an agent could take in your job into green, amber and red.',
              'Set your approval limits: who signs what, and who is the backup approver. Write a role, not just a name.',
              'Write your sanity checks: what looks "weird" enough to stop and show a human?',
              'Decide what happens when nobody answers, then complete your week-one rules checklist.'])
        + p('<b>You\'re done when:</b> every reorder row in the Simulator has your decision and reason, and you have a one-page rulebook that says what your agent may do alone, what it may draft and who must sign what. Keep it: you\'ll use it again in Videos 9 and 10.')),
        kc(7, 'Lesson 8'),
        skool_page(5, 5, L, 'Share Your Result', [('Nothing to attach', '—')],
        p('Head to the <b>Community</b> tab and post:')
        + ul(['One <b>green</b>, one <b>amber</b> and one <b>red</b> action from your own job', 'Your <b>approval limit</b>: up to what value can your agent\'s request go to you, and who signs above it?', 'Your best <b>sanity check</b> rule, the one that would have caught the "ten times too big" order in your company'])
        + p('No company secrets, real supplier prices or API keys, please. Seeing where other supply chain pros draw the red line is one of the best ways to set your own.'))]
    return ''.join(out)


def lesson8():
    L = 'LESSON 8'
    out = [skool_page(1, 5, L, 'Watch: Seeing Beyond the ERP',
        [('Video', 'Upload the Video 8 file with the ▶ (video) button. Captions are already in the video.')],
        p('In late September Sarah ordered 60 LED warehouse lights from Shenzhen. Odoo said 28 days: plenty of time. But Odoo couldn\'t see Golden Week, the storm that closed the port, or the backlog after the holiday. The lights arrived 11 days late. None of it was secret; it just wasn\'t inside the ERP. In this lesson Stocky gets three free windows onto the outside world (weather, currency and holidays) and combines them into a Supplier Risk Score out of 10.')
        + h('In this video, you\'ll see:')
        + ul(['Why your ERP only sees inside the building',
              'Testing three free, no-key APIs in your browser: Open-Meteo (weather), Frankfurter (exchange rates) and Nager.Date (public holidays)',
              'What to do when an API has a gap (the UAE isn\'t covered)',
              'The Supplier Risk Score: Weather 0–3, Holiday 0–3, Currency 0–2, Lead time 0–2, with LOW / MEDIUM / HIGH bands',
              'Adding the APIs to Stocky as HTTP Request Tools, and why the tool description matters most',
              'Stocky\'s rulebook (system message), a live run and its logs',
              'A fire drill: Golden Week plus a typhoon scores HIGH (8/10)',
              'Why the score is guidance, not truth'])
        + h('Key takeaways')
        + ol(['Your ERP sees inside; free APIs see outside.', 'Tools plus clear descriptions make a smart agent.', 'The risk score is guidance, not truth: Sarah decides.'])),
        skool_page(2, 5, L, 'Slides & Notes',
        [('File', 'Attach <code>Video_08/V08_Slides.pdf</code> · Label: <b>Lesson 8 Slides (PDF)</b>')],
        p('Download the slides to review the lesson at your own pace.')
        + h('The three free windows')
        + ul(['<b>Open-Meteo</b> (weather): 7-day rain and maximum wind for a city\'s latitude and longitude. Free for non-commercial use; check its terms for daily business use.',
              '<b>Frankfurter</b> (currency): European Central Bank reference rates, today ("latest") or any past date. No AED: the dirham is pegged to the dollar at about 3.67.',
              '<b>Nager.Date</b> (holidays): public holidays by year and country code. Some countries, like the UAE, are not covered.'])
        + h('Key terms')
        + ul(['<b>Supplier Risk Score</b>: Weather 0–3 + Holiday 0–3 + Currency 0–2 + Lead time 0–2 = out of 10. 0–3 LOW, 4–6 MEDIUM, 7–10 HIGH.',
              '<b>HTTP Request Tool</b>: a "waiter" the agent can call whenever it decides it needs to.',
              '<b>Tool description</b>: how the agent knows what a tool is for. Say what it gets, what to give it, and what is NOT covered.',
              '<b>Defined by agent</b> (the sparkle button): the agent fills in a blank itself, like the latitude or the date.',
              '<b>Blank answer</b>: means "no data for this country", not "no holidays".',
              '<b>Fire drill</b>: a pretend emergency that tests whether the agent reacts properly, like testing a smoke alarm.'])),
        skool_page(3, 5, L, 'Activity: Supplier Risk Scorecard',
        [('File', 'Attach <code>Video_08/V08_Activity_SupplierRiskScorecard.xlsx</code> · Label: <b>Activity: Supplier Risk Scorecard (Excel)</b>')],
        p('<b>Time:</b> 30-40 minutes · Works in Excel or Google Sheets.')
        + p('You\'ll do by hand exactly what Stocky does with its three tools: read today\'s weather, exchange rates and holidays, and turn them into a Supplier Risk Score.')
        + h('Step by step')
        + ol(['<b>Rules</b>: read the scoring rules (the same as in the video and in Stocky\'s system message).',
              '<b>Suppliers</b>: click each weather link and note the highest wind and the highest daily rain.',
              '<b>Live Data</b>: overwrite the example values with today\'s weather, exchange rates (today and 30 days ago) and holidays.',
              '<b>Scorecard</b>: the scores, total and band fill in automatically. Disagree? Type your own number in the Override column and say why.',
              'For every MEDIUM or HIGH supplier, write one plain-English sentence in the <b>Why</b> column, like Stocky does.',
              '<b>Fire Drill</b>: change one input at a time and watch the band change.',
              '<b>Your Company</b>: add your top 3-5 suppliers, look up their city coordinates and score them with today\'s data.'])
        + p('<b>Bonus:</b> the <b>n8n Copy-Paste</b> sheet has the exact tool URLs, descriptions and system message from the video, ready to paste into n8n.')
        + p('<b>You\'re done when:</b> every BrightLeaf supplier and at least three of your own suppliers have a score and a band, with one sentence for each MEDIUM or HIGH supplier.')),
        kc(8, 'Lesson 9'),
        skool_page(5, 5, L, 'Share Your Result', [('Nothing to attach', '—')],
        p('Head to the <b>Community</b> tab and post:')
        + ul(['Your <b>highest-scoring supplier</b> (a city is enough, no company names) and its band', 'The <b>outside event</b> that pushed the score up: weather, a holiday or a currency move', 'One thing the data <b>couldn\'t</b> see, that only you know'])
        + p('Remember: the score is guidance, not truth. It\'s great to share where your judgement and the score disagree.'))]
    return ''.join(out)


def lesson10():
    L = 'LESSON 10'
    out = [skool_page(1, 5, L, 'Watch: Going Live Safely + Your Capstone Project',
        [('Video', 'Upload your Video 10 file with the ▶ (video) button.')],
        p('Ten weeks ago Sarah spent 12 hours a week copying figures out of Odoo, chasing suppliers and building the Monday report by hand. Now Stocky does that work, and Mr. Harrison has four fair questions: <b>Is it safe? What if it orders 10,000 boxes? What if a password is stolen? What does it cost? What if it breaks at 2 am?</b> In this final lesson we get Stocky ready for the real world. Then you plan your own agent: your capstone project.')
        + h('In this video, you\'ll see:')
        + ul(['Least privilege: a "Stocky Bot" user in Odoo with only Inventory: User and Purchase: User rights',
              'Two locks on the same door: Sarah\'s email approval plus Odoo Purchase Order Approval above $5,000',
              'The bot\'s own API key, and the three rules for keys: never share, rotate every 90 days, delete if leaked',
              'Cost controls: a $20 monthly AI spend limit with an alert at $10, and Max Iterations = 10 on the AI Agent',
              'What Stocky costs: about 219 runs and about $32 a month, all in',
              'The story of the weekend the bot ran wild, and the six safety nets that were missing',
              'A test copy of the Odoo database, with LIVE and TEST credentials',
              'The smoke alarm: an Error Trigger workflow that emails Sarah when anything fails',
              'Going live: activate, back up before every edit, and the 10-minute Friday check',
              'Measuring ROI ($9,600 a year, about 25x) and a one-page pitch for your boss',
              'Your capstone in 5 steps, and how to record a 2-minute Loom demo'])
        + h('Key takeaways')
        + ol(['Least privilege, protected keys and spending limits.', 'Test first, set up error alerts, back up before edits, and check every Friday.', 'Measure the hours saved, and pitch in time, money and risk.'])),
        skool_page(2, 5, L, 'Slides & Notes',
        [('File', 'Attach <code>Video_10/V10_Slides.pdf</code> · Label: <b>Lesson 10 Slides (PDF)</b>')],
        p('Download the slides to review the lesson at your own pace.')
        + h('Key terms')
        + ul(['<b>Least privilege</b>: give the agent only the access it needs to do its job, nothing more. The rule is in the lock, not just in the prompt.',
              '<b>Stocky Bot</b>: a separate Odoo user for the agent. Anything it creates shows "Created by Stocky Bot".',
              '<b>Purchase Order Approval</b>: an Odoo setting. Orders above the minimum amount ($5,000) need a Purchase manager to approve them.',
              '<b>Key rotation</b>: make a new key, update and test n8n, then delete the old key. New one first, old one last.',
              '<b>Spend limit</b>: a monthly cap in the AI provider console (Anthropic or OpenAI). The worst case becomes $20, not a surprise bill.',
              '<b>Max Iterations</b>: an AI Agent option that caps how many tool calls the agent can make in one run.',
              '<b>Test database</b>: a copy of Odoo made with "For testing purposes" ticked, so it sends no emails and runs no scheduled jobs.',
              '<b>Error Trigger</b>: an n8n workflow that runs when another workflow fails. It only fires for automatic runs, not when you click Test.',
              '<b>ROI</b>: hours saved × hourly cost, compared with the cost of the tools.'])
        + h('The 10-minute Friday check')
        + ol(['Any failed runs this week? (n8n → Executions → Status: Error)', 'Did the Monday Report arrive, and do the numbers match?', 'Skim the Decision Log for anything odd', 'Spot-check 3 Stocky answers against Odoo',
              'AI spend vs your limit', 'n8n runs used vs your plan', 'Rejected suggestions: should a rule change?', 'Is a key rotation due? (every 90 days)'])),
        skool_page(3, 5, L, 'Activity: Go-Live Checklist, ROI and Capstone Brief',
        [('File 1', 'Attach <code>Video_10/V10_Activity_GoLive_Checklist_ROI.xlsx</code> · Label: <b>Activity 1: Go-Live Checklist + ROI Calculator (Excel)</b>'),
         ('File 2', 'Attach <code>Video_10/V10_Activity_Capstone_Brief.docx</code> · Label: <b>Activity 2: Capstone Project Brief (Word)</b>')],
        p('<b>Time:</b> about 30 minutes for the checklist, plus 30-40 minutes to plan your capstone · Works in Excel or Google Sheets, and Word or Google Docs.')
        + h('Activity 1: Go-Live Checklist + ROI Calculator (about 30 min)')
        + p('Yellow cells are yours to change. Green cells update themselves. BrightLeaf\'s numbers are filled in as an example.')
        + ol(['<b>GoLive_Checklist</b>: BrightLeaf is 72% ready. Set item 17 to "Done" and watch it reach 76%. Then reset every status and fill it in for <b>your</b> agent. Rule: don\'t activate anything until readiness is 90% or more and "Open MUST items" shows 0.',
              '<b>Monthly_Cost_Estimator</b>: change the runs per month to match your agent. How close are you to your spend limit?',
              '<b>ROI_Calculator</b>: replace Sarah\'s numbers (12 hours before, 2 after, $20 an hour) with yours. Write down your ROI multiple.',
              '<b>Weekly_Maintenance</b>: put the 10-minute Friday check in your calendar, and try week 1 this Friday.',
              '<b>One_Page_Pitch</b>: write your 5-section pitch for your boss using your ROI and cost numbers.'])
        + h('Activity 2: Capstone Project Brief')
        + ol(['<b>Part A</b>: fill in your brief. Pick ONE use case, design the trigger, tools, rules, human approval and log, draft the system prompt, plan the safety setup, and write your 10 test questions (5 normal, 3 tricky, 2 the agent should refuse).',
              '<b>Part B</b>: use the BrightLeaf example ("Stocky – Late Shipment Chaser") as a model when you get stuck.',
              'Build your agent on a <b>test</b> database, using what you learned in Videos 5-9, and run your 10 test questions.',
              'Record a <b>2-minute Loom</b>: 20 s the problem, 60 s the agent working, 20 s the result, 20 s what you\'d improve next.',
              '<b>Part C</b>: tick every box on the submission checklist before you post.'])
        + p('<b>You\'re done when:</b> your checklist shows your readiness %, you know your ROI multiple, and your capstone brief is filled in and ready to build.')),
        kc(10, 'your capstone project'),
        skool_page(5, 5, L, 'Share Your Capstone', [('Nothing to attach', '—')],
        p('This is the moment the whole course has been building towards. Post your capstone in the <b>Community</b> tab:')
        + ol(['Click <b>Write something</b> and choose the <b>Capstone</b> category.', 'Title it like <b>"Capstone: Late Shipment Chaser for BrightLeaf"</b>.', 'Paste your <b>Loom link</b> and write three lines: the problem, what your agent does, and the hours you think it saves.'])
        + p('<b>Before you hit record:</b> use your test database and close the Credentials page. Never show an API key, password or real customer name on screen.')
        + p('Then leave helpful feedback on <b>two other people\'s capstones</b>. You\'ll learn as much from theirs as from your own.')
        + h('Congratulations!')
        + p('You\'ve completed <b>The ERP Agent Blueprint</b>. You built an AI agent that reads an ERP, checks outside information, writes to a database, asks for human approval and reports back to the business, without writing a single line of code. Sarah got ten hours a week back. What will you do with yours?')
        + p('Questions or doubts? Bring them to our <b>weekly live sessions</b>, or send me a <b>DM</b> on Skool.'))]
    return ''.join(out)


CSS = '''
@page { size: A4; margin: 14mm 14mm 16mm; }
* { box-sizing: border-box; }
body { font-variant-ligatures: none; font-feature-settings: "liga" 0, "clig" 0; font-family: "Open Sans", "Helvetica Neue", Arial, sans-serif; color: #212121; font-size: 10.5pt; line-height: 1.45; margin: 0; }
h1, h2, .num, .big { font-family: "Inconsolata", "Helvetica Neue", Arial, sans-serif; }
.cover { height: 265mm; display: flex; flex-direction: column; justify-content: center; padding: 0 6mm; position: relative; page-break-after: always;
  background: radial-gradient(circle at 92% 6%, rgba(68,212,180,.45), rgba(68,212,180,0) 30%), radial-gradient(circle at 4% 96%, rgba(184,185,192,.35), rgba(184,185,192,0) 28%), #F3F3F3; border-radius: 6mm; }
.cover h1 { font-size: 40pt; line-height: 1.05; margin: 0 0 6mm; color: #212121; }
.cover .sub { font-size: 15pt; color: #305C54; font-weight: 700; margin-bottom: 3mm; }
.cover .meta { color: #55625F; font-size: 11pt; }
.pill { display: inline-block; background: #44D4B4; color: #305C54; font-weight: 700; padding: 2mm 5mm; border-radius: 20mm; margin-top: 10mm; font-size: 11pt; }
h2.part { font-size: 24pt; margin: 0 0 2mm; color: #212121; }
.kicker { color: #4C9484; font-weight: 700; font-size: 9pt; letter-spacing: .08em; text-transform: uppercase; margin-bottom: 1mm; }
.lead { color: #55625F; margin: 0 0 6mm; }
.divider { page-break-before: always; }
.howto { display: grid; grid-template-columns: repeat(4, 1fr); gap: 3mm; margin: 4mm 0 6mm; }
.howto div { background: #fff; border-radius: 3mm; padding: 3.5mm; box-shadow: 0 1px 4px rgba(31,58,52,.12); }
.howto b { display: block; color: #305C54; margin-bottom: 1mm; }
.tree { background: #305C54; color: #fff; border-radius: 4mm; padding: 5mm 6mm; margin: 3mm 0 6mm; }
.tree .row { display: flex; gap: 3mm; margin: 1.6mm 0; align-items: baseline; }
.tree .lvl { color: #44D4B4; font-weight: 700; min-width: 24mm; }
table.files { width: 100%; border-collapse: collapse; margin: 3mm 0 6mm; font-size: 9.5pt; }
table.files th { background: #305C54; color: #fff; text-align: left; padding: 2mm 3mm; }
table.files td { padding: 2mm 3mm; border-bottom: 1px solid #DCE5E2; vertical-align: top; }
table.files tr:nth-child(even) td { background: #F2F7F5; }
code { font-family: "Inconsolata", Menlo, monospace; background: #E2F5EF; color: #305C54; padding: 0 1.2mm; border-radius: 1mm; font-size: 9.5pt; }
.spage { break-before: page; border: 1px solid #DCE5E2; border-radius: 4mm; padding: 5mm 6mm; margin: 0 0 7mm; background: #fff; box-shadow: 0 1px 5px rgba(31,58,52,.10); }
.sphead { display: flex; align-items: center; gap: 3mm; margin-bottom: 3.5mm; }
.num { width: 9mm; height: 9mm; border-radius: 50%; background: #44D4B4; color: #305C54; font-weight: 700; display: flex; align-items: center; justify-content: center; font-size: 13pt; }
.spl { font-weight: 700; color: #4C9484; letter-spacing: .06em; font-size: 9pt; }
.field { margin-bottom: 3.5mm; }
.flabel { font-size: 8.5pt; font-weight: 700; color: #55625F; letter-spacing: .05em; margin-bottom: 1.3mm; }
.flabel i { font-weight: 400; letter-spacing: 0; }
.title-in { font-size: 15pt; font-weight: 700; color: #212121; border-bottom: 2px solid #44D4B4; padding: 1mm 0 1.5mm; }
.add { display: flex; gap: 3mm; align-items: baseline; margin: 1mm 0; }
.addk { background: #305C54; color: #fff; font-size: 8pt; font-weight: 700; padding: .6mm 2.2mm; border-radius: 1.5mm; white-space: nowrap; }
.body { background: #F7FAF9; border: 1px dashed #B9CFC8; border-radius: 3mm; padding: 4mm 5mm; }
.body p { margin: 0 0 2.5mm; }
.body p.q { margin: 0 0 2.5mm; page-break-inside: avoid; }
.body ul, .body ol { margin: 0 0 3mm; padding-left: 6mm; }
.body li { margin-bottom: 1mm; }
.bh { font-weight: 700; color: #305C54; font-size: 12pt; margin: 3mm 0 1.5mm; display: flex; gap: 2mm; align-items: center; }
.tag { display: inline-block; font-size: 7pt; font-weight: 700; color: #4C9484; border: 1px solid #93E6D3; background: #fff; border-radius: 1mm; padding: 0 1.3mm; line-height: 1.6; vertical-align: middle; font-family: "Helvetica Neue", Arial, sans-serif; }
.body > .tag { margin-bottom: 1mm; }
.hr { border-top: 1.5px solid #B9CFC8; margin: 4mm 0 2mm; padding-top: 1mm; }
.note { background: #E2F5EF; border-radius: 2mm; padding: 2.5mm 4mm; margin-bottom: 3mm; }
.divider > p.lead + .spage { break-before: auto; }
.save { break-before: avoid; font-size: 9.5pt; color: #305C54; background: #E2F5EF; display: inline-block; border-radius: 2mm; padding: 1.5mm 3mm; }
.tip { background: #E2F5EF; border-radius: 3mm; padding: 4mm 5mm; margin: 4mm 0; }
'''


def build():
    if SET == '10':
        META = 'Lesson 10'
        ROWS = ('<tr><td>10</td><td>Watch</td><td>The Video 10 file you made</td></tr>'
                '<tr><td>10</td><td>Slides &amp; Notes</td><td><code>Video_10/V10_Slides.pdf</code></td></tr>'
                '<tr><td>10</td><td>Activity</td><td><code>Video_10/V10_Activity_GoLive_Checklist_ROI.xlsx</code> + <code>Video_10/V10_Activity_Capstone_Brief.docx</code></td></tr>')
        MODS = '"Lesson 10: Going Live Safely + Your Capstone Project". Also create a <b>Capstone</b> category in the Community so members can tag their posts.'
    elif SET == '8':
        META = 'Lesson 8'
        ROWS = ('<tr><td>8</td><td>Watch</td><td>The Video 8 file you upload</td></tr>'
                '<tr><td>8</td><td>Slides &amp; Notes</td><td><code>Video_08/V08_Slides.pdf</code></td></tr>'
                '<tr><td>8</td><td>Activity</td><td><code>Video_08/V08_Activity_SupplierRiskScorecard.xlsx</code></td></tr>')
        MODS = '"Lesson 8: Seeing Beyond the ERP".'
    elif SET == '7':
        META = 'Lesson 7'
        ROWS = ('<tr><td>7</td><td>Watch</td><td><code>Final_4K/V07_Final_4K.mp4</code></td></tr>'
                '<tr><td>7</td><td>Slides &amp; Notes</td><td><code>Video_07/V07_Slides.pdf</code></td></tr>'
                '<tr><td>7</td><td>Activity</td><td><code>Video_07/V07_Activity_ReorderSimulator.xlsx</code> + <code>Video_07/V07_Activity_ApprovalRules.docx</code></td></tr>')
        MODS = '"Lesson 7: Agents That Take Action".'
    elif SET == '56':
        META = 'Lesson 5 + Lesson 6'
        ROWS = ('<tr><td>5</td><td>Watch</td><td>Already uploaded</td></tr>'
                '<tr><td>5</td><td>Slides &amp; Notes</td><td><code>Video_05/V05_Slides.pdf</code></td></tr>'
                '<tr><td>5</td><td>Activity</td><td><code>Video_05/V05_Activity_Toolkit_Setup.xlsx</code></td></tr>'
                '<tr><td>6</td><td>Watch</td><td><code>Final_4K/V06_Final_4K.mp4</code></td></tr>'
                '<tr><td>6</td><td>Slides &amp; Notes</td><td><code>Video_06/V06_Slides.pdf</code></td></tr>'
                '<tr><td>6</td><td>Activity</td><td><code>Video_06/V06_Activity_Stocky_Prompt_Builder.docx</code> + <code>Video_06/V06_Activity_Test_Question_Bank.xlsx</code></td></tr>')
        MODS = '"Lesson 5: Your No-Code Toolkit" (it already exists, with the video) and "Lesson 6: Your First Agent".'
    elif SET == '34':
        META = 'Lesson 3 + Lesson 4'
        ROWS = ('<tr><td>3</td><td>Watch</td><td><code>Final_4K/V03_Final_4K.mp4</code></td></tr>'
                '<tr><td>3</td><td>Slides &amp; Notes</td><td><code>Video_03/V03_Slides.pdf</code></td></tr>'
                '<tr><td>3</td><td>Activity</td><td><code>Video_03/V03_Activity_API_Treasure_Hunt.xlsx</code></td></tr>'
                '<tr><td>4</td><td>Watch</td><td><code>Final_4K/V04_Final_4K.mp4</code></td></tr>'
                '<tr><td>4</td><td>Slides &amp; Notes</td><td><code>Video_04/V04_Slides.pdf</code></td></tr>'
                '<tr><td>4</td><td>Activity</td><td><code>Video_04/V04_Activity_Messy_Data_Makeover.xlsx</code></td></tr>')
        MODS = '"Lesson 3: APIs Explained" and "Lesson 4: Databases Without Fear".'
    else:
        META = 'Start Here + Lesson 1 + Lesson 2'
        ROWS = ('<tr><td>1</td><td>Watch</td><td><code>Final_4K/V01_Final_4K.mp4</code></td></tr>'
                '<tr><td>1</td><td>Slides &amp; Notes</td><td><code>Video_01/V01_Slides.pdf</code></td></tr>'
                '<tr><td>1</td><td>Activity</td><td><code>Video_01/V01_Activity_Agent_or_Not.xlsx</code></td></tr>'
                '<tr><td>2</td><td>Watch</td><td><code>Final_4K/V02_Final_4K.mp4</code></td></tr>'
                '<tr><td>2</td><td>Slides &amp; Notes</td><td><code>Video_02/V02_Slides.pdf</code></td></tr>'
                '<tr><td>2</td><td>Activity</td><td><code>Video_02/V02_Activity_Odoo_Setup_Workbook.xlsx</code> + <code>Video_02/V02_Activity_BrightLeaf_Product_Import.xlsx</code></td></tr>')
        MODS = '"Start Here", "Lesson 1: Why Your ERP Needs an AI Agent", "Lesson 2: ERP Demystified".'
    intro = f'''
<div class="cover">
  <div class="kicker">AGENTIC SCM · CLASSROOM</div>
  <h1>Skool Classroom<br>Setup Guide</h1>
  <div class="sub">AI Agents for SCM: ERP, APIs &amp; Databases</div>
  <div class="meta">{META} · what to type, attach and paste on every page</div>
  <div><span class="pill">Copy · Paste · Save</span></div>
</div>

<div class="kicker">BEFORE YOU START</div>
<h2 class="part">How the classroom is organised</h2>
<p class="lead">Skool calls the folders "modules" (they look like "Day 1" in the reference course) and the items inside them "pages". We use one module per video.</p>
<div class="tree">
  <div class="row"><span class="lvl">Course</span><span>AI Agents for SCM: ERP, APIs &amp; Databases</span></div>
  <div class="row"><span class="lvl">Module</span><span>Start Here · Lesson 1 · Lesson 2 · … · Lesson 10</span></div>
  <div class="row"><span class="lvl">Pages</span><span>1 Watch · 2 Slides &amp; Notes · 3 Activity · 4 Knowledge Check · 5 Share Your Result</span></div>
</div>
<div class="kicker">HOW TO READ EACH PAGE CARD IN THIS GUIDE</div>
<div class="howto">
  <div><b>1 · Title box</b>Type this in the "Title" field at the top. Skool shows "Page title is required" until you do.</div>
  <div><b>2 · Add</b>The video (▶ button in the toolbar) or the file to attach (ADD ▾ at the bottom of the editor).</div>
  <div><b>3 · Text to paste</b>Copy it into the editor. Grey tags like <span class="tag">H3</span> <span class="tag">• list</span> show which toolbar button to use.</div>
  <div><b>4 · Save</b>Leave "Published" on and click SAVE. Use the ⋯ menu on the module to add the next page.</div>
</div>
<div class="kicker">FILES YOU'LL UPLOAD</div>
<table class="files">
<tr><th>Lesson</th><th>Page</th><th>File (in the ERP-Agent-Blueprint folder)</th></tr>
{ROWS}</table>
<div class="tip"><b>Module names to create:</b> {MODS} The Knowledge Check pages link to the Google Form quizzes made with the Apps Script file.</div>
'''
    parts = [
        ('MODULE 10', 'Lesson 10: Going Live Safely + Your Capstone Project', 'Video length about 26 minutes · five pages.', lesson10()),
    ] if SET == '10' else [
        ('MODULE 8', 'Lesson 8: Seeing Beyond the ERP', 'Video length about 24 minutes · five pages.', lesson8()),
    ] if SET == '8' else [
        ('MODULE 7', 'Lesson 7: Agents That Take Action', 'Video length 24:41 · five pages.', lesson7()),
    ] if SET == '7' else [
        ('MODULE 5', 'Lesson 5: Your No-Code Toolkit', 'The video is already uploaded · add the other four pages.', lesson5()),
        ('MODULE 6', 'Lesson 6: Your First Agent', 'Video length 21:42 · five pages.', lesson6()),
    ] if SET == '56' else [
        ('MODULE 3', 'Lesson 3: APIs Explained', 'Video length 20:21 · five pages.', lesson3()),
        ('MODULE 4', 'Lesson 4: Databases Without Fear', 'Video length 21:56 · five pages.', lesson4()),
    ] if SET == '34' else [
        ('MODULE 0', 'Start Here', 'Four short text pages. Create this module above Lesson 1.', start_here()),
        ('MODULE 1', 'Lesson 1: Why Your ERP Needs an AI Agent', 'Video length 16:31 · five pages.', lesson1()),
        ('MODULE 2', 'Lesson 2: ERP Demystified', 'Video length 18:26 · five pages.', lesson2()),
    ]
    body = intro + ''.join(f'<div class="divider"><div class="kicker">{k}</div><h2 class="part">{E(t)}</h2><p class="lead">{E(d)}</p>{c}</div>' for k, t, d, c in parts)
    return f'<!doctype html><html><head><meta charset="utf-8"><title>Skool Classroom Setup Guide</title><style>{CSS}</style></head><body>{body}</body></html>'



def clean(body):
    """Editor-ready HTML: real headings/lists, no format tags."""
    body = re.sub(r'<span class="tag">.*?</span>', '', body)
    body = re.sub(r'<div class="bh"><span>(.*?)</span></div>', r'<h3>\1</h3>', body)
    body = re.sub(r'<div class="hr"></div>', '<hr>', body)
    body = body.replace(' class="q"', '')
    return body


def build_copy():
    cards = []
    global skool_page
    orig = skool_page

    def collect(n, total, lesson, title, add, body, note=None):
        if lesson.startswith('LESSON'):
            title = f"Lesson {lesson.split()[1]} · {title}"
        cards.append((lesson, n, total, title, add, body))
        return ''
    skool_page = collect
    if SET == '10':
        lesson10()
    elif SET == '8':
        lesson8()
    elif SET == '7':
        lesson7()
    elif SET == '56':
        lesson5(); lesson6()
    elif SET == '34':
        lesson3(); lesson4()
    else:
        start_here(); lesson1(); lesson2()
    skool_page = orig
    out, cur = [], None
    for i, (lesson, n, total, title, add, body) in enumerate(cards):
        if lesson != cur:
            out.append(f'<h1 class="mod">{E(lesson.title())}</h1>'); cur = lesson
        adds = ' · '.join(f'<b>{E(k)}:</b> {v}' for k, v in add)
        out.append(f"""<section class="card"><div class="kick">PAGE {n} OF {total} · {E(lesson)}</div>
<div class="row"><div class="lbl">Title</div><div class="copyable t" id="t{i}">{E(title)}</div><button onclick="cp('t{i}',this)">Copy title</button></div>
<div class="row"><div class="lbl">Add</div><div class="addtxt">{adds}</div></div>
<div class="row top"><div class="lbl">Text</div><div class="copyable body" id="b{i}">{clean(body)}</div><button onclick="cp('b{i}',this)">Copy text</button></div></section>""")
    css = """body{font-family:-apple-system,'Helvetica Neue',Arial,sans-serif;background:#F3F3F3;color:#212121;margin:0;padding:24px 16px 60px}
main{max-width:900px;margin:0 auto}h1.top{font-size:28px;margin:0 0 4px}.lead{color:#55625F;margin:0 0 20px}
h1.mod{font-size:20px;color:#305C54;margin:32px 0 10px;border-bottom:2px solid #44D4B4;padding-bottom:6px}
.card{background:#fff;border-radius:12px;padding:16px 18px;margin:0 0 14px;box-shadow:0 1px 5px rgba(31,58,52,.12)}
.kick{font-size:11px;font-weight:700;letter-spacing:.06em;color:#4C9484;margin-bottom:8px}
.row{display:flex;gap:12px;align-items:center;margin:6px 0}.row.top{align-items:flex-start}
.lbl{width:44px;flex:none;font-size:11px;font-weight:700;color:#55625F;text-transform:uppercase}
.t{font-weight:700;font-size:17px;flex:1}.addtxt{flex:1;font-size:14px;color:#305C54}
.body{flex:1;background:#F7FAF9;border:1px dashed #B9CFC8;border-radius:8px;padding:10px 14px;font-size:14px;line-height:1.5}
.body h3{font-size:16px;margin:10px 0 4px}.body p{margin:0 0 8px}.body ul,.body ol{margin:0 0 8px;padding-left:22px}
code{background:#E2F5EF;color:#305C54;padding:0 4px;border-radius:3px}
button{flex:none;background:#305C54;color:#fff;border:0;border-radius:18px;padding:8px 14px;font-weight:700;cursor:pointer}
button.ok{background:#44D4B4;color:#305C54}
@media(max-width:640px){.row{flex-wrap:wrap}.body{flex-basis:100%}}"""
    js = """function cp(id,btn){const el=document.getElementById(id);const r=document.createRange();r.selectNodeContents(el);
const s=window.getSelection();s.removeAllRanges();s.addRange(r);let ok=false;try{ok=document.execCommand('copy')}catch(e){}
s.removeAllRanges();const old=btn.textContent;btn.textContent=ok?'Copied ✓':'Select & copy manually';btn.classList.add('ok');
setTimeout(()=>{btn.textContent=old;btn.classList.remove('ok')},1800)}"""
    return f"""<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Skool Copy Text</title><style>{css}</style></head>
<body><main><h1 class="top">Skool copy text: { {'10': 'Lesson 10', '8': 'Lesson 8', '7': 'Lesson 7', '56': 'Lessons 5-6', '34': 'Lessons 3-4'}.get(SET, 'Start Here, Lessons 1-2') }</h1>
<p class="lead">Open a page in Skool, click <b>Copy title</b> and paste it into the Title box, then click <b>Copy text</b> and paste it under the video. Headings, bold and bullet lists paste in their proper format. The layout guide is in { {'10': 'Skool_Classroom_Setup_Guide_Lesson_10.pdf', '8': 'Skool_Classroom_Setup_Guide_Lesson_8.pdf', '7': 'Skool_Classroom_Setup_Guide_Lesson_7.pdf', '56': 'Skool_Classroom_Setup_Guide_Lessons_5-6.pdf', '34': 'Skool_Classroom_Setup_Guide_Lessons_3-4.pdf'}.get(SET, 'Skool_Classroom_Setup_Guide.pdf') }.</p>
{''.join(out)}</main><script>{js}</script></body></html>"""


if __name__ == '__main__':
    if len(sys.argv) > 2:
        open(sys.argv[2], 'w', encoding='utf-8').write(build_copy())

    open(sys.argv[1], 'w', encoding='utf-8').write(build())
    print('ok')
