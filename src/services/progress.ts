import type { DailyTaskId, PlayerAccount } from '../types/account';
import type { SessionResult, TrainingResult } from '../types/game';
import {
  ALL_MONSTERS,
  getAreaMeta,
  getCompanionById,
  type CompanionDef,
} from '../data/adventure';
import { getStageById, LEVEL_STAGES } from '../data/levels';
import { isWeaponUnlocked, WEAPONS, type WeaponDef } from '../data/weapons';
import { applyKeyEvents, type GrowthChange } from '../engine/keyStats';
import { mergeMedals, totalMedals } from '../engine/scoring';
import { addCoins, earnedCoins, emptyDay, MAX_RUNS } from './storage';
import { shiftDateKey } from './dates';

export interface BadgeDefinition {
  id: string;
  title: string;
  description: string;
  earned: (a: PlayerAccount, ctx: BadgeContext) => boolean;
}

interface BadgeContext {
  result?: SessionResult;
  today: string;
}

const flowers = (a: PlayerAccount, level: number) =>
  Object.values(a.keyStats).filter((s) => s.g >= level).length;

export const BADGE_DEFINITIONS: BadgeDefinition[] = [
  { id: 'first-clear', title: 'はじめの いっぽ', description: 'はじめて ステージを クリア', earned: (a) => Object.values(a.stageRecords).some((r) => r.medals.clear) },
  { id: 'no-miss', title: 'パーフェクト', description: '1かいも ミスせずに クリア', earned: (_, c) => Boolean(c.result && c.result.missKeys === 0 && c.result.correctKeys > 0) },
  { id: 'combo-25', title: 'れんぞく めいじん', description: '25コンボ つなげた', earned: (_, c) => (c.result?.maxCombo ?? 0) >= 25 },
  { id: 'combo-100', title: 'れんぞく だいまおう', description: '100コンボ つなげた', earned: (_, c) => (c.result?.maxCombo ?? 0) >= 100 },
  { id: 'stars-10', title: 'メダル あつめ', description: 'メダルを 10こ あつめた', earned: (a) => totalMedals(a.stageRecords) >= 10 },
  { id: 'stars-60', title: 'メダル コレクター', description: 'メダルを 60こ あつめた', earned: (a) => totalMedals(a.stageRecords) >= 60 },
  { id: 'streak-3', title: '3日 つづいた', description: '3日 つづけて れんしゅう', earned: (a, c) => practiceStreak(a, c.today) >= 3 },
  { id: 'streak-7', title: '1しゅうかん', description: '7日 つづけて れんしゅう', earned: (a, c) => practiceStreak(a, c.today) >= 7 },
  { id: 'streak-30', title: '1かげつ', description: '30日 つづけて れんしゅう', earned: (a, c) => practiceStreak(a, c.today) >= 30 },
  { id: 'garden-8', title: 'はなさか こぞう', description: '8つの キーで はなが さいた', earned: (a) => flowers(a, 4) >= 8 },
  { id: 'garden-20', title: 'まんかいの はなばたけ', description: '20の キーで はなが さいた', earned: (a) => flowers(a, 4) >= 20 },
  { id: 'gold-1', title: 'きんの はな', description: 'はじめて きんの はなが さいた', earned: (a) => flowers(a, 5) >= 1 },
  { id: 'counter-5', title: 'カウンター つかい', description: '1バトルで カウンター 5かい', earned: (_, c) => (c.result?.counters ?? 0) >= 5 },
  { id: 'brave-boss', title: 'ゆうきの しょうこ', description: 'ゆうきモードで ボスを たおした', earned: (_, c) => Boolean(c.result?.playMode === 'challenge' && getStageById(c.result.stageId)?.isBoss) },
  { id: 'shiny-1', title: 'きらきら はっけん', description: 'いろちがいの モンスターに であった', earned: (a) => Object.values(a.zukan).some((z) => z.shiny > 0) },
  { id: 'zukan-all', title: 'ずかん かんせい', description: 'モンスターを ぜんぶ みつけた', earned: (a) => ALL_MONSTERS.every((m) => (a.zukan[m.id]?.n ?? 0) > 0) },
  { id: 'kpm-60', title: 'すいすい', description: '60びょう チャレンジで 60打', earned: (a) => a.bestSpeed >= 60 },
  { id: 'kpm-120', title: 'びゅんびゅん', description: '60びょう チャレンジで 120打', earned: (a) => a.bestSpeed >= 120 },
  { id: 'otetsudai-clear', title: 'おてつだい おうえんたい', description: 'おてつだい しんでんを クリア', earned: (a) => areaCleared(a, 'lv5-otetsudai') },
  { id: 'points-50', title: 'コイン ちょきん', description: 'コインを 50まい ためた', earned: (a) => earnedCoins(a) >= 50 },
  { id: 'all-star-master', title: 'せかいを すくった', description: 'まおうドラゴンを たおした', earned: (a) => areaCleared(a, 'lv6-master') },
];

