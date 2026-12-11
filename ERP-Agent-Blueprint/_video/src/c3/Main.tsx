import React from 'react';
import {AbsoluteFill, Audio, Easing, Img, interpolate, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {AlertTriangle, BarChart3, CheckCircle2, ClipboardList, Copy, FileText, GraduationCap, Lock, Mail, Package, PencilLine, Plus, Send, ShieldCheck, Truck, Upload} from 'lucide-react';
import {FPS, INTER} from '../theme';
import {pop, prog} from '../lib/anim';
import {OnCamSegment, Graphic} from '../components/OnCam';
import {BurnedCaptions} from '../components/BurnedCaptions';
import {clipInfo, cue, layout, Seg, SCREEN} from './timeline';
import {clipToSeg, segToClip} from '../timeline';
const clipToSegSafe = (k: [number, number][], t: number) => clipToSeg(k, t, true);
import {K, SERIF} from '../c1/theme1';
import capwords from '../data/capwords_c3.json';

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



// ---------------------------------------------------------------- title / activity / end cards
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
          Understanding Claude’s<br />Capabilities and Limitations
        </div>
        <div style={{height: 6, width: 260 * prog(f, 26, 44), background: K.coral, borderRadius: 3, marginTop: 36}} />
        <div style={{fontSize: 32, fontWeight: 500, color: K.muted, marginTop: 26, opacity: prog(f, 32, 46)}}>Module 1 · Lesson 3</div>
      </AbsoluteFill>
      <Audio src={staticFile('sfx/whoosh.wav')} volume={0.35} />
    </AbsoluteFill>
  );
};
const ActivityCard: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{fontFamily: INTER}}>
      <ClaudeBg />
      <AbsoluteFill style={{justifyContent: 'center', paddingLeft: 170, paddingRight: 170, opacity: pop(f, 0, 16)}}>
        <div style={{fontSize: 24, fontWeight: 700, letterSpacing: 5, color: K.clay, textTransform: 'uppercase'}}>Your activity</div>
        <div style={{fontFamily: SERIF, fontSize: 76, fontWeight: 500, color: K.ink, lineHeight: 1.1, marginTop: 16}}>Can you trust Claude’s answer?</div>
        <div style={{display: 'flex', gap: 22, marginTop: 34}}>
          {[['1', 'Ask Claude', 'Stock coverage for Product A (120 / 12), B (240 / 8) and C (60 / 0)'], ['2', 'Verify it yourself', 'Use a calculator or spreadsheet, not only Claude’s self-check'], ['3', 'Reflect', 'Zero demand? Any assumptions? Who approves the action?']].map(([n, h, b], i) => (
            <div key={n} style={{flex: 1, padding: '22px 24px', borderRadius: 20, background: K.paper, border: `2px solid ${K.line}`, opacity: pop(f, 10 + i * 8, 14)}}>
              <div style={{width: 44, height: 44, borderRadius: 22, background: K.coral, color: '#FFF', fontSize: 24, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{n}</div>
              <div style={{fontSize: 30, fontWeight: 700, color: K.ink, marginTop: 14}}>{h}</div>
              <div style={{fontSize: 22, fontWeight: 500, color: K.muted, marginTop: 8, lineHeight: 1.35}}>{b}</div>
            </div>))}
        </div>
        <div style={{display: 'flex', gap: 12, marginTop: 30}}>
          {['Generate', 'Verify', 'Review', 'Approve & act'].map((t, i) => <div key={t} style={{padding: '10px 20px', borderRadius: 999, background: K.coralSoft, color: K.clay, fontSize: 24, fontWeight: 700, opacity: pop(f, 36 + i * 4, 12)}}>{t}</div>)}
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
        <div style={{fontSize: 26, fontWeight: 700, letterSpacing: 5, color: K.clay, textTransform: 'uppercase', marginTop: 26, opacity: prog(f, 6, 16)}}>Next module</div>
        <div style={{fontFamily: SERIF, fontSize: 84, fontWeight: 500, color: K.ink, marginTop: 10, opacity: prog(f, 10, 22)}}>Practical Supply Chain Applications</div>
        <div style={{fontSize: 30, fontWeight: 500, color: K.muted, marginTop: 16, opacity: prog(f, 16, 28)}}>Agentic SCM · Claude at Work · Module 2</div>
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
const graphics = (): Record<string, Graphic[]> => {
  const c1 = clipInfo('1'), co = clipInfo('outro');
  const a1 = cue('1', 'But before') - 0.3;
  const ao = cue('outro', "Let's quickly") - 0.2;
  const r1 = (p: string) => rel(a1, cue('1', p));
  const ro = (p: string) => rel(ao, cue('outro', p));
  return {
    '1': [
      {a: c1.from + 0.2, b: a1 - 0.2, el: ({f}) => <LowerTitle f={f} title="Welcome back to Agentic SCM" sub="Claude at Work · Module 1 · Lesson 3" />},
      {a: a1, b: c1.to + 0.5, side: true, el: ({f}) => (
        <Card f={f} kicker="This lesson" title="Both sides of Claude">
          <Row f={f} at={r1('It can help')} I={BarChart3 as I}>Analyze and organize data</Row>
          <Row f={f} at={r1('write')} I={Mail as I}>Write communication and reports</Row>
          <Row f={f} at={r1('However, it can')} I={AlertTriangle as I}>It can make mistakes</Row>
          <Row f={f} at={r1('In this lesson')} I={ShieldCheck as I}>Use it effectively and responsibly</Row>
        </Card>)},
    ],
    outro: [
      {a: ao, b: co.to + 0.5, side: true, el: ({f}) => (
        <Card f={f} kicker="Recap" title="Assistant, not authority">
          <Row f={f} at={ro('Claude can help')} I={FileText as I}>Text, files, analysis and documents</Row>
          <Row f={f} at={ro('We also explored')} I={Truck as I}>Procurement to reporting</Row>
          <Row f={f} at={ro('But we saw')} I={AlertTriangle as I}>Mistakes · no company rules · no system access</Row>
          <Row f={f} at={ro('Most importantly')} I={CheckCircle2 as I}>Verify before you decide</Row>
          <Row f={f} at={ro('In the next module')} I={GraduationCap as I}>Next: practical applications</Row>
        </Card>)},
    ],
  };
};
let G: Record<string, Graphic[]> | null = null;


// ---------------------------------------------------------------- screen-clip overlays: privacy blurs + section label
type Blur = {x: number; y: number; w: number; h: number; a?: number; b?: number};
const AV_WORK: Blur = {x: 1654, y: 94, w: 32, h: 32};        // Chrome "Work" profile picture
const AV_P2: Blur[] = [{x: 1706, y: 93, w: 34, h: 34}, {x: 280, y: 142, w: 150, h: 26}];  // second Chrome profile + bookmark
const ARTIFACTS = (a: number, b: number): Blur => ({x: 592, y: 798, w: 736, h: 176, a, b});  // "Recent artifacts" on the Claude home page
const BLURS: Record<string, Blur[]> = {
  '2b': [AV_WORK, {x: 1704, y: 170, w: 48, h: 48, a: 0, b: 6.4}, ARTIFACTS(6.1, 12.4)],
  '2c': [AV_WORK, {x: 592, y: 526, w: 740, h: 330, a: 29.9, b: 33.9}, {x: 560, y: 432, w: 258, h: 352, a: 33.6, b: 37.1}, {x: 352, y: 805, w: 176, h: 38, a: 33.6, b: 37.1}],
  '2d': [AV_WORK, ARTIFACTS(0, 10.4)],
  '4b': [...AV_P2, {x: 1125, y: 478, w: 135, h: 82, a: 0, b: 30.3}], '4c': AV_P2,  // 4b: user's first name in the greeting
  '5b': [AV_WORK, ARTIFACTS(0, 7.4)],
};
const SECTION: Record<string, [string, string]> = {
  '2a': ['What can Claude do?', 'Four main capabilities'],
  '2b': ['Demo 1 · Work with text', 'Turn a supplier update into an action summary'],
  '2c': ['Demo 2 · Work with files', 'Stock coverage from an uploaded spreadsheet'],
  '2d': ['Demo 3 · Create business content', 'A supplier follow-up email'],
  '3': ['Where can Claude help?', 'Six supply chain areas'],
  '4a': ['Claude’s limitations', 'A fluent answer is not automatically a correct one'],
  '4b': ['Demo 4 · A missing delivery date', 'Check the answer against the source'],
  '4c': ['Demo 5 · Improve the instruction', 'Only confirmed facts'],
  '5a': ['Human verification', 'Before any business action'],
  '5b': ['Demo 6 · Verify stock coverage', 'Check the calculation yourself'],
  '6': ['Protect business information', 'Check your policy before uploading'],
};

const ScreenOverlay: React.FC<{clip: string; t: number}> = ({clip, t}) => {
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
    <div style={{maxHeight: 220 * p, marginBottom: 10 * p, overflow: 'hidden'}}><div style={{display: 'flex', alignItems: 'center', gap: 14, padding: '11px 14px', borderRadius: 14, background: tone ? '#FDF1EC' : K.cream, border: `2px solid ${tone ? '#F2C9B8' : K.line}`,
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
/** Prompts exactly as typed in the video; the group being explained is highlighted. */
const UPDATE1 = ['Supplier Update:', 'Supplier: ABC Components', 'The supplier has informed us that the delivery of electronic components will be delayed.', 'The revised delivery date is not yet confirmed.',
  'The supplier will provide another update shortly.', 'Act as a supply chain assistant.', 'Summarize the supplier update below.', 'Present the result under these headings:', '1. Main issue', '2. Business impact',
  '3. Information still required', '4. Suggested follow-up action', 'Keep the response concise and professional.', 'Do not invent any missing information.'];
const FILEP = ['I have uploaded a fictional inventory data file.', 'Please review the information and:', '1. Summarize the current stock levels.', '2. Calculate stock coverage in days for each product.',
  '3. Identify products with relatively low stock coverage.', '4. Present the results in a table.', '5. Explain the formula used.', 'Use:', 'Stock Coverage = Current Stock / Average Daily Demand',
  'Do not change the original data.', 'Flag any missing or unclear information.'];
const EMAILP = ['Act as a procurement professional.', 'Write a professional email to a supplier.', 'Context:', 'The supplier has informed us that an order will be delayed.', 'We need to ask:',
  '1. What caused the delay?', '2. What is the confirmed revised delivery date?', '3. Will the delay affect the remaining order quantity?', 'Requirements:', '- Keep the email polite and professional.',
  '- Use clear and simple language.', '- Do not invent details.', '- Do not make any commitments on behalf of our company.'];
const DATEP = ['A supplier has informed us that an order will be delayed.', 'The original delivery date was 15 December 2026.', 'The supplier has not confirmed a revised delivery date.',
  'Write a short operational update explaining the delay and the expected delivery date.'];
const FACTSP = ['Review the supplier information again.', 'Prepare a short operational update using only the confirmed facts.', 'Clearly state:', '1. The original delivery date.', '2. The confirmed delay.',
  '3. The revised delivery date status.', '4. The information we still need from the supplier.', 'Do not estimate or invent a revised date.', 'Clearly label any information that is not confirmed.'];
const STOCKP = ['We have the following inventory information:', 'Product A:', 'Current stock: 100 units', 'Average daily demand: 10 units', 'Product B:', 'Current stock: 300 units', 'Average daily demand: 5 units',
  'Product C:', 'Current stock: 50 units', 'Average daily demand: 0 units', 'Calculate stock coverage in days for each product.', 'Use this formula:', 'Stock Coverage = Current Stock / Average Daily Demand',
  'Show the formula and calculation for each product.', 'If the calculation cannot be performed, explain why.', 'Do not invent or change any input values.'];
const REVIEWP = ['Review your previous calculations.', 'Show the formula used for each product.', 'Check whether each result is mathematically correct.',
  'Explain why Product C cannot have a meaningful stock coverage calculation using the supplied data.', 'Do not change the original input values.'];
/** marks: [firstLine, lastLine, clipTime] – the latest started mark is highlighted. */
const PromptBox: React.FC<{f: number; a: number; kicker: string; lines: string[]; marks: [number, number, number][]; size?: number; children?: React.ReactNode}> = ({f, a, kicker, lines, marks, size = 20, children}) => {
  const cur = marks.filter((m) => f >= at(a, m[2])).sort((p, q) => p[2] - q[2]).pop();
  return (
    <PCard f={f} kicker={kicker}>
      <div style={{padding: '12px 14px', borderRadius: 14, background: K.cream, border: `2px solid ${K.line}`, fontSize: size, lineHeight: 1.36, color: K.ink}}>
        {lines.map((l, i) => {
          const hot = cur && i >= cur[0] && i <= cur[1];
          const head = /^[A-Za-z ]+:$/.test(l) && l.length < 26;
          return <div key={i} style={{padding: '1px 6px', margin: head && i > 0 ? '7px 0 0' : '0', borderRadius: 7, fontWeight: head ? 800 : 400,
            color: head ? K.clay : K.ink, background: hot ? `${K.coral}33` : 'transparent', boxShadow: hot ? `inset 4px 0 0 ${K.coral}` : undefined}}>{l}</div>;
        })}
      </div>
      {children}
    </PCard>
  );
};
/** frames since the card started, for an absolute clip time */
const at = (a: number, t: number) => Math.round((t - a) * FPS);
/** A step-by-step card for a slide: the item being spoken is shown large, the others as chips. */
const SeqCard: React.FC<{f: number; a: number; kicker: string; items: [string, string, boolean?][]; times: number[]}> = ({f, a, kicker, items, times}) => {
  const k = times.reduce((acc, x, i) => (f >= at(a, x) ? i : acc), 0);
  const kf = f - at(a, times[k]);
  const [h, b, warn] = items[k];
  return (
    <PCard f={f} kicker={`${kicker} · ${k + 1} of ${items.length}`} title={h}>
      <div style={{padding: '14px 16px', borderRadius: 14, background: warn ? '#FDF1EC' : K.cream, border: `2px solid ${warn ? '#F2C9B8' : K.line}`, fontSize: 23, fontWeight: 600, color: K.ink, lineHeight: 1.32,
        opacity: pop(kf, 0, 10)}}>{b}</div>
      <div style={{display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 14}}>
        {items.map(([t], i) => <div key={i} style={{width: 34, height: 34, borderRadius: 17, fontSize: 16, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center',
          background: i === k ? K.coral : i < k ? K.coralSoft : K.cream, color: i === k ? '#FFF' : i < k ? K.clay : K.muted, border: `1.5px solid ${i <= k ? K.coral : K.line}`}}>{i + 1}</div>)}
      </div>
    </PCard>
  );
};
/** Claude's own words, quoted from the response on screen. */
const Said: React.FC<{f: number; at: number; children: React.ReactNode}> = ({f, at: s, children}) => {
  const p = pop(f, s, 12);
  return <div style={{maxHeight: 200 * p, marginBottom: 10 * p, overflow: 'hidden', opacity: p}}>
    <div style={{padding: '10px 14px', borderRadius: 12, background: '#F0EEE6', borderLeft: `5px solid ${K.coral}`, fontFamily: SERIF, fontSize: 22, lineHeight: 1.3, color: K.ink}}>“{children}”</div></div>;
};
const cards_ = (): Record<string, SCard[]> => {
  const c = (n: string, p: string, k = 0) => cue(n, p, k);
  const t2a = [c('2a', 'First, Claude'), c('2a', 'Second,'), c('2a', 'Third,'), c('2a', 'The fourth')];
  const t3 = [c('3', 'In procurement'), c('3', 'In inventory management'), c('3', 'In logistics'), c('3', 'For demand planning'), c('3', 'In warehouse operations'), c('3', 'And finally')];
  const t4a = [c('4a', 'First, Claude'), c('4a', 'Second, Claude'), c('4a', 'Third, the'), c('4a', 'And the fourth'), c('4a', 'The fifth')];
  const t5a = [c('5a', 'First, Claude'), c('5a', 'Second, we'), c('5a', 'The third'), c('5a', 'Finally, an')];
  const i2a = clipInfo('2a'), i4a = clipInfo('4a'), i6 = clipInfo('6');
  return {
    '2a': [{a: t2a[0] - 0.2, b: i2a.to, el: (f) => <SeqCard f={f} a={t2a[0] - 0.2} kicker="Capability" times={t2a} items={[
      ['Work with text', 'Summarize a supplier email, a delivery update or an operations report.'],
      ['Work with files', 'Upload Excel, CSV or PDF files, if your account supports it.'],
      ['Analyze information', 'Identify trends, compare values, highlight unusual results.'],
      ['Create business content', 'Supplier emails, management summaries, reports and SOPs.']]} />}],
    '2b': [
      {a: 7.6, b: 51.4, el: (f) => <PromptBox f={f} a={7.6} kicker="The update + the prompt" lines={UPDATE1} size={16.5} marks={[[0, 4, 7.9], [5, 7, 31.7], [8, 8, 36.2], [9, 9, 37.5], [10, 10, 39.1], [11, 11, 40.6], [13, 13, 42.6]]} />},
      {a: 59.6, b: 91.0, el: (f) => <PCard f={f} kicker="Claude’s response" title="Organized into four headings">
        <Said f={f} at={at(59.6, 64.4)}>It hasn’t confirmed a new delivery date and has promised a further update “shortly.”</Said>
        <PRow f={f} at={at(59.6, 71.0)} I={ClipboardList as I}>Lists the information still required</PRow>
        <PRow f={f} at={at(59.6, 82.4)} I={AlertTriangle as I} tone="warn">It organized our information. It did not contact the supplier.</PRow></PCard>},
    ],
    '2c': [
      {a: 7.4, b: 24.6, el: (f) => <PCard f={f} kicker="The practice file (fictional)" title="Inventory workbook">
        <PRow f={f} at={10} I={Package as I}>Product A · 100 units · 10 / day</PRow>
        <PRow f={f} at={20} I={Package as I}>Product B · 300 units · 5 / day</PRow>
        <PRow f={f} at={30} I={Package as I}>Product C · 50 units · 2 / day</PRow></PCard>},
      {a: 25.3, b: 38.6, el: (f) => <PCard f={f} kicker="Upload a file" title="Three clicks">
        <PRow f={f} at={at(25.3, 26.4)} I={Plus as I} n={1}>Click the + icon</PRow>
        <PRow f={f} at={at(25.3, 28.5)} I={Upload as I} n={2}>Upload → add files</PRow>
        <PRow f={f} at={at(25.3, 33.0)} I={FileText as I} n={3}>Choose the Excel file → Open</PRow></PCard>},
      {a: 51.4, b: 79.0, el: (f) => <PromptBox f={f} a={51.4} kicker="The prompt" lines={FILEP} size={18.5} marks={[[0, 0, 54.4], [2, 2, 59.4], [3, 3, 61.8], [4, 4, 64.9], [5, 5, 67.7], [6, 6, 69.4], [7, 8, 70.8]]} />},
      {a: 90.6, b: 128.0, el: (f) => <PCard f={f} kicker="Claude’s response" title="Stock coverage (days)">
        <PRow f={f} at={at(90.6, 98.0)} I={AlertTriangle as I} tone="warn">Product A · 100 ÷ 10 = 10 days (lowest)</PRow>
        <PRow f={f} at={at(90.6, 104.6)} I={Package as I}>Product C · 50 ÷ 2 = 25 days</PRow>
        <PRow f={f} at={at(90.6, 105.4)} I={Package as I}>Product B · 300 ÷ 5 = 60 days</PRow>
        <Big f={f} at={at(90.6, 114.1)}>Verify against the original spreadsheet.</Big></PCard>},
    ],
    '2d': [
      {a: 13.0, b: 53.2, el: (f) => <PromptBox f={f} a={13.0} kicker="The prompt" lines={EMAILP} size={18.5} marks={[[0, 1, 13.4], [2, 2, 25.0], [4, 4, 26.0], [8, 8, 28.3], [2, 3, 29.4], [4, 4, 36.1], [5, 5, 40.6], [6, 6, 41.8], [7, 7, 44.6], [8, 12, 48.2]]} />},
      {a: 58.2, b: 101.8, el: (f) => <PCard f={f} kicker="Claude’s response" title="A first draft in seconds">
        <PRow f={f} at={at(58.2, 63.6)} I={PencilLine as I}>Review it, change it, use it as a starting point</PRow>
        <PRow f={f} at={at(58.2, 70.0)} I={Copy as I}>Copy: the full email</PRow>
        <PRow f={f} at={at(58.2, 74.9)} I={Send as I}>Open in Mail: send from your account</PRow>
        <PRow f={f} at={at(58.2, 94.6)} I={AlertTriangle as I} tone="warn">Check supplier name, order details, dates and tone</PRow></PCard>},
    ],
    '3': [{a: t3[0] - 0.2, b: clipInfo('3').to, el: (f) => <SeqCard f={f} a={t3[0] - 0.2} kicker="Use case" times={t3} items={[
      ['Procurement', 'Draft supplier emails, summarize quotations, organize information for comparison.'],
      ['Inventory', 'Analyze stock levels, calculate stock coverage, highlight low or excess stock.'],
      ['Logistics', 'Summarize delivery updates and prepare delay reports.'],
      ['Demand planning', 'Review historical demand and patterns. Not a replacement for a forecasting system.', true],
      ['Warehouse', 'Prepare SOPs, checklists and work instructions.'],
      ['Reporting', 'Turn operational data into summaries managers can understand.']]} />}],
    '4a': [{a: t4a[0] - 0.2, b: i4a.to, el: (f) => <SeqCard f={f} a={t4a[0] - 0.2} kicker="Limitation" times={t4a} items={[
      ['It can be wrong', 'An answer can sound professional and confident without being correct.', true],
      ['It doesn’t know your rules', 'Supplier agreements, purchasing rules, approval procedures: only if you provide them.', true],
      ['Calculations need checking', 'Check important numbers, formulas and source data.', true],
      ['No automatic system access', 'ERP, WMS, TMS or supplier portals need configured integrations and permissions.', true],
      ['It shouldn’t decide alone', 'POs, supplier selection, inventory changes and payments follow your approval process.', true]]} />}],
    '4b': [
      {a: 8.0, b: 31.0, el: (f) => <PromptBox f={f} a={8.0} kicker="The prompt" lines={DATEP} size={22} marks={[[0, 0, 8.3], [1, 1, 15.3], [2, 2, 20.5], [3, 3, 23.7]]} />},
      {a: 40.0, b: 70.85, el: (f) => <PCard f={f} kicker="Check it against the source" title="Does the input contain a revised date?">
        <Big f={f} at={at(40.0, 48.9)}>No. And Claude didn’t invent one.</Big>
        <Said f={f} at={at(40.0, 49.6)}>Revised delivery date: Not yet confirmed.</Said>
        <PRow f={f} at={at(40.0, 50.7)} I={AlertTriangle as I} tone="warn">A specific or estimated date here would be unsupported</PRow>
        <PRow f={f} at={at(40.0, 65.3)} I={ShieldCheck as I}>Never copy an unverified date into an update</PRow></PCard>},
    ],
    '4c': [
      {a: 1.5, b: 37.0, el: (f) => <PromptBox f={f} a={1.5} kicker="The follow-up prompt" lines={FACTSP} size={19.5} marks={[[1, 1, 8.2], [8, 8, 10.8], [1, 1, 20.2], [2, 2, 24.1], [3, 3, 26.8], [4, 4, 28.7], [5, 5, 30.1], [6, 6, 32.3]]} />},
      {a: 39.0, b: 54.6, el: (f) => <PCard f={f} kicker="Claude’s response" title="Only confirmed facts">
        <Said f={f} at={at(39.0, 45.6)}>NOT CONFIRMED. The supplier has not provided a revised delivery date.</Said>
        <Big f={f} at={at(39.0, 49.2)}>Sometimes the most useful answer is: we don’t know yet.</Big></PCard>},
    ],
    '5a': [
      {a: t5a[0] - 0.2, b: c('5a', 'For example') - 0.3, el: (f) => <SeqCard f={f} a={t5a[0] - 0.2} kicker="Step" times={t5a} items={[
        ['Generate', 'Claude prepares an output: an inventory analysis, a supplier email or a report.'],
        ['Verify', 'Check the source data, calculations, dates and assumptions.'],
        ['Review', 'Compare it with company policies and operational requirements.'],
        ['Approve & act', 'An authorized person approves and takes the business action.']]} />},
      {a: c('5a', 'For example'), b: clipInfo('5a').to, el: (f) => <PCard f={f} kicker="For example" title={<>Low stock coverage?<br /><span style={{color: K.clay}}>The PO still follows your approval process.</span></>} />},
    ],
    '5b': [
      {a: 5.6, b: 42.8, el: (f) => <PromptBox f={f} a={5.6} kicker="The prompt" lines={STOCKP} size={16.5} marks={[[1, 9, 9.2], [1, 3, 15.9], [4, 6, 16.8], [7, 9, 18.0], [10, 12, 20.1], [12, 12, 25.4], [14, 14, 30.5], [15, 15, 36.3]]} />},
      {a: 51.2, b: 92.0, el: (f) => <PCard f={f} kicker="Let’s verify it ourselves" title="Stock coverage">
        <PRow f={f} at={at(51.2, 54.5)} I={CheckCircle2 as I}>A · 100 ÷ 10 = 10 days</PRow>
        <PRow f={f} at={at(51.2, 60.1)} I={CheckCircle2 as I}>B · 300 ÷ 5 = 60 days</PRow>
        <PRow f={f} at={at(51.2, 64.9)} I={AlertTriangle as I} tone="warn">C · 50 ÷ 0 → undefined (zero demand)</PRow>
        <Big f={f} at={at(51.2, 80.4)}>Understand the calculation, then verify it.</Big></PCard>},
      {a: 98.0, b: 121.5, el: (f) => <PromptBox f={f} a={98.0} kicker="The review prompt" lines={REVIEWP} size={21} marks={[[0, 0, 100.4], [1, 1, 102.4], [2, 2, 104.6], [3, 3, 107.6], [4, 4, 113.7]]} />},
      {a: 123.5, b: 160.0, el: (f) => <PCard f={f} kicker="Claude’s self-review" title="All three results hold">
        <PRow f={f} at={at(123.5, 128.7)} I={CheckCircle2 as I}>A: 100 ÷ 10 = 10 days</PRow>
        <PRow f={f} at={at(123.5, 130.6)} I={CheckCircle2 as I}>B: 300 ÷ 5 = 60 days</PRow>
        <PRow f={f} at={at(123.5, 132.0)} I={CheckCircle2 as I}>C: 50 ÷ 0 = undefined, and why</PRow>
        <PRow f={f} at={at(123.5, 147.2)} I={AlertTriangle as I} tone="warn">Self-review is not independent verification: use Excel, a calculator or an approved system</PRow></PCard>},
    ],
    '6': [
      {a: c('6', 'In supply chain'), b: c('6', 'Before uploading') - 0.2, el: (f) => <PCard f={f} kicker="Sensitive in supply chain" title="Handle with care">
        {['Supplier quotations', 'Pricing agreements', 'Customer details', 'Purchase orders', 'Internal reports'].map((x, i) => <PRow key={x} f={f} at={10 + i * 10} I={Lock as I}>{x}</PRow>)}</PCard>},
      {a: c('6', 'Before uploading'), b: i6.to, el: (f) => <PCard f={f} kicker="Before you upload" title="Follow your organization’s policy">
        <PRow f={f} at={0} I={ShieldCheck as I}>Check your AI policy and data-handling rules</PRow>
        <PRow f={f} at={at(c('6', 'Before uploading'), c('6', 'For our practice'))} I={Package as I}>Practise with fictional or anonymized data</PRow>
        <PRow f={f} at={at(c('6', 'Before uploading'), c('6', 'Do not assume'))} I={AlertTriangle as I} tone="warn">Available doesn’t mean safe to upload</PRow></PCard>},
    ],
  };
};
let CARDS: Record<string, SCard[]> | null = null;
/** Highlight boxes (1920×1080 screen coordinates, measured on the captures). */
const R = (x: number, y: number, w: number, h: number) => ({x, y, w, h});
const BULLET = (y: number, x1: number) => R(246, y, x1 - 246, 46);
const hls = (): Record<string, Hl[]> => {
  const c = (n: string, p: string) => cue(n, p);
  const seq = (n: string, rs: {x: number; y: number; w: number; h: number}[], ts: number[], end: number): Hl[] => rs.map((r, i) => ({r, a: ts[i], b: (ts[i + 1] ?? end) - 0.1}));
  const tile2a = [R(229, 358, 711, 207), R(976, 358, 712, 207), R(229, 620, 711, 207), R(976, 620, 712, 207)];
  const rows3 = [[373, 1160], [429, 1070], [484, 1037], [539, 1139], [595, 919], [650, 1090]].map(([y, x1]) => BULLET(y - 24, x1));
  const lim = [R(246, 352, 758, 42), R(246, 405, 1278, 42), R(246, 458, 790, 42), R(246, 511, 1340, 42), R(246, 564, 1338, 84)];
  const tile5a = [R(209, 433, 351, 337), R(602, 433, 350, 337), R(995, 433, 350, 337), R(1387, 433, 351, 337)];
  const priv = [R(246, 366, 702, 40), R(246, 421, 1388, 82), R(246, 516, 1084, 40), R(246, 571, 906, 40)];
  return {
    '2a': seq('2a', tile2a, [c('2a', 'First, Claude'), c('2a', 'Second,'), c('2a', 'Third,'), c('2a', 'The fourth')], clipInfo('2a').to),
    '2b': [{r: R(540, 500, 775, 68), a: 64.4, b: 70.6}, {r: R(540, 818, 560, 170), a: 71.0, b: 75.0}],
    '2c': [{r: R(540, 565, 845, 250), a: 92.4, b: 97.9}, {r: R(540, 630, 845, 58), a: 98.0, b: 108.2}, {r: R(540, 882, 520, 52), a: 114.1, b: 116.6}],
    '2d': [{r: R(553, 713, 88, 35), a: 70.3, b: 74.8}, {r: R(646, 713, 180, 35), a: 74.9, b: 79.2},
      {r: R(598, 437, 214, 27), a: 96.7, b: 101.8}, {r: R(778, 391, 114, 27), a: 98.1, b: 101.8}, {r: R(1043, 482, 116, 27), a: 98.1, b: 101.8}, {r: R(833, 686, 62, 27), a: 99.3, b: 101.8}],
    '3': seq('3', rows3, [c('3', 'In procurement'), c('3', 'In inventory management'), c('3', 'In logistics'), c('3', 'For demand planning'), c('3', 'In warehouse operations'), c('3', 'And finally')], c('3', 'The important point')),
    '4a': seq('4a', lim, [c('4a', 'First, Claude'), c('4a', 'Second, Claude'), c('4a', 'Third, the'), c('4a', 'And the fourth'), c('4a', 'The fifth')], clipInfo('4a').to),
    '4b': [{r: R(437, 443, 930, 60), a: 44.4, b: 46.7}, {r: R(437, 517, 950, 60), a: 46.8, b: 58.0}],
    '4c': [{r: R(437, 630, 965, 88), a: 45.6, b: 49.1}, {r: R(437, 735, 965, 170), a: 49.2, b: 54.6}],
    '5a': seq('5a', tile5a, [c('5a', 'First, Claude'), c('5a', 'Second, we'), c('5a', 'The third'), c('5a', 'Finally, an')], c('5a', 'For example') - 0.2),
    '5b': [{r: R(540, 364, 840, 38), a: 54.5, b: 60.0}, {r: R(540, 406, 840, 38), a: 60.1, b: 64.8}, {r: R(540, 448, 840, 38), a: 64.9, b: 72.1}, {r: R(536, 510, 780, 76), a: 72.2, b: 79.6},
      {r: R(540, 468, 710, 124), a: 128.7, b: 130.5}, {r: R(540, 609, 710, 124), a: 130.6, b: 132.2}, {r: R(540, 670, 765, 146), a: 133.6, b: 135.0}, {r: R(540, 836, 785, 136), a: 135.1, b: 143.0}],
    '6': [{r: priv[1], a: c('6', 'In supply chain'), b: c('6', 'Before uploading') - 0.1}, {r: priv[2], a: c('6', 'Before uploading'), b: c('6', 'For our practice') - 0.1},
      {r: priv[0], a: c('6', 'For our practice'), b: c('6', 'Do not assume') - 0.1}, {r: priv[1], a: c('6', 'Do not assume'), b: c('6', 'Always follow') - 0.1}, {r: priv[2], a: c('6', 'Always follow'), b: i6end()}],
  };
};
const i6end = () => clipInfo('6').to;
let HLS: Record<string, Hl[]> | null = null;

const SlideHl: React.FC<{clip: string; t: number}> = ({clip, t}) => (
  <>{((HLS ??= hls())[clip] ?? []).map((h, i) => {
    const on = Math.min(interpolate(t, [h.a, h.a + 0.25], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}), interpolate(t, [h.b, h.b + 0.3], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}));
    if (on <= 0.01) return null;
    return <div key={i} style={{position: 'absolute', left: h.r.x - 8, top: h.r.y - 8, width: h.r.w + 16, height: h.r.h + 16, borderRadius: 22, border: `6px solid ${K.coral}`,
      boxShadow: `0 0 0 8px rgba(217,119,87,0.18)`, background: 'rgba(217,119,87,0.06)', opacity: on, transform: `scale(${1.03 - 0.03 * on})`}} />;
  })}</>
);
const ScreenSeg: React.FC<{seg: Extract<Seg, {kind: 'clip'}>}> = ({seg}) => {
  const fr = useCurrentFrame();
  const t = segToClip(seg.keeps, fr / FPS);
  const cards = (CARDS ??= cards_())[seg.clip] ?? [];
  const sp = splitAmount(t, cards);
  return (
    <AbsoluteFill>
      <ClaudeBg />
      <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transformOrigin: '0 0', overflow: 'hidden',
        transform: `translate(${SPLIT.x * sp}px, ${SPLIT.y * sp}px) scale(${1 + (SPLIT.s - 1) * sp})`, borderRadius: 26 * sp,
        boxShadow: sp > 0.01 ? `0 24px 60px rgba(20,20,19,${0.22 * sp})` : undefined}}>
        <OnCamSegment clip={seg.clip} from={seg.from} to={seg.to} keeps={seg.keeps} graphics={[]} punch={1} srcDir="oncam_c3" faceX={50}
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
  if (seg.kind === 'hold') return <ActivityCard />;
  if (seg.kind === 'end') return <EndCard />;
  if (seg.kind !== 'clip') return null;
  G ??= graphics();
  if (SCREEN.includes(seg.clip)) return <ScreenSeg seg={seg} />;
  return <OnCamSegment clip={seg.clip} from={seg.from} to={seg.to} keeps={seg.keeps} graphics={G[seg.clip] ?? []} punch={1.04} srcDir="oncam_c3" faceX={50} bg={<ClaudeBg />} />;
};
export const MainC3: React.FC<{only?: string}> = ({only}) => {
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
