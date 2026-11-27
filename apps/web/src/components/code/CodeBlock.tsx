import { useMemo, useState } from 'react';
import { Link } from 'react-router';
import { Check, Copy, Maximize2, Play, StickyNote } from 'lucide-react';
import type { JavaFileRef } from '@content/types';
import { useExecution } from '@/runner/useRunner';
import { MdInline } from '@/lib/markdown';
import { cn, fileName } from '@/lib/util';
import { CodeLines } from './CodeLines';
import { RunOutput } from './RunOutput';
import { RunnerOffline } from './RunnerOffline';

type Props = {
  files: JavaFileRef[];
  mainClass?: string;
  runnable?: boolean;
  /** stdout captured when CI ran this code; shown when the runner is offline. */
  output?: string | null;
  /** Notes keyed by 'path:line'. */
  lineNotes?: Record<string, string>;
  workspaceId?: string;
  caption?: string;
  label?: string;
};

const toolButton =
  'inline-flex h-8 items-center gap-1.5 rounded-control px-2.5 text-ui text-ink hover:bg-ink-wash disabled:opacity-50 aria-pressed:bg-blueprint-wash aria-pressed:text-ink';

/** Multi-file Java with tabs, line notes, copy, and a Run button that uses the real runner. */
export function CodeBlock({ files, mainClass, runnable, output, lineNotes, workspaceId, caption, label }: Props) {
  const [active, setActive] = useState(files[0]?.path ?? '');
  const [showNotes, setShowNotes] = useState(false);
  const [copied, setCopied] = useState(false);
  const { execution, execute } = useExecution();
  const file = files.find((f) => f.path === active) ?? files[0];

  const notesFor = useMemo(() => {
    const byLine: Record<number, string> = {};
    if (!file || !lineNotes) return byLine;
    for (const [key, note] of Object.entries(lineNotes)) {
      const index = key.lastIndexOf(':');
      if (key.slice(0, index) === file.path) byLine[Number(key.slice(index + 1))] = note;
    }
    return byLine;
  }, [file, lineNotes]);
  const hasNotes = Boolean(lineNotes && Object.keys(lineNotes).length > 0);

  if (!file) return null;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(file.source);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  };

  const run = () => {
    void execute('run', { files: files.map((f) => ({ path: f.path, source: f.source, role: 'main' as const })), mainClass });
  };

  return (
    <figure className="my-0 overflow-hidden rounded-panel border border-rule bg-paper" aria-label={label}>
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-rule px-2 py-1.5">
        <div className="scrollbar-thin -mb-1.5 flex min-w-0 overflow-x-auto" role="tablist" aria-label="Files">
          {files.map((f) => (
            <button
              key={f.path}
              type="button"
              role="tab"
              aria-selected={f.path === file.path}
              title={f.path}
              onClick={() => setActive(f.path)}
              className={cn(
                'shrink-0 border-b-2 px-2.5 pt-1 pb-2 font-mono text-[13px]',
                f.path === file.path ? 'border-blueprint text-ink' : 'border-transparent text-graphite hover:text-ink',
              )}
            >
              {fileName(f.path)}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-0.5">
          {hasNotes && (
            <button type="button" className={toolButton} aria-pressed={showNotes} onClick={() => setShowNotes((v) => !v)}>
              <StickyNote size={15} strokeWidth={1.5} aria-hidden />
              Line notes
            </button>
          )}
          <button type="button" className={toolButton} onClick={copy}>
            {copied ? <Check size={15} strokeWidth={1.5} aria-hidden /> : <Copy size={15} strokeWidth={1.5} aria-hidden />}
            {copied ? 'Copied' : 'Copy'}
          </button>
          {workspaceId && (
            <Link to={`/workspace/${workspaceId}`} className={toolButton}>
              <Maximize2 size={15} strokeWidth={1.5} aria-hidden />
              Open in workspace
            </Link>
          )}
          {runnable && (
            <button
              type="button"
              onClick={run}
              disabled={execution.state === 'running'}
              className="ml-1 inline-flex h-8 items-center gap-1.5 rounded-control bg-blueprint px-3 text-ui font-bold text-on-blueprint hover:opacity-90 disabled:opacity-60"
            >
              <Play size={14} strokeWidth={1.5} aria-hidden />
              {execution.state === 'running' ? 'Running…' : 'Run'}
            </button>
          )}
        </div>
      </div>
      <div className="scrollbar-thin overflow-x-auto py-3">
        <CodeLines source={file.source} notes={notesFor} showNotes={showNotes} />
      </div>
      {execution.state !== 'idle' && (
        <div className="border-t border-rule px-4 py-3" aria-live="polite">
          <p className="mb-2 text-ui font-bold text-ink">Output</p>
          {execution.state === 'running' && <p className="text-ui text-graphite">Compiling and running…</p>}
          {execution.state === 'done' && <RunOutput result={execution.result} />}
          {execution.state === 'failed' && <p className="text-ui text-alert">{execution.message}</p>}
          {execution.state === 'offline' && (
            <div className="flex flex-col gap-3">
              <RunnerOffline url={execution.url} />
              {output && (
                <div>
                  <p className="text-ui text-graphite">This is the output CI captured when it ran this exact code:</p>
                  <pre className="mt-2 rounded-node bg-canvas p-3 font-mono text-[13px] leading-5 whitespace-pre-wrap">{output}</pre>
                </div>
              )}
            </div>
          )}
        </div>
      )}
      {caption && (
        <figcaption className="border-t border-rule px-4 py-2 text-ui text-graphite">
          <MdInline text={caption} />
        </figcaption>
      )}
    </figure>
  );
}
