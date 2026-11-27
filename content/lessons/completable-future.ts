import type { SequenceSpec, StandardLesson, StateSpec, UmlDiagram } from '../types';
import { countTouched, unitFiles, unitOutput } from '../java';

const U = 'lessons/lesson-9-14-completable-future';

/** Step 1: the service depends on an interface whose methods return futures. */
const restockDiagram: UmlDiagram = {
  classes: [
    {
      id: 'service',
      name: 'RestockService',
      kind: 'class',
      x: 1,
      y: 2,
      fields: [
        { visibility: '-', name: 'roaster', type: 'Roaster', isFinal: true },
        { visibility: '-', name: 'timeout', type: 'Duration', isFinal: true },
      ],
      methods: [
        { visibility: '+', name: 'restock', params: 'bean', returns: 'CompletableFuture<String>' },
        { visibility: '+', name: 'restockAll', params: 'beans', returns: 'CompletableFuture<List<String>>' },
      ],
    },
    {
      id: 'quote',
      name: 'Quote',
      kind: 'record',
      x: 66,
      y: 2,
      fields: [
        { visibility: '-', name: 'bean', type: 'String', isFinal: true },
        { visibility: '-', name: 'kilos', type: 'int', isFinal: true },
        { visibility: '-', name: 'priceCents', type: 'long', isFinal: true },
      ],
      methods: [],
    },
    {
      id: 'roaster',
      name: 'Roaster',
      kind: 'interface',
      x: 2,
      y: 26,
      fields: [],
      methods: [
        { visibility: '+', name: 'quote', params: 'bean, kilos', returns: 'CompletableFuture<Quote>', isAbstract: true },
        { visibility: '+', name: 'order', params: 'quote', returns: 'CompletableFuture<String>', isAbstract: true },
      ],
    },
    {
      id: 'fake',
      name: 'FakeRoaster',
      kind: 'class',
      x: 62,
      y: 26,
      fields: [{ visibility: '-', name: 'CENTS_PER_KILO', type: 'Map<String, Long>', isStatic: true, isFinal: true }],
      methods: [],
    },
  ],
  relations: [
    { id: 'r-roaster', from: 'service', to: 'roaster', kind: 'association', navigable: true, label: 'roaster', toMultiplicity: '1', field: 'roaster' },
    { id: 'r-fake', from: 'fake', to: 'roaster', kind: 'realization' },
    { id: 'r-quote', from: 'roaster', to: 'quote', kind: 'dependency', label: 'promises' },
  ],
};

/** Step 2: one bean's pipeline; every call returns at once. */
const restockSequence: SequenceSpec = {
  participants: [
    { id: 'main', label: 'main: Main' },
    { id: 'service', label: 'service: RestockService' },
    { id: 'roaster', label: 'roaster: Roaster' },
  ],
  messages: [
    { from: 'main', to: 'service', label: 'restock("ethiopia")', kind: 'sync', caption: 'Main asks RestockService to restock Ethiopian beans.' },
    {
      from: 'service',
      to: 'roaster',
      label: 'quote("ethiopia", 5)',
      kind: 'async',
      caption: 'The service asks for a quote. The call returns a CompletableFuture at once: a tracking number, not the price.',
    },
    {
      from: 'service',
      to: 'main',
      label: 'CompletableFuture<String>',
      kind: 'return',
      caption: 'restock hands Main its own future straight away, already wired with every step to come. Main carries on with other work.',
    },
    {
      from: 'roaster',
      to: 'service',
      label: 'Quote: 12000 cents',
      kind: 'async',
      caption: 'Later, the quote arrives on a pool thread. The order needs it, so thenCompose starts the next call now.',
    },
    {
      from: 'service',
      to: 'roaster',
      label: 'order(quote)',
      kind: 'async',
      caption: 'roaster.order returns a second future. thenCompose joins the two into one pipeline, instead of a future of a future.',
    },
    {
      from: 'roaster',
      to: 'service',
      label: 'order id',
      kind: 'async',
      caption: 'The order id arrives. thenApply turns it into a report line: a plain function, with no new asynchronous call.',
    },
    {
      from: 'service',
      to: 'main',
      label: 'report line',
      kind: 'async',
      caption: "Main's future completes with the finished line. Nobody blocked on the way; Main waits only once, with join(), at the very end.",
    },
  ],
};

