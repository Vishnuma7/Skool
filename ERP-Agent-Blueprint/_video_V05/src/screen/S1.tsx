// Video 5 · Screen 1 — "Create Your n8n Cloud Account" (real n8n.io + sign-up form, unsubmitted; the steps behind the
// e-mail confirmation are drawn, matching n8n's sign-up style; the Overview is the real one with the list emptied).
import React from 'react';
import {Img, staticFile, useCurrentFrame} from 'remotion';
import {loadFont as loadRoboto} from '@remotion/google-fonts/Roboto';
import {Globe, MailCheck, Server, Sparkles} from 'lucide-react';
import {C, FPS, INTER} from '../theme';
import {typed} from './kit';
import {at, CardS, Flow, rr, Section, Span, useCues} from './kit5';

const PINK = '#EA4B71';
const {fontFamily: ROBOTO} = loadRoboto('normal', {weights: ['400', '500', '700'], subsets: ['latin']});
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


/** Fresh n8n account: the Overview list is empty (real list painted over), here and in Screens 2 and 4. */
export const EMPTY_LIST = {x: 380, y: 340, w: 1200, h: 230};

/** Ghost "recipe cards" that will fill the list over the next videos (dashed, n8n row style). */
const FutureCards: React.FC<{t: number; at: number[]}> = ({t, at: ts}) => {
  const rows = [
    {name: 'Stocky: read stock', sub: 'Reads live stock levels from Odoo', icon: '📦'},
    {name: 'Stocky: draft purchase orders', sub: 'Drafts the PO, waits for your approval', icon: '🧾'},
    {name: 'Stocky: Monday report', sub: 'Emails the weekly stock report', icon: '📊'},
  ];
  return (
    <div style={{position: 'absolute', left: 400, top: 350, width: 1160, fontFamily: INTER}}>
      {rows.map((r, i) => {
        const p = Math.max(0, Math.min(1, (t - ts[i]) / 0.35));
        return (
          <div key={r.name} style={{height: 62, marginBottom: 12, borderRadius: 10, border: '2px dashed #C7CBD3', background: '#FFFFFF', display: 'flex', alignItems: 'center', gap: 16, padding: '0 20px',
            opacity: p, transform: `translateY(${(1 - p) * 16}px)`}}>
            <div style={{fontSize: 26}}>{r.icon}</div>
            <div style={{flex: 1}}>
              <div style={{fontSize: 18, fontWeight: 700, color: '#2D2E2E'}}>{r.name}</div>
              <div style={{fontSize: 14, color: '#7D7E81'}}>{r.sub}</div>
            </div>
            <div style={{fontSize: 14, fontWeight: 700, color: PINK, padding: '4px 12px', borderRadius: 12, background: '#FDECF1'}}>coming soon</div>
          </div>
        );
      })}
    </div>
  );
};

/** Gmail-style mailbox (v3 review: the plain webmail looked fake). Sarah's inbox shows ONLY the n8n email; then the opened
 *  email in n8n's own template. Page px; the Confirm button position is fixed (BTN) so the cursor clicks it. */
