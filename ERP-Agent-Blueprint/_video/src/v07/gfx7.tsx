import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {Archive, Check, ChevronLeft, Clock, Inbox, Menu, MoreVertical, Pencil, Reply, Search, Send, Settings, SlidersHorizontal, Star, StickyNote, Trash2, X} from 'lucide-react';
import {C, INTER} from '../theme';
import {pop, prog} from '../lib/anim';
import {Face} from '../components/Art';

/** The real approval texts Stocky (Claude) wrote in the 28 Nov run (execution 17). */
export const MAILS = {
  oil: {sku: 'BL-1007', name: 'Hydraulic Oil 20L', value: '2646', who: 'harrison',
    body: "Approval needed: 49 x Hydraulic Oil 20L (BL-1007) from Gulf Lubricants ($2,646).\n\nWe have 31 units on hand, which is 9 below the reorder point of 40. At $54 per unit, this order would bring stock to 80 units if approved. This is only a draft request, and nothing has been ordered yet. Sarah, please let me know if you'd like to approve it or change the quantity."},
  boxes: {sku: 'BL-1002', name: 'Corrugated Shipping Box 18x12x10', value: '1547', who: 'sarah',
    body: 'Approval needed: 1,820 x Corrugated Shipping Box 18x12x10 (BL-1002) from PackRight Industries ($1,547).\n\nWe have 1,180 on hand, which is 320 below our reorder point of 1,500. The suggested 1,820 units at $0.85 each would bring stock to about 3,000. This is a draft request only, awaiting your approval.'},
  gloves: {sku: 'BL-1004', name: 'Industrial Safety Gloves (pair)', value: '1872', who: 'sarah',
    body: 'Approval needed: 780 x Industrial Safety Gloves (pair) from SafeHands Co. ($1,872).\n\nWe currently have 420 pairs on hand (BL-1004), which is below our reorder point of 600. The draft is priced at $2.40 per pair. Nothing has been ordered yet, so please let me know if you approve or want a different quantity.'},
  wheels: {sku: 'BL-1005', name: 'Pallet Jack Wheels (set)', value: '1216', who: 'sarah',
    body: 'Approval needed: 32 x Pallet Jack Wheels (set) (BL-1005) from Global Lift Parts ($1,216).\n\nSarah, we have 18 sets on hand, which is 7 below the reorder point of 25. The suggested 32 sets at $38 each would bring stock back above that point. This is only a draft request, so nothing has been ordered yet.'},
} as const;
export type MailKey = keyof typeof MAILS;
const subject = (k: MailKey) => `Approval needed: ${MAILS[k].name} – $${MAILS[k].value}`;
const FONT = '"Google Sans", Roboto, Inter, Arial, sans-serif';
const G = {bg: '#F6F8FC', text: '#1F1F1F', grey: '#5F6368', blue: '#0B57D0'};

