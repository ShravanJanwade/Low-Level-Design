import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { RoundStyle } from '@content/types';
import { hydratedSet } from './hydration';
import { idbStorage } from './idbStorage';

/** A self-assessment mark for one rubric item: met, partly met or missed. */
export type RubricMark = 'met' | 'partly' | 'missed';

export const MARK_SCORE: Record<RubricMark, number> = { met: 1, partly: 0.5, missed: 0 };

/** What the learner has done on one problem page. */
export type ProblemProgress = {
  /** The "Ask the interviewer" picks, by question index, and whether they've been checked. */
  ask: { picked: number[]; revealed: boolean };
  /** Parts opened on demand before the previous part's tests passed, by index. */
  openedEarly: number[];
  walkthroughOpened: boolean;
  /** Self-assessment marks by rubric item index. */
  rubric: Record<number, RubricMark>;
};

/** One mock interview, saved when it ends. */
export type MockSession = {
  id: string;
  problemId: string;
  style: RoundStyle;
  startedAt: number;
  endedAt: number;
  /** Minutes the learner actually used. */
  minutesUsed: number;
  /** Parts that had arrived by the end. */
  partsArrived: number;
  /** The final run of the tests that had arrived, with hidden tests and design checks. */
  tests: { passed: number; total: number; compiled: boolean } | null;
  rubric: Record<number, RubricMark>;
  /** Weighted rubric score out of 100. */
  score: number;
  /** Missed or partly met rubric items' lesson ids, for "Review next". */
  reviewNext: string[];
};

/** A mock interview in progress (or just ended, awaiting review), so a reload resumes it. */
export type ActiveMock = {
  id: string;
  problemId: string;
  style: RoundStyle;
  startedAt: number;
  /** When the clock was paused, or null while it runs. */
  pausedAt: number | null;
  /** Total time spent paused, in milliseconds. */
  pausedMs: number;
  /** The part the learner is coding, by index. */
  part: number;
  /** Clarifying questions asked, by index. */
  asked: number[];
  /** The learner's answers to the follow-up questions, by index. */
  followUps: Record<number, string>;
  /** Set when the round ends; the page then shows the review. */
  ended: { at: number; minutesUsed: number; tests: MockSession['tests'] } | null;
};

const emptyProblem: ProblemProgress = { ask: { picked: [], revealed: false }, openedEarly: [], walkthroughOpened: false, rubric: {} };

type ProblemStore = {
  problems: Record<string, ProblemProgress>;
  mocks: MockSession[];
  /** Mock interviews in progress or awaiting review, by problem id. */
  active: Record<string, ActiveMock>;
  update: (problemId: string, change: (p: ProblemProgress) => ProblemProgress) => void;
  saveMock: (session: MockSession) => void;
  deleteMock: (id: string) => void;
  setActive: (problemId: string, change: ((m: ActiveMock) => ActiveMock) | ActiveMock | null) => void;
  /** Settings → Reset progress: every problem's progress, the mock history and any open round. */
  resetAll: () => void;
};

export const useProblems = create<ProblemStore>()(
  persist(
    (rawSet, _get, api) => {
      const setState = hydratedSet(api, rawSet);
      return {
        problems: {},
        mocks: [],
        active: {},
        update: (problemId, change) => setState((s) => ({ problems: { ...s.problems, [problemId]: change(s.problems[problemId] ?? emptyProblem) } })),
        saveMock: (session) =>
          setState((s) => {
            const rest = s.mocks.filter((m) => m.id !== session.id);
            return { mocks: [...rest, session].sort((a, b) => a.startedAt - b.startedAt).slice(-200) };
          }),
        deleteMock: (id) => setState((s) => ({ mocks: s.mocks.filter((m) => m.id !== id) })),
        setActive: (problemId, change) =>
          setState((s) => {
            const { [problemId]: current, ...others } = s.active;
            if (change === null) return { active: others };
            const next = typeof change === 'function' ? (current ? change(current) : undefined) : change;
            return next ? { active: { ...others, [problemId]: next } } : s;
          }),
        resetAll: () => setState({ problems: {}, mocks: [], active: {} }),
      };
    },
    {
      name: 'problems',
      storage: createJSONStorage(() => idbStorage),
      version: 1,
      partialize: (s) => ({ problems: s.problems, mocks: s.mocks, active: s.active }),
    },
  ),
);

export function problemProgress(problems: Record<string, ProblemProgress>, id: string): ProblemProgress {
  return problems[id] ?? emptyProblem;
}

/** A weighted score out of 100 from rubric marks; unmarked items count as missed. */
export function rubricScore(rubric: { weight: number }[], marks: Record<number, RubricMark>): number {
  return Math.round(rubric.reduce((n, item, i) => n + item.weight * MARK_SCORE[marks[i] ?? 'missed'], 0));
}
