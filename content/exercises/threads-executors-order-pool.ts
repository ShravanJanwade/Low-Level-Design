import type { Exercise } from '../types';
import { exerciseBundle } from '../java';

const bundle = exerciseBundle('threads-executors-order-pool');

export const threadsExecutorsOrderPoolExercise: Exercise = {
  id: 'threads-executors-order-pool',
  kind: 'concurrency',
  title: 'Process orders on a fixed thread pool',
  minutes: 15,
  openFirst: 'dailygrind/online/OrderProcessor.java',
  lessonId: 'threads-executors',
  brief: `Daily Grind's app sends online orders in batches. \`OrderProcessor\` starts a new thread for every order: a rush of 300 orders means 300 threads, the number of baristas it is given is ignored, and an order the kitchen cannot make vanishes, its ticket coming back as \`null\`. Press Run to see order #3 disappear.

Rebuild \`OrderProcessor\` on a fixed thread pool:

- the constructor creates a pool of exactly \`baristas\` threads, once, and rejects fewer than one barista with \`IllegalArgumentException\`;
- \`processAll(orders)\` prepares the orders at most \`baristas\` at a time, on that same pool for every batch, and returns one result per order, in the order given;
- an order that fails comes back as \`#<number> failed: <message>\`, and the other orders still arrive;
- \`shutdown()\` lets the baristas finish and ends their threads; after it, \`processAll\` throws \`RejectedExecutionException\`.

Keep the pool in a private final \`ExecutorService\` field and never start a \`Thread\` yourself. The tests tagged \`concurrency\` run 50 times, so a race that slips through once still fails.`,
  starter: bundle.starter,
  visibleTests: bundle.visibleTests,
  hiddenTests: bundle.hiddenTests,
  designChecks: bundle.designChecks,
  solution: bundle.solution,
  mainClass: bundle.meta.mainClass ?? 'dailygrind.online.Main',
  repeatRuns: bundle.meta.repeat?.runs,
  hints: [
    'In the constructor, check `baristas`, then create the pool with `Executors.newFixedThreadPool(baristas)` and keep it in a `private final ExecutorService pool` field. A pool created per batch would start new threads every time.',
    'In `processAll`, first submit every order with `pool.submit(() -> kitchen.prepare(order))` and keep the `Future<String>`s in a list. Only then call `get()` on each, in order; calling `get()` right after each `submit` would run the orders one at a time.',
    'Wrap each `get()` in a try block: an `ExecutionException` means that order threw, and `e.getCause().getMessage()` is the kitchen’s message. In `shutdown()`, call `pool.shutdown()` and then `pool.awaitTermination(...)`; a shut-down pool already throws `RejectedExecutionException` from `submit`.',
  ],
  solutionNotes: `The pool is created once, in the constructor, so every batch runs on the same \`baristas\` threads; that is what the thread-count tests check. \`processAll\` submits every order before it waits for any, so up to \`baristas\` orders are prepared at once while the rest wait in the pool's queue. Collecting the \`Future\`s in submission order keeps the tickets in order, whichever barista finishes first.

A task that throws does not kill its worker: the \`Future\` keeps the exception, and \`get()\` rethrows it wrapped in an \`ExecutionException\`, so each failure becomes a message for its own order. \`shutdown()\` refuses new tasks and lets the queued ones finish, and \`awaitTermination\` waits for the threads to end. After that, \`submit\` throws \`RejectedExecutionException\` by itself, with no flag of your own.`,
  testLessons: {
    'dailygrind.online.OrderProcessorTest': 'threads-executors',
    'dailygrind.online.OrderProcessorHiddenTest': 'threads-executors',
    'dailygrind.online.ProcessorDesignTest': 'threads-executors',
  },
  diagram: {
    classes: [
      {
        id: 'processor',
        name: 'OrderProcessor',
        kind: 'class',
        x: 2,
        y: 2,
        fields: [
          { visibility: '-', name: 'kitchen', type: 'Kitchen', isFinal: true },
          { visibility: '-', name: 'pool', type: 'ExecutorService', isFinal: true },
        ],
        methods: [
          { visibility: '+', name: 'OrderProcessor', params: 'kitchen: Kitchen, baristas: int', returns: '' },
          { visibility: '+', name: 'processAll', params: 'orders: List<Order>', returns: 'List<String>' },
          { visibility: '+', name: 'shutdown', params: '', returns: 'void' },
        ],
      },
      {
        id: 'kitchen',
        name: 'Kitchen',
        kind: 'interface',
        x: 62,
        y: 2,
        fields: [],
        methods: [{ visibility: '+', name: 'prepare', params: 'order: Order', returns: 'String', isAbstract: true }],
      },
      {
        id: 'menu',
        name: 'MenuKitchen',
        kind: 'class',
        x: 62,
        y: 22,
        fields: [{ visibility: '-', name: 'RECIPES', type: 'Set<String>', isStatic: true, isFinal: true }],
        methods: [{ visibility: '+', name: 'prepare', params: 'order: Order', returns: 'String' }],
      },
    ],
    relations: [
      { id: 'r-kitchen', from: 'processor', to: 'kitchen', kind: 'association', navigable: true, label: 'kitchen', toMultiplicity: '1' },
      { id: 'r-menu', from: 'menu', to: 'kitchen', kind: 'realization' },
    ],
  },
};

export default threadsExecutorsOrderPoolExercise;
