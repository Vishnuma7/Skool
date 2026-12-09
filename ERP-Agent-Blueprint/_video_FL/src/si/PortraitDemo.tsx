/**
 * Short intro PORTRAIT demo (v2, from "portrait short intro changes"): rebuilt as phone-friendly animations instead of
 * cropped captures. Chat simulation -> top-to-bottom flowchart -> chat reply -> approval email on a phone ->
 * order drafted + decision logged on one screen -> "Under 1 min" clock. Content stays above y~1330 (captions below).
 */
import React from 'react';
import {AbsoluteFill, Easing, interpolate} from 'remotion';
import {ArrowLeft, Bot, CheckCircle2, ChevronDown, ListChecks, MessageSquareText, Reply, Send, ShieldCheck, Star, Truck} from 'lucide-react';
import {C} from '../theme';
import {Logo} from '../components/Logo';
import {seg, voAt, voEnd} from './timeline';
import {base, BLUE_LIGHT, clamp, IconBox, popAt, useT} from './ui';

const PW = 1080;
const G = '#22C55E';
const easeOut = Easing.out(Easing.cubic);
const typed = (t: number, s: string, a: number, b: number) => s.slice(0, Math.round(interpolate(t, [a, b], [0, s.length], clamp)));

/** Scene wrapper: fades/slides in at a, out at b. */
const Scene: React.FC<{a: number; b: number; fadeOut?: boolean; children: React.ReactNode}> = ({a, b, fadeOut, children}) => {
  const t = useT();
  // hard cut between demo screens (no cross-fade overlap); only the last screen fades out
  if (t < a || t >= (fadeOut ? b + 0.4 : b)) return null;
  const p = popAt(t, a, 16);
  const o = fadeOut ? interpolate(t, [b, b + 0.3], [1, 0], clamp) : 1;
  return <AbsoluteFill style={{opacity: Math.min(p, o), transform: `translateY(${(1 - p) * 40}px)`}}>{children}</AbsoluteFill>;
};
const Stamp: React.FC<{at: number; label: string; style?: React.CSSProperties}> = ({at, label, style}) => {
  const t = useT();
  if (t < at) return null;
  const p = popAt(t, at, 10);
  return (
    <div style={{...base, position: 'absolute', padding: '10px 20px', borderRadius: 14, border: `5px solid ${G}`, color: '#16A34A', background: 'rgba(240,253,244,0.96)',
      fontSize: 30, fontWeight: 900, letterSpacing: 2, display: 'flex', alignItems: 'center', gap: 10, transform: `rotate(-6deg) scale(${1.6 - 0.6 * p})`, opacity: p, ...style}}>
      <CheckCircle2 size={34} /> {label}
    </div>
  );
};

