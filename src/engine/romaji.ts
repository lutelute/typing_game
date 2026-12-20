import type { InputMode, RomajiStyle } from '../types/game';

/**
 * ひらがな1文字・2文字のローマ字候補テーブル
 * 配列の先頭がデフォルト優先候補（styleに応じて順序を調整）
 */
interface KanaEntry {
  kunrei: string[];
  hepburn: string[];
}

const YOOON_MAP: Record<string, KanaEntry> = {
  きゃ: { kunrei: ['kya', 'kilya', 'kixya'], hepburn: ['kya', 'kilya', 'kixya'] },
  きゅ: { kunrei: ['kyu', 'kilyu', 'kixyu'], hepburn: ['kyu', 'kilyu', 'kixyu'] },
  きょ: { kunrei: ['kyo', 'kilyo', 'kixyo'], hepburn: ['kyo', 'kilyo', 'kixyo'] },
  しゃ: { kunrei: ['sya', 'sha', 'silya', 'sixya'], hepburn: ['sha', 'sya', 'shilya', 'shixya'] },
  しゅ: { kunrei: ['syu', 'shu', 'silyu', 'sixyu'], hepburn: ['shu', 'syu', 'shilyu', 'shixyu'] },
  しょ: { kunrei: ['syo', 'sho', 'silyo', 'sixyo'], hepburn: ['sho', 'syo', 'shilyo', 'shixyo'] },
  ちゃ: { kunrei: ['tya', 'cha', 'cya'], hepburn: ['cha', 'tya', 'cya'] },
  ちゅ: { kunrei: ['tyu', 'chu', 'cyu'], hepburn: ['chu', 'tyu', 'cyu'] },
  ちょ: { kunrei: ['tyo', 'cho', 'cyo'], hepburn: ['cho', 'tyo', 'cyo'] },
  にゃ: { kunrei: ['nya'], hepburn: ['nya'] },
  にゅ: { kunrei: ['nyu'], hepburn: ['nyu'] },
  にょ: { kunrei: ['nyo'], hepburn: ['nyo'] },
  ひゃ: { kunrei: ['hya'], hepburn: ['hya'] },
  ひゅ: { kunrei: ['hyu'], hepburn: ['hyu'] },
  ひょ: { kunrei: ['hyo'], hepburn: ['hyo'] },
  みゃ: { kunrei: ['mya'], hepburn: ['mya'] },
  みゅ: { kunrei: ['myu'], hepburn: ['myu'] },
  みょ: { kunrei: ['myo'], hepburn: ['myo'] },
  りゃ: { kunrei: ['rya'], hepburn: ['rya'] },
  りゅ: { kunrei: ['ryu'], hepburn: ['ryu'] },
  りょ: { kunrei: ['ryo'], hepburn: ['ryo'] },
  ぎゃ: { kunrei: ['gya'], hepburn: ['gya'] },
  ぎゅ: { kunrei: ['gyu'], hepburn: ['gyu'] },
  ぎょ: { kunrei: ['gyo'], hepburn: ['gyo'] },
  じゃ: { kunrei: ['zya', 'ja', 'jya'], hepburn: ['ja', 'zya', 'jya'] },
  じゅ: { kunrei: ['zyu', 'ju', 'jyu'], hepburn: ['ju', 'zyu', 'jyu'] },
  じょ: { kunrei: ['zyo', 'jo', 'jyo'], hepburn: ['jo', 'zyo', 'jyo'] },
  ぢゃ: { kunrei: ['dya'], hepburn: ['dya'] },
  ぢゅ: { kunrei: ['dyu'], hepburn: ['dyu'] },
  ぢょ: { kunrei: ['dyo'], hepburn: ['dyo'] },
  びゃ: { kunrei: ['bya'], hepburn: ['bya'] },
  びゅ: { kunrei: ['byu'], hepburn: ['byu'] },
  びょ: { kunrei: ['byo'], hepburn: ['byo'] },
  ぴゃ: { kunrei: ['pya'], hepburn: ['pya'] },
  ぴゅ: { kunrei: ['pyu'], hepburn: ['pyu'] },
  ぴょ: { kunrei: ['pyo'], hepburn: ['pyo'] },
  // 外来語系
  ふぁ: { kunrei: ['fa', 'hula', 'huxa'], hepburn: ['fa', 'fula', 'fuxa'] },
  ふぃ: { kunrei: ['fi', 'huli', 'huxi'], hepburn: ['fi', 'fuli', 'fuxi'] },
  ふぇ: { kunrei: ['fe', 'hule', 'huxe'], hepburn: ['fe', 'fule', 'fuxe'] },
  ふぉ: { kunrei: ['fo', 'hulo', 'huxo'], hepburn: ['fo', 'fulo', 'fuxo'] },
  てぃ: { kunrei: ['thi', 'teli', 'texi'], hepburn: ['thi', 'teli', 'texi'] },
  でぃ: { kunrei: ['dhi', 'deli', 'dexi'], hepburn: ['dhi', 'deli', 'dexi'] },
  ちぇ: { kunrei: ['che', 'tye', 'cye'], hepburn: ['che', 'tye', 'cye'] },
  しぇ: { kunrei: ['sye', 'she'], hepburn: ['she', 'sye'] },
  じぇ: { kunrei: ['zye', 'je', 'jye'], hepburn: ['je', 'zye', 'jye'] },
  うぃ: { kunrei: ['wi', 'whi'], hepburn: ['wi', 'whi'] },
  うぇ: { kunrei: ['we', 'whe'], hepburn: ['we', 'whe'] },
  うぉ: { kunrei: ['who'], hepburn: ['who'] },
  つぁ: { kunrei: ['tsa'], hepburn: ['tsa'] },
  つぃ: { kunrei: ['tsi'], hepburn: ['tsi'] },
  つぇ: { kunrei: ['tse'], hepburn: ['tse'] },
  つぉ: { kunrei: ['tso'], hepburn: ['tso'] },
};

