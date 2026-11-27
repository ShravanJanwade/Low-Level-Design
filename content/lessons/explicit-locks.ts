import type { SequenceSpec, StandardLesson, ThreadTimelinePreset, UmlDiagram } from '../types';
import { countTouched, unitFile, unitFiles, unitOutput } from '../java';

const U = 'lessons/lesson-9-6-explicit-locks';

/** Step 1: MenuPrices keeps a ReentrantLock beside the map it guards. */
const lockDiagram: UmlDiagram = {
  classes: [
    {
      id: 'prices',
      name: 'MenuPrices',
      kind: 'class',
      x: 2,
      y: 2,
      fields: [
        { visibility: '-', name: 'prices', type: 'Map<String, Long>', isFinal: true },
        { visibility: '-', name: 'lock', type: 'Lock', isFinal: true },
      ],
      methods: [
        { visibility: '+', name: 'priceOf', params: 'item: String', returns: 'long' },
        { visibility: '+', name: 'board', params: '', returns: 'String' },
        { visibility: '+', name: 'reprice', params: 'changes: Map<String, Long>', returns: 'void' },
      ],
    },
    {
      id: 'lock',
      name: 'Lock',
      kind: 'interface',
      x: 58,
      y: 2,
      fields: [],
      methods: [
        { visibility: '+', name: 'lock', params: '', returns: 'void', isAbstract: true },
        { visibility: '+', name: 'unlock', params: '', returns: 'void', isAbstract: true },
        { visibility: '+', name: 'tryLock', params: '', returns: 'boolean', isAbstract: true },
        { visibility: '+', name: 'tryLock', params: 'time: long, unit: TimeUnit', returns: 'boolean', isAbstract: true },
        { visibility: '+', name: 'lockInterruptibly', params: '', returns: 'void', isAbstract: true },
        { visibility: '+', name: 'newCondition', params: '', returns: 'Condition', isAbstract: true },
      ],
    },
    {
      id: 'reentrant',
      name: 'ReentrantLock',
      kind: 'class',
      x: 58,
      y: 30,
      fields: [],
      methods: [
        { visibility: '+', name: 'ReentrantLock', params: 'fair: boolean', returns: '' },
        { visibility: '+', name: 'getHoldCount', params: '', returns: 'int' },
        { visibility: '+', name: 'isHeldByCurrentThread', params: '', returns: 'boolean' },
      ],
    },
  ],
  relations: [
    { id: 'r-lock', from: 'prices', to: 'lock', kind: 'association', navigable: true, label: 'lock', toMultiplicity: '1', field: 'lock' },
    { id: 'r-reentrant', from: 'reentrant', to: 'lock', kind: 'realization' },
  ],
};

/** Step 5: the read-write version that the example runs. */
const readWriteDiagram: UmlDiagram = {
  classes: [
    {
      id: 'prices',
      name: 'MenuPrices',
      kind: 'class',
      x: 2,
      y: 2,
      fields: [
        { visibility: '-', name: 'prices', type: 'Map<String, Long>', isFinal: true },
        { visibility: '-', name: 'lock', type: 'ReadWriteLock', isFinal: true },
      ],
      methods: [
        { visibility: '+', name: 'priceOf', params: 'item: String', returns: 'long' },
        { visibility: '+', name: 'tryPriceOf', params: 'item, timeout, unit', returns: 'OptionalLong' },
        { visibility: '+', name: 'board', params: '', returns: 'Map<String, Long>' },
        { visibility: '+', name: 'reprice', params: 'changes: Map<String, Long>', returns: 'void' },
      ],
    },
    {
      id: 'rw',
      name: 'ReadWriteLock',
      kind: 'interface',
      x: 62,
      y: 2,
      fields: [],
      methods: [
        { visibility: '+', name: 'readLock', params: '', returns: 'Lock', isAbstract: true },
        { visibility: '+', name: 'writeLock', params: '', returns: 'Lock', isAbstract: true },
      ],
    },
    {
      id: 'rrw',
      name: 'ReentrantReadWriteLock',
      kind: 'class',
      x: 60,
      y: 22,
      fields: [],
      methods: [
        { visibility: '+', name: 'ReentrantReadWriteLock', params: 'fair: boolean', returns: '' },
        { visibility: '+', name: 'getReadLockCount', params: '', returns: 'int' },
        { visibility: '+', name: 'isWriteLocked', params: '', returns: 'boolean' },
      ],
    },
    {
      id: 'till',
      name: 'Till',
      kind: 'class',
      x: 2,
      y: 32,
      fields: [{ visibility: '-', name: 'prices', type: 'MenuPrices', isFinal: true }],
      methods: [{ visibility: '+', name: 'ring', params: 'item: String', returns: 'String' }],
    },
  ],
  relations: [
    { id: 'r-prices', from: 'till', to: 'prices', kind: 'association', navigable: true, label: 'prices', toMultiplicity: '1' },
    { id: 'r-rw', from: 'prices', to: 'rw', kind: 'association', navigable: true, label: 'lock', toMultiplicity: '1' },
    { id: 'r-rrw', from: 'rrw', to: 'rw', kind: 'realization' },
  ],
};

