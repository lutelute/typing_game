import React, { useState } from 'react';
import { Check, Plus, Trash2, X } from 'lucide-react';
import type { ExternalProviderType, PlayerAccount } from '../types/account';
import { ACCOUNT_COLORS, AVATAR_OPTIONS } from '../services/storage';
import { EXTERNAL_PROVIDERS } from '../services/accountBridge';
import { soundEngine } from '../engine/sound';

interface AccountModalProps {
  accounts: PlayerAccount[];
  activeAccountId: string;
  onSelectAccount: (accountId: string) => void;
  onCreateAccount: (params: {
    name: string;
    avatar: string;
    color: string;
    provider: ExternalProviderType;
    externalUserId: string;
  }) => void;
  onDeleteAccount: (accountId: string) => void;
  onClose: () => void;
}

export const AccountModal: React.FC<AccountModalProps> = ({
  accounts,
  activeAccountId,
  onSelectAccount,
  onCreateAccount,
  onDeleteAccount,
  onClose,
}) => {
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState('');
  const [avatar, setAvatar] = useState(AVATAR_OPTIONS[1]);
  const [color, setColor] = useState(ACCOUNT_COLORS[1]);
  const [provider, setProvider] = useState<ExternalProviderType>('local');
  const [externalUserId, setExternalUserId] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    soundEngine.playWordClear();
    onCreateAccount({
      name: name.trim(),
      avatar,
      color,
      provider,
      externalUserId: externalUserId.trim(),
    });
    setName('');
    setExternalUserId('');
    setCreating(false);
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-sheet"
        role="dialog"
        aria-modal="true"
        aria-label="プレイヤーを えらぶ"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <h2>👤 プレイヤーを えらぶ</h2>
          <button
            type="button"
            className="icon-circle-btn small"
            onClick={onClose}
            aria-label="とじる"
          >
            <X size={20} />
          </button>
        </div>

        <div className="modal-body">
          {!creating ? (
            <>
              <div className="account-list">
                {accounts.map((acc) => {
                  const isActive = acc.id === activeAccountId;
                  const prov = EXTERNAL_PROVIDERS[acc.externalLink.provider];
                  return (
                    <div
                      key={acc.id}
                      className={`account-row ${isActive ? 'is-active' : ''}`}
                    >
                      <button
                        type="button"
                        className="account-row-main"
                        onClick={() => {
                          soundEngine.playTap();
                          onSelectAccount(acc.id);
                          onClose();
                        }}
                      >
                        <span
                          className="account-row-avatar"
                          style={{ backgroundColor: acc.color }}
                        >
                          {acc.avatar}
                        </span>
                        <div className="account-row-meta">
                          <div className="account-row-name">
                            {acc.name}
                            {isActive && (
                              <span className="active-tag">
                                <Check size={12} /> プレイちゅう
                              </span>
                            )}
                          </div>
                          <div className="account-row-sub">
                            🪙 {acc.totalPoints}pt ・ {prov.emoji} {prov.shortLabel}
                            {acc.externalLink.externalUserId
                              ? ` (${acc.externalLink.externalUserId})`
                              : ''}
                          </div>
                        </div>
                      </button>

                      {accounts.length > 1 && (
                        <div className="account-row-delete">
                          {confirmDeleteId === acc.id ? (
                            <button
                              type="button"
                              className="danger-mini-btn"
                              onClick={() => {
                                onDeleteAccount(acc.id);
                                setConfirmDeleteId(null);
                              }}
                            >
                              ほんとにけす
                            </button>
                          ) : (
                            <button
                              type="button"
                              className="icon-ghost-btn"
                              onClick={() => setConfirmDeleteId(acc.id)}
                              aria-label={`${acc.name}を けす`}
                            >
                              <Trash2 size={16} />
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <button
                type="button"
                className="big-btn primary full-width"
                onClick={() => {
                  soundEngine.playTap();
                  setCreating(true);
                }}
              >
                <Plus size={20} />
                <span>あたらしい プレイヤーを つくる</span>
              </button>
            </>
          ) : (
            <form className="account-form" onSubmit={handleSubmit}>
              <div className="form-field">
                <label htmlFor="player-name-input">なまえ</label>
                <input
                  id="player-name-input"
                  type="text"
                  className="text-input"
                  placeholder="れい：たろう、はな"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  maxLength={14}
                  autoFocus
                  required
                />
              </div>

              <div className="form-field">
                <label>アイコンを えらぼう</label>
                <div className="avatar-picker">
                  {AVATAR_OPTIONS.map((a) => (
                    <button
                      key={a}
                      type="button"
                      className={`avatar-opt ${avatar === a ? 'is-selected' : ''}`}
                      onClick={() => setAvatar(a)}
                    >
                      {a}
                    </button>
                  ))}
                </div>
              </div>

              <div className="form-field">
                <label>テーマカラー</label>
                <div className="color-picker">
                  {ACCOUNT_COLORS.map((c) => (
                    <button
                      key={c}
                      type="button"
                      className={`color-opt ${color === c ? 'is-selected' : ''}`}
                      style={{ backgroundColor: c }}
                      onClick={() => setColor(c)}
                      aria-label={c}
                    />
                  ))}
                </div>
              </div>

              <div className="form-field">
                <label>れんけいさき（あとから でも かえられます）</label>
                <div className="provider-mini-grid">
                  {(['local', 'otetsudai', 'tsuri-sugoroku'] as ExternalProviderType[]).map(
                    (p) => {
                      const meta = EXTERNAL_PROVIDERS[p];
                      return (
                        <button
                          key={p}
                          type="button"
                          className={`provider-mini-btn ${provider === p ? 'is-selected' : ''}`}
                          onClick={() => setProvider(p)}
                        >
                          <span>{meta.emoji}</span>
                          <span>{meta.shortLabel}</span>
                        </button>
                      );
                    }
                  )}
                </div>
              </div>

              {provider !== 'local' && (
                <div className="form-field">
                  <label htmlFor="new-ext-id">
                    れんけいさき アカウントID（任意）
                  </label>
                  <input
                    id="new-ext-id"
                    type="text"
                    className="text-input"
                    placeholder="れい：taro-01"
                    value={externalUserId}
                    onChange={(e) => setExternalUserId(e.target.value)}
                  />
                </div>
              )}

              <div className="form-actions">
                <button
                  type="button"
                  className="big-btn ghost"
                  onClick={() => setCreating(false)}
                >
                  もどる
                </button>
                <button type="submit" className="big-btn primary">
                  つくる！
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
