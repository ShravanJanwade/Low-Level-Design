/**
 * The interview framework from lesson 10.2 and the timings mock interviews use (spec section 9).
 * Lesson 10.2's time-budget drill and the mock interview's phase timer both read this file, so the
 * lesson and the practice can never disagree.
 */
import type { RoundStyle, TimeBudgetPhase } from '../types';

/** The ten steps of the framework, with budgets for 45-, 60- and 90-minute rounds. */
export const FRAMEWORK_PHASES: TimeBudgetPhase[] = [
  { name: 'Clarify', minutes: { 45: 5, 60: 5, 90: 6 }, prompt: 'What would you like to clarify before you design anything?' },
  { name: 'Entities', minutes: { 45: 3, 60: 4, 90: 4 }, prompt: 'What are the main objects in this system?' },
  { name: 'Relationships', minutes: { 45: 2, 60: 3, 90: 3 }, prompt: 'How do those objects relate to each other?' },
  { name: 'Public API', minutes: { 45: 4, 60: 5, 90: 5 }, prompt: 'Which methods would a caller use?' },
  { name: 'Class diagram', minutes: { 45: 5, 60: 6, 90: 6 }, prompt: 'Can you sketch the class diagram?' },
  { name: 'Patterns', minutes: { 45: 2, 60: 3, 90: 3 }, prompt: 'Where do you expect change, and how will the design absorb it?' },
  { name: 'Code', minutes: { 45: 16, 60: 22, 90: 46 }, prompt: "Let's see some code. Start with the core flow." },
  { name: 'Edge cases and concurrency', minutes: { 45: 3, 60: 4, 90: 6 }, prompt: 'What could go wrong? What happens if two requests arrive at once?' },
  { name: 'Extensions', minutes: { 45: 2, 60: 4, 90: 5 }, prompt: 'Suppose the requirements change. What would you touch?' },
  { name: 'Tests', minutes: { 45: 3, 60: 4, 90: 6 }, prompt: 'How do you know it works?' },
];

/** The index of the Code phase, where new parts arrive. */
export const CODE_PHASE = FRAMEWORK_PHASES.findIndex((p) => p.name === 'Code');
/** The index of the phase that opens with the follow-up questions. */
export const FOLLOW_UP_PHASE = FRAMEWORK_PHASES.findIndex((p) => p.name === 'Extensions');

export type MockStyle = {
  style: RoundStyle;
  minutes: 45 | 60 | 90;
  /** Minutes for each framework phase, in order; they sum to `minutes`. */
  phaseMinutes: number[];
  /** How this style shifts the framework, shown when the mock starts. */
  note: string;
};

/** Mock rounds by style: the framework, adjusted to what each style rewards. */
export const MOCK_STYLES: Record<RoundStyle, MockStyle> = {
  OOD: { style: 'OOD', minutes: 45, phaseMinutes: [5, 4, 3, 4, 7, 3, 12, 4, 2, 1], note: 'More time on the class diagram and your reasons. Working code is a bonus.' },
  DS: { style: 'DS', minutes: 45, phaseMinutes: [4, 2, 1, 4, 2, 2, 22, 4, 2, 2], note: 'Most of the round goes to one class and its performance guarantees.' },
  CD: { style: 'CD', minutes: 60, phaseMinutes: [5, 3, 2, 5, 4, 3, 26, 4, 5, 3], note: 'Design for the next requirement, because it will arrive.' },
  PM: { style: 'PM', minutes: 60, phaseMinutes: [4, 2, 2, 4, 3, 2, 32, 4, 3, 4], note: 'Parts arrive quickly, and working code for each part matters most.' },
  MC: { style: 'MC', minutes: 90, phaseMinutes: [6, 4, 3, 5, 5, 3, 48, 5, 5, 6], note: 'A runnable, modular solution with a demo and tests.' },
};

/** When each part arrives, as a fraction of the way through the Code phase. */
export const PART_ARRIVALS: Record<2 | 3, number[]> = { 2: [0, 0.5], 3: [0, 0.4, 0.7] };

/** How many follow-up questions a mock asks, from the start of the problem's list. */
export const MOCK_FOLLOW_UPS = 3;
