import { describe, expect, it } from 'vitest';
import { mulberry32 } from './random';
import { Starfall, STARFALL_MS } from './starfall';

function run(skill: number, seed = 3) {
  const rng = mulberry32(seed * 100);
  const g = new Starfall('asdfghjkl'.split(''), {}, '2026-12-20', mulberry32(seed));
  while (!g.finished) {
    g.tick(100);
    expect(new Set(g.stars.map((s) => s.key)).size).toBe(g.stars.length);
    if (g.lowest && rng() < skill) g.press(g.lowest.key);
  }
  return g;
}

describe('ながれぼし', () => {
  it('60びょうで おわる。打つほど 得点が のびる', () => {
    const slow = run(0.05);
    const fast = run(0.4);
    expect(slow.elapsed).toBe(STARFALL_MS);
    expect(fast.score).toBeGreaterThan(slow.score * 2);
    expect(fast.level).toBeGreaterThan(slow.level);
  });

  it('1文字だけの ときも 止まらない', () => {
    const g = new Starfall(['f'], {}, '2026-12-20', mulberry32(1));
    for (let i = 0; i < 700; i++) g.tick(100);
    expect(g.finished).toBe(true);
  });

  it('ないキーを打つと ミス。いちばん下の星の キーの成績になる', () => {
    const g = new Starfall(['f', 'j'], {}, '2026-12-20', mulberry32(1));
    g.tick(400);
    const key = g.lowest!.key;
    expect(g.press('q')).toBeNull();
    expect(g.keyEvents).toEqual([{ key, ok: false, ms: null, pressed: 'q' }]);
    expect(g.press(' ')).toBeNull();
    expect(g.misses).toBe(1);
  });

  it('空が からっぽに なったら、すぐ つぎの星が でる', () => {
    const g = new Starfall(['f', 'j'], {}, '2026-12-20', () => 0.5);
    g.tick(320);
    expect(g.stars).toHaveLength(1);
    g.press(g.stars[0].key);
    g.tick(230);
    expect(g.stars).toHaveLength(1);
  });
});
