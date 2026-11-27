import type { ObjectMemoryPreset, StandardLesson, UmlDiagram } from '../types';
import { countTouched, unitFile, unitFiles, unitOutput } from '../java';

const U = 'lessons/lesson-1-1-classes-objects';

/** Order with its two constructors, then the Till that owns the ticket counter. */
export const ordersDiagram: UmlDiagram = {
  classes: [
    {
      id: 'order',
      name: 'Order',
      kind: 'class',
      x: 2,
      y: 2,
      fields: [
        { visibility: '+', name: 'STANDARD_SHOTS', type: 'int', isStatic: true, isFinal: true },
        { visibility: '-', name: 'MAX_SHOTS', type: 'int', isStatic: true, isFinal: true },
        { visibility: '-', name: 'ticket', type: 'int', isFinal: true },
        { visibility: '-', name: 'drink', type: 'String', isFinal: true },
        { visibility: '-', name: 'shots', type: 'int', isFinal: true },
      ],
      methods: [
        { visibility: '+', name: 'Order', params: 'ticket: int, drink: String, shots: int', returns: '' },
        { visibility: '+', name: 'Order', params: 'ticket: int, drink: String', returns: '' },
        { visibility: '+', name: 'ticket', params: '', returns: 'int' },
        { visibility: '+', name: 'drink', params: '', returns: 'String' },
        { visibility: '+', name: 'summary', params: '', returns: 'String' },
      ],
    },
    {
      id: 'till',
      name: 'Till',
      kind: 'class',
      x: 64,
      y: 2,
      fields: [
        { visibility: '-', name: 'FIRST_TICKET', type: 'int', isStatic: true, isFinal: true },
        { visibility: '-', name: 'cafe', type: 'String', isFinal: true },
        { visibility: '-', name: 'nextTicket', type: 'int' },
      ],
      methods: [
        { visibility: '+', name: 'Till', params: 'cafe: String', returns: '' },
        { visibility: '+', name: 'take', params: 'drink: String', returns: 'Order' },
        { visibility: '+', name: 'take', params: 'drink: String, shots: int', returns: 'Order' },
        { visibility: '+', name: 'cafe', params: '', returns: 'String' },
      ],
    },
  ],
  relations: [{ id: 'creates', from: 'till', to: 'order', kind: 'dependency', label: 'creates' }],
  stages: [
    { caption: 'Order declares its fields and methods once; every order object gets its own field values.', add: ['order'], focus: ['order'] },
    { caption: 'Till owns the ticket counter as an instance field, and creates the orders.', add: ['till', 'creates'], focus: ['till'] },
  ],
};

const orderFields = (ticket: string, drink: string, shots: string) => [
  { name: 'ticket', text: ticket },
  { name: 'drink', text: drink },
  { name: 'shots', text: shots },
];

/** Object memory: default field values, then a chained constructor filling them in. */
export const constructionPreset: ObjectMemoryPreset = {
  title: 'Building an order through a chained constructor',
  code: ['Order latte = new Order(1, "latte");', 'Order mocha = new Order(2, "mocha", 2);'],
  steps: [
    {
      line: 0,
      stack: [],
      heap: [{ id: '#1', type: 'Order', fields: orderFields('0', 'null', '0') }],
      caption: 'new sets aside memory for an Order. Before any constructor code runs, every field holds its default value: 0 for numbers and null for references.',
    },
    {
      line: 0,
      stack: [],
      heap: [{ id: '#1', type: 'Order', fields: orderFields('0', 'null', '0') }],
      caption: 'The two-argument constructor runs, and its only line is this(1, "latte", STANDARD_SHOTS). Control passes to the full constructor, which checks the ticket and the shots.',
    },
    {
      line: 0,
      stack: [],
      heap: [{ id: '#1', type: 'Order', fields: orderFields('1', '"latte"', '1') }],
      caption: 'The checks pass, so the full constructor assigns every field. this.ticket = ticket copies the parameter into the field of the object being built.',
    },
    {
      line: 0,
      stack: [{ name: 'latte', type: 'Order', value: { kind: 'ref', to: '#1' } }],
      heap: [{ id: '#1', type: 'Order', fields: orderFields('1', '"latte"', '1') }],
      caption: 'Only now, with every field valid, does the reference land in latte. No other code ever saw the order half-built.',
    },
    {
      line: 1,
      stack: [
        { name: 'latte', type: 'Order', value: { kind: 'ref', to: '#1' } },
        { name: 'mocha', type: 'Order', value: { kind: 'ref', to: '#2' } },
      ],
      heap: [
        { id: '#1', type: 'Order', fields: orderFields('1', '"latte"', '1') },
        { id: '#2', type: 'Order', fields: orderFields('2', '"mocha"', '2') },
      ],
      caption: 'This call matches the three-argument constructor, which runs directly. The mocha gets two shots.',
    },
  ],
};

