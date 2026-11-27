import type { DecisionNode, PatternScenePreset, StandardLesson, UmlDiagram } from '../types';
import { countTouched, unitFile, unitFiles, unitOutput } from '../java';

const U = 'lessons/lesson-7-7-iterator';

/** The pain: the rail hands out its ring, and every screen walks it by hand. */
const railLeakDiagram: UmlDiagram = {
  classes: [
    {
      id: 'rail',
      name: 'TicketRail',
      kind: 'class',
      x: 2,
      y: 2,
      fields: [
        { visibility: '-', name: 'slots', type: 'Ticket[]', isFinal: true },
        { visibility: '-', name: 'head', type: 'int' },
        { visibility: '-', name: 'count', type: 'int' },
      ],
      methods: [
        { visibility: '+', name: 'slots', params: '', returns: 'Ticket[]' },
        { visibility: '+', name: 'head', params: '', returns: 'int' },
        { visibility: '+', name: 'count', params: '', returns: 'int' },
      ],
    },
    {
      id: 'kitchen',
      name: 'KitchenScreen',
      kind: 'class',
      x: 46,
      y: 2,
      fields: [],
      methods: [{ visibility: '+', name: 'lines', params: 'rail: TicketRail', returns: 'List<String>' }],
    },
    {
      id: 'pickup',
      name: 'PickupBoard',
      kind: 'class',
      x: 46,
      y: 14,
      fields: [],
      methods: [{ visibility: '+', name: 'line', params: 'rail: TicketRail', returns: 'String' }],
    },
  ],
  relations: [
    { id: 'r-kitchen', from: 'kitchen', to: 'rail', kind: 'dependency', label: 'walks slots' },
    { id: 'r-pickup', from: 'pickup', to: 'rail', kind: 'dependency', label: 'walks slots' },
  ],
};

/** The Iterator structure: TicketRail is Iterable, and its private RailIterator is the cursor. */
export const ticketRailDiagram: UmlDiagram = {
  classes: [
    {
      id: 'iterable',
      name: 'Iterable',
      kind: 'interface',
      typeParams: 'T',
      x: 3,
      y: 2,
      fields: [],
      methods: [{ visibility: '+', name: 'iterator', params: '', returns: 'Iterator<T>', isAbstract: true }],
    },
    {
      id: 'iteratorIf',
      name: 'Iterator',
      kind: 'interface',
      typeParams: 'T',
      x: 50,
      y: 2,
      fields: [],
      methods: [
        { visibility: '+', name: 'hasNext', params: '', returns: 'boolean', isAbstract: true },
        { visibility: '+', name: 'next', params: '', returns: 'T', isAbstract: true },
      ],
    },
    {
      id: 'rail',
      name: 'TicketRail',
      kind: 'class',
      x: 2,
      y: 14,
      fields: [
        { visibility: '-', name: 'slots', type: 'Ticket[]', isFinal: true },
        { visibility: '-', name: 'head', type: 'int' },
        { visibility: '-', name: 'count', type: 'int' },
        { visibility: '-', name: 'changes', type: 'int' },
      ],
      methods: [
        { visibility: '+', name: 'add', params: 'ticket: Ticket', returns: 'void' },
        { visibility: '+', name: 'takeNext', params: '', returns: 'Ticket' },
        { visibility: '+', name: 'iterator', params: '', returns: 'Iterator<Ticket>' },
      ],
    },
    {
      id: 'railIt',
      name: 'RailIterator',
      kind: 'class',
      x: 50,
      y: 16,
      fields: [
        { visibility: '-', name: 'expectedChanges', type: 'int', isFinal: true },
        { visibility: '-', name: 'visited', type: 'int' },
      ],
      methods: [
        { visibility: '+', name: 'hasNext', params: '', returns: 'boolean' },
        { visibility: '+', name: 'next', params: '', returns: 'Ticket' },
      ],
    },
    {
      id: 'ticket',
      name: 'Ticket',
      kind: 'record',
      x: 2,
      y: 42,
      fields: [
        { visibility: '-', name: 'number', type: 'int', isFinal: true },
        { visibility: '-', name: 'drink', type: 'String', isFinal: true },
      ],
      methods: [],
    },
  ],
  relations: [
    { id: 'r-iterable', from: 'rail', to: 'iterable', kind: 'realization' },
    { id: 'r-iterator', from: 'railIt', to: 'iteratorIf', kind: 'realization' },
    { id: 'creates', from: 'rail', to: 'railIt', kind: 'dependency', label: 'creates' },
    { id: 'holds', from: 'rail', to: 'ticket', kind: 'association', navigable: true, label: 'slots', toMultiplicity: '0..*', field: 'slots' },
  ],
  stages: [
    { caption: 'TicketRail keeps its tickets in a private ring of slots.', add: ['rail', 'ticket', 'holds'], focus: ['rail'] },
    { caption: 'It implements Iterable<Ticket>, so any for-each loop can walk it.', add: ['iterable', 'r-iterable'], focus: ['iterable'] },
    { caption: 'iterator() hands out a RailIterator, the cursor that knows how to walk the ring.', add: ['iteratorIf', 'railIt', 'r-iterator', 'creates'], focus: ['railIt'] },
  ],
};

