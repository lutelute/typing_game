import React, { memo } from 'react';
import type { SceneryId } from '../data/adventure';

const INK = '#233046';
const line = { stroke: INK, strokeWidth: 4, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };

interface Palette {
  sky: [string, string];
  far: string;
  mid: string;
  ground: string;
  groundDeep: string;
}

/** 地面の色は 戦闘画面の キーボードの うしろにも つかう */
export const SCENE_PALETTE: Record<SceneryId, Palette> = {
  village: { sky: ['#8ddcff', '#e3f7ff'], far: '#a9e2b4', mid: '#7fd08c', ground: '#69c477', groundDeep: '#4ba95d' },
  hill: { sky: ['#7fd9ee', '#f2fbe6'], far: '#a5e3d4', mid: '#6ecdb7', ground: '#52bda0', groundDeep: '#379c82' },
  meadow: { sky: ['#9bd5ff', '#fff3d1'], far: '#c8e88c', mid: '#a9d964', ground: '#8ecb4d', groundDeep: '#6dab33' },
  forest: { sky: ['#a8e6cf', '#eefbe4'], far: '#74bf95', mid: '#4fa577', ground: '#4b9c66', groundDeep: '#357c4e' },
  harbor: { sky: ['#6fc9fb', '#dff5ff'], far: '#4ab4ea', mid: '#2f9edb', ground: '#f6dc9c', groundDeep: '#dfbd70' },
  volcano: { sky: ['#ffb38a', '#ffe3bd'], far: '#c77e6a', mid: '#a95f52', ground: '#9a5a4c', groundDeep: '#7a4238' },
  shrine: { sky: ['#ffc3dd', '#fff0f6'], far: '#e9a9cf', mid: '#cf8abd', ground: '#f0cfe0', groundDeep: '#d5a5c2' },
  castle: { sky: ['#4a3f8f', '#a985d8'], far: '#5d4a9e', mid: '#4a3a83', ground: '#6c5aa8', groundDeep: '#4d3f82' },
};

const Cloud: React.FC<{ x: number; y: number; s?: number; o?: number }> = ({ x, y, s = 1, o = 1 }) => (
  <path
    transform={`translate(${x} ${y}) scale(${s})`}
    d="M0 40 C-22 40 -24 12 0 12 C4 -10 40 -12 48 8 C70 -2 88 18 76 30 C88 42 70 46 62 40 Z"
    fill="#fff"
    opacity={o}
  />
);

const Tree: React.FC<{ x: number; y: number; s?: number; c?: string }> = ({ x, y, s = 1, c = '#4cb36a' }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} {...line}>
    <path d="M-8 0 L-6 -46 L6 -46 L8 0 Z" fill="#a9764a" />
    <path d="M0 -130 C34 -130 46 -100 36 -84 C56 -70 40 -38 0 -40 C-40 -38 -56 -70 -36 -84 C-46 -100 -34 -130 0 -130 Z" fill={c} />
  </g>
);

const Pine: React.FC<{ x: number; y: number; s?: number; c?: string }> = ({ x, y, s = 1, c = '#2f8a5b' }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} {...line}>
    <path d="M-7 0 L-7 -30 L7 -30 L7 0 Z" fill="#8a5d3b" />
    <path d="M0 -150 L30 -96 L18 -96 L42 -56 L26 -56 L50 -22 L-50 -22 L-26 -56 L-42 -56 L-18 -96 L-30 -96 Z" fill={c} />
  </g>
);

const House: React.FC<{ x: number; y: number; s?: number; roof?: string }> = ({ x, y, s = 1, roof = '#ff7a59' }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} {...line}>
    <path d="M-52 0 V-60 H52 V0 Z" fill="#fff6e4" />
    <path d="M-68 -56 L0 -116 L68 -56 Z" fill={roof} />
    <path d="M-12 0 V-34 a12 12 0 0 1 24 0 V0 Z" fill="#a9764a" />
    <rect x="-42" y="-46" width="20" height="18" rx="3" fill="#8ddcff" />
    <rect x="22" y="-46" width="20" height="18" rx="3" fill="#8ddcff" />
  </g>
);

