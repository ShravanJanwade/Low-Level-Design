import type { DecisionNode, MethodDispatchPreset, SequenceSpec, StandardLesson, UmlDiagram } from '../types';
import { countTouched, unitFile, unitFiles, unitOutput } from '../java';

const U = 'lessons/lesson-4-4-replace-conditionals';

/** The pain: three classes, each switching on the same string code. */
const switchDiagram: UmlDiagram = {
  classes: [
    {
      id: 'checkout',
      name: 'Checkout',
      kind: 'class',
      x: 2,
      y: 1,
      fields: [],
      methods: [{ visibility: '+', name: 'totalCents', params: 'order: Order', returns: 'long' }],
    },
    {
      id: 'board',
      name: 'WaitBoard',
      kind: 'class',
      x: 2,
      y: 16,
      fields: [],
      methods: [{ visibility: '+', name: 'minutes', params: 'order: Order', returns: 'int' }],
    },
    {
      id: 'printer',
      name: 'TicketPrinter',
      kind: 'class',
      x: 2,
      y: 30,
      fields: [],
      methods: [{ visibility: '+', name: 'header', params: 'order: Order', returns: 'String' }],
    },
    {
      id: 'order',
      name: 'Order',
      kind: 'record',
      x: 60,
      y: 14,
      fields: [
        { visibility: '-', name: 'number', type: 'int', isFinal: true },
        { visibility: '-', name: 'subtotalCents', type: 'long', isFinal: true },
        { visibility: '-', name: 'fulfillment', type: 'String', isFinal: true },
      ],
      methods: [],
    },
  ],
  relations: [
    { id: 'r-checkout', from: 'checkout', to: 'order', kind: 'dependency', label: 'switch (fulfillment)' },
    { id: 'r-board', from: 'board', to: 'order', kind: 'dependency', label: 'switch (fulfillment)' },
    { id: 'r-printer', from: 'printer', to: 'order', kind: 'dependency', label: 'switch (fulfillment)' },
  ],
};

/** The refactored design: one interface, one class per case, and an order that holds one. */
const polymorphicDiagram: UmlDiagram = {
  classes: [
    {
      id: 'order',
      name: 'Order',
      kind: 'record',
      x: 2,
      y: 2,
      fields: [
        { visibility: '-', name: 'number', type: 'int', isFinal: true },
        { visibility: '-', name: 'subtotalCents', type: 'long', isFinal: true },
        { visibility: '-', name: 'fulfillment', type: 'Fulfillment', isFinal: true },
      ],
      methods: [],
    },
    {
      id: 'fulfillment',
      name: 'Fulfillment',
      kind: 'interface',
      x: 50,
      y: 2,
      fields: [],
      methods: [
        { visibility: '+', name: 'feeCents', params: 'subtotalCents: long', returns: 'long', isAbstract: true },
        { visibility: '+', name: 'prepMinutes', params: '', returns: 'int', isAbstract: true },
        { visibility: '+', name: 'label', params: '', returns: 'String', isAbstract: true },
      ],
    },
    { id: 'pickup', name: 'CounterPickup', kind: 'class', x: 40, y: 26, fields: [], methods: [] },
    {
      id: 'table',
      name: 'TableService',
      kind: 'class',
      x: 60,
      y: 26,
      fields: [{ visibility: '-', name: 'SERVICE_PERCENT', type: 'int', isStatic: true, isFinal: true }],
      methods: [],
    },
    {
      id: 'delivery',
      name: 'Delivery',
      kind: 'class',
      x: 88,
      y: 26,
      fields: [{ visibility: '-', name: 'FEE_CENTS', type: 'long', isStatic: true, isFinal: true }],
      methods: [],
    },
    {
      id: 'checkout',
      name: 'Checkout',
      kind: 'class',
      x: 2,
      y: 26,
      fields: [],
      methods: [{ visibility: '+', name: 'totalCents', params: 'order: Order', returns: 'long' }],
    },
  ],
  relations: [
    { id: 'r-order', from: 'order', to: 'fulfillment', kind: 'association', navigable: true, label: 'fulfillment', toMultiplicity: '1', field: 'fulfillment' },
    { id: 'r-pickup', from: 'pickup', to: 'fulfillment', kind: 'realization' },
    { id: 'r-table', from: 'table', to: 'fulfillment', kind: 'realization' },
    { id: 'r-delivery', from: 'delivery', to: 'fulfillment', kind: 'realization' },
    { id: 'r-checkout', from: 'checkout', to: 'order', kind: 'dependency', label: 'totalCents(order)' },
  ],
};

