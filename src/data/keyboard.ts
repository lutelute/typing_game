export type FingerId =
  | 'left-pinky'
  | 'left-ring'
  | 'left-middle'
  | 'left-index'
  | 'thumb'
  | 'right-index'
  | 'right-middle'
  | 'right-ring'
  | 'right-pinky';

export interface KeyDefinition {
  code: string; // 小文字の値 ('a', '-', ' ' など)
  label: string; // 表示ラベル ('A', 'ー', 'スペース')
  subLabel?: string; // 補助ラベル（例: 'ー' に対する '-'）
  finger: FingerId;
  isHomeKey?: boolean;
  isBumpKey?: boolean; // F, J のぽっち
  widthWeight?: number; // キー幅の比率（デフォルト1）
}

export interface FingerMeta {
  id: FingerId;
  hand: 'left' | 'right' | 'both';
  label: string; // ひらがな説明
  shortLabel: string;
  color: string;
  bgSoft: string;
}

export const FINGER_META: Record<FingerId, FingerMeta> = {
  'left-pinky': {
    id: 'left-pinky',
    hand: 'left',
    label: 'ひだり こゆび',
    shortLabel: 'ひだり小',
    color: '#ef476f',
    bgSoft: '#ffe4eb',
  },
  'left-ring': {
    id: 'left-ring',
    hand: 'left',
    label: 'ひだり くすりゆび',
    shortLabel: 'ひだり薬',
    color: '#ff924c',
    bgSoft: '#ffecd9',
  },
  'left-middle': {
    id: 'left-middle',
    hand: 'left',
    label: 'ひだり なかゆび',
    shortLabel: 'ひだり中',
    color: '#eab308',
    bgSoft: '#fef6cc',
  },
  'left-index': {
    id: 'left-index',
    hand: 'left',
    label: 'ひだり ひとさしゆび',
    shortLabel: 'ひだり人',
    color: '#22c55e',
    bgSoft: '#dcfce7',
  },
  thumb: {
    id: 'thumb',
    hand: 'both',
    label: 'おやゆび',
    shortLabel: 'おやゆび',
    color: '#64748b',
    bgSoft: '#e2e8f0',
  },
  'right-index': {
    id: 'right-index',
    hand: 'right',
    label: 'みぎ ひとさしゆび',
    shortLabel: 'みぎ人',
    color: '#06b6d4',
    bgSoft: '#cffafe',
  },
  'right-middle': {
    id: 'right-middle',
    hand: 'right',
    label: 'みぎ なかゆび',
    shortLabel: 'みぎ中',
    color: '#3b82f6',
    bgSoft: '#dbeafe',
  },
  'right-ring': {
    id: 'right-ring',
    hand: 'right',
    label: 'みぎ くすりゆび',
    shortLabel: 'みぎ薬',
    color: '#8b5cf6',
    bgSoft: '#ede9fe',
  },
  'right-pinky': {
    id: 'right-pinky',
    hand: 'right',
    label: 'みぎ こゆび',
    shortLabel: 'みぎ小',
    color: '#ec4899',
    bgSoft: '#fce7f3',
  },
};

/**
 * iPad画面で小学生が押しやすいQWERTYキーボード配列
 * 日本語ローマ字でよく使う「ー（ハイフン）」を右上に配置して迷わないように！
 */
export const KEYBOARD_ROWS: KeyDefinition[][] = [
  [
    { code: 'q', label: 'Q', finger: 'left-pinky' },
    { code: 'w', label: 'W', finger: 'left-ring' },
    { code: 'e', label: 'E', finger: 'left-middle' },
    { code: 'r', label: 'R', finger: 'left-index' },
    { code: 't', label: 'T', finger: 'left-index' },
    { code: 'y', label: 'Y', finger: 'right-index' },
    { code: 'u', label: 'U', finger: 'right-index' },
    { code: 'i', label: 'I', finger: 'right-middle' },
    { code: 'o', label: 'O', finger: 'right-ring' },
    { code: 'p', label: 'P', finger: 'right-pinky' },
    { code: '-', label: 'ー', subLabel: '-', finger: 'right-pinky' },
  ],
  [
    { code: 'a', label: 'A', finger: 'left-pinky', isHomeKey: true },
    { code: 's', label: 'S', finger: 'left-ring', isHomeKey: true },
    { code: 'd', label: 'D', finger: 'left-middle', isHomeKey: true },
    { code: 'f', label: 'F', finger: 'left-index', isHomeKey: true, isBumpKey: true },
    { code: 'g', label: 'G', finger: 'left-index' },
    { code: 'h', label: 'H', finger: 'right-index' },
    { code: 'j', label: 'J', finger: 'right-index', isHomeKey: true, isBumpKey: true },
    { code: 'k', label: 'K', finger: 'right-middle', isHomeKey: true },
    { code: 'l', label: 'L', finger: 'right-ring', isHomeKey: true },
    { code: ';', label: ';', finger: 'right-pinky', isHomeKey: true },
  ],
  [
    { code: 'z', label: 'Z', finger: 'left-pinky' },
    { code: 'x', label: 'X', finger: 'left-ring' },
    { code: 'c', label: 'C', finger: 'left-middle' },
    { code: 'v', label: 'V', finger: 'left-index' },
    { code: 'b', label: 'B', finger: 'left-index' },
    { code: 'n', label: 'N', finger: 'right-index' },
    { code: 'm', label: 'M', finger: 'right-index' },
    { code: ',', label: '、', subLabel: ',', finger: 'right-middle' },
    { code: '.', label: '。', subLabel: '.', finger: 'right-ring' },
  ],
];

const KEY_LOOKUP: Record<string, KeyDefinition> = {};
for (const row of KEYBOARD_ROWS) {
  for (const keyDef of row) {
    KEY_LOOKUP[keyDef.code] = keyDef;
  }
}
KEY_LOOKUP[' '] = {
  code: ' ',
  label: 'スペース',
  finger: 'thumb',
};

export function getKeyDefinition(key: string | null): KeyDefinition | null {
  if (!key) return null;
  return KEY_LOOKUP[key.toLowerCase()] ?? null;
}

export function getFingerForKey(key: string | null): FingerMeta | null {
  const def = getKeyDefinition(key);
  if (!def) return null;
  return FINGER_META[def.finger];
}
