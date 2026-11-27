import type { SequenceSpec, StandardLesson, UmlDiagram } from '../types';
import { countTouched, unitFiles, unitOutput } from '../java';

const U = 'lessons/lesson-2-6-sequence-diagrams';
const EX = `${U}/example`;

/** Step 1: the classes that take part in place order. */
const participantsDiagram: UmlDiagram = {
  classes: [
    {
      id: 'inventory',
      name: 'Inventory',
      kind: 'class',
      x: 20,
      y: 2,
      fields: [],
      methods: [{ visibility: '+', name: 'reserve', params: 'drink: String', returns: 'boolean' }],
    },
    {
      id: 'payments',
      name: 'PaymentGateway',
      kind: 'class',
      x: 66,
      y: 2,
      fields: [],
      methods: [{ visibility: '+', name: 'charge', params: 'customer: String, cents: long', returns: 'String' }],
    },
    {
      id: 'service',
      name: 'OrderService',
      kind: 'class',
      x: 30,
      y: 20,
      fields: [
        { visibility: '-', name: 'inventory', type: 'Inventory', isFinal: true },
        { visibility: '-', name: 'payments', type: 'PaymentGateway', isFinal: true },
        { visibility: '-', name: 'kitchen', type: 'KitchenScreen', isFinal: true },
        { visibility: '-', name: 'texts', type: 'TextOutbox', isFinal: true },
      ],
      methods: [{ visibility: '+', name: 'placeOrder', params: 'customer: String, drink: String, cents: long', returns: 'String' }],
    },
    {
      id: 'kitchen',
      name: 'KitchenScreen',
      kind: 'class',
      x: 20,
      y: 48,
      fields: [],
      methods: [{ visibility: '+', name: 'queue', params: 'drink: String, customer: String', returns: 'void' }],
    },
    {
      id: 'texts',
      name: 'TextOutbox',
      kind: 'class',
      x: 76,
      y: 48,
      fields: [],
      methods: [
        { visibility: '+', name: 'orderPlaced', params: 'customer: String, drink: String', returns: 'void' },
        { visibility: '+', name: 'deliverAll', params: '', returns: 'void' },
      ],
    },
  ],
  relations: [
    { id: 'r-inventory', from: 'service', to: 'inventory', kind: 'association', navigable: true, toMultiplicity: '1', label: 'inventory', field: 'inventory' },
    { id: 'r-payments', from: 'service', to: 'payments', kind: 'association', navigable: true, toMultiplicity: '1', label: 'payments', field: 'payments' },
    { id: 'r-kitchen', from: 'service', to: 'kitchen', kind: 'association', navigable: true, toMultiplicity: '1', label: 'kitchen', field: 'kitchen' },
    { id: 'r-texts', from: 'service', to: 'texts', kind: 'association', navigable: true, toMultiplicity: '1', label: 'texts', field: 'texts' },
  ],
};

/** Step 2: lifelines, one synchronous call and its return. */
export const firstMessagesSequence: SequenceSpec = {
  participants: [
    { id: 'barista', label: 'barista', kind: 'actor' },
    { id: 'service', label: 'service: OrderService' },
    { id: 'inventory', label: 'inventory: Inventory' },
  ],
  messages: [
    {
      from: 'barista',
      to: 'service',
      label: 'placeOrder("Ana", "latte", 450)',
      kind: 'sync',
      caption: 'Time runs down the page. The barista calls placeOrder: a solid arrow with a filled head, because the barista waits for the answer.',
    },
    {
      from: 'service',
      to: 'inventory',
      label: 'reserve("latte")',
      kind: 'sync',
      caption: 'OrderService is now busy, so an activation bar starts on its lifeline. Its first message is a synchronous call to the inventory.',
    },
    {
      from: 'inventory',
      to: 'service',
      label: 'true',
      kind: 'return',
      caption: 'The inventory answers with a return message: a dashed arrow carrying the value. Its activation bar ends, because its work is done.',
    },
  ],
};

