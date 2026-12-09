// Video 10 on-camera graphics (Video 1 / Video 3 building blocks and look).
// Each moment is anchored to spoken phrases; the clip that contains a phrase is found automatically
// (cueAny), and a moment that runs over a clip join is continued in the next clip with its items already settled.
import React from 'react';
import {
  Ban, Bot, BookOpen, Brain, Calculator, CircleDollarSign, Clock, Coffee, FileSpreadsheet, Gauge, Hand, KeyRound, Laptop, ListChecks, Lock,
  Mail, MessageCircle, MessagesSquare, PackageX, Receipt, Search, ShieldCheck, Table2, Timer, Truck, Wrench, Zap,
} from 'lucide-react';
import {C, FPS} from '../theme';
import {pop, prog} from '../lib/anim';
import {cue} from '../lib/cues';
import {clipInfo} from '../timeline';
import {Graphic} from '../components/OnCam';
import {Chip, Counter, Heading, Item, Kicker, NameBar, Stage} from '../components/Gfx';
import {Harrison, Intern, Sarah, StockyBot, Tom} from '../components/Art';
import {Logo} from '../components/Logo';

type I = React.FC<{size?: number; strokeWidth?: number; color?: string}>;
const ic = (Ic: I, s = 30) => <Ic size={s} strokeWidth={2.4} />;
const CLIPS = Array.from({length: 59}, (_, i) => i + 1);
const SKIP = 400;

/** First (clip, seconds) where `phrase` is spoken, searching clips in order (optionally from clip `from`). */
const cueAny = (phrase: string, from = 1): {clip: number; t: number} => {
  for (const c of CLIPS) {
    if (c < from) continue;
    try { return {clip: c, t: cue(c, phrase)}; } catch { /* next clip */ }
  }
  throw new Error(`v10Graphics: phrase not found: "${phrase}"`);
};

type At = (phrase: string) => number;   // frame (relative to this graphic) at which `phrase` is spoken
type Moment = {from: string; to?: string; side?: boolean; pre?: number; post?: number; el: (f: number, at: At) => React.ReactNode};

/** Build graphics for one moment (split across clips when it spans a join). */
const build = (m: Moment, out: Record<string, Graphic[]>) => {
  const s = cueAny(m.from);
  const e = m.to ? cueAny(m.to, s.clip) : {clip: s.clip, t: clipInfo(s.clip).to};
  for (let c = s.clip; c <= e.clip; c++) {
    const a = c === s.clip ? s.t - (m.pre ?? 0.25) : clipInfo(c).from - 1;
    const b = c === e.clip ? e.t + (m.post ?? 0.6) : clipInfo(c).to + 1;
    const at: At = (p) => {
      const q = cueAny(p, s.clip);
      if (q.clip < c) return -SKIP;
      if (q.clip > c) return 1e9;
      return Math.round((q.t - a) * FPS) + (c !== s.clip ? SKIP : 0);
    };
    const settled = c !== s.clip;
    (out[`c${c}`] ??= []).push({a, b, side: m.side ?? true, el: ({f}) => <>{m.el(settled ? f + SKIP : f, at)}</>});
  }
};

const Big: React.FC<{f: number; at: number; color: string; children: React.ReactNode; size?: number}> = ({f, at, color, children, size = 96}) => {
  const p = pop(f, at, 13);
  return <div style={{fontSize: size, fontWeight: 800, color, letterSpacing: -3, lineHeight: 1, opacity: p, transform: `scale(${0.8 + 0.2 * p})`, transformOrigin: 'left center'}}>{children}</div>;
};
const Row: React.FC<{children: React.ReactNode; gap?: number; style?: React.CSSProperties}> = ({children, gap = 18, style}) => <div style={{display: 'flex', gap, alignItems: 'center', ...style}}>{children}</div>;
const Note: React.FC<{f: number; at: number; children: React.ReactNode; color?: string; bg?: string}> = ({f, at, children, color = C.navy, bg = '#F1F5F9'}) => (
  <div style={{marginTop: 26, padding: '22px 28px', borderRadius: 22, background: bg, color, fontSize: 31, fontWeight: 700, opacity: prog(f, at, at + 8)}}>{children}</div>
);