const stagedDiagram: UmlDiagram = {
  ...polymorphicDiagram,
  stages: [
    { caption: 'One interface names the question every switch asked.', add: ['fulfillment'] },
    { caption: 'One class for each case of the old switch.', add: ['pickup', 'table', 'delivery', 'r-pickup', 'r-table', 'r-delivery'] },
    {
      caption: 'Order holds a Fulfillment instead of a string, and Checkout asks it for the fee.',
      add: ['order', 'checkout', 'r-order', 'r-checkout'],
      focus: ['r-order'],
    },
  ],
};

/** Step 4: the switch moves into dynamic dispatch. */
export const fulfillmentDispatchPreset: MethodDispatchPreset = {
  title: 'Which feeCents runs?',
  classes: [
    { name: 'Fulfillment', kind: 'interface', methods: ['feeCents(long)', 'prepMinutes()', 'label()'] },
    { name: 'CounterPickup', parent: 'Fulfillment', methods: ['feeCents(long)', 'prepMinutes()', 'label()'] },
    { name: 'TableService', parent: 'Fulfillment', methods: ['feeCents(long)', 'prepMinutes()', 'label()'] },
    { name: 'Delivery', parent: 'Fulfillment', methods: ['feeCents(long)', 'prepMinutes()', 'label()'] },
  ],
  steps: [
    {
      code: 'way.feeCents(1000)',
      variable: 'Fulfillment way = Fulfillments.fromCode("PICKUP")',
      staticType: 'Fulfillment',
      runtimeType: 'CounterPickup',
      compileTime: 'feeCents(long)',
      runTime: 'CounterPickup',
      output: '0',
      caption: 'The compiler sees only Fulfillment and checks that it declares feeCents(long). At run time the object is a CounterPickup, so its version runs: no fee.',
    },
    {
      code: 'way.feeCents(1000)',
      variable: 'Fulfillment way = Fulfillments.fromCode("TABLE")',
      staticType: 'Fulfillment',
      runtimeType: 'TableService',
      compileTime: 'feeCents(long)',
      runTime: 'TableService',
      output: '100',
      caption: 'The same line of code with a different object. TableService works out its own 10% charge, which is what the TABLE case of the old switch did.',
    },
    {
      code: 'way.feeCents(1000)',
      variable: 'Fulfillment way = Fulfillments.fromCode("DELIVERY")',
      staticType: 'Fulfillment',
      runtimeType: 'Delivery',
      compileTime: 'feeCents(long)',
      runTime: 'Delivery',
      output: '300',
      caption: 'Delivery returns its flat fee. Nothing in Checkout changed between these three runs; only the object did.',
    },
    {
      code: 'way.label()',
      variable: 'Fulfillment way = Fulfillments.fromCode("DELIVERY")',
      staticType: 'Fulfillment',
      runtimeType: 'Delivery',
      compileTime: 'label()',
      runTime: 'Delivery',
      output: 'Courier delivery',
      caption: 'Every switch became a method, so the ticket printer works the same way: one call, and the object supplies its own label.',
    },
  ],
};

/** Step 5: the code is read once, in the factory; after that, objects answer. */
const edgeSequence: SequenceSpec = {
  participants: [
    { id: 'main', label: 'main: Main' },
    { id: 'factory', label: 'Fulfillments' },
    { id: 'table', label: 'table: TableService' },
    { id: 'order', label: 'order: Order' },
    { id: 'checkout', label: 'checkout: Checkout' },
  ],
  messages: [
    { from: 'main', to: 'factory', label: 'fromCode("TABLE")', kind: 'sync', caption: 'The ordering app sends text. The factory is the one place that reads the code.' },
    { from: 'factory', to: 'table', label: 'new TableService()', kind: 'create', caption: 'Its single switch picks the class. An unknown code would throw here, before any order exists.' },
    { from: 'factory', to: 'main', label: 'table', kind: 'return', caption: 'From now on, nobody looks at the string again.' },
    { from: 'main', to: 'order', label: 'new Order(2, 1000, table)', kind: 'create', caption: 'The order holds the object, not the code.' },
    { from: 'main', to: 'checkout', label: 'totalCents(order)', kind: 'sync', caption: 'Later, the checkout totals the order.' },
    { from: 'checkout', to: 'order', label: 'fulfillment()', kind: 'sync', caption: 'Checkout reads the subtotal (not drawn) and asks the order how it is fulfilled.' },
    { from: 'order', to: 'checkout', label: 'table', kind: 'return', caption: 'It gets the TableService object back.' },
    { from: 'checkout', to: 'table', label: 'feeCents(1000)', kind: 'sync', caption: 'One call and no switch. The table service works out its own charge.' },
    { from: 'table', to: 'checkout', label: '100', kind: 'return', caption: 'Ten percent of 1000 cents.' },
    { from: 'checkout', to: 'main', label: '1100', kind: 'return', caption: 'The subtotal plus the fee.' },
  ],
};

