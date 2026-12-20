import type { CharacterArtId } from '../components/GameArt';

export type CompanionSkillType =
  | 'combo-guard'
  | 'fever-fast'
  | 'fever-extend'
  | 'power-up'
  | 'counter-boost'
  | 'crit-boost'
  | 'point-up'
  | 'legend-aura';

export interface MonsterDef {
  id: string;
  name: string;
  emoji: string;
  artId: CharacterArtId;
  isBoss?: boolean;
  quote: string;
}

export interface CompanionDef {
  id: string;
  stageId: string;
  name: string;
  emoji: string;
  artId: CharacterArtId;
  title: string;
  cheerQuote: string;
  color: string;
  skillType: CompanionSkillType;
  skillName: string;
  skillDesc: string;
}

export interface AdventureAreaMeta {
  stageId: string;
  areaName: string;
  terrainEmoji: string;
  skyGradient: string;
  groundColor: string;
  mapX: number;
  mapY: number;
  minions: MonsterDef[];
  boss: MonsterDef;
  companion: CompanionDef;
  treasureName: string;
  treasureEmoji: string;
}

export const ADVENTURE_AREAS: Record<string, AdventureAreaMeta> = {
  'lv1-home': {
    stageId: 'lv1-home',
    areaName: 'はじまりの むら',
    terrainEmoji: '🏡',
    skyGradient: 'linear-gradient(180deg, #dff4ff 0%, #f0fdf4 100%)',
    groundColor: '#86efac',
    mapX: 13,
    mapY: 77,
    minions: [
      { id: 'm1-1', name: 'ぷにスライム', emoji: '🟢', artId: 'slime', quote: 'まずは F と J だよ！' },
      { id: 'm1-2', name: 'ころころどんぐり', emoji: '🌰', artId: 'acorn', quote: 'まんなかの だん を おぼえよう！' },
    ],
    boss: {
      id: 'b1',
      name: 'キングぷにスラ',
      emoji: '👑',
      artId: 'slime-king',
      isBoss: true,
      quote: 'ゆびの おうち を マスターせよ！',
    },
    companion: {
      id: 'comp-slime',
      stageId: 'lv1-home',
      name: 'ぷにまる',
      emoji: '🟢',
      artId: 'slime',
      title: 'むら一番の げんきスライム',
      cheerQuote: 'ぽよん！ミスしても 1かい まもるよ！',
      color: '#22c55e',
      skillType: 'combo-guard',
      skillName: 'コンボまもり',
      skillDesc: '1バトルに 2かい、ミスしても コンボが とぎれない！',
    },
    treasureName: 'はじまりの たからばこ',
    treasureEmoji: '🎁',
  },
  'lv1-rows': {
    stageId: 'lv1-rows',
    areaName: 'ジャンプの おか',
    terrainEmoji: '🦘',
    skyGradient: 'linear-gradient(180deg, #d8f8f3 0%, #ecfeff 100%)',
    groundColor: '#5eead4',
    mapX: 21,
    mapY: 48,
    minions: [
      { id: 'm1r-1', name: 'どんぐりリス', emoji: '🐿️', artId: 'squirrel', quote: 'うえ と した へ ぴょん！' },
      { id: 'm1r-2', name: 'はなびらちょう', emoji: '🦋', artId: 'butterfly', quote: 'ホーム に もどろう！' },
    ],
    boss: {
      id: 'b1r',
      name: 'ダッシュ キツネ',
      emoji: '🦊',
      artId: 'fox',
      isBoss: true,
      quote: 'ゆびジャンプ で ついてこられるかな？',
    },
    companion: {
      id: 'comp-fox',
      stageId: 'lv1-rows',
      name: 'こんた',
      emoji: '🦊',
      artId: 'fox',
      title: 'かぜのように すばやいキツネ',
      cheerQuote: 'コン！フィーバー に すぐ 入れるよ！',
      color: '#14b8a6',
      skillType: 'fever-fast',
      skillName: 'フィーバーかそく',
      skillDesc: '8コンボで フィーバータイムに とつにゅう！',
    },
    treasureName: 'ジャンプの たからばこ',
    treasureEmoji: '🎁',
  },
  'lv1-vowels': {
    stageId: 'lv1-vowels',
    areaName: 'にじいろ そうげん',
    terrainEmoji: '🌈',
    skyGradient: 'linear-gradient(180deg, #e0f2fe 0%, #fefce8 100%)',
    groundColor: '#a3e635',
    mapX: 30,
    mapY: 23,
    minions: [
      { id: 'm2-1', name: 'はなびらちょう', emoji: '🦋', artId: 'butterfly', quote: 'A I U E O で おどろう！' },
      { id: 'm2-2', name: 'もこもこヒツジ', emoji: '🐑', artId: 'sheep', quote: 'ふわ〜 じょうずだね！' },
    ],
    boss: {
      id: 'b2',
      name: 'ジャンボ ウサゴン',
      emoji: '🐰',
      artId: 'rabbit',
      isBoss: true,
      quote: 'あいうえお の ちからを みせろ！',
    },
    companion: {
      id: 'comp-rabbit',
      stageId: 'lv1-vowels',
      name: 'ぴょんた',
      emoji: '🐰',
      artId: 'rabbit',
      title: 'にじいろ草原の ウサギ',
      cheerQuote: 'ぴょんぴょん！カウンター ばつぐん！',
      color: '#f59e0b',
      skillType: 'counter-boost',
      skillName: 'カウンター強化',
      skillDesc: 'カウンターブレイク の ダメージ＆スコア 大アップ！',
    },
    treasureName: 'にじいろ コインばこ',
    treasureEmoji: '💎',
  },
  'lv2-short-words': {
    stageId: 'lv2-short-words',
    areaName: 'どうぶつの もり',
    terrainEmoji: '🌲',
    skyGradient: 'linear-gradient(180deg, #dcfce7 0%, #fef9c3 100%)',
    groundColor: '#4ade80',
    mapX: 45,
    mapY: 31,
    minions: [
      { id: 'm3-1', name: 'いたずらキツネ', emoji: '🦊', artId: 'fox', quote: 'みじかい ことば わかるかな？' },
      { id: 'm3-2', name: 'どんぐりリス', emoji: '🐿️', artId: 'squirrel', quote: 'カリカリ はやいね！' },
    ],
    boss: {
      id: 'b3',
      name: 'もりぐま たいしょう',
      emoji: '🐻',
      artId: 'bear',
      isBoss: true,
      quote: 'がおー！ことばの ちからで しょうぶだ！',
    },
    companion: {
      id: 'comp-bear',
      stageId: 'lv2-short-words',
      name: 'くまたん',
      emoji: '🐻',
      artId: 'bear',
      title: 'もりのおだやか たいしょう',
      cheerQuote: 'がお〜！こうげきパワー アップだぞ！',
      color: '#10b981',
      skillType: 'power-up',
      skillName: 'パワーアタック',
      skillDesc: 'ぜんぶの こうげきダメージ +25% アップ！',
    },
    treasureName: 'もりの ぎんかばこ',
    treasureEmoji: '🪙',
  },
  'lv3-animals-food': {
    stageId: 'lv3-animals-food',
    areaName: 'おいしい みなと',
    terrainEmoji: '🌊',
    skyGradient: 'linear-gradient(180deg, #cdeeff 0%, #ecfeff 100%)',
    groundColor: '#38bdf8',
    mapX: 56,
    mapY: 54,
    minions: [
      { id: 'm4-1', name: 'チョキチョキガニ', emoji: '🦀', artId: 'crab', quote: 'てんてん「゛」も つかうよ！' },
      { id: 'm4-2', name: 'ぷかぷかフグ', emoji: '🐡', artId: 'puffer', quote: 'のばす「ー」に きをつけて！' },
    ],
    boss: {
      id: 'b4',
      name: 'ハラペコ クラーケン',
      emoji: '🐙',
      artId: 'kraken',
      isBoss: true,
      quote: 'おいしい たべもの ぜんぶ うってみろ〜！',
    },
    companion: {
      id: 'comp-dolphin',
      stageId: 'lv3-animals-food',
      name: 'るるイルカ',
      emoji: '🐬',
      artId: 'dolphin',
      title: 'うみの スピードスター',
      cheerQuote: 'きゅい〜ん！フィーバー ながもちするよ！',
      color: '#0ea5e9',
      skillType: 'fever-extend',
      skillName: 'フィーバー延長',
      skillDesc: 'フィーバータイムが +4びょう ながくなる！',
    },
    treasureName: 'うみの ひほうばこ',
    treasureEmoji: '🐚',
  },
  'lv4-small-kana': {
    stageId: 'lv4-small-kana',
    areaName: 'きょうりゅう かざん',
    terrainEmoji: '🌋',
    skyGradient: 'linear-gradient(180deg, #ede9fe 0%, #ffedd5 100%)',
    groundColor: '#fb923c',
    mapX: 45,
    mapY: 80,
    minions: [
      { id: 'm5-1', name: 'ちびトリケラ', emoji: '🦕', artId: 'tricera', quote: 'ちいさい「っ」は 2かいおし！' },
      { id: 'm5-2', name: 'メラメラほのお', emoji: '🔥', artId: 'flame', quote: '「きゃ・しゃ・ちゃ」いけるかな？' },
    ],
    boss: {
      id: 'b5',
      name: 'マグマ ティラノ',
      emoji: '🦖',
      artId: 'dino',
      isBoss: true,
      quote: 'グォォォ！かっこいい ことばで かかってこい！',
    },
    companion: {
      id: 'comp-dino',
      stageId: 'lv4-small-kana',
      name: 'ちびティラノ',
      emoji: '🦖',
      artId: 'dino',
      title: 'かざんの つよつよきょうりゅう',
      cheerQuote: 'ガオッ！かいしんの いちげき だそう！',
      color: '#8b5cf6',
      skillType: 'crit-boost',
      skillName: 'かいしん強化',
      skillDesc: 'ノーミス撃破の かいしんダメージ 超アップ！',
    },
    treasureName: 'かざんの ダイヤばこ',
    treasureEmoji: '🌋',
  },
  'lv5-otetsudai': {
    stageId: 'lv5-otetsudai',
    areaName: 'おてつだい しんでん',
    terrainEmoji: '✨',
    skyGradient: 'linear-gradient(180deg, #fce7f3 0%, #eef2ff 100%)',
    groundColor: '#f472b6',
    mapX: 73,
    mapY: 70,
    minions: [
      { id: 'm6-1', name: 'ほこりオバケ', emoji: '☁️', artId: 'dust', quote: 'おてつだいパワーで ふきとばせ！' },
      { id: 'm6-2', name: 'ちらかしコゾウ', emoji: '👾', artId: 'imp', quote: 'かたづけ できるかな〜？' },
    ],
    boss: {
      id: 'b6',
      name: 'ちらかし ゴースト',
      emoji: '👻',
      artId: 'ghost',
      isBoss: true,
      quote: 'おてつだいの じゅもんで ピカピカにしてみろ〜！',
    },
    companion: {
      id: 'comp-star',
      stageId: 'lv5-otetsudai',
      name: 'きらりん',
      emoji: '🌟',
      artId: 'star',
      title: 'おてつだい しんでんの精霊',
      cheerQuote: 'キラキラ〜！ポイント たくさん ゲットだよ！',
      color: '#ec4899',
      skillType: 'point-up',
      skillName: 'ポイントボーナス',
      skillDesc: 'クリア時の おてつだいポイントが +25% アップ！',
    },
    treasureName: 'おてつだい きんかばこ',
    treasureEmoji: '🏆',
  },
  'lv6-master': {
    stageId: 'lv6-master',
    areaName: 'だいおうの しろ',
    terrainEmoji: '🏰',
    skyGradient: 'linear-gradient(180deg, #ffe4e6 0%, #fef3c7 100%)',
    groundColor: '#f87171',
    mapX: 84,
    mapY: 29,
    minions: [
      { id: 'm7-1', name: 'しろの ばんにん', emoji: '🤖', artId: 'knight', quote: 'ながい ぶんしょう に ちょうせんだ！' },
      { id: 'm7-2', name: 'いかずちナイト', emoji: '⚡', artId: 'spark', quote: 'ここまで きたとは やるな！' },
    ],
    boss: {
      id: 'b7',
      name: 'まおうドラゴン',
      emoji: '🐉',
      artId: 'dragon',
      isBoss: true,
      quote: 'よくぞ きた ゆうしゃよ！さいごの たいけつだ！！',
    },
    companion: {
      id: 'comp-dragon',
      stageId: 'lv6-master',
      name: 'チビドラ王',
      emoji: '🐉',
      artId: 'dragon',
      title: 'でんせつの 黄金ドラゴン',
      cheerQuote: 'きみこそ でんせつの タイピングゆうしゃだ！',
      color: '#ef4444',
      skillType: 'legend-aura',
      skillName: 'でんせつオーラ',
      skillDesc: 'コンボまもり＋ダメージUP＋ポイント+20% の最強わざ！',
    },
    treasureName: 'でんせつの おうかんばこ',
    treasureEmoji: '👑',
  },
};

