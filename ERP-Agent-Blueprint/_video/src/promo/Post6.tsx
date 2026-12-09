/** LinkedIn promo image #6: the "Claude Design Complete Guide" layout (title left, product UI right), re-worded for the ERP AI Agent course. CTA lives in the image. */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {loadFont as serif} from '@remotion/google-fonts/PlayfairDisplay';
import {loadFont as inter} from '@remotion/google-fonts/Inter';
import {Boxes, Workflow, UserCheck, Video, Home, BarChart3, Package, ShieldAlert, FileText, Settings, ArrowUp, MessageSquare, AlertTriangle, FileSpreadsheet, Mail, TrendingUp, TrendingDown, Sparkles} from 'lucide-react';

const {fontFamily: SERIF} = serif('normal', {weights: ['800'], subsets: ['latin']});
const {fontFamily: SANS} = inter('normal', {weights: ['400', '500', '600', '700', '800', '900'], subsets: ['latin']});

export const POST6_W = 1500;
export const POST6_H = 1000;

const OR = '#E8622C';
const OR_SOFT = '#FDE7DC';
const INK = '#141414';
const MUTED = '#6E6863';
const LINE = '#ECE6E1';

const Logo: React.FC<{size: number}> = ({size}) => (
  <div style={{fontFamily: SERIF, fontWeight: 800, fontSize: size, color: INK, letterSpacing: -size * 0.02, whiteSpace: 'nowrap'}}>
    Agentic <span style={{color: OR}}>SCM</span>
  </div>
);

const Card: React.FC<{x: number; y: number; w: number; h: number; children: React.ReactNode; z?: number}> = ({x, y, w, h, children, z}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 16, background: 'white', zIndex: z,
    boxShadow: '0 14px 36px rgba(60,30,10,0.13), 0 0 0 1px rgba(0,0,0,0.05)', padding: 18, boxSizing: 'border-box', fontFamily: SANS}}>
    {children}
  </div>
);

const Stat: React.FC<{label: string; value: string; delta: string; up?: boolean}> = ({label, value, delta, up = true}) => (
  <div style={{flex: 1, border: `1px solid ${LINE}`, borderRadius: 10, padding: '10px 12px'}}>
    <div style={{fontSize: 12, color: MUTED, fontWeight: 500}}>{label}</div>
    <div style={{fontSize: 24, fontWeight: 800, color: INK, marginTop: 4, letterSpacing: -0.5}}>{value}</div>
    <div style={{fontSize: 11.5, fontWeight: 600, color: up ? '#2E9E5B' : OR, marginTop: 3, display: 'flex', alignItems: 'center', gap: 3}}>
      {up ? <TrendingUp size={12} /> : <TrendingDown size={12} />}{delta}
    </div>
  </div>
);

