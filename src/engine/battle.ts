import type {
  DefeatedMonster,
  KeyEvent,
  LevelStage,
  PlayMode,
  RomajiStyle,
  SessionResult,
  TypingPrompt,
} from '../types/game';
import {
  bondLevel,
  getAreaMeta,
  type CompanionDef,
  type MonsterDef,
  type MonsterTrait,
} from '../data/adventure';
import type { WeaponDef } from '../data/weapons';
import {
  createTypingState,
  getCandidatesAt,
  getDefaultRomaji,
  getTypingGuide,
  processKeyInput,
  type TypingState,
} from './romaji';
import { pick, shuffle, type Rng } from './random';
import {
  ActiveClock,
  calculateAccuracy,
  calculateCoins,
  calculateKpm,
  judgeMedals,
} from './scoring';

/**
 * 戦闘の しくみ（画面から独立。時間は tick(ms) で進める）
 *
 * - 1打ごとに ダメージ。ことばを ミスなしで打ちきると かいしん
 * - カードが2まい出るステージでは、打ちはじめた方の カードを使う
 * - ゲージが まんたんなら スペースキーで ひっさつわざ
 * - ボスは 体力が半分になると「おおわざ」をためる。長いことばを打ちきると ふせげる
 * - のんびり（practice）では 敵は こうげきしない
 */

export const MAX_HEARTS = 5;
export const SPECIAL_KEYS_WORTH = 14;
/** 敵の こうげき1回までに、いつもの はやさで 何語 打てるか */
const ATTACK_WORDS = 1.8;
const MIN_ATTACK_MS = 2000;
const GAUGE_PER_KEY = 3.2;
const COUNTER_FROM = 0.62;
const ARMOR_LEAK = 0.4;
const ARMOR_MAX_TRIES = 3;
export const SHINY_RATE = 0.07;

export type CardKind = 'attack' | 'strong' | 'star' | 'heal' | 'guard';

export const CARD_INFO: Record<CardKind, { label: string; effect: string }> = {
  attack: { label: 'こうげき', effect: '' },
  strong: { label: 'つよい', effect: 'ダメージ 1.6ばい' },
  star: { label: 'スター', effect: 'ひっさつゲージ アップ' },
  heal: { label: 'かいふく', effect: 'ハート +1' },
  guard: { label: 'ふせぐ', effect: 'おおわざを はねかえせ！' },
};

const CARD_POWER: Record<CardKind, number> = {
  attack: 1,
  strong: 1.6,
  star: 0.9,
  heal: 0.8,
  guard: 1,
};

export interface BattleCard {
  id: number;
  kind: CardKind;
  prompt: TypingPrompt;
  typing: TypingState;
  misses: number;
}

export interface BattleEnemy {
  uid: number;
  monster: MonsterDef;
  trait: MonsterTrait;
  shiny: boolean;
  maxHp: number;
  hp: number;
  armor: boolean;
  armorTries: number;
  bigMoveUsed: boolean;
}

export type BattleEvent =
  | { type: 'hit'; damage: number; blocked: boolean }
  | { type: 'miss'; expected: string | null; pressed: string }
  | { type: 'guarded' }
  | { type: 'word'; kind: CardKind; crit: boolean; counter: boolean; damage: number }
  | { type: 'armorBreak' }
  | { type: 'armorHold' }
  | { type: 'heal' }
  | { type: 'gaugeFull' }
  | { type: 'special'; damage: number }
  | { type: 'enemyAttack'; hearts: number }
  | { type: 'rescue' }
  | { type: 'bigMoveStart' }
  | { type: 'bigMoveBlocked' }
  | { type: 'bigMoveHit' }
  | { type: 'enemyDown'; enemy: BattleEnemy }
  | { type: 'enemyEnter'; enemy: BattleEnemy }
  | { type: 'won' };

export interface BattleOptions {
  stage: LevelStage;
  playMode: PlayMode;
  romajiStyle: RomajiStyle;
  cardChoice: boolean;
  companion: CompanionDef | null;
  companionBattles: number;
  weapon: WeaponDef;
  rng?: Rng;
}

