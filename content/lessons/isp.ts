import type { DecisionNode, DependencyGraphPreset, StandardLesson, UmlDiagram } from '../types';
import { countTouched, unitFile, unitFiles, unitOutput } from '../java';

const U = 'lessons/lesson-3-4-isp';

/** One wide interface, three clients that each use a third of it. */
const fatDiagram: UmlDiagram = {
  classes: [
    { id: 'till', name: 'Till', kind: 'class', x: 2, y: 2, fields: [{ visibility: '-', name: 'store', type: 'OrderStore', isFinal: true }], methods: [] },
    { id: 'screen', name: 'PickupScreen', kind: 'class', x: 40, y: 2, fields: [{ visibility: '-', name: 'store', type: 'OrderStore', isFinal: true }], methods: [] },
    { id: 'office', name: 'BackOffice', kind: 'class', x: 78, y: 2, fields: [{ visibility: '-', name: 'store', type: 'OrderStore', isFinal: true }], methods: [] },
    {
      id: 'store',
      name: 'OrderStore',
      kind: 'interface',
      x: 22,
      y: 20,
      minWidth: 70,
      fields: [],
      methods: [
        { visibility: '+', name: 'place', params: 'drink: String, priceCents: long', returns: 'void', isAbstract: true },
        { visibility: '+', name: 'waiting', params: '', returns: 'List<String>', isAbstract: true },
        { visibility: '+', name: 'takingsCents', params: '', returns: 'long', isAbstract: true },
      ],
    },
    {
      id: 'impl',
      name: 'InMemoryOrderStore',
      kind: 'class',
      x: 38,
      y: 44,
      fields: [
        { visibility: '-', name: 'drinks', type: 'List<String>', isFinal: true },
        { visibility: '-', name: 'takingsCents', type: 'long' },
      ],
      methods: [],
    },
  ],
  relations: [
    { id: 'r-till', from: 'till', to: 'store', kind: 'association', navigable: true, label: 'store', field: 'store' },
    { id: 'r-screen', from: 'screen', to: 'store', kind: 'association', navigable: true, label: 'store', field: 'store' },
    { id: 'r-office', from: 'office', to: 'store', kind: 'association', navigable: true, label: 'store', field: 'store' },
    { id: 'r-impl', from: 'impl', to: 'store', kind: 'realization' },
  ],
};

/** Three role interfaces, one class that plays them all, and clients that each see one. */
const roleDiagram: UmlDiagram = {
  classes: [
    { id: 'till', name: 'Till', kind: 'class', x: 2, y: 2, fields: [{ visibility: '-', name: 'intake', type: 'OrderIntake', isFinal: true }], methods: [] },
    { id: 'screen', name: 'PickupScreen', kind: 'class', x: 42, y: 2, fields: [{ visibility: '-', name: 'queue', type: 'PickupQueue', isFinal: true }], methods: [] },
    { id: 'office', name: 'BackOffice', kind: 'class', x: 80, y: 2, fields: [{ visibility: '-', name: 'report', type: 'TakingsReport', isFinal: true }], methods: [] },
    {
      id: 'intake',
      name: 'OrderIntake',
      kind: 'interface',
      x: 2,
      y: 20,
      fields: [],
      methods: [{ visibility: '+', name: 'place', params: 'drink: String, priceCents: long', returns: 'void', isAbstract: true }],
    },
    {
      id: 'queue',
      name: 'PickupQueue',
      kind: 'interface',
      x: 54,
      y: 20,
      fields: [],
      methods: [{ visibility: '+', name: 'waiting', params: '', returns: 'List<String>', isAbstract: true }],
    },
    {
      id: 'report',
      name: 'TakingsReport',
      kind: 'interface',
      x: 86,
      y: 20,
      fields: [],
      methods: [{ visibility: '+', name: 'takingsCents', params: '', returns: 'long', isAbstract: true }],
    },
    {
      id: 'store',
      name: 'InMemoryOrderStore',
      kind: 'class',
      x: 40,
      y: 42,
      fields: [
        { visibility: '-', name: 'drinks', type: 'List<String>', isFinal: true },
        { visibility: '-', name: 'takingsCents', type: 'long' },
      ],
      methods: [],
    },
  ],
  relations: [
    { id: 'r-till', from: 'till', to: 'intake', kind: 'association', navigable: true, label: 'intake' },
    { id: 'r-screen', from: 'screen', to: 'queue', kind: 'association', navigable: true, label: 'queue' },
    { id: 'r-office', from: 'office', to: 'report', kind: 'association', navigable: true, label: 'report' },
    { id: 'r-intake', from: 'store', to: 'intake', kind: 'realization' },
    { id: 'r-queue', from: 'store', to: 'queue', kind: 'realization' },
    { id: 'r-report', from: 'store', to: 'report', kind: 'realization', fromSide: 'right', toSide: 'bottom' },
  ],
  stages: [
    { caption: 'Three small interfaces, one per role: placing orders, the pickup queue and the day’s numbers.', add: ['intake', 'queue', 'report'], focus: ['intake', 'queue', 'report'] },
    { caption: 'InMemoryOrderStore still does all three jobs. One class can play many roles.', add: ['store', 'r-intake', 'r-queue', 'r-report'], focus: ['store'] },
    { caption: 'Each client depends on its own role, and on nothing else.', add: ['till', 'screen', 'office', 'r-till', 'r-screen', 'r-office'], focus: ['till', 'screen', 'office'] },
  ],
};

