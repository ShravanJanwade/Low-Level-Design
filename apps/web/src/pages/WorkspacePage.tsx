import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
import { ArrowLeft } from 'lucide-react';
import { exerciseById, lessonById, problemPartById } from '@content/index';
import { isWorked, type Exercise, type Lesson, type Problem } from '@content/types';
import { ContentLoading } from '@/components/ui/Loading';
import { buttonClass } from '@/components/ui/primitives';
import { ProblemSelfReview, SelfReview } from '@/components/workspace/SelfReview';
import { Workspace, type WorkspaceSpec } from '@/components/workspace/Workspace';
import { MdInline } from '@/lib/markdown';
import { partExercise, partStates, readDraft, startPart, type PartState } from '@/lib/problemParts';
import { useExercise, useLesson, useProblem } from '@/lib/useContent';
import { classNameOf, cn } from '@/lib/util';
import { useHydrated } from '@/store/hydration';
import { problemProgress, useProblems } from '@/store/problems';
import { useProgress } from '@/store/progress';
import { NotFoundPage } from './NotFoundPage';

function exerciseSpec(exercise: Exercise): WorkspaceSpec {
  return {
    id: exercise.id,
    title: exercise.title,
    kind: 'exercise',
    exercise,
    lesson: lessonById(exercise.lessonId),
    starter: [
      ...[...exercise.starter]
        .sort((a, b) => Number(b.path === exercise.openFirst) - Number(a.path === exercise.openFirst))
        .map((f) => ({ path: f.path, source: f.source, role: 'main' as const })),
      ...exercise.visibleTests.map((f) => ({ path: f.path, source: f.source, role: 'test' as const })),
    ],
    mainClass: exercise.mainClass,
    brief: exercise.brief,
    hints: exercise.hints,
    diagram: exercise.diagram,
    sideTabs: [{ id: 'review', label: 'Self-review', content: <SelfReview exercise={exercise} />, last: true }],
  };
}

function exampleSpec(id: string, lesson: Lesson): WorkspaceSpec | null {
  if (isWorked(lesson)) return null;
  return {
    id,
    title: `Example from lesson ${lesson.number}`,
    kind: 'example',
    lesson,
    starter: lesson.example.files.map((f) => ({ path: f.path, source: f.source, role: 'main' as const })),
    mainClass: lesson.example.mainClass || classNameOf(lesson.example.files[0]?.path ?? ''),
  };
}

/** /workspace/:exerciseId, also used for lesson examples (example-<lessonId>) and problem parts (<problemId>-p<n>). */
export default function WorkspacePage() {
  const { exerciseId = '' } = useParams();
  const part = problemPartById(exerciseId);
  const exampleOf = exerciseId.startsWith('example-') ? exerciseId.slice('example-'.length) : null;
  const known = exampleOf ? Boolean(lessonById(exampleOf)) : Boolean(exerciseById(exerciseId));
  const exercise = useExercise(!part && !exampleOf && known ? exerciseId : null);
  const lesson = useLesson(!part && exampleOf && known ? exampleOf : null);

  if (part) return <ProblemPartWorkspace key={exerciseId} problemId={part.problem.id} index={part.index} />;
  if (!known) return <NotFoundPage />;
  const loaded = exampleOf ? lesson : exercise;
  if (loaded.status === 'loading') return <ContentLoading label="Opening the workspace" />;
  const spec = exampleOf ? (lesson.status === 'ready' ? exampleSpec(exerciseId, lesson.value) : null) : exercise.status === 'ready' ? exerciseSpec(exercise.value) : null;
  if (!spec) return <NotFoundPage />;
  return <Workspace key={spec.id} spec={spec} />;
}

const problemPath = (problem: Problem, view?: 'walkthrough') => `/problems/${problem.id}${view ? '?view=walkthrough' : ''}`;

/** The banner that tells the learner where the round goes next. */
function nextStep(problem: Problem, index: number, states: PartState[]) {
  const state = states[index];
  const next = problem.parts[index + 1];
  if (state !== 'visible' && state !== 'passed') return undefined;
  if (next) {
    const requirement = next.requirement.replace(/^Part \d: /, '');
    return (
      <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <span>
          Part {index + 1}'s tests pass. The interviewer adds a requirement:{' '}
          <strong className="font-bold">{requirement.charAt(0).toUpperCase() + requirement.slice(1)}</strong>
        </span>
        <Link to={`/workspace/${next.exerciseId}`} className="font-bold text-blueprint underline underline-offset-2">
          Go to Part {index + 2}
        </Link>
      </p>
    );
  }
  return (
    <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
      <span>{state === 'passed' ? 'Every test and design check passes. Compare your design with the walkthrough.' : 'The visible tests pass. Submit to run the hidden tests and design checks too.'}</span>
      <Link to={problemPath(problem, 'walkthrough')} className="font-bold text-blueprint underline underline-offset-2">
        Open the walkthrough
      </Link>
    </p>
  );
}

function partSpec(problem: Problem, index: number, states: PartState[]): WorkspaceSpec {
  const exercise = partExercise(problem, index);
  const part = problem.parts[index]!;
  return {
    ...exerciseSpec(exercise),
    lesson: undefined,
    backTo: { label: problem.title, href: problemPath(problem) },
    parts: problem.parts.map((p, i) => ({
      label: `Part ${i + 1}`,
      href: `/workspace/${p.exerciseId}`,
      state: i === index ? 'current' : states[i] === 'locked' ? 'locked' : 'open',
      lockedReason: `Arrives when Part ${i}'s tests pass`,
    })),
    banner: nextStep(problem, index, states),
    diagram: part.diagram,
    diagramIsSpoiler: true,
    sideTabs: [{ id: 'review', label: 'Self-review', content: <ProblemSelfReview problem={problem} index={index} />, last: true }],
  };
}

