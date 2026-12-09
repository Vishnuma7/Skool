/** LinkedIn promo image #8: the 5-Day Challenge (build a supply chain AI agent, one task a day). Orange Agentic SCM theme. CTA lives in the image. */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {loadFont as serif} from '@remotion/google-fonts/PlayfairDisplay';
import {loadFont as inter} from '@remotion/google-fonts/Inter';
import {Database, MessageSquare, ClipboardCheck, ShieldAlert, FileText, CalendarDays, Video, Clock, Code2, Check, AlertTriangle} from 'lucide-react';

const {fontFamily: SERIF} = serif('normal', {weights: ['800'], subsets: ['latin']});
const {fontFamily: SANS} = inter('normal', {weights: ['400', '500', '600', '700', '800', '900'], subsets: ['latin']});

export const POST8_W = 1122;
export const POST8_H = 1402;

/** Change this before rendering if the start date moves. */
const START = 'Starts Monday, Dec 14';

const OR = '#E8622C';
const OR_SOFT = '#FDE7DC';
const INK = '#141414';
const MUTED = '#6E6863';
const GREEN = '#2E9E5B';

type Day = {n: number; title: string; sub: string; Icon: React.FC<any>; chip: string; chipIcon: React.FC<any>; chipC: string};
const DAYS: Day[] = [
  {n: 1, title: 'Your agent reads live stock', sub: 'Connect it to a real ERP', Icon: Database, chip: '142 items read', chipIcon: Check, chipC: GREEN},
  {n: 2, title: 'It answers “What’s running low?”', sub: 'Ask in plain English', Icon: MessageSquare, chip: '3 items below min', chipIcon: AlertTriangle, chipC: OR},
  {n: 3, title: 'It drafts purchase orders', sub: 'You approve every one', Icon: ClipboardCheck, chip: 'PO ready · Approve?', chipIcon: Check, chipC: GREEN},
  {n: 4, title: 'It flags supplier risk', sub: 'Weather and currency data', Icon: ShieldAlert, chip: '1 supplier at risk', chipIcon: AlertTriangle, chipC: OR},
  {n: 5, title: 'It writes your Monday report', sub: 'And sends it on its own', Icon: FileText, chip: 'Report sent', chipIcon: Check, chipC: GREEN},
];

