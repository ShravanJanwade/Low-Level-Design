/**
 * What the app needs to know about every lesson, exercise and drill before loading any of them:
 * titles and numbers for lists, minutes for the study plan, how many flashcards each lesson has, and
 * the Java pieces each one needs. tools/content-meta.mjs writes this to
 * content/generated/content-meta.json, and the flashcards themselves to flashcards.json, which loads
 * only when the learner reviews. The content test checks both files are current.
 */
import {
  isWorked,
  type Block,
  type Exercise,
  type Lesson,
  type ModuleId,
  type PatternEntry,
  type Problem,
  type ProblemPart,
  type ReferenceSheet,
  type RoundStyle,
  type SequenceSpec,
  type UmlBuilderTask,
  type VisualizerId,
} from './types';
import type { JavaDeps } from './java';

export type LessonMeta = {
  id: string;
  /** The module's path in content/, e.g. "./lessons/strategy.ts". */
  file: string;
  module: ModuleId;
  order: number;
  number: string;
  title: string;
  idea: string;
  minutes: number;
  prerequisites: string[];
  outcomes: string[];
  related: string[];
  glossaryTerms: string[];
  visualizerIds: VisualizerId[];
  exerciseId: string | null;
  format: 'standard' | 'worked';
  /** The cards themselves are in flashcards.json (`loadFlashcards`); card ids are `<lessonId>:<index>`. */
  flashcardCount: number;
  /** Visualizers shown in the lesson's own blocks. */
  visualizerBlocks: VisualizerId[];
  blockKinds: Block['kind'][];
  umlTasks: { id: string; title: string }[];
  java: JavaDeps;
};

export type ExerciseMeta = {
  id: string;
  file: string;
  title: string;
  kind: Exercise['kind'];
  lessonId: string;
  minutes: number;
  /** The brief's first paragraph, for search. */
  summary: string;
  java: JavaDeps;
};

export type DrillMeta = { id: string; file: string; title: string; java: JavaDeps };

export type PatternMeta = { id: string; file: string; name: string; family: PatternEntry['family']; intent: string; lessonId: string; java: JavaDeps };

/** What the problem list, filters, search and the workspace need before a problem loads. */
export type ProblemMeta = {
  id: string;
  file: string;
  number: number;
  title: string;
  tier: Problem['tier'];
  flagship: boolean;
  styles: RoundStyle[];
  minutes: Problem['minutes'];
  prompt: string;
  parts: { id: ProblemPart['id']; requirement: string; exerciseId: string }[];
  /** The walkthrough's "patterns used", for the pattern filter and the Patterns catalog. */
  patterns: string[];
  java: JavaDeps;
};

/** A cheat sheet or the Java quick reference, for the Reference index and navigation. */
export type ReferenceMeta = { id: string; file: string; title: string; summary: string; kind: ReferenceSheet['kind']; lessons: string[]; java: JavaDeps };

export type ContentMeta = { lessons: LessonMeta[]; exercises: ExerciseMeta[]; drills: DrillMeta[]; patterns: PatternMeta[]; problems: ProblemMeta[]; references: ReferenceMeta[] };

/**
 * Practice → Order the steps, from every problem's main-flow sequence diagram. Written to
 * content/generated/practice.json, which loads only on that practice page.
 */
export type SequenceDrill = { problemId: string; problemTitle: string; caption: string; steps: string[] };

/** A sequence message as one step to put in order: who calls whom, or what comes back. */
export function sequenceStep(spec: SequenceSpec, message: SequenceSpec['messages'][number]): string {
  const name = (id: string) => {
    const label = spec.participants.find((p) => p.id === id)?.label ?? id;
    // "lot: ParkingLot" reads better as the object's name alone.
    return label.split(':')[0]?.trim() || label;
  };
  const label = message.label.trim();
  if (message.kind === 'return') {
    // A return that carries nothing reads as a plain "returns".
    return label && !/^(nothing|void)$/i.test(label) ? `${name(message.to)} gets back ${label} from ${name(message.from)}` : `${name(message.from)} returns to ${name(message.to)}`;
  }
  if (message.kind === 'create') return `${name(message.from)} creates ${name(message.to)}${label ? `: ${label}` : ''}`;
  if (message.from === message.to) return `${name(message.from)} calls its own ${label}`;
  return `${name(message.from)} calls ${name(message.to)}.${label}${message.kind === 'async' ? ' without waiting' : ''}`;
}

