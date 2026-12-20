export type WeaponId = 'wand' | 'blaster' | 'flame-sword' | 'rainbow-cannon';

export interface WeaponDef {
  id: WeaponId;
  name: string;
  /** ひっさつわざの名前 */
  specialName: string;
  description: string;
  requiredStars: number;
  color: string;
  powerMultiplier: number;
}

export const WEAPONS: WeaponDef[] = [
  {
    id: 'wand',
    name: 'はじまりの ステッキ',
    specialName: 'きらきら シャワー',
    description: 'ひかりの たまで こうげき',
    requiredStars: 0,
    color: '#ffb020',
    powerMultiplier: 1.0,
  },
  {
    id: 'blaster',
    name: 'スター ブラスター',
    specialName: 'ギガ レーザー',
    description: 'あお白い レーザーを うつ',
    requiredStars: 12,
    color: '#1aa7ec',
    powerMultiplier: 1.08,
  },
  {
    id: 'flame-sword',
    name: 'ほのおの ソード',
    specialName: 'かえん ぎり',
    description: 'もえる ざんげきを とばす',
    requiredStars: 36,
    color: '#ef4444',
    powerMultiplier: 1.16,
  },
  {
    id: 'rainbow-cannon',
    name: 'にじいろ キャノン',
    specialName: 'レインボー ほう',
    description: 'にじいろの ほしだんを うつ',
    requiredStars: 72,
    color: '#a855f7',
    powerMultiplier: 1.25,
  },
];

export function getWeaponById(id?: string): WeaponDef {
  return WEAPONS.find((w) => w.id === id) ?? WEAPONS[0];
}

export function isWeaponUnlocked(
  weapon: WeaponDef,
  totalStars: number,
  ownedIds: readonly string[] = []
): boolean {
  return totalStars >= weapon.requiredStars || ownedIds.includes(weapon.id);
}
