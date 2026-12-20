import React, { useMemo, useState } from 'react';
import { Droplets, EyeOff, Sparkles, Star, Timer } from 'lucide-react';
import type { PlayerAccount } from '../types/account';
import type { DailyTaskId } from '../types/account';
import { LEVEL_STAGES } from '../data/levels';
import { GROWTH_NAMES, growthOf, recentAccuracy, topConfusion } from '../engine/keyStats';
import {
  buildKeyDrill,
  buildWordDrill,
  furthestStageIndex,
  readyForWords,
  learnedKeys,
  thirstyKeys,
  waterKeys,
  weakOrYoungest,
} from '../engine/trainer';
import type { DrillSpec } from './DrillScreen';
import { Garden } from './Garden';
import { Button, KeyCapLabel } from './ui';

interface TrainingScreenProps {
  account: PlayerAccount;
  today: string;
  onDrill: (spec: DrillSpec) => void;
  onStarfall: (keys: string[]) => void;
}

const DRILL_KEYS = 70;

/** 練習メニューを つくる。結果の画面の「とっくん」からも つかう */
export function makeDrill(
  kind: 'drill' | 'weak' | 'water' | 'speed',
  account: PlayerAccount,
  today: string,
  options: { keys?: string[]; blind?: boolean } = {}
): DrillSpec {
  const { keyStats, stageRecords, settings } = account;
  const learned = learnedKeys(stageRecords, settings.unlockAllLevels);
  const blind = options.blind ?? false;
  const words = readyForWords(stageRecords) || settings.unlockAllLevels;
  const range = settings.unlockAllLevels ? LEVEL_STAGES.length - 1 : furthestStageIndex(stageRecords);

  if (kind === 'speed') {
    const prompts = words
      ? buildWordDrill([], range, settings.romajiStyle, 700, Math.random)
      : buildKeyDrill(learned, keyStats, today, 700, Math.random);
    return { kind, title: '60びょう チャレンジ', inputMode: words ? 'romaji' : 'direct', prompts, limitSec: 60, blind };
  }
  const keys =
    options.keys ??
    (kind === 'water' ? waterKeys(keyStats, learned, today) : weakOrYoungest(keyStats, learned, today));
  if (kind === 'weak' && words) {
    const prompts = buildWordDrill(keys, range, settings.romajiStyle, DRILL_KEYS, Math.random);
    // その文字をふくむ ことばが ないとき（J や ; など）は 指の練習にする
    if (prompts.length > 0) return { kind, title: 'にがて とっくん', inputMode: 'romaji', prompts, blind };
  }
  return {
    kind,
    title: kind === 'water' ? 'みずやり' : kind === 'weak' ? 'にがて とっくん' : 'キー れんしゅう',
    inputMode: 'direct',
    prompts: buildKeyDrill(keys, keyStats, today, kind === 'water' ? 50 : DRILL_KEYS, Math.random),
    blind,
  };
}

export const TrainingScreen: React.FC<TrainingScreenProps> = ({ account, today, onDrill, onStarfall }) => {
  const { keyStats, stageRecords, settings } = account;
  const [selected, setSelected] = useState<string[]>([]);
  const [blind, setBlind] = useState(false);
  const learned = useMemo(
    () => learnedKeys(stageRecords, settings.unlockAllLevels),
    [stageRecords, settings.unlockAllLevels]
  );
  const dry = thirstyKeys(keyStats, learned, today);
  const weak = weakOrYoungest(keyStats, learned, today);
  const done = account.daily[today]?.done ?? [];
  const focus = selected[selected.length - 1];
  const stat = focus ? keyStats[focus] : undefined;
  const confused = topConfusion(stat);
  const start = (kind: Parameters<typeof makeDrill>[0], keys?: string[]) =>
    onDrill(makeDrill(kind, account, today, { keys, blind }));

  return (
    <div className="page training">
      <section className="garden-panel">
        <header>
          <div>
            <h1>キーボードの はなばたけ</h1>
            <p>ただしく うつほど はなが そだつよ。キーを えらんで れんしゅうしよう。</p>
          </div>
          <label className="switch">
            <input type="checkbox" checked={blind} onChange={(e) => setBlind(e.target.checked)} />
            <i aria-hidden="true" />
            <EyeOff size={20} /> めかくし
          </label>
        </header>
        <Garden
          stats={keyStats}
          learned={learned}
          today={today}
          selected={selected}
          onToggle={(k) => setSelected((list) => (list.includes(k) ? list.filter((x) => x !== k) : [...list, k]))}
        />
        <footer>
          {focus ? (
            <p>
              <KeyCapLabel k={focus} /> {GROWTH_NAMES[growthOf(keyStats, focus)]}
              {stat && stat.n + stat.m > 0 && (
                <>
                  ・せいかく {Math.round(recentAccuracy(stat) * 100)}%
                  {stat.ms > 0 && <>・{(stat.ms / 1000).toFixed(1)}びょう</>}
                  {confused && <>・<KeyCapLabel k={confused} /> と まちがえやすい</>}
                </>
              )}
            </p>
          ) : (
            <p className="note">キーを タップすると せいせきが みられるよ</p>
          )}
          <Button tone="sun" disabled={selected.length === 0} onClick={() => start('drill', selected)}>
            {selected.length > 0 ? `${selected.length}この キーを れんしゅう` : 'キーを えらぼう'}
          </Button>
        </footer>
      </section>

      <ul className="menu">
        <MenuCard
          tone="#c9ecfb"
          icon={<Droplets size={30} />}
          title="みずやり"
          text={dry.length > 0 ? `${dry.length}この はなが のどが かわいてるよ` : 'ゆびならしに ちょうどいい'}
          task="water"
          done={done}
          onClick={() => start('water')}
        />
        <MenuCard
          tone="#ffdcd6"
          icon={<Sparkles size={30} />}
          title="にがて とっくん"
          text={<span className="key-list">{weak.map((k) => <KeyCapLabel key={k} k={k} />)}</span>}
          task="weak"
          done={done}
          onClick={() => start('weak')}
        />
        <MenuCard
          tone="#fff0b8"
          icon={<Timer size={30} />}
          title="60びょう チャレンジ"
          text={account.bestSpeed > 0 ? `さいこう ${account.bestSpeed}打` : 'どれだけ うてるかな？'}
          onClick={() => start('speed')}
        />
        <MenuCard
          tone="#ddd2ff"
          icon={<Star size={30} />}
          title="ながれぼし"
          text={account.bestStarfall > 0 ? `さいこう ${account.bestStarfall}てん` : 'おちてくる もじを うつ ゲーム'}
          onClick={() => onStarfall(learned)}
        />
      </ul>
    </div>
  );
};

const MenuCard: React.FC<{
  tone: string;
  icon: React.ReactNode;
  title: string;
  text: React.ReactNode;
  task?: DailyTaskId;
  done?: DailyTaskId[];
  onClick: () => void;
}> = ({ tone, icon, title, text, task, done = [], onClick }) => (
  <li>
    <button type="button" className="menu-card" style={{ background: tone }} onClick={onClick}>
      <span className="menu-icon">{icon}</span>
      <strong>{title}</strong>
      <span className="menu-text">{text}</span>
      {task && <span className={`stamp ${done.includes(task) ? 'is-on' : ''}`}>{done.includes(task) ? 'できた！' : 'きょうの'}</span>}
    </button>
  </li>
);
