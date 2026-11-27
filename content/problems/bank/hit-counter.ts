import type { Problem, SequenceSpec, UmlDiagram } from '../../types';
import { unitFiles } from '../../java';
import { demoOutput, pickFiles, problemPart } from '../helpers';

const EXT = 'problems/hit-counter';

/** The counter's classes, one stage per part. Members a later part adds carry `since`. */
const diagram: UmlDiagram = {
  classes: [
    {
      id: 'keyed',
      name: 'KeyedHitCounter',
      typeParams: 'K',
      kind: 'class',
      x: 2,
      y: 2,
      fields: [
        { visibility: '-', name: 'clock', type: 'Clock', isFinal: true },
        { visibility: '-', name: 'maxKeys', type: 'int', isFinal: true, since: 2 },
        { visibility: '-', name: 'lock', type: 'Object', isFinal: true, since: 2 },
        { visibility: '-', name: 'byKey', type: 'Map<K, HitCounter>', isFinal: true },
        { visibility: '-', name: 'all', type: 'HitCounter', isFinal: true },
      ],
      methods: [
        { visibility: '+', name: 'hit', params: 'key: K', returns: 'void' },
        { visibility: '+', name: 'count', params: 'key: K', returns: 'int' },
        { visibility: '+', name: 'total', params: '', returns: 'int' },
        { visibility: '+', name: 'trackedKeys', params: '', returns: 'int', since: 2 },
      ],
    },
    {
      id: 'counter',
      name: 'HitCounter',
      kind: 'class',
      x: 2,
      y: 44,
      fields: [
        { visibility: '+', name: 'WINDOW_SECONDS', type: 'int', isStatic: true, isFinal: true },
        { visibility: '-', name: 'clock', type: 'Clock', isFinal: true },
        { visibility: '-', name: 'bucketSecond', type: 'long[]', isFinal: true },
        { visibility: '-', name: 'bucketHits', type: 'int[]', isFinal: true },
      ],
      methods: [
        { visibility: '+', name: 'hit', params: '', returns: 'void' },
        { visibility: '+', name: 'count', params: '', returns: 'int' },
      ],
    },
    {
      id: 'clock',
      name: 'Clock',
      kind: 'abstract',
      x: 56,
      y: 44,
      fields: [],
      methods: [{ visibility: '+', name: 'instant', params: '', returns: 'Instant', isAbstract: true }],
    },
    {
      id: 'manual',
      name: 'ManualClock',
      kind: 'class',
      x: 56,
      y: 66,
      fields: [{ visibility: '-', name: 'now', type: 'Instant' }],
      methods: [
        { visibility: '+', name: 'advance', params: 'duration: Duration', returns: 'void' },
        { visibility: '+', name: 'instant', params: '', returns: 'Instant' },
      ],
    },
  ],
  relations: [
    { id: 'r-clock', from: 'counter', to: 'clock', kind: 'association', navigable: true, label: 'clock', field: 'clock' },
    { id: 'r-manual', from: 'manual', to: 'clock', kind: 'inheritance' },
    { id: 'r-windows', from: 'keyed', to: 'counter', kind: 'composition', label: 'byKey, all', toMultiplicity: '1..*', field: 'byKey' },
  ],
  stages: [
    {
      caption: 'Part 1: HitCounter keeps 300 one-second buckets in two fixed-size arrays and reads the time from an injected Clock, which the tests move by hand.',
      add: ['counter', 'clock', 'manual', 'r-clock', 'r-manual'],
      focus: ['counter'],
    },
    { caption: 'Part 2: KeyedHitCounter keeps one HitCounter for each key, plus one more for the total.', add: ['keyed', 'r-windows'], focus: ['keyed'] },
    {
      caption: 'Part 3: one lock guards the map and every window, and a cap on keys makes the counter forget the key hit least recently.',
      add: [],
      focus: ['keyed'],
    },
  ],
};

