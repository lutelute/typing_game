import { describe, expect, it } from 'vitest';
import {
  buildSessionResult,
  calculateAccuracy,
  calculateStars,
  getPlayerRank,
  isStageUnlocked,
} from './scoring';
import { LEVEL_STAGES } from '../data/levels';

describe('scoring engine', () => {
  it('calculates accuracy cleanly', () => {
    expect(calculateAccuracy(10, 0)).toBe(100);
    expect(calculateAccuracy(9, 1)).toBe(90);
    expect(calculateAccuracy(0, 0)).toBe(100);
  });

  it('awards encouraging stars in practice and challenge modes', () => {
    expect(calculateStars(95, 120, 40, 'practice')).toBe(3);
    expect(calculateStars(82, 120, 40, 'practice')).toBe(2);
    expect(calculateStars(60, 120, 40, 'practice')).toBe(1);

    expect(calculateStars(95, 30, 40, 'challenge')).toBe(3);
    expect(calculateStars(85, 50, 40, 'challenge')).toBe(2);
    expect(calculateStars(70, 90, 40, 'challenge')).toBe(1);
  });

  it('builds session result with points bonus for perfect challenge', () => {
    const stage = LEVEL_STAGES[2];
    const result = buildSessionResult({
      stage,
      playMode: 'challenge',
      totalQuestions: 10,
      correctKeys: 45,
      missKeys: 0,
      maxCombo: 45,
      elapsedSec: 32,
      previousBestScore: 0,
    });

    expect(result.stars).toBe(3);
    expect(result.accuracy).toBe(100);
    expect(result.earnedPoints).toBeGreaterThan(stage.basePoints);
    expect(result.isNewBest).toBe(true);
  });

  it('unlocks first two stages by default and subsequent stages after clearing previous', () => {
    expect(isStageUnlocked(0, LEVEL_STAGES, {}, false)).toBe(true);
    expect(isStageUnlocked(1, LEVEL_STAGES, {}, false)).toBe(true);
    expect(isStageUnlocked(2, LEVEL_STAGES, {}, false)).toBe(false);

    const records = {
      [LEVEL_STAGES[1].id]: {
        stageId: LEVEL_STAGES[1].id,
        bestStars: 1,
        bestScore: 500,
        bestAccuracy: 90,
        bestTimeSec: 30,
        playCount: 1,
      },
    };
    expect(isStageUnlocked(2, LEVEL_STAGES, records, false)).toBe(true);
    expect(isStageUnlocked(5, LEVEL_STAGES, {}, true)).toBe(true);
  });

  it('returns rank progression based on total points', () => {
    expect(getPlayerRank(0).title).toBe('たまご タイパー');
    expect(getPlayerRank(25).title).toBe('ひよこ タイパー');
    expect(getPlayerRank(600).nextPointsNeeded).toBeNull();
  });
});
