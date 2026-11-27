/**
 * Cheat sheet: the machine-coding checklist for a 90-minute round (spec section 11), condensed from
 * lessons 10.6, 10.2 and 10.11. The minute marks come from the machine coding mock in
 * content/problems/framework.ts, so they match the mock interview timer.
 */
import { CODE_PHASE, MOCK_STYLES, PART_ARRIVALS } from '../problems/framework';
import type { ReferenceSheet } from '../types';

const mc = MOCK_STYLES.MC;
const sum = (minutes: number[]) => minutes.reduce((n, m) => n + m, 0);
const codeStart = sum(mc.phaseMinutes.slice(0, CODE_PHASE));
const codeMinutes = mc.phaseMinutes[CODE_PHASE] ?? 0;
const codeEnd = codeStart + codeMinutes;
/** Lesson 10.6: the walking skeleton runs by minute 8 of the Code phase, whatever the round length. */
const SKELETON_BY = 8;
const [, part2 = 0, part3 = 0] = PART_ARRIVALS[3];
const arrives = (fraction: number) => Math.round(codeStart + fraction * codeMinutes);

const sheet: ReferenceSheet = {
  id: 'machine-coding',
  title: 'Machine coding checklist',
  summary: 'A checklist for a 90-minute machine coding round, in build order: walking skeleton, compile often, core flow, driver, tests and extensions.',
  kind: 'cheatSheet',
  lessons: ['time-pressure', 'framework', 'sinking-mistakes', 'testing-demoing', 'layers'],
  sections: [
    {
      title: 'The checklist, in order',
      blocks: [
        {
          kind: 'table',
          columns: ['Step', 'Do', 'Done when'],
          rows: [
            [
              '1. Walking skeleton',
              'Packages such as `model`, `repository` and `service`, the classes of your [[api|application programming interface (API)]] with every method stubbed, an [[in-memory-repository|in-memory repository]] behind an interface, and a [[driver]] that runs one flow.',
              'It compiles and the driver prints a line, even while the logic is fake.',
            ],
            ['2. Compile often', 'Compile and run the driver after each method or rule, never after twenty minutes of typing.', 'Every error points at the last few lines you typed.'],
            [
              '3. Core flow',
              'Make the rules real one at a time, then the failures: [[guard-clause|guard clauses]] and one exception per broken rule.',
              'The main use cases work end to end, while extras such as fees or reports still wait.',
            ],
            [
              '4. Driver',
              'One printed line per step of a use case, in a fixed order, refusals included. Inject a `Clock` and a [[seeded-random|seeded Random]] so every run tells the same story.',
              'Anyone can run it and watch the system work without reading the code.',
            ],
            [
              '5. Tests',
              'One behavior per test, named after the rule it pins: the main flow, both sides of every edge, and the mistakes a user can make.',
              'They pass, or you can name the ones still missing.',
            ],
            [
              '6. Extensions',
              'When a new part arrives, run a short loop: what changes, which methods, which classes, which tests. New behavior goes in a new class behind an interface.',
              'The old tests still pass, and each follow-up question has a concrete answer.',
            ],
          ],
          caption: 'Each step ends with something that runs, so whenever time runs out, the core still works.',
        },
        {
          kind: 'callout',
          tone: 'interview',
          md: 'Say the plan when coding starts: "I\'ll get a walking skeleton running first, with the classes from our API, an in-memory repository and a driver, and then make the rules real."',
        },
      ],
    },
    {
      title: 'The 90-minute clock',
      blocks: [
        {
          kind: 'table',
          columns: ['Minute', 'What should be true'],
          rows: [
            [`0–${codeStart}`, 'Design: clarify, entities, API, class diagram and patterns, in about the time a 60-minute round gives them.'],
            [`By ${codeStart + SKELETON_BY}`, 'The [[walking-skeleton|walking skeleton]] compiles, and the driver runs one flow end to end.'],
            [`About ${arrives(part2)} and ${arrives(part3)}`, 'In a three-part mock, Parts 2 and 3 arrive. Each one lands on a core that already runs.'],
            [`By ${codeEnd}`, 'Every part you started runs in the driver. Stop adding features.'],
            [`${codeEnd}–${mc.minutes}`, 'Edge cases and concurrency, the follow-up questions, and the tests, run and passing.'],
          ],
          caption: 'The machine coding mock in Practice. Real rounds vary, but the order holds.',
        },
      ],
    },
    {
      title: 'When time runs short',
      blocks: [
        {
          kind: 'prose',
          md: [
            '- **Cut extras, never the compiling.** Fees, reports, more floors and thread safety wait until the core runs.',
            '- **Stub what is missing** with an `UnsupportedOperationException` that names it, then check that everything compiles and the driver runs.',
            '- **Say what comes next, and where:** "I have eight minutes, so I\'ll make unpark work and describe fees in words."',
            '- **Keep data in memory.** A real database, a framework or a user interface costs minutes the round does not grade.',
          ].join('\n'),
        },
        {
          kind: 'callout',
          tone: 'mistake',
          md: 'Leaving the driver until the end, so the first time anything runs is the last minute. Run it from the skeleton onward, after every change.',
        },
      ],
    },
    {
      title: 'Before you say done',
      blocks: [
        {
          kind: 'prose',
          md: [
            '- Every public method checks its input and fails fast, with a clear exception for each broken rule.',
            '- Fields are private, and getters hand out copies such as `List.copyOf(stops)`, never internal lists.',
            '- Each class has one reason to change. No [[god-class|god class]] holds every rule.',
            '- Each pattern has a reason you can say out loud. No Singleton by reflex.',
            '- Money is `long` cents, and the driver prints the same story on every run.',
            '- Close by saying what runs, what comes next, and one trade-off you would revisit.',
          ].join('\n'),
        },
      ],
    },
  ],
};

export default sheet;
