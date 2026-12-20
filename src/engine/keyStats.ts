import type { KeyEvent } from '../types/game';

/**
 * キーごとの せいせき。「キーボードの はなばたけ」の花 1 本にあたる。
 * 端末の保存場所を 取りすぎないよう、名前は短くしてある。
 */
export interface KeyStat {
  /** 正しく打てた回数 */
  n: number;
  /** まちがえた回数 */
  m: number;
  /** 打つまでの時間（ミリ秒、なめらかな平均）。0 は未計測 */
  ms: number;
  /** 最後に打った日 YYYY-MM-DD */
  d: string;
  /** 直近 20 回の ○(1) ×(0) */
  r: string;
  /** いちばん育ったときの段階（下がらない） */
  g: GrowthLevel;
  /** まちがえて押したキー → 回数 */
  x?: Record<string, number>;
}

export type KeyStats = Record<string, KeyStat>;

export type GrowthLevel = 0 | 1 | 2 | 3 | 4 | 5;

export const GROWTH_NAMES: Record<GrowthLevel, string> = {
  0: 'たね',
  1: 'め',
  2: 'はっぱ',
  3: 'つぼみ',
  4: 'はな',
  5: 'きんの はな',
};

const RECENT_LENGTH = 20;
const MAX_LATENCY_MS = 6000;

interface GrowthRule {
  level: GrowthLevel;
  hits: number;
  accuracy: number;
  /** これより速く打てること（null は問わない） */
  ms: number | null;
}

/** 育つ条件。正確さが先、速さは最後の2段階だけで見る */
export const GROWTH_RULES: GrowthRule[] = [
  { level: 5, hits: 120, accuracy: 0.95, ms: 650 },
  { level: 4, hits: 60, accuracy: 0.9, ms: 1200 },
  { level: 3, hits: 30, accuracy: 0.85, ms: null },
  { level: 2, hits: 12, accuracy: 0.7, ms: null },
  { level: 1, hits: 3, accuracy: 0, ms: null },
];

export function emptyStat(): KeyStat {
  return { n: 0, m: 0, ms: 0, d: '', r: '', g: 0 };
}

export function recentAccuracy(stat: KeyStat | undefined): number {
  if (!stat || stat.r.length === 0) return 0;
  let ok = 0;
  for (const c of stat.r) if (c === '1') ok += 1;
  return ok / stat.r.length;
}

/** いまの実力だけで見た段階 */
export function currentGrowth(stat: KeyStat | undefined): GrowthLevel {
  if (!stat) return 0;
  const acc = recentAccuracy(stat);
  for (const rule of GROWTH_RULES) {
    if (stat.n < rule.hits || acc < rule.accuracy) continue;
    if (rule.ms !== null && (stat.ms === 0 || stat.ms > rule.ms)) continue;
    return rule.level;
  }
  return 0;
}

export function growthOf(stats: KeyStats, key: string): GrowthLevel {
  return stats[key]?.g ?? 0;
}

/** つぎの段階まであと どれくらいか（0..1）。5段階目なら 1 */
export function growthProgress(stat: KeyStat | undefined): number {
  const level = stat?.g ?? 0;
  if (level >= 5) return 1;
  const next = GROWTH_RULES.find((r) => r.level === level + 1);
  if (!next || !stat) return 0;
  const parts = [Math.min(1, stat.n / next.hits)];
  if (next.accuracy > 0) parts.push(Math.min(1, recentAccuracy(stat) / next.accuracy));
  if (next.ms !== null) parts.push(stat.ms > 0 ? Math.min(1, next.ms / stat.ms) : 0);
  return Math.min(...parts);
}

function dayNumber(dateKey: string): number {
  const [y, m, d] = dateKey.split('-').map(Number);
  return Math.floor(Date.UTC(y, m - 1, d) / 86_400_000);
}

export function daysBetween(fromKey: string, toKey: string): number {
  return dayNumber(toKey) - dayNumber(fromKey);
}

/**
 * しばらく打っていない花は のどが かわく（段階は下がらない）。
 * よく育った花ほど 間をあけてよい ＝ 間隔をあけた復習になる。
 */
const THIRST_DAYS: Record<GrowthLevel, number> = { 0: 99999, 1: 2, 2: 3, 3: 5, 4: 8, 5: 14 };

export function isThirsty(stat: KeyStat | undefined, today: string): boolean {
  if (!stat || !stat.d || stat.g === 0) return false;
  return daysBetween(stat.d, today) >= THIRST_DAYS[stat.g];
}

export interface GrowthChange {
  key: string;
  from: GrowthLevel;
  to: GrowthLevel;
}

export function applyKeyEvents(
  stats: KeyStats,
  events: KeyEvent[],
  today: string
): { stats: KeyStats; grown: GrowthChange[] } {
  const next: KeyStats = { ...stats };
  const before = new Map<string, GrowthLevel>();

  for (const ev of events) {
    const prev = next[ev.key] ?? emptyStat();
    if (!before.has(ev.key)) before.set(ev.key, prev.g);
    const stat: KeyStat = {
      ...prev,
      d: today,
      r: (prev.r + (ev.ok ? '1' : '0')).slice(-RECENT_LENGTH),
    };
    if (ev.ok) {
      stat.n += 1;
      if (ev.ms !== null) {
        const ms = Math.min(MAX_LATENCY_MS, ev.ms);
        stat.ms = Math.round(prev.ms === 0 ? ms : prev.ms * 0.88 + ms * 0.12);
      }
    } else {
      stat.m += 1;
      if (ev.pressed && ev.pressed !== ev.key) {
        stat.x = { ...prev.x, [ev.pressed]: (prev.x?.[ev.pressed] ?? 0) + 1 };
      }
    }
    const now = currentGrowth(stat);
    if (now > stat.g) stat.g = now;
    next[ev.key] = stat;
  }

  const grown: GrowthChange[] = [];
  for (const [key, from] of before) {
    const to = next[key].g;
    if (to > from) grown.push({ key, from, to });
  }
  grown.sort((a, b) => b.to - a.to || a.key.localeCompare(b.key));
  return { stats: next, grown };
}

/** いちばん よく押しまちがえるキー */
export function topConfusion(stat: KeyStat | undefined): string | null {
  if (!stat?.x) return null;
  const entries = Object.entries(stat.x).sort((a, b) => b[1] - a[1]);
  return entries[0] && entries[0][1] >= 2 ? entries[0][0] : null;
}

/**
 * ヒントを出すまでの待ち時間。育った花ほど、まず自分で思い出す時間をとる。
 */
const HINT_DELAY: Record<GrowthLevel, number> = { 0: 0, 1: 0, 2: 600, 3: 1200, 4: 2000, 5: 2800 };

export function hintDelayMs(level: GrowthLevel): number {
  return HINT_DELAY[level];
}
