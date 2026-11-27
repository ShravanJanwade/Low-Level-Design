import type { DecisionNode, SequenceSpec, StandardLesson, UmlDiagram } from '../types';
import { countTouched, unitFiles, unitOutput } from '../java';

const U = 'lessons/lesson-3-6-dependency-injection';

/** The messy design: Till creates its own helpers, and each helper reads the system clock. */
const painDiagram: UmlDiagram = {
  classes: [
    {
      id: 'till',
      name: 'Till',
      kind: 'class',
      x: 2,
      y: 2,
      fields: [
        { visibility: '-', name: 'menu', type: 'BreakfastMenu', isFinal: true },
        { visibility: '-', name: 'happyHour', type: 'HappyHour', isFinal: true },
        { visibility: '-', name: 'printer', type: 'ReceiptPrinter', isFinal: true },
      ],
      methods: [{ visibility: '+', name: 'ring', params: 'item: String, fullPriceCents: long', returns: 'String' }],
    },
    {
      id: 'printer',
      name: 'ReceiptPrinter',
      kind: 'class',
      x: 62,
      y: 2,
      fields: [],
      methods: [{ visibility: '+', name: 'print', params: 'item: String, priceCents: long', returns: 'String' }],
    },
    {
      id: 'menu',
      name: 'BreakfastMenu',
      kind: 'class',
      x: 2,
      y: 26,
      fields: [],
      methods: [{ visibility: '+', name: 'isAvailable', params: 'item: String', returns: 'boolean' }],
    },
    {
      id: 'happyHour',
      name: 'HappyHour',
      kind: 'class',
      x: 52,
      y: 26,
      fields: [],
      methods: [{ visibility: '+', name: 'priceCents', params: 'fullPriceCents: long', returns: 'long' }],
    },
  ],
  relations: [
    { id: 'till-menu', from: 'till', to: 'menu', kind: 'composition', toMultiplicity: '1', field: 'menu' },
    { id: 'till-happy-hour', from: 'till', to: 'happyHour', kind: 'composition', toMultiplicity: '1', field: 'happyHour' },
    { id: 'till-printer', from: 'till', to: 'printer', kind: 'composition', toMultiplicity: '1', field: 'printer' },
  ],
};

/** The injected design: Till uses the helpers it is given, and each helper uses the clock it is given. */
const injectedDiagram: UmlDiagram = {
  classes: [
    {
      id: 'till',
      name: 'Till',
      kind: 'class',
      x: 2,
      y: 2,
      fields: [
        { visibility: '-', name: 'menu', type: 'BreakfastMenu', isFinal: true },
        { visibility: '-', name: 'happyHour', type: 'HappyHour', isFinal: true },
        { visibility: '-', name: 'printer', type: 'ReceiptPrinter', isFinal: true },
      ],
      methods: [
        { visibility: '+', name: 'Till', params: 'menu, happyHour, printer', returns: '' },
        { visibility: '+', name: 'ring', params: 'item: String, fullPriceCents: long', returns: 'String' },
      ],
    },
    {
      id: 'printer',
      name: 'ReceiptPrinter',
      kind: 'class',
      x: 62,
      y: 2,
      fields: [{ visibility: '-', name: 'clock', type: 'Clock', isFinal: true }],
      methods: [
        { visibility: '+', name: 'ReceiptPrinter', params: 'clock: Clock', returns: '' },
        { visibility: '+', name: 'print', params: 'item: String, priceCents: long', returns: 'String' },
      ],
    },
    {
      id: 'menu',
      name: 'BreakfastMenu',
      kind: 'class',
      x: 2,
      y: 28,
      fields: [{ visibility: '-', name: 'clock', type: 'Clock', isFinal: true }],
      methods: [
        { visibility: '+', name: 'BreakfastMenu', params: 'clock: Clock', returns: '' },
        { visibility: '+', name: 'isAvailable', params: 'item: String', returns: 'boolean' },
      ],
    },
    {
      id: 'happyHour',
      name: 'HappyHour',
      kind: 'class',
      x: 52,
      y: 28,
      fields: [{ visibility: '-', name: 'clock', type: 'Clock', isFinal: true }],
      methods: [
        { visibility: '+', name: 'HappyHour', params: 'clock: Clock', returns: '' },
        { visibility: '+', name: 'priceCents', params: 'fullPriceCents: long', returns: 'long' },
      ],
    },
  ],
  relations: [
    { id: 'till-menu', from: 'till', to: 'menu', kind: 'association', navigable: true, toMultiplicity: '1', field: 'menu' },
    { id: 'till-happy-hour', from: 'till', to: 'happyHour', kind: 'association', navigable: true, toMultiplicity: '1', field: 'happyHour' },
    { id: 'till-printer', from: 'till', to: 'printer', kind: 'association', navigable: true, toMultiplicity: '1', field: 'printer' },
  ],
};

