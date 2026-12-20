import { describe, expect, it } from 'vitest';
import { Battle, MAX_HEARTS, type BattleEvent } from './battle';
import { getCompanionById } from '../data/adventure';
import { getStageById, LEVEL_STAGES } from '../data/levels';
import { getWeaponById } from '../data/weapons';
import type { PlayMode } from '../types/game';
import { mulberry32 } from './random';

function make(stageId: string, playMode: PlayMode = 'practice', seed = 1, companion?: string) {
  return new Battle({
    stage: getStageById(stageId)!,
    playMode,
    romajiStyle: 'kunrei',
    cardChoice: true,
    companion: getCompanionById(companion),
    companionBattles: 0,
    weapon: getWeaponById('wand'),
    rng: mulberry32(seed),
  });
}

/** 光ったキーを そのまま打つ子。missEvery 打に1回まちがえる */
function play(
  b: Battle,
  opts: { msPerKey?: number; missEvery?: number; useSpecial?: boolean; pickSecond?: boolean } = {}
) {
  const { msPerKey = 600, missEvery = 0, useSpecial = true, pickSecond = false } = opts;
  const log: BattleEvent[] = [];
  let now = 1000;
  let n = 0;
  while (!b.won && n < 3000) {
    n += 1;
    now += msPerKey;
    log.push(...b.tick(msPerKey));
    if (useSpecial && b.gaugeFull && !b.bigMove) {
      log.push(...b.press(' ', now));
      continue;
    }
    const keys = b.nextKeys;
    const key = keys[pickSecond && keys.length > 1 ? 1 : 0];
    if (missEvery && n % missEvery === 0) {
      const wrong = 'qwrtypsdfghjklzxcvbnm'.split('').find((c) => !keys.includes(c))!;
      const before = b.correct;
      log.push(...b.press(wrong, now));
      if (b.correct > before) continue; // べつの打ち方として 通ることがある
    } else {
      log.push(...b.press(key, now));
    }
  }
  return { log, now, n };
}

const count = (log: BattleEvent[], type: BattleEvent['type']) => log.filter((e) => e.type === type).length;

