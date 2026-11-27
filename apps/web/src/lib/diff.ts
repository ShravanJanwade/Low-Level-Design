import { diffLines } from 'diff';
import type { JavaFileRef } from '@content/types';

export type DiffCellKind = 'same' | 'removed' | 'added' | 'empty';

export type DiffCell = { line: number | null; text: string; kind: DiffCellKind };

export type DiffRow = { left: DiffCell; right: DiffCell };

const EMPTY: DiffCell = { line: null, text: '', kind: 'empty' };

function splitLines(value: string): string[] {
  const lines = value.split('\n');
  if (lines[lines.length - 1] === '') lines.pop();
  return lines;
}

/** Side-by-side rows for two versions of one file. Removed and added runs are paired row by row. */
export function sideBySide(before: string, after: string): DiffRow[] {
  const rows: DiffRow[] = [];
  let leftLine = 1;
  let rightLine = 1;
  let pendingRemoved: string[] = [];

  const flushRemoved = (added: string[]) => {
    const count = Math.max(pendingRemoved.length, added.length);
    for (let i = 0; i < count; i += 1) {
      const removedText = pendingRemoved[i];
      const addedText = added[i];
      rows.push({
        left: removedText === undefined ? EMPTY : { line: leftLine++, text: removedText, kind: 'removed' },
        right: addedText === undefined ? EMPTY : { line: rightLine++, text: addedText, kind: 'added' },
      });
    }
    pendingRemoved = [];
  };

  for (const change of diffLines(before.replace(/\r\n?/g, '\n'), after.replace(/\r\n?/g, '\n'))) {
    const lines = splitLines(change.value);
    if (change.removed) {
      pendingRemoved.push(...lines);
    } else if (change.added) {
      flushRemoved(lines);
    } else {
      flushRemoved([]);
      for (const text of lines) {
        rows.push({ left: { line: leftLine++, text, kind: 'same' }, right: { line: rightLine++, text, kind: 'same' } });
      }
    }
  }
  flushRemoved([]);
  return rows;
}

export type FileChange = { path: string; status: 'added' | 'removed' | 'modified' | 'unchanged'; before?: string; after?: string };

/** Compares two snapshots of a project file by file. */
export function compareSnapshots(before: JavaFileRef[], after: JavaFileRef[]): FileChange[] {
  const left = new Map(before.map((f) => [f.path, f.source]));
  const right = new Map(after.map((f) => [f.path, f.source]));
  const paths = [...new Set([...left.keys(), ...right.keys()])].sort();
  return paths.map((path) => {
    const a = left.get(path);
    const b = right.get(path);
    if (a === undefined) return { path, status: 'added', after: b };
    if (b === undefined) return { path, status: 'removed', before: a };
    return { path, status: a === b ? 'unchanged' : 'modified', before: a, after: b };
  });
}

/** Existing files a change had to edit or delete. Added files are counted separately. */
export function filesTouched(before: JavaFileRef[], after: JavaFileRef[]): { edited: string[]; added: string[] } {
  const changes = compareSnapshots(before, after);
  return {
    edited: changes.filter((c) => c.status === 'modified' || c.status === 'removed').map((c) => c.path),
    added: changes.filter((c) => c.status === 'added').map((c) => c.path),
  };
}

/** Lines a change added and removed in one file (a new file counts every line as added). */
export function lineStats(before: string, after: string): { added: number; removed: number } {
  let added = 0;
  let removed = 0;
  for (const change of diffLines(before.replace(/\r\n?/g, '\n'), after.replace(/\r\n?/g, '\n'))) {
    const count = change.count ?? splitLines(change.value).length;
    if (change.added) added += count;
    else if (change.removed) removed += count;
  }
  return { added, removed };
}
