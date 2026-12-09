// Video 5 · Screen 4 — "Store the Key Safely in n8n Credentials" (real n8n captures; the key field only ever shows dots).
import React from 'react';
import {FileWarning, Lock} from 'lucide-react';
import {C} from '../theme';
import {at, CardS, Flow, rr, Section, Span, useCues} from './kit5';

const url = (p: string) => <>🔒&nbsp;&nbsp;{p}</>;
const HOME = 'brightleaf.app.n8n.cloud/home/credentials';

export const S4: React.FC<{starts: Record<string, number>}> = ({starts}) => {
  const T = useCues(starts);
  const clickTab = T('S4_01', 'Credentials') + 0.3;
  const clickCreate = T('S4_01', 'Now click') + 0.6;
  const tSearch = T('S4_02', 'Search for');
  const tSelect = T('S4_02', 'select it');
  const clickCont = T('S4_02', 'click Continue') + 0.3;
  const tPaste = T('S4_02', 'Paste your key');
  const tRename = T('S4_03', 'Click the name');
  const clickSave = T('S4_03', 'Now click Save') + 0.4;
  const tReopen = T('S4_04', 'open it again');
  const spans: Span[] = [
    {t: 0, shot: 's1_overview', tab: 'n8nHome', url: url('brightleaf.app.n8n.cloud/home/workflows')},
    {t: clickTab + 0.2, shot: 's4_credtab', tab: 'n8nHome', url: url(HOME)},
    {t: clickCreate + 0.2, shot: 's4_modal', tab: 'n8nHome', url: url(HOME)},
    {t: tSearch + 0.3, shot: 's4_search', tab: 'n8nHome', url: url(HOME)},
    {t: tSelect + 0.3, shot: 's4_selected', tab: 'n8nHome', url: url(HOME)},
    {t: clickCont + 0.2, shot: 's4_form', tab: 'n8nHome', url: url(HOME)},
    {t: tPaste + 0.4, shot: 's4_pasted', tab: 'n8nHome', url: url(HOME)},
    {t: tRename + 0.3, shot: 's4_renaming', tab: 'n8nHome', url: url(HOME)},
    {t: clickSave + 0.3, shot: 's4_saved', tab: 'n8nHome', url: url(HOME)},
    {t: tReopen - 0.2, shot: 's4_list', tab: 'n8nHome', url: url(HOME)},
    {t: tReopen + 0.6, shot: 's4_reopen', tab: 'n8nHome', url: url(HOME)},
  ];
  const cards: CardS[] = [
    {a: T('S4_01', 'locked key cabinet'), b: clickCreate, title: 'The locked key cabinet', icon: <Lock size={32} color={C.green} />, accent: C.green, top: 640,
      body: 'n8n stores every key encrypted. Workflows use it without showing it.'},
    {a: T('S4_04', 'not even me') + 0.3, b: 1e9, title: 'BEGINNER MISTAKE', icon: <FileWarning size={32} color={C.red} />, accent: C.red, top: 140, width: 600,
      body: <>A "keys.txt" file on the desktop "just in case" is the key on the noticeboard. Your Credentials Safety Log says <b>where</b> a key lives, never the key.</>},
  ];
  return (
    <Section>
      <Flow tabs={['n8nHome']} spans={spans}
        boxes={[
          {r: rr('s1_overview', 'credTab'), a: T('S4_01', 'Credentials'), b: clickTab + 0.1, pad: 10},
          {r: rr('s4_credtab', 'create'), a: T('S4_01', 'Now click'), b: clickCreate + 0.1},
          {r: rr('s4_search', 'option'), a: tSearch + 0.5, b: tSelect + 0.2},
          {r: rr('s4_selected', 'cont'), a: T('S4_02', 'click Continue'), b: clickCont + 0.1},
          {r: rr('s4_form', 'apiKey'), a: T('S4_02', 'API Key'), b: T('S4_03') - 0.2},
          {r: rr('s4_renaming', 'name'), a: tRename, b: T('S4_03', 'Now click Save') - 0.1},
          {r: rr('s4_form', 'save'), a: T('S4_03', 'Now click Save'), b: clickSave + 0.2},
          {r: rr('s4_saved', 'banner'), a: T('S4_03', 'Connection tested successfully'), b: T('S4_04') - 0.2, color: C.green, pad: 10},
          {r: rr('s4_list', 'card'), a: tReopen - 0.1, b: tReopen + 0.5, pad: 4},
          {r: rr('s4_reopen', 'apiKey'), a: T('S4_04', 'Only dots'), b: T('S4_04', 'not even me') + 0.2},
        ]}
        cursor={[
          {t: 0, x: 1300, y: 500},
          {t: clickTab, ...at('s1_overview', 'credTab'), click: true},
          {t: clickCreate, ...at('s4_credtab', 'create'), click: true},
          {t: tSearch, ...at('s4_modal', 'select'), click: true},
          {t: tSelect, ...at('s4_search', 'option'), click: true},
          {t: clickCont, ...at('s4_selected', 'cont'), click: true},
          {t: tPaste, ...at('s4_form', 'apiKey'), click: true},
          {t: tRename, ...at('s4_renaming', 'name'), click: true},
          {t: clickSave, ...at('s4_form', 'save'), click: true},
          {t: tReopen, ...at('s4_list', 'card'), click: true},
          {t: T('S4_04', 'Only dots'), ...at('s4_reopen', 'apiKey', -300)},
        ]}
        mags={[
          {shot: 's4_selected', r: {x: 730, y: 415, w: 460, h: 250}, a: tSelect + 0.3, b: clickCont, left: 120, top: 140, width: 640, pad: 4},
          {shot: 's4_pasted', r: {x: 400, y: 160, w: 1150, h: 220}, a: tPaste + 0.5, b: T('S4_03') - 0.2, left: 260, top: 700, width: 1100, pad: 4},
          {shot: 's4_reopen', r: {x: 400, y: 160, w: 1150, h: 300}, a: T('S4_04', 'Only dots'), b: T('S4_04', 'not even me') + 0.2, left: 260, top: 640, width: 1100, pad: 4},
          {shot: 's4_saved', r: {x: 556, y: 300, w: 980, h: 150}, a: T('S4_03', 'Connection tested successfully'), b: T('S4_04') - 0.2, left: 380, top: 700, width: 1100, pad: 4},
        ]}
        cards={cards}
        banners={[{a: T('S4_04', 'whole point'), b: T('S4_04', 'not even me'), text: <>Keys live in n8n Credentials. In your notes, write <span style={{color: C.hi}}>WHERE</span> a key lives, never the key itself.</>}]}
      />
    </Section>
  );
};
