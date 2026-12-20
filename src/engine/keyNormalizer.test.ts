import { describe, expect, it } from 'vitest';
import { normalizeKeyboardInput } from './keyNormalizer';

describe('iPadOS Safari keyboard normalizer', () => {
  it('normalizes standard ASCII keys and prevents default', () => {
    expect(normalizeKeyboardInput({ key: 'F', code: 'KeyF' })).toEqual({
      char: 'f',
      imeDetected: false,
      shouldPreventDefault: true,
    });
  });

  it('normalizes Space variants and always prevents default scroll/button activation', () => {
    expect(normalizeKeyboardInput({ key: ' ', code: 'Space' })).toEqual({
      char: ' ',
      imeDetected: false,
      shouldPreventDefault: true,
    });
    expect(normalizeKeyboardInput({ key: 'Spacebar', code: 'Space' })).toEqual({
      char: ' ',
      imeDetected: false,
      shouldPreventDefault: true,
    });
    expect(normalizeKeyboardInput({ key: '　', code: 'Space' })).toEqual({
      char: ' ',
      imeDetected: true,
      shouldPreventDefault: true,
    });
  });

  it('normalizes Japanese chōonpu, fullwidth minus, and iPad smart dashes to "-"', () => {
    for (const key of ['ー', '－', '–', '—']) {
      const res = normalizeKeyboardInput({ key, code: '' });
      expect(res.char).toBe('-');
      expect(res.shouldPreventDefault).toBe(true);
    }
  });

  it('handles IME Process / Unidentified and fullwidth alphabet via code fallback', () => {
    expect(
      normalizeKeyboardInput({ key: 'Process', code: 'KeyA', isComposing: true })
    ).toEqual({
      char: 'a',
      imeDetected: true,
      shouldPreventDefault: true,
    });

    expect(
      normalizeKeyboardInput({ key: 'Unidentified', code: 'Minus' })
    ).toEqual({
      char: '-',
      imeDetected: true,
      shouldPreventDefault: true,
    });

    expect(normalizeKeyboardInput({ key: 'Ｆ', code: '' })).toEqual({
      char: 'f',
      imeDetected: true,
      shouldPreventDefault: true,
    });
  });

  it('ignores key repeat to avoid accidental rapid misses by kids', () => {
    expect(
      normalizeKeyboardInput({ key: 'a', code: 'KeyA', repeat: true })
    ).toEqual({
      char: null,
      imeDetected: false,
      shouldPreventDefault: false,
    });
    expect(
      normalizeKeyboardInput({ key: ' ', code: 'Space', repeat: true })
    ).toEqual({
      char: null,
      imeDetected: false,
      shouldPreventDefault: true,
    });
  });

  it('blocks browser shortcuts only when modifier keys are absent', () => {
    expect(
      normalizeKeyboardInput({ key: 'r', code: 'KeyR', metaKey: true })
    ).toEqual({
      char: null,
      imeDetected: false,
      shouldPreventDefault: false,
    });
  });
});
