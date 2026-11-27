import type { Problem, SequenceSpec, UmlDiagram } from '../../types';
import { unitFiles } from '../../java';
import { demoOutput, pickFiles, problemPart } from '../helpers';

const EXT = 'problems/lfu-cache';

/** The cache's classes, one stage per part. Members a later part adds carry `since`. */
const diagram: UmlDiagram = {
  classes: [
    {
      id: 'lfucache',
      name: 'LfuCache',
      typeParams: 'K, V',
      kind: 'class',
      x: 2,
      y: 2,
      fields: [
        { visibility: '-', name: 'policy', type: 'LfuPolicy<K>', isFinal: true },
        { visibility: '-', name: 'cache', type: 'Cache<K, V>', isFinal: true, since: 2 },
      ],
      methods: [
        { visibility: '+', name: 'get', params: 'key: K', returns: 'Optional<V>' },
        { visibility: '+', name: 'put', params: 'key: K, value: V', returns: 'void' },
        { visibility: '+', name: 'containsKey', params: 'key: K', returns: 'boolean' },
        { visibility: '+', name: 'frequency', params: 'key: K', returns: 'int' },
        { visibility: '+', name: 'size', params: '', returns: 'int' },
        { visibility: '+', name: 'evictionOrder', params: '', returns: 'List<K>', since: 1 },
      ],
    },
    {
      id: 'lfu',
      name: 'LfuPolicy',
      typeParams: 'K',
      kind: 'class',
      x: 2,
      y: 42,
      fields: [
        { visibility: '-', name: 'frequencies', type: 'Map<K, Integer>', isFinal: true },
        { visibility: '-', name: 'buckets', type: 'Map<Integer, LinkedHashSet<K>>', isFinal: true },
        { visibility: '-', name: 'minFrequency', type: 'int' },
      ],
      methods: [
        { visibility: '+', name: 'keyAdded', params: 'key: K', returns: 'void' },
        { visibility: '+', name: 'keyUsed', params: 'key: K', returns: 'void' },
        { visibility: '+', name: 'evict', params: '', returns: 'K' },
        { visibility: '+', name: 'frequency', params: 'key: K', returns: 'int' },
        { visibility: '+', name: 'evictionOrder', params: '', returns: 'List<K>', since: 1 },
      ],
    },
    {
      id: 'cache',
      name: 'Cache',
      typeParams: 'K, V',
      kind: 'class',
      x: 62,
      y: 2,
      fields: [
        { visibility: '-', name: 'capacity', type: 'int', isFinal: true },
        { visibility: '-', name: 'policy', type: 'EvictionPolicy<K>', isFinal: true },
        { visibility: '-', name: 'values', type: 'Map<K, V>', isFinal: true },
      ],
      methods: [
        { visibility: '+', name: 'get', params: 'key: K', returns: 'Optional<V>' },
        { visibility: '+', name: 'put', params: 'key: K, value: V', returns: 'void' },
        { visibility: '+', name: 'containsKey', params: 'key: K', returns: 'boolean' },
        { visibility: '+', name: 'size', params: '', returns: 'int' },
        { visibility: '+', name: 'evictionOrder', params: '', returns: 'List<K>' },
      ],
    },
    {
      id: 'policy',
      name: 'EvictionPolicy',
      typeParams: 'K',
      kind: 'interface',
      x: 78,
      y: 44,
      fields: [],
      methods: [
        { visibility: '+', name: 'keyAdded', params: 'key: K', returns: 'void', isAbstract: true },
        { visibility: '+', name: 'keyUsed', params: 'key: K', returns: 'void', isAbstract: true },
        { visibility: '+', name: 'evict', params: '', returns: 'K', isAbstract: true },
        { visibility: '+', name: 'evictionOrder', params: '', returns: 'List<K>', isAbstract: true },
      ],
    },
    {
      id: 'lru',
      name: 'LruPolicy',
      typeParams: 'K',
      kind: 'class',
      x: 78,
      y: 76,
      fields: [{ visibility: '-', name: 'order', type: 'LinkedHashSet<K>', isFinal: true }],
      methods: [
        { visibility: '+', name: 'keyAdded', params: 'key: K', returns: 'void' },
        { visibility: '+', name: 'keyUsed', params: 'key: K', returns: 'void' },
        { visibility: '+', name: 'evict', params: '', returns: 'K' },
        { visibility: '+', name: 'evictionOrder', params: '', returns: 'List<K>' },
      ],
    },
  ],
  relations: [
    { id: 'r-counts', from: 'lfucache', to: 'lfu', kind: 'composition', label: 'policy', toMultiplicity: '1', field: 'policy' },
    { id: 'r-cache', from: 'lfucache', to: 'cache', kind: 'composition', label: 'cache', toMultiplicity: '1', field: 'cache' },
    { id: 'r-policy', from: 'cache', to: 'policy', kind: 'association', navigable: true, label: 'policy', toMultiplicity: '1', field: 'policy' },
    { id: 'r-lfu', from: 'lfu', to: 'policy', kind: 'realization' },
    { id: 'r-lru', from: 'lru', to: 'policy', kind: 'realization' },
  ],
  stages: [
    {
      caption: 'Part 1: LfuCache stores the values and asks its LfuPolicy, which keeps each key in a bucket for its use count and knows the lowest count.',
      add: ['lfucache', 'lfu', 'r-counts'],
      focus: ['lfu'],
    },
    { caption: 'Part 2: each bucket keeps its keys in the order they were used, and both classes list the keys in eviction order.', add: [], focus: ['lfu'] },
    {
      caption: 'Part 3: Cache asks an EvictionPolicy, LfuPolicy and LruPolicy implement it, and LfuCache becomes a Cache with an LfuPolicy.',
      add: ['cache', 'policy', 'lru', 'r-cache', 'r-policy', 'r-lfu', 'r-lru'],
      focus: ['cache', 'policy'],
    },
  ],
};

