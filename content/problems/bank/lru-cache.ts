import type { Problem, SequenceSpec, UmlDiagram } from '../../types';
import { unitFiles } from '../../java';
import { demoOutput, pickFiles, problemPart } from '../helpers';

const EXT = 'problems/lru-cache';

/** The cache's classes, one stage per part. Members a later part adds carry `since`. */
const diagram: UmlDiagram = {
  classes: [
    {
      id: 'cache',
      name: 'LruCache',
      typeParams: 'K, V',
      kind: 'class',
      x: 2,
      y: 2,
      fields: [
        { visibility: '-', name: 'capacity', type: 'int', isFinal: true },
        { visibility: '-', name: 'clock', type: 'Clock', isFinal: true, since: 1 },
        { visibility: '-', name: 'listener', type: 'EvictionListener<? super K, ? super V>', isFinal: true, since: 2 },
        { visibility: '-', name: 'lock', type: 'ReentrantLock', isFinal: true, since: 2 },
        { visibility: '-', name: 'index', type: 'Map<K, Node<K, V>>', isFinal: true },
        { visibility: '-', name: 'recency', type: 'RecencyList<K, V>', isFinal: true },
      ],
      methods: [
        { visibility: '+', name: 'get', params: 'key: K', returns: 'Optional<V>' },
        { visibility: '+', name: 'put', params: 'key: K, value: V', returns: 'void' },
        { visibility: '+', name: 'put', params: 'key: K, value: V, timeToLive: Duration', returns: 'void', since: 1 },
        { visibility: '+', name: 'purgeExpired', params: '', returns: 'int', since: 1 },
        { visibility: '+', name: 'size', params: '', returns: 'int' },
        { visibility: '+', name: 'keys', params: '', returns: 'List<K>' },
      ],
    },
    {
      id: 'list',
      name: 'RecencyList',
      typeParams: 'K, V',
      kind: 'class',
      x: 80,
      y: 2,
      fields: [
        { visibility: '-', name: 'head', type: 'Node<K, V>', isFinal: true },
        { visibility: '-', name: 'tail', type: 'Node<K, V>', isFinal: true },
      ],
      methods: [
        { visibility: '~', name: 'addFirst', params: 'node: Node<K, V>', returns: 'void' },
        { visibility: '~', name: 'unlink', params: 'node: Node<K, V>', returns: 'void' },
        { visibility: '~', name: 'moveToFront', params: 'node: Node<K, V>', returns: 'void' },
        { visibility: '~', name: 'last', params: '', returns: 'Node<K, V>' },
        { visibility: '~', name: 'nodes', params: '', returns: 'List<Node<K, V>>' },
        { visibility: '~', name: 'keys', params: '', returns: 'List<K>' },
      ],
    },
    {
      id: 'node',
      name: 'Node',
      typeParams: 'K, V',
      kind: 'class',
      x: 80,
      y: 36,
      fields: [
        { visibility: '~', name: 'NEVER', type: 'Instant', isStatic: true, isFinal: true, since: 1 },
        { visibility: '~', name: 'key', type: 'K', isFinal: true },
        { visibility: '~', name: 'value', type: 'V' },
        { visibility: '~', name: 'expiresAt', type: 'Instant', since: 1 },
        { visibility: '~', name: 'prev', type: 'Node<K, V>' },
        { visibility: '~', name: 'next', type: 'Node<K, V>' },
      ],
      methods: [{ visibility: '~', name: 'isExpiredAt', params: 'now: Instant', returns: 'boolean', since: 1 }],
    },
    {
      id: 'clock',
      name: 'Clock',
      kind: 'abstract',
      x: 2,
      y: 50,
      fields: [],
      methods: [{ visibility: '+', name: 'instant', params: '', returns: 'Instant', isAbstract: true }],
    },
    {
      id: 'listener',
      name: 'EvictionListener',
      typeParams: 'K, V',
      kind: 'interface',
      x: 40,
      y: 70,
      fields: [],
      methods: [{ visibility: '+', name: 'onEviction', params: 'key: K, value: V, cause: EvictionCause', returns: 'void', isAbstract: true }],
    },
    {
      id: 'cause',
      name: 'EvictionCause',
      kind: 'enum',
      x: 2,
      y: 70,
      fields: [],
      methods: [],
      constants: ['CAPACITY', 'EXPIRED'],
    },
  ],
  relations: [
    { id: 'r-recency', from: 'cache', to: 'list', kind: 'composition', label: 'recency', toMultiplicity: '1', field: 'recency', fromSide: 'right', toSide: 'left' },
    { id: 'r-index', from: 'cache', to: 'node', kind: 'association', navigable: true, label: 'index', toMultiplicity: '0..*', field: 'index', fromSide: 'right', toSide: 'left' },
    { id: 'r-links', from: 'list', to: 'node', kind: 'association', navigable: true, label: 'head, tail', field: 'head', fromSide: 'bottom', toSide: 'top' },
    { id: 'r-clock', from: 'cache', to: 'clock', kind: 'association', navigable: true, label: 'clock', field: 'clock', fromSide: 'bottom', toSide: 'top' },
    { id: 'r-listener', from: 'cache', to: 'listener', kind: 'association', navigable: true, label: 'listener', field: 'listener', fromSide: 'bottom', toSide: 'top' },
    { id: 'r-cause', from: 'listener', to: 'cause', kind: 'dependency', fromSide: 'left', toSide: 'right' },
  ],
  stages: [
    {
      caption: "Part 1: a HashMap finds each key's node, and a doubly linked list keeps the nodes in recency order.",
      add: ['cache', 'list', 'node', 'r-recency', 'r-index', 'r-links'],
      focus: ['cache', 'list'],
    },
    { caption: 'Part 2: each node gets an expiry time, checked against an injected Clock.', add: ['clock', 'r-clock'], focus: ['clock', 'node'] },
    {
      caption: 'Part 3: one lock guards the map and the list, and a listener hears about every eviction.',
      add: ['listener', 'cause', 'r-listener', 'r-cause'],
      focus: ['cache', 'listener'],
    },
  ],
};

