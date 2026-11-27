import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router';
import * as Dialog from '@radix-ui/react-dialog';
import { ArrowLeft, Check, Pause, PenLine, Play, Square, X } from 'lucide-react';
import { problemById } from '@content/index';
import { FOLLOW_UP_PHASE, FRAMEWORK_PHASES, MOCK_FOLLOW_UPS, MOCK_STYLES } from '@content/problems/framework';
import { ROUND_STYLE_NAMES } from '@content/problems/outline';
import type { Problem, RoundStyle, UmlBuilderTask } from '@content/types';
import { SnapshotDiff } from '@/components/code/DiffView';
import { UmlDiagram } from '@/components/diagram/UmlDiagram';
import { AskInterviewer, shuffledOrder } from '@/components/interview/AskInterviewer';
import { Section } from '@/components/lesson/pageParts';
import { MockHistory } from '@/components/problem/MockHistory';
import { reviewLessons, RubricCheck } from '@/components/problem/RubricCheck';
import { checkUmlBuilder } from '@/components/umlBuilder/checker';
import { toUmlDiagram } from '@/components/umlBuilder/model';
import { ContentLoading } from '@/components/ui/Loading';
import { buttonClass, DataTable } from '@/components/ui/primitives';
import { freshDraft, type WsFile } from '@/components/workspace/draft';
import { Workspace, type WorkspaceControl, type WorkspaceSpec } from '@/components/workspace/Workspace';
import { Md, MdInline } from '@/lib/markdown';
import { countdown, elapsedMs, mockClock, partArrivals, type MockClock } from '@/lib/mock';
import { carriedFiles, draftKey, partBrief, partExercise, partStarterFiles, readDraft } from '@/lib/problemParts';
import { AiReviewPanel } from '@/components/workspace/AiReview';
import { useProblem } from '@/lib/useContent';
import { cn } from '@/lib/util';
import { useHydrated } from '@/store/hydration';
import { writeKey } from '@/store/idbStorage';
import { rubricScore, useProblems, type ActiveMock } from '@/store/problems';
import { useImmersive } from '@/store/ui';
import { useUmlBuilder } from '@/store/umlBuilder';
import { NotFoundPage } from './NotFoundPage';

/** React Flow loads only when the learner opens the diagram. */
const UmlBuilder = lazy(() => import('@/components/umlBuilder/UmlBuilder'));

const mockPartId = (mock: ActiveMock, part: number) => `mock-${mock.id}-p${part + 1}`;

/** The learner's diagram for this round, drawn in the UML builder with checking turned off. */
function diagramTask(problem: Problem, mock: ActiveMock): UmlBuilderTask {
  return {
    id: `mock-${mock.id}`,
    title: 'Your class diagram',
    prompt: 'Draw the classes and relationships you would put on the whiteboard. When the round ends, it is compared with the reference diagram, class by class.',
    target: problem.parts[mock.part]!.diagram,
  };
}

function useNow(running: boolean): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!running) return undefined;
    const tick = () => setNow(Date.now());
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, [running]);
  return now;
}

/** /problems/:problemId/mock: pick a style, run the timed round, then review it. */
export function MockInterviewPage() {
  const { problemId = '' } = useParams();
  const meta = problemById(problemId);
  const loaded = useProblem(meta ? problemId : null);
  const hydrated = useHydrated(useProblems);
  const active = useProblems((s) => s.active[problemId]);

  useEffect(() => {
    if (meta) document.title = `Mock interview: ${meta.title} | Blueprint LLD`;
  }, [meta]);

  if (!meta) return <NotFoundPage />;
  if (loaded.status === 'loading' || !hydrated) return <ContentLoading label="Preparing the interview" />;
  if (loaded.status === 'missing') return <NotFoundPage />;
  const problem = loaded.value;
  if (!active) return <MockSetup problem={problem} />;
  if (active.ended) return <MockReview problem={problem} mock={active} />;
  return <MockRound key={active.id} problem={problem} mock={active} />;
}

