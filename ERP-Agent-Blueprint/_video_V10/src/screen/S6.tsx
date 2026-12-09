// Video 10 · Screen 6 — "Capstone Brief + Recording Your Loom Demo" (the real brief, drawn; Loom + Skool drawn: no account, nothing posted).
import React from 'react';
import {FileWarning} from 'lucide-react';
import {interpolate} from 'remotion';
import {C} from '../theme';
import {CardS, Flow, Section, Span, useCues} from './kit5';
import {lock} from './tabs10';
import {Timed, step} from './timed';
import {DocH, DocPage, DocTable, LoomPage, SkoolPost} from './draw10';

const FILE = 'V10_Activity_Capstone_Brief.docx';
const blank = '';
const PartA: React.FC<{hi?: string}> = ({hi}) => (
  <>
    <div style={{fontSize: 44, fontWeight: 700, color: '#1F3864'}}>Capstone Project Brief: Build Your Own Agent</div>
    <div style={{fontSize: 20, margin: '10px 0 26px'}}><b>Course:</b> The ERP Agent Blueprint | <b>Video 10 Activity</b> | <b>Time needed:</b> 30–40 minutes to plan</div>
    <DocH size={36}>Part A: Your Capstone Brief (fill in)</DocH>
    <DocH size={26} color={hi === 'A2' ? '#B45309' : undefined}>A2. The problem in one sentence</DocH>
    <div style={{fontSize: 21, background: hi === 'A2' ? 'rgba(255,216,77,0.35)' : undefined}}>"Every week, I spend ___ hours on ___, and it causes ___."</div>
    <DocH size={26}>A4. The design (your recipe card)</DocH>
    <DocTable widths={[250, 520, 290]} fontSize={18} hi={hi === 'trigger' ? 1 : hi === 'tools' ? 2 : hi === 'rules' ? 5 : hi === 'human' ? 6 : hi === 'log' ? 7 : undefined} rows={[
      ['Part', 'Question to answer', 'Your answer'],
      ['Trigger (the doorbell)', 'What starts it? Schedule (when?), chat message, or webhook?', blank],
      ['Tool 1: ERP', 'Which ERP and which records does it read?', blank],
      ['Tool 2: Database', 'Which Google Sheet tabs does it read or write?', blank],
      ['Tool 3: Outside API', 'Weather, currency, holidays, or none?', blank],
      ['Rules', '3–5 rules in plain English (must / must never)', blank],
      ['Human approval', 'Which action needs a human "yes"? Who approves, and how?', blank],
      ['Log', 'What does it write to the Decision Log?', blank],
      ['Error alert', 'Who gets emailed if it fails?', blank],
    ]} />
    <DocH size={26}>A7. Test plan: 10 questions</DocH>
    <DocTable widths={[50, 170, 330, 260, 250]} fontSize={17} hi={hi === 'tests' ? 0 : undefined} rows={[
      ['#', 'Type', 'Test question / situation', 'What should happen', 'Pass?'],
      ...['Normal', 'Normal', 'Normal', 'Normal', 'Normal', 'Tricky', 'Tricky', 'Tricky', 'Refuse / escalate', 'Refuse / escalate'].map((t, i) => [String(i + 1), t, blank, blank, blank]),
    ]} />
    <DocH size={26} color={hi === 'A8' ? '#B45309' : undefined}>A8. Success measure and ROI</DocH>
    <DocTable widths={[700, 360]} fontSize={18} hi={hi === 'A8' ? 1 : undefined} rows={[['Item', 'Your number'], ['Hours per week on this task BEFORE the agent', blank], ['Hours per week AFTER (approving, checking)', blank], ['Yearly value = (before − after) × hourly cost × 48', blank]]} />
  </>
);
const PartB: React.FC = () => (
  <>
    <DocH size={36}>Part B: Filled Example: BrightLeaf "Stocky – Late Shipment Chaser"</DocH>
    <DocH size={26}>B2. The problem in one sentence</DocH>
    <div style={{fontSize: 20, marginBottom: 16}}>"Every week, I spend about 3 hours checking which purchase orders are late and writing chaser emails to suppliers, and when I miss one, Tom's warehouse runs short on things like pallet jack wheels."</div>
    <DocH size={26}>B4. The design</DocH>
    <DocTable widths={[250, 810]} fontSize={18} rows={[
      ['Part', 'Answer'],
      ['Trigger', 'Schedule Trigger, every weekday at 8:00 am (America/New_York)'],
      ['Tool 1: ERP', 'Odoo Purchase: confirmed purchase orders with Receipt Date in the past and not fully received'],
      ['Tool 2: Database', 'Google Sheet "BrightLeaf – Stocky Database": reads "Suppliers", appends to "Decision Log"'],
      ['Rules', '1) Only chase orders 2+ days past the receipt date. 2) Never chase the same PO twice within 3 days. 3) Polite, short, ask for a new ship date and tracking number.'],
      ['Human approval', 'Gmail "Send and Wait for Response": Sarah sees each draft and clicks Approve / Reject'],
      ['Error alert', '"Stocky – Error Alerts" emails Sarah'],
    ]} />
  </>
);
const PartC: React.FC<{ticked: number}> = ({ticked}) => (
  <>
    <DocH size={36}>Part C: Submission Checklist</DocH>
    <div style={{fontSize: 21, marginBottom: 12}}>Tick every box before you post.</div>
    {['I picked ONE use case and wrote the problem in one sentence (A2–A3)', 'My design table (A4) is complete', 'My system prompt has rules about what the agent must NEVER do',
      'A human approves any action that changes the ERP or contacts a supplier/customer', 'I built and tested on a TEST database or test data, not live',
      'The bot uses its own least-privilege user and its own API key', 'Spend limit and Max Iterations are set', 'Error Trigger workflow is connected and tested',
      'I ran all 10 test questions and scored at least 8/10 (A7)', 'I recorded a Loom of 2 minutes or less (A9)',
      'No API keys, passwords, real customer names or confidential prices are visible in my video',
      'I posted in the community in the Capstone category', 'I left helpful feedback on 2 other learners\' capstones'].map((t, i) => (
      <div key={t} style={{fontSize: 21, margin: '8px 0', display: 'flex', gap: 14}}><span style={{color: i < ticked ? C.green : '#374151'}}>{i < ticked ? '☑' : '☐'}</span>{t}</div>
    ))}
  </>
);

