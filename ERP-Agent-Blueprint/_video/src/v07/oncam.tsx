import React from 'react';
import {
  AlertTriangle, Bell, Calculator, Check, CheckCircle2, ClipboardList, Clock, FileSpreadsheet, FileText, KeyRound, ListChecks, Mail, MousePointerClick,
  PackageX, Search, ShieldCheck, Truck, UserCheck, Wrench, X,
} from 'lucide-react';
import {C, FPS} from '../theme';
import {pop, prog} from '../lib/anim';
import {cue} from './cues';
import {clipInfo} from './timeline';
import {Graphic} from '../components/OnCam';
import {Chip, Counter, Heading, Item, Kicker, NameBar, Stage as BaseStage} from '../components/Gfx';
import {Face, StockyBot} from '../components/Art';
import {Logo} from '../components/Logo';
import {TrafficLight} from './gfx7';

/** Stage with larger content (less empty space in side cards). */
const Stage: React.FC<{f: number; children: React.ReactNode; style?: React.CSSProperties; z?: number}> = ({f, children, style, z = 1.4}) => (
  <BaseStage f={f} style={style}><div style={{zoom: z}}>{children}</div></BaseStage>
);
type I = React.FC<{size?: number; color?: string; strokeWidth?: number}>;
const ic = (Ic: I, s = 26) => <Ic size={s} strokeWidth={2.4} />;
const rel = (a: number, t: number) => Math.round((t - a) * FPS);
const end = (clip: number) => clipInfo(clip).to + 1;
const start = (clip: number) => clipInfo(clip).from - 1;
const SKIP = 400, NEVER = 1e9;
/** One graphic for the whole clip; `r(phrase)` = frames from graphic start; `k` = SKIP when continuing a card from the previous clip. */
const whole = (clip: number, el: (f: number, r: (p: string, n?: number) => number) => React.ReactNode, cont = false, b?: number): Graphic[] => {
  const a = start(clip); const k = cont ? SKIP : 0;
  return [{a, b: b ?? end(clip), side: true, el: ({f}) => el(f + k, (p, n = 0) => rel(a, cue(clip, p, n)) + k)}];
};

