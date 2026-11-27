import type { StandardLesson, StateSpec, UmlDiagram } from '../types';
import { countTouched, unitFiles, unitOutput } from '../java';

const U = 'lessons/lesson-1-8-enums-with-behavior';

const CONSTANTS = ['PLACED', 'PAID', 'READY', 'COLLECTED', 'CANCELLED'];

/** Step 1: the enum as a closed set, nothing else yet. */
const closedSetDiagram: UmlDiagram = {
  classes: [{ id: 'status', name: 'OrderStatus', kind: 'enum', x: 2, y: 2, constants: CONSTANTS, fields: [], methods: [] }],
  relations: [],
};

/** Step 2: each constant carries a label through a private constructor. */
const dataDiagram: UmlDiagram = {
  classes: [
    {
      id: 'status',
      name: 'OrderStatus',
      kind: 'enum',
      x: 2,
      y: 2,
      constants: CONSTANTS,
      fields: [{ visibility: '-', name: 'label', type: 'String', isFinal: true }],
      methods: [
        { visibility: '-', name: 'OrderStatus', params: 'label: String', returns: '' },
        { visibility: '+', name: 'label', params: '', returns: 'String' },
      ],
    },
  ],
  relations: [],
};

/** The finished design: the enum with behavior, the order that obeys it, and the board that counts. */
export const orderStatusDiagram: UmlDiagram = {
  classes: [
    {
      id: 'status',
      name: 'OrderStatus',
      kind: 'enum',
      x: 2,
      y: 2,
      constants: CONSTANTS,
      fields: [{ visibility: '-', name: 'label', type: 'String', isFinal: true }],
      methods: [
        { visibility: '-', name: 'OrderStatus', params: 'label: String', returns: '' },
        { visibility: '+', name: 'label', params: '', returns: 'String' },
        { visibility: '+', name: 'allowedNext', params: '', returns: 'Set<OrderStatus>' },
        { visibility: '+', name: 'canMoveTo', params: 'next: OrderStatus', returns: 'boolean' },
      ],
    },
    {
      id: 'order',
      name: 'Order',
      kind: 'class',
      x: 56,
      y: 2,
      fields: [
        { visibility: '-', name: 'id', type: 'String', isFinal: true },
        { visibility: '-', name: 'status', type: 'OrderStatus' },
      ],
      methods: [
        { visibility: '+', name: 'Order', params: 'id: String', returns: '' },
        { visibility: '+', name: 'status', params: '', returns: 'OrderStatus' },
        { visibility: '+', name: 'moveTo', params: 'next: OrderStatus', returns: 'void' },
      ],
    },
    {
      id: 'board',
      name: 'StatusBoard',
      kind: 'class',
      x: 2,
      y: 50,
      fields: [],
      methods: [{ visibility: '+', name: 'countByStatus', params: 'orders: List<Order>', returns: 'Map<OrderStatus, Integer>' }],
    },
  ],
  relations: [
    { id: 'has-status', from: 'order', to: 'status', kind: 'association', navigable: true, label: 'status', toMultiplicity: '1', field: 'status' },
    { id: 'counts', from: 'board', to: 'status', kind: 'dependency', label: 'EnumMap keys' },
  ],
  stages: [
    { caption: 'OrderStatus owns its label and its next steps.', add: ['status'], focus: ['status'] },
    { caption: 'Order holds one OrderStatus and asks it before every move.', add: ['order', 'has-status'], focus: ['order', 'has-status'] },
    { caption: 'StatusBoard counts orders in an EnumMap keyed by OrderStatus.', add: ['board', 'counts'], focus: ['board', 'counts'] },
  ],
};

const FINAL_COLLECTED = 'COLLECTED is final: allowedNext() returns an empty set, so every move is rejected.';
const FINAL_CANCELLED = 'CANCELLED is final: its allowed set is empty, so the order can never move again.';

