import { useMemo, useState } from 'react';
import type { JavaFileRef } from '@content/types';
import { compareSnapshots, sideBySide, type DiffCell, type FileChange } from '@/lib/diff';
import { useMediaQuery } from '@/lib/hooks';
import { cn, fileName } from '@/lib/util';

const STATUS_TEXT: Record<FileChange['status'], string> = {
  added: 'added',
  removed: 'deleted',
  modified: 'edited',
  unchanged: 'unchanged',
};

const STATUS_CLASS: Record<FileChange['status'], string> = {
  added: 'text-success',
  removed: 'text-alert',
  modified: 'text-alert',
  unchanged: 'text-graphite',
};

function Cell({ cell }: { cell: DiffCell }) {
  return (
    <div
      className={cn(
        'flex min-w-max',
        cell.kind === 'removed' && 'bg-alert-wash',
        cell.kind === 'added' && 'bg-success-wash',
        cell.kind === 'empty' && 'bg-ink-wash',
      )}
    >
      <span className="w-10 shrink-0 pr-2 text-right text-graphite tabular-nums select-none" aria-hidden>
        {cell.line ?? ''}
      </span>
      <span className="w-4 shrink-0 text-graphite select-none" aria-hidden>
        {cell.kind === 'removed' ? '−' : cell.kind === 'added' ? '+' : ''}
      </span>
      <span className="pr-4 whitespace-pre">
        {cell.kind === 'removed' && <span className="sr-only">Removed: </span>}
        {cell.kind === 'added' && <span className="sr-only">Added: </span>}
        {cell.text || ' '}
      </span>
    </div>
  );
}

/** A diff of one file, side by side on wide screens and unified on narrow ones. */
export function FileDiff({ before, after, beforeLabel, afterLabel }: { before: string; after: string; beforeLabel: string; afterLabel: string }) {
  const rows = useMemo(() => sideBySide(before, after), [before, after]);
  const wide = useMediaQuery('(min-width: 900px)');
  const oneSided = before === '' || after === '';
  if (wide && !oneSided) {
    return (
      <div className="grid grid-cols-2 font-mono text-[13px] leading-[22px]">
        <div className="border-b border-r border-rule px-3 py-1.5 font-sans text-ui text-graphite">{beforeLabel}</div>
        <div className="border-b border-rule px-3 py-1.5 font-sans text-ui text-graphite">{afterLabel}</div>
        <div className="scrollbar-thin overflow-x-auto border-r border-rule py-2">
          {rows.map((row, i) => (
            <Cell key={i} cell={row.left} />
          ))}
        </div>
        <div className="scrollbar-thin overflow-x-auto py-2">
          {rows.map((row, i) => (
            <Cell key={i} cell={row.right} />
          ))}
        </div>
      </div>
    );
  }
  const unified: DiffCell[] = [];
  for (const row of rows) {
    if (row.left.kind === 'same') unified.push(row.left);
    else {
      if (row.left.kind === 'removed') unified.push(row.left);
      if (row.right.kind === 'added') unified.push(row.right);
    }
  }
  return (
    <div className="font-mono text-[13px] leading-[22px]">
      <div className="flex flex-wrap gap-x-4 border-b border-rule px-3 py-1.5 font-sans text-ui text-graphite">
        {before === '' ? (
          `New in ${afterLabel.toLowerCase()}`
        ) : after === '' ? (
          `Deleted in ${afterLabel.toLowerCase()}`
        ) : (
          <>
            {/* A legend for the line markers below, so "Before" and "Before, with the change" read right. */}
            <span>
              <span aria-hidden>− </span>
              <span className="sr-only">Removed lines: </span>
              {beforeLabel}
            </span>
            <span>
              <span aria-hidden>+ </span>
              <span className="sr-only">Added lines: </span>
              {afterLabel}
            </span>
          </>
        )}
      </div>
      <div className="scrollbar-thin overflow-x-auto py-2">
        {unified.map((cell, i) => (
          <Cell key={i} cell={cell} />
        ))}
      </div>
    </div>
  );
}

/** A project-level diff: the list of files with what happened to each, and the selected file's diff. */
export function SnapshotDiff({
  before,
  after,
  beforeLabel,
  afterLabel,
  hideUnchanged = false,
}: {
  before: JavaFileRef[];
  after: JavaFileRef[];
  beforeLabel: string;
  afterLabel: string;
  hideUnchanged?: boolean;
}) {
  const changes = useMemo(() => compareSnapshots(before, after), [before, after]);
  const listed = hideUnchanged ? changes.filter((c) => c.status !== 'unchanged') : changes;
  const firstChanged = listed.find((c) => c.status !== 'unchanged') ?? listed[0];
  const [selected, setSelected] = useState(firstChanged?.path ?? '');
  const change = changes.find((c) => c.path === selected) ?? firstChanged;
  return (
    <div className="overflow-hidden rounded-panel border border-rule bg-paper">
      <div className="flex flex-wrap gap-1 border-b border-rule p-2" role="tablist" aria-label="Files in this change">
        {listed.map((c) => (
          <button
            key={c.path}
            type="button"
            role="tab"
            aria-selected={c.path === change?.path}
            onClick={() => setSelected(c.path)}
            className={cn(
              // Capped at the row's width, so a long file name wraps on a phone instead of being cut off.
              'inline-flex max-w-full items-center gap-2 rounded-control border px-2.5 py-1 text-left',
              c.path === change?.path ? 'border-blueprint bg-blueprint-wash' : 'border-rule hover:border-graphite',
            )}
          >
            <span className="min-w-0 font-mono text-[13px] text-ink [overflow-wrap:anywhere]">{fileName(c.path)}</span>
            <span className={cn('shrink-0 text-small', STATUS_CLASS[c.status])}>{STATUS_TEXT[c.status]}</span>
          </button>
        ))}
      </div>
      {change && <FileDiff key={change.path} before={change.before ?? ''} after={change.after ?? ''} beforeLabel={beforeLabel} afterLabel={afterLabel} />}
    </div>
  );
}
