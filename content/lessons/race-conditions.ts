import type { StandardLesson, ThreadTimelinePreset, UmlDiagram } from '../types';
import { countTouched, unitFiles, unitOutput } from '../java';

const U = 'lessons/lesson-9-3-race-conditions';

/** Step 1: every till shares one counter and one pastry case. */
const sharedStateDiagram: UmlDiagram = {
  classes: [
    {
      id: 'till',
      name: 'Till',
      kind: 'class',
      x: 2,
      y: 10,
      fields: [
        { visibility: '-', name: 'cups', type: 'CupCounter', isFinal: true },
        { visibility: '-', name: 'pastries', type: 'PastryCase', isFinal: true },
      ],
      methods: [{ visibility: '+', name: 'ringUp', params: '', returns: 'boolean' }],
    },
    {
      id: 'counter',
      name: 'CupCounter',
      kind: 'class',
      x: 46,
      y: 2,
      fields: [{ visibility: '-', name: 'cups', type: 'int' }],
      methods: [
        { visibility: '+', name: 'record', params: '', returns: 'void' },
        { visibility: '+', name: 'total', params: '', returns: 'int' },
      ],
    },
    {
      id: 'pastries',
      name: 'PastryCase',
      kind: 'class',
      x: 46,
      y: 22,
      fields: [{ visibility: '-', name: 'croissants', type: 'int' }],
      methods: [
        { visibility: '+', name: 'sellCroissant', params: '', returns: 'boolean' },
        { visibility: '+', name: 'left', params: '', returns: 'int' },
      ],
    },
  ],
  relations: [
    { id: 'r-cups', from: 'till', to: 'counter', kind: 'association', navigable: true, label: 'cups', fromMultiplicity: '*', toMultiplicity: '1', field: 'cups' },
    { id: 'r-pastries', from: 'till', to: 'pastries', kind: 'association', navigable: true, label: 'pastries', fromMultiplicity: '*', toMultiplicity: '1', field: 'pastries' },
  ],
};

/** Step 2: cups++ split into its three steps, and a sale lost. */
export const lostUpdateTimeline: ThreadTimelinePreset = {
  title: 'Two tills, one cups++ each',
  threads: [
    { id: 'front', label: 'front till' },
    { id: 'window', label: 'drive-through' },
  ],
  shared: [{ id: 'cups', label: 'cups', value: '41' }],
  steps: [
    { thread: 'front', action: 'read cups → 41', caption: 'cups++ is three steps. The front till does the first: it reads cups, 41, into a register of its own.' },
    { thread: 'window', action: 'read cups → 41', caption: 'Before the front till writes anything, the scheduler runs the drive-through, which reads the same 41.' },
    { thread: 'front', action: '41 + 1 = 42', caption: 'The front till adds one in its register.' },
    { thread: 'front', action: 'write 42', shared: { cups: '42' }, caption: 'It writes 42 back to cups.' },
    { thread: 'window', action: '41 + 1 = 42', caption: 'The drive-through adds one to the 41 it read earlier, not to the 42 now in memory.' },
    { thread: 'window', action: 'write 42', shared: { cups: '42' }, note: 'lost update', caption: 'It writes 42 over the 42. Two sales ran, and cups went up by one.' },
  ],
};

/** Step 3: check-then-act on the last croissant. */
const lastCroissantTimeline: ThreadTimelinePreset = {
  title: 'Two tills, one croissant',
  threads: [
    { id: 'front', label: 'front till' },
    { id: 'window', label: 'drive-through' },
  ],
  shared: [{ id: 'croissants', label: 'croissants', value: '1' }],
  steps: [
    { thread: 'front', action: 'check: 1 > 0', caption: 'One croissant is left. The front till checks croissants > 0, and it is true.' },
    { thread: 'window', action: 'check: 1 > 0', caption: 'Before the front till takes it, the drive-through checks too, and it also sees one croissant.' },
    { thread: 'front', action: 'croissants-- → 0', shared: { croissants: '0' }, caption: 'The front till acts on its check and takes the croissant. The case is empty.' },
    {
      thread: 'window',
      action: 'croissants-- → -1',
      shared: { croissants: '-1' },
      note: 'sold twice',
      caption: 'The drive-through acts on a check that is no longer true. The case says -1, and a customer paid for a croissant that does not exist.',
    },
  ],
};

