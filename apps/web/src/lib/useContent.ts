import { useEffect, useState } from 'react';
import { loadExercise, loadLesson, loadPattern, loadPatterns, loadProblem } from '@content/index';
import type { Exercise, Lesson, PatternEntry, Problem } from '@content/types';

export type Loaded<T> = { status: 'loading' } | { status: 'ready'; value: T } | { status: 'missing' };

/**
 * Runs `load` whenever `key` changes and returns its result. A result that arrives after the key has
 * moved on (the learner already opened another lesson) is dropped. A null key means "nothing to load".
 */
export function useLoaded<T>(key: string | null, load: () => Promise<T | undefined>): Loaded<T> {
  const [state, setState] = useState<{ key: string | null; result: Loaded<T> }>({ key, result: { status: 'loading' } });
  useEffect(() => {
    if (key === null) {
      setState({ key, result: { status: 'missing' } });
      return undefined;
    }
    let current = true;
    setState({ key, result: { status: 'loading' } });
    load().then(
      (value) => current && setState({ key, result: value === undefined ? { status: 'missing' } : { status: 'ready', value } }),
      () => current && setState({ key, result: { status: 'missing' } }),
    );
    return () => {
      current = false;
    };
    // `load` is recreated on every render; the key alone decides when to load again.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return state.key === key ? state.result : { status: 'loading' };
}

export function useLesson(id: string | null): Loaded<Lesson> {
  return useLoaded(id, () => loadLesson(id ?? ''));
}

export function useExercise(id: string | null): Loaded<Exercise> {
  return useLoaded(id, () => loadExercise(id ?? ''));
}

export function usePattern(id: string | null): Loaded<PatternEntry> {
  return useLoaded(id, () => loadPattern(id ?? ''));
}

export function useProblem(id: string | null): Loaded<Problem> {
  return useLoaded(id, () => loadProblem(id ?? ''));
}

export function usePatterns(): Loaded<PatternEntry[]> {
  return useLoaded('all', loadPatterns);
}
