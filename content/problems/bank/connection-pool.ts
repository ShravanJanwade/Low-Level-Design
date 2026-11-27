import type { Problem, SequenceSpec, UmlDiagram } from '../../types';
import { unitFiles } from '../../java';
import { demoOutput, pickFiles, problemPart } from '../helpers';

const EXT = 'problems/connection-pool';

/** The pool, its proxy and the given database types, one stage per part. Members a later part adds carry `since`. */
const diagram: UmlDiagram = {
  classes: [
    {
      id: 'connection',
      name: 'Connection',
      kind: 'interface',
      x: 26,
      y: 2,
      fields: [],
      methods: [
        { visibility: '+', name: 'query', params: 'sql: String', returns: 'String', isAbstract: true },
        { visibility: '+', name: 'isValid', params: '', returns: 'boolean', isAbstract: true },
        { visibility: '+', name: 'close', params: '', returns: 'void', isAbstract: true },
      ],
    },
    {
      id: 'fake',
      name: 'FakeConnection',
      kind: 'class',
      x: 2,
      y: 30,
      fields: [
        { visibility: '-', name: 'id', type: 'String', isFinal: true },
        { visibility: '-', name: 'linkLost', type: 'boolean' },
        { visibility: '-', name: 'closed', type: 'boolean' },
      ],
      methods: [
        { visibility: '+', name: 'query', params: 'sql: String', returns: 'String' },
        { visibility: '+', name: 'isValid', params: '', returns: 'boolean' },
        { visibility: '+', name: 'close', params: '', returns: 'void' },
        { visibility: '+', name: 'loseLink', params: '', returns: 'void' },
      ],
    },
    {
      id: 'handle',
      name: 'PooledConnection',
      kind: 'class',
      x: 44,
      y: 30,
      fields: [
        { visibility: '-', name: 'real', type: 'Connection', isFinal: true },
        { visibility: '-', name: 'pool', type: 'ConnectionPool', isFinal: true },
        { visibility: '-', name: 'closed', type: 'AtomicBoolean', isFinal: true },
      ],
      methods: [
        { visibility: '+', name: 'query', params: 'sql: String', returns: 'String' },
        { visibility: '+', name: 'isValid', params: '', returns: 'boolean' },
        { visibility: '+', name: 'close', params: '', returns: 'void' },
      ],
    },
    {
      id: 'pool',
      name: 'ConnectionPool',
      kind: 'class',
      x: 96,
      y: 30,
      fields: [
        { visibility: '-', name: 'factory', type: 'ConnectionFactory', isFinal: true },
        { visibility: '-', name: 'permits', type: 'Semaphore', isFinal: true, since: 1 },
        { visibility: '-', name: 'idle', type: 'Deque<Connection>', isFinal: true },
        { visibility: '-', name: 'inUse', type: 'int' },
        { visibility: '-', name: 'evicted', type: 'int', since: 2 },
      ],
      methods: [
        { visibility: '+', name: 'acquire', params: '', returns: 'Connection' },
        { visibility: '+', name: 'acquire', params: 'timeout, unit', returns: 'Connection', since: 1 },
        { visibility: '+', name: 'idleCount', params: '', returns: 'int' },
        { visibility: '+', name: 'inUseCount', params: '', returns: 'int' },
        { visibility: '+', name: 'evictedCount', params: '', returns: 'int', since: 2 },
        { visibility: '~', name: 'giveBack', params: 'real: Connection', returns: 'void' },
      ],
    },
    {
      id: 'semaphore',
      name: 'Semaphore',
      kind: 'class',
      x: 152,
      y: 30,
      fields: [],
      methods: [
        { visibility: '+', name: 'acquire', params: '', returns: 'void' },
        { visibility: '+', name: 'tryAcquire', params: 'timeout, unit', returns: 'boolean' },
        { visibility: '+', name: 'release', params: '', returns: 'void' },
      ],
    },
    {
      id: 'timeout',
      name: 'PoolTimeoutException',
      kind: 'class',
      x: 152,
      y: 54,
      fields: [],
      methods: [],
    },
    {
      id: 'factory',
      name: 'ConnectionFactory',
      kind: 'interface',
      x: 96,
      y: 76,
      fields: [],
      methods: [{ visibility: '+', name: 'connect', params: '', returns: 'Connection', isAbstract: true }],
    },
    {
      id: 'database',
      name: 'FakeDatabase',
      kind: 'class',
      x: 130,
      y: 76,
      fields: [],
      methods: [
        { visibility: '+', name: 'connect', params: '', returns: 'Connection' },
        { visibility: '+', name: 'connections', params: '', returns: 'List<FakeConnection>' },
      ],
    },
  ],
  relations: [
    { id: 'r-proxy', from: 'handle', to: 'connection', kind: 'realization' },
    { id: 'r-fake', from: 'fake', to: 'connection', kind: 'realization' },
    { id: 'r-real', from: 'handle', to: 'connection', kind: 'association', navigable: true, label: 'real', toMultiplicity: '1', field: 'real' },
    { id: 'r-gives-back', from: 'handle', to: 'pool', kind: 'association', navigable: true, label: 'pool', toMultiplicity: '1', field: 'pool' },
    { id: 'r-idle', from: 'pool', to: 'connection', kind: 'aggregation', label: 'idle', toMultiplicity: '0..*', field: 'idle', fromSide: 'top', toSide: 'right' },
    { id: 'r-factory', from: 'pool', to: 'factory', kind: 'association', navigable: true, label: 'factory', toMultiplicity: '1', field: 'factory' },
    { id: 'r-database', from: 'database', to: 'factory', kind: 'realization' },
    { id: 'r-permits', from: 'pool', to: 'semaphore', kind: 'association', navigable: true, label: 'permits', toMultiplicity: '1', field: 'permits' },
    { id: 'r-timeout', from: 'pool', to: 'timeout', kind: 'dependency', label: 'throws' },
  ],
  stages: [
    {
      caption: 'Part 1: the pool lends PooledConnection proxies; each holds a real Connection, and its close gives it back.',
      add: ['connection', 'fake', 'handle', 'pool', 'factory', 'database', 'r-proxy', 'r-fake', 'r-real', 'r-gives-back', 'r-idle', 'r-factory', 'r-database'],
      focus: ['handle', 'pool'],
    },
    {
      caption: 'Part 2: a fair Semaphore holds one permit per connection the pool may lend, and timed acquires give up.',
      add: ['semaphore', 'timeout', 'r-permits', 'r-timeout'],
      focus: ['pool', 'semaphore'],
    },
    {
      caption: 'Part 3: no new classes. Connections are checked at both ends of a lease, and broken ones are evicted.',
      add: [],
      focus: ['pool'],
    },
  ],
};

