import type { InputMode, LevelStage, StageKind, TypingPrompt } from '../types/game';

/**
 * 8エリア・56ステージの カリキュラム。
 *
 * すすむ順番・はやさの めやす・合格の せいかくさは、小学校で ひろく使われている教材に あわせてある。
 * - 「キーボー島アドベンチャー」の 級の表：あいうえお → か行 → さ・た行 → はじめて単語 → な〜わ行・ん → 単語
 *   → が〜ば行 → 単語 → きゃ・しゃ… → 単語 → っ → 短い文。もじは 90%、単語は 80% で合格。
 *   はやさは 1分に 10文字から はじめて、単語で 20〜30文字、文で 40〜60文字
 * - 「プレイグラムタイピング」：ホームポジション → 母音 → か〜わ行 → が〜ぱ行 → きゃ行…
 * - 世田谷区立中丸小の 実践：中段・上段・下段に 分けて、指ごとに。正しく うごかせてから はやさ
 * - 岩手県「タイピング指導の手引き」：F と J から。はじめは はやさより まちがえないこと
 *
 * まもること：もじを 1つずつ ならい終わるまで、その もじの ことばを 出さない（levels.test.ts で たしかめている）。
 * targetKpm は 1分あたりの 打鍵数。1文字は、あ行が 1打、ほかの行が 2打、きゃ などが 2文字で 3打。
 */

type Word = [display: string, emoji: string];

interface StepDef {
  title: string;
  goal: string;
  /** エリアと ちがうときだけ 書く */
  kind?: StageKind;
  newKeys?: string[];
  /** letters：ここで ならう もじ（空白くぎり）。1つずつ 打つ */
  sounds?: string;
  /** letters：まえに ならった もじ。あとの ほうで まぜて 出す */
  review?: string;
  targetKpm: number;
  keyBudget: number;
  /** letters で 書かなければ sounds と review から つくる */
  words?: Word[] | string;
}

interface AreaDef {
  areaId: string;
  kind: StageKind;
  baseCoins: number;
  steps: StepDef[];
}

/** クリアに 必要な せいかくさ（%） */
const PASS_ACCURACY: Record<StageKind, number> = { keys: 70, letters: 90, words: 80, sentences: 70 };

