/**
 * The quick-practice types of spec section 9 that draw on questions the lessons already have
 * (predict the output, spot the smell, order the steps), plus "Which pattern fits?", which has a set
 * of its own. Each shows ten questions at a time, in a new order each day.
 */
import { useMemo, useState, type ReactNode } from 'react';
import { Link } from 'react-router';
import type { ModuleId, PatternScenario, Question } from '@content/types';
import { curriculum, outlineById } from '@content/curriculum';
import { lessonBlocks, lessonNumber, lessonPath, lessons, lessonTitle, loadLesson, loadPatternScenarios, loadSequenceDrills, type SequenceDrill } from '@content/index';
import { FRAMEWORK_PHASES } from '@content/problems/framework';
import { Quiz } from '@/components/quiz/Quiz';
import { buttonClass } from '@/components/ui/primitives';
import { ContentLoading } from '@/components/ui/Loading';
import { useLoaded } from '@/lib/useContent';
import { seededShuffle } from '@/lib/util';
import { today } from '@/store/flashcards';

const SET_SIZE = 10;

/** A question and where it comes from: a lesson, or a problem's walkthrough. */
type Sourced = { question: Question; group: ModuleId | 'problems'; lessonId?: string; problem?: { id: string; title: string } };

function sourceLine(item: Sourced | undefined): ReactNode {
  if (!item) return null;
  if (item.problem) {
    return (
      <>
        From the walkthrough of{' '}
        <Link to={`/problems/${item.problem.id}?view=walkthrough`} className="text-blueprint underline underline-offset-2">
          {item.problem.title}
        </Link>
        .
      </>
    );
  }
  if (!item.lessonId) return null;
  return (
    <>
      From lesson{' '}
      <Link to={lessonPath(item.lessonId)} className="text-blueprint underline underline-offset-2">
        {lessonNumber(item.lessonId)} {lessonTitle(item.lessonId)}
      </Link>
      .
    </>
  );
}

/** Ten questions at a time, with a module filter when the questions span modules. */
function QuestionSets({ id, intro, items }: { id: string; intro: ReactNode; items: Sourced[] }) {
  const [group, setGroup] = useState<string>('all');
  const [set, setSet] = useState(0);
  // Modules in curriculum order, then the problem bank.
  const groups = useMemo(() => {
    const present = new Set(items.map((i) => i.group));
    return [...curriculum.map((m) => m.id).filter((m) => present.has(m)), ...(present.has('problems') ? ['problems' as const] : [])];
  }, [items]);
  const shown = useMemo(() => items.filter((i) => group === 'all' || i.group === group), [items, group]);
  const sets = Math.max(1, Math.ceil(shown.length / SET_SIZE));
  const current = shown.slice(set * SET_SIZE, set * SET_SIZE + SET_SIZE);
  const byId = useMemo(() => new Map(items.map((i) => [i.question.id, i])), [items]);
  const groupName = (g: string) => (g === 'problems' ? 'The problem bank' : (() => {
    const m = curriculum.find((c) => c.id === g);
    return m ? `Module ${m.number}: ${m.title}` : g;
  })());

  return (
    <div className="flex flex-col gap-6">
      <div className="max-w-[70ch] text-[17px] leading-7 text-ink">{intro}</div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        {groups.length > 1 ? (
          <label className="flex min-w-0 max-w-full flex-wrap items-center gap-2 text-ui text-graphite">
            Questions from
            {/* Capped at the row's width: a select is as wide as its longest option otherwise. */}
            <select
              value={group}
              onChange={(e) => {
                setGroup(e.target.value);
                setSet(0);
              }}
              className="h-9 min-w-0 max-w-full rounded-control border border-rule bg-paper px-2 text-ui text-ink"
            >
              <option value="all">Everywhere ({items.length})</option>
              {groups.map((g) => (
                <option key={g} value={g}>
                  {groupName(g)} ({items.filter((i) => i.group === g).length})
                </option>
              ))}
            </select>
          </label>
        ) : (
          <span />
        )}
        <p className="text-ui text-graphite tabular-nums" role="status">
          Set {set + 1} of {sets}, {shown.length} questions in all
        </p>
      </div>
      <Quiz key={`${group}-${set}`} questions={current.map((i) => i.question)} idPrefix={`${id}-${set}`} source={(q) => sourceLine(byId.get(q.id))} />
      <div className="flex flex-wrap gap-2 border-t border-rule pt-5">
        <button type="button" className={buttonClass.secondary} disabled={set === 0} onClick={() => setSet((s) => s - 1)}>
          Previous set
        </button>
        <button type="button" className={buttonClass.primary} disabled={set >= sets - 1} onClick={() => setSet((s) => s + 1)}>
          Next set of {SET_SIZE}
        </button>
      </div>
    </div>
  );
}

