import React, { useCallback, useEffect, useReducer, useRef, useState } from 'react';
import { Timer, X } from 'lucide-react';
import type { PlayerAccount } from '../types/account';
import type { TrainingResult } from '../types/game';
import { getFingerForKey } from '../data/keyboard';
import { calculateAccuracy, calculateKpm, calculateTrainingCoins } from '../engine/scoring';
import { soundEngine } from '../engine/sound';
import { Starfall, STARFALL_MS, type Star } from '../engine/starfall';
import { useTypingKeys } from '../hooks/useTypingKeys';
import { Keyboard, type KeyFlash } from './Keyboard';

interface StarfallScreenProps {
  account: PlayerAccount;
  keys: string[];
  today: string;
  onFinish: (result: TrainingResult) => void;
  onExit: () => void;
}

const starShape = 'M0 -40 L11 -14 L39 -12 L17 6 L25 34 L0 18 L-25 34 L-17 6 L-39 -12 L-11 -14 Z';

export const StarfallScreen: React.FC<StarfallScreenProps> = ({ account, keys, today, onFinish, onExit }) => {
  const { settings } = account;
  const [game] = useState(() => new Starfall(keys, account.keyStats, today));
  const [, redraw] = useReducer((n: number) => n + 1, 0);
  const [flash, setFlash] = useState<KeyFlash | null>(null);
  const [pops, setPops] = useState<Array<Star & { pop: number }>>([]);
  const [begun, setBegun] = useState(false);
  const serial = useRef(1);
  const done = useRef(onFinish);
  done.current = onFinish;

  useEffect(() => {
    if (!begun) return;
    let raf = 0;
    let last = performance.now();
    const loop = (now: number) => {
      const ev = game.tick(Math.min(120, now - last));
      last = now;
      redraw();
      if (!ev.finished) {
        raf = requestAnimationFrame(loop);
        return;
      }
      soundEngine.playStageClear();
      const result: TrainingResult = {
        kind: 'starfall',
        correctKeys: game.caught,
        missKeys: game.misses,
        activeSec: STARFALL_MS / 1000,
        accuracy: calculateAccuracy(game.caught, game.misses),
        kpm: calculateKpm(game.caught, STARFALL_MS / 1000),
        score: game.score,
        coins: calculateTrainingCoins(game.keyEvents),
        keyEvents: game.keyEvents,
        playedAt: new Date().toISOString(),
      };
      window.setTimeout(() => done.current(result), 700);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [begun, game]);

  const press = (char: string) => {
    if (!begun) {
      setBegun(true);
      return;
    }
    if (char === ' ' || game.finished) return;
    const hit = game.press(char);
    const pop = serial.current++;
    setFlash({ key: char, ok: hit !== null, id: pop });
    if (hit) {
      if (hit.gold) soundEngine.playCounterBreak();
      else soundEngine.playKeyHit();
      setPops((list) => [...list.slice(-5), { ...hit, pop }]);
      window.setTimeout(() => setPops((list) => list.filter((p) => p.pop !== pop)), 450);
    } else {
      soundEngine.playMiss();
    }
  };
  const { imeOn } = useTypingKeys(true, press, onExit);
  const onKey = useRef(press);
  onKey.current = press;
  const tapKey = useCallback((k: string) => onKey.current(k), []);

  const lowest = game.lowest;
  // いちばん下の星が 近づいたときだけ 教える
  const hints = begun && lowest && lowest.y > 0.55 && settings.guideMode !== 'off' ? [lowest.key] : [];

  return (
    <div className="drill is-night">
      <header className="battle-top">
        <button type="button" className="icon-btn" tabIndex={-1} aria-label="やめる" onClick={onExit}>
          <X size={24} strokeWidth={3} />
        </button>
        <div className="battle-title"><strong>ながれぼし</strong></div>
        <div className="star-score"><b>{game.score}</b> てん</div>
        {game.combo >= 5 && <div className="star-combo">{game.combo} れんぞく</div>}
        {imeOn && <span className="ime-note">「英数」キーを おすと うちやすいよ</span>}
        <div className="drill-time"><Timer size={22} /> {Math.ceil((STARFALL_MS - game.elapsed) / 1000)}</div>
      </header>

      <div className="star-sky">
        {!begun && (
          <button type="button" className="star-start" tabIndex={-1} onClick={() => setBegun(true)}>
            <b>おちてくる もじを うとう</b>
            <span>キーを おすと はじまるよ</span>
          </button>
        )}
        {game.stars.map((s) => (
          <svg key={s.id} className="star" viewBox="-46 -46 92 92" style={{ left: `${6 + s.x * 88}%`, top: `${s.y * 100}%` }}>
            <path d={starShape} fill={s.gold ? '#ffd23f' : (getFingerForKey(s.key)?.bgSoft ?? '#fff')} stroke="#233046" strokeWidth="5" strokeLinejoin="round" />
            <text x="0" y="13" textAnchor="middle">{s.key === '-' ? 'ー' : s.key.toUpperCase()}</text>
          </svg>
        ))}
        {pops.map((p) => (
          <svg key={`p${p.pop}`} className="star is-pop" viewBox="-46 -46 92 92" style={{ left: `${6 + p.x * 88}%`, top: `${p.y * 100}%` }}>
            <path d={starShape} fill="#fff6c9" stroke="#ffd23f" strokeWidth="6" strokeLinejoin="round" />
          </svg>
        ))}
      </div>

      <div className="battle-keys">
        <Keyboard hints={hints} flash={flash} fingerColors={settings.showFingerColors} showHands={settings.showHandGuide} onKey={tapKey} />
      </div>
    </div>
  );
};
