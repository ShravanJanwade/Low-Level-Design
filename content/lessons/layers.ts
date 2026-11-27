import type { DependencyGraphPreset, SequenceSpec, StandardLesson, UmlDiagram } from '../types';
import { countTouched, unitFile, unitFiles, unitOutput } from '../java';

const U = 'lessons/lesson-8-1-layers';

/** The layered booking app: every arrow points down, toward Booking and Table. */
const layersDiagram: UmlDiagram = {
  classes: [
    {
      id: 'main',
      name: 'Main',
      kind: 'class',
      x: 40,
      y: 2,
      fields: [],
      methods: [{ visibility: '+', name: 'main', params: 'args: String[]', returns: 'void', isStatic: true }],
    },
    {
      id: 'service',
      name: 'BookingService',
      kind: 'class',
      x: 36,
      y: 15,
      fields: [],
      methods: [{ visibility: '+', name: 'book', params: 'customer, partySize', returns: 'Booking' }],
    },
    { id: 'exception', name: 'NoTableFreeException', kind: 'class', x: 84, y: 16, fields: [], methods: [] },
    {
      id: 'repo',
      name: 'BookingRepository',
      kind: 'interface',
      x: 2,
      y: 31,
      fields: [],
      methods: [
        { visibility: '+', name: 'nextId', params: '', returns: 'String', isAbstract: true },
        { visibility: '+', name: 'save', params: 'booking: Booking', returns: 'void', isAbstract: true },
        { visibility: '+', name: 'findAll', params: '', returns: 'List<Booking>', isAbstract: true },
      ],
    },
    {
      id: 'policy',
      name: 'DepositPolicy',
      kind: 'interface',
      x: 74,
      y: 30,
      fields: [],
      methods: [{ visibility: '+', name: 'depositCents', params: 'partySize: int', returns: 'long', isAbstract: true }],
    },
    {
      id: 'inmem',
      name: 'InMemoryBookingRepository',
      kind: 'class',
      x: 2,
      y: 50,
      fields: [],
      methods: [
        { visibility: '+', name: 'nextId', params: '', returns: 'String' },
        { visibility: '+', name: 'save', params: 'booking: Booking', returns: 'void' },
        { visibility: '+', name: 'findAll', params: '', returns: 'List<Booking>' },
      ],
    },
    {
      id: 'large',
      name: 'LargePartyDeposit',
      kind: 'class',
      x: 74,
      y: 46,
      fields: [],
      methods: [{ visibility: '+', name: 'depositCents', params: 'partySize: int', returns: 'long' }],
    },
    {
      id: 'booking',
      name: 'Booking',
      kind: 'record',
      x: 35,
      y: 46,
      fields: [
        { visibility: '-', name: 'id', type: 'String', isFinal: true },
        { visibility: '-', name: 'customer', type: 'String', isFinal: true },
        { visibility: '-', name: 'partySize', type: 'int', isFinal: true },
        { visibility: '-', name: 'tableNumber', type: 'int', isFinal: true },
        { visibility: '-', name: 'depositCents', type: 'long', isFinal: true },
      ],
      methods: [],
    },
    {
      id: 'table',
      name: 'Table',
      kind: 'record',
      x: 60,
      y: 68,
      fields: [
        { visibility: '-', name: 'number', type: 'int', isFinal: true },
        { visibility: '-', name: 'seats', type: 'int', isFinal: true },
      ],
      methods: [{ visibility: '+', name: 'fits', params: 'partySize: int', returns: 'boolean' }],
    },
  ],
  relations: [
    { id: 'm-service', from: 'main', to: 'service', kind: 'dependency', label: 'calls' },
    { id: 's-repo', from: 'service', to: 'repo', kind: 'association', navigable: true, label: 'bookings', toMultiplicity: '1' },
    { id: 's-policy', from: 'service', to: 'policy', kind: 'association', navigable: true, label: 'deposits', toMultiplicity: '1' },
    { id: 's-exception', from: 'service', to: 'exception', kind: 'dependency', label: 'throws' },
    { id: 's-booking', from: 'service', to: 'booking', kind: 'dependency', label: 'creates' },
    { id: 's-table', from: 'service', to: 'table', kind: 'association', navigable: true, label: 'tables', toMultiplicity: '*' },
    { id: 'r-inmem', from: 'inmem', to: 'repo', kind: 'realization' },
    { id: 'r-large', from: 'large', to: 'policy', kind: 'realization' },
    { id: 'repo-booking', from: 'repo', to: 'booking', kind: 'dependency' },
  ],
  stages: [
    { caption: 'The model sits at the bottom and uses nothing from the app.', add: ['booking', 'table'], focus: ['booking', 'table'] },
    {
      caption: 'Repositories and strategies sit on the model: interfaces, each with one implementation.',
      add: ['repo', 'inmem', 'policy', 'large', 'r-inmem', 'r-large', 'repo-booking'],
      focus: ['repo', 'policy'],
    },
    {
      caption: 'The service sits on top of them and throws the exception when no table is free.',
      add: ['service', 'exception', 's-repo', 's-policy', 's-exception', 's-booking', 's-table'],
      focus: ['service'],
    },
    { caption: 'Main, the driver, sits above everything and calls the service.', add: ['main', 'm-service'], focus: ['main'] },
  ],
};