/** Gmail-style inbox (look-alike, page coordinates 1920x1080). status: per-mail 'approved' | 'rejected' | undefined. */
export const Inbox7: React.FC<{owner: 'harrison' | 'sarah'; mails: MailKey[]; open?: MailKey | null; status?: Partial<Record<MailKey, 'approved' | 'rejected'>>;
  pressed?: 'approve' | 'reject' | null; done?: boolean; sticky?: number; f?: number}> = ({owner, mails, open, status = {}, pressed, done, sticky = 0, f = 0}) => {
  const addr = owner === 'harrison' ? 'harrison@brightleaf.example' : 'sarah@brightleaf.example';
  const unread = mails.filter((m) => !status[m]).length;
  return (
    <div style={{position: 'absolute', inset: 0, background: G.bg, fontFamily: FONT, color: G.text}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 72, display: 'flex', alignItems: 'center', padding: '0 20px'}}>
        <div style={{width: 48, display: 'flex', justifyContent: 'center'}}><Menu size={26} color={G.grey} /></div>
        <div style={{display: 'flex', alignItems: 'center', gap: 10, width: 220, marginLeft: 8}}>
          <Img src={staticFile('logos/gmail.svg')} style={{width: 40, height: 30, objectFit: 'contain'}} /><span style={{fontSize: 26, color: G.grey}}>Gmail</span>
        </div>
        <div style={{width: 760, height: 52, borderRadius: 26, background: '#E9EEF6', display: 'flex', alignItems: 'center', gap: 18, padding: '0 20px', color: G.grey, fontSize: 19}}>
          <Search size={22} /> <span style={{flex: 1}}>Search mail</span> <SlidersHorizontal size={22} />
        </div>
        <div style={{marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 22, color: G.grey}}>
          <span style={{fontSize: 17}}>{addr}</span>
          <Face name={owner === 'harrison' ? 'harrison' : 'sarah'} size={40} ring="#fff" />
        </div>
      </div>
      <div style={{position: 'absolute', top: 72, left: 0, width: 268, bottom: 0, padding: '6px 8px'}}>
        <div style={{height: 58, width: 148, borderRadius: 16, background: '#C2E7FF', display: 'flex', alignItems: 'center', gap: 14, padding: '0 20px', fontSize: 18, fontWeight: 500, margin: '0 0 14px 8px'}}><Pencil size={22} /> Compose</div>
        {[{I: Inbox, t: 'Inbox', n: unread ? String(unread) : '', on: true}, {I: Star, t: 'Starred'}, {I: Clock, t: 'Snoozed'}, {I: Send, t: 'Sent'}].map((x) => (
          <div key={x.t} style={{height: 36, borderRadius: 18, display: 'flex', alignItems: 'center', gap: 18, padding: '0 14px 0 26px', fontSize: 16, fontWeight: x.on ? 700 : 400, background: x.on ? '#D3E3FD' : 'transparent'}}>
            <x.I size={20} color={G.grey} /><span style={{flex: 1}}>{x.t}</span><span style={{fontSize: 14}}>{x.n}</span>
          </div>
        ))}
      </div>
      <div style={{position: 'absolute', top: 72, left: 268, right: 16, bottom: 16, background: '#fff', borderRadius: 16, overflow: 'hidden'}}>
        {!open ? (
          <div>
            <div style={{height: 52, display: 'flex', alignItems: 'center', gap: 22, padding: '0 22px', color: G.grey, borderBottom: '1px solid #EEF0F3'}}><div style={{width: 18, height: 18, border: '2px solid #9AA0A6', borderRadius: 3}} /><Archive size={20} /><MoreVertical size={20} /></div>
            {mails.map((m) => {
              const st = status[m];
              return (
                <div key={m} style={{height: 56, display: 'flex', alignItems: 'center', gap: 18, padding: '0 22px', borderBottom: '1px solid #EEF0F3', background: st ? '#F2F6FC' : '#fff', fontSize: 17}}>
                  <div style={{width: 18, height: 18, border: '2px solid #9AA0A6', borderRadius: 3}} /><Star size={20} color="#9AA0A6" />
                  <div style={{width: 200, fontWeight: st ? 400 : 700}}>Stocky (n8n)</div>
                  <div style={{flex: 1, overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis'}}>
                    <span style={{fontWeight: st ? 400 : 700}}>{subject(m)}</span><span style={{color: G.grey}}> – {MAILS[m].body.split('\n')[0]}</span>
                  </div>
                  {st && <span style={{fontSize: 14, fontWeight: 700, padding: '3px 10px', borderRadius: 6, color: '#fff', background: st === 'approved' ? C.green : C.red}}>{st === 'approved' ? 'Approved' : 'Rejected'}</span>}
                  <div style={{width: 80, textAlign: 'right', fontWeight: st ? 400 : 700, fontSize: 15}}>8:00 AM</div>
                </div>
              );
            })}
          </div>
        ) : (
          <div style={{padding: '18px 40px'}}>
            <div style={{display: 'flex', alignItems: 'center', gap: 26, color: G.grey, height: 40}}><ChevronLeft size={22} /><Archive size={20} /><Trash2 size={20} /><MoreVertical size={20} /></div>
            <div style={{fontSize: 30, marginTop: 14, marginLeft: 56}}>{subject(open)}</div>
            <div style={{display: 'flex', alignItems: 'center', gap: 14, marginTop: 22}}>
              <div style={{width: 42, height: 42, borderRadius: 21, background: '#EA4B71', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700}}>n</div>
              <div><b style={{fontSize: 17}}>Stocky (n8n)</b> <span style={{color: G.grey, fontSize: 15}}>&lt;sarahs.gmail via n8n&gt;</span><div style={{color: G.grey, fontSize: 15}}>to me</div></div>
              <div style={{marginLeft: 'auto', color: G.grey, fontSize: 15, display: 'flex', alignItems: 'center', gap: 16}}>8:00 AM (0 minutes ago) <Star size={18} /><Reply size={18} /></div>
            </div>
            <div style={{marginLeft: 56, marginTop: 24, fontSize: 20, lineHeight: 1.55, whiteSpace: 'pre-wrap', maxWidth: 1060}}>{MAILS[open].body}</div>
            <div style={{position: 'absolute', left: 96, top: 440, display: 'flex', gap: 18}}>
              <div style={{width: 216, boxSizing: 'border-box', textAlign: 'center', padding: '14px 0', borderRadius: 8, background: '#2E7D32', color: '#fff', fontSize: 19, fontWeight: 600, transform: pressed === 'approve' ? 'scale(0.95)' : undefined, boxShadow: pressed === 'approve' ? '0 0 0 5px #A5D6A7' : undefined}}>Approve draft RFQ</div>
              <div style={{width: 110, boxSizing: 'border-box', textAlign: 'center', padding: '14px 0', borderRadius: 8, background: '#fff', border: '1px solid #DADCE0', color: '#3C4043', fontSize: 19, fontWeight: 600, transform: pressed === 'reject' ? 'scale(0.95)' : undefined, boxShadow: pressed === 'reject' ? '0 0 0 5px #FFCDD2' : undefined}}>Reject</div>
            </div>
            {done && (
              <div style={{position: 'absolute', left: 300, right: 300, top: 640, padding: '22px 28px', borderRadius: 14, background: pressed === 'reject' ? '#F1F3F4' : '#E6F4EA', border: `2px solid ${pressed === 'reject' ? '#BDC1C6' : '#34A853'}`, display: 'flex', alignItems: 'center', gap: 16, fontSize: 22, fontWeight: 600}}>
                {pressed === 'reject' ? <X size={28} color="#5F6368" /> : <Check size={28} color="#188038" />} Thanks! Your response has been recorded.
              </div>
            )}
          </div>
        )}
      </div>
      {sticky > 0 && (
        <div style={{position: 'absolute', right: 70, top: 150, width: 330, padding: '22px 22px 26px', background: '#FFF59D', boxShadow: '0 14px 30px rgba(0,0,0,0.25)', transform: `rotate(2deg) scale(${0.9 + 0.1 * pop(f, sticky)})`, opacity: pop(f, sticky), fontFamily: '"Comic Sans MS", "Marker Felt", cursive', fontSize: 25, color: '#3E2723', lineHeight: 1.35}}>
          <StickyNote size={26} style={{verticalAlign: 'middle'}} /> 500 pairs arriving Thursday from SafeHands (open order)
        </div>
      )}
    </div>
  );
};

/** Overlay drawn on the c09_sarah canvas: completed nodes get green ticks + item counts, the two Gmail nodes "Waiting". rects in page px. */
export const WaitingOverlay: React.FC<{f: number; rects: Record<string, {x: number; y: number; w: number; h: number}>; at: number}> = ({f, rects, at}) => {
  const done = ['Every Morning 8am', 'Get Stock from Odoo', 'Below Reorder Point', 'Calculate Order', 'Find Supplier', 'Stocky Writes Request', 'Anthropic Chat Model', 'Over $2,000?'];
  return (
    <div style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}>
      {done.map((n, i) => {
        const r = rects[n]; if (!r) return null; const p = pop(f, at + i * 7);
        return <React.Fragment key={n}>
          <div style={{position: 'absolute', left: r.x - 2, top: r.y - 2, width: r.w + 4, height: r.h + 4, borderRadius: n === 'Anthropic Chat Model' ? '50%' : 10, border: `3px solid #2DBE7E`, opacity: p}} />
          <div style={{position: 'absolute', left: r.x + r.w - 22, top: r.y + r.h - 22, width: 22, height: 22, borderRadius: 11, background: '#2DBE7E', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: p}}><Check size={15} color="#fff" strokeWidth={3} /></div>
        </React.Fragment>;
      })}
      {['Ask Mr. Harrison', 'Ask Sarah'].map((n, i) => {
        const r = rects[n]; if (!r) return null; const a = at + done.length * 7 + 6; const p = pop(f, a);
        const rot = (f - a) * 6;
        return <React.Fragment key={n}>
          <svg style={{position: 'absolute', left: r.x - 10, top: r.y - 10, opacity: p}} width={r.w + 20} height={r.h + 20}>
            <rect x={4} y={4} width={r.w + 12} height={r.h + 12} rx={14} fill="none" stroke={C.amber} strokeWidth={4} strokeDasharray="24 12" strokeDashoffset={-rot} />
          </svg>
          <div style={{position: 'absolute', left: r.x + r.w + 16, top: r.y + r.h / 2 - 16, padding: '4px 12px', borderRadius: 8, background: C.amber, color: '#fff', fontFamily: INTER, fontSize: 16, fontWeight: 800, opacity: p}}>
            Waiting · {i === 0 ? '1 item' : '3 items'}
          </div>
        </React.Fragment>;
      })}
    </div>
  );
};

