import { Link } from 'react-router';
import type { Problem } from '@content/types';
import { lessonPath, lessonTitle } from '@content/index';
import { rubricArea } from '@content/problems/rubric';
import { MdInline } from '@/lib/markdown';
import { cn } from '@/lib/util';
import { rubricScore, type RubricMark } from '@/store/problems';

export const MARK_LABEL: Record<RubricMark, string> = { met: 'Met', partly: 'Partly', missed: 'Missed' };
const MARKS: RubricMark[] = ['met', 'partly', 'missed'];

/** Lessons behind the rubric items marked missed or partly met, without repeats. */
export function reviewLessons(rubric: Problem['rubric'], marks: Record<number, RubricMark>): string[] {
  return [...new Set(rubric.flatMap((item, i) => (marks[i] === 'missed' || marks[i] === 'partly' ? [item.lessonId] : [])))];
}

/**
 * The self-assessment rubric (spec sections 7 and 9): mark each item met, partly met or missed; the
 * weighted score updates, and misses link to the lessons that teach them.
 */
export function RubricCheck({ id, rubric, marks, onMark }: { id: string; rubric: Problem['rubric']; marks: Record<number, RubricMark>; onMark: (index: number, mark: RubricMark) => void }) {
  const marked = rubric.filter((_, i) => marks[i]).length;
  const review = reviewLessons(rubric, marks);
  return (
    <div className="flex flex-col gap-4">
      <ol className="flex flex-col divide-y divide-rule border-y border-rule">
        {rubric.map((item, i) => (
          <li key={item.item} className="flex flex-col gap-3 py-3 sm:flex-row sm:items-start sm:gap-6">
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <span className="text-small text-graphite">
                {rubricArea(item.area).name}, {item.weight} {item.weight === 1 ? 'point' : 'points'}
              </span>
              <span className="text-[16px] leading-6 text-ink">
                <MdInline text={item.item} />
              </span>
            </div>
            <fieldset className="flex shrink-0 gap-1">
              <legend className="sr-only">
                How did you do on: <MdInline text={item.item} plain />
              </legend>
              {MARKS.map((m) => (
                <label key={m} className="cursor-pointer">
                  <input type="radio" name={`${id}-rubric-${i}`} className="peer sr-only" checked={marks[i] === m} onChange={() => onMark(i, m)} />
                  <span
                    className={cn(
                      'inline-flex h-8 items-center rounded-control border px-3 text-ui peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-blueprint',
                      marks[i] === m
                        ? m === 'met'
                          ? 'border-success bg-success-wash text-ink'
                          : m === 'partly'
                            ? 'border-signal bg-signal-wash text-ink'
                            : 'border-alert bg-alert-wash text-ink'
                        : 'border-rule text-graphite hover:border-graphite',
                    )}
                  >
                    {MARK_LABEL[m]}
                  </span>
                </label>
              ))}
            </fieldset>
          </li>
        ))}
      </ol>
      <p className="text-body text-ink" role="status">
        <span className="font-bold">
          Your score: {rubricScore(rubric, marks)} of 100.
        </span>{' '}
        {marked < rubric.length ? `${rubric.length - marked} ${rubric.length - marked === 1 ? 'item is' : 'items are'} not marked yet and count as missed.` : 'Every item is marked.'}
      </p>
      {review.length > 0 && (
        <div className="flex flex-col gap-2">
          <p className="text-ui font-bold text-ink">Review next</p>
          <ul className="flex flex-col gap-1">
            {review.map((lessonId) => (
              <li key={lessonId}>
                <Link to={lessonPath(lessonId)} className="text-ui text-blueprint underline underline-offset-2">
                  {lessonTitle(lessonId)}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
