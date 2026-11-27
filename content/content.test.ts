/**
 * The definition of done (spec section 18), enforced in CI. Every built lesson, exercise and
 * glossary entry is checked here; a failure names the content and the rule it breaks.
 * Run one lesson with: npx vitest run content -t "lesson 1.6"
 */
import { describe, expect, it } from 'vitest';
import type {
  Block,
  DecisionLeaf,
  DecisionNode,
  DependencyGraphPreset,
  Exercise,
  Lesson,
  MethodDispatchPreset,
  ObjectMemoryPreset,
  PatternScenePreset,
  Problem,
  ReferenceSheet,
  StateSpec,
  ThreadTimelinePreset,
  UmlDiagram,
  Question,
  UmlBuilderTask,
} from './types';
import { isWorked } from './types';
import { loadAllContent } from './all';
import metaJson from './generated/content-meta.json';
import flashcardsJson from './generated/flashcards.json';
import practiceData from './generated/practice.json';
import { exerciseMeta, flashcardDeck, lessonMeta, problemMeta, referenceMeta, sequenceStep, type ContentMeta, type SequenceDrill } from './meta-build';
import { checkUmlBuilder } from '../apps/web/src/components/umlBuilder/checker';
import { estimateTextWidth } from '../apps/web/src/components/diagram/measure';
import { layoutDiagram, layoutIssues } from '../apps/web/src/components/diagram/umlLayout';
import { layoutState, stateLayoutIssues } from '../apps/web/src/components/diagram/stateLayout';
import { CONCURRENCY_SCENES, PATTERN_ANIMATIONS, checkScene, isSceneId } from '../apps/web/src/components/visualizers/scene';
import { TIMELINES, checkTimeline, isTimelineId } from '../apps/web/src/components/visualizers/timeline';
import { PATTERN_CATALOG } from './pattern-catalog';
import { curriculum, outlineById } from './curriculum';
import { findTerm, glossary } from './glossary';
import { countTouched, javaBundle, missingJava, snippet } from './java';
import { placementQuiz } from './placement';
import { problemOutline } from './problems/outline';
import { DESIGN_TECHNIQUES, RUBRIC_AREAS } from './problems/rubric';
import { FRAMEWORK_PHASES, MOCK_STYLES } from './problems/framework';
import { ROUND_STYLES } from './problems/roundStyles';

const content = await loadAllContent();
const { lessons, exercises, drills: umlDrills, patterns, problems } = content;
const practiceJson = practiceData as { sequences: SequenceDrill[] };

/**
 * Spec section 6 gives these two lessons a quiz in place of a Java exercise ("Match problems to
 * pattern families (quiz)" and "Scenario quiz: pick a pattern and justify it"). Their Try it
 * section holds that quiz.
 */
const QUIZ_EXERCISE_LESSONS = new Set(['design-patterns-intro', 'choosing-patterns']);
const umlTasks = () => content.umlTasks;

const AVOID = ['delve', 'robust', 'leverage', 'seamless', 'cutting-edge', "it's important to note", 'in conclusion', 'unlock your potential', 'supercharge', 'level up', 'lorem ipsum', 'coming soon', 'todo'];

/** Acronyms that must be spelled out somewhere in a lesson that uses them. */
const ACRONYMS: Record<string, string> = {
  JDK: 'Java Development Kit',
  JVM: 'Java Virtual Machine',
  UML: 'Unified Modeling Language',
  LLD: 'low-level design',
  HLD: 'high-level design',
  OOD: 'object-oriented design',
  OCP: 'Open/Closed Principle',
  SRP: 'Single Responsibility Principle',
  API: 'application programming interface',
  IDE: 'integrated development environment',
  GRASP: 'General Responsibility Assignment Software Patterns',
  CRC: 'Class-Responsibility-Collaborator',
  CQS: 'command-query separation',
  PECS: 'Producer Extends, Consumer Super',
};

const VISUALIZERS = new Set([
  'object-memory',
  'hashmap-buckets',
  'strategy-swap',
  'method-dispatch',
  'dependency-graph',
  ...[...PATTERN_ANIMATIONS, ...CONCURRENCY_SCENES, ...TIMELINES].map((a) => a.id),
]);

function mentions(text: string, phrase: string): boolean {
  const escaped = phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`(^|[^a-z])${escaped}([^a-z]|$)`).test(text);
}

function allBlocks(lesson: Lesson): Block[] {
  const deeper = (lesson.deeper ?? []).flatMap((d) => d.blocks);
  if (isWorked(lesson)) return [...lesson.workedExamples.flatMap((w) => w.blocks), ...(lesson.tryItBlocks ?? []), ...deeper];
  return [...lesson.steps.flatMap((s) => [s.diagram]), ...(lesson.tryItBlocks ?? []), ...deeper];
}

function blockText(block: Block): string[] {
  switch (block.kind) {
    case 'prose':
    case 'callout':
      return [block.md];
    case 'uml':
    case 'sequence':
    case 'state':
    case 'umlCode':
      return [block.caption];
    case 'table':
      return [block.caption ?? '', ...block.rows.flat()];
    case 'code':
      return [block.caption ?? ''];
    case 'decision':
      return [block.caption ?? ''];
    case 'umlBuilder':
      return [block.task.prompt, ...Object.values(block.task.hints ?? {})];
    case 'quickCheck':
      return [block.question.prompt];
    case 'askInterviewer':
      return [block.title, block.prompt, ...block.questions.flatMap((q) => [q.q, q.answer, q.why])];
    case 'timeBudget':
      return [block.title, block.caption ?? '', ...block.phases.flatMap((p) => [p.name, p.prompt])];
    case 'cards':
      return [block.title, ...block.cards.flatMap((c) => [c.front, c.back])];
    case 'quickRef':
      return block.entries.flatMap((e) => [e.feature, e.note ?? '']);
    case 'visualizer':
      // Scene and timeline captions are prose the learner reads, step by step.
      if (isSceneId(block.id) && block.preset) return [block.caption ?? '', ...(block.preset as PatternScenePreset).steps.map((s) => s.caption)];
      if (isTimelineId(block.id) && block.preset) return [block.caption ?? '', ...(block.preset as ThreadTimelinePreset).steps.map((s) => s.caption)];
      return [block.caption ?? ''];
    default:
      return [];
  }
}

/** Every piece of prose a lesson shows, for word, glossary and acronym checks. */
function lessonProse(lesson: Lesson): string[] {
  const common: string[] = [
    lesson.title,
    lesson.idea,
    ...lesson.outcomes,
    lesson.analogy.body,
    lesson.interview.whenToMention,
    ...lesson.interview.sayItLikeThis,
    ...lesson.interview.followUps.flatMap((f): string[] => [f.q, f.a]),
    ...lesson.interview.redFlags,
    ...lesson.mistakes,
    ...lesson.quiz.flatMap((q): string[] => {
      if (q.kind === 'single' || q.kind === 'multi') return [q.prompt, ...q.options.flatMap((o) => [o.text, o.why])];
      if (q.kind === 'predictOutput') return [q.prompt, q.why, ...q.distractorWhy];
      if (q.kind === 'order') return [q.prompt, q.why, ...q.items];
      if (q.kind === 'spotLines') return [q.prompt, ...Object.values(q.why)];
      return [];
    }),
    ...lesson.takeaways,
    ...(lesson.deeper ?? []).map((d) => d.title),
    ...lesson.flashcards.flatMap((f): string[] => [f.front, f.back]),
    ...allBlocks(lesson).flatMap(blockText),
  ];
  if (isWorked(lesson)) {
    return [...common, ...lesson.workedExamples.flatMap((w): string[] => [w.title, w.intro]), lesson.tryIt ?? ''];
  }
  return [
    ...common,
    lesson.pain.story,
    lesson.pain.changeRequest,
    ...lesson.pain.hurts,
    ...lesson.steps.flatMap((s): string[] => [s.title, s.md, s.callout?.md ?? '']),
    lesson.example.intro,
    ...(lesson.example.notes ?? []).map((n): string => n.md),
    lesson.beforeAfter.intro,
    lesson.beforeAfter.summary,
    lesson.tryIt,
    ...lesson.whenToUse.useWhen,
    ...lesson.whenToUse.avoidWhen,
    ...lesson.whenToUse.costs,
    ...lesson.whenToUse.alternatives,
    ...lesson.inTheJdk.flatMap((j): string[] => [j.api, j.explanation]),
  ];
}

/** Paragraph-level Markdown, where the four-sentence limit applies. */
function paragraphs(lesson: Lesson): string[] {
  const blocks = allBlocks(lesson).flatMap((b) => (b.kind === 'prose' || b.kind === 'callout' ? [b.md] : []));
  const own = isWorked(lesson)
    ? [lesson.analogy.body, ...lesson.workedExamples.map((w) => w.intro), lesson.tryIt ?? '', lesson.interview.whenToMention]
    : [lesson.pain.story, lesson.analogy.body, ...lesson.steps.map((s) => s.md), lesson.example.intro, lesson.beforeAfter.intro, lesson.beforeAfter.summary, lesson.tryIt, lesson.interview.whenToMention];
  return [...own, ...blocks].flatMap((text) => text.split(/\n\s*\n/)).filter((p) => p.trim() && !/^\s*(-|\d+\.)\s/.test(p));
}

