/** LinkedIn promo image #12: dark PDF-viewer layout ("The Complete Claude SCM Playbook" style), re-worded to promote the Agentic SCM community. CTA lives in the image. */
import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {loadFont as oswald} from '@remotion/google-fonts/Oswald';
import {loadFont as barlow} from '@remotion/google-fonts/BarlowCondensed';
import {loadFont as inter} from '@remotion/google-fonts/Inter';
import {Menu, ChevronRight, Minus, Plus, Square, Search, Download, Printer, MoreVertical, CloudRain, TrendingDown} from 'lucide-react';

const {fontFamily: TITLE} = oswald('normal', {weights: ['700'], subsets: ['latin']});
const {fontFamily: COND} = barlow('normal', {weights: ['500', '600', '700'], subsets: ['latin']});
const {fontFamily: SANS} = inter('normal', {weights: ['400', '500', '600'], subsets: ['latin']});

export const POST12_W = 1122;
export const POST12_H = 1402;

const OR = '#EE5F24';
const INK = '#141414';
const BAR = '#2A2E33';
const SIDE = '#33373C';

const ITEMS: [string, string][] = [
  ['Why Your ERP Needs an AI Agent', 'INTRO'],
  ['ERP Basics with a Real System (Odoo)', 'ERP'],
  ['APIs Explained Like Ordering at a Restaurant', 'API'],
  ['Databases Without Fear', 'DATA'],
  ['Your No-Code Toolkit: n8n + AI', 'TOOLKIT'],
  ['Your First Agent: Live Stock from the ERP', 'AGENT'],
  ['Purchase Orders with Human Approval', 'APPROVAL'],
  ['Supplier Risk with Weather & Currency Data', 'RISK'],
  ['Memory, Decision Logs & the Monday Report', 'MEMORY'],
  ['Going Live Safely', 'LIVE'],
  ['Capstone: Build Your Own Agent', 'CAPSTONE'],
  ['Templates & Weekly Live Sessions', 'BONUS'],
];

const T = (t: string, s: React.CSSProperties = {}) => <div style={{fontFamily: SANS, fontSize: 8.5, color: '#555', ...s}}>{t}</div>;

/** Small page in the left sidebar. */
const Thumb: React.FC<{n: number; y: number; title?: string; mod?: string; cover?: boolean; children?: React.ReactNode}> = ({n, y, title, mod, cover, children}) => (
  <div style={{position: 'absolute', left: 36, top: y, width: 162}}>
    <div style={{width: 162, height: cover ? 186 : 150, background: '#FBFAF7', borderRadius: 2, outline: cover ? `4px solid ${OR}` : 'none',
      position: 'relative', overflow: 'hidden', padding: '11px 12px', boxSizing: 'border-box'}}>
      {cover ? (
        <>
          <Img src={staticFile('logos/claude_wordmark.png')} style={{height: 15}} />
          <div style={{fontFamily: TITLE, fontWeight: 700, fontSize: 16, lineHeight: 1.05, marginTop: 14, color: INK}}>
            THE COMPLETE<br /><span style={{color: OR}}>ERP AI AGENT</span><br />COURSE
          </div>
          <div style={{width: 22, height: 2.5, background: OR, marginTop: 6}} />
          {T('10 videos • 4 hours • 0 code', {marginTop: 6, fontSize: 7.5, fontWeight: 600, color: INK})}
          {[0, 1].map((r) => <div key={r} style={{width: 76 - r * 14, height: 3, background: '#DDD', marginTop: 6}} />)}
          <div style={{position: 'absolute', right: -40, bottom: -40, width: 110, height: 110, borderRadius: '50%', background: OR}} />
          <div style={{position: 'absolute', right: -10, bottom: -50, width: 70, height: 70, borderRadius: '50%', background: '#F7B08C'}} />
        </>
      ) : (
        <>
          <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline'}}>
            <span style={{fontFamily: COND, fontWeight: 700, fontSize: 15, color: INK}}>{title}</span>
          </div>
          <div style={{marginTop: 6}}>{children}</div>
          <div style={{position: 'absolute', left: 12, bottom: 8, fontFamily: COND, fontWeight: 700, fontSize: 9.5, color: OR, letterSpacing: 1}}>{mod}</div>
        </>
      )}
    </div>
    <div style={{textAlign: 'center', fontFamily: SANS, fontSize: 17, color: '#E6E6E6', marginTop: 8}}>{n}</div>
  </div>
);

const Outline = () => (
  <>
    {['Why an agent', 'ERP basics', 'APIs explained', 'Databases', 'No-code toolkit', 'First agent'].map((t, i) => (
      <div key={t} style={{display: 'flex', gap: 6, alignItems: 'center', marginTop: i ? 3 : 0}}>
        <span style={{fontFamily: COND, fontWeight: 700, fontSize: 9.5, color: OR, width: 12}}>{String(i + 1).padStart(2, '0')}</span>
        {T(t, {fontSize: 8.5})}
      </div>
    ))}
  </>
);

