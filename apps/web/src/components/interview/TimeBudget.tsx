import { useState } from 'react';
import type { TimeBudgetPhase } from '@content/types';
import { DataTable } from '@/components/ui/primitives';
import { cn } from '@/lib/util';

type Length = 45 | 60 | 90;
const LENGTHS: Length[] = [45, 60, 90];

/** Minutes as a clock reading from the start of the round, such as 0:05 or 1:30. */
export function clock(minutes: number): string {
  return `${Math.floor(minutes / 60)}:${String(Math.round(minutes) % 60).padStart(2, '0')}`;
}

/** The phase running at a minute of the round, given each phase's length. */
export function phaseAt(minutes: number[], minute: number): number {
  let end = 0;
  for (let i = 0; i < minutes.length; i++) {
    end += minutes[i]!;
    if (minute < end) return i;
  }
  return minutes.length - 1;
}

/**
 * The framework's interactive timeline (lesson 10.2): pick a round length, then drag through the
 * round to see which phase you should be in and what the interviewer asks there.
 */
export function TimeBudget({ title, phases, caption }: { title: string; phases: TimeBudgetPhase[]; caption?: string }) {
  const [length, setLength] = useState<Length>(60);
  const [minute, setMinute] = useState(0);
  const minutes = phases.map((p) => p.minutes[length]);
  const starts = minutes.map((_, i) => minutes.slice(0, i).reduce((n, m) => n + m, 0));
  const active = phaseAt(minutes, minute);
  const phase = phases[active]!;

  const changeLength = (next: Length) => {
    setMinute((m) => Math.min(next - 1, Math.round((m * next) / length)));
    setLength(next);
  };

  return (
    <div className="flex flex-col gap-4 rounded-panel border border-rule p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-ui font-bold text-ink">{title}</p>
        <div className="flex gap-1" role="group" aria-label="Round length">
          {LENGTHS.map((l) => (
            <button
              key={l}
              type="button"
              aria-pressed={l === length}
              onClick={() => changeLength(l)}
              className={cn('rounded-control border px-3 py-1 text-ui', l === length ? 'border-blueprint bg-blueprint-wash text-ink' : 'border-rule text-graphite hover:border-graphite')}
            >
              {l} min
            </button>
          ))}
        </div>
      </div>

      <div className="flex h-9 w-full overflow-hidden rounded-control border border-rule" aria-hidden>
        {phases.map((p, i) => (
          <button
            key={p.name}
            type="button"
            tabIndex={-1}
            title={`${p.name}: ${minutes[i]} min`}
            onClick={() => setMinute(starts[i]!)}
            style={{ width: `${(minutes[i]! / length) * 100}%` }}
            className={cn(
              'flex min-w-0 items-center justify-center border-r border-rule text-small tabular-nums last:border-r-0',
              i === active ? 'bg-blueprint text-on-blueprint' : i < active ? 'bg-blueprint-wash text-ink' : 'bg-paper text-graphite',
            )}
          >
            {i + 1}
          </button>
        ))}
      </div>

      <label className="flex flex-col gap-1 text-small text-graphite">
        <span>
          Minute {minute} of {length}
        </span>
        <input type="range" min={0} max={length - 1} step={1} value={minute} onChange={(e) => setMinute(Number(e.target.value))} className="w-full accent-blueprint" aria-valuetext={`Minute ${minute}: ${phase.name}`} />
      </label>

      <div className="flex flex-col gap-1 border-l-[3px] border-blueprint pl-4" aria-live="polite">
        <p className="text-ui text-graphite">
          Phase {active + 1} of {phases.length}, {clock(starts[active]!)} to {clock(starts[active]! + minutes[active]!)}
        </p>
        <p className="text-[18px] leading-7 font-bold text-ink">{phase.name}</p>
        <p className="text-[16px] leading-6 text-ink">
          <span className="text-graphite">The interviewer asks: </span>“{phase.prompt}”
        </p>
      </div>

      <DataTable
        columns={['Phase', 'Minutes', 'On the clock', 'The interviewer asks']}
        rows={phases.map((p, i) => [p.name, String(minutes[i]), `${clock(starts[i]!)}–${clock(starts[i]! + minutes[i]!)}`, p.prompt])}
        caption={caption ?? `The framework in a ${length}-minute round.`}
      />
    </div>
  );
}
