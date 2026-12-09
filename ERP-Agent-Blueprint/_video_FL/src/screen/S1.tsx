// Video 5 · Screen 1 — "Create Your n8n Cloud Account" (real n8n.io + sign-up form, unsubmitted; the steps behind the
// e-mail confirmation are drawn, matching n8n's sign-up style; the Overview is the real one with the list emptied).
import React from 'react';
import {useCurrentFrame} from 'remotion';
import {Globe, MailCheck, Server, Sparkles} from 'lucide-react';
import {C, FPS, INTER} from '../theme';
import {typed} from './kit';
import {at, CardS, Flow, rr, Section, Span, useCues} from './kit5';

const PINK = '#EA4B71';
const n8nUrl = (path: string) => <>🔒&nbsp;&nbsp;{path}</>;

/** Drawn n8n sign-up step (white card on n8n's light grey, pink primary button). */
const N8nStep: React.FC<{title: string; sub: string; children: React.ReactNode; button: string}> = ({title, sub, children, button}) => (
  <div style={{position: 'absolute', inset: 0, background: '#F5F5F5', fontFamily: INTER, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
    <div style={{position: 'absolute', left: 40, top: 26, display: 'flex', alignItems: 'center', gap: 10, fontSize: 26, fontWeight: 800, color: '#101330'}}>
      <span style={{color: PINK, letterSpacing: -2}}>-○-○</span> n8n
    </div>
    <div style={{width: 560, padding: '40px 44px', borderRadius: 14, background: C.white, boxShadow: '0 2px 10px rgba(0,0,0,0.08)'}}>
      <div style={{fontSize: 30, fontWeight: 700, color: '#101330'}}>{title}</div>
      <div style={{fontSize: 18, color: '#555', marginTop: 8, marginBottom: 26}}>{sub}</div>
      {children}
      <div style={{marginTop: 26, height: 52, borderRadius: 26, background: PINK, color: C.white, fontSize: 20, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{button}</div>
    </div>
  </div>
);
const Field: React.FC<{label: string; value: string; suffix?: string; caret?: boolean}> = ({label, value, suffix, caret}) => {
  const f = useCurrentFrame();
  return (
    <div style={{marginBottom: 16}}>
      <div style={{fontSize: 16, fontWeight: 600, color: '#333', marginBottom: 6}}>{label}</div>
      <div style={{height: 50, borderRadius: 8, border: `2px solid ${caret ? PINK : '#D9D9D9'}`, display: 'flex', alignItems: 'center', padding: '0 14px', fontSize: 20, color: '#111'}}>
        {value}{caret && <span style={{width: 2, height: 24, background: '#111', marginLeft: 1, opacity: Math.floor(f / 15) % 2 ? 0 : 1}} />}
        {suffix && <span style={{color: '#888'}}>{suffix}</span>}
      </div>
    </div>
  );
};
const Chip: React.FC<{t: string; on?: boolean}> = ({t, on}) => (
  <span style={{display: 'inline-block', padding: '10px 18px', margin: '0 10px 10px 0', borderRadius: 22, fontSize: 18, fontWeight: 600,
    border: `2px solid ${on ? PINK : '#D9D9D9'}`, background: on ? '#FDECF1' : C.white, color: on ? PINK : '#333'}}>{t}</span>
);

export const S1: React.FC<{starts: Record<string, number>}> = ({starts}) => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const T = useCues(starts);
  const tAcct = T('S1_03'), tSurvey = T('S1_04'), tMail = T('S1_05'), tLand = T('S1_05', 'you land here');
  const acct = typed('brightleaf', T('S1_03', "I'll type") + 0.4, t, 12);

  const spans: Span[] = [
    {t: 0, shot: 's1_home', tab: 'n8nio', url: n8nUrl('n8n.io')},
    {t: T('S1_02') - 0.2, shot: 's1_register_filled', tab: 'n8nreg', url: n8nUrl('app.n8n.cloud/register')},
    {t: tAcct - 0.2, tab: 'n8nreg', url: n8nUrl('app.n8n.cloud/register/account'), page: (
      <N8nStep title="Choose your account name" sub="This becomes your n8n web address." button="Continue">
        <Field label="Account name" value={acct} caret={acct.length < 10} />
        <div style={{fontSize: 18, color: '#555'}}>Your address: <b style={{color: '#101330'}}>{acct || '…'}.app.n8n.cloud</b></div>
      </N8nStep>
    )},
    {t: tSurvey - 0.2, tab: 'n8nreg', url: n8nUrl('app.n8n.cloud/register/about-you'), page: (
      <N8nStep title="Tell us about you" sub="So n8n can suggest the right templates." button="Get started">
        <div style={{fontSize: 17, fontWeight: 600, color: '#333', marginBottom: 10}}>What's your role?</div>
        <div><Chip t="Engineering" /><Chip t="Operations" on={t >= T('S1_04', 'Operations')} /><Chip t="Sales" /><Chip t="IT" /></div>
        <div style={{fontSize: 17, fontWeight: 600, color: '#333', margin: '16px 0 10px'}}>What do you want to automate?</div>
        <div><Chip t="Supply chain / inventory" on={t >= T('S1_04', 'Operations') + 0.8} /><Chip t="Marketing" /><Chip t="Support" /></div>
      </N8nStep>
    )},
    {t: tMail - 0.2, tab: 'mail', url: n8nUrl('mail.brightleafsupplies.com/inbox'), page: (
      <div style={{position: 'absolute', inset: 0, background: '#F1F5F9', fontFamily: INTER, padding: '70px 260px', boxSizing: 'border-box'}}>
        <div style={{background: C.white, borderRadius: 16, padding: '36px 44px', boxShadow: '0 2px 10px rgba(0,0,0,0.08)'}}>
          <div style={{fontSize: 18, color: '#64748B'}}>From: n8n &lt;notifications@n8n.io&gt; · To: sarah.mitchell@brightleafsupplies.com</div>
          <div style={{fontSize: 34, fontWeight: 800, color: '#101330', margin: '14px 0 20px'}}>Confirm your email address</div>
          <div style={{fontSize: 22, color: '#333', lineHeight: 1.5}}>Hi Sarah, welcome to n8n! Click below to confirm your email and open your workspace at <b>brightleaf.app.n8n.cloud</b>.</div>
          <div style={{marginTop: 30, display: 'inline-block', padding: '16px 34px', borderRadius: 26, background: PINK, color: C.white, fontSize: 22, fontWeight: 700}}>Confirm email</div>
        </div>
      </div>
    )},
    {t: tLand, shot: 's1_overview', tab: 'n8nHome', url: n8nUrl('brightleaf.app.n8n.cloud/home/workflows')},
  ];
  const cards: CardS[] = [
    {a: T('S1_01', 'nodemation'), b: T('S1_01', 'come back'), title: 'n8n = "nodemation"', icon: <Sparkles size={32} color={PINK} />,
      body: 'It automates work with little building blocks called nodes.'},
    {a: T('S1_03', 'Write that address down'), b: T('S1_04') - 0.2, title: 'Write it down', icon: <Globe size={32} color={C.blue} />,
      body: <><b style={{color: C.navy}}>brightleaf.app.n8n.cloud</b><br />is where you log in from now on.</>},
    {a: T('S1_04', 'Then click through') - 0.2, b: T('S1_05') - 0.2, title: 'PRO TIP: no self-hosting needed', icon: <Server size={32} color={C.green} />, accent: C.green,
      body: 'You may read that n8n can run on your own server. Optional. The cloud version does everything this course needs.'},
    {a: T('S1_05', 'Check your inbox'), b: tLand - 0.1, title: 'Use an inbox you check', icon: <MailCheck size={32} color={C.blue} />, top: 620,
      body: 'n8n sends a confirmation link before you can log in.'},
    {a: T('S1_05', 'Make.com'), b: 1e9, title: 'Why n8n?', icon: <Sparkles size={32} color={PINK} />, top: 640,
      body: 'Make.com does a similar job. n8n\'s AI Agent block is the friendliest for beginners.'},
  ];
  const cta = rr('s1_home', 'cta'), submit = rr('s1_register_filled', 'submit');
  return (
    <Section>
      <Flow tabs={['n8nio']} spans={spans}
        boxes={[
          {r: cta, a: T('S1_01', 'Get started for free'), b: T('S1_02') - 0.3},
          {r: rr('s1_register_filled', 'email'), a: T('S1_02', 'work email'), b: T('S1_02', 'click Continue')},
          {r: submit, a: T('S1_02', 'click Continue'), b: tAcct - 0.3},
        ]}
        cursor={[
          {t: 0, x: 1300, y: 500},
          {t: T('S1_01', 'Get started for free'), ...at('s1_home', 'cta'), click: true},
          {t: T('S1_02', 'work email'), ...at('s1_register_filled', 'email')},
          {t: T('S1_02', 'click Continue'), ...at('s1_register_filled', 'submit'), click: true},
          {t: T('S1_03') + 1.5, x: 960, y: 520},
          {t: T('S1_04', 'Operations') - 0.1, x: 900, y: 495, click: true},
          {t: T('S1_05', 'click the confirmation link'), x: 520, y: 470, click: true},
          {t: tLand + 1.2, x: 1500, y: 700},
        ]}
        covers={[{a: tLand - 0.1, b: 1e9, r: {x: 380, y: 340, w: 1200, h: 230}, kind: 'solid', color: '#FAFAFA'}]}
        cards={cards}
        banners={[{a: T('S1_02', 'fourteen days') - 0.3, b: tAcct - 0.3, text: <>n8n = your workflow builder · <span style={{color: C.hi}}>free 14-day trial, no credit card needed</span></>}]}
      />
    </Section>
  );
};
