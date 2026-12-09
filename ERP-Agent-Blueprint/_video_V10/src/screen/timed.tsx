// A page whose content depends on section time (seconds since the section started).
import React from 'react';
import {useCurrentFrame} from 'remotion';
import {FPS} from '../theme';
export const Timed: React.FC<{render: (t: number) => React.ReactNode}> = ({render}) => {
  const t = useCurrentFrame() / FPS;
  return <>{render(t)}</>;
};
/** Index of the last cue time <= t (or -1). */
export const step = (t: number, cues: number[]) => cues.filter((c) => t >= c).length - 1;
