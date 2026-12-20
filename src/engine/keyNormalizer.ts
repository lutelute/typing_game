export interface KeyboardEventLike {
  key: string;
  code: string;
  metaKey?: boolean;
  ctrlKey?: boolean;
  altKey?: boolean;
  isComposing?: boolean;
  repeat?: boolean;
}

export interface NormalizedKeyInput {
  /** 正規化済みの1文字（処理対象外なら null） */
  char: string | null;
  /** 日本語IMEがONのまま打たれたと推測されるか */
  imeDetected: boolean;
  /** iPadOS Safari のスクロールやフォーカスボタン誤発火を防ぐため preventDefault すべきか */
  shouldPreventDefault: boolean;
}

const DASH_VARIANTS = new Set(['-', 'ー', '－', '‐', '‑', '‒', '–', '—', '―', 'ｰ']);
const COMMA_VARIANTS = new Set([',', '、', '，', '､']);
const PERIOD_VARIANTS = new Set(['.', '。', '．', '｡']);
const SPACE_VARIANTS = new Set([' ', '　', 'Spacebar']);

function codeToChar(code: string): string | null {
  const keyMatch = /^Key([A-Z])$/.exec(code);
  if (keyMatch) return keyMatch[1].toLowerCase();

  const digitMatch = /^Digit([0-9])$/.exec(code);
  if (digitMatch) return digitMatch[1];

  if (code === 'Minus') return '-';
  if (code === 'Comma') return ',';
  if (code === 'Period') return '.';
  if (code === 'Space') return ' ';
  if (code === 'Semicolon') return ';';
  return null;
}

/**
 * iPadOS Safari + 外付けキーボード（Bluetooth / Magic Keyboard / JIS / US）での
 * Space誤動作、IME ON、全角長音・スマートダッシュ、長押しリピートを安全に正規化する
 */
export function normalizeKeyboardInput(
  e: KeyboardEventLike
): NormalizedKeyInput {
  // ショートカット操作（Cmd+R 等）は邪魔しない
  if (e.metaKey || e.ctrlKey || e.altKey) {
    return { char: null, imeDetected: false, shouldPreventDefault: false };
  }

  const isSpaceEvent = SPACE_VARIANTS.has(e.key) || e.code === 'Space';

  // 小学生がキーを少し長めに押しても連続ミスにならないよう repeat は無視（Spaceスクロールだけは抑止）
  if (e.repeat) {
    return {
      char: null,
      imeDetected: false,
      shouldPreventDefault: isSpaceEvent || e.key === 'Enter',
    };
  }

  // Spaceキー（iPadOS Safariのページスクロール＆フォーカス中ボタン誤発火を必ず防ぐ）
  if (isSpaceEvent) {
    return { char: ' ', imeDetected: e.key === '　', shouldPreventDefault: true };
  }

  // 標準半角英数字・記号
  if (e.key.length === 1 && /^[a-zA-Z0-9\-,.';]$/.test(e.key)) {
    return {
      char: e.key.toLowerCase(),
      imeDetected: false,
      shouldPreventDefault: true,
    };
  }

  // 全角英字（Ａ-Ｚ, ａ-ｚ）を半角へ吸収
  if (e.key.length === 1) {
    const cp = e.key.charCodeAt(0);
    if (cp >= 0xff21 && cp <= 0xff3a) {
      return {
        char: String.fromCharCode(cp - 0xff21 + 97),
        imeDetected: true,
        shouldPreventDefault: true,
      };
    }
    if (cp >= 0xff41 && cp <= 0xff5a) {
      return {
        char: String.fromCharCode(cp - 0xff41 + 97),
        imeDetected: true,
        shouldPreventDefault: true,
      };
    }
  }

  // 長音「ー」・全角ハイフン・iPadOSスマートダッシュ（– / —）をすべて '-' に統一
  if (DASH_VARIANTS.has(e.key)) {
    return {
      char: '-',
      imeDetected: e.key !== '-',
      shouldPreventDefault: true,
    };
  }
  if (COMMA_VARIANTS.has(e.key)) {
    return {
      char: ',',
      imeDetected: e.key !== ',',
      shouldPreventDefault: true,
    };
  }
  if (PERIOD_VARIANTS.has(e.key)) {
    return {
      char: '.',
      imeDetected: e.key !== '.',
      shouldPreventDefault: true,
    };
  }

  // 日本語IME ON（Process / isComposing / Unidentified / かな直接文字）の e.code フォールバック
  const isImeOrUnidentified =
    e.key === 'Process' ||
    e.key === 'Unidentified' ||
    Boolean(e.isComposing) ||
    /[^\x00-\x7F]/.test(e.key);

  if (isImeOrUnidentified) {
    const fromCode = codeToChar(e.code);
    return {
      char: fromCode,
      imeDetected: true,
      shouldPreventDefault: Boolean(fromCode),
    };
  }

  // Tab / Arrow / Enter などでプレイ中の意図しないフォーカス移動・ボタン誤爆を防ぐ
  if (
    e.key === 'Tab' ||
    e.key === 'ArrowUp' ||
    e.key === 'ArrowDown' ||
    e.key === 'ArrowLeft' ||
    e.key === 'ArrowRight' ||
    e.key === 'Enter'
  ) {
    return { char: null, imeDetected: false, shouldPreventDefault: true };
  }

  return { char: null, imeDetected: false, shouldPreventDefault: false };
}
