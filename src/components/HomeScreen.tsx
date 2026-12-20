import React, { useMemo, useState } from 'react';
import {
  Award,
  Coins,
  Link2,
  Lock,
  Map as MapIcon,
  LayoutGrid,
  Play,
  Sparkles,
  Star,
  Zap,
  Sprout,
  Heart,
} from 'lucide-react';
import type { LevelStage, PlayMode } from '../types/game';
import type { PlayerAccount } from '../types/account';
import { LEVEL_STAGES } from '../data/levels';
import {
  ALL_COMPANIONS,
  getAreaMeta,
  getCompanionById,
} from '../data/adventure';
import {
  getPlayerRank,
  getTotalStars,
  isStageUnlocked,
} from '../engine/scoring';
import { BADGE_DEFINITIONS, getTodayKey } from '../services/storage';
import { EXTERNAL_PROVIDERS } from '../services/accountBridge';
import { soundEngine } from '../engine/sound';
import { AdventureMap } from './AdventureMap';

interface HomeScreenProps {
  account: PlayerAccount;
  playMode: PlayMode;
  onChangePlayMode: (mode: PlayMode) => void;
  onSelectStage: (stage: LevelStage) => void;
  onSelectCompanion: (companionId: string) => void;
  onOpenSettingsLinkTab: () => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  account,
  playMode,
  onChangePlayMode,
  onSelectStage,
  onSelectCompanion,
  onOpenSettingsLinkTab,
}) => {
  const defaultStageId = useMemo(() => {
    const firstUncleared = LEVEL_STAGES.find((s, idx) => {
      const unlocked = isStageUnlocked(
        idx,
        LEVEL_STAGES,
        account.stageRecords,
        account.settings.unlockAllLevels
      );
      const stars = account.stageRecords[s.id]?.bestStars ?? 0;
      return unlocked && stars === 0;
    });
    return firstUncleared?.id ?? LEVEL_STAGES[LEVEL_STAGES.length - 1].id;
  }, [account.stageRecords, account.settings.unlockAllLevels]);

  const [selectedStageId, setSelectedStageId] = useState<string>(defaultStageId);
  const [viewMode, setViewMode] = useState<'map' | 'grid'>('map');
  const [lockedMessage, setLockedMessage] = useState<string | null>(null);

  const totalStars = getTotalStars(account.stageRecords);
  const maxStars = LEVEL_STAGES.length * 3;
  const rank = getPlayerRank(account.totalPoints);
  const todayClears = account.dailyClears[getTodayKey()] ?? 0;
  const providerMeta = EXTERNAL_PROVIDERS[account.externalLink.provider];
  const activeCompanion = getCompanionById(account.selectedCompanionId);

  const handleStageTap = (stage: LevelStage, unlocked: boolean) => {
    soundEngine.unlock();
    if (!unlocked) {
      soundEngine.playMiss();
      setLockedMessage(
        `まずは エリア${stage.levelNumber - 1} を クリアしよう！（せってい から ぜんぶ ひらくことも できるよ）`
      );
      return;
    }
    soundEngine.playTap();
    setLockedMessage(null);
    onSelectStage(stage);
  };

  return (
    <div className="home-screen">
      {/* プレイヤー勇者のサマリーバナー */}
      <section className="hero-banner">
        <div className="hero-profile">
          <div
            className="hero-avatar"
            style={{ backgroundColor: account.color }}
          >
            {account.avatar}
            {activeCompanion && (
              <span
                className="hero-companion-badge"
                title={`おとも：${activeCompanion.name}`}
              >
                {activeCompanion.emoji}
              </span>
            )}
          </div>
          <div>
            <div className="hero-greeting">
              ゆうしゃ <strong>{account.name}</strong> の ぼうけん！
            </div>
            <div className="hero-rank">
              <span>{rank.emoji}</span>
              <span>{rank.title}</span>
              {activeCompanion && (
                <span className="hero-companion-tag">
                  おとも：{activeCompanion.emoji} {activeCompanion.name}
                </span>
              )}
              {rank.nextPointsNeeded !== null && (
                <span className="hero-next-rank">
                  （つぎまで あと {rank.nextPointsNeeded}pt）
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="hero-stats">
          <div className="stat-box">
            <Star size={20} className="stat-icon star" />
            <div>
              <div className="stat-num">
                {totalStars}
                <small>/{maxStars}</small>
              </div>
              <div className="stat-label">あつめた ほし</div>
            </div>
          </div>

          <div className="stat-box">
            <Coins size={20} className="stat-icon coin" />
            <div>
              <div className="stat-num">
                {account.totalPoints}
                <small>pt</small>
              </div>
              <div className="stat-label">ためた ポイント</div>
            </div>
          </div>

          <div className="stat-box">
            <Sparkles size={20} className="stat-icon sparkle" />
            <div>
              <div className="stat-num">
                {todayClears}
                <small>かい</small>
              </div>
              <div className="stat-label">きょうの ぼうけん</div>
            </div>
          </div>
        </div>
      </section>

      {/* モード切替 */}
      <section className="mode-selector" aria-label="あそびかた モード">
        <button
          type="button"
          className={`mode-card ${playMode === 'practice' ? 'is-selected practice' : ''}`}
          onClick={() => {
            soundEngine.unlock();
            soundEngine.playTap();
            onChangePlayMode('practice');
          }}
        >
          <div className="mode-icon">
            <Sprout size={24} />
          </div>
          <div className="mode-body">
            <div className="mode-title">のんびり ぼうけん</div>
            <div className="mode-desc">
              じかん せいげんなし！ゆっくり モンスターを たおそう
            </div>
          </div>
        </button>

        <button
          type="button"
          className={`mode-card ${playMode === 'challenge' ? 'is-selected challenge' : ''}`}
          onClick={() => {
            soundEngine.unlock();
            soundEngine.playTap();
            onChangePlayMode('challenge');
          }}
        >
          <div className="mode-icon">
            <Zap size={24} />
          </div>
          <div className="mode-body">
            <div className="mode-title">はやうち バトル</div>
            <div className="mode-desc">
              スピード こうげき！ポイントも +2pt ボーナス！
            </div>
          </div>
        </button>
      </section>

      {lockedMessage && (
        <div className="locked-notice" role="alert">
          🔒 {lockedMessage}
        </div>
      )}

      {/* 冒険マップ / カード一覧 切替つきセクション */}
      <section className="stages-section">
        <div className="section-heading">
          <div className="heading-with-toggle">
            <h2>🗺️ ぼうけん ワールドマップ</h2>
            <div className="view-switch">
              <button
                type="button"
                className={`view-switch-btn ${viewMode === 'map' ? 'is-active' : ''}`}
                onClick={() => {
                  soundEngine.playTap();
                  setViewMode('map');
                }}
              >
                <MapIcon size={15} />
                <span>マップ</span>
              </button>
              <button
                type="button"
                className={`view-switch-btn ${viewMode === 'grid' ? 'is-active' : ''}`}
                onClick={() => {
                  soundEngine.playTap();
                  setViewMode('grid');
                }}
              >
                <LayoutGrid size={15} />
                <span>いちらん</span>
              </button>
            </div>
          </div>
          <span className="section-sub">
            {account.settings.romajiStyle === 'kunrei'
              ? 'ローマ字：くんれいしき（si / ti / tu）※ヘボンしきもOK'
              : 'ローマ字：ヘボンしき（shi / chi / tsu）※くんれいしきもOK'}
          </span>
        </div>

        {viewMode === 'map' ? (
          <AdventureMap
            stages={LEVEL_STAGES}
            records={account.stageRecords}
            unlockAllLevels={account.settings.unlockAllLevels}
            playerAvatar={account.avatar}
            playerColor={account.color}
            selectedStageId={selectedStageId}
            ownedCompanions={account.companions}
            onSelectNode={(stage, unlocked) => {
              soundEngine.unlock();
              soundEngine.playTap();
              setSelectedStageId(stage.id);
              if (!unlocked) {
                setLockedMessage(
                  `エリア${stage.levelNumber} は まだ とじているよ。まずは エリア${stage.levelNumber - 1} を クリアしよう！`
                );
              } else {
                setLockedMessage(null);
              }
            }}
            onLaunchStage={(stage) => handleStageTap(stage, true)}
          />
        ) : (
          <div className="stage-grid">
            {LEVEL_STAGES.map((stage, idx) => {
              const unlocked = isStageUnlocked(
                idx,
                LEVEL_STAGES,
                account.stageRecords,
                account.settings.unlockAllLevels
              );
              const record = account.stageRecords[stage.id];
              const stars = record?.bestStars ?? 0;
              const area = getAreaMeta(stage.id);

              return (
                <button
                  key={stage.id}
                  type="button"
                  className={`stage-card ${unlocked ? '' : 'is-locked'} ${stars === 3 ? 'is-mastered' : ''}`}
                  onClick={() => handleStageTap(stage, unlocked)}
                  style={{
                    borderColor: unlocked ? `${stage.themeColor}55` : undefined,
                  }}
                >
                  <div className="stage-card-top">
                    <span
                      className="level-pill"
                      style={{
                        backgroundColor: unlocked ? stage.themeColor : '#94a3b8',
                      }}
                    >
                      Lv.{stage.levelNumber} {area.areaName}
                    </span>
                    <span
                      className="stage-tag"
                      style={{
                        backgroundColor: stage.accentColor,
                        color: stage.themeColor,
                      }}
                    >
                      {stage.badgeLabel}
                    </span>
                  </div>

                  <div className="stage-card-main">
                    <div className="stage-emoji" aria-hidden="true">
                      {unlocked ? area.boss.emoji : '🔒'}
                    </div>
                    <div className="stage-text">
                      <div className="stage-title">{stage.title}</div>
                      <div className="stage-subtitle">
                        ボス：{area.boss.name} ／ {stage.subtitle}
                      </div>
                    </div>
                  </div>

                  <div className="stage-card-footer">
                    <div className="stage-stars" aria-label={`ほし ${stars}こ`}>
                      {[1, 2, 3].map((n) => (
                        <Star
                          key={n}
                          size={20}
                          className={`star-svg ${n <= stars ? 'is-earned' : ''}`}
                        />
                      ))}
                    </div>

                    <div className="stage-reward-cta">
                      <span className="stage-pt">+{stage.basePoints}pt〜</span>
                      {unlocked ? (
                        <span
                          className="play-mini-btn"
                          style={{ backgroundColor: stage.themeColor }}
                        >
                          <Play size={14} fill="currentColor" />
                          <span>しゅっぱつ</span>
                        </span>
                      ) : (
                        <span className="lock-mini-btn">
                          <Lock size={14} />
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* なかま図鑑（おとも選択） */}
      <section className="info-card companion-dex-card">
        <div className="info-card-header">
          <Heart size={20} className="info-icon-pink" />
          <h3>
            🐾 なかま ずかん（{account.companions.length} / {ALL_COMPANIONS.length}）
          </h3>
          <span className="dex-hint">
            なかまを タップすると バトルに つれていけるよ！
          </span>
        </div>

        <div className="companion-grid">
          {ALL_COMPANIONS.map((comp, i) => {
            const owned = account.companions.includes(comp.id);
            const isSelected = account.selectedCompanionId === comp.id;
            return (
              <button
                key={comp.id}
                type="button"
                disabled={!owned}
                className={`companion-tile ${owned ? 'is-owned' : 'is-locked'} ${isSelected ? 'is-selected' : ''}`}
                style={{
                  borderColor: isSelected ? comp.color : undefined,
                }}
                onClick={() => {
                  if (!owned) return;
                  soundEngine.playTap();
                  onSelectCompanion(comp.id);
                }}
              >
                <span className="companion-emoji">
                  {owned ? comp.emoji : '❔'}
                </span>
                <span className="companion-name">
                  {owned ? comp.name : `エリア${i + 1}の なかま`}
                </span>
                <span className="companion-status">
                  {isSelected
                    ? 'いっしょに冒険中！'
                    : owned
                      ? 'タップで つれてく'
                      : `Lv.${i + 1}クリアで仲間`}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* バッジ & 外部アプリ連携ステータス */}
      <section className="bottom-info-grid">
        <div className="info-card">
          <div className="info-card-header">
            <Award size={20} className="info-icon-amber" />
            <h3>
              あつめた バッジ（{account.badges.length} / {BADGE_DEFINITIONS.length}）
            </h3>
          </div>
          <div className="badge-shelf">
            {BADGE_DEFINITIONS.map((badge) => {
              const earned = account.badges.includes(badge.id);
              return (
                <div
                  key={badge.id}
                  className={`badge-item ${earned ? 'is-earned' : 'is-locked'}`}
                  title={badge.description}
                >
                  <span className="badge-emoji">{earned ? badge.emoji : '❔'}</span>
                  <span className="badge-name">{badge.title}</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="info-card link-status-card">
          <div className="info-card-header">
            <Link2 size={20} className="info-icon-sky" />
            <h3>おてつだい・アカウントれんけい</h3>
          </div>
          <div className="link-status-body">
            <div className="link-provider-row">
              <span className="link-provider-emoji">{providerMeta.emoji}</span>
              <div>
                <div className="link-provider-name">{providerMeta.label}</div>
                <div className="link-provider-sub">
                  {account.externalLink.externalUserId
                    ? `れんけいID: ${account.externalLink.externalUserId}`
                    : 'いまはこのiPadにほぞん中（あとから おてつだい・つりすごろく と連携できます）'}
                </div>
              </div>
            </div>
            <div className="link-points-summary">
              <span>まだおくっていない ポイント：</span>
              <strong>{account.pendingSyncPoints} pt</strong>
            </div>
            <button
              type="button"
              className="secondary-btn"
              onClick={() => {
                soundEngine.playTap();
                onOpenSettingsLinkTab();
              }}
            >
              <Link2 size={16} />
              <span>れんけい せってい・確認</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
