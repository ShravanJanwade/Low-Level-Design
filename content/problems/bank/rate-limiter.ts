import type { Problem, SequenceSpec, UmlDiagram } from '../../types';
import { unitFiles } from '../../java';
import { demoOutput, pickFiles, problemPart } from '../helpers';

const EXT = 'problems/rate-limiter';

/** The rate limiter's classes, one stage per part. Members a later part adds carry `since`. */
const diagram: UmlDiagram = {
  classes: [
    {
      id: 'service',
      name: 'RateLimiter',
      kind: 'class',
      x: 2,
      y: 2,
      fields: [
        { visibility: '-', name: 'defaultPolicy', type: 'LimitPolicy', isFinal: true },
        { visibility: '-', name: 'policies', type: 'Map<String, LimitPolicy>', isFinal: true },
        { visibility: '-', name: 'clock', type: 'Clock', isFinal: true },
        { visibility: '-', name: 'limiters', type: 'Map<String, Limiter>', isFinal: true },
      ],
      methods: [{ visibility: '+', name: 'allow', params: 'clientId: String', returns: 'boolean' }],
    },
    {
      id: 'policy',
      name: 'LimitPolicy',
      kind: 'interface',
      x: 72,
      y: 2,
      fields: [],
      methods: [
        { visibility: '+', name: 'newLimiter', params: 'clock: Clock', returns: 'Limiter', isAbstract: true },
        { visibility: '+', name: 'tokenBucket', params: 'int, Duration', returns: 'LimitPolicy', isStatic: true },
        { visibility: '+', name: 'fixedWindow', params: 'int, Duration', returns: 'LimitPolicy', isStatic: true },
        { visibility: '+', name: 'slidingWindow', params: 'int, Duration', returns: 'LimitPolicy', isStatic: true },
      ],
    },
    {
      id: 'limiter',
      name: 'Limiter',
      kind: 'interface',
      x: 48,
      y: 32,
      fields: [],
      methods: [{ visibility: '+', name: 'tryAcquire', params: '', returns: 'boolean', isAbstract: true }],
    },
    {
      id: 'bucket',
      name: 'TokenBucket',
      kind: 'class',
      x: 2,
      y: 54,
      fields: [
        { visibility: '-', name: 'lock', type: 'Object', isFinal: true, since: 2 },
        { visibility: '-', name: 'capacity', type: 'int', isFinal: true },
        { visibility: '-', name: 'refillNanos', type: 'long', isFinal: true },
        { visibility: '-', name: 'clock', type: 'Clock', isFinal: true },
        { visibility: '-', name: 'tokens', type: 'int' },
        { visibility: '-', name: 'lastRefill', type: 'Instant' },
      ],
      methods: [
        { visibility: '+', name: 'tryAcquire', params: '', returns: 'boolean' },
        { visibility: '+', name: 'availableTokens', params: '', returns: 'int' },
      ],
    },
    {
      id: 'fixed',
      name: 'FixedWindowCounter',
      kind: 'class',
      x: 50,
      y: 54,
      fields: [
        { visibility: '-', name: 'lock', type: 'Object', isFinal: true, since: 2 },
        { visibility: '-', name: 'limit', type: 'int', isFinal: true },
        { visibility: '-', name: 'windowMillis', type: 'long', isFinal: true },
        { visibility: '-', name: 'clock', type: 'Clock', isFinal: true },
        { visibility: '-', name: 'currentWindow', type: 'long' },
        { visibility: '-', name: 'count', type: 'int' },
      ],
      methods: [{ visibility: '+', name: 'tryAcquire', params: '', returns: 'boolean' }],
    },
    {
      id: 'sliding',
      name: 'SlidingWindowLog',
      kind: 'class',
      x: 98,
      y: 54,
      fields: [
        { visibility: '-', name: 'lock', type: 'Object', isFinal: true, since: 2 },
        { visibility: '-', name: 'limit', type: 'int', isFinal: true },
        { visibility: '-', name: 'window', type: 'Duration', isFinal: true },
        { visibility: '-', name: 'clock', type: 'Clock', isFinal: true },
        { visibility: '-', name: 'allowed', type: 'Deque<Instant>', isFinal: true },
      ],
      methods: [{ visibility: '+', name: 'tryAcquire', params: '', returns: 'boolean' }],
    },
    {
      id: 'clock',
      name: 'Clock',
      kind: 'abstract',
      x: 2,
      y: 90,
      fields: [],
      methods: [{ visibility: '+', name: 'instant', params: '', returns: 'Instant', isAbstract: true }],
    },
  ],
  relations: [
    { id: 'r-clock', from: 'bucket', to: 'clock', kind: 'association', navigable: true, label: 'clock', field: 'clock' },
    { id: 'r-bucket', from: 'bucket', to: 'limiter', kind: 'realization' },
    { id: 'r-fixed', from: 'fixed', to: 'limiter', kind: 'realization' },
    { id: 'r-sliding', from: 'sliding', to: 'limiter', kind: 'realization' },
    { id: 'r-policies', from: 'service', to: 'policy', kind: 'association', navigable: true, label: 'policies', field: 'policies' },
    { id: 'r-limiters', from: 'service', to: 'limiter', kind: 'association', navigable: true, label: 'limiters', toMultiplicity: '0..*', field: 'limiters' },
    { id: 'r-creates', from: 'policy', to: 'limiter', kind: 'dependency', label: 'creates' },
  ],
  stages: [
    { caption: 'Part 1: one token bucket, refilled lazily from an injected Clock.', add: ['bucket', 'clock', 'r-clock'], focus: ['bucket'] },
    {
      caption: 'Part 2: every algorithm implements Limiter, policies build one per client, and RateLimiter keeps them by client.',
      add: ['service', 'policy', 'limiter', 'fixed', 'sliding', 'r-bucket', 'r-fixed', 'r-sliding', 'r-policies', 'r-limiters', 'r-creates'],
      focus: ['limiter', 'policy'],
    },
    { caption: 'Part 3: each limiter gets a private lock, and the client map becomes a ConcurrentHashMap.', add: [], focus: ['bucket', 'fixed', 'sliding', 'service'] },
  ],
};

