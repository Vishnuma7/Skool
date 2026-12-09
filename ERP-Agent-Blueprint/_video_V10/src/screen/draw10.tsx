// Video 10 drawn screens (no live equivalent): the activity spreadsheet / brief, the "never put a key in" list,
// the alert email in Sarah's inbox, the Stocky Backups Drive folder, a Loom recording and the Skool post.
// Content = the real course files (V10_Activity_GoLive_Checklist_ROI.xlsx, V10_Activity_Capstone_Brief.docx) and the real
// alert that n8n sent on 1 Dec 2026 (execution 47 -> 48).
import React from 'react';
import {Ban, Camera, ChevronDown, Circle, FileJson, Folder, Grid3x3, Mic, Monitor, MoreVertical, Paperclip,
  Plus, Search, Square, Star, Video} from 'lucide-react';

import {C, INTER} from '../theme';
import {GmailChrome} from './gmail';

/* ------------------------------------------------------------------ spreadsheet */
export type Cell = string | {v: React.ReactNode; k?: 'in' | 'calc' | 'out' | 'head' | 'title' | 'sub' | 'total' | 'ok' | 'issue' | 'must' | 'done' | 'prog' | 'not'; span?: number; bold?: boolean; align?: 'left' | 'right' | 'center'};
const CELL_BG: Record<string, string> = {in: '#FFF7CC', calc: '#DBEAFE', out: '#DCFCE7', head: '#1F2A44', total: '#E2E8F0', ok: '#DCFCE7', issue: '#FEE2E2',
  done: '#DCFCE7', prog: '#FEF3C7', not: '#F1F5F9', must: '#FEE2E2'};
