import { KEYBOARD_ROWS, type KeyDefinition } from '../data/keyboard';

/** キーボードの絵の 寸法（SVG の座標） */
export const KEY_W = 92;
export const KEY_H = 88;
const PITCH_X = 100;
const PITCH_Y = 97;
const ROW_OFFSET = { number: 958, top: 8, home: 34, bottom: 82 };
const ROW_TOP = { number: -52, top: 6, home: 6 + PITCH_Y, bottom: 6 + 2 * PITCH_Y };
/** 数字の だんは ばしょが 分かればよいので、ひくく えがく */
const NUMBER_H = 46;

export const BOARD_W = 1120;
/** 数字の だんの ぶん、上に のばす */
export const BOARD_TOP = -58;
export const BOARD_H = 366;
/** 手の絵を いれたときの 高さ */
export const BOARD_H_HANDS = 432;

export interface KeyBox {
  key: string;
  def: KeyDefinition | null;
  x: number;
  y: number;
  w: number;
  h: number;
}

export const KEY_BOXES: KeyBox[] = KEYBOARD_ROWS.flatMap((row) =>
  row.map((def, i) => ({
    key: def.code,
    def,
    x: ROW_OFFSET[def.row] + i * PITCH_X,
    y: ROW_TOP[def.row],
    w: KEY_W,
    h: def.row === 'number' ? NUMBER_H : KEY_H,
  }))
);

/** 打たない 数字キー。「ー」の ばしょの めじるしに かく（1 は 絵の はしに かかるので はぶく） */
export const NUMBER_BOXES = [...'234567890'].map((label, i) => ({
  label,
  x: ROW_OFFSET.number - (9 - i) * PITCH_X,
  y: ROW_TOP.number,
  w: KEY_W,
  h: NUMBER_H,
}));

export const SPACE_BOX: KeyBox = {
  key: ' ',
  def: null,
  x: 286,
  y: 6 + 3 * PITCH_Y,
  w: 508,
  h: 62,
};

const BOX_BY_KEY = new Map([...KEY_BOXES, SPACE_BOX].map((b) => [b.key, b]));

export function keyCenter(key: string): [number, number] {
  const b = BOX_BY_KEY.get(key) ?? SPACE_BOX;
  return [b.x + b.w / 2, b.y + b.h / 2];
}
