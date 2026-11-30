import {vdur} from './cues';
import {FPS} from '../theme';
import clips from '../../work/v07/clips.json';
import type {OnCamSeg, PauseSeg} from '../timeline';

export type ScreenSeg7 = {kind: 'screen'; id: string; section: 1 | 2 | 3 | 4 | 5 | 6; beats: string[]};
/** Spoken Pause & Think between on-camera parts: the narrator asks, the question stays 5 s. */
export type ThinkSeg7 = {kind: 'think'; id: string; beat: string};
export type Seg7 = OnCamSeg | PauseSeg | ScreenSeg7 | ThinkSeg7;
export const BEAT_GAP = 0.45;
export const SCREEN_LEAD_IN = 1.0;
export const SCREEN_TAIL = 0.8;
export const EXTRA_AFTER: Record<string, number> = {S3_10q: 5, S2_09: 2.5, S6_07: 1.0, PT1: 5, PT3: 5};
const beats = (s: number, n: number) => Array.from({length: n}, (_, i) => `S${s}_${String(i + 1).padStart(2, '0')}`);
export const SEGMENTS: ScreenSeg7[] = [
  {kind: 'screen', id: 'S1', section: 1, beats: beats(1, 6)},
  {kind: 'screen', id: 'S2', section: 2, beats: beats(2, 9)},
  {kind: 'screen', id: 'S3', section: 3, beats: [...beats(3, 9), 'S3_10q']},
  {kind: 'screen', id: 'S4', section: 4, beats: beats(4, 8)},
  {kind: 'screen', id: 'S5', section: 5, beats: beats(5, 8)},
  {kind: 'screen', id: 'S6', section: 6, beats: beats(6, 7)},
];
export const beatLayout = (keys: string[]) => {
  let t = SCREEN_LEAD_IN;
  const starts: Record<string, number> = {};
  for (const k of keys) { starts[k] = t; t += vdur(k) + (EXTRA_AFTER[k] ?? 0) + BEAT_GAP; }
  return {starts, total: t - BEAT_GAP + SCREEN_TAIL};
};
export const THINK_LEAD = 0.6;
export const thinkSeconds = (beat: string) => THINK_LEAD + vdur(beat) + (EXTRA_AFTER[beat] ?? 0) + 0.6;

type ClipInfo = {duration: number; from: number; to: number; keeps?: [number, number][]};
export const clipInfo = (n: number) => (clips as unknown as Record<string, ClipInfo>)[String(n)];
const CLIP_TO: Record<number, number> = {};
export const END_CARD = 5;
const oc = (clip: number, section: OnCamSeg['section']): OnCamSeg => {
  const c = {...clipInfo(clip)}; if (CLIP_TO[clip]) c.to = CLIP_TO[clip];
  const keeps = (c.keeps ?? [[c.from, c.to]]).map(([a, b]) => [Math.max(a, c.from), Math.min(b, c.to)] as [number, number]).filter(([a, b]) => b - a > 0.05);
  return {kind: 'oncam', id: `c${clip}`, clip, from: c.from, to: c.to, section, keeps: keeps.length ? keeps : [[c.from, c.to]]};
};
const scr = (id: string) => SEGMENTS.find((s) => s.id === id)!;
const range = (a: number, b: number, s: OnCamSeg['section']) => Array.from({length: b - a + 1}, (_, i) => oc(a + i, s));
export const FULL_SEGMENTS: Seg7[] = [
  ...range(1, 7, 'intro'),
  ...range(8, 14, 'story'), {kind: 'think', id: 'pt1', beat: 'PT1'},
  scr('S1'), scr('S2'), scr('S3'),
  ...range(15, 24, 'pause'),
  scr('S4'), scr('S5'), scr('S6'),
  ...range(25, 32, 'outro'), {kind: 'think', id: 'pt3', beat: 'PT3'},
  ...range(33, 44, 'outro'),
  {kind: 'pause', id: 'end', dur: END_CARD},
];
const kept = (k: [number, number][]) => k.reduce((x, [a, b]) => x + (b - a), 0);
export const segSeconds7 = (s: Seg7) => (s.kind === 'oncam' ? kept(s.keeps) : s.kind === 'pause' ? s.dur : s.kind === 'think' ? thinkSeconds(s.beat) : beatLayout(s.beats).total);
export const fullLayout = () => {
  let f = 0;
  return FULL_SEGMENTS.map((s) => { const dur = Math.round(segSeconds7(s) * FPS); const r = {seg: s, from: f, dur}; f += dur; return r; });
};
export const FULL_TOTAL = fullLayout().reduce((a, b) => a + b.dur, 0);
