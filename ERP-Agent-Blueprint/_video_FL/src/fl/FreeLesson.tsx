/**
 * Agentic SCM — free lesson (long intro), About-video style: keyed presenter over the light brand backdrop, jump cuts with
 * punch-ins, word-pinned graphics, real screen sections in a floating browser, word-by-word captions, SFX and a music bed.
 */
import React from 'react';
import {AbsoluteFill, Audio, Easing, getInputProps, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame, Video} from 'remotion';
// --props='{"html5":true}': decode camera cut-outs in Chrome (<Video>) instead of the compositor; the 4K render hit
// "No frame found" on clip starts with OffthreadVideo.
const HTML5 = Boolean((getInputProps() as {html5?: boolean}).html5);
import {C} from '../theme';
import {lerp} from '../lib/anim';
import {cam, FPS, Piece, PIECES, seg, SEG_LIST, SPEECH_END, takeStart, TOTAL_FRAMES, voAt, voEnd} from './timeline';
import {BrandBug, Captions, clamp, EndCard, Kinetic, LightBg, ScreenBg, useT} from './ui';
import {CamGfx, KINETIC, SIDE_WINDOWS} from './CamGfx';
import {Calc, Doors, Path, Stocky} from './Screens';

const ease = Easing.inOut(Easing.cubic);
const SIDE_RECT = {x: 1180, y: 130, w: 660, h: 800};
const sideAmount = (t: number) => Math.max(0, ...SIDE_WINDOWS.map(([a, b]) => Math.min(
  interpolate(t, [a - 0.12, a + 0.45], [0, 1], {...clamp, easing: ease}),
  interpolate(t, [b - 0.28, b + 0.18], [1, 0], {...clamp, easing: ease}))));

const PUNCH = [1.0, 1.1, 1.03, 1.15, 1.06, 1.12];
/** Whip zoom (scale overshoot + motion blur) at section starts and a few big beats. */
const WHIPS = [takeStart('lo_1'), takeStart('lo_6'), takeStart('lo_13'), takeStart('lo_21'), takeStart('lo_29'), takeStart('lo_36'), takeStart('lo_41'), takeStart('lo_42')];

const PieceVideo: React.FC<{p: Piece; gi: number}> = ({p, gi}) => {
  const lf = useCurrentFrame();
  const g = (p.f0 + lf) / FPS;
  let s = PUNCH[gi % PUNCH.length] * (1 + 0.03 * (lf / Math.max(1, p.f1 - p.f0)));
  let blur = 0;
  for (const w of WHIPS) {
    if (g >= w && g < w + 0.3) {
      const k = interpolate(g, [w, w + 0.24], [1, 0], {...clamp, easing: Easing.out(Easing.cubic)});
      s *= 1 + 0.14 * k;
      blur = 7 * k;
    }
  }
  const dur = p.f1 - p.f0;
  return (
    <>
      {React.createElement((HTML5 ? Video : OffthreadVideo) as React.FC<any>, {...(HTML5 ? {} : {transparent: true}), muted: true, src: staticFile(`fl/${p.take}.webm`), startFrom: Math.round(p.a * FPS),
        style: {position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 22%',
          transform: `scale(${s})`, transformOrigin: '48% 30%', filter: blur > 0.2 ? `blur(${blur}px)` : undefined}})}
      <Audio src={staticFile(`fl/${p.take}.wav`)} startFrom={Math.round(p.a * FPS)} volume={(f) => Math.min(1, (f + 1) / 3, (dur - f) / 3)} />
    </>
  );
};

const Presenter: React.FC = () => {
  const t = useT();
  const s = sideAmount(t);
  const r = {x: lerp(0, SIDE_RECT.x, s), y: lerp(0, SIDE_RECT.y, s), w: lerp(1920, SIDE_RECT.w, s), h: lerp(1080, SIDE_RECT.h, s), rad: lerp(0, 36, s)};
  return (
    <div style={{position: 'absolute', left: r.x, top: r.y, width: r.w, height: r.h, borderRadius: r.rad, overflow: 'hidden',
      boxShadow: s > 0.01 ? '0 24px 60px rgba(2,6,23,0.35)' : undefined, outline: s > 0.01 ? `${5 * s}px solid rgba(255,255,255,${0.9 * s})` : undefined}}>
      <AbsoluteFill style={{opacity: s, background: 'linear-gradient(160deg, #2563EB 0%, #1E3A8A 100%)'}} />
      {PIECES.map((p, i) => (
        <Sequence key={`${p.take}-${p.idx}`} from={p.f0} durationInFrames={Math.max(1, p.f1 - p.f0)} layout="none">
          <PieceVideo p={p} gi={i} />
        </Sequence>
      ))}
    </div>
  );
};

