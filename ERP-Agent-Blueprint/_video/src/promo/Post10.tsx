/** LinkedIn promo image #10: "The Complete Claude Supply Chain Team" 7-page PDF viewer layout (48 resources in 6 sections). CTA lives in the image. */
import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {loadFont as inter} from '@remotion/google-fonts/Inter';
import {loadFont as serif} from '@remotion/google-fonts/SourceSerif4';
import {loadFont as mono} from '@remotion/google-fonts/DMMono';
import {ZoomOut, ZoomIn, PenLine, Share, Search, PanelLeft, Folder} from 'lucide-react';

const {fontFamily: SANS} = inter('normal', {weights: ['400', '500', '600', '700', '800', '900'], subsets: ['latin']});
const {fontFamily: SERIF} = serif('normal', {weights: ['400'], subsets: ['latin']});
const {fontFamily: MONO} = mono('normal', {weights: ['400', '500'], subsets: ['latin']});

export const POST10_W = 1200;
export const POST10_H = 1500;

/** CTA text after the comment word. Use "for a 7-day free trial" if there is no free PDF to send. */
const CTA_WORD = 'SCM';
const CTA_AFTER = 'for a 7-day free trial';

const INK = '#1A1A1A';
const MUTED = '#8A8580';
const LINE = '#E9E6E2';
const FOLDER = '#7CC3F2';

type Sec = {num: string; title: string; range: string; items: [string, string][]};
const SECTIONS: Sec[] = [
  {num: 'I', title: 'Plan and Forecast', range: '01–08', items: [
    ['Demand Forecast', 'Next 90 days, by SKU'], ['S&OP Pack', 'Meeting deck in minutes'], ['Inventory Plan', 'Right stock, right place'],
    ['Safety Stock Calculator', 'A buffer that fits demand'], ['ABC Analysis', 'Focus on what matters'], ['Capacity Check', 'Can we make it in time?'],
    ['Scenario Planner', 'What if demand jumps 20%?'], ['Budget Planner', 'Spend where it pays back']]},
  {num: 'II', title: 'Buy and Source', range: '09–16', items: [
    ['Supplier Finder', 'New sources in minutes'], ['RFQ Writer', 'Clear asks, better quotes'], ['Quote Comparer', 'Side by side, like for like'],
    ['Negotiation Prep', 'Know your walk-away'], ['PO Drafter', 'Drafts it, you approve'], ['Contract Reviewer', 'Spots risky clauses'],
    ['Supplier Scorecard', 'Price, quality, on-time'], ['Spend Analyser', 'Where the money goes']]},
  {num: 'III', title: 'Guides and Playbooks', range: '17–24', items: [
    ['ERP Basics Guide', 'How your ERP stores data'], ['APIs Explained', 'Like ordering at a restaurant'], ['No-Code with n8n', 'Connect apps, zero code'],
    ['Human-Approval Guide', 'Agents ask before acting'], ['Data Clean-up Guide', 'Fix messy item masters'], ['Procurement Playbook', 'Source-to-pay, step by step'],
    ['Inventory Playbook', 'Fewer stockouts, less excess'], ['Logistics Playbook', 'Ship on time, every time']]},
  {num: 'IV', title: 'Skills and Prompts', range: '25–32', items: [
    ['Claude Skills for SCM', 'Ready-made, just plug in'], ['Procurement Prompts', 'RFQs, POs, follow-ups'], ['Inventory Prompts', 'Reorder points and aging'],
    ['Planning Prompts', 'Forecasts and S&OP'], ['Logistics Prompts', 'Routes, carriers, delays'], ['Excel Formula Prompts', 'Any formula, explained'],
    ['Supplier Email Library', 'Chase, ask, escalate'], ['Report Writing Prompts', 'Numbers into a story']]},
  {num: 'V', title: 'Supply Chain Agents', range: '33–40', items: [
    ['Stock Watcher', 'Checks stock every morning'], ['Low-Stock Alert', 'Warns before you run out'], ['PO Drafting Agent', 'Drafts POs for approval'],
    ['Supplier Risk Agent', 'Weather and currency risk'], ['Delivery Tracker', 'Where is my order?'], ['Invoice Matcher', 'PO, receipt, invoice match'],
    ['Late Order Chaser', 'Follows up every supplier'], ['Monday Report Agent', 'Every Monday, one page']]},
  {num: 'VI', title: 'Templates and Trackers', range: '41–48', items: [
    ['Supplier Tracker', 'Every supplier, one view'], ['PO Tracker', 'Open, late, received'], ['Stockout Log', 'What ran out and why'],
    ['KPI Dashboard', 'OTIF, fill rate, turns'], ['Lead Time Tracker', 'Quoted vs actual'], ['Savings Tracker', 'Prove the money saved'],
    ['Risk Register', 'Risks, owners, actions'], ['30-Day Rollout Plan', 'From idea to live agent']]},
];

