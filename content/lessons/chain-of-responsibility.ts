import type { DecisionNode, PatternScenePreset, StandardLesson, UmlDiagram } from '../types';
import { countTouched, unitFile, unitFiles, unitOutput } from '../java';

const U = 'lessons/lesson-7-6-chain-of-responsibility';

const ACCEPT = { visibility: '+', name: 'accept', params: 'order: Order', returns: 'String' } as const;
const SOLD_OUT = { visibility: '-', name: 'soldOut', type: 'Set<String>', isFinal: true } as const;

/** The pain: two channels, each with its own run of if statements. */
const intakeDiagram: UmlDiagram = {
  classes: [
    { id: 'mobile', name: 'MobileIntake', kind: 'class', x: 2, y: 2, fields: [SOLD_OUT], methods: [ACCEPT] },
    { id: 'catering', name: 'CateringIntake', kind: 'class', x: 2, y: 16, fields: [SOLD_OUT], methods: [ACCEPT] },
    {
      id: 'order',
      name: 'Order',
      kind: 'record',
      x: 44,
      y: 9,
      fields: [
        { visibility: '-', name: 'number', type: 'int', isFinal: true },
        { visibility: '-', name: 'items', type: 'List<String>', isFinal: true },
      ],
      methods: [],
    },
  ],
  relations: [
    { id: 'r-mobile', from: 'mobile', to: 'order', kind: 'dependency', label: 'checks' },
    { id: 'r-catering', from: 'catering', to: 'order', kind: 'dependency', label: 'checks' },
  ],
};

/** The Chain of Responsibility structure: every handler holds the next one and may pass an order on. */
export const intakeChainDiagram: UmlDiagram = {
  classes: [
    {
      id: 'handler',
      name: 'OrderHandler',
      kind: 'abstract',
      x: 30,
      y: 2,
      fields: [{ visibility: '-', name: 'next', type: 'OrderHandler' }],
      methods: [
        { visibility: '+', name: 'then', params: 'next: OrderHandler', returns: 'OrderHandler' },
        { visibility: '+', name: 'handle', params: 'order: Order', returns: 'String', isAbstract: true },
        { visibility: '#', name: 'passOn', params: 'order: Order', returns: 'String' },
      ],
    },
    { id: 'size', name: 'SizeLimit', kind: 'class', x: 4, y: 24, fields: [{ visibility: '-', name: 'maxItems', type: 'int', isFinal: true }], methods: [] },
    { id: 'stock', name: 'StockCheck', kind: 'class', x: 30, y: 24, fields: [SOLD_OUT], methods: [] },
    { id: 'kitchen', name: 'Kitchen', kind: 'class', x: 62, y: 24, fields: [], methods: [] },
  ],
  relations: [
    { id: 'r-size', from: 'size', to: 'handler', kind: 'inheritance' },
    { id: 'r-stock', from: 'stock', to: 'handler', kind: 'inheritance' },
    { id: 'r-kitchen', from: 'kitchen', to: 'handler', kind: 'inheritance' },
  ],
  stages: [
    { caption: 'OrderHandler keeps a link to the next handler and can pass an order along it.', add: ['handler'], focus: ['handler'] },
    { caption: 'Each rule becomes a handler: it answers for the order, or passes it on.', add: ['size', 'stock', 'r-size', 'r-stock'], focus: ['size', 'stock'] },
    { caption: 'Kitchen ends the chain. It takes every order that reaches it.', add: ['kitchen', 'r-kitchen'], focus: ['kitchen'] },
  ],
};

