import { useState } from 'react';
import { Link } from 'react-router';
import { Check, Circle, RotateCcw, Undo2, X } from 'lucide-react';
import type { RoundStyle } from '@content/types';
import { lessonNumber, lessonPath, lessonTitle } from '@content/index';
import { ROUND_STYLE_NAMES } from '@content/problems/outline';
import { LEVEL_HINTS, WEEK_HINTS } from '@/components/onboarding/Onboarding';
import { buttonClass, FlagshipMark } from '@/components/ui/primitives';
import { PLAN_HOUR_OPTIONS, PLAN_WEEK_OPTIONS, type PlanItem, type PlanLevel } from '@/lib/studyPlan';
import { problemPartsPassed, type ProblemPartsStatus } from '@/lib/status';
import { formatMinutes, planItemHref, planItemLabel, usePlan } from '@/lib/usePlan';
import { cn } from '@/lib/util';
import { usePlanStore } from '@/store/plan';
import { useProgress } from '@/store/progress';

/** What a plan's problem row says under its title: how far the parts have got. */
function problemNote(parts: ProblemPartsStatus | null, ticked: boolean): string | null {
  if (!parts) return null;
  if (parts.passed === parts.total) return 'Every part passes its tests.';
  if (ticked) return 'Ticked off by hand.';
  return parts.started ? `${parts.passed} of ${parts.total} parts pass. It counts as done when all of them do.` : `Done when all ${parts.total} parts pass their tests.`;
}

function ItemRow({ item, done, editable }: { item: PlanItem; done: boolean; editable: boolean }) {
  const toggleSkip = usePlanStore((s) => s.toggleSkip);
  const toggleProblemDone = usePlanStore((s) => s.toggleProblemDone);
  const ticked = usePlanStore((s) => item.kind === 'problem' && s.doneProblems.includes(item.id));
  const exercises = useProgress((s) => s.exercises);
  const label = planItemLabel(item);
  const later = item.kind === 'lesson' && !label.written;
  const parts = item.kind === 'problem' ? problemPartsPassed(item.id, exercises) : null;
  const solved = parts !== null && parts.passed === parts.total;
  const note = item.kind === 'problem' ? problemNote(parts, ticked) : null;
  return (
    <li className="flex items-center gap-3 py-2">
      {item.kind === 'problem' && editable && !solved ? (
        <button
          type="button"
          role="checkbox"
          aria-checked={done}
          aria-label={`Mark ${label.title} done`}
          onClick={() => toggleProblemDone(item.id)}
          className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-graphite hover:border-ink"
        >
          {done && <Check size={13} strokeWidth={1.5} className="text-success" aria-hidden />}
        </button>
      ) : done ? (
        <Check size={18} strokeWidth={1.5} className="shrink-0 text-success" aria-label="Done" />
      ) : (
        <Circle size={18} strokeWidth={1.5} className="shrink-0 text-graphite" aria-label="Not done yet" />
      )}
      <span className="w-10 shrink-0 text-ui tabular-nums text-graphite">{label.number}</span>
      <span className="min-w-0 flex-1">
        <Link to={planItemHref(item)} className={cn('text-ui hover:underline', done ? 'text-graphite' : 'text-ink')}>
          {item.kind === 'problem' && 'Problem: '}
          {label.flagship && <FlagshipMark />}
          {label.title}
        </Link>
        {later && <span className="block text-small text-graphite">Written in a later build</span>}
        {note && <span className="block text-small text-graphite">{note}</span>}
      </span>
      <span className="shrink-0 text-small tabular-nums text-graphite">{formatMinutes(item.minutes)}</span>
      {editable && (
        <button type="button" className="shrink-0 rounded-control p-1 text-graphite hover:bg-ink-wash hover:text-ink" aria-label={`Remove ${label.title} from the plan`} title="Remove from the plan" onClick={() => toggleSkip(item.key)}>
          <X size={15} strokeWidth={1.5} aria-hidden />
        </button>
      )}
    </li>
  );
}

