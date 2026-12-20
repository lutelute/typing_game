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

const LEFT_IDS: FingerId[] = [
  'left-pinky',
  'left-ring',
  'left-middle',
  'left-index',
];
const RIGHT_IDS: FingerId[] = [
  'right-index',
  'right-middle',
  'right-ring',
  'right-pinky',
];

/**
 * キーボード上部に収まるスリム＆スマートな指ガイドリボン
 */
export const HandGuide: React.FC<HandGuideProps> = ({ nextKey, visible }) => {
  if (!visible) return null;

  const activeFinger = getFingerForKey(nextKey);
  const keyDef = getKeyDefinition(nextKey);

  return (
    <div className="finger-ribbon" aria-live="polite">
      <div className="finger-dots-group" aria-hidden="true">
        <span className="finger-hand-cap">ひだり</span>
        {LEFT_IDS.map((id) => {
          const meta = FINGER_META[id];
          const active = activeFinger?.id === id;
          return (
            <span
              key={id}
              className={`finger-dot ${active ? 'is-active' : ''}`}
              style={{
                backgroundColor: active ? meta.color : '#e2e8f0',
                borderColor: meta.color,
              }}
            />
          );
        })}
      </div>

      <div className="finger-ribbon-text">
        {activeFinger && keyDef ? (
          <>
            <span
              className="finger-pill-tag"
              style={{ backgroundColor: activeFinger.color }}
            >
              {activeFinger.label}
            </span>
            <span>
              で <strong>{keyDef.label}</strong> を おそう
            </span>
          </>
        ) : (
          <span>ホームポジション（F・J）に ゆびを おこう</span>
        )}
      </div>

      <div className="finger-dots-group" aria-hidden="true">
        {RIGHT_IDS.map((id) => {
          const meta = FINGER_META[id];
          const active = activeFinger?.id === id;
          return (
            <span
              key={id}
              className={`finger-dot ${active ? 'is-active' : ''}`}
              style={{
                backgroundColor: active ? meta.color : '#e2e8f0',
                borderColor: meta.color,
              }}
            />
          );
        })}
        <span className="finger-hand-cap">みぎ</span>
      </div>
    </div>
  );
};