function firstKeys(prompt: TypingPrompt, stage: LevelStage, style: RomajiStyle): Set<string> {
  if (stage.inputMode === 'direct') return new Set([prompt.reading[0].toLowerCase()]);
  return new Set(getCandidatesAt(prompt.reading, 0, style).map((c) => c.romaji[0]));
}

export function stageUsesCards(stage: LevelStage): boolean {
  return stage.levelNumber > 3 && stage.kind !== 'letters';
}

export class Battle {
  readonly stage: LevelStage;
  readonly playMode: PlayMode;
  readonly enemies: BattleEnemy[];
  readonly companion: CompanionDef | null;
  readonly companionLevel: number;

  enemyIndex = 0;
  cards: BattleCard[] = [];
  /** えらんだカードの番号。まだなら null */
  selected: number | null = null;
  hearts = MAX_HEARTS;
  combo = 0;
  maxCombo = 0;
  correct = 0;
  misses = 0;
  gauge = 0;
  counters = 0;
  specials = 0;
  downs = 0;
  guardsLeft = 0;
  /** ひるんでいる ことばの数（ダメージ2ばい） */
  stun = 0;
  started = false;
  won = false;
  bigMove = false;
  attackMs = 0;
  attackTotalMs = 1;
  /** この子が 1打に かける時間（考える時間もふくむ） */
  private paceMs: number;
  private sinceWordMs = 0;
  private readonly avgKeys: number;
  /** 1つずつ 打つ もじ（のこり） */
  private warmup: TypingPrompt[];
  defeated: DefeatedMonster[] = [];
  keyEvents: KeyEvent[] = [];

  private readonly style: RomajiStyle;
  private readonly cardChoice: boolean;
  private readonly weapon: WeaponDef;
  private readonly rng: Rng;
  private readonly clock = new ActiveClock();
  private readonly shortPool: TypingPrompt[];
  private readonly longPool: TypingPrompt[];
  private recent: string[] = [];
  private nextId = 1;
  private lastKeyAt: number | null = null;

  constructor(o: BattleOptions) {
    this.stage = o.stage;
    this.playMode = o.playMode;
    this.style = o.romajiStyle;
    this.companion = o.companion;
    this.companionLevel = bondLevel(o.companionBattles);
    this.weapon = o.weapon;
    this.rng = o.rng ?? Math.random;
    this.cardChoice = o.cardChoice && stageUsesCards(o.stage);
    const skill = o.companion?.skillType;
    this.guardsLeft = skill === 'combo-guard' ? 2 : skill === 'legend-aura' ? 1 : 0;

    const sorted = [...o.stage.prompts].sort(
      (a, b) => this.romajiLength(a) - this.romajiLength(b)
    );
    const half = Math.ceil(sorted.length / 2);
    this.shortPool = this.cardChoice ? sorted.slice(0, Math.max(half, 5)) : sorted;
    this.longPool = sorted.slice(-Math.max(half, 5));

    const mean = (pool: TypingPrompt[]) =>
      pool.reduce((sum, x) => sum + this.romajiLength(x), 0) / pool.length;
    // カードを えらべるときは、みじかい ことばを 打つことが 多い
    this.avgKeys = (mean(this.shortPool) + mean(sorted)) / 2;
    this.paceMs = (60_000 / o.stage.targetKpm) * 1.3;
    this.warmup = this.buildWarmup();

    this.enemies = this.createEnemies();
    this.resetAttack();
    this.drawCards();
  }

  get enemy(): BattleEnemy {
    return this.enemies[Math.min(this.enemyIndex, this.enemies.length - 1)];
  }

  /** 戦闘ぜんたいの すすみぐあい 0..1 */
  get progress(): number {
    const total = this.enemies.reduce((s, e) => s + e.maxHp, 0);
    const left = this.enemies.reduce((s, e) => s + Math.max(0, e.hp), 0);
    return 1 - left / total;
  }