const Card: React.FC<{s: Sec; start: number; x: number; y: number; w: number; h: number}> = ({s, start, x, y, w, h}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 16, border: `1.5px solid ${LINE}`, background: 'white',
    boxShadow: '0 2px 6px rgba(0,0,0,0.03)', fontFamily: SANS, padding: '16px 18px', boxSizing: 'border-box'}}>
    <div style={{display: 'flex', alignItems: 'center', gap: 10, height: 30}}>
      <Folder size={28} color={FOLDER} fill={FOLDER} strokeWidth={1.5} />
      <span style={{fontFamily: SERIF, fontSize: 19, color: '#C9551F', marginLeft: 2}}>{s.num}</span>
      <span style={{fontSize: 18.5, fontWeight: 700, color: INK, letterSpacing: -0.3}}>{s.title}</span>
      <span style={{marginLeft: 'auto', fontFamily: MONO, fontSize: 13, color: '#6E6A66', background: '#F1EFEC', borderRadius: 8, padding: '4px 9px'}}>{s.range}</span>
    </div>
    <div style={{height: 1, background: LINE, margin: '12px -18px 8px'}} />
    {s.items.map(([name, tag], i) => (
      <div key={name} style={{display: 'flex', alignItems: 'center', height: 25.5}}>
        <span style={{fontFamily: MONO, fontSize: 11.5, color: '#7A7570', background: '#F3F1EE', borderRadius: 5, width: 26, textAlign: 'center', padding: '2px 0'}}>
          {String(start + i).padStart(2, '0')}
        </span>
        <span style={{marginLeft: 12, fontSize: 15, fontWeight: 500, color: INK, whiteSpace: 'nowrap'}}>{name}</span>
        <span style={{marginLeft: 'auto', fontSize: 12.5, color: MUTED, whiteSpace: 'nowrap'}}>{tag}</span>
      </div>
    ))}
  </div>
);

