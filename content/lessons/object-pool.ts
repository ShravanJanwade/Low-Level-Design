import type { PatternScenePreset, SequenceSpec, StandardLesson, StateSpec, UmlDiagram } from '../types';
import { countTouched, unitFile, unitFiles, unitOutput } from '../java';

const U = 'lessons/lesson-5-7-object-pool';

/** Step 1: without a pool, every sale pays for a new connection. */
const painSequence: SequenceSpec = {
  participants: [
    { id: 'till', label: 'till: Till' },
    { id: 'server', label: 'server: LoyaltyServer' },
    { id: 'c1', label: 'c1: LoyaltyConnection' },
    { id: 'c2', label: 'c2: LoyaltyConnection' },
  ],
  messages: [
    { from: 'till', to: 'server', label: 'connect()', kind: 'sync', caption: 'Sale one: the till asks the server for a connection.' },
    { from: 'server', to: 'c1', label: 'new LoyaltyConnection(...)', kind: 'create', caption: 'A brand-new connection, which in real life means a full handshake.' },
    { from: 'server', to: 'till', label: 'c1', kind: 'return', caption: 'The till gets it back.' },
    { from: 'till', to: 'c1', label: 'addStamp("Maya")', kind: 'sync', caption: 'One stamp, the cheap part.' },
    { from: 'c1', to: 'till', label: '', kind: 'return', caption: 'Then the till drops the connection. All that setup bought one stamp.' },
    { from: 'till', to: 'server', label: 'connect()', kind: 'sync', caption: 'Sale two starts the whole thing again.' },
    { from: 'server', to: 'c2', label: 'new LoyaltyConnection(...)', kind: 'create', caption: 'A second handshake for a second stamp.' },
    { from: 'server', to: 'till', label: 'c2', kind: 'return', caption: 'Five sales would mean five handshakes, and nothing caps how many are open at once.' },
    { from: 'till', to: 'c2', label: 'addStamp("Sam")', kind: 'sync', caption: 'Another stamp on another fresh connection.' },
    { from: 'c2', to: 'till', label: '', kind: 'return', caption: 'And another connection thrown away.' },
  ],
};

/** The Object Pool structure: the pool owns a few connections and lends them to clients. */
export const objectPoolDiagram: UmlDiagram = {
  classes: [
    {
      id: 'till',
      name: 'Till',
      kind: 'class',
      x: 2,
      y: 2,
      fields: [{ visibility: '-', name: 'pool', type: 'ConnectionPool', isFinal: true }],
      methods: [{ visibility: '+', name: 'recordVisit', params: 'customer: String', returns: 'void' }],
    },
    {
      id: 'pool',
      name: 'ConnectionPool',
      kind: 'class',
      x: 50,
      y: 2,
      fields: [
        { visibility: '-', name: 'permits', type: 'Semaphore', isFinal: true },
        { visibility: '-', name: 'idle', type: 'Deque<LoyaltyConnection>', isFinal: true },
        { visibility: '-', name: 'leased', type: 'Set<LoyaltyConnection>', isFinal: true },
      ],
      methods: [
        { visibility: '+', name: 'lease', params: '', returns: 'LoyaltyConnection' },
        { visibility: '+', name: 'tryLease', params: '', returns: 'Optional<LoyaltyConnection>' },
        { visibility: '+', name: 'giveBack', params: 'connection: LoyaltyConnection', returns: 'void' },
        { visibility: '+', name: 'available', params: '', returns: 'int' },
      ],
    },
    {
      id: 'connection',
      name: 'LoyaltyConnection',
      kind: 'class',
      x: 50,
      y: 34,
      fields: [{ visibility: '-', name: 'id', type: 'int', isFinal: true }],
      methods: [
        { visibility: '+', name: 'addStamp', params: 'customer: String', returns: 'void' },
        { visibility: '+', name: 'stamps', params: 'customer: String', returns: 'int' },
      ],
    },
    {
      id: 'server',
      name: 'LoyaltyServer',
      kind: 'class',
      x: 2,
      y: 34,
      fields: [{ visibility: '-', name: 'opened', type: 'int' }],
      methods: [
        { visibility: '+', name: 'connect', params: '', returns: 'LoyaltyConnection' },
        { visibility: '+', name: 'opened', params: '', returns: 'int' },
      ],
    },
  ],
  relations: [
    { id: 'r-pool', from: 'till', to: 'pool', kind: 'association', navigable: true, label: 'pool', toMultiplicity: '1' },
    { id: 'r-lends', from: 'pool', to: 'connection', kind: 'composition', label: 'lends', toMultiplicity: '1..*' },
    { id: 'r-opens', from: 'server', to: 'connection', kind: 'dependency', label: 'opens' },
  ],
};

