// Video 5 screen-section engine: a section is a list of timed screenshots + highlights + cursor keys + side cards.
import React from 'react';
import {AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {C, FPS, INTER, shadow} from '../theme';
import {pop, prog} from '../lib/anim';
import {vcue} from '../lib/cues';
import {Bg} from '../components/Bg';
import {BrowserFrame, Box, CK, Cursor, Magnify, Overlay, Rect, TABS} from './kit';
import caps from '../data/caps5.json';

Object.assign(TABS, {
  n8nio: {id: 'n8nio', title: 'AI Workflow Automation - n8n', url: 'n8n.io', color: '#EA4B71', letter: 'n', logo: 'n8n_mark'},
  n8nreg: {id: 'n8nreg', title: 'Sign up - n8n', url: 'app.n8n.cloud/register', color: '#EA4B71', letter: 'n', logo: 'n8n_mark'},
  n8n5: {id: 'n8n5', title: 'V05 Hello World - n8n', url: 'brightleaf.app.n8n.cloud/workflow/6NfBNlkIplvhEgsT', color: '#EA4B71', letter: 'n', logo: 'n8n_mark'},
  n8nHome: {id: 'n8nHome', title: 'Overview - n8n', url: 'brightleaf.app.n8n.cloud/home/workflows', color: '#EA4B71', letter: 'n', logo: 'n8n_mark'},
  console: {id: 'console', title: 'Claude Console', url: 'platform.claude.com', color: '#D97757', letter: '✳', logo: 'claude_mark'},
  mail: {id: 'mail', title: 'Inbox - Mail', url: 'mail.brightleafsupplies.com', color: '#2563EB', letter: '✉'},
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
export type CardS = {a: number; b: number; title: string; icon?: React.ReactNode; body: React.ReactNode; top?: number; right?: number; left?: number; width?: number; accent?: string};
export type MagS = {shot: string; r: Rect | null | undefined; a: number; b: number; left: number; top: number; width: number; pad?: number};
export type BannerS = {a: number; b: number; text: React.ReactNode};
/** Paint-overs (page px) on top of a capture: e.g. blur a billing block. */
export type CoverS = {a: number; b: number; r: Rect; kind: 'blur' | 'solid'; color?: string; label?: string};

const XF = 0.22;   // screenshot cross-fade (s)

export const Flow: React.FC<{spans: Span[]; tabs: string[]; boxes?: BoxS[]; cursor?: CK[]; cards?: CardS[]; mags?: MagS[]; banners?: BannerS[]; covers?: CoverS[]; children?: React.ReactNode; end?: number}> = ({
  spans, tabs, boxes = [], cursor = [], cards = [], mags = [], banners = [], covers = [], children, end = 1e9,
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
  return (
    <AbsoluteFill style={{opacity: out}}>
      <BrowserFrame tabs={cur.tabs ?? tabs} active={cur.tab} url={cur.url}>
        {prev && fadeIn < 1 && layer(prev, 1, 'p')}
        {layer(cur, fadeIn, 'c')}
        {covers.filter((c) => t >= c.a && t <= c.b).map((c, k) => (
          <div key={k} style={{position: 'absolute', left: c.r.x, top: c.r.y, width: c.r.w, height: c.r.h, borderRadius: 12,
            background: c.kind === 'solid' ? c.color ?? '#fff' : 'rgba(241,245,249,0.75)', backdropFilter: c.kind === 'blur' ? 'blur(14px)' : undefined,
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: INTER, fontSize: 22, fontWeight: 700, color: C.slate}}>{c.label}</div>
        ))}
      </BrowserFrame>
      <Overlay>
        {boxes.map((b, k) => <Box key={k} r={b.r} a={b.a} b={b.b} color={b.color} pad={b.pad} />)}
        {cursor.length > 0 && <Cursor keys={cursor} />}
      </Overlay>
      {mags.map((m, k) => <Magnify key={k} name={m.shot} r={m.r} a={m.a} b={m.b} left={m.left} top={m.top} width={m.width} pad={m.pad} />)}
      {cards.map((c, k) => <Card key={k} {...c} />)}
      {banners.map((b, k) => <Banner key={k} {...b} />)}
      {children}
    </AbsoluteFill>
  );
};

export const Card: React.FC<CardS> = ({a, b, title, icon, body, top = 300, right = 40, left, width = 560, accent = C.hi}) => {
  const f = useCurrentFrame();
  const t = f / FPS;
  if (t < a - 0.1 || t > b + 0.5) return null;
  const p = pop(f, Math.round(a * FPS), 14);
  const o = 1 - prog(f, Math.round(b * FPS), Math.round(b * FPS) + 9);
  const pos: React.CSSProperties = left !== undefined ? {left} : {right};
  return (
    <div style={{position: 'absolute', ...pos, top, width, padding: '26px 30px', borderRadius: 26, background: C.white, boxShadow: `0 0 0 5px ${accent}, ${shadow}`,
      color: C.navy, fontFamily: INTER, opacity: Math.min(p, o), transform: `translateX(${(1 - p) * (left !== undefined ? -60 : 60)}px)`}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 14, fontSize: 31, fontWeight: 800, marginBottom: 12}}>{icon}{title}</div>
      <div style={{fontSize: 26, fontWeight: 600, color: C.slate, lineHeight: 1.35}}>{body}</div>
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
