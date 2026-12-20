import React from 'react';
import { FINGER_META, KEYBOARD_ROWS } from '../data/keyboard';

interface VirtualKeyboardProps {
  nextKey: string | null;
  pressedKey: string | null;
  missKey: string | null;
  showGuideHighlight: boolean;
  showFingerColors: boolean;
  onKeyPress: (key: string) => void;
}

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
        <div
          key={rowIndex}
          className={`kb-row kb-row-${rowIndex}`}
        >
          {row.map((keyDef) => {
            const finger = FINGER_META[keyDef.finger];
            const isNext =
              showGuideHighlight && normalizedNext === keyDef.code;
            const isPressed = normalizedPressed === keyDef.code;
            const isMiss = normalizedMiss === keyDef.code;

            const style: React.CSSProperties = {};
            if (isNext) {
              style.backgroundColor = finger.color;
              style.borderColor = finger.color;
              style.color = '#ffffff';
            } else if (showFingerColors) {
              style.backgroundColor = finger.bgSoft;
              style.borderColor = `${finger.color}55`;
            }

            return (
              <button
                key={keyDef.code}
                type="button"
                tabIndex={-1}
                className={[
                  'kb-key',
                  isNext ? 'is-next' : '',
                  isPressed ? 'is-pressed' : '',
                  isMiss ? 'is-miss' : '',
                  keyDef.isHomeKey ? 'is-home' : '',
                  keyDef.isBumpKey ? 'is-bump' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
                style={style}
                onPointerDown={(e) => handlePointerDown(e, keyDef.code)}
                aria-label={keyDef.label}
              >
                <span className="kb-key-label">{keyDef.label}</span>
                {keyDef.subLabel && (
                  <span className="kb-key-sub">{keyDef.subLabel}</span>
                )}
                {keyDef.isBumpKey && (
                  <span className="kb-bump-bar" aria-hidden="true" />
                )}
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );
};
