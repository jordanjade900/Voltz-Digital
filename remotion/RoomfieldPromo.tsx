import React from 'react';
import {
  AbsoluteFill,
  Easing,
  Img,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';

const ink = '#0e1110';
const paper = '#eee8de';
const sage = '#d8ddd7';
const coral = '#ea5a42';
const copy = '#1a1a17';
const sans = 'Arial, Helvetica, sans-serif';
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const snappyOut = Easing.bezier(0, 0.6, 0.4, 1);
const expoOut = Easing.bezier(0, 1, 0, 1);
const inOut = Easing.bezier(0.7, 0, 0.3, 1);

const asset = (name: string) => staticFile(`portfolio/roomfield/${name}`);

const Grain: React.FC<{dark?: boolean}> = ({dark = false}) => (
  <AbsoluteFill
    style={{
      pointerEvents: 'none',
      opacity: dark ? 0.1 : 0.055,
      mixBlendMode: dark ? 'screen' : 'multiply',
      backgroundImage:
        'repeating-linear-gradient(0deg, rgba(255,255,255,.16) 0, rgba(255,255,255,.16) 1px, transparent 1px, transparent 4px)',
    }}
  />
);
const IndexLine: React.FC<{light?: boolean; right: string}> = ({light = false, right}) => (
  <div
    style={{
      position: 'absolute',
      top: 54,
      left: 70,
      right: 70,
      display: 'flex',
      justifyContent: 'space-between',
      paddingBottom: 19,
      borderBottom: `1px solid ${light ? 'rgba(255,255,255,.35)' : 'rgba(26,26,23,.25)'}`,
      color: light ? 'rgba(255,255,255,.72)' : 'rgba(26,26,23,.62)',
      fontFamily: sans,
      fontSize: 17,
      fontWeight: 700,
      letterSpacing: 4.5,
    }}
  >
    <span>ROOMFIELD / LIVING INDEX</span>
    <span>{right}</span>
  </div>
);

const HeroScene: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const enter = spring({frame, fps, config: {damping: 18, stiffness: 82}});
  const zoom = interpolate(frame, [0, 150], [1.035, 1.105], clamp);
  const headline = interpolate(frame, [13, 45], [0, 1], {...clamp, easing: expoOut});
  const rule = interpolate(frame, [30, 62], [0, 1], {...clamp, easing: snappyOut});

  return (
    <AbsoluteFill style={{backgroundColor: ink, overflow: 'hidden'}}>
      <Img
        src={asset('hero.webp')}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          transform: `scale(${zoom}) translateX(${interpolate(frame, [0, 150], [-8, 12], clamp)}px)`,
        }}
      />
      <AbsoluteFill style={{backgroundColor: 'rgba(5,8,7,.42)'}} />
      <div
        style={{
          position: 'absolute',
          top: 56,
          left: 67,
          right: 67,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          opacity: enter,
        }}
      >
        <Img src={asset('logo-white.png')} style={{width: 286, height: 'auto'}} />
        <div style={{font: `700 16px ${sans}`, letterSpacing: 4.5, color: 'rgba(255,255,255,.78)'}}>
          CLIENT LAUNCH / 2026
        </div>
      </div>
      <div
        style={{
          position: 'absolute',
          left: 70,
          bottom: 94,
          width: 1120,
          color: '#fff',
          clipPath: `inset(${(1 - headline) * 100}% 0 0 0)`,
          transform: `translateY(${(1 - headline) * 62}px)`,
        }}
      >
        <div style={{font: `700 18px ${sans}`, letterSpacing: 5, marginBottom: 26}}>INDEX 001—∞</div>
        <div style={{fontFamily: sans, fontSize: 101, lineHeight: 0.92, letterSpacing: -6.5, fontWeight: 500}}>
          A living index of art
          <br />
          for rooms.
        </div>
      </div>
      <div
        style={{
          position: 'absolute',
          right: 70,
          bottom: 100,
          width: 330,
          height: 74,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 28px',
          boxSizing: 'border-box',
          backgroundColor: coral,
          color: '#fff',
          font: `700 16px ${sans}`,
          letterSpacing: 3.5,
          transform: `scaleX(${rule})`,
          transformOrigin: 'right center',
        }}
      >
        <span style={{opacity: rule}}>VIEW THE WORK</span>
        <span style={{fontSize: 28, opacity: rule}}>↘</span>
      </div>
      <Grain dark />
    </AbsoluteFill>
  );
};

