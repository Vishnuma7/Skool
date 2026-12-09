// Video 10 · Screen 4 — "Go Live: Publish, Version, Maintain" (real n8n captures + Drive folder and Friday-check sheet drawn).
import React from 'react';
import {History, Lightbulb} from 'lucide-react';
import {C} from '../theme';
import {at, CardS, Flow, rr, Section, Span, useCues} from './kit5';
import {lock} from './tabs10';
import {Timed, step} from './timed';
import {Cell, cellAt, DriveFolder, SheetPage, XLSX, XTABS} from './draw10';

const ok = (v: string): Cell => ({v, k: v === 'OK' ? 'ok' : v === 'Issue' ? 'issue' : undefined, align: 'center'});
export const MAINT_COLS = [56, 560, 420, 110, 110, 110, 110, 380];
export const MAINT_ROWS: Cell[][] = [
  [{v: 'The 10-Minute Friday Check', k: 'title', span: 8}],
  [{v: "Choose OK or Issue each Friday. Any 'Issue' → write the fix in Notes.", k: 'sub', span: 8}],
  ['#', 'Check', 'Where', 'Week 1', 'Week 2', 'Week 3', 'Week 4', 'Notes / fix'].map((v) => ({v, k: 'head' as const})),
  ['1', 'Any failed runs this week?', 'n8n → Executions → Status: Error', ok('OK'), '', '', '', ''],
  ['2', 'Did the Monday Report arrive, and do the numbers match?', "Gmail + Google Sheet 'Dashboard'", ok('OK'), '', '', '', ''],
  ['3', 'Skim the Decision Log for anything odd', 'Google Sheet → Decision Log', ok('Issue'), '', '', '', 'Suggested BL-1006 again while P00012 was in transit…'],
  ['4', 'Spot-check 3 Stocky answers against Odoo', 'Stocky – Chat + Odoo Inventory', ok('OK'), '', '', '', ''],
  ['5', 'AI spend vs limit', 'AI console → Usage', ok('OK'), '', '', '', ''],
  ['6', 'n8n runs used vs plan limit', 'n8n → Usage', ok('OK'), '', '', '', ''],
  ['7', 'Rejected suggestions: should a rule change in the prompt?', 'Decision Log, Action = Rejected', ok('Issue'), '', '', '', 'Sarah rejected 2 tape orders (delivery coming). Rule added.'],
  ['8', 'Key rotation due? (monthly: Odoo keys last 1 month)', 'Calendar reminder', ok('OK'), '', '', '', ''],
  [{v: '', span: 2}, {v: 'Issues this month:', k: 'total'}, {v: '2', k: 'total', align: 'center'}, '', '', '', ''],
];

