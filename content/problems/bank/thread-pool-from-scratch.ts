import type { Problem, SequenceSpec, StateSpec, UmlDiagram } from '../../types';
import { unitFiles } from '../../java';
import { demoOutput, pickFiles, problemPart } from '../helpers';

const EXT = 'problems/thread-pool-from-scratch';

/** The pool's classes, one stage per part. Members a later part adds carry `since`. */
const diagram: UmlDiagram = {
  classes: [
    {
      id: 'pool',
      name: 'SimpleThreadPool',
      kind: 'class',
      x: 40,
      y: 2,
      fields: [
        { visibility: '-', name: 'lock', type: 'ReentrantLock', isFinal: true, since: 2 },
        { visibility: '-', name: 'workQueue', type: 'BlockingQueue<Runnable>', isFinal: true },
        { visibility: '-', name: 'rejectionPolicy', type: 'RejectionPolicy', isFinal: true },
        { visibility: '-', name: 'workers', type: 'List<Thread>', isFinal: true },
        { visibility: '-', name: 'stopped', type: 'CountDownLatch', isFinal: true, since: 2 },
        { visibility: '-', name: 'state', type: 'RunState', since: 2 },
      ],
      methods: [
        { visibility: '+', name: 'execute', params: 'task: Runnable', returns: 'void' },
        { visibility: '+', name: 'submit', params: 'task: Callable<T>', returns: 'Future<T>', since: 1 },
        { visibility: '+', name: 'shutdown', params: '', returns: 'void', since: 2 },
        { visibility: '+', name: 'shutdownNow', params: '', returns: 'List<Runnable>', since: 2 },
        { visibility: '+', name: 'awaitTermination', params: 'timeout, unit', returns: 'boolean', since: 2 },
        { visibility: '+', name: 'isShutdown', params: '', returns: 'boolean', since: 2 },
        { visibility: '+', name: 'isTerminated', params: '', returns: 'boolean', since: 2 },
      ],
    },
    {
      id: 'state',
      name: 'RunState',
      kind: 'enum',
      x: 2,
      y: 2,
      constants: ['RUNNING', 'SHUTDOWN', 'STOP'],
      fields: [],
      methods: [],
    },
    {
      id: 'queue',
      name: 'BlockingQueue',
      typeParams: 'E',
      kind: 'interface',
      x: 106,
      y: 2,
      fields: [],
      methods: [
        { visibility: '+', name: 'offer', params: 'task: E', returns: 'boolean', isAbstract: true },
        { visibility: '+', name: 'take', params: '', returns: 'E', isAbstract: true },
        { visibility: '+', name: 'poll', params: 'timeout, unit', returns: 'E', isAbstract: true, since: 2 },
        { visibility: '+', name: 'drainTo', params: 'sink: Collection', returns: 'int', isAbstract: true, since: 2 },
      ],
    },
    {
      id: 'factory',
      name: 'ThreadFactory',
      kind: 'interface',
      x: 106,
      y: 28,
      fields: [],
      methods: [{ visibility: '+', name: 'newThread', params: 'work: Runnable', returns: 'Thread', isAbstract: true }],
    },
    {
      id: 'policy',
      name: 'RejectionPolicy',
      kind: 'interface',
      x: 20,
      y: 56,
      minWidth: 30,
      fields: [],
      methods: [{ visibility: '+', name: 'reject', params: 'task', returns: 'void', isAbstract: true }],
    },
    {
      id: 'abort',
      name: 'AbortPolicy',
      kind: 'class',
      x: 2,
      y: 78,
      fields: [],
      methods: [{ visibility: '+', name: 'reject', params: 'task', returns: 'void' }],
    },
    {
      id: 'callerRuns',
      name: 'CallerRunsPolicy',
      kind: 'class',
      x: 33,
      y: 78,
      fields: [],
      methods: [{ visibility: '+', name: 'reject', params: 'task', returns: 'void' }],
    },
    {
      id: 'future',
      name: 'TaskFuture',
      typeParams: 'T',
      kind: 'class',
      x: 66,
      y: 56,
      fields: [
        { visibility: '-', name: 'task', type: 'Callable<T>', isFinal: true },
        { visibility: '-', name: 'state', type: 'AtomicReference<State>', isFinal: true },
        { visibility: '-', name: 'finished', type: 'CountDownLatch', isFinal: true },
        { visibility: '-', name: 'value', type: 'T' },
        { visibility: '-', name: 'failure', type: 'Throwable' },
      ],
      methods: [
        { visibility: '+', name: 'run', params: '', returns: 'void' },
        { visibility: '+', name: 'get', params: '', returns: 'T' },
        { visibility: '+', name: 'get', params: 'timeout, unit', returns: 'T' },
        { visibility: '+', name: 'cancel', params: 'mayInterrupt: boolean', returns: 'boolean' },
        { visibility: '+', name: 'isDone', params: '', returns: 'boolean' },
        { visibility: '+', name: 'isCancelled', params: '', returns: 'boolean' },
      ],
    },
    {
      id: 'futureApi',
      name: 'Future',
      typeParams: 'T',
      kind: 'interface',
      x: 124,
      y: 56,
      fields: [],
      methods: [
        { visibility: '+', name: 'get', params: '', returns: 'T', isAbstract: true },
        { visibility: '+', name: 'cancel', params: 'mayInterrupt: boolean', returns: 'boolean', isAbstract: true },
        { visibility: '+', name: 'isDone', params: '', returns: 'boolean', isAbstract: true },
      ],
    },
    {
      id: 'callable',
      name: 'Callable',
      typeParams: 'T',
      kind: 'interface',
      x: 124,
      y: 80,
      fields: [],
      methods: [{ visibility: '+', name: 'call', params: '', returns: 'T', isAbstract: true }],
    },
  ],
  relations: [
    { id: 'r-queue', from: 'pool', to: 'queue', kind: 'association', navigable: true, label: 'workQueue', toMultiplicity: '1', field: 'workQueue' },
    { id: 'r-factory', from: 'pool', to: 'factory', kind: 'dependency', label: 'makes workers' },
    { id: 'r-policy', from: 'pool', to: 'policy', kind: 'association', navigable: true, label: 'rejectionPolicy', toMultiplicity: '1', field: 'rejectionPolicy' },
    { id: 'r-abort', from: 'abort', to: 'policy', kind: 'realization' },
    { id: 'r-caller', from: 'callerRuns', to: 'policy', kind: 'realization' },
    { id: 'r-creates', from: 'pool', to: 'future', kind: 'dependency', label: 'creates' },
    { id: 'r-future-api', from: 'future', to: 'futureApi', kind: 'realization' },
    { id: 'r-task', from: 'future', to: 'callable', kind: 'association', navigable: true, label: 'task', toMultiplicity: '1', field: 'task' },
    { id: 'r-state', from: 'pool', to: 'state', kind: 'association', navigable: true, label: 'state', toMultiplicity: '1', field: 'state' },
  ],
  stages: [
    {
      caption: 'Part 1: workers take tasks from an injected queue, and a full queue goes to an injected rejection policy.',
      add: ['pool', 'queue', 'factory', 'policy', 'abort', 'callerRuns', 'r-queue', 'r-factory', 'r-policy', 'r-abort', 'r-caller'],
      focus: ['pool', 'policy'],
    },
    {
      caption: 'Part 2: submit wraps each Callable in a TaskFuture, a Runnable for the queue and a Future for the caller.',
      add: ['future', 'futureApi', 'callable', 'r-creates', 'r-future-api', 'r-task'],
      focus: ['future'],
    },
    {
      caption: 'Part 3: a run state, guarded by one lock, decides what execute accepts and when the workers stop.',
      add: ['state', 'r-state'],
      focus: ['pool', 'state'],
    },
  ],
};

