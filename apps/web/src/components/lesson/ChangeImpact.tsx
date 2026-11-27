import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import type { JavaFileRef } from '@content/types';
import { FileDiff } from '@/components/code/DiffView';
import { compareSnapshots, lineStats, type FileChange } from '@/lib/diff';
import { useReducedMotion } from '@/lib/hooks';
import { cn, fileName } from '@/lib/util';

type Change = FileChange & { added: number; removed: number };
type Lane = { key: 'before' | 'after'; label: string; changes: Change[]; edited: number; addedFiles: number };

const ORDER: Record<FileChange['status'], number> = { modified: 0, removed: 1, added: 2, unchanged: 3 };

const STATUS_LABEL: Record<FileChange['status'], string> = { modified: 'edited', removed: 'deleted', added: 'added', unchanged: 'untouched' };

const STATUS_CLASS: Record<FileChange['status'], string> = {
  modified: 'border-alert bg-alert-wash text-ink',
  removed: 'border-alert bg-alert-wash text-ink line-through',
  added: 'border-success bg-success-wash text-ink',
  unchanged: 'border-rule bg-paper text-graphite',
};

const isTest = (path: string) => path.endsWith('Test.java');

function lane(key: Lane['key'], label: string, base: JavaFileRef[], changed: JavaFileRef[]): Lane {
  const changes = compareSnapshots(base, changed)
    .map((c) => ({ ...c, ...lineStats(c.before ?? '', c.after ?? '') }))
    .sort((a, b) => ORDER[a.status] - ORDER[b.status] || Number(isTest(a.path)) - Number(isTest(b.path)) || a.path.localeCompare(b.path));
  return {
    key,
    label,
    changes,
    edited: changes.filter((c) => c.status === 'modified' || c.status === 'removed').length,
    addedFiles: changes.filter((c) => c.status === 'added').length,
  };
}

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;

/**
 * The change-impact meter (spec section 5, Module 3): the same change request applied to the messy
 * version and to the improved one, with every file of each project shown as edited, deleted, added or
 * untouched. Pick a file to see exactly what the change did to it.
 */
export function ChangeImpactMeter({
  before,
  beforeChanged,
  after,
  afterChanged,
}: {
  before: JavaFileRef[];
  beforeChanged: JavaFileRef[];
  after: JavaFileRef[];
  afterChanged: JavaFileRef[];
}) {
  const reduced = useReducedMotion();
  const lanes = useMemo(() => [lane('before', 'Before', before, beforeChanged), lane('after', 'After', after, afterChanged)], [before, beforeChanged, after, afterChanged]);
  const [open, setOpen] = useState<{ lane: Lane['key']; path: string } | null>(null);
  const openLane = lanes.find((l) => l.key === open?.lane);
  const openChange = openLane?.changes.find((c) => c.path === open?.path);
  const fewer = (lanes[1]?.edited ?? 0) < (lanes[0]?.edited ?? 0);

  return (
    <figure className="my-0 flex flex-col gap-4" aria-label="Change impact">
      <div className="grid grid-cols-2 gap-3">
        {lanes.map((l) => (
          <div key={l.key} className={cn('rounded-panel border p-4', l.key === 'after' && fewer ? 'border-success' : 'border-rule')}>
            <p className="text-ui text-graphite">{l.label}</p>
            <p className="font-display text-[40px] leading-none font-semibold text-ink tabular-nums">{l.edited}</p>
            <p className="mt-1 text-ui text-ink">
              existing {l.edited === 1 ? 'file' : 'files'} edited{l.addedFiles > 0 ? `, ${plural(l.addedFiles, 'file')} added` : ''}
            </p>
          </div>
        ))}
      </div>
      {lanes.map((l) => (
        <div key={l.key} className="flex flex-col gap-2">
          <p className="text-ui font-bold text-ink">
            {l.label}: every file, after the change
          </p>
          <ul className="flex flex-wrap gap-2" aria-label={`${l.label}: files and what the change did to each`}>
            {l.changes.map((c, i) => {
              const selected = open?.lane === l.key && open.path === c.path;
              const name = fileName(c.path).replace(/\.java$/, '');
              return (
                <li key={c.path}>
                  <motion.button
                    type="button"
                    initial={reduced ? false : { opacity: 0, y: 6 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.25, delay: reduced ? 0 : Math.min(i, 12) * 0.04 }}
                    aria-pressed={selected}
                    aria-label={`${name}: ${STATUS_LABEL[c.status]}${c.added || c.removed ? `, ${c.added} lines added and ${c.removed} removed` : ''}`}
                    onClick={() => setOpen(selected ? null : { lane: l.key, path: c.path })}
                    className={cn(
                      'flex flex-col rounded-node border px-2.5 py-1.5 text-left',
                      STATUS_CLASS[c.status],
                      selected && 'outline-2 outline-offset-2 outline-blueprint outline-solid',
                    )}
                  >
                    <span className="font-mono text-[13px] leading-5">
                      {name}
                      {isTest(c.path) && <span className="ml-1 font-sans text-small text-graphite">test</span>}
                    </span>
                    <span className="text-small leading-4 no-underline">
                      {STATUS_LABEL[c.status]}
                      {(c.added > 0 || c.removed > 0) && (
                        <span className="ml-1.5 tabular-nums" aria-label={`${c.added} lines added, ${c.removed} removed`}>
                          +{c.added} −{c.removed}
                        </span>
                      )}
                    </span>
                  </motion.button>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
      {openLane && openChange ? (
        <div className="overflow-hidden rounded-panel border border-rule bg-paper">
          <p className="border-b border-rule px-3 py-2 text-ui text-ink">
            <span className="font-mono text-[13px]">{fileName(openChange.path)}</span> in the {openLane.label.toLowerCase()} version: {STATUS_LABEL[openChange.status]}
          </p>
          {openChange.status === 'unchanged' ? (
            <p className="px-3 py-3 text-ui text-graphite">The change request did not need this file at all.</p>
          ) : (
            <FileDiff before={openChange.before ?? ''} after={openChange.after ?? ''} beforeLabel={openLane.label} afterLabel={`${openLane.label}, with the change`} />
          )}
        </div>
      ) : (
        <p className="text-small text-graphite">Pick a file to see what the change did to it.</p>
      )}
      <figcaption className="sr-only">
        {lanes.map((l) => `${l.label}: ${plural(l.edited, 'existing file')} edited and ${plural(l.addedFiles, 'file')} added.`).join(' ')}
      </figcaption>
    </figure>
  );
}
