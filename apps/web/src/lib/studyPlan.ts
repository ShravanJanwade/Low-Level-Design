/**
 * The weekly study plan (spec section 4), generated from the onboarding answers. It is a pure
 * function of the settings, the lessons marked known and the items the learner removed, so changing
 * any answer simply regenerates it.
 *
 * - Scope by level. Entry: Modules 0–8 and 10, lessons 9.1–9.8, Tier 1–2 problems. Senior:
 *   everything. Mid (the spec leaves it open): entry plus all of Module 9 and the Tier 3 flagship.
 * - Capacity is weeks × hours per week. When the scope does not fit, core lessons and the problems
 *   that match the chosen round styles stay; the rest moves to a "stretch" list.
 * - Order: lessons in curriculum order; each problem tier starts once the lessons it needs are done
 *   (Tier 1 after the design principles, Tier 2 after the behavioral patterns, Tier 3 after
 *   concurrency); then the sequence is split into weeks of even length.
 */
import type { ModuleId, RoundStyle } from '@content/types';

export type PlanLevel = 'entry' | 'mid' | 'senior';
export const PLAN_WEEK_OPTIONS = [2, 4, 8, 12] as const;
export type PlanWeeks = (typeof PLAN_WEEK_OPTIONS)[number];
export const PLAN_HOUR_OPTIONS = [3, 5, 8, 12, 20] as const;

export type PlanSettings = { weeks: PlanWeeks; level: PlanLevel; styles: RoundStyle[]; hoursPerWeek: number };

export const DEFAULT_PLAN_SETTINGS: PlanSettings = { weeks: 8, level: 'entry', styles: [], hoursPerWeek: 5 };

/** 0 essential, 1 core, 2 useful, 3 extra practice. */
export type PlanItem = { key: string; kind: 'lesson' | 'problem'; id: string; minutes: number; priority: 0 | 1 | 2 | 3 };
export type PlanWeek = { index: number; items: PlanItem[]; minutes: number };
export type StudyPlan = {
  weeks: PlanWeek[];
  /** In scope but past the time available, in the order they would come. */
  stretch: PlanItem[];
  /** Removed by the learner. */
  skipped: PlanItem[];
  /** Lesson ids left out because the placement quiz marked them known. */
  known: string[];
  plannedMinutes: number;
  capacityMinutes: number;
};

export type PlanLesson = { id: string; number: string; module: ModuleId };
export type PlanProblem = { id: string; number: number; tier: 1 | 2 | 3; flagship: boolean; styles: RoundStyle[]; minutes: number };

export type PlanInput = {
  settings: PlanSettings;
  lessons: PlanLesson[]; // the whole curriculum, in order
  problems: PlanProblem[];
  known: ReadonlySet<string>;
  skipped: ReadonlySet<string>;
  /** Reading plus exercise time for a lesson. */
  lessonMinutes: (lessonId: string) => number;
};

/** The crash course a two-week plan keeps first: orientation, the playbook and the heart of Module 2. */
const ESSENTIAL_LESSONS = new Set([
  'what-is-lld',
  'how-to-use',
  'java-workspace',
  'requirements-to-objects',
  'responsibilities',
  'relationships',
  'uml-class-diagrams',
  'cohesion-coupling',
  'srp',
  'ocp',
  'dip',
  'strategy',
  'observer',
  'state',
  'choosing-patterns',
  'round-styles',
  'framework',
  'clarifying',
  'entities-live',
  'time-pressure',
  'new-requirements',
  'sinking-mistakes',
]);

/** Share of the time kept for problems when there is more to do than time to do it. */
const PROBLEM_SHARE = 0.35;

/** Lessons every plan keeps next: the most used principles and patterns. */
const CORE_LESSONS = new Set([
  'what-is-lld',
  'how-to-use',
  'java-workspace',
  'encapsulation',
  'requirements-to-objects',
  'responsibilities',
  'relationships',
  'multiplicity',
  'uml-class-diagrams',
  'sequence-diagrams',
  'state-diagrams',
  'cohesion-coupling',
  'entities-value-objects',
  'tell-dont-ask',
  'public-api',
  'srp',
  'ocp',
  'lsp',
  'isp',
  'dip',
  'composition-over-inheritance',
  'program-to-interface',
  'encapsulate-what-varies',
  'replace-conditionals',
  'testing-design',
  'singleton',
  'factory-method',
  'builder',
  'adapter',
  'decorator',
  'composite',
  'strategy',
  'observer',
  'command',
  'state',
  'chain-of-responsibility',
  'choosing-patterns',
  'layers',
  'repositories',
  'service-layer',
  'testing-demoing',
  'round-styles',
  'framework',
  'clarifying',
  'entities-live',
  'designing-api',
  'time-pressure',
  'new-requirements',
  'concurrency-questions',
  'explaining-choices',
  'level-expectations',
  'sinking-mistakes',
]);

