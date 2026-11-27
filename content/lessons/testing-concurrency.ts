import type { DecisionNode, SequenceSpec, StandardLesson, ThreadTimelinePreset, UmlDiagram } from '../types';
import { countTouched, unitFiles, unitOutput } from '../java';

const U = 'lessons/lesson-9-15-testing-concurrency';

/** Step 2: a starting gate makes two tills overlap, so the broken dispenser's lost update shows. */
const startGateTimeline: ThreadTimelinePreset = {
  title: 'A starting gate',
  threads: [
    { id: 'main', label: 'Test thread' },
    { id: 'tillA', label: 'Till A' },
    { id: 'tillB', label: 'Till B' },
  ],
  shared: [
    { id: 'start', label: 'start latch', value: '1' },
    { id: 'next', label: 'next', value: '7' },
  ],
  steps: [
    { thread: 'tillA', action: 'start.await()', states: { tillA: 'waiting' }, caption: 'Till A is ready first, so it parks at the starting gate: start.await() waits while the count is 1.' },
    { thread: 'tillB', action: 'start.await()', states: { tillB: 'waiting' }, caption: 'Till B gets ready a little later, but it waits at the same gate. Neither has done any work yet.' },
    {
      thread: 'main',
      action: 'start.countDown()',
      shared: { start: '0' },
      states: { tillA: 'running', tillB: 'running' },
      caption: 'The test thread opens the gate. The count drops to 0, and both tills wake up together.',
    },
    { thread: 'tillA', action: 'read next → 7', caption: 'Because they started together, the tills really overlap now. Till A reads 7.' },
    { thread: 'tillB', action: 'read next → 7', caption: 'Till B reads 7 as well, before Till A has written anything.' },
    { thread: 'tillA', action: 'write 8', shared: { next: '8' }, caption: 'Till A writes 8.' },
    { thread: 'tillB', action: 'write 8', shared: { next: '8' }, caption: 'Till B writes 8 too: two orders, one number. This is the broken dispenser from the pain.' },
    {
      thread: 'main',
      action: 'finished.await(2s)',
      states: { tillA: 'done', tillB: 'done' },
      caption: 'The test waits for both tills, with a deadline, then finds two orders but only one new number. It fails, which is its job.',
    },
  ],
};

/** Step 4: a choreographed test pauses Ana mid-choice, lets Ben book, then lets Ana go. */
const choreographySequence: SequenceSpec = {
  participants: [
    { id: 'test', label: 'test: test thread' },
    { id: 'ana', label: 'ana: Thread' },
    { id: 'seats', label: 'seats: ShowSeats' },
    { id: 'chooser', label: 'chooser: PausingChooser' },
  ],
  messages: [
    { from: 'test', to: 'ana', label: 'start()', kind: 'async', caption: "The test starts Ana's booking on a thread of its own." },
    { from: 'ana', to: 'seats', label: 'bookChosen("Ana", chooser)', kind: 'sync', caption: 'Ana asks for whichever seat the chooser picks.' },
    { from: 'seats', to: 'chooser', label: 'choose(map v1)', kind: 'sync', caption: 'ShowSeats reads version 1 of the seat map and asks the chooser.' },
    {
      from: 'chooser',
      to: 'test',
      label: 'paused.countDown()',
      kind: 'async',
      caption: 'The chooser tells the test that Ana is mid-choice, then waits on a latch. The test now knows exactly where Ana is, without sleeping.',
    },
    {
      from: 'test',
      to: 'seats',
      label: 'book(1, 1, "Ben")',
      kind: 'sync',
      caption: 'Ben books seat 1 while Ana is frozen at that exact point. The same interleaving happens on every run.',
    },
    { from: 'seats', to: 'test', label: 'version 2', kind: 'return', caption: "Ben's booking lands, and the map moves on to version 2." },
    { from: 'test', to: 'chooser', label: 'resumed.countDown()', kind: 'async', caption: 'The test lets Ana carry on.' },
    {
      from: 'chooser',
      to: 'seats',
      label: 'seat 1',
      kind: 'return',
      caption: "Ana's chooser returns seat 1, picked from version 1. compareAndSet fails, because the map is no longer version 1.",
    },
    {
      from: 'seats',
      to: 'chooser',
      label: 'choose(map v2)',
      kind: 'sync',
      caption: 'A correct bookChosen asks again with the fresh map. A broken one would overwrite Ben, and the test would catch it on every single run.',
    },
    { from: 'chooser', to: 'seats', label: 'seat 2', kind: 'return', caption: 'This time the chooser picks seat 2.' },
    { from: 'seats', to: 'ana', label: '2', kind: 'return', caption: 'Ana gets seat 2 and Ben keeps seat 1, which is exactly what the test then checks.' },
  ],
};

