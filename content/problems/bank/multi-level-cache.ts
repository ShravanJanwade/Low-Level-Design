import type { Problem, SequenceSpec, UmlDiagram } from '../../types';
import { unitFiles } from '../../java';
import { demoOutput, pickFiles, problemPart } from '../helpers';

const EXT = 'problems/multi-level-cache';

/** The cache, its layers and its two policy families, one stage per part. Members a later part adds carry `since`. */
const diagram: UmlDiagram = {
  classes: [
    {
      id: 'layer',
      name: 'CacheLayer',
      typeParams: 'K, V',
      kind: 'class',
      x: 2,
      y: 2,
      fields: [
        { visibility: '-', name: 'name', type: 'String', isFinal: true },
        { visibility: '-', name: 'capacity', type: 'int', isFinal: true },
        { visibility: '-', name: 'eviction', type: 'EvictionPolicy<K>', isFinal: true },
        { visibility: '-', name: 'entries', type: 'Map<K, V>', isFinal: true },
      ],
      methods: [
        { visibility: '+', name: 'lookUp', params: 'key: K', returns: 'Optional<V>' },
        { visibility: '+', name: 'store', params: 'key, value', returns: 'Optional<Entry<K, V>>' },
        { visibility: '+', name: 'contains', params: 'key: K', returns: 'boolean' },
        { visibility: '+', name: 'size', params: '', returns: 'int' },
      ],
    },
    {
      id: 'eviction',
      name: 'EvictionPolicy',
      typeParams: 'K',
      kind: 'interface',
      x: 10,
      y: 38,
      fields: [],
      methods: [
        { visibility: '+', name: 'added', params: 'key: K', returns: 'void', isAbstract: true },
        { visibility: '+', name: 'accessed', params: 'key: K', returns: 'void', isAbstract: true },
        { visibility: '+', name: 'victim', params: '', returns: 'K', isAbstract: true },
      ],
    },
    {
      id: 'lru',
      name: 'LruEviction',
      typeParams: 'K',
      kind: 'class',
      x: 4,
      y: 64,
      fields: [{ visibility: '-', name: 'order', type: 'LinkedHashSet<K>', isFinal: true }],
      methods: [{ visibility: '+', name: 'victim', params: '', returns: 'K' }],
    },
    {
      id: 'cache',
      name: 'MultiLevelCache',
      typeParams: 'K, V',
      kind: 'class',
      x: 60,
      y: 2,
      fields: [
        { visibility: '-', name: 'layers', type: 'List<CacheLayer<K, V>>', isFinal: true },
        { visibility: '-', name: 'store', type: 'BackingStore<K, V>', isFinal: true },
        { visibility: '-', name: 'writePolicy', type: 'WritePolicy<K, V>', isFinal: true, since: 1 },
        { visibility: '-', name: 'keyLocks', type: 'Map<K, Object>', isFinal: true, since: 2 },
        { visibility: '-', name: 'requests', type: 'LongAdder', isFinal: true, since: 2 },
        { visibility: '-', name: 'hits', type: 'List<LongAdder>', isFinal: true, since: 2 },
        { visibility: '-', name: 'storeLoads', type: 'LongAdder', isFinal: true, since: 2 },
      ],
      methods: [
        { visibility: '+', name: 'get', params: 'key: K', returns: 'Optional<V>' },
        { visibility: '+', name: 'put', params: 'key: K, value: V', returns: 'void', since: 1 },
        { visibility: '+', name: 'flush', params: '', returns: 'void', since: 1 },
        { visibility: '+', name: 'stats', params: '', returns: 'CacheStats', since: 2 },
      ],
    },
    {
      id: 'policy',
      name: 'WritePolicy',
      typeParams: 'K, V',
      kind: 'interface',
      x: 72,
      y: 48,
      fields: [],
      methods: [
        { visibility: '+', name: 'written', params: 'key, value, store', returns: 'void', isAbstract: true },
        { visibility: '+', name: 'evicted', params: 'key, store', returns: 'void', isAbstract: true },
        { visibility: '+', name: 'flush', params: 'store', returns: 'void', isAbstract: true },
      ],
    },
    {
      id: 'through',
      name: 'WriteThrough',
      typeParams: 'K, V',
      kind: 'class',
      x: 58,
      y: 76,
      fields: [],
      methods: [{ visibility: '+', name: 'written', params: 'key, value, store', returns: 'void' }],
    },
    {
      id: 'back',
      name: 'WriteBack',
      typeParams: 'K, V',
      kind: 'class',
      x: 102,
      y: 76,
      fields: [{ visibility: '-', name: 'pending', type: 'Map<K, V>', isFinal: true }],
      methods: [
        { visibility: '+', name: 'evicted', params: 'key, store', returns: 'void' },
        { visibility: '+', name: 'flush', params: 'store', returns: 'void' },
      ],
    },
    {
      id: 'stats',
      name: 'CacheStats',
      kind: 'record',
      x: 122,
      y: 2,
      fields: [
        { visibility: '-', name: 'requests', type: 'long', isFinal: true },
        { visibility: '-', name: 'hitsByLayer', type: 'Map<String, Long>', isFinal: true },
        { visibility: '-', name: 'storeLoads', type: 'long', isFinal: true },
      ],
      methods: [{ visibility: '+', name: 'hitRatio', params: '', returns: 'double' }],
    },
    {
      id: 'store',
      name: 'BackingStore',
      typeParams: 'K, V',
      kind: 'interface',
      x: 122,
      y: 28,
      fields: [],
      methods: [
        { visibility: '+', name: 'load', params: 'key: K', returns: 'Optional<V>', isAbstract: true },
        { visibility: '+', name: 'save', params: 'key: K, value: V', returns: 'void', isAbstract: true },
      ],
    },
    {
      id: 'memory',
      name: 'InMemoryStore',
      typeParams: 'K, V',
      kind: 'class',
      x: 126,
      y: 52,
      fields: [],
      methods: [{ visibility: '+', name: 'peek', params: 'key: K', returns: 'Optional<V>' }],
    },
  ],
  relations: [
    { id: 'r-layers', from: 'cache', to: 'layer', kind: 'aggregation', label: 'layers', toMultiplicity: '1..*', field: 'layers' },
    { id: 'r-eviction', from: 'layer', to: 'eviction', kind: 'association', navigable: true, label: 'eviction', toMultiplicity: '1', field: 'eviction' },
    { id: 'r-lru', from: 'lru', to: 'eviction', kind: 'realization' },
    { id: 'r-store', from: 'cache', to: 'store', kind: 'association', navigable: true, label: 'store', toMultiplicity: '1', field: 'store' },
    { id: 'r-memory', from: 'memory', to: 'store', kind: 'realization' },
    { id: 'r-policy', from: 'cache', to: 'policy', kind: 'association', navigable: true, label: 'writePolicy', toMultiplicity: '1', field: 'writePolicy' },
    { id: 'r-through', from: 'through', to: 'policy', kind: 'realization' },
    { id: 'r-back', from: 'back', to: 'policy', kind: 'realization' },
    { id: 'r-stats', from: 'cache', to: 'stats', kind: 'dependency', label: 'creates' },
  ],
  stages: [
    {
      caption: 'Part 1: a read walks the layers, fastest first, then the store. Each layer asks its own EvictionPolicy what to drop.',
      add: ['layer', 'eviction', 'lru', 'cache', 'store', 'memory', 'r-layers', 'r-eviction', 'r-lru', 'r-store', 'r-memory'],
      focus: ['cache', 'layer'],
    },
    {
      caption: 'Part 2: writes go to every layer, and an injected WritePolicy decides when the store gets them.',
      add: ['policy', 'through', 'back', 'r-policy', 'r-through', 'r-back'],
      focus: ['policy'],
    },
    {
      caption: 'Part 3: one lock per key, LongAdder counters, and a CacheStats snapshot.',
      add: ['stats', 'r-stats'],
      focus: ['cache', 'stats'],
    },
  ],
};