/** Concurrency lessons that become core for mid and senior plans. */
const CORE_CONCURRENCY = new Set(['why-concurrency', 'threads-executors', 'race-conditions', 'synchronized', 'concurrent-collections', 'thread-safe-classes']);

/** Lessons that matter more for a particular round style. */
const STYLE_LESSONS: Record<RoundStyle, string[]> = {
  OOD: ['uml-class-diagrams', 'sequence-diagrams'],
  MC: ['packages', 'exceptions', 'error-handling', 'testing-demoing'],
  CD: ['extension-points', 'new-requirements'],
  PM: ['extension-points', 'new-requirements'],
  DS: ['collections', 'generics'],
};

function lessonInScope(level: PlanLevel, lesson: PlanLesson): boolean {
  if (level !== 'entry' || lesson.module !== 'm9') return true;
  return Number(lesson.number.split('.')[1]) <= 8;
}

function problemInScope(level: PlanLevel, problem: PlanProblem): boolean {
  if (level === 'senior' || problem.tier < 3) return true;
  return level === 'mid' && problem.flagship;
}

/** The lesson a problem tier waits for: the last planned lesson of that module or an earlier one. */
const TIER_UNLOCK: Record<1 | 2 | 3, ModuleId[]> = { 1: ['m3', 'm2', 'm1', 'm0'], 2: ['m7', 'm6', 'm5', 'm3'], 3: ['m9', 'm8', 'm7'] };