export const S6: React.FC<{starts: Record<string, number>}> = ({starts}) => {
  const T = useCues(starts);
  const D = lock('brightleafsupplies-my.sharepoint.com/:w:/V10_Activity_Capstone_Brief.docx');
  const aCues = [T('S6_01', 'the problem in one'), T('S6_01', 'the trigger'), T('S6_01', 'the tools'), T('S6_01', 'the rules'), T('S6_01', 'where the human'), T('S6_01', 'what gets logged'),
    T('S6_01', 'how you'), T('S6_01', 'And a test table')];
  const aHi = ['A2', 'trigger', 'tools', 'rules', 'human', 'log', 'A8', 'tests'];
  const aScroll = [0, 330, 330, 330, 330, 330, 1260, 820];
  const tLoom = T('S6_03'), tNewVid = T('S6_03', 'New video'), tTalk = T('S6_03', 'talk through it'), tCopy = T('S6_03', 'copy the link'), tComm = T('S6_03', 'In our community'),
    tCat = T('S6_03', 'choose the Capstone'), tTitle = T('S6_03', 'give it a title'), tPaste = T('S6_03', 'paste your Loom'), tLines = T('S6_03', 'write three lines');
  const spans: Span[] = [
    {t: 0, tab: 'docx', url: D, page: <Timed render={(t) => { const k = step(t, aCues);
      const sc = k < 0 ? 0 : interpolate(t, [aCues[k], aCues[k] + 0.6], [k > 0 ? aScroll[k - 1] : 0, aScroll[k]], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
      return <DocPage file={FILE} scroll={sc}><PartA hi={k >= 0 ? aHi[k] : undefined} /></DocPage>; }} />},
    {t: T('S6_02'), tab: 'docx', url: D, page: <Timed render={(t) => <DocPage file={FILE} scroll={interpolate(t, [T('S6_02', 'Every morning'), T('S6_02', 'Every morning') + 1], [0, 160], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}><PartB /></DocPage>} />},
    {t: tLoom, tab: 'loom', tabs: ['docx', 'loom'], url: lock('www.loom.com/looms/videos'),
      page: <Timed render={(t) => <LoomPage step={t >= tCopy ? 3 : t >= tTalk ? 2 : t >= tNewVid + 0.4 ? 1 : 0} />} />},
    {t: tComm, tab: 'skool', tabs: ['docx', 'loom', 'skool'], url: lock('www.skool.com/agentic-scm-6915'),
      page: <Timed render={(t) => <SkoolPost cat={t >= tCat + 0.6} title={t >= tTitle + 0.8 ? 'Capstone: Late Shipment Chaser for BrightLeaf' : ''}
        body={t >= tPaste + 0.6 ? `loom.com/share/late-shipment-chaser${t >= tLines + 0.6 ? '\n\nProblem: 3 hours a week chasing late POs.\nAgent: finds late POs, drafts polite chasers, waits for my Approve.\nSaves about 2.5 hours a week.' : ''}` : ''} />} />},
    {t: T('S6_04'), tab: 'docx', tabs: ['docx', 'loom', 'skool'], url: D, page: <Timed render={(t) => <DocPage file={FILE}><PartC ticked={Math.max(0, Math.min(13, Math.floor((t - T('S6_04') - 0.5) * 3)))} /></DocPage>} />},
  ];
  const cards: CardS[] = [
    {a: tLines + 2.2, b: T('S6_04') - 0.2, title: 'BEGINNER MISTAKE', icon: <FileWarning size={32} color={C.red} />, accent: C.red, top: 560, right: -40, width: 470,
      body: 'Showing a real API key, password or customer name in your Loom. Use your test setup and close the Credentials page before you hit record.'},
  ];
  return (
    <Section>
      <Flow tabs={['docx']} spans={spans}
        boxes={[
          {r: {x: 1690, y: 12, w: 200, h: 46}, a: tNewVid - 0.2, b: tNewVid + 0.5, pad: 6},
          {r: {x: 1490, y: 150, w: 380, h: 48}, a: T('S6_03', 'Screen and Camera'), b: tTalk, pad: 4},
        ]}
        cursor={[
          {t: 0, x: 1650, y: 400},
          {t: tNewVid, x: 1820, y: 35, click: true},
          {t: T('S6_03', 'Screen and Camera'), x: 1600, y: 174, click: true},
          {t: tTalk, x: 1660, y: 545, click: true},
          {t: tCopy, x: 1100, y: 852, click: true},
          {t: tCat, x: 585, y: 446, click: true},
          {t: tTitle, x: 600, y: 260, click: true},
          {t: tPaste, x: 600, y: 330, click: true},
        ]}
        cards={cards}
      />
    </Section>
  );
};
