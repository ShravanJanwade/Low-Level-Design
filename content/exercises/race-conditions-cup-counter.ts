import type { Exercise } from '../types';
import { exerciseBundle } from '../java';

const bundle = exerciseBundle('race-conditions-cup-counter');

export const raceConditionsCupCounterExercise: Exercise = {
  id: 'race-conditions-cup-counter',
  kind: 'concurrency',
  title: 'Expose a race in a counter, then fix it',
  minutes: 15,
  openFirst: 'dailygrind/sales/CupCounterTest.java',
  lessonId: 'race-conditions',
  brief: `Daily Grind's tills all record their sales on one \`TillCounter\`. It counts with \`cups++\`, and its only test rings up three sales on one thread, so the test passes while Saturday's totals come up short. Press Run a few times: four tills record 40,000 sales between them, and watch the total.

Work in two steps:

1. **Expose the race.** In \`CupCounterTest\`, add a test that starts several threads together with a \`CountDownLatch\`, has each record many sales on one shared counter, waits for them all with \`join()\`, and checks the total. Get the counter from \`Counters.newCounter()\`.
2. **Fix the counter.** Make \`TillCounter.record()\` lose no sales: use an \`AtomicInteger\` (or \`AtomicLong\`), or mark both \`record()\` and \`total()\` \`synchronized\`.

Your new test will usually catch today's \`TillCounter\`, though not on every run, and that unreliability is the point of the lesson. So the checks also run your test against a counter that always loses sales once a second till records, which it must catch, and against one that never loses a sale, which it must pass. Leave \`Counters.java\` and \`CupCounter.java\` as they are. The tests tagged \`concurrency\` run 50 times.`,
  starter: bundle.starter,
  visibleTests: bundle.visibleTests,
  hiddenTests: bundle.hiddenTests,
  designChecks: bundle.designChecks,
  solution: bundle.solution,
  mainClass: bundle.meta.mainClass ?? 'dailygrind.sales.Main',
  unchangedFiles: bundle.meta.unchangedFiles,
  repeatRuns: bundle.meta.repeat?.runs,
  hints: [
    'Start like `oneTill()`: get one counter from `Counters.newCounter()`. Create `CountDownLatch open = new CountDownLatch(1)`, then start four threads whose job first calls `open.await()` and then calls `counter.record()` 10,000 times.',
    'Call `open.countDown()` once every thread has started, so they all begin together, then `join()` each thread before you assert. `join()` waits for the thread and also makes its writes visible to the test thread.',
    'Assert that `counter.total()` equals threads times sales. For the fix, replace `private int cups` with `private final AtomicInteger cups = new AtomicInteger()`, and call `cups.incrementAndGet()` in `record()` and `cups.get()` in `total()`.',
  ],
  solutionNotes: `The test releases four tills at once with a \`CountDownLatch\`, has each record 10,000 sales on the one counter, joins them, and expects exactly 40,000. Against \`cups++\` that test fails on some runs and passes on others: the race needs two tills to overlap between a read and a write, and nothing forces that. That is why the checks also run it against a counter that loses every other sale once a second thread records, which no single-threaded test can catch.

The fix makes each sale one atomic step. \`AtomicInteger.incrementAndGet()\` performs the read, the add and the write with no gap for another thread, so every till's sale counts. Marking \`record()\` and \`total()\` \`synchronized\` works too: only one till at a time runs \`cups++\`, and \`total()\` reads under the same lock, so it never sees a stale count.`,
  testLessons: {
    'dailygrind.sales.YourTestsCheckTest': 'race-conditions',
    'dailygrind.sales.TillCounterTest': 'race-conditions',
    'dailygrind.sales.TillCounterHiddenTest': 'race-conditions',
    'dailygrind.sales.CounterDesignTest': 'race-conditions',
  },
  diagram: {
    classes: [
      {
        id: 'counter',
        name: 'CupCounter',
        kind: 'interface',
        x: 2,
        y: 2,
        fields: [],
        methods: [
          { visibility: '+', name: 'record', params: '', returns: 'void', isAbstract: true },
          { visibility: '+', name: 'total', params: '', returns: 'int', isAbstract: true },
        ],
      },
      {
        id: 'till',
        name: 'TillCounter',
        kind: 'class',
        x: 2,
        y: 20,
        fields: [{ visibility: '-', name: 'cups', type: 'AtomicInteger', isFinal: true }],
        methods: [
          { visibility: '+', name: 'record', params: '', returns: 'void' },
          { visibility: '+', name: 'total', params: '', returns: 'int' },
        ],
      },
      {
        id: 'counters',
        name: 'Counters',
        kind: 'class',
        x: 44,
        y: 2,
        fields: [{ visibility: '-', name: 'source', type: 'Supplier<CupCounter>', isStatic: true }],
        methods: [{ visibility: '+', name: 'newCounter', params: '', returns: 'CupCounter', isStatic: true }],
      },
    ],
    relations: [
      { id: 'r-till', from: 'till', to: 'counter', kind: 'realization' },
      { id: 'r-counters', from: 'counters', to: 'counter', kind: 'dependency', label: 'creates' },
    ],
  },
};

export default raceConditionsCupCounterExercise;
