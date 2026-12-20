import React, { useMemo, useState } from 'react';
import {
  Award,
  Coins,
  Link2,
  Lock,
  Sparkles,
  Star,
  Swords,
  Zap,
  Sprout,
  Heart,
  Check,
} from 'lucide-react';
import type { LevelStage, PlayMode } from '../types/game';
import type { PlayerAccount } from '../types/account';
import type { HomeTab } from './HeaderBar';
import { LEVEL_STAGES } from '../data/levels';
import {
  ALL_COMPANIONS,
  getAreaMeta,
  getCompanionById,
} from '../data/adventure';
import {
  getWeaponById,
  isWeaponUnlocked,
  WEAPONS,
  type WeaponId,
} from '../data/weapons';
import {
  getPlayerRank,
  getTotalStars,
  isStageUnlocked,
} from '../engine/scoring';
import { BADGE_DEFINITIONS, getTodayKey } from '../services/storage';
import { EXTERNAL_PROVIDERS } from '../services/accountBridge';
import { soundEngine } from '../engine/sound';
import { AdventureMap } from './AdventureMap';
import { CharacterArt, HeroArt } from './GameArt';

interface HomeScreenProps {
  account: PlayerAccount;
  activeTab: HomeTab;
  playMode: PlayMode;
  onChangePlayMode: (mode: PlayMode) => void;
  onSelectStage: (stage: LevelStage) => void;
  onSelectCompanion: (companionId: string) => void;
  onSelectWeapon: (weaponId: WeaponId) => void;
  onOpenSettingsLinkTab: () => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  account,
  activeTab,
  playMode,
  onChangePlayMode,
  onSelectStage,
  onSelectCompanion,
  onSelectWeapon,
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
  const [lockedMessage, setLockedMessage] = useState<string | null>(null);

  const selectedStage =
    LEVEL_STAGES.find((s) => s.id === selectedStageId) ?? LEVEL_STAGES[0];
  const selectedIdx = LEVEL_STAGES.findIndex((s) => s.id === selectedStage.id);
  const selectedUnlocked = isStageUnlocked(
    selectedIdx,
    LEVEL_STAGES,
    account.stageRecords,
    account.settings.unlockAllLevels
  );
  const selectedArea = getAreaMeta(selectedStage.id);
  const selectedRecord = account.stageRecords[selectedStage.id];
  const companionOwned = account.companions.includes(selectedArea.companion.id);

  const totalStars = getTotalStars(account.stageRecords);
  const maxStars = LEVEL_STAGES.length * 3;
  const rank = getPlayerRank(account.totalPoints);
  const todayClears = account.dailyClears[getTodayKey()] ?? 0;
  const providerMeta = EXTERNAL_PROVIDERS[account.externalLink.provider];
  const activeCompanion = getCompanionById(account.selectedCompanionId);
  const activeWeapon = getWeaponById(account.selectedWeaponId);

  const handleLaunch = (stage: LevelStage) => {
    soundEngine.unlock();
    soundEngine.playTap();
    setLockedMessage(null);
    onSelectStage(stage);
  };

