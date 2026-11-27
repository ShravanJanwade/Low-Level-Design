import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { DEFAULT_PLAN_SETTINGS, type PlanSettings } from '@/lib/studyPlan';
import { today } from './flashcards';
import { hydratedSet } from './hydration';
import { idbStorage } from './idbStorage';

type PlanStore = {
  /** "new" until onboarding is finished or skipped. */
  onboarding: 'new' | 'done';
  settings: PlanSettings;
  /** The day week 1 began. */
  startDate: string;
  /** Plan item keys the learner removed, e.g. "problem:chess". */
  skipped: string[];
  /** Problems the learner ticked off by hand. A problem also counts as done once every part passes. */
  doneProblems: string[];
  placement: { takenAt: number; asked: string[]; correct: string[] } | null;
  finishOnboarding: (settings: PlanSettings) => void;
  updateSettings: (patch: Partial<PlanSettings>) => void;
  restartPlan: () => void;
  toggleSkip: (key: string) => void;
  toggleProblemDone: (id: string) => void;
  savePlacement: (asked: string[], correct: string[]) => void;
  reopenOnboarding: () => void;
  resetAll: () => void;
};

const toggled = (list: string[], value: string) => (list.includes(value) ? list.filter((v) => v !== value) : [...list, value]);

/** The study plan's inputs. The plan itself is derived from them, so it never goes stale. */
export const usePlanStore = create<PlanStore>()(
  persist(
    (rawSet, _get, api) => {
      const setState = hydratedSet(api, rawSet);
      return {
        onboarding: 'new',
        settings: DEFAULT_PLAN_SETTINGS,
        startDate: today(),
        skipped: [],
        doneProblems: [],
        placement: null,
        finishOnboarding: (settings) => setState({ onboarding: 'done', settings, startDate: today() }),
        updateSettings: (patch) => setState((s) => ({ settings: { ...s.settings, ...patch } })),
        restartPlan: () => setState({ startDate: today() }),
        toggleSkip: (key) => setState((s) => ({ skipped: toggled(s.skipped, key) })),
        toggleProblemDone: (id) => setState((s) => ({ doneProblems: toggled(s.doneProblems, id) })),
        savePlacement: (asked, correct) => setState({ placement: { takenAt: Date.now(), asked, correct } }),
        reopenOnboarding: () => setState({ onboarding: 'new' }),
        resetAll: () => setState({ onboarding: 'new', settings: DEFAULT_PLAN_SETTINGS, startDate: today(), skipped: [], doneProblems: [], placement: null }),
      };
    },
    {
      name: 'plan',
      storage: createJSONStorage(() => idbStorage),
      version: 1,
      partialize: (s) => ({
        onboarding: s.onboarding,
        settings: s.settings,
        startDate: s.startDate,
        skipped: s.skipped,
        doneProblems: s.doneProblems,
        placement: s.placement,
      }),
    },
  ),
);