/** A new client's first request: the map builds its limiter once, then the bucket counts the request. */
const allowSequence: SequenceSpec = {
  participants: [
    { id: 'main', label: 'main: Main' },
    { id: 'service', label: 'limiter: RateLimiter' },
    { id: 'map', label: 'limiters: ConcurrentHashMap' },
    { id: 'policy', label: 'policy: LimitPolicy' },
    { id: 'bucket', label: 'bucket: TokenBucket' },
    { id: 'clock', label: 'clock: Clock' },
  ],
  messages: [
    { from: 'main', to: 'service', label: 'allow("ana")', kind: 'sync', caption: 'The first request from client ana arrives.' },
    {
      from: 'service',
      to: 'map',
      label: 'computeIfAbsent("ana", newLimiter)',
      kind: 'sync',
      caption: 'Ana has no limiter yet, so computeIfAbsent builds one while holding a lock for that one key.',
    },
    { from: 'map', to: 'policy', label: 'newLimiter(clock)', kind: 'sync', caption: 'Ana has no policy of her own, so the default policy builds her limiter.' },
    { from: 'policy', to: 'bucket', label: 'new TokenBucket(5, 200 ms, clock)', kind: 'create', caption: 'A full bucket: five tokens, and one more every 200 ms.' },
    { from: 'policy', to: 'map', label: 'bucket', kind: 'return', caption: 'The new bucket goes back to the map.' },
    { from: 'map', to: 'service', label: 'bucket', kind: 'return', caption: "The map keeps it, so ana's later requests find the same bucket." },
    { from: 'service', to: 'bucket', label: 'tryAcquire()', kind: 'sync', caption: "The request asks ana's bucket for a token." },
    {
      from: 'bucket',
      to: 'clock',
      label: 'instant()',
      kind: 'sync',
      caption: "Holding the bucket's own lock, it reads the time, so the refill and the take that follow are one step.",
    },
    { from: 'clock', to: 'bucket', label: '09:00:00', kind: 'return', caption: 'No time has passed since the bucket was built, so there is nothing to refill.' },
    { from: 'bucket', to: 'service', label: 'true', kind: 'return', caption: 'A full bucket has a token, so it takes one and lets the request through.' },
    { from: 'service', to: 'main', label: 'true', kind: 'return', caption: "allow returns true. A request from another client would never wait on this bucket's lock." },
  ],
  description: "A new client's first request: the map builds its limiter once, then the bucket counts the request.",
};