/** Step 5: a future completes exactly once, and a deadline is one more way to complete it. */
const futureLifecycle: StateSpec = {
  states: [
    { id: 'pending', label: 'Pending', x: 53, y: 6 },
    { id: 'done', label: 'Completed', x: 0, y: 22 },
    { id: 'failed', label: 'Failed', x: 101, y: 22 },
  ],
  initialAt: { x: 60, y: 2 },
  initial: 'pending',
  transitions: [
    { id: 'answer', from: 'pending', to: 'done', event: 'answer arrives', action: 'complete(price)', fromSide: 'left', toSide: 'top' },
    {
      id: 'on-timeout',
      from: 'pending',
      to: 'done',
      event: 'deadline passes',
      guard: 'completeOnTimeout',
      action: 'fallback value',
      fromSide: 'bottom',
      toSide: 'right',
    },
    { id: 'fails', from: 'pending', to: 'failed', event: 'roaster fails', action: 'completeExceptionally', fromSide: 'right', toSide: 'top' },
    {
      id: 'or-timeout',
      from: 'pending',
      to: 'failed',
      event: 'deadline passes',
      guard: 'orTimeout',
      action: 'TimeoutException',
      fromSide: 'bottom',
      toSide: 'left',
    },
  ],
  events: ['answer arrives', 'roaster fails', 'deadline passes'],
  rejections: {
    'pending:deadline passes': 'With neither orTimeout nor completeOnTimeout, nothing happens at the deadline. The future stays pending for as long as the roaster stays silent.',
    'done:answer arrives': 'The future already holds a value. A second complete() returns false and changes nothing: a future completes once.',
    'done:roaster fails': 'Too late to fail: completeExceptionally returns false, and the value stays.',
    'done:deadline passes': 'The answer came first, so the timeout does nothing.',
    'failed:answer arrives': 'The future has already failed, perhaps at the deadline. The late answer is ignored.',
    'failed:roaster fails': 'It has already failed once. A future keeps its first outcome.',
    'failed:deadline passes': 'The future is already complete, so there is nothing left to time out.',
  },
};

const SNAPSHOT_ORDER = ['QuoteService.java', 'RestockJob.java', 'StockScreen.java', 'Roaster.java', 'Quote.java', 'QuoteTest.java'];

const before = unitFiles(`${U}/before`, { order: SNAPSHOT_ORDER });
const beforeChanged = unitFiles(`${U}/before-changed`, { order: SNAPSHOT_ORDER });
const after = unitFiles(`${U}/after`, { order: SNAPSHOT_ORDER });
const afterChanged = unitFiles(`${U}/after-changed`, { order: SNAPSHOT_ORDER });

