import React from 'react';
import {
  AlertTriangle, Anchor, CalendarDays, CheckCircle2, ClipboardList, Cloud, CloudLightning, Coffee, DollarSign, Eye, FileSpreadsheet, Gauge,
  HelpCircle, KeyRound, Lightbulb, Package, Phone, Search, ShieldCheck, Truck, Umbrella, UserCheck, Warehouse, Wrench, X,
} from 'lucide-react';
import {C, FPS} from '../theme';
import {pop, prog} from '../lib/anim';
import {cue} from './cues';
import {clipInfo} from './timeline';
import {Graphic} from '../components/OnCam';
import {Chip, Item, Kicker, NameBar, Stage as BaseStage} from '../components/Gfx';
import {StockyBot} from '../components/Art';
import {Logo} from '../components/Logo';

const Stage: React.FC<{f: number; children: React.ReactNode; style?: React.CSSProperties; z?: number}> = ({f, children, style, z = 1.35}) => (
  <BaseStage f={f} style={style}><div style={{zoom: z}}>{children}</div></BaseStage>
);
type I = React.FC<{size?: number; color?: string; strokeWidth?: number}>;
const ic = (Ic: I, s = 24) => <Ic size={s} strokeWidth={2.4} />;
const rel = (a: number, t: number) => Math.round((t - a) * FPS);
const end = (clip: number) => clipInfo(clip).to + 1;
const start = (clip: number) => clipInfo(clip).from - 1;
const SKIP = 400, NEVER = 1e9;
/** One side graphic for the whole clip; r(phrase) = frames from graphic start; cont = continue a card from the previous clip (no re-entry). */
const whole = (clip: number, el: (f: number, r: (p: string, n?: number) => number) => React.ReactNode, cont = false, b?: number, a0?: number): Graphic[] => {
  const a = a0 ?? start(clip); const k = cont ? SKIP : 0;
  return [{a, b: b ?? end(clip), side: true, el: ({f}) => el(f + k, (p, n = 0) => rel(a, cue(clip, p, n)) + k)}];
};
const Big: React.FC<{f: number; at: number; color?: string; size?: number; children: React.ReactNode}> = ({f, at, color = C.navy, size = 34, children}) => (
  <div style={{fontSize: size, fontWeight: 800, color, lineHeight: 1.2, marginTop: 14, opacity: pop(f, at), transform: `translateY(${(1 - pop(f, at)) * 14}px)`}}>{children}</div>
);