const SALES_FILES = ['CupCounter.java', 'FrontTill.java', 'DriveThrough.java', 'CupCounterTest.java'];

const before = unitFiles(`${U}/before`, { order: SALES_FILES });
const beforeChanged = unitFiles(`${U}/before-changed`, { order: SALES_FILES });
const after = unitFiles(`${U}/after`, { order: SALES_FILES });
const afterChanged = unitFiles(`${U}/after-changed`, { order: SALES_FILES });

export const raceConditionsLesson: StandardLesson = {
  id: 'race-conditions',
  module: 'm9',
  order: 3,
  number: '9.3',
  title: 'Race conditions',
  idea: 'When threads share data, a step that looks single, like count++ or "if one is left, take it", is really several steps that another thread can split, so the result depends on timing.',
  minutes: 13,
  prerequisites: ['why-concurrency', 'threads-executors'],
  outcomes: [
    'Spot read-modify-write and check-then-act on shared state, and explain why count++ loses updates.',
    'Make a compound action atomic, and keep it inside the class that owns the state.',
    'Write a test that releases threads together to expose a race, and say why one passing run proves little.',
  ],
  analogy: {
    title: 'Two people, one spreadsheet cell',
    body: 'Two managers open the same shared spreadsheet. Both read the cell that says 41 cups, both add the sale they just made, and both type 42. Each did the right thing on their own, yet one sale is gone.\n\nNeither saw the other’s change, because each read the old number before the other wrote the new one. Threads sharing a field make the same mistake, many times a second.',
  },
  pain: {
    story:
      "Daily Grind has one till. It records each coffee on a shared `CupCounter`, whose `record()` is just `cups++`, and sells croissants from a `PastryCase` that checks whether one is left before taking it. On a quiet morning it all works, and the tests pass.",
    code: unitFiles(`${U}/pain`, { order: ['CupCounter.java', 'PastryCase.java', 'Till.java', 'Main.java'] }),
    changeRequest: '"From Saturday, a second till opens at the drive-through, and both ring up sales at the same time."',
    hurts: [
      '`cups++` reads the count, adds one and writes it back: three steps. Two tills that read the same value both write the same answer, and a sale disappears from the total.',
      '`sellCroissant()` checks for a croissant, then takes it. Two tills can both see the last croissant and both sell it, leaving `-1` in the case.',
      'The tests still pass. They ring up sales on one thread, so the bug shows up only on a busy Saturday, and not on every busy Saturday.',
    ],
  },
  steps: [
    {
      title: 'Shared, mutable, unguarded',
      md: 'Each till is its own [[thread]], but every till holds the same `CupCounter` and the same `PastryCase`. That is [[shared mutable state]]: one object, changed by more than one thread. On its own it is fine; trouble starts when a change takes more than one step, as both of these do.',
      diagram: {
        kind: 'umlCode',
        title: 'Many tills, one counter, one pastry case',
        diagram: sharedStateDiagram,
        files: unitFiles(`${U}/pain`, { only: ['Till.java', 'CupCounter.java', 'PastryCase.java'] }),
        caption: 'The `*` on the till end says many tills share each object. Hover an arrow to find the field behind it.',
      },
    },
    {
      title: 'count++ is three steps',
      md: '`cups++` looks like one step, but the Java Virtual Machine (JVM) runs it as three: read `cups`, add one, write the result back. That is a [[read-modify-write]], and if another thread writes between your read and your write, your write wipes theirs out: a [[lost update]]. A bug like this, whose result depends on how the threads’ steps happen to interleave, is a [[race condition]]. Step through two tills.',
      diagram: { kind: 'visualizer', id: 'thread-interleaving', preset: lostUpdateTimeline, caption: 'Read, add, write, on two tills at once: one sale lost.' },
    },
    {
      title: 'Check-then-act',
      md: '`sellCroissant()` has the same flaw in a different shape: [[check-then-act]]. The check, `croissants > 0`, is true only at the moment you look. By the time you act on it, another till may have acted first.',
      diagram: { kind: 'visualizer', id: 'thread-interleaving', preset: lastCroissantTimeline, caption: 'Both tills check before either takes: the croissant is sold twice.' },
    },
    {
      title: 'Make the compound action atomic',
      md: 'Both bugs are [[compound action|compound actions]]: several steps that must happen as one. The fix is [[atomicity]], making the steps one indivisible step that no other thread can split. An [[atomic variable]] such as `AtomicInteger` does that for one number, and a `synchronized` method does it for any block of code, such as a check and a take together; the next lesson covers it in full.',
      diagram: {
        kind: 'code',
        files: unitFiles(`${U}/example`, { only: ['CupCounter.java', 'PastryCase.java'] }),
        runnable: false,
        caption: 'One atomic increment for the counter; one synchronized method for the check and the take.',
      },
      callout: {
        tone: 'mistake',
        md: 'Making `cups` `volatile` does not fix `cups++`. Every write becomes visible to other threads, but two tills can still read the same 41 before either writes.',
      },
    },
    {
      title: 'Expose it in a test',
      md: 'A race hides from tests that run on one thread, because one thread never interleaves with itself. To expose it, start several threads at once with a [[CountDownLatch]], have each record many sales, and check the total: a [[stress test]]. Even then, a broken counter can get lucky and pass, which is why the course repeats such tests 50 times.',
      diagram: {
        kind: 'code',
        files: unitFiles(`${U}/example`, { only: ['CupCounterTest.java'] }),
        runnable: false,
        caption: 'Release the tills together, let them overlap, then count.',
      },
    },
  ],
  example: {
    intro: 'Five files: the fixed counter and pastry case, the till that uses both, a driver that runs two tills at once, and a stress test. Turn on line notes for the reasoning behind each line.',
    files: unitFiles(`${U}/example`, { order: ['CupCounter.java', 'PastryCase.java', 'Till.java', 'Main.java', 'CupCounterTest.java'] }),
    mainClass: 'dailygrind.sales.Main',
    lineNotes: {
      'dailygrind/sales/CupCounter.java:7': 'The field is final; the number inside it changes. AtomicInteger does the read, the add and the write as one step.',
      'dailygrind/sales/CupCounter.java:11': 'incrementAndGet() cannot be split by another thread, so two tills can never both write 42.',
      'dailygrind/sales/PastryCase.java:5': 'The comment names the lock that guards this field, so the next reader knows the rule.',
      'dailygrind/sales/PastryCase.java:15': 'synchronized: only one till at a time runs this method, so the check on the next line is still true when the croissant is taken.',
      'dailygrind/sales/PastryCase.java:23': 'Reading takes the same lock, so no till reads a half-finished sale. Lesson 9.5 explains why reads need it too.',
      'dailygrind/sales/Main.java:17': 'Two tills, two tasks on a pool of two threads, sharing one counter and one pastry case.',
      'dailygrind/sales/Main.java:21': 'Always 2000: no sale is lost, however the two tills interleave.',
      'dailygrind/sales/Main.java:23': 'Always 0 left and 100 sold: no croissant is sold twice.',
      'dailygrind/sales/Main.java:31': 'A local variable lives on one thread, so this count needs no protection at all.',
      'dailygrind/sales/CupCounterTest.java:20': 'One latch with a count of 1: every till waits on it, and one countDown() releases them all together.',
      'dailygrind/sales/CupCounterTest.java:28': 'The starting gun. Tills released together overlap, which is what a race needs.',
      'dailygrind/sales/CupCounterTest.java:30': 'join() waits for each till, and also makes its writes visible to the test thread.',
      'dailygrind/sales/CupCounterTest.java:33': 'Against cups++ this fails on some runs and passes on others, so one pass proves nothing.',
    },
    output: unitOutput(`${U}/example`),
  },
  beforeAfter: {
    intro: "Here is the café's cup counter written both ways, each with its test: tills that read the count and write it back themselves, and tills that only call `record()`. Then the same change request lands on each.",
    changeRequest: '"From Saturday, the front till and the drive-through ring up sales at the same time, and not one sale may go missing."',
    before,
    beforeChanged,
    after,
    afterChanged,
    filesTouched: { before: countTouched(before, beforeChanged), after: countTouched(after, afterChanged) },
    summary:
      'Before, the read-modify-write lives in every till, so `FrontTill`, `DriveThrough` and `CupCounter` all change to share one lock, and next month’s new till must remember the same `synchronized` block. After, the whole compound action already lives in `CupCounter.record()`, so one file switches to an `AtomicInteger` and the tills never change. Both versions gain the same test of two tills selling at once.',
  },
  exerciseId: 'race-conditions-cup-counter',
  visualizerIds: ['thread-interleaving'],
  tryIt:
    '`TillCounter` counts with `cups++`, and its only test rings up sales on one thread, so it passes. Write the test that exposes the race, with tills released together by a latch, then fix the counter so your test passes every time. The checks also run your test against a counter that always loses sales, and the stepper replays the lost update.',
  whenToUse: {
    useWhen: [
      'Two or more threads can reach the same mutable field, such as a shared counter, a stock level or a balance.',
      'A method reads a value and writes back something computed from it: a read-modify-write.',
      'A method acts on a condition it checked a moment earlier, such as "if the seat is free, book it".',
    ],
    avoidWhen: [
      'The data is immutable. Nothing changes, so there is nothing to race on.',
      'Only one thread ever touches the object, such as a local variable or an object that never leaves one request.',
      'Each thread keeps its own count and the counts are added at the end, as `Main` does with croissants.',
    ],
    costs: [
      'Atomic actions and locks cost a little on every call, and more when many threads compete.',
      'Every compound action needs one home, in the class that owns the state, which shapes that class’s methods.',
      'Races are hard to test: a stress test makes them likely to show, never certain.',
    ],
    alternatives: [
      'An atomic variable such as `AtomicInteger` or `LongAdder`, for one number.',
      'A `synchronized` method or block, for several fields, or a check and an act together.',
      '[[thread-confinement|Thread confinement]]: give each thread its own data and combine the results at the end.',
      '[[immutable|Immutable]] values that are replaced, never changed.',
    ],
    comparison: {
      caption: 'Four responses to a shared counter and a shared stock level.',
      columns: ['Approach', 'Fixes count++', 'Fixes check-then-act', 'Cost'],
      rows: [
        ['A volatile field', 'No: two threads can still read the same value', 'No', 'Cheap, but only makes writes visible'],
        ['AtomicInteger', 'Yes', 'Only through one atomic method, such as getAndUpdate', 'Cheap; one variable at a time'],
        ['A synchronized method', 'Yes', 'Yes, with the check and the act inside one method', 'Threads wait their turn'],
        ['Thread confinement', 'Yes: nothing is shared', 'Yes: nothing is shared', 'Results must be combined at the end'],
      ],
    },
  },
  inTheJdk: [
    {
      api: '`AtomicInteger.incrementAndGet()`',
      explanation: 'A read-modify-write done as one indivisible step, so a shared counter needs no lock.',
    },
    {
      api: '`ConcurrentHashMap.putIfAbsent` and `computeIfAbsent`',
      explanation: 'Check-then-act as one atomic call: "add this key only if it is missing" cannot be split by another thread, unlike `containsKey` followed by `put`.',
    },
    {
      api: '`Collections.synchronizedList(list)`',
      explanation: 'Each call is synchronized, but a check in one call and an add in the next can still race. Its documentation tells you to hold the list’s lock yourself while iterating.',
    },
    {
      api: '`java.util.concurrent.atomic.LongAdder`',
      explanation: 'A counter for many writers: each thread adds to a cell of its own, and `sum()` adds the cells up, so threads rarely compete.',
    },
  ],
  interview: {
    whenToMention:
      'Any time two users can act on the same thing at once: the last seat, the last item in stock, a shared balance, an order-number counter. Name the shared state, say which operation is a compound action, and say how you will make it atomic.',
    sayItLikeThis: [
      'Two tills can call `sellCroissant()` at once, and it’s a check-then-act, so the check and the take have to be one atomic step.',
      '`count++` is a read-modify-write, so the counter uses an `AtomicInteger`.',
      'I’ll keep every compound action inside the class that owns the state, so there is exactly one place to make it atomic.',
    ],
    followUps: [
      {
        q: 'Is a volatile int enough for a counter?',
        a: 'No. `volatile` makes every write visible to other threads, but `count++` is still three steps, so two threads can still read the same value. Use an `AtomicInteger` or a lock.',
      },
      {
        q: 'Why did your tests pass if the code is broken?',
        a: 'A race needs a particular interleaving, and a test on one thread never creates one. Even a test with many threads can get lucky, so start the threads together with a latch, run many operations, and repeat the test many times.',
      },
      {
        q: 'Is a ConcurrentHashMap enough to make "book the seat if it is free" safe?',
        a: 'Not if you call `containsKey` and then `put`: each call is thread-safe, but the pair is a check-then-act. Use one atomic method such as `putIfAbsent`, and check what it returns.',
      },
    ],
    redFlags: [
      '"It works on my machine" offered as proof that shared code is thread-safe.',
      'Getters and setters on shared state, so every caller does its own read-modify-write.',
      'Marking a counter `volatile` and calling it thread-safe.',
      'Fixing a check-then-act with two separately synchronized methods.',
    ],
  },
  mistakes: [
    'Treating `count++` as one step. It is three, and another thread can slip between any two of them.',
    'Making a field `volatile` to fix a lost update. Every write becomes visible, but two threads can still read the same old value.',
    'Locking the check and the act separately. Each half is safe; the gap between them is not.',
    'Trusting a test that ran on one thread, or one that passed once. A race needs the right interleaving, so run many threads, started together, many times.',
    'Leaving the read-modify-write in the callers, through a getter and a setter, so every caller must remember the same lock.',
  ],
  quiz: [
    {
      kind: 'predictOutput',
      id: 'race-q1',
      prompt: 'This program replays two tills one step at a time, in an order a scheduler might pick. What does it print?',
      snippetId: 'race-conditions-interleaving',
      distractors: ['cups = 43\ncroissants = 0', 'cups = 42\ncroissants = 0', 'cups = 43\ncroissants = -1'],
      distractorWhy: [
        'Both tills read 41 before either wrote, so both write 42; and both saw a croissant before either took one, so both take one.',
        'Both tills checked before either acted, so both act on their check and the count goes below zero.',
        'The second write is 41 + 1 again, because `driveRead` was read before the first write: that sale is lost.',
      ],
      why: 'Both reads happen before either write, so both tills write 41 + 1 = 42 and one sale is lost. Both checks see one croissant before either takes it, so both decrement and the case ends at -1.',
    },
    {
      kind: 'single',
      id: 'race-q2',
      prompt: 'Why is `cups++` unsafe when two tills share one `CupCounter`?',
      options: [
        {
          text: 'It is a read, an add and a write, and another thread can write between this thread’s read and its write, so one sale is lost.',
          correct: true,
          why: 'That is a read-modify-write: the three steps of one till can interleave with the three steps of another.',
        },
        {
          text: 'Java lets only one thread at a time write an `int` field.',
          correct: false,
          why: 'One write to an int is atomic on its own, but the read and the write are separate steps, and the gap between them is the problem.',
        },
        { text: '`++` is slower than `+= 1`, so threads fall behind.', correct: false, why: 'Both compile to the same read, add and write. Speed is not the issue; the gap between the steps is.' },
        {
          text: 'It is safe for `int`; only `long` and `double` can go wrong.',
          correct: false,
          why: 'Plain long and double writes can even tear in half on some machines, but an int counter still loses updates, because its steps interleave.',
        },
      ],
    },
    {
      kind: 'multi',
      id: 'race-q3',
      prompt: 'Two threads run each line below at the same time, on shared fields. Which lines can go wrong?',
      options: [
        {
          text: '`if (!booked.contains(seat)) booked.add(seat);` on a plain `HashSet`',
          correct: true,
          why: 'A check-then-act: both threads can see the seat as free and both book it, and HashSet is not thread-safe besides.',
        },
        { text: '`balance = balance - amount;`', correct: true, why: 'A read-modify-write: two withdrawals can read the same balance, and one of them disappears.' },
        {
          text: '`if (ledger == null) ledger = new Ledger();`',
          correct: true,
          why: 'A check-then-act: both threads can see null and create two ledgers, the classic lazy-initialization race.',
        },
        { text: '`return MENU_SIZE * 2;` where `MENU_SIZE` is a `static final int`', correct: false, why: 'Nothing is written, so there is nothing to race on.' },
        { text: '`orders.incrementAndGet();` on a shared `AtomicInteger`', correct: false, why: 'incrementAndGet() is one atomic read-modify-write, so no update is lost.' },
      ],
    },
    {
      kind: 'single',
      id: 'race-q4',
      prompt: 'A test records 1,000 sales on one thread and checks that the total is 1,000. It passes. What does that tell you about the counter’s thread safety?',
      options: [
        {
          text: 'Nothing: a race needs two threads interleaving, and this test never runs two.',
          correct: true,
          why: 'It checks the counting logic, which is worth having, but not what happens when tills overlap.',
        },
        { text: 'The counter is thread-safe, because 1,000 is a lot of sales.', correct: false, why: 'One thread never interleaves with itself, so no number of sales on one thread can expose a race.' },
        {
          text: 'The counter is thread-safe if the test also passes 50 times in a row.',
          correct: false,
          why: 'Repeating a one-thread test repeats the same blind spot. Repeating helps only when the test runs threads at once.',
        },
        { text: 'The counter is broken, because the test should have failed.', correct: false, why: 'A broken counter passes this test too, so the result says nothing either way.' },
      ],
    },
    {
      kind: 'single',
      id: 'race-q5',
      prompt: 'Which change makes `sellCroissant()` safe when two tills call it at once?',
      options: [
        {
          text: 'Mark `sellCroissant()` `synchronized`, so the check and the take happen as one step.',
          correct: true,
          why: 'Only one till at a time can be inside the method, so a check is still true when the same till acts on it.',
        },
        {
          text: 'Make `croissants` a `volatile` field.',
          correct: false,
          why: 'volatile makes each write visible, but two tills can still both pass the check before either takes the croissant.',
        },
        {
          text: 'Make `croissants` an `AtomicInteger`, check with `get()` and take with `decrementAndGet()`.',
          correct: false,
          why: 'Each call is atomic, but the pair is still a check-then-act with a gap in the middle. One atomic method, such as getAndUpdate, would close it.',
        },
        { text: 'Check `croissants > 0` a second time just before taking one.', correct: false, why: 'Another till can still act between the second check and the take. A smaller gap is still a gap.' },
      ],
    },
  ],
  takeaways: [
    'A race condition is a bug whose result depends on how threads interleave; it needs shared state that at least one thread writes.',
    '`count++` is a read-modify-write and "if one is left, take it" is a check-then-act: compound actions that another thread can split.',
    'Keep each compound action inside the class that owns the state, and make it atomic there, with an atomic variable or a lock.',
  ],
  deeper: [
    {
      title: 'what the bytecode shows',
      blocks: [
        {
          kind: 'prose',
          md: 'Run `javap -c` on the pain’s `CupCounter` and `record()` turns out to be six instructions: `aload_0`, `dup`, `getfield`, `iconst_1`, `iadd`, `putfield`. The load and the store are separate, with room for another thread between them. The just-in-time compiler can go further and keep `cups` in a register for a whole loop, writing it back once, so a race can lose thousands of sales at a time.',
        },
      ],
    },
    {
      title: 'data races and race conditions',
      blocks: [
        {
          kind: 'prose',
          md: 'A [[race condition]] is a flaw in the logic: the result depends on timing. A *data race* is narrower: two threads touch the same variable, at least one of them writes, and nothing orders the two accesses. Two `ConcurrentHashMap` calls in a check-then-act contain no data race yet still race; lesson 9.5 shows why a data race is dangerous even when the logic looks fine.',
        },
      ],
    },
    {
      title: 'thread safety without sharing',
      blocks: [
        {
          kind: 'prose',
          md: 'Not sharing is the cheapest fix of all. In `Main`, each till counts its croissants in a local variable, and the counts are added after `get()`, so that count needs no lock; this is [[thread-confinement|thread confinement]]. `LongAdder` uses the same idea inside: each thread adds to its own cell, and `sum()` combines them when you ask.',
        },
      ],
    },
    {
      title: 'the classic form',
      blocks: [
        {
          kind: 'prose',
          md: '`AtomicInteger` arrived in Java 5 with `java.util.concurrent.atomic`. Before that the only tool was `synchronized`, so a safe counter looked like `public synchronized void record() { cups++; }`, which still works and is the subject of the next lesson. `LongAdder` arrived in Java 8.',
        },
        {
          kind: 'callout',
          tone: 'simplification',
          md: 'The timelines show two threads taking turns, one neat step at a time. Real processors also run threads truly in parallel and keep values in caches, which only widens the gap between a read and a write; lesson 9.5 takes up that layer.',
        },
      ],
    },
  ],
  flashcards: [
    { front: 'What is a race condition?', back: 'A bug whose result depends on how threads happen to interleave, such as two tills both writing 42.' },
    { front: 'Why is count++ not thread-safe?', back: 'It is three steps: read, add, write. Another thread can write between the read and the write, and one update is lost.' },
    { front: 'What is check-then-act?', back: 'Testing a condition, then acting on it. Another thread can change the condition in between, like two tills selling the last croissant.' },
    { front: 'Does volatile fix count++?', back: 'No. volatile makes writes visible, but two threads can still read the same value before either writes.' },
    { front: 'Two ways to make count++ atomic?', back: 'An AtomicInteger with incrementAndGet(), or a synchronized method around cups++.' },
    { front: 'How do you expose a race in a test?', back: 'Start several threads together with a latch, have each do many operations on the shared object, check the total, and repeat the test many times.' },
    { front: 'Where should a compound action live?', back: 'Inside the class that owns the state, so there is one place to make it atomic.' },
  ],
  glossaryTerms: [
    'race-condition',
    'read-modify-write',
    'check-then-act',
    'atomicity',
    'compound-action',
    'lost-update',
    'shared-mutable-state',
    'atomic-variable',
    'synchronized-keyword',
    'volatile-keyword',
    'thread',
    'thread-safe',
    'thread-confinement',
    'count-down-latch',
    'stress-test',
    'jvm',
    'getter-setter',
    'immutable',
  ],
  related: ['why-concurrency', 'threads-executors', 'synchronized', 'atomics-cas', 'concurrent-collections', 'testing-concurrency'],
};

export default raceConditionsLesson;