/** A read that misses both layers, as the final solution runs it. */
const missSequence: SequenceSpec = {
  participants: [
    { id: 'reader', label: 'product page', kind: 'actor' },
    { id: 'cache', label: 'cache: MultiLevelCache' },
    { id: 'l1', label: 'L1: CacheLayer' },
    { id: 'l2', label: 'L2: CacheLayer' },
    { id: 'store', label: 'store: BackingStore' },
  ],
  messages: [
    {
      from: 'reader',
      to: 'cache',
      label: 'get("latte")',
      kind: 'sync',
      caption: "The cache counts a request and takes latte's own lock. Another reader of latte would wait here; a reader of mocha would not.",
    },
    {
      from: 'cache',
      to: 'l1',
      label: 'lookUp("latte")',
      kind: 'sync',
      caption: 'L1 first. Each layer guards its map with its own monitor, held only for this one lookup.',
    },
    { from: 'l1', to: 'cache', label: 'empty', kind: 'return', caption: 'L1 does not have latte, so the request passes down the chain.' },
    { from: 'cache', to: 'l2', label: 'lookUp("latte")', kind: 'sync', caption: 'L2 is bigger and slower, and it is the next link.' },
    { from: 'l2', to: 'cache', label: 'empty', kind: 'return', caption: 'L2 misses too.' },
    {
      from: 'cache',
      to: 'store',
      label: 'load("latte")',
      kind: 'sync',
      caption: "Only now does the cache pay for a round trip, still holding nothing but latte's lock, so the store's slowness stalls no other key.",
    },
    { from: 'store', to: 'cache', label: '$4.50', kind: 'return', caption: 'The store answers, and the cache counts a store load.' },
    {
      from: 'cache',
      to: 'l1',
      label: 'store("latte", $4.50)',
      kind: 'sync',
      caption: 'On the way back, the value is copied into every faster layer, starting with L1.',
    },
    {
      from: 'cache',
      to: 'l2',
      label: 'store("latte", $4.50)',
      kind: 'sync',
      caption: 'L2 too. If L2, the last layer, has to evict a key to make room, the write policy hears which key left.',
    },
    {
      from: 'cache',
      to: 'reader',
      label: '$4.50',
      kind: 'return',
      caption: "The cache releases latte's lock. A reader that was waiting for it now finds latte in L1 and counts a hit.",
    },
  ],
};

