/** LinkedIn promo image #4 (friends' posts): the "Claude Motion Creative Director" layout, re-worded for the ERP AI Agent course. */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {loadFont as serif} from '@remotion/google-fonts/PlayfairDisplay';
import {loadFont as inter} from '@remotion/google-fonts/Inter';
import {loadFont as cond} from '@remotion/google-fonts/BarlowCondensed';
import {Bot, Boxes, Database, Workflow, PackageSearch, ClipboardCheck, ShieldAlert, Rocket, MessageSquare, MoreHorizontal, MessageSquareText, MessageCircle, Brain, ListChecks, Truck, Check} from 'lucide-react';

const {fontFamily: SERIF} = serif('normal', {weights: ['800', '900'], subsets: ['latin']});
const {fontFamily: SANS} = inter('normal', {weights: ['400', '500', '600', '700', '800'], subsets: ['latin']});
const {fontFamily: COND} = cond('normal', {weights: ['600', '700', '800'], subsets: ['latin']});

export const POST4_W = 1122;
export const POST4_H = 1402;

const OR = '#D9541E';
const OR_SOFT = '#FBE2D5';
const OR2 = '#F07A44';
const INK = '#141414';

const CARDS: [React.FC<any>, string, string][] = [
  [Bot, 'Why an AI Agent', 'Spot the ERP work an agent can do.'],
  [Boxes, 'ERP Basics with Odoo', 'How a real ERP stores stock & orders.'],
  [Database, 'APIs & Databases', 'How agents read your business data.'],
  [Workflow, 'No-Code Toolkit', 'Connect n8n and AI with zero code.'],
  [PackageSearch, 'Live Stock Checks', 'Your first agent reads ERP stock.'],
  [ClipboardCheck, 'Purchase Orders', 'Agent drafts, you approve every one.'],
  [ShieldAlert, 'Supplier Risk', 'Flag risks with weather & currency.'],
  [Rocket, 'Going Live + Capstone', 'Launch safely, build your own agent.'],
];

const CARD_X = 617, CARD_W = 475, CARD_H = 98, CARD_TOP = 272, CARD_GAP = 117.6;
const HUB = {x: 150, y: 948, r: 150};

const Bar: React.FC<{l: number; w: number; c: string; k: number[]}> = ({l, w, c, k}) => (
  <div style={{position: 'absolute', left: l, width: w, top: 4, height: 18, borderRadius: 5, background: c}}>
    {k.map((p) => (
      <div key={p} style={{position: 'absolute', left: p, top: 3, width: 11, height: 11, background: c === '#C9DCC9' ? '#4E8A5C' : OR, transform: 'rotate(45deg)', borderRadius: 1}} />
    ))}
  </div>
);