const parts = [
  problemPart('rate-limiter', 1, diagram, {
    requirement: 'Part 1: build a token bucket for a single client: it allows bursts up to its capacity and earns one token back every refill interval.',
    brief: `Build \`TokenBucket\` in the \`ratelimiter\` package. The tests call:

- \`new TokenBucket(int capacity, Duration refillInterval, Clock clock)\` creates a full bucket. Throw \`IllegalArgumentException\` for a capacity below 1 or an interval that is zero or negative, and \`NullPointerException\` for a null interval or clock.
- \`boolean tryAcquire()\` takes one token if there is one and returns \`true\`. With no token it returns \`false\` and changes nothing; it never waits.
- \`int availableTokens()\` returns how many tokens the bucket holds right now, and takes none.

The bucket earns one token every \`refillInterval\`, up to its capacity. Work the tokens out lazily from the clock on each call, keeping any progress toward the next token, and never with a background thread: a design check fails any class but \`Main\` that uses threads, timers or executors.

Two rules make the arithmetic exact. Time spent full earns nothing, so the next token comes one interval after the bucket stops being full. A clock that stands still or steps back earns nothing either.

For example, with capacity 3 and a token every 200 ms, four requests at 09:00:00 give true, true, true and false. At 09:00:00.300 one more passes, and the next token arrives at 09:00:00.400, because the 100 ms already earned toward it carries over.`,
    hints: [
      'Store the tokens and the time of the last refill. On each call, work out how many whole intervals have passed since then, add that many tokens, and stop at the capacity.',
      'Move the last refill time forward by exactly the intervals you turned into tokens, not to now, so the leftover progress counts toward the next token. When the bucket fills up, set it to now instead.',
      'Return early unless `now.isAfter(lastRefill)`: that handles a clock standing still and a clock stepping back. `Duration.between(lastRefill, now).toNanos() / refillNanos` gives the whole intervals.',
    ],
    solutionNotes:
      'Nothing happens between calls: each `tryAcquire` first works out what the bucket earned since the last refill, from the injected clock. The last refill time moves forward by whole intervals only, so partial progress carries over, and it jumps to now when the bucket fills, so time spent full earns nothing. All the arithmetic is in whole nanoseconds, so it is exact.',
    openFirst: 'ratelimiter/TokenBucket.java',
  }),
  problemPart('rate-limiter', 2, diagram, {
    requirement: 'Part 2: the service now serves many clients, each with its own limit, and the algorithm is configurable: token bucket, fixed window or sliding window.',
    brief: `Two interfaces are given. \`Limiter\` has one method, \`boolean tryAcquire()\`, and a \`LimitPolicy\` builds a fresh limiter for one client with \`Limiter newLimiter(Clock clock)\`. Implement:

- \`LimitPolicy.tokenBucket(int capacity, Duration refillInterval)\`, which builds your \`TokenBucket\`; make it implement \`Limiter\`.
- \`LimitPolicy.fixedWindow(int limit, Duration window)\`: at most \`limit\` requests in each window. Windows are counted from the epoch, so one-second windows run from 09:00:00.000 to 09:00:00.999, and the count starts again in each new window.
- \`LimitPolicy.slidingWindow(int limit, Duration window)\`: at most \`limit\` allowed requests in any \`window\` of time. A request allowed at time t stops counting at t plus the window, and rejected requests never count.
- \`new RateLimiter(LimitPolicy defaultPolicy, Clock clock)\` and \`new RateLimiter(LimitPolicy defaultPolicy, Map<String, LimitPolicy> clientPolicies, Clock clock)\`, which copies the map.
- \`boolean allow(String clientId)\` builds the client's limiter on its first request, from its own policy or the default, keeps it, and asks it. Clients never share a limiter.

The policy methods check their numbers at once: a limit or capacity below 1, a duration that is not positive, or a window shorter than 1 ms throws \`IllegalArgumentException\`. Null arguments throw \`NullPointerException\`. As in part 1, a clock that steps back must never let more requests through.

A design check requires that \`RateLimiter\` never depends on a class that implements \`Limiter\`: it knows the algorithms only through the two interfaces.`,
    hints: [
      'Each static method on `LimitPolicy` can check its numbers, then return a lambda such as `clock -> new FixedWindowCounter(limit, window, clock)`, so each call of `newLimiter` builds a limiter with state of its own.',
      'A fixed window needs only the current window\'s number and a count. The number is `Math.floorDiv(clock.millis(), windowMillis)`, and a larger number means a new window with a count of zero.',
      'A sliding window keeps the times of allowed requests in an `ArrayDeque`, oldest first. Drop times that are a whole window old from the front, then allow the request only if fewer than `limit` remain.',
    ],
    solutionNotes:
      '`Limiter` is the strategy and `LimitPolicy` the factory that makes one per client, so `RateLimiter` holds a map from client to limiter and never names an algorithm. The fixed window keeps a window number and a count; the sliding window keeps the times of allowed requests in a deque and drops old ones from the front. Each guards against a clock stepping back: the window only moves forward, and the log treats an earlier reading as standing still.',
    openFirst: 'ratelimiter/RateLimiter.java',
  }),
  problemPart('rate-limiter', 3, diagram, {
    requirement: 'Part 3: requests now arrive from many threads at once, and every client\'s limit must still hold exactly.',
    brief: `Make the rate limiter correct under concurrent requests, with no change to its methods.

- Two requests from the same client must never both pass when there was room for one. Guard each client's limiter with a lock of its own, and read the clock while holding it, so the refill or window check and the take are one step, and no request is judged at an earlier time than the one before it.
- A new client's first requests must share one limiter, however many arrive at once, so build it at most once per client.
- Requests from different clients must never wait for each other, so one lock for the whole service is not enough.

The racing tests hold one request in the middle of its work: inside a limiter, the clock it reads waits at a gate, or the policy building a new client's limiter does. They check that a second request from the same client waits for the first one's lock, and they run 50 times, so a fix that works only sometimes will fail.`,
    hints: [
      'A private `Object lock` in each limiter, with `synchronized (lock)` around the whole of `tryAcquire`, clock reading included, makes the check and the take one step.',
      'Swap the client map for a `ConcurrentHashMap`. Its `computeIfAbsent` builds a missing value while holding a lock for that one key, so two first requests get the same limiter.',
      'Do not lock `RateLimiter.allow` itself, because that would make every client wait for every other. The map\'s own locking and each limiter\'s lock are all you need.',
    ],
    solutionNotes:
      'Locking happens at two levels and never across clients. `computeIfAbsent` on a `ConcurrentHashMap` builds each client\'s limiter exactly once, holding a lock for that one key, and each limiter guards its own state with a private lock that also covers the clock reading. A request therefore waits only for requests from the same client, which it must not overtake anyway.',
    openFirst: 'ratelimiter/TokenBucket.java',
  }),
];
const solution = parts[parts.length - 1]!.solution;

