import React, { useMemo } from 'react';
import { Lock, Star, Swords } from 'lucide-react';
import type { LevelStage, StageRecord } from '../types/game';
import { getAreaMeta } from '../data/adventure';
import { isStageUnlocked } from '../engine/scoring';
import { soundEngine } from '../engine/sound';

interface AdventureMapProps {
  stages: LevelStage[];
  records: Record<string, StageRecord>;
  unlockAllLevels: boolean;
  playerAvatar: string;
  playerColor: string;
  selectedStageId: string;
  onSelectNode: (stage: LevelStage, unlocked: boolean) => void;
  onLaunchStage: (stage: LevelStage) => void;
  ownedCompanions: string[];
}

export const AdventureMap: React.FC<AdventureMapProps> = ({
  stages,
  records,
  unlockAllLevels,
  playerAvatar,
  playerColor,
  selectedStageId,
  onSelectNode,
  onLaunchStage,
  ownedCompanions,
}) => {
  // プレイヤーが現在到達している最前線ステージのインデックス
  const frontierIndex = useMemo(() => {
    let latestUnlocked = 0;
    stages.forEach((_, idx) => {
      if (isStageUnlocked(idx, stages, records, unlockAllLevels)) {
        const cleared = (records[stages[idx].id]?.bestStars ?? 0) >= 1;
        if (!cleared && latestUnlocked === idx - 1) {
          latestUnlocked = idx;
        } else if (cleared) {
          latestUnlocked = Math.min(stages.length - 1, idx + 1);
        }
      }
    });
    return latestUnlocked;
  }, [stages, records, unlockAllLevels]);

  const selectedStage =
    stages.find((s) => s.id === selectedStageId) ?? stages[0];
  const selectedIdx = stages.findIndex((s) => s.id === selectedStage.id);
  const selectedUnlocked = isStageUnlocked(
    selectedIdx,
    stages,
    records,
    unlockAllLevels
  );
  const selectedArea = getAreaMeta(selectedStage.id);
  const selectedRecord = records[selectedStage.id];
  const companionOwned = ownedCompanions.includes(selectedArea.companion.id);

  // SVGパス座標を計算
  const points = stages.map((stage) => {
    const area = getAreaMeta(stage.id);
    return {
      stage,
      area,
      x: area.mapX * 10, // viewBox 1000 x 360
      y: area.mapY * 3.6,
    };
  });

  return (
    <div className="adventure-map-shell">
      {/* ワールドマップキャンバス */}
      <div className="world-map-board">
        {/* 背景の装飾（島・雲・海・山） */}
        <svg
          className="world-map-svg"
          viewBox="0 0 1000 360"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="oceanGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#93e2ff" />
              <stop offset="50%" stopColor="#bfefff" />
              <stop offset="100%" stopColor="#fde6c4" />
            </linearGradient>
            <linearGradient id="islandGrad1" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#bef264" />
              <stop offset="100%" stopColor="#4ade80" />
            </linearGradient>
            <linearGradient id="islandGrad2" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#fed7aa" />
              <stop offset="100%" stopColor="#fca5a5" />
            </linearGradient>
          </defs>

          <rect width="1000" height="360" fill="url(#oceanGrad)" />

          {/* 大きな大陸・島々のシルエット */}
          <ellipse cx="230" cy="210" rx="220" ry="135" fill="url(#islandGrad1)" opacity="0.92" />
          <ellipse cx="520" cy="180" rx="185" ry="125" fill="#d9f99d" opacity="0.9" />
          <ellipse cx="790" cy="200" rx="195" ry="130" fill="url(#islandGrad2)" opacity="0.88" />

          {/* 装飾の波と雲 */}
          <path d="M 30 60 Q 60 46 90 60 T 150 60" stroke="#ffffff" strokeWidth="6" fill="none" opacity="0.55" strokeLinecap="round" />
          <path d="M 410 320 Q 445 306 480 320 T 550 320" stroke="#ffffff" strokeWidth="6" fill="none" opacity="0.55" strokeLinecap="round" />
          <path d="M 850 54 Q 885 40 920 54 T 980 54" stroke="#ffffff" strokeWidth="6" fill="none" opacity="0.5" strokeLinecap="round" />

          {/* エリア間を繋ぐ冒険ロード */}
          {points.slice(0, -1).map((pt, i) => {
            const next = points[i + 1];
            const midX = (pt.x + next.x) / 2;
            const midY = (pt.y + next.y) / 2 + (i % 2 === 0 ? -36 : 36);
            const pathD = `M ${pt.x} ${pt.y} Q ${midX} ${midY} ${next.x} ${next.y}`;
            const cleared = (records[pt.stage.id]?.bestStars ?? 0) >= 1;

            return (
              <g key={pt.stage.id}>
                {/* 道のふち */}
                <path
                  d={pathD}
                  fill="none"
                  stroke="rgba(255,255,255,0.85)"
                  strokeWidth="14"
                  strokeLinecap="round"
                />
                {/* クリア済みはゴールド、未到達は点線 */}
                <path
                  d={pathD}
                  fill="none"
                  stroke={cleared ? '#f59e0b' : '#94a3b8'}
                  strokeWidth="7"
                  strokeDasharray={cleared ? undefined : '12 12'}
                  strokeLinecap="round"
                />
              </g>
            );
          })}
        </svg>

        {/* エリアノード */}
        <div className="world-map-nodes">
          {points.map(({ stage, area }, idx) => {
            const unlocked = isStageUnlocked(
              idx,
              stages,
              records,
              unlockAllLevels
            );
            const rec = records[stage.id];
            const stars = rec?.bestStars ?? 0;
            const isSelected = stage.id === selectedStage.id;
            const isHeroHere = idx === frontierIndex;

            return (
              <div
                key={stage.id}
                className="map-node-anchor"
                style={{
                  left: `${area.mapX}%`,
                  top: `${area.mapY}%`,
                }}
              >
                {isHeroHere && (
                  <div
                    className="map-hero-pin"
                    style={{ backgroundColor: playerColor }}
                    title="いま ちょうせんちゅう！"
                  >
                    <span>{playerAvatar}</span>
                  </div>
                )}

                <button
                  type="button"
                  className={[
                    'map-node-btn',
                    isSelected ? 'is-selected' : '',
                    unlocked ? 'is-unlocked' : 'is-locked',
                    stars >= 1 ? 'is-cleared' : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                  style={{
                    borderColor: unlocked ? stage.themeColor : '#94a3b8',
                    backgroundColor: isSelected ? stage.accentColor : '#ffffff',
                  }}
                  onClick={() => {
                    if (isSelected && unlocked) {
                      soundEngine.unlock();
                      soundEngine.playTap();
                      onLaunchStage(stage);
                    } else {
                      onSelectNode(stage, unlocked);
                    }
                  }}
                >
                  <span
                    className="map-node-lv"
                    style={{
                      backgroundColor: unlocked ? stage.themeColor : '#94a3b8',
                    }}
                  >
                    Lv.{stage.levelNumber}
                  </span>
                  <span className="map-node-emoji" aria-hidden="true">
                    {unlocked ? area.terrainEmoji : '🔒'}
                  </span>
                  <span className="map-node-stars">
                    {[1, 2, 3].map((n) => (
                      <Star
                        key={n}
                        size={12}
                        className={`star-svg ${n <= stars ? 'is-earned' : ''}`}
                      />
                    ))}
                  </span>
                </button>

                <div className="map-node-label">{area.areaName}</div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 選んだエリアの冒険ブリーフィングカード */}
      <div
        className="area-briefing-card"
        style={{
          borderColor: selectedUnlocked ? `${selectedStage.themeColor}88` : '#cbd5e1',
          background: selectedUnlocked ? selectedArea.skyGradient : '#f8fafc',
        }}
      >
        <div className="briefing-left">
          <div className="briefing-badges">
            <span
              className="level-pill"
              style={{
                backgroundColor: selectedUnlocked
                  ? selectedStage.themeColor
                  : '#94a3b8',
              }}
            >
              エリア {selectedStage.levelNumber}（Lv.{selectedStage.levelNumber}）
            </span>
            <span
              className="stage-tag"
              style={{
                backgroundColor: '#ffffffcc',
                color: selectedStage.themeColor,
              }}
            >
              {selectedStage.badgeLabel}
            </span>
            <span className="stage-pt">+{selectedStage.basePoints}pt〜</span>
          </div>

          <h3 className="briefing-title">
            <span>{selectedArea.terrainEmoji}</span>
            <span>{selectedArea.areaName}</span>
            <small>— {selectedStage.title}</small>
          </h3>
          <p className="briefing-desc">{selectedStage.description}</p>

          <div className="briefing-meta-pills">
            <div className="briefing-chip">
              <span>👑 ボス：</span>
              <strong>
                {selectedArea.boss.emoji} {selectedArea.boss.name}
              </strong>
            </div>
            <div className="briefing-chip">
              <span>🐾 クリアで なかま：</span>
              <strong>
                {companionOwned
                  ? `${selectedArea.companion.emoji} ${selectedArea.companion.name}（なかま済！）`
                  : `❔ ${selectedArea.companion.name}`}
              </strong>
            </div>
            {selectedRecord && (
              <div className="briefing-chip">
                <span>⭐ ベスト：</span>
                <strong>
                  ☆{selectedRecord.bestStars} / せいかくりつ {selectedRecord.bestAccuracy}%
                </strong>
              </div>
            )}
          </div>
        </div>

        <div className="briefing-right">
          {selectedUnlocked ? (
            <button
              type="button"
              className="big-btn primary launch-quest-btn"
              style={{
                background: `linear-gradient(135deg, ${selectedStage.themeColor}, #ff6b35)`,
              }}
              onClick={() => {
                soundEngine.unlock();
                soundEngine.playTap();
                onLaunchStage(selectedStage);
              }}
            >
              <Swords size={22} />
              <span>ぼうけんに しゅっぱつ！</span>
            </button>
          ) : (
            <div className="locked-cta-box">
              <Lock size={22} />
              <span>
                まずは エリア{selectedStage.levelNumber - 1} のボスを たおそう！
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
