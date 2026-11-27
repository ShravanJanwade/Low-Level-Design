import type { DecisionNode, PatternScenePreset, StandardLesson, StateSpec, UmlDiagram } from '../types';
import { countTouched, unitFile, unitFiles, unitOutput } from '../java';

const U = 'lessons/lesson-7-4-state';

/** The State structure: Order holds an OrderState; each stage of the order implements it. */
export const orderStateDiagram: UmlDiagram = {
  classes: [
    {
      id: 'order',
      name: 'Order',
      kind: 'class',
      x: 2,
      y: 2,
      fields: [
        { visibility: '-', name: 'number', type: 'int', isFinal: true },
        { visibility: '-', name: 'state', type: 'OrderState' },
      ],
      methods: [
        { visibility: '+', name: 'pay', params: 'cents: long', returns: 'void' },
        { visibility: '+', name: 'bump', params: '', returns: 'void' },
        { visibility: '+', name: 'cancel', params: '', returns: 'void' },
        { visibility: '+', name: 'statusLine', params: '', returns: 'String' },
      ],
    },
    {
      id: 'orderState',
      name: 'OrderState',
      kind: 'interface',
      x: 40,
      y: 2,
      fields: [],
      methods: [
        { visibility: '+', name: 'label', params: '', returns: 'String', isAbstract: true },
        { visibility: '+', name: 'pay', params: 'cents: long', returns: 'OrderState' },
        { visibility: '+', name: 'bump', params: '', returns: 'OrderState' },
        { visibility: '+', name: 'cancel', params: '', returns: 'OrderState' },
      ],
    },
    { id: 'placed', name: 'Placed', kind: 'class', x: 2, y: 28, fields: [], methods: [] },
    {
      id: 'paid',
      name: 'Paid',
      kind: 'class',
      x: 16,
      y: 28,
      fields: [{ visibility: '-', name: 'paidCents', type: 'long', isFinal: true }],
      methods: [],
    },
    { id: 'ready', name: 'Ready', kind: 'class', x: 40, y: 28, fields: [], methods: [] },
    { id: 'collected', name: 'Collected', kind: 'class', x: 54, y: 28, fields: [], methods: [] },
    {
      id: 'cancelled',
      name: 'Cancelled',
      kind: 'class',
      x: 70,
      y: 28,
      fields: [{ visibility: '-', name: 'refundCents', type: 'long', isFinal: true }],
      methods: [],
    },
  ],
  relations: [
    { id: 'holds', from: 'order', to: 'orderState', kind: 'association', navigable: true, label: 'state', toMultiplicity: '1', field: 'state' },
    { id: 'r-placed', from: 'placed', to: 'orderState', kind: 'realization' },
    { id: 'r-paid', from: 'paid', to: 'orderState', kind: 'realization' },
    { id: 'r-ready', from: 'ready', to: 'orderState', kind: 'realization' },
    { id: 'r-collected', from: 'collected', to: 'orderState', kind: 'realization' },
    { id: 'r-cancelled', from: 'cancelled', to: 'orderState', kind: 'realization' },
  ],
  stages: [
    { caption: 'One interface lists every request an order can receive.', add: ['orderState'], focus: ['orderState'] },
    {
      caption: 'One small class per stage. Each overrides only the requests it accepts.',
      add: ['placed', 'paid', 'ready', 'collected', 'cancelled', 'r-placed', 'r-paid', 'r-ready', 'r-collected', 'r-cancelled'],
      focus: ['placed', 'paid', 'ready', 'collected', 'cancelled'],
    },
    { caption: 'Order holds its current state and hands every request to it.', add: ['order', 'holds'], focus: ['order', 'holds'] },
  ],
};

