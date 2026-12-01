import React from 'react';
import {AlertTriangle, Bell, Brain, CalendarDays, Cloud, DollarSign, Lightbulb, MapPin, Phone, ShieldCheck, Wrench} from 'lucide-react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {C, FPS, INTER, shadow} from '../theme';
import {pop, prog} from '../lib/anim';
import {vcue, vdur} from './cues';
import {Chip} from '../components/Gfx';
import {Logo} from '../components/Logo';
import {FloatCard, SectionView} from './engine';
import {Crop, FocusCrop, fr, PR} from './kit8';
import {SYSTEM8, DESC_WEATHER, DESC_FX, DESC_HOL} from './texts8';
import caprects from './caprects.json';

type Starts = Record<string, number>;
const mk = (starts: Starts) => ({
  T: (k: string, phrase?: string, nth = 0) => starts[k] + (phrase ? vcue(k, phrase, nth) : 0),
  E: (k: string) => starts[k] + vdur(k),
});
const RECTS = caprects as unknown as Record<string, Record<string, PR>>;
const R = (shot: string, key: string): PR => {
  const r = RECTS[shot]?.[key]; if (!r) throw new Error(`rect ${shot}/${key}`);
  return r;
};
const grow = (r: PR, w?: number, h?: number, dx = 0, dy = 0): PR => ({x: r.x + dx, y: r.y + dy, w: w ?? r.w, h: h ?? r.h});
const N8N = 'brightleaf.app.n8n.cloud/workflow/bStu6Z6BNy8Uy6mt';
const card = (body: React.ReactNode, accent?: string) => (f: number) => <FloatCard f={f} x={0} y={0} w={500} accent={accent}>{body}</FloatCard>;
const big = (t: React.ReactNode, sub?: React.ReactNode) => (<><div style={{fontSize: 29, fontWeight: 800, lineHeight: 1.22}}>{t}</div>{sub && <div style={{fontSize: 21, fontWeight: 600, color: C.slate, marginTop: 8, lineHeight: 1.35}}>{sub}</div>}</>);
const kicker = (t: string, c: string = C.blue) => <div style={{fontSize: 19, fontWeight: 800, letterSpacing: 2.5, color: c, textTransform: 'uppercase', marginBottom: 10}}>{t}</div>;
const mono = (t: string, c: string = C.blue) => <span style={{fontFamily: 'monospace', fontWeight: 700, color: c}}>{t}</span>;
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
/** n8n-style expression text: {{ ... }} parts as green chips. */
const Expr: React.FC<{text: string; size?: number}> = ({text, size = 16}) => (
  <div style={{fontFamily: 'monospace', fontSize: size, lineHeight: 1.5, color: '#1F2937', whiteSpace: 'pre-wrap', wordBreak: 'break-word'}}>
    {text.split(/(\{\{[\s\S]*?\}\})/).map((p, i) => (p.startsWith('{{') ? <span key={i} style={{background: '#DCFCE7', color: '#15803D', borderRadius: 4, padding: '0 2px'}}>{p}</span> : <span key={i}>{p}</span>))}
  </div>
);
/** Full text of a long n8n field in a field-style box (nothing cut off). */
const FullText = (k: string, label: string, text: string, note?: React.ReactNode, accent?: string, size?: number) => (f: number) => (
  <FloatCard f={f} x={0} y={0} w={500} accent={accent}>
    {kicker(k, accent ?? C.blue)}
    <div style={{fontSize: 17, fontWeight: 700, color: C.slate, marginBottom: 6}}>{label}</div>
    <div style={{padding: '12px 14px', borderRadius: 10, background: '#FFFFFF', border: `3px solid ${C.hi}`, boxShadow: `0 0 0 5px ${C.hi}33`}}><Expr text={text} size={size} /></div>
    {note && <div style={{fontSize: 20, fontWeight: 700, color: C.slate, marginTop: 12, lineHeight: 1.35}}>{note}</div>}
  </FloatCard>
);
/** URL with timed highlighted segments: parts = [text, from?, to?]. */
const urlHL = (parts: [string, number?, number?][]) => (t: number) => (
  <span>{parts.map(([s, a, b], i) => {
    const on = a !== undefined && t >= a && (b === undefined || t < b);
    return <span key={i} style={on ? {background: `${C.hi}`, color: C.navy, fontWeight: 700, borderRadius: 4, padding: '0 2px'} : undefined}>{s}</span>;
  })}</span>
);
const nb = (shot: string, n: string, a: number, b: number, color?: string) => ({shot, key: n, a, b, pad: 10, color});
const blank = <div style={{position: 'absolute', inset: 0, background: '#FFFFFF'}} />;
/** A capture zoomed about its top-left (like Ctrl + in Chrome); hl = page-px rects with section-second windows. */
const ZoomShot: React.FC<{shot: string; z: number; ox?: number; oy?: number; hl?: {r: PR; a: number; b: number; color?: string}[]}> = ({shot, z, ox = 0, oy = 0, hl = []}) => {
  const f = useCurrentFrame(); const t = f / FPS;
  return (
    <div style={{position: 'absolute', inset: 0, overflow: 'hidden', background: '#FFFFFF'}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transformOrigin: '0 0', transform: `scale(${z}) translate(${-ox}px, ${-oy}px)`}}>
        <Img src={staticFile(`cap08/${shot}.png`)} style={{width: 1920, height: 1080}} />
        {hl.map((h, i) => {
          const on = Math.min(prog(f, h.a * FPS, h.a * FPS + 8), 1 - prog(f, h.b * FPS, h.b * FPS + 8));
          if (on <= 0.01 || t < h.a - 0.1) return null;
          const c = h.color ?? C.hi;
          return <div key={i} style={{position: 'absolute', left: h.r.x - 5, top: h.r.y - 4, width: h.r.w + 10, height: h.r.h + 8, borderRadius: 6, border: `${4 / z}px solid ${c}`, background: `${c}30`, opacity: on}} />;
        })}
      </div>
    </div>
  );
};

