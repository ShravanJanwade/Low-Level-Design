import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from 'react';
import type { RoundStyle } from '@content/types';
import { lessonNumber, lessonTitle } from '@content/index';
import { placementQuiz } from '@content/placement';
import { ROUND_STYLE_NAMES } from '@content/problems/outline';
import { QuestionView } from '@/components/quiz/Quiz';
import { buttonClass, FlagshipMark } from '@/components/ui/primitives';
import { MdInline } from '@/lib/markdown';
import { DEFAULT_PLAN_SETTINGS, PLAN_HOUR_OPTIONS, PLAN_WEEK_OPTIONS, type PlanLevel, type PlanSettings, type PlanWeeks } from '@/lib/studyPlan';
import { formatMinutes, planFor, planItemLabel } from '@/lib/usePlan';
import { cn } from '@/lib/util';
import { usePlanStore } from '@/store/plan';
import { useProgress } from '@/store/progress';

type Step = 'welcome' | 'quiz' | 'results' | 'timeline' | 'level' | 'styles' | 'summary';
const NUMBERED: Step[] = ['quiz', 'timeline', 'level', 'styles'];

export const WEEK_HINTS: Record<PlanWeeks, string> = {
  2: 'A crash course: the essentials and a few flagship problems.',
  4: 'The core lessons and the key problems.',
  8: 'Most of the course at a steady pace.',
  12: 'The whole course, with time to practice.',
};

export const LEVEL_HINTS: Record<PlanLevel, { title: string; who: string; scope: string }> = {
  entry: {
    title: 'Entry',
    who: 'New graduate to about two years of experience.',
    scope: 'Modules 0–8 and 10, concurrency lessons 9.1–9.8, and Tier 1–2 problems.',
  },
  mid: { title: 'Mid', who: 'About two to five years.', scope: 'Everything in entry, plus all of concurrency and the Tier 3 flagship problem.' },
  senior: { title: 'Senior', who: 'Five years or more, or a senior title.', scope: 'Every lesson and all 46 problems, Tier 3 included.' },
};

export const STYLE_HINTS: Record<RoundStyle, string> = {
  OOD: 'Clarify, draw the class diagram, write the key classes.',
  MC: 'Build a runnable, modular solution in an IDE in 90 minutes or more.',
  CD: 'Design a component, then extend it as requirements arrive.',
  PM: 'A realistic problem in parts that build on each other.',
  DS: 'A class with performance guarantees, such as O(1) operations.',
};

function Choice({ checked, onSelect, title, children, multi = false }: { checked: boolean; onSelect: () => void; title: string; children?: ReactNode; multi?: boolean }) {
  const hintId = useId();
  return (
    <button
      type="button"
      role={multi ? 'checkbox' : 'radio'}
      aria-checked={checked}
      aria-label={title}
      aria-describedby={children ? hintId : undefined}
      onClick={onSelect}
      className={cn('flex w-full flex-col gap-1 rounded-panel border px-4 py-3 text-left', checked ? 'border-blueprint bg-blueprint-wash' : 'border-rule bg-paper hover:border-graphite')}
    >
      <span className="text-[17px] font-bold text-ink">{title}</span>
      {children && (
        <span id={hintId} className="text-ui text-graphite">
          {children}
        </span>
      )}
    </button>
  );
}

/**
 * First-visit setup (spec section 4): a 12-question Java placement quiz, the interview timeline,
 * the target level and the round styles. Every step can be skipped; the answers generate the
 * weekly study plan, which can be changed anytime from Learn.
 */