/** A problem part in the workspace, after the gates: unlocked, and with a draft to open. */
function ProblemPartWorkspace({ problemId, index }: { problemId: string; index: number }) {
  const loaded = useProblem(problemId);
  const exercises = useProgress((s) => s.exercises);
  const progress = useProblems((s) => problemProgress(s.problems, problemId));
  const updateProblem = useProblems((s) => s.update);
  const progressReady = useHydrated(useProgress);
  const problemsReady = useHydrated(useProblems);
  const ready = progressReady && problemsReady;
  const [draft, setDraft] = useState<'checking' | 'none' | 'ready'>('checking');
  const exerciseId = `${problemId}-p${index + 1}`;

  useEffect(() => {
    let alive = true;
    void readDraft(exerciseId).then((d) => alive && setDraft(d ? 'ready' : 'none'));
    return () => {
      alive = false;
    };
  }, [exerciseId]);

  if (loaded.status === 'loading' || draft === 'checking' || !ready) return <ContentLoading label="Opening the workspace" />;
  if (loaded.status === 'missing') return <NotFoundPage />;
  const problem = loaded.value;
  const states = partStates(problem, exercises, progress);

  if (states[index] === 'locked') {
    return (
      <PartGate problem={problem} index={index} title={`Part ${index + 1} hasn't arrived yet`}>
        <p className="text-body text-ink">
          It arrives when Part {index}'s tests pass, the way an interviewer adds a requirement once the last one works. You can also open it now, as you might ask an interviewer what comes next.
        </p>
        <div className="flex flex-wrap gap-2">
          <Link to={`/workspace/${problem.parts[index - 1]!.exerciseId}`} className={buttonClass.primary}>
            Back to Part {index}
          </Link>
          <button type="button" className={buttonClass.secondary} onClick={() => updateProblem(problemId, (p) => ({ ...p, openedEarly: [...new Set([...p.openedEarly, index])] }))}>
            Open Part {index + 1} now
          </button>
        </div>
      </PartGate>
    );
  }

  if (draft === 'none' && index > 0) {
    return <StartPartChoice problem={problem} index={index} onStarted={() => setDraft('ready')} />;
  }

  const spec = partSpec(problem, index, states);
  return <Workspace key={spec.id} spec={spec} />;
}

function PartGate({ problem, index, title, children }: { problem: Problem; index: number; title: string; children: React.ReactNode }) {
  useEffect(() => {
    document.title = `${problem.title}: Part ${index + 1} | Blueprint LLD`;
  }, [problem.title, index]);
  return (
    <div className="mx-auto flex min-h-dvh max-w-[640px] flex-col justify-center gap-5 px-4 py-12">
      <Link to={problemPath(problem)} className="inline-flex items-center gap-1.5 text-ui text-graphite hover:text-ink">
        <ArrowLeft size={16} strokeWidth={1.5} aria-hidden />
        {problem.title}
      </Link>
      <p className="text-small text-graphite">
        Part {index + 1} of {problem.parts.length}
      </p>
      <h1 className="font-display text-title-sm font-semibold text-ink">{title}</h1>
      {children}
    </div>
  );
}

/** The first visit to a later part: keep your own code from the last part, or start from the reference. */
function StartPartChoice({ problem, index, onStarted }: { problem: Problem; index: number; onStarted: () => void }) {
  const part = problem.parts[index]!;
  const previous = problem.parts[index - 1]!;
  const [mine, setMine] = useState<boolean | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let alive = true;
    void readDraft(previous.exerciseId).then((d) => alive && setMine(Boolean(d)));
    return () => {
      alive = false;
    };
  }, [previous.exerciseId]);

  const start = async (from: 'mine' | 'reference') => {
    setBusy(true);
    await startPart(problem, index, from);
    onStarted();
  };

  const option = 'flex flex-col items-start gap-1 rounded-panel border p-4 text-left disabled:opacity-50';
  return (
    <PartGate problem={problem} index={index} title={`Part ${index + 1} has arrived`}>
      <p className="border-l-[3px] border-blueprint pl-4 text-[18px] leading-7 text-ink">
        <MdInline text={part.requirement} />
      </p>
      <p className="text-body text-ink">How do you want to start it?</p>
      <div className="flex flex-col gap-3">
        <button type="button" className={cn(option, 'border-blueprint hover:bg-blueprint-wash')} disabled={busy || mine === false} onClick={() => void start('mine')}>
          <span className="text-ui font-bold text-ink">Keep my code from Part {index}</span>
          <span className="text-ui text-graphite">
            {mine === false
              ? `You haven't written any Part ${index} code in this browser yet.`
              : `Your files carry over, with the new files Part ${index + 1} adds and its tests. If the tests call methods your code doesn't have yet, the compiler names them. This is how a real round goes.`}
          </span>
        </button>
        <button type="button" className={cn(option, 'border-rule hover:border-graphite')} disabled={busy} onClick={() => void start('reference')}>
          <span className="text-ui font-bold text-ink">Start from the reference</span>
          <span className="text-ui text-graphite">Part {index + 1}'s starter, built on the reference solution to Part {index}.</span>
        </button>
      </div>
    </PartGate>
  );
}