/** A put of a new key into a full cache with an LfuPolicy, as the final demo runs it. */
const putSequence: SequenceSpec = {
  participants: [
    { id: 'main', label: 'main: Main' },
    { id: 'pages', label: 'pages: Cache' },
    { id: 'values', label: 'values: HashMap' },
    { id: 'policy', label: 'policy: LfuPolicy' },
    { id: 'bucket', label: 'twice: LinkedHashSet' },
  ],
  messages: [
    {
      from: 'main',
      to: 'pages',
      label: 'put("/search", "Results")',
      kind: 'sync',
      caption: 'The cache is full: /home has 4 uses, and /cart and /help have 2 each, /cart used less recently. A new page arrives.',
    },
    { from: 'pages', to: 'values', label: 'containsKey("/search")', kind: 'sync', caption: 'Is this a stored key, which would just be a use?' },
    { from: 'values', to: 'pages', label: 'false', kind: 'return', caption: 'A new key, and the cache is full, so it must make room first.' },
    {
      from: 'pages',
      to: 'policy',
      label: 'evict()',
      kind: 'sync',
      caption: 'The cache does not decide which key goes. It asks its policy, through the EvictionPolicy interface.',
    },
    {
      from: 'policy',
      to: 'bucket',
      label: 'iterator().next()',
      kind: 'sync',
      caption: 'The lowest count in use is 2, so the policy goes straight to the bucket for 2, with no search.',
    },
    {
      from: 'bucket',
      to: 'policy',
      label: '"/cart"',
      kind: 'return',
      caption: 'Keys join the end of a bucket when they are used, so the first key is the least recently used of the two: /cart.',
    },
    {
      from: 'policy',
      to: 'pages',
      label: '"/cart"',
      kind: 'return',
      caption: 'The policy forgets /cart, removing it from its bucket and its count map, and names it. /help stays, alone in the bucket for 2.',
    },
    {
      from: 'pages',
      to: 'values',
      label: 'remove("/cart")',
      kind: 'sync',
      caption: 'The cache drops the value. Had the policy named a key the cache does not hold, put would throw here instead.',
    },
    { from: 'pages', to: 'values', label: 'put("/search", "Results")', kind: 'sync', caption: 'Now there is room for the new value.' },
    {
      from: 'pages',
      to: 'policy',
      label: 'keyAdded("/search")',
      kind: 'sync',
      caption: 'The new key gets 1 use, in the bucket for 1, and the lowest count drops back to 1.',
    },
    { from: 'pages', to: 'main', label: '', kind: 'return', caption: 'put returns. Next to go: /search, then /help, then /home.' },
  ],
  description: 'A put into a full cache: the cache asks its policy for a key, the policy takes the first key of its lowest bucket, and the cache makes room.',
};