// ================================================================ INTRO
const Gap: React.FC<{f: number; ats: number[]; mins: number}> = ({f, ats, mins}) => (
  <Stage f={f} z={1.3}>
    <Kicker f={f}>Video 6 → the gap</Kicker>
    <div style={{display: 'flex', alignItems: 'center', gap: 16}}><StockyBot size={80} f={f} /><div style={{fontSize: 28, fontWeight: 800}}>Stocky can say <span style={{color: C.red}}>what's low</span>…</div></div>
    <div style={{marginTop: 14, fontSize: 22, fontWeight: 700, color: C.slate}}>…but Sarah still does the rest by hand:</div>
    {['Work out how much to order', 'Find the right supplier', 'Open Odoo, create the RFQ', 'Enter quantity, check price, save'].map((t, i) => (
      <Item key={t} f={f} at={ats[i]} icon={ic(ClipboardList, 22)} color={C.slate} size={22}>{t}</Item>))}
    <div style={{display: 'flex', alignItems: 'center', gap: 12, marginTop: 6, opacity: pop(f, mins)}}><Clock size={32} color={C.red} /><span style={{fontSize: 30, fontWeight: 800, color: C.red}}>20–30 minutes, every morning</span></div>
  </Stage>
);
const Plan: React.FC<{f: number; ats: number[]; draft: number}> = ({f, ats, draft}) => (
  <Stage f={f} z={1.3}>
    <Kicker f={f}>Today: Stocky takes the next step</Kicker>
    {[{t: 'Wakes up at 8am', I: Bell}, {t: 'Checks products in Odoo', I: Search}, {t: 'Calculates a suggested order', I: Calculator}, {t: 'Sends an approval email', I: Mail}, {t: 'Approved? Creates a DRAFT RFQ', I: FileText}].map((x, i) => (
      <Item key={x.t} f={f} at={ats[i]} icon={ic(x.I as I, 22)} color={i === 4 ? C.amber : C.blue} size={23}>{x.t}</Item>))}
    <div style={{marginTop: 8, display: 'flex', gap: 10, opacity: pop(f, draft)}}>
      <Chip size={22} bg={C.amberSoft} color="#92400E">Notice the word: DRAFT</Chip>
      <Chip size={22} bg="#F1F5F9" color={C.navy}>Approve / Reject on her phone</Chip>
    </div>
  </Stage>
);
const Risk: React.FC<{f: number; human: number; story: number; guards: number; wait: number}> = ({f, human, story, guards, wait}) => (
  <Stage f={f} z={1.35}>
    <Kicker f={f} color={C.red}>Writing to the ERP is different</Kicker>
    <Item f={f} at={0} icon={ic(X, 22)} color={C.red} size={23}>No sending orders to suppliers</Item>
    <Item f={f} at={human} icon={ic(UserCheck, 22)} color={C.green} size={23}>A human makes the final decision</Item>
    <div style={{marginTop: 10, padding: '14px 18px', borderRadius: 16, background: C.redSoft, fontSize: 22, fontWeight: 800, color: '#7F1D1D', opacity: pop(f, story)}}>Coming up: the order that was 10× too big</div>
    <div style={{display: 'flex', gap: 8, marginTop: 12, opacity: pop(f, guards)}}>{['Guardrail 1', 'Guardrail 2', 'Guardrail 3'].map((t) => <Chip key={t} size={20} bg={C.amberSoft} color="#92400E">{t}</Chip>)}</div>
    <div style={{fontSize: 22, fontWeight: 800, color: C.blue, marginTop: 12, opacity: pop(f, wait)}}>Prepare → ask for approval → wait</div>
  </Stage>
);
const c1 = (): Graphic[] => {
  const a = cue(1, 'But there') - 0.3;
  return [{a: 1.2, b: a - 0.2, el: ({f}) => <NameBar f={f} title="Agents That Take Action" sub="Draft purchase orders with human approval · Video 7" />},
    {a, b: end(1), side: true, el: ({f}) => <Gap f={f} ats={[NEVER, NEVER, NEVER, NEVER]} mins={NEVER} />}];
};
const c2 = () => whole(2, (f, r) => <Gap f={f} ats={[r('She has to'), r('find the right'), r('open Odoo'), r('enter the')]} mins={NEVER} />, true);
const c3 = () => whole(3, (f, r) => <Gap f={f} ats={[0, 0, 0, 0]} mins={r('20 to 30')} />, true);
const c4 = () => whole(4, (f, r) => <Plan f={f} ats={[r('will wake'), r('check the products'), r('and calculate'), NEVER, NEVER]} draft={NEVER} />);
const c5 = () => whole(5, (f, r) => <Plan f={f} ats={[0, 0, 0, r('Then it will'), r('if she approves')]} draft={r('Notice')} />, true);
const c6 = () => whole(6, (f, r) => <Risk f={f} human={r('a human')} story={NEVER} guards={NEVER} wait={NEVER} />);
const c7 = () => whole(7, (f, r) => <Risk f={f} human={0} story={r('I will show')} guards={r('three guardrails')} wait={r('Ask for approval')} />, true, cue(7, "Let's get") - 0.2);

