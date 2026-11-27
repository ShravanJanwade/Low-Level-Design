import type { Lesson } from '@content/types';
import { problemById, type LessonMeta } from '@content/index';
import { cardId } from '@/store/flashcards';

/** What status needs from a lesson; a full lesson and its metadata both fit. */
export type LessonLike = (Pick<Lesson, 'id' | 'flashcards'> | Pick<LessonMeta, 'id' | 'flashcardCount'>) & { exerciseId?: string | null };

export const flashcardCount = (lesson: LessonLike): number => ('flashcardCount' in lesson ? lesson.flashcardCount : lesson.flashcards.length);
import { exerciseProgress, lessonProgress, type ExerciseProgress, type LessonProgress } from '@/store/progress';
import { reachedMasteryInterval, type CardState } from './leitner';

export type LessonStatus = 'not-started' | 'in-progress' | 'done' | 'mastered' | 'known';

export const STATUS_LABEL: Record<LessonStatus, string> = {
  'not-started': 'Not started',
  'in-progress': 'In progress',
  done: 'Done',
  mastered: 'Mastered',
  known: 'Known',
};

export type MasteryChecklist = {
  read: boolean;
  attempted: boolean;
  hiddenPassed: boolean;
  quizPassed: boolean;
  cardsSpaced: boolean;
  cardsAdded: number;
};

export function masteryChecklist(
  lesson: LessonLike,
  lessons: Record<string, LessonProgress>,
  exercises: Record<string, ExerciseProgress>,
  cards: Record<string, CardState>,
): MasteryChecklist {
  const p = lessonProgress(lessons, lesson.id);
  // Lessons 0.1 and 0.2 have no exercise, so those two items count as met.
  const e = lesson.exerciseId ? exerciseProgress(exercises, lesson.exerciseId) : null;
  const lessonCards = Array.from({ length: flashcardCount(lesson) }, (_, i) => cards[cardId(lesson.id, i)]);
  return {
    read: p.read,
    attempted: e ? e.attempts > 0 : true,
    hiddenPassed: e ? e.hiddenPassed : true,
    quizPassed: (p.quizBest ?? 0) >= 0.8,
    cardsSpaced: lessonCards.length > 0 && lessonCards.every((c) => c !== undefined && reachedMasteryInterval(c)),
    cardsAdded: lessonCards.filter(Boolean).length,
  };
}

/** Done = read and exercise attempted. Mastered = hidden tests passed, quiz at 80%+, cards at a week+. */
export function lessonStatus(
  lesson: LessonLike,
  lessons: Record<string, LessonProgress>,
  exercises: Record<string, ExerciseProgress>,
  cards: Record<string, CardState>,
): LessonStatus {
  const p = lessonProgress(lessons, lesson.id);
  const check = masteryChecklist(lesson, lessons, exercises, cards);
  if (check.read && check.attempted && check.hiddenPassed && check.quizPassed && check.cardsSpaced) return 'mastered';
  if (check.read && check.attempted) return 'done';
  // A lesson without an exercise counts its exercise as attempted, but that alone doesn't start it.
  if (p.visitedAt || p.read || (lesson.exerciseId && check.attempted)) return 'in-progress';
  return p.known ? 'known' : 'not-started';
}

export type ProblemPartsStatus = { passed: number; total: number; started: boolean };

/**
 * How many of a written problem's parts pass their visible tests, or null for a problem not in this
 * build. The Problems list shows it, and a study plan counts the problem done once every part passes.
 */
export function problemPartsPassed(problemId: string, exercises: Record<string, ExerciseProgress>): ProblemPartsStatus | null {
  const meta = problemById(problemId);
  if (!meta) return null;
  return {
    passed: meta.parts.filter((part) => exercises[part.exerciseId]?.visiblePassed).length,
    total: meta.parts.length,
    started: meta.parts.some((part) => (exercises[part.exerciseId]?.attempts ?? 0) > 0),
  };
}
