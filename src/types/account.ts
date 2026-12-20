import type { StageRecord, TrainingKind, TypingSettings } from './game';
import type { WeaponId } from '../data/weapons';
import type { KeyStats } from '../engine/keyStats';

export type DailyTaskId = 'water' | 'weak' | 'stage';

export interface DailyLog {
  keys: number;
  miss: number;
  sec: number;
  stages: number;
  /** その日の いちばん速かった はやさ（打/分） */
  best: number;
  /** できた日課 */
  done: DailyTaskId[];
}

export interface RunLog {
  at: string;
  kind: 'stage' | TrainingKind;
  ref: string;
  kpm: number;
  acc: number;
}

export interface PlayerAccount {
  id: string;
  name: string;
  avatar: string;
  color: string;
  createdAt: string;
  /** かせいだコイン。かせいだアカウントの id ごとの 合計 */
  coinsBySource: Record<string, number>;
  stageRecords: Record<string, StageRecord>;
  badges: string[];
  companions: string[];
  selectedCompanionId?: string;
  selectedWeaponId: WeaponId;
  /** ほしの数に かかわらず 持っている ぶき（旧版からの引き継ぎ） */
  ownedWeapons: WeaponId[];
  /** おともと いっしょに たたかった回数 */
  bond: Record<string, number>;
  zukan: Record<string, { n: number; shiny: number }>;
  keyStats: KeyStats;
  daily: Record<string, DailyLog>;
  runs: RunLog[];
  bestSpeed: number;
  bestStarfall: number;
  seenTips: string[];
  settings: TypingSettings;
}
