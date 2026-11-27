import type { DecisionNode, StandardLesson, ThreadTimelinePreset, UmlDiagram } from '../types';
import { countTouched, unitFiles, unitOutput } from '../java';

const U = 'lessons/lesson-9-5-visibility-volatile';

/** Step 1: a plain flag, and the board thread looping on its own copy. */
export const staleFlagTimeline: ThreadTimelinePreset = {
  title: 'A plain flag: the board thread’s own copy',
  threads: [
    { id: 'board', label: 'board thread' },
    { id: 'main', label: 'main thread' },
  ],
  shared: [
    { id: 'running', label: 'running', value: 'true' },
    { id: 'copy', label: 'board copy', value: '—' },
  ],
  steps: [
    {
      thread: 'board',
      action: 'read running',
      shared: { copy: 'true' },
      caption: 'The board thread reads running before its loop. Nothing in the loop forces another read, so the just-in-time compiler may keep this copy in a register.',
    },
    { thread: 'board', action: 'draw, check copy', caption: 'Each time round, it checks its own copy, which says true. It never has to look at the shared field again.' },
    { thread: 'main', action: 'running = false', shared: { running: 'false' }, caption: 'At closing time, main calls stop(), which writes false to running.' },
    { thread: 'board', action: 'draw, check copy', caption: 'The board thread checks its copy, not the field. The copy still says true.' },
    { thread: 'board', action: 'draw, check copy', note: 'never stops', caption: 'And so on, for good. Nothing in Java promises that main’s write ever reaches this thread.' },
  ],
};

/** Step 2: the same story with a volatile flag. */
const volatileFlagTimeline: ThreadTimelinePreset = {
  title: 'A volatile flag: one shared view',
  threads: [
    { id: 'board', label: 'board thread' },
    { id: 'main', label: 'main thread' },
  ],
  shared: [{ id: 'running', label: 'running', value: 'true' }],
  steps: [
    { thread: 'board', action: 'read running → true', caption: 'running is volatile, so every read goes to the shared field; no thread may loop on a private copy.' },
    { thread: 'board', action: 'draw a frame', caption: 'The board thread draws a frame.' },
    { thread: 'main', action: 'running = false', shared: { running: 'false' }, caption: 'main writes false. A volatile write is visible to every later read of the same field.' },
    { thread: 'board', action: 'read running → false', caption: 'The next read sees false: the volatile write happens-before this read.' },
    { thread: 'board', action: 'leave the loop', states: { board: 'done' }, note: 'stopped', caption: 'The loop ends, run() returns, and the board thread is done.' },
  ],
};

/** Step 4: an immutable record behind a volatile reference. */
const publicationDiagram: UmlDiagram = {
  classes: [
    {
      id: 'refresher',
      name: 'BoardRefresher',
      kind: 'class',
      x: 2,
      y: 2,
      fields: [
        { visibility: '-', name: 'display', type: 'Display', isFinal: true },
        { visibility: '-', name: 'running', type: 'boolean' },
        { visibility: '-', name: 'settings', type: 'BoardSettings' },
      ],
      methods: [
        { visibility: '+', name: 'run', params: '', returns: 'void' },
        { visibility: '+', name: 'stop', params: '', returns: 'void' },
        { visibility: '+', name: 'apply', params: 'newSettings: BoardSettings', returns: 'void' },
      ],
    },
    {
      id: 'settings',
      name: 'BoardSettings',
      kind: 'record',
      x: 56,
      y: 2,
      fields: [
        { visibility: '-', name: 'title', type: 'String', isFinal: true },
        { visibility: '-', name: 'maxOrders', type: 'int', isFinal: true },
      ],
      methods: [{ visibility: '+', name: 'render', params: '', returns: 'String' }],
    },
    {
      id: 'display',
      name: 'Display',
      kind: 'interface',
      x: 56,
      y: 22,
      fields: [],
      methods: [{ visibility: '+', name: 'show', params: 'screen: String', returns: 'void', isAbstract: true }],
    },
  ],
  relations: [
    { id: 'r-settings', from: 'refresher', to: 'settings', kind: 'association', navigable: true, label: 'settings', toMultiplicity: '1', field: 'settings' },
    { id: 'r-display', from: 'refresher', to: 'display', kind: 'association', navigable: true, label: 'display', toMultiplicity: '1', field: 'display' },
  ],
};

