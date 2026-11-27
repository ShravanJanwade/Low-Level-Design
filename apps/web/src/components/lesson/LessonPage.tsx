import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router';
import * as Tabs from '@radix-ui/react-tabs';
import { ArrowLeft, ArrowRight, BookOpen, Check, ListTree, Maximize2 } from 'lucide-react';
import { isWorked, type Exercise, type Lesson, type StandardLesson, type WorkedLesson } from '@content/types';
import { exerciseById, isBuilt, lessonBlocks, lessonPath, lessonTitle, neighbors, type ExerciseMeta } from '@content/index';
import { moduleById, outlineById } from '@content/curriculum';
import { findTerm } from '@content/glossary';
import { CodeBlock } from '@/components/code/CodeBlock';
import { SnapshotDiff } from '@/components/code/DiffView';
import { Term } from '@/components/glossary/Term';
import { Quiz } from '@/components/quiz/Quiz';
import { Callout, GoDeeper } from '@/components/ui/Callout';
import { buttonClass, Chip, DataTable, Sheet, StatusMark } from '@/components/ui/primitives';
import { CurriculumNav } from '@/components/shell/CurriculumNav';
import { HighlightProvider } from '@/lib/hooks';
import { Md, MdInline } from '@/lib/markdown';
import { lessonStatus, masteryChecklist } from '@/lib/status';
import { cn } from '@/lib/util';
import { useFlashcards } from '@/store/flashcards';
import { exerciseProgress, useProgress } from '@/store/progress';
import { useSettings } from '@/store/settings';
import { BlockView, VisualizerBlock } from './BlockView';
import { ChangeImpactMeter } from './ChangeImpact';
import { FollowUp, OnThisPage, Section, useActiveSection, useReadingProgress, type SectionLink } from './pageParts';

const STANDARD_MIDDLE: SectionLink[] = [
  { id: 'pain', label: 'The pain' },
  { id: 'idea', label: 'The idea, step by step' },
  { id: 'code', label: 'The code' },
  { id: 'before-after', label: 'Before and after' },
  { id: 'try-it', label: 'Try it' },
  { id: 'when', label: 'When to use it, and when not' },
  { id: 'jdk', label: 'In the JDK and real code' },
];

/** The "On this page" list: fifteen-part lessons, or worked examples for Modules 0 and 10. */
function sectionsFor(lesson: Lesson): SectionLink[] {
  const middle = isWorked(lesson)
    ? [
        ...lesson.workedExamples.map((w, i) => ({ id: `worked-${i + 1}`, label: w.title })),
        ...(lesson.exerciseId || lesson.tryIt || lesson.tryItBlocks?.length ? [{ id: 'try-it', label: 'Try it' }] : []),
      ]
    : STANDARD_MIDDLE;
  return [
    { id: 'analogy', label: 'The analogy' },
    ...middle,
    { id: 'interview', label: 'In the interview' },
    { id: 'mistakes', label: 'Common mistakes' },
    { id: 'check', label: 'Check yourself' },
    { id: 'takeaways', label: 'Key takeaways' },
    ...(lesson.deeper?.length ? [{ id: 'deeper', label: 'Go deeper' }] : []),
  ];
}

const KIND_LABEL: Record<Exercise['kind'], string> = {
  kata: 'Kata',
  refactor: 'Refactor',
  bugHunt: 'Bug hunt',
  extend: 'Extend the design',
  concurrency: 'Concurrency',
};