export function sequenceDrill(problem: Problem): SequenceDrill {
  const spec = problem.walkthrough.sequence;
  return { problemId: problem.id, problemTitle: problem.title, caption: spec.description ?? '', steps: spec.messages.map((m) => sequenceStep(spec, m)) };
}

export function referenceMeta(sheet: ReferenceSheet, file: string, java: JavaDeps): ReferenceMeta {
  return { id: sheet.id, file, title: sheet.title, summary: sheet.summary, kind: sheet.kind, lessons: sheet.lessons, java };
}

/** Every content block a lesson renders, in page order (steps or worked examples, Try it, Go deeper). */
export function lessonBlocks(lesson: Lesson): Block[] {
  const deeper = (lesson.deeper ?? []).flatMap((d) => d.blocks);
  if (isWorked(lesson)) return [...lesson.workedExamples.flatMap((w) => w.blocks), ...(lesson.tryItBlocks ?? []), ...deeper];
  return [...lesson.steps.map((s) => s.diagram), ...(lesson.tryItBlocks ?? []), ...deeper];
}

const unique = <T>(items: T[]): T[] => [...new Set(items)];

export function lessonMeta(lesson: Lesson, file: string, java: JavaDeps): LessonMeta {
  const blocks = lessonBlocks(lesson);
  return {
    id: lesson.id,
    file,
    module: lesson.module,
    order: lesson.order,
    number: lesson.number,
    title: lesson.title,
    idea: lesson.idea,
    minutes: lesson.minutes,
    prerequisites: lesson.prerequisites,
    outcomes: lesson.outcomes,
    related: lesson.related,
    glossaryTerms: lesson.glossaryTerms,
    visualizerIds: lesson.visualizerIds,
    exerciseId: lesson.exerciseId ?? null,
    format: isWorked(lesson) ? 'worked' : 'standard',
    flashcardCount: lesson.flashcards.length,
    visualizerBlocks: unique(blocks.flatMap((b) => (b.kind === 'visualizer' ? [b.id] : []))),
    blockKinds: unique(blocks.map((b) => b.kind)),
    umlTasks: blocks.flatMap((b) => (b.kind === 'umlBuilder' ? [{ id: b.task.id, title: b.task.title }] : [])),
    java,
  };
}

export type FlashcardDeck = Record<string, { front: string; back: string }[]>;

/** Every lesson's flashcards by lesson id, sorted so the generated file is stable. */
export function flashcardDeck(lessons: Lesson[]): FlashcardDeck {
  return Object.fromEntries(
    [...lessons].sort((a, b) => a.id.localeCompare(b.id)).map((l) => [l.id, l.flashcards.map((c) => ({ front: c.front, back: c.back }))]),
  );
}

/** The first paragraph of a markdown brief, cut at a word boundary. */
function firstParagraph(markdown: string, limit = 280): string {
  const paragraph = markdown.trim().split(/\n\s*\n/)[0]?.replace(/\s+/g, ' ').trim() ?? '';
  if (paragraph.length <= limit) return paragraph;
  return `${paragraph.slice(0, paragraph.lastIndexOf(' ', limit))}…`;
}

export function exerciseMeta(exercise: Exercise, file: string, java: JavaDeps): ExerciseMeta {
  return {
    id: exercise.id,
    file,
    title: exercise.title,
    kind: exercise.kind,
    lessonId: exercise.lessonId,
    minutes: exercise.minutes,
    summary: firstParagraph(exercise.brief),
    java,
  };
}

export function drillMeta(task: UmlBuilderTask, file: string, java: JavaDeps): DrillMeta {
  return { id: task.id, file, title: task.title, java };
}