const parts = [
  problemPart('multi-level-cache', 1, diagram, {
    requirement: 'Part 1: reads go through two cache layers before the database, and whatever a lower level answers is copied into the faster ones.',
    brief: `Build \`CacheLayer\` and \`MultiLevelCache\` in \`multilevelcache.cache\`. \`BackingStore\`, \`InMemoryStore\`, \`EvictionPolicy\` and \`LruEviction\` are given, and the tests call:

- \`new CacheLayer<>(String name, int capacity, EvictionPolicy<K> eviction)\`, a bounded map. Throw \`IllegalArgumentException\` for a capacity below 1.
- \`Optional<V> lookUp(K key)\` returns the value if the layer has it, and tells the policy the key was \`accessed\`.
- \`Optional<Map.Entry<K, V>> store(K key, V value)\` replaces an existing value, which counts as an access, or adds the key and reports it \`added\`. When the layer is full, it first asks the policy for a \`victim()\`, removes it, and returns it.
- \`boolean contains(K key)\` and \`int size()\` look without counting a use.
- \`new MultiLevelCache<>(List<CacheLayer<K, V>> layers, BackingStore<K, V> store)\`, fastest layer first. No layers throws \`IllegalArgumentException\`.
- \`Optional<V> get(K key)\` asks each layer in turn and then the store, stopping at the first that has the key. On the way back, it copies the value into every faster layer: an L2 hit fills L1, and a store hit fills L1 and L2. A key the store does not have reads as empty and fills nothing.

That walk down the layers is the [[chain-of-responsibility|Chain of Responsibility]]: each level either answers or passes the request on. Design checks make sure \`CacheLayer\` names only the \`EvictionPolicy\` interface, and that the cache never names \`InMemoryStore\`.`,
    hints: [
      'A layer is a `HashMap` plus its policy. The policy only needs to hear three things: a key was added, a key was used, and which key should go.',
      'In `store`, handle an existing key first: replace the value and report an access. Only a new key can push another one out.',
      'In `get`, loop over the layers by index. When layer i answers, copy the value into layers 0 to i - 1; when the store answers, copy it into all of them.',
    ],
    solutionNotes:
      'Each `CacheLayer` is a bounded `HashMap` that tells its `EvictionPolicy` about every add and every use, and asks it for a victim when full, so the eviction rule is one injected object. `MultiLevelCache.get` walks the layers fastest first and the store last, and fills every faster layer on the way back, so the next read of the same key stops sooner.',
    openFirst: 'multilevelcache/cache/MultiLevelCache.java',
  }),
  problemPart('multi-level-cache', 2, diagram, {
    requirement: 'Part 2: writes now go through the cache too, and each cache decides whether they reach the database at once or later.',
    brief: `Replace the constructor with \`MultiLevelCache(List<CacheLayer<K, V>> layers, BackingStore<K, V> store, WritePolicy<K, V> writePolicy)\`. \`WritePolicy\` is given, and you write two implementations of it in \`multilevelcache.write\`.

- \`void put(K key, V value)\` stores the value in every layer, then calls \`writePolicy.written(key, value, store)\`. Null keys and values throw \`NullPointerException\`.
- Whenever the last layer, the cache's final copy, evicts a key, during a \`put\` or while filling on a read, call \`writePolicy.evicted(evictedKey, store)\`.
- \`void flush()\` calls \`writePolicy.flush(store)\`.
- \`WriteThrough\` is [[write-through]]: it saves each write to the store at once, and its \`evicted\` and \`flush\` do nothing.
- \`WriteBack\` is [[write-back]]: it saves nothing at once. It remembers the latest value of each written key, saves that value when the key is evicted from the last layer, and saves everything still pending, oldest first, on \`flush\`. A key written twice before it is saved is saved once, with its latest value, and a key that was only read is never saved.

Reads work as before, so a read right after a write-back \`put\` sees the new value while the store still has the old one. A design check makes sure the cache names only the \`WritePolicy\` interface.`,
    hints: [
      'Store into every layer through one private helper. When the layer is the last one and `store` returns an evicted entry, the helper tells the write policy.',
      '`WriteBack` needs one field: a `LinkedHashMap` from each key to its latest unsaved value. It keeps the order of first writes unless you remove a key and add it again.',
      'In `WriteBack.evicted`, remove the key from the pending map and save the value you removed, if there was one. `flush` is `pending.forEach(store::save)` followed by `pending.clear()`.',
    ],
    solutionNotes:
      'The cache writes every layer itself and hands the timing of the save to an injected `WritePolicy`: `WriteThrough` saves at once, and `WriteBack` keeps a map of pending values and saves them when they leave the last layer or on `flush`. Reporting last-layer evictions from both writes and read fills is what keeps write-back from losing a value: the moment the cache\'s final copy goes, the policy gets its chance to save it.',
    openFirst: 'multilevelcache/cache/MultiLevelCache.java',
  }),
  problemPart('multi-level-cache', 3, diagram, {
    requirement: 'Part 3: the whole request pool shares the cache now, and the team wants to know how well it works.',
    brief: `Make \`MultiLevelCache\` safe for many threads, and add \`CacheStats stats()\`. \`CacheStats\` is given: requests, hits by layer name in layer order, and store loads, with \`hits()\` and \`hitRatio()\`.

- Every \`get\` counts one request, plus a hit for the layer that answered or a store load.
- Two threads that miss the same key at once must load it from the store only once: the second waits for the first, then finds the key in L1.
- A slow load of one key must never hold up a read or a write of another key.
- A \`put\` that arrives while another thread is loading the same key must win: the loaded, older value may never overwrite it.
- \`CacheLayer\` and \`WriteBack\` must be safe to call from several threads.

The racing tests hold one reader inside \`BackingStore.load\` and check what a second thread does meanwhile. A stress test makes 1,600 reads of ten keys from eight threads and expects exactly ten loads.`,
    hints: [
      'Every rule above is about one key. Ask what an operation on one key must never overlap with: a load of that key, and a write of that key.',
      'Give each key its own lock object, made on first use with `keyLocks.computeIfAbsent(key, k -> new Object())`, and hold it for the whole `get` and the whole `put`. Make the public methods of `CacheLayer` and `WriteBack` `synchronized`, since different keys share them.',
      'Count with `LongAdder`s: one for requests, one per layer for hits, and one for store loads. `stats()` sums them into a `CacheStats`, with each layer\'s name as its key.',
    ],
    solutionNotes:
      "One lock per key turns the miss, the load and the fill into one step for that key, so a second reader waits and then hits L1, and a writer can never be overwritten by an older load. Readers and writers of other keys never touch that lock, and each layer's own monitor is held only for one lookup or one store, so a slow load stalls no one else. `LongAdder` counters take increments from every thread without a shared lock.",
    openFirst: 'multilevelcache/cache/MultiLevelCache.java',
  }),
];

