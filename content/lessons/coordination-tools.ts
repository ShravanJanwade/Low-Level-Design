import type { PatternScenePreset, SequenceSpec, StandardLesson, ThreadTimelinePreset, UmlDiagram } from '../types';
import { countTouched, unitFiles, unitOutput } from '../java';

const U = 'lessons/lesson-9-11-coordination-tools';

/** Step 1: three café classes, each leaning on one ready-made coordination tool. */
const toolsDiagram: UmlDiagram = {
  classes: [
    {
      id: 'opening',
      name: 'MorningOpening',
      kind: 'class',
      x: 2,
      y: 2,
      fields: [{ visibility: '-', name: 'limit', type: 'Duration', isFinal: true }],
      methods: [{ visibility: '+', name: 'open', params: 'jobs: List<OpeningJob>', returns: 'boolean' }],
    },
    {
      id: 'latch',
      name: 'CountDownLatch',
      kind: 'class',
      x: 52,
      y: 2,
      fields: [],
      methods: [
        { visibility: '+', name: 'countDown', params: '', returns: 'void' },
        { visibility: '+', name: 'await', params: 'timeout: long, unit: TimeUnit', returns: 'boolean' },
        { visibility: '+', name: 'getCount', params: '', returns: 'long' },
      ],
    },
    {
      id: 'closing',
      name: 'ClosingCount',
      kind: 'class',
      x: 2,
      y: 18,
      fields: [{ visibility: '-', name: 'tillsCounted', type: 'CyclicBarrier', isFinal: true }],
      methods: [{ visibility: '+', name: 'tillCounted', params: 'till: int, cents: long', returns: 'void' }],
    },
    {
      id: 'barrier',
      name: 'CyclicBarrier',
      kind: 'class',
      x: 52,
      y: 18,
      fields: [],
      methods: [
        { visibility: '+', name: 'await', params: '', returns: 'int' },
        { visibility: '+', name: 'getParties', params: '', returns: 'int' },
        { visibility: '+', name: 'reset', params: '', returns: 'void' },
      ],
    },
    {
      id: 'pool',
      name: 'ConnectionPool',
      kind: 'class',
      x: 2,
      y: 34,
      fields: [{ visibility: '-', name: 'permits', type: 'Semaphore', isFinal: true }],
      methods: [
        { visibility: '+', name: 'lease', params: '', returns: 'LoyaltyConnection' },
        { visibility: '+', name: 'giveBack', params: 'c: LoyaltyConnection', returns: 'void' },
      ],
    },
    {
      id: 'semaphore',
      name: 'Semaphore',
      kind: 'class',
      x: 52,
      y: 34,
      fields: [],
      methods: [
        { visibility: '+', name: 'acquire', params: '', returns: 'void' },
        { visibility: '+', name: 'tryAcquire', params: 'timeout: long, unit: TimeUnit', returns: 'boolean' },
        { visibility: '+', name: 'release', params: '', returns: 'void' },
      ],
    },
  ],
  relations: [
    { id: 'r-latch', from: 'opening', to: 'latch', kind: 'dependency', label: 'creates one per opening' },
    { id: 'r-barrier', from: 'closing', to: 'barrier', kind: 'association', navigable: true, label: 'tillsCounted', toMultiplicity: '1' },
    { id: 'r-semaphore', from: 'pool', to: 'semaphore', kind: 'association', navigable: true, label: 'permits', toMultiplicity: '1' },
  ],
};

