import type { DecisionNode, PatternScenePreset, SequenceSpec, StandardLesson, UmlDiagram } from '../types';
import { countTouched, unitFile, unitFiles, unitOutput } from '../java';

const U = 'lessons/lesson-5-2-singleton';

/** The Singleton structure as the example writes it: a private constructor, a holder, and clients. */
export const singletonDiagram: UmlDiagram = {
  classes: [
    {
      id: 'numbers',
      name: 'OrderNumbers',
      kind: 'class',
      x: 48,
      y: 1,
      fields: [{ visibility: '-', name: 'last', type: 'AtomicInteger', isFinal: true }],
      methods: [
        { visibility: '-', name: 'OrderNumbers', params: '', returns: '' },
        { visibility: '+', name: 'getInstance', params: '', returns: 'OrderNumbers', isStatic: true },
        { visibility: '+', name: 'next', params: '', returns: 'int' },
      ],
    },
    {
      id: 'holder',
      name: 'Holder',
      kind: 'class',
      x: 48,
      y: 24,
      fields: [{ visibility: '-', name: 'INSTANCE', type: 'OrderNumbers', isStatic: true, isFinal: true }],
      methods: [],
    },
    {
      id: 'register',
      name: 'Register',
      kind: 'class',
      x: 2,
      y: 2,
      fields: [],
      methods: [{ visibility: '+', name: 'takeOrder', params: 'drink: String', returns: 'String' }],
    },
    {
      id: 'kiosk',
      name: 'Kiosk',
      kind: 'class',
      x: 2,
      y: 18,
      fields: [],
      methods: [{ visibility: '+', name: 'takeOrder', params: 'drink: String', returns: 'String' }],
    },
  ],
  relations: [
    { id: 'holds', from: 'holder', to: 'numbers', kind: 'association', navigable: true, label: 'INSTANCE', toMultiplicity: '1' },
    { id: 'r-register', from: 'register', to: 'numbers', kind: 'dependency', label: 'getInstance()' },
    { id: 'r-kiosk', from: 'kiosk', to: 'numbers', kind: 'dependency', label: 'getInstance()' },
  ],
  stages: [
    { caption: 'The singleton role: a private constructor, so no other class can call new OrderNumbers().', add: ['numbers'], focus: ['numbers'] },
    { caption: 'The one instance lives in a static final field, here inside a nested Holder class. Step 3 shows why.', add: ['holder', 'holds'], focus: ['holder'] },
    { caption: 'Clients never call new. They ask the static getInstance(), and every one of them gets the same object.', add: ['register', 'kiosk', 'r-register', 'r-kiosk'], focus: ['r-register', 'r-kiosk'] },
  ],
};

/** The injected alternative: one plain counter per shop, passed to both tills. */
const injectedDiagram: UmlDiagram = {
  classes: [
    {
      id: 'shop',
      name: 'Shop',
      kind: 'class',
      x: 2,
      y: 9,
      fields: [
        { visibility: '-', name: 'register', type: 'Register', isFinal: true },
        { visibility: '-', name: 'kiosk', type: 'Kiosk', isFinal: true },
      ],
      methods: [{ visibility: '+', name: 'Shop', params: '', returns: '' }],
    },
    {
      id: 'register',
      name: 'Register',
      kind: 'class',
      x: 36,
      y: 2,
      fields: [{ visibility: '-', name: 'numbers', type: 'OrderNumbers', isFinal: true }],
      methods: [
        { visibility: '+', name: 'Register', params: 'numbers: OrderNumbers', returns: '' },
        { visibility: '+', name: 'takeOrder', params: 'drink: String', returns: 'String' },
      ],
    },
    {
      id: 'kiosk',
      name: 'Kiosk',
      kind: 'class',
      x: 36,
      y: 22,
      fields: [{ visibility: '-', name: 'numbers', type: 'OrderNumbers', isFinal: true }],
      methods: [
        { visibility: '+', name: 'Kiosk', params: 'numbers: OrderNumbers', returns: '' },
        { visibility: '+', name: 'takeOrder', params: 'drink: String', returns: 'String' },
      ],
    },
    {
      id: 'numbers',
      name: 'OrderNumbers',
      kind: 'class',
      x: 84,
      y: 12,
      fields: [{ visibility: '-', name: 'last', type: 'AtomicInteger', isFinal: true }],
      methods: [{ visibility: '+', name: 'next', params: '', returns: 'int' }],
    },
  ],
  relations: [
    { id: 'owns-register', from: 'shop', to: 'register', kind: 'composition' },
    { id: 'owns-kiosk', from: 'shop', to: 'kiosk', kind: 'composition' },
    { id: 'register-numbers', from: 'register', to: 'numbers', kind: 'association', navigable: true, label: 'numbers', toMultiplicity: '1' },
    { id: 'kiosk-numbers', from: 'kiosk', to: 'numbers', kind: 'association', navigable: true, label: 'numbers', toMultiplicity: '1' },
  ],
};

