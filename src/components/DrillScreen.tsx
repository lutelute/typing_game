import React, { useCallback, useEffect, useReducer, useRef, useState } from 'react';
import { Timer, X } from 'lucide-react';
import type { PlayerAccount } from '../types/account';
import type { InputMode, KeyEvent, TrainingKind, TrainingResult, TypingPrompt } from '../types/game';
import { FINGER_META, getKeyDefinition } from '../data/keyboard';
import { applyKeyEvents, GROWTH_NAMES, growthOf, growthProgress } from '../engine/keyStats';
import { createTypingState, getTypingGuide, processKeyInput } from '../engine/romaji';
import {
  ActiveClock,
  calculateAccuracy,
  calculateKpm,
  calculateTrainingCoins,
} from '../engine/scoring';
import { soundEngine, speakJapanese } from '../engine/sound';
import { useHint } from '../hooks/useHint';
import { useTypingKeys } from '../hooks/useTypingKeys';
import { Flower } from './Garden';
import { fingerHint, Keyboard, type KeyFlash } from './Keyboard';
import { PromptText } from './PromptText';

export interface DrillSpec {
  kind: Exclude<TrainingKind, 'starfall'>;
  title: string;
  inputMode: InputMode;
  prompts: TypingPrompt[];
  /** 時間せい（60びょう チャレンジ） */
  limitSec?: number;
  blind: boolean;
}

interface DrillScreenProps {
  spec: DrillSpec;
  account: PlayerAccount;
  today: string;
  onFinish: (result: TrainingResult) => void;
  onExit: () => void;
}

