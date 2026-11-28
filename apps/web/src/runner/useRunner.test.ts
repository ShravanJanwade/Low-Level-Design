import { act, cleanup, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { runnerTimeouts } from './JavaRunner';
import { nextHealthCheckMs, useRunnerHealth } from './useRunner';

// The real settings store keeps its state in IndexedDB, which jsdom doesn't have.
const settings = vi.hoisted(() => ({ runnerUrl: 'https://runner.example.com' }));
vi.mock('@/store/settings', () => ({
  useSettings: (select: (state: typeof settings) => unknown) => select(settings),
}));

const HEALTHY = { ok: true, version: '0.1.0', javaVersion: '21', releases: [17, 21], analysis: false };
const answer = (body: unknown) => Promise.resolve({ status: 200, text: () => Promise.resolve(JSON.stringify(body)) });
const unreachable = () => Promise.reject(new TypeError('Failed to fetch'));

describe('runnerTimeouts', () => {
  it('gives a runner on this computer a few seconds', () => {
    expect(runnerTimeouts('http://localhost:8787')).toEqual({ health: 3_000, request: 45_000 });
  });

  it('waits longer for a hosted runner, which may be slow or waking up', () => {
    expect(runnerTimeouts('https://blueprint-runner.onrender.com')).toEqual({ health: 20_000, request: 180_000 });
  });
});

describe('nextHealthCheckMs', () => {
  it('checks every 15 s while the runner answers', () => {
    expect(nextHealthCheckMs(true, 'https://blueprint-runner.onrender.com')).toBe(15_000);
    expect(nextHealthCheckMs(true, 'http://localhost:8787')).toBe(15_000);
  });

  it('looks again after 5 s for a hosted runner that may be waking up, but not for a local one', () => {
    expect(nextHealthCheckMs(false, 'https://blueprint-runner.onrender.com')).toBe(5_000);
    expect(nextHealthCheckMs(false, 'http://127.0.0.1:8787')).toBe(15_000);
  });
});

describe('useRunnerHealth', () => {
  const fetchMock = vi.fn();
  let visibility: DocumentVisibilityState = 'visible';

  beforeEach(() => {
    vi.useFakeTimers();
    vi.stubGlobal('fetch', fetchMock);
    fetchMock.mockReset();
    visibility = 'visible';
    Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => visibility });
    settings.runnerUrl = 'https://runner.example.com';
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
    vi.unstubAllGlobals();
    Reflect.deleteProperty(document, 'visibilityState');
  });

  const advance = (ms: number) => act(() => vi.advanceTimersByTimeAsync(ms));

  it('looks again every 5 s while a hosted runner is away, then every 15 s once it answers', async () => {
    fetchMock.mockImplementation(unreachable);
    const { result } = renderHook(() => useRunnerHealth());
    await advance(0);
    expect(result.current.status).toBe('offline');
    expect(fetchMock).toHaveBeenCalledTimes(1);

    await advance(4_999);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    fetchMock.mockImplementation(() => answer(HEALTHY));
    await advance(1);
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(result.current.status).toBe('online');
    expect(result.current.health?.analysis).toBe(false);

    await advance(14_999);
    expect(fetchMock).toHaveBeenCalledTimes(2);
    await advance(1);
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });

  it('never starts a check while the last one is still waiting', async () => {
    fetchMock.mockImplementation(() => new Promise(() => {}));
    renderHook(() => useRunnerHealth());
    await advance(60_000);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('stops checking while the page is hidden and checks again when it is shown', async () => {
    fetchMock.mockImplementation(unreachable);
    renderHook(() => useRunnerHealth());
    await advance(0);
    expect(fetchMock).toHaveBeenCalledTimes(1);

    visibility = 'hidden';
    await advance(60_000);
    expect(fetchMock).toHaveBeenCalledTimes(1);

    visibility = 'visible';
    await act(async () => {
      document.dispatchEvent(new Event('visibilitychange'));
      await vi.advanceTimersByTimeAsync(0);
    });
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('keeps the 15 s rhythm for a runner on this computer that is not running', async () => {
    settings.runnerUrl = 'http://localhost:8787';
    fetchMock.mockImplementation(unreachable);
    renderHook(() => useRunnerHealth());
    await advance(5_000);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    await advance(10_000);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});
