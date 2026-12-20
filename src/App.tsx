import React, { useCallback, useEffect, useMemo, useState } from 'react';
import type {
  LevelStage,
  PlayMode,
  SessionResult,
  TypingSettings,
} from './types/game';
import type {
  ExternalLinkConfig,
  ExternalProviderType,
  PlayerAccount,
} from './types/account';
import { LEVEL_STAGES } from './data/levels';
import { getCompanionById, type CompanionDef } from './data/adventure';
import { getWeaponById, type WeaponId } from './data/weapons';
import {
  applyIncomingExternalLink,
  createNewAccount,
  loadAppState,
  recordSessionToAccount,
  saveAppState,
  type BadgeDefinition,
  type PersistedAppState,
} from './services/storage';
import {
  EXTERNAL_PROVIDERS,
  markAccountPointsSynced,
  parseIncomingLinkFromSearch,
} from './services/accountBridge';
import { soundEngine } from './engine/sound';
import { HeaderBar, type HomeTab } from './components/HeaderBar';
import { HomeScreen } from './components/HomeScreen';
import { PlayScreen } from './components/PlayScreen';
import { ResultScreen } from './components/ResultScreen';
import { AccountModal } from './components/AccountModal';
import { SettingsModal } from './components/SettingsModal';

type ViewState =
  | { kind: 'home' }
  | { kind: 'play'; stageId: string; runKey: number }
  | {
      kind: 'result';
      stageId: string;
      result: SessionResult;
      newBadges: BadgeDefinition[];
      newCompanion: CompanionDef | null;
    };

