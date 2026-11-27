import type { PatternScenePreset, StandardLesson, UmlDiagram } from '../types';
import { countTouched, unitFiles, unitOutput } from '../java';

const U = 'lessons/lesson-9-7-atomics-cas';

/** Step 1: CroissantStock keeps its count in an AtomicInteger that no caller can reach. */
const stockDiagram: UmlDiagram = {
  classes: [
    {
      id: 'till',
      name: 'Till',
      kind: 'class',
      x: 2,
      y: 2,
      fields: [{ visibility: '-', name: 'stock', type: 'CroissantStock', isFinal: true }],
      methods: [{ visibility: '+', name: 'sellCroissant', params: '', returns: 'boolean' }],
    },
    {
      id: 'stock',
      name: 'CroissantStock',
      kind: 'class',
      x: 42,
      y: 2,
      fields: [{ visibility: '-', name: 'left', type: 'AtomicInteger', isFinal: true }],
      methods: [
        { visibility: '+', name: 'trySell', params: '', returns: 'boolean' },
        { visibility: '+', name: 'left', params: '', returns: 'int' },
      ],
    },
    {
      id: 'atomic',
      name: 'AtomicInteger',
      kind: 'class',
      x: 42,
      y: 22,
      fields: [],
      methods: [
        { visibility: '+', name: 'get', params: '', returns: 'int' },
        { visibility: '+', name: 'incrementAndGet', params: '', returns: 'int' },
        { visibility: '+', name: 'getAndIncrement', params: '', returns: 'int' },
        { visibility: '+', name: 'addAndGet', params: 'delta: int', returns: 'int' },
        { visibility: '+', name: 'compareAndSet', params: 'expected: int, newValue: int', returns: 'boolean' },
        { visibility: '+', name: 'updateAndGet', params: 'f: IntUnaryOperator', returns: 'int' },
      ],
    },
  ],
  relations: [
    { id: 'r-stock', from: 'till', to: 'stock', kind: 'association', navigable: true, label: 'stock', toMultiplicity: '1' },
    { id: 'r-left', from: 'stock', to: 'atomic', kind: 'association', navigable: true, label: 'left', toMultiplicity: '1' },
  ],
};

