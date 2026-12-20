import React, { useEffect, useState } from 'react';
import { Dumbbell, Map as MapIcon, RotateCcw } from 'lucide-react';
import type { LevelStage, SessionResult, TrainingResult } from '../types/game';
import type { ProgressOutcome } from '../services/progress';
import { ALL_MONSTERS, bondLevel, getCompanionById } from '../data/adventure';
import { FINGER_META, getKeyDefinition } from '../data/keyboard';
import { GROWTH_NAMES } from '../engine/keyStats';
import { troubleKeys } from '../engine/trainer';
import { soundEngine } from '../engine/sound';
import { Flower } from './Garden';
import { CharacterArt, TreasureChestArt } from './GameArt';
import { Button, Coin, Confetti, KeyCapLabel, Medal } from './ui';

const Grown: React.FC<{ outcome: ProgressOutcome }> = ({ outcome }) => {
  if (outcome.grown.length === 0) return null;
  return (
    <section className="grown">
      <h3>そだった はな</h3>
      <ul>
        {outcome.grown.slice(0, 8).map((g) => {
          const def = getKeyDefinition(g.key);
          return (
            <li key={g.key}>
              <svg viewBox="-34 -70 68 76" aria-hidden="true">
                <Flower level={g.to} color={def ? FINGER_META[def.finger].color : '#ff8fb3'} />
              </svg>
              <b>{def?.label ?? g.key}</b>
              <span>{GROWTH_NAMES[g.to]}</span>
            </li>
          );
        })}
      </ul>
    </section>
  );
};

const Rewards: React.FC<{ outcome: ProgressOutcome; partnerId?: string }> = ({ outcome, partnerId }) => {
  const partner = getCompanionById(partnerId);
  const items: Array<{ key: string; art?: React.ReactNode; title: string; text: string }> = [];
  if (outcome.companion) {
    items.push({
      key: 'companion',
      art: <CharacterArt artId={outcome.companion.artId} size={72} />,
      title: `${outcome.companion.name}が なかまに なった！`,
      text: outcome.companion.skillDesc,
    });
  }
  if (outcome.weapon) {
    items.push({ key: 'weapon', title: `${outcome.weapon.name}を てにいれた！`, text: 'なかまの ページで もちかえられるよ' });
  }
  if (outcome.bondUp && partner) {
    items.push({
      key: 'bond',
      art: <CharacterArt artId={partner.artId} size={56} />,
      title: `${partner.name}と もっと なかよし！`,
      text: `なかよし レベル ${bondLevel(outcome.bondUp)}。わざが つよくなった`,
    });
  }
  if (outcome.discovered.length > 0) {
    const names = outcome.discovered.map((id) => ALL_MONSTERS.find((m) => m.id === id)?.name).filter(Boolean);
    items.push({ key: 'zukan', title: 'ずかんに のった！', text: names.join('、') });
  }
  if (outcome.dailyCompleted) {
    items.push({ key: 'daily', title: 'きょうの 3つ ぜんぶ できた！', text: 'ごほうび コイン +15' });
  }
  outcome.badges.forEach((b) => items.push({ key: b.id, title: `バッジ「${b.title}」`, text: b.description }));
  if (items.length === 0) return null;
  return (
    <ul className="rewards">
      {items.map((it) => (
        <li key={it.key}>
          {it.art}
          <div><b>{it.title}</b><span>{it.text}</span></div>
        </li>
      ))}
    </ul>
  );
};

/** コインが かぞえあがる */
const CoinCount: React.FC<{ coins: number }> = ({ coins }) => {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (coins <= 0) return;
    soundEngine.playTreasureOpen();
    const t0 = performance.now();
    let raf = 0;
    const loop = (now: number) => {
      const p = Math.min(1, (now - t0) / 800);
      setN(Math.round(coins * p));
      if (p < 1) raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [coins]);
  return <div className="coin-count"><Coin size={40} /><b>+{n}</b></div>;
};

const Trouble: React.FC<{ keys: string[]; onTrain: (keys: string[]) => void }> = ({ keys, onTrain }) => {
  if (keys.length === 0) return null;
  return (
    <section className="trouble">
      <p>まよった キー <span className="key-list">{keys.map((k) => <KeyCapLabel key={k} k={k} />)}</span></p>
      <Button tone="berry" size="s" onClick={() => onTrain(keys)}><Dumbbell size={20} /> ちょっと れんしゅう</Button>
    </section>
  );
};

