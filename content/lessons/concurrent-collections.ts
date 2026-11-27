import type { PatternScenePreset, StandardLesson, ThreadTimelinePreset, UmlDiagram } from '../types';
import { countTouched, unitFile, unitFiles, unitOutput } from '../java';

const U = 'lessons/lesson-9-8-concurrent-collections';

/** Step 1: every call on a synchronized map holds the lock, yet get-then-put loses a latte. */
export const wrapperTimeline: ThreadTimelinePreset = {
  title: 'Two lattes, one synchronized map',
  threads: [
    { id: 'till', label: 'Till' },
    { id: 'app', label: 'Order app' },
  ],
  locks: [{ id: 'map', label: 'map lock' }],
  shared: [{ id: 'latte', label: 'lattes', value: '2' }],
  steps: [
    {
      thread: 'till',
      action: 'get("latte") → 2',
      owner: { map: 'till' },
      caption: 'The till asks how many lattes have been sold. The wrapper takes the map lock just for this call, and the answer is 2.',
    },
    {
      thread: 'till',
      action: 'get returns',
      owner: { map: null },
      caption: 'get returns, and the wrapper lets go of the lock. The till is holding a number, 2, that nothing protects any more.',
    },
    {
      thread: 'app',
      action: 'get("latte") → 2',
      owner: { map: 'app' },
      caption: 'Before the till writes, the app rings a latte too. It takes the free lock and reads the same 2.',
    },
    { thread: 'app', action: 'get returns', owner: { map: null }, caption: 'The app lets go of the lock as well. Both now plan to write 3.' },
    { thread: 'till', action: 'put("latte", 3)', owner: { map: 'till' }, shared: { latte: '3' }, caption: 'The till takes the lock again and writes 2 + 1 = 3.' },
    { thread: 'till', action: 'put returns', owner: { map: null }, caption: 'Its put returns, and the lock is free again.' },
    {
      thread: 'app',
      action: 'put("latte", 3)',
      owner: { map: 'app' },
      shared: { latte: '3' },
      note: 'lost update',
      caption: "The app writes its own 2 + 1 = 3 over the till's 3. Two lattes were rung, and the count went up by one.",
    },
    {
      thread: 'app',
      action: 'put returns',
      owner: { map: null },
      states: { till: 'done', app: 'done' },
      caption: 'Every call held the lock, yet a sale was lost. The lock covered each call, never the read and the write together.',
    },
  ],
};

/** Step 2: tills on different drinks update different bins at once; two on the same drink take turns. */
export const tellersScene: PatternScenePreset = {
  title: 'Many tellers: tills on different drinks never wait',
  nodes: [
    { id: 'till', label: 'till : Thread', x: 6, y: 5 },
    { id: 'app', label: 'app : Thread', x: 6, y: 15 },
    { id: 'kiosk', label: 'kiosk : Thread', x: 6, y: 25 },
    { id: 'map', kind: 'frame', label: 'orders : ConcurrentHashMap', x: 42, y: 2, w: 38, h: 30 },
    { id: 'latte', kind: 'item', label: 'latte → 2', x: 46, y: 6 },
    { id: 'mocha', kind: 'item', label: 'mocha → 5', x: 46, y: 15 },
    { id: 'tea', kind: 'item', label: 'tea → 1', x: 46, y: 24 },
  ],
  steps: [
    {
      caption: 'The map keeps its entries in small bins. Each drink lands in one bin, and a thread that updates a drink locks only that bin.',
      code: 'ConcurrentHashMap<String, Integer> orders = new ConcurrentHashMap<>();',
      focus: ['map'],
    },
    {
      caption: 'The till rings a latte and the app rings a mocha at the same moment. Different bins, so neither waits: two tellers, two accounts.',
      code: 'orders.merge(drink, 1, Integer::sum);',
      update: { latte: { label: 'latte → 3' }, mocha: { label: 'mocha → 6' } },
      signals: [
        { path: ['till', 'latte'], label: 'merge("latte", 1, sum)' },
        { path: ['app', 'mocha'], label: 'merge("mocha", 1, sum)' },
      ],
    },
    {
      caption: "Now the till and the kiosk both ring a latte. They need the same bin, so the kiosk waits while the till's merge reads 3 and writes 4.",
      code: 'orders.merge("latte", 1, Integer::sum); // the till',
      update: { latte: { label: 'latte → 4' } },
      badges: { kiosk: 'waits for the latte bin' },
      signals: [{ path: ['till', 'latte'], label: 'merge("latte", 1, sum)' }, { path: ['kiosk', 'latte'] }],
    },
    {
      caption: "The till's merge is done, so the kiosk's runs: it reads 4 and writes 5 in the same call. Two lattes, two more on the count.",
      code: 'orders.merge("latte", 1, Integer::sum); // the kiosk',
      update: { latte: { label: 'latte → 5' } },
      signals: [{ path: ['kiosk', 'latte'], label: 'merge("latte", 1, sum)' }],
    },
    {
      caption: 'Reading takes no lock at all. The app asks for the latte count and gets 5, the last finished write, while other tills keep working.',
      code: 'int lattes = orders.getOrDefault("latte", 0);',
      signals: [
        { path: ['app', 'latte'], label: 'getOrDefault("latte", 0)' },
        { path: ['latte', 'app'], label: '5', back: true, wave: 1 },
      ],
    },
  ],
};

