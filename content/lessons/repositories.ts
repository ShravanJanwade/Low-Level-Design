import type { PatternScenePreset, StandardLesson, ThreadTimelinePreset, UmlDiagram } from '../types';
import { countTouched, unitFile, unitFiles, unitOutput } from '../java';

const U = 'lessons/lesson-8-2-repositories';

/** Two clients and one interface; stage 1 adds the till's database behind a second implementation. */
const repositoryDiagram: UmlDiagram = {
  classes: [
    { id: 'service', name: 'BookingService', kind: 'class', x: 2, y: 2, fields: [], methods: [] },
    { id: 'report', name: 'EveningReport', kind: 'class', x: 72, y: 2, fields: [], methods: [] },
    {
      id: 'repo',
      name: 'BookingRepository',
      kind: 'interface',
      x: 24,
      y: 14,
      fields: [],
      methods: [
        { visibility: '+', name: 'nextId', params: '', returns: 'String', isAbstract: true },
        { visibility: '+', name: 'save', params: 'booking: Booking', returns: 'void', isAbstract: true },
        { visibility: '+', name: 'findById', params: 'id: String', returns: 'Optional<Booking>', isAbstract: true },
        { visibility: '+', name: 'findByDate', params: 'date: LocalDate', returns: 'List<Booking>', isAbstract: true },
        { visibility: '+', name: 'delete', params: 'id: String', returns: 'boolean', isAbstract: true },
      ],
    },
    {
      id: 'inmem',
      name: 'InMemoryBookingRepository',
      kind: 'class',
      x: 2,
      y: 40,
      fields: [
        { visibility: '-', name: 'bookings', type: 'Map<String, Booking>', isFinal: true },
        { visibility: '-', name: 'lastId', type: 'AtomicLong', isFinal: true },
      ],
      methods: [],
    },
    {
      id: 'till',
      name: 'TillBookingRepository',
      kind: 'class',
      x: 54,
      y: 39,
      fields: [{ visibility: '-', name: 'database', type: 'TillDatabase', isFinal: true }],
      methods: [],
    },
    {
      id: 'db',
      name: 'TillDatabase',
      kind: 'class',
      x: 54,
      y: 54,
      fields: [],
      methods: [
        { visibility: '+', name: 'nextValue', params: 'sequence: String', returns: 'long' },
        { visibility: '+', name: 'put', params: 'table, key, row', returns: 'void' },
        { visibility: '+', name: 'rows', params: 'table: String', returns: 'List<String>' },
      ],
    },
  ],
  relations: [
    { id: 's-repo', from: 'service', to: 'repo', kind: 'association', navigable: true, label: 'bookings', toMultiplicity: '1' },
    { id: 'r-repo', from: 'report', to: 'repo', kind: 'association', navigable: true, label: 'bookings', toMultiplicity: '1' },
    { id: 'r-inmem', from: 'inmem', to: 'repo', kind: 'realization' },
    { id: 'r-till', from: 'till', to: 'repo', kind: 'realization' },
    { id: 'till-db', from: 'till', to: 'db', kind: 'association', navigable: true, label: 'database', toMultiplicity: '1' },
  ],
  stages: [
    {
      caption: 'The service and the report hold the interface; a map-backed class implements it.',
      add: ['service', 'report', 'repo', 'inmem', 's-repo', 'r-repo', 'r-inmem'],
      focus: ['repo'],
    },
    { caption: 'A second implementation keeps bookings in the till’s database. Nothing above the interface changes.', add: ['till', 'db', 'r-till', 'till-db'], focus: ['till'] },
  ],
};

