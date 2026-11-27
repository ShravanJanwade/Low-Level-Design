import type { PatternScenePreset, SequenceSpec, StandardLesson, StateSpec, UmlDiagram } from '../types';
import { countTouched, unitFiles, unitOutput } from '../java';

const U = 'lessons/lesson-9-2-threads-executors';

/** Step 1: the pain's design, one new thread per order. */
const threadPerOrderSequence: SequenceSpec = {
  participants: [
    { id: 'desk', label: 'desk: OrderDesk' },
    { id: 't1', label: 't1: Thread' },
    { id: 't2', label: 't2: Thread' },
    { id: 'kitchen', label: 'kitchen: Kitchen' },
  ],
  messages: [
    { from: 'desk', to: 't1', label: 'new Thread(job)', kind: 'create', caption: 'For order #1, the desk creates a Thread and hands it a Runnable: the job of asking the kitchen for a ticket.' },
    { from: 'desk', to: 't1', label: 'start()', kind: 'async', caption: 'start() returns at once. From now on the job runs on t1, at the same time as the desk.' },
    { from: 'desk', to: 't2', label: 'new Thread(job)', kind: 'create', caption: 'Order #2 gets a second thread. Three hundred orders would mean three hundred threads.' },
    { from: 'desk', to: 't2', label: 'start()', kind: 'async', caption: 't2 starts too, while the desk carries on with its own work.' },
    { from: 't1', to: 'kitchen', label: 'prepare(#1)', kind: 'sync', caption: 'Both threads call the kitchen at the same time. The kitchen keeps no state, so that is safe.' },
    { from: 't2', to: 'kitchen', label: 'prepare(#2)', kind: 'sync', caption: 'Which call happens first is up to the scheduler, and it can change from run to run.' },
    { from: 'kitchen', to: 't1', label: '"#1 latte"', kind: 'return', caption: 't1 writes its ticket into slot 0 of the shared array. Its job is done, and the thread ends with it.' },
    { from: 'kitchen', to: 't2', label: '"#2 mocha"', kind: 'return', caption: 't2 writes slot 1 and ends too. Each thread did one job and is thrown away.' },
    { from: 'desk', to: 't1', label: 'join()', kind: 'sync', caption: 'join() makes the desk wait until t1 has finished. t1 is already done, so it returns straight away.' },
    { from: 't1', to: 'desk', label: '', kind: 'return', caption: 'The desk joins t2 the same way, then reads the array. A thread that threw would have left its slot null.' },
  ],
};

/** Step 2: the desk submits tasks to an ExecutorService and waits on Futures. */
export const executorDiagram: UmlDiagram = {
  classes: [
    {
      id: 'desk',
      name: 'OrderDesk',
      kind: 'class',
      x: 2,
      y: 2,
      fields: [
        { visibility: '-', name: 'kitchen', type: 'Kitchen', isFinal: true },
        { visibility: '-', name: 'baristas', type: 'ExecutorService', isFinal: true },
      ],
      methods: [{ visibility: '+', name: 'prepareAll', params: 'orders: List<Order>', returns: 'List<String>' }],
    },
    {
      id: 'executor',
      name: 'ExecutorService',
      kind: 'interface',
      x: 58,
      y: 2,
      fields: [],
      methods: [
        { visibility: '+', name: 'submit', params: 'task: Callable<T>', returns: 'Future<T>', isAbstract: true },
        { visibility: '+', name: 'shutdown', params: '', returns: 'void', isAbstract: true },
        { visibility: '+', name: 'awaitTermination', params: 'timeout, unit', returns: 'boolean', isAbstract: true },
      ],
    },
    {
      id: 'pool',
      name: 'ThreadPoolExecutor',
      kind: 'class',
      x: 58,
      y: 26,
      fields: [
        { visibility: '-', name: 'workQueue', type: 'BlockingQueue<Runnable>' },
        { visibility: '-', name: 'corePoolSize', type: 'int' },
      ],
      methods: [],
    },
    {
      id: 'callable',
      name: 'Callable',
      typeParams: 'V',
      kind: 'interface',
      x: 2,
      y: 28,
      fields: [],
      methods: [{ visibility: '+', name: 'call', params: '', returns: 'V', isAbstract: true }],
    },
    {
      id: 'future',
      name: 'Future',
      typeParams: 'V',
      kind: 'interface',
      x: 26,
      y: 28,
      fields: [],
      methods: [
        { visibility: '+', name: 'get', params: '', returns: 'V', isAbstract: true },
        { visibility: '+', name: 'isDone', params: '', returns: 'boolean', isAbstract: true },
      ],
    },
  ],
  relations: [
    { id: 'r-baristas', from: 'desk', to: 'executor', kind: 'association', navigable: true, label: 'baristas', toMultiplicity: '1' },
    { id: 'r-pool', from: 'pool', to: 'executor', kind: 'realization' },
    { id: 'r-submits', from: 'desk', to: 'callable', kind: 'dependency', label: 'submits' },
    { id: 'r-waits', from: 'desk', to: 'future', kind: 'dependency', label: 'waits on' },
  ],
};