/** Submitting a Callable and waiting for its result, as the final solution runs it. */
const submitSequence: SequenceSpec = {
  participants: [
    { id: 'caller', label: 'report thread', kind: 'actor' },
    { id: 'pool', label: 'pool: SimpleThreadPool' },
    { id: 'future', label: 'future: TaskFuture' },
    { id: 'queue', label: 'workQueue: BlockingQueue' },
    { id: 'worker', label: 'worker-1: Thread' },
  ],
  messages: [
    {
      from: 'caller',
      to: 'pool',
      label: 'submit(priceLookup)',
      kind: 'sync',
      caption: 'A report thread hands over a Callable. It wants a price back later, so it uses submit rather than execute.',
    },
    {
      from: 'pool',
      to: 'future',
      label: 'new TaskFuture(priceLookup)',
      kind: 'create',
      caption: 'submit wraps the Callable in a TaskFuture: a command the queue can hold as a Runnable, and a handle the caller can hold as a Future.',
    },
    {
      from: 'pool',
      to: 'queue',
      label: 'offer(future)',
      kind: 'sync',
      caption: 'Under the pool\'s lock, execute checks that the pool is still running and offers the future to the queue in the same step.',
    },
    {
      from: 'queue',
      to: 'pool',
      label: 'true',
      kind: 'return',
      caption: 'There was room. A false answer would go to the rejection policy, after the lock is released.',
    },
    {
      from: 'pool',
      to: 'caller',
      label: 'future',
      kind: 'return',
      caption: 'submit returns at once. The caller holds a handle to a result that does not exist yet.',
    },
    {
      from: 'worker',
      to: 'queue',
      label: 'poll(50 ms)',
      kind: 'sync',
      caption: 'An idle worker waits on the queue for up to 50 milliseconds at a time, checking the run state between waits.',
    },
    { from: 'queue', to: 'worker', label: 'future', kind: 'return', caption: 'The worker takes the future, the oldest task in the queue.' },
    {
      from: 'worker',
      to: 'future',
      label: 'run()',
      kind: 'sync',
      caption: 'One compare-and-set moves the future from waiting to running, so a cancel can no longer win. It calls the Callable, stores the price, then opens its latch.',
    },
    {
      from: 'caller',
      to: 'future',
      label: 'get()',
      kind: 'sync',
      caption: 'Meanwhile the report thread waits in get() on the same latch. Every thread waiting there wakes when it opens.',
    },
    { from: 'future', to: 'caller', label: '1299', kind: 'return', caption: 'get() returns the price, written before the latch opened and so visible to every waiter.' },
  ],
};

