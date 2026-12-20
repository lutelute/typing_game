import React from 'react';
import { getTypingGuide, type TypingState } from '../engine/romaji';

interface PromptTextProps {
  display: string;
  typing: TypingState;
  /** all: ぜんぶ見せる / next: つぎの1文字だけ / none: かくす */
  romaji: 'all' | 'next' | 'none';
  /** いま打っている ことばか（カードを選ぶ前は false） */
  active?: boolean;
}

/** お題：上に ことば、下に ローマ字。打てたところから 色がつく */
export const PromptText: React.FC<PromptTextProps> = ({ display, typing, romaji, active = true }) => {
  const g = getTypingGuide(typing);
  const direct = typing.mode === 'direct';
  const doneLen = g.typedKana.length;
  const nowLen = g.currentKana.length;

  let index = -1;
  const words = display.split(' ').map((word, w) => (
    <span className="word" key={w}>
      {[...word].map((ch) => {
        index += 1;
        const state = index < doneLen ? 'done' : index < doneLen + nowLen && active ? 'now' : '';
        return (
          <span key={index} className={state}>
            {direct ? ch.toUpperCase() : ch}
          </span>
        );
      })}
    </span>
  ));

  // 2まいカードの 小さな わくでも はみ出さないよう、いちばん長い ことばの 文字数を わたす
  const size = {
    '--kana': Math.max(...display.split(' ').map((w) => w.length)),
    '--romaji': display.includes(' ') ? 12 : g.typedRomaji.length + g.remainingRomaji.length,
  } as React.CSSProperties;

  return (
    <div style={size} className={`prompt-text ${direct ? 'is-direct' : ''}`} data-len={display.length > 14 ? 'long' : display.length > 7 ? 'mid' : 'short'}>
      <div className="prompt-kana">{words}</div>
      {!direct && (
        <div className="prompt-romaji" aria-hidden={romaji === 'none'}>
          <span className="done">{g.typedRomaji}</span>
          {romaji === 'none' ? (
            <span className="hidden-romaji">？</span>
          ) : (
            <>
              <span className={active ? 'now' : ''}>{g.remainingRomaji.slice(0, 1)}</span>
              <span>{romaji === 'all' ? g.remainingRomaji.slice(1) : '・'.repeat(Math.min(8, Math.max(0, g.remainingRomaji.length - 1)))}</span>
            </>
          )}
        </div>
      )}
    </div>
  );
};
