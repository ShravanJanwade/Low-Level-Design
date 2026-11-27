/**
 * The mock interview clock (spec section 9): the framework's phases timed for a round style, the
 * minutes at which each part arrives, and how much time is left. Pure functions, so they are tested
 * without a browser.
 */
import { CODE_PHASE, MOCK_STYLES, PART_ARRIVALS } from '@content/problems/framework';
import type { RoundStyle } from '@content/types';

export type ClockState = { startedAt: number; pausedAt: number | null; pausedMs: number };

/** Milliseconds of the round used so far, not counting pauses. */
export function elapsedMs(clock: ClockState, now: number): number {
  return Math.max(0, (clock.pausedAt ?? now) - clock.startedAt - clock.pausedMs);
}

/** The minute of the round at which each part arrives: Part 1 at the start, later parts during the Code phase. */
export function partArrivals(style: RoundStyle, parts: number): number[] {
  const minutes = MOCK_STYLES[style].phaseMinutes;
  const codeStart = minutes.slice(0, CODE_PHASE).reduce((n, m) => n + m, 0);
  const code = minutes[CODE_PHASE] ?? 0;
  return PART_ARRIVALS[parts >= 3 ? 3 : 2].map((f, i) => (i === 0 ? 0 : Math.round(codeStart + f * code)));
}

export type MockClock = {
  /** The phase running now, by index into FRAMEWORK_PHASES. */
  phase: number;
  phaseLeftMs: number;
  roundLeftMs: number;
  over: boolean;
};

export function mockClock(style: RoundStyle, elapsed: number): MockClock {
  const config = MOCK_STYLES[style];
  const total = config.minutes * 60_000;
  let end = 0;
  let phase = config.phaseMinutes.length - 1;
  for (let i = 0; i < config.phaseMinutes.length; i++) {
    end += config.phaseMinutes[i]! * 60_000;
    if (elapsed < end) {
      phase = i;
      break;
    }
  }
  const phaseEnd = config.phaseMinutes.slice(0, phase + 1).reduce((n, m) => n + m, 0) * 60_000;
  return { phase, phaseLeftMs: Math.max(0, phaseEnd - elapsed), roundLeftMs: Math.max(0, total - elapsed), over: elapsed >= total };
}

/** A countdown as m:ss, or h:mm:ss past an hour. */
export function countdown(ms: number): string {
  const seconds = Math.ceil(ms / 1000);
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  return h > 0 ? `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}` : `${m}:${String(s).padStart(2, '0')}`;
}
