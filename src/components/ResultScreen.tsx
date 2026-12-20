import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  Coins,
  Flame,
  Map as MapIcon,
  RotateCcw,
  Star,
  Target,
  Timer,
} from 'lucide-react';
import type { LevelStage, SessionResult } from '../types/game';
import type { BadgeDefinition } from '../services/storage';
import { getAreaMeta, type CompanionDef } from '../data/adventure';
import { CharacterArt, TreasureChestArt } from './GameArt';
import { ConfettiOverlay } from './ConfettiOverlay';
import { soundEngine } from '../engine/sound';

interface ResultScreenProps {
  result: SessionResult;
  nextStage: LevelStage | null;
  newlyUnlockedBadges: BadgeDefinition[];
  newlyUnlockedCompanion: CompanionDef | null;
  onRetry: () => void;
  onPlayNext: () => void;
  onGoHome: () => void;
}

export const ResultScreen: React.FC<ResultScreenProps> = ({
  result,
  nextStage,
  newlyUnlockedBadges,
  newlyUnlockedCompanion,
  onRetry,
  onPlayNext,
  onGoHome,
}) => {
  const [treasureOpened, setTreasureOpened] = useState(false);
  const area = getAreaMeta(result.stageId);

  const openTreasure = () => {
    if (treasureOpened) return;
    soundEngine.unlock();
    soundEngine.playTreasureOpen();
    setTreasureOpened(true);
  };

  useEffect(() => {
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;
      if (e.key === 'Enter' || e.key === ' ' || e.code === 'Space') {
        e.preventDefault();
        if (!treasureOpened) {
          soundEngine.unlock();
          soundEngine.playTreasureOpen();
          setTreasureOpened(true);
        } else if (nextStage) {
          onPlayNext();
        } else {
          onRetry();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown, { capture: true });
    return () => window.removeEventListener('keydown', onKeyDown, { capture: true });
  }, [treasureOpened, nextStage, onPlayNext, onRetry]);

  const headline =
    result.stars === 3
      ? 'パーフェクト クリア！'
      : result.stars === 2
        ? 'ボスを たおした！'
        : 'エリア クリア！';

  return (
    <div className="result-screen">
      <ConfettiOverlay active={treasureOpened} intensity="celebration" />

      <div className="result-card">
        <div className="result-stage-tag">
          Lv.{result.levelNumber} {area.areaName}
          {result.isNewBest && <span className="new-best-pill">NEW BEST</span>}
        </div>

        <h1 className="result-headline">{headline}</h1>

        {!treasureOpened ? (
          <div className="treasure-stage">
            <p className="treasure-lead">
              {area.boss.name} が たからばこを おとしたよ！
            </p>
            <button
              type="button"
              className="treasure-chest-btn"
              onClick={openTreasure}
            >
              <TreasureChestArt opened={false} size={118} />
              <span className="treasure-chest-label">
                タップして {area.treasureName} を あける！
              </span>
            </button>
          </div>
        ) : (
          <>
            <div className="result-top-visual">
              <TreasureChestArt opened size={86} />
              <div className="result-stars" aria-label={`ほし ${result.stars}こ`}>
                {[1, 2, 3].map((n) => (
                  <div
                    key={n}
                    className={`result-star-wrap ${n <= result.stars ? 'is-earned' : ''}`}
                    style={{ animationDelay: `${n * 0.14}s` }}
                  >
                    <Star size={46} className="result-star-svg" />
                  </div>
                ))}
              </div>
            </div>

            <div className="result-points-banner">
              <Coins size={26} />
              <div>
                <div className="result-points-num">
                  +{result.earnedPoints} ポイント ゲット！
                </div>
                <div className="result-points-sub">
                  おてつだいポイントに たまったよ（スコア：{result.score}）
                </div>
              </div>
            </div>

            {newlyUnlockedCompanion && (
              <div
                className="new-companion-box"
                style={{ borderColor: newlyUnlockedCompanion.color }}
              >
                <div className="new-companion-art">
                  <CharacterArt artId={newlyUnlockedCompanion.artId} size={66} />
                </div>
                <div className="new-companion-info">
                  <div className="new-companion-kicker">
                    あたらしい なかまが くわわった！
                  </div>
                  <div className="new-companion-name">
                    {newlyUnlockedCompanion.name}
                    <small>（{newlyUnlockedCompanion.title}）</small>
                  </div>
                  <div className="new-companion-quote">
                    「{newlyUnlockedCompanion.cheerQuote}」
                  </div>
                </div>
              </div>
            )}

            {((result.counterBreaks ?? 0) > 0 || (result.feverCount ?? 0) > 0) && (
              <div className="battle-bonus-chips">
                {(result.counterBreaks ?? 0) > 0 && (
                  <span className="battle-bonus-chip counter">
                    ⚡ カウンターブレイク ×{result.counterBreaks}
                  </span>
                )}
                {(result.feverCount ?? 0) > 0 && (
                  <span className="battle-bonus-chip fever">
                    🔥 フィーバー ×{result.feverCount}
                  </span>
                )}
              </div>
            )}

            <div className="result-metrics">
              <div className="metric-tile">
                <Target size={20} className="metric-icon green" />
                <div className="metric-val">{result.accuracy}%</div>
                <div className="metric-label">せいかくりつ</div>
              </div>
              <div className="metric-tile">
                <Timer size={20} className="metric-icon sky" />
                <div className="metric-val">
                  {result.elapsedSec.toFixed(1)}びょう
                </div>
                <div className="metric-label">タイム</div>
              </div>
              <div className="metric-tile">
                <Flame size={20} className="metric-icon orange" />
                <div className="metric-val">{result.maxCombo}</div>
                <div className="metric-label">さいだいコンボ</div>
              </div>
            </div>

            {newlyUnlockedBadges.length > 0 && (
              <div className="new-badges-box">
                <div className="new-badges-title">あたらしい バッジを ゲット！</div>
                <div className="new-badges-list">
                  {newlyUnlockedBadges.map((b) => (
                    <div key={b.id} className="new-badge-chip">
                      <span>{b.emoji}</span>
                      <span>{b.title}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="result-actions">
              <button
                type="button"
                className="big-btn ghost"
                onClick={() => {
                  soundEngine.playTap();
                  onGoHome();
                }}
              >
                <MapIcon size={18} />
                <span>マップへ</span>
              </button>

              <button
                type="button"
                className="big-btn secondary"
                onClick={() => {
                  soundEngine.playTap();
                  onRetry();
                }}
              >
                <RotateCcw size={18} />
                <span>もういっかい</span>
              </button>

              {nextStage && (
                <button
                  type="button"
                  className="big-btn primary"
                  onClick={() => {
                    soundEngine.playTap();
                    onPlayNext();
                  }}
                >
                  <span>つぎの エリアへ</span>
                  <ArrowRight size={18} />
                </button>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};
