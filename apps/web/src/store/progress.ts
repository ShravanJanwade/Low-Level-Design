import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { RubricArea } from '@content/types';
import type { RubricMark } from './problems';
import { hydratedSet } from './hydration';
import { idbStorage } from './idbStorage';

export type LessonProgress = {
  visitedAt: number | null;
  read: boolean;
  readAt: number | null;
  known: boolean; // marked known by the placement quiz
  quizBest: number | null; // 0..1
  quizLast: number | null;
};

export type ExerciseProgress = {
  attempts: number; // runs of tests or submissions
  lastRunAt: number | null;
  visiblePassed: boolean;
  submitted: boolean;
  hiddenPassed: boolean; // every visible, hidden and design check passed on Submit
  viewedSolution: boolean;
};

export type RecentItem = { kind: 'lesson' | 'exercise'; id: string; at: number };

/** A lesson exercise's self-review: a mark for each area of the shared rubric the learner scored. */
export type ExerciseReview = Partial<Record<RubricArea, RubricMark>>;

type ProgressStore = {
  lessons: Record<string, LessonProgress>;
  exercises: Record<string, ExerciseProgress>;
  /** Self-reviews of lesson exercises, by exercise id (spec section 9: exercises share the rubric). */
  reviews: Record<string, ExerciseReview>;
  recent: RecentItem[];
  markReview: (exerciseId: string, area: RubricArea, mark: RubricMark) => void;
  visitLesson: (lessonId: string) => void;
  markRead: (lessonId: string, read: boolean) => void;
  recordQuiz: (lessonId: string, score: number) => void;
  visitExercise: (exerciseId: string) => void;
  recordAttempt: (exerciseId: string, result: { mode: 'test' | 'submit'; allPassed: boolean }) => void;
  markSolutionViewed: (exerciseId: string) => void;
  /** The placement quiz: lessons answered correctly become known; lessons asked and missed stop being known. */
  recordPlacement: (asked: string[], correct: string[]) => void;
  resetAll: () => void;
};

const emptyLesson: LessonProgress = {
  visitedAt: null,
  read: false,
  readAt: null,
  known: false,
  quizBest: null,
  quizLast: null,
};

const emptyExercise: ExerciseProgress = {
  attempts: 0,
  lastRunAt: null,
  visiblePassed: false,
  submitted: false,
  hiddenPassed: false,
  viewedSolution: false,
};

const RECENT_LIMIT = 12;

function pushRecent(recent: RecentItem[], item: RecentItem): RecentItem[] {
  return [item, ...recent.filter((r) => !(r.kind === item.kind && r.id === item.id))].slice(0, RECENT_LIMIT);
}

export const useProgress = create<ProgressStore>()(
  persist(
    (rawSet, _get, api) => {
      const setState = hydratedSet(api, rawSet);
      return {
        lessons: {},
        exercises: {},
        reviews: {},
        recent: [],
        markReview: (exerciseId, area, mark) => setState((s) => ({ reviews: { ...s.reviews, [exerciseId]: { ...s.reviews[exerciseId], [area]: mark } } })),
        visitLesson: (lessonId) =>
          setState((s) => {
            const now = Date.now();
            const current = s.lessons[lessonId] ?? emptyLesson;
            return {
              lessons: { ...s.lessons, [lessonId]: { ...current, visitedAt: current.visitedAt ?? now } },
              recent: pushRecent(s.recent, { kind: 'lesson', id: lessonId, at: now }),
            };
          }),
        markRead: (lessonId, read) =>
          setState((s) => {
            const current = s.lessons[lessonId] ?? emptyLesson;
            return {
              lessons: { ...s.lessons, [lessonId]: { ...current, read, readAt: read ? Date.now() : null } },
            };
          }),
        recordQuiz: (lessonId, score) =>
          setState((s) => {
            const current = s.lessons[lessonId] ?? emptyLesson;
            const best = Math.max(current.quizBest ?? 0, score);
            return { lessons: { ...s.lessons, [lessonId]: { ...current, quizBest: best, quizLast: score } } };
          }),
        visitExercise: (exerciseId) =>
          setState((s) => ({ recent: pushRecent(s.recent, { kind: 'exercise', id: exerciseId, at: Date.now() }) })),
        recordAttempt: (exerciseId, { mode, allPassed }) =>
          setState((s) => {
            const current = s.exercises[exerciseId] ?? emptyExercise;
            const next: ExerciseProgress = {
              ...current,
              attempts: current.attempts + 1,
              lastRunAt: Date.now(),
              visiblePassed: current.visiblePassed || (mode === 'test' && allPassed) || (mode === 'submit' && allPassed),
              submitted: current.submitted || mode === 'submit',
              hiddenPassed: current.hiddenPassed || (mode === 'submit' && allPassed),
            };
            return { exercises: { ...s.exercises, [exerciseId]: next } };
          }),
        markSolutionViewed: (exerciseId) =>
          setState((s) => {
            const current = s.exercises[exerciseId] ?? emptyExercise;
            return { exercises: { ...s.exercises, [exerciseId]: { ...current, viewedSolution: true } } };
          }),
        recordPlacement: (asked, correct) =>
          setState((s) => {
            const right = new Set(correct);
            const lessons = { ...s.lessons };
            for (const id of asked) lessons[id] = { ...(lessons[id] ?? emptyLesson), known: right.has(id) };
            return { lessons };
          }),
        resetAll: () => setState({ lessons: {}, exercises: {}, reviews: {}, recent: [] }),
      };
    },
    {
      name: 'progress',
      storage: createJSONStorage(() => idbStorage),
      version: 1,
      partialize: (s) => ({ lessons: s.lessons, exercises: s.exercises, reviews: s.reviews, recent: s.recent }),
    },
  ),
);

export function lessonProgress(lessons: Record<string, LessonProgress>, id: string): LessonProgress {
  return lessons[id] ?? emptyLesson;
}

export function exerciseProgress(exercises: Record<string, ExerciseProgress>, id: string): ExerciseProgress {
  return exercises[id] ?? emptyExercise;
}
