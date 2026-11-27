import type { Problem, SequenceSpec, UmlDiagram } from '../../types';
import { unitFiles } from '../../java';
import { demoOutput, pickFiles, problemPart } from '../helpers';

const EXT = 'problems/in-process-event-bus';

/** The bus, its subscriptions and lanes, and the given events, one stage per part. Members a later part adds carry `since`. */
const diagram: UmlDiagram = {
  classes: [
    {
      id: 'subscriber',
      name: 'Subscriber',
      typeParams: 'E',
      kind: 'class',
      x: 2,
      y: 2,
      fields: [
        { visibility: '-', name: 'name', type: 'String', isFinal: true },
        { visibility: '-', name: 'type', type: 'Class<E>', isFinal: true },
        { visibility: '-', name: 'handler', type: 'Consumer<? super E>', isFinal: true },
        { visibility: '-', name: 'lane', type: 'Lane', isFinal: true, since: 1 },
        { visibility: '-', name: 'active', type: 'boolean' },
      ],
      methods: [
        { visibility: '~', name: 'wants', params: 'event: Object', returns: 'boolean' },
        { visibility: '~', name: 'deliver', params: 'event: Object', returns: 'void' },
        { visibility: '~', name: 'deactivate', params: '', returns: 'void' },
      ],
    },
    {
      id: 'bus',
      name: 'EventBus',
      kind: 'class',
      x: 60,
      y: 2,
      fields: [
        { visibility: '-', name: 'executor', type: 'Executor', isFinal: true, since: 1 },
        { visibility: '-', name: 'retryPolicy', type: 'RetryPolicy', isFinal: true, since: 2 },
        { visibility: '-', name: 'subscribers', type: 'List<Subscriber<?>>', isFinal: true },
        { visibility: '-', name: 'deadLetters', type: 'List<DeadLetter>', isFinal: true, since: 2 },
      ],
      methods: [
        { visibility: '+', name: 'subscribe', params: 'name, type, handler', returns: 'Subscription' },
        { visibility: '+', name: 'publish', params: 'event: Object', returns: 'void' },
        { visibility: '+', name: 'deadLetters', params: '', returns: 'List<DeadLetter>', since: 2 },
      ],
    },
    {
      id: 'subscription',
      name: 'Subscription',
      kind: 'interface',
      x: 124,
      y: 2,
      fields: [],
      methods: [{ visibility: '+', name: 'cancel', params: '', returns: 'void', isAbstract: true }],
    },
    {
      id: 'dead',
      name: 'DeadLetter',
      kind: 'record',
      x: 124,
      y: 22,
      fields: [
        { visibility: '-', name: 'event', type: 'Object', isFinal: true },
        { visibility: '-', name: 'subscriber', type: 'String', isFinal: true },
        { visibility: '-', name: 'attempts', type: 'int', isFinal: true },
        { visibility: '-', name: 'lastFailure', type: 'RuntimeException', isFinal: true },
      ],
      methods: [],
    },
    {
      id: 'lane',
      name: 'Lane',
      kind: 'class',
      x: 6,
      y: 40,
      fields: [
        { visibility: '-', name: 'executor', type: 'Executor', isFinal: true },
        { visibility: '-', name: 'waiting', type: 'Queue<Runnable>', isFinal: true },
        { visibility: '-', name: 'scheduled', type: 'boolean' },
      ],
      methods: [
        { visibility: '~', name: 'submit', params: 'delivery: Runnable', returns: 'void' },
        { visibility: '-', name: 'drain', params: '', returns: 'void' },
      ],
    },
    {
      id: 'executor',
      name: 'Executor',
      kind: 'interface',
      x: 6,
      y: 70,
      fields: [],
      methods: [{ visibility: '+', name: 'execute', params: 'task: Runnable', returns: 'void', isAbstract: true }],
    },
    {
      id: 'retry',
      name: 'RetryPolicy',
      kind: 'interface',
      x: 64,
      y: 40,
      fields: [],
      methods: [
        { visibility: '+', name: 'shouldRetry', params: 'failedAttempts, failure', returns: 'boolean', isAbstract: true },
        { visibility: '+', name: 'upTo', params: 'maxAttempts: int', returns: 'RetryPolicy', isStatic: true },
        { visibility: '+', name: 'never', params: '', returns: 'RetryPolicy', isStatic: true },
      ],
    },
    {
      id: 'orderEvent',
      name: 'OrderEvent',
      kind: 'interface',
      x: 124,
      y: 64,
      fields: [],
      methods: [{ visibility: '+', name: 'orderId', params: '', returns: 'String', isAbstract: true }],
    },
    {
      id: 'placed',
      name: 'OrderPlaced',
      kind: 'record',
      x: 104,
      y: 88,
      fields: [
        { visibility: '-', name: 'orderId', type: 'String', isFinal: true },
        { visibility: '-', name: 'totalCents', type: 'long', isFinal: true },
      ],
      methods: [],
    },
    {
      id: 'failed',
      name: 'PaymentFailed',
      kind: 'record',
      x: 142,
      y: 88,
      fields: [
        { visibility: '-', name: 'orderId', type: 'String', isFinal: true },
        { visibility: '-', name: 'reason', type: 'String', isFinal: true },
      ],
      methods: [],
    },
  ],
  relations: [
    { id: 'r-subscribers', from: 'bus', to: 'subscriber', kind: 'aggregation', label: 'subscribers', toMultiplicity: '0..*', field: 'subscribers' },
    { id: 'r-subscription', from: 'bus', to: 'subscription', kind: 'dependency', label: 'returns' },
    { id: 'r-placed', from: 'placed', to: 'orderEvent', kind: 'realization' },
    { id: 'r-failed', from: 'failed', to: 'orderEvent', kind: 'realization' },
    { id: 'r-lane', from: 'subscriber', to: 'lane', kind: 'association', navigable: true, label: 'lane', toMultiplicity: '1', field: 'lane' },
    { id: 'r-executor', from: 'lane', to: 'executor', kind: 'association', navigable: true, label: 'executor', toMultiplicity: '1', field: 'executor' },
    { id: 'r-retry', from: 'bus', to: 'retry', kind: 'association', navigable: true, label: 'retryPolicy', toMultiplicity: '1', field: 'retryPolicy' },
    { id: 'r-dead', from: 'bus', to: 'dead', kind: 'aggregation', label: 'deadLetters', toMultiplicity: '0..*', field: 'deadLetters' },
  ],
  stages: [
    {
      caption: 'Part 1: the bus keeps typed subscriptions and hands each event to the ones that want it. It never names an event class.',
      add: ['subscriber', 'bus', 'subscription', 'orderEvent', 'placed', 'failed', 'r-subscribers', 'r-subscription', 'r-placed', 'r-failed'],
      focus: ['bus', 'subscriber'],
    },
    {
      caption: 'Part 2: each subscriber gets a Lane, a serial executor over the injected Executor, so its events stay in order.',
      add: ['lane', 'executor', 'r-lane', 'r-executor'],
      focus: ['lane'],
    },
    {
      caption: 'Part 3: an injected RetryPolicy decides on retries, and deliveries that keep failing become DeadLetters.',
      add: ['retry', 'dead', 'r-retry', 'r-dead'],
      focus: ['retry', 'dead'],
    },
  ],
};

