import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {C, FPS, INTER} from '../theme';
import {pop, prog} from '../lib/anim';
import {StockyBot} from '../components/Art';
import {OnCamSegment, Graphic} from '../components/OnCam';
import {Bg} from '../components/Bg';
import {BurnedCaptions} from '../components/BurnedCaptions';
import {Chip} from '../components/Gfx';
import {PauseCard} from '../v06/gfx6';
import {beatLayout, EXTRA_AFTER, fullLayout, HOLD_SECS, ScreenSeg8, Seg8, THINK_LEAD, thinkSeconds} from './timeline';
import {vdur} from './cues';
import {SECTIONS8} from './screens';
import {v08Graphics} from './oncam';
import capwords08 from '../data/capwords08.json';

const SCREEN_INSET = {scale: 0.97, top: 2};
export const ScreenSegment8: React.FC<{seg: ScreenSeg8}> = ({seg}) => {
  const {starts} = beatLayout(seg.beats);
  const S = SECTIONS8[seg.section];
  return (
    <AbsoluteFill>
      <Bg />
      <AbsoluteFill style={{transform: `translateY(${SCREEN_INSET.top}px) scale(${SCREEN_INSET.scale})`, transformOrigin: '50% 0%'}}><S starts={starts} /></AbsoluteFill>
      <Audio src={staticFile('sfx/whoosh.wav')} volume={0.35} />
      {seg.beats.map((k) => (<Sequence key={k} from={Math.round(starts[k] * FPS)} layout="none"><Audio src={staticFile(`vo08/${k}.mp3`)} /></Sequence>))}
    </AbsoluteFill>
  );
};
const hintChips = (items: string[]) => <div style={{display: 'flex', gap: 12, flexWrap: 'wrap'}}>{items.map((t) => <Chip key={t} size={28} bg="rgba(255,255,255,0.12)" color={C.white}>{t}</Chip>)}</div>;
const Think8: React.FC<{beat: string}> = ({beat}) => {
  const f = useCurrentFrame();
  const total = Math.round(thinkSeconds(beat) * FPS);
  return (
    <AbsoluteFill style={{fontFamily: INTER}}>
      <Bg />
      <PauseCard f={f} total={total - 10} question="Stocky says: place any urgent orders now, before the storm. Before you act on that, what would you check?"
        hint={hintChips(['Stock on hand to cover the gap?', "The supplier's own holiday calendar?", 'The official weather service?'])} hintAt={Math.round((THINK_LEAD + 2) * FPS)} />
      <Audio src={staticFile('sfx/whoosh.wav')} volume={0.3} />
      <Sequence from={Math.round(THINK_LEAD * FPS)} layout="none"><Audio src={staticFile(`vo08/${beat}.mp3`)} /></Sequence>
    </AbsoluteFill>
  );
};
/** Silent hold after the on-camera Pause & Think question (clip 15). */
const Hold8: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{fontFamily: INTER}}>
      <Bg />
      <PauseCard f={f} total={Math.round(HOLD_SECS * FPS) - 10} question="Your top 3 suppliers: which city is each one in, and what outside event has hurt you there before?"
        hint={hintChips(['A storm', 'A holiday', 'A strike', 'Something else'])} hintAt={20} />
      <Audio src={staticFile('sfx/whoosh.wav')} volume={0.3} />
    </AbsoluteFill>
  );
};
let G: Record<string, Graphic[]> | null = null;
const graphics = () => (G ??= v08Graphics());
const EndCard8: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{fontFamily: INTER}}>
      <Bg />
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', textAlign: 'center'}}>
        <div style={{transform: `scale(${0.7 + 0.3 * pop(f, 0)})`}}><StockyBot size={200} f={f} wave={f < 50} /></div>
        <div style={{fontSize: 30, fontWeight: 800, letterSpacing: 5, color: C.hi, textTransform: 'uppercase', marginTop: 20, opacity: prog(f, 6, 16)}}>The ERP Agent Blueprint</div>
        <div style={{fontSize: 70, fontWeight: 800, color: C.white, marginTop: 12, opacity: prog(f, 10, 22)}}>See you in Video 9</div>
        <div style={{fontSize: 32, fontWeight: 600, color: 'rgba(255,255,255,0.7)', marginTop: 12, opacity: prog(f, 16, 28)}}>Memory and Reports</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
export const SegmentView8: React.FC<{seg: Seg8}> = ({seg}) => {
  if (seg.kind === 'oncam') return <OnCamSegment clip={seg.clip} from={seg.from} to={seg.to} keeps={seg.keeps} graphics={graphics()[seg.id] ?? []} punch={seg.clip % 2 === 0 ? 1.1 : 1.0} srcDir="oncam08" faceX={46} />;
  if (seg.kind === 'think') return <Think8 beat={seg.beat} />;
  if (seg.kind === 'hold') return <Hold8 />;
  if (seg.kind === 'pause') return (<><EndCard8 /><Audio src={staticFile('sfx/ding.wav')} volume={0.35} /></>);
  return <ScreenSegment8 seg={seg} />;
};
export const Main08: React.FC<{only?: string}> = ({only}) => {
  const items = fullLayout();
  const base = only ? items.find((x) => x.seg.id === only)?.from ?? 0 : 0;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {items.filter((x) => !only || x.seg.id === only).map(({seg, from, dur}) => (
        <Sequence key={seg.id} from={from - base} durationInFrames={dur} name={seg.id}><SegmentView8 seg={seg} /></Sequence>
      ))}
      <BurnedCaptions offset={base / FPS} words={capwords08 as [string, number, number][]} />
    </AbsoluteFill>
  );
};
export {EXTRA_AFTER, vdur};
