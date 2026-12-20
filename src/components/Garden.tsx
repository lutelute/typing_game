import React, { memo } from 'react';
import { FINGER_META } from '../data/keyboard';
import { growthOf, isThirsty, type GrowthLevel, type KeyStats } from '../engine/keyStats';
import { BOARD_TOP, BOARD_W, KEY_BOXES } from './keyGeometry';

const INK = '#233046';

/** 花 1本。中心の下（くきの根もと）が 原点 */
export const Flower: React.FC<{ level: GrowthLevel; color: string }> = ({ level, color }) => {
  const stem = { stroke: '#2f8f4e', strokeWidth: 5, strokeLinecap: 'round' as const, fill: 'none' };
  const leaf = <path d="M0 -8 C14 -22 24 -16 24 -12 C18 -2 8 0 0 -6 Z" fill="#5cc46a" stroke={INK} strokeWidth="2.5" />;
  const leafL = <path d="M0 -12 C-14 -26 -24 -20 -24 -16 C-18 -6 -8 -4 0 -10 Z" fill="#5cc46a" stroke={INK} strokeWidth="2.5" />;
  switch (level) {
    case 0:
      return <ellipse cx="0" cy="-5" rx="9" ry="6.5" fill="#b98654" stroke={INK} strokeWidth="2.5" />;
    case 1:
      return (
        <g>
          <path d="M0 0 V-14" {...stem} />
          <path d="M0 -13 C-3 -27 -18 -26 -19 -23 C-16 -13 -6 -11 0 -13 C6 -11 16 -13 19 -23 C18 -26 3 -27 0 -13 Z" fill="#7ed889" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
        </g>
      );
    case 2:
      return (<g><path d="M0 0 V-32" {...stem} />{leaf}{leafL}<path d="M0 -30 C-9 -38 -5 -46 0 -49 C5 -46 9 -38 0 -30 Z" fill="#7ed889" stroke={INK} strokeWidth="2.5" /></g>);
    case 3:
      return (<g><path d="M0 0 V-34" {...stem} />{leaf}{leafL}<path d="M0 -30 C-17 -34 -11 -52 0 -60 C11 -52 17 -34 0 -30 Z" fill={color} stroke={INK} strokeWidth="2.8" /><path d="M-11 -35 Q0 -27 11 -35 L7 -42 L0 -35 L-7 -42 Z" fill="#5cc46a" stroke={INK} strokeWidth="2.2" strokeLinejoin="round" /></g>);
    default: {
      const gold = level === 5;
      return (
        <g className={gold ? 'flower-gold' : undefined}>
          <path d="M0 0 V-34" {...stem} />{leaf}{leafL}
          <g transform="translate(0 -44)">
            {[0, 60, 120, 180, 240, 300].map((r) => (
              <ellipse key={r} transform={`rotate(${r})`} cx="0" cy="-13" rx="8.6" ry="11.5" fill={gold ? '#ffd23f' : color} stroke={INK} strokeWidth="2.4" />
            ))}
            <circle r="8.4" fill={gold ? '#fff' : '#fff3a8'} stroke={INK} strokeWidth="2.4" />
          </g>
        </g>
      );
    }
  }
};

interface GardenProps {
  stats: KeyStats;
  learned: string[];
  today: string;
  selected: string[];
  onToggle?: (key: string) => void;
}

/** キーボードの はなばたけ：キーごとの そだちぐあいが そのまま見える */
export const Garden: React.FC<GardenProps> = memo(({ stats, learned, today, selected, onToggle }) => {
  const known = new Set(learned);
  return (
    <svg className="garden" viewBox={`0 ${BOARD_TOP} ${BOARD_W} ${300 - BOARD_TOP}`} role="group" aria-label="キーボードの はなばたけ">
      {KEY_BOXES.map((b) => {
        const open = known.has(b.key);
        const level = growthOf(stats, b.key);
        const dry = isThirsty(stats[b.key], today);
        const on = selected.includes(b.key);
        const meta = FINGER_META[b.def!.finger];
        // 数字の だんの「ー」は ひくいので、花も ちいさく
        const low = b.h < 60;
        return (
          <g
            key={b.key}
            className={`plot ${open ? 'is-open' : 'is-locked'} ${on ? 'is-on' : ''}`}
            role={onToggle && open ? 'button' : undefined}
            aria-pressed={onToggle && open ? on : undefined}
            aria-label={`${b.def!.label} キー`}
            onClick={open ? () => onToggle?.(b.key) : undefined}
          >
            <rect x={b.x} y={b.y} width={b.w} height={b.h} rx={low ? 13 : 18} fill={on ? '#ffe27a' : open ? (dry ? '#e2cfae' : '#c9ecc4') : '#e3e9ef'} stroke={INK} strokeWidth={on ? 6 : 3.5} strokeOpacity={open ? 1 : 0.35} />
            {open && !low && <path d={`M${b.x + 2.5} ${b.y + b.h - 20} Q${b.x + b.w / 2} ${b.y + b.h - 28} ${b.x + b.w - 2.5} ${b.y + b.h - 20} V${b.y + b.h - 18} a16 16 0 0 1 -16 16 H${b.x + 18.5} a16 16 0 0 1 -16 -16 Z`} fill="#a9764a" />}
            <text x={b.x + 13} y={b.y + 33} className="plot-label" opacity={open ? 1 : 0.4}>{b.def!.label}</text>
            {open && (
              <g transform={`translate(${b.x + 60} ${b.y + b.h - (low ? 5 : 18)}) ${low ? 'scale(0.62)' : ''} ${dry ? 'rotate(14)' : ''}`}>
                <Flower level={level} color={meta.color} />
              </g>
            )}
            {open && dry && (
              <path transform={low ? `translate(${b.x + 80} ${b.y + 24}) scale(0.7)` : `translate(${b.x + 22} ${b.y + 58})`} d="M0 -14 C9 -3 9 8 0 8 C-9 8 -9 -3 0 -14 Z" fill="#58c4f6" stroke={INK} strokeWidth="2.5" />
            )}
          </g>
        );
      })}
    </svg>
  );
});
Garden.displayName = 'Garden';