  get attackRatio(): number {
    return Math.min(1, this.attackMs / this.attackTotalMs);
  }

  get gaugeFull(): boolean {
    return this.gauge >= 100;
  }

  /** いま打っているカード。2まいから選ぶ前は null */
  get activeCard(): BattleCard | null {
    if (this.selected !== null) return this.cards[this.selected];
    return this.cards.length === 1 ? this.cards[0] : null;
  }

  /** つぎに打てるキー（選ぶ前は2つ） */
  get nextKeys(): string[] {
    const list = this.activeCard ? [this.activeCard] : this.cards;
    return list
      .map((c) => getTypingGuide(c.typing).nextKey)
      .filter((k): k is string => k !== null);
  }

  private skillScale(): number {
    return 1 + (this.companionLevel - 1) * 0.1;
  }

  private get keyDamage(): number {
    const skill = this.companion?.skillType;
    const companionMul =
      skill === 'power-up'
        ? 1 + 0.2 * this.skillScale()
        : skill === 'legend-aura'
          ? 1 + 0.15 * this.skillScale()
          : 1;
    const comboMul = 1 + Math.min(0.4, Math.floor(this.combo / 10) * 0.1);
    return 10 * this.weapon.powerMultiplier * companionMul * comboMul * (this.stun > 0 ? 2 : 1);
  }

  private romajiLength(p: TypingPrompt): number {
    return getDefaultRomaji(p.reading, this.stage.inputMode, this.style).length;
  }

  private createEnemies(): BattleEnemy[] {
    const area = getAreaMeta(this.stage.areaId);
    const total = this.stage.keyBudget * 10;
    const order = [area.minions[0], area.minions[1], area.minions[2]];
    // ステージごとに 先頭を ずらして、いろいろな敵に会えるようにする
    const shift = (this.stage.step - 1) % order.length;
    const minions = order.map((_, i) => order[(i + shift) % order.length]);
    const line = this.stage.isBoss
      ? [
          { monster: minions[0], share: 0.2 },
          { monster: minions[1], share: 0.22 },
          { monster: area.boss, share: 0.58 },
        ]
      : [
          { monster: minions[0], share: 0.3 },
          { monster: minions[1], share: 0.32 },
          { monster: minions[2], share: 0.38 },
        ];
    return line.map(({ monster, share }, i) => {
      // ローマ字を使わない エリアでは「かくれんぼ」は成り立たない
      const trait =
        monster.trait === 'hider' && this.stage.inputMode === 'direct' ? 'normal' : monster.trait;
      const hpMul = trait === 'quick' ? 0.8 : 1;
      const maxHp = Math.round(total * share * hpMul);
      return {
        uid: i + 1,
        monster,
        trait,
        shiny: !monster.isBoss && this.rng() < SHINY_RATE,
        maxHp,
        hp: maxHp,
        armor: trait === 'armor',
        armorTries: 0,
        bigMoveUsed: false,
      };
    });
  }

  /**
   * 敵の こうげきの 間かくは、この子が「いま」打っている はやさに あわせる。
   * おそい子には 待ち、はやい子には すぐ来るので、だれでも カウンターの チャンスが めぐってくる。
   */
  private resetAttack(): void {
    // 1文字ずつの あいだは ことばより みじかいので、敵も そのぶん 早く うごく
    const keys = this.warmup.length > 0 ? this.romajiLength(this.warmup[0]) : this.avgKeys;
    let ms = this.paceMs * keys * ATTACK_WORDS + 300;
    if (this.enemy.trait === 'quick') ms *= 0.75;
    if (this.companion?.skillType === 'counter-boost') ms *= 1.2;
    this.attackTotalMs = Math.max(MIN_ATTACK_MS, ms);
    this.attackMs = 0;
  }

  private learnPace(wordLength: number): void {
    const basis = 60_000 / this.stage.targetKpm;
    const now = Math.min(basis * 2.4, Math.max(basis * 0.3, this.sinceWordMs / wordLength));
    this.paceMs = this.paceMs * 0.65 + now * 0.35;
    this.sinceWordMs = 0;
  }

