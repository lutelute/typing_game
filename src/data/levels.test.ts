import { describe, expect, it } from 'vitest';
import { ADVENTURE_AREAS, ALL_MONSTERS } from './adventure';
import { getNextStage, getStageById, getStagesOfArea, LEVEL_STAGES, WORD_BANK } from './levels';
import { getKeyDefinition } from './keyboard';
import { getDefaultRomaji } from '../engine/romaji';

describe('カリキュラム', () => {
  it('8エリアすべてに ステージがあり、さいごが ボス', () => {
    for (const area of ADVENTURE_AREAS) {
      const stages = getStagesOfArea(area.areaId);
      expect(stages.length).toBeGreaterThanOrEqual(5);
      expect(stages.filter((s) => s.isBoss)).toEqual([stages[stages.length - 1]]);
    }
    expect(new Set(LEVEL_STAGES.map((s) => s.id)).size).toBe(LEVEL_STAGES.length);
  });

  it.each(['kunrei', 'hepburn'] as const)(
    'まだ ならっていない キーを 出さない（%s）',
    (style) => {
      const known = new Set<string>();
      for (const stage of LEVEL_STAGES) {
        stage.newKeys.forEach((k) => known.add(k));
        for (const p of stage.prompts) {
          for (const key of getDefaultRomaji(p.reading, stage.inputMode, style)) {
            expect(known.has(key), `${stage.id}「${p.display}」の ${key}`).toBe(true);
            expect(getKeyDefinition(key)).not.toBeNull();
          }
        }
      }
    }
  );

  it('新しいキーは 出てくるステージで かならず 練習する', () => {
    for (const stage of LEVEL_STAGES) {
      const typed = stage.prompts.map((p) => getDefaultRomaji(p.reading, stage.inputMode, 'kunrei')).join('');
      for (const key of stage.newKeys) expect(typed, `${stage.id} ${key}`).toContain(key);
    }
  });

  it('もじを 1つずつ ならってから、その もじの ことばを 出す', () => {
    // きゃ・しゅ などは 2文字で 1つの おと
    const morae = (text: string) => text.match(/.[ゃゅょ]?/gu) ?? [];
    const known = new Set<string>();
    for (const s of LEVEL_STAGES) {
      if (s.inputMode === 'direct') continue;
      if (s.title === 'ちいさい っ') known.add('っ');
      for (const p of s.sounds) morae(p.reading).forEach((m) => known.add(m));
      for (const p of s.prompts) {
        for (const m of morae(p.reading)) expect(known.has(m), `${s.id}「${p.display}」の ${m}`).toBe(true);
      }
    }
    expect(known.size).toBeGreaterThan(100);
  });

  it('定番の教材と 同じ順番：ゆび → あ〜た行 → はじめての ことば → な〜わ行 → ことば …', () => {
    const order = (title: string) => LEVEL_STAGES.findIndex((s) => s.title === title);
    const firstWord = LEVEL_STAGES.findIndex((s) => s.kind === 'words');
    expect(LEVEL_STAGES[firstWord].title).toBe('はじめての ことば');
    expect(LEVEL_STAGES.slice(0, firstWord).every((s) => s.kind === 'keys' || s.kind === 'letters')).toBe(true);
    const expected = ['中だん ぜんぶ', '上だん ぜんぶ', '下だん ぜんぶ', '3つの だん ぜんぶ', 'あいうえお', 'か行', 'さ行', 'た行', 'はじめての ことば',
      'な行', 'わ・を・ん', 'もりの ことば', 'が行', 'ぱ行', 'みなとの ことば', 'きゃ・しゃ・ちゃ', 'ちいさい ゃゅょ の ことば',
      'ちいさい っ', 'みじかい ぶん'];
    const at = expected.map(order);
    expect(at).not.toContain(-1);
    expect(at).toEqual([...at].sort((x, y) => x - y));
  });

  it('はやさの めやすは 1分10文字から はじめて、エリアごとに 上がる。合格は もじ 90%・ことば 80%', () => {
    expect(getStageById('lv1-vowels-1')!.targetKpm).toBeLessThanOrEqual(12);
    const romaji = LEVEL_STAGES.filter((s) => s.inputMode === 'romaji');
    romaji.forEach((s, i) => i > 0 && expect(s.targetKpm, s.id).toBeGreaterThanOrEqual(romaji[i - 1].targetKpm - 2));
    for (const s of LEVEL_STAGES) {
      if (s.kind === 'letters') expect(s.passAccuracy).toBe(90);
      if (s.kind === 'words') expect(s.passAccuracy).toBe(80);
      expect(s.newKeys.length, s.id).toBeLessThanOrEqual(3);
    }
  });

  it('キーは 中だん → 上だん → 下だんの 順で、1ステージに 左右 おなじ指を ならう', () => {
    const lessons = LEVEL_STAGES.filter((s) => s.kind === 'keys' && s.newKeys.length > 0);
    const rows = lessons.map((s) => s.newKeys.map((k) => getKeyDefinition(k)!.row));
    rows.forEach((r, i) => expect(new Set(r).size, lessons[i].id).toBe(1));
    expect([...new Set(rows.flat())]).toEqual(['home', 'top', 'bottom']);
    for (const s of lessons) {
      if (s.newKeys.length !== 2) continue;
      const [a, b] = s.newKeys.map((k) => getKeyDefinition(k)!.finger.split('-')[1]);
      expect(a, s.id).toBe(b);
    }
    // 26もじと ; を ぜんぶ ならってから ローマ字へ
    expect(lessons.flatMap((s) => s.newKeys).sort().join('')).toBe(';abcdefghijklmnopqrstuvwxyz');
    // ならう前の キーは 出てこない
    const known = new Set<string>();
    for (const s of LEVEL_STAGES.filter((x) => x.kind === 'keys')) {
      s.newKeys.forEach((k) => known.add(k));
      for (const p of s.prompts) for (const c of p.reading) expect(known.has(c), `${s.id} ${p.reading}`).toBe(true);
    }
  });

  it('お題は 1ステージに 8こ以上で、重ならない', () => {
    for (const s of LEVEL_STAGES) {
      expect(s.prompts.length, s.id).toBeGreaterThanOrEqual(8);
      expect(new Set(s.prompts.map((p) => p.reading)).size, s.id).toBe(s.prompts.length);
    }
    expect(WORD_BANK.length).toBeGreaterThan(150);
  });

  it('旧版の ステージ ID を読みかえる・つぎのステージを返す', () => {
    expect(getStageById('lv1-home')?.id).toBe('lv1-home-1');
    expect(getStageById('lv6-master-5')?.isBoss).toBe(true);
    expect(getStageById('nothing')).toBeNull();
    expect(getNextStage('lv1-home-6')?.id).toBe('lv1-rows-1');
    expect(getNextStage('lv6-master-5')).toBeNull();
  });

  it('モンスターの ID は 重ならない', () => {
    expect(new Set(ALL_MONSTERS.map((m) => m.id)).size).toBe(32);
  });
});
