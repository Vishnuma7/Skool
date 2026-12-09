/** LinkedIn promo image #11: "The Claude Head of Supply Chain" weekly-routines layout, dark with the Agentic SCM orange. CTA lives in the image. */
import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {loadFont as plexSans} from '@remotion/google-fonts/IBMPlexSans';
import {loadFont as plexMono} from '@remotion/google-fonts/IBMPlexMono';

const {fontFamily: SANS} = plexSans('normal', {weights: ['700'], subsets: ['latin']});
const {fontFamily: MONO} = plexMono('normal', {weights: ['400', '500', '600', '700'], subsets: ['latin']});

export const POST11_W = 1122;
export const POST11_H = 1402;

const BG = '#FCF3EC';
const OR = '#E8622C';
const OR_LT = '#F08A5D';
const TXT = '#1F1712';
const SUB = '#6E625A';
const GLOW = '0 0 22px rgba(232,98,44,0.25), 0 10px 30px rgba(120,60,30,0.10)';

const WEEK: [string, string, string, string][] = [
  ['MON', '08:00', 'Stock\ncheck', 'reads stock straight from your ERP'],
  ['TUE', '09:00', 'Low-stock\nalert', 'what’s running low, before it runs out'],
  ['WED', '09:00', 'PO\ndrafts', 'drafted by the agent, approved by you'],
  ['THU', '09:00', 'Supplier\nrisk', 'weather and currency, flagged early'],
  ['FRI', '16:00', 'Weekly\nreport', 'written and sent on its own'],
];
const MONTH: [string, string][] = [
  ['50 SCM Agents', 'a Claude SCM team'],
  ['Claude Skills', 'ready to plug in'],
  ['SCM Prompts', 'copy, paste, done'],
  ['Procurement', 'Claude for buyers'],
];