/** The example's statuses as a state machine; each event is a call to order.moveTo. */
export const orderStatusStates: StateSpec = {
  states: [
    { id: 'placed', label: 'PLACED', x: 6, y: 4 },
    { id: 'paid', label: 'PAID', x: 36, y: 4 },
    { id: 'ready', label: 'READY', x: 66, y: 4 },
    { id: 'collected', label: 'COLLECTED', x: 66, y: 18 },
    { id: 'cancelled', label: 'CANCELLED', x: 6, y: 18 },
  ],
  initialAt: { x: 1.5, y: 6.5 },
  initial: 'placed',
  transitions: [
    { id: 'pay', from: 'placed', to: 'paid', event: 'moveTo(PAID)' },
    { id: 'make', from: 'paid', to: 'ready', event: 'moveTo(READY)' },
    { id: 'collect', from: 'ready', to: 'collected', event: 'moveTo(COLLECTED)' },
    { id: 'cancel', from: 'placed', to: 'cancelled', event: 'moveTo(CANCELLED)' },
  ],
  events: ['moveTo(PAID)', 'moveTo(READY)', 'moveTo(COLLECTED)', 'moveTo(CANCELLED)'],
  rejections: {
    'placed:moveTo(READY)': 'PLACED allows only PAID and CANCELLED, so moveTo throws IllegalStateException and the order stays PLACED. Nobody makes an unpaid drink.',
    'placed:moveTo(COLLECTED)': "There is nothing to collect yet: PLACED's allowed set is PAID and CANCELLED.",
    'paid:moveTo(PAID)': 'No status lists itself as a next step, so paying twice is rejected.',
    'paid:moveTo(COLLECTED)': 'PAID allows only READY. The drink has to be made before anyone collects it.',
    'paid:moveTo(CANCELLED)': 'In this model a paid order needs a refund, not a cancel. You add REFUNDED in the exercise.',
    'ready:moveTo(PAID)': 'Statuses never go backwards here: READY allows only COLLECTED.',
    'ready:moveTo(READY)': 'The drink is already ready, and READY does not list itself.',
    'ready:moveTo(CANCELLED)': 'The drink is made. Cancelling now would need a refund, so READY allows only COLLECTED.',
    'collected:moveTo(PAID)': FINAL_COLLECTED,
    'collected:moveTo(READY)': FINAL_COLLECTED,
    'collected:moveTo(COLLECTED)': FINAL_COLLECTED,
    'collected:moveTo(CANCELLED)': FINAL_COLLECTED,
    'cancelled:moveTo(PAID)': FINAL_CANCELLED,
    'cancelled:moveTo(READY)': FINAL_CANCELLED,
    'cancelled:moveTo(COLLECTED)': FINAL_CANCELLED,
    'cancelled:moveTo(CANCELLED)': FINAL_CANCELLED,
  },
};

const SNAPSHOT_ORDER = ['OrderStatus.java', 'Order.java', 'PickupScreen.java', 'BaristaQueue.java', 'OrderTest.java'];
const EXAMPLE_ORDER = ['OrderStatus.java', 'Order.java', 'StatusBoard.java', 'Main.java'];

const before = unitFiles(`${U}/before`, { order: SNAPSHOT_ORDER });
const beforeChanged = unitFiles(`${U}/before-changed`, { order: SNAPSHOT_ORDER });
const after = unitFiles(`${U}/after`, { order: SNAPSHOT_ORDER });
const afterChanged = unitFiles(`${U}/after-changed`, { order: SNAPSHOT_ORDER });

