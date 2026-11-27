/**
 * Every lesson, exercise, drill, pattern entry and problem, fully loaded, with all of the Java
 * registered first. For tests and the metadata generator; the app loads content one piece at a time
 * (index.ts).
 */
import './java-all';
import { curriculum } from './curriculum';
import { lessonBlocks } from './meta-build';
import type { Exercise, Lesson, PatternEntry, PatternScenario, Problem, ReferenceSheet, UmlBuilderTask } from './types';

const lessonModules = import.meta.glob<{ default: Lesson }>('./lessons/*.ts');
const exerciseModules = import.meta.glob<{ default: Exercise }>('./exercises/*.ts');
const drillModules = import.meta.glob<{ default: UmlBuilderTask }>('./drills/*.ts');
const patternModules = import.meta.glob<{ default: PatternEntry }>('./patterns/*.ts');
const problemModules = import.meta.glob<{ default: Problem }>('./problems/bank/*.ts');
const referenceModules = import.meta.glob<{ default: ReferenceSheet }>('./cheatsheets/*.ts');
const scenarioModules = import.meta.glob<{ default: PatternScenario[] }>('./practice/which-pattern.ts');

export type AllContent = {
  lessons: Lesson[];
  exercises: Exercise[];
  drills: UmlBuilderTask[];
  patterns: PatternEntry[];
  /** In bank order. */
  problems: Problem[];
  /** The cheat sheets and the Java quick reference, by id. */
  references: ReferenceSheet[];
  /** Practice → Which pattern fits? */
  patternScenarios: PatternScenario[];
  /** Content modules that failed to load or have no default export, with the reason. */
  broken: string[];
  /** Module path (as in content-meta.json) of every lesson, exercise and drill, by id. */
  files: Map<string, string>;
  /** Module path of every reference sheet, by id. */
  referenceFiles: Map<string, string>;
  /** Every UML builder task: those inside lessons in curriculum order, then the drills. */
  umlTasks: { task: UmlBuilderTask; lessonId: string | null }[];
};

const curriculumIndex = new Map(curriculum.flatMap((m) => m.lessons.map((l) => l.id)).map((id, i) => [id, i]));

/**
 * Modules that failed to load or have no default export yet, with the reason. Writers work in
 * parallel, so one half-written module is reported by its own test instead of breaking every test.
 */
const broken: string[] = [];

async function loadEach<T extends { id: string }>(modules: Record<string, () => Promise<{ default: T }>>, files: Map<string, string>): Promise<T[]> {
  const entries = await Promise.all(
    Object.entries(modules).map(async ([path, load]) => {
      try {
        const item = (await load()).default;
        if (!item) broken.push(`${path}: no default export`);
        return [path, item] as const;
      } catch (error) {
        broken.push(`${path}: ${String(error instanceof Error ? error.message : error).split('\n')[0]}`);
        return [path, undefined] as const;
      }
    }),
  );
  return entries
    .filter((entry): entry is readonly [string, T] => Boolean(entry[1]))
    .map(([path, item]) => {
      files.set(item.id, path);
      return item;
    });
}

export async function loadAllContent(): Promise<AllContent> {
  broken.length = 0;
  const files = new Map<string, string>();
  const lessons = (await loadEach(lessonModules, files)).sort((a, b) => (curriculumIndex.get(a.id) ?? 1e9) - (curriculumIndex.get(b.id) ?? 1e9));
  const exercises = await loadEach(exerciseModules, files);
  const drills = (await loadEach(drillModules, files)).sort((a, b) => a.title.localeCompare(b.title));
  const patterns = await loadEach(patternModules, new Map());
  const problems = (await loadEach(problemModules, files)).sort((a, b) => a.number - b.number);
  // A sheet may share an id with a lesson ("code-smells"), so its files have a map of their own.
  const referenceFiles = new Map<string, string>();
  const references = (await loadEach(referenceModules, referenceFiles)).sort((a, b) => a.id.localeCompare(b.id));
  const patternScenarios = (await Promise.all(Object.values(scenarioModules).map(async (load) => (await load()).default ?? []))).flat();
  const umlTasks = [
    ...lessons.flatMap((lesson) => lessonBlocks(lesson).flatMap((b) => (b.kind === 'umlBuilder' ? [{ task: b.task, lessonId: lesson.id as string | null }] : []))),
    ...drills.map((task) => ({ task, lessonId: null })),
  ];
  return { lessons, exercises, drills, patterns, problems, references, patternScenarios, files, referenceFiles, umlTasks, broken: [...broken] };
}