/** Startup and the first sale: Main builds the graph leaves first, then uses it. */
const wiringSequence: SequenceSpec = {
  participants: [
    { id: 'main', label: 'main: Main' },
    { id: 'clock', label: 'clock: Clock' },
    { id: 'happyHour', label: 'happyHour: HappyHour' },
    { id: 'printer', label: 'printer: ReceiptPrinter' },
    { id: 'till', label: 'till: Till' },
  ],
  messages: [
    { from: 'main', to: 'clock', label: 'Clock.system(LONDON)', kind: 'create', caption: 'Startup. Main creates the one clock the café will use, set to London time.' },
    { from: 'main', to: 'happyHour', label: 'new HappyHour(clock)', kind: 'create', caption: 'Main builds the helpers first and hands each the same clock. The breakfast menu is built the same way.' },
    { from: 'main', to: 'printer', label: 'new ReceiptPrinter(clock)', kind: 'create', caption: 'Every object that needs the time gets it from this one clock.' },
    { from: 'main', to: 'till', label: 'new Till(menu, happyHour, printer)', kind: 'create', caption: 'The till comes last, because it needs the helpers. Objects are built leaves first, so every constructor gets finished parts.' },
    { from: 'main', to: 'till', label: 'ring("latte", 450)', kind: 'sync', caption: 'At 3:30 pm, a latte is rung up.' },
    { from: 'till', to: 'happyHour', label: 'priceCents(450)', kind: 'sync', caption: 'The till asks its happy hour for the price, exactly as before.' },
    { from: 'happyHour', to: 'clock', label: 'instant()', kind: 'sync', caption: 'LocalTime.now(clock) asks the injected clock, not the computer, what time it is.' },
    { from: 'clock', to: 'happyHour', label: '15:30', kind: 'return', caption: 'In London it is 15:30. A test clock could answer any time it likes.' },
    { from: 'happyHour', to: 'till', label: '225', kind: 'return', caption: 'Happy hour is on, so the latte costs half.' },
    { from: 'till', to: 'printer', label: 'print("latte", 225)', kind: 'sync', caption: 'The printer stamps the receipt with the time from the same clock.' },
    { from: 'printer', to: 'till', label: '"15:30 latte 225"', kind: 'return', caption: 'One clock means the price and the receipt never disagree about the time.' },
    { from: 'till', to: 'main', label: '"15:30 latte 225"', kind: 'return', caption: 'The till never learned where its helpers came from. It used what it was handed.' },
  ],
};

