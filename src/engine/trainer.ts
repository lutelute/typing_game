import type { RomajiStyle, StageRecord, TypingPrompt } from '../types/game';
import { LEVEL_STAGES, WORD_BANK } from '../data/levels';
import { getKeyDefinition } from '../data/keyboard';
import { getDefaultRomaji } from './romaji';
import { isStageUnlocked } from './scoring';
import { isThirsty, recentAccuracy, type KeyStats } from './keyStats';
import { shuffle, weightedPick, type Rng } from './random';

/** クリアしたステージと、いま挑戦できるステージまでに出てきたキー */
export function learnedKeys(records: Record<string, StageRecord>, unlockAll = false): string[] {
  const keys = new Set<string>();
  LEVEL_STAGES.forEach((stage, i) => {
    if (!isStageUnlocked(i, LEVEL_STAGES, records, unlockAll)) return;
    stage.newKeys.forEach((k) => keys.add(k));
  });
  return [...keys];
}

/** 大きいほど れんしゅうが必要 */
export function weakness(stats: KeyStats, key: string, today: string): number {
  const s = stats[key];
  if (!s || s.n + s.m === 0) return 1.2;
  const missRate = 1 - recentAccuracy(s);
  const slow = s.ms > 0 ? Math.min(1, Math.max(0, (s.ms - 700) / 1800)) : 0.3;
  const young = s.g <= 1 ? 0.5 : s.g === 2 ? 0.25 : 0;
  return missRate * 3 + slow * 0.9 + young + (isThirsty(s, today) ? 0.6 : 0);
}

export function weakKeys(stats: KeyStats, keys: string[], today: string, count = 4): string[] {
  return [...keys]
    .map((k) => ({ k, w: weakness(stats, k, today) }))
    .filter((x) => x.w >= 0.35)
    .sort((a, b) => b.w - a.w)
    .slice(0, count)
    .map((x) => x.k);
}

export function thirstyKeys(stats: KeyStats, keys: string[], today: string): string[] {
  return keys.filter((k) => isThirsty(stats[k], today));
}

/**
 * 指の動きの練習。ホームキー → 目的のキー → ホームキー の往復と、
 * えらんだキーどうしの組み合わせを まぜる。
 */
export function buildKeyDrill(
  targets: string[],
  stats: KeyStats,
  today: string,
  totalKeys: number,
  rng: Rng
): TypingPrompt[] {
  if (targets.length === 0) return [];
  const out: TypingPrompt[] = [];
  let typed = 0;
  let prev = '';
  // はじめに全部のキーを1回ずつ、そのあとは苦手なキーほど多く
  const opening = shuffle(targets, rng);

  for (let i = 0; typed < totalKeys; i++) {
    const main =
      i < opening.length
        ? opening[i]
        : weightedPick(targets, (k) => (k === prev ? 0.15 : 1) * (0.4 + weakness(stats, k, today)), rng);
    prev = main;
    const home = getKeyDefinition(main)?.homeAnchor ?? main;
    const other = targets.length > 1 ? weightedPick(targets, (k) => (k === main ? 0 : 1), rng) : home;
    const shapes =
      home !== main
        ? [home + main, home + main + home, main + main, main + other, home + main + other]
        : [main + main, main + other, other + main, main + other + main];
    const text = shapes[Math.floor(rng() * shapes.length)];
    out.push({ id: `drill:${i}`, display: text, reading: text, emoji: '' });
    typed += text.length;
  }
  return out;
}

/** 苦手キーを たくさん ふくむ ことばを、ならった範囲から えらぶ */
export function buildWordDrill(
  targets: string[],
  maxStageIndex: number,
  style: RomajiStyle,
  totalKeys: number,
  rng: Rng
): TypingPrompt[] {
  const focus = new Set(targets);
  const pool = WORD_BANK.filter((w) => w.stageIndex <= maxStageIndex)
    .map((w) => {
      const romaji = getDefaultRomaji(w.reading, 'romaji', style);
      let hits = 0;
      for (const c of romaji) if (focus.has(c)) hits += 1;
      return { word: w, length: romaji.length, density: hits / romaji.length };
    })
    .filter((w) => w.length <= 16 && (focus.size === 0 || w.density > 0));
  if (pool.length === 0) return [];

  const out: TypingPrompt[] = [];
  const used = new Set<string>();
  let typed = 0;
  while (typed < totalKeys) {
    if (used.size >= pool.length) used.clear();
    const fresh = pool.filter((w) => !used.has(w.word.id));
    const chosen = weightedPick(fresh, (w) => 0.02 + w.density * w.density, rng);
    used.add(chosen.word.id);
    out.push({ ...chosen.word, id: `${chosen.word.id}#${out.length}` });
    typed += chosen.length;
  }
  return out;
}

/** クリアした いちばん先のステージ番号（ことばの練習に使う範囲）。まだなら -1 */
export function furthestStageIndex(records: Record<string, StageRecord>): number {
  let last = -1;
  LEVEL_STAGES.forEach((s, i) => {
    if (records[s.id]?.medals.clear) last = i;
  });
  return last;
}

/** はじめての ことばの ステージを クリアしたか。それまでは とっくんも 指の練習だけにする */
export function readyForWords(records: Record<string, StageRecord>): boolean {
  return furthestStageIndex(records) >= LEVEL_STAGES.findIndex((s) => s.kind === 'words');
}

/** 「みずやり」：のどが かわいた花。なければ ゆびならしに、そだちの ひくいキー */
export function waterKeys(stats: KeyStats, keys: string[], today: string): string[] {
  const dry = thirstyKeys(stats, keys, today);
  if (dry.length > 0) return dry.slice(0, 8);
  return leastGrown(stats, keys, 4);
}

/** 「にがて」：苦手がなければ いちばん 育っていないキー */
export function weakOrYoungest(stats: KeyStats, keys: string[], today: string): string[] {
  const weak = weakKeys(stats, keys, today);
  return weak.length > 0 ? weak : leastGrown(stats, keys, 3);
}

function leastGrown(stats: KeyStats, keys: string[], count: number): string[] {
  return [...keys]
    .sort((a, b) => (stats[a]?.g ?? 0) - (stats[b]?.g ?? 0) || (stats[a]?.n ?? 0) - (stats[b]?.n ?? 0))
    .slice(0, count);
}

/** この回で まちがえが 多かったキー */
export function troubleKeys(events: Array<{ key: string; ok: boolean }>, count = 3): string[] {
  const miss = new Map<string, number>();
  for (const e of events) if (!e.ok) miss.set(e.key, (miss.get(e.key) ?? 0) + 1);
  return [...miss.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, count)
    .map(([k]) => k);
}
