// Video 5 · Screen 3 — "Get Your AI Brain's Key and Set a Spending Limit" (Claude Console, platform.claude.com, 27 Nov 2026).
// Account owner masked as Sarah Mitchell / BrightLeaf Supplies; billing block blurred; nothing bought; key masked.
import React from 'react';
import {useCurrentFrame} from 'remotion';
import {Building2, CalendarClock, CreditCard, MessageSquareOff, ShieldCheck, Sparkles, User} from 'lucide-react';
import {C, FPS, INTER} from '../theme';
import {at, CardS, Flow, rr, Section, Span, useCues} from './kit5';

const url = (p: string) => <>🔒&nbsp;&nbsp;{p}</>;

/** Drawn first-run question of the Claude Console ("How will you use the Claude API?"), as seen during sign-up. */
const UseChoice: React.FC<{pick: number}> = ({pick}) => (
  <div style={{position: 'absolute', inset: 0, background: '#FAF9F5', fontFamily: INTER, display: 'flex', flexDirection: 'column', alignItems: 'center', paddingTop: 70}}>
    <div style={{fontSize: 34, fontWeight: 500, color: '#141413', fontFamily: 'Georgia, serif'}}>Claude Console</div>
    <div style={{fontSize: 34, fontWeight: 600, color: '#141413', marginTop: 170}}>How will you use the Claude API?</div>
    <div style={{fontSize: 20, color: '#555', marginTop: 12}}>Claude Console is for building with the API — keys, usage, and billing.</div>
    <div style={{display: 'flex', gap: 30, marginTop: 50}}>
      {[{t: 'Individual', s: 'Build and experiment on your own. Manage your own API keys and billing.', I: User},
        {t: 'Organization', s: 'Invite teammates, share API access, and manage billing centrally.', I: Building2}].map((o, i) => (
        <div key={o.t} style={{width: 470, height: 300, borderRadius: 16, background: C.white, border: `3px solid ${pick === i ? '#D97757' : '#E8E6DC'}`,
          display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 14, padding: 30, boxSizing: 'border-box'}}>
          <o.I size={64} color="#141413" strokeWidth={1.4} />
          <div style={{fontSize: 26, fontWeight: 600, color: '#141413'}}>{o.t}</div>
          <div style={{fontSize: 19, color: '#555', textAlign: 'center', lineHeight: 1.4}}>{o.s}</div>
        </div>
      ))}
    </div>
  </div>
);

