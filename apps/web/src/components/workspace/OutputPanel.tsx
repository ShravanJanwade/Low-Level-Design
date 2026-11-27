import { memo, useState } from 'react';
import { Link } from 'react-router';
import { Check, ChevronRight, CircleMinus, X } from 'lucide-react';
import type { Diagnostic, RunResult, TestResult } from '@/runner/types';
import type { Execution } from '@/runner/useRunner';
import { DiagnosticItem } from '@/components/code/RunOutput';
import { RunnerOffline } from '@/components/code/RunnerOffline';
import { lessonPath, lessonTitle } from '@content/index';
import { cn, fileName } from '@/lib/util';

export type OutputTab = 'console' | 'tests' | 'design' | 'problems';

const TAB_LABEL: Record<OutputTab, string> = { console: 'Console', tests: 'Tests', design: 'Design checks', problems: 'Problems' };

type Props = {
  execution: Execution;
  lastResult: RunResult | null;
  tab: OutputTab;
  onTab: (tab: OutputTab) => void;
  onJump: (path: string, line: number) => void;
  testLessons?: Record<string, string>;
  designCheckNames: string[];
  /**
   * Compile errors and warnings from the live check, updated as you type; null when the live check
   * isn't available, and the tab then shows the last run's errors.
   */
  liveProblems?: Diagnostic[] | null;
  /** Files open in the editor: a run's errors in other files (hidden tests) stay listed. */
  workspacePaths?: Set<string>;
};

function StatusIcon({ status }: { status: TestResult['status'] }) {
  if (status === 'passed') return <Check size={15} strokeWidth={1.5} className="mt-0.5 shrink-0 text-success" aria-label="Passed" />;
  if (status === 'skipped') return <CircleMinus size={15} strokeWidth={1.5} className="mt-0.5 shrink-0 text-graphite" aria-label="Skipped" />;
  return <X size={15} strokeWidth={1.5} className="mt-0.5 shrink-0 text-alert" aria-label={status === 'aborted' ? 'Aborted' : 'Failed'} />;
}

function TestRow({ test, onJump, lessonId }: { test: TestResult; onJump: Props['onJump']; lessonId?: string }) {
  const [open, setOpen] = useState(false);
  const failed = test.status === 'failed' || test.status === 'aborted';
  return (
    <li className="flex items-start gap-2 py-2">
      <StatusIcon status={test.status} />
      <div className="min-w-0 flex-1">
        <p className="text-ui text-ink">
          {test.displayName}
          {test.runs > 1 && (
            <span className={cn('ml-2 text-small', test.passedRuns === test.runs ? 'text-success' : 'text-alert')}>
              Passed {test.passedRuns} of {test.runs} runs
            </span>
          )}
        </p>
        {failed && (
          <div className="mt-1 flex flex-col gap-1.5">
            {test.expected != null && test.actual != null ? (
              <div className="grid w-fit grid-cols-[auto_1fr] gap-x-3 font-mono text-[13px]">
                <span className="text-graphite">Expected</span>
                <span className="text-success">{test.expected}</span>
                <span className="text-graphite">Actual</span>
                <span className="text-alert">{test.actual}</span>
              </div>
            ) : (
              test.message && <p className="font-mono text-[13px] whitespace-pre-wrap text-alert">{test.message}</p>
            )}
            {test.expected != null && test.message && !test.message.startsWith('expected') && (
              <p className="text-ui text-ink">{test.message.replace(/ ==> expected:.*$/s, '')}</p>
            )}
            <div className="flex flex-wrap gap-x-4 gap-y-1 text-small">
              {test.location && (
                <button type="button" className="text-blueprint underline underline-offset-2" onClick={() => test.location && onJump(test.location.path, test.location.line)}>
                  {fileName(test.location.path)}:{test.location.line}
                </button>
              )}
              {lessonId && (
                <Link to={lessonPath(lessonId)} className="text-blueprint underline underline-offset-2">
                  Review: {lessonTitle(lessonId)}
                </Link>
              )}
              {test.stackTrace && (
                <button type="button" className="inline-flex items-center gap-1 text-graphite hover:text-ink" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
                  <ChevronRight size={12} strokeWidth={1.5} className={cn('transition-transform', open && 'rotate-90')} aria-hidden />
                  Stack trace
                </button>
              )}
            </div>
            {open && test.stackTrace && <pre className="overflow-x-auto font-mono text-[12px] leading-5 text-graphite">{test.stackTrace}</pre>}
          </div>
        )}
      </div>
    </li>
  );
}