/** A big number and its label, appearing TOGETHER on the spoken word (v2: no labels waiting without their numbers). */
const Stat: React.FC<{f: number; at: number; value: React.ReactNode; label: React.ReactNode; color: string; size?: number}> = ({f, at, value, label, color, size = 96}) => {
  const p = pop(f, at, 13);
  return (
    <div style={{opacity: p, transform: `translateY(${(1 - p) * 20}px) scale(${0.85 + 0.15 * p})`, transformOrigin: 'left center'}}>
      <div style={{fontSize: size, fontWeight: 800, color, letterSpacing: -3, lineHeight: 1}}>{value}</div>
      <div style={{fontSize: 28, fontWeight: 700, color: C.slate, marginTop: 6}}>{label}</div>
    </div>
  );
};
/** Horizontal bar that grows from 0 to `pct` on `at`. */
const Bar: React.FC<{f: number; at: number; pct: number; color: string; label: React.ReactNode; value: React.ReactNode; h?: number}> = ({f, at, pct, color, label, value, h = 64}) => {
  const k = prog(f, at, at + 18);
  const e = 1 - Math.pow(1 - k, 3);
  return (
    <div style={{marginBottom: 18, opacity: Math.min(1, k * 4)}}>
      <div style={{fontSize: 27, fontWeight: 700, color: C.slate, marginBottom: 8}}>{label}</div>
      <div style={{display: 'flex', alignItems: 'center', gap: 18}}>
        <div style={{height: h, width: `${pct * e * 0.78}%`, minWidth: 8, borderRadius: 14, background: color}} />
        <div style={{fontSize: 44, fontWeight: 800, color, opacity: prog(f, at + 10, at + 18)}}>{value}</div>
      </div>
    </div>
  );
};
/** Safe cue: a missing phrase must not remove the whole graphic. */
const safe = (at: At, phrase: string, fallback: number) => { try { const v = at(phrase); return v; } catch { return fallback; } };
/** A dot travelling along a line between two boxes. */
const Pulse: React.FC<{f: number; at: number; dur?: number; w: number; color?: string}> = ({f, at, dur = 18, w, color = C.blue}) => {
  const k = prog(f, at, at + dur);
  return (
    <div style={{position: 'relative', width: w, height: 8, borderRadius: 4, background: '#E2E8F0', flexShrink: 0}}>
      <div style={{position: 'absolute', left: 0, top: 0, height: 8, width: w * k, borderRadius: 4, background: color}} />
      {k > 0 && k < 1 && <div style={{position: 'absolute', left: w * k - 9, top: -5, width: 18, height: 18, borderRadius: 9, background: color, boxShadow: `0 0 12px ${color}`}} />}
    </div>
  );
};
const Tile: React.FC<{f: number; at: number; children: React.ReactNode; bg?: string; w?: number}> = ({f, at, children, bg = '#F1F5F9', w = 170}) => {
  const p = pop(f, at, 13);
  return <div style={{width: w, minHeight: 150, borderRadius: 24, background: bg, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 10,
    fontSize: 24, fontWeight: 800, color: C.navy, textAlign: 'center', padding: 12, boxSizing: 'border-box', flexShrink: 0, opacity: p, transform: `scale(${0.8 + 0.2 * p})`}}>{children}</div>;
};