  if (activeTab === 'adventure') {
    return (
      <main className="home-adventure-layout">
        {/* 左ペイン：絵本風ワールドマップ */}
        <section className="map-pane">
          <div className="map-pane-top">
            <div className="map-status-line">
              <span className="rank-chip">
                {rank.emoji} {rank.title}
              </span>
              <span className="mini-stat-chip">
                <Star size={14} className="star-filled" /> {totalStars}/{maxStars}
              </span>
              {activeCompanion && (
                <span className="mini-stat-chip companion">
                  おとも：{activeCompanion.name}
                </span>
              )}
            </div>
            <span className="romaji-pill-info">
              {account.settings.romajiStyle === 'kunrei'
                ? 'くんれいしき (si/ti)'
                : 'ヘボンしき (shi/chi)'}
            </span>
          </div>

          <AdventureMap
            stages={LEVEL_STAGES}
            records={account.stageRecords}
            unlockAllLevels={account.settings.unlockAllLevels}
            playerColor={account.color}
            weaponId={activeWeapon.id}
            selectedStageId={selectedStage.id}
            onSelectNode={(stage, unlocked) => {
              soundEngine.unlock();
              soundEngine.playTap();
              setSelectedStageId(stage.id);
              if (!unlocked) {
                setLockedMessage(
                  `まずは Lv.${stage.levelNumber - 1} をクリアしよう！（せっていから全開放もOK）`
                );
              } else {
                setLockedMessage(null);
              }
            }}
            onLaunchStage={handleLaunch}
          />

          {lockedMessage && (
            <div className="locked-banner-inline" role="alert">
              <Lock size={15} />
              <span>{lockedMessage}</span>
            </div>
          )}
        </section>

        {/* 右ペイン：選んだ島のしゅつげきカード */}
        <aside className="mission-pane">
          <div
            className="mission-hero-box"
            style={{ background: selectedArea.skyGradient }}
          >
            <div className="mission-hero-tags">
              <span
                className="level-pill"
                style={{
                  backgroundColor: selectedUnlocked
                    ? selectedStage.themeColor
                    : '#64748b',
                }}
              >
                Lv.{selectedStage.levelNumber}
              </span>
              <span className="mission-badge-tag">
                {selectedStage.badgeLabel}
              </span>
              <span className="mission-pt-tag">+{selectedStage.basePoints}pt〜</span>
            </div>

            <div className="mission-boss-showcase">
              <CharacterArt artId={selectedArea.boss.artId} size={96} />
            </div>

            <div className="mission-boss-caption">
              ボス：{selectedArea.boss.name}
            </div>
          </div>

          <div className="mission-body">
            <div className="mission-title-group">
              <h1 className="mission-area-title">{selectedArea.areaName}</h1>
              <div className="mission-stage-sub">{selectedStage.title}</div>
            </div>

            <p className="mission-desc">{selectedStage.description}</p>

            {/* クリア報酬プレビュー */}
            <div className="mission-reward-row">
              <div className="reward-mini-box">
                <span className="reward-mini-label">ほし</span>
                <div className="reward-mini-stars">
                  {[1, 2, 3].map((n) => (
                    <Star
                      key={n}
                      size={16}
                      className={`star-svg ${n <= (selectedRecord?.bestStars ?? 0) ? 'is-earned' : ''}`}
                    />
                  ))}
                </div>
              </div>
              <div className="reward-mini-box">
                <span className="reward-mini-label">なかま</span>
                <span className="reward-mini-val">
                  {companionOwned
                    ? `${selectedArea.companion.name} ✓`
                    : `${selectedArea.companion.name}`}
                </span>
              </div>
            </div>

            {/* モード切替 */}
            <div className="mission-mode-switch" role="group" aria-label="あそびかた">
              <button
                type="button"
                className={`mission-mode-btn ${playMode === 'practice' ? 'is-selected practice' : ''}`}
                onClick={() => {
                  soundEngine.unlock();
                  soundEngine.playTap();
                  onChangePlayMode('practice');
                }}
              >
                <Sprout size={16} />
                <span>のんびり</span>
              </button>
              <button
                type="button"
                className={`mission-mode-btn ${playMode === 'challenge' ? 'is-selected challenge' : ''}`}
                onClick={() => {
                  soundEngine.unlock();
                  soundEngine.playTap();
                  onChangePlayMode('challenge');
                }}
              >
                <Zap size={16} />
                <span>はやうち (+2pt)</span>
              </button>
            </div>

            {/* 出発CTA */}
            {selectedUnlocked ? (
              <button
                type="button"
                className="launch-cta-btn"
                style={{ backgroundColor: selectedStage.themeColor }}
                onClick={() => handleLaunch(selectedStage)}
              >
                <Swords size={22} />
                <span>ぼうけんに しゅっぱつ！</span>
              </button>
            ) : (
              <div className="locked-cta-box">
                <Lock size={18} />
                <span>Lv.{selectedStage.levelNumber - 1} をクリアで かいほう</span>
              </div>
            )}
          </div>
        </aside>
      </main>
    );
  }

