import React from 'react';
import {Composition} from 'remotion';
import {Main} from './Main';
import {CaptionSamples, SAMPLE_FRAMES} from './CaptionSamples';
import {FPS, H, W} from './theme';
import {layout, TOTAL_FRAMES} from './timeline';
import {Main02} from './v02/Main';
import {Main04, Main04Full} from './v04/Main';
import {layout as layout04, fullLayout as fullLayout04, FULL_TOTAL as TOTAL04} from './v04/timeline';
import {Main06} from './v06/Main';
import {Main07} from './v07/Main';
import {fullLayout as fullLayout07, FULL_TOTAL as TOTAL07} from './v07/timeline';
import {Main08} from './v08/Main';
import {MainC1} from './c1/Main';
import {MainC2} from './c2/Main';
import {layout as layoutC2, TOTAL as TOTALC2} from './c2/timeline';
import {MainC3} from './c3/Main';
import {layout as layoutC3, TOTAL as TOTALC3} from './c3/timeline';
import {layout as layoutC1, TOTAL as TOTALC1} from './c1/timeline';
import {fullLayout as fullLayout08, FULL_TOTAL as TOTAL08} from './v08/timeline';
import {fullLayout as fullLayout06, FULL_TOTAL as TOTAL06} from './v06/timeline';
import {layout as layout02, TOTAL_FRAMES as TOTAL02} from './v02/timeline';

export const Root: React.FC = () => (
  <>
    <Composition id="CaptionSamples" component={CaptionSamples} durationInFrames={SAMPLE_FRAMES} fps={FPS} width={W} height={H} defaultProps={{}} />
    <Composition id="V01" component={Main} durationInFrames={TOTAL_FRAMES} fps={FPS} width={W} height={H} defaultProps={{}} />
    {layout().map(({seg, dur}) => (
      <Composition key={seg.id} id={`seg-${seg.id}`} component={Main} durationInFrames={dur} fps={FPS} width={W} height={H} defaultProps={{only: seg.id}} />
    ))}
    <Composition id="V02" component={Main02} durationInFrames={TOTAL02} fps={FPS} width={W} height={H} defaultProps={{}} />
    {layout02().map(({seg, dur}) => (
      <Composition key={`v02-${seg.id}`} id={`v02-${seg.id}`} component={Main02} durationInFrames={dur} fps={FPS} width={W} height={H} defaultProps={{only: seg.id}} />
    ))}
      <Composition id="V04" component={Main04Full} durationInFrames={TOTAL04} fps={FPS} width={W} height={H} defaultProps={{}} />
      {fullLayout04().filter((x) => x.seg.kind !== 'screen').map(({seg, dur}) => (
        <Composition key={`v04full-${seg.id}`} id={`v04f-${seg.id}`} component={Main04Full} durationInFrames={dur} fps={FPS} width={W} height={H} defaultProps={{only: seg.id}} />
      ))}
      {layout04().map(({seg, dur}) => (
        <Composition key={`v04-${seg.id}`} id={`v04-${seg.id}`} component={Main04} durationInFrames={dur} fps={FPS} width={W} height={H} defaultProps={{only: seg.id}} />
      ))}
      <Composition id="V06" component={Main06} durationInFrames={TOTAL06} fps={FPS} width={W} height={H} defaultProps={{}} />
      {fullLayout06().map(({seg, dur}) => (
        <Composition key={`v06-${seg.id}`} id={`v06-${seg.id}`} component={Main06} durationInFrames={dur} fps={FPS} width={W} height={H} defaultProps={{only: seg.id}} />
      ))}
      <Composition id="C2" component={MainC2} durationInFrames={TOTALC2} fps={FPS} width={W} height={H} defaultProps={{}} />
      {layoutC2().map(({seg, dur}) => (
        <Composition key={`c2-${seg.id}`} id={`c2-${seg.id}`} component={MainC2} durationInFrames={dur} fps={FPS} width={W} height={H} defaultProps={{only: seg.id}} />
      ))}
      <Composition id="C3" component={MainC3} durationInFrames={TOTALC3} fps={FPS} width={W} height={H} defaultProps={{}} />
      {layoutC3().map(({seg, dur}) => (
        <Composition key={`c3-${seg.id}`} id={`c3-${seg.id}`} component={MainC3} durationInFrames={dur} fps={FPS} width={W} height={H} defaultProps={{only: seg.id}} />
      ))}
      <Composition id="C1" component={MainC1} durationInFrames={TOTALC1} fps={FPS} width={W} height={H} defaultProps={{}} />
      {layoutC1().map(({seg, dur}) => (
        <Composition key={`c1-${seg.id}`} id={`c1-${seg.id}`} component={MainC1} durationInFrames={dur} fps={FPS} width={W} height={H} defaultProps={{only: seg.id}} />
      ))}
      <Composition id="V08" component={Main08} durationInFrames={TOTAL08} fps={FPS} width={W} height={H} defaultProps={{}} />
      {fullLayout08().map(({seg, dur}) => (
        <Composition key={`v08-${seg.id}`} id={`v08-${seg.id}`} component={Main08} durationInFrames={dur} fps={FPS} width={W} height={H} defaultProps={{only: seg.id}} />
      ))}
      <Composition id="V07" component={Main07} durationInFrames={TOTAL07} fps={FPS} width={W} height={H} defaultProps={{}} />
      {fullLayout07().map(({seg, dur}) => (
        <Composition key={`v07-${seg.id}`} id={`v07-${seg.id}`} component={Main07} durationInFrames={dur} fps={FPS} width={W} height={H} defaultProps={{only: seg.id}} />
      ))}
  </>
);
