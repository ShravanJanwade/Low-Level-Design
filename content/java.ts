/**
 * Read access to the Java generated from java-content/ by tools/extract-content. Content files call
 * these helpers instead of pasting code, so the code on screen is the code CI compiled.
 *
 * The Java arrives in pieces (content/generated/java/): snippets are always here, while each lesson
 * folder's units and each exercise are registered by their loader (java-chunks.ts) before the content
 * that uses them is imported. Tests and the metadata generator register everything (java-all.ts).
 * Lookups never throw: a missing id returns an empty value and is listed in `missingJava`.
 */
import index from './generated/java/index.json';
import type { JavaFileRef } from './types';

type BundleFile = { path: string; source: string };

export type JavaUnitBundle = {
  files: BundleFile[];
  mainClass: string | null;
  stdout: string | null;
  tests: { total: number; passed: number };
};

export type ExerciseBundle = {
  meta: { mainClass?: string; unchangedFiles?: string[]; repeat?: { tag: string; runs: number } };
  starter: BundleFile[];
  solution: BundleFile[];
  visibleTests: BundleFile[];
  hiddenTests: BundleFile[];
  designChecks: BundleFile[];
  solutionMainClass: string | null;
  solutionStdout: string | null;
  verified: boolean;
  starterFailures: number | null;
  solutionTests: { total: number; passed: number };
};

export type SnippetBundle = { files: BundleFile[]; stdout: string | null };

export type JavaBundle = {
  report: { generatedAt: string; javaVersion: string; release: number; ok: boolean } | null;
  units: Record<string, JavaUnitBundle>;
  exercises: Record<string, ExerciseBundle>;
  snippets: Record<string, SnippetBundle>;
};

/** One loadable piece of the bundle, as written by tools/extract-content. */
export type JavaChunk = { units?: Record<string, JavaUnitBundle>; exercises?: Record<string, ExerciseBundle> };

const loaded = index as unknown as Pick<JavaBundle, 'report' | 'snippets'>;

/** Everything registered so far. Units and exercises fill in as their pieces load. */
export const javaBundle: JavaBundle = { report: loaded.report, units: {}, exercises: {}, snippets: loaded.snippets };

export function registerJava(chunk: JavaChunk): void {
  Object.assign(javaBundle.units, chunk.units ?? {});
  Object.assign(javaBundle.exercises, chunk.exercises ?? {});
}

/** The pieces a module needs: lesson folders such as "lessons/lesson-2-3-relationships", and exercise ids. */
export type JavaDeps = { units: string[]; exercises: string[] };

let recording: { units: Set<string>; exercises: Set<string> } | null = null;

/** Starts noting which pieces lookups touch; the metadata generator records each content module this way. */
export function startJavaRecording(): void {
  recording = { units: new Set(), exercises: new Set() };
}

export function stopJavaRecording(): JavaDeps {
  const done = recording ?? { units: new Set<string>(), exercises: new Set<string>() };
  recording = null;
  return { units: [...done.units].sort(), exercises: [...done.exercises].sort() };
}

/** The piece a unit belongs to: its first two path segments, e.g. "lessons/lesson-2-3-relationships". */
export function unitGroup(id: string): string {
  const segments = id.split('/');
  return segments.length >= 3 ? `${segments[0]}/${segments[1]}` : 'misc';
}

function fileMatches(file: BundleFile, names: string[]): boolean {
  return names.some((n) => file.path === n || file.path.endsWith(`/${n}`) || file.path === n.replace(/^\//, ''));
}

/**
 * Java ids that content asked for but the bundle does not have. Lookups never throw, so one lesson
 * with unbundled Java cannot break the others; the content test reports what is missing.
 */
export const missingJava = new Set<string>();

const EMPTY_UNIT: JavaUnitBundle = { files: [], mainClass: null, stdout: null, tests: { total: 0, passed: 0 } };

export function javaUnit(id: string): JavaUnitBundle {
  recording?.units.add(unitGroup(id));
  const unit = javaBundle.units[id];
  if (!unit) {
    missingJava.add(`unit ${id}`);
    return EMPTY_UNIT;
  }
  return unit;
}

type FileOptions = {
  only?: string[];
  exclude?: string[];
  tests?: 'include' | 'exclude' | 'only';
  readOnly?: boolean;
  /** File names in reading order; files not listed follow in path order. */
  order?: string[];
};

function orderIndex(file: BundleFile, order: string[] | undefined): number {
  if (!order) return 0;
  const index = order.findIndex((name) => fileMatches(file, [name]));
  return index === -1 ? order.length : index;
}

/** Files of a unit, optionally filtered by file name, with tests included, excluded or alone. */
export function unitFiles(id: string, options: FileOptions = {}): JavaFileRef[] {
  const { only, exclude, tests = 'include', readOnly, order = only } = options;
  return [...javaUnit(id).files]
    .sort((a, b) => orderIndex(a, order) - orderIndex(b, order))
    .filter((f) => (only ? fileMatches(f, only) : true))
    .filter((f) => (exclude ? !fileMatches(f, exclude) : true))
    .filter((f) => {
      const isTest = f.path.endsWith('Test.java');
      return tests === 'include' || (tests === 'only' ? isTest : !isTest);
    })
    .map((f) => ({ path: f.path, source: f.source, ...(readOnly ? { readOnly } : {}) }));
}

/** Exactly one file of a unit, by file name. */
export function unitFile(id: string, name: string): JavaFileRef {
  const file = unitFiles(id, { only: [name] })[0];
  if (!file) {
    missingJava.add(`file ${name} in unit ${id}`);
    return { path: name, source: '' };
  }
  return file;
}

/** The stdout CI captured when it ran the unit's Main class. */
export function unitOutput(id: string): string | null {
  return javaUnit(id).stdout;
}

export function snippet(id: string): { files: JavaFileRef[]; stdout: string | null } {
  const s = javaBundle.snippets[id];
  if (!s) {
    missingJava.add(`snippet ${id}`);
    return { files: [], stdout: null };
  }
  return { files: s.files.map((f) => ({ ...f })), stdout: s.stdout };
}

/** How many existing files a change edited or deleted. Files it added are not "touched". */
export function countTouched(before: JavaFileRef[], after: JavaFileRef[]): number {
  const next = new Map(after.map((f) => [f.path, f.source]));
  return before.filter((f) => next.get(f.path) !== f.source).length;
}

export function exerciseBundle(id: string): ExerciseBundle {
  recording?.exercises.add(id);
  const e = javaBundle.exercises[id];
  if (!e) {
    missingJava.add(`exercise ${id}`);
    return {
      meta: {},
      starter: [],
      solution: [],
      visibleTests: [],
      hiddenTests: [],
      designChecks: [],
      solutionMainClass: null,
      solutionStdout: null,
      verified: false,
      starterFailures: null,
      solutionTests: { total: 0, passed: 0 },
    };
  }
  return e;
}