/** Step 2: one opening, from a fresh latch to the doors opening. */
const latchSequence: SequenceSpec = {
  participants: [
    { id: 'opening', label: 'opening: MorningOpening' },
    { id: 'latch', label: 'jobsLeft: CountDownLatch' },
    { id: 'espresso', label: 'espresso: Thread' },
    { id: 'tills', label: 'tills: Thread' },
    { id: 'menu', label: 'menu: Thread' },
  ],
  messages: [
    { from: 'opening', to: 'latch', label: 'new CountDownLatch(3)', kind: 'create', caption: 'open() makes a latch whose count is the number of jobs: three.' },
    { from: 'opening', to: 'espresso', label: 'start()', kind: 'async', caption: 'It starts a thread for each job, beginning with the espresso machine.' },
    { from: 'opening', to: 'tills', label: 'start()', kind: 'async', caption: 'Then one for the tills.' },
    { from: 'opening', to: 'menu', label: 'start()', kind: 'async', caption: 'And one for the menu board. All three jobs now run at the same time.' },
    { from: 'opening', to: 'latch', label: 'await(2, MINUTES)', kind: 'sync', caption: 'The opener waits at the latch, using no processor time while it waits.' },
    { from: 'tills', to: 'latch', label: 'countDown()', kind: 'async', caption: 'The tills finish first. Their thread counts down to 2 and carries on, because countDown() never waits.' },
    { from: 'espresso', to: 'latch', label: 'countDown()', kind: 'async', caption: 'The espresso machine is warm: down to 1.' },
    { from: 'menu', to: 'latch', label: 'countDown()', kind: 'async', caption: 'The menu board finishes last, and the count reaches 0. The latch opens, and stays open for good.' },
    { from: 'latch', to: 'opening', label: 'true', kind: 'return', caption: 'await returns true: every job finished within the limit, so the doors open.' },
  ],
};

/** Step 3: three downloads share two permits. */
const permitTimeline: ThreadTimelinePreset = {
  title: 'Three downloads, two permits',
  threads: [
    { id: 'd1', label: 'Download 1' },
    { id: 'd2', label: 'Download 2' },
    { id: 'd3', label: 'Download 3' },
  ],
  locks: [
    { id: 'p1', label: 'permit 1' },
    { id: 'p2', label: 'permit 2' },
  ],
  steps: [
    {
      thread: 'd1',
      action: 'acquire()',
      owner: { p1: 'd1' },
      caption: "A Semaphore with two permits guards the supplier's server, which allows two downloads at once. Download 1 takes a permit.",
    },
    { thread: 'd2', action: 'acquire()', owner: { p2: 'd2' }, caption: 'Download 2 takes the other permit, and none are left.' },
    {
      thread: 'd3',
      action: 'acquire()',
      states: { d3: 'waiting' },
      caption: "Download 3 calls acquire() and waits. Like a car park's barrier, the gate stays down until someone leaves.",
    },
    { thread: 'd1', action: 'fetch latte.jpg', caption: 'Downloads 1 and 2 talk to the server in parallel, while download 3 waits without using the processor.' },
    {
      thread: 'd1',
      action: 'release()',
      owner: { p1: null },
      states: { d1: 'done' },
      caption: 'Download 1 finishes and calls release() in its finally block, which returns its permit.',
    },
    { thread: 'd3', action: 'acquire() returns', owner: { p1: 'd3' }, caption: 'The returned permit wakes download 3, whose acquire() now returns.' },
    { thread: 'd2', action: 'release()', owner: { p2: null }, states: { d2: 'done' }, caption: 'Download 2 finishes and returns its permit.' },
    {
      thread: 'd3',
      action: 'release()',
      owner: { p1: null },
      states: { d3: 'done' },
      caption: 'Download 3 finishes too. At no moment were more than two downloads talking to the server.',
    },
  ],
};

