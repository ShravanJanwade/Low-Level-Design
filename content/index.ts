/**
 * The app's view of the content. Lists, navigation, search, status marks and the study plan use the
 * metadata in generated/content-meta.json, which is small and always loaded. A lesson's body, an
 * exercise, a drill or a pattern entry loads when it is opened, after the Java pieces it uses.
 *
 * Content files are discovered automatically: each module in lessons/, exercises/, drills/ and
 * patterns/ default-exports one item, and `npm run content` regenerates the metadata. Never import a
 * lesson module directly from app code: its Java must be registered first.
 */
import metaJson from './generated/content-meta.json';
import { curriculum, outlineById, type CurriculumModule } from './curriculum';
import { loadJava } from './java-chunks';
import {
  lessonBlocks,
  type ContentMeta,
  type DrillMeta,
  type ExerciseMeta,
  type FlashcardDeck,
  type LessonMeta,
  type PatternMeta,
  type ProblemMeta,
  type ReferenceMeta,
  type SearchDoc,
  type SequenceDrill,
} from './meta-build';
import { PATTERN_CATALOG } from './pattern-catalog';
import type { Exercise, Lesson, PatternEntry, PatternScenario, Problem, ReferenceSheet, UmlBuilderTask } from './types';

export type { DrillMeta, ExerciseMeta, LessonMeta, PatternMeta, ProblemMeta, ReferenceMeta, SearchDoc, SequenceDrill } from './meta-build';
export { lessonBlocks } from './meta-build';

const meta = metaJson as unknown as ContentMeta;

type Loaded = Record<string, unknown>;
const lessonModules = import.meta.glob<Loaded>('./lessons/*.ts');
const exerciseModules = import.meta.glob<Loaded>('./exercises/*.ts');
const drillModules = import.meta.glob<Loaded>('./drills/*.ts');
const patternModules = import.meta.glob<Loaded>('./patterns/*.ts');
const problemModules = import.meta.glob<Loaded>('./problems/bank/*.ts');
const referenceModules = import.meta.glob<Loaded>('./cheatsheets/*.ts');

/** Position of a lesson in the curriculum, for stable ordering. */
const curriculumIndex = new Map(curriculum.flatMap((m) => m.lessons.map((l) => l.id)).map((id, i) => [id, i]));
const byCurriculum = (a: { id: string }, b: { id: string }) => (curriculumIndex.get(a.id) ?? 1e9) - (curriculumIndex.get(b.id) ?? 1e9);

/** Every written lesson, in curriculum order. */
export const lessons: LessonMeta[] = [...meta.lessons].sort(byCurriculum);
export const exercises: ExerciseMeta[] = [...meta.exercises].sort((a, b) => byCurriculum({ id: a.lessonId }, { id: b.lessonId }));
export const drills: DrillMeta[] = [...meta.drills].sort((a, b) => a.title.localeCompare(b.title));
/** Written catalog entries, in the order of content/pattern-catalog.ts (creational, structural, behavioral). */
export const patterns: PatternMeta[] = [...meta.patterns].sort((a, b) => catalogIndex(a.id) - catalogIndex(b.id));
/** Written problems, in bank order. */
export const problems: ProblemMeta[] = [...(meta.problems ?? [])].sort((a, b) => a.number - b.number);
/** The cheat sheets, then the Java quick reference. Their order on the Reference index is in nav.ts. */
export const referenceSheets: ReferenceMeta[] = [...(meta.references ?? [])];

export function referenceSheetById(id: string): ReferenceMeta | undefined {
  return referenceSheets.find((r) => r.id === id);
}

const problemMap = new Map(problems.map((p) => [p.id, p]));
/** Each problem part's exercise id ("parking-lot-p2") to its problem and part. */
const partMap = new Map(problems.flatMap((p) => p.parts.map((part, index) => [part.exerciseId, { problem: p, index }] as const)));

export function problemById(id: string): ProblemMeta | undefined {
  return problemMap.get(id);
}

/** A problem's page when it is written, or its row in the bank's outline when it isn't yet. */
export function problemPath(id: string): string {
  return problemMap.has(id) ? `/problems/${id}` : `/problems#${id}`;
}

/** The problem and part index behind a part's exercise id, for the workspace route. */
export function problemPartById(exerciseId: string): { problem: ProblemMeta; index: number } | undefined {
  return partMap.get(exerciseId);
}

function catalogIndex(id: string): number {
  const i = PATTERN_CATALOG.findIndex((p) => p.id === id);
  return i < 0 ? PATTERN_CATALOG.length : i;
}

const lessonMap = new Map(lessons.map((l) => [l.id, l]));
const exerciseMap = new Map(exercises.map((e) => [e.id, e]));

export function lessonById(id: string): LessonMeta | undefined {
  return lessonMap.get(id);
}

export function exerciseById(id: string): ExerciseMeta | undefined {
  return exerciseMap.get(id);
}

export function isBuilt(lessonId: string): boolean {
  return lessonMap.has(lessonId);
}

export function lessonPath(lessonId: string): string {
  const outline = outlineById.get(lessonId);
  return `/learn/${outline?.module ?? 'm0'}/${lessonId}`;
}