/** Step 2: a till that will wait at most 50 ms for the read lock. */
const tryLockSequence: SequenceSpec = {
  participants: [
    { id: 'till', label: 'till: Till' },
    { id: 'prices', label: 'prices: MenuPrices' },
    { id: 'read', label: 'readLock: Lock' },
  ],
  messages: [
    {
      from: 'till',
      to: 'prices',
      label: 'tryPriceOf("mocha", 50, ms)',
      kind: 'sync',
      caption: 'The manager is in the middle of a reprice and holds the write lock. A till asks for the mocha price, but will wait at most 50 milliseconds.',
    },
    { from: 'prices', to: 'read', label: 'tryLock(50, ms)', kind: 'sync', caption: 'MenuPrices passes the same limit to its read lock. While a writer holds the lock, no reader may enter.' },
    { from: 'read', to: 'prices', label: 'false', kind: 'return', caption: 'Fifty milliseconds pass with the write lock still held, so tryLock gives up and returns false.' },
    {
      from: 'prices',
      to: 'till',
      label: 'OptionalLong.empty()',
      kind: 'return',
      caption: 'MenuPrices never touches the map without the lock. It answers "no price", and the till shows "prices updating, try again" instead of freezing.',
    },
    { from: 'till', to: 'prices', label: 'tryPriceOf("mocha", 50, ms)', kind: 'sync', caption: 'A moment later the reprice is done, and the customer tries again.' },
    { from: 'prices', to: 'read', label: 'tryLock(50, ms)', kind: 'sync', caption: 'This time no writer holds the lock.' },
    { from: 'read', to: 'prices', label: 'true', kind: 'return', caption: 'tryLock returns true at once. Only now does this thread hold the read lock.' },
    { from: 'prices', to: 'read', label: 'unlock()', kind: 'sync', caption: 'MenuPrices reads the price, then unlocks in its finally block.' },
    { from: 'read', to: 'prices', label: '', kind: 'return', caption: 'The read lock is free again.' },
    { from: 'prices', to: 'till', label: 'OptionalLong[525]', kind: 'return', caption: 'The till gets the new price. It waited only as long as it chose to.' },
  ],
};

/** Step 6: readers share the read lock while the manager waits for the write lock. */
export const readersTimeline: ThreadTimelinePreset = {
  title: 'Two tills reading, the manager repricing',
  threads: [
    { id: 'till1', label: 'Till 1' },
    { id: 'till2', label: 'Till 2' },
    { id: 'manager', label: 'Manager' },
  ],
  locks: [{ id: 'write', label: 'write lock' }],
  shared: [{ id: 'readers', label: 'readers in', value: '0' }],
  steps: [
    {
      thread: 'till1',
      action: 'readLock().lock()',
      shared: { readers: '1' },
      caption: 'Till 1 takes the read lock to look up a latte. The lock counts the readers inside: one so far.',
    },
    {
      thread: 'till2',
      action: 'readLock().lock()',
      shared: { readers: '2' },
      caption: 'Till 2 asks for the read lock too and gets it straight away. Readers change nothing, so they can share.',
    },
    {
      thread: 'manager',
      action: 'writeLock().lock()',
      states: { manager: 'blocked' },
      caption: 'The manager asks for the write lock to change a price. A writer must work alone, so it waits for both readers to leave.',
    },
    { thread: 'till1', action: 'read latte → 450', caption: 'Till 1 reads 450. No reprice can land in the middle of its read.' },
    {
      thread: 'till1',
      action: 'readLock().unlock()',
      shared: { readers: '1' },
      caption: 'Till 1 lets go of the read lock. Till 2 is still reading, so the manager keeps waiting.',
    },
    { thread: 'till2', action: 'readLock().unlock()', shared: { readers: '0' }, caption: 'Till 2 lets go too. No readers are left inside.' },
    { thread: 'manager', action: 'gets write lock', owner: { write: 'manager' }, caption: 'The manager wakes up holding the write lock. From now on it works alone.' },
    {
      thread: 'till1',
      action: 'readLock().lock()',
      states: { till1: 'blocked' },
      caption: 'Till 1 comes back for another latte. While a writer holds the lock, even a reader has to wait.',
    },
    { thread: 'manager', action: 'latte = 475', caption: 'The manager changes the price. No till can see the menu halfway through the change.' },
    { thread: 'manager', action: 'writeLock().unlock()', owner: { write: null }, caption: 'The manager releases the write lock.' },
    {
      thread: 'till1',
      action: 'read latte → 475',
      shared: { readers: '1' },
      states: { manager: 'done' },
      caption: 'Till 1 wakes up holding the read lock and sees the new price, 475. It never saw half a reprice.',
    },
    {
      thread: 'till1',
      action: 'readLock().unlock()',
      shared: { readers: '0' },
      states: { till2: 'done' },
      caption: 'Till 1 lets go. Readers shared the lock, and the writer had it to itself.',
    },
  ],
};

