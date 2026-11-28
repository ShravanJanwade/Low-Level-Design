import { memo, useEffect, useState } from 'react';
import * as Popover from '@radix-ui/react-popover';
import { CircleCheck, CircleX, Keyboard, TriangleAlert } from 'lucide-react';
import { cn } from '@/lib/util';
import type { CodeEditor } from './monacoSetup';

/**
 * `disabled`: the runner has code intelligence turned off (RUNNER_ANALYSIS=off, as on small hosts);
 * `unsupported`: the runner predates it and says nothing about it.
 */
export type IntelligenceState = 'on' | 'starting' | 'offline' | 'disabled' | 'unsupported' | 'off';

const STATE_TEXT: Record<IntelligenceState, string> = {
  on: 'Code intelligence on',
  starting: 'Code intelligence starting',
  offline: 'Code intelligence needs the runner',
  disabled: 'Code intelligence is off on this runner',
  unsupported: 'This runner has no code intelligence; update it',
  off: 'Code intelligence off in Settings',
};

/** Only the states a learner can do something about are shown as problems. */
const NEUTRAL_STATES: ReadonlySet<IntelligenceState> = new Set(['on', 'starting', 'disabled']);

type Shortcut = { keys: string; what: string };

const COMMON: Shortcut[] = [
  { keys: 'Ctrl+Space', what: 'Show suggestions' },
  { keys: 'Tab', what: 'Expand a snippet such as sout, psvm or fori' },
  { keys: 'Ctrl+Enter', what: 'Run the tests' },
  { keys: 'F1', what: 'Every editor command' },
];

const VSCODE: Shortcut[] = [
  { keys: 'Ctrl+Shift+Space', what: 'Parameter hints' },
  { keys: 'Ctrl+.', what: 'Quick fix (import, implement methods)' },
  { keys: 'F12 or Ctrl+Click', what: 'Go to definition' },
  { keys: 'Alt+F12', what: 'Peek definition' },
  { keys: 'Shift+F12', what: 'Find references' },
  { keys: 'F2', what: 'Rename everywhere' },
  { keys: 'Shift+Alt+F', what: 'Format the file' },
  { keys: 'Shift+Alt+O', what: 'Organize imports' },
  { keys: 'F1, Source Action', what: 'Generate a constructor, getters, toString' },
  { keys: 'Ctrl+Shift+O', what: 'Go to a method or field' },
  { keys: 'F8', what: 'Next problem' },
  { keys: 'Ctrl+/', what: 'Comment or uncomment lines' },
  { keys: 'Alt+Up or Alt+Down', what: 'Move lines' },
  { keys: 'Ctrl+D', what: 'Select the next match too' },
];

const INTELLIJ: Shortcut[] = [
  { keys: 'Ctrl+P', what: 'Parameter hints' },
  { keys: 'Alt+Enter', what: 'Quick fix (import, implement methods)' },
  { keys: 'Alt+Insert', what: 'Generate a constructor, getters, toString' },
  { keys: 'Ctrl+B or Ctrl+Click', what: 'Go to declaration' },
  { keys: 'Alt+F7', what: 'Find usages' },
  { keys: 'Shift+F6', what: 'Rename everywhere' },
  { keys: 'Ctrl+Q', what: 'Show documentation' },
  { keys: 'Ctrl+Alt+L', what: 'Reformat code' },
  { keys: 'Ctrl+Alt+O', what: 'Optimize imports' },
  { keys: 'Ctrl+F12', what: 'File structure' },
  { keys: 'F2', what: 'Next problem' },
  { keys: 'Ctrl+D', what: 'Duplicate the line' },
  { keys: 'Ctrl+Y', what: 'Delete the line' },
  { keys: 'Shift+F10', what: 'Run' },
];

/** The cursor's line and column, followed here so moving the cursor redraws only the status bar. */
function useCursorPosition(editor: CodeEditor | null): { line: number; column: number } | null {
  const [position, setPosition] = useState<{ line: number; column: number } | null>(null);
  useEffect(() => {
    if (!editor) return;
    const read = () => {
      const at = editor.getPosition();
      setPosition(at ? { line: at.lineNumber, column: at.column } : null);
    };
    read();
    const moved = editor.onDidChangeCursorPosition(read);
    const switched = editor.onDidChangeModel(read);
    return () => {
      moved.dispose();
      switched.dispose();
    };
  }, [editor]);
  return position;
}

/** The strip under the editor: problems, cursor position, Java level and the shortcuts. */
export const EditorStatusBar = memo(function EditorStatusBar({
  errors,
  warnings,
  editor,
  release,
  intelligence,
  keymap,
  onProblems,
}: {
  errors: number;
  warnings: number;
  editor: CodeEditor | null;
  release: 17 | 21;
  intelligence: IntelligenceState;
  keymap: 'vscode' | 'intellij';
  onProblems: () => void;
}) {
  const position = useCursorPosition(editor);
  const shortcuts = [...COMMON, ...(keymap === 'intellij' ? INTELLIJ : VSCODE)];
  return (
    <div className="flex shrink-0 flex-wrap items-center gap-x-4 gap-y-1 border-t border-rule bg-canvas px-3 py-1 text-small text-graphite">
      <button type="button" onClick={onProblems} className="inline-flex items-center gap-3 rounded-control px-1 hover:bg-ink-wash hover:text-ink" title="Open the Problems tab">
        {errors === 0 && warnings === 0 ? (
          <span className="inline-flex items-center gap-1">
            <CircleCheck size={13} strokeWidth={1.5} className="text-success" aria-hidden />
            No problems
          </span>
        ) : (
          <>
            <span className={cn('inline-flex items-center gap-1', errors > 0 && 'text-alert')}>
              <CircleX size={13} strokeWidth={1.5} aria-hidden />
              {errors} {errors === 1 ? 'error' : 'errors'}
            </span>
            <span className="inline-flex items-center gap-1">
              <TriangleAlert size={13} strokeWidth={1.5} aria-hidden />
              {warnings} {warnings === 1 ? 'warning' : 'warnings'}
            </span>
          </>
        )}
      </button>
      <span className={cn(NEUTRAL_STATES.has(intelligence) ? 'text-graphite' : 'text-alert')} aria-live="polite">
        {STATE_TEXT[intelligence]}
      </span>
      <span className="ml-auto tabular-nums">{position ? `Ln ${position.line}, Col ${position.column}` : ''}</span>
      <span>Java {release}</span>
      <Popover.Root>
        <Popover.Trigger className="inline-flex items-center gap-1 rounded-control px-1 hover:bg-ink-wash hover:text-ink">
          <Keyboard size={13} strokeWidth={1.5} aria-hidden />
          Shortcuts
        </Popover.Trigger>
        <Popover.Portal>
          <Popover.Content side="top" align="end" sideOffset={6} className="z-50 max-h-[70vh] w-[min(380px,calc(100vw-32px))] overflow-y-auto rounded-panel border border-rule bg-paper p-4 shadow-pop">
            <p className="text-ui font-bold text-ink">{keymap === 'intellij' ? 'IntelliJ keymap' : 'VS Code keymap'}</p>
            <p className="mt-1 text-small text-graphite">Change the keymap in Settings. On a Mac, use Cmd for Ctrl.</p>
            <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-small">
              {shortcuts.map((s) => (
                <div key={s.keys + s.what} className="contents">
                  <dt className="font-mono text-[12px] whitespace-nowrap text-ink">{s.keys}</dt>
                  <dd className="text-ink">{s.what}</dd>
                </div>
              ))}
            </dl>
          </Popover.Content>
        </Popover.Portal>
      </Popover.Root>
    </div>
  );
});