/** The pool's run state from start to finish. */
const lifecycle: StateSpec = {
  states: [
    { id: 'running', label: 'RUNNING', x: 4, y: 2, description: 'Accepts tasks; idle workers wait for the next one.' },
    { id: 'shutdown', label: 'SHUTDOWN', x: 4, y: 18, description: 'Refuses new tasks; the workers drain the queue.' },
    { id: 'stop', label: 'STOP', x: 68, y: 18, description: 'Refuses new tasks; the queue was handed back and the workers interrupted.' },
    { id: 'terminated', label: 'TERMINATED', x: 4, y: 34, description: 'Every worker has stopped: awaitTermination returns true.' },
  ],
  transitions: [
    { id: 't-shutdown', from: 'running', to: 'shutdown', event: 'shutdown()' },
    { id: 't-now', from: 'running', to: 'stop', fromSide: 'right', toSide: 'top', event: 'shutdownNow()', action: 'return queued tasks, interrupt workers' },
    { id: 't-now-later', from: 'shutdown', to: 'stop', event: 'shutdownNow()', action: 'return queued tasks, interrupt workers' },
    { id: 't-drained', from: 'shutdown', to: 'terminated', event: 'last worker stops', guard: 'queue empty' },
    { id: 't-stopped', from: 'stop', to: 'terminated', fromSide: 'bottom', toSide: 'right', event: 'last worker stops' },
  ],
  initial: 'running',
  initialAt: { x: 0, y: 4.5 },
  events: ['shutdown()', 'shutdownNow()', 'last worker stops'],
  rejections: {
    'running:last worker stops': 'While the pool runs, its workers wait for tasks and none stops on its own.',
    'shutdown:shutdown()': 'Already shutting down: a second shutdown changes nothing.',
    'stop:shutdown()': 'Already stopped: a graceful shutdown cannot undo shutdownNow.',
    'stop:shutdownNow()': 'Already stopped: the queue is empty, so a second call returns an empty list.',
    'terminated:shutdown()': 'Every worker has stopped: there is nothing left to shut down.',
    'terminated:shutdownNow()': 'Every worker has stopped: the call returns an empty list.',
    'terminated:last worker stops': 'The last worker has already stopped.',
  },
  description: 'execute accepts tasks only in RUNNING. The pool terminates when its last worker counts down the stopped latch.',
};

