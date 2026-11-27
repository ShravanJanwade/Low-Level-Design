/**
 * Cheat sheet: time budgets per round length and round style (spec section 11). Every number is
 * computed from content/problems/framework.ts, the data that lesson 10.2's timeline and the mock
 * interview timer read, so the sheet can never disagree with them.
 */
import { CODE_PHASE, FRAMEWORK_PHASES, MOCK_STYLES } from '../problems/framework';
import { roundStyle } from '../problems/roundStyles';
import type { ReferenceSheet } from '../types';

type Length = 45 | 60 | 90;
const LENGTHS: Length[] = [45, 60, 90];
/** The mock styles, shortest round first, as framework.ts lists them. */
const STYLES = Object.values(MOCK_STYLES);

const sum = (minutes: number[]) => minutes.reduce((n, m) => n + m, 0);
const minutesFor = (length: Length) => FRAMEWORK_PHASES.map((p) => p.minutes[length]);
/** The minute coding starts: every design phase before Code, added up. */
const codeStart = (length: Length) => sum(minutesFor(length).slice(0, CODE_PHASE));
/** The minute the Code phase ends and the wrap-up phases begin. */
const codeEnd = (length: Length) => sum(minutesFor(length).slice(0, CODE_PHASE + 1));
const codeMinutes = (length: Length) => FRAMEWORK_PHASES[CODE_PHASE]?.minutes[length] ?? 0;
const perLength = (value: (length: Length) => string | number) => LENGTHS.map((l) => String(value(l)));
/** "21, 26 and 27" */
const series = (items: (string | number)[]) => `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`;

const sheet: ReferenceSheet = {
  id: 'time-budgets',
  title: 'Time budgets',
  summary: 'Minutes for each of the ten framework phases in 45-, 60- and 90-minute rounds, the clock checkpoints, and how each round style shifts them.',
  kind: 'cheatSheet',
  lessons: ['framework', 'time-pressure', 'round-styles'],
  sections: [
    {
      title: 'Minutes per phase, by round length',
      blocks: [
        {
          kind: 'table',
          columns: ['Phase', '45 min', '60 min', '90 min', 'The interviewer asks'],
          rows: [
            ...FRAMEWORK_PHASES.map((p) => [p.name, ...perLength((l) => p.minutes[l]), `"${p.prompt}"`]),
            ['Total', ...perLength((l) => sum(minutesFor(l))), ''],
          ],
          caption: 'The ten phases in order, with the prompt that tells you which phase the interviewer wants.',
        },
        {
          kind: 'callout',
          tone: 'intuition',
          md: `Design takes ${series(perLength(codeStart))} minutes: about the same in every round. Code grows from ${perLength(codeMinutes).join(' to ')} minutes, so a longer round buys working code, not a bigger diagram. Public API means the [[api|application programming interface (API)]]: the methods a caller uses.`,
        },
      ],
    },
    {
      title: 'Checkpoints on the clock',
      blocks: [
        {
          kind: 'table',
          columns: ['Checkpoint', '45 min', '60 min', '90 min'],
          rows: [
            ['Questions done, answers written down', ...perLength((l) => `minute ${FRAMEWORK_PHASES[0]?.minutes[l] ?? 0}`)],
            ['Design done, coding starts', ...perLength((l) => `minute ${codeStart(l)}`)],
            ['Core flow runs, wrap-up starts', ...perLength((l) => `minute ${codeEnd(l)}`)],
            ['Left for edge cases, extensions and tests', ...perLength((l) => `${l - codeEnd(l)} min`)],
          ],
          caption: 'Running totals of the budgets above.',
        },
        {
          kind: 'callout',
          tone: 'interview',
          md: 'Each phase is a [[timebox]]: when its minutes run out, wrap it up and move on. Glance at the clock at every phase change, because a phase that runs over takes its minutes from code.',
        },
      ],
    },
    {
      title: 'Minutes per phase, by round style',
      blocks: [
        {
          kind: 'table',
          columns: ['Phase', ...STYLES.map((m) => `${roundStyle(m.style).name}, ${m.minutes} min`)],
          rows: [
            ...FRAMEWORK_PHASES.map((p, i) => [p.name, ...STYLES.map((m) => String(m.phaseMinutes[i] ?? 0))]),
            ['Total', ...STYLES.map((m) => String(sum(m.phaseMinutes)))],
          ],
          caption: 'The minutes the mock interviews in Practice give each phase; real rounds vary. OOD stands for object-oriented design.',
        },
        {
          kind: 'prose',
          md: STYLES.map((m) => `- **${roundStyle(m.style).name}:** ${m.note}`).join('\n'),
        },
      ],
    },
    {
      title: 'When the clock slips',
      blocks: [
        {
          kind: 'prose',
          md: [
            '- **Design runs long:** Trim diagram detail first. Keep the clarifying questions, which are cheap and steer everything else.',
            '- **Code runs long:** Cut extras, never the compiling. Stub what is missing with an `UnsupportedOperationException` that names it.',
            '- **The interviewer asks for code early:** Follow them, and note the phases you skipped so you can come back.',
            '- **Part 2 arrives:** Run a short loop, not a restart: what changes, which methods, which classes, which tests.',
            '- **Ten minutes left:** Make the core compile and run, then name your edge cases, tests and next steps out loud.',
          ].join('\n'),
        },
        {
          kind: 'callout',
          tone: 'mistake',
          md: 'Spending the extra minutes of a longer round on more design. Start coding with a [[walking-skeleton|walking skeleton]], and give the time to working features, edge cases and tests.',
        },
      ],
    },
  ],
};

export default sheet;
