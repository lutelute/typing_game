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

export type KeyRowZone = 'number' | 'top' | 'home' | 'bottom';

export type MoveDirection =
  | 'stay'
  | 'up'
  | 'down'
  | 'right'
  | 'left';

export interface KeyDefinition {
  code: string;
  label: string;
  subLabel?: string;
  finger: FingerId;
  row: KeyRowZone;
  /** このキーを打つ指がふだん置いているホームキー */
  homeAnchor: string;
  /** ホーム位置からどの方向へ動かすか */
  moveDir: MoveDirection;
  /** 小学生向けの位置・動かし方ガイド */
  moveLabel: string;
  isHomeKey?: boolean;
  isBumpKey?: boolean;
}

export interface FingerMeta {
  id: FingerId;
  hand: 'left' | 'right' | 'both';
  label: string;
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

export const KEYBOARD_ROWS: KeyDefinition[][] = [
  // 数字の だんで つかうのは「ー」だけ。日本語配列でも 英語配列でも「0」の 右どなりに ある
  [{ code: '-', label: 'ー', subLabel: '-', finger: 'right-pinky', row: 'number', homeAnchor: ';', moveDir: 'up', moveLabel: '↑ すうじの だん（0 の みぎ）' }],
  [
    { code: 'q', label: 'Q', finger: 'left-pinky', row: 'top', homeAnchor: 'a', moveDir: 'up', moveLabel: '↑ うえ に 1つ' },
    { code: 'w', label: 'W', finger: 'left-ring', row: 'top', homeAnchor: 's', moveDir: 'up', moveLabel: '↑ うえ に 1つ' },
    { code: 'e', label: 'E', finger: 'left-middle', row: 'top', homeAnchor: 'd', moveDir: 'up', moveLabel: '↑ うえ に 1つ' },
    { code: 'r', label: 'R', finger: 'left-index', row: 'top', homeAnchor: 'f', moveDir: 'up', moveLabel: '↑ うえ に 1つ' },
    { code: 't', label: 'T', finger: 'left-index', row: 'top', homeAnchor: 'f', moveDir: 'up', moveLabel: '↗ ななめ うえ' },
    { code: 'y', label: 'Y', finger: 'right-index', row: 'top', homeAnchor: 'j', moveDir: 'up', moveLabel: '↖ ななめ うえ' },
    { code: 'u', label: 'U', finger: 'right-index', row: 'top', homeAnchor: 'j', moveDir: 'up', moveLabel: '↑ うえ に 1つ' },
    { code: 'i', label: 'I', finger: 'right-middle', row: 'top', homeAnchor: 'k', moveDir: 'up', moveLabel: '↑ うえ に 1つ' },
    { code: 'o', label: 'O', finger: 'right-ring', row: 'top', homeAnchor: 'l', moveDir: 'up', moveLabel: '↑ うえ に 1つ' },
    { code: 'p', label: 'P', finger: 'right-pinky', row: 'top', homeAnchor: ';', moveDir: 'up', moveLabel: '↑ うえ に 1つ' },
  ],
  [
    { code: 'a', label: 'A', finger: 'left-pinky', row: 'home', homeAnchor: 'a', moveDir: 'stay', moveLabel: 'そのまま おす', isHomeKey: true },
    { code: 's', label: 'S', finger: 'left-ring', row: 'home', homeAnchor: 's', moveDir: 'stay', moveLabel: 'そのまま おす', isHomeKey: true },
    { code: 'd', label: 'D', finger: 'left-middle', row: 'home', homeAnchor: 'd', moveDir: 'stay', moveLabel: 'そのまま おす', isHomeKey: true },
    { code: 'f', label: 'F', finger: 'left-index', row: 'home', homeAnchor: 'f', moveDir: 'stay', moveLabel: 'ぽっちの ある キー', isHomeKey: true, isBumpKey: true },
    { code: 'g', label: 'G', finger: 'left-index', row: 'home', homeAnchor: 'f', moveDir: 'right', moveLabel: '→ みぎどなり へ' },
    { code: 'h', label: 'H', finger: 'right-index', row: 'home', homeAnchor: 'j', moveDir: 'left', moveLabel: '← ひだりどなり へ' },
    { code: 'j', label: 'J', finger: 'right-index', row: 'home', homeAnchor: 'j', moveDir: 'stay', moveLabel: 'ぽっちの ある キー', isHomeKey: true, isBumpKey: true },
    { code: 'k', label: 'K', finger: 'right-middle', row: 'home', homeAnchor: 'k', moveDir: 'stay', moveLabel: 'そのまま おす', isHomeKey: true },
    { code: 'l', label: 'L', finger: 'right-ring', row: 'home', homeAnchor: 'l', moveDir: 'stay', moveLabel: 'そのまま おす', isHomeKey: true },
    { code: ';', label: ';', finger: 'right-pinky', row: 'home', homeAnchor: ';', moveDir: 'stay', moveLabel: 'そのまま おす', isHomeKey: true },
  ],
  [
    { code: 'z', label: 'Z', finger: 'left-pinky', row: 'bottom', homeAnchor: 'a', moveDir: 'down', moveLabel: '↓ した に 1つ' },
    { code: 'x', label: 'X', finger: 'left-ring', row: 'bottom', homeAnchor: 's', moveDir: 'down', moveLabel: '↓ した に 1つ' },
    { code: 'c', label: 'C', finger: 'left-middle', row: 'bottom', homeAnchor: 'd', moveDir: 'down', moveLabel: '↓ した に 1つ' },
    { code: 'v', label: 'V', finger: 'left-index', row: 'bottom', homeAnchor: 'f', moveDir: 'down', moveLabel: '↓ した に 1つ' },
    { code: 'b', label: 'B', finger: 'left-index', row: 'bottom', homeAnchor: 'f', moveDir: 'down', moveLabel: '↘ ななめ した' },
    { code: 'n', label: 'N', finger: 'right-index', row: 'bottom', homeAnchor: 'j', moveDir: 'down', moveLabel: '↙ ななめ した' },
    { code: 'm', label: 'M', finger: 'right-index', row: 'bottom', homeAnchor: 'j', moveDir: 'down', moveLabel: '↓ した に 1つ' },
    { code: ',', label: '、', subLabel: ',', finger: 'right-middle', row: 'bottom', homeAnchor: 'k', moveDir: 'down', moveLabel: '↓ した に 1つ' },
    { code: '.', label: '。', subLabel: '.', finger: 'right-ring', row: 'bottom', homeAnchor: 'l', moveDir: 'down', moveLabel: '↓ した に 1つ' },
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
  row: 'bottom',
  homeAnchor: ' ',
  moveDir: 'stay',
  moveLabel: 'おやゆび で おす',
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
