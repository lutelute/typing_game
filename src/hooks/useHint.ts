import { useEffect, useState } from 'react';
import type { GuideMode } from '../types/game';
import { growthOf, hintDelayMs, type KeyStats } from '../engine/keyStats';

/** ヒントなしの設定でも、これだけ まちがえたら 教える */
const RESCUE_MISSES = 2;
const HIDER_KEY_DELAY = 1800;
const HIDER_ROMAJI_DELAY = 2600;
const OFF_ROMAJI_DELAY = 5000;

interface HintInput {
  nextKeys: string[];
  stats: KeyStats;
  mode: GuideMode;
  /** お題ごとに変わる しるし */
  wordId: number | string;
  /** 1打ごとに変わる番号（入るたびに 数えなおす） */
  step: number;
  /** この文字で まちがえた回数 */
  misses: number;
  /** ローマ字を かくす敵が 前にいる */
  hider?: boolean;
}

/**
 * ヒントを出す タイミング。
 * 「そだつと へる」では、よく育ったキーほど おそく光り、まず自分で 思い出す時間を つくる。
 * まちがえたら すぐに 正しいキーを教える。
 */
export function useHint(input: HintInput): { keys: string[]; romaji: boolean } {
  const { nextKeys, stats, mode, wordId, step, misses, hider = false } = input;

  let keyDelay = 0;
  if (mode === 'off') keyDelay = misses >= RESCUE_MISSES ? 0 : Infinity;
  else if (mode === 'auto' && misses === 0) {
    keyDelay = Math.max(
      hider ? HIDER_KEY_DELAY : 0,
      ...nextKeys.map((k) => hintDelayMs(growthOf(stats, k)))
    );
  }
  let romajiDelay = 0;
  if (misses === 0) {
    if (mode === 'off') romajiDelay = OFF_ROMAJI_DELAY;
    else if (hider) romajiDelay = HIDER_ROMAJI_DELAY;
  }

  const keyId = `${wordId}:${step}`;
  const [shownKey, setShownKey] = useState('');
  const [shownRomaji, setShownRomaji] = useState('');

  useEffect(() => {
    if (keyDelay === Infinity) return;
    const t = window.setTimeout(() => setShownKey(keyId), keyDelay);
    return () => window.clearTimeout(t);
  }, [keyId, keyDelay]);

  // ローマ字は、つまったときに出し、その ことばが 終わるまで 出しておく
  useEffect(() => {
    const t = window.setTimeout(() => setShownRomaji(String(wordId)), romajiDelay);
    return () => window.clearTimeout(t);
  }, [keyId, wordId, romajiDelay]);

  return {
    keys: keyDelay === 0 || shownKey === keyId ? nextKeys : [],
    romaji: romajiDelay === 0 || shownRomaji === String(wordId),
  };
}