const Flowers: React.FC<{ points: Array<[number, number, string]> }> = ({ points }) => (
  <g>
    {points.map(([x, y, c], i) => (
      <g key={i} transform={`translate(${x} ${y})`}>
        <path d="M0 0 V14" stroke="#2f7d46" strokeWidth="3" strokeLinecap="round" />
        <circle cx="-5" cy="-3" r="5" fill={c} /><circle cx="5" cy="-3" r="5" fill={c} /><circle cx="0" cy="-9" r="5" fill={c} /><circle cx="0" cy="-3" r="3.4" fill="#fff6b8" />
      </g>
    ))}
  </g>
);

function Props({ scenery }: { scenery: SceneryId }) {
  switch (scenery) {
    case 'village':
      return (
        <>
          <Tree x={70} y={418} s={1.1} /><House x={210} y={420} s={0.95} /><House x={390} y={408} s={0.7} roof="#58a8f0" />
          <House x={985} y={418} s={0.9} roof="#9b7bff" /><Tree x={1120} y={422} s={1.15} c="#5cc46a" />
          <g {...line}><path d="M640 404 V360 M640 360 L622 372 M640 360 L658 372" fill="none" /><circle cx="640" cy="352" r="7" fill="#ffd23f" /></g>
          <Flowers points={[[500, 448, '#ff8fb3'], [545, 466, '#ffd23f'], [760, 452, '#fff'], [840, 470, '#ff8fb3'], [300, 470, '#fff']]} />
        </>
      );
    case 'hill':
      return (
        <>
          <g {...line}><path d="M250 410 L262 300 H298 L310 410 Z" fill="#fff6e4" /><path d="M254 302 L280 268 L306 302 Z" fill="#ff7a59" />
            {[0, 90, 180, 270].map((r) => <path key={r} transform={`rotate(${r + 20} 280 306)`} d="M276 300 L270 232 H292 L284 300 Z" fill="#fff" />)}
            <circle cx="280" cy="306" r="7" fill="#ffd23f" /></g>
          <Tree x={90} y={420} c="#48b79a" /><Tree x={1010} y={412} s={0.85} c="#48b79a" /><Tree x={1120} y={424} s={1.1} c="#5ccbb0" />
          <Flowers points={[[460, 452, '#fff'], [620, 466, '#ffd23f'], [780, 450, '#ff8fb3'], [900, 468, '#fff']]} />
        </>
      );
    case 'meadow':
      return (
        <>
          <g fill="none" strokeWidth="16" opacity="0.75">
            {['#ff7a7a', '#ffb04d', '#ffe066', '#7ed889', '#6cbcff', '#b08bff'].map((c, i) => (
              <path key={c} d={`M${170 + i * 15} 420 A${430 - i * 15} ${330 - i * 15} 0 0 1 ${1030 - i * 15} 420`} stroke={c} />
            ))}
          </g>
          <Tree x={80} y={422} s={1.05} c="#8fcf4e" /><Tree x={1130} y={420} s={0.95} c="#a6d958" />
          <Flowers points={[[220, 448, '#ff8fb3'], [290, 468, '#fff'], [430, 446, '#ffd23f'], [560, 464, '#9b7bff'], [700, 450, '#ff8fb3'], [830, 468, '#fff'], [960, 448, '#ffd23f'], [1040, 468, '#ff7a7a']]} />
        </>
      );
    case 'forest':
      return (
        <>
          {[40, 170, 1010, 1150].map((x, i) => <Pine key={x} x={x} y={420} s={1.35 - (i % 2) * 0.2} />)}
          <Pine x={300} y={408} s={0.9} c="#3c9b68" /><Pine x={890} y={406} s={0.95} c="#3c9b68" /><Tree x={520} y={404} s={0.7} c="#5cb377" /><Tree x={700} y={402} s={0.65} c="#5cb377" />
          <g {...line}><path d="M410 456 v-16 h16 v16 Z" fill="#fff3dc" /><path d="M396 442 q22 -30 44 0 Z" fill="#f2665f" /><path d="M780 462 v-12 h12 v12 Z" fill="#fff3dc" /><path d="M770 452 q16 -22 32 0 Z" fill="#ffd23f" /></g>
        </>
      );
    case 'harbor':
      return (
        <>
          <path d="M0 330 H1200 V440 H0 Z" fill="#3aa9e6" />
          <path d="M60 360 q20 -10 40 0 M260 384 q20 -10 40 0 M520 356 q20 -10 40 0 M720 386 q20 -10 40 0 M980 366 q20 -10 40 0" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
          <g {...line}><path d="M150 340 H300 L276 376 H172 Z" fill="#ff7a59" /><path d="M222 336 V214 L290 322 Z" fill="#fff" /><path d="M222 336 V232 L170 322 Z" fill="#ffd23f" /></g>
          <g {...line}><path d="M1010 412 L1024 250 H1066 L1080 412 Z" fill="#fff" /><path d="M1019 310 H1071 L1075 350 H1015 Z" fill="#ff5d5d" /><path d="M1016 250 H1074 V214 H1016 Z" fill="#ffd23f" /><path d="M1010 214 L1045 182 L1080 214 Z" fill="#ff5d5d" /></g>
          <path d="M0 430 Q300 400 600 424 T1200 418 V600 H0 Z" fill="#f6dc9c" />
          <g {...line}><path d="M420 470 l6 -14 l6 14 l14 2 l-10 10 l3 14 l-13 -7 l-13 7 l3 -14 l-10 -10 Z" fill="#ff9f43" /><path d="M820 470 q18 -24 36 0 Z" fill="#ffc6d9" /></g>
        </>
      );
    case 'volcano':
      return (
        <>
          <g {...line}><path d="M360 410 L520 190 Q600 210 680 190 L840 410 Z" fill="#8a4a41" /><path d="M520 190 Q600 210 680 190 L700 222 Q676 250 660 226 Q640 290 618 236 Q590 262 572 232 Q540 260 500 220 Z" fill="#ff7a3d" /></g>
          <Cloud x={540} y={100} s={1.3} o={0.75} /><Cloud x={620} y={60} s={0.9} o={0.55} />
          <g {...line}><path d="M40 420 L90 340 L130 372 L170 420 Z" fill="#b26c5b" /><path d="M1010 420 L1060 350 L1110 330 L1180 420 Z" fill="#b26c5b" />
            <path d="M200 428 V352 q-30 -22 -52 -8 q20 -24 46 -14 q-8 -26 -34 -26 q30 -14 48 12 q16 -28 44 -14 q-26 4 -32 24 q28 -8 42 14 q-24 -12 -48 14 V428 Z" fill="#5da86a" /></g>
          <path d="M470 470 q60 -16 120 0 t120 0" fill="none" stroke="#ff9a4d" strokeWidth="10" strokeLinecap="round" />
        </>
      );
    case 'shrine':
      return (
        <>
          <g {...line} fill="#fff">
            <path d="M430 410 V250 H770 V410 Z" fill="#fff7fb" /><path d="M400 252 L600 150 L800 252 Z" fill="#ff8fb8" />
            {[460, 530, 640, 710].map((x) => <rect key={x} x={x} y="262" width="30" height="148" rx="6" />)}
            <circle cx="600" cy="212" r="20" fill="#ffd23f" /><path d="M570 410 V330 a30 30 0 0 1 60 0 V410 Z" fill="#9b7bff" />
          </g>
          <g {...line}><path d="M160 420 V350 h60 V420 Z M150 350 h80 M190 350 V300" fill="#8ddcff" /><path d="M980 420 L990 340 h60 l10 80 Z" fill="#ffd23f" /><path d="M1020 340 V250" /><path d="M1004 256 h32 l8 -36 h-48 Z" fill="#a9764a" /></g>
          {[[120, 200], [300, 130], [880, 150], [1080, 210], [980, 90]].map(([x, y], i) => (
            <path key={i} transform={`translate(${x} ${y})`} d="M0 -16 L4 -4 L16 0 L4 4 L0 16 L-4 4 L-16 0 L-4 -4 Z" fill="#fff" />
          ))}
        </>
      );
    case 'castle':
      return (
        <>
          <circle cx="930" cy="120" r="52" fill="#ffeeb0" /><circle cx="950" cy="108" r="46" fill="#5a4b9d" opacity="0.35" />
          {[[120, 80], [260, 150], [420, 60], [720, 90], [1080, 220], [1130, 70], [60, 210]].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r={i % 2 ? 4 : 6} fill="#fff4c2" />
          ))}
          <g {...line}><path d="M380 412 V250 h30 v-22 h26 v22 h30 v-22 h26 v22 h216 v-22 h26 v22 h30 v-22 h26 v22 h30 V412 Z" fill="#7b68bd" />
            <path d="M540 250 V150 h120 V250 Z" fill="#8d79cf" /><path d="M520 152 L600 70 L680 152 Z" fill="#ff5d8a" /><path d="M600 70 V36 l34 12 l-34 12" fill="#ffd23f" />
            <path d="M556 412 V330 a44 44 0 0 1 88 0 V412 Z" fill="#33285f" />
            {[430, 490, 700, 760].map((x) => <path key={x} d={`M${x - 12} 330 v-22 a12 12 0 0 1 24 0 v22 Z`} fill="#ffd23f" />)}
          </g>
          <path d="M60 424 q-14 -60 20 -90 q-6 40 14 90 Z M1130 424 q-16 -66 22 -100 q-6 46 14 100 Z" fill="#3b2f6b" {...line} />
        </>
      );
  }
}

