// Video 10 · Screen 5 — "The Go-Live Checklist & ROI Calculator" (the real activity workbook, drawn; numbers = its formulas).
import React from 'react';
import {Gauge} from 'lucide-react';
import {C} from '../theme';
import {CardS, Flow, Section, Span, useCues} from './kit5';
import {lock} from './tabs10';
import {Timed, step} from './timed';
import {Cell, cellAt, SheetPage, XLSX, XTABS} from './draw10';

type St = 'Done' | 'In progress' | 'Not started';
const ITEMS: [string, string, 'Must' | 'Should', St, string][] = [
  ['Access', "Dedicated 'Stocky Bot' user created in Odoo", 'Must', 'Done', 'Sarah'],
  ['Access', 'Bot has ONLY Inventory: User + Purchase: User (all else blank)', 'Must', 'Done', 'Sarah'],
  ['Access', 'Purchase Order Approval above $5,000 switched on', 'Should', 'Done', 'Sarah'],
  ['Access', 'Readers have Viewer access; only n8n edits the Decision Log', 'Should', 'Done', 'Sarah'],
  ['Keys', "Bot's own API key, named with purpose + date", 'Must', 'Done', 'Sarah'],
  ['Keys', 'Keys stored ONLY in n8n Credentials', 'Must', 'Done', 'Sarah'],
  ['Keys', 'Monthly key rotation reminder (Odoo keys last 1 month)', 'Should', 'Done', 'Sarah'],
  ['Keys', 'No keys in emails, chats, screenshots, sheets, prompts or Looms', 'Must', 'Done', 'Everyone'],
  ['Costs', 'Monthly AI spend limit set ($20)', 'Must', 'Done', 'Sarah'],
  ['Costs', 'Spend alert email set ($10)', 'Should', 'Done', 'Sarah'],
  ['Costs', 'Max Iterations = 10 on every AI Agent node', 'Should', 'In progress', 'Sarah'],
  ['Costs', 'Monthly cost estimate done and shared', 'Should', 'Done', 'Sarah'],
  ['Testing', "Test database ready (trial, or a 'For testing purposes' duplicate)", 'Must', 'Done', 'Sarah'],
  ['Testing', 'Credentials clearly named LIVE and TEST', 'Must', 'Done', 'Sarah'],
  ['Testing', '10 test questions passed (8/10 or better)', 'Must', 'Done', 'Sarah'],
  ['Testing', 'Approval flow tested for BOTH approve and reject', 'Must', 'Done', 'Sarah'],
  ['Errors', "'Stocky – Error Alerts' workflow emails the owner", 'Must', 'In progress', 'Sarah'],
  ['Errors', 'Error Workflow selected in EVERY Stocky workflow', 'Must', 'Not started', 'Sarah'],
  ['Errors', 'Error alert tested with a deliberate failure', 'Should', 'Not started', 'Sarah'],
  ['Go-Live', 'Backup duplicate + download of every workflow', 'Must', 'Done', 'Sarah'],
  ['Go-Live', 'Workflow time zone set (America/New_York)', 'Should', 'Done', 'Sarah'],
  ['Go-Live', 'Error Alerts activated FIRST, then other workflows', 'Must', 'Not started', 'Sarah'],
  ['Go-Live', 'Boss signed off the one-page pitch', 'Should', 'In progress', 'Mr. Harrison'],
  ['Maintenance', '10-minute Friday check in the calendar', 'Should', 'Done', 'Sarah'],
  ['Maintenance', 'Owner AND backup person named', 'Should', 'In progress', 'Sarah + Tom'],
];
export const CHK_COLS = [46, 150, 700, 110, 160, 170, 470];
const ROW17 = 3 + 16;   // rows[] index of item #17
const chkRows = (doneErr: boolean): Cell[][] => {
  const items = ITEMS.map((x, i) => (i === 16 && doneErr ? [x[0], x[1], x[2], 'Done' as St, x[4]] : x)) as typeof ITEMS;
  const done = items.filter((x) => x[3] === 'Done').length, openMust = items.filter((x) => x[2] === 'Must' && x[3] !== 'Done').length;
  return [
    [{v: 'Go-Live Safety Checklist: Stocky (BrightLeaf)', k: 'title', span: 7}],
    [{v: 'Go-live readiness:', bold: true, span: 2}, {v: `${Math.round((done / 25) * 100)}%`, k: 'calc', bold: true}, {v: 'NOT READY YET', k: 'issue', span: 2}, '', ''],
    [{v: 'Open MUST items:', bold: true, span: 2}, {v: String(openMust), k: 'calc', bold: true}, '', '', '', ''],
    ['#', 'Area', 'Checklist item', 'Priority', 'Status', 'Owner', 'Where / how (from Video 10)'].map((v) => ({v, k: 'head' as const})),
    ...items.map(([area, item, pr, st, own], i) => [String(i + 1), area, item, {v: pr, k: pr === 'Must' ? 'must' : undefined} as Cell,
      {v: st, k: st === 'Done' ? 'done' : st === 'In progress' ? 'prog' : 'not'} as Cell, own, '']),
  ];
};
export const ROI_COLS = [620, 200, 900];
const v = (x: string, k: 'in' | 'calc' | 'out' = 'calc'): Cell => ({v: x, k, align: 'right'});
export const ROI_ROWS: Cell[][] = [
  [{v: 'ROI Calculator: is the agent worth it?', k: 'title', span: 3}],
  [{v: 'ROI = hours saved × hourly cost, compared with what the tools cost. Yellow = your inputs.', k: 'sub', span: 3}],
  ['INPUTS', 'Value', 'Notes'].map((x) => ({v: x, k: 'head' as const})),
  ['Hours per week on this work BEFORE the agent', v('12', 'in'), 'Sarah: copying ERP data, chasing reorders, Monday report'],
  ['Hours per week AFTER the agent', v('2', 'in'), 'Approving RFQs, reading the report, Friday check'],
  ['Fully loaded hourly cost (salary + benefits) (USD)', v('20', 'in'), 'Use your own number. Ask HR, or estimate: yearly cost ÷ 1,900 hours'],
  ['Working weeks per year', v('48', 'in'), 'After holidays and leave'],
  ['Monthly tool cost (USD)', v('32.03'), 'Linked to the cost estimator (you can overwrite it)'],
  ['One-time build hours (learning + building + testing)', v('30', 'in'), 'Optional: your own time to set it up'],
  ['RESULTS', 'Value', 'In plain English'].map((x) => ({v: x, k: 'head' as const})),
  ['Hours saved per week', v('10', 'out'), 'Time handed back to the person every week'],
  ['Hours saved per year', v('480', 'out'), "That's 60 full working days"],
  ['Value of time saved per year (USD)', v('9,600', 'out'), 'Hours saved × hourly cost'],
  ['Tool cost per year (USD)', v('384.36'), 'Monthly cost × 12'],
  ['Net benefit per year (USD)', v('9,215.64', 'out'), 'Value minus cost'],
  ['ROI multiple (value ÷ cost)', v('25x', 'out'), 'Every $1 spent returns about $25 of time'],
  ['Weeks for the time saved to cover one month of tools', v('0.16', 'out'), 'Under 1 = it pays for itself in the first week'],
];