/** One booking from the driver down through the layers and back. */
const bookingSequence: SequenceSpec = {
  participants: [
    { id: 'main', label: 'main: Main' },
    { id: 'service', label: 'service: BookingService' },
    { id: 'bookings', label: 'bookings: InMemoryBookingRepository' },
    { id: 'deposits', label: 'deposits: LargePartyDeposit' },
    { id: 'booking', label: 'booking: Booking' },
  ],
  messages: [
    { from: 'main', to: 'service', label: 'book("Sam", 6)', kind: 'sync', caption: 'Main, the driver, asks the service to book a table for a party of six. It knows nothing about tables or deposits.' },
    { from: 'service', to: 'bookings', label: 'findAll()', kind: 'sync', caption: 'The service asks the repository which tables are already taken.' },
    { from: 'bookings', to: 'service', label: '[B-1]', kind: 'return', caption: "Maya's booking holds table 1. The service asks each table whether six fit and picks the smallest free one: table 3." },
    { from: 'service', to: 'deposits', label: 'depositCents(6)', kind: 'sync', caption: 'The service asks the strategy what a party of six pays. The rule is not written in the service.' },
    { from: 'deposits', to: 'service', label: '3000', kind: 'return', caption: 'Six guests at 5.00 each: 3000 cents.' },
    { from: 'service', to: 'bookings', label: 'nextId()', kind: 'sync', caption: 'The repository hands out the next ID, the way a database sequence would.' },
    { from: 'bookings', to: 'service', label: '"B-2"', kind: 'return', caption: 'The second booking of the evening.' },
    { from: 'service', to: 'booking', label: 'new Booking("B-2", ...)', kind: 'create', caption: 'The service builds the booking, and the record checks its own fields.' },
    { from: 'service', to: 'bookings', label: 'save(booking)', kind: 'sync', caption: 'The repository stores it. The service never sees the map.' },
    { from: 'bookings', to: 'service', label: '', kind: 'return', caption: 'save returns nothing.' },
    { from: 'service', to: 'main', label: 'booking', kind: 'return', caption: 'The booking goes back up to Main, which decides how to print it. Calls went down; only values came back up.' },
  ],
};

const EXAMPLE_ORDER = [
  'Main.java',
  'BookingService.java',
  'BookingRepository.java',
  'InMemoryBookingRepository.java',
  'DepositPolicy.java',
  'LargePartyDeposit.java',
  'Booking.java',
  'Table.java',
  'NoTableFreeException.java',
  'LayerRulesTest.java',
];

/** The order sets the rows in each column of the graph, so the long names never share a row. */
const GRAPH_ORDER = [
  'Main.java',
  'BookingService.java',
  'LargePartyDeposit.java',
  'InMemoryBookingRepository.java',
  'NoTableFreeException.java',
  'BookingRepository.java',
  'DepositPolicy.java',
  'Table.java',
  'Booking.java',
  'WebBookingPage.java',
];

