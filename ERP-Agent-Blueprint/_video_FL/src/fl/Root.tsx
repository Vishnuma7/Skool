import React from 'react';
import {Composition} from 'remotion';
import {FreeLesson} from './FreeLesson';
import {FPS, TOTAL_FRAMES} from './timeline';

export const Root: React.FC = () => (
  <Composition id="FreeLesson" component={FreeLesson} durationInFrames={TOTAL_FRAMES} fps={FPS} width={1920} height={1080} defaultProps={{}} />
);
