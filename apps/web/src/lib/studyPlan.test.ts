import { describe, expect, it } from 'vitest';
import { curriculum } from '@content/curriculum';
import { problemOutline } from '@content/problems/outline';
import { buildStudyPlan, currentWeekIndex, planEnded, type PlanInput, type PlanSettings } from './studyPlan';

const lessons = curriculum.flatMap((m) => m.lessons.map((l) => ({ id: l.id, number: l.number, module: m.id })));
const problems = problemOutline;

function input(settings: Partial<PlanSettings> = {}, extra: Partial<PlanInput> = {}): PlanInput {
  return {
    settings: { weeks: 12, level: 'senior', styles: [], hoursPerWeek: 20, ...settings },
    lessons,
    problems,
    known: new Set(),
    skipped: new Set(),
    lessonMinutes: () => 30,
    ...extra,
  };
}

const keys = (plan: ReturnType<typeof buildStudyPlan>) => plan.weeks.flatMap((w) => w.items.map((i) => i.key));

describe('study plan', () => {
  it('fits everything into a roomy senior plan', () => {
    const plan = buildStudyPlan(input());
    expect(keys(plan)).toHaveLength(106 + 46);
    expect(plan.stretch).toEqual([]);
  });

  it('gives an entry plan Modules 0–8 and 10, lessons 9.1–9.8 and Tier 1–2 problems', () => {
    const plan = buildStudyPlan(input({ level: 'entry' }));
    const planned = new Set(keys(plan));
    expect(planned.has('lesson:concurrent-collections')).toBe(true); // 9.8
    expect(planned.has('lesson:producer-consumer')).toBe(false); // 9.9
    expect(planned.has('lesson:sinking-mistakes')).toBe(true); // 10.11
    expect(planned.has('problem:lru-cache')).toBe(true); // Tier 2
    expect(planned.has('problem:task-scheduler')).toBe(false); // Tier 3
    expect(planned.size).toBe(106 - 7 + 32);
  });

  it('adds all of Module 9 and the Tier 3 flagship for mid level', () => {
    const planned = new Set(keys(buildStudyPlan(input({ level: 'mid' }))));
    expect(planned.has('lesson:testing-concurrency')).toBe(true);
    expect(planned.has('problem:task-scheduler')).toBe(true);
    expect(planned.has('problem:thread-pool-from-scratch')).toBe(false);
  });

  it('leaves out lessons the placement quiz marked known, and items the learner removed', () => {
    const plan = buildStudyPlan(input({}, { known: new Set(['generics']), skipped: new Set(['problem:chess']) }));
    expect(keys(plan)).not.toContain('lesson:generics');
    expect(plan.known).toEqual(['generics']);
    expect(plan.skipped.map((i) => i.key)).toEqual(['problem:chess']);
  });

  it('keeps the plan within the time available and moves the rest to a stretch list', () => {
    const plan = buildStudyPlan(input({ weeks: 2, hoursPerWeek: 8, level: 'entry' }));
    expect(plan.plannedMinutes).toBeLessThanOrEqual(2 * 8 * 60);
    expect(plan.stretch.length).toBeGreaterThan(0);
    // The playbook and the thinking-in-objects lessons are core, so they survive the cut.
    expect(keys(plan)).toContain('lesson:framework');
    expect(keys(plan)).toContain('lesson:relationships');
    expect(plan.stretch.map((i) => i.key)).toContain('lesson:prototype');
  });

  it('keeps time for practice, starting with the flagships that match the chosen round styles', () => {
    const plan = buildStudyPlan(input({ weeks: 2, hoursPerWeek: 8, level: 'entry', styles: ['DS'] }));
    const planned = keys(plan).filter((k) => k.startsWith('problem:'));
    for (const id of ['lru-cache', 'rate-limiter', 'in-memory-file-system', 'key-value-store-with-transactions']) expect(planned).toContain(`problem:${id}`);
    expect(planned).not.toContain('problem:elevator-system');
  });

  it('puts every lesson before the problems that need it, in curriculum order', () => {
    const order = keys(buildStudyPlan(input()));
    expect(order.indexOf('lesson:what-is-lld')).toBe(0);
    expect(order.indexOf('lesson:strategy')).toBeLessThan(order.indexOf('lesson:observer'));
    expect(order.indexOf('lesson:ocp')).toBeLessThan(order.indexOf('problem:tic-tac-toe'));
    expect(order.indexOf('lesson:choosing-patterns')).toBeLessThan(order.indexOf('problem:elevator-system'));
    expect(order.indexOf('lesson:testing-concurrency')).toBeLessThan(order.indexOf('problem:task-scheduler'));
  });

  it('spreads the work evenly across the weeks', () => {
    const plan = buildStudyPlan(input({ weeks: 8, level: 'entry', hoursPerWeek: 20 }));
    const minutes = plan.weeks.map((w) => w.minutes);
    expect(Math.min(...minutes)).toBeGreaterThan(0);
    // Within about one 90-minute problem either way.
    expect(Math.max(...minutes) - Math.min(...minutes)).toBeLessThanOrEqual(180);
  });
});

describe('plan dates', () => {
  it('counts weeks from the start date', () => {
    expect(currentWeekIndex('2026-11-02', '2026-11-08', 4)).toBe(0);
    expect(currentWeekIndex('2026-11-02', '2026-11-09', 4)).toBe(1);
    expect(currentWeekIndex('2026-11-02', '2027-03-01', 4)).toBe(3);
    expect(planEnded('2026-11-02', '2026-11-29', 4)).toBe(false);
    expect(planEnded('2026-11-02', '2026-11-30', 4)).toBe(true);
  });
});
