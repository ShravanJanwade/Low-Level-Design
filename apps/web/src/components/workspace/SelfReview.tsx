import { useMemo } from 'react';
import type { Exercise, Problem } from '@content/types';
import { RUBRIC_AREAS } from '@content/problems/rubric';
import { RubricCheck } from '@/components/problem/RubricCheck';
import { partBrief } from '@/lib/problemParts';
import { problemProgress, useProblems } from '@/store/problems';
import { exerciseProgress, useProgress } from '@/store/progress';
import { AiReviewPanel } from './AiReview';
import { useWorkspace } from './WorkspaceContext';

/**
 * The shared rubric (spec section 9) for a lesson exercise: every area, each worth the same, linked
 * to the lesson that teaches it. Thread safety counts only in concurrency exercises, and time
 * management only in timed rounds, so a lesson exercise leaves it out.
 */
export function exerciseRubric(exercise: Exercise): Problem['rubric'] {
  const areas = RUBRIC_AREAS.filter((a) => a.id !== 'time' && (a.id !== 'threadSafety' || exercise.kind === 'concurrency'));
  const each = Math.floor(100 / areas.length);
  return areas.map((a, i) => ({ area: a.id, item: a.description, weight: i === areas.length - 1 ? 100 - each * (areas.length - 1) : each, lessonId: a.lessonId }));
}

/**
 * A problem part's Self-review: the problem's own weighted rubric, with the same marks as its
 * walkthrough, so scoring here and there is one score.
 */
export function ProblemSelfReview({ problem, index }: { problem: Problem; index: number }) {
  const attempts = useProgress((s) => exerciseProgress(s.exercises, problem.parts[index]!.exerciseId).attempts);
  const marks = useProblems((s) => problemProgress(s.problems, problem.id).rubric);
  const update = useProblems((s) => s.update);
  const workspace = useWorkspace();
  if (attempts === 0) {
    return <p className="text-ui text-ink">Run the tests first. Then score the design as it stands after this part, on the rubric the walkthrough uses.</p>;
  }
  return (
    <div className="flex flex-col gap-3">
      <p className="text-ui text-ink">The walkthrough uses this rubric too, and shares your marks. Each miss links to the lesson that teaches it.</p>
      <RubricCheck id={`part-${problem.id}`} rubric={problem.rubric} marks={marks} onMark={(i, mark) => update(problem.id, (p) => ({ ...p, rubric: { ...p.rubric, [i]: mark } }))} />
      <AiReviewPanel
        title={`${problem.title}, Part ${index + 1}`}
        brief={partBrief(problem, index)}
        rubric={problem.rubric}
        marks={marks}
        files={(workspace?.files ?? []).filter((f) => f.role === 'main').map((f) => ({ path: f.path, source: f.source }))}
        onJump={workspace?.jump}
      />
    </div>
  );
}

/** Workspace → Self-review: score your design after the tests, with misses linked to their lessons. */
export function SelfReview({ exercise }: { exercise: Exercise }) {
  const attempts = useProgress((s) => exerciseProgress(s.exercises, exercise.id).attempts);
  const review = useProgress((s) => s.reviews[exercise.id]);
  const markReview = useProgress((s) => s.markReview);
  const workspace = useWorkspace();
  const rubric = useMemo(() => exerciseRubric(exercise), [exercise]);
  const marks = Object.fromEntries(rubric.flatMap((item, i) => (review?.[item.area] ? [[i, review[item.area]!] as const] : [])));

  if (attempts === 0) {
    return (
      <p className="text-ui text-ink">
        Run the tests or submit first. Then score your design here: the tests check what the code does, and this rubric covers the rest, from responsibilities to naming.
      </p>
    );
  }
  return (
    <div className="flex flex-col gap-3">
      <p className="text-ui text-ink">The tests check behavior; this rubric covers the design. Problems and mock interviews score against the same areas, and each miss links to the lesson that teaches it.</p>
      <RubricCheck id={`exercise-${exercise.id}`} rubric={rubric} marks={marks} onMark={(i, mark) => markReview(exercise.id, rubric[i]!.area, mark)} />
      <AiReviewPanel
        title={exercise.title}
        brief={exercise.brief}
        rubric={rubric}
        marks={marks}
        files={(workspace?.files ?? []).filter((f) => f.role === 'main').map((f) => ({ path: f.path, source: f.source }))}
        onJump={workspace?.jump}
      />
    </div>
  );
}
