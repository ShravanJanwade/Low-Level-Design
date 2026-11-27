import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSettings } from '@/store/settings';
import { HttpJavaRunner, RunnerOfflineError, type JavaRunner } from './JavaRunner';
import type { RunMode, RunRequest, RunResult, RunnerHealth } from './types';

export type RunnerStatus = 'checking' | 'online' | 'offline';

const HEALTH_POLL_MS = 15_000;

/** The configured runner, rebuilt when the address setting changes. */
export function useJavaRunner(): JavaRunner {
  const url = useSettings((s) => s.runnerUrl);
  return useMemo(() => new HttpJavaRunner(url), [url]);
}

/** Polls /health while mounted, so the UI can say whether the runner is up. */
export function useRunnerHealth(): { status: RunnerStatus; health: RunnerHealth | null; recheck: () => void } {
  const runner = useJavaRunner();
  const [status, setStatus] = useState<RunnerStatus>('checking');
  const [health, setHealth] = useState<RunnerHealth | null>(null);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    let alive = true;
    const check = () => {
      runner
        .health()
        .then((h) => {
          if (!alive) return;
          setHealth(h);
          setStatus(h.ok ? 'online' : 'offline');
        })
        .catch(() => {
          if (!alive) return;
          setHealth(null);
          setStatus('offline');
        });
    };
    check();
    const timer = window.setInterval(check, HEALTH_POLL_MS);
    return () => {
      alive = false;
      window.clearInterval(timer);
    };
  }, [runner, tick]);

  const recheck = useCallback(() => {
    setStatus('checking');
    setTick((t) => t + 1);
  }, []);
  return { status, health, recheck };
}

/**
 * Whether the runner has the optional AI review on: 'off' covers an offline runner too. Checked once
 * per runner address; in Docker the answer comes from the review service, not the sandbox.
 */
export function useReviewStatus(): { status: 'checking' | 'on' | 'off' | 'offline'; model: string | null } {
  const runner = useJavaRunner();
  const [state, setState] = useState<{ status: 'checking' | 'on' | 'off' | 'offline'; model: string | null }>({ status: 'checking', model: null });
  useEffect(() => {
    let alive = true;
    runner
      .reviewStatus()
      .then((s) => alive && setState({ status: s.aiReview ? 'on' : 'off', model: s.model }))
      .catch((error: unknown) => alive && setState({ status: error instanceof RunnerOfflineError ? 'offline' : 'off', model: null }));
    return () => {
      alive = false;
    };
  }, [runner]);
  return state;
}

export type Execution =
  | { state: 'idle' }
  | { state: 'running'; mode: RunMode }
  | { state: 'done'; mode: RunMode; result: RunResult }
  | { state: 'offline'; mode: RunMode; url: string }
  | { state: 'failed'; mode: RunMode; message: string };

/** Runs code through the runner and keeps the latest outcome. */
export function useExecution() {
  const runner = useJavaRunner();
  const release = useSettings((s) => s.javaRelease);
  const [execution, setExecution] = useState<Execution>({ state: 'idle' });

  const execute = useCallback(
    async (mode: RunMode, request: RunRequest): Promise<RunResult | null> => {
      setExecution({ state: 'running', mode });
      try {
        const result = await runner.execute(mode, { release, ...request });
        setExecution({ state: 'done', mode, result });
        return result;
      } catch (error) {
        if (error instanceof RunnerOfflineError) setExecution({ state: 'offline', mode, url: error.baseUrl });
        else setExecution({ state: 'failed', mode, message: error instanceof Error ? error.message : String(error) });
        return null;
      }
    },
    [runner, release],
  );

  return { execution, execute, reset: () => setExecution({ state: 'idle' }) };
}

export const RUNNER_START_COMMAND = 'docker compose up runner';
