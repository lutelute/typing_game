import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Flame,
  Lightbulb,
  RotateCcw,
  Timer,
  Volume2,
  Keyboard,
} from 'lucide-react';
import type {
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
import { BattleArena, type BattleFeedback } from './BattleArena';
import { HandGuide } from './HandGuide';
import { VirtualKeyboard } from './VirtualKeyboard';

interface PlayScreenProps {
  stage: LevelStage;
  playMode: PlayMode;
  settings: TypingSettings;
  previousBestScore: number;
  playerName: string;
  playerAvatar: string;
  playerColor: string;
  companion: CompanionDef | null;
  onComplete: (result: SessionResult) => void;
  onExit: () => void;
}

const ATTACK_WORDS = ['アタック！', 'ナイスヒット！', 'すごい！', 'バッチリ！', 'きまった！'];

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
  playerAvatar,
  playerColor,
  companion,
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

  // メトリクス
  const [correctKeys, setCorrectKeys] = useState(0);
  const [missKeys, setMissKeys] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [elapsedSec, setElapsedSec] = useState(0);

  // ビジュアル・バトル演出
  const [pressedKey, setPressedKey] = useState<string | null>(null);
  const [missKey, setMissKey] = useState<string | null>(null);
  const [shakeCard, setShakeCard] = useState(false);
  const [sparkCounter, setSparkCounter] = useState(0);
  const [battleFeedback, setBattleFeedback] = useState<BattleFeedback | null>(
    null
  );
  const [defeatedVisual, setDefeatedVisual] = useState(false);
  const [imeNotice, setImeNotice] = useState(false);
  const [peekHint, setPeekHint] = useState(false);
  const [usingPhysicalKb, setUsingPhysicalKb] = useState(false);

  const isFinishingRef = useRef(false);
  const feedbackTimerRef = useRef<number | null>(null);
  const missTimerRef = useRef<number | null>(null);
  const calloutTimerRef = useRef<number | null>(null);
  const bossAnnouncedRef = useRef(false);

  const currentPrompt = prompts[questionIndex];
  const encounter = useMemo(
    () => getEncounterForQuestion(stage.id, questionIndex, prompts.length),
    [stage.id, questionIndex, prompts.length]
  );

  // 現在のモンスターのHP残量（%）を計算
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
    // 入力中の進捗も少しHPバーに反映して気持ちよく減らす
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

  // ボスフェーズ突入時のアラート
  useEffect(() => {
    if (encounter.isBossPhase && !bossAnnouncedRef.current) {
      bossAnnouncedRef.current = true;
      soundEngine.playBossAlert();
      setBattleFeedback({
        id: Date.now(),
        kind: 'boss-alert',
        label: `⚠️ ボス ${encounter.monster.name} が あらわれた！`,
      });
      if (calloutTimerRef.current) window.clearTimeout(calloutTimerRef.current);
      calloutTimerRef.current = window.setTimeout(
        () => setBattleFeedback(null),
        1400
      );
    }
  }, [encounter.isBossPhase, encounter.monster.name]);

  // ローマ字設定の変更をプレイ中にも即時反映
  useEffect(() => {
    setTypingState((prev) => updateTypingStyle(prev, settings.romajiStyle));
  }, [settings.romajiStyle]);

  // 読み上げ
  useEffect(() => {
    if (currentPrompt && settings.speechEnabled) {
      speakJapanese(currentPrompt.display, true);
    }
  }, [currentPrompt, settings.speechEnabled]);

  // 経過時間タイマー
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
      if (calloutTimerRef.current) window.clearTimeout(calloutTimerRef.current);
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
    setBattleFeedback(null);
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
      feedbackTimerRef.current = window.setTimeout(() => setPressedKey(null), 130);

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
        setSparkCounter((c) => c + 1);

        const isSpecialTrigger = nextCombo > 0 && nextCombo % 10 === 0;

        if (res.wordCompleted) {
          const isLastQuestion = questionIndex + 1 >= prompts.length;
          const damage = isSpecialTrigger
            ? 55 + Math.min(40, nextCombo)
            : 22 + Math.min(20, nextCombo);

          if (isLastQuestion) {
            isFinishingRef.current = true;
            setDefeatedVisual(true);
            soundEngine.playSpecialSkill();
            setBattleFeedback({
              id: now,
              kind: 'special',
              damage: damage + 30,
              label: `👑 ${encounter.monster.name} を たおした！！`,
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
            }, 680);
          } else {
            if (isSpecialTrigger) {
              soundEngine.playSpecialSkill();
              setBattleFeedback({
                id: now,
                kind: 'special',
                damage,
                label: '🔥 ひっさつ！タイピングスパーク！',
              });
            } else {
              soundEngine.playAttack();
              soundEngine.playWordClear();
              setBattleFeedback({
                id: now,
                kind: 'hit',
                damage,
                label: ATTACK_WORDS[questionIndex % ATTACK_WORDS.length],
              });
            }
            if (calloutTimerRef.current) {
              window.clearTimeout(calloutTimerRef.current);
            }
            calloutTimerRef.current = window.setTimeout(
              () => setBattleFeedback(null),
              850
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
          setBattleFeedback({
            id: now,
            kind: 'special',
            damage: 35,
            label: `⚡ ${nextCombo}コンボ ひっさつヒット！`,
          });
          if (calloutTimerRef.current) {
            window.clearTimeout(calloutTimerRef.current);
          }
          calloutTimerRef.current = window.setTimeout(
            () => setBattleFeedback(null),
            850
          );
        } else {
          soundEngine.playKeyHit(nextCombo);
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
        }, 260);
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

  // 外付けキーボード入力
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
        setUsingPhysicalKb(true);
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

  return (
    <div className="play-screen">
      {/* 上部ステータスバー */}
      <div className="play-topbar">
        <div className="play-topbar-left">
          <button
            type="button"
            className="pill-action-btn"
            onClick={() => {
              soundEngine.playTap();
              onExit();
            }}
          >
            <ArrowLeft size={18} />
            <span>マップへ</span>
          </button>

          <div
            className="stage-mini-badge"
            style={{ backgroundColor: stage.accentColor, color: stage.themeColor }}
          >
            <span>{area.terrainEmoji}</span>
            <span>
              Lv.{stage.levelNumber} {area.areaName}
            </span>
          </div>
        </div>

        <div className="play-progress-wrap">
          <div className="play-progress-track">
            <div
              className="play-progress-fill"
              style={{
                width: `${progressPercent}%`,
                backgroundColor: stage.themeColor,
              }}
            />
          </div>
          <span className="play-progress-label">
            {questionIndex + 1} / {prompts.length}
          </span>
        </div>

        <div className="play-topbar-right">
          {combo >= 3 && (
            <div className="combo-pill">
              <Flame size={16} />
              <span>{combo} コンボ</span>
            </div>
          )}

          <div className="timer-pill">
            <Timer size={16} />
            <span>
              {playMode === 'challenge'
                ? `${Math.floor(elapsedSec)}びょう / ${stage.targetSeconds}びょう`
                : startedAt
                  ? `${Math.floor(elapsedSec)}びょう`
                  : 'のんびり'}
            </span>
          </div>

          <button
            type="button"
            className="icon-circle-btn small"
            onClick={handleRestart}
            title="さいしょから やりなおす"
            aria-label="さいしょから やりなおす"
          >
            <RotateCcw size={18} />
          </button>
        </div>
      </div>

      {/* IME注意バナー */}
      {imeNotice && (
        <div className="ime-banner" role="status">
          <Keyboard size={18} />
          <span>
            キーボードの <strong>「英数 / ABC」</strong> をおすと、もっと スムーズに うてるよ！
          </span>
        </div>
      )}

      {/* バトルアリーナ */}
      <BattleArena
        area={area}
        playerName={playerName}
        playerAvatar={playerAvatar}
        playerColor={playerColor}
        companion={companion}
        monster={encounter.monster}
        isBossPhase={encounter.isBossPhase}
        waveNumber={encounter.waveNumber}
        totalWaves={encounter.totalWaves}
        monsterHpPercent={monsterHpPercent}
        specialGaugePercent={specialGaugePercent}
        sparkCounter={sparkCounter}
        feedback={battleFeedback}
        isMissFlash={shakeCard}
      />

      {/* 問題カード */}
      <main className="play-stage-area">
        <div
          className={`prompt-card compact-battle ${shakeCard ? 'is-shaking' : ''}`}
          style={{ borderColor: `${stage.themeColor}66` }}
        >
          <div className="prompt-card-tools">
            {settings.guideMode === 'off' && !peekHint && (
              <button
                type="button"
                className="hint-toggle-btn"
                onClick={() => setPeekHint(true)}
              >
                <Lightbulb size={16} />
                <span>ヒント</span>
              </button>
            )}
            <button
              type="button"
              className="speak-btn"
              onClick={() => speakJapanese(currentPrompt.display, true)}
              title="ことばを きく"
              aria-label="ことばを きく"
            >
              <Volume2 size={18} />
            </button>
          </div>

          <div className="prompt-headline-row">
            <span className="prompt-emoji-inline" aria-hidden="true">
              {currentPrompt.emoji}
            </span>

            <div className="prompt-word" aria-live="polite">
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
          </div>

          {/* ローマ字ガイド */}
          <div className="romaji-display" aria-label="ローマ字ガイド">
            <span className="romaji-typed">{guide.typedRomaji}</span>

            {effectiveGuideMode === 'full' && (
              <>
                {romajiNextChar && (
                  <span
                    className="romaji-next"
                    style={{
                      backgroundColor: stage.accentColor,
                      color: stage.themeColor,
                      borderColor: stage.themeColor,
                    }}
                  >
                    {romajiNextChar}
                  </span>
                )}
                <span className="romaji-remaining">{romajiRest}</span>
              </>
            )}

            {effectiveGuideMode === 'hint' && (
              <>
                {romajiNextChar && (
                  <span
                    className="romaji-next"
                    style={{
                      backgroundColor: stage.accentColor,
                      color: stage.themeColor,
                      borderColor: stage.themeColor,
                    }}
                  >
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

          {currentPrompt.hint ? (
            <p className="prompt-hint-note">💡 {currentPrompt.hint}</p>
          ) : !startedAt ? (
            <p className="start-cue">
              {usingPhysicalKb
                ? `「${encounter.monster.quote}」 キーをおして こうげきスタート！`
                : 'したの キーボードを タッチ または 外付けキーボードで こうげき！'}
            </p>
          ) : null}
        </div>
      </main>

      {/* 手・指ガイド */}
      <HandGuide
        nextKey={showKeyboardHighlight ? guide.nextKey : null}
        visible={settings.showHandGuide && showKeyboardHighlight}
      />

      {/* iPadタッチ＆物理キー連動キーボード */}
      {settings.showKeyboard && (
        <section className="keyboard-dock">
          <VirtualKeyboard
            nextKey={guide.nextKey}
            pressedKey={pressedKey}
            missKey={missKey}
            showGuideHighlight={showKeyboardHighlight}
            showFingerColors={settings.showFingerColors}
            onKeyPress={handleCharInput}
          />
        </section>
      )}
    </div>
  );
};