/** One publish on a pool, with a delivery that keeps failing, as the final solution runs it. */
const publishSequence: SequenceSpec = {
  participants: [
    { id: 'checkout', label: 'checkout', kind: 'actor' },
    { id: 'bus', label: 'bus: EventBus' },
    { id: 'lane', label: "mailer's lane: Lane" },
    { id: 'pool', label: 'pool: Executor' },
    { id: 'mailer', label: 'mailer handler' },
  ],
  messages: [
    {
      from: 'checkout',
      to: 'bus',
      label: 'publish(OrderPlaced A-17)',
      kind: 'sync',
      caption: 'Checkout publishes and moves on. It never learns who is listening.',
    },
    {
      from: 'bus',
      to: 'lane',
      label: 'submit(delivery)',
      kind: 'sync',
      caption: "For every active subscriber whose type matches, the bus queues one delivery in that subscriber's own lane.",
    },
    {
      from: 'lane',
      to: 'pool',
      label: 'execute(drain)',
      kind: 'async',
      caption: "The mailer's lane was idle, so it hands one drain task to the shared executor, outside its own lock.",
    },
    { from: 'bus', to: 'checkout', label: '', kind: 'return', caption: 'publish returns at once; the handlers run later, on the pool.' },
    {
      from: 'pool',
      to: 'lane',
      label: 'drain()',
      kind: 'sync',
      caption: "A pool thread runs the lane: the mailer's deliveries, one at a time, oldest first.",
    },
    {
      from: 'lane',
      to: 'bus',
      label: 'deliver(mailer, A-17)',
      kind: 'sync',
      caption: "The queued delivery runs the bus's deliver method, which first checks that the mailer has not cancelled.",
    },
    {
      from: 'bus',
      to: 'mailer',
      label: 'accept(A-17)',
      kind: 'sync',
      caption: 'Attempt 1 throws: the mail server is down. The retry policy allows another try, right here in the lane.',
    },
    {
      from: 'bus',
      to: 'mailer',
      label: 'accept(A-17)',
      kind: 'sync',
      caption: 'Attempt 2 throws too, and upTo(2) gives up. The bus adds a DeadLetter with the event, "mailer", 2 attempts and the last exception.',
    },
    {
      from: 'bus',
      to: 'lane',
      label: '',
      kind: 'return',
      caption: "The lane moves on to the mailer's next event. Inventory's lane was never held up by any of this.",
    },
  ],
};