export const completableFutureLesson: StandardLesson = {
  id: 'completable-future',
  module: 'm9',
  order: 14,
  number: '9.14',
  title: 'Async workflows with CompletableFuture',
  idea: 'A CompletableFuture is a result that has not arrived yet: instead of blocking on it, you chain what happens next, so independent calls run at once and failures and timeouts are handled inside the pipeline.',
  minutes: 13,
  prerequisites: ['threads-executors', 'lambdas-streams', 'exceptions'],
  outcomes: [
    'Chain asynchronous steps with thenApply and thenCompose, and run independent calls at once with allOf.',
    'Handle failures with exceptionally and handle, unwrapping CompletionException to find the real cause.',
    'Put a deadline on every remote answer with orTimeout or completeOnTimeout.',
  ],
  analogy: {
    title: 'Order the delivery, then get on with your day',
    body: "When you order beans online, you don't stand at the door until the van arrives. You get a tracking number straight away and go back to work; when the parcel lands, the next step happens, like unpacking it and restocking the shelf.\n\nYou can order from three shops at once and wait only for the last parcel. And if one parcel never turns up, you don't wait forever: after a deadline you give up on it and use what did arrive.",
  },
  pain: {
    story:
      "Every morning, Daily Grind's `RestockJob` orders beans from its roaster. For each bean it asks for a quote, waits for it with `get()`, places the order and waits again, one bean after another. The roaster's methods return a [[future|Future]], but the job blocks on each one straight away. It works, and on a good morning it finishes.",
    code: unitFiles(`${U}/pain`, { order: ['RestockJob.java', 'Roaster.java', 'FakeRoaster.java', 'Quote.java', 'Main.java'] }),
    changeRequest: '"From Monday we compare three roasters for every bean, and the morning job must finish within two seconds, even when a roaster is down."',
    hurts: [
      'Each `get()` parks the thread until the roaster answers, and the beans go one after another, so the job takes the sum of every wait. Three roasters per bean would triple it.',
      '`get()` with no timeout waits forever: one roaster that never answers stalls the whole morning job.',
      'Run it: the decaf quote fails, `get()` throws, and the loop stops, so colombia is never ordered. Every caller also has to handle `ExecutionException` and `InterruptedException` at every `get()`.',
    ],
  },
  steps: [
    {
      title: 'A future is a tracking number',
      md: 'A [[completable-future|CompletableFuture]] is a result that has not arrived yet, like a tracking number for a parcel. `Roaster.quote` returns one at once, and the price fills it in later, on another [[thread]]. Instead of blocking until then, you attach the next step to the future, and that step runs when the answer arrives. `RestockService` builds those steps, and `FakeRoaster` plays the roaster for the demo.',
      diagram: {
        kind: 'umlCode',
        title: 'A restock service built on futures',
        diagram: restockDiagram,
        files: unitFiles(`${U}/example`, { only: ['RestockService.java', 'Roaster.java', 'FakeRoaster.java', 'Quote.java'] }),
        caption: '`RestockService` depends only on the `Roaster` interface, whose methods return futures. Click a class to open its code.',
      },
    },
    {
      title: 'Chain the next step: thenApply and thenCompose',
      md: '`thenApply` runs a plain function on the result when it arrives, such as turning an order id into a report line. `thenCompose` is for a step that is itself asynchronous: placing the order needs the quote and returns a future of its own, and `thenCompose` flattens the two into one future instead of a future of a future. Step through one bean: every call returns at once, and each step starts when the one before it finishes.',
      diagram: { kind: 'sequence', spec: restockSequence, caption: 'One bean, from quote to report line, without anyone waiting.', title: 'Sequence of one restock pipeline' },
    },
    {
      title: 'Start them all, then wait once with allOf',
      md: 'Independent work should start together. `restockAll` calls `restock` for every bean first, so all the quotes are requested at once, and only then combines the futures with `CompletableFuture.allOf`. That gives a future that completes when the last bean is done, and inside its `thenApply`, `join()` returns at once because every future has already finished. The morning now takes as long as the slowest bean, not the sum of all of them.',
      diagram: {
        kind: 'code',
        files: unitFiles(`${U}/example`, { only: ['RestockService.java'] }),
        runnable: false,
        caption: '`restock` builds one bean’s pipeline; `restockAll` starts them all and waits once.',
      },
      callout: {
        tone: 'mistake',
        md: 'Calling `join()` on each future inside the loop that creates them puts the waiting back: the second request goes out only after the first answer comes back.',
      },
    },
    {
      title: 'Failures travel down the chain',
      md: 'When a stage fails, every `thenApply` and `thenCompose` after it is skipped, and the exception travels down the chain until a handler catches it. `exceptionally` turns it into a fallback value, here a line saying the bean was not ordered, so one bad bean no longer stops the others. A failure that passes through a later stage arrives wrapped in a `CompletionException`, which is why `reason` unwraps `getCause()` before reading the message.',
      diagram: {
        kind: 'table',
        columns: ['Method', 'Runs when', 'Receives', 'Use it to'],
        rows: [
          ['thenApply(f)', 'The stage succeeded', 'The value', 'Turn a result into another value'],
          ['thenCompose(f)', 'The stage succeeded', 'The value', 'Start the next asynchronous call'],
          ['exceptionally(f)', 'The stage failed', 'The exception', 'Replace a failure with a fallback value'],
          ['handle(f)', 'Always', 'The value or the exception', 'Map success and failure to one result'],
          ['whenComplete(f)', 'Always', 'The value or the exception', 'Log or clean up; the result passes through'],
        ],
        caption: 'A failed stage skips every success-only step until exceptionally or handle catches it.',
      },
    },
    {
      title: 'Never wait forever: timeouts',
      md: 'A roaster that never answers leaves its future pending forever, and anything that joins it waits forever too. `orTimeout(200, MILLISECONDS)` fails the future with a `TimeoutException` if it is still pending at the deadline, and `completeOnTimeout(value, ...)` completes it with a fallback value instead. Either way a future completes exactly once: whichever comes first wins, and every later attempt changes nothing. Fire the events and see.',
      diagram: {
        kind: 'state',
        spec: futureLifecycle,
        caption: 'The life of one roaster’s future. When the deadline passes, choose which timeout method the code used.',
        title: 'States of a CompletableFuture',
      },
    },
  ],
  example: {
    intro:
      'Five files: the `RestockService` pipeline, the `Roaster` interface, a `FakeRoaster` that answers on another thread (or, for Kenya, never), the `Quote` record, and a driver that restocks four beans at once. Turn on line notes for the reasoning behind each line.',
    files: unitFiles(`${U}/example`, { order: ['RestockService.java', 'Roaster.java', 'FakeRoaster.java', 'Quote.java', 'Main.java'] }),
    mainClass: 'dailygrind.restock.Main',
    lineNotes: {
      'dailygrind/restock/RestockService.java:25': 'roaster.quote returns a future at once. Nothing below runs until the quote arrives.',
      'dailygrind/restock/RestockService.java:26': 'thenCompose: the order needs the quote and returns its own future, so the two calls become one pipeline.',
      'dailygrind/restock/RestockService.java:27': 'thenApply: a plain function on the result. No new asynchronous call, so no thenCompose is needed.',
      'dailygrind/restock/RestockService.java:28': 'orTimeout: if the pipeline is not done within 200 ms, it fails with a TimeoutException instead of waiting forever.',
      'dailygrind/restock/RestockService.java:29': 'exceptionally catches any failure above it, a failed quote or the timeout, and turns it into a report line.',
      'dailygrind/restock/RestockService.java:34': 'All the pipelines start here, one per bean, before anything waits.',
      'dailygrind/restock/RestockService.java:35': 'allOf completes when every bean’s future has completed, in whatever order they finish.',
      'dailygrind/restock/RestockService.java:36': 'join() cannot block here: this thenApply runs only after every future is done.',
      'dailygrind/restock/RestockService.java:41': 'A failure that travelled through later stages arrives wrapped in a CompletionException; the real cause is inside.',
      'dailygrind/restock/Roaster.java:7': 'Returns a CompletableFuture, not a Quote. The caller decides what happens when the price arrives.',
      'dailygrind/restock/FakeRoaster.java:15': 'A future that nothing ever completes: the demo’s stand-in for a roaster that never answers.',
      'dailygrind/restock/FakeRoaster.java:17': 'supplyAsync runs priceFor on a pool thread, and the future completes when it returns or throws.',
      'dailygrind/restock/Main.java:14': 'This prints before any quote has been handled, because restockAll returned at once.',
      'dailygrind/restock/Main.java:16': 'join() waits only here, at the edge of the program, once all the work is wired up.',
    },
    output: unitOutput(`${U}/example`),
    notes: [
      {
        tone: 'simplification',
        md: 'The fake roaster answers at once on a pool thread, and Kenya never answers, so the demo prints the same lines on every run. A real roaster would answer over the network, after a delay nobody can predict.',
      },
    ],
  },
  beforeAfter: {
    intro: 'Here are the quote callers written both ways, each with its tests: a restock job and a stock screen that block on `Future.get()`, and the same two built on a `QuoteService` that returns `CompletableFuture`s. Then the same change request lands on each.',
    changeRequest: '"Never wait more than two seconds for a roaster. If it is slow, say there is no quote."',
    before,
    beforeChanged,
    after,
    afterChanged,
    filesTouched: { before: countTouched(before, beforeChanged), after: countTouched(after, afterChanged) },
    summary:
      'Before, every caller blocks on its own `get()`, so the deadline has to be added at each call site: `RestockJob` and `StockScreen` both switch to `get(2, SECONDS)` and catch `TimeoutException`. After, a failed quote already becomes "no quote" inside `QuoteService`, so the deadline is one more stage in that one pipeline, `completeOnTimeout`, and neither caller changes.',
  },
  exerciseId: 'completable-future-best-price',
  visualizerIds: [],
  tryIt:
    'Daily Grind now asks three roasters for every bean, and `BestPrice` should pick the cheapest quote. It asks them one after another, and a single roaster that fails or never answers ruins the whole lookup. Rebuild it to ask every roaster at once, leave out any that fail or miss the deadline, and pick the lowest price, without ever blocking.',
  whenToUse: {
    useWhen: [
      'Several independent remote calls, such as quotes from three roasters, should run at once.',
      'One call depends on another’s result, and you want the chain written in one place without blocking a thread at each step.',
      'Every remote answer needs a deadline and a fallback, applied the same way everywhere.',
    ],
    avoidWhen: [
      'The work is quick, local and done on one thread; plain method calls are easier to read and debug.',
      'The code blocks anyway, for example by calling `join()` straight after starting each future.',
      'On Java 21, plain blocking code on [[virtual-thread|virtual threads]] can be simpler for one-thread-per-request servers.',
    ],
    costs: [
      'Stack traces from callbacks are harder to follow, because the code that failed ran on another thread.',
      'Exceptions arrive wrapped in `CompletionException` or `ExecutionException` and must be unwrapped.',
      'Callbacks run on whichever thread completed the previous stage, so any shared state they touch must be thread-safe.',
    ],
    alternatives: [
      'An [[executor-service|ExecutorService]] with `invokeAll`, when you only need to run a batch of tasks and wait for all of them.',
      'Plain blocking code on virtual threads (Java 21), one cheap thread per call.',
      'A reactive library such as Project Reactor, for streams of many values rather than one result.',
    ],
    comparison: {
      caption: 'Four ways to make three slow calls.',
      columns: ['Approach', 'Blocks a thread while waiting?', 'Runs the calls at once?', 'Failures and timeouts'],
      rows: [
        ['Future.get() in a loop', 'Yes, at every call', 'No', 'try/catch at every get()'],
        ['ExecutorService.invokeAll', 'Yes, once for the batch', 'Yes', 'Per task, after the batch'],
        ['CompletableFuture pipeline', 'No', 'Yes', 'exceptionally and orTimeout in the chain'],
        ['Virtual threads (Java 21)', 'Yes, but threads are cheap', 'Yes, one thread per call', 'try/catch, as in blocking code'],
      ],
    },
  },
  inTheJdk: [
    {
      api: '`CompletableFuture.supplyAsync(supplier)`',
      explanation: 'Runs the supplier on another thread, by default from `ForkJoinPool.commonPool()`, and returns a future of its result. An overload takes your own executor, which you should pass for blocking work.',
    },
    {
      api: '`HttpClient.sendAsync(request, handler)`',
      explanation: 'Since Java 11, the built-in `java.net.http` client sends a request without blocking and returns a `CompletableFuture<HttpResponse<T>>`, ready for `thenApply` and the rest.',
    },
    {
      api: '`CompletableFuture.orTimeout` and `completeOnTimeout`',
      explanation: 'Added in Java 9, so that a deadline is one more stage in the chain rather than a blocking `get(timeout)` at every caller.',
    },
    {
      api: '`CompletableFuture.allOf` and `anyOf`',
      explanation: 'Combine many futures: `allOf` completes when all of them have completed, `anyOf` when the first one has, with that one’s outcome.',
    },
  ],
  interview: {
    whenToMention:
      'When a design calls several slow services: payment and fraud checks, quotes from several suppliers, or notifications sent while a request finishes. Say which calls run at once, which depend on each other, and what happens when one of them fails or is slow.',
    sayItLikeThis: [
      'The three quotes don’t depend on each other, so I start all three and combine them with `allOf`; the lookup takes as long as the slowest roaster.',
      'Placing the order needs the quote, so that step is a `thenCompose` on the quote’s future.',
      'Each roaster gets a deadline with `completeOnTimeout`, and a failure becomes an empty result, so one bad roaster can’t sink the lookup.',
    ],
    followUps: [
      {
        q: 'What is the difference between thenApply and thenCompose?',
        a: '`thenApply` takes a function that returns a plain value; `thenCompose` takes one that returns another `CompletableFuture` and flattens it. Using `thenApply` with an asynchronous call gives you a `CompletableFuture<CompletableFuture<T>>`.',
      },
      {
        q: 'Which thread runs the callbacks?',
        a: 'A stage such as `thenApply` runs on the thread that completed the previous stage, or on the caller’s thread if it had already completed. The `Async` variants, such as `thenApplyAsync`, run on the common pool or on an executor you pass, which you should do for blocking work.',
      },
      {
        q: 'Why does join() throw CompletionException while get() throws ExecutionException?',
        a: '`get()` comes from the older `Future` interface and throws the checked `ExecutionException`; `join()` throws the unchecked `CompletionException`, which suits lambdas. Both wrap the real failure, so read `getCause()`.',
      },
    ],
    redFlags: [
      'Calling `join()` or `get()` right after starting each future, which makes the code sequential again.',
      'A remote call with no timeout.',
      'Catching the wrapper exception and logging it without its cause.',
      'Running blocking work in callbacks on the common pool, which starves everything else that shares it.',
    ],
  },
  mistakes: [
    'Using `thenApply` for a step that returns a future, and ending up with a future of a future. Use `thenCompose`.',
    'Starting a call inside the previous one’s callback when it does not need that result, so independent calls run one after another.',
    'Forgetting that failures skip ahead: a `thenApply` after a failed stage never runs, so without `exceptionally` or `handle` the failure reaches whoever joins.',
    'Reading the message of a `CompletionException` instead of its cause.',
    'Blocking inside a callback, such as calling `join()` on another future there, which ties up a pool thread.',
  ],
  quiz: [
    {
      kind: 'predictOutput',
      id: 'cfu-q1',
      prompt: 'Two chains on completed futures, one of them failed. What does this program print?',
      snippetId: 'completable-future-chain',
      distractors: ['latte 450\n-1\nIllegalStateException\nIllegalStateException', 'latte 450\n449\nIllegalStateException\nCompletionException', 'latte 400\n-1\nCompletionException\nCompletionException'],
      distractorWhy: [
        'The last `handle` runs on the `thenApply` stage, not on `noMilk` itself. A failure that passes through a dependent stage arrives wrapped in a `CompletionException`.',
        '`noMilk` has no value, so its `thenApply` is skipped, and `exceptionally` replaces the failure with -1.',
        '`thenApply` adds 50 before `thenCompose` builds the label, so it says 450; and `handle` directly on `noMilk` receives the original `IllegalStateException`, unwrapped.',
      ],
      why: '`thenApply` adds 50, then `thenCompose` builds the label: latte 450. On the failed future, `thenApply` is skipped and `exceptionally` returns -1. `handle` on `noMilk` itself gets the original `IllegalStateException`; through a `thenApply` stage, the same failure arrives wrapped in a `CompletionException`.',
    },
    {
      kind: 'single',
      id: 'cfu-q2',
      prompt: 'Placing an order needs the quote, and `roaster.order(quote)` returns a `CompletableFuture<String>`. Which call chains it onto the quote’s future?',
      options: [
        { text: '`quote.thenCompose(roaster::order)`', correct: true, why: '`thenCompose` takes a function that returns a future and flattens the result into one `CompletableFuture<String>`.' },
        { text: '`quote.thenApply(roaster::order)`', correct: false, why: 'It compiles, but gives a `CompletableFuture<CompletableFuture<String>>`: a future of a future.' },
        { text: '`roaster.order(quote.join())`', correct: false, why: '`join()` blocks until the quote arrives, which is exactly the waiting a pipeline avoids.' },
        {
          text: '`CompletableFuture.allOf(quote, roaster.order(...))`',
          correct: false,
          why: '`allOf` waits for independent futures; it cannot start the order with the quote’s value.',
        },
      ],
    },
    {
      kind: 'multi',
      id: 'cfu-q3',
      prompt: 'Which of these make a lookup ask three roasters one after another instead of all at once?',
      options: [
        { text: 'Calling `join()` on each roaster’s future inside the loop that asks them', correct: true, why: 'The loop cannot ask the next roaster until `join()` returns.' },
        { text: 'Asking the next roaster inside the previous roaster’s `thenCompose`', correct: true, why: 'Each call starts only when the previous future completes.' },
        { text: 'Asking all three first, then combining the futures with `allOf`', correct: false, why: 'All three requests are out before anything waits. This is the concurrent version.' },
        {
          text: 'Calling `join()` on each future inside a `thenApply` after `allOf`',
          correct: false,
          why: 'By then every future has completed, so each `join()` returns at once.',
        },
      ],
    },
    {
      kind: 'single',
      id: 'cfu-q4',
      prompt: 'A roaster never answers. Which call makes its future complete with an empty Optional after 200 ms?',
      options: [
        {
          text: '`future.completeOnTimeout(Optional.empty(), 200, MILLISECONDS)`',
          correct: true,
          why: '`completeOnTimeout` completes a still-pending future with the value you give, at the deadline.',
        },
        {
          text: '`future.orTimeout(200, MILLISECONDS)`',
          correct: false,
          why: '`orTimeout` completes it with a `TimeoutException`; you would still need `exceptionally` to turn that into an empty Optional.',
        },
        {
          text: '`future.get(200, MILLISECONDS)`',
          correct: false,
          why: 'That blocks the caller for up to 200 ms and then throws `TimeoutException`; the future itself stays pending.',
        },
        {
          text: '`future.cancel(true)`',
          correct: false,
          why: 'Nothing calls it after 200 ms by itself, and cancelling completes the future with a `CancellationException`, not an empty Optional.',
        },
      ],
    },
    {
      kind: 'order',
      id: 'cfu-q5',
      prompt: 'Put the steps of restocking one bean in the order they happen.',
      items: [
        'restock asks the roaster for a quote and gets a future back at once',
        'The quote arrives, and thenCompose places the order',
        'The order id arrives, and thenApply turns it into a report line',
        'Main’s join() returns the finished report',
      ],
      why: 'Each step starts when the one before it completes. The only waiting in the whole program is the join() at the very end.',
    },
  ],
  takeaways: [
    'A CompletableFuture is a result still on its way: chain thenApply for plain functions and thenCompose for the next asynchronous call, instead of blocking.',
    'Start independent calls together and combine them with allOf, so the total time is the slowest call, not the sum.',
    'Handle failures inside the chain with exceptionally or handle, unwrap CompletionException, and give every remote answer a deadline.',
  ],
  deeper: [
    {
      title: 'which thread runs each stage',
      blocks: [
        {
          kind: 'prose',
          md: 'A stage like `thenApply` runs on the thread that completed the stage before it, or on your own thread if that stage was already complete when you attached it. The `Async` variants, such as `thenApplyAsync`, run on `ForkJoinPool.commonPool()`, which parallel streams share too. For blocking work, pass your own [[executor-service|ExecutorService]] built on a [[thread-pool|thread pool]] sized for it, so slow calls never starve the common pool.',
        },
      ],
    },
    {
      title: 'thenCombine and anyOf',
      blocks: [
        {
          kind: 'prose',
          md: 'For exactly two independent futures, `a.thenCombine(b, (x, y) -> ...)` waits for both and combines their values, such as a quote and a delivery slot. `CompletableFuture.anyOf(...)` completes with whichever future finishes first, but its type is `CompletableFuture<Object>`, and a first failure wins too, so it suits "fastest replica" lookups more than "cheapest".',
        },
      ],
    },
    {
      title: 'thread safety',
      blocks: [
        {
          kind: 'prose',
          md: 'Callbacks can run on different threads, so a callback that adds to a shared `ArrayList` is a race. Return values from each stage and combine them at the end, as `restockAll` does. The future itself is [[thread-safe]]: any thread may complete it, and only the first completion counts.',
        },
      ],
    },
    {
      title: 'Java 21 and the classic form',
      blocks: [
        {
          kind: 'callout',
          tone: 'javaNote',
          md: 'Java 21 makes blocking cheap again: with `Executors.newVirtualThreadPerTaskExecutor()`, each task gets its own virtual thread, and plain `get()` calls no longer tie up a scarce platform thread. Structured concurrency, which groups related tasks and their failures, is still a preview feature there.',
        },
        {
          kind: 'prose',
          md: 'Before Java 8, a `Future` from an `ExecutorService` was all there was: no callbacks, only a blocking `get()`. Libraries filled the gap, most famously Guava’s `ListenableFuture`. `CompletableFuture` arrived in Java 8, and Java 9 added `orTimeout`, `completeOnTimeout` and `failedFuture`.',
        },
      ],
    },
  ],
  flashcards: [
    { front: 'What is a CompletableFuture?', back: 'A result that will arrive later. You chain the next steps onto it instead of blocking until it arrives.' },
    { front: 'thenApply or thenCompose?', back: 'thenApply for a function that returns a plain value; thenCompose for one that returns another future, which it flattens.' },
    { front: 'How do you run three calls at once and wait for all of them?', back: 'Start all three, combine them with CompletableFuture.allOf, and read each with join() inside the thenApply that follows.' },
    { front: 'What does exceptionally do?', back: 'It runs only if an earlier stage failed, and replaces the failure with a fallback value.' },
    { front: 'Why unwrap CompletionException?', back: 'A failure that passes through a dependent stage, or out of join(), is wrapped in it. The real exception is getCause().' },
    { front: 'orTimeout or completeOnTimeout?', back: 'orTimeout fails a still-pending future with a TimeoutException; completeOnTimeout completes it with a fallback value.' },
    { front: 'Can a CompletableFuture complete twice?', back: 'No. The first completion wins; later complete or completeExceptionally calls return false and change nothing.' },
  ],
  glossaryTerms: [
    'completable-future',
    'future',
    'thread',
    'executor-service',
    'thread-pool',
    'virtual-thread',
    'lambda',
    'method-reference',
    'optional',
    'checked-exception',
    'unchecked-exception',
    'thread-safe',
  ],
  related: ['threads-executors', 'coordination-tools', 'lambdas-streams', 'exceptions', 'error-handling', 'testing-concurrency'],
};

export default completableFutureLesson;