function MockSetup({ problem }: { problem: Problem }) {
  const [params] = useSearchParams();
  const wanted = params.get('style') as RoundStyle | null;
  const [style, setStyle] = useState<RoundStyle>(wanted && problem.styles.includes(wanted) ? wanted : problem.styles[0]!);
  const setActive = useProblems((s) => s.setActive);
  const config = MOCK_STYLES[style];
  const later = problem.parts.length - 1;

  const start = () =>
    setActive(problem.id, { id: String(Date.now()), problemId: problem.id, style, startedAt: Date.now(), pausedAt: null, pausedMs: 0, part: 0, asked: [], followUps: {}, ended: null });

  return (
    <div className="mx-auto flex max-w-[800px] flex-col gap-8 px-4 py-8 sm:px-8 lg:py-12">
      <header className="flex flex-col gap-3">
        <Link to={`/problems/${problem.id}`} className="inline-flex items-center gap-1.5 self-start text-ui text-graphite hover:text-ink">
          <ArrowLeft size={16} strokeWidth={1.5} aria-hidden />
          {problem.title}
        </Link>
        <h1 className="font-display text-title-sm font-semibold text-ink sm:text-title">Mock interview: {problem.title}</h1>
        <p className="text-body text-ink">A timed round, run the way interviewers run them. Nothing is checked until the end, and the reference stays hidden until you have scored yourself.</p>
      </header>

      <fieldset className="flex flex-col gap-3">
        <legend className="mb-2 text-h3 font-bold text-ink">Round style</legend>
        <div className="grid gap-2 sm:grid-cols-2">
          {problem.styles.map((s) => (
            <label key={s} className={cn('flex cursor-pointer flex-col gap-1 rounded-panel border p-4', s === style ? 'border-blueprint bg-blueprint-wash' : 'border-rule hover:border-graphite')}>
              <span className="flex items-center gap-2">
                <input type="radio" name="mock-style" checked={s === style} onChange={() => setStyle(s)} className="size-4 accent-blueprint" />
                <span className="text-ui font-bold text-ink">{ROUND_STYLE_NAMES[s]}</span>
                <span className="ml-auto text-small text-graphite">{MOCK_STYLES[s].minutes} min</span>
              </span>
              <span className="text-ui text-graphite">{MOCK_STYLES[s].note}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <section className="flex flex-col gap-4" aria-labelledby="how-it-runs">
        <h2 id="how-it-runs" className="text-h3 font-bold text-ink">
          How the round runs
        </h2>
        <ul className="prose-lld list-disc pl-6">
          <li>A phase timer follows the framework from lesson 10.2, adjusted to the style. Each phase opens with the interviewer's question.</li>
          <li>The interviewer answers clarifying questions from the problem's list. Ask them early.</li>
          {later > 0 && (
            <li>
              {later === 1 ? 'Part 2 arrives' : 'Parts 2 and 3 arrive'} while you code, as new requirements do in real rounds. Your code carries over.
            </li>
          )}
          <li>Near the end, {MOCK_FOLLOW_UPS} follow-up questions appear. Answer them in a sentence or two.</li>
          <li>When time is up, the hidden tests and design checks run. You score yourself with the rubric, then compare your code and diagram with the reference.</li>
        </ul>
        <DataTable
          columns={['Phase', 'Minutes', 'The interviewer asks']}
          rows={FRAMEWORK_PHASES.map((p, i) => [p.name, String(config.phaseMinutes[i]), p.prompt])}
          caption={`A ${config.minutes}-minute ${style === 'OOD' ? 'OOD discussion' : ROUND_STYLE_NAMES[style].toLowerCase()} round.`}
        />
      </section>

      <div className="flex flex-wrap items-center gap-3">
        <button type="button" className={buttonClass.primary} onClick={start}>
          Start the {config.minutes}-minute interview
        </button>
        <span className="text-ui text-graphite">The tests need the code runner. Without it, everything else still works.</span>
      </div>
    </div>
  );
}

function MockRound({ problem, mock }: { problem: Problem; mock: ActiveMock }) {
  useImmersive();
  const setActive = useProblems((s) => s.setActive);
  const saveMock = useProblems((s) => s.saveMock);
  const config = MOCK_STYLES[mock.style];
  const now = useNow(mock.pausedAt === null);
  const elapsed = elapsedMs(mock, now);
  const clock = mockClock(mock.style, elapsed);
  const arrivals = useMemo(() => partArrivals(mock.style, problem.parts.length), [mock.style, problem.parts.length]);
  const arrived = arrivals.filter((minute) => minute * 60_000 <= elapsed).length;
  const control = useRef<WorkspaceControl | null>(null);
  const endingRef = useRef(false);
  const [ending, setEnding] = useState(false);
  const [confirmEnd, setConfirmEnd] = useState(false);
  const [diagramOpen, setDiagramOpen] = useState(false);
  const phase = FRAMEWORK_PHASES[clock.phase]!;

  const end = useCallback(async () => {
    if (endingRef.current) return;
    endingRef.current = true;
    setEnding(true);
    setConfirmEnd(false);
    // The workspace may still be opening the saved code (a round that ran out while the tab was closed).
    for (let i = 0; i < 30 && (control.current?.files().length ?? 0) === 0; i++) await new Promise((r) => window.setTimeout(r, 100));
    const result = control.current ? await control.current.submit() : null;
    const tests = result ? { passed: result.tests.filter((t) => t.status === 'passed').length, total: result.tests.length, compiled: result.status !== 'compile-error' } : null;
    const at = Date.now();
    const minutesUsed = Math.min(config.minutes, Math.round(elapsedMs(mock, at) / 60_000));
    saveMock({ id: mock.id, problemId: problem.id, style: mock.style, startedAt: mock.startedAt, endedAt: at, minutesUsed, partsArrived: mock.part + 1, tests, rubric: {}, score: 0, reviewNext: [] });
    setActive(problem.id, (m) => ({ ...m, ended: { at, minutesUsed, tests } }));
  }, [config.minutes, mock, problem.id, saveMock, setActive]);

  useEffect(() => {
    if (clock.over) void end();
  }, [clock.over, end]);

  const continueToPart = async (next: number) => {
    const from = problem.parts[mock.part]!;
    const to = problem.parts[next]!;
    const carried = carriedFiles(control.current?.files() ?? partStarterFiles(from), from, to);
    const draft = freshDraft(carried);
    const first = carried.find((f) => f.path === to.openFirst) ?? carried.find((f) => f.role === 'main');
    await writeKey(draftKey(mockPartId(mock, next)), { ...draft, active: first?.path ?? draft.active, openTabs: first ? [first.path] : draft.openTabs });
    setActive(problem.id, (m) => ({ ...m, part: next }));
  };

  const togglePause = () =>
    setActive(problem.id, (m) => (m.pausedAt === null ? { ...m, pausedAt: Date.now() } : { ...m, pausedMs: m.pausedMs + (Date.now() - m.pausedAt), pausedAt: null }));

  // Stable objects: the clock re-renders the round every second, and a new exercise object would
  // count as a new visit in the workspace.
  const exercise = useMemo(() => ({ ...partExercise(problem, mock.part), id: `mock-${problem.id}-p${mock.part + 1}` }), [problem, mock.part]);
  const starter = useMemo(() => partStarterFiles(problem.parts[mock.part]!), [problem, mock.part]);
  const nextPart = problem.parts[mock.part + 1];
  const banner =
    mock.pausedAt !== null ? (
      <p>The clock is paused. Resume it when you're back.</p>
    ) : nextPart && arrived > mock.part + 1 ? (
      <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <span>
          The interviewer adds <strong className="font-bold">{nextPart.requirement}</strong>
        </span>
        <button type="button" className="font-bold text-blueprint underline underline-offset-2" onClick={() => void continueToPart(mock.part + 1)}>
          Continue with Part {mock.part + 2}
        </button>
        <span className="text-graphite">Your code carries over.</span>
      </p>
    ) : (
      <p>
        <span className="text-graphite">{phase.name}: </span>“{phase.prompt}”
      </p>
    );

  const spec: WorkspaceSpec = {
    id: mockPartId(mock, mock.part),
    title: `Mock: ${problem.title}`,
    kind: 'exercise',
    exercise,
    starter,
    mainClass: exercise.mainClass,
    brief: exercise.brief,
    hints: exercise.hints,
    backTo: { label: problem.title, href: `/problems/${problem.id}` },
    hideSolution: true,
    banner,
    controlRef: control,
    headerExtra: (
      <span className="flex items-center gap-1">
        <span className="px-1 text-ui text-ink tabular-nums" aria-live="off">
          {countdown(clock.roundLeftMs)} left
        </span>
        <button type="button" onClick={togglePause} className="inline-flex h-8 items-center gap-1 rounded-control px-2 text-ui text-ink hover:bg-ink-wash" aria-pressed={mock.pausedAt !== null}>
          {mock.pausedAt === null ? <Pause size={14} strokeWidth={1.5} aria-hidden /> : <Play size={14} strokeWidth={1.5} aria-hidden />}
          {mock.pausedAt === null ? 'Pause' : 'Resume'}
        </button>
        <button type="button" onClick={() => setConfirmEnd(true)} className="inline-flex h-8 items-center gap-1 rounded-control px-2 text-ui text-alert hover:bg-alert-wash">
          <Square size={13} strokeWidth={1.5} aria-hidden />
          End
        </button>
      </span>
    ),
    sideTabs: [
      {
        id: 'interviewer',
        label: 'Interviewer',
        content: <InterviewerPanel problem={problem} mock={mock} clock={clock} arrived={arrived} onDraw={() => setDiagramOpen(true)} />,
      },
    ],
  };

  return (
    <>
      <Workspace key={spec.id} spec={spec} />
      <Dialog.Root open={diagramOpen} onOpenChange={setDiagramOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-40 bg-scrim" />
          <Dialog.Content className="fixed inset-x-3 top-[3vh] bottom-[3vh] z-50 mx-auto flex max-w-[1180px] flex-col overflow-hidden rounded-panel border border-rule bg-paper shadow-pop">
            <div className="flex items-center justify-between border-b border-rule px-5 py-3">
              <Dialog.Title className="font-display text-[22px] font-semibold text-ink">Your class diagram</Dialog.Title>
              <Dialog.Close className="rounded-control p-1.5 text-graphite hover:bg-ink-wash" aria-label="Close">
                <X size={18} strokeWidth={1.5} aria-hidden />
              </Dialog.Close>
            </div>
            <Dialog.Description className="sr-only">Draw your class diagram. It saves as you go and is compared with the reference after the round.</Dialog.Description>
            <div className="scrollbar-thin min-h-0 flex-1 overflow-y-auto p-5">
              <Suspense fallback={<div className="h-[440px] rounded-panel bg-panel" aria-busy="true" aria-label="Loading the UML builder" />}>
                <UmlBuilder task={diagramTask(problem, mock)} mode="free" />
              </Suspense>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
      <Dialog.Root open={confirmEnd} onOpenChange={setConfirmEnd}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-40 bg-scrim" />
          <Dialog.Content className="fixed top-[25vh] left-1/2 z-50 w-[min(440px,calc(100vw-32px))] -translate-x-1/2 rounded-panel border border-rule bg-paper p-5 shadow-pop">
            <Dialog.Title className="font-display text-[22px] font-semibold text-ink">End the interview now?</Dialog.Title>
            <Dialog.Description className="mt-2 text-ui text-ink">
              {countdown(clock.roundLeftMs)} is left. Ending runs the hidden tests and design checks on Part {mock.part + 1}, then opens the review.
            </Dialog.Description>
            <div className="mt-5 flex justify-end gap-2">
              <Dialog.Close className={buttonClass.ghost}>Keep going</Dialog.Close>
              <button type="button" className={buttonClass.primary} onClick={() => void end()}>
                End and review
              </button>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
      {ending && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-scrim" role="alert" aria-busy="true">
          <p className="rounded-panel border border-rule bg-paper px-6 py-4 text-body text-ink shadow-pop">Time. Running the hidden tests and design checks…</p>
        </div>
      )}
    </>
  );
}

/** The interviewer's side of the round: the phase, clarifying answers, new requirements and follow-ups. */
function InterviewerPanel({ problem, mock, clock, arrived, onDraw }: { problem: Problem; mock: ActiveMock; clock: MockClock; arrived: number; onDraw: () => void }) {
  const setActive = useProblems((s) => s.setActive);
  const config = MOCK_STYLES[mock.style];
  const order = useMemo(() => shuffledOrder(problem.askTheInterviewer.length, problem.prompt), [problem]);
  const asked = new Set(mock.asked);
  const phase = FRAMEWORK_PHASES[clock.phase]!;
  const followUps = problem.followUps.slice(0, MOCK_FOLLOW_UPS);

  return (
    <div className="flex flex-col gap-6">
      <section aria-label="Current phase" className="flex flex-col gap-1 border-l-[3px] border-blueprint pl-3">
        <p className="text-small text-graphite">
          Phase {clock.phase + 1} of {FRAMEWORK_PHASES.length}, {countdown(clock.phaseLeftMs)} left in it
        </p>
        <p className="text-[17px] font-bold text-ink">{phase.name}</p>
        <p className="text-ui text-ink">“{phase.prompt}”</p>
      </section>

      <ol className="flex flex-col gap-0.5" aria-label="Phases">
        {FRAMEWORK_PHASES.map((p, i) => (
          <li key={p.name} className={cn('flex items-center justify-between gap-2 text-ui', i === clock.phase ? 'font-bold text-ink' : 'text-graphite')} aria-current={i === clock.phase ? 'step' : undefined}>
            <span className="flex items-center gap-1.5">
              {i < clock.phase ? <Check size={13} strokeWidth={1.5} aria-hidden /> : <span className="w-[13px]" aria-hidden />}
              {p.name}
            </span>
            <span className="tabular-nums">{config.phaseMinutes[i]} min</span>
          </li>
        ))}
      </ol>

      <section className="flex flex-col gap-2" aria-labelledby="mock-ask">
        <h3 id="mock-ask" className="text-ui font-bold text-ink">
          Ask the interviewer
        </h3>
        <p className="text-small text-graphite">Ask what you need. How each question rates is shown in the review.</p>
        <ul className="flex flex-col divide-y divide-rule border-y border-rule">
          {order.map((i) => {
            const q = problem.askTheInterviewer[i]!;
            return (
              <li key={q.q} className="flex flex-col gap-1 py-2">
                <span className="text-ui text-ink">
                  <MdInline text={q.q} />
                </span>
                {asked.has(i) ? (
                  <span className="text-ui text-ink">
                    <span className="text-graphite">Interviewer: </span>
                    <MdInline text={q.answer} />
                  </span>
                ) : (
                  <button
                    type="button"
                    className="self-start text-ui text-blueprint underline underline-offset-2"
                    onClick={() => setActive(problem.id, (m) => ({ ...m, asked: m.asked.includes(i) ? m.asked : [...m.asked, i] }))}
                  >
                    Ask
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      </section>

      <section className="flex flex-col gap-2" aria-labelledby="mock-reqs">
        <h3 id="mock-reqs" className="text-ui font-bold text-ink">
          Requirements so far
        </h3>
        <ol className="flex flex-col gap-1">
          {problem.parts.slice(0, Math.max(arrived, mock.part + 1)).map((p, i) => (
            <li key={p.id} className="text-ui text-ink">
              <MdInline text={p.requirement} />
              {i === mock.part && <span className="text-graphite"> (you are here)</span>}
            </li>
          ))}
        </ol>
      </section>

      {clock.phase >= FOLLOW_UP_PHASE && (
        <section className="flex flex-col gap-3" aria-labelledby="mock-follow">
          <h3 id="mock-follow" className="text-ui font-bold text-ink">
            Follow-up questions
          </h3>
          {followUps.map((f, i) => (
            <label key={f.q} className="flex flex-col gap-1 text-ui text-ink">
              <MdInline text={f.q} />
              <textarea
                value={mock.followUps[i] ?? ''}
                onChange={(e) => setActive(problem.id, (m) => ({ ...m, followUps: { ...m.followUps, [i]: e.target.value } }))}
                rows={3}
                className="rounded-control border border-rule bg-paper p-2 text-ui text-ink"
                placeholder="Your answer, in a sentence or two"
              />
            </label>
          ))}
        </section>
      )}

      <section className="flex flex-col gap-2" aria-labelledby="mock-diagram">
        <h3 id="mock-diagram" className="text-ui font-bold text-ink">
          Your class diagram
        </h3>
        <p className="text-small text-graphite">Draw it during the Class diagram phase and update it as parts arrive. It saves as you go.</p>
        <button type="button" className={cn(buttonClass.secondary, 'self-start')} onClick={onDraw}>
          <PenLine size={15} strokeWidth={1.5} aria-hidden />
          Draw your diagram
        </button>
      </section>
    </div>
  );
}

function MockReview({ problem, mock }: { problem: Problem; mock: ActiveMock }) {
  const session = useProblems((s) => s.mocks.find((m) => m.id === mock.id));
  const saveMock = useProblems((s) => s.saveMock);
  const setActive = useProblems((s) => s.setActive);
  const drawn = useUmlBuilder((s) => s.drills[`mock-${mock.id}`]?.diagram);
  const [files, setFiles] = useState<WsFile[] | null>(null);
  const part = problem.parts[mock.part]!;
  const config = MOCK_STYLES[mock.style];
  const ended = mock.ended!;

  useEffect(() => {
    let alive = true;
    void readDraft(mockPartId(mock, mock.part)).then((d) => alive && setFiles((d?.files ?? []).filter((f) => f.role === 'main')));
    return () => {
      alive = false;
    };
  }, [mock]);

  const learnerDiagram = drawn && drawn.classes.length > 0 ? toUmlDiagram(drawn) : null;
  const check = learnerDiagram ? checkUmlBuilder(diagramTask(problem, mock), learnerDiagram) : null;
  const marks = session?.rubric ?? {};
  const onMark = (i: number, mark: 'met' | 'partly' | 'missed') => {
    if (!session) return;
    const rubric = { ...session.rubric, [i]: mark };
    saveMock({ ...session, rubric, score: rubricScore(problem.rubric, rubric), reviewNext: reviewLessons(problem.rubric, rubric) });
  };
  const mustAsk = problem.askTheInterviewer.filter((q) => q.importance === 'mustAsk').length;
  const askedMust = problem.askTheInterviewer.filter((q, i) => q.importance === 'mustAsk' && mock.asked.includes(i)).length;
  const testsText = !ended.tests
    ? 'Not run: the code runner was offline'
    : !ended.tests.compiled
      ? "The code didn't compile"
      : `${ended.tests.passed} of ${ended.tests.total} passed`;

  return (
    <div className="mx-auto flex max-w-[1040px] flex-col gap-12 px-4 py-8 sm:px-8 lg:py-12">
      <header className="flex flex-col gap-3">
        <Link to={`/problems/${problem.id}`} className="inline-flex items-center gap-1.5 self-start text-ui text-graphite hover:text-ink">
          <ArrowLeft size={16} strokeWidth={1.5} aria-hidden />
          {problem.title}
        </Link>
        <h1 className="font-display text-title-sm font-semibold text-ink sm:text-title">Your mock interview: {problem.title}</h1>
        <p className="max-w-[70ch] text-body text-ink">Score yourself before you look at the reference, then compare your code and your diagram with it.</p>
        <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {(
            [
              ['Round', `${ROUND_STYLE_NAMES[mock.style]}, ${config.minutes} min`],
              ['Time used', `${ended.minutesUsed} of ${config.minutes} minutes`],
              ['Parts reached', `${mock.part + 1} of ${problem.parts.length}`],
              ['Tests and design checks', testsText],
            ] as const
          ).map(([label, value]) => (
            <div key={label} className="flex flex-col gap-1 rounded-panel border border-rule p-3">
              <dt className="text-small text-graphite">{label}</dt>
              <dd className="text-ui font-bold text-ink">{value}</dd>
            </div>
          ))}
        </dl>
        <p className="text-ui text-graphite">
          You asked {askedMust} of the {mustAsk} must-ask questions. {mock.part + 1 < problem.parts.length ? `Parts after Part ${mock.part + 1} were not reached, so their tests did not run.` : ''}
        </p>
      </header>

      <Section id="m-rubric" title="Score yourself" wide>
        <RubricCheck id={`mock-${mock.id}`} rubric={problem.rubric} marks={marks} onMark={onMark} />
        {files && (
          <AiReviewPanel
            title={`${problem.title}, a ${ROUND_STYLE_NAMES[mock.style]} mock interview that reached Part ${mock.part + 1}`}
            brief={partBrief(problem, mock.part)}
            rubric={problem.rubric}
            marks={marks}
            files={files.filter((f) => !f.path.endsWith('Test.java')).map((f) => ({ path: f.path, source: f.source }))}
          />
        )}
      </Section>

      <Section id="m-code" title="Your code beside the reference" wide>
        {files === null ? (
          <p className="text-ui text-graphite">Loading your code…</p>
        ) : (
          <SnapshotDiff before={files} after={part.solution} beforeLabel="Your code" afterLabel={`Reference for Part ${mock.part + 1}`} />
        )}
      </Section>

      <Section id="m-diagram" title="Your diagram beside the reference" wide>
        {check && (
          <p className="text-ui text-ink">
            Compared by class name: {check.classes.correct} of {check.classes.total} classes and {check.relations.correct} of {check.relations.total} relationships match the reference. A different name for the same idea counts as a
            miss here, so read the two side by side.
          </p>
        )}
        <div className="grid gap-4 lg:grid-cols-2">
          {learnerDiagram ? (
            <UmlDiagram diagram={learnerDiagram} title="Your diagram" />
          ) : (
            <p className="rounded-panel border border-dashed border-rule p-4 text-ui text-graphite">You didn't draw a diagram in this round. Drawing one early is part of what OOD discussion rounds judge.</p>
          )}
          <UmlDiagram diagram={part.diagram} title="The reference diagram" />
        </div>
        {check && check.issues.length > 0 && (
          <ul className="flex flex-col gap-1.5">
            {check.issues.slice(0, 10).map((issue, i) => (
              <li key={i} className="text-ui text-ink">
                <MdInline text={issue.message} />
              </li>
            ))}
          </ul>
        )}
      </Section>

      <Section id="m-ask" title="The questions you asked" wide>
        <AskInterviewer prompt={problem.prompt} questions={problem.askTheInterviewer} state={{ picked: mock.asked, revealed: true }} readOnly />
      </Section>

      <Section id="m-follow" title="Follow-up questions">
        <ul className="flex flex-col gap-5">
          {problem.followUps.slice(0, MOCK_FOLLOW_UPS).map((f, i) => (
            <li key={f.q} className="flex flex-col gap-2 border-t border-rule pt-3">
              <p className="text-body font-bold text-ink">
                <MdInline text={f.q} />
              </p>
              <p className="text-ui text-ink">
                <span className="text-graphite">You said: </span>
                {mock.followUps[i]?.trim() ? mock.followUps[i] : 'No answer.'}
              </p>
              <div className="border-l-[3px] border-success/60 pl-3">
                <p className="text-small text-graphite">A strong answer</p>
                <Md text={f.a} className="prose-lld" />
              </div>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="m-history" title="Your mock history" wide>
        <MockHistory />
      </Section>

      <div className="flex flex-wrap gap-2 border-t border-rule pt-6">
        <button type="button" className={buttonClass.primary} onClick={() => setActive(problem.id, null)}>
          Start another mock
        </button>
        <Link to={`/problems/${problem.id}?view=walkthrough`} className={buttonClass.secondary}>
          Open the walkthrough
        </Link>
        <Link to="/practice/mock" className={buttonClass.ghost}>
          All mock interviews
        </Link>
      </div>
    </div>
  );
}