/** Step 4: the cursor walks the ring in calling order, then a change makes it fail fast. */
export const railCursorScene: PatternScenePreset = {
  title: 'A cursor around the ring',
  nodes: [
    { id: 'rail', kind: 'frame', label: 'rail : TicketRail', x: 2, y: 8, w: 79, h: 11 },
    { id: 's0', kind: 'item', label: '#15 tea', lines: ['slots[0]'], x: 4, y: 11, w: 17 },
    { id: 's1', kind: 'item', label: '#12 mocha', lines: ['slots[1]'], x: 23, y: 11, w: 17 },
    { id: 's2', kind: 'item', label: '#13 americano', lines: ['slots[2]'], x: 42, y: 11, w: 17 },
    { id: 's3', kind: 'item', label: '#14 flat white', lines: ['slots[3]'], x: 61, y: 11, w: 17 },
    { id: 'head', kind: 'pointer', label: 'head', x: 23, y: 4 },
    { id: 'cursor', kind: 'pointer', label: 'cursor', x: 23, y: 20 },
    { id: 'it', label: 'it : RailIterator', lines: ['visited: 0'], x: 2, y: 26 },
    { id: 'main', label: 'main : Main', x: 52, y: 26 },
  ],
  steps: [
    {
      caption: 'Inside, the rail is a ring of four slots. The oldest ticket sits at head, slot 1, and the newest one wrapped around into slot 0.',
      code: 'for (Ticket ticket : rail) {',
      focus: ['head', 's0'],
    },
    {
      caption: 'The for-each loop asks the rail for an iterator and gets a new RailIterator. Its cursor starts at the head.',
      code: 'Iterator<Ticket> it = rail.iterator();',
      add: ['it', 'cursor'],
      focus: ['it'],
    },
    {
      caption: 'next() reads slot (head + 0) % 4, which is slot 1, and hands ticket 12 to the loop. The loop never sees the array or the head index.',
      code: 'Ticket ticket = slots[(head + visited) % slots.length];',
      update: { it: { lines: ['visited: 1'] } },
      signals: [{ path: ['s1', 'main'], label: '#12 mocha', back: true }],
      focus: ['s1'],
    },
    {
      caption: 'The cursor moves one slot along, and ticket 13 comes next.',
      code: 'Ticket ticket = slots[(1 + 1) % 4];',
      update: { cursor: { x: 42 }, it: { lines: ['visited: 2'] } },
      signals: [{ path: ['s2', 'main'], label: '#13 americano', back: true }],
      focus: ['s2'],
    },
    {
      caption: 'Slot 3 holds ticket 14. It is the last slot of the array, but not the last ticket.',
      code: 'Ticket ticket = slots[(1 + 2) % 4];',
      update: { cursor: { x: 61 }, it: { lines: ['visited: 3'] } },
      signals: [{ path: ['s3', 'main'], label: '#14 flat white', back: true }],
      focus: ['s3'],
    },
    {
      caption: 'The next index is (1 + 3) % 4, which is 0, so the cursor wraps to the front of the array for ticket 15. That wrap-around now lives in one class instead of every screen.',
      code: 'Ticket ticket = slots[(1 + 3) % 4];',
      update: { cursor: { x: 4 }, it: { lines: ['visited: 4'] } },
      signals: [{ path: ['s0', 'main'], label: '#15 tea', back: true }],
      focus: ['s0'],
    },
    {
      caption: 'visited now equals count, so hasNext() returns false and the loop ends. Four tickets came out in calling order.',
      code: 'return visited < count;',
      remove: ['cursor'],
      badges: { it: 'hasNext() is false' },
    },
    {
      caption: 'A second loop takes ticket 12 while it is still walking. The rail’s change count no longer matches the one the iterator remembered, so its next call throws instead of reading a slot that moved.',
      code: 'if (changes != expectedChanges) {',
      update: { s1: { label: 'empty', ghost: true }, head: { x: 42 }, it: { lines: ['visited: 1'] } },
      signals: [{ path: ['it', 'main'], label: 'ConcurrentModificationException', back: true }],
      badges: { it: 'rail changed: throws' },
    },
  ],
};