const ORDER_FILES = [
  'OrderStore.java',
  'OrderIntake.java',
  'PickupQueue.java',
  'TakingsReport.java',
  'InMemoryOrderStore.java',
  'Till.java',
  'PickupScreen.java',
  'BackOffice.java',
  'TillTest.java',
  'PickupScreenTest.java',
  'BackOfficeTest.java',
  'Main.java',
];

const roleDependencies: DependencyGraphPreset = {
  title: 'Who depends on what, before and after the split',
  versions: [
    {
      label: 'Before: one OrderStore',
      caption: 'Every client points at OrderStore, so a change to any of its methods can reach all of them.',
      files: unitFiles(`${U}/before`, { order: ORDER_FILES, tests: 'exclude' }),
    },
    {
      label: 'After: three roles',
      caption: 'Each client points at its own small interface. Only the store knows all three.',
      files: unitFiles(`${U}/after`, { order: ORDER_FILES, tests: 'exclude' }),
    },
  ],
};

const splitTree: DecisionNode = {
  id: 'clients',
  question: 'Do its clients use different groups of methods?',
  options: [
    {
      label: 'No',
      next: { id: 'whole', recommendation: 'Keep it whole', reason: 'If every client uses most of the methods, the interface already is one role. Splitting it would only add types.' },
    },
    {
      label: 'Yes',
      next: {
        id: 'fake',
        question: 'Must some class fake a method it cannot do?',
        options: [
          {
            label: 'Yes',
            next: { id: 'now', recommendation: 'Split it by role now', reason: 'An implementation that throws for part of an interface is a broken promise waiting for a caller. Give it only the roles it can play.' },
          },
          {
            label: 'No',
            next: {
              id: 'later',
              recommendation: 'Split when it starts to hurt',
              reason: 'Different clients, but one full implementation. Split when a change ripples into clients that do not care, or a test fake starts stubbing.',
            },
          },
        ],
      },
    },
  ],
};

const before = unitFiles(`${U}/before`, { order: ORDER_FILES });
const beforeChanged = unitFiles(`${U}/before-changed`, { order: ORDER_FILES });
const after = unitFiles(`${U}/after`, { order: ORDER_FILES });
const afterChanged = unitFiles(`${U}/after-changed`, { order: ORDER_FILES });