/** Step 4: three tills meet at a barrier two evenings running. */
const barrierScene: PatternScenePreset = {
  title: 'Three tills meet at a barrier every evening',
  nodes: [
    { id: 't1', label: 'till 1 : Thread', lines: ['counted: –'], x: 2, y: 5 },
    { id: 't2', label: 'till 2 : Thread', lines: ['counted: –'], x: 2, y: 16 },
    { id: 't3', label: 'till 3 : Thread', lines: ['counted: –'], x: 2, y: 27 },
    { id: 'barrier', kind: 'frame', label: 'tillsCounted : CyclicBarrier', x: 28, y: 2, w: 42, h: 36 },
    { id: 'arrived', kind: 'pointer', label: 'arrived: 0 of 3', x: 52, y: 6 },
    { id: 'closing', label: 'closing : ClosingCount', lines: ['evening 1: –', 'evening 2: –'], x: 76, y: 15 },
  ],
  steps: [
    {
      caption: 'At closing, three till threads each count their own cash. They share one CyclicBarrier for three parties, with a barrier action that adds up the evening.',
      code: 'new CyclicBarrier(3, this::addUpTheEvening)',
      focus: ['barrier'],
    },
    {
      caption: 'Till 1 finishes first. It writes its count, calls await() and waits: one of three has arrived.',
      code: 'counted[till] = cents; tillsCounted.await(); // till 1',
      update: { t1: { x: 31, lines: ['counted: $312.50', 'waiting'] }, arrived: { label: 'arrived: 1 of 3' } },
    },
    {
      caption: 'Till 3 arrives next and waits too.',
      code: 'tillsCounted.await(); // till 3 waits',
      update: { t3: { x: 31, lines: ['counted: $225.00', 'waiting'] }, arrived: { label: 'arrived: 2 of 3' } },
    },
    {
      caption: "Till 2 is the last to arrive, so its await() trips the barrier. Before anyone leaves, till 2's thread runs the barrier action, which adds up the evening.",
      code: 'tillsCounted.await(); // till 2 trips the barrier',
      update: {
        t2: { x: 31, lines: ['counted: $275.00', 'runs the action'] },
        arrived: { label: 'arrived: 3 of 3' },
        closing: { lines: ['evening 1: $812.50', 'evening 2: –'] },
      },
      signals: [{ path: ['t2', 'closing'], label: 'addUpTheEvening()' }],
    },
    {
      caption: 'All three are released together and go home. The barrier resets itself for tomorrow, which is what makes it cyclic.',
      code: '// await() returns in all three till threads',
      update: {
        t1: { x: 2, lines: ['counted: –'] },
        t2: { x: 2, lines: ['counted: –'] },
        t3: { x: 2, lines: ['counted: –'] },
        arrived: { label: 'arrived: 0 of 3' },
      },
    },
    {
      caption: 'The next evening, the same three threads count again and meet at the same barrier. No new object is needed.',
      code: 'tillsCounted.await(); // evening 2: tills 1 and 2',
      update: {
        t1: { x: 31, lines: ['counted: $289.00', 'waiting'] },
        t2: { x: 31, lines: ['counted: $301.50', 'waiting'] },
        arrived: { label: 'arrived: 2 of 3' },
      },
    },
    {
      caption: 'Till 3 is last this time, so its thread runs the barrier action. Whichever thread arrives last does the adding up.',
      code: 'tillsCounted.await(); // till 3 trips the barrier',
      update: {
        t3: { x: 31, lines: ['counted: $250.00', 'runs the action'] },
        arrived: { label: 'arrived: 3 of 3' },
        closing: { lines: ['evening 1: $812.50', 'evening 2: $840.50'] },
      },
      signals: [{ path: ['t3', 'closing'], label: 'addUpTheEvening()' }],
    },
    {
      caption: 'Released again, the till threads finish their loops and end. Main joins them and prints both evenings.',
      code: 'till.join(); // in Main, for each till',
      update: {
        t1: { x: 2, lines: ['done'] },
        t2: { x: 2, lines: ['done'] },
        t3: { x: 2, lines: ['done'] },
        arrived: { label: 'arrived: 0 of 3' },
      },
      focus: ['closing'],
    },
  ],
};

const SHIFT_FILES = ['OpeningBoard.java', 'MorningOpening.java', 'OpeningJob.java', 'Main.java', 'OpeningTest.java', 'OpeningLimitTest.java'];

const before = unitFiles(`${U}/before`, { order: SHIFT_FILES });
const beforeChanged = unitFiles(`${U}/before-changed`, { order: SHIFT_FILES });
const after = unitFiles(`${U}/after`, { order: SHIFT_FILES });
const afterChanged = unitFiles(`${U}/after-changed`, { order: SHIFT_FILES });

