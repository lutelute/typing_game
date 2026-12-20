import type { KeyEvent, LevelStage, Medals, PlayMode, StageRecord } from '../types/game';

/** 「せいかく」メダルの めやす（%） */
export const ACCURACY_GOAL = 90;

/** 考えこんだ時間は、この長さまでしか数えない（ミリ秒） */
const MAX_THINK_MS = 4000;

/** 正確率（0〜100の整数） */
export function calculateAccuracy(correctKeys: number, missKeys: number): number {
  const total = correctKeys + missKeys;
  if (total <= 0) return 100;
  return Math.round((correctKeys / total) * 100);
}

/** 1分あたりの打鍵数 */
export function calculateKpm(correctKeys: number, activeSec: number): number {
  if (correctKeys <= 0 || activeSec <= 0) return 0;
  return Math.round((correctKeys / activeSec) * 60);
}

/** 打鍵と打鍵のあいだの時間だけを足していく時計 */
export class ActiveClock {
  private last: number | null = null;
  private totalMs = 0;

  mark(now: number): void {
    if (this.last !== null) this.totalMs += Math.min(MAX_THINK_MS, Math.max(0, now - this.last));
    this.last = now;
  }

  /** 休けいのあと、空いた時間を数えないようにする */
  skip(): void {
    this.last = null;
  }

  get seconds(): number {
    return this.totalMs / 1000;
  }
}

export function judgeMedals(stage: LevelStage, accuracy: number, kpm: number): Medals {
  // はやさより 先に せいかくさ。合格に とどかない うちは、はやくても メダルに しない
  const clear = accuracy >= stage.passAccuracy;
  return { clear, accuracy: accuracy >= ACCURACY_GOAL, speed: clear && kpm >= stage.targetKpm };
}

export function countMedals(medals: Medals | undefined): number {
  if (!medals) return 0;
  return Number(medals.clear) + Number(medals.accuracy) + Number(medals.speed);
}

export function mergeMedals(a: Medals | undefined, b: Medals): Medals {
  return {
    clear: Boolean(a?.clear) || b.clear,
    accuracy: Boolean(a?.accuracy) || b.accuracy,
    speed: Boolean(a?.speed) || b.speed,
  };
}

export interface CoinInput {
  stage: LevelStage;
  playMode: PlayMode;
  medals: Medals;
  firstClear: boolean;
  shinyCount: number;
  /** 仲間の わざによる上乗せ（0.25 = +25%） */
  bonusRate: number;
}

export function calculateCoins(input: CoinInput): number {
  const { stage, playMode, medals, firstClear, shinyCount, bonusRate } = input;
  const medalCoins = (medals.accuracy ? 4 : 0) + (medals.speed ? 3 : 0);
  let coins = stage.baseCoins + medalCoins + (firstClear ? 10 : 0);
  if (playMode === 'challenge') coins *= 1.5;
  coins *= 1 + bonusRate;
  return Math.round(coins) + shinyCount * 10;
}

/** れんしゅうの コイン：打った数と正確さだけで決まる（1回 最大12） */
export function calculateTrainingCoins(events: KeyEvent[]): number {
  const ok = events.filter((e) => e.ok).length;
  if (ok < 10) return 0;
  const accuracy = ok / events.length;
  return Math.min(12, Math.round((ok / 10) * accuracy * 1.5));
}

export function totalMedals(records: Record<string, StageRecord>): number {
  return Object.values(records).reduce((sum, r) => sum + countMedals(r.medals), 0);
}

/** 前のステージを クリアしていれば遊べる */
export function isStageUnlocked(
  stageIndex: number,
  stages: LevelStage[],
  records: Record<string, StageRecord>,
  unlockAll: boolean
): boolean {
  if (unlockAll || stageIndex <= 0) return true;
  // ひとつ前か、それより先を クリアしていれば 遊べる（あとから ステージを ふやしても、すすんだ子を もどさない）
  return stages.slice(stageIndex - 1).some((s) => records[s.id]?.medals.clear);
}

export interface TypingRank {
  title: string;
  index: number;
  nextCoinsNeeded: number | null;
}

const RANKS: Array<{ min: number; title: string }> = [
  { min: 0, title: 'たまご タイパー' },
  { min: 20, title: 'ひよこ タイパー' },
  { min: 60, title: 'うさぎ タイパー' },
  { min: 120, title: 'いるか タイパー' },
  { min: 220, title: 'チーター タイパー' },
  { min: 360, title: 'ドラゴン タイパー' },
  { min: 550, title: 'でんせつ マスター' },
  { min: 900, title: 'ほしぞら マスター' },
  { min: 1400, title: 'にじいろ マスター' },
  { min: 2200, title: 'タイピング だいおう' },
];

/** これまでに ためた コインの合計で決まる（つかっても下がらない） */
export function getPlayerRank(earnedCoins: number): TypingRank {
  let index = 0;
  RANKS.forEach((r, i) => {
    if (earnedCoins >= r.min) index = i;
  });
  const next = RANKS[index + 1];
  return {
    title: RANKS[index].title,
    index,
    nextCoinsNeeded: next ? next.min - earnedCoins : null,
  };
}
