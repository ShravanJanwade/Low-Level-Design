import { useMemo, useState, type ReactNode } from 'react';
import { ArrowDown, ArrowUp, Check, GripVertical, X } from 'lucide-react';
import type { Question } from '@content/types';
import { snippet as loadSnippet } from '@content/java';
import { CodeLines } from '@/components/code/CodeLines';
import { MdInline } from '@/lib/markdown';
import { cn, seededShuffle } from '@/lib/util';

type ResultHandler = (correct: boolean) => void;

const checkButton =
  'inline-flex h-9 items-center rounded-control bg-blueprint px-4 text-ui font-bold text-on-blueprint hover:opacity-90 disabled:opacity-40';

function Verdict({ correct, children }: { correct: boolean; children?: ReactNode }) {
  return (
    <div className={cn('mt-4 border-l-[3px] pl-4 text-ui', correct ? 'border-success' : 'border-alert')} role="status">
      <p className={cn('font-bold', correct ? 'text-success' : 'text-alert')}>{correct ? 'Correct.' : 'Not quite.'}</p>
      {children && <div className="mt-1 text-ink">{children}</div>}
    </div>
  );
}

function ChoiceQuestion({ q, onResult }: { q: Extract<Question, { kind: 'single' | 'multi' }>; onResult: ResultHandler }) {
  const [picked, setPicked] = useState<number[]>([]);
  const [checked, setChecked] = useState(false);
  const multi = q.kind === 'multi';
  // Shuffled once per question, so the right answer's position in the content never gives it away.
  const options = useMemo(() => seededShuffle(q.options, q.id), [q]);
  const toggle = (i: number) => {
    if (checked) return;
    setPicked((p) => (multi ? (p.includes(i) ? p.filter((x) => x !== i) : [...p, i]) : [i]));
  };
  const correct = options.every((o, i) => o.correct === picked.includes(i));
  const check = () => {
    setChecked(true);
    onResult(correct);
  };
  return (
    <div>
      {q.code && (
        <div className="mb-3 overflow-x-auto rounded-node border border-rule bg-canvas py-2">
          <CodeLines source={q.code} compact linked={false} />
        </div>
      )}
      <p className="mb-2 text-ui text-graphite">{multi ? 'Choose every answer that applies.' : 'Choose one answer.'}</p>
      <ul className="flex flex-col gap-2" role={multi ? 'group' : 'radiogroup'}>
        {options.map((option, i) => {
          const selected = picked.includes(i);
          return (
            <li key={i}>
              <button
                type="button"
                role={multi ? 'checkbox' : 'radio'}
                aria-checked={selected}
                onClick={() => toggle(i)}
                disabled={checked}
                className={cn(
                  'flex w-full items-start gap-3 rounded-node border px-3 py-2.5 text-left text-ui text-ink',
                  !checked && (selected ? 'border-blueprint bg-blueprint-wash' : 'border-rule hover:border-graphite'),
                  checked && option.correct && 'border-success bg-success-wash',
                  checked && !option.correct && selected && 'border-alert bg-alert-wash',
                  checked && !option.correct && !selected && 'border-rule',
                )}
              >
                <span
                  className={cn(
                    'mt-0.5 flex size-4 shrink-0 items-center justify-center border',
                    multi ? 'rounded-[3px]' : 'rounded-full',
                    selected ? 'border-blueprint bg-blueprint text-on-blueprint' : 'border-graphite',
                  )}
                  aria-hidden
                >
                  {selected && <Check size={11} strokeWidth={1.5} />}
                </span>
                <span className="min-w-0 flex-1">
                  <MdInline text={option.text} plain />
                  {checked && (
                    <span className="mt-1 block text-graphite">
                      <strong className={option.correct ? 'text-success' : 'text-ink'}>{option.correct ? 'Right: ' : 'Wrong: '}</strong>
                      <MdInline text={option.why} plain />
                    </span>
                  )}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      {!checked && (
        <button type="button" className={cn(checkButton, 'mt-4')} onClick={check} disabled={picked.length === 0}>
          Check answer
        </button>
      )}
      {checked && <Verdict correct={correct} />}
    </div>
  );
}

function PredictQuestion({ q, onResult }: { q: Extract<Question, { kind: 'predictOutput' }>; onResult: ResultHandler }) {
  const snippet = useMemo(() => loadSnippet(q.snippetId), [q.snippetId]);
  const answer = snippet.stdout?.replace(/\n$/, '') ?? null;
  const options = useMemo(() => {
    const all = [
      ...(answer !== null ? [{ text: answer, correct: true, why: q.why }] : []),
      ...q.distractors.map((d, i) => ({ text: d, correct: false, why: q.distractorWhy[i] ?? '' })),
    ];
    return seededShuffle(all, q.id);
  }, [answer, q]);
  const [picked, setPicked] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);
  const file = snippet.files[0];
  const correct = picked !== null && Boolean(options[picked]?.correct);

  return (
    <div>
      {file && (
        <div className="mb-3 overflow-x-auto rounded-node border border-rule bg-canvas py-2">
          <CodeLines source={file.source} compact linked={false} />
        </div>
      )}
      {answer === null ? (
        <p className="text-ui text-alert">This question's answer key hasn't been captured yet. Run "npm run verify:java", then "npm run content".</p>
      ) : (
        <>
          <p className="mb-2 text-ui text-graphite">What does it print? The answer key is the output CI captured by running this exact code.</p>
          <ul className="grid gap-2 sm:grid-cols-2" role="radiogroup">
            {options.map((option, i) => (
              <li key={i}>
                <button
                  type="button"
                  role="radio"
                  aria-checked={picked === i}
                  disabled={checked}
                  onClick={() => setPicked(i)}
                  className={cn(
                    'h-full w-full rounded-node border px-3 py-2.5 text-left',
                    !checked && (picked === i ? 'border-blueprint bg-blueprint-wash' : 'border-rule hover:border-graphite'),
                    checked && option.correct && 'border-success bg-success-wash',
                    checked && !option.correct && picked === i && 'border-alert bg-alert-wash',
                    checked && !option.correct && picked !== i && 'border-rule',
                  )}
                >
                  <pre className="font-mono text-[13px] leading-5 whitespace-pre-wrap text-ink">{option.text}</pre>
                  {checked && <span className="mt-2 block text-ui text-graphite"><MdInline text={option.why} plain /></span>}
                </button>
              </li>
            ))}
          </ul>
          {!checked && (
            <button
              type="button"
              className={cn(checkButton, 'mt-4')}
              disabled={picked === null}
              onClick={() => {
                setChecked(true);
                onResult(correct);
              }}
            >
              Check answer
            </button>
          )}
          {checked && <Verdict correct={correct} />}
        </>
      )}
    </div>
  );
}

function OrderQuestion({ q, onResult }: { q: Extract<Question, { kind: 'order' }>; onResult: ResultHandler }) {
  // Items are tracked by their position in the answer, so two steps that read the same keep
  // separate keys; grading compares the text, so either of them may go first.
  const initial = useMemo(() => {
    let shuffled = seededShuffle(
      q.items.map((_, i) => i),
      q.id,
    );
    if (shuffled.every((at, i) => q.items[at] === q.items[i])) shuffled = [...shuffled.slice(1), shuffled[0] as number];
    return shuffled;
  }, [q]);
  const [order, setOrder] = useState(initial);
  const items = order.map((at) => q.items[at] as string);
  const [checked, setChecked] = useState(false);
  const [dragging, setDragging] = useState<number | null>(null);
  const move = (from: number, to: number) => {
    if (checked || to < 0 || to >= order.length) return;
    setOrder((list) => {
      const next = [...list];
      const [at] = next.splice(from, 1);
      next.splice(to, 0, at as number);
      return next;
    });
  };
  const correct = items.every((item, i) => item === q.items[i]);
  return (
    <div>
      <p className="mb-2 text-ui text-graphite">Drag the steps into order, or use the arrow buttons.</p>
      <ol className="flex flex-col gap-2">
        {items.map((item, i) => {
          const right = checked && item === q.items[i];
          return (
            <li
              key={order[i]}
              draggable={!checked}
              onDragStart={() => setDragging(i)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => {
                if (dragging !== null) move(dragging, i);
                setDragging(null);
              }}
              className={cn(
                'flex items-center gap-2 rounded-node border bg-paper px-2 py-2 text-ui text-ink',
                !checked && 'border-rule',
                checked && (right ? 'border-success bg-success-wash' : 'border-alert bg-alert-wash'),
              )}
            >
              <GripVertical size={16} strokeWidth={1.5} className="shrink-0 cursor-grab text-graphite" aria-hidden />
              <span className="w-5 shrink-0 text-right tabular-nums text-graphite">{i + 1}.</span>
              <span className="min-w-0 flex-1">
                <MdInline text={item} plain />
              </span>
              {!checked && (
                <span className="flex shrink-0 gap-1">
                  <button type="button" onClick={() => move(i, i - 1)} disabled={i === 0} className="rounded-control p-1 hover:bg-ink-wash disabled:opacity-30" aria-label={`Move "${item}" up`}>
                    <ArrowUp size={15} strokeWidth={1.5} aria-hidden />
                  </button>
                  <button type="button" onClick={() => move(i, i + 1)} disabled={i === items.length - 1} className="rounded-control p-1 hover:bg-ink-wash disabled:opacity-30" aria-label={`Move "${item}" down`}>
                    <ArrowDown size={15} strokeWidth={1.5} aria-hidden />
                  </button>
                </span>
              )}
            </li>
          );
        })}
      </ol>
      {!checked && (
        <button
          type="button"
          className={cn(checkButton, 'mt-4')}
          onClick={() => {
            setChecked(true);
            onResult(correct);
          }}
        >
          Check order
        </button>
      )}
      {checked && (
        <Verdict correct={correct}>
          {!correct && (
            <ol className="mb-2 list-decimal pl-5">
              {q.items.map((item, i) => (
                <li key={i}>
                  <MdInline text={item} />
                </li>
              ))}
            </ol>
          )}
          <p><MdInline text={q.why} /></p>
        </Verdict>
      )}
    </div>
  );
}

function SpotLinesQuestion({ q, onResult }: { q: Extract<Question, { kind: 'spotLines' }>; onResult: ResultHandler }) {
  const [selected, setSelected] = useState<number[]>([]);
  const [checked, setChecked] = useState(false);
  const answers = new Set(q.answerLines);
  const correct = selected.length === answers.size && selected.every((l) => answers.has(l));
  const toggle = (line: number) => {
    if (checked) return;
    setSelected((s) => (s.includes(line) ? s.filter((x) => x !== line) : [...s, line]));
  };
  return (
    <div>
      <p className="mb-2 text-ui text-graphite">Click every line that causes the problem, then check.</p>
      <div className="overflow-x-auto rounded-node border border-rule bg-canvas py-2">
        <CodeLines
          source={q.file.source}
          compact
          linked={false}
          onLineClick={toggle}
          lineClass={(line) => {
            const isSelected = selected.includes(line);
            if (!checked) return isSelected ? 'selected bg-blueprint-wash outline outline-1 outline-blueprint' : undefined;
            if (answers.has(line)) return cn('selected', isSelected ? 'bg-success-wash' : 'bg-alert-wash');
            return isSelected ? 'selected bg-alert-wash line-through decoration-alert' : undefined;
          }}
        />
      </div>
      {!checked && (
        <button
          type="button"
          className={cn(checkButton, 'mt-4')}
          disabled={selected.length === 0}
          onClick={() => {
            setChecked(true);
            onResult(correct);
          }}
        >
          Check lines
        </button>
      )}
      {checked && (
        <Verdict correct={correct}>
          <ul className="flex flex-col gap-1">
            {q.answerLines.map((line) => (
              <li key={line}>
                <strong>Line {line}{selected.includes(line) ? '' : ' (missed)'}:</strong> <MdInline text={q.why[line] ?? ""} />
              </li>
            ))}
            {selected
              .filter((line) => !answers.has(line))
              .map((line) => (
                <li key={`x${line}`} className="text-graphite">
                  <X size={13} strokeWidth={1.5} className="mr-1 inline text-alert" aria-hidden />
                  Line {line} is fine as it is.
                </li>
              ))}
          </ul>
        </Verdict>
      )}
    </div>
  );
}

export function QuestionView({ question, onResult }: { question: Question; onResult: ResultHandler }) {
  switch (question.kind) {
    case 'single':
    case 'multi':
      return <ChoiceQuestion q={question} onResult={onResult} />;
    case 'predictOutput':
      return <PredictQuestion q={question} onResult={onResult} />;
    case 'order':
      return <OrderQuestion q={question} onResult={onResult} />;
    case 'spotLines':
      return <SpotLinesQuestion q={question} onResult={onResult} />;
  }
}

const KIND_LABEL: Record<Question['kind'], string> = {
  single: 'Multiple choice',
  multi: 'Select all that apply',
  predictOutput: 'Predict the output',
  order: 'Put in order',
  spotLines: 'Spot the lines',
};

/** A set of questions with a score once every one is checked. */
export function Quiz({
  questions,
  onComplete,
  idPrefix,
  source,
}: {
  questions: Question[];
  onComplete?: (score: number) => void;
  idPrefix: string;
  /**
   * Optional: where a question comes from (a lesson or problem link), shown under it once it is
   * checked. Before that it could give the answer away: "From lesson 6.5 Composite".
   */
  source?: (question: Question) => ReactNode;
}) {
  const [results, setResults] = useState<Record<string, boolean>>({});
  const [round, setRound] = useState(0);
  const answered = Object.keys(results).length;
  const correctCount = Object.values(results).filter(Boolean).length;
  const done = answered === questions.length;
  // Only a lesson's quiz records mastery (through onComplete); a practice set just reports the score.
  const verdict = onComplete
    ? correctCount / questions.length >= 0.8
      ? ' That counts toward mastering this lesson.'
      : ' Mastery needs 80%, so review the explanations and try again.'
    : correctCount < questions.length
      ? ' Review the explanations of the ones you missed.'
      : '';

  const record = (id: string, correct: boolean) => {
    setResults((r) => {
      if (id in r) return r;
      const next = { ...r, [id]: correct };
      if (Object.keys(next).length === questions.length) {
        onComplete?.(Object.values(next).filter(Boolean).length / questions.length);
      }
      return next;
    });
  };

  return (
    <div className="flex flex-col gap-10" key={round}>
      {questions.map((q, i) => (
        <section key={q.id} aria-labelledby={`${idPrefix}-${q.id}`} className="border-t border-rule pt-6">
          <p className="text-small text-graphite">
            Question {i + 1} of {questions.length}: {KIND_LABEL[q.kind].toLowerCase()}
          </p>
          <h3 id={`${idPrefix}-${q.id}`} className="mt-1 mb-4 max-w-[70ch] text-h3 font-bold text-ink">
            <MdInline text={q.prompt} />
          </h3>
          <QuestionView question={q} onResult={(correct) => record(q.id, correct)} />
          {source && q.id in results && <p className="mt-3 text-small text-graphite">{source(q)}</p>}
        </section>
      ))}
      <div className="border-t border-rule pt-5 text-ui" aria-live="polite">
        {done ? (
          <div className="flex flex-wrap items-center gap-4">
            <p className="text-ink">
              You got <strong className="tabular-nums">{correctCount} of {questions.length}</strong> right ({Math.round((correctCount / questions.length) * 100)}%).
              {verdict}
            </p>
            <button
              type="button"
              className="rounded-control border border-rule px-3 py-1.5 text-ui hover:border-graphite"
              onClick={() => {
                setResults({});
                setRound((r) => r + 1);
              }}
            >
              Try again
            </button>
          </div>
        ) : (
          <p className="text-graphite">
            {answered} of {questions.length} answered.
          </p>
        )}
      </div>
    </div>
  );
}