/** Step 3: the whole success path of place order, including the asynchronous text. */
export const placeOrderSequence: SequenceSpec = {
  participants: [
    { id: 'barista', label: 'barista', kind: 'actor' },
    { id: 'service', label: 'service: OrderService' },
    { id: 'inventory', label: 'inventory: Inventory' },
    { id: 'payments', label: 'payments: PaymentGateway' },
    { id: 'kitchen', label: 'kitchen: KitchenScreen' },
    { id: 'texts', label: 'texts: TextOutbox' },
  ],
  messages: [
    { from: 'barista', to: 'service', label: 'placeOrder("Ana", "latte", 450)', kind: 'sync', caption: 'The use case starts with one call from the barista.' },
    { from: 'service', to: 'inventory', label: 'reserve("latte")', kind: 'sync', caption: 'Stock first, so nobody pays for a drink the café cannot make.' },
    { from: 'inventory', to: 'service', label: 'true', kind: 'return', caption: 'One portion is held back for Ana.' },
    { from: 'service', to: 'payments', label: 'charge("Ana", 450)', kind: 'sync', caption: 'Then the card. OrderService waits, because the order exists only once it is paid.' },
    { from: 'payments', to: 'service', label: '"R-1"', kind: 'return', caption: 'The gateway returns a receipt number.' },
    { from: 'service', to: 'kitchen', label: 'queue("latte", "Ana")', kind: 'sync', caption: 'The kitchen screen shows the drink to the baristas.' },
    { from: 'kitchen', to: 'service', label: '', kind: 'return', caption: 'queue returns nothing. Diagrams often leave out returns like this one; it is drawn here for completeness.' },
    {
      from: 'service',
      to: 'texts',
      label: 'orderPlaced("Ana", "latte")',
      kind: 'async',
      caption: 'An asynchronous message: an open arrowhead. The outbox only queues the text, and OrderService moves on without waiting for it to be sent.',
    },
    {
      from: 'service',
      to: 'barista',
      label: '"Order placed..."',
      kind: 'return',
      caption: 'OrderService returns to the barista. Its activation bar spans the whole use case, from the first call to this return.',
    },
  ],
};

/** Step 4: the old design, a staircase of nested calls. */
export const staircaseSequence: SequenceSpec = {
  participants: [
    { id: 'barista', label: 'barista', kind: 'actor' },
    { id: 'till', label: 'till: Till' },
    { id: 'terminal', label: 'terminal: CardTerminal' },
    { id: 'kitchen', label: 'kitchen: Kitchen' },
    { id: 'stock', label: 'stock: StockRoom' },
  ],
  messages: [
    { from: 'barista', to: 'till', label: 'placeOrder("Ben", "latte", 450)', kind: 'sync', caption: 'Ben orders the last latte, which Ana has just bought.' },
    { from: 'till', to: 'terminal', label: 'charge("Ben", "latte", 450)', kind: 'sync', caption: 'The till hands everything to the card terminal. Ben is charged here, in message 2.' },
    { from: 'terminal', to: 'kitchen', label: 'prepare("Ben", "latte")', kind: 'sync', caption: 'The terminal decides what happens next and calls the kitchen.' },
    { from: 'kitchen', to: 'stock', label: 'take("latte")', kind: 'sync', caption: 'Only now, in message 4, does anyone check the stock.' },
    { from: 'stock', to: 'kitchen', label: 'false', kind: 'return', caption: 'Sold out, two messages too late.' },
    { from: 'kitchen', to: 'terminal', label: '"Out of latte, but Ben was already charged"', kind: 'return', caption: 'The bad news climbs back up the staircase.' },
    { from: 'terminal', to: 'till', label: '"Out of latte..."', kind: 'return', caption: 'No single class owns the sequence, so fixing the order means rewiring three of them.' },
    { from: 'till', to: 'barista', label: '"Out of latte..."', kind: 'return', caption: 'Each call sat inside the previous one: the staircase shape. Compare the fork from step 3, where OrderService calls each collaborator in turn.' },
  ],
};

