import React, { memo } from 'react';
import { FINGER_META, getFingerForKey } from '../data/keyboard';
import { HandsLayer } from './HandsLayer';
import { BOARD_H, BOARD_H_HANDS, BOARD_TOP, BOARD_W, KEY_BOXES, NUMBER_BOXES, SPACE_BOX, type KeyBox } from './keyGeometry';

export interface KeyFlash {
  key: string;
  ok: boolean;
  /** 同じキーを つづけて押しても 光りなおすための番号 */
  id: number;
}

interface KeyboardProps {
  /** 光らせるキー（カードを選ぶ前は 2つ） */
  hints: string[];
  flash: KeyFlash | null;
  fingerColors: boolean;
  showHands: boolean;
  /** いま ならっている キー。ほかは うすくして、どの だんの どの指かを 見せる */
  focus?: ReadonlySet<string> | null;
  /** 文字を かくす（めかくし） */
  blind?: boolean;
  /** ひっさつゲージ 0..100。null なら ふつうの スペースキー */
  gauge?: number | null;
  onKey: (key: string) => void;
}

const INK = '#233046';

const KeyCap: React.FC<{
  box: KeyBox;
  hint: boolean;
  flash: KeyFlash | null;
  fingerColors: boolean;
  blind: boolean;
  faded: boolean;
  onKey: (key: string) => void;
}> = memo(({ box, hint, flash, fingerColors, blind, faded, onKey }) => {
  const def = box.def!;
  const meta = FINGER_META[def.finger];
  const pressed = flash?.key === box.key;
  const fill = pressed && !flash.ok ? '#ff9c9c' : hint ? meta.color : fingerColors && !faded ? meta.bgSoft : '#fff';
  return (
    <g
      className={`key ${hint ? 'is-hint' : faded ? 'is-faded' : ''} ${pressed ? (flash.ok ? 'is-hit' : 'is-miss') : ''}`}
      onPointerDown={(e) => {
        e.preventDefault();
        onKey(box.key);
      }}
    >
      <rect x={box.x} y={box.y + 7} width={box.w} height={box.h} rx={box.h < 60 ? 13 : 18} fill={INK} />
      <g className="key-top" key={pressed ? flash.id : 'idle'}>
        <rect x={box.x} y={box.y} width={box.w} height={box.h} rx={box.h < 60 ? 13 : 18} fill={fill} stroke={INK} strokeWidth="4" />
        {!blind && (
          <text x={box.x + 17} y={box.y + (box.h < 60 ? 34 : 39)} className="key-label">
            {def.label}
          </text>
        )}
        {def.isBumpKey && (
          <rect x={box.x + box.w / 2 - 15} y={box.y + box.h - 14} width="30" height="6" rx="3" fill={INK} />
        )}
      </g>
    </g>
  );
});
KeyCap.displayName = 'KeyCap';

export const Keyboard: React.FC<KeyboardProps> = memo(
  ({ hints, flash, fingerColors, showHands, focus = null, blind = false, gauge = null, onKey }) => {
    const target = hints.length === 1 ? hints[0] : null;
    const full = gauge !== null && gauge >= 100;
    const s = SPACE_BOX;
    return (
      <svg
        className={`keyboard ${showHands ? 'with-hands' : ''}`}
        viewBox={`0 ${BOARD_TOP} ${BOARD_W} ${(showHands ? BOARD_H_HANDS : BOARD_H) - BOARD_TOP}`}
        role="group"
        aria-label="キーボード"
      >
        <g className="number-keys" aria-hidden="true">
          {NUMBER_BOXES.map((b) => (
            <g key={b.label}>
              <rect x={b.x} y={b.y} width={b.w} height={b.h} rx="13" />
              {!blind && <text x={b.x + b.w / 2} y={b.y + 33} textAnchor="middle">{b.label}</text>}
            </g>
          ))}
        </g>
        {KEY_BOXES.map((b) => (
          <KeyCap
            key={b.key}
            box={b}
            hint={hints.includes(b.key)}
            flash={flash?.key === b.key ? flash : null}
            fingerColors={fingerColors}
            blind={blind}
            faded={focus !== null && !focus.has(b.key)}
            onKey={onKey}
          />
        ))}
        <g
          className={`key key-space ${full ? 'is-full' : ''} ${hints.includes(' ') ? 'is-hint' : ''}`}
          onPointerDown={(e) => {
            e.preventDefault();
            onKey(' ');
          }}
        >
          <rect x={s.x} y={s.y + 7} width={s.w} height={s.h} rx="18" fill={INK} />
          <g className="key-top">
            <rect x={s.x} y={s.y} width={s.w} height={s.h} rx="18" fill="#fff" stroke={INK} strokeWidth="4" />
            {gauge !== null && (
              <>
                <rect
                  className="space-gauge"
                  x={s.x + 8}
                  y={s.y + 8}
                  width={s.w - 16}
                  height={s.h - 16}
                  rx="11"
                  style={{ transform: `scaleX(${Math.min(1, gauge / 100)})`, transformOrigin: `${s.x + 8}px 0` }}
                />
                <text x={s.x + s.w / 2} y={s.y + 41} textAnchor="middle" className="space-label">
                  {full ? 'スペースで ひっさつわざ！' : 'ひっさつ ゲージ'}
                </text>
              </>
            )}
          </g>
        </g>
        {showHands && <HandsLayer target={target} />}
      </svg>
    );
  }
);
Keyboard.displayName = 'Keyboard';

export function fingerHint(key: string | null): string {
  const f = getFingerForKey(key);
  return f ? f.label : '';
}