/** What a class should create itself, and what it should be handed. */
const newOrInjectTree: DecisionNode = {
  id: 'value',
  question: 'Is it built from this call’s own data?',
  options: [
    {
      label: 'Yes',
      next: {
        id: 'new-value',
        recommendation: 'Create it with new, right there',
        reason: 'An Order, a receipt line or a StringBuilder carries data, not a choice. Making it inside the method hides nothing.',
      },
    },
    {
      label: 'No',
      next: {
        id: 'outside',
        question: 'Does it reach outside, or must tests control it?',
        options: [
          {
            label: 'Yes',
            next: {
              id: 'inject',
              recommendation: 'Inject it through the constructor',
              reason: 'Clocks, databases, random numbers and payment gateways differ between production and tests. The composition root picks the real one; a test passes a fake.',
            },
          },
          {
            label: 'No',
            next: {
              id: 'state',
              question: 'Does it hold shared state or vary by setup?',
              options: [
                {
                  label: 'Yes',
                  next: {
                    id: 'inject-shared',
                    recommendation: 'Inject it too',
                    reason: 'Whoever creates an object decides who shares it. A counter or a cache that several objects must share has to come from outside.',
                  },
                },
                {
                  label: 'No',
                  next: {
                    id: 'constant',
                    recommendation: 'A private constant is fine',
                    reason: 'A formatter or a fixed rule has no state and never varies, like the receipt printer’s DateTimeFormatter.',
                  },
                },
              ],
            },
          },
        ],
      },
    },
  ],
};

const HELPER_ORDER = ['Till.java', 'BreakfastMenu.java', 'HappyHour.java', 'ReceiptPrinter.java', 'Main.java', 'TillTest.java'];

const before = unitFiles(`${U}/before`, { order: HELPER_ORDER });
const beforeChanged = unitFiles(`${U}/before-changed`, { order: HELPER_ORDER });
const after = unitFiles(`${U}/after`, { order: HELPER_ORDER });
const afterChanged = unitFiles(`${U}/after-changed`, { order: HELPER_ORDER });

