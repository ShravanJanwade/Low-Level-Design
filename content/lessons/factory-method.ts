import type { DecisionNode, SequenceSpec, StandardLesson, UmlDiagram } from '../types';
import { countTouched, unitFiles, unitOutput } from '../java';

const U = 'lessons/lesson-5-3-factory-method';

/** The Factory Method structure: Checkout is the creator, each subclass picks its receipt. */
export const factoryMethodDiagram: UmlDiagram = {
  classes: [
    {
      id: 'checkout',
      name: 'Checkout',
      kind: 'abstract',
      x: 2,
      y: 2,
      fields: [{ visibility: '-', name: 'TAX_PERCENT', type: 'long', isStatic: true, isFinal: true }],
      methods: [
        { visibility: '+', name: 'finish', params: 'subtotalCents: long', returns: 'String' },
        { visibility: '#', name: 'createReceipt', params: 'totalCents: long', returns: 'Receipt', isAbstract: true },
      ],
    },
    {
      id: 'receipt',
      name: 'Receipt',
      kind: 'interface',
      x: 62,
      y: 2,
      fields: [],
      methods: [{ visibility: '+', name: 'deliver', params: '', returns: 'String', isAbstract: true }],
    },
    { id: 'counter', name: 'CounterCheckout', kind: 'class', x: 2, y: 20, fields: [], methods: [] },
    {
      id: 'printed',
      name: 'PrintedReceipt',
      kind: 'record',
      x: 52,
      y: 20,
      fields: [{ visibility: '-', name: 'totalCents', type: 'long', isFinal: true }],
      methods: [{ visibility: '+', name: 'deliver', params: '', returns: 'String' }],
    },
    {
      id: 'app',
      name: 'AppCheckout',
      kind: 'class',
      x: 14,
      y: 34,
      fields: [{ visibility: '-', name: 'email', type: 'String', isFinal: true }],
      methods: [],
    },
    {
      id: 'email',
      name: 'EmailReceipt',
      kind: 'record',
      x: 80,
      y: 34,
      fields: [
        { visibility: '-', name: 'address', type: 'String', isFinal: true },
        { visibility: '-', name: 'totalCents', type: 'long', isFinal: true },
      ],
      methods: [{ visibility: '+', name: 'deliver', params: '', returns: 'String' }],
    },
  ],
  relations: [
    { id: 'r-printed', from: 'printed', to: 'receipt', kind: 'realization' },
    { id: 'r-email', from: 'email', to: 'receipt', kind: 'realization' },
    { id: 'r-counter', from: 'counter', to: 'checkout', kind: 'inheritance' },
    { id: 'r-app', from: 'app', to: 'checkout', kind: 'inheritance' },
    { id: 'c-printed', from: 'counter', to: 'printed', kind: 'dependency', label: 'creates' },
    { id: 'c-email', from: 'app', to: 'email', kind: 'dependency', label: 'creates' },
  ],
  stages: [
    {
      caption: 'The product: one interface for every kind of receipt, with a concrete product for each channel.',
      add: ['receipt', 'printed', 'email', 'r-printed', 'r-email'],
      focus: ['receipt'],
    },
    { caption: 'The creator: Checkout runs the shared steps in finish() and leaves one of them, createReceipt(), abstract.', add: ['checkout'], focus: ['checkout'] },
    {
      caption: 'Concrete creators: each subclass overrides createReceipt() and makes its own product.',
      add: ['counter', 'app', 'r-counter', 'r-app', 'c-printed', 'c-email'],
      focus: ['c-printed', 'c-email'],
    },
  ],
};

