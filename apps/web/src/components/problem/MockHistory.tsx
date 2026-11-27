import { useState } from 'react';
import { Link } from 'react-router';
import { problemById } from '@content/index';
import { ROUND_STYLE_NAMES } from '@content/problems/outline';
import { cn } from '@/lib/util';
import { useProblems, type MockSession } from '@/store/problems';

const day = (at: number) => new Date(at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

function testsText(m: MockSession): string {
  if (!m.tests) return 'Not run';
  if (!m.tests.compiled) return 'Did not compile';
  return `${m.tests.passed} of ${m.tests.total}`;
}

/** One bar per session, oldest first, with the score on hover or focus. A single series, so no legend. */
function ScoreBars({ sessions }: { sessions: MockSession[] }) {
  const [hover, setHover] = useState<number | null>(null);
  const shown = sessions.slice(-24);
  const active = hover === null ? null : shown[hover];
  return (
    <figure className="flex flex-col gap-2">
      <figcaption className="text-ui font-bold text-ink">Rubric score of each mock, oldest first</figcaption>
      <div className="relative">
        <div className="pointer-events-none absolute inset-x-0 top-0 border-t border-dashed border-rule" aria-hidden />
        <div className="pointer-events-none absolute inset-x-0 top-1/2 border-t border-dashed border-rule" aria-hidden />
        <span className="pointer-events-none absolute -top-2.5 right-0 bg-canvas pl-1 text-small text-graphite" aria-hidden>
          100
        </span>
        <span className="pointer-events-none absolute top-[calc(50%-10px)] right-0 bg-canvas pl-1 text-small text-graphite" aria-hidden>
          50
        </span>
        <ol className="flex h-36 items-end gap-[2px] border-b border-graphite pr-8" onMouseLeave={() => setHover(null)}>
          {shown.map((m, i) => (
            <li key={m.id} className="flex h-full max-w-8 min-w-2 flex-1">
              <button
                type="button"
                className="flex h-full w-full items-end px-[3px] focus-visible:outline-2 focus-visible:outline-blueprint"
                onMouseEnter={() => setHover(i)}
                onFocus={() => setHover(i)}
                onBlur={() => setHover(null)}
                aria-label={`${day(m.startedAt)}, ${problemById(m.problemId)?.title ?? m.problemId}, ${ROUND_STYLE_NAMES[m.style]}: ${m.score} of 100`}
              >
                <span className={cn('w-full rounded-t-[4px] bg-blueprint', hover !== null && hover !== i && 'opacity-50')} style={{ height: `${Math.max(m.score, 1)}%` }} />
              </button>
            </li>
          ))}
        </ol>
        {active && (
          <div className="pointer-events-none absolute -top-14 left-0 z-10 rounded-control border border-rule bg-paper px-3 py-1.5 text-small text-ink shadow-pop" role="status">
            <span className="font-bold">{active.score} of 100</span>, {problemById(active.problemId)?.title ?? active.problemId}, {ROUND_STYLE_NAMES[active.style]}, {day(active.startedAt)}
          </div>
        )}
      </div>
    </figure>
  );
}

/** Mock interview history (spec section 9): scores over time, and every session in a table. */
export function MockHistory({ problemId }: { problemId?: string }) {
  const all = useProblems((s) => s.mocks);
  const sessions = problemId ? all.filter((m) => m.problemId === problemId) : all;
  if (sessions.length === 0) {
    return <p className="text-ui text-graphite">No finished mock interviews yet. Your scores appear here after each one.</p>;
  }
  return (
    <div className="flex flex-col gap-5">
      {sessions.length > 1 && <ScoreBars sessions={sessions} />}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[520px] border-collapse text-left text-ui">
          <caption className="sr-only">Every mock interview, newest first</caption>
          <thead>
            <tr className="border-b border-rule text-small text-graphite">
              <th className="py-2 pr-3 font-normal">Date</th>
              <th className="py-2 pr-3 font-normal">Problem</th>
              <th className="py-2 pr-3 font-normal">Style</th>
              <th className="py-2 pr-3 font-normal">Minutes</th>
              <th className="py-2 pr-3 font-normal">Tests</th>
              <th className="py-2 font-normal">Score</th>
            </tr>
          </thead>
          <tbody>
            {[...sessions].reverse().map((m) => (
              <tr key={m.id} className="border-b border-rule">
                <td className="py-2 pr-3 text-graphite tabular-nums">{day(m.startedAt)}</td>
                <td className="py-2 pr-3">
                  <Link to={`/problems/${m.problemId}`} className="text-ink underline decoration-rule underline-offset-4 hover:decoration-blueprint">
                    {problemById(m.problemId)?.title ?? m.problemId}
                  </Link>
                </td>
                <td className="py-2 pr-3 text-ink">{ROUND_STYLE_NAMES[m.style]}</td>
                <td className="py-2 pr-3 text-ink tabular-nums">{m.minutesUsed}</td>
                <td className="py-2 pr-3 text-ink tabular-nums">{testsText(m)}</td>
                <td className="py-2 font-bold text-ink tabular-nums">{m.score}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
