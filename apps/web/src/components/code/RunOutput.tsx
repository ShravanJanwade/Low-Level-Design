import type { Diagnostic, RunResult } from '@/runner/types';
import { explainJavac } from '@/lib/javacErrors';
import { cn, fileName } from '@/lib/util';

/** One compile error with javac's message and the plain-English help under it. */
export function DiagnosticItem({ diagnostic, onSelect }: { diagnostic: Diagnostic; onSelect?: (d: Diagnostic) => void }) {
  const help = explainJavac(diagnostic.code, diagnostic.message);
  const location = [fileName(diagnostic.path), diagnostic.line, diagnostic.column].filter((part) => part !== null).join(':');
  const warning = diagnostic.severity === 'warning';
  return (
    <li className={cn('border-l-[3px] py-1 pl-3', warning ? 'border-signal' : 'border-alert')}>
      {onSelect ? (
        <button type="button" onClick={() => onSelect(diagnostic)} className={cn('text-left font-mono text-[13px] underline-offset-2 hover:underline', warning ? 'text-code-number' : 'text-alert')}>
          {warning ? `Warning, ${location}` : location}
        </button>
      ) : (
        <span className={cn('font-mono text-[13px]', warning ? 'text-code-number' : 'text-alert')}>{warning ? `Warning, ${location}` : location}</span>
      )}
      <pre className="mt-0.5 font-mono text-[13px] leading-5 whitespace-pre-wrap text-ink">{diagnostic.message}</pre>
      {help && (
        <p className="mt-1 max-w-[70ch] text-ui text-graphite">
          <strong className="text-ink">In plain English:</strong> {help.meaning} <strong className="text-ink">Usual fix:</strong> {help.fix}
        </p>
      )}
    </li>
  );
}

function seconds(ms: number): string {
  return `${(ms / 1000).toFixed(1)} s`;
}

/** The result of a Run: compile errors, then stdout and stderr. */
export function RunOutput({ result, onSelectDiagnostic }: { result: RunResult; onSelectDiagnostic?: (d: Diagnostic) => void }) {
  const errors = result.compile.diagnostics.filter((d) => d.severity === 'error');
  return (
    <div className="flex flex-col gap-3">
      <p className="text-ui text-graphite">
        {result.status === 'compile-error' && <span className="text-alert">Compilation failed with {errors.length} error{errors.length === 1 ? '' : 's'}.</span>}
        {result.status === 'timeout' && <span className="text-alert">Stopped after {seconds(result.limits.timeoutMs)}: the program ran too long. Look for a loop that never ends.</span>}
        {result.status === 'runtime-error' && <span className="text-alert">The program stopped with an exception.</span>}
        {result.status === 'ok' && <span className="text-success">Ran in {seconds(result.durationMs)}.</span>}
        {(result.status === 'rejected' || result.status === 'internal-error') && <span className="text-alert">{result.error ?? 'The runner could not run this code.'}</span>}
      </p>
      {errors.length > 0 && (
        <ul className="flex flex-col gap-3">
          {errors.map((d, i) => (
            <DiagnosticItem key={i} diagnostic={d} onSelect={onSelectDiagnostic} />
          ))}
        </ul>
      )}
      {(result.stdout || result.stderr) && (
        <pre className="scrollbar-thin max-h-72 overflow-auto rounded-node bg-canvas p-3 font-mono text-[13px] leading-5 whitespace-pre-wrap">
          {result.stdout}
          {result.stderr && <span className="text-alert">{result.stderr}</span>}
        </pre>
      )}
      {result.outputTruncated && <p className="text-ui text-graphite">Output was cut off at 64 KB.</p>}
    </div>
  );
}
