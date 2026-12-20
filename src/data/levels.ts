import type { InputMode, LevelStage, TypingPrompt } from '../types/game';

/**
 * 8エリア・41ステージの カリキュラム。
 *
 * 1 ホーム → 2 上下のだん → 3 あいうえお・か行 → 4 清音 → 5 濁音・ん・ー
 * → 6 っ・ゃゅょ → 7 おてつだいのことば → 8 文
 * 1ステージで新しく出すキー（音）は、ひとかたまりだけにしてある。
 */

type Word = [display: string, emoji: string];

interface StepDef {
  title: string;
  goal: string;
  newKeys?: string[];
  keyBudget: number;
  words: Word[] | string;
}

interface AreaDef {
  areaId: string;
  inputMode: InputMode;
  targetKpm: number;
  baseCoins: number;
  steps: StepDef[];
}

const CURRICULUM: AreaDef[] = [
  {
    areaId: 'lv1-home',
    inputMode: 'direct',
    targetKpm: 20,
    baseCoins: 6,
    steps: [
      {
        title: 'F と J',
        goal: 'ひとさしゆびの おうち',
        newKeys: ['f', 'j'],
        keyBudget: 30,
        words: 'ff jj fj jf ffj jjf fjf jfj fjj jff',
      },
      {
        title: 'D と K',
        goal: 'なかゆびの おうち',
        newKeys: ['d', 'k'],
        keyBudget: 34,
        words: 'dd kk dk kd fd jk dkd kdk fdf jkj dfk kjd',
      },
      {
        title: 'S と L',
        goal: 'くすりゆびの おうち',
        newKeys: ['s', 'l'],
        keyBudget: 36,
        words: 'ss ll sl ls sd lk sdf lkj sls lsl dsd klk',
      },
      {
        title: 'A と ;',
        goal: 'こゆびの おうち',
        newKeys: ['a', ';'],
        keyBudget: 38,
        words: 'aa ;; a; ;a as ;l asd ;lk aja ;f; sas l;l',
      },
      {
        title: 'ゆびの おうち ぜんぶ',
        goal: '8本の ゆびで ボスに ちょうせん',
        keyBudget: 56,
        words: 'asdf jkl; fdsa ;lkj fjdk slaj a;sl dkfj sdkl asjk ljfd ;akd',
      },
    ],
  },
  {
    areaId: 'lv1-rows',
    inputMode: 'direct',
    targetKpm: 26,
    baseCoins: 8,
    steps: [
      {
        title: 'G と H',
        goal: 'よこに 1つ ジャンプ',
        newKeys: ['g', 'h'],
        keyBudget: 40,
        words: 'fg jh gf hj fgf jhj gh hg gfd hjk dfg kjh',
      },
      {
        title: 'R・T・Y・U',
        goal: 'ひとさしゆびで うえへ',
        newKeys: ['r', 'u', 't', 'y'],
        keyBudget: 44,
        words: 'fr ju frf juj ft jy ftf jyj rt uy fru jut try',
      },
      {
        title: 'E・I・W・O',
        goal: 'なかゆび・くすりゆびで うえへ',
        newKeys: ['e', 'i', 'w', 'o'],
        keyBudget: 46,
        words: 'de ki ded kik sw lo sws lol we oi wei ore ride two',
      },
      {
        title: 'V・B・N・M',
        goal: 'ひとさしゆびで したへ',
        newKeys: ['n', 'm', 'b', 'v'],
        keyBudget: 48,
        words: 'jn jm jnj jmj fb fv fbf fvf nm bv men bone moon big',
      },
      {
        title: 'Z・X・C・Q・P',
        goal: 'こゆび・くすりゆびの ジャンプ',
        newKeys: ['p', 'z', 'c', 'x', 'q'],
        keyBudget: 48,
        words: ';p ;p; az aza dc dcd sx sxs aq aqa pc zoo fox pin',
      },
      {
        title: 'ぜんぶの だん',
        goal: 'どの キーにも とどくかな',
        keyBudget: 64,
        words: 'dog cat box king milk jump frog bird lion zebra queen tiger panda',
      },
    ],
  },
  {
    areaId: 'lv1-vowels',
    inputMode: 'romaji',
    targetKpm: 34,
    baseCoins: 10,
    steps: [
      {
        title: 'あ・い・う',
        goal: 'A・I・U',
        keyBudget: 36,
        words: [
          ['あ', '🐜'], ['い', '🍓'], ['う', '🐰'], ['あい', '❤️'], ['いう', '💬'],
          ['うあ', '🎵'], ['あう', '🤝'], ['いい', '👍'], ['あいう', '🔤'], ['ういあ', '🎶'],
        ],
      },
      {
        title: 'え・お',
        goal: 'E・O',
        keyBudget: 38,
        words: [
          ['え', '🖼️'], ['お', '🍙'], ['うえ', '⬆️'], ['あお', '🔵'], ['いえ', '🏠'],
          ['おい', '📢'], ['えお', '🎵'], ['うお', '🐟'], ['えい', '🪁'], ['おおい', '🙋'],
        ],
      },
      {
        title: 'あいうえおの ことば',
        goal: '5つの おとを つなげる',
        keyBudget: 46,
        words: [
          ['あい', '❤️'], ['いえ', '🏠'], ['あお', '🔵'], ['うえ', '⬆️'], ['おう', '👑'],
          ['うお', '🐟'], ['おい', '📢'], ['あおい', '🟦'], ['おおい', '🙋'], ['いいえ', '🙅'],
          ['あいうえお', '🌈'],
        ],
      },
      {
        title: 'かきくけこ',
        goal: 'K + あいうえお',
        keyBudget: 54,
        words: [
          ['か', '🦟'], ['き', '🌳'], ['いか', '🦑'], ['かき', '🟠'], ['かお', '😀'],
          ['えき', '🚉'], ['こい', '🎏'], ['いけ', '🏞️'], ['あか', '🔴'], ['きく', '👂'],
          ['おか', '⛰️'], ['くうき', '💨'], ['おおきい', '🐘'],
        ],
      },
      {
        title: 'にじいろ チャレンジ',
        goal: 'あ行・か行の ことば',
        keyBudget: 76,
        words: [
          ['いか', '🦑'], ['かお', '😀'], ['えき', '🚉'], ['あき', '🍁'], ['こえ', '🗣️'],
          ['あかい', '🔴'], ['きかい', '🤖'], ['くうき', '💨'], ['おおきい', '🐘'], ['かきくけこ', '🎵'],
          ['あいうえお', '🌈'],
        ],
      },
    ],
  },
  {
    areaId: 'lv2-short-words',
    inputMode: 'romaji',
    targetKpm: 42,
    baseCoins: 12,
    steps: [
      {
        title: 'さしすせそ',
        goal: 'S + あいうえお',
        keyBudget: 62,
        words: [
          ['かさ', '☂️'], ['すし', '🍣'], ['あし', '🦶'], ['うし', '🐮'], ['いす', '🪑'],
          ['しお', '🧂'], ['くさ', '🌿'], ['あさ', '🌅'], ['せかい', '🌏'], ['すいか', '🍉'],
          ['おかし', '🍬'], ['うそ', '🤥'], ['さしすせそ', '🎵'],
        ],
      },
      {
        title: 'たちつてと',
        goal: 'T + あいうえお',
        keyBudget: 66,
        words: [
          ['たこ', '🐙'], ['くち', '👄'], ['つき', '🌙'], ['くつ', '👟'], ['うた', '🎤'],
          ['いと', '🧵'], ['たけ', '🎋'], ['とけい', '⏰'], ['たいこ', '🥁'], ['つくえ', '📝'],
          ['おとこ', '👦'], ['ちかてつ', '🚇'], ['たちつてと', '🎵'],
        ],
      },
      {
        title: 'な行・は行',
        goal: 'N と H',
        keyBudget: 70,
        words: [
          ['ねこ', '🐱'], ['いぬ', '🐶'], ['はな', '🌸'], ['ふね', '⛵'], ['ほし', '⭐'],
          ['なす', '🍆'], ['かに', '🦀'], ['おに', '👹'], ['ほね', '🦴'], ['はし', '🥢'],
          ['さかな', '🐟'], ['ひこうき', '✈️'], ['きのこ', '🍄'],
        ],
      },
      {
        title: 'ま・や・ら・わ行',
        goal: 'M・Y・R・W',
        keyBudget: 76,
        words: [
          ['やま', '⛰️'], ['くるま', '🚗'], ['さくら', '🌸'], ['みみ', '👂'], ['むし', '🐛'],
          ['ゆき', '❄️'], ['よる', '🌃'], ['とり', '🐦'], ['わに', '🐊'], ['さる', '🐵'],
          ['かめ', '🐢'], ['もも', '🍑'], ['くり', '🌰'], ['りす', '🐿️'], ['ろうそく', '🕯️'],
        ],
      },
      {
        title: 'もりの なかまたち',
        goal: 'なが〜い ことばに ちょうせん',
        keyBudget: 104,
        words: [
          ['ひまわり', '🌻'], ['かたつむり', '🐌'], ['しろくま', '🐻'], ['ふくろう', '🦉'],
          ['にわとり', '🐔'], ['さつまいも', '🍠'], ['かみなり', '⚡'], ['かまきり', '🦗'],
          ['あひる', '🦆'], ['こうもり', '🦇'], ['あめ', '☔'], ['かわ', '🏞️'],
        ],
      },
    ],
  },
  {
    areaId: 'lv3-animals-food',
    inputMode: 'romaji',
    targetKpm: 48,
    baseCoins: 14,
    steps: [
      {
        title: 'が行・ざ行',
        goal: 'てんてん「゛」　G と Z',
        keyBudget: 76,
        words: [
          ['かぎ', '🔑'], ['うさぎ', '🐰'], ['めがね', '👓'], ['ぞう', '🐘'], ['かぜ', '🌬️'],
          ['みず', '💧'], ['ひつじ', '🐑'], ['くじら', '🐳'], ['いちご', '🍓'], ['たまご', '🥚'],
          ['かぞく', '👪'], ['ねずみ', '🐭'], ['おにぎり', '🍙'], ['ごま', '🫘'],
        ],
      },
      {
        title: 'だ行・ば行',
        goal: 'てんてん「゛」　D と B',
        keyBudget: 80,
        words: [
          ['ぶた', '🐷'], ['かば', '🦛'], ['えび', '🦐'], ['ばなな', '🍌'], ['まど', '🪟'],
          ['ぶどう', '🍇'], ['こども', '🧒'], ['ぼうし', '🧢'], ['へび', '🐍'], ['そば', '🍜'],
          ['ゆび', '☝️'], ['とびばこ', '🤸'], ['どうぶつ', '🦁'], ['だるま', '🎎'],
        ],
      },
      {
        title: 'ぱ行',
        goal: 'まる「゜」　P',
        keyBudget: 82,
        words: [
          ['ぴあの', '🎹'], ['ぴざ', '🍕'], ['ぱずる', '🧩'], ['ぱすた', '🍝'], ['ぽすと', '📮'],
          ['ぽてと', '🍟'], ['ぴかぴか', '✨'], ['ぱくぱく', '😋'], ['ぽかぽか', '☀️'],
          ['ぺこぺこ', '🍽️'], ['ぷるぷる', '🍮'], ['ぺらぺら', '📄'],
        ],
      },
      {
        title: 'ん と ー',
        goal: 'ん は N を 2かい　ー は みぎうえ',
        newKeys: ['-'],
        keyBudget: 88,
        words: [
          ['りんご', '🍎'], ['ぱんだ', '🐼'], ['みかん', '🍊'], ['ぺんぎん', '🐧'], ['けーき', '🍰'],
          ['らーめん', '🍜'], ['かれー', '🍛'], ['めろん', '🍈'], ['きりん', '🦒'], ['どーなつ', '🍩'],
          ['ぷりん', '🍮'], ['ぱん', '🍞'], ['すーぷ', '🍲'], ['でんわ', '☎️'], ['ぴーまん', '🫑'],
        ],
      },
      {
        title: 'おいしい みなとの ごちそう',
        goal: 'たべもの ぜんぶ うてるかな',
        keyBudget: 126,
        words: [
          ['はんばーぐ', '🍔'], ['とうもろこし', '🌽'], ['からあげ', '🍗'], ['おむらいす', '🍳'],
          ['ちーず', '🧀'], ['えびふらい', '🍤'], ['めろんぱん', '🍈'], ['かれーらいす', '🍛'],
          ['おこのみやき', '🥘'], ['そふとくりーむ', '🍦'], ['らーめん', '🍜'], ['ぶどう', '🍇'],
          ['うどん', '🍲'],
        ],
      },
    ],
  },
  {
    areaId: 'lv4-small-kana',
    inputMode: 'romaji',
    targetKpm: 54,
    baseCoins: 16,
    steps: [
      {
        title: 'ちいさい っ',
        goal: 'つぎの もじを 2かい おす',
        keyBudget: 92,
        words: [
          ['きって', '📮'], ['らっぱ', '🎺'], ['かっぱ', '🥒'], ['せっけん', '🧼'], ['ばった', '🦗'],
          ['さっかー', '⚽'], ['ろけっと', '🚀'], ['こっぷ', '🥛'], ['はっぱ', '🍃'], ['なっとう', '🍚'],
          ['すりっぱ', '🥿'], ['ほっとけーき', '🥞'], ['ばっと', '🏏'],
        ],
      },
      {
        title: 'きゃ・しゃ の なかま',
        goal: 'KY と SY（SH）',
        keyBudget: 98,
        words: [
          ['きゃべつ', '🥬'], ['しゃしん', '📷'], ['でんしゃ', '🚃'], ['きゅうり', '🥒'], ['やきゅう', '⚾'],
          ['しゅくだい', '📚'], ['いしゃ', '🩺'], ['じてんしゃ', '🚲'], ['としょかん', '🏛️'],
          ['きょうしつ', '🏫'], ['しょうゆ', '🍶'], ['きょう', '📅'],
        ],
      },
      {
        title: 'ちゃ・りゃ の なかま',
        goal: 'TY（CH）と RY・NY・HY',
        keyBudget: 100,
        words: [
          ['ちゃわん', '🍚'], ['おちゃ', '🍵'], ['ちょうちょ', '🦋'], ['りょこう', '🧳'], ['りゅう', '🐉'],
          ['ちゅうしゃ', '💉'], ['ひゃく', '💯'], ['ちょきん', '🐷'], ['りょうり', '🍳'],
          ['こんにゃく', '🍢'], ['ひょう', '🐆'], ['にょろにょろ', '🐍'],
        ],
      },
      {
        title: 'ぎゃ・じゃ の なかま',
        goal: 'GY と ZY（J）・BY・PY',
        keyBudget: 104,
        words: [
          ['ぎゅうにゅう', '🥛'], ['にんじゃ', '🥷'], ['じゃがいも', '🥔'], ['じゅーす', '🧃'],
          ['きんぎょ', '🐠'], ['ぎょうざ', '🥟'], ['びょういん', '🏥'], ['じょうろ', '🪴'],
          ['じゃんけん', '✊'], ['はっぴょう', '🎤'], ['じゅうえん', '🪙'],
        ],
      },
      {
        title: 'きょうりゅう だいふんか',
        goal: 'かっこいい ことばで しょうぶ',
        keyBudget: 146,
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
    inputMode: 'romaji',
    targetKpm: 60,
    baseCoins: 18,
    steps: [
      {
        title: 'あいさつ',
        goal: 'まいにち つかう ことば',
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
    inputMode: 'romaji',
    targetKpm: 68,
    baseCoins: 22,
    steps: [
      {
        title: 'みじかい ぶん',
        goal: 'ひといきで うってみよう',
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

function toPrompts(stageId: string, mode: InputMode, words: Word[] | string): TypingPrompt[] {
  if (typeof words === 'string') {
    return words.split(' ').map((w, i) => ({
      id: `${stageId}:${i}`,
      display: w,
      reading: w,
      emoji: '',
    }));
  }
  return words.map(([display, emoji], i) => ({
    id: `${stageId}:${i}`,
    display,
    reading: mode === 'romaji' ? display.replace(/ /g, '') : display,
    emoji,
  }));
}

export const LEVEL_STAGES: LevelStage[] = CURRICULUM.flatMap((area, areaIndex) =>
  area.steps.map((step, i): LevelStage => {
    const id = `${area.areaId}-${i + 1}`;
    const isBoss = i === area.steps.length - 1;
    return {
      id,
      areaId: area.areaId,
      levelNumber: areaIndex + 1,
      step: i + 1,
      isBoss,
      title: step.title,
      goal: step.goal,
      inputMode: area.inputMode,
      newKeys: step.newKeys ?? [],
      targetKpm: area.targetKpm + i * 2,
      keyBudget: step.keyBudget,
      baseCoins: area.baseCoins + (isBoss ? 6 : 0),
      prompts: toPrompts(id, area.inputMode, step.words),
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
    if (stage.inputMode !== 'romaji') return;
    for (const p of stage.prompts) {
      if (seen.has(p.reading)) continue;
      seen.add(p.reading);
      out.push({ ...p, stageIndex });
    }
  });
  return out;
})();