const till = (cafe: string, next: string) => [
  { name: 'cafe', text: cafe },
  { name: 'nextTicket', text: next },
];

const ref = (name: string, type: string, to: string) => ({ name, type, value: { kind: 'ref' as const, to } });

/** Object memory: two tills with independent counters, and the orders they create. */
export const tillsPreset: ObjectMemoryPreset = {
  title: 'Two tills, two counters',
  code: [
    'Till downtown = new Till("Downtown");',
    'Till uptown = new Till("Uptown");',
    'Order latte = downtown.take("latte");',
    'Order mocha = downtown.take("mocha", 2);',
    'Order flatWhite = uptown.take("flat white");',
  ],
  steps: [
    {
      line: 0,
      stack: [ref('downtown', 'Till', '#1')],
      heap: [{ id: '#1', type: 'Till', fields: till('"Downtown"', '1') }],
      caption: 'new Till("Downtown") creates a till with its own cafe field and its own nextTicket, starting at 1.',
    },
    {
      line: 1,
      stack: [ref('downtown', 'Till', '#1'), ref('uptown', 'Till', '#2')],
      heap: [
        { id: '#1', type: 'Till', fields: till('"Downtown"', '1') },
        { id: '#2', type: 'Till', fields: till('"Uptown"', '1') },
      ],
      caption: 'A second new makes a second, separate object. Each till has a nextTicket of its own.',
    },
    {
      line: 2,
      stack: [ref('downtown', 'Till', '#1'), ref('uptown', 'Till', '#2'), ref('latte', 'Order', '#3')],
      heap: [
        { id: '#1', type: 'Till', fields: till('"Downtown"', '2') },
        { id: '#2', type: 'Till', fields: till('"Uptown"', '1') },
        { id: '#3', type: 'Order', fields: orderFields('1', '"latte"', '1') },
      ],
      caption: "take runs on downtown, so it reads and moves downtown's counter only. The latte gets ticket 1, and downtown's nextTicket becomes 2.",
    },
    {
      line: 3,
      stack: [ref('downtown', 'Till', '#1'), ref('uptown', 'Till', '#2'), ref('latte', 'Order', '#3'), ref('mocha', 'Order', '#4')],
      heap: [
        { id: '#1', type: 'Till', fields: till('"Downtown"', '3') },
        { id: '#2', type: 'Till', fields: till('"Uptown"', '1') },
        { id: '#3', type: 'Order', fields: orderFields('1', '"latte"', '1') },
        { id: '#4', type: 'Order', fields: orderFields('2', '"mocha"', '2') },
      ],
      caption: "The mocha gets ticket 2 through the other take overload. Uptown's counter has not moved.",
    },
    {
      line: 4,
      stack: [
        ref('downtown', 'Till', '#1'),
        ref('uptown', 'Till', '#2'),
        ref('latte', 'Order', '#3'),
        ref('mocha', 'Order', '#4'),
        ref('flatWhite', 'Order', '#5'),
      ],
      heap: [
        { id: '#1', type: 'Till', fields: till('"Downtown"', '3') },
        { id: '#2', type: 'Till', fields: till('"Uptown"', '2') },
        { id: '#3', type: 'Order', fields: orderFields('1', '"latte"', '1') },
        { id: '#4', type: 'Order', fields: orderFields('2', '"mocha"', '2') },
        { id: '#5', type: 'Order', fields: orderFields('1', '"flat white"', '1') },
      ],
      caption: "Uptown's first order gets ticket 1, as the change request asked. STANDARD_SHOTS is in no box: a static field belongs to the class, once, not to each object.",
    },
  ],
};

