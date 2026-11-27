import { useCallback, useEffect, useRef, useState } from 'react';
import type { RunMode } from '@/runner/types';
import { readKey, writeKey } from '@/store/idbStorage';

export type WsFile = { path: string; source: string; role: 'main' | 'test'; readOnly?: boolean };

export type Snapshot = { id: string; at: number; mode: RunMode; summary: string; files: WsFile[] };

export type Draft = {
  files: WsFile[];
  openTabs: string[];
  active: string;
  notes: string;
  hintsShown: number;
  snapshots: Snapshot[];
  updatedAt: number;
};

const SNAPSHOT_LIMIT = 20;
const SAVE_DELAY_MS = 500;

export function freshDraft(starter: WsFile[]): Draft {
  const first = starter.find((f) => f.role === 'main') ?? starter[0];
  return {
    files: starter.map((f) => ({ ...f })),
    openTabs: first ? [first.path] : [],
    active: first?.path ?? '',
    notes: '',
    hintsShown: 0,
    snapshots: [],
    updatedAt: Date.now(),
  };
}

/** Code autosaves per exercise in IndexedDB, with a snapshot stored on every run. */
export function useDraft(id: string, starter: WsFile[]) {
  const [draft, setDraft] = useState<Draft | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const latest = useRef<Draft | null>(null);

  useEffect(() => {
    let alive = true;
    setDraft(null);
    void readKey<Draft>(`draft:${id}`).then((saved) => {
      if (!alive) return;
      const next = saved && Array.isArray(saved.files) && saved.files.length > 0 ? saved : freshDraft(starter);
      latest.current = next;
      setDraft(next);
    });
    return () => {
      alive = false;
    };
    // The starter only matters the first time an exercise opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const persist = useCallback(
    (next: Draft) => {
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => void writeKey(`draft:${id}`, next), SAVE_DELAY_MS);
    },
    [id],
  );

  const update = useCallback(
    (change: (d: Draft) => Draft) => {
      setDraft((current) => {
        if (!current) return current;
        const next = { ...change(current), updatedAt: Date.now() };
        latest.current = next;
        persist(next);
        return next;
      });
    },
    [persist],
  );

  useEffect(
    () => () => {
      window.clearTimeout(timer.current);
      if (latest.current) void writeKey(`draft:${id}`, latest.current);
    },
    [id],
  );

  const addSnapshot = useCallback(
    (mode: RunMode, summary: string) =>
      update((d) => ({
        ...d,
        snapshots: [{ id: `${Date.now()}`, at: Date.now(), mode, summary, files: d.files.map((f) => ({ ...f })) }, ...d.snapshots].slice(0, SNAPSHOT_LIMIT),
      })),
    [update],
  );

  return { draft, update, addSnapshot };
}

export type NewFileKind = 'class' | 'interface' | 'enum' | 'record';

export function newFileSource(kind: NewFileKind, pkg: string, name: string): string {
  const header = pkg ? `package ${pkg};\n\n` : '';
  switch (kind) {
    case 'class':
      return `${header}public class ${name} {\n}\n`;
    case 'interface':
      return `${header}public interface ${name} {\n}\n`;
    case 'enum':
      return `${header}public enum ${name} {\n}\n`;
    case 'record':
      return `${header}public record ${name}() {\n}\n`;
  }
}

export function javaPath(pkg: string, name: string): string {
  return `${pkg ? `${pkg.replace(/\./g, '/')}/` : ''}${name}.java`;
}

/**
 * Renames or moves one source file the way an IDE would inside that file: its path, its package
 * line, and every use of the old type name in it (the declaration and its constructors). Other files
 * keep the old name until the learner changes them; the compiler points them out.
 */
export function renameJavaFile(file: WsFile, pkg: string, name: string): WsFile {
  const oldName = file.path.slice(file.path.lastIndexOf('/') + 1).replace(/\.java$/, '');
  const packageLine = /^([ \t]*)package\s+[\w.]+\s*;[ \t]*(\r?\n)?/m;
  let source = file.source;
  if (packageLine.test(source)) {
    source = pkg ? source.replace(packageLine, (_m, indent: string, newline: string | undefined) => `${indent}package ${pkg};${newline ?? ''}`) : source.replace(packageLine, '').replace(/^\s*\n/, '');
  } else if (pkg) {
    source = `package ${pkg};\n\n${source}`;
  }
  if (name !== oldName) source = source.replace(new RegExp(`(^|[^\\w$])${oldName}(?=[^\\w$]|$)`, 'g'), `$1${name}`);
  return { ...file, path: javaPath(pkg, name), source };
}