/** Step 1: the stages and requests hiding in the switches. */
const orderMachine: StateSpec = {
  states: [
    { id: 'placed', label: 'Placed', x: 6, y: 6 },
    { id: 'paid', label: 'Paid', x: 34, y: 6 },
    { id: 'ready', label: 'Ready', x: 62, y: 6 },
    { id: 'cancelled', label: 'Cancelled', x: 32, y: 22 },
  ],
  initialAt: { x: 1.5, y: 8.5 },
  initial: 'placed',
  transitions: [
    { id: 'pay', from: 'placed', to: 'paid', event: 'pay' },
    { id: 'bump-paid', from: 'paid', to: 'ready', event: 'bump' },
    { id: 'cancel-placed', from: 'placed', to: 'cancelled', event: 'cancel' },
    { id: 'cancel-paid', from: 'paid', to: 'cancelled', event: 'cancel', action: 'refund' },
  ],
  finals: [{ id: 'collected', from: 'ready', event: 'bump', x: 92, y: 8.5 }],
  events: ['pay', 'bump', 'cancel'],
  rejections: {
    'placed:bump': 'An unpaid order is not in the queue yet, so there is nothing for the barista to bump.',
    'paid:pay': 'This order is already paid. Taking a second payment would charge the customer twice.',
    'ready:pay': 'This order was paid before the drink was made.',
    'ready:cancel': 'The drink is already made, so the café no longer cancels it.',
    'cancelled:pay': 'A cancelled order takes no payment.',
    'cancelled:bump': 'A cancelled order never reaches the barista.',
    'cancelled:cancel': 'This order is already cancelled.',
  },
};

/** Step 4: one order's life, one request at a time. */
export const orderStateScene: PatternScenePreset = {
  title: 'One order, four state objects',
  nodes: [
    { id: 'order', label: 'order : Order', lines: ['number: 12'], x: 2, y: 14 },
    { id: 'placed', label: 'placed : Placed', x: 42, y: 4 },
    { id: 'paid', label: 'paid : Paid', lines: ['paidCents: 450'], x: 42, y: 13 },
    { id: 'ready', label: 'ready : Ready', x: 42, y: 24 },
    { id: 'collected', label: 'collected : Collected', x: 42, y: 33 },
  ],
  links: [
    { id: 'l-placed', from: 'order', to: 'placed', label: 'state' },
    { id: 'l-paid', from: 'order', to: 'paid', label: 'state' },
    { id: 'l-ready', from: 'order', to: 'ready', label: 'state' },
    { id: 'l-collected', from: 'order', to: 'collected', label: 'state' },
  ],
  steps: [
    {
      caption: 'A new order starts in the Placed state. Order keeps that state object in one field and never asks what kind it is.',
      code: 'Order order = new Order(12);',
      focus: ['order', 'l-placed'],
    },
    {
      caption: 'A barista taps bump too early. Order hands the request to Placed, which rejects it: an unpaid order is not in the queue yet.',
      code: 'order.bump();',
      signals: [
        { path: ['order', 'placed'], label: 'bump()' },
        { path: ['placed', 'order'], label: 'throws', back: true, wave: 1 },
      ],
      badges: { placed: 'rejects bump' },
    },
    {
      caption: 'The customer pays 450 cents. Placed accepts pay and returns a new Paid object that remembers the payment.',
      code: 'order.pay(450);',
      add: ['paid'],
      signals: [
        { path: ['order', 'placed'], label: 'pay(450)' },
        { path: ['placed', 'order'], label: 'a new Paid', back: true, wave: 1 },
      ],
      badges: { paid: 'created by Placed' },
    },
    {
      caption: 'Order stores the state it got back, so the next request goes to Paid. Nothing refers to the Placed object any more, and the garbage collector can reclaim it.',
      code: 'state = state.pay(cents);',
      add: ['l-paid'],
      remove: ['l-placed'],
      update: { placed: { ghost: true } },
      focus: ['l-paid'],
    },
    {
      caption: 'The same bump request now succeeds, because a different object answers it. Paid returns a new Ready, and Order swaps its field again.',
      code: 'order.bump();',
      add: ['ready', 'l-ready'],
      remove: ['l-paid'],
      update: { paid: { ghost: true } },
      signals: [
        { path: ['order', 'paid'], label: 'bump()' },
        { path: ['paid', 'order'], label: 'a new Ready', back: true, wave: 1 },
      ],
    },
    {
      caption: 'The drink is made, so Ready rejects cancel. Order checked nothing itself; the state object made the call.',
      code: 'order.cancel();',
      signals: [
        { path: ['order', 'ready'], label: 'cancel()' },
        { path: ['ready', 'order'], label: 'throws', back: true, wave: 1 },
      ],
      badges: { ready: 'rejects cancel' },
    },
    {
      caption: 'One more bump: Ready returns a new Collected, and Order swaps its field. Collected is a final state.',
      code: 'order.bump();',
      add: ['collected', 'l-collected'],
      remove: ['l-ready'],
      update: { ready: { ghost: true } },
      signals: [
        { path: ['order', 'ready'], label: 'bump()' },
        { path: ['ready', 'order'], label: 'a new Collected', back: true, wave: 1 },
      ],
    },
    {
      caption: 'Collected overrides nothing, so pay falls through to the default in OrderState and is rejected. The three one-line methods of Order never changed during the whole life of the order.',
      code: 'order.pay(100);',
      signals: [
        { path: ['order', 'collected'], label: 'pay(100)' },
        { path: ['collected', 'order'], label: 'throws', back: true, wave: 1 },
      ],
      badges: { collected: 'accepts nothing' },
    },
  ],
};