export const coordinationToolsLesson: StandardLesson = {
  id: 'coordination-tools',
  module: 'm9',
  order: 11,
  number: '9.11',
  title: 'Coordination tools: latches, semaphores and barriers',
  idea: 'Java ships tested tools for threads that must wait for each other: a CountDownLatch waits for a count to reach zero, a Semaphore lets only a few threads through at once, and a CyclicBarrier makes a group meet before going on, so you never hand-roll wait and notify.',
  minutes: 13,
  prerequisites: ['threads-executors', 'synchronized', 'object-pool'],
  outcomes: [
    'Choose between CountDownLatch, Semaphore, CyclicBarrier and Phaser by asking who waits, and for what.',
    'Use each tool safely: count down and release in finally blocks, and use the timed versions where a person is waiting.',
    'Explain in an interview why a ready-made tool beats a hand-rolled counter with wait and notify.',
  ],
  analogy: {
    title: 'A car park gate, a launch countdown, and friends at the cinema',
    body: "A car park's gate counts the free spaces. When the sign says zero, the barrier stays down until a car leaves: that is a semaphore.\n\nA rocket launch waits for a countdown. Each check that passes takes one off the count, and at zero the launch goes, once: that is a countdown latch.\n\nFriends meeting at the cinema wait at the door until the last one arrives, then all go in together, and next week they meet again: that is a cyclic barrier.",
  },
  pain: {
    story:
      "Daily Grind opens each morning only when three jobs are done: the espresso machine is warm, the tills have synced and the menu board has loaded. `MorningOpening` runs each job on its own thread, and an `OpeningBoard` counts them off with hand-written `synchronized`, `wait()` and `notifyAll()`. It works, and the tests pass.",
    code: unitFiles(`${U}/pain`, { order: ['OpeningBoard.java', 'MorningOpening.java', 'OpeningJob.java', 'Main.java'] }),
    changeRequest: '"If the opening jobs are not all done within two minutes, open the doors anyway: customers are waiting outside."',
    hurts: [
      '`OpeningBoard` is a home-made copy of a class the Java standard library already has, and it does only what someone wrote: wait forever.',
      'A time limit means a second waiting loop with a deadline, written by hand in `OpeningBoard`, and then a change in `MorningOpening` to call it.',
      'Hand-written waiting is easy to get subtly wrong: an `if` instead of a `while`, or a missing `notifyAll()`, and the doors never open.',
    ],
  },
  steps: [
    {
      title: 'Three tools, three ways to wait',
      md: "The `java.util.concurrent` package has ready-made tools for threads that must wait for each other. A [[count-down-latch|CountDownLatch]] waits for a count to reach zero, a [[semaphore|Semaphore]] limits how many threads do something at once, and a [[cyclic-barrier|CyclicBarrier]] makes a group of threads wait until all of them arrive. Each one replaces a page of hand-written `wait()` and `notifyAll()`, and each is tested far harder than anything you would write on the day.",
      diagram: {
        kind: 'uml',
        diagram: toolsDiagram,
        caption: '`MorningOpening` waits on a latch, `ClosingCount` meets at a barrier, and the `ConnectionPool` from lesson 5.7 counts permits with a semaphore.',
        title: 'Three café classes and the tools they lean on',
      },
    },
    {
      title: 'Count down to opening',
      md: '`MorningOpening` creates a latch whose count is the number of jobs. Each job calls `countDown()` in a `finally` block when it ends, and never waits; the opener calls `await()`, which waits until the count reaches zero. A latch opens once and stays open, so tomorrow needs a new one.',
      diagram: { kind: 'sequence', spec: latchSequence, caption: 'Three jobs count a latch down while the opener waits.', title: 'Sequence of one morning opening' },
      callout: {
        tone: 'intuition',
        md: '`await(2, TimeUnit.MINUTES)` returns `false` if the count has not reached zero in time. That one call is the whole change request: the doors open anyway, a feature the hand-rolled board never had.',
      },
    },
    {
      title: 'Let only a few through',
      md: "A [[semaphore|Semaphore]] is the car park's gate counter. You met it in [Object Pool](/learn/m5/object-pool), counting free connections; here it caps how many photo downloads talk to the supplier's server at once. `acquire()` takes a permit or waits for one, `release()` gives it back, always in a `finally` block, and `tryAcquire` with a timeout gives up instead of waiting forever.",
      diagram: { kind: 'visualizer', id: 'lock-timeline', preset: permitTimeline, caption: 'Two permits, three downloads: the third waits until a permit comes back.' },
      callout: {
        tone: 'simplification',
        md: 'A `Semaphore` only counts. It does not hand out numbered permits, and any thread may release one; the timeline numbers them so you can see how many are in use.',
      },
    },
    {
      title: 'Meet, then move on together',
      md: "At closing, each till thread counts its own cash. A [[cyclic-barrier|CyclicBarrier]] for three parties makes each one wait in `await()` until all three have arrived; the last to arrive runs the barrier action, which adds up the evening, and then all three continue. The barrier then resets itself, so the same threads can meet again tomorrow.",
      diagram: { kind: 'visualizer', id: 'object-scene', preset: barrierScene, caption: 'Arrive, wait, trip the barrier, add up, and do it all again the next evening.' },
    },
    {
      title: 'Phaser, and choosing the tool',
      md: 'A [[phaser|Phaser]] mixes the barrier and the latch and lets the group change size: a thread calls `register()` to join, `arriveAndDeregister()` to leave, and `arriveAndAwaitAdvance()` to wait for everyone registered in the current phase. Reach for it when baristas can join or leave the closing count mid-week; otherwise the simpler tools read better. To choose among all four, ask who waits, and for what.',
      diagram: {
        kind: 'table',
        columns: ['Tool', 'Who waits', 'Until', 'Reusable', 'At Daily Grind'],
        rows: [
          ['CountDownLatch', 'Threads that call await()', 'The count reaches zero', 'No: one shot', 'Open once the opening jobs are done'],
          ['Semaphore', 'A thread that wants a permit', 'A permit is free', 'Yes: permits come back', 'At most three photo downloads at once'],
          ['CyclicBarrier', 'Every party, in await()', 'All parties have arrived', 'Yes: it resets', 'Add up the tills each evening'],
          ['Phaser', 'Every registered party', 'All registered parties arrive', 'Yes: phase after phase', 'A closing count as baristas come and go'],
        ],
        caption: 'Four tools, chosen by who waits and what they wait for.',
      },
    },
  ],
  example: {
    intro: 'Four files: an opening job, `MorningOpening` with its latch and time limit, `ClosingCount` with its barrier, and a driver that opens the café and then closes it two evenings in a row. Turn on line notes for the reasoning behind each line.',
    files: unitFiles(`${U}/example`, { order: ['MorningOpening.java', 'ClosingCount.java', 'OpeningJob.java', 'Main.java'] }),
    mainClass: 'dailygrind.shift.Main',
    lineNotes: {
      'dailygrind/shift/MorningOpening.java:11': 'Two minutes, as the change request asks. A test passes a much shorter limit through the second constructor.',
      'dailygrind/shift/MorningOpening.java:25': 'A new latch for every opening, because a latch is one-shot. Its count is the number of jobs.',
      'dailygrind/shift/MorningOpening.java:28': 'Daemon threads: a job that hangs past the limit does not keep the program alive.',
      'dailygrind/shift/MorningOpening.java:31': 'await with a timeout returns true once the count reaches zero, or false when the limit passes first.',
      'dailygrind/shift/MorningOpening.java:38': 'countDown in finally: a job that throws still counts, so a failure never holds the doors shut.',
      'dailygrind/shift/ClosingCount.java:10': 'A plain array is safe: each till writes its own slot, and the barrier makes every write visible to the barrier action.',
      'dailygrind/shift/ClosingCount.java:16': 'Three parties and a barrier action. The last till to arrive runs addUpTheEvening before anyone is released.',
      'dailygrind/shift/ClosingCount.java:22': 'await() waits until every till has arrived. Then the barrier resets, ready for the next evening.',
      'dailygrind/shift/ClosingCount.java:35': 'Only the barrier action touches this list, one evening at a time, so it needs no lock of its own.',
      'dailygrind/shift/Main.java:14': 'The jobs finish in any order, on different threads, so they record into a synchronized list that is sorted before printing.',
      'dailygrind/shift/Main.java:20': 'Waits for all three jobs, at most two minutes. They finish at once here, so this prints true.',
      'dailygrind/shift/Main.java:29': 'The same three threads serve both evenings. A latch could not do that, because it never resets.',
      'dailygrind/shift/Main.java:41': 'Each till counts, then waits for the others. After the second evening the loop ends and the thread finishes.',
    },
    output: unitOutput(`${U}/example`),
  },
  beforeAfter: {
    intro: 'Here is the opening written both ways, each with its tests: the hand-rolled `OpeningBoard`, and a `CountDownLatch`. Then the same change request lands on each.',
    changeRequest: '"If the opening jobs are not all done within two minutes, open the doors anyway: customers are waiting outside."',
    before,
    beforeChanged,
    after,
    afterChanged,
    filesTouched: { before: countTouched(before, beforeChanged), after: countTouched(after, afterChanged) },
    summary:
      'Before, the time limit needs a second, timed waiting loop written by hand in `OpeningBoard`, and a change in `MorningOpening` to call it. After, `MorningOpening` swaps `await()` for `await(limit)`, because `CountDownLatch` already had a timed wait. Both versions add the same new test, and `Main` changes in neither.',
  },
  exerciseId: 'coordination-tools-photo-downloads',
  visualizerIds: ['lock-timeline'],
  tryIt:
    "Daily Grind's menu boards download drink photos from the supplier's server, which accepts only a few requests at once, but `PhotoDownloader` sends every request straight through. Limit it with a `Semaphore`: `download` waits for a free slot, `tryDownload` gives up after a timeout, and a slot always comes back, even when a download fails. The concurrency tests run 50 times, and the timeline replays three downloads sharing two permits.",
  whenToUse: {
    useWhen: [
      'One or more threads must wait until a set of jobs is done, such as startup checks or loading data. Use a `CountDownLatch`.',
      'At most N threads may use something at once: a server that allows three connections, two ovens, a rate-limited service. Use a `Semaphore`.',
      'A fixed group of threads works in rounds and must meet at the end of each one. Use a `CyclicBarrier`, with a barrier action for the per-round step.',
    ],
    avoidWhen: [
      'You only need the results of some tasks. `invokeAll` on an `ExecutorService`, or `CompletableFuture.allOf`, waits and hands you the results too.',
      'You are protecting shared data. That is a job for a lock or a thread-safe class; a semaphore with one permit works, but says less.',
      'Everything runs on one thread. These tools only matter when threads must wait for each other.',
    ],
    costs: [
      'A latch counted down too few times, or a permit never released, leaves threads waiting forever, so prefer the timed versions where a person is waiting.',
      'A barrier breaks for everyone if one party is interrupted or times out, so every party must handle `BrokenBarrierException`.',
      'Each tool hides a little shared state. Name it for its job, such as `jobsLeft` or `slots`, so readers know what it counts.',
    ],
    alternatives: [
      '`Thread.join()`, when you start the threads yourself and want to wait for them to end.',
      '`ExecutorService.invokeAll` or `CompletableFuture.allOf`, when the jobs are tasks with results (lesson 9.14).',
      'A `BlockingQueue`, when threads hand each other work rather than just wait for each other (lesson 9.9).',
    ],
  },
  inTheJdk: [
    {
      api: '`java.util.concurrent.CountDownLatch`',
      explanation: 'Created with a count: `countDown()` lowers it and never blocks, and `await()` blocks until it reaches zero. It cannot be reset; its documentation suggests a `CyclicBarrier` when you need that.',
    },
    {
      api: '`java.util.concurrent.Semaphore`',
      explanation: 'Holds a number of permits that `acquire()` and `release()` take and return. `tryAcquire` can time out, and `new Semaphore(n, true)` serves waiting threads in the order they asked.',
    },
    {
      api: '`java.util.concurrent.CyclicBarrier`',
      explanation: 'Takes the number of parties and an optional barrier action, which the last thread to arrive runs before any is released. It resets after each trip, and if one party is interrupted or times out, the others get `BrokenBarrierException`.',
    },
    {
      api: '`java.util.concurrent.Phaser`',
      explanation: 'Added in Java 7: a reusable barrier with numbered phases, whose parties can register and deregister while it runs.',
    },
  ],
  interview: {
    whenToMention:
      'Bring these up when threads in a design must wait for each other: a service that may start only once its dependencies are ready, a limit on calls to a third-party service, or a simulation that runs in rounds. Name the tool and what it counts, and say what happens when a thread never arrives.',
    sayItLikeThis: [
      "Startup has three independent jobs, so I'll run them in parallel and have the opener `await` a `CountDownLatch(3)`; each job counts down in a `finally`.",
      'The supplier allows three requests at once, so a `Semaphore(3)` guards every download, with `release` in a `finally` and `tryAcquire` with a timeout for the app.',
      'The tills total up every evening, so a `CyclicBarrier(3)` with a barrier action adds up the day and then resets for tomorrow.',
    ],
    followUps: [
      {
        q: 'CountDownLatch or CyclicBarrier?',
        a: 'A latch is one-shot, and the threads that count it down never wait; other threads wait for them. A barrier is reusable, and every party both arrives and waits for the rest. Startup checks want a latch; rounds of parallel work want a barrier.',
      },
      {
        q: 'What happens if a job never counts down?',
        a: 'Everyone in `await()` waits forever. Count down in a `finally` block so a failing job still counts, and use `await(timeout, unit)` where a person is waiting, with a plan for `false`.',
      },
      {
        q: 'How is a Semaphore different from a lock?',
        a: 'A lock has one owner who must release it, and `ReentrantLock` lets that owner take it again. A semaphore just counts permits: any thread can release one, it is not reentrant, and it can let several threads in at once.',
      },
    ],
    redFlags: [
      '`Thread.sleep` to wait until other threads are ready.',
      'Releasing a permit or counting down outside a `finally` block.',
      'Reusing a `CountDownLatch` for a second round.',
      'A hand-written counter with `wait()` and `notifyAll()` where a ready-made tool fits.',
    ],
  },
  mistakes: [
    'Counting down or releasing outside a `finally` block. One exception, and the waiting threads wait forever.',
    'Expecting a `CountDownLatch` to reset. Once at zero it stays open; make a new one for each round, or use a `CyclicBarrier`.',
    'Treating a `Semaphore(1)` as a lock. It is not reentrant, so a thread that acquires it twice waits for itself.',
    'Giving a `CyclicBarrier` one party too many. Nobody ever trips it, and every thread waits in `await()` forever.',
  ],
  quiz: [
    {
      kind: 'predictOutput',
      id: 'crd-q1',
      prompt: 'A latch starts at 2 and a semaphore starts with no permits. What does the program print?',
      snippetId: 'coordination-tools-counts',
      distractors: ['1\nfalse\n-1\ntrue\nfalse\n2', '1\nfalse\n0\ntrue\ntrue\n-1', '1\ntrue\n0\ntrue\nfalse\n2'],
      distractorWhy: [
        'A latch never goes below zero. The extra `countDown()` at zero does nothing, so `getCount()` prints 0.',
        '`tryAcquire(3)` needs three permits and only two exist, so it returns false and takes none. Permits never go negative.',
        'With the count still at 1 the latch is closed, so the first `await()` waits its 10 milliseconds and returns false.',
      ],
      why: 'The first `await()` times out because the count is still 1. Two more `countDown()` calls take it to 0 and no further, so the second `await()` returns true at once. The semaphore starts empty, `release(2)` adds two permits, and `tryAcquire(3)` takes none because it cannot have all three.',
    },
    {
      kind: 'single',
      id: 'crd-q2',
      prompt: 'The café may open only after three startup jobs, running on three threads, have finished. Which tool fits best?',
      options: [
        {
          text: 'A `CountDownLatch(3)`: each job counts down when it ends, and the opener waits in `await()`',
          correct: true,
          why: 'One thread waits for three events that each happen once, which is exactly what a latch is for.',
        },
        { text: 'A `Semaphore(3)`', correct: false, why: 'A semaphore limits how many threads do something at once. It does not tell anyone that three jobs have finished.' },
        { text: 'A `CyclicBarrier(3)`', correct: false, why: 'A barrier makes the three jobs wait for each other, which they do not need, and the opener is not one of its parties.' },
        { text: '`Thread.sleep(120_000)` before opening', correct: false, why: 'Sleeping is a guess. It opens late when the jobs are quick, and too early when one is slow.' },
      ],
    },
    {
      kind: 'single',
      id: 'crd-q3',
      prompt: 'Three till threads add up their takings every evening, all week, without being restarted. Why is a CyclicBarrier a better fit than a CountDownLatch?',
      options: [
        { text: 'A barrier resets after every round, and its barrier action can add up each evening', correct: true, why: 'The same barrier serves the whole week, and the last thread to arrive runs the adding up.' },
        { text: 'A barrier is faster', correct: false, why: 'Speed is not the difference. A latch simply cannot be reset once it reaches zero.' },
        { text: 'A latch cannot be used by more than two threads', correct: false, why: 'Any number of threads can count a latch down or wait on it. It just works only once.' },
        { text: 'A barrier does not need its parties to call `await()`', correct: false, why: 'Every party calls `await()`. That is how the barrier knows who has arrived.' },
      ],
    },
    {
      kind: 'multi',
      id: 'crd-q4',
      prompt: 'Which statements about `Semaphore` are true?',
      options: [
        { text: 'A thread can release a permit it never acquired', correct: true, why: 'A semaphore only counts. Unlike a lock, it has no owner, so any thread may release.' },
        { text: 'Extra `release()` calls can push the permits above the starting number', correct: true, why: 'Nothing caps the count, which is why a pool must reject an object given back twice.' },
        {
          text: 'A thread holding the only permit of a `Semaphore(1)` can acquire again without waiting',
          correct: false,
          why: 'A semaphore is not reentrant. The second `acquire()` waits for a permit that only that same thread could return.',
        },
        { text: '`acquire()` throws an exception when no permit is free', correct: false, why: '`acquire()` waits. `tryAcquire()` is the one that gives up and returns false.' },
      ],
    },
    {
      kind: 'single',
      id: 'crd-q5',
      prompt: 'Baristas can join or leave the closing count halfway through the week, so the number of tills changes. Which tool is built for that?',
      options: [
        { text: '`Phaser`', correct: true, why: 'Parties can register and deregister as it runs, and each phase waits for whoever is registered at the time.' },
        { text: '`CyclicBarrier`', correct: false, why: 'Its number of parties is fixed when you create it.' },
        { text: '`CountDownLatch`', correct: false, why: 'Its count is fixed, and it works only once.' },
        { text: '`Semaphore`', correct: false, why: 'It limits how many threads may go ahead. It does not make a group wait for each other.' },
      ],
    },
  ],
  takeaways: [
    'A CountDownLatch lets threads wait until a count reaches zero, once; use it to wait for startup jobs and other one-time events.',
    'A Semaphore hands out a fixed number of permits: acquire before the work and release in a finally block, to cap how many threads do something at once.',
    'A CyclicBarrier makes a fixed group of threads wait for each other and then resets for the next round; a Phaser does the same when the group can change.',
  ],
  deeper: [
    {
      title: 'when a party never arrives',
      blocks: [
        {
          kind: 'prose',
          md: 'A barrier assumes every party shows up. If one is interrupted, or its `await(timeout, unit)` runs out, the barrier breaks: every waiting party gets a `BrokenBarrierException`, and so does anyone who arrives later, until someone calls `reset()`. Treat a broken barrier like a failed round: log it, then decide whether to retry or stop.',
        },
      ],
    },
    {
      title: 'thread safety',
      blocks: [
        {
          kind: 'prose',
          md: 'These tools also make writes visible across threads. Everything a job did before `countDown()` is visible to a thread once its `await()` returns, and everything a party did before a barrier\'s `await()` is visible in the barrier action and after the barrier. That is why `ClosingCount` can keep the tills\' counts in a plain array.',
        },
      ],
    },
    {
      title: 'the classic form, and when to skip these tools',
      blocks: [
        {
          kind: 'prose',
          md: 'Before Java 5 there was no `java.util.concurrent`, and each of these was written by hand with `synchronized`, `wait()` and `notifyAll()`, like the `OpeningBoard` in the pain. Today, when the parallel jobs are tasks that produce results, `CompletableFuture.allOf` often replaces a latch, and an executor with a bounded pool can stand in for a semaphore.',
        },
        {
          kind: 'callout',
          tone: 'simplification',
          md: 'The opening jobs here just add a line to a list, so they finish at once. Real ones warm a machine or call a server, and can hang, which is exactly what the time limit is for.',
        },
      ],
    },
  ],
  flashcards: [
    { front: 'What does a CountDownLatch do?', back: 'Threads in await() wait until other threads have called countDown() a set number of times. It works once and cannot be reset.' },
    { front: 'What does a Semaphore do?', back: 'It hands out a fixed number of permits: acquire() takes one or waits, and release() gives one back.' },
    { front: 'What does a CyclicBarrier do?', back: 'A fixed number of threads each wait in await() until all have arrived, then all continue, and it resets for the next round.' },
    { front: 'What is a barrier action?', back: 'A Runnable given to a CyclicBarrier, run by the last thread to arrive before anyone is released. Good for per-round totals.' },
    { front: 'Latch versus barrier, in one sentence?', back: 'A latch is one-shot and the threads counting it down never wait; a barrier is reusable and every party waits for the others.' },
    { front: 'When do you need a Phaser?', back: 'When the number of threads taking part changes between rounds, because parties can register and deregister as it runs.' },
    { front: 'Where do countDown() and release() belong?', back: 'In a finally block, so they happen even when the work throws.' },
  ],
  glossaryTerms: [
    'count-down-latch',
    'semaphore',
    'cyclic-barrier',
    'phaser',
    'object-pool',
    'wait-notify',
    'thread',
    'concurrency',
    'thread-safe',
    'synchronized-keyword',
    'executor-service',
    'blocking-queue',
  ],
  related: ['object-pool', 'producer-consumer', 'deadlock', 'threads-executors', 'completable-future', 'testing-concurrency'],
};

export default coordinationToolsLesson;
