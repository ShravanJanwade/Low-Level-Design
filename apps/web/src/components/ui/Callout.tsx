import { useState, type ReactNode } from 'react';
import * as Collapsible from '@radix-ui/react-collapsible';
import { ChevronRight } from 'lucide-react';
import type { CalloutTone } from '@content/types';
import { Md } from '@/lib/markdown';
import { cn } from '@/lib/util';

const TONES: Record<CalloutTone, { word: string; rule: string }> = {
  intuition: { word: 'Intuition.', rule: 'border-blueprint' },
  interview: { word: 'In the interview.', rule: 'border-success' },
  mistake: { word: 'Common mistake.', rule: 'border-alert' },
  simplification: { word: 'Simplification.', rule: 'border-graphite' },
  javaNote: { word: 'Java note.', rule: 'border-code-type' },
};

/** A 3 px left rule in the callout's color, with its type as the bold first word. */
export function Callout({ tone, md, children, className }: { tone: CalloutTone; md?: string; children?: ReactNode; className?: string }) {
  const { word, rule } = TONES[tone];
  return (
    // `callout` keeps it in print, where the app's other asides (its sidebars) are left out.
    <aside className={cn('callout prose-lld border-l-[3px] pl-5', rule, className)}>
      {md ? (
        <Md text={md} lead={word} />
      ) : (
        <div>
          <strong>{word} </strong>
          {children}
        </div>
      )}
    </aside>
  );
}

/** The collapsed "Go deeper" panel for advanced detail. */
export function GoDeeper({ title, children, defaultOpen = false }: { title: string; children: ReactNode; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <Collapsible.Root open={open} onOpenChange={setOpen} className="border-l-[3px] border-rule">
      <Collapsible.Trigger className="flex w-full items-center gap-2 py-2 pr-2 pl-4 text-left text-h3 font-bold text-ink hover:text-blueprint">
        <ChevronRight size={18} strokeWidth={1.5} className={cn('shrink-0 transition-transform duration-150', open && 'rotate-90')} aria-hidden />
        <span>
          Go deeper: <span className="font-normal">{title}</span>
        </span>
      </Collapsible.Trigger>
      <Collapsible.Content className="flex flex-col gap-6 pt-2 pb-4 pl-5">{children}</Collapsible.Content>
    </Collapsible.Root>
  );
}