/** One lease from acquire to close, as the final solution runs it. */
const leaseSequence: SequenceSpec = {
  participants: [
    { id: 'caller', label: 'report job', kind: 'actor' },
    { id: 'pool', label: 'pool: ConnectionPool' },
    { id: 'permits', label: 'permits: Semaphore' },
    { id: 'handle', label: 'handle: PooledConnection' },
    { id: 'real', label: 'db-1: FakeConnection' },
  ],
  messages: [
    { from: 'caller', to: 'pool', label: 'acquire()', kind: 'sync', caption: 'A report job asks for a connection, inside try-with-resources.' },
    {
      from: 'pool',
      to: 'permits',
      label: 'acquire()',
      kind: 'sync',
      caption: 'First a permit. With every permit taken, the job would wait right here, so the cap holds even while other connections are still being opened.',
    },
    {
      from: 'pool',
      to: 'real',
      label: 'isValid()',
      kind: 'sync',
      caption: 'Under its lock, the pool pops db-1, the connection returned most recently. It releases the lock before checking it, since a real check is a network round trip.',
    },
    {
      from: 'pool',
      to: 'handle',
      label: 'new PooledConnection(db-1)',
      kind: 'create',
      caption: 'db-1 works, so the pool counts it as lent and wraps it in a proxy with the same interface.',
    },
    { from: 'pool', to: 'caller', label: 'handle', kind: 'return', caption: 'The job gets the proxy, never db-1 itself.' },
    {
      from: 'caller',
      to: 'handle',
      label: 'query("SELECT total FROM sales")',
      kind: 'sync',
      caption: 'The proxy checks that it has not been closed and passes the query on.',
    },
    { from: 'handle', to: 'real', label: 'query(...)', kind: 'sync', caption: 'The real connection runs the query.' },
    { from: 'real', to: 'handle', label: 'result', kind: 'return', caption: 'The answer travels back through the proxy unchanged.' },
    {
      from: 'caller',
      to: 'handle',
      label: 'close()',
      kind: 'sync',
      caption: 'try-with-resources calls close at the end of the block. On the proxy, close means give back, and a compareAndSet makes only the first close count.',
    },
    {
      from: 'handle',
      to: 'pool',
      label: 'giveBack(db-1)',
      kind: 'sync',
      caption: 'The pool checks db-1 again, outside the lock, puts it first in the idle list, and releases the permit for the next caller.',
    },
  ],
};

