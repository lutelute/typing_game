import React, { useEffect, useMemo, useState } from 'react';
import { ChartColumn, Check, Droplets, Flower2, Map as MapIcon, PawPrint, Settings, Sparkles } from 'lucide-react';
import type { DailyTaskId } from './types/account';
import type { PlayMode, SessionResult, TrainingResult } from './types/game';
import { BattleScreen } from './components/BattleScreen';
import { DrillScreen, type DrillSpec } from './components/DrillScreen';
import { FriendsScreen } from './components/FriendsScreen';
import { MapScreen } from './components/MapScreen';
import { PlayersModal } from './components/PlayersModal';
import { RecordScreen } from './components/RecordScreen';
import { StageResult, TrainingResultView } from './components/ResultScreen';
import { SettingsModal } from './components/SettingsModal';
import { StarfallScreen } from './components/StarfallScreen';
import { makeDrill, TrainingScreen } from './components/TrainingScreen';
import { Coin } from './components/ui';
import { getNextStage, getStageById, LEVEL_STAGES } from './data/levels';
import { getPlayerRank, isStageUnlocked } from './engine/scoring';
import { soundEngine } from './engine/sound';
import { useGame } from './hooks/useGame';
import { getTodayKey } from './services/dates';
import { shuffle } from './engine/random';
import { DAILY_TASKS, recordStage, recordTraining, type ProgressOutcome } from './services/progress';
import { createNewAccount, earnedCoins, stageFromSearch } from './services/storage';

type Tab = 'map' | 'training' | 'friends' | 'record';

type View =
  | { kind: 'home' }
  | { kind: 'battle'; run: number }
  | { kind: 'battle-result'; result: SessionResult; outcome: ProgressOutcome }
  | { kind: 'drill'; spec: DrillSpec; run: number }
  | { kind: 'starfall'; keys: string[]; run: number }
  | { kind: 'training-result'; title: string; result: TrainingResult; outcome: ProgressOutcome; again: () => void };

const TABS: Array<{ id: Tab; label: string; icon: React.ReactNode }> = [
  { id: 'map', label: 'ぼうけん', icon: <MapIcon size={28} strokeWidth={2.6} /> },
  { id: 'training', label: 'とっくん', icon: <Flower2 size={28} strokeWidth={2.6} /> },
  { id: 'friends', label: 'なかま', icon: <PawPrint size={28} strokeWidth={2.6} /> },
  { id: 'record', label: 'きろく', icon: <ChartColumn size={28} strokeWidth={2.6} /> },
];

const DAILY_INFO: Record<DailyTaskId, { label: string; icon: React.ReactNode }> = {
  water: { label: 'みずやり', icon: <Droplets size={20} strokeWidth={2.6} /> },
  weak: { label: 'にがて', icon: <Sparkles size={20} strokeWidth={2.6} /> },
  stage: { label: 'ぼうけん', icon: <MapIcon size={20} strokeWidth={2.6} /> },
};

let runCount = 0;

