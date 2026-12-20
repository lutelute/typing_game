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

  it('てんてん・っ・ゃゅょ は ならう前の ステージに 出てこない', () => {
    const before = (areaId: string, step: number) => {
      const idx = LEVEL_STAGES.findIndex((s) => s.areaId === areaId && s.step === step);
      return LEVEL_STAGES.slice(0, idx).filter((s) => s.inputMode === 'romaji');
    };
    const check = (areaId: string, step: number, re: RegExp) => {
      for (const s of before(areaId, step)) {
        for (const p of s.prompts) expect(p.reading, s.id).not.toMatch(re);
      }
    };
    check('lv3-animals-food', 1, /[がぎぐげござじずぜぞ]/);
    check('lv3-animals-food', 2, /[だぢづでどばびぶべぼ]/);
    check('lv3-animals-food', 3, /[ぱぴぷぺぽ]/);
    check('lv3-animals-food', 4, /[んー]/);
    check('lv4-small-kana', 1, /っ/);
    check('lv4-small-kana', 2, /[ゃゅょ]/);
  });

  it('お題は 1ステージに 8こ以上で、重ならない', () => {
    for (const s of LEVEL_STAGES) {
      expect(s.prompts.length, s.id).toBeGreaterThanOrEqual(8);
      expect(new Set(s.prompts.map((p) => p.reading)).size, s.id).toBe(s.prompts.length);
    }
    expect(WORD_BANK.length).toBeGreaterThan(200);
  });

  it('旧版の ステージ ID を読みかえる・つぎのステージを返す', () => {
    expect(getStageById('lv1-home')?.id).toBe('lv1-home-1');
    expect(getStageById('lv6-master-5')?.isBoss).toBe(true);
    expect(getStageById('nothing')).toBeNull();
    expect(getNextStage('lv1-home-5')?.id).toBe('lv1-rows-1');
    expect(getNextStage('lv6-master-5')).toBeNull();
  });

  it('モンスターの ID は 重ならない', () => {
    expect(new Set(ALL_MONSTERS.map((m) => m.id)).size).toBe(32);
  });
});
