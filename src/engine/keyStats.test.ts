import { describe, expect, it } from 'vitest';
import { applyKeyEvents, currentGrowth, isThirsty, topConfusion, type KeyStats } from './keyStats';
import type { KeyEvent } from '../types/game';

const hits = (key: string, n: number, ms = 500): KeyEvent[] =>
  Array.from({ length: n }, () => ({ key, ok: true, ms }));

describe('キーの花', () => {
  it('正しく たくさん 速く打つほど 育つ', () => {
    const grow = (n: number, ms: number) => applyKeyEvents({}, hits('f', n, ms), '2026-12-20').stats.f.g;
    expect(grow(2, 500)).toBe(0);
    expect(grow(3, 500)).toBe(1);
    expect(grow(12, 500)).toBe(2);
    expect(grow(30, 3000)).toBe(3);
    expect(grow(60, 3000)).toBe(3); // おそいと つぼみで とまる
    expect(grow(60, 900)).toBe(4);
    expect(grow(120, 500)).toBe(5);
  });

  it('あとで まちがえても 段階は 下がらない', () => {
    const a = applyKeyEvents({}, hits('f', 60), '2026-12-20').stats;
    const misses: KeyEvent[] = Array.from({ length: 20 }, () => ({ key: 'f', ok: false, ms: null, pressed: 'g' }));
    const b = applyKeyEvents(a, misses, '2026-12-21').stats;
    expect(currentGrowth(b.f)).toBe(1);
    expect(b.f.g).toBe(4);
    expect(topConfusion(b.f)).toBe('g');
  });

  it('育った花ほど のどが かわくまで 長い', () => {
    const at = (n: number): KeyStats => applyKeyEvents({}, hits('f', n), '2026-12-01').stats;
    expect(isThirsty(at(12).f, '2026-12-03')).toBe(false);
    expect(isThirsty(at(12).f, '2026-12-04')).toBe(true);
    expect(isThirsty(at(120).f, '2026-12-14')).toBe(false);
    expect(isThirsty(at(120).f, '2026-12-15')).toBe(true);
    expect(isThirsty(undefined, '2026-12-15')).toBe(false);
  });

  it('育ったキーを 知らせる。もとの記録は 書きかえない', () => {
    const base: KeyStats = {};
    const { grown } = applyKeyEvents(base, [...hits('f', 12), ...hits('j', 2)], '2026-12-20');
    expect(grown).toEqual([{ key: 'f', from: 0, to: 2 }]);
    expect(base).toEqual({});
  });
});
