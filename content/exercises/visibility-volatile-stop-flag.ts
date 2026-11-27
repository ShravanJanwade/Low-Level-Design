import type { Exercise } from '../types';
import { exerciseBundle } from '../java';

const bundle = exerciseBundle('visibility-volatile-stop-flag');

export const visibilityVolatileStopFlagExercise: Exercise = {
  id: 'visibility-volatile-stop-flag',
  kind: 'concurrency',
  title: 'Fix a stop flag that never stops the worker',
  minutes: 12,
  openFirst: 'dailygrind/espresso/TemperatureMonitor.java',
  lessonId: 'visibility-volatile',
  brief: `Daily Grind's espresso machine has a \`TemperatureMonitor\` that reads the boiler sensor on its own thread until the café closes. At closing time another thread calls \`stop()\`, but \`running\` is a plain field, so once the worker's loop is compiled it may keep checking its own copy forever. Press Run: main lets the monitor work for a moment, calls \`stop()\`, and waits up to a second.

Make every value the worker shares visible to other threads:

- \`stop()\` reliably stops the worker: make \`running\` \`volatile\`, or use an \`AtomicBoolean\`;
- \`readings()\` shows other threads an up-to-date count: only the worker writes it, so a \`volatile long\` is enough, or use an \`AtomicLong\`;
- \`summary()\` hands other threads the shift's \`ShiftSummary\`, an immutable record that the worker builds once it stops: publish it through a \`volatile\` field or an \`AtomicReference\`.

A missing \`volatile\` rarely fails on demand. The behavior tests usually pass even against the broken monitor, so design checks look at the fields themselves, and the tests tagged \`concurrency\` run 50 times.`,
  starter: bundle.starter,
  visibleTests: bundle.visibleTests,
  hiddenTests: bundle.hiddenTests,
  designChecks: bundle.designChecks,
  solution: bundle.solution,
  mainClass: bundle.meta.mainClass ?? 'dailygrind.espresso.Main',
  repeatRuns: bundle.meta.repeat?.runs,
  hints: [
    'Add `volatile` to `running`. The write in `stop()` then happens-before every later read of `running` in the worker’s loop, so the loop is guaranteed to see `false` on its next check.',
    'Only the worker writes the count, so `volatile` is enough for `readings`: with one writer, `count++` cannot lose an update. A tidy way is to count in a local variable inside `run()` and copy it into the volatile field after each reading.',
    '`ShiftSummary` is a record, so its fields are final and it is safe to share once built. Make the `summary` field `volatile` as well, so a thread that asks after the worker stops is sure to see it.',
  ],
  solutionNotes: `A plain field gives other threads no promise at all: the just-in-time compiler may read \`running\` once and keep looping on that copy, which is exactly what the starter does once its loop is hot. Marking it \`volatile\` adds a happens-before edge: the write in \`stop()\` happens-before every later read in the loop, so the worker leaves the loop on its next check.

The same rule covers what the worker hands out. The count has a single writer, so a \`volatile long\` is enough: no other thread writes it, so no update can be lost, and every read sees the latest value. \`ShiftSummary\` is a record, so its fields are final and safely published once constructed, and the \`volatile\` reference makes sure a reader sees the summary the worker stored. \`AtomicBoolean\`, \`AtomicLong\` and \`AtomicReference\` work too, at a small extra cost.`,
  testLessons: {
    'dailygrind.espresso.MonitorTest': 'visibility-volatile',
    'dailygrind.espresso.MonitorHiddenTest': 'visibility-volatile',
    'dailygrind.espresso.MonitorDesignTest': 'visibility-volatile',
  },
  diagram: {
    classes: [
      {
        id: 'monitor',
        name: 'TemperatureMonitor',
        kind: 'class',
        x: 2,
        y: 2,
        fields: [
          { visibility: '-', name: 'sensor', type: 'Sensor', isFinal: true },
          { visibility: '-', name: 'running', type: 'boolean' },
          { visibility: '-', name: 'readings', type: 'long' },
          { visibility: '-', name: 'summary', type: 'ShiftSummary' },
        ],
        methods: [
          { visibility: '+', name: 'run', params: '', returns: 'void' },
          { visibility: '+', name: 'stop', params: '', returns: 'void' },
          { visibility: '+', name: 'readings', params: '', returns: 'long' },
          { visibility: '+', name: 'summary', params: '', returns: 'Optional<ShiftSummary>' },
        ],
      },
      {
        id: 'sensor',
        name: 'Sensor',
        kind: 'interface',
        x: 54,
        y: 2,
        fields: [],
        methods: [{ visibility: '+', name: 'celsius', params: '', returns: 'int', isAbstract: true }],
      },
      {
        id: 'summary',
        name: 'ShiftSummary',
        kind: 'record',
        x: 54,
        y: 18,
        fields: [
          { visibility: '-', name: 'readings', type: 'long', isFinal: true },
          { visibility: '-', name: 'highestCelsius', type: 'int', isFinal: true },
        ],
        methods: [],
      },
    ],
    relations: [
      { id: 'r-sensor', from: 'monitor', to: 'sensor', kind: 'association', navigable: true, label: 'sensor', toMultiplicity: '1' },
      { id: 'r-summary', from: 'monitor', to: 'summary', kind: 'association', navigable: true, label: 'summary', toMultiplicity: '0..1' },
    ],
  },
};

export default visibilityVolatileStopFlagExercise;
