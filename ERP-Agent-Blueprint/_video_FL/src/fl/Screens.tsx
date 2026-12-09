/**
 * Free lesson: screen sections (real captures, 28 Nov 2026) inside a browser window on the dark navy studio backdrop
 * (Videos 1-5 screen look), plus the drawn slides (3 doors, free activity, what you'll build, journey, paid tier).
 * v2 (review notes, 29 Nov 2026): smaller window so captions sit below it; highlight boxes instead of zoom-ins (one
 * magnifier left, for the tiny n8n canvas); doors pop when named; Stocky "thinking"; no upgrade card / navigation path.
 * All times are global seconds (voAt / seg()).
 */
import React from 'react';
import {AbsoluteFill, Img, interpolate, staticFile} from 'remotion';
import {ArrowRight, Bot, BookOpen, Calculator, CheckCircle2, Clock, Database, DoorOpen, Eye, FileSpreadsheet, Footprints, GraduationCap, Hammer,
  LayoutTemplate, LifeBuoy, Lightbulb, ListChecks, MessageCircle, MessageSquareText, MousePointerClick, Pencil, PlayCircle, Radio, Rocket, Server, ShieldCheck, Sparkles,
  Truck, UtensilsCrossed} from 'lucide-react';
import {C} from '../theme';
import {Logo, LogoName} from '../components/Logo';
import {CK, TABS} from '../screen/kit';
import {BoxS, CardS, Flow, rr, Span} from '../screen/kit5';
import {seg, voAt, voEnd} from './timeline';
import {base, BLUE_LIGHT, clamp, ease, IconBox, Kick, popAt, Rise, Tag, useT} from './ui';

Object.assign(TABS, {
  flOdoo: {id: 'flOdoo', title: 'Products - Odoo', url: 'brightleaf-supplies.odoo.com/odoo/inventory/products', color: C.odoo, letter: 'O', logo: 'odoo_mark'},
  flMeteo: {id: 'flMeteo', title: 'api.open-meteo.com/v1/forecast', url: 'api.open-meteo.com/v1/forecast?latitude=22.54&longitude=114.06&current=temperature_2m,precipitation', color: '#F59E0B', letter: '☁'},
  flLog: {id: 'flLog', title: 'Stocky Decision Log - Google Sheets', url: 'docs.google.com/spreadsheets/d/stocky-decision-log', color: '#0F9D58', letter: 'S', logo: 'sheets'},
  flCalc: {id: 'flCalc', title: 'Free_Activity_ERP_Time_Drain_Calculator', url: 'docs.google.com/spreadsheets/d/erp-time-drain-calculator', color: '#0F9D58', letter: 'S', logo: 'sheets'},
  flN8n: {id: 'flN8n', title: 'Stocky – Free Lesson Demo - n8n', url: 'brightleaf.app.n8n.cloud/workflow/stocky', color: '#EA4B71', letter: 'n', logo: 'n8n_mark'},
  flGmail: {id: 'flGmail', title: 'Stocky: approve PO - Mail', url: 'mail.google.com/mail/u/0/#inbox', color: '#EA4335', letter: 'M', logo: 'gmail'},
  flRfq: {id: 'flRfq', title: 'P00007 - Odoo', url: 'brightleaf-supplies.odoo.com/odoo/purchase', color: C.odoo, letter: 'O', logo: 'odoo_mark'},
});
const U = (p: string) => <>🔒&nbsp;&nbsp;{p}</>;
const WHITE_SOFT = '#CBD5E1';

