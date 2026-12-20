import { describe, expect, it } from 'vitest';
import type { SessionResult } from '../types/game';
import { getStagesOfArea, LEVEL_STAGES } from '../data/levels';
import { isStageUnlocked, totalMedals } from '../engine/scoring';
import { practiceStreak, recordStage, recordTraining, DAILY_BONUS_COINS } from './progress';
import {
  createNewAccount,
  earnedCoins,
  parseAppState,
  stageFromSearch,
} from './storage';

const today = '2026-12-20';

const result = (stageId: string, over: Partial<SessionResult> = {}): SessionResult => ({
  stageId,
  playMode: 'practice',
  correctKeys: 40,
  missKeys: 1,
  maxCombo: 30,
  activeSec: 60,
  accuracy: 98,
  kpm: 40,
  medals: { clear: true, accuracy: true, speed: false },
  coins: 20,
  counters: 0,
  specials: 1,
  downs: 0,
  defeated: [{ monsterId: 'm1-1', shiny: false }],
  keyEvents: Array.from({ length: 12 }, () => ({ key: 'f', ok: true, ms: 500 })),
  playedAt: `${today}T01:00:00.000Z`,
  ...over,
});

const legacy = JSON.stringify({
  version: 1,
  activeAccountId: 'player_b',
  accounts: [
    { id: 'player_a', name: 'あに', avatar: '🦖', color: '#0ea5e9', totalPoints: 0, stageRecords: {} },
    {
      id: 'player_b',
      name: 'はな',
      avatar: '🐰',
      color: '#ec4899',
      createdAt: '2026-12-19T00:00:00.000Z',
      totalPoints: 87,
      pendingSyncPoints: 30,
      dailyClears: { '2026-12-19': 4 },
      stageRecords: {
        'lv1-home': { stageId: 'lv1-home', bestStars: 3, bestScore: 900, bestAccuracy: 97, playCount: 5 },
        'lv1-rows': { stageId: 'lv1-rows', bestStars: 2, bestScore: 700, bestAccuracy: 85, playCount: 2 },
        'lv1-vowels': { stageId: 'lv1-vowels', bestStars: 0 },
      },
      badges: ['first-clear'],
      companions: ['comp-slime'],
      selectedCompanionId: 'comp-slime',
      selectedWeaponId: 'blaster',
      externalLink: { provider: 'otetsudai', externalUserId: 'hana', endpointUrl: 'https://example.com/' },
      settings: { romajiStyle: 'hepburn', guideMode: 'full', keySoundType: 'laser' },
    },
  ],
});

describe('旧版からの引き継ぎ', () => {
  const state = parseAppState(null, legacy);
  const hana = state.accounts[1];

  it('名前・コイン・仲間・設定を うしなわない', () => {
    expect(state.activeAccountId).toBe('player_b');
    expect(state.accounts).toHaveLength(2);
    expect(hana.name).toBe('はな');
    expect(earnedCoins(hana)).toBe(87);
    expect(hana.companions).toEqual(['comp-slime', 'comp-fox']);
    expect(hana.selectedWeaponId).toBe('blaster');
    expect(hana.ownedWeapons).toContain('blaster');
    expect(hana.settings.romajiStyle).toBe('hepburn');
    expect(hana.settings.keySoundType).toBe('laser');
    expect(hana.settings.guideMode).toBe('auto');
    expect(hana.settings.cardChoice).toBe(true);
    // 旧版の 連携先（外の URL）は 引き継がない
    expect(JSON.stringify(hana)).not.toContain('example.com');
    expect(hana.daily['2026-12-19'].stages).toBe(4);
  });

  it('クリアずみの エリアの つぎから 遊べる', () => {
    for (const s of [...getStagesOfArea('lv1-home'), ...getStagesOfArea('lv1-rows')]) {
      expect(hana.stageRecords[s.id].medals.clear).toBe(true);
    }
    const vowel1 = LEVEL_STAGES.findIndex((s) => s.id === 'lv1-vowels-1');
    expect(isStageUnlocked(vowel1, LEVEL_STAGES, hana.stageRecords, false)).toBe(true);
    expect(isStageUnlocked(vowel1 + 1, LEVEL_STAGES, hana.stageRecords, false)).toBe(false);
    expect(hana.stageRecords['lv1-home-6'].medals).toEqual({ clear: true, accuracy: true, speed: true });
    expect(hana.stageRecords['lv1-rows-11'].medals).toEqual({ clear: true, accuracy: true, speed: false });
  });

  it('保存して読みなおしても 同じ。v2 があれば v1 は見ない', () => {
    const again = parseAppState(JSON.stringify(state), legacy);
    expect(again).toEqual(state);
  });

  it('こわれた保存でも 始められる', () => {
    expect(parseAppState('{oops', null).accounts).toHaveLength(1);
    expect(parseAppState('{oops', legacy).accounts[1].name).toBe('はな');
  });
});

