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

const LEFT_FINGERS: Array<{ id: FingerId; height: number; name: string }> = [
  { id: 'left-pinky', height: 26, name: '小' },
  { id: 'left-ring', height: 34, name: '薬' },
  { id: 'left-middle', height: 38, name: '中' },
  { id: 'left-index', height: 34, name: '人' },
  { id: 'thumb', height: 22, name: '親' },
];

const RIGHT_FINGERS: Array<{ id: FingerId; height: number; name: string }> = [
  { id: 'thumb', height: 22, name: '親' },
  { id: 'right-index', height: 34, name: '人' },
  { id: 'right-middle', height: 38, name: '中' },
  { id: 'right-ring', height: 34, name: '薬' },
  { id: 'right-pinky', height: 26, name: '小' },
];

export const HandGuide: React.FC<HandGuideProps> = ({ nextKey, visible }) => {
  if (!visible) return null;

  const activeFinger = getFingerForKey(nextKey);
  const keyDef = getKeyDefinition(nextKey);

  return (
    <div className="hand-guide-bar" aria-live="polite">
      <div className="hand-diagram" aria-hidden="true">
        <div className="hand-group">
          <span className="hand-side-label">ひだりて</span>
          <div className="hand-fingers">
            {LEFT_FINGERS.map((f) => {
              const meta = FINGER_META[f.id];
              const isActive = activeFinger?.id === f.id;
              return (
                <div
                  key={`L-${f.id}`}
                  className={`finger-pill ${isActive ? 'is-active' : ''}`}
                  style={{
                    height: `${f.height}px`,
                    backgroundColor: isActive ? meta.color : meta.bgSoft,
                    borderColor: meta.color,
                    color: isActive ? '#ffffff' : meta.color,
                  }}
                >
                  {f.name}
                </div>
              );
            })}
          </div>
        </div>

        <div className="hand-message">
          {activeFinger && keyDef ? (
            <>
              <span
                className="finger-badge"
                style={{ backgroundColor: activeFinger.color }}
              >
                {activeFinger.label}
              </span>
              <span className="hand-action-text">
                で <strong>{keyDef.label}</strong> を おそう！
              </span>
            </>
          ) : (
            <span className="hand-action-text">ホームポジションに ゆびを おこう</span>
          )}
        </div>

        <div className="hand-group">
          <span className="hand-side-label">みぎて</span>
          <div className="hand-fingers">
            {RIGHT_FINGERS.map((f) => {
              const meta = FINGER_META[f.id];
              const isActive = activeFinger?.id === f.id;
              return (
                <div
                  key={`R-${f.id}`}
                  className={`finger-pill ${isActive ? 'is-active' : ''}`}
                  style={{
                    height: `${f.height}px`,
                    backgroundColor: isActive ? meta.color : meta.bgSoft,
                    borderColor: meta.color,
                    color: isActive ? '#ffffff' : meta.color,
                  }}
                >
                  {f.name}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
