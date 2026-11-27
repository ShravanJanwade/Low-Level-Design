/**
 * Page structure shared by lesson pages and problem pages: sections with anchored headings, the
 * "On this page" list that follows the scroll position, the reading-progress bar and follow-up
 * questions with hidden model answers.
 */
import { useEffect, useState, type ReactNode } from 'react';
import { SectionHeading } from '@/components/ui/primitives';
import { Md, MdInline } from '@/lib/markdown';
import { cn } from '@/lib/util';

export type SectionLink = { id: string; label: string };

/** How far the reader has scrolled through an element, from 0 to 1. */
export function useReadingProgress(ref: React.RefObject<HTMLElement | null>): number {
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    const onScroll = () => {
      const node = ref.current;
      if (!node) return;
      const rect = node.getBoundingClientRect();
      const total = rect.height - window.innerHeight;
      setProgress(total <= 0 ? 1 : Math.min(Math.max(-rect.top / total, 0), 1));
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [ref]);
  return progress;
}

/** The last section whose heading has scrolled past the top third of the viewport. */
export function useActiveSection(sections: SectionLink[]): string {
  const [active, setActive] = useState<string>(sections[0]?.id ?? '');
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const line = window.innerHeight * 0.3;
      let current: string = sections[0]?.id ?? '';
      for (const s of sections) {
        const node = document.getElementById(s.id);
        if (node && node.getBoundingClientRect().top <= line) current = s.id;
      }
      setActive(current);
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [sections]);
  return active;
}

export function OnThisPage({ sections, active, onNavigate }: { sections: SectionLink[]; active: string; onNavigate?: () => void }) {
  return (
    <nav aria-label="On this page">
      <p className="mb-2 text-small font-bold text-graphite">On this page</p>
      <ul className="flex flex-col">
        {sections.map((s) => (
          <li key={s.id}>
            <a
              href={`#${s.id}`}
              onClick={onNavigate}
              className={cn('block border-l-2 py-1 pl-3 text-ui', active === s.id ? 'border-blueprint text-ink' : 'border-rule text-graphite hover:text-ink')}
              aria-current={active === s.id ? 'location' : undefined}
            >
              {s.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function Section({ id, title, children, wide }: { id: string; title: string; children: ReactNode; wide?: boolean }) {
  return (
    <section aria-labelledby={id} className={cn('flex flex-col gap-6', wide ? 'max-w-[880px]' : 'max-w-[70ch]')}>
      <SectionHeading id={id}>{title}</SectionHeading>
      {children}
    </section>
  );
}

export function FollowUp({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <li className="border-t border-rule py-3">
      <p className="text-body font-bold text-ink">
        <MdInline text={q} />
      </p>
      {open ? (
        <Md text={a} className="prose-lld mt-1" />
      ) : (
        <button type="button" className="mt-1 text-ui text-blueprint underline underline-offset-2" onClick={() => setOpen(true)} aria-expanded={false}>
          Answer it in your head, then show the model answer
        </button>
      )}
    </li>
  );
}
