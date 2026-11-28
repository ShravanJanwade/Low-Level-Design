import { Link } from 'react-router';
import { runnerHelp } from '@/runner/address';
import { RUNNER_START_COMMAND } from '@/runner/useRunner';
import { cn } from '@/lib/util';

const code = 'inline-code [overflow-wrap:anywhere]';

/** Exactly what to do when the code runner can't be reached, for wherever it and this page live. */
export function RunnerOffline({ url, className }: { url: string; className?: string }) {
  const help = runnerHelp(url);
  return (
    <div className={cn('border-l-[3px] border-alert py-1 pl-4 text-ui text-ink', className)} role="status">
      {help.kind === 'local' && (
        <p>
          <strong>The code runner isn't running.</strong> Start it with <code className={code}>{RUNNER_START_COMMAND}</code>, or
          with <code className={code}>npm run runner</code> if you don't use Docker.
        </p>
      )}
      {help.kind === 'hostedPage' && (
        <>
          <p>
            <strong>The code runner isn't running on this computer, or it doesn't accept this site yet.</strong> Start it with{' '}
            <code className={code}>RUNNER_ALLOWED_ORIGINS={help.origin} npm run runner</code>, or put{' '}
            <code className={code}>RUNNER_ALLOWED_ORIGINS={help.origin}</code> before <code className={code}>{RUNNER_START_COMMAND}</code>.
          </p>
          <p className="mt-1">
            In Windows PowerShell, run <code className={code}>$env:RUNNER_ALLOWED_ORIGINS="{help.origin}"</code> first, then the
            command.
          </p>
        </>
      )}
      {help.kind === 'remote' && (
        <p>
          <strong>The code runner isn't answering.</strong> If it runs on a free hosting plan, it sleeps when nobody uses it and takes
          about a minute to wake up. It may also be restarting. Try again in a minute.
        </p>
      )}
      <p className="mt-1 text-graphite">
        The app is looking for it at <span className="font-mono text-[13px] [overflow-wrap:anywhere]">{url}</span>. You can change the
        address in{' '}
        <Link to="/settings" className="text-blueprint underline underline-offset-2">
          Settings
        </Link>
        .
      </p>
    </div>
  );
}