const CURRICULUM: AreaDef[] = [
  // まんなかの だん（ホームポジション）を、ゆび 1本ずつ
  {
    areaId: 'lv1-home',
    kind: 'keys',
    baseCoins: 6,
    steps: [
      {
        title: 'F と J',
        goal: '中だん・ひとさしゆび',
        newKeys: ['f', 'j'],
        targetKpm: 16,
        keyBudget: 28,
        words: 'ff jj fj jf ffj jjf fjf jfj fjj jff',
      },
      {
        title: 'D と K',
        goal: '中だん・なかゆび',
        newKeys: ['d', 'k'],
        targetKpm: 17,
        keyBudget: 30,
        words: 'dd kk dk kd fd jk dkd kdk fdf jkj dfk kjd',
      },
      {
        title: 'S と L',
        goal: '中だん・くすりゆび',
        newKeys: ['s', 'l'],
        targetKpm: 18,
        keyBudget: 32,
        words: 'ss ll sl ls sd lk sdf lkj sls lsl dsd klk',
      },
      {
        title: 'A と ;',
        goal: '中だん・こゆび',
        newKeys: ['a', ';'],
        targetKpm: 19,
        keyBudget: 34,
        words: 'aa ;; a; ;a as ;l asd ;lk aja ;f; sas l;l',
      },
      {
        title: 'G と H',
        goal: '中だん・ひとさしゆびを よこへ',
        newKeys: ['g', 'h'],
        targetKpm: 20,
        keyBudget: 34,
        words: 'fg jh gf hj gg hh fgf jhj gh hg fgh jhg',
      },
      {
        title: '中だん ぜんぶ',
        goal: '10この キーで ボスに ちょうせん',
        targetKpm: 20,
        keyBudget: 44,
        words: 'as ;l df kj asd ;lk sdf lkj fgh jhg asdf ;lkj',
      },
    ],
  },
  // 上の だん → 下の だんを、ゆび 1本ずつ。だんごとに まとめ
  {
    areaId: 'lv1-rows',
    kind: 'keys',
    baseCoins: 8,
    steps: [
      {
        title: 'R と U',
        goal: '上だん・ひとさしゆび',
        newKeys: ['r', 'u'],
        targetKpm: 20,
        keyBudget: 34,
        words: 'fr ju rr uu rf uj frf juj ru ur fru jur',
      },
      {
        title: 'T と Y',
        goal: '上だん・ひとさしゆびを ななめに',
        newKeys: ['t', 'y'],
        targetKpm: 20,
        keyBudget: 34,
        words: 'ft jy tt yy tf yj ftf jyj ty yt fty jyt',
      },
      {
        title: 'E と I',
        goal: '上だん・なかゆび',
        newKeys: ['e', 'i'],
        targetKpm: 20,
        keyBudget: 34,
        words: 'de ki ee ii ed ik ded kik ei ie dei kie',
      },
      {
        title: 'W と O',
        goal: '上だん・くすりゆび',
        newKeys: ['w', 'o'],
        targetKpm: 21,
        keyBudget: 34,
        words: 'sw lo ww oo ws ol sws lol wo ow swo olw',
      },
      {
        title: 'Q と P',
        goal: '上だん・こゆび',
        newKeys: ['q', 'p'],
        targetKpm: 21,
        keyBudget: 34,
        words: 'aq ;p qq pp qa p; aqa ;p; qp pq aqp ;pq',
      },
      {
        title: '上だん ぜんぶ',
        goal: '上だんの 10この キー',
        targetKpm: 22,
        keyBudget: 44,
        words: 'qw po er iu rt uy qwe poi wer oiu ert iuy',
      },
      {
        title: 'V と M',
        goal: '下だん・ひとさしゆび',
        newKeys: ['v', 'm'],
        targetKpm: 21,
        keyBudget: 34,
        words: 'fv jm vv mm vf mj fvf jmj vm mv fvm jmv',
      },
      {
        title: 'B と N',
        goal: '下だん・ひとさしゆびを ななめに',
        newKeys: ['b', 'n'],
        targetKpm: 21,
        keyBudget: 34,
        words: 'fb jn bb nn bf nj fbf jnj bn nb fbn jnb',
      },
      {
        title: 'CとXとZ',
        goal: '下だん・のこりの ゆび',
        newKeys: ['c', 'x', 'z'],
        targetKpm: 21,
        keyBudget: 36,
        words: 'dc sx az cc xx zz cd xs za dcd sxs aza',
      },
      {
        title: '下だん ぜんぶ',
        goal: '下だんの 7この キー',
        targetKpm: 22,
        keyBudget: 44,
        words: 'zx mn xc nb cv bv zxc mnb xcv nbv vbn cvb',
      },
      {
        title: '3つの だん ぜんぶ',
        goal: '上・中・下 どの キーにも とどくかな',
        targetKpm: 24,
        keyBudget: 50,
        words: 'fgf jhj aqa ;p; sws lol ded kik frf juj ftf jyj fvf jmj fbf jnj dcd sxs aza',
      },
    ],
  },
  // あいうえお → K＋あいうえお → S＋… と、母音との くみあわせで ふやす
  {
    areaId: 'lv1-vowels',
    kind: 'words',
    baseCoins: 10,
    steps: [
      {
        title: 'あ・い・う',
        goal: '1もじずつ　A・I・U',
        kind: 'letters',
        sounds: 'あ い う',
        targetKpm: 12,
        keyBudget: 26,
      },
      {
        title: 'え・お',
        goal: '1もじずつ　E・O',
        kind: 'letters',
        sounds: 'え お',
        review: 'あ い う',
        targetKpm: 12,
        keyBudget: 28,
      },
      {
        title: 'あいうえお',
        goal: '5つ ぜんぶ おぼえよう',
        kind: 'letters',
        sounds: 'あ い う え お',
        targetKpm: 14,
        keyBudget: 34,
      },
      {
        title: 'か行',
        goal: 'K ＋ A・I・U・E・O',
        kind: 'letters',
        sounds: 'か き く け こ',
        review: 'あ い う え お',
        targetKpm: 20,
        keyBudget: 46,
      },
      {
        title: 'さ行',
        goal: 'S ＋ A・I・U・E・O',
        kind: 'letters',
        sounds: 'さ し す せ そ',
        review: 'か き く け こ',
        targetKpm: 20,
        keyBudget: 46,
      },
      {
        title: 'た行',
        goal: 'T ＋ A・I・U・E・O',
        kind: 'letters',
        sounds: 'た ち つ て と',
        review: 'さ し す せ そ',
        targetKpm: 20,
        keyBudget: 46,
      },
      {
        title: 'はじめての ことば',
        goal: '2もじの ことばを うってみよう',
        targetKpm: 20,
        keyBudget: 50,
        words: [
          ['いえ', '🏠'], ['あお', '🔵'], ['いか', '🦑'], ['かお', '😀'], ['かさ', '☂️'],
          ['すし', '🍣'], ['うし', '🐮'], ['あし', '🦶'], ['くち', '👄'], ['くつ', '👟'],
          ['つき', '🌙'], ['たこ', '🐙'], ['いす', '🪑'],
        ],
      },
      {
        title: 'にじいろ チャレンジ',
        goal: 'あ〜た行の ことばで しょうぶ',
        targetKpm: 22,
        keyBudget: 60,
        words: [
          ['えき', '🚉'], ['あさ', '🌅'], ['いと', '🧵'], ['うた', '🎤'], ['しお', '🧂'],
          ['たけ', '🎋'], ['とけい', '⏰'], ['すいか', '🍉'], ['おかし', '🍬'], ['たいこ', '🥁'],
          ['つくえ', '📝'], ['せかい', '🌏'], ['ちかてつ', '🚇'],
        ],
      },
    ],
  },
  {
    areaId: 'lv2-short-words',
    kind: 'words',
    baseCoins: 12,
    steps: [
      {
        title: 'な行',
        goal: 'N ＋ A・I・U・E・O',
        kind: 'letters',
        sounds: 'な に ぬ ね の',
        review: 'た ち つ て と',
        targetKpm: 20,
        keyBudget: 48,
      },
      {
        title: 'は行',
        goal: 'H ＋ A・I・U・E・O',
        kind: 'letters',
        sounds: 'は ひ ふ へ ほ',
        review: 'な に ぬ ね の',
        targetKpm: 20,
        keyBudget: 48,
      },
      {
        title: 'ま行',
        goal: 'M ＋ A・I・U・E・O',
        kind: 'letters',
        sounds: 'ま み む め も',
        review: 'は ひ ふ へ ほ',
        targetKpm: 20,
        keyBudget: 48,
      },
      {
        title: 'や行・ら行',
        goal: 'Y と R の くみあわせ',
        kind: 'letters',
        sounds: 'や ゆ よ ら り る れ ろ',
        review: 'ま み む め も',
        targetKpm: 22,
        keyBudget: 54,
      },
      {
        title: 'わ・を・ん',
        goal: 'を は W と O　ん は N を 2かい',
        kind: 'letters',
        sounds: 'わ を ん',
        targetKpm: 22,
        keyBudget: 48,
        words: 'わん かん ほん みん りん わを てを めを わに わら',
      },
      {
        title: 'もりの ことば',
        goal: 'な〜わ行・ん の ことば',
        targetKpm: 30,
        keyBudget: 66,
        words: [
          ['いぬ', '🐶'], ['ねこ', '🐱'], ['はな', '🌸'], ['ほし', '⭐'], ['くま', '🐻'],
          ['うみ', '🌊'], ['やま', '⛰️'], ['ゆき', '❄️'], ['とり', '🐦'], ['わに', '🐊'],
          ['ほん', '📖'], ['ふね', '⛵'], ['さかな', '🐟'],
        ],
      },
      {
        title: 'もりの なかまたち',
        goal: 'すこし ながい ことばに ちょうせん',
        targetKpm: 36,
        keyBudget: 84,
        words: [
          ['さる', '🐵'], ['りす', '🐿️'], ['かめ', '🐢'], ['きつね', '🦊'], ['たぬき', '🦝'],
          ['あひる', '🦆'], ['きりん', '🦒'], ['みかん', '🍊'], ['くるま', '🚗'], ['さくら', '🌸'],
          ['しろくま', '🐻'], ['にわとり', '🐔'], ['ひまわり', '🌻'], ['かたつむり', '🐌'],
        ],
      },
    ],
  },
  {
    areaId: 'lv3-animals-food',
    kind: 'words',
    baseCoins: 14,
    steps: [
      {
        title: 'が行',
        goal: 'てんてん　G ＋ A・I・U・E・O',
        kind: 'letters',
        sounds: 'が ぎ ぐ げ ご',
        review: 'か き く け こ',
        targetKpm: 36,
        keyBudget: 62,
      },
      {
        title: 'ざ行',
        goal: 'てんてん　Z ＋ A・I・U・E・O',
        kind: 'letters',
        sounds: 'ざ じ ず ぜ ぞ',
        review: 'さ し す せ そ',
        targetKpm: 36,
        keyBudget: 62,
      },
      {
        title: 'だ行',
        goal: 'てんてん　D ＋ A・I・U・E・O',
        kind: 'letters',
        sounds: 'だ ぢ づ で ど',
        review: 'た ち つ て と',
        targetKpm: 36,
        keyBudget: 62,
      },
      {
        title: 'ば行',
        goal: 'てんてん　B ＋ A・I・U・E・O',
        kind: 'letters',
        sounds: 'ば び ぶ べ ぼ',
        review: 'は ひ ふ へ ほ',
        targetKpm: 38,
        keyBudget: 62,
      },
      {
        title: 'ぱ行',
        goal: 'まる　P ＋ A・I・U・E・O',
        kind: 'letters',
        sounds: 'ぱ ぴ ぷ ぺ ぽ',
        review: 'ば び ぶ べ ぼ',
        targetKpm: 38,
        keyBudget: 62,
      },
      {
        title: 'のばす「ー」',
        goal: '「ー」は すうじの 0 の みぎ',
        kind: 'letters',
        newKeys: ['-'],
        sounds: 'かー けー すー ちー',
        targetKpm: 38,
        keyBudget: 62,
        words: 'らー めー ぼー たー のー ぴー びー ぱー そー れー',
      },
      {
        title: 'みなとの ことば',
        goal: 'てんてん・まる・ー の ことば',
        targetKpm: 38,
        keyBudget: 84,
        words: [
          ['かぎ', '🔑'], ['ぞう', '🐘'], ['みず', '💧'], ['まど', '🪟'], ['ぶた', '🐷'],
          ['へび', '🐍'], ['ぱん', '🍞'], ['ぴざ', '🍕'], ['りんご', '🍎'], ['たまご', '🥚'],
          ['ばなな', '🍌'], ['かれー', '🍛'], ['けーき', '🍰'], ['ちーず', '🧀'],
        ],
      },
      {
        title: 'おいしい みなとの ごちそう',
        goal: 'たべものの ことばで しょうぶ',
        targetKpm: 40,
        keyBudget: 104,
        words: [
          ['うどん', '🍲'], ['ぶどう', '🍇'], ['すーぷ', '🍲'], ['ぷりん', '🍮'], ['めろん', '🍈'],
          ['からあげ', '🍗'], ['らーめん', '🍜'], ['どーなつ', '🍩'], ['おにぎり', '🍙'], ['えびふらい', '🍤'],
          ['はんばーぐ', '🍔'], ['おむらいす', '🍳'], ['かれーらいす', '🍛'], ['そふとくりーむ', '🍦'],
        ],
      },
    ],
  },
  {
    areaId: 'lv4-small-kana',
    kind: 'words',
    baseCoins: 16,
    steps: [
      {
        title: 'きゃ・しゃ・ちゃ',
        goal: 'KY・SY（SH）・TY（CH）',
        kind: 'letters',
        sounds: 'きゃ きゅ きょ しゃ しゅ しょ ちゃ ちゅ ちょ',
        targetKpm: 40,
        keyBudget: 84,
      },
      {
        title: 'にゃ・ひゃ・みゃ・りゃ',
        goal: 'NY・HY・MY・RY',
        kind: 'letters',
        sounds: 'にゃ にゅ にょ ひゃ ひゅ ひょ みゃ みゅ みょ りゃ りゅ りょ',
        targetKpm: 40,
        keyBudget: 90,
      },
      {
        title: 'ぎゃ・じゃ・びゃ・ぴゃ',
        goal: 'GY・ZY（J）・BY・PY',
        kind: 'letters',
        sounds: 'ぎゃ ぎゅ ぎょ じゃ じゅ じょ びゃ びゅ びょ ぴゃ ぴゅ ぴょ',
        targetKpm: 42,
        keyBudget: 90,
      },
      {
        title: 'ちいさい ゃゅょ の ことば',
        goal: 'おちゃ、でんしゃ、きんぎょ',
        targetKpm: 54,
        keyBudget: 104,
        words: [
          ['おちゃ', '🍵'], ['いしゃ', '🩺'], ['きょう', '📅'], ['ひゃく', '💯'], ['りゅう', '🐉'],
          ['でんしゃ', '🚃'], ['きんぎょ', '🐠'], ['にんじゃ', '🥷'], ['じゅーす', '🧃'], ['やきゅう', '⚾'],
          ['ちゃわん', '🍚'], ['りょこう', '🧳'], ['しゃしん', '📷'], ['きゃべつ', '🥬'], ['ぎゅうにゅう', '🥛'],
        ],
      },
      {
        title: 'ちいさい っ',
        goal: 'つぎの もじを 2かい おす',
        targetKpm: 54,
        keyBudget: 104,
        words: [
          ['きって', '📮'], ['らっぱ', '🎺'], ['ばった', '🦗'], ['はっぱ', '🍃'], ['こっぷ', '🥛'],
          ['かっぱ', '🥒'], ['ばっと', '🏏'], ['せっけん', '🧼'], ['なっとう', '🍚'], ['さっかー', '⚽'],
          ['すりっぱ', '🥿'], ['ろけっと', '🚀'], ['ほっとけーき', '🥞'],
        ],
      },
      {
        title: 'きょうりゅう だいふんか',
        goal: 'かっこいい ことばで しょうぶ',
        targetKpm: 56,
        keyBudget: 130,
        words: [
          ['きょうりゅう', '🦖'], ['しょうぼうしゃ', '🚒'], ['きゅうきゅうしゃ', '🚑'], ['ちょこれーと', '🍫'],
          ['しゃぼんだま', '🫧'], ['ばすけっと', '🏀'], ['しゅりけん', '🥷'], ['びっくりばこ', '🎁'],
          ['ろけっと はっしゃ', '🚀'], ['じゃんぐる', '🌴'], ['きゃんぷ', '⛺'], ['かっこいい', '😎'],
          ['にんじゃ', '🥷'],
        ],
      },
    ],
  },
  {
    areaId: 'lv5-otetsudai',
    kind: 'sentences',
    baseCoins: 18,
    steps: [
      {
        title: 'あいさつ',
        goal: 'まいにち つかう ことば',
        targetKpm: 62,
        keyBudget: 108,
        words: [
          ['おはよう', '🌅'], ['こんにちは', '🙋'], ['ありがとう', '💐'], ['ごめんね', '🙇'],
          ['いただきます', '🍚'], ['ごちそうさま', '🍽️'], ['ただいま', '🏡'], ['おかえり', '🤗'],
          ['おやすみ', '🌙'], ['いってきます', '🎒'], ['どうぞ', '🎁'], ['こんばんは', '🌆'],
        ],
      },
      {
        title: 'おそうじ',
        goal: 'ぴかぴかに しよう',
        targetKpm: 66,
        keyBudget: 114,
        words: [
          ['ごみすて', '🗑️'], ['まどふき', '🪟'], ['かたづけ', '🧸'], ['ぞうきんがけ', '🧽'],
          ['おふろ そうじ', '🛁'], ['ほうきで はく', '🧹'], ['くつを ならべる', '👟'],
          ['つくえを ふく', '📝'], ['げんかん そうじ', '🚪'], ['おもちゃを しまう', '🪀'],
        ],
      },
      {
        title: 'だいどころ',
        goal: 'おいしい ごはんの じゅんび',
        targetKpm: 70,
        keyBudget: 118,
        words: [
          ['おさらを あらう', '🍽️'], ['おこめを とぐ', '🍚'], ['おはしを ならべる', '🥢'],
          ['おちゃを いれる', '🍵'], ['やさいを きる', '🥕'], ['しょっきを はこぶ', '🥣'],
          ['てーぶるを ふく', '🧽'], ['おかいもの', '🛒'], ['ごはんの じゅんび', '🍛'],
        ],
      },
      {
        title: 'かぞくの ために',
        goal: '「を」は W + O',
        targetKpm: 74,
        keyBudget: 122,
        words: [
          ['みずやり', '🪴'], ['かたたたき', '👵'], ['いぬの さんぽ', '🐕'], ['せんたくもの', '👕'],
          ['しんぶんを とる', '📰'], ['ふくを たたむ', '👚'], ['おつかい', '🛍️'],
          ['あかちゃんを あやす', '👶'], ['おふとんを しく', '🛏️'], ['にもつを もつ', '📦'],
        ],
      },
      {
        title: 'おてつだい めいじん',
        goal: 'ちらかし ゴーストを やっつけろ',
        targetKpm: 78,
        keyBudget: 164,
        words: [
          ['みんなで おそうじ', '🧹'], ['ぴかぴかの おふろ', '🛁'], ['おかたづけ めいじん', '🏅'],
          ['きれいに なったね', '✨'], ['おてつだいで にこにこ', '😊'], ['ありがとうって いわれたよ', '💐'],
          ['あしたも がんばろう', '💪'], ['おこづかい ためたよ', '🪙'], ['ごみすて', '🗑️'],
          ['ただいま', '🏡'],
        ],
      },
    ],
  },
  {
    areaId: 'lv6-master',
    kind: 'sentences',
    baseCoins: 22,
    steps: [
      {
        title: 'みじかい ぶん',
        goal: 'ひといきで うってみよう',
        targetKpm: 80,
        keyBudget: 128,
        words: [
          ['いぬが はしる', '🐕'], ['ほしが きれい', '✨'], ['そらが あおい', '🌤️'], ['ほんを よむ', '📖'],
          ['ゆきが ふった', '⛄'], ['うみで あそぶ', '🏖️'], ['おなかが すいた', '🍙'],
          ['あしたは はれ', '☀️'], ['かぜが ふいた', '🌬️'], ['ともだちと あそぶ', '🤝'],
        ],
      },
      {
        title: 'ことわざ',
        goal: 'むかしの ひとの ちえ',
        targetKpm: 84,
        keyBudget: 146,
        words: [
          ['ねこに こばん', '🐱'], ['はなより だんご', '🍡'], ['いそがば まわれ', '🔄'],
          ['ななころび やおき', '🎎'], ['さるも きから おちる', '🐵'], ['たなから ぼたもち', '🍡'],
          ['いしの うえにも さんねん', '🪨'], ['わらう かどには ふく きたる', '😄'],
          ['ちりも つもれば やまと なる', '⛰️'],
        ],
      },
      {
        title: 'はやくち ことば',
        goal: 'ゆびが からまないかな',
        targetKpm: 88,
        keyBudget: 156,
        words: [
          ['なまむぎ なまごめ なまたまご', '🥚'], ['にわには にわ にわとりが いる', '🐔'],
          ['すももも ももも もものうち', '🍑'], ['かえる ぴょこぴょこ', '🐸'],
          ['ばすがす ばくはつ', '🚌'], ['あかまきがみ あおまきがみ', '📜'],
          ['となりの きゃくは よく かき くう', '🟠'], ['とうきょう とっきょ', '🏢'],
        ],
      },
      {
        title: 'なが〜い ぶん',
        goal: 'おなじ はやさで さいごまで',
        targetKpm: 96,
        keyBudget: 168,
        words: [
          ['しんかんせんに のって でかけよう', '🚅'], ['つりすごろくで にほんを まわろう', '🎣'],
          ['まいにち れんしゅう すれば うまくなる', '📈'], ['おおきな さかなが つれたよ', '🐟'],
          ['なつやすみに うみへ いきました', '🏖️'], ['よるの そらに ほしが たくさん', '🌌'],
          ['あいすくりーむが たべたいな', '🍨'], ['みんなで たのしく あそぼう', '🎈'],
        ],
      },
      {
        title: 'まおうの しろ',
        goal: 'さいごの たいけつ',
        targetKpm: 104,
        keyBudget: 220,
        words: [
          ['ひかりの まほうを くらえ', '🌟'], ['でんせつの つるぎよ ひかれ', '🗡️'],
          ['みんなの ゆうきを ひとつに', '🤝'], ['まけないぞ まおう どらごん', '🐉'],
          ['さいごの いちげきを うけてみろ', '💥'], ['へいわな せかいを とりもどす', '🌏'],
          ['ぼくらの ぼうけんは つづく', '🧭'], ['ゆびよ はしれ', '🏃'], ['ゆうきを だそう', '🔥'],
        ],
      },
    ],
  },
];

