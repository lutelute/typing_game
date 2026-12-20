import { useCallback, useEffect, useRef, useState } from 'react';
import type { PlayerAccount } from '../types/account';
import { loadAppState, saveAppState, type AppState } from '../services/storage';

/** きろくは この端末のブラウザに だけ ほぞんする。外へは 何も送らない */
export function useGame() {
  const [state, setState] = useState(loadAppState);
  const [saveFailed, setSaveFailed] = useState(false);
  const live = useRef(state);

  /** 先に ほぞんしてから 画面を変える */
  const commit = useCallback((change: (s: AppState) => AppState) => {
    live.current = change(live.current);
    setSaveFailed(!saveAppState(live.current));
    setState(live.current);
  }, []);

  useEffect(() => {
    commit((s) => s);
  }, [commit]);

  const updateAccount = useCallback(
    (id: string, change: (a: PlayerAccount) => PlayerAccount) =>
      commit((s) => ({ ...s, accounts: s.accounts.map((a) => (a.id === id ? change(a) : a)) })),
    [commit]
  );

  return {
    state,
    account: state.accounts.find((a) => a.id === state.activeAccountId) ?? state.accounts[0],
    saveFailed,
    commit,
    updateAccount,
  };
}
