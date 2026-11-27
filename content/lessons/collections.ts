import type { SequenceSpec, StandardLesson, UmlDiagram } from '../types';
import { whichCollectionTree } from '../decisions/which-collection';
import { countTouched, unitFiles, unitOutput } from '../java';

/** Step 1's flowchart lives in content/decisions/, where the collections cheat sheet reads it too. */
export { whichCollectionTree };

const U = 'lessons/lesson-1-10-collections';

/** Step 2: the collection interfaces. Map stands apart because it holds pairs. */
const interfacesDiagram: UmlDiagram = {
  classes: [
    {
      id: 'collection',
      name: 'Collection',
      kind: 'interface',
      typeParams: 'E',
      x: 24,
      y: 2,
      fields: [],
      methods: [
        { visibility: '+', name: 'add', params: 'e: E', returns: 'boolean', isAbstract: true },
        { visibility: '+', name: 'contains', params: 'o: Object', returns: 'boolean', isAbstract: true },
        { visibility: '+', name: 'size', params: '', returns: 'int', isAbstract: true },
      ],
    },
    {
      id: 'list',
      name: 'List',
      kind: 'interface',
      typeParams: 'E',
      x: 2,
      y: 28,
      fields: [],
      methods: [{ visibility: '+', name: 'get', params: 'index: int', returns: 'E', isAbstract: true }],
    },
    { id: 'set', name: 'Set', kind: 'interface', typeParams: 'E', x: 30, y: 28, fields: [], methods: [] },
    {
      id: 'queue',
      name: 'Queue',
      kind: 'interface',
      typeParams: 'E',
      x: 48,
      y: 28,
      fields: [],
      methods: [
        { visibility: '+', name: 'offer', params: 'e: E', returns: 'boolean', isAbstract: true },
        { visibility: '+', name: 'poll', params: '', returns: 'E', isAbstract: true },
        { visibility: '+', name: 'peek', params: '', returns: 'E', isAbstract: true },
      ],
    },
    {
      id: 'deque',
      name: 'Deque',
      kind: 'interface',
      typeParams: 'E',
      x: 48,
      y: 52,
      fields: [],
      methods: [
        { visibility: '+', name: 'push', params: 'e: E', returns: 'void', isAbstract: true },
        { visibility: '+', name: 'pop', params: '', returns: 'E', isAbstract: true },
      ],
    },
    {
      id: 'map',
      name: 'Map',
      kind: 'interface',
      typeParams: 'K, V',
      x: 76,
      y: 2,
      fields: [],
      methods: [
        { visibility: '+', name: 'put', params: 'key: K, value: V', returns: 'V', isAbstract: true },
        { visibility: '+', name: 'get', params: 'key: Object', returns: 'V', isAbstract: true },
      ],
    },
  ],
  relations: [
    { id: 'list-extends', from: 'list', to: 'collection', kind: 'inheritance' },
    { id: 'set-extends', from: 'set', to: 'collection', kind: 'inheritance' },
    { id: 'queue-extends', from: 'queue', to: 'collection', kind: 'inheritance' },
    { id: 'deque-extends', from: 'deque', to: 'queue', kind: 'inheritance' },
  ],
};

/** Step 3: the example's design. The Comparator is the rule; the queue just applies it. */
export const baristaQueueDiagram: UmlDiagram = {
  classes: [
    {
      id: 'queue',
      name: 'BaristaQueue',
      kind: 'class',
      x: 2,
      y: 2,
      fields: [
        { visibility: '~', name: 'NEXT_UP', type: 'Comparator<Ticket>', isStatic: true, isFinal: true },
        { visibility: '-', name: 'waiting', type: 'Queue<Ticket>', isFinal: true },
      ],
      methods: [
        { visibility: '+', name: 'add', params: 'ticket: Ticket', returns: 'void' },
        { visibility: '+', name: 'next', params: '', returns: 'Optional<Ticket>' },
        { visibility: '+', name: 'cancel', params: 'number: int', returns: 'boolean' },
        { visibility: '+', name: 'upNext', params: 'count: int', returns: 'List<Ticket>' },
        { visibility: '+', name: 'size', params: '', returns: 'int' },
      ],
    },
    {
      id: 'ticket',
      name: 'Ticket',
      kind: 'record',
      x: 54,
      y: 2,
      fields: [
        { visibility: '-', name: 'number', type: 'int', isFinal: true },
        { visibility: '-', name: 'drink', type: 'String', isFinal: true },
        { visibility: '-', name: 'rush', type: 'boolean', isFinal: true },
      ],
      methods: [{ visibility: '+', name: 'toString', params: '', returns: 'String' }],
    },
    {
      id: 'comparator',
      name: 'Comparator',
      kind: 'interface',
      typeParams: 'T',
      x: 54,
      y: 28,
      fields: [],
      methods: [{ visibility: '+', name: 'compare', params: 'a: T, b: T', returns: 'int', isAbstract: true }],
    },
  ],
  relations: [
    { id: 'waits', from: 'queue', to: 'ticket', kind: 'association', navigable: true, label: 'waiting', toMultiplicity: '*' },
    { id: 'ranks', from: 'queue', to: 'comparator', kind: 'association', navigable: true, label: 'NEXT_UP', toMultiplicity: '1' },
  ],
};

