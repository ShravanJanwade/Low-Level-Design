import type { Exercise } from '../types';
import { exerciseBundle } from '../java';

const bundle = exerciseBundle('testing-concurrency-stress-test');

export const testingConcurrencyStressTestExercise: Exercise = {
  id: 'testing-concurrency-stress-test',
  kind: 'kata',
  title: 'Write a stress test for a thread-safe counter',
  minutes: 15,
  openFirst: 'dailygrind/stamps/StampCounterStressTest.java',
  lessonId: 'testing-concurrency',
  brief: `Every till at Daily Grind adds loyalty stamps to one shared \`StampCounter\`. The counter is finished; this time your job is the test. \`StampCounterStressTest\` only adds stamps from one thread, so it would pass for a counter that loses stamps whenever two tills add one at the same moment.

Turn it into a real stress test. Your test should:

- get a fresh counter from \`Counters.counter()\` on every run, and talk to it only through the \`StampCounter\` interface;
- start several tills (eight is a good number) on daemon threads, and release them together with a \`CountDownLatch\`;
- have each till add a few thousand stamps, collecting anything a till throws instead of losing it;
- wait for the tills with a timeout of a couple of seconds, and fail if they are not done;
- check, on the test thread, that the total is exactly right;
- run several times, for example with \`@RepeatedTest(10)\`, with a fresh counter each time.

The visible checks run your test class against the real counter, three times, where every test must pass, and against a counter that loses stamps, which must make it fail. The hidden checks use two more broken counters: one whose tills get stuck, which your test must fail on in time instead of hanging, and one that only breaks on some runs. Leave \`StampCounter.java\`, \`AtomicStampCounter.java\` and \`Counters.java\` exactly as they are, and give every test a \`@DisplayName\` that reads like a sentence.`,
  starter: bundle.starter,
  visibleTests: bundle.visibleTests,
  hiddenTests: bundle.hiddenTests,
  designChecks: bundle.designChecks,
  solution: bundle.solution,
  mainClass: bundle.meta.mainClass ?? 'dailygrind.stamps.Main',
  unchangedFiles: bundle.meta.unchangedFiles,
  hints: [
    'Use three latches: `ready = new CountDownLatch(TILLS)`, which every till counts down as it starts; `start = new CountDownLatch(1)`, the gate every till waits on; and `finished = new CountDownLatch(TILLS)`, which every till counts down in a `finally` block. Create each till with `new Thread(...)`, call `setDaemon(true)`, then `start()`.',
    'On the test thread: `assertTrue(ready.await(2, TimeUnit.SECONDS))`, then `start.countDown()` to release every till at once, then `assertTrue(finished.await(2, TimeUnit.SECONDS), "...")`, so a stuck till fails the test after two seconds instead of hanging it.',
    'Inside each till, wrap the loop in `try`/`catch (Throwable failure)` and add failures to a `ConcurrentLinkedQueue`, because a failure thrown in a worker thread never reaches the test. After waiting, assert that the queue is empty and that `counter.count()` equals tills times stamps per till. Mark the method `@RepeatedTest(10)` and call `Counters.counter()` inside it.',
  ],
  solutionNotes: `The stress test starts eight tills that each count down \`ready\` and then park on the \`start\` latch, so when the test opens the gate they all begin at the same moment and really overlap. Each till adds 2,000 stamps inside \`try\`/\`catch\`, collects anything it throws, and counts down \`finished\` in a \`finally\` block. The test thread waits on \`finished\` for at most two seconds, then checks that no till threw and that the total is exactly 16,000. The tills are daemon threads, so a till that gets stuck cannot keep the test process alive.

Each broken counter is caught by one of those parts. Releasing the tills together makes the lost-update counter drop a stamp, and the exact total exposes it. The two-second deadline turns the counter whose tills get stuck into a quick failure instead of a hung run. \`@RepeatedTest(10)\`, with a fresh counter each time, catches the counter that only breaks from its fifth run, the way real races show up in only some runs.`,
  testLessons: {
    'dailygrind.stamps.StressCheckTest': 'testing-concurrency',
    'dailygrind.stamps.MutantCheckTest': 'testing-concurrency',
    'dailygrind.stamps.StressDesignCheckTest': 'testing-concurrency',
  },
  diagram: {
    classes: [
      {
        id: 'tests',
        name: 'StampCounterStressTest',
        kind: 'class',
        x: 2,
        y: 2,
        fields: [],
        methods: [
          { visibility: '~', name: 'oneTill', params: '', returns: 'void' },
          { visibility: '~', name: 'eightTillsAtOnce', params: '', returns: 'void' },
        ],
      },
      {
        id: 'counters',
        name: 'Counters',
        kind: 'class',
        x: 2,
        y: 22,
        fields: [{ visibility: '-', name: 'source', type: 'Supplier<StampCounter>', isStatic: true }],
        methods: [{ visibility: '+', name: 'counter', params: '', returns: 'StampCounter', isStatic: true }],
      },
      {
        id: 'counter',
        name: 'StampCounter',
        kind: 'interface',
        x: 56,
        y: 22,
        fields: [],
        methods: [
          { visibility: '+', name: 'increment', params: '', returns: 'void', isAbstract: true },
          { visibility: '+', name: 'count', params: '', returns: 'int', isAbstract: true },
        ],
      },
      {
        id: 'atomic',
        name: 'AtomicStampCounter',
        kind: 'class',
        x: 56,
        y: 42,
        fields: [{ visibility: '-', name: 'count', type: 'AtomicInteger', isFinal: true }],
        methods: [],
      },
    ],
    relations: [
      { id: 'r-seam', from: 'tests', to: 'counters', kind: 'dependency', label: 'counter()' },
      { id: 'r-uses', from: 'tests', to: 'counter', kind: 'dependency', label: 'tests' },
      { id: 'r-hands', from: 'counters', to: 'counter', kind: 'dependency', label: 'hands out' },
      { id: 'r-atomic', from: 'atomic', to: 'counter', kind: 'realization' },
    ],
  },
};

export default testingConcurrencyStressTestExercise;