// ================================================================ INTRO: the LED lights that didn't arrive
const Story: React.FC<{f: number; order: number; plus: number; arrive: number; fine: number}> = ({f, order, plus, arrive, fine}) => (
  <Stage f={f}>
    <Kicker f={f} color={C.red}>Sarah's worst week</Kicker>
    <Item f={f} at={0} icon={ic(Warehouse)} color={C.blue} size={24}>Customer fit-out: 60 LED warehouse lights, by end of October</Item>
    <Item f={f} at={order} icon={ic(ClipboardList)} color={C.blue} size={24}>Ordered 24 Sept · Shenzhen BrightTech</Item>
    <Item f={f} at={plus} icon={ic(Truck)} color={C.blue} size={24}>Lead time 28 days → due 22 Oct</Item>
    <div style={{marginTop: 6, opacity: pop(f, fine)}}><Chip size={24} bg={C.greenSoft} color={C.green}>On paper: everything looks fine</Chip></div>
    <div style={{display: 'none'}}>{arrive}</div>
  </Stage>
);
const Blind: React.FC<{f: number; ats: number[]}> = ({f, ats}) => (
  <Stage f={f}>
    <Kicker f={f} color={C.red}>What the ERP didn't know</Kicker>
    <Item f={f} at={ats[0]} icon={ic(CalendarDays)} color={C.red} size={24}>Golden Week, 1–7 Oct: factories close</Item>
    <Item f={f} at={ats[1]} icon={ic(CloudLightning)} color={C.red} size={24}>A storm on the South China coast: port closed 2 days</Item>
    <Item f={f} at={ats[2]} icon={ic(Package)} color={C.red} size={24}>A backlog after every big holiday</Item>
  </Stage>
);
const Late: React.FC<{f: number; pub: number; inside: number}> = ({f, pub, inside}) => (
  <Stage f={f}>
    <Kicker f={f} color={C.red}>The result</Kicker>
    <div style={{fontSize: 110, fontWeight: 800, color: C.red, lineHeight: 1}}>11 days late</div>
    <div style={{fontSize: 26, fontWeight: 600, color: '#475569', marginTop: 8}}>Opening delayed. An uncomfortable call for Mr. Harrison.</div>
    <Big f={f} at={pub}>None of it was secret: the forecast and the holiday dates were public.</Big>
    <Big f={f} at={inside} color={C.amber}>It just wasn't inside the ERP.</Big>
  </Stage>
);
const Win3: React.FC<{f: number; ats: number[]; score?: number; aim?: number}> = ({f, ats, score = NEVER, aim = NEVER}) => (
  <Stage f={f}>
    <Kicker f={f}>Today: three new windows for Stocky</Kicker>
    <Item f={f} at={ats[0]} icon={ic(Cloud)} color={C.amber} size={26}>Weather</Item>
    <Item f={f} at={ats[1]} icon={ic(DollarSign)} color={C.blue} size={26}>Currency movements</Item>
    <Item f={f} at={ats[2]} icon={ic(CalendarDays)} color={C.green} size={26}>Public holidays</Item>
    <div style={{display: 'flex', alignItems: 'center', gap: 14, marginTop: 10, opacity: pop(f, score)}}><Gauge size={44} color={C.blue} /><span style={{fontSize: 30, fontWeight: 800, color: C.navy}}>+ Odoo = a Supplier Risk Score out of 10</span></div>
    <Big f={f} at={aim} color={C.amber} size={28}>Not to decide for Sarah: to help her spot trouble earlier.</Big>
  </Stage>
);
const Alert: React.FC<{f: number; diff: number}> = ({f, diff}) => (
  <Stage f={f}>
    <Kicker f={f}>The sentence Sarah needed</Kicker>
    <div style={{padding: '26px 30px', borderRadius: 22, background: '#FFFFFF', boxShadow: '0 0 0 2px #E2E8F0', color: C.navy, borderLeft: `10px solid ${C.red}`, fontSize: 30, fontWeight: 700, lineHeight: 1.35}}>
      <span style={{color: C.red, fontWeight: 800}}>Shenzhen BrightTech: HIGH risk.</span> Golden Week holiday + typhoon warning. Consider ordering the LED lights 10 days earlier.
    </div>
    <Big f={f} at={diff} color={C.amber} size={28}>Early enough, that would have saved the customer.</Big>
  </Stage>
);
const NoKey: React.FC<{f: number; go: number}> = ({f, go}) => (
  <Stage f={f}>
    <Kicker f={f} color={C.green}>All three services</Kicker>
    <div style={{display: 'flex', flexWrap: 'wrap', gap: 14}}>
      {['No sign-up', 'No account', 'No API keys'].map((t, i) => <Chip key={t} size={30} bg={C.greenSoft} color={C.green} f={f} at={6 + i * 8}><KeyRound size={22} style={{verticalAlign: 'middle'}} /> {t}</Chip>)}
    </div>
    <div style={{display: 'flex', alignItems: 'center', gap: 20, marginTop: 30, opacity: pop(f, go)}}><StockyBot size={110} f={f} /><span style={{fontSize: 36, fontWeight: 800, color: C.navy}}>A view beyond the ERP</span></div>
  </Stage>
);
const c1 = (): Graphic[] => {
  const a = cue(1, "It's late") - 0.2;
  return [{a: 0.8, b: a - 0.2, el: ({f}) => <NameBar f={f} title="Seeing Beyond the ERP" sub="Weather, currency and holiday APIs for supply chain risk · Video 8" />},
    {a, b: end(1), side: true, el: ({f}) => <Story f={f} order={NEVER} plus={NEVER} arrive={NEVER} fine={NEVER} />}];
};
const c2 = () => whole(2, (f, r) => <Story f={f} order={r('She places')} plus={r('28 days later')} arrive={NEVER} fine={r('So, on paper')} />, true);
const c3 = () => whole(3, (f, r) => <Blind f={f} ats={[r('It doesn\'t know that China'), r('It doesn\'t know a storm'), r('And it doesn\'t')]} />);
const c4 = () => whole(4, (f, r) => <Late f={f} pub={r('Now, none')} inside={r('The problem')} />);
const c5 = () => whole(5, (f, r) => <Win3 f={f} ats={[r('One for weather'), r('one for currency'), r('and one for public')]} />);
const c6 = () => whole(6, (f, r) => <Win3 f={f} ats={[0, 0, 0]} score={r('and calculate')} aim={r('The aim')} />, true);
const c7 = () => whole(7, (f, r) => <Alert f={f} diff={r('That kind')} />);
const c8 = () => whole(8, (f, r) => <NoKey f={f} go={r("Let's give")} />);