/** Step 3: two worker threads work through a line of five orders. */
export const threadPoolScene: PatternScenePreset = {
  title: 'Two baristas, one line of orders',
  nodes: [
    { id: 'desk', label: 'desk : OrderDesk', lines: ['futures: none yet'], x: 2, y: 14 },
    { id: 'queue', kind: 'frame', label: 'work queue', x: 34, y: 3, w: 16, h: 31 },
    { id: 'o3', kind: 'item', label: 'order #3', x: 36, y: 8 },
    { id: 'o4', kind: 'item', label: 'order #4', x: 36, y: 15 },
    { id: 'o5', kind: 'item', label: 'order #5', x: 36, y: 22 },
    { id: 'pool', kind: 'frame', label: 'pool : ThreadPoolExecutor', x: 58, y: 3, w: 42, h: 31 },
    { id: 'w1', label: 'worker 1 : Thread', lines: ['idle'], x: 62, y: 10 },
    { id: 'w2', label: 'worker 2 : Thread', lines: ['idle'], x: 62, y: 23 },
  ],
  steps: [
    {
      caption: 'A fixed pool keeps two worker threads, like two baristas behind one counter. The threads live as long as the pool, not as long as one order.',
      code: 'ExecutorService baristas = Executors.newFixedThreadPool(2);',
      focus: ['pool'],
    },
    {
      caption: 'The desk submits five orders and gets a Future for each. Orders #1 and #2 go straight to the two workers; #3 to #5 wait in the queue, in order.',
      code: 'tickets.add(baristas.submit(() -> kitchen.prepare(order)));',
      add: ['o3', 'o4', 'o5'],
      update: { desk: { lines: ['futures: 5 waiting'] }, w1: { lines: ['running order #1'] }, w2: { lines: ['running order #2'] } },
      signals: [{ path: ['desk', 'queue'], label: 'submit(task)' }],
    },
    {
      caption: 'Worker 1 finishes order #1. Its Future now holds the ticket, and the worker is free again.',
      code: 'return "#" + order.number() + " " + order.drink();',
      update: { desk: { lines: ['futures: 1 done'] }, w1: { lines: ['idle'] } },
      signals: [{ path: ['w1', 'desk'], label: '"#1 latte"', back: true }],
    },
    {
      caption: 'The free worker takes the next order from the head of the queue. No new thread is started.',
      code: 'Runnable task = workQueue.take(); // inside the pool',
      remove: ['o3'],
      update: { w1: { lines: ['running order #3'] }, o4: { y: 8 }, o5: { y: 15 } },
      signals: [{ path: ['queue', 'w1'], label: 'take()' }],
    },
    {
      caption: 'Worker 2 finishes order #2 and takes order #4 the same way. The queue moves up.',
      remove: ['o4'],
      update: { desk: { lines: ['futures: 2 done'] }, w2: { lines: ['running order #4'] }, o5: { y: 8 } },
      signals: [
        { path: ['w2', 'desk'], back: true },
        { path: ['queue', 'w2'], label: 'take()', wave: 1 },
      ],
    },
    {
      caption: 'The same two threads work through the rest of the line. Five orders ran on two threads, and no third barista was ever hired.',
      remove: ['o5'],
      update: { desk: { lines: ['futures: 5 done'] }, w1: { lines: ['idle'] }, w2: { lines: ['idle'] } },
      badges: { pool: 'still 2 threads' },
      signals: [
        { path: ['w1', 'desk'], back: true },
        { path: ['w2', 'desk'], back: true },
      ],
    },
    {
      caption: 'shutdown() closes the queue to new orders. The workers finish what they have, then their threads end.',
      code: 'baristas.shutdown();',
      update: { w1: { lines: ['ended'], ghost: true }, w2: { lines: ['ended'], ghost: true } },
      badges: { desk: 'new orders refused' },
    },
  ],
};