export function patternMeta(pattern: PatternEntry, file: string, java: JavaDeps): PatternMeta {
  return { id: pattern.id, file, name: pattern.name, family: pattern.family, intent: pattern.intent, lessonId: pattern.lessonId, java };
}

export function problemMeta(problem: Problem, file: string, java: JavaDeps): ProblemMeta {
  return {
    id: problem.id,
    file,
    number: problem.number,
    title: problem.title,
    tier: problem.tier,
    flagship: problem.flagship ?? false,
    styles: problem.styles,
    minutes: problem.minutes,
    prompt: problem.prompt,
    parts: problem.parts.map((p) => ({ id: p.id, requirement: p.requirement, exerciseId: p.exerciseId })),
    patterns: problem.walkthrough.patternsUsed.map((p) => p.pattern),
    java,
  };
}

// ---------------------------------------------------------------------------------------------
// Full-text search (spec section 14: MiniSearch)
// ---------------------------------------------------------------------------------------------

/**
 * One searchable section of the content. tools/content-meta.mjs writes every one to
 * content/generated/search.json, which the command palette loads the first time it opens.
 */
export type SearchDoc = { id: string; kind: 'Lessons' | 'Problems' | 'Patterns' | 'Exercises' | 'Cheat sheets'; title: string; section: string; href: string; text: string };