const account = (owner: string, cents: string) => [
  { name: 'owner', text: owner },
  { name: 'balanceCents', text: cents },
];

/** Object memory for "Try it": the two accounts the exercise's driver creates. */
export const bankAccountsPreset: ObjectMemoryPreset = {
  title: 'Two bank accounts',
  code: [
    'BankAccount cafe = new BankAccount("Daily Grind", 50000);',
    'BankAccount savings = new BankAccount("Savings");',
    'cafe.withdraw(20000);',
    'savings.deposit(20000);',
  ],
  steps: [
    {
      line: 0,
      stack: [ref('cafe', 'BankAccount', '#1')],
      heap: [{ id: '#1', type: 'BankAccount', fields: account('"Daily Grind"', '50000') }],
      caption: 'The full constructor checks the opening balance and stores both fields.',
    },
    {
      line: 1,
      stack: [ref('cafe', 'BankAccount', '#1'), ref('savings', 'BankAccount', '#2')],
      heap: [
        { id: '#1', type: 'BankAccount', fields: account('"Daily Grind"', '50000') },
        { id: '#2', type: 'BankAccount', fields: account('"Savings"', '0') },
      ],
      caption: 'The owner-only constructor chains to the full one with this(owner, 0), so the new account opens at 0 cents.',
    },
    {
      line: 2,
      stack: [ref('cafe', 'BankAccount', '#1'), ref('savings', 'BankAccount', '#2')],
      heap: [
        { id: '#1', type: 'BankAccount', fields: account('"Daily Grind"', '30000') },
        { id: '#2', type: 'BankAccount', fields: account('"Savings"', '0') },
      ],
      caption: "withdraw runs on cafe, so only the café account's balance drops.",
    },
    {
      line: 3,
      stack: [ref('cafe', 'BankAccount', '#1'), ref('savings', 'BankAccount', '#2')],
      heap: [
        { id: '#1', type: 'BankAccount', fields: account('"Daily Grind"', '30000') },
        { id: '#2', type: 'BankAccount', fields: account('"Savings"', '20000') },
      ],
      caption: 'deposit runs on savings. If balanceCents were static, there would be one shared number instead of two, and both accounts would show it.',
    },
  ],
};

const ORDERS_ORDER = ['Order.java', 'Register.java', 'Till.java', 'Main.java'];

const before = unitFiles(`${U}/before`, { order: ORDERS_ORDER });
const beforeChanged = unitFiles(`${U}/before-changed`, { order: ORDERS_ORDER });
const after = unitFiles(`${U}/after`, { order: ORDERS_ORDER });
const afterChanged = unitFiles(`${U}/after-changed`, { order: ORDERS_ORDER });