/** Step 3: the semaphore's permits are the connections on the shelf. */
const permitMachine: StateSpec = {
  states: [
    { id: 'two', label: '2 free', x: 6, y: 4 },
    { id: 'one', label: '1 free', x: 40, y: 14 },
    { id: 'zero', label: '0 free', x: 74, y: 24 },
  ],
  initialAt: { x: 1.5, y: 6.5 },
  initial: 'two',
  transitions: [
    { id: 'lease-1', from: 'two', to: 'one', fromSide: 'right', toSide: 'top', event: 'lease', action: 'acquire()' },
    { id: 'lease-2', from: 'one', to: 'zero', fromSide: 'right', toSide: 'top', event: 'lease', action: 'acquire()' },
    { id: 'back-1', from: 'zero', to: 'one', event: 'giveBack', action: 'release()', fromSide: 'left', toSide: 'bottom' },
    { id: 'back-2', from: 'one', to: 'two', event: 'giveBack', action: 'release()', fromSide: 'left', toSide: 'bottom' },
  ],
  events: ['lease', 'giveBack'],
  rejections: {
    'zero:lease': 'No permit is left, so acquire() makes this till wait until another till gives a connection back. The pool never opens a third connection.',
    'two:giveBack': 'Both connections are already on the shelf. A connection given back twice would add a permit with nothing behind it, so the pool throws instead.',
  },
};

