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
  Shield,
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
import type { WeaponDef } from '../data/weapons';
import { getAreaMeta, getEncounterForQuestion } from '../data/adventure';
import { getFingerForKey, getKeyDefinition } from '../data/keyboard';
import { selectPromptsForStage } from '../data/levels';
import {
  createTypingState,
  getTypingGuide,
  processKeyInput,
  updateTypingStyle,
  type TypingState,
} from '../engine/romaji';
import { normalizeKeyboardInput } from '../engine/keyNormalizer';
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
  weapon: WeaponDef;
  onChangeKeySoundType: (type: KeySoundType) => void;
  onComplete: (result: SessionResult) => void;
  onExit: () => void;
}

interface BattleToast {
  id: number;
  kind: 'hit' | 'crit' | 'counter' | 'fever' | 'skill' | 'boss' | 'shield';
  damage?: number;
  label: string;
}

export const PlayScreen: React.FC<PlayScreenProps> = ({
  stage,
  playMode,
  settings,
  previousBestScore,
  playerName,
  playerColor,
  companion,
  weapon,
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

  // スキル由来パラメータ
  const feverThreshold = companion?.skillType === 'fever-fast' ? 8 : 12;
  const feverDurationSec = companion?.skillType === 'fever-extend' ? 12 : 8;
  const initialGuards =
    companion?.skillType === 'combo-guard'
      ? 2
      : companion?.skillType === 'legend-aura'
        ? 1
        : 0;
  const powerBoost =
    (companion?.skillType === 'power-up' || companion?.skillType === 'legend-aura'
      ? 1.25
      : 1.0) * weapon.powerMultiplier;
  const pointBonusRate =
    companion?.skillType === 'point-up'
      ? 0.25
      : companion?.skillType === 'legend-aura'
        ? 0.2
        : 0;

  // バトル＆スコア状態
  const [correctKeys, setCorrectKeys] = useState(0);
  const [missKeys, setMissKeys] = useState(0);
  const [wordMissCount, setWordMissCount] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [elapsedSec, setElapsedSec] = useState(0);

  // ゲーム性ギミック状態
  const [enemyCharge, setEnemyCharge] = useState(0); // 0..100（65以上でカウンターチャンス！）
  const [feverLeftSec, setFeverLeftSec] = useState(0);
  const [feverCount, setFeverCount] = useState(0);
  const [counterBreaks, setCounterBreaks] = useState(0);
  const [guardsLeft, setGuardsLeft] = useState(initialGuards);

  // フィードバック演出
  const [pressedKey, setPressedKey] = useState<string | null>(null);
  const [missKey, setMissKey] = useState<string | null>(null);
  const [shakeCard, setShakeCard] = useState(false);
  const [shotCounter, setShotCounter] = useState(0);
  const [miniHitPulse, setMiniHitPulse] = useState(false);
  const [shieldPulse, setShieldPulse] = useState(false);
  const [battleToast, setBattleToast] = useState<BattleToast | null>(null);
  const [defeatedVisual, setDefeatedVisual] = useState(false);
  const [imeNotice, setImeNotice] = useState(false);
  const [peekHint, setPeekHint] = useState(false);

  const isFinishingRef = useRef(false);
  const feedbackTimerRef = useRef<number | null>(null);
  const missTimerRef = useRef<number | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const miniHitTimerRef = useRef<number | null>(null);
  const shieldTimerRef = useRef<number | null>(null);
  const bossAnnouncedRef = useRef(false);

  const isFever = feverLeftSec > 0;
  const isCounterWindow = enemyCharge >= 62;
  const currentPrompt = prompts[questionIndex];
  const encounter = useMemo(
    () => getEncounterForQuestion(stage.id, questionIndex, prompts.length),
    [stage.id, questionIndex, prompts.length]
  );

  // 1キー打つたびにリアルタイムにHPが滑らかに減る！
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
    const typedChars =
      typingState.completedRomaji.length + typingState.pendingBuffer.length;
    const remainChars = getTypingGuide(typingState).remainingRomaji.length;
    const totalWordChars = Math.max(1, typedChars + remainChars);
    const wordProgress = typedChars / totalWordChars;

    const ratioLeft = Math.max(
      0.04,
      1 - (doneInPhase + wordProgress) / Math.max(1, phaseLength)
    );
    return Math.round(ratioLeft * 100);
  }, [defeatedVisual, prompts.length, questionIndex, typingState]);

  const showToast = useCallback((toast: BattleToast, duration = 850) => {
    setBattleToast(toast);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(
      () => setBattleToast(null),
      duration
    );
  }, []);

  // ボス登場アラート
  useEffect(() => {
    if (encounter.isBossPhase && !bossAnnouncedRef.current) {
      bossAnnouncedRef.current = true;
      setEnemyCharge(0);
      soundEngine.playBossAlert();
      showToast(
        {
          id: Date.now(),
          kind: 'boss',
          label: `BOSS ${encounter.monster.name} しゅつげん！`,
        },
        1400
      );
    }
  }, [encounter.isBossPhase, encounter.monster.name, showToast]);

  useEffect(() => {
    setTypingState((prev) => updateTypingStyle(prev, settings.romajiStyle));
  }, [settings.romajiStyle]);

  useEffect(() => {
    if (currentPrompt && settings.speechEnabled) {
      speakJapanese(currentPrompt.display, true);
    }
  }, [currentPrompt, settings.speechEnabled]);

  // 経過時間・フィーバー残り時間・敵の攻撃チャージループ（100ms刻み）
  useEffect(() => {
    if (startedAt === null) return;
    const interval = window.setInterval(() => {
      if (isFinishingRef.current) return;

      setElapsedSec((Date.now() - startedAt) / 1000);

      // フィーバー残り時間カウントダウン
      setFeverLeftSec((prev) => (prev > 0 ? Math.max(0, Number((prev - 0.1).toFixed(1))) : 0));

      // 敵の攻撃チャージ（のんびりモードは超ゆっくり、はやうちモードはスリルあり！）
      const chargeStep = playMode === 'challenge' ? 1.45 : 0.72;
      setEnemyCharge((prev) => {
        const next = prev + chargeStep;
        if (next >= 100) {
          // 敵の攻撃！勇者シールドが優しくガード（ゲームオーバーにはしない！）
          setShieldPulse(true);
          if (shieldTimerRef.current) window.clearTimeout(shieldTimerRef.current);
          shieldTimerRef.current = window.setTimeout(
            () => setShieldPulse(false),
            450
          );
          setCombo((c) => (playMode === 'challenge' ? Math.max(0, c - 3) : c));
          showToast(
            {
              id: Date.now(),
              kind: 'shield',
              label: '🛡️ シールドで ガードした！',
            },
            750
          );
          return 0;
        }
        return next;
      });
    }, 100);

    return () => window.clearInterval(interval);
  }, [playMode, showToast, startedAt]);

  useEffect(() => {
    return () => {
      if (feedbackTimerRef.current) window.clearTimeout(feedbackTimerRef.current);
      if (missTimerRef.current) window.clearTimeout(missTimerRef.current);
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      if (miniHitTimerRef.current) window.clearTimeout(miniHitTimerRef.current);
      if (shieldTimerRef.current) window.clearTimeout(shieldTimerRef.current);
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
    setWordMissCount(0);
    setCombo(0);
    setMaxCombo(0);
    setStartedAt(null);
    setElapsedSec(0);
    setEnemyCharge(0);
    setFeverLeftSec(0);
    setFeverCount(0);
    setCounterBreaks(0);
    setGuardsLeft(initialGuards);
    setBattleToast(null);
    setDefeatedVisual(false);
    setPeekHint(false);
  }, [initialGuards, settings.romajiStyle, stage]);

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
      feedbackTimerRef.current = window.setTimeout(() => setPressedKey(null), 105);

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

        // 1キーごとのリアルタイム着弾リアクション！
        setMiniHitPulse(true);
        if (miniHitTimerRef.current) window.clearTimeout(miniHitTimerRef.current);
        miniHitTimerRef.current = window.setTimeout(
          () => setMiniHitPulse(false),
          140
        );

        // 毎回同じ気持ちいい打鍵音 or 射撃音
        soundEngine.playKeyHit();

        // フィーバー突入チェック！
        let nextFeverCount = feverCount;
        const feverTriggeredNow =
          !isFever && nextCombo > 0 && nextCombo % feverThreshold === 0;
        if (feverTriggeredNow) {
          nextFeverCount += 1;
          setFeverCount(nextFeverCount);
          setFeverLeftSec(feverDurationSec);
          soundEngine.playFeverStart();
          showToast(
            {
              id: now + 1,
              kind: 'fever',
              label: `🔥 FEVER TIME！（${feverDurationSec}びょう ダメージUP！）`,
            },
            1100
          );
        }

        if (res.wordCompleted) {
          const isLastQuestion = questionIndex + 1 >= prompts.length;
          const isCounter = enemyCharge >= 62;
          const isCritical = wordMissCount === 0;
          const feverMul = isFever || feverTriggeredNow ? 1.8 : 1.0;
          const critMul = isCritical
            ? companion?.skillType === 'crit-boost'
              ? 1.65
              : 1.35
            : 1.0;
          const counterMul = isCounter
            ? companion?.skillType === 'counter-boost'
              ? 1.9
              : 1.5
            : 1.0;
          const damage = Math.round(
            24 * powerBoost * feverMul * critMul * counterMul
          );

          const nextCounterBreaks = isCounter ? counterBreaks + 1 : counterBreaks;
          if (isCounter) {
            setCounterBreaks(nextCounterBreaks);
          }
          // 撃破で敵の攻撃チャージを大幅押し戻し（カウンターなら完全リセット！）
          setEnemyCharge((prev) => (isCounter ? 0 : Math.max(0, prev - 35)));

          if (isLastQuestion) {
            isFinishingRef.current = true;
            setDefeatedVisual(true);
            soundEngine.playSpecialSkill();
            showToast(
              {
                id: now,
                kind: 'fever',
                damage: damage + 35,
                label: `👑 ${encounter.monster.name} を たおした！！`,
              },
              900
            );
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
              counterBreaks: nextCounterBreaks,
              feverCount: nextFeverCount,
              pointBonusRate,
            });
            window.setTimeout(() => {
              soundEngine.playStageClear();
              onComplete(result);
            }, 620);
          } else {
            if (isCounter) {
              soundEngine.playCounterBreak();
              showToast({
                id: now,
                kind: 'counter',
                damage,
                label: '⚡ カウンターブレイク！！',
              });
            } else if (isCritical) {
              soundEngine.playWordClear();
              showToast({
                id: now,
                kind: 'crit',
                damage,
                label: '💥 かいしんの いちげき！',
              });
            } else {
              soundEngine.playWordClear();
              showToast({
                id: now,
                kind: 'hit',
                damage,
                label: 'ナイスヒット！',
              });
            }

            const nextIdx = questionIndex + 1;
            const nextPrompt = prompts[nextIdx];
            setQuestionIndex(nextIdx);
            setWordMissCount(0);
            setPeekHint(false);
            setTypingState(
              createTypingState(
                nextPrompt.reading,
                stage.inputMode,
                settings.romajiStyle
              )
            );
          }
        }
      } else {
        // ミス：おとも「コンボまもり」スキルがあれば発動！
        if (guardsLeft > 0 && combo > 0) {
          setGuardsLeft((g) => g - 1);
          soundEngine.playCompanionSkill();
          showToast(
            {
              id: now,
              kind: 'skill',
              label: `🛡️ ${companion?.name ?? 'おとも'} の コンボまもり！`,
            },
            900
          );
        } else {
          soundEngine.playMiss();
          setMissKeys((m) => m + 1);
          setWordMissCount((w) => w + 1);
          setCombo(0);
        }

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
      companion,
      correctKeys,
      counterBreaks,
      currentPrompt,
      encounter.monster.name,
      enemyCharge,
      feverCount,
      feverDurationSec,
      feverThreshold,
      guardsLeft,
      isFever,
      maxCombo,
      missKeys,
      onComplete,
      playMode,
      pointBonusRate,
      powerBoost,
      previousBestScore,
      prompts,
      questionIndex,
      settings.romajiStyle,
      showToast,
      stage,
      startedAt,
      typingState,
      wordMissCount,
    ]
  );

  // プレイ開始時に前画面ボタンのフォーカスを解除（iPadでSpace/Enter誤爆を防止）
  useEffect(() => {
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onExit();
        return;
      }

      const normalized = normalizeKeyboardInput({
        key: e.key,
        code: e.code,
        metaKey: e.metaKey,
        ctrlKey: e.ctrlKey,
        altKey: e.altKey,
        isComposing: e.isComposing,
        repeat: e.repeat,
      });

      if (normalized.shouldPreventDefault) {
        e.preventDefault();
      }

      if (normalized.imeDetected) {
        setImeNotice(true);
      } else if (normalized.char) {
        setImeNotice(false);
      }

      if (normalized.char) {
        // Space不要なお題でうっかりSpaceを押してもスクロールや余計な誤爆をさせない
        // （お題にスペースが含まれる場合はそのまま判定へ通す）
        if (
          normalized.char === ' ' &&
          !typingState.reading.includes(' ')
        ) {
          return;
        }
        handleCharInput(normalized.char);
      }
    };

    window.addEventListener('keydown', onKeyDown, { capture: true });
    return () => window.removeEventListener('keydown', onKeyDown, { capture: true });
  }, [handleCharInput, onExit, typingState.reading]);

  const guide = useMemo(() => getTypingGuide(typingState), [typingState]);
  const progressPercent = Math.round((questionIndex / prompts.length) * 100);
  const feverGaugePercent = isFever
    ? Math.round((feverLeftSec / feverDurationSec) * 100)
    : Math.round(((combo % feverThreshold) / feverThreshold) * 100);

  const effectiveGuideMode = peekHint ? 'full' : settings.guideMode;
  const showKeyboardHighlight = effectiveGuideMode !== 'off';

  const romajiNextChar = guide.remainingRomaji[0] ?? '';
  const romajiRest = guide.remainingRomaji.slice(1);
  const activeKeyDef = getKeyDefinition(guide.nextKey);
  const activeFinger = getFingerForKey(guide.nextKey);
  const isFingerFirstStage = stage.inputMode === 'direct';
  const isBigAttack =
    battleToast?.kind === 'hit' ||
    battleToast?.kind === 'crit' ||
    battleToast?.kind === 'counter' ||
    battleToast?.kind === 'fever';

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
        className={[
          'stage-canvas',
          encounter.isBossPhase ? 'is-boss-stage' : '',
          isFever ? 'is-fever-stage' : '',
        ]
          .filter(Boolean)
          .join(' ')}
        style={{ background: area.skyGradient }}
      >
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
              tabIndex={-1}
              className="hud-btn"
              onClick={(e) => {
                e.currentTarget.blur();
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
            {isFever ? (
              <span className="hud-fever-pill">
                🔥 FEVER {feverLeftSec.toFixed(1)}s
              </span>
            ) : (
              combo >= 3 && (
                <span className="hud-combo">
                  <Flame size={14} /> {combo}
                </span>
              )
            )}

            <button
              type="button"
              tabIndex={-1}
              className="hud-btn sound-mode-btn"
              onClick={(e) => {
                e.currentTarget.blur();
                toggleSoundType();
              }}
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
              tabIndex={-1}
              className="hud-icon-btn"
              onClick={(e) => {
                e.currentTarget.blur();
                handleRestart();
              }}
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

        {/* ステージメイン3カラム */}
        <div className="stage-battle-grid">
          {/* 左：勇者＋装備武器＋おとも＋フィーバーゲージ */}
          <div className="actor-column hero-col">
            <div className="actor-visual-pair">
              <div
                className={[
                  'actor-avatar-box',
                  isBigAttack || miniHitPulse ? 'is-lunge' : '',
                  shakeCard ? 'is-wobble' : '',
                  shieldPulse ? 'is-shielded' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
              >
                <HeroArt color={playerColor} weaponId={weapon.id} size={94} />
              </div>
              {companion && (
                <div
                  className={`actor-companion-box ${isBigAttack ? 'is-cheer' : ''}`}
                  title={`${companion.name}：${companion.skillName}`}
                >
                  <CharacterArt artId={companion.artId} size={44} />
                </div>
              )}
            </div>

            <div className="actor-meta-bar">
              <span className="actor-name-tag">
                ゆうしゃ {playerName}
                {guardsLeft > 0 && (
                  <em className="guard-count-chip" title="コンボまもり残り">
                    <Shield size={10} />
                    {guardsLeft}
                  </em>
                )}
              </span>
              <div
                className="mini-gauge"
                title={
                  isFever
                    ? 'フィーバーちゅう！'
                    : `${feverThreshold}コンボで フィーバー！`
                }
              >
                <Zap size={12} className="mini-gauge-icon" />
                <div className="mini-gauge-track">
                  <div
                    className={`mini-gauge-fill ${isFever ? 'is-fever' : ''}`}
                    style={{ width: `${feverGaugePercent}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* 中央：指・場所ファースト（Lv.1〜2）または 文字プレート（Lv.3〜8） */}
          <div className="prompt-column">
            {shotCounter > 0 && (
              <span
                key={shotCounter}
                className={`laser-bolt ${isFever ? 'is-fever-bolt' : ''}`}
                style={{
                  background: isFever
                    ? 'linear-gradient(90deg, #ff6b2c, #fde047, #38bdf8, #c084fc)'
                    : `linear-gradient(90deg, transparent, ${weapon.boltColor}, #ffffff)`,
                  boxShadow: `0 0 14px ${weapon.boltGlow}`,
                }}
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

            <div
              className={`prompt-plate ${shakeCard ? 'is-shaking' : ''} ${isCounterWindow ? 'is-counter-ready' : ''}`}
            >
              <div className="prompt-plate-actions">
                {settings.guideMode === 'off' && !peekHint && (
                  <button
                    type="button"
                    tabIndex={-1}
                    className="plate-mini-btn"
                    onClick={(e) => {
                      e.currentTarget.blur();
                      setPeekHint(true);
                    }}
                  >
                    <Lightbulb size={14} />
                    <span>ヒント</span>
                  </button>
                )}
                {!isFingerFirstStage && (
                  <button
                    type="button"
                    tabIndex={-1}
                    className="plate-mini-icon"
                    onClick={(e) => {
                      e.currentTarget.blur();
                      speakJapanese(currentPrompt.display, true);
                    }}
                    aria-label="ことばを きく"
                    title="ことばを きく"
                  >
                    <Volume2 size={16} />
                  </button>
                )}
              </div>

              {isFingerFirstStage && activeFinger && activeKeyDef ? (
                /* Lv.1〜Lv.2：文字より先に「指と場所」をどーんと主役表示！ */
                <div className="finger-first-card">
                  <div className="finger-first-badges">
                    <span
                      className="finger-hero-pill"
                      style={{ backgroundColor: activeFinger.color }}
                    >
                      {activeFinger.label}
                    </span>
                    <span className={`move-hero-pill dir-${activeKeyDef.moveDir}`}>
                      {activeKeyDef.moveLabel}
                    </span>
                  </div>

                  <div className="finger-first-keys" aria-live="polite">
                    <span className="kana-typed">
                      {guide.typedKana.toUpperCase()}
                    </span>
                    <span className="romaji-next-tile large">
                      {guide.currentKana.toUpperCase()}
                    </span>
                    <span className="kana-remaining">
                      {guide.remainingKana.toUpperCase()}
                    </span>
                  </div>

                  <div className="prompt-sub-hint">
                    {activeKeyDef.moveDir !== 'stay'
                      ? `ホームの ${activeKeyDef.homeAnchor.toUpperCase()} から ${activeKeyDef.label} へ ゆびを うごかそう`
                      : currentPrompt.hint || 'おうちの ばしょを そのまま トンッ！'}
                  </div>
                </div>
              ) : (
                /* Lv.3〜Lv.8：文字＋ローマ字プレート */
                <>
                  <div className="prompt-word-main" aria-live="polite">
                    <span className="kana-typed">{guide.typedKana}</span>
                    <span className="kana-current">{guide.currentKana}</span>
                    <span className="kana-remaining">{guide.remainingKana}</span>
                  </div>

                  <div className="romaji-line" aria-label="ローマ字ガイド">
                    <span className="romaji-typed">{guide.typedRomaji}</span>

                    {effectiveGuideMode === 'full' && (
                      <>
                        {romajiNextChar && (
                          <span className="romaji-next-tile">
                            {romajiNextChar}
                          </span>
                        )}
                        <span className="romaji-remaining">{romajiRest}</span>
                      </>
                    )}

                    {effectiveGuideMode === 'hint' && (
                      <>
                        {romajiNextChar && (
                          <span className="romaji-next-tile">
                            {romajiNextChar}
                          </span>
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

                  {isCounterWindow ? (
                    <div className="prompt-sub-hint counter-alert">
                      ⚡ いま うちきると カウンターブレイク！！
                    </div>
                  ) : currentPrompt.hint ? (
                    <div className="prompt-sub-hint">{currentPrompt.hint}</div>
                  ) : !startedAt ? (
                    <div className="prompt-sub-hint subtle">
                      ひかっている キーを おすと こうげき スタート！
                    </div>
                  ) : null}
                </>
              )}
            </div>
          </div>

          {/* 右：モンスター / ボス + HPバー + 攻撃チャージバー */}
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
              <div
                className="enemy-charge-meter"
                title="まんたん前に うちきると カウンターブレイク！"
              >
                <div className="enemy-charge-track">
                  <div
                    className={`enemy-charge-fill ${isCounterWindow ? 'is-danger' : ''}`}
                    style={{ width: `${Math.min(100, enemyCharge)}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="monster-stage-wrap">
              {battleToast?.damage && (
                <span
                  key={`dmg-${battleToast.id}`}
                  className={`damage-float ${battleToast.kind === 'counter' || battleToast.kind === 'fever' ? 'is-crit' : ''}`}
                >
                  -{battleToast.damage}
                </span>
              )}
              <div
                className={[
                  'monster-visual-box',
                  encounter.isBossPhase ? 'is-boss' : '',
                  isBigAttack ? 'is-hit' : miniHitPulse ? 'is-mini-hit' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
              >
                <CharacterArt
                  artId={encounter.monster.artId}
                  size={encounter.isBossPhase ? 106 : 92}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 下ゾーン：本物の左右10本指SVGガイド＋出発点表示付きキーボード */}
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
