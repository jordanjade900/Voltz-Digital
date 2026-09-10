import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Easing,
  Img,
  OffthreadVideo,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';

const cyan = '#27c8ff';
const lime = '#c6f40a';
const ink = '#050607';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

const Grain: React.FC = () => (
  <AbsoluteFill
    style={{
      opacity: 0.12,
      mixBlendMode: 'screen',
      backgroundImage:
        'repeating-linear-gradient(0deg, rgba(255,255,255,.08) 0, rgba(255,255,255,.08) 1px, transparent 1px, transparent 5px)',
      pointerEvents: 'none',
    }}
  />
);
const CornerLabel: React.FC<{text: string; right?: boolean}> = ({text, right}) => (
  <div
    style={{
      position: 'absolute',
      top: 72,
      [right ? 'right' : 'left']: 66,
      fontFamily: 'Arial, Helvetica, sans-serif',
      fontSize: 20,
      letterSpacing: 5,
      fontWeight: 700,
      color: 'rgba(255,255,255,.68)',
    }}
  >
    {text}
  </div>
);

const Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const rise = spring({frame, fps, config: {damping: 15, stiffness: 110}});
  const strike = interpolate(frame, [30, 58], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});

  return (
    <AbsoluteFill style={{backgroundColor: ink, overflow: 'hidden'}}>
      <CornerLabel text="VOLTZ DIGITAL / 01" />
      <div
        style={{
          position: 'absolute',
          left: 64,
          top: 330,
          right: 64,
          transform: `translateY(${(1 - rise) * 90}px)`,
          opacity: rise,
        }}
      >
        <div
          style={{
            fontFamily: 'Arial Black, Arial, Helvetica, sans-serif',
            color: 'white',
            fontSize: 116,
            lineHeight: 0.94,
            letterSpacing: -7,
            textTransform: 'uppercase',
          }}
        >
          Your website
          <br />
          shouldn’t just
          <br />
          look good.
        </div>
      </div>
      <div
        style={{
          position: 'absolute',
          left: 64,
          top: 690,
          width: `${strike * 810}px`,
          height: 15,
          background: cyan,
          transform: 'rotate(-2deg)',
          transformOrigin: 'left center',
          boxShadow: `0 0 34px ${cyan}`,
        }}
      />
      <div style={{position: 'absolute', left: 64, bottom: 120, width: 270, height: 2, background: 'rgba(255,255,255,.4)'}} />
      <Grain />
    </AbsoluteFill>
  );
};

const CloseStatement: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const pop = spring({frame, fps, config: {damping: 12, stiffness: 170}});
  const x = interpolate(frame, [0, 18], [-120, 0], {...clamp, easing: Easing.out(Easing.exp)});

  return (
    <AbsoluteFill style={{background: cyan, color: ink, overflow: 'hidden'}}>
      <CornerLabel text="THE REAL JOB" right />
      <div
        style={{
          position: 'absolute',
          left: 58,
          top: 520,
          transform: `translateX(${x}px) scale(${0.86 + pop * 0.14})`,
          transformOrigin: 'left center',
          fontFamily: 'Arial Black, Arial, Helvetica, sans-serif',
          fontSize: 188,
          lineHeight: 0.82,
          letterSpacing: -13,
          textTransform: 'uppercase',
        }}
      >
        It
        <br />
        should
        <br />
        close.
      </div>
      <div style={{position: 'absolute', left: 62, bottom: 145, font: '700 25px Arial', letterSpacing: 3}}>
        ATTENTION → TRUST → ACTION
      </div>
    </AbsoluteFill>
  );
};

