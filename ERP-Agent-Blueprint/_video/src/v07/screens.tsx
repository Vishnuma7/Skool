import React from 'react';
import {AlertTriangle, Check, Clock, FileText, Lightbulb, Lock, Mail, ShieldCheck, X} from 'lucide-react';
import {useCurrentFrame} from 'remotion';
import {C, FPS, INTER} from '../theme';
import {pop, prog} from '../lib/anim';
import {vcue, vdur} from './cues';
import {Chip} from '../components/Gfx';
import {Logo} from '../components/Logo';
import {FloatCard, SectionView, StageBox, URL_BAR} from './engine';
import {Crop, FocusCrop, fr, Patch, Patched, PR} from './kit7';
import {Img, staticFile} from 'remotion';
import {SYSTEM_TEXT, PROMPT_TEXT, SUBJECT_TEXT, MESSAGE_TEXT} from './texts7';
import {CalcTable, Inbox7, OrderRule, WaitingOverlay} from './gfx7';
import {PauseCard} from '../v06/gfx6';
import {EXTRA_AFTER} from './timeline';
import caprects from './caprects.json';

type Starts = Record<string, number>;
const mk = (starts: Starts) => ({
  T: (k: string, phrase?: string, nth = 0) => starts[k] + (phrase ? vcue(k, phrase, nth) : 0),
  E: (k: string) => starts[k] + vdur(k),
});
const RECTS = caprects as unknown as Record<string, Record<string, PR>>;
const N8N = 'brightleaf.app.n8n.cloud/workflow/i1AEuJzivkkqhjVf';
const ODOO = 'brightleaf-supplies.odoo.com/odoo';
const card = (body: React.ReactNode, accent?: string) => (f: number) => <FloatCard f={f} x={0} y={0} w={500} accent={accent}>{body}</FloatCard>;
const big = (t: React.ReactNode, sub?: React.ReactNode) => (<><div style={{fontSize: 29, fontWeight: 800, lineHeight: 1.22}}>{t}</div>{sub && <div style={{fontSize: 21, fontWeight: 600, color: C.slate, marginTop: 8, lineHeight: 1.35}}>{sub}</div>}</>);
const kicker = (t: string, c: string = C.blue) => <div style={{fontSize: 19, fontWeight: 800, letterSpacing: 2.5, color: c, textTransform: 'uppercase', marginBottom: 10}}>{t}</div>;
const mono = (t: string) => <span style={{fontFamily: 'monospace', fontWeight: 700, color: C.blue}}>{t}</span>;
/** Panel card with a readable real-screen crop. */
const zoom = (k: string, shot: string, r: PR, hl: {r: PR; at: number; until?: number; color?: string}[] = [], note?: React.ReactNode, accent?: string) => (f: number) => (
  <FloatCard f={f} x={0} y={0} w={500} accent={accent}>
    {kicker(k, accent ?? C.blue)}
    <Crop f={f} shot={shot} r={r} scale={440 / r.w} hl={hl} radius={10} />
    {note && <div style={{fontSize: 21, fontWeight: 700, color: C.slate, marginTop: 12, lineHeight: 1.35}}>{note}</div>}
  </FloatCard>
);
const tipCard = (label: string, body: React.ReactNode, mistake?: boolean) => card(<>
  <div style={{display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10, fontSize: 19, fontWeight: 800, letterSpacing: 2.5, color: mistake ? C.red : C.amber, textTransform: 'uppercase'}}>
    {mistake ? <AlertTriangle size={22} /> : <Lightbulb size={22} />}{label}</div>
  <div style={{fontSize: 23, fontWeight: 700, lineHeight: 1.38}}>{body}</div></>, mistake ? C.red : C.amber);
const R = (shot: string, key: string) => RECTS[shot][key];
/** Paste a region (sx, sy, w, h) of another capture at page position (dx, dy). */
const Piece: React.FC<{shot: string; sx: number; sy: number; w: number; h: number; dx: number; dy: number}> = ({shot, sx, sy, w, h, dx, dy}) => (
  <div style={{position: 'absolute', left: dx, top: dy, width: w, height: h, overflow: 'hidden'}}>
    <Img src={staticFile(`cap07/${shot}.png`)} style={{position: 'absolute', left: -sx, top: -sy, width: 1920, height: 1080}} />
  </div>
);
/** IF node with "Calculate Order" expanded in the input list, so order_value can be dragged (fields pasted from the Find Supplier capture). */
const IfExpanded: React.FC<{dropped: boolean}> = ({dropped}) => (
  <Patched shot="s5_if_ndv">
    <Patch r={{x: 30, y: 290, w: 606, h: 770}} bg="#F5F5F5" />
    <Piece shot="s4_sheets_ndv" sx={30} sy={112} w={440} h={293} dx={30} dy={252} />
    <Piece shot="s5_if_ndv" sx={30} sy={290} w={606} h={170} dx={30} dy={545} />
    {!dropped && <Patch r={{x: 706, y: 152, w: 300, h: 42}} />}
  </Patched>
);
/** n8n-style expression text: {{ ... }} parts shown as green chips, like in the editor. */
const Expr: React.FC<{text: string; size?: number}> = ({text, size = 16}) => (
  <div style={{fontFamily: 'monospace', fontSize: size, lineHeight: 1.5, color: '#1F2937', whiteSpace: 'pre-wrap', wordBreak: 'break-word'}}>
    {text.split(/(\{\{[\s\S]*?\}\})/).map((p, i) => (p.startsWith('{{') ? <span key={i} style={{background: '#DCFCE7', color: '#15803D', borderRadius: 4, padding: '0 2px'}}>{p}</span> : <span key={i}>{p}</span>))}
  </div>
);
/** Full text of a long n8n field (nothing cut off), in a field-style box. */
const FullText = (k: string, label: string, text: string, note?: React.ReactNode, accent?: string, size?: number) => (f: number) => (
  <FloatCard f={f} x={0} y={0} w={500} accent={accent}>
    {kicker(k, accent ?? C.blue)}
    <div style={{fontSize: 17, fontWeight: 700, color: C.slate, marginBottom: 6}}>{label}</div>
    <div style={{padding: '12px 14px', borderRadius: 10, background: '#FFFFFF', border: `3px solid ${C.hi}`, boxShadow: `0 0 0 5px ${C.hi}33`}}><Expr text={text} size={size} /></div>
    {note && <div style={{fontSize: 20, fontWeight: 700, color: C.slate, marginTop: 12, lineHeight: 1.35}}>{note}</div>}
  </FloatCard>
);
const nodeBox = (shot: string, n: string, a: number, b: number, color?: string) => ({shot, key: n, a, b, pad: 10, color});
/** hide the n8n account email shown in Workflow settings ("This workflow can be called by") */
const settingsView = <Patched shot="s2_settings"><Patch r={{x: 864, y: 322, w: 680, h: 32}} style={{display: 'flex', alignItems: 'center', fontFamily: INTER, fontSize: 15.5, color: '#2B2B2B', paddingLeft: 6}}>Workflows created by Sarah Mitchell</Patch></Patched>;
/** NDV param pane rects (page px), measured on the captures */
const P = {
  odoo: {cred: {x: 767, y: 120, w: 387, h: 52}, res: {x: 767, y: 180, w: 387, h: 56}, op: {x: 767, y: 248, w: 387, h: 56}, name: {x: 767, y: 316, w: 387, h: 56}, all: {x: 767, y: 384, w: 387, h: 30}, fields: {x: 767, y: 426, w: 387, h: 60}},
  sched: {interval: {x: 54, y: 266, w: 422, h: 56}, days: {x: 54, y: 332, w: 422, h: 56}, hour: {x: 54, y: 418, w: 422, h: 56}, minute: {x: 54, y: 486, w: 422, h: 54}},
  filter: {c1: {x: 656, y: 150, w: 607, h: 60}, c2: {x: 656, y: 255, w: 607, h: 65}, kept: {x: 1205, y: 112, w: 230, h: 30}},
  set: {f1: {x: 791, y: 232, w: 360, h: 140}, f2: {x: 791, y: 396, w: 360, h: 112}, incl: {x: 767, y: 607, w: 387, h: 34}},
  sheets: {doc: {x: 767, y: 316, w: 387, h: 56}, sheet: {x: 767, y: 384, w: 387, h: 56}, filter: {x: 767, y: 452, w: 387, h: 268}},
  agent: {source: {x: 767, y: 120, w: 387, h: 56}, prompt: {x: 767, y: 188, w: 387, h: 144}, sys: {x: 767, y: 428, w: 387, h: 244}},
  ifc: {cond: {x: 656, y: 120, w: 607, h: 110}},
  gtop: {to: {x: 680, y: 320, w: 400, h: 60}, subj: {x: 680, y: 390, w: 400, h: 92}, msg: {x: 680, y: 498, w: 400, h: 50}, resp: {x: 680, y: 566, w: 400, h: 50}},
  gapp: {type: {x: 770, y: 306, w: 380, h: 46}, ok: {x: 770, y: 374, w: 380, h: 48}, no: {x: 770, y: 512, w: 380, h: 48}, wait: {x: 760, y: 700, w: 400, h: 220}},
  rfq: {vendor: {x: 767, y: 487, w: 387, h: 76}, source: {x: 767, y: 575, w: 387, h: 58}, name: {x: 767, y: 316, w: 387, h: 56}},
  line: {order: {x: 767, y: 487, w: 387, h: 58}, product: {x: 767, y: 557, w: 387, h: 58}, qty: {x: 767, y: 627, w: 387, h: 76}, name: {x: 767, y: 316, w: 387, h: 56}},
  conf: {to: {x: 767, y: 316, w: 387, h: 58}, subj: {x: 767, y: 386, w: 387, h: 76}, msg: {x: 767, y: 542, w: 387, h: 144}},
};
const Q = {sched: {x: 30, y: 230, w: 470, h: 330}};

