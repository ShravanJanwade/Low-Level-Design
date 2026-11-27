import type { Problem, SequenceSpec, UmlDiagram } from '../../types';
import { unitFiles } from '../../java';
import { demoOutput, pickFiles, problemPart } from '../helpers';

const EXT = 'problems/bounded-blocking-queue';

/** The queue and the two JDK types it is built from, one stage per part. Members a later part adds carry `since`. */
const diagram: UmlDiagram = {
  classes: [
    {
      id: 'queue',
      name: 'BoundedBlockingQueue',
      typeParams: 'E',
      kind: 'class',
      x: 2,
      y: 2,
      fields: [
        { visibility: '-', name: 'lock', type: 'ReentrantLock', isFinal: true },
        { visibility: '-', name: 'notFull', type: 'Condition', isFinal: true },
        { visibility: '-', name: 'notEmpty', type: 'Condition', isFinal: true },
        { visibility: '-', name: 'items', type: 'Object[]', isFinal: true },
        { visibility: '-', name: 'head', type: 'int' },
        { visibility: '-', name: 'count', type: 'int' },
        { visibility: '-', name: 'closed', type: 'boolean', since: 2 },
      ],
      methods: [
        { visibility: '+', name: 'put', params: 'item: E', returns: 'void' },
        { visibility: '+', name: 'take', params: '', returns: 'E' },
        { visibility: '+', name: 'offer', params: 'item: E, timeout, unit', returns: 'boolean', since: 1 },
        { visibility: '+', name: 'poll', params: 'timeout, unit', returns: 'Optional<E>', since: 1 },
        { visibility: '+', name: 'close', params: '', returns: 'void', since: 2 },
        { visibility: '+', name: 'isClosed', params: '', returns: 'boolean', since: 2 },
        { visibility: '+', name: 'size', params: '', returns: 'int' },
        { visibility: '+', name: 'capacity', params: '', returns: 'int' },
      ],
    },
    {
      id: 'lock',
      name: 'ReentrantLock',
      kind: 'class',
      x: 64,
      y: 2,
      fields: [],
      methods: [
        { visibility: '+', name: 'lockInterruptibly', params: '', returns: 'void' },
        { visibility: '+', name: 'unlock', params: '', returns: 'void' },
        { visibility: '+', name: 'newCondition', params: '', returns: 'Condition' },
      ],
    },
    {
      id: 'condition',
      name: 'Condition',
      kind: 'interface',
      x: 64,
      y: 28,
      fields: [],
      methods: [
        { visibility: '+', name: 'await', params: '', returns: 'void', isAbstract: true },
        { visibility: '+', name: 'awaitNanos', params: 'nanos: long', returns: 'long', isAbstract: true, since: 1 },
        { visibility: '+', name: 'signal', params: '', returns: 'void', isAbstract: true },
        { visibility: '+', name: 'signalAll', params: '', returns: 'void', isAbstract: true, since: 2 },
      ],
    },
    {
      id: 'closedException',
      name: 'QueueClosedException',
      kind: 'class',
      x: 2,
      y: 58,
      fields: [],
      methods: [],
    },
  ],
  relations: [
    { id: 'r-lock', from: 'queue', to: 'lock', kind: 'association', navigable: true, label: 'lock', toMultiplicity: '1', field: 'lock' },
    { id: 'r-conditions', from: 'queue', to: 'condition', kind: 'association', navigable: true, label: 'notFull, notEmpty', toMultiplicity: '2', field: 'notFull' },
    { id: 'r-makes', from: 'lock', to: 'condition', kind: 'dependency', label: 'newCondition()' },
    { id: 'r-throws', from: 'queue', to: 'closedException', kind: 'dependency', label: 'throws' },
  ],
  stages: [
    {
      caption: 'Part 1: one lock guards a ring buffer, and two conditions made from it park producers and consumers apart.',
      add: ['queue', 'lock', 'condition', 'r-lock', 'r-conditions', 'r-makes'],
      focus: ['queue', 'condition'],
    },
    {
      caption: 'Part 2: no new classes. offer and poll wait with awaitNanos, carrying what is left of the timeout.',
      add: [],
      focus: ['queue'],
    },
    {
      caption: 'Part 3: a closed flag under the same lock, signalAll to wake every waiter, and an exception for a closed queue.',
      add: ['closedException', 'r-throws'],
      focus: ['queue', 'closedException'],
    },
  ],
};

