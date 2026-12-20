import React, { useState } from 'react';
import {
  Check,
  Copy,
  ExternalLink,
  Link2,
  Sliders,
  X,
} from 'lucide-react';
import type {
  ExternalLinkConfig,
  ExternalProviderType,
  PlayerAccount,
} from '../types/account';
import type {
  GuideMode,
  KeySoundType,
  RomajiStyle,
  TypingSettings,
} from '../types/game';
import {
  buildOutgoingPointsPayload,
  buildReturnUrlWithPoints,
  buildSampleLaunchUrl,
  EXTERNAL_PROVIDERS,
  notifyParentWindow,
} from '../services/accountBridge';
import { soundEngine } from '../engine/sound';

interface SettingsModalProps {
  account: PlayerAccount;
  initialTab?: 'play' | 'link';
  onUpdateSettings: (patch: Partial<TypingSettings>) => void;
  onUpdateExternalLink: (config: ExternalLinkConfig) => void;
  onMarkPointsSynced: () => void;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  account,
  initialTab = 'play',
  onUpdateSettings,
  onUpdateExternalLink,
  onMarkPointsSynced,
  onClose,
}) => {
  const [tab, setTab] = useState<'play' | 'link'>(initialTab);
  const [provider, setProvider] = useState<ExternalProviderType>(
    account.externalLink.provider
  );
  const [externalUserId, setExternalUserId] = useState(
    account.externalLink.externalUserId
  );
  const [endpointUrl, setEndpointUrl] = useState(
    account.externalLink.endpointUrl ?? ''
  );
  const [copiedNotice, setCopiedNotice] = useState<string | null>(null);

  const settings = account.settings;

  const showToast = (msg: string) => {
    setCopiedNotice(msg);
    window.setTimeout(() => setCopiedNotice(null), 2600);
  };

  const handleSaveLink = (e: React.FormEvent) => {
    e.preventDefault();
    soundEngine.playWordClear();
    onUpdateExternalLink({
      ...account.externalLink,
      provider,
      externalUserId: externalUserId.trim(),
      endpointUrl: endpointUrl.trim() || undefined,
    });
    showToast('れんけい せっていを ほぞんしました！');
  };

  const handleCopyPayload = async () => {
    const payload = buildOutgoingPointsPayload({
      ...account,
      externalLink: {
        ...account.externalLink,
        provider,
        externalUserId: externalUserId.trim(),
        endpointUrl: endpointUrl.trim() || undefined,
      },
    });
    try {
      await navigator.clipboard.writeText(JSON.stringify(payload, null, 2));
      showToast('れんけい用ポイントJSONを コピーしました！');
    } catch {
      showToast('コピーできませんでした');
    }
  };

  const handleCopyLaunchUrl = async () => {
    const baseUrl = `${window.location.origin}${window.location.pathname.replace(/\/$/, '')}`;
    const sampleUrl = buildSampleLaunchUrl(baseUrl, {
      ...account,
      externalLink: {
        ...account.externalLink,
        provider,
        externalUserId: externalUserId.trim(),
      },
    });
    try {
      await navigator.clipboard.writeText(sampleUrl);
      showToast('外部アプリからの起動テストURLを コピーしました！');
    } catch {
      showToast('コピーできませんでした');
    }
  };

  const handleSendPointsToExternal = () => {
    const draftAccount: PlayerAccount = {
      ...account,
      externalLink: {
        ...account.externalLink,
        provider,
        externalUserId: externalUserId.trim(),
        endpointUrl: endpointUrl.trim() || undefined,
      },
    };
    const payload = buildOutgoingPointsPayload(draftAccount);
    const sentToParent = notifyParentWindow(payload);
    const returnUrl = buildReturnUrlWithPoints(draftAccount);

    if (sentToParent) {
      onMarkPointsSynced();
      showToast('親アプリへ ポイントを おくりました！');
      return;
    }

    if (returnUrl) {
      onMarkPointsSynced();
      window.open(returnUrl, '_blank', 'noopener,noreferrer');
      showToast('れんけい先URLを ひらきました！');
      return;
    }

    showToast('れんけい先URLを いれると 送信できます（JSONコピーも使えます）');
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-sheet wide"
        role="dialog"
        aria-modal="true"
        aria-label="せってい・れんけい"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <h2>⚙️ おとなよう せってい・れんけい</h2>
          <button
            type="button"
            className="icon-circle-btn small"
            onClick={onClose}
            aria-label="とじる"
          >
            <X size={20} />
          </button>
        </div>

        <div className="modal-tabs">
          <button
            type="button"
            className={`tab-btn ${tab === 'play' ? 'is-active' : ''}`}
            onClick={() => setTab('play')}
          >
            <Sliders size={16} />
            <span>あそびかた せってい</span>
          </button>
          <button
            type="button"
            className={`tab-btn ${tab === 'link' ? 'is-active' : ''}`}
            onClick={() => setTab('link')}
          >
            <Link2 size={16} />
            <span>アカウント・ポイントれんけい</span>
          </button>
        </div>

        <div className="modal-body">
          {copiedNotice && (
            <div className="toast-inline">
              <Check size={16} />
              <span>{copiedNotice}</span>
            </div>
          )}

          {tab === 'play' ? (
            <div className="settings-list">
              {/* ローマ字方式 */}
              <div className="setting-group">
                <div className="setting-label">
                  <strong>ローマ字の ガイドひょうじ</strong>
                  <span>
                    ※どちらを えらんでも、くんれいしき・ヘボンしきの 両方で 入力できます！
                  </span>
                </div>
                <div className="segmented-control">
                  {(
                    [
                      { id: 'kunrei', label: 'くんれいしき (si / ti / tu)' },
                      { id: 'hepburn', label: 'ヘボンしき (shi / chi / tsu)' },
                    ] as Array<{ id: RomajiStyle; label: string }>
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      className={`seg-btn ${settings.romajiStyle === opt.id ? 'is-selected' : ''}`}
                      onClick={() => onUpdateSettings({ romajiStyle: opt.id })}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* せいかい音のタイプ */}
              <div className="setting-group">
                <div className="setting-label">
                  <strong>せいかいキーの おと</strong>
                  <span>いつも同じリズムで うちやすい音を選べます</span>
                </div>
                <div className="segmented-control">
                  {(
                    [
                      { id: 'typing', label: 'タイピング音（カチッ）' },
                      { id: 'laser', label: '射撃音（ピシュッ！）' },
                    ] as Array<{ id: KeySoundType; label: string }>
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      className={`seg-btn ${settings.keySoundType === opt.id ? 'is-selected' : ''}`}
                      onClick={() => {
                        soundEngine.unlock();
                        soundEngine.setKeySoundType(opt.id);
                        soundEngine.playKeyHit();
                        onUpdateSettings({ keySoundType: opt.id });
                      }}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* ガイド表示レベル */}
              <div className="setting-group">
                <div className="setting-label">
                  <strong>ガイドの ひょうじ</strong>
                  <span>なれてきたら ガイドを へらして ステップアップ！</span>
                </div>
                <div className="segmented-control three">
                  {(
                    [
                      { id: 'full', label: 'ぜんぶ (しょしんしゃ)' },
                      { id: 'hint', label: 'つぎの1もじだけ' },
                      { id: 'off', label: 'なし (じつりょく)' },
                    ] as Array<{ id: GuideMode; label: string }>
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      className={`seg-btn ${settings.guideMode === opt.id ? 'is-selected' : ''}`}
                      onClick={() => onUpdateSettings({ guideMode: opt.id })}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* トグル項目群 */}
              <label className="toggle-row">
                <div>
                  <strong>画面のキーボードを ひょうじする</strong>
                  <span>iPadタッチ入力・つぎのキー発光ガイドに つかいます</span>
                </div>
                <input
                  type="checkbox"
                  checked={settings.showKeyboard}
                  onChange={(e) =>
                    onUpdateSettings({ showKeyboard: e.target.checked })
                  }
                />
              </label>

              <label className="toggle-row">
                <div>
                  <strong>ゆびの色分けガイド</strong>
                  <span>どの指で おすか キーボードを 色分けします</span>
                </div>
                <input
                  type="checkbox"
                  checked={settings.showFingerColors}
                  onChange={(e) =>
                    onUpdateSettings({ showFingerColors: e.target.checked })
                  }
                />
              </label>

              <label className="toggle-row">
                <div>
                  <strong>てのゆび ガイドバー</strong>
                  <span>「ひだり ひとさしゆび で F」のように 表示します</span>
                </div>
                <input
                  type="checkbox"
                  checked={settings.showHandGuide}
                  onChange={(e) =>
                    onUpdateSettings({ showHandGuide: e.target.checked })
                  }
                />
              </label>

              <label className="toggle-row">
                <div>
                  <strong>ことばの よみあげ（音声）</strong>
                  <span>もんだいの ことばを 日本語で よみあげます</span>
                </div>
                <input
                  type="checkbox"
                  checked={settings.speechEnabled}
                  onChange={(e) =>
                    onUpdateSettings({ speechEnabled: e.target.checked })
                  }
                />
              </label>

              <label className="toggle-row">
                <div>
                  <strong>すべてのレベルを ひらく</strong>
                  <span>クリア前でも Lv.1〜Lv.7 の好きなステージを 遊べます</span>
                </div>
                <input
                  type="checkbox"
                  checked={settings.unlockAllLevels}
                  onChange={(e) =>
                    onUpdateSettings({ unlockAllLevels: e.target.checked })
                  }
                />
              </label>
            </div>
          ) : (
            <div className="link-settings-panel">
              <p className="link-intro">
                将来の「おてつだいポイント」や「つりすごろく」とアカウント・ポイントを繋ぐための設定です。今は設定しなくてもそのまま遊べます。
              </p>

              <form onSubmit={handleSaveLink} className="link-form">
                <div className="provider-cards">
                  {(
                    Object.keys(EXTERNAL_PROVIDERS) as ExternalProviderType[]
                  ).map((key) => {
                    const meta = EXTERNAL_PROVIDERS[key];
                    return (
                      <button
                        key={key}
                        type="button"
                        className={`provider-card ${provider === key ? 'is-selected' : ''}`}
                        onClick={() => setProvider(key)}
                      >
                        <span className="provider-card-emoji">{meta.emoji}</span>
                        <div className="provider-card-text">
                          <strong>{meta.label}</strong>
                          <span>{meta.description}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {provider !== 'local' && (
                  <div className="link-fields-grid">
                    <div className="form-field">
                      <label htmlFor="ext-user-id">
                        れんけい先アカウントID（ユーザーID）
                      </label>
                      <input
                        id="ext-user-id"
                        type="text"
                        className="text-input"
                        placeholder="れい：taro-01 / user_123"
                        value={externalUserId}
                        onChange={(e) => setExternalUserId(e.target.value)}
                      />
                    </div>

                    <div className="form-field">
                      <label htmlFor="ext-endpoint">
                        戻り先URL / APIエンドポイント（あとで設定OK）
                      </label>
                      <input
                        id="ext-endpoint"
                        type="url"
                        className="text-input"
                        placeholder="https://..."
                        value={endpointUrl}
                        onChange={(e) => setEndpointUrl(e.target.value)}
                      />
                    </div>
                  </div>
                )}

                <div className="link-actions-row">
                  <button type="submit" className="big-btn primary">
                    せっていを ほぞん
                  </button>
                  <button
                    type="button"
                    className="secondary-btn"
                    onClick={handleCopyPayload}
                  >
                    <Copy size={16} />
                    <span>ポイントJSONをコピー</span>
                  </button>
                  <button
                    type="button"
                    className="secondary-btn"
                    onClick={handleCopyLaunchUrl}
                  >
                    <Copy size={16} />
                    <span>起動URL例をコピー</span>
                  </button>
                </div>
              </form>

              {/* ポイント台帳サマリー */}
              <div className="ledger-card">
                <div className="ledger-header">
                  <div>
                    <strong>未同期のおてつだいポイント：{account.pendingSyncPoints} pt</strong>
                    <div className="ledger-sub">
                      累計：{account.totalPoints} pt
                      {account.externalLink.lastSyncedAt &&
                        ` ・ 最終同期: ${new Date(account.externalLink.lastSyncedAt).toLocaleString('ja-JP')}`}
                    </div>
                  </div>
                  {provider !== 'local' && account.pendingSyncPoints > 0 && (
                    <button
                      type="button"
                      className="secondary-btn"
                      onClick={handleSendPointsToExternal}
                    >
                      <ExternalLink size={16} />
                      <span>ポイントをわたす</span>
                    </button>
                  )}
                </div>

                {account.pointHistory.length > 0 ? (
                  <ul className="ledger-list">
                    {account.pointHistory.slice(0, 8).map((entry) => (
                      <li key={entry.id} className="ledger-item">
                        <span className="ledger-reason">{entry.reason}</span>
                        <span className="ledger-right">
                          <strong>+{entry.points}pt</strong>
                          <span
                            className={`sync-chip ${entry.synced ? 'is-synced' : ''}`}
                          >
                            {entry.synced ? '同期済' : '未同期'}
                          </span>
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="ledger-empty">
                    まだ ポイントりれきが ありません。ステージを クリアすると ここに たまるよ！
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