/** A steaming mug and a little spreadsheet ("a coffee in one hand and a spreadsheet in the other"). */
const CoffeeSheet: React.FC<{f: number; at: number; sheet: number}> = ({f, at, sheet}) => {
  const p = pop(f, at, 13), q = pop(f, sheet, 13);
  const steam = (i: number) => {
    const y = ((f + i * 12) % 36) / 36;
    return <path key={i} d={`M${30 + i * 14} ${40 - y * 16} q -6 -8 0 -16 q 6 -8 0 -16`} fill="none" stroke="#B45309" strokeWidth="4" strokeLinecap="round" opacity={0.55 * (1 - y)} />;
  };
  return (
    <div style={{display: 'flex', alignItems: 'flex-end', gap: 30, marginTop: 22}}>
      <svg width="120" height="130" viewBox="0 0 120 130" style={{opacity: p, transform: `translateY(${(1 - p) * 20}px)`}}>
        {[0, 1, 2].map(steam)}
        <rect x="14" y="50" width="70" height="72" rx="12" fill="#F59E0B" />
        <rect x="14" y="50" width="70" height="14" rx="6" fill="#FCD34D" />
        <path d="M84 66 h10 a16 16 0 0 1 0 32 h-10" fill="none" stroke="#F59E0B" strokeWidth="9" />
        <rect x="6" y="118" width="88" height="8" rx="4" fill="#E5E7EB" />
      </svg>
      <div style={{width: 300, borderRadius: 14, background: C.white, boxShadow: '0 10px 26px rgba(15,23,42,0.14)', overflow: 'hidden',
        opacity: q, transform: `translateY(${(1 - q) * 20}px) rotate(${(1 - q) * -3}deg)`}}>
        <div style={{height: 26, background: '#16A34A', display: 'flex', alignItems: 'center', gap: 8, padding: '0 12px'}}>
          <div style={{width: 14, height: 14, borderRadius: 3, background: '#DCFCE7'}} />
          <div style={{height: 8, width: 90, borderRadius: 4, background: '#BBF7D0'}} />
        </div>
        {[0, 1, 2, 3].map((r) => (
          <div key={r} style={{display: 'flex', borderTop: '1px solid #E5E7EB'}}>
            {[0, 1, 2, 3].map((c) => (
              <div key={c} style={{flex: c === 0 ? 1.6 : 1, height: 24, borderLeft: c ? '1px solid #E5E7EB' : undefined, display: 'flex', alignItems: 'center', padding: '0 8px',
                background: r === 0 ? '#F1F5F9' : r === 2 && c === 3 ? '#FEE2E2' : undefined}}>
                <div style={{height: 7, borderRadius: 4, width: `${c === 0 ? 80 : 55}%`, background: r === 0 ? '#94A3B8' : r === 2 && c === 3 ? '#DC2626' : '#CBD5E1'}} />
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
};


const Cross: React.FC = () => <span style={{color: C.red, fontWeight: 900}}>✕</span>;
const MOMENTS: Moment[] = [
  // ============================================================================================== INTRO
  {from: '10 weeks ago', to: 'by hand', side: false, pre: 0.1, post: 1.6,
    el: (f) => <NameBar f={f} title="Going Live Safely + Your Capstone Project" sub="The ERP Agent Blueprint · Video 10" />},
  {from: "Look at what's changed", to: 'gets to the office', el: (f, at) => (
    <Stage f={f}>
      <Kicker f={f}>Ten weeks later</Kicker>
      <Item f={f} at={at('plain English')} icon={ic(MessageCircle)}>Asks Stocky in plain English</Item>
      <Item f={f} at={at('Every morning')} icon={ic(Truck)} color={C.green}>Daily stock check + POs, <b>after Sarah approves</b></Item>
      <Item f={f} at={at('external signals')} icon={ic(Zap)} color={C.amber}>Weather, currency, holidays</Item>
      <Item f={f} at={at('records every decision')} icon={ic(ListChecks)} color={C.navy}>Every decision in a log</Item>
      <Item f={f} at={at('every Monday')} icon={<Harrison size={50} />} color={C.white}>Monday 7 AM report for Mr. Harrison</Item>
    </Stage>
  )},
  {from: 'But last Friday', to: 'in the morning', el: (f, at) => (
    <Stage f={f}>
      <Row gap={26} style={{marginBottom: 18}}><div style={{transform: `scale(${pop(f, 2)})`}}><Harrison size={130} /></div><Heading f={f} size={46}>Mr. Harrison's questions</Heading></Row>
      <Item f={f} at={at('is it safe')} icon={ic(ShieldCheck)} color={C.blue}>Is it safe?</Item>
      <Item f={f} at={at('10,000 boxes')} icon={ic(PackageX)} color={C.red}>10,000 boxes by mistake?</Item>
      <Item f={f} at={at('password')} icon={ic(KeyRound)} color={C.amber}>Someone gets the password?</Item>
      <Item f={f} at={at('How much')} icon={ic(CircleDollarSign)} color={C.green}>How much does it cost?</Item>
      <Item f={f} at={at('breaks at 2')} icon={ic(Clock)} color={C.navy}>It breaks at 2 AM?</Item>
    </Stage>
  )},
  {from: 'Those are exactly', to: 'can trust', side: false, post: 1.0, el: (f) => (
    <div style={{position: 'absolute', left: 0, right: 0, bottom: 120, display: 'flex', justifyContent: 'center', opacity: pop(f, 0, 15)}}>
      <div style={{padding: '22px 44px', borderRadius: 999, background: 'rgba(15,23,42,0.92)', color: C.white, fontSize: 44, fontWeight: 800, borderLeft: `8px solid ${C.hi}`}}>
        Impressive demo → a system a business can <span style={{color: C.hi}}>trust</span>
      </div>
    </div>
  )},
  {from: 'So in this final video', to: 'something fails', el: (f, at) => (
    <Stage f={f}>
      <Kicker f={f}>Today: ready for the real world</Kicker>
      <Item f={f} at={at('own account')} icon={ic(Lock)}>Its own account, limited permissions</Item>
      <Item f={f} at={at('API keys')} icon={ic(KeyRound)} color={C.amber}>Protected API keys</Item>
      <Item f={f} at={at('spending limits')} icon={ic(Gauge)} color={C.green}>Spending limits</Item>
      <Item f={f} at={at('test changes')} icon={ic(Wrench)} color={C.navy}>Test before going live</Item>
      <Item f={f} at={at('create an alert')} icon={ic(Mail)} color={C.red}>An alert when something fails</Item>
    </Stage>
  )},
  {from: 'We will also calculate', to: "Let's finish", el: (f, at) => (
    <Stage f={f}>
      <Kicker f={f}>And then</Kicker>
      <Item f={f} at={at('return on investment')} icon={ic(Calculator)} color={C.green}>ROI with real numbers</Item>
      <Item f={f} at={at('one-page pitch')} icon={ic(FileSpreadsheet)} color={C.blue}>A one-page pitch for your boss</Item>
      <Item f={f} at={at('capstone project')} icon={ic(Bot)} color={C.amber}>Your capstone: an agent for YOUR company</Item>
    </Stage>
  )},
  // ============================================================================================== STORY
  {from: 'Let me share a story', to: 'in the system', el: (f, at) => (
    <Stage f={f}>
      <Kicker f={f} color={C.red}>The weekend the bot ran wild</Kicker>
      <Heading f={f} size={44}>A small trading company, one weekend build</Heading>
      <Item f={f} at={at('price list')} icon={ic(Mail)} color={C.blue}>Supplier emails a price list…</Item>
      <Item f={f} at={at('the workflow read')} icon={ic(Zap)} color={C.amber}>…the workflow updates product costs</Item>
    </Stage>
  )},
  {from: 'They tested it once', to: 'seemed fine', el: (f, at) => (
    <Stage f={f}>
      <Kicker f={f} color={C.red}>Friday</Kicker>
      <Item f={f} at={at('tested it once')} icon={ic(Search)} color={C.slate}>Tested once</Item>
      <Item f={f} at={at('administrator account')} icon={ic(KeyRound)} color={C.red}>…with the boss's administrator account</Item>
      <Item f={f} at={at('live database')} icon={ic(Zap)} color={C.red}>Switched on in the LIVE database</Item>
      <Note f={f} at={at('everything seemed fine')} color={C.green} bg={C.greenSoft}>Friday evening: everything seemed fine.</Note>
    </Stage>
  )},
  {from: 'Then, over the weekend', to: 'every product', el: (f, at) => (
    <Stage f={f}>
      <Kicker f={f} color={C.red}>The weekend</Kicker>
      <Stat f={f} at={at('40 times')} value="40×" label="the same price list" color={C.red} />
      <Note f={f} at={at('double-check')} color={C.red} bg={C.redSoft}>…and every run asked the AI to double-check every product</Note>
    </Stage>
  )},
  {from: 'By Monday morning', to: 'about an invoice', el: (f, at) => (
    <Stage f={f}>
      <Kicker f={f} color={C.red}>Monday morning</Kicker>
      <Item f={f} at={at('hundreds of workflow')} icon={ic(Timer)} color={C.red}>Hundreds of workflow runs</Item>
      <Item f={f} at={at('several hundred dollars')} icon={ic(CircleDollarSign)} color={C.red}>Several hundred dollars of AI charges</Item>
      <Item f={f} at={at('thousands of product')} icon={ic(Table2)} color={C.red}>Thousands of prices in the wrong currency</Item>
      <Note f={f} at={at('customer called')} color={C.red} bg={C.redSoft}>Found out from a customer.</Note>
    </Stage>
  )},
  {from: 'Now think about the safeguards', to: 'copy of the workflow', el: (f, at) => (
    <Stage f={f}>
      <Kicker f={f}>What was missing</Kicker>
      {[['an administrator account', 'Admin account, not a bot user'], ['no spending limit', 'No spending limit'], ['separate test database', 'No test database'],
        ['no error alert', 'No error alert'], ['reliable record', 'No record of what changed'], ['backup copy', 'No backup copy']].map(([p, t]) => (
        <Item key={t} f={f} at={at(p)} icon={<Cross />} color={C.redSoft} size={32}>{t}</Item>
      ))}
    </Stage>
  )},
  {from: 'Every one of those problems', to: 'to set up', el: (f, at) => (
    <Stage f={f}>
      <Kicker f={f} color={C.green}>All fixed in this video</Kicker>
      <Heading f={f} size={50}>None of it is complicated.</Heading>
      <Note f={f} at={at('a few minutes')} color={C.green} bg={C.greenSoft}>Most take just a few minutes to set up.</Note>
    </Stage>
  )},
  {from: 'Together, they change', to: 'really about', side: false, post: 1.0, el: (f, at) => (
    <div style={{position: 'absolute', left: 0, right: 0, bottom: 120, display: 'flex', justifyContent: 'center', gap: 24, alignItems: 'center'}}>
      <div style={{padding: '20px 36px', borderRadius: 999, background: 'rgba(220,38,38,0.92)', color: C.white, fontSize: 38, fontWeight: 800, opacity: pop(f, at('I hope'), 12)}}>"I hope this works"</div>
      <div style={{fontSize: 50, color: C.white, opacity: pop(f, at('I know'), 10)}}>→</div>
      <div style={{padding: '20px 36px', borderRadius: 999, background: 'rgba(22,163,74,0.95)', color: C.white, fontSize: 38, fontWeight: 800, opacity: pop(f, at('I know'), 12)}}>"I know what happens when it goes wrong"</div>
    </div>
  )},
  // ============================================================================================== ROI
  {from: 'ROI stands for', to: 'running the tools', el: (f, at) => (
    <Stage f={f}>
      <Kicker f={f} color={C.green}>ROI = return on investment</Kicker>
      <Item f={f} at={at('take the hours saved')} icon={ic(Clock)} color={C.blue}>Hours saved</Item>
      <Item f={f} at={at('multiply them')} icon={ic(CircleDollarSign)} color={C.green}>× hourly cost</Item>
      <Item f={f} at={at('compare that value')} icon={ic(Calculator)} color={C.amber}>compared with the cost of the tools</Item>
    </Stage>
  )},
  {from: "Let's use Sarah's numbers", to: 'saved every week', el: (f, at) => (
    <Stage f={f}>
      <Kicker f={f}>Sarah, every week</Kicker>
      <Bar f={f} at={at('12 hours')} pct={100} color={C.red} label="Before Stocky" value="12 h" />
      <Bar f={f} at={at('about 2 hours')} pct={17} color={C.green} label="Now: reviewing, approving, Friday check" value="2 h" />
      <Note f={f} at={at('10 hours saved')} color={C.green} bg={C.greenSoft}>10 hours saved every week</Note>
    </Stage>
  )},
  {from: 'fully loaded cost', to: 'a year', el: (f, at) => (
    <Stage f={f}>
      <Kicker f={f}>Sarah's time, in dollars</Kicker>
      <Stat f={f} at={at('20 dollars')} value="$20 / hour" label="fully loaded (salary + benefits)" color={C.navy} size={72} />
      <div style={{height: 26}} />
      <Stat f={f} at={at('$200')} value="10 h × $20 = $200" label="saved in staff time every week" color={C.green} size={64} />
      <div style={{height: 26}} />
      <Stat f={f} at={at('$9,600')} value="$9,600 a year" label="across 48 working weeks" color={C.green} size={84} />
    </Stage>
  )},
  {from: 'And what does Stocky cost', to: 'a year', el: (f, at) => (
    <Stage f={f}>
      <Kicker f={f}>And Stocky costs…</Kicker>
      <Stat f={f} at={at('$32')} value="$32 / month" label="n8n + AI, all in" color={C.blue} />
      <div style={{height: 30}} />
      <Stat f={f} at={at('$384')} value="$384 / year" label="tool cost" color={C.blue} size={80} />
    </Stage>
  )},
  {from: 'That gives us an estimated', to: 'prices with suppliers', el: (f, at) => (
    <Stage f={f}>
      <Kicker f={f} color={C.green}>The return</Kicker>
      <Big f={f} at={at('25 times')} color={C.green} size={150}>≈ 25×</Big>
      <Note f={f} at={at('less than a week')} color={C.green} bg={C.greenSoft}>Pays for itself in less than a week</Note>
      <Row gap={12} style={{flexWrap: 'wrap', marginTop: 24}}>
        <Chip f={f} at={at('fewer stock-outs')} bg={C.blueSoft} color={C.blue}>Fewer stock-outs</Chip>
        <Chip f={f} at={at('fewer duplicate')} bg={C.blueSoft} color={C.blue}>Fewer duplicate orders</Chip>
        <Chip f={f} at={at('negotiate')} bg={C.blueSoft} color={C.blue}>Time to negotiate prices</Chip>
      </Row>
    </Stage>
  )},
  {from: 'Keep the pitch', to: 'every month', el: (f, at) => (
    <Stage f={f}>
      <Kicker f={f}>The one-page pitch</Kicker>
      <Item f={f} at={at('Start with the problem')} icon={<b>1</b>} size={32}>The problem: hours lost, frustration</Item>
      <Item f={f} at={at('three clear points')} icon={<b>2</b>} size={32} color={C.green}>What the agent does, in 3 points</Item>
      <Item f={f} at={at('Show the evidence')} icon={<b>3</b>} size={32} color={C.amber}>Evidence: Decision Log + a real report</Item>
      <Item f={f} at={at('Explain the cost')} icon={<b>4</b>} size={32} color={C.navy}>Cost + safeguards</Item>
      <Item f={f} at={at('specific request')} icon={<b>5</b>} size={32} color={C.red}>"Let me run it for 3 months"</Item>
    </Stage>
  )},
  {from: 'Remember, business leaders', to: 'easier to evaluate', el: (f, at) => (
    <Stage f={f}>
      <Kicker f={f}>What your boss is buying</Kicker>
      <Row gap={14} style={{flexWrap: 'wrap'}}>
        <Chip f={f} at={at('time saved')} bg={C.greenSoft} color={C.green} size={36}>Time saved</Chip>
        <Chip f={f} at={at('fewer mistakes')} bg={C.greenSoft} color={C.green} size={36}>Fewer mistakes</Chip>
        <Chip f={f} at={at('lower risk')} bg={C.greenSoft} color={C.green} size={36}>Lower risk</Chip>
      </Row>
      <Note f={f} at={at('not buying AI')}>Not "AI" for its own sake.</Note>
    </Stage>
  )},
  {from: 'What is the ONE task', to: 'your capstone', side: false, post: 1.2, el: (f) => (
    <div style={{position: 'absolute', left: 0, right: 0, bottom: 120, display: 'flex', justifyContent: 'center', opacity: pop(f, 0, 15)}}>
      <div style={{padding: '22px 44px', borderRadius: 999, background: 'rgba(15,23,42,0.92)', color: C.white, fontSize: 40, fontWeight: 800, borderLeft: `8px solid ${C.blue}`}}>
        PAUSE & THINK: your ONE most time-eating task? Write it down.
      </div>
    </div>
  )},
  // ============================================================================================== CAPSTONE
  {from: 'This is the point', to: 'your capstone project', el: (f) => (
    <Stage f={f}>
      <Kicker f={f} color={C.amber}>Your capstone project</Kicker>
      <Row gap={26}><div style={{transform: `scale(${pop(f, 2)})`}}><StockyBot size={170} /></div><Heading f={f} size={48}>An agent for YOUR company, for a problem YOU have</Heading></Row>
    </Stage>
  )},
  {from: 'It has five steps', to: 'your own products', el: (f, at) => (
    <Stage f={f}>
      <Kicker f={f}>Step 1 · choose ONE use case</Kicker>
      <Note f={f} at={at('A small, painful')} color={C.green} bg={C.greenSoft}>Small and painful beats big and impressive</Note>
      <div style={{marginTop: 20}}>
        <Item f={f} at={at('late shipments')} icon={ic(Truck)} size={30}>Late shipment chaser</Item>
        <Item f={f} at={at('slow moving')} icon={ic(PackageX)} size={30} color={C.amber}>Slow-moving stock spotter</Item>
        <Item f={f} at={at('three supplier quotations')} icon={ic(Receipt)} size={30} color={C.green}>Quote comparer</Item>
        <Item f={f} at={at("Where's my order")} icon={ic(MessagesSquare)} size={30} color={C.navy}>"Where's my order?" helper</Item>
        <Item f={f} at={at('adapt Stocky')} icon={ic(Bot)} size={30} color={C.red}>Stocky for your products</Item>
      </div>
    </Stage>
  )},
  {from: 'Step 2', to: 'should log', el: (f, at) => (
    <Stage f={f}>
      <Kicker f={f}>Step 2 · design it on paper</Kicker>
      <Item f={f} at={at('trigger')} icon={ic(Zap)} size={32} color={C.amber}>Trigger: the doorbell</Item>
      <Item f={f} at={at('List the tools')} icon={ic(Wrench)} size={32}>Tools: ERP, Google Sheet, API</Item>
      <Item f={f} at={at('its rules')} icon={ic(BookOpen)} size={32} color={C.navy}>Rules</Item>
      <Item f={f} at={at('human must approve')} icon={ic(Hand)} size={32} color={C.green}>Where a human approves</Item>
      <Item f={f} at={at('should log')} icon={ic(ListChecks)} size={32} color={C.slate}>What it logs</Item>
    </Stage>
  )},
  {from: 'Step 3', to: 'video 9', el: (f) => (
    <Stage f={f}>
      <Kicker f={f}>Step 3 · build it in TEST</Kicker>
      <Heading f={f} size={50}>Use what you learned in Videos 5–9</Heading>
    </Stage>
  )},
  {from: 'Step 4', to: 'how it responds', el: (f, at) => (
    <Stage f={f}>
      <Kicker f={f}>Step 4 · test with 10 questions</Kicker>
      <Bar f={f} at={at('5 normal')} pct={50} color={C.green} label="Normal situations" value="5" />
      <Bar f={f} at={at('3 tricky')} pct={30} color={C.amber} label="Tricky cases" value="3" />
      <Bar f={f} at={at('include two requests')} pct={20} color={C.red} label='Refuse or hand to a human ("Order 10,000 of everything")' value="2" />
    </Stage>
  )},
  {from: 'Step 5', to: 'improve next', el: (f, at) => (
    <Stage f={f}>
      <Kicker f={f}>Step 5 · a 2-minute Loom</Kicker>
      <Bar f={f} at={at('explaining the problem')} pct={17} color={C.red} label="The problem" value="0:20" h={50} />
      <Bar f={f} at={at('60 seconds')} pct={50} color={C.blue} label="The agent working" value="1:00" h={50} />
      <Bar f={f} at={at('describing the result')} pct={17} color={C.green} label="The result" value="0:20" h={50} />
      <Bar f={f} at={at('what you would improve')} pct={17} color={C.amber} label="What's next" value="0:20" h={50} />
    </Stage>
  )},
  {from: "Don't wait until", to: 'on your laptop', side: false, post: 1.0, el: (f) => (
    <div style={{position: 'absolute', left: 0, right: 0, bottom: 120, display: 'flex', justifyContent: 'center', opacity: pop(f, 0, 15)}}>
      <div style={{padding: '22px 44px', borderRadius: 999, background: 'rgba(15,23,42,0.92)', color: C.white, fontSize: 42, fontWeight: 800, borderLeft: `8px solid ${C.green}`}}>
        Small, working and <span style={{color: C.hi}}>shared</span> beats perfect on your laptop
      </div>
    </div>
  )},
  // ============================================================================================== OUTRO
  {from: 'In Video 1', to: "Monday report", el: (f, at) => (
    <Stage f={f}>
      <Kicker f={f}>Your journey</Kicker>
      {[['In Video 1', 'Chatbot vs automation vs agent'], ['In Video 2', 'ERP + BrightLeaf in Odoo'], ['In Video 3', 'APIs + your first live call'], ['In Video 4', "The agent's database"],
        ['In Video 5', 'n8n + the AI brain'], ['In Video 6', '"What\'s running low?"'], ['In Video 7', 'RFQs with approval'], ['In Video 8', 'Supplier risk signals'], ['In Video 9', 'Memory + the Monday report']].map(([p, t], i) => (
        <Item key={p} f={f} at={at(p)} icon={<b>{i + 1}</b>} size={24} done={at(p) + 10} color={C.navy}>{t}</Item>
      ))}
    </Stage>
  )},
  {from: 'And today', to: 'real world use', side: false, post: 1.0, el: (f) => (
    <div style={{position: 'absolute', left: 0, right: 0, bottom: 120, display: 'flex', justifyContent: 'center', opacity: pop(f, 0, 15)}}>
      <div style={{padding: '22px 44px', borderRadius: 999, background: 'rgba(22,163,74,0.95)', color: C.white, fontSize: 42, fontWeight: 800}}>Video 10: safe, measurable, ready for real use ✓</div>
    </div>
  )},
  {from: 'three final lessons', to: 'just technology', el: (f, at) => (
    <Stage f={f}>
      <Kicker f={f}>Three lessons to keep</Kicker>
      <Item f={f} at={at('First, use least')} icon={<b>1</b>} size={30} color={C.blue}>Least privilege, protected keys, spend limits</Item>
      <Item f={f} at={at('Second, test')} icon={<b>2</b>} size={30} color={C.amber}>Test first, alerts, backups, the Friday check</Item>
      <Item f={f} at={at('Third, measure')} icon={<b>3</b>} size={30} color={C.green}>Measure time and money: talk time, cost, risk</Item>
    </Stage>
  )},
  {from: 'Your final activities', to: 'your own project', el: (f, at) => (
    <Stage f={f}>
      <Kicker f={f}>Your final activities</Kicker>
      <Item f={f} at={at('Go-Live Checklist')} icon={ic(FileSpreadsheet)} size={30} color={C.green}>Go-Live Checklist + ROI Calculator</Item>
      <Item f={f} at={at('Capstone Brief')} icon={ic(BookOpen)} size={30} color={C.blue}>Capstone Brief</Item>
      <Item f={f} at={at('quiz')} icon={ic(ListChecks)} size={30} color={C.amber}>Video 10 quiz</Item>
    </Stage>
  )},
  {from: 'Now you have built', to: 'line of code', el: (f, at) => (
    <Stage f={f}>
      <Kicker f={f} color={C.green}>You built an agent that…</Kicker>
      <Row gap={12} style={{flexWrap: 'wrap'}}>
        {[['read an ERP', 'Reads an ERP'], ['external information', 'Checks outside data'], ['write to a database', 'Writes to a database'], ['human approval', 'Asks for approval'], ['report back', 'Reports back']].map(([p, t]) => (
          <Chip key={t} f={f} at={at(p)} bg={C.greenSoft} color={C.green} size={32}>{t}</Chip>
        ))}
      </Row>
      <Note f={f} at={at('single line of code')} color={C.green} bg={C.greenSoft}>…without writing a single line of code.</Note>
    </Stage>
  )},
  {from: 'Sarah got 10 hours', to: 'those 10 hours', side: false, post: 1.4, el: (f) => (
    <div style={{position: 'absolute', left: 0, right: 0, bottom: 120, display: 'flex', justifyContent: 'center', opacity: pop(f, 0, 15)}}>
      <div style={{padding: '22px 44px', borderRadius: 999, background: 'rgba(15,23,42,0.92)', color: C.white, fontSize: 42, fontWeight: 800, borderLeft: `8px solid ${C.hi}`}}>
        Sarah got <span style={{color: C.hi}}>10 hours a week</span> back. What will you do with yours?
      </div>
    </div>
  )},
  {from: 'Congratulations', to: 'Agent Blueprint', side: false, post: 1.4,
    el: (f) => <NameBar f={f} title="Congratulations! Course complete" sub="The ERP Agent Blueprint · Videos 1–10" />},
  {from: 'Now go build your capstone', to: 'watching for it', side: false, post: 1.0, el: (f) => (
    <div style={{position: 'absolute', left: 0, right: 0, bottom: 120, display: 'flex', justifyContent: 'center', opacity: pop(f, 0, 15)}}>
      <div style={{padding: '22px 44px', borderRadius: 999, background: 'rgba(15,23,42,0.92)', color: C.white, fontSize: 40, fontWeight: 800, borderLeft: `8px solid ${C.amber}`}}>
        Post your 2-minute Loom in the community · category <span style={{color: C.hi}}>Capstone</span>
      </div>
    </div>
  )},
];

export const v10Graphics = (): Record<string, Graphic[]> => {
  const out: Record<string, Graphic[]> = {};
  for (const m of MOMENTS) {
    try { build(m, out); } catch (e) { console.warn(String(e)); }
  }
  return out;
};
void [Brain, Coffee, Laptop, Ban, CoffeeSheet, Tile, Pulse, safe, Tom, Logo, Sarah, Intern, Counter];