const parts = [
  problemPart('thread-pool-from-scratch', 1, diagram, {
    requirement: 'Part 1: run Runnable tasks on a fixed number of worker threads that share one queue, and decide what happens when the queue is full.',
    brief: `Build \`SimpleThreadPool\` in \`threadpool.pool\`. \`RejectionPolicy\` and \`RejectedTaskException\` are given, and the tests call:

- \`new SimpleThreadPool(int workerCount, BlockingQueue<Runnable> workQueue, RejectionPolicy rejectionPolicy, ThreadFactory threadFactory)\` makes \`workerCount\` workers with \`threadFactory.newThread(...)\` and starts them. Throw \`IllegalArgumentException\` for fewer than one worker and \`NullPointerException\` for a missing argument.
- \`void execute(Runnable task)\` hands the task to the queue with \`workQueue.offer(task)\`. When \`offer\` returns false because the queue is full, pass the task to \`rejectionPolicy.reject(task)\` instead.
- Each worker loops: wait for the next task with \`take()\`, run it, repeat. Tasks run in the order they were queued.
- A task that throws must not stop its worker: pass the exception to the worker's [[uncaught-exception handler]] (\`Thread.currentThread().getUncaughtExceptionHandler()\`) and carry on.
- A worker that is interrupted while it waits for a task stops. Part 1 has no shutdown yet, so the tests interrupt their workers this way to clean up.

Write the two policies in \`threadpool.policy\`: \`AbortPolicy\` throws \`RejectedTaskException\`, and \`CallerRunsPolicy\` runs the task on the thread that called \`execute\`, which slows that caller down while the pool is full. A design check bans \`ThreadPoolExecutor\`, \`Executors\` and \`ForkJoinPool\`, so the workers are yours, though a JDK \`BlockingQueue\` is fine.`,
    hints: [
      'Every worker runs the same loop: `while (true)` around `workQueue.take()` and `task.run()`. The queue does all the waiting for you.',
      '`offer` never waits: it returns false when the queue is full. That false is the moment to call the rejection policy.',
      'Wrap `task.run()` in a try that catches `RuntimeException` and calls `worker.getUncaughtExceptionHandler().uncaughtException(worker, e)`. Catch `InterruptedException` around `take()` and return, which ends the worker.',
    ],
    solutionNotes:
      'The pool owns three things: the queue, the policy and the workers, which it makes with the injected [[ThreadFactory]] and starts as the constructor\'s last step, so no worker sees a half-built pool. `execute` is one `offer`, and a false answer goes to the policy, so the pool never decides what a full queue means. Each worker catches what its task throws, so one bad task cannot shrink the pool.',
    openFirst: 'threadpool/pool/SimpleThreadPool.java',
  }),
  problemPart('thread-pool-from-scratch', 2, diagram, {
    requirement: 'Part 2: callers now need results: submit a Callable and get back a Future that waits for the answer, reports failures and can be cancelled.',
    brief: `Add \`<T> Future<T> submit(Callable<T> task)\` to \`SimpleThreadPool\`. Wrap the callable in a future of your own, such as a \`TaskFuture<T>\` that implements \`RunnableFuture<T>\` (both a \`Runnable\` and a \`Future\`), hand it to \`execute\`, and return it. Its rules:

- \`get()\` waits until the task has finished and returns its value. If the task threw, \`get()\` throws \`ExecutionException\` with that exception as its cause.
- \`get(timeout, unit)\` throws \`TimeoutException\` if the task has not finished in time.
- \`cancel(mayInterruptIfRunning)\` succeeds only while the task is still waiting in the queue: it returns true, the task never runs, \`isCancelled()\` is true and \`get()\` throws \`CancellationException\`. Once a worker has started the task, \`cancel\` returns false and the task finishes normally.
- \`isDone()\` is true once the task has finished, failed or been cancelled.
- Every thread waiting in \`get()\` wakes when the task finishes or is cancelled, not just one of them.
- A full queue treats \`submit\` like \`execute\`: \`AbortPolicy\` throws \`RejectedTaskException\`, and \`CallerRunsPolicy\` runs the task before \`submit\` returns.

Write the waiting yourself: a design check bans \`FutureTask\` and \`CompletableFuture\`. The racing tests park threads inside \`get()\` while the task waits at a latch, then let it finish.`,
    hints: [
      'A future is a small state machine: waiting, running, then succeeded, failed or cancelled. A worker moves it from waiting to running, and `cancel` moves it from waiting to cancelled, so only one of the two may win.',
      '`compareAndSet(WAITING, RUNNING)` on an `AtomicReference` lets start and cancel race safely, because exactly one of them succeeds. Store the value or the exception before you wake anyone.',
      'A `CountDownLatch` of one is a ready-made "done" signal: `run` counts it down in a finally, and so does a successful `cancel`. `get()` is `await()`, and the timed `get` throws `TimeoutException` when `await(timeout, unit)` returns false.',
    ],
    solutionNotes:
      '`TaskFuture` is a [[command-pattern|command]] that carries its own result: the queue holds it as a `Runnable`, and the caller holds it as a `Future`. One [[compare-and-set]] decides between a worker starting the task and a caller cancelling it, so a task can never both run and be cancelled. A latch of one does the waiting, and because the value is stored before the latch opens, every thread that `get()` wakes sees it.',
    openFirst: 'threadpool/pool/SimpleThreadPool.java',
  }),
  problemPart('thread-pool-from-scratch', 3, diagram, {
    requirement: 'Part 3: the pool must be able to stop, either gracefully after its queued work or at once.',
    brief: `Add the pool's lifecycle to \`SimpleThreadPool\`:

- \`void shutdown()\` is a [[graceful shutdown]]. New tasks are refused, but the workers finish every task already queued, then stop. It never interrupts a running task.
- \`List<Runnable> shutdownNow()\` stops at once. New tasks are refused, every task still in the queue is removed and returned in queue order (none of them runs), and every worker is interrupted, so a running task can stop early. Each worker stops after its current task.
- \`boolean awaitTermination(long timeout, TimeUnit unit)\` waits until every worker has stopped and returns true, or returns false when the timeout passes first.
- \`boolean isShutdown()\` is true after either call, and \`boolean isTerminated()\` is true once the pool is shut down and every worker has stopped.
- After either call, \`execute\` and \`submit\` throw \`RejectedTaskException\`, whatever the rejection policy. Calling either one again does no harm.

Idle workers must notice a shutdown by themselves, since a worker blocked in \`take()\` would wait forever. A task handed to \`execute\` while another thread shuts the pool down must either run or be rejected, never accepted and then stranded in a queue no worker will empty: the racing tests hold one \`execute\` inside \`workQueue.offer\` while another thread calls \`shutdown\` or \`shutdownNow\`.`,
    hints: [
      '`execute` is a [[check-then-act]]: is the pool running? then queue the task. Ask what happens if `shutdown` runs between the check and the `offer`, and the workers then see an empty queue and stop.',
      'Put the state check and the `offer` under one lock, and change the state under the same lock in `shutdown` and `shutdownNow`. Call the rejection policy after releasing it, since `CallerRunsPolicy` may run a long task.',
      'Replace `take()` with `poll(50, MILLISECONDS)` in a loop that keeps going while the pool is running, or shut down with tasks still queued. Count a latch down as each worker exits: `awaitTermination` awaits it, and `shutdownNow` is `drainTo` plus an interrupt for each worker.',
    ],
    solutionNotes:
      'One `ReentrantLock` makes "check the state, then queue the task" a single step, and `shutdown` and `shutdownNow` change the state under it, so no task slips in after the workers have decided to stop. Idle workers poll with a short timeout and check the state between polls, so a graceful shutdown needs no interrupt and running tasks are left alone. A latch counted down as each worker exits answers both `awaitTermination` and `isTerminated`.',
    openFirst: 'threadpool/pool/SimpleThreadPool.java',
  }),
];

const solution = parts[parts.length - 1]!.solution;