export const dependencyInjectionLesson: StandardLesson = {
  id: 'dependency-injection',
  module: 'm3',
  order: 6,
  number: '3.6',
  title: 'Dependency injection by hand',
  idea: 'A class should be handed its collaborators through its constructor instead of creating them, and one composition root should build the whole object graph.',
  minutes: 14,
  prerequisites: ['classes-objects', 'dip'],
  outcomes: [
    'Replace the hidden `new` calls and system-clock reads in a service with constructor injection.',
    'Wire an object graph in one composition root, and swap in a fixed clock or a fake repository for tests.',
    'Explain in an interview what to inject and what to create, and what a framework such as Spring adds.',
  ],
  analogy: {
    title: 'A restaurant and its suppliers',
    body: "A restaurant doesn't farm its own vegetables or raise its own chickens. Suppliers deliver the ingredients, and the kitchen cooks with whatever arrives. To switch to an organic farm, the owner changes the supplier, and the chefs keep cooking the same dishes.\n\nA service that creates its own collaborators is a restaurant that insists on farming: every change of ingredient means changing the kitchen. Dependency injection lets the service cook with what it is handed, while one person, the composition root, deals with the suppliers.",
  },
  pain: {
    story:
      "Daily Grind's `Till` rings up sales with three helpers: a `BreakfastMenu` that stops selling bacon rolls at 11 am, a `HappyHour` that halves prices from 3 pm to 5 pm, and a `ReceiptPrinter` that puts the time on every receipt. The till builds all three itself, and each helper asks the system clock for the time whenever it needs it. Everything works, but what a receipt says depends on when it is printed, so even `Main` prints only the item.",
    code: unitFiles(`${U}/pain`, { order: HELPER_ORDER }),
    changeRequest: '"The café\'s software is moving to a cloud server that runs on Coordinated Universal Time (UTC). Breakfast, happy hour and receipts must stay on London time."',
    hurts: [
      'Three helpers read the clock on their own, so the time zone has to be fixed in three files, and missing one prints receipts an hour off, but only in summer.',
      '`Till` builds its helpers with `new`, so nothing outside it can hand it a different clock, menu or printer.',
      'The happy-hour price and the breakfast cut-off have no tests. A test cannot choose what time it is, so the best it can say is "450 or 225".',
    ],
  },
  steps: [
    {
      title: 'Spot the hidden new',
      md: 'Look at how `Till` gets its helpers: it builds them itself, with `new`, in its field declarations. Each helper then calls `LocalTime.now()`, a second choice made in secret: "the computer’s clock, in the computer’s time zone". A class that creates its collaborators decides which ones it gets, so nobody else can choose, not the café in London and not a test that needs it to be 3:30 pm. Each of these is a [[hidden dependency]].',
      diagram: {
        kind: 'umlCode',
        title: 'Till builds its own helpers',
        diagram: painDiagram,
        files: unitFiles(`${U}/pain`, { only: ['Till.java', 'BreakfastMenu.java', 'HappyHour.java', 'ReceiptPrinter.java'] }),
        caption: 'The filled diamonds say Till creates and owns its helpers. Hover an arrow to find the new that creates it.',
      },
    },
    {
      title: 'Ask for collaborators in the constructor',
      md: '[[dependency injection|Dependency injection]] means a class receives its [[collaborator|collaborators]] instead of creating them. The plainest form is [[constructor injection]]: list them as constructor parameters, check each with `Objects.requireNonNull`, and keep them in `private final` fields. The till is now complete from the moment it exists, and its constructor lists everything it depends on. The three helpers get the same treatment, each asking for a [[Clock|java.time.Clock]].',
      diagram: {
        kind: 'umlCode',
        title: 'Till and its helpers, all injected',
        diagram: injectedDiagram,
        files: unitFiles(`${U}/example`, { only: ['Till.java', 'BreakfastMenu.java', 'HappyHour.java', 'ReceiptPrinter.java'] }),
        caption: 'Plain arrows instead of diamonds: Till uses the helpers it is given. Each helper keeps the clock it is given in a final field.',
      },
    },
    {
      title: 'Build the object graph in one place',
      md: 'If no class creates its collaborators, someone still has to. That someone is the [[composition root]]: one place, usually `Main`, that creates the objects and wires them into an [[object graph]]. It is the only code that knows which clock the till runs on, so the time-zone change lands there and nowhere else. Step through the startup and the first sale.',
      diagram: { kind: 'sequence', spec: wiringSequence, caption: 'Main builds the graph leaves first, then hands over the first sale.', title: 'Sequence of startup and the first sale' },
      callout: {
        tone: 'intuition',
        md: 'A test is just another composition root. `TillTest` builds the same classes but hands them `Clock.fixed(...)`, a clock stopped at any moment it likes, so the happy-hour price finally gets a test that passes at any hour. The fixed clock is a [[test double]] that the Java Development Kit (JDK) ships for you.',
      },
    },
    {
      title: 'New it or inject it?',
      md: 'Injection is not a ban on `new`. Values built from a call’s own data, such as an `Order` or a receipt line, are fine to create on the spot. Inject what reaches outside the program or what tests must control, and anything several objects must share. Answer the questions for each object a class needs.',
      diagram: { kind: 'decision', title: 'Create it, or have it handed in?', tree: newOrInjectTree, caption: 'Follow the questions for one object; the path ends in a recommendation and the reason for it.' },
    },
    {
      title: 'Frameworks automate the wiring',
      md: 'In an application with hundreds of services, the composition root gets long. A [[dependency injection container]], such as the one in the [[Spring Framework]], writes it for you: you mark classes with annotations such as `@Service`, and at startup Spring creates each one, calling its constructor with the objects whose types match the parameters. The classes look exactly as they do here, with final fields set by constructors. Learn the wiring by hand first, and the framework holds no mystery.',
      diagram: {
        kind: 'table',
        columns: ['', 'By hand', 'With a container such as Spring'],
        rows: [
          ['Who calls the constructors', 'Main, the composition root', 'The container, at startup'],
          ['How collaborators are chosen', 'You pass them in', 'By matching constructor parameter types'],
          ['A missing collaborator shows up', 'As a compile error', 'As an error when the app starts'],
          ['A good fit for', 'Small apps, libraries, interviews', 'Large apps with many services'],
        ],
        caption: 'The same constructor injection, wired by you or by a framework.',
      },
    },
  ],
  example: {
    intro:
      'Six files: three helpers that each take a `Clock`, a `Till` that takes the helpers, a `Main` that wires two tills with fixed clocks, and the tests. Turn on line notes for the reasoning behind each line.',
    files: unitFiles(`${U}/example`, { order: HELPER_ORDER }),
    mainClass: 'dailygrind.happyhour.Main',
    lineNotes: {
      'dailygrind/happyhour/Till.java:7': 'A final field with no initializer: the till does not choose its own helpers.',
      'dailygrind/happyhour/Till.java:11': 'Constructor injection. The parameter list is an honest list of everything the till needs.',
      'dailygrind/happyhour/Till.java:12': 'Fail fast: a till built without a menu breaks here, not halfway through a sale.',
      'dailygrind/happyhour/Till.java:21': 'The till uses its collaborators exactly as before. Only where they come from changed.',
      'dailygrind/happyhour/BreakfastMenu.java:22': 'The breakfast cut-off reads the injected clock, so its test needs no waiting either.',
      'dailygrind/happyhour/HappyHour.java:11': 'The clock is a collaborator like any other, so it arrives through the constructor.',
      'dailygrind/happyhour/HappyHour.java:18': 'LocalTime.now(clock) asks the injected clock, so whoever built this object decides what time it is.',
      'dailygrind/happyhour/ReceiptPrinter.java:10': 'A formatter has no state and never varies, so a constant is fine. Not everything needs injecting.',
      'dailygrind/happyhour/Main.java:12': 'Main is the composition root. It alone decides which clock each till runs on.',
      'dailygrind/happyhour/Main.java:26': 'The whole object graph in one line: the helpers first, then the till that needs them.',
      'dailygrind/happyhour/TillTest.java:36': 'A test is another composition root, with a fixed clock as its fake.',
    },
    output: unitOutput(`${U}/example`),
    notes: [
      {
        tone: 'javaNote',
        md: 'A live café would build its till with `Clock.system(ZoneId.of("Europe/London"))`. The example uses `Clock.fixed(...)` so its output is the same on every run, the same trick the tests use.',
      },
    ],
  },
  beforeAfter: {
    intro: 'Here is the change both ways. Before, every helper reads the system clock and the till builds its own helpers; after, every collaborator arrives through a constructor, and `Main` builds them all. Then move each version to London time.',
    changeRequest: '"The café\'s software is moving to a cloud server that runs on Coordinated Universal Time (UTC). Breakfast, happy hour and receipts must stay on London time."',
    before,
    beforeChanged,
    after,
    afterChanged,
    filesTouched: { before: countTouched(before, beforeChanged), after: countTouched(after, afterChanged) },
    summary:
      'Before, London time means editing `BreakfastMenu`, `HappyHour` and `ReceiptPrinter`, each of which reads the clock on its own. After, it edits one line in `Main`, the composition root: `Clock.system(ZoneId.of("Europe/London"))`. The tests did not change, because they never used the system clock.',
  },
  exerciseId: 'dependency-injection-clock',
  visualizerIds: [],
  tryIt:
    "Daily Grind's `StampService` gives a free drink for five loyalty stamps earned in the last 30 days. It builds its own `SqlStampRepository` and calls `Instant.now()` itself, so nobody can test the 30-day rule without waiting a month. Inject a `StampRepository` and a `Clock` through its constructor, and make `Main` the composition root; the tests then hand in a fixed clock and a fake repository with stamps from last month.",
  whenToUse: {
    useWhen: [
      'A class needs a collaborator that reaches outside: a database, a clock, a random number generator or a network call.',
      'Tests need to swap a collaborator for a fake, or to control time or randomness.',
      'Several objects must share one instance, such as one connection pool or one clock.',
    ],
    avoidWhen: [
      'The object is a value built from the call’s own data, such as `new Order(...)` or a `StringBuilder`.',
      'The helper has fixed behavior and no state, such as a `DateTimeFormatter` constant.',
      'A short script, where wiring by hand adds lines and nothing else.',
    ],
    costs: [
      'Constructors with many parameters, which make every dependency visible, sometimes uncomfortably so.',
      'Someone has to write and maintain the wiring in the composition root.',
      'To see which implementation runs, you look in the composition root, not in the class.',
    ],
    alternatives: [
      '[[setter injection|Setter injection]], for optional collaborators that have a sensible default.',
      'A method parameter, when only one method needs the collaborator, as `Collections.shuffle(list, random)` does.',
      'A factory or a `Supplier`, when the class must create fresh collaborators while it runs.',
      'A [[service locator]] that classes ask for their collaborators; it hides dependencies, so prefer injection.',
    ],
    comparison: {
      caption: 'Four ways for a class to get a collaborator.',
      columns: ['Style', 'How the class gets it', 'Trade-off'],
      rows: [
        ['Constructor injection', 'Constructor parameters', 'Complete and final from the start; the default choice'],
        ['Setter injection', 'A setter called after construction', 'Fits optional collaborators; the object can be used half-built'],
        ['Field injection', 'A framework sets a private field', 'Short, but hides dependencies and needs the framework in tests'],
        ['Service locator', 'The class asks a registry', 'Hides dependencies inside method bodies; avoid it'],
      ],
    },
  },
  inTheJdk: [
    {
      api: '`java.time.Clock`',
      explanation: 'The Java Development Kit (JDK) designed `Clock` to be injected. Its documentation calls passing a `Clock` into any method that needs the current instant best practice, and `LocalTime.now(clock)`, `Instant.now(clock)` and the rest accept one; `Clock.fixed` and `Clock.offset` make clocks for tests.',
    },
    {
      api: '`new TreeMap<>(comparator)` and `new PriorityQueue<>(comparator)`',
      explanation: 'Constructor injection in the collections: you hand the map or the queue the ordering it should use, instead of it deciding for itself.',
    },
    {
      api: '`Collections.shuffle(list, random)`',
      explanation: 'Method injection: pass a `Random` with a fixed seed, and the shuffle is the same on every run, which is how you test code that shuffles.',
    },
  ],
  interview: {
    whenToMention:
      'Whenever a class in your design needs a clock, a repository, a payment gateway or any other collaborator. Say that it receives them through its constructor and that one composition root wires the objects together; bring up a framework only if the interviewer asks.',
    sayItLikeThis: [
      '`Till` won’t create its helpers. It takes them in its constructor, so a test can pass a fixed clock.',
      '`Main` is the composition root: it creates the clock, the repository and the services, and it’s the only place that knows which implementations we run.',
      'In production, Spring could do this wiring, but the classes would look the same: final fields set by constructors.',
    ],
    followUps: [
      {
        q: 'Why constructor injection rather than setters or field injection?',
        a: 'The object is complete and valid the moment it exists, its fields can be final, and its constructor lists every dependency. Setters allow a half-built object, and field injection hides the dependencies and needs a framework even in tests.',
      },
      {
        q: "Isn't a constructor with seven parameters a problem?",
        a: 'It’s a signal. The class probably has too many responsibilities, and injection just made that visible. Split the class, or group collaborators that always travel together, rather than hiding them behind a locator.',
      },
      {
        q: 'How do you test code that depends on the current time?',
        a: 'Inject a `java.time.Clock` and call `LocalDate.now(clock)` and its friends. In tests, pass `Clock.fixed(...)` for an exact moment, or `Clock.offset(...)` to move time forward.',
      },
    ],
    redFlags: [
      'A service that creates its database, gateway or other collaborators with `new` in its fields or methods.',
      '`LocalDateTime.now()` or `System.currentTimeMillis()` buried in business logic.',
      'A static service locator or singleton that classes call to fetch their collaborators.',
      'Tests that pass only at certain times of day, or that need a real database.',
    ],
  },
  mistakes: [
    'Injecting the clock but still calling `LocalTime.now()` without it somewhere else in the class, so time is only half under control.',
    'Adding a convenience constructor that creates the defaults, such as `Till() { this(new BreakfastMenu(...), ...); }`, which hides the dependencies again.',
    'Wiring in many places: each class that needs a till builds its own, so the composition is scattered and objects that should be shared are duplicated.',
    'Injecting things that should simply be created, such as an `Order` or a `StringBuilder` used inside one method.',
    'Reaching for a framework before understanding the wiring it automates; the constructors look the same either way.',
  ],
  quiz: [
    {
      kind: 'predictOutput',
      id: 'di-q1',
      prompt: 'Two tills are handed one shared counter, and the patio till builds its own. What does this print?',
      snippetId: 'dependency-injection-shared-counter',
      distractors: ['1 2 1', '4 4 4', '3 3 0'],
      distractorWhy: [
        'front and kiosk were handed the same `Counter` object, so each sees all three of their sales, not just its own.',
        'patio used the no-argument constructor, which made a new `Counter` just for itself, so its sale never reaches the shared one.',
        'patio did sell once, and it counted that sale on its own `Counter`.',
      ],
      why: 'Whoever creates an object decides who shares it. `main` created one `Counter` and handed it to front and kiosk; patio created its own, so it saw only its own sale.',
    },
    {
      kind: 'single',
      id: 'di-q2',
      prompt: 'Why could the first `TillTest` not check the happy-hour price?',
      options: [
        { text: '`Till` built its own `HappyHour`, which read the system clock, so the test had no way to choose the time.', correct: true, why: 'The clock was a hidden dependency. With no way to hand one in, the test could only accept "450 or 225".' },
        { text: 'JUnit tests cannot run code that uses `java.time`.', correct: false, why: 'They can. The problem was that nothing let the test decide what the current time is.' },
        { text: '`HappyHour.priceCents` was not public.', correct: false, why: 'It was public. Visibility was never the issue; control over time was.' },
        { text: 'Happy hour lasts two hours, so a test would time out waiting for it.', correct: false, why: 'Tests never wait for real time. With an injected clock, the test sets the time instantly.' },
      ],
    },
    {
      kind: 'order',
      id: 'di-q3',
      prompt: 'Put the composition root’s steps in the order `Main` runs them.',
      items: [
        'Create the clock with Clock.system(london)',
        'Create the menu, the happy hour and the printer, handing each the clock',
        'Create the till, handing it the three helpers',
        'Ring up the first sale',
      ],
      why: 'A constructor needs finished parts, so the graph is built leaves first: the clock, then what needs the clock, then what needs those. Using the graph comes last.',
    },
    {
      kind: 'multi',
      id: 'di-q4',
      prompt: 'A `RefundService` uses all of these. Which should it receive through its constructor instead of creating?',
      options: [
        { text: 'The `Clock` that dates each refund', correct: true, why: 'Time reaches outside the program, and tests must control it.' },
        { text: 'The `PaymentGateway` that sends the money back', correct: true, why: 'It talks to the outside world, and tests need a fake that sends nothing.' },
        { text: 'The `RefundRepository` that stores refunds', correct: true, why: 'Storage is a detail the composition root should choose, and every service should share the same one.' },
        { text: 'The `Refund` record it builds for each request', correct: false, why: 'A value built from the call’s own data is fine to create with `new` inside the method.' },
        { text: 'A `StringBuilder` used to format the confirmation message', correct: false, why: 'A short-lived helper inside one method holds no choice worth injecting.' },
      ],
    },
    {
      kind: 'single',
      id: 'di-q5',
      prompt: 'What does a dependency injection container such as Spring add to constructor injection?',
      options: [
        { text: 'It creates the objects at startup and calls each constructor with collaborators that match its parameter types.', correct: true, why: 'That is the wiring you write by hand in `Main`, automated. The classes themselves stay the same.' },
        { text: 'It replaces constructor injection, because Spring only supports field injection.', correct: false, why: 'Spring supports constructor injection and recommends it for required collaborators.' },
        { text: 'It makes interfaces unnecessary.', correct: false, why: 'A container wires whatever types you declare. Whether to use interfaces is still your design decision.' },
        { text: 'It removes the need for a composition root.', correct: false, why: 'The container becomes the composition root, set up with annotations or configuration classes. The decisions still live in one place.' },
      ],
    },
  ],
  takeaways: [
    'Don’t let a class create its collaborators; ask for them in the constructor and keep them in final fields.',
    'Wire the whole object graph in one composition root, usually `Main`, so swapping an implementation edits one place.',
    'Inject what reaches outside or what tests must control, like clocks and repositories, and simply create values built from the call’s data.',
  ],
  deeper: [
    {
      title: 'setter and method injection',
      blocks: [
        {
          kind: 'prose',
          md: 'Setter injection passes a collaborator through a setter after construction; use it only for optional collaborators with a sensible default. Method injection passes it as a parameter to the one method that needs it, as `Collections.shuffle(list, random)` does. Both are dependency injection, and constructor injection stays the default because it gives a complete object.',
        },
      ],
    },
    {
      title: 'thread safety',
      blocks: [
        {
          kind: 'prose',
          md: 'Constructor injection pairs well with threads. The fields are `final`, and the Java memory model guarantees that every thread sees final fields correctly set once the constructor has finished, as long as `this` does not escape during construction. A shared collaborator, such as one repository used by every till, must be thread-safe itself, because the composition root hands the same instance to all of them.',
        },
      ],
    },
    {
      title: 'modern Java: InstantSource',
      blocks: [
        {
          kind: 'prose',
          md: 'Since Java 17, `java.time.InstantSource` is the smaller interface behind `Clock`: just `instant()` and `millis()`, with no time zone. Inject it when a class only needs timestamps, such as the stamp service in the exercise, and keep `Clock` when, like the happy hour, a class needs local time in a zone. `InstantSource.fixed(...)` makes test sources the same way.',
        },
      ],
    },
    {
      title: 'the classic form, before java.time',
      blocks: [
        {
          kind: 'prose',
          md: 'Before Java 8 there was no `java.time` and no `Clock`. Teams wrote a one-method interface such as `interface TimeSource { long now(); }`, wrapped `System.currentTimeMillis()` in a class that implemented it, and injected that, which is exactly what `Clock` packages up.',
        },
      ],
    },
  ],
  flashcards: [
    { front: 'What is dependency injection?', back: 'Giving an object its collaborators from outside, usually through its constructor, instead of letting it create them.' },
    { front: 'What is a composition root?', back: 'The one place, usually Main, that creates the objects and wires them together into an object graph.' },
    { front: 'Why is constructor injection the default?', back: 'The object is complete from the start, its fields can be final, and its constructor lists every dependency.' },
    { front: 'How do you test code that depends on the current time?', back: 'Inject a java.time.Clock; in tests, pass Clock.fixed(...) or Clock.offset(...).' },
    { front: 'Should a service create an Order with new inside a method?', back: 'Yes. Values built from the call’s data are fine to create; inject collaborators that reach outside or that tests must swap.' },
    { front: 'What does a container such as Spring add?', back: 'It calls the constructors for you at startup, matching parameters by type. The classes stay the same.' },
  ],
  glossaryTerms: [
    'dependency-injection',
    'constructor-injection',
    'composition-root',
    'object-graph',
    'hidden-dependency',
    'clock',
    'collaborator',
    'test-double',
    'dependency-injection-container',
    'spring-framework',
    'setter-injection',
    'service-locator',
    'composition',
    'final-keyword',
    'fail-fast',
    'thread-safe',
  ],
  related: ['dip', 'program-to-interface', 'testing-design', 'factory-method', 'singleton', 'service-layer'],
};

export default dependencyInjectionLesson;
