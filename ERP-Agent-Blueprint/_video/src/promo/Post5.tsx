/** LinkedIn promo image #5: the "Claude For Sales" hub layout, re-worded as "Claude For Supply Chain" for the Agentic SCM 7-day trial. CTA lives in the image, not the caption. */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {loadFont as serif} from '@remotion/google-fonts/PlayfairDisplay';
import {loadFont as inter} from '@remotion/google-fonts/Inter';
import {Brain, Bot, Video, Network, MessageSquareText, ClipboardCheck, Sparkles, MessageSquare} from 'lucide-react';

const {fontFamily: SERIF} = serif('normal', {weights: ['800'], subsets: ['latin']});
const {fontFamily: SANS} = inter('normal', {weights: ['500', '600', '700', '800', '900'], subsets: ['latin']});

export const POST5_W = 1500;
export const POST5_H = 1000;

const OR = '#E8622C';
const OR_SOFT = '#FDE7DC';
const INK = '#141414';

const HUB = {x: 1125, y: 395};
const RX = 268, RY = 258;
const NODES: [number, React.FC<any>, string, string][] = [
  [-90, Brain, 'Claude Skills', 'For Supply Chain'],
  [-30, Bot, 'Claude Agents', 'For Supply Chain'],
  [30, Video, 'Weekly Live', 'Sessions'],
  [90, Network, 'ERP AI Agent', 'Course'],
  [150, MessageSquareText, 'Claude Prompts', 'For Supply Chain'],
  [210, ClipboardCheck, 'Claude For', 'Procurement'],
];

const Logo: React.FC<{size: number}> = ({size}) => (
  <div style={{fontFamily: SERIF, fontWeight: 800, fontSize: size, color: INK, letterSpacing: -size * 0.02, whiteSpace: 'nowrap'}}>
    Agentic <span style={{color: OR}}>SCM</span>
  </div>
);