/** A hit on a new key when the counter is full, as the final demo runs it. */
const hitSequence: SequenceSpec = {
  participants: [
    { id: 'main', label: 'main: Main' },
    { id: 'counter', label: 'counter: KeyedHitCounter' },
    { id: 'byKey', label: 'byKey: LinkedHashMap' },
    { id: 'help', label: 'help: HitCounter' },
    { id: 'all', label: 'all: HitCounter' },
    { id: 'clock', label: 'clock: Clock' },
  ],
  messages: [
    {
      from: 'main',
      to: 'counter',
      label: 'hit("/help")',
      kind: 'sync',
      caption: 'The counter has room for three keys and remembers /login, /checkout and /search, least recently hit first. A hit on /help arrives.',
    },
    {
      from: 'counter',
      to: 'byKey',
      label: 'remove("/help")',
      kind: 'sync',
      caption: 'Holding its lock, the counter takes the key out of the map, so that putting it back makes it the most recent. /help is not there.',
    },
    { from: 'byKey', to: 'counter', label: 'null', kind: 'return', caption: 'A new key, and the counter is full, so it must forget a key first.' },
    {
      from: 'counter',
      to: 'byKey',
      label: 'remove("/login")',
      kind: 'sync',
      caption: 'Every hit puts its key back at the end of the map, so the first key is the one hit least recently: /login. Its window goes with it.',
    },
    { from: 'counter', to: 'help', label: 'new HitCounter(clock)', kind: 'create', caption: 'A fresh window for /help: 300 empty buckets, the same fixed size as every other window.' },
    { from: 'counter', to: 'byKey', label: 'put("/help", help)', kind: 'sync', caption: 'The new key goes in at the end, as the most recently hit.' },
    { from: 'counter', to: 'help', label: 'hit()', kind: 'sync', caption: 'The hit goes to the window for /help.' },
    { from: 'help', to: 'clock', label: 'instant()', kind: 'sync', caption: 'The window reads the time from the injected clock, never from the system.' },
    {
      from: 'clock',
      to: 'help',
      label: '09:00:00',
      kind: 'return',
      caption: 'The bucket for this second is slot second mod 300. In a fresh window it holds no second yet, so it starts from zero and counts one.',
    },
    {
      from: 'counter',
      to: 'all',
      label: 'hit()',
      kind: 'sync',
      caption: 'The same hit counts in the total. It has its own window, so total() never adds up the keys, and the hits of /login still count.',
    },
    {
      from: 'counter',
      to: 'main',
      label: '',
      kind: 'return',
      caption: 'hit returns and releases the lock. A count on another thread runs before this hit or after it, never halfway through.',
    },
  ],
  description: 'A hit on a new key when the counter is full: forget the key hit least recently, give the new key a window, and count the hit in it and in the total.',
};