const SHEET_FONT = '"Segoe UI", Inter, Arial, sans-serif';
export const SHEET = {top: 150, rowH: 46, left: 70};
/** A spreadsheet in the browser: file bar, formula bar, column letters, rows, sheet tabs. `hiRow` = row index to tint. */
export const SheetPage: React.FC<{file: string; tabs: string[]; active: string; cols: number[]; rows: Cell[][]; formula?: string; cellRef?: string;
  rowH?: number; hiRow?: number; hiColor?: string; startRow?: number; fontSize?: number}> = ({file, tabs, active, cols, rows, formula = '', cellRef = 'A1',
  rowH = SHEET.rowH, hiRow, hiColor = 'rgba(255,216,77,0.35)', startRow = 1, fontSize = 19}) => {
  const xs = cols.reduce<number[]>((a, w) => [...a, a[a.length - 1] + w], [SHEET.left]);
  return (
    <div style={{position: 'absolute', inset: 0, background: '#fff', fontFamily: SHEET_FONT, color: '#1F2937'}}>
      <div style={{height: 56, background: '#107C41', color: '#fff', display: 'flex', alignItems: 'center', gap: 18, padding: '0 22px', fontSize: 20}}>
        <Grid3x3 size={26} /> <b style={{fontWeight: 600}}>{file}</b> <span style={{opacity: 0.8, fontSize: 16}}>Saved</span>
        <div style={{marginLeft: 'auto', width: 420, height: 34, borderRadius: 6, background: 'rgba(255,255,255,0.18)', display: 'flex', alignItems: 'center', gap: 10, padding: '0 12px', fontSize: 16}}><Search size={18} /> Search</div>
      </div>
      <div style={{height: 40, display: 'flex', alignItems: 'center', gap: 26, padding: '0 22px', fontSize: 17, borderBottom: '1px solid #E5E7EB'}}>
        {['File', 'Home', 'Insert', 'Formulas', 'Data', 'Review', 'View'].map((t, i) => <span key={t} style={{color: i === 1 ? '#107C41' : '#374151', fontWeight: i === 1 ? 700 : 400, borderBottom: i === 1 ? '3px solid #107C41' : undefined, paddingBottom: 4}}>{t}</span>)}
      </div>
      <div style={{height: 46, display: 'flex', alignItems: 'center', borderBottom: '1px solid #E5E7EB', fontSize: 17}}>
        <div style={{width: 110, textAlign: 'center', borderRight: '1px solid #E5E7EB'}}>{cellRef}</div>
        <div style={{padding: '0 16px', color: '#6B7280', fontStyle: 'italic'}}>fx</div>
        <div style={{fontFamily: 'Consolas, monospace', fontSize: 16}}>{formula}</div>
      </div>
      {/* column letters */}
      <div style={{position: 'absolute', top: SHEET.top - 34, left: 0, right: 0, height: 34, background: '#F3F4F6', borderBottom: '1px solid #D1D5DB'}}>
        {cols.map((w, i) => <div key={i} style={{position: 'absolute', left: xs[i], width: w, top: 0, height: 34, lineHeight: '34px', textAlign: 'center', fontSize: 15, color: '#4B5563', borderLeft: '1px solid #D1D5DB'}}>{String.fromCharCode(65 + i)}</div>)}
      </div>
      {/* rows */}
      {rows.map((r, ri) => {
        const y = SHEET.top + ri * rowH;
        let ci = 0;
        return (
          <React.Fragment key={ri}>
            <div style={{position: 'absolute', left: 0, width: SHEET.left, top: y, height: rowH, lineHeight: `${rowH}px`, textAlign: 'center', fontSize: 14, color: '#6B7280', background: '#F3F4F6', borderBottom: '1px solid #E5E7EB'}}>{startRow + ri}</div>
            {hiRow === ri && <div style={{position: 'absolute', left: SHEET.left, right: 0, top: y, height: rowH, background: hiColor}} />}
            {r.map((c0, k) => {
              const c = typeof c0 === 'string' ? {v: c0} : c0;
              const span = c.span ?? 1, x = xs[ci], w = xs[ci + span] - xs[ci]; ci += span;
              const kind = c.k;
              const bg = kind ? CELL_BG[kind] : undefined;
              const head = kind === 'head', title = kind === 'title', sub = kind === 'sub';
              return (
                <div key={k} style={{position: 'absolute', left: x, width: w, top: y, height: rowH, background: bg, borderBottom: '1px solid #E5E7EB', borderLeft: '1px solid #EEF0F3',
                  color: head ? '#fff' : kind === 'out' ? '#166534' : kind === 'issue' || kind === 'must' ? '#991B1B' : '#1F2937',
                  fontSize: title ? 28 : sub ? 16 : fontSize, fontWeight: title || head || c.bold || kind === 'total' || kind === 'out' ? 700 : 400, fontStyle: sub ? 'italic' : undefined,
                  display: 'flex', alignItems: 'center', justifyContent: c.align === 'right' ? 'flex-end' : c.align === 'center' ? 'center' : 'flex-start',
                  padding: '0 12px', overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis'}}>{c.v}</div>
              );
            })}
          </React.Fragment>
        );
      })}
      {/* sheet tabs */}
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 44, background: '#F3F4F6', borderTop: '1px solid #D1D5DB', display: 'flex', alignItems: 'stretch', paddingLeft: 60, fontSize: 16}}>
        {tabs.map((t) => <div key={t} style={{padding: '0 20px', display: 'flex', alignItems: 'center', background: t === active ? '#fff' : undefined, color: t === active ? '#107C41' : '#374151',
          fontWeight: t === active ? 700 : 400, borderBottom: t === active ? '3px solid #107C41' : undefined}}>{t}</div>)}
        <div style={{display: 'flex', alignItems: 'center', padding: '0 14px'}}><Plus size={18} /></div>
      </div>
    </div>
  );
};
/** Page-px centre of a sheet cell (row index within `rows`, column index) for cursor moves. */
export const cellAt = (cols: number[], ri: number, ci: number, rowH = SHEET.rowH) => {
  const x = SHEET.left + cols.slice(0, ci).reduce((a, b) => a + b, 0) + cols[ci] / 2;
  return {x, y: SHEET.top + ri * rowH + rowH / 2};
};
export const XLSX = 'V10_Activity_GoLive_Checklist_ROI.xlsx';
export const XTABS = ['Instructions', 'GoLive_Checklist', 'Monthly_Cost_Estimator', 'ROI_Calculator', 'Weekly_Maintenance', 'One_Page_Pitch'];

