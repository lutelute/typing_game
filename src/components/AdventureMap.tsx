import React, { useMemo } from 'react';
import { Lock, Star } from 'lucide-react';
import type { LevelStage, StageRecord } from '../types/game';
import { getAreaMeta } from '../data/adventure';
import { isStageUnlocked } from '../engine/scoring';
import type { WeaponId } from '../data/weapons';
import { CharacterArt, HeroArt } from './GameArt';
import { soundEngine } from '../engine/sound';

interface AdventureMapProps {
  stages: LevelStage[];
  records: Record<string, StageRecord>;
  unlockAllLevels: boolean;
  playerColor: string;
  weaponId: WeaponId;
  selectedStageId: string;
  onSelectNode: (stage: LevelStage, unlocked: boolean) => void;
  onLaunchStage: (stage: LevelStage) => void;
}

export const AdventureMap: React.FC<AdventureMapProps> = ({
  stages,
  records,
  unlockAllLevels,
  playerColor,
  weaponId,
  selectedStageId,
  onSelectNode,
  onLaunchStage,
}) => {
  // 最初に「解放済みかつ未クリア」のステージに勇者ピンを立てる
  const frontierIndex = useMemo(() => {
    for (let i = 0; i < stages.length; i++) {
      const unlocked = isStageUnlocked(i, stages, records, unlockAllLevels);
      const cleared = (records[stages[i].id]?.bestStars ?? 0) >= 1;
      if (unlocked && !cleared) {
        return i;
      }
    }
    return stages.length - 1;
  }, [stages, records, unlockAllLevels]);

  const points = stages.map((stage) => {
    const area = getAreaMeta(stage.id);
    return {
      stage,
      area,
      x: area.mapX * 10, // 道レイヤー 1000x1000 座標
      y: area.mapY * 10,
    };
  });

  // 8エリアのS字ルートに沿ったなめらかな曲線パス（制御点オフセット）
  const curveOffsets: Array<[number, number]> = [
    [-26, -18], // Lv1 -> Lv2
    [-22, -28], // Lv2 -> Lv3
    [15, -26],  // Lv3 -> Lv4
    [45, -18],  // Lv4 -> Lv5
    [28, 30],   // Lv5 -> Lv6
    [10, 52],   // Lv6 -> Lv7
    [48, -10],  // Lv7 -> Lv8
  ];

  return (
    <div className="world-map-board">
      {/* レイヤー1：歪まない絵本風の海・島・ランドマーク背景 (xMidYMid slice) */}
      <svg
        className="world-map-svg"
        viewBox="0 0 900 640"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="oceanBg" x1="0" y1="0" x2="0.6" y2="1">
            <stop offset="0%" stopColor="#38bdf8" />
            <stop offset="55%" stopColor="#4cc9f0" />
            <stop offset="100%" stopColor="#22d3ee" />
          </linearGradient>
          <linearGradient id="greenLand" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#bef264" />
            <stop offset="100%" stopColor="#4ade80" />
          </linearGradient>
          <linearGradient id="harborSand" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fef08a" />
            <stop offset="100%" stopColor="#fbbf24" />
          </linearGradient>
          <linearGradient id="volcanoLand" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fdba74" />
            <stop offset="100%" stopColor="#f97316" />
          </linearGradient>
          <linearGradient id="templeLand" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#f5d0fe" />
            <stop offset="100%" stopColor="#c084fc" />
          </linearGradient>
        </defs>

        <rect width="900" height="640" fill="url(#oceanBg)" />

        {/* 穏やかな海のさざ波 */}
        <g stroke="rgba(255,255,255,0.32)" strokeWidth="4" fill="none" strokeLinecap="round">
          <path d="M40 96 Q64 86 88 96 T136 96" />
          <path d="M510 88 Q536 78 562 88 T614 88" />
          <path d="M56 592 Q80 582 104 592 T152 592" />
          <path d="M760 584 Q786 574 812 584 T864 584" />
          <path d="M624 340 Q648 330 672 340" />
        </g>

        {/* 左の大陸（はじまりのむら・にじいろそうげん・どうぶつのもり） */}
        <path
          d="M54 510 C18 420, 48 250, 145 170 C230 100, 385 88, 455 158 C508 210, 466 306, 376 355 C312 390, 290 488, 224 548 C154 610, 82 580, 54 510 Z"
          fill="rgba(255,255,255,0.28)"
        />
        <path
          d="M68 504 C38 424, 64 264, 154 188 C236 118, 374 108, 438 170 C486 216, 448 302, 366 346 C302 380, 282 478, 220 532 C156 588, 94 566, 68 504 Z"
          fill="#15803d"
          opacity="0.42"
          transform="translate(0, 10)"
        />
        <path
          d="M68 504 C38 424, 64 264, 154 188 C236 118, 374 108, 438 170 C486 216, 448 302, 366 346 C302 380, 282 478, 220 532 C156 588, 94 566, 68 504 Z"
          fill="url(#greenLand)"
        />
        {/* 虹のアーチ */}
        <g fill="none" strokeWidth="6" strokeLinecap="round" opacity="0.7">
          <path d="M174 238 A48 48 0 0 1 270 238" stroke="#f43f5e" />
          <path d="M181 238 A41 41 0 0 1 263 238" stroke="#fbbf24" />
          <path d="M188 238 A34 34 0 0 1 256 238" stroke="#38bdf8" />
        </g>
        {/* かわいい森の木々 */}
        <g>
          <circle cx="315" cy="182" r="15" fill="#15803d" opacity="0.55" />
          <circle cx="334" cy="192" r="13" fill="#16a34a" opacity="0.65" />
          <circle cx="430" cy="212" r="14" fill="#15803d" opacity="0.55" />
          <circle cx="102" cy="404" r="13" fill="#16a34a" opacity="0.6" />
          <circle cx="218" cy="418" r="12" fill="#15803d" opacity="0.48" />
        </g>

        {/* 中央の港島（おいしいみなと） */}
        <path
          d="M424 352 C416 296, 468 258, 526 266 C576 274, 608 316, 594 366 C580 412, 514 426, 464 410 C434 400, 428 378, 424 352 Z"
          fill="rgba(255,255,255,0.3)"
        />
        <path
          d="M438 350 C432 304, 474 274, 524 280 C566 286, 592 320, 580 360 C568 398, 514 408, 472 396 C446 388, 442 370, 438 350 Z"
          fill="#d97706"
          opacity="0.38"
          transform="translate(0, 8)"
        />
        <path
          d="M438 350 C432 304, 474 274, 524 280 C566 286, 592 320, 580 360 C568 398, 514 408, 472 396 C446 388, 442 370, 438 350 Z"
          fill="url(#harborSand)"
        />

        {/* 下の火山島（きょうりゅうかざん） */}
        <path
          d="M300 524 C298 468, 358 430, 428 436 C494 442, 536 488, 518 544 C502 594, 412 612, 348 590 C310 576, 302 552, 300 524 Z"
          fill="rgba(255,255,255,0.28)"
        />
        <path
          d="M316 520 C314 476, 366 446, 424 450 C480 454, 516 492, 502 538 C488 578, 414 592, 358 574 C326 564, 318 544, 316 520 Z"
          fill="#9a3412"
          opacity="0.4"
          transform="translate(0, 9)"
        />
        <path
          d="M316 520 C314 476, 366 446, 424 450 C480 454, 516 492, 502 538 C488 578, 414 592, 358 574 C326 564, 318 544, 316 520 Z"
          fill="url(#volcanoLand)"
        />
        {/* 火山シルエット */}
        <polygon points="340,510 382,456 424,510" fill="#9a3412" opacity="0.45" />
        <polygon points="370,472 382,456 394,472" fill="#fef08a" opacity="0.8" />

        {/* 右の天空・城大陸（おてつだいしんでん・だいおうのしろ） */}
        <path
          d="M582 478 C554 410, 616 336, 650 250 C680 174, 738 112, 804 128 C866 144, 882 240, 864 342 C848 434, 822 528, 736 558 C662 584, 606 534, 582 478 Z"
          fill="rgba(255,255,255,0.28)"
        />
        <path
          d="M598 474 C574 414, 628 344, 660 262 C688 190, 740 134, 796 148 C850 162, 864 248, 848 340 C834 424, 810 510, 732 538 C668 560, 620 520, 598 474 Z"
          fill="#6b21a8"
          opacity="0.38"
          transform="translate(0, 10)"
        />
        <path
          d="M598 474 C574 414, 628 344, 660 262 C688 190, 740 134, 796 148 C850 162, 864 248, 848 340 C834 424, 810 510, 732 538 C668 560, 620 520, 598 474 Z"
          fill="url(#templeLand)"
        />
        {/* お城シルエット */}
        <g fill="#581c87" opacity="0.32">
          <rect x="768" y="152" width="44" height="34" rx="4" />
          <polygon points="764,152 790,124 816,152" />
          <rect x="752" y="164" width="16" height="22" rx="2" />
          <rect x="812" y="164" width="16" height="22" rx="2" />
        </g>

        {/* まんまる雲（歪まない！） */}
        <g fill="rgba(255,255,255,0.82)">
          <rect x="74" y="48" width="76" height="26" rx="13" />
          <circle cx="96" cy="48" r="17" />
          <circle cx="122" cy="44" r="20" />

          <rect x="632" y="42" width="68" height="22" rx="11" />
          <circle cx="654" cy="42" r="15" />
          <circle cx="676" cy="40" r="17" />
        </g>
      </svg>

      {/* レイヤー2：ノード座標(%)と100%一致するS字冒険ロード */}
      <svg
        className="world-map-road-svg"
        viewBox="0 0 1000 1000"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        {points.slice(0, -1).map((pt, i) => {
          const next = points[i + 1];
          const [ox, oy] = curveOffsets[i] ?? [0, 0];
          const midX = (pt.x + next.x) / 2 + ox;
          const midY = (pt.y + next.y) / 2 + oy;
          const d = `M ${pt.x} ${pt.y} Q ${midX} ${midY} ${next.x} ${next.y}`;
          const cleared = (records[pt.stage.id]?.bestStars ?? 0) >= 1;

          return (
            <g key={pt.stage.id}>
              <path
                d={d}
                fill="none"
                stroke="rgba(255,255,255,0.9)"
                strokeWidth="18"
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
              />
              <path
                d={d}
                fill="none"
                stroke={cleared ? '#f59e0b' : '#94a3b8'}
                strokeWidth="7"
                strokeDasharray={cleared ? undefined : '10 10'}
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
              />
            </g>
          );
        })}
      </svg>

      {/* レイヤー3：エリアノード */}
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
          const isSelected = stage.id === selectedStageId;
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
                <div className="map-hero-marker" title="いまの ばしょ">
                  <HeroArt color={playerColor} weaponId={weaponId} size={46} />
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
                    backgroundColor: unlocked ? stage.themeColor : '#64748b',
                  }}
                >
                  Lv.{stage.levelNumber}
                </span>

                {unlocked ? (
                  <CharacterArt artId={area.boss.artId} size={42} />
                ) : (
                  <Lock size={21} color="#64748b" />
                )}

                {unlocked && (
                  <span className="map-node-stars">
                    {[1, 2, 3].map((n) => (
                      <Star
                        key={n}
                        size={11}
                        className={`star-svg ${n <= stars ? 'is-earned' : ''}`}
                      />
                    ))}
                  </span>
                )}
              </button>

              <span className="map-node-label">{area.areaName}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