/** Step 5: how a class should let callers walk its items. */
const shareItems: DecisionNode = {
  id: 'is-collection',
  question: 'Is the class itself a collection of items?',
  options: [
    {
      label: 'Yes',
      next: {
        id: 'random',
        question: 'Do callers need indexes or a size?',
        options: [
          {
            label: 'Yes',
            next: {
              id: 'list-view',
              recommendation: 'An unmodifiable List view',
              reason: 'Callers get get(i) and size(), and List.copyOf or Collections.unmodifiableList keeps them from changing your data.',
            },
          },
          {
            label: 'No, each item',
            next: {
              id: 'iterable',
              recommendation: 'Implement Iterable',
              reason: 'For-each loops work, the storage stays hidden, and you can change it later without touching any caller.',
            },
          },
        ],
      },
    },
    {
      label: 'No, it owns some',
      next: {
        id: 'transform',
        question: 'Will callers filter or transform them?',
        options: [
          {
            label: 'Yes',
            next: { id: 'stream', recommendation: 'Return a Stream', reason: 'Callers chain filter and map, and nothing is copied until they ask for results.' },
          },
          {
            label: 'No',
            next: {
              id: 'copy',
              recommendation: 'A copy or an unmodifiable view',
              reason: 'A small read-only list is the simplest answer, and the class keeps control of its own data.',
            },
          },
        ],
      },
    },
  ],
};

const RAIL_ORDER = ['TicketRail.java', 'Ticket.java', 'KitchenScreen.java', 'PickupBoard.java', 'RailTest.java', 'Main.java'];

const before = unitFiles(`${U}/before`, { order: RAIL_ORDER });
const beforeChanged = unitFiles(`${U}/before-changed`, { order: RAIL_ORDER });
const after = unitFiles(`${U}/after`, { order: RAIL_ORDER });
const afterChanged = unitFiles(`${U}/after-changed`, { order: RAIL_ORDER });

