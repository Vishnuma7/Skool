import React from 'react';
import {AbsoluteFill, Audio, Easing, Img, interpolate, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {AlertTriangle, CheckCircle2, ClipboardList, Clock, FileSpreadsheet, FileText, FolderUp, GraduationCap, HelpCircle, LogIn, Mail, MessageSquare, PackageSearch, Repeat, Scale, Search, ShieldCheck, Truck, UserCheck, Users, Wand2, Warehouse} from 'lucide-react';
import {FPS, INTER} from '../theme';
import {pop, prog} from '../lib/anim';
import {OnCamSegment, Graphic} from '../components/OnCam';
import {BurnedCaptions} from '../components/BurnedCaptions';
import {clipInfo, cue, HOLD, layout, Seg} from './timeline';
import {clipToSeg, segToClip} from '../timeline';
const clipToSegSafe = (k: [number, number][], t: number) => clipToSeg(k, t, true);
import {K, SERIF} from './theme1';
import capwords from '../data/capwords_c1.json';

// ---------------------------------------------------------------- Claude-style backdrop
const ClaudeBg: React.FC = () => {
  const f = useCurrentFrame();
  const dx = Math.sin(f / 200) * 50, dy = Math.cos(f / 260) * 30;
  return (
    <AbsoluteFill style={{background: K.ivory}}>
      <AbsoluteFill style={{background: `radial-gradient(900px 620px at ${1500 + dx}px ${240 + dy}px, rgba(217,119,87,0.16), transparent 70%),
        radial-gradient(800px 600px at ${260 - dx}px ${900 - dy}px, rgba(198,97,63,0.08), transparent 70%)`}} />
      <AbsoluteFill style={{backgroundImage: 'radial-gradient(rgba(20,20,19,0.06) 1.4px, transparent 1.4px)', backgroundSize: '32px 32px'}} />
    </AbsoluteFill>
  );
};
const Spark: React.FC<{size: number; f: number; spin?: boolean}> = ({size, f, spin}) => (
  <Img src={staticFile('logos/claude_mark.svg')} style={{width: size, height: size, transform: `rotate(${spin ? (1 - pop(f, 0, 24)) * -120 : 0}deg) scale(${0.6 + 0.4 * pop(f, 0, 20)})`}} />
);

// ---------------------------------------------------------------- title / think / end cards
const TitleCard: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{fontFamily: INTER}}>
      <ClaudeBg />
      <AbsoluteFill style={{justifyContent: 'center', paddingLeft: 170, paddingRight: 170}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 22, opacity: prog(f, 2, 14)}}>
          <Spark size={74} f={f} spin />
          <div style={{fontSize: 26, fontWeight: 700, letterSpacing: 5, color: K.clay, textTransform: 'uppercase'}}>Agentic SCM · Claude at Work</div>
        </div>
        <div style={{fontFamily: SERIF, fontSize: 104, fontWeight: 500, lineHeight: 1.05, color: K.ink, marginTop: 34, letterSpacing: -1.5,
          opacity: prog(f, 10, 26), transform: `translateY(${(1 - pop(f, 10, 22)) * 30}px)`}}>
          Introduction to Claude<br />for Supply Chain Professionals
        </div>
        <div style={{height: 6, width: 260 * prog(f, 26, 44), background: K.coral, borderRadius: 3, marginTop: 36}} />
        <div style={{fontSize: 32, fontWeight: 500, color: K.muted, marginTop: 26, opacity: prog(f, 32, 46)}}>Module 1 · Chapter 1</div>
      </AbsoluteFill>
      <Audio src={staticFile('sfx/whoosh.wav')} volume={0.35} />
    </AbsoluteFill>
  );
};
const ThinkCard: React.FC = () => {
  const f = useCurrentFrame();
  const total = Math.round(HOLD * FPS) - 10;
  const left = Math.max(0, Math.ceil((total - f) / FPS));
  const R = 58, L = 2 * Math.PI * R;
  return (
    <AbsoluteFill style={{fontFamily: INTER}}>
      <ClaudeBg />
      <AbsoluteFill style={{justifyContent: 'center', paddingLeft: 170, paddingRight: 170, opacity: pop(f, 0, 16)}}>
        <div style={{fontSize: 24, fontWeight: 700, letterSpacing: 5, color: K.clay, textTransform: 'uppercase'}}>Pause &amp; think</div>
        <div style={{display: 'flex', alignItems: 'center', gap: 60, marginTop: 20}}>
          <div style={{fontFamily: SERIF, fontSize: 74, fontWeight: 500, color: K.ink, lineHeight: 1.12, flex: 1}}>
            Which one repetitive task in your own work would you like Claude to help with?
          </div>
          <svg width={150} height={150} viewBox="0 0 150 150">
            <circle cx={75} cy={75} r={R} fill="none" stroke={K.line} strokeWidth={10} />
            <circle cx={75} cy={75} r={R} fill="none" stroke={K.coral} strokeWidth={10} strokeLinecap="round" strokeDasharray={L}
              strokeDashoffset={L * Math.min(1, f / total)} transform="rotate(-90 75 75)" />
            <text x={75} y={88} textAnchor="middle" fontSize={40} fontWeight={700} fill={K.ink} fontFamily={INTER}>{left}</text>
          </svg>
        </div>
        <div style={{display: 'flex', gap: 14, marginTop: 34, opacity: prog(f, 20, 34)}}>
          {['Supplier follow-up emails', 'Weekly stock report', 'Comparing quotations', 'Meeting notes → actions'].map((t) => (
            <div key={t} style={{padding: '12px 22px', borderRadius: 999, background: K.paper, border: `2px solid ${K.line}`, fontSize: 26, fontWeight: 600, color: K.ink}}>{t}</div>))}
        </div>
      </AbsoluteFill>
      <Audio src={staticFile('sfx/whoosh.wav')} volume={0.3} />
    </AbsoluteFill>
  );
};
const EndCard: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{fontFamily: INTER}}>
      <ClaudeBg />
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', textAlign: 'center'}}>
        <Spark size={120} f={f} spin />
        <div style={{fontSize: 26, fontWeight: 700, letterSpacing: 5, color: K.clay, textTransform: 'uppercase', marginTop: 26, opacity: prog(f, 6, 16)}}>Next chapter</div>
        <div style={{fontFamily: SERIF, fontSize: 84, fontWeight: 500, color: K.ink, marginTop: 10, opacity: prog(f, 10, 22)}}>Writing Better Prompts</div>
        <div style={{fontSize: 30, fontWeight: 500, color: K.muted, marginTop: 16, opacity: prog(f, 16, 28)}}>Agentic SCM · Claude at Work · Module 1</div>
      </AbsoluteFill>
      <Audio src={staticFile('sfx/ding.wav')} volume={0.3} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- side cards (on-camera clips)