const Node: React.FC<{x: number; y: number; w: number; h: number; round?: boolean; badge?: boolean; children: React.ReactNode}> = ({x, y, w, h, round, badge = true, children}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: round ? '50%' : 16, background: 'white', border: `3px solid ${OR2}`,
    boxShadow: `0 0 14px rgba(240,122,68,0.55)`, display: 'flex', alignItems: 'center', justifyContent: 'center', boxSizing: 'border-box'}}>
    {children}
    {badge && (
      <div style={{position: 'absolute', right: round ? -2 : -9, bottom: round ? -2 : -9, width: 22, height: 22, borderRadius: 11, background: OR, border: '2px solid #1C1512',
        display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
        <Check size={13} color="white" strokeWidth={3.2} />
      </div>
    )}
  </div>
);

export const Post4: React.FC = () => (
  <AbsoluteFill style={{background: '#FAF1EA', overflow: 'hidden'}}>
    {/* soft background shapes */}
    <div style={{position: 'absolute', right: -140, top: -160, width: 520, height: 420, borderRadius: '50%', background: '#F7DCCB', opacity: 0.6}} />
    <div style={{position: 'absolute', left: -200, top: 180, width: 420, height: 520, borderRadius: '50%', background: '#F6E2D5', opacity: 0.55}} />
    <div style={{position: 'absolute', left: -160, bottom: -120, width: 620, height: 420, borderRadius: '50%', background: '#F6DCCB', opacity: 0.6}} />
    <svg width={POST4_W} height={POST4_H} style={{position: 'absolute', inset: 0}}>
      <defs>
        <pattern id="dots" width={18} height={18} patternUnits="userSpaceOnUse"><circle cx={2} cy={2} r={1.2} fill="#E3C9B8" /></pattern>
      </defs>
      <rect x={300} y={740} width={300} height={420} fill="url(#dots)" opacity={0.7} />
    </svg>

    {/* title */}
    <div style={{position: 'absolute', left: 0, right: 0, top: 30, textAlign: 'center', fontFamily: SERIF, fontWeight: 900, fontSize: 104, lineHeight: 1.0,
      letterSpacing: -2.5, color: INK, whiteSpace: 'nowrap'}}>
      <div>The <span style={{color: OR}}>ERP AI Agent</span></div>
      <div>Supply Chain Course</div>
    </div>

    {/* little accent marks */}
    <svg width={60} height={50} style={{position: 'absolute', left: 22, top: 232}}>
      <line x1={8} y1={30} x2={30} y2={40} stroke={OR} strokeWidth={3.5} strokeLinecap="round" />
      <line x1={22} y1={8} x2={34} y2={28} stroke={OR} strokeWidth={3.5} strokeLinecap="round" />
      <line x1={44} y1={6} x2={44} y2={26} stroke={OR} strokeWidth={3.5} strokeLinecap="round" />
    </svg>

    {/* connector lines */}
    <svg width={POST4_W} height={POST4_H} style={{position: 'absolute', inset: 0}}>
      {CARDS.map((_, i) => {
        const ty = CARD_TOP + i * CARD_GAP + CARD_H / 2;
        const sx = HUB.x + HUB.r * 0.92, sy = HUB.y + (i - 3.5) * 22;
        const tx = CARD_X - 12;
        return (
          <g key={i}>
            <path d={`M ${sx} ${sy} C ${sx + 290} ${sy}, ${tx - 110} ${ty}, ${tx} ${ty}`} fill="none" stroke="#6B6460" strokeWidth={1.6} opacity={0.75} />
            <circle cx={tx} cy={ty} r={7} fill={OR} />
          </g>
        );
      })}
    </svg>

    {/* agent hub */}
    <div style={{position: 'absolute', left: HUB.x - HUB.r - 30, top: HUB.y - HUB.r - 30, width: (HUB.r + 30) * 2, height: (HUB.r + 30) * 2, borderRadius: '50%', background: OR, opacity: 0.14}} />
    <div style={{position: 'absolute', left: HUB.x - HUB.r, top: HUB.y - HUB.r, width: HUB.r * 2, height: HUB.r * 2, borderRadius: '50%',
      background: 'radial-gradient(circle at 35% 30%, #EE7A45, #D04A16)', boxShadow: '0 18px 40px rgba(208,74,22,0.35)', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
      <Bot size={150} color="white" strokeWidth={1.7} style={{marginLeft: 40}} />
    </div>

    {/* preview window */}
    <div style={{position: 'absolute', left: 22, top: 268, width: 528, height: 428, borderRadius: 16, background: '#FBFAF8', boxShadow: '0 16px 40px rgba(80,40,20,0.18), 0 0 0 1px rgba(0,0,0,0.06)'}}>
      <div style={{position: 'absolute', left: 18, top: 16, display: 'flex', gap: 8}}>
        {['#EC6A5E', '#F4BF4F', '#61C554'].map((c) => <div key={c} style={{width: 12, height: 12, borderRadius: 6, background: c}} />)}
      </div>
      <div style={{position: 'absolute', left: 104, top: 12, fontFamily: SANS, fontWeight: 500, fontSize: 16, color: '#222'}}>Agent Preview</div>
      <MoreHorizontal size={22} color="#444" style={{position: 'absolute', right: 18, top: 10}} />
      {/* agent flow screen */}
      <div style={{position: 'absolute', left: 16, top: 46, width: 496, height: 368, borderRadius: 12, overflow: 'hidden',
        background: 'radial-gradient(ellipse at 20% 0%, #3A2418 0%, #1C1512 55%, #17120F 100%)'}}>
        <svg width={496} height={368} style={{position: 'absolute', inset: 0}}>
          <defs>
            <pattern id="fdots" width={16} height={16} patternUnits="userSpaceOnUse"><circle cx={2} cy={2} r={0.9} fill="#5A443A" /></pattern>
            <filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3" /></filter>
          </defs>
          <rect width={496} height={368} fill="url(#fdots)" />
          {/* solid links */}
          <line x1={74} y1={74} x2={118} y2={74} stroke={OR2} strokeWidth={3} />
          <line x1={316} y1={74} x2={354} y2={74} stroke={OR2} strokeWidth={3} />
          {/* dashed links to the tools */}
          {[64, 186, 308, 430].map((cx) => (
            <path key={cx} d={`M 217 116 C 217 160, ${cx} 150, ${cx} 196`} fill="none" stroke={OR2} strokeWidth={2.4} strokeDasharray="6 5" />
          ))}
        </svg>
        {/* question */}
        <Node x={8} y={40} w={66} h={68}><MessageSquareText size={34} color={INK} strokeWidth={2} /></Node>
        <div style={{position: 'absolute', left: 0, top: 116, width: 84, textAlign: 'center', fontFamily: SANS, fontWeight: 600, fontSize: 12.5, color: '#E9DED6'}}>Your question</div>
        {/* agent */}
        <Node x={118} y={34} w={198} h={80}>
          <div style={{display: 'flex', alignItems: 'center', gap: 12, width: '100%', paddingLeft: 12}}>
            <div style={{width: 54, height: 54, borderRadius: 12, background: OR, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
              <Bot size={32} color="white" strokeWidth={2} />
            </div>
            <div>
              <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 25, color: INK, lineHeight: 1}}>Stocky</div>
              <div style={{fontFamily: SANS, fontWeight: 600, fontSize: 14, color: '#7A6F68', marginTop: 4}}>AI Agent</div>
            </div>
          </div>
        </Node>
        {/* answer */}
        <Node x={354} y={40} w={132} h={68} badge={false}>
          <div style={{display: 'flex', alignItems: 'center', gap: 8}}>
            <MessageCircle size={28} color={OR} strokeWidth={2.2} />
            <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 15, color: INK, lineHeight: 1.1}}>Answer<br />in chat</div>
          </div>
        </Node>
        <div style={{position: 'absolute', left: 344, top: 116, width: 152, textAlign: 'center', fontFamily: SANS, fontWeight: 700, fontSize: 12.5, color: OR2}}>4 products are low</div>
        {/* tools */}
        {([
          [64, <Brain size={34} color={OR} strokeWidth={1.9} />, 'AI brain', 'the thinking'],
          [186, <div style={{fontFamily: SANS, fontWeight: 600, fontSize: 21, color: '#714B67', letterSpacing: -0.5}}>odoo</div>, 'Live stock', 'Odoo'],
          [308, <ListChecks size={34} color="#714B67" strokeWidth={2} />, 'Reorder points', 'Odoo'],
          [430, <Truck size={34} color="#714B67" strokeWidth={2} />, 'Suppliers', 'Odoo'],
        ] as [number, React.ReactNode, string, string][]).map(([cx, icon, t, sub]) => (
          <React.Fragment key={t}>
            <Node x={cx - 38} y={196} w={76} h={76} round>{icon}</Node>
            <div style={{position: 'absolute', left: cx - 60, top: 282, width: 120, textAlign: 'center'}}>
              <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 15, color: '#FFF6F0'}}>{t}</div>
              <div style={{fontFamily: SANS, fontWeight: 600, fontSize: 12.5, color: '#A8958A', marginTop: 2}}>{sub}</div>
            </div>
          </React.Fragment>
        ))}
      </div>
    </div>

    {/* cards */}
    {CARDS.map(([Icon, title, sub], i) => (
      <div key={title} style={{position: 'absolute', left: CARD_X, top: CARD_TOP + i * CARD_GAP, width: CARD_W, height: CARD_H, borderRadius: 14,
        background: '#FFFCFA', border: '1.5px solid #3A3532', boxShadow: '0 6px 14px rgba(80,40,20,0.10)', display: 'flex', alignItems: 'center'}}>
        <div style={{marginLeft: 18, width: 66, height: 66, borderRadius: 12, background: OR_SOFT, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0}}>
          <Icon size={36} color={OR} strokeWidth={2} />
        </div>
        <div style={{marginLeft: 20}}>
          <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 27, color: INK, letterSpacing: -0.6}}>{title}</div>
          <div style={{fontFamily: SANS, fontWeight: 400, fontSize: 19, color: '#2E2A28', whiteSpace: 'nowrap', marginTop: 4}}>{sub}</div>
        </div>
      </div>
    ))}

    {/* CTA */}
    <div style={{position: 'absolute', left: 30, top: 1216, width: 1062, height: 144, borderRadius: 20, background: 'linear-gradient(180deg, #DE5A22, #CF4C16)',
      boxShadow: '0 12px 28px rgba(207,76,22,0.30)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 34}}>
      <MessageSquare size={72} color="white" strokeWidth={2.3} style={{flexShrink: 0}} />
      <div style={{fontFamily: COND, fontWeight: 700, fontSize: 66, color: 'white', letterSpacing: 0.5, whiteSpace: 'nowrap'}}>COMMENT “COURSE” TO GET THE LINK</div>
    </div>
  </AbsoluteFill>
);
