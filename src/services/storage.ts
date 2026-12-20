import type { DailyLog, PlayerAccount } from '../types/account';
import type { Medals, StageRecord, TypingSettings } from '../types/game';
import { getAreaMeta } from '../data/adventure';
import { getStageById, getStagesOfArea } from '../data/levels';
import type { WeaponId } from '../data/weapons';

const STORAGE_KEY = 'wakuwaku_typing_app_v2';
const LEGACY_KEY = 'wakuwaku_typing_app_v1';

export const AVATAR_OPTIONS = [
  '🐶', '🐱', '🐰', '🐼', '🦊', '🦁',
  '🐧', '🐸', '🦖', '🦄', '🐬', '🚀',
];

export const ACCOUNT_COLORS = ['#ff8a3d', '#1aa7ec', '#23b26d', '#ee5396', '#8659e6', '#e0a100'];

export const MAX_RUNS = 240;

export interface AppState {
  version: 2;
  activeAccountId: string;
  accounts: PlayerAccount[];
}

export function randomId(prefix: string): string {
  const bytes = new Uint8Array(8);
  globalThis.crypto.getRandomValues(bytes);
  return `${prefix}_${[...bytes].map((b) => b.toString(16).padStart(2, '0')).join('')}`;
}

export function createDefaultSettings(): TypingSettings {
  return {
    romajiStyle: 'kunrei',
    guideMode: 'auto',
    showKeyboard: true,
    showFingerColors: true,
    showHandGuide: true,
    soundEnabled: true,
    keySoundType: 'typing',
    speechEnabled: false,
    unlockAllLevels: false,
    cardChoice: true,
  };
}

export function emptyDay(): DailyLog {
  return { keys: 0, miss: 0, sec: 0, stages: 0, best: 0, done: [] };
}

export function createNewAccount(params: {
  name: string;
  avatar?: string;
  color?: string;
}): PlayerAccount {
  return {
    id: randomId('player'),
    name: params.name.trim() || 'ゲスト',
    avatar: params.avatar || AVATAR_OPTIONS[0],
    color: params.color || ACCOUNT_COLORS[0],
    createdAt: new Date().toISOString(),
    coinsBySource: {},
    stageRecords: {},
    badges: [],
    companions: [],
    selectedCompanionId: undefined,
    selectedWeaponId: 'wand',
    ownedWeapons: [],
    bond: {},
    zukan: {},
    keyStats: {},
    daily: {},
    runs: [],
    bestSpeed: 0,
    bestStarfall: 0,
    seenTips: [],
    settings: createDefaultSettings(),
  };
}

export function earnedCoins(account: PlayerAccount): number {
  return Object.values(account.coinsBySource).reduce((s, n) => s + n, 0);
}

export function addCoins(account: PlayerAccount, coins: number): PlayerAccount {
  if (coins <= 0) return account;
  return {
    ...account,
    coinsBySource: {
      ...account.coinsBySource,
      [account.id]: (account.coinsBySource[account.id] ?? 0) + coins,
    },
  };
}

/** 足りない項目を おぎなう（古い保存を読むとき） */
export function normalizeAccount(input: Partial<PlayerAccount>): PlayerAccount {
  // undefined の項目で 既定値を 上書きしない
  const raw = Object.fromEntries(
    Object.entries(input).filter(([, v]) => v !== undefined)
  ) as Partial<PlayerAccount>;
  const base = createNewAccount({ name: raw.name ?? '', avatar: raw.avatar, color: raw.color });
  const companions = raw.companions ?? [];
  return {
    ...base,
    ...raw,
    name: base.name,
    avatar: base.avatar,
    color: base.color,
    id: raw.id ?? base.id,
    companions,
    selectedCompanionId:
      raw.selectedCompanionId && companions.includes(raw.selectedCompanionId)
        ? raw.selectedCompanionId
        : companions[0],
    settings: { ...base.settings, ...(raw.settings ?? {}) },
    runs: raw.runs ?? [],
  };
}

// ===== 旧版（v1）からの引き継ぎ =====

interface LegacyAccount {
  id?: string;
  name?: string;
  avatar?: string;
  color?: string;
  createdAt?: string;
  totalPoints?: number;
  dailyClears?: Record<string, number>;
  stageRecords?: Record<
    string,
    { bestStars?: number; bestAccuracy?: number; playCount?: number; clearedAt?: string }
  >;
  badges?: string[];
  companions?: string[];
  selectedCompanionId?: string;
  selectedWeaponId?: WeaponId;
  settings?: Partial<TypingSettings>;
}