function areaCleared(a: PlayerAccount, areaId: string): boolean {
  const boss = LEVEL_STAGES.find((s) => s.areaId === areaId && s.isBoss);
  return Boolean(boss && a.stageRecords[boss.id]?.medals.clear);
}

/** きょう（まだなら きのう）まで つづけて れんしゅうした日数 */
export function practiceStreak(account: PlayerAccount, today: string): number {
  const played = (day: string) => {
    const log = account.daily[day];
    return Boolean(log && (log.keys > 0 || log.stages > 0));
  };
  let day = played(today) ? today : shiftDateKey(today, -1);
  let n = 0;
  while (played(day)) {
    n += 1;
    day = shiftDateKey(day, -1);
  }
  return n;
}

export const DAILY_TASKS: DailyTaskId[] = ['water', 'weak', 'stage'];
export const DAILY_BONUS_COINS = 15;

export interface ProgressOutcome {
  account: PlayerAccount;
  grown: GrowthChange[];
  badges: BadgeDefinition[];
  companion: CompanionDef | null;
  weapon: WeaponDef | null;
  /** はじめて ずかんに のった モンスター */
  discovered: string[];
  /** この回で 日課が ぜんぶ そろった */
  dailyCompleted: boolean;
  coins: number;
  /** 前までの いちばんの はやさ */
  previousKpm: number;
  bondUp: number | null;
}

interface CommonInput {
  account: PlayerAccount;
  today: string;
}

function applyDaily(
  account: PlayerAccount,
  today: string,
  r: { correctKeys: number; missKeys: number; activeSec: number; kpm: number },
  task: DailyTaskId | null,
  stages: number
): { account: PlayerAccount; completed: boolean } {
  const prev = account.daily[today] ?? emptyDay();
  const done = task && !prev.done.includes(task) ? [...prev.done, task] : prev.done;
  const log = {
    keys: prev.keys + r.correctKeys,
    miss: prev.miss + r.missKeys,
    sec: Math.round(prev.sec + r.activeSec),
    stages: prev.stages + stages,
    best: r.correctKeys >= 15 ? Math.max(prev.best, r.kpm) : prev.best,
    done,
  };
  return {
    account: { ...account, daily: { ...account.daily, [today]: log } },
    completed: done.length === DAILY_TASKS.length && prev.done.length < DAILY_TASKS.length,
  };
}

function awardBadges(
  account: PlayerAccount,
  ctx: BadgeContext
): { account: PlayerAccount; badges: BadgeDefinition[] } {
  const badges = BADGE_DEFINITIONS.filter(
    (b) => !account.badges.includes(b.id) && b.earned(account, ctx)
  );
  if (badges.length === 0) return { account, badges };
  return {
    account: { ...account, badges: [...account.badges, ...badges.map((b) => b.id)] },
    badges,
  };
}

