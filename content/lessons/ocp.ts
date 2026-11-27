import type { DecisionNode, MethodDispatchPreset, StandardLesson, UmlBuilderTask, UmlDiagram } from '../types';
import { countTouched, unitFiles, unitOutput } from '../java';

const U = 'lessons/lesson-3-2-ocp';

/** The closed-to-nothing design: two classes switch on one enum. */
const switchDiagram: UmlDiagram = {
  classes: [
    {
      id: 'till',
      name: 'Till',
      kind: 'class',
      x: 2,
      y: 2,
      fields: [
        { visibility: '-', name: 'CARD_FEE_PERCENT', type: 'int', isStatic: true, isFinal: true },
        { visibility: '-', name: 'CARD_MIN_FEE_CENTS', type: 'long', isStatic: true, isFinal: true },
        { visibility: '-', name: 'takingsCents', type: 'long' },
      ],
      methods: [
        { visibility: '+', name: 'pay', params: 'amountCents: long, type: PaymentType', returns: 'void' },
        { visibility: '+', name: 'takingsCents', params: '', returns: 'long' },
      ],
    },
    {
      id: 'printer',
      name: 'ReceiptPrinter',
      kind: 'class',
      x: 2,
      y: 30,
      fields: [],
      methods: [{ visibility: '+', name: 'line', params: 'amountCents: long, type: PaymentType', returns: 'String' }],
    },
    { id: 'type', name: 'PaymentType', kind: 'enum', x: 66, y: 20, constants: ['CASH', 'CARD'], fields: [], methods: [] },
  ],
  relations: [
    { id: 'till-type', from: 'till', to: 'type', kind: 'dependency', label: 'switch', field: 'type' },
    { id: 'printer-type', from: 'printer', to: 'type', kind: 'dependency', label: 'switch', field: 'type' },
  ],
};

/** The open design: Till talks to the PaymentMethod socket, and each way to pay plugs in. */
const socketDiagram: UmlDiagram = {
  classes: [
    {
      id: 'till',
      name: 'Till',
      kind: 'class',
      x: 16,
      y: 2,
      fields: [{ visibility: '-', name: 'takingsCents', type: 'long' }],
      methods: [
        { visibility: '+', name: 'pay', params: 'amountCents: long, method: PaymentMethod', returns: 'void' },
        { visibility: '+', name: 'takingsCents', params: '', returns: 'long' },
      ],
    },
    {
      id: 'method',
      name: 'PaymentMethod',
      kind: 'interface',
      x: 24,
      y: 24,
      fields: [],
      methods: [
        { visibility: '+', name: 'name', params: '', returns: 'String', isAbstract: true },
        { visibility: '+', name: 'feeCents', params: 'amountCents: long', returns: 'long', isAbstract: true },
      ],
    },
    {
      id: 'cash',
      name: 'CashPayment',
      kind: 'class',
      x: 2,
      y: 46,
      fields: [],
      methods: [{ visibility: '+', name: 'feeCents', params: 'amountCents: long', returns: 'long' }],
    },
    {
      id: 'card',
      name: 'CardPayment',
      kind: 'class',
      x: 46,
      y: 46,
      fields: [],
      methods: [{ visibility: '+', name: 'feeCents', params: 'amountCents: long', returns: 'long' }],
    },
    {
      id: 'wallet',
      name: 'MobileWalletPayment',
      kind: 'class',
      x: 72,
      y: 26,
      fields: [],
      methods: [{ visibility: '+', name: 'feeCents', params: 'amountCents: long', returns: 'long' }],
    },
  ],
  relations: [
    { id: 'r-till', from: 'till', to: 'method', kind: 'dependency', label: 'feeCents()' },
    { id: 'r-cash', from: 'cash', to: 'method', kind: 'realization' },
    { id: 'r-card', from: 'card', to: 'method', kind: 'realization' },
    { id: 'r-wallet', from: 'wallet', to: 'method', kind: 'realization', fromSide: 'left', toSide: 'right' },
  ],
  stages: [
    { caption: 'PaymentMethod is the socket: every way to pay has a name and a fee rule.', add: ['method'], focus: ['method'] },
    { caption: 'Cash and card plug in as classes of their own.', add: ['cash', 'card', 'r-cash', 'r-card'], focus: ['cash', 'card'] },
    { caption: 'Till depends on the socket only. It never names a payment class.', add: ['till', 'r-till'], focus: ['till', 'r-till'] },
    { caption: 'Mobile wallets arrive as one new class. Nothing that already worked was edited.', add: ['wallet', 'r-wallet'], focus: ['wallet', 'r-wallet'] },
  ],
};