const parts = [
  problemPart('lfu-cache', 1, diagram, {
    requirement: 'Part 1: build a cache with a fixed capacity that evicts the key used least often, with get, put and eviction all in O(1) time.',
    brief: `Build an LFU cache in the \`lfucache\` package from two classes: \`LfuCache<K, V>\` stores the values, and \`LfuPolicy<K>\` keeps a use count for every key and chooses which key to evict. The tests call:

- \`new LfuCache<>(int capacity)\`; a capacity below 1 throws \`IllegalArgumentException\`.
- \`Optional<V> get(K key)\` returns the value and counts as a use. A missing key returns \`Optional.empty()\` and changes nothing.
- \`void put(K key, V value)\` stores the value. A new key starts with one use, and putting a new value for a stored key counts as a use and evicts nothing. A new key that finds the cache full first [[eviction|evicts]] a key with the lowest use count.
- \`boolean containsKey(K key)\`, \`int frequency(K key)\`, which is 0 for a key not stored, and \`int size()\`. None of them counts as a use.
- On \`LfuPolicy\`: \`keyAdded\`, \`keyUsed\`, \`K evict()\` and \`int frequency(K key)\`. Adding a key it already tracks, or using one it does not, throws \`IllegalArgumentException\`, and \`evict\` with no keys throws \`IllegalStateException\`.

Null keys and values throw \`NullPointerException\`. When several keys share the lowest count, any of them may go for now; part 2 decides which. Every operation must run in [[big-o|O(1)]] time, so a design check rules out \`TreeMap\`, \`TreeSet\` and \`PriorityQueue\`, which cost O(log n), and another makes sure \`LfuCache\` leaves the counts to \`LfuPolicy\`.`,
    hints: [
      'Scanning every key for the lowest count is O(n). Instead, group the keys in buckets by count, a map from each count to the set of keys that have it, and remember the lowest count in use.',
      'A use moves a key from the bucket for its count to the bucket for count + 1. If that empties the bucket for the lowest count, the lowest count goes up by exactly one, because the key that just left is now there.',
      'A new key always has count 1, so after adding one, the lowest count is 1 again. To evict, take any key from the bucket for the lowest count, remove it there and from the count map, and let the cache drop its value.',
    ],
    solutionNotes:
      '`LfuPolicy` keeps two maps, each key to its count and each count to the set of keys that have it, plus `minFrequency`, the lowest count in use. A use moves one key up one bucket, a new key resets the lowest count to 1, and eviction takes a key from the lowest bucket, so nothing ever scans. `LfuCache` only stores values and tells the policy what happened, which is why part 3 can turn it into a cache that works with any policy.',
    openFirst: 'lfucache/LfuPolicy.java',
  }),
  problemPart('lfu-cache', 2, diagram, {
    requirement: 'Part 2: when several keys share the lowest count, evict the one used least recently, and let callers see the order keys would be evicted in.',
    brief: `Ties now have a rule: among the keys with the lowest count, evict the one used least recently. Add \`List<K> evictionOrder()\` to both \`LfuPolicy\` and \`LfuCache\`: every key in the order it would be evicted, lowest count first and least recently used first within a count. It returns a snapshot that callers cannot change, and reading it is not a use.

For example, with room for two keys, \`put(1)\`, \`put(2)\`, \`get(1)\` and \`put(3)\` evict 2, which was used less often. Then \`get(3)\` and \`put(4)\` evict 1, because 1 and 3 have both been used twice and 1 less recently. Get, put and eviction must stay O(1); \`evictionOrder\` may take longer, because it lists every key.`,
    hints: [
      'Keep each bucket in the order its keys arrived. A key joins a bucket at the moment it is used, so the first key in a bucket is the one used least recently.',
      'A `LinkedHashSet` keeps insertion order and still adds, removes and finds a key in O(1). Make every bucket one, and evict the first key of the lowest bucket through its iterator.',
      "For `evictionOrder`, sort the counts that have buckets, at most one per key, and add each bucket's keys in turn. Return `List.copyOf` of the result so callers cannot change it.",
    ],
    solutionNotes:
      'Each bucket became a `LinkedHashSet`, which keeps its keys in the order they arrived. A key joins a bucket at the moment it is used, so the first key in the lowest bucket is the least recently used among the least frequently used, and eviction is still O(1). `evictionOrder` sorts only the distinct counts and lists each bucket in order, and a hidden test compares it with a slow model after every one of two thousand random requests.',
    openFirst: 'lfucache/LfuPolicy.java',
  }),
  problemPart('lfu-cache', 3, diagram, {
    requirement: 'Part 3: make the eviction policy pluggable, so one cache class can evict by frequency or by recency, with two policies behind one interface.',
    brief: `\`EvictionPolicy<K>\` is given, with \`keyAdded\`, \`keyUsed\`, \`evict\` and \`evictionOrder\`. \`LfuPolicy\` already has those methods, so the starter declares that it implements the interface. Now:

- Build \`Cache<K, V>\`: \`new Cache<>(int capacity, EvictionPolicy<K> policy)\` with \`get\`, \`put\`, \`containsKey\`, \`size\` and \`evictionOrder\`, behaving like \`LfuCache\` but asking whatever policy it was given. Refuse a null policy, a capacity below 1, and a policy that already tracks keys, because it belongs to another cache.
- If the policy names a key the cache does not hold, \`put\` throws \`IllegalStateException\`.
- Build \`LruPolicy<K>\`, which evicts the key used least recently, however often it was used. It keeps the contract written on \`EvictionPolicy\`, with every method O(1) except \`evictionOrder\`.
- Rebuild \`LfuCache\` as a \`Cache\` with an \`LfuPolicy\`, so code from parts 1 and 2 keeps working, \`frequency\` included.

Design checks make sure \`Cache\` names only the interface, never \`LfuPolicy\` or \`LruPolicy\`, and that \`LfuCache\` builds on \`Cache\` instead of keeping a second copy of the cache logic.`,
    hints: [
      '`Cache` is your `LfuCache` from part 2 with one real change: its policy field has the type `EvictionPolicy<K>`, so it works with any policy passed in.',
      'For `LruPolicy`, one `LinkedHashSet` is enough: add a new key at the end, move a used key to the end by removing it and adding it back, and evict the first key.',
      'In `LfuCache`, create the `LfuPolicy` first and keep it in a field, then pass it to a new `Cache`. The cache sees it only as an `EvictionPolicy`, and `frequency` asks it directly.',
    ],
    solutionNotes:
      '`EvictionPolicy` is a [[strategy-pattern|strategy]]: `Cache` stores the values and reports each add and use, and the policy alone decides which key goes. `LfuPolicy` needed nothing beyond `implements`, `LruPolicy` is one `LinkedHashSet`, and `LfuCache` shrank to a `Cache` with an `LfuPolicy`, kept so that callers from parts 1 and 2 still work. The cache checks what a policy tells it, so a broken policy fails loudly instead of quietly growing the cache past its capacity.',
    openFirst: 'lfucache/Cache.java',
  }),
];

