// Video 10 · Screen 2 — "Protect Your Keys and Control Your Costs" (real Odoo/n8n/Console captures + the cost estimator sheet).
import React from 'react';
import {Brain, Trash2} from 'lucide-react';
import {C} from '../theme';
import {at, CardS, Flow, rr, Section, Span, useCues} from './kit5';
import {lock} from './tabs10';
import {Timed, step} from './timed';
import {Cell, cellAt, MoneySlide, NeverKeys, SheetPage, XLSX, XTABS} from './draw10';

export const COST_COLS = [520, 170, 230, 240, 560];
const n = (v: string, k: 'in' | 'calc' | 'out' | 'total' = 'calc'): Cell => ({v, k, align: 'right'});
export const COST_ROWS: Cell[][] = [
  [{v: 'Monthly Cost Estimator', k: 'title', span: 5}],
  [{v: 'Prices are examples from the time of recording. Always check the current n8n and AI pricing pages.', k: 'sub', span: 5}],
  [{v: 'Workflow', k: 'head'}, {v: 'Runs per month', k: 'head'}, {v: 'AI cost per run (USD)', k: 'head'}, {v: 'Monthly AI cost (USD)', k: 'head'}, {v: 'How we estimated runs', k: 'head'}],
  ['Stocky – Daily Reorder Check', n('30', 'in'), n('0.03', 'in'), n('0.90'), 'Once a day'],
  ['Stocky – Supplier Risk Check', n('30', 'in'), n('0.03', 'in'), n('0.90'), 'Once a day'],
  ['Stocky – Monday Report', n('4', 'in'), n('0.08', 'in'), n('0.32'), 'Once a week (bigger prompt = higher cost)'],
  ['Stocky – Chat (Sarah + Tom)', n('150', 'in'), n('0.02', 'in'), n('3.00'), 'About 7 questions per working day'],
  ['Stocky – Error Alerts (no AI)', n('5', 'in'), n('0.00', 'in'), n('0.00'), 'Hopefully fewer!'],
  ['(your workflow)', n('0', 'in'), n('0.00', 'in'), n('0.00'), ''],
  [{v: 'TOTAL runs / AI cost', k: 'total'}, n('219', 'total'), {v: '', k: 'total'}, n('5.12', 'total'), ''],
  [{v: 'Fixed monthly costs', k: 'head'}, {v: 'USD per month', k: 'head'}, {v: 'Notes', k: 'head', span: 3}],
  ['n8n Cloud starter plan', n('24.00', 'in'), {v: "Check your plan's execution limit vs TOTAL runs above", span: 3}],
  ['Google Sheets + Gmail', n('0.00', 'in'), {v: 'Free with a Google account', span: 3}],
  ["Odoo 'Stocky Bot' user seat", n('0.00', 'in'), {v: 'Free on the trial; may be a paid seat on your plan: ask your Odoo admin', span: 3}],
  ['Safety buffer (10% of AI + fixed)', n('2.91'), {v: '', span: 3}],
  [{v: 'ESTIMATED TOTAL PER MONTH', k: 'out'}, n('32.03', 'out'), {v: '', span: 3}],
  ['Estimated total per year', n('384.36'), {v: '', span: 3}],
];

