import React from 'react';
import {
  FINGER_META,
  getFingerForKey,
  getKeyDefinition,
  type FingerId,
} from '../data/keyboard';

interface HandGuideProps {
  nextKey: string | null;
  visible: boolean;
}

interface HandSvgProps {
  side: 'left' | 'right';
  activeFingerId: FingerId | null;
}

const HandSilhouetteSvg: React.FC<HandSvgProps> = ({ side, activeFingerId }) => {
  const fingers: Array<{
    id: FingerId;
    x: number;
    y: number;
    h: number;
    isThumb?: boolean;
  }> =
    side === 'left'
      ? [
          { id: 'left-pinky', x: 8, y: 20, h: 24 },
          { id: 'left-ring', x: 24, y: 11, h: 33 },
          { id: 'left-middle', x: 40, y: 6, h: 38 },
          { id: 'left-index', x: 56, y: 12, h: 32 },
          { id: 'thumb', x: 74, y: 31, h: 20, isThumb: true },
        ]
      : [
          { id: 'thumb', x: 8, y: 31, h: 20, isThumb: true },
          { id: 'right-index', x: 26, y: 12, h: 32 },
          { id: 'right-middle', x: 42, y: 6, h: 38 },
          { id: 'right-ring', x: 58, y: 11, h: 33 },
          { id: 'right-pinky', x: 74, y: 20, h: 24 },
        ];

  const palmX = side === 'left' ? 10 : 22;

  return (
    <svg
      width="86"
      height="54"
      viewBox="0 0 96 62"
      className="hand-svg"
      aria-hidden="true"
    >
      {/* 手のひら */}
      <rect
        x={palmX}
        y="34"
        width="64"
        height="24"
        rx="12"
        fill="#f1f5f9"
        stroke="#94a3b8"
        strokeWidth="2.4"
      />
      {/* 5本の指 */}
      {fingers.map((f) => {
        const meta = FINGER_META[f.id];
        const isActive = activeFingerId === f.id;
        return (
          <rect
            key={`${side}-${f.id}`}
            x={f.x}
            y={isActive ? f.y - 4 : f.y}
            width="13"
            height={isActive ? f.h + 4 : f.h}
            rx="6.5"
            fill={isActive ? meta.color : '#ffffff'}
            stroke={isActive ? '#1e293b' : meta.color}
            strokeWidth={isActive ? '2.6' : '2'}
          />
        );
      })}
    </svg>
  );
};

/**
 * 左右10本指SVGイラスト＋ホームからの移動方向ガイド
 * 「どの指を」「どの場所へ」動かすかが一目でわかる！
 */
export const HandGuide: React.FC<HandGuideProps> = ({ nextKey, visible }) => {
  if (!visible) return null;

  const activeFinger = getFingerForKey(nextKey);
  const keyDef = getKeyDefinition(nextKey);
  const showHomeRoute =
    keyDef && keyDef.moveDir !== 'stay' && keyDef.homeAnchor !== keyDef.code;

  return (
    <div className="finger-guide-deck" aria-live="polite">
      <div className="hand-unit">
        <span className="hand-unit-label">ひだりて</span>
        <HandSilhouetteSvg
          side="left"
          activeFingerId={activeFinger?.id ?? null}
        />
      </div>

      <div className="finger-center-callout">
        {activeFinger && keyDef ? (
          <>
            <div className="finger-callout-top">
              <span
                className="finger-pill-tag"
                style={{ backgroundColor: activeFinger.color }}
              >
                {activeFinger.label}
              </span>
              <span className={`move-dir-pill dir-${keyDef.moveDir}`}>
                {keyDef.moveLabel}
              </span>
            </div>
            <div className="finger-callout-sub">
              {showHomeRoute ? (
                <span>
                  おうち <strong>{keyDef.homeAnchor.toUpperCase()}</strong> から{' '}
                  <strong className="target-key-emph">{keyDef.label}</strong> へ のばそう
                </span>
              ) : (
                <span>
                  そのまま <strong className="target-key-emph">{keyDef.label}</strong> を トンッ！
                </span>
              )}
            </div>
          </>
        ) : (
          <span className="finger-callout-sub">
            F と J の ぽっち に ひとさしゆび を おこう
          </span>
        )}
      </div>

      <div className="hand-unit">
        <HandSilhouetteSvg
          side="right"
          activeFingerId={activeFinger?.id ?? null}
        />
        <span className="hand-unit-label">みぎて</span>
      </div>
    </div>
  );
};