// ================================================================ TRAFFIC LIGHT
const TL: React.FC<{f: number; on: number[]; stocky?: number; title?: string}> = ({f, on, stocky, title = 'The traffic-light rule'}) => (
  <Stage f={f} z={1.0} style={{padding: '40px 50px'}}><Kicker f={f}>{title}</Kicker><TrafficLight f={f} on={on} stocky={stocky} /></Stage>
);
const c8 = (): Graphic[] => {
  const a = cue(8, 'I call it') - 0.2;
  return [{a: start(8), b: a - 0.2, el: ({f}) => <NameBar f={f} title="Read vs Write" sub="The traffic-light rule" />},
    {a, b: end(8), side: true, el: ({f}) => <TL f={f} on={[NEVER, NEVER, NEVER]} />}];
};
const c9 = () => whole(9, (f, r) => <TL f={f} on={[r('Green means'), NEVER, NEVER]} />, true);
const c10 = () => whole(10, (f, r) => <TL f={f} on={[0, r('Amber means'), NEVER]} />, true);
const c11 = () => whole(11, (f, r) => <TL f={f} on={[0, 0, r('and then there is red')]} />, true);
const Intern: React.FC<{f: number; ats: number[]; hitl: number}> = ({f, ats, hitl}) => (
  <Stage f={f} z={1.35}>
    <Kicker f={f}>A new intern on day one</Kicker>
    <div style={{display: 'flex', alignItems: 'center', gap: 16, marginBottom: 10}}><Face name="jake" size={70} /><div style={{fontSize: 24, fontWeight: 800}}>Would you let them…</div></div>
    {[['Read the stock report?', 'Of course', C.green], ['Prepare a purchase request?', 'Probably', C.amber], ['Sign a PO on day one?', 'No', C.red]].map(([q, a, c], i) => (
      <div key={q} style={{display: 'flex', justifyContent: 'space-between', gap: 14, padding: '12px 16px', marginBottom: 10, borderRadius: 14, background: '#F8FAFC', opacity: pop(f, ats[i]), fontSize: 22, fontWeight: 700}}>
        {q}<span style={{color: c as string, fontWeight: 800}}>{a}</span></div>))}
    <div style={{fontSize: 22, fontWeight: 800, color: C.blue, marginTop: 8, opacity: pop(f, hitl)}}>Human-in-the-loop: the agent prepares, a person approves.</div>
  </Stage>
);
const c12 = () => whole(12, (f, r) => <Intern f={f} ats={[r('Would you let them read'), r('Would you let them prepare'), r('Would you let them sign')]} hitl={NEVER} />);
const c13 = () => whole(13, (f, r) => <Intern f={f} ats={[0, 0, 0]} hitl={r("that's the idea")} />, true, cue(13, 'So here') - 0.2).concat([
  {a: cue(13, 'So here') - 0.1, b: end(13), side: true, el: ({f}) => <TL f={f} on={[0, 0, 0]} title="Our rule for Stocky" />}]);
const c14 = () => whole(14, (f, r) => <TL f={f + SKIP} on={[0, 0, 0]} stocky={r('It can read') + SKIP} title="Our rule for Stocky" />);

