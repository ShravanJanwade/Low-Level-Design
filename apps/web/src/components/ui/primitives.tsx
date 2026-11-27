import type { ReactNode } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { Circle, CircleCheck, CircleDot, Star, X } from 'lucide-react';
import type { LessonStatus } from '@/lib/status';
import { STATUS_LABEL } from '@/lib/status';
import { cn } from '@/lib/util';
import { MdInline } from '@/lib/markdown';

export const buttonClass = {
  primary:
    'inline-flex h-9 items-center justify-center gap-2 rounded-control bg-blueprint px-4 text-ui font-bold text-on-blueprint hover:opacity-90 disabled:opacity-50',
  secondary:
    'inline-flex h-9 items-center justify-center gap-2 rounded-control border border-rule bg-paper px-4 text-ui text-ink hover:border-graphite disabled:opacity-50',
  ghost: 'inline-flex h-9 items-center justify-center gap-2 rounded-control px-3 text-ui text-blueprint hover:bg-blueprint-wash disabled:opacity-50',
};

export function Chip({ children, className }: { children: ReactNode; className?: string }) {
  return <span className={cn('inline-flex items-center rounded-full border border-rule px-2.5 py-0.5 text-small text-graphite', className)}>{children}</span>;
}

/** Marks a flagship problem with a Lucide star; screen readers hear "Flagship". `withLabel` shows the word too. */
export function FlagshipMark({ withLabel = false }: { withLabel?: boolean }) {
  return (
    <span className="mr-1 inline-flex items-center gap-1 align-[-2px]">
      <Star size={14} strokeWidth={1.5} aria-hidden />
      {withLabel ? 'Flagship' : <span className="sr-only">Flagship: </span>}
    </span>
  );
}

export function StatusMark({ status, size = 16, withLabel = false }: { status: LessonStatus; size?: number; withLabel?: boolean }) {
  const icon =
    status === 'mastered' ? (
      <span className="inline-flex rounded-full ring-2 ring-success ring-offset-1 ring-offset-paper">
        <CircleCheck size={size} strokeWidth={1.5} className="text-success" aria-hidden />
      </span>
    ) : status === 'done' ? (
      <CircleCheck size={size} strokeWidth={1.5} className="text-success" aria-hidden />
    ) : status === 'known' ? (
      <CircleCheck size={size} strokeWidth={1.5} className="text-graphite" aria-hidden />
    ) : status === 'in-progress' ? (
      <CircleDot size={size} strokeWidth={1.5} className="text-blueprint" aria-hidden />
    ) : (
      <Circle size={size} strokeWidth={1.5} className="text-graphite" aria-hidden />
    );
  return (
    <span className="inline-flex shrink-0 items-center gap-1.5" title={STATUS_LABEL[status]}>
      {icon}
      {withLabel ? <span className="text-small text-graphite">{STATUS_LABEL[status]}</span> : <span className="sr-only">{STATUS_LABEL[status]}</span>}
    </span>
  );
}

/** A quiet progress ring: a hairline track and a blueprint arc. */
export function ProgressRing({ value, size = 40, label }: { value: number; size?: number; label: string }) {
  const stroke = 3;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const clamped = Math.max(0, Math.min(1, value));
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label={label} className="shrink-0">
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--rule)" strokeWidth={stroke} />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke="var(--blueprint)"
        strokeWidth={stroke}
        strokeLinecap="round"
        strokeDasharray={`${c * clamped} ${c}`}
        transform={`rotate(-90 ${size / 2} ${size / 2})`}
      />
      <text x="50%" y="50%" dominantBaseline="central" textAnchor="middle" fill="var(--ink)" style={{ font: '700 11px "Atkinson Hyperlegible Next"' }}>
        {Math.round(clamped * 100)}%
      </text>
    </svg>
  );
}

export function DataTable({ columns, rows, caption }: { columns: string[]; rows: string[][]; caption?: string }) {
  return (
    <div className="scrollbar-thin overflow-x-auto">
      <table className="w-full min-w-[560px] border-collapse text-left text-ui">
        {caption && (
          <caption className="mb-2 text-left text-ui text-graphite">
            <MdInline text={caption} />
          </caption>
        )}
        <thead>
          <tr>
            {columns.map((c) => (
              <th key={c} scope="col" className="border-b border-ink/20 py-2 pr-4 align-bottom font-bold text-ink">
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} className="border-b border-rule">
              {row.map((cell, j) =>
                j === 0 ? (
                  <th key={j} scope="row" className="py-2.5 pr-4 align-top font-bold text-ink">
                    <MdInline text={cell} />
                  </th>
                ) : (
                  <td key={j} className="py-2.5 pr-4 align-top text-ink">
                    <MdInline text={cell} />
                  </td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** A side sheet for the mobile drawers (curriculum, on this page, workspace panels). */
export function Sheet({
  open,
  onOpenChange,
  side = 'left',
  title,
  children,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  side?: 'left' | 'right';
  title: string;
  children: ReactNode;
}) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-scrim" />
        <Dialog.Content
          className={cn(
            'fixed top-0 bottom-0 z-50 flex w-[min(340px,88vw)] flex-col bg-paper shadow-pop outline-none',
            side === 'left' ? 'left-0 border-r border-rule' : 'right-0 border-l border-rule',
          )}
        >
          <div className="flex items-center justify-between border-b border-rule px-4 py-3">
            <Dialog.Title className="font-display text-[20px] font-semibold text-ink">{title}</Dialog.Title>
            <Dialog.Close className="rounded-control p-1.5 text-graphite hover:bg-ink-wash hover:text-ink" aria-label="Close">
              <X size={18} strokeWidth={1.5} aria-hidden />
            </Dialog.Close>
          </div>
          <Dialog.Description className="sr-only">{title}</Dialog.Description>
          <div className="scrollbar-thin min-h-0 flex-1 overflow-y-auto">{children}</div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export function SectionHeading({ id, children }: { id: string; children: ReactNode }) {
  return (
    <h2 id={id} className="scroll-mt-20 font-display text-h2 font-semibold text-ink">
      {children}
    </h2>
  );
}