const problem: Problem = {
  id: 'rate-limiter',
  number: 18,
  title: 'Rate limiter',
  tier: 2,
  flagship: true,
  styles: ['CD', 'PM', 'DS'],
  minutes: 60,
  prompt: 'Design a rate limiter. Clients send requests to a service, and the limiter decides whether each one may go ahead, so that no client takes more than its share.',
  askTheInterviewer: [
    {
      q: 'What is the limit, exactly: how many requests in how much time?',
      answer: 'Start with one client: bursts of up to 5 requests, then one more every 200 ms.',
      importance: 'mustAsk',
      why: 'The numbers decide the algorithm and its state. A burst size plus a steady rate is a token bucket, which is where the first part starts.',
    },
    {
      q: 'Should short bursts be allowed, or must requests be spread out evenly?',
      answer: 'Short bursts are fine, up to the limit.',
      importance: 'mustAsk',
      why: 'A token bucket allows bursts. Strict pacing would need a leaky bucket that queues requests, which is a different design.',
    },
    {
      q: 'What happens to a request over the limit: reject it, or make it wait?',
      answer: 'Reject it at once. The caller gets false and can try again later.',
      importance: 'mustAsk',
      why: 'Rejecting keeps every call quick and non-blocking. Making callers wait would need a queue, timeouts and a way to cancel.',
    },
    {
      q: 'Is the limit per client, per endpoint or global?',
      answer: 'Per client for now, named by a client id string.',
      importance: 'mustAsk',
      why: 'Per-client limits mean a map from client to limiter, each with state of its own, and that map is what later parts make thread-safe.',
    },
    {
      q: 'Will different clients need different limits or different algorithms?',
      answer: 'Probably, later on.',
      importance: 'useful',
      why: 'It tells you where the variation point is: the algorithm and its numbers should sit behind an interface, chosen per client. Part 2 asks for exactly that.',
    },
    {
      q: 'Will requests arrive from many threads at once?',
      answer: 'Yes, eventually.',
      importance: 'useful',
      why: 'Every request is a check-then-act on shared state, so concurrency decides how the state is locked. Part 3 adds it.',
    },
    {
      q: 'Is it one server, or several servers sharing one limit?',
      answer: 'One process. A limit shared across servers is out of scope.',
      importance: 'useful',
      why: 'A shared limit needs a shared store with atomic updates and a network call per request. Keeping it in memory keeps the round about the algorithms and their state.',
    },
    {
      q: 'How exact must the limit be at the edge of a time window?',
      answer: 'Tell me the trade-offs as you go.',
      importance: 'useful',
      why: 'A fixed window lets twice the limit through across a boundary, and a sliding window fixes that at a memory cost. Naming the trade-off is a strong signal.',
    },
    {
      q: 'Where should the limiter get the time from?',
      answer: 'From a clock we can control in tests.',
      importance: 'useful',
      why: 'An injected `Clock` lets tests move time forward by hand, so nothing sleeps and every run gives the same answer.',
    },
    {
      q: 'What status code should a rejected request get?',
      answer: 'That is the web layer\'s business, not the limiter\'s.',
      importance: 'irrelevant',
      why: 'The limiter only answers yes or no. How a rejection is shown to the caller changes nothing in its design.',
    },
    {
      q: 'Should the limiter log every request?',
      answer: 'No.',
      importance: 'irrelevant',
      why: 'Logging is a separate concern that could wrap the limiter later. It changes neither the algorithms nor their state.',
    },
  ],
  parts,
  walkthrough: {
    requirements: {
      functional: [
        'A token bucket allows bursts up to its capacity and earns one token back every refill interval.',
        'Each client gets a limiter of its own, built from its policy or from the default policy.',
        'A policy chooses the algorithm, token bucket, fixed window or sliding window, with its own numbers.',
        '`allow(clientId)` answers at once: true lets the request through, and false rejects it.',
      ],
      nonFunctional: [
        'Each request costs O(1) time, amortized for the sliding window log.',
        'Correct under concurrent requests: no client ever gets more than its limit, and clients never wait for each other.',
        'Deterministic tests, with time from an injected `Clock`.',
        'Extensible: a new algorithm is a new class and a new policy, with no edit to `RateLimiter`.',
        'In memory, in one process.',
      ],
      outOfScope: [
        'Sharing one limit across several servers, which needs a shared store with atomic updates.',
        'Queuing or delaying requests over the limit; they are rejected at once.',
        'Removing the limiters of clients that stop calling, which a follow-up covers.',
        "Changing a client's policy while the service runs.",
      ],
    },
    useCases: [
      'A client sends a short burst, and the token bucket lets it through up to its capacity.',
      'A client keeps sending after its limit is used up, and each extra request is rejected until tokens or a new window come back.',
      'A paying client gets a bigger fixed-window limit than everyone else.',
      'A partner client is held to a strict sliding window, with no double burst at a window boundary.',
      'Many request threads check the same client at once, and exactly its limit gets through.',
    ],
    api: [
      {
        signature: 'TokenBucket(int capacity, Duration refillInterval, Clock clock)',
        description: 'A full bucket for one client. Throws `IllegalArgumentException` for a capacity below 1 or an interval that is not positive.',
      },
      { signature: 'boolean tryAcquire()', description: 'Uses up one request\'s share if there is room. It never blocks: false means reject the request.' },
      { signature: 'int availableTokens()', description: "The bucket's tokens right now, after adding those earned since the last call." },
      {
        signature: 'static LimitPolicy fixedWindow(int limit, Duration window)',
        description: 'A policy for at most `limit` requests in each window, counted from the epoch; `tokenBucket` and `slidingWindow` are its siblings. It checks the numbers at once.',
      },
      {
        signature: 'RateLimiter(LimitPolicy defaultPolicy, Map<String, LimitPolicy> clientPolicies, Clock clock)',
        description: 'Copies the client policies; every other client gets the default policy.',
      },
      {
        signature: 'boolean allow(String clientId)',
        description: "Builds the client's limiter on its first request, then asks it. Throws `NullPointerException` for a null client id.",
      },
    ],
    entities: [
      { name: 'RateLimiter', why: 'The service every request goes through. It maps each client to a limiter of its own.' },
      { name: 'LimitPolicy', why: 'An algorithm with its numbers, and the factory that builds a fresh limiter for each client.' },
      { name: 'Limiter', why: 'The strategy interface: one method, tryAcquire, that every algorithm implements.' },
      { name: 'TokenBucket', why: 'Bursts up to a capacity, refilled at a steady rate and worked out lazily from the clock.' },
      { name: 'FixedWindowCounter', why: 'A count for each window of clock time, reset when the window changes. Cheap, but it allows a double burst at a boundary.' },
      { name: 'SlidingWindowLog', why: 'The time of each recent allowed request, so any window holds at most the limit. Exact, at O(limit) memory per client.' },
      { name: 'Clock', why: 'Where every limiter reads the time. Tests pass a clock they control.' },
    ],
    diagram,
    patternsUsed: [
      {
        pattern: 'Strategy',
        why: '`Limiter` is the [[Strategy pattern|strategy]]: the token bucket, fixed window and sliding window are interchangeable classes behind one method. `RateLimiter` never names an algorithm, so a new one is a new class and a new policy, and a design check keeps it that way.',
      },
      {
        pattern: 'Factory Method',
        why: '`LimitPolicy.newLimiter(clock)` is a [[factory-method|factory method]]: each policy decides which limiter to build and with which numbers, and `RateLimiter` calls it once per client without knowing the class it gets back.',
      },
      {
        pattern: 'Static Factory Method',
        why: '`LimitPolicy.tokenBucket(5, Duration.ofMillis(200))` says which algorithm it means and checks the numbers when it runs, so a bad limit fails when the service starts, not on its first request.',
      },
      {
        pattern: 'Dependency Injection',
        why: 'The clock and the policies arrive through the constructor. Tests pass a clock they move by hand, and the racing tests pass a gated clock and a gated policy the same way.',
      },
    ],
    patternsNotUsed: [
      {
        pattern: 'Proxy',
        why: 'The limiter decides; it does not stand in front of anything. Callers often want a [[protection proxy]] around a real service instead, a `RateLimitedHandler` with the same interface that asks the limiter first, which the second extension builds.',
      },
      {
        pattern: 'Singleton',
        why: 'A static limiter would share counts between tests and between services that need different limits. Create one where the service is wired together and inject it.',
      },
      {
        pattern: 'Composite',
        why: 'A client held to both a per-second and a per-day limit needs both to agree before either is spent. A simple composite that asks each in turn would use up the first limit when the second says no, so it stays out until it is needed.',
      },
    ],
    sequence: allowSequence,
    solution,
    solutionNotes: {
      'ratelimiter/TokenBucket.java:14': 'A private lock object, not `this`, so no code outside the bucket can take it.',
      'ratelimiter/TokenBucket.java:42': 'The clock is read while holding the lock, so no request is judged at an earlier time than the one before it.',
      'ratelimiter/TokenBucket.java:61': 'A clock that stands still or steps back earns nothing, so a system clock set back cannot hand out free tokens.',
      'ratelimiter/TokenBucket.java:65': 'Time spent full earns nothing: the next token comes one interval after the bucket stops being full.',
      'ratelimiter/TokenBucket.java:74': 'Only whole intervals are used up, so the progress toward the next token carries over to the next request.',
      'ratelimiter/FixedWindowCounter.java:29': 'The window number is the time divided by the window length, so windows line up with the clock: one-minute windows start at second 0.',
      'ratelimiter/FixedWindowCounter.java:30': 'Only a later window resets the count. Without the lock, a request judged at an earlier time could move the window back and reset it.',
      'ratelimiter/SlidingWindowLog.java:33': 'Requests a full window old drop off the front. Each time is added once and removed once, so this loop is O(1) amortized.',
      'ratelimiter/SlidingWindowLog.java:39': 'Only allowed requests are logged, so a client that keeps being rejected does not push its own window forward.',
      'ratelimiter/RateLimiter.java:17': "A [[ConcurrentHashMap]]: its computeIfAbsent holds a lock for one key while the policy builds that client's limiter.",
      'ratelimiter/RateLimiter.java:28': "Map.copyOf takes a [[snapshot]], so the caller's map can change later without changing anyone's limit.",
      'ratelimiter/RateLimiter.java:35': "One line, two levels of locking: the map's lock for this key while a limiter is built, then the limiter's own lock while the request is counted.",
      'ratelimiter/LimitPolicy.java:20': 'The numbers were checked when the policy was built, and each call of this lambda makes a fresh bucket with state of its own.',
      'ratelimiter/Main.java:69': 'Every thread asks for the same client, so exactly 50 of the 800 requests pass, whatever the interleaving.',
      'ratelimiter/Main.java:73': 'Main joins every thread before it prints.',
    },
    demoOutput: demoOutput('rate-limiter-p3'),
    concurrency: `**What is shared.** The map from client to limiter, and each limiter's own state: a bucket's tokens and last refill time, a window's count, a log's request times. Every request is a [[check-then-act]]: refill, check there is room, take it. Two requests that both check before either takes can spend the same last token, and two first requests from a new client can each build a limiter, which doubles that client's limit.

**What guards it.** Two kinds of locks at two levels. The client map is a [[ConcurrentHashMap]], and \`computeIfAbsent\` builds each client's limiter at most once, because it holds a lock for that one key while the policy runs. Each limiter guards its own state with a private lock and reads the clock while holding it, so the refill, the check and the take are one step, and no request is judged at an earlier time than the one before it.

**Why a lock per client.** [[lock granularity|Lock granularity]] matters because a busy service checks the limiter on every request. One lock for the whole service would make every client wait for every other; with a lock per client, a request waits only for requests from the same client, which it must not overtake anyway. The map's own locking is finer still: it locks only while a new client's limiter is built.

**Without locks.** A token bucket can also be one \`AtomicLong\` updated with [[compare-and-set]] in a retry loop, which never blocks even when one client is very busy. It is harder to read and to get right, so start with locks and measure first.`,
    edgeCases: [
      'A burst exactly as large as the capacity passes, and the next request is rejected.',
      'A rejected request takes nothing and does not delay the next token.',
      'A bucket that has been full for a while earns nothing extra: the next token comes one interval after it stops being full.',
      'A fixed window lets through twice its limit across a window boundary, such as three requests at 0.9 s and three more at 1.0 s.',
      'A sliding window frees a request exactly one window after it was allowed, and rejected requests never count.',
      'A system clock that steps back earns no tokens and moves no window back.',
      'A limit or capacity below 1, a duration that is not positive, or a window under 1 ms fails when the policy is built.',
    ],
    testsExplained: [
      {
        test: 'progress toward the next token is kept between requests',
        proves: 'The bucket moves its refill time forward by whole intervals only, so 300 ms and then 100 ms more add up to two tokens.',
      },
      {
        test: 'time spent full does not count toward the next token',
        proves: 'A full bucket earns nothing, which a naive "tokens since the last refill" calculation gets wrong.',
      },
      {
        test: 'a fixed window allows a burst of twice its limit across a window boundary',
        proves: "It pins down the fixed window's known weakness, so nobody mistakes it for an exact limit.",
      },
      {
        test: 'a sliding window refuses the same burst across the boundary',
        proves: 'The same requests against a sliding window: the requests at 0.9 s still count at 1.0 s.',
      },
      {
        test: 'two requests from one client take turns, so only one gets its last token',
        proves: "With one request held inside the bucket's lock, a second request from the same client must wait, and exactly one of the two passes.",
      },
      {
        test: "a new client's first two requests share one limiter",
        proves: 'With the first request held while its limiter is built, the second must wait or reuse it. Building two would let both pass a limit of one.',
      },
      {
        test: "another client's request never waits while one client's is in progress",
        proves: 'Locks are per client: one lock for the whole service would make this request wait, and the test catches it.',
      },
      {
        test: 'RateLimiter never depends on a class that implements Limiter',
        proves: 'The design check behind the Strategy: the service knows the algorithms only through Limiter and LimitPolicy.',
      },
    ],
    extensions: [
      {
        whatIf: 'What if a sliding window log takes too much memory for millions of clients?',
        change:
          'Add a `SlidingWindowCounter` that keeps only two counts per client, this fixed window\'s and the previous one\'s, and weights the previous count by how much of it the sliding window still covers. A new static factory, `slidingWindowCounter`, builds it, and `RateLimiter` does not change at all, which is the Strategy paying off. The price is an estimate instead of an exact count.',
        before: pickFiles(solution, ['ratelimiter/LimitPolicy.java']),
        after: unitFiles(`${EXT}/ext-sliding-window-counter`, { only: ['LimitPolicy.java', 'SlidingWindowCounter.java'] }),
      },
      {
        whatIf: 'What if an existing service must be protected without editing it?',
        change:
          'Put a [[protection proxy]] in front of it. `RateLimitedHandler` implements the same `RequestHandler` interface, asks the limiter first, and throws `RateLimitExceededException` instead of calling the real handler when the client is over its limit. Callers keep using a `RequestHandler` and cannot tell the proxy from the real one, and the [[composition-root|composition root]] decides which they get.',
        before: pickFiles(solution, ['ratelimiter/Main.java']),
        after: unitFiles(`${EXT}/ext-rate-limited-handler`, {
          only: ['RequestHandler.java', 'RateLimitedHandler.java', 'RateLimitExceededException.java', 'Main.java'],
        }),
      },
    ],
    complexity: [
      { operation: 'allow, with a token bucket', time: 'O(1)', space: 'O(1) per client' },
      { operation: 'allow, with a fixed window', time: 'O(1)', space: 'O(1) per client' },
      { operation: 'allow, with a sliding window log', time: 'O(1) amortized: each time is added once and removed once', space: 'O(limit) per client' },
      { operation: 'the first request from a new client', time: 'O(1) on average, to build and store its limiter', space: 'O(1) more' },
      { operation: 'every client together', time: 'none', space: 'O(clients): limiters are kept until the service stops' },
    ],
    mistakes: [
      'Refilling buckets with a background thread or timer. A thread per client does not scale; work out the tokens earned from the clock on each request instead.',
      'Checking for a token and taking it as two separate steps without a lock, so two requests both see the last token and both take it.',
      "Building a new client's limiter with get and then put, so two first requests build two limiters and the client gets double its limit.",
      'One lock for the whole service, so every client waits for every other client.',
      'Keeping every request time forever in the sliding window log, so memory grows without end.',
      'Calling `System.currentTimeMillis()` inside the limiter, which makes the tests sleep and flake.',
      'Treating a fixed window as exact. It lets twice the limit through across a window boundary.',
    ],
    levelSignals: [
      {
        level: 'entry',
        signals: ['Builds a working token bucket that refills from the clock instead of a background thread.', 'Names the three algorithms and what each one costs.'],
      },
      {
        level: 'mid',
        signals: [
          'Puts the algorithms behind one interface and builds a limiter per client through a policy.',
          'Spots the check-then-act on the last token and guards each limiter with its own lock.',
        ],
      },
      {
        level: 'senior',
        signals: [
          "Explains the fixed window's boundary burst and when the sliding log's memory is worth it, with the sliding window counter as the middle ground.",
          'Locks per client, reads the clock under the lock, and discusses lock-free counters and a limit shared across servers.',
        ],
      },
    ],
  },
  followUps: [
    {
      q: 'Two requests from the same client arrive at the same moment with one token left. What happens?',
      a: "Both call `tryAcquire` on the client's bucket, but only one can hold its lock. The first refills, sees one token, takes it and returns true; the second then sees none and returns false. Without the lock, both could read one token before either took it, and both would pass.",
    },
    {
      q: 'Why not one lock for the whole rate limiter?',
      a: "It would be correct, but every client would wait for every other client's requests, and a busy service checks the limiter on every call. With a lock per client, a request waits only for others from the same client, and the map's `computeIfAbsent` locks only while a new client's limiter is built.",
    },
    {
      q: 'How would you share one limit across several servers?',
      a: "Each server's buckets see only their own traffic, so keep the counts in a shared store that updates them atomically, such as an increment with an expiry for each window. That costs a network call per request. Some systems instead give each server a slice of the limit and rebalance the slices now and then.",
    },
    {
      q: 'How would you tell a rejected client when to try again?',
      a: "Return a decision instead of a boolean, with the time until the next token or the next window. For a token bucket, that is one refill interval minus the progress already made. The protection proxy can then answer 429 Too Many Requests with a Retry-After header.",
    },
    {
      q: 'Clients come and go. How do you stop the map of limiters growing forever?',
      a: 'Remove limiters that have been idle for a while: record when each was last used and sweep the map now and then, or keep them in a [least recently used cache](/problems/lru-cache) with a size limit. A removed client starts again with a full limit, which is safe because it had gone quiet.',
    },
    {
      q: 'How would you enforce a per-second and a per-day limit together?',
      a: 'Ask both, but spend from neither unless both say yes, or a request the daily limit rejects would still use up a per-second token. That needs a way to check without taking, or both limiters locked together in a fixed order. A simpler compromise is to accept that a rejected request may use up the smaller limit.',
    },
    {
      q: 'Could you do it without locks?',
      a: 'Yes: pack a bucket\'s tokens and last refill time into one `AtomicLong` and update it with compare-and-set in a retry loop. It never blocks, which helps when one client is very busy. It is harder to read and to get right, so start with a lock and measure.',
    },
  ],
  rubric: [
    { area: 'correctness', item: "Each algorithm allows exactly its limit: the bucket's refill and cap, the fixed window's reset and the sliding window's cutoff.", weight: 20, lessonId: 'testing-demoing' },
    { area: 'threadSafety', item: "Each client's limiter has its own lock and reads the clock under it, and each limiter is built once per client.", weight: 20, lessonId: 'thread-safe-classes' },
    { area: 'extensibility', item: 'The algorithms sit behind Limiter and LimitPolicy, and RateLimiter never names one.', weight: 15, lessonId: 'encapsulate-what-varies' },
    { area: 'patterns', item: 'Strategy for the algorithms and a factory per client, with no Singleton and no background refill thread.', weight: 10, lessonId: 'strategy' },
    { area: 'validation', item: 'Limits, intervals and windows are checked when a policy is built, so a bad configuration fails at startup.', weight: 10, lessonId: 'design-by-contract' },
    { area: 'responsibilities', item: 'RateLimiter routes each client to its limiter, and each algorithm keeps only its own state.', weight: 10, lessonId: 'responsibilities' },
    { area: 'tests', item: 'Tests move a manual clock instead of sleeping, and force each race with a gated clock or policy.', weight: 10, lessonId: 'testing-concurrency' },
    { area: 'encapsulation', item: 'No public mutable state: counts, logs and locks are private to each limiter.', weight: 5, lessonId: 'encapsulation' },
  ],
};

export default problem;