/** Step 5: a pool's life, from running to terminated. */
const poolLifecycle: StateSpec = {
  states: [
    { id: 'running', label: 'Running', x: 4, y: 4 },
    { id: 'shutting', label: 'Shutting down', x: 30, y: 28 },
    { id: 'terminated', label: 'Terminated', x: 70, y: 18 },
  ],
  initialAt: { x: 1.5, y: 6.5 },
  initial: 'running',
  transitions: [
    { id: 'graceful', from: 'running', to: 'shutting', fromSide: 'bottom', toSide: 'left', event: 'shutdown()', action: 'refuse new tasks' },
    { id: 'drained', from: 'shutting', to: 'terminated', fromSide: 'right', toSide: 'bottom', event: 'last task done', action: 'threads end' },
    { id: 'now', from: 'running', to: 'terminated', event: 'shutdownNow()', action: 'interrupt workers', fromSide: 'right', toSide: 'top' },
    { id: 'now-late', from: 'shutting', to: 'terminated', event: 'shutdownNow()', action: 'interrupt workers', fromSide: 'top', toSide: 'left' },
  ],
  events: ['shutdown()', 'last task done', 'shutdownNow()'],
  rejections: {
    'running:last task done': 'A running pool keeps its threads waiting for more work, even with an empty queue. Only shutdown() lets them end.',
    'shutting:shutdown()': 'Calling shutdown() again does nothing: the pool is already refusing new tasks.',
    'terminated:shutdown()': 'The pool has finished for good. A pool cannot be restarted, so create a new one.',
    'terminated:shutdownNow()': 'The pool has finished for good. There is nothing left to stop.',
    'terminated:last task done': 'Every task is already done and every thread has ended.',
  },
};

const ORDER_FILES = ['OrderDesk.java', 'LoyaltyMailer.java', 'Cafe.java', 'Kitchen.java', 'Order.java', 'CafeTest.java'];

const before = unitFiles(`${U}/before`, { order: ORDER_FILES });
const beforeChanged = unitFiles(`${U}/before-changed`, { order: ORDER_FILES });
const after = unitFiles(`${U}/after`, { order: ORDER_FILES });
const afterChanged = unitFiles(`${U}/after-changed`, { order: ORDER_FILES });

