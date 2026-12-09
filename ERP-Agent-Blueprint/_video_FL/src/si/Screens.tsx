/**
 * Short intro: the demo screen (copied from the free lesson's Screens.tsx). Free lesson: screen sections (real captures, 28 Nov 2026) inside a browser window on the dark navy studio backdrop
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
const RunFlow: React.FC<{a: number; b: number; stock: number; rules: number; sup: number; reply: number}> = ({a, b, stock, rules, sup, reply}) => {
  const t = useT();
  const chatOn = a + 0.15, agentOn = a + 0.55;
  const stockOn = Math.max(agentOn + 0.25, stock), rulesOn = rules, supOn = sup, replyOn = reply;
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

// ================================================================================ SHORT INTRO DEMO (S_01 .. S_04)
export const ShortDemo: React.FC = () => {
  const s = seg('demo');
  const a = s.t0 + 0.25;
  const runAt = voEnd('S_01') + 0.1;
  const rd = voAt('S_02', 'reads'), fd = voAt('S_02', 'finds');
  // review: slower demo. Thinking ~1 s, then the flow (agent lights first, tools as they are named), answer node holds
  const flowA = runAt + 1.2, flowB = fd + 0.7;
  const nothingAt = voAt('S_03', 'but nothing');
  const approveAt = voAt('S_03', 'clicks Approve') + 0.35;
  const rfqAt = voAt('S_04', 'Order drafted'), logAt = voAt('S_04', 'decision logged');
  const winEnd = s.t1 - 0.2;
  const spans: Span[] = [
    {t: a, shot: 'k_q1_typed', tab: 'flN8n', url: U(TABS.flN8n.url)},
    {t: runAt, shot: 'k_q1_running', tab: 'flN8n', url: U(TABS.flN8n.url), page: <Thinking a={runAt + 0.1} />},
    {t: flowB - 0.05, shot: 'k_q1_reply', tab: 'flN8n', url: U(TABS.flN8n.url)},
    {t: voAt('S_03') - 0.25, shot: 'k_q2_typed', tab: 'flN8n', url: U(TABS.flN8n.url)},
    {t: nothingAt - 0.1, shot: 'g_email', tab: 'flGmail', url: U(TABS.flGmail.url)},
    {t: approveAt + 0.55, shot: 'g_approved', tab: 'flGmail', url: U('brightleaf.app.n8n.cloud/webhook-waiting/…/approved')},
    {t: Math.min(rfqAt - 0.1, approveAt + 1.7), shot: 'o_rfq', tab: 'flRfq', url: U(TABS.flRfq.url)},
    {t: logAt - 0.1, shot: 'k_sheet_after', tab: 'flLog', url: U(TABS.flLog.url)},
  ];
  const tabs = ['flN8n', 'flGmail', 'flRfq', 'flLog'];
  const table = {x: 82, y: 624, w: 882, h: 221};
  const boxes: BoxS[] = [
    {r: rr('k_q1_typed', 'input'), a: voAt('S_01', 'what'), b: runAt, pad: 14},
    {r: table, a: flowB + 0.3, b: voAt('S_03') - 0.3, pad: 8},
    {r: rr('k_q2_typed', 'input'), a: voAt('S_03') - 0.1, b: nothingAt - 0.15, pad: 14},
    {r: {x: 925, y: 236, w: 450, h: 380}, a: nothingAt + 0.1, b: voAt('S_03', 'clicks Approve') - 0.1, pad: 6},
    {r: rr('g_email', 'approve'), a: voAt('S_03', 'clicks Approve') - 0.1, b: approveAt + 0.5, pad: 8, color: C.green},
    {r: rr('o_rfq', 'vendor'), a: rfqAt + 0.15, b: logAt - 0.2, pad: 6},
    {r: rr('o_rfq', 'line'), a: rfqAt + 0.35, b: logAt - 0.2, pad: 4},
    {r: {x: 69, y: 473, w: 1368, h: 26}, a: logAt + 0.15, b: winEnd, pad: 3, color: C.green},
  ];
  const cursor: CK[] = [
    {t: nothingAt + 0.2, x: 820, y: 860},
    {t: approveAt, x: 1243, y: 569, click: true},
  ];
  const cards: CardS[] = [
    {a: flowB + 0.5, b: voAt('S_03') - 0.3, title: '4 products low', icon: <Sparkles size={30} color={C.amber} />, accent: C.amber, top: 740, left: 1395, width: 500,
      body: 'Found in seconds, each with a supplier and a suggested quantity.'},
    {a: nothingAt + 0.2, b: approveAt + 0.45, title: 'You stay in charge', icon: <ShieldCheck size={30} color={C.green} />, accent: C.green, top: 700, left: 1200, width: 560,
      body: 'Nothing is sent to the supplier until Sarah clicks Approve.'},
    {a: voAt('S_04', 'Under a minute'), b: winEnd, title: 'Under a minute', icon: <Clock size={30} color={C.blue} />, accent: C.blue, top: 640, left: 1100, width: 600,
      body: 'Instead of half a morning.'},
  ];
  return (
    <>
      <Window a={a} b={winEnd} hide={[flowA, flowB]}>
        <Flow tabs={tabs} spans={spans} boxes={boxes} cursor={cursor} cards={cards} />
      </Window>
      <RunFlow a={flowA - 0.3} b={flowB} stock={rd + 0.15} rules={voAt('S_02', 'ERP') + 0.1} sup={voAt('S_02', 'ERP') + 0.7} reply={fd - 0.2} />
    </>
  );
};