const parts = [
  problemPart('hit-counter', 1, diagram, {
    requirement: 'Part 1: count the hits of the last five minutes, using memory that stays the same however many hits arrive.',
    brief: `Build \`HitCounter\` in the \`hitcounter\` package. \`ManualClock\` is given: the tests and the demo move it forward by hand, so nothing sleeps. The tests call:

- \`new HitCounter(Clock clock)\`, which reads the time only from \`clock\`. A null clock throws \`NullPointerException\`.
- \`void hit()\` records one hit at the clock's current time.
- \`int count()\` returns the hits of the last five minutes: those from the current second and the 299 seconds before it.

Time is counted in whole seconds, so a hit at 09:00:00.900 belongs to the second 09:00:00. That hit counts until 09:04:59 and is gone at 09:05:00, exactly five minutes later.

Memory must stay the same however many hits arrive, so keep a [[circular-buffer|circular buffer]] of 300 one-second buckets in two fixed-size arrays: one for the second each bucket belongs to and one for its count. Second \`t\` uses slot \`t mod 300\`, so each slot comes round again every five minutes. Design checks make sure \`HitCounter\` keeps no collection that grows, and that no class reads the system time with \`Instant.now()\`, \`System.currentTimeMillis()\`, \`System.nanoTime()\` or a system clock.`,
    hints: [
      'A list of timestamps would work, but it grows with every hit. Give each second of the window its own bucket instead: 300 buckets cover five minutes, and second t always lands in slot t mod 300.',
      'A slot is reused every five minutes, so remember which second each bucket holds. When a hit finds its bucket holding an older second, reset the bucket to zero before adding one: that is how old hits leave without a cleanup pass.',
      "For `count()`, work out the oldest second still in the window, now minus 299, and add up every bucket whose second is at least that. Start every bucket's second at `Long.MIN_VALUE`, so an unused bucket never counts.",
    ],
    solutionNotes:
      'Two arrays of 300 form a [[circular-buffer|circular buffer]]: `bucketSecond` says which second each slot holds, and `bucketHits` how many hits it saw. A hit resets its slot when the slot still holds an older second, so old hits leave without a cleanup pass, and `count` adds up the slots whose second is still in the window. Memory is the same for ten hits or ten million, and the injected [[clock]] lets the tests put each hit on an exact second.',
    openFirst: 'hitcounter/HitCounter.java',
  }),
  problemPart('hit-counter', 2, diagram, {
    requirement: 'Part 2: count hits for each key, such as an endpoint or a user, and in total.',
    brief: `Build \`KeyedHitCounter<K>\`, which counts hits for each key, such as an endpoint or a user, over the same five-minute window. Keep \`HitCounter\` from part 1. The tests call:

- \`new KeyedHitCounter<>(Clock clock)\`; a null clock throws \`NullPointerException\`.
- \`void hit(K key)\` records one hit for the key, now.
- \`int count(K key)\` returns the key's hits in the last five minutes, and 0 for a key never hit.
- \`int total()\` returns the hits for every key together in the last five minutes.

A key can be any type with \`equals\` and \`hashCode\`, and a null key throws \`NullPointerException\`. Old hits leave each key's window exactly as in part 1. A design check makes sure \`KeyedHitCounter\` uses \`HitCounter\` instead of writing the window logic again.`,
    hints: [
      "One key's window is exactly what `HitCounter` already does, so keep a map from each key to its own `HitCounter`, created the first time the key is hit.",
      "`computeIfAbsent` creates a key's counter and hits it in one line. For a key never hit, `count` should return 0 without adding the key to the map.",
      'Adding up every key for `total()` works, but it costs one window per key. One more `HitCounter` that every hit also goes to gives the total in a single count.',
    ],
    solutionNotes:
      '`KeyedHitCounter` reuses `HitCounter` by composition: a `HashMap` holds one window per key, built on its first hit, and one more window, `all`, sees every hit. `total()` then costs one window instead of one per key, and a key that is never hit costs nothing. The map still grows with every new key, which part 3 has to fix.',
    openFirst: 'hitcounter/KeyedHitCounter.java',
  }),
  problemPart('hit-counter', 3, diagram, {
    requirement: 'Part 3: many threads now share one counter, and keys come from outside, so make it thread-safe and keep its memory bounded.',
    brief: `Many request threads will now share one \`KeyedHitCounter\`, and keys such as user ids come from outside, so nothing limits how many appear. Make the counter [[thread-safe]], and cap the keys it remembers:

- \`new KeyedHitCounter<>(Clock clock, int maxKeys)\` remembers at most \`maxKeys\` keys; a cap below 1 throws \`IllegalArgumentException\`. \`new KeyedHitCounter<>(Clock clock)\` keeps working, with no cap.
- When a hit on a new key finds the counter full, the counter first forgets the key hit least recently, window and all. Only a hit makes a key recent; \`count\` does not.
- A forgotten key counts 0, and if it is hit again, it starts from zero. \`total()\` still counts the hits of forgotten keys.
- \`int trackedKeys()\` returns how many keys the counter remembers right now.

Forgetting the right key needs the order of every key, so one lock guards the whole counter, and every public method takes it, \`count\`, \`total\` and \`trackedKeys\` included. The racing tests hold one thread in the middle of a call, inside a key's \`hashCode\`, and check that a second thread waits for the lock instead of running alongside, even when it asks about another key. They run 50 times, so a fix that works only sometimes will fail.`,
    hints: [
      'A `LinkedHashMap` keeps its keys in the order they were put in. If every hit removes its key and puts it back, the first key is always the one hit least recently, and its key set\'s iterator removes it in O(1).',
      'Take one private lock object in every public method. A `ConcurrentHashMap` would make each lookup safe, but forgetting the least recent key reads the order of all of them, so the map, the order and the windows must change together.',
      "Look the key up only while you hold the lock: a key's `hashCode` runs inside the map, and that is where the racing tests hold a thread. The null check can come first, outside the lock.",
    ],
    solutionNotes:
      'One private lock guards the map, the order of the keys and every window, because forgetting a key is a [[check-then-act]] across all of them: is the counter full, which key is oldest, remove it, add the new one. A [[linked-hash-map|LinkedHashMap]] keeps the keys from least to most recently hit, since each hit removes its key and puts it back, so forgetting is O(1). Memory is now bounded by the cap: at most `maxKeys` windows plus the total, each of 300 buckets.',
    openFirst: 'hitcounter/KeyedHitCounter.java',
  }),
];