export const Post6: React.FC = () => (
  <AbsoluteFill style={{background: '#FDFBF8', overflow: 'hidden'}}>
    {/* soft orange glow, bottom left */}
    <svg width={POST6_W} height={POST6_H} style={{position: 'absolute', inset: 0}}>
      <defs>
        <radialGradient id="g1" cx="0.15" cy="1" r="0.6">
          <stop offset="0" stopColor="#F7B08C" stopOpacity="0.55" />
          <stop offset="1" stopColor="#FDFBF8" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="g2" cx="0.75" cy="0.35" r="0.5">
          <stop offset="0" stopColor="#FDE7DC" stopOpacity="0.8" />
          <stop offset="1" stopColor="#FDFBF8" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width={POST6_W} height={POST6_H} fill="url(#g2)" />
      <rect width={POST6_W} height={POST6_H} fill="url(#g1)" />
    </svg>

    {/* ---------- LEFT ---------- */}
    <div style={{position: 'absolute', left: 64, top: 50}}><Logo size={44} /></div>
    <div style={{position: 'absolute', left: 58, top: 150, fontFamily: SANS, fontWeight: 900, fontSize: 128, lineHeight: 0.98, letterSpacing: -5.5, color: INK}}>
      <div>ERP AI</div>
      <div>Agents</div>
    </div>
    <div style={{position: 'absolute', left: 64, top: 418, fontFamily: SANS, fontWeight: 800, fontSize: 33, letterSpacing: 6, color: OR}}>COMPLETE COURSE</div>
    <div style={{position: 'absolute', left: 66, top: 480, width: 64, height: 4, borderRadius: 2, background: OR}} />
    <div style={{position: 'absolute', left: 64, top: 506, width: 540, fontFamily: SANS, fontWeight: 500, fontSize: 27, lineHeight: 1.38, color: INK}}>
      The definitive course on building AI agents connected to your ERP.
    </div>
    <div style={{position: 'absolute', left: 64, top: 632, display: 'flex', gap: 30}}>
      {([[Workflow, 'NO-CODE', 'BUILD'], [Boxes, 'ERP', 'CONNECTED'], [UserCheck, 'HUMAN', 'APPROVAL'], [Video, 'WEEKLY LIVE', 'SESSIONS']] as [React.FC<any>, string, string][]).map(([Icon, a, b]) => (
        <div key={a} style={{width: 112, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12}}>
          <div style={{width: 66, height: 66, borderRadius: 14, border: `2px solid ${OR}`, background: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
            <Icon size={32} color={OR} strokeWidth={2} />
          </div>
          <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 13.5, letterSpacing: 0.6, color: INK, textAlign: 'center', lineHeight: 1.3}}>{a}<br />{b}</div>
        </div>
      ))}
    </div>

    {/* ---------- RIGHT: agent console window ---------- */}
    <div style={{position: 'absolute', left: 690, top: 46, width: 770, height: 500, borderRadius: 18, background: 'white', overflow: 'hidden',
      boxShadow: '0 22px 50px rgba(60,30,10,0.16), 0 0 0 1px rgba(0,0,0,0.05)', fontFamily: SANS}}>
      {/* title bar */}
      <div style={{height: 46, borderBottom: `1px solid ${LINE}`, display: 'flex', alignItems: 'center', padding: '0 16px', gap: 8}}>
        {['#EC6A5E', '#F4BF4F', '#61C554'].map((c) => <div key={c} style={{width: 11, height: 11, borderRadius: 6, background: c}} />)}
        <div style={{marginLeft: 14, fontSize: 14, fontWeight: 600, color: INK}}>Agent Console</div>
        <div style={{marginLeft: 'auto', fontSize: 12.5, color: MUTED, border: `1px solid ${LINE}`, borderRadius: 8, padding: '4px 10px'}}>This week ▾</div>
        <div style={{fontSize: 12.5, fontWeight: 700, color: 'white', background: OR, borderRadius: 8, padding: '5px 12px'}}>Run agent</div>
      </div>
      <div style={{display: 'flex', height: 454}}>
        {/* sidebar */}
        <div style={{width: 150, borderRight: `1px solid ${LINE}`, padding: '16px 12px', boxSizing: 'border-box'}}>
          <div style={{fontWeight: 800, fontSize: 15, color: INK, marginBottom: 14, display: 'flex', alignItems: 'center', gap: 7}}>
            <div style={{width: 22, height: 22, borderRadius: 6, background: OR, display: 'flex', alignItems: 'center', justifyContent: 'center'}}><Sparkles size={13} color="white" /></div>Stocky
          </div>
          {([[Home, 'Home', true], [Package, 'Inventory'], [FileText, 'Purchase orders'], [ShieldAlert, 'Supplier risk'], [BarChart3, 'Reports'], [Settings, 'Settings']] as [React.FC<any>, string, boolean?][]).map(([Icon, t, on]) => (
            <div key={t} style={{display: 'flex', alignItems: 'center', gap: 8, fontSize: 12.5, fontWeight: on ? 700 : 500, color: on ? OR : '#4A4440',
              background: on ? OR_SOFT : 'transparent', borderRadius: 7, padding: '7px 8px', marginBottom: 3}}>
              <Icon size={14} />{t}
            </div>
          ))}
        </div>
        {/* main */}
        <div style={{flex: 1, padding: '16px 18px', boxSizing: 'border-box'}}>
          <div style={{fontSize: 20, fontWeight: 800, color: INK, letterSpacing: -0.4}}>Good morning, Sarah</div>
          <div style={{fontSize: 12.5, color: MUTED, marginTop: 2}}>Here's what your agent found in the ERP today.</div>
          <div style={{display: 'flex', gap: 10, marginTop: 14}}>
            <Stat label="Items checked" value="1,284" delta="All live" />
            <Stat label="Low stock" value="4" delta="Needs action" up={false} />
            <Stat label="POs drafted" value="3" delta="Awaiting you" />
            <Stat label="Hours saved" value="11.5" delta="This week" />
          </div>
          <div style={{display: 'flex', gap: 12, marginTop: 14}}>
            <div style={{flex: 1.35, border: `1px solid ${LINE}`, borderRadius: 10, padding: 12}}>
              <div style={{fontSize: 13, fontWeight: 700, color: INK}}>Stock vs reorder point</div>
              <svg width={300} height={150} style={{marginTop: 6}}>
                {[30, 70, 110].map((y) => <line key={y} x1={0} x2={300} y1={y} y2={y} stroke="#F1ECE8" />)}
                <line x1={0} x2={300} y1={96} y2={96} stroke={OR} strokeWidth={1.6} strokeDasharray="5 4" />
                <path d="M0 40 C 40 46, 60 62, 90 58 S 150 92, 180 104 S 240 120, 260 112 S 290 70, 300 60" fill="none" stroke="#2F3B52" strokeWidth={2.6} />
                <path d="M0 40 C 40 46, 60 62, 90 58 S 150 92, 180 104 S 240 120, 260 112 S 290 70, 300 60 L 300 150 L 0 150 Z" fill="#2F3B52" opacity={0.06} />
                <circle cx={262} cy={112} r={5} fill={OR} />
                <text x={4} y={90} fontSize={10.5} fill={OR} fontFamily={SANS} fontWeight={600}>reorder point</text>
              </svg>
            </div>
            <div style={{flex: 1, border: `1px solid ${LINE}`, borderRadius: 10, padding: 12}}>
              <div style={{fontSize: 13, fontWeight: 700, color: INK, marginBottom: 8}}>Low stock</div>
              {[['Bolts M8', '120 / 500'], ['Steel sheet 2mm', '40 / 150'], ['Packing tape', '18 / 100'], ['Pallet wrap', '9 / 60']].map(([n, q]) => (
                <div key={n} style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 12, padding: '7px 0', borderBottom: `1px solid ${LINE}`}}>
                  <span style={{display: 'flex', alignItems: 'center', gap: 6, color: INK, fontWeight: 500}}><span style={{width: 7, height: 7, borderRadius: 4, background: OR}} />{n}</span>
                  <span style={{color: MUTED, fontWeight: 600}}>{q}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>

    {/* prompt card, overlapping the window */}
    <Card x={618} y={452} w={404} h={128} z={5}>
      <div style={{display: 'flex', gap: 12}}>
        <div style={{width: 30, height: 30, borderRadius: 8, background: OR, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0}}><Sparkles size={17} color="white" /></div>
        <div style={{fontSize: 15.5, fontWeight: 600, color: INK, lineHeight: 1.35}}>Check stock and draft POs for anything below its reorder point.</div>
      </div>
      <div style={{display: 'flex', gap: 8, marginTop: 12, alignItems: 'center'}}>
        {['Odoo ERP', 'n8n'].map((t) => <div key={t} style={{fontSize: 11.5, fontWeight: 600, color: '#4A4440', border: `1px solid ${LINE}`, borderRadius: 7, padding: '4px 9px'}}>{t}</div>)}
        <div style={{marginLeft: 'auto', width: 32, height: 32, borderRadius: 16, background: OR, display: 'flex', alignItems: 'center', justifyContent: 'center'}}><ArrowUp size={17} color="white" strokeWidth={2.6} /></div>
      </div>
    </Card>

    {/* PO approval */}
    <Card x={700} y={600} w={240} h={226}>
      <div style={{fontSize: 13.5, fontWeight: 800, color: INK}}>Purchase order</div>
      <div style={{fontSize: 11.5, color: MUTED, marginTop: 2}}>PO-1042 · drafted by agent</div>
      {[['Item', 'Bolts M8'], ['Qty', '500'], ['Supplier', 'Supplier A'], ['Total', '$1,240']].map(([k, v]) => (
        <div key={k} style={{display: 'flex', justifyContent: 'space-between', fontSize: 12, marginTop: 9}}>
          <span style={{color: MUTED}}>{k}</span><span style={{fontWeight: 700, color: INK}}>{v}</span>
        </div>
      ))}
      <div style={{display: 'flex', gap: 8, marginTop: 16}}>
        <div style={{flex: 1, textAlign: 'center', fontSize: 12.5, fontWeight: 700, color: 'white', background: OR, borderRadius: 8, padding: '7px 0'}}>Approve</div>
        <div style={{flex: 1, textAlign: 'center', fontSize: 12.5, fontWeight: 700, color: INK, border: `1px solid ${LINE}`, borderRadius: 8, padding: '6px 0'}}>Reject</div>
      </div>
    </Card>

    {/* supplier risk */}
    <Card x={960} y={600} w={240} h={226}>
      <div style={{fontSize: 13.5, fontWeight: 800, color: INK}}>Supplier risk</div>
      <div style={{fontSize: 11.5, color: MUTED, marginTop: 2}}>Flagged from outside data</div>
      {[['Port delay, Shanghai', '#D64545'], ['EUR/USD up 2.1%', '#E39B2D'], ['Storm alert, Rotterdam', '#E39B2D'], ['Supplier B on time', '#2E9E5B']].map(([t, c]) => (
        <div key={t} style={{display: 'flex', alignItems: 'center', gap: 8, fontSize: 12.5, color: INK, fontWeight: 600, marginTop: 12}}>
          <AlertTriangle size={13} color={c} />{t}
        </div>
      ))}
    </Card>

    {/* monday report export */}
    <Card x={1220} y={600} w={240} h={226}>
      <div style={{fontSize: 13.5, fontWeight: 800, color: INK}}>Monday report</div>
      <div style={{fontSize: 11.5, color: MUTED, marginTop: 2}}>Written by the agent, every week</div>
      {([[FileText, 'PDF summary'], [FileSpreadsheet, 'Excel export'], [Mail, 'Emailed to team']] as [React.FC<any>, string][]).map(([Icon, t]) => (
        <div key={t} style={{display: 'flex', alignItems: 'center', gap: 9, marginTop: 11, fontSize: 12.5, fontWeight: 600, color: INK}}>
          <div style={{width: 28, height: 28, borderRadius: 7, background: OR_SOFT, display: 'flex', alignItems: 'center', justifyContent: 'center'}}><Icon size={15} color={OR} /></div>{t}
        </div>
      ))}
    </Card>

    {/* CTA bar */}
    <div style={{position: 'absolute', left: 52, top: 852, width: 1396, height: 104, borderRadius: 26, background: 'linear-gradient(90deg, #EE7440, #D9521E)',
      boxShadow: '0 14px 34px rgba(217,82,30,0.32)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 26}}>
      <MessageSquare size={52} color="white" strokeWidth={2.3} />
      <div style={{fontFamily: SANS, fontWeight: 900, fontSize: 44, color: 'white', letterSpacing: 0.3, display: 'flex', alignItems: 'center', gap: 18, whiteSpace: 'nowrap'}}>
        COMMENT <span style={{background: 'white', color: OR, borderRadius: 12, padding: '0 16px'}}>“ERP”</span> FOR A 7-DAY FREE TRIAL
      </div>
    </div>
  </AbsoluteFill>
);