const SINGLE_KANA_MAP: Record<string, KanaEntry> = {
  あ: { kunrei: ['a'], hepburn: ['a'] },
  い: { kunrei: ['i', 'yi'], hepburn: ['i', 'yi'] },
  う: { kunrei: ['u', 'wu', 'whu'], hepburn: ['u', 'wu', 'whu'] },
  え: { kunrei: ['e'], hepburn: ['e'] },
  お: { kunrei: ['o'], hepburn: ['o'] },

  か: { kunrei: ['ka', 'ca'], hepburn: ['ka', 'ca'] },
  き: { kunrei: ['ki'], hepburn: ['ki'] },
  く: { kunrei: ['ku', 'cu', 'qu'], hepburn: ['ku', 'cu', 'qu'] },
  け: { kunrei: ['ke'], hepburn: ['ke'] },
  こ: { kunrei: ['ko', 'co'], hepburn: ['ko', 'co'] },

  さ: { kunrei: ['sa'], hepburn: ['sa'] },
  し: { kunrei: ['si', 'shi', 'ci'], hepburn: ['shi', 'si', 'ci'] },
  す: { kunrei: ['su'], hepburn: ['su'] },
  せ: { kunrei: ['se', 'ce'], hepburn: ['se', 'ce'] },
  そ: { kunrei: ['so'], hepburn: ['so'] },

  た: { kunrei: ['ta'], hepburn: ['ta'] },
  ち: { kunrei: ['ti', 'chi'], hepburn: ['chi', 'ti'] },
  つ: { kunrei: ['tu', 'tsu'], hepburn: ['tsu', 'tu'] },
  て: { kunrei: ['te'], hepburn: ['te'] },
  と: { kunrei: ['to'], hepburn: ['to'] },

  な: { kunrei: ['na'], hepburn: ['na'] },
  に: { kunrei: ['ni'], hepburn: ['ni'] },
  ぬ: { kunrei: ['nu'], hepburn: ['nu'] },
  ね: { kunrei: ['ne'], hepburn: ['ne'] },
  の: { kunrei: ['no'], hepburn: ['no'] },

  は: { kunrei: ['ha'], hepburn: ['ha'] },
  ひ: { kunrei: ['hi'], hepburn: ['hi'] },
  ふ: { kunrei: ['hu', 'fu'], hepburn: ['fu', 'hu'] },
  へ: { kunrei: ['he'], hepburn: ['he'] },
  ほ: { kunrei: ['ho'], hepburn: ['ho'] },

  ま: { kunrei: ['ma'], hepburn: ['ma'] },
  み: { kunrei: ['mi'], hepburn: ['mi'] },
  む: { kunrei: ['mu'], hepburn: ['mu'] },
  め: { kunrei: ['me'], hepburn: ['me'] },
  も: { kunrei: ['mo'], hepburn: ['mo'] },

  や: { kunrei: ['ya'], hepburn: ['ya'] },
  ゆ: { kunrei: ['yu'], hepburn: ['yu'] },
  よ: { kunrei: ['yo'], hepburn: ['yo'] },

  ら: { kunrei: ['ra'], hepburn: ['ra'] },
  り: { kunrei: ['ri'], hepburn: ['ri'] },
  る: { kunrei: ['ru'], hepburn: ['ru'] },
  れ: { kunrei: ['re'], hepburn: ['re'] },
  ろ: { kunrei: ['ro'], hepburn: ['ro'] },

  わ: { kunrei: ['wa'], hepburn: ['wa'] },
  を: { kunrei: ['wo'], hepburn: ['wo'] },
  ん: { kunrei: ['nn', 'xn', "n'"], hepburn: ['nn', 'xn', "n'"] },

  が: { kunrei: ['ga'], hepburn: ['ga'] },
  ぎ: { kunrei: ['gi'], hepburn: ['gi'] },
  ぐ: { kunrei: ['gu'], hepburn: ['gu'] },
  げ: { kunrei: ['ge'], hepburn: ['ge'] },
  ご: { kunrei: ['go'], hepburn: ['go'] },

  ざ: { kunrei: ['za'], hepburn: ['za'] },
  じ: { kunrei: ['zi', 'ji'], hepburn: ['ji', 'zi'] },
  ず: { kunrei: ['zu'], hepburn: ['zu'] },
  ぜ: { kunrei: ['ze'], hepburn: ['ze'] },
  ぞ: { kunrei: ['zo'], hepburn: ['zo'] },

  だ: { kunrei: ['da'], hepburn: ['da'] },
  ぢ: { kunrei: ['di'], hepburn: ['di'] },
  づ: { kunrei: ['du', 'dzu'], hepburn: ['du', 'dzu'] },
  で: { kunrei: ['de'], hepburn: ['de'] },
  ど: { kunrei: ['do'], hepburn: ['do'] },

  ば: { kunrei: ['ba'], hepburn: ['ba'] },
  び: { kunrei: ['bi'], hepburn: ['bi'] },
  ぶ: { kunrei: ['bu'], hepburn: ['bu'] },
  べ: { kunrei: ['be'], hepburn: ['be'] },
  ぼ: { kunrei: ['bo'], hepburn: ['bo'] },

  ぱ: { kunrei: ['pa'], hepburn: ['pa'] },
  ぴ: { kunrei: ['pi'], hepburn: ['pi'] },
  ぷ: { kunrei: ['pu'], hepburn: ['pu'] },
  ぺ: { kunrei: ['pe'], hepburn: ['pe'] },
  ぽ: { kunrei: ['po'], hepburn: ['po'] },

  ぁ: { kunrei: ['la', 'xa'], hepburn: ['la', 'xa'] },
  ぃ: { kunrei: ['li', 'xi'], hepburn: ['li', 'xi'] },
  ぅ: { kunrei: ['lu', 'xu'], hepburn: ['lu', 'xu'] },
  ぇ: { kunrei: ['le', 'xe'], hepburn: ['le', 'xe'] },
  ぉ: { kunrei: ['lo', 'xo'], hepburn: ['lo', 'xo'] },
  ゃ: { kunrei: ['lya', 'xya'], hepburn: ['lya', 'xya'] },
  ゅ: { kunrei: ['lyu', 'xyu'], hepburn: ['lyu', 'xyu'] },
  ょ: { kunrei: ['lyo', 'xyo'], hepburn: ['lyo', 'xyo'] },
  っ: { kunrei: ['ltu', 'xtu', 'ltsu', 'xtsu'], hepburn: ['ltsu', 'xtsu', 'ltu', 'xtu'] },

  ー: { kunrei: ['-'], hepburn: ['-'] },
  '、': { kunrei: [','], hepburn: [','] },
  '。': { kunrei: ['.'], hepburn: ['.'] },
  ' ': { kunrei: [' '], hepburn: [' '] },
};