/** Step 3: the counter only counts up, so a cancelled booking's ID never comes back. */
const idScene: PatternScenePreset = {
  title: 'An ID generator that never looks back',
  nodes: [
    { id: 'service', label: 'service : BookingService', x: 2, y: 15 },
    { id: 'repo', kind: 'frame', label: 'bookings : InMemoryBookingRepository', x: 34, y: 2, w: 52, h: 36 },
    { id: 'counter', label: 'lastId : AtomicLong', lines: ['value 0'], x: 37, y: 10 },
    { id: 'map', kind: 'note', label: 'a ConcurrentHashMap', x: 62, y: 13 },
    { id: 'b1', kind: 'item', label: 'B-1 → Maya, table 1', x: 37, y: 21 },
    { id: 'b2', kind: 'item', label: 'B-2 → Sam, table 2', x: 61, y: 21 },
    { id: 'b3', kind: 'item', label: 'B-3 → Priya, table 3', x: 37, y: 30 },
    { id: 'b4', kind: 'item', label: 'B-4 → Lee, table 1', x: 61, y: 30 },
  ],
  steps: [
    {
      caption: 'The repository starts empty. Its counter, an AtomicLong, starts at 0, and its map holds no bookings.',
      code: 'BookingRepository bookings = new InMemoryBookingRepository();',
      focus: ['repo'],
    },
    {
      caption: 'Maya books. nextId() moves the counter to 1 and returns it in one step, and save puts B-1 in the map.',
      code: 'new Booking(bookings.nextId(), "Maya", 2, 1, FRIDAY)',
      add: ['b1'],
      update: { counter: { lines: ['value 1'] } },
      signals: [
        { path: ['service', 'counter'], label: 'nextId()' },
        { path: ['counter', 'service'], label: '"B-1"', back: true, wave: 1 },
        { path: ['service', 'b1'], label: 'save', wave: 2 },
      ],
    },
    {
      caption: 'Sam and Priya book. The counter moves to 2, then 3, and the map holds three bookings.',
      code: 'service.book("Sam", 4, 2, FRIDAY); service.book("Priya", 6, 3, FRIDAY);',
      add: ['b2', 'b3'],
      update: { counter: { lines: ['value 3'] } },
      signals: [{ path: ['service', 'counter'], label: 'nextId()' }],
    },
    {
      caption: 'Maya cancels. delete removes B-1 from the map, but the counter stays at 3: an ID, once handed out, is never taken back.',
      code: 'bookings.delete("B-1");',
      remove: ['b1'],
      badges: { counter: 'still 3' },
      signals: [{ path: ['service', 'repo'], label: 'delete("B-1")' }],
    },
    {
      caption: 'Lee books table 1. The counter moves to 4, so Lee gets B-4, a number nobody has had before.',
      code: 'service.book("Lee", 2, 1, FRIDAY);',
      add: ['b4'],
      update: { counter: { lines: ['value 4'] } },
      badges: { b4: 'a brand-new ID' },
      signals: [
        { path: ['service', 'counter'], label: 'nextId()' },
        { path: ['counter', 'service'], label: '"B-4"', back: true, wave: 1 },
      ],
    },
    {
      caption: 'Had the ID been size() + 1, Lee would have been B-3, and saving under B-3 would have replaced Priya. Counting from the size breaks at the first delete.',
      code: '"B-" + (bookings.size() + 1)   // would be "B-3"',
      focus: ['b3'],
      badges: { b3: 'size() + 1 would give B-3' },
    },
  ],
};

