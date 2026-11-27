import { useMemo, useState } from 'react';
import type { AskQuestion } from '@content/types';
import { buttonClass } from '@/components/ui/primitives';
import { Md, MdInline } from '@/lib/markdown';
import { cn } from '@/lib/util';

export const IMPORTANCE: Record<AskQuestion['importance'], { label: string; className: string }> = {
  mustAsk: { label: 'Must ask', className: 'border-blueprint text-blueprint' },
  useful: { label: 'Useful', className: 'border-graphite text-ink' },
  irrelevant: { label: 'Not needed', className: 'border-rule text-graphite' },
};

export type AskState = { picked: number[]; revealed: boolean };

/** A stable shuffle, so authors can list must-ask questions first without giving them away. */
export function shuffledOrder(count: number, seedText: string): number[] {
  let seed = [...seedText].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0, 7);
  const next = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 2 ** 32;
  };
  const order = Array.from({ length: count }, (_, i) => i);
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(next() * (i + 1));
    [order[i], order[j]] = [order[j]!, order[i]!];
  }
  return order;
}

export function ImportanceChip({ importance }: { importance: AskQuestion['importance'] }) {
  const info = IMPORTANCE[importance];
  return <span className={cn('inline-flex shrink-0 items-center rounded-full border px-2 py-0.5 text-small', info.className)}>{info.label}</span>;
}

/**
 * The "Ask the interviewer" drill (spec section 7): pick the clarifying questions you would ask,
 * then see the interviewer's answers and how each question rates, with the reason. Pass `state` and
 * `onState` to keep the picks somewhere (the problem page saves them per problem).
 */
export function AskInterviewer({
  prompt,
  questions,
  title,
  state,
  onState,
  readOnly = false,
  showPrompt = true,
}: {
  prompt: string;
  questions: AskQuestion[];
  title?: string;
  state?: AskState;
  onState?: (state: AskState) => void;
  /** Shows a saved result without "Start over" (the mock interview review). */
  readOnly?: boolean;
  /** False where the page already shows the prompt just above (the problem page). */
  showPrompt?: boolean;
}) {
  const [local, setLocal] = useState<AskState>({ picked: [], revealed: false });
  const current = state ?? local;
  const set = (next: AskState) => (onState ? onState(next) : setLocal(next));
  const order = useMemo(() => shuffledOrder(questions.length, prompt), [questions.length, prompt]);
  const picked = new Set(current.picked);

  const toggle = (i: number) => set({ ...current, picked: picked.has(i) ? current.picked.filter((x) => x !== i) : [...current.picked, i] });
  const count = (importance: AskQuestion['importance'], askedOnly: boolean) => questions.filter((q, i) => q.importance === importance && (!askedOnly || picked.has(i))).length;

  return (
    <div className="flex flex-col gap-4 rounded-panel border border-rule p-4 sm:p-5">
      {title && <p className="text-ui font-bold text-ink">{title}</p>}
      {showPrompt && (
        <div className="border-l-[3px] border-blueprint pl-4">
          <p className="text-small text-graphite">The interviewer says</p>
          <p className="text-[17px] leading-7 text-ink">
            <MdInline text={prompt} />
          </p>
        </div>
      )}

      {!current.revealed ? (
        <fieldset className="flex flex-col gap-3">
          <legend className="mb-2 text-ui text-ink">Pick the questions you would ask before designing anything. Then ask them to see the answers and how each one rates.</legend>
          <ul className="flex flex-col gap-1">
            {order.map((i) => {
              const q = questions[i]!;
              return (
                <li key={q.q}>
                  <label className={cn('flex cursor-pointer items-start gap-3 rounded-control px-2 py-2 text-[16px] leading-6 text-ink hover:bg-ink-wash', picked.has(i) && 'bg-blueprint-wash')}>
                    <input type="checkbox" className="mt-1 size-4 shrink-0 accent-blueprint" checked={picked.has(i)} onChange={() => toggle(i)} />
                    <span>
                      <MdInline text={q.q} />
                    </span>
                  </label>
                </li>
              );
            })}
          </ul>
          <div className="flex flex-wrap items-center gap-3">
            <button type="button" className={buttonClass.primary} disabled={picked.size === 0} onClick={() => set({ ...current, revealed: true })}>
              {picked.size === 0 ? 'Pick at least one question' : `Ask ${picked.size} ${picked.size === 1 ? 'question' : 'questions'}`}
            </button>
            <span className="text-small text-graphite">
              {picked.size} of {questions.length} picked
            </span>
          </div>
        </fieldset>
      ) : (
        <div className="flex flex-col gap-4">
          <p className="text-ui text-ink" role="status">
            You asked {count('mustAsk', true)} of {count('mustAsk', false)} must-ask questions
            {count('irrelevant', true) > 0 ? `, and ${count('irrelevant', true)} that ${count('irrelevant', true) === 1 ? "wasn't" : "weren't"} needed` : ''}. Every question is rated below, with
            the interviewer's answer.
          </p>
          <ul className="flex flex-col divide-y divide-rule border-y border-rule">
            {order.map((i) => {
              const q = questions[i]!;
              const asked = picked.has(i);
              const missed = !asked && q.importance === 'mustAsk';
              return (
                <li key={q.q} className="flex flex-col gap-2 py-3">
                  <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                    <ImportanceChip importance={q.importance} />
                    <span className={cn('text-small', asked ? 'text-ink' : missed ? 'text-alert' : 'text-graphite')}>{asked ? 'You asked this' : missed ? 'You missed this one' : 'Not asked'}</span>
                  </div>
                  <p className="text-[16px] leading-6 font-bold text-ink">
                    <MdInline text={q.q} />
                  </p>
                  <div className="text-[16px] leading-6 text-ink">
                    <span className="text-graphite">Interviewer: </span>
                    <MdInline text={q.answer} />
                  </div>
                  <Md text={q.why} className="text-ui text-graphite" />
                </li>
              );
            })}
          </ul>
          {!readOnly && (
            <button type="button" className={cn(buttonClass.secondary, 'self-start')} onClick={() => set({ picked: [], revealed: false })}>
              Start over
            </button>
          )}
        </div>
      )}
    </div>
  );
}