const feeDispatch: MethodDispatchPreset = {
  title: 'Which feeCents runs?',
  classes: [
    { name: 'PaymentMethod', kind: 'interface', methods: ['name()', 'feeCents(long)'] },
    { name: 'CashPayment', parent: 'PaymentMethod', methods: ['name()', 'feeCents(long)'] },
    { name: 'CardPayment', parent: 'PaymentMethod', methods: ['name()', 'feeCents(long)'] },
    { name: 'MobileWalletPayment', parent: 'PaymentMethod', methods: ['name()', 'feeCents(long)'] },
  ],
  steps: [
    {
      code: 'method.feeCents(1000)',
      variable: 'PaymentMethod method = new CashPayment()',
      staticType: 'PaymentMethod',
      runtimeType: 'CashPayment',
      compileTime: 'feeCents(long)',
      runTime: 'CashPayment',
      output: '0',
      caption: "This is the till's line. The compiler only checks that PaymentMethod declares feeCents(long); at run time the cash object answers with its own rule: no fee.",
    },
    {
      code: 'method.feeCents(1000)',
      variable: 'PaymentMethod method = new CardPayment()',
      staticType: 'PaymentMethod',
      runtimeType: 'CardPayment',
      compileTime: 'feeCents(long)',
      runTime: 'CardPayment',
      output: '20',
      caption: 'Same line, a card this time. CardPayment runs its own rule: 2%, and at least 5 cents.',
    },
    {
      code: 'method.feeCents(1000)',
      variable: 'PaymentMethod method = new MobileWalletPayment()',
      staticType: 'PaymentMethod',
      runtimeType: 'MobileWalletPayment',
      compileTime: 'feeCents(long)',
      runTime: 'MobileWalletPayment',
      output: '10',
      caption: 'A class written after the till, and the till still calls it correctly: 1%, 10 cents. That is extension without modification.',
    },
  ],
};

const plugInTree: DecisionNode = {
  id: 'arrive',
  question: 'Do new kinds of it keep arriving?',
  options: [
    {
      label: 'Rarely',
      next: { id: 'enum', recommendation: 'Keep the enum and switch', reason: 'A closed, stable set, such as cup sizes, reads best as an enum. An interface would add classes and buy nothing.' },
    },
    {
      label: 'Yes',
      next: {
        id: 'differ',
        question: 'Do the kinds differ in behavior?',
        options: [
          {
            label: 'Only numbers',
            next: { id: 'data', recommendation: 'Use data', reason: 'If kinds differ only in values, such as a flat fee rate, a map or a table of rates is enough. A new kind is a new entry, not new code.' },
          },
          {
            label: 'Behavior',
            next: {
              id: 'socket',
              recommendation: 'Put an interface there',
              reason: 'Name the variation point with an interface and give each kind its own class. New kinds become new classes, and nothing that works gets edited.',
            },
          },
        ],
      },
    },
  ],
};

const discountDrill: UmlBuilderTask = {
  id: 'ocp-builder-discounts',
  title: 'The discount socket',
  prompt:
    'Draw the design from the exercise. `Discount` is an interface; the other four are classes. `Checkout` keeps its discounts in a field, and `StaffDiscount`, `HappyHourDiscount` and `MealDealDiscount` each implement `Discount`. Leave out fields and methods.',
  palette: ['Checkout', 'Discount', 'StaffDiscount', 'HappyHourDiscount', 'MealDealDiscount'],
  target: {
    classes: [
      { id: 'checkout', name: 'Checkout', kind: 'class', x: 2, y: 2, fields: [], methods: [] },
      { id: 'discount', name: 'Discount', kind: 'interface', x: 40, y: 2, fields: [], methods: [] },
      { id: 'staff', name: 'StaffDiscount', kind: 'class', x: 2, y: 20, fields: [], methods: [] },
      { id: 'happy', name: 'HappyHourDiscount', kind: 'class', x: 30, y: 20, fields: [], methods: [] },
      { id: 'deal', name: 'MealDealDiscount', kind: 'class', x: 62, y: 20, fields: [], methods: [] },
    ],
    relations: [
      { id: 'r-checkout', from: 'checkout', to: 'discount', kind: 'association', navigable: true, toMultiplicity: '*' },
      { id: 'r-staff', from: 'staff', to: 'discount', kind: 'realization' },
      { id: 'r-happy', from: 'happy', to: 'discount', kind: 'realization' },
      { id: 'r-deal', from: 'deal', to: 'discount', kind: 'realization' },
    ],
  },
  hints: {
    discount: 'Discount declares methods without bodies, and three classes fill them in, so it is an interface.',
    'r-checkout': 'Checkout holds its list of discounts for its whole life, so draw a plain association from Checkout to Discount.',
    'r-deal': 'MealDealDiscount fills in the methods Discount promises, so draw a realization: a dashed line with a hollow triangle at Discount.',
  },
  checkMembers: false,
  checkMultiplicity: false,
};