const LEGACY_WEAPON_STARS: Array<[WeaponId, number]> = [
  ['wand', 0],
  ['blaster', 3],
  ['flame-sword', 9],
  ['rainbow-cannon', 15],
];

/**
 * 旧版は「1エリア＝1ステージ」。クリアずみのエリアは 中のステージを ぜんぶ クリアあつかいにして、
 * せいかく・はやさの メダルは エリアの さいごの ステージにだけ うつす（のこりは 取りなおせる）。
 */
export function migrateLegacyAccount(old: LegacyAccount): PlayerAccount {
  const records: Record<string, StageRecord> = {};
  const companions = new Set(old.companions ?? []);
  let legacyStars = 0;

  for (const [areaId, rec] of Object.entries(old.stageRecords ?? {})) {
    const stars = rec?.bestStars ?? 0;
    if (stars < 1) continue;
    const stages = getStagesOfArea(areaId);
    if (stages.length === 0) continue;
    legacyStars += stars;
    companions.add(getAreaMeta(areaId).companion.id);
    stages.forEach((stage, i) => {
      const last = i === stages.length - 1;
      const medals: Medals = { clear: true, accuracy: last && stars >= 2, speed: last && stars >= 3 };
      records[stage.id] = {
        stageId: stage.id,
        medals,
        bestAccuracy: last ? (rec.bestAccuracy ?? 0) : 0,
        bestKpm: 0,
        playCount: last ? (rec.playCount ?? 1) : 0,
        clearedAt: rec.clearedAt,
      };
    });
  }

  const daily: Record<string, DailyLog> = {};
  for (const [day, clears] of Object.entries(old.dailyClears ?? {})) {
    daily[day] = { ...emptyDay(), stages: clears };
  }

  const settings = { ...createDefaultSettings(), ...(old.settings ?? {}) };
  // 旧版の既定値「ぜんぶ表示」は、新しい既定値「そだつと へる」へ
  if (settings.guideMode === 'full') settings.guideMode = 'auto';

  const id = old.id ?? randomId('player');
  return normalizeAccount({
    id,
    name: old.name,
    avatar: old.avatar,
    color: old.color,
    createdAt: old.createdAt,
    coinsBySource: old.totalPoints ? { [id]: old.totalPoints } : {},
    stageRecords: records,
    badges: old.badges ?? [],
    companions: [...companions],
    selectedCompanionId: old.selectedCompanionId,
    selectedWeaponId: old.selectedWeaponId ?? 'wand',
    ownedWeapons: LEGACY_WEAPON_STARS.filter(([, need]) => legacyStars >= need).map(([id]) => id),
    daily,
    settings,
  });
}

function starterState(): AppState {
  const starter = createNewAccount({ name: 'プレイヤー1' });
  return {
    version: 2,
    activeAccountId: starter.id,
    accounts: [starter],
  };
}

export function parseAppState(rawV2: string | null, rawV1: string | null): AppState {
  if (rawV2) {
    try {
      const p = JSON.parse(rawV2) as Partial<AppState>;
      if (Array.isArray(p.accounts) && p.accounts.length > 0) {
        const accounts = p.accounts.map(normalizeAccount);
        return {
          version: 2,
          activeAccountId: accounts.some((a) => a.id === p.activeAccountId)
            ? (p.activeAccountId as string)
            : accounts[0].id,
          accounts,
        };
      }
    } catch {
      // こわれていたら 旧版の保存か 初期状態へ
    }
  }
  if (rawV1) {
    try {
      const p = JSON.parse(rawV1) as { activeAccountId?: string; accounts?: LegacyAccount[] };
      if (Array.isArray(p.accounts) && p.accounts.length > 0) {
        const accounts = p.accounts.map(migrateLegacyAccount);
        return {
          version: 2,
          activeAccountId: accounts.some((a) => a.id === p.activeAccountId)
            ? (p.activeAccountId as string)
            : accounts[0].id,
          accounts,
        };
      }
    } catch {
      // 旧版の保存が読めないときは はじめから
    }
  }
  return starterState();
}

/** 旧版の保存（v1）は 消さずに残しておく */
export function loadAppState(): AppState {
  try {
    return parseAppState(
      window.localStorage.getItem(STORAGE_KEY),
      window.localStorage.getItem(LEGACY_KEY)
    );
  } catch {
    return starterState();
  }
}

export function saveAppState(state: AppState): boolean {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

/** 旧リンク（?stage=lv1-home）にも対応 */
export function stageFromSearch(search: string): string | null {
  return getStageById(new URLSearchParams(search).get('stage'))?.id ?? null;
}