/** Step 3: two classes that do each compound job in one call on a ConcurrentHashMap. */
const collectionsDiagram: UmlDiagram = {
  classes: [
    {
      id: 'tally',
      name: 'DrinkTally',
      kind: 'class',
      x: 2,
      y: 2,
      fields: [{ visibility: '-', name: 'counts', type: 'ConcurrentHashMap<String, Integer>', isFinal: true }],
      methods: [
        { visibility: '+', name: 'record', params: 'drink: String', returns: 'int' },
        { visibility: '+', name: 'count', params: 'drink: String', returns: 'int' },
        { visibility: '+', name: 'snapshot', params: '', returns: 'Map<String, Integer>' },
      ],
    },
    {
      id: 'history',
      name: 'OrderHistory',
      kind: 'class',
      x: 2,
      y: 22,
      fields: [{ visibility: '-', name: 'orders', type: 'ConcurrentHashMap<String, Queue<String>>', isFinal: true }],
      methods: [
        { visibility: '+', name: 'add', params: 'customer: String, drink: String', returns: 'void' },
        { visibility: '+', name: 'ordersFor', params: 'customer: String', returns: 'List<String>' },
      ],
    },
    {
      id: 'chm',
      name: 'ConcurrentHashMap',
      kind: 'class',
      typeParams: 'K, V',
      x: 60,
      y: 2,
      fields: [],
      methods: [
        { visibility: '+', name: 'merge', params: 'key: K, value: V, f: BiFunction', returns: 'V' },
        { visibility: '+', name: 'computeIfAbsent', params: 'key: K, f: Function', returns: 'V' },
        { visibility: '+', name: 'getOrDefault', params: 'key: Object, fallback: V', returns: 'V' },
        { visibility: '+', name: 'putIfAbsent', params: 'key: K, value: V', returns: 'V' },
      ],
    },
  ],
  relations: [
    { id: 'r-counts', from: 'tally', to: 'chm', kind: 'association', navigable: true, label: 'counts', toMultiplicity: '1', field: 'counts' },
    { id: 'r-orders', from: 'history', to: 'chm', kind: 'association', navigable: true, label: 'orders', toMultiplicity: '1', field: 'orders' },
  ],
};

const BOARD_ORDER = ['DrinkTally.java', 'Till.java', 'OrderApp.java', 'BaristaBoard.java', 'OrderTest.java'];

const before = unitFiles(`${U}/before`, { order: BOARD_ORDER });
const beforeChanged = unitFiles(`${U}/before-changed`, { order: BOARD_ORDER });
const after = unitFiles(`${U}/after`, { order: BOARD_ORDER });
const afterChanged = unitFiles(`${U}/after-changed`, { order: BOARD_ORDER });