/** Step 1: Checkout creates every receipt itself. */
const painDiagram: UmlDiagram = {
  classes: [
    {
      id: 'checkout',
      name: 'Checkout',
      kind: 'class',
      x: 2,
      y: 2,
      fields: [],
      methods: [{ visibility: '+', name: 'finish', params: 'subtotal: long, channel: String, email: String', returns: 'String' }],
    },
    { id: 'receipt', name: 'Receipt', kind: 'interface', x: 78, y: 1, fields: [], methods: [{ visibility: '+', name: 'deliver', params: '', returns: 'String', isAbstract: true }] },
    { id: 'printed', name: 'PrintedReceipt', kind: 'record', x: 36, y: 18, fields: [{ visibility: '-', name: 'totalCents', type: 'long', isFinal: true }], methods: [] },
    {
      id: 'email',
      name: 'EmailReceipt',
      kind: 'record',
      x: 66,
      y: 18,
      fields: [
        { visibility: '-', name: 'address', type: 'String', isFinal: true },
        { visibility: '-', name: 'totalCents', type: 'long', isFinal: true },
      ],
      methods: [],
    },
  ],
  relations: [
    { id: 'new-printed', from: 'checkout', to: 'printed', kind: 'dependency', label: 'new' },
    { id: 'new-email', from: 'checkout', to: 'email', kind: 'dependency', label: 'new' },
    { id: 'r-printed', from: 'printed', to: 'receipt', kind: 'realization' },
    { id: 'r-email', from: 'email', to: 'receipt', kind: 'realization' },
  ],
};

/** Step 2: a simple factory takes the choice out of Checkout. */
const simpleDiagram: UmlDiagram = {
  classes: [
    {
      id: 'checkout',
      name: 'Checkout',
      kind: 'class',
      x: 1,
      y: 2,
      fields: [],
      methods: [{ visibility: '+', name: 'finish', params: 'subtotal: long, channel: String, email: String', returns: 'String' }],
    },
    {
      id: 'receipts',
      name: 'Receipts',
      kind: 'class',
      x: 2,
      y: 10,
      fields: [],
      methods: [{ visibility: '+', name: 'create', params: 'channel: String, email: String, total: long', returns: 'Receipt', isStatic: true }],
    },
    { id: 'receipt', name: 'Receipt', kind: 'interface', x: 78, y: 2, fields: [], methods: [{ visibility: '+', name: 'deliver', params: '', returns: 'String', isAbstract: true }] },
    { id: 'printed', name: 'PrintedReceipt', kind: 'record', x: 44, y: 30, fields: [{ visibility: '-', name: 'totalCents', type: 'long', isFinal: true }], methods: [] },
    {
      id: 'email',
      name: 'EmailReceipt',
      kind: 'record',
      x: 76,
      y: 30,
      fields: [
        { visibility: '-', name: 'address', type: 'String', isFinal: true },
        { visibility: '-', name: 'totalCents', type: 'long', isFinal: true },
      ],
      methods: [],
    },
  ],
  relations: [
    { id: 'asks', from: 'checkout', to: 'receipts', kind: 'dependency', label: 'create(...)' },
    { id: 'uses', from: 'checkout', to: 'receipt', kind: 'dependency', label: 'deliver()' },
    { id: 'new-printed', from: 'receipts', to: 'printed', kind: 'dependency', label: 'new' },
    { id: 'new-email', from: 'receipts', to: 'email', kind: 'dependency', label: 'new' },
    { id: 'r-printed', from: 'printed', to: 'receipt', kind: 'realization' },
    { id: 'r-email', from: 'email', to: 'receipt', kind: 'realization' },
  ],
};

/** Step 4: the parent runs finish(), the subclass's override makes the receipt. */
const appSequence: SequenceSpec = {
  participants: [
    { id: 'main', label: 'main: Main' },
    { id: 'checkout', label: 'checkout: AppCheckout' },
    { id: 'receipt', label: 'receipt: EmailReceipt' },
  ],
  messages: [
    {
      from: 'main',
      to: 'checkout',
      label: 'finish(450)',
      kind: 'sync',
      caption: 'Main finishes a 450-cent order. Its variable has the type Checkout, so Main does not know which kind of checkout it holds.',
    },
    {
      from: 'checkout',
      to: 'receipt',
      label: 'new EmailReceipt(email, 486)',
      kind: 'create',
      caption: "finish(), written in Checkout, adds the tax and calls createReceipt(486). AppCheckout's override runs and builds an EmailReceipt with the address it holds.",
    },
    { from: 'checkout', to: 'receipt', label: 'deliver()', kind: 'sync', caption: 'Back in the shared code, finish() calls deliver() on whatever Receipt came back.' },
    { from: 'receipt', to: 'checkout', label: '"Emailed …: 486 cents"', kind: 'return', caption: 'The email receipt answers with its own text.' },
    {
      from: 'checkout',
      to: 'main',
      label: 'receipt text',
      kind: 'return',
      caption: 'A CounterCheckout would run the very same finish() and make a PrintedReceipt instead. Only the override differs.',
    },
  ],
};