function KeyTerms({ lesson }: { lesson: Lesson }) {
  const terms = lesson.glossaryTerms.map((id) => findTerm(id)).filter((t) => t !== undefined);
  return (
    <div>
      <p className="mb-2 text-small font-bold text-graphite">Key terms</p>
      <ul className="flex flex-wrap gap-x-3 gap-y-1.5 text-ui">
        {terms.map((t) => (
          <li key={t.id}>
            <Term term={t.id}>{t.term}</Term>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Header({ lesson, onOpenNav, onOpenToc }: { lesson: Lesson; onOpenNav: () => void; onOpenToc: () => void }) {
  const module = moduleById(lesson.module);
  return (
    <header className="flex max-w-[70ch] flex-col gap-5">
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-ui text-graphite">
        <Link to={`/learn#${lesson.module}`} className="hover:text-ink">
          Module {module?.number}: {module?.title}
        </Link>
        <span>Lesson {lesson.number}</span>
        <span>{lesson.minutes} min read</span>
        <span className="-ml-3 flex w-full gap-1 sm:ml-auto sm:w-auto xl:hidden">
          <button type="button" className={buttonClass.ghost} onClick={onOpenNav}>
            <ListTree size={16} strokeWidth={1.5} aria-hidden />
            Contents
          </button>
          <button type="button" className={buttonClass.ghost} onClick={onOpenToc}>
            <BookOpen size={16} strokeWidth={1.5} aria-hidden />
            On this page
          </button>
        </span>
      </div>
      <h1 id="lesson-title" className="font-display text-title-sm font-semibold text-ink sm:text-title">
        {lesson.title}
      </h1>
      <p className="text-body text-ink">{lesson.idea}</p>
      {lesson.prerequisites.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-ui text-graphite">Builds on</span>
          {lesson.prerequisites.map((id) =>
            isBuilt(id) ? (
              <Link key={id} to={lessonPath(id)} className="rounded-full border border-rule px-2.5 py-0.5 text-small text-blueprint hover:border-blueprint">
                {lessonTitle(id)}
              </Link>
            ) : (
              <Chip key={id}>{lessonTitle(id)}</Chip>
            ),
          )}
        </div>
      )}
      <div>
        <p className="text-h3 font-bold text-ink">You'll be able to</p>
        <ul className="prose-lld mt-2 list-disc pl-6">
          {lesson.outcomes.map((o) => (
            <li key={o}>
              <MdInline text={o} />
            </li>
          ))}
        </ul>
      </div>
    </header>
  );
}

function BeforeAfter({ lesson }: { lesson: StandardLesson }) {
  const ba = lesson.beforeAfter;
  return (
    <Section id="before-after" title="Before and after" wide>
      <Md text={ba.intro} className="prose-lld" />
      <Tabs.Root defaultValue="refactor">
        <Tabs.List className="mb-4 flex gap-1 border-b border-rule" aria-label="Before and after views">
          {[
            ['refactor', 'The refactor'],
            ['change-before', 'The change, before'],
            ['change-after', 'The change, after'],
          ].map(([value, label]) => (
            <Tabs.Trigger
              key={value}
              value={value as string}
              className="-mb-px border-b-2 border-transparent px-3 py-2 text-ui text-graphite hover:text-ink data-[state=active]:border-blueprint data-[state=active]:text-ink"
            >
              {label}
            </Tabs.Trigger>
          ))}
        </Tabs.List>
        <Tabs.Content value="refactor">
          {ba.before.some((f) => ba.after.some((g) => g.path === f.path)) ? (
            <SnapshotDiff before={ba.before} after={ba.after} beforeLabel="Before" afterLabel="After" />
          ) : (
            <div className="grid gap-4 lg:grid-cols-2">
              <div className="flex min-w-0 flex-col gap-2">
                <p className="text-ui font-bold text-ink">Before</p>
                <CodeBlock files={ba.before} label="Before the refactor" />
              </div>
              <div className="flex min-w-0 flex-col gap-2">
                <p className="text-ui font-bold text-ink">After</p>
                <CodeBlock files={ba.after} label="After the refactor" />
              </div>
            </div>
          )}
        </Tabs.Content>
        <Tabs.Content value="change-before">
          <SnapshotDiff before={ba.before} after={ba.beforeChanged} beforeLabel="Before" afterLabel="Before, with the change" hideUnchanged />
        </Tabs.Content>
        <Tabs.Content value="change-after">
          <SnapshotDiff before={ba.after} after={ba.afterChanged} beforeLabel="After" afterLabel="After, with the change" hideUnchanged />
        </Tabs.Content>
      </Tabs.Root>
      <div className="flex max-w-[70ch] flex-col gap-4">
        <p className="text-body text-ink">
          <strong>Change request:</strong> {ba.changeRequest}
        </p>
        <ChangeImpactMeter before={ba.before} beforeChanged={ba.beforeChanged} after={ba.after} afterChanged={ba.afterChanged} />
        <Md text={ba.summary} className="prose-lld" />
      </div>
    </Section>
  );
}

function ExerciseCard({ exercise }: { exercise: ExerciseMeta }) {
  const progress = useProgress((s) => exerciseProgress(s.exercises, exercise.id));
  const state = progress.hiddenPassed ? 'Every test and design check passed' : progress.visiblePassed ? 'Visible tests pass; hidden tests not passed yet' : progress.attempts > 0 ? `Attempted ${progress.attempts} time${progress.attempts === 1 ? '' : 's'}` : 'Not attempted yet';
  return (
    <div className="flex flex-col gap-4 rounded-panel border border-rule bg-paper p-5 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <p className="text-small text-graphite">
          {KIND_LABEL[exercise.kind]}, about {exercise.minutes} minutes
        </p>
        <p className="mt-1 font-display text-[22px] leading-7 font-semibold text-ink">{exercise.title}</p>
        <p className={cn('mt-1 text-ui', progress.hiddenPassed ? 'text-success' : 'text-graphite')}>{state}</p>
      </div>
      <Link to={`/workspace/${exercise.id}`} className={cn(buttonClass.primary, 'shrink-0')}>
        <Maximize2 size={15} strokeWidth={1.5} aria-hidden />
        Open in workspace
      </Link>
    </div>
  );
}

function Footer({ lesson }: { lesson: Lesson }) {
  const { previous, next } = neighbors(lesson.id);
  const progress = useProgress();
  const cards = useFlashcards((s) => s.cards);
  const addLessonCards = useFlashcards((s) => s.addLessonCards);
  const [justAdded, setJustAdded] = useState<number | null>(null);
  const check = masteryChecklist(lesson, progress.lessons, progress.exercises, cards);
  const status = lessonStatus(lesson, progress.lessons, progress.exercises, cards);
  const items = [
    { done: check.read, text: 'Read the lesson' },
    { done: check.attempted, text: 'Attempt the exercise' },
    { done: check.hiddenPassed, text: 'Pass every hidden test and design check' },
    { done: check.quizPassed, text: 'Score 80% or more on Check yourself' },
    { done: check.cardsSpaced, text: 'Get every flashcard to a review interval of a week' },
  ];
  return (
    <footer className="flex max-w-[880px] flex-col gap-8 border-t border-rule pt-8">
      <div className="grid gap-8 md:grid-cols-2">
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-2">
            <StatusMark status={status} withLabel />
          </div>
          <button
            type="button"
            className={check.read ? buttonClass.secondary : buttonClass.primary}
            onClick={() => progress.markRead(lesson.id, !check.read)}
            aria-pressed={check.read}
          >
            {check.read && <Check size={15} strokeWidth={1.5} aria-hidden />}
            {check.read ? 'Marked complete' : 'Mark complete'}
          </button>
          <button
            type="button"
            className={buttonClass.secondary}
            onClick={() => setJustAdded(addLessonCards(lesson.id, lesson.flashcards.length))}
            disabled={check.cardsAdded === lesson.flashcards.length}
          >
            {check.cardsAdded === lesson.flashcards.length ? `All ${lesson.flashcards.length} flashcards are in your deck` : `Add ${lesson.flashcards.length} flashcards to your review deck`}
          </button>
          {justAdded !== null && justAdded > 0 && (
            <p className="text-ui text-graphite" role="status">
              Added. They're due today in{' '}
              <Link to="/practice/flashcards" className="text-blueprint underline underline-offset-2">
                your flashcard reviews
              </Link>
              .
            </p>
          )}
        </div>
        <div>
          <p className="mb-2 text-ui font-bold text-ink">To master this lesson</p>
          <ul className="flex flex-col gap-1.5 text-ui">
            {items.map((item) => (
              <li key={item.text} className="flex items-start gap-2">
                <span className={cn('mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full border', item.done ? 'border-success bg-success text-paper' : 'border-graphite')} aria-hidden>
                  {item.done && <Check size={11} strokeWidth={1.5} />}
                </span>
                <span className={item.done ? 'text-ink' : 'text-graphite'}>
                  {item.text}
                  <span className="sr-only">{item.done ? ': done' : ': not yet'}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <nav className="flex flex-wrap justify-between gap-4" aria-label="Lesson navigation">
        {previous ? (
          <Link to={lessonPath(previous.id)} className="group flex max-w-[48%] items-center gap-2 text-ui text-graphite hover:text-ink">
            <ArrowLeft size={16} strokeWidth={1.5} aria-hidden />
            <span>
              <span className="block text-small">Previous</span>
              <span className="font-bold text-ink">{previous.title}</span>
            </span>
          </Link>
        ) : (
          <span />
        )}
        {next && (
          <Link to={lessonPath(next.id)} className="flex max-w-[48%] items-center gap-2 text-right text-ui text-graphite hover:text-ink">
            <span>
              <span className="block text-small">Next</span>
              <span className="font-bold text-ink">{next.title}</span>
            </span>
            <ArrowRight size={16} strokeWidth={1.5} aria-hidden />
          </Link>
        )}
      </nav>
    </footer>
  );
}

/** Parts 3 to 9 of a fifteen-part lesson: from the pain to the JDK examples. */
function StandardParts({ lesson, exercise }: { lesson: StandardLesson; exercise?: ExerciseMeta }) {
  return (
    <>
            <Section id="pain" title="The pain" wide>
              <Md text={lesson.pain.story} className="prose-lld" />
              <CodeBlock files={lesson.pain.code} runnable mainClass={lesson.pain.code.find((f) => f.path.endsWith('Main.java'))?.path.replace(/\.java$/, '').replace(/\//g, '.')} label="The working but messy version" />
              <div className="flex max-w-[70ch] flex-col gap-3">
                <p className="text-body text-ink">
                  <strong>Change request:</strong> {lesson.pain.changeRequest}
                </p>
                <ul className="prose-lld list-disc pl-6">
                  {lesson.pain.hurts.map((h) => (
                    <li key={h}>
                      <MdInline text={h} />
                    </li>
                  ))}
                </ul>
              </div>
            </Section>

            <Section id="idea" title="The idea, step by step" wide>
              <ol className="flex flex-col gap-12">
                {lesson.steps.map((step, i) => (
                  <li key={step.title} className="flex flex-col gap-4">
                    <div className="max-w-[70ch]">
                      <p className="text-small text-graphite">
                        Step {i + 1} of {lesson.steps.length}
                      </p>
                      <h3 className="mt-1 text-h3 font-bold text-ink">{step.title}</h3>
                      <Md text={step.md} className="prose-lld mt-2" />
                    </div>
                    <BlockView block={step.diagram} />
                    {step.callout && <Callout tone={step.callout.tone} md={step.callout.md} className="max-w-[70ch]" />}
                  </li>
                ))}
              </ol>
            </Section>

            <Section id="code" title="The code" wide>
              <Md text={lesson.example.intro} className="prose-lld" />
              <CodeBlock
                files={lesson.example.files}
                runnable
                mainClass={lesson.example.mainClass}
                output={lesson.example.output}
                lineNotes={lesson.example.lineNotes}
                workspaceId={`example-${lesson.id}`}
                label="The complete example"
              />
              {lesson.example.notes?.map((note) => (
                <Callout key={note.md} tone={note.tone} md={note.md} className="max-w-[70ch]" />
              ))}
            </Section>

            <BeforeAfter lesson={lesson} />

            <Section id="try-it" title="Try it" wide>
              <Md text={lesson.tryIt} className="prose-lld" />
              {exercise && <ExerciseCard exercise={exercise} />}
              {lesson.visualizerIds.map((id) => (
                <VisualizerBlock key={id} id={id} preset={ownPreset(lesson, id)} />
              ))}
              {lesson.tryItBlocks?.map((block, i) => (
                <BlockView key={i} block={block} />
              ))}
            </Section>

            <Section id="when" title="When to use it, and when not" wide>
              <div className="grid gap-x-10 gap-y-8 md:grid-cols-2">
                {(
                  [
                    ['Use it when', lesson.whenToUse.useWhen, 'border-success'],
                    ['Avoid it when', lesson.whenToUse.avoidWhen, 'border-alert'],
                    ['What it costs', lesson.whenToUse.costs, 'border-graphite'],
                    ['Simpler alternatives', lesson.whenToUse.alternatives, 'border-blueprint'],
                  ] as const
                ).map(([title, items, rule]) => (
                  <div key={title} className={cn('border-l-[3px] pl-4', rule)}>
                    <h3 className="text-h3 font-bold text-ink">{title}</h3>
                    <ul className="mt-2 flex list-disc flex-col gap-1.5 pl-5 text-[17px] leading-7 text-ink marker:text-graphite">
                      {items.map((item) => (
                        <li key={item}>
                          <MdInline text={item} />
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
              {lesson.whenToUse.comparison && (
                <DataTable columns={lesson.whenToUse.comparison.columns} rows={lesson.whenToUse.comparison.rows} caption={lesson.whenToUse.comparison.caption} />
              )}
            </Section>

            <Section id="jdk" title="In the JDK and real code">
              <ul className="flex flex-col gap-4">
                {lesson.inTheJdk.map((item) => (
                  <li key={item.api} className="border-l-[3px] border-rule pl-4">
                    <p className="text-[17px] leading-7 font-bold text-ink">
                      <MdInline text={item.api} />
                    </p>
                    <Md text={item.explanation} className="prose-lld mt-1" />
                  </li>
                ))}
              </ul>
            </Section>

    </>
  );
}

/** Modules 0 and 10: worked examples take the place of parts 3 to 9. */
function WorkedParts({ lesson, exercise }: { lesson: WorkedLesson; exercise?: ExerciseMeta }) {
  return (
    <>
      {lesson.workedExamples.map((w, i) => (
        <Section key={w.title} id={`worked-${i + 1}`} title={w.title} wide>
          <p className="-mt-3 text-small text-graphite">
            Worked example {i + 1} of {lesson.workedExamples.length}
          </p>
          <Md text={w.intro} className="prose-lld" />
          {w.blocks.map((block, j) => (
            <BlockView key={j} block={block} />
          ))}
        </Section>
      ))}
      {(exercise || lesson.tryIt || (lesson.tryItBlocks?.length ?? 0) > 0) && (
        <Section id="try-it" title="Try it" wide>
          {lesson.tryIt && <Md text={lesson.tryIt} className="prose-lld" />}
          {lesson.tryItBlocks?.map((block, i) => (
            <BlockView key={i} block={block} />
          ))}
          {exercise && <ExerciseCard exercise={exercise} />}
          {lesson.visualizerIds.map((id) => (
            <VisualizerBlock key={id} id={id} preset={ownPreset(lesson, id)} />
          ))}
        </Section>
      )}
    </>
  );
}

/** One lesson, in the fixed order from the spec (section 5). */
/** The preset this lesson gives a visualizer in its own blocks, so Try it replays the lesson's example. */
function ownPreset(lesson: Lesson, id: string) {
  for (const block of lessonBlocks(lesson)) if (block.kind === 'visualizer' && block.id === id && block.preset) return block.preset;
  return undefined;
}

export function LessonPage({ lesson }: { lesson: Lesson }) {
  const articleRef = useRef<HTMLElement>(null);
  const progress = useReadingProgress(articleRef);
  const sections = useMemo(() => sectionsFor(lesson), [lesson]);
  const active = useActiveSection(sections);
  const focusMode = useSettings((s) => s.focusMode);
  const visitLesson = useProgress((s) => s.visitLesson);
  const recordQuiz = useProgress((s) => s.recordQuiz);
  const [navOpen, setNavOpen] = useState(false);
  const [tocOpen, setTocOpen] = useState(false);
  const exercise = useMemo(() => (lesson.exerciseId ? exerciseById(lesson.exerciseId) : undefined), [lesson.exerciseId]);

  useEffect(() => {
    visitLesson(lesson.id);
    document.title = `${lesson.number} ${outlineById.get(lesson.id)?.title ?? lesson.title} | Blueprint LLD`;
  }, [lesson.id, lesson.number, lesson.title, visitLesson]);

  return (
    <HighlightProvider>
      <div className="fixed inset-x-0 top-0 z-30 h-0.5" aria-hidden>
        <div className="h-full bg-blueprint" style={{ width: `${progress * 100}%` }} />
      </div>
      <div className="flex gap-12 px-4 py-8 sm:px-8 lg:py-12">
        <article ref={articleRef} className="flex min-w-0 flex-1 flex-col gap-14" aria-labelledby="lesson-title">
          <Header lesson={lesson} onOpenNav={() => setNavOpen(true)} onOpenToc={() => setTocOpen(true)} />

          <Section id="analogy" title="The analogy">
            <Callout tone="intuition" md={`**${lesson.analogy.title}.** ${lesson.analogy.body}`} />
          </Section>

          {isWorked(lesson) ? <WorkedParts lesson={lesson} exercise={exercise} /> : <StandardParts lesson={lesson} exercise={exercise} />}

          <Section id="interview" title="In the interview">
            <Callout tone="interview" md={lesson.interview.whenToMention} />
            <div>
              <h3 className="text-h3 font-bold text-ink">Say it like this</h3>
              <ul className="mt-3 flex flex-col gap-3">
                {lesson.interview.sayItLikeThis.map((s) => (
                  <li key={s} className="prose-lld border-l-[3px] border-success/60 pl-4 text-ink">
                    <MdInline text={`“${s}”`} />
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="text-h3 font-bold text-ink">Follow-up questions</h3>
              <ul className="mt-2">
                {lesson.interview.followUps.map((f) => (
                  <FollowUp key={f.q} q={f.q} a={f.a} />
                ))}
              </ul>
            </div>
            <div>
              <h3 className="text-h3 font-bold text-ink">Red flags</h3>
              <ul className="prose-lld mt-2 list-disc pl-6">
                {lesson.interview.redFlags.map((r) => (
                  <li key={r}>
                    <MdInline text={r} />
                  </li>
                ))}
              </ul>
            </div>
          </Section>

          <Section id="mistakes" title="Common mistakes">
            <ul className="flex flex-col gap-3">
              {lesson.mistakes.map((m) => (
                <li key={m} className="prose-lld border-l-[3px] border-alert pl-4">
                  <MdInline text={m} />
                </li>
              ))}
            </ul>
          </Section>

          <Section id="check" title="Check yourself" wide>
            <p className="prose-lld text-ink">Every option has an explanation, so read them all, even when you get one right.</p>
            <Quiz questions={lesson.quiz} idPrefix={lesson.id} onComplete={(score) => recordQuiz(lesson.id, score)} />
          </Section>

          <Section id="takeaways" title="Key takeaways">
            <ul className="flex flex-col divide-y divide-rule border-y border-rule">
              {lesson.takeaways.map((t) => (
                <li key={t} className="prose-lld py-3 font-bold text-ink">
                  <MdInline text={t} />
                </li>
              ))}
            </ul>
          </Section>

          {lesson.deeper && lesson.deeper.length > 0 && (
          <Section id="deeper" title="Go deeper" wide>
            <div className="flex flex-col gap-3">
              {lesson.deeper.map((d) => (
                <GoDeeper key={d.title} title={d.title}>
                  {d.blocks.map((block, i) => (
                    <BlockView key={i} block={block} />
                  ))}
                </GoDeeper>
              ))}
            </div>
          </Section>
          )}

          <Footer lesson={lesson} />
        </article>

        {!focusMode && (
          <aside className="sticky top-8 hidden max-h-[calc(100dvh-4rem)] w-60 shrink-0 flex-col gap-8 self-start overflow-y-auto xl:flex scrollbar-thin" aria-label="Lesson sidebar">
            <OnThisPage sections={sections} active={active} />
            <KeyTerms lesson={lesson} />
          </aside>
        )}
      </div>

      <Sheet open={navOpen} onOpenChange={setNavOpen} title="Curriculum">
        <div className="p-3">
          <CurriculumNav onNavigate={() => setNavOpen(false)} />
        </div>
      </Sheet>
      <Sheet open={tocOpen} onOpenChange={setTocOpen} side="right" title="On this page">
        <div className="flex flex-col gap-8 p-4">
          <OnThisPage sections={sections} active={active} onNavigate={() => setTocOpen(false)} />
          <KeyTerms lesson={lesson} />
        </div>
      </Sheet>
    </HighlightProvider>
  );
}