const G = {bg: '#F6F8FC', text: '#1F1F1F', grey: '#444746', soft: '#5E5E5E', line: '#E1E3E1', pill: '#E9EEF6', nav: '#D3E3FD', compose: '#C2E7FF'};
const ROW_Y = 188;                                  // centre of the n8n row in the inbox list
const BTN = {x: 950, y: 510, w: 260, h: 54};         // "Confirm email" in the opened email
const GIco: React.FC<{d: string; size?: number; color?: string}> = ({d, size = 24, color = G.grey}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{flexShrink: 0}}><path d={d} fill={color} /></svg>
);
const IC = {
  menu: 'M3 18h18v-2H3v2zm0-5h18v-2H3v2zm0-7v2h18V6H3z',
  search: 'M15.5 14h-.79l-.28-.27A6.47 6.47 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z',
  tune: 'M3 17v2h6v-2H3zM3 5v2h10V5H3zm10 16v-2h8v-2h-8v-2h-2v6h2zM7 9v2H3v2h4v2h2V9H7zm14 4v-2H11v2h10zm-6-4h2V7h4V5h-4V3h-2v6z',
  help: 'M11 18h2v-2h-2v2zm1-16C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm0-14c-2.21 0-4 1.79-4 4h2c0-1.1.9-2 2-2s2 .9 2 2c0 2-3 1.75-3 5h2c0-2.25 3-2.5 3-5 0-2.21-1.79-4-4-4z',
  gear: 'M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58a.49.49 0 0 0 .12-.61l-1.92-3.32a.49.49 0 0 0-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54a.484.484 0 0 0-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96a.49.49 0 0 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.05.3-.09.63-.09.94s.02.64.07.94l-2.03 1.58a.49.49 0 0 0-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z',
  apps: 'M6 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm6 12c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm-6 0c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0-6c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm6 0c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm4-8c0 1.1.9 2 2 2s2-.9 2-2-.9-2-2-2-2 .9-2 2zm-4 2c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm6 6c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 6c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2z',
  pencil: 'M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04a.996.996 0 0 0 0-1.41l-2.34-2.34a.996.996 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z',
  inbox: 'M19 3H4.99C3.88 3 3 3.9 3 5l.01 14c0 1.1.88 2 1.99 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 12h-4c0 1.66-1.35 3-3 3s-3-1.34-3-3H4.99V5H19v10z',
  star: 'M22 9.24l-7.19-.62L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21 12 17.27 18.18 21l-1.63-7.03L22 9.24zM12 15.4l-3.76 2.27 1-4.28-3.32-2.88 4.38-.38L12 6.1l1.71 4.04 4.38.38-3.32 2.88 1 4.28L12 15.4z',
  clock: 'M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67z',
  send: 'M2.01 21L23 12 2.01 3 2 10l15 2-15 2z',
  draft: 'M14 2H6c-1.1 0-1.99.9-1.99 2L4 20c0 1.1.89 2 1.99 2H18c1.1 0 2-.9 2-2V8l-6-6zM6 20V4h7v5h5v11H6z',
  down: 'M7 10l5 5 5-5z',
  box: 'M19 5v14H5V5h14m0-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2z',
  refresh: 'M17.65 6.35A7.958 7.958 0 0 0 12 4c-4.42 0-7.99 3.58-7.99 8s3.57 8 7.99 8c3.73 0 6.84-2.55 7.73-6h-2.08A5.99 5.99 0 0 1 12 18c-3.31 0-6-2.69-6-6s2.69-6 6-6c1.66 0 3.14.69 4.22 1.78L13 11h7V4l-2.35 2.35z',
  more: 'M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z',
  back: 'M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z',
  archive: 'M20.54 5.23l-1.39-1.68C18.88 3.21 18.47 3 18 3H6c-.47 0-.88.21-1.16.55L3.46 5.23C3.17 5.57 3 6.02 3 6.5V19c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V6.5c0-.48-.17-.93-.46-1.27zM12 17.5L6.5 12H10v-2h4v2h3.5L12 17.5zM5.12 5l.81-1h12l.94 1H5.12z',
  trash: 'M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z',
  reply: 'M10 9V5l-7 7 7 7v-4.1c5 0 8.5 1.6 11 5.1-1-5-4-10-11-11z',
  people: 'M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z',
  tag: 'M21.41 11.58l-9-9C12.05 2.22 11.55 2 11 2H4c-1.1 0-2 .9-2 2v7c0 .55.22 1.05.59 1.42l9 9c.36.36.86.58 1.41.58.55 0 1.05-.22 1.41-.59l7-7c.37-.36.59-.86.59-1.41 0-.55-.23-1.06-.59-1.42zM5.5 7C4.67 7 4 6.33 4 5.5S4.67 4 5.5 4 7 4.67 7 5.5 6.33 7 5.5 7z',
};
const N8nMark: React.FC<{size?: number}> = ({size = 40}) => <Img src={staticFile('logos/n8n_mark.svg')} style={{width: size, height: size, objectFit: 'contain'}} />;

