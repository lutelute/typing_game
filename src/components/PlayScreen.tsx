import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Flame,
  Lightbulb,
  RotateCcw,
  Timer,
  Volume2,
  Keyboard,
  Crosshair,
  Zap,
} from 'lucide-react';
import type {
  KeySoundType,
  LevelStage,
  PlayMode,
  SessionResult,
  TypingPrompt,
  TypingSettings,
} from '../types/game';
import type { CompanionDef } from '../data/adventure';
import { getAreaMeta, getEncounterForQuestion } from '../data/adventure';
import { selectPromptsForStage } from '../data/levels';
import {
  createTypingState,
  getTypingGuide,
  processKeyInput,
  updateTypingStyle,
  type TypingState,
} from '../engine/romaji';
import { buildSessionResult } from '../engine/scoring';
import { soundEngine, speakJapanese } from '../engine/sound';
import { CharacterArt, HeroArt } from './GameArt';
import { HandGuide } from './HandGuide';
import { VirtualKeyboard } from './VirtualKeyboard';

interface PlayScreenProps {
  stage: LevelStage;
  playMode: PlayMode;
  settings: TypingSettings;
  previousBestScore: number;
  playerName: string;
  playerColor: string;
  companion: CompanionDef | null;
  onChangeKeySoundType: (type: KeySoundType) => void;
  onComplete: (result: SessionResult) => void;
  onExit: () => void;
}

interface BattleToast {
  id: number;
  kind: 'hit' | 'special' | 'boss';
  damage?: number;
  label: string;
}