const problem: Problem = {
  id: 'thread-pool-from-scratch',
  number: 34,
  title: 'Thread pool from scratch',
  tier: 3,
  flagship: false,
  styles: ['DS', 'CD'],
  minutes: 60,
  prompt: 'Build your own thread pool: a fixed set of worker threads that run the tasks callers hand to it. You may not use the executors that come with Java.',
  askTheInterviewer: [
    {
      q: 'How many worker threads, and can that number change while the pool runs?',
      answer: 'A fixed number, chosen when the pool is built. Growing and shrinking is out of scope.',
      importance: 'mustAsk',
      why: 'A fixed count means the constructor makes and starts every worker once, and no code has to add or retire workers under load.',
    },
    {
      q: 'What happens when tasks arrive faster than the workers can run them?',
      answer: 'They wait in a bounded queue. When it is full, the caller decides: refuse the task, or run it on the caller\'s own thread.',
      importance: 'mustAsk',
      why: 'A bounded queue gives [[backpressure]], and "the caller decides" makes the full-queue rule a [[rejection policy]] behind an interface.',
    },
    {
      q: 'Do callers need results back, or is it fire and forget?',
      answer: 'Both: `execute` for fire and forget, and `submit` for a result the caller can wait for, including any exception the task threw.',
      importance: 'mustAsk',
      why: 'Results need a [[Future]]: an object that waits for the value, rethrows the failure and may be cancelled.',
    },
    {
      q: 'How does the pool stop?',
      answer: 'Two ways: a graceful shutdown that finishes the queued work, and an immediate one that interrupts the workers and hands back the tasks that never ran.',
      importance: 'mustAsk',
      why: 'It adds a run state to the pool, and the race between queuing a task and shutting down that part 3 must close.',
    },
    {
      q: 'What should happen when a task throws an exception?',
      answer: 'The worker survives and goes on to the next task. A caller who used `submit` sees the exception through the future.',
      importance: 'useful',
      why: 'Without this rule, every failing task would quietly kill a worker until the pool had none left.',
    },
    {
      q: 'May I use a BlockingQueue from the standard library, or must I write the queue too?',
      answer: 'Use a Java Development Kit (JDK) `BlockingQueue`. Writing the queue is a separate exercise.',
      importance: 'useful',
      why: 'The queue does the waiting and the thread-safe hand-off, which keeps the round on workers and their lifecycle. [The bounded blocking queue](/problems/bounded-blocking-queue) builds one from a lock and two conditions.',
    },
    {
      q: 'Can a queued task be cancelled?',
      answer: 'Yes, while it is still waiting. Once a worker has started it, let it finish.',
      importance: 'useful',
      why: 'It sets the future\'s cancel rule and shows a race to close: a worker starting the task while a caller cancels it.',
    },
    {
      q: 'Should callers choose how the worker threads are named, or whether they are daemon threads?',
      answer: 'Yes. Take a `ThreadFactory`, as the standard pools do.',
      importance: 'useful',
      why: 'An injected [[ThreadFactory]] lets callers name threads and set [[daemon thread|daemon]] status, and lets the tests own every thread the pool makes.',
    },
    {
      q: 'Do some tasks need to run before others?',
      answer: 'Not today. Run them in the order they arrive.',
      importance: 'useful',
      why: 'An ordinary first come, first served queue is enough. Because the queue is injected, priorities later are a different queue, not a different pool.',
    },
    {
      q: 'How many tasks arrive, and how long does each one take?',
      answer: 'Hundreds a second, each taking from a few milliseconds to a few seconds.',
      importance: 'useful',
      why: 'It shows one lock held for a single `offer` is plenty, and that idle workers waking a few times a second cost nothing that matters.',
    },
    {
      q: 'Which operating system will the pool run on?',
      answer: 'Anything that runs Java 17.',
      importance: 'irrelevant',
      why: 'Java threads look the same on every system, so nothing in the design changes.',
    },
    {
      q: 'Do the tasks talk to a database?',
      answer: 'Some do. That is their business, not the pool\'s.',
      importance: 'irrelevant',
      why: 'The pool runs `Runnable` and `Callable` objects and never looks inside them.',
    },
  ],
  parts,
  walkthrough: {
    requirements: {
      functional: [
        'Run each task handed to `execute` exactly once, on one of a fixed number of worker threads.',
        'Queue tasks while every worker is busy, and hand a task to the chosen rejection policy when the queue is full.',
        'Return a future from `submit` that waits for the result, reports the task\'s exception, and can cancel a task that has not started.',
        'Shut down gracefully, finishing the queued work, or at once, handing back the tasks that never ran.',
        'Keep a worker alive when its task throws.',
      ],
      nonFunctional: [
        'Thread-safe: any thread may call `execute`, `submit` and the shutdown methods at any time, several at once.',
        'Extensible: the queue, the rejection policy and the thread factory are injected, so each can change without editing the pool.',
        'Built from threads and a queue: no `ThreadPoolExecutor`, `Executors`, `ForkJoinPool`, `FutureTask` or `CompletableFuture`.',
      ],
      outOfScope: [
        'Growing or shrinking the number of workers under load, and idle timeouts for workers.',
        'Delayed and repeating tasks, which [the task scheduler](/problems/task-scheduler) covers.',
        'Interrupting a running task through `cancel(true)`.',
      ],
    },
    useCases: [
      'A web handler hands thirty small jobs to the pool and returns at once.',
      'A report submits four price lookups and waits for all four results.',
      'A burst fills the queue, and the caller\'s own thread runs the overflow.',
      'The service shuts down at night: the queued jobs finish, then the workers stop.',
    ],
    api: [
      {
        signature: 'SimpleThreadPool(int workerCount, BlockingQueue<Runnable> workQueue, RejectionPolicy rejectionPolicy, ThreadFactory threadFactory)',
        description: 'Makes and starts the workers. Throws IllegalArgumentException for fewer than one worker and NullPointerException for a missing argument.',
      },
      {
        signature: 'void execute(Runnable task)',
        description: 'Queues the task, or hands it to the rejection policy when the queue is full. Throws RejectedTaskException once the pool is shut down.',
      },
      {
        signature: '<T> Future<T> submit(Callable<T> task)',
        description: 'Queues the task like execute and returns its future, which waits for the result and rethrows a failure inside ExecutionException.',
      },
      {
        signature: 'void shutdown()',
        description: 'Refuses new tasks and lets the workers finish the queued ones, then stop. Never interrupts a running task.',
      },
      {
        signature: 'List<Runnable> shutdownNow()',
        description: 'Refuses new tasks, interrupts every worker, and returns the tasks that never ran, oldest first.',
      },
      {
        signature: 'boolean awaitTermination(long timeout, TimeUnit unit)',
        description: 'Waits for every worker to stop; returns false if the timeout passes first.',
      },
      {
        signature: 'void reject(Runnable task)',
        description: "RejectionPolicy's one method: what to do with a task the full queue refused.",
      },
    ],
    entities: [
      { name: 'SimpleThreadPool', why: 'The pool: its workers, its queue, its rejection policy and its run state, with one lock for the hand-off.' },
      { name: 'BlockingQueue', why: 'The hand-off between callers and workers; idle workers wait on it.' },
      { name: 'ThreadFactory', why: 'Makes each worker, so the caller picks names and daemon status, and tests own the threads.' },
      { name: 'RejectionPolicy', why: 'The variation point for a full queue; AbortPolicy and CallerRunsPolicy are two answers.' },
      { name: 'TaskFuture', why: 'A submitted Callable with its result, its exception and its cancel rule.' },
      { name: 'RunState', why: 'RUNNING, SHUTDOWN or STOP: what execute accepts and when the workers stop.' },
    ],
    diagram,
    patternsUsed: [
      {
        pattern: 'Command',
        why: 'Every task is a command object: `execute` queues a `Runnable`, and any worker runs it later without knowing what it does. `TaskFuture` wraps a `Callable` as a `Runnable` command that also carries its result back.',
      },
      {
        pattern: 'Object Pool',
        why: 'The workers are a pool of reusable threads. Each one runs task after task instead of a new thread per task, and the fixed count caps how many tasks run at once.',
      },
      {
        pattern: 'Strategy',
        why: '`RejectionPolicy` is a one-method interface injected into the pool, so the answer to a full queue, throw or run on the caller, is a class the caller chooses.',
      },
      {
        pattern: 'Producer–Consumer',
        why: 'Callers produce tasks and workers consume them through a bounded `BlockingQueue`. A full queue pushes back on producers through the rejection policy.',
      },
      {
        pattern: 'Dependency Injection',
        why: 'The queue, the policy and the thread factory come in through the constructor. The tests pass a gated queue and a factory that tracks its threads, with no change to the pool.',
      },
    ],
    patternsNotUsed: [
      {
        pattern: 'Singleton',
        why: 'A global pool would let one test\'s workers and queue leak into the next, and real services usually want separate pools for separate kinds of work. Build pools where they are needed and inject them.',
      },
      {
        pattern: 'Factory Method',
        why: 'The pool needs threads made, but it takes a `ThreadFactory` object instead of offering a `newThread` method for subclasses to override. Callers and tests change how threads are made without subclassing the pool.',
      },
      {
        pattern: 'Observer',
        why: 'Part 2\'s callers wait in `get()`. Letting them register a listener instead is the completion callbacks extension below.',
      },
    ],
    sequence: submitSequence,
    states: lifecycle,
    solution,
    solutionNotes: {
      'threadpool/pool/SimpleThreadPool.java:47': 'The workers start last, after every field is set. Starting a thread publishes everything written before it, so no worker sees a half-built pool.',
      'threadpool/pool/SimpleThreadPool.java:54': 'One lock turns "is the pool running? then queue the task" into a single step. Without it, a shutdown between the check and the offer strands the task in a queue no worker will empty.',
      'threadpool/pool/SimpleThreadPool.java:64': 'The policy runs after the lock is released, an [[open call]]: CallerRunsPolicy runs a whole task on this thread, and holding the lock meanwhile would stall every other caller and any shutdown.',
      'threadpool/pool/SimpleThreadPool.java:80': 'A graceful shutdown only changes the state. Idle workers notice on their next poll, and no running task is interrupted.',
      'threadpool/pool/SimpleThreadPool.java:93': 'Draining under the same lock means each task is either in this list or already taken by a worker: never both, and never neither.',
      'threadpool/pool/SimpleThreadPool.java:97': 'Every worker is interrupted, idle or busy: an idle one stops at once, and a busy one\'s task can stop early if it checks for interrupts.',
      'threadpool/pool/SimpleThreadPool.java:121': 'Each worker counts the latch down as it exits, in a finally, so awaitTermination never waits for a worker that is gone.',
      'threadpool/pool/SimpleThreadPool.java:129': 'Idle workers wait at most 50 milliseconds before checking the state again. That costs a few wakeups a second, and it is what lets shutdown leave running tasks alone.',
      'threadpool/pool/SimpleThreadPool.java:146': "A failing task's exception goes to the worker's uncaught-exception handler, which prints it by default, and the worker carries on.",
      'threadpool/pool/TaskFuture.java:30': 'Start and cancel race on one compare-and-set. Exactly one wins, so a task never both runs and is cancelled.',
      'threadpool/pool/TaskFuture.java:40': 'The latch opens after the value or the exception is stored, so every thread that get() wakes sees the outcome.',
      'threadpool/Main.java:171': 'Ordinary, non-daemon workers: every pool in the demo is shut down, so none keeps the program running.',
    },
    demoOutput: demoOutput('thread-pool-from-scratch-p3'),
    concurrency: `**What is shared.** The work queue, the pool's run state and each future. Callers and workers use the queue from many threads at once, and the \`BlockingQueue\` handles that on its own. The hard part is the pool's own [[check-then-act]]: \`execute\` asks whether the pool is running and then queues the task, and \`shutdown\` may change the answer in between.

**What guards it.** One private [[ReentrantLock]] covers the state check and the \`offer\` in \`execute\`, and every change of state in \`shutdown\` and \`shutdownNow\`, so a task is either queued before the state changes or refused after. The rejection policy runs after the lock is released, an [[open call]], because \`CallerRunsPolicy\` may run a long task. Each \`TaskFuture\` guards itself: one [[compare-and-set]] decides between start and cancel, and a [[CountDownLatch]] hands the result to every waiting thread.

**Why so little locking.** Workers never take the pool's lock: they poll the queue and read the \`volatile\` state. A graceful shutdown therefore needs no interrupts, since idle workers see the new state within one poll, and running tasks are left alone. The lock is held for one \`offer\` at a time, so callers barely wait for each other, and that [[lock granularity]] is plenty at hundreds of tasks a second.

**The alternative.** The JDK's \`ThreadPoolExecutor\` avoids polling: \`shutdown\` interrupts only idle workers, which it finds by trying each worker's own lock, and a worker clears a leftover interrupt before it runs a task. That saves a few wakeups a second at the cost of a subtle protocol, which is more than a 60-minute round needs.`,
    edgeCases: [
      'A queue of one slot with one busy worker: the second task waits, and the third meets the rejection policy.',
      'CallerRunsPolicy after shutdown: the task is refused, not run on the caller, because a stopped pool takes no new work.',
      'A task that throws: the exception goes to the worker\'s uncaught-exception handler, and the same worker runs the next task.',
      'cancel on a running or finished task returns false, and the result stays available through get().',
      'shutdownNow hands back submitted tasks as Runnables, and their futures never finish unless the caller runs or cancels them.',
      'awaitTermination called from inside a task waits for its own worker, so it can only time out.',
      'A task that ignores interrupts keeps its worker busy after shutdownNow, and awaitTermination returns false when its timeout passes.',
    ],
    testsExplained: [
      {
        test: 'a task handed to execute while another thread calls shutdown either runs or is rejected, never stranded',
        proves: 'The state check and the offer are one step. The test holds execute inside offer, so only a lock that shutdown also takes keeps the task from landing in a queue the stopped workers will never empty.',
      },
      {
        test: 'a task handed to execute while another thread calls shutdownNow either runs, is returned or is rejected',
        proves: 'shutdownNow drains the queue under the same lock, so a task accepted at that moment is in the returned list instead of lost.',
      },
      {
        test: 'every thread waiting in get() wakes up when the task finishes',
        proves: 'The future wakes all of its waiters. A hand-written future that calls notify() instead of notifyAll() leaves two of the three threads waiting forever.',
      },
      {
        test: 'shutdown never interrupts a running task',
        proves: 'A graceful shutdown changes only the state. Interrupting every worker would turn it into shutdownNow for every running task.',
      },
      {
        test: 'shutdownNow returns the queued tasks in order, interrupts the running task, and the queued tasks never run',
        proves: 'The immediate stop hands back exactly the tasks that never started, oldest first, and reaches the running one through its interrupt.',
      },
      {
        test: 'a task cancelled while it waits in the queue never runs, and get() throws CancellationException',
        proves: 'cancel wins only before a worker starts the task, and a worker skips a cancelled task.',
      },
      {
        test: 'with every worker busy and the queue full, CallerRunsPolicy runs the next task on the thread that called execute',
        proves: 'The policy decides what a full queue means, and this one slows the caller down instead of dropping the task.',
      },
      {
        test: 'an idle pool\'s workers stop by themselves soon after shutdown',
        proves: 'Idle workers notice the shutdown on their own. A worker blocked in take() never would.',
      },
      {
        test: 'No class in threadpool uses ThreadPoolExecutor, Executors or ForkJoinPool: the workers are your own',
        proves: 'An ArchUnit rule keeps the round honest: the pool is built from threads and a queue.',
      },
    ],
    extensions: [
      {
        whatIf: 'What if urgent tasks should jump ahead of routine ones?',
        change:
          'Pass a `PriorityBlockingQueue` ordered by `PriorityTask.ORDER` instead of an `ArrayBlockingQueue`, and wrap each task in a `PriorityTask` with a priority and a sequence number that keeps equal priorities in order. `SimpleThreadPool` does not change at all, because it was given its queue instead of building one. One catch: a `PriorityBlockingQueue` has no capacity limit, so the rejection policy never fires and a burst can grow the queue without bound.',
        before: pickFiles(solution, ['threadpool/Main.java']),
        after: unitFiles(`${EXT}/ext-priority-queue`, { only: ['PriorityTask.java', 'Main.java'] }),
      },
      {
        whatIf: 'What if callers want to hear when a task finishes, instead of blocking in get()?',
        change:
          'This is the [[observer-pattern|Observer pattern]] on the future: `ListenableFuture` adds `whenDone(listener)`, and `TaskFuture` keeps its listeners in a list guarded by its own lock. Registering and finishing race, so both check a "notified" flag under that lock: a listener added after the task finished runs at once, and every other listener runs exactly once when it finishes. Listeners run outside the lock, on the worker that finished the task, so a slow listener holds up that worker but never blocks other callers.',
        before: pickFiles(solution, ['threadpool/pool/TaskFuture.java', 'threadpool/pool/SimpleThreadPool.java', 'threadpool/Main.java']),
        after: unitFiles(`${EXT}/ext-completion-callbacks`, { only: ['ListenableFuture.java', 'TaskFuture.java', 'SimpleThreadPool.java', 'Main.java'] }),
      },
    ],
    complexity: [
      { operation: 'execute(task)', time: 'O(1): one offer under the lock', space: 'O(1) for the queued task' },
      { operation: 'submit(task)', time: 'O(1), plus one TaskFuture', space: 'O(1) for each task until its future is dropped' },
      { operation: 'a worker taking its next task', time: 'O(1); an idle worker wakes every 50 ms to check the state', space: 'O(1)' },
      { operation: 'get() on a finished future', time: 'O(1); on an unfinished one it waits for the task', space: 'O(1)' },
      { operation: 'shutdownNow() with q queued tasks and w workers', time: 'O(q + w)', space: 'O(q) for the returned list' },
      { operation: 'the whole pool', time: 'none', space: 'O(w + capacity): one thread per worker and the queue\'s slots' },
    ],
    mistakes: [
      'Checking the state and then calling `offer` without one lock around both. A shutdown in between leaves the task in a queue that no worker will empty, after the caller was told it was accepted.',
      'Waking waiters with `notify()` instead of `notifyAll()` in a hand-written future. Only one of several threads in `get()` wakes, and the rest wait forever.',
      'Interrupting every worker in `shutdown`. That turns a graceful shutdown into an immediate one for every running task.',
      'Letting a task\'s exception escape the worker loop. Each failure quietly removes a worker until the pool has none.',
      'Calling the rejection policy while holding the pool\'s lock. `CallerRunsPolicy` then runs a whole task inside it, and every other caller waits.',
      'Workers that block in `take()` with no way to notice a shutdown, so `awaitTermination` never returns true.',
    ],
    levelSignals: [
      {
        level: 'entry',
        signals: [
          'Workers loop on a BlockingQueue and run tasks, execute queues work, and a full queue fails with a named exception.',
          'Futures return results and failures, and the code compiles and runs early in the round.',
        ],
      },
      {
        level: 'mid',
        signals: [
          'The rejection policy is an injected strategy, a failing task cannot kill its worker, and the future wakes every waiter.',
          'Shutdown refuses new work and drains or returns the queue, and the candidate spots the check-then-act between execute and shutdown.',
        ],
      },
      {
        level: 'senior',
        signals: [
          'Guards the check and the offer with one lock, calls the policy outside it, and explains why a graceful shutdown must not interrupt.',
          "Compares polling with ThreadPoolExecutor's interrupt-the-idle-workers protocol, and raises the priority queue's missing bound and the futures that shutdownNow leaves unfinished.",
        ],
      },
    ],
  },
  followUps: [
    {
      q: 'Two threads call execute and shutdown at the same moment. What can go wrong?',
      a: 'execute checks that the pool is running, then queues the task. If shutdown runs in between and the idle workers see an empty queue and stop, the task sits in a queue that no worker will ever empty, though execute said it was accepted. One lock around the check and the offer, taken by shutdown too, puts the task in the queue before the shutdown or refuses it after.',
    },
    {
      q: 'What is the difference between shutdown and shutdownNow?',
      a: 'shutdown refuses new tasks but lets every queued and running task finish. shutdownNow refuses new tasks, removes and returns the queued ones, and interrupts the workers so running tasks can stop early. Neither one waits for the workers; awaitTermination does.',
    },
    {
      q: 'How would you choose the number of workers and the size of the queue?',
      a: 'For work that keeps a processor busy, about one worker per core; for work that mostly waits on the network or a disk, more. A bounded queue turns a burst into backpressure instead of memory growth, and its size is how much delay you accept before refusing work.',
    },
    {
      q: 'Why does CallerRunsPolicy help under load?',
      a: 'The thread that keeps submitting has to run the overflow task itself, so it cannot submit more until that task is done. The pool slows its producers down instead of dropping work or throwing.',
    },
    {
      q: 'How would you give every task a time limit?',
      a: 'Submit it and call get with a timeout; on TimeoutException, cancel it. Our cancel cannot stop a task that has started, so a real time limit needs cancel(true) to interrupt the worker running it, and that worker must clear the interrupt before it takes its next task.',
    },
    {
      q: 'Why not make the pool a Singleton?',
      a: 'One pool for everything means a slow kind of task can starve the others, and every test shares the same workers and queue. Separate pools, built where they are needed and injected, keep kinds of work apart and tests independent.',
    },
    {
      q: 'Would you build this instead of using ThreadPoolExecutor in production?',
      a: "No. The JDK's executors grow and shrink, time out idle workers, replace workers that die and report what they are doing. Building one in an interview shows you know what those classes do for you.",
    },
  ],
  rubric: [
    { area: 'correctness', item: 'Every queued task runs exactly once, futures return results and failures, and both shutdowns behave as the part describes.', weight: 20, lessonId: 'testing-demoing' },
    { area: 'threadSafety', item: "One lock covers execute's state check and offer, the shutdowns change the state under it, and the future's start and cancel race safely.", weight: 20, lessonId: 'thread-safe-classes' },
    { area: 'extensibility', item: 'The queue, the rejection policy and the thread factory are injected, and the pool names only the RejectionPolicy interface.', weight: 10, lessonId: 'encapsulate-what-varies' },
    { area: 'patterns', item: 'Command for tasks and Strategy for a full queue, with no Singleton pool.', weight: 10, lessonId: 'command' },
    { area: 'responsibilities', item: 'The pool hands work off and stops, the future holds one result, and the policies decide about a full queue.', weight: 10, lessonId: 'responsibilities' },
    { area: 'validation', item: 'Bad sizes and nulls fail fast, a failing task cannot kill its worker, and new work after shutdown is refused.', weight: 10, lessonId: 'error-handling' },
    { area: 'encapsulation', item: 'No public mutable state: the queue, the workers and the run state stay private.', weight: 5, lessonId: 'encapsulation' },
    { area: 'tests', item: 'Tests own the threads through a factory, park threads in get() and gate the queue to force each race, and Main shows every part.', weight: 15, lessonId: 'testing-concurrency' },
  ],
};

export default problem;
