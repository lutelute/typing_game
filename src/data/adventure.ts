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

/** てきの とくちょう。どれも「どう打つと よいか」に つながっている */
export type MonsterTrait = 'normal' | 'armor' | 'quick' | 'hider';

export const TRAIT_INFO: Record<MonsterTrait, { label: string; tip: string }> = {
  normal: { label: '', tip: '' },
  armor: { label: 'かたい', tip: 'ミスなしで うつと よろいが われる！' },
  quick: { label: 'すばやい', tip: 'すぐ こうげきしてくる。いそげ！' },
  hider: { label: 'かくれんぼ', tip: 'ローマ字を かくす。おもいだして！' },
};

export interface MonsterDef {
  id: string;
  name: string;
  artId: CharacterArtId;
  trait: MonsterTrait;
  isBoss?: boolean;
  quote: string;
}

export interface CompanionDef {
  id: string;
  stageId: string;
  name: string;
  artId: CharacterArtId;
  title: string;
  cheerQuote: string;
  color: string;
  skillType: CompanionSkillType;
  skillName: string;
  skillDesc: string;
}

export type SceneryId =
  | 'village'
  | 'hill'
  | 'meadow'
  | 'forest'
  | 'harbor'
  | 'volcano'
  | 'shrine'
  | 'castle';

export interface AdventureAreaMeta {
  areaId: string;
  areaName: string;
  /** このエリアで できるように なること */
  lesson: string;
  scenery: SceneryId;
  /** エリアの しるしの色 */
  color: string;
  minions: MonsterDef[];
  boss: MonsterDef;
  companion: CompanionDef;
}

