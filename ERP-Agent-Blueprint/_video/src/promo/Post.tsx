/** LinkedIn promo image #1 (4:5): the "PDF viewer" layout restyled as a video player, re-worded for the ERP AI Agent course. */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {loadFont as serif} from '@remotion/google-fonts/PlayfairDisplay';
import {loadFont as cond} from '@remotion/google-fonts/BarlowCondensed';
import {loadFont as sans} from '@remotion/google-fonts/FiraSans';
import {Menu, SkipBack, SkipForward, Play, Volume2, Captions, Settings, PictureInPicture2, Maximize, MoreVertical, Target, FileSpreadsheet, Network, CheckSquare, PlayCircle} from 'lucide-react';

const {fontFamily: SERIF} = serif('normal', {weights: ['700', '800', '900'], subsets: ['latin']});
const {fontFamily: COND} = cond('normal', {weights: ['500', '600', '700'], subsets: ['latin']});
const {fontFamily: SANS} = sans('normal', {weights: ['400', '500'], subsets: ['latin']});

export const POST_W = 1122;
export const POST_H = 1402;

const OR = '#EE6A36';
const OR2 = '#F59A6B';
const INK = '#141414';
const NAVY = '#1E2A4A';
const BAR = '#323639';
const SIDE = '#2A2D31';
const PAGE = '#FBF8F3';

const TOC = [
  'Why Your ERP Needs an AI Agent',
  'ERP Demystified: A Tour of Odoo',
  'APIs Explained Like Ordering at a Restaurant',
  'Databases Without Fear',
  'Your No-Code Toolkit: n8n + Your AI Brain',
  'Your First Agent: Stocky Reads the ERP',
  'Draft Purchase Orders with Human Approval',
  'Supplier Risk with Outside APIs',
  'Memory, Logs & the Monday Report',
  'Going Live Safely',
  'Capstone: Build Your Own Agent',
  'Bonus: Templates + Weekly Live Sessions',
];

const Title: React.FC<{size: number; lh?: number}> = ({size, lh = 0.9}) => (
  <div style={{fontFamily: SERIF, fontWeight: 900, fontVariantNumeric: 'lining-nums', fontFeatureSettings: '"lnum" 1', fontSize: size, lineHeight: lh, letterSpacing: -size * 0.02, wordSpacing: size * 0.1, color: INK,
    transform: 'scaleX(0.86)', transformOrigin: 'left', whiteSpace: 'nowrap'}}>
    <div>THE COMPLETE</div>
    <div style={{color: OR}}>ERP AI AGENT</div>
    <div>BLUEPRINT</div><div>COURSE 2027</div>
  </div>
);

const Lines: React.FC<{n: number; w?: number[]; gap?: number; h?: number}> = ({n, w = [100, 80, 92, 70, 86], gap = 12, h = 6}) => (
  <div style={{display: 'flex', flexDirection: 'column', gap}}>
    {Array.from({length: n}, (_, i) => (
      <div key={i} style={{height: h, width: `${w[i % w.length]}%`, background: '#D5D5D5', borderRadius: 2}} />
    ))}
  </div>
);