function summaryLine(tests: TestResult[]): string {
  const passed = tests.filter((t) => t.status === 'passed').length;
  return `${passed} of ${tests.length} passed`;
}

/** The Console, Tests, Design checks and Problems tabs under the editor. */
export const OutputPanel = memo(function OutputPanel({ execution, lastResult, tab, onTab, onJump, testLessons, designCheckNames, liveProblems = null, workspacePaths }: Props) {
  const result = lastResult;
  const runErrors = result?.compile.diagnostics.filter((d) => d.severity === 'error') ?? [];
  const live = liveProblems !== null;
  const problems = live
    ? [...liveProblems, ...runErrors.filter((d) => !workspacePaths?.has(d.path))]
    : runErrors;
  const errors = problems.filter((d) => d.severity === 'error');
  const tests = result?.tests.filter((t) => t.role !== 'design') ?? [];
  const design = result?.tests.filter((t) => t.role === 'design') ?? [];
  const visible = tests.filter((t) => t.role === 'test');
  const hidden = tests.filter((t) => t.role === 'hidden');
  const counts: Record<OutputTab, string | null> = {
    console: null,
    tests: tests.length ? summaryLine(tests) : null,
    design: design.length ? summaryLine(design) : null,
    problems: errors.length ? String(errors.length) : null,
  };

  return (
    <div className="flex h-full min-h-0 flex-col bg-paper">
      <div className="flex shrink-0 items-center gap-1 overflow-x-auto border-b border-rule px-2" role="tablist" aria-label="Output">
        {(Object.keys(TAB_LABEL) as OutputTab[]).map((t) => (
          <button
            key={t}
            type="button"
            role="tab"
            aria-selected={tab === t}
            onClick={() => onTab(t)}
            className={cn('-mb-px shrink-0 border-b-2 px-3 py-2 text-ui', tab === t ? 'border-blueprint text-ink' : 'border-transparent text-graphite hover:text-ink')}
          >
            {TAB_LABEL[t]}
            {counts[t] && <span className={cn('ml-2 text-small tabular-nums', t === 'problems' ? 'text-alert' : 'text-graphite')}>{counts[t]}</span>}
          </button>
        ))}
        <span className="ml-auto shrink-0 pr-2 text-small text-graphite" aria-live="polite">
          {execution.state === 'running' && (execution.mode === 'run' ? 'Compiling and running…' : execution.mode === 'test' ? 'Running tests…' : 'Running every test…')}
          {execution.state === 'done' && `Finished in ${(execution.result.durationMs / 1000).toFixed(1)} s`}
        </span>
      </div>
      <div className="scrollbar-thin min-h-0 flex-1 overflow-y-auto px-4 py-3" role="tabpanel">
        {execution.state === 'offline' && <RunnerOffline url={execution.url} className="mb-3" />}
        {execution.state === 'failed' && <p className="mb-3 text-ui text-alert">{execution.message}</p>}
        {!result && !(live && tab === 'problems') && execution.state !== 'offline' && execution.state !== 'failed' && (
          <p className="text-ui text-graphite">Run the driver with Run, check your work with Run tests (Ctrl+Enter), and add the hidden tests with Submit.</p>
        )}
        {result && tab === 'console' && <ConsoleView result={result} />}
        {(result || live) && tab === 'problems' && (
          problems.length === 0 ? (
            <p className="text-ui text-graphite">
              {live ? 'No compile errors. This list updates as you type.' : result?.compile.ok ? 'No compile errors.' : 'The compiler reported a problem without a location.'}
            </p>
          ) : (
            <>
              {live && <p className="mb-2 text-small text-graphite">Updated as you type. Select a location to jump to it.</p>}
              <ul className="flex flex-col gap-3">
                {problems.map((d: Diagnostic, i) => (
                  <DiagnosticItem key={`${d.path}:${d.line}:${d.column}:${i}`} diagnostic={d} onSelect={(x) => x.line && onJump(x.path, x.line)} />
                ))}
              </ul>
            </>
          )
        )}
        {result && tab === 'tests' && (
          tests.length === 0 ? (
            <p className="text-ui text-graphite">{result.mode === 'run' ? 'Run only runs the driver. Use Run tests to see test results.' : result.status === 'compile-error' ? 'The tests did not run because the code does not compile. See Problems.' : 'No tests ran.'}</p>
          ) : (
            <div className="flex flex-col gap-4">
              <p className={cn('text-ui font-bold', tests.every((t) => t.status === 'passed') ? 'text-success' : 'text-ink')}>
                Tests passed: {tests.filter((t) => t.status === 'passed').length} of {tests.length}
              </p>
              {visible.length > 0 && (
                <div>
                  <p className="text-small text-graphite">Visible tests</p>
                  <ul className="divide-y divide-rule">
                    {visible.map((t) => (
                      <TestRow key={t.id} test={t} onJump={onJump} lessonId={testLessons?.[t.className]} />
                    ))}
                  </ul>
                </div>
              )}
              {hidden.length > 0 && (
                <div>
                  <p className="text-small text-graphite">Hidden tests (added by Submit)</p>
                  <ul className="divide-y divide-rule">
                    {hidden.map((t) => (
                      <TestRow key={t.id} test={t} onJump={onJump} lessonId={testLessons?.[t.className]} />
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )
        )}
        {result && tab === 'design' && (
          design.length === 0 ? (
            <div className="text-ui text-graphite">
              <p>Design checks run with Run tests and Submit.</p>
              {designCheckNames.length > 0 && (
                <ul className="mt-2 list-disc pl-5">
                  {designCheckNames.map((n) => (
                    <li key={n}>{n}</li>
                  ))}
                </ul>
              )}
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              <p className={cn('text-ui font-bold', design.every((t) => t.status === 'passed') ? 'text-success' : 'text-ink')}>
                Design checks passed: {design.filter((t) => t.status === 'passed').length} of {design.length}
              </p>
              <ul className="divide-y divide-rule">
                {design.map((t) => (
                  <TestRow key={t.id} test={t} onJump={onJump} lessonId={testLessons?.[t.className]} />
                ))}
              </ul>
              <p className="text-small text-graphite">Design checks test structure, not everything about a design. The self-review rubric covers the rest.</p>
            </div>
          )
        )}
      </div>
    </div>
  );
});

function ConsoleView({ result }: { result: RunResult }) {
  const status =
    result.status === 'compile-error'
      ? 'Compilation failed. See the Problems tab.'
      : result.status === 'timeout'
        ? `Stopped after ${(result.limits.timeoutMs / 1000).toFixed(0)} s. Look for a loop that never ends.`
        : result.status === 'runtime-error'
          ? result.mode === 'run'
            ? 'The program stopped with an exception.'
            : 'The test run stopped early.'
          : result.status === 'rejected' || result.status === 'internal-error'
            ? result.error ?? 'The runner could not run this code.'
            : result.mode === 'run'
              ? `Exited with code ${result.exitCode ?? 0}.`
              : 'Output printed while the tests ran:';
  const bad = result.status !== 'ok';
  return (
    <div className="flex flex-col gap-2">
      <p className={cn('text-ui', bad ? 'text-alert' : 'text-graphite')}>{status}</p>
      {result.error && result.status === 'runtime-error' && <p className="text-ui text-ink">{result.error}</p>}
      {(result.stdout || result.stderr) ? (
        <pre className="font-mono text-[13px] leading-5 whitespace-pre-wrap text-ink">
          {result.stdout}
          {result.stderr && <span className="text-alert">{result.stderr}</span>}
        </pre>
      ) : (
        result.status === 'ok' && <p className="text-ui text-graphite">Nothing was printed.</p>
      )}
      {result.outputTruncated && <p className="text-small text-graphite">Output was cut off at 64 KB.</p>}
    </div>
  );
}