/** Markdown and glossary markup to plain words, for indexing and for result snippets. */
export function plainText(md: string): string {
  return md
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/\[\[([^\]|]+)\|([^\]]+)\]\]/g, '$2')
    .replace(/\[\[([^\]]+)\]\]/g, (_, id: string) => id.replace(/-/g, ' '))
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    // Heading and quote markers only at the start of a line, so List<Item> keeps its brackets.
    .replace(/^\s{0,3}(#{1,6}|>)\s?/gm, '')
    .replace(/[`*]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Keys whose values are ids, layout or code, not words a learner would search for. A diagram's
 * class names stay searchable; its member lists and relation labels would only add noise.
 */
const NOT_TEXT = new Set([
  'source',
  'path',
  'id',
  'kind',
  'from',
  'to',
  'x',
  'y',
  'w',
  'h',
  'snippetId',
  'lessonId',
  'exerciseId',
  'mainClass',
  'openFirst',
  'fromSide',
  'toSide',
  'since',
  'stage',
  'tone',
  'add',
  'focus',
  'initial',
  'answerLines',
  'minWidth',
  'fields',
  'methods',
  'relations',
  'constants',
]);

/** Every string a value holds, leaving out Java files, ids and layout. */
function stringsOf(value: unknown): string[] {
  if (typeof value === 'string') return [value];
  if (Array.isArray(value)) return value.flatMap(stringsOf);
  if (value && typeof value === 'object') {
    if ('source' in value && 'path' in value) return [];
    return Object.entries(value).flatMap(([key, v]) => (NOT_TEXT.has(key) ? [] : stringsOf(v)));
  }
  return [];
}

function searchDoc(base: Omit<SearchDoc, 'text' | 'id' | 'section' | 'href'>, id: string, section: string, href: string, parts: unknown[]): SearchDoc {
  return { ...base, id, section, href, text: plainText(stringsOf(parts).join(' ')) };
}

/** A lesson, one document per page section, each linking to its anchor. */
export function lessonSearchDocs(lesson: Lesson): SearchDoc[] {
  const href = `/learn/${lesson.module}/${lesson.id}`;
  const base = { kind: 'Lessons' as const, title: `${lesson.number} ${lesson.title}` };
  const at = (anchor: string, section: string, parts: unknown[]) => searchDoc(base, `lesson:${lesson.id}#${anchor}`, section, anchor ? `${href}#${anchor}` : href, parts);
  const docs = [at('', 'Overview', [lesson.idea, lesson.outcomes]), at('analogy', 'The analogy', [lesson.analogy])];
  if (isWorked(lesson)) {
    docs.push(...lesson.workedExamples.map((w, i) => at(`worked-${i}`, w.title, [w.intro, w.blocks])), at('try-it', 'Try it', [lesson.tryIt ?? '', lesson.tryItBlocks ?? []]));
  } else {
    docs.push(
      at('pain', 'The pain', [lesson.pain]),
      at('idea', 'The idea, step by step', [lesson.steps]),
      at('code', 'The code', [lesson.example]),
      at('before-after', 'Before and after', [lesson.beforeAfter]),
      at('try-it', 'Try it', [lesson.tryIt, lesson.tryItBlocks ?? []]),
      at('when', 'When to use it, and when not', [lesson.whenToUse]),
      at('jdk', 'In the JDK and real code', [lesson.inTheJdk]),
    );
  }
  docs.push(
    at('interview', 'In the interview', [lesson.interview]),
    at('mistakes', 'Common mistakes', [lesson.mistakes]),
    at('check', 'Check yourself', [lesson.quiz]),
    at('takeaways', 'Key takeaways', [lesson.takeaways]),
    at('deeper', 'Go deeper', [lesson.deeper ?? []]),
  );
  return docs.filter((d) => d.text.length > 0);
}

/** A problem: its prompt and clarifying questions, then each walkthrough section by its anchor. */
export function problemSearchDocs(problem: Problem): SearchDoc[] {
  const base = { kind: 'Problems' as const, title: `${problem.number} ${problem.title}` };
  const w = problem.walkthrough;
  const page = `/problems/${problem.id}`;
  const walk = (anchor: string, section: string, parts: unknown[]) => searchDoc(base, `problem:${problem.id}#${anchor}`, section, `${page}?view=walkthrough#${anchor}`, parts);
  const docs = [
    searchDoc(base, `problem:${problem.id}`, 'The prompt and the parts', page, [problem.prompt, problem.parts.map((p) => [p.requirement, p.brief])]),
    searchDoc(base, `problem:${problem.id}#ask`, 'Ask the interviewer', `${page}#ask`, [problem.askTheInterviewer]),
    walk('w-requirements', 'Requirements', [w.requirements]),
    walk('w-api', 'Use cases and the API', [w.useCases, w.api]),
    walk('w-entities', 'Entities and relationships', [w.entities]),
    walk('w-patterns', 'Patterns', [w.patternsUsed, w.patternsNotUsed]),
    walk('w-flow', 'How it runs', [w.sequence, w.states ?? []]),
    walk('w-solution', 'The full solution', [w.solutionNotes ?? {}]),
    walk('w-concurrency', 'Concurrency', [w.concurrency]),
    walk('w-edges', 'Edge cases and validation', [w.edgeCases]),
    walk('w-tests', 'Tests', [w.testsExplained]),
    walk('w-extensions', 'Extensions and follow-ups', [w.extensions, problem.followUps]),
    walk('w-cost', 'Cost of the core operations', [w.complexity]),
    walk('w-mistakes', 'Common mistakes', [w.mistakes]),
    walk('w-levels', 'What each level shows', [w.levelSignals]),
  ];
  return docs.filter((d) => d.text.length > 0);
}

export function patternSearchDocs(pattern: PatternEntry): SearchDoc[] {
  return [searchDoc({ kind: 'Patterns', title: pattern.name }, `pattern:${pattern.id}`, 'The catalog entry', `/patterns/${pattern.id}`, [pattern.intent, pattern.analogy, pattern.useWhen, pattern.avoidWhen, pattern.inTheJdk, pattern.lookAlikes])];
}

/** An exercise's brief only: its hints and solution notes would give the answer away. */
export function exerciseSearchDocs(exercise: Exercise): SearchDoc[] {
  return [searchDoc({ kind: 'Exercises', title: exercise.title }, `exercise:${exercise.id}`, 'The brief', `/workspace/${exercise.id}`, [exercise.brief])];
}

export function referenceSearchDocs(sheet: ReferenceSheet): SearchDoc[] {
  return sheet.sections.map((s, i) => searchDoc({ kind: 'Cheat sheets', title: sheet.title }, `sheet:${sheet.id}#${i}`, s.title, `/reference/${sheet.id}#sheet-section-${i}`, [s.title, s.blocks]));
}
