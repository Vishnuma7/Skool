// Video 5 screen-section engine: a section is a list of timed screenshots + highlights + cursor keys + side cards.
import React from 'react';
import {AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {C, FPS, INTER, shadow} from '../theme';
import {pop, prog} from '../lib/anim';
import {vcue} from '../lib/cues';
import {Bg} from '../components/Bg';
import {BrowserFrame, Box, CK, Cursor, FRAME, Overlay, PAGE_H, Rect, TABS} from './kit';
import caps from '../data/caps5.json';

Object.assign(TABS, {
  n8nio: {id: 'n8nio', title: 'AI Workflow Automation - n8n', url: 'n8n.io', color: '#EA4B71', letter: 'n', logo: 'n8n_mark'},
  n8nreg: {id: 'n8nreg', title: 'Sign up - n8n', url: 'app.n8n.cloud/register', color: '#EA4B71', letter: 'n', logo: 'n8n_mark'},
  n8n5: {id: 'n8n5', title: 'V05 Hello World - n8n', url: 'brightleaf.app.n8n.cloud/workflow/6NfBNlkIplvhEgsT', color: '#EA4B71', letter: 'n', logo: 'n8n_mark'},
  n8nHome: {id: 'n8nHome', title: 'Overview - n8n', url: 'brightleaf.app.n8n.cloud/home/workflows', color: '#EA4B71', letter: 'n', logo: 'n8n_mark'},
  console: {id: 'console', title: 'Claude Console', url: 'platform.claude.com', color: '#D97757', letter: '✳', logo: 'claude_mark'},
  mail: {id: 'mail', title: 'Inbox (1) - sarah.mitchell@brightleafsupplies.com - BrightLeaf Supplies Mail', url: 'mail.google.com', color: '#EA4335', letter: 'M', logo: 'gmail'},
});

export type Rs = Record<string, Rect | null>;
/** Element rects of a capture (page px). */
export const R = (name: string): Rs => ((caps as unknown as Record<string, Rs>)[name] ?? {});
export const rr = (name: string, key: string): Rect | null => R(name)[key] ?? null;
/** Center point of a capture element (page px). */
export const at = (name: string, key: string, dx = 0, dy = 0) => {
  const r = rr(name, key);
  return r ? {x: r.x + r.w / 2 + dx, y: r.y + r.h / 2 + dy} : {x: 960, y: 540};
};

/** Cue helper for a section: T('S2_03', 'doorbell') = seconds into the section. */
export const useCues = (starts: Record<string, number>) => (k: string, phrase?: string, nth = 0) => starts[k] + (phrase ? vcue(k, phrase, nth) : 0);

export type Span = {t: number; shot?: string; page?: React.ReactNode; tab: string; url?: React.ReactNode; tabs?: string[]};
export type BoxS = {r: Rect | null | undefined; a: number; b: number; color?: string; pad?: number};
export type CardS = {a: number; b: number; title: string; icon?: React.ReactNode; body: React.ReactNode; top?: number; right?: number; left?: number; width?: number; accent?: string; inline?: boolean};
export type MagS = {shot: string; r: Rect | null | undefined; a: number; b: number; left?: number; top?: number; width?: number; pad?: number};
/** Page-space paint (inside the browser page, 1920x1080 coords), shown a..b. */
export type PaintS = {a: number; b: number; node: React.ReactNode};
export type BannerS = {a: number; b: number; text: React.ReactNode};
/** Paint-overs (page px) on top of a capture: e.g. blur a billing block. */
export type CoverS = {a: number; b: number; r: Rect; kind: 'blur' | 'solid'; color?: string; label?: string};

const XF = 0.22;   // screenshot cross-fade (s)

// v2 review: every card / zoom goes in a SIDE PANEL. While one is up, the browser window shrinks to the left so nothing
// covers the screen; the card or zoom sits on the right. Intervals closer than SIDE_JOIN s are merged (no bouncing).
// v3 review: side layout reverted (it broke focus and shrank the screen). Cards and zooms OVERLAP the full-size window again,
// each placed over an empty part of the page so no UI element, banner or caption is cut in half.
const SIDE_LAYOUT = false;
export const SIDE = {s: 0.68, x: 36, panelX: 1236, panelW: 650};
const SIDE_H = (FRAME.chrome + PAGE_H) * SIDE.s;
const SIDE_TX = SIDE.x - FRAME.x * SIDE.s, SIDE_TY = (1080 - SIDE_H) / 2 - FRAME.y * SIDE.s;
const SIDE_JOIN = 1.2, SIDE_EASE = 0.45;
const cl = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const sideAmount = (t: number, iv: [number, number][]) => {
  const xs = [...iv].sort((p, q) => p[0] - q[0]);
  const merged: [number, number][] = [];
  for (const [a, b] of xs) {
    const last = merged[merged.length - 1];
    if (last && a - last[1] < SIDE_JOIN) last[1] = Math.max(last[1], b); else merged.push([a, b]);
  }
  let k = 0;
  for (const [a, b] of merged) k = Math.max(k, Math.min(interpolate(t, [a - SIDE_EASE, a], [0, 1], cl), interpolate(t, [b, b + SIDE_EASE], [1, 0], cl)));
  return k * k * (3 - 2 * k);
};

export const Flow: React.FC<{spans: Span[]; tabs: string[]; boxes?: BoxS[]; cursor?: CK[]; cards?: CardS[]; mags?: MagS[]; banners?: BannerS[]; covers?: CoverS[];
  paints?: PaintS[]; side?: [number, number][]; children?: React.ReactNode; end?: number}> = ({
  spans, tabs, boxes = [], cursor = [], cards = [], mags = [], banners = [], covers = [], paints = [], side = [], children, end = 1e9,
}) => {
  const f = useCurrentFrame();
  const t = f / FPS;
  let i = 0;
  while (i < spans.length - 1 && t >= spans[i + 1].t) i++;
  const cur = spans[i];
  const prev = i > 0 ? spans[i - 1] : null;
  const fadeIn = prev ? interpolate(t, [cur.t, cur.t + XF], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) : 1;
  const out = 1 - prog(f, Math.round(end * FPS), Math.round((end + 0.4) * FPS));
  const layer = (s: Span, o: number, k: string) => (
    <div key={k} style={{position: 'absolute', inset: 0, opacity: o}}>
      {s.shot && <Img src={staticFile(`cap/${s.shot}.png`)} style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080}} />}
      {s.page}
    </div>
  );
  if (process.env.REMOTION_DUMP === '1' && f === 0) {
    console.log('DUMP' + JSON.stringify({cards: cards.map((c) => ({a: c.a, b: c.b, title: c.title, top: c.top, left: c.left, right: c.right, width: c.width})),
      mags: mags.map((m) => ({a: m.a, b: m.b, shot: m.shot, left: m.left, top: m.top, width: m.width})), banners: banners.map((x) => ({a: x.a, b: x.b}))}));
  }
  const k = !SIDE_LAYOUT ? 0 : sideAmount(t, [...cards.map((c) => [c.a, Math.min(c.b, end)] as [number, number]), ...mags.map((m) => [m.a, m.b] as [number, number]), ...side]);
  const sx = 1 + (SIDE.s - 1) * k;
  return (
    <AbsoluteFill style={{opacity: out}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transformOrigin: '0 0',
        transform: k > 0.001 ? `translate(${SIDE_TX * k}px, ${SIDE_TY * k}px) scale(${sx})` : undefined}}>
        <BrowserFrame tabs={cur.tabs ?? tabs} active={cur.tab} url={cur.url}>
          {prev && fadeIn < 1 && layer(prev, 1, 'p')}
          {layer(cur, fadeIn, 'c')}
          {covers.filter((c) => t >= c.a && t <= c.b).map((c, k2) => (
            <div key={k2} style={{position: 'absolute', left: c.r.x, top: c.r.y, width: c.r.w, height: c.r.h, borderRadius: c.kind === 'solid' ? 0 : 12,
              background: c.kind === 'solid' ? c.color ?? '#fff' : 'rgba(241,245,249,0.75)', backdropFilter: c.kind === 'blur' ? 'blur(14px)' : undefined,
              display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: INTER, fontSize: 22, fontWeight: 700, color: C.slate}}>{c.label}</div>
          ))}
          {paints.filter((p) => t >= p.a - 0.05 && t <= p.b + 0.4).map((p, k2) => {
            const o = Math.min(prog(f, Math.round(p.a * FPS), Math.round(p.a * FPS) + 8), 1 - prog(f, Math.round(p.b * FPS), Math.round(p.b * FPS) + 9));
            return <div key={k2} style={{position: 'absolute', inset: 0, opacity: o}}>{p.node}</div>;
          })}
        </BrowserFrame>
        <Overlay>
          {boxes.map((b, k2) => <Box key={k2} r={b.r} a={b.a} b={b.b} color={b.color} pad={b.pad} />)}
          {cursor.length > 0 && <Cursor keys={cursor} />}
        </Overlay>
      </div>
      {k > 0.001 && (
        <div style={{position: 'absolute', left: SIDE.panelX, top: 0, width: SIDE.panelW, height: 1080, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 26,
          opacity: k, transform: `translateX(${(1 - k) * 80}px)`}}>
          {mags.map((m, k2) => <SideMag key={k2} {...m} />)}
          {cards.map((c, k2) => <Card key={k2} {...c} inline />)}
        </div>
      )}
      {!SIDE_LAYOUT && mags.map((m, k2) => <OverMag key={k2} {...m} />)}
      {!SIDE_LAYOUT && cards.map((c, k2) => <Card key={k2} {...c} />)}
      {banners.map((b, k2) => <Banner key={k2} {...b} />)}
      {children}
    </AbsoluteFill>
  );
};

