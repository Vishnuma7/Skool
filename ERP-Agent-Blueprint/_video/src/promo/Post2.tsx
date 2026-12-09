/** LinkedIn promo image #2 (friends' posts): the "Complete Claude Guide for HR" layout, re-worded for the ERP AI Agent course. */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {loadFont as serif} from '@remotion/google-fonts/PlayfairDisplay';
import {loadFont as inter} from '@remotion/google-fonts/Inter';
import {Bot, Boxes, Database, Workflow, PackageSearch, ClipboardCheck, ShieldAlert, Rocket, MessageSquare} from 'lucide-react';

const {fontFamily: SERIF} = serif('normal', {weights: ['800', '900'], subsets: ['latin']});
const {fontFamily: SANS} = inter('normal', {weights: ['600', '700', '800', '900'], subsets: ['latin']});

export const POST2_W = 1080;
export const POST2_H = 1588;

const OR = '#EE6A36';
const PEACH = '#F7A877';
const INK = '#141414';
const PURPLE = '#5E25B8';
const PAGE = '#FBF8F3';

const ROWS: [React.FC<any>, string][] = [
  [Bot, 'Why Your ERP Needs an AI Agent'],
  [Boxes, 'ERP Basics with a Real System (Odoo)'],
  [Database, 'APIs & Databases Without Fear'],
  [Workflow, 'Your No-Code Toolkit: n8n + AI'],
  [PackageSearch, 'Live Stock Checks from the ERP'],
  [ClipboardCheck, 'Purchase Orders with Human Approval'],
  [ShieldAlert, 'Supplier Risk with Outside Data'],
  [Rocket, 'Going Live Safely + Capstone Agent'],
];

export const Post2: React.FC = () => {
  const T = 112; // title size
  const rowTop = 662;
  const rowH = 78;
  return (
    <AbsoluteFill style={{background: PAGE, overflow: 'hidden'}}>
      {/* top-right decoration: arcs + circles */}
      <svg width={POST2_W} height={520} style={{position: 'absolute', left: 0, top: 0}}>
        {[130, 160, 190, 220].map((r) => (
          <circle key={r} cx={1040} cy={0} r={r} fill="none" stroke={OR} strokeWidth={3} opacity={0.85} />
        ))}
        <circle cx={1105} cy={235} r={135} fill={PEACH} />
        <circle cx={1095} cy={75} r={120} fill={OR} />
      </svg>

      {/* logo */}
      <div style={{position: 'absolute', left: 48, top: 34, fontFamily: SERIF, fontWeight: 800, fontSize: 60, color: INK, letterSpacing: -1}}>
        Agentic <span style={{color: OR}}>SCM</span>
      </div>

      {/* title */}
      <div style={{position: 'absolute', left: 46, top: 128, fontFamily: SERIF, fontWeight: 900, fontSize: T, lineHeight: 1.02,
        letterSpacing: -T * 0.02, wordSpacing: T * 0.1, color: INK, transform: 'scaleX(0.86)', transformOrigin: 'left', whiteSpace: 'nowrap'}}>
        <div>THE COMPLETE</div>
        <div style={{color: OR}}>ERP AI AGENT</div>
        <div style={{color: PURPLE}}>COURSE</div>
      </div>

      {/* orange underline */}
      <div style={{position: 'absolute', left: 52, top: 532, width: 130, height: 10, borderRadius: 5, background: OR}} />

      {/* WHAT'S INSIDE */}
      <div style={{position: 'absolute', left: 52, top: 580, display: 'flex', alignItems: 'center', width: 975, gap: 28}}>
        <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 32, color: PURPLE, letterSpacing: 0.5, whiteSpace: 'nowrap'}}>WHAT’S INSIDE</div>
        <div style={{flex: 1, height: 3, background: PURPLE, borderRadius: 2}} />
      </div>

      {/* rows */}
      {ROWS.map(([Icon, label], i) => (
        <div key={label} style={{position: 'absolute', left: 52, top: rowTop + i * rowH, width: 975, height: rowH, display: 'flex', alignItems: 'center'}}>
          <div style={{width: 130, display: 'flex', alignItems: 'center'}}>
            <Icon size={50} color={PURPLE} strokeWidth={1.7} />
          </div>
          <div style={{fontFamily: SANS, fontWeight: 600, fontSize: 33, color: INK, letterSpacing: -0.2}}>{label}</div>
          {i < ROWS.length - 1 && (
            <div style={{position: 'absolute', left: 130, right: 0, bottom: 0, height: 1.5, background: '#DEDAD6'}} />
          )}
        </div>
      ))}

      {/* CTA */}
      <div style={{position: 'absolute', left: 38, top: 1326, width: 1004, height: 214, borderRadius: 22, background: PURPLE,
        display: 'flex', alignItems: 'center', boxShadow: '0 10px 28px rgba(94,37,184,0.28)'}}>
        <div style={{width: 178, display: 'flex', justifyContent: 'center'}}>
          <MessageSquare size={96} color="white" strokeWidth={2.2} />
        </div>
        <div style={{width: 3, height: 140, background: 'rgba(255,255,255,0.55)'}} />
        <div style={{paddingLeft: 38, fontFamily: SANS, fontWeight: 900, color: 'white', fontSize: 62, lineHeight: 1.08, letterSpacing: 0.5}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 18}}>
            COMMENT
            <span style={{background: 'white', color: PURPLE, borderRadius: 14, padding: '0 16px', lineHeight: 1.15}}>“COURSE”</span>
          </div>
          <div style={{fontSize: 40, fontWeight: 800, letterSpacing: 1.5, marginTop: 6}}>TO GET THE LINK</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
