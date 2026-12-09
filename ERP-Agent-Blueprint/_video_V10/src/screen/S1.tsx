// Video 10 · Screen 1 — "Give Stocky Its Own Key Card" (real Odoo + n8n captures, 1 Dec 2026; admin login masked as Sarah).
import React from 'react';
import {FileWarning, KeyRound, Lock, ShieldCheck} from 'lucide-react';
import {C} from '../theme';
import {at, CardS, Flow, rr, Section, Span, useCues} from './kit5';
import {lock} from './tabs10';

export const S1: React.FC<{starts: Record<string, number>}> = ({starts}) => {
  const T = useCues(starts);
  const U = lock('brightleaf-supplies.odoo.com/odoo/users');
  const N = lock('brightleaf.app.n8n.cloud/home/credentials');
  const tAdmin = T('S1_01', 'administrator account'), tFine = T('S1_01', 'That was fine');
  const tDedicated = T('S1_02', "So let's create");
  const cNew = T('S1_03', 'click New') + 0.3, tName = T('S1_03', 'Name: Stocky Bot');
  const tRole = T('S1_04', 'First, the Role'), tSupply = T('S1_04', 'Then, under Supply Chain'), tElse = T('S1_04', 'Everything else');
  const cSave = T('S1_05') - 0.4, cGear = T('S1_05', 'gear menu') + 0.2, cChange = T('S1_05', 'Change Password') + 0.4, tOwn = T('S1_05', 'asks for my own');
  const cPurch = T('S1_06', 'In Purchase') + 0.2, tTick = T('S1_06', 'I tick'), tMin = T('S1_06', 'set the minimum'), cSave2 = T('S1_06', 'Now any order') - 0.2;
  const tPriv = T('S1_07', 'In a private window'), tLogin = T('S1_07', 'I log in as'), cAvatar = T('S1_07', 'click the avatar') + 0.2,
    cPrefs = T('S1_07', 'My Preferences') + 0.2, cSec = T('S1_07', 'Security,') + 0.2, cCreate = T('S1_07', 'Create API Key') + 0.3,
    tBotPw = T('S1_07', "asks for the bot's"), tKeyName = T('S1_07', 'then I name'), tExp = T('S1_07', 'notice the expiry'), cCreateKey = T('S1_07', 'Create Key, and') + 0.2;
  const tN0 = T('S1_08'), tNew = T('S1_08', 'create a new Odoo'), tUser = T('S1_08', "the bot's username"), tKey = T('S1_08', 'the new key'),
    tDb = T('S1_08', 'the same database'), tCall = T('S1_08', 'I call it'), cSaveN = T('S1_08', 'Save. Green') + 0.1, tEvery = T('S1_08', 'Every Stocky workflow');
  const tAsk = T('S1_09', 'I ask Stocky'), tCant = T('S1_09', "And it can't");
  const spans: Span[] = [
    {t: 0, shot: 's1_home', tab: 'oAdmin', url: lock('brightleaf-supplies.odoo.com/odoo')},
    {t: tFine, shot: 's1_n8n_admincred', tab: 'n8nC', url: N},
    {t: tDedicated, shot: 's1_users', tab: 'oAdmin', url: U},
    {t: cNew + 0.2, shot: 's1_new', tab: 'oAdmin', url: lock('brightleaf-supplies.odoo.com/odoo/users/new')},
    {t: tName + 0.4, shot: 's1_named', tab: 'oAdmin', url: lock('brightleaf-supplies.odoo.com/odoo/users/new')},
    {t: tRole + 0.3, shot: 's1_rights0', tab: 'oAdmin', url: lock('brightleaf-supplies.odoo.com/odoo/users/new')},
    {t: tRole + 0.75, shot: 's1_rights0b', tab: 'oAdmin', url: lock('brightleaf-supplies.odoo.com/odoo/users/new')},   // Role now on User (review 8 Dec)
    {t: tSupply + 0.3, shot: 's1_rights', tab: 'oAdmin', url: lock('brightleaf-supplies.odoo.com/odoo/users/new')},
    {t: tElse + 0.6, shot: 's1_rights_low', tab: 'oAdmin', url: lock('brightleaf-supplies.odoo.com/odoo/users/new')},
    {t: cSave + 0.3, shot: 's1_saved', tab: 'oAdmin', url: lock('brightleaf-supplies.odoo.com/odoo/users/5')},
    {t: cGear + 0.2, shot: 's1_gear', tab: 'oAdmin', url: lock('brightleaf-supplies.odoo.com/odoo/users/5')},
    {t: cChange + 0.2, shot: 's1_pw_confirm', tab: 'oAdmin', url: lock('brightleaf-supplies.odoo.com/odoo/users/5')},
    {t: T('S1_06') - 0.2, shot: 's1_po_cfgmenu', tab: 'oPurch', url: lock('brightleaf-supplies.odoo.com/odoo/purchase')},
    {t: cPurch + 0.3, shot: 's1_po_settings0', tab: 'oPurch', url: lock('brightleaf-supplies.odoo.com/odoo/action-466')},
    {t: tMin, shot: 's1_po_settings1', tab: 'oPurch', url: lock('brightleaf-supplies.odoo.com/odoo/action-466')},
    {t: cSave2 + 0.3, shot: 's1_po_settings2', tab: 'oPurch', url: lock('brightleaf-supplies.odoo.com/odoo/action-466')},
    {t: tPriv, shot: 's1_bot_login0', tab: 'oBot', tabs: ['oAdmin', 'oBot'], url: lock('brightleaf-supplies.odoo.com/web/login')},
    {t: tLogin + 0.6, shot: 's1_bot_login1', tab: 'oBot', tabs: ['oAdmin', 'oBot'], url: lock('brightleaf-supplies.odoo.com/web/login')},
    {t: tLogin + 1.8, shot: 's1_bot_home', tab: 'oBot', tabs: ['oAdmin', 'oBot'], url: lock('brightleaf-supplies.odoo.com/odoo')},
    {t: cAvatar + 0.2, shot: 's1_bot_menu', tab: 'oBot', tabs: ['oAdmin', 'oBot'], url: lock('brightleaf-supplies.odoo.com/odoo')},
    {t: cPrefs + 0.2, shot: 's1_prefs', tab: 'oBot', tabs: ['oAdmin', 'oBot'], url: lock('brightleaf-supplies.odoo.com/odoo')},
    {t: cSec + 0.2, shot: 's1_security', tab: 'oBot', tabs: ['oAdmin', 'oBot'], url: lock('brightleaf-supplies.odoo.com/odoo')},
    {t: cCreate + 0.2, shot: 's1_key_confirm1', tab: 'oBot', tabs: ['oAdmin', 'oBot'], url: lock('brightleaf-supplies.odoo.com/odoo')},
    {t: tKeyName + 0.2, shot: 's1_key_new1', tab: 'oBot', tabs: ['oAdmin', 'oBot'], url: lock('brightleaf-supplies.odoo.com/odoo')},
    {t: cCreateKey + 0.3, shot: 's1_key_shown', tab: 'oBot', tabs: ['oAdmin', 'oBot'], url: lock('brightleaf-supplies.odoo.com/odoo')},
    {t: tN0, shot: 's1_n8n_creds', tab: 'n8nC', url: N},
    {t: tNew + 0.4, shot: 's1_n8n_search', tab: 'n8nC', url: N},
    {t: tNew + 1.8, shot: 's1_n8n_form', tab: 'n8nC', url: N},
    {t: tUser, shot: 's1_n8n_f_user', tab: 'n8nC', url: N},
    {t: tKey, shot: 's1_n8n_f_pass', tab: 'n8nC', url: N},
    {t: tDb, shot: 's1_n8n_f_db', tab: 'n8nC', url: N},
    {t: tCall + 0.3, shot: 's1_n8n_named', tab: 'n8nC', url: N},
    {t: cSaveN + 0.4, shot: 's1_n8n_saved', tab: 'n8nC', url: N},
    {t: tEvery, shot: 's1_n8n_cabinet', tab: 'n8nC', url: N},
    {t: T('S1_09'), shot: 's1_chat_canvas', tab: 'n8nChat', url: lock('brightleaf.app.n8n.cloud/workflow/u413JeQfKx6eATIV')},
    {t: tAsk + 0.3, shot: 's1_chat_q0', tab: 'n8nChat', url: lock('brightleaf.app.n8n.cloud/workflow/u413JeQfKx6eATIV')},
    {t: tCant - 0.3, shot: 's1_chat_a0', tab: 'n8nChat', url: lock('brightleaf.app.n8n.cloud/workflow/u413JeQfKx6eATIV')},
  ];
  const cards: CardS[] = [
    {a: T('S1_01', 'hotel key card'), b: T('S1_02') - 0.2, title: 'An API key = a hotel key card', icon: <KeyRound size={32} color={C.amber} />, accent: C.amber, top: 640, right: -40, width: 470,
      body: 'It should open only the doors it needs. Stocky is still using the master key.'},
    {a: T('S1_03', 'Naming it'), b: T('S1_04') - 0.2, title: '"Created by Stocky Bot"', icon: <ShieldCheck size={32} color={C.green} />, accent: C.green, top: 560, right: -40, width: 460,
      body: 'Six months from now, anyone can see a machine made that RFQ, not Sarah.'},
    {a: T('S1_04', "It's in the lock"), b: cSave, title: 'BEGINNER MISTAKE', icon: <FileWarning size={32} color={C.red} />, accent: C.red, top: 150, right: -40, width: 460,
      body: <>Giving the bot <b>Administrator</b> "because it's easier". Start with the least access; add a right only when a real task needs it.</>},
    {a: T('S1_06', 'Two locks'), b: T('S1_07') - 0.3, title: 'Two locks on the same door', icon: <Lock size={32} color={C.green} />, accent: C.green, top: 600, right: -40, width: 460,
      body: 'Orders above $5,000 need a Purchase manager in Odoo, on top of Sarah\'s email approval.'},
  ];
  return (
    <Section>
      <Flow tabs={['oAdmin']} spans={spans}
        boxes={[
          {r: rr('s1_home', 'avatar'), a: tAdmin, b: tFine - 0.1, pad: 8},
          {r: rr('s1_n8n_admincred', 'user'), a: tFine + 0.4, b: tDedicated - 0.1},
          {r: {x: 254, y: 5, w: 141, h: 37}, a: T('S1_03', 'Users and Companies') - 0.1, b: T('S1_03', 'click New') - 0.6, pad: 4},   // top-bar menu (review 8 Dec)
          {r: rr('s1_users', 'new'), a: T('S1_03', 'click New') - 0.6, b: cNew + 0.1},
          {r: rr('s1_named', 'name'), a: tName + 0.4, b: T('S1_03', 'Naming it')},
          {r: rr('s1_named', 'login'), a: T('S1_03', 'Login'), b: T('S1_03', 'Naming it')},
          {r: rr('s1_rights0', 'roleUser'), a: tRole + 0.3, b: tSupply},
          {r: rr('s1_rights', 'purchase'), a: tSupply + 0.6, b: tElse},
          {r: rr('s1_rights', 'inventory'), a: T('S1_04', 'Inventory, User'), b: tElse},
          {r: rr('s1_gear', 'change'), a: T('S1_05', 'Change Password') - 0.4, b: cChange + 0.1},
          {r: rr('s1_pw_confirm', 'pw'), a: tOwn, b: T('S1_06') - 0.3},
          {r: rr('s1_po_settings0', 'box'), a: tTick, b: tMin},
          {r: rr('s1_po_settings1', 'amount'), a: tMin + 0.3, b: cSave2},
          {r: rr('s1_po_settings2', 'box'), a: cSave2 + 0.5, b: T('S1_07') - 0.3, color: C.green},
          {r: rr('s1_bot_login1', 'login'), a: tLogin + 0.6, b: tLogin + 1.7},
          {r: rr('s1_bot_menu', 'prefs'), a: T('S1_07', 'My Preferences') - 0.3, b: cPrefs + 0.1},
          {r: rr('s1_prefs', 'security'), a: T('S1_07', 'Security,') - 0.3, b: cSec + 0.1},
          {r: rr('s1_security', 'create'), a: T('S1_07', 'Create API Key') - 0.4, b: cCreate + 0.1},
          {r: rr('s1_key_confirm1', 'pw'), a: tBotPw, b: tKeyName},
          {r: rr('s1_key_new1', 'name'), a: tKeyName + 0.4, b: tExp},
          {r: rr('s1_key_new1', 'dur'), a: tExp, b: cCreateKey - 0.1, color: C.amber},
          {r: rr('s1_key_shown', 'key'), a: cCreateKey + 0.6, b: T('S1_08') - 0.2},
          {r: rr('s1_n8n_search', 'option'), a: tNew + 0.6, b: tNew + 1.7},
          {r: rr('s1_n8n_f_user', 'user'), a: tUser + 0.2, b: tKey},
          {r: rr('s1_n8n_f_pass', 'pass'), a: tKey + 0.2, b: tDb},
          {r: rr('s1_n8n_f_db', 'db'), a: tDb + 0.2, b: tCall},
          {r: rr('s1_n8n_named', 'name'), a: tCall + 0.3, b: cSaveN},
          {r: rr('s1_n8n_saved', 'banner'), a: cSaveN + 0.5, b: tEvery - 0.1, color: C.green, pad: 10},
          {r: rr('s1_n8n_cabinet', 'bot'), a: tEvery + 0.3, b: T('S1_09') - 0.2, pad: 6},
          {r: {x: 1225, y: 285, w: 90, h: 100}, a: tCant + 0.4, b: 1e9, color: C.red, pad: 6},
          {r: {x: 1655, y: 510, w: 220, h: 385}, a: T('S1_09', 'the door is locked') - 0.6, b: 1e9, color: C.red, pad: 4},
          {r: {x: 78, y: 858, w: 440, h: 70}, a: T('S1_09', 'Odoo says no'), b: 1e9, color: C.green, pad: 4},
        ]}
        cursor={[
          {t: 0, x: 1300, y: 600},
          {t: tAdmin, ...at('s1_home', 'avatar', -40, 30)},
          {t: cNew, ...at('s1_users', 'new'), click: true},
          {t: tName, ...at('s1_new', 'name'), click: true},
          {t: tRole, ...at('s1_rights0', 'roleUser'), click: true},
          {t: tSupply + 0.4, ...at('s1_rights', 'purchase'), click: true},
          {t: T('S1_04', 'Inventory, User'), ...at('s1_rights', 'inventory'), click: true},
          {t: cSave, x: 98, y: 77, click: true},
          {t: cGear, ...at('s1_saved', 'gear'), click: true},
          {t: cChange, ...at('s1_gear', 'change'), click: true},
          {t: cPurch, ...at('s1_po_cfgmenu', 'settings'), click: true},
          {t: tTick, x: 250, y: 178, click: true},
          {t: tMin + 0.2, ...at('s1_po_settings1', 'amount'), click: true},
          {t: cSave2, x: 42, y: 70, click: true},
          {t: tLogin + 1.2, ...at('s1_bot_login1', 'btn'), click: true},
          {t: cAvatar, ...at('s1_bot_home', 'avatar'), click: true},
          {t: cPrefs, ...at('s1_bot_menu', 'prefs'), click: true},
          {t: cSec, ...at('s1_prefs', 'security'), click: true},
          {t: cCreate, ...at('s1_security', 'create'), click: true},
          {t: cCreateKey, ...at('s1_key_new1', 'gen'), click: true},
          {t: tNew, x: 1470, y: 40, click: true},
          {t: tNew + 1.2, ...at('s1_n8n_search', 'option'), click: true},
          {t: tUser, ...at('s1_n8n_f_user', 'user'), click: true},
          {t: tKey, ...at('s1_n8n_f_pass', 'pass'), click: true},
          {t: tDb, ...at('s1_n8n_f_db', 'db'), click: true},
          {t: cSaveN, ...at('s1_n8n_named', 'save'), click: true},
          {t: tAsk, ...at('s1_chat_q0', 'input'), click: true},
          {t: tCant + 0.5, x: 700, y: 760},
        ]}
        cards={cards}
        banners={[{a: T('S1_02') + 0.3, b: tDedicated, text: <>Least privilege = give the agent <span style={{color: C.hi}}>ONLY</span> the access it needs to do its job. Nothing more.</>}]}
      />
    </Section>
  );
};