function toPrompts(stageId: string, words: Word[] | string): TypingPrompt[] {
  const list: Word[] = typeof words === 'string' ? words.split(' ').map((w): Word => [w, '']) : words;
  return list.map(([display, emoji], i) => ({
    id: `${stageId}:${i}`,
    display,
    reading: display.replace(/ /g, ''),
    emoji,
  }));
}

/** 2もじずつの れんしゅう。ならぶ もじ → ひとつ とばし → まえに ならった もじと くみあわせ */
function letterPairs(sounds: string[], review: string[]): string {
  const n = sounds.length;
  const pairs = [
    ...sounds.map((s, i) => s + sounds[(i + 1) % n]),
    ...sounds.map((s, i) => s + sounds[(i + 2) % n]),
    ...review.map((r, i) => r + sounds[i % n]),
    ...review.map((r, i) => sounds[i % n] + r),
    ...(n <= 3 ? sounds.map((s) => s + s) : []),
  ];
  return [...new Set(pairs)].slice(0, 18).join(' ');
}

export const LEVEL_STAGES: LevelStage[] = CURRICULUM.flatMap((area, areaIndex) =>
  area.steps.map((step, i): LevelStage => {
    const id = `${area.areaId}-${i + 1}`;
    const isBoss = i === area.steps.length - 1;
    const kind = step.kind ?? area.kind;
    const inputMode: InputMode = kind === 'keys' ? 'direct' : 'romaji';
    const words = step.words ?? letterPairs(step.sounds!.split(' '), step.review?.split(' ') ?? []);
    return {
      id,
      areaId: area.areaId,
      levelNumber: areaIndex + 1,
      step: i + 1,
      isBoss,
      title: step.title,
      goal: step.goal,
      kind,
      inputMode,
      passAccuracy: PASS_ACCURACY[kind],
      newKeys: step.newKeys ?? [],
      targetKpm: step.targetKpm,
      keyBudget: step.keyBudget,
      baseCoins: area.baseCoins + (isBoss ? 6 : 0),
      sounds: step.sounds ? toPrompts(`${id}:s`, step.sounds) : [],
      prompts: toPrompts(id, words),
    };
  })
);

