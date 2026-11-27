import type { PatternScenePreset, StandardLesson, UmlDiagram } from '../types';
import { countTouched, unitFiles, unitOutput } from '../java';

const U = 'lessons/lesson-9-9-producer-consumer';

/** Step 1: the till and the barista share only a BlockingQueue, and Main picks a bounded one. */
const counterDiagram: UmlDiagram = {
  classes: [
    {
      id: 'till',
      name: 'Till',
      kind: 'class',
      x: 2,
      y: 2,
      fields: [
        { visibility: '-', name: 'counter', type: 'BlockingQueue<Order>', isFinal: true },
        { visibility: '-', name: 'nextNumber', type: 'int' },
      ],
      methods: [
        { visibility: '+', name: 'placeOrder', params: 'drink: String', returns: 'Order' },
        { visibility: '+', name: 'close', params: '', returns: 'void' },
      ],
    },
    {
      id: 'barista',
      name: 'Barista',
      kind: 'class',
      x: 2,
      y: 26,
      fields: [
        { visibility: '-', name: 'counter', type: 'BlockingQueue<Order>', isFinal: true },
        { visibility: '-', name: 'made', type: 'List<Order>', isFinal: true },
      ],
      methods: [
        { visibility: '+', name: 'run', params: '', returns: 'void' },
        { visibility: '+', name: 'made', params: '', returns: 'List<Order>' },
      ],
    },
    {
      id: 'queue',
      name: 'BlockingQueue',
      typeParams: 'E',
      kind: 'interface',
      x: 52,
      y: 10,
      fields: [],
      methods: [
        { visibility: '+', name: 'put', params: 'e: E', returns: 'void', isAbstract: true },
        { visibility: '+', name: 'take', params: '', returns: 'E', isAbstract: true },
        { visibility: '+', name: 'offer', params: 'e: E', returns: 'boolean', isAbstract: true },
        { visibility: '+', name: 'poll', params: '', returns: 'E', isAbstract: true },
      ],
    },
    {
      id: 'array',
      name: 'ArrayBlockingQueue',
      typeParams: 'E',
      kind: 'class',
      x: 52,
      y: 34,
      fields: [],
      methods: [{ visibility: '+', name: 'ArrayBlockingQueue', params: 'capacity: int', returns: '' }],
    },
  ],
  relations: [
    { id: 'r-till', from: 'till', to: 'queue', kind: 'association', navigable: true, label: 'counter', toMultiplicity: '1' },
    { id: 'r-barista', from: 'barista', to: 'queue', kind: 'association', navigable: true, label: 'counter', toMultiplicity: '1' },
    { id: 'r-array', from: 'array', to: 'queue', kind: 'realization' },
  ],
};