/** A put into a full cache: one lookup, one eviction from the tail, one insert at the front, then the listener. */
const putSequence: SequenceSpec = {
  participants: [
    { id: 'main', label: 'main: Main' },
    { id: 'cache', label: 'cache: LruCache' },
    { id: 'index', label: 'index: HashMap' },
    { id: 'list', label: 'recency: RecencyList' },
    { id: 'listener', label: 'listener: EvictionListener' },
  ],
  messages: [
    { from: 'main', to: 'cache', label: 'put(3, "Chen")', kind: 'sync', caption: 'The cache holds users 1 and 2 and is full. A caller stores user 3.' },
    { from: 'cache', to: 'index', label: 'get(3)', kind: 'sync', caption: 'Holding its lock, the cache looks the key up. There is no node for user 3, so this is a new entry.' },
    { from: 'index', to: 'cache', label: 'null', kind: 'return', caption: 'A miss, so the cache must make room before it adds the entry.' },
    { from: 'cache', to: 'list', label: 'last()', kind: 'sync', caption: 'The tail of the list is the least recently used entry, found in O(1).' },
    { from: 'list', to: 'cache', label: 'node 1', kind: 'return', caption: 'It is user 1, and it has not expired, so the cause will be CAPACITY.' },
    { from: 'cache', to: 'index', label: 'remove(1)', kind: 'sync', caption: 'The private evict method drops user 1 from the map.' },
    {
      from: 'cache',
      to: 'list',
      label: 'unlink(node 1)',
      kind: 'sync',
      caption: 'In the same step it unlinks user 1 from the list, in O(1), because the node knows both of its neighbors.',
    },
    { from: 'cache', to: 'index', label: 'put(3, node 3)', kind: 'sync', caption: 'The new node goes into the map.' },
    { from: 'cache', to: 'list', label: 'addFirst(node 3)', kind: 'sync', caption: 'It also goes to the front of the list, as the most recently used entry.' },
    {
      from: 'cache',
      to: 'listener',
      label: 'onEviction(1, "Ana", CAPACITY)',
      kind: 'sync',
      caption: 'Only after releasing its lock does the cache tell the listener, so a slow listener never makes other threads wait.',
    },
    { from: 'listener', to: 'cache', label: '', kind: 'return', caption: 'The listener returns. Had it thrown, the cache would already be consistent.' },
    { from: 'cache', to: 'main', label: '', kind: 'return', caption: 'put returns. The cache holds users 3 and 2, with 3 the most recently used.' },
  ],
  description: 'A put into a full cache: one lookup, one eviction from the tail, one insert at the front, then the listener.',
};