const Mailbox: React.FC<{open: boolean; hover?: boolean; pressed?: boolean}> = ({open, hover, pressed}) => (
  <div style={{position: 'absolute', inset: 0, background: G.bg, fontFamily: ROBOTO, color: G.text}}>
    {/* top bar */}
    <div style={{position: 'absolute', left: 0, top: 0, right: 0, height: 64, display: 'flex', alignItems: 'center'}}>
      <div style={{width: 64, display: 'flex', justifyContent: 'center'}}><GIco d={IC.menu} /></div>
      <Img src={staticFile('logos/gmail.svg')} style={{height: 30, marginRight: 10}} />
      <span style={{fontSize: 22, color: G.soft, width: 160}}>Gmail</span>
      <div style={{width: 720, height: 48, borderRadius: 24, background: G.pill, display: 'flex', alignItems: 'center', gap: 16, padding: '0 16px', boxSizing: 'border-box', fontSize: 16, color: G.grey}}>
        <GIco d={IC.search} /><span style={{flex: 1}}>Search mail</span><GIco d={IC.tune} />
      </div>
      <div style={{flex: 1}} />
      <div style={{display: 'flex', alignItems: 'center', gap: 22, marginRight: 22}}>
        <GIco d={IC.help} /><GIco d={IC.gear} /><GIco d={IC.apps} />
        <div style={{width: 34, height: 34, borderRadius: 17, background: '#0B57D0', color: '#fff', fontSize: 16, fontWeight: 500, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>S</div>
      </div>
    </div>
    {/* left navigation */}
    <div style={{position: 'absolute', left: 0, top: 64, width: 256}}>
      <div style={{marginLeft: 8, marginTop: 8, width: 140, height: 56, borderRadius: 16, background: G.compose, display: 'flex', alignItems: 'center', gap: 12, padding: '0 20px', boxSizing: 'border-box',
        fontSize: 15, fontWeight: 500}}><GIco d={IC.pencil} color={G.text} />Compose</div>
      <div style={{marginTop: 16}}>
        {[['Inbox', IC.inbox, open ? '' : '1'], ['Starred', IC.star, ''], ['Snoozed', IC.clock, ''], ['Sent', IC.send, ''], ['Drafts', IC.draft, ''], ['More', IC.down, '']].map(([n, d, c], i) => (
          <div key={n} style={{height: 32, width: 240, borderRadius: '0 16px 16px 0', paddingLeft: 26, paddingRight: 14, boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: 18,
            fontSize: 14, fontWeight: i === 0 ? 700 : 400, background: i === 0 ? G.nav : 'transparent', color: i === 0 ? '#001D35' : G.text}}>
            <GIco d={d} size={20} color={i === 0 ? '#001D35' : G.grey} /><span style={{flex: 1}}>{n}</span><span style={{fontSize: 12}}>{c}</span>
          </div>
        ))}
      </div>
      <div style={{marginTop: 18, marginLeft: 26, fontSize: 16, color: G.text, display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: 200}}>Labels <span style={{fontSize: 22}}>+</span></div>
    </div>
    {/* main panel */}
    <div style={{position: 'absolute', left: 256, top: 64, right: 56, bottom: 16, borderRadius: 16, background: '#fff', overflow: 'hidden'}}>
      {!open ? (
        <>
          <div style={{height: 48, display: 'flex', alignItems: 'center', gap: 26, padding: '0 22px'}}>
            <GIco d={IC.box} size={20} /><GIco d={IC.refresh} size={20} /><GIco d={IC.more} size={20} />
            <div style={{flex: 1}} /><span style={{fontSize: 12, color: G.soft}}>1–1 of 1</span>
          </div>
          <div style={{height: 56, display: 'flex', borderBottom: `1px solid ${G.line}`}}>
            {[['Primary', IC.inbox, true], ['Promotions', IC.tag, false], ['Social', IC.people, false]].map(([n, d, on]) => (
              <div key={n as string} style={{width: 250, display: 'flex', alignItems: 'center', gap: 16, padding: '0 16px', fontSize: 14, fontWeight: on ? 500 : 400, color: on ? '#0B57D0' : G.grey,
                boxShadow: on ? 'inset 0 -3px 0 #0B57D0' : undefined}}><GIco d={d as string} size={20} color={on ? '#0B57D0' : G.grey} />{n}</div>
            ))}
          </div>
          <div style={{position: 'absolute', left: 0, right: 0, top: ROW_Y - 64 - 20, height: 40, display: 'flex', alignItems: 'center', gap: 14, padding: '0 16px 0 22px', fontSize: 14,
            background: hover ? '#F2F6FC' : '#fff', boxShadow: hover ? 'inset 1px 0 0 #dadce0, inset -1px 0 0 #dadce0, 0 1px 2px 0 rgba(60,64,67,.3), 0 1px 3px 1px rgba(60,64,67,.15)' : `inset 0 -1px 0 ${G.line}`}}>
            <GIco d={IC.box} size={20} color="#9AA0A6" /><GIco d={IC.star} size={20} color="#9AA0A6" />
            <b style={{width: 168, marginLeft: 6}}>n8n</b>
            <span style={{flex: 1, whiteSpace: 'nowrap', overflow: 'hidden'}}><b>Confirm your email address</b><span style={{color: G.soft}}> - Hi Sarah, welcome to n8n! Please confirm your email to start building workflows…</span></span>
            <b style={{fontSize: 12}}>9:41 AM</b>
          </div>
        </>
      ) : (
        <>
          <div style={{height: 48, display: 'flex', alignItems: 'center', gap: 26, padding: '0 22px'}}>
            <GIco d={IC.back} size={20} /><GIco d={IC.archive} size={20} /><GIco d={IC.trash} size={20} /><GIco d={IC.more} size={20} />
          </div>
          <div style={{padding: '14px 0 0 72px', display: 'flex', alignItems: 'center', gap: 12}}>
            <span style={{fontSize: 22}}>Confirm your email address</span>
            <span style={{fontSize: 12, padding: '2px 6px', borderRadius: 4, background: '#DDDDDD', color: '#444'}}>Inbox ×</span>
          </div>
          <div style={{display: 'flex', alignItems: 'center', gap: 16, padding: '22px 24px 0 16px'}}>
            <div style={{width: 40, height: 40, borderRadius: 20, background: '#FFF0F3', display: 'flex', alignItems: 'center', justifyContent: 'center'}}><N8nMark size={26} /></div>
            <div style={{flex: 1}}>
              <div style={{fontSize: 14}}><b>n8n</b> <span style={{fontSize: 12, color: G.soft}}>&lt;noreply@n8n.io&gt;</span></div>
              <div style={{fontSize: 12, color: G.soft, display: 'flex', alignItems: 'center'}}>to me <GIco d={IC.down} size={18} /></div>
            </div>
            <span style={{fontSize: 12, color: G.soft}}>9:41 AM (1 minute ago)</span><GIco d={IC.star} size={20} /><GIco d={IC.reply} size={20} /><GIco d={IC.more} size={20} />
          </div>
          {/* n8n's email template */}
          <div style={{position: 'absolute', left: BTN.x + BTN.w / 2 - 256 - 300, top: 220, width: 600, fontFamily: INTER}}>
            <div style={{display: 'flex', justifyContent: 'center', marginBottom: 26}}><Img src={staticFile('logos/n8n.svg')} style={{height: 40}} /></div>
            <div style={{border: '1px solid #E4E4E7', borderRadius: 12, padding: '30px 40px 118px', color: '#101330'}}>
              <div style={{fontSize: 24, fontWeight: 700, marginBottom: 14}}>Welcome to n8n, Sarah!</div>
              <div style={{fontSize: 16, lineHeight: 1.6, color: '#3F3F46'}}>Please confirm your email address to activate your n8n Cloud workspace <b>brightleaf.app.n8n.cloud</b>.</div>
            </div>
            <div style={{textAlign: 'center', fontSize: 12, color: '#A1A1AA', marginTop: 18}}>n8n GmbH · Berlin, Germany · You received this because you signed up for n8n Cloud.</div>
          </div>
        </>
      )}
    </div>
    {open && (
      <div style={{position: 'absolute', left: BTN.x, top: BTN.y, width: BTN.w, height: BTN.h, borderRadius: 8, background: pressed ? '#C93A5E' : PINK, color: '#fff', fontFamily: INTER,
        fontSize: 17, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pressed ? 0.96 : 1})`}}>Confirm email</div>
    )}
  </div>
);

export const S1: React.FC<{starts: Record<string, number>}> = ({starts}) => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const T = useCues(starts);
  const tAcct = T('S1_03'), tSurvey = T('S1_04'), tMail = T('S1_05'), tLand = T('S1_05', 'you land here');
  const acct = typed('brightleaf', T('S1_03', "I'll type") + 0.4, t, 12);
  const tConfirm = T('S1_05', 'click the confirmation link') + 0.35;
  const tRow = Math.min(tMail + 0.7, tConfirm - 0.8);
  const tLater = T('S1_05', 'Over the next few videos');
  const tOther = T('S1_05', 'And just so you know');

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
    {t: tMail - 0.2, tab: 'mail', tabs: ['n8nio', 'mail'], url: n8nUrl('mail.google.com/mail/u/0/#inbox'), page: <Mailbox open={false} hover={t >= tRow - 0.4} />},
    {t: tRow + 0.15, tab: 'mail', tabs: ['n8nio', 'mail'], url: n8nUrl('mail.google.com/mail/u/0/#inbox/FMfcgzQbfLxTnVHmKsTqWrcDpNjZBvXl'), page: <Mailbox open pressed={t >= tConfirm && t < tConfirm + 0.25} />},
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
          {t: tRow, x: 760, y: ROW_Y, click: true},
          {t: tConfirm, x: BTN.x + BTN.w / 2, y: BTN.y + BTN.h / 2, click: true},
          {t: tLand + 1.2, x: 1700, y: 900},
        ]}
        covers={[{a: tLand - 0.1, b: 1e9, r: EMPTY_LIST, kind: 'solid', color: '#FAFAFA'}]}
        paints={[{a: tLater, b: tOther - 0.1, node: <FutureCards t={t} at={[T('S1_05', 'Stocky reading stock'), T('S1_05', 'Stocky drafting'), T('S1_05', 'Stocky sending')]} />}]}
        cards={cards}
        banners={[{a: T('S1_02', 'fourteen days') - 0.3, b: tAcct - 0.3, text: <>n8n = your workflow builder · <span style={{color: C.hi}}>free 14-day trial, no credit card needed</span></>}]}
      />
    </Section>
  );
};