/** Step 2: two tills race through an unguarded getInstance(), then through a synchronized one. */
export const singletonRaceScene: PatternScenePreset = {
  title: 'Two tills race for the counter',
  nodes: [
    { id: 'laneA', kind: 'lane', label: 'register thread', x: 2, y: 2, w: 36, h: 12 },
    { id: 'laneB', kind: 'lane', label: 'kiosk thread', x: 2, y: 18, w: 36, h: 12 },
    { id: 'tillA', kind: 'item', label: 'calls getInstance()', x: 4, y: 6 },
    { id: 'tillB', kind: 'item', label: 'calls getInstance()', x: 4, y: 22 },
    { id: 'field', label: 'OrderNumbers.instance', lines: ['null'], x: 46, y: 2 },
    { id: 'counterA', label: 'a : OrderNumbers', lines: ['last: 0'], x: 78, y: 13 },
    { id: 'counterB', label: 'b : OrderNumbers', lines: ['last: 0'], x: 78, y: 27 },
  ],
  links: [
    { id: 'refA', from: 'tillA', to: 'counterA', dashed: true },
    { id: 'refB', from: 'tillB', to: 'counterB', dashed: true },
    { id: 'refB2', from: 'tillB', to: 'counterA', dashed: true },
    { id: 'fieldA', from: 'field', to: 'counterA' },
    { id: 'fieldB', from: 'field', to: 'counterB' },
  ],
  steps: [
    {
      caption: 'The register and the kiosk run on two threads, and both call getInstance() at the same moment. The static field is still null.',
      code: 'OrderNumbers numbers = OrderNumbers.getInstance();',
      focus: ['laneA', 'laneB', 'field'],
    },
    {
      caption: 'Each thread reads the field before either one writes it. Both see null, so both go on to build a counter.',
      code: 'if (instance == null) {',
      update: { tillA: { label: 'sees null' }, tillB: { label: 'sees null' } },
      signals: [{ path: ['tillA', 'field'], label: 'reads the field' }, { path: ['tillB', 'field'] }],
    },
    {
      caption: 'The register thread builds a counter and stores it in the field.',
      code: 'instance = new OrderNumbers();',
      add: ['counterA', 'refA', 'fieldA'],
      update: { field: { lines: ['points to a'] }, tillA: { label: 'built counter a' } },
      focus: ['counterA'],
    },
    {
      caption: 'The kiosk thread already passed the check, so it builds a second counter and overwrites the field. The register thread still holds the first one.',
      code: 'instance = new OrderNumbers();',
      add: ['counterB', 'refB', 'fieldB'],
      remove: ['fieldA'],
      update: { field: { lines: ['points to b'] }, tillB: { label: 'built counter b' } },
      focus: ['counterB'],
    },
    {
      caption: 'Each till takes a number from its own counter, so two customers are order #1. The timing has to line up for this to happen, which is why quick tests rarely catch it.',
      code: 'int order = numbers.next();',
      update: { counterA: { lines: ['last: 1'] }, counterB: { lines: ['last: 1'] }, tillA: { label: 'order #1' }, tillB: { label: 'order #1' } },
      signals: [
        { path: ['tillA', 'counterA'], label: 'next()' },
        { path: ['tillB', 'counterB'] },
        { path: ['counterA', 'tillA'], label: '1', back: true, wave: 1 },
        { path: ['counterB', 'tillB'], back: true, wave: 1 },
      ],
      badges: { counterB: 'a second counter' },
    },
    {
      caption: 'Now mark getInstance() synchronized and run the same race. Only one thread at a time may be inside the method, so the kiosk thread waits.',
      code: 'public static synchronized OrderNumbers getInstance() {',
      remove: ['counterA', 'counterB', 'refA', 'refB', 'fieldB'],
      update: {
        field: { lines: ['null'] },
        counterA: { lines: ['last: 0'] },
        tillA: { label: 'inside getInstance()' },
        tillB: { label: 'waits for the lock' },
      },
      focus: ['tillB'],
    },
    {
      caption: 'The register thread holds the lock, sees null and builds the only counter. It stores it and releases the lock on the way out.',
      code: 'instance = new OrderNumbers();',
      add: ['counterA', 'refA', 'fieldA'],
      update: { field: { lines: ['points to a'] }, tillA: { label: 'built counter a' } },
      focus: ['counterA'],
    },
    {
      caption: 'Now the kiosk thread gets the lock. The field is already set, so it skips the if and returns the same counter.',
      code: 'return instance;',
      add: ['refB2'],
      update: { tillB: { label: 'gets counter a' } },
      signals: [{ path: ['tillB', 'field', 'counterA'], label: 'same counter' }],
    },
    {
      caption: 'One counter, so the orders are #1 and #2. The holder idiom and an enum get the same guarantee from class initialization, without a lock on every call.',
      code: 'int order = numbers.next();',
      update: { counterA: { lines: ['last: 2'] }, tillA: { label: 'order #1' }, tillB: { label: 'order #2' } },
      signals: [
        { path: ['tillA', 'counterA'], label: 'next()' },
        { path: ['counterA', 'tillA'], label: '1', back: true, wave: 1 },
        { path: ['tillB', 'counterA'], wave: 2 },
        { path: ['counterA', 'tillB'], label: '2', back: true, wave: 3 },
      ],
      badges: { counterA: 'one counter for both' },
    },
  ],
};