// ================================================================ STORY: ten times too big
const Night: React.FC<{f: number; ats: number[]; good: number; change: number}> = ({f, ats, good, change}) => (
  <Stage f={f} z={1.35}>
    <Kicker f={f} color={C.red}>A composite story</Kicker>
    <Heading f={f} size={34}>A distributor's "fully automatic" reorder</Heading>
    <div style={{marginTop: 14}}>
      {['Checks stock every night', 'Below reorder point? Creates a PO…', '…and sends it straight to the supplier', 'No approval. No one checks it.'].map((t, i) => (
        <Item key={t} f={f} at={ats[i]} icon={ic(i === 3 ? X : Check, 22)} color={i === 3 ? C.red : C.slate} size={22}>{t}</Item>))}
    </div>
    <div style={{display: 'flex', gap: 10, marginTop: 6}}>
      <Chip f={f} at={good} size={21} bg={C.greenSoft} color={C.green}>3 months: works beautifully</Chip>
      <Chip f={f} at={change} size={21} bg={C.amberSoft} color="#92400E">Then one small thing changes…</Chip>
    </div>
  </Stage>
);
const UoM: React.FC<{f: number; pairs: number; packs: number; nobody: number; calc: number; odoo: number; x10: number; money: number}> = ({f, pairs, packs, nobody, calc, odoo, x10, money}) => (
  <Stage f={f} z={1.3}>
    <Kicker f={f} color={C.red}>Safety gloves: the unit changed</Kicker>
    <div style={{display: 'flex', alignItems: 'center', gap: 14, fontSize: 26, fontWeight: 800}}>
      <span style={{padding: '8px 14px', borderRadius: 12, background: '#F1F5F9', opacity: pop(f, pairs)}}>pairs</span>
      <span style={{opacity: pop(f, packs)}}>→</span>
      <span style={{padding: '8px 14px', borderRadius: 12, background: C.amberSoft, opacity: pop(f, packs)}}>packs of 10</span>
      <Chip f={f} at={nobody} size={20} bg={C.redSoft} color={C.red}>nobody told the automation</Chip>
    </div>
    <div style={{display: 'flex', gap: 14, marginTop: 20}}>
      <div style={{flex: 1, padding: '14px 16px', borderRadius: 16, background: '#F8FAFC', opacity: pop(f, calc)}}><div style={{fontSize: 18, fontWeight: 700, color: C.slate}}>Automation meant</div><div style={{fontSize: 34, fontWeight: 800}}>600 pairs</div></div>
      <div style={{flex: 1, padding: '14px 16px', borderRadius: 16, background: C.redSoft, opacity: pop(f, odoo)}}><div style={{fontSize: 18, fontWeight: 700, color: C.red}}>ERP read</div><div style={{fontSize: 34, fontWeight: 800, color: C.red}}>600 packs</div></div>
    </div>
    <div style={{fontSize: 30, fontWeight: 800, color: C.red, marginTop: 16, opacity: pop(f, x10)}}>= 6,000 pairs · 10× too many</div>
    <div style={{display: 'flex', alignItems: 'center', gap: 12, marginTop: 10, fontSize: 30, fontWeight: 800, opacity: pop(f, money)}}>
      <span>$1,440</span><span style={{color: C.slate}}>→</span><span style={{color: C.red}}>$<Counter f={f} from={1440} to={14400} at={money + 6} dur={30} fmt={(n) => Math.round(n).toLocaleString('en-US')} /></span>
    </div>
  </Stage>
);
const Fallout: React.FC<{f: number; ats: number[]; point: number}> = ({f, ats, point}) => (
  <Stage f={f} z={1.35}>
    <Kicker f={f} color={C.red}>And because it could confirm and send…</Kicker>
    {[{t: 'PO sent: Friday, 11pm', I: Mail}, {t: 'Supplier ships Monday', I: Truck}, {t: 'Far more stock than space', I: PackageX}, {t: '20% restocking fee · a week of explaining', I: AlertTriangle}].map((x, i) => (
      <Item key={x.t} f={f} at={ats[i]} icon={ic(x.I as I, 22)} color={C.red} size={22}>{x.t}</Item>))}
    <div style={{marginTop: 8, padding: '14px 18px', borderRadius: 16, background: C.blueSoft, fontSize: 22, fontWeight: 800, opacity: pop(f, point)}}>It didn't malfunction. Nobody put the right safety checks around it.</div>
  </Stage>
);
const GUARDS = [{t: 'Human approval', s: 'before anything goes out', I: UserCheck, c: C.green, where: 'the approval email'},
  {t: 'An approval limit', s: 'over $2,000 → Mr. Harrison', I: ShieldCheck, c: C.amber, where: "Mr. Harrison's $2,000 rule"},
  {t: 'A sanity check', s: 'unusually large? Flag it', I: AlertTriangle, c: C.red, where: "Stocky's instructions"}];