/** Tiny page thumbnail in the left sidebar. */
const Thumb: React.FC<{n: number; y: number; active?: boolean}> = ({n, y, active}) => (
  <div style={{position: 'absolute', left: 40, top: y, width: 112}}>
    <div style={{width: 112, height: 150, background: 'white', borderRadius: 3, boxShadow: '0 1px 4px rgba(0,0,0,0.15)',
      outline: active ? '4px solid #2F7CF6' : 'none', outlineOffset: 3, padding: 9, boxSizing: 'border-box', overflow: 'hidden'}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 3}}>
        <Img src={staticFile('logos/claude_wordmark.png')} style={{height: 6}} />
        <div style={{width: 10, height: 4, borderRadius: 2, background: '#25A35A'}} />
      </div>
      {active ? (
        <>
          <div style={{marginTop: 6, width: 70, height: 6, background: INK, borderRadius: 1}} />
          <div style={{marginTop: 3, width: 50, height: 6, background: '#D9622B', borderRadius: 1}} />
          <div style={{marginTop: 6, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 3}}>
            {Array.from({length: 6}, (_, k) => (
              <div key={k} style={{height: 26, border: `0.8px solid ${LINE}`, borderRadius: 2, padding: 2}}>
                {Array.from({length: 5}, (_, r) => <div key={r} style={{height: 1.5, background: '#DDD', marginTop: 2.5, width: `${60 + ((r * 13 + k * 7) % 35)}%`}} />)}
              </div>
            ))}
          </div>
          <div style={{marginTop: 5, height: 7, borderRadius: 2, background: 'linear-gradient(90deg, #C9481C, #F0954E)'}} />
        </>
      ) : (
        <>
          <div style={{marginTop: 8, fontFamily: SERIF, fontSize: 16, color: '#D9622B', lineHeight: 1}}>{['I', 'II', 'III', 'IV', 'V', 'VI'][n - 2]}</div>
          <div style={{marginTop: 5, display: 'flex', alignItems: 'center', gap: 3}}>
            <div style={{width: 9, height: 7, background: FOLDER, borderRadius: 1}} />
            <div style={{width: 48, height: 3.5, background: INK, borderRadius: 1}} />
          </div>
          {Array.from({length: 8}, (_, r) => (
            <div key={r} style={{display: 'flex', alignItems: 'center', gap: 3, marginTop: 5.5}}>
              <div style={{width: 6, height: 5, background: '#E5845A', borderRadius: 1}} />
              <div style={{width: 24 + ((r * 11 + n * 5) % 20), height: 2.5, background: '#9A9590', borderRadius: 1}} />
            </div>
          ))}
        </>
      )}
    </div>
    <div style={{marginTop: 9, display: 'flex', justifyContent: 'center'}}>
      {active ? (
        <div style={{minWidth: 22, height: 22, borderRadius: 11, background: '#2F7CF6', color: 'white', fontFamily: SANS, fontSize: 13, fontWeight: 700,
          display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{n}</div>
      ) : (
        <div style={{fontFamily: SANS, fontSize: 13, color: '#6E6A66'}}>{n}</div>
      )}
    </div>
  </div>
);

const Cursor: React.FC<{x: number; y: number}> = ({x, y}) => (
  <svg width={34} height={46} viewBox="0 0 24 32" style={{position: 'absolute', left: x, top: y, filter: 'drop-shadow(0 2px 3px rgba(0,0,0,0.35))'}}>
    <path d="M2 2 L2 25 L8 19.5 L12.5 29.5 L16.5 27.8 L12 18 L20 18 Z" fill="#111" stroke="white" strokeWidth={1.8} strokeLinejoin="round" />
  </svg>
);

export const Post10: React.FC = () => {
  // page geometry
  const PX = 232, PY = 112, PW = 916, PH = 1340;
  const CW = (PW - 70 - 22) / 2, CH = 278;
  let n = 1;
  return (
    <AbsoluteFill style={{background: 'linear-gradient(160deg, #F3E3DE 0%, #EFE7E4 50%, #E9DCD9 100%)', overflow: 'hidden'}}>
      {/* window */}
      <div style={{position: 'absolute', left: 30, top: 30, width: 1140, height: 1440, borderRadius: 30, background: '#F4F2F0',
        boxShadow: '0 30px 70px rgba(80,40,30,0.25), 0 0 0 1px rgba(0,0,0,0.06)', overflow: 'hidden'}}>
        {/* title bar */}
        <div style={{position: 'absolute', left: 0, top: 0, right: 0, height: 72, display: 'flex', alignItems: 'center', fontFamily: SANS}}>
          <div style={{display: 'flex', gap: 10, marginLeft: 26}}>
            {['#EC6A5E', '#F4BF4F', '#61C554'].map((c) => <div key={c} style={{width: 16, height: 16, borderRadius: 8, background: c}} />)}
          </div>
          <PanelLeft size={24} color="#5F5B57" style={{marginLeft: 32}} strokeWidth={1.8} />
          <div style={{marginLeft: 70}}>
            <div style={{fontSize: 17, fontWeight: 500, color: '#2B2B2B'}}>Inside the Agentic SCM Community</div>
            <div style={{fontSize: 13, color: '#8A8580', marginTop: 2}}>Page 1 of 7</div>
          </div>
          <div style={{marginLeft: 'auto', marginRight: 28, display: 'flex', gap: 30}}>
            {[ZoomOut, ZoomIn, PenLine, Share, Search].map((I, k) => <I key={k} size={23} color="#5F5B57" strokeWidth={1.8} />)}
          </div>
        </div>
        {/* sidebar */}
        {[1, 2, 3, 4, 5, 6, 7].map((p, i) => <Thumb key={p} n={p} y={70 + i * 196} active={p === 1} />)}
      </div>

      {/* page */}
      <div style={{position: 'absolute', left: PX, top: PY, width: PW, height: PH, background: 'white', boxShadow: '0 2px 10px rgba(0,0,0,0.10)'}}>
        {/* header */}
        <div style={{position: 'absolute', left: 36, top: 36, display: 'flex', alignItems: 'center', gap: 12}}>
          <Img src={staticFile('logos/claude_wordmark.png')} style={{height: 38}} />
          <span style={{fontFamily: SERIF, fontSize: 33, color: '#2A2A2A', letterSpacing: -0.3, marginTop: 1}}>for Supply Chain</span>
          <span style={{marginLeft: 8, background: '#25A35A', color: 'white', fontFamily: SANS, fontWeight: 700, fontSize: 17, borderRadius: 14, padding: '4px 14px'}}>New</span>
        </div>
        {/* title */}
        <div style={{position: 'absolute', left: 36, top: 108, fontFamily: SANS, fontWeight: 800, fontSize: 64, lineHeight: 1.08, letterSpacing: -2.6, whiteSpace: 'nowrap'}}>
          <div style={{color: INK}}>The Supply Chain</div>
          <div style={{background: 'linear-gradient(90deg, #C9481C, #E8743A)', WebkitBackgroundClip: 'text', color: 'transparent'}}>AI Agent Community</div>
        </div>
        <div style={{position: 'absolute', left: 36, top: 262, fontFamily: SANS, fontSize: 17.5, color: '#77726D'}}>
          48 Claude skills, agents, guides and templates, plus courses and live sessions. All inside.
        </div>

        {/* cards */}
        {SECTIONS.map((s, i) => {
          const start = n; n += s.items.length;
          return <Card key={s.num} s={s} start={start} x={35 + (i % 2) * (CW + 22)} y={318 + Math.floor(i / 2) * (CH + 18)} w={CW} h={CH} />;
        })}

        {/* CTA */}
        <div style={{position: 'absolute', left: 35, top: 1210, width: PW - 70, height: 88, borderRadius: 16,
          background: 'linear-gradient(90deg, #C2421A, #DD6530 55%, #F29A50)', boxShadow: '0 12px 30px rgba(210,90,40,0.35)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 22, fontFamily: SANS, color: 'white', fontWeight: 700, fontSize: 31}}>
          <span>Comment</span>
          <span style={{background: 'white', color: '#C9481C', borderRadius: 14, padding: '10px 26px', fontWeight: 700, boxShadow: '0 2px 6px rgba(0,0,0,0.12)'}}>“{CTA_WORD}”</span>
          <span>{CTA_AFTER}</span>
        </div>
        <div style={{position: 'absolute', right: 36, bottom: 18, fontFamily: SANS, fontSize: 13, color: '#A9A49F'}}>1 / 7</div>
      </div>
    </AbsoluteFill>
  );
};
