import { useEffect } from 'react';
import { Link } from 'react-router';
import { ArrowRight, Layers } from 'lucide-react';
import { isWorked, type Block, type Lesson } from '@content/types';
import { curriculum } from '@content/curriculum';
import { exerciseById, isBuilt, lessonById, lessonPath, lessons, lessonsInOrder, problemPath, type LessonMeta } from '@content/index';
import { UmlDiagram } from '@/components/diagram/UmlDiagram';
import { buttonClass, FlagshipMark, ProgressRing, StatusMark } from '@/components/ui/primitives';
import { RunnerStatusLine } from '@/components/workspace/RunnerStatusLine';
import { Onboarding } from '@/components/onboarding/Onboarding';
import { ThisWeek } from '@/components/plan/PlanView';
import { problemOutline, ROUND_STYLE_NAMES } from '@content/problems/outline';
import { usePlan } from '@/lib/usePlan';
import { useLesson } from '@/lib/useContent';
import { useHydrated } from '@/store/hydration';
import { usePlanStore } from '@/store/plan';
import { dueQueue } from '@/lib/leitner';
import { lessonStatus } from '@/lib/status';
import { cn } from '@/lib/util';
import { today, useFlashcards } from '@/store/flashcards';
import { exerciseProgress, useProgress } from '@/store/progress';

function firstUml(lesson: Lesson): Extract<Block, { kind: 'uml' }> | undefined {
  const all = isWorked(lesson) ? lesson.workedExamples.flatMap((w) => w.blocks) : lesson.steps.map((s) => s.diagram);
  const blocks = all.filter((b): b is Extract<Block, { kind: 'uml' }> => b.kind === 'uml');
  return blocks[blocks.length - 1];
}

function ContinueCard({ lesson }: { lesson: LessonMeta }) {
  const loaded = useLesson(lesson.id);
  const uml = loaded.status === 'ready' ? firstUml(loaded.value) : undefined;
  return (
    <section aria-labelledby="continue-heading" className="grid overflow-hidden rounded-panel border border-rule bg-paper md:grid-cols-[1fr_minmax(0,1.1fr)]">
      <div className="flex min-w-0 flex-col gap-3 p-6">
        <p id="continue-heading" className="text-ui text-graphite">
          Continue: lesson {lesson.number}
        </p>
        <h2 className="font-display text-h2 font-semibold text-ink">{lesson.title}</h2>
        <p className="text-[17px] leading-7 text-ink">{lesson.idea}</p>
        <div className="mt-auto pt-2">
          <Link to={lessonPath(lesson.id)} className={buttonClass.primary}>
            Continue lesson
          </Link>
        </div>
      </div>
      {uml && (
        <div className="min-w-0 border-t border-rule bg-canvas p-4 md:border-t-0 md:border-l">
          <UmlDiagram diagram={uml.diagram} stage={uml.diagram.stages ? uml.diagram.stages.length - 1 : undefined} title={`${lesson.title}: structure`} bare />
        </div>
      )}
    </section>
  );
}

