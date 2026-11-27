import { describe, expect, it } from 'vitest';
import { CODE_PHASE, FOLLOW_UP_PHASE, MOCK_STYLES } from '@content/problems/framework';
import { countdown, elapsedMs, mockClock, partArrivals } from './mock';

const MINUTE = 60_000;

describe('mock interview clock', () => {
  it('starts in Clarify and ends when the round length is used', () => {
    expect(mockClock('MC', 0)).toMatchObject({ phase: 0, over: false, roundLeftMs: 90 * MINUTE });
    expect(mockClock('MC', 90 * MINUTE)).toMatchObject({ over: true, roundLeftMs: 0 });
    expect(mockClock('OOD', 44 * MINUTE).over).toBe(false);
  });

  it('moves through the phases at the style’s budgets', () => {
    // OOD: 5, 4, 3, 4, 7, 3, 12, 4, 2, 1
    expect(mockClock('OOD', 4.9 * MINUTE).phase).toBe(0);
    expect(mockClock('OOD', 5 * MINUTE).phase).toBe(1);
    expect(mockClock('OOD', 5 * MINUTE).phaseLeftMs).toBe(4 * MINUTE);
    expect(mockClock('OOD', 26 * MINUTE).phase).toBe(CODE_PHASE);
  });

  it('brings later parts in during the Code phase, in order', () => {
    for (const style of Object.values(MOCK_STYLES)) {
      const codeStart = style.phaseMinutes.slice(0, CODE_PHASE).reduce((n, m) => n + m, 0);
      const codeEnd = codeStart + style.phaseMinutes[CODE_PHASE]!;
      for (const parts of [2, 3]) {
        const arrivals = partArrivals(style.style, parts);
        expect(arrivals).toHaveLength(parts);
        expect(arrivals[0]).toBe(0);
        for (const a of arrivals.slice(1)) {
          expect(a).toBeGreaterThan(codeStart);
          expect(a).toBeLessThan(codeEnd);
        }
        expect([...arrivals].sort((x, y) => x - y)).toEqual(arrivals);
      }
    }
  });

  it('asks follow-ups after the Code phase', () => {
    expect(FOLLOW_UP_PHASE).toBeGreaterThan(CODE_PHASE);
  });

  it('does not count paused time', () => {
    expect(elapsedMs({ startedAt: 0, pausedAt: null, pausedMs: 2 * MINUTE }, 10 * MINUTE)).toBe(8 * MINUTE);
    expect(elapsedMs({ startedAt: 0, pausedAt: 5 * MINUTE, pausedMs: 0 }, 10 * MINUTE)).toBe(5 * MINUTE);
  });

  it('formats countdowns', () => {
    expect(countdown(65_000)).toBe('1:05');
    expect(countdown(90 * MINUTE)).toBe('1:30:00');
    expect(countdown(0)).toBe('0:00');
  });
});
