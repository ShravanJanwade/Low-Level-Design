import { Link, useNavigate, useSearchParams } from 'react-router';
import { problemById, problems } from '@content/index';
import { MOCK_STYLES } from '@content/problems/framework';
import { ROUND_STYLE_NAMES } from '@content/problems/outline';
import type { RoundStyle } from '@content/types';
import { buttonClass, FlagshipMark } from '@/components/ui/primitives';
import { cn } from '@/lib/util';
import { useProblems } from '@/store/problems';
import { TIER_NAMES } from './labels';
import { MockHistory } from './MockHistory';

const STYLES: RoundStyle[] = ['OOD', 'DS', 'CD', 'PM', 'MC'];

/** Practice → Mock interviews: pick a round style and a problem, or a random one from a tier. */
export function MockPicker() {
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const active = useProblems((s) => s.active);
  const wanted = params.get('style') as RoundStyle | null;
  const style: RoundStyle = wanted && STYLES.includes(wanted) ? wanted : 'OOD';
  const candidates = problems.filter((p) => p.styles.includes(style));
  const inProgress = Object.values(active);

  const random = (tier: 1 | 2 | 3) => {
    const pool = candidates.filter((p) => p.tier === tier);
    const pick = pool[Math.floor(Math.random() * pool.length)];
    if (pick) navigate(`/problems/${pick.id}/mock?style=${style}`);
  };

  return (
    <div className="flex flex-col gap-10">
      <p className="max-w-[70ch] text-body text-ink">
        A mock interview times the whole round: a phase timer that follows the framework, clarifying questions, new requirements arriving while you code, follow-up questions near the end, then the hidden tests, your rubric score and the reference side by side.
      </p>

      {inProgress.length > 0 && (
        <section className="flex flex-col gap-2" aria-labelledby="mock-open">
          <h2 id="mock-open" className="text-h3 font-bold text-ink">
            Waiting for you
          </h2>
          <ul className="flex flex-col gap-2">
            {inProgress.map((m) => (
              <li key={m.id} className="flex flex-wrap items-center gap-3">
                <span className="text-ui text-ink">
                  {problemById(m.problemId)?.title ?? m.problemId}, {ROUND_STYLE_NAMES[m.style]}: {m.ended ? 'ended, ready to review' : 'in progress'}
                </span>
                <Link to={`/problems/${m.problemId}/mock`} className="text-ui text-blueprint underline underline-offset-2">
                  {m.ended ? 'Review it' : 'Resume it'}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <fieldset className="flex flex-col gap-3">
        <legend className="mb-2 text-h3 font-bold text-ink">1. Pick a round style</legend>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {STYLES.map((s) => (
            <label key={s} className={cn('flex cursor-pointer flex-col gap-1 rounded-panel border p-3', s === style ? 'border-blueprint bg-blueprint-wash' : 'border-rule hover:border-graphite')}>
              <span className="flex items-center gap-2">
                <input type="radio" name="practice-mock-style" checked={s === style} onChange={() => setParams({ style: s }, { replace: true })} className="size-4 accent-blueprint" />
                <span className="text-ui font-bold text-ink">{ROUND_STYLE_NAMES[s]}</span>
                <span className="ml-auto text-small text-graphite">{MOCK_STYLES[s].minutes} min</span>
              </span>
              <span className="text-small text-graphite">{MOCK_STYLES[s].note}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <section className="flex flex-col gap-3" aria-labelledby="mock-problem">
        <h2 id="mock-problem" className="text-h3 font-bold text-ink">
          2. Pick a problem
        </h2>
        <div className="flex flex-wrap gap-2">
          {([1, 2, 3] as const).map((tier) => (
            <button key={tier} type="button" className={buttonClass.secondary} disabled={!candidates.some((p) => p.tier === tier)} onClick={() => random(tier)}>
              A random tier {tier} problem
            </button>
          ))}
        </div>
        {candidates.length === 0 ? (
          <p className="text-ui text-graphite">No written problem uses this style yet.</p>
        ) : (
          <ul className="divide-y divide-rule border-y border-rule">
            {candidates.map((p) => (
              <li key={p.id} className="flex flex-wrap items-baseline gap-x-3 gap-y-1 py-2.5">
                <span className="w-8 shrink-0 text-ui tabular-nums text-graphite">{p.number}</span>
                <span className="text-ui font-bold text-ink">
                  {p.flagship && <FlagshipMark />}
                  {p.title}
                </span>
                <span className="text-small text-graphite">
                  Tier {p.tier}: {TIER_NAMES[p.tier]}
                </span>
                <Link to={`/problems/${p.id}/mock?style=${style}`} className="text-ui text-blueprint underline underline-offset-2 sm:ml-auto">
                  Start
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="flex flex-col gap-3" aria-labelledby="mock-history">
        <h2 id="mock-history" className="text-h3 font-bold text-ink">
          Your mock history
        </h2>
        <MockHistory />
      </section>
    </div>
  );
}
