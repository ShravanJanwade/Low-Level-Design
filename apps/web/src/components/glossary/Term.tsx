import { useRef, useState, type ReactNode } from 'react';
import * as Popover from '@radix-ui/react-popover';
import { Link } from 'react-router';
import { findTerm } from '@content/glossary';

/**
 * A glossary term in prose: dotted underline, and a one-line definition on hover, focus or tap,
 * with a link to the full glossary entry.
 */
export function Term({ term, children }: { term: string; children: ReactNode }) {
  const entry = findTerm(term);
  const [open, setOpen] = useState(false);
  const closeTimer = useRef<number | undefined>(undefined);

  if (!entry) return <>{children}</>;

  const show = () => {
    window.clearTimeout(closeTimer.current);
    setOpen(true);
  };
  const hide = () => {
    window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => setOpen(false), 160);
  };

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger asChild>
        <button
          type="button"
          className="term inline font-[inherit] text-[length:inherit] leading-[inherit]"
          onPointerEnter={(e) => e.pointerType === 'mouse' && show()}
          onPointerLeave={(e) => e.pointerType === 'mouse' && hide()}
          aria-label={`${typeof children === 'string' ? children : entry.term}: show definition`}
        >
          {children}
        </button>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          side="top"
          align="start"
          sideOffset={6}
          collisionPadding={12}
          onPointerEnter={show}
          onPointerLeave={hide}
          onOpenAutoFocus={(e) => e.preventDefault()}
          className="z-50 w-[min(340px,calc(100vw-24px))] rounded-panel border border-rule bg-paper p-4 text-ui text-ink shadow-pop"
        >
          <p className="font-bold">{entry.term}</p>
          <p className="mt-1">{entry.definition}</p>
          {entry.example && <pre className="mt-2 overflow-x-auto rounded-control bg-canvas px-2 py-1.5 font-mono text-[12.5px] leading-5">{entry.example}</pre>}
          <Link to={`/reference/glossary#${entry.id}`} className="mt-2 inline-block text-blueprint underline underline-offset-2" onClick={() => setOpen(false)}>
            Open in the glossary
          </Link>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