export const DrillScreen: React.FC<DrillScreenProps> = ({ spec, account, today, onFinish, onExit }) => {
  const { settings } = account;
  const [, redraw] = useReducer((n: number) => n + 1, 0);
  const start = (i: number) =>
    createTypingState(spec.prompts[i].reading, spec.inputMode, settings.romajiStyle);

  const [run] = useState(() => ({
    index: 0,
    typing: start(0),
    stats: account.keyStats,
    clock: new ActiveClock(),
    events: [] as KeyEvent[],
    correct: 0,
    misses: 0,
    combo: 0,
    lastAt: null as number | null,
    startedAt: null as number | null,
    over: false,
  }));
  const [missRun, setMissRun] = useState(0);
  const [flash, setFlash] = useState<KeyFlash | null>(null);
  const [left, setLeft] = useState(spec.limitSec ?? 0);
  const serial = useRef(1);

  const done = useRef(onFinish);
  done.current = onFinish;
  const finish = useCallback(() => {
    if (run.over) return;
    run.over = true;
    soundEngine.playStageClear();
    const activeSec = spec.limitSec ?? Number(run.clock.seconds.toFixed(1));
    const result: TrainingResult = {
      kind: spec.kind,
      correctKeys: run.correct,
      missKeys: run.misses,
      activeSec,
      accuracy: calculateAccuracy(run.correct, run.misses),
      kpm: calculateKpm(run.correct, activeSec),
      coins: calculateTrainingCoins(run.events),
      keyEvents: run.events,
      playedAt: new Date().toISOString(),
    };
    window.setTimeout(() => done.current(result), 700);
    redraw();
  }, [run, spec]);

  useEffect(() => {
    if (!spec.limitSec) return;
    const t = window.setInterval(() => {
      if (run.startedAt === null) return;
      const rest = spec.limitSec! - (performance.now() - run.startedAt) / 1000;
      setLeft(Math.max(0, Math.ceil(rest)));
      if (rest <= 0) {
        window.clearInterval(t);
        finish();
      }
    }, 100);
    return () => window.clearInterval(t);
  }, [finish, run, spec]);

  const prompt = spec.prompts[Math.min(run.index, spec.prompts.length - 1)];
  const guide = getTypingGuide(run.typing);

  const press = (char: string) => {
    if (run.over || char === ' ') return;
    const now = performance.now();
    run.startedAt ??= now;
    run.clock.mark(now);
    const res = processKeyInput(run.typing, char);
    setFlash({ key: char, ok: res.accepted, id: serial.current++ });

    const event: KeyEvent | null = res.accepted
      ? { key: char, ok: true, ms: run.lastAt === null ? null : now - run.lastAt }
      : guide.nextKey
        ? { key: guide.nextKey, ok: false, ms: null, pressed: char }
        : null;
    if (event) {
      run.events.push(event);
      run.stats = applyKeyEvents(run.stats, [event], today).stats;
    }
    if (!res.accepted) {
      soundEngine.playMiss();
      run.misses += 1;
      run.combo = 0;
      setMissRun((n) => n + 1);
      return;
    }
    setMissRun(0);
    run.correct += 1;
    run.combo += 1;
    run.lastAt = now;
    run.typing = res.nextState;
    if (!res.wordCompleted) {
      soundEngine.playKeyHit();
    } else {
      soundEngine.playWordClear();
      speakJapanese(prompt.display, settings.speechEnabled && spec.inputMode === 'romaji');
      if (run.index + 1 >= spec.prompts.length) {
        finish();
        return;
      }
      run.index += 1;
      run.typing = start(run.index);
      run.lastAt = null;
    }
    redraw();
  };

  const { imeOn } = useTypingKeys(true, press, onExit);
  const onKey = useRef(press);
  onKey.current = press;
  const tapKey = useCallback((k: string) => onKey.current(k), []);

  const hint = useHint({
    nextKeys: guide.nextKey && !run.over ? [guide.nextKey] : [],
    stats: run.stats,
    // めかくしでは、まちがえるまで 教えない
    mode: spec.blind ? 'off' : settings.guideMode,
    wordId: run.index,
    step: run.correct,
    misses: missRun > 0 && spec.blind ? 2 : missRun,
  });

  const focus = guide.nextKey;
  // ヒントが出ていない あいだは、花の名札でも こたえを 見せない
  const told = !spec.blind && (spec.inputMode === 'direct' || hint.romaji || hint.keys.length > 0);
  const def = getKeyDefinition(focus);
  const progress = spec.limitSec
    ? left / spec.limitSec
    : (run.index + (run.over ? 1 : 0)) / spec.prompts.length;

  return (
    <div className="drill">
      <header className="battle-top">
        <button type="button" className="icon-btn" tabIndex={-1} aria-label="やめる" onClick={onExit}>
          <X size={24} strokeWidth={3} />
        </button>
        <div className="battle-title"><strong>{spec.title}</strong></div>
        <div className={`drill-progress ${spec.limitSec ? 'is-timer' : ''}`}>
          <i style={{ transform: `scaleX(${progress})` }} />
        </div>
        {spec.limitSec && <div className="drill-time"><Timer size={22} /> {left}</div>}
        {imeOn && <span className="ime-note">「英数」キーを おすと うちやすいよ</span>}
      </header>

      <div className="drill-field">
        {def && focus ? (
          <div className="drill-flower">
            <svg viewBox="-40 -76 80 88" aria-hidden="true">
              <path d="M-36 0 Q0 -10 36 0 L30 11 H-30 Z" fill="#a9764a" stroke="#233046" strokeWidth="2.5" strokeLinejoin="round" />
              <Flower level={growthOf(run.stats, focus)} color={FINGER_META[def.finger].color} />
            </svg>
            <div>
              <b>{told ? def.label : '？'}</b>
              <span>{GROWTH_NAMES[growthOf(run.stats, focus)]}</span>
              <div className="mini-bar"><i style={{ transform: `scaleX(${growthProgress(run.stats[focus])})` }} /></div>
              <small>{told ? fingerHint(focus) : 'おもいだして！'}</small>
            </div>
          </div>
        ) : <div />}
        <div className="drill-main">
          <div className={`card is-active ${missRun > 0 ? 'is-wrong' : ''}`} key={run.index}>
            <div className="card-main">
              {prompt.emoji && <span className="card-emoji">{prompt.emoji}</span>}
              <PromptText
                display={prompt.display}
                typing={run.typing}
                romaji={hint.romaji || spec.blind ? 'all' : 'none'}
              />
            </div>
          </div>
          <ol className="drill-next" aria-label="つぎの おだい">
            {spec.prompts.slice(run.index + 1, run.index + 5).map((p) => (
              <li key={p.id}>{spec.inputMode === 'direct' ? p.display.toUpperCase() : p.display}</li>
            ))}
          </ol>
        </div>
        <div className="drill-combo" data-on={run.combo >= 5 || undefined}>
          <b key={run.combo}>{run.combo}</b>
          <span>れんぞく</span>
        </div>
      </div>

      <div className="battle-keys">
        <Keyboard
          hints={hint.keys}
          flash={flash}
          fingerColors={settings.showFingerColors}
          showHands={settings.showHandGuide}
          blind={spec.blind}
          onKey={tapKey}
        />
      </div>
    </div>
  );
};