/** Step 4: the first next() after #42 is cancelled. Waiting: #43 and #44 (rush) and #41. */
export const pollSequence: SequenceSpec = {
  participants: [
    { id: 'main', label: 'main: Main' },
    { id: 'queue', label: 'queue: BaristaQueue' },
    { id: 'waiting', label: 'waiting: PriorityQueue' },
    { id: 'nextUp', label: 'NEXT_UP: Comparator' },
  ],
  messages: [
    { from: 'main', to: 'queue', label: 'next()', kind: 'sync', caption: 'Main asks for the next ticket. Waiting are #43 and #44, both rush, and #41, a regular order.' },
    {
      from: 'queue',
      to: 'waiting',
      label: 'poll()',
      kind: 'sync',
      caption: 'BaristaQueue delegates to its PriorityQueue. The most urgent ticket always sits at the front, so poll costs O(log n).',
    },
    {
      from: 'waiting',
      to: 'nextUp',
      label: 'compare(#41, #44)',
      kind: 'sync',
      caption: 'Taking the front ticket leaves a gap. The queue moves its last ticket into it and asks NEXT_UP whether that ticket should come before #44.',
    },
    {
      from: 'nextUp',
      to: 'waiting',
      label: '1',
      kind: 'return',
      caption: 'A positive answer means #41 comes after #44, because #44 is a rush ticket. The queue itself never needs to know what rush means.',
    },
    { from: 'waiting', to: 'queue', label: '#43 flat white (rush)', kind: 'return', caption: 'poll returns the ticket that was at the front: the earliest rush ticket.' },
    { from: 'queue', to: 'main', label: 'Optional[#43 ...]', kind: 'return', caption: 'BaristaQueue wraps it in an Optional, which would be empty if nobody were waiting.' },
  ],
};

/** Step 5: a for-each loop that removes through the list, and the fail-fast iterator that notices. */
export const failFastSequence: SequenceSpec = {
  participants: [
    { id: 'loop', label: 'loop: Main' },
    { id: 'orders', label: 'orders: ArrayList' },
    { id: 'it', label: 'it: Iterator' },
  ],
  messages: [
    { from: 'loop', to: 'orders', label: 'iterator()', kind: 'sync', caption: 'A for-each loop over a list quietly asks the list for an Iterator.' },
    { from: 'orders', to: 'it', label: 'new', kind: 'create', caption: 'The iterator remembers how many times the list had been changed when it was created.' },
    { from: 'loop', to: 'it', label: 'next()', kind: 'sync', caption: 'First pass: next() returns latte.' },
    { from: 'it', to: 'loop', label: '"latte"', kind: 'return', caption: 'The loop body sees latte and decides to remove it.' },
    {
      from: 'loop',
      to: 'orders',
      label: 'remove("latte")',
      kind: 'sync',
      caption: "The removal goes straight to the list, behind the iterator's back, and the list's change count goes up.",
    },
    { from: 'loop', to: 'it', label: 'next()', kind: 'sync', caption: 'Second pass: next() first compares the change count with the one it remembered.' },
    {
      from: 'it',
      to: 'loop',
      label: 'throws ConcurrentModificationException',
      kind: 'return',
      caption: 'The counts differ, so the fail-fast iterator throws instead of walking a list that changed under it. it.remove() or removeIf would have been safe.',
    },
  ],
};