const Card: React.FC<{f: number; kicker: string; title?: React.ReactNode; children?: React.ReactNode}> = ({f, kicker, title, children}) => (
  <div style={{position: 'absolute', left: 150, top: 170, width: 920, fontFamily: INTER, opacity: prog(f, 0, 10)}}>
    <div style={{display: 'flex', alignItems: 'center', gap: 14}}><Spark size={40} f={99} />
      <div style={{fontSize: 24, fontWeight: 700, letterSpacing: 4, color: K.clay, textTransform: 'uppercase'}}>{kicker}</div></div>
    {title && <div style={{fontFamily: SERIF, fontSize: 60, fontWeight: 500, color: K.ink, lineHeight: 1.1, marginTop: 18}}>{title}</div>}
    <div style={{marginTop: 26}}>{children}</div>
  </div>
);
type I = React.FC<{size?: number; color?: string; strokeWidth?: number}>;
const Row: React.FC<{f: number; at: number; I: I; children: React.ReactNode; done?: boolean}> = ({f, at, I, children}) => {
  const p = pop(f, at, 14);
  return (
    <div style={{display: 'flex', alignItems: 'center', gap: 20, padding: '18px 24px', marginBottom: 14, borderRadius: 18, background: K.cream, border: `2px solid ${K.line}`,
      opacity: p, transform: `translateX(${(1 - p) * -30}px)`}}>
      <div style={{width: 54, height: 54, borderRadius: 14, background: K.coralSoft, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0}}><I size={30} color={K.clay} strokeWidth={2.2} /></div>
      <div style={{fontSize: 32, fontWeight: 600, color: K.ink}}>{children}</div>
    </div>
  );
};
const Chips: React.FC<{f: number; items: [string, number][]}> = ({f, items}) => (
  <div style={{display: 'flex', flexWrap: 'wrap', gap: 12, marginTop: 10}}>
    {items.map(([t, at]) => <div key={t} style={{padding: '12px 22px', borderRadius: 999, background: K.coral, color: '#FFFFFF', fontSize: 26, fontWeight: 700, opacity: pop(f, at, 12),
      transform: `scale(${0.8 + 0.2 * pop(f, at, 12)})`}}>{t}</div>)}
  </div>
);
const NEVER = 1e9;
const rel = (a: number, t: number) => Math.round((t - a) * FPS);
const LowerTitle: React.FC<{f: number; title: string; sub: string}> = ({f, title, sub}) => (
  <div style={{position: 'absolute', left: 90, bottom: 150, fontFamily: INTER, opacity: pop(f, 0, 16), transform: `translateY(${(1 - pop(f, 0, 16)) * 20}px)`}}>
    <div style={{height: 6, width: 120 * prog(f, 4, 18), background: K.coral, borderRadius: 3, marginBottom: 14}} />
    <div style={{display: 'flex', alignItems: 'center', gap: 18, padding: '18px 28px', borderRadius: 20, background: 'rgba(250,249,245,0.96)', boxShadow: '0 10px 30px rgba(20,20,19,0.18)'}}>
      <Spark size={46} f={f} />
      <div><div style={{fontFamily: SERIF, fontSize: 44, fontWeight: 500, color: K.ink}}>{title}</div><div style={{fontSize: 22, fontWeight: 500, color: K.muted, marginTop: 2}}>{sub}</div></div>
    </div>
  </div>
);
const graphics = (): Record<number, Graphic[]> => {
  const c1 = clipInfo(1), c6 = clipInfo(6);
  const a1 = cue(1, 'For example') - 0.3;
  const a6 = c6.from - 0.2;
  const r1 = (p: string) => rel(a1, cue(1, p));
  const r6 = (p: string) => rel(a6, cue(6, p));
  return {
    1: [
      {a: c1.from + 0.2, b: cue(1, 'In this course') + 2.2, el: ({f}) => <LowerTitle f={f} title="Welcome to Agentic SCM" sub="Claude at Work · Module 1 · Chapter 1" />},
      {a: a1, b: c1.to + 0.5, side: true, el: ({f}) => (
        <Card f={f} kicker="Practical, real-world work" title="What we'll actually do">
          <Row f={f} at={r1('analyzing')} I={PackageSearch as I}>Analyze inventory data</Row>
          <Row f={f} at={r1('comparing')} I={Scale as I}>Compare supplier quotations</Row>
          <Row f={f} at={r1('preparing')} I={FileSpreadsheet as I}>Prepare reports</Row>
          <Row f={f} at={r1('writing')} I={Mail as I}>Write professional emails</Row>
          <Chips f={f} items={[['No programming needed', r1('programmer')], ['Step by step', r1('demonstrate')], ['Downloadable resources', r1('downloadable')]]} />
        </Card>)},
    ],
    6: [
      {a: a6, b: c6.to + 0.5, side: true, el: ({f}) => (
        <Card f={f} kicker="Chapter 1 recap" title={f < r6('The main thing') ? 'Claude for supply chain: the basics' : <>Not AI for AI's sake.<br /><span style={{color: K.clay}}>Easier everyday work.</span></>}>
          <Row f={f} at={6} I={CheckCircle2 as I}>What Claude is, and where it helps</Row>
          <Row f={f} at={r6('We are learning')} I={Wand2 as I}>Use it to make real tasks easier</Row>
          <Row f={f} at={r6('In next chapter')} I={GraduationCap as I}>Next: writing better prompts</Row>
          <Row f={f} at={r6('Before moving on')} I={Repeat as I}>Pick one repetitive task to try</Row>
        </Card>)},
    ],
  };
};
let G: Record<number, Graphic[]> | null = null;

// ---------------------------------------------------------------- screen-clip overlays: privacy blurs + section label
type Blur = {x: number; y: number; w: number; h: number; a?: number; b?: number};
const BLURS: Record<number, Blur[]> = {
  2: [
    {x: 186, y: 136, w: 200, h: 36, b: 8.8},            // bookmarks bar (Google start page)
    {x: 620, y: 672, w: 680, h: 124, b: 4.45},          // shortcut tiles (until the search box opens)
    {x: 540, y: 546, w: 840, h: 496, a: 4.4, b: 7.25},  // search history / personal suggestions in the dropdown
    {x: 1722, y: 182, w: 60, h: 56, b: 8.8},            // profile photo
    {x: 1650, y: 94, w: 44, h: 34},                     // profile chip avatar
    {x: 584, y: 798, w: 756, h: 178, a: 8.6},           // Claude: recent artifacts
  ],
  3: [{x: 584, y: 798, w: 756, h: 178, b: 7.3}, {x: 1650, y: 94, w: 44, h: 34, b: 7.3}],  // Claude home before the slides
  4: [{x: 1650, y: 94, w: 44, h: 34}],
};
const SECTION: Record<number, [string, string]> = {
  2: ['What is Claude?', 'An AI assistant developed by Anthropic'],
  3: ['Where can Claude help?', 'Six areas of supply chain work'],
  4: ['Live demo', 'Organize an operational update'],
  5: ['Limitations & responsible use', 'Verify · protect data · keep human approval'],
};
const ScreenOverlay: React.FC<{clip: number; t: number}> = ({clip, t}) => {
  const c = clipInfo(clip);
  const f = Math.round((t - c.from) * FPS);
  const s = SECTION[clip];
  return (
    <>
      {(BLURS[clip] ?? []).filter((b) => t >= (b.a ?? -1) && t < (b.b ?? 1e9)).map((b, i) => (
        <div key={i} style={{position: 'absolute', left: b.x, top: b.y, width: b.w, height: b.h, borderRadius: 10, backdropFilter: 'blur(14px)', WebkitBackdropFilter: 'blur(14px)', background: 'rgba(60,60,60,0.25)'}} />
      ))}
      {s && f < 5.5 * FPS && (
        <div style={{opacity: 1 - prog(f, 5 * FPS, 5.5 * FPS)}}><LowerTitle f={f} title={s[0]} sub={s[1]} /></div>
      )}
    </>
  );
};

// ---------------------------------------------------------------- screen clips: cards (split layout) + slide highlights
type SCard = {a: number; b: number; el: (f: number) => React.ReactNode};
type Hl = {r: {x: number; y: number; w: number; h: number}; a: number; b: number};
const SPLIT = {s: 0.72, x: 36, y: 118};
const PANEL = {x: 1450, w: 432};
const ease = Easing.inOut(Easing.cubic);
const splitAmount = (t: number, cards: SCard[]) => {
  const iv = cards.map((c) => [c.a, c.b] as [number, number]).sort((p, q) => p[0] - q[0]);
  const blocks: [number, number][] = [];
  for (const [a, b] of iv) { const l = blocks[blocks.length - 1]; if (l && a - l[1] < 1.4) l[1] = Math.max(l[1], b); else blocks.push([a, b]); }
  return blocks.reduce((m, [a, b]) => Math.max(m, Math.min(
    interpolate(t, [a - 0.25, a + 0.3], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease}),
    interpolate(t, [b, b + 0.5], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease}))), 0);
};
const PCard: React.FC<{f: number; kicker: string; title?: React.ReactNode; logo?: boolean; children?: React.ReactNode}> = ({f, kicker, title, logo, children}) => {
  const p = pop(f, 0, 14);
  return (
    <div style={{width: PANEL.w, padding: '28px 30px', borderRadius: 24, background: K.paper, border: `2px solid ${K.line}`, boxShadow: '0 18px 44px rgba(20,20,19,0.14)', fontFamily: INTER,
      opacity: p, transform: `translateY(${(1 - p) * 22}px)`}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 10}}><Spark size={30} f={99} />
        <div style={{fontSize: 18, fontWeight: 700, letterSpacing: 3, color: K.clay, textTransform: 'uppercase'}}>{kicker}</div></div>
      {logo && <Img src={staticFile('logos/claude.svg')} style={{height: 44, marginTop: 18}} />}
      {title && <div style={{fontFamily: SERIF, fontSize: 38, fontWeight: 500, color: K.ink, lineHeight: 1.12, marginTop: 14}}>{title}</div>}
      <div style={{marginTop: 16}}>{children}</div>
    </div>
  );
};
const PRow: React.FC<{f: number; at: number; I: I; n?: number; children: React.ReactNode; tone?: 'warn'}> = ({f, at, I, n, children, tone}) => {
  const p = pop(f, at, 12);
  return (
    <div style={{maxHeight: 110 * p, marginBottom: 10 * p, overflow: 'hidden'}}><div style={{display: 'flex', alignItems: 'center', gap: 14, padding: '11px 14px', borderRadius: 14, background: tone ? '#FDF1EC' : K.cream, border: `2px solid ${tone ? '#F2C9B8' : K.line}`,
      opacity: p, transform: `translateX(${(1 - p) * 24}px)`}}>
      <div style={{width: 40, height: 40, borderRadius: 11, background: K.coralSoft, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, fontSize: 20, fontWeight: 800, color: K.clay}}>
        {n !== undefined ? n : <I size={22} color={K.clay} strokeWidth={2.3} />}</div>
      <div style={{fontSize: 23, fontWeight: 600, color: K.ink, lineHeight: 1.25}}>{children}</div>
    </div></div>
  );
};
const Big: React.FC<{f: number; at: number; children: React.ReactNode}> = ({f, at, children}) => (
  <div style={{fontFamily: SERIF, fontSize: 34, fontWeight: 500, color: K.clay, lineHeight: 1.15, marginTop: 12 * pop(f, at, 14), maxHeight: 200 * pop(f, at, 14), overflow: 'hidden', opacity: pop(f, at, 14)}}>{children}</div>
);
const Note: React.FC<{f: number; at: number; children: React.ReactNode}> = ({f, at, children}) => (
  <div style={{fontSize: 19, fontWeight: 600, color: K.muted, marginTop: 6 * pop(f, at, 12), maxHeight: 60 * pop(f, at, 12), overflow: 'hidden', opacity: pop(f, at, 12)}}>{children}</div>
);
/** The exact prompt typed into Claude in the demo; the part being read is highlighted. */
const PROMPT: string[] = [
  'Act as a supply chain operations assistant. Organize the following operational update into a clear summary.',
  'Separate the information into:',
  '1. Main issues',
  '2. Actions required',
  '3. Team or role responsible, only where it can reasonably be inferred',
  '4. Information still needed',
  'Do not invent missing details. Keep the result concise and easy for an operations manager to understand.',
];
const PromptCard: React.FC<{f: number; on: number[]}> = ({f, on}) => {
  const cur = on.reduce((acc, x, i) => (f >= x ? i : acc), -1);
  return (
    <PCard f={f} kicker="The prompt">
      <div style={{padding: '14px 16px', borderRadius: 14, background: K.cream, border: `2px solid ${K.line}`, fontSize: 20, lineHeight: 1.4, color: K.ink}}>
        {PROMPT.map((l, i) => {
          const hot = i === cur || (cur === 1 && i === 1);
          const lit = cur >= 2 && i >= 2 && i <= 5 && i <= cur;
          return <div key={i} style={{margin: i === 1 || i === 6 ? '10px 0 2px' : '1px 0', padding: '2px 6px', borderRadius: 8, fontWeight: i >= 2 && i <= 5 ? 600 : 400,
            paddingLeft: i >= 2 && i <= 5 ? 18 : 6, background: hot ? `${K.coral}33` : lit ? `${K.coral}14` : 'transparent', boxShadow: hot ? `inset 4px 0 0 ${K.coral}` : undefined}}>{l}</div>;
        })}
      </div>
      <Note f={f} at={on[2]}>4 parts: issues · actions · who · what's missing</Note>
    </PCard>
  );
};
/** frames since the card started, for an absolute clip time */
const at = (a: number, t: number) => Math.round((t - a) * FPS);
const CARDS: Record<number, SCard[]> = {
  2: [
    {a: 4.6, b: 19.7, el: (f) => <PCard f={f} kicker="Get started" title="Open Claude">
      <PRow f={f} at={at(4.6, 5.5)} I={Search as I} n={1}>Search <b>claude.ai</b> in Google</PRow>
      <PRow f={f} at={at(4.6, 13.0)} I={LogIn as I} n={2}>Not signed in? Use your email address</PRow>
      <PRow f={f} at={at(4.6, 17.4)} I={MessageSquare as I} n={3}>You land on the Claude home page</PRow></PCard>},
    {a: 21.0, b: 32.3, el: (f) => <PCard f={f} kicker="What is Claude?" logo title="An AI assistant by Anthropic">
      <Big f={f} at={at(21.0, 24.4)}>Understands instructions and helps you work with information</Big></PCard>},
    {a: 32.5, b: 44.7, el: (f) => <PCard f={f} kicker="You can ask it to">
      <PRow f={f} at={at(32.5, 33.2)} I={HelpCircle as I}>Answer questions</PRow>
      <PRow f={f} at={at(32.5, 34.6)} I={Mail as I}>Draft emails</PRow>
      <PRow f={f} at={at(32.5, 35.9)} I={FileText as I}>Summarize documents</PRow>
      <PRow f={f} at={at(32.5, 37.1)} I={ClipboardList as I}>Organize information</PRow>
      <PRow f={f} at={at(32.5, 41.9)} I={FolderUp as I}>Work with uploaded files and data</PRow>
      <Note f={f} at={at(32.5, 38.6)}>Depends on the features in your account</Note></PCard>},
    {a: 44.9, b: 57.6, el: (f) => <PCard f={f} kicker="The right mindset" title={<>Not just a<br />Q&amp;A tool</>}>
      <Big f={f} at={at(44.9, 52.7)}>→ Use it to complete real supply chain tasks</Big></PCard>},
  ],
  3: [
    {a: 64.0, b: 71.4, el: (f) => <PCard f={f} kicker="Remember" title="Connect Claude to the tasks you already do" />},
  ],
  4: [
    {a: 11.1, b: 36.4, el: (f) => <PCard f={f} kicker="The situation" title="5 updates, 1 busy manager">
      <PRow f={f} at={at(11.1, 19.0)} I={Truck as I}>Supplier A: delivery delayed</PRow>
      <PRow f={f} at={at(11.1, 23.0)} I={Warehouse as I}>Warehouse: 2 products running low</PRow>
      <PRow f={f} at={at(11.1, 26.2)} I={Clock as I}>Logistics: waiting for a new schedule</PRow>
      <PRow f={f} at={at(11.1, 30.6)} I={Users as I}>Procurement: follow up with supplier</PRow>
      <PRow f={f} at={at(11.1, 33.8)} I={UserCheck as I}>Ops manager: wants a short update</PRow></PCard>},
    {a: 41.6, b: 49.2, el: (f) => <PCard f={f} kicker="Instead of doing it by hand" title="Let Claude structure the issues and actions" />},
    {a: 49.4, b: 71.0, el: (f) => <PromptCard f={f} on={[at(49.4, 52.2), at(49.4, 57.4), at(49.4, 61.6), at(49.4, 62.9), at(49.4, 64.0), at(49.4, 69.5), 1e9]} />},
    {a: 93.7, b: 99.7, el: (f) => <PCard f={f} kicker="Claude's answer" title="A starting point, not the final word" />},
    {a: 99.8, b: 112.4, el: (f) => <PCard f={f} kicker="Always check" title="Claude doesn't know…">
      <PRow f={f} at={at(99.8, 103.9)} I={AlertTriangle as I} tone="warn">Your internal procedures</PRow>
      <PRow f={f} at={at(99.8, 105.7)} I={AlertTriangle as I} tone="warn">Actual delivery commitments</PRow>
      <PRow f={f} at={at(99.8, 107.5)} I={AlertTriangle as I} tone="warn">Who can approve an action</PRow>
      <Note f={f} at={at(99.8, 110.4)}>…unless you tell it.</Note></PCard>},
    {a: 112.5, b: 124.0, el: (f) => <PCard f={f} kicker="You stay responsible" title={<>Claude prepares.<br /><span style={{color: K.clay}}>You check and approve.</span></>} />},
  ],
  5: [
    {a: 2.9, b: 41.5, el: (f) => <PCard f={f} kicker="Use Claude responsibly" title="3 rules">
      <PRow f={f} at={at(2.9, 15.7)} I={CheckCircle2 as I} n={1}>Verify figures, terms, dates and recommendations</PRow>
      <PRow f={f} at={at(2.9, 21.5)} I={ShieldCheck as I} n={2}>Never upload confidential or personal data without permission</PRow>
      <PRow f={f} at={at(2.9, 30.7)} I={UserCheck as I} n={3}>Decisions need human judgement and approval</PRow>
      <Note f={f} at={at(2.9, 7.8)}>Claude is useful, but not always correct.</Note></PCard>},
  ],
};
const T3 = {P: {x: 213, y: 391, w: 483, h: 205}, I: {x: 731, y: 391, w: 482, h: 205}, L: {x: 1248, y: 391, w: 483, h: 205}, D: {x: 213, y: 647, w: 483, h: 204}, W: {x: 731, y: 647, w: 482, h: 204}, R: {x: 1248, y: 647, w: 483, h: 204}};
const HLS: Record<number, Hl[]> = {
  3: [
    {r: T3.P, a: 14.6, b: 16.0}, {r: T3.I, a: 16.0, b: 17.2}, {r: T3.L, a: 17.2, b: 18.1}, {r: T3.D, a: 18.1, b: 19.4}, {r: T3.W, a: 19.4, b: 20.4}, {r: T3.R, a: 20.6, b: 21.6},
    {r: T3.P, a: 26.3, b: 33.6}, {r: T3.I, a: 33.8, b: 41.2}, {r: T3.L, a: 41.4, b: 47.7}, {r: T3.D, a: 47.9, b: 56.1}, {r: T3.R, a: 56.3, b: 63.8},
  ],
  5: [
    {r: {x: 205, y: 296, w: 1475, h: 115}, a: 7.8, b: 15.5}, {r: {x: 205, y: 428, w: 1145, h: 55}, a: 15.7, b: 21.3},
    {r: {x: 205, y: 500, w: 1490, h: 115}, a: 21.5, b: 30.5}, {r: {x: 205, y: 636, w: 1425, h: 115}, a: 30.7, b: 41.5},
  ],
};
const SlideHl: React.FC<{clip: number; t: number}> = ({clip, t}) => (
  <>{(HLS[clip] ?? []).map((h, i) => {
    const on = Math.min(interpolate(t, [h.a, h.a + 0.25], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}), interpolate(t, [h.b, h.b + 0.3], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}));
    if (on <= 0.01) return null;
    return <div key={i} style={{position: 'absolute', left: h.r.x - 8, top: h.r.y - 8, width: h.r.w + 16, height: h.r.h + 16, borderRadius: 22, border: `6px solid ${K.coral}`,
      boxShadow: `0 0 0 8px rgba(217,119,87,0.18)`, background: 'rgba(217,119,87,0.06)', opacity: on, transform: `scale(${1.03 - 0.03 * on})`}} />;
  })}</>
);
const ScreenSeg: React.FC<{seg: Extract<Seg, {kind: 'clip'}>}> = ({seg}) => {
  const fr = useCurrentFrame();
  const t = segToClip(seg.keeps, fr / FPS);
  const cards = CARDS[seg.clip] ?? [];
  const sp = splitAmount(t, cards);
  return (
    <AbsoluteFill>
      <ClaudeBg />
      <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transformOrigin: '0 0', overflow: 'hidden',
        transform: `translate(${SPLIT.x * sp}px, ${SPLIT.y * sp}px) scale(${1 + (SPLIT.s - 1) * sp})`, borderRadius: 26 * sp,
        boxShadow: sp > 0.01 ? `0 24px 60px rgba(20,20,19,${0.22 * sp})` : undefined}}>
        <OnCamSegment clip={seg.clip} from={seg.from} to={seg.to} keeps={seg.keeps} graphics={[]} punch={1} srcDir="oncam_c1" faceX={50}
          bg={<></>} overlay={(tt) => <><SlideHl clip={seg.clip} t={tt} /><ScreenOverlay clip={seg.clip} t={tt} /></>} />
      </div>
      <div style={{position: 'absolute', left: PANEL.x, top: 0, width: PANEL.w, height: 1000, display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
        {cards.map((c, i) => (t > c.a - 0.05 && t < c.b + 0.45 ? (
          <div key={i} style={{position: 'absolute', opacity: 1 - interpolate(t, [c.b, c.b + 0.35], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}}>{c.el(Math.round((t - c.a) * FPS))}</div>
        ) : null))}
      </div>
      {cards.map((c, i) => <Sequence key={`s${i}`} from={Math.round(((clipToSegSafe(seg.keeps, c.a)) ?? 0) * FPS)} durationInFrames={20} layout="none"><Audio src={staticFile('sfx/pop.wav')} volume={0.22} /></Sequence>)}
      <Audio src={staticFile('sfx/whoosh.wav')} volume={0.25} />
    </AbsoluteFill>
  );
};
const SegView: React.FC<{seg: Seg}> = ({seg}) => {
  if (seg.kind === 'title') return <TitleCard />;
  if (seg.kind === 'hold') return <ThinkCard />;
  if (seg.kind === 'end') return <EndCard />;
  if (seg.kind !== 'clip') return null;
  G ??= graphics();
  if (seg.clip >= 2 && seg.clip <= 5) return <ScreenSeg seg={seg} />;
  return <OnCamSegment clip={seg.clip} from={seg.from} to={seg.to} keeps={seg.keeps} graphics={G[seg.clip] ?? []} punch={1.04} srcDir="oncam_c1" faceX={50} bg={<ClaudeBg />} />;
};
export const MainC1: React.FC<{only?: string}> = ({only}) => {
  const items = layout();
  const base = only ? items.find((x) => x.seg.id === only)?.from ?? 0 : 0;
  return (
    <AbsoluteFill style={{background: K.ivory}}>
      {items.filter((x) => !only || x.seg.id === only).map(({seg, from, dur}) => (
        <Sequence key={seg.id} from={from - base} durationInFrames={dur} name={seg.id}><SegView seg={seg} /></Sequence>
      ))}
      <BurnedCaptions offset={base / FPS} words={capwords as [string, number, number][]} />
    </AbsoluteFill>
  );
};
export {ClipboardList};