const collections = [
  {index: '001', name: 'PATINA', file: 'patina.webp'},
  {index: '002', name: 'FORM', file: 'form.webp'},
  {index: '003', name: 'VEIL', file: 'veil.webp'},
  {index: '004', name: 'LINE', file: 'line.webp'},
  {index: '005', name: 'OBJECT', file: 'object.webp'},
];

const CollectionScene: React.FC = () => {
  const frame = useCurrentFrame();
  const wipe = interpolate(frame, [0, 22], [100, 0], {...clamp, easing: expoOut});
  const copyIn = interpolate(frame, [18, 50], [0, 1], {...clamp, easing: snappyOut});

  return (
    <AbsoluteFill
      style={{
        backgroundColor: paper,
        color: copy,
        overflow: 'hidden',
        clipPath: `inset(0 0 0 ${wipe}%)`,
      }}
    >
      <IndexLine right="001—005" />
      <div style={{position: 'absolute', left: 70, top: 215, width: 500}}>
        <div style={{font: `700 17px ${sans}`, letterSpacing: 4.5, color: coral, marginBottom: 34}}>
          FIVE POINTS OF VIEW
        </div>
        <div
          style={{
            fontFamily: sans,
            fontSize: 83,
            lineHeight: 0.94,
            letterSpacing: -5.5,
            opacity: copyIn,
            transform: `translateY(${(1 - copyIn) * 54}px)`,
          }}
        >
          Art that starts
          <br />
          with the space.
        </div>
        <div style={{marginTop: 44, width: 390, font: `400 24px/1.5 ${sans}`, color: 'rgba(26,26,23,.62)', opacity: copyIn}}>
          Five complete visual worlds, each with its own material, rhythm, and atmosphere.
        </div>
      </div>

      <div style={{position: 'absolute', left: 640, top: 150, right: 58, bottom: 52, display: 'flex', gap: 20}}>
        {collections.map((item, index) => {
          const enter = interpolate(frame, [20 + index * 8, 52 + index * 8], [0, 1], {...clamp, easing: snappyOut});
          const drift = interpolate(frame, [0, 180], [0, index % 2 === 0 ? -18 : 18], clamp);
          return (
            <div
              key={item.name}
              style={{
                flex: 1,
                minWidth: 0,
                display: 'flex',
                flexDirection: 'column',
                opacity: enter,
                transform: `translateY(${(1 - enter) * (index % 2 === 0 ? 105 : -105)}px) translateY(${drift}px)`,
              }}
            >
              <div style={{height: index % 2 === 0 ? 615 : 655, overflow: 'hidden', backgroundColor: '#d7d0c4'}}>
                <Img
                  src={asset(item.file)}
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    transform: `scale(${interpolate(frame, [20, 180], [1.06, 1.13], clamp)})`,
                  }}
                />
              </div>
              <div style={{paddingTop: 16, borderTop: '1px solid rgba(26,26,23,.25)', marginTop: 14}}>
                <div style={{font: `700 13px ${sans}`, letterSpacing: 3, color: coral}}>INDEX {item.index}</div>
                <div style={{font: `500 27px ${sans}`, letterSpacing: -1.2, marginTop: 8}}>{item.name}</div>
              </div>
            </div>
          );
        })}
      </div>
      <Grain />
    </AbsoluteFill>
  );
};

