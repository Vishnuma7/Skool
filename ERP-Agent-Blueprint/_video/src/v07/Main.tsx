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
import {beatLayout, EXTRA_AFTER, fullLayout, ScreenSeg7, Seg7, THINK_LEAD, thinkSeconds} from './timeline';
import {vdur} from './cues';
import {SECTIONS7} from './screens';
import {v07Graphics} from './oncam';
import {TrafficLight} from './gfx7';
import capwords07 from '../data/capwords07.json';

const SCREEN_INSET = {scale: 0.97, top: 2};
export const ScreenSegment7: React.FC<{seg: ScreenSeg7}> = ({seg}) => {
  const {starts} = beatLayout(seg.beats);
  const S = SECTIONS7[seg.section];
  return (
    <AbsoluteFill>
      <Bg />
      <AbsoluteFill style={{transform: `translateY(${SCREEN_INSET.top}px) scale(${SCREEN_INSET.scale})`, transformOrigin: '50% 0%'}}><S starts={starts} /></AbsoluteFill>
      <Audio src={staticFile('sfx/whoosh.wav')} volume={0.35} />
      {seg.beats.map((k) => (<Sequence key={k} from={Math.round(starts[k] * FPS)} layout="none"><Audio src={staticFile(`vo07/${k}.mp3`)} /></Sequence>))}
    </AbsoluteFill>
  );
};
const QUESTIONS: Record<string, {q: string; hint: React.ReactNode}> = {
  PT1: {q: 'Look at your own job: one task that is green, one amber, one red. Which would you hand to an intern first?', hint: <div style={{width: 1100, padding: 24, borderRadius: 24, background: C.white}}><TrafficLight f={999} on={[0, 0, 0]} /></div>},
  PT3: {q: "What is your company's approval limit, and who signs above it?", hint: <Chip size={30} bg={C.amberSoft} color="#92400E">Don't know? That's your first question on Monday.</Chip>},
};
const Think7: React.FC<{beat: string}> = ({beat}) => {
  const f = useCurrentFrame();
  const total = Math.round(thinkSeconds(beat) * FPS);
  const Q = QUESTIONS[beat];
  return (
    <AbsoluteFill style={{fontFamily: INTER}}>
      <Bg />
      <PauseCard f={f} total={total - 10} question={Q.q} hint={Q.hint} hintAt={Math.round((THINK_LEAD + 2) * FPS)} />
      <Audio src={staticFile('sfx/whoosh.wav')} volume={0.3} />
      <Sequence from={Math.round(THINK_LEAD * FPS)} layout="none"><Audio src={staticFile(`vo07/${beat}.mp3`)} /></Sequence>
    </AbsoluteFill>
  );
};
let G: Record<string, Graphic[]> | null = null;
const graphics = () => (G ??= v07Graphics());
const EndCard7: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{fontFamily: INTER}}>
      <Bg />
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', textAlign: 'center'}}>
        <div style={{transform: `scale(${0.7 + 0.3 * pop(f, 0)})`}}><StockyBot size={200} f={f} wave={f < 50} /></div>
        <div style={{fontSize: 30, fontWeight: 800, letterSpacing: 5, color: C.hi, textTransform: 'uppercase', marginTop: 20, opacity: prog(f, 6, 16)}}>The ERP Agent Blueprint</div>
        <div style={{fontSize: 70, fontWeight: 800, color: C.white, marginTop: 12, opacity: prog(f, 10, 22)}}>See you in Video 8</div>
        <div style={{fontSize: 32, fontWeight: 600, color: 'rgba(255,255,255,0.7)', marginTop: 12, opacity: prog(f, 16, 28)}}>Beyond the ERP: Weather, Currency and Holiday APIs</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
export const SegmentView7: React.FC<{seg: Seg7}> = ({seg}) => {
  if (seg.kind === 'oncam') return <OnCamSegment clip={seg.clip} from={seg.from} to={seg.to} keeps={seg.keeps} graphics={graphics()[seg.id] ?? []} punch={seg.clip % 2 === 0 ? 1.1 : 1.0} srcDir="oncam07" faceX={41} />;
  if (seg.kind === 'think') return <Think7 beat={seg.beat} />;
  if (seg.kind === 'pause') return (<><EndCard7 /><Audio src={staticFile('sfx/ding.wav')} volume={0.35} /></>);
  return <ScreenSegment7 seg={seg} />;
};
export const Main07: React.FC<{only?: string}> = ({only}) => {
  const items = fullLayout();
  const base = only ? items.find((x) => x.seg.id === only)?.from ?? 0 : 0;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {items.filter((x) => !only || x.seg.id === only).map(({seg, from, dur}) => (
        <Sequence key={seg.id} from={from - base} durationInFrames={dur} name={seg.id}><SegmentView7 seg={seg} /></Sequence>
      ))}
      <BurnedCaptions offset={base / FPS} words={capwords07 as [string, number, number][]} />
    </AbsoluteFill>
  );
};
export {EXTRA_AFTER, vdur};