export function recordStage(
  input: CommonInput & { result: SessionResult }
): ProgressOutcome {
  const { today, result } = input;
  const stage = getStageById(result.stageId)!;
  let acc = input.account;
  const prevRecord = acc.stageRecords[stage.id];
  const medalsBefore = totalMedals(acc.stageRecords);

  const growth = applyKeyEvents(acc.keyStats, result.keyEvents, today);
  const stageRecords = {
    ...acc.stageRecords,
    [stage.id]: {
      stageId: stage.id,
      medals: mergeMedals(prevRecord?.medals, result.medals),
      bestAccuracy: Math.max(prevRecord?.bestAccuracy ?? 0, result.accuracy),
      bestKpm: Math.max(prevRecord?.bestKpm ?? 0, result.kpm),
      playCount: (prevRecord?.playCount ?? 0) + 1,
      clearedAt: prevRecord?.clearedAt ?? (result.medals.clear ? result.playedAt : undefined),
    },
  };

  const zukan = { ...acc.zukan };
  const discovered: string[] = [];
  for (const d of result.defeated) {
    const prev = zukan[d.monsterId] ?? { n: 0, shiny: 0 };
    if (prev.n === 0 && !discovered.includes(d.monsterId)) discovered.push(d.monsterId);
    zukan[d.monsterId] = { n: prev.n + 1, shiny: prev.shiny + (d.shiny ? 1 : 0) };
  }

  // エリアの ボスを たおすと なかまになる
  let companion: CompanionDef | null = null;
  const areaCompanion = getAreaMeta(stage.areaId).companion;
  let companions = acc.companions;
  if (stage.isBoss && result.medals.clear && !companions.includes(areaCompanion.id)) {
    companion = areaCompanion;
    companions = [...companions, areaCompanion.id];
  }

  const partner = getCompanionById(acc.selectedCompanionId);
  const bond = partner
    ? { ...acc.bond, [partner.id]: (acc.bond[partner.id] ?? 0) + 1 }
    : acc.bond;

  acc = {
    ...acc,
    keyStats: growth.stats,
    stageRecords,
    zukan,
    companions,
    selectedCompanionId: acc.selectedCompanionId ?? companions[0],
    bond,
    runs: [
      ...acc.runs,
      { at: result.playedAt, kind: 'stage' as const, ref: stage.id, kpm: result.kpm, acc: result.accuracy },
    ].slice(-MAX_RUNS),
  };

  const daily = applyDaily(acc, today, result, 'stage', 1);
  const coins = result.coins + (daily.completed ? DAILY_BONUS_COINS : 0);
  const awarded = awardBadges(addCoins(daily.account, coins), { result, today });

  const medalsAfter = totalMedals(stageRecords);
  const weapon =
    WEAPONS.find(
      (w) =>
        !isWeaponUnlocked(w, medalsBefore, acc.ownedWeapons) &&
        isWeaponUnlocked(w, medalsAfter, acc.ownedWeapons)
    ) ?? null;

  return {
    account: awarded.account,
    grown: growth.grown,
    badges: awarded.badges,
    companion,
    weapon,
    discovered,
    dailyCompleted: daily.completed,
    coins,
    previousKpm: prevRecord?.bestKpm ?? 0,
    bondUp: partner && [3, 8, 16, 30].includes(bond[partner.id]) ? bond[partner.id] : null,
  };
}

export function recordTraining(
  input: CommonInput & { result: TrainingResult; ref: string }
): ProgressOutcome {
  const { today, result, ref } = input;
  let acc = input.account;
  const growth = applyKeyEvents(acc.keyStats, result.keyEvents, today);
  const previousKpm = result.kind === 'starfall' ? acc.bestStarfall : acc.bestSpeed;

  acc = {
    ...acc,
    keyStats: growth.stats,
    bestSpeed: result.kind === 'speed' ? Math.max(acc.bestSpeed, result.kpm) : acc.bestSpeed,
    bestStarfall:
      result.kind === 'starfall' ? Math.max(acc.bestStarfall, result.score ?? 0) : acc.bestStarfall,
    runs: [
      ...acc.runs,
      { at: result.playedAt, kind: result.kind, ref, kpm: result.kpm, acc: result.accuracy },
    ].slice(-MAX_RUNS),
  };

  const task: DailyTaskId | null =
    result.kind === 'water' ? 'water' : result.kind === 'weak' ? 'weak' : null;
  const daily = applyDaily(acc, today, result, task, 0);
  const coins = result.coins + (daily.completed ? DAILY_BONUS_COINS : 0);
  const awarded = awardBadges(addCoins(daily.account, coins), { today });

  return {
    account: awarded.account,
    grown: growth.grown,
    badges: awarded.badges,
    companion: null,
    weapon: null,
    discovered: [],
    dailyCompleted: daily.completed,
    coins,
    previousKpm,
    bondUp: null,
  };
}