export const concurrentCollectionsLesson: StandardLesson = {
  id: 'concurrent-collections',
  module: 'm9',
  order: 8,
  number: '9.8',
  title: 'Concurrent collections, or many tellers for many accounts',
  idea: 'Concurrent collections let many threads share a map, list or queue without one big lock, and their atomic methods, such as merge and computeIfAbsent, do a whole compound job in one call, which a synchronized wrapper never does.',
  minutes: 14,
  prerequisites: ['collections', 'race-conditions', 'atomics-cas'],
  outcomes: [
    'Explain why a synchronized wrapper does not make compound actions safe, and spot get-then-put and check-then-act on shared maps.',
    "Use ConcurrentHashMap's merge and computeIfAbsent to do a per-key job in one atomic call.",
    'Choose between CopyOnWriteArrayList, ConcurrentLinkedQueue and a BlockingQueue by how the collection is used.',
  ],
  analogy: {
    title: 'A bank with many tellers',
    body: "A bank doesn't make every customer wait for a single teller. Many tellers work at once, each serving a different account, and two customers only queue when they need the very same account at the same moment.\n\nA synchronized wrapper is the bank with one teller: safe, but everyone waits. A ConcurrentHashMap is the bank with many tellers, and its merge is a teller who reads your balance, adds your deposit and writes it back before serving anyone else at that account.",
  },
  pain: {
    story:
      "The barista board above Daily Grind's espresso machine shows how many of each drink have been ordered today. The tills and the phone app count every order on one shared map, made with `Collections.synchronizedMap`, so every single call on it is [[thread-safe]]. Each seller reads the current count and writes back one more. It works, and the tests pass.",
    code: unitFiles(`${U}/pain`, { order: ['Till.java', 'OrderApp.java', 'BaristaBoard.java', 'Main.java'] }),
    changeRequest: '"The phone app is going live. At 8 am it will send dozens of orders a second, at the same moments as the tills."',
    hurts: [
      'Reading the count and writing it back are two calls, and the map is unlocked between them. Run the code: two lattes rung at the same moment add only one to the board.',
      'The board copies the map without holding its lock, so a till that adds a new drink mid-copy can make it throw `ConcurrentModificationException`.',
      'Fixing both with `synchronized (orders)` blocks in every class works, but then every till, the app and the board wait for each other on one lock.',
    ],
  },
  steps: [
    {
      title: 'Every call is safe, the job is not',
      md: "A [[synchronized wrapper]], such as the map from `Collections.synchronizedMap`, takes the map's lock for every single call. That stops two tills from corrupting the map, and it is all the wrapper promises. The pain's `orders.put(drink, orders.getOrDefault(drink, 0) + 1)` is a [[read-modify-write]] made of two calls, and the lock is free in the gap between them: a [[compound action]] like this one needs one lock around the whole job. Step through the till and the app ringing a latte at the same moment.",
      diagram: {
        kind: 'visualizer',
        id: 'lock-timeline',
        preset: wrapperTimeline,
        caption: 'The lock is taken and released around each call, so the read and the write can be split by another thread.',
      },
    },
    {
      title: 'Many tellers, many accounts',
      md: 'A [[ConcurrentHashMap]] works like a bank with many tellers. Its entries live in many small bins, and a thread that updates a key locks only that key\'s bin, so tills ringing different drinks never wait for each other. Reads take no lock at all. Only two tills that want the same drink at the same moment take turns, and only for as long as one update lasts.',
      diagram: { kind: 'visualizer', id: 'object-scene', preset: tellersScene, caption: 'Different drinks update at once; the same drink takes turns; reads never wait.' },
      callout: {
        tone: 'simplification',
        md: 'The scene draws three bins, one drink each. A real `ConcurrentHashMap` starts with 16 bins, grows as it fills, and several keys can share a bin.',
      },
    },
    {
      title: 'One call per job: merge and computeIfAbsent',
      md: "The map's compound methods do a whole job in one atomic call. `merge(drink, 1, Integer::sum)` reads the count, adds one and writes it back with the bin locked: one call, no gap. `computeIfAbsent(customer, name -> new ConcurrentLinkedQueue<>())` creates a customer's history only if none exists, so two tills can never each create one and lose an order; `putIfAbsent` and `compute` are atomic in the same way. The function you pass runs while the bin is locked, so keep it short and never touch the same map from inside it.",
      diagram: {
        kind: 'umlCode',
        title: 'Two classes built on ConcurrentHashMap',
        diagram: collectionsDiagram,
        files: unitFiles(`${U}/example`, { only: ['DrinkTally.java', 'OrderHistory.java'] }),
        caption: '`DrinkTally` counts with `merge`; `OrderHistory` creates each customer\'s queue with `computeIfAbsent`. Point at an arrow to find the field.',
      },
    },
    {
      title: 'Lists and queues for many threads',
      md: 'Maps are not the only shared collections. A [[copy-on-write]] list, `CopyOnWriteArrayList`, copies its whole array on every change, which makes reading and iterating free of locks; it suits lists that are read constantly and changed rarely, such as the screens that show each order. `ConcurrentLinkedQueue` lets any number of threads add and remove without a lock, and a [[BlockingQueue]] adds waiting, the heart of [[producer-consumer]]: `take()` waits for an item and `put()` waits for room. The table says which to pick.',
      diagram: {
        kind: 'table',
        columns: ['Collection', 'Good for', 'Watch out for'],
        rows: [
          ['ConcurrentHashMap', 'Shared maps: counts, caches, lookups by key', 'Compound jobs must use merge, compute or computeIfAbsent'],
          ['ConcurrentHashMap.newKeySet()', 'A shared set, such as customers seen today', 'No order; add() already tells you if the element was new'],
          ['CopyOnWriteArrayList', 'Lists read far more than changed: listeners, screens', 'Every change copies the whole list'],
          ['ConcurrentLinkedQueue', 'Handing items between threads without locks', 'size() walks the whole queue; poll() returns null when empty'],
          ['ArrayBlockingQueue, LinkedBlockingQueue', 'Producers and consumers that must wait: tickets for baristas', 'Give it a capacity, so a slow consumer pushes back on producers'],
          ['Collections.synchronizedMap and friends', 'Single calls on an older shared collection', 'Compound actions and iteration still need synchronized (map)'],
        ],
        caption: 'Pick by how the collection is used, not only by what it holds.',
      },
    },
    {
      title: 'Reading while others write',
      md: 'Looping over a `HashMap` while another thread changes it can throw [[concurrent-modification|ConcurrentModificationException]], and so can a synchronized wrapper unless the loop holds the map\'s lock throughout. The concurrent collections never throw it. A `ConcurrentHashMap` iterator is weakly consistent: it sees each entry at most once, and may or may not see changes made while it runs. A `CopyOnWriteArrayList` iterator walks the array as it was when the loop began, so a screen can even unsubscribe itself in the middle of an announcement.',
      diagram: {
        kind: 'code',
        files: unitFiles(`${U}/screens`, { order: ['OrderScreens.java', 'Main.java'] }),
        runnable: true,
        mainClass: 'dailygrind.screens.Main',
        output: unitOutput(`${U}/screens`),
        caption: 'The welcome screen removes itself during the first announcement. With an ArrayList, the loop would throw; here it simply finishes.',
      },
    },
  ],
  example: {
    intro:
      'Three files: `DrinkTally` counting orders per drink with `merge`, `OrderHistory` keeping each customer\'s orders with `computeIfAbsent`, and a `Main` where four tills ring at once. Turn on line notes for the reasoning behind each line.',
    files: unitFiles(`${U}/example`, { order: ['DrinkTally.java', 'OrderHistory.java', 'Main.java'] }),
    mainClass: 'dailygrind.board.Main',
    lineNotes: {
      'dailygrind/board/DrinkTally.java:10': 'Declared as a ConcurrentHashMap on purpose: this class relies on its atomic merge, and the type says so.',
      'dailygrind/board/DrinkTally.java:14': "One call does the whole job: read the count, add one, write it back, with only this drink's bin locked. Integer::sum adds the old count and the 1.",
      'dailygrind/board/DrinkTally.java:19': 'A read takes no lock. It sees the last finished write for this drink.',
      'dailygrind/board/DrinkTally.java:24': 'Copying walks the map while tills keep ringing. It never throws, and a drink added mid-copy may or may not appear.',
      'dailygrind/board/OrderHistory.java:11': 'A map from customer to a queue of drinks. Both levels are concurrent: the map for creating histories, the queue for adding to one.',
      'dailygrind/board/OrderHistory.java:16': "computeIfAbsent creates a customer's queue at most once, even when two tills ring that customer's first drink together. add() then puts the drink at the end without a lock.",
      'dailygrind/board/OrderHistory.java:22': 'Hand out a copy, never the live queue, so callers cannot change the history.',
      'dailygrind/board/Main.java:21': 'Four tills record lattes and mochas at the same moment. No line here takes a lock.',
      'dailygrind/board/Main.java:22': "Every till adds to Maya's history. The first creates it; the others find it.",
      'dailygrind/board/Main.java:31': 'join() before printing, so the output is the same on every run.',
      'dailygrind/board/Main.java:34': 'Exactly 100 of each, on every run: no merge was lost.',
    },
    output: unitOutput(`${U}/example`),
  },
  beforeAfter: {
    intro:
      'Here is the barista board written both ways, each with its tests and each free of races: every caller locking the shared synchronized map around its own compound action, and a `DrinkTally` that keeps the map and its locking inside. Then the same change request lands on each.',
    changeRequest: '"Tills must never wait for each other or for the board. Move the counts to a ConcurrentHashMap."',
    before,
    beforeChanged,
    after,
    afterChanged,
    filesTouched: { before: countTouched(before, beforeChanged), after: countTouched(after, afterChanged) },
    summary:
      'Before, the locking is spread over every class that touches the map, so `Till`, `OrderApp`, `BaristaBoard` and the test that builds the map all change: each `synchronized (orders)` block goes, and each compound action becomes a `merge`. After, only `DrinkTally.java` changes; the callers never knew how it counted.',
  },
  exerciseId: 'concurrent-collections-stamp-counter',
  visualizerIds: ['lock-timeline'],
  tryIt:
    "Daily Grind's `StampCounter` gives each customer a loyalty stamp per drink. Its map is a synchronized wrapper, so every call is safe on its own, but `stamp` reads and then writes, and two tills can lose a stamp in between. Rebuild it on a `ConcurrentHashMap` with `merge`, so a stamp is one atomic call and tills stamping different customers never wait for each other. The concurrency tests run 50 times; the timeline replays a stamp lost between two locked calls.",
  whenToUse: {
    useWhen: [
      'Several threads share a map, set, list or queue, which is most of the shared state in an interview design.',
      'Updates are per key, such as counts, caches or per-customer histories, so `merge` and `computeIfAbsent` can do each job in one call.',
      'Readers must never wait for writers, or must loop over the collection while others write.',
    ],
    avoidWhen: [
      'Only one thread ever touches the collection. A plain `HashMap` or `ArrayList` is simpler and faster.',
      'One job must change several keys, or two collections, together. No single call covers it: use a lock, or put the values in one immutable object.',
      'A list changes on almost every call. `CopyOnWriteArrayList` would copy itself each time.',
    ],
    costs: [
      'Some answers are only weakly consistent: `size()` and iteration may miss changes made while they run.',
      'Functions given to `compute` or `computeIfAbsent` run while a bin is locked, so slow ones hold up other threads using that bin.',
      '`ConcurrentHashMap` rejects null keys and values, so "missing" must be shown another way.',
    ],
    alternatives: [
      'A synchronized wrapper or your own lock, when every compound action and every loop holds the lock and contention is low.',
      'An [[immutable]] map swapped through an `AtomicReference`, when changes are rare and readers want a consistent snapshot.',
      'Confinement: give each thread its own collection and combine them after `join()`.',
    ],
    comparison: {
      caption: 'Three shared maps, compared on what they keep safe.',
      columns: ['Map', 'Single calls', 'Compound jobs', 'Looping while others write'],
      rows: [
        ['HashMap', 'Unsafe', 'Unsafe', 'Throws ConcurrentModificationException'],
        ['Collections.synchronizedMap', 'Safe, but every call waits for the one lock', 'Only inside synchronized (map)', 'Only inside synchronized (map)'],
        ['ConcurrentHashMap', 'Safe, and mostly without waiting', 'Safe with merge, compute and computeIfAbsent', 'Safe, weakly consistent'],
      ],
    },
  },
  inTheJdk: [
    {
      api: '`ConcurrentHashMap.newKeySet()`',
      explanation: 'A thread-safe `Set` backed by a `ConcurrentHashMap`. `add()` returns false when the element was already there, so "is this the first time?" is one atomic call.',
    },
    {
      api: '`Executors.newFixedThreadPool(4)`',
      explanation: 'Hands submitted tasks to its worker threads through a `LinkedBlockingQueue`: `submit()` adds a task to the queue, and an idle worker takes it.',
    },
    {
      api: '`java.util.concurrent.CopyOnWriteArraySet`',
      explanation: 'A set built on a `CopyOnWriteArrayList`, for small sets that are read far more than they change, such as registered listeners.',
    },
    {
      api: '`Collections.synchronizedMap`',
      explanation: "Its documentation tells you to hold the map's lock yourself while iterating over any of its views: the wrapper's limit, written down in the Java Development Kit (JDK).",
    },
  ],
  interview: {
    whenToMention:
      'Whenever your design keeps shared state in a collection: a booking map, a cache, a waitlist, a set of listeners. Name the concurrent collection you would use and the atomic method that does each compound job, such as `merge` for counts or `computeIfAbsent` for creating something on first use.',
    sayItLikeThis: [
      "Stamps live in a `ConcurrentHashMap`, and a stamp is one `merge(customer, 1, Integer::sum)`, so two tills can't lose one.",
      "A synchronized map would make each call safe, but get-then-put is two calls, so I'd still need a lock around both; `merge` does the whole job in one.",
      'Order screens subscribe rarely and are notified constantly, so they go in a `CopyOnWriteArrayList`.',
    ],
    followUps: [
      {
        q: 'Why not Collections.synchronizedMap?',
        a: 'It makes every single call safe by locking the whole map, so all threads wait for each other, and compound actions such as get-then-put or check-then-act are still races unless the caller locks the map around them. A `ConcurrentHashMap` does those jobs atomically with `merge`, `compute` and `computeIfAbsent`, and threads working on different keys don\'t wait.',
      },
      {
        q: 'Is size() on a ConcurrentHashMap exact?',
        a: "Only when nothing is changing. While other threads add and remove, `size()` is an estimate, and iteration is weakly consistent: no exception, but it may or may not see changes made while it runs. Never build a check-then-act on `size()`.",
      },
      {
        q: 'When would you use a BlockingQueue instead of a ConcurrentLinkedQueue?',
        a: 'When consumers should wait for work and producers should wait for room: `take()` blocks while the queue is empty, and `put()` blocks while a bounded queue is full. A `ConcurrentLinkedQueue` never waits; `poll()` just returns null, so a consumer would have to spin or sleep.',
      },
    ],
    redFlags: [
      'Calling a collection thread-safe because it came from `Collections.synchronizedMap`, then doing get-then-put on it.',
      '`if (!map.containsKey(k)) map.put(k, v)` on any shared map, concurrent or not.',
      'A slow call, such as a network request, inside `computeIfAbsent`.',
      'A `CopyOnWriteArrayList` for a list that changes on every request.',
    ],
  },
  mistakes: [
    'Treating a synchronized wrapper as the end of the job. Every call is safe, but get-then-put and [[check-then-act]] are still races.',
    'Writing `map.put(k, map.get(k) + 1)` on a `ConcurrentHashMap`. The map is concurrent; your two calls are not. Use `merge`.',
    "Looping over a synchronized wrapper without holding its lock, and getting a `ConcurrentModificationException` when a till adds an entry mid-loop.",
    'Doing slow work inside `computeIfAbsent`, or touching the same map from inside the function, while the bin stays locked.',
    'Expecting `size()` or an iterator of a concurrent collection to give an exact snapshot while other threads are changing it.',
  ],
  quiz: [
    {
      kind: 'predictOutput',
      id: 'ccol-q1',
      prompt: 'One thread works with a `ConcurrentHashMap`. What does the program print?',
      snippetId: 'concurrent-collections-merge',
      distractors: ['1\n2\n10\n3\nnull\n0 1', '1\n2\n2\n3\n8\n8 2', '0\n1\n2\n3\nnull\n0 1'],
      distractorWhy: [
        'putIfAbsent leaves an existing value alone and returns it, so it prints 2, and Maya keeps 2 stamps.',
        'The function given to merge returns null, and merge treats null as "remove this key". Sam\'s entry disappears, merge returns null, and only Maya is left.',
        'When the key is missing, merge simply stores the value it was given, 1, and returns the new value, 1.',
      ],
      why: 'The first merge stores 1 and the second adds 1 to make 2. putIfAbsent finds 2 and returns it without changing it, computeIfAbsent stores "sam".length(), which is 3, and a merge whose function returns null removes Sam, leaving one entry.',
    },
    {
      kind: 'single',
      id: 'ccol-q2',
      prompt:
        'The map comes from `Collections.synchronizedMap(new HashMap<>())`. Two tills run `visits.put(name, visits.getOrDefault(name, 0) + 1);` for the same customer at the same moment. What can happen?',
      options: [
        {
          text: 'Both read the same count, both write count + 1, and one visit is lost',
          correct: true,
          why: 'Each call holds the lock, but the lock is free between getOrDefault and put, so both tills can read before either writes.',
        },
        {
          text: 'Nothing goes wrong, because the wrapper keeps the lock from getOrDefault until put',
          correct: false,
          why: 'The wrapper locks around each call separately. Nothing ties the two calls together.',
        },
        {
          text: 'The second put throws ConcurrentModificationException',
          correct: false,
          why: 'That exception comes from iterators. Two puts on a synchronized map simply run one after the other.',
        },
        {
          text: 'The two tills deadlock, because both hold the map lock',
          correct: false,
          why: 'There is only one lock, and each call releases it before returning, so neither till ever waits for the other forever.',
        },
      ],
    },
    {
      kind: 'single',
      id: 'ccol-q3',
      prompt: "Daily Grind's order screens subscribe once, at opening, and every ready order is announced to all of them all day long. Which list fits best?",
      options: [
        {
          text: 'A CopyOnWriteArrayList',
          correct: true,
          why: 'Reads and loops need no lock, and the rare subscribe or unsubscribe pays for a copy. A screen can even unsubscribe during an announcement.',
        },
        {
          text: 'A list from Collections.synchronizedList',
          correct: false,
          why: 'Every announcement would have to hold the list lock while calling each screen, and a screen that unsubscribes mid-loop breaks the iterator.',
        },
        { text: 'A plain ArrayList', correct: false, why: 'It is not thread-safe at all: a till subscribing while another announces can corrupt it or make the loop throw.' },
        {
          text: 'A LinkedBlockingQueue',
          correct: false,
          why: "A queue hands each item to one taker. Announcing would take the screens off the queue instead of showing the order on all of them.",
        },
      ],
    },
    {
      kind: 'spotLines',
      id: 'ccol-q4',
      prompt: 'Two lines in this ledger are unsafe when several tills use it at the same time. Click them.',
      file: unitFile(`${U}/quiz-spot`, 'StampLedger.java'),
      answerLines: [21, 28],
      why: {
        21: 'Two calls on a concurrent map are still two steps. Between getOrDefault and put, another till can stamp the same card and one stamp is lost; merge(name, 1, Integer::sum) does it in one call.',
        28: 'Looping over a synchronized list needs the list lock for the whole loop. Without synchronized (stampedToday), a till that stamps someone mid-loop makes the iterator throw ConcurrentModificationException.',
      },
    },
    {
      kind: 'multi',
      id: 'ccol-q5',
      prompt: 'Which of these are single atomic operations on a `ConcurrentHashMap`?',
      options: [
        { text: '`map.merge(key, 1, Integer::sum)`', correct: true, why: 'It reads, combines and writes with the bin locked, all in one call.' },
        { text: '`map.computeIfAbsent(key, k -> new ArrayList<>())`', correct: true, why: 'The function runs at most once for a missing key, and no other thread can slip a value in meanwhile.' },
        { text: '`map.putIfAbsent(key, value)`', correct: true, why: 'Checking for the key and putting the value happen as one step.' },
        { text: '`if (!map.containsKey(key)) map.put(key, value);`', correct: false, why: 'Two calls: another thread can put the key between the check and the put.' },
        { text: '`map.put(key, map.get(key) + 1);`', correct: false, why: 'Two calls again: a read, then a write, with room for a lost update between them.' },
      ],
    },
  ],
  takeaways: [
    'A synchronized wrapper makes each call safe, not each job: a compound action needs one lock around it, or one atomic call.',
    'ConcurrentHashMap lets threads on different keys work at once, and merge, compute and computeIfAbsent do a whole per-key job atomically.',
    'Pick lists and queues by use: CopyOnWriteArrayList for read-mostly lists, ConcurrentLinkedQueue for lock-free hand-offs, a BlockingQueue when threads should wait.',
  ],
  deeper: [
    {
      title: 'thread safety: what the concurrent collections promise',
      blocks: [
        {
          kind: 'prose',
          md: "Putting an object into a concurrent collection [[happens-before|happens before]] another thread reads it from there, so an object handed over through a map or a queue arrives fully built. That is why the example's tills need no extra locking around `OrderHistory`. The objects inside are a different matter: a value that several threads keep changing after it is stored, such as an `ArrayList` in a map, needs protection of its own.",
        },
      ],
    },
    {
      title: 'how ConcurrentHashMap stays fast',
      blocks: [
        {
          kind: 'prose',
          md: "Since Java 8, each bin is locked on its own, using the bin's first node as the lock, and an empty bin is filled with a [[compare-and-set]], with no lock at all. Reads never lock. Java 7 and earlier split the map into a fixed number of segments, each with its own lock, the idea called [[lock-striping|lock striping]] that lesson 9.12 builds by hand.",
        },
      ],
    },
    {
      title: 'modern Java: bulk operations and mappingCount',
      blocks: [
        {
          kind: 'prose',
          md: 'Java 8 also gave `ConcurrentHashMap` bulk methods such as `forEach`, `search` and `reduce`, which take a parallelism threshold and can split the work across threads. `mappingCount()` returns a `long`, because a map can hold more entries than an `int` can count; like `size()`, it is an estimate while other threads are changing the map.',
        },
      ],
    },
    {
      title: 'the classic form: Hashtable and Vector',
      blocks: [
        {
          kind: 'prose',
          md: 'Java 1.0 shipped `Hashtable` and `Vector`, which synchronize every method, like a synchronized wrapper built in. They have the same weakness with compound actions and the same single lock. Code that still uses them should usually move to `ConcurrentHashMap`, or to `CopyOnWriteArrayList` or a plain `ArrayList`, depending on how it is shared.',
        },
      ],
    },
  ],
  flashcards: [
    { front: 'What does Collections.synchronizedMap guarantee?', back: 'Each single call holds the map lock. A sequence of calls, such as get then put, is not atomic, and looping needs synchronized (map).' },
    { front: 'How do you count per key on a ConcurrentHashMap?', back: 'counts.merge(key, 1, Integer::sum): one atomic call that reads, adds and writes.' },
    { front: 'What does computeIfAbsent guarantee on a ConcurrentHashMap?', back: 'For a missing key, the function runs at most once, atomically, so two threads never create two values for one key.' },
    { front: 'Why can tills on different drinks update a ConcurrentHashMap at once?', back: 'Each key lives in a bin, and an update locks only its own bin. Reads take no lock at all.' },
    { front: 'When does CopyOnWriteArrayList fit?', back: 'When a list is read or looped over far more often than it changes, such as listeners. Every change copies the array.' },
    { front: 'BlockingQueue or ConcurrentLinkedQueue?', back: 'BlockingQueue when threads should wait: take() for an item, put() for room. ConcurrentLinkedQueue never waits.' },
    { front: 'What does a weakly consistent iterator promise?', back: 'No ConcurrentModificationException and each element at most once; changes made during the loop may or may not show up.' },
  ],
  glossaryTerms: [
    'concurrent-hash-map',
    'synchronized-wrapper',
    'compound-action',
    'blocking-queue',
    'copy-on-write',
    'compare-and-set',
    'atomic-variable',
    'concurrent-modification',
    'race-condition',
    'thread-safe',
    'thread',
    'concurrency',
    'synchronized-keyword',
    'immutable',
    'read-modify-write',
    'check-then-act',
    'producer-consumer',
    'lock-striping',
    'happens-before',
  ],
  related: ['atomics-cas', 'explicit-locks', 'producer-consumer', 'thread-safe-classes', 'collections', 'observer'],
};

export default concurrentCollectionsLesson;
