import { useEffect, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router';
import { CircleCheck, Star } from 'lucide-react';
import { lessonPath, lessonTitle, problemById, problems as writtenProblems } from '@content/index';
import { PATTERN_CATALOG } from '@content/pattern-catalog';
import { problemOutline, ROUND_STYLE_NAMES, type ProblemOutline } from '@content/problems/outline';
import { ROUND_STYLES, ROUND_STYLES_LAST_REVIEWED } from '@content/problems/roundStyles';
import type { RoundStyle } from '@content/types';
import { TIER_NAMES } from '@/components/problem/labels';
import { buttonClass, FlagshipMark } from '@/components/ui/primitives';
import { MdInline } from '@/lib/markdown';
import { problemPartsPassed, type ProblemPartsStatus } from '@/lib/status';
import { cn } from '@/lib/util';
import { useProgress } from '@/store/progress';

const STYLES: RoundStyle[] = ['OOD', 'MC', 'CD', 'PM', 'DS'];
const select = 'h-9 rounded-control border border-rule bg-paper px-2 text-ui text-ink hover:border-graphite';

function mentions(text: string, phrase: string): boolean {
  return new RegExp(`(^|[^A-Za-z])${phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}([^A-Za-z]|$)`).test(text);
}

/** Whether a problem uses a pattern: its walkthrough says so, or its outline row names it. */
function usesPattern(p: ProblemOutline, pattern: string): boolean {
  return Boolean(problemById(p.id)?.patterns.includes(pattern)) || mentions(p.concepts, pattern);
}

export function ProblemsPage() {
  const [params, setParams] = useSearchParams();
  const exercises = useProgress((s) => s.exercises);
  const query = params.get('q') ?? '';
  const tier = params.get('tier') ?? '';
  const style = params.get('style') ?? '';
  const length = params.get('length') ?? '';
  const pattern = params.get('pattern') ?? '';
  const flagship = params.get('flagship') === '1';
  const filtering = Boolean(query || tier || style || length || pattern || flagship);

  useEffect(() => {
    document.title = 'Problems | Blueprint LLD';
    const hash = window.location.hash.slice(1);
    if (hash) document.getElementById(hash)?.scrollIntoView();
  }, []);

  const setFilter = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  };

  const shown = useMemo(() => {
    const words = query.toLowerCase().split(/\s+/).filter(Boolean);
    return problemOutline.filter((p) => {
      if (tier && p.tier !== Number(tier)) return false;
      if (style && !p.styles.includes(style as RoundStyle)) return false;
      if (length && p.minutes !== Number(length)) return false;
      if (flagship && !p.flagship) return false;
      if (pattern && !usesPattern(p, pattern)) return false;
      const haystack = `${p.title} ${p.concepts} ${p.parts} ${problemById(p.id)?.patterns.join(' ') ?? ''}`.toLowerCase();
      return words.every((w) => haystack.includes(w));
    });
  }, [query, tier, style, length, pattern, flagship]);

  return (
    <div className="mx-auto flex max-w-[1040px] flex-col gap-10 px-4 py-8 sm:px-8 lg:py-12">
      <header className="flex max-w-[70ch] flex-col gap-3">
        <h1 className="font-display text-title-sm font-semibold text-ink sm:text-title">Problems</h1>
        <p className="text-body text-ink">
          46 interview problems in three tiers, each solved in Java with tests and delivered in two or three parts, the way interviewers add requirements mid-round. A star <Star size={14} strokeWidth={1.5} className="inline align-[-1px]" aria-hidden /> marks the ten flagship problems, which together cover the widest range of patterns,
          data structures and concurrency.
        </p>
        {writtenProblems.length < problemOutline.length && (
          <p className="text-ui text-graphite">
            {writtenProblems.length} of {problemOutline.length} are written in full.
          </p>
        )}
      </header>

      <section className="flex flex-col gap-4" aria-label="Filter the problems">
        <div className="flex flex-wrap items-end gap-3">
          <label className="flex min-w-[220px] flex-1 flex-col gap-1 text-small text-graphite">
            Search titles, concepts and patterns
            <input type="search" value={query} onChange={(e) => setFilter('q', e.target.value)} placeholder="For example: TreeMap, undo, rate" className={cn(select, 'w-full px-3')} />
          </label>
          <label className="flex flex-col gap-1 text-small text-graphite">
            Tier
            <select value={tier} onChange={(e) => setFilter('tier', e.target.value)} className={select}>
              <option value="">All tiers</option>
              {([1, 2, 3] as const).map((t) => (
                <option key={t} value={t}>
                  Tier {t}: {TIER_NAMES[t]}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1 text-small text-graphite">
            Round style
            <select value={style} onChange={(e) => setFilter('style', e.target.value)} className={select}>
              <option value="">All styles</option>
              {STYLES.map((s) => (
                <option key={s} value={s}>
                  {ROUND_STYLE_NAMES[s]}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1 text-small text-graphite">
            Length
            <select value={length} onChange={(e) => setFilter('length', e.target.value)} className={select}>
              <option value="">Any length</option>
              {[45, 60, 90].map((m) => (
                <option key={m} value={m}>
                  {m} minutes
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1 text-small text-graphite">
            Pattern
            <select value={pattern} onChange={(e) => setFilter('pattern', e.target.value)} className={select}>
              <option value="">Any pattern</option>
              {PATTERN_CATALOG.map((p) => (
                <option key={p.id} value={p.name}>
                  {p.name}
                </option>
              ))}
            </select>
          </label>
          <label className="flex h-9 items-center gap-2 text-ui text-ink">
            <input type="checkbox" checked={flagship} onChange={(e) => setFilter('flagship', e.target.checked ? '1' : '')} className="size-4 accent-blueprint" />
            Flagship only
          </label>
        </div>
        <div className="flex flex-wrap items-center gap-3 text-ui text-graphite" role="status">
          <span>
            Showing {shown.length} of {problemOutline.length}
          </span>
          {filtering && (
            <button type="button" className={buttonClass.ghost} onClick={() => setParams({}, { replace: true })}>
              Clear the filters
            </button>
          )}
        </div>
      </section>

      <section className="flex flex-col gap-8" aria-label="The problem bank">
        {([1, 2, 3] as const).map((t) => {
          const rows = shown.filter((p) => p.tier === t);
          if (rows.length === 0) return null;
          return (
            <div key={t} className="flex flex-col gap-2">
              <h2 className="text-h3 font-bold text-ink">
                Tier {t}: {TIER_NAMES[t]}
              </h2>
              <ul className="divide-y divide-rule border-y border-rule">
                {rows.map((p) => (
                  <ProblemRow key={p.id} problem={p} status={problemPartsPassed(p.id, exercises)} />
                ))}
              </ul>
            </div>
          );
        })}
        {shown.length === 0 && <p className="text-body text-graphite">No problem matches every filter. Clear one or two to see more.</p>}
      </section>

      <section className="flex flex-col gap-4" aria-labelledby="styles">
        <div className="flex max-w-[70ch] flex-col gap-2">
          <h2 id="styles" className="font-display text-h2 font-semibold text-ink">
            The five round styles
          </h2>
          <p className="text-[17px] leading-7 text-ink">
            These come from candidate reports, and formats vary by team, level and year, so no company is claimed to ask any specific question. Last reviewed {ROUND_STYLES_LAST_REVIEWED}.
          </p>
        </div>
        <ul className="grid gap-3 md:grid-cols-2">
          {ROUND_STYLES.map((s) => (
            <li key={s.id} id={`style-${s.id}`} className="flex flex-col gap-2 rounded-panel border border-rule p-4">
              <p className="flex flex-wrap items-baseline justify-between gap-2">
                <span className="text-[17px] font-bold text-ink">{s.name}</span>
                <span className="text-small text-graphite">{s.length}</span>
              </p>
              <p className="text-ui text-ink">{s.what}.</p>
              <p className="text-small text-graphite">Commonly reported at {s.reportedAt}.</p>
              <p className="text-small text-graphite">
                Prepare with{' '}
                {s.lessons.map((id, i) => (
                  <span key={id}>
                    {i > 0 && (i === s.lessons.length - 1 ? ' and ' : ', ')}
                    <Link to={lessonPath(id)} className="text-blueprint underline underline-offset-2">
                      {lessonTitle(id)}
                    </Link>
                  </span>
                ))}
                .
              </p>
              <div className="flex flex-wrap gap-x-4 gap-y-1 pt-1">
                <button type="button" className="text-ui text-blueprint underline underline-offset-2" onClick={() => setFilter('style', s.id)}>
                  Show its problems
                </button>
                <Link to={`/practice/mock?style=${s.id}`} className="text-ui text-blueprint underline underline-offset-2">
                  Practice it as a mock interview
                </Link>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function ProblemRow({ problem: p, status }: { problem: ProblemOutline; status: ProblemPartsStatus | null }) {
  const written = status !== null;
  return (
    <li id={p.id} className="flex scroll-mt-20 flex-col gap-1 py-3 target:bg-signal-wash">
      <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span className="w-8 shrink-0 text-ui tabular-nums text-graphite">{p.number}</span>
        {written ? (
          <Link to={`/problems/${p.id}`} className="text-[17px] font-bold text-ink underline decoration-rule underline-offset-4 hover:decoration-blueprint">
            {p.flagship && <FlagshipMark />}
            {p.title}
          </Link>
        ) : (
          <span className="text-[17px] font-bold text-ink">
            {p.flagship && <FlagshipMark />}
            {p.title}
          </span>
        )}
        <span className="text-ui text-graphite">
          {p.styles.map((s) => ROUND_STYLE_NAMES[s]).join(', ')}, {p.minutes} min
        </span>
        {status?.started && (
          <span className={cn('inline-flex items-center gap-1 text-small sm:ml-auto', status.passed === status.total ? 'text-success' : 'text-graphite')}>
            {status.passed === status.total && <CircleCheck size={14} strokeWidth={1.5} aria-hidden />}
            {status.passed} of {status.total} parts pass
          </span>
        )}
        {!written && <span className="text-small text-graphite sm:ml-auto">Not in this build yet</span>}
      </p>
      <p className="pl-11 text-ui text-ink">
        <MdInline text={p.concepts} />
      </p>
      <p className="pl-11 text-small text-graphite">
        <MdInline text={p.parts} />
      </p>
    </li>
  );
}