function sentenceCount(paragraph: string): number {
  const withoutCode = paragraph.replace(/`[^`]*`/g, 'code').replace(/\be\.g\.|\bi\.e\.|\bvs\.|\betc\./g, 'x');
  return withoutCode.split(/(?<=[.!?])["”)]?\s+(?=[A-Z0-9"“`*[])/).filter((s) => s.trim().length > 0).length;
}

function glossaryRefs(text: string): string[] {
  return [...text.matchAll(/\[\[([^\]|]+)(?:\|[^\]]+)?\]\]/g)].map((m) => m[1] ?? '');
}

function testMethods(source: string): { annotated: number; tests: number } {
  return {
    tests: (source.match(/@(Test|RepeatedTest|ParameterizedTest)\b/g) ?? []).length,
    // A display name may contain escaped characters, such as \" around a quoted word.
    annotated: (source.match(/@(Test|RepeatedTest\([^)]*\)|ParameterizedTest[^\n]*)\s*\n\s*@DisplayName\("(?:[^"\\\n]|\\.)+"\)/g) ?? []).length,
  };
}

function checkUml(diagram: UmlDiagram, where: string) {
  const ids = new Set(diagram.classes.map((c) => c.id));
  for (const r of diagram.relations) {
    expect(ids.has(r.from), `${where}: relation ${r.id} starts at unknown class ${r.from}`).toBe(true);
    expect(ids.has(r.to), `${where}: relation ${r.id} ends at unknown class ${r.to}`).toBe(true);
  }
  const relationIds = new Set(diagram.relations.map((r) => r.id));
  for (const stage of diagram.stages ?? []) {
    for (const id of [...stage.add, ...(stage.focus ?? [])]) {
      expect(ids.has(id) || relationIds.has(id), `${where}: stage "${stage.caption}" names unknown id ${id}`).toBe(true);
    }
  }
}

/**
 * What a reader would see as broken in a class diagram, in either member style: cards on top of
 * each other, a label under a card, an arrow across a card. Laid out with the same engine the app
 * uses, with estimated text widths.
 */
function layoutProblems(diagram: UmlDiagram): string[] {
  return (['uml', 'java'] as const).flatMap((style) =>
    layoutIssues(layoutDiagram(diagram, style, estimateTextWidth), estimateTextWidth).map((issue) => `${style} style: ${issue}`),
  );
}

/** The same for a state diagram: states on top of each other, a label on a state or another label, an arrow across a state. */
function stateLayoutProblems(spec: StateSpec): string[] {
  return stateLayoutIssues(spec, layoutState(spec, estimateTextWidth), estimateTextWidth);
}

function checkDecision(node: DecisionNode | DecisionLeaf, where: string) {
  if ('recommendation' in node) {
    expect(node.recommendation.length, `${where}: leaf ${node.id} needs a recommendation`).toBeGreaterThan(0);
    expect(node.reason.length, `${where}: leaf ${node.id} needs a reason`).toBeGreaterThan(0);
    return;
  }
  expect(node.options.length, `${where}: node ${node.id} needs at least two options`).toBeGreaterThanOrEqual(2);
  for (const option of node.options) checkDecision(option.next, where);
}

function checkPreset(block: Extract<Block, { kind: 'visualizer' }>, where: string) {
  expect(VISUALIZERS.has(block.id), `${where}: unknown visualizer ${block.id}`).toBe(true);
  if (isSceneId(block.id)) {
    expect(block.preset, `${where}: a pattern animation needs its scene as the preset`).toBeDefined();
    if (block.preset) expect(checkScene(block.preset as PatternScenePreset), `${where}: scene problems`).toEqual([]);
  }
  if (isTimelineId(block.id)) {
    expect(block.preset, `${where}: a thread timeline needs its timeline as the preset`).toBeDefined();
    if (block.preset) expect(checkTimeline(block.preset as ThreadTimelinePreset), `${where}: timeline problems`).toEqual([]);
  }
  if (block.id === 'object-memory' && block.preset) {
    const p = block.preset as ObjectMemoryPreset;
    for (const step of p.steps) {
      expect(step.line, `${where}: step line out of range`).toBeLessThan(p.code.length);
      const vars = new Set(step.stack.map((v) => v.name));
      const heap = new Set(step.heap.map((h) => h.id));
      for (const v of step.stack) if (v.value.kind === 'ref') expect(heap.has(v.value.to), `${where}: ${v.name} points at missing ${v.value.to}`).toBe(true);
      if (step.compare) {
        expect(vars.has(step.compare.left), `${where}: compare uses unknown ${step.compare.left}`).toBe(true);
        expect(vars.has(step.compare.right), `${where}: compare uses unknown ${step.compare.right}`).toBe(true);
      }
    }
  }
  if (block.id === 'method-dispatch' && block.preset) {
    const p = block.preset as MethodDispatchPreset;
    const byName = new Map(p.classes.map((c) => [c.name, c]));
    const ancestors = (name: string): string[] => {
      const c = byName.get(name);
      return c ? [name, ...(c.parent ? ancestors(c.parent) : [])] : [name];
    };
    for (const step of p.steps) {
      expect(byName.has(step.staticType), `${where}: unknown static type ${step.staticType}`).toBe(true);
      expect(byName.has(step.runtimeType), `${where}: unknown runtime type ${step.runtimeType}`).toBe(true);
      expect(ancestors(step.runtimeType), `${where}: ${step.runtimeType} must be a subtype of ${step.staticType}`).toContain(step.staticType);
      expect(ancestors(step.runtimeType), `${where}: ${step.runTime} must be ${step.runtimeType} or one of its parents`).toContain(step.runTime);
      expect(byName.get(step.runTime)?.methods, `${where}: ${step.runTime} must declare ${step.compileTime}`).toContain(step.compileTime);
    }
  }
  if (block.id === 'dependency-graph' && block.preset) {
    const p = block.preset as DependencyGraphPreset;
    expect(p.versions.length, `${where}: a dependency graph needs at least two versions`).toBeGreaterThanOrEqual(2);
    for (const v of p.versions) expect(v.files.length, `${where}: version ${v.label} has no files`).toBeGreaterThan(0);
  }
}

/** A UML builder drill: a valid target, hints that point at it, and a model answer the checker accepts. */
function checkBuilderTask(task: UmlBuilderTask, where: string) {
  checkUml(task.target, where);
  const ids = new Set([...task.target.classes.map((c) => c.id), ...task.target.relations.map((r) => r.id)]);
  for (const id of Object.keys(task.hints ?? {})) expect(ids.has(id), `${where}: hint for unknown class or relation ${id}`).toBe(true);
  const names = task.target.classes.map((c) => c.name.toLowerCase());
  expect(new Set(names).size, `${where}: two target classes share a name, so the checker cannot tell them apart`).toBe(names.length);
  const palette = task.palette ?? [];
  expect(new Set(palette).size, `${where}: the palette repeats a name`).toBe(palette.length);
  const result = checkUmlBuilder(task, task.target);
  expect(result.issues.map((i) => i.message), `${where}: the model answer does not pass its own check`).toEqual([]);
  expect(result.complete).toBe(true);
}

/** A question inside a quick-check block: the same rules as quiz questions. */
function checkQuestion(q: Question, where: string) {
  if (q.kind === 'single' || q.kind === 'multi') {
    expect(q.options.some((o) => o.correct), `${where}: no correct option`).toBe(true);
    for (const o of q.options) expect(o.why.length, `${where}: explain every option`).toBeGreaterThan(0);
  }
  if (q.kind === 'predictOutput') {
    const output = snippet(q.snippetId).stdout;
    expect(output, `${where}: snippet ${q.snippetId} has no captured output`).toBeTruthy();
    expect(q.distractors, `${where}: a distractor equals the output`).not.toContain(output?.replace(/\n$/, ''));
    expect(q.distractorWhy).toHaveLength(q.distractors.length);
  }
  if (q.kind === 'spotLines') {
    const lineCount = q.file.source.split('\n').length;
    expect(q.answerLines.length, `${where}: no answer lines`).toBeGreaterThan(0);
    for (const line of q.answerLines) {
      expect(line, `${where}: line ${line} is past the end of the file`).toBeLessThanOrEqual(lineCount);
      expect(q.why[line], `${where}: spot-the-line ${line} needs an explanation`).toBeTruthy();
    }
  }
}

