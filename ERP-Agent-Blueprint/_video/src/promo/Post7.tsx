/** LinkedIn promo image #7: the "Complete B2B Marketing Library" 8-book layout, re-worded as the Agentic SCM library (7-day trial). CTA lives in the image. */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {loadFont as inter} from '@remotion/google-fonts/Inter';
import {Bot, Brain, MessageSquareText, ClipboardCheck, Network, Database, Workflow, Video} from 'lucide-react';

const {fontFamily: SANS} = inter('normal', {weights: ['400', '500', '700', '800', '900'], subsets: ['latin']});

export const POST7_W = 1122;
export const POST7_H = 1402;

type Book = {n: string; title: string[]; c: string; text?: string; Icon: React.FC<any>};
const BOOKS: Book[] = [
  {n: '01', title: ['Claude SCM', 'Department', '50 Agents'], c: '#1E7A44', Icon: Bot},
  {n: '02', title: ['Claude Skills', 'for Supply', 'Chain'], c: '#E8553D', Icon: Brain},
  {n: '03', title: ['Claude', 'Prompts for', 'Supply Chain'], c: '#1F5FC9', text: '#173E7A', Icon: MessageSquareText},
  {n: '04', title: ['Claude for', 'Procurement'], c: '#E0A21B', text: '#C2701C', Icon: ClipboardCheck},
  {n: '05', title: ['ERP AI Agent', 'Course'], c: '#12908E', Icon: Network},
  {n: '06', title: ['ERP, API &', 'Database', 'Guides'], c: '#3A47B8', Icon: Database},
  {n: '07', title: ['Premium', 'Workflow', 'Templates'], c: '#4E7A22', text: '#2F4F14', Icon: Workflow},
  {n: '08', title: ['Weekly Live', 'Sessions'], c: '#7A2A63', text: '#5E1F4C', Icon: Video},
];

const Dots: React.FC<{c: string; style: React.CSSProperties}> = ({c, style}) => (
  <svg width={56} height={40} style={{position: 'absolute', ...style}}>
    {Array.from({length: 4}, (_, r) => Array.from({length: 6}, (_, k) => (
      <circle key={`${r}-${k}`} cx={4 + k * 9.5} cy={4 + r * 10} r={1.6} fill={c} opacity={0.45} />
    )))}
  </svg>
);

const BookCard: React.FC<{b: Book; x: number; y: number}> = ({b, x, y}) => {
  const W = 236, H = 336, SP = 20, TH = 30;
  const tc = b.text ?? b.c;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: W, height: H, perspective: 1300, perspectiveOrigin: '50% 30%'}}>
      {/* shadow */}
      <div style={{position: 'absolute', left: 4, right: -10, bottom: -16, height: 30, borderRadius: '50%', background: 'rgba(0,0,0,0.20)', filter: 'blur(11px)'}} />
      <div style={{position: 'absolute', inset: 0, transformStyle: 'preserve-3d', transform: 'rotateY(16deg) rotateX(5deg)', transformOrigin: '50% 50% -15px'}}>
      {/* spine side (left face, goes back from the cover's left edge) */}
      <div style={{position: 'absolute', left: 0, top: 0, width: TH, height: H, transformOrigin: 'left center', transform: 'rotateY(90deg)',
        background: `linear-gradient(90deg, ${b.c}, ${b.c}CC)`, filter: 'brightness(0.78)'}} />
      {/* page tops (top face, goes back from the cover's top edge) */}
      <div style={{position: 'absolute', left: 0, top: 0, width: W, height: TH, transformOrigin: 'center top', transform: 'rotateX(-90deg)',
        backgroundImage: 'repeating-linear-gradient(0deg, #FAF9F6 0 2px, #DAD7D1 2px 3px)'}} />
      {/* cover */}
      <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, borderRadius: '2px 5px 5px 2px', overflow: 'hidden',
        background: 'linear-gradient(135deg, #FDFDFB, #F1F0EC)', boxShadow: 'inset -2px 0 0 rgba(0,0,0,0.05)'}}>
        {/* spine */}
        <div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: SP, background: `linear-gradient(90deg, ${b.c}, ${b.c}DD 70%, ${b.c}99)`}} />
        <div style={{position: 'absolute', left: SP, top: 0, bottom: 0, width: 4, background: 'rgba(0,0,0,0.10)'}} />
        {/* number */}
        <div style={{position: 'absolute', left: SP + 30, top: 30, fontFamily: SANS, fontWeight: 500, fontSize: 18, color: b.c, display: 'flex', alignItems: 'center', gap: 8}}>
          {b.n}<span style={{width: 18, height: 2, background: b.c, display: 'inline-block'}} />
        </div>
        <b.Icon size={20} color={b.c} strokeWidth={2} style={{position: 'absolute', right: 22, top: 30}} />
        {/* title */}
        <div style={{position: 'absolute', left: SP + 26, top: 70, right: 8, fontFamily: SANS, fontWeight: 800, fontSize: 26.5, lineHeight: 1.13, letterSpacing: -0.6, color: tc}}>
          {b.title.map((t) => <div key={t}>{t}</div>)}
        </div>
        {/* illustration */}
        <div style={{position: 'absolute', left: 70, top: 192, width: 120, height: 120, borderRadius: '50%', background: b.c, opacity: 0.12}} />
        <div style={{position: 'absolute', left: 120, top: 178, width: 76, height: 76, borderRadius: '50%', background: b.c, opacity: 0.08}} />
        <b.Icon size={104} color={b.c} strokeWidth={1.5} style={{position: 'absolute', left: 80, top: 200}} />
        <Dots c={b.c} style={{left: SP + 22, top: 196}} />
        <Dots c={b.c} style={{right: 14, top: 284}} />
      </div>
      </div>
    </div>
  );
};

