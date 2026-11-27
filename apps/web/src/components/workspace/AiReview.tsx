/**
 * The optional AI design review (spec section 9): off by default, and only after the learner's own
 * self-review. The runner sends the code and the rubric to the Anthropic API with its own key, and
 * the comments cite rubric areas and lines. It never replaces the tests.
 */
import { useState } from 'react';
import { Link } from 'react-router';
import type { Problem } from '@content/types';
import { rubricArea } from '@content/problems/rubric';
import { buttonClass } from '@/components/ui/primitives';
import { MdInline } from '@/lib/markdown';
import { fileName } from '@/lib/util';
import type { ReviewComment } from '@/runner/types';
import { RunnerOfflineError } from '@/runner/JavaRunner';
import { useJavaRunner, useReviewStatus } from '@/runner/useRunner';
import type { RubricMark } from '@/store/problems';
import { useSettings } from '@/store/settings';

/** Settings → AI design review: whether the runner, which holds the API key, has the review on. */
export function AiReviewStatus() {
  const { status, model } = useReviewStatus();
  if (status === 'checking') return null;
  if (status === 'offline') return <p className="text-small text-graphite">The runner isn't running, so it can't review yet.</p>;
  return status === 'on' ? (
    <p className="text-small text-ink">The runner has the review on, with {model}.</p>
  ) : (
    <p className="text-small text-graphite">
      The runner has it off. Start the runner with <code className="inline-code">BLUEPRINT_AI_REVIEW=on</code> and an Anthropic API key in{' '}
      <code className="inline-code">ANTHROPIC_API_KEY</code>.
    </p>
  );
}

type Props = {
  title: string;
  brief: string;
  rubric: Problem['rubric'];
  marks: Record<number, RubricMark>;
  files: { path: string; source: string }[];
  /** Opens a file at a line, where the review sits beside an editor. */
  onJump?: (path: string, line: number) => void;
};

type ReviewState =
  | { kind: 'idle' }
  | { kind: 'running' }
  | { kind: 'done'; summary: string; comments: ReviewComment[]; model: string }
  | { kind: 'error'; message: string };

/** Under a rubric: ask for the AI review once every item has the learner's own mark. */
export function AiReviewPanel({ title, brief, rubric, marks, files, onJump }: Props) {
  const enabled = useSettings((s) => s.aiReview);
  const runner = useJavaRunner();
  const { status } = useReviewStatus();
  const [review, setReview] = useState<ReviewState>({ kind: 'idle' });
  if (!enabled) return null;

  const allMarked = rubric.every((_, i) => marks[i]);
  const available = status === 'on';

  const ask = async () => {
    setReview({ kind: 'running' });
    try {
      const result = await runner.review({
        title,
        brief,
        rubric: rubric.map((item, i) => ({ area: item.area, name: rubricArea(item.area).name, item: item.item, mark: marks[i]! })),
        files,
      });
      if (result.status === 'ok') setReview({ kind: 'done', summary: result.summary, comments: result.comments, model: result.model });
      else setReview({ kind: 'error', message: result.error });
    } catch (error) {
      setReview({ kind: 'error', message: error instanceof RunnerOfflineError ? "The runner isn't running, so it can't review. Start it and try again." : String(error instanceof Error ? error.message : error) });
    }
  };

  return (
    <section aria-labelledby="ai-review-heading" className="flex flex-col gap-3 border-t border-rule pt-4">
      <h3 id="ai-review-heading" className="text-ui font-bold text-ink">
        AI design review
      </h3>
      {!allMarked && <p className="text-ui text-graphite">Mark every item above first: the AI review comes after your own.</p>}
      {allMarked && !available && (
        <p className="text-ui text-graphite">
          {status === 'offline' ? "The runner isn't running." : 'The runner has the review off.'} See{' '}
          <Link to="/settings" className="text-blueprint underline underline-offset-2">
            Settings
          </Link>{' '}
          for how to turn it on.
        </p>
      )}
      {allMarked && available && review.kind !== 'running' && (
        <div className="flex flex-col gap-2">
          <p className="text-ui text-ink">The runner sends your code and your marks to the Anthropic API. Its comments point at rubric areas and lines; the tests still decide what works.</p>
          <button type="button" className={`${buttonClass.secondary} self-start`} onClick={() => void ask()}>
            {review.kind === 'done' ? 'Review it again' : 'Ask for an AI review'}
          </button>
        </div>
      )}
      {review.kind === 'running' && (
        <p className="text-ui text-ink" role="status">
          Reviewing your code. A careful review can take a minute or two.
        </p>
      )}
      {review.kind === 'error' && (
        <p className="border-l-[3px] border-alert pl-3 text-ui text-ink" role="alert">
          {review.message}
        </p>
      )}
      {review.kind === 'done' && <ReviewResultView summary={review.summary} comments={review.comments} model={review.model} rubric={rubric} onJump={onJump} />}
    </section>
  );
}

function ReviewResultView({ summary, comments, model, rubric, onJump }: { summary: string; comments: ReviewComment[]; model: string; rubric: Problem['rubric']; onJump?: (path: string, line: number) => void }) {
  const areas = [...new Set(rubric.map((r) => r.area))].filter((area) => comments.some((c) => c.area === area));
  return (
    <div className="flex flex-col gap-3" role="status">
      {summary && (
        <p className="text-ui text-ink">
          <MdInline text={summary} />
        </p>
      )}
      {comments.length === 0 && <p className="text-ui text-graphite">No line-level comments: nothing stood out beyond what the tests check.</p>}
      {areas.map((area) => (
        <div key={area} className="flex flex-col gap-1.5">
          <p className="text-small font-bold text-graphite">{rubricArea(area).name}</p>
          <ul className="flex flex-col gap-2">
            {comments
              .filter((c) => c.area === area)
              .map((c, i) => (
                <li key={`${c.file}:${c.line}:${i}`} className="text-ui text-ink">
                  {onJump ? (
                    <button type="button" className="mr-1.5 font-mono text-[13px] text-blueprint underline underline-offset-2" onClick={() => onJump(c.file, c.line)}>
                      {fileName(c.file)}:{c.line}
                    </button>
                  ) : (
                    <span className="mr-1.5 font-mono text-[13px] text-graphite">
                      {fileName(c.file)}:{c.line}
                    </span>
                  )}
                  <MdInline text={c.comment} />
                </li>
              ))}
          </ul>
        </div>
      ))}
      <p className="text-small text-graphite">Written by {model}. A model can be wrong: weigh each comment against the brief and the tests.</p>
    </div>
  );
}
