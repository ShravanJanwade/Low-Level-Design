import { useEffect, useState } from 'react';

type Persisted = { persist: { hasHydrated: () => boolean; onFinishHydration: (fn: () => void) => () => void } };

/** True once a persisted store has loaded what IndexedDB holds. */
export function useHydrated(store: Persisted): boolean {
  const [hydrated, setHydrated] = useState(() => store.persist.hasHydrated());
  useEffect(() => {
    if (store.persist.hasHydrated()) {
      setHydrated(true);
      return undefined;
    }
    return store.persist.onFinishHydration(() => setHydrated(true));
  }, [store]);
  return hydrated;
}

type PersistApi<State> = { persist: { hasHydrated: () => boolean; onFinishHydration: (fn: (state: State) => void) => () => void } };

/**
 * Wraps a persisted store's setState so nothing is written before the saved state has loaded from
 * IndexedDB. Without this, an action that runs on page load (such as recording a lesson visit)
 * saves the still-empty state over everything stored, and the next reload loses it.
 */
export function hydratedSet<State, Set extends (...args: never[]) => void>(api: PersistApi<State>, set: Set): Set {
  return ((...args: Parameters<Set>) => {
    if (api.persist.hasHydrated()) {
      set(...args);
      return;
    }
    const unsubscribe = api.persist.onFinishHydration(() => {
      unsubscribe();
      set(...args);
    });
  }) as Set;
}
