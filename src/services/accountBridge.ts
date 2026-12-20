import type {
  ExternalProviderType,
  IncomingLinkPayload,
  OutgoingPointsPayload,
  PlayerAccount,
} from '../types/account';

export interface ProviderMetadata {
  id: ExternalProviderType;
  label: string;
  shortLabel: string;
  emoji: string;
  description: string;
  accentColor: string;
}

export const EXTERNAL_PROVIDERS: Record<ExternalProviderType, ProviderMetadata> = {
  local: {
    id: 'local',
    label: 'このiPadだけ（れんけいなし）',
    shortLabel: 'ローカル',
    emoji: '📱',
    description: 'この端末の中だけに きろくと ポイントを ほぞんします。あとから いつでも れんけいできます。',
    accentColor: '#64748b',
  },
  otetsudai: {
    id: 'otetsudai',
    label: 'おてつだいポイント',
    shortLabel: 'おてつだい',
    emoji: '🧹',
    description: 'おてつだいアプリの アカウントIDと 紐づけて、タイピングでためた ポイントを わたせるように じゅんびします。',
    accentColor: '#ec4899',
  },
  'tsuri-sugoroku': {
    id: 'tsuri-sugoroku',
    label: 'つりすごろく',
    shortLabel: 'つりすごろく',
    emoji: '🎣',
    description: 'tsuriすごろくの アカウントIDと 紐づけて、タイピングの ポイントを 連携できるように じゅんびします。',
    accentColor: '#0ea5e9',
  },
  custom: {
    id: 'custom',
    label: 'カスタムアプリ / URLれんけい',
    shortLabel: 'カスタム',
    emoji: '🔗',
    description: 'そのほかの アプリや API・URLスキームと 共通フォーマットで ポイントを やりとりします。',
    accentColor: '#8b5cf6',
  },
};

const VALID_PROVIDERS = new Set<ExternalProviderType>([
  'local',
  'otetsudai',
  'tsuri-sugoroku',
  'custom',
]);

/**
 * URLクエリから外部アプリ（お手伝いポイント / tsuriすごろく）の引き継ぎ情報を読み取る
 *
 * 例:
 *   ?provider=otetsudai&userId=taro-1&name=たろう&avatar=🐶&returnUrl=https://example.com
 *   ?source=tsuri-sugoroku&uid=player42&name=はなこ
 */
export function parseIncomingLinkFromSearch(
  search: string
): IncomingLinkPayload | null {
  const params = new URLSearchParams(search);
  const rawProvider = (
    params.get('provider') ??
    params.get('source') ??
    params.get('app') ??
    ''
  ).trim() as ExternalProviderType;
  const externalUserId = (
    params.get('userId') ??
    params.get('uid') ??
    params.get('accountId') ??
    ''
  ).trim();

  if (!externalUserId) return null;

  const provider: ExternalProviderType = VALID_PROVIDERS.has(rawProvider)
    ? rawProvider
    : 'otetsudai';

  const name = (params.get('name') ?? params.get('userName') ?? '').trim() || undefined;
  const avatar = (params.get('avatar') ?? '').trim() || undefined;
  const returnUrl = (params.get('returnUrl') ?? params.get('callback') ?? '').trim() || undefined;

  return {
    provider,
    externalUserId,
    name,
    avatar,
    returnUrl,
  };
}

/**
 * 外部アプリへ送るための標準ポイントペイロードを生成する
 */
export function buildOutgoingPointsPayload(
  account: PlayerAccount
): OutgoingPointsPayload {
  const unsyncedEntries = account.pointHistory.filter((e) => !e.synced);
  return {
    schemaVersion: 1,
    app: 'wakuwaku-typing',
    provider: account.externalLink.provider,
    externalUserId: account.externalLink.externalUserId || account.id,
    localAccountId: account.id,
    playerName: account.name,
    pointsToAdd: account.pendingSyncPoints,
    totalTypingPoints: account.totalPoints,
    entries: unsyncedEntries,
    exportedAt: new Date().toISOString(),
  };
}

/**
 * 戻り先URL（お手伝いポイント / tsuriすごろく等）がある場合に、獲得ポイント付きURLを組み立てる
 */
export function buildReturnUrlWithPoints(
  account: PlayerAccount
): string | null {
  const baseUrl = account.externalLink.endpointUrl?.trim();
  if (!baseUrl) return null;

  try {
    const url = new URL(baseUrl);
    url.searchParams.set('from', 'wakuwaku-typing');
    url.searchParams.set('provider', account.externalLink.provider);
    url.searchParams.set(
      'userId',
      account.externalLink.externalUserId || account.id
    );
    url.searchParams.set('points', String(account.pendingSyncPoints));
    url.searchParams.set('totalPoints', String(account.totalPoints));
    return url.toString();
  } catch {
    return null;
  }
}

/**
 * 親ウィンドウ（iframe / popup連携時）に postMessage でポイントを通知する
 */
export function notifyParentWindow(payload: OutgoingPointsPayload): boolean {
  try {
    const message = { type: 'WAKUWAKU_TYPING_POINTS', payload };
    if (window.opener && window.opener !== window) {
      window.opener.postMessage(message, '*');
      return true;
    }
    if (window.parent && window.parent !== window) {
      window.parent.postMessage(message, '*');
      return true;
    }
  } catch {
    // クロスオリジン制約等
  }
  return false;
}

/**
 * アカウントの未同期ポイントを「同期済み」にマークする
 */
export function markAccountPointsSynced(account: PlayerAccount): PlayerAccount {
  const now = new Date().toISOString();
  return {
    ...account,
    pendingSyncPoints: 0,
    externalLink: {
      ...account.externalLink,
      lastSyncedAt: now,
    },
    pointHistory: account.pointHistory.map((entry) =>
      entry.synced
        ? entry
        : {
            ...entry,
            synced: true,
            syncedProvider: account.externalLink.provider,
          }
    ),
  };
}

/**
 * お手伝いアプリ等から開くときのサンプル起動リンクを生成する（設定画面のプレビュー用）
 */
export function buildSampleLaunchUrl(
  origin: string,
  account: PlayerAccount
): string {
  const provider =
    account.externalLink.provider === 'local'
      ? 'otetsudai'
      : account.externalLink.provider;
  const uid = account.externalLink.externalUserId || 'kodomo-01';
  const params = new URLSearchParams({
    provider,
    userId: uid,
    name: account.name,
  });
  return `${origin}/?${params.toString()}`;
}