/** Step 5: when to keep the enum and when to move to classes. */
const enumOrClasses: DecisionNode = {
  id: 'data',
  question: 'Does each stage keep data of its own?',
  options: [
    {
      label: 'Yes',
      next: {
        id: 'pattern-data',
        recommendation: 'State pattern',
        reason: 'An enum constant is one object shared by every order, so it cannot remember this order’s payment. A Paid object can.',
      },
    },
    {
      label: 'No',
      next: {
        id: 'behavior',
        question: 'Do stages do more than allow or refuse moves?',
        options: [
          {
            label: 'No',
            next: {
              id: 'table',
              recommendation: 'Enum and a transition table',
              reason: 'An EnumMap from each stage to the stages it may move to, as lesson 1.8 builds, says the whole machine in one place.',
            },
          },
          {
            label: 'Yes',
            next: {
              id: 'growth',
              question: 'Will new stages keep arriving?',
              options: [
                {
                  label: 'Yes',
                  next: {
                    id: 'pattern-growth',
                    recommendation: 'State pattern',
                    reason: 'A new stage is one new class, plus a one-line edit in each stage that leads into it.',
                  },
                },
                {
                  label: 'No, it is closed',
                  next: {
                    id: 'enum-bodies',
                    recommendation: 'Enum with constant-specific bodies',
                    reason: 'Each constant overrides the requests it accepts, and every stage stays in one short file.',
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

const STATE_ORDER = ['OrderState.java', 'Placed.java', 'Paid.java', 'Brewing.java', 'Ready.java', 'Collected.java', 'Cancelled.java', 'Order.java', 'Main.java'];
const SNAPSHOT_ORDER = [...STATE_ORDER.slice(0, 8), 'OrderTest.java', 'BrewingTest.java'];
const ENUM_ORDER = ['OrderStatus.java', 'Order.java', 'OrderTest.java', 'Main.java'];

const before = unitFiles(`${U}/before`, { order: ENUM_ORDER });
const beforeChanged = unitFiles(`${U}/before-changed`, { order: ENUM_ORDER });
const after = unitFiles(`${U}/after`, { order: SNAPSHOT_ORDER });
const afterChanged = unitFiles(`${U}/after-changed`, { order: SNAPSHOT_ORDER });

export const stateLesson: StandardLesson = {
  id: 'state',
  module: 'm7',
  order: 4,
  number: '7.4',
  title: 'State, or an object that behaves differently at each stage',
  idea: 'The State pattern gives each stage of an object its own class; the object hands every request to its current stage, which decides what happens and which stage comes next.',
  minutes: 13,
  prerequisites: ['state-diagrams', 'enums-with-behavior', 'strategy'],
  outcomes: [
    'Spot behavior that depends on an object’s current stage, and move each stage into a class of its own.',
    'Implement the State pattern in Java, with states that choose the next state and reject the requests they do not accept.',
    'Choose between the State pattern and an enum-based state machine, and explain the choice in an interview.',
  ],
  analogy: {
    title: 'Ring, vibrate, silent',
    body: 'Your phone gets the same incoming call in every mode. In ring mode it plays a tone, in vibrate mode it buzzes, and in silent mode it only logs a missed call. You never tell the phone how to handle a call; you switch its mode, and the mode decides.\n\nThe volume button works the same way. What "down" does depends on the mode you are in, and from silent there is nowhere lower to go.',
  },
  pain: {
    story:
      'Daily Grind orders move from placed to paid, ready and collected, or get cancelled on the way. You modeled that life cycle with an enum in [lesson 1.8](/learn/m1/enums-with-behavior) and a state diagram in [lesson 2.7](/learn/m2/state-diagrams). Now each stage does real work: a paid order refunds its payment when cancelled, and baristas "bump" orders along on the counter screen. Every method of `Order` switches on the status to decide what a request means.',
    code: unitFiles(`${U}/pain`, { order: ENUM_ORDER }),
    changeRequest: '"Add a Brewing stage: bumping a paid order starts brewing, the next bump makes it ready, and a brewing order can no longer be cancelled."',
    hurts: [
      'Each new stage is another case in `pay`, `bump`, `cancel` and `statusLine`, four switches in one class, and every stage after Brewing means four more.',
      'Only `statusLine` is a [[switch expression]], so only it stops compiling without a BREWING case. In `bump`, the `default` branch already catches BREWING and rejects it, a bug you find only when a barista taps the button.',
      '`paidCents` sits on every order but only means something after payment. The rules for one stage are spread across every method, so you read the whole class to learn what "paid" means.',
    ],
  },
  steps: [
    {
      title: 'Find the states in the switches',
      md: 'Every method of `Order` starts with the same question: what stage are you in? Draw the answers as a [[state diagram]]: each box is a [[state]], and each arrow is a [[transition]] fired by an [[event]]. Fire the events below and notice that one `bump` does three different things, depending on the stage.',
      diagram: { kind: 'state', spec: orderMachine, caption: 'The order’s stages and requests. Cancelled accepts nothing, and Collected is the final state.', title: 'Order state machine' },
    },
    {
      title: 'Give each state its own class',
      md: 'Turn every box into a class. `OrderState` is an [[interface]] with one method per request, and each method returns the state the order moves to. Its [[default method|default methods]] reject the request with an [[IllegalStateException]], so `Placed`, `Paid` and `Ready` override only the requests they accept.',
      diagram: { kind: 'uml', diagram: orderStateDiagram, stage: 1, caption: 'OrderState plays the state role; each class below it is a concrete state.', title: 'OrderState and its five states' },
    },
    {
      title: 'Let the order delegate',
      md: '`Order` keeps one field, `state`, and each public method is one line: hand the request to the current state and keep the state that comes back. That is [[delegation]], and no `switch` is left. In the Unified Modeling Language (UML) diagram, `Order` plays the context role and holds exactly one `OrderState`.',
      diagram: {
        kind: 'umlCode',
        diagram: orderStateDiagram,
        files: unitFiles(`${U}/example`, { only: ['Order.java', 'OrderState.java', 'Placed.java', 'Paid.java', 'Ready.java', 'Collected.java', 'Cancelled.java'] }),
        caption: 'Click a class to open its code; point at the arrow to find the field behind it.',
        title: 'The State pattern beside its code',
      },
      callout: {
        tone: 'intuition',
        md: 'Each state class answers one question: "what does this request mean right now?" The answer includes where the order goes next.',
      },
    },
    {
      title: 'Watch a request find its state',
      md: 'At run time, `order.bump()` goes to whichever state object the order holds right now. A `Placed` rejects it, a `Paid` returns a new `Ready`, and the order swaps its field. Step through one order’s whole life and watch which object answers each request.',
      diagram: { kind: 'visualizer', id: 'state-transitions', preset: orderStateScene, caption: 'The context hands each request to its current state, and the state picks the next one.' },
    },
    {
      title: 'Enum or classes?',
      md: 'Lessons 1.8 and 2.7 handled order stages with an [[enum]], and that is often the right call. An enum with a [[constant-specific body]] per constant keeps every stage in one file. Move to classes when stages carry data of their own, do real work, or keep multiplying.',
      diagram: { kind: 'decision', title: 'Enum-based state machine or State pattern?', tree: enumOrClasses, caption: 'Answer each question; the path ends in a recommendation and the reason for it.' },
    },
  ],
  example: {
    intro: 'An interface, five small state classes, the order that delegates to them, and a driver. Turn on line notes for the reasoning behind each choice.',
    files: unitFiles(`${U}/example`, { order: STATE_ORDER }),
    mainClass: 'dailygrind.orders.Main',
    lineNotes: {
      'dailygrind/orders/OrderState.java:4': 'The state role. One interface lists every request an order can receive, and each request returns the next state.',
      'dailygrind/orders/OrderState.java:9': 'A default method: every state rejects pay unless it overrides it, so a new state is safe from its first line.',
      'dailygrind/orders/OrderState.java:24': 'One helper serves every state; getSimpleName() puts the state’s class name in the message.',
      'dailygrind/orders/Placed.java:11': 'Placed accepts pay. It overrides only the requests that make sense before payment.',
      'dailygrind/orders/Placed.java:15': 'The state decides which state comes next and returns it. Order never decides.',
      'dailygrind/orders/Paid.java:5': 'Data only a paid order needs lives in the Paid object, not as a field on every Order.',
      'dailygrind/orders/Paid.java:23': 'The payment travels into the next state as the refund.',
      'dailygrind/orders/Collected.java:4': 'A final state overrides nothing, so every request falls through to the defaults and is rejected.',
      'dailygrind/orders/Order.java:6': 'The context role: one field holds the current state, and every new order starts in Placed.',
      'dailygrind/orders/Order.java:13': 'The whole method: hand the request to the current state and keep whatever comes back. No switch, no if.',
      'dailygrind/orders/Main.java:20': 'Cancelled does not override bump, so the default in OrderState throws.',
    },
    output: unitOutput(`${U}/example`),
  },
  beforeAfter: {
    intro: 'Here are the order stages written both ways, each with its tests: an enum with a switch in every method, and one class per stage. Then the same change request lands on each.',
    changeRequest: '"Add a Brewing stage: bumping a paid order starts brewing, the next bump makes it ready, and a brewing order can no longer be cancelled."',
    before,
    beforeChanged,
    after,
    afterChanged,
    filesTouched: { before: countTouched(before, beforeChanged), after: countTouched(after, afterChanged) },
    summary:
      'Before, Brewing edits the enum, the `bump` and `statusLine` switches in `Order`, and the test, and a missed case in `bump` would still compile. After, it adds `Brewing` and its own test, and edits two existing files: `Paid`, the one state that leads into it, and the flow test.',
  },
  exerciseId: 'state-coffee-machine',
  visualizerIds: ['state-transitions'],
  tryIt:
    'Daily Grind’s self-serve coffee machine runs every button through a `switch` on its status. Refactor it to the State pattern: create `Idle`, `Brewing` and `OutOfWater`, let `CoffeeMachine` hand each button to its current state, and keep every behavior test green. Design checks confirm that the enum is gone and that only the states choose the next state; the animation replays one order’s whole life.',
  whenToUse: {
    useWhen: [
      'An object reacts to the same request differently at each stage of its life, such as an order, a vending machine or a payment.',
      'Several methods switch on the same status field, and new stages keep arriving.',
      'Some stages carry data of their own, such as the amount a refund needs.',
    ],
    avoidWhen: [
      'There are two or three stages with almost no behavior. An enum and a few checks are clearer.',
      'Stages differ only in which moves they allow. A transition table in an `EnumMap` says it in one place.',
      'The caller picks the behavior once, and it never changes on its own. That is the [[Strategy pattern]].',
    ],
    costs: [
      'One class per stage, so the life cycle is spread over several files instead of one switch you can read top to bottom.',
      'A new request is a new method on the interface. Default methods soften this, but every state that accepts it still changes.',
      'The transitions hide inside the state classes, so keep the state diagram next to the code.',
    ],
    alternatives: [
      'An enum with a constant-specific body per constant, for a small closed set of stages.',
      'A transition table, such as an `EnumMap` from each stage to its allowed next stages, when stages hold no behavior.',
      'Plain `if` checks, when there are two stages and one or two methods.',
    ],
    comparison: {
      caption: 'Four ways to model the order’s stages, compared on what a new stage costs.',
      columns: ['Approach', 'A new stage costs', 'Data for one stage', 'Fits'],
      rows: [
        ['A switch in every method', 'A case in every switch, and a default can hide one you miss', 'Fields on the object that only some stages use', 'Two or three stages'],
        ['Enum and a transition table', 'A constant and a row in the table', 'None: each constant is shared', 'Stages that only allow or refuse moves'],
        ['Enum with constant-specific bodies', 'A constant and its overrides, in the enum file', 'None: each constant is shared', 'Small closed sets with some behavior'],
        ['State pattern', 'One new class, plus an edit in each stage that leads into it', 'Fields on each state object', 'Stages with their own data and behavior'],
      ],
    },
  },
  inTheJdk: [
    {
      api: '`Thread.start()` and `Thread.State`',
      explanation:
        'In the Java Development Kit (JDK), a thread moves through the `Thread.State` enum: NEW, RUNNABLE, BLOCKED, WAITING, TIMED_WAITING and TERMINATED. `start()` works only on a NEW thread; call it a second time and it throws `IllegalThreadStateException`. That is an enum-based state machine, not one class per state.',
    },
    {
      api: '`Iterator.remove()`',
      explanation:
        'What `remove()` does depends on what came before: it removes the element the last `next()` returned, and throws `IllegalStateException` if `next()` was never called or `remove()` already ran. The iterator keeps that stage in a field.',
    },
    {
      api: '`ThreadPoolExecutor.execute()` after `shutdown()`',
      explanation:
        'A running pool accepts the task; after `shutdown()`, the same call hands it to the pool’s rejection handler instead. The pool packs its run state (running, shutdown, stop, tidying, terminated) into one int, a compact state machine where speed matters more than separate classes.',
    },
  ],
  interview: {
    whenToMention:
      'Bring it up when an entity in the prompt has a life cycle and its actions depend on where it is: a vending machine, an elevator, an automated teller machine (ATM) session, a booking or a payment. Draw the state diagram first, then say which stages deserve a class of their own.',
    sayItLikeThis: [
      'The machine reacts to the same button differently in each stage, so I’ll give each stage a class behind a `MachineState` interface, and the machine hands every button to its current state.',
      'Each state returns the next state, so the transitions live with the stage that owns them, and the machine itself has no switch.',
      'If the stages had no behavior of their own, I’d keep an enum with a transition table instead.',
    ],
    followUps: [
      {
        q: 'Who decides the next state: the context or the state?',
        a: 'Either works. I let each state return the next one, so a stage’s rules and its exits live in one class. The classic form passes the context in and calls `context.setState(...)`, which helps when a state needs more of the context, at the cost of a reference back to it.',
      },
      {
        q: 'How is State different from Strategy?',
        a: 'The class diagrams look alike. With Strategy, the caller picks the behavior once, from outside; with State, the object switches its own behavior as events arrive, usually many times in its life.',
      },
      {
        q: 'Should state objects be created on every transition or shared?',
        a: 'States with no fields can be shared, for example as constants, because nothing about one order lives in them. States that carry data, like `Paid` with its payment, must be new objects for each order.',
      },
    ],
    redFlags: [
      'A switch on the status inside the context after the state classes exist.',
      'State classes that reach into the context’s private fields to change them.',
      'Per-order data stored in a shared state object or an enum constant.',
      'A class per state for something with two stages and no behavior.',
    ],
  },
  mistakes: [
    'Keeping a status enum next to the state objects "for convenience". Two sources of truth drift apart; the state object is the status.',
    'Letting the context choose transitions with `if (state instanceof Paid)`. That is the old switch in disguise; let the state return the next state.',
    'Putting per-order data in a shared state, such as a refund amount in an enum constant or a static state object. Every order would see the same value.',
    'Silently ignoring a request the current stage does not accept. Reject it with an `IllegalStateException`, so a bad call fails where it happens.',
  ],
  quiz: [
    {
      kind: 'predictOutput',
      id: 'sta-q1',
      prompt: 'Each phone mode is a state object that returns the next mode. What does the program print?',
      snippetId: 'state-phone-modes',
      distractors: ['buzz\nring\nbuzz', 'buzz\nmissed call\nring', 'ring\nbuzz\nmissed call'],
      distractorWhy: [
        '`Silent.volumeDown()` returns `this`, so a third press keeps the phone silent. It does not wrap around to ring.',
        '`Silent.volumeUp()` returns a new `Vibrate`, one step up, so the last call buzzes.',
        '`down()` runs before the first call, so the first call already reaches `Vibrate`.',
      ],
      why: 'Every request goes to the current mode, which returns the next one. Ring goes down to Vibrate (buzz), two more presses reach Silent and stay there (missed call), and one press up from Silent gives Vibrate (buzz).',
    },
    {
      kind: 'single',
      id: 'sta-q2',
      prompt: 'With the State pattern in place, Daily Grind adds a Brewing stage between Paid and Ready. What is the smallest correct change?',
      options: [
        { text: 'Add a `Brewing` class, and make `Paid.bump()` return it instead of a `Ready`.', correct: true, why: 'The new stage is new code, and the only existing edit is in the one state that leads into it.' },
        { text: 'Add a `case BREWING` to every method of `Order`.', correct: false, why: 'After the refactor, `Order` has no switches; it hands every request to its state.' },
        { text: 'Add a `brewing()` method to `OrderState` and implement it in every state.', correct: false, why: 'Brewing reuses the existing bump request, so the interface stays the same.' },
        { text: 'Make `Order` check `state instanceof Paid` before calling `bump()`.', correct: false, why: 'That moves the transition back into the context: the same switch in different syntax.' },
      ],
    },
    {
      kind: 'single',
      id: 'sta-q3',
      prompt: 'How is State different from Strategy?',
      options: [
        { text: 'With Strategy the caller picks the behavior; with State the object switches its own behavior as events arrive.', correct: true, why: 'The class diagrams look alike. The difference is who changes the behavior, and how often.' },
        { text: 'State needs an abstract class, and Strategy needs an interface.', correct: false, why: 'Either pattern can use either. This lesson’s states implement an interface.' },
        { text: 'A strategy returns the next strategy, just as a state returns the next state.', correct: false, why: 'A strategy does its one job and stays put. Choosing what comes next is what states do.' },
        { text: 'State works only with enums.', correct: false, why: 'The pattern uses one class per state; an enum is the alternative it is compared with.' },
      ],
    },
    {
      kind: 'single',
      id: 'sta-q4',
      prompt: 'Which of these calls for the State pattern rather than an enum-based state machine?',
      options: [
        {
          text: 'A payment that keeps its amount and authorization code once authorized, and does different work in each of five stages',
          correct: true,
          why: 'Each stage carries data and behavior of its own. An enum constant is shared by every payment, so it cannot hold one payment’s amount.',
        },
        { text: 'A support ticket that moves from open to closed, with no other behavior', correct: false, why: 'Two stages and no behavior: an enum and one check are clearer.' },
        { text: 'A traffic light that cycles red, green and yellow, where each color only names the next', correct: false, why: 'The stages differ only in which one comes next, which an enum with a `next()` method says in one file.' },
        { text: 'A report whose output format the user picks once at startup', correct: false, why: 'The caller chooses once and the choice never changes on its own: that is Strategy.' },
      ],
    },
    {
      kind: 'spotLines',
      id: 'sta-q5',
      prompt: 'Brewing is coming. Click the line in the old `Order` that will quietly reject a brewing order unless you remember to change it.',
      file: unitFile(`${U}/pain`, 'Order.java'),
      answerLines: [27],
      why: {
        27: 'The default branch in `bump` catches every status it does not name, BREWING included. A brewing order compiles fine and then fails when the barista bumps it.',
      },
    },
  ],
  takeaways: [
    'The State pattern gives each stage its own class, and the object hands every request to its current stage.',
    'Each state decides what a request means and which state comes next, so the object never switches on its status.',
    'Start with an enum; move to state classes when stages carry their own data or behavior, or keep multiplying.',
  ],
  deeper: [
    {
      title: 'who picks the next state',
      blocks: [
        {
          kind: 'prose',
          md: 'In this lesson each state returns the next one, so a stage’s rules and its exits live in one class, and no state needs a reference to the order. The classic form from the 1994 *Design Patterns* book passes the context into each request, and the state calls something like `order.setState(new Ready())`. Use that form when a state needs more of the context than the request carries, and keep `setState` package-private so outside code cannot jump stages.',
        },
      ],
    },
    {
      title: 'sharing state objects, and thread safety',
      blocks: [
        {
          kind: 'prose',
          md: '`Ready` and `Collected` hold no fields, so one instance could serve every order, for example as a constant. `Paid` and `Cancelled` carry one order’s money, so each order needs its own. The state objects are [[immutable]], but the order’s `state` field is not: two baristas bumping the same order at once race on it, so confine an order to one thread or make its methods `synchronized`.',
        },
      ],
    },
    {
      title: 'an enum can play the State pattern',
      blocks: [
        {
          kind: 'prose',
          md: 'For a small closed set, each enum constant can override the requests it accepts, the [[constant-specific body]] you met in lesson 1.8. It is compact and keeps every stage in one file. The catch is in the comment: there is one `PAID` constant for the whole program, so it cannot remember this order’s payment, and the refund has to live on `Order` again.',
        },
        { kind: 'code', files: unitFiles(`${U}/deeper-enum`, { only: ['Stage.java', 'Main.java'] }), runnable: false, output: unitOutput(`${U}/deeper-enum`), caption: 'The same stages as an enum with a body per constant.' },
        {
          kind: 'callout',
          tone: 'simplification',
          md: 'Real order systems also handle failed payments, partial refunds and timeouts, and they store the stage in a database, usually as a plain value that is turned back into a state object on loading. This lesson keeps only the stages the story needs.',
        },
      ],
    },
    {
      title: 'the classic form and modern Java',
      blocks: [
        {
          kind: 'prose',
          md: 'The `default` and `private` methods in `OrderState` need Java 8 and Java 9. Before that, the shared rejections lived in an abstract class whose methods threw, and each state extended it. The arrow-form `switch` in the old `Order` is standard since Java 14; older code wrote `case PAID: ... break;`, where a forgotten `break` falls through into the next case.',
        },
        {
          kind: 'prose',
          md: 'Since Java 17 you can also write `sealed interface OrderState permits Placed, Paid, Ready, Collected, Cancelled`. The compiler then knows the full set of states, and nobody outside the list can add one, which suits a life cycle the business owns. It costs one edit to the `permits` list for every new state.',
        },
      ],
    },
  ],
  flashcards: [
    { front: 'What problem does the State pattern solve?', back: 'An object whose reaction to the same request depends on its current stage. Each stage becomes a class, and the object delegates to the current one.' },
    { front: 'In the State pattern, who picks the next state?', back: 'Usually the current state, by returning it. The context only stores what comes back.' },
    { front: 'State versus Strategy, in one sentence?', back: 'Strategy: the caller picks the behavior from outside. State: the object switches its own behavior as events arrive.' },
    { front: 'Why can’t an enum constant hold a paid order’s refund amount?', back: 'Each enum constant is one shared object, so every order in that stage would see the same value.' },
    { front: 'What does a final state override?', back: 'Nothing. Every request falls through to the interface’s defaults and is rejected.' },
    { front: 'When is an enum-based state machine the better choice?', back: 'When stages hold no data and differ only in the moves they allow, or the set is small and closed.' },
    { front: 'What does a new request cost in the State pattern?', back: 'A new method on the state interface, plus an override in every state that accepts it.' },
  ],
  glossaryTerms: [
    'state-pattern',
    'state',
    'state-machine',
    'state-diagram',
    'transition',
    'event',
    'final-state',
    'life-cycle',
    'delegation',
    'interface',
    'default-method',
    'illegal-state-exception',
    'enum',
    'constant-specific-body',
    'switch-expression',
    'strategy-pattern',
    'garbage-collection',
    'immutable',
    'sealed-type',
    'thread-safe',
  ],
  related: ['strategy', 'state-diagrams', 'enums-with-behavior', 'replace-conditionals', 'command', 'memento'],
};

export default stateLesson;
