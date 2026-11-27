import { useEffect, useMemo, useState } from 'react';
import { Link, Navigate, useParams, useSearchParams } from 'react-router';
import { exercises, lessonById, lessonNumber, lessonPath, lessons, lessonTitle, loadFlashcards, loadLesson, loadUmlTask, umlTaskList } from '@content/index';
import { ContentLoading } from '@/components/ui/Loading';
import { useLoaded } from '@/lib/useContent';
import type { Question } from '@content/types';
import { UmlBuilderBlock } from '@/components/lesson/BlockView';
import { OrderPractice, PatternPractice, PredictPractice, SpotPractice } from '@/components/practice/QuickPractice';
import { MockPicker } from '@/components/problem/MockPicker';
import { Quiz } from '@/components/quiz/Quiz';
import { buttonClass } from '@/components/ui/primitives';
import { PRACTICE_MODES } from '@/components/shell/nav';
import { dueQueue, intervalFor } from '@/lib/leitner';
import { MdInline } from '@/lib/markdown';
import { cn, seededShuffle } from '@/lib/util';
import { cardId, today, useFlashcards } from '@/store/flashcards';
import { exerciseProgress, useProgress } from '@/store/progress';
import { useUmlBuilder } from '@/store/umlBuilder';

/** Lessons the learner has read whose cards are not all in the deck yet, with a button to add them. */
function MissingCards() {
  const cards = useFlashcards((s) => s.cards);
  const addLessonCards = useFlashcards((s) => s.addLessonCards);
  const read = useProgress((s) => s.lessons);
  const absent = (lessonId: string, count: number) => Array.from({ length: count }, (_, i) => cardId(lessonId, i)).filter((id) => !cards[id]).length;
  const missing = lessons.filter((l) => read[l.id]?.read && absent(l.id, l.flashcardCount) > 0);
  if (missing.length === 0) return null;
  const count = missing.reduce((n, l) => n + absent(l.id, l.flashcardCount), 0);
  return (
    <div className="flex max-w-[640px] flex-wrap items-center gap-3 border-l-[3px] border-blueprint pl-4">
      <p className="text-ui text-ink">
        {missing.length} lesson{missing.length === 1 ? '' : 's'} you have read {missing.length === 1 ? 'has' : 'have'} {count} card{count === 1 ? '' : 's'} not in your deck.
      </p>
      <button type="button" className={buttonClass.secondary} onClick={() => missing.forEach((l) => addLessonCards(l.id, l.flashcardCount))}>
        Add {count === 1 ? 'it' : 'them'} to my deck
      </button>
    </div>
  );
}