const DOUBLE_CONSONANTS = new Set([
  'b', 'c', 'd', 'f', 'g', 'h', 'j', 'k', 'm', 'p', 'q', 'r', 's', 't', 'v', 'w', 'x', 'y', 'z',
]);

/** 「ん」の直後に来るとき単体 'n' では確定できない文字（母音・や行・な行・ん） */
const N_MUST_DOUBLE_NEXT = new Set([
  'あ', 'い', 'う', 'え', 'お',
  'ぁ', 'ぃ', 'ぅ', 'ぇ', 'ぉ',
  'や', 'ゆ', 'よ', 'ゃ', 'ゅ', 'ょ',
  'な', 'に', 'ぬ', 'ね', 'の',
  'ん', 'ー', ' ',
]);

export interface RomajiCandidate {
  romaji: string;
  consumeCount: number;
}

export interface TypingState {
  mode: InputMode;
  reading: string;
  style: RomajiStyle;
  kanaIndex: number;
  pendingBuffer: string;
  completedRomaji: string;
  isComplete: boolean;
}

export interface KeyInputResult {
  nextState: TypingState;
  accepted: boolean;
  wordCompleted: boolean;
  /** この入力でかな文字が1つ以上確定したか */
  kanaAdvanced: boolean;
}

function getEntryList(entry: KanaEntry, style: RomajiStyle): string[] {
  return style === 'kunrei' ? entry.kunrei : entry.hepburn;
}

