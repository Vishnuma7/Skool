// Video 10 · Screen 3 — "Test First, Then Catch Errors" (real odoo.com / n8n captures; real failure demo: exec 47 -> alert 48).
import React from 'react';
import {Copy, FileWarning, Megaphone, ShieldAlert} from 'lucide-react';
import {C} from '../theme';
import {at, CardS, Flow, rr, Section, Span, useCues} from './kit5';
import {lock} from './tabs10';
import {Timed} from './timed';
import {ALERT_ROW, AlertInbox} from './draw10';

export const S3: React.FC<{starts: Record<string, number>}> = ({starts}) => {
  const T = useCues(starts);
  const N = lock('brightleaf.app.n8n.cloud/home/credentials'), W = lock('brightleaf.app.n8n.cloud/home/workflows');
  const ERRU = lock('brightleaf.app.n8n.cloud/workflow/PpAmxlSwA9RRwQ2w'), TESTU = lock('brightleaf.app.n8n.cloud/workflow/qRKHJ185FiUiMGsz');
  const tGear = T('S3_01', 'click the gear'), tTrial = T('S3_01', 'On a free trial'), tSandbox = T('S3_01', 'So for now');
  const tCred = T('S3_02'), tCaps = T('S3_02', 'TEST in capital'), tTwo = T('S3_02', 'So now we have two');
  const cCreate = T('S3_03', 'So I create') + 0.4, tCalled = T('S3_03', 'called'), cAdd = T('S3_03', 'click Add first step') + 0.3, tTrig = T('S3_03', 'add an Error'), tBell = T('S3_03', 'This doorbell');
  const tGmail = T('S3_04', 'Then a Gmail node'), tSubj = T('S3_04', 'The subject says'), tMsg = T('S3_04', 'The message tells her');
  const cMenu = T('S3_05', 'In each one') + 0.8, cSet = T('S3_05', 'Settings, Error') + 0.2, cPick = T('S3_05', 'pick') + 0.2, cSave = T('S3_05', 'Save. One') ;
  const tCopy = T('S3_06', 'So I make a TEST'), tBreak = T('S3_06', 'break its key'), tMinute = T('S3_06', 'set the schedule'), cPub = T('S3_06', 'and publish it') + 0.3,
    tLater = T('S3_06', 'A minute later'), tFails = T('S3_06', 'the run fails'), tInbox = T('S3_06', "Sarah's inbox"), tUnpub = T('S3_06', 'I unpublish');
  const spans: Span[] = [
    {t: 0, shot: 's3_mydb', tab: 'odooCom', url: lock('www.odoo.com/my/databases')},
    {t: tTrial, shot: 's3_mydb_gear', tab: 'odooCom', url: lock('www.odoo.com/my/databases')},
    {t: tCred, shot: 's3_n8n_search', tab: 'n8nC', url: N},
    {t: tCred + 2.2, shot: 's3_n8n_f_db', tab: 'n8nC', url: N},
    {t: tCaps, shot: 's3_n8n_named', tab: 'n8nC', url: N},
    {t: tCaps + 2.4, shot: 's3_n8n_saved', tab: 'n8nC', url: N},
    {t: tTwo, shot: 's3_n8n_cabinet', tab: 'n8nC', url: N},
    {t: T('S3_03'), shot: 's3_wf_list', tab: 'n8nW', url: W},
    {t: cCreate + 0.3, shot: 's3_new_wf', tab: 'n8nErr', tabs: ['n8nW', 'n8nErr'], url: ERRU},
    {t: cAdd + 0.3, shot: 's3_search_error', tab: 'n8nErr', tabs: ['n8nW', 'n8nErr'], url: ERRU},
    {t: tBell - 0.4, shot: 's3_error_trigger', tab: 'n8nErr', tabs: ['n8nW', 'n8nErr'], url: ERRU},
    {t: T('S3_04'), shot: 's3_errwf_canvas', tab: 'n8nErr', tabs: ['n8nW', 'n8nErr'], url: ERRU},
    {t: tGmail + 1.0, shot: 's3_gmail_ndv', tab: 'n8nErr', tabs: ['n8nW', 'n8nErr'], url: ERRU},
    {t: T('S3_05'), shot: 's3_wf_menu', tab: 'n8nRe', tabs: ['n8nW', 'n8nErr', 'n8nRe'], url: lock('brightleaf.app.n8n.cloud/workflow/MsVviI0NPAB4qRI7')},
    {t: cSet + 0.2, shot: 's3_wf_settings0', tab: 'n8nRe', tabs: ['n8nW', 'n8nErr', 'n8nRe'], url: lock('brightleaf.app.n8n.cloud/workflow/MsVviI0NPAB4qRI7')},
    {t: cPick - 0.6, shot: 's3_wf_settings_dd', tab: 'n8nRe', tabs: ['n8nW', 'n8nErr', 'n8nRe'], url: lock('brightleaf.app.n8n.cloud/workflow/MsVviI0NPAB4qRI7')},
    {t: cPick + 0.4, shot: 's3_wf_settings1', tab: 'n8nRe', tabs: ['n8nW', 'n8nErr', 'n8nRe'], url: lock('brightleaf.app.n8n.cloud/workflow/MsVviI0NPAB4qRI7')},
    {t: tCopy, shot: 's3_test_canvas', tab: 'n8nTest', tabs: ['n8nW', 'n8nTest'], url: TESTU},
    {t: tBreak, shot: 's3_test_broken', tab: 'n8nC', tabs: ['n8nW', 'n8nTest', 'n8nC'], url: N},
    {t: tMinute, shot: 's3_every_minute', tab: 'n8nTest', tabs: ['n8nW', 'n8nTest', 'n8nC'], url: TESTU},
    {t: cPub + 0.3, shot: 's3_test_published', tab: 'n8nTest', tabs: ['n8nW', 'n8nTest', 'n8nC'], url: TESTU},
    {t: tLater, shot: 's3_exec_list', tab: 'n8nE', tabs: ['n8nW', 'n8nTest', 'n8nE'], url: lock('brightleaf.app.n8n.cloud/home/executions')},
    {t: tFails + 0.3, shot: 's3_exec_failed', tab: 'n8nTest', tabs: ['n8nW', 'n8nTest', 'n8nE'], url: lock('brightleaf.app.n8n.cloud/workflow/qRKHJ185FiUiMGsz/executions/47')},
    {t: tInbox - 0.3, tab: 'mail10', tabs: ['n8nW', 'n8nTest', 'mail10'], url: lock('mail.google.com/mail/u/0/#inbox'),
      page: <Timed render={(t) => <AlertInbox open={t > tInbox + 1.1} hover={t > tInbox + 0.5} />} />},
    {t: tUnpub + 0.2, shot: 's3_exec_list', tab: 'n8nE', tabs: ['n8nW', 'n8nTest', 'n8nE'], url: lock('brightleaf.app.n8n.cloud/home/executions')},
  ];
  const cards: CardS[] = [
    {a: T('S3_01', 'choose Duplicate'), b: tTrial, title: 'Paid plans: Duplicate', icon: <Copy size={32} color={C.blue} />, accent: C.blue, top: 560, right: -40, width: 470,
      body: <>Gear → <b>Duplicate</b> → tick <b>"For testing purposes"</b>: outgoing emails and scheduled jobs are switched off in the copy.</>},
    {a: tSandbox, b: T('S3_02') - 0.2, title: 'On a trial', icon: <ShieldAlert size={32} color={C.amber} />, accent: C.amber, top: 560, right: -40, width: 470,
      body: 'The trial itself is your sandbox. Before your company goes live, ask your Odoo admin for a test copy.'},
    {a: tTwo + 1.2, b: T('S3_03') - 0.2, title: 'BEGINNER MISTAKE', icon: <FileWarning size={32} color={C.red} />, accent: C.red, top: 560, right: -40, width: 470,
      body: <>Naming credentials "Odoo" and "Odoo 2". Six weeks later you won't know which is real. Always write <b>LIVE</b> or <b>TEST</b>.</>},
    {a: cSave + 0.4, b: T('S3_06') - 0.2, title: 'One catch', icon: <Megaphone size={32} color={C.amber} />, accent: C.amber, top: 600, right: -40, width: 470,
      body: 'n8n only lets you pick an alarm that is already published. Publish "Stocky – Error Alerts" first.'},
  ];
  return (
    <Section>
      <Flow tabs={['odooCom']} spans={spans}
        boxes={[
          {r: rr('s3_mydb', 'gear'), a: tGear - 0.2, b: tTrial},
          {r: rr('s3_mydb_gear', 'menu'), a: tTrial + 0.6, b: tSandbox, color: C.amber, pad: 6},
          {r: rr('s3_n8n_search', 'option'), a: tCred + 0.6, b: tCred + 2.1},
          {r: rr('s3_n8n_f_db', 'url'), a: tCred + 2.4, b: tCaps - 0.1},
          {r: rr('s3_n8n_named', 'name'), a: tCaps + 0.2, b: tCaps + 2.3},
          {r: rr('s3_n8n_saved', 'banner'), a: tCaps + 2.6, b: tTwo - 0.1, color: C.green, pad: 10},
          {r: rr('s3_n8n_cabinet', 'bot'), a: tTwo + 0.2, b: T('S3_03') - 0.2, pad: 4},
          {r: rr('s3_wf_list', 'create'), a: T('S3_03', 'So I create') - 0.4, b: cCreate + 0.1},
          {r: rr('s3_new_wf', 'name'), a: tCalled, b: T('S3_03', 'click Add first step')},
          {r: rr('s3_new_wf', 'add'), a: T('S3_03', 'click Add first step') - 0.2, b: cAdd + 0.1},
          {r: rr('s3_search_error', 'item'), a: tTrig, b: tBell - 0.5, pad: 12},
          {r: rr('s3_error_trigger', 'node'), a: tBell, b: T('S3_04') - 0.2},
          {r: rr('s3_errwf_canvas', 'gmail'), a: tGmail, b: tGmail + 0.9},
          {r: rr('s3_gmail_ndv', 'to'), a: tGmail + 1.4, b: tSubj},
          {r: rr('s3_gmail_ndv', 'subject'), a: tSubj, b: tMsg},
          {r: rr('s3_gmail_ndv', 'msg'), a: tMsg, b: T('S3_05') - 0.2},
          {r: rr('s3_wf_menu', 'settings'), a: cMenu, b: cSet + 0.1},
          {r: rr('s3_wf_settings0', 'err'), a: cSet + 0.4, b: cPick - 0.6},
          {r: rr('s3_wf_settings_dd', 'opt'), a: cPick - 0.5, b: cPick + 0.3},
          {r: rr('s3_wf_settings1', 'save'), a: cSave - 0.3, b: cSave + 0.4, color: C.green},
          {r: rr('s3_test_canvas', 'name'), a: tCopy + 0.2, b: tBreak},
          {r: {x: 556, y: 305, w: 978, h: 44}, a: tBreak + 0.4, b: tMinute, color: C.red, pad: 4},
          {r: {x: 40, y: 230, w: 600, h: 300}, a: tMinute + 0.5, b: cPub - 0.3, pad: 4},
          {r: {x: 390, y: 440, w: 1182, h: 48}, a: tLater + 0.5, b: tFails, color: C.red, pad: 4},
          {r: rr('s3_exec_list', 'alert'), a: tLater + 1.4, b: tFails, color: C.green, pad: 4},
          {r: rr('s3_exec_failed', 'node'), a: tFails + 0.6, b: tInbox - 0.4, color: C.red},
          {r: {x: 300, y: 320, w: 340, h: 58}, a: T('S3_06', 'Step that failed'), b: tUnpub, color: C.red, pad: 6},
        ]}
        cursor={[
          {t: 0, x: 1300, y: 700},
          {t: tGear, ...at('s3_mydb', 'gear'), click: true},
          {t: tTrial + 0.2, ...at('s3_mydb', 'gear'), click: true},
          {t: tCred + 1.4, ...at('s3_n8n_search', 'option'), click: true},
          {t: tCaps, ...at('s3_n8n_f_db', 'name'), click: true},
          {t: tCaps + 2.0, ...at('s3_n8n_named', 'save'), click: true},
          {t: cCreate, ...at('s3_wf_list', 'create'), click: true},
          {t: cAdd, ...at('s3_new_wf', 'add'), click: true},
          {t: tTrig + 0.8, ...at('s3_search_error', 'item'), click: true},
          {t: tGmail + 0.6, ...at('s3_errwf_canvas', 'gmail'), click: true},
          {t: cMenu, x: 225, y: 21, click: true},
          {t: cSet, ...at('s3_wf_menu', 'settings'), click: true},
          {t: cPick - 0.8, ...at('s3_wf_settings0', 'err'), click: true},
          {t: cPick, ...at('s3_wf_settings_dd', 'opt'), click: true},
          {t: cSave, ...at('s3_wf_settings1', 'save'), click: true},
          {t: cPub, x: 1830, y: 32, click: true},
          {t: tInbox + 0.6, ...ALERT_ROW, click: true},
          {t: tInbox + 1.6, x: 1500, y: 900},
        ]}
        cards={cards}
        banners={[{a: 0.4, b: T('S3_01', 'On a paid'), text: <><span style={{color: C.hi}}>LIVE</span> database = real money. <span style={{color: C.hi}}>TEST</span> database = your sandbox. You can't break anything in TEST.</>}]}
      />
    </Section>
  );
};
