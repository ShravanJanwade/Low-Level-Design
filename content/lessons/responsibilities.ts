import type { SequenceSpec, StandardLesson, UmlDiagram } from '../types';
import { countTouched, unitFile, unitFiles, unitOutput } from '../java';

const U = 'lessons/lesson-2-2-responsibilities';

/** The pain: OrderManager does the work, Order and OrderLine only hold data. */
const managerDiagram: UmlDiagram = {
  classes: [
    {
      id: 'manager',
      name: 'OrderManager',
      kind: 'class',
      x: 2,
      y: 2,
      fields: [],
      methods: [
        { visibility: '+', name: 'addLine', params: 'order: Order, item: MenuItem, size: Size', returns: 'void' },
        { visibility: '+', name: 'lineTotal', params: 'line: OrderLine', returns: 'long' },
        { visibility: '+', name: 'orderTotal', params: 'order: Order', returns: 'long' },
      ],
    },
    {
      id: 'order',
      name: 'Order',
      kind: 'class',
      x: 2,
      y: 26,
      fields: [
        { visibility: '-', name: 'customer', type: 'String', isFinal: true },
        { visibility: '-', name: 'lines', type: 'List<OrderLine>', isFinal: true },
      ],
      methods: [
        { visibility: '+', name: 'getCustomer', params: '', returns: 'String' },
        { visibility: '+', name: 'getLines', params: '', returns: 'List<OrderLine>' },
      ],
    },
    {
      id: 'line',
      name: 'OrderLine',
      kind: 'class',
      x: 46,
      y: 26,
      fields: [
        { visibility: '-', name: 'item', type: 'MenuItem' },
        { visibility: '-', name: 'size', type: 'Size' },
      ],
      methods: [
        { visibility: '+', name: 'getItem', params: '', returns: 'MenuItem' },
        { visibility: '+', name: 'setItem', params: 'item: MenuItem', returns: 'void' },
        { visibility: '+', name: 'getSize', params: '', returns: 'Size' },
        { visibility: '+', name: 'setSize', params: 'size: Size', returns: 'void' },
      ],
    },
  ],
  relations: [
    { id: 'd-order', from: 'manager', to: 'order', kind: 'dependency' },
    { id: 'd-line', from: 'manager', to: 'line', kind: 'dependency' },
    { id: 'a-lines', from: 'order', to: 'line', kind: 'association', navigable: true, label: 'lines', toMultiplicity: '*' },
  ],
};

