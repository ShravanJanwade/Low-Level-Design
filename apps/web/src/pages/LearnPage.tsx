import { useEffect } from 'react';
import { Link, useParams } from 'react-router';
import { curriculum, outlineById, moduleById, TOTAL_LESSONS } from '@content/curriculum';
import { lessonById, lessonPath, lessons } from '@content/index';
import { LessonPage } from '@/components/lesson/LessonPage';
import { StudyPlanSection } from '@/components/plan/PlanView';
import { ContentLoading } from '@/components/ui/Loading';
import { useLesson } from '@/lib/useContent';
import { buttonClass, StatusMark } from '@/components/ui/primitives';
import { useHydrated } from '@/store/hydration';
import { usePlanStore } from '@/store/plan';
import { lessonStatus } from '@/lib/status';
import { useFlashcards } from '@/store/flashcards';
import { useProgress } from '@/store/progress';
import { NotFoundPage } from './NotFoundPage';

export function LearnPage() {
  const progress = useProgress();
  const cards = useFlashcards((s) => s.cards);
  const planReady = useHydrated(usePlanStore);
  const onboarding = usePlanStore((s) => s.onboarding);
  useEffect(() => {
    document.title = 'Learn | Blueprint LLD';
    const hash = window.location.hash.slice(1);
    if (hash) document.getElementById(hash)?.scrollIntoView();
  }, []);

  return (
    <div className="mx-auto flex max-w-[960px] flex-col gap-10 px-4 py-8 sm:px-8 lg:py-12">
      <header className="flex max-w-[70ch] flex-col gap-3">
        <h1 className="font-display text-title-sm font-semibold text-ink sm:text-title">Learn</h1>
        <p className="text-body text-ink">
          Eleven modules take you from the Java features that matter for design, through principles and patterns, to concurrency and the interview itself.
        </p>
        {lessons.length < TOTAL_LESSONS && (
          <p className="text-ui text-graphite">
            This build has {lessons.length} of the {TOTAL_LESSONS} lessons written in full. The rest of the outline is listed in grey and is written in later build phases.
          </p>
        )}
      </header>
      {planReady &&
        (onboarding === 'done' ? (
          <StudyPlanSection />
        ) : (
          <section id="plan" className="flex flex-col items-start gap-3 border-l-[3px] border-blueprint pl-5" aria-labelledby="plan-heading">
            <h2 id="plan-heading" className="text-h3 font-bold text-ink">
              No study plan yet
            </h2>
            <p className="max-w-[70ch] text-ui text-ink">A short setup turns your interview date, level and round styles into a weekly plan, and a placement quiz leaves out the Java you already know.</p>
            <Link to="/" className={buttonClass.secondary}>
              Set up my plan
            </Link>
          </section>
        ))}
      <ol className="flex flex-col gap-10">
        {curriculum.map((m) => (
          <li key={m.id} id={m.id} className="scroll-mt-20">
            <section aria-labelledby={`${m.id}-title`}>
              <div className="flex flex-col gap-1 border-b border-ink/15 pb-3">
                <p className="text-ui text-graphite">Module {m.number}</p>
                <h2 id={`${m.id}-title`} className="font-display text-h2 font-semibold text-ink">
                  {m.title}
                </h2>
                <p className="max-w-[70ch] text-[17px] leading-7 text-ink">{m.summary}</p>
              </div>
              <ul className="divide-y divide-rule">
                {m.lessons.map((l) => {
                  const lesson = lessonById(l.id);
                  if (!lesson) {
                    return (
                      <li key={l.id} className="flex items-center gap-4 py-2.5 text-ui text-graphite/80">
                        <span className="w-4" aria-hidden />
                        <span className="w-10 shrink-0 tabular-nums">{l.number}</span>
                        <span className="min-w-0 flex-1">{l.title}</span>
                      </li>
                    );
                  }
                  const status = lessonStatus(lesson, progress.lessons, progress.exercises, cards);
                  return (
                    <li key={l.id}>
                      <Link to={lessonPath(l.id)} className="flex items-center gap-4 py-3 hover:bg-ink-wash">
                        <StatusMark status={status} />
                        <span className="w-10 shrink-0 text-ui tabular-nums text-graphite">{l.number}</span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-[17px] leading-6 font-bold text-ink">{lesson.title}</span>
                          <span className="block text-ui text-graphite">{lesson.idea}</span>
                          {lesson.prerequisites.length > 0 && (
                            <span className="mt-1 block text-small text-graphite">
                              Builds on {lesson.prerequisites.map((p) => outlineById.get(p)?.number ?? p).join(', ')}
                            </span>
                          )}
                        </span>
                        <span className="hidden shrink-0 text-ui text-graphite sm:block">{lesson.minutes} min</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>
          </li>
        ))}
      </ol>
    </div>
  );
}

/** /learn/:moduleId/:lessonId */
export function LessonRoute() {
  const { moduleId = '', lessonId = '' } = useParams();
  const meta = lessonById(lessonId);
  const written = Boolean(meta && meta.module === moduleId);
  const lesson = useLesson(written ? lessonId : null);
  if (meta && written) {
    if (lesson.status === 'ready') return <LessonPage key={lesson.value.id} lesson={lesson.value} />;
    if (lesson.status === 'loading') return <ContentLoading label={`Loading ${meta.number} ${meta.title}`} />;
    return (
      <div className="mx-auto flex max-w-[70ch] flex-col gap-4 px-4 py-16 sm:px-8">
        <h1 className="font-display text-title-sm font-semibold text-ink">
          {meta.number} {meta.title}
        </h1>
        <p className="text-body text-ink">This lesson couldn't be loaded. Check your connection and reload the page.</p>
      </div>
    );
  }
  const outline = outlineById.get(lessonId);
  if (outline && outline.module === moduleId) {
    const module = moduleById(moduleId);
    return (
      <div className="mx-auto flex max-w-[70ch] flex-col gap-4 px-4 py-16 sm:px-8">
        <p className="text-ui text-graphite">
          Module {module?.number}: {module?.title}
        </p>
        <h1 className="font-display text-title-sm font-semibold text-ink">
          {outline.number} {outline.title}
        </h1>
        <p className="text-body text-ink">This lesson is part of the curriculum but isn't written in this build yet. Module {module?.number} is written in build phase {module?.phase}.</p>
        <Link to={`/learn#${moduleId}`} className="text-ui text-blueprint underline underline-offset-2">
          Back to the curriculum
        </Link>
      </div>
    );
  }
  return <NotFoundPage />;
}