const App: React.FC = () => {
  const game = useGame();
  const { account } = game;
  const { settings, stageRecords } = account;
  const [tab, setTab] = useState<Tab>('map');
  const [view, setView] = useState<View>({ kind: 'home' });
  const [modal, setModal] = useState<'settings' | 'players' | null>(null);
  const [mode, setMode] = useState<PlayMode>('practice');
  const [picked, setPicked] = useState<string | null>(() => stageFromSearch(window.location.search));

  /** まだ選んでいなければ、いちばん先の 遊べるステージ */
  const frontier = useMemo(() => {
    let last = LEVEL_STAGES[0].id;
    LEVEL_STAGES.forEach((s, i) => {
      if (isStageUnlocked(i, LEVEL_STAGES, stageRecords, false)) last = s.id;
    });
    return last;
  }, [stageRecords]);
  const pickedIndex = LEVEL_STAGES.findIndex((s) => s.id === picked);
  const stageId =
    picked && isStageUnlocked(pickedIndex, LEVEL_STAGES, stageRecords, settings.unlockAllLevels) ? picked : frontier;
  const stage = getStageById(stageId)!;
  const today = getTodayKey();

  useEffect(() => {
    // 起動リンクの ?userId= などは 読み終えたら 消す（読みなおしで 二度はたらかないように）
    if (window.location.search) window.history.replaceState(null, '', window.location.pathname);
  }, []);
  useEffect(() => {
    soundEngine.setEnabled(settings.soundEnabled);
    soundEngine.setKeySoundType(settings.keySoundType);
  }, [settings.soundEnabled, settings.keySoundType]);

  const save = (outcome: ProgressOutcome) => {
    game.updateAccount(account.id, () => outcome.account);
  };
  const startBattle = (id = stageId) => {
    soundEngine.unlock();
    setPicked(id);
    setView({ kind: 'battle', run: ++runCount });
  };
  const startDrill = (spec: DrillSpec) => {
    if (spec.prompts.length > 0) setView({ kind: 'drill', spec, run: ++runCount });
  };
  const trainKeys = (keys: string[]) => startDrill(makeDrill('weak', account, today, { keys }));
  const home = (to: Tab = tab) => {
    setTab(to);
    setView({ kind: 'home' });
  };

  switch (view.kind) {
    case 'battle':
      return (
        <BattleScreen
          key={view.run}
          stage={stage}
          playMode={mode}
          account={account}
          onExit={() => home('map')}
          onFinish={(result) => {
            const outcome = recordStage({ account, today, result });
            save(outcome);
            setView({ kind: 'battle-result', result, outcome });
          }}
        />
      );
    case 'battle-result': {
      const after = getNextStage(view.result.stageId);
      const open = LEVEL_STAGES.findIndex((s) => s.id === after?.id);
      const next = after && isStageUnlocked(open, LEVEL_STAGES, stageRecords, settings.unlockAllLevels) ? after : null;
      return (
        <StageResult
          stage={getStageById(view.result.stageId)!}
          result={view.result}
          outcome={view.outcome}
          partnerId={account.selectedCompanionId}
          nextStage={next}
          onNext={() => startBattle(next!.id)}
          onRetry={() => startBattle(view.result.stageId)}
          onMap={() => {
            if (next) setPicked(next.id);
            home('map');
          }}
          onTrain={trainKeys}
        />
      );
    }
    case 'drill':
      return (
        <DrillScreen
          key={view.run}
          spec={view.spec}
          account={account}
          today={today}
          onExit={() => home('training')}
          onFinish={(result) => {
            const outcome = recordTraining({ account, today, result, ref: view.spec.title });
            save(outcome);
            const { spec } = view;
            setView({ kind: 'training-result', title: spec.title, result, outcome, again: () => startDrill({ ...spec, prompts: shuffle(spec.prompts, Math.random) }) });
          }}
        />
      );
    case 'starfall':
      return (
        <StarfallScreen
          key={view.run}
          account={account}
          keys={view.keys}
          today={today}
          onExit={() => home('training')}
          onFinish={(result) => {
            const outcome = recordTraining({ account, today, result, ref: 'starfall' });
            save(outcome);
            const { keys } = view;
            setView({
              kind: 'training-result', title: 'ながれぼし', result, outcome,
              again: () => setView({ kind: 'starfall', keys, run: ++runCount }),
            });
          }}
        />
      );
    case 'training-result':
      return (
        <TrainingResultView
          title={view.title}
          result={view.result}
          outcome={view.outcome}
          onRetry={view.again}
          onBack={() => home('training')}
          onTrain={trainKeys}
        />
      );
    case 'home':
      break;
  }

  const done = account.daily[today]?.done ?? [];
  // 上の「きょうの 3つ」は、おしたら すぐ れんしゅうが はじまる
  const startDaily = (t: DailyTaskId) => {
    soundEngine.unlock();
    soundEngine.playTap();
    if (t === 'stage') setTab('map');
    else startDrill(makeDrill(t, account, today));
  };
  const goTab = (t: Tab) => {
    soundEngine.unlock();
    soundEngine.playTap();
    setTab(t);
  };

  return (
    <div className="shell">
      <nav className="nav" aria-label="メニュー">
        {TABS.map((t) => (
          <button key={t.id} type="button" className={t.id === tab ? 'is-on' : ''} aria-current={t.id === tab ? 'page' : undefined} onClick={() => goTab(t.id)}>
            {t.icon}
            <span>{t.label}</span>
          </button>
        ))}
      </nav>

      <header className="topbar">
        <button type="button" className="me" onClick={() => setModal('players')} aria-label={`${account.name}。プレイヤーを かえる`}>
          <span className="avatar" style={{ background: account.color }}>{account.avatar}</span>
          <span><b>{account.name}</b><small>{getPlayerRank(earnedCoins(account)).title}</small></span>
        </button>
        <ul className="daily" aria-label="きょうの 3つ">
          {DAILY_TASKS.map((t) => (
            <li key={t}>
              <button type="button" className={done.includes(t) ? 'is-on' : ''} onClick={() => startDaily(t)}>
                {done.includes(t) ? <Check size={20} strokeWidth={4} /> : DAILY_INFO[t].icon}
                <span>{DAILY_INFO[t].label}</span>
              </button>
            </li>
          ))}
        </ul>
        <p className="purse" aria-label={`コイン ${earnedCoins(account)}まい`}>
          <Coin size={28} /> <b>{earnedCoins(account)}</b>
        </p>
        <button type="button" className="icon-btn" aria-label="せってい" onClick={() => setModal('settings')}><Settings size={24} strokeWidth={2.6} /></button>
      </header>

      <main className="main">
        {game.saveFailed && <p className="save-failed" role="alert">この端末に きろくを ほぞんできません。ブラウザの プライベートモードを やめてみてね。</p>}
        {tab === 'map' && (
          <MapScreen account={account} stageId={stageId} mode={mode} onSelect={setPicked} onMode={setMode} onStart={() => startBattle()} />
        )}
        {tab === 'training' && (
          <TrainingScreen account={account} today={today} onDrill={startDrill} onStarfall={(keys) => setView({ kind: 'starfall', keys, run: ++runCount })} />
        )}
        {tab === 'friends' && (
          <FriendsScreen
            account={account}
            onCompanion={(id) => game.updateAccount(account.id, (a) => ({ ...a, selectedCompanionId: id }))}
            onWeapon={(id) => game.updateAccount(account.id, (a) => ({ ...a, selectedWeaponId: id }))}
          />
        )}
        {tab === 'record' && <RecordScreen account={account} today={today} />}
      </main>

      {modal === 'settings' && (
        <SettingsModal
          settings={settings}
          onChange={(next) => game.updateAccount(account.id, (a) => ({ ...a, settings: { ...a.settings, ...next } }))}
          onClose={() => setModal(null)}
        />
      )}
      {modal === 'players' && (
        <PlayersModal
          accounts={game.state.accounts}
          activeId={account.id}
          onSelect={(id) => {
            game.commit((s) => ({ ...s, activeAccountId: id }));
            setPicked(null);
            setModal(null);
          }}
          onAdd={(profile) => {
            const created = createNewAccount(profile);
            game.commit((s) => ({ ...s, activeAccountId: created.id, accounts: [...s.accounts, created] }));
            setPicked(null);
          }}
          onEdit={(id, profile) => {
            game.updateAccount(id, (a) => ({ ...a, ...profile }));
          }}
          onDelete={(id) =>
            game.commit((s) => {
              const accounts = s.accounts.filter((a) => a.id !== id);
              return { ...s, accounts, activeAccountId: s.activeAccountId === id ? accounts[0].id : s.activeAccountId };
            })
          }
          onClose={() => setModal(null)}
        />
      )}
    </div>
  );
};

export default App;