export const ispLesson: StandardLesson = {
  id: 'isp',
  module: 'm3',
  order: 4,
  number: '3.4',
  title: 'Interface Segregation Principle',
  idea: 'Give each client a small interface with only the methods it uses, so a change made for one client never reaches the others.',
  minutes: 12,
  prerequisites: ['abstract-vs-interface', 'lambdas-streams', 'lsp'],
  outcomes: [
    'Spot a fat interface by its clients: each uses a different part, and their fakes stub the rest.',
    'Split a fat interface into role interfaces that one class can implement together.',
    'Explain in an interview how small interfaces stop ripple effects and make test fakes trivial.',
  ],
  analogy: {
    title: 'An 80-button remote',
    body: 'Your TV remote has 80 buttons, and you use five: power, volume and channel. The rest still crowd the remote, confuse every guest, and some do nothing on your TV at all.\n\nA simple remote with only the buttons you use is easier to pick up and harder to misuse. An interface is a remote for a class: give each client one with just its buttons.',
  },
  pain: {
    story:
      "Daily Grind keeps the day's orders behind one `OrderStore` interface. The till places orders, the pickup screen reads the queue, and the back office reads the takings, so each client uses one method of three. Each client's test has a fake store, and the pickup screen's is shown here.",
    code: unitFiles(`${U}/pain`, { order: ORDER_FILES }),
    changeRequest: '"The back office wants the day\'s order count next to the takings."',
    hurts: [
      'The new method goes into `OrderStore`, which every client depends on, even the till and the pickup screen.',
      'Every fake store in every client’s test must add `orderCount()`, even the fakes that only throw "not used".',
      'A new implementation, such as a simple order pad for the pop-up stand, would have to fake all four methods, including takings it never keeps.',
    ],
  },
  steps: [
    {
      title: 'One interface, three clients',
      md: "Daily Grind's `OrderStore` has three methods, and each client uses one: `Till` places orders, `PickupScreen` reads the queue, and `BackOffice` reads the takings. Yet every client depends on all three. That makes `OrderStore` a [[fat interface]]: wider than any one client needs.",
      diagram: {
        kind: 'umlCode',
        diagram: fatDiagram,
        files: unitFiles(`${U}/pain`, { only: ['OrderStore.java', 'Till.java', 'PickupScreen.java', 'BackOffice.java', 'InMemoryOrderStore.java'] }),
        caption: 'Three clients, one interface, and each client uses a different third of it.',
        title: 'OrderStore and its three clients',
      },
      callout: {
        tone: 'intuition',
        md: 'Count the methods each client actually calls, not the methods the interface offers. When the counts differ, the interface is doing more than its clients need.',
      },
    },
    {
      title: 'Every client pays for every method',
      md: 'Testing the pickup screen needs a fake store, and the fake has to implement all three methods. Two of them just throw "not used", because the screen never calls them. Add a method to `OrderStore`, and every fake in every client’s test must grow another stub, whether its client cares or not.',
      diagram: {
        kind: 'code',
        files: [unitFile(`${U}/pain`, 'PickupScreenTest.java')],
        caption: 'The screen calls waiting(); its fake must still write place and takingsCents.',
      },
    },
    {
      title: 'Split the interface by role',
      md: 'The [[Interface Segregation Principle]] (ISP) says no client should depend on methods it does not use. Give each client a [[role interface]] named after its job: `OrderIntake`, `PickupQueue` and `TakingsReport`. `InMemoryOrderStore` implements all three, so the class stays whole; only the views of it are split.',
      diagram: { kind: 'uml', diagram: roleDiagram, caption: 'One store, three roles, and each client holds only the role it uses.', title: 'Role interfaces for the orders' },
      callout: {
        tone: 'intuition',
        md: 'This is the I in [[SOLID]]. Notice the direction: each role is shaped by what a client needs, not by what the store happens to offer.',
      },
    },
    {
      title: 'Each client sees only its role',
      md: 'Switch between the two versions of the dependency graph. Before, three arrows meet at `OrderStore`, so any change to it can reach every client. After, each client has its own arrow to its own role, and only the store knows all three. A change to `TakingsReport` now reaches the back office and nobody else.',
      diagram: { kind: 'visualizer', id: 'dependency-graph', preset: roleDependencies, caption: 'The same café, before and after the split. Hover a class to light up its arrows.' },
    },
    {
      title: 'How small is small enough?',
      md: 'Split by what clients use, not by counting methods. If every client calls the same five methods, those five are one role and belong together. Split when clients use different groups, or when a class would have to fake a method it cannot support. The flowchart walks through it.',
      diagram: { kind: 'decision', title: 'Split this interface?', tree: splitTree, caption: 'Try it on OrderStore, then on an interface from your own code.' },
      callout: {
        tone: 'mistake',
        md: 'One interface per method, whether or not any client needs it, trades a fat interface for a pile of crumbs. Each role should match a real client.',
      },
    },
  ],
  example: {
    intro: 'Eight files: three role interfaces, the store that plays them all, the three clients, and a driver. Turn on line notes for the reasoning behind each line.',
    files: unitFiles(`${U}/example`, { order: ORDER_FILES }),
    mainClass: 'dailygrind.orders.Main',
    lineNotes: {
      'dailygrind/orders/OrderIntake.java:4': 'Named after the job the till needs, not after the class that does it. That makes it a role interface.',
      'dailygrind/orders/PickupQueue.java:7': 'One method. The pickup screen depends on this and nothing else.',
      'dailygrind/orders/TakingsReport.java:5': 'The back office’s numbers. A new report method lands here, and only the report’s users notice.',
      'dailygrind/orders/InMemoryOrderStore.java:8': 'One class plays all three roles. Splitting an interface does not mean splitting the class behind it.',
      'dailygrind/orders/Till.java:7': 'The till holds only the role it uses, so it cannot even see waiting() or takingsCents().',
      'dailygrind/orders/PickupScreen.java:7': 'The screen sees the queue and nothing else.',
      'dailygrind/orders/Main.java:9': 'The till gets the store but sees it only as an OrderIntake. The screen and the back office get the same object through their own roles.',
      'dailygrind/orders/Main.java:16': 'A one-method role is a functional interface, so a lambda can stand in for the whole store.',
    },
    output: unitOutput(`${U}/example`),
  },
  beforeAfter: {
    intro: 'Here are the orders both ways: one `OrderStore` that every client and every test fake depends on, and three role interfaces played by one store. Then give the back office its order count in each.',
    changeRequest: '"The back office wants the day\'s order count next to the takings."',
    before,
    beforeChanged,
    after,
    afterChanged,
    filesTouched: { before: countTouched(before, beforeChanged), after: countTouched(after, afterChanged) },
    summary:
      'Before, the new method lands in the fat interface, so six files change, including the till’s and the pickup screen’s tests, whose fakes must stub a method they never call. After, four files change, all on the back office’s side: its role, the store that plays it, the report and its test. The till, the pickup screen and their tests are untouched.',
  },
  exerciseId: 'isp-split-machine',
  visualizerIds: ['dependency-graph'],
  tryIt:
    "Daily Grind's office machines all implement one `Machine` interface with print, scan and fax, so the counter's basic printer has to throw for scanning and faxing. Split `Machine` into `Printer`, `Scanner` and `Fax`, make each desk depend on just the role it uses, and delete `Machine`. The visible tests already pass, so keep them green while you refactor; the design checks pass when the split is done.",
  whenToUse: {
    useWhen: [
      'Different clients use different groups of an interface’s methods.',
      'An implementation would have to throw, or do nothing, for some methods.',
      'Test fakes keep stubbing methods the code under test never calls.',
    ],
    avoidWhen: [
      'Every client uses nearly all of the methods: that is already one role.',
      'There is one client and one implementation, and nothing suggests more.',
      'The split would leave one-method interfaces that no client uses on its own.',
    ],
    costs: [
      'More interfaces to name and find your way around.',
      'Classes list several interfaces in their `implements` clause.',
      'Good role names take thought, and bad ones confuse.',
    ],
    alternatives: [
      'For a single call, take a narrower parameter, such as a `Supplier<List<String>>`, instead of a new interface.',
      'An interface that extends several roles, for the few callers that really need them all.',
      'A default method to add a convenience without forcing every implementer to write it, used sparingly.',
    ],
  },
  inTheJdk: [
    {
      api: '`java.util.function`',
      explanation: 'In the Java Development Kit (JDK), `Supplier`, `Consumer`, `Predicate` and `Function` each have one abstract method: the smallest roles there are. A method that only needs to read values can ask for a `Supplier` instead of your whole repository.',
    },
    {
      api: '`AutoCloseable`',
      explanation: 'A try-with-resources block needs only `close()`, so it asks for `AutoCloseable`, a one-method role that streams, readers and database connections all implement alongside their other interfaces.',
    },
    {
      api: '`Iterable`',
      explanation: 'The enhanced `for` loop needs only `iterator()`, so it asks for `Iterable`, not `Collection` or `List`. Any class can be looped over by implementing that one small role.',
    },
  ],
  interview: {
    whenToMention:
      'When an interface in your design starts collecting methods for different callers, or when an implementation would have to throw for some of them. Name the roles out loud, such as "the till only needs to place orders", and give each its own small interface.',
    sayItLikeThis: [
      "The pickup screen only reads the queue, so I'll give it a `PickupQueue` interface instead of the whole store.",
      '`InMemoryOrderStore` can implement all three roles; each client still sees only the one it needs.',
      "A basic printer shouldn't have to throw on `fax`. I'd split `Machine` into `Printer`, `Scanner` and `Fax`.",
    ],
    followUps: [
      {
        q: 'Won’t splitting interfaces leave you with dozens of tiny ones?',
        a: 'Split by client need, not by method. If every client uses the same five methods, those five are one role and stay together. I split when clients use different groups, or when an implementer would have to fake something.',
      },
      {
        q: 'How is the Interface Segregation Principle different from the Single Responsibility Principle?',
        a: "SRP looks at a class from the inside: one reason to change. ISP looks at an interface from the client's side: each client depends only on what it uses. A class can have one responsibility and still be exposed through an interface that is too wide.",
      },
      {
        q: 'What happens to existing callers when you split a fat interface?',
        a: 'Move one client at a time to its role interface; the implementation implements every role in the meantime, so nothing breaks. Once nobody uses the fat interface, delete it, or keep it as a convenience that extends the roles.',
      },
    ],
    redFlags: [
      'A "Manager" or "Service" interface with methods for every caller.',
      'Implementations full of `throw new UnsupportedOperationException()`.',
      'Test fakes that stub half an interface just to compile.',
      'Splitting an interface into one method each, whether or not any client needs that.',
    ],
  },
  mistakes: [
    'Splitting by method instead of by client: one interface per method, though every client uses all of them.',
    'Naming roles after the class, such as `OrderStore2`, instead of after the job, such as `PickupQueue`.',
    'Splitting the class when only the interface needed splitting. One class can play many roles.',
    'Keeping the fat interface "for compatibility" and letting new clients keep using it.',
    'Adding methods to a role interface "just in case", which makes it fat again.',
  ],
  quiz: [
    {
      kind: 'predictOutput',
      id: 'isp-q1',
      prompt: 'One `Store` object plays two roles, and `screen` accepts any `PickupQueue`. What does this print?',
      snippetId: 'isp-two-roles',
      distractors: ['waiting: 2\nwaiting: 1\n1050\nfalse', 'waiting: 2\nwaiting: 2\n1050\ntrue', 'Nothing: it does not compile, because a lambda cannot stand in for PickupQueue'],
      distractorWhy: [
        'queue and report are two views of the same Store object. == compares references, and both point at that one object.',
        'The second call passes a lambda, not the store. Its waiting() returns a list with one drink, tea.',
        'PickupQueue has exactly one abstract method, so it is a functional interface and a lambda can implement it.',
      ],
      why: 'Each client sees the store through its own role, but there is still one object behind both references. And because PickupQueue has one method, a lambda is a complete stand-in.',
    },
    {
      kind: 'single',
      id: 'isp-q2',
      prompt: 'In the split design, the back office needs a new `orderCount()`. Which tests must change?',
      options: [
        { text: 'Only `BackOfficeTest`', correct: true, why: 'The method joins `TakingsReport`. The till’s and the screen’s tests use other roles, so they never see it.' },
        { text: '`TillTest`, `PickupScreenTest` and `BackOfficeTest`', correct: false, why: 'That was the fat interface, where every fake implemented every method. Now each fake implements one role.' },
        { text: 'None: interfaces never affect tests', correct: false, why: 'The back office’s fake implements `TakingsReport`, so it must add the new method.' },
        { text: 'Only `TillTest`, because the till places the orders being counted', correct: false, why: 'The till depends on `OrderIntake`, which does not change. Counting is the back office’s concern.' },
      ],
    },
    {
      kind: 'multi',
      id: 'isp-q3',
      prompt: 'Which are signs of a fat interface?',
      options: [
        { text: 'A test fake throws for methods the test never calls', correct: true, why: 'The fake has to compile against methods its client does not use: the clearest sign.' },
        { text: 'Different clients call different, non-overlapping groups of its methods', correct: true, why: 'Each group is a role waiting for its own interface.' },
        { text: 'An implementation pretends it can do something it cannot', correct: true, why: 'Like a basic printer forced to have a fax method, it can only refuse, and callers get a surprise.' },
        { text: 'The interface has exactly one method', correct: false, why: 'That is as small as it gets. It may still be the wrong role, but it is not fat.' },
        { text: 'One class implements several interfaces', correct: false, why: 'That is normal and often a good sign: InMemoryOrderStore plays three small roles.' },
      ],
    },
    {
      kind: 'spotLines',
      id: 'isp-q4',
      prompt: 'Click the two methods `TwoWaiting` has to write even though `PickupScreen` never calls them.',
      file: unitFile(`${U}/pain`, 'PickupScreenTest.java'),
      answerLines: [14, 24],
      why: {
        14: 'place is the till’s method. The screen never calls it, yet the fake must implement it to compile.',
        24: 'takingsCents is the back office’s method. Another stub that exists only because OrderStore is too wide.',
      },
    },
    {
      kind: 'single',
      id: 'isp-q5',
      prompt: 'Which interface should the pickup screen depend on?',
      options: [
        { text: '`interface PickupQueue { List<String> waiting(); }`', correct: true, why: 'Exactly what the screen uses, named after its role.' },
        { text: 'The whole `OrderStore`, with place, waiting and takingsCents', correct: false, why: 'The screen would depend on two methods it never calls, and on every change to them.' },
        { text: '`InMemoryOrderStore`, the class itself', correct: false, why: 'Depending on the concrete class is even wider: every public method, and no way to pass a fake.' },
        { text: 'A `PickupQueue` with a `clear()` method added in case the screen needs it later', correct: false, why: 'Methods added "in case" make a role interface fat again. Add `clear()` when a client needs it.' },
      ],
    },
  ],
  takeaways: [
    'No client should depend on methods it does not use: give each client a small interface named after its role.',
    'One class can implement many role interfaces; splitting the interface does not mean splitting the class.',
    'Fat interfaces show up as fakes that throw, implementers that pretend, and changes that ripple to clients that never cared.',
  ],
  deeper: [
    {
      title: 'where the idea came from',
      blocks: [
        {
          kind: 'prose',
          md: 'Robert Martin described the principle in the 1990s, from consulting work for Xerox on printer software. One large `Job` class served almost every task, so even a small change for one kind of job meant rebuilding and redeploying the whole system. Giving each kind of task its own interface stopped the ripple.',
        },
      ],
    },
    {
      title: 'ISP and Liskov together',
      blocks: [
        {
          kind: 'prose',
          md: 'A fat interface forces implementers to refuse methods, and a refused method is a broken promise, which is the substitution problem from lesson 3.3. Split the interface by role and both problems go away: each class implements only promises it can keep.',
        },
      ],
    },
    {
      title: 'thread safety',
      blocks: [
        {
          kind: 'prose',
          md: 'Role interfaces make concurrency easier to reason about. If the pickup screen holds only a `PickupQueue`, it cannot call `place`, so you know which clients change the store and which only read it. The store itself still needs proper locking, because all three roles share its data.',
        },
      ],
    },
    {
      title: 'modern Java: lambdas as stand-ins',
      blocks: [
        {
          kind: 'prose',
          md: 'A one-method role is a functional interface, so `() -> List.of("latte")` can stand in for a `PickupQueue` in a test. Before Java 8, the same fake was an anonymous class that overrides `waiting()`. Mark such an interface `@FunctionalInterface` if you want the compiler to keep it at one abstract method.',
        },
      ],
    },
  ],
  flashcards: [
    { front: 'State the Interface Segregation Principle.', back: 'No client should be forced to depend on methods it does not use.' },
    { front: 'What is a role interface?', back: 'A small interface named after one job a client needs, such as PickupQueue.' },
    { front: 'Can one class implement several role interfaces?', back: 'Yes. InMemoryOrderStore implements OrderIntake, PickupQueue and TakingsReport at once.' },
    { front: 'Name two signs of a fat interface.', back: 'Test fakes that throw for methods nobody calls, and implementations that pretend to support something they cannot.' },
    { front: 'Why do one-method interfaces help testing?', back: 'They are functional interfaces, so a lambda can stand in for the real object.' },
    { front: 'How are interface segregation and Liskov substitution connected?', back: 'A fat interface forces implementers to refuse methods, and a refused method breaks substitution.' },
  ],
  glossaryTerms: [
    'interface-segregation-principle',
    'role-interface',
    'fat-interface',
    'interface',
    'functional-interface',
    'lambda',
    'test-double',
    'unsupported-operation-exception',
    'dependency-graph',
    'coupling',
    'liskov-substitution-principle',
    'solid',
  ],
  related: ['srp', 'lsp', 'dip', 'program-to-interface', 'testing-design', 'abstract-vs-interface'],
};

export default ispLesson;