/** Step 2: two sellers read the same count; one compare-and-set wins, the other retries. */
export const casScene: PatternScenePreset = {
  title: 'Two sellers, one croissant count',
  nodes: [
    { id: 'till', label: 'till : Thread', lines: ['seen: -', 'next: -'], x: 2, y: 3 },
    { id: 'app', label: 'app : Thread', lines: ['seen: -', 'next: -'], x: 2, y: 21 },
    { id: 'left', label: 'left : AtomicInteger', lines: ['value: 2'], x: 46, y: 12 },
  ],
  links: [
    { id: 'l-till', from: 'till', to: 'left' },
    { id: 'l-app', from: 'app', to: 'left' },
  ],
  steps: [
    {
      caption: 'Two croissants are left. The till and the app both want one at the same moment, and neither takes a lock.',
      code: 'AtomicInteger left = new AtomicInteger(2);',
      focus: ['left'],
    },
    {
      caption: 'Both read the count and see 2. Nothing has changed yet.',
      code: 'int seen = left.get(); // both threads',
      update: { till: { lines: ['seen: 2', 'next: -'] }, app: { lines: ['seen: 2', 'next: -'] } },
      signals: [
        { path: ['till', 'left'], label: 'get()' },
        { path: ['app', 'left'], label: 'get()' },
        { path: ['left', 'till'], label: '2', back: true, wave: 1 },
        { path: ['left', 'app'], label: '2', back: true, wave: 1 },
      ],
    },
    {
      caption: 'Each works out the new count from what it saw: 2 - 1 = 1.',
      code: 'int next = seen - 1;',
      update: { till: { lines: ['seen: 2', 'next: 1'] }, app: { lines: ['seen: 2', 'next: 1'] } },
      focus: ['till', 'app'],
    },
    {
      caption: 'The till asks first: if the count is still 2, make it 1. It is, so the write happens and compareAndSet returns true.',
      code: 'left.compareAndSet(2, 1) // the till: true',
      update: { left: { lines: ['value: 1'] } },
      badges: { till: 'sold one' },
      signals: [
        { path: ['till', 'left'], label: 'compareAndSet(2, 1)' },
        { path: ['left', 'till'], label: 'true', back: true, wave: 1 },
      ],
    },
    {
      caption: 'The app asks the same question, but the count is 1 now, not 2. Nothing is written, and compareAndSet returns false.',
      code: 'left.compareAndSet(2, 1) // the app: false',
      badges: { app: 'lost: it is 1, not 2' },
      signals: [
        { path: ['app', 'left'], label: 'compareAndSet(2, 1)' },
        { path: ['left', 'app'], label: 'false', back: true, wave: 1 },
      ],
    },
    {
      caption: "Instead of giving up, or writing over the till's sale, the app starts again from a fresh read: 1 left, so the new count is 0.",
      code: 'seen = left.get(); next = seen - 1; // the retry',
      update: { app: { lines: ['seen: 1', 'next: 0'] } },
      signals: [
        { path: ['app', 'left'], label: 'get()' },
        { path: ['left', 'app'], label: '1', back: true, wave: 1 },
      ],
    },
    {
      caption: 'This time nobody got in first, so the write happens. Two croissants, two sales, and no lock was ever taken.',
      code: 'left.compareAndSet(1, 0) // the app: true',
      update: { left: { lines: ['value: 0'] } },
      badges: { app: 'sold one on the retry' },
      signals: [
        { path: ['app', 'left'], label: 'compareAndSet(1, 0)' },
        { path: ['left', 'app'], label: 'true', back: true, wave: 1 },
      ],
    },
    {
      caption: 'The next customer at the till reads 0, and trySell stops before compareAndSet and returns false. The count never goes below zero.',
      code: 'if (seen == 0) return false;',
      update: { till: { lines: ['seen: 0', 'next: -'] } },
      badges: { till: 'sold out' },
      signals: [
        { path: ['till', 'left'], label: 'get()' },
        { path: ['left', 'till'], label: '0', back: true, wave: 1 },
      ],
    },
  ],
};

const STOCK_ORDER = ['CroissantStock.java', 'Till.java', 'OrderApp.java', 'Kiosk.java', 'StockTest.java', 'WindowDisplayTest.java'];

const before = unitFiles(`${U}/before`, { order: STOCK_ORDER });
const beforeChanged = unitFiles(`${U}/before-changed`, { order: STOCK_ORDER });
const after = unitFiles(`${U}/after`, { order: STOCK_ORDER });
const afterChanged = unitFiles(`${U}/after-changed`, { order: STOCK_ORDER });