export const threadsExecutorsLesson: StandardLesson = {
  id: 'threads-executors',
  module: 'm9',
  order: 2,
  number: '9.2',
  title: 'Threads and executors',
  idea: 'A thread runs one job at a time; an executor keeps a fixed team of threads and feeds them tasks from a queue, so you describe the work in one place and choose how it runs in another.',
  minutes: 14,
  prerequisites: ['why-concurrency', 'lambdas-streams'],
  outcomes: [
    'Start a thread with a Runnable, and explain why one thread per task stops working at scale.',
    'Run tasks on a fixed thread pool with an ExecutorService, get results and failures back through Futures, and shut the pool down.',
    'Explain in an interview who owns a pool, how big it is and why, and where virtual threads change the answer.',
  ],
  analogy: {
    title: 'A fixed team of cashiers',
    body: "A busy café doesn't hire a new cashier for every customer and let them go after one sale. It keeps a fixed team behind the counter, and the customers wait in one line; whoever is free serves the person at the front.\n\nA thread pool works the same way. The threads are the cashiers, the tasks are the customers, and the queue is the line. Hiring is slow, so you hire once and keep the team busy.",
  },
  pain: {
    story:
      "Daily Grind's app sends online orders to `OrderDesk`, which starts a brand-new [[thread]] for each one. Each thread runs a [[Runnable]], a job with no result, that asks the `Kitchen` for a ticket and stores it in its own slot of an array; `prepareAll` then waits for every thread with `join()`. For three orders it works, and the tests pass.",
    code: unitFiles(`${U}/pain`, { order: ['OrderDesk.java', 'Kitchen.java', 'Order.java', 'Main.java'] }),
    changeRequest: '"On Saturday the app launches café-wide: up to 300 orders can arrive at once, and our little server can run only four jobs at a time."',
    hurts: [
      'Three hundred orders start three hundred threads at once. Each thread takes time to start and reserves memory for its own stack, and the server can only run four jobs at a time anyway.',
      'Nothing caps the threads. Adding a cap means rewriting `prepareAll`, and every other class that starts threads of its own.',
      'A failed order vanishes. Run the code: order #3 has no recipe, its thread dies with the exception, and its ticket prints as `null`.',
    ],
  },
  steps: [
    {
      title: 'A thread runs a job',
      md: 'A [[thread]] is an independent path of execution: it runs its own code while your thread runs yours. You hand it the job as a [[Runnable]], an interface with one `run()` method that returns nothing. `start()` asks the Java Virtual Machine (JVM) for a new thread and returns at once, and `join()` waits for that thread to finish. Step through two orders on two threads.',
      diagram: { kind: 'sequence', spec: threadPerOrderSequence, caption: 'Each order gets a thread of its own, used once and thrown away.', title: 'Sequence of two orders, one thread each' },
      callout: {
        tone: 'mistake',
        md: 'Calling `run()` instead of `start()` compiles and works, but the job runs on *your* thread, one order after another. Nothing is concurrent, and nothing tells you.',
      },
    },
    {
      title: 'Separate the job from the worker',
      md: 'A thread per order mixes two decisions: *what* to do and *who does it*. The executor framework in `java.util.concurrent` splits them. An [[ExecutorService]] runs the tasks you submit on threads it manages, and `OrderDesk` only describes each task, as a [[Callable]]: like a Runnable, except that `call()` returns a value. Submitting a Callable hands you a [[Future]], a claim ticket for a result that may not exist yet.',
      diagram: {
        kind: 'uml',
        diagram: executorDiagram,
        caption: '`OrderDesk` knows only the `ExecutorService` interface. `ThreadPoolExecutor`, the class behind `Executors.newFixedThreadPool`, implements it through `AbstractExecutorService`.',
        title: 'OrderDesk and the executor framework',
      },
    },
    {
      title: 'Watch a fixed team work the line',
      md: '`Executors.newFixedThreadPool(2)` builds a [[thread pool]]: two worker threads that live as long as the pool, plus a queue for orders that arrive while both are busy. Each worker takes a task, runs it and comes back for the next, so five orders run on the same two threads. The cap is the pool size, chosen in one place.',
      diagram: { kind: 'visualizer', id: 'thread-pool', preset: threadPoolScene, caption: 'Submit, queue, take, finish: five orders on two threads.' },
    },
    {
      title: 'Get results and failures back',
      md: '`submit` returns at once, so `prepareAll` submits every order first and only then calls `get()` on each Future, in order. `get()` waits until that ticket is ready, so the tickets come back in order even when the baristas finish out of order. If a task threw, `get()` throws an `ExecutionException` whose cause is the original exception, so a failed order is reported instead of vanishing.',
      diagram: {
        kind: 'code',
        files: unitFiles(`${U}/example`, { only: ['OrderDesk.java'] }),
        runnable: false,
        caption: 'Submit every task first, then collect the Futures in order.',
      },
    },
    {
      title: 'Shut the pool down',
      md: "A pool's threads wait for more work even when the queue is empty, and by default they keep the program running after `main` ends. `shutdown()` refuses new tasks, lets the queued ones finish and then lets the threads end; `awaitTermination` waits for that. `shutdownNow()` is the emergency stop: it interrupts running tasks and hands back the ones that never started. Fire the events and see which ones the pool refuses.",
      diagram: { kind: 'state', spec: poolLifecycle, caption: "A pool's life: running, shutting down, terminated.", title: 'Executor lifecycle' },
    },
  ],
  example: {
    intro: 'Four files: the desk that submits tasks, the kitchen it shares between threads, the order, and a driver that owns the pool. Turn on line notes for the reasoning behind each line.',
    files: unitFiles(`${U}/example`, { order: ['OrderDesk.java', 'Kitchen.java', 'Order.java', 'Main.java'] }),
    mainClass: 'dailygrind.orders.Main',
    lineNotes: {
      'dailygrind/orders/OrderDesk.java:13': 'The desk keeps an ExecutorService, not threads. Whoever builds the desk decides how many baristas there are.',
      'dailygrind/orders/OrderDesk.java:22': 'ExecutionException is how a failed task reaches the caller.',
      'dailygrind/orders/OrderDesk.java:25': 'submit returns a Future at once. This lambda returns a value, so it is a Callable, not a Runnable.',
      'dailygrind/orders/OrderDesk.java:29': 'get() waits for this ticket. Collecting in submission order keeps the tickets in order, whoever finished first.',
      'dailygrind/orders/Kitchen.java:7': 'An immutable set and no other fields: the kitchen keeps no state, so every barista can share one.',
      'dailygrind/orders/Main.java:16': 'The driver picks the execution policy: a fixed pool of two threads. The desk never knows.',
      'dailygrind/orders/Main.java:31': 'Order #5 runs on a pool thread and throws there. The exception waits inside the Future.',
      'dailygrind/orders/Main.java:35': 'getCause() is the original IllegalArgumentException from the kitchen.',
      'dailygrind/orders/Main.java:38': 'shutdown() in finally: the pool stops even if an order throws, so the program can end.',
      'dailygrind/orders/Main.java:40': 'awaitTermination only waits. It returns true because shutdown() came first and the queue drained.',
    },
    output: unitOutput(`${U}/example`),
    notes: [
      {
        tone: 'javaNote',
        md: 'Since Java 19, `ExecutorService` is `AutoCloseable`, so `try (ExecutorService pool = ...)` shuts the pool down and waits for it. This course targets Java 17, so the example calls `shutdown()` itself.',
      },
    ],
  },
  beforeAfter: {
    intro: "Here are the café's order desk and loyalty mailer written both ways, with their tests: each class starting its own threads, and each class submitting tasks to one pool that `Cafe` builds. Then the same change request lands on each.",
    changeRequest: '"Our little server can run only four jobs at a time, across everything the café does."',
    before,
    beforeChanged,
    after,
    afterChanged,
    filesTouched: { before: countTouched(before, beforeChanged), after: countTouched(after, afterChanged) },
    summary:
      'Before, the cap has to reach every class that starts threads: `OrderDesk` and `LoyaltyMailer` each gain the same semaphore code, and `Cafe` creates the permits and passes them in. Even then, 300 orders still start 300 threads that mostly wait. After, the classes only submit tasks, so the cap is one line in `Cafe`: a fixed pool of four instead of a cached pool.',
  },
  exerciseId: 'threads-executors-order-pool',
  visualizerIds: ['thread-pool'],
  tryIt:
    '`OrderProcessor` still starts a thread for every order, ignores how many baristas it is given, and loses any order that fails. Rebuild it on a fixed thread pool that it creates once and shuts down on request, with each failure reported for its own order. The concurrency tests run 50 times; the animation replays two workers sharing a line of orders.',
  whenToUse: {
    useWhen: [
      'Many independent tasks arrive over time, such as orders, emails or requests, and each one is short.',
      'You must cap how many run at once, because a server, a database or a device has limits.',
      'Callers need results or failures back, or need to wait for a batch to finish.',
    ],
    avoidWhen: [
      'The work is one quick step. Running it on the calling thread is simpler and just as fast.',
      'Each step feeds the next in a long chain. `CompletableFuture` composes dependent steps more clearly.',
      'The tasks mostly wait on the network and you are on Java 21: a virtual thread per task is cheap there.',
    ],
    costs: [
      'Someone must own the pool: create it once, share it, and shut it down.',
      'A fixed pool with an unbounded queue hides overload: tasks pile up in memory instead of being refused.',
      'Tasks share the pool’s threads, so a slow task delays everything queued behind it.',
    ],
    alternatives: [
      '`new Thread(job).start()`, for one long-lived background job such as a listener.',
      'A virtual thread per task (Java 21), for many tasks that block on input and output.',
      '`CompletableFuture`, for chains of dependent asynchronous steps.',
      'A parallel stream, for splitting one big computation over a collection.',
    ],
    comparison: {
      caption: 'Four ways to run the café’s orders.',
      columns: ['Approach', 'Threads for 300 orders', 'Cap on work at once', 'Results and failures'],
      rows: [
        ['A thread per order', '300, started and thrown away', 'None', 'Hand-made; failures lost'],
        ['A fixed pool', 'The pool size, reused', 'The pool size', 'Futures, with ExecutionException'],
        ['A cached pool', 'As many as are busy at once, reused when idle', 'None', 'Futures'],
        ['Virtual threads (Java 21)', '300 cheap virtual threads', 'None by itself; add a Semaphore', 'Futures'],
      ],
    },
  },
  inTheJdk: [
    {
      api: '`Executors.newFixedThreadPool(int)`',
      explanation: 'Returns a `ThreadPoolExecutor` with that many threads and an unbounded `LinkedBlockingQueue` for the tasks waiting their turn.',
    },
    {
      api: '`ExecutorService.invokeAll(tasks)`',
      explanation: 'Submits a whole collection of `Callable`s and waits for all of them, returning their `Future`s in the same order: the loop in `prepareAll`, built in.',
    },
    {
      api: '`ScheduledExecutorService`, from `Executors.newScheduledThreadPool`',
      explanation: 'Runs tasks after a delay or at a fixed rate, such as refreshing an order board every few seconds, on its own small pool.',
    },
    {
      api: '`ForkJoinPool.commonPool()`',
      explanation: 'The shared pool that parallel streams and `CompletableFuture.supplyAsync` use when you do not pass an executor of your own.',
    },
  ],
  interview: {
    whenToMention:
      'Whenever the design has work that should not block the caller, or many requests at once: an order pipeline, sending notifications, a rate-limited downloader. Say who owns the pool, how big it is and why, and what happens when it is full.',
    sayItLikeThis: [
      "Orders are independent, so I'll submit each one as a `Callable` to an `ExecutorService` and collect the `Future`s.",
      'The pool is fixed at four threads because the payment server handles four calls at a time; extra orders wait in the queue.',
      'The service receives the executor in its constructor, so a test can pass a single-thread pool, and the composition root shuts it down.',
    ],
    followUps: [
      {
        q: 'How do you choose the pool size?',
        a: 'For work that keeps the processor busy, start near the number of cores, from `Runtime.getRuntime().availableProcessors()`. For work that mostly waits on the network or a disk, use more threads, sized by how much they wait. If a downstream system has a hard limit, that limit wins; then measure.',
      },
      {
        q: 'What happens when tasks arrive faster than the pool can run them?',
        a: 'With `newFixedThreadPool` they queue without limit, which can use up memory. A `ThreadPoolExecutor` built with a bounded queue and a `RejectedExecutionHandler` such as `CallerRunsPolicy` pushes back on the caller instead.',
      },
      {
        q: 'Runnable or Callable?',
        a: 'Callable when the task returns a value or throws a checked exception; Runnable for work with no result. Both can be submitted, and both give you a `Future` to wait on or cancel.',
      },
    ],
    redFlags: [
      'A `new Thread` per request in a server or a service.',
      'A new pool created inside every method call, and never shut down.',
      'Calling `future.get()` right after each `submit`, which makes the work sequential again.',
      'Catching `ExecutionException` and ignoring it, so failed tasks disappear.',
    ],
  },
  mistakes: [
    'Calling `run()` instead of `start()`. The job runs on your own thread, so nothing is concurrent, and no error says so.',
    'Forgetting `shutdown()`. The pool’s threads keep waiting for work and, by default, keep the program running after `main` ends.',
    'Calling `get()` straight after each `submit` in the same loop. Each order then waits for the one before it: sequential work with extra steps.',
    'Ignoring the `Future`, or catching `ExecutionException` and doing nothing, so a failed task disappears without a trace.',
    'Creating a new pool for every batch. Threads are started and thrown away again, which is exactly what the pool was meant to avoid.',
  ],
  quiz: [
    {
      kind: 'predictOutput',
      id: 'thx-q1',
      prompt: 'One barista thread gets a `Callable` and then a `Runnable`. What does the program print?',
      snippetId: 'threads-executors-callable-future',
      distractors: ['shots: 3\nsteam: null\nmilk steamed', 'milk steamed\nshots: 3\nsteam: milk steamed', 'shots: 3\nmilk steamed\nsteam: null'],
      distractorWhy: [
        '`steam.get()` waits until the Runnable has run, and `main` prints nothing until both `get()` calls return, so "milk steamed" comes first.',
        'A Runnable returns nothing, so its Future holds `null`. Printing a line is a side effect, not a result.',
        'Both `get()` calls finish before `main` prints anything, so the pool thread has already printed "milk steamed" by then.',
      ],
      why: '`() -> 2 + 1` returns a value, so it is a Callable and its Future holds 3. The println lambda returns nothing, so it is a Runnable and its Future holds null. Both get() calls wait, so the pool thread prints its line before main prints either of its own.',
    },
    {
      kind: 'predictOutput',
      id: 'thx-q2',
      prompt: 'A thread named "barista" has its job run directly, and is then started. What does the program print?',
      snippetId: 'threads-executors-run-vs-start',
      distractors: ['brewing on barista\nbrewing on barista\ndone on main', 'brewing on barista\ndone on main', 'brewing on main\ndone on main\nbrewing on barista'],
      distractorWhy: [
        '`run()` is an ordinary method call, so the first line runs on the thread that called it: main.',
        'Calling `run()` does not start anything; it runs the job on main straight away, so the job runs twice in total.',
        '`join()` waits for the barista thread to finish before main prints its last line.',
      ],
      why: 'run() calls the job on the current thread, main. start() creates the barista thread, which runs the job a second time, and join() waits for it before main prints "done on main".',
    },
    {
      kind: 'single',
      id: 'thx-q3',
      prompt: 'Why does `OrderDesk` receive an `ExecutorService` instead of starting its own threads?',
      options: [
        {
          text: 'So whoever builds the desk chooses how the work runs, such as a pool of four threads, while the desk only describes the tasks.',
          correct: true,
          why: 'The task and the way it runs are separate decisions. A cap or a different pool becomes one change where the pool is built.',
        },
        { text: 'Because an executor runs each task faster than a thread does.', correct: false, why: 'An executor runs tasks on ordinary threads. The gain is reusing a few threads and controlling how many run, not raw speed.' },
        { text: 'Because an executor makes `Kitchen` thread-safe.', correct: false, why: 'Tasks on a pool still run at the same time, so anything they share must be thread-safe on its own.' },
        { text: 'Because a plain `Thread` cannot run a lambda.', correct: false, why: '`new Thread(() -> ...)` takes a lambda as its Runnable; the thread-per-order code does exactly that.' },
      ],
    },
    {
      kind: 'single',
      id: 'thx-q4',
      prompt: 'Order #5 throws `IllegalArgumentException` inside its task on the pool. What happens when the desk calls `get()` on its `Future`?',
      options: [
        {
          text: '`get()` throws an `ExecutionException` whose cause is the `IllegalArgumentException`.',
          correct: true,
          why: 'The Future captures the failure on the pool thread and rethrows it, wrapped, on the thread that asks for the result.',
        },
        { text: '`get()` returns `null`.', correct: false, why: 'That is what the thread-per-order array did. A Future reports the failure instead of hiding it.' },
        {
          text: '`get()` throws the `IllegalArgumentException` itself.',
          correct: false,
          why: 'It arrives wrapped, so callers can tell a failed task apart from a problem with get() itself; getCause() unwraps it.',
        },
        { text: 'The worker thread dies and `get()` waits forever.', correct: false, why: 'The Future catches the exception and completes with it, and the worker carries on with the next task.' },
      ],
    },
    {
      kind: 'multi',
      id: 'thx-q5',
      prompt: 'Which statements about shutting a pool down are true?',
      options: [
        { text: '`shutdown()` refuses new tasks but lets the queued tasks finish.', correct: true, why: 'It is the graceful stop: the queue drains, then the threads end.' },
        {
          text: 'If you never shut down a fixed pool, its threads can keep the program running after `main` returns.',
          correct: true,
          why: 'By default the pool’s threads keep the Java Virtual Machine alive, and they wait for work forever.',
        },
        { text: '`shutdownNow()` interrupts running tasks and returns the tasks that never started.', correct: true, why: 'It is the emergency stop. Tasks must respond to the interrupt for it to stop them quickly.' },
        { text: '`awaitTermination` shuts the pool down.', correct: false, why: 'It only waits. Without shutdown() first, it simply times out.' },
        { text: 'After `shutdown()`, calling `start()` reopens the pool.', correct: false, why: 'A pool cannot be restarted, and ExecutorService has no start(). Create a new pool instead.' },
      ],
    },
  ],
  takeaways: [
    'A thread runs one job; a thread per task works for three orders and falls over at three hundred.',
    'An `ExecutorService` separates the task from the threads that run it: submit `Callable`s, collect `Future`s, and shut the pool down when you are done.',
    'Create and size the pool in one place, usually the composition root, and inject it into the classes that submit work.',
  ],
  deeper: [
    {
      title: 'virtual threads (Java 21)',
      blocks: [
        {
          kind: 'callout',
          tone: 'javaNote',
          md: '**This section needs Java 21.** Virtual threads are standard from Java 21; code built with `--release 17` cannot use them.',
        },
        {
          kind: 'prose',
          md: 'A [[virtual thread]] is a thread the JVM schedules itself instead of handing it to the operating system, so it needs little memory and starts quickly. When one blocks, on a network call or `Thread.sleep`, the JVM parks it and runs another virtual thread on the same carrier thread. That makes a thread per task cheap again for work that mostly waits: `Executors.newVirtualThreadPerTaskExecutor()` runs ten thousand waiting orders below with no pool to size. Virtual threads do not make computing faster and do not cap anything, so a downstream limit still needs a `Semaphore`.',
        },
        {
          kind: 'code',
          files: unitFiles(`${U}/deeper-virtual-java21`),
          runnable: false,
          output: unitOutput(`${U}/deeper-virtual-java21`),
          caption: 'One virtual thread per order, closed with try-with-resources. Compiled with Java 21.',
        },
      ],
    },
    {
      title: 'bounded queues and pool sizes',
      blocks: [
        {
          kind: 'prose',
          md: "A fixed pool's queue has no limit, so a flood of orders waits in memory instead of being refused. A `ThreadPoolExecutor` built by hand takes a bounded queue and a `RejectedExecutionHandler`; `CallerRunsPolicy` makes the submitting thread run the task itself, which slows the flood at its source. For work that keeps the processor busy, start near `Runtime.getRuntime().availableProcessors()` threads, and for work that waits, use more. Measure under realistic load before trusting either number.",
        },
      ],
    },
    {
      title: 'thread safety',
      blocks: [
        {
          kind: 'prose',
          md: 'Tasks on a pool can run on different threads at the same moment, so anything they share must be [[thread-safe]]. `Kitchen` keeps no state, so sharing it is safe; a kitchen that counted orders in a plain `int` field would lose counts, as [race conditions](/learn/m9/race-conditions) shows next. Submitting a task and reading its result through `Future.get()` both carry the visibility guarantees of lesson 9.5, so the ticket a barista wrote is the ticket you read.',
        },
      ],
    },
    {
      title: 'the classic forms',
      blocks: [
        {
          kind: 'prose',
          md: 'Before Java 8 a task was an anonymous class: `new Callable<String>() { public String call() { return kitchen.prepare(order); } }`. Before Java 5 there was no `java.util.concurrent` at all, and teams wrote their own worker queues with `synchronized`, `wait()` and `notify()`. `ExecutorService` became `AutoCloseable` in Java 19, so newer code can shut a pool down with try-with-resources.',
        },
        {
          kind: 'callout',
          tone: 'simplification',
          md: 'The lifecycle diagram merges states: a real `ThreadPoolExecutor` moves through five run states, `RUNNING`, `SHUTDOWN`, `STOP`, `TIDYING` and `TERMINATED`, the last two only briefly. The kitchen also answers instantly, where a real one would take time per order.',
        },
      ],
    },
  ],
  flashcards: [
    { front: 'Runnable versus Callable?', back: 'Runnable.run() returns nothing and cannot throw checked exceptions. Callable.call() returns a value and may throw.' },
    { front: 'What does start() do that run() does not?', back: 'start() creates a new thread, which then calls run(). Calling run() yourself runs the job on the current thread.' },
    { front: 'What is a thread pool?', back: 'A set of reusable worker threads that take tasks from a queue, so a program does not start a thread per task.' },
    { front: 'What does Future.get() do?', back: 'Waits for the task to finish and returns its result, or throws ExecutionException wrapping the exception the task threw.' },
    { front: 'shutdown() versus shutdownNow()?', back: 'shutdown() refuses new tasks and lets queued ones finish. shutdownNow() interrupts running tasks and returns those that never started.' },
    { front: 'Why inject the ExecutorService?', back: 'So the composition root decides how the work runs, such as the pool size, and tests can pass a pool of their own.' },
    { front: 'When do virtual threads help?', back: 'From Java 21, for many tasks that mostly block on input and output: one cheap virtual thread per task.' },
  ],
  glossaryTerms: [
    'thread',
    'runnable',
    'callable',
    'executor-service',
    'thread-pool',
    'future',
    'virtual-thread',
    'concurrency',
    'thread-safe',
    'jvm',
    'object-pool',
    'semaphore',
    'composition-root',
    'constructor-injection',
    'lambda',
    'stateless',
  ],
  related: ['why-concurrency', 'race-conditions', 'object-pool', 'producer-consumer', 'completable-future', 'coordination-tools'],
};

export default threadsExecutorsLesson;