/** Step 5: which tool for a piece of shared state. */
const sharedStateTree: DecisionNode = {
  id: 'changes',
  question: 'Does the value change after it is shared?',
  options: [
    {
      label: 'No',
      next: {
        id: 'final',
        recommendation: 'Final fields or an immutable record',
        reason: 'Final fields set in the constructor are seen correctly by every thread, as long as this does not escape during construction.',
      },
    },
    {
      label: 'Yes',
      next: {
        id: 'old-value',
        question: 'Does each write ignore the old value?',
        options: [
          {
            label: 'Yes',
            next: {
              id: 'volatile',
              recommendation: 'A volatile field',
              reason: 'A stop flag, or a reference swapped to a new immutable object: each read sees the latest write.',
            },
          },
          {
            label: 'No',
            next: {
              id: 'one-variable',
              question: 'Is it a single variable, like a counter?',
              options: [
                {
                  label: 'Yes',
                  next: {
                    id: 'atomic',
                    recommendation: 'An atomic variable',
                    reason: 'AtomicInteger, AtomicLong or AtomicReference make the read-modify-write one step, without a lock.',
                  },
                },
                {
                  label: 'No',
                  next: {
                    id: 'lock',
                    recommendation: 'One lock around every access',
                    reason: 'Several fields that change together need synchronized, as lesson 9.4 showed.',
                  },
                },
              ],
            },
          },
        ],
      },
    },
  ],
};

const BOARD_FILES = ['BoardRefresher.java', 'BoardSettings.java', 'ManagerConsole.java', 'BoardTest.java'];

const before = unitFiles(`${U}/before`, { order: BOARD_FILES });
const beforeChanged = unitFiles(`${U}/before-changed`, { order: BOARD_FILES });
const after = unitFiles(`${U}/after`, { order: BOARD_FILES });
const afterChanged = unitFiles(`${U}/after-changed`, { order: BOARD_FILES });