/** The improved design: each behavior lives with the data it needs, and Till only delegates. */
export const ownedDiagram: UmlDiagram = {
  classes: [
    {
      id: 'till',
      name: 'Till',
      kind: 'class',
      x: 2,
      y: 2,
      fields: [{ visibility: '-', name: 'menu', type: 'Menu', isFinal: true }],
      methods: [
        { visibility: '+', name: 'startOrder', params: 'customer: String', returns: 'Order' },
        { visibility: '+', name: 'addDrink', params: 'order: Order, drinkName: String, size: Size', returns: 'void' },
        { visibility: '+', name: 'checkout', params: 'order: Order', returns: 'String' },
      ],
    },
    {
      id: 'menu',
      name: 'Menu',
      kind: 'class',
      x: 2,
      y: 28,
      fields: [{ visibility: '-', name: 'byName', type: 'Map<String, MenuItem>', isFinal: true }],
      methods: [{ visibility: '+', name: 'find', params: 'name: String', returns: 'Optional<MenuItem>' }],
    },
    {
      id: 'order',
      name: 'Order',
      kind: 'class',
      x: 52,
      y: 28,
      fields: [
        { visibility: '-', name: 'customer', type: 'String', isFinal: true },
        { visibility: '-', name: 'lines', type: 'List<OrderLine>', isFinal: true },
      ],
      methods: [
        { visibility: '+', name: 'add', params: 'item: MenuItem, size: Size', returns: 'void' },
        { visibility: '+', name: 'totalCents', params: '', returns: 'long' },
        { visibility: '+', name: 'lines', params: '', returns: 'List<OrderLine>' },
      ],
    },
    {
      id: 'line',
      name: 'OrderLine',
      kind: 'record',
      x: 52,
      y: 56,
      fields: [
        { visibility: '-', name: 'item', type: 'MenuItem', isFinal: true },
        { visibility: '-', name: 'size', type: 'Size', isFinal: true },
      ],
      methods: [{ visibility: '+', name: 'priceCents', params: '', returns: 'long' }],
    },
    {
      id: 'item',
      name: 'MenuItem',
      kind: 'record',
      x: 14,
      y: 58,
      fields: [
        { visibility: '-', name: 'name', type: 'String', isFinal: true },
        { visibility: '-', name: 'basePriceCents', type: 'long', isFinal: true },
      ],
      methods: [],
    },
    {
      id: 'size',
      name: 'Size',
      kind: 'enum',
      x: 52,
      y: 80,
      constants: ['SMALL', 'MEDIUM', 'LARGE'],
      fields: [{ visibility: '-', name: 'extraCents', type: 'long', isFinal: true }],
      methods: [{ visibility: '+', name: 'extraCents', params: '', returns: 'long' }],
    },
  ],
  relations: [
    { id: 'a-item', from: 'line', to: 'item', kind: 'association', navigable: true, label: 'item', toMultiplicity: '1' },
    { id: 'a-size', from: 'line', to: 'size', kind: 'association', navigable: true, label: 'size', toMultiplicity: '1' },
    { id: 'c-lines', from: 'order', to: 'line', kind: 'composition', label: 'lines', toMultiplicity: '*' },
    { id: 'a-menu', from: 'till', to: 'menu', kind: 'association', navigable: true, label: 'menu', toMultiplicity: '1' },
    { id: 'd-order', from: 'till', to: 'order', kind: 'dependency' },
  ],
  stages: [
    { caption: 'Information expert: OrderLine has the item and the size, so it prices itself.', add: ['line', 'item', 'size', 'a-item', 'a-size'], focus: ['line'] },
    { caption: 'Order holds its lines, so it totals them and, as their creator, makes them.', add: ['order', 'c-lines'], focus: ['order'] },
    { caption: 'Till, the controller, receives requests and delegates to Menu and Order.', add: ['till', 'menu', 'a-menu', 'd-order'], focus: ['till'] },
  ],
};

/** Adding a drink and checking out: every step goes to the class that owns the data. */
export const ringUpSequence: SequenceSpec = {
  participants: [
    { id: 'main', label: 'main: Main' },
    { id: 'till', label: 'till: Till' },
    { id: 'menu', label: 'menu: Menu' },
    { id: 'order', label: 'order: Order' },
    { id: 'line', label: 'line: OrderLine' },
  ],
  messages: [
    { from: 'main', to: 'till', label: 'addDrink(order, "latte", MEDIUM)', kind: 'sync', caption: 'The till screen sends a system request. Till, the controller, receives it.' },
    { from: 'till', to: 'menu', label: 'find("latte")', kind: 'sync', caption: 'Menu holds the items, so it is the expert at finding one.' },
    { from: 'menu', to: 'till', label: 'Optional[latte]', kind: 'return', caption: 'Menu answers with the item, or an empty Optional for a drink it does not sell.' },
    { from: 'till', to: 'order', label: 'add(latte, MEDIUM)', kind: 'sync', caption: 'Till does not build the line itself. It tells the order to add the drink.' },
    { from: 'order', to: 'line', label: 'new OrderLine(latte, MEDIUM)', kind: 'create', caption: 'Creator: Order contains its lines, so Order makes them. No half-built line can sneak in.' },
    { from: 'main', to: 'till', label: 'checkout(order)', kind: 'sync', caption: 'Later, the screen asks for the bill.' },
    { from: 'till', to: 'order', label: 'totalCents()', kind: 'sync', caption: 'Information expert: Order has the lines, so it adds them up.' },
    { from: 'order', to: 'line', label: 'priceCents()', kind: 'sync', caption: 'Each line has its item and size, so it prices itself.' },
    { from: 'line', to: 'order', label: '430', kind: 'return', caption: '380 for the latte plus 50 for medium.' },
    { from: 'order', to: 'till', label: '430', kind: 'return', caption: 'With one line, the total is 430.' },
    { from: 'till', to: 'main', label: '"Ana pays 430 cents"', kind: 'return', caption: 'Till formats the answer for the screen. It holds no pricing rule of its own.' },
  ],
};