/** Step 2: one shift at the counter, from a full counter to the poison pill. */
export const counterScene: PatternScenePreset = {
  title: 'One till, one barista, a counter with three spaces',
  nodes: [
    { id: 'till', label: 'till : Till', x: 2, y: 9 },
    { id: 'counter', kind: 'frame', label: 'counter : ArrayBlockingQueue<Order>', x: 24, y: 4, w: 47, h: 15 },
    { id: 'o1', kind: 'item', label: '#1 latte', x: 56, y: 9, w: 13 },
    { id: 'o2', kind: 'item', label: '#2 mocha', x: 42, y: 9, w: 13 },
    { id: 'o3', kind: 'item', label: '#3 tea', x: 28, y: 9, w: 13 },
    { id: 'o4', kind: 'item', label: '#4 cortado', x: 28, y: 9, w: 13 },
    { id: 'o5', kind: 'item', label: '#5 chai', x: 28, y: 9, w: 13 },
    { id: 'pill', kind: 'item', label: 'CLOSED', x: 56, y: 9, w: 13 },
    { id: 'free', kind: 'pointer', label: 'free spaces: 3', x: 28, y: 15 },
    { id: 'sam', label: 'sam : Barista', lines: ['made: none'], x: 81, y: 9 },
  ],
  steps: [
    {
      caption: 'The counter is an ArrayBlockingQueue with three spaces. The till puts a latte, a mocha and a tea on it, so now it is full. No barista has started yet.',
      code: 'till.placeOrder("latte"); // then the mocha and the tea',
      add: ['o1', 'o2', 'o3'],
      update: { free: { label: 'free spaces: 0' } },
      signals: [{ path: ['till', 'counter'], label: 'put() × 3' }],
    },
    {
      caption: 'tryPlaceOrder calls offer(), which waits up to 10 milliseconds for a space. None frees up, so offer() gives up and returns false, and the till can tell the customer at once.',
      code: 'till.tryPlaceOrder("cortado", 10, TimeUnit.MILLISECONDS);',
      focus: ['free'],
      badges: { till: 'offer() gives up: false' },
      signals: [
        { path: ['till', 'counter'], label: 'offer()' },
        { path: ['counter', 'till'], back: true, wave: 1, label: 'false' },
      ],
    },
    {
      caption: "Sam's thread starts, and the till tries again with put(), which has no timeout. The till waits until a space frees up: a full queue slowing its producer down is called backpressure.",
      code: 'till.placeOrder("cortado"); // put() waits',
      add: ['sam'],
      badges: { till: 'waiting: counter full' },
      signals: [{ path: ['till', 'counter'], label: 'put()' }],
    },
    {
      caption: "Sam takes the oldest order, the latte. That frees a space, so the till's put() returns and the cortado joins the back of the line.",
      code: 'Order order = counter.take(); // #1 latte',
      remove: ['o1'],
      add: ['o4'],
      update: { o2: { x: 56 }, o3: { x: 42 }, sam: { lines: ['made: #1'] } },
      signals: [
        { path: ['counter', 'sam'], label: 'take()' },
        { path: ['till', 'counter'], label: 'put()', wave: 1 },
      ],
    },
    {
      caption: 'The same again: Sam takes the mocha, and the chai gets the free space. While the counter stays full, the till can go only as fast as Sam.',
      code: 'till.placeOrder("chai");',
      remove: ['o2'],
      add: ['o5'],
      update: { o3: { x: 56 }, o4: { x: 42 }, sam: { lines: ['made: #1 #2'] } },
      signals: [
        { path: ['counter', 'sam'], label: 'take()' },
        { path: ['till', 'counter'], label: 'put()', wave: 1 },
      ],
    },
    {
      caption: 'Sam works through the tea, the cortado and the chai, and the counter is empty again.',
      code: 'Order order = counter.take(); // #3, then #4, then #5',
      remove: ['o3', 'o4', 'o5'],
      update: { sam: { lines: ['made: #1 – #5'] }, free: { label: 'free spaces: 3' } },
      signals: [{ path: ['counter', 'sam'], label: 'take()' }],
    },
    {
      caption: 'Sam calls take() again and finds the counter empty, so now the consumer waits. A waiting thread uses no processor time, and take() wakes it when an order arrives.',
      code: 'Order order = counter.take(); // nothing there: waits',
      focus: ['counter'],
      badges: { sam: 'waiting: counter empty' },
    },
    {
      caption: 'Closing time. The till puts the poison pill, Order.CLOSED, on the counter. It is an ordinary Order object, so the queue treats it like any other.',
      code: 'counter.put(Order.CLOSED); // inside till.close()',
      add: ['pill'],
      update: { free: { label: 'free spaces: 2' } },
      signals: [{ path: ['till', 'counter'], label: 'put()' }],
    },
    {
      caption: 'take() hands Sam the pill. Sam sees it is Order.CLOSED and returns from run(), after making every order placed before it.',
      code: 'if (order == Order.CLOSED) { return; }',
      remove: ['pill'],
      update: { sam: { lines: ['made: #1 – #5', 'stopped'] }, free: { label: 'free spaces: 3' } },
      badges: { sam: 'stops: poison pill' },
      signals: [{ path: ['counter', 'sam'], label: 'take()' }],
    },
  ],
};

const ORDER_FILES = ['Order.java', 'Till.java', 'Barista.java', 'Main.java', 'OrderFlowTest.java', 'FullRailTest.java'];

const before = unitFiles(`${U}/before`, { order: ORDER_FILES });
const beforeChanged = unitFiles(`${U}/before-changed`, { order: ORDER_FILES });
const after = unitFiles(`${U}/after`, { order: ORDER_FILES });
const afterChanged = unitFiles(`${U}/after-changed`, { order: ORDER_FILES });