const StockTable = () => {
  const rows: [string, string, string, boolean][] = [['BOLT-M8', '1,240', '500', false], ['NUT-M8', '86', '300', true], ['WASHER', '2,010', '800', false], ['SCREW-6', '640', '400', false]];
  return (
    <div style={{border: '1px solid #E3E0DB', borderRadius: 3, overflow: 'hidden'}}>
      <div style={{display: 'flex', background: '#F1EEEA', padding: '2px 5px'}}>{['SKU', 'QTY', 'MIN'].map((h, k) => T(h, {flex: k ? 0.7 : 1.2, fontWeight: 700, fontSize: 7.5, color: '#333'}))}</div>
      {rows.map(([a, b, c, low]) => (
        <div key={a} style={{display: 'flex', padding: '2px 5px', background: low ? '#FDE3DA' : 'white', borderTop: '1px solid #EEE'}}>
          {T(a, {flex: 1.2, fontSize: 7.5, color: low ? '#C23B12' : '#444', fontWeight: low ? 700 : 400})}
          {T(b, {flex: 0.7, fontSize: 7.5, color: low ? '#C23B12' : '#444', fontWeight: low ? 700 : 400})}
          {T(c, {flex: 0.7, fontSize: 7.5})}
        </div>
      ))}
    </div>
  );
};

const Chat = () => (
  <>
    <div style={{marginLeft: 'auto', width: 'fit-content', background: '#ECEAE6', borderRadius: '8px 8px 2px 8px', padding: '4px 7px'}}>{T('What’s running low?', {fontSize: 8, color: '#222'})}</div>
    <div style={{display: 'flex', alignItems: 'flex-start', gap: 4, marginTop: 6}}>
      <Img src={staticFile('logos/claude_wordmark.png')} style={{height: 9, width: 9, objectFit: 'cover', objectPosition: 'left'}} />
      <div style={{background: '#FDE7DC', borderRadius: '8px 8px 8px 2px', padding: '4px 7px'}}>
        {T('3 items below min:', {fontSize: 8, color: '#222', fontWeight: 600})}
        {T('NUT-M8 · 86 left', {fontSize: 7.5, color: '#C23B12'})}
        {T('Draft a PO?', {fontSize: 7.5})}
      </div>
    </div>
  </>
);

const POCard = () => (
  <div style={{border: '1px solid #E3E0DB', borderRadius: 4, padding: '5px 7px', background: 'white'}}>
    <div style={{display: 'flex', justifyContent: 'space-between'}}>{T('PO-1043', {fontWeight: 700, color: INK, fontSize: 8.5})}{T('Draft', {fontSize: 7.5, color: OR, fontWeight: 700})}</div>
    {T('NUT-M8 × 500 · Acme Ltd', {fontSize: 7.5, marginTop: 2})}
    {T('Total: $420.00', {fontSize: 7.5})}
    <div style={{display: 'flex', gap: 5, marginTop: 5}}>
      <div style={{flex: 1, background: '#25A35A', color: 'white', borderRadius: 3, textAlign: 'center', fontFamily: SANS, fontSize: 7.5, fontWeight: 700, padding: '2px 0'}}>✓ Approve</div>
      <div style={{flex: 1, background: '#E6E3DF', color: '#555', borderRadius: 3, textAlign: 'center', fontFamily: SANS, fontSize: 7.5, fontWeight: 700, padding: '2px 0'}}>Reject</div>
    </div>
  </div>
);

const Risk = () => (
  <>
    <div style={{display: 'flex', gap: 6, alignItems: 'center'}}>
      <CloudRain size={16} color={OR} strokeWidth={2} /><TrendingDown size={16} color={OR} strokeWidth={2} />
      <div style={{display: 'flex', alignItems: 'flex-end', gap: 2, height: 18, marginLeft: 4}}>
        {[8, 12, 10, 15, 18].map((h, k) => <div key={k} style={{width: 5, height: h, background: k === 4 ? OR : '#E9C2AE'}} />)}
      </div>
    </div>
    {T('Storm near Port of Busan', {fontSize: 7.5, marginTop: 4})}
    {T('EUR/USD down 2.1%', {fontSize: 7.5})}
    <div style={{marginTop: 4, display: 'inline-block', background: '#FDE3DA', color: '#C23B12', borderRadius: 3, padding: '1px 5px', fontFamily: SANS, fontSize: 7.5, fontWeight: 700}}>⚠ 1 supplier at risk</div>
  </>
);