// ---------------------------------------------------------------- full-screen graphics (on the dark background)
const Center: React.FC<{children: React.ReactNode}> = ({children}) => (
  <AbsoluteFill style={{fontFamily: INTER, alignItems: 'center', justifyContent: 'center', paddingBottom: 110}}>{children}</AbsoluteFill>
);
const Windows: React.FC<{f: number; waiter: number; badges: number}> = ({f, waiter, badges}) => {
  const W = [{t: 'Weather', s: 'Open-Meteo', I: Cloud, c: C.amber}, {t: 'Currency', s: 'Frankfurter', I: DollarSign, c: C.blue}, {t: 'Holidays', s: 'Nager.Date', I: CalendarDays, c: C.green}];
  return (
    <Center>
      <div style={{fontSize: 64, fontWeight: 800, color: C.white, marginBottom: 46, opacity: prog(f, 0, 12)}}>Three free windows</div>
      <div style={{display: 'flex', gap: 44}}>
        {W.map((w, i) => {
          const p = pop(f, 6 + i * 8, 16);
          const b = pop(f, badges + i * 9, 10);
          return (
            <div key={w.t} style={{width: 420, borderRadius: 26, background: C.white, boxShadow: shadow, overflow: 'hidden', opacity: p, transform: `translateY(${(1 - p) * 60}px)`}}>
              <div style={{height: 34, background: '#E2E8F0', display: 'flex', gap: 8, alignItems: 'center', paddingLeft: 14}}>{['#F87171', '#FBBF24', '#34D399'].map((c) => <div key={c} style={{width: 12, height: 12, borderRadius: 6, background: c}} />)}</div>
              <div style={{padding: '34px 30px 30px', textAlign: 'center'}}>
                <w.I size={96} color={w.c} strokeWidth={2.2} />
                <div style={{fontSize: 42, fontWeight: 800, color: C.navy, marginTop: 14}}>{w.t}</div>
                <div style={{fontSize: 28, fontWeight: 600, color: C.slate}}>{w.s}</div>
                <div style={{display: 'inline-block', marginTop: 22, padding: '10px 22px', borderRadius: 999, background: C.green, color: C.white, fontSize: 24, fontWeight: 800, letterSpacing: 1.5,
                  opacity: b, transform: `scale(${1.6 - 0.6 * b}) rotate(${(1 - b) * -8}deg)`}}>FREE · NO KEY</div>
              </div>
            </div>);
        })}
      </div>
      <div style={{display: 'flex', alignItems: 'center', gap: 20, marginTop: 46, opacity: pop(f, waiter, 14)}}>
        <Chip size={30} bg="rgba(255,255,255,0.12)" color={C.white}>You</Chip>
        <div style={{fontSize: 30, fontWeight: 800, color: C.hi}}>→ API = the waiter →</div>
        <Chip size={30} bg="rgba(255,255,255,0.12)" color={C.white}>Kitchen</Chip>
        <div style={{fontSize: 26, fontWeight: 600, color: 'rgba(255,255,255,0.75)', marginLeft: 12}}>You order, it brings back exactly what you asked for.</div>
      </div>
    </Center>
  );
};
const CITIES = [
  ['Shenzhen', 'Shenzhen BrightTech, Global Lift Parts', '22.54', '114.06'], ['Dubai', 'Gulf Lubricants', '25.20', '55.27'],
  ['Monterrey', 'SafeHands Co.', '25.69', '-100.32'], ['Chicago', 'PackRight Industries', '41.88', '-87.63'], ['Columbus', 'Apex Fasteners', '39.96', '-83.00'],
];
const Cities: React.FC<{f: number; rows: number[]; minus: number}> = ({f, rows, minus}) => (
  <Center>
    <div style={{fontSize: 54, fontWeight: 800, color: C.white, marginBottom: 30, opacity: prog(f, 0, 12)}}>Supplier cities and map pins</div>
    <div style={{width: 1500, borderRadius: 24, background: C.white, boxShadow: shadow, overflow: 'hidden', fontSize: 32}}>
      <div style={{display: 'grid', gridTemplateColumns: '1.1fr 2.2fr 0.8fr 0.9fr', background: C.navy, color: C.white, fontWeight: 800, padding: '18px 30px'}}>
        <div>City</div><div>Suppliers</div><div>Latitude</div><div>Longitude</div>
      </div>
      {CITIES.map(([c, s, la, lo], i) => {
        const p = pop(f, rows[i], 12);
        const neg = lo.startsWith('-');
        const m = neg ? pop(f, minus, 12) : 0;
        return (
          <div key={c} style={{display: 'grid', gridTemplateColumns: '1.1fr 2.2fr 0.8fr 0.9fr', padding: '18px 30px', borderTop: '1px solid #E2E8F0', alignItems: 'center', opacity: p,
            transform: `translateY(${(1 - p) * 16}px)`, color: C.navy}}>
            <div style={{display: 'flex', alignItems: 'center', gap: 12, fontWeight: 800}}><MapPin size={30} color={C.red} />{c}{c === 'Columbus' && <Chip size={20} bg={C.greenSoft} color={C.green}>home</Chip>}</div>
            <div style={{fontWeight: 600}}>{s}</div>
            <div style={{fontFamily: 'monospace'}}>{la}</div>
            <div style={{fontFamily: 'monospace', fontWeight: neg ? 800 : 400, background: m > 0.01 ? `rgba(245,158,11,${0.35 * m})` : undefined, borderRadius: 8, padding: '0 8px', justifySelf: 'start'}}>{lo}</div>
          </div>);
      })}
    </div>
    <div style={{marginTop: 26, fontSize: 30, fontWeight: 700, color: C.hi, opacity: pop(f, minus, 12)}}>Minus = west of London · search "&lt;city&gt; coordinates"</div>
  </Center>
);
const FireDrill: React.FC<{f: number}> = ({f}) => (
  <Center>
    <div style={{width: 1300, padding: '50px 60px', borderRadius: 30, background: C.white, boxShadow: shadow, display: 'flex', gap: 50, alignItems: 'center', opacity: pop(f, 0, 14)}}>
      <div style={{width: 200, height: 200, borderRadius: 100, background: C.redSoft, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0}}>
        <Bell size={110} color={C.red} style={{transform: `rotate(${Math.sin(f / 3) * 14 * (1 - prog(f, 20, 60))}deg)`}} />
      </div>
      <div>
        <div style={{fontSize: 26, fontWeight: 800, letterSpacing: 4, color: C.red}}>FIRE DRILL</div>
        <div style={{fontSize: 48, fontWeight: 800, color: C.navy, lineHeight: 1.15, marginTop: 8}}>Feed the agent a pretend emergency</div>
        <div style={{fontSize: 30, fontWeight: 600, color: C.slate, marginTop: 14}}>…and check it reacts properly. Like testing a smoke alarm.</div>
      </div>
    </div>
  </Center>
);