const MENU_ORDER = ['MenuPrices.java', 'Till.java', 'PriceBoard.java', 'MenuEditor.java', 'MenuTest.java'];

const before = unitFiles(`${U}/before`, { order: MENU_ORDER });
const beforeChanged = unitFiles(`${U}/before-changed`, { order: MENU_ORDER });
const after = unitFiles(`${U}/after`, { order: MENU_ORDER });
const afterChanged = unitFiles(`${U}/after-changed`, { order: MENU_ORDER });

export const explicitLocksLesson: StandardLesson = {
  id: 'explicit-locks',
  module: 'm9',
  order: 6,
  number: '9.6',
  title: 'Explicit locks, or locks that can time out and let readers share',
  idea: 'An explicit lock is an object you lock and unlock yourself, which buys what synchronized cannot do: timeouts, fairness, several conditions, and a read-write split that lets readers share.',
  minutes: 14,
  prerequisites: ['synchronized', 'race-conditions', 'exceptions'],
  outcomes: [
    'Use a ReentrantLock safely: lock before try, unlock in finally, and tryLock with a timeout when a thread must not wait forever.',
    'Guard read-heavy shared data with a ReadWriteLock, and wait for a change of state with a Condition.',
    'Explain in an interview when an explicit lock beats synchronized, and when it does not.',
  ],
  analogy: {
    title: 'A library reading room',
    body: "In a library's reading room, any number of people can read the same reference book at once, because reading doesn't change it. When the librarian needs to correct the book, she waits until the readers have left, then works alone, and anyone who arrives meanwhile waits at the door.\n\nA plain lock is a room with one chair, so even readers queue. A read-write lock is the reading room: readers share, and a writer works alone.",
  },
  pain: {
    story:
      "Daily Grind's tills look up a price on every sale, the menu board above the counter shows every price, and the manager changes them a few times a day. All three share one `HashMap` of prices, and each class guards it with its own `synchronized (prices)` block. It works, and the tests pass.",
    code: unitFiles(`${U}/pain`, { order: ['Till.java', 'PriceBoard.java', 'MenuEditor.java', 'Main.java'] }),
    changeRequest:
      '"Tills must keep selling during the evening reprice. Reading prices shouldn\'t make tills wait for each other, and a till should give up after 50 milliseconds instead of freezing."',
    hurts: [
      'The locking rule is written out in `Till`, `PriceBoard` and `MenuEditor`. Changing it means editing all three, and a new class that forgets `synchronized (prices)` breaks thread safety without a single error.',
      '`synchronized` has no shared mode: two tills that only read still queue for the same lock, one at a time.',
      '`synchronized` cannot time out either. A till blocked on it waits for as long as the reprice takes.',
    ],
  },
  steps: [
    {
      title: 'A lock you can hold',
      md: "A [[ReentrantLock]] is a lock you can see: an object with `lock()` and `unlock()`. `synchronized` takes and releases its lock for you; with an explicit lock, you call `lock()` just before `try` and `unlock()` first thing in `finally`, so an exception can never leave it held. Like `synchronized`, it is [[reentrant]]: the thread that holds it may lock it again, and it is free once every `lock()` has had its `unlock()`.\n\nKeep the lock `private final`, right beside the data it guards. `MenuPrices` owns both the map and its lock, so `Till` and `PriceBoard` just call its methods and never lock anything themselves.",
      diagram: {
        kind: 'umlCode',
        title: 'MenuPrices owns its lock',
        diagram: lockDiagram,
        files: unitFiles(`${U}/after`, { only: ['MenuPrices.java'] }),
        caption: '`MenuPrices` keeps a `ReentrantLock` in a private field, and `ReentrantLock` implements the `Lock` interface. Every method has the same shape: lock, try, finally unlock.',
      },
    },
    {
      title: 'Give up instead of waiting forever',
      md: 'A thread that reaches a `synchronized` block waits as long as it takes. [[tryLock]] lets it choose: `tryLock()` answers at once, and `tryLock(50, TimeUnit.MILLISECONDS)` waits at most 50 milliseconds, returning `false` if the lock never came free. Only a `true` means you hold the lock, so the `try` and the `unlock()` belong inside that branch. `lockInterruptibly()` is a third way in: it waits, but stops with an `InterruptedException` if another thread interrupts it.',
      diagram: {
        kind: 'sequence',
        spec: tryLockSequence,
        caption: 'A till asks for a price while the manager holds the write lock, then again once the reprice is done.',
        title: 'Sequence of a till that will not wait more than 50 ms',
      },
    },
    {
      title: 'Fair or fast, and the other extras',
      md: 'By default a `ReentrantLock` is unfair: when it is released, a thread that arrives at that moment can take it ahead of threads that have waited longer. That keeps the lock busy and fast, but an unlucky thread can wait a long time, which is called [[starvation]]. `new ReentrantLock(true)` makes a [[lock fairness|fair lock]] that serves waiting threads in arrival order, at a real cost in speed. The table lists what an explicit lock adds, and the one thing it takes away.',
      diagram: {
        kind: 'table',
        columns: ['', 'synchronized', 'ReentrantLock'],
        rows: [
          ['Taking and releasing', 'Automatic, at the start and end of the block', 'You call lock(), then unlock() in finally'],
          ['Giving up after a while', 'Not possible', 'tryLock(50, MILLISECONDS) returns false'],
          ['Stopping when interrupted', 'Not possible', 'lockInterruptibly() throws InterruptedException'],
          ['Serving waiters in order', 'Never promised', 'new ReentrantLock(true), a fair lock'],
          ['Waiting for a change', 'One wait set per object: wait() and notifyAll()', 'As many Conditions as you need'],
          ['Letting readers share', 'Not possible', 'ReentrantReadWriteLock'],
        ],
        caption: 'Both are reentrant, and both make changes visible to the next thread that takes the lock. The explicit lock adds options, and the duty to unlock.',
      },
    },
    {
      title: 'Wait for a change with a Condition',
      md: 'Sometimes a thread holds the lock but cannot go on yet, like a server who finds the pickup shelf empty. A [[Condition]], made by `lock.newCondition()`, lets it wait: `await()` releases the lock and sleeps until another thread calls `signal()`, then takes the lock back before returning. One lock can have several conditions, so `PickupShelf` keeps `notEmpty` for servers and `notFull` for baristas, and each `signal()` wakes the right kind of thread. Always call `await()` in a `while` loop that checks the state again, because a woken thread can find it changed once more.',
      diagram: {
        kind: 'code',
        files: unitFiles(`${U}/conditions`, { order: ['PickupShelf.java', 'Main.java'] }),
        runnable: true,
        mainClass: 'dailygrind.counter.Main',
        output: unitOutput(`${U}/conditions`),
        caption: 'A shelf with room for two cups, between a barista and a server. Run it: five drinks pass through in order.',
      },
      callout: {
        tone: 'intuition',
        md: 'This shelf is a bounded buffer, the heart of [producer-consumer](/learn/m9/producer-consumer). There, a [[BlockingQueue]] gives you exactly this behavior, ready-made.',
      },
    },
    {
      title: 'Readers share, a writer works alone',
      md: 'Prices are read on every sale and changed a few times a day. A [[ReadWriteLock]] fits that shape: it is a pair of locks, where any number of threads can hold the read lock together, but the write lock goes to one thread, and only when no reader is inside. `MenuPrices` takes `lock.readLock()` in `priceOf`, `tryPriceOf` and `board`, and `lock.writeLock()` in `reprice`, so a reprice of several prices lands all at once. `Till` never sees any of this; it calls `tryPriceOf` and nothing else.',
      diagram: {
        kind: 'uml',
        diagram: readWriteDiagram,
        caption: '`ReentrantReadWriteLock` implements `ReadWriteLock`, which hands out two `Lock` objects. `MenuPrices` holds the read-write lock, and `Till` holds `MenuPrices`.',
        title: 'MenuPrices with a read-write lock',
      },
    },
    {
      title: 'Watch two tills and the manager',
      md: 'Step through two tills reading while the manager reprices. The last column counts the readers inside: two at once, which a plain lock never allows. The manager waits until the count falls to zero, and while it holds the write lock, even a reader waits.',
      diagram: {
        kind: 'visualizer',
        id: 'lock-timeline',
        preset: readersTimeline,
        caption: 'Readers share the read lock; the writer waits for all of them, then works alone.',
      },
    },
  ],
  example: {
    intro:
      'Three files: `MenuPrices` with its read-write lock, a `Till` that never waits more than 50 milliseconds, and a `Main` where the manager reprices while the board is being read. Turn on line notes for the reasoning behind each line.',
    files: unitFiles(`${U}/example`, { order: ['MenuPrices.java', 'Till.java', 'Main.java'] }),
    mainClass: 'dailygrind.menu.Main',
    lineNotes: {
      'dailygrind/menu/MenuPrices.java:14': 'The comment names the lock that guards the map, so whoever edits this class next knows the rule.',
      'dailygrind/menu/MenuPrices.java:15': 'A private final lock beside the data it guards. No caller can lock it, forget it, or hold it too long.',
      'dailygrind/menu/MenuPrices.java:23': 'lock() comes just before try. Inside the try, a failed lock() would reach finally and unlock a lock this thread never held.',
      'dailygrind/menu/MenuPrices.java:27': 'unlock() in finally runs on every way out, including the exception lookUp throws for a drink that is not on the menu.',
      'dailygrind/menu/MenuPrices.java:34': 'Wait at most this long for the read lock, then give up and get false.',
      'dailygrind/menu/MenuPrices.java:35': 'No lock, so no touching the map and no unlock(). The caller gets an empty answer instead.',
      'dailygrind/menu/MenuPrices.java:48': 'The board copies every price under one read lock, so it can never show half of a reprice.',
      'dailygrind/menu/MenuPrices.java:56': 'Checking the new prices happens before taking the lock, so the write lock is held only for the putAll.',
      'dailygrind/menu/MenuPrices.java:57': 'The write lock waits until no reader holds the read lock, then keeps everyone else out.',
      'dailygrind/menu/MenuPrices.java:65': 'A private helper that expects its caller to hold the read lock, and says so.',
      'dailygrind/menu/Till.java:9': 'A named constant for how long a customer may wait, instead of a bare 50.',
      'dailygrind/menu/Till.java:19': 'The till never sees the lock. It asks MenuPrices for a price and says how long it is willing to wait.',
      'dailygrind/menu/Till.java:21': 'A busy lock becomes a message for the customer, not a frozen counter.',
      'dailygrind/menu/Main.java:16': 'Each reprice raises both drinks together, so a mocha always costs 50 cents more than a latte.',
      'dailygrind/menu/Main.java:22': 'Meanwhile this thread reads the board again and again, racing the manager.',
      'dailygrind/menu/Main.java:23': 'A board copied halfway through a reprice would break the 50-cent gap. The read and write locks make that impossible.',
      'dailygrind/menu/Main.java:27': 'join() before printing, so the output is the same on every run.',
    },
    output: unitOutput(`${U}/example`),
  },
  beforeAfter: {
    intro:
      'Here are the menu classes written both ways, each with its tests: every class locking the shared map itself, and a `MenuPrices` that keeps a `ReentrantLock` beside the map. Then the same change request lands on each.',
    changeRequest: '"Tills read prices all day. Let them read at the same time; only a reprice should make them wait."',
    before,
    beforeChanged,
    after,
    afterChanged,
    filesTouched: { before: countTouched(before, beforeChanged), after: countTouched(after, afterChanged) },
    summary:
      'Before, the locking rule lives in every class that touches the map, so `Till`, `PriceBoard`, `MenuEditor` and the test that wires them all change to share one `ReadWriteLock`. After, only `MenuPrices.java` changes: its `ReentrantLock` becomes a `ReentrantReadWriteLock`, and no caller notices.',
  },
  exerciseId: 'explicit-locks-price-cache',
  visualizerIds: ['lock-timeline'],
  tryIt:
    "Daily Grind's `PriceCache` keeps head office's prices close to the tills. It is thread-safe, but every method is `synchronized`, so tills wait for each other even when they only read. Rebuild it around a `ReentrantReadWriteLock`, and load a missing drink only once even when several tills miss it together. The concurrency tests run 50 times; the timeline replays two tills sharing the read lock while the manager waits.",
  whenToUse: {
    useWhen: [
      'You need something `synchronized` cannot do: give up after a timeout, stop waiting when interrupted, serve threads in order, or wait on several conditions.',
      'Shared data is read far more often than it is written, such as prices, settings or a cache, and each read takes a little while.',
      'A thread must never wait forever, so that it can back off and retry instead of hanging.',
    ],
    avoidWhen: [
      'A plain `synchronized` method does the job. It is shorter, and it can never be left locked.',
      'Writes are about as common as reads. A read-write lock then costs more than it saves.',
      'A [[ConcurrentHashMap]] or an [[atomic variable]] already gives you the safety you need.',
    ],
    costs: [
      'Every `lock()` needs an `unlock()` in `finally`. Forget one, and the lock stays held.',
      'More choices to get wrong: fairness, timeouts, which of the two locks to take, and the rule that a read lock never upgrades.',
      'A read-write lock does more bookkeeping per call than a plain lock, which only pays off when readers really overlap.',
    ],
    alternatives: [
      '`synchronized`, the default when you need none of the extras.',
      'A `ConcurrentHashMap` for a shared map, which keeps other keys available while one is updated.',
      'An [[immutable]] snapshot of the prices, swapped through one [[volatile]] field, when readers must never wait at all.',
      '`StampedLock`, for very read-heavy code that can retry an optimistic read.',
    ],
    comparison: {
      caption: 'Four ways to guard shared state, compared.',
      columns: ['Tool', 'Readers at once', 'Timeout', 'Released for you'],
      rows: [
        ['synchronized', 'One', 'No', 'Yes, when the block ends'],
        ['ReentrantLock', 'One', 'Yes, with tryLock', 'No: unlock() in finally'],
        ['ReentrantReadWriteLock', 'Many, or one writer', 'Yes, with tryLock', 'No: unlock() in finally'],
        ['StampedLock', 'Many, plus optimistic reads', 'Yes', 'No, and it is not reentrant'],
      ],
    },
  },
  inTheJdk: [
    {
      api: '`java.util.concurrent.ArrayBlockingQueue`',
      explanation: 'One `ReentrantLock` guards the whole queue, with two conditions, `notEmpty` and `notFull`: `take()` awaits `notEmpty` and `put()` awaits `notFull`. It is the pickup shelf from this lesson, built into the Java Development Kit (JDK).',
    },
    {
      api: '`java.util.concurrent.LinkedBlockingQueue`',
      explanation: 'Two `ReentrantLock`s, `putLock` and `takeLock`, so threads adding at the tail and threads taking from the head use different locks and rarely wait for each other.',
    },
    {
      api: '`java.util.concurrent.ThreadPoolExecutor`',
      explanation: 'Guards its set of worker threads with a private `ReentrantLock` named `mainLock`, kept beside the data it protects, just like `MenuPrices`.',
    },
  ],
  interview: {
    whenToMention:
      'When shared state is read far more than it is written, such as a price list, a configuration or an in-memory cache, or when a thread must not wait forever for a lock. Say why `synchronized` is not enough before you reach for an explicit lock.',
    sayItLikeThis: [
      "Prices are read on every sale and changed a few times a day, so I'll guard them with a `ReentrantReadWriteLock`: tills share the read lock, and a reprice takes the write lock alone.",
      "The lock stays private inside `MenuPrices`, so callers can't forget it, and I can change the locking in one file.",
      'The till uses `tryLock` with a 50-millisecond timeout, so a long reprice shows a message instead of freezing the counter.',
    ],
    followUps: [
      {
        q: 'Why not just use synchronized?',
        a: "`synchronized` is simpler and releases itself, so it's my default. I switch to `ReentrantLock` only for something it can't do: a timeout with `tryLock`, an interruptible wait, fairness, several conditions, or shared readers with a read-write lock.",
      },
      {
        q: 'When does a ReadWriteLock make things worse?',
        a: 'When writes are frequent or reads are tiny. Each lock and unlock costs more than with a plain lock, and with many writers the readers keep waiting anyway. Measure first; for a shared map, a `ConcurrentHashMap` is often the better answer.',
      },
      {
        q: 'What is lock upgrading, and why does it deadlock?',
        a: 'Asking for the write lock while still holding the read lock. The write lock waits for every reader to leave, including you, so you wait forever. Release the read lock, take the write lock, then check the state again, because another thread may have changed it in the gap.',
      },
    ],
    redFlags: [
      '`lock()` without a matching `unlock()` in a `finally` block.',
      'Choosing a fair lock or a read-write lock without a reason tied to how the data is used.',
      'Exposing the lock, or asking callers to lock around calls.',
      'Calling slow or unknown code, such as a network request, while holding a write lock.',
    ],
  },
  mistakes: [
    'Calling `unlock()` outside `finally`. One exception leaves the lock held, and every thread after it waits forever.',
    'Ignoring what `tryLock` returns. The thread carries on without the lock, and its `unlock()` then throws `IllegalMonitorStateException`.',
    'Asking for the write lock while holding the read lock, which deadlocks the thread with itself.',
    'Waiting on a `Condition` with `if` instead of `while`, so a thread that wakes up acts on a state that has changed again.',
    'Making every lock fair "to be safe", which slows every hand-over for a guarantee most code never needs.',
  ],
  quiz: [
    {
      kind: 'predictOutput',
      id: 'lck-q1',
      prompt: 'One thread works with a `ReentrantReadWriteLock`. What does the program print?',
      snippetId: 'explicit-locks-read-write',
      distractors: ['2\ntrue\ntrue\ntrue\ntrue 1', '1\nfalse\ntrue\ntrue\ntrue 1', '2\nfalse\ntrue\nfalse\ntrue 0'],
      distractorWhy: [
        'The thread holds two read locks when it asks for the write lock, and the write lock waits for every reader, this thread included. That tryLock returns false: a read lock cannot be upgraded.',
        'getReadLockCount counts every hold. The same thread took the read lock twice, so the count is 2.',
        'A thread that holds the write lock may also take the read lock; that is how a writer downgrades. So the last tryLock succeeds, and one read hold is counted.',
      ],
      why: 'The read lock counts two holds, and a reader cannot take the write lock, even from its own thread. Once both reads are released, the write lock is free, and its holder may take the read lock too, which leaves the lock write-locked with one read hold.',
    },
    {
      kind: 'single',
      id: 'lck-q2',
      prompt: 'Why does `unlock()` belong in a `finally` block?',
      options: [
        {
          text: 'So the lock is released even when the code inside throws',
          correct: true,
          why: 'An explicit lock is never released for you. Without finally, one exception leaves it held, and every later caller waits forever.',
        },
        { text: 'Because Java only allows `unlock()` inside `finally`', correct: false, why: 'You may call unlock() anywhere. finally is simply the only place that runs on every way out of the method.' },
        { text: 'So the next thread gets the lock in arrival order', correct: false, why: 'The order depends on fairness, chosen when the lock is created, not on where unlock() is written.' },
        { text: 'Because `finally` is what makes the lock reentrant', correct: false, why: 'A ReentrantLock is reentrant whatever you do. finally is about always releasing it.' },
      ],
    },
    {
      kind: 'spotLines',
      id: 'lck-q3',
      prompt:
        'This tip jar has three bugs: a lock that can stay held forever, an update that can happen without the lock, and a wait that can end too early. Click the line where each one is.',
      file: unitFile(`${U}/quiz-spot`, 'TipJar.java'),
      answerLines: [22, 27, 40],
      why: {
        22: 'unlock() is not in a finally block. When line 18 throws for a bad tip, the method leaves with the lock still held, and every till after it waits forever.',
        27: 'The result of tryLock is ignored. If the jar stays busy past 10 ms, this thread changes cents without the lock, and line 32 then unlocks a lock it never held, which throws IllegalMonitorStateException.',
        40: 'await() belongs in a while loop. The manager can wake when a small tip arrives, or for no reason at all, and must check the amount again before sharing out.',
      },
    },
    {
      kind: 'single',
      id: 'lck-q4',
      prompt: 'Which shared data is the best fit for a `ReadWriteLock`?',
      options: [
        {
          text: "The café's menu prices, read on every sale and changed a few times a day",
          correct: true,
          why: 'Many readers and rare writers is the shape a read-write lock pays off for: tills share the read lock almost all the time.',
        },
        { text: 'The number of drinks sold today, increased on every sale', correct: false, why: 'Every access is a write, so readers never share. A plain lock or an atomic counter fits better.' },
        { text: 'A queue of orders that baristas take one at a time', correct: false, why: 'Taking an order changes the queue, so every access is a write. A BlockingQueue is made for this.' },
        { text: 'A local variable inside one method', correct: false, why: 'Only the thread running the method can see a local variable, so it needs no lock at all.' },
      ],
    },
    {
      kind: 'multi',
      id: 'lck-q5',
      prompt: 'Which of these can a `ReentrantLock` do that `synchronized` cannot?',
      options: [
        { text: 'Give up after a timeout, with `tryLock(50, MILLISECONDS)`', correct: true, why: 'A thread blocked on synchronized waits as long as it takes; tryLock lets the thread decide.' },
        { text: 'Hand itself to waiting threads in arrival order', correct: true, why: 'new ReentrantLock(true) creates a fair lock. synchronized never promises any order.' },
        { text: 'Keep separate wait sets, such as `notFull` and `notEmpty`', correct: true, why: 'Each newCondition() call makes another one. A synchronized object has a single wait set.' },
        { text: 'Let the thread that holds it take it again', correct: false, why: 'Both are reentrant: a thread inside a synchronized method can call another synchronized method on the same object.' },
        { text: 'Release itself when the block ends', correct: false, why: 'That is the advantage of synchronized. An explicit lock is released only when you call unlock().' },
      ],
    },
  ],
  takeaways: [
    'An explicit lock is an object: call lock() just before try and unlock() in finally, and keep the lock private beside the data it guards.',
    'Reach for ReentrantLock only for what synchronized cannot do: tryLock with a timeout, fairness, interruptible waits, or several Conditions.',
    'A ReadWriteLock lets many readers in at once and a writer in alone; it pays off when reads far outnumber writes.',
  ],
  deeper: [
    {
      title: 'lock downgrading, and why upgrading deadlocks',
      blocks: [
        {
          kind: 'prose',
          md: "A thread holding the write lock may take the read lock and then release the write lock. That is a downgrade: it finishes a change and keeps reading without letting a writer in between. The reverse is impossible. Two readers that both tried to upgrade would each wait for the other to leave, forever, a [[deadlock]], so `ReentrantReadWriteLock` makes the write lock wait for every reader, including the thread asking.",
        },
        {
          kind: 'prose',
          md: 'That is why the cache in the exercise looks a drink up under the read lock, releases it, and only then takes the write lock to load the drink. Between the two, another till may have loaded it already, so the code checks the map again before calling head office.',
        },
      ],
    },
    {
      title: 'thread safety: what unlock guarantees',
      blocks: [
        {
          kind: 'prose',
          md: "Everything a thread wrote before `unlock()` is visible to the next thread that takes the same lock. The `Lock` documentation promises the same memory rules as `synchronized`, so the price a manager writes under the write lock is the price the next reader sees. Writes made without any lock get no such promise, which is why `tryPriceOf` returns without touching the map when `tryLock` fails.",
        },
      ],
    },
    {
      title: 'modern Java: StampedLock and virtual threads',
      blocks: [
        {
          kind: 'prose',
          md: "Java 8 added `StampedLock`, whose `tryOptimisticRead()` takes no lock at all: you read the fields, then call `validate(stamp)`, and fall back to a real read lock only if a writer got in. It is faster for very read-heavy data, but it is not reentrant and has no conditions, so it suits small, careful classes.",
        },
        {
          kind: 'callout',
          tone: 'javaNote',
          md: 'With Java 21 virtual threads, a virtual thread that blocked inside `synchronized` stayed pinned to its carrier thread, so some libraries moved busy paths to `ReentrantLock`, which never pins. Java 24 removed most of that pinning, and `synchronized` is a fine default again.',
        },
      ],
    },
    {
      title: 'the classic form: wait and notifyAll',
      blocks: [
        {
          kind: 'prose',
          md: 'Before `java.util.concurrent` arrived in Java 5, the only way to wait for a change was `wait()` and `notifyAll()` inside `synchronized`. Each object has a single wait set, so baristas and servers waiting on one shelf all woke on every change, and each had to check whether the change was meant for it. Interviewers on older code still ask about it: the rules are the same, including calling `wait()` in a `while` loop.',
        },
        {
          kind: 'callout',
          tone: 'simplification',
          md: 'The example keeps prices in a `HashMap` in memory and makes every reprice a few map writes, so holding the write lock is cheap. If a reprice had to fetch prices from head office, fetch them first, then take the write lock only to swap them in.',
        },
      ],
    },
  ],
  flashcards: [
    { front: 'Where do lock() and unlock() go?', back: 'lock() just before try, and unlock() first thing in finally, so an exception can never leave the lock held.' },
    { front: 'What does tryLock(50, MILLISECONDS) do when the lock stays busy?', back: 'It returns false after 50 ms. The thread does not hold the lock, so it must not touch the guarded data or call unlock().' },
    { front: 'What does a fair lock promise, and what does it cost?', back: 'Waiting threads get the lock in arrival order, so none starves. It is slower, which is why ReentrantLock is unfair by default.' },
    { front: 'Why must await() sit in a while loop?', back: 'A thread can wake up and find the state changed again, or wake for no reason at all, so it checks again before acting.' },
    { front: 'Who can hold a ReadWriteLock at the same time?', back: 'Any number of readers, or one writer with no readers.' },
    { front: 'Can a thread upgrade a read lock to a write lock?', back: 'No: it would wait for itself forever. Release the read lock, take the write lock, and check the state again. Downgrading from write to read is allowed.' },
    { front: 'When is a ReadWriteLock worth it?', back: 'When reads far outnumber writes and each read takes a little while. Otherwise a plain lock is simpler and often faster.' },
  ],
  glossaryTerms: [
    'reentrant-lock',
    'try-lock',
    'lock-fairness',
    'condition-variable',
    'read-write-lock',
    'synchronized-keyword',
    'volatile-keyword',
    'thread',
    'thread-safe',
    'concurrency',
    'race-condition',
    'finally-block',
    'immutable',
    'blocking-queue',
    'concurrent-hash-map',
    'atomic-variable',
    'reentrant',
    'starvation',
    'deadlock',
  ],
  related: ['synchronized', 'deadlock', 'producer-consumer', 'atomics-cas', 'concurrent-collections', 'thread-safe-classes'],
};

export default explicitLocksLesson;