/** Step 4: three tills share two connections. */
export const poolScene: PatternScenePreset = {
  title: 'Three tills, two connections',
  nodes: [
    { id: 'till1', label: 'till1 : Till', x: 32, y: 4 },
    { id: 'till2', label: 'till2 : Till', x: 32, y: 14 },
    { id: 'till3', label: 'till3 : Till', x: 32, y: 24 },
    { id: 'pool', kind: 'frame', label: 'pool : ConnectionPool', x: 60, y: 2, w: 36, h: 28 },
    { id: 'c1', label: 'c1 : LoyaltyConnection', x: 63, y: 6 },
    { id: 'c2', label: 'c2 : LoyaltyConnection', x: 63, y: 14 },
    { id: 'permits', kind: 'pointer', label: 'permits: 2', x: 63, y: 23 },
  ],
  links: [
    { id: 'l-t1', from: 'till1', to: 'c1' },
    { id: 'l-t2', from: 'till2', to: 'c2' },
    { id: 'l-t3', from: 'till3', to: 'c1' },
  ],
  steps: [
    {
      caption: 'The pool opens two connections up front and keeps them on its shelf. Its semaphore starts with two permits, one per connection.',
      code: 'ConnectionPool pool = new ConnectionPool(2, server::connect);',
      focus: ['pool', 'permits'],
    },
    {
      caption: 'Till 1 takes a permit and the first idle connection. One permit is left.',
      code: 'LoyaltyConnection c = pool.lease(); // till 1',
      add: ['l-t1'],
      update: { c1: { x: 2, y: 4 }, permits: { label: 'permits: 1' } },
      signals: [
        { path: ['till1', 'pool'], label: 'lease()' },
        { path: ['c1', 'till1'], back: true, wave: 1 },
      ],
    },
    {
      caption: 'Till 2 takes the last permit and the second connection. The shelf is empty.',
      code: 'LoyaltyConnection c = pool.lease(); // till 2',
      add: ['l-t2'],
      update: { c2: { x: 2, y: 14 }, permits: { label: 'permits: 0' } },
      signals: [
        { path: ['till2', 'pool'], label: 'lease()' },
        { path: ['c2', 'till2'], back: true, wave: 1 },
      ],
    },
    {
      caption: 'No permit is left, so acquire() makes till 3 wait. No third connection is opened.',
      code: 'LoyaltyConnection c = pool.lease(); // till 3 waits',
      focus: ['permits'],
      badges: { till3: 'waiting in acquire()' },
      signals: [{ path: ['till3', 'pool'], label: 'lease()' }],
    },
    {
      caption: 'Till 1 gives its connection back. release() returns the permit, which wakes the waiting till.',
      code: 'pool.giveBack(c); // till 1',
      remove: ['l-t1'],
      update: { c1: { x: 63, y: 6 }, permits: { label: 'permits: 1' } },
      badges: { till3: 'wakes up' },
      signals: [{ path: ['till1', 'pool'], label: 'giveBack(c1)' }],
    },
    {
      caption: "Till 3's acquire() now succeeds, and it gets c1, the very connection till 1 just used. The server still sees only two.",
      code: 'LoyaltyConnection c = pool.lease(); // till 3, resumed',
      add: ['l-t3'],
      update: { c1: { x: 2, y: 24 }, permits: { label: 'permits: 0' } },
      signals: [{ path: ['c1', 'till3'], back: true }],
    },
    {
      caption: 'Both connections go back on the shelf for the next sales. Three tills were served by two connections.',
      code: 'pool.giveBack(c); // tills 2 and 3',
      remove: ['l-t2', 'l-t3'],
      update: { c1: { x: 63, y: 6 }, c2: { x: 63, y: 14 }, permits: { label: 'permits: 2' } },
      badges: { pool: 'opened only 2' },
      signals: [
        { path: ['till2', 'pool'], label: 'giveBack(c2)' },
        { path: ['till3', 'pool'], label: 'giveBack(c1)' },
      ],
    },
  ],
};

const LOYALTY_ORDER = ['LoyaltyServer.java', 'LoyaltyConnection.java', 'ConnectionPool.java', 'Till.java', 'RewardsBoard.java', 'LoyaltyTest.java'];

const before = unitFiles(`${U}/before`, { order: LOYALTY_ORDER });
const beforeChanged = unitFiles(`${U}/before-changed`, { order: LOYALTY_ORDER });
const after = unitFiles(`${U}/after`, { order: LOYALTY_ORDER });
const afterChanged = unitFiles(`${U}/after-changed`, { order: LOYALTY_ORDER });

