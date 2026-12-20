import { KEYBOARD_ROWS, type KeyDefinition } from '../data/keyboard';

/** キーボードの絵の 寸法（SVG の座標） */
export const KEY_W = 92;
export const KEY_H = 88;
const PITCH_X = 100;
const PITCH_Y = 97;
const ROW_OFFSET = [8, 34, 82];

export const BOARD_W = 1120;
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

export const KEY_BOXES: KeyBox[] = KEYBOARD_ROWS.flatMap((row, r) =>
  row.map((def, i) => ({
    key: def.code,
    def,
    x: ROW_OFFSET[r] + i * PITCH_X,
    y: 6 + r * PITCH_Y,
    w: KEY_W,
    h: KEY_H,
  }))
);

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