const solution = parts[parts.length - 1]!.solution;

const problem: Problem = {
  id: 'hit-counter',
  number: 12,
  title: 'Hit counter',
  tier: 1,
  flagship: false,
  styles: ['DS'],
  minutes: 45,
  prompt: 'Design a hit counter for a website: it records each hit and can say how many hits arrived in the last five minutes.',
  askTheInterviewer: [
    {
      q: 'Is the window the last five minutes up to now, or fixed five-minute blocks?',
      answer: 'The last five minutes up to now. The count changes every second as old hits leave.',
      importance: 'mustAsk',
      why: 'A sliding window rules out one counter that resets every five minutes, and "every second" already hints at the bucket size.',
    },
    {
      q: 'How precise must the count be? Is one second enough?',
      answer: 'Seconds are fine. A hit at 09:00:00.900 can count as 09:00:00.',
      importance: 'mustAsk',
      why: 'One-second precision is what lets 300 buckets replace one timestamp per hit, which is the heart of the design.',
    },
    {
      q: 'How much traffic should it handle?',
      answer: 'Bursts of thousands of hits a second, and memory must not grow with traffic.',
      importance: 'mustAsk',
      why: 'It rules out a queue that keeps every timestamp and points to a [[circular-buffer|circular buffer]] of counts.',
    },
    {
      q: 'Do we count in total, or per page or user?',
      answer: 'Per key, such as an endpoint or a user, and in total.',
      importance: 'mustAsk',
      why: 'Counting per key multiplies memory by the number of keys, which is why part 3 needs a cap.',
    },
    {
      q: 'Will several threads record hits at once?',
      answer: 'In the end, yes: every request thread of a web server. Start with one thread.',
      importance: 'mustAsk',
      why: 'It decides the locking, and part 3 adds it. Each hit is a [[read-modify-write]] on a bucket, so without a lock, hits can be lost.',
    },
    {
      q: 'Can the number of keys grow without limit?',
      answer: 'Keys come from outside, such as user ids, so assume nothing limits them. Memory must stay bounded anyway.',
      importance: 'useful',
      why: 'It calls for a cap, and for a rule about which key to forget: the one hit least recently.',
    },
    {
      q: 'When the counter forgets a key, does the total lose its hits too?',
      answer: 'No. The total stays exact.',
      importance: 'useful',
      why: 'Then the total cannot be the sum of the keys still remembered, so it needs its own window.',
    },
    {
      q: 'Does reading a count make a key recent?',
      answer: 'No. Only hits do.',
      importance: 'useful',
      why: 'Otherwise a dashboard that reads every key would keep them all alive, and the cap would forget the wrong ones.',
    },
    {
      q: 'Where does the time come from?',
      answer: 'Your choice, but the tests must not wait five minutes.',
      importance: 'useful',
      why: 'It calls for an injected [[clock]], so the tests can move time by hand.',
    },
    {
      q: 'Is each hit recorded at the moment it arrives, or can it carry an older time?',
      answer: 'At the moment it arrives, so time only moves forward.',
      importance: 'useful',
      why: 'A hit stamped in the past could land in a bucket that has already moved on to a newer second. Recording "now" avoids that case.',
    },
    {
      q: 'Should the dashboard show a chart of the counts?',
      answer: 'The dashboard belongs to another team.',
      importance: 'irrelevant',
      why: 'Drawing the counts is a front-end question; the round is about counting them.',
    },
    {
      q: 'Which web framework serves the pages?',
      answer: 'It does not matter.',
      importance: 'irrelevant',
      why: 'The counter only needs a call for each hit, and nothing in its design depends on the framework.',
    },
  ],
  parts,
  walkthrough: {
    requirements: {
      functional: [
        'hit() records a hit now, and count() returns the hits of the last five minutes: the current second and the 299 before it.',
        'Count hits for each key, such as an endpoint or a user, and in total across every key.',
        'Remember at most a set number of keys, forgetting the key hit least recently to make room for a new one.',
        'Keep the total exact, even after a key is forgotten.',
      ],
      nonFunctional: [
        'Bounded memory: 300 buckets per window whatever the traffic, and at most maxKeys windows.',
        'Thread-safe: many request threads share one counter, and no hit is ever lost.',
        'Deterministic: time comes from an injected Clock, so tests put hits on exact seconds without sleeping.',
        'Fast: hit is O(1), and count reads 300 buckets, a constant that does not grow with traffic.',
      ],
      outOfScope: [
        'Counting across several servers, which needs shared storage or merged counts.',
        'Saving counts to disk so they survive a restart.',
        'Windows other than five minutes, which the first extension adds.',
        'Precision finer than one second.',
      ],
    },
    useCases: [
      'A web server calls hit() for every request, and a dashboard shows count() for the last five minutes.',
      'Each endpoint gets its own count, and the total shows the load on the whole site.',
      'A burst of hits from thousands of user ids never grows the counter past its cap.',
      'Many request threads hit one shared counter at once, and every hit is counted.',
    ],
    api: [
      { signature: 'HitCounter(Clock clock)', description: 'A window of 300 one-second buckets that reads the time from the clock. Throws NullPointerException without a clock.' },
      { signature: 'void hit()', description: "Records one hit in the bucket for the clock's current second, first resetting the bucket if it still holds an older second." },
      { signature: 'int count()', description: 'The hits from the current second and the 299 before it, found by reading 300 buckets, however many hits arrived.' },
      {
        signature: 'KeyedHitCounter(Clock clock, int maxKeys)',
        description: 'Counts per key and in total, remembering at most maxKeys keys. Throws IllegalArgumentException for a cap below 1; the one-argument constructor has no cap.',
      },
      {
        signature: 'void hit(K key)',
        description: 'Records one hit for the key and in the total, and makes the key the most recently hit. A new key that finds the counter full first makes it forget the key hit least recently.',
      },
      { signature: 'int count(K key)', description: "The key's hits in the last five minutes: 0 for a key never hit or already forgotten. Counting does not make a key recent." },
      { signature: 'int total()', description: 'Every hit of the last five minutes, including the hits of forgotten keys.' },
      { signature: 'int trackedKeys()', description: 'How many keys the counter remembers right now, never more than the cap.' },
    ],
    entities: [
      { name: 'HitCounter', why: 'One sliding window: 300 buckets in two fixed-size arrays, filled using the time from the injected clock.' },
      { name: 'KeyedHitCounter', why: 'One window per key plus one for the total, with the cap on keys, the order of the keys and the lock.' },
      { name: 'Clock', why: "Where the time comes from. Java's Clock is an abstract class, so a test can pass its own." },
      { name: 'ManualClock', why: 'A clock that moves only when a test or the demo calls advance, so every hit lands on an exact second.' },
    ],
    diagram,
    patternsUsed: [
      {
        pattern: 'Dependency Injection',
        why: 'Every window reads the time from the `Clock` passed to its constructor. The tests pass a `ManualClock` and put hits on exact seconds, so a five-minute window is tested in microseconds, and a design check keeps the system time out.',
      },
      {
        pattern: 'Pessimistic Locking',
        why: 'Each call takes the counter\'s one lock before it reads or changes anything and holds it to the end. Hits are cheap and frequent, so retrying on conflict would buy nothing, and a lock makes forgetting a key and both bucket updates one step.',
      },
    ],
    patternsNotUsed: [
      {
        pattern: 'Composite',
        why: '`KeyedHitCounter` holds many `HitCounter`s, but it is not a Composite: it has its own methods, which take a key, and its total comes from a window of its own rather than from adding up its parts. Summing the parts would also lose the hits of forgotten keys.',
      },
      {
        pattern: 'Strategy',
        why: 'There is one way to count: one-second buckets. The window\'s length is data, which the first extension passes to the constructor. A strategy would earn its place only if callers had to choose between algorithms, such as exact timestamps against buckets.',
      },
      {
        pattern: 'Observer',
        why: 'Nobody needs to hear about each hit, and a dashboard asks for counts when it draws. Alerts on a spike could subscribe later, but telling listeners on every hit would cost more than the hit itself.',
      },
      {
        pattern: 'Optimistic Locking',
        why: 'An optimistic update would read a bucket, compute, and retry if another thread got there first. Hits on a busy counter conflict all the time, so the retries would pile up, and the order of the keys still needs one lock across the whole map.',
      },
      {
        pattern: 'Singleton',
        why: 'A site may keep one counter for pages and another for users, and every test builds its own. Create each counter where it is needed and pass it to the code that records hits.',
      },
    ],
    sequence: hitSequence,
    solution,
    solutionNotes: {
      'hitcounter/HitCounter.java:13': 'Two arrays of 300, allocated once: which second each bucket holds, and how many hits it saw. Memory never grows with traffic.',
      'hitcounter/HitCounter.java:18': 'No bucket starts out holding a real second, so an unused bucket can never count.',
      'hitcounter/HitCounter.java:24': 'Second t always lands in slot t mod 300, so each slot comes round again every five minutes. `floorMod` keeps the slot in range even for a negative second.',
      'hitcounter/HitCounter.java:25': 'The slot still holds an older second, so its hits have left the window. Reset it before counting this hit: old hits leave without a cleanup pass.',
      'hitcounter/HitCounter.java:34': 'The oldest second still counted. The current second and the 299 before it make exactly five minutes.',
      'hitcounter/HitCounter.java:37': 'A bucket counts only while its second is in the window, so after a quiet hour every bucket simply stops counting.',
      'hitcounter/KeyedHitCounter.java:16': 'A private lock object, not `this`, so no code outside the counter can take it and stall every caller.',
      'hitcounter/KeyedHitCounter.java:18': 'A `LinkedHashMap` keeps keys in the order they were put in. Every hit puts its key back, so the order runs from least to most recently hit.',
      'hitcounter/KeyedHitCounter.java:39': 'The lookup, forgetting a key and both bucket updates all happen under the one lock, so another thread sees the whole hit or none of it.',
      'hitcounter/KeyedHitCounter.java:40': 'Remove, then put back: putting the key in again moves it to the end of the order, which makes it the most recent.',
      'hitcounter/KeyedHitCounter.java:42': 'Only a new key can make the counter forget one, so a hit on a remembered key never loses anything.',
      'hitcounter/KeyedHitCounter.java:47': 'The total has its own window, so it keeps the hits of forgotten keys, and total() never adds up the keys.',
      'hitcounter/KeyedHitCounter.java:54': '`count` takes the lock too: it reads buckets that a hit may be resetting, and a map that a hit may be changing.',
      'hitcounter/KeyedHitCounter.java:79': 'The first key in the map is the one hit least recently, and removing it through the iterator is O(1).',
      'hitcounter/Main.java:27': 'Main joins every thread before it prints, so /search shows exactly 10,000 hits, with none lost.',
    },
    demoOutput: demoOutput('hit-counter-p3'),
    concurrency: `**What is shared.** One \`KeyedHitCounter\`: its map of windows, the order of its keys, the total's window, and every bucket in every window. Each hit is a [[read-modify-write]] on a bucket, so two threads can both read 41 and both write 42, a [[lost-update|lost update]]. Forgetting a key is a [[check-then-act]] across the whole map: is it full, which key is oldest, remove it, add the new one.

**What guards it.** One private lock object, taken by every public method. The order of the keys spans every key, so per-key locks or a [[concurrent-hash-map|ConcurrentHashMap]] on its own cannot keep it right, and \`count\` takes the lock too because it reads buckets that a hit may be resetting. The racing tests hold one thread inside the lock and check that a second thread waits, even for a different key.

**Why one lock is enough.** A hit holds the lock for one map lookup and two bucket updates, and a count for one pass over 300 buckets, so every hold is short. If threads did queue for it, the next step is [[lock-striping|striping]]: shards chosen by the key's hash code, each with its own lock and its own cap, which the second extension builds. The cost is that the least recently hit key is chosen within a shard, not across all keys.

**What would not work.** \`AtomicInteger\` buckets make one increment safe, but resetting a bucket for a new second and adding to it are two steps that must happen together. A [[long-adder|LongAdder]] per bucket has the same gap, and neither one helps with the order of the keys.`,
    edgeCases: [
      'A hit exactly five minutes old: one at 09:00:00 counts until 09:04:59 and is gone at 09:05:00.',
      'A slot reused five minutes or more later is reset before it counts, so two laps of the buffer never mix.',
      'Milliseconds do not matter: a hit at 09:00:00.999 belongs to the second 09:00:00.',
      'After a long quiet spell, every bucket holds an old second, so the count is zero without any cleanup.',
      'A key never hit, or already forgotten, counts 0, and counting it does not add it.',
      'A forgotten key that is hit again starts from zero, while the total keeps its old hits.',
      'A cap of one key: each new key replaces the last.',
      'A null clock or key and a cap below one are refused before anything changes.',
    ],
    testsExplained: [
      {
        test: 'a hit exactly five minutes old no longer counts',
        proves: 'The window is the current second and the 299 before it, exactly five minutes, with no off-by-one at either end.',
      },
      { test: 'hits two laps apart never mix', proves: 'A slot that comes round again is reset before it counts, so hits from ten minutes ago never add to the current bucket.' },
      {
        test: 'one hit in every second of the window gives 300, and the oldest leaves one second later',
        proves: 'All 300 slots are in use at once, and the window slides by exactly one bucket each second.',
      },
      { test: "old hits leave each key's window exactly as in part 1", proves: "Each key's window behaves like a HitCounter, because it is one." },
      {
        test: 'with room for two keys, a third key makes the counter forget the key hit least recently',
        proves: 'The cap keeps memory bounded, and the key it forgets is chosen by hits.',
      },
      { test: 'counting a key does not make it recent', proves: 'Only a hit moves a key in the order, so a dashboard that reads counts cannot keep keys alive.' },
      { test: 'total still counts the hits of a forgotten key', proves: 'The total has its own window, so forgetting a key loses its own count, never the site total.' },
      {
        test: 'a count waits while another thread is in the middle of a hit',
        proves: 'Reads take the same lock as hits, even for a different key. With one thread held inside a hit, a count on another thread must wait for it.',
      },
      {
        test: 'two hits on one new key at the same moment wait for each other, and both count',
        proves: 'Building a new key\'s window is guarded too, so two first hits never build two windows and lose one of them.',
      },
      {
        test: 'HitCounter keeps its hits in fixed-size arrays, so its memory never grows with traffic',
        proves: 'A reflection check rules out a list or a queue of timestamps.',
      },
    ],
    extensions: [
      {
        whatIf: 'What if one counter needs the last ten seconds and another the last hour?',
        change:
          'Make the window a constructor argument: `HitCounter(Clock, Duration window)` sizes both arrays to one bucket per second and uses that length wherever part 1 used 300. The one-argument constructor keeps five minutes, so `KeyedHitCounter` does not change. Memory still never grows with traffic, but it now grows with the window: an hour costs 3,600 buckets, and a day would call for coarser buckets, such as one per minute.',
        before: pickFiles(solution, ['hitcounter/HitCounter.java']),
        after: unitFiles(`${EXT}/ext-configurable-window`, { only: ['HitCounter.java'] }),
      },
      {
        whatIf: 'What if profiling shows request threads queuing for the one lock?',
        change:
          '`ShardedHitCounter` splits the keys across several `KeyedHitCounter`s, each with its own lock and its own cap, and sends each key to the shard its hash code picks. Threads that hit keys in different shards never wait for each other, and `total()` adds up the shards. The price is that the key to forget is chosen within a shard, not across every key, and a total read while hits arrive is not one instant\'s figure.',
        before: pickFiles(solution, ['hitcounter/Main.java']),
        after: unitFiles(`${EXT}/ext-sharded`, { only: ['ShardedHitCounter.java', 'Main.java'] }),
      },
    ],
    complexity: [
      { operation: 'hit() on one window', time: 'O(1): the slot comes from arithmetic', space: 'O(1)' },
      { operation: 'count() on one window', time: 'O(W) for W = 300 buckets, a constant however many hits arrived', space: 'O(1)' },
      { operation: 'hit(key)', time: 'O(1) on average: one map lookup, at most one key forgotten, two bucket updates', space: "O(W) when a new key gets its window" },
      { operation: 'count(key) and total()', time: 'O(W)', space: 'O(1)' },
      { operation: 'the whole counter', time: 'none', space: 'O(maxKeys × W): two arrays of 300 for each remembered key, plus one pair for the total' },
    ],
    mistakes: [
      "Keeping every hit's timestamp in a queue. It is exact, but memory grows with traffic: a million hits a minute means five million timestamps.",
      'Reusing a slot without checking which second it holds, so hits from five minutes ago add to the new ones.',
      'An off-by-one at the edge of the window, so a hit exactly five minutes old still counts.',
      'Reading `Instant.now()` inside the counter, so the tests must sleep for minutes or cannot check the edges at all.',
      'Locking `hit` but not `count`, or giving each key its own lock. A count reads buckets that a hit may be resetting, and the cap needs the order of every key.',
      'Computing the total from the keys still remembered, so forgetting a key also drops its hits from the total.',
    ],
    levelSignals: [
      {
        level: 'entry',
        signals: [
          'Counts the last five minutes correctly, edges included, with a queue of timestamps or with buckets.',
          'Injects the clock, or at least explains why the tests need to control time.',
        ],
      },
      {
        level: 'mid',
        signals: [
          'Uses a circular buffer of one-second buckets, explains why its memory is fixed, and resets a reused slot correctly.',
          'Reuses HitCounter for each key and keeps a separate window for the total.',
        ],
      },
      {
        level: 'senior',
        signals: [
          'Sees that the cap needs one order across every key, so one lock guards the whole counter, and explains why atomic buckets are not enough.',
          'Discusses sharding with its cost to the order of the keys, and how counts would be merged across servers.',
        ],
      },
    ],
  },
  followUps: [
    {
      q: 'Why not keep a queue of timestamps and drop the old ones?',
      a: 'It is exact and simple, and fine for light traffic. But memory grows with traffic, one entry per hit, and every call has to drop the old entries first. Buckets fix memory at 300 counts per window, at the price of one-second precision.',
    },
    {
      q: 'Why does count take the lock when it only reads?',
      a: 'A hit may be resetting the same bucket, so a count without the lock could read the new second with the old number of hits. With the cap, a hit can also be removing a key from the map while a count looks it up. And without a lock, Java does not even promise that the reading thread sees the other thread\'s writes.',
    },
    {
      q: 'How would you count hits across ten servers?',
      a: 'Each server keeps its own counter, and something merges them: either every server pushes its per-second buckets to a shared store, or the dashboard asks every server and adds the answers. Bucketed counts merge easily, because the buckets for one second simply add up. A shared store such as Redis can also hold one counter per second that expires after five minutes.',
    },
    {
      q: 'How would you make a single very hot key cheaper to hit?',
      a: 'Give each thread, or each of a few stripes, its own buckets for that key, and add them up when someone counts. Hits then rarely contend, and only counts pay, which is the idea behind [[long-adder|LongAdder]]. Sharding by key, as in the second extension, does not help here, because every hit lands on the same shard.',
    },
    {
      q: 'What if the window must be a day?',
      a: 'One-second buckets for a day would be 86,400 counts per key. Use coarser buckets instead, such as one per minute, which keeps it to 1,440 counts, and accept that the window then moves a minute at a time. Several windows can also share the buckets: the last minute and the last hour can both be added up from the same per-second counts.',
    },
    {
      q: 'How would you test this without waiting five minutes?',
      a: 'Inject the clock. These tests pass a `ManualClock` and move it by exact seconds, so five minutes pass in microseconds and every edge is checked to the second. The racing tests hold one thread inside the lock on purpose instead of hoping for a race.',
    },
  ],
  rubric: [
    { area: 'correctness', item: 'The window counts the current second and the 299 before it, resets reused slots, and keeps the total exact.', weight: 20, lessonId: 'testing-demoing' },
    { area: 'threadSafety', item: 'One lock guards the map, the order of the keys and every window, and every method takes it, count included.', weight: 20, lessonId: 'thread-safe-classes' },
    { area: 'responsibilities', item: 'HitCounter owns one window; KeyedHitCounter reuses it for each key and owns the cap, the order and the lock.', weight: 15, lessonId: 'responsibilities' },
    { area: 'patterns', item: 'The clock is injected, and no Singleton or extra interfaces appear where the problem does not need them.', weight: 10, lessonId: 'dependency-injection' },
    { area: 'encapsulation', item: 'The buckets, the map and the lock stay private, so nothing outside can change a count or take the lock.', weight: 10, lessonId: 'encapsulation' },
    { area: 'validation', item: 'A null clock or key and a cap below one fail fast with clear exceptions.', weight: 10, lessonId: 'error-handling' },
    { area: 'tests', item: 'Tests move a manual clock to exact seconds, and racing tests hold a thread inside the lock instead of hoping for a race.', weight: 15, lessonId: 'testing-concurrency' },
  ],
};

export default problem;
