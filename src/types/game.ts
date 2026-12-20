export type RomajiStyle = 'kunrei' | 'hepburn';

/**
 * ヒントの出しかた
 * - auto: 花が そだった キーほど ヒントが おそく出る（既定）
 * - full: いつも すぐ光る / hint: つぎの1文字だけ / off: 出さない
 */
export type GuideMode = 'auto' | 'full' | 'hint' | 'off';

/** practice = のんびり（てきは こうげきしない） / challenge = ゆうき（ハートあり・コイン1.5ばい） */
export type PlayMode = 'practice' | 'challenge';

export type InputMode = 'direct' | 'romaji';

export type KeySoundType = 'typing' | 'laser';

export interface TypingPrompt {
  id: string;
  /** 表示テキスト。ことばの切れ目に半角スペースを入れてよい（打つ必要はない） */
  display: string;
  /** ひらがな読み（directモードの場合はアルファベット文字列） */
  reading: string;
  /** ことばの絵 */
  emoji: string;
}

/** keys: 指の うごき / letters: もじを 1つずつ / words: ことば / sentences: あいさつ・文 */
export type StageKind = 'keys' | 'letters' | 'words' | 'sentences';

export interface LevelStage {
  id: string;
  areaId: string;
  /** エリア番号 1..8 */
  levelNumber: number;
  /** エリアの中で何番目か 1.. */
  step: number;
  isBoss: boolean;
  title: string;
  /** このステージで おぼえること */
  goal: string;
  kind: StageKind;
  inputMode: InputMode;
  /** クリアに 必要な せいかくさ（%）。とどくまで つぎへ すすめない */
  passAccuracy: number;
  /** はじめて出てくるキー */
  newKeys: string[];
  /** 「はやさ」メダルの めやす（1分あたりの打鍵数） */
  targetKpm: number;
  /** 敵ぜんぶの体力（打鍵数に換算） */
  keyBudget: number;
  baseCoins: number;
  /** 1つずつ 打つ もじ（letters だけ。ほかは 空） */
  sounds: TypingPrompt[];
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
  /** 2まいのカードから えらんで打つ */
  cardChoice: boolean;
}

export interface Medals {
  clear: boolean;
  accuracy: boolean;
  speed: boolean;
}

export interface StageRecord {
  stageId: string;
  medals: Medals;
  bestAccuracy: number; // 0..100
  bestKpm: number;
  playCount: number;
  clearedAt?: string;
}

/** 1回の打鍵の記録。key は「打つべきだったキー」 */
export interface KeyEvent {
  key: string;
  ok: boolean;
  /** 直前の正解からの時間。ことばの1文字目は null */
  ms: number | null;
  /** まちがえて押したキー */
  pressed?: string;
}

export interface DefeatedMonster {
  monsterId: string;
  shiny: boolean;
}

export interface SessionResult {
  stageId: string;
  playMode: PlayMode;
  correctKeys: number;
  missKeys: number;
  maxCombo: number;
  activeSec: number;
  accuracy: number; // 0..100
  kpm: number;
  medals: Medals;
  coins: number;
  counters: number;
  specials: number;
  downs: number;
  defeated: DefeatedMonster[];
  keyEvents: KeyEvent[];
  playedAt: string;
}

export type TrainingKind = 'drill' | 'weak' | 'water' | 'speed' | 'starfall';

export interface TrainingResult {
  kind: TrainingKind;
  correctKeys: number;
  missKeys: number;
  activeSec: number;
  accuracy: number;
  kpm: number;
  /** ながれぼしの得点など */
  score?: number;
  coins: number;
  keyEvents: KeyEvent[];
  playedAt: string;
}