export const App: React.FC = () => {
  const [appState, setAppState] = useState<PersistedAppState>(() => {
    const initial = loadAppState();
    const incoming = parseIncomingLinkFromSearch(window.location.search);
    if (incoming) {
      const linked = applyIncomingExternalLink(initial, incoming);
      saveAppState(linked.state);
      return linked.state;
    }
    return initial;
  });

  const [incomingToast, setIncomingToast] = useState<string | null>(() => {
    const incoming = parseIncomingLinkFromSearch(window.location.search);
    if (!incoming) return null;
    const prov = EXTERNAL_PROVIDERS[incoming.provider];
    return `${prov.emoji} ${prov.shortLabel}のアカウント（${incoming.name || incoming.externalUserId}）でログインしました！`;
  });

  const [playMode, setPlayMode] = useState<PlayMode>('practice');
  const [homeTab, setHomeTab] = useState<HomeTab>('adventure');
  const [view, setView] = useState<ViewState>(() => {
    const stageParam = new URLSearchParams(window.location.search).get('stage');
    if (stageParam && LEVEL_STAGES.some((s) => s.id === stageParam)) {
      return { kind: 'play', stageId: stageParam, runKey: Date.now() };
    }
    return { kind: 'home' };
  });
  const [showAccountModal, setShowAccountModal] = useState(false);
  const [settingsModalTab, setSettingsModalTab] = useState<'play' | 'link' | null>(
    null
  );

  const activeAccount: PlayerAccount = useMemo(() => {
    return (
      appState.accounts.find((a) => a.id === appState.activeAccountId) ??
      appState.accounts[0]
    );
  }, [appState]);

  // localStorage 永続化
  useEffect(() => {
    saveAppState(appState);
  }, [appState]);

  // 効果音設定・打鍵音タイプを反映
  useEffect(() => {
    soundEngine.setEnabled(activeAccount.settings.soundEnabled);
    soundEngine.setKeySoundType(activeAccount.settings.keySoundType);
  }, [activeAccount.settings.soundEnabled, activeAccount.settings.keySoundType]);

  // 外部引き継ぎトーストを数秒後に閉じる
  useEffect(() => {
    if (!incomingToast) return;
    const t = window.setTimeout(() => setIncomingToast(null), 4500);
    return () => window.clearTimeout(t);
  }, [incomingToast]);

  const updateActiveAccount = useCallback(
    (updater: (acc: PlayerAccount) => PlayerAccount) => {
      setAppState((prev) => ({
        ...prev,
        accounts: prev.accounts.map((acc) =>
          acc.id === prev.activeAccountId ? updater(acc) : acc
        ),
      }));
    },
    []
  );

  const handleUpdateSettings = useCallback(
    (patch: Partial<TypingSettings>) => {
      updateActiveAccount((acc) => ({
        ...acc,
        settings: { ...acc.settings, ...patch },
      }));
    },
    [updateActiveAccount]
  );

  const handleUpdateExternalLink = useCallback(
    (config: ExternalLinkConfig) => {
      updateActiveAccount((acc) => ({
        ...acc,
        externalLink: config,
      }));
    },
    [updateActiveAccount]
  );

  const handleMarkPointsSynced = useCallback(() => {
    updateActiveAccount((acc) => markAccountPointsSynced(acc));
  }, [updateActiveAccount]);

  const handleCreateAccount = useCallback(
    (params: {
      name: string;
      avatar: string;
      color: string;
      provider: ExternalProviderType;
      externalUserId: string;
    }) => {
      const created = createNewAccount({
        name: params.name,
        avatar: params.avatar,
        color: params.color,
        externalLink: {
          provider: params.provider,
          externalUserId: params.externalUserId,
        },
      });
      setAppState((prev) => ({
        ...prev,
        activeAccountId: created.id,
        accounts: [...prev.accounts, created],
      }));
      setShowAccountModal(false);
    },
    []
  );

  const handleDeleteAccount = useCallback((accountId: string) => {
    setAppState((prev) => {
      if (prev.accounts.length <= 1) return prev;
      const remaining = prev.accounts.filter((a) => a.id !== accountId);
      return {
        ...prev,
        activeAccountId:
          prev.activeAccountId === accountId
            ? remaining[0].id
            : prev.activeAccountId,
        accounts: remaining,
      };
    });
  }, []);

  const handleSelectStage = useCallback((stage: LevelStage) => {
    setView({ kind: 'play', stageId: stage.id, runKey: Date.now() });
  }, []);

  const handleSelectCompanion = useCallback(
    (companionId: string) => {
      updateActiveAccount((acc) => ({
        ...acc,
        selectedCompanionId: companionId,
      }));
    },
    [updateActiveAccount]
  );

  const handleSelectWeapon = useCallback(
    (weaponId: WeaponId) => {
      updateActiveAccount((acc) => ({
        ...acc,
        selectedWeaponId: weaponId,
      }));
    },
    [updateActiveAccount]
  );

  const handleCompleteStage = useCallback(
    (result: SessionResult) => {
      const {
        updatedAccount,
        newlyUnlockedBadges,
        newlyUnlockedCompanion,
      } = recordSessionToAccount(activeAccount, result);
      setAppState((prev) => ({
        ...prev,
        accounts: prev.accounts.map((acc) =>
          acc.id === updatedAccount.id ? updatedAccount : acc
        ),
      }));
      setView({
        kind: 'result',
        stageId: result.stageId,
        result,
        newBadges: newlyUnlockedBadges,
        newCompanion: newlyUnlockedCompanion,
      });
    },
    [activeAccount]
  );

  const currentStage = useMemo(() => {
    if (view.kind === 'home') return null;
    return LEVEL_STAGES.find((s) => s.id === view.stageId) ?? null;
  }, [view]);

  const nextStageAfterCurrent = useMemo(() => {
    if (!currentStage) return null;
    const idx = LEVEL_STAGES.findIndex((s) => s.id === currentStage.id);
    if (idx < 0 || idx + 1 >= LEVEL_STAGES.length) return null;
    return LEVEL_STAGES[idx + 1];
  }, [currentStage]);

  return (
    <div className={`app-shell ${view.kind === 'play' ? 'is-playing' : ''}`}>
      {view.kind !== 'play' && (
        <HeaderBar
          account={activeAccount}
          soundEnabled={activeAccount.settings.soundEnabled}
          homeTab={view.kind === 'home' ? homeTab : undefined}
          onChangeHomeTab={
            view.kind === 'home'
              ? (tab) => {
                  soundEngine.playTap();
                  setHomeTab(tab);
                }
              : undefined
          }
          onToggleSound={() =>
            handleUpdateSettings({
              soundEnabled: !activeAccount.settings.soundEnabled,
            })
          }
          onOpenAccountModal={() => {
            soundEngine.playTap();
            setShowAccountModal(true);
          }}
          onOpenSettingsModal={() => {
            soundEngine.playTap();
            setSettingsModalTab('play');
          }}
          onGoHome={() => setView({ kind: 'home' })}
          showHomeLogoClick={view.kind !== 'home'}
        />
      )}

      {incomingToast && (
        <div className="global-toast" role="status">
          {incomingToast}
        </div>
      )}

      {view.kind === 'home' && (
        <HomeScreen
          account={activeAccount}
          activeTab={homeTab}
          playMode={playMode}
          onChangePlayMode={setPlayMode}
          onSelectStage={handleSelectStage}
          onSelectCompanion={handleSelectCompanion}
          onSelectWeapon={handleSelectWeapon}
          onOpenSettingsLinkTab={() => setSettingsModalTab('link')}
        />
      )}

      {view.kind === 'play' && currentStage && (
        <PlayScreen
          key={`${currentStage.id}-${view.runKey}`}
          stage={currentStage}
          playMode={playMode}
          settings={activeAccount.settings}
          previousBestScore={
            activeAccount.stageRecords[currentStage.id]?.bestScore ?? 0
          }
          playerName={activeAccount.name}
          playerColor={activeAccount.color}
          companion={getCompanionById(activeAccount.selectedCompanionId)}
          weapon={getWeaponById(activeAccount.selectedWeaponId)}
          onChangeKeySoundType={(keySoundType) =>
            handleUpdateSettings({ keySoundType })
          }
          onComplete={handleCompleteStage}
          onExit={() => setView({ kind: 'home' })}
        />
      )}

      {view.kind === 'result' && currentStage && (
        <ResultScreen
          result={view.result}
          nextStage={nextStageAfterCurrent}
          newlyUnlockedBadges={view.newBadges}
          newlyUnlockedCompanion={view.newCompanion}
          onRetry={() =>
            setView({
              kind: 'play',
              stageId: currentStage.id,
              runKey: Date.now(),
            })
          }
          onPlayNext={() => {
            if (nextStageAfterCurrent) {
              setView({
                kind: 'play',
                stageId: nextStageAfterCurrent.id,
                runKey: Date.now(),
              });
            }
          }}
          onGoHome={() => setView({ kind: 'home' })}
        />
      )}

      {showAccountModal && (
        <AccountModal
          accounts={appState.accounts}
          activeAccountId={activeAccount.id}
          onSelectAccount={(id) =>
            setAppState((prev) => ({ ...prev, activeAccountId: id }))
          }
          onCreateAccount={handleCreateAccount}
          onDeleteAccount={handleDeleteAccount}
          onClose={() => setShowAccountModal(false)}
        />
      )}

      {settingsModalTab && (
        <SettingsModal
          account={activeAccount}
          initialTab={settingsModalTab}
          onUpdateSettings={handleUpdateSettings}
          onUpdateExternalLink={handleUpdateExternalLink}
          onMarkPointsSynced={handleMarkPointsSynced}
          onClose={() => setSettingsModalTab(null)}
        />
      )}
    </div>
  );
};

export default App;