interface StageResultProps {
  stage: LevelStage;
  result: SessionResult;
  outcome: ProgressOutcome;
  partnerId?: string;
  nextStage: LevelStage | null;
  onNext: () => void;
  onRetry: () => void;
  onMap: () => void;
  onTrain: (keys: string[]) => void;
}

export const StageResult: React.FC<StageResultProps> = ({ stage, result, outcome, partnerId, nextStage, onNext, onRetry, onMap, onTrain }) => {
  const faster = outcome.previousKpm > 0 ? result.kpm - outcome.previousKpm : 0;
  const passed = result.medals.clear;
  return (
    <div className="result">
      {passed && <Confetti />}
      <div className="result-card">
        <header className={passed ? '' : 'is-again'}>
          <span>{stage.levelNumber}-{stage.step} {stage.title}</span>
          <h1>{!passed ? 'おしい！ もう すこし' : stage.isBoss ? 'ボスを たおした！' : 'ステージ クリア！'}</h1>
        </header>
        <div className="result-top">
          <ul className="result-medals">
            <li><Medal kind="clear" on={passed} size={64} /><b>クリア</b><span>せいかく {stage.passAccuracy}%から</span></li>
            <li><Medal kind="accuracy" on={result.medals.accuracy} size={64} /><b>せいかく {result.accuracy}%</b><span>ミス {result.missKeys}・めやす 90%</span></li>
            <li>
              <Medal kind="speed" on={result.medals.speed} size={64} />
              <b>はやさ {result.kpm}</b>
              <span>{faster > 0 ? `まえより ${faster} はやい！` : `めやす ${stage.targetKpm}`}</span>
            </li>
          </ul>
          <div className="result-chest">
            <TreasureChestArt opened size={120} />
            <CoinCount coins={outcome.coins} />
          </div>
        </div>
        <div className="result-more">
          {!passed && (
            <p className="again-note">せいかく {stage.passAccuracy}%で クリアだよ。いそがなくて いいから、まちがえないように うってみよう。</p>
          )}
          <Rewards outcome={outcome} partnerId={partnerId} />
          <Grown outcome={outcome} />
          <Trouble keys={troubleKeys(result.keyEvents)} onTrain={onTrain} />
        </div>
        <footer>
          <Button onClick={onMap}><MapIcon size={22} /> ちず</Button>
          <Button tone={passed ? undefined : 'sun'} size={passed ? undefined : 'l'} onClick={onRetry}><RotateCcw size={22} /> もういちど</Button>
          {passed && nextStage && <Button tone="sun" size="l" onClick={onNext}>つぎへ {nextStage.levelNumber}-{nextStage.step}</Button>}
        </footer>
      </div>
    </div>
  );
};

interface TrainingResultProps {
  title: string;
  result: TrainingResult;
  outcome: ProgressOutcome;
  onRetry: () => void;
  onBack: () => void;
  onTrain: (keys: string[]) => void;
}

export const TrainingResultView: React.FC<TrainingResultProps> = ({ title, result, outcome, onRetry, onBack, onTrain }) => {
  const main = result.kind === 'starfall' ? (result.score ?? 0) : result.kpm;
  const unit = result.kind === 'starfall' ? 'てん' : '打 / 1ぷん';
  const ranked = result.kind === 'starfall' || result.kind === 'speed';
  const best = ranked && main > outcome.previousKpm && main > 0;
  return (
    <div className="result">
      {(best || outcome.grown.length > 0) && <Confetti />}
      <div className="result-card">
        <header>
          <span>{title}</span>
          <h1>{best ? 'しんきろく！' : 'よく がんばったね！'}</h1>
        </header>
        <div className="result-top">
          <div className="big-number"><b>{main}</b><span>{unit}</span>
            {ranked && !best && outcome.previousKpm > 0 && <small>さいこう {outcome.previousKpm}</small>}
          </div>
          <ul className="result-facts">
            <li><span>せいかく</span><b>{result.accuracy}%</b></li>
            <li><span>うった かず</span><b>{result.correctKeys}</b></li>
          </ul>
          <CoinCount coins={outcome.coins} />
        </div>
        <div className="result-more">
          <Rewards outcome={outcome} />
          <Grown outcome={outcome} />
          {result.kind !== 'weak' && <Trouble keys={troubleKeys(result.keyEvents)} onTrain={onTrain} />}
        </div>
        <footer>
          <Button onClick={onRetry}><RotateCcw size={22} /> もういちど</Button>
          <Button tone="sun" size="l" onClick={onBack}>おわる</Button>
        </footer>
      </div>
    </div>
  );
};