const RoomKitScene: React.FC = () => {
  const frame = useCurrentFrame();
  const reveal = interpolate(frame, [0, 28], [100, 0], {...clamp, easing: expoOut});
  const {fps} = useVideoConfig();
  const copyIn = spring({frame: frame - 12, fps, config: {damping: 18, stiffness: 90}});
  const features = ['300-DPI FILES', 'INSTANT DELIVERY', 'FREE ROOM KIT', 'PRINT LOCALLY'];

  return (
    <AbsoluteFill style={{backgroundColor: sage, color: ink, overflow: 'hidden', clipPath: `inset(${reveal}% 0 0 0)`}}>
      <IndexLine right="MEASURED / PRINT / PLACE" />
      <div style={{position: 'absolute', left: 70, top: 205, width: 690}}>
        <div style={{font: `700 17px ${sans}`, letterSpacing: 4.5, color: coral, marginBottom: 32}}>FROM FILE TO FINISHED ROOM</div>
        <div
          style={{
            fontFamily: sans,
            fontSize: 112,
            lineHeight: 0.88,
            letterSpacing: -7,
            transform: `translateX(${(1 - copyIn) * -70}px)`,
            opacity: copyIn,
          }}
        >
          Measured.
          <br />
          Print.
          <br />
          Place.
        </div>
        <div style={{display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', marginTop: 65, borderTop: '1px solid rgba(14,17,16,.28)'}}>
          {features.map((feature, index) => {
            const featureIn = interpolate(frame, [30 + index * 6, 55 + index * 6], [0, 1], {...clamp, easing: snappyOut});
            return (
              <div
                key={feature}
                style={{
                  padding: '18px 0',
                  borderBottom: '1px solid rgba(14,17,16,.28)',
                  font: `700 14px ${sans}`,
                  letterSpacing: 2.4,
                  opacity: featureIn,
                }}
              >
                <span style={{color: coral, marginRight: 12}}>+</span>{feature}
              </div>
            );
          })}
        </div>
      </div>

      <div
        style={{
          position: 'absolute',
          left: 880,
          top: 135,
          width: 960,
          height: 830,
          overflow: 'hidden',
          backgroundColor: '#f6f2eb',
          boxShadow: '0 28px 90px rgba(14,17,16,.16)',
          transform: `translateY(${interpolate(frame, [0, 148], [70, -28], clamp)}px)`,
        }}
      >
        <Img src={asset('layout-maps.webp')} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
      </div>
      <div style={{position: 'absolute', left: 835, top: 135, width: 16, height: 830, backgroundColor: coral}} />
      <Grain />
    </AbsoluteFill>
  );
};

const EndScene: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const reveal = interpolate(frame, [0, 28], [100, 0], {...clamp, easing: inOut});
  const enter = spring({frame: frame - 16, fps, config: {damping: 17, stiffness: 82}});
  const line = interpolate(frame, [42, 72], [0, 1], {...clamp, easing: snappyOut});

  return (
    <AbsoluteFill style={{backgroundColor: ink, color: '#fff', overflow: 'hidden', clipPath: `inset(0 ${reveal}% 0 0)`}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: 900, height: '100%', overflow: 'hidden'}}>
        <Img
          src={asset('hero.webp')}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: '14% center',
            transform: `scale(${interpolate(frame, [0, 120], [1.08, 1.16], clamp)})`,
          }}
        />
        <AbsoluteFill style={{backgroundColor: 'rgba(8,10,9,.18)'}} />
      </div>
      <div style={{position: 'absolute', left: 900, top: 0, right: 0, bottom: 0, padding: '112px 88px 84px'}}>
        <div style={{font: `700 16px ${sans}`, letterSpacing: 4.5, color: coral}}>NOW LIVE / CLIENT LAUNCH</div>
        <Img
          src={asset('logo-white.png')}
          style={{width: 480, height: 'auto', marginTop: 142, opacity: enter, transform: `translateY(${(1 - enter) * 48}px)`}}
        />
        <div style={{marginTop: 48, width: 670, font: `400 42px/1.2 ${sans}`, letterSpacing: -1.7, color: 'rgba(255,255,255,.84)', opacity: enter}}>
          Printable art for rooms with a point of view.
        </div>
        <div
          style={{
            marginTop: 62,
            width: 650,
            height: 88,
            padding: '0 30px',
            boxSizing: 'border-box',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            backgroundColor: coral,
            color: '#fff',
            font: `700 22px ${sans}`,
            letterSpacing: 4,
            transform: `scaleX(${line})`,
            transformOrigin: 'left center',
          }}
        >
          <span style={{opacity: line}}>ROOM-FIELD.COM</span>
          <span style={{fontSize: 31, opacity: line}}>↗</span>
        </div>
        <div style={{position: 'absolute', left: 88, right: 88, bottom: 76, paddingTop: 20, borderTop: '1px solid rgba(255,255,255,.24)', font: `700 14px ${sans}`, letterSpacing: 3.2, color: 'rgba(255,255,255,.58)'}}>
          STRATEGY / DESIGN / DEVELOPMENT — VOLTZ DIGITAL
        </div>
      </div>
      <Grain dark />
    </AbsoluteFill>
  );
};

export const RoomfieldPromo: React.FC = () => (
  <AbsoluteFill style={{backgroundColor: ink}}>
    <Sequence from={0} durationInFrames={150} premountFor={30}>
      <HeroScene />
    </Sequence>
    <Sequence from={132} durationInFrames={180} premountFor={30}>
      <CollectionScene />
    </Sequence>
    <Sequence from={292} durationInFrames={148} premountFor={30}>
      <RoomKitScene />
    </Sequence>
    <Sequence from={420} durationInFrames={120} premountFor={30}>
      <EndScene />
    </Sequence>
  </AbsoluteFill>
);
