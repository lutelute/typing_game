import type {
  LevelStage,
  PlayMode,
  SessionResult,
  StageRecord,
} from '../types/game';

export interface SessionInputMetrics {
  stage: LevelStage;
  playMode: PlayMode;
  totalQuestions: number;
  correctKeys: number;
  missKeys: number;
  maxCombo: number;
  elapsedSec: number;
  previousBestScore?: number;
  counterBreaks?: number;
  feverCount?: number;
  pointBonusRate?: number;
}

/**
 * 正確率（0〜100の整数）
 */
export function calculateAccuracy(correctKeys: number, missKeys: number): number {
  const total = correctKeys + missKeys;
  if (total <= 0) return 100;
  return Math.round((correctKeys / total) * 100);
}

/**
 * 1分あたりの打鍵数（KPM: Keys Per Minute）
 */
export function calculateKpm(correctKeys: number, elapsedSec: number): number {
  if (correctKeys <= 0 || elapsedSec <= 0) return 0;
  return Math.round((correctKeys / elapsedSec) * 60);
}

/**
 * 小学生が楽しく達成感を得られるように設計した☆評価（1〜3）
 * - クリアすれば最低でも☆1は必ずもらえる！
 * - 練習モードでも正確率が高いと☆3が取れる（時間切れプレッシャーなし）
 * - チャレンジモードは正確率＋スピードで☆3！
 */
export function calculateStars(
  accuracy: number,
  elapsedSec: number,
  targetSeconds: number,
  playMode: PlayMode
): 1 | 2 | 3 {
  if (playMode === 'practice') {
    if (accuracy >= 92) return 3;
    if (accuracy >= 78) return 2;
    return 1;
  }

  // チャレンジモード
  if (accuracy >= 90 && elapsedSec <= targetSeconds) return 3;
  if (accuracy >= 80 && elapsedSec <= targetSeconds * 1.45) return 2;
  return 1;
}

/**
 * スコアとおてつだいポイント報酬の計算
 */
export function buildSessionResult(metrics: SessionInputMetrics): SessionResult {
  const {
    stage,
    playMode,
    totalQuestions,
    correctKeys,
    missKeys,
    maxCombo,
    elapsedSec,
    previousBestScore = 0,
    counterBreaks = 0,
    feverCount = 0,
    pointBonusRate = 0,
  } = metrics;

  const safeElapsed = Math.max(1, Number(elapsedSec.toFixed(1)));
  const accuracy = calculateAccuracy(correctKeys, missKeys);
  const keysPerMinute = calculateKpm(correctKeys, safeElapsed);
  const stars = calculateStars(
    accuracy,
    safeElapsed,
    stage.targetSeconds,
    playMode
  );

  // スコア計算：正確打鍵 + コンボ + 正確率 + カウンター + フィーバー + スピード
  const baseScore = correctKeys * 25;
  const comboBonus = maxCombo * 15;
  const accuracyBonus = Math.round(accuracy * 4);
  const battleBonus = counterBreaks * 120 + feverCount * 180;
  const speedBonus =
    playMode === 'challenge'
      ? Math.max(0, Math.round((stage.targetSeconds - safeElapsed) * 12))
      : 0;
  const score = Math.max(
    100,
    baseScore + comboBonus + accuracyBonus + battleBonus + speedBonus
  );

  // おてつだいポイント計算（バトルのカウンター・フィーバー・おともスキルでもボーナス！）
  const starMultiplier = stars === 3 ? 1.5 : stars === 2 ? 1.2 : 1.0;
  const modeBonus = playMode === 'challenge' ? 2 : 0;
  const perfectBonus = missKeys === 0 && correctKeys > 0 ? 3 : 0;
  const actionBonus = Math.min(4, counterBreaks + feverCount);
  const rawPoints =
    Math.round(stage.basePoints * starMultiplier) +
    modeBonus +
    perfectBonus +
    actionBonus;
  const skillExtra =
    pointBonusRate > 0 ? Math.max(2, Math.round(rawPoints * pointBonusRate)) : 0;
  const earnedPoints = Math.max(1, rawPoints + skillExtra);

  return {
    stageId: stage.id,
    stageTitle: stage.title,
    levelNumber: stage.levelNumber,
    playMode,
    totalQuestions,
    correctKeys,
    missKeys,
    maxCombo,
    elapsedSec: safeElapsed,
    accuracy,
    keysPerMinute,
    score,
    stars,
    earnedPoints,
    counterBreaks,
    feverCount,
    isNewBest: score > previousBestScore,
    playedAt: new Date().toISOString(),
  };
}

/**
 * ステージの解放判定
 * Lv.1-1とLv.1-2は最初から遊べる。それ以降は前のステージをクリア（☆1以上）または unlockAllLevels がONで解放！
 */
export function isStageUnlocked(
  stageIndex: number,
  stages: LevelStage[],
  records: Record<string, StageRecord>,
  unlockAllLevels: boolean
): boolean {
  if (unlockAllLevels || stageIndex <= 1) return true;
  const prevStage = stages[stageIndex - 1];
  if (!prevStage) return true;
  const prevRecord = records[prevStage.id];
  return Boolean(prevRecord && prevRecord.bestStars >= 1);
}

/**
 * 獲得済みほしの合計数
 */
export function getTotalStars(records: Record<string, StageRecord>): number {
  return Object.values(records).reduce((sum, r) => sum + r.bestStars, 0);
}

/**
 * プレイヤーのタイピング称号（ランク）を計算
 */
export interface TypingRank {
  title: string;
  emoji: string;
  nextPointsNeeded: number | null;
}

const RANKS: Array<{ minPoints: number; title: string; emoji: string }> = [
  { minPoints: 0, title: 'たまご タイパー', emoji: '🥚' },
  { minPoints: 20, title: 'ひよこ タイパー', emoji: '🐥' },
  { minPoints: 60, title: 'うさぎ タイパー', emoji: '🐰' },
  { minPoints: 120, title: 'いるか タイパー', emoji: '🐬' },
  { minPoints: 220, title: 'チーター タイパー', emoji: '🐆' },
  { minPoints: 360, title: 'ドラゴン タイパー', emoji: '🐉' },
  { minPoints: 550, title: 'でんせつ マスター', emoji: '👑' },
];

export function getPlayerRank(totalPoints: number): TypingRank {
  let current = RANKS[0];
  let next: { minPoints: number } | null = null;

  for (let i = 0; i < RANKS.length; i++) {
    if (totalPoints >= RANKS[i].minPoints) {
      current = RANKS[i];
      next = RANKS[i + 1] ?? null;
    }
  }

  return {
    title: current.title,
    emoji: current.emoji,
    nextPointsNeeded: next ? Math.max(0, next.minPoints - totalPoints) : null,
  };
}