export const producerConsumerLesson: StandardLesson = {
  id: 'producer-consumer',
  module: 'm9',
  order: 9,
  number: '9.9',
  title: 'Producer–consumer, or handing work between threads through a queue',
  idea: 'Producer threads put work into a bounded BlockingQueue and consumer threads take it out, so each side runs at its own pace, a full queue slows the producers down, and a poison pill tells the consumers to stop.',
  minutes: 13,
  prerequisites: ['threads-executors', 'synchronized', 'concurrent-collections'],
  outcomes: [
    'Connect producer and consumer threads with a bounded BlockingQueue, choosing between put, offer and their timeouts.',
    'Stop consumers cleanly with a poison pill, after every piece of work placed before it.',
    'Explain backpressure in an interview, and what wait and notify do underneath a blocking queue.',
  ],
  analogy: {
    title: 'A conveyor belt between a baker and a packer',
    body: 'A baker puts loaves on a conveyor belt, and a packer takes them off at the other end. Neither waits for the other while there is room on the belt and bread on it. If the packer falls behind, the belt fills up and the baker must stop until a space frees up; if the baker is slow, the packer waits at an empty belt.\n\nAt the end of the day, the baker sends a card down the belt that says "last one". The packer packs everything in front of it, sees the card and goes home.',
  },
  pain: {
    story:
      "Daily Grind's till pins each order on a ticket rail, and Sam, the barista, works through the rail on a thread of its own. The two classes share one `List<Order>` and coordinate by hand: `synchronized` on the list, a `wait()` loop while the rail is empty, and `notifyAll()` whenever a ticket goes up. It works, and the tests pass.",
    code: unitFiles(`${U}/pain`, { order: ['Till.java', 'Barista.java', 'Order.java', 'Main.java'] }),
    changeRequest: '"At rush hour the app takes orders faster than Sam can make them. Cap the rail at five tickets: when it is full, the till must wait until Sam takes one."',
    hurts: [
      'The waiting and waking code lives in two classes. The cap needs a second `wait()` loop in `Till` and a new `notifyAll()` in `Barista`, and forgetting either one leaves a thread waiting forever.',
      'Nothing limits the rail today, so in the rush the tickets pile up in memory while Sam falls further behind.',
      'There is no way to say the shift is over. `Main` must know there will be exactly three orders: a fourth would sit on the rail, and one fewer would leave Sam waiting forever.',
    ],
  },
  steps: [
    {
      title: 'Put a queue between them',
      md: "The till and Sam don't need to know about each other. They need a place to leave orders and a place to pick them up: a queue. In the [[producer-consumer|producer–consumer]] pattern, producer threads put work in, consumer threads take it out, and the queue is the only thing they share. Java's [[blocking-queue|BlockingQueue]] is that queue, with the waiting built in.",
      diagram: {
        kind: 'uml',
        diagram: counterDiagram,
        caption: '`Till` and `Barista` each hold a `BlockingQueue<Order>` and never name each other. `ArrayBlockingQueue` is the bounded implementation that `Main` picks.',
        title: 'Till and Barista share only a BlockingQueue',
      },
    },
    {
      title: 'Watch the counter fill and empty',
      md: '`put()` adds an order and waits while the queue is full; `take()` removes the oldest order and waits while the queue is empty. A waiting [[thread]] is parked, so it uses no processor time until the queue wakes it. Step through one shift: the counter fills, the till waits, Sam empties it and waits in turn, and a poison pill ends the day.',
      diagram: { kind: 'visualizer', id: 'producer-consumer', preset: counterScene, caption: 'The producer waits on a full counter, the consumer waits on an empty one, and the pill comes last.' },
    },
    {
      title: 'Push back when the counter is full',
      md: 'A bounded queue gives you [[backpressure]] for free: when consumers fall behind, producers slow down instead of piling up work without limit. An unbounded queue never pushes back, so a slow consumer becomes a growing pile of orders in memory. Then choose how a producer feels the push: wait with `put`, wait a little and give up with `offer` and a timeout, or give up at once with plain `offer`.',
      diagram: {
        kind: 'table',
        columns: ['', 'Throws an exception', 'Returns false or null', 'Waits', 'Waits, then gives up'],
        rows: [
          ['Add', 'add(e)', 'offer(e)', 'put(e)', 'offer(e, time, unit)'],
          ['Remove', 'remove()', 'poll()', 'take()', 'poll(time, unit)'],
        ],
        caption: 'The four ways a BlockingQueue adds and removes. A producer–consumer handoff lives in the last two columns.',
      },
      callout: {
        tone: 'intuition',
        md: 'A customer ordering in the app should not stare at a frozen screen. `offer(order, 2, TimeUnit.SECONDS)` waits two seconds at most; when it returns false, the app can say "we are busy, try again in a minute".',
      },
    },
    {
      title: 'Stop with a poison pill',
      md: "Consumers need to know when the work is over, and an empty queue doesn't tell them that: it may just be a quiet minute. A [[poison pill]] is a special item the producer puts in last. It waits its turn behind every real order, and a consumer that takes it stops. With two baristas, put in two pills, one each.",
      diagram: {
        kind: 'code',
        files: unitFiles(`${U}/example`, { only: ['Barista.java'] }),
        runnable: false,
        caption: 'take() waits for the next order, and the one CLOSED object ends the loop.',
      },
    },
    {
      title: 'What the queue does for you',
      md: 'The queue does what the ticket rail did by hand. Inside `synchronized (rail)`, `rail.wait()` releases the lock and parks the thread until another thread calls `rail.notifyAll()` on the same object; the woken thread then takes the lock back before it goes on. That is [[wait-notify|wait and notify]], the classic form of this handoff, and the check must loop with `while`, because a thread can wake while its condition is still false. `ArrayBlockingQueue` does the same job with one [[reentrant-lock|ReentrantLock]] and two [[condition-variable|conditions]], not full and not empty, so you never write the loop yourself.',
      diagram: {
        kind: 'code',
        files: unitFiles(`${U}/pain`, { only: ['Barista.java'] }),
        runnable: false,
        caption: 'The hand-rolled consumer: lock the rail, wait in a loop while it is empty, then take a ticket.',
      },
    },
  ],
  example: {
    intro: 'Four files: the order with its poison pill, the till that produces, the barista that consumes, and a driver that fills the counter before Sam starts. Turn on line notes for the reasoning behind each line.',
    files: unitFiles(`${U}/example`, { order: ['Order.java', 'Till.java', 'Barista.java', 'Main.java'] }),
    mainClass: 'dailygrind.orders.Main',
    lineNotes: {
      'dailygrind/orders/Order.java:8': 'The poison pill is an ordinary Order, so it travels through the same queue. Only this one object means "closed".',
      'dailygrind/orders/Till.java:9': 'The till knows only the BlockingQueue interface. Whether the queue is bounded, and by how much, is decided in Main.',
      'dailygrind/orders/Till.java:10': "A plain int is safe here because only the till's own thread places orders.",
      'dailygrind/orders/Till.java:19': "put() waits while the counter is full. This is where backpressure slows the till to the barista's pace.",
      'dailygrind/orders/Till.java:28': 'offer() with a timeout waits at most that long, then returns false instead of blocking forever.',
      'dailygrind/orders/Till.java:31': 'The number goes up only when the order made it onto the counter, so a refused order uses no number.',
      'dailygrind/orders/Till.java:37': 'The pill goes in with put(), behind every order already on the counter, so nothing placed earlier is skipped.',
      'dailygrind/orders/Barista.java:9': "Runnable: the barista's loop runs on whatever thread is given it, here a new Thread started in Main.",
      'dailygrind/orders/Barista.java:11': "Only the barista's thread adds to this list, so it needs no lock. Main reads it after join().",
      'dailygrind/orders/Barista.java:21': 'take() waits while the counter is empty, using no processor time, and wakes when an order arrives.',
      'dailygrind/orders/Barista.java:22': '== on purpose: only the one CLOSED object stops the loop, never a real order that happens to look like it.',
      'dailygrind/orders/Barista.java:28': 'Someone interrupted this thread to cancel it. Restore the flag, so the code that owns the thread can see the request.',
      'dailygrind/orders/Main.java:12': 'The one place that decides the capacity. Change 3 to 20, and neither Till nor Barista changes.',
      'dailygrind/orders/Main.java:17': 'No barista is running yet and the counter is full, so this waits 10 milliseconds and prints false.',
      'dailygrind/orders/Main.java:23': 'Sam has just started. If the counter is still full, this put() waits until Sam takes the latte.',
      'dailygrind/orders/Main.java:26': 'join() waits for Sam to take the pill, and makes everything Sam wrote visible to this thread before it prints.',
    },
    output: unitOutput(`${U}/example`),
  },
  beforeAfter: {
    intro: 'Here is the counter written both ways, each with its tests: the hand-rolled ticket rail, and the `BlockingQueue` version with a poison pill. Then the same rush-hour cap lands on each.',
    changeRequest: '"At rush hour the app takes orders faster than Sam can make them. Cap the rail at five tickets: when it is full, the till must wait until Sam takes one."',
    before,
    beforeChanged,
    after,
    afterChanged,
    filesTouched: { before: countTouched(before, beforeChanged), after: countTouched(after, afterChanged) },
    summary:
      'Before, the cap means a second `wait()` loop in `Till` and a new `notifyAll()` in `Barista`, plus a new test for the waiting just written by hand. After, it is one number in `Main`, `COUNTER_SPACES` going from 20 to 5. `ArrayBlockingQueue` already makes the till wait, so `Till` and `Barista` stay exactly as they were.',
  },
  exerciseId: 'producer-consumer-order-pipeline',
  visualizerIds: ['producer-consumer'],
  tryIt:
    "Daily Grind's app hands orders to an `OrderPipeline` with a few worker threads. It accepts every order however busy the workers are, and its `shutdown()` interrupts them, leaving orders still in line unmade. Rebuild it around a bounded `BlockingQueue` with poison pills; the concurrency tests run 50 times, and the animation replays one shift at the counter.",
  whenToUse: {
    useWhen: [
      'Work arrives at a different pace from the pace you can do it: orders, print jobs, log lines, emails.',
      'Producers and consumers should run on their own threads, and you want to add consumers without touching producers.',
      'A slow consumer must slow producers down instead of letting work pile up. A bounded queue gives that backpressure.',
    ],
    avoidWhen: [
      'The caller needs the result straight away. A plain method call, or a `Future` from an executor, is simpler.',
      'Everything runs on one thread. A queue between two halves of the same thread adds only ceremony.',
      'You only need tasks run on a few threads. An [[executor-service|ExecutorService]] already is a work queue plus worker threads, so do not build one by hand.',
    ],
    costs: [
      'More threads to start, stop and watch, and a shutdown signal such as a poison pill.',
      'Work in an in-memory queue is lost if the program crashes. A durable message broker is a different tool.',
      'Errors move away from their cause: an exception in a consumer happens far from the producer, so consumers must report failures somewhere.',
    ],
    alternatives: [
      'An `ExecutorService` with a bounded work queue, when each item is simply "run this task".',
      '`CompletableFuture` pipelines, when each step produces a result for the next one (lesson 9.14).',
      'A message broker such as Apache Kafka or RabbitMQ, when producers and consumers run in different programs.',
    ],
    comparison: {
      caption: 'Four ways to hand orders from the till to the baristas.',
      columns: ['Approach', 'The till waits for', 'When baristas fall behind', 'Ending the shift'],
      rows: [
        ['A direct method call', 'Every drink to be made', 'The line of customers stops', 'Nothing to stop'],
        ['A list with wait and notify', 'The lock, and whatever you code', 'Whatever you code, in two classes', 'Whatever you code'],
        ['An unbounded BlockingQueue', 'Nothing', 'Orders pile up in memory', 'A poison pill'],
        ['A bounded BlockingQueue', 'A free space, when the queue is full', 'The till slows to their pace', 'A poison pill'],
      ],
    },
  },
  inTheJdk: [
    {
      api: '`ArrayBlockingQueue` and `LinkedBlockingQueue`',
      explanation: 'The two everyday blocking queues. `ArrayBlockingQueue` always has a fixed capacity; `LinkedBlockingQueue` is bounded only if you pass a capacity, and otherwise holds up to `Integer.MAX_VALUE` items.',
    },
    {
      api: '`ThreadPoolExecutor`, behind `Executors.newFixedThreadPool`',
      explanation: 'An executor is producer–consumer: submitting puts a task on its `BlockingQueue<Runnable>` work queue, and the worker threads take tasks off it. `newFixedThreadPool` uses an unbounded `LinkedBlockingQueue`, so nothing pushes back.',
    },
    {
      api: '`ThreadPoolExecutor.CallerRunsPolicy`',
      explanation: 'Backpressure for executors: give the pool a bounded queue and this rejection policy, and when the queue is full the submitting thread runs the task itself, which slows that producer down.',
    },
    {
      api: '`SynchronousQueue`',
      explanation: 'A blocking queue with no room at all: each `put` waits for a matching `take`. `Executors.newCachedThreadPool` uses it to hand each task straight to a thread.',
    },
  ],
  interview: {
    whenToMention:
      'Bring up producer–consumer when work arrives faster than it can be done, or when two parts of a design run at different speeds: order intake and fulfilment, a notification service sending emails, a logger writing to disk. Say the queue’s capacity, what producers do when it is full, and how consumers stop.',
    sayItLikeThis: [
      "Taking orders and making drinks run at different speeds, so I'll put a bounded `BlockingQueue` between them: the till calls `put`, and the baristas call `take`.",
      'The queue is bounded, so if the baristas fall behind, `put` makes the till wait. That backpressure keeps memory flat in the rush.',
      'To shut down, the till puts one poison pill per barista behind the last order, so every order already placed still gets made.',
    ],
    followUps: [
      {
        q: 'What should a producer do when the queue is full?',
        a: 'It depends on the caller. A background job can wait in `put`; a customer-facing request should use `offer` with a timeout and answer "busy, try later" instead of hanging. Dropping work silently is almost never right.',
      },
      {
        q: 'How do you stop the consumers?',
        a: 'Put one poison pill per consumer after the last real item, so each consumer finishes the work in front of it and then exits. Interrupting them also stops them, but anything still in the queue is left behind.',
      },
      {
        q: 'Why not just use an executor?',
        a: 'Often you should: an `ExecutorService` is a work queue plus worker threads. Write your own consumers when they keep state between items, such as batching orders for one printer, or when the items are data rather than tasks.',
      },
    ],
    redFlags: [
      'An unbounded queue between a fast producer and a slow consumer, with no plan for the rush.',
      'Consumers that poll in a loop with `Thread.sleep` instead of waiting in `take`.',
      'Consumers that stop as soon as the queue is empty, which quits during a quiet minute.',
      'Catching `InterruptedException` and carrying on as if nothing happened.',
    ],
  },
  mistakes: [
    'Calling `add` on a bounded queue. When it is full, `add` throws `IllegalStateException`; use `put` to wait or `offer` to get `false` back.',
    'Putting in one poison pill for several consumers. The first consumer stops, and the others wait forever.',
    'Treating an empty queue as the end of the work. It may only be a lull, so send a pill instead.',
    'Leaving the queue unbounded "to be safe". That only moves the problem: the backlog grows in memory until the program runs out.',
    'Writing `if` instead of `while` around `wait()` in a hand-rolled version. A thread can wake while its condition is still false.',
  ],
  quiz: [
    {
      kind: 'predictOutput',
      id: 'prc-q1',
      prompt: 'The counter below has room for two orders, and no barista is taking any. What does the program print?',
      snippetId: 'producer-consumer-offer',
      distractors: ['true\ntrue\ntrue\nlatte\ntrue\n[mocha, tea, tea]', 'true\ntrue\nfalse\nmocha\ntrue\n[latte, tea]', 'true\ntrue\nfalse\nlatte\nfalse\n[mocha]'],
      distractorWhy: [
        'The queue holds at most two orders. With the latte and the mocha on it, the first `offer("tea")` finds no room and returns false instead of adding a third.',
        'A queue is first in, first out. `poll()` removes the oldest order, the latte, not the newest.',
        '`poll()` took the latte off and freed a space, so the second `offer("tea")` succeeds.',
      ],
      why: 'Two offers fill the counter, so the third returns false at once instead of waiting. `poll()` removes the oldest order, the latte, which frees a space, and the second `offer("tea")` takes it.',
    },
    {
      kind: 'single',
      id: 'prc-q2',
      prompt: 'The counter is an `ArrayBlockingQueue` with five spaces, all taken, and the till calls `counter.put(order)`. What happens?',
      options: [
        {
          text: 'The till waits until a barista takes an order, and then the new order goes on the counter.',
          correct: true,
          why: '`put` blocks while the queue is full. That waiting is backpressure: the till slows to the baristas’ pace.',
        },
        { text: '`put` throws an `IllegalStateException` because the queue is full.', correct: false, why: 'That is `add`. `put` never throws for a full queue; it waits.' },
        { text: '`put` returns false, and the order is dropped.', correct: false, why: 'That is `offer`. `put` returns nothing and simply waits until there is room.' },
        { text: 'The queue grows to six spaces to fit the order.', correct: false, why: 'An `ArrayBlockingQueue` never grows. Its capacity is fixed when it is created.' },
      ],
    },
    {
      kind: 'single',
      id: 'prc-q3',
      prompt: 'Two baristas take orders from one counter. How should the till end the shift so that both stop, and every order already placed is still made?',
      options: [
        { text: 'Put two poison pills on the counter after the last order.', correct: true, why: 'Each barista stops at the first pill it takes, and both pills wait behind every real order.' },
        { text: 'Put one poison pill on the counter after the last order.', correct: false, why: 'The barista that takes it stops, and the other one waits in `take()` forever.' },
        { text: 'Interrupt both barista threads.', correct: false, why: 'They stop, but whatever is still on the counter is left unmade.' },
        { text: 'Have each barista stop as soon as the counter is empty.', correct: false, why: 'An empty counter may only be a quiet minute, so a barista could go home while orders are still coming.' },
      ],
    },
    {
      kind: 'multi',
      id: 'prc-q4',
      prompt: 'The baristas sometimes fall behind at rush hour. Which designs push back on the till instead of letting orders pile up?',
      options: [
        { text: '`put` on an `ArrayBlockingQueue` with 10 spaces', correct: true, why: 'When all 10 spaces are taken, `put` waits until a barista frees one.' },
        {
          text: '`offer(order, 2, TimeUnit.SECONDS)` on the same queue, telling the customer to try later when it returns false',
          correct: true,
          why: 'It waits up to two seconds and then gives up, so the app can answer instead of hanging.',
        },
        { text: '`add` on a `new LinkedBlockingQueue<>()`', correct: false, why: 'With no capacity given, it holds up to `Integer.MAX_VALUE` orders, so it never pushes back and the backlog just grows.' },
        {
          text: '`Executors.newFixedThreadPool(2)`, with each order submitted as a task',
          correct: false,
          why: 'Its work queue is an unbounded `LinkedBlockingQueue`, so submitting never waits, however far behind the two threads are.',
        },
      ],
    },
    {
      kind: 'single',
      id: 'prc-q5',
      prompt: 'The ticket rail did its own `synchronized`, `wait()` and `notifyAll()`. What does an `ArrayBlockingQueue` take off your hands?',
      options: [
        {
          text: 'The lock, the waiting loops for full and empty, and the wake-up calls, all inside `put` and `take`.',
          correct: true,
          why: 'It keeps one lock and two conditions, not full and not empty, so producers and consumers never write that code themselves.',
        },
        { text: 'Nothing: you still lock the queue before every `put` and `take`.', correct: false, why: 'The queue is already thread-safe. Locking it from outside adds nothing for a single `put` or `take`.' },
        { text: 'It makes the orders inside it immutable.', correct: false, why: 'It only hands them over safely. Changing an order after putting it on the queue is still a bug.' },
        { text: 'It stops the consumers when the producers finish.', correct: false, why: 'The queue cannot know the work is over. That is what the poison pill is for.' },
      ],
    },
  ],
  takeaways: [
    'Producer–consumer puts a `BlockingQueue` between threads that run at different speeds: producers `put`, consumers `take`, and neither knows the other.',
    'Bound the queue. When consumers fall behind, `put` makes producers wait, which is backpressure; `offer` with a timeout lets them give up instead.',
    'Stop consumers with one poison pill each, placed after the last real item, so nothing already queued is lost.',
  ],
  deeper: [
    {
      title: 'several producers and consumers',
      blocks: [
        {
          kind: 'prose',
          md: 'Any number of threads can share one queue. Each `take` hands an item to exactly one consumer, so two baristas never make the same order, but drinks no longer finish in the order they were placed. Put in one pill per consumer. If several producers can close, let the last one to finish put the pills, which a [coordination tool](/learn/m9/coordination-tools) such as a latch can arrange.',
        },
      ],
    },
    {
      title: 'thread safety',
      blocks: [
        {
          kind: 'prose',
          md: 'The queue is the only object both sides touch, and it is [[thread-safe]]. It also hands objects over safely: everything a producer did before `put` is visible to the consumer after the matching `take`. So an order can be a plain object with no locks of its own, as long as the till stops changing it once it is on the queue.',
        },
      ],
    },
    {
      title: 'modern Java: Flow and virtual threads',
      blocks: [
        {
          kind: 'prose',
          md: 'Since Java 9, `java.util.concurrent.Flow` defines publishers and subscribers with backpressure built in: a subscriber calls `request(n)` to say how many more items it can take. `SubmissionPublisher` is a ready-made publisher with a bounded buffer, and its `submit` waits when a subscriber falls behind, just like `put`.',
        },
        {
          kind: 'callout',
          tone: 'javaNote',
          md: 'Java 21 adds [[virtual-thread|virtual threads]], which make a thread blocked in `put` or `take` cheap, so one virtual thread per consumer is fine. The queue still decides how much work may wait.',
        },
      ],
    },
    {
      title: 'the classic form: wait and notify by hand',
      blocks: [
        {
          kind: 'prose',
          md: 'Before Java 5 there was no `java.util.concurrent`, and every handoff was written like the ticket rail. A bounded version needs two waits on one lock, the till while the rail is full and the barista while it is empty, so it must call `notifyAll()`: plain `notify()` wakes one thread, which may be another till when a barista was needed. Interviewers sometimes ask you to write one, so practice it once, then use a `BlockingQueue` everywhere else.',
        },
        { kind: 'code', files: unitFiles(`${U}/before-changed`, { only: ['Till.java', 'Barista.java'] }), runnable: false, caption: 'The capped rail from Before and after: two wait loops and two notifyAll calls on one lock.' },
        {
          kind: 'callout',
          tone: 'simplification',
          md: 'The animation draws the counter as a belt whose orders slide toward Sam. An `ArrayBlockingQueue` keeps its items in a circular array and moves nothing; only the indexes of the head and the tail change.',
        },
      ],
    },
  ],
  flashcards: [
    { front: 'What is the producer–consumer pattern?', back: 'Producer threads put work into a shared queue and consumer threads take it out, so each side runs at its own pace.' },
    { front: 'What do put and take do on a BlockingQueue?', back: 'put adds an item and waits while the queue is full; take removes the oldest item and waits while it is empty.' },
    { front: 'What is backpressure?', back: 'A full queue slowing its producers down, so a slow consumer sets the pace instead of letting work pile up.' },
    { front: 'What is a poison pill?', back: 'A special item put on the queue last that tells a consumer to stop. It waits behind every real item, so nothing queued is skipped.' },
    { front: 'Two consumers share one queue. How many poison pills?', back: 'Two. Each consumer takes one pill and stops.' },
    { front: 'offer versus put on a full queue?', back: 'offer returns false at once, or after its timeout; put waits until there is room.' },
    { front: 'Why loop with while around wait()?', back: 'A thread can wake while its condition is still false, so it must check again before it goes on.' },
    { front: 'Name a producer–consumer in the Java standard library.', back: 'ThreadPoolExecutor: submitting puts tasks on its BlockingQueue work queue, and worker threads take them off.' },
  ],
  glossaryTerms: [
    'producer-consumer',
    'blocking-queue',
    'backpressure',
    'poison-pill',
    'wait-notify',
    'thread',
    'concurrency',
    'thread-safe',
    'synchronized-keyword',
    'reentrant-lock',
    'condition-variable',
    'executor-service',
    'virtual-thread',
  ],
  related: ['concurrent-collections', 'threads-executors', 'coordination-tools', 'object-pool', 'command', 'completable-future'],
};

export default producerConsumerLesson;