/* ------------------------------------------------------------------ document */
const DOC_FONT = 'Calibri, "Segoe UI", Inter, Arial, sans-serif';
export const DocPage: React.FC<{file: string; children: React.ReactNode; scroll?: number}> = ({file, children, scroll = 0}) => (
  <div style={{position: 'absolute', inset: 0, background: '#F3F2F1', fontFamily: DOC_FONT, color: '#1F2937', overflow: 'hidden'}}>
    <div style={{height: 56, background: '#185ABD', color: '#fff', display: 'flex', alignItems: 'center', gap: 16, padding: '0 22px', fontSize: 20, position: 'relative', zIndex: 2}}>
      <b style={{fontWeight: 600}}>W</b> <b style={{fontWeight: 600}}>{file}</b> <span style={{opacity: 0.8, fontSize: 16}}>Saved</span>
    </div>
    <div style={{height: 40, display: 'flex', alignItems: 'center', gap: 26, padding: '0 22px', fontSize: 17, background: '#fff', borderBottom: '1px solid #E5E7EB', position: 'relative', zIndex: 2}}>
      {['File', 'Home', 'Insert', 'Layout', 'References', 'Review', 'View'].map((t, i) => <span key={t} style={{color: i === 1 ? '#185ABD' : '#374151', fontWeight: i === 1 ? 700 : 400}}>{t}</span>)}
    </div>
    <div style={{position: 'absolute', left: 330, width: 1260, top: 120 - scroll, background: '#fff', boxShadow: '0 2px 10px rgba(0,0,0,0.12)', padding: '64px 90px', minHeight: 1600}}>{children}</div>
  </div>
);
export const DocH: React.FC<{children: React.ReactNode; size?: number; color?: string}> = ({children, size = 34, color = '#1F3864'}) => (
  <div style={{fontSize: size, fontWeight: 700, color, margin: '18px 0 12px'}}>{children}</div>
);
export const DocTable: React.FC<{rows: React.ReactNode[][]; widths: number[]; head?: boolean; fontSize?: number; hi?: number}> = ({rows, widths, head = true, fontSize = 20, hi}) => (
  <div style={{border: '1px solid #9CA3AF', marginBottom: 18}}>
    {rows.map((r, i) => (
      <div key={i} style={{display: 'flex', borderTop: i ? '1px solid #D1D5DB' : undefined, background: head && i === 0 ? '#DEEAF6' : hi === i ? 'rgba(255,216,77,0.4)' : '#fff', fontWeight: head && i === 0 ? 700 : 400}}>
        {r.map((c, k) => <div key={k} style={{width: widths[k], padding: '8px 12px', fontSize, borderLeft: k ? '1px solid #D1D5DB' : undefined, minHeight: fontSize * 1.6}}>{c}</div>)}
      </div>
    ))}
  </div>
);

/* ------------------------------------------------------------------ never put a key in */
export const NeverKeys: React.FC<{shown: number}> = ({shown}) => {
  const items = ['Email', 'WhatsApp', 'Slack', 'A screenshot', 'A Google Sheet', 'A prompt', 'A Loom video'];
  return (
    <div style={{position: 'absolute', inset: 0, background: C.paper, fontFamily: INTER, display: 'flex', flexDirection: 'column', alignItems: 'center', paddingTop: 110}}>
      <div style={{fontSize: 58, fontWeight: 800, color: C.navyDeep}}>Never put a key in…</div>
      <div style={{display: 'grid', gridTemplateColumns: 'repeat(2, 560px)', gap: '22px 40px', marginTop: 60}}>
        {items.map((t, i) => (
          <div key={t} style={{opacity: i < shown ? 1 : 0, transform: `translateY(${i < shown ? 0 : 12}px)`, transition: 'none', display: 'flex', alignItems: 'center', gap: 20,
            background: '#fff', borderRadius: 18, padding: '20px 26px', boxShadow: '0 6px 18px rgba(2,6,23,0.08)', fontSize: 34, fontWeight: 700, color: C.navy}}>
            <Ban size={38} color={C.red} /> {t}
          </div>
        ))}
      </div>
      <div style={{marginTop: 56, fontSize: 32, fontWeight: 700, color: C.green, opacity: shown >= items.length ? 1 : 0}}>A key lives in ONE place: n8n Credentials (encrypted).</div>
    </div>
  );
};

