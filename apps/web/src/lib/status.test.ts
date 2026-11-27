import { describe, expect, it, vi } from 'vitest';
import type { ExerciseProgress, LessonProgress } from '@/store/progress';
import { lessonStatus, problemPartsPassed } from './status';

// The stores persist to IndexedDB, which jsdom lacks; an in-memory stand-in is enough here.
vi.mock('@/store/idbStorage', () => {
  const memory = new Map<string, unknown>();
  return {
    db: null,
    idbStorage: {
      getItem: async (key: string) => (memory.get(key) as string | undefined) ?? null,
      setItem: async (key: string, value: string) => void memory.set(key, value),
      removeItem: async (key: string) => void memory.delete(key),
    },
    readKey: async (key: string) => memory.get(key),
    writeKey: async (key: string, value: unknown) => void memory.set(key, value),
    deleteKey: async (key: string) => void memory.delete(key),
    allEntries: async () => [...memory.entries()],
  };
});

const lessonProgress = (patch: Partial<LessonProgress>): Record<string, LessonProgress> => ({
  'what-is-lld': { visitedAt: null, read: false, readAt: null, known: false, quizBest: null, quizLast: null, ...patch },
});

const ran = (visiblePassed: boolean): ExerciseProgress => ({ attempts: 1, lastRunAt: 1, visiblePassed, submitted: false, hiddenPassed: false, viewedSolution: false });

describe('lesson status', () => {
  const noExercise = { id: 'what-is-lld', flashcardCount: 5, exerciseId: null };

  it('leaves a lesson without an exercise unstarted until it is opened', () => {
    expect(lessonStatus(noExercise, {}, {}, {})).toBe('not-started');
    expect(lessonStatus(noExercise, lessonProgress({ visitedAt: 1 }), {}, {})).toBe('in-progress');
    expect(lessonStatus(noExercise, lessonProgress({ visitedAt: 1, read: true, readAt: 2 }), {}, {})).toBe('done');
  });
});

describe('problem parts passed', () => {
  it('counts the parts whose visible tests pass', () => {
    expect(problemPartsPassed('parking-lot', {})).toEqual({ passed: 0, total: 3, started: false });
    expect(problemPartsPassed('parking-lot', { 'parking-lot-p1': ran(true), 'parking-lot-p2': ran(false) })).toEqual({ passed: 1, total: 3, started: true });
  });

  it('is null for a problem that is not in the bank', () => {
    expect(problemPartsPassed('no-such-problem', {})).toBeNull();
  });
});