export const S5: React.FC<{starts: Record<string, number>}> = ({starts}) => {
  const T = useCues(starts);
  const X = lock('brightleafsupplies-my.sharepoint.com/:x:/V10_Activity_GoLive_Checklist_ROI.xlsx');
  const tPick = T('S5_01', 'pick a status'), tPct = T('S5_01', 'The percentage'), tRule = T('S5_01', 'My rule');
  const tMark = T('S5_02', 'I mark the error') + 0.9;
  const rCues = [T('S5_03', 'Yellow cells'), T('S5_03', 'twelve hours before'), T('S5_03', 'Out come') - 1.4, T('S5_03', 'Out come'), T('S5_03', '480 hours'),
    T('S5_03', 'nine thousand six hundred'), T('S5_03', 'a net benefit'), T('S5_03', 'a payback time')];
  const rRows = [3, 3, 7, 10, 11, 12, 14, 16];
  const spans: Span[] = [
    {t: 0, tab: 'xlsx', url: X, page: <Timed render={(t) => <SheetPage file={XLSX} tabs={XTABS} active="GoLive_Checklist" cols={CHK_COLS} rows={chkRows(t >= tMark)} rowH={31} fontSize={15}
      cellRef={t >= tMark - 1.2 ? 'E20' : t >= tPct ? 'C2' : 'A1'} formula={t >= tPct && t < tMark - 1.2 ? '=COUNTIF(E6:E30,"Done")/(COUNTA(C6:C30)-COUNTIF(E6:E30,"N/A"))' : ''}
      hiRow={t >= tMark - 1.2 ? ROW17 : undefined} />} />},
    {t: T('S5_03') - 0.2, tab: 'xlsx', url: X, page: <Timed render={(t) => { const k = step(t, rCues); return <SheetPage file={XLSX} tabs={XTABS} active="ROI_Calculator" cols={ROI_COLS} rows={ROI_ROWS}
      rowH={50} cellRef={k >= 0 ? `B${rRows[k] + 1}` : 'A1'} hiRow={k >= 0 ? rRows[k] : undefined} hiColor={k >= 3 ? 'rgba(22,163,74,0.18)' : undefined} />; }} />},
  ];
  const cards: CardS[] = [
    {a: tRule, b: T('S5_02') - 0.2, title: 'My go-live rule', icon: <Gauge size={32} color={C.green} />, accent: C.green, top: 640, right: -40, width: 470,
      body: <>Don't publish anything until readiness is above <b>90%</b> and every <b>Must</b> item is Done.</>},
  ];
  const xStatus = 70 + CHK_COLS.slice(0, 4).reduce((a, b) => a + b, 0);
  return (
    <Section>
      <Flow tabs={['xlsx']} spans={spans}
        boxes={[
          {r: {x: xStatus, y: 150 + 4 * 31, w: CHK_COLS[4], h: 25 * 31}, a: tPick, b: tPct - 0.1, pad: 2},
          {r: {x: 70 + CHK_COLS[0] + CHK_COLS[1], y: 150 + 31, w: CHK_COLS[2], h: 62}, a: tPct, b: tRule, pad: 2},
          {r: {x: 70 + CHK_COLS[0] + CHK_COLS[1], y: 150 + 31, w: CHK_COLS[2], h: 31}, a: tMark + 0.1, b: T('S5_03') - 0.3, color: C.green, pad: 2},
          {r: {x: 70 + ROI_COLS[0], y: 150 + 3 * 50, w: ROI_COLS[1], h: 6 * 50}, a: rCues[0], b: rCues[3] - 0.1, color: C.amber, pad: 2},
          {r: {x: 70 + ROI_COLS[0], y: 150 + 10 * 50, w: ROI_COLS[1], h: 7 * 50}, a: rCues[3], b: 1e9, color: C.green, pad: 2},
        ]}
        cursor={[
          {t: 0, x: 1500, y: 300},
          {t: tPick, ...cellAt(CHK_COLS, 6, 4, 31)},
          {t: tMark - 1.2, ...cellAt(CHK_COLS, ROW17, 4, 31), click: true},
          {t: tMark - 0.5, ...cellAt(CHK_COLS, ROW17, 4, 31), click: true},
          ...rCues.map((c, i) => ({t: c, ...cellAt(ROI_COLS, rRows[i], 1, 50)})),
        ]}
        cards={cards}
      />
    </Section>
  );
};
