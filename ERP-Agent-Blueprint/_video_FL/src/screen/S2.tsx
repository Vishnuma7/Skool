// Video 5 · Screen 2 — "A Tour of the Canvas: Trigger, Nodes, Connections, Executions" (real n8n captures, 27 Nov 2026).
import React from 'react';
import {useCurrentFrame} from 'remotion';
import {Bell, Link2, Lightbulb, ScrollText} from 'lucide-react';
import {C, FPS} from '../theme';
import {at, CardS, Flow, rr, Section, Span, useCues} from './kit5';

const url = (p: string) => <>🔒&nbsp;&nbsp;{p}</>;
const WF = 'brightleaf.app.n8n.cloud/workflow/6NfBNlkIplvhEgsT';

export const S2: React.FC<{starts: Record<string, number>}> = ({starts}) => {
  const f = useCurrentFrame();
  void f;
  const T = useCues(starts);
  const clickCreate = T('S2_01', 'Create Workflow') + 0.4;
  const clickName = T('S2_02', 'Click My workflow') + 0.3;
  const clickAdd = T('S2_03', 'click Add first step') + 0.5;
  const clickManual = T('S2_04', "Let's pick") + 0.4;
  const clickPlus = T('S2_05', 'Click it') + 0.1;
  const qOdoo = T('S2_05', 'Type odoo'), qGmail = T('S2_05', 'Type gmail'), qSheets = T('S2_05', 'Google Sheets');
  const esc = T('S2_05', 'Escape');
  const run = T('S2_07', 'Click it') + 0.1;
  const execTab = T('S2_08', 'tab called') + 0.3;
  const del = T('S2_09', 'delete') + 0.2;
  const save = T('S2_09', 'save with') + 0.3;
  const spans: Span[] = [
    {t: 0, shot: 's1_overview', tab: 'n8nHome', url: url('brightleaf.app.n8n.cloud/home/workflows')},
    {t: clickCreate + 0.25, shot: 's2_canvas', tab: 'n8n5', url: url('brightleaf.app.n8n.cloud/workflow/new')},
    {t: clickName + 0.2, shot: 's2_naming', tab: 'n8n5', url: url(WF)},
    {t: T('S2_02', 'six months'), shot: 's2_named', tab: 'n8n5', url: url(WF)},
    {t: clickAdd + 0.2, shot: 's2_triggers', tab: 'n8n5', url: url(WF)},
    {t: clickManual + 0.2, shot: 's2_manual', tab: 'n8n5', url: url(WF)},
    {t: T('S2_05') - 0.1, shot: 's2_hoverplus', tab: 'n8n5', url: url(WF)},
    {t: clickPlus + 0.2, shot: 's2_categories', tab: 'n8n5', url: url(WF)},
    {t: qOdoo + 0.3, shot: 's2_search_odoo', tab: 'n8n5', url: url(WF)},
    {t: qGmail + 0.3, shot: 's2_search_gmail', tab: 'n8n5', url: url(WF)},
    {t: qSheets + 0.3, shot: 's2_search_sheets', tab: 'n8n5', url: url(WF)},
    {t: esc + 0.3, shot: 's2_manual', tab: 'n8n5', url: url(WF)},
    {t: T('S2_06') - 0.1, shot: 's2_ranbtns', tab: 'n8n5', url: url(WF)},
    {t: run + 0.3, shot: 's2_ran', tab: 'n8n5', url: url(WF)},
    {t: execTab + 0.25, shot: 's2_execs', tab: 'n8n5', url: url(`${WF}/executions`)},
    {t: T('S2_09') - 0.1, shot: 's2_noopsel', tab: 'n8n5', url: url(WF)},
    {t: del + 0.3, shot: 's2_saved', tab: 'n8n5', url: url(WF)},
  ];
  // node positions on the run screens (s2_ranbtns has the reliable rects)
  const trig = rr('s2_ranbtns', 'trigger'), noop = rr('s2_ranbtns', 'noop');
  const edge = {x: 937, y: 520, w: 120, h: 34};
  const addFirst = {x: 838, y: 488, w: 100, h: 100};
  const cards: CardS[] = [
    {a: T('S2_01', 'blank recipe card'), b: T('S2_02') - 0.2, title: 'The canvas', icon: <ScrollText size={32} color={C.blue} />, top: 620,
      body: 'A blank recipe card. Workflows read left to right: step one, step two, step three.'},
    {a: T('S2_06', 'If two nodes'), b: T('S2_07') - 0.2, title: 'Not joined = not talking', icon: <Link2 size={32} color={C.red} />, accent: C.red, top: 640,
      body: 'Classic beginner mistake: a beautiful node that isn\'t connected to anything.'},
    {a: T('S2_09', 'Now let') - 0.1, b: 1e9, title: 'PAUSE & THINK', icon: <Lightbulb size={32} color={C.amber} />, accent: C.amber, top: 560, width: 620,
      body: <>One weekly task of yours: what rings the doorbell, and what are the first two steps?<br /><i>Every Monday 8:00 → read stock → email the low items to Tom.</i></>},
  ];
  return (
    <Section>
      <Flow tabs={['n8nHome']} spans={spans}
        boxes={[
          {r: rr('s1_overview', 'create'), a: T('S2_01', 'Create Workflow'), b: clickCreate + 0.2},
          {r: rr('s2_canvas', 'name'), a: T('S2_02', 'Click My workflow'), b: T('S2_02', 'six months'), pad: 10},
          {r: addFirst, a: T('S2_03', 'click Add first step'), b: clickAdd + 0.1},
          {r: rr('s2_triggers', 'manual'), a: T('S2_03', 'Trigger manually'), b: T('S2_03', 'On a schedule') - 0.1, pad: 4},
          {r: rr('s2_triggers', 'schedule'), a: T('S2_03', 'On a schedule'), b: T('S2_03', 'On chat message') - 0.1, pad: 4},
          {r: rr('s2_triggers', 'chat'), a: T('S2_03', 'On chat message'), b: T('S2_03', 'On webhook call') - 0.1, pad: 4},
          {r: rr('s2_triggers', 'webhook'), a: T('S2_03', 'On webhook call'), b: clickManual - 0.3, pad: 4},
          {r: trig, a: T('S2_04', "That's a node"), b: T('S2_05') - 0.2},
          {r: rr('s2_hoverplus', 'plus'), a: T('S2_05', 'little plus'), b: clickPlus, pad: 10},
          {r: rr('s2_search_odoo', 'first'), a: qOdoo + 0.5, b: qGmail, pad: 4},
          {r: rr('s2_search_gmail', 'first'), a: qGmail + 0.5, b: qSheets, pad: 4},
          {r: rr('s2_search_sheets', 'first'), a: qSheets + 0.5, b: esc, pad: 4},
          {r: edge, a: T('S2_06', 'connection'), b: T('S2_06', 'If two nodes') - 0.1, pad: 6},
          {r: rr('s2_ranbtns', 'runTrig'), a: T('S2_07', 'Execute workflow'), b: run + 0.1},
          {r: rr('s2_ran', 'items'), a: T('S2_07', '1 item'), b: T('S2_08') - 0.2, pad: 10},
          {r: rr('s2_execs', 'tab'), a: T('S2_08', 'Executions'), b: execTab + 0.3},
          {r: rr('s2_execs', 'first'), a: T('S2_08', 'logbook'), b: T('S2_09') - 0.2, pad: 6},
          {r: noop, a: T('S2_09', 'delete'), b: del},
        ]}
        cursor={[
          {t: 0, x: 1300, y: 500},
          {t: clickCreate, ...at('s1_overview', 'create'), click: true},
          {t: clickName, x: 216, y: 34, click: true},
          {t: clickAdd, x: 888, y: 538, click: true},
          {t: T('S2_03', 'Trigger manually') + 0.2, x: 1700, y: 300},
          {t: T('S2_03', 'On webhook call') + 0.2, x: 1700, y: 505},
          {t: clickManual, x: 1700, y: 300, click: true},
          {t: clickPlus, ...at('s2_hoverplus', 'plus'), click: true},
          {t: qOdoo, x: 1700, y: 204, click: true},
          {t: T('S2_06', 'connection'), x: 997, y: 560},
          {t: run, ...at('s2_ranbtns', 'runTrig'), click: true},
          {t: T('S2_07', '1 item') + 0.2, x: 1000, y: 545},
          {t: execTab, ...at('s2_execs', 'tab'), click: true},
          {t: T('S2_08', 'logbook') + 0.3, x: 200, y: 193},
          {t: del, x: 1109, y: 536, click: true},
          {t: save + 0.6, x: 1400, y: 760},
        ]}
        mags={[
          {shot: 's2_manual', r: {x: 760, y: 450, w: 300, h: 200}, a: T('S2_04', "That's a node"), b: T('S2_05') - 0.2, left: 1180, top: 120, width: 600, pad: 6},
          {shot: 's2_ranbtns', r: {x: 640, y: 460, w: 560, h: 180}, a: T('S2_06', 'connection'), b: run, left: 1060, top: 110, width: 760, pad: 6},
          {shot: 's2_ran', r: {x: 640, y: 460, w: 560, h: 180}, a: run + 0.4, b: T('S2_08') - 0.2, left: 1060, top: 110, width: 760, pad: 6},
          {shot: 's2_triggers', r: {x: 1536, y: 180, w: 384, h: 600}, a: T('S2_03', 'Look at the list'), b: clickManual - 0.2, left: 330, top: 120, width: 560, pad: 6},
          {shot: 's2_search_odoo', r: {x: 1536, y: 180, w: 384, h: 140}, a: qOdoo + 0.5, b: qGmail, left: 330, top: 300, width: 640, pad: 6},
          {shot: 's2_search_gmail', r: {x: 1536, y: 180, w: 384, h: 140}, a: qGmail + 0.5, b: qSheets, left: 330, top: 300, width: 640, pad: 6},
          {shot: 's2_search_sheets', r: {x: 1536, y: 180, w: 384, h: 140}, a: qSheets + 0.5, b: esc, left: 330, top: 300, width: 640, pad: 6},
          {shot: 's2_execs', r: {x: 40, y: 100, w: 330, h: 230}, a: T('S2_08', 'when it ran'), b: T('S2_09') - 0.2, left: 1100, top: 150, width: 640, pad: 6},
        ]}
        cards={cards}
        banners={[
          {a: T('S2_03', 'doorbell') - 0.2, b: clickManual - 0.2, text: <><Bell size={30} style={{verticalAlign: -5, color: C.hi}} /> Trigger = the doorbell that starts the recipe</>},
          {a: T('S2_08', 'CCTV') - 0.2, b: T('S2_09', 'Now let') - 0.3, text: <>Trigger = doorbell · Node = one step · Connection = "and then" · Execution = one run, saved in the logbook</>},
        ]}
      />
    </Section>
  );
};