  // タブ2：なかま・きろく
  return (
    <main className="collection-screen">
      {/* 勇者プロフィール */}
      <section className="profile-summary-card">
        <div className="profile-summary-left">
          <div className="profile-art-wrap">
            <HeroArt color={account.color} weaponId={activeWeapon.id} size={76} />
          </div>
          <div>
            <div className="profile-name">ゆうしゃ {account.name}</div>
            <div className="profile-rank-row">
              <span>{rank.emoji} {rank.title}</span>
              <span className="weapon-equipped-chip">⚔️ {activeWeapon.name}</span>
              {rank.nextPointsNeeded !== null && (
                <span className="muted-note">
                  （つぎまで あと {rank.nextPointsNeeded}pt）
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="profile-stats-row">
          <div className="profile-stat">
            <Star size={19} className="stat-icon star" />
            <div>
              <strong>{totalStars}/{maxStars}</strong>
              <span>あつめた ほし</span>
            </div>
          </div>
          <div className="profile-stat">
            <Coins size={19} className="stat-icon coin" />
            <div>
              <strong>{account.totalPoints} pt</strong>
              <span>ためた ポイント</span>
            </div>
          </div>
          <div className="profile-stat">
            <Sparkles size={19} className="stat-icon sparkle" />
            <div>
              <strong>{todayClears} かい</strong>
              <span>きょうの ぼうけん</span>
            </div>
          </div>
        </div>
      </section>

      {/* 勇者のぶき装備（ほしを集めてアンロック！） */}
      <section className="panel-card">
        <div className="panel-header">
          <Swords size={19} style={{ color: '#ff6b2c' }} />
          <h2>ゆうしゃ の ぶき（ほしを集めて かいほう！）</h2>
          <span className="panel-sub">ぶき を かえると こうげきの 見た目と パワーが かわるよ</span>
        </div>

        <div className="weapon-grid">
          {WEAPONS.map((w) => {
            const unlocked = isWeaponUnlocked(w, totalStars);
            const equipped = activeWeapon.id === w.id;
            return (
              <button
                key={w.id}
                type="button"
                disabled={!unlocked}
                className={`weapon-card ${unlocked ? 'is-unlocked' : 'is-locked'} ${equipped ? 'is-equipped' : ''}`}
                onClick={() => {
                  if (!unlocked) return;
                  soundEngine.playTap();
                  onSelectWeapon(w.id);
                }}
              >
                {equipped && (
                  <span className="companion-selected-mark">
                    <Check size={12} /> そうび中
                  </span>
                )}
                <div className="weapon-preview-hero">
                  <HeroArt
                    color={unlocked ? account.color : '#94a3b8'}
                    weaponId={w.id}
                    size={56}
                  />
                </div>
                <div className="weapon-info">
                  <div className="weapon-name">{w.name}</div>
                  <div className="weapon-desc">
                    {unlocked
                      ? w.description
                      : `ほし ${w.requiredStars}こ で かいほう（あと ${Math.max(0, w.requiredStars - totalStars)}こ）`}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* なかま図鑑 */}
      <section className="panel-card">
        <div className="panel-header">
          <Heart size={19} className="info-icon-pink" />
          <h2>
            なかま ずかん（{account.companions.length} / {ALL_COMPANIONS.length}）
          </h2>
          <span className="panel-sub">おともごとに バトルスキルが はつどうするよ！</span>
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
                onClick={() => {
                  if (!owned) return;
                  soundEngine.playTap();
                  onSelectCompanion(comp.id);
                }}
              >
                {isSelected && (
                  <span className="companion-selected-mark">
                    <Check size={12} /> おとも中
                  </span>
                )}
                <div className={`companion-art-box ${owned ? '' : 'is-silhouette'}`}>
                  <CharacterArt artId={comp.artId} size={60} />
                </div>
                <span className="companion-name">
                  {owned ? comp.name : `Lv.${i + 1} の なかま`}
                </span>
                <span
                  className="companion-skill-pill"
                  style={owned ? { backgroundColor: `${comp.color}1f`, color: comp.color } : undefined}
                >
                  {owned ? `⚡ ${comp.skillName}` : `Lv.${i + 1}クリアで仲間`}
                </span>
                {owned && (
                  <span className="companion-status">{comp.skillDesc}</span>
                )}
              </button>
            );
          })}
        </div>
      </section>

      {/* バッジ & 連携 */}
      <div className="collection-bottom-grid">
        <section className="panel-card">
          <div className="panel-header">
            <Award size={19} className="info-icon-amber" />
            <h2>
              あつめた バッジ（{account.badges.length} / {BADGE_DEFINITIONS.length}）
            </h2>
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
                  <span className="badge-emoji">{earned ? badge.emoji : '🔒'}</span>
                  <span className="badge-name">{badge.title}</span>
                </div>
              );
            })}
          </div>
        </section>

        <section className="panel-card">
          <div className="panel-header">
            <Link2 size={19} className="info-icon-sky" />
            <h2>アカウント・ポイントれんけい</h2>
          </div>
          <div className="link-status-body">
            <div className="link-provider-row">
              <span className="link-provider-emoji">{providerMeta.emoji}</span>
              <div>
                <div className="link-provider-name">{providerMeta.label}</div>
                <div className="link-provider-sub">
                  {account.externalLink.externalUserId
                    ? `れんけいID: ${account.externalLink.externalUserId}`
                    : 'あとから おてつだいポイント・つりすごろく と連携できます'}
                </div>
              </div>
            </div>
            <div className="link-points-summary">
              <span>未同期ポイント</span>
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
              <span>れんけい せっていを開く</span>
            </button>
          </div>
        </section>
      </div>
    </main>
  );
};
