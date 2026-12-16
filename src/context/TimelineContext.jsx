/**
 * TimelineContext: the app's data (project, connectors, metrics, activity) and the demo
 * timeline it was seeded from.
 *
 * - `state` is read synchronously from storage on first render, so the first paint can
 *   already show skeletons in the right layout. `loading` is true while the first
 *   (fake-delayed) load runs.
 * - `switchTimeline(id)` reloads the matching seed. While it runs, `switching` is true and
 *   screens show skeletons. The current route is kept; the demo panel decides whether that
 *   route exists in the new state.
 * - `act(fn)` wraps any storage mutation so screens get the new state back.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import * as storage from '../utils/storage';
import { useAuth } from './AuthContext';

const TimelineContext = createContext(null);

export function TimelineProvider({ children }) {
  const { user, setUser } = useAuth();
  const [state, setState] = useState(() => storage.getStateSync());
  const [switching, setSwitching] = useState(false);
  // Which user's data has finished loading. "loading" is derived from it, so a new
  // sign-in (different user id) automatically counts as loading again.
  const [loadedFor, setLoadedFor] = useState(null);
  const loading = Boolean(user) && loadedFor !== user.id;

  // Load (or create) the state once a user is signed in.
  useEffect(() => {
    if (!user) return undefined;
    let cancelled = false;
    storage.loadState().then((s) => {
      if (!cancelled) {
        setState(s);
        setLoadedFor(user.id);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [user]);

  const switchTimeline = useCallback(
    async (id) => {
      setSwitching(true);
      try {
        const { state: next, user: u } = await storage.setTimeline(id);
        setState(next);
        if (!user) setUser(u);
        return next;
      } finally {
        setSwitching(false);
      }
    },
    [user, setUser],
  );

  const act = useCallback(async (fn, ...args) => {
    const next = await fn(...args);
    setState(next);
    return next;
  }, []);

  const value = useMemo(
    () => ({
      state,
      timeline: state?.timeline ?? null,
      loading: loading || !state,
      switching,
      switchTimeline,
      act,
      setState,
    }),
    [state, loading, switching, switchTimeline, act],
  );
  return <TimelineContext.Provider value={value}>{children}</TimelineContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useTimeline() {
  const ctx = useContext(TimelineContext);
  if (!ctx) throw new Error('useTimeline must be used inside <TimelineProvider>');
  return ctx;
}