  /** ならう もじが あるステージの はじめの 6わりは、1文字ずつ。1回めは ならんだ じゅん、2回めからは まぜて出す */
  private buildWarmup(): TypingPrompt[] {
    const { sounds } = this.stage;
    if (sounds.length === 0) return [];
    const keys = sounds.reduce((sum, x) => sum + this.romajiLength(x), 0);
    const rounds = Math.min(4, Math.max(1, Math.round((this.stage.keyBudget * 0.6) / keys)));
    const out: TypingPrompt[] = [];
    for (let i = 0; i < rounds; i++) {
      let next = i === 0 ? sounds : shuffle(sounds, this.rng);
      // つなぎめで 同じ おとが つづかないように
      if (next.length > 1 && next[0] === out[out.length - 1]) next = [...next.slice(1), next[0]];
      out.push(...next);
    }
    return out;
  }

  /** みじかい ことばから はじめて、敵を 半分 たおすころに ぜんぶ 出てくる */
  private opened(pool: TypingPrompt[]): TypingPrompt[] {
    return pool.slice(0, Math.max(5, Math.ceil(pool.length * (0.5 + this.progress))));
  }

  private makeCard(kind: CardKind, prompt: TypingPrompt): BattleCard {
    this.recent = [prompt.id, ...this.recent].slice(0, 4);
    return {
      id: this.nextId++,
      kind,
      prompt,
      typing: createTypingState(prompt.reading, this.stage.inputMode, this.style),
      misses: 0,
    };
  }

  private drawPrompt(pool: TypingPrompt[], avoidKeys?: Set<string>): TypingPrompt | null {
    const ok = pool.filter((p) => {
      if (!avoidKeys) return true;
      for (const k of firstKeys(p, this.stage, this.style)) if (avoidKeys.has(k)) return false;
      return true;
    });
    if (ok.length === 0) return null;
    const fresh = ok.filter((p) => !this.recent.includes(p.id));
    return pick(fresh.length > 0 ? fresh : ok, this.rng);
  }

  private drawCards(): void {
    this.selected = null;
    this.lastKeyAt = null;
    if (this.bigMove) {
      const guard = this.makeCard('guard', this.drawPrompt(this.longPool)!);
      this.cards = [guard];
      // おおわざは、その ことばを いつもの はやさで 打って まにあう長さ
      this.attackTotalMs = this.paceMs * this.romajiLength(guard.prompt) * 1.7 + 2000;
      this.attackMs = 0;
      return;
    }
    const sound = this.warmup.shift();
    if (sound) {
      this.cards = [this.makeCard('attack', sound)];
      return;
    }
    const first = this.makeCard('attack', this.drawPrompt(this.opened(this.shortPool))!);
    this.cards = [first];
    if (!this.cardChoice) return;

    const hurt = this.playMode === 'challenge' && this.hearts < MAX_HEARTS;
    const kind: CardKind =
      hurt && this.rng() < 0.5 ? 'heal' : !this.gaugeFull && this.rng() < 0.35 ? 'star' : 'strong';
    const second = this.drawPrompt(
      this.opened(kind === 'strong' ? this.longPool : this.shortPool),
      firstKeys(first.prompt, this.stage, this.style)
    );
    if (second) this.cards.push(this.makeCard(kind, second));
  }

  private damage(amount: number): number {
    const dealt = Math.max(1, Math.round(amount));
    this.enemy.hp = Math.max(0, this.enemy.hp - dealt);
    return dealt;
  }

  private addGauge(amount: number, events: BattleEvent[]): void {
    if (this.gauge >= 100) return;
    const mul = this.companion?.skillType === 'fever-fast' ? 1 + 0.5 * this.skillScale() : 1;
    this.gauge = Math.min(100, this.gauge + amount * mul);
    if (this.gauge >= 100) events.push({ type: 'gaugeFull' });
  }

