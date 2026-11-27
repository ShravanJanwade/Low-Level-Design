import { useEffect, useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router';
import { CircleCheck, Lock, Timer } from 'lucide-react';
import { problemById, type ProblemMeta } from '@content/index';
import { problemOutline, ROUND_STYLE_NAMES, type ProblemOutline } from '@content/problems/outline';
import type { Problem } from '@content/types';
import { AskInterviewer } from '@/components/interview/AskInterviewer';
import { OnThisPage, Section, useActiveSection, type SectionLink } from '@/components/lesson/pageParts';
import { PART_STATE_LABEL, TIER_NAMES } from '@/components/problem/labels';
import { Walkthrough, WALKTHROUGH_SECTIONS } from '@/components/problem/Walkthrough';
import { ContentLoading } from '@/components/ui/Loading';
import { buttonClass, Chip, FlagshipMark, Sheet } from '@/components/ui/primitives';
import { HighlightProvider } from '@/lib/hooks';
import { MdInline } from '@/lib/markdown';
import { partStates, readDraft, type PartState } from '@/lib/problemParts';
import { useProblem } from '@/lib/useContent';
import { cn } from '@/lib/util';
import { problemProgress, useProblems } from '@/store/problems';
import { useProgress } from '@/store/progress';
import { NotFoundPage } from './NotFoundPage';

const TRY_SECTIONS: SectionLink[] = [
  { id: 'prompt', label: 'The prompt' },
  { id: 'ask', label: 'Ask the interviewer' },
  { id: 'parts', label: 'The round, part by part' },
];

/** /problems/:problemId: "Try it first" by default, and the walkthrough after an attempt or on demand. */
export function ProblemPage() {
  const { problemId = '' } = useParams();
  const meta = problemById(problemId);
  const outline = problemOutline.find((o) => o.id === problemId);
  const loaded = useProblem(meta ? problemId : null);

  useEffect(() => {
    if (outline) document.title = `${outline.title} | Problems | Blueprint LLD`;
  }, [outline]);

  if (!outline) return <NotFoundPage />;
  if (!meta) return <NotWrittenYet outline={outline} />;
  if (loaded.status === 'loading') return <ContentLoading label="Loading the problem" />;
  if (loaded.status === 'missing') return <NotFoundPage />;
  return <ProblemView problem={loaded.value} meta={meta} />;
}

function Header({ problem }: { problem: Problem }) {
  return (
    <header className="flex max-w-[70ch] flex-col gap-4">
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-ui text-graphite">
        <Link to="/problems" className="hover:text-ink">
          Problems
        </Link>
        <span>Problem {problem.number}</span>
        <span>
          Tier {problem.tier}: {TIER_NAMES[problem.tier]}
        </span>
        {problem.flagship && <FlagshipMark withLabel />}
      </div>
      <h1 id="problem-title" className="font-display text-title-sm font-semibold text-ink sm:text-title">
        {problem.title}
      </h1>
      <div className="flex flex-wrap gap-2">
        {problem.styles.map((s) => (
          <Chip key={s}>{ROUND_STYLE_NAMES[s]}</Chip>
        ))}
        <Chip>{problem.minutes} min</Chip>
        <Chip>{problem.parts.length} parts</Chip>
      </div>
    </header>
  );
}

function ProblemView({ problem }: { problem: Problem; meta: ProblemMeta }) {
  const [params, setParams] = useSearchParams();
  const view = params.get('view') === 'walkthrough' ? 'walkthrough' : 'try';
  const exercises = useProgress((s) => s.exercises);
  const progress = useProblems((s) => problemProgress(s.problems, problem.id));
  const update = useProblems((s) => s.update);
  const attempted = problem.parts.some((p) => (exercises[p.exerciseId]?.attempts ?? 0) > 0);
  const walkthroughOpen = view === 'walkthrough' && (attempted || progress.walkthroughOpened);
  const sections = view === 'try' ? TRY_SECTIONS : walkthroughOpen ? WALKTHROUGH_SECTIONS : [];
  const active = useActiveSection(sections);
  const [tocOpen, setTocOpen] = useState(false);

  const setView = (next: 'try' | 'walkthrough') => {
    setParams(next === 'walkthrough' ? { view: 'walkthrough' } : {}, { replace: false });
    window.scrollTo({ top: 0 });
  };

  return (
    <HighlightProvider>
      <div className="flex gap-12 px-4 py-8 sm:px-8 lg:py-12">
        <article className="flex min-w-0 flex-1 flex-col gap-10" aria-labelledby="problem-title">
          <Header problem={problem} />
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex rounded-control border border-rule p-0.5" role="tablist" aria-label="Problem view">
              {(
                [
                  ['try', 'Try it first'],
                  ['walkthrough', 'Walkthrough'],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={view === id}
                  onClick={() => setView(id)}
                  className={cn('rounded-[5px] px-4 py-1.5 text-ui', view === id ? 'bg-blueprint text-on-blueprint' : 'text-graphite hover:text-ink')}
                >
                  {label}
                </button>
              ))}
            </div>
            <Link to={`/problems/${problem.id}/mock`} className={buttonClass.secondary}>
              <Timer size={15} strokeWidth={1.5} aria-hidden />
              Mock interview
            </Link>
            {sections.length > 0 && (
              <button type="button" className={cn(buttonClass.ghost, 'xl:hidden')} onClick={() => setTocOpen(true)}>
                On this page
              </button>
            )}
          </div>

          {view === 'try' ? (
            <TryItFirst problem={problem} onWalkthrough={() => setView('walkthrough')} />
          ) : walkthroughOpen ? (
            <Walkthrough problem={problem} />
          ) : (
            <section className="flex max-w-[70ch] flex-col gap-4 border-l-[3px] border-blueprint pl-5" aria-label="Before the walkthrough">
              <p className="text-body text-ink">
                The walkthrough shows a full solution, so it teaches more after you've tried Part 1 yourself, even for ten minutes. Struggling first is what makes the reference stick.
              </p>
              <div className="flex flex-wrap gap-2">
                <button type="button" className={buttonClass.primary} onClick={() => setView('try')}>
                  Try it first
                </button>
                <button type="button" className={buttonClass.secondary} onClick={() => update(problem.id, (p) => ({ ...p, walkthroughOpened: true }))}>
                  Open the walkthrough anyway
                </button>
              </div>
            </section>
          )}
        </article>
        {sections.length > 0 && (
          <aside className="sticky top-8 hidden max-h-[calc(100dvh-4rem)] w-60 shrink-0 self-start overflow-y-auto xl:block scrollbar-thin" aria-label="Problem sidebar">
            <OnThisPage sections={sections} active={active} />
          </aside>
        )}
      </div>
      <Sheet open={tocOpen} onOpenChange={setTocOpen} side="right" title="On this page">
        <div className="p-4">
          <OnThisPage sections={sections} active={active} onNavigate={() => setTocOpen(false)} />
        </div>
      </Sheet>
    </HighlightProvider>
  );
}

/** Which parts have a saved draft in this browser, so their buttons can say "Continue". */
function useDrafts(problem: Problem): Set<string> {
  const [drafts, setDrafts] = useState<Set<string>>(new Set());
  useEffect(() => {
    let alive = true;
    void Promise.all(problem.parts.map(async (p) => ((await readDraft(p.exerciseId)) ? p.exerciseId : null))).then((ids) => {
      if (alive) setDrafts(new Set(ids.filter((id): id is string => Boolean(id))));
    });
    return () => {
      alive = false;
    };
  }, [problem]);
  return drafts;
}

function TryItFirst({ problem, onWalkthrough }: { problem: Problem; onWalkthrough: () => void }) {
  const exercises = useProgress((s) => s.exercises);
  const progress = useProblems((s) => problemProgress(s.problems, problem.id));
  const update = useProblems((s) => s.update);
  const states = useMemo(() => partStates(problem, exercises, progress), [problem, exercises, progress]);
  const drafts = useDrafts(problem);

  return (
    <div className="flex flex-col gap-14">
      <Section id="prompt" title="The prompt">
        <blockquote className="border-l-[3px] border-blueprint pl-5 font-display text-[24px] leading-9 text-ink">
          <MdInline text={problem.prompt} />
        </blockquote>
        <p className="prose-lld text-ink">That is all the interviewer says. Real prompts are this vague on purpose: what you clarify, and how, is part of what is judged.</p>
      </Section>

      <Section id="ask" title="Ask the interviewer" wide>
        <AskInterviewer prompt={problem.prompt} questions={problem.askTheInterviewer} state={progress.ask} onState={(ask) => update(problem.id, (p) => ({ ...p, ask }))} showPrompt={false} />
      </Section>

      <Section id="parts" title="The round, part by part" wide>
        <p className="prose-lld text-ink">
          Parts arrive in order, the way an interviewer adds requirements mid-round: the next one appears when the current part's tests pass. Each part opens in the workspace with the editor, the visible tests, three hints and a timer. Its UML tab holds the reference class diagram, hidden until you choose to see it.
        </p>
        <ol className="flex flex-col gap-3">
          {problem.parts.map((part, i) => (
            <PartCard
              key={part.id}
              index={i}
              requirement={part.requirement}
              exerciseId={part.exerciseId}
              state={states[i]!}
              hasDraft={drafts.has(part.exerciseId)}
              onOpenEarly={() => update(problem.id, (p) => ({ ...p, openedEarly: [...new Set([...p.openedEarly, i])] }))}
            />
          ))}
        </ol>
        <div className="flex flex-col gap-3 border-t border-rule pt-5">
          <p className="prose-lld text-ink">Done, or stuck for good? The walkthrough takes the problem from the first question to a senior-level answer, then lets you score your attempt.</p>
          <div className="flex flex-wrap gap-2">
            <button type="button" className={buttonClass.secondary} onClick={onWalkthrough}>
              Open the walkthrough
            </button>
            <Link to={`/problems/${problem.id}/mock`} className={buttonClass.ghost}>
              Try it as a timed mock interview
            </Link>
          </div>
        </div>
      </Section>
    </div>
  );
}

function PartCard({
  index,
  requirement,
  exerciseId,
  state,
  hasDraft,
  onOpenEarly,
}: {
  index: number;
  requirement: string;
  exerciseId: string;
  state: PartState;
  hasDraft: boolean;
  onOpenEarly: () => void;
}) {
  const locked = state === 'locked';
  return (
    <li className={cn('flex flex-col gap-3 rounded-panel border p-4', locked ? 'border-dashed border-rule' : 'border-rule')}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-ui font-bold text-ink">Part {index + 1}</span>
        <span className={cn('inline-flex items-center gap-1.5 text-small', state === 'passed' || state === 'visible' ? 'text-success' : 'text-graphite')}>
          {locked ? <Lock size={13} strokeWidth={1.5} aria-hidden /> : state === 'passed' || state === 'visible' ? <CircleCheck size={14} strokeWidth={1.5} aria-hidden /> : null}
          {PART_STATE_LABEL[state]}
        </span>
      </div>
      {locked ? (
        <>
          <p className="text-[16px] leading-6 text-graphite">This requirement arrives when Part {index}'s tests pass.</p>
          <button type="button" className={cn(buttonClass.ghost, 'self-start')} onClick={onOpenEarly}>
            Show Part {index + 1} now
          </button>
        </>
      ) : (
        <>
          <p className="text-[17px] leading-7 text-ink">
            <MdInline text={requirement} />
          </p>
          <Link to={`/workspace/${exerciseId}`} className={cn(hasDraft ? buttonClass.secondary : buttonClass.primary, 'self-start')}>
            {hasDraft ? `Continue Part ${index + 1}` : `Start Part ${index + 1} in the workspace`}
          </Link>
        </>
      )}
    </li>
  );
}

/** A bank problem whose full write-up isn't in this build: its outline row, honestly labeled. */
function NotWrittenYet({ outline }: { outline: ProblemOutline }) {
  return (
    <div className="mx-auto flex max-w-[70ch] flex-col gap-5 px-4 py-12 sm:px-8">
      <Link to="/problems" className="text-ui text-graphite hover:text-ink">
        Problems
      </Link>
      <h1 className="font-display text-title-sm font-semibold text-ink sm:text-title">{outline.title}</h1>
      <p className="text-body text-ink">The full problem isn't in this build yet. Here is what it covers.</p>
      <p className="text-body text-ink">
        <MdInline text={outline.concepts} />
      </p>
      <p className="text-ui text-graphite">
        <MdInline text={outline.parts} />
      </p>
    </div>
  );
}