export const ADVENTURE_AREAS: AdventureAreaMeta[] = [
  {
    areaId: 'lv1-home',
    areaName: 'はじまりの むら',
    lesson: '中だん（ゆびの おうち）',
    scenery: 'village',
    color: '#f2913d',
    minions: [
      { id: 'm1-1', name: 'ぷにスライム', artId: 'slime', trait: 'normal', quote: 'まずは F と J だよ！' },
      { id: 'm1-2', name: 'ころころどんぐり', artId: 'acorn', trait: 'normal', quote: 'まんなかの だん を おぼえよう！' },
      { id: 'm1-3', name: 'ねむねむキノコ', artId: 'mushroom', trait: 'normal', quote: 'ゆっくりで いいよ〜' },
    ],
    boss: {
      id: 'b1',
      name: 'キングぷにスラ',
      artId: 'slime-king',
      trait: 'normal',
      isBoss: true,
      quote: 'ゆびの おうち を マスターせよ！',
    },
    companion: {
      id: 'comp-slime',
      stageId: 'lv1-home',
      name: 'ぷにまる',
      artId: 'slime',
      title: 'むら一番の げんきスライム',
      cheerQuote: 'ぽよん！ミスしても まもるよ！',
      color: '#22c55e',
      skillType: 'combo-guard',
      skillName: 'コンボまもり',
      skillDesc: '1バトルに 2かい、ミスしても コンボが とぎれない',
    },
  },
  {
    areaId: 'lv1-rows',
    areaName: 'ジャンプの おか',
    lesson: '上だんと 下だん',
    scenery: 'hill',
    color: '#1fa89a',
    minions: [
      { id: 'm1r-1', name: 'どんぐりリス', artId: 'squirrel', trait: 'quick', quote: 'うえ と した へ ぴょん！' },
      { id: 'm1r-2', name: 'はなびらちょう', artId: 'butterfly', trait: 'normal', quote: 'ホーム に もどろう！' },
      { id: 'm1r-3', name: 'けろけろガエル', artId: 'frog', trait: 'normal', quote: 'ジャンプなら まけないぞ！' },
    ],
    boss: {
      id: 'b1r',
      name: 'ダッシュ キツネ',
      artId: 'fox',
      trait: 'normal',
      isBoss: true,
      quote: 'ゆびジャンプ で ついてこられるかな？',
    },
    companion: {
      id: 'comp-fox',
      stageId: 'lv1-rows',
      name: 'こんた',
      artId: 'fox',
      title: 'かぜのように すばやいキツネ',
      cheerQuote: 'コン！ひっさつ すぐ たまるよ！',
      color: '#14b8a6',
      skillType: 'fever-fast',
      skillName: 'ひっさつ かそく',
      skillDesc: 'ひっさつゲージが 1.5ばいの はやさで たまる',
    },
  },
  {
    areaId: 'lv1-vowels',
    areaName: 'にじいろ そうげん',
    lesson: 'あいうえおと か〜た行',
    scenery: 'meadow',
    color: '#d99a06',
    minions: [
      { id: 'm2-1', name: 'ひらひらチョウ', artId: 'butterfly', trait: 'normal', quote: 'A I U E O で おどろう！' },
      { id: 'm2-2', name: 'もこもこヒツジ', artId: 'sheep', trait: 'armor', quote: 'もこもこの けは かたいよ〜' },
      { id: 'm2-3', name: 'のんびりカタツムリ', artId: 'snail', trait: 'normal', quote: 'ゆっくり すすめば いいのさ' },
    ],
    boss: {
      id: 'b2',
      name: 'ジャンボ ウサゴン',
      artId: 'rabbit',
      trait: 'normal',
      isBoss: true,
      quote: 'あいうえお の ちからを みせろ！',
    },
    companion: {
      id: 'comp-rabbit',
      stageId: 'lv1-vowels',
      name: 'ぴょんた',
      artId: 'rabbit',
      title: 'にじいろ草原の ウサギ',
      cheerQuote: 'ぴょんぴょん！ふせぐのは まかせて！',
      color: '#f59e0b',
      skillType: 'counter-boost',
      skillName: 'カウンター きょうか',
      skillDesc: 'カウンターの ダメージが 2ばい、こうげきが すこし おそくなる',
    },
  },
  {
    areaId: 'lv2-short-words',
    areaName: 'どうぶつの もり',
    lesson: 'な〜わ行と「ん」',
    scenery: 'forest',
    color: '#2f9e58',
    minions: [
      { id: 'm3-1', name: 'いたずらキツネ', artId: 'fox', trait: 'quick', quote: 'みじかい ことば わかるかな？' },
      { id: 'm3-2', name: 'きのぼりリス', artId: 'squirrel', trait: 'normal', quote: 'カリカリ はやいね！' },
      { id: 'm3-3', name: 'よふかしフクロウ', artId: 'owl', trait: 'hider', quote: 'ローマ字 かくしちゃうぞ ホー' },
    ],
    boss: {
      id: 'b3',
      name: 'もりぐま たいしょう',
      artId: 'bear',
      trait: 'normal',
      isBoss: true,
      quote: 'がおー！ことばの ちからで しょうぶだ！',
    },
    companion: {
      id: 'comp-bear',
      stageId: 'lv2-short-words',
      name: 'くまたん',
      artId: 'bear',
      title: 'もりの おだやか たいしょう',
      cheerQuote: 'がお〜！パワー アップだぞ！',
      color: '#10b981',
      skillType: 'power-up',
      skillName: 'パワーアタック',
      skillDesc: 'ぜんぶの こうげき +20%',
    },
  },
  {
    areaId: 'lv3-animals-food',
    areaName: 'おいしい みなと',
    lesson: 'てんてん・まる・ー',
    scenery: 'harbor',
    color: '#1b8fd0',
    minions: [
      { id: 'm4-1', name: 'チョキチョキガニ', artId: 'crab', trait: 'armor', quote: 'この こうら、われるかな？' },
      { id: 'm4-2', name: 'ぷかぷかフグ', artId: 'puffer', trait: 'normal', quote: 'のばす「ー」に きをつけて！' },
      { id: 'm4-3', name: 'ふわふわクラゲ', artId: 'jellyfish', trait: 'hider', quote: 'もじが ゆらゆら みえないよ〜' },
    ],
    boss: {
      id: 'b4',
      name: 'ハラペコ クラーケン',
      artId: 'kraken',
      trait: 'normal',
      isBoss: true,
      quote: 'おいしい たべもの ぜんぶ うってみろ〜！',
    },
    companion: {
      id: 'comp-dolphin',
      stageId: 'lv3-animals-food',
      name: 'るるイルカ',
      artId: 'dolphin',
      title: 'うみの スピードスター',
      cheerQuote: 'きゅい〜ん！ひっさつ つよくなるよ！',
      color: '#0ea5e9',
      skillType: 'fever-extend',
      skillName: 'ひっさつ きょうか',
      skillDesc: 'ひっさつわざの ダメージ +50%',
    },
  },
  {
    areaId: 'lv4-small-kana',
    areaName: 'きょうりゅう かざん',
    lesson: 'っ・ゃ・ゅ・ょ',
    scenery: 'volcano',
    color: '#d9542b',
    minions: [
      { id: 'm5-1', name: 'ちびトリケラ', artId: 'tricera', trait: 'armor', quote: 'ちいさい「っ」は 2かいおし！' },
      { id: 'm5-2', name: 'メラメラほのお', artId: 'flame', trait: 'quick', quote: 'もたもたしてると もえちゃうぞ！' },
      { id: 'm5-3', name: 'ゴロゴロいわん', artId: 'golem', trait: 'normal', quote: 'ゴロゴロ…　おもいぞ' },
    ],
    boss: {
      id: 'b5',
      name: 'マグマ ティラノ',
      artId: 'dino',
      trait: 'normal',
      isBoss: true,
      quote: 'グォォォ！かっこいい ことばで かかってこい！',
    },
    companion: {
      id: 'comp-dino',
      stageId: 'lv4-small-kana',
      name: 'ちびティラノ',
      artId: 'dino',
      title: 'かざんの つよつよきょうりゅう',
      cheerQuote: 'ガオッ！かいしんの いちげき だそう！',
      color: '#8b5cf6',
      skillType: 'crit-boost',
      skillName: 'かいしん きょうか',
      skillDesc: 'ミスなしで うちきった ときの ダメージ 2ばい',
    },
  },
  {
    areaId: 'lv5-otetsudai',
    areaName: 'おてつだい しんでん',
    lesson: 'まいにちの ことば',
    scenery: 'shrine',
    color: '#d9488f',
    minions: [
      { id: 'm6-1', name: 'ほこりオバケ', artId: 'dust', trait: 'hider', quote: 'ほこりで もじが みえないよ〜' },
      { id: 'm6-2', name: 'ちらかしコゾウ', artId: 'imp', trait: 'quick', quote: 'かたづけ できるかな〜？' },
      { id: 'm6-3', name: 'ガタゴトごみばこ', artId: 'trashcan', trait: 'armor', quote: 'フタは かたいぞ！' },
    ],
    boss: {
      id: 'b6',
      name: 'ちらかし ゴースト',
      artId: 'ghost',
      trait: 'normal',
      isBoss: true,
      quote: 'おてつだいの じゅもんで ピカピカにしてみろ〜！',
    },
    companion: {
      id: 'comp-star',
      stageId: 'lv5-otetsudai',
      name: 'きらりん',
      artId: 'star',
      title: 'おてつだい しんでんの精霊',
      cheerQuote: 'キラキラ〜！コイン たくさん ゲットだよ！',
      color: '#ec4899',
      skillType: 'point-up',
      skillName: 'コイン ボーナス',
      skillDesc: 'クリアで もらえる コイン +25%',
    },
  },
  {
    areaId: 'lv6-master',
    areaName: 'だいおうの しろ',
    lesson: 'ぶんしょう',
    scenery: 'castle',
    color: '#6a4bd1',
    minions: [
      { id: 'm7-1', name: 'しろの ばんにん', artId: 'knight', trait: 'armor', quote: 'ながい ぶんしょう に ちょうせんだ！' },
      { id: 'm7-2', name: 'いかずちナイト', artId: 'spark', trait: 'quick', quote: 'ここまで きたとは やるな！' },
      { id: 'm7-3', name: 'やみよの コウモリ', artId: 'bat', trait: 'hider', quote: 'くらやみで よめるかな？' },
    ],
    boss: {
      id: 'b7',
      name: 'まおうドラゴン',
      artId: 'dragon',
      trait: 'normal',
      isBoss: true,
      quote: 'よくぞ きた ゆうしゃよ！さいごの たいけつだ！！',
    },
    companion: {
      id: 'comp-dragon',
      stageId: 'lv6-master',
      name: 'チビドラ王',
      artId: 'dragon',
      title: 'でんせつの 黄金ドラゴン',
      cheerQuote: 'きみこそ でんせつの タイピングゆうしゃだ！',
      color: '#ef4444',
      skillType: 'legend-aura',
      skillName: 'でんせつオーラ',
      skillDesc: 'コンボまもり 1かい＋こうげき +15%＋コイン +15%',
    },
  },
];

export const ALL_COMPANIONS: CompanionDef[] = ADVENTURE_AREAS.map((a) => a.companion);

export const ALL_MONSTERS: Array<MonsterDef & { areaId: string }> = ADVENTURE_AREAS.flatMap((a) =>
  [...a.minions, a.boss].map((m) => ({ ...m, areaId: a.areaId }))
);

export function getAreaMeta(areaId: string): AdventureAreaMeta {
  return ADVENTURE_AREAS.find((a) => a.areaId === areaId) ?? ADVENTURE_AREAS[0];
}

export function getCompanionById(id?: string): CompanionDef | null {
  if (!id) return null;
  return ALL_COMPANIONS.find((c) => c.id === id) ?? null;
}

/** なつき度：いっしょに たたかった回数 → レベル 1..5 */
const BOND_STEPS = [0, 3, 8, 16, 30];

export function bondLevel(battles: number): number {
  let lv = 1;
  BOND_STEPS.forEach((need, i) => {
    if (battles >= need) lv = i + 1;
  });
  return lv;
}

/** つぎの なつき度まで あと何回か（最大なら null） */
export function bondToNext(battles: number): number | null {
  const next = BOND_STEPS.find((need) => need > battles);
  return next === undefined ? null : next - battles;
}
