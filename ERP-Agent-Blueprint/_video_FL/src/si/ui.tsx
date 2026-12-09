/** Free lesson: About-video building blocks (light brand backdrop, floating tags, captions, brand bug, kinetic type, end card). */
import React from 'react';
import {AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {C, INTER, shadow, softShadow} from '../theme';
import {pop} from '../lib/anim';
import {Bg} from '../components/Bg';
import {FPS, WORDS} from './timeline';

export const BLUE_LIGHT = '#60A5FA';
export const ease = Easing.inOut(Easing.cubic);
export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const useT = () => useCurrentFrame() / FPS;
/** Spring 0→1 from time a (s). */
export const popAt = (t: number, a: number, damping = 14) => pop(Math.round((t - a) * FPS), 0, damping);
/** Exit 0→1 starting at b (s). */
export const outAt = (t: number, b: number, d = 0.3) => interpolate(t, [b, b + d], [0, 1], {...clamp, easing: ease});
export const inWin = (t: number, a: number, b: number) => t >= a - 0.05 && t <= b + 0.45;
export const base: React.CSSProperties = {fontFamily: INTER, color: C.navy};

export const LightBg: React.FC = () => {
  const f = useCurrentFrame();
  const dx = Math.sin(f / 220) * 50;
  const dy = Math.cos(f / 260) * 30;
  return (
    <AbsoluteFill style={{background: 'linear-gradient(165deg, #F8FAFF 0%, #EEF3FC 55%, #E2EAF8 100%)'}}>
      <AbsoluteFill style={{background: `radial-gradient(800px 520px at ${420 + dx}px ${200 + dy}px, rgba(37,99,235,0.13), transparent 70%)`}} />
      <AbsoluteFill style={{backgroundImage: 'radial-gradient(rgba(15,23,42,0.07) 1.6px, transparent 1.6px)', backgroundSize: '36px 36px',
        backgroundPosition: `${(f * 0.12) % 36}px 0px`}} />
      <AbsoluteFill style={{clipPath: 'polygon(72.5% 0, 75% 0, 59% 100%, 56.5% 100%)', background: 'rgba(37,99,235,0.18)'}} />
      <AbsoluteFill style={{clipPath: 'polygon(77% 0, 100% 0, 100% 100%, 61% 100%)', background: 'linear-gradient(160deg, #2563EB 0%, #1E3A8A 100%)'}} />
    </AbsoluteFill>
  );
};

/** Floating card that springs in at a and lifts out at b. */
export const Tag: React.FC<{a: number; b: number; x?: number; y: number; w: number; dark?: boolean; blue?: boolean; children: React.ReactNode; pad?: string; right?: boolean}> = ({
  a, b, x = 90, y, w, dark, blue, children, pad = '26px 30px', right,
}) => {
  const t = useT();
  if (!inWin(t, a, b)) return null;
  const p = popAt(t, a, 15);
  const o = outAt(t, b);
  return (
    <div style={{...base, position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', padding: pad, borderRadius: 26,
      background: blue ? 'linear-gradient(135deg, #2563EB 0%, #1E40AF 100%)' : dark ? 'rgba(15,23,42,0.92)' : 'rgba(255,255,255,0.97)',
      color: dark || blue ? C.white : C.navy, boxShadow: shadow,
      opacity: Math.min(p, 1 - o), transform: `translateX(${(1 - p) * (right ? 60 : -60)}px) translateY(${o * -16}px) scale(${0.94 + 0.06 * p})`}}>
      {children}
    </div>
  );
};

export const IconBox: React.FC<{color: string; size?: number; children: React.ReactNode; style?: React.CSSProperties}> = ({color, size = 72, children, style}) => (
  <div style={{width: size, height: size, borderRadius: size * 0.26, background: color, color: C.white, flexShrink: 0,
    display: 'flex', alignItems: 'center', justifyContent: 'center', ...style}}>{children}</div>
);

/** Fades children in at a (s) with a small rise. */
export const Rise: React.FC<{a: number; children: React.ReactNode; style?: React.CSSProperties; dx?: number}> = ({a, children, style, dx = 0}) => {
  const t = useT();
  const p = popAt(t, a, 15);
  return <div style={{opacity: p, transform: `translate(${(1 - p) * dx}px, ${(1 - p) * 18}px)`, ...style}}>{children}</div>;
};

export const Kick: React.FC<{children: React.ReactNode; color?: string}> = ({children, color = C.blue}) => (
  <div style={{fontSize: 22, fontWeight: 800, letterSpacing: 4, color, textTransform: 'uppercase', marginBottom: 26}}>{children}</div>
);

/** Strike-through that draws across its child between a and a+0.3 s. */
export const Strike: React.FC<{a: number; children: React.ReactNode; color?: string}> = ({a, children, color = C.red}) => {
  const t = useT();
  const k = interpolate(t, [a - 0.05, a + 0.25], [0, 1], {...clamp, easing: ease});
  // the line only exists once it starts drawing (no stray dash in front of the text before the cue)
  return (
    <span style={{position: 'relative', display: 'inline-block'}}>
      {children}
      {k > 0.001 && <span style={{position: 'absolute', left: -6, top: '50%', height: 5, marginTop: -2, width: `calc((100% + 12px) * ${k})`, background: color, borderRadius: 3}} />}
    </span>
  );
};

export const Wordmark: React.FC<{size: number; dark?: boolean}> = ({size, dark}) => (
  <div style={{fontSize: size, fontWeight: 900, letterSpacing: -size * 0.03, color: dark ? C.white : C.navyDeep, fontFamily: INTER}}>
    AGENTIC <span style={{color: dark ? BLUE_LIGHT : C.blue}}>SCM</span>
  </div>
);

/** Small brand bug, top left (hidden where `hidden` says so). */
export const BrandBug: React.FC<{hidden: (t: number) => boolean}> = ({hidden}) => {
  const t = useT();
  if (hidden(t)) return null;
  const p = interpolate(t, [0.2, 0.7], [0, 1], clamp);
  return (
    <div style={{...base, position: 'absolute', left: 62, top: 42, display: 'flex', alignItems: 'center', gap: 14, opacity: 0.92 * p}}>
      <Wordmark size={30} />
      <div style={{background: C.blue, color: C.white, fontSize: 18, fontWeight: 800, fontStyle: 'italic', padding: '5px 12px', transform: 'skewX(-10deg)'}}>FREE LESSON</div>
    </div>
  );
};

/** Full-screen kinetic line: each word pops on its cue. */
export const Kinetic: React.FC<{a: number; b: number; lines: {txt: string; at: number; color?: string}[][]; size?: number}> = ({a, b, lines, size = 132}) => {
  const t = useT();
  if (t < a || t >= b) return null;
  const zoom = interpolate(t, [a, b], [1.06, 1.0], clamp);
  return (
    <AbsoluteFill>
      <Bg />
      <AbsoluteFill style={{...base, color: C.white, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
        fontSize: size, fontWeight: 900, letterSpacing: -4, lineHeight: 1.08, textTransform: 'uppercase', transform: `scale(${zoom})`, textAlign: 'center'}}>
        {lines.map((ln, i) => (
          <div key={i}>{ln.map((w, k) => {
            const p = popAt(t, w.at - 0.04, 12);
            return <span key={k} style={{display: 'inline-block', opacity: p, transform: `scale(${1.35 - 0.35 * p})`, color: w.color ?? C.white, margin: '0 16px'}}>{w.txt}</span>;
          })}</div>
        ))}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------- captions (word-by-word, active word on a brand-blue pill; same as the About video) ----------
type CW = {w: string; t: number; e: number};
const CHUNKS: CW[][] = (() => {
  const out: CW[][] = [];
  let cur: CW[] = [];
  let src = '';
  for (const x of WORDS) {
    const w = {w: x.w.replace(/[,.;:"“”?!]/g, '').replace(/^\$/, '$'), t: x.t, e: x.e};
    if (!w.w) continue;
    const len = [...cur, w].map((y) => y.w).join(' ').length;
    if (cur.length && (cur.length >= 3 || len > 22 || w.t - cur[cur.length - 1].e > 0.5 || x.src !== src)) { out.push(cur); cur = []; }
    cur.push(w);
    src = x.src;
    if (/[.?!,:]["”]?$/.test(x.w)) { out.push(cur); cur = []; }
  }
  if (cur.length) out.push(cur);
  return out;
})();
/** "skool" in Skool's own letter colours (lowercase, as in their logo). */
const SKOOL_COLORS = ['#2B4FB0', '#E0453A', '#F2B53C', '#5BB5E8', '#E0453A'];
export const SkoolWord: React.FC<{trail?: string; style?: React.CSSProperties}> = ({trail = '', style}) => (
  <span style={{textTransform: 'none', ...style}}>{'skool'.split('').map((ch, i) => <span key={i} style={{color: SKOOL_COLORS[i]}}>{ch}</span>)}{trail}</span>
);
const isSkool = (w: string) => w.toLowerCase().replace(/[^a-z]/g, '') === 'skool';
export const Captions: React.FC<{hide: (t: number) => boolean; bottom?: number; size?: number}> = ({hide, bottom = 40, size = 52}) => {
  const t = useT();
  if (hide(t)) return null;
  let lo = 0, hi = CHUNKS.length - 1, i = -1;
  while (lo <= hi) { const m = (lo + hi) >> 1; if (CHUNKS[m][0].t - 0.05 <= t) { i = m; lo = m + 1; } else hi = m - 1; }
  if (i < 0) return null;
  const c = CHUNKS[i];
  const endT = Math.min(CHUNKS[i + 1]?.[0].t ?? Infinity, c[c.length - 1].e + 0.3);
  if (t > endT) return null;
  const p = popAt(t, c[0].t - 0.05, 13);
  const active = c.findIndex((w, k) => t >= w.t - 0.03 && t < (c[k + 1]?.t ?? w.e + 0.3));
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 200, background: 'linear-gradient(to bottom, rgba(2,6,23,0), rgba(2,6,23,0.45))'}} />
      <div style={{position: 'absolute', left: 0, right: 0, bottom, display: 'flex', justifyContent: 'center', fontFamily: INTER,
        transform: `scale(${0.86 + 0.14 * p})`, opacity: Math.min(1, p * 1.5)}}>
        <div style={{display: 'flex', gap: 10, fontSize: size, fontWeight: 900, letterSpacing: -0.5, textTransform: 'uppercase'}}>
          {c.map((w, k) => {
            const on = k === active;
            const sk = isSkool(w.w);
            return (
              <span key={k} style={{display: 'inline-block', padding: '2px 14px', borderRadius: 14, color: C.white,
                background: on ? (sk ? C.white : C.blue) : sk ? 'rgba(255,255,255,0.92)' : 'transparent', transform: on ? 'scale(1.06)' : undefined,
                WebkitTextStroke: on ? undefined : '7px #0B1220', paintOrder: 'stroke fill',
                textShadow: on ? undefined : '0 4px 14px rgba(0,0,0,0.5)', boxShadow: on ? '0 8px 22px rgba(37,99,235,0.45)' : undefined, ...(sk ? {WebkitTextStroke: undefined, textShadow: undefined} : {})}}>
                {sk ? <SkoolWord trail={w.w.replace(/[A-Za-z]/g, '')} /> : w.w}</span>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** End card: Blueprint banner + one clean line (review: no Classroom -> Blueprint -> Unlock navigation graphics). */
export const EndCard: React.FC<{a: number; line?: React.ReactNode}> = ({a, line}) => {
  const t = useT();
  if (t < a) return null;
  const e = t - a;
  const reveal = interpolate(e, [0, 0.4], [0, 160], {...clamp, easing: Easing.out(Easing.cubic)});
  return (
    <AbsoluteFill style={{clipPath: `circle(${reveal}% at 50% 50%)`}}>
      <Bg />
      <AbsoluteFill style={{...base, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: C.white}}>
        <Rise a={a + 0.15}>
          <div style={{width: 760, height: 760 * (1272 / 2461), borderRadius: 22, overflow: 'hidden', boxShadow: softShadow}}>
            <Img src={staticFile('about_assets/blueprint_banner.jpg')} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
          </div>
        </Rise>
        <Rise a={a + 0.4}><div style={{fontSize: 56, fontWeight: 900, marginTop: 40, letterSpacing: -1.5}}>Build Stocky yourself</div></Rise>
        <Rise a={a + 0.6}><div style={{fontSize: 30, fontWeight: 700, color: BLUE_LIGHT, marginTop: 12}}>{line ?? <>Agentic SCM on <span style={{background: C.white, borderRadius: 8, padding: '0 8px'}}><SkoolWord /></span> → The ERP Agent Blueprint</>}</div></Rise>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** Dark navy studio backdrop (Videos 1-5 screen look) that cross-fades in over the light backdrop for every non-camera scene. */
export const ScreenBg: React.FC<{amount: (t: number) => number}> = ({amount}) => {
  const t = useT();
  const k = amount(t);
  if (k < 0.002) return null;
  return <AbsoluteFill style={{opacity: k}}><Bg /></AbsoluteFill>;
};