/** Step 5: which way of creating fits. */
const creationTree: DecisionNode = {
  id: 'knows',
  question: 'Does the caller know the exact class?',
  options: [
    {
      label: 'Yes',
      next: {
        id: 'name',
        question: 'Would a name make the call clearer?',
        options: [
          {
            label: 'No',
            next: { id: 'ctor', recommendation: 'Call the constructor', reason: 'new CounterCheckout() says everything. A factory would add a class and a hop, and nothing else.' },
          },
          {
            label: 'Yes',
            next: {
              id: 'static',
              recommendation: 'A static factory method',
              reason: 'Money.ofCents(250) reads better than new Money(250), and the method can also validate, cache or return a hidden subtype.',
            },
          },
        ],
      },
    },
    {
      label: 'No',
      next: {
        id: 'who',
        question: 'What decides which class to build?',
        options: [
          {
            label: 'Input data',
            next: {
              id: 'simple',
              recommendation: 'A simple factory',
              reason: 'A code from a form or a file picks the class, so one factory reads the code, builds the object and fails fast on an unknown code.',
            },
          },
          {
            label: 'A subclass',
            next: {
              id: 'fm',
              recommendation: 'Factory Method',
              reason: 'A parent class runs shared steps, and each subclass overrides one creation method to pick its product, as the checkouts do.',
            },
          },
          {
            label: 'The wiring',
            next: {
              id: 'object',
              recommendation: 'Inject a factory object',
              reason: 'Pass a lambda or an interface such as Supplier<Receipt> into the constructor, so the caller chooses at run time without subclassing.',
            },
          },
        ],
      },
    },
  ],
};

const PAIN_ORDER = ['Receipt.java', 'PrintedReceipt.java', 'EmailReceipt.java', 'Checkout.java', 'Main.java'];
const EXAMPLE_ORDER = ['Receipt.java', 'PrintedReceipt.java', 'EmailReceipt.java', 'Checkout.java', 'CounterCheckout.java', 'AppCheckout.java', 'Main.java'];
const SNAPSHOT_ORDER = [
  'Receipt.java',
  'PrintedReceipt.java',
  'EmailReceipt.java',
  'QrReceipt.java',
  'Checkout.java',
  'CounterCheckout.java',
  'AppCheckout.java',
  'KioskCheckout.java',
  'CheckoutTest.java',
  'KioskCheckoutTest.java',
];

const before = unitFiles(`${U}/before`, { order: SNAPSHOT_ORDER });
const beforeChanged = unitFiles(`${U}/before-changed`, { order: SNAPSHOT_ORDER });
const after = unitFiles(`${U}/after`, { order: SNAPSHOT_ORDER });
const afterChanged = unitFiles(`${U}/after-changed`, { order: SNAPSHOT_ORDER });