const Guards: React.FC<{f: number; ats: number[]; where?: number; goal?: number}> = ({f, ats, where = NEVER, goal = NEVER}) => (
  <Stage f={f} z={1.3}>
    <Kicker f={f} color={C.green}>Three guardrails</Kicker>
    {GUARDS.map((g, i) => (
      <div key={g.t} style={{display: 'flex', gap: 16, alignItems: 'center', padding: '14px 18px', marginBottom: 12, borderRadius: 18, background: `${g.c}14`, borderLeft: `7px solid ${g.c}`, opacity: pop(f, ats[i])}}>
        <g.I size={34} color={g.c} />
        <div style={{flex: 1}}><div style={{fontSize: 26, fontWeight: 800}}>{i + 1}. {g.t}</div><div style={{fontSize: 19, fontWeight: 600, color: C.slate}}>{g.s}</div></div>
        <div style={{fontSize: 18, fontWeight: 800, color: g.c === C.amber ? '#92400E' : g.c, opacity: prog(f, where + i * 10, where + i * 10 + 8), maxWidth: 170, textAlign: 'right'}}>→ {g.where}</div>
      </div>))}
    <div style={{fontSize: 22, fontWeight: 800, color: C.blue, marginTop: 6, opacity: pop(f, goal)}}>Goal: one mistake can't become an expensive purchase.</div>
  </Stage>
);
const c15 = (): Graphic[] => {
  const a = cue(15, 'Let me tell') - 0.2;
  return [{a: start(15), b: a - 0.2, el: ({f}) => <NameBar f={f} title="The order that was ten times too big" sub="A real-world story" />},
    {a, b: end(15), side: true, el: ({f}) => <Night f={f} ats={[NEVER, NEVER, NEVER, NEVER]} good={NEVER} change={NEVER} />}];
};
const c16 = () => whole(16, (f, r) => <Night f={f} ats={[r('checks stock'), r('the system creates'), r('and sends'), NEVER]} good={NEVER} change={NEVER} />, true);
const c17 = () => whole(17, (f, r) => <Night f={f} ats={[0, 0, 0, r('No approval')]} good={r('For the first')} change={r('Then one')} />, true);
const c18 = () => whole(18, (f, r) => <UoM f={f} pairs={r('Previously')} packs={r('Now it counts')} nobody={r('Nobody tells')} calc={r('the system calculate')} odoo={r('But how')} x10={NEVER} money={NEVER} />);
const c19 = () => whole(19, (f, r) => <UoM f={f} pairs={0} packs={0} nobody={0} calc={0} odoo={0} x10={r("That's 6000")} money={r('The value')} />, true);
const c20 = () => whole(20, (f, r) => <Fallout f={f} ats={[r('the purchase order goes'), r('The supplier ships'), r('Now the warehouse'), r('Returning')]} point={NEVER} />);
const c21 = () => whole(21, (f, r) => <Fallout f={f} ats={[0, 0, 0, 0]} point={r("The automation didn't")} />, true, cue(21, 'We could') - 0.2).concat([
  {a: cue(21, 'We could') - 0.1, b: end(21), side: true, el: ({f}) => <Guards f={f} ats={[NEVER, NEVER, NEVER]} />}]);
const c22 = () => whole(22, (f, r) => <Guards f={f} ats={[r('First'), r('Second'), NEVER]} />, true);
const c23 = () => whole(23, (f, r) => <Guards f={f} ats={[0, 0, r('And third')]} />, true);
const c24 = () => whole(24, (f, r) => <Guards f={f} ats={[0, 0, 0]} where={r('The approval email')} goal={r('The goal is to make')} />, true);

// ================================================================ MISTAKES
const MIST = [{t: 'Confirming POs too early', s: 'Keep human approval for a month · track the reject rate', I: CheckCircle2},
  {t: 'Forgetting what is on the way', s: "Use Odoo's Forecasted Quantity, not just On Hand", I: Truck},
  {t: 'An over-powered credential', s: 'Create drafts: yes · approve or post bills: no', I: KeyRound},
  {t: 'Vague approval emails', s: 'Show quantity, price, supplier and the reason', I: Mail}];