/** The exercise's class structure, reused in the UML panel. */
export const placeOrderExerciseDiagram: UmlDiagram = {
  classes: [
    {
      id: 'inventory',
      name: 'Inventory',
      kind: 'interface',
      x: 14,
      y: 2,
      fields: [],
      methods: [
        { visibility: '+', name: 'reserve', params: 'drink: String', returns: 'boolean', isAbstract: true },
        { visibility: '+', name: 'release', params: 'drink: String', returns: 'void', isAbstract: true },
      ],
    },
    {
      id: 'payments',
      name: 'PaymentGateway',
      kind: 'interface',
      x: 60,
      y: 2,
      fields: [],
      methods: [{ visibility: '+', name: 'charge', params: 'customer: String, cents: long', returns: 'boolean', isAbstract: true }],
    },
    {
      id: 'service',
      name: 'OrderService',
      kind: 'class',
      x: 30,
      y: 24,
      fields: [
        { visibility: '-', name: 'inventory', type: 'Inventory', isFinal: true },
        { visibility: '-', name: 'payments', type: 'PaymentGateway', isFinal: true },
        { visibility: '-', name: 'kitchen', type: 'Kitchen', isFinal: true },
        { visibility: '-', name: 'notifier', type: 'Notifier', isFinal: true },
      ],
      methods: [{ visibility: '+', name: 'placeOrder', params: 'customer: String, drink: String, cents: long', returns: 'OrderResult' }],
    },
    {
      id: 'result',
      name: 'OrderResult',
      kind: 'enum',
      x: 112,
      y: 24,
      fields: [],
      methods: [],
      constants: ['PLACED', 'OUT_OF_STOCK', 'PAYMENT_DECLINED'],
    },
    {
      id: 'kitchen',
      name: 'Kitchen',
      kind: 'interface',
      x: 14,
      y: 52,
      fields: [],
      methods: [{ visibility: '+', name: 'queue', params: 'drink: String, customer: String', returns: 'void', isAbstract: true }],
    },
    {
      id: 'notifier',
      name: 'Notifier',
      kind: 'interface',
      x: 66,
      y: 52,
      fields: [],
      methods: [{ visibility: '+', name: 'orderPlaced', params: 'customer: String, drink: String', returns: 'void', isAbstract: true }],
    },
  ],
  relations: [
    { id: 'r-inventory', from: 'service', to: 'inventory', kind: 'association', navigable: true, toMultiplicity: '1', label: 'inventory' },
    { id: 'r-payments', from: 'service', to: 'payments', kind: 'association', navigable: true, toMultiplicity: '1', label: 'payments' },
    { id: 'r-kitchen', from: 'service', to: 'kitchen', kind: 'association', navigable: true, toMultiplicity: '1', label: 'kitchen' },
    { id: 'r-notifier', from: 'service', to: 'notifier', kind: 'association', navigable: true, toMultiplicity: '1', label: 'notifier' },
    { id: 'r-result', from: 'service', to: 'result', kind: 'dependency' },
  ],
};

const ORDERING_ORDER = ['Till.java', 'OrderService.java', 'CardTerminal.java', 'Kitchen.java', 'StockRoom.java', 'Main.java', 'TillTest.java', 'OrderServiceTest.java', 'OutOfStockTest.java'];

const before = unitFiles(`${U}/before`, { order: ORDERING_ORDER });
const beforeChanged = unitFiles(`${U}/before-changed`, { order: ORDERING_ORDER });
const after = unitFiles(`${U}/after`, { order: ORDERING_ORDER });
const afterChanged = unitFiles(`${U}/after-changed`, { order: ORDERING_ORDER });