/** Written lessons in curriculum order, for previous/next navigation. */
export const lessonsInOrder: LessonMeta[] = curriculum.flatMap((m: CurriculumModule) =>
  m.lessons.map((l) => lessonMap.get(l.id)).filter((l): l is LessonMeta => Boolean(l)),
);

export function neighbors(lessonId: string): { previous?: LessonMeta; next?: LessonMeta } {
  const index = lessonsInOrder.findIndex((l) => l.id === lessonId);
  return { previous: lessonsInOrder[index - 1], next: lessonsInOrder[index + 1] };
}

export function lessonTitle(lessonId: string): string {
  return lessonMap.get(lessonId)?.title ?? outlineById.get(lessonId)?.title ?? lessonId;
}

export function lessonNumber(lessonId: string): string {
  return outlineById.get(lessonId)?.number ?? '';
}

// ---------------------------------------------------------------------------------------------
// Loading on demand
// ---------------------------------------------------------------------------------------------

const cache = new Map<string, Promise<Loaded | undefined>>();

function loadModule(item: { file: string; java: ContentMeta['lessons'][number]['java'] } | undefined, modules: Record<string, () => Promise<Loaded>>): Promise<Loaded | undefined> {
  if (!item) return Promise.resolve(undefined);
  const load = modules[item.file];
  if (!load) return Promise.resolve(undefined);
  let pending = cache.get(item.file);
  if (!pending) {
    // The Java goes in first: a content module reads it while it is being imported.
    pending = loadJava(item.java).then(() => load());
    cache.set(item.file, pending);
  }
  return pending;
}

/** A lesson's whole module, for its named exports (diagrams, sequences, presets). */
export function loadLessonModule(id: string): Promise<Loaded | undefined> {
  return loadModule(lessonMap.get(id), lessonModules);
}

export async function loadLesson(id: string): Promise<Lesson | undefined> {
  return (await loadLessonModule(id))?.default as Lesson | undefined;
}

/** Every lesson's flashcards by lesson id: a chunk of its own, loaded only when the learner reviews. */
export async function loadFlashcards(): Promise<FlashcardDeck> {
  return (await import('./generated/flashcards.json')).default as FlashcardDeck;
}

export async function loadExercise(id: string): Promise<Exercise | undefined> {
  return (await loadModule(exerciseMap.get(id), exerciseModules))?.default as Exercise | undefined;
}

export async function loadPattern(id: string): Promise<PatternEntry | undefined> {
  return (await loadModule(patterns.find((p) => p.id === id), patternModules))?.default as PatternEntry | undefined;
}

export async function loadProblem(id: string): Promise<Problem | undefined> {
  return (await loadModule(problemMap.get(id), problemModules))?.default as Problem | undefined;
}

export async function loadReferenceSheet(id: string): Promise<ReferenceSheet | undefined> {
  return (await loadModule(referenceSheetById(id), referenceModules))?.default as ReferenceSheet | undefined;
}

/** Practice → Which pattern fits?: no Java, so it loads as a plain chunk. */
export async function loadPatternScenarios(): Promise<PatternScenario[]> {
  return (await import('./practice/which-pattern')).default;
}

/** Full-text search: every section of every lesson, problem, pattern, exercise and sheet. About 1 MB gzipped. */
export async function loadSearchDocs(): Promise<SearchDoc[]> {
  return (await import('./generated/search.json')).default as SearchDoc[];
}

/** Practice → Order the steps: every problem's main flow, from generated/practice.json. */
export async function loadSequenceDrills(): Promise<SequenceDrill[]> {
  return ((await import('./generated/practice.json')).default as { sequences: SequenceDrill[] }).sequences;
}

export async function loadPatterns(): Promise<PatternEntry[]> {
  const loaded = await Promise.all(patterns.map((p) => loadPattern(p.id)));
  return loaded.filter((p): p is PatternEntry => Boolean(p));
}

/** Every UML builder task by title: those inside lessons in curriculum order, then the drills. */
export function umlTaskList(): { id: string; title: string; lessonId: string | null }[] {
  return [
    ...lessonsInOrder.flatMap((l) => l.umlTasks.map((t) => ({ ...t, lessonId: l.id as string | null }))),
    ...drills.map((d) => ({ id: d.id, title: d.title, lessonId: null })),
  ];
}

/** One UML builder task, loading the lesson or drill that holds it. */
export async function loadUmlTask(taskId: string): Promise<{ task: UmlBuilderTask; lessonId: string | null } | undefined> {
  const owner = lessonsInOrder.find((l) => l.umlTasks.some((t) => t.id === taskId));
  if (owner) {
    const lesson = await loadLesson(owner.id);
    const block = lesson && lessonBlocks(lesson).find((b) => b.kind === 'umlBuilder' && b.task.id === taskId);
    return block && block.kind === 'umlBuilder' ? { task: block.task, lessonId: owner.id } : undefined;
  }
  const drill = drills.find((d) => d.id === taskId);
  const task = (await loadModule(drill, drillModules))?.default as UmlBuilderTask | undefined;
  return task ? { task, lessonId: null } : undefined;
}

export { curriculum, outlineById };