function checkBlock(block: Block, where: string) {
  switch (block.kind) {
    case 'uml':
      checkUml(block.diagram, where);
      break;
    case 'umlCode': {
      checkUml(block.diagram, where);
      expect(block.files.length, `${where}: the UML-to-code linker needs files`).toBeGreaterThan(0);
      const sources = block.files.map((f) => f.source).join('\n');
      for (const r of block.diagram.relations) {
        if (r.field) expect(mentions(sources, r.field), `${where}: field ${r.field} of relation ${r.id} is not in the code`).toBe(true);
        if (r.reverseField) expect(mentions(sources, r.reverseField), `${where}: reverse field ${r.reverseField} of relation ${r.id} is not in the code`).toBe(true);
      }
      break;
    }
    case 'umlBuilder':
      checkBuilderTask(block.task, where);
      break;
    case 'decision':
      checkDecision(block.tree, where);
      break;
    case 'quickCheck':
      checkQuestion(block.question, where);
      break;
    case 'visualizer':
      checkPreset(block, where);
      break;
    case 'code':
      expect(block.files.length, `${where}: empty code block`).toBeGreaterThan(0);
      break;
    case 'askInterviewer': {
      expect(block.questions.length, `${where}: an "Ask the interviewer" drill offers 6–14 questions`).toBeGreaterThanOrEqual(6);
      expect(block.questions.length, `${where}: an "Ask the interviewer" drill offers 6–14 questions`).toBeLessThanOrEqual(14);
      checkAskList(block.questions, where, 1);
      break;
    }
    case 'timeBudget': {
      expect(block.phases.length, `${where}: a time budget needs at least five phases`).toBeGreaterThanOrEqual(5);
      for (const length of [45, 60, 90] as const) {
        const total = block.phases.reduce((n, p) => n + p.minutes[length], 0);
        expect(total, `${where}: the ${length}-minute budget adds up to ${total}`).toBe(length);
      }
      for (const p of block.phases) expect(p.prompt.length, `${where}: phase ${p.name} needs an interviewer prompt`).toBeGreaterThan(0);
      break;
    }
    case 'cards':
      expect(block.cards.length, `${where}: a card drill needs at least four cards`).toBeGreaterThanOrEqual(4);
      for (const c of block.cards) expect(c.front.trim() && c.back.trim(), `${where}: a card needs a front and a back`).toBeTruthy();
      break;
    case 'quickRef': {
      expect(block.entries.length, `${where}: a quick reference block needs entries`).toBeGreaterThan(0);
      expect(block.source.length, `${where}: the examples need the verified program they come from`).toBeGreaterThan(0);
      const lines = new Set(block.source.flatMap((f) => f.source.split('\n').map((l) => l.trim())));
      for (const e of block.entries) {
        expect(JAVA_RELEASES.has(e.since), `${where}: ${e.feature} has since ${e.since}, not a Java release`).toBe(true);
        expect(lines.has(e.example.trim()), `${where}: the example for ${e.feature} is not a line of its source: ${e.example}`).toBe(true);
        if (e.lessonId) expect(outlineById.has(e.lessonId), `${where}: ${e.feature} links unknown lesson ${e.lessonId}`).toBe(true);
      }
      break;
    }
    default:
      break;
  }
}

/** `javac --release` numbers: 1 stands for Java 1.x, then 5 up to 21, the newest release the app mentions. */
const JAVA_RELEASES = new Set([1, ...Array.from({ length: 17 }, (_, i) => i + 5)]);

/** Clarifying questions: unique, each answered and explained, with must-ask and irrelevant ones in the mix. */
function checkAskList(questions: { q: string; answer: string; importance: string; why: string }[], where: string, minMustAsk: number) {
  expect(new Set(questions.map((q) => q.q)).size, `${where}: a question appears twice`).toBe(questions.length);
  for (const q of questions) {
    expect(q.answer.trim().length, `${where}: "${q.q}" needs the interviewer's answer`).toBeGreaterThan(0);
    expect(q.why.trim().length, `${where}: "${q.q}" needs the reason for its rating`).toBeGreaterThan(0);
  }
  const count = (importance: string) => questions.filter((q) => q.importance === importance).length;
  expect(count('mustAsk'), `${where}: at least ${minMustAsk} must-ask questions`).toBeGreaterThanOrEqual(minMustAsk);
  expect(count('irrelevant'), `${where}: include at least one irrelevant question, so picking is a real choice`).toBeGreaterThanOrEqual(1);
}