const Thumb: React.FC<{y: number; h: number; n: number; active?: boolean; children: React.ReactNode}> = ({y, h, n, active, children}) => (
  <>
    <div style={{position: 'absolute', left: 36, top: y, width: 160, height: h, background: '#FFFFFF', overflow: 'hidden',
      outline: active ? `4px solid ${OR}` : undefined, boxShadow: '0 2px 6px rgba(0,0,0,0.4)'}}>{children}
      <div style={{position: 'absolute', left: 80 - 28, top: h / 2 - 28, width: 56, height: 56, borderRadius: '50%', background: OR,
        border: '3px solid #FFFFFF', boxShadow: '0 4px 12px rgba(0,0,0,0.35)', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
        <svg width={22} height={24} viewBox="0 0 22 24" style={{marginLeft: 4}}><path d="M2 2 L20 12 L2 22 Z" fill="#FFFFFF" stroke="#FFFFFF" strokeWidth={2.5} strokeLinejoin="round" /></svg>
      </div>
    </div>
    <div style={{position: 'absolute', left: 36, width: 160, top: y + h + 8, textAlign: 'center', color: '#E8E8E8', fontFamily: SANS, fontSize: 17}}>{n}</div>
  </>
);

const ThumbTitle: React.FC<{children: React.ReactNode}> = ({children}) => (
  <div style={{fontFamily: SERIF, fontWeight: 700, fontSize: 19, color: INK, letterSpacing: -0.5, transform: 'scaleX(0.9)', transformOrigin: 'left', whiteSpace: 'nowrap'}}>{children}</div>
);

const Ico: React.FC<{children: React.ReactNode}> = ({children}) => (
  <div style={{position: 'absolute', right: 14, bottom: 26, color: OR}}>{children}</div>
);

export const Post: React.FC = () => (
  <AbsoluteFill style={{background: SIDE, overflow: 'hidden'}}>
    {/* ---------- top bar ---------- */}
    <div style={{position: 'absolute', left: 0, top: 0, width: POST_W, height: 65, background: BAR, color: '#F1F1F1', fontFamily: SANS,
      display: 'flex', alignItems: 'center', boxShadow: '0 2px 6px rgba(0,0,0,0.35)', zIndex: 2}}>
      <Menu size={30} strokeWidth={2} style={{position: 'absolute', left: 20}} />
      <div style={{position: 'absolute', left: 74, fontSize: 19}}>ERP AI Agent Blueprint 2027.mp4</div>
      <div style={{position: 'absolute', left: 392, top: 15, height: 34, width: 0, borderLeft: '1px solid #5A5E62'}} />
      <div style={{position: 'absolute', left: 412, display: 'flex', alignItems: 'center', gap: 18}}>
        <SkipBack size={24} fill="#F1F1F1" />
        <div style={{width: 42, height: 42, borderRadius: '50%', background: OR, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
          <Play size={20} fill="#FFFFFF" color="#FFFFFF" style={{marginLeft: 3}} />
        </div>
        <SkipForward size={24} fill="#F1F1F1" />
        <span style={{fontSize: 18, marginLeft: 4, fontVariantNumeric: 'tabular-nums'}}>0:00 / 4:00:00</span>
      </div>
      <div style={{position: 'absolute', left: 762, top: 15, height: 34, width: 0, borderLeft: '1px solid #5A5E62'}} />
      <div style={{position: 'absolute', left: 782, display: 'flex', alignItems: 'center', gap: 22}}>
        <Volume2 size={26} />
        <Captions size={26} />
        <span style={{fontSize: 18, fontWeight: 500}}>1x</span>
        <Settings size={25} />
        <PictureInPicture2 size={25} />
        <Maximize size={24} />
        <MoreVertical size={26} />
      </div>
      {/* progress bar */}
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 4, background: '#55595D'}} />
      <div style={{position: 'absolute', left: 0, width: 12, bottom: 0, height: 4, background: OR}} />
      <div style={{position: 'absolute', left: 4, bottom: -5, width: 14, height: 14, borderRadius: '50%', background: OR, border: '2px solid #FFFFFF'}} />
    </div>

    {/* ---------- sidebar ---------- */}
    <div style={{position: 'absolute', left: 226, top: 80, width: 9, height: 335, borderRadius: 5, background: '#6B6F73'}} />
    <Thumb y={82} h={186} n={1} active>
      <div style={{padding: '14px 12px'}}>
        <div style={{fontFamily: SERIF, fontWeight: 800, fontSize: 15, color: INK}}>Agentic SCM</div>
        <div style={{marginTop: 16, fontFamily: SERIF, fontWeight: 900, fontSize: 14, lineHeight: 1.08, fontVariantNumeric: 'lining-nums', fontFeatureSettings: '"lnum" 1', letterSpacing: -0.3, wordSpacing: 2, transform: 'scaleX(0.86)', transformOrigin: 'left', whiteSpace: 'nowrap'}}>
          <div>THE COMPLETE</div><div style={{color: OR}}>ERP AI AGENT</div><div>BLUEPRINT</div><div>COURSE 2027</div>
        </div>
        <div style={{marginTop: 10, width: 22, height: 3, background: OR}} />
        <div style={{marginTop: 12, width: 80}}><Lines n={4} gap={7} h={3} /></div>
      </div>
      <div style={{position: 'absolute', right: -40, bottom: -50, width: 130, height: 130, borderRadius: '50%', background: OR}} />
      <div style={{position: 'absolute', right: -14, bottom: -34, width: 70, height: 70, borderRadius: '50%', background: OR2}} />
    </Thumb>
    <Thumb y={309} h={169} n={2}>
      <div style={{padding: '14px 16px'}}>
        <ThumbTitle>Lessons</ThumbTitle>
        <div style={{marginTop: 14, display: 'flex', flexDirection: 'column', gap: 9}}>
          {[62, 58, 52, 60, 46, 56, 50].map((w, i) => (
            <div key={i} style={{display: 'flex', alignItems: 'center', gap: 8}}>
              <div style={{width: 7, height: 7, borderRadius: '50%', background: OR}} />
              <div style={{height: 5, width: w, background: '#D5D5D5'}} />
            </div>
          ))}
        </div>
      </div>
      <div style={{position: 'absolute', right: -36, bottom: -36, width: 100, height: 100, borderRadius: '50%', background: OR}} />
      <div style={{position: 'absolute', right: -10, bottom: -12, width: 48, height: 48, borderRadius: '50%', background: '#FBD9C7'}} />
    </Thumb>
    <Thumb y={521} h={154} n={3}>
      <div style={{padding: '14px 16px'}}><ThumbTitle>ERP Basics</ThumbTitle><div style={{marginTop: 18, width: 82}}><Lines n={4} gap={9} /></div></div>
      <Ico><Target size={48} strokeWidth={2.4} /></Ico>
    </Thumb>
    <Thumb y={718} h={150} n={4}>
      <div style={{padding: '14px 16px'}}><ThumbTitle>Activity Files</ThumbTitle><div style={{marginTop: 18, width: 70}}><Lines n={5} gap={8} /></div></div>
      <Ico><FileSpreadsheet size={50} strokeWidth={2.2} /></Ico>
    </Thumb>
    <Thumb y={912} h={148} n={5}>
      <div style={{padding: '14px 16px'}}><ThumbTitle>Workflows</ThumbTitle><div style={{marginTop: 18, width: 66}}><Lines n={5} gap={8} /></div></div>
      <Ico><Network size={54} strokeWidth={2.4} /></Ico>
    </Thumb>
    <Thumb y={1104} h={156} n={6}>
      <div style={{padding: '14px 16px'}}><ThumbTitle>Checklists</ThumbTitle>
        <div style={{marginTop: 16, display: 'flex', flexDirection: 'column', gap: 10}}>
          {[0, 1, 2].map((i) => (
            <div key={i} style={{display: 'flex', alignItems: 'center', gap: 10}}>
              <CheckSquare size={20} color="#FFFFFF" fill={OR} strokeWidth={2.4} />
              <div style={{height: 5, width: 90, background: '#D5D5D5'}} />
            </div>
          ))}
        </div>
      </div>
    </Thumb>

    {/* ---------- page ---------- */}
    <div style={{position: 'absolute', left: 248, top: 65, width: POST_W - 248, height: POST_H - 65, background: PAGE, overflow: 'hidden'}}>
      {/* decoration (page coords) */}
      <div style={{position: 'absolute', inset: 0, height: 663, overflow: 'hidden'}}>
        <svg width={874} height={663} style={{position: 'absolute', left: 0, top: 0}}>
          {Array.from({length: 13}, (_, i) => (
            <circle key={i} cx={930} cy={330} r={180 + i * 26} fill="none" stroke={OR} strokeOpacity={0.16} strokeWidth={1.2} />
          ))}
        </svg>
        <div style={{position: 'absolute', left: 668, top: 300, width: 560, height: 560, borderRadius: '50%', background: OR}} />
        <div style={{position: 'absolute', left: 782, top: 470, width: 380, height: 380, borderRadius: '50%', background: OR2}} />
        <div style={{position: 'absolute', left: 860, top: 560, width: 240, height: 240, borderRadius: '50%', background: '#FBD3BF'}} />
        <svg width={80} height={40} style={{position: 'absolute', left: 600, top: 620}}>
          {Array.from({length: 12}, (_, i) => <circle key={i} cx={6 + (i % 4) * 18} cy={6 + Math.floor(i / 4) * 13} r={1.6} fill={OR} opacity={0.7} />)}
        </svg>
      </div>

      <div style={{position: 'absolute', left: 38, top: 82, fontFamily: SERIF, fontWeight: 800, fontSize: 58, letterSpacing: -1.5, color: INK}}>
        Agentic <span style={{color: OR}}>SCM</span>
      </div>

      <div style={{position: 'absolute', left: 40, top: 212}}><Title size={78} lh={1.12} /></div>
      <div style={{position: 'absolute', left: 44, top: 580, width: 92, height: 8, background: OR}} />
      <div style={{position: 'absolute', left: 42, top: 606, fontFamily: COND, fontWeight: 600, fontSize: 33, color: INK, letterSpacing: 0.1, whiteSpace: 'nowrap'}}>
        10 videos • 4 hours • 10 activities • 10 quizzes • 0 code
      </div>

      <div style={{position: 'absolute', left: 0, right: 0, top: 663, height: 1.5, background: '#D9D4CD'}} />

      <div style={{position: 'absolute', left: 42, right: 38, top: 682}}>
        {TOC.map((t, i) => (
          <div key={i} style={{display: 'flex', alignItems: 'baseline', height: 36.8, fontFamily: SANS, fontSize: 23.5, color: NAVY}}>
            <div style={{width: 62, color: OR, fontWeight: 500}}>{String(i + 1).padStart(2, '0')}</div>
            <div style={{whiteSpace: 'nowrap'}}>{t}</div>
            <div style={{flex: 1, margin: '0 14px 0 10px', borderBottom: '2.5px dotted #8A8F9A', transform: 'translateY(-5px)'}} />
            <PlayCircle size={22} color={OR} strokeWidth={2.2} style={{transform: 'translateY(4px)'}} />
          </div>
        ))}
      </div>

      <div style={{position: 'absolute', left: 18, right: 22, top: 1163, height: 90, borderRadius: 20, background: OR,
        display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 6px 14px rgba(238,106,54,0.25)'}}>
        <div style={{fontFamily: COND, fontWeight: 700, fontSize: 50, color: '#FFFFFF', letterSpacing: 0.6}}>COMMENT ‘ERP’ TO GET THE LINK</div>
      </div>
    </div>
  </AbsoluteFill>
);
