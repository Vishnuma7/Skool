import React from 'react';
import {AbsoluteFill, Audio, Easing, Img, interpolate, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {AlertTriangle, CalendarDays, CheckCircle2, ClipboardList, FileText, GraduationCap, Hash, Mail, MessageSquare, Package, PencilLine, Repeat, ShieldCheck, Target, Truck, UserCheck, Wand2} from 'lucide-react';
import {FPS, INTER} from '../theme';
import {pop, prog} from '../lib/anim';
import {OnCamSegment, Graphic} from '../components/OnCam';
import {BurnedCaptions} from '../components/BurnedCaptions';
import {clipInfo, cue, HOLD, layout, Seg} from './timeline';
import {clipToSeg, segToClip} from '../timeline';
const clipToSegSafe = (k: [number, number][], t: number) => clipToSeg(k, t, true);
import {K, SERIF} from '../c1/theme1';
import capwords from '../data/capwords_c2.json';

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
          Writing Effective Prompts<br />for Supply Chain Tasks
        </div>
        <div style={{height: 6, width: 260 * prog(f, 26, 44), background: K.coral, borderRadius: 3, marginTop: 36}} />
        <div style={{fontSize: 32, fontWeight: 500, color: K.muted, marginTop: 26, opacity: prog(f, 32, 46)}}>Module 1 · Chapter 2</div>
      </AbsoluteFill>
      <Audio src={staticFile('sfx/whoosh.wav')} volume={0.35} />
    </AbsoluteFill>
  );
};
const SIX = ['Role', 'Task', 'Context', 'Input', 'Output', 'Constraints'];
const ActivityCard: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{fontFamily: INTER}}>
      <ClaudeBg />
      <AbsoluteFill style={{justifyContent: 'center', paddingLeft: 170, paddingRight: 170, opacity: pop(f, 0, 16)}}>
        <div style={{fontSize: 24, fontWeight: 700, letterSpacing: 5, color: K.clay, textTransform: 'uppercase'}}>Your activity</div>
        <div style={{fontFamily: SERIF, fontSize: 76, fontWeight: 500, color: K.ink, lineHeight: 1.1, marginTop: 16}}>Turn a basic prompt into a better prompt</div>
        <div style={{display: 'flex', gap: 22, marginTop: 34}}>
          {[['1', 'Try the basic prompt', '"Write an email to a supplier about a delayed delivery."'], ['2', 'Rebuild it with the 6 parts', 'Global Industrial Supplies · PO-2086 · 18 Dec 2026'], ['3', 'Compare and refine', 'Does it reference the PO and ask the right questions?']].map(([n, h, b], i) => (
            <div key={n} style={{flex: 1, padding: '22px 24px', borderRadius: 20, background: K.paper, border: `2px solid ${K.line}`, opacity: pop(f, 10 + i * 8, 14)}}>
              <div style={{width: 44, height: 44, borderRadius: 22, background: K.coral, color: '#FFF', fontSize: 24, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{n}</div>
              <div style={{fontSize: 30, fontWeight: 700, color: K.ink, marginTop: 14}}>{h}</div>
              <div style={{fontSize: 22, fontWeight: 500, color: K.muted, marginTop: 8, lineHeight: 1.35}}>{b}</div>
            </div>))}
        </div>
        <div style={{display: 'flex', gap: 12, marginTop: 30}}>
          {SIX.map((t, i) => <div key={t} style={{padding: '10px 20px', borderRadius: 999, background: K.coralSoft, color: K.clay, fontSize: 24, fontWeight: 700, opacity: pop(f, 36 + i * 4, 12)}}>{t}</div>)}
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
        <div style={{fontFamily: SERIF, fontSize: 84, fontWeight: 500, color: K.ink, marginTop: 10, opacity: prog(f, 10, 22)}}>Writing Supplier Emails</div>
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
  const a1 = cue(1, 'The quality') - 0.3;
  const a6 = cue(6, 'The main thing') - 0.3;
  const r1 = (p: string) => rel(a1, cue(1, p));
  const r6 = (p: string) => rel(a6, cue(6, p));
  return {
    1: [
      {a: c1.from + 0.2, b: cue(1, 'But there') - 0.2, el: ({f}) => <LowerTitle f={f} title="Welcome back to Agentic SCM" sub="Claude at Work · Module 1 · Chapter 2" />},
      {a: a1, b: c1.to + 0.5, side: true, el: ({f}) => (
        <Card f={f} kicker="Why prompts matter" title="Your prompt decides the answer">
          <Row f={f} at={r1('If we give')} I={AlertTriangle as I}>Basic or unclear → a generic answer</Row>
          <Row f={f} at={r1('right context')} I={ClipboardList as I}>Give the right context</Row>
          <Row f={f} at={r1('explain exactly')} I={Target as I}>Explain exactly what you need</Row>
          <Row f={f} at={r1('specify the expected')} I={FileText as I}>Specify the expected output</Row>
        </Card>)},
    ],
    6: [
      {a: a6, b: c6.to + 0.5, side: true, el: ({f}) => (
        <Card f={f} kicker="Remember" title="The six-part framework">
          <Chips f={f} items={[['Role', r6('Role')], ['Task', r6('Task')], ['Context', r6('Context')], ['Input', r6('Input')], ['Output', r6('Output')], ['Constraints', r6('and Constimates')]]} />
          <div style={{height: 20}} />
          <Row f={f} at={r6('You can use')} I={Mail as I}>Emails, inventory, quotations, reports</Row>
          <Row f={f} at={r6("Don't worry")} I={Repeat as I}>Practice makes it easier</Row>
          <Row f={f} at={r6('Before moving')} I={PencilLine as I}>Complete the activity below</Row>
          <Row f={f} at={r6('In our next')} I={GraduationCap as I}>Next: writing supplier emails</Row>
        </Card>)},
    ],
  };
};
let G: Record<number, Graphic[]> | null = null;


// ---------------------------------------------------------------- screen-clip overlays: privacy blurs + section label
type Blur = {x: number; y: number; w: number; h: number; a?: number; b?: number};
const AVATAR: Blur = {x: 1704, y: 90, w: 38, h: 38};  // Chrome profile picture
const BLURS: Record<number, Blur[]> = {2: [AVATAR], 4: [AVATAR], 5: [AVATAR]};
const SECTION: Record<number, [string, string]> = {
  2: ['Why prompts matter', 'A weak prompt vs. a detailed prompt'],
  3: ['The six-part prompt framework', 'Role · Task · Context · Input · Output · Constraints'],
  4: ['Live demo', 'A supplier-delay email with a structured prompt'],
  5: ['Common prompting mistakes', 'And how to refine a response'],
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
const WEAK = ['Write an email to a supplier.'];
const IMPROVED = ['Act as a procurement professional.', 'Write a professional email to a supplier asking for an update on a delayed delivery.', 'The email should politely ask for:',
  '1. The reason for the delay.', '2. The revised expected delivery date.', '3. Whether the delay will affect the remaining orders.', 'Use a polite but professional tone.', 'Keep the email concise.',
  'Do not invent any order numbers or delivery dates.'];
const STRUCT = ['Act as an experienced procurement professional.', 'TASK:', 'Draft a professional follow-up email to a supplier regarding a delayed purchase order.',
  'CONTEXT:', 'Our supplier has informed us that the delivery of an order will be delayed.', 'INPUT INFORMATION:', 'Supplier: ABC Components', 'Product: Electronic components',
  'Purchase Order: PO-1045', 'Original delivery date: 15 December 2026', 'Revised delivery date: Not yet confirmed', 'EXPECTED OUTPUT:', 'Write a professional email that:',
  '1. References the purchase order.', '2. Acknowledges the delay notification.', '3. Requests the reason for the delay.', '4. Requests a revised confirmed delivery date.',
  '5. Asks whether the remaining order quantities will also be affected.', 'CONSTRAINTS:', '- Use a polite but professional tone.', '- Keep the email concise.',
  '- Do not invent any missing information.', '- Do not make commitments on behalf of our company.'];
const FOLLOW = ['Make the email shorter and more direct.', 'Keep the professional tone.', 'Retain all important questions.', 'Do not remove the purchase order reference.', 'Do not add any new facts.'];
/** marks: [firstLine, lastLine, startFrame] – the latest started mark is highlighted. */
const PromptBox: React.FC<{f: number; kicker: string; lines: string[]; marks: [number, number, number][]; size?: number; label?: string; children?: React.ReactNode}> = ({f, kicker, lines, marks, size = 20, label, children}) => {
  const cur = marks.filter((m) => f >= m[2]).sort((p, q) => p[2] - q[2]).pop();
  return (
    <PCard f={f} kicker={kicker}>
      {label && <div style={{fontSize: 18, fontWeight: 700, color: K.muted, marginBottom: 8}}>{label}</div>}
      <div style={{padding: '12px 14px', borderRadius: 14, background: K.cream, border: `2px solid ${K.line}`, fontSize: size, lineHeight: 1.36, color: K.ink}}>
        {lines.map((l, i) => {
          const hot = cur && i >= cur[0] && i <= cur[1];
          const head = /^[A-Z ]+:$/.test(l);
          return <div key={i} style={{padding: '1px 6px', margin: head && i > 0 ? '8px 0 0' : '0', borderRadius: 7, fontWeight: head ? 800 : 400, letterSpacing: head ? 1 : 0,
            color: head ? K.clay : K.ink, background: hot ? `${K.coral}33` : 'transparent', boxShadow: hot ? `inset 4px 0 0 ${K.coral}` : undefined}}>{l}</div>;
        })}
      </div>
      {children}
    </PCard>
  );
};
/** frames since the card started, for an absolute clip time */
const at = (a: number, t: number) => Math.round((t - a) * FPS);
const EX: [string, string][] = [['Role', 'Act as an experienced procurement analyst.'], ['Task', 'Compare three supplier quotations.'], ['Context', 'We are evaluating suppliers for a planned purchase.'],
  ['Input', 'Use the quotation details provided below.'], ['Output', 'Create a comparison table with price, lead time and payment terms.'], ['Constraints', 'Do not invent missing information. Flag unclear terms.']];
const EX_AT = [18.6, 29.2, 35.2, 43.1, 56.0, 67.7];
const ExampleCard: React.FC<{f: number; a: number}> = ({f, a}) => {
  const k = EX_AT.reduce((acc, x, i) => (f >= at(a, x) ? i : acc), 0);
  const kf = f - at(a, EX_AT[k]);
  return (
    <PCard f={f} kicker={`Part ${k + 1} of 6`} title={EX[k][0]}>
      <div style={{fontSize: 18, fontWeight: 700, color: K.muted, marginBottom: 6}}>Example</div>
      <div style={{padding: '14px 16px', borderRadius: 14, background: K.cream, border: `2px solid ${K.line}`, fontSize: 24, fontWeight: 600, color: K.ink, lineHeight: 1.3,
        opacity: pop(kf, 0, 10)}}>"{EX[k][1]}"</div>
      <div style={{display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 14}}>
        {SIX.map((t, i) => <div key={t} style={{padding: '6px 12px', borderRadius: 999, fontSize: 17, fontWeight: 700, background: i === k ? K.coral : i < k ? K.coralSoft : K.cream,
          color: i === k ? '#FFF' : i < k ? K.clay : K.muted, border: `1.5px solid ${i <= k ? K.coral : K.line}`}}>{t}</div>)}
      </div>
    </PCard>
  );
};
const Correction = (a: number, b: number): SCard => ({a, b, el: (f) => <PCard f={f} kicker="A quick note" title={<>Not generic: Claude <span style={{color: K.clay}}>kept PO-1045 and 15 Dec 2026</span></>}>
  <PRow f={f} at={8} I={MessageSquare as I}>You typed the follow-up in the same chat, so Claude remembered the earlier details.</PRow>
  <Big f={f} at={20}>That's refining: a shorter email, the same facts.</Big></PCard>});
const CARDS: Record<number, SCard[]> = {
  2: [
    {a: 8.2, b: 24.2, el: (f) => <PromptBox f={f} kicker="The weak prompt" lines={WEAK} marks={[[0, 0, 0]]} size={24}>
      <div style={{fontSize: 18, fontWeight: 700, color: K.muted, margin: '14px 0 8px'}}>What Claude doesn't know</div>
      <PRow f={f} at={at(8.2, 14.7)} I={AlertTriangle as I} tone="warn">What happened</PRow>
      <PRow f={f} at={at(8.2, 15.7)} I={AlertTriangle as I} tone="warn">Why we're contacting the supplier</PRow>
      <PRow f={f} at={at(8.2, 17.6)} I={AlertTriangle as I} tone="warn">What to include</PRow>
      <PRow f={f} at={at(8.2, 20.5)} I={AlertTriangle as I} tone="warn">Which tone to use, what reply we expect</PRow></PromptBox>},
    {a: 31.4, b: 45.4, el: (f) => <PCard f={f} kicker="The result" title="Still an email… but generic">
      <Big f={f} at={at(31.4, 42.1)}>Claude had to guess, so it filled the gaps with placeholders.</Big></PCard>},
    {a: 53.2, b: 89.0, el: (f) => <PromptBox f={f} kicker="The improved prompt" lines={IMPROVED} size={19} marks={[
      [0, 0, at(53.2, 57.9)], [1, 1, at(53.2, 58.9)], [2, 5, at(53.2, 60.0)], [6, 7, at(53.2, 62.6)], [8, 8, at(53.2, 63.5)],
      [1, 1, at(53.2, 67.2)], [3, 3, at(53.2, 74.9)], [4, 4, at(53.2, 76.2)], [5, 5, at(53.2, 77.9)], [6, 6, at(53.2, 81.6)]]}>
      <Note f={f} at={at(53.2, 57.9)}>Role · task · information · tone · restrictions</Note></PromptBox>},
    {a: 95.7, b: 104.4, el: (f) => <PCard f={f} kicker="Key lesson" title={<>Don't expect Claude to guess.<br /><span style={{color: K.clay}}>Communicate your requirements.</span></>} />},
  ],
  3: [
    {a: 18.4, b: 77.6, el: (f) => <ExampleCard f={f} a={18.4} />},
    {a: 77.8, b: 90.3, el: (f) => <PCard f={f} kicker="Good to know" title="Not every question needs all six">
      <Big f={f} at={at(77.8, 83.5)}>Use the full framework for important work tasks.</Big></PCard>},
  ],
  4: [
    {a: 14.5, b: 30.6, el: (f) => <PCard f={f} kicker="The scenario (fictional)" title="A supplier says an order will be late">
      <PRow f={f} at={18} I={Truck as I}>Supplier: ABC Components</PRow>
      <PRow f={f} at={30} I={Package as I}>Product: electronic components</PRow>
      <PRow f={f} at={42} I={Hash as I}>Purchase order: PO-1045</PRow>
      <PRow f={f} at={54} I={CalendarDays as I}>Original delivery: 15 Dec 2026</PRow>
      <PRow f={f} at={66} I={AlertTriangle as I} tone="warn">Revised date: not yet confirmed</PRow></PCard>},
    {a: 55.8, b: 119.6, el: (f) => <PromptBox f={f} kicker="The structured prompt" lines={STRUCT} size={15.5} marks={[
      [0, 0, at(55.8, 59.5)], [1, 2, at(55.8, 65.7)], [3, 4, at(55.8, 67.4)], [5, 10, at(55.8, 69.8)], [11, 17, at(55.8, 72.8)], [18, 22, at(55.8, 76.2)],
      [1, 2, at(55.8, 89.1)], [3, 10, at(55.8, 94.7)], [11, 17, at(55.8, 98.7)], [18, 22, at(55.8, 100.1)], [5, 10, at(55.8, 103.1)], [11, 17, at(55.8, 115.0)], [18, 22, at(55.8, 117.4)]]} />},
    {a: 133.4, b: 143.6, el: (f) => <PCard f={f} kicker="Before you send it" title="Check the draft">
      <PRow f={f} at={at(133.4, 135.6)} I={Hash as I}>Purchase order reference</PRow>
      <PRow f={f} at={at(133.4, 138.8)} I={CalendarDays as I}>Dates</PRow>
      <PRow f={f} at={at(133.4, 140.2)} I={PencilLine as I}>Wording</PRow>
      <PRow f={f} at={at(133.4, 141.2)} I={ShieldCheck as I}>Any commitments</PRow></PCard>},
    {a: 152.8, b: 160.0, el: (f) => <PCard f={f} kicker="The takeaway" title={<>Structured prompt →<br /><span style={{color: K.clay}}>a relevant draft</span></>} />},
  ],
  5: [
    {a: 8.1, b: 29.0, el: (f) => <PromptBox f={f} kicker="The follow-up prompt" lines={FOLLOW} size={21} marks={[[0, 0, at(8.1, 11.1)], [1, 1, at(8.1, 13.8)], [2, 2, at(8.1, 15.2)], [3, 3, at(8.1, 17.1)], [4, 4, at(8.1, 20.5)]]}>
      <Note f={f} at={at(8.1, 9.4)}>Typed in the same chat as the PO-1045 email</Note></PromptBox>},
    Correction(40.8, 46.3),
    Correction(96.9, 106.0),
    {a: 107.4, b: 124.6, el: (f) => <PCard f={f} kicker="Don't accept the first draft" title={<>Write. Review.<br /><span style={{color: K.clay}}>Refine.</span></>}>
      <PRow f={f} at={at(107.4, 112.6)} I={MessageSquare as I}>Continue the conversation and ask for improvements</PRow></PCard>},
  ],
};
const TA = {R: {x: 235, y: 403, w: 461, h: 181}, T: {x: 745, y: 403, w: 462, h: 181}, C: {x: 1256, y: 403, w: 461, h: 181}, I: {x: 235, y: 633, w: 461, h: 182}, O: {x: 745, y: 633, w: 462, h: 182}, N: {x: 1256, y: 633, w: 461, h: 182}};
const MB = (col: number, row: number) => ({x: col ? 995 : 248, y: [396, 543, 690][row], w: col ? 600 : 600, h: 66});
const HLS: Record<number, Hl[]> = {
  3: [{r: TA.R, a: 18.6, b: 29.1}, {r: TA.T, a: 29.2, b: 35.1}, {r: TA.C, a: 35.2, b: 43.0}, {r: TA.I, a: 43.1, b: 55.9}, {r: TA.O, a: 56.0, b: 67.6}, {r: TA.N, a: 67.7, b: 77.6}],
  5: [{r: MB(0, 0), a: 56.4, b: 62.3}, {r: MB(1, 0), a: 62.5, b: 70.2}, {r: MB(0, 1), a: 70.4, b: 74.2}, {r: MB(1, 1), a: 74.3, b: 85.6}, {r: MB(0, 2), a: 85.7, b: 93.4}, {r: MB(1, 2), a: 107.4, b: 124.5}],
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
        <OnCamSegment clip={seg.clip} from={seg.from} to={seg.to} keeps={seg.keeps} graphics={[]} punch={1} srcDir="oncam_c2" faceX={50}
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
  if (seg.clip >= 2 && seg.clip <= 5) return <ScreenSeg seg={seg} />;
  return <OnCamSegment clip={seg.clip} from={seg.from} to={seg.to} keeps={seg.keeps} graphics={G[seg.clip] ?? []} punch={1.04} srcDir="oncam_c2" faceX={50} bg={<ClaudeBg />} />;
};
export const MainC2: React.FC<{only?: string}> = ({only}) => {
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