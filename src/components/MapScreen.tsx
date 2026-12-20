import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Lock } from 'lucide-react';
import type { PlayerAccount } from '../types/account';
import type { LevelStage, PlayMode } from '../types/game';
import { ADVENTURE_AREAS, type AdventureAreaMeta } from '../data/adventure';
import { getStageById, getStagesOfArea, LEVEL_STAGES } from '../data/levels';
import { isStageUnlocked } from '../engine/scoring';
import { soundEngine } from '../engine/sound';
import { AreaScene } from './AreaScene';
import { CharacterArt, HeroArt } from './GameArt';
import { Button, KeyCapLabel, Medal, MedalRow, Segmented } from './ui';

/** 地図の上の ステージの場所（%）。さいごが ボス */
function nodeSpots(count: number): Array<[number, number]> {
  return Array.from({ length: count }, (_, i) => {
    // ボスの 丸は 大きいので、さいごの あいだだけ 広くする
    const last = i === count - 1;
    const x = 10 + ((last ? i + 0.5 : i) * 78) / (count - 0.5);
    return [x, last ? 68 : i % 2 === 0 ? 80 : 60];
  });
}

function roadPath(spots: Array<[number, number]>): string {
  let d = `M-4 ${spots[0][1] + 2} L${spots[0][0]} ${spots[0][1]}`;
  for (let i = 1; i < spots.length; i++) {
    const [x0, y0] = spots[i - 1];
    const [x1, y1] = spots[i];
    const mid = (x0 + x1) / 2;
    d += ` C${mid} ${y0} ${mid} ${y1} ${x1} ${y1}`;
  }
  return `${d} L104 ${spots[spots.length - 1][1] + 6}`;
}

interface MapScreenProps {
  account: PlayerAccount;
  stageId: string;
  mode: PlayMode;
  onSelect: (stageId: string) => void;
  onMode: (mode: PlayMode) => void;
  onStart: () => void;
}

