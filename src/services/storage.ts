import type {
  ExternalLinkConfig,
  IncomingLinkPayload,
  PlayerAccount,
  PointLedgerEntry,
} from '../types/account';
import type { SessionResult, TypingSettings } from '../types/game';
import { getAreaMeta, type CompanionDef } from '../data/adventure';

const STORAGE_KEY = 'wakuwaku_typing_app_v1';

export const AVATAR_OPTIONS = [
  '🐶', '🐱', '🐰', '🐼', '🦊', '🦁',
  '🐧', '🐸', '🦖', '🦄', '🐬', '🚀',
];

export const ACCOUNT_COLORS = [
  '#ff8a3d',
  '#0ea5e9',
  '#10b981',
  '#ec4899',
  '#8b5cf6',
  '#f59e0b',
];

export interface BadgeDefinition {
  id: string;
  title: string;
  description: string;
  emoji: string;
}

export const BADGE_DEFINITIONS: BadgeDefinition[] = [
  {
    id: 'first-clear',
    title: 'はじめてクリア',
    description: 'はじめて ステージを クリアしたよ！',
    emoji: '🎉',
  },
  {
    id: 'no-miss',
    title: 'パーフェクト',
    description: '1かいも ミスせずに クリアしたよ！',
    emoji: '💎',
  },
  {
    id: 'combo-25',
    title: 'れんぞく名人',
    description: '25コンボいじょう つなげたよ！',
    emoji: '🔥',
  },
  {
    id: 'stars-10',
    title: 'ほしあつめ',
    description: 'ほしを 10こ いじょう あつめたよ！',
    emoji: '🌟',
  },
  {
    id: 'otetsudai-clear',
    title: 'おてつだい応援隊',
    description: 'おてつだいミッションを クリアしたよ！',
    emoji: '🧹',
  },
  {
    id: 'points-50',
    title: 'ポイント長者',
    description: 'ごうけい 50ポイント ためたよ！',
    emoji: '🪙',
  },
  {
    id: 'all-star-master',
    title: 'マスター挑戦者',
    description: 'レベル7 マスターチャレンジを クリア！',
    emoji: '👑',
  },
];

export function createDefaultSettings(): TypingSettings {
  return {
    romajiStyle: 'kunrei',
    guideMode: 'full',
    showKeyboard: true,
    showFingerColors: true,
    showHandGuide: true,
    soundEnabled: true,
    keySoundType: 'typing',
    speechEnabled: false,
    unlockAllLevels: false,
  };
}