export function buildStudyPlan(input: PlanInput): StudyPlan {
  const { settings, known, skipped } = input;
  const styles = new Set(settings.styles);
  const boosted = new Set(settings.styles.flatMap((s) => STYLE_LESSONS[s]));

  const lessonItems: PlanItem[] = input.lessons
    .filter((l) => lessonInScope(settings.level, l))
    .map((l) => {
      const core = CORE_LESSONS.has(l.id) || boosted.has(l.id) || (settings.level !== 'entry' && CORE_CONCURRENCY.has(l.id));
      const priority = ESSENTIAL_LESSONS.has(l.id) ? 0 : core ? 1 : 2;
      return { key: `lesson:${l.id}`, kind: 'lesson', id: l.id, minutes: input.lessonMinutes(l.id), priority };
    });
  const problemItems: PlanItem[] = input.problems
    .filter((p) => problemInScope(settings.level, p))
    .map((p) => {
      const matches = styles.size === 0 || p.styles.some((s) => styles.has(s));
      const priority = p.flagship && matches ? 1 : p.flagship || matches ? 2 : 3;
      return { key: `problem:${p.id}`, kind: 'problem', id: p.id, minutes: p.minutes, priority };
    });

  const knownIds = lessonItems.filter((i) => known.has(i.id)).map((i) => i.id);
  const removed = [...lessonItems, ...problemItems].filter((i) => skipped.has(i.key));
  const lessonOrder = new Map(input.lessons.map((l, i) => [l.id, i]));
  const problemById = new Map(input.problems.map((p) => [p.id, p]));
  const problemRank = (i: PlanItem) => {
    const p = problemById.get(i.id);
    return p ? p.tier * 1000 + (p.flagship ? 0 : 100) + p.number : 1e9;
  };
  const natural = (a: PlanItem, b: PlanItem) =>
    a.kind !== b.kind ? (a.kind === 'lesson' ? -1 : 1) : a.kind === 'lesson' ? (lessonOrder.get(a.id) ?? 0) - (lessonOrder.get(b.id) ?? 0) : problemRank(a) - problemRank(b);

  const lessonCandidates = lessonItems.filter((i) => !known.has(i.id) && !skipped.has(i.key));
  const problemCandidates = problemItems.filter((i) => !skipped.has(i.key));
  const candidates = [...lessonCandidates, ...problemCandidates];
  const capacity = settings.weeks * settings.hoursPerWeek * 60;
  const byValue = (a: PlanItem, b: PlanItem) => a.priority - b.priority || natural(a, b);
  const total = (items: PlanItem[]) => items.reduce((sum, i) => sum + i.minutes, 0);

  // Lessons and problems each get a share of the time; a side that needs less hands the rest over.
  let problemBudget = capacity * PROBLEM_SHARE;
  let lessonBudget = capacity - problemBudget;
  if (total(lessonCandidates) < lessonBudget) {
    problemBudget += lessonBudget - total(lessonCandidates);
    lessonBudget = total(lessonCandidates);
  } else if (total(problemCandidates) < problemBudget) {
    lessonBudget += problemBudget - total(problemCandidates);
    problemBudget = total(problemCandidates);
  }
  const chosen = new Set<string>();
  let used = 0;
  const fill = (items: PlanItem[], budget: number) => {
    let spent = 0;
    for (const item of [...items].sort(byValue)) {
      if (spent + item.minutes <= budget) {
        chosen.add(item.key);
        spent += item.minutes;
      }
    }
    used += spent;
  };
  fill(lessonCandidates, lessonBudget);
  fill(problemCandidates, problemBudget);
  // Whatever time the two shares could not use goes to the next most valuable items of either kind.
  for (const item of candidates.filter((i) => !chosen.has(i.key)).sort(byValue)) {
    if (used + item.minutes <= capacity) {
      chosen.add(item.key);
      used += item.minutes;
    }
  }
  const stretch = candidates.filter((i) => !chosen.has(i.key)).sort(natural);

  // One sequence: lessons in order, each problem tier spread over the lessons after its unlock point.
  const lessons = lessonItems.filter((i) => chosen.has(i.key));
  const moduleOf = new Map(input.lessons.map((l) => [l.id, l.module]));
  const slots: { item: PlanItem; slot: number }[] = lessons.map((item, i) => ({ item, slot: i }));
  for (const tier of [1, 2, 3] as const) {
    const group = problemItems.filter((i) => chosen.has(i.key) && problemById.get(i.id)?.tier === tier).sort(natural);
    if (group.length === 0) continue;
    let unlock = -1;
    for (const moduleId of TIER_UNLOCK[tier]) {
      const last = lessons.map((l) => moduleOf.get(l.id)).lastIndexOf(moduleId);
      if (last >= 0) {
        unlock = last;
        break;
      }
    }
    const room = lessons.length - 1 - unlock;
    group.forEach((item, k) => slots.push({ item, slot: unlock + ((k + 1) * Math.max(room, 0)) / (group.length + 1) + 0.5 }));
  }
  const sequence = slots.sort((a, b) => a.slot - b.slot).map((s) => s.item);

  // Each item goes to the week its midpoint falls in, so weeks differ by about one item at most.
  const weeks: PlanWeek[] = Array.from({ length: settings.weeks }, (_, index) => ({ index, items: [], minutes: 0 }));
  const perWeek = used / settings.weeks || 1;
  let elapsed = 0;
  for (const item of sequence) {
    const week = weeks[Math.min(settings.weeks - 1, Math.floor((elapsed + item.minutes / 2) / perWeek))] as PlanWeek;
    week.items.push(item);
    week.minutes += item.minutes;
    elapsed += item.minutes;
  }

  return { weeks, stretch, skipped: removed, known: knownIds, plannedMinutes: used, capacityMinutes: capacity };
}

/** Which week of the plan today falls in, counting from the day the plan started. */
export function currentWeekIndex(startDate: string, today: string, weeks: number): number {
  const days = Math.floor((Date.parse(`${today}T00:00:00Z`) - Date.parse(`${startDate}T00:00:00Z`)) / 86_400_000);
  return Math.max(0, Math.min(weeks - 1, Math.floor(days / 7)));
}

/** True when today is past the last day of the plan. */
export function planEnded(startDate: string, today: string, weeks: number): boolean {
  const days = Math.floor((Date.parse(`${today}T00:00:00Z`) - Date.parse(`${startDate}T00:00:00Z`)) / 86_400_000);
  return days >= weeks * 7;
}
