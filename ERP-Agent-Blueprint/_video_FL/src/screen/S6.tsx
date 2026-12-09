// Video 5 · Screen 6 — "Get Your Odoo API Key and Save the Odoo Credential" (Odoo saas-19.5 + n8n, 28 Nov 2026).
// Odoo developer-mode / menu screens reused from Video 3 (same database, same masking); login email masked; keys masked.
import React from 'react';
import {Bug, Database, KeyRound, Lock, TriangleAlert} from 'lucide-react';
import {C} from '../theme';
import {at, CardS, Flow, rr, Section, Span, useCues} from './kit5';

const url = (p: React.ReactNode) => <>🔒&nbsp;&nbsp;{p}</>;
const SET = 'brightleaf-supplies.odoo.com/odoo/settings';
const CRED = 'brightleaf.app.n8n.cloud/home/credentials';

export const S6: React.FC<{starts: Record<string, number>}> = ({starts}) => {
  const T = useCues(starts);
  const clickDev = T('S6_01', 'click Activate the developer mode') + 1.2;
  const reload = T('S6_01', 'The page reloads');
  const clickAvatar = T('S6_02', 'profile picture') + 0.2;
  const clickPrefs = T('S6_02', 'My Preferences') + 0.3;
  const clickSec = T('S6_02', 'tab called') + 0.5;
  const clickNew = T('S6_02', 'Click it') + 0.1;
  const tName = T('S6_03', 'give the key a name');
  const tCreate = T('S6_03', 'Click Create Key') + 0.4;
  const tN8n = T('S6_04');
  const tForm = T('S6_04', 'four fields');
  const clickSave = T('S6_06', 'click Save') + 0.3;
  const spans: Span[] = [
    {t: 0, shot: 'odoo_settings_dev', tab: 'odooSet', url: url(SET)},
    {t: reload, shot: 'odoo_settings_debug', tab: 'odooSet', url: url(<>{SET}<b style={{color: C.odoo}}>?debug=1</b></>)},
    {t: clickAvatar + 0.2, shot: 'odoo_user_menu', tab: 'odooSet', url: url(<>{SET}<b style={{color: C.odoo}}>?debug=1</b></>)},
    {t: clickPrefs + 0.2, shot: 'odoo_prefs', tab: 'odooSet', url: url(<>{SET}<b style={{color: C.odoo}}>?debug=1</b></>)},
    {t: clickSec + 0.2, shot: 's6_security', tab: 'odooSet', url: url(<>{SET}<b style={{color: C.odoo}}>?debug=1</b></>)},
    {t: clickNew + 0.3, shot: 's6_password', tab: 'odooSet', url: url(<>{SET}<b style={{color: C.odoo}}>?debug=1</b></>)},
    {t: tName - 0.2, shot: 's6_described', tab: 'odooSet', url: url(<>{SET}<b style={{color: C.odoo}}>?debug=1</b></>)},
    {t: tCreate + 0.3, shot: 's6_keyshown', tab: 'odooSet', url: url(<>{SET}<b style={{color: C.odoo}}>?debug=1</b></>)},
    {t: tN8n - 0.1, shot: 's6_n8n_search', tab: 'n8nHome', tabs: ['odooSet', 'n8nHome'], url: url(CRED)},
    {t: tForm - 0.2, shot: 's6_form', tab: 'n8nHome', tabs: ['odooSet', 'n8nHome'], url: url(CRED)},
    {t: T('S6_05', 'Line one') - 0.1, shot: 's6_f_url', tab: 'n8nHome', tabs: ['odooSet', 'n8nHome'], url: url(CRED)},
    {t: T('S6_05', 'Line two') - 0.1, shot: 's6_f_user', tab: 'n8nHome', tabs: ['odooSet', 'n8nHome'], url: url(CRED)},
    {t: T('S6_05', 'Line three') - 0.1, shot: 's6_f_pass', tab: 'n8nHome', tabs: ['odooSet', 'n8nHome'], url: url(CRED)},
    {t: T('S6_05', 'Line four') - 0.1, shot: 's6_f_dbright', tab: 'n8nHome', tabs: ['odooSet', 'n8nHome'], url: url(CRED)},
    {t: clickSave + 0.3, shot: 's6_saved', tab: 'n8nHome', tabs: ['odooSet', 'n8nHome'], url: url(CRED)},
    {t: T('S6_07') - 0.1, shot: 's6_error', tab: 'n8nHome', tabs: ['odooSet', 'n8nHome'], url: url(CRED)},
    {t: T('S6_08') - 0.1, shot: 's6_cabinet', tab: 'n8nHome', tabs: ['odooSet', 'n8nHome'], url: url(CRED)},
  ];
  const cards: CardS[] = [
    {a: T('S6_01', "Don't let the name scare you"), b: reload - 0.1, title: '"Developer mode"', icon: <Bug size={32} color={C.odoo} />, top: 300,
      body: 'Sounds scary, isn\'t. It changes no data, it just shows a few extra menus.'},
    {a: T('S6_03', 'to be sure') , b: tName - 0.3, title: 'BEGINNER MISTAKE', icon: <Lock size={32} color={C.red} />, accent: C.red, top: 700, width: 620,
      body: 'A password you never set? If you created the trial by signing in with your Odoo.com account, use that same Odoo.com password.'},
    {a: T('S6_03', 'shows this key once'), b: tN8n - 0.2, title: 'Shown exactly once', icon: <KeyRound size={32} color={C.amber} />, accent: C.amber, top: 640,
      body: 'Copy it, and go straight to n8n. Never into a notepad, chat or email.'},
    {a: T('S6_04', 'yellow note'), b: T('S6_05') - 0.2, title: 'That yellow note', icon: <TriangleAlert size={32} color={C.amber} />, accent: C.amber, top: 640, width: 620,
      body: 'Odoo will retire this connection method in 2027. It works fine for this course. Paid Odoo plans can use "Odoo API (API Key)".'},
    {a: T('S6_05', 'database is called'), b: T('S6_06') - 0.2, title: 'PRO TIP', icon: <Database size={32} color={C.green} />, accent: C.green, top: 120, width: 600,
      body: 'Not sure of your database name? Log in at odoo.com → "My Databases". The exact name is listed there.'},
  ];
  const odooHi = {color: C.green};
  return (
    <Section>
      <Flow tabs={['odooSet']} spans={spans}
        boxes={[
          {r: rr('odoo_settings_dev', 'devLink'), a: T('S6_01', 'click Activate the developer mode'), b: reload - 0.1},
          {r: rr('odoo_settings_debug', 'bug'), a: T('S6_01', 'little bug icon'), b: T('S6_02') - 0.2, pad: 10},
          {r: rr('odoo_user_menu', 'prefs'), a: T('S6_02', 'My Preferences'), b: clickPrefs + 0.1},
          {r: rr('odoo_prefs', 'securityTab'), a: T('S6_02', 'tab called'), b: clickSec + 0.1},
          {r: rr('s6_security', 'newKey'), a: T('S6_02', 'Create API Key'), b: clickNew + 0.2},
          {r: rr('s6_password', 'field'), a: T('S6_03', 'password first'), b: tName - 0.3},
          {r: rr('s6_described', 'name'), a: T('S6_03', 'n8n Stocky'), b: T('S6_03', 'Leave Scope') - 0.1},
          {r: rr('s6_described', 'rpc'), a: T('S6_03', 'Leave Scope'), b: T('S6_03', 'For Expires') - 0.1, pad: 8},
          {r: rr('s6_described', 'year'), a: T('S6_03', 'one year'), b: T('S6_03', 'Click Create Key') - 0.1, pad: 8},
          {r: rr('s6_described', 'create'), a: T('S6_03', 'Click Create Key'), b: tCreate + 0.2},
          {r: rr('s6_keyshown', 'key'), a: T('S6_03', 'shows this key once'), b: tN8n - 0.2, pad: 10},
          {r: rr('s6_n8n_search', 'option'), a: T('S6_04', 'Odoo API'), b: tForm - 0.3},
          {r: rr('s6_f_url', 'url'), a: T('S6_05', 'Line one'), b: T('S6_05', 'Line two') - 0.1},
          {r: rr('s6_f_user', 'user'), a: T('S6_05', 'Line two'), b: T('S6_05', 'Line three') - 0.1},
          {r: rr('s6_f_pass', 'pass'), a: T('S6_05', 'Line three'), b: T('S6_05', 'Line four') - 0.1},
          {r: rr('s6_f_dbright', 'db'), a: T('S6_05', 'Line four'), b: T('S6_06') - 0.2},
          {r: rr('s6_f_dbright', 'save'), a: T('S6_06', 'click Save'), b: clickSave + 0.2},
          {r: rr('s6_saved', 'banner'), a: T('S6_06', 'Connection tested successfully'), b: T('S6_07') - 0.2, ...odooHi, pad: 10},
          {r: {x: 572, y: 313, w: 380, h: 26}, a: T('S6_07'), b: T('S6_07', 'extra text') - 0.1, color: C.red, pad: 10},
          {r: rr('s6_error', 'url'), a: T('S6_07', 'extra text'), b: T('S6_07', 'a typo') - 0.1, color: C.red, pad: 4},
          {r: rr('s6_error', 'db'), a: T('S6_07', 'a typo'), b: T('S6_07', 'your password') - 0.1, color: C.red, pad: 4},
          {r: rr('s6_error', 'pass'), a: T('S6_07', 'your password'), b: T('S6_08') - 0.2, color: C.red, pad: 4},
          {r: rr('s6_cabinet', 'anth'), a: T('S6_08', 'A brain'), b: 1e9, pad: 4, color: C.green},
          {r: rr('s6_cabinet', 'odoo'), a: T('S6_08', 'a door to the ERP'), b: 1e9, pad: 4, color: C.green},
        ]}
        cursor={[
          {t: 0, x: 1300, y: 600},
          {t: clickDev, ...at('odoo_settings_dev', 'devLink'), click: true},
          {t: clickAvatar, ...at('odoo_settings_debug', 'avatar', -60), click: true},
          {t: clickPrefs, ...at('odoo_user_menu', 'prefs'), click: true},
          {t: clickSec, ...at('odoo_prefs', 'securityTab'), click: true},
          {t: clickNew, ...at('s6_security', 'newKey'), click: true},
          {t: T('S6_03', 'password first') + 0.6, ...at('s6_password', 'confirm'), click: true},
          {t: T('S6_03', 'one year') + 0.2, ...at('s6_described', 'year'), click: true},
          {t: tCreate, ...at('s6_described', 'create'), click: true},
          {t: T('S6_04', 'Odoo API') + 0.3, ...at('s6_n8n_search', 'option'), click: true},
          {t: T('S6_05', 'Line one') + 0.2, ...at('s6_f_url', 'url', -300)},
          {t: T('S6_05', 'Line two') + 0.2, ...at('s6_f_user', 'user', -300)},
          {t: T('S6_05', 'Line three') + 0.2, ...at('s6_f_pass', 'pass', -300)},
          {t: T('S6_05', 'Line four') + 0.2, ...at('s6_f_dbright', 'db', -300)},
          {t: clickSave, ...at('s6_f_dbright', 'save'), click: true},
          {t: T('S6_08') + 0.5, x: 1500, y: 800},
        ]}
        mags={[
          {shot: 'odoo_user_menu', r: {x: 1640, y: 40, w: 280, h: 300}, a: clickAvatar + 0.2, b: clickPrefs + 0.2, left: 120, top: 120, width: 520, pad: 4},
          {shot: 's6_password', r: {x: 650, y: 426, w: 620, h: 227}, a: clickNew + 0.4, b: tName - 0.3, left: 120, top: 140, width: 760, pad: 4},
          {shot: 's6_described', r: {x: 650, y: 388, w: 620, h: 303}, a: tName, b: tCreate + 0.3, left: 120, top: 140, width: 760, pad: 4},
          {shot: 's6_f_url', r: {x: 540, y: 370, w: 1000, h: 350}, a: T('S6_05', 'Line one'), b: T('S6_05', 'Line two') - 0.05, left: 230, top: 600, width: 1150, pad: 4},
          {shot: 's6_f_user', r: {x: 540, y: 370, w: 1000, h: 350}, a: T('S6_05', 'Line two'), b: T('S6_05', 'Line three') - 0.05, left: 230, top: 600, width: 1150, pad: 4},
          {shot: 's6_f_pass', r: {x: 540, y: 370, w: 1000, h: 350}, a: T('S6_05', 'Line three'), b: T('S6_05', 'Line four') - 0.05, left: 230, top: 600, width: 1150, pad: 4},
          {shot: 's6_f_dbright', r: {x: 540, y: 456, w: 1000, h: 350}, a: T('S6_05', 'Line four'), b: T('S6_06') - 0.2, left: 230, top: 600, width: 1150, pad: 4},
          {shot: 's6_keyshown', r: {x: 650, y: 252, w: 620, h: 200}, a: T('S6_03', 'shows this key once'), b: tN8n - 0.2, left: 120, top: 640, width: 760, pad: 4},
          {shot: 's6_error', r: {x: 556, y: 300, w: 980, h: 80}, a: T('S6_07') + 0.2, b: T('S6_08') - 0.2, left: 380, top: 120, width: 1100, pad: 4},
        ]}
        cards={cards}
      />
    </Section>
  );
};