/** Home's view of the plan: this week's items and anything left from earlier weeks. */
export function ThisWeek() {
  const { plan, weekIndex, ended, isDone, settings } = usePlan();
  const week = plan.weeks[weekIndex];
  if (!week) return null;
  const overdue = plan.weeks.slice(0, weekIndex).flatMap((w) => w.items).filter((i) => !isDone(i));
  const done = week.items.filter(isDone).length;
  return (
    <section aria-labelledby="week-heading" className="border-l-[3px] border-blueprint pl-5">
      <h2 id="week-heading" className="text-h3 font-bold text-ink">
        This week
      </h2>
      <p className="mt-1 text-ui text-graphite tabular-nums">
        Week {weekIndex + 1} of {settings.weeks}: {done} of {week.items.length} done, about {formatMinutes(week.minutes)} in all
      </p>
      {ended && <p className="mt-2 text-ui text-ink">Your plan's last week has passed. Restart it or change its length in Learn.</p>}
      <ul className="mt-2 divide-y divide-rule">
        {week.items.slice(0, 8).map((item) => (
          <ItemRow key={item.key} item={item} done={isDone(item)} editable={false} />
        ))}
      </ul>
      {week.items.length > 8 && <p className="text-small text-graphite">and {week.items.length - 8} more</p>}
      {overdue.length > 0 && (
        <p className="mt-2 text-ui text-ink">
          {overdue.length} item{overdue.length === 1 ? '' : 's'} left from earlier weeks.
        </p>
      )}
      <Link to="/learn#plan" className="mt-2 inline-block text-ui text-blueprint hover:underline">
        See and change the whole plan
      </Link>
    </section>
  );
}

const control = 'h-9 rounded-control border border-rule bg-paper px-2.5 text-ui text-ink';

function PlanSettingsForm() {
  const settings = usePlanStore((s) => s.settings);
  const update = usePlanStore((s) => s.updateSettings);
  return (
    <div className="grid gap-4 rounded-panel border border-rule bg-paper p-4 sm:grid-cols-2">
      <label className="flex flex-col gap-1 text-small text-graphite">
        Weeks until your interview
        <select className={control} value={settings.weeks} onChange={(e) => update({ weeks: Number(e.target.value) as (typeof PLAN_WEEK_OPTIONS)[number] })}>
          {PLAN_WEEK_OPTIONS.map((w) => (
            <option key={w} value={w}>
              {w} weeks: {WEEK_HINTS[w]}
            </option>
          ))}
        </select>
      </label>
      <label className="flex flex-col gap-1 text-small text-graphite">
        Hours a week
        <select className={control} value={settings.hoursPerWeek} onChange={(e) => update({ hoursPerWeek: Number(e.target.value) })}>
          {PLAN_HOUR_OPTIONS.map((h) => (
            <option key={h} value={h}>
              {h} hours
            </option>
          ))}
        </select>
      </label>
      <label className="flex flex-col gap-1 text-small text-graphite sm:col-span-2">
        Level
        <select className={control} value={settings.level} onChange={(e) => update({ level: e.target.value as PlanLevel })}>
          {(Object.keys(LEVEL_HINTS) as PlanLevel[]).map((level) => (
            <option key={level} value={level}>
              {LEVEL_HINTS[level].title}: {LEVEL_HINTS[level].scope}
            </option>
          ))}
        </select>
      </label>
      <fieldset className="flex flex-col gap-2 sm:col-span-2">
        <legend className="mb-1 text-small text-graphite">Round styles (none ticked treats them all the same)</legend>
        <div className="flex flex-wrap gap-x-4 gap-y-2">
          {(Object.keys(ROUND_STYLE_NAMES) as RoundStyle[]).map((style) => (
            <label key={style} className="flex items-center gap-2 text-ui text-ink">
              <input
                type="checkbox"
                className="h-4 w-4 accent-[var(--blueprint)]"
                checked={settings.styles.includes(style)}
                onChange={() => update({ styles: settings.styles.includes(style) ? settings.styles.filter((s) => s !== style) : [...settings.styles, style] })}
              />
              {ROUND_STYLE_NAMES[style]}
            </label>
          ))}
        </div>
      </fieldset>
    </div>
  );
}

/** Learn's view of the plan: every week, with settings, removed items and a stretch list. */
export function StudyPlanSection() {
  const { plan, weekIndex, isDone, settings, startDate } = usePlan();
  const [editing, setEditing] = useState(false);
  const restartPlan = usePlanStore((s) => s.restartPlan);
  const reopenOnboarding = usePlanStore((s) => s.reopenOnboarding);
  const toggleSkip = usePlanStore((s) => s.toggleSkip);
  const planned = plan.weeks.flatMap((w) => w.items);
  const doneCount = planned.filter(isDone).length;

  return (
    <section id="plan" aria-labelledby="plan-heading" className="flex scroll-mt-20 flex-col gap-4">
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-ink/15 pb-3">
        <div>
          <h2 id="plan-heading" className="font-display text-h2 font-semibold text-ink">
            Your study plan
          </h2>
          <p className="text-ui text-graphite tabular-nums">
            {settings.weeks} weeks from {startDate}, about {settings.hoursPerWeek} hours a week, {LEVEL_HINTS[settings.level].title.toLowerCase()} level. {doneCount} of {planned.length} done.
          </p>
        </div>
        <div className="flex flex-wrap gap-1">
          <button type="button" className={buttonClass.secondary} aria-expanded={editing} onClick={() => setEditing((v) => !v)}>
            {editing ? 'Done changing' : 'Change plan'}
          </button>
          <button type="button" className={buttonClass.ghost} onClick={restartPlan} title="Make this week week 1">
            <RotateCcw size={15} strokeWidth={1.5} aria-hidden />
            Restart from today
          </button>
          <button type="button" className={buttonClass.ghost} onClick={reopenOnboarding}>
            Retake setup
          </button>
        </div>
      </div>
      {editing && <PlanSettingsForm />}
      <ol className="flex flex-col gap-2">
        {plan.weeks.map((week) => {
          const finished = week.items.filter(isDone).length;
          return (
            <li key={week.index}>
              <details open={week.index === weekIndex} className="rounded-panel border border-rule bg-paper">
                <summary className="flex cursor-pointer flex-wrap items-baseline gap-x-3 px-4 py-2.5 text-ui">
                  <span className="font-bold text-ink">Week {week.index + 1}</span>
                  {week.index === weekIndex && <span className="text-blueprint">This week</span>}
                  <span className="text-graphite tabular-nums">
                    {finished} of {week.items.length} done, about {formatMinutes(week.minutes)}
                  </span>
                </summary>
                <ul className="divide-y divide-rule border-t border-rule px-4">
                  {week.items.map((item) => (
                    <ItemRow key={item.key} item={item} done={isDone(item)} editable />
                  ))}
                  {week.items.length === 0 && <li className="py-2 text-ui text-graphite">Nothing planned this week.</li>}
                </ul>
              </details>
            </li>
          );
        })}
      </ol>
      {plan.stretch.length > 0 && (
        <details className="rounded-panel border border-dashed border-rule">
          <summary className="cursor-pointer px-4 py-2.5 text-ui text-ink">
            If you have time: {plan.stretch.length} more item{plan.stretch.length === 1 ? '' : 's'} that did not fit in {settings.hoursPerWeek} hours a week
          </summary>
          <ul className="divide-y divide-rule border-t border-rule px-4">
            {plan.stretch.map((item) => (
              <ItemRow key={item.key} item={item} done={isDone(item)} editable={false} />
            ))}
          </ul>
        </details>
      )}
      {plan.skipped.length > 0 && (
        <details className="rounded-panel border border-rule">
          <summary className="cursor-pointer px-4 py-2.5 text-ui text-ink">Removed: {plan.skipped.length}</summary>
          <ul className="divide-y divide-rule border-t border-rule px-4">
            {plan.skipped.map((item) => {
              const label = planItemLabel(item);
              return (
                <li key={item.key} className="flex items-center gap-3 py-2 text-ui">
                  <span className="w-10 shrink-0 tabular-nums text-graphite">{label.number}</span>
                  <span className="min-w-0 flex-1 text-ink">
                    {label.flagship && <FlagshipMark />}
                    {label.title}
                  </span>
                  <button type="button" className={buttonClass.ghost} onClick={() => toggleSkip(item.key)}>
                    <Undo2 size={15} strokeWidth={1.5} aria-hidden />
                    Put back
                  </button>
                </li>
              );
            })}
          </ul>
        </details>
      )}
      {plan.known.length > 0 && (
        <p className="text-ui text-graphite">
          Left out because the placement quiz marked them known:{' '}
          {plan.known.map((id, i) => (
            <span key={id}>
              {i > 0 && ', '}
              <Link to={lessonPath(id)} className="text-blueprint hover:underline">
                {lessonNumber(id)} {lessonTitle(id)}
              </Link>
            </span>
          ))}
          .
        </p>
      )}
    </section>
  );
}