const Mistakes: React.FC<{f: number; ats: number[]; subs: number[]; done?: number}> = ({f, ats, subs, done = NEVER}) => (
  <Stage f={f} z={1.25}>
    <Kicker f={f} color={C.red}>Four mistakes to avoid</Kicker>
    {MIST.map((m, i) => (
      <Item key={m.t} f={f} at={ats[i]} icon={ic(m.I as I, 22)} color={C.red} size={23} done={done}>
        <div style={{fontWeight: 800}}>{m.t}</div><div style={{fontSize: 17, fontWeight: 700, color: C.green, opacity: prog(f, subs[i], subs[i] + 8)}}>✓ {m.s}</div>
      </Item>))}
  </Stage>
);
const c25 = (): Graphic[] => {
  const a = cue(25, 'The first one') - 0.2;
  return [{a: start(25), b: a - 0.2, el: ({f}) => <NameBar f={f} title="Common mistakes" sub="and the week-one rules" />},
    {a, b: end(25), side: true, el: ({f}) => <Mistakes f={f} ats={[0, NEVER, NEVER, NEVER]} subs={[NEVER, NEVER, NEVER, NEVER]} />}];
};
const c26 = () => whole(26, (f, r) => <Mistakes f={f} ats={[0, NEVER, NEVER, NEVER]} subs={[r('keep the human'), NEVER, NEVER, NEVER]} />, true);
const Glove: React.FC<{f: number; rej: number; po: number}> = ({f, rej, po}) => (
  <Stage f={f} z={1.35}>
    <Kicker f={f} color={C.red}>Mistake 2: forgetting what's on the way</Kicker>
    <div style={{display: 'flex', gap: 14}}>
      <div style={{flex: 1, padding: '14px 16px', borderRadius: 16, background: '#F8FAFC'}}><div style={{fontSize: 18, fontWeight: 700, color: C.slate}}>On hand</div><div style={{fontSize: 36, fontWeight: 800}}>420</div></div>
      <div style={{flex: 1, padding: '14px 16px', borderRadius: 16, background: C.greenSoft, opacity: pop(f, po)}}><div style={{fontSize: 18, fontWeight: 700, color: C.green}}>Arriving Thursday</div><div style={{fontSize: 36, fontWeight: 800, color: C.green}}>+500</div></div>
    </div>
    <div style={{marginTop: 16, display: 'flex', alignItems: 'center', gap: 12, fontSize: 24, fontWeight: 800, opacity: pop(f, rej)}}><Face name="sarah" size={56} /> That's why Sarah rejected the gloves.</div>
  </Stage>
);
const c27 = () => whole(27, (f, r) => <Glove f={f} rej={r('but Sarah')} po={r('500 pairs')} />);
const c28 = () => whole(28, (f, r) => <Mistakes f={f} ats={[0, 0, NEVER, NEVER]} subs={[0, r('Once you are'), NEVER, NEVER]} />, true);
const c29 = () => whole(29, (f, r) => <Mistakes f={f} ats={[0, 0, r('Third'), NEVER]} subs={[0, 0, r('It should be'), NEVER]} />, true);
const Vague: React.FC<{f: number; good: number}> = ({f, good}) => (
  <Stage f={f} z={1.3}>
    <Kicker f={f} color={C.red}>Mistake 4: vague approval emails</Kicker>
    <div style={{padding: '16px 18px', borderRadius: 16, background: C.redSoft, fontSize: 24, fontWeight: 700}}><X size={22} color={C.red} style={{verticalAlign: 'middle'}} /> “Stock is low. Approve this order?”</div>
    <div style={{padding: '16px 18px', borderRadius: 16, background: C.greenSoft, fontSize: 20, fontWeight: 700, marginTop: 14, opacity: pop(f, good), lineHeight: 1.4}}>
      <Check size={22} color={C.green} style={{verticalAlign: 'middle'}} /> “Approval needed: 49 x Hydraulic Oil 20L from Gulf Lubricants ($2,646). 31 on hand, 9 below the reorder point of 40…”
      <div style={{display: 'flex', gap: 8, marginTop: 10, flexWrap: 'wrap'}}>{['quantity', 'price', 'supplier', 'reason'].map((t) => <Chip key={t} size={18} bg={C.white} color={C.green}>{t}</Chip>)}</div>
    </div>
  </Stage>
);
const c30 = () => whole(30, (f) => <Vague f={f} good={NEVER} />);
const c31 = () => whole(31, (f, r) => <Vague f={f} good={r('Show the')} />, true, cue(31, 'Those four') - 0.2).concat([
  {a: cue(31, 'Those four') - 0.1, b: end(31), side: true, el: ({f}) => <Mistakes f={f + SKIP} ats={[0, 0, 0, 0]} subs={[0, 0, 0, 0]} done={SKIP + 6} />}]);
const c32 = () => whole(32, (f, r) => (
  <Stage f={f} z={1.35}>
    <Kicker f={f} color={C.amber}>Before you build this at work</Kicker>
    <Heading f={f} size={40}>Know your approval limit, and who signs above it</Heading>
    <div style={{marginTop: 20, opacity: pop(f, r("Don't guess"))}}><Chip size={24} bg={C.amberSoft} color="#92400E">Don't guess that part</Chip></div>
  </Stage>));