// ================================================================ S1 Tour of the finished workflow
export const V7S1: React.FC<{starts: Starts}> = ({starts}) => {
  const {T, E} = mk(starts);
  const F = 'c13_full';
  const nb = (n: string, a: number, b: number, c?: string) => nodeBox(F, n, a, b, c);
  return (
    <SectionView tabs={['n8n7']}
      views={[{at: 0, tab: 'n8n7', shot: F, url: N8N, title: 'Stocky – Morning Reorder - n8n'}]}
      boxes={[
        nb('Every Morning 8am', T('S1_02', 'Step one'), E('S1_02') + 0.2),
        nb('Get Stock from Odoo', T('S1_03', 'Then we read'), T('S1_03', 'We keep'), '#22C55E'),
        nb('Below Reorder Point', T('S1_03', 'We keep'), T('S1_03', 'and we calculate')),
        nb('Calculate Order', T('S1_03', 'and we calculate'), E('S1_03') + 0.2),
        nb('Find Supplier', T('S1_04', 'We look up'), T('S1_04', 'and Stocky')),
        nb('Stocky Writes Request', T('S1_04', 'and Stocky'), E('S1_04') + 0.2),
        nb('Anthropic Chat Model', T('S1_04', 'and Stocky'), E('S1_04') + 0.2),
        nb('Over $2,000?', T('S1_05', 'This diamond'), T('S1_05', 'Then the workflow')),
        nb('Ask Mr. Harrison', T('S1_05', 'goes to him') - 0.3, E('S1_05') + 0.2),
        nb('Ask Sarah', T('S1_05', 'goes to Sarah') - 0.3, E('S1_05') + 0.2),
        nb('Approved?', T('S1_06', 'Only if'), T('S1_06', 'do we create')),
        nb('Create Draft RFQ', T('S1_06', 'do we create'), T('S1_06', 'And then Stocky'), C.amber),
        nb('Add Product Line', T('S1_06', 'do we create'), T('S1_06', 'And then Stocky'), C.amber),
        nb('Confirm to Sarah', T('S1_06', 'And then Stocky'), T('S1_06', 'About a dozen')),
      ]}
      keys={[{t: 0.3, x: 1500, y: 800}, {t: starts.S1_02, shot: F, key: 'Every Morning 8am', dy: 60}, {t: starts.S1_03, shot: F, key: 'Get Stock from Odoo', dy: 60},
        {t: starts.S1_04, shot: F, key: 'Stocky Writes Request', dy: 60}, {t: starts.S1_05, shot: F, key: 'Over $2,000?', dy: 60}, {t: starts.S1_06, shot: F, key: 'Approved?', dy: 60},
        {t: T('S1_06', 'do we create'), shot: F, key: 'Create Draft RFQ', dy: 60}, {t: E('S1_06'), x: 1500, y: 850}]}
      overlays={[
        {a: starts.S1_01 + 0.3, b: starts.S1_02 - 0.2, el: card(big('The finished recipe card', 'Read it left to right, like a sentence.'), C.blue)},
        {a: T('S1_02', 'a clock'), b: E('S1_02') + 0.2, el: card(<div style={{display: 'flex', alignItems: 'center', gap: 16}}><Clock size={46} color={C.blue} />{big('The doorbell: 8am, every day')}</div>, C.blue)},
        {a: T('S1_03', "That's green"), b: E('S1_03') + 0.2, el: card(big(<span><span style={{color: '#16A34A'}}>GREEN</span> = Read</span>, 'Get stock → keep the low ones → calculate the order'), '#22C55E')},
        {a: T('S1_04', 'and Stocky'), b: E('S1_04') + 0.2, el: card(<div style={{display: 'flex', alignItems: 'center', gap: 14}}><Logo name="claude_mark" w={40} />{big('Stocky writes the approval request in plain English')}</div>, C.blue)},
        {a: T('S1_05', 'Anything over'), b: E('S1_05') + 0.2, el: card(<>{kicker("Mr. Harrison's rule", C.amber)}{big('Over $2,000 → Mr. Harrison', 'Everything else → Sarah. Then the workflow waits for a click.')}</>, C.amber)},
        {a: T('S1_06', "That's amber"), b: E('S1_06') + 0.3, el: card(<>{kicker('Amber = draft', C.amber)}{big('Only after "Approve": a DRAFT RFQ in Odoo', 'Then Stocky confirms back by email. About a dozen blocks. No code.')}</>, C.amber)},
      ]}
      lowers={[{a: T('S1_06', 'About a dozen'), b: E('S1_06') + 0.8, text: 'Read (green) → Decide → Ask a human → Draft (amber) → Confirm'}]}
    />
  );
};

