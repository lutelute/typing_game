import React from 'react';
import {
  FINGER_META,
  getKeyDefinition,
  KEYBOARD_ROWS,
} from '../data/keyboard';

interface VirtualKeyboardProps {
  nextKey: string | null;
  pressedKey: string | null;
  missKey: string | null;
  showGuideHighlight: boolean;
  showFingerColors: boolean;
  onKeyPress: (key: string) => void;
}

/**
 * 視認性＋「指の出発点 → 目的キー」可視化キーボード
 * - 次に打つキーがオレンジでくっきり発光
 * - 上段・下段・横のキーのときは、その指の出発点（ホームキー）に点線リングを表示！
 */
export const VirtualKeyboard: React.FC<VirtualKeyboardProps> = ({
  nextKey,
  pressedKey,
  missKey,
  showGuideHighlight,
  showFingerColors,
  onKeyPress,
}) => {
  const normalizedNext = nextKey?.toLowerCase() ?? null;
  const normalizedPressed = pressedKey?.toLowerCase() ?? null;
  const normalizedMiss = missKey?.toLowerCase() ?? null;
  const nextKeyDef = getKeyDefinition(normalizedNext);
  const anchorCode =
    showGuideHighlight &&
    nextKeyDef &&
    nextKeyDef.moveDir !== 'stay' &&
    nextKeyDef.homeAnchor !== nextKeyDef.code
      ? nextKeyDef.homeAnchor
      : null;

  const handlePointerDown = (
    e: React.PointerEvent<HTMLButtonElement>,
    code: string
  ) => {
    e.preventDefault();
    onKeyPress(code);
  };

  return (
    <div
      className="virtual-keyboard"
      role="group"
      aria-label="タッチタイピング キーボード"
    >
      {KEYBOARD_ROWS.map((row, rowIndex) => (
        <div key={rowIndex} className={`kb-row kb-row-${rowIndex}`}>
          {row.map((keyDef) => {
            const finger = FINGER_META[keyDef.finger];
            const isNext =
              showGuideHighlight && normalizedNext === keyDef.code;
            const isAnchor = anchorCode === keyDef.code;
            const isPressed = normalizedPressed === keyDef.code;
            const isMiss = normalizedMiss === keyDef.code;

            return (
              <button
                key={keyDef.code}
                type="button"
                tabIndex={-1}
                className={[
                  'kb-key',
                  isNext ? 'is-next' : '',
                  isAnchor ? 'is-home-anchor' : '',
                  isPressed ? 'is-pressed' : '',
                  isMiss ? 'is-miss' : '',
                  keyDef.isHomeKey ? 'is-home' : '',
                  keyDef.isBumpKey ? 'is-bump' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
                style={
                  isAnchor
                    ? {
                        borderColor: finger.color,
                        boxShadow: `0 3.5px 0 #cbd5e1, inset 0 0 0 2px ${finger.color}66`,
                      }
                    : undefined
                }
                onPointerDown={(e) => handlePointerDown(e, keyDef.code)}
                aria-label={keyDef.label}
              >
                {isAnchor && (
                  <span
                    className="kb-anchor-dot"
                    style={{ backgroundColor: finger.color }}
                    aria-hidden="true"
                  />
                )}
                <span className="kb-key-label">{keyDef.label}</span>
                {keyDef.subLabel && (
                  <span className="kb-key-sub">{keyDef.subLabel}</span>
                )}
                {keyDef.isBumpKey && (
                  <span className="kb-bump-bar" aria-hidden="true" />
                )}
                {showFingerColors && !isNext && (
                  <span
                    className="kb-finger-stripe"
                    style={{ backgroundColor: finger.color }}
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );
};