const TILL_ORDER = ['Till.java', 'Menu.java', 'Order.java', 'OrderLine.java', 'OrderManager.java', 'ReceiptPrinter.java', 'MenuItem.java', 'Size.java', 'Main.java', 'OrderTest.java'];

const before = unitFiles(`${U}/before`, { order: TILL_ORDER });
const beforeChanged = unitFiles(`${U}/before-changed`, { order: TILL_ORDER });
const after = unitFiles(`${U}/after`, { order: TILL_ORDER });
const afterChanged = unitFiles(`${U}/after-changed`, { order: TILL_ORDER });

export const responsibilitiesLesson: StandardLesson = {
  id: 'responsibilities',
  module: 'm2',
  order: 2,
  number: '2.2',
  title: 'Assigning responsibilities',
  idea: 'Give each behavior to the class that has the information it needs, let the class that holds objects create them, and send system requests through a controller that delegates.',
  minutes: 13,
  prerequisites: ['requirements-to-objects', 'encapsulation'],
  outcomes: [
    'Decide which class should own a behavior, using information expert, creator and controller.',
    'Spot misplaced methods and move them to the class that owns the data.',
    'Sketch a design on Class-Responsibility-Collaborator (CRC) cards before writing code.',
  ],
  analogy: {
    title: 'The chef cooks, the waiter takes orders',
    body: 'In a restaurant, the waiter takes your order, the chef cooks, and the cashier takes payment. Nobody asks the waiter to cook, because the waiter has neither the kitchen nor the ingredients. Each job goes to whoever has what the job needs. Classes work the same way: a behavior belongs to the class that holds the data it uses.',
  },
  pain: {
    story:
      "Daily Grind's till code has an `OrderManager` that does everything: it builds lines, prices them and totals orders. `Order` and `OrderLine` only hold data, with a getter and a setter for every field. It works, and the till prints the right total.",
    code: unitFiles(`${U}/pain`, { order: TILL_ORDER }),
    changeRequest: '"Orders of five drinks or more get 10% off."',
    hurts: [
      'The discount goes into `OrderManager.orderTotal`, next to every other order rule, and any class that needs a total, such as a receipt printer, must ask the manager or repeat its loop.',
      '`order.getLines().add(...)` lets any class add a half-built line: run the code and the total fails with a `NullPointerException`.',
      'Every new rule about orders lands in `OrderManager`, so it keeps growing while `Order` stays an empty shell.',
    ],
  },
  steps: [
    {
      title: 'Spot the misplaced behavior',
      md: "Every method in `OrderManager` works on someone else's data: `lineTotal` pulls the item and size out of a line, and `orderTotal` pulls the lines out of an order. A method more interested in another class's data than its own has [[feature envy]], and a class that collects such methods grows into a [[god class]]. Meanwhile `Order` and `OrderLine` are bags of getters and setters, an [[anemic-model|anemic model]]. For every behavior, ask the same question: who should own it?",
      diagram: { kind: 'uml', diagram: managerDiagram, caption: 'OrderManager reaches into two classes that hold the data but do nothing with it.', title: 'OrderManager and two data-only classes' },
    },
    {
      title: 'Information expert: give it to the class with the data',
      md: 'A [[responsibility]] is something a class knows or does. [[GRASP]], short for General Responsibility Assignment Software Patterns, offers guidelines for placing responsibilities, and the first is the [[information expert]]: give a responsibility to the class that already has the information. `OrderLine` has the item and the size, so it computes `priceCents()`; `Order` has the lines, so it computes `totalCents()` by asking each line.',
      diagram: { kind: 'uml', diagram: ownedDiagram, stage: 0, caption: 'OrderLine, with the item and the size it needs to price itself.', title: 'OrderLine as the information expert' },
    },
    {
      title: 'Creator: let the container make its parts',
      md: 'Who should create an `OrderLine`? The [[creator]] guideline says: the class that contains it, records it, or has the data to build it. `Order` contains its lines, so `order.add(item, size)` creates them, and nobody outside can slip in a half-built line. The list stays private, and `lines()` hands out a copy.',
      diagram: { kind: 'uml', diagram: ownedDiagram, stage: 1, caption: 'Order owns its lines: the filled diamond is composition.', title: 'Order creating and totaling its lines' },
    },
    {
      title: 'Controller: one class receives the request',
      md: "Someone has to receive 'add a latte' from the till's screen. A [[controller]] is the first object past the user interface that handles a system request; it delegates each step and holds no business rules of its own. `Till` asks `Menu` for the item and tells `Order` to add it. If a controller starts computing totals, move that logic back to the expert.",
      diagram: { kind: 'uml', diagram: ownedDiagram, stage: 2, caption: 'Till depends on Menu and Order and does none of their work.', title: 'Till as the controller' },
    },
    {
      title: 'Watch the request flow',
      md: 'Follow one drink from the screen to the bill. Every arrow goes to the class that owns the data: the menu finds the item, the order adds and totals, and each line prices itself. `Till` only coordinates.',
      diagram: { kind: 'sequence', spec: ringUpSequence, caption: 'Adding a drink and checking out, one message at a time.', title: 'Sequence of ringing up an order' },
    },
    {
      title: 'Sketch it first on CRC cards',
      md: "Before writing code, fill in one [[crc-card|Class-Responsibility-Collaborator (CRC) card]] per class: its name, what it knows and does, and its [[collaborator|collaborators]]. If one card overflows while another stays blank, behavior is in the wrong place. In an interview, three minutes of CRC thinking out loud shows how you assign responsibilities.",
      diagram: {
        kind: 'table',
        caption: 'The CRC cards for ringing up an order. Responsibilities are short phrases: knows this, does that.',
        columns: ['Class', 'Responsibilities', 'Collaborators'],
        rows: [
          ['Till', 'Receives the screen’s requests: start an order, add a drink, check out', 'Menu, Order'],
          ['Menu', 'Knows the menu items; finds one by name', 'MenuItem'],
          ['Order', 'Knows its customer and lines; adds a drink; totals itself', 'OrderLine'],
          ['OrderLine', 'Knows its item and size; prices itself', 'MenuItem, Size'],
          ['MenuItem', 'Knows its name and base price', 'None'],
        ],
      },
    },
  ],
  example: {
    intro:
      'Seven files: the enum and records from lesson 2.1, an `Order` that owns its lines, a `Menu` that finds items, the `Till` controller, and a driver. Turn on line notes to see which guideline put each method where it is.',
    files: unitFiles(`${U}/example`, { order: TILL_ORDER }),
    mainClass: 'dailygrind.till.Main',
    lineNotes: {
      'dailygrind/till/Till.java:6': 'The controller for ringing up orders: the first object past the screen.',
      'dailygrind/till/Till.java:14': 'Till starts the order with the customer name the screen sent: it has the data to create it.',
      'dailygrind/till/Till.java:18': 'Delegates the lookup to Menu, the expert on menu items.',
      'dailygrind/till/Till.java:20': 'Tells the order to add the drink instead of building a line itself.',
      'dailygrind/till/Till.java:24': 'Asks the order for its total. Till holds no pricing rule.',
      'dailygrind/till/Menu.java:18': 'Information expert: Menu holds the items, so it finds them. An unknown name gives an empty Optional.',
      'dailygrind/till/Order.java:16': 'Creator: Order contains its lines, so it makes them.',
      'dailygrind/till/Order.java:17': 'The only place a line is created, so every line is complete.',
      'dailygrind/till/Order.java:21': 'Information expert: Order has the lines, so it totals them by asking each one.',
      'dailygrind/till/Order.java:29': 'A copy: readers can look at the lines but cannot add one behind the order’s back.',
      'dailygrind/till/OrderLine.java:13': 'Information expert: the line has the item and the size, so it computes its own price.',
      'dailygrind/till/Main.java:12': 'The screen speaks only to Till, the controller.',
      'dailygrind/till/Main.java:17': 'A drink that is not on the menu is refused at the controller, before any order changes.',
    },
    output: unitOutput(`${U}/example`),
    notes: [
      {
        tone: 'javaNote',
        md: '`MenuItem` and `OrderLine` are records, standard from Java 16. Go deeper explains the classic form for older Java.',
      },
    ],
  },
  beforeAfter: {
    intro:
      'Take the manager design, where `OrderManager` and `ReceiptPrinter` each add up the lines, and the design where `Order` owns its total. Then the discount arrives.',
    changeRequest: '"Orders of five drinks or more get 10% off."',
    before,
    beforeChanged,
    after,
    afterChanged,
    filesTouched: { before: countTouched(before, beforeChanged), after: countTouched(after, afterChanged) },
    summary:
      'Before, the total is computed in two places, `OrderManager` and `ReceiptPrinter`, so the discount edits both plus the test. After, `Order` owns its total and the printer just asks for it, so the change edits `Order.java` and its test.',
  },
  exerciseId: 'responsibilities-move-methods',
  visualizerIds: [],
  tryIt:
    "Daily Grind's loyalty desk does all the stamp card's math itself: it reads the card's stamps, computes, and writes them back. Move each rule into `StampCard`, the class that owns the stamps, and keep the desk as a thin controller. The behavior tests already pass; the design checks confirm where each method lives.",
  tryItBlocks: [
    {
      kind: 'decision',
      title: 'Who should own this behavior?',
      caption: 'Walk one method through these questions.',
      tree: {
        id: 'request',
        question: "Does it handle a request arriving from outside the system, such as the till's screen?",
        options: [
          {
            label: 'Yes',
            next: { id: 'controller', recommendation: 'A controller, such as Till.', reason: 'It receives the request and delegates each step to the classes that own the data. It holds no business rules.' },
          },
          {
            label: 'No',
            next: {
              id: 'creates',
              question: 'Does it create new objects?',
              options: [
                {
                  label: 'Yes',
                  next: { id: 'creator', recommendation: 'The creator: the class that contains, records or closely uses them.', reason: 'Order creates OrderLines, so no half-built line can be added from outside.' },
                },
                {
                  label: 'No',
                  next: {
                    id: 'data',
                    question: 'Which class holds the data it needs?',
                    options: [
                      {
                        label: 'One class holds all of it',
                        next: { id: 'expert', recommendation: 'That class: the information expert.', reason: 'OrderLine prices itself because it has the item and the size.' },
                      },
                      {
                        label: 'It is spread across several classes',
                        next: { id: 'split', recommendation: 'Split it, so each class does its own part.', reason: 'Each line prices itself, and the order sums its lines.' },
                      },
                      {
                        label: 'No domain class should do it, such as saving to a database',
                        next: { id: 'fabrication', recommendation: 'A pure fabrication, such as a repository.', reason: 'Storage is not a business idea, so an invented class keeps the domain classes focused.' },
                      },
                    ],
                  },
                },
              ],
            },
          },
        ],
      },
    },
  ],
  whenToUse: {
    useWhen: [
      'You have a list of classes and are about to give them methods.',
      'A class named Manager, Processor or Helper starts collecting logic.',
      'A method reaches through getters into another object’s data.',
    ],
    avoidWhen: [
      'Information expert would pull a different concern into a class, such as storage or printing. Give that job to a separate class.',
      'The behavior coordinates several objects for one use case. That belongs in a controller or service, not in one domain class.',
      'A tiny script of a few lines, where spreading behavior across classes adds more noise than clarity.',
    ],
    costs: [
      'Behavior spreads across more classes, so you follow calls to see the whole flow.',
      'Domain classes grow methods, and you must keep each class focused.',
      'Moving a method means updating every caller.',
    ],
    alternatives: [
      'A service that coordinates several domain objects, when no single object owns the whole job.',
      'A [[pure-fabrication|pure fabrication]] such as a repository, when no domain class should do the job.',
      'Plain data plus a service, for simple create, read, update and delete screens with almost no rules.',
    ],
  },
  inTheJdk: [
    {
      api: '`List.sort`',
      explanation:
        'Since Java 8, `Collections.sort(list)` simply calls `list.sort(null)`, and `ArrayList` sorts its own internal array. In the Java Development Kit (JDK), the list holds the elements, so the list does the sorting.',
    },
    {
      api: '`Map.merge` and `Map.computeIfAbsent`',
      explanation: 'Instead of get, check and put from outside, you tell the map what to do and it updates its own entry: `stamps.merge(customer, 1, Integer::sum)`.',
    },
    {
      api: '`Pattern.matcher`',
      explanation: '`Pattern.compile(regex).matcher(text)`: the compiled pattern has the data needed to build a `Matcher`, so it creates one. That is the creator guideline.',
    },
    {
      api: '`LocalDate.isLeapYear`',
      explanation: 'A date knows its own calendar rules, so you ask `date.isLeapYear()` instead of computing it from the year in a utility class.',
    },
  ],
  interview: {
    whenToMention:
      'Use it the moment you start adding methods to your classes, and say the reason each time: who has the data. It matters most when you feel the pull to write a Manager or Processor class that does everything.',
    sayItLikeThis: [
      '`OrderLine` has the menu item and the size, so it is the information expert for its own price, and `Order` adds up its lines.',
      '`Order` contains its lines, so it creates them: `order.add(item, size)`. Nobody outside can add a line and forget the total.',
      '`Till` is the controller for ringing up orders. It takes the request from the screen and delegates; it holds no pricing rules.',
    ],
    followUps: [
      {
        q: "Isn't a service class with all the logic fine?",
        a: "Services coordinate a use case across objects, such as a repository and a payment gateway. Rules about one object's own data belong in that object; otherwise the domain classes become data bags and the service becomes a god class.",
      },
      {
        q: 'What if the information is spread over several classes?',
        a: 'Split the responsibility so each class handles its own part: each line prices itself, and the order sums the lines. The expert for the whole delegates to the experts for the parts.',
      },
      {
        q: 'How is a controller different from a god class?',
        a: 'A controller handles the system requests of one use case and delegates every step, so it stays thin. Once it starts computing totals or checking prices, logic is leaking out of the domain, and it is turning into a god class.',
      },
    ],
    redFlags: [
      'Classes named Manager, Processor or Helper that hold all the logic.',
      'A getter and a setter for every field, with the rules living somewhere else.',
      'A controller that computes prices or totals.',
      '`order.getLines().add(...)` called from outside the order.',
    ],
  },
  mistakes: [
    'Leaving the domain classes as data bags and putting every rule in a manager. That is the [[anemic-model|anemic model]].',
    'Returning a mutable list from a getter, so outsiders change it without the owner’s rules. Return a copy or an unmodifiable view.',
    'Letting the controller compute totals or prices. It should only receive requests and delegate.',
    'Applying information expert blindly, so `Order` also saves itself to a database and prints itself. Storage and printing belong to other classes.',
    'Creating parts far from their owner, such as `Main` building `OrderLine` objects and pushing them into the order.',
  ],
  quiz: [
    {
      kind: 'predictOutput',
      id: 'rs-q1',
      prompt: 'Another class adds a line through the getter. What does the program print?',
      snippetId: 'responsibilities-leaky-list',
      distractors: ['2\n800', '1\n380', '1\n800'],
      distractorWhy: [
        'The total only changes inside add. The line added through getLines() never reached it.',
        'getLines() returns the order’s own list, not a copy, so the outside add does change it.',
        'The list did grow to two lines, and the total did not move: both numbers are wrong here.',
      ],
      why: 'getLines() hands out the order’s own list, so the outside add lands in it, but totalCents was only ever updated by add. The order’s rule broke without any error.',
    },
    {
      kind: 'single',
      id: 'rs-q2',
      prompt: "Which class should compute an order line's price, the base price plus the size step?",
      options: [
        { text: '`OrderLine`', correct: true, why: 'It holds the menu item and the size, so it is the information expert for its own price.' },
        { text: '`Order`', correct: false, why: "Order would have to reach into each line's item and size. It should ask each line instead." },
        { text: '`OrderManager`', correct: false, why: 'A manager that computes with another class’s data has feature envy.' },
        { text: '`Size`', correct: false, why: 'Size knows its own step but not the drink’s base price, so it has only half the information.' },
      ],
    },
    {
      kind: 'single',
      id: 'rs-q3',
      prompt: 'Who should create `OrderLine` objects?',
      options: [
        { text: '`Order`, inside `add(item, size)`', correct: true, why: 'Order contains its lines, so by the creator guideline it makes them, and no half-built line can get in.' },
        { text: '`Till`, which then passes the line to the order', correct: false, why: 'Then the order’s rules about lines are split across two classes, and other callers can build lines too.' },
        { text: '`Main`, before it calls the till', correct: false, why: 'The driver should not know how orders are built inside.' },
        { text: 'A static factory method on `OrderLine`', correct: false, why: 'A factory still leaves the real question: who calls it and adds the line to the order?' },
      ],
    },
    {
      kind: 'single',
      id: 'rs-q4',
      prompt: 'What does a controller do?',
      options: [
        {
          text: 'It receives a system request, such as "add a drink", and delegates the work to domain objects.',
          correct: true,
          why: 'It is the first object past the user interface, and it stays thin by delegating every step.',
        },
        { text: 'It holds the business rules, so the domain classes stay simple.', correct: false, why: 'That turns the controller into a god class and leaves the domain classes as data bags.' },
        { text: 'It draws the screen.', correct: false, why: 'Drawing is the user interface’s job. The controller sits just behind it.' },
        { text: 'It stores the orders.', correct: false, why: 'Storing objects is a repository’s job, a pure fabrication.' },
      ],
    },
    {
      kind: 'multi',
      id: 'rs-q5',
      prompt: 'Which of these are signs of feature envy?',
      options: [
        { text: 'A method calls several getters on one other object and computes with the results.', correct: true, why: 'It wants that object’s data more than its own, so the method probably belongs over there.' },
        { text: 'A method changes another object’s fields through its setters.', correct: true, why: 'The other object’s rules are being applied from outside, so they can be bypassed.' },
        { text: 'A method uses none of its own class’s fields.', correct: true, why: 'A method that never touches its own data is a strong hint it lives in the wrong class.' },
        { text: 'A method calls one method on a collaborator and returns the answer.', correct: false, why: 'That is delegation, which is exactly what you want.' },
      ],
    },
    {
      kind: 'spotLines',
      id: 'rs-q6',
      prompt: 'Click the lines in `OrderManager` that do work belonging to `Order` or `OrderLine`.',
      file: unitFile(`${U}/pain`, 'OrderManager.java'),
      answerLines: [6, 9, 13, 18],
      why: {
        6: 'Creating the line outside Order. Order contains its lines, so it should create them.',
        9: 'Reaching into the order’s own list to add a line, bypassing any rule Order might have.',
        13: 'Pricing a line from its item and size. The line has that data, so it should price itself.',
        18: 'Looping over the order’s lines to total them. Order has the lines, so it should total itself.',
      },
    },
  ],
  takeaways: [
    'Give each behavior to the class that already has the data it needs: the information expert.',
    'Let the class that contains or records objects create them, so its rules cannot be bypassed.',
    'A controller receives a system request and delegates; when it starts computing, move that logic back into the domain.',
  ],
  deeper: [
    {
      title: 'the other GRASP guidelines, in a line each',
      blocks: [
        {
          kind: 'prose',
          md: 'GRASP has nine guidelines. This lesson covered information expert, creator and controller; the other six appear throughout the rest of the course.',
        },
        {
          kind: 'table',
          caption: 'The remaining six guidelines in plain words.',
          columns: ['Guideline', 'In plain words'],
          rows: [
            ['Low coupling', 'Prefer designs where each class depends on few others.'],
            ['High cohesion', 'Keep each class focused on one purpose.'],
            ['Polymorphism', 'When behavior varies by type, give each type its own implementation instead of an if/else.'],
            ['Pure fabrication', 'Invent a class that is not a business idea, such as a repository, when no domain class should own a job.'],
            ['Indirection', 'Put something in between two classes, such as an interface, so they do not depend on each other directly.'],
            ['Protected variations', 'Hide the parts most likely to change behind a stable interface.'],
          ],
        },
      ],
    },
    {
      title: 'when information expert goes wrong',
      blocks: [
        {
          kind: 'prose',
          md: '`Order` has the data needed to save itself, so information expert alone would put `save()` on `Order`. But then the order knows about databases, which hurts its [[cohesion]]. A [[pure-fabrication|pure fabrication]] such as an `OrderRepository` takes that job instead; lesson 8.2 builds one.',
        },
      ],
    },
    {
      title: 'thread safety',
      blocks: [
        {
          kind: 'prose',
          md: 'Responsibilities kept in one class are easier to make [[thread-safe]]. If only `Order` touches its list, marking `add` and `totalCents` as `synchronized` protects the order’s rules in one place. If outsiders can call `getLines().add(...)`, no lock inside `Order` can help.',
        },
      ],
    },
    {
      title: 'records and the classic form',
      blocks: [
        {
          kind: 'prose',
          md: '`MenuItem` and `OrderLine` are records, standard from Java 16. On older Java, write them as final classes with private final fields, a constructor, accessors, and `equals` and `hashCode`, as Go deeper in lesson 2.1 shows for `MenuItem`.',
        },
      ],
    },
  ],
  flashcards: [
    { front: 'What is a responsibility in a design?', back: 'Something a class knows or does, such as knowing its lines or computing its total.' },
    { front: 'Information expert, in one sentence?', back: 'Give a responsibility to the class that already has the information needed to carry it out.' },
    { front: 'Creator, in one sentence?', back: 'Let a class create the objects it contains, records, closely uses, or has the data to build.' },
    { front: 'Controller, in one sentence?', back: 'The first object past the user interface that receives a system request and delegates the work.' },
    { front: 'What goes on a CRC card?', back: 'The class name, its responsibilities (what it knows and does), and its collaborators (the classes it works with).' },
    { front: 'What is feature envy?', back: "A method more interested in another class's data than its own: it calls that class's getters and does the math itself." },
    { front: 'Why not expose order.getLines() as a mutable list?', back: 'Outsiders can add or remove lines without the order’s rules, so totals and other invariants break silently.' },
  ],
  glossaryTerms: [
    'responsibility',
    'grasp',
    'information-expert',
    'creator',
    'controller',
    'crc-card',
    'collaborator',
    'feature-envy',
    'god-class',
    'anemic-model',
    'rich-model',
    'getter-setter',
    'invariant',
    'cohesion',
    'pure-fabrication',
  ],
  related: ['requirements-to-objects', 'tell-dont-ask', 'cohesion-coupling', 'entities-value-objects', 'srp'],
};

export default responsibilitiesLesson;