const parts = [
  problemPart('in-process-event-bus', 1, diagram, {
    requirement: 'Part 1: publishers post events and subscribers receive the ones they asked for, by type, on the publisher\'s thread.',
    brief: `Build \`EventBus\` in \`eventbus.bus\`. \`Subscription\` is given, and so are the events \`OrderEvent\`, \`OrderPlaced\` and \`PaymentFailed\` in \`eventbus.events\`. The tests call:

- \`<E> Subscription subscribe(String name, Class<E> type, Consumer<? super E> handler)\`. The handler receives every event of that type or any subtype: a subscriber to \`OrderEvent\` gets both \`OrderPlaced\` and \`PaymentFailed\`, and one to \`Object\` gets everything. Null arguments throw \`NullPointerException\`.
- \`void publish(Object event)\` hands the event to every subscriber that wants it, in the order they subscribed, before returning. A null event throws \`NullPointerException\`, and an event nobody wants is simply dropped.
- \`Subscription.cancel()\` stops the deliveries for good. A subscription cancelled by an earlier handler during a publish does not receive that event, and cancelling twice does nothing.
- A handler that throws must not stop the subscribers after it. For now the exception is dropped; part 3 decides what happens to failures.
- A handler may subscribe or cancel while an event is being published, and a subscriber added during a publish receives only later events.

The \`Class<E>\` argument is a [[type token]]: it keeps the event type at run time, so the bus can test each event with \`type.isInstance\` and hand it over with \`type.cast\`, with no unchecked casts. A design check makes sure no class in \`eventbus.bus\` names an event class.`,
    hints: [
      'Keep one small object per subscription: its name, its `Class<E>`, its handler and whether it is still active. A `CopyOnWriteArrayList` of them keeps subscription order and lets handlers subscribe or cancel while `publish` is looping.',
      'A subscriber wants an event when it is active and `type.isInstance(event)`. Delivering is `handler.accept(type.cast(event))`.',
      'Return a lambda as the `Subscription`: it marks the subscriber inactive, then removes it from the list. Wrap each delivery in a try that catches `RuntimeException`.',
    ],
    solutionNotes:
      'Each subscription is a small `Subscriber<E>` holding a `Class<E>` type token, so `isInstance` picks the events it wants and `cast` delivers them with full type safety, subtypes included. The list is a `CopyOnWriteArrayList`: `publish` loops over a snapshot, so handlers can subscribe and cancel mid-publish, and an active flag makes a cancel take effect at once. The bus is the only object that publishers and subscribers know.',
    openFirst: 'eventbus/bus/EventBus.java',
  }),
  problemPart('in-process-event-bus', 2, diagram, {
    requirement: 'Part 2: publishers must not wait for slow subscribers, but each subscriber still needs its events in order.',
    brief: `Replace the constructor with \`EventBus(Executor executor)\`: deliveries now run on that executor, and \`publish\` returns without waiting for them.

- Each subscriber has its own lane: its deliveries run one at a time, in the order \`publish\` queued them. Different subscribers' lanes run independently, so a slow subscriber never holds up another.
- A subscription cancelled before its delivery runs gets nothing more, not even events already queued for it.
- A handler that throws still receives its subscriber's next event.
- An event published from inside a handler reaches each subscriber after the events queued before it.
- On a [[direct executor]], \`Runnable::run\`, the bus works exactly as in part 1.

Build the lane as a small [[serial executor]] over the shared executor: a queue of deliveries and a flag saying whether a drain task is already on the executor. The ordering tests use an executor that the test drives and that runs the newest task first, so only a real lane keeps the events in order, and the racing tests use a real pool. A design check bans \`Thread\`, \`Executors\` and the standard thread pools inside \`eventbus.bus\`: the executor comes in from outside.`,
    hints: [
      'If publish handed each delivery straight to the executor, a pool would run two events for one subscriber at once, in any order. Something must hold a subscriber\'s later events back until its earlier one is done.',
      'A lane needs a queue and a `scheduled` flag, both guarded by the lane\'s lock. `submit` adds to the queue and, if the lane was idle, calls `executor.execute(this::drain)` after releasing the lock.',
      '`drain` loops: under the lock, poll the next delivery, or clear `scheduled` and return when there is none; outside the lock, run it. Check that the subscriber is still active when each delivery runs, not when it was queued.',
    ],
    solutionNotes:
      "Each subscriber gets a `Lane`, a tiny serial executor: a queue plus a `scheduled` flag under the lane's lock, and one drain task on the shared executor while there is work. `publish` only queues, so it never waits, and the lane runs one delivery at a time, so a subscriber's events stay in order while other lanes use other threads. The handler runs outside the lane's lock, so it can publish, even to its own lane, without deadlocking.",
    openFirst: 'eventbus/bus/EventBus.java',
  }),
  problemPart('in-process-event-bus', 3, diagram, {
    requirement: 'Part 3: failed deliveries should be retried, and the ones that keep failing kept for someone to look at.',
    brief: `Replace the constructor with \`EventBus(Executor executor, RetryPolicy retryPolicy)\`, and add \`List<DeadLetter> deadLetters()\`. \`RetryPolicy\`, with \`upTo(n)\` and \`never()\`, and the record \`DeadLetter(event, subscriber, attempts, lastFailure)\` are given.

- When a handler throws, ask \`retryPolicy.shouldRetry(failedAttempts, failure)\`. While it says yes, try the same delivery again at once, in the same lane, so the subscriber's next event waits for the retries.
- When the policy says no, add a [[dead letter]] with the event, the subscriber's name, the number of attempts and the last exception, and move on to the subscriber's next event.
- A retry repeats the delivery for the failing subscriber alone. A subscriber that cancels stops being retried and leaves no dead letter.
- \`deadLetters()\` returns an unmodifiable snapshot, oldest first. Lanes add dead letters from many threads at once, so none may be lost.

The stress tests run four failing subscribers on a pool of four threads and expect every dead letter, and they expect one subscriber's dead letters in the order its events were published.`,
    hints: [
      'The retry loop belongs inside the delivery the lane runs: a `for` loop over attempts, so the lane cannot start the next event until the loop ends.',
      'Count attempts from 1. Catch `RuntimeException`, ask the policy with the number of failed attempts so far, and either loop again or record the dead letter and return.',
      'Keep the dead letters in a `CopyOnWriteArrayList`: lanes add to it from any thread, and `deadLetters()` returns `List.copyOf(...)`. Loop only while the subscriber is still active.',
    ],
    solutionNotes:
      "Retries live inside the delivery the lane runs, so they finish before the subscriber's next event, and the order each subscriber sees never changes. When the injected `RetryPolicy` gives up, the event, the subscriber's name, the attempt count and the last failure become a `DeadLetter` in a `CopyOnWriteArrayList`, which lanes can append to from any thread. A failure stays the failing subscriber's business: nobody else is retried or delayed.",
    openFirst: 'eventbus/bus/EventBus.java',
  }),
];