const parts = [
  problemPart('lru-cache', 1, diagram, {
    requirement: 'Part 1: build a cache with a fixed capacity whose get and put both run in O(1) time; when it is full, it evicts the least recently used entry.',
    brief: `Build \`LruCache<K, V>\` in the \`lrucache\` package. The starter fixes the methods the tests call:

- \`new LruCache<>(int capacity)\` creates an empty cache. Throw \`IllegalArgumentException\` for a capacity below 1.
- \`Optional<V> get(K key)\` returns the value and makes that entry the most recently used. A missing key returns \`Optional.empty()\` and changes nothing, not even the order.
- \`void put(K key, V value)\` stores the entry as the most recently used. If the key is already there, replace its value and evict nothing. If the key is new and the cache is full, [[eviction|evict]] the least recently used entry first.
- \`int size()\` counts the entries, and \`List<K> keys()\` lists their keys from most to least recently used, in a list callers cannot change. Calling \`keys()\` does not count as a use.

Null keys and null values throw \`NullPointerException\`. Both \`get\` and \`put\` must run in [[big-o|O(1)]] time, so build your own [[doubly linked list]] of nodes, with a \`HashMap\` from each key to its node. Two design checks enforce the shape: no class in \`lrucache\` may use \`LinkedHashMap\` or \`LinkedList\`, because the round is about the list you build, and no class may have a public instance field.

For example, with capacity 2: \`put("ana", 1)\`, \`put("ben", 2)\` and \`get("ana")\`, then \`put("cara", 3)\` evicts \`ben\`, and \`keys()\` returns \`[cara, ana]\`.`,
    hints: [
      'Two structures answer two questions. A HashMap answers "where is this key\'s entry?" in O(1), and a doubly linked list answers "which entry was used least recently?" in O(1): it is the one at the tail.',
      'Keep each node in both structures at once: the map\'s value is the node itself. Then `get` finds the node through the map and moves it to the front of the list by relinking its neighbors, with no search.',
      'Put a dummy node at each end of the list, so `addFirst` and `unlink` never check for null. To evict, take the node before the dummy tail, unlink it, and remove its key from the map: that is why each node stores its key.',
    ],
    solutionNotes:
      'Each `Node` lives in two places at once: the map finds it by key, and the list keeps it in recency order. `RecencyList` hides the pointer work behind `addFirst`, `unlink` and `moveToFront`, and its [[sentinel node|sentinel nodes]] remove every null check. One private `discard` method removes a node from the map and the list together, so the two can never disagree.',
    openFirst: 'lrucache/LruCache.java',
  }),
  problemPart('lru-cache', 2, diagram, {
    requirement: 'Part 2: some entries should expire, so let put take a time to live, read the time from an injected clock, and treat expired entries as gone.',
    brief: `Entries can now carry a [[time to live]]. Keep everything from part 1, and add:

- \`new LruCache<>(int capacity, Clock clock)\`, which reads the time only from \`clock\`; a null clock throws \`NullPointerException\`. \`new LruCache<>(int capacity)\` keeps working and uses \`Clock.systemUTC()\`.
- \`void put(K key, V value, Duration timeToLive)\` stores an entry that expires \`timeToLive\` after the put. A zero or negative time to live throws \`IllegalArgumentException\`, and a null one throws \`NullPointerException\`. The two-argument \`put\` stores an entry that never expires.
- \`int purgeExpired()\` removes every expired entry now and returns how many it removed.

An entry put at 09:00 with ten minutes to live is readable until just before 09:10 and is gone from 09:10 on. Every put sets the expiry afresh: a put with a time to live restarts the clock, and a put without one clears it.

[[lazy expiration|Expired entries leave lazily.]] When \`get\` or \`put\` finds an expired entry, it removes it and treats the key as absent; until then, the entry still counts toward \`size()\`, still appears in \`keys()\` and still holds its slot. A full cache still evicts its least recently used entry, expired or not, so \`get\` and \`put\` stay O(1), and \`purgeExpired()\` is the O(n) way to clear out everything that has expired.

The tests pass a clock they move forward by hand, so nothing sleeps. A design check fails if any class reads the system time itself, with \`Instant.now()\`, \`System.currentTimeMillis()\` or \`System.nanoTime()\`.`,
    hints: [
      'Give each node an `expiresAt` instant. An entry without a time to live can use `Instant.MAX`, which no clock ever reaches, so there is no null to check.',
      'Write one private lookup that both `get` and `put` use. It finds the key\'s node, and if that node has expired, it removes the node from the map and the list and reports the key as absent.',
      'Read the clock once at the start of each call and pass that instant along. An entry has expired when `!now.isBefore(node.expiresAt)`, which makes 09:10 itself the first moment it is gone.',
    ],
    solutionNotes:
      'Each node carries `expiresAt`, and `Node.NEVER`, which is `Instant.MAX`, stands for an entry with no time to live. One private `liveNode` lookup serves both `get` and `put`: it treats an expired node as absent and removes it on the way, which is [[lazy expiration]]. Eviction still takes the tail, so every operation except `purgeExpired` stays O(1).',
    openFirst: 'lrucache/LruCache.java',
  }),
  problemPart('lru-cache', 3, diagram, {
    requirement: 'Part 3: several threads will now share one cache, and some callers want to hear about every entry it evicts.',
    brief: `Make \`LruCache\` [[thread-safe]], and let callers listen for evictions. \`EvictionListener\` and \`EvictionCause\` are given; leave them as they are.

- \`new LruCache<>(int capacity, Clock clock, EvictionListener<? super K, ? super V> listener)\` keeps the listener; a null listener throws \`NullPointerException\`. The shorter constructors use a listener that does nothing.
- The listener's \`onEviction(key, value, cause)\` runs once for every entry the cache drops on its own. The cause is \`CAPACITY\` when \`put\` evicts a live least recently used entry, and \`EXPIRED\` whenever the entry had already expired, whether \`get\`, \`put\`, \`purgeExpired()\` or the need for room found it.
- Replacing a value with \`put\` is not an eviction, so the listener hears nothing.

Every public method, \`get\`, \`keys\` and \`size\` included, must take the same lock: a \`get\` moves its node to the front, so it changes the list just as a \`put\` does. Call the listener only after the cache has finished its change and released the lock. If the listener throws, the exception reaches the caller, but the cache must already be consistent.

The racing tests hold one thread in the middle of an operation, inside a key's \`hashCode\`, and check that a second thread waits for its lock instead of running straight through. They run 50 times, so a fix that works only sometimes will fail.`,
    hints: [
      'One lock must cover the map and the list together, because every operation reads or changes both. A private `ReentrantLock` field, released in a `finally` block, keeps outside code from ever holding it.',
      'A read lock will not do for `get`: two gets would move nodes at the same moment and tangle the list. Use one exclusive lock for every method.',
      'While you hold the lock, collect what the operation evicts in a local list. Release the lock in `finally`, then call the listener for each entry. Decide the cause as you evict: an entry that had already expired is `EXPIRED`, even when it was evicted to make room.',
    ],
    solutionNotes:
      'One private `ReentrantLock` guards the map and the list, and every public method runs its work inside a private `withLock` helper, so a `get`, which moves a node, never interleaves with another operation. The helper collects evictions into a local list while it holds the lock, releases the lock in `finally`, and only then calls the listener. That makes the listener an [[open call]]: a slow or failing listener can delay its own caller, but it cannot block other threads or leave the cache half changed.',
    openFirst: 'lrucache/LruCache.java',
  }),
];
const solution = parts[parts.length - 1]!.solution;