export const objectPoolLesson: StandardLesson = {
  id: 'object-pool',
  module: 'm5',
  order: 7,
  number: '5.7',
  title: 'Object Pool, or lending expensive objects instead of making new ones',
  idea: 'An object pool keeps a few expensive objects and lends them out one caller at a time, so the program reuses them instead of paying to create new ones, and never has more out than the pool holds.',
  minutes: 13,
  prerequisites: ['exceptions', 'lambdas-streams', 'design-patterns-intro'],
  outcomes: [
    'Decide when an object is expensive enough to pool, and when pooling only adds risk.',
    'Build a pool that leases and takes back objects, guarded by a Semaphore so many threads can share it.',
    'Use a pooled object safely: give it back in a finally block, and never touch it afterwards.',
  ],
  analogy: {
    title: 'A library, not a printing press',
    body: "When you want a book, the library doesn't print you a new copy. It lends you one of the copies on its shelf, and when you bring it back, the next reader borrows the same book.\n\nIf every copy is out, you wait. The library never prints extra books for the rush, and a book that never comes back is lost to everyone.",
  },
  pain: {
    story:
      "Every sale at Daily Grind adds a stamp to the customer's card on the loyalty server, and the rewards board reads stamps back. `Till` and `RewardsBoard` each open a fresh `LoyaltyConnection` for every call. Opening one means a handshake with the server, far slower than adding a stamp. It works, and the tests pass.",
    code: unitFiles(`${U}/pain`, { order: ['Till.java', 'RewardsBoard.java', 'LoyaltyServer.java', 'LoyaltyConnection.java', 'Main.java'] }),
    changeRequest: '"The loyalty server now requires the café\'s access key on every connection."',
    hurts: [
      'Run the code: five stamps and one lookup opened six connections, six handshakes for six tiny jobs.',
      'Nothing limits how many connections are open at once. In the morning rush, eight tills and the board can open more than the server accepts.',
      'Opening a connection is written out in every class that needs one, so a change to how connections open touches all of them.',
    ],
  },
  steps: [
    {
      title: 'Count the handshakes',
      md: 'Each sale asks the server for a new connection, uses it for one stamp and drops it. The stamp is cheap; the handshake that opens the connection is not. Creating an object is usually so cheap in Java that nobody counts it, but some objects wrap something slow and limited outside your program, such as a network connection, a database session or a paired card reader.',
      diagram: { kind: 'sequence', spec: painSequence, caption: 'Two sales, two handshakes, two connections used once each.', title: 'Sequence of two sales without a pool' },
    },
    {
      title: 'Keep a few and lend them out',
      md: 'An [[object pool]] opens a fixed number of connections once and lends them out. A till takes out a [[lease]] with `lease()`, uses the connection, and returns it with `giveBack()`, so the next till reuses the same object. Only the pool opens connections, through the `opener` it was given, so `Till` never calls the server\'s `connect()` at all.',
      diagram: {
        kind: 'uml',
        diagram: objectPoolDiagram,
        caption: '`ConnectionPool` plays the pool role, `LoyaltyConnection` is the reusable object, and `Till` is a client that leases and gives back.',
        title: 'The pool, its connections and a client',
      },
    },
    {
      title: 'Count free connections with a semaphore',
      md: 'Several tills lease at once, so the pool must be [[thread-safe]]. A [[Semaphore]] does the counting: it starts with one permit per connection, `acquire()` takes a permit and waits while none are left, and `release()` returns one and wakes a waiting till. So no more than two connections are ever out, and a third till simply waits. A lock then guards the shelf of idle connections, because two tills that both got a permit must not grab the same one.',
      diagram: { kind: 'state', spec: permitMachine, caption: 'Fire lease and giveBack: the permits are the connections left on the shelf.', title: "The pool's permits" },
      callout: {
        tone: 'intuition',
        md: 'The semaphore decides whether you may take a connection; the lock makes taking one safe. Module 9 comes back to semaphores in [coordination tools](/learn/m9/coordination-tools).',
      },
    },
    {
      title: 'Watch three tills share two connections',
      md: 'Two connections, three tills. The third till waits inside `lease()` until another till gives a connection back, and then it reuses that very object. The server only ever sees two connections.',
      diagram: { kind: 'visualizer', id: 'object-scene', preset: poolScene, caption: 'Lease, wait, give back, reuse.' },
    },
    {
      title: 'Always give it back',
      md: 'A connection that never comes back is lost to every till, and once all of them leak, every `lease()` waits forever. So give it back in a [[finally block|finally]] block, which runs even when `addStamp` throws. After `giveBack`, forget the object: another till may already be using it.',
      diagram: {
        kind: 'code',
        files: unitFiles(`${U}/example`, { only: ['Till.java'] }),
        runnable: false,
        caption: 'lease(), use, and giveBack() in finally: the shape of every pooled call.',
      },
    },
  ],
  example: {
    intro: 'Five files: the pool, a till that uses it, the connection and the server that opens it, and a driver. Turn on line notes for the reasoning behind each line.',
    files: unitFiles(`${U}/example`, { order: ['ConnectionPool.java', 'Till.java', 'LoyaltyConnection.java', 'LoyaltyServer.java', 'Main.java'] }),
    mainClass: 'dailygrind.loyalty.Main',
    lineNotes: {
      'dailygrind/loyalty/ConnectionPool.java:14': 'One permit per connection. The semaphore decides whether a till may take one, and makes it wait when none are left.',
      'dailygrind/loyalty/ConnectionPool.java:15': 'The shelf of idle connections. A returned connection goes to the front and is reused first.',
      'dailygrind/loyalty/ConnectionPool.java:16': 'Which connections are out, so a connection given back twice, or one from elsewhere, is caught.',
      'dailygrind/loyalty/ConnectionPool.java:18': 'The pool never names LoyaltyServer. It receives an opener, such as server::connect, and calls it size times.',
      'dailygrind/loyalty/ConnectionPool.java:26': 'fair = true: waiting tills are served in the order they arrived, so none waits forever.',
      'dailygrind/loyalty/ConnectionPool.java:31': 'Blocks while no permit is left. A till that gets past this line is sure to find an idle connection.',
      'dailygrind/loyalty/ConnectionPool.java:37': 'tryAcquire() never waits; it answers at once.',
      'dailygrind/loyalty/ConnectionPool.java:43': 'Reject a connection that is not out on lease, or a second giveBack would add a permit with no connection behind it.',
      'dailygrind/loyalty/ConnectionPool.java:48': 'release() comes after the connection is back on the shelf, so the till it wakes always finds one.',
      'dailygrind/loyalty/ConnectionPool.java:55': 'synchronized: two tills that both got a permit must not grab the same connection.',
      'dailygrind/loyalty/Till.java:14': 'Borrow a connection. This waits if every connection is out.',
      'dailygrind/loyalty/Till.java:18': 'finally: the connection comes back even if addStamp throws.',
      'dailygrind/loyalty/Main.java:7': 'The opener is a method reference. The pool calls server::connect twice, now, and never again.',
      'dailygrind/loyalty/Main.java:13': 'Both connections are out, so a lease that does not wait answers no straight away.',
      'dailygrind/loyalty/Main.java:17': 'The same object the first till gave back. Reuse is the whole point.',
      'dailygrind/loyalty/Main.java:26': 'A hundred sales later, still two connections opened.',
    },
    output: unitOutput(`${U}/example`),
  },
  beforeAfter: {
    intro: 'Here are the loyalty classes written both ways, each with its tests: every class opening its own connections, and a pool that opens them once. Then the same change request lands on each.',
    changeRequest: '"The loyalty server now requires the café\'s access key on every connection."',
    before,
    beforeChanged,
    after,
    afterChanged,
    filesTouched: { before: countTouched(before, beforeChanged), after: countTouched(after, afterChanged) },
    summary:
      'Before, the key has to reach every class that opens a connection, so `Till`, `RewardsBoard`, the server and the test all change. After, only the opener handed to `ConnectionPool` changes, in the test that wires everything together, plus the server itself; `Till`, `RewardsBoard` and the pool stay as they were.',
  },
  exerciseId: 'object-pool-card-readers',
  visualizerIds: ['object-scene'],
  tryIt:
    "Daily Grind has three paired card readers and more tills than that. `ReaderPool` hands them out in turn, which works for one till but lends the same reader to two tills in a rush. Rebuild it around a `Semaphore`: `lease()` waits for a free reader, `tryLease` gives up after a timeout, and `giveBack` rejects a reader that is not out. The concurrency tests run 50 times, so a race that slips through once still fails; the animation replays tills sharing two connections.",
  whenToUse: {
    useWhen: [
      'Creating the object is slow or limited outside your program: network and database connections, threads, paired devices.',
      'You must cap how many exist at once, such as a server that accepts only a few connections.',
      'Callers use an object briefly and can hand it back in a known, clean state.',
    ],
    avoidWhen: [
      'The object is cheap to create. Java allocates small objects quickly, so a pool would be [[pattern-itis]] that only adds locking and leak bugs.',
      'The object is immutable. Share one instance, with no leasing at all.',
      'Callers cannot be trusted to give objects back, or objects carry state that is hard to reset between users.',
    ],
    costs: [
      'Every caller must give back what it leases, exactly once, or the pool slowly runs dry.',
      'A returned object may carry leftovers from its last user, so the pool or the caller must reset it.',
      'Waiting for a free object adds delay at busy times, and a deadlock if a caller holds one while waiting for another.',
    ],
    alternatives: [
      'Create a new object each time, when creation is cheap.',
      'Share one [[immutable]] or [[thread-safe]] instance.',
      'Use a ready-made pool: an executor for threads, or a connection-pool library for databases.',
    ],
    comparison: {
      caption: 'Three ways to give tills a connection.',
      columns: ['Approach', 'Connections opened', 'Limit on open connections', 'What can go wrong'],
      rows: [
        ['A new connection per call', 'One per call', 'None', 'Slow, and the server can be overrun'],
        ['One shared connection', 'One', 'One, but every till shares it', 'Tills interfere unless it is thread-safe'],
        ['A pool of a few', 'The pool size, once', 'The pool size', 'It runs dry if tills forget to give back'],
      ],
    },
  },
  inTheJdk: [
    {
      api: '`ThreadPoolExecutor`, behind `Executors.newFixedThreadPool(4)`',
      explanation: 'Threads are expensive to start, so an executor keeps a fixed set of worker threads and reuses them for every task you submit.',
    },
    {
      api: '`java.util.concurrent.Semaphore`',
      explanation: 'The counting tool this lesson builds on: `acquire()` and `release()` hand out a fixed number of permits, which is exactly how many objects a pool can lend.',
    },
    {
      api: '`ForkJoinPool.commonPool()`',
      explanation: 'One shared pool of worker threads that parallel streams and `CompletableFuture` use by default, so they do not start new threads for every job.',
    },
  ],
  interview: {
    whenToMention:
      'Bring up Object Pool when a design needs a limited, expensive resource: a connection pool, a thread pool or a fixed set of devices. Say what makes creation expensive, how many objects the pool holds, and what happens when all of them are out.',
    sayItLikeThis: [
      "Opening a loyalty connection costs a handshake and the server caps connections, so I'll keep two in a `ConnectionPool` and lend them out.",
      'A `Semaphore` with one permit per connection makes extra tills wait instead of opening more, and a small lock guards the idle list.',
      'Callers give connections back in a `finally` block, and the pool rejects one given back twice.',
    ],
    followUps: [
      {
        q: 'What happens when every object is out?',
        a: 'Callers wait in `acquire()`, or with `tryAcquire(timeout)` they give up after a while and handle the failure. The pool never creates more than its size, which is the point when the resource is limited.',
      },
      {
        q: 'How do you stop leaks?',
        a: 'Give back in `finally`, or wrap the lease in an `AutoCloseable` so try-with-resources returns it automatically. Some pools also track how long each lease lasts and reclaim objects held too long.',
      },
      {
        q: 'Why not just create a new object each time?',
        a: 'For cheap objects you should: allocation and garbage collection are fast in modern Java. Pool only when creation is genuinely expensive or the number of objects must be capped.',
      },
    ],
    redFlags: [
      'Pooling cheap objects such as strings or small value objects.',
      'A pool with no limit, which caps nothing.',
      'Leasing without `finally`, or using an object after giving it back.',
      'Checking whether an object is free and taking it as two unsynchronized steps.',
    ],
  },
  mistakes: [
    'Giving back outside a `finally` block. One exception and the connection is gone for good.',
    'Using an object after giving it back. Another till may already be using it.',
    'Counting with a semaphore but leaving the idle list unsynchronized, so two tills grab the same object.',
    'Pooling objects that are cheap to make. The pool adds waiting, locking and leak bugs for nothing.',
  ],
  quiz: [
    {
      kind: 'predictOutput',
      id: 'pool-q1',
      prompt: 'A `Semaphore` starts with two permits. What does the program print?',
      snippetId: 'object-pool-semaphore',
      distractors: ['true\ntrue\nfalse\n1\n2', 'true\ntrue\ntrue\n1\n3', 'true\nfalse\nfalse\n1\n2'],
      distractorWhy: [
        'A semaphore does not cap permits at the starting count. Each `release()` adds one, so two more releases take 1 up to 3.',
        'With two permits, the third `tryAcquire()` finds none left and returns false straight away.',
        'Each `tryAcquire()` takes one permit, so the first two succeed before the third fails.',
      ],
      why: 'Two permits allow two successful `tryAcquire()` calls, then the third returns false. Releases simply add permits, even past the starting count, which is why a pool must reject a connection given back twice.',
    },
    {
      kind: 'single',
      id: 'pool-q2',
      prompt: "In `ConnectionPool`, what is the semaphore's job, and what is the lock's?",
      options: [
        {
          text: 'The semaphore limits how many connections are out and makes extra tills wait; the lock stops two tills from grabbing the same idle connection',
          correct: true,
          why: 'A permit says a connection is free for you; taking it off the shelf still has to happen one till at a time.',
        },
        {
          text: 'The semaphore makes the shelf thread-safe; the lock is only there for speed',
          correct: false,
          why: 'A semaphore counts permits but does not protect the deque. Two tills holding permits could both call `removeFirst()` at once.',
        },
        {
          text: 'The semaphore makes sure every till gives its connection back',
          correct: false,
          why: "Nothing forces a till to give back. That is the caller's job, in a `finally` block.",
        },
        {
          text: 'They do the same job, so either one can go',
          correct: false,
          why: 'Without the semaphore, extra tills would not wait; without the lock, one connection could reach two tills.',
        },
      ],
    },
    {
      kind: 'single',
      id: 'pool-q3',
      prompt: 'Which object is worth pooling?',
      options: [
        {
          text: 'A database connection that takes a network handshake to open, on a server that accepts at most ten',
          correct: true,
          why: 'Creation is slow and the number is capped from outside: the two reasons to pool.',
        },
        { text: 'A `Money` value object', correct: false, why: 'Small and immutable: creating one is cheap, and existing ones can simply be shared.' },
        { text: 'A `StringBuilder` used inside one method', correct: false, why: 'Allocation is cheap and the object never leaves the method; a pool would only add locking.' },
        { text: 'A `DateTimeFormatter`', correct: false, why: 'It is immutable and thread-safe, so one shared instance serves everyone without leasing.' },
      ],
    },
    {
      kind: 'multi',
      id: 'pool-q4',
      prompt: 'Which of these Java Development Kit (JDK) calls reuse a fixed set of objects instead of creating new ones?',
      options: [
        { text: '`Executors.newFixedThreadPool(4)`', correct: true, why: 'Four worker threads run every submitted task, one task after another.' },
        { text: '`ForkJoinPool.commonPool()`', correct: true, why: 'Its worker threads are shared by parallel streams and asynchronous tasks.' },
        { text: '`new Thread(task).start()` for each task', correct: false, why: 'A new thread per task, created and thrown away each time: exactly what a pool avoids.' },
        { text: '`List.of("latte", "mocha")`', correct: false, why: 'It creates a new immutable list. Nothing is leased or given back.' },
      ],
    },
    {
      kind: 'spotLines',
      id: 'pool-q5',
      prompt: 'This till borrows pooled connections. Click every line where a connection can leak, or is used after it went back to the pool.',
      file: unitFile(`${U}/quiz-spot`, 'Till.java'),
      answerLines: [16, 22],
      why: {
        16: '`giveBack` runs only if `addStamp` did not throw. Put it in a finally block, as `recordVisits` does, or one exception loses the connection for good.',
        22: 'The connection is already back in the pool, so another till may be using it. Read the stamps first, then give it back.',
      },
    },
  ],
  takeaways: [
    'An object pool lends a fixed set of expensive objects and takes them back, so they are reused instead of recreated.',
    'A `Semaphore` with one permit per object caps how many are out and makes extra callers wait; a lock keeps the idle list safe.',
    'Lease, use, give back in `finally`, and never touch the object afterwards.',
  ],
  deeper: [
    {
      title: 'giving back on close',
      blocks: [
        {
          kind: 'prose',
          md: 'Many pools hand out an [[AutoCloseable]] wrapper whose `close()` gives the object back. Callers then write `try (PooledConnection c = pool.lease()) { ... }`, and [[try-with-resources]] returns the connection even when the body throws. The wrapper stands in for the real connection, which is the [[proxy-pattern|Proxy pattern]] at work. The Connection pool problem in the problem bank builds exactly this.',
        },
      ],
    },
    {
      title: 'a pool built on a BlockingQueue',
      blocks: [
        {
          kind: 'prose',
          md: 'An `ArrayBlockingQueue` holding the idle objects is a compact alternative: `take()` waits for a free object and `put()` returns one, with the waiting and the locking built in. It does not catch an object given back twice, so a careful pool still tracks what is out. Module 9 covers both tools, in [producer-consumer](/learn/m9/producer-consumer) and [coordination tools](/learn/m9/coordination-tools).',
        },
      ],
    },
    {
      title: 'thread safety',
      blocks: [
        {
          kind: 'prose',
          md: "A pool is shared by every thread that leases from it, so its own state needs the semaphore and the lock described above. The pooled objects are different: each is used by one thread at a time, and handing it over through the pool makes the previous user's changes visible to the next. The object itself need not be thread-safe, as long as nobody keeps using it after giving it back.",
        },
      ],
    },
    {
      title: 'lazy creation, health checks and the classic form',
      blocks: [
        {
          kind: 'prose',
          md: "This pool opens every connection up front. Real pools often open them lazily, up to the limit, and check each one before lending it, replacing any that broke while it sat idle. The `Supplier` opener and the method reference `server::connect` arrived in Java 8; before that, the opener would be a small interface implemented by an anonymous class.",
        },
        {
          kind: 'callout',
          tone: 'simplification',
          md: 'Opening a connection here only adds one to a counter, so the example runs instantly. A real connection would open a socket, take real time, and need closing when the pool shuts down.',
        },
      ],
    },
  ],
  flashcards: [
    { front: 'What does an object pool do?', back: 'It keeps a fixed set of expensive objects and lends them out, taking each one back for the next caller.' },
    { front: 'When is pooling worth it?', back: 'When creating the object is slow or limited outside your program, such as a connection or a thread.' },
    { front: "What does a pool's semaphore do?", back: 'It holds one permit per object. acquire() takes one or waits; release() gives one back and wakes a waiting caller.' },
    { front: 'Why does a pool need a lock as well as a semaphore?', back: 'The semaphore only counts. Two callers holding permits must still not take the same idle object.' },
    { front: 'Where does giveBack belong?', back: 'In a finally block, so the object comes back even when the work throws.' },
    { front: 'Name a pool in the JDK.', back: 'ThreadPoolExecutor, behind Executors.newFixedThreadPool, which reuses a fixed set of worker threads.' },
    { front: 'Why reject an object given back twice?', back: 'Each giveBack releases a permit. A double return would create a permit with no object behind it.' },
  ],
  glossaryTerms: [
    'object-pool',
    'semaphore',
    'lease',
    'thread-safe',
    'thread',
    'concurrency',
    'finally-block',
    'try-with-resources',
    'autocloseable',
    'immutable',
    'supplier',
    'method-reference',
    'garbage-collection',
    'design-pattern',
    'pattern-itis',
    'proxy-pattern',
  ],
  related: ['coordination-tools', 'thread-safe-classes', 'producer-consumer', 'singleton', 'flyweight', 'factory-method'],
};

export default objectPoolLesson;