/** Step 4: two tills share a counter that is a plain long. */
const duplicateIdTimeline: ThreadTimelinePreset = {
  title: 'Two tills, one plain counter',
  threads: [
    { id: 'till1', label: 'Till 1' },
    { id: 'till2', label: 'Till 2' },
  ],
  shared: [
    { id: 'lastId', label: 'lastId', value: '3' },
    { id: 'slot', label: 'map["B-4"]', value: 'none' },
  ],
  steps: [
    { thread: 'till1', action: 'read lastId → 3', caption: 'With a plain long, lastId++ is three steps. Till 1 starts nextId() and reads the counter: 3.' },
    { thread: 'till2', action: 'read lastId → 3', caption: 'Before Till 1 writes anything, Till 2 starts nextId() and reads the same 3.' },
    { thread: 'till1', action: '3 + 1 = 4', caption: 'Till 1 adds one.' },
    { thread: 'till1', action: 'write 4', shared: { lastId: '4' }, caption: 'Till 1 writes 4 and builds booking B-4 for Maya.' },
    { thread: 'till2', action: '3 + 1 = 4', caption: 'Till 2 adds one to the 3 it read, not to the 4 that Till 1 wrote.' },
    { thread: 'till2', action: 'write 4', shared: { lastId: '4' }, note: 'same ID twice', caption: 'Till 2 writes 4 as well and builds B-4 for Lee. Two calls to nextId(), one number.' },
    { thread: 'till1', action: 'save B-4 (Maya)', shared: { slot: 'Maya' }, caption: 'Till 1 saves Maya under B-4.' },
    {
      thread: 'till2',
      action: 'save B-4 (Lee)',
      shared: { slot: 'Lee' },
      note: 'Maya lost',
      caption: 'Till 2 saves Lee under the same key, and the map replaces Maya. With an AtomicLong, incrementAndGet() does all three steps as one, and the tills would get B-4 and B-5.',
    },
  ],
};

const EXAMPLE_ORDER = ['BookingRepository.java', 'InMemoryBookingRepository.java', 'BookingService.java', 'EveningReport.java', 'Booking.java', 'Main.java'];
const SNAPSHOT_ORDER = [
  'BookingService.java',
  'EveningReport.java',
  'BookingRepository.java',
  'InMemoryBookingRepository.java',
  'TillBookingRepository.java',
  'Booking.java',
  'TillDatabase.java',
  'Main.java',
  'BookingServiceTest.java',
  'TillBookingRepositoryTest.java',
];

const before = unitFiles(`${U}/before`, { order: SNAPSHOT_ORDER });
const beforeChanged = unitFiles(`${U}/before-changed`, { order: SNAPSHOT_ORDER });
const after = unitFiles(`${U}/after`, { order: SNAPSHOT_ORDER });
const afterChanged = unitFiles(`${U}/after-changed`, { order: SNAPSHOT_ORDER });