export const sequenceDiagramsLesson: StandardLesson = {
  id: 'sequence-diagrams',
  module: 'm2',
  order: 6,
  number: '2.6',
  title: 'Sequence diagrams',
  idea: 'A sequence diagram shows one use case as messages between objects in time order, top to bottom, so you can see who calls whom, who waits, and which class is in charge.',
  minutes: 13,
  prerequisites: ['responsibilities', 'relationships', 'uml-class-diagrams'],
  outcomes: [
    'Read and draw lifelines, activation bars, synchronous and asynchronous messages, and returns.',
    'Diagram one use case end to end, then implement it so the calls happen in the diagrammed order.',
    'Tell a staircase design from a fork, and explain why one coordinator is easier to change.',
  ],
  analogy: {
    title: 'A comic strip of who talks to whom',
    body: 'A comic strip gives each character a place and tells the story panel by panel, from top to bottom. You can see who speaks, who answers, and who says nothing at all. A sequence diagram does the same for one use case: each object gets a column, and each message is the next panel.',
  },
  pain: {
    story:
      "As Daily Grind's ordering grew, each class learned to call the next one: `Till` calls `CardTerminal`, which charges the card and calls `Kitchen`, which takes stock and makes the drink. Every class does its job, and the tests pass. But no method shows the whole sequence, and in `Main` Ben pays for a latte the café no longer has, because the card is charged two calls before anyone checks the stock.",
    code: unitFiles(`${U}/pain`, { order: ORDERING_ORDER }),
    changeRequest: '"Customers were charged for drinks we had run out of. Check the stock before charging the card."',
    hurts: [
      'The order of the steps is spread over three classes: `Till` calls `CardTerminal`, which calls `Kitchen`, which calls `StockRoom`. No single method shows the sequence.',
      'Checking stock first means rewiring the chain: `Till`, `Kitchen` and the test all change, along with how the objects are built.',
      '`CardTerminal` knows about the kitchen and `Kitchen` knows about stock, so every class does its own job and also decides what happens next.',
    ],
  },
  steps: [
    {
      title: 'Start from the classes that take part',
      md: 'A [[sequence diagram]] is the Unified Modeling Language (UML) view of one [[use case]] over time, here "place order". Start from the class diagram: `OrderService` holds an `Inventory`, a `PaymentGateway`, a `KitchenScreen` and a `TextOutbox`. Each of those objects becomes a column in the sequence diagram, placed left to right in the order it first joins in.',
      diagram: {
        kind: 'umlCode',
        title: 'OrderService and its four collaborators',
        diagram: participantsDiagram,
        files: unitFiles(EX, { only: ['OrderService.java'] }),
        caption: 'One field per collaborator. Hover an arrow to find the field and every line that uses it.',
      },
    },
    {
      title: 'Lifelines, messages and returns',
      md: 'Each participant gets a box at the top and a dashed [[lifeline]] running down, because time flows downward. A [[synchronous message|synchronous call]] is a solid arrow with a filled head, and the caller waits for the answer. The answer comes back as a [[return message]], a dashed arrow. The narrow [[activation bar]] on a lifeline shows when that object is busy handling a call.',
      diagram: { kind: 'sequence', spec: firstMessagesSequence, caption: 'The first call of place order and its answer.', title: 'Sequence of the first messages of place order' },
    },
    {
      title: 'The whole use case, with one asynchronous message',
      md: 'Now draw the main success path, one message per row. Most calls are synchronous, but the text to the customer is an [[asynchronous message]]: an open arrowhead, and `OrderService` moves on without waiting. In Java, asynchronous usually means handing the work to a queue or another thread, so the caller cannot assume it is done when its own method returns.',
      diagram: { kind: 'sequence', spec: placeOrderSequence, caption: 'Place order from the first call to the final return.', title: 'Sequence of place order, success path' },
      callout: {
        tone: 'simplification',
        md: 'This diagram shows only the success path. UML can show the sold-out path in the same picture with an `alt` [[combined fragment]], a box split into alternatives; Go deeper shows how, and the exercise has you implement both paths.',
      },
    },
    {
      title: 'Read the shape: staircase or fork',
      md: 'Here is the old design as a sequence diagram. Each call sits inside the previous one, so the arrows step down like a staircase, and the charge happens two messages before the stock check. In the new design the arrows fan out from `OrderService` like a fork, so the order of the steps is written in one method you can read top to bottom. When a diagram turns into a staircase, ask whether one class should be in charge instead.',
      diagram: { kind: 'sequence', spec: staircaseSequence, caption: 'The chain design: every call nested inside the one before.', title: 'Sequence of the old chain design' },
    },
  ],
  example: {
    intro: 'The place order use case as code: `OrderService` and four small collaborators, plus a driver. Read `placeOrder` next to the diagram from step 3; each line is one message.',
    files: unitFiles(EX, { order: ['OrderService.java', 'Inventory.java', 'PaymentGateway.java', 'KitchenScreen.java', 'TextOutbox.java', 'Main.java'] }),
    mainClass: 'dailygrind.ordering.Main',
    lineNotes: {
      'dailygrind/ordering/OrderService.java:7': 'One field per participant in the sequence diagram, each set once in the constructor.',
      'dailygrind/ordering/OrderService.java:19': 'The use case starts here: the first arrow in the diagram, from the barista to OrderService.',
      'dailygrind/ordering/OrderService.java:20': 'reserve is a synchronous call: placeOrder waits for true or false.',
      'dailygrind/ordering/OrderService.java:21': 'The sold-out path ends the use case early. In a full diagram this is the other branch of an alt fragment.',
      'dailygrind/ordering/OrderService.java:23': 'charge returns the receipt number, the value on the dashed return arrow.',
      'dailygrind/ordering/OrderService.java:24': 'A synchronous call with nothing to return. Diagrams often leave out the return arrow for calls like this.',
      'dailygrind/ordering/OrderService.java:25': 'The asynchronous message: TextOutbox only queues the text, so this call returns at once.',
      'dailygrind/ordering/OrderService.java:26': 'The final return arrow, back to whoever called placeOrder.',
      'dailygrind/ordering/PaymentGateway.java:14': 'Each charge gets the next receipt number, so the output is the same on every run.',
      'dailygrind/ordering/TextOutbox.java:11': 'Queue the text and return. Nothing is sent yet, which is what makes the message asynchronous for the caller.',
      'dailygrind/ordering/TextOutbox.java:14': 'Delivery happens later, on its own schedule. In production this would run on another thread.',
      'dailygrind/ordering/Main.java:12': "Ana's latte is in stock, so every message in the diagram happens.",
      'dailygrind/ordering/Main.java:13': 'Mocha is not stocked, so the use case stops right after reserve.',
      'dailygrind/ordering/Main.java:14': 'The text goes out only now, after both orders were answered. The till never waited for it.',
    },
    output: unitOutput(EX),
    notes: [
      {
        tone: 'javaNote',
        md: '`TextOutbox` fakes asynchrony with a queue so the output is the same on every run. A real one would hand each text to an `ExecutorService` or a `CompletableFuture`; Go deeper shows that version.',
      },
    ],
  },
  beforeAfter: {
    intro: 'Here is place order written both ways: a chain in which each class calls the next, and an `OrderService` that calls each collaborator in turn. Both still charge before checking stock. Then apply the same change request to each.',
    changeRequest: '"Check the stock before charging the card."',
    before,
    beforeChanged,
    after,
    afterChanged,
    filesTouched: { before: countTouched(before, beforeChanged), after: countTouched(after, afterChanged) },
    summary:
      'Before, the check means rewiring the chain: `Till.java` now calls the stock room first, `Kitchen.java` stops taking stock, and `TillTest.java` builds the objects differently. After, two steps swap places in `OrderService.java` and nothing else changes, and both versions add the same kind of `OutOfStockTest.java`.',
  },
  exerciseId: 'sequence-diagrams-place-order',
  visualizerIds: [],
  tryIt:
    "First, put the messages of place order in order below. Then implement `OrderService.placeOrder` from the team's sequence diagram, including the sold-out and declined-card paths. The tests swap every collaborator for a [[test double|recording fake]] that logs each call, then compare the log with the diagram.",
  tryItBlocks: [
    {
      kind: 'quickCheck',
      question: {
        kind: 'order',
        id: 'seq-try-order',
        prompt: 'Put the messages for "place order" in the order the sequence diagram shows them.',
        items: [
          'The barista calls OrderService.placeOrder("Ana", "latte", 450)',
          'OrderService calls Inventory.reserve("latte")',
          'Inventory returns true',
          'OrderService calls PaymentGateway.charge("Ana", 450)',
          'PaymentGateway returns "R-1"',
          'OrderService calls KitchenScreen.queue("latte", "Ana")',
          'OrderService sends TextOutbox.orderPlaced("Ana", "latte") without waiting',
          'OrderService returns "Order placed" to the barista',
        ],
        why: 'Stock comes first so nobody pays for a drink the café cannot make, and the card is charged before the kitchen starts. The text is asynchronous, so the reply to the barista does not wait for it.',
      },
    },
  ],
  whenToUse: {
    useWhen: [
      'Draw a sequence diagram when the order of calls matters, such as checking stock before charging a card.',
      'Use one in an interview when asked to walk through a use case, such as "what happens when a car enters the parking lot?"',
      'Use one to spot scattered control: a staircase of nested calls where one coordinator should be in charge.',
    ],
    avoidWhen: [
      'Skip it for one-call interactions and simple getters; the code says it faster.',
      'Avoid one huge diagram with every branch. Draw the main path, then a second diagram or an alt fragment for the alternative that matters.',
      'Do not use it to show structure. Who holds whom belongs in a class diagram.',
    ],
    costs: [
      'One diagram covers one scenario, so several paths mean several diagrams or fragments to keep current.',
      'Detailed diagrams go stale quickly when method names change.',
      'Asynchronous flows are harder to draw honestly, because the timing of the background work is not fixed.',
    ],
    alternatives: [
      'A numbered list of steps, for a quick answer on a whiteboard.',
      'A [[state diagram]], when the question is how one object reacts to events over time (lesson 2.7).',
      'A flowchart, when the focus is decisions rather than which object does what.',
    ],
    comparison: {
      caption: 'The shapes on a sequence diagram and what each one means in Java.',
      columns: ['Shape', 'Meaning', 'In Java'],
      rows: [
        ['Box with a dashed line down', 'A participant and its lifeline', 'An object that takes part in the use case'],
        ['Solid arrow, filled head', 'Synchronous message', 'A normal method call; the caller waits'],
        ['Dashed arrow back', 'Return message', 'The method returning, with its value'],
        ['Solid arrow, open head', 'Asynchronous message', 'Work handed to a queue, an executor or another thread'],
        ['Narrow box on a lifeline', 'Activation bar', 'The method is running, or waiting on a call it made'],
        ['Arrow back to its own lifeline', 'Self-call', 'A method calling another method on the same object'],
      ],
    },
  },
  inTheJdk: [
    {
      api: '`ExecutorService.submit`',
      explanation:
        'In the Java Development Kit (JDK), `submit` hands a task to a thread pool and returns a `Future` at once: an asynchronous message. Calling `future.get()` later is where the caller chooses to wait for the reply.',
    },
    {
      api: '`Thread.start()` versus `Thread.run()`',
      explanation: '`start()` returns immediately and the new thread runs `run()` on its own: asynchronous. Calling `run()` directly is an ordinary synchronous call on the current thread.',
    },
    {
      api: '`CompletableFuture.supplyAsync(...).thenAccept(...)`',
      explanation: 'The supplier runs asynchronously, by default in the common fork-join pool, and `thenAccept` says what to do when the result arrives: a reply that comes back later.',
    },
    {
      api: '`List.sort(Comparator)`',
      explanation: 'A synchronous callback: the list calls `compare` on your comparator many times, and each call returns before the next begins. On a diagram, that is a run of messages from the list to the comparator.',
    },
  ],
  interview: {
    whenToMention:
      'When the interviewer asks you to walk through a flow, such as placing an order or parking a car, sketch the sequence diagram instead of describing it in the air. It shows the order of calls, where failures are handled, and which calls you would make asynchronous.',
    sayItLikeThis: [
      '`OrderService` coordinates place order: reserve the stock, charge the card, queue the drink, then notify the customer. Stock comes first so nobody pays for a drink we cannot make.',
      'The text message is asynchronous: I hand it to a queue and return, so a slow text provider never delays the order.',
      'If the charge fails, I release the reserved stock before returning, so the two steps stay consistent.',
    ],
    followUps: [
      {
        q: 'Which of these calls would you make asynchronous, and why?',
        a: 'Only work the customer does not need before getting an answer, such as the text message or analytics. Stock and payment stay synchronous, because their results decide whether the order exists at all.',
      },
      {
        q: 'What happens if the payment succeeds but the kitchen call fails?',
        a: 'First I would clarify the business rule: usually retry the kitchen, because the order is already paid, or refund. I would draw that as an alternative path and make the compensating step, such as the refund, explicit in `OrderService`.',
      },
      {
        q: 'How would you test that the calls happen in the right order?',
        a: 'Replace each collaborator with a fake that appends to one shared log, run `placeOrder`, and compare the log with the expected list. The sequence diagram becomes the expected value of the test.',
      },
    ],
    redFlags: [
      'Describing a flow without saying which object is responsible for each step.',
      'A staircase design where every class calls the next, so no class owns the use case.',
      'Making payment asynchronous and confirming an order before knowing whether it was paid.',
      'Drawing returns as solid arrows, or asynchronous messages with filled heads.',
    ],
  },
  mistakes: [
    'Drawing a return as a solid arrow. Returns are dashed; solid arrows are calls.',
    'Giving an asynchronous message a filled arrowhead. Filled means the caller waits; asynchronous gets an open arrowhead.',
    'Making one diagram show every branch until nobody can follow it. Draw the main path, then the alternative that matters.',
    'Placing participants in random order, so arrows cross back and forth. Order the lifelines by when each object first joins in.',
    'Assuming an asynchronous call has finished when the caller returns. Its work happens later, on its own schedule.',
  ],
  quiz: [
    {
      kind: 'predictOutput',
      id: 'seq-q1',
      prompt: '`placeOrder` charges the card synchronously and puts the text in an outbox to send later. What does this print?',
      snippetId: 'sequence-diagrams-async-outbox',
      distractors: [
        'till: placeOrder\nservice: charge card\nnotifier: text sent\nservice: return\ntill: print receipt',
        'till: placeOrder\nservice: charge card\nservice: return\nnotifier: text sent\ntill: print receipt',
        'till: placeOrder\ntill: print receipt\nservice: charge card\nservice: return\nnotifier: text sent',
      ],
      distractorWhy: [
        'Adding the lambda to the outbox does not run it. It runs only when the till drains the outbox at the end.',
        'Returning from placeOrder does not run the queued work either. The till prints its receipt first.',
        'The call to placeOrder itself is synchronous, so the till waits for it before printing the receipt.',
      ],
      why: 'The charge happens inside the synchronous call. The text was only queued, so it goes out last, after the till has moved on: that is what an asynchronous message means.',
    },
    {
      kind: 'single',
      id: 'seq-q2',
      prompt: 'In a sequence diagram, what does a dashed arrow pointing back to the caller mean?',
      options: [
        { text: 'A return message', correct: true, why: 'Dashed arrows back to the caller carry the answer to an earlier call.' },
        { text: 'An asynchronous message', correct: false, why: 'Asynchronous messages are solid lines with an open arrowhead.' },
        { text: 'A synchronous call', correct: false, why: 'Synchronous calls are solid lines with a filled arrowhead.' },
        { text: 'A dependency', correct: false, why: 'In a class diagram a dashed open arrow is a dependency, but in a sequence diagram dashed arrows are returns.' },
      ],
    },
    {
      kind: 'single',
      id: 'seq-q3',
      prompt: 'Every call in a sequence diagram sits inside the previous one: Till calls CardTerminal, which calls Kitchen, which calls StockRoom. What does that staircase suggest?',
      options: [
        { text: 'Control is spread along the chain, and no single class owns the use case.', correct: true, why: 'Each class decides what happens next, so changing the order means editing several of them.' },
        { text: 'The code is multithreaded.', correct: false, why: 'Every arrow here is a synchronous call on one thread. The shape is about who calls whom.' },
        { text: 'The design is loosely coupled.', correct: false, why: 'Each class depends on the next one and on its role in the flow, which ties the chain together.' },
        { text: 'The diagram is drawn wrong.', correct: false, why: 'Staircases are legal. This one describes the chain design accurately.' },
      ],
    },
    {
      kind: 'multi',
      id: 'seq-q4',
      prompt: 'Which of these would you draw as asynchronous messages?',
      options: [
        { text: '`executor.submit(task)`, which returns a `Future` right away', correct: true, why: 'The task runs later on a pool thread, and the caller moves on.' },
        { text: '`thread.start()`', correct: true, why: 'start returns at once, and the new thread runs on its own.' },
        { text: '`inventory.reserve(drink)`, which returns true or false', correct: false, why: 'The caller waits for the answer, so it is synchronous.' },
        { text: '`thread.run()` called directly', correct: false, why: 'Calling run yourself executes it on the current thread, as an ordinary synchronous call.' },
      ],
    },
    {
      kind: 'single',
      id: 'seq-q5',
      prompt: 'What does an activation bar on a lifeline show?',
      options: [
        { text: 'When that object is handling a call, including time spent waiting on calls it made', correct: true, why: "OrderService's bar spans the whole use case, because it is busy until it returns." },
        { text: 'How long the object exists in memory', correct: false, why: 'That is the lifeline. An object can exist while it is idle.' },
        { text: 'That the object runs on its own thread', correct: false, why: 'Activation bars appear on single-threaded diagrams too. They mark busy time, not threads.' },
        { text: "The object's current state", correct: false, why: 'States belong in a state diagram, the next lesson.' },
      ],
    },
  ],
  takeaways: [
    'A sequence diagram shows one use case in time order: lifelines across the top, messages from top to bottom.',
    'A solid arrow with a filled head is a call the caller waits for, a dashed arrow is its return, and an open arrowhead is an asynchronous message.',
    'A fork, one coordinator calling each collaborator in turn, keeps the sequence in one readable method; a staircase spreads it across classes.',
  ],
  deeper: [
    {
      title: 'fragments: alt, opt and loop',
      blocks: [
        {
          kind: 'prose',
          md: 'UML draws branches and repeats with [[combined fragment|combined fragments]]. An `alt` box is split by dashed lines into guarded alternatives, such as `[in stock]` and `[sold out]`; an `opt` box holds a step that may be skipped; a `loop` box repeats its messages. Use them for the one alternative that matters, because more than a couple make a diagram hard to read.',
        },
      ],
    },
    {
      title: 'asynchronous messages in modern Java',
      blocks: [
        {
          kind: 'prose',
          md: '`CompletableFuture.runAsync` runs a task on an executor and returns at once, which is the code version of an open arrowhead. The returned future lets a caller wait later, or attach what to do when the work finishes.',
        },
        { kind: 'code', files: unitFiles(`${U}/deeper-async`, { order: ['TextSender.java', 'AsyncTexts.java'] }), runnable: false, caption: 'orderPlaced returns before the text is sent.' },
        {
          kind: 'callout',
          tone: 'javaNote',
          md: 'Java 21 adds virtual threads: `Executors.newVirtualThreadPerTaskExecutor()` gives every task its own cheap thread, which suits many slow messages such as texts. It needs Java 21, so in a Java 17 interview use a fixed thread pool instead.',
        },
      ],
    },
    {
      title: 'thread safety of asynchronous messages',
      blocks: [
        {
          kind: 'prose',
          md: 'An asynchronous message runs on another thread, so anything it reads or writes is shared state. Pass it [[immutable]] values, such as the customer name and the drink, rather than a live `Order` that the till may still change. The `TextOutbox` in the example is not [[thread-safe]]; a real one would use a `BlockingQueue` or an executor.',
        },
      ],
    },
    {
      title: 'variations: self-calls and object creation',
      blocks: [
        {
          kind: 'prose',
          md: 'A method that calls another method on the same object draws an arrow looping back to its own lifeline, with a second activation bar stacked on the first. Creating an object is a dashed arrow with an open head to the new participant, whose box sits lower on the page, where the object comes into existence.',
        },
      ],
    },
  ],
  flashcards: [
    { front: 'What is a lifeline?', back: 'The dashed vertical line under a participant: that object over time, with time flowing downward.' },
    { front: 'How are synchronous and asynchronous messages drawn?', back: 'Both are solid lines. Synchronous has a filled arrowhead and the caller waits; asynchronous has an open arrowhead and the caller moves on.' },
    { front: 'How is a return drawn?', back: 'A dashed arrow back to the caller, often labeled with the returned value.' },
    { front: 'What does an activation bar show?', back: 'When an object is busy handling a call, including while it waits on the calls it makes.' },
    { front: 'Staircase versus fork: what does each shape say?', back: 'Staircase: each class calls the next, so control is scattered. Fork: one coordinator calls each collaborator, so the sequence lives in one method.' },
    { front: 'How do you test the order of calls?', back: "Give every collaborator a fake that appends to one shared log, run the use case, and compare the log with the diagram's messages." },
    { front: 'What does asynchronous mean in Java code?', back: 'The work is handed off to a queue, an executor or another thread, and the call returns before the work is done.' },
  ],
  glossaryTerms: [
    'sequence-diagram',
    'use-case',
    'lifeline',
    'activation-bar',
    'synchronous-message',
    'asynchronous-message',
    'return-message',
    'combined-fragment',
    'test-double',
    'uml',
    'state-diagram',
    'immutable',
    'thread-safe',
  ],
  related: ['state-diagrams', 'uml-class-diagrams', 'responsibilities', 'service-layer', 'completable-future', 'testing-design'],
};

export default sequenceDiagramsLesson;
