import React from 'react';
import { Sparkles, Zap } from 'lucide-react';
import type {
  AdventureAreaMeta,
  CompanionDef,
  MonsterDef,
} from '../data/adventure';

export interface BattleFeedback {
  id: number;
  kind: 'hit' | 'special' | 'boss-alert';
  damage?: number;
  label: string;
}

interface BattleArenaProps {
  area: AdventureAreaMeta;
  playerName: string;
  playerAvatar: string;
  playerColor: string;
  companion: CompanionDef | null;
  monster: MonsterDef;
  isBossPhase: boolean;
  waveNumber: number;
  totalWaves: number;
  monsterHpPercent: number;
  specialGaugePercent: number;
  sparkCounter: number;
  feedback: BattleFeedback | null;
  isMissFlash: boolean;
}

export const BattleArena: React.FC<BattleArenaProps> = ({
  area,
  playerName,
  playerAvatar,
  playerColor,
  companion,
  monster,
  isBossPhase,
  waveNumber,
  totalWaves,
  monsterHpPercent,
  specialGaugePercent,
  sparkCounter,
  feedback,
  isMissFlash,
}) => {
  const isAttacking = feedback?.kind === 'hit' || feedback?.kind === 'special';
  const isSpecial = feedback?.kind === 'special';

  return (
    <section
      className={`battle-arena ${isBossPhase ? 'is-boss-phase' : ''} ${isSpecial ? 'is-special-flash' : ''}`}
      style={{ background: area.skyGradient }}
      aria-label="タイピング バトル画面"
    >
      {/* 地面ライン */}
      <div
        className="arena-ground"
        style={{ backgroundColor: `${area.groundColor}55` }}
        aria-hidden="true"
      />

      {/* 左側：ゆうしゃ ＆ おとも */}
      <div className="arena-side hero-side">
        <div className="hero-actor-row">
          <div
            className={`hero-sprite ${isAttacking ? 'is-lunging' : ''} ${isMissFlash ? 'is-wobble' : ''}`}
            style={{ backgroundColor: playerColor }}
          >
            <span>{playerAvatar}</span>
          </div>
          {companion && (
            <div
              className={`companion-sprite ${isAttacking ? 'is-cheering' : ''}`}
              title={companion.name}
            >
              <span>{companion.emoji}</span>
            </div>
          )}
        </div>

        <div className="arena-status-block">
          <div className="arena-name-row">
            <span className="arena-char-name">ゆうしゃ {playerName}</span>
          </div>
          <div className="special-gauge-wrap" title="10コンボで ひっさつわざ！">
            <Zap size={13} className="gauge-icon" />
            <div className="gauge-track">
              <div
                className={`gauge-fill ${specialGaugePercent >= 100 ? 'is-full' : ''}`}
                style={{ width: `${Math.min(100, specialGaugePercent)}%` }}
              />
            </div>
            <span className="gauge-label">わざ</span>
          </div>
        </div>
      </div>

      {/* 中央：エフェクト & 弾丸 & ボス警告 */}
      <div className="arena-center">
        <div className="arena-wave-pill">
          {isBossPhase ? (
            <span className="boss-pill">👑 BOSS バトル！</span>
          ) : (
            <span>
              {area.terrainEmoji} {area.areaName} ({waveNumber}/{totalWaves})
            </span>
          )}
        </div>

        {sparkCounter > 0 && (
          <span key={sparkCounter} className="attack-projectile" aria-hidden="true">
            ✨
          </span>
        )}

        {feedback && (
          <div
            key={feedback.id}
            className={`battle-callout kind-${feedback.kind}`}
          >
            {feedback.kind === 'special' && <Sparkles size={16} />}
            <span>{feedback.label}</span>
          </div>
        )}
      </div>

      {/* 右側：モンスター ＆ HPバー */}
      <div className="arena-side monster-side">
        <div className="arena-status-block align-right">
          <div className="arena-name-row right">
            {isBossPhase && <span className="mini-boss-tag">BOSS</span>}
            <span className="arena-char-name">{monster.name}</span>
          </div>
          <div className="hp-bar-wrap">
            <span className="hp-label">HP</span>
            <div className="hp-track">
              <div
                className={`hp-fill ${monsterHpPercent <= 30 ? 'is-low' : ''}`}
                style={{ width: `${Math.max(0, Math.min(100, monsterHpPercent))}%` }}
              />
            </div>
          </div>
        </div>

        <div className="monster-actor-wrap">
          {feedback?.damage && (
            <span
              key={`dmg-${feedback.id}`}
              className={`damage-pop ${feedback.kind === 'special' ? 'is-crit' : ''}`}
            >
              -{feedback.damage}
              {feedback.kind === 'special' ? '!!' : ''}
            </span>
          )}
          <div
            className={`monster-sprite ${isBossPhase ? 'is-boss' : ''} ${isAttacking ? 'is-hit' : ''}`}
          >
            <span>{monster.emoji}</span>
          </div>
        </div>
      </div>
    </section>
  );
};
