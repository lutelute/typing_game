export type RomajiStyle = 'kunrei' | 'hepburn';

export type GuideMode = 'full' | 'hint' | 'off';

export type PlayMode = 'practice' | 'challenge';

export type InputMode = 'direct' | 'romaji';

export type KeySoundType = 'typing' | 'laser';

export interface TypingPrompt {
  id: string;
  /** 表示テキスト（例: りんご / F / おさらをあらう） */
  display: string;
  /** ひらがな読み（directモードの場合はアルファベット文字列） */
  reading: string;
  /** イラスト代わりの絵文字 */
  emoji: string;
  /** 初心者向けのひとことヒント（任意） */
  hint?: string;
}

export interface LevelStage {
  id: string;
  levelNumber: number;
  title: string;
  subtitle: string;
  description: string;
  emoji: string;
  themeColor: string;
  accentColor: string;
  inputMode: InputMode;
  /** 1プレイで出題する問題数 */
  questionCount: number;
  /** チャレンジモードの目標時間（秒） */
  targetSeconds: number;
  /** 基準おてつだいポイント（クリア報酬） */
  basePoints: number;
  /** おすすめ対象（例: はじめての子） */
  badgeLabel: string;
  prompts: TypingPrompt[];
}

export interface TypingSettings {
  romajiStyle: RomajiStyle;
  guideMode: GuideMode;
  showKeyboard: boolean;
  showFingerColors: boolean;
  showHandGuide: boolean;
  soundEnabled: boolean;
  keySoundType: KeySoundType;
  speechEnabled: boolean;
  unlockAllLevels: boolean;
}

export interface StageRecord {
  stageId: string;
  bestStars: number; // 0..3
  bestScore: number;
  bestAccuracy: number; // 0..100
  bestTimeSec: number | null;
  playCount: number;
  clearedAt?: string;
}

export interface SessionResult {
  stageId: string;
  stageTitle: string;
  levelNumber: number;
  playMode: PlayMode;
  totalQuestions: number;
  correctKeys: number;
  missKeys: number;
  maxCombo: number;
  elapsedSec: number;
  accuracy: number; // 0..100
  keysPerMinute: number;
  score: number;
  stars: 1 | 2 | 3;
  earnedPoints: number;
  counterBreaks?: number;
  feverCount?: number;
  isNewBest: boolean;
  playedAt: string;
}