function extractKeyFromKeyboardEvent(e: KeyboardEvent): {
  char: string | null;
  imeDetected: boolean;
} {
  if (e.metaKey || e.ctrlKey || e.altKey) {
    return { char: null, imeDetected: false };
  }

  if (e.key.length === 1 && /^[a-zA-Z0-9\-,. ']$/.test(e.key)) {
    return { char: e.key.toLowerCase(), imeDetected: false };
  }

  const isIme =
    e.key === 'Process' || e.isComposing || /[^\x00-\x7F]/.test(e.key);
  if (isIme) {
    const keyMatch = /^Key([A-Z])$/.exec(e.code);
    if (keyMatch) {
      return { char: keyMatch[1].toLowerCase(), imeDetected: true };
    }
    if (e.code === 'Minus') return { char: '-', imeDetected: true };
    if (e.code === 'Comma') return { char: ',', imeDetected: true };
    if (e.code === 'Period') return { char: '.', imeDetected: true };
    return { char: null, imeDetected: true };
  }

  return { char: null, imeDetected: false };
}

export const PlayScreen: React.FC<PlayScreenProps> = ({
  stage,
  playMode,
  settings,
  previousBestScore,
  playerName,
  playerColor,
  companion,
  onChangeKeySoundType,
  onComplete,
  onExit,
}) => {
  const area = useMemo(() => getAreaMeta(stage.id), [stage.id]);
  const [prompts, setPrompts] = useState<TypingPrompt[]>(() =>
    selectPromptsForStage(stage)
  );
  const [questionIndex, setQuestionIndex] = useState(0);
  const [typingState, setTypingState] = useState<TypingState>(() =>
    createTypingState(
      prompts[0]?.reading ?? '',
      stage.inputMode,
      settings.romajiStyle
    )
  );

  const [correctKeys, setCorrectKeys] = useState(0);
  const [missKeys, setMissKeys] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [elapsedSec, setElapsedSec] = useState(0);

  const [pressedKey, setPressedKey] = useState<string | null>(null);
  const [missKey, setMissKey] = useState<string | null>(null);
  const [shakeCard, setShakeCard] = useState(false);
  const [shotCounter, setShotCounter] = useState(0);
  const [battleToast, setBattleToast] = useState<BattleToast | null>(null);
  const [defeatedVisual, setDefeatedVisual] = useState(false);
  const [imeNotice, setImeNotice] = useState(false);
  const [peekHint, setPeekHint] = useState(false);

  const isFinishingRef = useRef(false);
  const feedbackTimerRef = useRef<number | null>(null);
  const missTimerRef = useRef<number | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const bossAnnouncedRef = useRef(false);

  const currentPrompt = prompts[questionIndex];
  const encounter = useMemo(
    () => getEncounterForQuestion(stage.id, questionIndex, prompts.length),
    [stage.id, questionIndex, prompts.length]
  );

  const monsterHpPercent = useMemo(() => {
    if (defeatedVisual) return 0;
    const bossStart = Math.max(1, prompts.length - 2);
    const half = Math.ceil(bossStart / 2);

    let phaseStart = 0;
    let phaseLength = half;
    if (questionIndex >= bossStart) {
      phaseStart = bossStart;
      phaseLength = prompts.length - bossStart;
    } else if (questionIndex >= half) {
      phaseStart = half;
      phaseLength = bossStart - half;
    }

    const doneInPhase = questionIndex - phaseStart;
    const wordFraction =
      typingState.reading.length > 0
        ? (typingState.kanaIndex / typingState.reading.length) * 0.45
        : 0;
    const ratioLeft = Math.max(
      0.08,
      1 - (doneInPhase + wordFraction) / Math.max(1, phaseLength)
    );
    return Math.round(ratioLeft * 100);
  }, [defeatedVisual, prompts.length, questionIndex, typingState]);

  useEffect(() => {
    if (encounter.isBossPhase && !bossAnnouncedRef.current) {
      bossAnnouncedRef.current = true;
      soundEngine.playBossAlert();
      setBattleToast({
        id: Date.now(),
        kind: 'boss',
        label: `BOSS ${encounter.monster.name} しゅつげん！`,
      });
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = window.setTimeout(() => setBattleToast(null), 1400);
    }
  }, [encounter.isBossPhase, encounter.monster.name]);

  useEffect(() => {
    setTypingState((prev) => updateTypingStyle(prev, settings.romajiStyle));
  }, [settings.romajiStyle]);

  useEffect(() => {
    if (currentPrompt && settings.speechEnabled) {
      speakJapanese(currentPrompt.display, true);
    }
  }, [currentPrompt, settings.speechEnabled]);

  useEffect(() => {
    if (startedAt === null) return;
    const interval = window.setInterval(() => {
      setElapsedSec((Date.now() - startedAt) / 1000);
    }, 100);
    return () => window.clearInterval(interval);
  }, [startedAt]);

  useEffect(() => {
    return () => {
      if (feedbackTimerRef.current) window.clearTimeout(feedbackTimerRef.current);
      if (missTimerRef.current) window.clearTimeout(missTimerRef.current);
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const handleRestart = useCallback(() => {
    soundEngine.unlock();
    soundEngine.playTap();
    isFinishingRef.current = false;
    bossAnnouncedRef.current = false;
    const fresh = selectPromptsForStage(stage);
    setPrompts(fresh);
    setQuestionIndex(0);
    setTypingState(
      createTypingState(
        fresh[0]?.reading ?? '',
        stage.inputMode,
        settings.romajiStyle
      )
    );
    setCorrectKeys(0);
    setMissKeys(0);
    setCombo(0);
    setMaxCombo(0);
    setStartedAt(null);
    setElapsedSec(0);
    setBattleToast(null);
    setDefeatedVisual(false);
    setPeekHint(false);
  }, [stage, settings.romajiStyle]);

  const handleCharInput = useCallback(
    (char: string) => {
      if (isFinishingRef.current || !currentPrompt) return;

      soundEngine.unlock();
      const now = Date.now();
      const effectiveStart = startedAt ?? now;
      if (startedAt === null) {
        setStartedAt(now);
      }

      setPressedKey(char);
      if (feedbackTimerRef.current) window.clearTimeout(feedbackTimerRef.current);
      feedbackTimerRef.current = window.setTimeout(() => setPressedKey(null), 110);

      const res = processKeyInput(typingState, char);

      if (res.accepted) {
        const nextCorrect = correctKeys + 1;
        const nextCombo = combo + 1;
        const nextMaxCombo = Math.max(maxCombo, nextCombo);

        setTypingState(res.nextState);
        setCorrectKeys(nextCorrect);
        setCombo(nextCombo);
        setMaxCombo(nextMaxCombo);
        setMissKey(null);
        setShotCounter((c) => c + 1);

        // 毎回同じ気持ちいい打鍵音または射撃音！
        soundEngine.playKeyHit();

        const isSpecialTrigger = nextCombo > 0 && nextCombo % 10 === 0;

        if (res.wordCompleted) {
          const isLastQuestion = questionIndex + 1 >= prompts.length;
          const damage = isSpecialTrigger
            ? 55 + Math.min(35, nextCombo)
            : 24 + Math.min(18, nextCombo);

          if (isLastQuestion) {
            isFinishingRef.current = true;
            setDefeatedVisual(true);
            soundEngine.playSpecialSkill();
            setBattleToast({
              id: now,
              kind: 'special',
              damage: damage + 30,
              label: `${encounter.monster.name} を たおした！`,
            });
            const finalElapsed = Math.max(
              0.5,
              (Date.now() - effectiveStart) / 1000
            );
            const result = buildSessionResult({
              stage,
              playMode,
              totalQuestions: prompts.length,
              correctKeys: nextCorrect,
              missKeys,
              maxCombo: nextMaxCombo,
              elapsedSec: finalElapsed,
              previousBestScore,
            });
            window.setTimeout(() => {
              soundEngine.playStageClear();
              onComplete(result);
            }, 620);
          } else {
            if (isSpecialTrigger) {
              soundEngine.playSpecialSkill();
              setBattleToast({
                id: now,
                kind: 'special',
                damage,
                label: 'ひっさつ！タイピングスパーク！',
              });
            } else {
              soundEngine.playWordClear();
              setBattleToast({
                id: now,
                kind: 'hit',
                damage,
                label: 'ナイスヒット！',
              });
            }
            if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
            toastTimerRef.current = window.setTimeout(
              () => setBattleToast(null),
              760
            );

            const nextIdx = questionIndex + 1;
            const nextPrompt = prompts[nextIdx];
            setQuestionIndex(nextIdx);
            setPeekHint(false);
            setTypingState(
              createTypingState(
                nextPrompt.reading,
                stage.inputMode,
                settings.romajiStyle
              )
            );
          }
        } else if (isSpecialTrigger) {
          soundEngine.playSpecialSkill();
          setBattleToast({
            id: now,
            kind: 'special',
            damage: 32,
            label: `${nextCombo}コンボ ひっさつ！`,
          });
          if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
          toastTimerRef.current = window.setTimeout(
            () => setBattleToast(null),
            760
          );
        }
      } else {
        soundEngine.playMiss();
        setMissKeys((m) => m + 1);
        setCombo(0);
        setMissKey(char);
        setShakeCard(true);
        if (missTimerRef.current) window.clearTimeout(missTimerRef.current);
        missTimerRef.current = window.setTimeout(() => {
          setMissKey(null);
          setShakeCard(false);
        }, 220);
      }
    },
    [
      combo,
      correctKeys,
      currentPrompt,
      encounter.monster.name,
      maxCombo,
      missKeys,
      onComplete,
      playMode,
      previousBestScore,
      prompts,
      questionIndex,
      settings.romajiStyle,
      stage,
      startedAt,
      typingState,
    ]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onExit();
        return;
      }

      const { char, imeDetected } = extractKeyFromKeyboardEvent(e);
      if (imeDetected) {
        setImeNotice(true);
      } else if (char) {
        setImeNotice(false);
      }

      if (char) {
        e.preventDefault();
        handleCharInput(char);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleCharInput, onExit]);

  const guide = useMemo(() => getTypingGuide(typingState), [typingState]);
  const progressPercent = Math.round((questionIndex / prompts.length) * 100);
  const specialGaugePercent = ((combo % 10) / 10) * 100;

  const effectiveGuideMode = peekHint ? 'full' : settings.guideMode;
  const showKeyboardHighlight = effectiveGuideMode !== 'off';

  const romajiNextChar = guide.remainingRomaji[0] ?? '';
  const romajiRest = guide.remainingRomaji.slice(1);
  const isAttacking = battleToast?.kind === 'hit' || battleToast?.kind === 'special';

  const toggleSoundType = () => {
    const next: KeySoundType =
      settings.keySoundType === 'typing' ? 'laser' : 'typing';
    soundEngine.unlock();
    soundEngine.setKeySoundType(next);
    onChangeKeySoundType(next);
    soundEngine.playKeyHit();
  };

  return (
    <div className="play-viewport">
      {/* 上ゾーン：バトル風景＋タイピングお題の一体型ステージ */}
      <section
        className={`stage-canvas ${encounter.isBossPhase ? 'is-boss-stage' : ''}`}
        style={{ background: area.skyGradient }}
      >
        {/* 空のふんわり雲 & 大地シルエット */}
        <svg
          className="stage-sky-clouds"
          viewBox="0 0 1000 180"
          preserveAspectRatio="xMidYMin slice"
          aria-hidden="true"
        >
          <g fill="rgba(255,255,255,0.58)">
            <rect x="70" y="64" width="84" height="24" rx="12" />
            <circle cx="96" cy="64" r="18" />
            <circle cx="124" cy="58" r="22" />

            <rect x="810" y="56" width="90" height="26" rx="13" />
            <circle cx="838" cy="56" r="19" />
            <circle cx="868" cy="50" r="23" />
          </g>
        </svg>
        <div
          className="stage-ground-hill"
          style={{ backgroundColor: `${area.groundColor}66` }}
          aria-hidden="true"
        />

        {/* 上部フロストHUD */}
        <header className="stage-hud">
          <div className="hud-left">
            <button
              type="button"
              className="hud-btn"
              onClick={() => {
                soundEngine.playTap();
                onExit();
              }}
            >
              <ArrowLeft size={16} />
              <span>マップ</span>
            </button>
            <span className="hud-area-label">
              Lv.{stage.levelNumber} {area.areaName}
            </span>
          </div>

          <div className="hud-progress">
            <div className="hud-progress-track">
              <div
                className="hud-progress-fill"
                style={{
                  width: `${progressPercent}%`,
                  backgroundColor: stage.themeColor,
                }}
              />
            </div>
            <span className="hud-progress-num">
              {questionIndex + 1}/{prompts.length}
            </span>
          </div>

          <div className="hud-right">
            {combo >= 3 && (
              <span className="hud-combo">
                <Flame size={14} /> {combo}
              </span>
            )}

            <button
              type="button"
              className="hud-btn sound-mode-btn"
              onClick={toggleSoundType}
              title="せいかい音をきりかえ（タイピング音 / 射撃音）"
            >
              {settings.keySoundType === 'laser' ? (
                <>
                  <Crosshair size={14} />
                  <span>射撃音</span>
                </>
              ) : (
                <>
                  <Keyboard size={14} />
                  <span>タイプ音</span>
                </>
              )}
            </button>

            <span className="hud-timer">
              <Timer size={14} />
              {playMode === 'challenge'
                ? `${Math.floor(elapsedSec)}s / ${stage.targetSeconds}s`
                : startedAt
                  ? `${Math.floor(elapsedSec)}s`
                  : 'のんびり'}
            </span>

            <button
              type="button"
              className="hud-icon-btn"
              onClick={handleRestart}
              aria-label="やりなおす"
              title="さいしょから やりなおす"
            >
              <RotateCcw size={16} />
            </button>
          </div>
        </header>

        {imeNotice && (
          <div className="ime-floating-pill" role="status">
            <Keyboard size={15} />
            <span>キーボードの「英数 / ABC」をおすと もっと スムーズだよ</span>
          </div>
        )}

        {/* ステージメイン3カラム（左：勇者 / 中央：お題 / 右：モンスター） */}
        <div className="stage-battle-grid">
          {/* 左：勇者＋おとも */}
          <div className="actor-column hero-col">
            <div className="actor-visual-pair">
              <div
                className={`actor-avatar-box ${isAttacking ? 'is-lunge' : ''} ${shakeCard ? 'is-wobble' : ''}`}
              >
                <HeroArt color={playerColor} size={96} />
              </div>
              {companion && (
                <div
                  className={`actor-companion-box ${isAttacking ? 'is-cheer' : ''}`}
                  title={companion.name}
                >
                  <CharacterArt artId={companion.artId} size={46} />
                </div>
              )}
            </div>
            <div className="actor-meta-bar">
              <span className="actor-name-tag">ゆうしゃ {playerName}</span>
              <div className="mini-gauge" title="10コンボで ひっさつわざ">
                <Zap size={12} className="mini-gauge-icon" />
                <div className="mini-gauge-track">
                  <div
                    className="mini-gauge-fill"
                    style={{ width: `${specialGaugePercent}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* 中央：主役のお題＆ローマ字プレート */}
          <div className="prompt-column">
            {/* 射撃弾アニメーション */}
            {shotCounter > 0 && (
              <span
                key={shotCounter}
                className={`laser-bolt ${settings.keySoundType === 'laser' ? 'is-laser' : ''}`}
                aria-hidden="true"
              />
            )}

            {battleToast && (
              <div
                key={battleToast.id}
                className={`stage-toast kind-${battleToast.kind}`}
              >
                {battleToast.label}
              </div>
            )}

            <div className={`prompt-plate ${shakeCard ? 'is-shaking' : ''}`}>
              <div className="prompt-plate-actions">
                {settings.guideMode === 'off' && !peekHint && (
                  <button
                    type="button"
                    className="plate-mini-btn"
                    onClick={() => setPeekHint(true)}
                  >
                    <Lightbulb size={14} />
                    <span>ヒント</span>
                  </button>
                )}
                <button
                  type="button"
                  className="plate-mini-icon"
                  onClick={() => speakJapanese(currentPrompt.display, true)}
                  aria-label="ことばを きく"
                  title="ことばを きく"
                >
                  <Volume2 size={16} />
                </button>
              </div>

              <div className="prompt-word-main" aria-live="polite">
                {stage.inputMode === 'direct' ? (
                  <span className="prompt-direct-word">
                    <span className="kana-typed">
                      {guide.typedKana.toUpperCase()}
                    </span>
                    <span className="kana-current">
                      {guide.currentKana.toUpperCase()}
                    </span>
                    <span className="kana-remaining">
                      {guide.remainingKana.toUpperCase()}
                    </span>
                  </span>
                ) : (
                  <>
                    <span className="kana-typed">{guide.typedKana}</span>
                    <span className="kana-current">{guide.currentKana}</span>
                    <span className="kana-remaining">{guide.remainingKana}</span>
                  </>
                )}
              </div>

              <div className="romaji-line" aria-label="ローマ字ガイド">
                <span className="romaji-typed">{guide.typedRomaji}</span>

                {effectiveGuideMode === 'full' && (
                  <>
                    {romajiNextChar && (
                      <span className="romaji-next-tile">{romajiNextChar}</span>
                    )}
                    <span className="romaji-remaining">{romajiRest}</span>
                  </>
                )}

                {effectiveGuideMode === 'hint' && (
                  <>
                    {romajiNextChar && (
                      <span className="romaji-next-tile">{romajiNextChar}</span>
                    )}
                    <span className="romaji-masked">
                      {'•'.repeat(romajiRest.length)}
                    </span>
                  </>
                )}

                {effectiveGuideMode === 'off' && (
                  <span className="romaji-masked">
                    {'•'.repeat(guide.remainingRomaji.length)}
                  </span>
                )}
              </div>

              {currentPrompt.hint ? (
                <div className="prompt-sub-hint">{currentPrompt.hint}</div>
              ) : !startedAt ? (
                <div className="prompt-sub-hint subtle">
                  ひかっている キーを おすと こうげき スタート！
                </div>
              ) : null}
            </div>
          </div>

          {/* 右：モンスター / ボス */}
          <div className="actor-column monster-col">
            <div className="actor-meta-bar align-end">
              <span className="actor-name-tag">
                {encounter.isBossPhase && <em className="boss-chip">BOSS</em>}
                {encounter.monster.name}
              </span>
              <div className="hp-meter">
                <div className="hp-meter-track">
                  <div
                    className={`hp-meter-fill ${monsterHpPercent <= 30 ? 'is-low' : ''}`}
                    style={{ width: `${monsterHpPercent}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="monster-stage-wrap">
              {battleToast?.damage && (
                <span
                  key={`dmg-${battleToast.id}`}
                  className={`damage-float ${battleToast.kind === 'special' ? 'is-crit' : ''}`}
                >
                  -{battleToast.damage}
                </span>
              )}
              <div
                className={`monster-visual-box ${encounter.isBossPhase ? 'is-boss' : ''} ${isAttacking ? 'is-hit' : ''}`}
              >
                <CharacterArt
                  artId={encounter.monster.artId}
                  size={encounter.isBossPhase ? 108 : 94}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 下ゾーン：スリム指ガイド＋清潔な3Dキーボード */}
      <section className="keyboard-zone">
        <HandGuide
          nextKey={showKeyboardHighlight ? guide.nextKey : null}
          visible={settings.showHandGuide && showKeyboardHighlight}
        />

        {settings.showKeyboard && (
          <div className="keyboard-tray">
            <VirtualKeyboard
              nextKey={guide.nextKey}
              pressedKey={pressedKey}
              missKey={missKey}
              showGuideHighlight={showKeyboardHighlight}
              showFingerColors={settings.showFingerColors}
              onKeyPress={handleCharInput}
            />
          </div>
        )}
      </section>
    </div>
  );
};
