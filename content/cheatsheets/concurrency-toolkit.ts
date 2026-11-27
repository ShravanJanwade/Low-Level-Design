import type { ReferenceSheet } from '../types';

/** Reference → The Java concurrency toolkit: what each tool of Module 9 guarantees, and when to reach for it. */
const sheet: ReferenceSheet = {
  id: 'concurrency-toolkit',
  title: 'The Java concurrency toolkit',
  summary: 'What each Java concurrency tool guarantees and when to use it: locks, volatile, atomics, concurrent collections, executors, CompletableFuture and the coordination tools.',
  kind: 'cheatSheet',
  lessons: [
    'threads-executors',
    'synchronized',
    'visibility-volatile',
    'explicit-locks',
    'atomics-cas',
    'concurrent-collections',
    'producer-consumer',
    'deadlock',
    'coordination-tools',
    'thread-safe-classes',
    'completable-future',
  ],
  sections: [
    {
      title: 'Locks, volatile and atomics',
      blocks: [
        {
          kind: 'table',
          columns: ['Tool', 'What it guarantees', 'Use it when', 'Watch out'],
          rows: [
            [
              '`synchronized`',
              '[[mutual-exclusion|Mutual exclusion]]: one thread at a time holds the object’s lock, and the next holder sees every write made before the release.',
              'A check and its change, or several fields, must move as one step.',
              'Use the same lock for every read and write of that state, and keep slow work outside it.',
            ],
            [
              '`volatile`',
              'Visibility only: every read sees the latest write, and everything written before it.',
              'A stop flag, a value with one writer, or a reference to an immutable object replaced whole.',
              '`count++` on a volatile field still loses updates.',
            ],
            [
              '`ReentrantLock`',
              'The same as `synchronized`, plus `tryLock` with a timeout, [[lock-fairness|an optional fair order]], interruptible waits and several `Condition`s.',
              'A thread must give up after a timeout, or wait for more than one condition.',
              'Call `lock()` just before `try`, and `unlock()` in `finally`.',
            ],
            ['`ReadWriteLock`', 'Many readers at once, or one writer alone, through `ReentrantReadWriteLock`.', 'Reads far outnumber writes, and each read takes a while.', 'A read lock never upgrades to a write lock.'],
            [
              '`AtomicInteger`, `AtomicLong`, `AtomicReference`',
              'One read-modify-write, such as `incrementAndGet` or a [[compare-and-set]], in one indivisible step, with no lock.',
              'One counter or sequence number, or values kept together in one immutable object.',
              'Two atomic calls in a row are two steps, and a retry repeats any side effect.',
            ],
            ['`LongAdder`', 'Fast adds from many threads, spread over separate cells; `sum()` totals them.', 'Busy statistics that are read only now and then.', '`sum()` is not an exact snapshot while threads keep adding.'],
          ],
        },
      ],
    },
    {
      title: 'Concurrent collections',
      blocks: [
        {
          kind: 'table',
          columns: ['Collection', 'What it guarantees', 'Use it when'],
          rows: [
            [
              '`ConcurrentHashMap`',
              'Threads on different keys work at once. `merge`, `compute`, `computeIfAbsent` and `putIfAbsent` are atomic per key. No null keys or values.',
              'Shared lookups, counts, caches and per-key histories.',
            ],
            ['A concurrent set', '`ConcurrentHashMap.newKeySet()` is thread-safe, and its `add` returns false when the item was already there.', 'Shared "seen it?" checks, such as used tokens.'],
            [
              'Synchronized wrappers',
              '`Collections.synchronizedMap` and `synchronizedList` make each single call safe. A get-then-put is still a race, and a loop needs the wrapper’s lock.',
              'Rarely: a concurrent collection does more.',
            ],
            [
              '`CopyOnWriteArrayList`',
              'Each write copies the array, so reads and loops never lock and never throw `ConcurrentModificationException`.',
              'Read-mostly lists, such as listeners.',
            ],
            ['`ConcurrentLinkedQueue`', 'A lock-free, unbounded queue; `poll` returns null when it is empty.', 'Hand-offs where no thread should wait.'],
            [
              '`ArrayBlockingQueue`, `LinkedBlockingQueue`',
              '`put` waits while the queue is full, and `take` waits while it is empty. Give a `LinkedBlockingQueue` a capacity, or it never fills.',
              'Producer–consumer. A bounded queue slows producers that get ahead, which is [[backpressure]].',
            ],
          ],
        },
      ],
    },
    {
      title: 'Threads, executors and CompletableFuture',
      blocks: [
        {
          kind: 'table',
          columns: ['Tool', 'What it guarantees', 'Use it when'],
          rows: [
            ['`Thread`', '`start()` runs the job on a new thread; `run()` runs it on yours.', 'Rarely by hand: an executor reuses its threads.'],
            [
              '`ExecutorService`',
              '`Executors.newFixedThreadPool(n)` gives a fixed team of n threads that run tasks from a queue; `submit` returns a `Future`.',
              'Many short, independent tasks, with a cap on how many run at once. Call `shutdown()` when done.',
            ],
            [
              '`Future`',
              '`get()` waits for the result, or throws `ExecutionException` with the task’s failure as its cause.',
              'One result you need later; pass `get` a timeout.',
            ],
            ['A scheduled pool', '`ScheduledExecutorService` runs a task after a delay, or again at a fixed rate.', 'Expiry sweeps, retries and heartbeats.'],
            [
              '`CompletableFuture`',
              'A result still on its way. Chain `thenApply` for a plain step, `thenCompose` for a step that returns another future, `allOf` to wait for several, `exceptionally` for failures and `orTimeout` for deadlines.',
              'Independent remote calls at once, so the total time is the slowest call, not the sum.',
            ],
          ],
        },
        {
          kind: 'callout',
          tone: 'javaNote',
          md: 'Java 21 only: [[virtual-thread|virtual threads]] make a thread per task cheap, through `Executors.newVirtualThreadPerTaskExecutor()`. They cap nothing, so a limit on a downstream service still needs a `Semaphore`.',
        },
      ],
    },
    {
      title: 'Coordination tools',
      blocks: [
        {
          kind: 'table',
          columns: ['Tool', 'What it guarantees', 'Use it when'],
          rows: [
            ['`CountDownLatch`', '`await()` blocks until the count reaches zero. It never resets.', 'Wait for startup jobs, or start test threads at the same moment.'],
            ['`Semaphore`', 'At most N permits out at once; `acquire()` waits for one. Not reentrant.', 'Cap use, such as three connections or two ovens. Release in `finally`.'],
            ['`CyclicBarrier`', 'A fixed group waits until all arrive, runs an optional barrier action, then resets.', 'Threads that work in rounds.'],
            ['`Phaser`', 'A barrier whose group can grow and shrink between rounds.', 'Rounds with a changing number of threads.'],
          ],
        },
      ],
    },
    {
      title: 'Pick the lightest tool that works',
      blocks: [
        {
          kind: 'prose',
          md: [
            '1. Not shared: keep it inside one thread ([[thread-confinement]]).',
            '2. Shared but never changes: make it [[immutable]], with final fields.',
            '3. One value that changes alone: an atomic variable, or `volatile` for a flag with one writer.',
            '4. Per-key updates in a shared map: `ConcurrentHashMap` and one atomic call, such as `merge`.',
            '5. Several fields that change together: one lock around the check and the change, or one immutable snapshot in an `AtomicReference`.',
            '6. A timeout, fairness or many readers: `ReentrantLock` or `ReentrantReadWriteLock`.',
            '7. Threads that wait for each other: a `BlockingQueue` or a coordination tool, never hand-written `wait` and `notify`.',
          ].join('\n'),
        },
        {
          kind: 'callout',
          tone: 'mistake',
          md: 'Locking two objects? Take the locks in one global order, such as by card number, or a [[deadlock]] can form. When no order fits, use `tryLock` with a timeout and retry after a random pause.',
        },
      ],
    },
  ],
};

export default sheet;