export const MapScreen: React.FC<MapScreenProps> = ({ account, stageId, mode, onSelect, onMode, onStart }) => {
  const { stageRecords, settings } = account;
  const unlocked = useMemo(
    () =>
      new Set(
        LEVEL_STAGES.filter((_, i) => isStageUnlocked(i, LEVEL_STAGES, stageRecords, settings.unlockAllLevels)).map((s) => s.id)
      ),
    [stageRecords, settings.unlockAllLevels]
  );
  const stage = getStageById(stageId)!;
  const areaIndex = ADVENTURE_AREAS.findIndex((a) => a.areaId === stage.areaId);
  const [page, setPage] = useState(areaIndex);
  const pages = useRef<HTMLDivElement>(null);

  const goTo = (i: number, smooth = true) => {
    const el = pages.current;
    if (!el) return;
    const next = Math.max(0, Math.min(ADVENTURE_AREAS.length - 1, i));
    el.scrollTo({ left: next * el.clientWidth, behavior: smooth ? 'smooth' : 'instant' });
  };
  // ひらいたときと、画面の向きが 変わったときに、いまのエリアを 出す
  const pageRef = useRef(page);
  pageRef.current = page;
  useEffect(() => {
    goTo(areaIndex, false);
  }, [areaIndex]);
  useEffect(() => {
    const el = pages.current!;
    const ro = new ResizeObserver(() => goTo(pageRef.current, false));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const rec = stageRecords[stage.id];

  return (
    <div className="map">
      <div
        className="map-pages"
        ref={pages}
        onScroll={(e) => {
          const el = e.currentTarget;
          setPage(Math.round(el.scrollLeft / el.clientWidth));
        }}
      >
        {ADVENTURE_AREAS.map((area, i) => (
          <AreaPage
            key={area.areaId}
            area={area}
            index={i}
            near={Math.abs(i - page) <= 1}
            account={account}
            unlocked={unlocked}
            selectedId={stage.id}
            onSelect={(id) => {
              soundEngine.unlock();
              soundEngine.playTap();
              onSelect(id);
            }}
          />
        ))}
      </div>

      {page > 0 && (
        <button type="button" className="icon-btn map-arrow is-left" aria-label="まえの エリア" onClick={() => goTo(page - 1)}>
          <ChevronLeft size={30} strokeWidth={3.5} />
        </button>
      )}
      {page < ADVENTURE_AREAS.length - 1 && (
        <button type="button" className="icon-btn map-arrow is-right" aria-label="つぎの エリア" onClick={() => goTo(page + 1)}>
          <ChevronRight size={30} strokeWidth={3.5} />
        </button>
      )}

      <section className="stage-panel" aria-label="えらんだ ステージ">
        <div className="stage-info">
          <span className="stage-no" style={{ background: ADVENTURE_AREAS[areaIndex].color }}>
            {stage.levelNumber}-{stage.step}
          </span>
          <div>
            <h2>{stage.title}</h2>
            <p>{stage.goal}</p>
          </div>
          {stage.newKeys.length > 0 && (
            <div className="stage-keys" aria-label="あたらしいキー">
              {stage.newKeys.map((k) => <KeyCapLabel key={k} k={k} />)}
            </div>
          )}
        </div>
        <ul className="stage-medals">
          <li><Medal kind="clear" on={Boolean(rec?.medals.clear)} size={30} /><span>クリア {stage.passAccuracy}%</span></li>
          <li><Medal kind="accuracy" on={Boolean(rec?.medals.accuracy)} size={30} /><span>せいかく 90%</span></li>
          <li><Medal kind="speed" on={Boolean(rec?.medals.speed)} size={30} /><span>はやさ {stage.targetKpm}</span></li>
        </ul>
        <div className="stage-go">
          <Segmented<PlayMode>
            label="あそびかた"
            value={mode}
            onChange={onMode}
            options={[
              { value: 'practice', label: 'のんびり' },
              { value: 'challenge', label: 'ゆうき' },
            ]}
          />
          <Button tone="sun" size="l" onClick={onStart}>しゅっぱつ！</Button>
        </div>
        <p className="stage-mode-note">
          {mode === 'practice' ? 'てきは こうげきしてこないよ' : 'てきの こうげきに きをつけて。コイン 1.5ばい！'}
        </p>
      </section>
    </div>
  );
};

interface AreaPageProps {
  area: AdventureAreaMeta;
  index: number;
  near: boolean;
  account: PlayerAccount;
  unlocked: Set<string>;
  selectedId: string;
  onSelect: (id: string) => void;
}

const AreaPage: React.FC<AreaPageProps> = ({ area, index, near, account, unlocked, selectedId, onSelect }) => {
  const stages = getStagesOfArea(area.areaId);
  const spots = nodeSpots(stages.length);
  const open = unlocked.has(stages[0].id);
  return (
    <section className={`map-page ${open ? '' : 'is-closed'}`} aria-label={area.areaName}>
      {near && <AreaScene scenery={area.scenery} low />}
      <header className="area-sign">
        <span style={{ background: area.color }}>{index + 1}</span>
        <div>
          <h2>{area.areaName}</h2>
          <p>{area.lesson}</p>
        </div>
      </header>
      <svg className="road" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <path d={roadPath(spots)} className="road-edge" />
        <path d={roadPath(spots)} className="road-top" />
      </svg>
      {stages.map((s, i) => (
        <StageNode
          key={s.id}
          stage={s}
          area={area}
          spot={spots[i]}
          open={unlocked.has(s.id)}
          selected={s.id === selectedId}
          account={account}
          onSelect={onSelect}
        />
      ))}
    </section>
  );
};

const StageNode: React.FC<{
  stage: LevelStage;
  area: AdventureAreaMeta;
  spot: [number, number];
  open: boolean;
  selected: boolean;
  account: PlayerAccount;
  onSelect: (id: string) => void;
}> = ({ stage, area, spot, open, selected, account, onSelect }) => {
  const rec = account.stageRecords[stage.id];
  const cleared = Boolean(rec?.medals.clear);
  return (
    <button
      type="button"
      className={`node ${stage.isBoss ? 'is-boss' : ''} ${cleared ? 'is-cleared' : ''} ${selected ? 'is-selected' : ''}`}
      style={{ left: `${spot[0]}%`, top: `${spot[1]}%`, '--c': area.color } as React.CSSProperties}
      disabled={!open}
      aria-pressed={selected}
      aria-label={`${stage.levelNumber}-${stage.step} ${stage.title}${open ? '' : '（まだ いけない）'}`}
      onClick={() => onSelect(stage.id)}
    >
      {stage.isBoss && (
        <span className="node-boss"><CharacterArt artId={area.boss.artId} size={120} /></span>
      )}
      {selected && (
        <span className="node-hero"><HeroArt color={account.color} weaponId={account.selectedWeaponId} size={96} /></span>
      )}
      <span className="node-disc">{open ? (stage.isBoss ? 'ボス' : stage.step) : <Lock size={22} strokeWidth={3} />}</span>
      {open && <MedalRow medals={rec?.medals} size={19} />}
    </button>
  );
};