// ================================================================ OUTRO
const Journey: React.FC<{f: number; ats: number[]; ask: number}> = ({f, ats, ask}) => (
  <Stage f={f} z={1.3}>
    <Kicker f={f}>How far Stocky has come</Kicker>
    <div style={{display: 'flex', alignItems: 'center', gap: 14}}><StockyBot size={80} f={f} /><div style={{fontSize: 24, fontWeight: 800}}>Video 6: reads Odoo</div></div>
    <div style={{marginTop: 10}}>
      {['Checks stock every morning', 'Calculates suggested orders', 'Finds the right supplier', 'Prepares a draft RFQ'].map((t, i) => <Item key={t} f={f} at={ats[i]} icon={ic(Check, 22)} color={C.green} size={22}>{t}</Item>)}
    </div>
    <div style={{fontSize: 22, fontWeight: 800, color: C.blue, opacity: pop(f, ask)}}>…and asks the right person first.</div>
  </Stage>
);
const Take: React.FC<{f: number; ats: number[]; active: number}> = ({f, ats, active}) => {
  const T3 = [{t: 'The traffic-light rule', s: 'Green = read · amber = draft · red = commit (humans only)'},
    {t: 'Human approval is simple', s: '"Send message and wait for response": send, pause, continue on a click'},
    {t: 'Guardrails beat cleverness', s: 'Order formula · $2,000 rule for Mr. Harrison · sanity check'}];
  return (
    <Stage f={f} z={1.2}>
      <Kicker f={f}>3 ideas to take away</Kicker>
      {T3.map((x, i) => (
        <div key={x.t} style={{display: 'flex', gap: 16, padding: '14px 16px', marginBottom: 12, borderRadius: 18, background: i === active ? C.blueSoft : '#F8FAFC', border: `3px solid ${i === active ? C.blue : 'transparent'}`, opacity: pop(f, ats[i]) * (i === active || active < 0 ? 1 : 0.6)}}>
          <div style={{width: 46, height: 46, borderRadius: 13, background: C.blue, color: C.white, fontSize: 24, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0}}>{i + 1}</div>
          <div><div style={{fontSize: 26, fontWeight: 800}}>{x.t}</div>{i === active && <div style={{fontSize: 19, fontWeight: 700, color: C.slate, marginTop: 4}}>{x.s}</div>}</div>
        </div>))}
    </Stage>
  );
};
const Acts: React.FC<{f: number; a1: number; tab: number; a2: number; quiz: number}> = ({f, a1, tab, a2, quiz}) => (
  <Stage f={f} z={1.25}>
    <Kicker f={f}>Your two activities</Kicker>
    <div style={{padding: '16px 20px', borderRadius: 20, background: C.greenSoft, opacity: pop(f, a1)}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 14}}><div style={{width: 52, height: 52, borderRadius: 14, background: C.green, display: 'flex', alignItems: 'center', justifyContent: 'center'}}><FileSpreadsheet size={28} color={C.white} /></div>
        <div><div style={{fontSize: 25, fontWeight: 800}}>Reorder Simulator</div><div style={{fontSize: 17, color: C.slate, fontWeight: 600}}>V07_Activity_ReorderSimulator.xlsx</div></div></div>
      <div style={{fontSize: 19, fontWeight: 700, marginTop: 8}}>Play Stocky and Sarah · 10 SKUs · approve or reject</div>
      <div style={{marginTop: 8, opacity: pop(f, tab)}}><Chip size={18} bg={C.white} color={C.red}>+ recreate the glove mistake: does the sanity check catch it?</Chip></div>
    </div>
    <div style={{padding: '16px 20px', borderRadius: 20, background: C.blueSoft, marginTop: 14, opacity: pop(f, a2)}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 14}}><div style={{width: 52, height: 52, borderRadius: 14, background: '#2B579A', display: 'flex', alignItems: 'center', justifyContent: 'center'}}><FileText size={28} color={C.white} /></div>
        <div><div style={{fontSize: 25, fontWeight: 800}}>Approval Rules Designer</div><div style={{fontSize: 17, color: C.slate, fontWeight: 600}}>V07_Activity_ApprovalRules.docx</div></div></div>
      <div style={{fontSize: 19, fontWeight: 700, marginTop: 8}}>Your company's green / amber / red, and who approves what</div>
    </div>
    <div style={{marginTop: 14, opacity: pop(f, quiz)}}><Chip size={22} bg="#F1F5F9" color={C.navy}>{ic(ListChecks, 20)} Then: the Video 7 quiz</Chip></div>
  </Stage>
);
const Next8: React.FC<{f: number; ats: number[]; score: number; next: number}> = ({f, ats, score, next}) => (
  <Stage f={f} z={1.3}>
    <Kicker f={f}>Next · Video 8: beyond the ERP</Kicker>
    {[{t: 'Severe weather near a supplier', I: AlertTriangle}, {t: 'Public holidays that stop production', I: Clock}, {t: 'Exchange rates moving overnight', I: Calculator}].map((x, i) => (
      <Item key={x.t} f={f} at={ats[i]} icon={ic(x.I as I, 22)} color={C.amber} size={22}>{x.t}</Item>))}
    <div style={{display: 'flex', alignItems: 'center', gap: 12, marginTop: 6, opacity: pop(f, score)}}><Wrench size={28} color={C.blue} /><span style={{fontSize: 24, fontWeight: 800}}>Weather · currency · holiday APIs → a supplier risk score</span></div>
    <div style={{fontSize: 22, fontWeight: 800, color: C.blue, marginTop: 10, opacity: pop(f, next)}}>From "what's happening" to "what might happen next".</div>
  </Stage>
);
const c33 = (): Graphic[] => {
  const a = cue(33, 'It started') - 0.2;
  return [{a: start(33), b: a - 0.2, el: ({f}) => <NameBar f={f} title="Recap" sub="Video 7 · Agents That Take Action" />},
    {a, b: end(33), side: true, el: ({f}) => <Journey f={f} ats={[rel(a, cue(33, 'Now it can')), rel(a, cue(33, 'calculate')), rel(a, cue(33, 'find the right')), rel(a, cue(33, 'and prepare'))]} ask={NEVER} />}];
};
const c34 = () => whole(34, (f, r) => <Journey f={f} ats={[0, 0, 0, 0]} ask={r('It asks')} />, true, cue(34, 'There are three') - 0.2).concat([
  {a: cue(34, 'There are three') - 0.1, b: end(34), side: true, el: ({f}) => <Take f={f} ats={[6, 12, 18]} active={-1} />}]);