// ================================================================ S1 Three free windows (browser)
export const V8S1: React.FC<{starts: Starts}> = ({starts}) => {
  const {T, E} = mk(starts);
  const om = starts.S1_02 + 0.9, pretty = T('S1_03', 'Tick');
  const fxAt = starts.S1_05 + 0.6, fxOld = T('S1_07', 'I asked');
  const cn = starts.S1_08 + 0.5, cn2 = T('S1_08', 'Mid-Autumn') - 0.3, us = starts.S1_09 + 0.3, mx = T('S1_09', 'MX for'), ae = T('S1_09', 'AE for') + 0.5;
  const OMURL = (t: number) => urlHL([['api.open-meteo.com/v1/'], ['forecast', T('S1_02', 'forecast'), T('S1_02', 'Latitude')], ['?'],
    ['latitude=22.54&longitude=114.06', T('S1_02', 'Latitude'), T('S1_02', 'daily equals')], ['&'],
    ['daily=precipitation_sum,wind_speed_10m_max', T('S1_02', 'daily equals'), T('S1_02', 'timezone equals')], ['&'],
    ['timezone=auto', T('S1_02', 'timezone equals'), T('S1_02', 'And')], ['&'], ['forecast_days=7', T('S1_02', 'And'), E('S1_02') + 0.3]])(t);
  const FXURL = (t: number) => urlHL([['api.frankfurter.dev/v1/'], ['latest', T('S1_05', 'latest'), T('S1_05', 'from USD')], ['?'],
    ['from=USD', T('S1_05', 'from USD'), T('S1_05', 'to the Chinese')], ['&'], ['to=CNY,MXN', T('S1_05', 'to the Chinese'), T('S1_05', 'Our Columbus')]])(t);
  const FXOLD = (t: number) => urlHL([['api.frankfurter.dev/v1/'], ['2026-11-01', fxOld, T('S1_07', 'That was')], ['?from=USD&to=CNY,MXN']])(t);
  const HOL = (cc: string, a?: number, b?: number) => (t: number) => urlHL([['date.nager.at/api/v3/PublicHolidays/'], ['2026', starts.S1_08 + 0.6, T('S1_08', 'and the country')], ['/'], [cc, a ?? T('S1_08', 'and the country'), b ?? T('S1_08', 'Back comes')]])(t);
  const row = (shot: string, key: string, w = 420, h?: number, dy = 0) => grow(R(shot, key), w, h, -8, dy);
  return (
    <SectionView tabs={['meteo', 'fx', 'nager']}
      views={[
        {at: 0, tab: 'meteo', el: blank, url: 'api.open-meteo.com', title: 'New Tab'},
        {at: om, tab: 'meteo', shot: 's1_om_raw', url: OMURL, title: 'api.open-meteo.com/v1/forecast'},
        {at: pretty, tab: 'meteo', shot: 's1_om'},
        {at: fxAt, tab: 'fx', url: FXURL, title: 'api.frankfurter.dev/v1/latest', el: <ZoomShot shot="s1_fx" z={2.4} oy={60} hl={[
          {r: grow(R('s1_fx', '"CNY"'), 250), a: T('S1_05', 'And the answer'), b: T('S1_05', 'Now did')},
          {r: grow(R('s1_fx', '"MXN"'), 270), a: T('S1_05', 'and 19.70'), b: T('S1_05', 'Now did')},
          {r: grow(R('s1_fx', '"date"'), 310), a: T('S1_05', 'The date'), b: T('S1_05', 'Now did')}]} />},
        {at: fxOld, tab: 'fx', url: FXOLD, title: 'api.frankfurter.dev/v1/2026-11-01', el: <ZoomShot shot="s1_fx_old" z={2.4} oy={60} hl={[
          {r: R('s1_fx_old', '2026-10-30'), a: T('S1_07', 'so it gives'), b: T('S1_07', 'Back then')},
          {r: grow(R('s1_fx_old', '"MXN"'), 260), a: T('S1_07', 'Back then'), b: E('S1_07') + 0.2},
          {r: grow(R('s1_fx_old', '"CNY"'), 250), a: T('S1_07', 'The yuan'), b: E('S1_07') + 0.2, color: C.green}]} />},
        {at: cn, tab: 'nager', shot: 's1_hol_cn_top', url: HOL('CN'), title: 'date.nager.at/…/2026/CN'},
        {at: cn2, tab: 'nager', shot: 's1_hol_cn'},
        {at: us, tab: 'nager', shot: 's1_hol_us', url: HOL('US', us - 0.4, us + 1.6), title: 'date.nager.at/…/2026/US'},
        {at: mx, tab: 'nager', shot: 's1_hol_mx', url: HOL('MX', mx - 0.4, mx + 1.6), title: 'date.nager.at/…/2026/MX'},
        {at: ae, tab: 'nager', el: blank, url: HOL('AE', ae - 0.4, E('S1_09')), title: 'date.nager.at/…/2026/AE'},
      ]}
      boxes={[
        {shot: 's1_om', key: 'precip', a: T('S1_03', 'Rain for'), b: T('S1_03', 'Wind'), pad: 6},
        {shot: 's1_om', key: 'wind', a: T('S1_03', 'Wind'), b: E('S1_03') + 0.2, pad: 6},
        {shot: 's1_hol_cn_top', key: '2026-01-01', a: T('S1_08', 'New Year'), b: T('S1_08', 'Chinese New'), pad: 6},
        {shot: 's1_hol_cn_top', key: 'Chinese New Year (Spring Festival)', a: T('S1_08', 'Chinese New'), b: cn2, pad: 6},
        {shot: 's1_hol_cn', key: 'Mid-Autumn Festival', a: cn2 + 0.3, b: E('S1_08') + 0.4, pad: 6},
        {shot: 's1_hol_cn', key: 'National Day', a: T('S1_08', 'National Day'), b: E('S1_08') + 0.4, pad: 6},
        {shot: 's1_hol_us', key: 'Thanksgiving Day', a: T('S1_09', 'Thanksgiving'), b: mx, pad: 6},
        {shot: 's1_hol_us', key: 'Christmas Day', a: T('S1_09', 'and Christmas'), b: mx, pad: 6},
        {shot: 's1_hol_mx', key: 'Revolution Day', a: T('S1_09', 'Revolution'), b: ae - 0.3, pad: 6},
        {shot: 's1_hol_mx', key: 'Christmas Day', a: T('S1_09', 'and Christmas again'), b: ae - 0.3, pad: 6},
      ]}
      keys={[
        {t: 0.3, x: 1200, y: 700}, {t: om - 0.3, x: 500, y: -40, click: true}, {t: pretty - 0.1, x: 96, y: 9, click: true},
        {t: fxAt - 0.15, tab: 'fx', click: true}, {t: fxOld - 0.2, x: 560, y: -40, click: true},
        {t: cn - 0.15, tab: 'nager', click: true}, {t: us - 0.2, x: 760, y: -40, click: true}, {t: mx - 0.2, x: 760, y: -40, click: true}, {t: ae - 0.2, x: 760, y: -40, click: true},
        {t: E('S1_09'), x: 1200, y: 700},
      ]}
      overlays={[
        {a: om + 0.2, b: starts.S1_03 - 0.1, el: card(big('Read the address like a restaurant order', 'The menu, the map pin, what you want, whose clock, how many days.'), C.amber)},
        {a: T('S1_03', 'For comparison'), b: E('S1_03') + 0.4, el: card(<>
          <div style={{display: 'flex', gap: 12}}>
            <div style={{flex: 1, padding: '14px 16px', borderRadius: 14, background: C.greenSoft}}><div style={{fontSize: 18, fontWeight: 800, color: C.green}}>SHENZHEN THIS WEEK</div><div style={{fontSize: 26, fontWeight: 800}}>Calm</div><div style={{fontSize: 18, color: C.slate, fontWeight: 600}}>rain &lt; 1 mm · wind ≤ 18 km/h</div></div>
            <div style={{flex: 1, padding: '14px 16px', borderRadius: 14, background: C.redSoft}}><div style={{fontSize: 18, fontWeight: 800, color: C.red}}>TYPHOON</div><div style={{fontSize: 26, fontWeight: 800}}>120+ km/h</div><div style={{fontSize: 18, color: C.slate, fontWeight: 600}}>and 100+ mm rain in a day</div></div>
          </div></>)},
        {a: T('S1_05', 'Our Columbus'), b: T('S1_05', 'And the answer') - 0.1, el: card(big('Columbus + Chicago bill in USD', 'No exchange rate needed.'), C.blue)},
        {a: T('S1_05', 'The date'), b: E('S1_05') + 0.2, el: card(<>{kicker('1 USD =', C.blue)}{big(<span>6.65 yuan · 19.70 pesos</span>, 'Published once per working day: "latest" = 30 Nov.')}</>, C.blue)},
        {a: starts.S1_06, b: E('S1_06') + 0.3, el: (f) => (
          <FloatCard f={f} x={0} y={0} w={500} accent={C.amber}>
            {kicker('Not asked for on purpose: AED', C.amber)}
            <div style={{fontSize: 21, fontWeight: 600, color: C.slate, lineHeight: 1.35}}>Frankfurter uses the ECB's reference rates. The ECB doesn't publish the dirham.</div>
            <svg width={440} height={120} style={{marginTop: 14, opacity: pop(f, fr(starts.S1_06, T('S1_06', 'pegged')))}}>
              <line x1={10} y1={60} x2={10 + 420 * prog(f, fr(starts.S1_06, T('S1_06', 'pegged')), fr(starts.S1_06, T('S1_06', 'pegged')) + 40)} y2={60} stroke={C.blue} strokeWidth={6} strokeLinecap="round" />
              <text x={10} y={100} fontSize={20} fontWeight={700} fill={C.slate}>1997</text><text x={380} y={100} fontSize={20} fontWeight={700} fill={C.slate}>2026</text>
              <text x={150} y={45} fontSize={24} fontWeight={800} fill={C.navy}>1 USD ≈ 3.67 AED</text>
            </svg>
            <div style={{fontSize: 23, fontWeight: 800, color: C.green, opacity: pop(f, fr(starts.S1_06, T('S1_06', 'So for Gulf')))}}>Gulf Lubricants (Dubai): currency risk = 0</div>
          </FloatCard>)},
        {a: T('S1_07', 'That was'), b: T('S1_07', 'Back then') - 0.1, el: card(big('1 Nov 2026 was a Sunday', 'No rates at weekends → Friday, 30 Oct.'), C.blue)},
        {a: T('S1_07', "That's a move"), b: E('S1_07') + 0.4, el: card(<>
          {kicker('30-day move', C.red)}
          <div style={{fontSize: 24, fontWeight: 800, lineHeight: 1.5}}>MXN 18.908 → 19.6989 <span style={{color: C.red}}>≈ +4.2%</span></div>
          <div style={{fontSize: 24, fontWeight: 800, lineHeight: 1.5}}>CNY 6.6529 → 6.6525 <span style={{color: C.green}}>≈ 0%</span></div>
          <div style={{fontSize: 20, fontWeight: 700, color: C.slate, marginTop: 8}}>Keep these numbers in mind.</div></>, C.red)},
        {a: T('S1_08', 'National Day'), b: E('S1_08') + 0.4, el: card(big('National Day starts Golden Week', 'Most factories close 1–7 October.'), C.red)},
        {a: ae + 0.3, b: T('S1_09', 'So for the UAE') - 0.1, el: card(<>{kicker('Blank!', C.red)}{big('The UAE is not covered', 'Not an error, just an empty answer.')}</>, C.red)},
        {a: T('S1_09', 'So for the UAE'), b: E('S1_09') + 1.4, el: tipCard('Beginner mistake', <>An empty answer means <b>"no data for this country"</b>, not "no holidays". Test each country once in your browser. UAE fix: a written list in Stocky's rulebook.</>, true)},
      ]}
      full={[
        {a: 0.2, b: E('S1_01') + 0.1, el: (f) => <Windows f={f} waiter={fr(0.2, T('S1_01', 'an API'))} badges={fr(0.2, T('S1_01', 'none of them'))} />},
        {a: starts.S1_04 - 0.1, b: E('S1_04') + 0.2, el: (f) => <Cities f={f} rows={[fr(starts.S1_04 - 0.1, T('S1_04', 'Shenzhen')), fr(starts.S1_04 - 0.1, T('S1_04', 'Dubai')), fr(starts.S1_04 - 0.1, T('S1_04', 'Monterrey')),
          fr(starts.S1_04 - 0.1, T('S1_04', 'Chicago')), fr(starts.S1_04 - 0.1, T('S1_04', 'and Columbus'))]} minus={fr(starts.S1_04 - 0.1, T('S1_04', 'Notice'))} />},
      ]}
    />
  );
};

// ================================================================ S2 The Supplier Risk Score on one page (Rules sheet)
const Napkin: React.FC<{f: number}> = ({f}) => (
  <div style={{padding: '24px 28px', borderRadius: 10, background: '#FFFBEB', boxShadow: shadow, transform: `rotate(-2deg) scale(${0.9 + 0.1 * pop(f, 0, 14)})`, opacity: pop(f, 0, 14), fontFamily: INTER}}>
    <div style={{fontSize: 20, fontWeight: 800, letterSpacing: 2, color: C.amber}}>ON A NAPKIN</div>
    {[['Weather', '0–3'], ['Holiday', '0–3'], ['Currency', '0–2'], ['Lead time', '0–2']].map(([a, b], i) => (
      <div key={a} style={{display: 'flex', justifyContent: 'space-between', fontSize: 30, fontWeight: 800, color: C.navy, marginTop: 8, opacity: pop(f, 10 + i * 8)}}><span>{a}</span><span>{b}</span></div>))}
    <div style={{borderTop: `3px solid ${C.navy}`, marginTop: 10, paddingTop: 8, display: 'flex', justifyContent: 'space-between', fontSize: 34, fontWeight: 800, color: C.red, opacity: pop(f, 44)}}><span>Total</span><span>10</span></div>
  </div>
);
export const V8S2: React.FC<{starts: Starts}> = ({starts}) => {
  const {T, E} = mk(starts);
  const S = 's2_rules';
  const bx = (key: string, a: number, b: number, color?: string) => ({r: R(S, key), a, b, color});
  const hl = [
    bx('A4', starts.S2_02, E('S2_02') + 0.2), bx('r4s1', T('S2_02', 'Zero if'), T('S2_02', 'One point')), bx('r4s2', T('S2_02', 'One point'), T('S2_02', 'Two points')),
    bx('r4s3', T('S2_02', 'Two points'), T('S2_02', 'And three')), bx('r4s4', T('S2_02', 'And three'), E('S2_02') + 0.2, C.red),
    bx('A5', starts.S2_03, E('S2_03') + 0.2), bx('r5s0', T('S2_03', 'Look 30'), T('S2_03', 'No holidays')), bx('r5s1', T('S2_03', 'No holidays'), T('S2_03', 'One holiday')),
    bx('r5s2', T('S2_03', 'One holiday'), T('S2_03', 'Two or more')), bx('r5s3', T('S2_03', 'Two or more'), T('S2_03', 'And a major')), bx('r5s4', T('S2_03', 'And a major'), E('S2_03') + 0.2, C.red),
    bx('A6', starts.S2_04, E('S2_04') + 0.2), bx('r6s0', T('S2_04', 'Compare'), T('S2_04', 'Under')), bx('r6s1', T('S2_04', 'Under'), T('S2_04', 'One to three')),
    bx('r6s2', T('S2_04', 'One to three'), T('S2_04', 'Three percent')), bx('r6s3', T('S2_04', 'Three percent'), T('S2_04', 'US suppliers')), bx('r6s4', T('S2_04', 'US suppliers'), E('S2_04') + 0.2, C.green),
    bx('A7', starts.S2_05, E('S2_05') + 0.2), bx('r7s1', T('S2_05', 'Seven days'), T('S2_05', 'Eight to')), bx('r7s2', T('S2_05', 'Eight to'), T('S2_05', 'Twenty-one')),
    bx('r7s3', T('S2_05', 'Twenty-one'), E('S2_05') + 0.2),
    bx('r8s0', T('S2_06', 'Zero to three'), E('S2_06') + 0.3, C.green), bx('r8s1', T('S2_06', 'Four to six'), E('S2_06') + 0.3, C.amber), bx('r8s2', T('S2_06', 'Seven to ten'), E('S2_06') + 0.3, C.red),
  ];
  return (
    <SectionView tabs={['xlsx']}
      views={[{at: 0, tab: 'xlsx', el: <ZoomShot shot={S} z={1.2} oy={128} hl={hl} />, url: 'V08_Activity_SupplierRiskScorecard.xlsx  ›  Rules', title: 'V08_Activity_SupplierRiskScorecard.xlsx'}]}
      keys={[{t: 0.3, x: 1500, y: 700}, {t: E('S2_06'), x: 1500, y: 700}]}
      overlays={[
        {a: starts.S2_01 + 0.2, b: E('S2_01') + 0.3, el: (f) => <div style={{padding: '10px 20px'}}><Napkin f={f} /><div style={{marginTop: 24, fontSize: 24, fontWeight: 700, color: C.white, lineHeight: 1.35}}>If you can't explain it on a napkin, an agent can't either.</div></div>},
      ]}
      lowers={[
        {a: T('S2_02', 'And three'), b: E('S2_02') + 0.2, text: 'Storm or typhoon strength = 3 points'},
        {a: T('S2_03', 'And a major'), b: E('S2_03') + 0.2, text: 'Golden Week · Chinese New Year · Christmas–New Year · Eid = the full 3'},
        {a: T('S2_04', 'If the peso'), b: T('S2_04', 'Under') - 0.1, text: 'Big moves = suppliers start re-pricing'},
        {a: T('S2_04', 'US suppliers'), b: E('S2_04') + 0.2, text: 'No exchange rate, no currency risk'},
        {a: T('S2_05', 'A long'), b: E('S2_05') + 0.2, text: 'Long lead time = less room to recover'},
        {a: T('S2_06', "That's it"), b: E('S2_06') + 0.4, text: 'PRO TIP: keep the rules boring and written down'},
      ]}
    />
  );
};

// ================================================================ S3 Tool 1: get_weather
export const V8S3: React.FC<{starts: Starts}> = ({starts}) => {
  const {T, E} = mk(starts);
  const toCanvas = starts.S3_01 + 0.9;
  const toPick = starts.S3_02 + 0.2, toHttp = T('S3_02', 'search HTTP') + 0.3, toNdv = T('S3_02', 'and choose') + 0.7;
  const toNamed = starts.S3_03 + 0.3, toDesc = T('S3_03', 'Then the description');
  const toUrl = T('S3_04', 'URL');
  const toQ = starts.S3_05 + 0.3, toLat = T('S3_05', 'Add'), toPill = T('S3_05', 'The box now'), toRest = T('S3_05', 'The other three');
  const toDlg = T('S3_06', 'Execute step'), toOut = T('S3_06', 'And back') - 0.3;
  const toBack = starts.S3_07 + 0.2;
  const PLUS = {x: 908, y: 556};
  return (
    <SectionView tabs={['n8n8']}
      views={[
        {at: 0, tab: 'n8n8', shot: 's3_list', url: 'brightleaf.app.n8n.cloud/home/workflows', title: 'Overview - n8n'},
        {at: toCanvas, tab: 'n8n8', shot: 'cv_base', url: N8N, title: 'Stocky – Risk Radar - n8n'},
        {at: toPick, tab: 'n8n8', shot: 'pk_base_0'},
        {at: toHttp, tab: 'n8n8', shot: 'pk_base_1'},
        {at: toNdv, tab: 'n8n8', shot: 's3_w_new'},
        {at: toNamed, tab: 'n8n8', shot: 's3_w_named'},
        {at: toDesc, tab: 'n8n8', shot: 's3_w_desc'},
        {at: toUrl, tab: 'n8n8', shot: 's3_w_url'},
        {at: toQ, tab: 'n8n8', shot: 's3_w_q0'},
        {at: toLat, tab: 'n8n8', shot: 's3_w_lat'},
        {at: toPill, tab: 'n8n8', shot: 's3_w_full_b'},
        {at: toRest, tab: 'n8n8', shot: 's3_w_full_c'},
        {at: toDlg, tab: 'n8n8', shot: 's3_w_test_dialog1'},
        {at: toOut, tab: 'n8n8', shot: 's3_w_test'},
        {at: toBack, tab: 'n8n8', shot: 'cv_weather'},
      ]}
      boxes={[
        {shot: 's3_list', key: 'row', a: 0.4, b: toCanvas, pad: 8},
        {shot: 'cv_base', key: 'name', a: T('S3_01', 'called it'), b: T('S3_01', 'You can see'), pad: 8},
        nb('cv_base', 'Anthropic Chat Model', T('S3_01', 'the brain'), E('S3_01') + 0.1),
        nb('cv_base', 'Simple Memory', T('S3_01', 'the memory'), E('S3_01') + 0.1),
        nb('cv_base', 'get_products_and_stock', T('S3_01', 'Odoo tools'), E('S3_01') + 0.1, '#A855F7'),
        nb('cv_base', 'get_reorder_rules', T('S3_01', 'Odoo tools'), E('S3_01') + 0.1, '#A855F7'),
        nb('cv_base', 'get_supplier_info', T('S3_01', 'Odoo tools'), E('S3_01') + 0.1, '#A855F7'),
        {shot: 'pk_base_0', key: 'search', a: toPick + 0.3, b: toHttp, pad: 8},
        {shot: 'pk_base_1', key: 'item', a: toHttp + 0.3, b: toNdv, pad: 10},
        {shot: 's3_w_named', key: 'title', a: toNamed, b: toDesc, pad: 6},
        {shot: 's3_w_desc.params', key: 'Description FixedExpression', a: toDesc + 0.2, b: starts.S3_04 - 0.1, pad: 4},
        {shot: 's3_w_url.params', key: 'Method FixedExpression', a: starts.S3_04 + 0.1, b: toUrl, pad: 4},
        {shot: 's3_w_url.params', key: 'URL FixedExpression', a: toUrl + 0.1, b: E('S3_04') + 0.2, pad: 4},
        {shot: 's3_w_q0.params', key: 'Send Query Parameters', a: toQ + 0.1, b: toLat, pad: 4},
        {shot: 's3_w_q0.params', key: 'Specify Query Parameters FixedExpression', a: toQ + 0.6, b: toLat, pad: 4},
        {shot: 's3_w_full_b.params', key: 'Value Defined by agent+ Add a descriptio', a: toPill, b: toRest, pad: 4},
        {shot: 's3_w_full_b.params', key: 'Value Defined by agent+ Add a descriptio++', a: T('S3_05', 'Same for'), b: toRest, pad: 4},
        {shot: 's3_w_test', key: 'output', a: toOut + 0.4, b: E('S3_06') + 0.2, pad: -6, color: C.green},
        nb('cv_weather', 'get_weather', toBack + 0.3, E('S3_07') + 0.4, C.green),
      ]}
      keys={[
        {t: 0.3, x: 1200, y: 700}, {t: toCanvas - 0.15, shot: 's3_list', key: 'row', click: true},
        {t: toPick - 0.15, ...PLUS, click: true}, {t: toNdv - 0.15, shot: 'pk_base_1', key: 'item', click: true},
        {t: toNamed - 0.15, x: 110, y: 45, click: true}, {t: toDesc + 0.2, x: 960, y: 170, click: true},
        {t: starts.S3_04 + 0.1, x: 960, y: 325, click: true}, {t: toUrl + 0.1, x: 940, y: 395, click: true},
        {t: toQ + 0.1, x: 785, y: 536, click: true}, {t: toLat + 0.3, x: 960, y: 662, click: true},
        {t: T('S3_05', 'click this') + 0.3, x: 1112, y: 755, click: true}, {t: T('S3_05', 'Same for') + 0.2, x: 1112, y: 560, click: true},
        {t: toDlg - 0.2, x: 1165, y: 86, click: true}, {t: toOut - 0.15, x: 1110, y: 692, click: true},
        {t: toBack - 0.15, x: 1856, y: 45, click: true}, {t: E('S3_07'), x: 1500, y: 860},
      ]}
      overlays={[
        {a: toCanvas + 0.3, b: T('S3_01', 'You can see') - 0.1, el: card(big('A duplicate', 'The original Video 6 workflow stays safe.'), C.blue)},
        {a: T('S3_01', 'Today we'), b: E('S3_01') + 0.2, el: card(<><div style={{display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 12}}>
          <Chip size={20} bg={C.blueSoft} color={C.blue}>Brain</Chip><Chip size={20} bg={C.blueSoft} color={C.blue}>Memory</Chip><Chip size={20} bg="#F3E8FF" color="#7E22CE">3 Odoo tools</Chip></div>
          {big('Today: 3 more tools hang here')}</>, C.blue)},
        {a: T('S3_02', "That's the big"), b: E('S3_02') + 0.3, el: card(<>
          <div style={{padding: '12px 14px', borderRadius: 14, background: '#F1F5F9'}}><div style={{fontSize: 18, fontWeight: 800, color: C.slate}}>NORMAL WORKFLOW</div><div style={{fontSize: 22, fontWeight: 700}}>Step 1 → Step 2 → Step 3 (fixed order)</div></div>
          <div style={{padding: '12px 14px', borderRadius: 14, background: C.greenSoft, marginTop: 10, display: 'flex', alignItems: 'center', gap: 12}}><Phone size={34} color={C.green} />
            <div><div style={{fontSize: 18, fontWeight: 800, color: C.green}}>AGENT TOOL</div><div style={{fontSize: 22, fontWeight: 700}}>Stocky has the waiter's number and decides when to call</div></div></div></>, C.green)},
        {a: toDesc + 0.4, b: starts.S3_04 - 0.1, el: FullText('Most important box', 'Description', DESC_WEATHER, 'This is how Stocky knows what the tool is for.', C.amber, 17)},
        {a: starts.S3_04 + 0.2, b: E('S3_04') + 0.2, el: card(<>{kicker('Method: GET', C.blue)}{big('"Fetch me something"', <>URL only up to "forecast": {mono('https://api.open-meteo.com/v1/forecast')}</>)}</>, C.blue)},
        {a: toLat + 0.3, b: toPill - 0.1, el: card(<>{kicker('The blanks on the order form', C.blue)}{big('Sparkle button = "Let the model define this parameter"')}</>, C.blue)},
        {a: toPill + 0.2, b: toRest - 0.1, el: zoom('Stocky fills in this blank itself', 's3_w_full_b', {x: 770, y: 205, w: 400, h: 410}, [
          {r: {x: 780, y: 310, w: 346, h: 44}, at: 6}, {r: {x: 780, y: 520, w: 346, h: 44}, at: fr(toPill + 0.2, T('S3_05', 'Same for'))}], '"Defined by agent"', C.green)},
        {a: toRest + 0.1, b: E('S3_05') + 0.2, el: card(<>{kicker('These never change, so we type them', C.blue)}
          {[['daily', 'precipitation_sum,wind_speed_10m_max'], ['timezone', 'auto'], ['forecast_days', '7']].map(([k, v]) => (
            <div key={k} style={{fontSize: 20, marginTop: 8, wordBreak: 'break-all'}}>{mono(k, C.navy)} = {mono(v)}</div>))}</>, C.blue)},
        {a: toDlg + 0.2, b: toOut - 0.1, el: zoom('Test with Dubai', 's3_w_test_dialog1', {x: 650, y: 360, w: 620, h: 340}, [], 'n8n asks for the values Stocky would normally fill in.', C.blue)},
        {a: toOut + 0.6, b: E('S3_06') + 0.2, el: zoom('Dubai: dry, light wind', 's3_w_test', {x: 1180, y: 840, w: 520, h: 230}, [], 'Rain ≈ 0 mm (1.2 mm on one day) · wind 13–23 km/h', C.green)},
        {a: toBack + 0.3, b: E('S3_07') + 0.4, el: card(<>{kicker('Behind "Defined by agent"', C.green)}
          <div style={{fontFamily: 'monospace', fontSize: 21, background: '#DCFCE7', color: '#15803D', borderRadius: 8, padding: '8px 12px'}}>{"{{ $fromAI('latitude') }}"}</div>
          <div style={{fontSize: 22, fontWeight: 700, marginTop: 10}}>"The AI fills this in." You never type it yourself.</div>
          <div style={{marginTop: 12}}><Chip size={20} bg={C.greenSoft} color={C.green}>Tools added: 1 of 3</Chip></div></>, C.green)},
      ]}
      lowers={[{a: T('S3_07', 'One tool'), b: E('S3_07') + 0.6, text: 'One tool down, two to go'}]}
    />
  );
};

// ================================================================ S4 Tools 2 and 3
export const V8S4: React.FC<{starts: Starts}> = ({starts}) => {
  const {T, E} = mk(starts);
  const toC = starts.S4_01 + 0.4, toCDesc = T('S4_01', 'The description') - 0.2;
  const toCUrl = starts.S4_02 + 0.2, toCFull = T('S4_02', 'Then two');
  const toCDlg = starts.S4_03 - 0.4, toCOut = starts.S4_03 + 1.2;
  const toH = starts.S4_04 + 0.3, toHDesc = T('S4_04', 'Again'), toHUrl = T('S4_04', 'And the URL');
  const toHDlg = starts.S4_05 + 0.2, toHOut = T('S4_05', 'And there');
  const toAll = starts.S4_06 + 0.2;
  return (
    <SectionView tabs={['n8n8']}
      views={[
        {at: 0, tab: 'n8n8', shot: 'cv_weather', url: N8N, title: 'Stocky – Risk Radar - n8n'},
        {at: toC, tab: 'n8n8', shot: 's4_c_named'},
        {at: toCDesc, tab: 'n8n8', shot: 's4_c_desc'},
        {at: toCUrl, tab: 'n8n8', shot: 's4_c_url'},
        {at: toCFull, tab: 'n8n8', shot: 's4_c_full'},
        {at: toCDlg, tab: 'n8n8', shot: 's4_c_test_dialog1'},
        {at: toCOut, tab: 'n8n8', shot: 's4_c_test'},
        {at: starts.S4_04 - 0.3, tab: 'n8n8', shot: 'cv_currency'},
        {at: toH, tab: 'n8n8', shot: 's4_h_named'},
        {at: toHDesc, tab: 'n8n8', shot: 's4_h_desc'},
        {at: toHUrl, tab: 'n8n8', shot: 's4_h_full'},
        {at: toHDlg, tab: 'n8n8', shot: 's4_h_test_dialog1'},
        {at: toHOut, tab: 'n8n8', shot: 's4_h_test'},
        {at: toAll, tab: 'n8n8', shot: 'cv_all'},
      ]}
      boxes={[
        {shot: 's4_c_named', key: 'title', a: toC + 0.1, b: toCDesc, pad: 6},
        {shot: 's4_c_desc.params', key: 'Description FixedExpression', a: toCDesc + 0.2, b: E('S4_01') + 0.2, pad: 4},
        {shot: 's4_c_url.params', key: 'URL FixedExpressionhttps://api.frankfurt', a: toCUrl + 0.2, b: toCFull, pad: 4},
        {shot: 's4_c_full.params', key: 'Name FixedExpression', a: toCFull + 0.2, b: E('S4_02') + 0.2, pad: 4},
        {shot: 's4_c_test', key: 'output', a: toCOut + 0.2, b: E('S4_03') + 0.2, pad: -6, color: C.green},
        {shot: 's4_h_named', key: 'title', a: toH + 0.1, b: toHDesc, pad: 6},
        {shot: 's4_h_desc.params', key: 'Description FixedExpression', a: toHDesc + 0.2, b: toHUrl, pad: 4},
        {shot: 's4_h_full.params', key: 'URL FixedExpressionhttps://date.nager.at', a: toHUrl + 0.2, b: E('S4_04') + 0.2, pad: 4},
        nb('cv_all', 'get_products_and_stock', T('S4_06', 'the three Odoo'), E('S4_06') + 0.5, '#A855F7'),
        nb('cv_all', 'get_reorder_rules', T('S4_06', 'the three Odoo'), E('S4_06') + 0.5, '#A855F7'),
        nb('cv_all', 'get_supplier_info', T('S4_06', 'the three Odoo'), E('S4_06') + 0.5, '#A855F7'),
        nb('cv_all', 'get_weather', T('S4_06', 'and three windows'), E('S4_06') + 0.5, C.blue),
        nb('cv_all', 'get_exchange_rates', T('S4_06', 'and three windows'), E('S4_06') + 0.5, C.blue),
        nb('cv_all', 'get_public_holidays', T('S4_06', 'and three windows'), E('S4_06') + 0.5, C.blue),
        nb('cv_all', 'Anthropic Chat Model', T('S4_06', 'One brain'), T('S4_06', 'and six')),
        nb('cv_all', 'Simple Memory', T('S4_06', 'one memory'), T('S4_06', 'and six')),
      ]}
      keys={[
        {t: 0.3, x: 1200, y: 700}, {t: toC - 0.3, x: 797, y: 556, click: true}, {t: toCDesc + 0.2, x: 960, y: 190, click: true},
        {t: toCUrl + 0.1, x: 940, y: 450, click: true}, {t: toCFull + 0.2, x: 785, y: 650, click: true},
        {t: toCDlg - 0.15, x: 1165, y: 86, click: true}, {t: toCOut - 0.2, x: 1110, y: 692, click: true},
        {t: starts.S4_04 - 0.4, x: 1856, y: 45, click: true}, {t: toH - 0.2, x: 685, y: 556, click: true}, {t: toHDesc + 0.2, x: 960, y: 190, click: true},
        {t: toHUrl + 0.1, x: 940, y: 450, click: true}, {t: toHDlg - 0.15, x: 1165, y: 86, click: true}, {t: toHOut - 0.2, x: 1110, y: 692, click: true},
        {t: toAll - 0.15, x: 1856, y: 45, click: true}, {t: E('S4_06'), x: 1500, y: 860},
      ]}
      overlays={[
        {a: toC + 0.2, b: toCDesc - 0.1, el: card(big('Tool 2: get_exchange_rates'), C.blue)},
        {a: toCDesc + 0.4, b: E('S4_01') + 0.2, el: FullText('1 what it gets · 2 today or a date · 3 no AED, and why', 'Description', DESC_FX, undefined, C.amber, 16)},
        {a: toCUrl + 0.3, b: toCFull - 0.1, el: card(<>{kicker('Same placeholder the sparkle makes', C.green)}
          <Expr text={"https://api.frankfurter.dev/v1/{{ $fromAI('date', 'latest, or a date in YYYY-MM-DD format') }}"} size={18} />
          <div style={{fontSize: 21, fontWeight: 700, color: C.slate, marginTop: 10}}>Stocky fills in the date: "latest", or a date.</div></>, C.green)},
        {a: toCFull + 0.3, b: E('S4_02') + 0.2, el: card(<>{kicker('Two fixed blanks', C.blue)}<div style={{fontSize: 24}}>{mono('from', C.navy)} = {mono('USD')}</div><div style={{fontSize: 24, marginTop: 6}}>{mono('to', C.navy)} = {mono('CNY,MXN')}</div></>, C.blue)},
        {a: toCOut + 0.4, b: E('S4_03') + 0.3, el: zoom('Working', 's4_c_test', {x: 1180, y: 100, w: 520, h: 220}, [], '6.65 yuan · 19.70 pesos', C.green)},
        {a: toH + 0.2, b: toHDesc - 0.1, el: card(big('Tool 3: get_public_holidays'), C.blue)},
        {a: toHDesc + 0.3, b: toHUrl - 0.1, el: FullText("What's covered AND what isn't", 'Description', DESC_HOL, undefined, C.amber, 17)},
        {a: toHUrl + 0.3, b: E('S4_04') + 0.2, el: card(<>{kicker('Two blanks for Stocky', C.green)}
          <Expr text={"https://date.nager.at/api/v3/PublicHolidays/{{ $fromAI('year', ...) }}/{{ $fromAI('countryCode', ...) }}"} size={18} />
          <div style={{display: 'flex', gap: 10, marginTop: 10}}><Chip size={20} bg={C.greenSoft} color={C.green}>year</Chip><Chip size={20} bg={C.greenSoft} color={C.green}>countryCode</Chip></div></>, C.green)},
        {a: toHDlg + 0.2, b: toHOut - 0.1, el: zoom('Test with next year', 's4_h_test_dialog1', {x: 650, y: 330, w: 620, h: 400}, [], '2027 · CN', C.blue)},
        {a: toHOut + 0.3, b: E('S4_05') + 0.3, el: zoom('Put it in your calendar', 's4_h_test', {x: 1180, y: 100, w: 520, h: 300}, [], <>Chinese New Year: <b>6 Feb 2027</b>. Factories often close 2–3 weeks around it.</>, C.red)},
        {a: T('S4_06', 'and six'), b: E('S4_06') + 0.5, el: card(<>
          <div style={{display: 'flex', gap: 10, flexWrap: 'wrap'}}><Chip size={20} bg={C.blueSoft} color={C.blue}>1 brain</Chip><Chip size={20} bg={C.blueSoft} color={C.blue}>1 memory</Chip><Chip size={20} bg={C.greenSoft} color={C.green}>6 tools</Chip></div>
          <div style={{fontSize: 22, fontWeight: 800, marginTop: 12}}><span style={{color: '#7E22CE'}}>Odoo: inside the building</span><br /><span style={{color: C.blue}}>3 windows to the outside world</span></div>
          <div style={{fontSize: 20, fontWeight: 700, color: C.slate, marginTop: 8}}>No code. No API keys for the new tools.</div></>, C.green)},
      ]}
      lowers={[{a: T('S4_06', 'No code'), b: E('S4_06') + 0.6, text: 'Open-Meteo: free for non-commercial use · Frankfurter and Nager.Date: free and open'}]}
    />
  );
};

// ================================================================ S5 Rulebook, live run, fire drill
const RULE_BLOCKS = (() => {
  const s = SYSTEM8;
  const cut = (a: string, b?: string) => s.slice(s.indexOf(a), b ? s.indexOf(b) : undefined).trimEnd();
  return [cut('You are Stocky', 'SUPPLIERS'), cut('SUPPLIERS', 'SCORING'), cut('SCORING', 'HOLIDAYS NOT'), cut('HOLIDAYS NOT', 'RULES'), cut('RULES')];
})();
const Rulebook: React.FC<{f: number; on: number[]}> = ({f, on}) => {
  const cur = on.reduce((a, x, i) => (f >= x ? i : a), -1);
  return (
    <FloatCard f={f} x={0} y={0} w={500} accent={C.amber}>
      {kicker('System message (the rulebook)', C.amber)}
      <div style={{padding: '10px 12px', borderRadius: 10, background: '#FFFFFF', border: '2px solid #E2E8F0'}}>
        {RULE_BLOCKS.map((b, i) => (
          <div key={i} style={{borderRadius: 6, padding: '2px 4px', margin: '0 -4px 6px', background: i === cur ? `${C.hi}88` : undefined, opacity: cur >= 0 && i !== cur ? 0.55 : 1}}>
            <Expr text={b} size={11.2} />
          </div>))}
      </div>
    </FloatCard>
  );
};
const chatR = {x: 60, y: 350, w: 730, h: 660};
export const V8S5: React.FC<{starts: Starts}> = ({starts}) => {
  const {T, E} = mk(starts);
  const toChat = starts.S5_02 + 0.2, toTyped = T('S5_02', 'Good morning') + 0.2;
  const runA = starts.S5_03 - 0.3;
  const RUN = ['r1_run00', 'r1_run02', 'r1_run04', 'r1_run06', 'r1_run08', 'r1_run10', 'r1_run13'];
  const toLogs = starts.S5_03 + 5.5;
  const toW = starts.S5_04 + 0.3, toFx1 = T('S5_04', 'And here'), toFx2 = T('S5_04', 'then the 1st');
  const toAns = starts.S5_05 + 0.1;
  const toDrillMsg = starts.S5_08 + 0.2, toDrillLogs = starts.S5_09 + 0.1;
  const g = (k: string, p: string) => T(k, p);
  const it = (shot: string, prefix: string) => {
    const m = RECTS[`${shot}.items`]; const k = Object.keys(m).find((x) => x.startsWith(prefix)); if (!k) throw new Error(prefix);
    return m[k];
  };
  const hlA = (a: number) => (p: string) => fr(a, g('S5_05', p));
  return (
    <SectionView tabs={['n8n8']}
      views={[
        {at: 0, tab: 'n8n8', shot: 's5_agent_sys', url: N8N, title: 'Stocky – Risk Radar - n8n'},
        {at: toChat, tab: 'n8n8', shot: 'r1_open'},
        {at: toTyped, tab: 'n8n8', shot: 'r1_typed'},
        ...RUN.map((s, i) => ({at: runA + i * 0.8, tab: 'n8n8', shot: s})),
        {at: toLogs, tab: 'n8n8', shot: 'r1_ans0'},
        {at: toW, tab: 'n8n8', shot: 'r1_w1_in'},
        {at: toFx1, tab: 'n8n8', shot: 'r1_fx1_in'},
        {at: toFx2, tab: 'n8n8', shot: 'r1_fx2_in'},
        {at: toAns, tab: 'n8n8', shot: 'r1_ans0'},
        {at: starts.S5_06, tab: 'n8n8', shot: 'r1_ans2'},
        {at: starts.S5_07, tab: 'n8n8', shot: 'r1_ans2'},
        {at: toDrillMsg, tab: 'n8n8', shot: 'r2_typed'},
        {at: toDrillLogs, tab: 'n8n8', shot: 'r2_ans0'},
        {at: starts.S5_11, tab: 'n8n8', shot: 'r2_ans1'},
      ]}
      boxes={[
        {shot: 's5_agent_sys.params', key: 'System Message FixedExpressionYou are St', a: 0.4, b: starts.S5_02 - 0.1, pad: 4},
        {shot: 'r1_typed', key: 'input', a: toTyped + 0.2, b: starts.S5_03 - 0.4, pad: 4},
        {shot: 'r1_ans0', key: 'overview', a: toLogs + 0.2, b: T('S5_03', 'It called the holiday'), pad: -4},
        {shot: 'r1_w1_in', key: 'row', a: toW + 0.2, b: toFx1, pad: 4},
        {shot: 'r2_typed', key: 'input', a: toDrillMsg + 0.2, b: E('S5_08') + 0.2, pad: 4},
      ]}
      keys={[
        {t: 0.3, x: 960, y: 500}, {t: toChat - 0.15, x: 1062, y: 1048, click: true}, {t: toTyped - 0.2, x: 400, y: 1050, click: true},
        {t: toW - 0.15, shot: 'r1_w1_in', key: 'row', click: true}, {t: toFx1 - 0.15, x: 970, y: 806, click: true}, {t: toFx2 - 0.15, x: 970, y: 840, click: true},
        {t: toAns + 0.2, x: 1500, y: 200}, {t: toDrillMsg - 0.2, x: 400, y: 1050, click: true}, {t: E('S5_11'), x: 1500, y: 200},
      ]}
      overlays={[
        {a: 0.3, b: starts.S5_02 - 0.1, el: (f) => <Rulebook f={f} on={[fr(0.3, g('S5_01', 'First')), fr(0.3, g('S5_01', 'Then the six')), fr(0.3, g('S5_01', 'Then the scoring')), fr(0.3, g('S5_01', 'Then the holidays')), fr(0.3, g('S5_01', 'And then the rules'))]} />},
        {a: toLogs + 0.2, b: E('S5_03') + 0.6, el: (f) => {
          const c = (p: string) => fr(toLogs + 0.2, g('S5_03', p));
          const rows: [string, string, number, string][] = [['get_weather', '× 5', c('Stocky called'), 'one per city: Shenzhen once for both suppliers'], ['get_public_holidays', '× 3', c('It called the holiday'), 'CN · MX · US. UAE skipped: not covered'], ['get_exchange_rates', '× 2', c('And it called the currency'), 'today + 30 days ago']];
          return (
            <FloatCard f={f} x={0} y={0} w={500} accent={C.green}>
              {kicker('Watch the logs', C.green)}
              {rows.map(([n, x, at, s]) => (
                <div key={n} style={{marginTop: 10, opacity: pop(f, at)}}><div style={{display: 'flex', justifyContent: 'space-between', fontSize: 22, fontWeight: 800}}>{mono(n)}<span>{x}</span></div>
                  <div style={{fontSize: 18, fontWeight: 600, color: C.slate}}>{s}</div></div>))}
              <div style={{fontSize: 21, fontWeight: 800, marginTop: 14, color: C.navy, opacity: pop(f, c('Nobody told'))}}>Nobody told it the order.</div>
            </FloatCard>);
        }},
        {a: toW + 0.3, b: toFx1 - 0.1, el: zoom('What Stocky sent', 'r1_w1_in', {x: 1140, y: 330, w: 420, h: 130}, [{r: {x: 1150, y: 360, w: 260, h: 80}, at: 8}], '22.54, 114.06 = Shenzhen', C.green)},
        {a: toFx1 + 0.2, b: E('S5_04') + 0.4, el: (f) => (
          <FloatCard f={f} x={0} y={0} w={500} accent={C.green}>
            {kicker('Your receipts', C.green)}
            <Crop f={f} shot={f < fr(toFx1 + 0.2, toFx2) ? 'r1_fx1_in' : 'r1_fx2_in'} r={{x: 1140, y: 330, w: 760, h: 140}} scale={440 / 760} radius={10} />
            <div style={{fontSize: 21, fontWeight: 700, color: C.slate, marginTop: 12}}>date = "latest", then "2026-11-01"</div>
          </FloatCard>)},
        {a: T('S5_09', 'No weather'), b: E('S5_09') + 0.4, el: card(<>{kicker('Only 2 calls', C.blue)}{big('No weather call: we gave it the weather', 'No holiday call: China 2026 was already in memory from the morning run.')}</>, C.blue)},
      ]}
      full={[
        {a: toAns, b: E('S5_05') + 0.2, el: (f) => {
          const h = hlA(toAns);
          return <FocusCrop f={f} kicker="Stocky – Risk Radar · real answer, 1 Dec 2026" title="Today's supplier risk scores" shot="r1_ans0" r={chatR} scale={1.32}
            hl={[{r: it('r1_ans0', 'TR2'), at: h('The Shenzhen'), until: h('Gulf')}, {r: it('r1_ans0', 'TR3'), at: h('The Shenzhen'), until: h('Gulf')},
              {r: it('r1_ans0', 'TR4'), at: h('Gulf'), until: h('And Christmas')},
              {r: it('r1_ans0', 'TR5'), at: h('And Christmas')}, {r: it('r1_ans0', 'TR6'), at: h('And Christmas')}, {r: it('r1_ans0', 'TR7'), at: h('And Christmas')}]} />;
        }},
        {a: starts.S5_06 - 0.1, b: T('S5_06', 'its own judgement') - 0.1, el: (f) => {
          const h = (p: string) => fr(starts.S5_06 - 0.1, g('S5_06', p));
          return <FocusCrop f={f} kicker="One supplier stands out" title="SafeHands Co.: 4/10 MEDIUM" shot="r1_ans0" r={chatR} scale={1.32}
            hl={[{r: it('r1_ans0', 'TR5'), at: 4, color: C.amber}, {r: it('r1_ans0', 'P8'), at: h('So the sentence')}]} />;
        }},
        {a: T('S5_06', 'its own judgement'), b: E('S5_06') + 0.3, el: (f) => {
          const h = (p: string) => fr(T('S5_06', 'its own judgement'), g('S5_06', p));
          return <FocusCrop f={f} kicker="Stocky shows its working" title="Judgement calls, then the closing line" shot="r1_ans2" r={{x: 60, y: 310, w: 730, h: 640}} scale={1.32}
            hl={[{r: it('r1_ans2', 'LI21'), at: 4, until: h('Guidance')}, {r: it('r1_ans2', 'P33'), at: h('Guidance'), color: C.green}]} />;
        }},
        {a: starts.S5_07 - 0.1, b: E('S5_07') + 0.2, el: (f) => <FireDrill f={f} />},
        {a: T('S5_10', 'Eight out'), b: E('S5_10') + 0.3, el: (f) => {
          const h = (p: string) => fr(T('S5_10', 'Eight out'), g('S5_10', p));
          return <FocusCrop f={f} kicker="Fire drill · real answer" title={<span>Shenzhen BrightTech: <span style={{color: '#F87171'}}>HIGH (8/10)</span></span>} shot="r2_ans0" r={{x: 60, y: 350, w: 730, h: 520}} scale={1.42}
            hl={[{r: it('r2_ans0', 'TR2'), at: 4, color: C.red, until: h('Weather three')}, {r: it('r2_ans0', 'LI3'), at: h('Weather three'), until: h('Holiday three')},
              {r: it('r2_ans0', 'LI5'), at: h('Holiday three'), until: h('Currency zero')}, {r: it('r2_ans0', 'LI11'), at: h('Currency zero'), until: h('And lead')}, {r: it('r2_ans0', 'LI13'), at: h('And lead')}]} />;
        }},
        {a: starts.S5_11 + 0.2, b: E('S5_11') + 0.4, el: (f) => {
          const h = (p: string) => fr(starts.S5_11 + 0.2, g('S5_11', p));
          return <FocusCrop f={f} kicker="Fire drill · what Sarah could do" title="The advice Sarah needed in September" shot="r2_ans1" r={{x: 60, y: 750, w: 730, h: 190}} scale={1.9}
            hl={[{r: it('r2_ans1', 'P15'), at: h('So place')}, {r: it('r2_ans1', 'P17'), at: h("That's not"), color: C.green}]} />;
        }},
      ]}
      lowers={[{a: T('S5_03', 'Nobody'), b: E('S5_03') + 0.8, text: 'The logs are your receipts'}]}
    />
  );
};
export const SECTIONS8 = {1: V8S1, 2: V8S2, 3: V8S3, 4: V8S4, 5: V8S5};
export {Brain, Wrench, ShieldCheck, useCurrentFrame};
