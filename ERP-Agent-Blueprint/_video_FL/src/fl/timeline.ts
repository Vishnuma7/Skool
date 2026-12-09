/**
 * Free lesson (long intro) timeline. Camera blocks = jump-cut pieces of the lo_N takes (keeps.json);
 * screen blocks = voice-over paragraphs (vo/timings.json) laid end to end. Everything is mapped to one global clock.
 */
import keepsJson from './keeps.json';
import wordsJson from './words.json';
import vo from '../../vo/timings.json';

export const FPS = 30;
export type Take = string; // 'lo_1' ... 'lo_42'
type VoEntry = {text: string; duration: number; words: {w: string; t: number; d: number}[]};
const VO = vo as unknown as Record<string, VoEntry>;
const KEEPS = keepsJson as unknown as Record<Take, [number, number][]>;
const RAW_WORDS = wordsJson as unknown as Record<Take, [string, number, number][]>;

const range = (a: number, b: number) => Array.from({length: b - a + 1}, (_, i) => `lo_${a + i}`);
export type SegDef = {id: string; kind: 'cam'; takes: Take[]} | {id: string; kind: 'scr'; vo: string[]; lead: number; tail: number};
export const SEGS: SegDef[] = [
  {id: 'hook', kind: 'cam', takes: range(1, 12)},
  {id: 'agent', kind: 'cam', takes: range(13, 20)},
  {id: 'doors', kind: 'scr', vo: ['D_01', 'D_02', 'D_03', 'D_04', 'D_05'], lead: 1.3, tail: 0.6},
  {id: 'cost', kind: 'cam', takes: range(21, 28)},
  {id: 'calc', kind: 'scr', vo: ['C_01', 'C_02'], lead: 0.9, tail: 0.6},
  {id: 'stocky', kind: 'scr', vo: ['K_01', 'K_02', 'K_03', 'K_04', 'K_05', 'K_06', 'K_07'], lead: 1.3, tail: 0.5},
  {id: 'path', kind: 'scr', vo: ['P_01', 'P_02', 'P_03', 'P_04', 'P_05', 'P_06', 'P_07'], lead: 1.0, tail: 0.6},
  {id: 'you', kind: 'cam', takes: range(29, 35)},
  {id: 'outro', kind: 'cam', takes: range(36, 42)},
];
/** Pause before a VO paragraph (s): default 0.45, longer where the screen needs a beat (the live run, the approval). */
const GAP: Record<string, number> = {C_02: 0.9, K_02: 0.6, K_03: 2.4, K_04: 0.6, K_05: 1.0, K_06: 1.3, K_07: 0.6, P_02: 0.35, P_06: 0.8, D_05: 0.7};

export type Piece = {take: Take; idx: number; a: number; b: number; f0: number; f1: number; seg: string};
export type Seg = {id: string; kind: 'cam' | 'scr'; t0: number; t1: number; voStart: Record<string, number>};

/** Quiet lead-in before the first word (review: "Meet Sarah" must not start the instant you press play). */
export const START_PAD = 0.35;
const build = () => {
  const pieces: Piece[] = [];
  const segs: Seg[] = [];
  let acc = START_PAD;
  for (const s of SEGS) {
    const t0 = segs.length ? acc : 0;
    const voStart: Record<string, number> = {};
    if (s.kind === 'cam') {
      for (const take of s.takes) {
        KEEPS[take].forEach(([a, b], idx) => {
          const f0 = Math.round(acc * FPS);
          acc += b - a;
          pieces.push({take, idx, a, b, f0, f1: Math.round(acc * FPS), seg: s.id});
        });
      }
    } else {
      acc += s.lead;
      s.vo.forEach((k, i) => {
        if (i > 0) acc += GAP[k] ?? 0.45;
        voStart[k] = acc;
        acc += VO[k].duration;
      });
      acc += s.tail;
    }
    segs.push({id: s.id, kind: s.kind, t0, t1: acc, voStart});
  }
  return {pieces, segs, total: acc};
};
const B = build();
export const PIECES = B.pieces;
export const SEG_LIST = B.segs;
export const seg = (id: string) => SEG_LIST.find((s) => s.id === id)!;
export const SPEECH_END = B.total;
export const END_CARD = 4.2;
export const TOTAL_FRAMES = Math.round((SPEECH_END + END_CARD) * FPS);

const piecesOf = (take: Take) => PIECES.filter((p) => p.take === take);
export const takeStart = (take: Take) => piecesOf(take)[0].f0 / FPS;
export const takeEnd = (take: Take) => { const ps = piecesOf(take); return ps[ps.length - 1].f1 / FPS; };
/** Take-local seconds -> global seconds (inside a cut: snaps to the next kept piece). */
export const G = (take: Take, t: number) => {
  const ps = piecesOf(take);
  for (const p of ps) {
    if (t < p.a) return p.f0 / FPS;
    if (t <= p.b) return p.f0 / FPS + (t - p.a);
  }
  return ps[ps.length - 1].f1 / FPS;
};

export type Word = {w: string; t: number; e: number; src: string};
const camWords: Word[] = PIECES.length ? Object.keys(KEEPS).flatMap((take) =>
  (RAW_WORDS[take] ?? []).map(([w, s, e]) => ({w, t: G(take, s), e: G(take, Math.max(e, s + 0.12)), src: take}))) : [];
const voWords: Word[] = SEG_LIST.flatMap((s) => Object.entries(s.voStart).flatMap(([k, st]) =>
  VO[k].words.map((x) => ({w: x.w, t: st + x.t, e: st + x.t + Math.max(0.12, x.d), src: k}))));
/** Every caption word on the global clock, in order. */
export const WORDS: Word[] = [...camWords, ...voWords].sort((a, b) => a.t - b.t);

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9$]/g, '');
const findIn = (list: {w: string; t: number}[], phrase: string, nth: number, label: string) => {
  const target = phrase.split(/\s+/).map(norm).filter(Boolean);
  const ws = list.map((x) => norm(x.w));
  let hits = 0;
  for (let i = 0; i <= ws.length - target.length; i++) {
    let ok = true;
    for (let j = 0; j < target.length; j++) if (!(ws[i + j] === target[j] || (j === target.length - 1 && ws[i + j].startsWith(target[j])))) { ok = false; break; }
    if (ok) { if (hits === nth) return list[i].t; hits++; }
  }
  throw new Error(`cue not found: "${phrase}" in ${label}`);
};
/** Global time (s) where `phrase` starts in camera take `take`. */
export const cam = (take: Take, phrase: string, nth = 0) => G(take, findIn((RAW_WORDS[take] ?? []).map(([w, t]) => ({w, t})), phrase, nth, take));
/** Global time (s) where `phrase` starts in VO paragraph `key` (no phrase = paragraph start). */
export const voAt = (key: string, phrase?: string, nth = 0) => {
  const s = SEG_LIST.find((x) => key in x.voStart)!;
  return s.voStart[key] + (phrase ? findIn(VO[key].words, phrase, nth, key) : 0);
};
export const voEnd = (key: string) => voAt(key) + VO[key].duration;
