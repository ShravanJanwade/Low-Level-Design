import { Link } from 'react-router';
import { runnerHelp } from '@/runner/address';
import { RUNNER_START_COMMAND, useRunnerHealth } from '@/runner/useRunner';
import { useSettings } from '@/store/settings';
import { cn } from '@/lib/util';

/** One line saying whether the Java runner is reachable, and how to start it if not. */
export function RunnerStatusLine({ className }: { className?: string }) {
  const { status, health, recheck } = useRunnerHealth();
  const url = useSettings((s) => s.runnerUrl);
  return (
    <div className={cn('text-ui', className)} aria-live="polite">
      {status === 'checking' && (
        <p className="text-graphite">
          Checking {url}…{runnerHelp(url).kind === 'remote' && ' A runner on a free hosting plan takes about a minute to wake up.'}
        </p>
      )}
      {status === 'online' && (
        <p className="text-ink">
          <span className="mr-2 inline-block size-2 rounded-full bg-success align-middle" aria-hidden />
          Running Java {health?.javaVersion}. Code compiles with Java {useSettings.getState().javaRelease} rules.
        </p>
      )}
      {status === 'offline' && (
        <div className="flex flex-col gap-1">
          <p className="text-ink">
            <span className="mr-2 inline-block size-2 rounded-full bg-alert align-middle" aria-hidden />
            <OfflineAdvice url={url} />
          </p>
          <p className="text-graphite">
            Lessons still work without it.{' '}
            <button type="button" onClick={recheck} className="text-blueprint underline underline-offset-2">
              Check again
            </button>{' '}
            or change the address in{' '}
            <Link to="/settings" className="text-blueprint underline underline-offset-2">
              Settings
            </Link>
            .
          </p>
        </div>
      )}
    </div>
  );
}

function OfflineAdvice({ url }: { url: string }) {
  const help = runnerHelp(url);
  const code = 'inline-code [overflow-wrap:anywhere]';
  if (help.kind === 'remote') {
    return (
      <>
        The code runner isn't answering yet. A runner on a free hosting plan sleeps when nobody uses it and takes about a minute to
        wake up, so this page keeps checking.
      </>
    );
  }
  if (help.kind === 'hostedPage') {
    return (
      <>
        The code runner isn't running here, or it doesn't accept this site yet. Start it with{' '}
        <code className={code}>RUNNER_ALLOWED_ORIGINS={help.origin} npm run runner</code> (in PowerShell, set{' '}
        <code className={code}>$env:RUNNER_ALLOWED_ORIGINS="{help.origin}"</code> first).
      </>
    );
  }
  return (
    <>
      The code runner isn't running. Start it with <code className={code}>{RUNNER_START_COMMAND}</code> or{' '}
      <code className={code}>npm run runner</code>.
    </>
  );
}
