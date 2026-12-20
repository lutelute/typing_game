import type { CharacterArtId } from '../components/GameArt';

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
    mapX: 14,
    mapY: 75,
    minions: [
      { id: 'm1-1', name: 'ぷにスライム', emoji: '🟢', artId: 'slime', quote: 'まずは F と J だよ！' },
      { id: 'm1-2', name: 'ころころどんぐり', emoji: '🌰', artId: 'acorn', quote: 'ゆっくり おしてみよう！' },
    ],
    boss: {
      id: 'b1',
      name: 'キングぷにスラ',
      emoji: '👑',
      artId: 'slime-king',
      isBoss: true,
      quote: 'ホームポジションを みせてごらん！',
    },
    companion: {
      id: 'comp-slime',
      stageId: 'lv1-home',
      name: 'ぷにまる',
      emoji: '🟢',
      artId: 'slime',
      title: 'むら一番の げんきスライム',
      cheerQuote: 'ぽよん！いいちょうしだよ！',
      color: '#22c55e',
    },
    treasureName: 'はじまりの たからばこ',
    treasureEmoji: '🎁',
  },
  'lv1-vowels': {
    stageId: 'lv1-vowels',
    areaName: 'にじいろ そうげん',
    terrainEmoji: '🌈',
    skyGradient: 'linear-gradient(180deg, #e0f2fe 0%, #fefce8 100%)',
    groundColor: '#a3e635',
    mapX: 25,
    mapY: 42,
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
      cheerQuote: 'ぴょんぴょん！つぎもいけるよ！',
      color: '#f59e0b',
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
    mapX: 43,
    mapY: 25,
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
      cheerQuote: 'がお〜！すごく じょうずだぞ！',
      color: '#10b981',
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
    mapX: 55,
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
      cheerQuote: 'きゅい〜ん！波にのってきたね！',
      color: '#0ea5e9',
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
    mapX: 44,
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
      cheerQuote: 'ガオッ！きみの タイピング さいきょう！',
      color: '#8b5cf6',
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
    mapY: 72,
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
      cheerQuote: 'キラキラ〜！ありがとうパワー まんたん！',
      color: '#ec4899',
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
    mapX: 83,
    mapY: 30,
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
