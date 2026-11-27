/**
 * Problem parts in the workspace. Each part runs as an exercise ("parking-lot-p2"); parts unlock in
 * order, and a learner can carry their own code from one part into the next, the way a real round
 * keeps going on the same code when the interviewer adds a requirement.
 */
import type { Exercise, Problem, ProblemPart } from '@content/types';
import { freshDraft, type Draft, type WsFile } from '@/components/workspace/draft';
import type { ExerciseProgress } from '@/store/progress';
import type { ProblemProgress } from '@/store/problems';
import { readKey, writeKey } from '@/store/idbStorage';

export const draftKey = (exerciseId: string) => `draft:${exerciseId}`;

/** The workspace brief for a part: the prompt, what earlier parts asked, then this part in full. */
export function partBrief(problem: Problem, index: number): string {
  const part = problem.parts[index]!;
  const earlier = problem.parts
    .slice(0, index)
    .map((p) => `- ${p.requirement}`)
    .join('\n');
  return [`**The interviewer:** ${problem.prompt}`, earlier ? `**Done so far:**\n\n${earlier}` : '', `**${part.requirement}**`, part.brief].filter(Boolean).join('\n\n');
}

const exerciseCache = new WeakMap<Problem, Map<number, Exercise>>();

/**
 * A part as an exercise the workspace can run, test and submit. The same object comes back for the
 * same part, because the workspace treats a new exercise object as a new visit.
 */
export function partExercise(problem: Problem, index: number): Exercise {
  let byIndex = exerciseCache.get(problem);
  if (!byIndex) {
    byIndex = new Map();
    exerciseCache.set(problem, byIndex);
  }
  const cached = byIndex.get(index);
  if (cached) return cached;
  const exercise = buildPartExercise(problem, index);
  byIndex.set(index, exercise);
  return exercise;
}

function buildPartExercise(problem: Problem, index: number): Exercise {
  const part = problem.parts[index]!;
  return {
    id: part.exerciseId,
    kind: index === 0 ? 'kata' : 'extend',
    title: `${problem.title}: Part ${index + 1}`,
    brief: partBrief(problem, index),
    starter: part.starter,
    visibleTests: part.visibleTests,
    hiddenTests: part.hiddenTests,
    designChecks: part.designChecks,
    ...(part.unchangedFiles ? { unchangedFiles: part.unchangedFiles } : {}),
    ...(part.repeatRuns ? { repeatRuns: part.repeatRuns } : {}),
    hints: part.hints,
    solution: part.solution,
    solutionNotes: part.solutionNotes,
    lessonId: '',
    mainClass: part.mainClass,
    diagram: part.diagram,
    minutes: problem.minutes,
    ...(part.openFirst ? { openFirst: part.openFirst } : {}),
  };
}

/** A part's starter as workspace files, with the file to open first at the front. */
export function partStarterFiles(part: ProblemPart): WsFile[] {
  return [
    ...[...part.starter]
      .sort((a, b) => Number(b.path === part.openFirst) - Number(a.path === part.openFirst))
      .map((f) => ({ path: f.path, source: f.source, role: 'main' as const })),
    ...part.visibleTests.map((f) => ({ path: f.path, source: f.source, role: 'test' as const })),
  ];
}

/**
 * The files a learner starts the next part with when they keep their own code: their source files,
 * the files this part's starter adds, and this part's visible tests. Stub methods the reference
 * starter adds to existing classes are not merged in; the compiler names any the tests need.
 */
export function carriedFiles(mine: WsFile[], previous: ProblemPart, next: ProblemPart): WsFile[] {
  const own = mine.filter((f) => f.role === 'main').map((f) => ({ path: f.path, source: f.source, role: 'main' as const }));
  const ownPaths = new Set(own.map((f) => f.path));
  const existed = new Set(previous.solution.map((f) => f.path));
  const added = next.starter.filter((f) => !existed.has(f.path) && !ownPaths.has(f.path)).map((f) => ({ path: f.path, source: f.source, role: 'main' as const }));
  return [...own, ...added, ...next.visibleTests.map((f) => ({ path: f.path, source: f.source, role: 'test' as const }))];
}

export async function readDraft(exerciseId: string): Promise<Draft | undefined> {
  const draft = await readKey<Draft>(draftKey(exerciseId));
  return draft && Array.isArray(draft.files) && draft.files.length > 0 ? draft : undefined;
}

/**
 * Writes the first draft of a part: the learner's code from the previous part carried over, or the
 * reference starter (which builds on the reference solution of the previous part). Notes carry over.
 */
export async function startPart(problem: Problem, index: number, from: 'mine' | 'reference'): Promise<void> {
  const part = problem.parts[index]!;
  const previous = problem.parts[index - 1];
  const previousDraft = previous ? await readDraft(previous.exerciseId) : undefined;
  const files = from === 'mine' && previous && previousDraft ? carriedFiles(previousDraft.files, previous, part) : partStarterFiles(part);
  const draft = freshDraft(files);
  const first = files.find((f) => f.path === part.openFirst) ?? files.find((f) => f.role === 'main');
  await writeKey(draftKey(part.exerciseId), {
    ...draft,
    active: first?.path ?? draft.active,
    openTabs: first ? [first.path] : draft.openTabs,
    notes: previousDraft?.notes ?? '',
  });
}

export type PartState = 'locked' | 'open' | 'visible' | 'passed';

/**
 * Where each part stands: locked until the previous part's visible tests pass (or the learner opens
 * it early), then open, then passing its visible tests, then passing everything on Submit.
 */
export function partStates(problem: Problem | { parts: { exerciseId: string }[] }, exercises: Record<string, ExerciseProgress>, progress: ProblemProgress): PartState[] {
  const states: PartState[] = [];
  problem.parts.forEach((part, i) => {
    const p = exercises[part.exerciseId];
    const previousPassed = i === 0 || states[i - 1] === 'visible' || states[i - 1] === 'passed';
    const unlocked = previousPassed || progress.openedEarly.includes(i);
    states.push(!unlocked ? 'locked' : p?.hiddenPassed ? 'passed' : p?.visiblePassed ? 'visible' : 'open');
  });
  return states;
}
