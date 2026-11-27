/** Where the runner and this page live, and so what a learner can do when the runner is unreachable. */

const LOCAL_ADDRESS = /^https?:\/\/(localhost|127\.0\.0\.1|\[::1\])(:\d+)?(\/|$)/i;

/** Whether an address points at this computer. */
export function isLocalAddress(url: string): boolean {
  return LOCAL_ADDRESS.test(url.trim());
}

/**
 * How a learner gets the runner back, which depends on where it and this page live:
 * - `local`: both on this computer, so starting the runner is enough;
 * - `hostedPage`: the page comes from a website but the runner is local, so the runner must also be
 *   told to accept requests from that site (RUNNER_ALLOWED_ORIGINS);
 * - `remote`: a shared runner somewhere else, which the learner can't start.
 */
export type RunnerHelp = { kind: 'local' } | { kind: 'hostedPage'; origin: string } | { kind: 'remote' };

export function runnerHelp(runnerUrl: string, pageOrigin: string = typeof window === 'undefined' ? '' : window.location.origin): RunnerHelp {
  if (!isLocalAddress(runnerUrl)) return { kind: 'remote' };
  if (pageOrigin && pageOrigin !== 'null' && !isLocalAddress(pageOrigin)) return { kind: 'hostedPage', origin: pageOrigin };
  return { kind: 'local' };
}
