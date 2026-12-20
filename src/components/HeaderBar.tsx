import React from 'react';
import { Settings, Volume2, VolumeX, Coins, Users } from 'lucide-react';
import type { PlayerAccount } from '../types/account';
import { EXTERNAL_PROVIDERS } from '../services/accountBridge';

interface HeaderBarProps {
  account: PlayerAccount;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onOpenAccountModal: () => void;
  onOpenSettingsModal: () => void;
  onGoHome?: () => void;
  showHomeLogoClick?: boolean;
}

export const HeaderBar: React.FC<HeaderBarProps> = ({
  account,
  soundEnabled,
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
          <span className="brand-icon" aria-hidden="true">⌨️</span>
          <span className="brand-title">わくわくタイピング</span>
        </button>
      </div>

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
                style={{ backgroundColor: `${providerMeta.accentColor}22`, color: providerMeta.accentColor }}
              >
                {providerMeta.emoji} {providerMeta.shortLabel}
              </span>
            )}
          </span>
          <Users size={16} className="chip-chevron" />
        </button>

        <div className="points-pill" title="タイピングでためたポイント">
          <Coins size={18} className="points-icon" />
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
          {soundEnabled ? <Volume2 size={20} /> : <VolumeX size={20} />}
        </button>

        <button
          type="button"
          className="icon-circle-btn"
          onClick={onOpenSettingsModal}
          aria-label="せってい・れんけい"
          title="おとなよう せってい・れんけい"
        >
          <Settings size={20} />
        </button>
      </div>
    </header>
  );
};