const solution = parts[parts.length - 1]!.solution;

const problem: Problem = {
  id: 'multi-level-cache',
  number: 44,
  title: 'Multi-level cache',
  tier: 3,
  flagship: false,
  styles: ['CD'],
  minutes: 60,
  prompt: 'Our product database is slow. Design a cache with a small fast layer and a bigger slower one in front of it.',
  askTheInterviewer: [
    {
      q: 'How many layers are there, and how big is each one?',
      answer: 'Two today: a small, fast L1 and a bigger L2, over the database. Their sizes are fixed when the cache is built.',
      importance: 'mustAsk',
      why: 'Bounded layers need an eviction rule, and an ordered list of layers is the chain a read walks.',
    },
    {
      q: 'When a read misses L1 but hits L2, should L1 get a copy?',
      answer: 'Yes. Whatever a level answers is copied into every faster layer.',
      importance: 'mustAsk',
      why: 'It fixes the read path: walk down until a level answers, then fill the faster layers on the way back.',
    },
    {
      q: 'When should a write reach the database?',
      answer: 'It depends on the data. Some writes must reach it at once; others can wait until the entry leaves the cache, as long as none is lost.',
      importance: 'mustAsk',
      why: 'Two rules for one decision is a [[variation-point|variation point]]: write-through and write-back become two strategies behind one interface.',
    },
    {
      q: 'Will many threads use the cache at the same time?',
      answer: 'Yes, the whole pool of request threads.',
      importance: 'mustAsk',
      why: 'It brings part 3: who loads a missing key, what guards each layer, and counters that many threads can bump.',
    },
    {
      q: 'Which entry should a full layer drop?',
      answer: 'The least recently used, for now. L2 may want a different rule later.',
      importance: 'useful',
      why: '"For now" and "later" mark eviction as a second strategy, injected into each layer.',
    },
    {
      q: 'If two requests miss the same key at once, may both go to the database?',
      answer: 'No. The database is the bottleneck, so each missing key is loaded once.',
      importance: 'useful',
      why: 'Without coordination, a popular key that expires sends every request to the database at once: a [[cache-stampede|cache stampede]].',
    },
    {
      q: 'What should a read of a key the database does not have return?',
      answer: 'An empty result, with nothing cached.',
      importance: 'useful',
      why: 'It makes `get` return `Optional`, and rules out caching "not found" markers for now.',
    },
    {
      q: 'Do you need numbers on how well the cache works?',
      answer: 'Yes: hits at each layer and the overall hit ratio.',
      importance: 'useful',
      why: 'It adds counters that every thread updates, and a snapshot type to report them.',
    },
    {
      q: 'Can the database change behind the cache\'s back?',
      answer: 'Not in this round: every write goes through the cache.',
      importance: 'useful',
      why: 'It rules out invalidation messages, so the cache can trust what it holds.',
    },
    {
      q: 'Do entries expire?',
      answer: 'Not for now.',
      importance: 'useful',
      why: 'Expiry would need an injected clock in every layer; it is an extension below.',
    },
    {
      q: 'Which database is it?',
      answer: 'It does not matter for the cache.',
      importance: 'irrelevant',
      why: 'The cache sees only the `BackingStore` interface.',
    },
    {
      q: 'What do the cached values look like?',
      answer: 'Prices as text, today.',
      importance: 'irrelevant',
      why: 'The cache is generic in its keys and values and never looks inside them.',
    },
  ],
  parts,
  walkthrough: {
    requirements: {
      functional: [
        'Read through the layers fastest first, then the store, copying what a lower level answers into the faster layers.',
        'Evict from a full layer by its eviction policy.',
        'Write through the cache, and save to the store at once or on eviction and flush, by the write policy.',
        'Count requests, hits at each layer and store loads, and report the hit ratio.',
      ],
      nonFunctional: [
        'Thread-safe for a pool of request threads, with one store load per missing key.',
        'A slow store load holds up only the callers of that same key.',
        'Extensible: eviction and write policies plug in without editing the cache or the layers.',
      ],
      outOfScope: [
        'Changes to the database that bypass the cache, so there is no invalidation.',
        'Expiring entries after a time to live, an extension below.',
        'Spreading the cache over several machines.',
      ],
    },
    useCases: [
      'A product page reads a price: the first read goes to the database, and the next ones stop at L1.',
      'A price changes and must be in the database before the request returns, so that cache uses write-through.',
      'A view counter changes on every request and can reach the database in batches, so that cache uses write-back and flushes every few seconds.',
      'A dashboard shows each layer\'s hits and the overall hit ratio.',
    ],
    api: [
      {
        signature: 'MultiLevelCache(List<CacheLayer<K, V>> layers, BackingStore<K, V> store, WritePolicy<K, V> writePolicy)',
        description: 'Builds the chain, fastest layer first. Throws IllegalArgumentException for no layers and NullPointerException for a missing part.',
      },
      {
        signature: 'Optional<V> get(K key)',
        description: 'Reads through the layers and the store, filling the faster layers on the way back; empty if the store has nothing.',
      },
      {
        signature: 'void put(K key, V value)',
        description: 'Writes every layer, then lets the write policy save to the store now or later.',
      },
      {
        signature: 'void flush()',
        description: 'Saves every write the policy is still holding back.',
      },
      {
        signature: 'CacheStats stats()',
        description: 'A snapshot of requests, hits by layer and store loads, with the hit ratio.',
      },
      {
        signature: 'Optional<Map.Entry<K, V>> store(K key, V value)',
        description: "CacheLayer's write: adds or replaces the value, and returns the entry it evicted to make room.",
      },
    ],
    entities: [
      { name: 'MultiLevelCache', why: 'Walks the chain, holds one lock per key, and counts how each read was answered.' },
      { name: 'CacheLayer', why: 'One bounded level, L1 or L2, that asks its policy what to evict.' },
      { name: 'EvictionPolicy', why: 'The variation point for what a full layer drops; LruEviction today.' },
      { name: 'WritePolicy', why: 'The variation point for when a write reaches the store: WriteThrough or WriteBack.' },
      { name: 'BackingStore', why: 'The slow store at the end of the chain; InMemoryStore in tests and the demo.' },
      { name: 'CacheStats', why: 'A snapshot of requests, hits by layer and store loads.' },
    ],
    diagram,
    patternsUsed: [
      {
        pattern: 'Chain of Responsibility',
        why: 'A read passes along a chain, L1, then L2, then the store, until one link answers, and the caller never picks which. The cache walks the chain itself instead of letting each layer call the next, because one place has to hold the key\'s lock and count where each read was answered.',
      },
      {
        pattern: 'Strategy',
        why: 'Two rules vary on their own: what a full layer evicts (`EvictionPolicy`, with `LruEviction` today) and when a write reaches the store (`WritePolicy`, with `WriteThrough` and `WriteBack`). Each is a small interface injected through a constructor, so a new rule is a new class.',
      },
      {
        pattern: 'Dependency Injection',
        why: 'The layers, the store and both policies come in through constructors. The tests pass a store whose load stalls on cue, and the demo passes an in-memory one, with no change to the cache.',
      },
    ],
    patternsNotUsed: [
      {
        pattern: 'Proxy',
        why: 'The cache does a caching proxy\'s job, answering repeated reads in front of a slow store, but it does not implement `BackingStore`, so callers know they hold a cache. Implementing that interface would let the cache slot in wherever a store is expected, at the price of hiding `flush` and `stats` behind it.',
      },
      {
        pattern: 'Singleton',
        why: 'Different data wants different layers and write policies, and every test needs a fresh cache over its own fake store. Build each cache where it is wired up and inject it.',
      },
    ],
    sequence: missSequence,
    solution,
    solutionNotes: {
      'multilevelcache/cache/MultiLevelCache.java:18': 'One lock object per key, made on first use. Different keys never share a lock, so they never wait for each other.',
      'multilevelcache/cache/MultiLevelCache.java:19': 'LongAdder spreads increments over internal cells, so many threads counting at once rarely collide.',
      'multilevelcache/cache/MultiLevelCache.java:37': "The whole read of one key happens under that key's lock: the misses, the load and the fills form one step, so a second reader of the key finds it in L1.",
      'multilevelcache/cache/MultiLevelCache.java:39': 'Each layer is asked in turn, fastest first: the chain of responsibility.',
      'multilevelcache/cache/MultiLevelCache.java:47': 'The slow load holds only this key\'s lock, so readers and writers of every other key carry on.',
      'multilevelcache/cache/MultiLevelCache.java:57': 'A write takes the same per-key lock as a read, so it can never land between a slow load and its fill and then be overwritten by the older value.',
      'multilevelcache/cache/MultiLevelCache.java:93': 'Only the last layer\'s evictions matter to the write policy: an entry evicted from L1 is still in L2.',
      'multilevelcache/write/WriteBack.java:13': 'Removing before putting moves a rewritten key to the back, so flush saves keys in the order of their latest write.',
      'multilevelcache/write/WriteBack.java:19': 'The pending map, not the evicted value, decides what to save: a key that was never written, only read, has nothing pending.',
      'multilevelcache/cache/CacheLayer.java:48': 'The layer asks its policy for the victim, so LRU or LFU is one constructor argument.',
      'multilevelcache/Main.java:87': 'With one lock per key, four threads reading ten products load each product exactly once, so this line prints the same numbers on every run.',
    },
    demoOutput: demoOutput('multi-level-cache-p3'),
    concurrency: `**What is shared.** Every layer's map and eviction order, the write-back policy's pending writes, and the counters. Each read of a missing key is a [[check-then-act]] spread over several objects: look in L1, look in L2, load from the store, fill both layers. Two readers of one key can both miss and both load, a [[cache-stampede|cache stampede]], and a writer of that key can land between a slow load and its fill, leaving an older value cached after a newer write.

**What guards it.** One lock per key, held for a whole \`get\` or \`put\` of that key, so a key's miss, load and fill form one step and its writes queue behind it. Each \`CacheLayer\` guards its map and its policy with its own monitor, held for one lookup or one store, and \`WriteBack\` guards its pending map the same way. The counters are [[LongAdder|LongAdders]], which many threads can increment without contention.

**Why per key.** One lock for the whole cache would be simpler, but every reader would then wait for the slowest load in the building, and the racing tests check that a slow load of latte never holds up a read of mocha. The price is a lock map that grows by one small object for every key ever seen; a long-lived cache would use [[lock-striping|lock striping]] over a fixed set of locks instead, or drop a key's lock together with the key.

**What is not covered.** \`WriteBack\` saves to the store while holding its own lock, so a slow save holds up other keys' writes for that moment. A production cache would take a [[snapshot]] of the pending writes under the lock and save them after releasing it.`,
    edgeCases: [
      'A key the store does not have: get returns empty, counts a request and a store load, and caches nothing.',
      'A key written twice before a write-back flush is saved once, with its latest value.',
      'Under write-back, a read whose fill pushes a pending key out of L2 saves that key on the spot.',
      'An entry evicted from L1 alone is still in L2, so write-back saves nothing yet.',
      'Two threads miss the same key: one loads, and the other waits and then hits L1.',
      'A put during a slow load of the same key waits for it, then wins: the cache ends with the new value.',
    ],
    testsExplained: [
      {
        test: 'two threads that miss the same key load it from the store once',
        proves: 'A miss, its load and its fill form one step per key. The test holds the first reader inside load, so a cache without a per-key lock would send the second reader to the store too.',
      },
      {
        test: 'a slow load of one key never holds up a read of another key',
        proves: 'The lock is per key, not per cache: the test fails if the reader of mocha waits for a lock that the loader of latte holds.',
      },
      {
        test: 'a write during a slow load of the same key is never undone by the loaded value',
        proves: 'Writes take the key\'s lock too. Otherwise the slow load would finish after the write and put the old price back.',
      },
      {
        test: 'eight threads make two hundred reads each over ten keys: each key is loaded once, and every read is counted',
        proves: 'Under real contention the counters lose no updates, and no key is ever loaded twice.',
      },
      {
        test: 'write-back saves a pending value when the last layer evicts it',
        proves: 'The last layer is the cache\'s final copy, so leaving it is the moment write-back must save.',
      },
      {
        test: 'under write-back, an entry pushed out of the last layer by a read still reaches the store',
        proves: 'Fills evict too, and their evictions reach the write policy just like a put\'s.',
      },
      {
        test: 'stats count requests, hits at each layer and store loads',
        proves: 'Each read is counted once, at the level that answered it.',
      },
      {
        test: 'MultiLevelCache depends only on the WritePolicy interface, never on WriteThrough or WriteBack',
        proves: 'An ArchUnit rule keeps the write policy a true variation point: a new policy never edits the cache.',
      },
    ],
    extensions: [
      {
        whatIf: 'What if L2 should drop the least frequently used entry instead of the least recently used?',
        change:
          'Write `LfuEviction`, another `EvictionPolicy`: it counts each key\'s uses, and its `victim` picks the key used least, breaking ties by recency. Pass it to the layer\'s constructor in `Main`; `CacheLayer` and `MultiLevelCache` do not change. Its victim search is O(n) in the layer\'s size, and [the LFU cache](/problems/lfu-cache) shows frequency buckets that make it O(1).',
        before: pickFiles(solution, ['multilevelcache/Main.java']),
        after: unitFiles(`${EXT}/ext-lfu-eviction`, { only: ['LfuEviction.java', 'Main.java'] }),
      },
      {
        whatIf: 'What if entries should expire after a time to live, different for each layer?',
        change:
          'Each layer stores a value with the time it arrived, read from an injected `Clock`, and treats an entry older than its time to live as missing: a lookup that finds one drops it and tells the policy through a new `removed` method. The cache itself does not change, because an expired L1 entry is just a miss and the read moves on to L2. Expiring lazily, at read time, needs no background thread, but an expired entry keeps its slot until someone asks for it.',
        before: pickFiles(solution, ['multilevelcache/cache/CacheLayer.java', 'multilevelcache/eviction/EvictionPolicy.java', 'multilevelcache/Main.java']),
        after: unitFiles(`${EXT}/ext-time-to-live`, { only: ['CacheLayer.java', 'EvictionPolicy.java', 'LruEviction.java', 'ManualClock.java', 'Main.java'] }),
      },
    ],
    complexity: [
      { operation: 'get(key) with an L1 hit', time: 'O(1) on average', space: 'O(1)' },
      { operation: 'get(key) that misses all n layers', time: 'O(n) lookups and fills, plus one store load', space: 'O(1) per layer filled' },
      { operation: 'put(key, value) over n layers', time: 'O(n), plus one save under write-through', space: 'O(1) pending entry under write-back' },
      { operation: 'flush() with p pending writes', time: 'O(p) saves', space: 'O(1)' },
      { operation: 'the whole cache', time: 'none', space: 'O(total layer capacity), plus one lock object per key ever seen' },
    ],
    mistakes: [
      'Checking the layers and loading from the store without a per-key lock, so two readers of one key both go to the database.',
      'One lock around the whole cache: correct, but a slow load of one key stalls every reader of every other key.',
      'Saving write-back values when L1 evicts them, or never: the right moments are when the last layer drops the key, and flush.',
      'Forgetting that read fills evict too, so a pending write-back value pushed out by a read is lost.',
      'Plain long counters bumped from many threads, which lose updates and report the wrong hit ratio.',
      "Letting a slow load's result overwrite a newer write of the same key.",
    ],
    levelSignals: [
      {
        level: 'entry',
        signals: [
          'Reads walk L1, L2 and the store and fill the faster layers on the way back.',
          'Write-through and write-back both work for one thread.',
        ],
      },
      {
        level: 'mid',
        signals: [
          'Eviction and write rules are injected strategies, and last-layer evictions reach the write policy from both reads and writes.',
          'A per-key lock stops duplicate loads, and the counters cannot lose updates.',
        ],
      },
      {
        level: 'senior',
        signals: [
          "Explains the stale-fill race and why a key's write must wait for that key's load.",
          'Weighs per-key locks against lock striping and in-flight futures, and keeps slow saves outside shared locks.',
        ],
      },
    ],
  },
  followUps: [
    {
      q: 'Two requests miss the same key at once. What happens?',
      a: "Both call get, but only one can hold that key's lock. The first loads from the store and fills the layers, and the second waits, then finds the key in L1 and counts a hit. Without the lock, both would load, which on a busy key is a cache stampede.",
    },
    {
      q: 'When would you pick write-back over write-through?',
      a: 'Write-back when writes are frequent and losing the last few in a crash is acceptable, such as view counts: it turns many writes into few saves. Write-through when the store must always be current, such as prices or balances, at the cost of a round trip on every write.',
    },
    {
      q: 'What happens to pending write-back values if the process crashes?',
      a: 'They are lost, because they lived only in memory. Shorten the window with a timed flush, append each write to a local log first, or use write-through for data that must survive.',
    },
    {
      q: 'How would you handle another service changing the database directly?',
      a: "Add invalidate(key): under the key's lock, drop the key from every layer and discard any pending write for it. The other service calls it, or publishes an event the cache listens to, and a time to live is the fallback when nobody can tell the cache.",
    },
    {
      q: 'Why does the cache walk the layers, instead of each layer calling the next?',
      a: "The cache needs one place to hold the key's lock and to count where each read was answered. Layers that forwarded to each other would each need the lock and the counters, and a slow layer could hold its own monitor while calling the next.",
    },
    {
      q: 'Why not make the cache a Singleton?',
      a: 'Different data wants different layers and write policies, so one global cache fits none of them well, and tests need fresh caches over their own fake stores. Build each cache where it is wired up and inject it.',
    },
  ],
  rubric: [
    { area: 'correctness', item: 'Reads fill the faster layers, evictions follow the policy, and both write policies save at the right moments, including on read fills.', weight: 20, lessonId: 'testing-demoing' },
    { area: 'threadSafety', item: 'A per-key lock makes each miss load once and lets writes win over older loads, while other keys never wait.', weight: 25, lessonId: 'thread-safe-classes' },
    { area: 'patterns', item: 'Reads walk a chain of layers, and the eviction and write rules are injected strategies, with no Singleton.', weight: 15, lessonId: 'chain-of-responsibility' },
    { area: 'extensibility', item: 'A new eviction or write policy is a new class; the cache and the layers name only the interfaces.', weight: 10, lessonId: 'encapsulate-what-varies' },
    { area: 'responsibilities', item: 'Layers store and evict, policies decide, and the cache coordinates the chain and counts.', weight: 10, lessonId: 'responsibilities' },
    { area: 'validation', item: 'Bad capacities, missing parts and null keys or values fail fast.', weight: 5, lessonId: 'error-handling' },
    { area: 'encapsulation', item: 'Layers never hand out their maps, and every field stays private.', weight: 5, lessonId: 'encapsulation' },
    { area: 'tests', item: 'Tests stall a store load at a gate to force each race, check for waiting on another thread\'s lock, and stress the counters.', weight: 10, lessonId: 'testing-concurrency' },
  ],
};

export default problem;
