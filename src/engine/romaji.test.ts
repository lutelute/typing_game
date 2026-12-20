import { describe, expect, it } from 'vitest';
import {
  createTypingState,
  getDefaultRomaji,
  getTypingGuide,
  processKeyInput,
} from './romaji';
import { LEVEL_STAGES } from '../data/levels';

function typeString(
  reading: string,
  input: string,
  mode: 'direct' | 'romaji' = 'romaji',
  style: 'kunrei' | 'hepburn' = 'kunrei'
) {
  let state = createTypingState(reading, mode, style);
  const acceptedFlags: boolean[] = [];

  for (const ch of input) {
    const res = processKeyInput(state, ch);
    acceptedFlags.push(res.accepted);
    state = res.nextState;
  }
  return { state, acceptedFlags };
}

describe('romaji engine', () => {
  it('supports direct mode (home position keys)', () => {
    const { state, acceptedFlags } = typeString('fdsa', 'FDSA', 'direct');
    expect(acceptedFlags.every(Boolean)).toBe(true);
    expect(state.isComplete).toBe(true);
    expect(state.completedRomaji).toBe('fdsa');
  });

  it('rejects wrong keys without corrupting state', () => {
    let state = createTypingState('ねこ', 'romaji', 'kunrei');
    const miss = processKeyInput(state, 'x');
    expect(miss.accepted).toBe(false);
    expect(miss.nextState).toEqual(state);

    for (const ch of 'neko') {
      const res = processKeyInput(state, ch);
      expect(res.accepted).toBe(true);
      state = res.nextState;
    }
    expect(state.isComplete).toBe(true);
  });

  it('accepts both kunrei and hepburn regardless of display style', () => {
    // 訓令式設定でもヘボン式入力 OK
    const r1 = typeString('しんかんせん', 'shinkansenn', 'romaji', 'kunrei');
    expect(r1.acceptedFlags.every(Boolean)).toBe(true);
    expect(r1.state.isComplete).toBe(true);

    // ヘボン式設定でも訓令式入力 OK
    const r2 = typeString('しんかんせん', 'sinkannsenn', 'romaji', 'hepburn');
    expect(r2.acceptedFlags.every(Boolean)).toBe(true);
    expect(r2.state.isComplete).toBe(true);

    // ち・つ・ふ・じの揺れ
    expect(typeString('ちつふじ', 'tituhuzi', 'romaji', 'hepburn').state.isComplete).toBe(true);
    expect(typeString('ちつふじ', 'chitsufuji', 'romaji', 'kunrei').state.isComplete).toBe(true);
  });

  it('dynamically updates guide when user types alternate spelling mid-chunk', () => {
    let state = createTypingState('しゃぼんだま', 'romaji', 'kunrei');
    expect(getTypingGuide(state).remainingRomaji).toBe('syabondama');

    // 訓令式ガイド(sy...)が出ているのに 's' -> 'h' と打つと 'a' に切り替わる
    state = processKeyInput(state, 's').nextState;
    state = processKeyInput(state, 'h').nextState;
    expect(getTypingGuide(state).nextKey).toBe('a');
    expect(getTypingGuide(state).remainingRomaji).toBe('abondama');
  });

  it('handles sokuon (っ) via doubled consonant and ltu/xtu', () => {
    expect(typeString('きって', 'kitte').state.isComplete).toBe(true);
    expect(typeString('きって', 'kiltute').state.isComplete).toBe(true);
    expect(typeString('きって', 'kixtute').state.isComplete).toBe(true);
    expect(typeString('さっかー', 'sakka-').state.isComplete).toBe(true);
    expect(typeString('まっちゃ', 'mattya').state.isComplete).toBe(true);
    expect(typeString('まっちゃ', 'maccha').state.isComplete).toBe(true);
  });

  it('handles hatsuon (ん) properly before consonants, vowels, n/y, and word end', () => {
    // 子音前: 単体 n でも nn でもOK
    expect(typeString('りんご', 'ringo').state.isComplete).toBe(true);
    expect(typeString('りんご', 'rinngo').state.isComplete).toBe(true);

    // 末尾: nn が必要（単体 n では終わらない）
    const endSingleN = typeString('みかん', 'mikan');
    expect(endSingleN.state.isComplete).toBe(false);
    expect(getTypingGuide(endSingleN.state).nextKey).toBe('n');
    const endDoubleN = processKeyInput(endSingleN.state, 'n');
    expect(endDoubleN.accepted).toBe(true);
    expect(endDoubleN.wordCompleted).toBe(true);

    // な行前: みんな → minnna (n が3つ必要)
    expect(typeString('みんな', 'minna').state.isComplete).toBe(false);
    expect(typeString('みんな', 'minnna').state.isComplete).toBe(true);

    // 母音前: かんい → kanni
    expect(typeString('かんい', 'kani').state.isComplete).toBe(false);
    expect(typeString('かんい', 'kanni').state.isComplete).toBe(true);
  });

  it('handles yooon (拗音) both combined and split (si + lya)', () => {
    expect(typeString('きょうりゅう', 'kyouryuu').state.isComplete).toBe(true);
    expect(typeString('ちょこれーと', 'tyokore-to').state.isComplete).toBe(true);
    expect(typeString('ちょこれーと', 'chokore-to').state.isComplete).toBe(true);
    expect(typeString('にんじゃ', 'ninzya').state.isComplete).toBe(true);
    expect(typeString('にんじゃ', 'ninja').state.isComplete).toBe(true);
    expect(typeString('しゃ', 'silya').state.isComplete).toBe(true);
  });

  it('can complete every single prompt in LEVEL_STAGES using default guide in both styles', () => {
    for (const stage of LEVEL_STAGES) {
      for (const prompt of stage.prompts) {
        for (const style of ['kunrei', 'hepburn'] as const) {
          const defaultRomaji = getDefaultRomaji(
            prompt.reading,
            stage.inputMode,
            style
          );
          expect(defaultRomaji.length).toBeGreaterThan(0);
          const { state, acceptedFlags } = typeString(
            prompt.reading,
            defaultRomaji,
            stage.inputMode,
            style
          );
          expect(acceptedFlags.every(Boolean)).toBe(true);
          expect(state.isComplete).toBe(true);
        }
      }
    }
  });
});