/** Step 4: three orders travel the app's chain, then a new rule is linked in. */
export const intakeChainScene: PatternScenePreset = {
  title: 'Three orders, one chain',
  nodes: [
    { id: 'order', kind: 'item', label: 'order #12', lines: ['latte, muffin'], x: 2, y: 5 },
    { id: 'size', label: 'size : SizeLimit', lines: ['maxItems: 6'], x: 34, y: 4 },
    { id: 'stock', label: 'stock : StockCheck', lines: ['soldOut: croissant'], x: 34, y: 15 },
    { id: 'kitchen', label: 'kitchen : Kitchen', x: 34, y: 26 },
    { id: 'per', label: 'perItem : PerItemLimit', lines: ['maxPerItem: 4'], x: 34, y: 15 },
  ],
  links: [
    { id: 'l-size-stock', from: 'size', to: 'stock', label: 'next' },
    { id: 'l-stock-kitchen', from: 'stock', to: 'kitchen', label: 'next' },
    { id: 'l-size-per', from: 'size', to: 'per', label: 'next' },
    { id: 'l-per-stock', from: 'per', to: 'stock', label: 'next' },
  ],
  steps: [
    {
      caption: 'The app’s chain is three handlers, each holding a reference to the next. Whoever sends an order knows only the first one.',
      code: 'OrderHandler mobile = IntakeChains.mobile(soldOut);',
      focus: ['size', 'stock', 'kitchen'],
    },
    {
      caption: 'Order 12 enters at the head. It has two items, so SizeLimit passes it on, and nothing in it is sold out, so StockCheck passes it on too.',
      code: 'mobile.handle(new Order(12, List.of("latte", "muffin")));',
      add: ['order'],
      signals: [{ path: ['order', 'size', 'stock', 'kitchen'], label: 'handle(#12)' }],
    },
    {
      caption: 'Kitchen ends the chain and takes every order that reaches it. The answer travels back through each handler to the sender.',
      code: 'return "#" + order.number() + " sent to the kitchen";',
      signals: [{ path: ['kitchen', 'stock', 'size', 'order'], label: 'queued', back: true }],
      badges: { kitchen: 'takes #12' },
    },
    {
      caption: 'Order 13 asks for a croissant, which is sold out. SizeLimit passes it on, and StockCheck answers without calling the next handler.',
      code: 'mobile.handle(new Order(13, List.of("latte", "croissant")));',
      update: { order: { label: 'order #13', lines: ['latte, croissant'] } },
      signals: [
        { path: ['order', 'size', 'stock'], label: 'handle(#13)' },
        { path: ['stock', 'size', 'order'], label: 'rejected', back: true, wave: 1 },
      ],
      badges: { stock: 'croissant is sold out' },
    },
    {
      caption: 'Order 14 has eight espressos. SizeLimit answers at the head of the chain, so the stock check never runs.',
      code: 'mobile.handle(new Order(14, nCopies(8, "espresso")));',
      update: { order: { label: 'order #14', lines: ['8 espressos'] } },
      signals: [
        { path: ['order', 'size'], label: 'handle(#14)' },
        { path: ['size', 'order'], label: 'rejected', back: true, wave: 1 },
      ],
      badges: { size: 'more than 6 items' },
    },
    {
      caption: 'A new rule arrives: at most four of any one item. It becomes one new handler, linked in after SizeLimit.',
      code: 'head.then(new PerItemLimit(4)).then(new StockCheck(soldOut))',
      add: ['per', 'l-size-per', 'l-per-stock'],
      remove: ['l-size-stock'],
      update: { stock: { y: 26 }, kitchen: { y: 37 } },
      focus: ['per'],
    },
    {
      caption: 'Order 15 has five muffins. SizeLimit passes it on, and the new handler answers before the stock check.',
      code: 'mobile.handle(new Order(15, nCopies(5, "muffin")));',
      update: { order: { label: 'order #15', lines: ['5 muffins'] } },
      signals: [
        { path: ['order', 'size', 'per'], label: 'handle(#15)' },
        { path: ['per', 'size', 'order'], label: 'rejected', back: true, wave: 1 },
      ],
      badges: { per: '5 muffins: too many' },
    },
    {
      caption: 'SizeLimit and StockCheck were not edited; only the links changed, in IntakeChains. The sender still talks to the head and never learns who answered.',
      code: 'return head;',
      focus: ['l-size-per', 'l-per-stock'],
      badges: { size: 'unchanged', stock: 'unchanged' },
    },
  ],
};

/** Step 5: which shape of chain the problem needs. */
const chainShapes: DecisionNode = {
  id: 'one',
  question: 'Does exactly one handler answer each request?',
  options: [
    {
      label: 'Yes',
      next: {
        id: 'classic',
        recommendation: 'Classic chain',
        reason: 'Each handler answers or passes on, and the first one able to answer stops the chain, as in approvals by amount or a support ladder.',
      },
    },
    {
      label: 'No',
      next: {
        id: 'share',
        question: 'What does each handler do?',
        options: [
          {
            label: 'Its own concern',
            next: {
              id: 'middleware',
              recommendation: 'Middleware',
              reason: 'Each handler does one job, such as logging or a check, then passes the request on or stops it, the way servlet filters work.',
            },
          },
          {
            label: 'A share of the work',
            next: {
              id: 'dispenser',
              recommendation: 'Dispenser chain',
              reason: 'Each handler takes what it can, like a till paying out quarters before dimes, and passes the rest along.',
            },
          },
        ],
      },
    },
  ],
};

