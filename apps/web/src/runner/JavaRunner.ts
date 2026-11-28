import { isLocalAddress } from './address';
import type { AnalysisFailure, AnalysisRequest, FormatResult, ReviewRequest, ReviewResult, ReviewStatus, RunMode, RunRequest, RunResult, RunnerHealth } from './types';

/**
 * Everything the front end needs from a Java runner. The default implementation talks to the
 * local runner service over HTTP; other engines can sit behind the same interface.
 */
export interface JavaRunner {
  health(): Promise<RunnerHealth>;
  execute(mode: RunMode, request: RunRequest): Promise<RunResult>;
  format(source: string): Promise<FormatResult>;
  /** The optional AI design review; the runner holds the API key, never the browser. */
  review(request: ReviewRequest): Promise<ReviewResult>;
  reviewStatus(): Promise<ReviewStatus>;
  /**
   * Code intelligence for the editor: completion, hints, hovers, live errors, fixes and navigation.
   * Aborting the signal cancels the request (a newer keystroke made it stale).
   */
  analyze<T>(request: AnalysisRequest, signal?: AbortSignal): Promise<T | AnalysisFailure>;
}

/** Thrown when the runner cannot be reached at all, as opposed to returning an error result. */
export class RunnerOfflineError extends Error {
  constructor(readonly baseUrl: string) {
    super(`The code runner isn't running at ${baseUrl}.`);
    this.name = 'RunnerOfflineError';
  }
}

/** The worker's first answer includes its warm-up; later ones take tens of milliseconds. */
const ANALYSIS_TIMEOUT_MS = 30_000;
/** A careful review of several files can take a minute or two. */
const REVIEW_TIMEOUT_MS = 5 * 60_000;

/** How long the app waits for /health, and for a run, test or format request. */
export type RunnerTimeouts = { health: number; request: number };

/**
 * A runner on this computer answers at once. A hosted one may be on a small plan (Render's free
 * instance has a tenth of a CPU, so one run takes 10 to 40 seconds) and may be asleep, which adds
 * about a minute while it wakes; a health check can also wait behind a run for the same CPU.
 */
export function runnerTimeouts(baseUrl: string): RunnerTimeouts {
  return isLocalAddress(baseUrl) ? { health: 3_000, request: 45_000 } : { health: 20_000, request: 180_000 };
}

export class HttpJavaRunner implements JavaRunner {
  private readonly baseUrl: string;
  private readonly timeouts: RunnerTimeouts;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl.replace(/\/+$/, '');
    this.timeouts = runnerTimeouts(this.baseUrl);
  }

  health(): Promise<RunnerHealth> {
    return this.request<RunnerHealth>('GET', '/health', undefined, this.timeouts.health);
  }

  execute(mode: RunMode, request: RunRequest): Promise<RunResult> {
    return this.request<RunResult>('POST', `/${mode}`, request, this.timeouts.request);
  }

  format(source: string): Promise<FormatResult> {
    return this.request<FormatResult>('POST', '/format', { source }, this.timeouts.request);
  }

  review(request: ReviewRequest): Promise<ReviewResult> {
    return this.request<ReviewResult>('POST', '/review', request, REVIEW_TIMEOUT_MS);
  }

  analyze<T>(request: AnalysisRequest, signal?: AbortSignal): Promise<T | AnalysisFailure> {
    return this.request<T | AnalysisFailure>('POST', '/analysis', request, ANALYSIS_TIMEOUT_MS, signal);
  }

  /** A runner from before the review existed answers 404 with no aiReview field, which reads as off. */
  async reviewStatus(): Promise<ReviewStatus> {
    const status = await this.request<Partial<ReviewStatus>>('GET', '/review', undefined, this.timeouts.health);
    return { aiReview: status.aiReview === true, model: status.model ?? null };
  }

  private async request<T>(method: string, path: string, body: unknown, timeoutMs: number, signal?: AbortSignal): Promise<T> {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), timeoutMs);
    const cancel = () => controller.abort();
    signal?.addEventListener('abort', cancel, { once: true });
    let response: Response;
    try {
      response = await fetch(`${this.baseUrl}${path}`, {
        method,
        headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
        body: body === undefined ? undefined : JSON.stringify(body),
        signal: controller.signal,
      });
    } catch (error) {
      if (signal?.aborted) throw error;
      throw new RunnerOfflineError(this.baseUrl);
    } finally {
      window.clearTimeout(timer);
      signal?.removeEventListener('abort', cancel);
    }
    const text = await response.text();
    try {
      return JSON.parse(text) as T;
    } catch {
      throw new Error(`The runner answered with HTTP ${response.status} and no readable result.`);
    }
  }
}
