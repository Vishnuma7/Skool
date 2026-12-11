import {FPS} from '../theme';
import clips from '../../work/vc3/clips.json';
import words from '../data/words_c3.json';

/** Claude course · Module 1 · Lesson 3. Clips 1 & outro on camera, 2a–6 screen recordings (OBS, face bubble). */
export type Seg = {kind: 'title' | 'end' | 'hold'; id: string; dur: number} | {kind: 'clip'; id: string; clip: string; from: number; to: number; keeps: [number, number][]};
type ClipInfo = {duration: number; from: number; to: number; keeps?: [number, number][]};
export const clipInfo = (n: string) => (clips as unknown as Record<string, ClipInfo>)[n];
/** Filler sounds ("aaa", "uh") between words, found by tools_fillers.py: cut out (clip seconds). */
const CUTS: Record<string, [number, number][]> = {
  '2a': [[51.16, 51.70]],
  '2b': [[81.93, 82.36]],
  '2c': [[22.42, 22.90], [43.86, 44.84], [98.62, 99.22]],
  '2d': [[6.77, 8.16], [12.19, 13.30], [24.06, 24.45], [27.27, 27.64], [84.41, 86.58]],
  '4a': [[17.89, 18.30], [61.80, 62.28]],
  '4b': [[41.71, 42.04]],
  '4c': [[18.56, 18.88]],
  '5a': [[16.87, 17.18], [29.48, 29.80]],
  '5b': [[56.33, 56.64], [61.17, 61.52], [61.94, 62.48], [129.75, 130.54], [134.41, 135.06], [139.17, 139.86], [153.68, 154.04]],
};
const subtract = (keeps: [number, number][], cuts: [number, number][]) => cuts.reduce((ks, [c0, c1]) => ks.flatMap(([a, b]) => {
  if (c1 <= a || c0 >= b) return [[a, b] as [number, number]];
  const out: [number, number][] = []; if (c0 > a) out.push([a, c0]); if (c1 < b) out.push([c1, b]); return out;
}), keeps);
const cl = (n: string): Seg => {
  const c = clipInfo(n);
  const keeps = subtract((c.keeps ?? [[c.from, c.to]]).map(([a, b]) => [Math.max(a, c.from), Math.min(b, c.to)] as [number, number]), CUTS[n] ?? []).filter(([a, b]) => b - a > 0.05);
  return {kind: 'clip', id: `c${n}`, clip: n, from: c.from, to: c.to, keeps};
};
export const TITLE = 6.5, HOLD = 7.5, END = 5.5;
export const SCREEN = ['2a', '2b', '2c', '2d', '3', '4a', '4b', '4c', '5a', '5b', '6'];
export const SEGS: Seg[] = [
  {kind: 'title', id: 'title', dur: TITLE},
  cl('1'), ...SCREEN.map(cl), cl('outro'),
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
export const cue = (clip: string, phrase: string, nth = 0): number => {
  const list = (words as unknown as Record<string, W[]>)[clip] ?? [];
  const target = phrase.split(/\s+/).map(norm).filter(Boolean);
  let hits = 0;
  for (let i = 0; i <= list.length - target.length; i++) {
    if (target.every((t, j) => norm(list[i + j][0]) === t || (j === target.length - 1 && norm(list[i + j][0]).startsWith(t)))) { if (hits === nth) return list[i][1]; hits++; }
  }
  throw new Error(`cue not found: "${phrase}" in clip ${clip}`);
};