export const visibilityVolatileLesson: StandardLesson = {
  id: 'visibility-volatile',
  module: 'm9',
  order: 5,
  number: '9.5',
  title: 'Visibility, volatile, happens-before',
  idea: 'A thread is only guaranteed to see another thread’s write when a happens-before edge connects them; volatile, locks, final fields, start() and join() create those edges, and a plain field creates none.',
  minutes: 14,
  prerequisites: ['synchronized', 'immutability-records'],
  outcomes: [
    'Explain why one thread may never see another’s write, and fix a stop flag with volatile.',
    'Name the happens-before edges you rely on, and publish shared objects safely with final fields and a volatile reference.',
    'Tell when volatile is enough and when an update needs an atomic variable or a lock.',
  ],
  analogy: {
    title: 'A whiteboard and a notepad',
    body: 'The café’s staff share a whiteboard by the counter: "oat milk is out". A barista who copied the board onto a private notepad at the start of the shift keeps reading the notepad, and keeps offering oat milk long after the board changed.\n\nA plain field is the notepad: each thread may work from its own copy. volatile tells every thread to read the whiteboard, every time.',
  },
  pain: {
    story:
      "Daily Grind’s pickup board redraws on its own [[thread]]: `BoardRefresher` loops while a `running` flag is true, and at closing time another thread calls `stop()` to clear it. The loop pauses 20 milliseconds between frames. It works, and the board always stops.",
    code: unitFiles(`${U}/pain`, { order: ['BoardRefresher.java', 'BoardSettings.java', 'Display.java', 'Main.java'] }),
    changeRequest: '"The new screen can redraw continuously: take the pause out of the refresh loop."',
    hurts: [
      'Without the pause, nothing in the loop makes the board thread read `running` again. The just-in-time compiler may read it once and loop on its own copy, so `stop()` stops nothing and the thread never ends.',
      'It works today by accident: the sleep happens to make the JVM read the flag again. Java promises nothing about when, or whether, a plain field written on one thread is seen on another.',
      '`BoardSettings` has setters, and the manager changes its fields one at a time while the board reads them. The board may show the new title with the old order count, or never see the change at all.',
    ],
  },
  steps: [
    {
      title: 'Each thread may keep its own copy',
      md: 'Take the pause out and `stop()` may stop nothing. Without synchronization, the Java Virtual Machine (JVM) does not promise that a write on one thread ever becomes visible on another: this is the [[memory visibility]] problem. The just-in-time compiler may read `running` once and loop on that copy, and processor caches can delay writes as well. Step through the board thread’s view.',
      diagram: { kind: 'visualizer', id: 'thread-interleaving', preset: staleFlagTimeline, caption: 'A plain flag: main’s write never reaches the board thread’s copy.' },
    },
    {
      title: 'volatile: one shared whiteboard',
      md: 'Mark the flag [[volatile-keyword|volatile]] and every read and write of it uses the shared view: a volatile write is visible to every later read of that field. Better still, everything the writing thread did before the write becomes visible along with it. An `AtomicBoolean` gives the same guarantee, plus atomic methods such as `compareAndSet`.',
      diagram: { kind: 'visualizer', id: 'thread-interleaving', preset: volatileFlagTimeline, caption: 'A volatile flag: the board thread sees false on its very next read.' },
    },
    {
      title: 'The rule underneath: happens-before',
      md: 'The Java memory model states all of this as one relation, [[happens-before]]: if one action happens-before another, the second sees the first’s effects. Within one thread, program order gives it for free. Between threads you get it only from edges like those in the table; a plain write on one thread and a plain read on another have no edge, so nothing is promised.',
      diagram: {
        kind: 'table',
        columns: ['This', 'happens-before this', 'In the café'],
        rows: [
          ['An action in a thread', 'Every later action in the same thread', 'A till sets a field, then reads it back'],
          ['Unlocking a monitor', 'Every later lock of the same monitor', 'One pay() ends, then the next pay() starts'],
          ['A write to a volatile field', 'Every later read of that field', 'stop() writes running; the board reads it'],
          ['Calling start() on a thread', 'Everything that thread does', 'The board thread sees its constructor’s settings'],
          ['Everything a thread does', 'Another thread returning from join() on it', 'main reads the board’s results after join()'],
          ['Submitting a task to an executor', 'The task starting to run', 'An order handed to a barista in lesson 9.2'],
          ['Everything a task does', 'Future.get() returning its result', 'The ticket read back from its Future'],
        ],
        caption: 'The happens-before edges you will use most. A plain write and a plain read on two threads are on none of them.',
      },
    },
    {
      title: 'Safe publication with final fields',
      md: 'Handing an object to another thread is called publishing it, and [[safe publication]] means the other thread sees it fully built. Final fields give that for free: once a constructor finishes, any thread that sees the object sees its final fields set, as long as `this` did not escape during construction. So `BoardSettings` is an immutable record, and the board swaps the whole object through one `volatile` reference instead of changing fields in place.',
      diagram: {
        kind: 'umlCode',
        title: 'Immutable settings behind a volatile reference',
        diagram: publicationDiagram,
        files: unitFiles(`${U}/example`, { only: ['BoardRefresher.java', 'BoardSettings.java', 'Display.java'] }),
        caption: 'In the code, `running` and `settings` are both `volatile`; `BoardSettings` is a record, so its fields are final.',
      },
    },
    {
      title: 'volatile is not a lock',
      md: '`volatile` makes writes visible; it does not make several steps atomic. `volatile int sold; sold++` still loses sales when two tills increment it, exactly as in [race conditions](/learn/m9/race-conditions). Use volatile for flags, for references to immutable objects and for values with a single writer, and reach for an atomic variable or a lock when an update depends on the old value.',
      diagram: { kind: 'decision', title: 'Which tool for shared state?', tree: sharedStateTree, caption: 'Answer for one piece of shared state; the path ends in the tool and the reason.' },
    },
  ],
  example: {
    intro: 'Five files: the refresher with its two volatile fields, the immutable settings, the screen interface, a screen that remembers its latest frame, and a driver that changes the settings and stops the board from main. Turn on line notes for the reasoning behind each line.',
    files: unitFiles(`${U}/example`, { order: ['BoardRefresher.java', 'BoardSettings.java', 'Display.java', 'LatestScreen.java', 'Main.java'] }),
    mainClass: 'dailygrind.board.Main',
    lineNotes: {
      'dailygrind/board/BoardRefresher.java:8': 'volatile: the board thread must see the write that stop() makes on another thread, and a plain field promises nothing.',
      'dailygrind/board/BoardRefresher.java:9': 'A volatile reference to an immutable record: swapping the whole object is how a change is published.',
      'dailygrind/board/BoardRefresher.java:19': 'A volatile read on every pass, so the loop cannot keep a private copy of the flag.',
      'dailygrind/board/BoardRefresher.java:20': 'One read of the settings reference per frame. Whatever object it gets is complete, because its fields are final.',
      'dailygrind/board/BoardRefresher.java:26': 'The volatile write that happens-before the board thread’s next read of running.',
      'dailygrind/board/BoardRefresher.java:31': 'One write publishes the new settings. The board sees the old object or the new one, never a mix.',
      'dailygrind/board/BoardSettings.java:6': 'A record’s fields are final, so once the constructor finishes, every thread that sees the object sees its title and maxOrders.',
      'dailygrind/board/LatestScreen.java:9': 'The board thread writes this and main reads it, so it is volatile too. Strings are immutable, so the text itself is safe to share.',
      'dailygrind/board/LatestScreen.java:23': 'main spins on a volatile read, so it sees each new frame soon after the board draws it.',
      'dailygrind/board/Main.java:11': 'start() happens-before everything the board thread does, so it sees the settings given to the constructor.',
      'dailygrind/board/Main.java:15': 'A new immutable object, published by one volatile write inside apply().',
      'dailygrind/board/Main.java:19': 'The volatile write the board thread’s loop is checking for.',
      'dailygrind/board/Main.java:20': 'join() waits, and also makes everything the board thread did visible to main afterwards.',
    },
    output: unitOutput(`${U}/example`),
  },
  beforeAfter: {
    intro: 'Here is the pickup board written both ways, with its tests: settings changed field by field, and immutable settings swapped whole. Then the same change request lands on each.',
    changeRequest: '"The board now redraws on its own thread, and the manager changes it from the phone app while it runs."',
    before,
    beforeChanged,
    after,
    afterChanged,
    filesTouched: { before: countTouched(before, beforeChanged), after: countTouched(after, afterChanged) },
    summary:
      'Before, the board and the manager share a mutable `BoardSettings`, so every class that touches it changes: synchronized getters and setters in `BoardSettings`, and a lock held across both reads in `BoardRefresher` and across both writes in `ManagerConsole`. After, the settings are an immutable record swapped whole, so the only change is one `volatile` keyword in `BoardRefresher`. Both versions gain the same test of a board thread seeing the manager’s change.',
  },
  exerciseId: 'visibility-volatile-stop-flag',
  visualizerIds: ['thread-interleaving'],
  tryIt:
    'The espresso machine’s `TemperatureMonitor` loops on a plain `running` flag, so once its loop is compiled, `stop()` may never reach it: press Run and the worker is still going a second later. Make the flag, the count and the shift summary visible to other threads. The behavior tests usually pass even against the broken monitor, which is the lesson, so design checks look at the fields; the stepper replays the stale copy.',
  whenToUse: {
    useWhen: [
      'A flag that one thread sets and another polls, such as a stop or shutdown request.',
      'A reference to an immutable object that is replaced whole, such as the current settings or a price list.',
      'A value with exactly one writer that other threads read, such as a progress count.',
    ],
    avoidWhen: [
      'The new value depends on the old one, as in `count++` or a check-then-act. Use an atomic variable or a lock.',
      'Several fields must change together. Put them in one immutable object, or guard them with one lock.',
      'Every access already happens under the same lock: the lock gives visibility on its own.',
    ],
    costs: [
      'Every volatile read and write goes to the shared view, which is a little slower and rules out some compiler optimizations.',
      'It is easy to mistake for thread safety: it fixes visibility only, never atomicity.',
      'A missing volatile rarely shows up in tests, so reviews and design checks have to catch it.',
    ],
    alternatives: [
      'An `AtomicBoolean` or `AtomicReference`, when you also need compare-and-set.',
      'A lock, when the state needs mutual exclusion anyway.',
      'Final fields, for values fixed at construction.',
      '`Thread.interrupt()` with `isInterrupted()` checks, the built-in way to ask a thread to stop.',
    ],
    comparison: {
      caption: 'Ways to share state between threads, and what each one promises.',
      columns: ['Tool', 'Visibility', 'Atomic compound actions', 'Typical use'],
      rows: [
        ['Plain field', 'None promised', 'No', 'State that one thread owns'],
        ['Final field', 'Yes, once constructed', 'Nothing changes', 'Immutable values and settings'],
        ['Volatile field', 'Yes, on every read and write', 'No', 'Flags, single-writer values, immutable snapshots'],
        ['Atomic variable', 'Yes', 'Yes, for one variable', 'Counters, compare-and-set'],
        ['synchronized', 'Yes, for code under the same lock', 'Yes, any block', 'Several fields that change together'],
      ],
    },
  },
  inTheJdk: [
    {
      api: '`Thread.interrupt()` and `Thread.isInterrupted()`',
      explanation: 'The built-in stop request: interrupting a thread sets a flag the thread can check, and wakes it from `sleep`, `wait` or `join` with an `InterruptedException`.',
    },
    {
      api: '`java.util.concurrent.atomic.AtomicBoolean`',
      explanation: 'A boolean with volatile reads and writes plus `compareAndSet`, handy when a flag such as "already started" must flip exactly once.',
    },
    {
      api: 'The memory consistency rules of `java.util.concurrent`',
      explanation: 'The package documentation promises happens-before edges: putting an object into a `BlockingQueue` happens-before taking it out, and a task’s work happens-before `Future.get()` returns.',
    },
    {
      api: '`String` and the `java.time` classes',
      explanation: 'Immutable types: their state is fixed when they are built, so threads can share them freely, and a volatile reference to one is all a "current value" needs.',
    },
  ],
  interview: {
    whenToMention:
      'When the design has a background worker with a stop or shutdown, a configuration that gets refreshed, or a status that one thread updates and others read. Say which field is volatile and why, and say that compound updates still need a lock or an atomic.',
    sayItLikeThis: [
      'The worker polls a `volatile boolean running`; the write in `stop()` happens-before its next read, so it always stops.',
      'Settings are an immutable record behind a `volatile` reference, so readers see the old settings or the new ones, never a mix.',
      '`volatile` here is only for visibility; the counter that several threads update is an `AtomicLong`.',
    ],
    followUps: [
      {
        q: 'What does happens-before mean?',
        a: 'It is the memory model’s promise of visibility: if one action happens-before another, the second sees the first’s effects. You get it from program order, unlocking then locking the same monitor, a volatile write then a read of it, `Thread.start()`, `Thread.join()`, and the hand-offs in `java.util.concurrent`.',
      },
      {
        q: 'Why do final fields matter for thread safety?',
        a: 'The memory model guarantees that once a constructor finishes, any thread that sees the object sees its final fields correctly set, even if the reference was shared without a lock. It holds only if `this` does not escape during construction.',
      },
      {
        q: 'How would you stop a worker thread in production code?',
        a: 'A volatile flag works for a loop that checks it. If the worker can block in sleep, wait or a blocking queue, interrupt it as well so it wakes up; with an executor, `shutdownNow()` does the interrupting for you.',
      },
    ],
    redFlags: [
      'A stop flag that is neither volatile nor guarded by a lock.',
      'Using `volatile` to make `count++` thread-safe.',
      'Publishing an object with mutable fields through a plain field, then changing it.',
      'Letting `this` escape from a constructor, for example by starting a thread there.',
    ],
  },
  mistakes: [
    'Leaving a stop flag plain because the program stops fine in testing. It works until the loop is compiled, and then it may never stop.',
    'Treating volatile as a lock. It makes writes visible but leaves `count++` and check-then-act just as broken.',
    'Changing a shared object’s fields one at a time instead of replacing it whole, so readers can see half of a change.',
    'Starting a thread or registering a listener inside a constructor, so another thread can see the object before it is fully built.',
    'Fixing a visibility bug with `Thread.sleep`. A pause can hide it for a while; only a happens-before edge fixes it.',
  ],
  quiz: [
    {
      kind: 'predictOutput',
      id: 'vol-q1',
      prompt: 'A barista thread reads and writes two plain static fields, and main uses `start()` and `join()`. What does the program print?',
      snippetId: 'visibility-volatile-start-join',
      distractors: ['barista sees 1\nmain sees 42, ready true', 'barista sees 7\nmain sees 7, ready false', 'barista sees 1\nmain sees 1, ready false'],
      distractorWhy: [
        'main writes 7 before calling `start()`, and `start()` happens-before everything the new thread does, so the barista sees 7.',
        '`join()` returning happens-after everything the barista did, so main sees its writes even though the fields are not volatile.',
        'Both hand-offs are happens-before edges: the barista sees main’s 7, and main sees the barista’s 42 and true.',
      ],
      why: 'start() makes main’s earlier write of 7 visible to the barista, and join() makes the barista’s writes visible to main. No volatile is needed when every hand-off is ordered like this.',
    },
    {
      kind: 'single',
      id: 'vol-q2',
      prompt: 'A worker loops `while (running) { count++; }` on a plain boolean. Main sets `running = false`, yet the worker never stops. Why?',
      options: [
        {
          text: 'Nothing orders main’s write before the worker’s reads, so the compiler may read running once and loop on that copy forever.',
          correct: true,
          why: 'With no happens-before edge, Java never promises the worker sees the write, and hoisting the read out of the loop is allowed.',
        },
        { text: 'Main’s write was lost because two threads wrote running at once.', correct: false, why: 'Only main writes the flag. The worker never reads the new value; nothing was overwritten.' },
        { text: 'Writes to a boolean are not atomic in Java.', correct: false, why: 'They are atomic. Atomicity is not the problem here; visibility is.' },
        { text: 'The worker spins too fast for the processor to notice the change.', correct: false, why: 'Speed has nothing to do with it. Without volatile or a lock, the worker is simply not required to look again.' },
      ],
    },
    {
      kind: 'multi',
      id: 'vol-q3',
      prompt: 'Which changes guarantee that the worker sees `stop()`?',
      options: [
        { text: 'Make `running` volatile', correct: true, why: 'A volatile write happens-before every later read of the same field.' },
        { text: 'Replace it with an `AtomicBoolean`', correct: true, why: 'Its get() and set() have the same visibility guarantees as a volatile field.' },
        {
          text: 'Read and write it only inside methods synchronized on the same object',
          correct: true,
          why: 'Unlocking happens-before the next lock of the same monitor, so the worker’s next synchronized read sees the write.',
        },
        { text: 'Add `Thread.sleep(1)` inside the loop', correct: false, why: 'It often works in practice, but sleep carries no visibility guarantee; it only hides the bug.' },
        { text: 'Make `running` static', correct: false, why: 'A static field is still a plain field: shared, but with no promise about visibility.' },
      ],
    },
    {
      kind: 'single',
      id: 'vol-q4',
      prompt: 'Two tills both run `sold++` on a `volatile int sold`. Is the count safe?',
      options: [
        {
          text: 'No: volatile makes each write visible, but the read, the add and the write can still interleave and lose sales.',
          correct: true,
          why: 'volatile gives visibility, not atomicity. Use an AtomicInteger or a lock.',
        },
        { text: 'Yes: volatile makes each operation atomic.', correct: false, why: 'Only single reads and single writes of a volatile are atomic, and `sold++` is a read followed by a write.' },
        { text: 'Yes, as long as the tills run on different processors.', correct: false, why: 'Running truly in parallel makes the race more likely, not less.' },
        { text: 'No, because a volatile field cannot be incremented.', correct: false, why: 'It compiles happily, which is exactly what makes the mistake easy.' },
      ],
    },
    {
      kind: 'single',
      id: 'vol-q5',
      prompt: 'The manager publishes `new BoardSettings("Last orders", 5)`, a record, through a plain field with no lock. A board thread that sees the new object is guaranteed to see what inside it?',
      options: [
        {
          text: 'The title "Last orders" and maxOrders 5, because a record’s fields are final',
          correct: true,
          why: 'Final fields are visible once the constructor finishes. The board may be slow to see the new reference itself, which is why the example makes it volatile.',
        },
        { text: 'Possibly null and 0, the default values', correct: false, why: 'That can happen to non-final fields of an object published without synchronization, but not to final ones.' },
        { text: 'Nothing at all, because records are not thread-safe', correct: false, why: 'A record with immutable components is a textbook example of an object that is safe to share.' },
        { text: 'Whatever values the manager set last, even if it changes them later', correct: false, why: 'A record cannot change after construction; new settings mean a new object.' },
      ],
    },
  ],
  takeaways: [
    'Without a happens-before edge, Java does not promise that one thread ever sees another’s write, so a plain stop flag may never stop anything.',
    '`volatile` makes every read see the latest write and publishes everything written before it; use it for flags, single-writer values and references to immutable objects.',
    'Final fields and immutable objects are safe to share once built, and `volatile` never makes a compound action atomic.',
  ],
  deeper: [
    {
      title: 'the Java memory model in one paragraph',
      blocks: [
        {
          kind: 'prose',
          md: 'The rules live in chapter 17 of the Java Language Specification, rewritten by Java Specification Request (JSR) 133 for Java 5. They say which values a read may return: any write not ordered after it by happens-before is allowed, which is what gives compilers and processors room to reorder. A program with no data races, where every conflicting pair of accesses is ordered by happens-before, behaves as if its actions ran one at a time in some order.',
        },
      ],
    },
    {
      title: 'thread safety: do not let this escape',
      blocks: [
        {
          kind: 'prose',
          md: 'Final fields are safe only if the constructor finishes before anyone else sees the object. Starting a thread in a constructor, or handing `this` to a listener there, lets another thread see the object half-built. Create the object first, then start or register it from outside, as `Main` starts the board thread only after building `BoardRefresher`.',
        },
      ],
    },
    {
      title: 'stopping threads: interruption',
      blocks: [
        {
          kind: 'prose',
          md: 'A volatile flag stops a loop that checks it, but not a thread asleep or blocked in `queue.take()`. Java’s built-in stop request is interruption: `thread.interrupt()` sets a flag the thread can test with `Thread.currentThread().isInterrupted()`, and wakes blocking calls with an `InterruptedException`. `ExecutorService.shutdownNow()` interrupts its workers in exactly this way.',
        },
      ],
    },
    {
      title: 'the classic form',
      blocks: [
        {
          kind: 'prose',
          md: '`volatile` has been in Java from the start, but only since Java 5 does a volatile write publish everything written before it. Under the old memory model, [[double-checked-locking|double-checked locking]] was broken even with a volatile field; today it works with one, and the holder idiom avoids the question altogether.',
        },
        {
          kind: 'callout',
          tone: 'simplification',
          md: 'The stepper draws the board thread’s copy as one box. In practice it may be a register the just-in-time compiler chose, a store buffer or a cache; the memory model does not care which, only whether a happens-before edge exists.',
        },
      ],
    },
  ],
  flashcards: [
    { front: 'Why might a thread never see another thread’s write?', back: 'Without a happens-before edge, Java promises nothing: the compiler may keep a copy in a register, and caches may delay the write.' },
    { front: 'What does volatile guarantee?', back: 'Every read sees the latest write to that field, and everything the writer did before the write becomes visible too.' },
    { front: 'What does volatile not guarantee?', back: 'Atomicity. count++ on a volatile field still loses updates.' },
    { front: 'Name three happens-before edges.', back: 'Unlocking then locking the same monitor; a volatile write then a read of it; Thread.start() and Thread.join().' },
    { front: 'Why are final fields safe to share?', back: 'Once the constructor finishes, any thread that sees the object sees its final fields set, provided this did not escape.' },
    { front: 'What is safe publication?', back: 'Handing an object to other threads so they see it fully built: final fields, a volatile or atomic reference, or a lock.' },
    { front: 'Does Thread.sleep fix a visibility bug?', back: 'No. It can hide one for a while; only a happens-before edge fixes it.' },
  ],
  glossaryTerms: [
    'memory-visibility',
    'volatile-keyword',
    'happens-before',
    'safe-publication',
    'final-keyword',
    'immutable',
    'record',
    'thread',
    'thread-safe',
    'race-condition',
    'read-modify-write',
    'compound-action',
    'atomic-variable',
    'synchronized-keyword',
    'double-checked-locking',
    'jvm',
  ],
  related: ['race-conditions', 'synchronized', 'atomics-cas', 'thread-safe-classes', 'singleton', 'immutability-records'],
};

export default visibilityVolatileLesson;
