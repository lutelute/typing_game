import type { KeyEvent } from '../types/game';
import { weakness } from './trainer';
import type { KeyStats } from './keyStats';
import { weightedPick, type Rng } from './random';

/**
 * ながれぼし：落ちてくる文字を うつ 60びょう。
 * うまく打てるほど 速くなり、落とすと 少し ゆっくりに もどる（いつも「ちょうどよい」速さ）。
 */

export const STARFALL_MS = 60_000;

export interface Star {
  id: number;
  key: string;
  /** 0..1 */
  x: number;
  /** 0（上）..1（地面） */
  y: number;
  gold: boolean;
  bornAt: number;
}

export interface StarfallEvents {
  missed: Star[];
  finished: boolean;
}

export class Starfall {
  stars: Star[] = [];
  elapsed = 0;
  score = 0;
  combo = 0;
  maxCombo = 0;
  caught = 0;
  misses = 0;
  /** むずかしさ 0..1 */
  level = 0.15;
  keyEvents: KeyEvent[] = [];
  finished = false;

  private nextId = 1;
  private spawnIn = 300;
  private lastX = 0.5;
  private readonly keys: string[];
  private readonly stats: KeyStats;
  private readonly today: string;
  private readonly rng: Rng;

  constructor(keys: string[], stats: KeyStats, today: string, rng: Rng = Math.random) {
    this.keys = keys;
    this.stats = stats;
    this.today = today;
    this.rng = rng;
  }

  private get fallMs(): number {
    return 8500 - this.level * 5500;
  }

  tick(ms: number): StarfallEvents {
    if (this.finished) return { missed: [], finished: true };
    this.elapsed += ms;
    const dy = ms / this.fallMs;
    for (const s of this.stars) s.y += dy;
    const missed = this.stars.filter((s) => s.y >= 1);
    if (missed.length > 0) {
      this.stars = this.stars.filter((s) => s.y < 1);
      this.combo = 0;
      this.level = Math.max(0.05, this.level - 0.04 * missed.length);
    }
    this.spawnIn -= ms;
    if (this.spawnIn <= 0) {
      this.spawn();
      this.spawnIn = 1700 - this.level * 1150;
    }
    if (this.elapsed >= STARFALL_MS) this.finished = true;
    return { missed, finished: this.finished };
  }

  private spawn(): void {
    const onScreen = new Set(this.stars.map((s) => s.key));
    const free = this.keys.filter((k) => !onScreen.has(k));
    if (free.length === 0) return;
    const key = weightedPick(free, (k) => 0.5 + weakness(this.stats, k, this.today), this.rng);
    // となりの星と かさならないように 少し はなす
    let x = this.rng();
    if (Math.abs(x - this.lastX) < 0.14) x = (x + 0.4) % 1;
    this.lastX = x;
    this.stars.push({
      id: this.nextId++,
      key,
      x,
      y: 0,
      gold: this.rng() < 0.08,
      bornAt: this.elapsed,
    });
  }

  /** いちばん下の、その文字の星を とる */
  press(char: string): Star | null {
    if (this.finished || char === ' ') return null;
    const hit = this.stars.filter((s) => s.key === char).sort((a, b) => b.y - a.y)[0];
    if (!hit) {
      this.misses += 1;
      this.combo = 0;
      const target = this.lowest;
      if (target) this.keyEvents.push({ key: target.key, ok: false, ms: null, pressed: char });
      return null;
    }
    this.stars = this.stars.filter((s) => s !== hit);
    this.caught += 1;
    this.combo += 1;
    this.maxCombo = Math.max(this.maxCombo, this.combo);
    this.score += (hit.gold ? 5 : 1) * (1 + Math.min(4, Math.floor(this.combo / 10)));
    this.level = Math.min(1, this.level + 0.018);
    // 空が からっぽなら 待たせない（上手な子ほど たくさん 打てる）
    if (this.stars.length === 0) this.spawnIn = Math.min(this.spawnIn, 220);
    // 星を さがす時間が まざるので、はやさの成績には 入れない
    this.keyEvents.push({ key: char, ok: true, ms: null });
    return hit;
  }

  get lowest(): Star | null {
    return this.stars.reduce<Star | null>((low, s) => (!low || s.y > low.y ? s : low), null);
  }
}
