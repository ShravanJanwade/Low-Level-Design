/** Module 10 terms from lessons 10.7 to 10.11: new requirements, concurrency questions, explaining choices, levels and sinking mistakes. */
import type { GlossaryTerm } from '../../types';

const NREQ = 'new-requirements';
const LVL = 'level-expectations';
const SNK = 'sinking-mistakes';

const terms: GlossaryTerm[] = [
  {
    id: 'inheritance-for-reuse',
    term: 'inheritance for reuse',
    aliases: ['implementation inheritance for reuse'],
    definition: "Extending a class only to borrow its code, so every public method of the parent comes along, including ones that skip the subclass's rules.",
    example: 'class TaskList extends ArrayList<Task> { ... }',
    category: 'ood',
    lessons: [SNK],
  },
  {
    id: 'driving-the-session',
    term: 'driving the session',
    aliases: ['drive the session', 'drives the session', 'driving the round'],
    definition: 'Running the round yourself: proposing the plan, checking the time and deciding what to build or cut, so the interviewer can mostly listen.',
    category: 'interviews',
    lessons: [LVL],
  },
  {
    id: 'feature-flag',
    term: 'feature flag',
    aliases: ['feature flags', 'feature toggle', 'feature toggles'],
    definition: 'A named switch that turns a feature on or off, for everyone or only for some users, without shipping new code.',
    example: 'flags.isEnabled("new-checkout", userId)',
    category: 'ood',
    lessons: [NREQ],
  },
];

export default terms;