/**
 * 指定位置から直接マッチする基本候補（拗音2文字 + 1文字）
 * 「っ」「ん」の連結展開は呼び出し側で行う
 */
function getBaseCandidates(
  reading: string,
  index: number,
  style: RomajiStyle
): RomajiCandidate[] {
  const result: RomajiCandidate[] = [];
  if (index >= reading.length) return result;

  // 2文字の拗音・外来語
  if (index + 1 < reading.length) {
    const pair = reading.slice(index, index + 2);
    const pairEntry = YOOON_MAP[pair];
    if (pairEntry) {
      for (const r of getEntryList(pairEntry, style)) {
        result.push({ romaji: r, consumeCount: 2 });
      }
    }
  }

  // 1文字
  const ch = reading[index];
  const singleEntry = SINGLE_KANA_MAP[ch];
  if (singleEntry) {
    for (const r of getEntryList(singleEntry, style)) {
      result.push({ romaji: r, consumeCount: 1 });
    }
  } else {
    // アルファベットや数字・記号がそのまま含まれる場合
    result.push({ romaji: ch.toLowerCase(), consumeCount: 1 });
  }

  return result;
}

/**
 * 指定位置で有効な全ローマ字候補を優先度順で返す
 */
export function getCandidatesAt(
  reading: string,
  index: number,
  style: RomajiStyle
): RomajiCandidate[] {
  if (index >= reading.length) return [];

  const ch = reading[index];
  const result: RomajiCandidate[] = [];
  const seen = new Set<string>();

  const pushUnique = (romaji: string, consumeCount: number) => {
    const key = `${romaji}:${consumeCount}`;
    if (!seen.has(key)) {
      seen.add(key);
      result.push({ romaji, consumeCount });
    }
  };

  // 促音「っ」: 次の文字の先頭子音を重ねるパターンを優先
  if (ch === 'っ' && index + 1 < reading.length) {
    const nextCandidates = getBaseCandidates(reading, index + 1, style);
    for (const next of nextCandidates) {
      const firstChar = next.romaji[0];
      if (firstChar && DOUBLE_CONSONANTS.has(firstChar)) {
        pushUnique(firstChar + next.romaji, 1 + next.consumeCount);
      }
    }
    // 単体入力 (ltu, xtu, ltsu, xtsu) も常に受け入れる
    for (const base of getBaseCandidates(reading, index, style)) {
      pushUnique(base.romaji, base.consumeCount);
    }
    return result;
  }

  // 撥音「ん」: 次が母音/な行/や行/末尾でない場合、単体 'n' + 次の候補 も許可
  if (ch === 'ん') {
    const nextCh = reading[index + 1];
    if (nextCh && !N_MUST_DOUBLE_NEXT.has(nextCh)) {
      // 次が 'っ' の場合も含め、1段展開した候補を結合
      const nextCandidates =
        nextCh === 'っ'
          ? getCandidatesAt(reading, index + 1, style)
          : getBaseCandidates(reading, index + 1, style);

      for (const next of nextCandidates) {
        if (next.romaji[0] !== 'n' && next.romaji[0] !== 'y') {
          pushUnique('n' + next.romaji, 1 + next.consumeCount);
        }
      }
    }
    // nn / xn / n' は常に許可（末尾や母音前では最優先になる）
    for (const base of getBaseCandidates(reading, index, style)) {
      pushUnique(base.romaji, base.consumeCount);
    }
    return result;
  }

  // 通常文字
  for (const base of getBaseCandidates(reading, index, style)) {
    pushUnique(base.romaji, base.consumeCount);
  }
  return result;
}

