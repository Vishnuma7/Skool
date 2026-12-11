// Build soft captions (SRT + VTT) for the whole video from the same timeline the render uses.
// usage: npx tsx tools_captions04full.ts <outBase>   e.g. ../Video_04/Edit/V04_captions
import fs from 'fs';
import words from './src/data/words_c2.json';
import {clipToSeg} from './src/timeline';
import {layout} from './src/c2/timeline';

type Wd = {w: string; t: number; e: number};
const FPS = 30;
// Whisper mishearings → what was actually said (clip, wrong words, right words)
const FIXES: [number, string, string][] = [
  [1, 'communicate over our requirements.', 'communicate our requirements.'],
  [2, 'conducting the supplier,', 'contacting the supplier,'], [2, 'write a personal email', 'write a professional email'],
  [2, 'polite but personal tone.', 'polite but professional tone.'], [2, 'an update or delay in delivery', 'an update on a delayed delivery'],
  [3, 'supply protection,', 'supplier quotation,'], [3, 'what roles it should follow', 'what rules it should follow'], [3, 'should not ask you.', 'should not assume.'],
  [5, 'proportional tone,', 'professional tone,'], [5, 'giving well instructions.', 'giving vague instructions.'], [5, 'Rounding is', 'Prompting is'],
  [5, 'failing it.', 'refining it.'], [5, 'a simple or email', 'a simpler email'],
  [6, 'and Constimates.', 'and Constraints.'], [6, 'activity charts below.', 'activity attached below.'],
];
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');

const clipWords = (clip: number): Wd[] => {
  let ws: Wd[] = ((words as any)[String(clip)] as [string, number, number][]).filter(([w]) => w && !w.startsWith('[') && w !== '-')
    .map(([w, t, e]) => ({w, t, e: Math.max(e, t + 0.15)}));
  for (const [c, bad, good] of FIXES) {
    if (c !== clip) continue;
    const b = bad.split(' ');
    for (let i = 0; i + b.length <= ws.length; i++) {
      if (b.every((x, j) => norm(ws[i + j].w) === norm(x))) {
        const g = good.split(' ');
        const t0 = ws[i].t, t1 = ws[i + b.length - 1].e;
        const repl = g.map((w, j) => ({w, t: t0 + ((t1 - t0) * j) / g.length, e: t0 + ((t1 - t0) * (j + 1)) / g.length}));
        ws.splice(i, b.length, ...repl);
        break;
      }
    }
  }
  return ws;
};

const all: Wd[] = [];
for (const {seg, from} of layout()) {
  const base = from / FPS;
  if (seg.kind === 'clip') {
    for (const w of clipWords(seg.clip)) {
      if (w.t < seg.from - 0.05 || w.t >= seg.to) continue;
      const t0 = clipToSeg(seg.keeps, Math.max(w.t, seg.from), true)!;
      const t1 = clipToSeg(seg.keeps, Math.min(w.e, seg.to), true)!;
      all.push({w: w.w, t: base + t0, e: base + Math.max(t1, t0 + 0.12)});
    }
  }
}

// group into cues: ≤ 2 lines × 42 chars, break after sentence end or long pause, ≤ 6.5 s
type Cue = {t: number; e: number; text: string};
const cues: Cue[] = [];
let cur: Wd[] = [];
const flush = () => {
  if (!cur.length) return;
  const text = cur.map((x) => x.w).join(' ');
  // split into ≤2 balanced lines
  let lines = [text];
  if (text.length > 42) {
    let best = 0, bd = 1e9;
    for (let i = 1; i < cur.length; i++) {
      const a = cur.slice(0, i).map((x) => x.w).join(' ');
      const b = cur.slice(i).map((x) => x.w).join(' ');
      if (a.length <= 42 && b.length <= 42 && Math.abs(a.length - b.length) < bd) { bd = Math.abs(a.length - b.length); best = i; }
    }
    if (best) lines = [cur.slice(0, best).map((x) => x.w).join(' '), cur.slice(best).map((x) => x.w).join(' ')];
    else {
      // cannot fit 2×42: emit the first ≤42-char chunk as its own cue and continue with the rest
      let i = 1;
      while (i < cur.length && cur.slice(0, i + 1).map((x) => x.w).join(' ').length <= 42) i++;
      const head = cur.slice(0, i), tail = cur.slice(i);
      cues.push({t: head[0].t, e: head[head.length - 1].e + 0.1, text: head.map((x) => x.w).join(' ')});
      cur = tail; flush(); return;
    }
  }
  cues.push({t: cur[0].t, e: cur[cur.length - 1].e + 0.25, text: lines.join('\n')});
  cur = [];
};
for (let i = 0; i < all.length; i++) {
  const w = all[i];
  const next = all[i + 1];
  const len = [...cur, w].map((x) => x.w).join(' ').length;
  if (cur.length && (len > 72 || w.t - cur[cur.length - 1].e > 0.9 || w.e - cur[0].t > 6.5)) flush();
  cur.push(w);
  const endSentence = /[.?!]["”]?$/.test(w.w);
  const curLen = cur.map((x) => x.w).join(' ').length;
  if ((endSentence && curLen > 18) || (/[,;:]$/.test(w.w) && curLen > 60) || !next) flush();
}
for (let i = 0; i < cues.length - 1; i++) cues[i].e = Math.min(cues[i].e, cues[i + 1].t - 0.04);

const ts = (s: number, sep: string) => {
  const ms = Math.max(0, Math.round(s * 1000));
  const h = Math.floor(ms / 3600000), m = Math.floor((ms % 3600000) / 60000), sec = Math.floor((ms % 60000) / 1000), r = ms % 1000;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}${sep}${String(r).padStart(3, '0')}`;
};
const out = process.argv[2] ?? 'work/vc2/C2_captions';
fs.writeFileSync('src/data/capwords_c2.json', JSON.stringify(all.map((w) => [w.w, +w.t.toFixed(3), +w.e.toFixed(3)])));
fs.writeFileSync(`${out}.srt`, cues.map((c, i) => `${i + 1}\n${ts(c.t, ',')} --> ${ts(c.e, ',')}\n${c.text}\n`).join('\n'));
fs.writeFileSync(`${out}.vtt`, 'WEBVTT\n\n' + cues.map((c) => `${ts(c.t, '.')} --> ${ts(c.e, '.')}\n${c.text}\n`).join('\n'));
const long = cues.filter((c) => c.text.split('\n').some((l) => l.length > 42));
console.log('cues', cues.length, 'over-42 lines', long.length, long.slice(0, 3).map((c) => c.text));