export const atomicsCasLesson: StandardLesson = {
  id: 'atomics-cas',
  module: 'm9',
  order: 7,
  number: '9.7',
  title: 'Atomics and compare-and-set, or saving only if nobody changed it',
  idea: 'Atomic variables update a value in one indivisible step without a lock, and compare-and-set writes only if the value is still what you saw, so a thread that loses simply looks again and retries.',
  minutes: 13,
  prerequisites: ['race-conditions', 'visibility-volatile', 'explicit-locks'],
  outcomes: [
    'Replace a check-then-act on shared state with a compare-and-set retry loop that never loses an update.',
    'Keep values that change together in one immutable object inside an AtomicReference, and count busy statistics with a LongAdder.',
    'Explain in an interview what lock-free means, when atomics beat locks, and when they do not.',
  ],
  analogy: {
    title: 'Save only if nobody changed it since you looked',
    body: 'You open a shared document, read it, and type your change. When you press save, a careful editor first checks whether anyone else saved since you opened it. If nobody did, your version goes in; if someone did, nothing is overwritten, and you reload, look again and redo your change.\n\nCompare-and-set is that save button for a single variable. Nobody locks the document while you think, and nobody\'s change is silently lost.',
  },
  pain: {
    story:
      "Daily Grind bakes croissants every morning, and when they're gone, they're gone. The tills and the new phone app sell them from one `CroissantStock`, which counts them in an `AtomicInteger`, so every single call on it is [[thread-safe]]. Each seller checks that a croissant is left, then takes one. It works, and the tests pass.",
    code: unitFiles(`${U}/pain`, { order: ['CroissantStock.java', 'Till.java', 'OrderApp.java', 'Main.java'] }),
    changeRequest: '"The phone app goes live tomorrow. At 8 am it takes dozens of orders a second, at the same moments as the tills."',
    hurts: [
      "Checking and taking are two calls. Between the till's `left()` and its `takeOne()`, the app can take the same croissant: run the code, and the replay ends with -1 croissants.",
      'The selling rule is copied into `Till` and `OrderApp`, so changing it, for example to keep one back, means editing both.',
      'Wrapping both calls in a lock would fix the race, but then every sale at 8 am would wait for every other sale.',
    ],
  },
  steps: [
    {
      title: 'One indivisible step',
      md: '`count++` looks like one step but is a [[read-modify-write]] of three: read, add one, write back. An [[atomic variable]] such as `AtomicInteger` does all three as one indivisible step: no thread can see or change the value halfway through `incrementAndGet()`, and no lock is taken. Its `get()` and `set()` also behave like a [[volatile]] field, so every thread sees the latest value.\n\nBut each call is atomic only on its own. The pain\'s `if (stock.left() > 0) stock.takeOne();` is two atomic calls with a gap between them, a [[check-then-act]], which is one kind of [[compound action]], and two sellers can both slip through that gap.',
      diagram: {
        kind: 'uml',
        diagram: stockDiagram,
        caption: '`CroissantStock` keeps its count in a private `AtomicInteger`, and `Till` can only ask it to sell. The atomic class offers single-step updates, including `compareAndSet`.',
        title: 'CroissantStock and its AtomicInteger',
      },
    },
    {
      title: 'Save only if nobody changed it',
      md: "[[compare-and-set|Compare-and-set]] closes the gap. `left.compareAndSet(2, 1)` means: if the count is still 2, make it 1, and tell me whether you did. The check and the write happen as one step in the processor, so no other thread can get in between them. Step through two sellers who both saw two croissants: one wins, and the other finds out it lost instead of writing over the winner's sale.",
      diagram: { kind: 'visualizer', id: 'cas-retry', preset: casScene, caption: 'Read, compute, compare-and-set; the loser reads again and retries.' },
    },
    {
      title: 'Retry until you win',
      md: 'A failed compare-and-set writes nothing, so the loser simply starts again: read the new value, decide again, try again. That loop is the whole of `trySell`, and it never takes a lock. Someone wins every round, so the café keeps selling even if one seller\'s thread is paused halfway, which is what [[lock-free]] means. `updateAndGet` and `getAndUpdate` run this loop for you and call your function again after a conflict, so that function must have no [[side-effect|side effects]].',
      diagram: {
        kind: 'code',
        files: unitFiles(`${U}/example`, { only: ['CroissantStock.java'] }),
        runnable: false,
        caption: 'trySell: read, check the rule, compare-and-set, and loop when another seller got in first.',
      },
    },
    {
      title: 'Several values at once: AtomicReference',
      md: 'Sometimes several values must change together, such as every price on a menu. Separate atomic fields cannot do it, because another thread could see one updated and the other not. Put the values in one [[immutable]] object and keep it in an `AtomicReference`: readers call `get()` and never wait, and a writer builds a new object and swaps it in with `compareAndSet`, retrying if someone swapped first. Because `compareAndSet` compares references with `==`, never change the object inside; always replace it.',
      diagram: {
        kind: 'code',
        files: unitFiles(`${U}/reference`, { order: ['MenuBoard.java', 'Menu.java', 'Main.java'] }),
        runnable: true,
        mainClass: 'dailygrind.menu.Main',
        output: unitOutput(`${U}/reference`),
        caption: 'A lock-free cousin of the read-write lock from the last lesson: tills read the menu without waiting, and two raises at the same moment never lose one.',
      },
      callout: {
        tone: 'javaNote',
        md: '`updateAndGet` arrived in Java 8, together with lambdas. On older Java, you write the read, compute and `compareAndSet` loop by hand, exactly as `trySell` does.',
      },
    },
    {
      title: 'Counters that many threads bump: LongAdder',
      md: 'An `AtomicLong` keeps one number that every thread updates, so when a dozen tills bump a sales counter at once, they all fight over the same memory. A [[LongAdder]] spreads the count over several cells, so busy threads mostly touch different ones, and `sum()` adds the cells up when you ask. It only adds: there is no compare-and-set, and a sum taken while threads are still adding may miss the newest updates. Use it for statistics you read now and then, and keep `AtomicLong` for sequence numbers and anything you check before you change.',
      diagram: {
        kind: 'table',
        columns: ['', 'AtomicLong', 'LongAdder'],
        rows: [
          ['Where updates go', 'One shared value', 'Spread over several cells'],
          ['Many threads adding at once', 'They fight over one value, so each update slows down', 'They mostly touch different cells, so updates stay fast'],
          ['Reading the total', 'get() is exact and cheap', 'sum() adds the cells up; it is slower, and not a snapshot while threads still add'],
          ['compareAndSet', 'Yes', 'No: it only adds'],
          ['A good fit for', 'IDs, sequence numbers, values you check before changing', 'Statistics read now and then: sales, hits, visits'],
        ],
        caption: 'Both are lock-free and thread-safe. The difference is where many writers collide.',
      },
    },
  ],
  example: {
    intro:
      'Two files: `CroissantStock` with its compare-and-set loop, and a `Main` where four sellers serve ten customers each from a case of 24 croissants, counting with `LongAdder`s. Turn on line notes for the reasoning behind each line.',
    files: unitFiles(`${U}/example`, { order: ['CroissantStock.java', 'Main.java'] }),
    mainClass: 'dailygrind.bakery.Main',
    lineNotes: {
      'dailygrind/bakery/CroissantStock.java:7': 'The count lives in one private AtomicInteger. No caller can reach it to do its own check-then-act.',
      'dailygrind/bakery/CroissantStock.java:19': 'Look: read the count once into seen. Every decision below is made on this one value.',
      'dailygrind/bakery/CroissantStock.java:20': 'The rule, checked against what we saw. With nothing left, there is nothing to write.',
      'dailygrind/bakery/CroissantStock.java:23': 'Save only if nobody changed it since we looked: compare with seen and write seen - 1, as one atomic step.',
      'dailygrind/bakery/CroissantStock.java:26': 'A false means another seller got in first. Nothing was written, so the loop simply reads again.',
      'dailygrind/bakery/CroissantStock.java:35': 'addAndGet adds the batch in one atomic step and returns the new count. Adding has no rule to check, so no loop is needed.',
      'dailygrind/bakery/Main.java:14': 'A LongAdder: many threads add to it at once, and the total is read only at the end.',
      'dailygrind/bakery/Main.java:23': 'Four sellers race for the same croissants. trySell settles each one with compare-and-set.',
      'dailygrind/bakery/Main.java:34': 'join() before reading the totals, so the output is the same on every run.',
      'dailygrind/bakery/Main.java:37': "sum() adds up the LongAdder's cells. With every seller finished, the total is exact.",
    },
    output: unitOutput(`${U}/example`),
  },
  beforeAfter: {
    intro:
      'Here are the croissant sellers written both ways, each with its tests: every seller checking and taking by itself, and a `CroissantStock` that does both in one compare-and-set. Then the same change request lands on each.',
    changeRequest: '"Keep the last croissant in the case for the window display."',
    before,
    beforeChanged,
    after,
    afterChanged,
    filesTouched: { before: countTouched(before, beforeChanged), after: countTouched(after, afterChanged) },
    summary:
      'Before, the selling rule is copied into `Till`, `OrderApp` and `Kiosk`, so all three change, each with its own copy of the new constant. After, only `CroissantStock.java` changes: one condition inside its compare-and-set loop. Both versions add the same new test.',
  },
  exerciseId: 'atomics-cas-order-numbers',
  visualizerIds: ['cas-retry'],
  tryIt:
    "Daily Grind's pickup numbers start again at 1 every morning. `OrderNumbers` hands them out from a `synchronized` method, so a till that stalls inside it holds up every other till. Make it lock-free: keep today's date and the last number together in one immutable record inside an `AtomicReference`, and swap it with compare-and-set. The concurrency tests run 50 times; the animation replays a lost compare-and-set and its retry.",
  whenToUse: {
    useWhen: [
      'The shared state is one value, such as a counter, a sequence number or a stock level, or a few values that fit in one immutable object.',
      'Updates are quick and safe to repeat, so a thread that loses a compare-and-set can simply try again.',
      'Many threads update a statistic that is read only now and then: a `LongAdder`.',
    ],
    avoidWhen: [
      'An update spans several objects that cannot live in one immutable value. Use a lock.',
      'The update has side effects that must happen exactly once, such as charging a card or sending a message, because a retry would repeat them.',
      'Contention is so heavy that threads spend more time retrying than working. A lock lets them wait in line instead.',
    ],
    costs: [
      'Retry loops are easy to get subtly wrong, such as a check with `get()` followed by a separate write.',
      'Values that change together must be copied into a new object on every change.',
      'Under heavy contention, threads waste work on attempts that fail.',
    ],
    alternatives: [
      'A `synchronized` method or a `ReentrantLock`, when the update is slow or spans several objects.',
      'A `ConcurrentHashMap` with `merge`, when you need one counter per key.',
      'Confinement: each thread counts on its own, and the totals are added after `join()`.',
    ],
    comparison: {
      caption: 'Four ways to keep shared numbers right, compared.',
      columns: ['Tool', 'Blocks other threads?', 'On a conflict', 'Best for'],
      rows: [
        ['synchronized or a Lock', 'Yes, while it is held', 'Others wait their turn', 'Updates that span several values or take time'],
        ['AtomicInteger, AtomicLong', 'No', 'compareAndSet fails, and you retry', 'Counters, sequence numbers, stock levels'],
        ['AtomicReference to an immutable object', 'No', 'compareAndSet fails, and you retry', 'Several values that change together'],
        ['LongAdder', 'No', 'Hardly any: threads add to different cells', 'Statistics written often and read rarely'],
      ],
    },
  },
  inTheJdk: [
    {
      api: '`Executors.defaultThreadFactory()`',
      explanation: 'Names threads such as pool-1-thread-3 with two `AtomicInteger` counters, one for pools and one for threads: a lock-free ID generator in the Java Development Kit (JDK).',
    },
    {
      api: '`ThreadPoolExecutor`',
      explanation: "Packs the pool's run state and its worker count into one `AtomicInteger` called `ctl`, and changes both with a single `compareAndSet`, the same idea as keeping two values in one immutable object.",
    },
    {
      api: '`java.util.concurrent.ConcurrentLinkedQueue`',
      explanation: 'A queue with no locks at all: adding and removing are compare-and-set loops on the links between its nodes.',
    },
    {
      api: '`ConcurrentHashMap`, counting its entries',
      explanation: 'Its size is kept in cells adapted from `LongAdder`, so threads that add keys at the same moment do not fight over one counter.',
    },
  ],
  interview: {
    whenToMention:
      'When the shared state is a single value, or a few values that can live in one immutable object: a counter, a sequence number, a stock level or a current snapshot. Say that compare-and-set gives thread safety without a lock, and say what happens on a conflict: the loser reads again and retries.',
    sayItLikeThis: [
      'Order numbers come from an `AtomicLong`, so `incrementAndGet` gives every till a different number without a lock.',
      "Selling the last croissant is check-then-act, so I'll do it in one compare-and-set loop: read the count, stop at zero, and only write if nobody changed it since I looked.",
      "For the sales counter I'll use a `LongAdder`, because every till writes to it constantly and we only read the total for reports.",
    ],
    followUps: [
      {
        q: 'What happens when a compare-and-set fails?',
        a: 'Nothing is written, and it returns false. The loop reads the new value, decides again and retries. Some thread always succeeds, so the system as a whole keeps making progress, which is what lock-free means.',
      },
      {
        q: 'When would you choose a lock over atomics?',
        a: "When an update spans several variables that can't be packed into one immutable object, when the work has side effects that must not repeat, or when contention is so heavy that threads would spin on retries. A lock makes them wait in line instead.",
      },
      {
        q: 'What is the ABA problem?',
        a: 'A value goes from A to B and back to A between your read and your compare-and-set, so the compare-and-set succeeds although things changed in between. Counters rarely care; linked structures can, and `AtomicStampedReference` pairs the reference with a version number to catch it.',
      },
    ],
    redFlags: [
      '`if (count.get() > 0) count.decrementAndGet();`: an atomic check followed by an atomic act is still a race.',
      'Printing, saving or sending inside a function passed to `updateAndGet`, which may run more than once.',
      'A `volatile` field incremented with `count++`, as if `volatile` made the increment atomic.',
      'Two atomic fields that must change together, updated one after the other.',
    ],
  },
  mistakes: [
    'Checking with `get()` and acting with a separate call. Each call is atomic, but the pair is not.',
    'Putting side effects inside the function given to `updateAndGet` or `getAndUpdate`. After a conflict it runs again, and the side effect happens twice.',
    'Updating two related atomic fields separately instead of keeping both in one immutable object inside an `AtomicReference`.',
    'Changing the object an `AtomicReference` points to instead of replacing it. `compareAndSet` compares references, so changes inside the object go unseen.',
    'Counting a statistic that every thread hammers with an `AtomicLong`, where a `LongAdder` would let the threads stop fighting over one value.',
  ],
  quiz: [
    {
      kind: 'predictOutput',
      id: 'cas-q1',
      prompt: 'One thread works with an `AtomicInteger`. What does the program print?',
      snippetId: 'atomics-cas-basics',
      distractors: ['true\ntrue\n3\n3\n5\n10', 'true\nfalse\n4\n5\n6\n12', 'true\nfalse\n4\n4\n5\n10'],
      distractorWhy: [
        'compareAndSet writes only if the value is still the expected one. After the first call it is 4, not 5, so the second call writes nothing and returns false.',
        'getAndIncrement returns the value from before it added one, so it prints 4 and leaves 5 behind. incrementAndGet then returns the value after adding, 6.',
        'getAndIncrement returned 4 but still added one, so the value was 5 when incrementAndGet made it 6, and updateAndGet doubled 6 to 12.',
      ],
      why: 'The first compareAndSet finds 5 and writes 4; the second expects 5, finds 4 and writes nothing. getAndIncrement returns the old value, 4, and leaves 5; incrementAndGet returns the new value, 6; updateAndGet doubles it to 12.',
    },
    {
      kind: 'single',
      id: 'cas-q2',
      prompt:
        'One croissant is left. The till and the app both run `if (left.get() > 0) left.decrementAndGet();` at the same moment, on an `AtomicInteger`. What can happen?',
      options: [
        {
          text: 'Both see 1, both decrement, and the count ends at -1',
          correct: true,
          why: 'Each call is atomic, but the check and the decrement are two calls. Both threads can pass the check before either one decrements.',
        },
        {
          text: 'Only one can decrement, because AtomicInteger stays locked between get and decrementAndGet',
          correct: false,
          why: 'An atomic variable holds no lock between calls. Atomicity covers one call, not a sequence of calls.',
        },
        {
          text: 'The second decrementAndGet throws, because the value would go below zero',
          correct: false,
          why: 'AtomicInteger has no lower limit and happily goes to -1, which is why the rule must live inside a compare-and-set loop.',
        },
        {
          text: 'The count ends at 0, because decrementAndGet checks the value first',
          correct: false,
          why: 'decrementAndGet subtracts one whatever the value is. Only compareAndSet checks before it writes.',
        },
      ],
    },
    {
      kind: 'order',
      id: 'cas-q3',
      prompt: 'Put the steps of a compare-and-set retry loop in order.',
      items: ['Read the current value with get()', 'Work out the new value from what you read', 'Call compareAndSet with the value you read and the new value', 'If it returned false, go back to the first step'],
      why: 'compareAndSet needs the value you saw, so reading comes first and computing second. A false means another thread changed the value in between and nothing was written, so you start again from a fresh read.',
    },
    {
      kind: 'single',
      id: 'cas-q4',
      prompt: 'Twelve tills add to a "drinks sold today" counter thousands of times an hour, and the total is read once, at closing. Which fits best?',
      options: [
        {
          text: 'A LongAdder',
          correct: true,
          why: 'It spreads the additions over cells, so busy tills rarely touch the same memory, and one sum() at closing is cheap enough.',
        },
        {
          text: 'An AtomicLong',
          correct: false,
          why: 'It is correct, but every till updates the same value, so under heavy traffic they slow each other down. It is the better choice when you need the exact value often.',
        },
        { text: 'A volatile long, increased with count++', correct: false, why: 'volatile makes the value visible, not the increment atomic. Two tills can read the same count and lose a sale.' },
        { text: 'A plain long, read at closing', correct: false, why: 'Without any synchronization, increments get lost, and the final read may not even see the latest value.' },
      ],
    },
    {
      kind: 'multi',
      id: 'cas-q5',
      prompt: 'Which statements about `AtomicReference.compareAndSet(expected, newValue)` are true?',
      options: [
        { text: 'It compares references with `==`, not with `equals()`', correct: true, why: 'It checks that the reference still points at the very object you read, which is why you pass the object get() returned.' },
        {
          text: 'It works best when the objects it points to are immutable',
          correct: true,
          why: 'Changing an object in place leaves the reference unchanged, so compareAndSet cannot tell anything happened. Replace objects instead.',
        },
        { text: 'If another thread swapped in a new object first, it writes nothing and returns false', correct: true, why: 'That is the point: the loser finds out, and retries with the new object.' },
        { text: 'It locks the reference while it compares', correct: false, why: 'It is a single processor instruction. No Java lock is taken, so no thread ever waits for it.' },
      ],
    },
  ],
  takeaways: [
    'An atomic variable makes one read-modify-write indivisible, without a lock, but two atomic calls in a row are still two steps.',
    'compareAndSet writes only if the value is still what you saw; in a loop, the loser reads again and retries, so no update is lost and no thread waits.',
    'Keep values that change together in one immutable object inside an AtomicReference, and count busy statistics with LongAdder.',
  ],
  deeper: [
    {
      title: 'the ABA problem',
      blocks: [
        {
          kind: 'prose',
          md: 'Compare-and-set checks that the value is the same, not that nothing happened. If the croissant count goes from 2 to 1 and a fresh batch takes it back to 2 between your read and your write, your compare-and-set still succeeds. For a count, that is fine, because 2 croissants are 2 croissants.',
        },
        {
          kind: 'prose',
          md: 'For a linked structure it can matter: a node removed and put back looks unchanged, though its neighbours moved. `AtomicStampedReference` pairs the reference with a version number that goes up on every change, so a value that came back still fails the check. Lesson 9.13 uses the same idea, [[version-number|version numbers]], on domain objects.',
        },
      ],
    },
    {
      title: 'thread safety: what atomics promise',
      blocks: [
        {
          kind: 'prose',
          md: "Every `get()` and `set()` on an atomic variable has the memory effects of a [[volatile]] read and write: a value one thread writes is visible to the next `get()` in any other thread, along with everything that thread wrote before it. That is why `MenuBoard.current()` needs no lock. Atomics make one variable safe; anything that must stay consistent across several variables needs one immutable object, or a lock.",
        },
      ],
    },
    {
      title: 'modern Java: VarHandle',
      blocks: [
        {
          kind: 'prose',
          md: "Java 9 added `VarHandle`, which gives compare-and-set on an ordinary field without wrapping it in an atomic object. The JDK's own concurrent classes use it; before Java 9, application code did the same job with `AtomicIntegerFieldUpdater` and its cousins. Application code rarely needs either: the atomic classes say what they do more clearly.",
        },
      ],
    },
    {
      title: 'the classic form: a synchronized counter',
      blocks: [
        {
          kind: 'prose',
          md: 'Before the atomic classes arrived in Java 5, a shared counter was a `synchronized` method around `count++`. It is still correct, and still a fine choice when the update must change several fields at once. What atomics add is speed under contention, and the guarantee that a paused thread can never hold the others up.',
        },
        {
          kind: 'callout',
          tone: 'simplification',
          md: 'The croissant loop retries straight away. Under very heavy contention, real code may back off briefly between attempts, or switch to a lock so that threads wait in line instead of spinning.',
        },
      ],
    },
  ],
  flashcards: [
    { front: 'What does compareAndSet(expected, newValue) do?', back: 'As one atomic step, it writes newValue only if the current value equals expected, and returns whether it wrote.' },
    { front: 'What are the steps of a compare-and-set retry loop?', back: 'Read the value, compute the new value from it, call compareAndSet; if it returns false, start again from a fresh read.' },
    { front: 'incrementAndGet or getAndIncrement?', back: 'Both add one atomically. incrementAndGet returns the new value; getAndIncrement returns the old one.' },
    { front: 'Why can updateAndGet call your function more than once?', back: 'It runs a compare-and-set loop: after a conflict it calls the function again on the new value. Keep the function free of side effects.' },
    { front: 'When does LongAdder beat AtomicLong?', back: 'When many threads add often and the total is read rarely, like statistics. It spreads updates over cells, and sum() adds them up.' },
    { front: 'How do you update two values atomically without a lock?', back: 'Put both in one immutable object, and swap it with AtomicReference.compareAndSet, retrying on a conflict.' },
    { front: 'What does lock-free mean?', back: 'No thread waits for a lock. If one thread stalls halfway, the others still finish their updates.' },
  ],
  glossaryTerms: [
    'atomic-variable',
    'compare-and-set',
    'lock-free',
    'long-adder',
    'compound-action',
    'race-condition',
    'thread-safe',
    'thread',
    'concurrency',
    'immutable',
    'volatile-keyword',
    'synchronized-keyword',
    'side-effect',
    'record',
    'clock',
    'lambda',
    'read-modify-write',
    'check-then-act',
    'version-number',
  ],
  related: ['explicit-locks', 'concurrent-collections', 'optimistic-pessimistic', 'immutability-records', 'thread-safe-classes', 'testing-concurrency'],
};

export default atomicsCasLesson;