/** Step 6: the move is the same; what you switch on picks the target. */
const targetTree: DecisionNode = {
  id: 'repeated',
  question: 'Is the same switch repeated in several places?',
  options: [
    {
      label: 'No, just one',
      next: {
        id: 'keep',
        recommendation: 'Keep the switch',
        reason: 'One switch in one place, such as a factory that reads a code, is easy to find and change. New classes would add files without saving any edits.',
      },
    },
    {
      label: 'Yes',
      next: {
        id: 'what',
        question: 'What does the code switch on?',
        options: [
          {
            label: 'A changing status',
            next: {
              id: 'state',
              recommendation: 'State pattern',
              reason: 'The value changes while the object lives, such as an order going from placed to ready. Give the order a state object that it swaps on each event, because an object cannot change its class.',
            },
          },
          {
            label: 'A chosen rule',
            next: {
              id: 'strategy',
              recommendation: 'Strategy',
              reason: 'The caller or the configuration picks the behavior, such as this week’s promotion. Inject a rule object behind an interface, as in lesson 7.1.',
            },
          },
          {
            label: 'What it is',
            next: {
              id: 'data',
              question: 'Does each kind carry its own data or rules?',
              options: [
                {
                  label: 'Yes',
                  next: {
                    id: 'classes',
                    recommendation: 'One class per kind',
                    reason: 'Subclasses, or classes behind an interface, each with its own fields, such as the racks only a van has. If the kind can change, as an order’s fulfillment can, hold the object in a field instead of subclassing.',
                  },
                },
                {
                  label: 'No, constants',
                  next: {
                    id: 'enum',
                    recommendation: 'An enum with behavior',
                    reason: 'A small, closed set whose kinds differ only in a few values or one-line methods. Constant-specific bodies keep every kind in one file.',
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

const PAIN_ORDER = ['Order.java', 'Checkout.java', 'WaitBoard.java', 'TicketPrinter.java', 'Main.java'];
const EXAMPLE_ORDER = [
  'Fulfillment.java',
  'CounterPickup.java',
  'TableService.java',
  'Delivery.java',
  'Fulfillments.java',
  'Order.java',
  'Checkout.java',
  'WaitBoard.java',
  'TicketPrinter.java',
  'Main.java',
];
const SNAPSHOT_ORDER = [...EXAMPLE_ORDER.slice(0, 4), 'Curbside.java', ...EXAMPLE_ORDER.slice(4, 9), 'FulfillmentTest.java', 'CurbsideTest.java'];

const before = unitFiles(`${U}/before`, { order: PAIN_ORDER });
const beforeChanged = unitFiles(`${U}/before-changed`, { order: PAIN_ORDER });
const after = unitFiles(`${U}/after`, { order: SNAPSHOT_ORDER });
const afterChanged = unitFiles(`${U}/after-changed`, { order: SNAPSHOT_ORDER });

export const replaceConditionalsLesson: StandardLesson = {
  id: 'replace-conditionals',
  module: 'm4',
  order: 4,
  number: '4.4',
  title: 'Replacing conditionals with polymorphism',
  idea: 'When the same switch on a type code shows up in several places, give each type its own class that answers for itself, so a new type is one new class instead of an edit to every switch.',
  minutes: 13,
  prerequisites: ['inheritance-polymorphism', 'abstract-vs-interface', 'ocp', 'code-smells'],
  outcomes: [
    'Spot a switch on a type code that repeats across classes, and tell it apart from a switch worth keeping.',
    'Replace it one switch at a time with one class per type, leaving a single switch in a factory at the edge.',
    'Choose between subclasses, Strategy, State and an enum with behavior, and explain the choice in an interview.',
  ],
  analogy: {
    title: 'One clerk or a mail room',
    body: 'In a small office, one clerk opens every letter and decides what to do with it: invoices one way, complaints another, job applications a third. Every new kind of letter means retraining that clerk, and a slip with one kind can spill onto the rest.\n\nA bigger office sorts the mail into departments, and each department knows its own job. A switch on a type code is the clerk reading every letter; polymorphism is the mail room handing each letter to the department that owns it.',
  },
  pain: {
    story:
      'Daily Grind orders reach customers three ways: picked up at the counter, served at a table, or taken by a courier. The order stores that choice as a string code, and `Checkout`, `WaitBoard` and `TicketPrinter` each switch on it to find a fee, a wait time and a ticket label. It works for every order the café takes today.',
    code: unitFiles(`${U}/pain`, { order: PAIN_ORDER }),
    changeRequest: '"Add curbside pickup: a $1.00 fee, ready in 10 minutes, labeled Curbside on the ticket."',
    hurts: [
      'The same decision lives in three classes, so curbside means editing `Checkout`, `WaitBoard` and `TicketPrinter`, a case of [[shotgun surgery]].',
      'Nothing warns you about a switch you forgot. Run the code: order #4 gets a `?` label and a 5-minute wait before the checkout finally throws.',
      'To learn how delivery works, you read three classes, and each one mixes in the rules for every other fulfillment.',
    ],
  },
  steps: [
    {
      title: 'Spot the repeated switch',
      md: 'Each of the three classes asks the order the same question, "what is your fulfillment code?", and branches on the answer. A [[type code]] checked in many places like this is the [[switch-on-type smell]]. One switch on its own is fine; the same switch copied into three classes turns every new type into three edits.',
      diagram: { kind: 'uml', diagram: switchDiagram, caption: 'Three classes, three copies of the same switch on one string.', title: 'Three switches on the fulfillment code' },
    },
    {
      title: 'Turn each case into a class',
      md: "Name the thing the code stands for: `Fulfillment`, an [[interface]] with one method for each switch, `feeCents`, `prepMinutes` and `label`. Then give each case its own class that [[implementation|implements]] it: `CounterPickup`, `TableService` and `Delivery`. Each class keeps the constants of its own rule, such as the table's 10% service charge.",
      diagram: { kind: 'uml', diagram: stagedDiagram, stage: 1, caption: 'One interface for the question, one class for each answer.', title: 'Fulfillment and its three classes' },
    },
    {
      title: 'Move one switch at a time',
      md: 'This move is called [[Replace Conditional with Polymorphism]]. First, `Order` holds a `Fulfillment` object instead of a string. Then take one switch, such as the fee in `Checkout`, move each case into the matching class’s `feeCents`, and replace the whole switch with one call. Run the tests, and only then start on the next switch.',
      diagram: {
        kind: 'umlCode',
        diagram: polymorphicDiagram,
        files: unitFiles(`${U}/example`, { only: ['Fulfillment.java', 'CounterPickup.java', 'TableService.java', 'Delivery.java', 'Order.java', 'Checkout.java'] }),
        caption: 'Click a class to open its code; point at an arrow to find the line that creates it.',
        title: 'The refactored design and its code',
      },
      callout: {
        tone: 'intuition',
        md: 'Nothing new is invented. The body of each case becomes the body of one method, in the class that the case was about.',
      },
    },
    {
      title: 'Let dispatch do the choosing',
      md: 'The switch did not vanish; Java now does it for you. When `Checkout` calls `feeCents`, [[dynamic dispatch]] runs the version in the object’s class, and the compiler makes every class implement every method. Forget `label` in a new class and the code does not compile, which a forgotten switch never tells you.',
      diagram: { kind: 'visualizer', id: 'method-dispatch', preset: fulfillmentDispatchPreset, caption: 'One call, three objects: watch which class runs.' },
    },
    {
      title: 'Keep one switch at the edge',
      md: 'Codes still arrive as text, from the ordering app or a database. Turn the text into an object once, in a [[factory]] such as `Fulfillments.fromCode`, and [[fail fast]] on a code it does not know. That one switch is honest: it is the only code that reads the string, and the only line a new type adds.',
      diagram: { kind: 'sequence', spec: edgeSequence, caption: 'The code is read once, at the door; after that, objects answer for themselves.', title: 'Sequence of an order from code to total' },
    },
    {
      title: 'Subclasses, Strategy, State or an enum?',
      md: 'The move is always the same: one class per case. What you switch on decides the shape. A changing status points to the [[State pattern]], a rule the caller picks points to the [[Strategy pattern]], and a fixed kind points to subclasses or, for a small closed set, an [[enum]] with a [[constant-specific body]] for each constant.',
      diagram: { kind: 'decision', title: 'Which target for this switch?', tree: targetTree, caption: 'Answer each question; the path ends in a target and the reason for it.' },
    },
  ],
  example: {
    intro: 'The refactored design: the interface, three fulfillments, the factory with the one switch left, the order, the three classes that used to switch, and a driver. Turn on line notes for the reasoning behind each line.',
    files: unitFiles(`${U}/example`, { order: EXAMPLE_ORDER }),
    mainClass: 'dailygrind.fulfillment.Main',
    lineNotes: {
      'dailygrind/fulfillment/Fulfillment.java:6': 'One method for each switch the old code had. This one replaces the fee switch in Checkout.',
      'dailygrind/fulfillment/Fulfillment.java:12': 'The ticket label, once the TicketPrinter switch. A new fulfillment must answer all three, or it does not compile.',
      'dailygrind/fulfillment/TableService.java:4': 'final: a fulfillment is a leaf. A different way to fulfill an order is a different class, not a subclass of this one.',
      'dailygrind/fulfillment/TableService.java:5': 'The service percentage moved here from Checkout. Each rule keeps its constants beside it.',
      'dailygrind/fulfillment/TableService.java:9': 'The body of the old TABLE case, unchanged. The refactoring moves code; it does not rewrite it.',
      'dailygrind/fulfillment/Delivery.java:9': 'The old DELIVERY case. Delivery ignores the subtotal, and that is its own business.',
      'dailygrind/fulfillment/Fulfillments.java:8': 'The one switch left. It runs once per order, where text from the app becomes an object.',
      'dailygrind/fulfillment/Fulfillments.java:12': 'Fail fast: an unknown code stops here, before any order, ticket or wait time exists.',
      'dailygrind/fulfillment/Order.java:6': 'The record holds a Fulfillment object, not a string, so nothing downstream can misspell it.',
      'dailygrind/fulfillment/Order.java:8': 'Every order has a way to reach the customer from the moment it exists.',
      'dailygrind/fulfillment/Checkout.java:7': 'One call replaces the whole switch. Which feeCents runs depends on the object the order holds.',
      'dailygrind/fulfillment/Main.java:12': 'Main reads codes, as the ordering app would, and turns each one into an object straight away.',
      'dailygrind/fulfillment/Main.java:21': 'CURBSIDE is not supported yet, so the factory rejects it before anything is printed.',
    },
    output: unitOutput(`${U}/example`),
  },
  beforeAfter: {
    intro: 'Here are the three fulfillments written both ways, each with its tests: a string code that three classes switch on, and one class per fulfillment. Then the same change request lands on each.',
    changeRequest: '"Add curbside pickup: a $1.00 fee, ready in 10 minutes, labeled Curbside on the ticket."',
    before,
    beforeChanged,
    after,
    afterChanged,
    filesTouched: { before: countTouched(before, beforeChanged), after: countTouched(after, afterChanged) },
    summary:
      'Before, curbside edits `Checkout`, `WaitBoard`, `TicketPrinter` and their test, and a case you miss still compiles. After, it adds `Curbside` and its own test, and edits one existing file: the factory, whose switch is the only code that reads the string.',
  },
  exerciseId: 'replace-conditionals-vehicle-switch',
  visualizerIds: ['method-dispatch'],
  tryIt:
    "Daily Grind's delivery fleet plans its runs with a `switch (vehicleType)` in `Dispatcher` and another in `CostReport`. Replace the type code with `Bike`, `Scooter` and `Van`, leave one switch in the `Vehicles` factory, and keep every test green as you go. Design checks confirm that the planners no longer ask what kind of vehicle they hold; the animation replays which class runs for each call.",
  whenToUse: {
    useWhen: [
      'The same switch or if/else chain on a type code appears in two or more places.',
      'New types keep arriving, and each one means hunting down every switch.',
      'Each type carries its own data or rules, such as a van’s racks or a table’s service charge.',
    ],
    avoidWhen: [
      'There is a single switch, such as a factory or a parser that turns outside text into objects.',
      'The set of cases is small, closed and used in one place, like the days of the week on an opening-hours sign.',
      'You keep adding operations rather than types: with polymorphism, every new operation edits every class.',
    ],
    costs: [
      'More classes and files, with the code for one operation spread across them.',
      'Reading every case means opening several classes instead of scanning one switch.',
      'A new operation is a new method on the interface and an edit in every class.',
    ],
    alternatives: [
      'An [[enum]] with a constant-specific body for each constant, for a small closed set.',
      'A `Map` from code to object or lambda, when the cases differ only in data.',
      'In Java 21, a [[sealed type]] with an exhaustive `switch` that the compiler checks for missing cases.',
    ],
    comparison: {
      caption: 'What each shape makes cheap, and what it makes costly.',
      columns: ['Shape', 'A new type costs', 'A new operation costs', 'Fits'],
      rows: [
        ['The same switch in many places', 'An edit in every switch, found by nobody', 'One new switch', 'Nothing: this is the smell'],
        ['One class per type', 'One new class, plus a line in the factory', 'An edit in every class', 'Kinds that keep growing'],
        ['Enum with behavior', 'One new constant', 'An edit in every constant', 'Small closed sets'],
        ['Sealed type with switches (Java 21)', 'An edit in every switch, found by the compiler', 'One new switch', 'Closed sets with growing operations'],
      ],
    },
  },
  inTheJdk: [
    {
      api: '`java.io.InputStream.read()`',
      explanation: 'In the Java Development Kit (JDK), `read()` is abstract, and `FileInputStream`, `ByteArrayInputStream` and many others implement it. Code that reads a stream calls `read()` and never asks which kind of stream it holds.',
    },
    {
      api: '`java.nio.file.Path`',
      explanation: '`Path` is an interface, and each file system supplies its own implementation, so a Windows path and a Unix path each answer `getFileName()` their own way. Your code never switches on the operating system.',
    },
    {
      api: '`java.time.Month.length(boolean)`',
      explanation: 'The other side: a single switch on `this`, inside the enum that owns the knowledge, decides whether a month has 28, 29, 30 or 31 days. One switch in one place is fine, so the JDK keeps it.',
    },
  ],
  interview: {
    whenToMention:
      'When your design has a type field, such as a vehicle type or an order status, and a second method starts switching on it. Saying "this switch will repeat, so each type gets its own class" shows the interviewer that you design for the next change.',
    sayItLikeThis: [
      'Fees, wait times and ticket labels all switch on the fulfillment code, so I’ll make `Fulfillment` an interface and give each fulfillment its own class.',
      'I’ll keep exactly one switch, in the factory that turns the app’s code into an object, and fail fast there on an unknown code.',
      'The status changes during an order’s life, so I’ll use the State pattern, not subclasses of `Order`: an object can’t change its class.',
    ],
    followUps: [
      {
        q: 'Is every switch statement a code smell?',
        a: 'No. One switch in one place, such as a factory or a parser that turns text into objects, is fine. The smell is the same switch repeated, because then every new type is an edit in several places.',
      },
      {
        q: "Doesn't polymorphism just move the switch somewhere else?",
        a: 'It moves the type check into the language. Dynamic dispatch picks the method, and the compiler forces every class to implement every operation, so a forgotten case is a compile error instead of a silent default. One switch may stay in a factory, but only one.',
      },
      {
        q: 'When would you keep the switches, or use a sealed type with pattern matching, instead?',
        a: 'When the set of types is closed and stable but new operations keep arriving. A new operation on a class hierarchy edits every class, while a new switch is one edit. With Java 21, a switch over a sealed type even has the compiler check for missing cases.',
      },
    ],
    redFlags: [
      'Copying a switch on a type string into every class that needs the behavior.',
      'A `default` branch that quietly returns a value for any code it does not know.',
      'Checking `instanceof` on the new classes, which is the same switch in disguise.',
      'Subclassing an object by a value that changes during its life, such as an order status.',
    ],
  },
  mistakes: [
    'Replacing the switch with an `instanceof` chain on the new classes. That is the same type check in different syntax; call a method instead.',
    'Moving every switch at once. Move one switch, run the tests, then move the next.',
    'Leaving the type code in place "just in case", so new code keeps switching on it.',
    'Subclassing an object by a value that changes, such as an order status. Give it a state object it can swap instead.',
    'Chasing the last switch out of the factory. Something has to turn text into objects, and one switch there is fine.',
  ],
  quiz: [
    {
      kind: 'predictOutput',
      id: 'rcp-q1',
      prompt: '`summary` is written once, in the abstract class. What does `main` print?',
      snippetId: 'replace-conditionals-dispatch',
      distractors: [
        '0 cents, 5 min\n300 cents, 5 min\n0 cents, 5 min',
        '0 cents, 5 min\n300 cents, 25 min\n300 cents, 25 min',
        '0 cents, 25 min\n300 cents, 25 min\n0 cents, 25 min',
      ],
      distractorWhy: [
        '`summary` lives in `Fulfillment`, but it calls `prepMinutes()` on the same object. For a `Delivery`, the override runs and returns 25.',
        'Delivery’s own `feeCents` waives the fee at 2000 cents or more, and the last call passes 2500.',
        '`Pickup` does not override `prepMinutes()`, so it uses the default of 5 from `Fulfillment`.',
      ],
      why: 'Each call runs the version in the object’s class, even when the call comes from code in the parent class. Pickup inherits the 5-minute default, while Delivery overrides both methods.',
    },
    {
      kind: 'single',
      id: 'rcp-q2',
      prompt: 'Which code is the best candidate for Replace Conditional with Polymorphism?',
      options: [
        { text: 'The same switch on a vehicle type in `Dispatcher`, `CostReport` and `Garage`', correct: true, why: 'The same decision is repeated in three classes, so every new vehicle type edits all three. One class per type removes the copies.' },
        { text: 'One switch in a factory that turns a code from a form into an object', correct: false, why: 'Something must read the outside code. A single switch at the edge is the one you keep.' },
        { text: '`if (cups <= 0) throw new IllegalArgumentException(...)` at the top of a method', correct: false, why: 'That is a guard clause checking a value, not a choice between kinds of objects.' },
        { text: 'A switch on the day of the week, used once to print opening hours', correct: false, why: 'A small, closed set used in one place does not repeat, so new classes would only add files.' },
      ],
    },
    {
      kind: 'order',
      id: 'rcp-q3',
      prompt: 'Put the steps of the refactoring in a safe order.',
      items: [
        'Make sure tests cover what each switch does today',
        'Create an interface with one method for each switch',
        'Create one class for each value of the type code',
        'Add a factory that turns each code into its object',
        'Move one switch into the classes, replace it with a call, and repeat',
        'Delete the type code once nothing switches on it',
      ],
      why: 'Tests come first, so every step can be checked. The classes and the factory exist before any switch moves, each switch moves on its own with the tests green, and the type code goes last, once nothing reads it.',
    },
    {
      kind: 'spotLines',
      id: 'rcp-q4',
      prompt: 'Curbside orders are coming. Click the line in `WaitBoard` that will give them a wrong answer without any error.',
      file: unitFile(`${U}/pain`, 'WaitBoard.java'),
      answerLines: [10],
      why: {
        10: 'The default quietly returns 5 minutes for any code it does not know, so a curbside order compiles, runs and shows the wrong wait.',
      },
    },
    {
      kind: 'single',
      id: 'rcp-q5',
      prompt: 'An order’s status goes from PLACED to BREWING to READY, and three methods switch on it. Which target fits?',
      options: [
        { text: 'Give `Order` a state object, one class per status, that it swaps as events arrive', correct: true, why: 'This is the State pattern. The status changes during the order’s life, and swapping a field is how an object changes its behavior.' },
        { text: 'Make `PlacedOrder`, `BrewingOrder` and `ReadyOrder` subclasses of `Order`', correct: false, why: 'An object cannot change its class, so a brewing order could never become a ready one without being rebuilt.' },
        { text: 'Inject a status strategy through the constructor and never change it', correct: false, why: 'The status must change after construction. A fixed strategy fits a rule chosen once, not a life cycle.' },
        { text: 'Keep the three switches, and add a `default` branch to each', correct: false, why: 'That keeps the repeated decision and hides every new status behind a silent default.' },
      ],
    },
    {
      kind: 'multi',
      id: 'rcp-q6',
      prompt: 'After the refactor, curbside pickup arrives. Which files change?',
      options: [
        { text: 'A new `Curbside.java`', correct: true, why: 'The new type gets its own class, with its fee, wait and label.' },
        { text: '`Fulfillments.java`, the factory', correct: true, why: 'The one remaining switch gains a case, so the code CURBSIDE builds a Curbside.' },
        { text: '`Checkout.java`', correct: false, why: 'Checkout calls feeCents on whatever fulfillment the order holds; it never names a type.' },
        { text: '`Fulfillment.java`, the interface', correct: false, why: 'No new question is asked of every fulfillment, so the interface stays the same.' },
        { text: '`TicketPrinter.java`', correct: false, why: 'The printer asks the fulfillment for its label, so a new type needs no edit here.' },
      ],
    },
  ],
  takeaways: [
    'A switch on a type code that repeats across classes is the smell; one switch in one place is not.',
    'Move each case into a class of its own, one switch at a time with the tests green, and let dynamic dispatch choose.',
    'Keep one switch at the edge, in a factory that turns outside codes into objects and fails fast on unknown ones.',
  ],
  deeper: [
    {
      title: 'subclasses or an object in a field',
      blocks: [
        {
          kind: 'prose',
          md: 'The first edition of Martin Fowler’s *Refactoring* (1999) names two versions of this move: Replace Type Code with Subclasses, and Replace Type Code with State/Strategy. Use subclasses when an object’s kind never changes, such as `Van extends Vehicle`. Use an object in a field when the kind can change, or when the class already has subclasses for another reason; that is why `Order` holds a `Fulfillment` instead of becoming `TableOrder`.',
        },
      ],
    },
    {
      title: 'enums with behavior and maps of lambdas',
      blocks: [
        {
          kind: 'prose',
          md: 'For a small closed set, an [[enum]] can carry the behavior itself: each constant gets its own body, such as `PICKUP { long feeCents(long subtotal) { return 0; } }`, and every kind stays in one file. When the cases differ only in data, a `Map<String, Fulfillment>` filled with objects or lambdas can replace even the factory’s switch. Both trade one class per type for one place to read.',
        },
      ],
    },
    {
      title: 'thread safety',
      blocks: [
        {
          kind: 'prose',
          md: 'The fulfillment classes have no mutable fields, so one instance can be shared by every thread and every order. The factory could hand out the same object every time, for example from `private static final` fields. Polymorphism adds no locking concerns of its own; mutable state inside a subclass would need the same care as anywhere else.',
        },
      ],
    },
    {
      title: 'modern Java: sealed types and pattern matching',
      blocks: [
        {
          kind: 'callout',
          tone: 'javaNote',
          md: '**This section needs Java 21.** Pattern matching for switch is standard from Java 21; code built with `--release 17` cannot use it.',
        },
        {
          kind: 'prose',
          md: 'Java 21 offers the other side of the trade-off. With a [[sealed type]], the compiler knows every implementation, so a `switch` over it needs no `default` and stops compiling when a case is missing. New operations become cheap and new types costly, the opposite of polymorphism, so pick by the kind of change you expect.',
        },
        {
          kind: 'code',
          files: unitFiles(`${U}/deeper-sealed-java21`),
          runnable: false,
          output: unitOutput(`${U}/deeper-sealed-java21`),
          caption: 'An exhaustive switch over a sealed interface of records. Compiled with Java 21.',
        },
      ],
    },
    {
      title: 'the classic forms for older Java',
      blocks: [
        {
          kind: 'prose',
          md: 'The arrow-form `switch` in this lesson is a [[switch expression]], standard since Java 14. Before that, the same code was a switch statement, `case "PICKUP": return subtotal;`, where each case ends in `return` or `break` or else falls through into the next one; the exercise starter uses that form. The `Order` [[record]] arrived in Java 16, and before it you would write a final class with private final fields, a constructor, accessors, `equals`, `hashCode` and `toString`.',
        },
      ],
    },
  ],
  flashcards: [
    { front: 'What is a type code?', back: 'A field, such as a string or enum, that says what kind of thing an object is, so other code branches on it.' },
    { front: 'When is a switch on a type a smell?', back: 'When the same switch repeats in several places, so every new type means editing all of them.' },
    { front: 'What does Replace Conditional with Polymorphism do?', back: 'It moves each case of a type switch into an override on the matching class, so dynamic dispatch picks the behavior.' },
    { front: 'Where does the one remaining switch belong?', back: 'In a factory at the edge, which turns outside codes into objects and fails fast on unknown ones.' },
    { front: 'A status changes during an object’s life. Subclasses or State?', back: 'State. An object cannot change its class, but it can swap a state object held in a field.' },
    { front: 'Why is an instanceof chain no better than the switch?', back: 'It is the same type check in different syntax, repeated wherever it is needed.' },
    { front: 'What does polymorphism make costly?', back: 'Adding an operation: a new method on the interface means an edit in every class.' },
  ],
  glossaryTerms: [
    'type-code',
    'replace-conditional-with-polymorphism',
    'switch-on-type',
    'polymorphism',
    'dynamic-dispatch',
    'override',
    'shotgun-surgery',
    'interface',
    'implementation',
    'factory',
    'fail-fast',
    'strategy-pattern',
    'state-pattern',
    'enum',
    'constant-specific-body',
    'sealed-type',
    'switch-expression',
    'record',
    'open-closed-principle',
    'refactoring',
  ],
  related: ['strategy', 'state', 'enums-with-behavior', 'sealed-pattern-matching', 'ocp', 'refactoring-safely'],
};

export default replaceConditionalsLesson;