export const enumsWithBehaviorLesson: StandardLesson = {
  id: 'enums-with-behavior',
  module: 'm1',
  order: 8,
  number: '1.8',
  title: 'Enums with behavior',
  idea: 'An enum is a fixed set of named constants that can carry fields and methods, so each value knows its own data and rules instead of a switch somewhere else deciding for it.',
  minutes: 13,
  prerequisites: ['classes-objects', 'inheritance-polymorphism', 'abstract-vs-interface'],
  outcomes: [
    'Give an enum fields, a constructor and methods, so each constant carries its own data and rules.',
    'Choose between a switch expression, constant-specific bodies, EnumSet and EnumMap for per-value rules.',
    'Model a small state machine, such as an order status, as an enum that rejects illegal moves.',
  ],
  analogy: {
    title: 'Traffic lights that know what comes next',
    body: 'A traffic light has exactly three colors, and each one knows what comes next: green turns yellow, yellow turns red, red turns green. Nobody at the junction looks the rule up in a manual; it travels with the color. A Java enum works the same way. It is a fixed set of values, and each value can carry its own data and its own rules.',
  },
  pain: {
    story:
      'Daily Grind tracks each order\'s status as text: "PLACED", "PAID", "READY". `Order` decides which moves are legal with an if/else chain, and the pickup screen keeps its own `switch` over the same strings. It works, and the tests pass. Using raw strings for a fixed set of values like this is a form of [[primitive obsession]].',
    code: unitFiles(`${U}/pain`, { order: ['Order.java', 'PickupScreen.java', 'Main.java'] }),
    changeRequest: '"Baristas want a BREWING status between PAID and READY, shown on the screen as Being made."',
    hurts: [
      'A typo such as `"REDY"` compiles. Run the code: `moveTo` quietly returns false, and the screen still says In the queue.',
      'The status names live as strings in both `Order` and `PickupScreen`, so BREWING means editing both and hoping nothing else compares them.',
      "Nothing lists every status in one place, so the compiler can't tell you which `switch` forgot the new case.",
    ],
  },
  steps: [
    {
      title: 'Swap the strings for a closed set',
      md: 'An [[enum]] declares every value a type can have: `OrderStatus` has exactly five constants, and no code can create a sixth. Each constant is one object, created once when the class is initialized, so comparing two of them with `==` is safe. A method that takes an `OrderStatus` cannot receive `"REDY"`, because the compiler rejects it. That is [[type safety]], and it is the first reason to reach for an enum.',
      diagram: { kind: 'uml', diagram: closedSetDiagram, caption: 'An enum lists its constants in their own compartment.', title: 'OrderStatus as a closed set of constants' },
    },
    {
      title: 'Give each constant its data',
      md: 'An enum can have [[field|fields]] and a [[constructor]], like any class. Each constant passes its own arguments, as in `PAID("In the queue")`, and the constructor stores them in a `private final` field. The constructor is always private: only the constants themselves can call it. The pickup screen\'s label now lives in one place, next to the status it describes.',
      diagram: { kind: 'uml', diagram: dataDiagram, caption: 'The label field and the private constructor that fills it.', title: 'OrderStatus with a label for each constant' },
    },
    {
      title: 'Give each constant its behavior',
      md: 'Methods come next. `allowedNext()` returns the statuses that may follow as an [[EnumSet]], and `canMoveTo()` checks whether a status is in that set. `Order.moveTo()` no longer decides anything; it asks its status and throws if the move is not allowed. Here `allowedNext()` is one [[switch expression]] over `this`, and the other way is a [[constant-specific body]], where each constant overrides the method itself, like each traffic-light color knowing its own next color.',
      diagram: { kind: 'uml', diagram: orderStatusDiagram, stage: 1, caption: 'Order holds an OrderStatus and asks it before every move.', title: 'Order and OrderStatus' },
      callout: {
        tone: 'javaNote',
        md: 'Arrow-style switch expressions are standard since Java 14. With no `default`, the compiler checks that the switch is [[exhaustiveness|exhaustive]], so adding BREWING without a case is a compile error. Go deeper shows constant-specific bodies and the classic switch statement.',
      },
    },
    {
      title: 'Watch the status guard itself',
      md: 'Fire events at the order below. Each button calls `order.moveTo(...)` with a status, and the transition happens only if the current status lists it in `allowedNext()`. Try `moveTo(READY)` on a placed order and read why it is rejected. The diagram is a [[state machine]], and the enum is all the code it needs.',
      diagram: { kind: 'state', spec: orderStatusStates, caption: 'Each event is a call to moveTo. The current status decides whether it is allowed.', title: 'OrderStatus as a state machine' },
    },
    {
      title: 'Group and count with EnumSet and EnumMap',
      md: 'When the elements of a set or the keys of a map are constants of one enum, use [[EnumSet]] and [[EnumMap]]. An `EnumSet` is stored as bits and an `EnumMap` as an array with one slot per constant, so both are faster and smaller than `HashSet` and `HashMap`. Both iterate in declaration order, which is why `StatusBoard` prints PLACED before READY. Never store a constant\'s [[ordinal]] yourself: reorder the constants and every saved number changes meaning.',
      diagram: { kind: 'uml', diagram: orderStatusDiagram, stage: 2, caption: 'StatusBoard keys an EnumMap by OrderStatus.', title: 'StatusBoard counting orders by status' },
    },
  ],
  example: {
    intro: 'Four files: the enum, an order that obeys it, a board that counts orders with an `EnumMap`, and a driver. Turn on line notes for the reasoning behind each line.',
    files: unitFiles(`${U}/example`, { order: EXAMPLE_ORDER }),
    mainClass: 'dailygrind.orders.Main',
    lineNotes: {
      'dailygrind/orders/OrderStatus.java:8': 'Each constant calls the constructor with its own label. The list ends with a semicolon because members follow it.',
      'dailygrind/orders/OrderStatus.java:14': 'private final: every constant is shared by the whole app, so its fields must never change.',
      'dailygrind/orders/OrderStatus.java:16': 'No access modifier is needed. An enum constructor is always private.',
      'dailygrind/orders/OrderStatus.java:25': 'A switch expression over this. With no default, adding a constant without a case is a compile error.',
      'dailygrind/orders/OrderStatus.java:26': 'EnumSet.of builds a compact set of constants. A new set on every call means no caller can change the rules.',
      'dailygrind/orders/OrderStatus.java:29': 'Two constants share one case: the final statuses allow nothing next.',
      'dailygrind/orders/OrderStatus.java:34': 'The one rule every caller needs, written once.',
      'dailygrind/orders/Order.java:8': 'The field is an OrderStatus, so a typo such as REDY is a compile error, not a quiet false.',
      'dailygrind/orders/Order.java:23': 'Order asks its status instead of keeping its own if/else chain.',
      'dailygrind/orders/Order.java:24': 'An illegal move fails loudly, and the status stays as it was.',
      'dailygrind/orders/StatusBoard.java:10': 'EnumMap needs the enum class to size its internal array. Its keys iterate in declaration order.',
      'dailygrind/orders/StatusBoard.java:12': 'merge adds 1 to the count, or starts it at 1 the first time a status appears.',
      'dailygrind/orders/Main.java:11': 'The label comes from the status itself: A-17: Ready to collect.',
      'dailygrind/orders/Main.java:14': 'READY allows only COLLECTED, so this throws and the latte stays ready.',
      'dailygrind/orders/Main.java:23': 'An EnumSet prints its constants in declaration order: [PAID, CANCELLED].',
      'dailygrind/orders/Main.java:24': 'Declaration order again, and statuses with no orders are simply missing from the map.',
    },
    output: unitOutput(`${U}/example`),
    notes: [
      {
        tone: 'javaNote',
        md: '`return switch (this) { ... };` is a [[switch expression]], standard since Java 14. Go deeper shows the same method as a classic switch statement for older Java.',
      },
    ],
  },
  beforeAfter: {
    intro:
      'Take a four-status flow written both ways: status strings compared in every class that cares, and an `OrderStatus` enum that owns its label, its next steps and whether baristas work on it. Then apply the same change request to each.',
    changeRequest: '"Add a BREWING status between PAID and READY. The screen shows Being made, and baristas still see the order."',
    before,
    beforeChanged,
    after,
    afterChanged,
    filesTouched: { before: countTouched(before, beforeChanged), after: countTouched(after, afterChanged) },
    summary:
      'Before, BREWING edits `Order`, `PickupScreen`, `BaristaQueue` and the test: every class that compares status strings. After, it edits `OrderStatus` and the test, because the other classes ask the enum and never change.',
  },
  exerciseId: 'enums-order-status',
  visualizerIds: [],
  tryIt:
    "Daily Grind's full flow adds BREWING and REFUNDED, and `Order` currently accepts any move at all. Teach `OrderStatus` its allowed transitions with `EnumSet`, then make `Order.moveTo` reject everything else. Fire events in the state diagram above first if you want to see the rules in action.",
  whenToUse: {
    useWhen: [
      'The set of values is closed and known when you compile: order statuses, cup sizes, payment methods, elevator directions.',
      'Each value carries its own data, such as a label or a price multiplier, or its own small rule.',
      'You key a map or a set by those values. Use `EnumMap` and `EnumSet`.',
    ],
    avoidWhen: [
      'The values change without a release, such as menu items or promo codes the café edits daily. Store them as data.',
      'Each state needs many methods with different behavior. That is the [[State pattern]], with one class per state.',
      'Other teams must add values without editing your code. An enum is closed by design; use an interface.',
    ],
    costs: [
      'Adding a constant means editing and redeploying the enum.',
      'Every behavior method grows with each constant, whether it is a switch or a constant-specific body.',
      'Enum constants are global and shared, so a mutable field on one is shared state for the whole app.',
    ],
    alternatives: [
      'String or int constants: quicker to write, but nothing stops a typo or an unknown value.',
      'An interface with one class per value, when values must be added from outside or carry heavy behavior.',
      'A [[sealed type|sealed interface]] of records, when each value needs different fields (lesson 1.13).',
    ],
    comparison: {
      caption: 'Four ways to model a fixed set of statuses.',
      columns: ['Approach', 'A typo', 'Adding a value', 'Where per-value rules live'],
      rows: [
        ['String constants', 'Compiles, fails quietly', 'Edit every class that compares the strings', 'In if/else chains across the code'],
        ['Plain enum', 'Compile error', 'Add a constant, then find every switch over it', 'In switches, wherever they are'],
        ['Enum with behavior', 'Compile error', 'Add a constant and its rules in one file', 'On the enum, next to each value'],
        ['State pattern', 'Compile error', 'Add one class per state', 'In each state class, for rich behavior'],
      ],
    },
  },
  inTheJdk: [
    {
      api: '`TimeUnit`',
      explanation: 'In the Java Development Kit (JDK), `java.util.concurrent.TimeUnit` is an enum whose constants convert themselves: `TimeUnit.MINUTES.toSeconds(2)` returns 120.',
    },
    {
      api: '`DayOfWeek.plus`',
      explanation: '`DayOfWeek.SUNDAY.plus(1)` returns `MONDAY`. Like a traffic light, each day knows what comes next, and the week wraps around.',
    },
    {
      api: '`Thread.State`',
      explanation: 'A status enum in the JDK itself: `NEW`, `RUNNABLE`, `BLOCKED`, `WAITING`, `TIMED_WAITING` and `TERMINATED`, returned by `Thread.getState()`.',
    },
    {
      api: '`EnumSet` in `Files.walkFileTree`',
      explanation: '`Files.walkFileTree(start, EnumSet.of(FileVisitOption.FOLLOW_LINKS), depth, visitor)` takes its options as a set of enum constants instead of a row of boolean flags.',
    },
  ],
  interview: {
    whenToMention:
      'Bring enums up as soon as the prompt lists a fixed set of values: order or payment status, vehicle and spot sizes in a parking lot, coins in a vending machine, directions in an elevator. Say it while you sketch the model, and mention `EnumMap` when you key anything by those values.',
    sayItLikeThis: [
      "Order status is a closed set, so I'll make it an enum. Each status knows its allowed next statuses, and `Order.moveTo` just asks it, so an illegal move fails in one place.",
      'The labels and the transition rules live on the constants, so adding a status is one edit in one file.',
      "If the states start needing lots of different behavior, I'd move to the State pattern. For now an enum keeps it small.",
    ],
    followUps: [
      {
        q: 'Why not use String constants?',
        a: 'A String parameter accepts any text, so a typo compiles and fails quietly. An enum parameter accepts only real constants, and a switch expression over it is checked for missing cases.',
      },
      {
        q: 'How would you store the status in a database?',
        a: 'Store `name()` or a stable code field, never `ordinal()`. Inserting or reordering constants changes every ordinal, which would silently remap the saved rows.',
      },
      {
        q: 'When would you replace the enum with the State pattern?',
        a: 'When each state needs several methods with different behavior, or its own fields. One class per state then keeps each class small, at the cost of more classes to read.',
      },
    ],
    redFlags: [
      'Modeling a fixed set of values as strings or ints.',
      'Saving or computing with `ordinal()`.',
      'Mutable fields on enum constants.',
      'The same switch over the enum copied into every class that needs a per-status rule.',
    ],
  },
  mistakes: [
    'Giving a constant a mutable field. Every constant is one shared object, so a setter on it changes the value for the whole app; keep enum fields `private final`.',
    'Saving `ordinal()` to a file or a database. Insert a constant in the middle and every stored number now means a different status, so save `name()` instead.',
    "Passing a later constant to an earlier constant's constructor, as in `PLACED(EnumSet.of(PAID))`. PAID does not exist yet when PLACED is built, so this fails to compile or crashes while the class initializes; build the sets in a method instead.",
    'Using a switch statement with a `default` for per-constant rules. When a constant is added, the default quietly handles it; a switch expression without a default makes the compiler point at the gap.',
    'Returning one shared, mutable set from `allowedNext()`. A caller that adds to it changes the rules for everyone, so return a fresh or unmodifiable set.',
  ],
  quiz: [
    {
      kind: 'predictOutput',
      id: 'eb-q1',
      prompt: "Each light's body overrides `next()`. What does this print?",
      snippetId: 'enums-with-behavior-light',
      distractors: ['YELLOW 70\n1', 'GREEN 30\n1', 'YELLOW 35\n2'],
      distractorWhy: [
        'waited adds the seconds of the light after each move: GREEN 30, then YELLOW 5. 70 would add RED and GREEN, the lights before each move.',
        'The loop runs twice, so the light moves twice: RED to GREEN, then GREEN to YELLOW.',
        'ordinal counts from 0 in declaration order, so GREEN is 0 and YELLOW is 1.',
      ],
      why: "RED's body returns GREEN (30 seconds), then GREEN's returns YELLOW (5 more), so 35. GREEN.next() is YELLOW, whose ordinal is 1 because counting starts at 0.",
    },
    {
      kind: 'predictOutput',
      id: 'eb-q2',
      prompt: 'What does this print?',
      snippetId: 'enums-with-behavior-order',
      distractors: ['[LARGE, SMALL]\n{LARGE=9, SMALL=40}', '[SMALL, LARGE]\n{SMALL=40, LARGE=12}', '[LARGE, SMALL]\n{LARGE=12, SMALL=40}'],
      distractorWhy: [
        'EnumSet and EnumMap ignore insertion order. They always iterate in declaration order, so SMALL comes first.',
        'put replaces the value of a key that is already there, so LARGE ends with 9, not 12.',
        'Declaration order, not insertion order, and the second put replaced LARGE\'s 12 with 9.',
      ],
      why: 'Both iterate in the order the constants are declared: SMALL, MEDIUM, LARGE. The second put for LARGE replaced 12 with 9, and MEDIUM was never added.',
    },
    {
      kind: 'single',
      id: 'eb-q3',
      prompt: 'Why does `PLACED(EnumSet.of(PAID))` fail as a way to give each status its next steps?',
      options: [
        {
          text: 'PAID is created after PLACED, so it does not exist yet while PLACED is being built.',
          correct: true,
          why: 'Constants are created in declaration order. Naming a later one in an earlier constructor is an illegal forward reference.',
        },
        { text: 'An EnumSet cannot hold constants of the enum being declared.', correct: false, why: '`allowedNext()` returns exactly such a set. The only problem is when the set is built.' },
        { text: 'Enum constructors cannot take parameters.', correct: false, why: 'They can: `PAID("In the queue")` passes a label to the constructor.' },
        { text: 'Enum constructors must be public.', correct: false, why: 'The opposite is true. An enum constructor is always private, so only the constants can call it.' },
      ],
    },
    {
      kind: 'single',
      id: 'eb-q4',
      prompt: 'Daily Grind adds a BREWING constant. In which version does the compiler point at the rule you forgot to update?',
      options: [
        {
          text: '`allowedNext()` written as a switch expression with no `default`.',
          correct: true,
          why: 'A switch expression must cover every constant, so the missing BREWING case is a compile error.',
        },
        {
          text: 'A classic switch statement that ends with `default: return EnumSet.noneOf(OrderStatus.class);`.',
          correct: false,
          why: 'The default silently handles BREWING, so the code compiles and a brewing order can never move.',
        },
        { text: 'Status strings compared with `equals` inside `Order`.', correct: false, why: 'The compiler has no idea which strings are statuses, so nothing reminds you.' },
        {
          text: 'A static `EnumMap` of transitions filled in a static block.',
          correct: false,
          why: 'A missing entry compiles fine and returns null at run time. Only a test would catch it.',
        },
      ],
    },
    {
      kind: 'multi',
      id: 'eb-q5',
      prompt: 'Which statements about `EnumSet` and `EnumMap` are true?',
      options: [
        { text: 'They iterate in the order the constants are declared.', correct: true, why: 'Both use declaration order, not insertion order and not alphabetical order.' },
        {
          text: 'For enum keys they are usually faster and smaller than `HashSet` and `HashMap`.',
          correct: true,
          why: 'An EnumSet is a bit vector and an EnumMap an array with one slot per constant, so there is no hashing at all.',
        },
        { text: 'An `EnumMap` sorts its keys alphabetically.', correct: false, why: 'It uses declaration order: in OrderStatus, PLACED comes before CANCELLED.' },
        {
          text: 'One `EnumSet` can mix constants from two different enums.',
          correct: false,
          why: 'Each EnumSet belongs to one enum class, as in `EnumSet.noneOf(OrderStatus.class)`.',
        },
      ],
    },
  ],
  takeaways: [
    'Use an enum for any closed set of values, so typos become compile errors.',
    "Put each value's data and rules on its constant, so adding a value is one edit in one file.",
    'Key sets and maps by an enum with EnumSet and EnumMap, and never store ordinal().',
  ],
  deeper: [
    {
      title: 'constant-specific bodies',
      blocks: [
        {
          kind: 'prose',
          md: 'Instead of one switch, each constant can carry a body that [[override|overrides]] an abstract method. The enum declares `public abstract Set<OrderStatus> allowedNext();`, and a constant without a body is a compile error, so it is as safe as the switch. The cost is length: five small bodies instead of five short cases. A constant with a body compiles to its own anonymous subclass, which is why `READY.getClass()` is not `OrderStatus.class`; use `getDeclaringClass()` instead.',
        },
        {
          kind: 'code',
          files: unitFiles(`${U}/deeper-bodies`, { order: ['OrderStatus.java', 'Main.java'] }),
          runnable: true,
          mainClass: 'dailygrind.orders.Main',
          output: unitOutput(`${U}/deeper-bodies`),
          caption: 'The same rules as constant-specific bodies.',
        },
      ],
    },
    {
      title: 'the classic form for Java 8 to 13',
      blocks: [
        {
          kind: 'prose',
          md: 'Switch expressions arrived in Java 14. Older interview environments use the classic switch statement: one `case` label per line, a `return` or `break` after each, and a `default` that throws, because the compiler cannot prove the cases are complete. That `default` is also why the classic form never warns you about a new constant.',
        },
        { kind: 'code', files: unitFiles(`${U}/deeper-classic`), runnable: false, caption: 'allowedNext as a classic switch statement.' },
      ],
    },
    {
      title: 'a transition table in an EnumMap',
      blocks: [
        {
          kind: 'prose',
          md: 'A third way keeps the rules as data: a `private static final Map<OrderStatus, Set<OrderStatus>>` built as an `EnumMap` in a static block. Static fields declared after the constants are initialized after them, so the block can safely name every constant. It reads like a table, which suits long rule lists, but nothing forces an entry for each constant, so add a [[unit test]] that checks every value has one.',
        },
      ],
    },
    {
      title: 'thread safety, and when to move to the State pattern',
      blocks: [
        {
          kind: 'prose',
          md: 'Java creates enum constants once, while it initializes the enum class, and class initialization is [[thread-safe]]. That is why an enum with a single constant is a popular way to write a singleton (lesson 5.2). Keep every field final and the constants are safe to share between threads with no locking.',
        },
        {
          kind: 'prose',
          md: 'An enum state machine suits states that differ in a few rules. When each state needs its own behavior across many methods, move to the [[State pattern]], where each state is a class ([lesson 7.4](/learn/m7/state)).',
        },
      ],
    },
  ],
  flashcards: [
    { front: 'What can an enum constant carry?', back: 'Fields set through a private constructor, plus methods. Each constant is a single object created when the enum class is initialized.' },
    { front: 'What is a constant-specific body?', back: 'Code inside one constant that overrides a method, such as GREEN { Light next() { return YELLOW; } }.' },
    { front: 'Why prefer a switch expression without a default for per-constant rules?', back: 'The compiler requires a case for every constant, so adding one without a rule is a compile error instead of a silent default.' },
    { front: 'In what order do EnumSet and EnumMap iterate?', back: 'In declaration order: not insertion order, and not alphabetical order.' },
    { front: "Why can't PLACED's constructor take EnumSet.of(PAID)?", back: 'Constants are created in declaration order, so PAID does not exist yet. Build the set in a method or a static block.' },
    { front: 'Why should you never save ordinal()?', back: 'Inserting or reordering constants changes every ordinal. Save name() or a stable code field instead.' },
    { front: 'Enum state machine or State pattern?', back: 'An enum when states differ in a few small rules; the State pattern when each state needs a lot of its own behavior.' },
  ],
  glossaryTerms: [
    'enum',
    'enum-map',
    'enum-set',
    'constant-specific-body',
    'switch-expression',
    'exhaustiveness',
    'state-machine',
    'ordinal',
    'type-safety',
    'primitive-obsession',
    'field',
    'constructor',
    'override',
    'state-pattern',
    'sealed-type',
    'unit-test',
    'thread-safe',
  ],
  related: ['state-diagrams', 'state', 'strategy', 'sealed-pattern-matching', 'replace-conditionals', 'collections'],
};

export default enumsWithBehaviorLesson;