/** Step 5: which kind of test catches which kind of bug. */
const whichTestTree: DecisionNode = {
  id: 'pause',
  question: 'Can a test pause a thread at the risky moment?',
  options: [
    {
      label: 'Yes',
      next: {
        id: 'choreograph',
        recommendation: 'A choreographed test',
        reason: 'Pause one thread inside an injected collaborator with a latch, do the conflicting step from the test, then release it. The bad interleaving happens on every run, so a broken class fails every time.',
      },
    },
    {
      label: 'No',
      next: {
        id: 'pressure',
        question: 'Will many threads make it show up?',
        options: [
          {
            label: 'Yes',
            next: {
              id: 'stress',
              recommendation: 'A repeated stress test',
              reason: 'Start many threads through a latch, give every wait a deadline, check an exact total or that nothing repeats, and repeat the test so rare interleavings get their chance.',
            },
          },
          {
            label: 'Hardly ever',
            next: {
              id: 'design',
              recommendation: 'A design check, plus behavior tests',
              reason: 'A missing volatile may never fail on your machine. Check the structure instead, such as the field being volatile, and keep behavior tests that pass every time.',
            },
          },
        ],
      },
    },
  ],
};

/** Step 6: both tests race their threads through one helper. */
const gateDiagram: UmlDiagram = {
  classes: [
    {
      id: 'gate',
      name: 'StartingGate',
      kind: 'class',
      x: 34,
      y: 2,
      fields: [{ visibility: '-', name: 'DEADLINE_MILLIS', type: 'long', isStatic: true, isFinal: true }],
      methods: [{ visibility: '~', name: 'race', params: 'threads: int, task: Runnable', returns: 'void', isStatic: true }],
    },
    {
      id: 'orderTest',
      name: 'OrderNumbersTest',
      kind: 'class',
      x: 2,
      y: 24,
      fields: [],
      methods: [{ visibility: '~', name: 'noSharedNumbers', params: '', returns: 'void' }],
    },
    {
      id: 'tipTest',
      name: 'TipJarTest',
      kind: 'class',
      x: 64,
      y: 24,
      fields: [],
      methods: [{ visibility: '~', name: 'everyTipCounts', params: '', returns: 'void' }],
    },
  ],
  relations: [
    { id: 'r-orders', from: 'orderTest', to: 'gate', kind: 'dependency', label: 'race(8, ...)' },
    { id: 'r-tips', from: 'tipTest', to: 'gate', kind: 'dependency', label: 'race(4, ...)' },
  ],
};

const SNAPSHOT_ORDER = ['StartingGate.java', 'OrderNumbersTest.java', 'TipJarTest.java', 'OrderNumbers.java', 'TipJar.java'];

const before = unitFiles(`${U}/before`, { order: SNAPSHOT_ORDER });
const beforeChanged = unitFiles(`${U}/before-changed`, { order: SNAPSHOT_ORDER });
const after = unitFiles(`${U}/after`, { order: SNAPSHOT_ORDER });
const afterChanged = unitFiles(`${U}/after-changed`, { order: SNAPSHOT_ORDER });