// ================================================================ 1. chat simulation
const Q1 = "What's running low and who should I order from?";
const Q2 = 'Draft the PO for the gloves.';
const ROWS = [
  {name: 'Corrugated Shipping Box', on: '1,180', rp: '1,500', sup: 'PackRight Industries'},
  {name: 'Industrial Safety Gloves', on: '420', rp: '600', sup: 'SafeHands Co.', gloves: true},
  {name: 'Pallet Jack Wheels (set)', on: '18', rp: '25', sup: 'Global Lift Parts'},
  {name: 'Hydraulic Oil 20L', on: '31', rp: '40', sup: 'Gulf Lubricants'},
];
type Msg = {at: number; until?: number; h: number; node: (t: number) => React.ReactNode};
const UserBubble: React.FC<{text: string}> = ({text}) => (
  <div style={{display: 'flex', justifyContent: 'flex-end'}}>
    <div style={{maxWidth: 700, padding: '20px 26px', borderRadius: '28px 28px 8px 28px', background: '#2563EB', color: C.white, fontSize: 32, fontWeight: 600, lineHeight: 1.3}}>{text}</div>
  </div>
);
const BotBubble: React.FC<{children: React.ReactNode; w?: number}> = ({children, w}) => (
  <div style={{display: 'flex', alignItems: 'flex-start', gap: 14}}>
    <IconBox color={C.blue} size={56}><Bot size={34} /></IconBox>
    <div style={{width: w, maxWidth: 760, padding: '18px 24px', borderRadius: '8px 28px 28px 28px', background: C.white, border: '1px solid #E2E8F0',
      boxShadow: '0 6px 18px rgba(15,23,42,0.06)', fontSize: 30, fontWeight: 600, color: C.navy, lineHeight: 1.3}}>{children}</div>
  </div>
);
const ChatWindow: React.FC<{msgs: Msg[]; input: string}> = ({msgs, input}) => {
  const t = useT();
  let y = 0;
  const shown = msgs.filter((m) => t >= m.at - 0.02 && !(m.until && t >= m.until));
  return (
    <div style={{...base, position: 'absolute', left: 60, top: 170, width: PW - 120, height: 1160, borderRadius: 44, overflow: 'hidden', background: '#F1F5F9',
      boxShadow: '0 40px 100px rgba(0,0,0,0.55), 0 0 0 3px rgba(255,255,255,0.16)'}}>
      <div style={{height: 110, background: C.white, borderBottom: '1px solid #E2E8F0', display: 'flex', alignItems: 'center', gap: 18, padding: '0 30px'}}>
        <IconBox color={C.blue} size={66}><Bot size={40} /></IconBox>
        <div style={{flex: 1}}>
          <div style={{fontSize: 34, fontWeight: 900, color: C.navy}}>Stocky</div>
          <div style={{display: 'flex', alignItems: 'center', gap: 8, fontSize: 22, fontWeight: 700, color: '#16A34A'}}><div style={{width: 12, height: 12, borderRadius: 6, background: G}} />inventory agent · online</div>
        </div>
        <Logo name="n8n_mark" w={44} />
      </div>
      <div style={{position: 'absolute', left: 28, right: 28, top: 140}}>
        {shown.map((m, i) => {
          const p = popAt(t, m.at, 14);
          const top = y;
          y += m.h * Math.min(1, p * 1.2);
          return <div key={i} style={{position: 'absolute', left: 0, right: 0, top, opacity: p, transform: `translateY(${(1 - p) * 24}px) scale(${0.96 + 0.04 * p})`, transformOrigin: 'left top'}}>{m.node(t)}</div>;
        })}
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 120, background: C.white, borderTop: '1px solid #E2E8F0', display: 'flex', alignItems: 'center', gap: 18, padding: '0 26px'}}>
        <div style={{flex: 1, height: 76, borderRadius: 38, background: '#F1F5F9', display: 'flex', alignItems: 'center', padding: '0 28px', fontSize: 28, fontWeight: 600,
          color: input ? C.navy : '#94A3B8', whiteSpace: 'nowrap', overflow: 'hidden'}}>
          {input || 'Message Stocky…'}{input && <span style={{width: 3, height: 34, background: C.navy, marginLeft: 3, opacity: Math.floor(t * 3) % 2 ? 0.2 : 1}} />}
        </div>
        <div style={{width: 76, height: 76, borderRadius: 38, background: input ? '#2563EB' : '#CBD5E1', display: 'flex', alignItems: 'center', justifyContent: 'center'}}><Send size={36} color={C.white} /></div>
      </div>
    </div>
  );
};
const Dots: React.FC<{t: number; a: number}> = ({t, a}) => (
  <div style={{display: 'flex', alignItems: 'center', gap: 14, fontSize: 28, fontWeight: 600, color: '#475569'}}>Stocky is thinking
    <div style={{display: 'flex', gap: 7}}>{[0, 1, 2].map((i) => <div key={i} style={{width: 11, height: 11, borderRadius: 6, background: '#64748B', opacity: 0.3 + 0.7 * Math.max(0, Math.sin((t - a) * 7 - i * 0.9))}} />)}</div>
  </div>
);
const ReplyTable: React.FC<{t: number; a: number; glovesAt: number}> = ({t, a, glovesAt}) => (
  <>
    <div style={{fontWeight: 800, marginBottom: 12}}><span style={{color: C.red}}>4 products</span> are below their reorder point:</div>
    {ROWS.map((r, i) => {
      const p = popAt(t, a + 0.25 + i * 0.14, 14);
      const hi = r.gloves && t >= glovesAt;
      const hp = r.gloves ? popAt(t, glovesAt, 12) : 0;
      return (
        <div key={r.name} style={{display: 'flex', alignItems: 'center', gap: 16, padding: '12px 14px', marginTop: 6, borderRadius: 16, opacity: p, transform: `translateX(${(1 - p) * -20}px)`,
          background: hi ? '#FEF3C7' : '#F8FAFC', boxShadow: hi ? `0 0 0 ${4 * hp}px #F59E0B` : 'none'}}>
          <div style={{flex: 1}}>
            <div style={{fontSize: 27, fontWeight: 800}}>{r.name}</div>
            <div style={{fontSize: 22, fontWeight: 600, color: C.slate}}>{r.sup}</div>
          </div>
          <div style={{textAlign: 'right'}}>
            <div style={{fontSize: 28, fontWeight: 900, color: C.red}}>{r.on}</div>
            <div style={{fontSize: 20, fontWeight: 700, color: '#94A3B8'}}>min {r.rp}</div>
          </div>
        </div>
      );
    })}
  </>
);