export const Post12: React.FC = () => {
  const PX = 250, PY = 66;
  return (
    <AbsoluteFill style={{background: SIDE, overflow: 'hidden'}}>
      {/* top bar */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 66, background: BAR, display: 'flex', alignItems: 'center', color: '#EDEDED', fontFamily: SANS}}>
        <Menu size={28} style={{marginLeft: 22}} />
        <div style={{marginLeft: 30, fontSize: 19}}>ERP AI Agent Course</div>
        <div style={{marginLeft: 46, display: 'flex', alignItems: 'center', gap: 14, fontSize: 19}}>
          <span style={{background: '#1C1F22', padding: '4px 12px', borderRadius: 4}}>1</span><span>/ 12</span>
          <ChevronRight size={26} />
          <span style={{width: 1.5, height: 30, background: '#555'}} />
          <Minus size={22} /><span>100%</span><Plus size={22} />
          <span style={{width: 1.5, height: 30, background: '#555'}} />
          <Square size={22} />
        </div>
        <div style={{marginLeft: 'auto', marginRight: 22, display: 'flex', gap: 34}}>
          <Search size={26} /><Download size={26} /><Printer size={26} /><MoreVertical size={26} />
        </div>
      </div>
      {/* sidebar scrollbar */}
      <div style={{position: 'absolute', left: 226, top: 80, width: 8, height: 340, borderRadius: 4, background: '#5A5F65'}} />

      {/* thumbnails */}
      <Thumb n={1} y={82} cover />
      <Thumb n={2} y={308} title="Course Outline" mod="12 MODULES"><Outline /></Thumb>
      <Thumb n={3} y={502} title="ERP Basics (Odoo)" mod="MODULE 02"><StockTable /></Thumb>
      <Thumb n={4} y={696} title="Your First Agent" mod="MODULE 06"><Chat /></Thumb>
      <Thumb n={5} y={890} title="PO with Approval" mod="MODULE 07"><POCard /></Thumb>
      <Thumb n={6} y={1084} title="Supplier Risk" mod="MODULE 08"><Risk /></Thumb>

      {/* page */}
      <div style={{position: 'absolute', left: PX, top: PY, right: 0, bottom: 0, background: '#FBFAF7', overflow: 'hidden'}}>
        {/* decorative arcs + circles */}
        <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 660, overflow: 'hidden'}}>
        <svg width={520} height={660} style={{position: 'absolute', right: -40, top: 20}}>
          {Array.from({length: 9}, (_, i) => (
            <circle key={i} cx={470} cy={360} r={120 + i * 32} fill="none" stroke="#F2C9B5" strokeWidth={1} opacity={0.7} />
          ))}
        </svg>
        <div style={{position: 'absolute', right: -170, top: 250, width: 420, height: 420, borderRadius: '50%', background: 'linear-gradient(135deg, #F08A4B, #EE5F24)'}} />
        <div style={{position: 'absolute', right: -60, top: 470, width: 300, height: 300, borderRadius: '50%', background: '#F7B08C', opacity: 0.9}} />
        <div style={{position: 'absolute', right: -20, top: 560, width: 180, height: 180, borderRadius: '50%', background: '#FBD8C5'}} />

        </div>

        {/* logo */}
        <Img src={staticFile('logos/claude_wordmark.png')} style={{position: 'absolute', left: 38, top: 72, height: 74}} />

        {/* title */}
        <div style={{position: 'absolute', left: 38, top: 220, fontFamily: TITLE, fontWeight: 700, fontSize: 96, lineHeight: 1.0, letterSpacing: -1.5, color: INK}}>
          <div>THE COMPLETE</div>
          <div style={{color: OR}}>ERP AI AGENT</div>
          <div>COURSE</div>
        </div>
        <div style={{position: 'absolute', left: 40, top: 532, width: 92, height: 9, background: OR}} />
        <div style={{position: 'absolute', left: 38, top: 572, fontFamily: COND, fontWeight: 600, fontSize: 30, color: INK, whiteSpace: 'nowrap'}}>
          10 videos • 4 hours • 10 activities • 10 quizzes • 0 code
        </div>

        {/* contents */}
        <div style={{position: 'absolute', left: 0, right: 0, top: 660, height: 1.5, background: '#D9D6D2'}} />
        {ITEMS.map(([t, tag], i) => (
          <div key={t} style={{position: 'absolute', left: 38, right: 30, top: 682 + i * 37, display: 'flex', alignItems: 'baseline', fontFamily: COND, fontSize: 25}}>
            <span style={{color: OR, fontWeight: 700, width: 60}}>{String(i + 1).padStart(2, '0')}</span>
            <span style={{color: '#1E2A44', fontWeight: 500, whiteSpace: 'nowrap'}}>{t}</span>
            <span style={{flex: 1, borderBottom: '2px dotted #9C9893', margin: '0 12px', transform: 'translateY(-6px)'}} />
            <span style={{color: '#1E2A44', fontWeight: 600, fontSize: 19, letterSpacing: 1}}>{tag}</span>
          </div>
        ))}

        {/* CTA */}
        <div style={{position: 'absolute', left: 18, right: 22, top: 1158, height: 92, borderRadius: 18, background: 'linear-gradient(90deg, #EE5F24, #F07A3E)',
          boxShadow: '0 10px 26px rgba(238,95,36,0.35)', display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontFamily: COND, fontWeight: 700, fontSize: 46, color: 'white', letterSpacing: 1.5, whiteSpace: 'nowrap'}}>
          COMMENT ‘ERP’ FOR A 7-DAY FREE TRIAL
        </div>
      </div>
    </AbsoluteFill>
  );
};