describe('戦闘', () => {
  it('どのステージも 光ったキーを打てば 終わる（のんびり・ゆうき、打ちまちがいあり）', () => {
    for (const stage of LEVEL_STAGES) {
      for (const mode of ['practice', 'challenge'] as const) {
        const b = make(stage.id, mode, stage.levelNumber * 10 + stage.step);
        const { log } = play(b, { missEvery: 7, pickSecond: stage.step % 2 === 0 });
        expect(b.won, `${stage.id} ${mode}`).toBe(true);
        expect(count(log, 'enemyDown')).toBe(3);
        const r = b.result(true, 'now');
        expect(r.defeated).toHaveLength(3);
        expect(r.coins).toBeGreaterThan(0);
        // 打つ数が 予定から 大きく外れない
        expect(r.correctKeys, stage.id).toBeGreaterThan(stage.keyBudget * 0.35);
        expect(r.correctKeys, stage.id).toBeLessThan(stage.keyBudget * 1.35);
      }
    }
  });

  it('のんびりでは 時間がたっても こうげきされない', () => {
    const b = make('lv1-home-1');
    b.press(b.nextKeys[0], 0);
    expect(b.tick(10 * 60_000)).toEqual([]);
    expect(b.hearts).toBe(MAX_HEARTS);
  });

  it('ゆうきでは 打ちはじめてから こうげきが たまり、ハートが なくなると おともが たすける', () => {
    const b = make('lv1-home-1', 'challenge');
    expect(b.tick(60_000)).toEqual([]); // 打つまでは 待ってくれる
    b.press(b.nextKeys[0], 0);
    const log: BattleEvent[] = [];
    for (let i = 0; i < MAX_HEARTS; i++) log.push(...b.tick(b.attackTotalMs));
    expect(count(log, 'enemyAttack')).toBe(MAX_HEARTS);
    expect(count(log, 'rescue')).toBe(1);
    expect(b.hearts).toBe(MAX_HEARTS);
    expect(b.downs).toBe(1);
    expect(b.won).toBe(false);
  });

  it('2まいの カードは 1打目が かならず ちがう。打ちはじめた方に きまる', () => {
    let pairs = 0;
    for (let seed = 1; seed <= 60; seed++) {
      const b = make('lv2-short-words-6', 'practice', seed);
      if (b.cards.length < 2) continue;
      pairs += 1;
      const [a, c] = b.nextKeys;
      expect(a).not.toBe(c);
      expect(b.activeCard).toBeNull();
      b.press(c, 0);
      expect(b.activeCard).toBe(b.cards[1]);
    }
    expect(pairs).toBeGreaterThan(50);
  });

  it('もじの ステージは、ならう もじを 1つずつ ひととおり 出してから くみあわせる', () => {
    const b = make('lv1-vowels-4');
    const seen: string[] = [];
    for (let i = 0; i < 10; i++) {
      expect(b.cards).toHaveLength(1);
      seen.push(b.cards[0].prompt.reading);
      for (const id = b.cards[0].id; b.cards[0].id === id; ) b.press(b.nextKeys[0], i * 1000);
    }
    expect(seen.slice(0, 5)).toEqual(['か', 'き', 'く', 'け', 'こ']);
    expect([...seen.slice(5)].sort()).toEqual(['か', 'き', 'く', 'け', 'こ'].sort());
  });

  it('はじめのエリアでは カードは 1まい', () => {
    expect(make('lv1-home-3').cards).toHaveLength(1);
    expect(make('lv1-vowels-2').cards).toHaveLength(1);
  });

  it('よろいは ミスなしの ことばで われる', () => {
    const b = make('lv1-vowels-2'); // 1番目が もこもこヒツジ
    expect(b.enemy.armor).toBe(true);
    const log: BattleEvent[] = [];
    let t = 0;
    log.push(...b.press('q', (t += 100)));
    while (count(log, 'word') < 1) log.push(...b.press(b.nextKeys[0], (t += 100)));
    expect(count(log, 'armorHold')).toBe(1);
    expect(b.enemy.armor).toBe(true);
    while (count(log, 'word') < 2) log.push(...b.press(b.nextKeys[0], (t += 100)));
    expect(count(log, 'armorBreak')).toBe(1);
    expect(b.enemy.armor).toBe(false);
  });

  it('スペースは ゲージが たまるまで 何も起きず、ミスにもならない', () => {
    const b = make('lv1-home-1');
    expect(b.press(' ', 0)).toEqual([]);
    expect(b.misses).toBe(0);
    b.gauge = 100;
    const ev = b.press(' ', 100);
    expect(ev[0].type).toBe('special');
    expect(b.gauge).toBe(0);
  });

  it('ボスは 半分で おおわざ。打ちきると はねかえす・ゆうきで 間に合わないと ハート2つ', () => {
    const run = (block: boolean) => {
      const b = make('lv1-home-6', 'challenge', 3);
      let t = 0;
      const log: BattleEvent[] = [];
      while (!b.bigMove && !b.won) log.push(...b.press(b.nextKeys[0], (t += 300)));
      expect(b.enemy.monster.isBoss).toBe(true);
      expect(b.cards[0].kind).toBe('guard');
      const hearts = b.hearts;
      if (block) {
        while (b.bigMove) log.push(...b.press(b.nextKeys[0], (t += 300)));
        expect(count(log, 'bigMoveBlocked')).toBe(1);
        expect(b.stun).toBeGreaterThan(0);
        expect(b.hearts).toBe(hearts);
      } else {
        log.push(...b.tick(b.attackTotalMs));
        expect(count(log, 'bigMoveHit')).toBe(1);
        expect(b.hearts).toBe(hearts - 2);
      }
    };
    run(true);
    run(false);
  });

  it('はやさは 考えこんだ時間を 4秒までしか数えない。中断も数えない', () => {
    const b = make('lv1-home-1');
    b.press(b.nextKeys[0], 0);
    b.press(b.nextKeys[0], 60_000);
    expect(b.result(false, 'now').activeSec).toBe(4);
    b.resumeFromPause();
    b.press(b.nextKeys[0], 500_000);
    expect(b.result(false, 'now').activeSec).toBe(4);
  });

  it('コンボまもりは 5コンボ以上の ミスを 2回まで 守る', () => {
    const b = make('lv1-home-6', 'practice', 1, 'comp-slime');
    let t = 0;
    for (let i = 0; i < 6; i++) b.press(b.nextKeys[0], (t += 100));
    const combo = b.combo;
    expect(count(b.press('q', (t += 100)), 'guarded')).toBe(1);
    expect(b.combo).toBe(combo);
    b.press('q', (t += 100));
    b.press('q', (t += 100));
    expect(b.combo).toBe(0);
    expect(b.misses).toBe(3);
  });

  it('ミスは「打つべきだったキー」の成績になる', () => {
    const b = make('lv1-home-1');
    const key = b.nextKeys[0];
    b.press('q', 0);
    expect(b.keyEvents).toEqual([{ key, ok: false, ms: null, pressed: 'q' }]);
  });

  it('はやい子にも ゆっくりの子にも、カウンターの チャンスが くる', () => {
    const stage = getStageById('lv2-short-words-6')!;
    for (const speed of [0.6, 1, 1.6]) {
      let counters = 0;
      for (let seed = 1; seed <= 20; seed++) {
        const b = make(stage.id, 'challenge', seed);
        play(b, { msPerKey: 60_000 / (stage.targetKpm * speed), missEvery: 10 });
        counters += b.counters;
      }
      expect(counters / 20, `めやすの ${speed}倍`).toBeGreaterThan(1);
    }
  });
});