const solution = parts[parts.length - 1]!.solution;

const problem: Problem = {
  id: 'lfu-cache',
  number: 17,
  title: 'LFU cache',
  tier: 2,
  flagship: false,
  styles: ['DS'],
  minutes: 45,
  prompt:
    'Implement a least frequently used (LFU) cache. It holds a fixed number of entries, and when it is full, a new entry pushes out the one used least often. Reading and writing should both be fast.',
  askTheInterviewer: [
    {
      q: 'What should happen when the cache is full and a new key arrives?',
      answer: 'Evict the key used least often, then store the new one.',
      importance: 'mustAsk',
      why: 'This is the eviction policy and the heart of the design. Least frequently used needs a count for every key, not just an order.',
    },
    {
      q: 'Which operations count as a use?',
      answer: 'A get that finds the key, and a put on a key already stored. A new key starts with one use.',
      importance: 'mustAsk',
      why: 'It fixes when counts change: a put that replaces a value is a use, and a miss changes nothing.',
    },
    {
      q: 'How fast must get, put and eviction be?',
      answer: 'O(1) for all three.',
      importance: 'mustAsk',
      why: 'O(1) rules out scanning for the lowest count, and also a heap, which costs O(log n). It leads to buckets by count and a pointer to the lowest one.',
    },
    {
      q: 'If several keys share the lowest count, which one goes?',
      answer: 'Any of them for now. Later, the one used least recently.',
      importance: 'mustAsk',
      why: 'Ties are common, because every new key starts at one use. Part 2 makes the rule exact, which decides how each bucket is ordered.',
    },
    {
      q: 'Will we need other eviction policies?',
      answer: 'Yes: the same cache should also run as least recently used, chosen by the caller.',
      importance: 'mustAsk',
      why: 'It says to keep counting apart from storing from the start, so part 3 can put the policy behind an interface.',
    },
    {
      q: 'What types are the keys and values?',
      answer: 'Any types. Make the cache generic.',
      importance: 'useful',
      why: 'A generic `LfuCache<K, V>` is expected. Hard-coding String keys would be a [[red flag]] in a data-structure round.',
    },
    {
      q: 'Can a key or a value be null?',
      answer: 'No. Reject both.',
      importance: 'useful',
      why: '`get` returns an `Optional`, which cannot hold null, and a null value would make "absent" and "present but null" look the same.',
    },
    {
      q: 'Do counts ever reset or fade?',
      answer: 'Not in this round. A key keeps its count until it is evicted.',
      importance: 'useful',
      why: 'Without fading, a key that was popular last week can stay forever. Asking shows you know the weakness of least frequently used, which a follow-up covers.',
    },
    {
      q: 'Do you want a way to see which key goes next, for tests?',
      answer: 'Yes: a count for each key, and the keys in the order they would be evicted.',
      importance: 'useful',
      why: 'Tests can then check counts and tie-breaking directly, instead of guessing from which key disappears.',
    },
    {
      q: 'Will several threads share one cache?',
      answer: 'Not in this round.',
      importance: 'useful',
      why: 'It keeps locks out of the parts. Still say what a lock would cover: every get moves a key between buckets, so reads are writes.',
    },
    {
      q: 'Should the cache save its entries to disk?',
      answer: 'No. One process, in memory.',
      importance: 'irrelevant',
      why: 'Saving entries is a system design question, and here it only takes time away from the buckets.',
    },
    {
      q: 'Which hash function should the maps use?',
      answer: "Whatever Java's HashMap does.",
      importance: 'irrelevant',
      why: "The keys' own `hashCode` and Java's `HashMap` take care of it, and nothing in the design changes.",
    },
  ],
  parts,
  walkthrough: {
    requirements: {
      functional: [
        '`get(key)` returns the value and counts as a use; a missing key returns an empty `Optional`.',
        '`put(key, value)` stores a value; a new key in a full cache first evicts the key used least often, and among those, the one used least recently.',
        'The eviction policy is pluggable: the same cache class evicts by frequency or by recency.',
        '`frequency(key)` and `evictionOrder()` show the counts and the next keys to go, for tests and debugging.',
      ],
      nonFunctional: [
        'get, put and eviction run in O(1) time; only `evictionOrder()` walks the keys.',
        'Generic in its key and value types, with nulls rejected.',
        'Open to new policies: a new policy is a new class, and `Cache` does not change.',
        'Single-threaded and in memory, in one process.',
      ],
      outOfScope: [
        'Sharing one cache between threads; the concurrency notes say what a lock would cover.',
        'Counts that fade over time, which a follow-up covers.',
        'Expiry by time, saving entries to disk, and sharing entries across servers.',
      ],
    },
    useCases: [
      'A product service caches product pages, and a page viewed often stays even while many new pages are viewed once.',
      'A caller stores a value in a full cache, and the key used least often, or least recently among equals, is evicted.',
      'An engineer runs the same traffic through both policies and compares which keys each one keeps.',
      'A test reads `evictionOrder()` to check exactly which key goes next.',
    ],
    api: [
      { signature: 'LfuCache(int capacity)', description: 'An empty cache that evicts by frequency. Throws IllegalArgumentException for a capacity below 1.' },
      { signature: 'Optional<V> get(K key)', description: 'The value, counting this as a use; empty for a key not stored, with nothing changed.' },
      {
        signature: 'void put(K key, V value)',
        description: 'Stores the value. A stored key counts a use; a new key in a full cache first evicts the key the policy chooses.',
      },
      { signature: 'int frequency(K key)', description: "LfuCache's count of uses for the key, and 0 for a key not stored. Asking is not a use." },
      { signature: 'List<K> evictionOrder()', description: 'Every key in the order it would be evicted, as an unmodifiable snapshot. Reading it is not a use.' },
      {
        signature: 'Cache(int capacity, EvictionPolicy<K> policy)',
        description: 'A cache that asks the given policy what to evict. Throws for a null policy, a capacity below 1, or a policy that already tracks keys.',
      },
      { signature: 'K evict()', description: "EvictionPolicy's method: forgets the key it chooses and returns it. Throws IllegalStateException when it tracks no keys." },
    ],
    entities: [
      { name: 'LfuCache', why: 'The class callers from parts 1 and 2 know: a Cache with an LfuPolicy, plus frequency.' },
      { name: 'LfuPolicy', why: 'The frequency buckets: a count per key, a bucket of keys per count, and the lowest count in use.' },
      { name: 'Cache', why: 'Stores the values, enforces the capacity, and reports every add and use to its policy.' },
      { name: 'EvictionPolicy', why: 'The interface every policy implements: hear about adds and uses, choose a key to evict, list the order.' },
      { name: 'LruPolicy', why: 'The second policy: one ordered set, least recently used first.' },
    ],
    diagram,
    patternsUsed: [
      {
        pattern: 'Strategy',
        why: '`EvictionPolicy` is the strategy and `Cache` the context: the cache stores values and reports what happens, and the policy decides which key goes. A first in, first out policy, which the second extension adds, is one new class with no change to `Cache`.',
      },
      {
        pattern: 'Dependency Injection',
        why: '`Cache` receives its policy through the constructor, so the caller chooses frequency or recency. The tests pass a policy that records every call and a broken one that names a stranger, which no hard-coded policy would allow.',
      },
    ],
    patternsNotUsed: [
      {
        pattern: 'Template Method',
        why: 'An abstract cache with an abstract `chooseVictim` method would fix the policy per subclass at compile time. Composition lets a caller pick the policy when building the cache, and lets each policy be tested alone.',
      },
      {
        pattern: 'Observer',
        why: 'The cache calls exactly one policy and needs its answer from `evict`, which makes it a strategy, not a broadcast to listeners. Observers would suit statistics or logging that only listen.',
      },
      {
        pattern: 'Decorator',
        why: '`LfuCache` wraps a `Cache`, but it offers different methods, `frequency` among them, and shares no interface with it. It is plain composition; a decorator has the same interface as the object it wraps.',
      },
      {
        pattern: 'Singleton',
        why: 'Each cache needs its own fresh policy, which the constructor checks, and every test builds its own. A shared instance would mix the counts of different caches.',
      },
    ],
    sequence: putSequence,
    solution,
    solutionNotes: {
      'lfucache/Cache.java:15': 'The field has the interface type, so the cache works with any policy and never knows which one it has.',
      'lfucache/Cache.java:24': "A policy that already tracks keys belongs to another cache. Sharing one would mix two caches' counts, so the constructor refuses it.",
      'lfucache/Cache.java:36': 'Only a hit is a use. A miss returns before the policy hears anything.',
      'lfucache/Cache.java:50': 'The cache asks and the policy decides. This one line is where frequency or recency comes in.',
      'lfucache/Cache.java:51': 'The cache checks the answer: a policy that names a key the cache does not hold has a bug, and failing here stops the cache growing past its capacity.',
      'lfucache/LfuPolicy.java:20': 'One bucket per use count, each a `LinkedHashSet` in the order its keys arrived, so the first key is the least recently used of its count.',
      'lfucache/LfuPolicy.java:22': 'The lowest count in use, so eviction goes straight to the right bucket instead of searching.',
      'lfucache/LfuPolicy.java:31': 'A new key always has the lowest possible count, 1.',
      'lfucache/LfuPolicy.java:46': 'If the key emptied the lowest bucket as it left, the new lowest count is exactly one more: the key that just moved is there.',
      'lfucache/LfuPolicy.java:51': 'The used key joins the end of its new bucket, which is what keeps each bucket in order of recency.',
      'lfucache/LfuPolicy.java:61': 'A fallback for a caller that evicts twice in a row: the lowest bucket is gone, so search the counts once. Inside the cache, a new key always comes between evictions, so this never runs.',
      'lfucache/LfuPolicy.java:86': '`evictionOrder` sorts only the distinct counts, at most one per key. It is for tests and debugging, so it may cost more than O(1).',
      'lfucache/LruPolicy.java:25': 'Removing and adding back moves the key to the end in O(1): a `LinkedHashSet` is a hash table with a linked list through it.',
      'lfucache/LfuCache.java:11': 'The policy is created first and kept with its own type, so `frequency` can ask it, while `Cache` sees it only as an `EvictionPolicy`.',
      'lfucache/LfuCache.java:15': 'Everything else is the general cache. `LfuCache` adds only its name and `frequency`.',
    },
    demoOutput: demoOutput('lfu-cache-p3'),
    concurrency: `**What would be shared.** Nothing in these three parts: one cache, one thread. If several threads shared a cache, they would share its values map and everything inside its policy: the count map, the buckets and the lowest count. Every \`get\` is a write, because a hit moves its key to another bucket, so two threads using the same hot key could lose a count or leave the key in two buckets.

**How to guard it.** One lock in \`Cache\`, held for each whole call, \`get\` and \`evictionOrder\` included. The values and the policy must change together, so a [[concurrent-hash-map|ConcurrentHashMap]] for the values alone would leave the policy unguarded, and a [[read-write-lock|read-write lock]] would let two "reads" move keys at once. The policies then need no locks of their own, because only the cache calls them, and only while it holds its lock.

**If one lock became the bottleneck.** Shard the cache by the key's hash code, each shard with its own lock and its own policy, at the cost of evicting the least used key of one shard rather than of the whole cache. Caches built for heavy traffic go further: they record uses in buffers that are applied in batches, and they estimate counts in a small fixed-size table instead of keeping one per key.`,
    edgeCases: [
      'A capacity of 1: every new key evicts the previous one, whatever its count.',
      'A put on a stored key in a full cache replaces the value, counts a use and evicts nothing.',
      'A get that misses changes nothing: no count and no order.',
      'A new key in a full cache never evicts itself: it is added after the eviction, with one use.',
      'A key that comes back after being evicted starts again from one use.',
      'Using the last key with the lowest count moves the lowest count up by exactly one.',
      'Several keys tie on the lowest count: the one used least recently goes.',
      'A policy shared between two caches, or one that names a key the cache does not hold, is refused with an exception.',
    ],
    testsExplained: [
      { test: 'a full cache evicts the key used least often', proves: 'The core rule: with room for two, the key with fewer uses goes, and the size stays at the capacity.' },
      { test: 'the lowest count moves up when its last key is used', proves: 'The lowest count stays right when its bucket empties, without any search.' },
      {
        test: 'the classic example: put 1, put 2, get 1, put 3, get 2, get 3, put 4, get 1, get 3, get 4',
        proves: 'Counts and the tie-break together: the second eviction is decided by recency, because both keys have two uses.',
      },
      {
        test: 'the cache matches a slow, obviously correct model over two thousand random requests',
        proves: 'A model that sorts by count, then by last use, agrees with the O(1) buckets after every request.',
      },
      {
        test: 'with LruPolicy, the same requests evict the key used least recently, however often it was used',
        proves: 'The policy really is pluggable: the same cache class and the same requests keep a different key.',
      },
      {
        test: 'the cache tells its policy about every new key and every use, and nothing else',
        proves: 'A recording policy sees the exact calls, so misses, containsKey and size never disturb a policy.',
      },
      { test: 'a policy that chooses a key the cache does not hold is caught', proves: 'The cache checks the answer it gets, so a broken policy fails loudly.' },
      {
        test: 'with no key used twice, both policies evict keys in the order they arrived',
        proves: 'When counts never differ, least frequently used falls back on recency, so it agrees with least recently used.',
      },
      { test: 'Cache knows only the EvictionPolicy interface, never LfuPolicy or LruPolicy', proves: 'An ArchUnit rule keeps the cache open to new policies without edits.' },
    ],
    extensions: [
      {
        whatIf: 'What if callers need to remove a key themselves?',
        change:
          'Add `Cache.remove(key)` and a fourth policy method, `keyRemoved`, which every policy must now implement: that is the cost of a new method on an interface. `LruPolicy` drops the key from its order. `LfuPolicy` drops it from its bucket, and if that empties the lowest bucket, the lowest count goes stale; the fallback in `evict` already finds the next one, and inside the cache a new key always comes before the next eviction.',
        before: pickFiles(solution, ['lfucache/EvictionPolicy.java', 'lfucache/Cache.java', 'lfucache/LfuPolicy.java', 'lfucache/LruPolicy.java']),
        after: unitFiles(`${EXT}/ext-remove`, { only: ['EvictionPolicy.java', 'Cache.java', 'LfuPolicy.java', 'LruPolicy.java'] }),
      },
      {
        whatIf: 'What if a third policy is needed, such as first in, first out?',
        change:
          '`FifoPolicy` evicts the key stored earliest and ignores uses: one `LinkedHashSet` in the order keys arrived. It is one new class, and `Cache`, `EvictionPolicy` and the other policies do not change, which is what the Strategy pattern bought in part 3. On the same requests, the three policies evict three different keys, which the new demo prints.',
        before: pickFiles(solution, ['lfucache/Main.java']),
        after: unitFiles(`${EXT}/ext-fifo`, { only: ['FifoPolicy.java', 'Main.java'] }),
      },
    ],
    complexity: [
      { operation: 'get(key)', time: 'O(1) on average: one lookup, and the key moves up one bucket', space: 'O(1)' },
      { operation: 'put(key, value), including one eviction', time: 'O(1) on average', space: 'O(1) for each new key' },
      { operation: 'evict() in LfuPolicy', time: 'O(1): the first key of the lowest bucket', space: 'O(1)' },
      { operation: 'evictionOrder()', time: 'O(n + F log F) for n keys and F distinct counts', space: 'O(n) for the snapshot' },
      { operation: 'the whole cache', time: 'none', space: 'O(capacity): each key sits in the values map, the count map and one bucket' },
    ],
    mistakes: [
      'Finding the key to evict by scanning every count, which makes put O(n) once the cache is full.',
      "Keeping the counts in a `PriorityQueue`. Changing a key's count means removing it from the heap, which is O(n), and adding it back costs O(log n).",
      'Forgetting to reset the lowest count to 1 when a new key arrives, so the next eviction looks in the wrong bucket.',
      'Breaking ties at random or by key order instead of by recency, so the same requests evict different keys.',
      'Letting `Cache` check `instanceof LfuPolicy`, or switch on a policy name. Every new policy then edits the cache.',
      'Counting a miss, or a call to `containsKey`, as a use.',
    ],
    levelSignals: [
      {
        level: 'entry',
        signals: [
          'Gets get and put working with a count per key and evicts the least used key, even with a scan, and explains why a scan is O(n).',
          'Handles a full cache, a stored key and a missing key correctly, in a generic class.',
        ],
      },
      {
        level: 'mid',
        signals: [
          'Builds frequency buckets with a pointer to the lowest count, so get, put and eviction are O(1), and explains why a heap is not enough.',
          'Breaks ties by recency with an ordered set per bucket, and says why the first key in a bucket is the least recently used.',
        ],
      },
      {
        level: 'senior',
        signals: [
          'Separates storing from choosing what to evict, puts the policy behind an interface, and keeps the cache free of policy names.',
          'Discusses the weaknesses of least frequently used, such as old popular keys that never leave, and remedies such as fading counts.',
        ],
      },
    ],
  },
  followUps: [
    {
      q: 'Why not keep the keys in a priority queue ordered by count?',
      a: 'Every get changes a count, and a `PriorityQueue` cannot move an element: you remove it in O(n) and add it back in O(log n). Buckets work because a count only ever goes up by one, so a key moves to the next bucket in O(1). The lowest bucket is tracked directly, so eviction needs no heap at all.',
    },
    {
      q: 'A key was hot last week and is never used now, but its count keeps it in the cache. How would you fix that?',
      a: 'That is the classic weakness of least frequently used. Let the counts fade: halve every count at regular intervals, or count only the uses within a window of recent requests. Production caches such as Caffeine combine a small recency window with a compact frequency table that fades, which keeps both new keys and steadily popular ones.',
    },
    {
      q: 'When would you choose least recently used over least frequently used?',
      a: 'Least recently used adapts quickly when the popular keys change, and costs less: one ordered set. Least frequently used keeps steadily popular keys through bursts of one-off requests, such as a crawler reading every page once. With the policy behind an interface, you can measure both on real traffic and choose with numbers.',
    },
    {
      q: 'How would you make the cache safe for several threads?',
      a: "Put one lock in `Cache` and hold it for each whole call, get included, because a get moves its key between buckets. The policies stay single-threaded, since only the cache calls them, under its lock. If the lock becomes a bottleneck, shard by the key's hash code, each shard with its own lock and policy.",
    },
    {
      q: 'Why does the cache check the key the policy names?',
      a: 'A policy may be written by someone else, and a wrong answer would otherwise corrupt the cache quietly: it would remove nothing, add the new key anyway, and grow past its capacity. The check costs one map lookup and turns a silent bug into an exception at the line that caused it.',
    },
    {
      q: 'How would you test that both policies behave correctly?',
      a: "Write the contract once, refusing a key twice, refusing a use of an unknown key and refusing to evict when empty, and run it against every policy. Then compare each policy with a slow model that sorts the keys by the policy's rule, over thousands of random requests. These tests do both, and a new policy gets the same checks for free.",
    },
  ],
  rubric: [
    { area: 'correctness', item: 'Counts, ties and evictions follow the rules exactly for both policies, edge cases included.', weight: 20, lessonId: 'collections' },
    { area: 'patterns', item: 'The policy is a strategy behind EvictionPolicy, and Cache never names a concrete policy.', weight: 15, lessonId: 'strategy' },
    { area: 'responsibilities', item: 'Cache stores values and enforces the capacity; each policy only tracks keys and chooses what to evict.', weight: 15, lessonId: 'responsibilities' },
    { area: 'extensibility', item: 'A new policy is one new class, and code from earlier parts keeps working through LfuCache.', weight: 15, lessonId: 'ocp' },
    { area: 'encapsulation', item: 'Buckets, counts and the order stay private, and evictionOrder returns a snapshot.', weight: 10, lessonId: 'encapsulation' },
    { area: 'validation', item: 'A bad capacity, nulls, a shared policy and a policy that names a stranger all fail fast.', weight: 10, lessonId: 'design-by-contract' },
    { area: 'tests', item: 'Tests check the exact eviction order, run one contract against both policies, and compare with a slow model.', weight: 15, lessonId: 'testing-design' },
  ],
};

export default problem;