// ================================================================ 2. flowchart (top to bottom)
const Flowchart: React.FC<{a: number; b: number; steps: {on: number; icon: React.ReactNode; title: string; sub: string}[]}> = ({a, b, steps}) => {
  const t = useT();
  const W = 800, H = 132, STEP = 186, TOP = 190, X = (PW - W) / 2;
  return (
    <Scene a={a} b={b}>
      <div style={{...base, position: 'absolute', left: X, top: 108, fontSize: 24, fontWeight: 800, letterSpacing: 4, color: BLUE_LIGHT}}>WHAT STOCKY DOES</div>
      <svg width={PW} height={1400} style={{position: 'absolute', left: 0, top: 0}}>
        {steps.slice(1).map((s, i) => {
          const y1 = TOP + i * STEP + H, y2 = TOP + (i + 1) * STEP;
          const k = interpolate(t, [s.on - 0.35, s.on], [0, 1], {...clamp, easing: easeOut});
          return (
            <g key={i}>
              <line x1={PW / 2} y1={y1} x2={PW / 2} y2={y2} stroke="#334155" strokeWidth={6} />
              <line x1={PW / 2} y1={y1} x2={PW / 2} y2={y1 + (y2 - y1) * k} stroke={G} strokeWidth={6} />
              {k > 0 && k < 1 && <circle cx={PW / 2} cy={y1 + (y2 - y1) * k} r={11} fill={G} />}
              <path d={`M ${PW / 2 - 13} ${y2 - 16} L ${PW / 2} ${y2 - 2} L ${PW / 2 + 13} ${y2 - 16}`} fill="none" stroke={k >= 1 ? G : '#334155'} strokeWidth={6} strokeLinecap="round" />
            </g>
          );
        })}
      </svg>
      {steps.map((s, i) => {
        const on = t >= s.on;
        const p = popAt(t, s.on, 12);
        const last = i === steps.length - 1;
        return (
          <div key={s.title} style={{...base, position: 'absolute', left: X, top: TOP + i * STEP, width: W, height: H, boxSizing: 'border-box', borderRadius: 30, display: 'flex', alignItems: 'center',
            gap: 24, padding: '0 30px', background: on ? (last ? '#F0FDF4' : C.white) : 'rgba(255,255,255,0.1)', boxShadow: on ? `0 0 0 ${4}px ${G}, 0 0 ${26 * p}px ${G}88` : '0 0 0 2px #334155',
            transform: `scale(${on ? 1 + 0.04 * Math.sin(Math.PI * Math.min(1, p)) : 0.97})`}}>
            <div style={{width: 84, height: 84, borderRadius: 24, background: on ? '#EFF6FF' : 'rgba(255,255,255,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: on ? 1 : 0.45}}>{s.icon}</div>
            <div style={{flex: 1}}>
              <div style={{fontSize: 38, fontWeight: 900, color: on ? C.navy : '#94A3B8'}}>{s.title}</div>
              <div style={{fontSize: 25, fontWeight: 700, color: on ? (last ? '#16A34A' : C.slate) : '#64748B'}}>{s.sub}</div>
            </div>
            {on && <div style={{transform: `scale(${p})`}}><CheckCircle2 size={48} color={G} /></div>}
          </div>
        );
      })}
    </Scene>
  );
};

// ================================================================ 3. approval email on a phone
const Phone: React.FC<{a: number; nothingAt: number; approveAt: number}> = ({a, nothingAt, approveAt}) => {
  const t = useT();
  const approved = t >= approveAt;
  const tap = t >= approveAt - 0.05 && t < approveAt + 0.6 ? (t - approveAt + 0.05) / 0.65 : -1;
  const pill = popAt(t, nothingAt + 0.15, 14);
  return (
    <>
      <div style={{...base, position: 'absolute', left: 0, right: 0, top: 112, display: 'flex', justifyContent: 'center', opacity: pill, transform: `translateY(${(1 - pill) * -16}px)`}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 14, padding: '14px 28px', borderRadius: 40, background: '#F0FDF4', boxShadow: `0 0 0 4px ${G}`, fontSize: 30, fontWeight: 900, color: '#166534'}}>
          <ShieldCheck size={36} color="#16A34A" /> Nothing is sent until Sarah approves
        </div>
      </div>
      <div style={{...base, position: 'absolute', left: (PW - 640) / 2, top: 210, width: 640, height: 1130, borderRadius: 80, background: '#0B1220', padding: 18, boxSizing: 'border-box',
        boxShadow: '0 40px 100px rgba(0,0,0,0.6), 0 0 0 3px #334155'}}>
        <div style={{position: 'relative', width: '100%', height: '100%', borderRadius: 64, overflow: 'hidden', background: C.white}}>
          <div style={{height: 64, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 46px 0', fontSize: 24, fontWeight: 800, color: C.navy}}>
            <span>9:41</span><div style={{width: 150, height: 38, borderRadius: 20, background: '#0B1220'}} /><span>●●● 5G</span>
          </div>
          <div style={{display: 'flex', alignItems: 'center', gap: 20, padding: '14px 30px', color: '#475569'}}><ArrowLeft size={36} /><div style={{flex: 1}} /><Logo name="gmail" w={40} /></div>
          <div style={{padding: '6px 34px 0', fontSize: 36, fontWeight: 800, color: C.navy, lineHeight: 1.2}}>Stocky: approve PO for 780 safety gloves?</div>
          <div style={{display: 'flex', alignItems: 'center', gap: 16, padding: '22px 34px'}}>
            <IconBox color={C.blue} size={60}><Bot size={36} /></IconBox>
            <div style={{flex: 1}}><div style={{fontSize: 26, fontWeight: 800, color: C.navy}}>Stocky</div><div style={{display: 'flex', alignItems: 'center', fontSize: 21, color: C.slate}}>to Sarah <ChevronDown size={20} /></div></div>
            <Reply size={30} color="#64748B" />
          </div>
          <div style={{padding: '4px 34px', fontSize: 25, fontWeight: 500, color: '#334155', lineHeight: 1.45}}>
            <div>Hi Sarah,</div>
            <div style={{marginTop: 14}}>Stocky would like to create this draft purchase order (RFQ) in Odoo:</div>
            <div style={{marginTop: 18, padding: '18px 22px', borderRadius: 18, background: '#F8FAFC', border: '1px solid #E2E8F0'}}>
              <div style={{fontSize: 27, fontWeight: 800, color: C.navy}}>780 × Industrial Safety Gloves</div>
              <div style={{fontWeight: 600}}>SafeHands Co. · $2.40 each</div>
              <div style={{fontSize: 30, fontWeight: 900, color: C.navy, marginTop: 4}}>Total $1,872.00</div>
            </div>
            <div style={{marginTop: 18}}>Nothing is sent to the supplier. The RFQ is only created if you click Approve.</div>
          </div>
          <div style={{position: 'absolute', left: 34, right: 34, bottom: 70, display: 'flex', gap: 20}}>
            <div style={{flex: 1, height: 96, borderRadius: 20, border: '2px solid #CBD5E1', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 30, fontWeight: 800, color: '#334155', opacity: approved ? 0.35 : 1}}>Reject</div>
            <div style={{position: 'relative', flex: 1.3, height: 96, borderRadius: 20, background: approved ? '#16A34A' : '#F26B5B', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
              fontSize: 32, fontWeight: 900, color: C.white, transform: `scale(${tap >= 0 && tap < 0.3 ? 0.94 : 1})`}}>
              {approved ? <><CheckCircle2 size={34} /> Approved</> : 'Approve'}
              {tap >= 0 && <div style={{position: 'absolute', left: '50%', top: '50%', width: 220 * tap, height: 220 * tap, marginLeft: -110 * tap, marginTop: -110 * tap, borderRadius: '50%',
                background: 'rgba(255,255,255,0.45)', opacity: 1 - tap}} />}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

// ================================================================ 4. order drafted + decision logged + under 1 min
const LOG_OLD = [
  {d: '11-25', p: 'Nylon Cable Ties (pack of 500)', act: 'PO rejected', by: 'Sarah M.'},
  {d: '11-26', p: 'Packing Tape 48mm (roll)', act: 'PO drafted', by: 'Sarah M.'},
];
const OrderAndLog: React.FC<{a: number; b: number; rfqAt: number; logAt: number; minAt: number}> = ({a, b, rfqAt, logAt, minAt}) => {
  const t = useT();
  const total = Math.round(interpolate(t, [rfqAt - 0.1, rfqAt + 0.6], [0, 1872], {...clamp, easing: easeOut}));
  const field = (at: number, label: string, value: React.ReactNode) => {
    const p = popAt(t, at, 14);
    return (
      <div style={{display: 'flex', alignItems: 'baseline', padding: '10px 0', borderTop: '1px solid #EEF2F7', opacity: p, transform: `translateX(${(1 - p) * 20}px)`}}>
        <div style={{width: 170, fontSize: 24, fontWeight: 700, color: '#94A3B8'}}>{label}</div><div style={{flex: 1, fontSize: 29, fontWeight: 800, color: C.navy}}>{value}</div>
      </div>
    );
  };
  const arrowK = interpolate(t, [logAt - 0.45, logAt - 0.05], [0, 1], {...clamp, easing: easeOut});
  const rowP = popAt(t, logAt, 13);
  const cell = (s: string, a0: number) => typed(t, s, a0, a0 + 0.35);
  const clk = popAt(t, minAt, 14);
  const hand = interpolate(t, [minAt, minAt + 1.1], [0, 330], {...clamp, easing: easeOut});
  const cols = '120px 1fr 190px 130px';
  return (
    <Scene a={a} b={b} fadeOut>
      {/* Odoo RFQ */}
      <div style={{...base, position: 'absolute', left: 70, top: 120, width: PW - 140, padding: '24px 34px 18px', boxSizing: 'border-box', borderRadius: 30, background: C.white, boxShadow: '0 30px 80px rgba(0,0,0,0.5)'}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 14, fontSize: 24, fontWeight: 800, color: C.slate}}>
          <Logo name="odoo_mark" w={40} /> Purchase · Request for Quotation
          <div style={{flex: 1}} />
          <div style={{padding: '6px 16px', borderRadius: 20, background: '#EDE9FE', color: '#6D28D9', fontSize: 22, fontWeight: 900}}>RFQ</div>
        </div>
        <div style={{display: 'flex', alignItems: 'center', gap: 12, margin: '10px 0 6px', fontSize: 64, fontWeight: 900, color: C.navy, letterSpacing: -1}}><Star size={40} color="#CBD5E1" /> P00007</div>
        {field(a + 0.35, 'Vendor', 'SafeHands Co.')}
        {field(a + 0.5, 'Product', 'Industrial Safety Gloves (pair)')}
        {field(a + 0.65, 'Quantity', <>780 <span style={{color: C.slate, fontWeight: 700}}>× $2.40</span></>)}
        {field(rfqAt - 0.15, 'Total', <span style={{fontSize: 36, fontWeight: 900}}>${total.toLocaleString('en-US')}.00</span>)}
        <Stamp at={rfqAt + 0.35} label="ORDER DRAFTED" style={{right: 30, bottom: 30}} />
      </div>
      {/* connector */}
      <svg width={PW} height={1400} style={{position: 'absolute', left: 0, top: 0}}>
        <line x1={PW / 2} y1={612} x2={PW / 2} y2={612 + 66 * arrowK} stroke={G} strokeWidth={6} />
        {arrowK >= 1 && <path d={`M ${PW / 2 - 14} ${662} L ${PW / 2} ${678} L ${PW / 2 + 14} ${662}`} fill="none" stroke={G} strokeWidth={6} strokeLinecap="round" />}
      </svg>
      {/* Google Sheets decision log */}
      {t >= logAt - 0.45 && (() => {
        const p = popAt(t, logAt - 0.4, 14);
        return (
          <div style={{...base, position: 'absolute', left: 70, top: 690, width: PW - 140, borderRadius: 30, overflow: 'hidden', background: C.white, boxShadow: '0 30px 80px rgba(0,0,0,0.5)',
            opacity: p, transform: `translateY(${(1 - p) * 30}px)`}}>
            <div style={{display: 'flex', alignItems: 'center', gap: 14, padding: '20px 30px', fontSize: 28, fontWeight: 900, color: C.navy, borderBottom: '1px solid #E2E8F0'}}>
              <Logo name="sheets" w={38} /> Stocky Decision Log
            </div>
            <div style={{display: 'grid', gridTemplateColumns: cols, padding: '12px 30px', fontSize: 21, fontWeight: 800, color: '#94A3B8', letterSpacing: 1, background: '#F8FAFC'}}>
              <div>DATE</div><div>PRODUCT</div><div>ACTION</div><div>BY</div>
            </div>
            {LOG_OLD.map((r) => (
              <div key={r.p} style={{display: 'grid', gridTemplateColumns: cols, padding: '12px 30px', fontSize: 23, fontWeight: 600, color: '#94A3B8', borderTop: '1px solid #EEF2F7'}}>
                <div>{r.d}</div><div>{r.p}</div><div>{r.act}</div><div>{r.by}</div>
              </div>
            ))}
            <div style={{position: 'relative', display: 'grid', gridTemplateColumns: cols, padding: '16px 30px', fontSize: 24, fontWeight: 800, color: C.navy, borderTop: '1px solid #EEF2F7',
              background: rowP > 0 ? '#F0FDF4' : C.white, boxShadow: rowP > 0 ? `inset 0 0 0 ${4 * rowP}px ${G}` : 'none', opacity: t >= logAt ? 1 : 0}}>
              <div>{cell('11-28', logAt + 0.05)}</div><div>{cell('Industrial Safety Gloves', logAt + 0.15)}</div><div>{cell('PO drafted', logAt + 0.3)}</div><div>{cell('Sarah M.', logAt + 0.4)}</div>
            </div>
            <Stamp at={logAt + 0.65} label="DECISION LOGGED" style={{right: 26, top: 14, fontSize: 24, padding: '6px 14px'}} />
          </div>
        );
      })()}
      {/* Under 1 min */}
      {t >= minAt - 0.05 && (
        <div style={{...base, position: 'absolute', left: 0, right: 0, top: 1108, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 34, opacity: clk, transform: `scale(${0.9 + 0.1 * clk})`}}>
          <svg width={190} height={190} viewBox="0 0 190 190">
            <circle cx={95} cy={95} r={84} fill={C.white} stroke={BLUE_LIGHT} strokeWidth={10} />
            <path d={`M 95 95 L 95 17 A 78 78 0 ${hand > 180 ? 1 : 0} 1 ${95 + 78 * Math.sin(hand * Math.PI / 180)} ${95 - 78 * Math.cos(hand * Math.PI / 180)} Z`} fill="#DBEAFE" />
            {Array.from({length: 12}, (_, i) => <line key={i} x1={95} y1={22} x2={95} y2={i % 3 ? 30 : 36} stroke="#94A3B8" strokeWidth={i % 3 ? 3 : 5} transform={`rotate(${i * 30} 95 95)`} />)}
            <line x1={95} y1={95} x2={95} y2={28} stroke="#2563EB" strokeWidth={8} strokeLinecap="round" transform={`rotate(${hand} 95 95)`} />
            <circle cx={95} cy={95} r={10} fill="#2563EB" />
          </svg>
          <div>
            <div style={{fontSize: 92, fontWeight: 900, color: C.white, letterSpacing: -3, lineHeight: 1}}>Under 1 min</div>
            <div style={{fontSize: 34, fontWeight: 700, color: BLUE_LIGHT, marginTop: 10}}>instead of half a morning</div>
          </div>
        </div>
      )}
    </Scene>
  );
};

// ================================================================ the demo segment
export const PortraitDemoV2: React.FC = () => {
  const s = seg('demo');
  const a = s.t0 + 0.25;
  const runAt = voEnd('S_01') + 0.1;
  const rd = voAt('S_02', 'reads');
  const fd = voAt('S_02', 'finds');
  const flowA = runAt + 1.2, flowB = fd + 0.7;
  const s3 = voAt('S_03') - 0.25;
  const nothingAt = voAt('S_03', 'but nothing');
  const approveAt = voAt('S_03', 'clicks Approve') + 0.35;
  const rfqAt = voAt('S_04', 'Order drafted'), logAt = voAt('S_04', 'decision logged');
  const rfqStart = Math.min(rfqAt - 0.1, approveAt + 1.7);
  const end = s.t1 - 0.2;
  const q2Sent = s3 + 0.3;
  const t = useT();

  const msgs: Msg[] = [
    {at: runAt - 0.1, h: 150, node: () => <UserBubble text={Q1} />},
    {at: runAt + 0.25, until: flowB - 0.2, h: 100, node: (tt) => <BotBubble><Dots t={tt} a={runAt} /></BotBubble>},
    {at: flowB - 0.15, h: 560, node: (tt) => <BotBubble w={760}><ReplyTable t={tt} a={flowB - 0.15} glovesAt={q2Sent} /></BotBubble>},
    {at: q2Sent, h: 120, node: () => <UserBubble text={Q2} />},
    {at: voAt('S_03', 'purchase') + 0.1, h: 150, node: () => <BotBubble>Drafted. 780 pairs from SafeHands Co. I&apos;ve emailed Sarah to approve it.</BotBubble>},
  ];
  const input = t < runAt - 0.1 ? typed(t, Q1, a + 0.4, runAt - 0.35) : t < q2Sent && t > flowB ? typed(t, Q2, s3 - 0.55, q2Sent - 0.1) : '';

  return (
    <>
      <Scene a={a} b={flowA - 0.3}><ChatWindow msgs={msgs} input={input} /></Scene>
      <Flowchart a={flowA - 0.3} b={flowB} steps={[
        {on: flowA - 0.1, icon: <MessageSquareText size={48} color={C.navy} />, title: 'Sarah asks', sub: '“What’s running low?”'},
        {on: flowA + 0.35, icon: <Bot size={50} color={C.blue} />, title: 'Stocky thinks', sub: 'AI agent · Claude is the brain'},
        {on: rd + 0.15, icon: <Logo name="odoo_mark" w={56} />, title: 'Reads live stock', sub: 'Odoo ERP'},
        {on: voAt('S_02', 'ERP') + 0.1, icon: <ListChecks size={48} color={C.odoo} />, title: 'Checks reorder points', sub: 'Odoo ERP'},
        {on: voAt('S_02', 'ERP') + 0.7, icon: <Truck size={48} color={C.odoo} />, title: 'Finds the suppliers', sub: 'Odoo ERP'},
        {on: fd - 0.2, icon: <CheckCircle2 size={50} color="#16A34A" />, title: 'Answers in chat', sub: '4 products are low'},
      ]} />
      <Scene a={flowB} b={nothingAt - 0.1}><ChatWindow msgs={msgs} input={input} /></Scene>
      <Scene a={nothingAt - 0.1} b={rfqStart}><Phone a={nothingAt - 0.1} nothingAt={nothingAt} approveAt={approveAt} /></Scene>
      <OrderAndLog a={rfqStart} b={end} rfqAt={rfqAt} logAt={logAt} minAt={voAt('S_04', 'Under a minute')} />
    </>
  );
};