/** A zoom of part of a capture, overlapping the window at (left, top) with the given width (default: right side). */
export const OverMag: React.FC<MagS> = ({shot, r, a, b, left, top = 140, width = 600, pad = 10}) => {
  const f = useCurrentFrame();
  const t = f / FPS;
  if (!r || t < a - 0.1 || t > b + 0.5) return null;
  const p = pop(f, Math.round(a * FPS), 15);
  const o = 1 - prog(f, Math.round(b * FPS), Math.round(b * FPS) + 9);
  const rw = r.w + pad * 2, rh = r.h + pad * 2, sc = width / rw;
  return (
    <div style={{position: 'absolute', left: left ?? 1920 - 60 - width, top, width, height: rh * sc, borderRadius: 20, overflow: 'hidden', background: C.white,
      boxShadow: `0 0 0 5px ${C.hi}, ${shadow}`, opacity: Math.min(p, o), transform: `scale(${0.94 + 0.06 * p})`}}>
      <Img src={staticFile(`cap/${shot}.png`)} style={{position: 'absolute', width: 1920 * sc, height: 1080 * sc, left: -(r.x - pad) * sc, top: -(r.y - pad) * sc}} />
    </div>
  );
};

/** A zoom of part of a capture, shown in the side panel (full panel width). */
export const SideMag: React.FC<MagS> = ({shot, r, a, b, pad = 10}) => {
  const f = useCurrentFrame();
  const t = f / FPS;
  if (!r || t < a - 0.1 || t > b + 0.5) return null;
  const p = pop(f, Math.round(a * FPS), 15);
  const o = 1 - prog(f, Math.round(b * FPS), Math.round(b * FPS) + 9);
  const w = SIDE.panelW, rw = r.w + pad * 2, rh = r.h + pad * 2, sc = w / rw;
  return (
    <div style={{position: 'relative', width: w, height: rh * sc, borderRadius: 20, overflow: 'hidden', background: C.white, flexShrink: 0,
      boxShadow: `0 0 0 5px ${C.hi}, ${shadow}`, opacity: Math.min(p, o), transform: `scale(${0.94 + 0.06 * p})`}}>
      <Img src={staticFile(`cap/${shot}.png`)} style={{position: 'absolute', width: 1920 * sc, height: 1080 * sc, left: -(r.x - pad) * sc, top: -(r.y - pad) * sc}} />
    </div>
  );
};