// ---------- sound ----------
type Sfx = {at: number; kind: 'pop' | 'whoosh' | 'click' | 'ding'; vol?: number};
const scr = SEG_LIST.filter((s) => s.kind === 'scr');
const camSegs = SEG_LIST.filter((s) => s.kind === 'cam');
const SFX: Sfx[] = [
  ...SEG_LIST.slice(1).map((s) => ({at: s.t0 - 0.05, kind: 'whoosh' as const, vol: 0.24})),
  {at: cam('lo_1', 'Meet Sarah'), kind: 'pop'}, {at: cam('lo_2', 'ERP'), kind: 'pop'}, {at: cam('lo_2', 'Excel'), kind: 'pop'}, {at: cam('lo_2', 'emails'), kind: 'pop'}, {at: cam('lo_2', 'Monday'), kind: 'pop'},
  {at: cam('lo_3', '12 hours'), kind: 'pop'}, {at: cam('lo_4', 'buzzes'), kind: 'ding', vol: 0.25}, {at: cam('lo_4', 'She taps'), kind: 'click'}, {at: cam('lo_4', 'Done'), kind: 'ding', vol: 0.28},
  {at: cam('lo_5', 'AI agent'), kind: 'pop'}, {at: cam('lo_6', 'Adithyan') - 0.1, kind: 'pop'}, {at: cam('lo_6', 'build'), kind: 'click'}, {at: cam('lo_7', 'create'), kind: 'pop'},
  {at: cam('lo_8', 'I built'), kind: 'pop'}, {at: cam('lo_10', 'your one job'), kind: 'pop'},
  {at: cam('lo_13', 'A chatbot'), kind: 'click'}, {at: cam('lo_15', 'An automation'), kind: 'click'}, {at: cam('lo_17', 'An AI agent'), kind: 'click'}, {at: cam('lo_18', 'asks the manager'), kind: 'ding', vol: 0.24},
  {at: cam('lo_22', 'The daily stock check'), kind: 'click'}, {at: cam('lo_23', 'Drafting purchase orders'), kind: 'click'}, {at: cam('lo_24', 'Supplier risk'), kind: 'click'}, {at: cam('lo_25', 'The Monday report'), kind: 'click'},
  {at: cam('lo_26', '12 hours down'), kind: 'pop'}, {at: cam('lo_27', 'over'), kind: 'pop'}, {at: cam('lo_28', 'And Sarah still'), kind: 'ding', vol: 0.24},
  {at: voAt('K_02', "what's running low"), kind: 'click', vol: 0.3}, {at: voAt('K_04', 'clicks Approve') + 0.4, kind: 'click', vol: 0.45}, {at: voAt('K_05', 'The draft is in'), kind: 'ding', vol: 0.3},
  {at: voAt('K_07') - 0.2, kind: 'whoosh', vol: 0.26},
  {at: cam('lo_29', 'built for you'), kind: 'pop'}, {at: cam('lo_30', 'you can build'), kind: 'ding', vol: 0.24}, {at: cam('lo_32', 'free ERP'), kind: 'pop'}, {at: cam('lo_33', 'not tied'), kind: 'pop'},
  {at: cam('lo_34', 'normal week'), kind: 'pop'}, {at: cam('lo_36', 'Put it in'), kind: 'pop'}, {at: cam('lo_37', 'close to zero'), kind: 'ding', vol: 0.24},
  {at: takeStart('lo_40'), kind: 'whoosh', vol: 0.3}, {at: cam('lo_41', 'unlock'), kind: 'ding', vol: 0.26}, {at: cam('lo_42', 'Now build'), kind: 'whoosh', vol: 0.22},
  {at: SPEECH_END, kind: 'whoosh'},
];
const VOL = {pop: 0.26, whoosh: 0.28, click: 0.33, ding: 0.3};
const KIN = KINETIC();
const musicVol = (f: number) => {
  const t = f / FPS;
  const inScr = scr.some((s) => t >= s.t0 && t < s.t1);
  const kin = t >= KIN.a && t < KIN.b ? 1 : 0;
  const end = interpolate(t, [SPEECH_END - 0.2, SPEECH_END + 0.3], [0, 1], clamp);
  let v = (inScr ? 0.065 : 0.075) + 0.07 * kin + (0.3 - 0.075) * end;
  v *= interpolate(t, [0, 0.6], [0, 1], clamp) * interpolate(t, [TOTAL_FRAMES / FPS - 1.4, TOTAL_FRAMES / FPS], [1, 0], clamp);
  return v;
};
const VO_KEYS = scr.flatMap((s) => Object.keys(s.voStart));
/** 0..1: how much of the dark navy screen backdrop shows (every non-camera scene). */
const screenAmount = (t: number) => Math.max(0, ...scr.map((s) => Math.min(
  interpolate(t, [s.t0 - 0.15, s.t0 + 0.3], [0, 1], {...clamp, easing: ease}),
  interpolate(t, [s.t1 - 0.3, s.t1 + 0.1], [1, 0], {...clamp, easing: ease}))));

/** Brand bug only over the presenter (camera parts), never over the browser or kinetic type. */
const bugHidden = (t: number) => !camSegs.some((s) => t >= s.t0 && t < s.t1) || (t >= KIN.a && t < KIN.b) || t >= SPEECH_END;
const capHidden = (t: number) => (t >= KIN.a && t < KIN.b) || t >= SPEECH_END - 0.02;

export const FreeLesson: React.FC = () => (
  <AbsoluteFill style={{background: C.paper}}>
    <LightBg />
    <ScreenBg amount={screenAmount} />
    <Presenter />
    <BrandBug hidden={bugHidden} />
    <CamGfx />
    <Doors />
    <Calc />
    <Stocky />
    <Path />
    <Captions hide={capHidden} />
    <Kinetic {...KIN} size={120} />
    <EndCard a={SPEECH_END} />
    <Audio src={staticFile('fl/bed.wav')} volume={musicVol} />
    {VO_KEYS.map((k) => (
      <Sequence key={k} from={Math.round(voAt(k) * FPS)} durationInFrames={Math.round((voEnd(k) - voAt(k)) * FPS) + 15} layout="none">
        <Audio src={staticFile(`vo/${k}.mp3`)} />
      </Sequence>
    ))}
    {SFX.map((s, i) => (
      <Sequence key={i} from={Math.max(0, Math.round(s.at * FPS))} durationInFrames={45} layout="none">
        <Audio src={staticFile(`sfx/${s.kind}.wav`)} volume={s.vol ?? VOL[s.kind]} />
      </Sequence>
    ))}
  </AbsoluteFill>
);
export const SEGS_FOR_ROOT = SEG_LIST;
export {seg};
