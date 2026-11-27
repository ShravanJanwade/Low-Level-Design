import { useMemo } from 'react';
import { curriculum } from '@content/curriculum';
import { exerciseById, lessonById, lessonNumber, lessonPath, lessonTitle, problemById as writtenProblem, problemPath } from '@content/index';
import { problemOutline } from '@content/problems/outline';
import { today, useFlashcards } from '@/store/flashcards';
import { usePlanStore } from '@/store/plan';
import { useProgress } from '@/store/progress';
import { lessonStatus, problemPartsPassed } from './status';
import { buildStudyPlan, currentWeekIndex, planEnded, type PlanItem, type PlanSettings } from './studyPlan';

export const PLAN_LESSONS = curriculum.flatMap((m) => m.lessons.map((l) => ({ id: l.id, number: l.number, module: m.id })));
const problemById = new Map(problemOutline.map((p) => [p.id, p]));

/** Reading plus exercise time: real numbers for written lessons, an estimate for the rest. */
export function lessonMinutes(id: string): number {
  const lesson = lessonById(id);
  if (lesson) return lesson.minutes + (lesson.exerciseId ? (exerciseById(lesson.exerciseId)?.minutes ?? 20) : 0);
  return id === 'what-is-lld' || id === 'how-to-use' ? 12 : 32;
}

export function planFor(settings: PlanSettings, known: ReadonlySet<string>, skipped: ReadonlySet<string>) {
  return buildStudyPlan({ settings, lessons: PLAN_LESSONS, problems: problemOutline, known, skipped, lessonMinutes });
}

/** How a plan row names its lesson or problem. A flagship problem's mark is drawn by the row, not put in the title. */
export function planItemLabel(item: PlanItem): { number: string; title: string; written: boolean; flagship: boolean } {
  if (item.kind === 'lesson') return { number: lessonNumber(item.id), title: lessonTitle(item.id), written: Boolean(lessonById(item.id)), flagship: false };
  const p = problemById.get(item.id);
  return { number: p ? `#${p.number}` : '', title: p ? p.title : item.id, written: Boolean(writtenProblem(item.id)), flagship: Boolean(p?.flagship) };
}

export function planItemHref(item: PlanItem): string {
  return item.kind === 'lesson' ? lessonPath(item.id) : problemPath(item.id);
}

export function formatMinutes(minutes: number): string {
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.round((minutes / 60) * 2) / 2;
  return `${hours} h`;
}

/** The learner's plan, regenerated whenever its settings, known lessons or removed items change. */
export function usePlan() {
  const settings = usePlanStore((s) => s.settings);
  const skipped = usePlanStore((s) => s.skipped);
  const startDate = usePlanStore((s) => s.startDate);
  const doneProblems = usePlanStore((s) => s.doneProblems);
  const lessons = useProgress((s) => s.lessons);
  const exercises = useProgress((s) => s.exercises);
  const cards = useFlashcards((s) => s.cards);
  const known = useMemo(() => new Set(Object.entries(lessons).filter(([, p]) => p.known).map(([id]) => id)), [lessons]);
  const plan = useMemo(() => planFor(settings, known, new Set(skipped)), [settings, known, skipped]);
  const day = today();
  const isDone = (item: PlanItem): boolean => {
    if (item.kind === 'problem') {
      // Done by hand, or once every part passes its tests (the Problems list's check mark).
      const parts = problemPartsPassed(item.id, exercises);
      return doneProblems.includes(item.id) || (parts !== null && parts.passed === parts.total);
    }
    const lesson = lessonById(item.id);
    if (!lesson) return Boolean(lessons[item.id]?.read);
    const status = lessonStatus(lesson, lessons, exercises, cards);
    return status === 'done' || status === 'mastered';
  };
  return {
    plan,
    settings,
    startDate,
    weekIndex: currentWeekIndex(startDate, day, settings.weeks),
    ended: planEnded(startDate, day, settings.weeks),
    isDone,
  };
}