/** A barista waits on an empty queue until a cashier's put wakes it, as the final solution runs it. */
const handOffSequence: SequenceSpec = {
  participants: [
    { id: 'barista', label: 'barista thread', kind: 'actor' },
    { id: 'cashier', label: 'cashier thread', kind: 'actor' },
    { id: 'queue', label: 'orders: BoundedBlockingQueue' },
    { id: 'notEmpty', label: 'notEmpty: Condition' },
  ],
  messages: [
    {
      from: 'barista',
      to: 'queue',
      label: 'take()',
      kind: 'sync',
      caption: 'The barista takes the lock and finds the queue empty. It cannot give up, so it must wait for an order.',
    },
    {
      from: 'queue',
      to: 'notEmpty',
      label: 'await()',
      kind: 'sync',
      caption: 'await releases the lock and parks the barista. Releasing it is the point: the cashier needs the lock to add anything.',
    },
    {
      from: 'cashier',
      to: 'queue',
      label: 'put(order 7)',
      kind: 'sync',
      caption: 'The cashier takes the free lock, sees room, and writes order 7 into the slot after the last item in the ring buffer.',
    },
    {
      from: 'queue',
      to: 'notEmpty',
      label: 'signal()',
      kind: 'sync',
      caption: 'One item arrived, so one consumer can go on: signal wakes exactly one thread waiting on notEmpty, never a producer.',
    },
    { from: 'queue', to: 'cashier', label: '', kind: 'return', caption: 'put releases the lock in its finally block and returns.' },
    {
      from: 'notEmpty',
      to: 'queue',
      label: 'barista wakes',
      kind: 'return',
      caption: 'The barista wakes inside await, takes the lock back, and checks its while loop again: the queue now holds an order.',
    },
    {
      from: 'queue',
      to: 'barista',
      label: 'order 7',
      kind: 'return',
      caption: 'take removes the head, signals notFull for any waiting producer, releases the lock and returns the order.',
    },
  ],
};

