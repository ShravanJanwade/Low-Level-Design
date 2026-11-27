import { useState } from 'react';
import { buttonClass } from '@/components/ui/primitives';
import { Md } from '@/lib/markdown';
import { cn } from '@/lib/util';

/** Cards to think about, then turn over: API critique cards (10.5) and phrase cards (10.9). */
export function CardDeck({ title, cards }: { title: string; cards: { front: string; back: string }[] }) {
  const [shown, setShown] = useState<Set<number>>(new Set());
  const allShown = shown.size === cards.length;
  const toggle = (i: number) =>
    setShown((s) => {
      const next = new Set(s);
      if (next.has(i)) next.delete(i);
      else next.add(i);
      return next;
    });

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-ui font-bold text-ink">{title}</p>
        <button type="button" className={buttonClass.ghost} onClick={() => setShown(allShown ? new Set() : new Set(cards.map((_, i) => i)))}>
          {allShown ? 'Hide every answer' : 'Show every answer'}
        </button>
      </div>
      <ol className="grid gap-3 md:grid-cols-2">
        {cards.map((card, i) => (
          <li key={card.front} className="flex flex-col rounded-panel border border-rule bg-paper">
            <div className="flex flex-1 flex-col gap-2 p-4">
              <span className="text-small text-graphite">
                Card {i + 1} of {cards.length}
              </span>
              <Md text={card.front} className="prose-lld text-[16px] leading-6" />
            </div>
            <div className={cn('border-t border-rule', shown.has(i) && 'bg-blueprint-wash')}>
              {shown.has(i) && <Md text={card.back} className="prose-lld px-4 pt-3 text-[16px] leading-6" />}
              <button type="button" aria-expanded={shown.has(i)} onClick={() => toggle(i)} className="w-full px-4 py-2 text-left text-ui text-blueprint hover:underline">
                {shown.has(i) ? 'Hide the answer' : 'Turn the card over'}
              </button>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