/** Step 3: which safe form to pick, starting with whether to use the pattern at all. */
const formTree: DecisionNode = {
  id: 'fake',
  question: 'Must tests swap it for a fake?',
  options: [
    {
      label: 'Yes',
      next: {
        id: 'inject',
        recommendation: 'Skip the pattern: inject it',
        reason: 'Create one instance at startup and pass it to every class that needs it. Tests then pass in a fresh one or a fake, as in the last step.',
      },
    },
    {
      label: 'No',
      next: {
        id: 'enum',
        question: 'Can the class be an enum?',
        options: [
          {
            label: 'Yes',
            next: {
              id: 'enum-form',
              recommendation: 'An enum with one constant',
              reason: 'The shortest safe form. Java creates the constant once, and neither reflection nor serialization can make a second one.',
            },
          },
          {
            label: 'No',
            next: {
              id: 'costly',
              question: 'Is building it costly or often unneeded?',
              options: [
                {
                  label: 'No',
                  next: {
                    id: 'eager',
                    recommendation: 'An eager static final field',
                    reason: 'Built when the class is initialized, which happens once and safely. No lock and no null check.',
                  },
                },
                {
                  label: 'Yes',
                  next: {
                    id: 'holder',
                    recommendation: 'The holder idiom',
                    reason: 'A nested class holds the instance, so it is built on the first getInstance() call, once, and later calls take no lock.',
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

/** Step 4: the singleton's state leaks from one test into the next. */
const testSequence: SequenceSpec = {
  participants: [
    { id: 'first', label: 'first test' },
    { id: 'register', label: 'register: Register' },
    { id: 'numbers', label: 'OrderNumbers singleton' },
    { id: 'fresh', label: 'fresh: Register' },
    { id: 'second', label: 'second test' },
  ],
  messages: [
    { from: 'first', to: 'register', label: 'takeOrder("latte")', kind: 'sync', caption: 'The first test takes an order and expects order #1.' },
    { from: 'register', to: 'numbers', label: 'getInstance().next()', kind: 'sync', caption: 'Register reaches for the singleton itself. The test never sees that call.' },
    { from: 'numbers', to: 'register', label: '1', kind: 'return', caption: 'The counter starts at 1.' },
    { from: 'register', to: 'first', label: '#1', kind: 'return', caption: 'The first test passes.' },
    { from: 'second', to: 'fresh', label: 'takeOrder("mocha")', kind: 'sync', caption: 'The second test builds a brand-new Register and also expects order #1.' },
    { from: 'fresh', to: 'numbers', label: 'getInstance().next()', kind: 'sync', caption: 'A new Register, but the same singleton. Nothing reset the count.' },
    { from: 'numbers', to: 'fresh', label: '2', kind: 'return', caption: 'The counter still remembers the first test.' },
    {
      from: 'fresh',
      to: 'second',
      label: '#2',
      kind: 'return',
      caption: 'The second test fails, yet passes when it runs alone. Tests whose results depend on their order are the classic singleton smell.',
    },
  ],
};

const PAIN_ORDER = ['OrderNumbers.java', 'Register.java', 'Kiosk.java', 'Main.java'];
const SNAPSHOT_ORDER = ['OrderNumbers.java', 'Register.java', 'Kiosk.java', 'Shop.java', 'ShopTest.java', 'TwoShopsTest.java'];

const before = unitFiles(`${U}/before`, { order: SNAPSHOT_ORDER });
const beforeChanged = unitFiles(`${U}/before-changed`, { order: SNAPSHOT_ORDER });
const after = unitFiles(`${U}/after`, { order: SNAPSHOT_ORDER });
const afterChanged = unitFiles(`${U}/after-changed`, { order: SNAPSHOT_ORDER });

export const singletonLesson: StandardLesson = {
  id: 'singleton',
  module: 'm5',
  order: 2,
  number: '5.2',
  title: 'Singleton, and why you usually inject one instance instead',
  idea: 'A Singleton gives a class exactly one instance and one way to reach it; make a lazy one thread-safe, and prefer creating one instance at startup and injecting it, so tests stay independent.',
  minutes: 14,
  prerequisites: ['design-patterns-intro', 'dependency-injection', 'classes-objects'],
  outcomes: [
    'Write a Singleton in its eager, synchronized, holder-idiom and enum forms, and explain why an unguarded lazy one can create two instances.',
    'Explain why singletons make testing harder, in terms of global state and hidden dependencies.',
    'Replace a singleton with one instance created at startup and injected, and say in an interview when each fits.',
  ],
  analogy: {
    title: 'One control tower per airport',
    body: 'An airport has exactly one control tower, and every pilot talks to that same tower. Two towers giving orders could send two planes onto the same runway.\n\nNotice that the airport decides there is one tower, not the tower itself. A second airport simply gets its own tower, and that difference is where this lesson ends up.',
  },
  pain: {
    story:
      "Daily Grind's register numbers every order so the barista can call it out. Last month the café added a self-order kiosk, and the kiosk got its own `new OrderNumbers()`, just like the register. Each till counts correctly on its own, and each till's tests pass.",
    code: unitFiles(`${U}/pain`, { order: PAIN_ORDER }),
    changeRequest: '"Weekend mornings get a second register, and every till must share one sequence of order numbers."',
    hurts: [
      'The tills already clash: run the code, and the register and the kiosk both call out order #1.',
      'A second register would start a third count, because every `Register` makes its own `OrderNumbers`.',
      'Nothing prevents it. `OrderNumbers` has a public constructor, so any class can start a new count.',
    ],
  },
  steps: [
    {
      title: 'One instance, one way in',
      md: 'The [[Singleton pattern]] promises two things: a class has exactly one instance, and everyone reaches it the same way. The constructor becomes `private`, so no other class can call `new OrderNumbers()`, and a [[static-member|static]] method, `getInstance()`, hands out the one instance. The simplest version builds it when the class loads, in a `private static final` field, which is called eager creation.',
      diagram: {
        kind: 'uml',
        diagram: singletonDiagram,
        caption: '`OrderNumbers` plays the singleton role. `Register` and `Kiosk` are its clients: they ask `getInstance()` instead of calling `new`.',
        title: 'The Singleton structure',
      },
    },
    {
      title: 'Lazy creation can race',
      md: 'Building the instance only when someone first asks is [[lazy initialization]]. The obvious version checks `if (instance == null)` and then creates it, but those are two separate steps. When the register and the kiosk run on two [[thread|threads]] and call it at the same moment, both can pass the check before either one writes the field. That is a [[race condition]].',
      diagram: { kind: 'visualizer', id: 'singleton-race', preset: singletonRaceScene, caption: 'Two tills and an unguarded getInstance(), then the same race with synchronized.' },
    },
    {
      title: 'Close the race',
      md: 'There are three standard fixes. A [[synchronized]] `getInstance()` lets one thread in at a time, at the cost of a lock on every call. The [[holder idiom]] puts the instance in a nested class, and an [[enum]] with one constant lets Java build it; both rely on the [[jvm|Java Virtual Machine (JVM)]] initializing a class exactly once while other threads wait.',
      diagram: { kind: 'decision', title: 'Which singleton form?', tree: formTree, caption: 'Answer each question; the first one asks whether you need the pattern at all.' },
      callout: {
        tone: 'mistake',
        md: '[[double-checked locking|Double-checked locking]] tests the field, locks, then tests again. Without [[volatile]] on the field, another thread can see the reference before the constructor has finished and use a half-built object.',
      },
    },
    {
      title: 'The hidden cost: tests share it',
      md: "A singleton is global state. Its counter keeps counting from one test to the next, so a test that expects order #1 passes alone and fails after another test has run. And because `Register` calls `getInstance()` inside its own code, a [[hidden dependency]], a test can't hand it a fresh counter or a [[test double]].",
      diagram: { kind: 'sequence', spec: testSequence, caption: 'Two tests, two registers, one counter that never resets.', title: 'Sequence of two tests sharing a singleton' },
    },
    {
      title: 'One instance, passed in',
      md: 'Most of the time you want one instance, not a global one. Create a plain `OrderNumbers` once, in the [[composition root]], and hand it to each till through its constructor: [[constructor injection]]. The shop still has exactly one counter, tests build a fresh one for each case, and the rule "only one" moves out of the class and into the wiring, where it belongs.',
      diagram: {
        kind: 'uml',
        diagram: injectedDiagram,
        caption: 'Shop creates one OrderNumbers and passes it to both tills. Nothing is static, and a second shop simply gets a second counter.',
        title: 'One counter per shop, injected',
      },
    },
  ],
  example: {
    intro: 'The singleton from the steps, made lazy and thread-safe with the holder idiom, and the two tills that share it. Turn on line notes for the reasoning behind each line.',
    files: unitFiles(`${U}/example`, { order: PAIN_ORDER }),
    mainClass: 'dailygrind.numbers.Main',
    lineNotes: {
      'dailygrind/numbers/OrderNumbers.java:6': 'final states the intent: nobody extends a singleton.',
      'dailygrind/numbers/OrderNumbers.java:7': 'The counter itself must be thread-safe too. AtomicInteger hands out each number exactly once, even when two tills ask together.',
      'dailygrind/numbers/OrderNumbers.java:9': 'The heart of the pattern: no other class can call new OrderNumbers().',
      'dailygrind/numbers/OrderNumbers.java:12': 'A nested class is not initialized until something uses it, so loading OrderNumbers does not build the counter.',
      'dailygrind/numbers/OrderNumbers.java:13': "A class's static fields are initialized once, and the JVM makes other threads wait meanwhile. That is the whole thread-safety story, with no lock in the code.",
      'dailygrind/numbers/OrderNumbers.java:17': 'The first call initializes Holder. Every later call just reads a final field: no lock, no null check.',
      'dailygrind/numbers/OrderNumbers.java:21': 'incrementAndGet adds one and returns the new value in one indivisible step.',
      'dailygrind/numbers/Register.java:6': 'Register fetches the singleton itself. Convenient, but the dependency is hidden: nothing in its constructor mentions OrderNumbers.',
      'dailygrind/numbers/Main.java:9': 'The kiosk continues the same sequence: order #2, not a second order #1.',
      'dailygrind/numbers/Main.java:11': '== compares references. Both calls return the very same object.',
    },
    output: unitOutput(`${U}/example`),
  },
  beforeAfter: {
    intro: 'Here is the shop written both ways, each with its test: tills that call the singleton directly, and tills that are handed one counter. Then Daily Grind opens a second café, run by the same ordering system.',
    changeRequest: '"Daily Grind opens a second shop. Each shop numbers its own orders, starting from 1."',
    before,
    beforeChanged,
    after,
    afterChanged,
    filesTouched: { before: countTouched(before, beforeChanged), after: countTouched(after, afterChanged) },
    summary:
      'Before, "exactly one" is built into `OrderNumbers`, so a second shop turns it into a map of counters keyed by shop name, and `Register`, `Kiosk`, `Shop` and the test all change to pass the name along. After, each `new Shop()` already makes its own counter: the change adds one test and edits nothing.',
  },
  exerciseId: 'singleton-stamp-ledger',
  visualizerIds: ['singleton-race'],
  tryIt:
    "Daily Grind's `StampLedger` is a lazy singleton with an unguarded `getInstance()`, and stamps go missing when two tills start at once. Make it thread-safe with a synchronized method, the holder idiom or an enum. The concurrency test starts 16 tills together, 50 times over, and the animation replays the race.",
  whenToUse: {
    useWhen: [
      'Two instances would be a real bug, such as two counters handing out the same order number.',
      'The object is costly to build and is shared, mostly for reading, by the whole program.',
      'You do not control construction, so there is no startup code that could create one instance and pass it on.',
    ],
    avoidWhen: [
      'Tests need a fresh instance or a fake. Create one instance at startup and inject it.',
      '"Exactly one" is only true today, such as one shop, one database or one region.',
      'The instance holds mutable state that many threads change, unless that state is made thread-safe as well.',
    ],
    costs: [
      'Global state: any class can reach it and change it, so dependencies hide inside method bodies.',
      'State carries over from one test to the next, so tests start to depend on their order.',
      'Every caller is tied to the concrete class, so swapping in a fake means changing the singleton.',
    ],
    alternatives: [
      'One instance created in `Main`, the composition root, and passed through constructors.',
      'Singleton scope in a dependency injection container, such as a Spring bean: one per container, injected.',
      'A static method or a constant, when there is no state at all.',
    ],
    comparison: {
      caption: 'Ways to end up with one shared instance, compared.',
      columns: ['Form', 'When it is built', 'Safe on many threads', 'Easy to test'],
      rows: [
        ['Unguarded lazy', 'On the first call', 'No: two threads can build two', 'No'],
        ['Eager static final', 'When the class is initialized', 'Yes', 'No'],
        ['Synchronized method', 'On the first call', 'Yes, with a lock on every call', 'No'],
        ['Holder idiom', 'On the first call', 'Yes, with no lock after that', 'No'],
        ['Enum', 'When the class is initialized', 'Yes', 'No'],
        ['One instance, injected', 'At startup, in Main', 'Built before the threads start', 'Yes: pass in a fresh one'],
      ],
    },
  },
  inTheJdk: [
    {
      api: '`Runtime.getRuntime()`',
      explanation: 'Every call returns the one `Runtime` object of the running Java Virtual Machine. Its constructor is private, and the instance is built eagerly in a static field.',
    },
    {
      api: '`java.nio.file.FileSystems.getDefault()`',
      explanation: "Returns the same default file system on every call. In OpenJDK's source it is built lazily inside a nested holder class: the holder idiom in the Java Development Kit (JDK) itself.",
    },
    {
      api: '`java.util.logging.LogManager.getLogManager()`',
      explanation: 'The documentation says it plainly: there is a single global `LogManager` object, used to keep the logging configuration for the whole program.',
    },
    {
      api: '`System.console()`',
      explanation: 'Returns the one `Console` attached to the running program, if there is one, so every caller writes to the same terminal.',
    },
  ],
  interview: {
    whenToMention:
      'When the prompt says there is exactly one of something, such as one parking lot, one elevator controller or one logger. Name the Singleton, then say straight away how you will keep it testable: usually by creating one instance at startup and injecting it.',
    sayItLikeThis: [
      "There's exactly one counter per shop, so I'll create it once in `Main` and pass it to every till. That gives one instance without a global.",
      "If it has to be a true singleton, I'll use the holder idiom: lazy, thread-safe, and no lock on every call.",
      "I'd never ship the unguarded lazy version. Two threads can both see null and build two instances.",
    ],
    followUps: [
      {
        q: 'How do you make a lazy singleton thread-safe?',
        a: 'A synchronized getInstance() is the simplest. The holder idiom is lazy and takes no lock, because the JVM initializes the nested class once. An enum is the shortest, and it also survives serialization and reflection.',
      },
      {
        q: 'Why do some people call Singleton an anti-pattern?',
        a: 'Because it is global state. Any class can reach it, so dependencies hide inside method bodies, state leaks from one test into the next, and you cannot swap in a fake without changing the class.',
      },
      {
        q: 'What would you do instead?',
        a: 'Create one instance in the composition root and inject it through constructors. The program still has exactly one, but tests can pass a fresh one or a fake, and a second shop just gets a second instance.',
      },
    ],
    redFlags: [
      'An unguarded lazy getInstance() in code that several threads run.',
      'Double-checked locking without volatile.',
      'Making every service a singleton "because there is only one".',
      'A singleton holding mutable state with no thread safety of its own.',
    ],
  },
  mistakes: [
    'Writing the unguarded lazy version. Two threads can both see null and build two instances.',
    'Double-checked locking without `volatile`. Another thread can see the reference before the object is fully built.',
    'Making `getInstance()` thread-safe but not the instance. A shared counter still needs an `AtomicInteger` or a lock.',
    'Calling `getInstance()` deep inside classes. Pass the instance in, so the dependency shows in the constructor.',
    "Using a singleton as a bag of global settings that tests can't reset between runs.",
  ],
  quiz: [
    {
      kind: 'predictOutput',
      id: 'sgl-q1',
      prompt: 'Two parts of the program each ask for the order-number singleton. What does it print?',
      snippetId: 'singleton-shared-state',
      distractors: ['1\n2\n1\nfalse', '1\n2\n1\ntrue', '1\n1\n1\ntrue'],
      distractorWhy: [
        '`getInstance()` returns the existing object, not a new one, so the count continues and the two variables point at the same object.',
        'If both variables are the same object, the count cannot restart: the third call continues from 2.',
        'Each call to `next()` adds one to `last`, which lives in the one shared object, so the numbers climb.',
      ],
      why: 'Both variables hold the one instance. The kiosk continues from 2 to 3, and `==` confirms they are the same object.',
    },
    {
      kind: 'spotLines',
      id: 'sgl-q2',
      prompt: 'Two tills call `getInstance()` at the same moment. Click the two lines between which a thread can be paused, so that both tills build a counter.',
      file: unitFile(`${U}/quiz-spot`, 'OrderNumbers.java'),
      answerLines: [14, 15],
      why: {
        14: 'Both threads can read null here before either one has written the field.',
        15: 'Every thread that passed the check builds its own counter and writes it, and the later write replaces the earlier one.',
      },
    },
    {
      kind: 'single',
      id: 'sgl-q3',
      prompt: 'Why does the holder idiom need no lock?',
      options: [
        {
          text: 'The JVM initializes the nested class once, on first use, and makes other threads wait until it has finished',
          correct: true,
          why: 'Class initialization is already guarded by the JVM, so the idiom gets lazy, one-time creation without writing any locking code.',
        },
        { text: 'Static fields are always copied into each thread', correct: false, why: 'Static fields are shared by every thread. That sharing is exactly why creating one needs care.' },
        { text: 'The final keyword turns the field into a lock', correct: false, why: 'final means the field is assigned once. The safety comes from class initialization, not from the keyword.' },
        { text: 'It does need one; the lock is just hidden in getInstance()', correct: false, why: 'getInstance() only reads a field. The one-time guard lives in the JVM, around class initialization.' },
      ],
    },
    {
      kind: 'single',
      id: 'sgl-q4',
      prompt: 'Double-checked locking is written without `volatile` on the instance field. What can go wrong?',
      options: [
        {
          text: 'Another thread can see a non-null reference to an object whose constructor has not finished',
          correct: true,
          why: 'Without volatile, the write of the reference can become visible before the writes inside the constructor, so a thread skips the lock and uses a half-built object.',
        },
        { text: 'Two threads can both hold the lock at once', correct: false, why: 'A synchronized block still admits one thread at a time. The danger is the unlocked first check.' },
        { text: 'The code does not compile', correct: false, why: 'It compiles and usually works, which is what makes the bug dangerous.' },
        { text: 'getInstance() locks on every call', correct: false, why: 'Avoiding that lock is the point of the first check, and it works. The problem is what the first check can see.' },
      ],
    },
    {
      kind: 'multi',
      id: 'sgl-q5',
      prompt: 'Which of these make classes that use a singleton harder to test?',
      options: [
        { text: 'Its state carries over from one test to the next', correct: true, why: 'One test leaves the counter at 2, and the next test starts from there, so results depend on test order.' },
        {
          text: 'Classes call getInstance() inside their methods, so a test cannot pass in a fake',
          correct: true,
          why: 'The dependency is hidden in the method body, so there is no constructor parameter for the test to fill.',
        },
        { text: 'Resetting it between tests needs extra code, often reflection', correct: true, why: 'The exercise for this lesson has to clear the static field by reflection before each run.' },
        { text: 'Singletons run slower than ordinary objects', correct: false, why: 'Calling a method on a singleton costs the same as on any object. The trouble is global state, not speed.' },
      ],
    },
  ],
  takeaways: [
    'A Singleton guarantees one instance and one way to reach it: a private constructor and a static getInstance().',
    'Guard a lazy singleton with a synchronized method, the holder idiom or an enum; never with a bare null check.',
    'Global access hurts testing, so most of the time create one instance at startup and inject it.',
  ],
  deeper: [
    {
      title: 'the forms side by side',
      blocks: [
        {
          kind: 'prose',
          md: 'Here are the other forms in code. Eager creation is the simplest and is fine whenever building the object is cheap. Double-checked locking reads a [[volatile]] field once without a lock and locks only while the instance is missing; it is correct only from Java 5 on, when the memory model gave `volatile` its current meaning.',
        },
        {
          kind: 'code',
          files: unitFiles(`${U}/deeper-forms`, { order: ['EagerOrderNumbers.java', 'SynchronizedOrderNumbers.java', 'DoubleCheckedOrderNumbers.java', 'EnumOrderNumbers.java'] }),
          runnable: false,
          caption: 'Eager, synchronized, double-checked and enum singletons.',
        },
      ],
    },
    {
      title: 'thread safety of the instance itself',
      blocks: [
        {
          kind: 'prose',
          md: 'A safe `getInstance()` is only half the job. Every till shares the one object, so its own state must be [[thread-safe]] too: `OrderNumbers` uses an `AtomicInteger`, and the exercise\'s ledger uses a `ConcurrentHashMap`. A singleton with plain `int` or `HashMap` fields would hand out duplicate numbers even with a perfect `getInstance()`.',
        },
        {
          kind: 'callout',
          tone: 'simplification',
          md: 'The race animation shows two threads taking turns in a neat order. Real interleavings are messier: the compiler and the processor may also reorder writes, which is why double-checked locking needs `volatile` and why the safe forms lean on guarantees from the language.',
        },
      ],
    },
    {
      title: 'breaking a singleton with reflection or serialization',
      blocks: [
        {
          kind: 'prose',
          md: 'A private constructor stops honest code, not determined code. Reflection can call it after `setAccessible(true)`, and deserializing a `Serializable` singleton creates a fresh copy unless the class adds a `readResolve()` method that returns the instance. An enum resists both: Java refuses to create enum constants reflectively and deserializes them to the existing constant, which is why *Effective Java* calls a single-element enum the best way to write a singleton.',
        },
      ],
    },
    {
      title: 'singleton scope in dependency injection containers',
      blocks: [
        {
          kind: 'prose',
          md: 'Frameworks such as the [[Spring Framework]] make "one instance" a wiring choice. A Spring bean is singleton-scoped by default: the container creates one and injects it wherever it is needed, while the class itself is an ordinary class with a public constructor. That is the injected design from the last step, done by a [[dependency injection container]].',
        },
      ],
    },
    {
      title: 'the classic forms for older Java',
      blocks: [
        {
          kind: 'prose',
          md: 'The holder idiom works on every Java version, since it relies only on class initialization. Enums and `AtomicInteger` arrived in Java 5; before that, an enum singleton was impossible and a shared counter needed a `synchronized` method. Double-checked locking was broken before Java 5 even with `volatile`, so old code that uses it deserves a second look.',
        },
      ],
    },
  ],
  flashcards: [
    { front: 'What two things does the Singleton pattern promise?', back: 'Exactly one instance of a class, and one global way to reach it, usually a static getInstance().' },
    { front: 'Why can an unguarded lazy getInstance() build two instances?', back: 'Two threads can both read null before either one writes the field, so both build an instance.' },
    { front: 'How does the holder idiom stay lazy and thread-safe without a lock?', back: 'A nested class holds the instance. The JVM initializes that class once, on first use, and makes other threads wait.' },
    { front: 'Why does double-checked locking need volatile?', back: 'Without it, another thread may see the reference before the constructor has finished and use a half-built object.' },
    { front: 'Which singleton form does Effective Java recommend?', back: 'A single-element enum: short, thread-safe, and safe from serialization and reflection.' },
    { front: 'Why do singletons make testing hard?', back: 'Their state carries over between tests, and callers fetch them inside methods, so a test cannot pass in a fake.' },
    { front: 'What is the usual alternative to a Singleton?', back: 'Create one instance in the composition root and inject it through constructors.' },
  ],
  glossaryTerms: [
    'singleton-pattern',
    'lazy-initialization',
    'race-condition',
    'synchronized-keyword',
    'holder-idiom',
    'double-checked-locking',
    'volatile-keyword',
    'thread',
    'thread-safe',
    'hidden-dependency',
    'test-double',
    'composition-root',
    'constructor-injection',
    'static-member',
    'enum',
    'jvm',
    'dependency-injection-container',
  ],
  related: ['dependency-injection', 'factory-method', 'object-pool', 'flyweight', 'testing-design', 'why-concurrency'],
};

export default singletonLesson;