// ================================================================ S2 Step 1: 8am doorbell + reading stock
export const V7S2: React.FC<{starts: Starts}> = ({starts}) => {
  const {T, E} = mk(starts);
  const toEmpty = T('S2_01', 'and call it') - 0.6, toTyped = T('S2_01', 'Stocky') - 0.1;
  const toSearch = starts.S2_02 + 0.1, toSched = T('S2_02', 'Think of it') - 0.2;
  const toTrig = T('S2_03', "I'll rename") + 0.6;
  const toMenu = T('S2_04', 'Click the three') + 0.1, toSet = T('S2_04', 'Settings') + 0.5, back = E('S2_04') + 0.1;
  const toOdooS = T('S2_05', 'search Odoo') - 0.2, toOdoo = T('S2_05', 'and pick') + 0.4;
  const toOut = T('S2_08', 'Execute step') + 0.5, toCanvas = T('S2_09', 'Rename this') - 0.1;
  const o = (p: string, k = 'S2_06') => fr(starts.S2_06, T(k, p));
  return (
    <SectionView tabs={['n8n7']}
      views={[
        {at: 0, tab: 'n8n7', shot: 's2_overview', url: 'brightleaf.app.n8n.cloud/home/workflows', title: 'Overview - n8n'},
        {at: toEmpty, tab: 'n8n7', shot: 's2_canvas_empty', url: 'brightleaf.app.n8n.cloud/workflow/new', title: 'My workflow - n8n'},
        {at: toTyped, tab: 'n8n7', shot: 's2_name_typed'},
        {at: toSearch, tab: 'n8n7', shot: 's2_trigger_search', url: N8N, title: 'Stocky – Morning Reorder - n8n'},
        {at: toSched, tab: 'n8n7', shot: 's2_sched_ndv'},
        {at: toTrig, tab: 'n8n7', shot: 'c01_trigger'},
        {at: toMenu, tab: 'n8n7', shot: 's2_menu'},
        {at: toSet, tab: 'n8n7', el: settingsView},
        {at: back, tab: 'n8n7', shot: 'c01_trigger'},
        {at: toOdooS, tab: 'n8n7', shot: 'c01_trigger_search'},
        {at: toOdoo, tab: 'n8n7', shot: 's2_odoo_ndv'},
        {at: toOut, tab: 'n8n7', shot: 's2_odoo_out'},
        {at: toCanvas, tab: 'n8n7', shot: 'c02_odoo'},
      ]}
      boxes={[
        {shot: 's2_overview', key: 'create', a: starts.S2_01, b: toEmpty},
        {shot: 's2_name_typed', key: 'name', a: toTyped, b: E('S2_01') + 0.2},
        {shot: 's2_trigger_search', key: 'item', a: toSearch + 0.4, b: toSched, pad: 6},
        {shot: 's2_menu', key: 'settings', a: toMenu + 0.2, b: toSet, pad: 4},
        {shot: 's2_settings', key: 'tz', a: T('S2_04', 'and set'), b: back, pad: 4},
        {shot: 'c01_trigger_search', key: 'item', a: toOdooS + 0.4, b: toOdoo, pad: 6},
      ]}
      keys={[
        {t: 0.3, x: 1500, y: 700},
        {t: toEmpty - 0.1, shot: 's2_overview', key: 'create', click: true},
        {t: toTyped - 0.1, shot: 's2_name_typed', key: 'name', click: true},
        {t: toSched - 0.1, shot: 's2_trigger_search', key: 'item', dx: -80, click: true},
        {t: toTrig - 0.1, x: 1876, y: 45, click: true},
        {t: toMenu - 0.1, x: 370, y: 32, click: true},
        {t: toSet - 0.1, shot: 's2_menu', key: 'settings', click: true},
        {t: T('S2_04', 'and set') + 0.2, x: 1200, y: 385, click: true},
        {t: back - 0.1, x: 1550, y: 181, click: true},
        {t: toOdooS - 0.1, x: 1095, y: 401, click: true},
        {t: toOdoo - 0.1, shot: 'c01_trigger_search', key: 'item', dx: -40, click: true},
        {t: T('S2_06', 'For Resource'), x: 960, y: 208}, {t: T('S2_06', 'Operation'), x: 960, y: 276}, {t: T('S2_06', 'And switch'), x: 785, y: 399, click: true},
        {t: T('S2_07', 'Fields to Include'), x: 960, y: 470, click: true},
        {t: toOut - 0.1, x: 1100, y: 86, click: true},
        {t: toCanvas - 0.1, x: 1876, y: 45, click: true},
        {t: E('S2_09'), x: 1500, y: 860},
      ]}
      overlays={[
        {a: T('S2_01', 'Naming'), b: E('S2_01') + 0.2, el: card(big('Name it clearly, now', 'Saves a headache when you have fifteen workflows.'), C.blue)},
        {a: toSched + 0.3, b: starts.S2_03 - 0.1, el: card(<div style={{display: 'flex', alignItems: 'center', gap: 16}}><Clock size={46} color={C.blue} />{big('Schedule Trigger = an alarm clock for the recipe card')}</div>, C.blue)},
        {a: starts.S2_03, b: toTrig - 0.1, el: zoom('Every day at 8am', 's2_sched_ndv', Q.sched, [
          {r: P.sched.interval, at: 4, until: fr(starts.S2_03, T('S2_03', 'Days between'))}, {r: P.sched.days, at: fr(starts.S2_03, T('S2_03', 'Days between')), until: fr(starts.S2_03, T('S2_03', 'Trigger at hour'))},
          {r: P.sched.hour, at: fr(starts.S2_03, T('S2_03', 'Trigger at hour')), until: fr(starts.S2_03, T('S2_03', 'Minute'))}, {r: P.sched.minute, at: fr(starts.S2_03, T('S2_03', 'Minute'))}])},
        {a: toTrig + 0.3, b: E('S2_03') + 0.2, el: card(big('"Every Morning 8am"', 'Read the canvas like a sentence.'), C.blue)},
        {a: toSet + 0.3, b: back, el: tipCard('Beginner mistake', <>Forgetting the timezone. "8am" could mean 8am UTC, which is <b>3am in Columbus</b>. Set the workflow to your warehouse's timezone.</>, true)},
        {a: toOdoo + 0.2, b: starts.S2_06 - 0.1, el: zoom('Credential from Video 5', 's2_odoo_ndv', {x: 760, y: 112, w: 400, h: 64}, [{r: P.odoo.cred, at: 4}], <><Lock size={20} style={{verticalAlign: 'middle'}} /> The hotel key card: it opens only the doors we gave it.</>)},
        {a: starts.S2_06, b: E('S2_06') + 0.2, el: zoom('Which drawer', 's2_odoo_ndv', {x: 760, y: 172, w: 400, h: 250}, [
          {r: P.odoo.res, at: o('For Resource'), until: o('Then in the')}, {r: P.odoo.name, at: o('Then in the'), until: o('Operation')}, {r: P.odoo.op, at: o('Operation'), until: o('And switch')}, {r: P.odoo.all, at: o('And switch')}],
          <>{mono('product.product')} = every item you stock</>)},
        {a: starts.S2_07, b: E('S2_07') + 0.2, el: (f) => (
          <FloatCard f={f} x={0} y={0} w={500}>
            {kicker('Fields to Include: only five')}
            <Crop f={f} shot="s2_odoo_ndv" r={{x: 760, y: 464, w: 400, h: 74}} scale={1.1} radius={10} hl={[{r: {x: 767, y: 472, w: 387, h: 60}, at: 4}]} />
            {[['default_code', 'Internal Reference (SKU)', 'Internal'], ['name', 'Name', 'Name'], ['qty_available', 'Quantity On Hand', 'Quantity On'], ['reordering_min_qty', 'Min = reorder point', 'Min'], ['standard_price', 'Cost', 'And Cost']].map(([a, b, p]) => (
              <div key={a} style={{display: 'flex', justifyContent: 'space-between', gap: 10, fontSize: 19, fontWeight: 700, marginTop: 8, opacity: pop(f, fr(starts.S2_07, T('S2_07', p)))}}>{mono(a)}<span style={{color: C.slate}}>{b}</span></div>))}
          </FloatCard>)},
        {a: toCanvas + 0.3, b: E('S2_09') + 0.4, el: tipCard('Pro tip', <>Min shows 0? That product has no reordering rule yet. Add one in Odoo: Inventory → Products → Min/Max. <b>No rule, no reorder.</b></>)},
      ]}
      lowers={[{a: starts.S2_09, b: toCanvas - 0.2, text: 'Each row = one "labelled shopping list" (JSON) for one product'}]}
      full={[
        {a: toOut + 0.5, b: E('S2_08') + 0.2, el: (f) => {
          const r = (p: string) => fr(toOut + 0.5, T('S2_08', p));
          const row = (y: number, h: number) => ({x: 1186, y, w: 700, h});
          return <FocusCrop f={f} kicker="Get Stock from Odoo · Table" title="10 products, straight from Odoo" shot="s2_odoo_out" r={{x: 1180, y: 140, w: 712, h: 470}} scale={1.75}
            hl={[{r: row(218, 44), at: r('BL-1002')}, {r: row(308, 44), at: r('BL-1004')}, {r: row(353, 44), at: r('BL-1005')}, {r: row(442, 28), at: r('BL-1007')}]} />;
        }},
      ]}
    />
  );
};

// ================================================================ S3 Step 2: filter + calculate
export const V7S3: React.FC<{starts: Starts}> = ({starts}) => {
  const {T, E} = mk(starts);
  const toSearch = T('S3_01', 'For that') - 0.2, toFilter = T('S3_01', 'Think of it') - 0.1;
  const toSetS = starts.S3_05 + 0.2, toSet = T('S3_05', 'and call it') + 0.2;
  const q = starts.S3_10q, qEnd = E('S3_10q') + EXTRA_AFTER.S3_10q;
  const c = (k: string, p: string) => fr(starts[k], T(k, p));
  const drop1 = T('S3_02', 'into the first') + 0.3, drop2 = T('S3_02', 'into the second') + 0.3;
  return (
    <SectionView tabs={['n8n7']}
      drags={[{a: T('S3_02', 'I drag'), b: drop1, from: {x: 150, y: 262}, to: {x: 830, y: 166}, label: 'qty_available'},
        {a: T('S3_02', 'And I drag'), b: drop2, from: {x: 170, y: 294}, to: {x: 830, y: 197}, label: 'reordering_min_qty'}]}
      views={[
        {at: 0, tab: 'n8n7', shot: 'c02_odoo', url: N8N, title: 'Stocky – Morning Reorder - n8n'},
        {at: toSearch, tab: 'n8n7', shot: 'c02_odoo_search'},
        {at: toFilter, tab: 'n8n7', el: <Patched shot="s3_filter_ndv"><Patch r={{x: 708, y: 153, w: 228, h: 26}} /><Patch r={{x: 708, y: 185, w: 228, h: 26}} /></Patched>},
        {at: drop1, tab: 'n8n7', el: <Patched shot="s3_filter_ndv"><Patch r={{x: 708, y: 185, w: 228, h: 26}} /></Patched>},
        {at: drop2, tab: 'n8n7', shot: 's3_filter_ndv'},
        {at: toSetS - 0.9, tab: 'n8n7', shot: 'c03_filter'},
        {at: toSetS, tab: 'n8n7', shot: 'c03_filter_search'},
        {at: toSet, tab: 'n8n7', shot: 's3_set_ndv'},
      ]}
      boxes={[
        {shot: 'c02_odoo_search', key: 'item', a: toSearch + 0.3, b: toFilter, pad: 6},
        {shot: 'c03_filter_search', key: 'item', a: toSetS + 0.3, b: toSet, pad: 6},
      ]}
      keys={[
        {t: 0.3, x: 1500, y: 700}, {t: toSearch - 0.1, x: 1212, y: 402, click: true}, {t: toFilter - 0.1, shot: 'c02_odoo_search', key: 'item', dx: -40, click: true},
        {t: starts.S3_03 + 0.2, x: 740, y: 344, click: true},
        {t: starts.S3_04, x: 1210, y: 86, click: true},
        {t: toSetS - 1.0, x: 1876, y: 45, click: true}, {t: toSetS - 0.1, x: 1332, y: 402, click: true}, {t: toSet - 0.1, shot: 'c03_filter_search', key: 'item', dx: -40, click: true},
        {t: T('S3_05', 'And switch') + 0.3, x: 785, y: 705, click: true},
        {t: starts.S3_07 + 0.3, x: 900, y: 360, click: true}, {t: starts.S3_08 + 0.3, x: 900, y: 512, click: true},
        {t: starts.S3_09, x: 1100, y: 86, click: true}, {t: E('S3_09'), x: 1500, y: 860},
      ]}
      overlays={[
        {a: toFilter + 0.3, b: starts.S3_02 - 0.1, el: card(big('Filter = a sieve', 'Only the rows that match your rule fall through.'), C.blue)},
        {a: starts.S3_02, b: E('S3_03') + 0.2, el: zoom('The rule', 's3_filter_ndv', {x: 650, y: 140, w: 620, h: 190}, [
          {r: P.filter.c1, at: c('S3_02', 'I drag')}, {r: P.filter.c2, at: c('S3_02', 'I drag') + fr(starts.S3_02, starts.S3_03)}],
          <>Keep a product if <b>on hand &lt; reorder point</b>, and the reorder point is above 0.<br /><span style={{fontFamily: 'monospace'}}>=on_hand&lt;reorder_point</span> in Excel</>)},
        {a: starts.S3_04, b: E('S3_04') + 0.2, el: (f) => (
          <FloatCard f={f} x={0} y={0} w={500} accent={C.green}>
            {kicker('Kept 4 · Discarded 6', C.green)}
            <Crop f={f} shot="s3_filter_ndv" r={{x: 1262, y: 96, w: 300, h: 60}} scale={1.45} radius={10} hl={[{r: {x: 1284, y: 106, w: 112, h: 40}, at: 6, color: C.green}]} />
            <div style={{display: 'flex', gap: 12, marginTop: 16, opacity: pop(f, c('S3_04', 'Now you could'))}}>
              <div style={{flex: 1, padding: '12px 14px', borderRadius: 14, background: '#F1F5F9', fontSize: 19, fontWeight: 700}}>IF<div style={{color: C.slate, fontWeight: 600}}>two exits: true / false</div></div>
              <div style={{flex: 1, padding: '12px 14px', borderRadius: 14, background: C.blueSoft, fontSize: 19, fontWeight: 700}}>Filter<div style={{color: C.blue, fontWeight: 600}}>one exit, drops the rest</div></div>
            </div>
          </FloatCard>)},
        {a: toSet + 0.3, b: starts.S3_06 - 0.1, el: zoom('Edit Fields = new columns', 's3_set_ndv', {x: 760, y: 600, w: 400, h: 110}, [{r: P.set.incl, at: c('S3_05', 'And switch')}], 'Include Other Input Fields keeps the name and SKU.')},
        {a: starts.S3_07, b: E('S3_08') + 0.2, el: zoom('Two formulas', 's3_set_ndv', {x: 770, y: 222, w: 390, h: 296}, [
          {r: P.set.f1, at: 4, until: fr(starts.S3_07, starts.S3_08)}, {r: P.set.f2, at: fr(starts.S3_07, starts.S3_08)}],
          <>{mono('{{ }}')} = "this is a formula", like = in Excel</>)},
        {a: T('S3_09', 'Check my'), b: E('S3_09') + 0.3, el: tipCard('Pro tip', <>Let the calculator do the maths and the brain do the words. An AI model can slip on arithmetic; an Edit Fields formula never does.</>)},
      ]}
      full={[
        {a: starts.S3_06 - 0.1, b: E('S3_06') + 0.2, el: (f) => <OrderRule f={f} steps={[c('S3_06', 'For Pallet'), c('S3_06', 'Twice that'), c('S3_06', 'So we order'), c('S3_06', 'Is it perfect')]} />},
        {a: starts.S3_09 + 0.5, b: T('S3_09', 'Check my') - 0.2, el: (f) => {
          const r = (p: string) => fr(starts.S3_09 + 0.5, T('S3_09', p));
          return <CalcTable f={f} hl={[r('Shipping boxes'), r('Safety gloves'), r('Pallet Jack'), r('And Hydraulic')]} />;
        }},
        {a: q - 0.1, b: qEnd, el: (f) => <PauseCard f={f} total={fr(q - 0.1, qEnd)} question="The Hydraulic Oil order is $2,646. Who at BrightLeaf should approve that, and why?"
          hintAt={fr(q - 0.1, T('S3_10q', 'Pause and decide'))} hint={<div style={{display: 'flex', gap: 12}}>{['Sarah?', 'Mr. Harrison?', 'Nobody, just send it?'].map((t) => <Chip key={t} size={28} bg="rgba(255,255,255,0.12)" color={C.white}>{t}</Chip>)}</div>} />},
      ]}
    />
  );
};

// ================================================================ S4 Step 3: supplier + Stocky writes the request
export const V7S4: React.FC<{starts: Starts}> = ({starts}) => {
  const {T, E} = mk(starts);
  const toGlp = T('S4_01', 'click Global') + 0.5, idOn = T('S4_01', 'The number');
  const toSheet = starts.S4_02 + 0.1;
  const toSearch = starts.S4_03 + 0.2, toNdv = T('S4_03', 'and choose') + 0.6;
  const toAgS = starts.S4_05 + 0.3, toAg = T('S4_05', 'Add an AI') + 1.0, toOut = starts.S4_08 - 0.6;
  const c = (k: string, p: string) => fr(starts[k], T(k, p));
  const dropV = T('S4_03', 'So for each') - 0.2;
  const URL = (t: number) => (t >= idOn ? <span>{ODOO}/contacts/<b style={{color: C.navy, background: `${C.hi}88`, padding: '0 4px', borderRadius: 4}}>12</b></span> : `${ODOO}/contacts/12`);
  return (
    <SectionView tabs={['odoo7', 'sheet7', 'n8n7']}
      drags={[{a: T('S4_03', 'drag in'), b: dropV, from: {x: 150, y: 198}, to: {x: 900, y: 630}, label: 'default_code'}]}
      views={[
        {at: 0, tab: 'odoo7', shot: 'o_contacts', url: `${ODOO}/contacts`, title: 'Contacts - Odoo'},
        {at: toGlp, tab: 'odoo7', shot: 'o_glp', url: URL, title: 'Global Lift Parts - Odoo'},
        {at: toSheet, tab: 'sheet7', shot: 's4_sheet_map', title: 'BrightLeaf - Google Sheets'},
        {at: toSearch, tab: 'n8n7', shot: 'c04_calc_search', url: N8N, title: 'Stocky – Morning Reorder - n8n'},
        {at: toNdv, tab: 'n8n7', el: <Patched shot="s4_sheets_ndv"><Patch r={{x: 806, y: 618, w: 200, h: 26}} /><Patch r={{x: 776, y: 647, w: 90, h: 22}} /></Patched>},
        {at: dropV, tab: 'n8n7', shot: 's4_sheets_ndv'},
        {at: toAgS - 0.9, tab: 'n8n7', shot: 'c05_sheets'},
        {at: toAgS, tab: 'n8n7', shot: 'c05_sheets_search'},
        {at: toAg, tab: 'n8n7', shot: 's4_agent_ndv'},
        {at: toOut, tab: 'n8n7', shot: 's4_agent_out'},
      ]}
      boxes={[
        {shot: 'o_contacts', key: 'glp', a: T('S4_01', 'Open Contacts') + 0.3, b: toGlp, pad: 2, radius: 8},
        {shot: 's4_sheet_map', key: 'hdr', a: T('S4_02', 'Three columns'), b: T('S4_02', 'Ten rows'), pad: 2, radius: 6},
        {shot: 's4_sheet_map', key: 'ids', a: T('S4_02', 'Odoo Vendor'), b: E('S4_02') + 0.2, pad: 2, radius: 6},
        {shot: 's4_sheet_map', key: 'glp', a: T('S4_02', 'Ten rows'), b: E('S4_02') + 0.2, pad: 2, radius: 6, color: C.green},
        {shot: 'c04_calc_search', key: 'item', a: toSearch + 0.3, b: toNdv, pad: 6},
        {shot: 'c05_sheets_search', key: 'item', a: toAgS + 0.3, b: toAg, pad: 6},
      ]}
      keys={[
        {t: 0.3, x: 1500, y: 700}, {t: toGlp - 0.1, shot: 'o_contacts', key: 'glp', click: true}, {t: idOn, x: 600, y: -40},
        {t: toSheet - 0.1, tab: 'sheet7', click: true}, {t: toSheet + 1.2, x: 612, y: 1054, click: true},
        {t: toSearch - 0.1, tab: 'n8n7', click: true}, {t: toNdv - 0.1, shot: 'c04_calc_search', key: 'item', dx: -60, click: true},
        {t: T('S4_03', 'Under Filters'), x: 960, y: 700},         {t: starts.S4_04, x: 1100, y: 86, click: true},
        {t: toAgS - 1.0, x: 1876, y: 45, click: true}, {t: toAgS - 0.1, x: 1572, y: 402, click: true}, {t: toAg - 0.1, shot: 'c05_sheets_search', key: 'item', dx: -60, click: true},
        {t: starts.S4_06, x: 960, y: 260}, {t: starts.S4_07, x: 960, y: 550},
        {t: toOut - 0.1, x: 1100, y: 86, click: true}, {t: E('S4_08'), x: 1500, y: 860},
      ]}
      overlays={[
        {a: starts.S4_01 + 0.3, b: toGlp, el: card(big('Odoo knows suppliers by a number', 'Like an employee badge number. Here is how to find it.'), C.blue)},
        {a: toGlp + 0.3, b: E('S4_01') + 0.3, el: card(<>{kicker('Vendor ID', C.amber)}{big(<>The number at the end of the address: <span style={{color: C.blue}}>12</span></>, 'Yours will be different, and that is fine.')}</>, C.amber)},
        {a: T('S4_02', 'This is our'), b: E('S4_02') + 0.3, el: card(big('"Who do we buy this from?"', 'Supplier Map: SKU → Supplier → Odoo Vendor ID. Ten rows, typed once.'), C.green)},
        {a: toNdv + 0.3, b: starts.S4_04 - 0.1, el: zoom('Get row(s) in sheet', 's4_sheets_ndv', {x: 760, y: 308, w: 400, h: 420}, [
          {r: P.sheets.doc, at: c('S4_03', 'Pick our')}, {r: P.sheets.sheet, at: c('S4_03', 'and the Supplier')}, {r: P.sheets.filter, at: c('S4_03', 'Under Filters')}], 'Exactly like a VLOOKUP, for each low product.')},
        {a: starts.S4_04, b: E('S4_04') + 0.6, el: zoom('Four suppliers found', 's4_sheets_ndv', {x: 1180, y: 202, w: 700, h: 156}, [{r: {x: 1184, y: 242, w: 670, h: 112}, at: 6, color: C.green}], 'PackRight · SafeHands · Global Lift · Gulf, each with its Odoo Vendor ID')},
        {a: toAg + 0.2, b: starts.S4_06 - 0.1, el: zoom('Stocky Writes Request', 's4_agent_ndv', {x: 760, y: 112, w: 400, h: 70}, [{r: P.agent.source, at: c('S4_05', 'so set')}], <><Logo name="claude_mark" w={22} style={{verticalAlign: 'middle'}} /> Claude chat model: the intern's brain, like Video 6</>)},
        {a: starts.S4_06, b: E('S4_06') + 0.2, el: FullText('The brief (facts dragged in)', 'Prompt (User Message)', PROMPT_TEXT, 'Product · SKU · on hand · reorder point · quantity · unit cost · value · supplier', undefined, 15)},
        {a: starts.S4_07, b: E('S4_07') + 0.3, el: (f) => (
          <FloatCard f={f} x={0} y={0} w={500} accent={C.amber}>
            {kicker('The rulebook (system message)', C.amber)}
            <div style={{fontSize: 17, fontWeight: 700, color: C.slate, marginBottom: 6}}>System Message</div>
            <div style={{padding: '12px 14px', borderRadius: 10, background: '#FFFFFF', border: `3px solid ${C.hi}`, boxShadow: `0 0 0 5px ${C.hi}33`}}><Expr text={SYSTEM_TEXT} size={15} /></div>
            <div style={{display: 'flex', alignItems: 'center', gap: 10, marginTop: 14, padding: '10px 14px', borderRadius: 12, background: C.amberSoft, fontSize: 20, fontWeight: 800, color: '#92400E', opacity: pop(f, c('S4_07', 'guardrail three'))}}>
              <ShieldCheck size={24} /> Guardrail 3: "CHECK THIS FIRST:" if qty &gt; 3× reorder point or value &gt; $5,000</div>
          </FloatCard>)},
      ]}
      full={[
        {a: starts.S4_08 + 0.1, b: E('S4_08') + 0.3, el: (f) => <FocusCrop f={f} kicker="Stocky Writes Request · Output" title="Written by Stocky (Claude), real run" shot="s4_agent_out" r={{x: 1182, y: 170, w: 712, h: 260}} scale={1.75}
          hl={[{r: {x: 1186, y: 364, w: 704, h: 58}, at: 8}]} />},
      ]}
    />
  );
};

// ================================================================ S5 Step 4: Mr. Harrison's rule + approval emails
export const V7S5: React.FC<{starts: Starts}> = ({starts}) => {
  const {T, E} = mk(starts);
  const toIfS = starts.S5_01 + 0.2, toIf = T('S5_01', 'and call it') + 0.3;
  const toGS = starts.S5_02 + 0.2, toG = T('S5_02', 'and choose') + 0.6;
  const toApp = T('S5_03', 'Response type') - 0.2;
  const toH = starts.S5_05 + 0.2, toS = T('S5_05', 'call it') + 0.2;
  const run = T('S5_06', 'Execute workflow') + 0.3;
  const hIn = starts.S5_07 + 0.1, hOpen = T('S5_07', 'The Hydraulic') - 0.1, hClick = T('S5_07', 'and clicks') + 0.4;
  const sIn = starts.S5_08 + 0.1, sBox = T('S5_08', 'Shipping boxes'), sWh = T('S5_08', 'Pallet Jack') + 0.4, sGl = T('S5_08', 'Safety gloves'), sRej = T('S5_08', 'she rejects') + 0.3, sList = T('S5_08', 'This right here');
  const c = (k: string, p: string) => fr(starts[k], T(k, p));
  const dropIf = T('S5_01', 'is greater') - 0.2;
  const wf = <Patched shot="c09_sarah"><WFLive at={run} /></Patched>;
  return (
    <SectionView tabs={['n8n7', 'harrison7', 'sarah7']}
      drags={[{a: T('S5_01', 'Drag in'), b: dropIf, from: {x: 146, y: 530}, to: {x: 850, y: 166}, label: 'order_value'}]}
      views={[
        {at: 0, tab: 'n8n7', shot: 'c06_agent', url: N8N, title: 'Stocky – Morning Reorder - n8n'},
        {at: toIfS, tab: 'n8n7', shot: 'c06_agent_search'},
        {at: toIf, tab: 'n8n7', el: <IfExpanded dropped={false} />},
        {at: dropIf, tab: 'n8n7', el: <IfExpanded dropped />},
        {at: toGS - 0.9, tab: 'n8n7', shot: 'c07_if'},
        {at: toGS, tab: 'n8n7', shot: 'c07_if_search'},
        {at: toG, tab: 'n8n7', shot: 's5_gmail_top'},
        {at: toApp, tab: 'n8n7', shot: 's5_gmail_approval'},
        {at: toH, tab: 'n8n7', shot: 'c08_harrison'},
        {at: toS, tab: 'n8n7', shot: 'c09_sarah'},
        {at: run, tab: 'n8n7', el: wf},
        {at: hIn, tab: 'harrison7', el: <Inbox7 owner="harrison" mails={['oil']} />, title: 'Inbox (1) - harrison@brightleaf.example'},
        {at: hOpen, tab: 'harrison7', el: <Inbox7 owner="harrison" mails={['oil']} open="oil" />},
        {at: hClick, tab: 'harrison7', el: <Inbox7 owner="harrison" mails={['oil']} open="oil" pressed="approve" done />},
        {at: sIn, tab: 'sarah7', el: <Inbox7 owner="sarah" mails={['boxes', 'gloves', 'wheels']} />, title: 'Inbox (3) - sarah@brightleaf.example'},
        {at: sBox, tab: 'sarah7', el: <Inbox7 owner="sarah" mails={['boxes', 'gloves', 'wheels']} open="boxes" pressed="approve" done />},
        {at: sWh, tab: 'sarah7', el: <Inbox7 owner="sarah" mails={['boxes', 'gloves', 'wheels']} open="wheels" pressed="approve" done />},
        {at: sGl, tab: 'sarah7', el: <StickyInbox at={sGl} rej={sRej} />},
        {at: sList, tab: 'sarah7', el: <Inbox7 owner="sarah" mails={['boxes', 'gloves', 'wheels']} status={{boxes: 'approved', gloves: 'rejected', wheels: 'approved'}} />, title: 'Inbox - sarah@brightleaf.example'},
      ]}
      boxes={[
        {shot: 'c07_if_search', key: 'item', a: toGS + 0.4, b: toG, pad: 6},
        nodeBox('c09_sarah', 'Ask Sarah', toS, toS + 2.2),
      ]}
      keys={[
        {t: 0.3, x: 1500, y: 700}, {t: toIfS - 0.1, x: 1737, y: 298, click: true}, {t: toIf - 0.1, x: 1640, y: 262, click: true},
        {t: toGS - 1.0, x: 1876, y: 45, click: true}, {t: toGS - 0.1, x: 464, y: 620, click: true}, {t: toG - 0.1, shot: 'c07_if_search', key: 'item', dx: -60, click: true},
        {t: starts.S5_03 + 0.2, x: 900, y: 356, click: true}, {t: T('S5_03', 'Subject'), x: 900, y: 420, click: true}, {t: T('S5_03', 'Message'), x: 900, y: 520, click: true},
        {t: toApp + 0.2, x: 900, y: 330, click: true}, {t: T('S5_03', "I'll label"), x: 900, y: 397, click: true}, {t: T('S5_03', 'and Reject'), x: 900, y: 535, click: true},
        {t: starts.S5_04 + 0.3, x: 900, y: 760, click: true},
        {t: toH, x: 640, y: 480}, {t: toS - 0.1, x: 640, y: 640, click: true},
        {t: run - 0.1, x: 980, y: 705, click: true}, {t: run + 1.2, x: 1500, y: 860},
        {t: hIn - 0.1, tab: 'harrison7', click: true}, {t: hOpen - 0.1, x: 900, y: 152, click: true}, {t: hClick - 0.1, x: 472, y: 538, click: true},
        {t: sIn - 0.1, tab: 'sarah7', click: true}, {t: sBox - 0.1, x: 472, y: 538, click: true}, {t: sWh - 0.1, x: 472, y: 538, click: true},
        {t: sRej - 0.1, x: 653, y: 538, click: true}, {t: E('S5_08'), x: 1500, y: 860},
      ]}
      overlays={[
        {a: toIf + 0.3, b: E('S5_01') + 0.3, el: (f) => (
          <FloatCard f={f} x={0} y={0} w={500} accent={C.amber}>
            {kicker("Guardrail 2: Mr. Harrison's rule", C.amber)}
            <Crop f={f} shot="s5_if_ndv" r={{x: 650, y: 112, w: 620, h: 120}} scale={440 / 620} radius={10} hl={[{r: P.ifc.cond, at: c('S5_01', 'Drag in')}]} />
            <div style={{display: 'flex', gap: 12, marginTop: 14, opacity: pop(f, c('S5_01', 'This diamond'))}}>
              <div style={{flex: 1, padding: '10px 12px', borderRadius: 12, background: C.amberSoft, fontSize: 19, fontWeight: 800}}>true<div style={{fontWeight: 600, color: '#92400E'}}>big order → Mr. Harrison</div></div>
              <div style={{flex: 1, padding: '10px 12px', borderRadius: 12, background: C.blueSoft, fontSize: 19, fontWeight: 800}}>false<div style={{fontWeight: 600, color: C.blue}}>Sarah can approve</div></div>
            </div>
          </FloatCard>)},
        {a: toG + 0.3, b: starts.S5_03 - 0.1, el: card(<><div style={{display: 'flex', alignItems: 'center', gap: 12}}><Mail size={36} color={C.red} />{kicker('Send message and wait for response', C.red)}</div>{big('Human-in-the-loop in one block', 'The email goes out, and the workflow pauses until somebody clicks.')}</>, C.red)},
        {a: starts.S5_03, b: toApp - 0.1, el: (f) => {
          const on = (at: number, until?: number) => f >= at && (until === undefined || f < until);
          const sub = c('S5_03', 'Subject'), msg = c('S5_03', 'Message');
          const fld = (label: string, body: React.ReactNode, hi: boolean) => (
            <div style={{marginTop: 10}}>
              <div style={{fontSize: 17, fontWeight: 700, color: C.slate, marginBottom: 4}}>{label}</div>
              <div style={{padding: '10px 12px', borderRadius: 10, background: '#FFFFFF', border: `3px solid ${hi ? C.hi : '#E2E8F0'}`, boxShadow: hi ? `0 0 0 5px ${C.hi}33` : undefined}}>{body}</div>
            </div>);
          return (
            <FloatCard f={f} x={0} y={0} w={500}>
              {kicker('To · Subject · Message')}
              {fld('To', <div style={{fontFamily: 'monospace', fontSize: 16}}>harrison@brightleaf.example</div>, on(4, sub))}
              {fld('Subject', <><Expr text={SUBJECT_TEXT} size={15} /><div style={{fontSize: 16, fontWeight: 700, color: C.blue, marginTop: 6}}>→ Approval needed: Hydraulic Oil 20L – $2646</div></>, on(sub, msg))}
              {fld('Message', <Expr text={MESSAGE_TEXT} size={15} />, on(msg))}
            </FloatCard>);
        }},
        {a: toApp + 0.1, b: E('S5_03') + 0.2, el: (f) => (
          <FloatCard f={f} x={0} y={0} w={500} accent={C.green}>
            {kicker('Approval buttons', C.green)}
            <Crop f={f} shot="s5_gmail_approval" r={{x: 766, y: 300, w: 388, h: 266}} scale={440 / 388} radius={10} hl={[
              {r: P.gapp.type, at: fr(toApp + 0.1, T('S5_03', 'Type of')), until: fr(toApp + 0.1, T('S5_03', "I'll label"))},
              {r: P.gapp.ok, at: fr(toApp + 0.1, T('S5_03', "I'll label"))}, {r: P.gapp.no, at: fr(toApp + 0.1, T('S5_03', 'and Reject'))}]} />
            <div style={{fontSize: 22, fontWeight: 800, marginTop: 12, opacity: pop(f, fr(toApp + 0.1, T('S5_03', 'Notice')))}}>Words matter: <span style={{background: `${C.hi}AA`, padding: '0 6px', borderRadius: 6}}>draft</span> on the button. Nobody should think they're spending money.</div>
          </FloatCard>)},
        {a: starts.S5_04, b: E('S5_04') + 0.3, el: zoom('Limit Wait Time: 1 day', 's5_gmail_approval', {x: 760, y: 690, w: 400, h: 240}, [{r: P.gapp.wait, at: 4}], 'In procurement, silence should never mean yes.', C.red)},
        {a: toS + 0.2, b: E('S5_05') + 0.3, el: card(big('Same email, different approver', 'Ask Mr. Harrison (true) · Ask Sarah (false)'), C.blue)},
        {a: run + 2.5, b: E('S5_06') + 0.3, el: card(<>{kicker('Paused', C.amber)}{big('The recipe is waiting for people', '1 item → Mr. Harrison · 3 items → Sarah')}</>, C.amber)},
        {a: hOpen + 0.3, b: E('S5_07') + 0.2, el: card(<>{kicker('$2,646 > $2,000', C.amber)}{big('So it went to Mr. Harrison', "Stocky's explanation, plus two big buttons.")}</>, C.amber)},
      ]}
      lowers={[{a: sList, b: E('S5_08') + 0.8, text: "The human adds context the ERP doesn't have."}]}
    />
  );
};
/** n8n canvas during the run: ticks march, then the Gmail nodes wait (look-alike overlay on the real canvas). at = section seconds. */
const WFLive: React.FC<{at: number}> = ({at}) => {
  const f = useCurrentFrame();
  return <WaitingOverlay f={f} rects={RECTS.c09_sarah as Record<string, PR>} at={Math.round(at * FPS) + 6} />;
};
/** Sarah's glove email: the sticky note appears, then Reject is clicked. at/rej = section seconds. */
const StickyInbox: React.FC<{at: number; rej: number}> = ({at, rej}) => {
  const f = useCurrentFrame();
  const pr = f >= Math.round(rej * FPS) ? 'reject' : null;
  return <Inbox7 owner="sarah" mails={['boxes', 'gloves', 'wheels']} open="gloves" sticky={Math.round(at * FPS) + 14} f={f} pressed={pr} done={f >= Math.round((rej + 0.4) * FPS)} />;
};

// ================================================================ S6 Step 5: draft RFQ + confirm back
export const V7S6: React.FC<{starts: Starts}> = ({starts}) => {
  const {T, E} = mk(starts);
  const toAp = T('S6_01', 'Both email') + 0.4, toApN = T('S6_01', 'When someone') - 0.2;
  const toRfq = T('S6_02', 'Add an Odoo') + 0.8, toLine = T('S6_03', 'This second') + 0.2, toConf = starts.S6_04 + 0.2;
  const toRun = starts.S6_05 + 0.1, toList = T('S6_05', 'Purchase') + 0.2, toForm = T('S6_05', 'Status') - 0.2, toOther = T('S6_05', 'Source document') - 0.3;
  const toConfirm = starts.S6_06 - 0.1, toPub = starts.S6_07 + 0.1;
  const c = (k: string, p: string) => fr(starts[k], T(k, p));
  return (
    <SectionView tabs={['n8n7', 'odoo7']}
      views={[
        {at: 0, tab: 'n8n7', shot: 'c09_sarah', url: N8N, title: 'Stocky – Morning Reorder - n8n'},
        {at: toAp, tab: 'n8n7', shot: 'c10_approved'},
        {at: toApN, tab: 'n8n7', shot: 's6_approved_ndv'},
        {at: toRfq, tab: 'n8n7', shot: 's6_rfq_ndv'},
        {at: toLine, tab: 'n8n7', shot: 's6_line_ndv'},
        {at: toConf, tab: 'n8n7', shot: 's6_confirm_top'},
        {at: toRun, tab: 'n8n7', shot: 's5_run_exec', url: `${N8N}/executions/17`},
        {at: toList, tab: 'odoo7', shot: 'o_rfqs', url: `${ODOO}/purchase`, title: 'Requests for Quotation - Odoo'},
        {at: toForm, tab: 'odoo7', shot: 'o_rfq_oil', url: `${ODOO}/purchase/13`, title: 'P00001 - Odoo'},
        {at: toOther, tab: 'odoo7', shot: 'o_rfq_other'},
        {at: toConfirm, tab: 'odoo7', shot: 'o_rfq_oil'},
        {at: toPub, tab: 'n8n7', shot: 'c13_full', url: N8N, title: 'Stocky – Morning Reorder - n8n'},
      ]}
      boxes={[
        nodeBox('c10_approved', 'Approved?', toAp + 0.2, toApN),
        {shot: 'o_rfqs', key: 'r2', a: T('S6_05', 'PackRight'), b: T('S6_05', 'Global Lift'), pad: 2, radius: 8},
        {shot: 'o_rfqs', key: 'r3', a: T('S6_05', 'Global Lift'), b: T('S6_05', 'Gulf'), pad: 2, radius: 8},
        {shot: 'o_rfqs', key: 'r1', a: T('S6_05', 'Gulf'), b: toForm, pad: 2, radius: 8},
        {shot: 'o_rfq_oil', key: 'status', a: toForm + 0.2, b: toOther, pad: 4},
        {shot: 'o_rfq_oil', key: 'confirm', a: toConfirm + 0.3, b: E('S6_06') + 0.2, pad: 6, color: C.red},
      ]}
      keys={[
        {t: 0.3, x: 1500, y: 700}, {t: toApN - 0.1, shot: 'c10_approved', key: 'Approved?', click: true},
        {t: toRfq - 0.1, x: 900, y: 600}, {t: toLine - 0.1, x: 900, y: 600}, {t: toConf - 0.1, x: 900, y: 600},
        {t: toList - 0.1, tab: 'odoo7', click: true}, {t: toForm - 0.1, shot: 'o_rfqs', key: 'r1', click: true}, {t: toOther - 0.1, x: 181, y: 428, click: true},
        {t: toConfirm + 0.4, shot: 'o_rfq_oil', key: 'confirm', dy: 30}, {t: toPub - 0.1, tab: 'n8n7', click: true}, {t: toPub + 1.2, x: 1830, y: 32},
      ]}
      overlays={[
        {a: toApN + 0.2, b: E('S6_01') + 0.3, el: zoom('Approved?', 's6_approved_ndv', {x: 650, y: 112, w: 620, h: 110}, [{r: {x: 656, y: 120, w: 607, h: 107}, at: c('S6_01', 'Our condition')}],
          <><span style={{color: C.green}}>approved: true</span> → continue · <span style={{color: C.red}}>false / expired</span> → stop</>)},
        {a: toRfq + 0.2, b: starts.S6_03 - 0.1, el: (f) => (
          <FloatCard f={f} x={0} y={0} w={500} accent={C.amber}>
            {kicker('The amber step: Create Draft RFQ', C.amber)}
            <Crop f={f} shot="s6_rfq_ndv" r={{x: 760, y: 308, w: 400, h: 330}} scale={1.1} radius={10} hl={[
              {r: P.rfq.name, at: c('S6_02', 'and pick')}, {r: P.rfq.vendor, at: c('S6_02', 'Two fields')}, {r: P.rfq.source, at: c('S6_02', 'And Source')}]} />
            <div style={{fontSize: 20, fontWeight: 700, color: C.slate, marginTop: 10, opacity: pop(f, c('S6_02', 'In Odoo'))}}>RFQ = a purchase order that is still a draft. It becomes a PO only when a human clicks Confirm.</div>
          </FloatCard>)},
        {a: toLine + 0.2, b: E('S6_03') + 0.2, el: zoom('Header + lines', 's6_line_ndv', {x: 760, y: 308, w: 400, h: 400}, [
          {r: P.line.order, at: c('S6_03', 'Order ID') - fr(starts.S6_03, toLine + 0.2)}, {r: P.line.product, at: c('S6_03', 'Product ID') - fr(starts.S6_03, toLine + 0.2)}, {r: P.line.qty, at: c('S6_03', 'And product') - fr(starts.S6_03, toLine + 0.2)}],
          'Odoo fills in the vendor price by itself.')},
        {a: toConf + 0.2, b: E('S6_04') + 0.2, el: zoom('Confirm to Sarah', 's6_confirm_top', {x: 760, y: 308, w: 400, h: 382}, [{r: P.conf.msg, at: 6}], 'Stocky always closes the loop.')},
        {a: toRun + 0.3, b: toList - 0.1, el: card(big('The real run', '1 → Mr. Harrison · 3 → Sarah · 3 approved → 3 draft RFQs'), C.green)},
        {a: toList + 0.3, b: toForm - 0.1, el: card(<>{kicker('Requests for Quotation', C.amber)}{big('Three drafts. No safety gloves.', 'Status: RFQ. Not confirmed. Not sent.')}</>, C.amber)},
        {a: toOther + 0.2, b: toConfirm - 0.1, el: zoom('Paper trail', 'o_rfq_other', {x: 30, y: 700, w: 600, h: 44}, [{r: {x: 36, y: 708, w: 300, h: 30}, at: 4}], 'Source: "Stocky – approved by email"')},
        {a: toConfirm + 0.2, b: E('S6_06') + 0.3, el: (f) => (
          <FloatCard f={f} x={0} y={0} w={500} accent={C.red}>
            {kicker('Red stays human', C.red)}
            {big('Stocky prepares. Sarah signs.')}
            <div style={{display: 'flex', gap: 12, marginTop: 14, opacity: pop(f, fr(toConfirm + 0.2, T('S6_06', 'What used')))}}>
              <div style={{flex: 1, padding: '12px 14px', borderRadius: 14, background: C.redSoft}}><div style={{fontSize: 18, fontWeight: 800, color: C.red}}>BEFORE</div><div style={{fontSize: 34, fontWeight: 800}}>~25 min</div></div>
              <div style={{flex: 1, padding: '12px 14px', borderRadius: 14, background: C.greenSoft}}><div style={{fontSize: 18, fontWeight: 800, color: C.green}}>NOW</div><div style={{fontSize: 34, fontWeight: 800}}>~40 sec</div></div>
            </div>
          </FloatCard>)},
        {a: toPub + 0.4, b: E('S6_07') + 0.6, el: card(<><div style={{display: 'flex', alignItems: 'center', gap: 12}}><Check size={30} color={C.green} />{kicker('Switch it on', C.green)}</div>{big('Publish (or the Active toggle)', 'From tomorrow, 8am, it runs by itself.')}</>, C.green)},
      ]}
      full={[]}
    />
  );
};
export const PUBLISH_RECT = {x: 1795, y: 16, w: 74, h: 32};
export {StageBox, URL_BAR, FileText, X, prog};
export const SECTIONS7 = {1: V7S1, 2: V7S2, 3: V7S3, 4: V7S4, 5: V7S5, 6: V7S6};
