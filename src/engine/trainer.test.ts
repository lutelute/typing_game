import { describe, expect, it } from 'vitest';
import { applyKeyEvents, type KeyStats } from './keyStats';
import { buildKeyDrill, buildWordDrill, learnedKeys, weakKeys } from './trainer';
import { mulberry32 } from './random';
import { LEVEL_STAGES } from '../data/levels';
import { getDefaultRomaji } from './romaji';
import type { KeyEvent, StageRecord } from '../types/game';

const today = '2026-12-20';
const cleared = (n: number): Record<string, StageRecord> =>
  Object.fromEntries(
    LEVEL_STAGES.slice(0, n).map((s) => [
      s.id,
      { stageId: s.id, medals: { clear: true, accuracy: false, speed: false }, bestAccuracy: 0, bestKpm: 0, playCount: 1 },
    ])
  );

function statsFor(spec: Record<string, { ok: number; miss: number; ms?: number }>): KeyStats {
  const ev: KeyEvent[] = [];
  for (const [key, s] of Object.entries(spec)) {
    for (let i = 0; i < s.ok; i++) ev.push({ key, ok: true, ms: s.ms ?? 500 });
    for (let i = 0; i < s.miss; i++) ev.push({ key, ok: false, ms: null, pressed: 'q' });
  }
  return applyKeyEvents({}, ev, today).stats;
}

describe('とっくん', () => {
  it('ならったキーだけを たいしょうにする', () => {
    expect(learnedKeys({}).sort()).toEqual(['f', 'j']);
    expect(learnedKeys(cleared(2)).sort()).toEqual(['d', 'f', 'j', 'k', 'l', 's']);
  });

  it('まちがいの多いキーから えらぶ。じょうずなキーは えらばない', () => {
    const stats = statsFor({ f: { ok: 60, miss: 0 }, j: { ok: 60, miss: 0 }, d: { ok: 12, miss: 8 }, k: { ok: 16, miss: 3 } });
    expect(weakKeys(stats, ['f', 'j', 'd', 'k'], today)).toEqual(['d', 'k']);
  });

  it('苦手キーほど たくさん 出る', () => {
    const stats = statsFor({ f: { ok: 60, miss: 0 }, d: { ok: 10, miss: 10 }, s: { ok: 60, miss: 0 } });
    const text = buildKeyDrill(['f', 'd', 's'], stats, today, 400, mulberry32(5)).map((p) => p.reading).join('');
    const n = (c: string) => text.split(c).length - 1;
    expect(n('d')).toBeGreaterThan(n('f') * 1.4);
    expect(n('d')).toBeGreaterThan(n('s') * 1.4);
  });

  it('上下のキーは ホームキーとの 往復で練習する', () => {
    const text = buildKeyDrill(['r'], {}, today, 60, mulberry32(2)).map((p) => p.reading);
    expect(text.some((t) => t.includes('fr'))).toBe(true);
    expect(text.every((t) => /^[fr]+$/.test(t))).toBe(true);
  });

  it('えらんだキーは かならず 1回は 出る・空なら 空', () => {
    const keys = 'asdfghjkl'.split('');
    const text = buildKeyDrill(keys, {}, today, 30, mulberry32(9)).map((p) => p.reading).join('');
    for (const k of keys) expect(text).toContain(k);
    expect(buildKeyDrill([], {}, today, 30, mulberry32(9))).toEqual([]);
  });

  it('ことばの とっくんは ならった範囲だけで、苦手キーを ふくむ', () => {
    const max = LEVEL_STAGES.findIndex((s) => s.id === 'lv2-short-words-5');
    const words = buildWordDrill(['k'], max, 'kunrei', 120, mulberry32(4));
    expect(words.length).toBeGreaterThan(8);
    for (const w of words) {
      expect(getDefaultRomaji(w.reading, 'romaji', 'kunrei')).toContain('k');
      expect(w.reading).not.toMatch(/[がざだばぱんーっゃゅょ]/);
    }
    expect(buildWordDrill(['q'], max, 'kunrei', 60, mulberry32(4))).toEqual([]);
  });
});