const parts = [
  problemPart('connection-pool', 1, diagram, {
    requirement: 'Part 1: lend connections to callers and take them back when they are done, opening a new one only when none is free.',
    brief: `Build \`ConnectionPool\` in \`connectionpool.pool\`. \`Connection\`, \`ConnectionFactory\`, \`FakeConnection\` and \`FakeDatabase\` are given in \`connectionpool.db\`, and the tests call:

- \`new ConnectionPool(ConnectionFactory factory)\`. A null factory throws \`NullPointerException\`.
- \`Connection acquire()\` lends the idle connection that was given back most recently, or opens a new one with \`factory.connect()\` when none is idle. It may wait in part 2, so it already declares \`InterruptedException\`.
- \`int idleCount()\` and \`int inUseCount()\` count the connections waiting to be lent and the ones lent out.

\`acquire\` never returns the factory's connection itself. It returns a stand-in, a [[proxy-pattern|proxy]] such as a \`PooledConnection\` that implements \`Connection\`: \`query\` and \`isValid\` pass straight through, but \`close()\` gives the real connection back to the pool and leaves it open. After \`close\`, the handle's \`query\` throws \`IllegalStateException\` and its \`isValid\` returns false, and a second \`close\` does nothing. A design check makes sure the pool names only the two interfaces, never \`FakeConnection\` or \`FakeDatabase\`.`,
    hints: [
      'The pool needs one list: the idle connections. A deque used as a stack, `addFirst` when a connection comes back and `pollFirst` when one is lent, makes the newest one come out first.',
      'The stand-in holds the real connection and the pool. Its `close` calls a package-private `pool.giveBack(real)` instead of `real.close()`.',
      'Give the handle an `AtomicBoolean closed`: `if (closed.compareAndSet(false, true)) pool.giveBack(real)`. Open new connections outside the pool\'s lock, since `connect()` can be slow.',
    ],
    solutionNotes:
      'The pool keeps its idle connections in a deque used as a stack and counts the ones lent out, both behind its own lock. `acquire` wraps whatever it lends in a `PooledConnection`, a proxy with the same interface whose `close` means give back, so callers write ordinary try-with-resources code and never learn that a pool is there. A `compareAndSet` in that `close` gives a connection back exactly once, however many times its handle is closed.',
    openFirst: 'connectionpool/pool/ConnectionPool.java',
  }),
  problemPart('connection-pool', 2, diagram, {
    requirement: 'Part 2: the database accepts only a few connections, so cap the pool, and let callers give up waiting after a timeout.',
    brief: `Replace the constructor with \`ConnectionPool(ConnectionFactory factory, int maxSize)\`, and throw \`IllegalArgumentException\` for a cap below 1. \`PoolTimeoutException\` is given.

- At most \`maxSize\` connections are lent or being opened at any moment, counting the ones still inside \`connect()\`.
- \`acquire()\` waits while all of them are in use. \`Connection acquire(long timeout, TimeUnit unit)\` waits at most the timeout, then throws \`PoolTimeoutException\`.
- Waiting callers are served in the order they asked.
- An interrupted \`acquire\` throws \`InterruptedException\` and takes nothing.
- If \`factory.connect()\` throws, the exception reaches the caller and the slot is free again.
- Never hold the pool's lock while opening a connection: a slow \`connect()\` must not hold up a caller who is giving a connection back.

Count the slots with a fair [[Semaphore]] of \`maxSize\` permits: take one before lending or opening, and release it when a connection comes back. A design check looks for the \`Semaphore\`. The racing tests hold one caller inside \`connect()\` and check what a second caller does meanwhile.`,
    hints: [
      'A permit is a reservation: take it first, then lend an idle connection or open a new one. Because the reservation comes before `connect()`, two callers can never both decide there is room for one more.',
      '`new Semaphore(maxSize, true)` is fair, so permits go to waiting callers in arrival order. `acquire()` is `permits.acquire()`, and the timed version throws `PoolTimeoutException` when `tryAcquire(timeout, unit)` returns false.',
      'Release the permit in `giveBack`, after the connection is back in the idle list, and in a `catch` around `connect()` when opening fails.',
    ],
    solutionNotes:
      'A fair `Semaphore` counts the free slots, and every caller takes a permit before it looks at the idle list or opens anything, so the cap holds even while connections are still connecting. The lock guards only the idle list and the counter, for a few instructions; `connect()` runs outside it, so a slow handshake never holds up a caller giving a connection back. A failed `connect()` releases its permit, so a database hiccup does not shrink the pool for good.',
    openFirst: 'connectionpool/pool/ConnectionPool.java',
  }),
  problemPart('connection-pool', 3, diagram, {
    requirement: 'Part 3: connections break when the network drops them, so check them, and throw broken ones away.',
    brief: `Add \`int evictedCount()\`, and check connections with \`isValid()\` at both ends of a lease:

- Before lending an idle connection, check it. A broken one is evicted: closed for good, never lent, and counted. The caller then gets the next idle connection, or a new one.
- When a handle is closed, check its connection too. A working one goes back to the idle list, and a broken one is evicted instead.
- Evicting frees the slot, so the pool can open a replacement and still reach its cap.
- \`isValid()\` can take a network round trip, so never call it while holding the pool's lock: a slow check of one connection must not hold up another caller's \`acquire\` or \`close\`.
- Closing one handle from two threads at once still gives its connection back only once.

The racing tests hold one thread inside a connection's \`isValid()\` and check that other threads can still acquire and give back. In the demo, \`FakeConnection.loseLink()\` breaks a connection on purpose.`,
    hints: [
      'Take the connection off the idle list under the lock, release the lock, then check it. If it is broken, close it and go round again: the caller still holds its permit.',
      'In `giveBack`, check the connection before taking the lock. Under the lock, update the counter and push the connection back only if it works. Close a broken one after releasing the lock.',
      'An `evict(connection)` method is `connection.close()` plus `evicted++` under the lock. The permit is released once per lease, in `giveBack`, whether the connection was kept or evicted.',
    ],
    solutionNotes:
      'Validation runs at both ends of a lease, and always outside the lock, so the lock still guards only the idle list and the counters. A connection that fails at borrow time is closed and the caller loops to the next one, keeping its permit; one that fails at return time is closed instead of going back. Either way the slot frees up for a replacement, and the handle\'s `compareAndSet` still makes a double close give back once, even while a slow check holds the first close.',
    openFirst: 'connectionpool/pool/ConnectionPool.java',
  }),
];