describe('記録', () => {
  it('ボスを たおすと なかまになる。2回目は ならない', () => {
    const acc = createNewAccount({ name: 'ゆうしゃ' });
    const a = recordStage({ account: acc, today, result: result('lv1-home-1') });
    expect(a.companion).toBeNull();
    const b = recordStage({ account: a.account, today, result: result('lv1-home-6') });
    expect(b.companion?.id).toBe('comp-slime');
    expect(b.account.selectedCompanionId).toBe('comp-slime');
    const c = recordStage({ account: b.account, today, result: result('lv1-home-6') });
    expect(c.companion).toBeNull();
    expect(c.account.bond['comp-slime']).toBe(1);
  });

  it('せいかくさが 合格に とどかないと、クリアにも なかまにも ならない', () => {
    const miss = result('lv1-home-6', { accuracy: 60, medals: { clear: false, accuracy: false, speed: false } });
    const a = recordStage({ account: createNewAccount({ name: 'a' }), today, result: miss });
    expect(a.companion).toBeNull();
    const next = LEVEL_STAGES.findIndex((s) => s.id === 'lv1-rows-1');
    expect(isStageUnlocked(next, LEVEL_STAGES, a.account.stageRecords, false)).toBe(false);
    const b = recordStage({ account: a.account, today, result: result('lv1-home-6') });
    expect(b.companion?.id).toBe('comp-slime');
    expect(isStageUnlocked(next, LEVEL_STAGES, b.account.stageRecords, false)).toBe(true);
  });

  it('メダルは べつべつの回で とっても たまる', () => {
    let acc = createNewAccount({ name: 'a' });
    acc = recordStage({ account: acc, today, result: result('lv1-home-1') }).account;
    acc = recordStage({
      account: acc,
      today,
      result: result('lv1-home-1', { medals: { clear: true, accuracy: false, speed: true } }),
    }).account;
    expect(totalMedals(acc.stageRecords)).toBe(3);
  });

  it('日課が 3つ そろうと ボーナス。1日1回だけ', () => {
    let acc = createNewAccount({ name: 'a' });
    const t = (kind: 'water' | 'weak') => ({
      kind, correctKeys: 24, missKeys: 0, activeSec: 30, accuracy: 100, kpm: 48, coins: 3,
      keyEvents: [], playedAt: `${today}T02:00:00.000Z`,
    });
    acc = recordTraining({ account: acc, today, result: t('water'), ref: '' }).account;
    acc = recordTraining({ account: acc, today, result: t('weak'), ref: '' }).account;
    const done = recordStage({ account: acc, today, result: result('lv1-home-1') });
    expect(done.dailyCompleted).toBe(true);
    expect(done.coins).toBe(20 + DAILY_BONUS_COINS);
    const again = recordStage({ account: done.account, today, result: result('lv1-home-1') });
    expect(again.dailyCompleted).toBe(false);
    expect(again.coins).toBe(20);
  });

  it('つづけた日数：きょう まだでも きのうまでを 数える', () => {
    const day = { keys: 10, miss: 0, sec: 10, stages: 0, best: 0, done: [] };
    const acc = { ...createNewAccount({ name: 'a' }), daily: { '2026-12-17': day, '2026-12-18': day, '2026-12-19': day } };
    expect(practiceStreak(acc, '2026-12-20')).toBe(3);
    expect(practiceStreak(acc, '2026-12-21')).toBe(0);
  });
});

describe('URL からの起動', () => {
  it('?stage= は 旧版の ID でも 開ける', () => {
    expect(stageFromSearch('?stage=lv1-home')).toBe('lv1-home-1');
    expect(stageFromSearch('?stage=lv4-small-kana-3')).toBe('lv4-small-kana-3');
    expect(stageFromSearch('')).toBeNull();
  });
});