export const Post7: React.FC = () => {
  const xs = [48, 311, 574, 837];
  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg, #F2F8F3 0%, #FAFCFA 45%, #F4F8F5 100%)', overflow: 'hidden'}}>
      <div style={{position: 'absolute', right: -160, top: -140, width: 620, height: 620, borderRadius: '50%', background: 'radial-gradient(circle, rgba(74,222,128,0.16), transparent 65%)'}} />

      {/* title */}
      <div style={{position: 'absolute', left: 50, top: 76, fontFamily: SANS, fontWeight: 900, fontSize: 106, lineHeight: 1.04, letterSpacing: -5.2, color: '#111', whiteSpace: 'nowrap'}}>
        <div>The Complete</div>
        <div style={{marginTop: 4}}>
          <span style={{color: '#0F6B35'}}>Agentic SCM </span>
          <span style={{background: 'linear-gradient(90deg, #22A447, #3CC35A)', WebkitBackgroundClip: 'text', color: 'transparent'}}>Library</span>
        </div>
      </div>
      {/* little orange accent */}
      <svg width={70} height={70} style={{position: 'absolute', left: 1005, top: 132}}>
        <line x1={14} y1={8} x2={22} y2={36} stroke="#F26B3A" strokeWidth={6} strokeLinecap="round" />
        <line x1={38} y1={40} x2={62} y2={22} stroke="#F26B3A" strokeWidth={6} strokeLinecap="round" />
      </svg>

      {/* books */}
      {BOOKS.map((b, i) => (
        <BookCard key={b.n} b={b} x={xs[i % 4]} y={i < 4 ? 345 : 720} />
      ))}

      {/* CTA */}
      <div style={{position: 'absolute', left: 52, top: 1182, width: 1018, height: 156, borderRadius: 42,
        background: 'linear-gradient(180deg, #16211A, #0B110D)', border: '3px solid #5BE38A',
        boxShadow: '0 0 34px rgba(74,222,128,0.45), inset 0 0 20px rgba(74,222,128,0.10)',
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6}}>
        <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 50, letterSpacing: -1.5, color: 'white'}}>
          Comment <span style={{background: 'linear-gradient(90deg, #2FBF5A, #5BE38A)', WebkitBackgroundClip: 'text', color: 'transparent'}}>“LIBRARY”</span>
        </div>
        <div style={{fontFamily: SANS, fontWeight: 400, fontSize: 31, color: '#D9DED9'}}>for a 7-day free trial of all eight</div>
      </div>
    </AbsoluteFill>
  );
};