export function Onboarding() {
  const stored = usePlanStore((s) => s.settings);
  const finishOnboarding = usePlanStore((s) => s.finishOnboarding);
  const savePlacement = usePlanStore((s) => s.savePlacement);
  const recordPlacement = useProgress((s) => s.recordPlacement);
  const progressLessons = useProgress((s) => s.lessons);

  const [step, setStep] = useState<Step>('welcome');
  const [settings, setSettings] = useState<PlanSettings>(stored);
  const [index, setIndex] = useState(0);
  const [answered, setAnswered] = useState(false);
  const [results, setResults] = useState<Record<string, boolean>>({});
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    heading.current?.focus();
  }, [step, index]);

  const finishQuiz = (final: Record<string, boolean>) => {
    const asked = Object.keys(final);
    const correct = asked.filter((id) => final[id]);
    if (asked.length > 0) {
      recordPlacement(asked, correct);
      savePlacement(asked, correct);
    }
    setStep(asked.length > 0 ? 'results' : 'timeline');
  };

  const nextQuestion = (final: Record<string, boolean>) => {
    setAnswered(false);
    if (index + 1 < placementQuiz.length) setIndex(index + 1);
    else finishQuiz(final);
  };

  const known = useMemo(() => new Set(Object.entries(progressLessons).filter(([, p]) => p.known).map(([id]) => id)), [progressLessons]);
  const preview = useMemo(() => (step === 'summary' ? planFor(settings, known, new Set()) : null), [step, settings, known]);
  const start = (final: PlanSettings) => finishOnboarding(final);

  const numbered = NUMBERED.indexOf(step);
  const stepLabel = numbered >= 0 ? `Step ${numbered + 1} of ${NUMBERED.length}` : step === 'results' ? 'Step 1 of 4' : null;
  const question = placementQuiz[index];

  const skip = (to: Step) => (
    <button type="button" className={buttonClass.ghost} onClick={() => setStep(to)}>
      Skip this step
    </button>
  );

  return (
    <div className="mx-auto flex w-full max-w-[760px] flex-col gap-6 px-4 py-10 sm:px-8 lg:py-16">
      {stepLabel && <p className="text-ui text-graphite">{stepLabel}</p>}

      {step === 'welcome' && (
        <>
          <h1 ref={heading} tabIndex={-1} className="font-display text-title-sm font-semibold text-ink outline-none sm:text-title">
            Set up your study plan
          </h1>
          <p className="max-w-[60ch] text-body text-ink">
            Four quick steps turn into a weekly plan: a short Java placement quiz, when your interview is, the level you are aiming for, and the kinds of rounds you expect. Skip
            any step you like, and change the plan anytime from Learn.
          </p>
          <div className="flex flex-wrap gap-2">
            <button type="button" className={buttonClass.primary} onClick={() => setStep('quiz')}>
              Set up my plan
            </button>
            <button type="button" className={buttonClass.ghost} onClick={() => start(DEFAULT_PLAN_SETTINGS)}>
              Skip setup
            </button>
          </div>
          <p className="text-ui text-graphite">
            Skipping gives you an 8-week entry-level plan at about 5 hours a week.
          </p>
        </>
      )}

      {step === 'quiz' && question && (
        <>
          <h1 ref={heading} tabIndex={-1} className="font-display text-h2 font-semibold text-ink outline-none">
            Java placement quiz
          </h1>
          <p className="max-w-[60ch] text-ui text-graphite">
            One question per Module 1 topic. Each one you get right marks that lesson known, so your plan leaves it out; known lessons stay open for review. Question {index + 1} of{' '}
            {placementQuiz.length}, on {lessonNumber(question.lessonId)} {lessonTitle(question.lessonId)}.
          </p>
          <div className="rounded-panel border border-rule bg-paper p-5">
            <p className="mb-3 text-[17px] font-bold text-ink">
              <MdInline text={question.question.prompt} />
            </p>
            <QuestionView
              key={question.question.id}
              question={question.question}
              onResult={(correct) => {
                setResults((r) => ({ ...r, [question.lessonId]: correct }));
                setAnswered(true);
              }}
            />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {answered ? (
              <button type="button" className={buttonClass.primary} onClick={() => nextQuestion(results)}>
                {index + 1 < placementQuiz.length ? 'Next question' : 'See my results'}
              </button>
            ) : (
              <button
                type="button"
                className={buttonClass.secondary}
                onClick={() => {
                  const final = { ...results, [question.lessonId]: false };
                  setResults(final);
                  nextQuestion(final);
                }}
              >
                I don't know this yet
              </button>
            )}
            <button type="button" className={buttonClass.ghost} onClick={() => finishQuiz(results)}>
              Skip the rest of the quiz
            </button>
          </div>
        </>
      )}

      {step === 'results' && (
        <>
          <h1 ref={heading} tabIndex={-1} className="font-display text-h2 font-semibold text-ink outline-none">
            You know {Object.values(results).filter(Boolean).length} of {Object.keys(results).length} topics
          </h1>
          {Object.values(results).some(Boolean) ? (
            <>
              <p className="max-w-[60ch] text-body text-ink">These lessons are marked known. Your plan leaves them out, and they stay open in Learn whenever you want a refresher.</p>
              <ul className="flex flex-col gap-1 text-ui text-ink">
                {Object.entries(results)
                  .filter(([, ok]) => ok)
                  .map(([id]) => (
                    <li key={id}>
                      {lessonNumber(id)} {lessonTitle(id)}
                    </li>
                  ))}
              </ul>
            </>
          ) : (
            <p className="max-w-[60ch] text-body text-ink">No problem: Module 1 is in your plan in full, and it is written for exactly this.</p>
          )}
          <div>
            <button type="button" className={buttonClass.primary} onClick={() => setStep('timeline')}>
              Continue
            </button>
          </div>
        </>
      )}

      {step === 'timeline' && (
        <>
          <h1 ref={heading} tabIndex={-1} className="font-display text-h2 font-semibold text-ink outline-none">
            When is your interview?
          </h1>
          <div role="radiogroup" aria-label="Interview timeline" className="grid gap-2 sm:grid-cols-2">
            {PLAN_WEEK_OPTIONS.map((weeks) => (
              <Choice key={weeks} checked={settings.weeks === weeks} onSelect={() => setSettings((s) => ({ ...s, weeks }))} title={`In ${weeks} weeks`}>
                {WEEK_HINTS[weeks]}
              </Choice>
            ))}
          </div>
          <label className="flex flex-wrap items-center gap-3 text-ui text-ink">
            About how many hours a week can you study?
            <select
              className="h-9 rounded-control border border-rule bg-paper px-2.5 text-ui text-ink"
              value={settings.hoursPerWeek}
              onChange={(e) => setSettings((s) => ({ ...s, hoursPerWeek: Number(e.target.value) }))}
            >
              {PLAN_HOUR_OPTIONS.map((h) => (
                <option key={h} value={h}>
                  {h} hours
                </option>
              ))}
            </select>
          </label>
          <div className="flex flex-wrap gap-2">
            <button type="button" className={buttonClass.primary} onClick={() => setStep('level')}>
              Continue
            </button>
            {skip('level')}
          </div>
        </>
      )}

      {step === 'level' && (
        <>
          <h1 ref={heading} tabIndex={-1} className="font-display text-h2 font-semibold text-ink outline-none">
            Which level are you interviewing for?
          </h1>
          <div role="radiogroup" aria-label="Target level" className="flex flex-col gap-2">
            {(Object.keys(LEVEL_HINTS) as PlanLevel[]).map((level) => (
              <Choice key={level} checked={settings.level === level} onSelect={() => setSettings((s) => ({ ...s, level }))} title={LEVEL_HINTS[level].title}>
                {LEVEL_HINTS[level].who} {LEVEL_HINTS[level].scope}
              </Choice>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" className={buttonClass.primary} onClick={() => setStep('styles')}>
              Continue
            </button>
            {skip('styles')}
          </div>
        </>
      )}

      {step === 'styles' && (
        <>
          <h1 ref={heading} tabIndex={-1} className="font-display text-h2 font-semibold text-ink outline-none">
            Which rounds do you expect?
          </h1>
          <p className="max-w-[60ch] text-ui text-graphite">Pick any that apply. Not sure? Leave them all unticked, and the plan treats every style the same.</p>
          <div className="flex flex-col gap-2">
            {(Object.keys(ROUND_STYLE_NAMES) as RoundStyle[]).map((style) => (
              <Choice
                key={style}
                multi
                checked={settings.styles.includes(style)}
                onSelect={() => setSettings((s) => ({ ...s, styles: s.styles.includes(style) ? s.styles.filter((x) => x !== style) : [...s.styles, style] }))}
                title={ROUND_STYLE_NAMES[style]}
              >
                {STYLE_HINTS[style]}
              </Choice>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" className={buttonClass.primary} onClick={() => setStep('summary')}>
              Continue
            </button>
            {skip('summary')}
          </div>
        </>
      )}

      {step === 'summary' && preview && (
        <>
          <h1 ref={heading} tabIndex={-1} className="font-display text-h2 font-semibold text-ink outline-none">
            Your plan
          </h1>
          <p className="max-w-[60ch] text-body text-ink">
            {settings.weeks} weeks at about {settings.hoursPerWeek} hours a week, aiming for {LEVEL_HINTS[settings.level].title.toLowerCase()} level:{' '}
            {preview.weeks.flatMap((w) => w.items).filter((i) => i.kind === 'lesson').length} lessons and{' '}
            {preview.weeks.flatMap((w) => w.items).filter((i) => i.kind === 'problem').length} problems.
            {preview.stretch.length > 0 && ` ${preview.stretch.length} more items wait in a stretch list for when you have time.`}
          </p>
          <div className="rounded-panel border border-rule bg-paper p-5">
            <p className="text-ui font-bold text-ink">Week 1, about {formatMinutes(preview.weeks[0]?.minutes ?? 0)}</p>
            <ul className="mt-2 flex flex-col gap-1 text-ui text-ink">
              {(preview.weeks[0]?.items ?? []).map((item) => {
                const label = planItemLabel(item);
                return (
                  <li key={item.key}>
                    <span className="text-graphite tabular-nums">{label.number}</span> {label.flagship && <FlagshipMark />}
                    {label.title}
                  </li>
                );
              })}
            </ul>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" className={buttonClass.primary} onClick={() => start(settings)}>
              Start my plan
            </button>
            <button type="button" className={buttonClass.ghost} onClick={() => setStep('timeline')}>
              Change my answers
            </button>
          </div>
        </>
      )}
    </div>
  );
}
