import React, { useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { Heart, Keyboard as KeyboardIcon, Pause } from 'lucide-react';
import type { PlayerAccount } from '../types/account';
import type { LevelStage, PlayMode, RomajiStyle, SessionResult } from '../types/game';
import { getAreaMeta, getCompanionById, TRAIT_INFO } from '../data/adventure';
import { getKeyDefinition } from '../data/keyboard';
import { getWeaponById } from '../data/weapons';
import {
  Battle,
  CARD_INFO,
  MAX_HEARTS,
  type BattleCard,
  type BattleEnemy,
  type BattleEvent,
} from '../engine/battle';
import { getDefaultRomaji } from '../engine/romaji';
import { soundEngine, speakJapanese } from '../engine/sound';
import { useHint } from '../hooks/useHint';
import { useTypingKeys } from '../hooks/useTypingKeys';
import { AreaScene, SCENE_PALETTE } from './AreaScene';
import { CharacterArt, HeroArt } from './GameArt';
import { fingerHint, Keyboard, type KeyFlash } from './Keyboard';
import { PromptText } from './PromptText';
import { Button, KeyCapLabel } from './ui';

const LESSON_PRESSES = 3;

/** いま ならっている キー（ゆびと もじの ステージだけ）。「か行」なら K と A・I・U・E・O */
function focusKeys(stage: LevelStage, style: RomajiStyle): ReadonlySet<string> | null {
  if (stage.kind !== 'keys' && stage.kind !== 'letters') return null;
  const prompts = stage.kind === 'keys' ? stage.prompts : stage.sounds;
  return new Set(prompts.flatMap((p) => [...getDefaultRomaji(p.reading, stage.inputMode, style).toLowerCase()]));
}

interface Effect {
  id: number;
  kind: 'shot' | 'num' | 'spark' | 'heart';
  text?: string;
  tone?: string;
}

interface Banner {
  id: number;
  text: string;
  sub?: string;
  tone: 'good' | 'danger' | 'info' | 'special';
}

interface BattleScreenProps {
  stage: LevelStage;
  playMode: PlayMode;
  account: PlayerAccount;
  onFinish: (result: SessionResult) => void;
  onExit: () => void;
}

export const BattleScreen: React.FC<BattleScreenProps> = ({
  stage,
  playMode,
  account,
  onFinish,
  onExit,
}) => {
  const { settings, keyStats } = account;
  const area = getAreaMeta(stage.areaId);
  const companion = getCompanionById(account.selectedCompanionId);
  const weapon = getWeaponById(account.selectedWeaponId);
  const focus = useMemo(() => focusKeys(stage, settings.romajiStyle), [stage, settings.romajiStyle]);

  const [battle] = useState(
    () =>
      new Battle({
        stage,
        playMode,
        romajiStyle: settings.romajiStyle,
        cardChoice: settings.cardChoice,
        companion,
        companionBattles: companion ? (account.bond[companion.id] ?? 0) : 0,
        weapon,
      })
  );
  // はじめてのキーが あるステージでは、戦う前に 指の動きを ためす
  const [lesson, setLesson] = useState(() => ({
    keys: stage.newKeys.filter((k) => (keyStats[k]?.n ?? 0) < LESSON_PRESSES),
    index: 0,
    count: 0,
  }));
  const inLesson = lesson.index < lesson.keys.length;

  const [, redraw] = useReducer((n: number) => n + 1, 0);
  const [paused, setPaused] = useState(false);
  const [missRun, setMissRun] = useState(0);
  const [flash, setFlash] = useState<KeyFlash | null>(null);
  const [effects, setEffects] = useState<Effect[]>([]);
  const [banner, setBanner] = useState<Banner | null>(null);
  const [ghost, setGhost] = useState<BattleEnemy | null>(null);
  const [speech, setSpeech] = useState<{ id: number; text: string } | null>(null);
  const [motion, setMotion] = useState({ hero: 0, enemy: 0, attack: 0, special: 0 });

  const serial = useRef(1);
  const timers = useRef<number[]>([]);
  const later = useCallback((fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  }, []);
  useEffect(() => {
    const list = timers.current;
    return () => list.forEach((t) => window.clearTimeout(t));
  }, []);

  const addEffect = (e: Omit<Effect, 'id'>, ms: number) => {
    const id = serial.current++;
    setEffects((list) => [...list.slice(-11), { ...e, id }]);
    later(() => setEffects((list) => list.filter((x) => x.id !== id)), ms);
  };

  const say = (text: string) => {
    const id = serial.current++;
    setSpeech({ id, text });
    later(() => setSpeech((s) => (s?.id === id ? null : s)), 3200);
  };

  const announce = (text: string, tone: Banner['tone'], sub?: string, ms = 1100) => {
    const id = serial.current++;
    setBanner({ id, text, tone, sub });
    later(() => setBanner((b) => (b?.id === id ? null : b)), ms);
  };

  const greet = (enemy: BattleEnemy) => {
    const tip = TRAIT_INFO[enemy.trait];
    if (enemy.monster.isBoss) {
      soundEngine.playBossAlert();
      announce('ボス とうじょう！', 'danger', enemy.monster.name, 1500);
      // せりふが 見出しに かくれないよう、見出しが 消えてから しゃべる
      later(() => say(enemy.monster.quote), 1400);
    } else if (tip.tip) {
      say(tip.tip);
    } else {
      say(enemy.monster.quote);
    }
  };
  useEffect(() => {
    if (!inLesson) greet(battle.enemy);
    // はじめの 1体だけ。つぎからは enemyEnter で あいさつする
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inLesson]);

  const finish = useRef(onFinish);
  finish.current = onFinish;

  const react = (events: BattleEvent[], card: BattleCard | null) => {
    for (const ev of events) {
      switch (ev.type) {
        case 'hit':
          soundEngine.playKeyHit();
          addEffect({ kind: 'shot' }, 320);
          addEffect({ kind: 'num', text: String(ev.damage), tone: ev.blocked ? 'blocked' : '' }, 700);
          setMotion((m) => ({ ...m, enemy: m.enemy + 1, hero: m.hero + 1 }));
          break;
        case 'miss':
          soundEngine.playMiss();
          break;
        case 'guarded':
          soundEngine.playCompanionSkill();
          announce('コンボを まもった！', 'good', companion?.name);
          break;
        case 'word':
          if (card) speakJapanese(card.prompt.display, settings.speechEnabled);
          if (ev.counter) {
            soundEngine.playCounterBreak();
            announce('カウンター！', 'good');
          } else {
            soundEngine.playWordClear();
          }
          if (ev.damage > 0) {
            addEffect({ kind: 'num', text: String(ev.damage), tone: ev.counter ? 'counter' : 'crit' }, 900);
            addEffect({ kind: 'spark' }, 500);
          }
          break;
        case 'armorBreak':
          soundEngine.playCounterBreak();
          announce('よろいが われた！', 'good');
          break;
        case 'armorHold':
          say('カキーン！ ミスなしで うってごらん！');
          break;
        case 'heal':
          addEffect({ kind: 'heart', text: '+1' }, 900);
          break;
        case 'gaugeFull':
          soundEngine.playFeverStart();
          break;
        case 'special':
          soundEngine.playSpecialSkill();
          setMotion((m) => ({ ...m, special: m.special + 1, enemy: m.enemy + 1 }));
          announce(weapon.specialName, 'special', undefined, 1000);
          addEffect({ kind: 'num', text: String(ev.damage), tone: 'special' }, 1100);
          break;
        case 'enemyAttack':
          soundEngine.playMiss();
          setMotion((m) => ({ ...m, attack: m.attack + 1 }));
          break;
        case 'bigMoveStart':
          soundEngine.playBossAlert();
          setSpeech(null);
          announce('おおわざが くる！', 'danger', 'ことばを うちきって ふせげ！', 1600);
          break;
        case 'bigMoveBlocked':
          soundEngine.playCounterBreak();
          announce('ふせいだ！', 'good', 'いまなら ダメージ 2ばい！', 1400);
          break;
        case 'bigMoveHit':
          soundEngine.playMiss();
          setMotion((m) => ({ ...m, attack: m.attack + 1 }));
          announce('うわあっ！', 'danger');
          break;
        case 'rescue':
          soundEngine.playCompanionSkill();
          announce('まだ まけない！', 'good', `${companion?.name ?? 'むらの みんな'}が ハートを くれた！`, 1800);
          break;
        case 'enemyDown':
          setGhost(ev.enemy);
          later(() => setGhost((g) => (g === ev.enemy ? null : g)), 650);
          if (ev.enemy.shiny) announce('きらきら ゲット！', 'good', 'コイン +10');
          break;
        case 'enemyEnter':
          greet(ev.enemy);
          break;
        case 'won':
          soundEngine.playStageClear();
          announce('やったね！', 'good', undefined, 2000);
          later(
            () =>
              finish.current(
                battle.result(
                  !account.stageRecords[stage.id]?.medals.clear,
                  new Date().toISOString()
                )
              ),
            1500
          );
          break;
      }
    }
  };

  const press = (char: string) => {
    if (paused || battle.won) return;
    soundEngine.unlock();
    if (inLesson) {
      const key = lesson.keys[lesson.index];
      const ok = char === key;
      setFlash({ key: char, ok, id: serial.current++ });
      battle.keyEvents.push({ key, ok, ms: null, pressed: ok ? undefined : char });
      if (!ok) {
        soundEngine.playMiss();
        return;
      }
      if (lesson.count + 1 < LESSON_PRESSES) {
        soundEngine.playKeyHit();
        setLesson({ ...lesson, count: lesson.count + 1 });
      } else {
        soundEngine.playWordClear();
        setLesson({ ...lesson, index: lesson.index + 1, count: 0 });
      }
      return;
    }

    const events = battle.press(char, performance.now());
    const missed = events.some((e) => e.type === 'miss');
    setMissRun((n) => (missed ? n + 1 : 0));
    if (char !== ' ' || events.length > 0) setFlash({ key: char, ok: !missed, id: serial.current++ });
    react(events, lastCard.current);
    redraw();
  };

  const lastCard = useRef<BattleCard | null>(null);
  lastCard.current = battle.activeCard ?? lastCard.current;

  const pause = useCallback(() => {
    if (!battle.won) setPaused(true);
  }, [battle]);
  const resume = () => {
    battle.resumeFromPause();
    setPaused(false);
  };
  const { imeOn } = useTypingKeys(!paused, press, pause);

  useEffect(() => {
    const onHide = () => {
      if (document.hidden) pause();
    };
    document.addEventListener('visibilitychange', onHide);
    return () => document.removeEventListener('visibilitychange', onHide);
  }, [pause]);

  // 敵の こうげき（ゆうきモードだけ）
  const tickHandler = useRef<(ms: number) => void>(() => {});
  tickHandler.current = (ms) => {
    const events = battle.tick(ms);
    if (events.length === 0) return;
    react(events, null);
    redraw();
  };
  useEffect(() => {
    if (playMode !== 'challenge' || paused || inLesson) return;
    let last = performance.now();
    const t = window.setInterval(() => {
      const now = performance.now();
      tickHandler.current(Math.min(250, now - last));
      last = now;
    }, 80);
    return () => window.clearInterval(t);
  }, [playMode, paused, inLesson]);

  const enemy = battle.enemy;
  const hint = useHint({
    nextKeys: inLesson ? [lesson.keys[lesson.index]] : battle.nextKeys,
    stats: keyStats,
    mode: inLesson ? 'full' : settings.guideMode,
    wordId: inLesson ? `lesson-${lesson.index}` : battle.cards.map((c) => c.id).join('-'),
    step: battle.correct,
    misses: missRun,
    hider: !inLesson && enemy.trait === 'hider',
  });
  const romaji = !hint.romaji ? 'none' : settings.guideMode === 'hint' ? 'next' : 'all';
  const onKey = useRef(press);
  onKey.current = press;
  const tapKey = useCallback((k: string) => onKey.current(k), []);

  const palette = SCENE_PALETTE[area.scenery];
  const visibleCards =
    battle.selected !== null ? [battle.cards[battle.selected]] : battle.cards;

  return (
    <div
      className={`battle ${battle.bigMove ? 'is-bigmove' : ''} ${battle.won ? 'is-won' : ''}`}
      style={{ '--ground': palette.ground, '--ground-deep': palette.groundDeep } as React.CSSProperties}
    >
      <AreaScene scenery={area.scenery} dusk={stage.isBoss && area.scenery !== 'castle'} />

      <header className="battle-top">
        <button type="button" className="icon-btn" tabIndex={-1} aria-label="ひとやすみ" onClick={pause}>
          <Pause size={24} strokeWidth={3} />
        </button>
        <div className="battle-title">
          <strong>{stage.title}</strong>
          <span className="pips" aria-label={`てき ${battle.enemyIndex}/${battle.enemies.length}`}>
            {battle.enemies.map((e, i) => (
              <i key={e.uid} className={`${i < battle.enemyIndex ? 'is-down' : i === battle.enemyIndex ? 'is-now' : ''} ${e.monster.isBoss ? 'is-boss' : ''}`} />
            ))}
          </span>
        </div>
        {playMode === 'challenge' && (
          <div className="hearts" aria-label={`ハート ${battle.hearts}`}>
            {Array.from({ length: MAX_HEARTS }, (_, i) => (
              <Heart key={i} size={26} strokeWidth={2.6} className={i < battle.hearts ? 'is-full' : ''} />
            ))}
          </div>
        )}
        {imeOn && (
          <span className="ime-note">
            <KeyboardIcon size={18} /> 「英数」キーを おすと うちやすいよ
          </span>
        )}
      </header>

      <div className="battle-field">
        <div className="hero-side">
          {companion && (
            <div className="companion-art">
              <CharacterArt artId={companion.artId} size={120} />
            </div>
          )}
          <div className="hero-art" key={`h${motion.attack}`} data-hurt={motion.attack > 0 || undefined}>
            <div key={motion.hero} className={motion.hero ? 'hero-strike' : ''}>
              <HeroArt color={account.color} weaponId={weapon.id} size={200} />
            </div>
          </div>
          {effects.filter((e) => e.kind === 'heart').map((e) => (
            <span key={e.id} className="dmg is-heal"><Heart size={26} className="is-full" />{e.text}</span>
          ))}
          {battle.combo >= 5 && (
            <div className="combo" key={battle.combo}>
              <b>{battle.combo}</b>
              <span>コンボ</span>
            </div>
          )}
        </div>

        <div className="prompt-area">
          {inLesson ? (
            <LessonCard k={lesson.keys[lesson.index]} count={lesson.count} onSkip={() => setLesson({ ...lesson, index: lesson.keys.length })} />
          ) : (
            visibleCards.map((c) => (
              <div
                key={c.id}
                className={`card card-${c.kind} ${battle.activeCard === c ? 'is-active' : ''} ${missRun > 0 ? 'is-wrong' : ''}`}
              >
                {c.kind !== 'attack' && (
                  <div className="card-tag">
                    <b>{CARD_INFO[c.kind].label}</b>
                    <span>{CARD_INFO[c.kind].effect}</span>
                  </div>
                )}
                <div className="card-main">
                  {c.prompt.emoji && <span className="card-emoji">{c.prompt.emoji}</span>}
                  <PromptText display={c.prompt.display} typing={c.typing} romaji={romaji} active={battle.activeCard === c} />
                </div>
              </div>
            ))
          )}
        </div>

        <div className="enemy-side">
          {!battle.won && (
            <div className="enemy-plate">
              <div className="enemy-name">
                {enemy.monster.name}
                {enemy.trait !== 'normal' && <span className={`trait trait-${enemy.trait}`}>{TRAIT_INFO[enemy.trait].label}</span>}
              </div>
              <div className="hp" role="meter" aria-label="てきの たいりょく" aria-valuenow={enemy.hp} aria-valuemin={0} aria-valuemax={enemy.maxHp}>
                <i className="hp-trail" style={{ transform: `scaleX(${enemy.hp / enemy.maxHp})` }} />
                <i className="hp-now" style={{ transform: `scaleX(${enemy.hp / enemy.maxHp})` }} />
              </div>
              {playMode === 'challenge' && <AttackGauge battle={battle} />}
            </div>
          )}
          <div className="enemy-stage">
            {!battle.won && (
              <div key={enemy.uid} className={`enemy-art ${enemy.monster.isBoss ? 'is-boss' : ''} ${enemy.shiny ? 'is-shiny' : ''} ${battle.stun > 0 ? 'is-stunned' : ''}`}>
                <div key={`a${motion.attack}`} className={motion.attack ? 'enemy-lunge' : ''}>
                  <div key={motion.enemy} className={motion.enemy ? 'enemy-hit' : ''}>
                    <CharacterArt artId={enemy.monster.artId} size={220} />
                    {enemy.armor && <ArmorShell />}
                  </div>
                </div>
              </div>
            )}
            {ghost && (
              <div className={`enemy-art is-down ${ghost.monster.isBoss ? 'is-boss' : ''}`} key={`g${ghost.uid}`}>
                <CharacterArt artId={ghost.monster.artId} size={220} />
              </div>
            )}
            {effects.filter((e) => e.kind !== 'shot' && e.kind !== 'heart').map((e) =>
              e.kind === 'spark' ? (
                <Spark key={e.id} />
              ) : (
                <span key={e.id} className={`dmg ${e.tone ? `is-${e.tone}` : ''}`} style={{ '--dx': `${((e.id * 37) % 90) - 45}px` } as React.CSSProperties}>
                  {e.text}
                </span>
              )
            )}
          </div>
          {speech && !battle.won && <p className="speech" key={speech.id}>{speech.text}</p>}
        </div>

        {effects.filter((e) => e.kind === 'shot').map((e) => (
          <i key={e.id} className={`shot shot-${weapon.id}`} style={{ '--c': weapon.color } as React.CSSProperties} />
        ))}
        {motion.special > 0 && (
          <i key={`s${motion.special}`} className={`beam beam-${weapon.id}`} style={{ '--c': weapon.color } as React.CSSProperties} />
        )}
        {banner && (
          <div className={`banner is-${banner.tone}`} key={banner.id} role="status">
            <b>{banner.text}</b>
            {banner.sub && <span>{banner.sub}</span>}
          </div>
        )}
      </div>

      <div className="battle-keys">
        {settings.showKeyboard || inLesson ? (
          <Keyboard
            hints={battle.won ? [] : hint.keys}
            flash={flash}
            fingerColors={settings.showFingerColors}
            showHands={settings.showHandGuide}
            focus={focus}
            gauge={inLesson ? null : battle.gauge}
            onKey={tapKey}
          />
        ) : (
          <div className={`bare-gauge ${battle.gaugeFull ? 'is-full' : ''}`}>
            <i style={{ transform: `scaleX(${battle.gauge / 100})` }} />
            <span>{battle.gaugeFull ? 'スペースで ひっさつわざ！' : 'ひっさつ ゲージ'}</span>
          </div>
        )}
      </div>

      {paused && (
        <div className="pause" role="dialog" aria-modal="true" aria-label="ひとやすみ">
          <div className="pause-card">
            <h2>ひとやすみ</h2>
            <p>ゆびを ぶらぶら してみよう。</p>
            <Button tone="sun" size="l" onClick={resume}>つづける</Button>
            <Button onClick={onExit}>ちずに もどる</Button>
          </div>
        </div>
      )}
    </div>
  );
};

/** 敵の こうげきまでの時間。毎フレーム動くので、ここだけ 直接 書きかえる */
const AttackGauge: React.FC<{ battle: Battle }> = ({ battle }) => {
  const bar = useRef<HTMLElement>(null);
  useEffect(() => {
    let raf = 0;
    const loop = () => {
      const r = battle.attackRatio;
      if (bar.current) {
        bar.current.style.transform = `scaleX(${r})`;
        bar.current.classList.toggle('is-chance', r >= 0.62);
      }
      raf = requestAnimationFrame(loop);
    };
    loop();
    return () => cancelAnimationFrame(raf);
  }, [battle]);
  return (
    <div className="attack-gauge" aria-label="てきの こうげきまで">
      <i ref={bar} />
      <em />
    </div>
  );
};

const LessonCard: React.FC<{ k: string; count: number; onSkip: () => void }> = ({ k, count, onSkip }) => {
  const def = getKeyDefinition(k)!;
  return (
    <div className="card lesson" key={k}>
      <p className="lesson-head">あたらしい キー</p>
      <div className="lesson-main">
        <KeyCapLabel k={k} />
        <div>
          <strong>{fingerHint(k)}</strong>
          <span>{def.moveLabel}</span>
        </div>
      </div>
      <div className="lesson-foot">
        <span className="lesson-dots" aria-label={`${count} / ${LESSON_PRESSES}`}>
          {Array.from({ length: LESSON_PRESSES }, (_, i) => <i key={i} className={i < count ? 'is-on' : ''} />)}
        </span>
        <button type="button" tabIndex={-1} className="text-btn" onClick={onSkip}>とばす</button>
      </div>
    </div>
  );
};

const ArmorShell: React.FC = () => (
  <svg className="armor" viewBox="0 0 120 120" aria-hidden="true">
    <path d="M60 18 C78 30 92 30 102 28 C104 70 92 96 60 108 C28 96 16 70 18 28 C28 30 42 30 60 18 Z" fill="#dfe8f2" fillOpacity="0.55" stroke="#233046" strokeWidth="4.5" strokeLinejoin="round" />
    <path d="M34 42 C42 43 52 40 60 35" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" />
  </svg>
);

const Spark: React.FC = () => (
  <svg className="spark" viewBox="-60 -60 120 120" aria-hidden="true">
    {Array.from({ length: 8 }, (_, i) => (
      <path key={i} transform={`rotate(${i * 45})`} d="M0 -22 L5 -46 L0 -58 L-5 -46 Z" fill="#ffd23f" stroke="#233046" strokeWidth="2.5" strokeLinejoin="round" />
    ))}
  </svg>
);