describe.each(lessons.map((l) => [l.number, l] as const))('lesson %s', (_number, lesson) => {
  it('sits in the curriculum outline, with valid prerequisites and related lessons', () => {
    expect(outlineById.get(lesson.id)?.module).toBe(lesson.module);
    expect(outlineById.get(lesson.id)?.number).toBe(lesson.number);
    for (const id of [...lesson.prerequisites, ...lesson.related]) expect(outlineById.has(id), `unknown lesson id ${id}`).toBe(true);
  });

  it('reads in 10–15 minutes, with 2–3 outcomes', () => {
    expect(lesson.minutes).toBeGreaterThanOrEqual(10);
    expect(lesson.minutes).toBeLessThanOrEqual(15);
    expect(lesson.outcomes.length).toBeGreaterThanOrEqual(2);
    expect(lesson.outcomes.length).toBeLessThanOrEqual(3);
  });

  it('uses the format its module calls for', () => {
    const worked = lesson.module === 'm0' || lesson.module === 'm10';
    expect(isWorked(lesson), worked ? 'Modules 0 and 10 use worked examples' : 'this module uses the fifteen-part format').toBe(worked);
  });

  it('has the diagrams and runnable Java the definition of done asks for', () => {
    const blocks = allBlocks(lesson);
    if (isWorked(lesson)) {
      expect(lesson.workedExamples.length).toBeGreaterThanOrEqual(2);
      expect(lesson.workedExamples.length).toBeLessThanOrEqual(4);
      expect(blocks.some((b) => ['uml', 'sequence', 'state', 'visualizer', 'umlCode', 'decision'].includes(b.kind)), 'at least one diagram').toBe(true);
      expect(blocks.some((b) => b.kind === 'code' || b.kind === 'umlCode'), 'at least one Java code block').toBe(true);
      return;
    }
    expect(lesson.pain.code.length).toBeGreaterThan(0);
    expect(lesson.pain.changeRequest.length).toBeGreaterThan(0);
    expect(lesson.pain.hurts.length).toBeGreaterThan(0);
    expect(lesson.steps.length).toBeGreaterThanOrEqual(3);
    expect(lesson.steps.length).toBeLessThanOrEqual(6);
    const kinds = lesson.steps.map((s) => s.diagram.kind);
    expect(kinds.some((k) => k === 'uml' || k === 'umlCode'), 'a UML diagram among the steps').toBe(true);
    expect(kinds.some((k) => k === 'sequence' || k === 'visualizer' || k === 'state'), 'a runtime animation among the steps').toBe(true);
  });

  it('has valid diagrams, drills and visualizer presets', () => {
    allBlocks(lesson).forEach((block, i) => checkBlock(block, `${lesson.number} block ${i + 1} (${block.kind})`));
    for (const id of lesson.visualizerIds) expect(VISUALIZERS.has(id), `unknown visualizer ${id}`).toBe(true);
  });

  it('has a complete example that ran in CI, with line notes on real lines', () => {
    if (isWorked(lesson)) return;
    expect(lesson.example.output, 'example output was not captured; verify the content, then npm run content').toBeTruthy();
    for (const [key, note] of Object.entries(lesson.example.lineNotes)) {
      const index = key.lastIndexOf(':');
      const file = lesson.example.files.find((f) => f.path === key.slice(0, index));
      expect(file, `line note ${key} names a missing file`).toBeDefined();
      const line = Number(key.slice(index + 1));
      const text = file?.source.split('\n')[line - 1];
      expect(text?.trim(), `line note ${key} points at a blank or missing line`).toBeTruthy();
      expect(note.length).toBeGreaterThan(0);
    }
  });

  it('counts the files each version of the change touched, from the real snapshots', () => {
    if (isWorked(lesson)) return;
    const ba = lesson.beforeAfter;
    expect(ba.filesTouched.before).toBe(countTouched(ba.before, ba.beforeChanged));
    expect(ba.filesTouched.after).toBe(countTouched(ba.after, ba.afterChanged));
    expect(ba.filesTouched.after, 'the improved design should need fewer edits').toBeLessThan(ba.filesTouched.before);
  });

  it('links an exercise that belongs to it', () => {
    if (!lesson.exerciseId) {
      if (QUIZ_EXERCISE_LESSONS.has(lesson.id) && !isWorked(lesson)) {
        const checks = (lesson.tryItBlocks ?? []).filter((b) => b.kind === 'quickCheck');
        expect(checks.length, 'this lesson’s exercise is a quiz: put at least five quick checks in Try it').toBeGreaterThanOrEqual(5);
        return;
      }
      expect(isWorked(lesson), 'only worked lessons, and the two quiz lessons of Modules 5 and 7, may skip the exercise').toBe(true);
      return;
    }
    const exercise = exercises.find((e) => e.id === lesson.exerciseId);
    expect(exercise, `exercise ${lesson.exerciseId} is not registered`).toBeDefined();
    expect(exercise?.lessonId).toBe(lesson.id);
  });

  it('has a full interview section', () => {
    expect(lesson.interview.followUps).toHaveLength(3);
    expect(lesson.interview.sayItLikeThis.length).toBeGreaterThan(0);
    expect(lesson.interview.redFlags.length).toBeGreaterThan(0);
    if (!isWorked(lesson)) expect(lesson.inTheJdk.length).toBeGreaterThan(0);
  });

  it('has 3–5 mistakes and exactly three takeaways', () => {
    expect(lesson.mistakes.length).toBeGreaterThanOrEqual(3);
    expect(lesson.mistakes.length).toBeLessThanOrEqual(5);
    expect(lesson.takeaways).toHaveLength(3);
  });

  it('has 4–6 quiz questions, at least one predict-the-output, every option explained', () => {
    expect(lesson.quiz.length).toBeGreaterThanOrEqual(4);
    expect(lesson.quiz.length).toBeLessThanOrEqual(6);
    expect(lesson.quiz.some((q) => q.kind === 'predictOutput')).toBe(true);
    const ids = new Set<string>();
    for (const q of lesson.quiz) {
      expect(ids.has(q.id), `duplicate question id ${q.id}`).toBe(false);
      ids.add(q.id);
      if (q.kind === 'single' || q.kind === 'multi') {
        expect(q.options.every((o) => o.why.length > 0)).toBe(true);
        expect(q.options.filter((o) => o.correct).length).toBeGreaterThanOrEqual(1);
        if (q.kind === 'single') expect(q.options.filter((o) => o.correct)).toHaveLength(1);
      }
      if (q.kind === 'predictOutput') {
        const output = snippet(q.snippetId).stdout;
        expect(output, `snippet ${q.snippetId} has no captured output`).toBeTruthy();
        expect(q.distractorWhy).toHaveLength(q.distractors.length);
        expect(q.distractors).not.toContain(output?.replace(/\n$/, ''));
        expect(new Set(q.distractors).size, 'distractors must differ').toBe(q.distractors.length);
      }
      if (q.kind === 'order') expect(q.items.length).toBeGreaterThanOrEqual(3);
      if (q.kind === 'spotLines') {
        const lineCount = q.file.source.split('\n').length;
        for (const line of q.answerLines) {
          expect(line).toBeLessThanOrEqual(lineCount);
          expect(q.why[line], `spot-the-line ${line} needs an explanation`).toBeTruthy();
        }
      }
    }
  });

  it('has 5–8 flashcards', () => {
    expect(lesson.flashcards.length).toBeGreaterThanOrEqual(5);
    expect(lesson.flashcards.length).toBeLessThanOrEqual(8);
  });

  it('links only glossary terms that exist', () => {
    for (const id of lesson.glossaryTerms) expect(findTerm(id), `glossary term ${id}`).toBeDefined();
    for (const text of lessonProse(lesson)) for (const ref of glossaryRefs(text)) expect(findTerm(ref), `[[${ref}]]`).toBeDefined();
  });

  it('spells out every acronym it uses', () => {
    const all = lessonProse(lesson).join(' ');
    const visible = all.replace(/\[\[[^\]]+\]\]/g, '').replace(/`[^`]*`/g, '');
    for (const [acronym, expansion] of Object.entries(ACRONYMS)) {
      if (new RegExp(`\\b${acronym}\\b`).test(visible)) {
        expect(all.toLowerCase(), `${acronym} is used but "${expansion}" never appears`).toContain(expansion.toLowerCase());
      }
    }
  });

  it('keeps paragraphs to four sentences or fewer', () => {
    for (const p of paragraphs(lesson)) expect(sentenceCount(p), p.slice(0, 90)).toBeLessThanOrEqual(4);
  });

  it('avoids the banned words and placeholders', () => {
    const all = lessonProse(lesson).join(' ').toLowerCase();
    for (const word of AVOID) expect(mentions(all, word), `"${word}"`).toBe(false);
  });
});

describe.each(exercises.map((e) => [e.id, e] as const))('exercise %s', (_id, exercise: Exercise) => {
  it('belongs to a built lesson', () => {
    expect(lessons.some((l) => l.id === exercise.lessonId), `lesson ${exercise.lessonId} is not built`).toBe(true);
  });

  it('was verified: the starter fails at least one test and the solution passes all', () => {
    const bundle = javaBundle.exercises[exercise.id];
    expect(bundle?.verified, 'verify the content, then npm run content').toBe(true);
    expect(bundle?.starterFailures ?? 0).toBeGreaterThan(0);
    expect(bundle?.solutionTests.passed).toBe(bundle?.solutionTests.total);
  });

  it('has three hints and solution notes', () => {
    expect(exercise.hints).toHaveLength(3);
    expect(exercise.solutionNotes.length).toBeGreaterThan(40);
  });

  it('names every test in plain English with @DisplayName', () => {
    for (const file of [...exercise.visibleTests, ...exercise.hiddenTests, ...exercise.designChecks]) {
      const { tests, annotated } = testMethods(file.source);
      expect(annotated, `${file.path}: every @Test needs a @DisplayName on the next line`).toBe(tests);
    }
  });

  it('keeps the files it promises not to change identical in starter and solution', () => {
    for (const path of exercise.unchangedFiles ?? []) {
      const starter = exercise.starter.find((f) => f.path === path)?.source;
      expect(starter, `${path} is missing from the starter`).toBeDefined();
      expect(exercise.solution.find((f) => f.path === path)?.source).toBe(starter);
    }
  });

  it('carries every unchanged file its exercise.json lists', () => {
    // The exercise file must pass `bundle.meta.unchangedFiles` on, or the workspace never checks them.
    expect(exercise.unchangedFiles ?? []).toEqual(javaBundle.exercises[exercise.id]?.meta.unchangedFiles ?? []);
  });

  it('repeats its concurrency tests as its exercise.json asks', () => {
    // Same trap: the workspace repeats tests only when the exercise passes `repeatRuns` on.
    const repeat = javaBundle.exercises[exercise.id]?.meta.repeat;
    expect(exercise.repeatRuns ?? 1, 'pass bundle.meta.repeat?.runs on as repeatRuns').toBe(repeat?.runs ?? 1);
    if (repeat) expect(repeat.tag, 'the workspace repeats the tests tagged "concurrency"').toBe('concurrency');
  });

  it('runs its racing tests 50 times when it is a concurrency exercise', () => {
    if (exercise.kind !== 'concurrency') return;
    // Spec section 17: concurrency tests must pass 50 of 50 runs; the verifier runs the solution that many times.
    expect(javaBundle.exercises[exercise.id]?.meta.repeat?.runs ?? 1, 'set "repeat": { "tag": "concurrency", "runs": 50 }').toBeGreaterThanOrEqual(50);
    const tagged = [...exercise.visibleTests, ...exercise.hiddenTests].some((f) => f.source.includes('@Tag("concurrency")'));
    expect(tagged, 'tag the racing tests @Tag("concurrency") so the runner repeats them').toBe(true);
  });

  it('opens a file that exists', () => {
    if (exercise.openFirst) expect(exercise.starter.some((f) => f.path === exercise.openFirst)).toBe(true);
  });
});

// ---------------------------------------------------------------------------------------------
// Problems (spec section 18, "Each problem"). Run one with: npx vitest run content -t "problem parking-lot"
// ---------------------------------------------------------------------------------------------

/** The outline says a problem's parts share state across threads. */
const CONCURRENCY_HINT = /concurren|thread|at once|two users|double|async|background|worker|blocking|lock|stress|in parallel|semaphore/i;
/** The outline names states, so the walkthrough needs a state diagram. */
const STATES_HINT = /\bstates?\b|state machine|lifecycle/i;
const PROBLEM_ACRONYMS: Record<string, string> = { ...ACRONYMS, LRU: 'least recently used', LFU: 'least frequently used', TTL: 'time to live', FIFO: 'first in, first out' };
const knownPatternNames = new Set([...PATTERN_CATALOG.map((p) => p.name), ...Object.keys(DESIGN_TECHNIQUES)]);

function displayNamesIn(files: { source: string }[]): string[] {
  return files.flatMap((f) => [...f.source.matchAll(/@DisplayName\("((?:[^"\\\n]|\\.)+)"\)/g)].map((m) => (m[1] ?? '').replace(/\\(.)/g, '$1')));
}

/** Every piece of prose a problem shows, for the word, glossary and acronym checks. */
function problemProse(p: Problem): string[] {
  const w = p.walkthrough;
  return [
    p.prompt,
    ...p.askTheInterviewer.flatMap((q) => [q.q, q.answer, q.why]),
    ...p.parts.flatMap((part) => [part.requirement, part.brief, part.solutionNotes, ...part.hints]),
    ...w.requirements.functional,
    ...w.requirements.nonFunctional,
    ...w.requirements.outOfScope,
    ...w.useCases,
    ...w.api.map((a) => a.description),
    ...w.entities.map((e) => e.why),
    ...(w.diagram.stages ?? []).map((s) => s.caption),
    ...[...w.patternsUsed, ...w.patternsNotUsed].map((x) => x.why),
    ...w.sequence.messages.map((m) => m.caption),
    ...Object.values(w.solutionNotes ?? {}),
    w.concurrency ?? '',
    ...w.edgeCases,
    ...w.testsExplained.map((t) => t.proves),
    ...w.extensions.flatMap((e) => [e.whatIf, e.change]),
    ...(w.complexity ?? []).map((c) => c.operation),
    ...w.mistakes,
    ...w.levelSignals.flatMap((l) => l.signals),
    ...p.followUps.flatMap((f) => [f.q, f.a]),
    ...p.rubric.map((r) => r.item),
  ];
}

/** Paragraph-level Markdown in a problem, where the four-sentence limit applies. */
function problemParagraphs(p: Problem): string[] {
  const w = p.walkthrough;
  return [
    p.prompt,
    ...p.askTheInterviewer.flatMap((q) => [q.answer, q.why]),
    ...p.parts.flatMap((part) => [part.brief, part.solutionNotes]),
    w.concurrency ?? '',
    ...w.extensions.map((e) => e.change),
    ...p.followUps.map((f) => f.a),
  ]
    .flatMap((text) => text.split(/\n\s*\n/))
    .filter((para) => para.trim() && !/^\s*(-|\d+\.)\s/.test(para));
}

const racingTests = (part: Problem['parts'][number]) => [...part.visibleTests, ...part.hiddenTests].some((f) => f.source.includes('@Tag("concurrency")'));

describe.each(problems.map((p) => [p.id, p] as const))('problem %s', (_id, problem: Problem) => {
  const outline = problemOutline.find((o) => o.id === problem.id);
  const w = problem.walkthrough;
  const last = problem.parts[problem.parts.length - 1];
  const outlineText = outline ? `${outline.concepts} ${outline.parts}` : '';
  const concurrent = CONCURRENCY_HINT.test(outlineText);
  const stateful = STATES_HINT.test(outlineText);

  it('matches its line in the bank outline', () => {
    expect(outline, `${problem.id} is not in content/problems/outline.ts`).toBeDefined();
    if (!outline) return;
    expect({ number: problem.number, title: problem.title, tier: problem.tier, flagship: problem.flagship ?? false, styles: problem.styles, minutes: problem.minutes }).toEqual({
      number: outline.number,
      title: outline.title,
      tier: outline.tier,
      flagship: outline.flagship,
      styles: outline.styles,
      minutes: outline.minutes,
    });
    expect(problem.parts.length, 'one part for each of P1, P2 and P3 in the outline').toBe((outline.parts.match(/P\d:/g) ?? []).length);
  });

  it('opens with a short, vague prompt and 10–14 clarifying questions', () => {
    expect(problem.prompt.split(/\s+/).length, 'the prompt is short: 60 words or fewer').toBeLessThanOrEqual(60);
    expect(problem.askTheInterviewer.length).toBeGreaterThanOrEqual(10);
    expect(problem.askTheInterviewer.length).toBeLessThanOrEqual(14);
    checkAskList(problem.askTheInterviewer, problem.id, 3);
    expect(problem.askTheInterviewer.filter((q) => q.importance === 'useful').length, 'at least two useful questions').toBeGreaterThanOrEqual(2);
  });

  it('has two or three parts in order, each with a requirement, brief, hints, notes and diagram stage', () => {
    expect(problem.parts.length).toBeGreaterThanOrEqual(2);
    expect(problem.parts.length).toBeLessThanOrEqual(3);
    problem.parts.forEach((part, i) => {
      const where = `${problem.id} ${part.id}`;
      expect(part.id).toBe(`P${i + 1}`);
      expect(part.exerciseId).toBe(`${problem.id}-p${i + 1}`);
      expect(part.requirement, `${where}: start the requirement with "Part ${i + 1}: "`).toMatch(new RegExp(`^Part ${i + 1}: `));
      expect(part.brief.length, `${where}: the brief says exactly what to build`).toBeGreaterThan(80);
      expect(part.hints).toHaveLength(3);
      for (const h of part.hints) expect(h.length, `${where}: a hint needs substance`).toBeGreaterThan(20);
      expect(part.solutionNotes.length, `${where}: solution notes`).toBeGreaterThan(40);
      expect(part.diagram.classes.length, `${where}: its diagram stage has no classes`).toBeGreaterThan(0);
      if (part.openFirst) expect(part.starter.some((f) => f.path === part.openFirst), `${where}: openFirst ${part.openFirst} is not a starter file`).toBe(true);
    });
  });

  it('verifies every part: the starter fails a test and the solution passes them all', () => {
    for (const part of problem.parts) {
      const bundle = javaBundle.exercises[part.exerciseId];
      const where = `${problem.id} ${part.id} (java-content/problems/${problem.id}/p${part.id.slice(1)})`;
      expect(bundle?.verified, `${where}: verify it, then npm run content`).toBe(true);
      expect(bundle?.starterFailures ?? 0, `${where}: the starter must fail at least one test`).toBeGreaterThan(0);
      expect(bundle?.solutionTests.passed, `${where}: the solution must pass every test`).toBe(bundle?.solutionTests.total);
      expect(part.visibleTests.length, `${where}: visible tests`).toBeGreaterThan(0);
      expect(part.hiddenTests.length, `${where}: hidden tests`).toBeGreaterThan(0);
      const mainPath = `${part.mainClass.replace(/\./g, '/')}.java`;
      expect(part.solution.some((f) => f.path === mainPath), `${where}: the solution has no ${mainPath} for its demo`).toBe(true);
    }
  });

  it('names every test in plain English and repeats racing tests 50 times', () => {
    for (const part of problem.parts) {
      for (const file of [...part.visibleTests, ...part.hiddenTests, ...part.designChecks]) {
        const { tests, annotated } = testMethods(file.source);
        expect(annotated, `${problem.id} ${part.id} ${file.path}: every @Test needs a @DisplayName on the next line`).toBe(tests);
      }
      if (racingTests(part)) expect(part.repeatRuns ?? 1, `${problem.id} ${part.id}: set "repeat": { "tag": "concurrency", "runs": 50 } in exercise.json`).toBeGreaterThanOrEqual(50);
    }
    if (concurrent) expect(problem.parts.some(racingTests), 'the outline gives this problem shared state: tag its racing tests @Tag("concurrency")').toBe(true);
    expect(problem.parts.reduce((n, part) => n + part.designChecks.length, 0), 'at least one part needs design checks').toBeGreaterThan(0);
  });

  it('builds each part on the one before and keeps promised files unchanged', () => {
    problem.parts.forEach((part, i) => {
      for (const path of part.unchangedFiles ?? []) {
        const starter = part.starter.find((f) => f.path === path)?.source;
        expect(starter, `${part.id}: unchanged file ${path} is missing from the starter`).toBeDefined();
        expect(part.solution.find((f) => f.path === path)?.source, `${part.id}: ${path} changed`).toBe(starter);
      }
      const previous = problem.parts[i - 1];
      if (!previous) return;
      const paths = new Set(part.starter.map((f) => f.path));
      for (const f of previous.solution) expect(paths.has(f.path), `${part.id}'s starter lacks ${f.path} from ${previous.id}'s solution, so learners can't carry their code over`).toBe(true);
    });
  });

  it('stages its class diagram one part at a time', () => {
    const stages = w.diagram.stages ?? [];
    expect(stages.length, 'one diagram stage per part').toBe(problem.parts.length);
    checkUml(w.diagram, `${problem.id} diagram`);
    const added = stages.flatMap((s) => s.add);
    for (const id of [...w.diagram.classes.map((c) => c.id), ...w.diagram.relations.map((r) => r.id)]) {
      expect(added.filter((a) => a === id).length, `${problem.id} diagram: add ${id} in exactly one stage`).toBe(1);
    }
    for (const c of w.diagram.classes) for (const m of [...c.fields, ...c.methods]) expect(m.since ?? 0, `${c.name}.${m.name}: "since" names a stage that doesn't exist`).toBeLessThan(stages.length);
  });

  it('lays out its class diagram cleanly in both member styles, whole and part by part', () => {
    const whole = layoutProblems(w.diagram);
    expect(whole, `move cards (x, y) or set fromSide/toSide (CONTENT-GUIDE section 13, item 5): ${whole.join('; ')}`).toEqual([]);
    for (const part of problem.parts) {
      const issues = layoutProblems(part.diagram);
      expect(issues, `${part.id}'s diagram: ${issues.join('; ')}`).toEqual([]);
    }
  });

  it('walks through requirements, use cases, the API and the entities', () => {
    expect(w.requirements.functional.length).toBeGreaterThanOrEqual(3);
    expect(w.requirements.nonFunctional.length).toBeGreaterThanOrEqual(2);
    expect(w.requirements.outOfScope.length).toBeGreaterThanOrEqual(2);
    expect(w.useCases.length).toBeGreaterThanOrEqual(3);
    expect(w.api.length).toBeGreaterThanOrEqual(3);
    for (const a of w.api) expect(a.signature, 'an API entry is a Java signature').toMatch(/\w+\s*\(.*\)/);
    expect(w.entities.length).toBeGreaterThanOrEqual(3);
    const classNames = new Set(w.diagram.classes.map((c) => c.name));
    for (const e of w.entities) expect(classNames.has(e.name), `entity ${e.name} is not a class in the diagram`).toBe(true);
  });

  it('names the patterns it uses and skips, including every pattern the catalog links to it', () => {
    expect(w.patternsUsed.length).toBeGreaterThanOrEqual(1);
    expect(w.patternsNotUsed.length).toBeGreaterThanOrEqual(1);
    for (const p of [...w.patternsUsed, ...w.patternsNotUsed]) {
      expect(knownPatternNames.has(p.pattern), `"${p.pattern}" is neither a catalog pattern nor in DESIGN_TECHNIQUES (content/problems/rubric.ts)`).toBe(true);
    }
    const named = new Set([...w.patternsUsed, ...w.patternsNotUsed].map((p) => p.pattern));
    for (const entry of patterns) {
      if (entry.problems.includes(problem.title)) expect(named.has(entry.name), `the ${entry.name} catalog entry lists this problem: say whether it is used, and why`).toBe(true);
    }
  });

  it('draws the main flow as a sequence diagram, and its states when they matter', () => {
    const ids = new Set(w.sequence.participants.map((p) => p.id));
    expect(w.sequence.participants.length).toBeGreaterThanOrEqual(2);
    expect(w.sequence.messages.length).toBeGreaterThanOrEqual(4);
    for (const m of w.sequence.messages) expect(ids.has(m.from) && ids.has(m.to), `message "${m.label}" names an unknown participant`).toBe(true);
    if (stateful) expect(w.states, 'the outline names states: add a state diagram').toBeDefined();
    if (w.states) {
      const states = new Set(w.states.states.map((s) => s.id));
      expect(states.has(w.states.initial), 'the initial state exists').toBe(true);
      for (const t of w.states.transitions) expect(states.has(t.from) && states.has(t.to), `transition ${t.id} names an unknown state`).toBe(true);
      const issues = stateLayoutProblems(w.states);
      expect(issues, `move states (x, y), finals or initialAt, or set fromSide/toSide (CONTENT-GUIDE section 13, item 7): ${issues.join('; ')}`).toEqual([]);
    }
  });

  it('shows the full solution, its demo output and line notes on real lines', () => {
    expect(w.solution.map((f) => [f.path, f.source]), 'the walkthrough solution is the last part’s solution').toEqual(last?.solution.map((f) => [f.path, f.source]));
    expect(w.demoOutput, 'the demo printed nothing in CI').toBeTruthy();
    expect(w.demoOutput).toBe(javaBundle.exercises[last?.exerciseId ?? '']?.solutionStdout);
    expect(Object.keys(w.solutionNotes ?? {}).length, 'add line notes on the key lines').toBeGreaterThanOrEqual(3);
    for (const [key, note] of Object.entries(w.solutionNotes ?? {})) {
      const index = key.lastIndexOf(':');
      const file = w.solution.find((f) => f.path === key.slice(0, index));
      expect(file, `line note ${key} names a missing file`).toBeDefined();
      expect(file?.source.split('\n')[Number(key.slice(index + 1)) - 1]?.trim(), `line note ${key} points at a blank or missing line`).toBeTruthy();
      expect(note.length).toBeGreaterThan(0);
    }
  });

  it('covers concurrency, edge cases and what each test proves', () => {
    expect((w.concurrency ?? '').length, 'every walkthrough covers concurrency, even if only to say what would be shared').toBeGreaterThan(60);
    expect(w.edgeCases.length).toBeGreaterThanOrEqual(4);
    expect(w.testsExplained.length).toBeGreaterThanOrEqual(4);
    const names = new Set(displayNamesIn([...(last?.visibleTests ?? []), ...(last?.hiddenTests ?? []), ...(last?.designChecks ?? [])]));
    for (const t of w.testsExplained) expect(names.has(t.test), `"${t.test}" is not a @DisplayName in the last part's tests`).toBe(true);
  });

  it('shows extensions with code diffs, costs, mistakes and level signals', () => {
    expect(w.extensions.length).toBeGreaterThanOrEqual(2);
    for (const e of w.extensions) {
      expect(e.before.length > 0 && e.after.length > 0, `extension "${e.whatIf}" needs before and after code`).toBe(true);
      const before = new Map(e.before.map((f) => [f.path, f.source]));
      expect(e.after.some((f) => before.get(f.path) !== f.source), `extension "${e.whatIf}": the after code equals the before code`).toBe(true);
    }
    expect((w.complexity ?? []).length, 'list the cost of the core operations').toBeGreaterThanOrEqual(problem.styles.includes('DS') ? 3 : 2);
    expect(w.mistakes.length).toBeGreaterThanOrEqual(3);
    expect(w.levelSignals.map((l) => l.level)).toEqual(['entry', 'mid', 'senior']);
    for (const l of w.levelSignals) expect(l.signals.length, `${l.level} signals`).toBeGreaterThanOrEqual(2);
  });

  it('has five or more follow-ups and a weighted rubric linked to lessons', () => {
    expect(problem.followUps.length).toBeGreaterThanOrEqual(5);
    for (const f of problem.followUps) expect(Boolean(f.q.trim() && f.a.trim()), 'a follow-up needs a question and an answer').toBe(true);
    expect(problem.rubric.length).toBeGreaterThanOrEqual(6);
    expect(problem.rubric.length).toBeLessThanOrEqual(10);
    expect(problem.rubric.reduce((n, r) => n + r.weight, 0), 'rubric weights sum to 100').toBe(100);
    const areas = new Set(RUBRIC_AREAS.map((a) => a.id));
    for (const r of problem.rubric) {
      expect(areas.has(r.area), `unknown rubric area ${r.area}`).toBe(true);
      expect(Number.isInteger(r.weight) && r.weight > 0, `rubric item "${r.item}": weights are positive whole numbers`).toBe(true);
      expect(outlineById.has(r.lessonId), `rubric item "${r.item}" links unknown lesson ${r.lessonId}`).toBe(true);
    }
    expect(problem.rubric.some((r) => r.area === 'correctness'), 'the rubric scores correctness').toBe(true);
    if (concurrent) expect(problem.rubric.some((r) => r.area === 'threadSafety'), 'this problem has shared state: score thread safety').toBe(true);
  });

  it('follows the writing rules', () => {
    const prose = problemProse(problem);
    const all = prose.join(' ');
    for (const word of AVOID) expect(mentions(all.toLowerCase(), word), `"${word}"`).toBe(false);
    for (const ref of prose.flatMap(glossaryRefs)) expect(findTerm(ref), `[[${ref}]]`).toBeDefined();
    const visible = all.replace(/\[\[[^\]]+\]\]/g, '').replace(/`[^`]*`/g, '');
    for (const [acronym, expansion] of Object.entries(PROBLEM_ACRONYMS)) {
      if (new RegExp(`\\b${acronym}\\b`).test(visible)) expect(all.toLowerCase(), `${acronym} is used but "${expansion}" never appears`).toContain(expansion.toLowerCase());
    }
    for (const p of problemParagraphs(problem)) expect(sentenceCount(p), p.slice(0, 90)).toBeLessThanOrEqual(4);
  });
});

describe('pattern catalog', () => {
  it('has an entry for every pattern in content/pattern-catalog.ts', () => {
    const written = new Set(patterns.map((p) => p.id));
    expect(PATTERN_CATALOG.filter((c) => !written.has(c.id)).map((c) => c.id)).toEqual([]);
  });

  it('shows every named pattern and concurrency animation in a step of the lesson it belongs to', () => {
    for (const animation of [...PATTERN_ANIMATIONS, ...CONCURRENCY_SCENES, ...TIMELINES]) {
      if (!animation.lessonId) continue;
      const lesson = lessons.find((l) => l.id === animation.lessonId);
      expect(lesson, `lesson ${animation.lessonId} is not written`).toBeDefined();
      if (!lesson || isWorked(lesson)) continue;
      const shown = lesson.steps.some((s) => s.diagram.kind === 'visualizer' && s.diagram.id === animation.id);
      expect(shown, `${animation.lessonId} must show ${animation.id} in one of its steps`).toBe(true);
    }
  });
});

const catalogNames = new Set(PATTERN_CATALOG.map((p) => p.name));
const outlineTitles = new Set(problemOutline.map((p) => p.title));

describe.each(patterns.map((p) => [p.name, p] as const))('pattern %s', (_name, pattern) => {
  const item = PATTERN_CATALOG.find((c) => c.id === pattern.id);

  it('matches its line in content/pattern-catalog.ts and belongs to a written lesson', () => {
    expect(item, `${pattern.id} is not in content/pattern-catalog.ts`).toBeDefined();
    expect(pattern.name).toBe(item?.name);
    expect(pattern.family).toBe(item?.family);
    expect(pattern.lessonId).toBe(item?.lessonId);
    expect(lessons.some((l) => l.id === pattern.lessonId), `lesson ${pattern.lessonId} is not written yet`).toBe(true);
  });

  it('states its intent in one sentence and gives an analogy', () => {
    expect(sentenceCount(pattern.intent), 'the intent is one sentence').toBe(1);
    expect(pattern.analogy.trim().length).toBeGreaterThan(20);
  });

  it('shows a UML structure and a minimal Java skeleton from the bundle', () => {
    expect(pattern.diagram.classes.length).toBeGreaterThanOrEqual(2);
    expect(pattern.skeleton.length).toBeGreaterThan(0);
    expect(pattern.skeleton.length, 'a skeleton is minimal: at most five files').toBeLessThanOrEqual(5);
    for (const f of pattern.skeleton) expect(f.source.trim(), `${f.path} is empty`).not.toBe('');
  });

  it('says when to use it, when not to, and where the JDK uses it', () => {
    expect(pattern.useWhen.length).toBeGreaterThanOrEqual(2);
    expect(pattern.avoidWhen.length).toBeGreaterThanOrEqual(2);
    expect(pattern.inTheJdk.length).toBeGreaterThanOrEqual(1);
  });

  it('names catalog patterns as look-alikes, and the bank problems that use it', () => {
    expect(pattern.lookAlikes.length).toBeGreaterThanOrEqual(1);
    for (const l of pattern.lookAlikes) {
      expect(catalogNames.has(l.pattern), `look-alike "${l.pattern}" is not a pattern name in content/pattern-catalog.ts`).toBe(true);
      expect(l.pattern, 'a pattern is not its own look-alike').not.toBe(pattern.name);
    }
    for (const title of pattern.problems) expect(outlineTitles.has(title), `"${title}" is not a problem title in content/problems/outline.ts`).toBe(true);
    for (const p of problemOutline) {
      if (mentions(p.concepts, pattern.name)) expect(pattern.problems, `${p.title} names ${pattern.name} in its concepts`).toContain(p.title);
    }
  });
});

describe('glossary', () => {
  it('defines every term in 25 words or fewer, with unique ids and names', () => {
    const ids = new Set<string>();
    const names = new Set<string>();
    for (const term of glossary) {
      expect(ids.has(term.id), `duplicate id ${term.id}`).toBe(false);
      expect(names.has(term.term.toLowerCase()), `duplicate term ${term.term}`).toBe(false);
      ids.add(term.id);
      names.add(term.term.toLowerCase());
      expect(term.definition.split(/\s+/).length, term.term).toBeLessThanOrEqual(25);
    }
  });

  it('links only lessons in the curriculum', () => {
    const known = new Set(curriculum.flatMap((m) => m.lessons.map((l) => l.id)));
    for (const term of glossary) for (const id of term.lessons) expect(known.has(id), `${term.id} links ${id}`).toBe(true);
  });
});

describe('content metadata', () => {
  const meta = metaJson as unknown as ContentMeta;
  const noJava = { units: [], exercises: [] };
  const withoutJava = <T extends { java: unknown }>(item: T) => ({ ...item, java: noJava });
  const byId = <T extends { id: string }>(items: T[]) => [...items].sort((a, b) => a.id.localeCompare(b.id));

  it('matches every lesson and exercise; run "npm run content" after editing them', () => {
    expect(byId(meta.lessons).map(withoutJava)).toEqual(byId(lessons.map((l) => lessonMeta(l, content.files.get(l.id) ?? '', noJava))));
    expect(byId(meta.exercises).map(withoutJava)).toEqual(byId(exercises.map((e) => exerciseMeta(e, content.files.get(e.id) ?? '', noJava))));
    expect(flashcardsJson, 'flashcards.json is out of date').toEqual(flashcardDeck(lessons));
  });

  it('matches every reference sheet', () => {
    expect(byId(meta.references ?? []).map(withoutJava)).toEqual(byId(content.references.map((r) => referenceMeta(r, content.referenceFiles.get(r.id) ?? '', noJava))));
  });

  it('matches every problem, and loads each part’s Java with it', () => {
    expect(byId(meta.problems ?? []).map(withoutJava)).toEqual(byId(problems.map((p) => problemMeta(p, content.files.get(p.id) ?? '', noJava))));
    for (const p of meta.problems ?? []) for (const part of p.parts) expect(p.java.exercises, `${p.id} must load ${part.exerciseId}`).toContain(part.exerciseId);
  });

  it('loads each lesson with its own Java folder and each exercise with its own Java', () => {
    for (const l of meta.lessons) {
      const folder = `lessons/lesson-${l.number.replace('.', '-')}-`;
      expect(l.java.units.some((u) => u.startsWith(folder)), `${l.number} does not load ${folder}…`).toBe(true);
    }
    for (const e of meta.exercises) expect(e.java.exercises, e.id).toContain(e.id);
  });
});

describe('diagram layout', () => {
  const diagrams: (readonly [string, UmlDiagram])[] = [
    ...lessons.flatMap((l) => allBlocks(l).flatMap((b, i) => (b.kind === 'uml' || b.kind === 'umlCode' ? [[`lesson ${l.number} block ${i + 1}`, b.diagram] as const] : []))),
    ...patterns.map((p) => [`pattern ${p.name}`, p.diagram] as const),
    ...exercises.flatMap((e) => (e.diagram ? [[`exercise ${e.id}`, e.diagram] as const] : [])),
    ...umlTasks().map((t) => [`UML builder answer ${t.task.id}`, t.task.target] as const),
  ];
  it.each(diagrams)('%s lays out cleanly in both member styles', (_where, diagram) => {
    const issues = layoutProblems(diagram);
    expect(issues, issues.join('; ')).toEqual([]);
  });

  const stateDiagrams = lessons.flatMap((l) => allBlocks(l).flatMap((b, i) => (b.kind === 'state' ? [[`lesson ${l.number} block ${i + 1}`, b.spec] as const] : [])));
  it.each(stateDiagrams)('%s, a state diagram, lays out cleanly', (_where, spec) => {
    const issues = stateLayoutProblems(spec);
    expect(issues, issues.join('; ')).toEqual([]);
  });
});

describe('UML builder drills', () => {
  it('have unique ids across lessons and Practice', () => {
    const ids = umlTasks().map((t) => t.task.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it.each(umlDrills.map((d) => [d.id, d] as const))('%s is valid and its model answer scores 100%%', (id, drill) => {
    checkBuilderTask(drill, `drill ${id}`);
    expect(drill.prompt.length, `drill ${id} needs a prompt`).toBeGreaterThan(0);
  });
});

describe('quiz questions', () => {
  it('have ids unique across every lesson and the placement quiz, so mixed quizzes keep them apart', () => {
    const ids = [...lessons.flatMap((l) => l.quiz.map((q) => q.id)), ...placementQuiz.map((p) => p.question.id)];
    const repeated = ids.filter((id, i) => ids.indexOf(id) !== i);
    expect(repeated).toEqual([]);
  });
});

describe('placement quiz', () => {
  it('asks 12 questions, one per Module 1 lesson, each with a verified answer and every option explained', () => {
    expect(placementQuiz).toHaveLength(12);
    const moduleOne = new Set(curriculum.find((m) => m.id === 'm1')?.lessons.map((l) => l.id));
    expect(new Set(placementQuiz.map((q) => q.lessonId)).size).toBe(12);
    for (const { lessonId, question } of placementQuiz) {
      expect(moduleOne.has(lessonId), `${lessonId} is not a Module 1 lesson`).toBe(true);
      if (question.kind === 'predictOutput') {
        const output = snippet(question.snippetId).stdout?.replace(/\n$/, '');
        expect(output, `${question.snippetId} has no captured output`).toBeTruthy();
        for (const d of question.distractors) expect(d, `${question.id}: a distractor equals the output`).not.toBe(output);
        expect(question.distractorWhy).toHaveLength(question.distractors.length);
      } else if (question.kind === 'single' || question.kind === 'multi') {
        expect(question.options.some((o) => o.correct)).toBe(true);
        for (const o of question.options) expect(o.why.length, `${question.id}: explain every option`).toBeGreaterThan(0);
      }
    }
  });
});

/**
 * Twelve of the fourteen cheat sheets of spec section 11 are content modules (content/cheatsheets/).
 * The other two, the UML notation and the common javac errors, are app pages built from the diagram
 * engine and the compiler-error table.
 */
const CHEAT_SHEET_MODULES = [
  'solid',
  'patterns',
  'look-alike-patterns',
  'which-pattern',
  'java-collections',
  'concurrency-toolkit',
  'code-smells',
  'clarifying-questions',
  'machine-coding',
  'problem-patterns',
  'time-budgets',
  'trade-off-phrases',
];
/** Blocks a printed page can show: nothing that needs a click to make sense. */
const SHEET_BLOCKS = new Set<Block['kind']>(['prose', 'callout', 'table', 'uml', 'decision', 'code', 'quickRef']);
/** A cheat sheet stays short: its prose, tables included, stays under this many words. */
const SHEET_WORD_LIMIT = 900;

const words = (text: string) => text.split(/\s+/).filter(Boolean).length;

function sheetProse(sheet: ReferenceSheet): string[] {
  return [sheet.title, sheet.summary, ...sheet.sections.flatMap((s) => [s.title, ...s.blocks.flatMap(blockText)])];
}

describe('reference sheets', () => {
  const sheets = content.references;

  it('has the twelve cheat sheets that are content modules, and the Java quick reference', () => {
    expect(sheets.map((s) => s.id).sort()).toEqual([...CHEAT_SHEET_MODULES, 'java-quick-reference'].sort());
  });

  const cases = sheets.map((s) => [s.id, s] as const);
  if (cases.length > 0) {
    it.each(cases)('%s meets the reference sheet checks', (_id, sheet) => {
      expect(sheet.id, 'ids are lowercase words joined by dashes').toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
      expect(sheet.kind).toBe(sheet.id === 'java-quick-reference' ? 'quickRef' : 'cheatSheet');
      expect(sheet.title.trim().length).toBeGreaterThan(0);
      expect(words(sheet.summary), 'the summary is one short sentence').toBeLessThanOrEqual(30);
      expect(sheet.lessons.length, 'link the lessons the sheet condenses').toBeGreaterThan(0);
      for (const id of sheet.lessons) expect(outlineById.has(id), `unknown lesson ${id}`).toBe(true);
      expect(sheet.sections.length).toBeGreaterThan(0);
      sheet.sections.forEach((section, i) => {
        const where = `${sheet.id} section ${i + 1}`;
        expect(section.title.trim().length, `${where} needs a title`).toBeGreaterThan(0);
        expect(section.blocks.length, `${where} is empty`).toBeGreaterThan(0);
        for (const block of section.blocks) {
          expect(SHEET_BLOCKS.has(block.kind), `${where}: a ${block.kind} block does not print; use a table, list or diagram`).toBe(true);
          if (block.kind === 'quickRef') expect(sheet.kind, `${where}: quick reference rows belong in the quick reference`).toBe('quickRef');
          checkBlock(block, where);
        }
      });
      const prose = sheetProse(sheet);
      if (sheet.kind === 'cheatSheet') expect(words(prose.join(' ')), 'a cheat sheet stays short: cut it down').toBeLessThanOrEqual(SHEET_WORD_LIMIT);
      const all = prose.join(' ');
      for (const word of AVOID) expect(mentions(all.toLowerCase(), word), `"${word}"`).toBe(false);
      for (const ref of prose.flatMap(glossaryRefs)) expect(findTerm(ref), `[[${ref}]]`).toBeDefined();
      const visible = all.replace(/\[\[[^\]]+\]\]/g, '').replace(/`[^`]*`/g, '');
      for (const [acronym, expansion] of Object.entries(PROBLEM_ACRONYMS)) {
        if (new RegExp(`\\b${acronym}\\b`).test(visible)) expect(all.toLowerCase(), `${acronym} is used but "${expansion}" never appears`).toContain(expansion.toLowerCase());
      }
      const paragraphsOf = sheet.sections.flatMap((s) => s.blocks.flatMap((b) => (b.kind === 'prose' || b.kind === 'callout' ? b.md.split(/\n\s*\n/) : [])));
      for (const p of paragraphsOf.filter((p) => p.trim() && !/^\s*(-|\d+\.)\s/.test(p))) expect(sentenceCount(p), p.slice(0, 90)).toBeLessThanOrEqual(4);
    });
  }

  it('gives the quick reference at least 30 language features, each with its Java release', () => {
    const quick = sheets.find((s) => s.id === 'java-quick-reference');
    expect(quick, 'content/cheatsheets/java-quick-reference.ts').toBeDefined();
    const entries = (quick?.sections ?? []).flatMap((s) => s.blocks.flatMap((b) => (b.kind === 'quickRef' ? b.entries : [])));
    expect(entries.length).toBeGreaterThanOrEqual(30);
    expect(new Set(entries.map((e) => e.feature)).size, 'a feature is listed twice').toBe(entries.length);
  });
});