export function HomePage() {
  const progress = useProgress();
  const cards = useFlashcards((s) => s.cards);
  const planReady = useHydrated(usePlanStore);
  const onboarding = usePlanStore((s) => s.onboarding);
  const { plan, weekIndex, isDone } = usePlan();
  useEffect(() => {
    document.title = 'Blueprint LLD';
  }, []);

  const recentLesson = progress.recent.map((r) => (r.kind === 'lesson' ? lessonById(r.id) : exerciseById(r.id) && lessonById(exerciseById(r.id)?.lessonId ?? ''))).find(Boolean);
  const nextUnfinished = lessonsInOrder.find((l) => !['done', 'mastered'].includes(lessonStatus(l, progress.lessons, progress.exercises, cards)));
  const current = recentLesson ?? nextUnfinished ?? lessonsInOrder[0];
  const due = dueQueue(
    Object.entries(cards).map(([id, state]) => ({ id, state })),
    today(),
  );
  const inDeck = Object.keys(cards).length;
  const recommended = lessons
    .map((l) => (l.exerciseId ? exerciseById(l.exerciseId) : undefined))
    .find((e) => e && !exerciseProgress(progress.exercises, e.id).hiddenPassed);
  const builtModules = curriculum.filter((m) => m.lessons.some((l) => isBuilt(l.id)));
  const nextProblemItem = [...plan.weeks.slice(weekIndex), ...plan.weeks.slice(0, weekIndex)]
    .flatMap((w) => w.items)
    .find((i) => i.kind === 'problem' && !isDone(i));
  const nextProblem = nextProblemItem ? problemOutline.find((p) => p.id === nextProblemItem.id) : undefined;

  // Wait for the saved plan, so a returning learner never sees setup flash by.
  if (!planReady) return <div className="min-h-[60vh]" aria-busy="true" />;
  if (onboarding === 'new') return <Onboarding />;

  return (
    <div className="mx-auto flex max-w-[1240px] flex-col gap-10 px-4 py-8 sm:px-8 lg:py-12">
      <h1 className="sr-only">Home</h1>
      <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="flex min-w-0 flex-col gap-10">
          {current && <ContinueCard lesson={current} />}

          <section aria-labelledby="lessons-heading" className="flex flex-col gap-4">
            <div className="flex items-baseline justify-between gap-4">
              <h2 id="lessons-heading" className="font-display text-h2 font-semibold text-ink">
                Your lessons
              </h2>
              <Link to="/learn" className="text-ui text-blueprint hover:underline">
                Full curriculum
              </Link>
            </div>
            <ul className="divide-y divide-rule border-y border-rule">
              {lessonsInOrder.map((l) => {
                const status = lessonStatus(l, progress.lessons, progress.exercises, cards);
                return (
                  <li key={l.id}>
                    <Link to={lessonPath(l.id)} className="flex items-center gap-4 py-3 hover:bg-ink-wash">
                      <StatusMark status={status} />
                      <span className="w-10 shrink-0 text-ui tabular-nums text-graphite">{l.number}</span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-[17px] leading-6 text-ink">{l.title}</span>
                        <span className="block truncate text-ui text-graphite">{l.idea}</span>
                      </span>
                      <span className="hidden shrink-0 text-ui text-graphite sm:block">{l.minutes} min</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>

          <section aria-labelledby="modules-heading" className="flex flex-col gap-4">
            <h2 id="modules-heading" className="font-display text-h2 font-semibold text-ink">
              Progress by module
            </h2>
            <ul className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
              {builtModules.map((m) => {
                const built = m.lessons.map((l) => lessonById(l.id)).filter((l): l is LessonMeta => Boolean(l));
                const finished = built.filter((l) => ['done', 'mastered'].includes(lessonStatus(l, progress.lessons, progress.exercises, cards))).length;
                return (
                  <li key={m.id} className="flex items-center gap-4">
                    <ProgressRing value={built.length ? finished / built.length : 0} label={`${finished} of ${built.length} lessons done in module ${m.number}`} size={44} />
                    <div>
                      <p className="text-ui text-ink">
                        Module {m.number}: {m.title}
                      </p>
                      <p className="text-small text-graphite">
                        {finished} of {built.length} written lesson{built.length === 1 ? '' : 's'} done
                      </p>
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>
        </div>

        <div className="flex flex-col gap-8">
          <ThisWeek />

          <section aria-labelledby="reviews-heading" className="border-l-[3px] border-blueprint pl-5">
            <h2 id="reviews-heading" className="text-h3 font-bold text-ink">
              Today's reviews
            </h2>
            {due.length > 0 ? (
              <>
                <p className="mt-1 text-ui text-ink">
                  <span className="text-[28px] leading-8 font-semibold tabular-nums">{due.length}</span> card{due.length === 1 ? '' : 's'} due
                </p>
                <Link to="/practice/flashcards" className={cn(buttonClass.primary, 'mt-3')}>
                  Start reviews
                </Link>
              </>
            ) : (
              <p className="mt-1 text-ui text-graphite">
                {inDeck > 0
                  ? 'Nothing due today. Cards come back on their next review date.'
                  : 'Your deck is empty. Add a lesson\'s flashcards from the end of the lesson, and they show up here.'}
              </p>
            )}
          </section>

          {nextProblem && (
            <section aria-labelledby="problem-heading" className="border-l-[3px] border-success pl-5">
              <h2 id="problem-heading" className="text-h3 font-bold text-ink">
                Recommended problem
              </h2>
              <p className="mt-1 text-ui text-graphite">
                The next problem in your plan: Tier {nextProblem.tier}, {nextProblem.styles.map((s) => ROUND_STYLE_NAMES[s]).join(' or ')}.
              </p>
              <Link to={problemPath(nextProblem.id)} className="mt-2 block text-[17px] text-blueprint hover:underline">
                {nextProblem.flagship && <FlagshipMark />}
                {nextProblem.title}
              </Link>
            </section>
          )}

          {recommended && (
            <section aria-labelledby="next-heading" className="border-l-[3px] border-success pl-5">
              <h2 id="next-heading" className="text-h3 font-bold text-ink">
                Recommended exercise
              </h2>
              <p className="mt-1 text-ui text-graphite">An exercise you haven't fully passed yet.</p>
              <Link to={`/workspace/${recommended.id}`} className="mt-2 flex items-center gap-2 text-[17px] text-blueprint hover:underline">
                <Layers size={16} strokeWidth={1.5} aria-hidden />
                {recommended.title}
                <ArrowRight size={16} strokeWidth={1.5} aria-hidden className="sr-only" />
              </Link>
            </section>
          )}

          <section aria-labelledby="runner-heading" className="border-l-[3px] border-rule pl-5">
            <h2 id="runner-heading" className="text-h3 font-bold text-ink">
              Code runner
            </h2>
            <RunnerStatusLine className="mt-1" />
          </section>
        </div>
      </div>
    </div>
  );
}