const CHAIN_ORDER = ['OrderHandler.java', 'SizeLimit.java', 'PerItemLimit.java', 'StockCheck.java', 'Kitchen.java', 'IntakeChains.java', 'Order.java', 'IntakeTest.java', 'PerItemLimitTest.java', 'Main.java'];
const IF_ORDER = ['MobileIntake.java', 'CateringIntake.java', 'Order.java', 'IntakeTest.java', 'Main.java'];

const before = unitFiles(`${U}/before`, { order: IF_ORDER });
const beforeChanged = unitFiles(`${U}/before-changed`, { order: IF_ORDER });
const after = unitFiles(`${U}/after`, { order: CHAIN_ORDER });
const afterChanged = unitFiles(`${U}/after-changed`, { order: CHAIN_ORDER });

export const chainOfResponsibilityLesson: StandardLesson = {
  id: 'chain-of-responsibility',
  module: 'm7',
  order: 6,
  number: '7.6',
  title: 'Chain of Responsibility, or passing a request along until someone takes it',
  idea: 'Chain of Responsibility puts each rule in its own handler and links the handlers in a line; a request travels along until one of them answers, so the sender never has to know which.',
  minutes: 12,
  prerequisites: ['abstract-vs-interface', 'ocp', 'composition-over-inheritance'],
  outcomes: [
    'Turn a growing run of if-checks into handlers that each answer a request or pass it on.',
    'Build, extend and reorder a chain in Java, and decide what happens when no handler answers.',
    'Tell the classic chain, middleware and a dispenser chain apart, and say when each fits in an interview.',
  ],
  analogy: {
    title: 'Up the support ladder',
    body: 'When you call a help line, the first agent tries to fix your problem. If it is beyond them, they pass you to a supervisor, and the supervisor can pass you to a manager. You dial one number and never choose who answers; the problem climbs until someone can solve it.\n\nEach person knows only who comes next, not the whole ladder. The company can add a level without changing the number you call.',
  },
  pain: {
    story:
      'Daily Grind takes orders from its mobile app and from the catering desk. Before an order reaches the kitchen it is checked: the app caps an order at six items, and both channels refuse anything sold out. Each channel has its own `accept` method with its own copy of those checks, written as a run of `if` statements.',
    code: unitFiles(`${U}/pain`, { order: IF_ORDER }),
    changeRequest: '"Allow at most four of any one item per order, on every channel, so one order can’t empty the pastry case."',
    hurts: [
      'The new rule is another loop pasted into `MobileIntake.accept` and again into `CateringIntake.accept`, and both methods grow with every rule.',
      'The stock check already exists twice. A fix to one copy will not reach the other.',
      'No rule can be reused, reordered or tested alone: each one lives inside a channel’s method, between the rules before and after it.',
    ],
  },
  steps: [
    {
      title: 'Spot the rules piling up',
      md: 'Each channel’s `accept` runs its checks in order and returns at the first one that fails. That is already a chain; it is just written as `if` statements inside one method, and copied for each channel. Every new rule makes each method longer.',
      diagram: { kind: 'uml', diagram: intakeDiagram, caption: 'Two channels, each with its own copy of the same checks.', title: 'Two intake classes with copied checks' },
    },
    {
      title: 'Give each rule its own handler',
      md: 'Make each check a class with one job: a [[handler]]. `OrderHandler` is an [[abstract class]] that holds the `next` handler, and every handler’s `handle` either answers for the order or calls `passOn` to hand it on. In the Unified Modeling Language (UML) diagram, `next` is a field whose type is the class itself: each handler points at another handler.',
      diagram: { kind: 'uml', diagram: intakeChainDiagram, stage: 1, caption: 'OrderHandler plays the handler role; SizeLimit and StockCheck are concrete handlers.', title: 'OrderHandler and two concrete handlers' },
    },
    {
      title: 'Link the handlers into a chain',
      md: '`then` links one handler to the next, and `IntakeChains` builds each channel’s chain in one place: size limit, stock check and kitchen for the app, and no size limit for catering. `Kitchen` ends the chain and takes every order that reaches it. The sender calls the head of the chain and never learns which handler answered.',
      diagram: {
        kind: 'umlCode',
        diagram: intakeChainDiagram,
        files: unitFiles(`${U}/example`, { only: ['OrderHandler.java', 'SizeLimit.java', 'StockCheck.java', 'Kitchen.java', 'IntakeChains.java'] }),
        caption: 'The handlers beside their code. IntakeChains is the client that links them.',
        title: 'The intake chain and its code',
      },
      callout: {
        tone: 'intuition',
        md: 'The chain is the old `if` statements turned inside out: each `if` became a class, and "otherwise, check the next rule" became `passOn`.',
      },
    },
    {
      title: 'Watch an order travel the chain',
      md: 'Send three orders through the app’s chain. One goes all the way to the kitchen, one stops at the stock check, and one never gets past the size limit. Then a new rule is linked in, and none of the other handlers change.',
      diagram: { kind: 'visualizer', id: 'chain-pass', preset: intakeChainScene, caption: 'Each order travels along the chain until one handler answers.' },
    },
    {
      title: 'Three shapes of chain',
      md: 'In the classic [[Chain of Responsibility pattern]], exactly one handler answers, like the support ladder. In [[middleware]], every handler does its own job, such as logging or a check, and then passes the request on or stops it. In a dispenser chain, like a till making change, each handler takes its share and passes the rest along.',
      diagram: { kind: 'decision', title: 'Which shape of chain?', tree: chainShapes, caption: 'Answer each question; the path ends in the shape of chain and the reason for it.' },
    },
  ],
  example: {
    intro: 'An abstract handler, two checks, the kitchen at the end, the class that links the chains, and a driver. Turn on line notes for the reasoning behind each choice.',
    files: unitFiles(`${U}/example`, { order: CHAIN_ORDER }),
    mainClass: 'dailygrind.intake.Main',
    lineNotes: {
      'dailygrind/intake/OrderHandler.java:6': 'The handler role: an abstract class, so linking and passing on are written once for every handler.',
      'dailygrind/intake/OrderHandler.java:7': 'The link to the next handler. A handler knows only the next one, never the whole chain.',
      'dailygrind/intake/OrderHandler.java:12': 'Returning the argument lets a chain be linked in one readable line: a.then(b).then(c).',
      'dailygrind/intake/OrderHandler.java:16': 'Every handler answers this one question; how it answers is its own business.',
      'dailygrind/intake/OrderHandler.java:21': 'The end of the chain is decided here: an order nobody takes is rejected, never silently dropped.',
      'dailygrind/intake/SizeLimit.java:14': 'This handler answers, so the chain stops here and the later handlers never see the order.',
      'dailygrind/intake/SizeLimit.java:16': 'Not this handler’s business: pass the order on without knowing who comes next.',
      'dailygrind/intake/StockCheck.java:10': 'Each handler holds only the data its own rule needs. Set.copyOf keeps outside changes out.',
      'dailygrind/intake/Kitchen.java:7': 'The terminal handler never passes on: any order that gets this far is accepted.',
      'dailygrind/intake/IntakeChains.java:13': 'The app’s whole chain in one line. Adding or reordering a rule happens here and nowhere else.',
      'dailygrind/intake/IntakeChains.java:18': 'Catering reuses the same handler classes, just without the size limit.',
      'dailygrind/intake/Main.java:11': 'The sender holds only the head of the chain and never learns which handler answered.',
    },
    output: unitOutput(`${U}/example`),
  },
  beforeAfter: {
    intro: 'Here are both channels written both ways, each with its tests: a run of `if` statements per channel, and handlers linked into chains. Then the same change request lands on each.',
    changeRequest: '"Allow at most four of any one item per order, on every channel, so one order can’t empty the pastry case."',
    before,
    beforeChanged,
    after,
    afterChanged,
    filesTouched: { before: countTouched(before, beforeChanged), after: countTouched(after, afterChanged) },
    summary:
      'Before, the per-item limit is pasted into `MobileIntake` and `CateringIntake`, and their shared test changes too. After, it is one new handler with its own test, and the only existing file that changes is `IntakeChains`, where both chains link it in.',
  },
  exerciseId: 'chain-of-responsibility-expense-approval',
  visualizerIds: ['chain-pass'],
  tryIt:
    'Daily Grind’s expenses need approval by amount: the shift lead up to $50, the store manager up to $500, the regional manager up to $5,000, and nobody above that. Write the three approvers as handlers on the `Approver` base class and link them in `ApprovalChain`; equipment always skips the shift lead. The animation sends three orders down the intake chain and links in a new rule.',
  whenToUse: {
    useWhen: [
      'Several rules or objects may deal with a request, and the sender should not choose between them.',
      'The set of handlers, or their order, changes per channel, per customer or over time.',
      'Each check should be written, tested and reused on its own, such as validation steps or middleware.',
    ],
    avoidWhen: [
      'There are two fixed checks that will never change. A couple of `if` statements are clearer.',
      'Every request must reach one specific receiver. Call it directly.',
      'You need every handler’s answer, not the first one. Loop over a list of rules, or use Observer to tell them all.',
    ],
    costs: [
      'A request can fall off the end with nobody handling it, so you must decide what the end of the chain does.',
      'Following one request means stepping through several classes, and a long chain is slow to debug.',
      'The order of the handlers becomes data: link them wrongly and the behavior changes with no compile error.',
    ],
    alternatives: [
      'A plain run of `if` statements, for a few rules that never change.',
      'A `List` of rule objects in a loop, when every rule runs and the results are combined.',
      'A `Map` from request type to handler, when the type alone picks the receiver.',
    ],
    comparison: {
      caption: 'Four ways to run a set of checks, compared on the work a new rule causes.',
      columns: ['Approach', 'Adding a rule', 'Reordering rules', 'Fits'],
      rows: [
        ['If statements in one method', 'Edit the method, in every channel that needs the rule', 'Move code around inside it', 'Two or three fixed rules'],
        ['Chain of Responsibility', 'One new handler, linked in where the chain is built', 'Change the links, nowhere else', 'Rules that vary per channel or keep growing'],
        ['List of rules in a loop', 'Add an object to the list', 'Reorder the list', 'Every rule runs and the results combine'],
        ['Map from type to handler', 'One new entry', 'Not needed: there is no order', 'The request type alone picks the handler'],
      ],
    },
  },
  inTheJdk: [
    {
      api: '`ClassLoader.loadClass`',
      explanation:
        'In the Java Development Kit (JDK), a class loader first hands the request to its parent loader, and looks for the class itself only when the parent cannot find it. Each loader knows only its parent, so the request climbs a chain of loaders.',
    },
    {
      api: '`java.util.logging.Logger`',
      explanation:
        'A logger publishes a record to its own handlers and then, unless `setUseParentHandlers(false)` was called, to its parent logger’s handlers, up to the root logger. Every logger on the way gets a turn, a middleware-style chain.',
    },
    {
      api: '`Thread.UncaughtExceptionHandler`',
      explanation:
        'An uncaught exception goes to the thread’s own handler if it has one. Otherwise its `ThreadGroup` gets it, which passes it to its parent group and finally to the default handler.',
    },
  ],
  interview: {
    whenToMention:
      'When a request may be handled by one of several objects and the sender should not decide which: approvals by amount, a logger with levels, request middleware, cash dispensing in an automated teller machine (ATM), or a cache with several levels. Draw the chain as boxes with arrows, and say what happens at the end of it.',
    sayItLikeThis: [
      'Each approval level is a handler that either approves the expense or passes it up, so a new level is one class and one link, and the caller only talks to the first handler.',
      'The chain is built in one place, so each channel can pick its own handlers and their order.',
      'If nobody handles the request, the end of the chain rejects it explicitly, so nothing falls through silently.',
    ],
    followUps: [
      {
        q: 'What happens if no handler takes the request?',
        a: 'Decide it on purpose. Either the last link is a terminal handler that always answers, like `Kitchen`, or `passOn` rejects the request at the end of the chain. Never let a request vanish silently.',
      },
      {
        q: 'How is Chain of Responsibility different from Decorator?',
        a: 'A decorator always calls the object it wraps and adds behavior around it. A handler in a chain may answer and never call the next one. Middleware sits in between: each piece does its part and usually passes on.',
      },
      {
        q: 'How would you make the chain configurable?',
        a: 'Build it from a list: read the handler names from configuration, create each one, and link them in order. No handler changes, because none of them knows which handler comes next until it is linked.',
      },
    ],
    redFlags: [
      'A handler that creates the next concrete handler itself, such as `new StockCheck()` inside `SizeLimit`.',
      'A chain whose end silently returns null or drops the request.',
      'A chain where every handler must run; that is a list of rules.',
      'Handlers that only work in one particular order without saying so.',
    ],
  },
  mistakes: [
    'Hard-coding the next handler inside a handler. Link handlers where the chain is built, so they can be reordered and reused.',
    'Forgetting the end of the chain. Decide what happens when nobody answers: a terminal handler, or an explicit rejection.',
    'Forgetting to call `passOn`, so a handler that should only check quietly swallows every request.',
    'Linking handlers in the wrong order. The order is behavior, so test the whole chain as well as each handler.',
  ],
  quiz: [
    {
      kind: 'predictOutput',
      id: 'cor-q1',
      prompt: 'Each coin slot pays out as many of its coins as fit and passes the rest on. What does the program print?',
      snippetId: 'chain-of-responsibility-change',
      distractors: [
        '25c x2, 10c x1, 5c x1\n25c x2, 10c x1, 5c x1',
        '25c x2, 10c x1, 5c x1\n10c x6',
        '25c x2, 10c x1, 5c x1\n10c x6, 25c x0, 5c x1',
      ],
      distractorWhy: [
        'The chain does not sort itself. Each slot takes its coins in the order the chain was linked, so the dime slot goes first in the second chain.',
        'In a dispenser chain every slot gets the remainder, not only the first one that acts. After six dimes, 5 cents are left, and the nickel slot takes them.',
        'A slot that pays out no coins adds nothing to the output, because of the `coins > 0` check.',
      ],
      why: 'Each slot takes what fits and passes the rest on. The first chain pays 50 + 10 + 5; the second starts with dimes, so six of them take 60 cents and the nickel slot takes the last 5.',
    },
    {
      kind: 'single',
      id: 'cor-q2',
      prompt: 'Which of these is a Chain of Responsibility?',
      options: [
        {
          text: 'An expense goes to the shift lead, who approves it or passes it to the store manager, who approves it or passes it on',
          correct: true,
          why: 'Each handler answers or passes the request along, and the sender only talks to the first one.',
        },
        { text: 'A logger that formats a message and writes it to a file', correct: false, why: 'One object does one job, and nothing is passed along.' },
        { text: 'A coffee wrapped in a milk decorator wrapped in a syrup decorator', correct: false, why: 'A decorator always calls the object it wraps; a handler may stop the request.' },
        { text: 'An order that tells all its listeners when its status changes', correct: false, why: 'That is Observer: everyone hears the event, and no one passes it on.' },
      ],
    },
    {
      kind: 'single',
      id: 'cor-q3',
      prompt: 'After the refactor, a new rule arrives. What is the smallest correct change?',
      options: [
        { text: 'Write a new handler class and link it in `IntakeChains`', correct: true, why: 'The rule is new code, and the only existing edit is where the chains are built.' },
        { text: 'Add an `if` for the rule to `SizeLimit.handle`', correct: false, why: 'That mixes two rules in one handler and starts the long method again.' },
        { text: 'Make `StockCheck` create the new handler as its next', correct: false, why: 'Then StockCheck names a concrete handler, and the chain can no longer be reordered or reused.' },
        { text: 'Add a method for the rule to `OrderHandler`', correct: false, why: 'Every handler would inherit a rule that belongs to just one of them.' },
      ],
    },
    {
      kind: 'single',
      id: 'cor-q4',
      prompt: 'How is a handler in a chain different from a decorator?',
      options: [
        {
          text: 'A handler may answer and never call the next one; a decorator always calls the object it wraps',
          correct: true,
          why: 'Their class diagrams look alike. The difference is whether the request can stop partway.',
        },
        { text: 'A handler must be an interface, and a decorator must be an abstract class', correct: false, why: 'Either can be built with either; the difference is in what they do with a request.' },
        { text: 'Only decorators can be linked at run time', correct: false, why: 'Chains are linked at run time too, as `IntakeChains` shows.' },
        { text: 'They are two names for the same pattern', correct: false, why: 'The structure is similar, but the intent differs: answer or pass on, versus always wrap and add.' },
      ],
    },
    {
      kind: 'spotLines',
      id: 'cor-q5',
      prompt: 'Click the three lines of the stock check in `MobileIntake` that `CateringIntake` repeats word for word.',
      file: unitFile(`${U}/pain`, 'MobileIntake.java'),
      answerLines: [19, 20, 21],
      why: {
        19: 'The loop over the items is copied into CateringIntake.',
        20: 'The sold-out test is copied too, so a fix in one channel will not reach the other.',
        21: 'Even the rejection message is duplicated; change its wording and you must find every copy.',
      },
    },
  ],
  takeaways: [
    'Chain of Responsibility gives each rule its own handler; a request travels along the chain until one handler answers.',
    'Link the handlers where the chain is built, never inside a handler, so the chain can be extended and reordered.',
    'Decide what the end of the chain does, so no request is silently dropped.',
  ],
  deeper: [
    {
      title: 'what happens at the end of the chain',
      blocks: [
        {
          kind: 'prose',
          md: 'A classic chain has a known weak spot: a request nobody handles. Give the chain an explicit end, either a terminal handler such as `Kitchen` that always answers, or a `passOn` that rejects when there is no next handler, as `OrderHandler` does. Returning `null` or doing nothing moves the problem to whoever reads the result.',
        },
      ],
    },
    {
      title: 'middleware and filter chains',
      blocks: [
        {
          kind: 'prose',
          md: 'Web frameworks use the middleware shape. In the Jakarta Servlet library, each `Filter` gets the request and a `FilterChain`, does its own job, and calls `chain.doFilter(...)` to continue or returns early to stop. There the chain object walks a list of filters, so the filters themselves hold no `next` field and can be shared freely.',
        },
      ],
    },
    {
      title: 'links, immutability and thread safety',
      blocks: [
        {
          kind: 'prose',
          md: 'The `next` field is set while the chain is built and never again. Build the chain in one thread before you share it, and keep the handlers free of other mutable state, and one chain can then serve every order at once. To make the links truly [[immutable]], pass `next` into each constructor instead, at the cost of building the chain from its end backwards.',
        },
      ],
    },
    {
      title: 'the modern-Java form: rules as functions',
      blocks: [
        {
          kind: 'prose',
          md: 'Since Java 8, a simple chain can be a `List` of [[lambda|lambdas]], each returning an [[Optional]] answer. Because a [[stream]] is lazy, `findFirst` stops at the first rule that answers, which is exactly the short-circuit of a chain. It suits short rules; handler classes win once a rule needs a name, data and tests of its own.',
        },
        {
          kind: 'code',
          files: unitFiles(`${U}/deeper-functions`, { only: ['Rules.java', 'Main.java'] }),
          runnable: false,
          output: unitOutput(`${U}/deeper-functions`),
          caption: 'The app’s two checks as functions in a list.',
        },
        {
          kind: 'callout',
          tone: 'simplification',
          md: 'Each handler here returns a plain string, so the outcome is easy to print. Real intake code would return a result type with a status and a reason, and would record which handler answered.',
        },
      ],
    },
  ],
  flashcards: [
    { front: 'What problem does Chain of Responsibility solve?', back: 'A request that one of several handlers may deal with, without the sender choosing which. Each handler answers or passes it on.' },
    { front: 'Where should the chain be linked?', back: 'In one place that builds it, never inside a handler, so handlers can be reordered and reused.' },
    { front: 'What must you decide about the end of a chain?', back: 'What happens when nobody answers: a terminal handler or an explicit rejection, never silence.' },
    { front: 'Chain handler versus decorator?', back: 'A handler may answer and stop the request; a decorator always calls the object it wraps.' },
    { front: 'What is middleware?', back: 'Handlers in a pipeline that each do one job, such as logging or a check, then pass the request on or stop it.' },
    { front: 'Name a chain in the JDK.', back: 'ClassLoader delegation: each loader asks its parent first and searches for the class itself only if the parent fails.' },
    { front: 'How does a dispenser chain differ from the classic one?', back: 'Each handler takes its share and passes the rest on, instead of one handler answering the whole request.' },
  ],
  glossaryTerms: [
    'chain-of-responsibility',
    'handler',
    'middleware',
    'abstract-class',
    'delegation',
    'open-closed-principle',
    'single-responsibility-principle',
    'coupling',
    'immutable',
    'thread-safe',
    'lambda',
    'optional',
    'stream',
    'record',
  ],
  related: ['decorator', 'command', 'template-method', 'ocp', 'strategy', 'observer'],
};

export default chainOfResponsibilityLesson;