  press(rawChar: string, now: number): BattleEvent[] {
    if (this.won) return [];
    const char = rawChar.toLowerCase();
    if (char === ' ') return this.special();

    const events: BattleEvent[] = [];
    this.started = true;
    this.clock.mark(now);

    const open =
      this.selected !== null ? [this.selected] : this.cards.map((_, index) => index);
    const hits = open
      .map((index) => ({ index, res: processKeyInput(this.cards[index].typing, char) }))
      .filter((h) => h.res.accepted);

    if (hits.length === 0) {
      this.onMiss(char, events);
      return events;
    }

    const { index, res } = hits[0];
    const card = this.cards[index];
    this.selected = index;
    card.typing = res.nextState;

    this.keyEvents.push({
      key: char,
      ok: true,
      ms: this.lastKeyAt === null ? null : now - this.lastKeyAt,
    });
    this.lastKeyAt = now;
    this.correct += 1;
    this.combo += 1;
    this.maxCombo = Math.max(this.maxCombo, this.combo);
    this.addGauge(GAUGE_PER_KEY, events);

    const blocked = this.enemy.armor;
    const dealt = this.damage(
      this.keyDamage * CARD_POWER[card.kind] * (blocked ? ARMOR_LEAK : 1)
    );
    events.push({ type: 'hit', damage: dealt, blocked });

    if (res.wordCompleted) this.onWord(card, events);
    return events;
  }

  private onMiss(pressed: string, events: BattleEvent[]): void {
    const card = this.activeCard;
    const expected = card ? getTypingGuide(card.typing).nextKey : null;
    if (expected) this.keyEvents.push({ key: expected, ok: false, ms: null, pressed });
    this.misses += 1;
    if (card) card.misses += 1;

    if (this.guardsLeft > 0 && this.combo >= 5) {
      this.guardsLeft -= 1;
      events.push({ type: 'guarded' });
    } else {
      this.combo = 0;
    }
    events.push({ type: 'miss', expected, pressed });
  }

  private onWord(card: BattleCard, events: BattleEvent[]): void {
    const len = card.typing.completedRomaji.length;
    if (this.playMode === 'challenge') this.learnPace(len);
    const skill = this.companion?.skillType;
    const crit = card.misses === 0;
    let bonus = 0;

    if (this.enemy.armor) {
      this.enemy.armorTries += 1;
      if (crit || this.enemy.armorTries >= ARMOR_MAX_TRIES) {
        this.enemy.armor = false;
        events.push({ type: 'armorBreak' });
      } else {
        events.push({ type: 'armorHold' });
      }
    }

    if (crit) bonus += len * this.keyDamage * (skill === 'crit-boost' ? 0.6 * this.skillScale() : 0.3);

    let counter = false;
    if (card.kind === 'guard') {
      this.bigMove = false;
      this.stun = 2;
      this.resetAttack();
      events.push({ type: 'bigMoveBlocked' });
    } else {
      if (this.stun > 0) this.stun -= 1;
      if (this.playMode === 'challenge') {
        counter = this.attackRatio >= COUNTER_FROM;
        if (counter) {
          this.counters += 1;
          bonus += len * this.keyDamage * (skill === 'counter-boost' ? 1.2 * this.skillScale() : 0.6);
          this.resetAttack();
        } else {
          this.attackMs = Math.max(0, this.attackMs - this.attackTotalMs * 0.35);
        }
      }
    }

    if (card.kind === 'heal') {
      this.hearts = Math.min(MAX_HEARTS, this.hearts + 1);
      events.push({ type: 'heal' });
    }
    if (card.kind === 'star') this.addGauge(30, events);

    const dealt = bonus > 0 ? this.damage(bonus) : 0;
    events.push({ type: 'word', kind: card.kind, crit, counter, damage: dealt });

    if (this.enemy.hp <= 0) {
      this.onEnemyDown(events);
      return;
    }
    this.maybeBigMove(events);
    this.drawCards();
  }

