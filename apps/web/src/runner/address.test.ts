import { describe, expect, it } from 'vitest';
import { isLocalAddress, runnerHelp } from './address';

describe('isLocalAddress', () => {
  it('recognizes this computer under its usual names', () => {
    expect(isLocalAddress('http://localhost:8787')).toBe(true);
    expect(isLocalAddress('http://127.0.0.1:8787/')).toBe(true);
    expect(isLocalAddress('http://[::1]:8787')).toBe(true);
    expect(isLocalAddress('https://localhost')).toBe(true);
  });

  it('treats every other host as remote, look-alikes included', () => {
    expect(isLocalAddress('https://runner.example.com')).toBe(false);
    expect(isLocalAddress('http://localhost.example.com:8787')).toBe(false);
    expect(isLocalAddress('https://blueprint-lld.vercel.app')).toBe(false);
  });
});

describe('runnerHelp', () => {
  it('says to start the runner when both live on this computer', () => {
    expect(runnerHelp('http://localhost:8787', 'http://localhost:5173')).toEqual({ kind: 'local' });
  });

  it('asks a hosted site to have the local runner accept its origin', () => {
    expect(runnerHelp('http://localhost:8787', 'https://blueprint-lld.vercel.app')).toEqual({
      kind: 'hostedPage',
      origin: 'https://blueprint-lld.vercel.app',
    });
  });

  it('only reports a shared runner as unreachable, since nobody can start it from here', () => {
    expect(runnerHelp('https://runner.example.com', 'https://blueprint-lld.vercel.app')).toEqual({ kind: 'remote' });
  });
});