export const S4: React.FC<{starts: Record<string, number>}> = ({starts}) => {
  const T = useCues(starts);
  const W = lock('brightleaf.app.n8n.cloud/home/workflows'), RE = lock('brightleaf.app.n8n.cloud/workflow/MsVviI0NPAB4qRI7');
  const tFirst = T('S4_01', 'I publish the Error'), tThen = T('S4_01', 'Then the reorder'), cPub = tThen + 0.6, tMon = T('S4_01', 'the Monday report');
  const cDots = T('S4_02', 'Three dots') + 0.2, cDup = T('S4_02', 'Duplicate') + 0.3, tName = T('S4_02', 'I name it'), tLeave = T('S4_02', 'I leave the backup'),
    tExport = T('S4_02', 'I also click'), tDrive = T('S4_02', 'Google Drive folder');
  const tExec = T('S4_03', 'First, the Executions'), cFilter = T('S4_03', 'filter by Error') + 0.2, tZero = T('S4_03', 'Zero this week');
  const mCues = [T('S4_04'), T('S4_04', 'Did the Monday'), T('S4_04', 'Skim the Decision'), T('S4_04', 'Ask Stocky three'), T('S4_04', 'Look at the AI'), T('S4_04', 'the n8n usage'), T('S4_04', 'what Sarah rejected')];
  const mRows = [3, 4, 5, 6, 7, 8, 9];
  const spans: Span[] = [
    {t: 0, shot: 's4_list_before', tab: 'n8nW', url: W},
    {t: tThen + 0.2, shot: 's4_publish0', tab: 'n8nRe', tabs: ['n8nW', 'n8nRe'], url: RE},
    {t: cPub + 0.3, shot: 's4_publish1', tab: 'n8nRe', tabs: ['n8nW', 'n8nRe'], url: RE},
    {t: cPub + 1.6, shot: 's4_published', tab: 'n8nRe', tabs: ['n8nW', 'n8nRe'], url: RE},
    {t: tMon, shot: 's4_list_after', tab: 'n8nW', tabs: ['n8nW', 'n8nRe'], url: W},
    {t: T('S4_02'), shot: 's4_reorder_canvas', tab: 'n8nRe', tabs: ['n8nW', 'n8nRe'], url: RE},
    {t: cDots + 0.2, shot: 's4_menu_dup', tab: 'n8nRe', tabs: ['n8nW', 'n8nRe'], url: RE},
    {t: cDup + 0.2, shot: 's4_dup_dialog', tab: 'n8nRe', tabs: ['n8nW', 'n8nRe'], url: RE},
    {t: tLeave - 0.3, shot: 's4_backup_open', tab: 'n8nRe', tabs: ['n8nW', 'n8nRe'], url: lock('brightleaf.app.n8n.cloud/workflow/0XJNpsEuY20YpW6A')},
    {t: tExport, shot: 's4_menu_dup', tab: 'n8nRe', tabs: ['n8nW', 'n8nRe'], url: RE},
    {t: tDrive - 0.3, tab: 'drive', tabs: ['n8nW', 'n8nRe', 'drive'], url: lock('drive.google.com/drive/folders/stocky-backups'),
      page: <DriveFolder files={['Stocky – Daily Reorder Check – BACKUP 2026-12-01.json', 'Stocky – Chat – BACKUP 2026-11-24.json', 'Stocky – Monday Report – BACKUP 2026-11-17.json']} hi={0} />},
    {t: tExec, shot: 's4_exec_all', tab: 'n8nE', url: lock('brightleaf.app.n8n.cloud/home/executions')},
    {t: cFilter + 0.2, shot: 's4_exec_filter', tab: 'n8nE', url: lock('brightleaf.app.n8n.cloud/home/executions')},
    {t: tZero - 0.4, shot: 's4_exec_errors0', tab: 'n8nE', url: lock('brightleaf.app.n8n.cloud/home/executions')},
    {t: T('S4_04') - 0.2, tab: 'xlsx', url: lock('brightleafsupplies-my.sharepoint.com/:x:/V10_Activity_GoLive_Checklist_ROI.xlsx'),
      page: <Timed render={(t) => { const k = step(t, mCues); return <SheetPage file={XLSX} tabs={XTABS} active="Weekly_Maintenance" cols={MAINT_COLS} rows={MAINT_ROWS}
        rowH={58} fontSize={18} cellRef={k >= 0 ? `D${mRows[k] + 1}` : 'A1'} hiRow={k >= 0 ? mRows[k] : undefined} />; }} />},
  ];
  const cards: CardS[] = [
    {a: tFirst, b: tThen, title: 'Alarm first', icon: <Lightbulb size={32} color={C.amber} />, accent: C.amber, top: 760, right: -40, width: 470,
      body: 'Publish "Stocky – Error Alerts" before anything else, so failures are caught from the very first run.'},
    {a: tDrive + 2.4, b: T('S4_03') - 0.2, title: 'PRO TIP', icon: <History size={32} color={C.blue} />, accent: C.blue, top: 640, right: -40, width: 470,
      body: <>Some n8n plans keep an automatic <b>Version history</b> (in the ⋯ menu). Lovely when you have it, but a dated BACKUP works on every plan.</>},
  ];
  return (
    <Section>
      <Flow tabs={['n8nW']} spans={spans}
        boxes={[
          {r: rr('s4_list_before', 'w4'), a: tFirst, b: tThen, color: C.green, pad: 4},
          {r: rr('s4_publish0', 'publish'), a: tThen, b: cPub + 0.1},
          {r: {x: 710, y: 348, w: 499, h: 384}, a: cPub + 0.4, b: cPub + 1.5, pad: 4},
          {r: rr('s4_published', 'state'), a: cPub + 1.8, b: tMon - 0.1, color: C.green, pad: 10},
          ...(['w0', 'w1', 'w2', 'w3', 'w4'] as const).map((w, i) => ({r: rr('s4_list_after', w), a: tMon + 0.4 + i * 0.25, b: T('S4_02') - 0.2, color: C.green, pad: 3})),
          {r: rr('s4_menu_dup', 'dup'), a: cDots + 0.4, b: cDup + 0.1, pad: 6},
          {r: rr('s4_dup_dialog', 'name'), a: tName, b: tLeave - 0.4},
          {r: rr('s4_backup_open', 'name'), a: tLeave, b: tExport - 0.1},
          {r: rr('s4_menu_dup', 'exp'), a: tExport + 0.3, b: tDrive - 0.4, pad: 6},
          {r: {x: 290, y: 208, w: 1580, h: 46}, a: tDrive + 0.4, b: T('S4_03') - 0.2, pad: 2},
          {r: rr('s4_exec_filter', 'err'), a: cFilter + 0.4, b: tZero - 0.5},
          {r: {x: 390, y: 360, w: 1180, h: 160}, a: tZero, b: T('S4_04') - 0.3, color: C.green, pad: 4},
        ]}
        cursor={[
          {t: 0, x: 1300, y: 800},
          {t: cPub, ...at('s4_publish0', 'publish'), click: true},
          {t: cPub + 1.1, x: 1150, y: 690, click: true},
          {t: cDots, ...at('s4_reorder_canvas', 'menu'), click: true},
          {t: cDup, ...at('s4_menu_dup', 'dup'), click: true},
          {t: tName + 1.4, ...at('s4_dup_dialog', 'save'), click: true},
          {t: tExport + 0.4, ...at('s4_menu_dup', 'exp'), click: true},
          {t: tExec, x: 802, y: 275, click: true},
          {t: cFilter - 0.4, ...at('s4_exec_all', 'filter'), click: true},
          {t: cFilter + 0.6, ...at('s4_exec_filter', 'err'), click: true},
          ...mCues.slice(1).map((c, i) => ({t: c, ...cellAt(MAINT_COLS, mRows[i + 1], 3, 58)})),
        ]}
        cards={cards}
        banners={[{a: tDrive + 0.6, b: tDrive + 2.3, text: <>Golden rule: <span style={{color: C.hi}}>Duplicate</span> → edit the copy on TEST → test → then swap. Never edit the live workflow directly.</>}]}
      />
    </Section>
  );
};