const Showcase: React.FC = () => {
  const frame = useCurrentFrame();
  const zoom = interpolate(frame, [0, 180], [1.12, 1.32], clamp);
  const panel = spring({frame, fps: 30, config: {damping: 18, stiffness: 90}});
  const benefits = ['CUSTOM DESIGN', 'BUILT TO CONVERT', 'MOBILE READY'];

  return (
    <AbsoluteFill style={{background: ink, overflow: 'hidden'}}>
      <OffthreadVideo
        src={staticFile('portfolio/kingston-beta-showcase.mp4')}
        muted
        startFrom={45}
        endAt={330}
        style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${zoom})`, filter: 'saturate(.9) contrast(1.08)'}}
      />
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(5,6,7,.2), rgba(5,6,7,.06) 40%, rgba(5,6,7,.92) 100%)'}} />
      <div
        style={{
          position: 'absolute',
          left: 48,
          right: 48,
          bottom: 72,
          padding: '34px 34px 32px',
          background: 'rgba(5,6,7,.88)',
          borderTop: `8px solid ${lime}`,
          transform: `translateY(${(1 - panel) * 220}px)`,
        }}
      >
        <div style={{font: '700 21px Arial', letterSpacing: 4, color: lime, marginBottom: 22}}>REAL WORK. REAL BUSINESS.</div>
        {benefits.map((benefit, index) => {
          const local = spring({frame: frame - index * 12, fps: 30, config: {damping: 16, stiffness: 120}});
          return (
            <div
              key={benefit}
              style={{
                fontFamily: 'Arial Black, Arial, sans-serif',
                color: 'white',
                fontSize: 56,
                letterSpacing: -2,
                lineHeight: 1.2,
                opacity: local,
                transform: `translateX(${(1 - local) * 60}px)`,
              }}
            >
              <span style={{color: cyan, marginRight: 20}}>0{index + 1}</span>{benefit}
            </div>
          );
        })}
      </div>
      <Grain />
    </AbsoluteFill>
  );
};

const Offer: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const enter = spring({frame, fps, config: {damping: 13, stiffness: 130}});
  const wipe = interpolate(frame, [34, 60], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});

  return (
    <AbsoluteFill style={{background: '#f4f4ef', color: ink, overflow: 'hidden'}}>
      <CornerLabel text="STARTING POINT" />
      <div style={{position: 'absolute', left: 62, top: 350, right: 62}}>
        <div style={{font: '700 34px Arial', letterSpacing: 7, color: '#4a4f54', marginBottom: 22}}>CUSTOM WEBSITES FROM</div>
        <div
          style={{
            fontFamily: 'Arial Black, Arial, sans-serif',
            fontSize: 280,
            lineHeight: 0.84,
            letterSpacing: -20,
            transform: `scale(${0.72 + enter * 0.28})`,
            transformOrigin: 'left center',
          }}
        >
          $600
        </div>
        <div style={{marginTop: 70, font: '700 34px Arial', lineHeight: 1.35, width: 790}}>
          No templates. No vague promises.
          <br />A site built around your next customer.
        </div>
      </div>
      <div style={{position: 'absolute', left: 0, bottom: 0, width: `${wipe * 100}%`, height: 28, background: cyan}} />
    </AbsoluteFill>
  );
};

const EndCard: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const enter = spring({frame, fps, config: {damping: 15, stiffness: 95}});
  const pulse = 1 + Math.sin(frame / 6) * 0.015;

  return (
    <AbsoluteFill
      style={{
        background: 'radial-gradient(circle at 50% 38%, #102c38 0%, #050607 46%, #020303 100%)',
        color: 'white',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
      }}
    >
      <div style={{position: 'absolute', width: 760, height: 760, border: `2px solid rgba(39,200,255,.24)`, borderRadius: '50%', transform: `scale(${pulse})`, boxShadow: `0 0 100px rgba(39,200,255,.12)`}} />
      <Img
        src={staticFile('assets/voltz-logo.png')}
        style={{width: 620, objectFit: 'contain', opacity: enter, transform: `translateY(${(1 - enter) * 70}px)`}}
      />
      <div style={{marginTop: 28, fontFamily: 'Arial Black, Arial, sans-serif', fontSize: 62, letterSpacing: -2, textAlign: 'center'}}>
        BUILD SOMETHING
        <br />
        <span style={{color: cyan}}>THAT SELLS.</span>
      </div>
      <div style={{marginTop: 50, padding: '20px 34px', border: `2px solid ${cyan}`, font: '700 27px Arial', letterSpacing: 3}}>
        VOLTZDIGITALJA.COM
      </div>
      <div style={{position: 'absolute', bottom: 70, font: '700 19px Arial', letterSpacing: 5, color: 'rgba(255,255,255,.5)'}}>DESIGN / BUILD / LAUNCH</div>
      <Grain />
    </AbsoluteFill>
  );
};

export const VoltzAd: React.FC = () => (
  <AbsoluteFill style={{backgroundColor: ink}}>
    <Audio src={staticFile('ad-assets/voltz-pulse.wav')} volume={0.62} />
    <Sequence from={0} durationInFrames={75} premountFor={30}>
      <Hook />
    </Sequence>
    <Sequence from={75} durationInFrames={65} premountFor={15}>
      <CloseStatement />
    </Sequence>
    <Sequence from={140} durationInFrames={170} premountFor={30}>
      <Showcase />
    </Sequence>
    <Sequence from={310} durationInFrames={75} premountFor={15}>
      <Offer />
    </Sequence>
    <Sequence from={385} durationInFrames={65} premountFor={15}>
      <EndCard />
    </Sequence>
  </AbsoluteFill>
);