const parts = [
  problemPart('bounded-blocking-queue', 1, diagram, {
    requirement: 'Part 1: a queue with a fixed capacity that many threads share: put waits while it is full, and take waits while it is empty.',
    brief: `Build \`BoundedBlockingQueue<E>\` in \`boundedblockingqueue\`. Items come out in the order they went in, and any number of threads may use the queue at once. The tests call:

- \`new BoundedBlockingQueue<>(int capacity)\`. Throw \`IllegalArgumentException\` for a capacity below 1.
- \`void put(E item)\` adds the item at the tail, waiting while the queue is full. A null item throws \`NullPointerException\`.
- \`E take()\` removes and returns the item at the head, waiting while the queue is empty.
- \`int size()\` counts the items waiting, and \`int capacity()\` returns the bound.
- An interrupted \`put\` or \`take\` throws \`InterruptedException\` and leaves the queue unchanged.

Guard everything with one \`ReentrantLock\`, and wait on two \`Condition\`s made from it: \`notFull\` for producers and \`notEmpty\` for consumers. A design check looks for exactly that, and another bans every queue class in \`java.util.concurrent\`. Keep the items in a fixed array used as a [[ring buffer]], so \`put\` and \`take\` run in constant time.`,
    hints: [
      'A waiting thread must give up the lock while it waits, or nobody could ever add or remove an item. `Condition.await()` does exactly that, and takes the lock back before it returns.',
      'Wait in a `while` loop, never an `if`. A woken thread must check again, because another thread may have taken the item first, and a thread can even wake with no signal at all.',
      'Keep `head` and `count`: the tail slot is `(head + count) % items.length`. Signal `notEmpty` after adding and `notFull` after removing. Use `lock.lockInterruptibly()`, and unlock in a `finally`.',
    ],
    solutionNotes:
      'One lock guards the array, `head` and `count`, and every method takes it, `size` included. A full queue parks producers on `notFull` and an empty one parks consumers on `notEmpty`, so each `put` wakes exactly one consumer and each `take` exactly one producer. The ring buffer turns both operations into an index update, with no shifting.',
    openFirst: 'boundedblockingqueue/BoundedBlockingQueue.java',
  }),
  problemPart('bounded-blocking-queue', 2, diagram, {
    requirement: 'Part 2: callers who cannot wait forever need offer and poll, which give up after a timeout.',
    brief: `Add two timed methods to \`BoundedBlockingQueue\`:

- \`boolean offer(E item, long timeout, TimeUnit unit)\` adds the item if there is room, waiting at most the timeout for some. It returns false, adding nothing, when the queue stays full.
- \`Optional<E> poll(long timeout, TimeUnit unit)\` removes and returns the head, waiting at most the timeout for an item. It returns \`Optional.empty()\` when the queue stays empty.
- A zero or negative timeout never waits: it answers from the queue as it is right now.
- Both throw \`InterruptedException\` when interrupted while waiting, and a null item still throws \`NullPointerException\`.

A thread can wake before its time is up and find the queue still full or still empty. It must then keep waiting for what is left of its timeout, not start the whole timeout again. The tests use short timeouts only where the call should give up, and five seconds where it should succeed, so a busy machine cannot make them fail.`,
    hints: [
      '`Condition.awaitNanos(nanos)` waits at most that long and returns roughly how much of it is left, so a loop can carry the remainder from one wakeup to the next.',
      'Turn the timeout into nanoseconds once, before the loop. Inside it: if nothing is left, give up; otherwise `nanosLeft = notFull.awaitNanos(nanosLeft)`.',
      'The loops are the ones in `put` and `take` with one extra exit. Reuse `enqueue` and `dequeue`, so the timed methods signal the other side exactly as the untimed ones do.',
    ],
    solutionNotes:
      'Each timed method turns its timeout into nanoseconds once and hands the remainder back to `awaitNanos` on every pass through its loop, so an early wakeup never stretches the total wait. Giving up is just the loop\'s second exit: false or `Optional.empty()`. Adding and removing still go through `enqueue` and `dequeue`, so the right condition is always signalled.',
    openFirst: 'boundedblockingqueue/BoundedBlockingQueue.java',
  }),
  problemPart('bounded-blocking-queue', 3, diagram, {
    requirement: 'Part 3: many producers and consumers now share one queue, and producers need a way to say they are finished.',
    brief: `Add \`void close()\` and \`boolean isClosed()\`. \`QueueClosedException\` is given. Once the queue is closed:

- \`put\` and \`offer\` throw \`QueueClosedException\`, even when there is room.
- \`take\` and \`poll\` still hand out the items that were left, oldest first. When none are left, \`take\` throws \`QueueClosedException\` and \`poll\` returns \`Optional.empty()\` at once, without waiting out its timeout.
- Every thread already waiting wakes up and gets the answer it would get now: a waiting producer throws \`QueueClosedException\`, and a waiting consumer takes a leftover item or sees that the queue is closed.
- Closing twice does no harm.

The racing tests park three consumers in \`take()\`, or three producers in \`put()\`, and then close the queue under them: every one of them must wake. A stress test passes a thousand items from four producers to three consumers through a queue of eight, then closes it, and checks that no item was lost, none came out twice, and the queue never held more than eight.`,
    hints: [
      'A closed queue is a new reason to stop waiting. Add it to every loop condition, then decide after the loop what the thread should do.',
      '`close` must wake everyone, so one `signal()` is not enough: three waiting consumers need three wakeups. Call `signalAll()` on both conditions, under the lock.',
      'Producers loop `while (!closed && count == items.length)`, then throw if the queue is closed. Consumers loop `while (!closed && count == 0)`, then throw or return empty only if the queue is still empty.',
    ],
    solutionNotes:
      '`closed` is one more field under the same lock, and one more way out of every wait loop. `close` sets it and calls `signalAll` on both conditions, because every waiter has to wake and check again, not just one. Consumers look for items before they look at `closed`, so the items left at close are still handed out first.',
    openFirst: 'boundedblockingqueue/BoundedBlockingQueue.java',
  }),
];