const solution = parts[parts.length - 1]!.solution;

const problem: Problem = {
  id: 'connection-pool',
  number: 36,
  title: 'Connection pool',
  tier: 3,
  flagship: false,
  styles: ['CD'],
  minutes: 60,
  prompt: 'Opening a database connection is slow. Design a connection pool that lets many threads share a few connections.',
  askTheInterviewer: [
    {
      q: 'How many connections may exist at once?',
      answer: 'A fixed maximum, set when the pool is created. The database refuses more.',
      importance: 'mustAsk',
      why: 'A hard cap is what the [[Semaphore]] in part 2 enforces, and it has to count connections still being opened.',
    },
    {
      q: 'What should a caller do when every connection is in use?',
      answer: 'Wait, but not forever: give up after a timeout and report it.',
      importance: 'mustAsk',
      why: 'It adds the timed acquire and `PoolTimeoutException`, so a spike turns into clear errors instead of stuck threads.',
    },
    {
      q: 'How does a caller give a connection back?',
      answer: 'By closing it, the way it would close any connection, ideally in try-with-resources.',
      importance: 'mustAsk',
      why: 'If close must mean give back, the caller cannot hold the real connection: it needs a [[proxy-pattern|proxy]] whose close returns it to the pool.',
    },
    {
      q: 'Can connections break?',
      answer: 'Yes. The network drops them now and then, and a broken connection must never be lent again.',
      importance: 'mustAsk',
      why: 'It is part 3: checking connections at borrow and return time, and evicting the broken ones.',
    },
    {
      q: 'Are connections opened up front, or when they are needed?',
      answer: 'When needed. Opening one takes a while, like a network handshake.',
      importance: 'useful',
      why: 'Lazy opening plus a slow `connect()` means it must happen outside the pool\'s lock, or every caller waits for one handshake.',
    },
    {
      q: 'How many threads will use the pool?',
      answer: 'Dozens of request threads at once.',
      importance: 'useful',
      why: 'Every method must be thread-safe, and with that many callers waiting, the order they are served in matters.',
    },
    {
      q: 'Should waiting callers be served in the order they asked?',
      answer: 'Yes. Nobody should wait forever while others keep getting served.',
      importance: 'useful',
      why: 'A fair semaphore gives permits in arrival order, which prevents [[starvation]].',
    },
    {
      q: 'Which idle connection should be lent first?',
      answer: 'The one given back most recently.',
      importance: 'useful',
      why: 'A stack keeps a few connections busy and warm, and lets the rest sit idle where an idle timeout can close them.',
    },
    {
      q: 'What if a caller closes the same handle twice?',
      answer: 'The second close does nothing.',
      importance: 'useful',
      why: 'Giving a connection back twice would put it in the idle list twice, and two callers would later share it.',
    },
    {
      q: 'Do I need a real database for the round?',
      answer: 'No. Use the fake connection and database types provided.',
      importance: 'useful',
      why: 'The pool depends only on the `Connection` and `ConnectionFactory` interfaces, so tests can plug in fakes that break or stall on cue.',
    },
    {
      q: 'Which database vendor is it?',
      answer: 'It does not matter for the pool.',
      importance: 'irrelevant',
      why: 'The pool never sees past the two interfaces, so no vendor changes its design.',
    },
    {
      q: 'What do the queries return?',
      answer: 'Whatever the database answers.',
      importance: 'irrelevant',
      why: 'The pool lends connections; it never reads what flows through them.',
    },
  ],
  parts,
  walkthrough: {
    requirements: {
      functional: [
        'Lend a connection to each caller and take it back when the caller closes its handle, reusing connections instead of opening one per query.',
        'Never have more than the cap lent or being opened, and make callers wait, or give up after a timeout.',
        'Check connections when lending them and when taking them back, and close broken ones for good.',
        'Report how many connections are idle, lent and evicted.',
      ],
      nonFunctional: [
        'Thread-safe for dozens of callers at once, with waiting callers served in arrival order.',
        'Slow work, opening and checking connections, never runs while the pool\'s lock is held.',
        'The pool depends only on the `Connection` and `ConnectionFactory` interfaces, so tests can use a fake database.',
      ],
      outOfScope: [
        'A real database driver, transactions and statement caching.',
        'Closing connections that sit idle too long, and finding handles nobody closed; both are extensions below.',
        'Growing past the cap under load.',
      ],
    },
    useCases: [
      'A request thread borrows a connection in try-with-resources, runs a query, and gives it back at the end of the block.',
      'During a spike, a request waits up to 200 milliseconds for a free connection, then fails with a clear error.',
      'The network drops a connection overnight, and the next acquire notices, closes it and opens a fresh one.',
      'An admin page shows how many connections are idle, lent and evicted.',
    ],
    api: [
      {
        signature: 'ConnectionPool(ConnectionFactory factory, int maxSize)',
        description: 'Creates an empty pool that lends at most maxSize connections. Throws IllegalArgumentException for a cap below 1.',
      },
      {
        signature: 'Connection acquire()',
        description: 'Lends a working connection, opening one if none is idle, and waits while all are in use. Throws InterruptedException if interrupted while waiting.',
      },
      {
        signature: 'Connection acquire(long timeout, TimeUnit unit)',
        description: 'Like acquire, but throws PoolTimeoutException if no connection comes free in time.',
      },
      {
        signature: 'void close()',
        description: 'On a lent handle: gives the connection back to the pool. A second close does nothing.',
      },
      {
        signature: 'int evictedCount()',
        description: 'How many broken connections the pool has closed for good.',
      },
      {
        signature: 'Connection connect()',
        description: "ConnectionFactory's one method: opens a new real connection, which may take a while.",
      },
    ],
    entities: [
      { name: 'ConnectionPool', why: 'The pool: the idle list, the counts and a fair Semaphore of free slots.' },
      { name: 'PooledConnection', why: 'The proxy each caller gets: queries pass through, and close gives the connection back.' },
      { name: 'Connection', why: 'The interface the caller, the proxy and the real connection all share.' },
      { name: 'ConnectionFactory', why: 'How the pool opens real connections; a fake database in tests and the demo.' },
      { name: 'Semaphore', why: 'One permit per connection that may be lent or opened, so the cap holds.' },
      { name: 'FakeConnection', why: 'A stand-in for a real connection that can lose its link on purpose.' },
    ],
    diagram,
    patternsUsed: [
      {
        pattern: 'Object Pool',
        why: 'Connections are expensive to open, so the pool keeps a few and lends them out, capping how many exist and handing back the same ones again and again.',
      },
      {
        pattern: 'Proxy',
        why: '`PooledConnection` implements `Connection` and stands between the caller and the real connection: it refuses use after close and turns close into "give back". Callers keep their try-with-resources habit, and nobody can forget a separate release call.',
      },
      {
        pattern: 'Dependency Injection',
        why: 'The pool gets its `ConnectionFactory` through the constructor, so the demo passes a `FakeDatabase` and the tests pass factories that stall inside `connect()` or connections that stall inside `isValid()`.',
      },
    ],
    patternsNotUsed: [
      {
        pattern: 'Singleton',
        why: 'One pool per database is common, but a static instance would let every test share one pool and its leftover connections, and an application with two databases needs two pools. Create the pool at startup and inject it.',
      },
      {
        pattern: 'Decorator',
        why: '`PooledConnection` wraps a `Connection` behind the same interface, which looks like a decorator, but it adds no feature on top. It controls access and changes what close means, which is a proxy\'s job.',
      },
    ],
    sequence: leaseSequence,
    solution,
    solutionNotes: {
      'connectionpool/pool/ConnectionPool.java:14': 'Permits count the connections that may be lent or opened right now, not the idle ones, so a permit taken before connect() reserves the slot.',
      'connectionpool/pool/ConnectionPool.java:15': 'A deque used as a stack: the connection given back last is lent first and stays warm, while the rest age at the bottom.',
      'connectionpool/pool/ConnectionPool.java:24': 'A fair semaphore hands permits to waiting callers in arrival order, so a busy pool cannot starve one of them.',
      'connectionpool/pool/ConnectionPool.java:29': 'The permit comes first. Every later step, the idle list or a slow connect, happens with the slot already reserved.',
      'connectionpool/pool/ConnectionPool.java:56': 'The return-time check runs before the lock is taken: a slow isValid() must not stall callers acquiring or giving back other connections.',
      'connectionpool/pool/ConnectionPool.java:66': 'One release per lease, whether the connection went back to the idle list or was evicted, so the cap never shrinks or grows.',
      'connectionpool/pool/ConnectionPool.java:72': 'The borrow-time check, also outside the lock. A connection that broke while idle never reaches a caller.',
      'connectionpool/pool/ConnectionPool.java:75': 'An evicted connection costs the caller nothing: it keeps its permit and tries the next idle connection or opens a new one.',
      'connectionpool/pool/ConnectionPool.java:95': 'A failed connect gives its permit back, so a database hiccup does not leave the pool one slot short forever.',
      'connectionpool/pool/PooledConnection.java:34': 'compareAndSet lets exactly one close win, even when two threads close the same handle at once, so the connection is given back once.',
      'connectionpool/pool/PooledConnection.java:35': 'The proxy at work: close gives the real connection back to the pool instead of closing it.',
    },
    demoOutput: demoOutput('connection-pool-p3'),
    concurrency: `**What is shared.** The idle list, the lent and evicted counts, and the number of connections that exist. Every caller touches them, and two steps are a [[check-then-act]]: is there room for one more connection? then open one; is this handle still open? then give its connection back.

**What guards it.** A fair [[Semaphore]] guards the cap: a caller takes a permit before it looks at the idle list or opens anything, and the permit comes back when the lease ends, so even callers in the middle of a slow \`connect()\` count against the cap. The pool's own monitor guards the idle list and the counts, held for a few instructions at a time. Each handle guards itself with one [[compare-and-set]], so the first \`close\` gives the connection back and every later one does nothing.

**What stays outside the lock.** \`connect()\` and \`isValid()\` can each take a network round trip, so neither runs while the pool's lock is held. If one did, every other caller, even one just giving a connection back, would wait for a stranger's handshake, and the racing tests check exactly that. The price is a short window in which a connection is in neither count: taken off the idle list but not yet counted as lent.

**Why a semaphore and a lock.** The semaphore does the waiting, with fairness and timeouts built in, and the lock does the bookkeeping. One lock with a [[Condition]] could do both, as in [the bounded blocking queue](/problems/bounded-blocking-queue), but then the timed wait and the fairness would be yours to write and test.`,
    edgeCases: [
      'A cap of one: every caller waits for the one connection, in arrival order.',
      'connect() throws: the caller gets the exception, and the slot is free for the next caller.',
      'Every idle connection is broken: acquire evicts them one by one, then opens a new one.',
      'A handle closed twice, or from two threads at once, gives its connection back once.',
      'A handle used after close: query throws IllegalStateException, and isValid returns false.',
      'A caller interrupted while waiting gets InterruptedException and takes no slot.',
    ],
    testsExplained: [
      {
        test: 'two callers at a cap of one never open a second connection',
        proves: 'The slot is reserved before connect(). The test holds the first caller inside connect(), so a pool that only checks a count would let the second caller open another connection.',
      },
      {
        test: "giving a connection back never waits for another caller's slow connect",
        proves: 'connect() runs outside the pool\'s lock. The test fails if the thread giving a connection back waits for the lock that the connecting thread holds.',
      },
      {
        test: "a slow validation of one connection never holds up another caller's acquire",
        proves: 'isValid() runs outside the lock too, so one slow check never stalls callers working with other connections.',
      },
      {
        test: 'closing one handle from two threads at once gives its connection back once',
        proves: 'The proxy\'s close is a single compareAndSet. A close that checks a flag and sets it later would put the connection in the idle list twice.',
      },
      {
        test: 'a connection that broke while idle is evicted at acquire, and the caller gets a working one',
        proves: 'Borrow-time validation keeps dead connections from ever reaching a caller.',
      },
      {
        test: 'eight callers take two hundred leases each from a pool of three: never more than three connections, none lent twice at once',
        proves: 'Under real contention the cap holds, and no connection is ever lent to two callers at the same time.',
      },
      {
        test: 'closing a handle keeps the real connection open for the next caller',
        proves: 'The caller holds a proxy: its close gives the connection back instead of disconnecting it.',
      },
      {
        test: 'No class in connectionpool.pool names FakeConnection or FakeDatabase: the pool works with any ConnectionFactory',
        proves: 'An ArchUnit rule keeps the pool on the two interfaces, so a real driver plugs in unchanged.',
      },
    ],
    extensions: [
      {
        whatIf: 'What if connections left idle for a long time should be closed?',
        change:
          'Databases drop connections that sit unused, so the pool should close them first. Each idle entry becomes an `IdleConnection` record with the time it came back, read from an injected `Clock`, and `lend` evicts any entry idle longer than `maxIdle` exactly as it evicts a broken one. A background sweep could do the same on a timer, but checking at lend time needs no extra thread.',
        before: pickFiles(solution, ['connectionpool/pool/ConnectionPool.java', 'connectionpool/Main.java']),
        after: unitFiles(`${EXT}/ext-idle-timeout`, { only: ['IdleConnection.java', 'ConnectionPool.java', 'ManualClock.java', 'Main.java'] }),
      },
      {
        whatIf: 'What if a caller forgets to close its handle?',
        change:
          'A forgotten handle holds its slot forever, and the pool slowly runs dry. Record when each connection was lent, in an identity map keyed by the real connection and timed by an injected `Clock`, and remove the entry in `giveBack`. `leaksOlderThan(limit)` then lists every connection lent longer than the limit, which is what production pools log as a likely leak.',
        before: pickFiles(solution, ['connectionpool/pool/ConnectionPool.java', 'connectionpool/Main.java']),
        after: unitFiles(`${EXT}/ext-leak-detection`, { only: ['ConnectionPool.java', 'ManualClock.java', 'Main.java'] }),
      },
    ],
    complexity: [
      { operation: 'acquire() with a working idle connection', time: 'O(1): one permit, one pop and one check', space: 'O(1) for the handle' },
      { operation: 'acquire() with nothing idle', time: 'O(1), plus however long connect() takes', space: 'O(1)' },
      { operation: 'acquire() when k idle connections are broken', time: 'O(k) checks and closes, then possibly one connect()', space: 'O(1)' },
      { operation: 'close() on a handle', time: 'O(1): one compare-and-set, one check and one push', space: 'O(1)' },
      { operation: 'the whole pool', time: 'none', space: 'O(maxSize) connections, plus one small handle per lease' },
    ],
    mistakes: [
      'Handing out the real connection, so the caller\'s close disconnects it and the pool slowly empties.',
      'Checking that the idle list is empty and the count is below the cap, and only then opening a connection: two callers both see room, and the pool opens one too many.',
      'Opening or validating connections while holding the pool\'s lock, so one slow handshake stalls every caller.',
      'Forgetting to release the permit when connect() fails or a connection is evicted, so the pool shrinks a little with every failure.',
      'A close that checks a plain boolean and sets it later, so two threads closing one handle give the connection back twice and two callers later share it.',
      'Making the pool a Singleton, so every test shares one pool and its leftover connections.',
    ],
    levelSignals: [
      {
        level: 'entry',
        signals: [
          'acquire and close reuse connections, and a closed handle refuses queries.',
          'The cap and the timeout work, with named exceptions for misuse.',
        ],
      },
      {
        level: 'mid',
        signals: [
          'A fair Semaphore reserves the slot before connect(), and a failed connect gives it back.',
          'close is a proxy with compareAndSet, and validation evicts broken connections at both ends of a lease.',
        ],
      },
      {
        level: 'senior',
        signals: [
          'Keeps connect() and isValid() outside the lock, and explains the short window that leaves in the counts.',
          'Raises idle timeouts, leak detection and pool sizing, and explains why the pool is injected rather than a Singleton.',
        ],
      },
    ],
  },
  followUps: [
    {
      q: 'Two callers ask for a connection when one slot is left. What stops both from opening one?',
      a: 'Each must take a permit before it opens anything, and only one permit is left, so the second caller waits on the semaphore. Checking a count and opening afterwards would let both see room; the permit is a reservation taken before the slow part.',
    },
    {
      q: 'Why does close give the connection back instead of closing it?',
      a: 'Callers already know to close connections, ideally in try-with-resources. A proxy with the same interface turns that habit into giving back, so no caller needs to know a pool is there, and nobody can forget a separate release method.',
    },
    {
      q: 'Why check connections at both ends of a lease?',
      a: 'At borrow time, the check catches connections that broke while idle, so a caller never gets a dead one. At return time, it keeps a connection that broke during the lease out of the idle list. Real pools often check only one end, or only connections idle for a while, to save the round trip.',
    },
    {
      q: 'How would you choose the pool size?',
      a: 'Start from what the database allows and from how many queries really run at once: the average query time multiplied by the queries per second. Many more connections than the database has cores mostly add waiting inside the database.',
    },
    {
      q: 'Why not make the pool a Singleton?',
      a: 'Production may have one pool per database, but a static instance makes every test share one pool, and its connections, with the test before. Building the pool at startup and injecting it gives production exactly one, and each test a fresh one with its own fake database.',
    },
    {
      q: 'What if a caller holds a connection for minutes?',
      a: 'Record when each lease starts, and report or log the ones older than a limit, which the leak detection extension shows. Some pools go further and take the connection back by force, but then the caller\'s next query fails, so a report is the safer first step.',
    },
  ],
  rubric: [
    { area: 'correctness', item: 'Connections are reused through handles, the cap and the timeout hold, and broken connections are evicted at both ends of a lease.', weight: 20, lessonId: 'testing-demoing' },
    { area: 'threadSafety', item: 'A fair Semaphore reserves the slot before connect(), the lock covers only the bookkeeping, and close is one compare-and-set.', weight: 25, lessonId: 'thread-safe-classes' },
    { area: 'patterns', item: 'Object Pool with a Proxy whose close gives back, and no Singleton pool.', weight: 15, lessonId: 'proxy' },
    { area: 'validation', item: 'A bad cap fails fast, a timeout has its own exception, and a failed connect gives its slot back.', weight: 10, lessonId: 'error-handling' },
    { area: 'encapsulation', item: 'Callers only ever hold a handle, never the real connection, and the pool\'s fields stay private.', weight: 10, lessonId: 'encapsulation' },
    { area: 'extensibility', item: 'The pool depends only on Connection and ConnectionFactory, so a real driver or a test fake plugs in unchanged.', weight: 5, lessonId: 'program-to-interface' },
    { area: 'tests', item: 'Tests stall connect() and isValid() at a gate to force each race, check for waiting on the lock, and stress the cap.', weight: 15, lessonId: 'testing-concurrency' },
  ],
};

export default problem;