const STAGE_BY_ID = new Map(LEVEL_STAGES.map((s) => [s.id, s]));

/** ステージを引く。旧版の ID（エリア名だけ）は、そのエリアの 1 番目に読みかえる */
export function getStageById(id: string | null | undefined): LevelStage | null {
  if (!id) return null;
  return STAGE_BY_ID.get(id) ?? STAGE_BY_ID.get(`${id}-1`) ?? null;
}

export function getStagesOfArea(areaId: string): LevelStage[] {
  return LEVEL_STAGES.filter((s) => s.areaId === areaId);
}

export function getNextStage(stageId: string): LevelStage | null {
  const i = LEVEL_STAGES.findIndex((s) => s.id === stageId);
  return i >= 0 ? (LEVEL_STAGES[i + 1] ?? null) : null;
}

/** とっくん用：ローマ字で打つ ことばの たからばこ（重複なし） */
export const WORD_BANK: Array<TypingPrompt & { stageIndex: number }> = (() => {
  const seen = new Set<string>();
  const out: Array<TypingPrompt & { stageIndex: number }> = [];
  LEVEL_STAGES.forEach((stage, stageIndex) => {
    if (stage.kind !== 'words' && stage.kind !== 'sentences') return;
    for (const p of stage.prompts) {
      if (seen.has(p.reading)) continue;
      seen.add(p.reading);
      out.push({ ...p, stageIndex });
    }
  });
  return out;
})();
