import {FPS} from '../theme';
import clips from '../../work/vc1/clips.json';
import words from '../data/words_c1.json';

/** Claude course · Module 1 · Chapter 1. Clips 1 & 6 on camera, 2–5 screen recordings (OBS, face bubble). */
export type Seg = {kind: 'title' | 'end' | 'hold'; id: string; dur: number} | {kind: 'clip'; id: string; clip: number; from: number; to: number; keeps: [number, number][]};
type ClipInfo = {duration: number; from: number; to: number; keeps?: [number, number][]};
export const clipInfo = (n: number) => (clips as unknown as Record<string, ClipInfo>)[String(n)];
/** Filler sounds ("aaa", "uh") found between words in the demo clip: cut out (clip seconds). */
const CUTS: Record<number, [number, number][]> = {4: [[7.10, 7.42], [18.33, 18.96], [37.82, 38.72], [54.64, 54.96], [59.66, 60.18], [94.05, 95.24], [113.49, 113.90]]};
const subtract = (keeps: [number, number][], cuts: [number, number][]) => cuts.reduce((ks, [c0, c1]) => ks.flatMap(([a, b]) => {
  if (c1 <= a || c0 >= b) return [[a, b] as [number, number]];
  const out: [number, number][] = []; if (c0 > a) out.push([a, c0]); if (c1 < b) out.push([c1, b]); return out;
}), keeps);
const cl = (n: number): Seg => {
  const c = clipInfo(n);
  const keeps = subtract((c.keeps ?? [[c.from, c.to]]).map(([a, b]) => [Math.max(a, c.from), Math.min(b, c.to)] as [number, number]), CUTS[n] ?? []).filter(([a, b]) => b - a > 0.05);
  return {kind: 'clip', id: `c${n}`, clip: n, from: c.from, to: c.to, keeps};
};
export const TITLE = 6.5, HOLD = 6, END = 5.5;
export const SEGS: Seg[] = [
  {kind: 'title', id: 'title', dur: TITLE},
  cl(1), cl(2), cl(3), cl(4), cl(5), cl(6),
  {kind: 'hold', id: 'think', dur: HOLD},
  {kind: 'end', id: 'end', dur: END},
];
const kept = (k: [number, number][]) => k.reduce((x, [a, b]) => x + (b - a), 0);
export const segSeconds = (s: Seg) => (s.kind === 'clip' ? kept(s.keeps) : s.dur);
export const layout = () => {
  let f = 0;
  return SEGS.map((s) => { const dur = Math.round(segSeconds(s) * FPS); const r = {seg: s, from: f, dur}; f += dur; return r; });
};
export const TOTAL = layout().reduce((a, b) => a + b.dur, 0);

type W = [string, number, number];
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
/** Clip-time seconds where `phrase` begins in clip `clip`. */
export const cue = (clip: number, phrase: string, nth = 0): number => {
  const list = (words as unknown as Record<string, W[]>)[String(clip)] ?? [];
  const target = phrase.split(/\s+/).map(norm).filter(Boolean);
  let hits = 0;
  for (let i = 0; i <= list.length - target.length; i++) {
    if (target.every((t, j) => norm(list[i + j][0]) === t || (j === target.length - 1 && norm(list[i + j][0]).startsWith(t)))) { if (hits === nth) return list[i][1]; hits++; }
  }
  throw new Error(`cue not found: "${phrase}" in clip ${clip}`);
};
