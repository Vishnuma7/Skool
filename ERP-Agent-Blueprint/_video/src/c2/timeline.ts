import {FPS} from '../theme';
import clips from '../../work/vc2/clips.json';
import words from '../data/words_c2.json';

/** Claude course · Module 1 · Chapter 2. Clips 1 & 6 on camera, 2–5 screen recordings (OBS, face bubble). */
export type Seg = {kind: 'title' | 'end' | 'hold'; id: string; dur: number} | {kind: 'clip'; id: string; clip: number; from: number; to: number; keeps: [number, number][]};
type ClipInfo = {duration: number; from: number; to: number; keeps?: [number, number][]};
export const clipInfo = (n: number) => (clips as unknown as Record<string, ClipInfo>)[String(n)];
/** Filler sounds ("aaa", "uh") found between words in the demo clip: cut out (clip seconds). */
const CUTS: Record<number, [number, number][]> = {
  2: [[37.33, 37.73], [50.95, 52.23]],
  3: [[29.68, 29.95], [52.34, 52.59], [61.40, 62.40]],
  4: [[26.03, 26.27], [42.17, 43.29], [61.22, 62.27], [82.20, 82.75], [85.77, 86.39], [90.35, 91.81], [116.64, 116.97], [137.72, 138.75], [139.86, 140.11]],
  5: [[13.29, 13.75], [18.86, 19.13], [32.79, 33.13], [33.47, 33.75], [36.45, 36.75], [49.89, 51.11], [75.50, 75.83], [96.54, 96.79], [98.55, 99.35]],
  6: [[10.81, 11.09]],
};
const subtract = (keeps: [number, number][], cuts: [number, number][]) => cuts.reduce((ks, [c0, c1]) => ks.flatMap(([a, b]) => {
  if (c1 <= a || c0 >= b) return [[a, b] as [number, number]];
  const out: [number, number][] = []; if (c0 > a) out.push([a, c0]); if (c1 < b) out.push([c1, b]); return out;
}), keeps);
const cl = (n: number): Seg => {
  const c = clipInfo(n);
  const keeps = subtract((c.keeps ?? [[c.from, c.to]]).map(([a, b]) => [Math.max(a, c.from), Math.min(b, c.to)] as [number, number]), CUTS[n] ?? []).filter(([a, b]) => b - a > 0.05);
  return {kind: 'clip', id: `c${n}`, clip: n, from: c.from, to: c.to, keeps};
};
export const TITLE = 6.5, HOLD = 7.5, END = 5.5;
export const SEGS: Seg[] = [
  {kind: 'title', id: 'title', dur: TITLE},
  cl(1), cl(2), cl(3), cl(4), cl(5), cl(6),
  {kind: 'hold', id: 'activity', dur: HOLD},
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