const problem: Problem = {
  id: 'lru-cache',
  number: 16,
  title: 'LRU cache',
  tier: 2,
  flagship: true,
  styles: ['DS'],
  minutes: 45,
  prompt:
    'Implement a least recently used (LRU) cache. It holds a fixed number of entries, and when it is full, a new entry pushes out the one that was used least recently. Reading and writing should both be fast.',
  askTheInterviewer: [
    {
      q: 'What should happen when the cache is full and a new key arrives?',
      answer: 'Evict the entry that was used least recently, then store the new one.',
      importance: 'mustAsk',
      why: 'This is the eviction policy, the heart of the design. Least recently used needs recency order, while least frequently used or first in, first out would need different structures.',
    },
    {
      q: 'Does reading an entry count as a use, or only writing it?',
      answer: 'Both count. A get makes the entry the most recently used, and so does a put on an existing key.',
      importance: 'mustAsk',
      why: 'If reads count, every get reorders the entries. That is why get needs O(1) relinking, and later why it needs the same lock as put.',
    },
    {
      q: 'How fast do get and put need to be?',
      answer: 'O(1) for both. Scanning the entries is too slow.',
      importance: 'mustAsk',
      why: 'O(1) rules out a list scan or a sorted structure, which leads straight to a HashMap plus a doubly linked list.',
    },
    {
      q: 'Will several threads share one cache?',
      answer: 'Assume one thread for now, but keep it in mind.',
      importance: 'mustAsk',
      why: 'It decides whether you need a lock, and it pays to keep every map and list change in one place, so a lock can wrap them later. Part 3 adds the threads.',
    },
    {
      q: 'What types are the keys and values?',
      answer: 'Any types. Make the cache generic.',
      importance: 'useful',
      why: 'A generic `LruCache<K, V>` is expected. Hard-coding String keys would be a [[red flag]] in a data-structure round.',
    },
    {
      q: 'Can a key or a value be null?',
      answer: 'No. Reject both.',
      importance: 'useful',
      why: '`get` returns an `Optional`, which cannot hold null, and a null value would make "absent" and "present but null" look the same. `ConcurrentHashMap` rejects nulls for the same reason.',
    },
    {
      q: 'What should get return for a key that is not there?',
      answer: 'An empty Optional.',
      importance: 'useful',
      why: 'It fixes the return type. An `Optional` says "may be missing" in the signature, which null or a [[sentinel value]] such as -1 does not.',
    },
    {
      q: 'Do entries expire after some time?',
      answer: 'Not for now.',
      importance: 'useful',
      why: 'No expiry keeps the first part small. Part 2 adds a time to live, and asking early shows you are thinking ahead.',
    },
    {
      q: 'May I use LinkedHashMap?',
      answer: 'Tell me how it would work, then build the list yourself.',
      importance: 'useful',
      why: 'Knowing that a `LinkedHashMap` in access order with `removeEldestEntry` is already an LRU cache earns credit, but the round is about the pointer work it hides.',
    },
    {
      q: 'Do you want a way to see the order, for tests?',
      answer: 'Yes: a size and a list of keys from most to least recently used.',
      importance: 'useful',
      why: 'Tests can then check the recency order directly, instead of guessing it from which key disappears.',
    },
    {
      q: 'Should the cache save entries to disk or share them across servers?',
      answer: 'No. One process, in memory.',
      importance: 'irrelevant',
      why: 'Persistence and distribution are system design questions. In a data-structure round they only take time away from the class you are building.',
    },
    {
      q: 'Which hash function should the map use?',
      answer: "Whatever Java's HashMap does.",
      importance: 'irrelevant',
      why: "The keys' own `hashCode` and Java's `HashMap` take care of it, and nothing in the design changes.",
    },
  ],
  parts,
  walkthrough: {
    requirements: {
      functional: [
        '`get(key)` returns the value and makes the entry the most recently used; a missing key returns an empty `Optional`.',
        '`put(key, value)` inserts or replaces an entry as the most recently used, and a full cache first evicts the least recently used entry.',
        'An entry may carry a time to live. Once it passes, the entry is treated as absent and removed lazily.',
        'A listener hears about every eviction, with its cause: capacity or expiry.',
        '`size()` and `keys()` report the entries in recency order, for tests and debugging.',
      ],
      nonFunctional: [
        '`get` and `put` run in O(1) time; only `purgeExpired()` and `keys()` walk the entries.',
        'Thread-safe: several threads share one cache, and no operation ever sees another one half done.',
        'Generic in its key and value types, with time from an injected `Clock`, so every test is deterministic.',
        'Extensible where it is likely to grow: the listener today, statistics or a weight limit later, without touching the list code.',
        'In memory, in one process.',
      ],
      outOfScope: [
        'Saving entries to disk or sharing them across servers.',
        'Loading a missing value automatically, which a follow-up covers.',
        'A background thread that sweeps out expired entries.',
        'Explicit removal, hit statistics and sizing by weight; the extensions add the last two.',
      ],
    },
    useCases: [
      "A caller looks up a user's profile, and on a hit that profile becomes the most recently used.",
      'A caller stores a profile in a full cache, and the least recently used profile is evicted to make room.',
      'A caller stores a session with a 30-minute time to live, and a lookup after that finds nothing.',
      'A metrics listener counts every eviction and its cause while several request threads share the cache.',
      'A scheduled job calls `purgeExpired()` to clear out expired entries that nobody has touched.',
    ],
    api: [
      {
        signature: 'LruCache(int capacity, Clock clock, EvictionListener<? super K, ? super V> listener)',
        description:
          'Creates an empty cache. Throws `IllegalArgumentException` for a capacity below 1 and `NullPointerException` for a null clock or listener; the shorter constructors use the system clock and a listener that does nothing.',
      },
      {
        signature: 'Optional<V> get(K key)',
        description: 'Returns the value and makes the entry the most recently used. Empty if the key is absent or its entry has expired, in which case the entry is removed and reported as `EXPIRED`.',
      },
      {
        signature: 'void put(K key, V value)',
        description: 'Stores an entry that never expires as the most recently used, replacing any value the key had. A new key in a full cache first evicts the least recently used entry.',
      },
      {
        signature: 'void put(K key, V value, Duration timeToLive)',
        description: 'The same, but the entry expires `timeToLive` from now. Throws `IllegalArgumentException` for a zero or negative duration.',
      },
      {
        signature: 'int purgeExpired()',
        description: 'Removes every expired entry, tells the listener about each one, and returns how many it removed. It walks every entry, so it is O(n).',
      },
      { signature: 'int size()', description: 'How many entries the cache holds, including expired ones nothing has removed yet.' },
      { signature: 'List<K> keys()', description: 'An unmodifiable snapshot of the keys from most to least recently used. Reading it is not a use.' },
    ],
    entities: [
      { name: 'LruCache', why: 'The public class. It owns the capacity, expiry and eviction rules, the lock, and the calls to the listener.' },
      { name: 'RecencyList', why: 'The doubly linked list with sentinel nodes. All the pointer work lives here, so it is written once.' },
      { name: 'Node', why: 'One entry, kept in the map and linked into the list at the same time.' },
      { name: 'Clock', why: 'Where the time comes from. Tests pass a clock they move by hand.' },
      { name: 'EvictionListener', why: 'The one-method interface a caller implements to hear about evictions.' },
      { name: 'EvictionCause', why: 'Why an entry left: CAPACITY or EXPIRED.' },
    ],
    diagram,
    patternsUsed: [
      {
        pattern: 'Observer',
        why: '`EvictionListener` is an Observer with one subscriber: the cache announces each eviction without knowing what the listener does with it, whether that is counting, logging or saving the entry elsewhere. The cache calls it after releasing its lock, which keeps the call an [[open call]].',
      },
      {
        pattern: 'Dependency Injection',
        why: 'The `Clock` and the listener arrive through the constructor. Tests pass a clock they move forward by hand and a listener that records what it hears, so nothing sleeps and nothing depends on timing.',
      },
    ],
    patternsNotUsed: [
      {
        pattern: 'Iterator',
        why: '`keys()` returns a [[snapshot]], an unmodifiable copy taken under the lock, rather than a live [[Iterator pattern|iterator]] over the nodes. A live iterator would expose the list and break the moment another thread moved a node mid-walk, so it would need fail-fast checks or a lock held for the whole loop. Copying is O(n), which is fine for tests and debugging.',
      },
      {
        pattern: 'Proxy',
        why: 'The cache stands in for no other object: it has its own methods and nothing behind it. It is the data structure a [[caching proxy]] would hold. Wrap a slow `ProfileService` in a `CachingProfileService` with the same interface and an `LruCache` inside, and you have the Proxy pattern, which the third follow-up builds.',
      },
      {
        pattern: 'Strategy',
        why: 'The eviction policy is always least recently used, so there is no `EvictionPolicy` interface. If the policy had to vary, as in [the LFU cache](/problems/lfu-cache), whose part 3 puts least frequently used and least recently used behind one pluggable policy, it would become a strategy the cache calls on every access, insert and eviction.',
      },
      {
        pattern: 'Builder',
        why: "Three constructors are about the limit. If options kept coming, such as a weight limit, statistics or a loader, a builder in the style of Caffeine's `Caffeine.newBuilder()` would read better than a growing list of constructors.",
      },
      {
        pattern: 'Singleton',
        why: "Caches are often shared, but a static instance would let one test's entries leak into the next. Create each cache where it is needed and inject it.",
      },
    ],
    sequence: putSequence,
    solution,
    solutionNotes: {
      'lrucache/LruCache.java:26':
        'The wildcards let one listener typed for `Object` serve any cache. The listener only consumes keys and values, so it takes `? super K` and `? super V` ([[PECS|Producer Extends, Consumer Super]]).',
      'lrucache/LruCache.java:27': 'A private lock, not `this`, so no code outside the cache can take it and stall every caller.',
      'lrucache/LruCache.java:28': 'The map and the list are two halves of one structure, so one lock guards both. Swapping in a `ConcurrentHashMap` would still leave the list unguarded.',
      'lrucache/LruCache.java:54': 'The clock is read before the lock is taken, so the lock covers only the map and list work.',
      'lrucache/LruCache.java:60': 'This line is why `get` takes the same lock as `put`: moving a node to the front rewrites four pointers.',
      'lrucache/LruCache.java:121': 'When the cache is full, the tail of the list is the least recently used entry, found in O(1).',
      'lrucache/LruCache.java:122': 'An entry that had already expired is reported as `EXPIRED`, even when it is evicted to make room.',
      'lrucache/LruCache.java:133': '[[lazy expiration|Lazy expiration]]: an expired node is removed the moment a lookup finds it, and the key counts as absent.',
      'lrucache/LruCache.java:142': '`evict` is the one place a node leaves, from the map and the list together, so the two never disagree.',
      'lrucache/LruCache.java:155': 'Unlock in `finally`, so an exception can never leave the lock held.',
      'lrucache/LruCache.java:157': 'The listener runs only after the lock is released, an [[open call]]. A slow listener delays its own caller, never the other threads.',
      'lrucache/RecencyList.java:11': '[[sentinel node|Sentinel nodes]] at both ends, so `addFirst` and `unlink` never check for null or an empty list.',
      'lrucache/RecencyList.java:29': 'Unlinking is O(1) because the node knows both neighbors. A `java.util.LinkedList` hides its nodes, so removing from the middle means a search.',
      'lrucache/Node.java:8': '`Instant.MAX` stands for "never expires", so there is no null to check.',
      'lrucache/Node.java:28': 'Expired from the instant the time to live runs out: an entry put at 09:00 with ten minutes to live is gone at exactly 09:10.',
      'lrucache/Main.java:84': 'Each thread puts its own range of keys, so the totals never depend on timing: 4,000 new keys into 100 slots is exactly 3,900 evictions.',
      'lrucache/Main.java:88': 'Main joins every thread before it prints.',
    },
    demoOutput: demoOutput('lru-cache-p3'),
    concurrency: `**What is shared.** One cache's map and its [[doubly linked list]]. They are two halves of one structure: every \`put\` may add a node to both and evict another from both, and every \`get\` moves a node to the front of the list. If two threads rewrite the pointers at once, the list can lose a node or loop back on itself, and the map and the list stop agreeing.

**What guards it.** One private [[ReentrantLock]], taken by every public method, \`get\`, \`keys\` and \`size\` included. A \`get\` is a write to the list, so a [[ReadWriteLock|read-write lock]] would let exactly the two gets that tangle it run together, and a [[ConcurrentHashMap]] on its own guards the map but not the list. The racing tests hold one thread inside the cache and check that a second thread waits for its lock.

**Why the listener runs outside the lock.** Each operation collects what it evicts while it holds the lock, releases the lock in \`finally\`, and only then calls the listener. Under the lock, a slow listener would make every other thread wait, and a listener that takes a lock of its own could [[deadlock]] with a thread that holds that lock and is waiting for the cache. The price is that a notification can arrive after another thread has already changed the cache, so a listener must not assume the cache still looks the way it did.

**Why one lock for the whole cache.** Each operation holds it for a few pointer moves, so the [[lock granularity]] is coarse on purpose and every hold is short. If profiling showed threads waiting, the next step is sharding: several smaller caches chosen by the key's hash code, each with its own lock, at the cost of a recency order that is only approximate across the whole cache. Libraries built for heavy concurrency go further and record reads in buffers that are replayed under the lock in batches.`,
    edgeCases: [
      'A capacity of 1: every new key evicts the previous one.',
      'A put on an existing key in a full cache replaces the value, moves the entry to the front and evicts nothing.',
      'A get that misses changes nothing, not even the order.',
      'An entry put at 09:00 with ten minutes to live is still there one nanosecond before 09:10 and gone at 09:10.',
      'An expired entry nobody has touched still holds its slot and counts in `size()`, so a full cache can evict a live entry before an expired one; `purgeExpired()` clears them in O(n).',
      'A put over an expired entry reports the old one to the listener as `EXPIRED`, then stores the new one.',
      'A listener that throws: the exception reaches the caller of `put`, but the cache has already finished its change and released its lock.',
      'A capacity below 1, a null key, value, clock, listener or time to live, and a zero or negative time to live are all rejected before anything changes.',
    ],
    testsExplained: [
      {
        test: 'putting into a full cache evicts the least recently used entry',
        proves: 'The core rule. With capacity 2, the third new key drops the first one, and `keys()` shows the two that remain in recency order.',
      },
      {
        test: 'get marks an entry as recently used, so it survives the next eviction',
        proves: 'A get reorders the list: the entry read last is no longer the one that gets evicted.',
      },
      {
        test: 'an expired entry still counts toward size until a get finds it',
        proves: 'Expiry is lazy, as documented: the entry holds its slot until a lookup removes it.',
      },
      {
        test: 'a full cache evicts the least recently used entry, even if a newer one expired',
        proves: 'Eviction follows recency, not expiry, which is what keeps put O(1). An expired entry can outlast a live one until something touches it.',
      },
      {
        test: 'two gets take turns, because each get moves its entry to the front',
        proves: 'A get is a write. With one get held inside the cache, a second get must wait for the lock, so a read lock that lets readers share fails this test.',
      },
      {
        test: 'the listener runs after the cache has released its lock',
        proves: 'From inside the listener, another thread can still use the cache. A listener called while the lock is held would make that thread wait, and the test catches it.',
      },
      {
        test: 'a listener that throws leaves the cache consistent',
        proves: 'Telling the listener only after the change is complete means a failing listener cannot leave the map and the list half updated.',
      },
      {
        test: 'No class in lrucache uses LinkedHashMap or LinkedList: it builds its own list',
        proves: "The design check behind the round's real question: you built the doubly linked list yourself.",
      },
    ],
    extensions: [
      {
        whatIf: 'What if you need to know how well the cache is working?',
        change:
          'Count hits, misses and evictions in three `long` fields guarded by the same lock, and return them together as an immutable `CacheStats` record, so the three numbers always come from the same moment. `hitRatio()` divides hits by all lookups, which is the [[hit ratio]] a dashboard would show. A get that finds an expired entry counts as a miss, because the caller gets nothing back.',
        before: pickFiles(solution, ['lrucache/LruCache.java']),
        after: unitFiles(`${EXT}/ext-hit-stats`, { only: ['LruCache.java', 'CacheStats.java'] }),
      },
      {
        whatIf: 'What if entries differ in size, and the limit should be on memory rather than on a count?',
        change:
          'Add a `Weigher` interface that says how much each entry weighs, keep a running total under the lock, and evict from the tail until the total fits, which can take several evictions for one heavy put. Counting becomes the special case where every entry weighs 1, so the old constructors still work. The weigher is outside code, so it runs before the lock is taken, and an entry heavier than the whole cache is rejected.',
        before: pickFiles(solution, ['lrucache/LruCache.java', 'lrucache/Node.java']),
        after: unitFiles(`${EXT}/ext-weighted-capacity`, { only: ['LruCache.java', 'Node.java', 'Weigher.java'] }),
      },
    ],
    complexity: [
      { operation: 'get(key)', time: 'O(1) on average', space: 'O(1)' },
      { operation: 'put(key, value), including one eviction', time: 'O(1) on average', space: 'O(1) for each new entry' },
      { operation: 'put(key, value, timeToLive)', time: 'O(1) on average', space: 'O(1) for each new entry' },
      { operation: 'purgeExpired()', time: 'O(n) for n entries', space: 'O(n) for the copy of the nodes' },
      { operation: 'keys()', time: 'O(n)', space: 'O(n) for the snapshot' },
      { operation: 'the whole cache', time: 'none', space: 'O(capacity): one map entry and one node with two links per entry' },
    ],
    mistakes: [
      'Keeping the recency order in a `LinkedList` or `ArrayList`. Finding the entry to move means a scan, so `get` becomes O(n).',
      'Evicting from the list but forgetting the map, or the other way round. The two must change together, which is why one method removes a node from both.',
      'Storing only values in the nodes. To evict the tail you need its key to remove it from the map, so each node keeps its key.',
      'Treating `get` as a read: locking only `put`, or giving `get` a shared read lock. A get moves its node, so two gets at once can tangle the list.',
      'Calling the eviction listener while holding the lock. A slow listener stalls every thread, and one that takes its own lock can deadlock.',
      'Reading the time with `Instant.now()` inside the cache, which forces the expiry tests to sleep and makes them flaky.',
    ],
    levelSignals: [
      {
        level: 'entry',
        signals: [
          'Gets O(1) get and put working with a HashMap and a doubly linked list, and can say why a scan would be O(n).',
          'Handles a full cache, an existing key and a missing key correctly, in a generic `LruCache<K, V>`.',
        ],
      },
      {
        level: 'mid',
        signals: [
          'Uses sentinel nodes or a small list class so the pointer code has no special cases, and keeps the map and the list in step in one place.',
          'Injects a Clock, chooses and explains lazy expiry, and tests with a fake clock instead of sleeping.',
          'Knows that get needs the lock too, because it reorders the list.',
        ],
      },
      {
        level: 'senior',
        signals: [
          'Calls the listener outside the lock and explains the trade: no stalls or deadlocks, at the cost of notifications that can arrive late.',
          'Weighs one lock against sharding or buffered reads, and knows when `LinkedHashMap` with `removeEldestEntry`, or a library such as Caffeine, is the right production answer.',
          'Explains how expired entries count against capacity, and what a priority queue or a timer wheel would cost to remove them sooner.',
        ],
      },
    ],
  },
  followUps: [
    {
      q: 'Two threads call get on the same cache at the same moment. What can go wrong without a lock?',
      a: 'Both move a node to the front, and each move rewrites four pointers. If their writes interleave, the list can lose a node or loop back on itself, and later evictions remove the wrong entries or never finish. That is why `get` takes the same lock as `put`, and why a read lock is not enough.',
    },
    {
      q: 'Why not just use LinkedHashMap?',
      a: 'In production you often would: `new LinkedHashMap<>(16, 0.75f, true)` keeps access order, and overriding `removeEldestEntry` to return `size() > capacity` gives an LRU cache in a few lines. It is not thread-safe, and even its `get` changes the order, so you still need a lock around it. Interviewers ask for the list by hand because the pointer work and the O(1) reasoning are what they want to see.',
    },
    {
      q: 'How would you put this cache in front of a slow service?',
      a: 'Wrap the service in a caching proxy with the same interface: on a miss, call the real service, store the answer and return it. Call the slow service outside the cache\'s lock, or one slow lookup stalls every thread. If many threads miss the same key at once, they all hit the service, which is a [[cache stampede]]; keep one in-flight `CompletableFuture` per key in a `ConcurrentHashMap`, so the others wait for the first load.',
    },
    {
      q: 'Expired entries pile up when nobody reads them. How would you clean them out without slowing get and put?',
      a: 'Call `purgeExpired()` from a `ScheduledExecutorService` every few seconds, which keeps the O(n) sweep off the request path. To find expired entries without a sweep, keep a second index ordered by expiry time: a priority queue makes put O(log n), and a timer wheel, which Caffeine uses, keeps it close to O(1). When every entry has the same time to live, the order of writes is the order of expiry, so a plain queue is enough.',
    },
    {
      q: 'How would you let callers choose between least recently used and least frequently used?',
      a: 'Move the policy behind an `EvictionPolicy` strategy that the cache calls on every access, insert and eviction, and keep the map, the lock and the listener in `LruCache`. Least frequently used needs frequency buckets to stay O(1), which [the LFU cache](/problems/lfu-cache) builds. The tests from this problem would then run against both policies.',
    },
    {
      q: 'How would you make it faster when many threads use it?',
      a: 'Measure first: each operation holds the lock for only a few pointer moves. If threads do wait, shard the cache into several smaller caches chosen by the key\'s hash code, each with its own lock; recency becomes approximate across shards, which is usually fine. Libraries such as Caffeine record reads in buffers and replay them under the lock in batches, so reads rarely wait.',
    },
    {
      q: 'How would you test that the cache is thread-safe?',
      a: 'Make the dangerous interleaving happen on purpose instead of hoping for it: these tests hold one thread inside the cache through a key whose `hashCode` waits at a gate, then check that a second thread waits for the lock. Run such tests many times, and add a stress test on the correct code that checks [[invariant|invariants]] afterwards, such as the size never going above the capacity.',
    },
  ],
  rubric: [
    { area: 'correctness', item: 'get, put and eviction keep the map and the list in step and always evict the least recently used entry, edge cases included.', weight: 20, lessonId: 'collections' },
    { area: 'correctness', item: 'Expiry reads an injected Clock, treats expired entries as absent, and follows the documented lazy rules.', weight: 10, lessonId: 'dependency-injection' },
    { area: 'threadSafety', item: 'One lock guards the map and the list, and every method takes it, get included, because get moves nodes.', weight: 20, lessonId: 'thread-safe-classes' },
    { area: 'patterns', item: 'The listener is a one-method interface called after the lock is released, with no Singleton and no eviction-policy interface the problem does not need.', weight: 10, lessonId: 'observer' },
    { area: 'responsibilities', item: 'The pointer work lives in one small list class, and one method removes a node from both structures.', weight: 10, lessonId: 'responsibilities' },
    { area: 'encapsulation', item: 'Nodes and the lock stay private, and keys() returns a snapshot instead of the live list.', weight: 10, lessonId: 'encapsulation' },
    { area: 'validation', item: 'A bad capacity, nulls and a time to live that is not positive fail fast, before anything changes.', weight: 10, lessonId: 'design-by-contract' },
    { area: 'tests', item: 'Tests move a fake clock instead of sleeping and force each race with a gate, and Main shows every part running.', weight: 10, lessonId: 'testing-concurrency' },
  ],
};

export default problem;