describe('practice: which pattern fits', () => {
  const scenarios = content.patternScenarios;

  it('has at least thirty scenarios, with every catalog pattern as the answer at least once', () => {
    expect(scenarios.length).toBeGreaterThanOrEqual(30);
    const answers = new Set(scenarios.flatMap((s) => s.options.filter((o) => o.correct).map((o) => o.pattern)));
    expect(PATTERN_CATALOG.map((p) => p.name).filter((name) => !answers.has(name))).toEqual([]);
    expect(new Set(scenarios.map((s) => s.id)).size, 'scenario ids are unique').toBe(scenarios.length);
  });

  const cases = scenarios.map((s) => [s.id, s] as const);
  if (cases.length > 0) {
    it.each(cases)('%s has three or four explained options and one answer', (_id, s) => {
      expect(s.id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
      expect(s.options.length).toBeGreaterThanOrEqual(3);
      expect(s.options.length).toBeLessThanOrEqual(4);
      expect(s.options.filter((o) => o.correct).length, 'exactly one right answer').toBe(1);
      expect(new Set(s.options.map((o) => o.pattern)).size, 'an option is listed twice').toBe(s.options.length);
      for (const o of s.options) {
        expect(catalogNames.has(o.pattern), `"${o.pattern}" is not a name in content/pattern-catalog.ts`).toBe(true);
        expect(o.why.trim().length, `explain why ${o.pattern} does or doesn't fit`).toBeGreaterThan(0);
        expect(sentenceCount(o.why), `${o.pattern}: one or two sentences per option`).toBeLessThanOrEqual(2);
      }
      expect(sentenceCount(s.scenario), 'the scenario is one to three sentences').toBeLessThanOrEqual(3);
      const answer = s.options.find((o) => o.correct)?.pattern ?? '';
      expect(mentions(s.scenario.toLowerCase(), answer.toLowerCase()), 'the scenario must not name its answer').toBe(false);
      expect(outlineById.has(s.lessonId), `unknown lesson ${s.lessonId}`).toBe(true);
      const prose = [s.scenario, ...s.options.map((o) => o.why)];
      const all = prose.join(' ');
      for (const word of AVOID) expect(mentions(all.toLowerCase(), word), `"${word}"`).toBe(false);
      for (const ref of prose.flatMap(glossaryRefs)) expect(findTerm(ref), `[[${ref}]]`).toBeDefined();
    });
  }
});

describe('practice: order the steps', () => {
  it('has a drill for every problem’s main flow, in generated/practice.json', () => {
    expect(practiceJson.sequences.map((d) => d.problemId).sort()).toEqual(problems.map((p) => p.id).sort());
    for (const p of problems) {
      const drill = practiceJson.sequences.find((d) => d.problemId === p.id);
      expect(drill?.steps, `${p.id}: run "npm run content"`).toEqual(p.walkthrough.sequence.messages.map((m) => sequenceStep(p.walkthrough.sequence, m)));
      expect(drill?.steps.length, `${p.id}: a drill needs at least four steps`).toBeGreaterThanOrEqual(4);
    }
  });
});

describe('problem outline', () => {
  it('lists the 46 problems of the spec with 10 flagships and unique ids', () => {
    expect(problemOutline).toHaveLength(46);
    expect(problemOutline.filter((p) => p.flagship)).toHaveLength(10);
    expect(new Set(problemOutline.map((p) => p.id)).size).toBe(46);
  });

  it('has every problem written in full', () => {
    const written = new Set(problems.map((p) => p.id));
    expect(problemOutline.filter((o) => !written.has(o.id)).map((o) => o.id)).toEqual([]);
  });
});

describe('interview framework and round styles', () => {
  it('budgets 45, 60 and 90 minutes, and every mock style adds up to its length', () => {
    for (const length of [45, 60, 90] as const) expect(FRAMEWORK_PHASES.reduce((n, p) => n + p.minutes[length], 0)).toBe(length);
    for (const style of Object.values(MOCK_STYLES)) {
      expect(style.phaseMinutes, `${style.style}: one entry per framework phase`).toHaveLength(FRAMEWORK_PHASES.length);
      expect(style.phaseMinutes.reduce((n, m) => n + m, 0), `${style.style} adds up to its length`).toBe(style.minutes);
    }
  });

  it('shows the same framework in lesson 10.2 that mock interviews time', () => {
    const lesson = lessons.find((l) => l.id === 'framework');
    if (!lesson) return;
    const budgets = allBlocks(lesson).filter((b) => b.kind === 'timeBudget');
    expect(budgets.length, '10.2 needs the interactive time budget').toBeGreaterThan(0);
    for (const b of budgets) if (b.kind === 'timeBudget') expect(b.phases, 'use FRAMEWORK_PHASES from content/problems/framework.ts').toEqual(FRAMEWORK_PHASES);
  });

  it('links every round style and rubric area to a lesson in the curriculum', () => {
    expect(ROUND_STYLES.map((s) => s.id).sort()).toEqual(['CD', 'DS', 'MC', 'OOD', 'PM']);
    for (const s of ROUND_STYLES) for (const id of s.lessons) expect(outlineById.has(id), `${s.id} links ${id}`).toBe(true);
    for (const a of RUBRIC_AREAS) expect(outlineById.has(a.lessonId), `${a.id} links ${a.lessonId}`).toBe(true);
    for (const id of Object.values(DESIGN_TECHNIQUES)) expect(outlineById.has(id), `a design technique links ${id}`).toBe(true);
  });
});

describe('content modules', () => {
  it('all load, each with a default export', () => {
    // A module still being written shows up here alone, instead of stopping every other test.
    expect(content.broken).toEqual([]);
  });
});

describe('java bundle', () => {
  it('has every Java unit, file, snippet and exercise the content refers to', () => {
    expect([...missingJava], 'verify the Java, then run npm run content').toEqual([]);
  });
});

describe('curriculum', () => {
  it('has the eleven modules and 106 lessons from the spec', () => {
    expect(curriculum).toHaveLength(11);
    expect(curriculum.reduce((n, m) => n + m.lessons.length, 0)).toBe(106);
  });

  it('has every lesson written in full', () => {
    const written = new Set(lessons.map((l) => l.id));
    expect(curriculum.flatMap((m) => m.lessons.map((l) => l.id)).filter((id) => !written.has(id))).toEqual([]);
  });
});
