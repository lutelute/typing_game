import React from 'react';
import {
  Settings,
  Volume2,
  VolumeX,
  Coins,
  Users,
  Compass,
  Trophy,
} from 'lucide-react';
import type { PlayerAccount } from '../types/account';
import { EXTERNAL_PROVIDERS } from '../services/accountBridge';

export type HomeTab = 'adventure' | 'collection';

interface HeaderBarProps {
  account: PlayerAccount;
  soundEnabled: boolean;
  homeTab?: HomeTab;
  onChangeHomeTab?: (tab: HomeTab) => void;
  onToggleSound: () => void;
  onOpenAccountModal: () => void;
  onOpenSettingsModal: () => void;
  onGoHome?: () => void;
  showHomeLogoClick?: boolean;
}

export const HeaderBar: React.FC<HeaderBarProps> = ({
  account,
  soundEnabled,
  homeTab,
  onChangeHomeTab,
  onToggleSound,
  onOpenAccountModal,
  onOpenSettingsModal,
  onGoHome,
  showHomeLogoClick = false,
}) => {
  const providerMeta = EXTERNAL_PROVIDERS[account.externalLink.provider];
  const isLinked =
    account.externalLink.provider !== 'local' &&
    Boolean(account.externalLink.externalUserId);

  return (
    <header className="top-header">
      <div className="header-left">
        <button
          type="button"
          className="brand-btn"
          onClick={showHomeLogoClick ? onGoHome : undefined}
          disabled={!showHomeLogoClick}
        >
          <span className="brand-mark" aria-hidden="true">
            <svg width="32" height="32" viewBox="0 0 36 36">
              <rect width="36" height="36" rx="10" fill="#ff6b2c" />
              <rect x="6" y="10" width="24" height="16" rx="4" fill="#ffffff" />
              <rect x="9" y="13" width="4" height="4" rx="1" fill="#fbbf24" />
              <rect x="15" y="13" width="4" height="4" rx="1" fill="#38bdf8" />
              <rect x="21" y="13" width="6" height="4" rx="1" fill="#4ade80" />
              <rect x="11" y="19" width="14" height="4" rx="1.5" fill="#ff6b2c" />
            </svg>
          </span>
          <span className="brand-title">わくわくタイピング</span>
        </button>
      </div>

      {homeTab && onChangeHomeTab && (
        <nav className="header-nav" aria-label="メインナビゲーション">
          <button
            type="button"
            className={`header-nav-btn ${homeTab === 'adventure' ? 'is-active' : ''}`}
            onClick={() => onChangeHomeTab('adventure')}
          >
            <Compass size={17} />
            <span>ぼうけん</span>
          </button>
          <button
            type="button"
            className={`header-nav-btn ${homeTab === 'collection' ? 'is-active' : ''}`}
            onClick={() => onChangeHomeTab('collection')}
          >
            <Trophy size={17} />
            <span>なかま・きろく</span>
          </button>
        </nav>
      )}

      <div className="header-right">
        <button
          type="button"
          className="account-chip"
          onClick={onOpenAccountModal}
          title="プレイヤーをきりかえる"
        >
          <span
            className="account-avatar-dot"
            style={{ backgroundColor: account.color }}
          >
            {account.avatar}
          </span>
          <span className="account-chip-info">
            <span className="account-chip-name">{account.name}</span>
            {isLinked && (
              <span
                className="account-link-pill"
                style={{
                  backgroundColor: `${providerMeta.accentColor}20`,
                  color: providerMeta.accentColor,
                }}
              >
                {providerMeta.shortLabel}
              </span>
            )}
          </span>
          <Users size={15} className="chip-chevron" />
        </button>

        <div className="points-pill" title="タイピングでためたポイント">
          <Coins size={17} className="points-icon" />
          <span className="points-value">{account.totalPoints}</span>
          <span className="points-unit">pt</span>
        </div>

        <button
          type="button"
          className="icon-circle-btn"
          onClick={onToggleSound}
          aria-label={soundEnabled ? 'おとを けす' : 'おとを だす'}
          title={soundEnabled ? 'おと ON' : 'おと OFF'}
        >
          {soundEnabled ? <Volume2 size={19} /> : <VolumeX size={19} />}
        </button>

        <button
          type="button"
          className="icon-circle-btn"
          onClick={onOpenSettingsModal}
          aria-label="せってい・れんけい"
          title="おとなよう せってい・れんけい"
        >
          <Settings size={19} />
        </button>
      </div>
    </header>
  );
};