export const testingConcurrencyLesson: StandardLesson = {
  id: 'testing-concurrency',
  module: 'm9',
  order: 15,
  number: '9.15',
  title: 'Testing concurrent code',
  idea: 'A concurrency bug shows up only in some interleavings, so a good test starts threads together with a latch, waits with a deadline, checks an exact result, runs many times, and forces the bad interleaving when it can.',
  minutes: 13,
  prerequisites: ['race-conditions', 'coordination-tools', 'testing-design'],
  outcomes: [
    'Explain why a concurrency test that passed once proves little, and spot tests that would pass for broken code.',
    'Write a stress test with a starting gate, deadlines, collected worker failures and repeated runs.',
    'Force a known bad interleaving with latches, and choose between a stress test, a choreographed test and a design check.',
  ],
  analogy: {
    title: 'Crash-testing a car, many times',
    body: 'A car maker does not crash one car, see that the dummy survived, and call the model safe. They crash many cars, at different speeds and angles, because the dangerous case is the rare one.\n\nThey also aim for the weak spots on purpose: a side impact at the door, not just a gentle bump at the front. Testing concurrent code works the same way: run it many times under pressure, and steer it into the crash you are worried about.',
  },
  pain: {
    story:
      "Daily Grind's `OrderNumbers` hands every order a number for the pickup screen. Its tests check that the first number is 1 and that numbers go up by one, and they pass. Every test calls `next()` from a single [[thread]], so nobody has ever seen two tills ask at the same moment.",
    code: unitFiles(`${U}/pain`, { order: ['OrderNumbers.java', 'OrderNumbersTest.java', 'Main.java'] }),
    changeRequest: '"The phone app and the website will take orders at the same time as the tills. Prove that no two orders can ever share a number."',
    hurts: [
      'The tests run on one thread, so they cannot see two threads collide. They would pass for a broken dispenser too, and this one is broken.',
      '`last++` is a read, an add and a write. Two tills can read the same value and hand out the same number, but only when their threads overlap at exactly the wrong moment.',
      'A quick test with two threads usually passes anyway: starting a thread takes longer than a hundred increments, so the threads rarely overlap at all.',
    ],
  },
  steps: [
    {
      title: 'Why one green run proves nothing',
      md: 'A [[race-condition|race condition]] needs two threads to interleave at exactly the wrong moment, and the scheduler, not your code, decides when that happens. Each test run samples one of many possible orders, so a run that passes says little, and a test that would pass for a broken class says nothing at all. The pain’s tests are like that: with one thread, the threads never meet. The table lists the usual ways a concurrency test fools you.',
      diagram: {
        kind: 'table',
        columns: ['Weak test', 'Why it passes for broken code', 'The fix'],
        rows: [
          ['Only one thread', 'Nothing ever overlaps', 'Several threads on one shared object'],
          ['Threads started in a loop', 'Each may finish before the next one starts', 'A CountDownLatch starting gate'],
          ['Assertions inside worker threads', 'The failure dies with the worker thread', 'Collect failures; assert on the test thread'],
          ['Waiting with sleep, or not at all', 'The check runs before the work is done', 'Wait on a latch or a join, with a deadline'],
          ['A single run', 'The bad interleaving shows up in only some runs', 'Repeat the test, with fresh objects each time'],
        ],
        caption: 'Five ways a concurrency test passes for code that is broken.',
      },
    },
    {
      title: 'Start the threads together',
      md: 'Started one by one in a loop, threads rarely overlap: starting a thread takes longer than a few hundred increments, so each can finish before the next begins. A [[count-down-latch|CountDownLatch]] fixes that. Every till calls `start.await()` and parks, and once all of them are ready, the test calls `start.countDown()` and releases them at the same moment.',
      diagram: { kind: 'visualizer', id: 'lock-timeline', preset: startGateTimeline, caption: 'A starting gate makes two tills overlap, and the lost update shows up.' },
    },
    {
      title: 'Wait with a deadline, and repeat',
      md: 'The test thread must wait until every till has finished, but never forever: `finished.await(2, SECONDS)` fails the test after two seconds, so a [[deadlock]] becomes a quick failure instead of a hung build. A failed assertion inside a till would die with that thread, so each till collects anything it throws, and the test thread asserts the list is empty. Finally, `@RepeatedTest(20)` runs the whole [[stress-test|stress test]] twenty times with fresh objects, because a race that shows up in one run in fifty needs many runs to be caught.',
      diagram: {
        kind: 'code',
        files: unitFiles(`${U}/example`, { only: ['OrderNumbersStressTest.java'] }),
        runnable: false,
        caption: 'A starting gate, a deadline, collected failures and repeated runs: the four parts of a stress test.',
      },
      callout: {
        tone: 'mistake',
        md: 'Make every thread a test starts a daemon thread, and shut down any executor in a `finally` block. Otherwise a thread stuck in a failing run outlives the test, and when tests repeat inside one Java Virtual Machine (JVM), leftover threads pile up from run to run.',
      },
    },
    {
      title: 'Force the bad interleaving when you can',
      md: 'A stress test makes a race likely; a choreographed test makes it certain. Give the class a collaborator the test controls, such as the seat chooser from the optimistic locking exercise, and let it pause its thread on a latch at the risky moment. While that thread is frozen, the test does the conflicting step, then releases it. The bad interleaving now happens on every run, so a broken class fails every time.',
      diagram: {
        kind: 'sequence',
        spec: choreographySequence,
        caption: 'Pause Ana mid-choice, let Ben book, then let Ana go: the same interleaving on every run.',
        title: 'Sequence of a choreographed concurrency test',
      },
    },
    {
      title: 'Pick the right kind of test',
      md: 'Not every concurrency bug fits the same kind of test. Prefer a choreographed test when you can pause a thread at the risky moment, and use a repeated stress test when the bug shows up as a wrong total or a duplicate. Some bugs, such as a missing [[volatile-keyword|volatile]], may never fail on your machine at all, so check the structure with a [[design-check|design check]] and keep behavior tests that pass every time.',
      diagram: { kind: 'decision', title: 'Which test will catch this bug?', tree: whichTestTree, caption: 'Answer for the bug you are worried about; the path ends in a kind of test and the reason for it.' },
    },
    {
      title: 'Put the plumbing in one place',
      md: 'Every concurrent test needs the same plumbing: a gate, the threads, a deadline, and a way to report failures from worker threads. Copied into each test, it drifts, and some copies forget the deadline. `StartingGate.race(threads, task)` keeps it in one helper, so each test says only what it races and what it checks.',
      diagram: {
        kind: 'umlCode',
        title: 'Two tests sharing one starting gate',
        diagram: gateDiagram,
        files: unitFiles(`${U}/after-changed`, { only: ['StartingGate.java', 'OrderNumbersTest.java', 'TipJarTest.java'] }),
        caption: 'Both tests race their threads through `StartingGate`. Click a class to open its code.',
      },
    },
  ],
  example: {
    intro:
      'Three files: the thread-safe `OrderNumbers`, its `OrderNumbersStressTest`, and a driver in which four tills take orders at once. Turn on line notes for the reasoning behind each part of the test.',
    files: unitFiles(`${U}/example`, { order: ['OrderNumbersStressTest.java', 'OrderNumbers.java', 'Main.java'] }),
    mainClass: 'dailygrind.orders.Main',
    lineNotes: {
      'dailygrind/orders/OrderNumbersStressTest.java:18': 'More threads than most machines have cores, so the scheduler has to switch between them mid-work.',
      'dailygrind/orders/OrderNumbersStressTest.java:21': 'Twenty runs. Each run is one sample of the possible interleavings.',
      'dailygrind/orders/OrderNumbersStressTest.java:24': 'A new dispenser on every run, so one run cannot leave state behind for the next.',
      'dailygrind/orders/OrderNumbersStressTest.java:25': 'A thread-safe set, because every till adds to it at once.',
      'dailygrind/orders/OrderNumbersStressTest.java:26': 'Anything a till throws lands here. An exception in a worker thread would otherwise vanish with it.',
      'dailygrind/orders/OrderNumbersStressTest.java:27': 'ready lets the test know that every till is parked at the gate.',
      'dailygrind/orders/OrderNumbersStressTest.java:28': 'The starting gate: a count of one, opened once.',
      'dailygrind/orders/OrderNumbersStressTest.java:29': 'finished counts the tills down as they end, whether they succeed or throw.',
      'dailygrind/orders/OrderNumbersStressTest.java:36': 'Each till parks here until the test opens the gate.',
      'dailygrind/orders/OrderNumbersStressTest.java:43': 'In finally, so a till that throws still counts as finished, and the test never waits for it in vain.',
      'dailygrind/orders/OrderNumbersStressTest.java:46': 'A daemon thread cannot keep the test process alive if it gets stuck.',
      'dailygrind/orders/OrderNumbersStressTest.java:50': 'Wait, with a deadline, until every till is ready, so the gate opens on all of them at once.',
      'dailygrind/orders/OrderNumbersStressTest.java:51': 'Open the gate: every till starts at the same moment.',
      'dailygrind/orders/OrderNumbersStressTest.java:52': 'A deadline instead of a bare join: a deadlock fails the test in two seconds instead of hanging the build.',
      'dailygrind/orders/OrderNumbersStressTest.java:54': 'Back on the test thread: check that no till threw.',
      'dailygrind/orders/OrderNumbersStressTest.java:55': 'The invariant: 8,000 orders, 8,000 different numbers. Any duplicate shrinks the set.',
      'dailygrind/orders/OrderNumbers.java:11': 'incrementAndGet reads, adds and writes as one atomic step, so two tills can never get the same number.',
      'dailygrind/orders/Main.java:23': 'The same starting gate as in the test, so the four tills really overlap.',
      'dailygrind/orders/Main.java:25': 'Join every till before printing, so the output is the same on every run.',
    },
    output: unitOutput(`${U}/example`),
    notes: [
      {
        tone: 'simplification',
        md: 'A stress test raises the odds of catching a race; it can never prove there is none. That is why this lesson pairs it with choreographed tests and design checks.',
      },
    ],
  },
  beforeAfter: {
    intro: 'Here are two concurrent tests written both ways: each with its own threads, gate and joins, and both racing through a shared `StartingGate` helper. Then the same new rule lands on each.',
    changeRequest: '"A concurrency test must fail when a worker thread throws, and must never hang: give every one a five-second deadline."',
    before,
    beforeChanged,
    after,
    afterChanged,
    filesTouched: { before: countTouched(before, beforeChanged), after: countTouched(after, afterChanged) },
    summary:
      'Before, the gate, the threads and the joins are copied into each test, so the rule edits both `OrderNumbersTest` and `TipJarTest`, and the next test someone copies will carry the old version. After, both tests race their threads through `StartingGate`, so the rule is written once, in `StartingGate.java`, and the tests stay as they were.',
  },
  exerciseId: 'testing-concurrency-stress-test',
  visualizerIds: ['lock-timeline'],
  tryIt:
    "This time you write the test. `StampCounterStressTest` checks Daily Grind's stamp counter with one thread, so it would pass for a broken counter too. Turn it into a real stress test: eight tills started together with a latch, a deadline on every wait, an exact total, and repeated runs with a fresh counter each time. The checks run your test against the real counter and against three broken ones, and each broken one must make your test fail.",
  whenToUse: {
    useWhen: [
      'A class claims to be thread-safe: test it with threads, not only with single-threaded unit tests.',
      'You can pause a thread inside an injected collaborator: write a choreographed test that fails on every run.',
      'The bug would show as a wrong total or a duplicate: write a repeated stress test with a starting gate.',
    ],
    avoidWhen: [
      'The logic itself is single-threaded, such as a price rule; a plain [[unit-test|unit test]] is clearer and faster.',
      'The test needs `Thread.sleep` to arrange the race; that is luck, not a test. Use latches instead.',
      'The bug cannot be made to show up at all on your machine, such as a missing volatile; use a design check instead.',
    ],
    costs: [
      'Stress tests take longer than unit tests, and must stay quick enough to run on every build.',
      'A stress test that passes is evidence, not proof: it only raises the odds of catching a race.',
      'Choreographed tests need a seam, such as an injected collaborator, and that shapes the design.',
    ],
    alternatives: [
      'Design checks with reflection or ArchUnit, for rules such as "this field is volatile".',
      'A harness built for the job, such as OpenJDK’s jcstress, which runs small concurrent tests millions of times.',
      'Keeping state out of reach of other threads, so there is nothing to race in the first place.',
    ],
    comparison: {
      caption: 'Four kinds of test for code that runs on many threads.',
      columns: ['Kind of test', 'Catches the race', 'Runs', 'Best for'],
      rows: [
        ['Single-threaded unit test', 'Never', 'Once', 'The logic, not the locking'],
        ['Stress test with a gate', 'Often, not always', 'Repeated', 'Lost updates, duplicates, deadlocks'],
        ['Choreographed test', 'Every time', 'Once is enough', 'One known bad interleaving'],
        ['Design check', 'Every time, by structure', 'Once', 'Rules such as "this field is volatile"'],
      ],
    },
  },
  inTheJdk: [
    {
      api: '`java.util.concurrent.CountDownLatch`',
      explanation: 'The starting gate and the finish line of most concurrent tests: `await()` parks threads until `countDown()` brings the count to zero, and `await(timeout, unit)` gives up after a deadline.',
    },
    {
      api: '`Thread.setUncaughtExceptionHandler`',
      explanation: 'Decides what happens to an exception that escapes a thread. By default it is printed and the thread ends, which is why a failed assertion inside a worker thread does not fail the test.',
    },
    {
      api: '`ExecutorService.invokeAll` and `Future.get(timeout, unit)`',
      explanation: 'Another way to run test tasks together: `get` rethrows a task’s exception on the test thread, wrapped in an `ExecutionException`, and the timeout stops a stuck task from hanging the test.',
    },
    {
      api: '`@RepeatedTest` and `assertTimeoutPreemptively` in JUnit Jupiter',
      explanation: 'Repeat a test with a fresh test instance each time, and run a block under a hard deadline on another thread.',
    },
  ],
  interview: {
    whenToMention:
      'Whenever you claim a class is thread-safe, or an interviewer asks how you would know. Describe the test: threads started together with a latch, a deadline on every wait, an exact invariant, many runs, and for a known race, a test that forces it.',
    sayItLikeThis: [
      'I’d stress-test it: eight threads released together by a `CountDownLatch`, each adding a thousand stamps, then assert the total is exactly 8,000.',
      'Every wait has a timeout, so a deadlock fails the test instead of hanging the build, and worker exceptions are collected and asserted on the test thread.',
      'For the specific race I’m worried about, I’d inject a hook, pause one thread there with a latch, and do the conflicting step from the test, so it fails on every run.',
    ],
    followUps: [
      {
        q: 'The test passed a hundred times. Is the class thread-safe?',
        a: 'Not proven. A stress test only samples interleavings; it raises confidence, especially with many threads and many runs. For certainty about one specific race I’d add a choreographed test, and for visibility rules a design check or a code review.',
      },
      {
        q: 'Why not use Thread.sleep to line the threads up?',
        a: 'Sleep guesses at timing, so the test is slow and still flaky under load. A latch waits for the real event, such as "every thread is ready" or "Ana is inside the chooser", and then lets things continue in a known order.',
      },
      {
        q: 'How do you stop a deadlocked test from hanging the build?',
        a: 'Put a timeout on every wait: `latch.await(2, SECONDS)` or `join(millis)` followed by an assertion, or JUnit’s `assertTimeoutPreemptively`. Make test threads daemon threads, and shut executors down in a `finally` block.',
      },
    ],
    redFlags: [
      '`Thread.sleep` used to "make" a race happen.',
      'Assertions inside worker threads that the test thread never checks.',
      '`join()` with no timeout.',
      'Calling a concurrency test reliable because it passed once.',
    ],
  },
  mistakes: [
    'Asserting inside a worker thread. The `AssertionError` ends that thread, the test thread never sees it, and the test passes.',
    'Starting threads in a loop with no gate, so they rarely overlap and the race never happens during the test.',
    'Using `Thread.sleep` to wait for threads or to line them up, which makes the test slow and [[flaky-test|flaky]] at the same time.',
    'Waiting with a bare `join()` or `await()`, so a deadlock hangs the whole build instead of failing one test.',
    'Reusing one object across repeated runs, so leftover state from one run hides or causes failures in the next.',
  ],
  quiz: [
    {
      kind: 'predictOutput',
      id: 'tcc-q1',
      prompt: 'A test checks its result inside a worker thread. What does this program print?',
      snippetId: 'testing-concurrency-swallowed-assertion',
      distractors: [
        'main thread: test passed',
        'till thread died: expected 8 stamps but was 7',
        'Exception in thread "main" java.lang.AssertionError: expected 8 stamps but was 7',
      ],
      distractorWhy: [
        'The `AssertionError` is not silent: the uncaught exception handler prints it before `join()` returns. It just never reaches the main thread.',
        'The `AssertionError` ends only the till thread. The main thread is not interrupted, so it still prints its line.',
        'An exception thrown in another thread never travels to `main`. That is exactly why worker failures must be collected and checked on the test thread.',
      ],
      why: 'The `AssertionError` is thrown in the till thread, so it ends that thread and goes to its uncaught exception handler, which prints it. `join()` then returns normally and the main thread prints that the test passed: a failure in a worker thread does not fail the test.',
    },
    {
      kind: 'single',
      id: 'tcc-q2',
      prompt: 'Why release the tills with a CountDownLatch instead of calling start() on each one in a loop?',
      options: [
        {
          text: 'So they all begin at the same moment and really overlap; started in a loop, each till can finish before the next one starts.',
          correct: true,
          why: 'A race needs overlap. The gate turns "maybe they overlap" into "they all start together".',
        },
        {
          text: 'Because threads started in a loop run one at a time.',
          correct: false,
          why: 'They can run in parallel, but starting a thread is slow next to a short task, so in practice they often do not overlap.',
        },
        {
          text: 'Because the latch makes the counter thread-safe.',
          correct: false,
          why: 'The latch only decides when the threads start. Whether the counter is thread-safe is what the test checks.',
        },
        { text: 'So the test runs faster.', correct: false, why: 'The gate is about overlap, not speed; the test takes about as long either way.' },
      ],
    },
    {
      kind: 'multi',
      id: 'tcc-q3',
      prompt: 'Which of these can let a concurrency test pass for a broken class?',
      options: [
        { text: 'Checking the result only with assertions inside the worker threads', correct: true, why: 'A failed assertion ends the worker thread; the test thread never hears about it.' },
        { text: 'Running the scenario once, on a single thread', correct: true, why: 'With one thread nothing overlaps, so a race cannot happen during the test.' },
        { text: 'Starting a few threads in a loop, each doing a tiny amount of work', correct: true, why: 'Each thread can finish before the next starts, so they never really overlap.' },
        { text: 'Releasing the threads together with a CountDownLatch', correct: false, why: 'That makes overlap far more likely, which helps the test catch the race.' },
        {
          text: 'Asserting the exact total on the test thread after every thread has finished',
          correct: false,
          why: 'That is the right check: any lost update makes the total too small.',
        },
      ],
    },
    {
      kind: 'single',
      id: 'tcc-q4',
      prompt: 'The class under test deadlocks, and the test waits for its threads with a bare join(). What happens?',
      options: [
        {
          text: 'The test hangs, and the build hangs with it, until someone stops it',
          correct: true,
          why: '`join()` with no timeout waits forever. `join(millis)` or `await(timeout)` followed by an assertion turns it into a quick failure.',
        },
        { text: 'JUnit notices the deadlock and fails the test', correct: false, why: 'Not by default. Without a timeout, nothing ends the wait.' },
        {
          text: 'join() throws an InterruptedException after a while',
          correct: false,
          why: '`join()` throws `InterruptedException` only if another thread interrupts it; time alone never does.',
        },
        { text: 'The test passes, because no thread threw', correct: false, why: 'It never reaches its assertions at all: it waits forever.' },
      ],
    },
    {
      kind: 'order',
      id: 'tcc-q5',
      prompt: 'Put the steps of a stress test in order.',
      items: [
        'Create a fresh object to test, plus a start latch and a finish latch',
        'Start the threads; each one waits at the start latch',
        'Open the start latch so every thread begins at once',
        'Wait for the finish latch, with a deadline',
        'Assert that no thread threw and the result is exactly right',
      ],
      why: 'Set up fresh state, park every thread at the gate, release them together, wait with a deadline, and only then check the result on the test thread.',
    },
  ],
  takeaways: [
    'One green run of a concurrency test proves little: a race appears only in some interleavings, and a weak test can pass for broken code.',
    'Start threads together with a CountDownLatch, put a deadline on every wait, collect worker failures, check an exact invariant, and repeat with fresh objects.',
    'When you can, force the bad interleaving with a latch so it fails every run; for bugs you cannot trigger, add a design check.',
  ],
  deeper: [
    {
      title: 'testing your tests with broken versions',
      blocks: [
        {
          kind: 'prose',
          md: 'How do you know a stress test would catch anything? Run it against deliberately broken versions of the class, one bug each, and make sure every one fails it: [[mutation-testing|mutation testing]] by hand. The exercise does exactly this, with a counter that loses updates, one whose threads get stuck, and one that breaks only from its fifth run.',
        },
      ],
    },
    {
      title: 'tools built for this',
      blocks: [
        {
          kind: 'prose',
          md: 'For low-level concurrency code, the OpenJDK project publishes jcstress, a harness that runs tiny concurrent tests millions of times and reports every outcome it sees, including ones the Java memory model allows but your machine rarely shows. Application code rarely needs it; the latch-and-repeat tests in this lesson cover most designs.',
        },
      ],
    },
    {
      title: 'thread safety of the test itself',
      blocks: [
        {
          kind: 'prose',
          md: 'A test that collects results from many threads must collect them safely: use `ConcurrentHashMap.newKeySet()` or a `ConcurrentLinkedQueue`, never a plain `ArrayList`. Reset any static state before each run, make test threads daemon threads, and shut executors down in `finally`, so one failing run cannot leave stuck threads behind for the next.',
        },
      ],
    },
    {
      title: 'Java 21, and the classic form',
      blocks: [
        {
          kind: 'callout',
          tone: 'javaNote',
          md: 'Java 21 virtual threads make it cheap to start thousands of threads in one stress test, with `Thread.ofVirtual().start(task)`. They still need a starting gate and a deadline, exactly like platform threads.',
        },
        {
          kind: 'prose',
          md: 'JUnit 4 had no `@RepeatedTest`, so stress tests looped inside one test method, and deadlines were written as `@Test(timeout = 2000)`. JUnit Jupiter added `@RepeatedTest`, `@Timeout` and `assertTimeoutPreemptively`, but the latches and the collected failures are plain Java and work the same in either.',
        },
      ],
    },
  ],
  flashcards: [
    { front: 'Why does one passing run of a concurrency test prove little?', back: 'A race appears only in some interleavings, and each run samples just one. Repeat the test, and force known races with latches.' },
    { front: 'What is a starting gate in a concurrent test?', back: 'A CountDownLatch(1) that every thread waits on. The test counts it down, so all threads start at once and really overlap.' },
    { front: 'Why put a timeout on every wait in a test?', back: 'So a deadlock fails the test quickly instead of hanging the build.' },
    { front: 'What happens to an assertion that fails in a worker thread?', back: 'It ends that thread only. The test thread never sees it, so collect failures and assert on the test thread.' },
    { front: 'What is a flaky test?', back: 'One that passes on some runs and fails on others with no code change, often because it depends on thread timing.' },
    { front: 'What is a choreographed concurrency test?', back: 'One that pauses a thread at a chosen point with a latch, does the conflicting step, then releases it, so the race happens on every run.' },
    { front: 'Why make test threads daemon threads?', back: 'A stuck daemon thread cannot keep the test process alive, and leftover threads from failed runs do not pile up.' },
  ],
  glossaryTerms: [
    'stress-test',
    'flaky-test',
    'count-down-latch',
    'race-condition',
    'thread',
    'lost-update',
    'deadlock',
    'volatile-keyword',
    'design-check',
    'unit-test',
    'mutation-testing',
    'read-modify-write',
    'thread-safe',
    'test-double',
  ],
  related: ['race-conditions', 'coordination-tools', 'testing-design', 'thread-safe-classes', 'optimistic-pessimistic', 'testing-demoing'],
};

export default testingConcurrencyLesson;
