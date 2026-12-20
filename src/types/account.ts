import type { StageRecord, TypingSettings } from './game';
import type { WeaponId } from '../data/weapons';

export type ExternalProviderType =
  | 'local'
  | 'otetsudai'
  | 'tsuri-sugoroku'
  | 'custom';

export interface ExternalLinkConfig {
  provider: ExternalProviderType;
  /** 連携先アプリでのユーザーID（例: お手伝いポイントやtsuriすごろくのID） */
  externalUserId: string;
  /** 連携先での表示名（任意） */
  externalUserName?: string;
  /** 連携先のエンドポイントURLまたは戻り先URL（将来のAPI/Web連携用） */
  endpointUrl?: string;
  /** 最後に同期した日時 */
  lastSyncedAt?: string;
}

export interface PointLedgerEntry {
  id: string;
  createdAt: string;
  points: number;
  reason: string;
  stageId: string;
  synced: boolean;
  syncedProvider?: ExternalProviderType;
}

export interface PlayerAccount {
  id: string;
  name: string;
  avatar: string;
  color: string;
  createdAt: string;
  /** 獲得した累計タイピングポイント */
  totalPoints: number;
  /** まだ外部アプリに送信・反映していないポイント */
  pendingSyncPoints: number;
  /** 今日クリアしたステージ数（日付ごと） */
  dailyClears: Record<string, number>;
  /** ステージごとのベスト記録 */
  stageRecords: Record<string, StageRecord>;
  /** 獲得バッジID */
  badges: string[];
  /** なかまになったおともキャラID一覧 */
  companions: string[];
  /** いま一緒にぼうけんしているおともキャラID */
  selectedCompanionId?: string;
  /** いま装備しているぶきID */
  selectedWeaponId?: WeaponId;
  /** ポイント獲得履歴 */
  pointHistory: PointLedgerEntry[];
  /** 外部アプリ（お手伝いポイント / tsuriすごろく等）との連携設定 */
  externalLink: ExternalLinkConfig;
  /** 個別設定 */
  settings: TypingSettings;
}

/**
 * 外部アプリから URL パラメータや postMessage で渡されるアカウント引き継ぎペイロード
 */
export interface IncomingLinkPayload {
  provider: ExternalProviderType;
  externalUserId: string;
  name?: string;
  avatar?: string;
  returnUrl?: string;
}

/**
 * 外部アプリへポイントを返すときの標準ペイロード（お手伝いポイント / tsuriすごろく共通規格）
 */
export interface OutgoingPointsPayload {
  schemaVersion: 1;
  app: 'wakuwaku-typing';
  provider: ExternalProviderType;
  externalUserId: string;
  localAccountId: string;
  playerName: string;
  pointsToAdd: number;
  totalTypingPoints: number;
  entries: PointLedgerEntry[];
  exportedAt: string;
}
