import React from 'react';
import {Composition} from 'remotion';
import {ShortIntro} from './ShortIntro';
import {ShortIntroPortrait} from './Portrait';
import {ThumbLandscape, ThumbPortrait, FreeCover, FreeThumb} from './Thumbs';
import {FPS, TOTAL_FRAMES} from './timeline';

export const Root: React.FC = () => (
  <>
    <Composition id="ShortIntro" component={ShortIntro} durationInFrames={TOTAL_FRAMES} fps={FPS} width={1920} height={1080} defaultProps={{}} />
    <Composition id="ShortIntroPortrait" component={ShortIntroPortrait} durationInFrames={TOTAL_FRAMES} fps={FPS} width={1080} height={1920} defaultProps={{}} />
    <Composition id="ThumbLandscape" component={ThumbLandscape} durationInFrames={1} fps={FPS} width={1920} height={1080} />
    <Composition id="ThumbPortrait" component={ThumbPortrait} durationInFrames={1} fps={FPS} width={1080} height={1920} />
    <Composition id="FreeCover" component={FreeCover} durationInFrames={1} fps={FPS} width={1460} height={752} />
    <Composition id="FreeThumb" component={FreeThumb} durationInFrames={1} fps={FPS} width={1920} height={1080} />
  </>
);