/** The booking code as one desk, as layers, and as layers with the website added (tests left out). */
const layerGraph: DependencyGraphPreset = {
  title: 'Dependencies in the booking code',
  versions: [
    {
      label: 'One desk does it all',
      caption: 'BookingDesk stores, decides and prints. There is nothing to see between the layers, because there are no layers.',
      files: unitFiles(`${U}/pain`, { order: ['BookingDesk.java', 'Booking.java', 'Main.java'] }),
    },
    {
      label: 'Layered',
      caption: 'Main on the left, the service next, then the interfaces and the exception, with Booking at the far right. Every arrow points right.',
      files: unitFiles(`${U}/after`, { order: GRAPH_ORDER, tests: 'exclude' }),
    },
    {
      label: 'Layered, plus the website',
      caption: 'WebBookingPage joins on the left with one arrow into BookingService. No other arrow changed.',
      files: unitFiles(`${U}/after-changed`, { order: GRAPH_ORDER, tests: 'exclude' }),
    },
  ],
};

const SNAPSHOT_ORDER = [
  'BookingDesk.java',
  ...EXAMPLE_ORDER.filter((f) => f !== 'LayerRulesTest.java'),
  'WebBookingPage.java',
  'BookingDeskTest.java',
  'BookingServiceTest.java',
  'WebBookingPageTest.java',
  'LayerRulesTest.java',
];

const before = unitFiles(`${U}/before`, { order: SNAPSHOT_ORDER });
const beforeChanged = unitFiles(`${U}/before-changed`, { order: SNAPSHOT_ORDER });
const after = unitFiles(`${U}/after`, { order: SNAPSHOT_ORDER });
const afterChanged = unitFiles(`${U}/after-changed`, { order: SNAPSHOT_ORDER });