  private maybeBigMove(events: BattleEvent[]): void {
    const e = this.enemy;
    if (!e.monster.isBoss || e.bigMoveUsed || e.hp > e.maxHp * 0.55) return;
    e.bigMoveUsed = true;
    this.bigMove = true;
    events.push({ type: 'bigMoveStart' });
  }

  private onEnemyDown(events: BattleEvent[]): void {
    const down = this.enemy;
    this.defeated.push({ monsterId: down.monster.id, shiny: down.shiny });
    this.bigMove = false;
    this.stun = 0;
    this.sinceWordMs = 0;
    events.push({ type: 'enemyDown', enemy: down });
    this.enemyIndex += 1;
    if (this.enemyIndex >= this.enemies.length) {
      this.won = true;
      this.cards = [];
      this.selected = null;
      events.push({ type: 'won' });
      return;
    }
    this.resetAttack();
    this.drawCards();
    events.push({ type: 'enemyEnter', enemy: this.enemy });
  }

  /** スペースキー：ひっさつわざ */
  special(): BattleEvent[] {
    if (this.won || !this.gaugeFull) return [];
    const events: BattleEvent[] = [];
    this.gauge = 0;
    this.specials += 1;
    this.enemy.armor = false;
    const mul = this.companion?.skillType === 'fever-extend' ? 1 + 0.5 * this.skillScale() : 1;
    const dealt = this.damage(this.keyDamage * SPECIAL_KEYS_WORTH * mul);
    events.push({ type: 'special', damage: dealt });
    if (this.enemy.hp <= 0) {
      this.onEnemyDown(events);
    } else if (!this.bigMove && this.selected === null) {
      this.maybeBigMove(events);
      if (this.bigMove) this.drawCards();
    }
    return events;
  }

  tick(ms: number): BattleEvent[] {
    if (!this.started || this.won || this.playMode !== 'challenge') return [];
    this.attackMs += ms;
    this.sinceWordMs += ms;
    if (this.attackMs < this.attackTotalMs) return [];

    const events: BattleEvent[] = [];
    if (this.bigMove) {
      this.bigMove = false;
      this.hearts -= 2;
      events.push({ type: 'bigMoveHit' });
      this.resetAttack();
      this.drawCards();
    } else {
      this.hearts -= 1;
      events.push({ type: 'enemyAttack', hearts: Math.max(0, this.hearts) });
      this.resetAttack();
    }
    if (this.hearts <= 0) {
      // ゲームオーバーには しない。おともが たすけてくれる
      this.hearts = MAX_HEARTS;
      this.downs += 1;
      this.combo = 0;
      events.push({ type: 'rescue' });
    }
    return events;
  }

  /** ポーズから もどるとき：空いた時間を はやさに数えない */
  resumeFromPause(): void {
    this.clock.skip();
    this.lastKeyAt = null;
  }

  result(firstClear: boolean, playedAt: string): SessionResult {
    const accuracy = calculateAccuracy(this.correct, this.misses);
    const activeSec = Number(this.clock.seconds.toFixed(1));
    const kpm = calculateKpm(this.correct, activeSec);
    const medals = judgeMedals(this.stage, accuracy, kpm);
    const skill = this.companion?.skillType;
    const bonusRate =
      skill === 'point-up'
        ? 0.25 * this.skillScale()
        : skill === 'legend-aura'
          ? 0.15 * this.skillScale()
          : 0;
    return {
      stageId: this.stage.id,
      playMode: this.playMode,
      correctKeys: this.correct,
      missKeys: this.misses,
      maxCombo: this.maxCombo,
      activeSec,
      accuracy,
      kpm,
      medals,
      coins: calculateCoins({
        stage: this.stage,
        playMode: this.playMode,
        medals,
        firstClear: firstClear && medals.clear,
        shinyCount: this.defeated.filter((d) => d.shiny).length,
        bonusRate,
      }),
      counters: this.counters,
      specials: this.specials,
      downs: this.downs,
      defeated: this.defeated,
      keyEvents: this.keyEvents,
      playedAt,
    };
  }
}