export function getTodayKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function createNewAccount(params: {
  name: string;
  avatar?: string;
  color?: string;
  externalLink?: Partial<ExternalLinkConfig>;
}): PlayerAccount {
  const id = `player_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
  return {
    id,
    name: params.name.trim() || 'ゲスト',
    avatar: params.avatar || AVATAR_OPTIONS[0],
    color: params.color || ACCOUNT_COLORS[0],
    createdAt: new Date().toISOString(),
    totalPoints: 0,
    pendingSyncPoints: 0,
    dailyClears: {},
    stageRecords: {},
    badges: [],
    companions: [],
    selectedCompanionId: undefined,
    selectedWeaponId: 'wand',
    pointHistory: [],
    externalLink: {
      provider: params.externalLink?.provider ?? 'local',
      externalUserId: params.externalLink?.externalUserId ?? '',
      externalUserName: params.externalLink?.externalUserName,
      endpointUrl: params.externalLink?.endpointUrl,
      lastSyncedAt: params.externalLink?.lastSyncedAt,
    },
    settings: createDefaultSettings(),
  };
}

export interface PersistedAppState {
  version: 1;
  activeAccountId: string;
  accounts: PlayerAccount[];
}

export function loadAppState(): PersistedAppState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedAppState>;
      if (Array.isArray(parsed.accounts) && parsed.accounts.length > 0) {
        const sanitized = parsed.accounts.map((acc) => {
          const stageRecords = acc.stageRecords ?? {};
          const existingCompanions = new Set<string>(acc.companions ?? []);
          for (const [stageId, rec] of Object.entries(stageRecords)) {
            if (rec && rec.bestStars >= 1) {
              existingCompanions.add(getAreaMeta(stageId).companion.id);
            }
          }
          const companions = Array.from(existingCompanions);
          return {
            ...acc,
            settings: {
              ...createDefaultSettings(),
              ...(acc.settings ?? {}),
            },
            externalLink: {
              provider: acc.externalLink?.provider ?? 'local',
              externalUserId: acc.externalLink?.externalUserId ?? '',
              externalUserName: acc.externalLink?.externalUserName,
              endpointUrl: acc.externalLink?.endpointUrl,
              lastSyncedAt: acc.externalLink?.lastSyncedAt,
            },
            stageRecords,
            dailyClears: acc.dailyClears ?? {},
            badges: acc.badges ?? [],
            companions,
            selectedCompanionId:
              acc.selectedCompanionId && companions.includes(acc.selectedCompanionId)
                ? acc.selectedCompanionId
                : companions[0],
            selectedWeaponId: acc.selectedWeaponId ?? 'wand',
            pointHistory: acc.pointHistory ?? [],
            totalPoints: acc.totalPoints ?? 0,
            pendingSyncPoints: acc.pendingSyncPoints ?? 0,
          };
        });
        const activeExists = sanitized.some((a) => a.id === parsed.activeAccountId);
        return {
          version: 1,
          activeAccountId: activeExists
            ? (parsed.activeAccountId as string)
            : sanitized[0].id,
          accounts: sanitized,
        };
      }
    }
  } catch {
    // localStorage破損・非対応時は初期状態へフォールバック
  }

  const starter = createNewAccount({
    name: 'プレイヤー1',
    avatar: '🐶',
    color: ACCOUNT_COLORS[0],
  });
  return {
    version: 1,
    activeAccountId: starter.id,
    accounts: [starter],
  };
}

export function saveAppState(state: PersistedAppState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Quota超過などは静かに無視
  }
}

/**
 * URL等で外部アプリ（お手伝いポイント/tsuriすごろく）から引き継ぎがあった場合、
 * 該当アカウントを見つけてアクティブ化、または新規作成して紐付ける
 */
export function applyIncomingExternalLink(
  state: PersistedAppState,
  incoming: IncomingLinkPayload
): { state: PersistedAppState; matchedAccount: PlayerAccount; created: boolean } {
  const existing = state.accounts.find(
    (a) =>
      a.externalLink.provider === incoming.provider &&
      a.externalLink.externalUserId === incoming.externalUserId
  );

  if (existing) {
    const updated: PlayerAccount = {
      ...existing,
      name: incoming.name || existing.name,
      avatar: incoming.avatar || existing.avatar,
      externalLink: {
        ...existing.externalLink,
        externalUserName: incoming.name || existing.externalLink.externalUserName,
        endpointUrl: incoming.returnUrl || existing.externalLink.endpointUrl,
      },
    };
    const nextAccounts = state.accounts.map((a) => (a.id === updated.id ? updated : a));
    return {
      state: { ...state, activeAccountId: updated.id, accounts: nextAccounts },
      matchedAccount: updated,
      created: false,
    };
  }

  const createdAccount = createNewAccount({
    name: incoming.name || `プレイヤー${state.accounts.length + 1}`,
    avatar:
      incoming.avatar ||
      AVATAR_OPTIONS[state.accounts.length % AVATAR_OPTIONS.length],
    color: ACCOUNT_COLORS[state.accounts.length % ACCOUNT_COLORS.length],
    externalLink: {
      provider: incoming.provider,
      externalUserId: incoming.externalUserId,
      externalUserName: incoming.name,
      endpointUrl: incoming.returnUrl,
    },
  });

  return {
    state: {
      ...state,
      activeAccountId: createdAccount.id,
      accounts: [...state.accounts, createdAccount],
    },
    matchedAccount: createdAccount,
    created: true,
  };
}

/**
 * ステージクリア結果をアカウントに反映し、新しく獲得したバッジ一覧を返す
 */
export function recordSessionToAccount(
  account: PlayerAccount,
  result: SessionResult
): {
  updatedAccount: PlayerAccount;
  newlyUnlockedBadges: BadgeDefinition[];
  newlyUnlockedCompanion: CompanionDef | null;
} {
  const prevRecord = account.stageRecords[result.stageId];
  const nextRecord = {
    stageId: result.stageId,
    bestStars: Math.max(prevRecord?.bestStars ?? 0, result.stars),
    bestScore: Math.max(prevRecord?.bestScore ?? 0, result.score),
    bestAccuracy: Math.max(prevRecord?.bestAccuracy ?? 0, result.accuracy),
    bestTimeSec:
      prevRecord?.bestTimeSec != null
        ? Math.min(prevRecord.bestTimeSec, result.elapsedSec)
        : result.elapsedSec,
    playCount: (prevRecord?.playCount ?? 0) + 1,
    clearedAt: result.playedAt,
  };

  const nextStageRecords = {
    ...account.stageRecords,
    [result.stageId]: nextRecord,
  };

  const today = getTodayKey();
  const nextDailyClears = {
    ...account.dailyClears,
    [today]: (account.dailyClears[today] ?? 0) + 1,
  };

  const ledgerEntry: PointLedgerEntry = {
    id: `pt_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
    createdAt: result.playedAt,
    points: result.earnedPoints,
    reason: `Lv.${result.levelNumber} ${result.stageTitle}（☆${result.stars}）`,
    stageId: result.stageId,
    synced: false,
  };

  const nextTotalPoints = account.totalPoints + result.earnedPoints;
  const nextPendingPoints = account.pendingSyncPoints + result.earnedPoints;
  const totalStars = Object.values(nextStageRecords).reduce(
    (sum, r) => sum + r.bestStars,
    0
  );

  // バッジ獲得チェック
  const owned = new Set(account.badges);
  const earnedNow: BadgeDefinition[] = [];

  const maybeAward = (badgeId: string, condition: boolean) => {
    if (!condition || owned.has(badgeId)) return;
    const def = BADGE_DEFINITIONS.find((b) => b.id === badgeId);
    if (def) {
      owned.add(badgeId);
      earnedNow.push(def);
    }
  };

  maybeAward('first-clear', true);
  maybeAward('no-miss', result.missKeys === 0 && result.correctKeys > 0);
  maybeAward('combo-25', result.maxCombo >= 25);
  maybeAward('stars-10', totalStars >= 10);
  maybeAward('otetsudai-clear', result.stageId === 'lv5-otetsudai');
  maybeAward('points-50', nextTotalPoints >= 50);
  maybeAward('all-star-master', result.stageId === 'lv6-master');

  // エリアクリアでなかまキャラをゲット！
  const areaCompanion = getAreaMeta(result.stageId).companion;
  const companionSet = new Set(account.companions ?? []);
  let newlyUnlockedCompanion: CompanionDef | null = null;
  if (!companionSet.has(areaCompanion.id)) {
    companionSet.add(areaCompanion.id);
    newlyUnlockedCompanion = areaCompanion;
  }
  const nextCompanions = Array.from(companionSet);

  const updatedAccount: PlayerAccount = {
    ...account,
    totalPoints: nextTotalPoints,
    pendingSyncPoints: nextPendingPoints,
    dailyClears: nextDailyClears,
    stageRecords: nextStageRecords,
    badges: Array.from(owned),
    companions: nextCompanions,
    selectedCompanionId: account.selectedCompanionId ?? areaCompanion.id,
    pointHistory: [ledgerEntry, ...account.pointHistory].slice(0, 100),
  };

  return {
    updatedAccount,
    newlyUnlockedBadges: earnedNow,
    newlyUnlockedCompanion,
  };
}