export const iteratorLesson: StandardLesson = {
  id: 'iterator',
  module: 'm7',
  order: 7,
  number: '7.7',
  title: 'Iterator, or walking a collection without seeing inside it',
  idea: 'The Iterator pattern gives callers a cursor that hands out a collection’s elements one at a time, so they can walk it without knowing how it is stored.',
  minutes: 12,
  prerequisites: ['collections', 'generics', 'encapsulation'],
  outcomes: [
    'Recognize a collection that leaks its storage to callers, and hide it behind Iterable and Iterator.',
    'Write a fail-fast iterator in Java, including a custom order such as a ring or a seeded shuffle.',
    'Choose between an iterator, a read-only list and a stream when a class shares its items.',
  ],
  analogy: {
    title: 'The next-channel button',
    body: 'A television remote has a button for the next channel. You press it and get the next channel, without knowing how the channels are stored or where they come from. Press it past the last channel and it wraps around to the first.\n\nThe remote keeps its own place in the list, and the remote in the next room keeps its own place too.',
  },
  pain: {
    story:
      'The ticket rail above Daily Grind’s bar is a ring of four slots: new tickets go in at the back, the barista takes the oldest from the front, and when the back reaches the end of the array it wraps to slot 0. `TicketRail` hands its array, its head index and its count to anyone who asks. The kitchen screen and the pickup board each walk the ring themselves.',
    code: unitFiles(`${U}/pain`, { order: RAIL_ORDER }),
    changeRequest: '"Busy mornings overflow the rail. Make it grow instead of refusing tickets."',
    hurts: [
      'A growable queue has no slots, head or count, so `KitchenScreen`, `PickupBoard` and every other caller must be rewritten.',
      'The wrap-around arithmetic is copied into each caller, and the pickup board already got it wrong: run the code, and the last line puts ticket 15, the newest, first.',
      '`slots()` returns the real array, so any caller can overwrite a ticket on the rail.',
    ],
  },
  steps: [
    {
      title: 'Spot the insides leaking out',
      md: 'To list the tickets, a caller needs three facts about the rail’s insides: the array, where the oldest ticket sits, and how many there are. Then it must redo the wrap-around arithmetic itself. Every caller now depends on the rail being a ring of slots, which is exactly what the change request wants to change.',
      diagram: { kind: 'uml', diagram: railLeakDiagram, caption: 'Both screens depend on the rail’s array, head and count.', title: 'Screens that walk the rail’s slots' },
    },
    {
      title: 'Hand out a cursor, not the array',
      md: 'The [[Iterator pattern]] gives callers a separate object that walks the collection one element at a time. In Java, the collection implements [[Iterable]], whose one abstract method, `iterator()`, returns an `Iterator` with `hasNext()` and `next()`. Any `Iterable` works in a for-each loop, so each screen shrinks to `for (Ticket ticket : rail)`.',
      diagram: { kind: 'uml', diagram: ticketRailDiagram, stage: 1, caption: 'Iterable plays the aggregate role; TicketRail is the concrete aggregate.', title: 'TicketRail as an Iterable' },
    },
    {
      title: 'Write the cursor',
      md: '`RailIterator` is a private inner class, so it can read the rail’s array while nobody else can. Its [[cursor]] is `visited`, the number of tickets handed out so far, and `next()` reads slot `(head + visited) % slots.length`, so the wrap-around lives in one place. It also remembers the rail’s change count and throws the moment the rail changes under it: a [[fail-fast iterator]].',
      diagram: {
        kind: 'umlCode',
        diagram: ticketRailDiagram,
        files: unitFiles(`${U}/example`, { only: ['TicketRail.java', 'Ticket.java'] }),
        caption: 'Iterator plays the iterator role, and RailIterator is the concrete iterator. Click a class to open its code.',
        title: 'TicketRail and its iterator, beside the code',
      },
    },
    {
      title: 'Watch the cursor walk the ring',
      md: 'Follow a for-each loop over the wrapped rail. The cursor starts at the head, slot 1, runs to the end of the array, then wraps to slot 0, and the loop receives the tickets in calling order. At the end, a second loop changes the rail mid-walk, and the iterator stops with an exception.',
      diagram: { kind: 'visualizer', id: 'iterator-cursor', preset: railCursorScene, caption: 'The cursor walks the ring in calling order; the loop never sees the slots.' },
    },
    {
      title: 'How should callers walk your items?',
      md: 'Implementing `Iterable` is one of several ways to share items without exposing your storage. Return an [[unmodifiable collection|unmodifiable list]] when callers need indexes and a size, and a [[stream]] when they will filter and transform. Implement `Iterable` when the class itself is the collection, as the rail is.',
      diagram: { kind: 'decision', title: 'How should callers walk your items?', tree: shareItems, caption: 'Answer each question; the path ends in a recommendation and the reason for it.' },
    },
  ],
  example: {
    intro: 'The ticket record, the rail with its private iterator, and a driver that walks a wrapped rail and then changes it mid-loop. Turn on line notes for the reasoning behind each choice.',
    files: unitFiles(`${U}/example`, { order: RAIL_ORDER }),
    mainClass: 'dailygrind.rail.Main',
    lineNotes: {
      'dailygrind/rail/TicketRail.java:9': 'Implementing Iterable<Ticket> is the whole public promise: the rail can be walked. The ring stays private.',
      'dailygrind/rail/TicketRail.java:13': 'A change counter, like the modCount field inside ArrayList. Every add and take bumps it.',
      'dailygrind/rail/TicketRail.java:27': 'The wrap-around arithmetic now lives only inside the rail.',
      'dailygrind/rail/TicketRail.java:46': 'Each call returns a fresh iterator, so two loops can walk the rail at the same time.',
      'dailygrind/rail/TicketRail.java:50': 'A private inner class: it can read slots, head and count, and no outside code can see it.',
      'dailygrind/rail/TicketRail.java:51': 'The iterator remembers how many changes the rail had when the loop started.',
      'dailygrind/rail/TicketRail.java:52': 'The cursor: how many tickets this iterator has handed out so far.',
      'dailygrind/rail/TicketRail.java:56': 'hasNext() only looks; it never moves the cursor, so calling it twice is safe.',
      'dailygrind/rail/TicketRail.java:61': 'Fail fast: if the rail changed since the loop began, stop now instead of reading a slot that moved.',
      'dailygrind/rail/TicketRail.java:67': 'The arithmetic the screens used to repeat, written once.',
      'dailygrind/rail/Main.java:16': 'A for-each loop over any Iterable. The compiler turns it into iterator(), hasNext() and next() calls.',
      'dailygrind/rail/Main.java:23': 'Taking a ticket mid-loop bumps the change count, so the very next call to next() throws.',
    },
    output: unitOutput(`${U}/example`),
  },
  beforeAfter: {
    intro: 'Here is the rail written both ways, each with the two screens and their tests: a rail that hands out its array, and a rail that is `Iterable`. Then the same change request lands on each.',
    changeRequest: '"Busy mornings overflow the rail. Make it grow instead of refusing tickets."',
    before,
    beforeChanged,
    after,
    afterChanged,
    filesTouched: { before: countTouched(before, beforeChanged), after: countTouched(after, afterChanged) },
    summary:
      'Before, swapping the ring for a growable queue edits `TicketRail`, `KitchenScreen`, `PickupBoard` and the test, because both screens walked the array. After, it edits `TicketRail` and the test; the screens only ever saw a for-each loop, so they do not change.',
  },
  exerciseId: 'iterator-playlist',
  visualizerIds: ['iterator-cursor'],
  tryIt:
    'Daily Grind’s background playlist keeps its tracks in a private array. Make `Playlist` iterable in the order the tracks were added, add a seeded shuffle that plays every track once, and make both iterators fail fast when a track is added mid-play. The animation walks a cursor around the ticket rail’s ring.',
  whenToUse: {
    useWhen: [
      'You write your own collection, such as a ring buffer, a tree or a playlist, and callers need to visit its items.',
      'The storage may change later, and callers should not notice.',
      'Items should come one at a time, such as lines from a file or pages from a service, rather than all at once.',
    ],
    avoidWhen: [
      'A plain `List` already holds the items. Return an unmodifiable view of it instead of writing your own iterator.',
      'Callers need indexes, a size or random access; an iterator only moves forward.',
      'Callers mostly filter and transform. Offer a `stream()` instead.',
    ],
    costs: [
      'An extra class with fiddly edge cases: the end of the collection, `remove()`, and changes during iteration.',
      'An iterator holds a position, so it is single-use and not thread-safe on its own.',
      'Fail-fast checks catch bugs on a best-effort basis; they are no guarantee under concurrency.',
    ],
    alternatives: [
      '`List.copyOf(items)` or `Collections.unmodifiableList(items)` for a read-only list.',
      'A `stream()` method, when callers chain filter and map.',
      'A `forEach(Consumer)` method, when the collection should drive the loop itself.',
    ],
    comparison: {
      caption: 'Four ways to let callers see a collection’s items.',
      columns: ['Approach', 'Callers see', 'Changing the storage later', 'Fits'],
      rows: [
        ['Getters for the array and fields', 'The storage itself', 'Edits every caller', 'Never, for a real collection'],
        ['Copy or unmodifiable List', 'A list of the items', 'Free, as long as you can build the list', 'Small collections that need indexes'],
        ['Iterable with its own iterator', 'One item at a time', 'Free: only the iterator changes', 'Custom collections and lazy sequences'],
        ['Stream', 'A pipeline of items', 'Free', 'Callers that filter, map and collect'],
      ],
    },
  },
  inTheJdk: [
    {
      api: '`Iterable` and the for-each loop',
      explanation:
        'In the Java Development Kit (JDK), a for-each loop works over any `Iterable`: the compiler turns `for (Ticket t : rail)` into calls to `iterator()`, `hasNext()` and `next()`. Every collection in `java.util` implements it.',
    },
    {
      api: '`ArrayList.iterator()` and `CopyOnWriteArrayList.iterator()`',
      explanation:
        'The `ArrayList` iterator is fail-fast: change the list other than through the iterator, and its next call throws `ConcurrentModificationException`. The `CopyOnWriteArrayList` iterator walks a snapshot instead, so it never throws and never sees changes made after it started.',
    },
    {
      api: '`java.util.Scanner`',
      explanation: '`Scanner` implements `Iterator<String>`: `hasNext()` and `next()` read one token at a time from a file or a stream, so the whole input never has to sit in memory.',
    },
  ],
  interview: {
    whenToMention:
      'When you design a collection-like class, such as a ring buffer, a least-recently-used cache, a tree, a playlist or paged results, or when the interviewer asks you to "design an iterator", such as flattening a nested list. Say early that callers will get an iterator, not your internal structure.',
    sayItLikeThis: [
      'The buffer is a ring inside, but I’ll implement `Iterable`, so callers just write a for-each loop and never see the head index or the wrap-around.',
      'The iterator keeps a cursor and the modification count it started with, so it fails fast if the buffer changes mid-loop, like the JDK collections do.',
      'If callers need to filter, I’ll add a `stream()` method built on the same iterator.',
    ],
    followUps: [
      {
        q: 'What does fail-fast mean, and is it a thread-safety guarantee?',
        a: 'The iterator checks a modification count on each call and throws `ConcurrentModificationException` when the collection changed under it. It is best-effort bug detection, not a guarantee; for real concurrent access, use a concurrent collection, whose iterators are weakly consistent or walk a snapshot.',
      },
      {
        q: 'How would you let callers remove items while iterating?',
        a: 'Implement `Iterator.remove()`: it removes the element the last `next()` returned and updates the iterator’s own expected count, so the iterator stays in step. Removing through the collection instead would make the iterator fail fast.',
      },
      {
        q: 'Why is the iterator a separate object instead of methods on the collection?',
        a: 'Because each loop needs its own position. Two loops over the same rail, or a nested loop, each get their own cursor, while the collection keeps no traversal state at all.',
      },
    ],
    redFlags: [
      'Returning the internal array or a mutable list so callers can loop over it.',
      'Keeping the cursor in the collection itself, so only one loop can run at a time.',
      'An iterator whose `hasNext()` moves the cursor.',
      'Changing a collection through another reference while a loop walks it.',
    ],
  },
  mistakes: [
    'Returning the internal array or a mutable list "so callers can loop". They can then change it, and the storage can never change again.',
    'Keeping the cursor in a field of the collection. Each loop needs its own cursor, so hand out a new iterator on every call.',
    'Moving the cursor in `hasNext()`. It must only look; `next()` moves.',
    'Removing from a list inside a for-each loop over it. Use `Iterator.remove()` or `removeIf`.',
  ],
  quiz: [
    {
      kind: 'predictOutput',
      id: 'itr-q1',
      prompt: 'One loop removes through its iterator; the other adds through the list. What does the program print?',
      snippetId: 'iterator-fail-fast',
      distractors: ['[mocha, tea]\n3', '[mocha, tea]\nfail-fast\n2', '[latte, mocha, tea]\nfail-fast\n4'],
      distractorWhy: [
        'Adding to an ArrayList while a for-each loop walks it changes its modification count, so the next call to `next()` throws `ConcurrentModificationException`.',
        'The `add` itself succeeds; the exception comes on the next call to `next()`. The list keeps scone, so its size is 3.',
        '`it.remove()` is the safe way to remove during iteration: it removes latte and keeps the iterator in step with the list.',
      ],
      why: 'Removing through the iterator is allowed, so latte goes. Adding through the list during a for-each loop is not: the iterator notices on its next call and fails fast, after scone was already added.',
    },
    {
      kind: 'single',
      id: 'itr-q2',
      prompt: 'Why give `TicketRail` an iterator instead of a `slots()` getter?',
      options: [
        {
          text: 'Callers walk the tickets without knowing about the ring, so the rail can change its storage without breaking them',
          correct: true,
          why: 'Only the rail knows about slots, head and the wrap-around, so the change request edits one class.',
        },
        { text: 'Iterators make the loop faster', correct: false, why: 'Reading through an iterator costs about the same as indexing the array. The win is hiding the storage.' },
        { text: 'A getter cannot return an array', correct: false, why: 'It can, and that is the problem: callers get the real array and can change it.' },
        { text: 'Iterators make the rail thread-safe', correct: false, why: 'An iterator holds a position and is not thread-safe on its own; fail-fast checks only catch some mistakes.' },
      ],
    },
    {
      kind: 'single',
      id: 'itr-q3',
      prompt: 'What does implementing `Iterable<Ticket>` give `TicketRail`?',
      options: [
        { text: 'It can be walked with a for-each loop', correct: true, why: 'The compiler turns a for-each loop over any Iterable into iterator(), hasNext() and next() calls.' },
        { text: 'It becomes a List', correct: false, why: 'Iterable is far smaller than List: one abstract method, no indexes and no size.' },
        { text: 'It gets a size() method for free', correct: false, why: 'Iterable declares only iterator(), plus the default methods forEach and spliterator.' },
        { text: 'Its iterators can never throw', correct: false, why: 'A fail-fast iterator throws on purpose when the rail changes during a loop.' },
      ],
    },
    {
      kind: 'single',
      id: 'itr-q4',
      prompt: 'What does a fail-fast iterator do when the collection changes under it?',
      options: [
        { text: 'Throws ConcurrentModificationException on its next call', correct: true, why: 'It compares the change count it started with to the current one and stops at the first sign of trouble.' },
        { text: 'Waits until the collection stops changing', correct: false, why: 'Iterators never block; waiting is what locks do.' },
        { text: 'Keeps walking a snapshot taken when it started', correct: false, why: 'That is a snapshot iterator, such as the one CopyOnWriteArrayList hands out.' },
        { text: 'Skips the changed elements', correct: false, why: 'Skipping silently would hide the bug; failing fast exposes it where it happens.' },
      ],
    },
    {
      kind: 'spotLines',
      id: 'itr-q5',
      prompt: 'The pickup board shows ticket 15 first. Click the line that walks the ring wrongly.',
      file: unitFile(`${U}/pain`, 'PickupBoard.java'),
      answerLines: [11],
      why: {
        11: 'It reads slots[i] from index 0 and ignores head, so the wrapped ticket in slot 0 comes first. The kitchen screen got the arithmetic right; this copy did not.',
      },
    },
  ],
  takeaways: [
    'The Iterator pattern hands out a cursor that walks a collection, so callers never see how it is stored.',
    'In Java, implement Iterable; each call to iterator() returns a fresh cursor, and for-each loops just work.',
    'Make iterators fail fast when the collection changes under them, and never move the cursor in hasNext().',
  ],
  deeper: [
    {
      title: 'external and internal iteration',
      blocks: [
        {
          kind: 'prose',
          md: 'An `Iterator` is external iteration: the caller drives the loop and decides when to stop. `forEach(Consumer)`, a [[default method]] on `Iterable` since Java 8, is internal iteration: the collection drives the loop and calls your code for each item. To offer a [[stream]] as well, return `StreamSupport.stream(spliterator(), false)`; the default `spliterator()` is built on your iterator.',
        },
      ],
    },
    {
      title: 'fail-fast, weakly consistent and snapshot iterators',
      blocks: [
        {
          kind: 'prose',
          md: 'The JDK has three kinds. `ArrayList` and `HashMap` hand out fail-fast iterators, which throw when the collection changes under them. `ConcurrentHashMap` hands out weakly consistent ones, which never throw and may or may not see changes made during the loop; `CopyOnWriteArrayList` hands out snapshot iterators, which see the list exactly as it was when they started.',
        },
        {
          kind: 'callout',
          tone: 'simplification',
          md: 'The rail’s change counter, like the one inside `ArrayList`, is a debugging aid, not a guarantee: it has no locking, so another thread’s change may go unnoticed. A rail shared between threads needs a thread-safe collection or a lock.',
        },
      ],
    },
    {
      title: 'iterators without storage',
      blocks: [
        {
          kind: 'prose',
          md: 'An iterator does not need a collection behind it. It can compute each item when `next()` is called: the next ticket number, the next page from a service, or the next line of a file, as `BufferedReader.lines()` does. That is [[lazy evaluation]]: nothing is produced until somebody asks for it.',
        },
      ],
    },
    {
      title: 'the classic form',
      blocks: [
        {
          kind: 'prose',
          md: 'Before Java 5 there were no generics and no for-each loop, so walking the rail looked like `Iterator it = rail.iterator(); while (it.hasNext()) { Ticket t = (Ticket) it.next(); }`. Older still is `Enumeration`, with `hasMoreElements()` and `nextElement()`, which `Vector` and `Hashtable` still offer. Interview code on old codebases may use either form.',
        },
      ],
    },
  ],
  flashcards: [
    { front: 'What does the Iterator pattern do?', back: 'It gives callers a separate cursor object that walks a collection one element at a time, without exposing how the elements are stored.' },
    { front: 'Iterable versus Iterator?', back: 'Iterable is the collection side, with one method, iterator(). Iterator is the cursor, with hasNext() and next().' },
    { front: 'Why return a new iterator on every call?', back: 'Each loop needs its own position, so two loops, or a nested loop, can walk the collection at once.' },
    { front: 'What is a fail-fast iterator?', back: 'One that throws ConcurrentModificationException as soon as it notices the collection changed other than through itself.' },
    { front: 'How do you remove items safely while iterating?', back: 'Through Iterator.remove(), or with removeIf; never through the collection inside a for-each loop.' },
    { front: 'What does a for-each loop compile to?', back: 'A call to iterator(), then hasNext() and next() until hasNext() returns false.' },
    { front: 'Which JDK iterator never throws ConcurrentModificationException?', back: 'The CopyOnWriteArrayList iterator: it walks a snapshot taken when it was created.' },
  ],
  glossaryTerms: [
    'iterator-pattern',
    'iterable',
    'cursor',
    'fail-fast-iterator',
    'concurrent-modification',
    'encapsulation',
    'information-hiding',
    'generics',
    'unmodifiable-collection',
    'stream',
    'lazy-evaluation',
    'default-method',
    'thread-safe',
  ],
  related: ['collections', 'encapsulation', 'composite', 'visitor', 'generics', 'concurrent-collections'],
};

export default iteratorLesson;
