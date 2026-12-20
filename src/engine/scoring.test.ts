import { describe, expect, it } from 'vitest';
import { LEVEL_STAGES } from '../data/levels';
import {
  ActiveClock,
  calculateAccuracy,
  calculateCoins,
  calculateKpm,
  calculateTrainingCoins,
  getPlayerRank,
  isStageUnlocked,
  judgeMedals,
  mergeMedals,
} from './scoring';

describe('せいせき', () => {
  const stage = LEVEL_STAGES[0];

  it('正確さと はやさ', () => {
    expect(calculateAccuracy(45, 5)).toBe(90);
    expect(calculateAccuracy(0, 0)).toBe(100);
    expect(calculateKpm(30, 60)).toBe(30);
    expect(calculateKpm(30, 0)).toBe(0);
  });

  it('メダルは クリア・90%以上・めやすの はやさ', () => {
    expect(judgeMedals(stage, 90, stage.targetKpm)).toEqual({ clear: true, accuracy: true, speed: true });
    expect(judgeMedals(stage, 89, stage.targetKpm - 1)).toEqual({ clear: true, accuracy: false, speed: false });
    expect(mergeMedals({ clear: true, accuracy: true, speed: false }, { clear: true, accuracy: false, speed: true }))
      .toEqual({ clear: true, accuracy: true, speed: true });
  });

  it('コイン：ゆうきは 1.5ばい、はじめての クリアは +10、きらきらは +10', () => {
    const base = {
      stage, playMode: 'practice' as const, medals: { clear: true, accuracy: false, speed: false },
      firstClear: false, shinyCount: 0, bonusRate: 0,
    };
    expect(calculateCoins(base)).toBe(stage.baseCoins);
    expect(calculateCoins({ ...base, firstClear: true })).toBe(stage.baseCoins + 10);
    expect(calculateCoins({ ...base, playMode: 'challenge' })).toBe(Math.round(stage.baseCoins * 1.5));
    expect(calculateCoins({ ...base, shinyCount: 2 })).toBe(stage.baseCoins + 20);
  });

  it('れんしゅうの コイン：でたらめに 打っても ふえない', () => {
    const ev = (ok: number, miss: number) => [
      ...Array.from({ length: ok }, () => ({ key: 'f', ok: true, ms: 1 })),
      ...Array.from({ length: miss }, () => ({ key: 'f', ok: false, ms: null })),
    ];
    expect(calculateTrainingCoins(ev(5, 0))).toBe(0);
    expect(calculateTrainingCoins(ev(60, 0))).toBe(9);
    expect(calculateTrainingCoins(ev(20, 200))).toBeLessThanOrEqual(1);
    expect(calculateTrainingCoins(ev(1000, 0))).toBe(12);
  });

  it('つぎの ステージは 前を クリアすると 開く', () => {
    const medals = { clear: true, accuracy: false, speed: false };
    const rec = { [stage.id]: { stageId: stage.id, medals, bestAccuracy: 0, bestKpm: 0, playCount: 1 } };
    expect(isStageUnlocked(0, LEVEL_STAGES, {}, false)).toBe(true);
    expect(isStageUnlocked(1, LEVEL_STAGES, {}, false)).toBe(false);
    expect(isStageUnlocked(1, LEVEL_STAGES, rec, false)).toBe(true);
    expect(isStageUnlocked(40, LEVEL_STAGES, {}, true)).toBe(true);
  });

  it('考えこんだ時間は 4秒まで', () => {
    const c = new ActiveClock();
    c.mark(0);
    c.mark(1000);
    c.mark(100_000);
    expect(c.seconds).toBe(5);
    c.skip();
    c.mark(200_000);
    expect(c.seconds).toBe(5);
  });

  it('称号', () => {
    expect(getPlayerRank(0).nextCoinsNeeded).toBe(20);
    expect(getPlayerRank(87).title).toBe('うさぎ タイパー');
    expect(getPlayerRank(99999).nextCoinsNeeded).toBeNull();
  });
});