export const classesObjectsLesson: StandardLesson = {
  id: 'classes-objects',
  module: 'm1',
  order: 1,
  number: '1.1',
  title: 'Classes, objects and constructors',
  idea: 'A class declares the fields and methods once, every object made from it carries its own state, and constructors make sure each object starts out valid.',
  minutes: 13,
  prerequisites: ['java-workspace'],
  outcomes: [
    'Decide which state belongs to each object and which, if any, belongs to the class.',
    'Write constructors that validate their input, with overloads that chain to one place.',
    'Explain why a static counter breaks as soon as a design needs a second instance.',
  ],
  analogy: {
    title: 'One cookie cutter, many cookies',
    body: 'A baker owns one star-shaped cutter and presses out dozens of cookies with it. The cutter decides the shape; each cookie gets its own icing and its own sprinkles. Eat one cookie and the others are still there. A class is the cutter, and every object is a cookie with its own toppings.',
  },
  pain: {
    story:
      "Daily Grind's till prints a ticket number on every order, and baristas call it out when the drink is ready. The first version keeps the next number in one `static` field of `Order`, and lets any code in the package read or set an order's fields. It works, because there is only one café.",
    code: unitFiles(`${U}/pain`, { order: ['Order.java', 'Main.java'] }),
    changeRequest: '"Daily Grind is opening a second café uptown. Each café calls out its own ticket numbers, starting from 1 every morning."',
    hurts: [
      "`nextTicket` is `static`, so the whole program has exactly one counter. Run the code: uptown's first order of the day gets ticket #3.",
      'Nothing in an `Order` says which café it belongs to, so keeping two counts apart means rewriting `Order` and every place that creates one.',
      'Tests share the static counter too. A test that expects ticket #1 passes on its own and fails when another test runs first.',
    ],
  },
  steps: [
    {
      title: 'A class is the cutter, objects are the cookies',
      md: 'A [[class]] is a blueprint: it declares the [[field|fields]] every object will have and the [[method|methods]] it can run. Each `new Order(...)` stamps out one [[object]] with its own field values. In a [[class-diagram]] of the Unified Modeling Language (UML), the middle compartment lists the fields and the bottom one lists the methods.',
      diagram: { kind: 'uml', diagram: ordersDiagram, stage: 0, caption: 'Order declares three instance fields, one public constant and two constructors.', title: 'The Order class' },
    },
    {
      title: 'A constructor makes every object valid',
      md: "A [[constructor]] runs once, when `new` creates the object, and its job is to leave every field valid. `this.ticket = ticket` uses [[this-keyword|this]], the object being built, to tell the field apart from the parameter with the same name. `Order` has two constructors with different parameters, which is [[overload|overloading]], and the short one calls the full one with `this(...)`. That is [[constructor-chaining|constructor chaining]], and it keeps every check in one place.",
      diagram: { kind: 'visualizer', id: 'object-memory', preset: constructionPreset, caption: 'Step through: default values first, then the chained constructor fills in every field.' },
      callout: {
        tone: 'javaNote',
        md: 'A class that declares no constructor gets a [[default-constructor|default constructor]] with no parameters. Once you declare `Order(int, String)`, Java adds nothing, so `new Order()` stops compiling: exactly what you want when an order without a ticket makes no sense.',
      },
    },
    {
      title: 'Instance state lives in each object',
      md: '`Till` keeps `nextTicket` as an [[instance-member|instance field]], so every till object has its own copy. The counter that was one `static` field for the whole program is now one field per café. A second café needs no new code at all, only a second `new Till("Uptown")`.',
      diagram: { kind: 'uml', diagram: ordersDiagram, stage: 1, caption: 'Till holds the counter as an instance field; the dashed arrow shows that it creates orders.', title: 'Till and Order' },
    },
    {
      title: 'Static belongs to the class',
      md: 'Step through two tills taking orders. Each `take` call changes only the till it was called on, so uptown starts at ticket 1 even after downtown has sold two drinks. `STANDARD_SHOTS` appears in no object, because a [[static-member|static member]] belongs to the class itself: there is exactly one, shared by everyone.',
      diagram: { kind: 'visualizer', id: 'object-memory', preset: tillsPreset, caption: 'Two tills, five objects, and no shared counter.' },
      callout: {
        tone: 'mistake',
        md: 'A `static` field that changes, like the old ticket counter, is shared by every object and every test in the program. Keep `static` for constants such as `STANDARD_SHOTS` and for methods that need no object.',
      },
    },
  ],
  example: {
    intro: 'Three files: `Order` with two chained constructors, `Till` with its own counter, and a driver with two cafés. Turn on line notes for the reasoning behind each line.',
    files: unitFiles(`${U}/example`, { order: ['Order.java', 'Till.java', 'Main.java'] }),
    mainClass: 'dailygrind.orders.Main',
    lineNotes: {
      'dailygrind/orders/Order.java:7': 'static final: one constant for the whole class. Every order shares it, and nothing can change it.',
      'dailygrind/orders/Order.java:10': 'An instance field: each Order object has its own ticket. final means the constructor must set it exactly once.',
      'dailygrind/orders/Order.java:14': 'The full constructor holds every check, so an invalid order can never exist.',
      'dailygrind/orders/Order.java:15': 'A guard clause rejects bad input before any field is set.',
      'dailygrind/orders/Order.java:21': 'this.ticket is the field; ticket alone is the parameter. this is the object being built.',
      'dailygrind/orders/Order.java:22': 'requireNonNull fails fast, with the message "drink", when the drink is missing.',
      'dailygrind/orders/Order.java:26': 'An overload: the same name with different parameters. The compiler picks the constructor whose parameters match the call.',
      'dailygrind/orders/Order.java:27': 'Constructor chaining: pass the default shot count to the full constructor, so its checks run here too.',
      'dailygrind/orders/Order.java:39': 'A method reads the fields of the object it is called on: latte.summary() uses the latte\'s ticket and drink.',
      'dailygrind/orders/Till.java:7': 'A private constant: the first ticket of every till.',
      'dailygrind/orders/Till.java:10': 'The counter that used to be static. As an instance field, each till counts on its own.',
      'dailygrind/orders/Till.java:17': 'Build the order first, so an invalid order does not use up a ticket number.',
      'dailygrind/orders/Till.java:18': "Only this till's counter moves. Every other till object is untouched.",
      'dailygrind/orders/Till.java:22': 'Methods overload too: take(drink) and take(drink, shots) share a name and differ in parameters.',
      'dailygrind/orders/Main.java:6': 'Each new Till is a separate object, one per café.',
      'dailygrind/orders/Main.java:11': "Uptown's counter is its own, so its first order is ticket 1.",
      'dailygrind/orders/Main.java:15': 'Static members are reached through the class name, with no object needed.',
    },
    output: unitOutput(`${U}/example`),
  },
  beforeAfter: {
    intro:
      "Take a slightly larger version of each design: the static counter with a `Register` that keeps today's orders, and the instance design with a `Till` that does the same. Then apply the same change request to both.",
    changeRequest: '"Open a second café with its own ticket numbers."',
    before,
    beforeChanged,
    after,
    afterChanged,
    filesTouched: { before: countTouched(before, beforeChanged), after: countTouched(after, afterChanged) },
    summary:
      'Before, the second café rewrites the counter in `Order`, threads a café name through `Register`, and edits the test. After, each café is just another `Till` object: no production file changes, and one new test proves the cafés count separately.',
  },
  exerciseId: 'classes-objects-bank-account',
  visualizerIds: [],
  tryIt:
    "Daily Grind's money sits in a bank account, and the café's software needs to model it. Build `BankAccount` with two chained constructors, `deposit` and `withdraw`, and look hard at a field that is `static` when it should not be. The visualizer shows the two accounts the driver creates, so predict each step before you press Next.",
  tryItBlocks: [{ kind: 'visualizer', id: 'object-memory', preset: bankAccountsPreset, caption: 'The two accounts from the exercise driver, each with its own balance.' }],
  whenToUse: {
    useWhen: [
      'Data and the rules about it belong together, such as a ticket number and the drink it was issued for.',
      'You need many independent copies of the same kind of thing: tills, orders, accounts.',
      'Something must always start valid. Put the checks in the constructor, so no half-built object escapes.',
    ],
    avoidWhen: [
      'The value never changes and belongs to the whole program, like `STANDARD_SHOTS`. Make it a `static final` constant.',
      'A method needs no object state, like formatting cents as dollars. A `static` helper is simpler.',
      'You have only plain data with no rules. A [[record]], covered in lesson 1.5, says that in one line.',
    ],
    costs: [
      'More small classes and names to read than one long procedure.',
      'Every object has to be created and handed to the code that uses it.',
      'Overloaded constructors multiply quickly. Past two or three, a [[static-factory-method|static factory method]] or a builder reads better.',
    ],
    alternatives: [
      'A record for immutable data with validation (lesson 1.5).',
      'Static factory methods with descriptive names, when constructor parameters alone are confusing.',
      'An enum when the set of instances is fixed, such as cup sizes (lesson 1.8).',
    ],
    comparison: {
      caption: 'Instance and static members, and what each one is for.',
      columns: ['Member', 'How many copies', 'Use it for'],
      rows: [
        ['Instance field', 'One per object', 'State that differs between objects, such as `nextTicket` or `balanceCents`'],
        ['Static final field', 'One per class, never changes', 'Constants such as `STANDARD_SHOTS`'],
        ['Static field that changes', 'One for the whole program, shared by everyone', 'Almost never: it behaves like a global variable'],
        ['Instance method', 'Runs on one object', 'Behavior that reads or changes that object, such as `take`'],
        ['Static method', 'Runs without any object', 'Helpers and factories that need no object state'],
      ],
    },
  },
  inTheJdk: [
    {
      api: '`StringBuilder` constructors',
      explanation:
        'In the Java Development Kit (JDK), `StringBuilder` has overloaded constructors: `new StringBuilder()`, `new StringBuilder(int capacity)` and `new StringBuilder(String str)`. Each builds the same kind of object from a different starting point.',
    },
    {
      api: '`Math.max` and `Integer.MAX_VALUE`',
      explanation: 'Static members that need no object. `Math` even has a private constructor, so nobody can create one: everything in it belongs to the class.',
    },
    {
      api: '`new Random(42)`',
      explanation: 'Each `Random` object keeps its own seed as instance state. Two objects created with the same seed produce the same sequence, independently of each other.',
    },
  ],
  interview: {
    whenToMention:
      'Every design you draw is classes and objects, so this comes up the moment you sketch the first class. Say which state belongs to each object, what the constructor guarantees, and why anything is static.',
    sayItLikeThis: [
      'Each `Till` keeps its own ticket counter, so a second café is just a second object, not new code.',
      'The constructor validates the drink and the shot count, so an invalid `Order` can never exist.',
      "I'll keep `static` for constants. A static counter would be shared by every till and every test.",
    ],
    followUps: [
      {
        q: 'Why not make the ticket counter static?',
        a: 'A static field exists once for the whole program, so every till would share it and tickets would interleave between cafés. It also leaks between tests, which then depend on the order they run in.',
      },
      {
        q: 'When would you use a static method?',
        a: "When the method needs no object state: a pure helper such as formatting cents, or a factory with a descriptive name. Behavior that reads or changes an object's fields belongs on the object.",
      },
      {
        q: 'What if Order grows five optional settings?',
        a: 'Overloaded constructors stop scaling at two or three, because callers start mixing up the arguments. I would switch to a builder, or to static factory methods with clear names.',
      },
    ],
    redFlags: [
      'Static fields that change, used as shared state between objects.',
      'A no-argument constructor followed by a list of setters, so objects spend time half-built.',
      'The same validation copied into every constructor instead of chaining to one.',
    ],
  },
  mistakes: [
    'Making a counter or a collection `static` for convenience, so every object and every test shares it.',
    'Writing `ticket = ticket` instead of `this.ticket = ticket`. The parameter is assigned to itself and the field keeps its default; making the field `final` turns this into a compile error.',
    'Copying the same checks into every overloaded constructor instead of chaining to one with `this(...)`.',
    'Putting code before `this(...)`. In Java 17, a call to another constructor must be the first statement.',
  ],
  quiz: [
    {
      kind: 'predictOutput',
      id: 'co-q1',
      prompt: '`made` is static and `refills` is an instance field. What does this print?',
      snippetId: 'classes-objects-static-counter',
      distractors: ['1\n2\n1', '2\n3\n3', '0\n2\n1'],
      distractorWhy: [
        '`made` is static, so both constructor calls increase the same counter: it ends at 2, not 1.',
        '`refills` is an instance field, so each cup counts its own refills: 2 for the first cup and 1 for the second.',
        'The constructor runs on every `new`, so `made++` runs twice and `made` is 2.',
      ],
      why: 'One static counter saw two cups made, while each cup kept its own refill count: 2 and 1.',
    },
    {
      kind: 'predictOutput',
      id: 'co-q2',
      prompt: 'The short constructor chains to the full one. What does this print?',
      snippetId: 'classes-objects-chaining',
      distractors: [
        'short constructor done\nfull constructor: latte x1\nfull constructor: mocha x2',
        'full constructor: latte x1\nfull constructor: mocha x2',
        'full constructor: latte x1\nshort constructor done\nfull constructor: mocha x2\nshort constructor done',
      ],
      distractorWhy: [
        '`this(drink, 1)` is the first statement, so the full constructor finishes before the rest of the short one runs.',
        'After `this(...)` returns, the short constructor carries on and prints its own line.',
        '`new Order("mocha", 2)` calls the full constructor directly, so the short one never runs for the mocha.',
      ],
      why: 'The latte goes through the short constructor, which first chains to the full one and then prints its own line. The mocha calls the full constructor directly.',
    },
    {
      kind: 'single',
      id: 'co-q3',
      prompt: 'Daily Grind opens a third café. With the `Till` design, what has to change?',
      options: [
        { text: 'Nothing in `Till` or `Order`: the startup code creates a third `Till`', correct: true, why: 'Each till object carries its own counter, so another café is another object, not new code.' },
        { text: 'Add a `cafe` parameter to every `Order` constructor', correct: false, why: 'Orders do not need to know their café to get the right number, because the till that creates them already does.' },
        { text: 'Make `nextTicket` static again, so the cafés can share it', correct: false, why: 'A shared counter is exactly what gave uptown ticket #3 for its first order.' },
        { text: 'Copy `Till` into `UptownTill` and `AirportTill`', correct: false, why: 'Copies need every fix made three times. One class can create as many objects as you need.' },
      ],
    },
    {
      kind: 'multi',
      id: 'co-q4',
      prompt: 'Which of these should be static? Select all that apply.',
      options: [
        { text: '`STANDARD_SHOTS`, a constant every order shares', correct: true, why: 'It never changes and belongs to the idea of an order rather than to one order, so `static final` fits.' },
        { text: 'A method that formats cents as dollars and reads no fields', correct: true, why: 'It needs no object state, so a static helper is simpler than creating an object to call it on.' },
        { text: "A till's `nextTicket` counter", correct: false, why: 'Each café needs its own count. Static would make every till share one.' },
        { text: "An order's `drink`", correct: false, why: 'Every order has its own drink. A static drink would make every order show the last one set.' },
      ],
    },
    {
      kind: 'spotLines',
      id: 'co-q5',
      prompt: 'Every order made from this class prints the wrong summary. Click the two lines responsible.',
      file: unitFile(`${U}/quiz-spot`, 'Order.java'),
      answerLines: [5, 9],
      why: {
        5: '`drink` is static, so all orders share one drink. Each new order overwrites it, and every summary shows the last drink set.',
        9: '`ticket = ticket` assigns the parameter to itself, because the parameter hides the field. The field stays 0; it should be `this.ticket = ticket`.',
      },
    },
  ],
  takeaways: [
    'A class declares fields and methods once; every object made from it has its own field values.',
    'Constructors make every object valid from the start, and overloads should chain to the one constructor that holds the checks.',
    'Instance members belong to each object and static members to the class, so keep static for constants and stateless helpers.',
  ],
  deeper: [
    {
      title: 'records, and constructors that chain to them',
      blocks: [
        {
          kind: 'prose',
          md: 'Since Java 16, an immutable class like `Order` can be a [[record]]. The header declares the fields, the full constructor and the accessors, and a compact constructor holds the checks. An extra constructor must chain to the full one with `this(...)`, exactly as in the class version.',
        },
        { kind: 'code', files: unitFiles(`${U}/deeper-record`, { order: ['Order.java', 'Main.java'] }), runnable: true, mainClass: 'dailygrind.orders.Main', output: unitOutput(`${U}/deeper-record`), caption: 'The same order as a record, with a chained constructor for the standard shot count.' },
      ],
    },
    {
      title: 'static factory methods',
      blocks: [
        {
          kind: 'prose',
          md: 'A [[static-factory-method|static factory method]] is a static method that returns a new object, such as `List.of(...)` or `Integer.valueOf(...)`. Unlike constructors, factories have names, can return an object they cached earlier, and can return a subtype. When two constructors would have the same parameter types, named factories are the only way to offer both.',
        },
      ],
    },
    {
      title: 'thread safety',
      blocks: [
        {
          kind: 'prose',
          md: "`Till` is not [[thread-safe]]. If two baristas' tablets shared one till object on two threads, both could read `nextTicket` as 7 before either moved it, so two customers would get ticket #7. Module 9 fixes this with `AtomicInteger` or a lock; for now, keep one till per thread.",
        },
      ],
    },
    {
      title: 'what new does, in order',
      blocks: [
        {
          kind: 'prose',
          md: "`new` allocates the object with every field at its default value, then runs the constructor you called. A `this(...)` call runs the other constructor first, and field initializers such as `nextTicket = FIRST_TICKET` run before the constructor body of the class that declares them. Only after all of that does the reference reach your variable.",
        },
      ],
    },
  ],
  flashcards: [
    { front: 'What is the difference between a class and an object?', back: 'A class is the blueprint that declares fields and methods. An object is one instance created from it with new, holding its own field values.' },
    { front: 'What is a constructor for?', back: 'It runs once, when the object is created, and puts every field into a valid starting state.' },
    { front: 'What does this(...) do inside a constructor?', back: 'It calls another constructor of the same class, so the setup and checks live in one place. In Java 17 it must be the first statement.' },
    { front: 'What does this.ticket = ticket mean?', back: 'Assign the parameter ticket to the ticket field of the current object. Without this., both names mean the parameter.' },
    { front: 'Static field or instance field: how many copies?', back: 'An instance field has one copy per object. A static field has one copy for the whole class, shared by every object.' },
    { front: 'When is static the right choice?', back: 'For constants (static final) and for methods that need no object state, such as helpers and factories.' },
    { front: 'Why is a static counter a design smell?', back: 'Every object and every test shares it, so two cafés interleave their tickets and tests depend on the order they run in.' },
  ],
  glossaryTerms: [
    'class',
    'object',
    'field',
    'method',
    'class-diagram',
    'constructor',
    'this-keyword',
    'overload',
    'constructor-chaining',
    'default-constructor',
    'instance-member',
    'static-member',
    'static-factory-method',
    'record',
    'thread-safe',
  ],
  related: ['encapsulation', 'references-aliasing', 'immutability-records', 'entities-value-objects'],
};

export default classesObjectsLesson;