/** Browser window on the navy backdrop, scaled to 0.8 so it ends above the captions (review: captions overlapped the window). */
const WIN_SCALE = 0.8;
const Window: React.FC<{a: number; b: number; hide?: [number, number]; children: React.ReactNode}> = ({a, b, hide, children}) => {
  const t = useT();
  if (t < a - 0.05 || t > b + 0.5) return null;
  const p = popAt(t, a, 18);
  const o = interpolate(t, [b, b + 0.35], [1, 0], clamp);
  // optional gap (a stand-alone slide takes over): fade out at hide[0], back in at hide[1]
  const hv = !hide ? 1 : t < hide[1] ? interpolate(t, [hide[0] - 0.3, hide[0]], [1, 0], clamp) : interpolate(t, [hide[1], hide[1] + 0.3], [0, 1], clamp);
  return (
    <AbsoluteFill style={{opacity: Math.min(p, o, hv), transform: `translateY(${(1 - p) * 40}px) scale(${WIN_SCALE * (0.96 + 0.04 * p)})`, transformOrigin: '50% 47%'}}>
      {children}
    </AbsoluteFill>
  );
};
/** Full-screen slide container (fades in at a, out at b). */
const Slide: React.FC<{a: number; b: number; children: React.ReactNode}> = ({a, b, children}) => {
  const t = useT();
  if (t < a - 0.05 || t > b + 0.5) return null;
  const p = popAt(t, a, 16);
  const o = interpolate(t, [b, b + 0.35], [1, 0], clamp);
  return <AbsoluteFill style={{...base, color: C.white, opacity: Math.min(p, o)}}>{children}</AbsoluteFill>;
};
/** Section title stinger (white card on the navy backdrop) at the start of a screen section. */
const Stinger: React.FC<{a: number; b: number; kick: string; title: string; icon: React.ReactNode}> = ({a, b, kick, title, icon}) => {
  const t = useT();
  if (t < a || t > b + 0.4) return null;
  const p = popAt(t, a, 13);
  const o = interpolate(t, [b, b + 0.35], [0, 1], clamp);
  return (
    <AbsoluteFill style={{display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: Math.min(p, 1 - o)}}>
      <div style={{...base, display: 'flex', alignItems: 'center', gap: 28, padding: '34px 54px', borderRadius: 34, background: C.white,
        transform: `scale(${0.85 + 0.15 * p})`, boxShadow: '0 30px 80px rgba(0,0,0,0.45)'}}>
        <IconBox color={C.blue} size={110}>{icon}</IconBox>
        <div>
          <div style={{fontSize: 26, fontWeight: 800, letterSpacing: 5, color: C.blue}}>{kick}</div>
          <div style={{fontSize: 76, fontWeight: 900, letterSpacing: -2, marginTop: 6}}>{title}</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
/** Small label pill, top centre above the window (review: the old pill sat on the browser tabs). */
const TopPill: React.FC<{a: number; b: number; icon: React.ReactNode; text: string}> = ({a, b, icon, text}) => (
  <Tag a={a} b={b} x={960 - 230} y={34} w={460} pad="12px 22px">
    <div style={{display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14}}>{icon}<div style={{fontSize: 30, fontWeight: 800}}>{text}</div></div>
  </Tag>
);

// ================================================================================ THE 3 DOORS
const DOORS: {label: string; sub: string; icon: React.ReactNode; color: string; key: string; ask: string}[] = [
  {label: 'ERP', sub: 'filing cabinet + rulebook', icon: <Server size={64} />, color: C.odoo, key: 'D_02', ask: 'Your ERP'},
  {label: 'API', sub: 'a waiter', icon: <UtensilsCrossed size={64} />, color: C.amber, key: 'D_03', ask: 'outside website'},
  {label: 'DATABASE', sub: 'organised workbook', icon: <Database size={64} />, color: C.green, key: 'D_04', ask: 'spreadsheet'},
];
const DOOR_POS = [{x: 300, y: 150}, {x: 1320, y: 150}, {x: 810, y: 640}];
const DoorsDiagram: React.FC<{a: number; b: number; q?: boolean}> = ({a, b, q}) => {
  const t = useT();
  if (t < a - 0.05 || t > b + 0.5) return null;
  const p = popAt(t, a, 16);
  const o = interpolate(t, [b, b + 0.35], [1, 0], clamp);
  const most = q ? voAt('D_05', 'Most people') : 1e9;
  return (
    <AbsoluteFill style={{...base, opacity: Math.min(p, o)}}>
      <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
        {DOORS.map((d, i) => {
          const pp = q ? 1 : popAt(t, voAt('D_01', 'three doors') + 0.15 + i * 0.35, 14);
          const c = DOOR_POS[i];
          return <line key={d.label} x1={960} y1={470} x2={c.x + 150} y2={c.y + 120} stroke="rgba(255,255,255,0.22)" strokeWidth={4} strokeDasharray="10 12" opacity={pp} />;
        })}
      </svg>
      <div style={{position: 'absolute', left: 860, top: 360, width: 200, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12}}>
        <IconBox color={C.blue} size={170} style={{boxShadow: '0 0 0 10px rgba(37,99,235,0.25), 0 20px 50px rgba(0,0,0,0.4)'}}><Bot size={110} /></IconBox>
        <div style={{fontSize: 40, fontWeight: 900, color: C.white}}>Stocky</div>
      </div>
      {DOORS.map((d, i) => {
        // first pass: each door pops in on its own beat after "three doors"; question pass: each door pops when it is named
        const appear = q ? a + 0.1 : voAt('D_01', 'three doors') + 0.15 + i * 0.35;
        const pp = popAt(t, appear, 14);
        const named = q ? voAt('D_05', d.ask) : -1;
        const bump = q && t >= named - 0.05 ? popAt(t, named - 0.05, 9) : 0;
        const focus = q && ((t >= named - 0.05 && t < named + 1.1) || (i === 0 && t >= most - 0.05));
        const zoom = q ? (focus ? 1 + 0.1 * Math.min(1, bump) : t >= most - 0.05 ? 0.94 : 1) : 0.8 + 0.2 * pp;
        return (
          <div key={d.label} style={{position: 'absolute', left: DOOR_POS[i].x, top: DOOR_POS[i].y, width: 300, padding: '26px 20px', borderRadius: 30, background: C.white,
            boxShadow: `0 0 0 ${focus ? 7 : 0}px ${d.color}, 0 0 ${focus ? 50 : 0}px ${d.color}aa, 0 20px 50px rgba(0,0,0,0.35)`, opacity: q && t >= most - 0.05 && !focus ? 0.55 : pp,
            transform: `scale(${zoom})`, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12}}>
            <IconBox color={d.color} size={110}>{d.icon}</IconBox>
            <div style={{fontSize: 44, fontWeight: 900, letterSpacing: 1}}>{d.label}</div>
            <div style={{fontSize: 24, fontWeight: 600, color: C.slate}}>{d.sub}</div>
          </div>
        );
      })}
      {q && (
        <Tag a={a + 0.3} b={b} x={1290} y={600} w={540} right>
          <div style={{display: 'flex', alignItems: 'center', gap: 12}}><Lightbulb size={30} color={C.amber} /><Kick color={C.amber}>Pause &amp; think</Kick></div>
          <div style={{fontSize: 34, fontWeight: 800, lineHeight: 1.25}}>Which door holds the data you copy most often?</div>
          <Rise a={most} style={{marginTop: 14, fontSize: 28, fontWeight: 800, color: C.odoo}}>Most people: the ERP</Rise>
        </Tag>
      )}
    </AbsoluteFill>
  );
};
export const Doors: React.FC = () => {
  const s = seg('doors');
  const t1 = voAt('D_02') - 0.3, t4 = voEnd('D_04') + 0.2;
  const spans: Span[] = [
    {t: t1, shot: 'd1_products', tab: 'flOdoo', url: U(TABS.flOdoo.url)},
    {t: voAt('D_03') - 0.2, shot: 'd2_meteo', tab: 'flMeteo', url: U(TABS.flMeteo.url)},
    {t: voAt('D_04') - 0.2, shot: 'd3_sheet', tab: 'flLog', url: U(TABS.flLog.url)},
  ];
  // d2_meteo + d3_sheet are the v3 "zoomed" captures (1280-px viewport, x1.5 into page px). Pretty-printed JSON.
  const Z = 1.5;
  const zr = (x: number, y: number, w: number, h: number) => ({x: x * Z, y: y * Z, w: w * Z, h: h * Z});
  const boxes: BoxS[] = [
    // On Hand: one clean box, header to total, with air around the numbers (review: the old box sat on the text)
    {r: {x: 1518, y: 116, w: 88, h: 468}, a: voAt('D_02', 'Stock levels'), b: voAt('D_02', 'it all lives'), pad: 6},
    {r: rr('d1_products', 'list'), a: voAt('D_02', 'it all lives'), b: voEnd('D_02'), pad: 6},
    {r: zr(23, 30, 180, 34), a: voAt('D_03', 'I just asked'), b: voAt('D_03', "That's where"), pad: 10},
    {r: zr(39, 342, 180, 34), a: voAt('D_03', "That's where"), b: voAt('D_04') - 0.3, pad: 10, color: C.green},
    {r: zr(46, 166, 912, 146), a: voAt('D_04', 'writes down'), b: t4, pad: 10},
  ];
  const cards: CardS[] = [
    {a: voAt('D_02', 'This is Odoo') - 0.1, b: voAt('D_02', 'SAP') - 0.15, title: 'This is Odoo', icon: <Server size={30} color={C.odoo} />, accent: C.odoo, top: 690, left: 1180, width: 560,
      body: <div style={{display: 'flex', gap: 22, alignItems: 'center'}}><Logo name="odoo" w={190} h={62} /><span>A free ERP, used in the course</span></div>},
    {a: voAt('D_02', 'SAP'), b: voEnd('D_02') + 0.2, title: 'Works the same in', icon: <Server size={30} color={C.odoo} />, accent: C.odoo, top: 700, left: 1180, width: 560,
      body: <div style={{display: 'flex', gap: 14, alignItems: 'center'}}>{(['sap', 'oracle'] as LogoName[]).map((l) => <Logo key={l} name={l} w={96} h={40} />)}<b style={{color: C.navy}}>NetSuite</b></div>},
    {a: voAt('D_03', 'waiter'), b: voAt('D_03', 'I just asked') - 0.1, title: 'API = a waiter', icon: <UtensilsCrossed size={30} color={C.amber} />, accent: C.amber, top: 300, left: 1100, width: 620,
      body: 'You order, it brings back exactly what you asked for. You never walk into the kitchen.'},
    {a: voAt('D_03', 'Shenzhen'), b: voAt('D_04') - 0.3, title: 'Shenzhen, right now', icon: <Sparkles size={30} color={C.amber} />, accent: C.amber, top: 420, left: 1100, width: 600,
      body: <><b style={{color: C.navy}}>23.4 °C, no rain</b> · No code. Just a link.</>},
    {a: voAt('D_04', 'Google Sheet'), b: t4, title: 'A Google Sheet works', icon: <FileSpreadsheet size={30} color={C.green} />, accent: C.green, top: 640, left: 1100, width: 600,
      body: 'Every decision the agent makes gets a row: a paper trail.'},
  ];
  return (
    <>
      <Stinger a={s.t0 + 0.05} b={voAt('D_01') + 0.2} kick="HOW AGENTS REACH YOUR DATA" title="The 3 doors" icon={<DoorOpen size={70} />} />
      <DoorsDiagram a={voAt('D_01') + 0.2} b={t1 - 0.1} />
      <Window a={t1} b={t4}>
        <Flow tabs={['flOdoo', 'flMeteo', 'flLog']} spans={spans} boxes={boxes} cards={cards} />
      </Window>
      <TopPill a={t1 + 0.3} b={voAt('D_03') - 0.25} icon={<Server size={30} color={C.odoo} />} text="Door 1 · ERP" />
      <TopPill a={voAt('D_03')} b={voAt('D_04') - 0.25} icon={<UtensilsCrossed size={30} color={C.amber} />} text="Door 2 · API" />
      <TopPill a={voAt('D_04')} b={t4 - 0.1} icon={<Database size={30} color={C.green} />} text="Door 3 · Database" />
      <DoorsDiagram a={voAt('D_05') - 0.4} b={s.t1 - 0.2} q />
    </>
  );
};

// ================================================================================ FREE ACTIVITY: ERP TIME DRAIN CALCULATOR
export const Calc: React.FC = () => {
  const s = seg('calc');
  const a = s.t0 + 0.2, wEnd = voEnd('C_01') + 0.25;
  const spans: Span[] = [{t: a, shot: 'c1_calc', tab: 'flCalc', url: U(TABS.flCalc.url)}];
  const boxes: BoxS[] = [
    {r: {x: 45, y: 304, w: 1278, h: 252}, a: voAt('C_01', "Here's Sarah's"), b: voAt('C_01', 'twelve hours') + 0.2, pad: 4},
    {r: {x: 45, y: 960, w: 1278, h: 40}, a: voAt('C_01', 'twelve hours'), b: voAt('C_01', 'Put in'), pad: 4},
    {r: {x: 686, y: 976, w: 77, h: 22}, a: voAt('C_01', 'twelve hours'), b: voAt('C_01', 'Put in'), pad: 6, color: C.red},
    {r: {x: 763, y: 976, w: 77, h: 22}, a: voAt('C_01', 'five hundred'), b: voAt('C_01', 'Put in'), pad: 6, color: C.red},
    {r: {x: 80, y: 304, w: 860, h: 252}, a: voAt('C_01', 'Put in'), b: wEnd, pad: 4, color: C.amber},
  ];
  return (
    <>
      <Stinger a={s.t0 - 0.1} b={voAt('C_01') + 0.3} kick="FREE ACTIVITY" title="ERP Time Drain Calculator" icon={<Calculator size={70} />} />
      <Window a={voAt('C_01') + 0.3} b={wEnd}>
        <Flow tabs={['flCalc']} spans={spans} boxes={boxes} />
      </Window>
      <FreeActivity a={voAt('C_02') - 0.45} b={s.t1 - 0.15} />
    </>
  );
};
/** Stand-alone "free activity" screen with its own voice-over (C_02). */
const FreeActivity: React.FC<{a: number; b: number}> = ({a, b}) => {
  const steps: {cue: string; icon: React.ReactNode; color: string; text: React.ReactNode}[] = [
    {cue: 'Type in', icon: <Pencil size={40} />, color: '#CA8A04', text: <>Type in the <span style={{background: '#FEF08A', padding: '0 8px', borderRadius: 6}}>yellow cells</span></>},
    {cue: 'blue cells', icon: <Calculator size={40} />, color: C.blue, text: <>The <span style={{background: '#DBEAFE', padding: '0 8px', borderRadius: 6}}>blue cells</span> do the maths</>},
    {cue: 'post your', icon: <MessageSquareText size={40} />, color: C.green, text: <>Post your yearly hours in the comments</>},
  ];
  return (
    <Slide a={a} b={b}>
      <div style={{position: 'absolute', left: 260, top: 150, width: 1400, padding: '56px 70px', borderRadius: 44, background: C.white, color: C.navy, boxShadow: '0 40px 100px rgba(0,0,0,0.45)'}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 34}}>
          <IconBox color={C.green} size={140}><FileSpreadsheet size={84} /></IconBox>
          <div>
            <Kick color={C.green}>Free activity · attached to this lesson</Kick>
            <div style={{fontSize: 72, fontWeight: 900, letterSpacing: -2, lineHeight: 1.02}}>ERP Time Drain Calculator</div>
          </div>
        </div>
        <div style={{marginTop: 46, display: 'flex', flexDirection: 'column', gap: 18}}>
          {steps.map((st, i) => (
            <Rise key={i} a={voAt('C_02', st.cue)} dx={-30} style={{display: 'flex', alignItems: 'center', gap: 26, padding: '20px 26px', borderRadius: 24, background: '#F8FAFC'}}>
              <div style={{width: 54, height: 54, borderRadius: 27, background: st.color, color: C.white, fontSize: 28, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{i + 1}</div>
              <div style={{color: st.color}}>{st.icon}</div>
              <div style={{fontSize: 42, fontWeight: 800}}>{st.text}</div>
            </Rise>
          ))}
        </div>
      </div>
    </Slide>
  );
};

// ================================================================================ MEET STOCKY, LIVE
const NODE = (shot: string, k: string) => rr(shot, k);
/** Animated "Stocky is thinking" bubble over the chat while the run is in progress (page px, k_q1_running). */
const Thinking: React.FC<{a: number}> = ({a}) => {
  const t = useT();
  const p = popAt(t, a, 14);
  return (
    <div style={{position: 'absolute', left: 82, top: 896, display: 'flex', alignItems: 'center', gap: 10, padding: '10px 16px', borderRadius: 14, background: '#F1F5F9',
      border: '1px solid #E2E8F0', opacity: p, transform: `scale(${0.9 + 0.1 * p})`, transformOrigin: '0 50%', fontFamily: base.fontFamily}}>
      <div style={{fontSize: 17, fontWeight: 600, color: '#475569'}}>Stocky is thinking</div>
      <div style={{display: 'flex', gap: 5}}>
        {[0, 1, 2].map((i) => <div key={i} style={{width: 7, height: 7, borderRadius: 4, background: '#64748B', opacity: 0.35 + 0.65 * Math.max(0, Math.sin((t - a) * 7 - i * 0.9))}} />)}
      </div>
      <div style={{position: 'absolute', left: 0, top: -2, width: 0, height: 0}} />
    </div>
  );
};
/** K_03 as a clean stand-alone flow (review v2: the zoomed n8n canvas over the chat was too busy). n8n-style nodes on navy;
 * each step lights up as the voice-over names it: Odoo stock -> reorder points -> suppliers -> answer in chat. */
const G = '#22C55E';
const RunFlow: React.FC<{a: number; b: number}> = ({a, b}) => {
  const t = useT();
  const chatOn = a + 0.15, agentOn = a + 0.55;
  const stockOn = Math.max(agentOn + 0.3, voAt('K_03', 'went into Odoo') + 0.25);
  const rulesOn = voAt('K_03', 'reorder points') - 0.15, supOn = rulesOn + 0.6;
  const replyOn = voAt('K_03', 'answered');
  const AG = {x: 760, y: 300, w: 440, h: 150};
  const node = (on: number) => {
    const k = t >= on ? popAt(t, on, 11) : 0;
    return {k, ring: t >= on ? `0 0 0 4px ${G}, 0 0 ${24 * k}px ${G}99` : '0 0 0 3px #CBD5E1'};
  };
  const Check: React.FC<{on: number; r?: number; b?: number}> = ({on, r = -8, b: bt = -8}) =>
    t >= on ? <div style={{position: 'absolute', right: r, bottom: bt, width: 40, height: 40, borderRadius: 20, background: G, border: '4px solid #0B1220',
      display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${popAt(t, on, 12)})`}}><CheckCircle2 size={24} color={C.white} /></div> : null;
  // a dot that travels along an edge for 0.45 s after `on`
  const Dot: React.FC<{on: number; x1: number; y1: number; x2: number; y2: number}> = ({on, x1, y1, x2, y2}) => {
    const k = interpolate(t, [on - 0.45, on], [0, 1], clamp);
    if (k <= 0 || k >= 1) return null;
    return <circle cx={x1 + (x2 - x1) * k} cy={y1 + (y2 - y1) * k} r={10} fill={G} style={{filter: `drop-shadow(0 0 8px ${G})`}} />;
  };
  const TOOLS = [
    {x: 380, label: 'Claude', sub: 'the brain', on: agentOn + 0.2, icon: <Logo name="claude_mark" w={64} />},
    {x: 800, label: 'Live stock', sub: 'Odoo', on: stockOn, icon: <Logo name="odoo_mark" w={70} />},
    {x: 1100, label: 'Reorder points', sub: 'Odoo', on: rulesOn, icon: <ListChecks size={60} color={C.odoo} />},
    {x: 1400, label: 'Suppliers', sub: 'Odoo', on: supOn, icon: <Truck size={60} color={C.odoo} />},
  ];
  const TY = 640, TR = 75;
  const ax = AG.x + AG.w / 2, ay = AG.y + AG.h;
  const tr = node(chatOn), ag = node(agentOn), rp = node(replyOn);
  return (
    <Slide a={a} b={b}>
      <div style={{position: 'absolute', left: 120, top: 84}}><Kick color={BLUE_LIGHT}>What Stocky just did</Kick></div>
      <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
        <line x1={310} y1={375} x2={AG.x} y2={375} stroke={t >= agentOn ? G : '#475569'} strokeWidth={5} />
        <line x1={AG.x + AG.w} y1={375} x2={1440} y2={375} stroke={t >= replyOn ? G : '#475569'} strokeWidth={5} />
        {TOOLS.map((tl) => <path key={tl.label} d={`M ${ax} ${ay} C ${ax} ${ay + 110}, ${tl.x} ${TY - TR - 110}, ${tl.x} ${TY - TR}`} fill="none"
          stroke={t >= tl.on ? G : '#475569'} strokeWidth={4} strokeDasharray="10 10" />)}
        <Dot on={agentOn} x1={310} y1={375} x2={AG.x} y2={375} />
        <Dot on={replyOn} x1={AG.x + AG.w} y1={375} x2={1440} y2={375} />
        {TOOLS.slice(1).map((tl) => <Dot key={tl.label} on={tl.on} x1={ax} y1={ay} x2={tl.x} y2={TY - TR} />)}
      </svg>
      {/* trigger */}
      <div style={{position: 'absolute', left: 160, top: 300, width: 150, height: 150, borderRadius: 34, background: C.white, boxShadow: tr.ring,
        display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${0.9 + 0.1 * Math.max(popAt(t, a, 14), tr.k)})`}}>
        <MessageSquareText size={70} color={C.navy} /><Check on={chatOn + 0.3} />
      </div>
      <div style={{position: 'absolute', left: 95, top: 470, width: 280, textAlign: 'center', fontSize: 26, fontWeight: 700, color: WHITE_SOFT}}>Sarah&apos;s question</div>
      {/* agent */}
      <div style={{position: 'absolute', left: AG.x, top: AG.y, width: AG.w, height: AG.h, borderRadius: 30, background: C.white, boxShadow: ag.ring,
        display: 'flex', alignItems: 'center', gap: 22, padding: '0 30px', color: C.navy}}>
        <IconBox color={C.blue} size={92}><Bot size={58} /></IconBox>
        <div><div style={{fontSize: 40, fontWeight: 900}}>Stocky</div><div style={{fontSize: 24, fontWeight: 700, color: C.slate}}>AI Agent</div></div>
        <Check on={replyOn + 0.2} />
      </div>
      {/* reply */}
      <div style={{position: 'absolute', left: 1440, top: 300, width: 340, height: 150, borderRadius: 30, background: C.white, boxShadow: rp.ring, opacity: 0.55 + 0.45 * rp.k,
        display: 'flex', alignItems: 'center', gap: 18, padding: '0 26px', color: C.navy}}>
        <MessageCircle size={56} color={t >= replyOn ? G : C.slate} />
        <div style={{fontSize: 30, fontWeight: 900, lineHeight: 1.1}}>Answer<br />in chat</div>
      </div>
      {t >= replyOn && <Rise a={replyOn + 0.15} style={{position: 'absolute', left: 1440, top: 470, width: 340, fontSize: 24, fontWeight: 700, color: '#86EFAC', textAlign: 'center'}}>4 products are low</Rise>}
      {/* tools */}
      {TOOLS.map((tl) => {
        const n = node(tl.on);
        return (
          <div key={tl.label} style={{position: 'absolute', left: tl.x - 160, top: TY - TR, width: 320, display: 'flex', flexDirection: 'column', alignItems: 'center',
            opacity: popAt(t, a + 0.25, 14)}}>
            <div style={{position: 'relative', width: TR * 2, height: TR * 2, borderRadius: TR, background: C.white, boxShadow: n.ring,
              display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${1 + 0.08 * n.k * (1 - n.k) * 4})`}}>
              {tl.icon}<Check on={tl.on + 0.3} r={-6} b={-6} />
            </div>
            <div style={{marginTop: 18, fontSize: 32, fontWeight: 900, color: t >= tl.on ? C.white : '#94A3B8'}}>{tl.label}</div>
            <div style={{fontSize: 24, fontWeight: 700, color: '#64748B'}}>{tl.sub}</div>
          </div>
        );
      })}
    </Slide>
  );
};
export const Stocky: React.FC = () => {
  const s = seg('stocky');
  const a = voAt('K_01') - 0.4;
  const runAt = voEnd('K_02') + 0.15;
  const q2At = voAt('K_04', 'I ask it');
  const mailAt = voAt('K_04', 'It emails');
  const approveAt = voAt('K_04', 'clicks Approve') + 0.4;
  const rfqAt = voAt('K_05', 'The draft is in');
  const logAt = voAt('K_05', 'the decision is logged');
  const doneAt = voAt('K_05', 'Under a minute') - 0.15;
  const winEnd = voAt('K_06') - 0.55;
  const spans: Span[] = [
    {t: a, shot: 'k_canvas', tab: 'flN8n', url: U(TABS.flN8n.url)},
    {t: voAt('K_02') - 0.2, shot: 'k_chat_open', tab: 'flN8n', url: U(TABS.flN8n.url)},
    {t: voAt('K_02', "what's running low"), shot: 'k_q1_typed', tab: 'flN8n', url: U(TABS.flN8n.url)},
    {t: runAt, shot: 'k_q1_running', tab: 'flN8n', url: U(TABS.flN8n.url), page: <Thinking a={runAt + 0.15} />},
    {t: voAt('K_03') - 0.35, shot: 'k_q1_reply', tab: 'flN8n', url: U(TABS.flN8n.url)},
    {t: q2At, shot: 'k_q2_typed', tab: 'flN8n', url: U(TABS.flN8n.url)},
    {t: voAt('K_04', "doesn't go"), shot: 'k_q2_waiting', tab: 'flN8n', url: U(TABS.flN8n.url)},
    {t: mailAt, shot: 'g_email', tab: 'flGmail', url: U(TABS.flGmail.url)},
    {t: approveAt + 0.6, shot: 'g_approved', tab: 'flGmail', url: U('brightleaf.app.n8n.cloud/webhook-waiting/…/approved')},
    {t: rfqAt - 0.1, shot: 'o_rfq', tab: 'flRfq', url: U(TABS.flRfq.url)},
    {t: logAt - 0.1, shot: 'k_sheet_after', tab: 'flLog', url: U(TABS.flLog.url)},
    {t: doneAt, shot: 'k_done', tab: 'flN8n', url: U('brightleaf.app.n8n.cloud/workflow/stocky/executions/35')},
  ];
  const tabs = ['flN8n', 'flGmail', 'flRfq', 'flLog'];
  const gloves = {x: 82, y: 713, w: 882, h: 44}, wheels = {x: 82, y: 757, w: 882, h: 44}, table = {x: 82, y: 624, w: 882, h: 221};
  // standalone flow animation replaces the busy canvas while K_03 describes the run (review v2)
  const flowA = voAt('K_03', 'went into Odoo') - 0.35, flowB = voAt('K_03', 'Four products') - 0.3;
  const boxes: BoxS[] = [
    // K_01: each box is one step
    {r: NODE('k_canvas', 'trigger'), a: voAt('K_01', 'Each box') - 0.1, b: voAt('K_01', 'Each box') + 0.5, pad: 10},
    {r: NODE('k_canvas', 'agent'), a: voAt('K_01', 'Stocky'), b: voAt('K_01', 'Each box') + 0.8, pad: 10},
    {r: NODE('k_canvas', 'products'), a: voAt('K_01', 'one step') - 0.1, b: voAt('K_01', 'Lego') + 0.4, pad: 10},
    {r: NODE('k_canvas', 'gmail'), a: voAt('K_01', 'Lego'), b: voAt('K_01', 'No code') + 0.2, pad: 10},
    {r: NODE('k_canvas', 'log'), a: voAt('K_01', 'Lego') + 0.3, b: voAt('K_01', 'No code') + 0.2, pad: 10},
    // K_02: the question
    {r: rr('k_q1_typed', 'input'), a: voAt('K_02', "what's running low"), b: runAt, pad: 14},
    // K_03: the answer (highlight the table, no zoom)
    {r: table, a: flowB + 0.35, b: voAt('K_03', 'Safety gloves'), pad: 8},
    {r: gloves, a: voAt('K_03', 'Safety gloves'), b: voAt('K_03', 'pallet jack'), pad: 2},
    {r: wheels, a: voAt('K_03', 'pallet jack'), b: voAt('K_03', 'It even'), pad: 2},
    {r: {x: 828, y: 626, w: 136, h: 217}, a: voAt('K_03', 'It even'), b: voEnd('K_03') + 0.3, pad: 6},
    // K_04: draft the PO -> waits for Sarah
    {r: rr('k_q2_typed', 'input'), a: q2At + 0.1, b: voAt('K_04', "doesn't go"), pad: 14},
    {r: rr('k_q2_waiting', 'gmail'), a: voAt('K_04', "doesn't go") + 0.3, b: mailAt, pad: 10, color: C.amber},
    {r: rr('k_q2_waiting', 'last'), a: voAt('K_04', "doesn't go") + 0.3, b: mailAt, pad: 6},
    {r: rr('g_email', 'subject'), a: mailAt + 0.2, b: voAt('K_04', 'for approval'), pad: 6},
    {r: {x: 925, y: 236, w: 450, h: 380}, a: voAt('K_04', 'for approval'), b: voAt('K_04', 'nothing happens'), pad: 6},
    {r: rr('g_email', 'approve'), a: voAt('K_04', 'nothing happens'), b: approveAt + 0.5, pad: 8, color: C.green},
    // K_05: RFQ in Odoo, row in the sheet, the green run
    {r: rr('o_rfq', 'vendor'), a: rfqAt + 0.2, b: logAt - 0.2, pad: 6},
    {r: rr('o_rfq', 'line'), a: rfqAt + 0.5, b: logAt - 0.2, pad: 4},
    {r: rr('o_rfq', 'total'), a: rfqAt + 0.8, b: logAt - 0.2, pad: 6, color: C.green},
    {r: {x: 69, y: 473, w: 1368, h: 26}, a: logAt + 0.2, b: doneAt - 0.1, pad: 3, color: C.green},
  ];
  const cursor: CK[] = [
    {t: mailAt + 0.3, x: 820, y: 860},
    {t: approveAt, x: 1243, y: 569, click: true},
  ];
  const cards: CardS[] = [
    {a: voAt('K_01', 'No code'), b: voAt('K_01', 'And this is'), title: 'No code anywhere', icon: <ShieldCheck size={30} color={C.green} />, accent: C.green, top: 770, left: 378, width: 480,
      body: 'Each box is one step, like a Lego block.'},
    {a: voAt('K_01', 'And this is') + 0.1, b: voEnd('K_01') + 0.4, title: 'The exact agent you build', icon: <GraduationCap size={30} color={C.blue} />, accent: C.blue, top: 770, left: 378, width: 480,
      body: 'Step by step, in The ERP Agent Blueprint.'},
    {a: voAt('K_04', 'nothing happens'), b: approveAt + 0.4, title: 'Sarah approves', icon: <MousePointerClick size={30} color={C.green} />, accent: C.green, top: 700, left: 1200, width: 560,
      body: 'Nothing is sent to the supplier until she clicks Approve.'},
    {a: voAt('K_05', 'Under a minute'), b: winEnd, title: 'Under a minute', icon: <Clock size={30} color={C.blue} />, accent: C.blue, top: 160, right: 150, width: 500,
      body: 'Ask → approve → draft RFQ in Odoo → logged. It used to take half a morning.'},
  ];
  return (
    <>
      <Stinger a={s.t0 + 0.05} b={voAt('K_01') - 0.35} kick="LIVE DEMO" title="Meet Stocky" icon={<Bot size={70} />} />
      <Window a={a} b={winEnd} hide={[flowA, flowB]}>
        <Flow tabs={tabs} spans={spans} boxes={boxes} cursor={cursor} cards={cards} />
      </Window>
      <RunFlow a={flowA + 0.1} b={flowB} />
      <WhatYouBuild a={voAt('K_06') - 0.3} b={voAt('K_07') - 0.35} />
      <WatchToBuild a={voAt('K_07') - 0.2} b={s.t1} />
    </>
  );
};

/** K_06 as its own scene (review: the old card sat on top of the execution view). */
const WhatYouBuild: React.FC<{a: number; b: number}> = ({a, b}) => {
  const t = useT();
  const tilt = interpolate(t, [a, b], [-3, 1], clamp);
  return (
    <Slide a={a} b={b}>
      <div style={{position: 'absolute', left: 100, top: 230, width: 930, borderRadius: 24, overflow: 'hidden', boxShadow: '0 40px 90px rgba(0,0,0,0.5), 0 0 0 4px rgba(255,255,255,0.15)',
        transform: `scale(${1 + 0.02 * (tilt + 3) / 4})`, transformOrigin: '50% 50%'}}>
        <Img src={staticFile('cap/k_done_crop.png')} style={{width: '100%', display: 'block'}} />
      </div>
      <Rise a={a + 0.4} style={{position: 'absolute', left: 130, top: 700, display: 'flex', alignItems: 'center', gap: 12, fontSize: 28, fontWeight: 800, color: '#86EFAC'}}>
        <CheckCircle2 size={30} /> Stocky: one full run, every step green
      </Rise>
      <div style={{position: 'absolute', left: 1080, top: 200, width: 740}}>
        <Kick color={BLUE_LIGHT}>What you just watched</Kick>
        <div style={{fontSize: 72, fontWeight: 900, letterSpacing: -2, lineHeight: 1.05}}>is what you&apos;ll build</div>
        <Rise a={voAt('K_06', 'blank screen')} dx={30} style={{marginTop: 40, display: 'flex', alignItems: 'center', gap: 18, fontSize: 34, fontWeight: 800}}>
          <IconBox color={C.blue} size={64}><Footprints size={36} /></IconBox> From a blank screen to this workflow
        </Rise>
        <Rise a={voAt('K_06', 'without writing code')} dx={30} style={{marginTop: 18, display: 'flex', alignItems: 'center', gap: 18, fontSize: 34, fontWeight: 800}}>
          <IconBox color={C.green} size={64}><ShieldCheck size={36} /></IconBox> Step by step, no code
        </Rise>
        <Rise a={voAt('K_06', 'Because watching')} dx={30} style={{marginTop: 34, padding: '22px 26px', borderRadius: 24, background: 'rgba(255,255,255,0.08)', border: '2px solid rgba(255,255,255,0.14)'}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 14, fontSize: 30, fontWeight: 700, color: WHITE_SOFT}}><Eye size={32} /> Watching an agent work</div>
          <Rise a={voAt('K_06', 'Knowing how')} style={{display: 'flex', alignItems: 'center', gap: 14, fontSize: 34, fontWeight: 900, color: '#FCD34D', marginTop: 12}}>
            <Hammer size={34} /> Building one yourself: a different skill
          </Rise>
        </Rise>
      </div>
    </Slide>
  );
};

/** K_07: transition into the path (replaces the old upgrade card). */
const WatchToBuild: React.FC<{a: number; b: number}> = ({a, b}) => {
  const t = useT();
  const arrow = interpolate(t, [a + 0.5, a + 1.2], [0, 1], {...clamp, easing: ease});
  return (
    <Slide a={a} b={b}>
      <AbsoluteFill style={{display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 40}}>
          <Rise a={a + 0.1} style={{display: 'flex', alignItems: 'center', gap: 20, padding: '30px 44px', borderRadius: 30, background: 'rgba(255,255,255,0.08)', border: '2px solid rgba(255,255,255,0.16)'}}>
            <Eye size={58} color={WHITE_SOFT} /><div style={{fontSize: 64, fontWeight: 900, color: WHITE_SOFT}}>Watching</div>
          </Rise>
          <div style={{width: 190, height: 12, borderRadius: 6, background: 'rgba(255,255,255,0.14)', position: 'relative'}}>
            <div style={{width: `${arrow * 100}%`, height: '100%', borderRadius: 6, background: BLUE_LIGHT}} />
            <ArrowRight size={64} color={BLUE_LIGHT} style={{position: 'absolute', right: -40, top: -26, opacity: arrow}} />
          </div>
          <Rise a={a + 1.1} style={{display: 'flex', alignItems: 'center', gap: 20, padding: '30px 44px', borderRadius: 30, background: 'linear-gradient(135deg, #2563EB 0%, #1E40AF 100%)', boxShadow: '0 30px 70px rgba(37,99,235,0.45)'}}>
            <Hammer size={58} /><div style={{fontSize: 64, fontWeight: 900}}>Building</div>
          </Rise>
        </div>
        <Rise a={voAt('K_07', 'the exact path')} style={{marginTop: 56, fontSize: 36, fontWeight: 700, color: WHITE_SOFT}}>
          The exact path: from your first setup to a complete supply chain agent
        </Rise>
      </AbsoluteFill>
    </Slide>
  );
};

// ================================================================================ YOUR PATH + WHAT YOU GET (drawn slides on navy)
const MILES: {key: string; cue: string; title: string; sub: string; icon: React.ReactNode; color: string}[] = [
  {key: 'P_02', cue: 'first three videos', title: 'Videos 1–3', sub: 'Your own ERP + a live API', icon: <Server size={46} />, color: C.odoo},
  {key: 'P_03', cue: 'By video 5', title: 'Video 5', sub: 'Your first workflow', icon: <PlayCircle size={46} />, color: C.amber},
  {key: 'P_04', cue: 'By video 7', title: 'Video 7', sub: 'Stocky reads stock & drafts POs', icon: <Bot size={46} />, color: C.blue},
  {key: 'P_05', cue: 'by video 10', title: 'Video 10', sub: 'Risk scores, reports, live', icon: <Rocket size={46} />, color: C.green},
];
const TRACK = {x: 290, y: 650, w: 1340};
const Journey: React.FC<{a: number; b: number}> = ({a, b}) => {
  const t = useT();
  const hits = MILES.map((m) => voAt(m.key, m.cue) - 0.1);
  // progress head glides from milestone to milestone (0 .. 3), starting just before the first
  let head = interpolate(t, [hits[0] - 0.8, hits[0]], [-0.25, 0], {...clamp, easing: ease});
  for (let i = 1; i < hits.length; i++) if (t > hits[i] - 0.7) head = interpolate(t, [hits[i] - 0.7, hits[i]], [i - 1, i], {...clamp, easing: ease});
  const show = t >= hits[0] - 0.9;
  const hx = TRACK.x + Math.max(0, head) * (TRACK.w / 3);
  return (
    <Slide a={a} b={b}>
      <div style={{position: 'absolute', left: 120, top: 80}}>
        <Kick color={BLUE_LIGHT}>Your path from zero to Stocky</Kick>
        <div style={{display: 'flex', gap: 34, alignItems: 'stretch'}}>
          <Rise a={voAt('P_01', 'Right now')} style={{width: 640, padding: '26px 30px', borderRadius: 26, background: C.white, color: C.navy, boxShadow: '0 20px 50px rgba(0,0,0,0.35)'}}>
            <div style={{fontSize: 22, fontWeight: 800, letterSpacing: 3, color: C.red}}>RIGHT NOW</div>
            <div style={{fontSize: 34, fontWeight: 800, marginTop: 10, lineHeight: 1.2}}>You move information between your ERP, Excel and email</div>
          </Rise>
          <Rise a={voAt('P_01', 'By the end')} style={{width: 860, padding: '26px 30px', borderRadius: 26, background: 'linear-gradient(135deg, #2563EB 0%, #1E40AF 100%)', boxShadow: '0 20px 50px rgba(37,99,235,0.35)'}}>
            <div style={{fontSize: 22, fontWeight: 800, letterSpacing: 3, color: '#86EFAC'}}>AFTER THE ERP AGENT BLUEPRINT COURSE</div>
            <div style={{fontSize: 34, fontWeight: 800, marginTop: 10, lineHeight: 1.2}}>Your agent reads stock, flags what needs attention, prepares POs and waits for your approval</div>
          </Rise>
        </div>
      </div>
      {show && (
        <>
          <div style={{position: 'absolute', left: TRACK.x, top: TRACK.y - 6, width: TRACK.w, height: 12, borderRadius: 6, background: 'rgba(255,255,255,0.12)'}} />
          <div style={{position: 'absolute', left: TRACK.x, top: TRACK.y - 6, width: Math.max(0, hx - TRACK.x), height: 12, borderRadius: 6,
            background: 'linear-gradient(90deg, #A855F7, #2563EB, #22C55E)', boxShadow: '0 0 24px rgba(96,165,250,0.7)'}} />
          {head > -0.2 && head < 3 && <div style={{position: 'absolute', left: hx - 16, top: TRACK.y - 16, width: 32, height: 32, borderRadius: 16, background: C.white, boxShadow: '0 0 0 8px rgba(96,165,250,0.35), 0 0 30px #60A5FA'}} />}
        </>
      )}
      {MILES.map((m, i) => {
        const x = TRACK.x + i * (TRACK.w / 3);
        const on = t >= hits[i];
        const pp = popAt(t, hits[i], 10);
        const appear = popAt(t, hits[0] - 0.9 + i * 0.12, 16);
        return (
          <div key={m.key} style={{position: 'absolute', left: x - 175, top: TRACK.y - 64, width: 350, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: show ? appear : 0}}>
            <div style={{position: 'relative', transform: `scale(${on ? 1 + 0.12 * Math.max(0, 1.6 - pp) * pp : 0.86})`}}>
              <IconBox color={on ? m.color : '#334155'} size={128} style={{boxShadow: on ? `0 0 0 8px ${m.color}44, 0 0 40px ${m.color}88` : 'inset 0 0 0 3px rgba(255,255,255,0.12)', color: on ? C.white : '#64748B'}}>{m.icon}</IconBox>
              {on && <div style={{position: 'absolute', right: -10, top: -10, width: 44, height: 44, borderRadius: 22, background: C.green, border: '4px solid #0B1220', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pp})`}}>
                <CheckCircle2 size={28} color={C.white} /></div>}
            </div>
            <div style={{marginTop: 24, width: 330, padding: '18px 16px', borderRadius: 22, textAlign: 'center', background: on ? C.white : 'rgba(255,255,255,0.06)',
              border: on ? 'none' : '2px solid rgba(255,255,255,0.1)', boxShadow: on ? '0 20px 40px rgba(0,0,0,0.35)' : undefined, transform: `translateY(${on ? (1 - pp) * 20 : 0}px)`}}>
              <div style={{fontSize: 36, fontWeight: 900, color: on ? C.navy : '#64748B'}}>{m.title}</div>
              <div style={{fontSize: 25, fontWeight: 700, color: on ? C.slate : '#475569', marginTop: 6, lineHeight: 1.25}}>{m.sub}</div>
            </div>
          </div>
        );
      })}
    </Slide>
  );
};
const PERKS: {cue: [string, string]; label: string; icon: React.ReactNode; color: string}[] = [
  {cue: ['P_07', 'weekly live sessions'], label: 'Weekly live sessions', icon: <Radio size={44} />, color: C.red},
  {cue: ['P_07', 'stuck'], label: 'Support', icon: <LifeBuoy size={44} />, color: C.amber},
  {cue: ['P_07', 'workflow templates'], label: 'Workflow templates', icon: <LayoutTemplate size={44} />, color: C.green},
  {cue: ['P_07', 'every new course'], label: 'Every new course', icon: <GraduationCap size={44} />, color: C.blue},
];
const PaidTier: React.FC<{a: number; b: number}> = ({a, b}) => {
  const t = useT();
  return (
    <Slide a={a} b={b}>
      <div style={{position: 'absolute', left: 120, top: 80}}><Kick color={BLUE_LIGHT}>Build it step by step</Kick></div>
      <div style={{position: 'absolute', left: 120, top: 150, display: 'flex', gap: 50, alignItems: 'center'}}>
        <div style={{width: 700, height: 700 * (1272 / 2461), borderRadius: 24, overflow: 'hidden', boxShadow: '0 30px 70px rgba(0,0,0,0.45)'}}>
          <Img src={staticFile('about_assets/blueprint_banner.jpg')} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
        </div>
        <div style={{width: 900}}>
          <div style={{fontSize: 54, fontWeight: 900, letterSpacing: -1.5, lineHeight: 1.05}}>The ERP Agent Blueprint course</div>
          <Rise a={voAt('P_06', 'shown on screen')} style={{marginTop: 26, display: 'flex', alignItems: 'center', gap: 14, fontSize: 32, fontWeight: 700, color: WHITE_SOFT}}><BookOpen size={32} color={BLUE_LIGHT} /> Every step shown on screen</Rise>
          <Rise a={voAt('P_06', 'activity files')} style={{marginTop: 14, display: 'flex', alignItems: 'center', gap: 14, fontSize: 32, fontWeight: 700, color: WHITE_SOFT}}><FileSpreadsheet size={32} color="#86EFAC" /> Activity files to practise on</Rise>
          <Rise a={voAt('P_06', 'Just follow')} style={{marginTop: 14, display: 'flex', alignItems: 'center', gap: 14, fontSize: 32, fontWeight: 800, color: '#86EFAC'}}><CheckCircle2 size={32} /> Follow the process, one step at a time</Rise>
        </div>
      </div>
      <div style={{position: 'absolute', left: 120, top: 610, display: 'flex', gap: 28}}>
        {PERKS.map((k) => {
          const pp = popAt(t, voAt(k.cue[0], k.cue[1]) - 0.05, 13);
          return (
            <div key={k.label} style={{width: 400, height: 170, borderRadius: 26, background: C.white, color: C.navy, boxShadow: '0 20px 50px rgba(0,0,0,0.35)', opacity: pp,
              transform: `scale(${0.8 + 0.2 * pp})`, display: 'flex', alignItems: 'center', gap: 22, padding: '0 28px'}}>
              <IconBox color={k.color} size={86}>{k.icon}</IconBox>
              <div style={{fontSize: 32, fontWeight: 800}}>{k.label}</div>
            </div>
          );
        })}
      </div>
      <Rise a={voAt('P_07', 'is the first')} style={{position: 'absolute', left: 120, top: 830, fontSize: 40, fontWeight: 900, color: BLUE_LIGHT}}>The first course. Not the last.</Rise>
    </Slide>
  );
};
export const Path: React.FC = () => {
  const s = seg('path');
  return (
    <>
      <Journey a={voAt('P_01') - 0.3} b={voAt('P_06') - 0.4} />
      <PaidTier a={voAt('P_06') - 0.3} b={s.t1 - 0.2} />
    </>
  );
};