const solution = parts[parts.length - 1]!.solution;

const problem: Problem = {
  id: 'in-process-event-bus',
  number: 45,
  title: 'In-process event bus',
  tier: 3,
  flagship: false,
  styles: ['CD'],
  minutes: 60,
  prompt: 'Parts of our application should react to events, such as a placed order, without calling each other directly. Design an in-process event bus.',
  askTheInterviewer: [
    {
      q: 'How does a subscriber say which events it wants?',
      answer: 'By event type. A subscriber to a general type, such as every order event, gets each kind of order event.',
      importance: 'mustAsk',
      why: 'It makes the subscription a `Class<E>` [[type token]] tested with `isInstance`, so subtypes match too.',
    },
    {
      q: 'Should publish wait for the subscribers to finish?',
      answer: "At first, yes: everything runs on the publisher's thread. Later, no: publish must return at once.",
      importance: 'mustAsk',
      why: 'Part 1 is synchronous and part 2 moves deliveries onto an executor, so the design should not hard-wire either.',
    },
    {
      q: 'Does a subscriber need its events in order?',
      answer: 'Yes. Each subscriber sees events in the order they were published, but different subscribers may run at the same time.',
      importance: 'mustAsk',
      why: 'Per-subscriber order with cross-subscriber parallelism is exactly what a lane per subscriber gives.',
    },
    {
      q: 'What happens when a handler throws?',
      answer: 'It must never affect other subscribers. Later, retry it a few times and keep the ones that still fail.',
      importance: 'mustAsk',
      why: 'It isolates each delivery in part 1, and becomes the retry policy and the dead-letter list in part 3.',
    },
    {
      q: 'Can subscribers come and go while events are flowing?',
      answer: 'Yes. Once a subscription is cancelled it gets nothing more, not even events already queued for it.',
      importance: 'useful',
      why: 'It calls for a list that is safe to change mid-publish, and an active flag checked when each delivery runs.',
    },
    {
      q: 'Who provides the threads for asynchronous delivery?',
      answer: 'The application has a pool. Use it.',
      importance: 'useful',
      why: 'An injected `Executor` lets the application choose the threads, and lets tests pass an executor they control.',
    },
    {
      q: 'How busy is it, and how fast are the handlers?',
      answer: 'Hundreds of events a second, and some handlers call slow services.',
      importance: 'useful',
      why: 'A slow handler must not hold up the others, which rules out one queue or one lock for the whole bus.',
    },
    {
      q: 'If one subscriber fails, should the event be retried for everyone?',
      answer: 'No, only for the subscriber that failed.',
      importance: 'useful',
      why: 'Retries belong to the failing subscriber\'s lane, so the others never see the event twice.',
    },
    {
      q: 'Can a handler publish events itself?',
      answer: 'Yes, that happens all the time.',
      importance: 'useful',
      why: 'No lock may be held while a handler runs, or a handler that publishes to its own lane would deadlock.',
    },
    {
      q: 'Do events need to survive a restart?',
      answer: 'No. Everything lives in one process.',
      importance: 'useful',
      why: 'Subscriptions, lanes and dead letters can live in memory, with no queue server or storage.',
    },
    {
      q: 'What format should events be serialized in?',
      answer: 'They never leave the process.',
      importance: 'irrelevant',
      why: 'In-process events are plain Java objects, so serialization never comes up.',
    },
    {
      q: 'Which logging library do we use?',
      answer: 'Whichever you like.',
      importance: 'irrelevant',
      why: 'Logging is a subscriber like any other; the bus does not depend on it.',
    },
  ],
  parts,
  walkthrough: {
    requirements: {
      functional: [
        'Deliver each published event to every active subscriber of its type or a supertype.',
        'Let subscribers cancel at any time, after which they receive nothing more.',
        'Deliver asynchronously on an injected executor, in publish order for each subscriber.',
        'Retry failed deliveries by a policy, and keep the ones that still fail as dead letters.',
      ],
      nonFunctional: [
        'Thread-safe for publishers and subscribers on any thread, including handlers that publish or cancel.',
        'A slow or failing subscriber never holds up another subscriber, or the publisher.',
        'Type-safe without unchecked casts: each subscription keeps its type as a `Class` object.',
      ],
      outOfScope: [
        'Events that survive a restart, or travel to another process.',
        'Delayed retries with backoff; retries happen at once.',
        'Priorities between subscribers or between events.',
      ],
    },
    useCases: [
      'Checkout publishes OrderPlaced, and inventory, the mailer and the audit log each react, without checkout knowing any of them.',
      'The mailer is slow, but inventory still reserves stock right away.',
      "The mail server is down, so the mailer's deliveries are retried and then kept as dead letters for an operator.",
      'A test runs the bus on a direct executor, so every handler has run by the time publish returns.',
    ],
    api: [
      {
        signature: 'EventBus(Executor executor, RetryPolicy retryPolicy)',
        description: 'Builds a bus that delivers on the executor and retries by the policy. Throws NullPointerException if either is missing.',
      },
      {
        signature: '<E> Subscription subscribe(String name, Class<E> type, Consumer<? super E> handler)',
        description: 'Delivers every event of type E, or a subtype, to the handler, in its own lane, until cancelled.',
      },
      {
        signature: 'void publish(Object event)',
        description: 'Queues the event for every subscriber that wants it, and returns at once.',
      },
      {
        signature: 'void cancel()',
        description: "Subscription's one method: stops the deliveries, including events already queued.",
      },
      {
        signature: 'List<DeadLetter> deadLetters()',
        description: 'Every delivery the retry policy gave up on, oldest first, as a snapshot.',
      },
      {
        signature: 'boolean shouldRetry(int failedAttempts, RuntimeException failure)',
        description: "RetryPolicy's one method: whether to try the delivery again.",
      },
    ],
    entities: [
      { name: 'EventBus', why: 'The mediator: it keeps the subscribers, queues each event in their lanes, and keeps the dead letters.' },
      { name: 'Subscriber', why: 'One subscription: a name, a type token, a handler, a lane and an active flag.' },
      { name: 'Lane', why: "A serial executor over the shared pool: one subscriber's deliveries, one at a time, in order." },
      { name: 'RetryPolicy', why: 'The variation point for retries: upTo(n) or never().' },
      { name: 'DeadLetter', why: 'A delivery that kept failing: the event, the subscriber, the attempts and the last failure.' },
      { name: 'OrderEvent', why: "The events' common type; subscribing to it gets every kind of order event." },
    ],
    diagram,
    patternsUsed: [
      {
        pattern: 'Observer',
        why: 'Subscribers register a handler for a type of event and are told about each one. The bus keeps the list, and a publisher never knows who is listening.',
      },
      {
        pattern: 'Mediator',
        why: 'The bus sits between every publisher and every subscriber: they talk only to it, never to each other, so adding a subscriber never touches a publisher and the rules for delivery live in one place.',
      },
      {
        pattern: 'Producer–Consumer',
        why: 'Publishers produce deliveries into each subscriber\'s lane, and pool threads consume them, so a fast publisher never waits for a slow subscriber.',
      },
      {
        pattern: 'Strategy',
        why: '`RetryPolicy` is a one-method interface injected into the bus, so "try three times" or "never retry" is a choice the caller makes, not code in the bus.',
      },
      {
        pattern: 'Dependency Injection',
        why: 'The executor and the retry policy come in through the constructor. Tests pass a direct executor, or one that runs the newest task first, and the application passes its pool.',
      },
    ],
    patternsNotUsed: [
      {
        pattern: 'Singleton',
        why: "A global bus would let every test's subscribers hear every other test's events, and no module could have a private bus. Create the bus at startup and inject it.",
      },
      {
        pattern: 'Chain of Responsibility',
        why: 'In a chain, one handler deals with a request and the rest never see it. Here every matching subscriber gets every event, and no subscriber can stop another from hearing it.',
      },
    ],
    sequence: publishSequence,
    solution,
    solutionNotes: {
      'eventbus/bus/EventBus.java:13': 'publish loops over a snapshot of this list, so a handler can subscribe or cancel mid-publish without breaking the loop.',
      'eventbus/bus/EventBus.java:14': 'Lanes add dead letters from many threads, and readers take snapshots, which is the case CopyOnWriteArrayList is built for.',
      'eventbus/bus/EventBus.java:23': 'Every subscriber gets a lane of its own on the shared executor.',
      'eventbus/bus/EventBus.java:36': 'publish only queues: it never runs a handler and never waits for one.',
      'eventbus/bus/EventBus.java:48': 'The loop checks the subscription before every attempt, so a cancel stops new deliveries and retries alike.',
      'eventbus/bus/EventBus.java:53': 'The injected policy decides, from the number of failed attempts and the exception.',
      'eventbus/bus/EventBus.java:54': 'A dead letter keeps everything an operator needs: the event, who failed, how often and why.',
      'eventbus/bus/Lane.java:21': "Starting a drain is a check-then-act, so it happens under the lane's lock: exactly one drain per lane is ever on the executor.",
      'eventbus/bus/Lane.java:27': 'The executor is called after the lock is released, so a direct executor can run the whole drain right here.',
      'eventbus/bus/Lane.java:42': "The handler runs outside the lane's lock, an open call, so it can publish to its own lane without deadlocking.",
      'eventbus/bus/Subscriber.java:40': "The type token's cast is checked at run time, so the bus needs no unchecked cast anywhere.",
      'eventbus/Main.java:85': 'shutdown lets the queued deliveries finish, so every retry and dead letter is in place before the demo prints them.',
    },
    demoOutput: demoOutput('in-process-event-bus-p3'),
    concurrency: `**What is shared.** The subscriber list, each lane's queue and its scheduled flag, and the dead-letter list. Publishers on any thread read the list and add to lanes, pool threads drain the lanes, and handlers may subscribe, cancel or publish while all of that happens. Inside each lane sits a [[check-then-act]]: is a drain already on the executor? if not, start one.

**What guards it.** The subscriber list is a \`CopyOnWriteArrayList\`: \`publish\` loops over a snapshot, so subscribing during a publish cannot break the loop, and a volatile active flag makes a cancel visible to the next delivery at once. Each lane guards its queue and its flag with its own lock, so exactly one drain per lane is ever on the executor, and the handler runs after that lock is released, an [[open call]]. The dead letters go into another \`CopyOnWriteArrayList\`, since lanes append to it from many threads and readers want snapshots.

**Why a lane per subscriber.** One lock or one queue for the whole bus would keep order, but a slow mailer would then delay inventory, and the racing test checks that it does not. A lane per subscriber keeps each subscriber's order while lanes share the pool's threads; the price is that a lane drains its whole queue on one thread, so a very busy subscriber can keep a thread to itself. Handing the lane back to the executor after each event would share threads more fairly, but then the executor must outlive every lane.

**What the tests use.** Ordering tests run on an executor the test drives, which runs the newest task first, so a bus without lanes delivers out of order on every run. Races use a real pool of daemon threads that each test shuts down.`,
    edgeCases: [
      'An event nobody subscribed to is dropped quietly.',
      'A subscriber to Object receives every event, plain strings included.',
      'A subscriber cancelled while its events are queued receives none of them.',
      'A handler that publishes: the new event joins each lane behind the events already queued there.',
      "A retry policy that always says yes would keep one subscriber's lane busy for good; upTo(n) caps the attempts.",
      'A subscriber that cancels during a failing delivery is not retried and leaves no dead letter.',
    ],
    testsExplained: [
      {
        test: 'events reach a subscriber in the order they were published, even when the executor runs newer tasks first',
        proves: 'Order comes from the lane, not from luck. The test executor runs the newest task first, so a bus that hands each delivery straight to the executor delivers backwards on every run.',
      },
      {
        test: 'a slow subscriber never holds up another subscriber',
        proves: 'Lanes are per subscriber. The test holds one handler at a gate on a pool of two threads, and the other subscriber must still get the event.',
      },
      {
        test: "four threads publish two hundred events each: every subscriber gets each event once, and each publisher's events in order",
        proves: "Under real contention no delivery is lost or doubled, and each publisher's events keep their order in every lane.",
      },
      {
        test: 'a cancelled subscriber gets none of the events still queued for it',
        proves: 'The active check happens when a delivery runs, not when it is queued.',
      },
      {
        test: "retries finish before the subscriber's next event is delivered",
        proves: "Retrying inside the lane keeps the subscriber's order: the first event's three attempts all come before the second event.",
      },
      {
        test: 'subscribers failing on four threads at once all reach the dead-letter list',
        proves: 'The dead-letter list is safe to append to from many lanes at once; a plain ArrayList loses some of them.',
      },
      {
        test: 'a delivery that keeps failing becomes a dead letter with its event, subscriber, attempts and last failure',
        proves: 'Giving up keeps everything an operator needs to understand the failure, and to replay it.',
      },
      {
        test: 'No class in eventbus.bus starts threads or builds executors: the executor is injected',
        proves: 'An ArchUnit rule keeps the threads the caller\'s choice, which is what lets the tests drive the executor.',
      },
    ],
    extensions: [
      {
        whatIf: 'What if an operator wants to replay dead letters once the failing service is back?',
        change:
          "Add `replayDeadLetters(subscriberName)`: take that subscriber's dead letters off the list and queue each event again in that subscriber's lane alone, oldest first, so nobody else hears it twice. A replay that fails again simply becomes a new dead letter. Replaying in order matters for events about the same order, and the lane keeps that order for free.",
        before: pickFiles(solution, ['eventbus/bus/EventBus.java', 'eventbus/Main.java']),
        after: unitFiles(`${EXT}/ext-replay-dead-letters`, { only: ['EventBus.java', 'Main.java'] }),
      },
      {
        whatIf: 'What if a subscriber wants only some events of a type, such as orders of $100 or more?',
        change:
          'Add an overload, `subscribe(name, type, filter, handler)`, taking a `Predicate<? super E>`, and keep the filter in `Subscriber`, where `wants` applies it after the type check. Filtering at publish time means unwanted events never enter the lane, but the filter then runs on the publisher\'s thread, so it must be quick and thread-safe. The plain `subscribe` becomes the filtered one with a filter that accepts everything.',
        before: pickFiles(solution, ['eventbus/bus/Subscriber.java', 'eventbus/bus/EventBus.java', 'eventbus/Main.java']),
        after: unitFiles(`${EXT}/ext-filtered-subscriptions`, { only: ['Subscriber.java', 'EventBus.java', 'Main.java'] }),
      },
    ],
    complexity: [
      { operation: 'publish(event) with n subscribers', time: 'O(n) type checks, plus one queue add for each subscriber that wants it', space: 'O(1) per queued delivery' },
      { operation: 'subscribe or cancel with n subscribers', time: 'O(n): the copy-on-write list copies itself', space: 'O(n)' },
      { operation: 'one delivery', time: 'O(1) plus the handler, repeated at most as often as the policy allows', space: 'O(1)' },
      { operation: 'deadLetters() with d dead letters', time: 'O(d) for the copy', space: 'O(d)' },
    ],
    mistakes: [
      "Handing every delivery straight to the pool, so one subscriber's events run at the same time and out of order.",
      'One lock or one queue for the whole bus, so a slow subscriber delays every other one.',
      'Calling handlers while holding a lock, so a handler that publishes or blocks deadlocks or stalls the bus.',
      'Checking that a subscriber is active when its event is queued instead of when it runs, so a cancelled subscriber still gets queued events.',
      'Retrying by queuing the failed delivery again at the back of the lane, which lets the subscriber\'s next event overtake it.',
      "Casting events with an unchecked (E) cast instead of the type token's cast, so a mistake fails far from where it was made.",
    ],
    levelSignals: [
      {
        level: 'entry',
        signals: [
          'Typed subscriptions work, subtypes included, and a failing handler does not stop the others.',
          'Cancel works, and the bus never names an event class.',
        ],
      },
      {
        level: 'mid',
        signals: [
          'Deliveries run on an injected executor in a lane per subscriber, so order holds and a slow subscriber is isolated.',
          'Retries run inside the lane, and dead letters go into a thread-safe list.',
        ],
      },
      {
        level: 'senior',
        signals: [
          'Keeps handlers outside every lock, and explains why a handler can safely publish to its own lane.',
          'Tests ordering with a controllable executor instead of sleeps, and discusses lane fairness, replay and backoff.',
        ],
      },
    ],
  },
  followUps: [
    {
      q: 'Two publishers post events at the same moment. In what order does a subscriber see them?',
      a: "Each subscriber's lane holds deliveries in the order publish queued them, so a subscriber sees each publisher's events in that publisher's order. Between two publishers, the order is whichever publish reached the lane first. If one global order matters, the publishers must agree on it, for example through a single sequencer.",
    },
    {
      q: 'How is this the Mediator pattern, and how is it Observer?',
      a: 'Subscribers registering for events and being told about them is Observer. The bus standing between every publisher and every subscriber, so that none of them refers to another, is Mediator: the bus is the one object they all talk to.',
    },
    {
      q: 'Why not deliver every event on a new thread?',
      a: 'Threads cost memory and start-up time, and an unbounded number of them can sink the process under load. An injected executor caps the threads and lets the caller choose them, and the lanes keep each subscriber\'s order on top of it.',
    },
    {
      q: 'How would you add delayed retries with backoff?',
      a: "Retrying at once inside the lane keeps the order but gives a failing service no time to recover. A delayed retry should pause that subscriber's lane: schedule the retry on a ScheduledExecutorService and hold the lane until it runs, so later events still wait behind it.",
    },
    {
      q: 'Why not make the bus a Singleton?',
      a: "One global bus lets every test's subscribers hear every other test's events, and modules can no longer have private buses. Create the bus at startup and inject it into publishers and subscribers.",
    },
    {
      q: 'How do you test asynchronous delivery without sleeping?',
      a: 'Inject the executor. A test executor that queues tasks and runs them on command makes every ordering deterministic, a direct executor makes delivery synchronous, and a real pool with latches covers the true races.',
    },
  ],
  rubric: [
    { area: 'correctness', item: 'Typed delivery with subtypes, cancel, per-subscriber order, retries and dead letters all behave as the parts describe.', weight: 20, lessonId: 'testing-demoing' },
    { area: 'threadSafety', item: 'A lane per subscriber starts one drain at a time under its own lock, handlers run outside every lock, and the lists are safe to share.', weight: 25, lessonId: 'thread-safe-classes' },
    { area: 'patterns', item: 'Observer for subscriptions, the bus as the Mediator, and the retry rule as an injected strategy, with no Singleton.', weight: 15, lessonId: 'mediator' },
    { area: 'extensibility', item: 'The executor and the retry policy are injected, so threads and retry rules change without editing the bus.', weight: 10, lessonId: 'dependency-injection' },
    { area: 'responsibilities', item: 'The bus routes, each lane orders one subscriber\'s deliveries, and the policy decides about retries.', weight: 10, lessonId: 'responsibilities' },
    { area: 'encapsulation', item: 'Subscribers and lanes stay inside the bus, and callers only ever hold a Subscription handle.', weight: 5, lessonId: 'encapsulation' },
    { area: 'tests', item: 'Ordering tests drive the executor instead of sleeping, races use a real pool that each test shuts down, and stress tests count every delivery.', weight: 15, lessonId: 'testing-concurrency' },
  ],
};

export default problem;
