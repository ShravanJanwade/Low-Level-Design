import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { BuilderDiagram } from '@/components/umlBuilder/model';
import { hydratedSet } from './hydration';
import { idbStorage } from './idbStorage';

export type DrillProgress = {
  diagram: BuilderDiagram;
  lastScore: number | null; // 0..1
  bestScore: number | null;
  complete: boolean; // a check has passed with full marks
  checkedAt: number | null;
};

type UmlBuilderStore = {
  drills: Record<string, DrillProgress>;
  saveDiagram: (taskId: string, diagram: BuilderDiagram) => void;
  recordCheck: (taskId: string, score: number, complete: boolean) => void;
  resetDrill: (taskId: string) => void;
  resetAll: () => void;
};

const empty = (diagram: BuilderDiagram): DrillProgress => ({ diagram, lastScore: null, bestScore: null, complete: false, checkedAt: null });

/** The learner's diagram for every UML builder drill, so work survives a reload. */
export const useUmlBuilder = create<UmlBuilderStore>()(
  persist(
    (rawSet, _get, api) => {
      const setState = hydratedSet(api, rawSet);
      return {
        drills: {},
        saveDiagram: (taskId, diagram) =>
          setState((s) => ({ drills: { ...s.drills, [taskId]: { ...(s.drills[taskId] ?? empty(diagram)), diagram } } })),
        recordCheck: (taskId, score, complete) =>
          setState((s) => {
            const current = s.drills[taskId];
            if (!current) return s;
            return {
              drills: {
                ...s.drills,
                [taskId]: { ...current, lastScore: score, bestScore: Math.max(current.bestScore ?? 0, score), complete: current.complete || complete, checkedAt: Date.now() },
              },
            };
          }),
        resetDrill: (taskId) =>
          setState((s) => {
            const { [taskId]: _removed, ...rest } = s.drills;
            return { drills: rest };
          }),
        resetAll: () => setState({ drills: {} }),
      };
    },
    {
      name: 'uml-builder',
      storage: createJSONStorage(() => idbStorage),
      version: 1,
      partialize: (s) => ({ drills: s.drills }),
    },
  ),
);
