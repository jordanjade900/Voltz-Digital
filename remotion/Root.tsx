import React from 'react';
import {Composition} from 'remotion';
import {VoltzAd} from './VoltzAd';
import {RoomfieldPromo} from './RoomfieldPromo';

export const RemotionRoot: React.FC = () => (
  <>
    <Composition
      id="VoltzAdVertical"
      component={VoltzAd}
      durationInFrames={450}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="RoomfieldPromo"
      component={RoomfieldPromo}
      durationInFrames={540}
      fps={30}
      width={1920}
      height={1080}
    />
  </>
);