interface AreaSceneProps {
  scenery: SceneryId;
  /** ボスせんは 夕ぐれ */
  dusk?: boolean;
  /** 地図では 空を へらして 地面を ひろく見せる */
  low?: boolean;
}

/** エリアの風景。地図と 戦闘で 同じ絵を つかう */
export const AreaScene: React.FC<AreaSceneProps> = memo(({ scenery, dusk = false, low = false }) => {
  const p = SCENE_PALETTE[scenery];
  const gid = `sky-${scenery}${dusk ? '-dusk' : ''}`;
  return (
    <svg
      className="area-scene"
      viewBox={low ? '0 110 1200 490' : '0 0 1200 600'}
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={dusk ? '#5b5fb8' : p.sky[0]} />
          <stop offset="1" stopColor={dusk ? '#ffb27d' : p.sky[1]} />
        </linearGradient>
      </defs>
      {/* 上に余白があっても 空が つづくように、枠の外まで ぬっておく */}
      <rect x="-1200" y="-2400" width="3600" height="2402" fill={dusk ? '#5b5fb8' : p.sky[0]} />
      <rect x="-1200" y="0" width="3600" height="600" fill={`url(#${gid})`} />
      {scenery !== 'castle' && (
        <circle cx={dusk ? 560 : 830} cy={dusk ? 300 : 176} r={dusk ? 60 : 44} fill={dusk ? '#ff8a5c' : '#fff3a8'} />
      )}
      {scenery !== 'volcano' && scenery !== 'castle' && (
        <g className="scene-clouds">
          <Cloud x={560} y={150} o={0.95} /><Cloud x={300} y={40} s={1.1} o={0.95} /><Cloud x={880} y={196} s={0.85} o={0.9} /><Cloud x={960} y={46} s={1.2} o={0.95} />
        </g>
      )}
      <path d="M-1200 380 L0 380 Q150 290 330 350 Q520 270 700 346 Q900 276 1200 356 L2400 360 V600 H-1200 Z" fill={p.far} />
      <path d="M-1200 410 L0 410 Q240 350 480 396 Q760 340 1200 402 L2400 402 V600 H-1200 Z" fill={p.mid} />
      <path d="M-1200 424 L0 424 Q300 404 600 418 T1200 414 L2400 414 V600 H-1200 Z" fill={p.ground} />
      <path d="M-1200 500 L0 500 Q320 480 640 500 T1200 492 L2400 492 V600 H-1200 Z" fill={p.groundDeep} opacity="0.35" />
      <Props scenery={scenery} />
      {dusk && <rect x="-1200" y="0" width="3600" height="600" fill="#4a3a8a" opacity="0.16" />}
    </svg>
  );
});
AreaScene.displayName = 'AreaScene';