const SNAPSHOT_ORDER = ['BaristaQueue.java', 'PickupScreen.java', 'Ticket.java', 'BaristaQueueTest.java'];

const before = unitFiles(`${U}/before`, { order: SNAPSHOT_ORDER });
const beforeChanged = unitFiles(`${U}/before-changed`, { order: SNAPSHOT_ORDER });
const after = unitFiles(`${U}/after`, { order: SNAPSHOT_ORDER });
const afterChanged = unitFiles(`${U}/after-changed`, { order: SNAPSHOT_ORDER });

export const collectionsLesson: StandardLesson = {
  id: 'collections',
  module: 'm1',
  order: 10,
  number: '1.10',
  title: 'Choosing the right collection',
  idea: 'Each collection makes some operations cheap and others slow, so you pick the one whose strengths match what your code does most: look up by key, check membership, keep order, or take the most urgent item first.',
  minutes: 15,
  prerequisites: ['equals-hashcode', 'generics'],
  outcomes: [
    'Pick List, Set, Map, Deque, PriorityQueue, TreeMap or LinkedHashMap from what your code does most, and state the cost.',
    'Order elements with a Comparator, including a tie-breaker, and know when iteration order is not priority order.',
    'Remove elements during iteration without a ConcurrentModificationException.',
  ],
  analogy: {
    title: 'A playlist, a guest list and a triage line',
    body: 'A playlist, a guest list, a dictionary, a stack of plates and an emergency-room triage line all hold things, but each answers a different question. A playlist keeps your order and allows repeats, a guest list only cares whether a name is on it, and a dictionary finds a meaning from a word. You take the top plate first, and triage sees the most urgent patient first, not the one who came first. Java gives you a collection for each of these jobs.',
  },
  pain: {
    story:
      "Daily Grind's bar keeps waiting tickets in an `ArrayList`, in the order they arrive. `next()` hands the oldest ticket to a barista, and the pickup screen reads the list directly to show what is coming. It works, and on a quiet morning nobody notices any cost. Then the app starts sending rush orders.",
    code: unitFiles(`${U}/pain`, { order: ['BaristaQueue.java', 'PickupScreen.java', 'Ticket.java', 'Main.java'] }),
    changeRequest: '"Rush orders from the app must be made first, in the order they arrived."',
    hurts: [
      '`next()` hands out tickets strictly in arrival order, so the rush flat white waits behind two regular orders. Run it: the second line says Making #41.',
      'The ordering rule would have to live in two places, `BaristaQueue.next()` and `PickupScreen.upNext()`, because the screen reads the list directly.',
      '`tickets.remove(0)` shifts every remaining ticket one place to the left, so each `next()` costs O(n) on a busy morning.',
    ],
  },
  steps: [
    {
      title: 'Name what your code asks most',
      md: 'Every collection answers some questions cheaply and others slowly, so start from the question your code asks most often. The costs use [[Big-O notation]]: O(1) stays flat as the collection grows, O(log n) grows slowly, and O(n) grows with every element. [[amortized|Amortized]] O(1) means an occasional slow step, such as an `ArrayList` copying itself into a bigger array, averages out to constant time. Answer the questions in the flowchart, and it names a collection and its cost.',
      diagram: {
        kind: 'decision',
        tree: whichCollectionTree,
        title: 'Which collection?',
        caption: 'Start from the question your code asks most often. Each answer ends in a collection and its cost.',
      },
    },
    {
      title: 'Declare the interface, choose the implementation',
      md: 'Java collections come as interfaces, each with several implementations. Declare variables and fields by the interface, as in `List<Ticket> tickets = new ArrayList<>()`, so swapping in another `List` touches one line. [[List]], [[Set]] and `Queue` extend `Collection`, [[Deque]] extends `Queue`, and [[Map]] stands on its own because it holds key-value pairs. The interface says which questions you can ask; the implementation decides what each answer costs.',
      diagram: { kind: 'uml', diagram: interfacesDiagram, caption: 'The core collection interfaces. Map is separate because it holds pairs.', title: 'Collection interfaces' },
    },
    {
      title: 'Teach the queue what next means',
      md: 'A [[PriorityQueue]] always hands out its smallest element first, and a [[Comparator]] defines smallest. `NEXT_UP` puts rush tickets first and breaks ties by ticket number, so two rush orders still leave in the order they came. That [[tie-breaker]] matters, because a `PriorityQueue` keeps no arrival order of its own for equal elements. `offer` and `poll` cost O(log n) and `peek` is O(1), but iterating or printing the queue does not visit tickets in priority order.',
      diagram: { kind: 'uml', diagram: baristaQueueDiagram, caption: 'BaristaQueue keeps tickets in a Queue ordered by one Comparator.', title: 'BaristaQueue, Ticket and the NEXT_UP comparator' },
    },
    {
      title: 'Watch poll ask the comparator',
      md: '`BaristaQueue.next()` delegates to its `PriorityQueue`, which keeps tickets in a [[binary heap]] and asks `NEXT_UP` whenever it must decide which of two tickets comes first. The queue never learns what rush means: the comparator decides, which makes it a small [[Strategy pattern|strategy]]. Step through one call to see who asks whom.',
      diagram: { kind: 'sequence', spec: pollSequence, caption: 'One next() call, from BaristaQueue through the PriorityQueue to the comparator.', title: 'Sequence of next() on a PriorityQueue' },
    },
    {
      title: 'Change a collection only through its iterator',
      md: "A for-each loop walks a list with an iterator, and Java's iterators are [[fail-fast iterator|fail-fast]]: change the list behind the iterator's back and its next step throws [[ConcurrentModificationException]]. Removing inside the loop with `orders.remove(order)` does exactly that. Remove through the iterator with `it.remove()`, or let the collection do it with `removeIf`, as `BaristaQueue.cancel` does. Despite its name, the exception usually means one loop broke the rule, not that two threads collided.",
      diagram: { kind: 'sequence', spec: failFastSequence, caption: 'A for-each loop removes through the list, and the iterator notices on its next step.', title: 'Sequence of a ConcurrentModificationException' },
    },
  ],
  example: {
    intro: 'Three files: the ticket, the queue that orders tickets with a `PriorityQueue` and one `Comparator`, and a driver for a morning rush. Turn on line notes for the reasoning behind each line.',
    files: unitFiles(`${U}/example`, { order: ['Ticket.java', 'BaristaQueue.java', 'Main.java'] }),
    mainClass: 'dailygrind.bar.Main',
    lineNotes: {
      'dailygrind/bar/Ticket.java:6': 'Ticket numbers rise as orders arrive, which makes them a fair tie-breaker.',
      'dailygrind/bar/Ticket.java:13': 'A short toString keeps the printed queue readable.',
      'dailygrind/bar/BaristaQueue.java:13': 'The rule for what comes next lives in one Comparator, used by the queue and by the screen.',
      'dailygrind/bar/BaristaQueue.java:14': 'Boolean sorts false before true, so reversed() puts rush tickets first. The ticket number breaks ties.',
      'dailygrind/bar/BaristaQueue.java:16': 'Declared as a Queue, built as a PriorityQueue: no caller depends on which collection is inside.',
      'dailygrind/bar/BaristaQueue.java:19': 'offer is O(log n): the new ticket climbs the heap only as far as its priority allows.',
      'dailygrind/bar/BaristaQueue.java:23': 'poll removes the most urgent ticket in O(log n), or returns null when the queue is empty.',
      'dailygrind/bar/BaristaQueue.java:27': 'removeIf walks and removes safely. A for-each loop calling remove would throw ConcurrentModificationException.',
      'dailygrind/bar/BaristaQueue.java:32': 'Iterating a PriorityQueue follows its internal heap, not priority order, so copy it first.',
      'dailygrind/bar/BaristaQueue.java:34': 'List.copyOf hands the screen an unmodifiable list that cannot change the queue.',
      'dailygrind/bar/Main.java:9': 'A rush ticket arrives after two regular ones.',
      'dailygrind/bar/Main.java:12': 'Both rush tickets first, then the oldest regular ticket.',
      'dailygrind/bar/Main.java:13': 'removeIf finds ticket 42 and removes it, so this prints true.',
      'dailygrind/bar/Main.java:15': 'Each poll takes the most urgent ticket that is left.',
    },
    output: unitOutput(`${U}/example`),
    notes: [
      {
        tone: 'javaNote',
        md: '`Ticket` is a [[record]] (Java 16), and `removeIf` with a [[lambda]] dates from Java 8. Go deeper shows the classic forms for older interview environments.',
      },
    ],
  },
  beforeAfter: {
    intro:
      'Take the barista queue written both ways: an `ArrayList` that `PickupScreen` reads directly, and a queue that hides an `ArrayDeque` behind `next()` and `upNext()`. Then apply the same change request to each.',
    changeRequest: '"Rush tickets must be made first. Among rush tickets, and among regular ones, keep arrival order."',
    before,
    beforeChanged,
    after,
    afterChanged,
    filesTouched: { before: countTouched(before, beforeChanged), after: countTouched(after, afterChanged) },
    summary:
      'Before, the rule lands in two classes: `BaristaQueue.next()` scans for a rush ticket and `PickupScreen` sorts its own copy, plus the test. After, only `BaristaQueue` changes, swapping its `ArrayDeque` for a `PriorityQueue` with a comparator, plus the test. `PickupScreen` never knew which collection was inside.',
  },
  exerciseId: 'collections-leaderboard',
  visualizerIds: [],
  tryIt:
    "Daily Grind's monthly loyalty contest needs a leaderboard: points per customer, the top customers for the screen by the till, and a month-end clean-up. Build the ranking with a `PriorityQueue` or a `TreeMap`, and break ties by name. The clean-up is where a careless loop throws `ConcurrentModificationException`, so keep step 5 in mind.",
  whenToUse: {
    useWhen: [
      'An operation runs often or on lots of data: lookups by key, membership checks, taking the next item.',
      'Order matters: insertion order (`LinkedHashMap`), sorted order (`TreeMap`) or priority order (`PriorityQueue`).',
      'You want the code to say what it means: `queue.poll()` reads better than a loop that hunts for the next item.',
    ],
    avoidWhen: [
      'The collection holds a handful of items and the code runs rarely. An `ArrayList` is fine, and clarity beats tuning.',
      'You are about to return the collection itself. Hide it behind methods named for what callers want, so you can switch later.',
      'Several threads share it. Plain `HashMap` and `ArrayList` are not thread-safe; lesson 9.8 covers the concurrent collections.',
    ],
    costs: [
      'Hash-based collections need correct `equals` and `hashCode` on their keys.',
      'Sorted collections need a consistent `Comparator` or `Comparable`, and cost O(log n) per operation.',
      'Every structure costs memory per element, and `LinkedHashMap` and `TreeMap` cost more than `HashMap`.',
    ],
    alternatives: [
      'A plain array, for a fixed number of primitives where speed matters most.',
      '`EnumMap` and `EnumSet`, when the keys are constants of one enum (lesson 1.8).',
      'An unmodifiable copy such as `List.copyOf`, when callers should read but never change.',
    ],
    comparison: {
      caption: 'What each collection makes cheap, and what it makes slow. HashMap and HashSet costs assume good hash codes.',
      columns: ['Collection', 'Fast at', 'Slow at', 'Iteration order'],
      rows: [
        ['ArrayList', 'get(i) O(1); add at the end, amortized O(1)', 'contains O(n); add or remove in the middle O(n)', 'By index'],
        ['HashSet', 'add, remove, contains: O(1) on average', 'Anything by position or by order', 'Not guaranteed'],
        ['HashMap', 'get, put, remove: O(1) on average', 'Ordered questions, such as the smallest key', 'Not guaranteed'],
        ['LinkedHashMap', 'The same as HashMap', 'A little more memory per entry', 'Insertion order, or access order'],
        ['TreeMap', 'get, put, remove O(log n); firstKey, floorKey, headMap', 'Plain lookups, slower than HashMap', 'Sorted by key'],
        ['ArrayDeque', 'Add or remove at either end: amortized O(1)', 'No access by index; no null elements', 'Head to tail'],
        ['PriorityQueue', 'offer and poll O(log n); peek O(1)', 'contains and remove(Object) O(n)', 'Not sorted; only poll order is'],
      ],
    },
  },
  inTheJdk: [
    {
      api: '`LinkedHashMap.removeEldestEntry`',
      explanation:
        'The Java Development Kit (JDK) documents this hook for building a least-recently-used cache: construct the map in access order and return true when it grows too big.',
    },
    {
      api: '`TreeMap.floorKey` and `TreeMap.headMap`',
      explanation: '`TreeMap` implements `NavigableMap`, so it answers range questions directly: the largest key at or below a value, or every entry below a key.',
    },
    {
      api: '`ArrayDeque`',
      explanation: 'Its documentation says it is likely to be faster than `Stack` when used as a stack, and faster than `LinkedList` when used as a queue.',
    },
    {
      api: '`Collection.removeIf`',
      explanation: 'Removes every element that matches a predicate without a `ConcurrentModificationException`. It has been on every collection since Java 8.',
    },
  ],
  interview: {
    whenToMention:
      'Collections come up in every [[machine coding round]]: name the collection and its cost as you write each field. Say why, as in "a `HashMap` from spot id to spot, so lookups are O(1)", and expect a follow-up whenever you pick a `TreeMap` or a `PriorityQueue`.',
    sayItLikeThis: [
      'Drivers look spots up by id all day, so spots go in a `HashMap<String, Spot>` with O(1) lookups, and the free spots sit in a `TreeSet` ordered by distance, so the nearest one is `first()`.',
      'Rush tickets come first, so the queue is a `PriorityQueue` with a comparator: rush first, then ticket number as the tie-breaker. offer and poll are O(log n).',
      'I keep the collection private and expose `next()` and `upNext()`, so I can switch implementations without touching callers.',
    ],
    followUps: [
      {
        q: 'Why does your comparator need the ticket number?',
        a: 'A PriorityQueue keeps no insertion order for equal elements. Without a tie-breaker, two rush tickets could come out in either order; the number makes the order complete and fair.',
      },
      {
        q: 'HashMap.get is O(1). Is that always true?',
        a: 'Only on average, with good hash codes. Many collisions make one bucket long; since Java 8 a crowded bucket turns into a balanced tree, so the worst case for comparable keys is O(log n) rather than O(n).',
      },
      {
        q: 'How do you remove items while looping over a collection?',
        a: "Through the iterator with `it.remove()`, or with `removeIf`. Calling the collection's own `remove` inside a for-each loop makes the next step throw ConcurrentModificationException.",
      },
    ],
    redFlags: [
      '`List.contains` inside a loop over another big list: O(n²) where a `HashSet` would give O(n).',
      'A getter that returns the internal collection, so callers can change it.',
      '`remove(0)` on an `ArrayList` used as a queue.',
      'Not knowing that a `PriorityQueue` does not iterate in priority order.',
    ],
  },
  mistakes: [
    'Using an `ArrayList` as a queue with `remove(0)`. Every call shifts the rest of the list, while an `ArrayDeque` makes it O(1).',
    'Calling `list.remove(item)` inside a for-each loop over the same list. The next step throws `ConcurrentModificationException`; use `removeIf` or `Iterator.remove`.',
    'Printing or iterating a `PriorityQueue` and expecting priority order. Only `poll` and `peek` follow the comparator.',
    'Leaving out a tie-breaker, so items with equal priority come out in an order nobody chose.',
    'Using `HashMap` or `HashSet` keys whose `equals` and `hashCode` are missing or depend on fields that change.',
  ],
  quiz: [
    {
      kind: 'predictOutput',
      id: 'col-q1',
      prompt: 'One `ArrayDeque` is used as a stack, the other as a queue. What does this print?',
      snippetId: 'collections-deque',
      distractors: ['blue Ana\n[green, red] [Ben, Cy]', 'red Cy\n[green, blue] [Ana, Ben]', 'red Ana\n[blue, green] [Ben, Cy]'],
      distractorWhy: [
        'push adds at the head and pop takes from the head, so red, the last plate pushed, comes off first.',
        'offer adds at the tail and poll takes from the head, so Ana, first in line, leaves first.',
        'An ArrayDeque prints from head to tail, and push put green in front of blue.',
      ],
      why: 'push and pop both work at the head, so red comes off first. offer adds at the tail and poll removes from the head, so Ana leaves first. Each deque prints from head to tail.',
    },
    {
      kind: 'predictOutput',
      id: 'col-q2',
      prompt: 'What does this print?',
      snippetId: 'collections-cme',
      distractors: ['[mocha]', 'Caught ConcurrentModificationException\n[latte, mocha]', '[latte, mocha]'],
      distractorWhy: [
        'The loop removes latte through the list itself, so the iterator throws on its next step, and the catch block prints first.',
        'remove(order) succeeded before the exception was thrown, so latte is already gone when removeIf runs.',
        'The for-each loop throws, which the catch block prints, and latte was removed just before that.',
      ],
      why: 'remove(order) takes latte out, then the iterator notices the change on its next step and throws. Afterwards removeIf removes both teas safely, leaving [mocha].',
    },
    {
      kind: 'single',
      id: 'col-q3',
      prompt: 'Thousands of times a day, the till checks whether a phone number belongs to a loyalty member. Which collection fits?',
      options: [
        { text: '`HashSet<String>`', correct: true, why: 'contains is O(1) on average, and the only question is whether the number is there.' },
        { text: '`ArrayList<String>`', correct: false, why: 'contains walks the whole list, O(n), so every new member makes each check slower.' },
        { text: '`TreeSet<String>`', correct: false, why: 'It works at O(log n), but nobody needs the numbers sorted, so it pays for order you never use.' },
        { text: '`PriorityQueue<String>`', correct: false, why: 'contains is O(n) on a PriorityQueue, and there is no next member to take.' },
      ],
    },
    {
      kind: 'single',
      id: 'col-q4',
      prompt: 'Why does `NEXT_UP` compare ticket numbers after the rush flag?',
      options: [
        {
          text: 'A PriorityQueue keeps no arrival order for equal elements, so the number decides between two rush tickets.',
          correct: true,
          why: 'Without it, equal tickets may leave in any order. Rising numbers make earlier orders go first.',
        },
        { text: 'A PriorityQueue throws an exception when two elements compare as equal.', correct: false, why: 'Equal elements are allowed. Their order relative to each other is simply unspecified.' },
        { text: 'Comparing numbers makes poll faster.', correct: false, why: 'poll is O(log n) either way. The tie-breaker is about fairness, not speed.' },
        {
          text: 'A Comparator must always compare at least two fields.',
          correct: false,
          why: 'One field is enough when it never ties. The rush flag ties all the time, so a second field is needed.',
        },
      ],
    },
    {
      kind: 'multi',
      id: 'col-q5',
      prompt: 'Which statements about costs are true?',
      options: [
        { text: '`ArrayList.get(i)` is O(1).', correct: true, why: 'An ArrayList is backed by an array, so any index is one step away.' },
        { text: '`HashMap.get` is O(1) on average.', correct: true, why: 'With good hash codes, each lookup checks one short bucket.' },
        { text: '`TreeMap.get` is O(1).', correct: false, why: 'A TreeMap is a balanced tree, so get is O(log n).' },
        { text: '`PriorityQueue.peek` is O(1).', correct: true, why: 'The most urgent element always sits at the root of the heap.' },
        { text: '`ArrayList.remove(0)` is O(1).', correct: false, why: 'Removing the first element shifts every other element one place left: O(n).' },
      ],
    },
  ],
  takeaways: [
    'Pick a collection by the question your code asks most, and know its cost: HashMap O(1) on average, TreeMap O(log n), PriorityQueue offer and poll O(log n).',
    'Hide the collection behind methods named for what callers need, so you can switch implementations in one place.',
    'Never change a collection inside a for-each loop over it; use removeIf or Iterator.remove, and give every comparator a tie-breaker.',
  ],
  deeper: [
    {
      title: 'LinkedHashMap as a least-recently-used cache',
      blocks: [
        {
          kind: 'prose',
          md: 'Pass `true` as the third constructor argument and a [[LinkedHashMap]] orders its entries by last access instead of insertion. Override `removeEldestEntry` to drop the oldest entry when the map grows too big, and you have a [[LRU cache|least-recently-used (LRU) cache]] in a few lines. The till\'s quick buttons below keep the three most recently used drinks.',
        },
        {
          kind: 'code',
          files: unitFiles(`${U}/deeper-lru`, { order: ['RecentDrinks.java', 'Main.java'] }),
          runnable: true,
          mainClass: 'dailygrind.bar.Main',
          output: unitOutput(`${U}/deeper-lru`),
          caption: 'Using latte again saves it; mocha, the least recently used, drops out.',
        },
      ],
    },
    {
      title: 'fail-fast is best effort',
      blocks: [
        {
          kind: 'prose',
          md: 'Fail-fast iterators check for changes on a best-effort basis, so the exception is not guaranteed. Remove the second-to-last element of an `ArrayList` inside a for-each loop and the loop simply ends, skipping the last element without any exception. Treat ConcurrentModificationException as a bug detector, never as something to rely on.',
        },
      ],
    },
    {
      title: 'thread safety',
      blocks: [
        {
          kind: 'prose',
          md: '`ArrayList`, `HashMap`, `ArrayDeque` and `PriorityQueue` are not [[thread-safe]]. Wrapping one with `Collections.synchronizedList` makes each single call safe, but a check-then-act sequence such as `if (!map.containsKey(k)) map.put(k, v)` can still interleave with another thread. The concurrent collections, such as `ConcurrentHashMap` and `PriorityBlockingQueue`, are covered in [lesson 9.8](/learn/m9/concurrent-collections).',
        },
      ],
    },
    {
      title: 'the classic forms, and what Java 21 adds',
      blocks: [
        {
          kind: 'prose',
          md: 'Records, lambdas, `removeIf` and `List.copyOf` all postdate Java 7. The classic forms are a final class for `Ticket`, an anonymous `Comparator` class, an explicit `Iterator` loop for removal, and `Collections.unmodifiableList` for read-only views.',
        },
        { kind: 'code', files: unitFiles(`${U}/deeper-classic`, { order: ['BaristaQueue.java', 'Ticket.java'] }), runnable: false, caption: 'The barista queue without records or lambdas.' },
        {
          kind: 'callout',
          tone: 'javaNote',
          md: 'Java 21 only: sequenced collections give `List` and `Deque` the methods `getFirst()`, `getLast()` and `reversed()`, and give `LinkedHashMap` `firstEntry()` and `lastEntry()`. Interview environments on Java 17 do not have them.',
        },
      ],
    },
  ],
  flashcards: [
    { front: 'Which collection answers "is this item here?" fastest?', back: 'A HashSet: contains is O(1) on average. A TreeSet keeps the items sorted, at O(log n).' },
    { front: 'What do TreeMap operations cost, and what extra can it do?', back: 'O(log n). It keeps keys sorted, so firstKey, floorKey, ceilingKey and headMap answer range questions.' },
    { front: 'Why use ArrayDeque instead of ArrayList.remove(0) for a queue?', back: 'ArrayDeque adds and removes at both ends in O(1); remove(0) shifts every element, which is O(n).' },
    { front: 'What do PriorityQueue offer, poll and peek cost?', back: 'offer and poll are O(log n), and peek is O(1). contains and remove(Object) are O(n).' },
    { front: 'Does printing a PriorityQueue show priority order?', back: 'No. Only poll and peek follow the comparator; iteration and toString follow the internal heap layout.' },
    { front: 'What causes a ConcurrentModificationException?', back: 'Changing a collection while iterating over it, other than through the iterator. Use Iterator.remove or removeIf.' },
    { front: 'What is a tie-breaker in a comparator?', back: 'A second comparison for elements the first one finds equal, such as ticket number after the rush flag, so the order is fully defined.' },
    { front: 'What does LinkedHashMap add to HashMap?', back: 'A predictable iteration order: insertion order, or access order for a least-recently-used cache with removeEldestEntry.' },
  ],
  glossaryTerms: [
    'big-o',
    'amortized',
    'list',
    'set',
    'map',
    'deque',
    'priority-queue',
    'tree-map',
    'linked-hash-map',
    'comparator',
    'tie-breaker',
    'binary-heap',
    'fail-fast-iterator',
    'concurrent-modification',
    'lru-cache',
    'strategy-pattern',
    'machine-coding',
    'record',
    'lambda',
    'thread-safe',
  ],
  related: ['equals-hashcode', 'generics', 'iterator', 'concurrent-collections', 'repositories', 'lambdas-streams'],
};

export default collectionsLesson;
