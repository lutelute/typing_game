import { describe, expect, it } from 'vitest';
import { LEVEL_STAGES } from './levels';
import {
  ADVENTURE_AREAS,
  getAreaMeta,
  getEncounterForQuestion,
} from './adventure';
import { createNewAccount, recordSessionToAccount } from '../services/storage';

describe('adventure mode data & progression', () => {
  it('defines an adventure area, boss, and unique companion for every level stage', () => {
    const companionIds = new Set<string>();
    for (const stage of LEVEL_STAGES) {
      const area = ADVENTURE_AREAS[stage.id];
      expect(area).toBeDefined();
      expect(area.boss.isBoss).toBe(true);
      expect(area.minions.length).toBeGreaterThanOrEqual(2);
      expect(companionIds.has(area.companion.id)).toBe(false);
      companionIds.add(area.companion.id);
    }
  });

  it('transitions from minions to area boss on the final questions', () => {
    const first = getEncounterForQuestion('lv1-home', 0, 10);
    const mid = getEncounterForQuestion('lv1-home', 5, 10);
    const boss = getEncounterForQuestion('lv1-home', 8, 10);
    const last = getEncounterForQuestion('lv1-home', 9, 10);

    expect(first.isBossPhase).toBe(false);
    expect(mid.isBossPhase).toBe(false);
    expect(boss.isBossPhase).toBe(true);
    expect(last.isBossPhase).toBe(true);
    expect(last.monster.id).toBe(getAreaMeta('lv1-home').boss.id);
  });

  it('unlocks and equips area companion on first stage clear', () => {
    const acc = createNewAccount({ name: 'ゆうしゃ' });
    const { updatedAccount, newlyUnlockedCompanion } = recordSessionToAccount(
      acc,
      {
        stageId: 'lv1-home',
        stageTitle: 'ゆびの おうち',
        levelNumber: 1,
        playMode: 'practice',
        totalQuestions: 10,
        correctKeys: 15,
        missKeys: 0,
        maxCombo: 15,
        elapsedSec: 25,
        accuracy: 100,
        keysPerMinute: 36,
        score: 900,
        stars: 3,
        earnedPoints: 11,
        isNewBest: true,
        playedAt: '2026-12-20T02:20:00.000Z',
      }
    );

    expect(newlyUnlockedCompanion?.id).toBe('comp-slime');
    expect(updatedAccount.companions).toContain('comp-slime');
    expect(updatedAccount.selectedCompanionId).toBe('comp-slime');

    // 2回目クリアでは重複解放されない
    const second = recordSessionToAccount(updatedAccount, {
      stageId: 'lv1-home',
      stageTitle: 'ゆびの おうち',
      levelNumber: 1,
      playMode: 'practice',
      totalQuestions: 10,
      correctKeys: 15,
      missKeys: 0,
      maxCombo: 15,
      elapsedSec: 22,
      accuracy: 100,
      keysPerMinute: 40,
      score: 950,
      stars: 3,
      earnedPoints: 11,
      isNewBest: true,
      playedAt: '2026-12-20T02:25:00.000Z',
    });
    expect(second.newlyUnlockedCompanion).toBeNull();
  });
});