export const repositoriesLesson: StandardLesson = {
  id: 'repositories',
  module: 'm8',
  order: 2,
  number: '8.2',
  title: 'Repositories with in-memory storage',
  idea: 'A repository stores and finds one kind of domain object behind an interface in the domain’s own words, so the rest of the code never sees whether the objects live in a map or a database, and IDs come from a counter that never repeats.',
  minutes: 13,
  prerequisites: ['layers', 'generics', 'collections'],
  outcomes: [
    'Design a repository interface for a domain object, with lookups that return Optional and lists that come back as copies.',
    'Implement it with a map, and hand out IDs that never repeat, even after deletes and with several threads.',
    'Swap the storage without editing the services that use it, and explain why that matters in an interview.',
  ],
  analogy: {
    title: 'A warehouse clerk',
    body: 'In a big warehouse you don’t walk the shelves yourself. You hand a slip to the clerk at the counter, "one box of oat milk", and the clerk fetches it. You never learn which aisle it was in, and when the warehouse moves everything to a new building, your slip still works.\n\nA repository is that clerk. Services ask it for bookings in plain café words, and only the repository knows the aisles: a map today, the till’s database tomorrow.',
  },
  pain: {
    story:
      "Daily Grind's `BookingService` keeps every booking in a `HashMap` of its own, and the evening report reads that same map through a getter. IDs come from the map's size. On Friday, Maya cancels and Lee books her table late.",
    code: unitFiles(`${U}/pain`, { order: ['BookingService.java', 'EveningReport.java', 'Booking.java', 'Main.java'] }),
    changeRequest: '"Bookings must survive a restart: keep them in the till\'s database, which the café already runs."',
    hurts: [
      'Run it: Priya’s booking is gone. IDs come from `bookings.size() + 1`, so once Maya cancelled, Lee got B-3 and replaced Priya.',
      '`EveningReport` reads the service’s own map through `bookings()`, so two classes depend on how bookings happen to be stored, and either one can change them.',
      'Moving to the till’s database means rewriting every loop over the map, in both classes.',
    ],
  },
  steps: [
    {
      title: 'Put storage behind one interface',
      md: 'A [[repository]] stores and finds domain objects for you, like a collection that remembers. Its interface speaks the café’s language, save a booking, find one by ID, list an evening, and says nothing about maps, rows or files. `BookingService` and `EveningReport` both hold a `BookingRepository`, so neither knows, or cares, where bookings live.',
      diagram: { kind: 'uml', diagram: repositoryDiagram, stage: 0, caption: 'Two clients, one interface, and one implementation behind it.', title: 'The booking repository' },
    },
    {
      title: 'Back it with a map',
      md: 'In an interview, and in most tests, the implementation is an [[in-memory-repository|in-memory repository]]: a `Map` from ID to booking. Lookups that may find nothing return an [[Optional]], and lists come back as copies the caller cannot use to change the map. A `ConcurrentHashMap` keeps the map safe when two tills save at once.',
      diagram: {
        kind: 'code',
        files: unitFiles(`${U}/example`, { only: ['InMemoryBookingRepository.java'] }),
        runnable: false,
        caption: 'A map from ID to booking, with a counter beside it.',
      },
    },
    {
      title: 'Hand out IDs that never repeat',
      md: 'The repository also hands out IDs, the way a database sequence does. An [[id-generator|ID generator]] must never give out the same number twice, even after a delete, so it counts up on its own and never looks at how many bookings are left. Step through a cancellation and a late booking.',
      diagram: { kind: 'visualizer', id: 'object-scene', preset: idScene, caption: 'Book, cancel, book again: the counter only moves forward.' },
    },
    {
      title: 'Keep IDs unique when two tills ask at once',
      md: '`lastId++` on a plain `long` looks like one step, but it is three: read, add, write. Two tills on different [[thread|threads]] can both read 3 and both write 4, a [[race-condition|race condition]] that gives two bookings the same ID. An [[atomic-variable|AtomicLong]] does all three steps as one, so every call gets its own number.',
      diagram: { kind: 'visualizer', id: 'thread-interleaving', preset: duplicateIdTimeline, caption: 'Two tills call nextId() on a counter that is a plain long.' },
      callout: {
        tone: 'intuition',
        md: 'Module 9 takes races apart in [race conditions](/learn/m9/race-conditions). For a repository, one rule covers it: count with an `AtomicLong`, keep the map concurrent, and never build an ID from `size()`.',
      },
    },
    {
      title: 'Swap the storage, keep the service',
      md: 'Because the service only knows the interface, the storage can change under it. `TillBookingRepository` keeps bookings as text rows in the till’s database and takes its IDs from the database’s own sequence, and the service, the report and their tests never notice. Tests keep using the in-memory version, which makes a repository the first [[test-double|test double]] most designs need.',
      diagram: { kind: 'uml', diagram: repositoryDiagram, stage: 1, caption: 'A second implementation plugs in beside the first. Nothing above the interface changes.', title: 'Two implementations of one repository' },
    },
  ],
  example: {
    intro:
      'Six files: the `BookingRepository` interface, its in-memory implementation, the service and the report that use it, the `Booking` record and a driver. Turn on line notes for the reasoning behind each line.',
    files: unitFiles(`${U}/example`, { order: EXAMPLE_ORDER }),
    mainClass: 'dailygrind.bookings.Main',
    lineNotes: {
      'dailygrind/bookings/BookingRepository.java:10': 'IDs come from the storage, like a database sequence: unique, and never reused.',
      'dailygrind/bookings/BookingRepository.java:13': 'save both adds and updates, as Map.put does. Callers never have to ask which.',
      'dailygrind/bookings/BookingRepository.java:15': 'Optional says in the signature that the booking may not exist, so no caller forgets the check.',
      'dailygrind/bookings/BookingRepository.java:18': 'A query in the café’s words: one evening. Add queries as use cases need them, not before.',
      'dailygrind/bookings/BookingRepository.java:21': 'delete reports whether there was anything to delete; what that means is the service’s call.',
      'dailygrind/bookings/InMemoryBookingRepository.java:14': 'A ConcurrentHashMap: two tills can save at once without corrupting the map.',
      'dailygrind/bookings/InMemoryBookingRepository.java:15': 'The counter lives with the storage and only ever counts up.',
      'dailygrind/bookings/InMemoryBookingRepository.java:19': 'incrementAndGet() reads, adds and writes as one step, so no two calls get the same number.',
      'dailygrind/bookings/InMemoryBookingRepository.java:24': 'Fail fast: a null booking is a bug in the caller, caught here rather than later.',
      'dailygrind/bookings/InMemoryBookingRepository.java:30': 'get returns null for a missing key; Optional.ofNullable turns that into an honest empty.',
      'dailygrind/bookings/InMemoryBookingRepository.java:37': 'A ConcurrentHashMap has no order, so the query sorts. The output is the same on every run.',
      'dailygrind/bookings/InMemoryBookingRepository.java:38': 'toList() returns an unmodifiable list: callers get a snapshot, not a door into the map.',
      'dailygrind/bookings/BookingService.java:8': 'The service holds the interface, so it works the same over a map, the till’s database or a test fake.',
      'dailygrind/bookings/BookingService.java:15': 'The service asks in café words; how to answer is the repository’s business.',
      'dailygrind/bookings/BookingService.java:25': 'What a missing booking means is a business decision, so the service turns false into an exception.',
      'dailygrind/bookings/EveningReport.java:16': 'The report reads through the same interface. It never touches the service or the map.',
      'dailygrind/bookings/Main.java:10': 'Main picks the storage. Swapping it is this one line.',
      'dailygrind/bookings/Main.java:17': 'Lee gets B-4. B-1 was cancelled, but its number is never handed out again.',
    },
    output: unitOutput(`${U}/example`),
    notes: [
      {
        tone: 'javaNote',
        md: 'To keep each file short, this lesson puts everything in one package. In a full solution the interface and both implementations go in the `repository` package from lesson 8.1. `Stream.toList()` needs Java 16 or later; on older Java, use `collect(Collectors.toUnmodifiableList())`.',
      },
    ],
  },
  beforeAfter: {
    intro:
      'Here is the booking code written both ways, each with its test: the service that owns a map and shares it, and the version with a repository. Then the bookings move to the till’s database in each.',
    changeRequest: '"Bookings must survive a restart: keep them in the till\'s database, which the café already runs."',
    before,
    beforeChanged,
    after,
    afterChanged,
    filesTouched: { before: countTouched(before, beforeChanged), after: countTouched(after, afterChanged) },
    summary:
      'Before, the till’s database reaches every class that touched the map: the service, the report, `Main` and the test all change, and both classes now parse text rows. After, one new class, `TillBookingRepository`, implements the same interface; `Main` changes one line, and the service, the report and their test stay exactly as they were.',
  },
  exerciseId: 'repositories-safe-ids',
  visualizerIds: ['object-scene'],
  tryIt:
    'Customers order drinks ahead in the app, and `InMemoryPreOrderRepository` stores them. It is half written, and the half that exists builds IDs from the map’s size. Finish it with IDs that never repeat, a concurrent map, `Optional` lookups and read-only lists. The animation replays the counter through a cancellation.',
  whenToUse: {
    useWhen: [
      'Objects must be stored and found again, by ID or by a query.',
      'Several classes need the same data, and none of them should own the storage.',
      'Tests should run without a database, or the storage may change later.',
    ],
    avoidWhen: [
      'A value used inside one method, such as a running total.',
      'A fixed set known at startup that never changes, such as cup sizes: an enum or a constant is clearer.',
      'A map that one class uses privately, where an interface would add a file and hide nothing.',
    ],
    costs: [
      'An interface and at least one implementation to write and keep in step.',
      'Every new query adds a method to the interface, and the list can grow long.',
      'A repository can hide cost: a harmless-looking query may scan every row.',
    ],
    alternatives: [
      'A private `Map` field inside the one class that needs the data.',
      'A generic `Repository<T, ID>` for entities with the same simple needs, as the [generics lesson](/learn/m1/generics) builds.',
      'A data access object shaped around database tables rather than domain objects, common in older codebases.',
    ],
    comparison: {
      caption: 'Three ways to store bookings, compared on who knows the storage.',
      columns: ['Approach', 'Who knows the storage', 'Swapping the storage', 'Testing'],
      rows: [
        ['A map field in each service', 'Every class that touches the map', 'Edit every one of them', 'Only through the whole service'],
        ['A repository interface', 'One implementation class', 'Add a class, change one line of wiring', 'Hand the service an in-memory repository'],
        ['A generic Repository<T, ID>', 'One class for every entity', 'One new class for all entities', 'Easy, until queries need their own methods'],
      ],
    },
  },
  inTheJdk: [
    {
      api: '`java.util.concurrent.ConcurrentHashMap`',
      explanation: 'The storage under most in-memory repositories, part of the Java Development Kit (JDK) since Java 5. It takes reads and writes from many threads at once, and `merge`, `compute` and `putIfAbsent` make a check-and-update one atomic call.',
    },
    {
      api: '`java.util.concurrent.atomic.AtomicLong`',
      explanation: '`incrementAndGet()` is the JDK’s thread-safe counter, the in-memory stand-in for a database sequence.',
    },
    {
      api: '`java.util.UUID.randomUUID()`',
      explanation: 'IDs that need no counter at all: random 128-bit values, safe to create on many machines at once, at the price of long IDs with no order.',
    },
    {
      api: "Spring Data's `CrudRepository<T, ID>`",
      explanation: 'A widely used open-source library that declares repositories as interfaces with `save`, `findById` returning `Optional`, and `deleteById`, and generates the implementation for you.',
    },
  ],
  interview: {
    whenToMention:
      'As soon as your design has objects that must be stored and found again: bookings, orders, parking tickets. Say that services talk to a repository interface, and that you will back it with an in-memory map for now.',
    sayItLikeThis: [
      "I'll put storage behind a `BookingRepository` with `save`, `findById` and `findByDate`, and implement it with a `ConcurrentHashMap` for now.",
      'IDs come from an `AtomicLong` inside the repository, so they are unique even with several tills, and a deleted ID never comes back.',
      "If we need a database later, it's one new class implementing the same interface. The services don't change.",
    ],
    followUps: [
      {
        q: 'Why not let the service use a Map directly?',
        a: 'Then storage details spread into every class that reads bookings, and swapping or faking the storage means editing all of them. The interface keeps those details in one class.',
      },
      {
        q: 'How would you generate IDs in a real system?',
        a: 'With one database, a sequence or an identity column. When many machines create IDs without talking to each other, a universally unique identifier (UUID), at the cost of long IDs with no order. In memory, an AtomicLong does the sequence’s job.',
      },
      {
        q: 'Is your in-memory repository thread-safe?',
        a: 'Each call is: the map is a ConcurrentHashMap and the counter an AtomicLong. A sequence of calls is not, so a check-then-save such as "is this table free, then book it" still needs a lock or an atomic operation.',
      },
    ],
    redFlags: [
      'Services that loop over a shared `HashMap` instead of asking a repository.',
      'IDs built from `size() + 1`, or from a plain `int` counter that several threads share.',
      'A repository that returns its live map, returns `null` for a missing object, or checks business rules.',
      'One repository interface with dozens of query methods nobody calls.',
    ],
  },
  mistakes: [
    'Building IDs from `size() + 1`. The first delete brings an old ID back, and the next save silently replaces a live object.',
    'Returning the internal map or list, so callers can change the stored data without the repository knowing.',
    'Putting business rules in the repository, such as rejecting large parties. A repository stores and finds; rules live in the model or the service.',
    'Returning `null` for a missing object instead of an `Optional`, and leaving every caller to remember the check.',
    'Treating the repository as thread-safe end to end. Each call is safe, but a check in one call and a save in the next can still race.',
  ],
  quiz: [
    {
      kind: 'predictOutput',
      id: 'repo-q1',
      prompt: 'Two maps get the same three bookings and one cancellation. The first builds IDs from its size, the second from an `AtomicLong`. What does the program print?',
      snippetId: 'repositories-reused-id',
      distractors: ['{B-2=Sam, B-3=Lee}\n{B-2=Sam, B-3=Lee}', '{B-2=Sam, B-2=Lee}\n{B-2=Sam, B-3=Lee}', '{B-2=Lee}\n{B-2=Lee}'],
      distractorWhy: [
        'After the remove, the first map holds one entry, so `size() + 1` is 2 again, not 3.',
        'A map holds each key once. Putting Lee under B-2 replaces Sam instead of adding a second B-2.',
        'The counter never looks at the size: after 1 and 2 it hands out 3, so Lee gets B-3 and Sam stays.',
      ],
      why: 'Counting from the size reuses B-2 once B-1 is gone, and the `put` silently replaces Sam. The `AtomicLong` only counts up, so Lee gets B-3 and both bookings survive.',
    },
    {
      kind: 'single',
      id: 'repo-q2',
      prompt: 'Why does `findById` return `Optional<Booking>` instead of `Booking`?',
      options: [
        {
          text: 'A booking may not exist, and the return type says so, so every caller has to handle the empty case',
          correct: true,
          why: 'With a plain `Booking`, a missing one comes back as `null`, and the first caller that forgets to check crashes somewhere far from the cause.',
        },
        { text: '`Optional` is faster than returning `null`', correct: false, why: 'If anything it is slightly slower. The point is an honest signature, not speed.' },
        { text: '`Optional` makes the repository thread-safe', correct: false, why: '`Optional` is just a box around a value. The map and the counter decide thread safety.' },
        { text: 'Records cannot be `null`', correct: false, why: 'Any reference, a record included, can be `null`. `Optional` exists to stop nulls being handed around.' },
      ],
    },
    {
      kind: 'multi',
      id: 'repo-q3',
      prompt: 'Which of these methods belong on `BookingRepository`?',
      options: [
        { text: '`Optional<Booking> findById(String id)`', correct: true, why: 'Finding by ID is the most basic job a repository has.' },
        { text: '`List<Booking> findByDate(LocalDate date)`', correct: true, why: 'A query in the domain’s words, needed by the report and by the booking rule.' },
        { text: '`String nextId()`', correct: true, why: 'Handing out IDs belongs with the storage, the way a database sequence does.' },
        { text: '`long depositCents(Booking booking)`', correct: false, why: 'A business rule. It belongs in a strategy or the model, not in storage.' },
        { text: '`String confirmationText(Booking booking)`', correct: false, why: 'Wording is the driver’s job. A repository stores and finds, nothing else.' },
      ],
    },
    {
      kind: 'spotLines',
      id: 'repo-q4',
      prompt: 'This repository works in the demo, but four lines will bite. Click each one.',
      file: unitFile(`${U}/quiz-spot`, 'InMemoryBookingRepository.java'),
      answerLines: [11, 15, 22, 26],
      why: {
        11: '`size() + 1` reuses an ID as soon as anything is deleted, and the next save replaces a live booking.',
        15: 'A business rule hiding in storage. The limit belongs in the model or the service, where it is tested and easy to find.',
        22: 'Returns `null` for a missing booking. Return `Optional.ofNullable(...)`, so the signature tells callers to check.',
        26: 'Hands out the live map, so any caller can add, remove or clear bookings behind the repository’s back. Return a copy.',
      },
    },
    {
      kind: 'single',
      id: 'repo-q5',
      prompt: 'The interviewer says bookings will move to a real database later. With the repository in place, what changes then?',
      options: [
        {
          text: 'A new class implements `BookingRepository` with database calls, and the one line in `Main` that picks the storage changes',
          correct: true,
          why: 'The service and the report only know the interface, so a storage change stays at the edge.',
        },
        { text: 'Every service method gains database code', correct: false, why: 'That is the before version: storage spread across every class that touched it.' },
        { text: '`Booking` gains a `save()` method that writes itself to the database', correct: false, why: 'Then the model depends on storage, and every test of a booking drags the database along.' },
        { text: 'Nothing: in-memory storage is fine in production', correct: false, why: 'In-memory bookings vanish when the program stops, which is exactly what the café asked to fix.' },
      ],
    },
  ],
  takeaways: [
    'A repository is a collection-like interface for one kind of domain object: save, find by ID, query and delete, in the domain’s own words.',
    'Back it with a map for interviews and tests, return `Optional` for lookups and unmodifiable copies for lists.',
    'Hand out IDs from a counter that only goes up, such as an `AtomicLong`, never from `size()`; then the storage can be swapped without touching the services.',
  ],
  deeper: [
    {
      title: 'a generic repository',
      blocks: [
        {
          kind: 'prose',
          md: 'When several entities need the same plain operations, one `Repository<T, ID>` interface with an `InMemoryRepository<T, ID>` implementation saves writing the same map code twice, as the generics lesson shows. Queries are where it stops fitting: `findByDate` makes sense only for bookings, so it goes in a `BookingRepository` that extends the generic one. Start specific in an interview, and generalize only when the second entity arrives.',
        },
      ],
    },
    {
      title: 'thread safety',
      blocks: [
        {
          kind: 'prose',
          md: 'The repository makes each call [[thread-safe]], but `BookingService.book` makes two: it asks whether the table is taken, then saves. Two tills booking the same table at the same moment can both pass the check, a [[compound-action|compound action]] that needs one atomic step. Either guard `book` with a lock, or let the store do check-and-save at once, for example `putIfAbsent` on a map keyed by table and date; Module 9 covers both.',
        },
      ],
    },
    {
      title: 'Optional, toList and the classic form',
      blocks: [
        {
          kind: 'prose',
          md: '`Optional` arrived in Java 8; before that, a lookup returned `null` and its Javadoc warned callers to check. `Stream.toList()` arrived in Java 16; on Java 10 to 15, `collect(Collectors.toUnmodifiableList())` does the same, and before that, `Collections.unmodifiableList(new ArrayList<>(...))` wraps a copy.',
        },
        {
          kind: 'callout',
          tone: 'simplification',
          md: '`TillDatabase` keeps its rows in memory so the examples run anywhere. A real database would also bring connections, transactions and failures to handle, which this lesson leaves out.',
        },
      ],
    },
  ],
  flashcards: [
    { front: 'What is a repository?', back: 'An object that stores and finds one kind of domain object, behind an interface in the domain’s own words, so callers never see how the objects are kept.' },
    { front: 'Why not build an ID from map.size() + 1?', back: 'After a delete the size shrinks, so an old ID comes back and the next save replaces a live object.' },
    { front: 'How do you make nextId() safe for several threads?', back: 'Count with an AtomicLong and call incrementAndGet(), which reads, adds and writes as one step. A synchronized method also works.' },
    { front: 'What should findById return?', back: 'An Optional, empty when nothing has that ID, so every caller has to handle the missing case.' },
    { front: 'Why do a repository’s list methods return copies?', back: 'So callers cannot change the stored data behind the repository’s back.' },
    { front: 'Why keep an in-memory repository when production uses a database?', back: 'Tests and demos use it as a fast fake, and the services cannot tell the difference.' },
    { front: 'Which map suits an in-memory repository shared by threads?', back: 'ConcurrentHashMap, which allows safe reads and writes from many threads at once.' },
  ],
  glossaryTerms: [
    'repository',
    'in-memory-repository',
    'id-generator',
    'optional',
    'atomic-variable',
    'concurrent-hash-map',
    'compound-action',
    'race-condition',
    'thread',
    'thread-safe',
    'test-double',
    'domain-model',
    'interface',
    'fail-fast',
    'layer',
  ],
  related: ['layers', 'service-layer', 'dip', 'generics', 'atomics-cas', 'concurrent-collections'],
};

export default repositoriesLesson;