/* ------------------------------------------------------------------ "Now money." (review 8 Dec: a graphic instead of the Odoo key screen) */
export const MoneySlide: React.FC<{shown: number}> = ({shown}) => {
  const rows: [string, string, string][] = [
    ['$', 'Pay per question', 'A fraction of a cent for each answer'],
    ['∞', '…unless something loops', 'A confused agent can call tools again and again'],
    ['✓', 'Two guards', 'Spend limit ($20, alert at $10) + Max Iterations (10)'],
  ];
  return (
    <div style={{position: 'absolute', inset: 0, background: C.paper, fontFamily: INTER, display: 'flex', flexDirection: 'column', alignItems: 'center', paddingTop: 110}}>
      <div style={{fontSize: 58, fontWeight: 800, color: C.navyDeep}}>Lock 2: money</div>
      <div style={{display: 'flex', flexDirection: 'column', gap: 26, marginTop: 60, width: 1160}}>
        {rows.map(([ic, t, d], i) => (
          <div key={t} style={{opacity: i < shown ? 1 : 0, transform: `translateY(${i < shown ? 0 : 12}px)`, display: 'flex', alignItems: 'center', gap: 28,
            background: '#fff', borderRadius: 18, padding: '24px 30px', boxShadow: '0 6px 18px rgba(2,6,23,0.08)'}}>
            <div style={{width: 74, height: 74, borderRadius: 37, flex: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 40, fontWeight: 800, color: '#fff',
              background: i === 0 ? C.green : i === 1 ? C.red : C.blue}}>{ic}</div>
            <div><div style={{fontSize: 38, fontWeight: 800, color: C.navy}}>{t}</div><div style={{fontSize: 28, color: '#475569', marginTop: 6}}>{d}</div></div>
          </div>
        ))}
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ alert email (real content of execution 47 -> 48) */
export const ALERT_SUBJECT = 'ALERT: Stocky failed – Stocky – Daily Reorder Check (TEST)';
export const AlertInbox: React.FC<{open: boolean; hover?: boolean}> = ({open, hover}) => (
  <GmailChrome unread={!open}>
    {!open ? (
      <div>
        <div style={{height: 52, display: 'flex', alignItems: 'center', gap: 24, padding: '0 20px', color: '#5F6368', borderBottom: '1px solid #EEE'}}><Square size={18} /> <ChevronDown size={16} /> <MoreVertical size={18} /></div>
        <div style={{display: 'flex', borderBottom: '1px solid #EEE'}}>
          {['Primary', 'Promotions', 'Social'].map((t, i) => <div key={t} style={{width: 250, height: 54, display: 'flex', alignItems: 'center', gap: 14, padding: '0 18px', fontSize: 16, color: i === 0 ? '#0B57D0' : '#5F6368', borderBottom: i === 0 ? '3px solid #0B57D0' : undefined, fontWeight: i === 0 ? 600 : 400}}>{t}</div>)}
        </div>
        <div style={{height: 46, display: 'flex', alignItems: 'center', padding: '0 16px', gap: 14, fontSize: 16, fontWeight: 700, background: hover ? '#F2F6FC' : '#fff', boxShadow: hover ? 'inset 1px 0 0 #dadce0, 0 1px 2px rgba(60,64,67,.3)' : undefined}}>
          <Square size={18} color="#5F6368" /> <Star size={18} color="#5F6368" />
          <span style={{width: 200}}>n8n (Stocky)</span>
          <span style={{color: '#1F1F1F'}}>{ALERT_SUBJECT}</span>
          <span style={{color: '#5F6368', fontWeight: 400, overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis', flex: 1}}>&nbsp;- Stocky hit a problem. Workflow: Stocky – Daily Reorder Check (TEST) Step that failed: Get Products…</span>
          <span style={{marginLeft: 12}}>9:20 AM</span>
        </div>
      </div>
    ) : (
      <div style={{padding: '26px 40px', fontSize: 19}}>
        <div style={{fontSize: 28, fontWeight: 400, marginBottom: 24}}>{ALERT_SUBJECT} <span style={{fontSize: 14, background: '#E8EAED', borderRadius: 4, padding: '2px 8px', marginLeft: 8}}>Inbox</span></div>
        <div style={{display: 'flex', alignItems: 'center', gap: 14, marginBottom: 26}}>
          <div style={{width: 44, height: 44, borderRadius: 22, background: '#EA4B71', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700}}>n</div>
          <div><b>n8n (Stocky)</b><div style={{fontSize: 15, color: '#5F6368'}}>to sarah.mitchell@brightleafsupplies.com</div></div>
          <div style={{marginLeft: 'auto', fontSize: 15, color: '#5F6368'}}>9:20 AM (0 minutes ago)</div>
        </div>
        <div style={{lineHeight: 1.7, fontSize: 21}}>
          <p style={{margin: '0 0 16px'}}><b>Stocky hit a problem.</b></p>
          <p style={{margin: '0 0 16px'}}>Workflow: Stocky – Daily Reorder Check (TEST)<br />Step that failed: <b>Get Products</b><br />Error: <b>Access Denied</b><br />Time: 01 Dec 2026 09:20</p>
          <p style={{margin: '0 0 16px'}}><span style={{color: '#1A73E8', textDecoration: 'underline'}}>Open this run in n8n</span></p>
          <p style={{margin: 0}}>Nothing was ordered in this run. Check the step above, fix, and re-run.</p>
        </div>
      </div>
    )}
  </GmailChrome>
);
/** Inbox row centre (page px). */
export const ALERT_ROW = {x: 900, y: 72 + 52 + 54 + 23};

/* ------------------------------------------------------------------ Google Drive folder "Stocky Backups" */
export const DriveFolder: React.FC<{files: string[]; hi?: number}> = ({files, hi}) => (
  <div style={{position: 'absolute', inset: 0, background: '#F8FAFD', fontFamily: '"Google Sans", Roboto, Inter, Arial, sans-serif', color: '#1F1F1F'}}>
    <div style={{height: 72, display: 'flex', alignItems: 'center', gap: 16, padding: '0 24px'}}>
      <div style={{width: 40, height: 34, background: 'linear-gradient(135deg,#0F9D58 0 33%,#FBBC04 33% 66%,#4285F4 66%)', clipPath: 'polygon(30% 0,70% 0,100% 60%,80% 100%,20% 100%,0 60%)'}} />
      <span style={{fontSize: 24, color: '#444'}}>Drive</span>
      <div style={{marginLeft: 60, width: 720, height: 50, borderRadius: 25, background: '#E9EEF6', display: 'flex', alignItems: 'center', gap: 14, padding: '0 20px', color: '#5F6368', fontSize: 18}}><Search size={20} /> Search in Drive</div>
    </div>
    <div style={{position: 'absolute', top: 96, left: 270, right: 40, bottom: 20, background: '#fff', borderRadius: 18, padding: '24px 30px'}}>
      <div style={{fontSize: 26, marginBottom: 26}}>My Drive › <b style={{fontWeight: 500}}>Stocky Backups</b></div>
      <div style={{display: 'flex', fontSize: 16, color: '#5F6368', padding: '0 14px 10px', borderBottom: '1px solid #E5E7EB'}}><span style={{flex: 1}}>Name</span><span style={{width: 220}}>Owner</span><span style={{width: 220}}>Last modified</span><span style={{width: 120}}>File size</span></div>
      {files.map((f, i) => (
        <div key={f} style={{display: 'flex', alignItems: 'center', fontSize: 18, padding: '14px', borderBottom: '1px solid #F1F3F4', background: hi === i ? '#E8F0FE' : undefined}}>
          <span style={{flex: 1, display: 'flex', alignItems: 'center', gap: 14}}><FileJson size={22} color="#5F6368" /> {f}</span>
          <span style={{width: 220}}>me</span><span style={{width: 220}}>{i === 0 ? '1 Dec 2026' : 'Nov 2026'}</span><span style={{width: 120}}>{i === 0 ? '9 KB' : '8 KB'}</span>
        </div>
      ))}
    </div>
    <div style={{position: 'absolute', top: 96, left: 20, width: 230, fontSize: 17, display: 'flex', flexDirection: 'column', gap: 14}}>
      <div style={{width: 120, height: 54, borderRadius: 16, background: '#fff', boxShadow: '0 1px 3px rgba(0,0,0,.25)', display: 'flex', alignItems: 'center', gap: 10, padding: '0 18px'}}><Plus size={22} /> New</div>
      <div style={{padding: '8px 16px', background: '#C2E7FF', borderRadius: 18, display: 'flex', gap: 12}}><Folder size={20} /> My Drive</div>
    </div>
  </div>
);

/* ------------------------------------------------------------------ Loom recorder (drawn: no account created) */
export const LoomPage: React.FC<{step: 0 | 1 | 2 | 3}> = ({step}) => (
  <div style={{position: 'absolute', inset: 0, background: '#F7F7FB', fontFamily: INTER}}>
    <div style={{height: 70, display: 'flex', alignItems: 'center', padding: '0 30px', gap: 14, background: '#fff', borderBottom: '1px solid #E5E7EB'}}>
      <div style={{width: 34, height: 34, borderRadius: 17, background: '#625DF5'}} /> <b style={{fontSize: 24}}>loom</b>
      <div style={{marginLeft: 'auto', background: '#625DF5', color: '#fff', borderRadius: 10, padding: '10px 18px', fontSize: 18, fontWeight: 700, display: 'flex', gap: 8, alignItems: 'center'}}><Plus size={18} /> New video</div>
    </div>
    {step >= 1 && (
      <div style={{position: 'absolute', right: 30, top: 80, width: 420, background: '#fff', borderRadius: 16, boxShadow: '0 16px 40px rgba(0,0,0,.2)', padding: 22, fontSize: 18}}>
        <div style={{fontWeight: 700, marginBottom: 14}}>Record a video</div>
        {[{I: Monitor, t: 'Screen + Camera', on: true}, {I: Monitor, t: 'Screen only'}, {I: Camera, t: 'Camera only'}].map(({I, t, on}) => (
          <div key={t} style={{display: 'flex', alignItems: 'center', gap: 12, padding: '12px 14px', borderRadius: 10, background: on ? '#EEEDFE' : undefined, color: on ? '#4B47D6' : '#374151', fontWeight: on ? 700 : 400}}><I size={20} /> {t}</div>
        ))}
        <div style={{marginTop: 10, padding: '12px 14px', borderRadius: 10, border: '1px solid #E5E7EB', display: 'flex', gap: 10, alignItems: 'center'}}><Monitor size={18} /> Tab: Stocky – Daily Reorder Check</div>
        <div style={{marginTop: 10, padding: '12px 14px', borderRadius: 10, border: '1px solid #E5E7EB', display: 'flex', gap: 10, alignItems: 'center'}}><Mic size={18} /> Microphone</div>
        <div style={{marginTop: 16, background: step >= 2 ? '#E11D48' : '#625DF5', color: '#fff', textAlign: 'center', borderRadius: 10, padding: 14, fontWeight: 700}}>{step >= 2 ? '● Recording 0:20' : 'Start recording'}</div>
      </div>
    )}
    {step >= 3 && (
      <div style={{position: 'absolute', left: 120, top: 140, width: 1060, background: '#fff', borderRadius: 18, boxShadow: '0 16px 40px rgba(0,0,0,.15)', padding: 26}}>
        <div style={{height: 520, borderRadius: 12, background: '#1F2937', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#9CA3AF', fontSize: 22, position: 'relative'}}>
          <Video size={60} />
          <div style={{position: 'absolute', right: 20, bottom: 20, width: 130, height: 130, borderRadius: 65, background: '#475569', border: '4px solid #fff'}} />
        </div>
        <div style={{display: 'flex', alignItems: 'center', marginTop: 20, fontSize: 22, fontWeight: 700}}>Capstone: Late Shipment Chaser for BrightLeaf
          <div style={{marginLeft: 'auto', background: '#625DF5', color: '#fff', borderRadius: 10, padding: '10px 18px', fontSize: 18}}>Copy link</div>
        </div>
      </div>
    )}
  </div>
);

/* ------------------------------------------------------------------ Skool "Write something" (drawn: nothing posted) */
export const SkoolPost: React.FC<{title: string; body: string; cat: boolean}> = ({title, body, cat}) => (
  <div style={{position: 'absolute', inset: 0, background: '#F8F7F4', fontFamily: 'Roboto, Inter, Arial, sans-serif'}}>
    <div style={{height: 64, background: '#fff', borderBottom: '1px solid #E5E5E5', display: 'flex', alignItems: 'center', padding: '0 380px', gap: 14}}>
      <div style={{width: 40, height: 40, borderRadius: 8, background: '#0B3D2E', color: '#B6F23E', fontSize: 13, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>SCM</div>
      <b style={{fontSize: 20}}>Agentic SCM</b>
    </div>
    <div style={{height: 52, background: '#fff', display: 'flex', alignItems: 'flex-end', gap: 34, padding: '0 380px', fontSize: 18, color: '#666'}}>
      {['Community', 'Classroom', 'Calendar', 'Members', 'Leaderboards', 'About'].map((t, i) => <span key={t} style={{paddingBottom: 10, color: i === 0 ? '#222' : undefined, borderBottom: i === 0 ? '3px solid #222' : undefined}}>{t}</span>)}
    </div>
    <div style={{position: 'absolute', left: 380, top: 150, width: 770, background: '#fff', borderRadius: 12, boxShadow: '0 8px 30px rgba(0,0,0,.12)', padding: 26}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 10, fontSize: 17, color: '#555', marginBottom: 16}}>
        <div style={{width: 34, height: 34, borderRadius: 17, background: '#94A3B8'}} /> <b style={{color: '#222'}}>Sarah Mitchell</b> posting in <b style={{color: '#222'}}>Agentic SCM</b></div>
      <div style={{fontSize: 26, fontWeight: 700, color: title ? '#222' : '#AAA', marginBottom: 14}}>{title || 'Title'}</div>
      <div style={{fontSize: 19, color: body ? '#333' : '#AAA', whiteSpace: 'pre-wrap', minHeight: 150, lineHeight: 1.5}}>{body || 'Write something...'}</div>
      <div style={{display: 'flex', alignItems: 'center', gap: 22, marginTop: 18, color: '#777'}}>
        <Paperclip size={20} /> <Circle size={20} />
        <div style={{display: 'flex', alignItems: 'center', gap: 6, fontSize: 16, color: '#333', fontWeight: 600, border: cat ? '2px solid #F59E0B' : undefined, borderRadius: 8, padding: cat ? '4px 8px' : 0}}>{cat ? 'Capstone' : 'Select a category'} <ChevronDown size={16} /></div>
        <div style={{marginLeft: 'auto', fontSize: 16, fontWeight: 700, color: '#888'}}>CANCEL</div>
        <div style={{fontSize: 16, fontWeight: 700, background: title ? '#F8D481' : '#E5E5E5', color: '#333', borderRadius: 8, padding: '10px 18px'}}>POST</div>
      </div>
    </div>
  </div>
);