export const Post5: React.FC = () => (
  <AbsoluteFill style={{background: '#FDFBF8', overflow: 'hidden'}}>
    {/* soft orange waves, bottom left */}
    <svg width={POST5_W} height={POST5_H} style={{position: 'absolute', inset: 0}}>
      <defs>
        <linearGradient id="w1" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#F7B08C" stopOpacity="0.55" />
          <stop offset="1" stopColor="#FDE7DC" stopOpacity="0" />
        </linearGradient>
        <radialGradient id="glow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#FCD9C6" stopOpacity="0.9" />
          <stop offset="1" stopColor="#FDFBF8" stopOpacity="0" />
        </radialGradient>
      </defs>
      <path d="M0 640 C 260 560, 520 720, 860 650 L 860 1000 L 0 1000 Z" fill="url(#w1)" />
      <path d="M0 720 C 300 650, 560 800, 900 730 L 900 1000 L 0 1000 Z" fill="url(#w1)" opacity={0.8} />
      <circle cx={HUB.x} cy={HUB.y} r={330} fill="url(#glow)" />
      {/* dashed orbit */}
      <ellipse cx={HUB.x} cy={HUB.y} rx={RX} ry={RY} fill="none" stroke="#F0A27C" strokeWidth={2.5} strokeDasharray="7 8" />
    </svg>

    {/* logo */}
    <div style={{position: 'absolute', left: 64, top: 48}}><Logo size={46} /></div>

    {/* title */}
    <div style={{position: 'absolute', left: 60, top: 190, fontFamily: SANS, fontWeight: 900, fontSize: 104, lineHeight: 1.02, letterSpacing: -4.5}}>
      <div style={{color: INK}}>Claude For</div>
      <div style={{color: OR}}>Supply Chain</div>
    </div>
    <div style={{position: 'absolute', left: 66, top: 438, width: 70, height: 5, borderRadius: 3, background: OR}} />
    <div style={{position: 'absolute', left: 64, top: 466, fontFamily: SANS, fontWeight: 700, fontSize: 34, lineHeight: 1.3, color: INK, letterSpacing: -0.5}}>
      <div>The Ultimate</div>
      <div><span style={{color: OR}}>Claude Resource</span> For Supply Chain</div>
    </div>

    {/* hub */}
    <div style={{position: 'absolute', left: HUB.x - 132, top: HUB.y - 132, width: 264, height: 264, borderRadius: '50%', background: 'white',
      boxShadow: '0 18px 46px rgba(232,98,44,0.20), 0 0 0 10px rgba(253,231,220,0.7)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 10}}>
      <Logo size={38} />
      <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 18, letterSpacing: 2.5, color: OR}}>FOR SUPPLY CHAIN</div>
    </div>

    {/* nodes */}
    {NODES.map(([deg, Icon, l1, l2]) => {
      const a = (deg * Math.PI) / 180;
      const cx = HUB.x + RX * Math.cos(a), cy = HUB.y + RY * Math.sin(a);
      return (
        <React.Fragment key={l1}>
          <div style={{position: 'absolute', left: cx - 5, top: cy - 5, width: 10, height: 10, borderRadius: 5, background: OR}} />
          <div style={{position: 'absolute', left: cx - 92, top: cy - 66, width: 184, height: 132, borderRadius: 16, background: 'white',
            boxShadow: '0 8px 24px rgba(60,30,10,0.10), 0 0 0 1px rgba(0,0,0,0.04)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 9}}>
            <div style={{width: 52, height: 52, borderRadius: 12, background: OR_SOFT, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
              <Icon size={28} color={OR} strokeWidth={2.1} />
            </div>
            <div style={{fontFamily: SANS, fontWeight: 700, fontSize: 17.5, lineHeight: 1.2, color: INK, textAlign: 'center'}}>
              {l1}<br />{l2}
            </div>
          </div>
        </React.Fragment>
      );
    })}

    {/* stats bar */}
    <div style={{position: 'absolute', left: 60, top: 790, width: 880, height: 150, borderRadius: 22, background: 'rgba(255,255,255,0.92)',
      boxShadow: '0 10px 30px rgba(60,30,10,0.10), 0 0 0 1px rgba(0,0,0,0.04)', display: 'flex', alignItems: 'center'}}>
      {([[Sparkles, '50', 'Claude Skills'], [Bot, '50', 'Claude Agents'], [MessageSquareText, '60', 'Claude Prompts']] as [React.FC<any>, string, string][]).map(([Icon, n, t], i) => (
        <React.Fragment key={t}>
          {i > 0 && <div style={{width: 1.5, height: 92, background: '#EADFD8'}} />}
          <div style={{flex: 1, display: 'flex', alignItems: 'center', gap: 16, paddingLeft: 26}}>
            <div style={{width: 72, height: 72, borderRadius: 36, background: OR_SOFT, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0}}>
              <Icon size={36} color={OR} strokeWidth={2} />
            </div>
            <div>
              <div style={{fontFamily: SANS, fontWeight: 900, fontSize: 52, lineHeight: 1, color: OR, letterSpacing: -1}}>{n}</div>
              <div style={{fontFamily: SANS, fontWeight: 700, fontSize: 20, color: INK, marginTop: 4}}>{t}</div>
            </div>
          </div>
        </React.Fragment>
      ))}
    </div>

    {/* CTA */}
    <div style={{position: 'absolute', left: 970, top: 790, width: 470, height: 150, borderRadius: 22, background: `linear-gradient(135deg, #EE7440, #D9521E)`,
      boxShadow: '0 14px 34px rgba(217,82,30,0.35)', display: 'flex', alignItems: 'center', gap: 18, paddingLeft: 26, boxSizing: 'border-box'}}>
      <MessageSquare size={56} color="white" strokeWidth={2.3} style={{flexShrink: 0}} />
      <div style={{color: 'white'}}>
        <div style={{fontFamily: SANS, fontWeight: 900, fontSize: 35, lineHeight: 1.05, letterSpacing: -0.5, whiteSpace: 'nowrap'}}>
          COMMENT <span style={{background: 'white', color: OR, borderRadius: 10, padding: '0 10px'}}>“SCM”</span>
        </div>
        <div style={{fontFamily: SANS, fontWeight: 700, fontSize: 21, marginTop: 8, opacity: 0.95}}>for a 7-day free trial</div>
      </div>
    </div>
  </AbsoluteFill>
);