export const Card: React.FC<CardS> = ({a, b, title, icon, body, top = 300, right = 40, left, width = 560, accent = C.hi, inline}) => {
  const f = useCurrentFrame();
  const t = f / FPS;
  if (t < a - 0.1 || t > b + 0.5) return null;
  const p = pop(f, Math.round(a * FPS), 14);
  const o = 1 - prog(f, Math.round(b * FPS), Math.round(b * FPS) + 9);
  const pos: React.CSSProperties = inline ? {position: 'relative', width: SIDE.panelW, flexShrink: 0} : {position: 'absolute', top, width, ...(left !== undefined ? {left} : {right})};
  return (
    <div style={{...pos, boxSizing: 'border-box', padding: '28px 32px', borderRadius: 26, background: C.white, boxShadow: `0 0 0 5px ${accent}, ${shadow}`,
      color: C.navy, fontFamily: INTER, opacity: Math.min(p, o), transform: `translateX(${(1 - p) * (left !== undefined && !inline ? -60 : 60)}px)`}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 14, fontSize: 34, fontWeight: 800, marginBottom: 12}}>{icon}{title}</div>
      <div style={{fontSize: 28, fontWeight: 600, color: C.slate, lineHeight: 1.38}}>{body}</div>
    </div>
  );
};

/** The script's ON-SCREEN TEXT: a dark pill across the bottom of the browser area. */
export const Banner: React.FC<BannerS> = ({a, b, text}) => {
  const f = useCurrentFrame();
  const t = f / FPS;
  if (t < a - 0.1 || t > b + 0.5) return null;
  const p = pop(f, Math.round(a * FPS), 15);
  const o = 1 - prog(f, Math.round(b * FPS), Math.round(b * FPS) + 9);
  return (
    <div style={{position: 'absolute', left: 0, right: 0, bottom: 48, display: 'flex', justifyContent: 'center', opacity: Math.min(p, o), transform: `translateY(${(1 - p) * 30}px)`}}>
      <div style={{maxWidth: 1500, padding: '20px 38px', borderRadius: 999, background: 'rgba(15,23,42,0.94)', color: C.white, fontFamily: INTER, fontSize: 33, fontWeight: 700,
        boxShadow: `0 0 0 4px ${C.hi}, ${shadow}`, textAlign: 'center'}}>{text}</div>
    </div>
  );
};

