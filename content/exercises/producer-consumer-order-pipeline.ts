import type { Exercise } from '../types';
import { exerciseBundle } from '../java';

const bundle = exerciseBundle('producer-consumer-order-pipeline');

export const producerConsumerOrderPipelineExercise: Exercise = {
  id: 'producer-consumer-order-pipeline',
  kind: 'concurrency',
  title: 'Build an order pipeline with a bounded queue and poison pills',
  minutes: 15,
  openFirst: 'dailygrind/pipeline/OrderPipeline.java',
  lessonId: 'producer-consumer',
  brief: `Daily Grind's app hands its orders to an \`OrderPipeline\`, which runs a few worker threads that call an \`OrderHandler\` for each order. Today the pipeline's queue has no limit, so it accepts every order however busy the workers are, and \`shutdown()\` interrupts the workers, leaving any orders still in line unmade. Press Run to see five orders accepted while the only worker is busy.

Rebuild \`OrderPipeline\` as a producer–consumer pipeline:

- the queue holds at most \`capacity\` waiting orders, and \`submit(order)\` waits while it is full;
- \`trySubmit(order, timeout, unit)\` waits at most that long for a space and returns \`false\` if none came free;
- \`shutdown()\` lets the workers finish every order submitted before it, then stops them and waits until they have all ended;
- after \`shutdown()\`, \`submit\` and \`trySubmit\` throw \`IllegalStateException\`;
- \`start\` rejects a capacity or a worker count below 1 with \`IllegalArgumentException\`.

Keep every field private. The handler must never see anything but real orders. The tests tagged \`concurrency\` run 50 times, so a race that slips through once still fails.`,
  starter: bundle.starter,
  visibleTests: bundle.visibleTests,
  hiddenTests: bundle.hiddenTests,
  designChecks: bundle.designChecks,
  solution: bundle.solution,
  mainClass: bundle.meta.mainClass ?? 'dailygrind.pipeline.Main',
  repeatRuns: bundle.meta.repeat?.runs,
  hints: [
    'Replace the unbounded queue with `new ArrayBlockingQueue<>(capacity)`, created in the constructor after checking both numbers. Then `submit` calls `queue.put(order)`, which waits while the queue is full, and `trySubmit` calls `queue.offer(order, timeout, unit)`.',
    'For shutdown, add a private poison pill such as `private static final Order STOP = new Order(0, "stop");`. `shutdown()` puts one `STOP` per worker with `put`, so each pill waits behind the orders already in line, and then joins every worker thread.',
    'In the worker loop, call `queue.take()`, return as soon as the order is `STOP` (compare with `==`), and otherwise call the handler; drop the `running` flag and the interrupts. Keep a `volatile boolean closed` that `shutdown()` sets first, and have `submit` and `trySubmit` throw `IllegalStateException` when it is set.',
  ],
  solutionNotes: `The queue is an \`ArrayBlockingQueue\` with room for \`capacity\` orders. \`submit\` uses \`put\`, which waits while the queue is full, so tills slow down to the workers' pace instead of piling orders up in memory: that is backpressure. \`trySubmit\` uses \`offer\` with the timeout, which gives up and returns false instead of waiting forever.

\`shutdown()\` sets \`closed\`, then puts one poison pill per worker. Each pill joins the back of the line, behind every order already submitted, and each worker stops at the first pill it takes, so every earlier order is still made and the handler never sees a pill. \`shutdown()\` then joins the workers, so when it returns they have all ended. It is \`synchronized\` and checks \`closed\`, so calling it twice cannot add pills nobody will take.

One race is left on purpose: a \`submit\` that passed the \`closed\` check just before \`shutdown()\` began can land behind the pills, where no worker takes it. Closing that gap needs a lock shared by \`submit\` and \`shutdown\`; production code usually reaches for an \`ExecutorService\`, whose \`shutdown()\` handles it.`,
  testLessons: {
    'dailygrind.pipeline.OrderPipelineTest': 'producer-consumer',
    'dailygrind.pipeline.OrderPipelineHiddenTest': 'producer-consumer',
    'dailygrind.pipeline.PipelineDesignTest': 'producer-consumer',
  },
  diagram: {
    classes: [
      {
        id: 'pipeline',
        name: 'OrderPipeline',
        kind: 'class',
        x: 3,
        y: 2,
        fields: [
          { visibility: '-', name: 'queue', type: 'BlockingQueue<Order>', isFinal: true },
          { visibility: '-', name: 'handler', type: 'OrderHandler', isFinal: true },
          { visibility: '-', name: 'workers', type: 'List<Thread>', isFinal: true },
        ],
        methods: [
          { visibility: '+', name: 'start', params: 'capacity: int, workerCount: int, handler: OrderHandler', returns: 'OrderPipeline', isStatic: true },
          { visibility: '+', name: 'submit', params: 'order: Order', returns: 'void' },
          { visibility: '+', name: 'trySubmit', params: 'order: Order, timeout: long, unit: TimeUnit', returns: 'boolean' },
          { visibility: '+', name: 'shutdown', params: '', returns: 'void' },
        ],
      },
      {
        id: 'handler',
        name: 'OrderHandler',
        kind: 'interface',
        x: 2,
        y: 26,
        fields: [],
        methods: [{ visibility: '+', name: 'handle', params: 'order: Order', returns: 'void', isAbstract: true }],
      },
      {
        id: 'order',
        name: 'Order',
        kind: 'record',
        x: 46,
        y: 26,
        fields: [
          { visibility: '-', name: 'number', type: 'int', isFinal: true },
          { visibility: '-', name: 'drink', type: 'String', isFinal: true },
        ],
        methods: [],
      },
    ],
    relations: [
      { id: 'r-handler', from: 'pipeline', to: 'handler', kind: 'association', navigable: true, label: 'handler', toMultiplicity: '1' },
      { id: 'r-order', from: 'pipeline', to: 'order', kind: 'dependency', label: 'queues' },
    ],
  },
};

export default producerConsumerOrderPipelineExercise;