export const S2: React.FC<{starts: Record<string, number>}> = ({starts}) => {
  const T = useCues(starts);
  const OB = lock('brightleaf-supplies.odoo.com/odoo');
  const keysCues = [T('S2_01', 'email'), T('S2_01', 'WhatsApp'), T('S2_01', 'WhatsApp') + 0.7, T('S2_01', 'screenshot'), T('S2_01', 'screenshot') + 0.7, T('S2_01', 'prompt'), T('S2_01', 'A key lives')];
  const tNewKey = T('S2_03', 'I make a new key'), tPaste = T('S2_03', 'I paste it'), cSave = T('S2_03', 'save, test') + 0.1, tBack = T('S2_03', 'go back to Odoo'),
    cDel = T('S2_03', 'Delete button') + 0.2, tNewFirst = T('S2_03', 'New one first');
  const tLimit = T('S2_05', 'I set a monthly'), tAlert = T('S2_05', 'email alert at ten'), tWorst = T('S2_05', 'Now the worst case');
  const cAdd = T('S2_06', 'Add Option') + 0.2, cMax = T('S2_06', 'Max Iterations. It caps') + 0.1, tTen = T('S2_06', 'I set it to ten');
  const rowCues = [T('S2_07', 'Daily reorder check'), T('S2_07', 'Risk check'), T('S2_07', 'Monday report'), T('S2_07', 'a hundred and fifty'), T('S2_07', "That's around"),
    T('S2_07', "n8n Cloud's starter plan"), T('S2_07', 'Call it')];
  const rowIdx = [3, 4, 5, 6, 9, 11, 15];
  const spans: Span[] = [
    {t: 0, tab: 'keysSlide', url: lock('brightleaf.app.n8n.cloud/home/credentials'), page: <Timed render={(t) => <NeverKeys shown={step(t, keysCues) + 1} />} />},
    {t: T('S2_02'), shot: 's2_security', tab: 'oBot', tabs: ['oAdmin', 'oBot', 'n8nC'], url: OB},
    {t: tNewKey + 0.2, shot: 's2_key_new1', tab: 'oBot', tabs: ['oAdmin', 'oBot', 'n8nC'], url: OB},
    {t: tNewKey + 1.6, shot: 's2_key_shown', tab: 'oBot', tabs: ['oAdmin', 'oBot', 'n8nC'], url: OB},
    {t: tPaste, shot: 's2_cred_pasted', tab: 'n8nC', tabs: ['oAdmin', 'oBot', 'n8nC'], url: lock('brightleaf.app.n8n.cloud/home/credentials')},
    {t: cSave + 0.4, shot: 's2_cred_saved', tab: 'n8nC', tabs: ['oAdmin', 'oBot', 'n8nC'], url: lock('brightleaf.app.n8n.cloud/home/credentials')},
    {t: tBack, shot: 's2_keys_two', tab: 'oBot', tabs: ['oAdmin', 'oBot', 'n8nC'], url: OB},
    {t: cDel + 0.4, shot: 's2_keys_one', tab: 'oBot', tabs: ['oAdmin', 'oBot', 'n8nC'], url: OB},
    {t: T('S2_05') - 0.3, tab: 'moneySlide', tabs: ['moneySlide'], url: lock('brightleaf.app.n8n.cloud/home/credentials'),
      page: <Timed render={(t) => <MoneySlide shown={step(t, [T('S2_05'), T('S2_05', 'Tiny, unless'), T('S2_05', 'Tiny, unless') + 1.6]) + 1} />} />},
    {t: T('S2_05', 'So in the Claude'), shot: 's2_limits_before', tab: 'console10', url: lock('platform.claude.com/settings/spend-limits')},
    {t: tLimit + 0.4, shot: 's2_limit_dialog', tab: 'console10', url: lock('platform.claude.com/settings/spend-limits')},
    {t: tAlert, shot: 's2_alert_dialog', tab: 'console10', url: lock('platform.claude.com/settings/spend-limits')},
    {t: tWorst, shot: 's2_limits_after', tab: 'console10', url: lock('platform.claude.com/settings/spend-limits')},
    {t: T('S2_06'), shot: 's2_agent_ndv', tab: 'n8nChat', url: lock('brightleaf.app.n8n.cloud/workflow/u413JeQfKx6eATIV')},
    {t: cAdd + 0.2, shot: 's2_agent_options', tab: 'n8nChat', url: lock('brightleaf.app.n8n.cloud/workflow/u413JeQfKx6eATIV')},
    {t: cMax + 0.2, shot: 's2_agent_maxit', tab: 'n8nChat', url: lock('brightleaf.app.n8n.cloud/workflow/u413JeQfKx6eATIV')},
    {t: T('S2_07') - 0.2, tab: 'xlsx', url: lock('brightleafsupplies-my.sharepoint.com/:x:/V10_Activity_GoLive_Checklist_ROI.xlsx'),
      page: <Timed render={(t) => { const k = step(t, rowCues); return <SheetPage file={XLSX} tabs={XTABS} active="Monthly_Cost_Estimator" cols={COST_COLS} rows={COST_ROWS}
        cellRef={k >= 0 ? `D${rowIdx[k] + 1}` : 'A1'} formula={k === 4 ? '=SUM(D4:D9)' : k === 6 ? '=D10+SUM(B12:B15)' : k >= 0 && k < 4 ? `=B${rowIdx[k] + 1}*C${rowIdx[k] + 1}` : ''}
        hiRow={k >= 0 ? rowIdx[k] : undefined} />; }} />},
  ];
  const cards: CardS[] = [
    {a: T('S2_04'), b: T('S2_05') - 0.2, title: 'Rule three: a key leaked?', icon: <Trash2 size={32} color={C.red} />, accent: C.red, top: 640, right: -40, width: 470,
      body: 'Delete it in Odoo right away, then make a new one. A deleted key card opens nothing.'},
    {a: T('S2_07', 'less than a team lunch') + 0.6, b: 1e9, title: 'PAUSE & THINK', icon: <Brain size={32} color={C.blue} />, accent: C.blue, top: 560, right: -40, width: 470,
      body: 'How many times a month would YOUR agent run? Count the daily, weekly and chat triggers before you open the estimator.'},
  ];
  return (
    <Section>
      <Flow tabs={['keysSlide']} spans={spans}
        boxes={[
          {r: {x: 728, y: 483, w: 180, h: 26}, a: T('S2_02', 'expires after a month') - 0.2, b: tNewKey, color: C.amber, pad: 6},
          {r: rr('s2_key_new1', 'name'), a: tNewKey + 0.3, b: tNewKey + 1.5},
          {r: rr('s2_cred_pasted', 'pass'), a: tPaste + 0.2, b: cSave},
          {r: {x: 556, y: 300, w: 978, h: 60}, a: cSave + 0.6, b: tBack - 0.1, color: C.green, pad: 4},
          {r: rr('s2_keys_two', 'del'), a: tBack + 0.4, b: cDel + 0.1, color: C.red},
          {r: rr('s2_limits_before', 'monthly'), a: T('S2_05', 'Spend limits'), b: tLimit + 0.3},
          {r: rr('s2_limits_after', 'monthly'), a: tWorst, b: T('S2_06') - 0.2, color: C.green},
          {r: rr('s2_limits_after', 'email'), a: tWorst + 0.4, b: T('S2_06') - 0.2, color: C.green},
          {r: rr('s2_agent_ndv', 'add'), a: T('S2_06', 'Add Option') - 0.4, b: cAdd + 0.1},
          {r: rr('s2_agent_options', 'max'), a: cAdd + 0.4, b: cMax + 0.1},
          {r: rr('s2_agent_maxit', 'max'), a: tTen, b: T('S2_07') - 0.3, color: C.green},
          {r: {x: 70 + COST_COLS[0], y: 150 + 15 * 46, w: COST_COLS[1], h: 46}, a: T('S2_07', 'Call it'), b: 1e9, color: C.green, pad: 4},
        ]}
        cursor={[
          {t: 0, x: 1500, y: 900},
          {t: tNewKey, ...at('s2_security', 'create'), click: true},
          {t: tNewKey + 1.2, ...at('s2_key_new1', 'gen'), click: true},
          {t: tPaste, ...at('s2_cred_pasted', 'pass'), click: true},
          {t: cSave, ...at('s2_cred_pasted', 'save'), click: true},
          {t: cDel, ...at('s2_keys_two', 'del'), click: true},
          {t: tLimit, ...at('s2_limits_before', 'adjust'), click: true},
          {t: tAlert - 0.3, ...at('s2_limits_before', 'edit'), click: true},
          {t: cAdd, ...at('s2_agent_ndv', 'add'), click: true},
          {t: cMax, ...at('s2_agent_options', 'max'), click: true},
          ...rowCues.map((c, i) => ({t: c, ...cellAt(COST_COLS, rowIdx[i], 3)})),
        ]}
        cards={cards}
      />
    </Section>
  );
};