export const factoryMethodLesson: StandardLesson = {
  id: 'factory-method',
  module: 'm5',
  order: 3,
  number: '5.3',
  title: 'Factory Method and simple factories, or separating making from using',
  idea: 'Code that uses an object should not have to decide which class to build; a simple factory, a static factory method or the Factory Method pattern moves that decision into one place.',
  minutes: 13,
  prerequisites: ['inheritance-polymorphism', 'abstract-vs-interface', 'design-patterns-intro'],
  outcomes: [
    'Separate creating objects from using them, so the using code depends only on an interface.',
    'Tell a simple factory, a static factory method and the Factory Method pattern apart, and write each in Java.',
    'Choose between a constructor and the three kinds of factory, and explain the choice in an interview.',
  ],
  analogy: {
    title: 'Ordering "a pizza"',
    body: 'At a pizza counter you ask for "a margherita", not for a list of steps. The counter passes the order to the kitchen, and the kitchen decides how that type is made: which dough, which oven, how long.\n\nThe person at the counter takes every order the same way. Put a new pizza on the menu and only the kitchen learns something new.',
  },
  pain: {
    story:
      "Daily Grind's checkout ends every order with a receipt: printed at the counter, emailed for app orders. `Checkout.finish` picks the receipt with an if/else, right between adding the tax and handing the receipt over. Counter orders pass `null` for the email address, because only app orders have one. It works, and the tests pass.",
    code: unitFiles(`${U}/pain`, { order: PAIN_ORDER }),
    changeRequest: '"Add the self-order kiosk. It shows a QR code the customer scans, instead of a receipt."',
    hurts: [
      'Every new channel edits `Checkout.finish`, the method that adds tax to every order, so all of its tests have to run again.',
      '`Checkout` knows every receipt class and how to build each one, which is why it takes an email address it only sometimes uses.',
      'A kiosk receipt that needed, say, a screen number would add a fourth parameter that every other channel passes as `null`.',
    ],
  },
  steps: [
    {
      title: 'Making is a separate job',
      md: 'Every object gets made somewhere and used somewhere. In `Checkout`, both happen in one method: it decides which receipt class to build, builds it, then uses it. The code that uses a receipt only needs the `Receipt` [[interface]]; knowing which class to build is a separate job that can move out.',
      diagram: { kind: 'uml', diagram: painDiagram, caption: 'Today Checkout depends on every concrete receipt, because it creates each one itself.', title: 'Checkout before the refactor' },
    },
    {
      title: 'A simple factory: one place that knows',
      md: 'The smallest step is a [[factory|simple factory]]: a class whose only job is creating, here a static method `Receipts.create(channel, email, total)`. `Checkout` asks it for "a receipt for this channel" and uses whatever comes back. It is not one of the 23 classic patterns, but it is the factory you will write most often.',
      diagram: {
        kind: 'uml',
        diagram: simpleDiagram,
        caption: '`Receipts` plays the factory role and the receipts are its products. `Checkout` now knows only `Receipts` and the `Receipt` interface.',
        title: 'A simple factory for receipts',
      },
      callout: {
        tone: 'interview',
        md: 'When an interviewer says "add a factory", they nearly always mean this simple version. Call it what it is, a simple factory, and save "Factory Method" for the subclass version in the next step.',
      },
    },
    {
      title: 'Factory Method: let a subclass decide',
      md: 'The [[factory-method|Factory Method]] pattern hands the choice to subclasses. `Checkout` keeps the steps every order shares in `finish()` and calls a method it leaves abstract, `createReceipt()`; `CounterCheckout` and `AppCheckout` each override it to build their own receipt. Each creator also carries what its product needs, so only `AppCheckout` knows an email address.',
      diagram: {
        kind: 'uml',
        diagram: factoryMethodDiagram,
        caption: '`Checkout` plays the creator role, and `createReceipt()` is the factory method; the two subclasses are concrete creators. `Receipt` plays the product role, with one concrete product per channel.',
        title: 'The Factory Method structure',
      },
      callout: {
        tone: 'intuition',
        md: 'Factory Method is often one step inside a [[template-method|Template Method]]: the parent fixes the order of the steps, and one of those steps is "make the object".',
      },
    },
    {
      title: 'Watch it run',
      md: "At run time, `finish()` runs the code written in `Checkout`, yet the receipt it gets depends on the object. When `finish()` calls `createReceipt()`, [[dynamic dispatch]] picks the override in the object's class. The parent decides when a receipt is made; the subclass decides which one.",
      diagram: { kind: 'sequence', spec: appSequence, caption: 'One app order, from finish() to the emailed receipt.', title: 'Sequence of an app checkout' },
    },
    {
      title: 'Static factory methods, and choosing a factory',
      md: 'A [[static factory method]] is a static method that returns an object, with a name that says what you get: `List.of(...)`, `Integer.valueOf(42)`, `Path.of("menu.txt")`. Unlike a constructor it can hand back a cached object, as `Integer.valueOf` does for small numbers, or a hidden subclass, as `EnumSet.of` does. It is not the Factory Method pattern, just the same idea at the size of one method.',
      diagram: { kind: 'decision', title: 'How should this object be made?', tree: creationTree, caption: 'Answer each question; the path ends in a way of creating the object and the reason for it.' },
    },
  ],
  example: {
    intro: 'The Factory Method version: the product interface and two receipts, the creator and its two subclasses, and a driver. Turn on line notes to see which class plays which role.',
    files: unitFiles(`${U}/example`, { order: EXAMPLE_ORDER }),
    mainClass: 'dailygrind.receipts.Main',
    lineNotes: {
      'dailygrind/receipts/Receipt.java:4': 'The product role. Checkout only ever sees this interface.',
      'dailygrind/receipts/PrintedReceipt.java:4': 'A concrete product. A record suits a small value that never changes.',
      'dailygrind/receipts/EmailReceipt.java:7': 'The compact constructor checks the address once, wherever the receipt is made.',
      'dailygrind/receipts/Checkout.java:4': 'The creator role. It is abstract because one step, making the receipt, is left to subclasses.',
      'dailygrind/receipts/Checkout.java:7': 'final: subclasses choose the receipt, but they cannot change how an order is finished.',
      'dailygrind/receipts/Checkout.java:12': 'The shared code calls the factory method and uses the result through the Receipt interface. It never says new.',
      'dailygrind/receipts/Checkout.java:16': 'The factory method itself: protected, because only subclasses need it, and abstract, so every checkout must decide.',
      'dailygrind/receipts/CounterCheckout.java:7': 'A concrete creator picks its product. This is the only line in the design that names PrintedReceipt.',
      'dailygrind/receipts/AppCheckout.java:7': 'Each creator carries what its own product needs. Only app checkouts know an email address.',
      'dailygrind/receipts/AppCheckout.java:15': 'The override builds an EmailReceipt with the address this checkout was given.',
      'dailygrind/receipts/Main.java:10': 'List.of is a static factory method. In OpenJDK it even returns a different hidden class for one or two elements than for more.',
      'dailygrind/receipts/Main.java:12': 'Main works through the Checkout type. Which receipt appears depends on the object, not on an if.',
    },
    output: unitOutput(`${U}/example`),
  },
  beforeAfter: {
    intro: 'Here is checkout written both ways, each with its test: the if/else that builds receipts inside `finish()`, and the Factory Method version. Then the kiosk arrives.',
    changeRequest: '"Add the self-order kiosk. It shows a QR code the customer scans, instead of a receipt."',
    before,
    beforeChanged,
    after,
    afterChanged,
    filesTouched: { before: countTouched(before, beforeChanged), after: countTouched(after, afterChanged) },
    summary:
      'Before, the kiosk edits `Checkout.finish` and its test, right next to the tax rule every order relies on. After, it adds `KioskCheckout`, `QrReceipt` and a test, and edits no existing file.',
  },
  exerciseId: 'factory-method-vehicle-factory',
  visualizerIds: [],
  tryIt:
    "The parking lot behind Daily Grind's drive-through builds vehicles in two places: a switch in `EntryGate` and an if/else chain in `ReservationDesk`. Move creation into a `VehicleFactory` with a static `create(type, plate)` method, so neither class names a concrete vehicle. A design check confirms that both depend only on `Vehicle`.",
  whenToUse: {
    useWhen: [
      'Callers should depend on an interface while something else decides the concrete class.',
      'The class to build depends on input, such as a type code, or on which subclass is running.',
      'Building an object follows rules, such as validation or defaults, that belong in one place.',
    ],
    avoidWhen: [
      'There is one concrete class and no sign of a second. Call the constructor.',
      'The factory would only pass its arguments straight to new, adding a type and a hop.',
      'You would subclass the creator just to pick a product. Pass a factory object or a lambda instead.',
    ],
    costs: [
      'An extra class, or a whole parallel hierarchy of creators, one for each product.',
      'The concrete class is hidden, so readers must open the factory to see what they get.',
      'Factory Method ties the choice to inheritance, which is fixed when the code is compiled.',
    ],
    alternatives: [
      'A plain constructor, when the caller knows and wants the exact class.',
      'A static factory method with a clear name, such as `Money.ofCents(250)`.',
      'A lambda or a `Supplier` passed in as a tiny factory object.',
      'A `Map` from codes to constructor references, such as `Map<String, Function<String, Vehicle>>`.',
    ],
    comparison: {
      caption: 'Four ways to create an object, compared on who chooses the class.',
      columns: ['Approach', 'Who picks the class', 'A new product costs', 'Fits'],
      rows: [
        ['Constructor', 'The caller, by name', 'An edit in every caller that should use it', 'One known class'],
        ['Static factory method', 'The method, from its arguments', 'An edit in the method', 'Named or cached creation'],
        ['Simple factory', 'One class, often with a switch', 'One case in the factory', 'A type code from outside'],
        ['Factory Method', 'A subclass, by overriding', 'A new subclass, and no edits', 'A shared algorithm with one varying product'],
      ],
    },
  },
  inTheJdk: [
    {
      api: '`Collection.iterator()`',
      explanation:
        'Factory Method in the Java Development Kit (JDK). Code such as the for-each loop asks any collection for an `Iterator`, and `ArrayList` and `LinkedList` each create their own private iterator class.',
    },
    {
      api: '`List.of(...)` and `EnumSet.of(...)`',
      explanation: 'Static factory methods that hide the class they return. In OpenJDK, `EnumSet.of` picks a compact set for enums of up to 64 constants and a larger one beyond that.',
    },
    {
      api: '`Integer.valueOf(int)`',
      explanation: 'A static factory method that returns the same cached object for values from -128 to 127, which a constructor never could.',
    },
    {
      api: '`java.util.concurrent.ThreadFactory`',
      explanation: 'A factory object. An executor asks its `ThreadFactory` for each new thread through `newThread(Runnable)`, so you can name or configure threads without the executor ever calling `new Thread`.',
    },
  ],
  interview: {
    whenToMention:
      'When the prompt has several kinds of one thing chosen at run time: vehicles in a parking lot, payment methods, notification channels. Say that creation lives in one factory, so the rest of the design depends only on the interface and a new kind touches one place.',
    sayItLikeThis: [
      "I'll put creation in a `VehicleFactory`, so the gates depend only on `Vehicle`, and a new vehicle type touches one place.",
      "Strictly, that's a simple factory. Factory Method is the version where a subclass overrides the creation method.",
      "Here a constructor is enough. There's only one kind of ticket, so a factory would add nothing.",
    ],
    followUps: [
      {
        q: 'What is the difference between a simple factory and Factory Method?',
        a: 'A simple factory is one class or static method that chooses the product, usually with a switch on its input. Factory Method is an overridable method in a creator class; the creator calls it from its own code, and each subclass overrides it to choose.',
      },
      {
        q: 'How is Factory Method different from Abstract Factory?',
        a: 'Factory Method makes one product through a method that subclasses override. Abstract Factory is an object with several creation methods that make a family of products that must match, and you pass that object in.',
      },
      {
        q: 'Why would you use a static factory method instead of a constructor?',
        a: 'It has a name, it can return a cached object, and it can return any subtype, even one chosen by its arguments. The costs are that a class with only private constructors cannot be subclassed, and the methods are harder to spot in the documentation.',
      },
    ],
    redFlags: [
      'A factory for a class that has one implementation.',
      'A factory whose switch quietly returns a default product for an unknown code.',
      'Callers that take what the factory returns and cast it back to a concrete class.',
      'Several classes, each repeating the same creation switch.',
    ],
  },
  mistakes: [
    'Casting what the factory returns back to a concrete class. The caller then depends on that class again; add the method to the interface instead.',
    'A default branch that returns some product for an unknown code. Throw, naming the code, so a typo fails fast.',
    'Subclassing a creator only to pick a product. Passing in a factory object or a lambda is lighter, and can change at run time.',
    "Calling an overridable factory method from a constructor. The subclass's override runs before the subclass's own fields are set.",
    'Wrapping every constructor in a factory "for flexibility". A factory earns its place when callers should not choose the class.',
  ],
  quiz: [
    {
      kind: 'predictOutput',
      id: 'fm-q1',
      prompt: '`finish` is written once, in `Checkout`; only `AppCheckout` overrides the factory method. What does the program print?',
      snippetId: 'factory-method-override',
      distractors: ['printed 440\nprinted 440\nprinted 440', 'printed 400\nemailed 400\nprinted 400', 'printed 440\nemailed 440\nemailed 440'],
      distractorWhy: [
        "finish() is written in Checkout, but it calls createReceipt() on the actual object, so AppCheckout's override runs for the second checkout.",
        'finish() adds 10% before it calls the factory method, so every receipt shows 440.',
        'KioskCheckout extends Checkout, not AppCheckout. It overrides nothing, so it inherits the printed receipt.',
      ],
      why: 'The shared finish() adds 10% and then calls createReceipt() on whichever object it runs on. Only AppCheckout overrides it; the plain checkout and the kiosk get the default printed receipt.',
    },
    {
      kind: 'single',
      id: 'fm-q2',
      prompt: 'In the Factory Method pattern, what does each subclass decide?',
      options: [
        { text: 'Which concrete product gets created', correct: true, why: 'That is the one decision handed down. The parent still runs the shared steps and calls the factory method.' },
        { text: 'The order of the steps in finish()', correct: false, why: "The parent keeps the steps, often in a final method. Varying the steps is Template Method's job." },
        { text: 'Which interface the product implements', correct: false, why: 'Every product implements the same interface, which is what lets the parent use whatever comes back.' },
        { text: 'Whether a product is created at all', correct: false, why: 'The parent calls the factory method every time. The subclass only chooses what it returns.' },
      ],
    },
    {
      kind: 'single',
      id: 'fm-q3',
      prompt: '`Integer.valueOf(100) == Integer.valueOf(100)` is true, yet `new` never returns the same object twice. Which strength of a static factory method is this?',
      options: [
        {
          text: 'It can return a cached object instead of making a new one',
          correct: true,
          why: 'Integer.valueOf keeps the values from -128 to 127 ready-made, so it hands back the same object every time.',
        },
        { text: 'It has a descriptive name', correct: false, why: 'Names are another strength, but a name does not explain why the same object comes back.' },
        { text: 'It can return a hidden subclass', correct: false, why: 'A real strength too, as with EnumSet.of, but Integer is final and valueOf always returns an Integer.' },
        { text: 'It runs faster than a constructor', correct: false, why: 'Calling a static method is not faster in itself. The saving comes from reusing objects.' },
      ],
    },
    {
      kind: 'multi',
      id: 'fm-q4',
      prompt: 'Which of these are static factory methods?',
      options: [
        { text: '`List.of("latte", "mocha")`', correct: true, why: 'A static method named for what it makes: an unmodifiable list. You never see the class it returns.' },
        { text: '`EnumSet.of(Size.SMALL, Size.LARGE)`', correct: true, why: 'It returns an EnumSet without saying which subclass. OpenJDK picks one by how many constants the enum has.' },
        { text: '`Optional.empty()`', correct: true, why: 'A named static method that returns an empty Optional, so you never call a constructor.' },
        { text: '`new ArrayList<>()`', correct: false, why: 'That is a constructor call, which always builds a new ArrayList of exactly that class.' },
        { text: '`"latte".length()`', correct: false, why: 'An instance method that returns a number. It creates nothing.' },
      ],
    },
    {
      kind: 'single',
      id: 'fm-q5',
      prompt: 'A simple factory and Factory Method both separate making from using. What is the difference?',
      options: [
        {
          text: 'A simple factory picks the class in one method, often with a switch; Factory Method lets subclasses of the creator override a creation method',
          correct: true,
          why: 'Same goal, different mechanism: one place with a conditional, versus inheritance and overriding.',
        },
        { text: 'A simple factory makes many objects; Factory Method makes exactly one', correct: false, why: 'Both can be called as often as you like. The difference is who chooses the class.' },
        { text: 'A factory method must be static', correct: false, why: 'The opposite. It must be an instance method so subclasses can override it, and static methods cannot be overridden.' },
        { text: 'There is no difference; they are two names for one pattern', correct: false, why: 'A simple factory is an idiom, not one of the 23 patterns. Factory Method depends on subclasses.' },
      ],
    },
  ],
  takeaways: [
    'Separate making objects from using them, so the code that uses a product depends only on its interface.',
    'A simple factory puts the choice in one class; Factory Method lets each subclass override the creation method its parent calls.',
    'Static factory methods give creation a name, and they can validate, cache or return a hidden subtype.',
  ],
  deeper: [
    {
      title: 'a factory object instead of a subclass',
      blocks: [
        {
          kind: 'prose',
          md: 'Factory Method ties the choice of product to inheritance, so a new receipt means a new subclass of `Checkout`. Since Java 8 you can pass the creation step in instead: this `Checkout` takes a `LongFunction<Receipt>`, and callers hand it a constructor reference such as `PrintedReceipt::new` or a [[lambda]]. When no argument is needed, the JDK names this shape `Supplier<T>`.',
        },
        {
          kind: 'code',
          files: unitFiles(`${U}/deeper-function`, { only: ['Checkout.java', 'Main.java'] }),
          runnable: false,
          output: unitOutput(`${U}/deeper-function`),
          caption: 'The same two checkouts, each given its receipt maker instead of a subclass.',
        },
      ],
    },
    {
      title: 'what Effective Java says about static factory methods',
      blocks: [
        {
          kind: 'prose',
          md: "Item 1 of Joshua Bloch's *Effective Java* lists their strengths: names, no need to create a new object on every call, the freedom to return any subtype, a returned class that can vary with the arguments, and a class that need not exist when the method is written, as with Java Database Connectivity (JDBC) drivers found at run time. Their weaknesses are that a class with only private constructors cannot be subclassed, and that the methods are harder to spot in the documentation. Conventional names help: `of`, `from`, `valueOf`, `getInstance`, `newInstance` and `create`.",
        },
      ],
    },
    {
      title: 'thread safety',
      blocks: [
        {
          kind: 'prose',
          md: "A factory that builds a new object on every call and keeps no fields is [[thread-safe]] for free. A factory that caches what it makes, as `Integer.valueOf` does, must share only [[immutable]] objects or guard its cache, for example with `ConcurrentHashMap.computeIfAbsent`. And never call an overridable factory method from a constructor: the subclass's override runs before the subclass's own fields are set.",
        },
        {
          kind: 'callout',
          tone: 'simplification',
          md: 'Real receipts carry the order lines, the tax breakdown and the payment, not just a total. The lesson keeps a single total so the creation logic stays in view.',
        },
      ],
    },
    {
      title: 'the classic forms for older Java',
      blocks: [
        {
          kind: 'prose',
          md: 'The receipts are [[record|records]], standard since Java 16; on older Java each is a final class with a private final field, a constructor, an accessor, and `equals`, `hashCode` and `toString`. The exercise\'s factory uses a [[switch expression]] from Java 14, whose classic form is a switch statement with `case "CAR": return new Car(plate);`. The lambda and the constructor reference in the first panel need Java 8.',
        },
      ],
    },
  ],
  flashcards: [
    { front: 'What does it mean to separate creation from use?', back: 'Code that uses an object depends only on its interface, while one other place decides which class to build and how.' },
    { front: 'What is a simple factory?', back: 'One class or static method that picks and builds the right concrete class, often from a type code.' },
    { front: 'What is the Factory Method pattern?', back: 'A creator class calls its own creation method, and each subclass overrides that method to choose the product.' },
    { front: 'Name three things a static factory method can do that a constructor cannot.', back: 'Have a descriptive name, return a cached object, and return a hidden subtype chosen by its arguments.' },
    { front: 'Factory Method versus Abstract Factory?', back: 'Factory Method makes one product through an overridable method. Abstract Factory is an object that makes a whole family of matching products.' },
    { front: 'Name a Factory Method in the JDK.', back: 'Collection.iterator(): each collection decides which Iterator class to create.' },
    { front: 'Why should a constructor never call an overridable factory method?', back: "The subclass's override runs before the subclass's own fields are set, so it can see nulls and zeros." },
  ],
  glossaryTerms: [
    'factory-method',
    'factory',
    'static-factory-method',
    'creational-pattern',
    'interface',
    'abstract-class',
    'dynamic-dispatch',
    'template-method',
    'record',
    'lambda',
    'switch-expression',
    'thread-safe',
    'immutable',
  ],
  related: ['abstract-factory', 'replace-conditionals', 'template-method', 'builder', 'singleton', 'public-api'],
};

export default factoryMethodLesson;