export const Post11: React.FC = () => {
  const CX = 48, CW = 194, CG = 15, CY = 568, CH = 234;
  const centers = WEEK.map((_, i) => CX + i * (CW + CG) + CW / 2);
  return (
    <AbsoluteFill style={{background: BG, overflow: 'hidden', fontFamily: MONO}}>
      {/* faint grid + glow */}
      <div style={{position: 'absolute', inset: 0, backgroundImage:
        'linear-gradient(rgba(232,98,44,0.07) 1px, transparent 1px), linear-gradient(90deg, rgba(232,98,44,0.07) 1px, transparent 1px)', backgroundSize: '28px 28px'}} />
      <div style={{position: 'absolute', left: '50%', top: 360, width: 1100, height: 700, marginLeft: -550, borderRadius: '50%',
        background: 'radial-gradient(ellipse, rgba(247,176,140,0.28), transparent 65%)'}} />

      {/* logo */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 36, display: 'flex', justifyContent: 'center'}}>
        <Img src={staticFile('logos/claude_wordmark.png')} style={{height: 66}} />
      </div>
      {/* tagline */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 122, textAlign: 'center', color: OR, fontSize: 22, fontWeight: 600, letterSpacing: 3.2}}>
        INSIDE THE AGENTIC SCM COMMUNITY
      </div>
      {/* title */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 160, textAlign: 'center', fontFamily: SANS, fontWeight: 700, fontSize: 74, lineHeight: 1.08, color: TXT, letterSpacing: 1}}>
        <div>BUILD YOUR OWN</div>
        <div>SUPPLY CHAIN AI AGENT</div>
      </div>
      <div style={{position: 'absolute', left: 441, top: 338, width: 240, height: 5, borderRadius: 3, background: OR, boxShadow: '0 0 12px rgba(232,98,44,0.7)'}} />

      {/* boss box */}
      <div style={{position: 'absolute', left: 205, top: 372, width: 712, height: 146, borderRadius: 22, border: `2.5px solid ${OR}`, boxShadow: GLOW,
        background: 'white', textAlign: 'center', boxSizing: 'border-box', paddingTop: 16}}>
        <div style={{color: OR, fontSize: 17, fontWeight: 600, letterSpacing: 4}}>YOUR AI AGENT</div>
        <div style={{color: TXT, fontSize: 44, fontWeight: 700, marginTop: 6, letterSpacing: 0.5}}>SUPPLY CHAIN AGENT</div>
        <div style={{color: SUB, fontSize: 19, marginTop: 8}}>reads the ERP · flags the risk · preps the week</div>
      </div>

      {/* connectors */}
      <svg width={1122} height={60} style={{position: 'absolute', left: 0, top: 518}}>
        <g stroke={OR} strokeWidth={2.5} fill="none" style={{filter: 'drop-shadow(0 0 4px rgba(232,98,44,0.7))'}}>
          <line x1={561} y1={0} x2={561} y2={25} />
          <line x1={centers[0]} y1={25} x2={centers[4]} y2={25} />
          {centers.map((c) => <line key={c} x1={c} y1={25} x2={c} y2={50} />)}
        </g>
      </svg>

      {/* weekly cards */}
      {WEEK.map(([d, t, title, sub], i) => (
        <div key={d} style={{position: 'absolute', left: CX + i * (CW + CG), top: CY, width: CW, height: CH, borderRadius: 14,
          border: '1.5px solid rgba(232,98,44,0.55)', background: 'rgba(255,255,255,0.85)', boxShadow: '0 6px 18px rgba(120,60,30,0.07)', padding: '18px 16px', boxSizing: 'border-box'}}>
          <div style={{display: 'flex', justifyContent: 'space-between', fontSize: 17}}>
            <span style={{color: OR, fontWeight: 700}}>{d}</span><span style={{color: SUB}}>{t}</span>
          </div>
          <div style={{color: TXT, fontSize: 27, fontWeight: 700, lineHeight: 1.12, marginTop: 14, whiteSpace: 'pre-line'}}>{title}</div>
          <div style={{position: 'absolute', left: 16, right: 12, bottom: 18, color: SUB, fontSize: 16.5, lineHeight: 1.4}}>{sub}</div>
        </div>
      ))}

      {/* every month */}
      <div style={{position: 'absolute', left: 48, right: 48, top: 826, display: 'flex', alignItems: 'center', gap: 18, color: TXT, fontSize: 17, letterSpacing: 2.5}}>
        <span>ALSO INSIDE</span>
        <div style={{flex: 1, height: 1.5, background: 'rgba(232,98,44,0.6)'}} />
        <span>PLUS 4 MORE RESOURCES</span>
      </div>
      {MONTH.map(([title, sub], i) => (
        <div key={title} style={{position: 'absolute', left: 48 + i * 262, top: 866, width: 248, height: 90, borderRadius: 14,
          border: '2px dashed rgba(232,98,44,0.7)', background: 'rgba(255,255,255,0.6)', padding: '14px 18px', boxSizing: 'border-box'}}>
          <div style={{color: TXT, fontSize: 25, fontWeight: 700}}>{title}</div>
          <div style={{color: SUB, fontSize: 16.5, marginTop: 6}}>{sub}</div>
        </div>
      ))}

      {/* before / now */}
      <div style={{position: 'absolute', left: 48, right: 48, top: 982, height: 1.5, background: 'rgba(232,98,44,0.6)'}} />
      <div style={{position: 'absolute', left: 563, top: 983, width: 1.5, height: 104, background: 'rgba(232,98,44,0.6)'}} />
      <div style={{position: 'absolute', left: 56, top: 998}}>
        <div style={{color: SUB, fontSize: 17, letterSpacing: 2.5}}>BEFORE</div>
        <div style={{color: TXT, fontSize: 23, lineHeight: 1.35, marginTop: 6}}>Stock checks in Excel.<br />Late orders found too late.</div>
      </div>
      <div style={{position: 'absolute', left: 592, top: 998}}>
        <div style={{color: OR, fontSize: 17, letterSpacing: 2.5, fontWeight: 600}}>NOW</div>
        <div style={{color: TXT, fontSize: 23, lineHeight: 1.35, marginTop: 6}}>Claude does the reading.<br />The decisions stay yours.</div>
      </div>

      {/* what you get when you join */}
      <div style={{position: 'absolute', left: 48, right: 48, top: 1112, height: 128, borderRadius: 18, background: 'white', border: `2px solid ${OR}`,
        boxShadow: '0 10px 28px rgba(232,98,44,0.15)', padding: '16px 26px', boxSizing: 'border-box'}}>
        <div style={{color: OR, fontSize: 17, fontWeight: 700, letterSpacing: 3}}>JOIN THE COMMUNITY AND GET</div>
        <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', rowGap: 8, marginTop: 12}}>
          {['The full ERP AI Agent course', 'ERP, API and database guides', 'Premium workflow templates', 'Weekly live sessions'].map((t) => (
            <div key={t} style={{display: 'flex', alignItems: 'center', gap: 12, color: TXT, fontSize: 21, fontWeight: 600}}>
              <span style={{width: 26, height: 26, borderRadius: 7, background: OR, color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 17, fontWeight: 700}}>✓</span>{t}
            </div>
          ))}
        </div>
      </div>

      {/* CTA bar */}
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 134, background: `linear-gradient(90deg, ${OR}, ${OR_LT})`,
        display: 'flex', alignItems: 'center', padding: '0 48px', boxSizing: 'border-box'}}>
        <div style={{color: 'white', fontSize: 50, fontWeight: 700, display: 'flex', alignItems: 'center', whiteSpace: 'nowrap'}}>
          $ comment "SCM"
          <span style={{display: 'inline-block', width: 24, height: 56, background: 'white', marginLeft: 16}} />
        </div>
        <div style={{marginLeft: 'auto', color: '#1F1712', fontSize: 24, fontWeight: 600, letterSpacing: 1}}>to join · 7-day free trial</div>
      </div>
    </AbsoluteFill>
  );
};
