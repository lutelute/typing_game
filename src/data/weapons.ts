export type WeaponId = 'wand' | 'blaster' | 'flame-sword' | 'rainbow-cannon';

export interface WeaponDef {
  id: WeaponId;
  name: string;
  description: string;
  requiredStars: number;
  boltColor: string;
  boltGlow: string;
  accentColor: string;
  powerMultiplier: number;
}

export const WEAPONS: WeaponDef[] = [
  {
    id: 'wand',
    name: 'はじまりの ステッキ',
    description: 'オレンジの ひかりのたまで モンスターに こうげき！',
    requiredStars: 0,
    boltColor: '#ff6b2c',
    boltGlow: 'rgba(255, 107, 44, 0.75)',
    accentColor: '#ff7a2f',
    powerMultiplier: 1.0,
  },
  {
    id: 'blaster',
    name: 'スター ブラスター',
    description: 'ほし3こで かいほう！あお白い こうそくレーザーを うつよ！',
    requiredStars: 3,
    boltColor: '#0ea5e9',
    boltGlow: 'rgba(14, 165, 233, 0.85)',
    accentColor: '#0ea5e9',
    powerMultiplier: 1.15,
  },
  {
    id: 'flame-sword',
    name: 'ほのおの ソード',
    description: 'ほし9こで かいほう！もえる ざんげき波で 大ダメージ！',
    requiredStars: 9,
    boltColor: '#ef4444',
    boltGlow: 'rgba(239, 68, 68, 0.85)',
    accentColor: '#ef4444',
    powerMultiplier: 1.3,
  },
  {
    id: 'rainbow-cannon',
    name: 'にじいろ キャノン',
    description: 'ほし15こで かいほう！にじいろの ほしだんを れんしゃ！',
    requiredStars: 15,
    boltColor: '#a855f7',
    boltGlow: 'rgba(168, 85, 247, 0.9)',
    accentColor: '#a855f7',
    powerMultiplier: 1.5,
  },
];

export function getWeaponById(id?: string): WeaponDef {
  return WEAPONS.find((w) => w.id === id) ?? WEAPONS[0];
}

export function isWeaponUnlocked(weapon: WeaponDef, totalStars: number): boolean {
  return totalStars >= weapon.requiredStars;
}