export const ALL_COMPANIONS: CompanionDef[] = Object.values(ADVENTURE_AREAS).map(
  (area) => area.companion
);

export function getAreaMeta(stageId: string): AdventureAreaMeta {
  return ADVENTURE_AREAS[stageId] ?? ADVENTURE_AREAS['lv1-home'];
}

export function getCompanionById(id?: string): CompanionDef | null {
  if (!id) return null;
  return ALL_COMPANIONS.find((c) => c.id === id) ?? null;
}

export function getEncounterForQuestion(
  stageId: string,
  questionIndex: number,
  totalQuestions: number
): { monster: MonsterDef; isBossPhase: boolean; waveNumber: number; totalWaves: number } {
  const area = getAreaMeta(stageId);
  const bossStartIndex = Math.max(1, totalQuestions - 2);
  if (questionIndex >= bossStartIndex) {
    return {
      monster: area.boss,
      isBossPhase: true,
      waveNumber: 3,
      totalWaves: 3,
    };
  }
  const half = Math.ceil(bossStartIndex / 2);
  const minionIdx = questionIndex < half ? 0 : 1;
  return {
    monster: area.minions[minionIdx % area.minions.length],
    isBossPhase: false,
    waveNumber: minionIdx + 1,
    totalWaves: 3,
  };
}