const PAY_ORDER = [
  'PaymentType.java',
  'PaymentMethod.java',
  'CashPayment.java',
  'CardPayment.java',
  'MobileWalletPayment.java',
  'Till.java',
  'ReceiptPrinter.java',
  'PaymentTest.java',
  'MobileWalletPaymentTest.java',
  'Main.java',
];

const before = unitFiles(`${U}/before`, { order: PAY_ORDER });
const beforeChanged = unitFiles(`${U}/before-changed`, { order: PAY_ORDER });
const after = unitFiles(`${U}/after`, { order: PAY_ORDER });
const afterChanged = unitFiles(`${U}/after-changed`, { order: PAY_ORDER });

export const ocpLesson: StandardLesson = {
  id: 'ocp',
  module: 'm3',
  order: 2,
  number: '3.2',
  title: 'Open/Closed Principle',
  idea: 'Add new behavior by adding new classes, not by editing code that already works: put an interface where new variants keep arriving.',
  minutes: 13,
  prerequisites: ['inheritance-polymorphism', 'abstract-vs-interface', 'srp'],
  outcomes: [
    'Spot the switch-on-type smell and the variation point hiding behind it.',
    'Put an interface at the variation point, so a new variant is a new class wired in at the composition root.',
    'Decide in an interview where a design should be open, and where a plain enum is enough.',
  ],
  analogy: {
    title: 'A power strip',
    body: 'When you buy a new lamp, you plug it into a power strip. Nobody rewires the house: the socket is a standard shape, and anything with the matching plug works.\n\nCode can work the same way. Give the part that varies a standard socket, an interface, and a new variant plugs in without anyone opening the code that already works.',
  },
  pain: {
    story:
      "Daily Grind's `Till` works out the fee each payment company keeps, and `ReceiptPrinter` names the payment on the receipt. Both switch on a `PaymentType` enum with two values, cash and card. Everything works, and both classes are tested.",
    code: unitFiles(`${U}/pain`, { order: PAY_ORDER }),
    changeRequest: '"Accept mobile wallet payments. The wallet company keeps 1%."',
    hurts: [
      '`Till` is finished and tested, yet a new way to pay means opening it again and adding a branch.',
      'The same switch sits in `ReceiptPrinter`, so the change lands there too, and in the enum, and in the tests.',
      'Only its own file can add a constant to `PaymentType`, so a payment partner can’t plug in a class of its own; every new provider waits on an edit to your code.',
    ],
  },
  steps: [
    {
      title: 'Spot the switch on type',
      md: "Daily Grind's `Till` and `ReceiptPrinter` both decide what to do by switching on `PaymentType`. Each switch works today. The trouble is the next request: every new way to pay means opening both classes, adding a branch to each, and retesting code that already worked. This is the [[switch-on-type|switch-on-type smell]].",
      diagram: {
        kind: 'umlCode',
        diagram: switchDiagram,
        files: unitFiles(`${U}/pain`, { only: ['Till.java', 'ReceiptPrinter.java', 'PaymentType.java'] }),
        caption: 'Two classes switch on one enum, so a new constant means editing all three files.',
        title: 'Till, ReceiptPrinter and the PaymentType they switch on',
      },
      callout: {
        tone: 'javaNote',
        md: 'A switch expression over an enum, like the two here, must cover every constant, so the compiler points at each switch when you add `MOBILE_WALLET`. That helps you find the edits; it does not remove them. A `default` branch is worse: it compiles silently and sends the new constant down the wrong path.',
      },
    },
    {
      title: 'Open for extension, closed for modification',
      md: 'The [[Open/Closed Principle]] (OCP), the O in [[SOLID]], says code should be open for extension but closed for modification. Closed means a new kind of payment forces no edits to `Till`; open means you can still add one. The trick is a [[variation point]]: name the thing that varies, put an [[interface]] there, and give each variant its own class. `PaymentMethod` is that socket, and `Till` only ever talks to it.',
      diagram: { kind: 'uml', diagram: socketDiagram, stage: 2, caption: 'Till knows the socket, PaymentMethod, and none of the classes plugged into it.', title: 'The PaymentMethod socket' },
    },
    {
      title: 'One call, many classes',
      md: "Inside `Till.pay`, one line does the work: `method.feeCents(amountCents)`. The compiler only checks that `PaymentMethod` has that method; at run time, [[dynamic dispatch]] runs the version in the object's own class. That is why the till can call a class that did not exist when the till was written. Step through the same call with three different objects.",
      diagram: { kind: 'visualizer', id: 'method-dispatch', preset: feeDispatch, caption: 'Same line of code, three objects, three fee rules.' },
    },
    {
      title: 'Plug in the new device',
      md: 'Mobile wallets arrive as `MobileWalletPayment`, one new class with its own test. Nothing that already worked is opened. The only line that mentions the new class is in `Main`, the [[composition root]], where the program chooses which objects to create. That edit is wiring, not a change to a working rule.',
      diagram: { kind: 'uml', diagram: socketDiagram, caption: 'The wallet plugs into the socket. Till and the existing payment classes are untouched.', title: 'Adding MobileWalletPayment' },
    },
    {
      title: 'Closed against what?',
      md: 'No class can be closed against every change, so choose the change you expect. Daily Grind adds payment options every year, and each payment company sets its own fee rule, so payments get a socket. Cup sizes have been small, medium and large for ten years, so a plain enum is fine there. Use the flowchart before you add an interface.',
      diagram: {
        kind: 'decision',
        title: 'Plug-in point or plain switch?',
        tree: plugInTree,
        caption: 'Answer for one thing in your design that might vary, such as payment types or cup sizes.',
      },
      callout: {
        tone: 'mistake',
        md: 'Reading OCP as "never edit a class again" is a common mistake. Bugs get fixed and requirements change; closed means that one expected kind of change, here a new way to pay, needs no edits to code that works.',
      },
    },
  ],
  example: {
    intro: 'Seven files: the `PaymentMethod` socket, three payment classes, the till and the receipt printer that use the socket, and a driver. Turn on line notes for the reasoning behind each line.',
    files: unitFiles(`${U}/example`, { order: PAY_ORDER }),
    mainClass: 'dailygrind.payments.Main',
    lineNotes: {
      'dailygrind/payments/PaymentMethod.java:4': 'The variation point, named. Everything that differs between payment kinds sits behind these two methods.',
      'dailygrind/payments/PaymentMethod.java:9': 'Each payment company sets its own fee rule, so each class supplies its own feeCents.',
      'dailygrind/payments/CardPayment.java:15': 'The card rule, minimum and all, lives in the card class. Changing it touches no other file.',
      'dailygrind/payments/MobileWalletPayment.java:4': 'The whole change request: one new class that implements the socket.',
      'dailygrind/payments/Till.java:9': 'The parameter is the interface, so any payment class, old or new, can be passed in.',
      'dailygrind/payments/Till.java:11': 'One line replaces the switch. Dynamic dispatch picks the fee rule from the object’s class.',
      'dailygrind/payments/ReceiptPrinter.java:6': 'The second switch is gone too: the printer asks the payment method for its name.',
      'dailygrind/payments/Main.java:10': 'The composition root: the only place that names the concrete payment classes.',
      'dailygrind/payments/Main.java:13': 'The same call for all three. The till has no idea which class it is talking to.',
    },
    output: unitOutput(`${U}/example`),
  },
  beforeAfter: {
    intro: 'Here is the payment code both ways: two classes switching on `PaymentType`, and two classes talking to the `PaymentMethod` socket. Then accept mobile wallets in each, with the wallet company keeping 1%.',
    changeRequest: '"Accept mobile wallet payments. The wallet company keeps 1%."',
    before,
    beforeChanged,
    after,
    afterChanged,
    filesTouched: { before: countTouched(before, beforeChanged), after: countTouched(after, afterChanged) },
    summary:
      'Before, mobile wallets edit four files: the enum, both switches and the test. After, they edit none: `MobileWalletPayment` and its test are new files, and every existing file, `Till` and `ReceiptPrinter` included, stays exactly as it was.',
  },
  exerciseId: 'ocp-meal-deal',
  visualizerIds: ['method-dispatch'],
  tryIt:
    'Daily Grind wants a meal deal: 100 cents off every drink-and-pastry pair. `Checkout` already applies any `Discount` it is given, so add `MealDealDiscount` as a new class and plug it in at `Main`, the composition root. Every other file must stay byte for byte the same, and a design check compares them with the originals.',
  tryItBlocks: [{ kind: 'umlBuilder', task: discountDrill }],
  whenToUse: {
    useWhen: [
      'New variants of something keep arriving, such as payment methods or discounts.',
      'The same switch on a type appears in more than one class.',
      'Other teams or modules need to add variants without editing your code.',
    ],
    avoidWhen: [
      'The set is closed and stable, such as cup sizes or the days of the week.',
      'Variants differ only in a number, which a map or a table can hold.',
      'You have one variant and no sign of a second.',
    ],
    costs: [
      'One more type, and a class for every variant.',
      'Behavior is spread over several files, so following the whole flow takes some jumping around.',
      'New operations get harder: adding a method to the interface edits every implementation.',
    ],
    alternatives: [
      'An enum with fields or constant-specific methods, for a closed set (lesson 1.8).',
      'A `Map` from a key to a value or a lambda, for variation that is really data.',
      'A sealed interface, when the set is closed and you want the compiler to know every case (lesson 1.13).',
    ],
  },
  inTheJdk: [
    {
      api: '`List.sort(Comparator)`',
      explanation: 'In the Java Development Kit (JDK), the sorting code is closed: it never changes, yet it sorts by any rule you pass in as a `Comparator`. A new ordering is a new comparator, not an edit to the sort.',
    },
    {
      api: '`java.io.InputStream`',
      explanation: '`InputStream` is a socket for byte sources: `FileInputStream`, `ByteArrayInputStream` and many more plug into it. Code written against `InputStream` reads from sources added years later without a single edit.',
    },
    {
      api: '`java.util.ServiceLoader`',
      explanation: 'It finds implementations of an interface that other Java archive (JAR) files declare, at run time. `java.sql.DriverManager` uses it to load database drivers, so a new driver plugs in without recompiling the code that uses it.',
    },
  ],
  interview: {
    whenToMention:
      'When the interviewer adds a new kind of something mid-interview, such as a new vehicle type or payment method. Show that your design takes it as a new class, and point at the one place, usually `Main` or a factory, that wires it in.',
    sayItLikeThis: [
      "Payment types will keep coming, so I'll put a `PaymentMethod` interface here. A new type is a new class, and `Till` never changes.",
      "I'd rather not switch on the type in two places. When a third payment arrives, I'd have to find and edit every switch.",
      'Cup sizes are a closed set, so an enum is fine there. I only add an interface where I expect new variants.',
    ],
    followUps: [
      {
        q: 'Doesn’t adding a class still mean editing `Main`?',
        a: 'Yes, one line in the composition root, where objects are created and wired together. That is wiring. The rules that already work, in `Till` and the other payment classes, are never opened, so they cannot break.',
      },
      {
        q: 'How do you know where to put the extension points?',
        a: 'From the requirements and their history: things that changed before, or that the business says will vary. I do not add interfaces everywhere in advance; when a second variant shows up, I refactor to a socket and stay closed for the third.',
      },
      {
        q: 'What is the downside of the open design?',
        a: 'More types, and behavior spread over several classes. It is also open in one direction only: a new payment type is cheap, but a new operation on every payment type means editing every class.',
      },
    ],
    redFlags: [
      'The same switch on a type code in several classes.',
      'An interface in front of every class "just in case", each with one implementation forever.',
      'Calling a design open while every new variant still edits a shared method.',
      'Choosing behavior with a chain of `instanceof` checks.',
    ],
  },
  mistakes: [
    'Adding an interface for something that never varies. Every extension point costs a type, and a jump while reading.',
    'Keeping a hidden switch: the till uses the interface, but a factory or a printer still switches on a type string.',
    'Reading "closed" as "never edit". Bugs and new requirements still change code; OCP is about the changes you expect.',
    'Sending a new variant down a `default` branch instead of giving it a class of its own.',
    'Designing the interface too narrowly, so the next variant needs a parameter it does not have. Pass what the variants need.',
  ],
  quiz: [
    {
      kind: 'predictOutput',
      id: 'ocp-q1',
      prompt: '`feeCents` was written when there were only cash and card. Later, `MOBILE_WALLET` was added to the enum, and nobody touched the switch. What does this print?',
      snippetId: 'ocp-default-branch',
      distractors: ['2970', '2960', 'Nothing: it does not compile, because MOBILE_WALLET has no case'],
      distractorWhy: [
        '2970 would be right if the wallet’s 1% fee were charged. Nobody added a case, so the wallet falls into default and pays no fee.',
        'Only the card pays a fee: 20 cents on 1,000. Cash and the wallet both land in default and pay 0, so the total is 2,980.',
        'A switch statement with a default branch compiles even when a constant has no case. Only a switch expression without default must cover every constant.',
      ],
      why: 'The wallet silently takes the default branch and pays no fee, so the takings are overstated by 10 cents. Nothing failed; somebody had to remember to edit the switch.',
    },
    {
      kind: 'single',
      id: 'ocp-q2',
      prompt: 'In the open design, Daily Grind starts accepting gift cards. Which files change?',
      options: [
        {
          text: 'A new `GiftCardPayment` class and its test, plus one line in `Main` to create it',
          correct: true,
          why: 'The till and the printer only know `PaymentMethod`, so the new class plugs in. Main, the composition root, is where it is created.',
        },
        { text: '`Till`, `ReceiptPrinter` and `PaymentMethod`', correct: false, why: 'None of them names a concrete payment class, so none of them has to change.' },
        { text: '`PaymentType` and every switch on it', correct: false, why: 'That was the old design. The open design has no type code to extend.' },
        { text: 'Nothing at all: the till finds new payment classes by itself', correct: false, why: 'Something still has to create the object. That one line lives in Main, the composition root.' },
      ],
    },
    {
      kind: 'multi',
      id: 'ocp-q3',
      prompt: 'Which are signs that a design is missing a variation point?',
      options: [
        { text: 'The same switch on a type code appears in several classes', correct: true, why: 'Every new type means finding and editing each switch.' },
        { text: 'Adding a new kind of thing means editing a class that already works and is tested', correct: true, why: 'That is what not being closed against this kind of change looks like.' },
        { text: 'A method uses `instanceof` to decide what to do with each object', correct: true, why: 'Type checks are a switch in disguise: a new type means another branch.' },
        { text: 'An enum lists the three cup sizes', correct: false, why: 'A closed, stable set is fine as an enum. Not everything needs a plug-in point.' },
        { text: 'A class takes an interface in its constructor', correct: false, why: 'That is what a plug-in point looks like: the class works with any implementation.' },
      ],
    },
    {
      kind: 'single',
      id: 'ocp-q4',
      prompt: 'Which statement about the Open/Closed Principle is accurate?',
      options: [
        {
          text: 'Code should need no edits for the kinds of change you expect, and take new behavior through extension points',
          correct: true,
          why: 'Closed is about expected changes, such as new payment types, and open is about the socket they plug into.',
        },
        { text: 'Once a class is written, it must never be edited again', correct: false, why: 'Bugs get fixed and requirements change. Closed means a new variant forces no edits, not that the file is frozen.' },
        { text: 'Every class needs an interface in front of it, in case it changes', correct: false, why: 'Extension points cost something. Add them where variation is real or expected.' },
        { text: 'Extending always means subclassing the old class and overriding its methods', correct: false, why: 'Subclassing is one way, but an interface with separate implementations is usually the safer socket.' },
      ],
    },
    {
      kind: 'single',
      id: 'ocp-q5',
      prompt: 'Cup sizes at Daily Grind have been small, medium and large for ten years. Should `Size` become an interface with a class per size?',
      options: [
        { text: 'No: a closed, stable set is fine as an enum, even with a switch on it', correct: true, why: 'Close the design against changes you expect. Nobody expects a new cup size, so the socket would buy nothing.' },
        { text: 'Yes: every switch breaks the Open/Closed Principle', correct: false, why: 'A switch over a set that never grows has nothing to stay closed against.' },
        { text: 'Yes: interfaces are always more flexible', correct: false, why: 'Flexibility nobody uses is just cost: more types and more files.' },
        { text: 'No, because enums cannot have behavior', correct: false, why: 'They can: an enum can have fields, methods and constant-specific bodies (lesson 1.8). That is not the reason.' },
      ],
    },
  ],
  takeaways: [
    'Open for extension, closed for modification: a new variant should be a new class, not an edit to code that works.',
    'Find the variation point, put an interface there, and keep every switch on the type out of your clients.',
    'Close your design against the changes you expect; a stable, closed set is fine as an enum.',
  ],
  deeper: [
    {
      title: 'where the idea came from',
      blocks: [
        {
          kind: 'prose',
          md: 'Bertrand Meyer named the Open/Closed Principle in *Object-Oriented Software Construction* (1988), using inheritance: extend a finished class with a subclass instead of editing it. Robert Martin later recast it around interfaces, which is the form used today. Craig Larman’s [[Protected Variations]] says the same thing in other words: find the points where change is predicted and wrap them in a stable interface.',
        },
      ],
    },
    {
      title: 'open in one direction',
      blocks: [
        {
          kind: 'prose',
          md: 'An interface makes new types cheap and new operations expensive: adding `refund` to `PaymentMethod` edits every payment class. A switch is the opposite: a new operation is one new method, but every new type edits every switch. This trade-off is called the [[expression problem]]; choose the side that matches the changes you expect.',
        },
      ],
    },
    {
      title: 'thread safety',
      blocks: [
        {
          kind: 'prose',
          md: 'The payment classes hold only constants, so one instance can serve every till at once. `Till` keeps a running total; if several threads share one till, guard `takingsCents` with a lock or an `AtomicLong`, a choice the payment classes never have to know about.',
        },
      ],
    },
    {
      title: 'modern Java: switch expressions and sealed types',
      blocks: [
        {
          kind: 'prose',
          md: 'The pain code uses switch expressions, such as `case CASH -> 0;`, which are standard since Java 14. Their classic form is a `switch` statement with `case CASH:` labels and a `return` or `break` in each branch, and it does not force you to cover every constant.',
        },
        {
          kind: 'callout',
          tone: 'javaNote',
          md: 'When a set really is closed, a Java 17 sealed interface lists every implementation: `sealed interface PaymentMethod permits CashPayment, CardPayment`. In Java 21, a pattern-matching switch over a sealed type must cover every case, so the compiler checks you. That trades openness for safety: outsiders can no longer add a payment type.',
        },
      ],
    },
  ],
  flashcards: [
    { front: 'What does the Open/Closed Principle say?', back: 'Code should be open for extension but closed for modification: add behavior with new code, not by editing code that works.' },
    { front: 'What is a variation point?', back: 'A place where behavior is expected to vary, named by an interface so new variants can plug in.' },
    { front: 'What is the switch-on-type smell?', back: 'Choosing behavior by switching on a type code. Every new type means editing every switch.' },
    { front: 'Where does a new variant get wired in?', back: 'In the composition root, usually Main or a factory: the one place that names concrete classes.' },
    { front: 'When is a plain enum better than an interface?', back: 'When the set is closed and stable, such as cup sizes. An interface would add classes and buy nothing.' },
    { front: 'What does an open design make harder?', back: 'Adding a new operation: a new method on the interface edits every implementation.' },
  ],
  glossaryTerms: [
    'open-closed-principle',
    'variation-point',
    'switch-on-type',
    'interface',
    'dynamic-dispatch',
    'polymorphism',
    'composition-root',
    'extensibility',
    'protected-variations',
    'expression-problem',
    'realization',
    'solid',
  ],
  related: ['srp', 'lsp', 'dip', 'strategy', 'replace-conditionals', 'extension-points', 'encapsulate-what-varies'],
};

export default ocpLesson;