export const layersLesson: StandardLesson = {
  id: 'layers',
  module: 'm8',
  order: 1,
  number: '8.1',
  title: 'Layers for interview code',
  idea: 'Interview code reads best in a few layers, each with one kind of job: a driver on top, a service under it, repositories and strategies under that, and the model at the bottom, with every dependency pointing down.',
  minutes: 13,
  prerequisites: ['packages', 'dip', 'dependency-injection'],
  outcomes: [
    'Sort the classes of a solution into model, repository, strategy, service, exception and driver.',
    'Keep every dependency pointing toward the model, and spot one that points the wrong way.',
    'Check the layers with an architecture test, and explain the layout to an interviewer in two sentences.',
  ],
  analogy: {
    title: 'Departments with clear reporting lines',
    body: "In a well-run company, each department does one kind of work: the front desk talks to customers, the planners decide, the warehouse stores. Requests flow down the reporting line and results come back up. The warehouse never phones a customer, and the front desk never walks the shelves.\n\nLayers are those departments for your code. The driver talks to the outside world, the service plans each request, repositories store, and the model holds the facts everyone works from.",
  },
  pain: {
    story:
      'Daily Grind now takes bookings for its three upstairs tables. The code was written in one sitting, the way it often is in an interview: `BookingDesk` keeps the tables and the bookings, picks a free table, works out the deposit and prints the result. It works, and `Main` books three parties.',
    code: unitFiles(`${U}/pain`, { order: ['BookingDesk.java', 'Booking.java', 'Main.java'] }),
    changeRequest: '"The café\'s website will take bookings too. The page needs the booking itself, its table and its reference, so it can word its own answer."',
    hurts: [
      '`book()` prints its answer and returns nothing, so the website cannot get the booking back without editing `BookingDesk`.',
      'Storage, the table rule, the deposit rule and the wording all share one method, so a change of any kind edits the same lines.',
      'The only way to test the deposit is to capture `System.out` and compare text, as the desk’s test has to.',
    ],
  },
  steps: [
    {
      title: 'Sort the code by the kind of job it does',
      md: 'Read `BookingDesk` again and label each line: storing bookings, a business rule, a rule that varies, a failure, printing. Each label is a kind of job, and a [[layered-architecture|layered architecture]] gives each kind its own [[layer]]. For interview code, six are enough, and each becomes a package.',
      diagram: {
        kind: 'table',
        columns: ['Layer', 'Package', 'What lives there', 'In the booking app'],
        rows: [
          ['Driver', 'dailygrind.bookings', 'Main, which wires the objects together and prints; later, a web page', 'Main'],
          ['Service', '.service', 'One class per group of use cases; it calls the others in order', 'BookingService'],
          ['Repository', '.repository', 'Interfaces that store and find objects, with their implementations', 'BookingRepository, InMemoryBookingRepository'],
          ['Strategy', '.strategy', 'Rules that vary, each behind an interface', 'DepositPolicy, LargePartyDeposit'],
          ['Model', '.model', 'The business data and the rules that are always true about it', 'Booking, Table'],
          ['Exception', '.exception', 'The failures your domain can name', 'NoTableFreeException'],
        ],
        caption: 'The six layers of interview code, with the classes the booking app puts in each.',
      },
    },
    {
      title: 'Point every arrow toward the model',
      md: 'The layers are stacked: a class may use the layers below it, never the ones above. `Main` uses `BookingService`; the service uses `BookingRepository`, `DepositPolicy` and the model; the repository and the strategy use only the model. The model, `Booking` and `Table`, uses nothing from the app, so it never changes when storage, rules or printing do.',
      diagram: {
        kind: 'uml',
        diagram: layersDiagram,
        stage: 3,
        caption: 'Every arrow points down toward Booking and Table. The service holds interfaces, so it never names the in-memory storage or the large-party rule.',
        title: 'The booking app in layers',
      },
      callout: {
        tone: 'intuition',
        md: 'The [[driver]] is the one exception to "only look down": it creates the concrete classes and hands them in, which makes `Main` the [[composition-root|composition root]]. Nothing depends on the driver, so it can change freely.',
      },
    },
    {
      title: 'See the arrows in the real code',
      md: 'The [[dependency-graph|dependency graph]] below is drawn from the code itself: an arrow means one class names another. Users sit on the left and what they use on the right, so in a layered design every arrow points right. Switch versions: the desk is one box, the layered app reads left to right, and the website joins on the left without changing a single arrow.',
      diagram: { kind: 'visualizer', id: 'dependency-graph', preset: layerGraph, caption: 'Switch versions, and hover a class to light up its arrows.' },
    },
    {
      title: 'Follow one booking through the layers',
      md: 'Calls go down the layers and values come back up. `Main` asks the service to book; the service asks the repository which tables are taken, asks the strategy for the deposit, builds the `Booking` and saves it. Nothing below `Main` prints, so the same calls serve a test, a website or an interviewer’s own driver.',
      diagram: { kind: 'sequence', spec: bookingSequence, caption: 'One booking from the driver down to the repository and back.', title: 'Sequence of one booking through the layers' },
    },
    {
      title: 'Let a test guard the arrows',
      md: 'Arrows drift. A tired developer adds one handy import, and the model now knows the service. An [[architecture-test|architecture test]] stops that: [[ArchUnit]] reads the compiled classes and fails, naming the exact call, when a dependency breaks a rule. The test below states the whole layout in one statement.',
      diagram: {
        kind: 'code',
        files: unitFiles(`${U}/example`, { only: ['LayerRulesTest.java'] }),
        runnable: false,
        caption: 'The layer rules for the booking app, as one ordinary JUnit test.',
      },
      callout: {
        tone: 'interview',
        md: 'In a timed round, skip writing this test and say the rule out loud: "Dependencies point toward the model, the service never prints, and only `Main` knows the concrete classes." Interviewers listen for exactly that.',
      },
    },
  ],
  example: {
    intro:
      'Ten files: the model, a repository and a strategy each behind an interface, the service, one exception, the driver, and the architecture test. Turn on line notes for the reasoning behind each line.',
    files: unitFiles(`${U}/example`, { order: EXAMPLE_ORDER }),
    mainClass: 'dailygrind.bookings.Main',
    lineNotes: {
      'dailygrind/bookings/Main.java:3': 'Main imports from every layer. It is the one class allowed to, because it wires them together.',
      'dailygrind/bookings/Main.java:16': 'The driver picks the concrete classes, the in-memory storage and the large-party rule, and hands them to the service.',
      'dailygrind/bookings/Main.java:25': 'The service returns a Booking. What to say about it is the driver’s decision.',
      'dailygrind/bookings/Main.java:28': 'A domain failure arrives as an exception type the driver can catch and word for its own screen.',
      'dailygrind/bookings/Main.java:33': 'Formatting money for the screen is presentation, so it lives in the driver, not in the model.',
      'dailygrind/bookings/service/BookingService.java:3': 'The service imports downward only: exception, model, repository and strategy. Never the driver.',
      'dailygrind/bookings/service/BookingService.java:17': 'Typed by the interface. The service cannot tell whether bookings live in a map or a database.',
      'dailygrind/bookings/service/BookingService.java:28': 'The deposit rule lives in the strategy. The service only asks.',
      'dailygrind/bookings/service/BookingService.java:31': 'It returns the booking and prints nothing, so a test or a website can use it as it is.',
      'dailygrind/bookings/service/BookingService.java:37': 'Whether a party fits is a fact about a table, so the service asks the Table.',
      'dailygrind/bookings/repository/BookingRepository.java:8': 'IDs come from the storage layer, the way a database sequence hands them out.',
      'dailygrind/bookings/repository/InMemoryBookingRepository.java:3': 'The repository imports the model and nothing else from the app.',
      'dailygrind/bookings/repository/InMemoryBookingRepository.java:10': 'A LinkedHashMap keeps bookings in the order they were saved. Fine for one thread; lesson 8.2 makes it safe for several.',
      'dailygrind/bookings/model/Booking.java:3': 'The model imports only from the JDK. It would compile if every other package were deleted.',
      'dailygrind/bookings/model/Booking.java:10': 'The model guards its own data: no booking can exist with an empty party.',
      'dailygrind/bookings/model/Table.java:15': 'A rule about a table lives on the table.',
      'dailygrind/bookings/strategy/LargePartyDeposit.java:4': 'The strategy layer: one rule behind an interface, so a new deposit rule is a new class.',
      'dailygrind/bookings/exception/NoTableFreeException.java:4': 'Unchecked and in its own package, so any layer can throw it or catch it. It depends on nothing.',
      'dailygrind/bookings/LayerRulesTest.java:18': 'ArchUnit reads the compiled classes of the whole app, tests included.',
      'dailygrind/bookings/LayerRulesTest.java:22': 'The driver layer is the top package itself; the other layers are its subpackages.',
      'dailygrind/bookings/LayerRulesTest.java:29': 'Only the driver may call the service.',
      'dailygrind/bookings/LayerRulesTest.java:32': 'The model may use the exceptions and nothing else.',
    },
    output: unitOutput(`${U}/example`),
    notes: [
      {
        tone: 'javaNote',
        md: '`Booking` and `Table` are records, standard since Java 16: a compact constructor checks the fields, and the accessors, `equals` and `hashCode` come free.',
      },
    ],
  },
  beforeAfter: {
    intro:
      'Here is the booking code written both ways, each with its tests: the desk that does everything, and the layered version from the example. Then the website arrives in each.',
    changeRequest: '"The café\'s website will take bookings too. The page needs the booking itself, its table and its reference, so it can word its own answer."',
    before,
    beforeChanged,
    after,
    afterChanged,
    filesTouched: { before: countTouched(before, beforeChanged), after: countTouched(after, afterChanged) },
    summary:
      'Before, the website forces `BookingDesk.book()` to return the booking instead of printing it, so the desk, `Main` and the desk’s test all change. After, the website is one new driver, `WebBookingPage`, that calls the same `BookingService`. No existing file changes, and the architecture test still passes.',
  },
  exerciseId: 'layers-sort-waitlist',
  visualizerIds: ['dependency-graph'],
  tryIt:
    'When the café is full, guests join a waitlist. Its nine classes work, but they all sit in one package, and one of them reaches up into a layer above it. Sort them into model, repository, strategy, service and exception, and fix the arrow that points the wrong way; architecture checks written with ArchUnit confirm every package and every dependency. The graph replays the booking app growing a second driver.',
  whenToUse: {
    useWhen: [
      'A machine coding round or a take-home with more than three or four classes.',
      'Code that a second front end, a test harness or the interviewer’s own driver will call.',
      'Requirements likely to grow, where storage, rules and front ends change for different reasons.',
    ],
    avoidWhen: [
      'A single data-structure question, such as a cache with one class and a test.',
      'A script or a prototype you will throw away tomorrow.',
      'Splitting so finely that each layer holds one tiny class, and following one rule means opening five files.',
    ],
    costs: [
      'More files and packages, and more imports to manage.',
      'Indirection: following one request means reading several classes.',
      'Someone must keep the arrows pointing the right way, by habit or with an architecture test.',
    ],
    alternatives: [
      'One package with a few well-named classes, for a very small problem.',
      '[[package-by-feature|Package by feature]], when a codebase has several business areas that change separately.',
      'Ports and adapters, when the domain must be protected from many outside systems.',
    ],
    comparison: {
      caption: 'Three ways to organize the booking code, compared on where changes land.',
      columns: ['Approach', 'A new deposit rule goes', 'A new front end goes', 'Fits'],
      rows: [
        ['One class does everything', 'Into the same method', 'Edit the class so it returns data', 'Throwaway scripts'],
        ['Layered packages', 'A new strategy class', 'A new driver on top', 'Interview code and most applications'],
        ['Ports and adapters', 'Into the domain core', 'A new adapter around the core', 'Systems with many outside connections'],
      ],
    },
  },
  inTheJdk: [
    {
      api: 'The module graph of the Java Development Kit (JDK), seen with `java --describe-module java.sql`',
      explanation: 'The JDK is layered itself. `java.base` sits at the bottom and requires no other module; every other module, such as `java.sql`, builds on it, and nothing in `java.base` depends back on them.',
    },
    {
      api: '`java.sql.Connection` and `java.sql.DriverManager`',
      explanation: 'Your code talks to the Java Database Connectivity (JDBC) interfaces, and a vendor’s driver supplies the implementation underneath, the same split as `BookingRepository` and the class behind it.',
    },
    {
      api: 'ArchUnit’s `Architectures.layeredArchitecture()`',
      explanation: 'The open-source library behind this lesson’s architecture test: you name the layers by package and say which may access which, and it fails with every offending call listed.',
    },
    {
      api: "Spring's `@Controller`, `@Service` and `@Repository` annotations",
      explanation: 'The Spring Framework names its stereotype annotations after the layers, so a class announces which layer it belongs to.',
    },
  ],
  interview: {
    whenToMention:
      'At the start of every machine coding round, as you create your first files: name the packages and say which way dependencies point. Bring it up again when the interviewer adds a requirement, and show the one layer that absorbs it.',
    sayItLikeThis: [
      "I'll split this into model, repository, strategy, service and exception packages, with a `Main` that wires them together. Dependencies only point toward the model.",
      'The service returns values and throws exceptions; only the driver prints. So your test harness can call the service directly.',
      'If we add a website later, it is another driver calling the same service, and nothing underneath changes.',
    ],
    followUps: [
      {
        q: 'Isn’t this overkill for a 45-minute problem?',
        a: 'Five packages take a minute to create and save time on every extension. I skip what the problem does not need: no controllers, no data transfer objects, no mappers, and interfaces only for parts that vary or touch storage.',
      },
      {
        q: 'How would you stop the layers from drifting?',
        a: 'An architecture test, such as an ArchUnit rule, that fails the build when a dependency points the wrong way, plus code review. In a large codebase, Java modules or separate build modules can enforce it at compile time.',
      },
      {
        q: 'Where does validation go?',
        a: 'Rules that are always true about one object, such as a party having at least one guest, go in the model’s constructor. Rules that need other objects or storage, such as whether a table is free, go in the service, which asks the repository and the model.',
      },
    ],
    redFlags: [
      'A model class that imports a repository or a service.',
      'A service that prints with `System.out` or reads from the console.',
      '`Main` full of business rules, or the same rule copied into two drivers.',
      'Layers for their own sake: a controller, a mapper and three interfaces for a four-class problem.',
    ],
  },
  mistakes: [
    'Letting a lower layer reach up: `booking.save()` calling the repository, or a strategy borrowing a helper from the service. Move the call up into the service, or the rule down into the model.',
    'Printing inside services and repositories. The driver prints; everything below it returns values or throws exceptions.',
    'Creating concrete classes inside the service, such as `new InMemoryBookingRepository()`, which ties the service to one kind of storage. Let the driver create them and pass them in.',
    'Sorting classes into packages without checking the arrows, so the folders look layered while the imports still run in every direction.',
  ],
  quiz: [
    {
      kind: 'predictOutput',
      id: 'lay-q1',
      prompt: 'A driver wires a service to a repository and books once. What does the program print?',
      snippetId: 'layers-call-order',
      distractors: [
        'service ready\nrepository ready\nservice books Maya\nrepository saved Maya\nmain got B-1',
        'repository ready\nservice ready\nmain got B-1\nservice books Maya\nrepository saved Maya',
        'repository ready\nservice ready\nservice books Maya\nmain got B-1\nrepository saved Maya',
      ],
      distractorWhy: [
        '`new InMemoryBookingRepository()` is an argument, and Java evaluates arguments before the constructor that receives them runs. The repository is ready first.',
        '`println` needs the whole string, so `service.book("Maya")` runs, with all its printing, before "main got" appears.',
        '`book` calls `save` before it returns, so the repository prints before `main` gets the ID.',
      ],
      why: 'Objects are built leaves first, because arguments are evaluated before the constructor runs. Then the call goes all the way down to the repository and back before `main` prints the value it got.',
    },
    {
      kind: 'single',
      id: 'lay-q2',
      prompt: 'Which of these may `Booking`, a model class, depend on?',
      options: [
        { text: '`IllegalArgumentException` and the rest of the JDK', correct: true, why: 'The model may use the Java library freely. It never reaches into the other layers of the app.' },
        { text: '`BookingRepository`, so a booking can save itself', correct: false, why: 'That makes the model depend on storage, and every storage change could reach the model. Saving is the service’s call.' },
        { text: '`BookingService`, to read the largest party size', correct: false, why: 'A lower layer reaching up ties the two layers in a loop. A limit on parties is a fact about the model, so it belongs there.' },
        { text: '`Main`, so a booking can print itself', correct: false, why: 'Printing is the driver’s job. A model that calls `Main` depends on the very top layer.' },
      ],
    },
    {
      kind: 'multi',
      id: 'lay-q3',
      prompt: 'Which of these dependencies point the right way?',
      options: [
        { text: '`BookingService` holds a `BookingRepository`', correct: true, why: 'The service sits above the repository and uses it through its interface.' },
        { text: '`Main` creates an `InMemoryBookingRepository`', correct: true, why: 'The driver is the composition root: it may create any class and hand it in.' },
        { text: '`LargePartyDeposit` implements `DepositPolicy`', correct: true, why: 'Both live in the strategy layer, and an implementation pointing at its own interface stays inside the layer.' },
        { text: '`InMemoryBookingRepository` calls `Main.announce(...)`', correct: false, why: 'A repository calling the driver points straight up, and every test would print.' },
        { text: '`Table` reads `BookingService.MAX_PARTY_SIZE`', correct: false, why: 'The model would depend on the service above it. Move the limit into the model.' },
      ],
    },
    {
      kind: 'spotLines',
      id: 'lay-q4',
      prompt: 'This repository compiles and works, but it breaks the layers. Click every line that names a class from a layer above the repository.',
      file: unitFile(`${U}/quiz-spot`, 'InMemoryBookingRepository.java'),
      answerLines: [3, 5, 23, 27],
      why: {
        3: 'It imports `Main`, the driver at the very top. A repository that knows the driver cannot serve a second driver.',
        5: 'It imports the service, the layer that uses this repository, so the two now depend on each other.',
        23: 'It borrows a business rule from the service; the limit belongs in the model. Because the limit is a constant, the compiler copies the 8 into this class, so even an architecture test cannot see this dependency.',
        27: 'Printing is the driver’s job. This call makes the repository depend on `Main` and print during every test.',
      },
    },
    {
      kind: 'single',
      id: 'lay-q5',
      prompt: 'The interviewer asks for a booking page on the café’s website. In the layered design, what changes?',
      options: [
        {
          text: 'A new driver class that calls `BookingService`; nothing below it changes',
          correct: true,
          why: 'The service already returns data and throws domain exceptions, so a second driver plugs in on top.',
        },
        { text: '`BookingService` gains methods that build web pages', correct: false, why: 'Then the service depends on the web, a detail that belongs above it, and the console driver drags that along.' },
        { text: '`Booking` learns to format itself as a web page', correct: false, why: 'The model would depend on one front end, and the console wording would need a second format method.' },
        { text: 'Every layer gets a new package for the web', correct: false, why: 'Only the driver layer talks to the outside world. The layers below have nothing web-specific to do.' },
      ],
    },
  ],
  takeaways: [
    'Sort interview code by the kind of job: model, repository, strategy, service, exception, and a driver that wires and prints.',
    'Point every dependency toward the model: the driver uses the service, the service uses repositories and strategies, and nothing below calls up.',
    'Keep printing in the driver and check the arrows with an architecture test, so a new rule or a new front end lands in one place.',
  ],
  deeper: [
    {
      title: 'ports and adapters, the same idea at scale',
      blocks: [
        {
          kind: 'prose',
          md: 'Hexagonal architecture, also called ports and adapters, puts the model and its use cases at the center. The center defines interfaces, called ports, for what it needs from outside, such as storage; adapters on the edge implement them. `BookingRepository` is a port and `InMemoryBookingRepository` an adapter, and the dependency rule is the one you used here: source code points inward, toward the model.',
        },
        {
          kind: 'callout',
          tone: 'simplification',
          md: 'Production systems often add more layers: web controllers, data transfer objects that carry data across the network, and mappers between them. In a 45-minute round those cost time and prove nothing, so leave them out and mention them only if asked.',
        },
      ],
    },
    {
      title: 'your tests are a driver too',
      blocks: [
        {
          kind: 'prose',
          md: 'A test calls the service exactly as `Main` does: it builds the objects, calls `book`, and checks what comes back. That is why a service that prints is hard to test and a service that returns values is easy. If a class is awkward to test, it is often sitting in the wrong layer or reaching across one.',
        },
      ],
    },
    {
      title: 'thread safety',
      blocks: [
        {
          kind: 'prose',
          md: 'Layers do not make code [[thread-safe]]; they show where the shared state lives. Here it is all in the repository: `InMemoryBookingRepository` uses a `LinkedHashMap` and a plain counter, fine for one thread and unsafe for several tills at once. Lesson 8.2 swaps in a `ConcurrentHashMap` and an `AtomicLong`; the service keeps no state of its own, so one instance can serve every thread.',
        },
      ],
    },
    {
      title: 'records and the classic form',
      blocks: [
        {
          kind: 'prose',
          md: 'The model uses records, standard since Java 16. On older Java, write `Booking` as a final class with private final fields, a constructor that checks them, accessor methods, and hand-written `equals`, `hashCode` and `toString`, as the records lesson shows. The layers do not change at all.',
        },
      ],
    },
  ],
  flashcards: [
    { front: 'What are the six parts of interview code, top to bottom?', back: 'A driver (Main), a service, repositories and strategies, the model, plus exceptions that any layer may throw.' },
    { front: 'Which way do dependencies point in a layered design?', back: 'Toward the model. Upper layers use lower ones; a lower layer never calls up.' },
    { front: 'Where does printing belong?', back: 'In the driver. Services return values and throw exceptions, so tests and other drivers can use them.' },
    { front: 'What may the model depend on?', back: 'The Java library and the app’s exceptions. Nothing else in the app.' },
    { front: 'What does an architecture test check?', back: 'Rules about which classes may depend on which, such as "the model uses no other layer", run as an ordinary test, for example with ArchUnit.' },
    { front: 'Why can’t ArchUnit see a borrowed int constant?', back: 'javac copies the value of a static final constant into the class that uses it, so no reference is left in the bytecode to check.' },
    { front: 'How does a layered design take on a website as a second front end?', back: 'The website is another driver calling the same service. Nothing below the driver changes.' },
  ],
  glossaryTerms: [
    'layered-architecture',
    'architecture-test',
    'layer',
    'driver',
    'service',
    'repository',
    'domain-model',
    'strategy-pattern',
    'custom-exception',
    'unchecked-exception',
    'archunit',
    'dependency',
    'dependency-graph',
    'composition-root',
    'use-case',
    'record',
    'package-by-feature',
    'separation-of-concerns',
    'thread-safe',
  ],
  related: ['repositories', 'service-layer', 'error-handling', 'packages', 'cohesion-coupling', 'testing-demoing'],
};

export default layersLesson;