/**
 * 新しい問題のタイピング状態を生成する
 */
export function createTypingState(
  reading: string,
  mode: InputMode,
  style: RomajiStyle
): TypingState {
  const normalized = mode === 'direct' ? reading.toLowerCase() : reading;
  return {
    mode,
    reading: normalized,
    style,
    kanaIndex: 0,
    pendingBuffer: '',
    completedRomaji: '',
    isComplete: normalized.length === 0,
  };
}

/**
 * 設定（訓令式/ヘボン式）を切り替えても進行中の入力を壊さずに反映する
 */
export function updateTypingStyle(
  state: TypingState,
  style: RomajiStyle
): TypingState {
  if (state.style === style) return state;
  return { ...state, style };
}

/**
 * 1キー入力を処理して次の状態を返す
 */
export function processKeyInput(
  state: TypingState,
  rawKey: string
): KeyInputResult {
  if (state.isComplete || rawKey.length !== 1) {
    return {
      nextState: state,
      accepted: false,
      wordCompleted: state.isComplete,
      kanaAdvanced: false,
    };
  }

  const key = rawKey.toLowerCase();

  // Directモード（ホームポジションやアルファベット1文字練習）
  if (state.mode === 'direct') {
    const expected = state.reading[state.kanaIndex];
    if (key === expected) {
      const nextIndex = state.kanaIndex + 1;
      const done = nextIndex >= state.reading.length;
      return {
        nextState: {
          ...state,
          kanaIndex: nextIndex,
          completedRomaji: state.completedRomaji + key,
          isComplete: done,
        },
        accepted: true,
        wordCompleted: done,
        kanaAdvanced: true,
      };
    }
    return {
      nextState: state,
      accepted: false,
      wordCompleted: false,
      kanaAdvanced: false,
    };
  }

  // Romajiモード
  const candidates = getCandidatesAt(state.reading, state.kanaIndex, state.style);
  const nextBuffer = state.pendingBuffer + key;

  // 完全一致する候補があれば確定！
  const exact = candidates.find((c) => c.romaji === nextBuffer);
  if (exact) {
    const nextKanaIndex = state.kanaIndex + exact.consumeCount;
    const done = nextKanaIndex >= state.reading.length;
    return {
      nextState: {
        ...state,
        kanaIndex: nextKanaIndex,
        pendingBuffer: '',
        completedRomaji: state.completedRomaji + nextBuffer,
        isComplete: done,
      },
      accepted: true,
      wordCompleted: done,
      kanaAdvanced: true,
    };
  }

  // 前方一致する候補があれば入力途中として受理！
  const hasPrefix = candidates.some((c) => c.romaji.startsWith(nextBuffer));
  if (hasPrefix) {
    return {
      nextState: {
        ...state,
        pendingBuffer: nextBuffer,
      },
      accepted: true,
      wordCompleted: false,
      kanaAdvanced: false,
    };
  }

  // どの候補にも一致しない → ミス
  return {
    nextState: state,
    accepted: false,
    wordCompleted: false,
    kanaAdvanced: false,
  };
}