const DayRow: React.FC<{d: Day; y: number}> = ({d, y}) => (
  <div style={{position: 'absolute', left: 52, top: y, width: 1018, height: 104, borderRadius: 22, background: 'white',
    boxShadow: '0 10px 28px rgba(60,30,10,0.09), 0 0 0 1px rgba(0,0,0,0.05)', display: 'flex', alignItems: 'center', fontFamily: SANS, overflow: 'hidden'}}>
    {/* day badge */}
    <div style={{width: 112, height: '100%', background: d.n === 5 ? 'linear-gradient(180deg, #EE7440, #D9521E)' : OR_SOFT,
      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: d.n === 5 ? 'white' : OR}}>
      <div style={{fontSize: 16, fontWeight: 800, letterSpacing: 2}}>DAY</div>
      <div style={{fontSize: 44, fontWeight: 900, lineHeight: 1, marginTop: 2}}>{d.n}</div>
    </div>
    {/* icon */}
    <div style={{marginLeft: 26, width: 56, height: 56, borderRadius: 16, border: `2px solid ${OR_SOFT}`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
      <d.Icon size={30} color={OR} strokeWidth={2} />
    </div>
    {/* text */}
    <div style={{marginLeft: 22, flex: 1}}>
      <div style={{fontSize: 29, fontWeight: 800, color: INK, letterSpacing: -0.7, whiteSpace: 'nowrap'}}>{d.title}</div>
      <div style={{fontSize: 20, fontWeight: 500, color: MUTED, marginTop: 4}}>{d.sub}</div>
    </div>
    {/* result chip */}
    <div style={{marginRight: 24, padding: '9px 14px', borderRadius: 12, background: d.chipC === GREEN ? '#E7F5EC' : OR_SOFT,
      color: d.chipC, fontSize: 17, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 7, whiteSpace: 'nowrap'}}>
      <d.chipIcon size={18} strokeWidth={2.6} />{d.chip}
    </div>
  </div>
);

const Pill: React.FC<{Icon: React.FC<any>; t: string}> = ({Icon, t}) => (
  <div style={{display: 'flex', alignItems: 'center', gap: 10, padding: '12px 22px', borderRadius: 40, background: 'white',
    boxShadow: '0 0 0 1.5px #F0D9CC', fontFamily: SANS, fontSize: 22, fontWeight: 700, color: INK, whiteSpace: 'nowrap'}}>
    <Icon size={24} color={OR} strokeWidth={2.2} />{t}
  </div>
);

export const Post8: React.FC = () => (
  <AbsoluteFill style={{background: '#FDFBF8', overflow: 'hidden'}}>
    {/* soft orange glows */}
    <div style={{position: 'absolute', right: -200, top: -180, width: 700, height: 700, borderRadius: '50%', background: 'radial-gradient(circle, rgba(247,176,140,0.42), transparent 65%)'}} />
    <div style={{position: 'absolute', left: -240, bottom: 120, width: 600, height: 600, borderRadius: '50%', background: 'radial-gradient(circle, rgba(253,231,220,0.8), transparent 65%)'}} />

    {/* top row: wordmark + start date */}
    <div style={{position: 'absolute', left: 54, top: 54, fontFamily: SERIF, fontWeight: 800, fontSize: 40, color: INK, letterSpacing: -0.8}}>
      Agentic <span style={{color: OR}}>SCM</span>
    </div>
    <div style={{position: 'absolute', right: 52, top: 52, display: 'flex', alignItems: 'center', gap: 10, padding: '11px 20px', borderRadius: 40,
      background: INK, color: 'white', fontFamily: SANS, fontSize: 21, fontWeight: 700}}>
      <CalendarDays size={22} color="#F7A27C" />{START}
    </div>

    {/* headline */}
    <div style={{position: 'absolute', left: 52, top: 150, fontFamily: SANS}}>
      <div style={{display: 'inline-block', padding: '8px 18px', borderRadius: 10, background: OR_SOFT, color: OR, fontSize: 24, fontWeight: 800, letterSpacing: 3}}>
        THE 5-DAY CHALLENGE
      </div>
      <div style={{marginTop: 22, fontWeight: 900, fontSize: 84, lineHeight: 1.04, letterSpacing: -3.6, color: INK, whiteSpace: 'nowrap'}}>
        <div>Build your own</div>
        <div style={{background: 'linear-gradient(90deg, #EE7440, #D9521E)', WebkitBackgroundClip: 'text', color: 'transparent'}}>supply chain AI agent</div>
        <div>in 5 days.</div>
      </div>
      <div style={{marginTop: 20, fontSize: 30, fontWeight: 600, color: MUTED}}>No code. No developer. No IT ticket.</div>
    </div>

    {/* the five days */}
    {DAYS.map((d, i) => <DayRow key={d.n} d={d} y={560 + i * 118} />)}

    {/* facts */}
    <div style={{position: 'absolute', left: 52, width: 1018, top: 1160, display: 'flex', justifyContent: 'center', gap: 18}}>
      <Pill Icon={Video} t="Live every day" />
      <Pill Icon={Clock} t="30–45 min a day" />
      <Pill Icon={Code2} t="Zero code" />
    </div>

    {/* CTA */}
    <div style={{position: 'absolute', left: 52, top: 1246, width: 1018, height: 112, borderRadius: 28, background: 'linear-gradient(90deg, #EE7440, #D9521E)',
      boxShadow: '0 14px 34px rgba(217,82,30,0.32)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 20}}>
      <MessageSquare size={40} color="white" strokeWidth={2.3} style={{flexShrink: 0}} />
      <div style={{fontFamily: SANS, fontWeight: 900, fontSize: 33, color: 'white', letterSpacing: 0, display: 'flex', alignItems: 'center', gap: 12, whiteSpace: 'nowrap'}}>
        COMMENT <span style={{background: 'white', color: OR, borderRadius: 12, padding: '0 14px'}}>“AGENT”</span> TO JOIN · 7-DAY FREE TRIAL
      </div>
    </div>
  </AbsoluteFill>
);