function FlashcardReview() {
  const cards = useFlashcards((s) => s.cards);
  const reviewCard = useFlashcards((s) => s.reviewCard);
  const [revealed, setRevealed] = useState(false);
  const [reviewedToday, setReviewedToday] = useState(0);
  const queue = useMemo(() => dueQueue(Object.entries(cards).map(([id, state]) => ({ id, state })), today()), [cards]);
  const current = queue[0];
  const [lessonId, indexText] = current ? current.id.split(':') : ['', ''];
  const lesson = lessonById(lessonId ?? '');
  const deck = useLoaded('flashcards', loadFlashcards);
  const card = deck.status === 'ready' ? deck.value[lessonId ?? '']?.[Number(indexText)] : undefined;
  const inDeck = Object.keys(cards).length;

  const answer = (knewIt: boolean) => {
    if (!current) return;
    reviewCard(current.id, knewIt);
    setRevealed(false);
    setReviewedToday((n) => n + 1);
  };

  // Space shows the answer; then 1 means "I didn't know it" and 2 means "I knew it".
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (!current || event.altKey || event.ctrlKey || event.metaKey || (target && ['INPUT', 'TEXTAREA', 'SELECT', 'BUTTON'].includes(target.tagName))) return;
      if (!revealed && event.key === ' ') {
        event.preventDefault();
        setRevealed(true);
      } else if (revealed && (event.key === '1' || event.key === '2')) {
        event.preventDefault();
        answer(event.key === '2');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  if (inDeck === 0) {
    return (
      <div className="flex flex-col gap-4">
        <p className="max-w-[70ch] text-[17px] leading-7 text-ink">
          Your deck is empty. At the end of each lesson, choose <strong>Add flashcards to your review deck</strong>, and the cards are due here the same day.
        </p>
        <MissingCards />
      </div>
    );
  }
  if (current && deck.status === 'loading') return <ContentLoading label="Loading your cards" className="min-h-56" />;
  if (!current || !lesson || !card) {
    return (
      <div className="flex max-w-[70ch] flex-col gap-2">
        <p className="text-[17px] leading-7 text-ink">{reviewedToday > 0 ? `Done for today: you reviewed ${reviewedToday} card${reviewedToday === 1 ? '' : 's'}.` : 'No cards are due today.'}</p>
        <p className="text-ui text-graphite">
          {inDeck} card{inDeck === 1 ? '' : 's'} in your deck. Each comes back on its next review date: 1, 2, 4, 7, 15 and then 30 days after you know it.
        </p>
        <MissingCards />
      </div>
    );
  }
  return (
    <div className="flex max-w-[640px] flex-col gap-4">
      <p className="text-ui text-graphite">
        {queue.length} due. From{' '}
        <Link to={lessonPath(lesson.id)} className="text-blueprint underline underline-offset-2">
          {lesson.number} {lesson.title}
        </Link>
        , box {current.state.box} (next interval {intervalFor(current.state.box + 1)} days if you know it).
      </p>
      <div className="flex min-h-56 flex-col justify-between gap-6 rounded-panel border border-rule bg-paper p-6">
        <p className="text-h3 font-bold text-ink">
          <MdInline text={card.front} />
        </p>
        {revealed ? (
          <p className="border-t border-rule pt-4 text-[17px] leading-7 text-ink">
            <MdInline text={card.back} />
          </p>
        ) : (
          <button type="button" className={cn(buttonClass.secondary, 'self-start')} onClick={() => setRevealed(true)}>
            Show answer
          </button>
        )}
      </div>
      {revealed && (
        <div className="flex flex-wrap gap-2">
          <button type="button" className={buttonClass.primary} onClick={() => answer(true)}>
            I knew it
          </button>
          <button type="button" className={buttonClass.secondary} onClick={() => answer(false)}>
            I didn't know it
          </button>
        </div>
      )}
      <p className="text-small text-graphite">Keyboard: Space shows the answer, then press 2 if you knew it or 1 if you didn't.</p>
      <MissingCards />
    </div>
  );
}

function MixedQuiz() {
  const visited = useProgress((s) => s.lessons);
  const pool = lessons.filter((l) => visited[l.id]?.visitedAt);
  const source = pool.length > 0 ? pool : lessons;
  const ids = source.map((l) => l.id).join(',');
  const loaded = useLoaded(ids, async () => {
    const full = await Promise.all(source.map((l) => loadLesson(l.id)));
    return seededShuffle(full.flatMap((l) => l?.quiz ?? []), today());
  });
  const questions: Question[] = loaded.status === 'ready' ? loaded.value : [];
  if (loaded.status === 'loading') return <ContentLoading label="Gathering questions" />;
  return (
    <div className="flex flex-col gap-4">
      <p className="max-w-[70ch] text-[17px] leading-7 text-ink">
        {questions.length} questions from {pool.length > 0 ? 'the lessons you have opened' : 'every written lesson'}, in a new order each day. Scores here don't change a lesson's mastery.
      </p>
      <Quiz questions={questions} idPrefix="mixed" />
    </div>
  );
}

function ExerciseList() {
  const progress = useProgress((s) => s.exercises);
  return (
    <ul className="divide-y divide-rule border-y border-rule">
      {exercises.map((e) => {
        const p = exerciseProgress(progress, e.id);
        const lesson = lessonById(e.lessonId);
        return (
          <li key={e.id} className="flex flex-col gap-2 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-[17px] font-bold text-ink">{e.title}</p>
              <p className="text-ui text-graphite">
                From lesson {lesson?.number} {lesson?.title}. {p.hiddenPassed ? 'Every test and design check passed.' : p.attempts > 0 ? `Attempted ${p.attempts} time${p.attempts === 1 ? '' : 's'}.` : 'Not attempted yet.'}
              </p>
            </div>
            <Link to={`/workspace/${e.id}`} className={buttonClass.secondary}>
              Open in workspace
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

function UmlDrills() {
  const [params] = useSearchParams();
  const progress = useUmlBuilder((s) => s.drills);
  const tasks = useMemo(() => umlTaskList(), []);
  const chosenId = params.get('drill');
  const known = tasks.some((t) => t.id === chosenId);
  const loaded = useLoaded(known ? chosenId : null, () => loadUmlTask(chosenId ?? ''));
  if (known && loaded.status === 'loading') return <ContentLoading label="Opening the drill" />;
  const chosen = loaded.status === 'ready' ? loaded.value : undefined;
  if (chosen) {
    return (
      <div className="flex flex-col gap-4">
        <p className="text-ui text-graphite">
          <Link to="/practice/uml" className="hover:text-ink">
            All UML drills
          </Link>
          {chosen.lessonId && (
            <>
              . This drill comes from{' '}
              <Link to={lessonPath(chosen.lessonId)} className="text-blueprint underline underline-offset-2">
                {lessonNumber(chosen.lessonId)} {lessonTitle(chosen.lessonId)}
              </Link>
            </>
          )}
        </p>
        <UmlBuilderBlock key={chosen.task.id} task={chosen.task} />
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-4">
      <p className="max-w-[70ch] text-[17px] leading-7 text-ink">
        Draw a class diagram, then check it. The checker gives partial credit and says what to change, and your work is saved as you go.
      </p>
      <ul className="divide-y divide-rule border-y border-rule">
        {tasks.map((task) => {
          const { lessonId } = task;
          const p = progress[task.id];
          const status = p?.complete
            ? 'Full marks.'
            : p?.bestScore != null
              ? `Best so far: ${Math.round(p.bestScore * 100)}%.`
              : p
                ? 'In progress.'
                : 'Not started.';
          return (
            <li key={task.id} className="flex flex-col gap-2 py-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-[17px] font-bold text-ink">{task.title}</p>
                <p className="text-ui text-graphite">
                  {lessonId ? `From lesson ${lessonNumber(lessonId)} ${lessonTitle(lessonId)}. ` : ''}
                  {status}
                </p>
              </div>
              <Link to={`/practice/uml?drill=${encodeURIComponent(task.id)}`} className={buttonClass.secondary}>
                {p ? 'Continue' : 'Start'}
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function PracticePage() {
  const { mode = '' } = useParams();
  const current = PRACTICE_MODES.find((m) => m.id === mode);
  useEffect(() => {
    if (current) document.title = `${current.title} | Blueprint LLD`;
  }, [current]);
  if (!current) return <Navigate to="/practice/flashcards" replace />;
  return (
    <div className="mx-auto flex max-w-[960px] flex-col gap-8 px-4 py-8 sm:px-8 lg:py-12">
      <header className="flex flex-col gap-4">
        <h1 className="font-display text-title-sm font-semibold text-ink sm:text-title">Practice</h1>
        <nav className="flex flex-wrap gap-1 border-b border-rule" aria-label="Practice modes">
          {PRACTICE_MODES.map((m) => (
            <Link
              key={m.id}
              to={`/practice/${m.id}`}
              aria-current={m.id === mode ? 'page' : undefined}
              className={cn('-mb-px border-b-2 px-3 py-2 text-ui', m.id === mode ? 'border-blueprint text-ink' : 'border-transparent text-graphite hover:text-ink')}
            >
              {m.title}
            </Link>
          ))}
        </nav>
      </header>
      {mode === 'flashcards' && <FlashcardReview />}
      {mode === 'quiz' && <MixedQuiz />}
      {mode === 'predict' && <PredictPractice />}
      {mode === 'spot' && <SpotPractice />}
      {mode === 'patterns' && <PatternPractice />}
      {mode === 'order' && <OrderPractice />}
      {mode === 'exercises' && <ExerciseList />}
      {mode === 'uml' && <UmlDrills />}
      {mode === 'mock' && <MockPicker />}
    </div>
  );
}