const c35 = () => whole(35, (f) => <Take f={f + SKIP} ats={[0, 0, 0]} active={0} />);
const c36 = () => whole(36, (f) => <Take f={f + SKIP} ats={[0, 0, 0]} active={1} />);
const c37 = () => whole(37, (f) => <Take f={f + SKIP} ats={[0, 0, 0]} active={2} />);
const c38 = () => whole(38, (f, r) => <Acts f={f} a1={r('First')} tab={NEVER} a2={NEVER} quiz={NEVER} />);
const c39 = () => whole(39, (f, r) => <Acts f={f} a1={0} tab={r('There is also')} a2={NEVER} quiz={NEVER} />, true);
const c40 = () => whole(40, (f, r) => <Acts f={f} a1={0} tab={0} a2={r('Second')} quiz={NEVER} />, true);
const c41 = () => whole(41, (f, r) => <Acts f={f} a1={0} tab={0} a2={0} quiz={r('Once you have')} />, true, cue(41, 'and in the next') - 0.2).concat([
  {a: cue(41, 'and in the next') - 0.1, b: end(41), side: true, el: ({f}) => <Next8 f={f} ats={[NEVER, NEVER, NEVER]} score={NEVER} next={NEVER} />}]);
const c42 = () => whole(42, (f, r) => <Next8 f={f} ats={[r('severe'), r('public'), r('or exchange')]} score={NEVER} next={NEVER} />, true);
const c43 = () => whole(43, (f, r) => <Next8 f={f} ats={[0, 0, 0]} score={r('we will connect')} next={NEVER} />, true);
const c44 = () => whole(44, (f, r) => <Next8 f={f} ats={[0, 0, 0]} score={0} next={r('It will start')} />, true, cue(44, 'I will see') - 0.2);

export const v07Graphics = (): Record<string, Graphic[]> => {
  const all = [c1, c2, c3, c4, c5, c6, c7, c8, c9, c10, c11, c12, c13, c14, c15, c16, c17, c18, c19, c20, c21, c22, c23, c24,
    c25, c26, c27, c28, c29, c30, c31, c32, c33, c34, c35, c36, c37, c38, c39, c40, c41, c42, c43, c44];
  return Object.fromEntries(all.map((fn, i) => [`c${i + 1}`, fn()]));
};
export {Logo, MousePointerClick};