export const S3: React.FC<{starts: Record<string, number>}> = ({starts}) => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const T = useCues(starts);
  const tUse = T('S3_02'), pickInd = T('S3_02', 'Pick Individual');
  const tCredits = T('S3_03', 'On the Buy credits page');
  const tBilling = T('S3_03', 'Later, under Spending');
  const tLimits = T('S3_04', 'open Spend limits');
  const tLimitDlg = T('S3_04', 'ten dollars');
  const tAlertDlg = T('S3_04', 'alert at five');
  const tKeys = T('S3_05', 'Click Keys');
  const tChoice = T('S3_05', 'Claude first asks') ;
  const tName = T('S3_05', 'Give the key a name');
  const tNamed = T('S3_05', "I'll call it");
  const tShown = T('S3_05', "And here's your key");
  const spans: Span[] = [
    {t: 0, shot: 'c3_login', tab: 'console', url: url('platform.claude.com/login')},
    {t: tUse - 0.2, tab: 'console', url: url('platform.claude.com/create'), page: <UseChoice pick={t >= pickInd + 0.3 ? 0 : -1} />},
    {t: T('S3_03') - 0.2, shot: 'c3_dashboard', tab: 'console', url: url('platform.claude.com/dashboard')},
    {t: tCredits, shot: 'c3_credits5', tab: 'console', url: url('platform.claude.com/create/credits')},
    {t: tBilling, shot: 'c3_billing', tab: 'console', url: url('platform.claude.com/settings/billing')},
    {t: tLimits, shot: 'c3_limits', tab: 'console', url: url('platform.claude.com/settings/spend-limits')},
    {t: tLimitDlg - 0.3, shot: 'c3_limit_dialog', tab: 'console', url: url('platform.claude.com/settings/spend-limits')},
    {t: tAlertDlg - 0.3, shot: 'c3_alert_dialog', tab: 'console', url: url('platform.claude.com/settings/spend-limits')},
    {t: tKeys, shot: 'c3_keys', tab: 'console', url: url('platform.claude.com/settings/keys')},
    {t: tChoice, shot: 'c3_keychoice', tab: 'console', url: url('platform.claude.com/settings/keys')},
    {t: tName, shot: 'c3_keydialog', tab: 'console', url: url('platform.claude.com/settings/keys')},
    {t: tNamed + 0.6, shot: 'c3_keynamed', tab: 'console', url: url('platform.claude.com/settings/keys')},
    {t: tShown - 0.3, shot: 'c3_keyshown', tab: 'console', url: url('platform.claude.com/settings/keys')},
  ];
  const cards: CardS[] = [
    {a: T('S3_01', 'This is the Claude Console'), b: T('S3_02') - 0.2, title: 'Console ≠ Claude chat', icon: <Sparkles size={32} color="#D97757" />, top: 640,
      body: 'platform.claude.com is the developer side: keys, usage and billing.'},
    {a: T('S3_02', 'Then add your name'), b: T('S3_03') - 0.2, title: 'BEGINNER MISTAKE', icon: <MessageSquareOff size={32} color={C.red} />, accent: C.red, top: 720, width: 640,
      body: 'Claude Pro or ChatGPT Plus is for chatting on the website. It does NOT include API usage: that\'s billed separately, pay-as-you-go.'},
    {a: T('S3_03', 'auto reload'), b: tBilling - 0.1, title: 'Auto reload: OFF', icon: <ShieldCheck size={32} color={C.green} />, accent: C.green, top: 500,
      body: 'When the $5 is used up, Claude simply stops. No surprise charges.'},
    {a: T('S3_05', 'thirty days'), b: tShown - 0.4, title: 'Keys expire', icon: <CalendarClock size={32} color={C.amber} />, accent: C.amber, top: 640,
      body: 'Default: 30 days. Note the date in your Credentials Safety Log.'},
  ];
  const billingBlur = {x: 405, y: 470, w: 590, h: 490};
  return (
    <Section>
      <Flow tabs={['console']} spans={spans}
        covers={[{a: tCredits - 0.1, b: tBilling + 0.1, r: billingBlur, kind: 'blur', label: 'Billing address & card (blurred)'}]}
        boxes={[
          {r: rr('c3_login', 'google'), a: T('S3_01', 'Sign in with Google'), b: T('S3_02') - 0.2},
          {r: {x: 465, y: 504, w: 470, h: 300}, a: pickInd, b: T('S3_02', 'or Organization'), pad: 6},
          {r: rr('c3_dashboard', 'credits'), a: T('S3_03', 'add a little money'), b: tCredits - 0.1, pad: 14},
          {r: rr('c3_credits5', 'five'), a: T('S3_03', 'five dollars'), b: T('S3_03', 'auto reload') - 0.1},
          {r: rr('c3_billing', 'off'), a: T('S3_03', 'auto reload is off'), b: T('S3_04') - 0.2},
          {r: rr('c3_limits', 'monthly'), a: T('S3_04', 'monthly spending limit'), b: tLimitDlg - 0.4},
          {r: rr('c3_limit_dialog', 'input'), a: tLimitDlg, b: tAlertDlg - 0.4},
          {r: rr('c3_alert_dialog', 'input'), a: tAlertDlg, b: T('S3_05') - 0.2},
          {r: rr('c3_keys', 'create'), a: T('S3_05', 'Create key'), b: tChoice - 0.1},
          {r: {x: 965, y: 585, w: 300, h: 160}, a: T('S3_05', 'Somewhere else'), b: tName - 0.1, pad: 6},
          {r: rr('c3_keynamed', 'name'), a: tNamed, b: T('S3_05', 'New keys expire') - 0.1},
          {r: {x: 711, y: 455, w: 488, h: 32}, a: T('S3_05', 'New keys expire'), b: T('S3_05', 'Click Create key') - 0.1},
          {r: rr('c3_keynamed', 'add'), a: T('S3_05', 'Click Create key'), b: tShown - 0.3},
          {r: rr('c3_keyshown', 'key'), a: T('S3_05', 'It starts with'), b: T('S3_05', 'Read this message') - 0.1},
          {r: {x: 707, y: 500, w: 496, h: 30}, a: T('S3_05', 'Read this message'), b: T('S3_06') - 0.1},
          {r: rr('c3_keyshown', 'copy'), a: T('S3_06', 'Copy key'), b: 1e9},
        ]}
        cursor={[
          {t: 0, x: 1300, y: 300},
          {t: T('S3_01', 'Sign in with Google'), ...at('c3_login', 'google')},
          {t: pickInd + 0.3, x: 700, y: 650, click: true},
          {t: T('S3_03', 'add a little money'), ...at('c3_dashboard', 'credits')},
          {t: T('S3_03', 'five dollars'), ...at('c3_credits5', 'five'), click: true},
          {t: tBilling + 0.4, ...at('c3_billing', 'off')},
          {t: tLimits + 0.4, ...at('c3_limits', 'adjust'), click: true},
          {t: tAlertDlg - 0.6, ...at('c3_limits', 'edit'), click: true},
          {t: tKeys + 0.5, ...at('c3_keys', 'create'), click: true},
          {t: T('S3_05', 'Somewhere else') + 0.3, x: 1110, y: 660, click: true},
          {t: tNamed, ...at('c3_keynamed', 'name'), click: true},
          {t: T('S3_05', 'Click Create key') + 0.2, ...at('c3_keynamed', 'add'), click: true},
          {t: T('S3_06', 'Copy key') + 0.2, ...at('c3_keyshown', 'copy'), click: true},
        ]}
        mags={[
          {shot: 'c3_limit_dialog', r: {x: 695, y: 453, w: 520, h: 174}, a: tLimitDlg, b: tAlertDlg - 0.3, left: 120, top: 560, width: 720, pad: 4},
          {shot: 'c3_alert_dialog', r: {x: 695, y: 413, w: 520, h: 254}, a: tAlertDlg, b: T('S3_05') - 0.2, left: 120, top: 470, width: 720, pad: 4},
          {shot: 'c3_keychoice', r: {x: 695, y: 317, w: 520, h: 446}, a: tChoice + 0.3, b: tName - 0.1, left: 120, top: 120, width: 560, pad: 4},
          {shot: 'c3_keynamed', r: {x: 695, y: 327, w: 520, h: 425}, a: tNamed + 0.6, b: tShown - 0.4, left: 120, top: 120, width: 560, pad: 4},
          {shot: 'c3_keyshown', r: {x: 695, y: 428, w: 520, h: 223}, a: T('S3_05', 'It starts with'), b: T('S3_06') - 0.1, left: 150, top: 560, width: 700, pad: 4},
        ]}
        cards={cards}
        banners={[{a: T('S3_04', 'safety rail'), b: T('S3_05') - 0.2, text: <><CreditCard size={30} style={{verticalAlign: -5, color: C.hi}} /> Safety rail: prepaid credits + auto reload OFF + monthly limit + email alert</>}]}
      />
    </Section>
  );
};