/** Section wrapper: dark studio background + the flow. */
export const Section: React.FC<{children: React.ReactNode}> = ({children}) => (
  <AbsoluteFill style={{fontFamily: INTER}}>
    <Bg />
    {children}
  </AbsoluteFill>
);

/** Readable code/prompt card (the exact text we typed), used beside small UI fields. */
export const TextCard: React.FC<{a: number; b: number; title: string; text: string; top?: number; right?: number; width?: number; fontSize?: number; highlight?: string[]}> = ({
  a, b, title, text, top = 140, right = 40, width = 640, fontSize = 22, highlight = [],
}) => {
  const f = useCurrentFrame();
  const t = f / FPS;
  if (t < a - 0.1 || t > b + 0.5) return null;
  const p = pop(f, Math.round(a * FPS), 15);
  const o = 1 - prog(f, Math.round(b * FPS), Math.round(b * FPS) + 9);
  const lines = text.split('\n');
  return (
    <div style={{position: 'absolute', right, top, width, borderRadius: 24, background: C.white, boxShadow: `0 0 0 5px ${C.hi}, ${shadow}`, overflow: 'hidden', fontFamily: INTER,
      opacity: Math.min(p, o), transform: `translateX(${(1 - p) * 60}px)`}}>
      <div style={{padding: '16px 24px', background: C.navy, color: C.white, fontSize: 25, fontWeight: 800}}>{title}</div>
      <div style={{padding: '18px 24px', fontSize, lineHeight: 1.45, color: C.navy, fontWeight: 600}}>
        {lines.map((l, i) => {
          const hl = highlight.some((h) => l.includes(h));
          return <div key={i} style={{background: hl ? `${C.hi}66` : undefined, borderRadius: 6, padding: hl ? '0 6px' : undefined, minHeight: fontSize * 1.2}}>{l}</div>;
        })}
      </div>
    </div>
  );
};