/** Traffic-light rule (full graphic). on: frames when each light switches on; active: which is highlighted. */
export const TrafficLight: React.FC<{f: number; on: number[]; stocky?: number}> = ({f, on, stocky = 1e9}) => {
  const L = [{c: '#22C55E', t: 'GREEN = Read', s: 'look at stock, prices, suppliers', who: 'Stocky'},
    {c: C.amber, t: 'AMBER = Draft', s: 'prepare a draft RFQ, after a human approves', who: 'Stocky + human OK'},
    {c: C.red, t: 'RED = Commit', s: 'confirm the PO, send it, approve payment', who: 'Humans only'}];
  return (
    <div style={{display: 'flex', alignItems: 'center', gap: 34, fontFamily: INTER}}>
      <div style={{width: 150, padding: '22px 0', borderRadius: 40, background: '#1E293B', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20}}>
        {L.map((l, i) => { const p = prog(f, on[i], on[i] + 10); return <div key={i} style={{width: 98, height: 98, borderRadius: 49, background: p > 0.05 ? l.c : '#334155', boxShadow: p > 0.05 ? `0 0 ${40 * p}px ${l.c}` : undefined, opacity: 0.35 + 0.65 * p}} />; })}
      </div>
      <div style={{flex: 1}}>
        {L.map((l, i) => (
          <div key={i} style={{padding: '18px 22px', borderRadius: 18, marginBottom: 14, background: `${l.c}18`, borderLeft: `8px solid ${l.c}`, opacity: pop(f, on[i])}}>
            <div style={{fontSize: 34, fontWeight: 800, color: C.navy}}>{l.t}</div>
            <div style={{fontSize: 22, fontWeight: 600, color: C.slate}}>{l.s}</div>
            <div style={{fontSize: 20, fontWeight: 800, color: l.c === C.amber ? '#92400E' : l.c, marginTop: 4, opacity: prog(f, stocky, stocky + 8)}}>{l.who}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

/** Ordering rule explainer (full graphic). */
export const OrderRule: React.FC<{f: number; steps: number[]}> = ({f, steps}) => (
  <AbsoluteFill style={{fontFamily: INTER, alignItems: 'center', justifyContent: 'center', paddingBottom: 110}}>
    <div style={{fontSize: 24, fontWeight: 800, letterSpacing: 4, color: C.hi, textTransform: 'uppercase', opacity: prog(f, 0, 10)}}>Our ordering rule</div>
    <div style={{fontSize: 56, fontWeight: 800, color: C.white, marginTop: 10, opacity: prog(f, 4, 14)}}>Suggested order = Reorder point × 2 − On hand</div>
    <div style={{display: 'flex', gap: 24, marginTop: 44}}>
      {[['Reorder point', '25'], ['× 2', '50'], ['− On hand 18', '32']].map(([a, b], i) => (
        <div key={a} style={{width: 300, padding: '26px 24px', borderRadius: 24, background: i === 2 ? C.greenSoft : C.white, textAlign: 'center', opacity: pop(f, steps[i])}}>
          <div style={{fontSize: 26, fontWeight: 700, color: C.slate}}>{a}</div>
          <div style={{fontSize: 72, fontWeight: 800, color: i === 2 ? C.green : C.navy}}>{b}</div>
          {i === 2 && <div style={{fontSize: 22, fontWeight: 700, color: C.green}}>sets of Pallet Jack Wheels</div>}
        </div>
      ))}
    </div>
    <div style={{display: 'flex', gap: 14, marginTop: 34, opacity: pop(f, steps[3])}}>
      {['ignores pack sizes', 'ignores minimum order qty', 'ignores seasons'].map((t) => <div key={t} style={{padding: '10px 18px', borderRadius: 12, background: 'rgba(255,255,255,0.1)', color: C.white, fontSize: 22, fontWeight: 700}}>{t}</div>)}
      <div style={{padding: '10px 18px', borderRadius: 12, background: C.amberSoft, color: '#92400E', fontSize: 22, fontWeight: 800}}>Week one: predictable beats clever</div>
    </div>
  </AbsoluteFill>
);

/** Calculate Order output (the real values from the run), big and readable. hl: frame each row lights up. */
export const CalcTable: React.FC<{f: number; hl: number[]}> = ({f, hl}) => {
  const rows = [['BL-1002', 'Corrugated Shipping Box 18x12x10', '1,180', '1,500', '0.85', '1,820', '$1,547.00'], ['BL-1004', 'Industrial Safety Gloves (pair)', '420', '600', '2.40', '780', '$1,872.00'],
    ['BL-1005', 'Pallet Jack Wheels (set)', '18', '25', '38.00', '32', '$1,216.00'], ['BL-1007', 'Hydraulic Oil 20L', '31', '40', '54.00', '49', '$2,646.00']];
  const head = ['default_code', 'name', 'qty_available', 'reordering_min_qty', 'standard_price', 'suggested_qty', 'order_value'];
  const cols = '140px 1fr 150px 210px 170px 160px 160px';
  return (
    <AbsoluteFill style={{fontFamily: INTER, alignItems: 'center', justifyContent: 'center', paddingBottom: 110}}>
      <div style={{fontSize: 24, fontWeight: 800, letterSpacing: 4, color: C.hi, textTransform: 'uppercase', opacity: prog(f, 0, 10)}}>Calculate Order · output (4 items)</div>
      <div style={{fontSize: 46, fontWeight: 800, color: C.white, margin: '8px 0 26px', opacity: prog(f, 4, 14)}}>Four orders, worked out by formula</div>
      <div style={{width: 1680, borderRadius: 22, background: C.white, overflow: 'hidden', opacity: pop(f, 2, 14)}}>
        <div style={{display: 'grid', gridTemplateColumns: cols, background: '#F3F4F6', fontSize: 16, fontWeight: 700, color: '#555', fontFamily: 'monospace'}}>
          {head.map((h, i) => <div key={h} style={{padding: '14px 16px', color: i >= 5 ? C.blue : undefined}}>{h}</div>)}
        </div>
        {rows.map((r, j) => {
          const on = pop(f, hl[j], 12) * (j < 3 ? 1 - prog(f, hl[j + 1], hl[j + 1] + 8) : 1);
          return <div key={j} style={{display: 'grid', gridTemplateColumns: cols, fontSize: 25, borderTop: '1px solid #E5E7EB', background: on > 0.01 ? `${C.hi}${Math.round(on * 110).toString(16).padStart(2, '0')}` : undefined}}>
            {r.map((c, k) => <div key={k} style={{padding: '16px 16px', fontWeight: k >= 5 ? 800 : 500, color: k >= 5 ? C.navy : '#333'}}>{c}</div>)}
          </div>;
        })}
      </div>
    </AbsoluteFill>
  );
};