/** Every question of a kind in the lessons, quiz and quick checks alike, in curriculum order. */
async function lessonQuestions(kind: Question['kind']): Promise<Sourced[]> {
  const loaded = await Promise.all(lessons.map((l) => loadLesson(l.id)));
  return loaded.flatMap((lesson) => {
    if (!lesson) return [];
    const checks = lessonBlocks(lesson).flatMap((b) => (b.kind === 'quickCheck' ? [b.question] : []));
    return [...lesson.quiz, ...checks]
      .filter((q) => q.kind === kind)
      .map((question) => ({ question, group: lesson.module, lessonId: lesson.id }));
  });
}

function sequenceQuestion(d: SequenceDrill): Sourced {
  return {
    question: {
      kind: 'order',
      id: `sequence-${d.problemId}`,
      prompt: `${d.problemTitle}: put its main flow in order.`,
      items: d.steps,
      why: d.caption || `This is the order the walkthrough's sequence diagram shows, one message at a time.`,
    },
    group: 'problems',
    problem: { id: d.problemId, title: d.problemTitle },
  };
}

const FRAMEWORK_ORDER: Sourced = {
  question: {
    kind: 'order',
    id: 'framework-phases',
    prompt: 'Put the phases of the interview framework in order.',
    items: FRAMEWORK_PHASES.map((p) => p.name),
    why: 'Clarify first, then design from entities to the class diagram, then code the core flow, then cover edge cases, extensions and tests.',
  },
  group: 'm10',
  lessonId: 'framework',
};

export function PredictPractice() {
  const loaded = useLoaded('practice:predict', async () => seededShuffle(await lessonQuestions('predictOutput'), today()));
  if (loaded.status !== 'ready') return <ContentLoading label="Gathering snippets" />;
  return (
    <QuestionSets
      id="predict"
      items={loaded.value}
      intro={<p>Read a short Java program and pick what it prints. The answer key is what each program printed when CI ran it, so it can't be wrong.</p>}
    />
  );
}

export function SpotPractice() {
  const loaded = useLoaded('practice:spot', async () => seededShuffle(await lessonQuestions('spotLines'), today()));
  if (loaded.status !== 'ready') return <ContentLoading label="Gathering code reviews" />;
  return (
    <QuestionSets
      id="spot"
      items={loaded.value}
      intro={<p>Each file breaks a principle or hides a bug. Click the lines that do it, then check: every line in the answer is explained.</p>}
    />
  );
}

export function OrderPractice() {
  const loaded = useLoaded('practice:order', async () => {
    const [fromLessons, drills] = await Promise.all([lessonQuestions('order'), loadSequenceDrills()]);
    return seededShuffle([FRAMEWORK_ORDER, ...fromLessons, ...drills.map(sequenceQuestion)], today());
  });
  if (loaded.status !== 'ready') return <ContentLoading label="Gathering steps" />;
  return (
    <QuestionSets
      id="order"
      items={loaded.value}
      intro={<p>Drag the steps into order, or move each one with its arrow buttons. Some come from the lessons, the rest are the main flow of a problem, message by message, from its sequence diagram.</p>}
    />
  );
}

function scenarioQuestion(s: PatternScenario): Sourced {
  return {
    question: {
      kind: 'single',
      id: `pattern-${s.id}`,
      prompt: `${s.scenario} Which pattern fits?`,
      options: s.options.map((o) => ({ text: o.pattern, correct: Boolean(o.correct), why: o.why })),
    },
    group: outlineById.get(s.lessonId)?.module ?? 'm7',
    lessonId: s.lessonId,
  };
}

export function PatternPractice() {
  const loaded = useLoaded('practice:patterns', async () => seededShuffle((await loadPatternScenarios()).map(scenarioQuestion), today()));
  if (loaded.status !== 'ready') return <ContentLoading label="Gathering scenarios" />;
  if (loaded.value.length === 0) return <p className="text-ui text-graphite">No scenarios in this build.</p>;
  return (
    <QuestionSets
      id="patterns"
      items={loaded.value}
      intro={<p>Each scenario says what varies and what the code must allow. Pick the pattern that fits; every option is explained, including the look-alikes.</p>}
    />
  );
}