// ================================================================ WHY THIS MATTERS
const InOut: React.FC<{f: number; inside: number[]; out: number[]; lt?: number}> = ({f, inside, out, lt = NEVER}) => (
  <Stage f={f}>
    <div style={{display: 'flex', gap: 26}}>
      <div style={{flex: 1}}>
        <Kicker f={f} color={C.green}>Inside the building (ERP)</Kicker>
        {['Stock', 'Orders', 'Suppliers', 'Prices', 'Lead times'].map((t, i) => <Item key={t} f={f} at={inside[i]} icon={ic(CheckCircle2, 22)} color={C.green} size={22}>{t}</Item>)}
      </div>
      <div style={{flex: 1}}>
        <Kicker f={f} color={C.red}>Outside (the ERP can't see)</Kicker>
        {['Storms', 'Port closures', 'Public holidays', 'Exchange-rate jumps'].map((t, i) => <Item key={t} f={f} at={out[i]} icon={ic(AlertTriangle, 22)} color={C.red} size={22}>{t}</Item>)}
      </div>
    </div>
    <div style={{marginTop: 10, padding: '14px 18px', borderRadius: 16, background: '#F1F5F9', fontSize: 24, fontWeight: 800, color: C.navy, opacity: pop(f, lt)}}>
      Lead time: <span style={{fontFamily: 'monospace', color: '#B45309'}}>28 days</span> · …the lead time field doesn't read the news.</div>
  </Stage>
);
const Heads: React.FC<{f: number; cny: number; mx: number; load: number; stocky: number; decide: number}> = ({f, cny, mx, load, stocky, decide}) => (
  <Stage f={f}>
    <Kicker f={f}>Sarah knows it, in her head</Kicker>
    <Item f={f} at={cny} icon={ic(Lightbulb)} color={C.amber} size={23}>Chinese New Year halts production in China</Item>
    <Item f={f} at={mx} icon={ic(Lightbulb)} color={C.amber} size={23}>Holidays in Mexico slow deliveries</Item>
    <div style={{display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 6, opacity: pop(f, load)}}>
      {['5 cities', '3 currencies', 'several calendars', '40 products', 'every morning'].map((t) => <Chip key={t} size={22} bg={C.redSoft} color={C.red}>{t}</Chip>)}
    </div>
    <div style={{display: 'flex', alignItems: 'center', gap: 18, marginTop: 22, opacity: pop(f, stocky)}}><StockyBot size={90} f={f} /><span style={{fontSize: 28, fontWeight: 800, color: C.navy}}>Stocky does the boring, repeated checking</span></div>
    <Big f={f} at={decide} color={C.amber} size={30}>Sarah keeps the judgement.</Big>
  </Stage>
);
const c9 = (): Graphic[] => [];
const c10 = () => whole(10, (f, r) => <InOut f={f} inside={[r('your stock'), r('your orders'), r('your suppliers'), r('your prices'), r('your lead')]} out={[NEVER, NEVER, NEVER, NEVER]} />);
const c11 = () => whole(11, (f, r) => <InOut f={f} inside={[0, 0, 0, 0, 0]} out={[r('A storm'), r('a port'), r('a public'), r('or a sudden')]} />, true);
const c12 = () => whole(12, (f, r) => <InOut f={f} inside={[0, 0, 0, 0, 0]} out={[0, 0, 0, 0]} lt={r('Your ERP')} />, true);
const c13 = () => whole(13, (f, r) => <Heads f={f} cny={r('Sarah knows')} mx={r('She knows')} load={r('But imagine')} stocky={NEVER} decide={NEVER} />);
const c14 = () => whole(14, (f, r) => <Heads f={f} cny={0} mx={0} load={0} stocky={r('This is where')} decide={NEVER} />, true);
const c15 = (): Graphic[] => {
  const pt = cue(15, 'Before we move') - 0.1;
  return [...whole(15, (f, r) => <Heads f={f} cny={0} mx={0} load={0} stocky={0} decide={r('Sarah still')} />, true, pt - 0.2),
    {a: pt, b: end(15), side: true, el: ({f}) => <Think f={f} />}];
};
const Think: React.FC<{f: number}> = ({f}) => (
  <Stage f={f}>
    <Kicker f={f} color={C.amber}>Pause & think</Kicker>
    <div style={{fontSize: 34, fontWeight: 800, color: C.navy, lineHeight: 1.25}}>Your top 3 suppliers: which city is each one in?</div>
    <div style={{fontSize: 28, fontWeight: 700, color: '#475569', marginTop: 12}}>What outside event has hurt you there before?</div>
    <div style={{display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 18}}>{['A storm', 'A holiday', 'A strike', 'Something else'].map((t, i) => <Chip key={t} size={22} bg="#F1F5F9" color={C.navy} f={f} at={20 + i * 6}>{t}</Chip>)}</div>
  </Stage>
);

// ================================================================ GUIDANCE, NOT TRUTH
const Guide: React.FC<{f: number; fc: number; hko: number; gap: number}> = ({f, fc, hko, gap}) => (
  <Stage f={f}>
    <div style={{fontSize: 64, fontWeight: 800, color: C.navy, lineHeight: 1.05}}>Guidance,<br /><span style={{color: '#B45309'}}>not truth.</span></div>
    <div style={{fontSize: 24, fontWeight: 600, color: '#64748B', marginTop: 10}}>And never an instruction to act automatically.</div>
    <Item f={f} at={fc} icon={ic(Cloud)} color={C.amber} size={22}>A 7-day forecast is a good guess, and it can change</Item>
    <Item f={f} at={hko} icon={ic(ShieldCheck)} color={C.blue} size={22}>Typhoon warnings: check an official source (e.g. Hong Kong Observatory)</Item>
    <Item f={f} at={gap} icon={ic(HelpCircle)} color={C.red} size={22}>Holiday data has gaps: the UAE wasn't covered</Item>
  </Stage>
);
const Mistakes: React.FC<{f: number; ats: number[]; sub?: number[]}> = ({f, ats, sub = [NEVER, NEVER, NEVER]}) => {
  const M = [['Treating HIGH as a command', 'HIGH = "Sarah, look at this today". Not cancel, not double.'],
    ['Letting the agent invent data', 'A tool fails or a country is missing? Say so. Missing data stays visible.'],
    ['Never checking the score', 'Once a month: did the HIGH suppliers really deliver late? Adjust the rules.']];
  return (
    <Stage f={f}>
      <Kicker f={f} color={C.red}>3 common mistakes</Kicker>
      {M.map(([h, s], i) => (
        <div key={h} style={{display: 'flex', gap: 18, padding: '14px 18px', borderRadius: 18, background: '#F1F5F9', marginBottom: 12, opacity: pop(f, ats[i]), transform: `translateX(${(1 - pop(f, ats[i])) * -30}px)`}}>
          <div style={{width: 44, height: 44, borderRadius: 22, background: C.red, color: C.white, fontSize: 24, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0}}>{i + 1}</div>
          <div><div style={{fontSize: 25, fontWeight: 800, color: C.navy}}>{h}</div><div style={{fontSize: 20, fontWeight: 600, color: C.slate, marginTop: 4, opacity: pop(f, sub[i])}}>{s}</div></div>
        </div>))}
    </Stage>
  );
};
const Umbrella80: React.FC<{f: number; take: number; cancel: number; how: number}> = ({f, take, cancel, how}) => (
  <Stage f={f}>
    <Kicker f={f}>Like the weather app on your phone</Kicker>
    <div style={{display: 'flex', alignItems: 'center', gap: 24}}><Cloud size={90} color={C.blue} /><span style={{fontSize: 90, fontWeight: 800, color: C.navy}}>80%</span><span style={{fontSize: 30, fontWeight: 700, color: '#475569'}}>chance of rain</span></div>
    <Item f={f} at={take} icon={ic(Umbrella)} color={C.green} size={24}>You take an umbrella</Item>
    <Item f={f} at={cancel} icon={ic(X)} color={C.red} size={24}>You don't cancel your day</Item>
    <Big f={f} at={how} color={C.amber} size={30}>An early warning, not a final decision.</Big>
  </Stage>
);
const c16 = () => whole(16, (f) => <Guide f={f} fc={NEVER} hko={NEVER} gap={NEVER} />);
const c17 = () => whole(17, (f, r) => <Guide f={f} fc={r('For example')} hko={r('It doesn\'t replace')} gap={NEVER} />, true);
const c18 = (): Graphic[] => {
  const m = cue(18, 'There are three') - 0.1;
  return [...whole(18, (f, r) => <Guide f={f} fc={0} hko={0} gap={r('And we have')} />, true, m - 0.2),
    {a: m, b: end(18), side: true, el: ({f}) => <Mistakes f={f} ats={[rel(m, cue(18, 'The first')), NEVER, NEVER]} />}];
};
const c19 = () => whole(19, (f, r) => <Mistakes f={f} ats={[0, r('The second'), NEVER]} sub={[r('That means'), NEVER, NEVER]} />, true);
const c20 = () => whole(20, (f, r) => <Mistakes f={f} ats={[0, 0, r('And a third')]} sub={[0, r('If a tool'), NEVER]} />, true);
const c21 = () => whole(21, (f, r) => <Mistakes f={f} ats={[0, 0, 0]} sub={[0, 0, r('Once a month')]} />, true);
const c22 = () => whole(22, (f, r) => <Umbrella80 f={f} take={r('you might take')} cancel={r('You probably')} how={r("That's how")} />);

// ================================================================ OUTRO
const Take3: React.FC<{f: number; ats: number[]; active: number}> = ({f, ats, active}) => {
  const T = [{h: 'Your ERP only sees inside the building', s: 'Open-Meteo · Frankfurter · Nager.Date bring the outside in, free, no keys', I: Eye},
    {h: 'Clear tools + good descriptions', s: 'Stocky decided which tool to call. Gaps (UAE) → a written rule, not a guess', I: Wrench},
    {h: 'Guidance, not truth', s: 'Weather · Holiday · Currency · Lead time → Low / Medium / High. Sarah decides', I: ShieldCheck}];
  return (
    <Stage f={f}>
      <Kicker f={f}>3 things to remember</Kicker>
      {T.map((t, i) => (
        <div key={t.h} style={{display: 'flex', gap: 18, padding: '16px 20px', borderRadius: 18, marginBottom: 12, background: i === active ? C.blueSoft : '#F1F5F9',
          opacity: pop(f, ats[i]) * (active >= 0 && i !== active ? 0.6 : 1)}}>
          <div style={{color: i === active ? C.blue : C.hi}}><t.I size={40} /></div>
          <div><div style={{fontSize: 26, fontWeight: 800, color: C.navy}}>{i + 1}. {t.h}</div>
            <div style={{fontSize: 19, fontWeight: 600, color: i === active ? C.slate : '#64748B', marginTop: 4}}>{t.s}</div></div>
        </div>))}
    </Stage>
  );
};
const Acts: React.FC<{f: number; open: number; own: number; quiz: number}> = ({f, open, own, quiz}) => (
  <Stage f={f}>
    <Kicker f={f} color={C.green}>Now it's your turn</Kicker>
    <div style={{display: 'flex', alignItems: 'center', gap: 14, padding: '16px 20px', borderRadius: 18, background: C.greenSoft}}>
      <FileSpreadsheet size={44} color={C.green} /><div><div style={{fontSize: 24, fontWeight: 800, color: C.navy}}>V08_Activity_SupplierRiskScorecard.xlsx</div>
        <div style={{fontSize: 19, fontWeight: 600, color: C.slate}}>Open the 3 API links → today's numbers into Live Data → Scorecard</div></div>
    </div>
    <Item f={f} at={open} icon={ic(Search, 22)} color={C.blue} size={22}>Score every BrightLeaf supplier with today's real data</Item>
    <Item f={f} at={own} icon={ic(UserCheck, 22)} color={C.blue} size={22}>Add 2–3 of your own suppliers. The "safest" one may surprise you</Item>
    <Item f={f} at={quiz} icon={ic(HelpCircle, 22)} color={C.amber} size={22}>Then take the Video 8 quiz</Item>
  </Stage>
);
const Next9: React.FC<{f: number; lost: number; rec: number; ep: number; coffee: number}> = ({f, lost, rec, ep, coffee}) => (
  <Stage f={f}>
    <Kicker f={f}>Next: the problem</Kicker>
    <Item f={f} at={lost} icon={ic(AlertTriangle, 22)} color={C.red} size={23}>Risk scores vanish when the chat closes</Item>
    <Item f={f} at={rec} icon={ic(ClipboardList, 22)} color={C.blue} size={23}>Sarah needs a record · Mr. Harrison wants trends</Item>
    <div style={{marginTop: 14, padding: '18px 22px', borderRadius: 20, background: C.blueSoft, opacity: pop(f, ep)}}>
      <div style={{fontSize: 20, fontWeight: 800, letterSpacing: 2, color: C.blue}}>VIDEO 9</div>
      <div style={{fontSize: 34, fontWeight: 800, color: C.navy}}>Memory and Reports</div>
      <div style={{fontSize: 21, fontWeight: 600, color: C.slate, marginTop: 4}}>Every decision into Google Sheets · the Monday report, automatically</div>
      <div style={{display: 'flex', alignItems: 'center', gap: 10, marginTop: 10, opacity: pop(f, coffee)}}><Coffee size={26} color={C.amber} /><span style={{fontSize: 21, fontWeight: 700, color: C.navy}}>…before his first coffee</span><Logo name="sheets" w={28} /></div>
    </div>
  </Stage>
);
const c23 = () => whole(23, (f, r) => <InOut f={f} inside={[r('It could read'), r('It could read'), r('check suppliers'), r('check suppliers'), r('help prepare')]} out={[r('Now we have'), r('Now we have'), r('Now we have'), r('Now we have')]} />);
const c24 = () => whole(24, (f, r) => <Take3 f={f} ats={[r('First'), NEVER, NEVER]} active={0} />);
const c25 = () => whole(25, (f, r) => <Take3 f={f} ats={[0, r('Second'), NEVER]} active={1} />, true);
const c26 = (): Graphic[] => {
  const t = cue(26, "Now it's") - 0.1;
  return [...whole(26, (f, r) => <Take3 f={f} ats={[0, 0, r('And third')]} active={2} />, true, t - 0.1)];
};
const c27 = () => whole(27, (f, r) => <Acts f={f} open={r('Start by')} own={NEVER} quiz={NEVER} />);
const c28 = () => whole(28, (f, r) => <Acts f={f} open={0} own={r('Then add')} quiz={r('Once you')} />, true);
const c29 = () => whole(29, (f, r) => <Next9 f={f} lost={r('Right now')} rec={r('Sarah needs')} ep={NEVER} coffee={NEVER} />);
const c30 = () => whole(30, (f, r) => <Next9 f={f} lost={0} rec={0} ep={r('So in Video')} coffee={r('before he')} />, true, cue(30, 'I will see') - 0.2);

export const v08Graphics = (): Record<string, Graphic[]> => {
  const all = [c1, c2, c3, c4, c5, c6, c7, c8, c9, c10, c11, c12, c13, c14, c15, c16, c17, c18, c19, c20, c21, c22, c23, c24, c25, c26, c27, c28, c29, c30];
  return Object.fromEntries(all.map((fn, i) => [`c${i + 1}`, fn()]));
};
export {Anchor, Phone};