const solution = parts[parts.length - 1]!.solution;

const problem: Problem = {
  id: 'bounded-blocking-queue',
  number: 35,
  title: 'Bounded blocking queue',
  tier: 3,
  flagship: false,
  styles: ['DS'],
  minutes: 45,
  prompt: 'Implement a blocking queue with a fixed capacity that producer and consumer threads can share.',
  askTheInterviewer: [
    {
      q: 'What should happen when a producer finds the queue full?',
      answer: 'It waits for room. Later we will also want a version that gives up after a timeout.',
      importance: 'mustAsk',
      why: 'Waiting rather than failing is what makes the queue blocking, and the timeout is the second part of the round.',
    },
    {
      q: 'And when a consumer finds it empty?',
      answer: 'It waits until an item arrives.',
      importance: 'mustAsk',
      why: 'Producers and consumers both wait, for different reasons, which is why the queue needs two separate [[Condition|conditions]].',
    },
    {
      q: 'How many producer and consumer threads will share it?',
      answer: 'Many of each, all at the same time.',
      importance: 'mustAsk',
      why: 'Every method must be thread-safe, and each change must wake the right kind of waiting thread.',
    },
    {
      q: 'May I use the queues in java.util.concurrent?',
      answer: 'No. Build the waiting yourself, with a lock and conditions. Plain arrays and collections are fine.',
      importance: 'mustAsk',
      why: 'It rules out wrapping an existing [[BlockingQueue]], so the round is about the lock, the conditions and the wait loops.',
    },
    {
      q: 'Is the capacity fixed when the queue is created?',
      answer: 'Yes.',
      importance: 'useful',
      why: 'A fixed capacity means one array, allocated once, used as a ring buffer: constant-time put and take, and no resizing.',
    },
    {
      q: 'Must items come out in the order they went in?',
      answer: 'Yes, oldest first.',
      importance: 'useful',
      why: 'First in, first out decides the storage: a ring buffer, with a head index and a count.',
    },
    {
      q: 'Are null items allowed?',
      answer: 'No.',
      importance: 'useful',
      why: 'Rejecting null keeps "nothing" unambiguous, so poll can answer with `Optional.empty()`.',
    },
    {
      q: 'How do consumers find out that the producers are finished?',
      answer: 'Later on, the queue can be closed: producers stop, and consumers finish the items left and then learn it is closed.',
      importance: 'useful',
      why: 'It is part 3, and the alternative, a [[poison pill]] per consumer, is worth knowing too.',
    },
    {
      q: 'What should a thread do if it is interrupted while it waits?',
      answer: 'Stop waiting, throw InterruptedException, and leave the queue as it was.',
      importance: 'useful',
      why: 'It is why the code uses `lockInterruptibly` and `await`, which both throw `InterruptedException`, and changes nothing before the wait ends.',
    },
    {
      q: 'How busy will the queue be?',
      answer: 'Thousands of items a second at peak.',
      importance: 'useful',
      why: 'One lock held for a few instructions handles that easily, so a two-lock design would be premature.',
    },
    {
      q: 'What will the items be?',
      answer: 'Orders today, maybe log lines tomorrow.',
      importance: 'irrelevant',
      why: 'The queue is generic and never looks inside an item.',
    },
    {
      q: 'Should the queue print nicely for debugging?',
      answer: 'If you like.',
      importance: 'irrelevant',
      why: 'A toString changes nothing about the waiting or the storage.',
    },
  ],
  parts,
  walkthrough: {
    requirements: {
      functional: [
        'Hand items out in the order they were added, holding at most `capacity` at a time.',
        'Make `put` wait while the queue is full, and `take` wait while it is empty.',
        'Let `offer` and `poll` give up after a timeout.',
        'Close the queue: refuse new items, hand out the ones left, and wake every waiting thread.',
      ],
      nonFunctional: [
        'Thread-safe for any number of producers and consumers at once.',
        'Constant-time put and take, with all storage allocated once, up front.',
        'Built from a `ReentrantLock` and two `Condition`s, with no queue class from `java.util.concurrent`.',
      ],
      outOfScope: [
        'Growing the capacity while the queue is in use.',
        'Peeking at the head, removing from the middle, or iterating over the items.',
        'Choosing which waiting thread wakes first: that is the lock\'s business.',
      ],
    },
    useCases: [
      'A cashier thread puts orders while a barista thread takes them, and the cashier never gets more than the capacity ahead.',
      'A request handler offers a log line for 20 milliseconds and drops it if the queue stays full.',
      'A worker polls for a job for five seconds, then checks whether it should stop.',
      'When the rush ends, the queue is closed, and the baristas finish the orders left and then stop.',
    ],
    api: [
      {
        signature: 'BoundedBlockingQueue(int capacity)',
        description: 'Creates an empty queue that holds at most capacity items. Throws IllegalArgumentException for a capacity below 1.',
      },
      {
        signature: 'void put(E item)',
        description: 'Adds the item, waiting while the queue is full. Throws QueueClosedException once the queue is closed, and InterruptedException if interrupted while waiting.',
      },
      {
        signature: 'E take()',
        description: 'Removes and returns the oldest item, waiting while the queue is empty. Throws QueueClosedException once the queue is closed and empty.',
      },
      {
        signature: 'boolean offer(E item, long timeout, TimeUnit unit)',
        description: 'Like put, but returns false, adding nothing, if no room appears within the timeout.',
      },
      {
        signature: 'Optional<E> poll(long timeout, TimeUnit unit)',
        description: 'Like take, but returns empty if no item appears within the timeout, or at once if the queue is closed and empty.',
      },
      {
        signature: 'void close()',
        description: 'Refuses new items from now on and wakes every waiting thread.',
      },
    ],
    entities: [
      { name: 'BoundedBlockingQueue', why: 'The queue: a ring buffer, its counters and its closed flag, all behind one lock.' },
      { name: 'ReentrantLock', why: 'The one lock every method takes; it also makes the two conditions.' },
      { name: 'Condition', why: 'A wait set: producers wait on notFull, and consumers on notEmpty.' },
      { name: 'QueueClosedException', why: 'Tells a producer the queue is closed, and a consumer that it is closed and empty.' },
    ],
    diagram,
    patternsUsed: [
      {
        pattern: 'Producer–Consumer',
        why: 'The queue is the buffer between producers and consumers: it lets them run at different speeds, and its bound slows producers down when consumers fall behind.',
      },
      {
        pattern: 'Pessimistic Locking',
        why: 'Every method takes the one lock before it reads or changes anything, because every operation is a check followed by a change that no other thread may interleave.',
      },
    ],
    patternsNotUsed: [
      {
        pattern: 'Optimistic Locking',
        why: 'A [[compare-and-set]] retry loop can update a counter without a lock, but it cannot make a thread wait for room or for an item. Lock-free queues never block, which is why a blocking queue needs a lock and conditions.',
      },
      {
        pattern: 'Observer',
        why: 'A signal looks like a notification, but it carries nothing and goes to one anonymous waiter, who must check the queue again. The conditions are wait sets, not subscriber lists.',
      },
      {
        pattern: 'Singleton',
        why: 'Each pipeline gets its own queue, created by whatever code wires its producers to its consumers, and each test gets a fresh one.',
      },
    ],
    sequence: handOffSequence,
    solution,
    solutionNotes: {
      'boundedblockingqueue/BoundedBlockingQueue.java:12': 'Two conditions from one lock: producers wait on notFull, consumers on notEmpty, so a signal never wakes the wrong kind of thread.',
      'boundedblockingqueue/BoundedBlockingQueue.java:14': 'A ring buffer: head and count find the items, and indexes wrap with %, so nothing is ever shifted.',
      'boundedblockingqueue/BoundedBlockingQueue.java:29': 'lockInterruptibly lets an interrupt reach a thread that is still waiting for the lock itself, not only one parked in await.',
      'boundedblockingqueue/BoundedBlockingQueue.java:31': 'A while loop, never an if: a woken producer checks again, since another producer may have filled the slot first.',
      'boundedblockingqueue/BoundedBlockingQueue.java:32': 'await releases the lock while it waits and takes it back before returning, so the loop always re-checks with the lock held.',
      'boundedblockingqueue/BoundedBlockingQueue.java:48': 'Consumers look for items before they look at closed, so the items left at close are still handed out.',
      'boundedblockingqueue/BoundedBlockingQueue.java:67': 'awaitNanos returns what is left of the wait, so an early wakeup carries the remainder instead of starting the timeout again.',
      'boundedblockingqueue/BoundedBlockingQueue.java:99': 'signalAll, not signal: closing changes the answer for every waiter at once, and one signal would leave the others asleep forever.',
      'boundedblockingqueue/BoundedBlockingQueue.java:139': 'One item added, so one consumer can proceed: a single signal is exactly enough here.',
      'boundedblockingqueue/BoundedBlockingQueue.java:146': 'Clearing the slot lets the garbage collector reclaim an item the queue has handed out.',
      'boundedblockingqueue/Main.java:81': 'Close comes after every cashier has finished, so the baristas drain every order and then stop on QueueClosedException.',
    },
    demoOutput: demoOutput('bounded-blocking-queue-p3'),
    concurrency: `**What is shared.** The ring buffer, \`head\`, \`count\` and \`closed\`. Every producer and consumer reads and changes them, and every operation is a [[check-then-act]]: is there room? then add; is there an item? then remove. Two consumers that both saw the last item would both remove it.

**What guards it.** One [[ReentrantLock]], taken by every method, \`size\` and \`isClosed\` included. A thread that must wait calls \`await\` on a [[Condition]], which releases the lock while it waits and takes it back before returning, so the thread re-checks its loop with the lock held. Producers wait on \`notFull\` and consumers on \`notEmpty\`, so each \`put\` signals one consumer, each \`take\` one producer, and no signal is wasted on a thread of the wrong kind.

**Why while, and why signalAll at close.** A woken thread may find its reason gone, because another thread got there first or because of a [[spurious wakeup]], so every wait sits in a loop. A normal \`put\` frees exactly one consumer, so \`signal\` is enough, but \`close\` changes the answer for every waiter at once, and a single \`signal\` there would leave the rest asleep forever: a [[lost wakeup]].

**Why one lock.** At thousands of items a second, each thread holds it for a few instructions, so that [[lock granularity]] costs nothing measurable. If profiling ever showed producers and consumers queuing for it, the next step is the two-lock design of \`LinkedBlockingQueue\`: one lock for the tail, one for the head, and an atomic count between them.`,
    edgeCases: [
      'A queue of capacity 1: every put waits for the take before it.',
      'A full queue with a waiting producer: one take wakes exactly that producer, which fills the slot again.',
      'An interrupted put or take throws InterruptedException and leaves the queue exactly as it was.',
      'A zero or negative timeout answers at once, without waiting.',
      'Close with items left: consumers still get every item, then QueueClosedException, and a poll returns empty at once.',
      'Producers waiting on a full queue when it closes all throw QueueClosedException, and none of their items is added.',
    ],
    testsExplained: [
      {
        test: 'close wakes every consumer waiting on an empty queue, and each gets QueueClosedException',
        proves: 'close uses signalAll. With a single signal, two of the three parked consumers would sleep forever, and the test would find them still waiting.',
      },
      {
        test: 'close wakes every producer waiting on a full queue, and each gets QueueClosedException',
        proves: 'Producers parked on notFull are woken too, and a closed queue adds none of their items, while the item already inside can still be taken.',
      },
      {
        test: 'four producers and three consumers pass a thousand items through a queue of eight, losing none and repeating none',
        proves: 'Under real contention, every item arrives exactly once and the queue never holds more than its capacity.',
      },
      {
        test: 'two consumers waiting on an empty queue each get one of the next two items',
        proves: 'Each put signals notEmpty, so each item wakes one waiting consumer, and no item goes to two consumers.',
      },
      {
        test: 'put waits on a full queue until another thread takes an item',
        proves: 'A full queue parks the producer instead of overwriting the head or failing, and a take wakes it.',
      },
      {
        test: 'offer waits for room and succeeds when a take frees a slot in time',
        proves: 'A timed offer really waits, and a signal before its deadline lets it finish with true.',
      },
      {
        test: "a single consumer gets each producer's items in the order that producer put them",
        proves: 'First in, first out holds across producers: items from one producer never overtake each other.',
      },
      {
        test: 'BoundedBlockingQueue guards its state with one lock and waits on two Conditions',
        proves: 'A design check holds the round to its point: one lock, and separate conditions for producers and consumers.',
      },
    ],
    extensions: [
      {
        whatIf: 'What if a consumer wants to take a batch of items in one trip?',
        change:
          'Add `drainTo(sink, maxItems)`, which moves up to `maxItems` items into the caller\'s collection under one lock acquisition and never waits. It reuses `dequeue`, which signals `notFull` once per item, so draining k items wakes up to k waiting producers. A single signal after the loop would wake one producer while k slots stood empty.',
        before: pickFiles(solution, ['boundedblockingqueue/BoundedBlockingQueue.java', 'boundedblockingqueue/Main.java']),
        after: unitFiles(`${EXT}/ext-drain-to`, { only: ['BoundedBlockingQueue.java', 'Main.java'] }),
      },
      {
        whatIf: 'What if urgent items should come out before older ones?',
        change:
          'The waiting depends only on counts, and only the storage cares about order, so move the storage behind an `ItemStore` interface: `RingBufferStore` keeps the oldest-first order, and `PriorityStore` wraps a `java.util.PriorityQueue`. The lock, the conditions and the wait loops do not change, and `BoundedBlockingQueue.prioritized(capacity, order)` picks the heap. Taking from a heap costs O(log n) instead of O(1).',
        before: pickFiles(solution, ['boundedblockingqueue/BoundedBlockingQueue.java', 'boundedblockingqueue/Main.java']),
        after: unitFiles(`${EXT}/ext-priority-store`, { only: ['ItemStore.java', 'RingBufferStore.java', 'PriorityStore.java', 'BoundedBlockingQueue.java', 'Main.java'] }),
      },
    ],
    complexity: [
      { operation: 'put(item) or take() when it does not wait', time: 'O(1): one slot written or read, then one signal', space: 'O(1)' },
      { operation: 'offer or poll with a timeout', time: 'O(1), plus at most the timeout spent waiting', space: 'O(1)' },
      { operation: 'size() and isClosed()', time: 'O(1) under the lock', space: 'O(1)' },
      { operation: 'close() with w waiting threads', time: 'O(w): every waiter wakes to check again', space: 'O(1)' },
      { operation: 'the whole queue', time: 'none', space: 'O(capacity), allocated once in the constructor' },
    ],
    mistakes: [
      'Waiting with `if` instead of `while`. A consumer that wakes to find the queue empty again removes a slot that holds nothing, and `count` goes negative.',
      'Calling `await` or `signal` without holding the lock, which throws `IllegalMonitorStateException`.',
      'Signalling the wrong condition: a `put` that signals `notFull` wakes producers that cannot use the new item, while the consumers sleep on.',
      'One condition with `signal()`: a signal meant for a consumer can wake a producer, which simply waits again, and the consumer never wakes.',
      'Closing with `signal()` instead of `signalAll()`, so only one waiting thread ever learns that the queue is closed.',
      'Shifting the array on every take, which makes take O(n) when a ring buffer makes it O(1).',
    ],
    levelSignals: [
      {
        level: 'entry',
        signals: [
          'put and take work, with the lock always released in a finally block.',
          'A bad capacity and null items fail fast, and items come out in order.',
        ],
      },
      {
        level: 'mid',
        signals: [
          'Two conditions, waits in while loops, and the right condition signalled after each change.',
          'Timed methods carry the remaining time from one wakeup to the next.',
        ],
      },
      {
        level: 'senior',
        signals: [
          'Explains why put needs only signal but close needs signalAll, and what a lost wakeup looks like in practice.',
          "Compares one lock with LinkedBlockingQueue's two-lock design, and closing the queue with poison pills.",
        ],
      },
    ],
  },
  followUps: [
    {
      q: 'Two consumers wait on an empty queue and one item arrives. What happens?',
      a: 'put signals notEmpty once, so exactly one consumer wakes, takes the lock back and removes the item. The other keeps waiting. A woken consumer re-checks in a while loop because, with more threads, another consumer may have taken the item before it got the lock.',
    },
    {
      q: 'Why two conditions instead of one?',
      a: 'With one condition, a signal meant for a consumer can wake a producer that cannot use it, so to be safe you would need signalAll, which wakes every thread for every item. Two conditions let put wake only consumers and take wake only producers, so one signal per change is enough.',
    },
    {
      q: 'Why must the wait sit in a while loop, not an if?',
      a: 'A thread can wake without a signal, another thread can take the item between the signal and the moment the woken thread gets the lock, and close wakes everyone at once. In each case the reason to proceed may be gone, so the thread must check the condition again before acting.',
    },
    {
      q: 'How would you let producers and consumers work at the same time?',
      a: 'Use two locks, as LinkedBlockingQueue does: producers take the tail lock and consumers the head lock, over linked nodes, with an atomic count between them. A producer that makes the queue non-empty must briefly take the head lock to signal consumers. It is more code, worth it only when measurements show threads waiting for the one lock.',
    },
    {
      q: 'Why not synchronized with wait and notifyAll?',
      a: 'It works, but an object has only one wait set, so every change must wake every waiter with notifyAll. A ReentrantLock gives two conditions, timed waits that report the time left, and a lock acquisition that an interrupt can stop.',
    },
    {
      q: 'How else could consumers learn that the producers are done?',
      a: 'With a poison pill: each producer, or a coordinator, puts one special item per consumer at the end, and a consumer that takes one stops. It needs no change to the queue, but you must know how many consumers there are, and the pill must be a value that real items never take.',
    },
  ],
  rubric: [
    { area: 'correctness', item: 'Items come out oldest first, put and take wait and wake as described, timed methods give up on time, and close behaves as part 3 says.', weight: 20, lessonId: 'producer-consumer' },
    { area: 'threadSafety', item: 'One lock guards the buffer, the counters and the closed flag; every wait is a while loop on the right condition, and close uses signalAll.', weight: 25, lessonId: 'explicit-locks' },
    { area: 'validation', item: 'A capacity below 1 and null items fail fast, and an interrupted wait leaves the queue unchanged.', weight: 10, lessonId: 'design-by-contract' },
    { area: 'responsibilities', item: 'enqueue and dequeue keep the index arithmetic and the signalling in one place each, so every public method stays short.', weight: 10, lessonId: 'small-methods' },
    { area: 'encapsulation', item: 'The array, the counters and the lock are private, and the queue never hands its array out.', weight: 10, lessonId: 'encapsulation' },
    { area: 'tests', item: 'Tests park threads before acting, use generous timeouts where a call should succeed, and stress the queue for loss, repeats and the bound.', weight: 15, lessonId: 'testing-concurrency' },
    { area: 'time', item: 'put and take working early, then timeouts, then close, with the code compiling throughout.', weight: 10, lessonId: 'time-pressure' },
  ],
};

export default problem;