/**
 * 画面表示用: すでに打ったローマ字・残りのローマ字・次に押すべきキーを返す
 */
export interface TypingGuideView {
  typedRomaji: string;
  remainingRomaji: string;
  nextKey: string | null;
  typedKana: string;
  currentKana: string;
  remainingKana: string;
}

export function getTypingGuide(state: TypingState): TypingGuideView {
  if (state.isComplete) {
    return {
      typedRomaji: state.completedRomaji,
      remainingRomaji: '',
      nextKey: null,
      typedKana: state.reading,
      currentKana: '',
      remainingKana: '',
    };
  }

  if (state.mode === 'direct') {
    const remaining = state.reading.slice(state.kanaIndex);
    return {
      typedRomaji: state.completedRomaji,
      remainingRomaji: remaining,
      nextKey: remaining[0] ?? null,
      typedKana: state.reading.slice(0, state.kanaIndex),
      currentKana: remaining[0] ?? '',
      remainingKana: remaining.slice(1),
    };
  }

  const currentCandidates = getCandidatesAt(
    state.reading,
    state.kanaIndex,
    state.style
  );
  const bestCurrent =
    currentCandidates.find((c) => c.romaji.startsWith(state.pendingBuffer)) ??
    currentCandidates[0];

  if (!bestCurrent) {
    return {
      typedRomaji: state.completedRomaji + state.pendingBuffer,
      remainingRomaji: '',
      nextKey: null,
      typedKana: state.reading.slice(0, state.kanaIndex),
      currentKana: '',
      remainingKana: '',
    };
  }

  let remainingRomaji = bestCurrent.romaji.slice(state.pendingBuffer.length);
  let cursor = state.kanaIndex + bestCurrent.consumeCount;

  while (cursor < state.reading.length) {
    const nextList = getCandidatesAt(state.reading, cursor, state.style);
    const primary = nextList[0];
    if (!primary) break;
    remainingRomaji += primary.romaji;
    cursor += primary.consumeCount;
  }

  const typedRomaji = state.completedRomaji + state.pendingBuffer;
  const typedKana = state.reading.slice(0, state.kanaIndex);
  const currentKana = state.reading.slice(
    state.kanaIndex,
    state.kanaIndex + bestCurrent.consumeCount
  );
  const remainingKana = state.reading.slice(
    state.kanaIndex + bestCurrent.consumeCount
  );

  return {
    typedRomaji,
    remainingRomaji,
    nextKey: remainingRomaji[0] ?? null,
    typedKana,
    currentKana,
    remainingKana,
  };
}

/**
 * 読み全体に対するデフォルトのローマ字表記を取得（プレビューやヒント用）
 */
export function getDefaultRomaji(
  reading: string,
  mode: InputMode,
  style: RomajiStyle
): string {
  const initial = createTypingState(reading, mode, style);
  return getTypingGuide(initial).remainingRomaji;
}
