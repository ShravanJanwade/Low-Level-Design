import type { SequenceSpec, StandardLesson, UmlDiagram } from '../types';
import { countTouched, unitFile, unitFiles, unitOutput } from '../java';

const U = 'lessons/lesson-2-3-relationships';
const EX = `${U}/example`;

/** Step 1: Order keeps its Customer in a field. */
const associationDiagram: UmlDiagram = {
  classes: [
    {
      id: 'order',
      name: 'Order',
      kind: 'class',
      x: 2,
      y: 2,
      fields: [{ visibility: '-', name: 'customer', type: 'Customer', isFinal: true }],
      methods: [{ visibility: '+', name: 'Order', params: 'customer: Customer', returns: '' }],
    },
    {
      id: 'customer',
      name: 'Customer',
      kind: 'record',
      x: 50,
      y: 2,
      fields: [{ visibility: '-', name: 'name', type: 'String', isFinal: true }],
      methods: [{ visibility: '+', name: 'name', params: '', returns: 'String' }],
    },
  ],
  relations: [
    { id: 'r-customer', from: 'order', to: 'customer', kind: 'association', navigable: true, label: 'customer', toMultiplicity: '1', field: 'customer' },
  ],
};

/** Step 2: a menu aggregates items that live on their own; an order composes the lines it creates. */
const wholePartDiagram: UmlDiagram = {
  classes: [
    {
      id: 'menu',
      name: 'Menu',
      kind: 'class',
      x: 2,
      y: 2,
      fields: [
        { visibility: '-', name: 'title', type: 'String', isFinal: true },
        { visibility: '-', name: 'items', type: 'List<MenuItem>', isFinal: true },
      ],
      methods: [{ visibility: '+', name: 'describe', params: '', returns: 'String' }],
    },
    {
      id: 'order',
      name: 'Order',
      kind: 'class',
      x: 52,
      y: 2,
      fields: [{ visibility: '-', name: 'lines', type: 'List<OrderLine>', isFinal: true }],
      methods: [{ visibility: '+', name: 'add', params: 'item: MenuItem, quantity: int', returns: 'void' }],
    },
    {
      id: 'item',
      name: 'MenuItem',
      kind: 'abstract',
      x: 2,
      y: 26,
      fields: [
        { visibility: '-', name: 'name', type: 'String', isFinal: true },
        { visibility: '-', name: 'priceCents', type: 'long', isFinal: true },
      ],
      methods: [{ visibility: '+', name: 'label', params: '', returns: 'String', isAbstract: true }],
    },
    {
      id: 'line',
      name: 'OrderLine',
      kind: 'record',
      x: 52,
      y: 26,
      fields: [
        { visibility: '-', name: 'item', type: 'MenuItem', isFinal: true },
        { visibility: '-', name: 'quantity', type: 'int', isFinal: true },
      ],
      methods: [{ visibility: '~', name: 'subtotalCents', params: '', returns: 'long' }],
    },
  ],
  relations: [
    { id: 'r-items', from: 'menu', to: 'item', kind: 'aggregation', fromMultiplicity: '*', toMultiplicity: '*', label: 'items', field: 'items' },
    { id: 'r-lines', from: 'order', to: 'line', kind: 'composition', fromMultiplicity: '1', toMultiplicity: '*', label: 'lines', field: 'lines' },
    { id: 'r-item', from: 'line', to: 'item', kind: 'association', navigable: true, toMultiplicity: '1', label: 'item', field: 'item' },
  ],
};

/** Step 3: a barista borrows a machine for one call. */
const dependencyDiagram: UmlDiagram = {
  classes: [
    {
      id: 'barista',
      name: 'Barista',
      kind: 'class',
      x: 2,
      y: 2,
      fields: [{ visibility: '-', name: 'name', type: 'String', isFinal: true }],
      methods: [
        { visibility: '+', name: 'Barista', params: 'name: String', returns: '' },
        { visibility: '+', name: 'makeLatte', params: 'machine: EspressoMachine', returns: 'String' },
      ],
    },
    {
      id: 'machine',
      name: 'EspressoMachine',
      kind: 'class',
      x: 64,
      y: 2,
      fields: [{ visibility: '-', name: 'shotsPulled', type: 'int' }],
      methods: [
        { visibility: '+', name: 'pullShot', params: '', returns: 'String' },
        { visibility: '+', name: 'shotsPulled', params: '', returns: 'int' },
      ],
    },
  ],
  relations: [{ id: 'r-machine', from: 'barista', to: 'machine', kind: 'dependency', label: '«use»', field: 'machine' }],
};

/** Step 4: the two type relationships. */
const kindsDiagram: UmlDiagram = {
  classes: [
    {
      id: 'item',
      name: 'MenuItem',
      kind: 'abstract',
      x: 2,
      y: 2,
      fields: [
        { visibility: '-', name: 'name', type: 'String', isFinal: true },
        { visibility: '-', name: 'priceCents', type: 'long', isFinal: true },
      ],
      methods: [
        { visibility: '+', name: 'name', params: '', returns: 'String' },
        { visibility: '+', name: 'priceCents', params: '', returns: 'long' },
        { visibility: '+', name: 'label', params: '', returns: 'String', isAbstract: true },
      ],
    },
    {
      id: 'drink',
      name: 'Drink',
      kind: 'class',
      x: 2,
      y: 31,
      fields: [{ visibility: '-', name: 'sizeMl', type: 'int', isFinal: true }],
      methods: [{ visibility: '+', name: 'label', params: '', returns: 'String' }],
    },
    {
      id: 'payment',
      name: 'PaymentMethod',
      kind: 'interface',
      x: 46,
      y: 2,
      fields: [],
      methods: [{ visibility: '+', name: 'charge', params: 'cents: long', returns: 'String', isAbstract: true }],
    },
    {
      id: 'card',
      name: 'CardPayment',
      kind: 'class',
      x: 46,
      y: 31,
      fields: [{ visibility: '-', name: 'lastFour', type: 'String', isFinal: true }],
      methods: [{ visibility: '+', name: 'charge', params: 'cents: long', returns: 'String' }],
    },
  ],
  relations: [
    { id: 'r-drink', from: 'drink', to: 'item', kind: 'inheritance' },
    { id: 'r-card', from: 'card', to: 'payment', kind: 'realization' },
  ],
};

/** Step 5: one order at run time, showing what each arrow means while the program runs. */
export const orderRunSequence: SequenceSpec = {
  participants: [
    { id: 'main', label: 'main: Main' },
    { id: 'order', label: 'order: Order' },
    { id: 'line', label: 'line: OrderLine' },
    { id: 'card', label: 'card: CardPayment' },
  ],
  messages: [
    {
      from: 'main',
      to: 'order',
      label: 'new Order(ana)',
      kind: 'create',
      caption: 'Main creates the order and hands it Ana. The order keeps her in its customer field: an association that lasts as long as the order.',
    },
    { from: 'order', to: 'main', label: 'order', kind: 'return', caption: 'The constructor returns. Ana existed before this order and will outlive it.' },
    { from: 'main', to: 'order', label: 'add(latte, 2)', kind: 'sync', caption: 'Main asks the order to add two lattes. It passes the latte, not a line.' },
    {
      from: 'order',
      to: 'line',
      label: 'new OrderLine(latte, 2)',
      kind: 'create',
      caption: 'The order builds its own line. No other object ever holds it, so it lives and dies with the order: composition.',
    },
    { from: 'line', to: 'order', label: 'line', kind: 'return', caption: 'The new line goes straight into the private lines list.' },
    { from: 'order', to: 'main', label: '', kind: 'return', caption: 'add returns nothing. Main never sees the line it caused to exist.' },
    { from: 'main', to: 'order', label: 'pay(card)', kind: 'sync', caption: 'Main lends the order a card for the length of one call.' },
    {
      from: 'order',
      to: 'card',
      label: 'charge(900)',
      kind: 'sync',
      caption: 'The order uses the card it was handed as a parameter. That is a dependency: the dashed arrow.',
    },
    { from: 'card', to: 'order', label: '"900 cents on the card ending 4242"', kind: 'return', caption: 'The card answers with what it charged.' },
    {
      from: 'order',
      to: 'main',
      label: '"Ana paid 900 cents..."',
      kind: 'return',
      caption: 'pay returns, and the order keeps no reference to the card. Next time it could be a different card, or cash.',
    },
  ],
};

const BAR_ORDER = ['EspressoMachine.java', 'Barista.java', 'Main.java', 'BaristaTest.java', 'DecafMachineTest.java'];
const CAFE_ORDER = ['MenuItem.java', 'Drink.java', 'Menu.java', 'Customer.java', 'Order.java', 'OrderLine.java', 'PaymentMethod.java', 'CardPayment.java', 'Main.java'];

const before = unitFiles(`${U}/before`, { order: BAR_ORDER });
const beforeChanged = unitFiles(`${U}/before-changed`, { order: BAR_ORDER });
const after = unitFiles(`${U}/after`, { order: BAR_ORDER });
const afterChanged = unitFiles(`${U}/after-changed`, { order: BAR_ORDER });

export const relationshipsLesson: StandardLesson = {
  id: 'relationships',
  module: 'm2',
  order: 3,
  number: '2.3',
  title: 'Relationships between classes',
  idea: 'Every arrow in a class diagram stands for something in the code (a field, a parameter, extends or implements), and picking the right one decides who owns what and how tightly two classes are tied.',
  minutes: 14,
  prerequisites: ['inheritance-polymorphism', 'abstract-vs-interface', 'responsibilities'],
  outcomes: [
    'Name the six relationships between classes and draw each one with correct UML notation.',
    'Translate each arrow into Java: a field, a parameter, `extends` or `implements`, and tell aggregation from composition in code.',
    'Choose the weakest relationship that works, and explain the choice in an interview.',
  ],
  analogy: {
    title: 'A teacher, a team, a house and a chef',
    body: 'A teacher knows their students, but each gets along fine without the other. A team is made of players who were players before they joined. A house is made of rooms that are built with it and torn down with it. A chef borrows a knife for one dish, then hands it back.',
  },
  pain: {
    story:
      "Daily Grind has one espresso machine and, so far, one barista. Someone wanted `makeLatte` to reuse `pullShot`, so they made `Barista` extend `EspressoMachine`. It works, and the tests pass. But read the last line of `Main`: the shot count belongs to Ana, because the code says a barista *is* an espresso machine.",
    code: unitFiles(`${U}/pain`, { order: BAR_ORDER }),
    changeRequest: '"We are buying a second machine for decaf. Ana makes regular lattes on the house machine and decaf on the decaf machine, and each machine counts its own shots."',
    hurts: [
      '`Barista` *is* one machine, so there is no second machine for Ana to use, and `makeLatte()` has no way to say which one.',
      'The shot count lives inside Ana. The next barista hired becomes a second "machine" with a count of their own, though the café owns one machine.',
      'Fixing it means rewriting `Barista`, its tests, and any code that called `ana.shotsPulled()` as if Ana were the machine.',
    ],
  },
  steps: [
    {
      title: 'An association is a field that lasts',
      md: 'Start with the plainest link. A teacher knows their students, and the students exist whether or not that teacher does. In code, one object keeps a [[field]] that points at another, and the link lasts as long as the object. In the Unified Modeling Language (UML), that is an [[association]]: a solid line, with an open arrowhead pointing at the class that is known.',
      diagram: {
        kind: 'umlCode',
        title: 'Order keeps its Customer',
        diagram: associationDiagram,
        files: unitFiles(EX, { only: ['Order.java', 'Customer.java'] }),
        caption: 'Order keeps a Customer in a field for its whole life. Hover the arrow to find the field in the code.',
      },
    },
    {
      title: 'Whole and part: aggregation or composition',
      md: 'Some links say *made of*. A team is made of players, but the players existed before the team and can join another: that is [[aggregation]], a hollow diamond at the whole. A house is made of rooms that are built with it and torn down with it: that is [[composition]], a filled diamond. In Java, the difference is who creates the parts and who else holds them.',
      diagram: {
        kind: 'umlCode',
        title: 'Menu aggregates items; Order composes lines',
        diagram: wholePartDiagram,
        files: unitFiles(EX, { only: ['Menu.java', 'Order.java', 'OrderLine.java'] }),
        caption: 'Menu receives items that already exist; Order creates its own lines. Hover each diamond to see the field behind it.',
      },
      callout: {
        tone: 'javaNote',
        md: 'Java has no destructors, so composition is a promise you keep in code: the whole creates its parts and never hands them out. Once nothing can reach the order, the [[garbage collection|garbage collector]] reclaims its lines along with it.',
      },
    },
    {
      title: 'A dependency is borrowed, not kept',
      md: 'A chef borrows a knife for one dish and hands it back. In code, the other object arrives as a parameter, is used during one call, and is not stored. That is a [[dependency]]: a dashed line with an open arrowhead. It is the weakest relationship, so reach for it whenever a class needs another object only while one method runs.',
      diagram: {
        kind: 'umlCode',
        title: 'Barista borrows an EspressoMachine',
        diagram: dependencyDiagram,
        files: unitFiles(`${U}/after`, { only: ['Barista.java', 'EspressoMachine.java'] }),
        caption: 'Barista borrows whichever machine a drink needs and keeps none. A decaf machine is just another argument.',
      },
    },
    {
      title: 'Inheritance and realization are about kinds',
      md: "The last two arrows say what a class *is*, not what it holds. `Drink extends MenuItem` is [[inheritance]]: a solid line with a hollow triangle at the parent, for a true *is a kind of* link. `CardPayment implements PaymentMethod` is a [[realization]]: a dashed line with a hollow triangle at the [[interface]]. Before you draw either one, run the [[is-a and has-a|is-a test]]: a barista is not a kind of espresso machine.",
      diagram: {
        kind: 'umlCode',
        title: 'Drink extends MenuItem; CardPayment implements PaymentMethod',
        diagram: kindsDiagram,
        files: unitFiles(EX, { only: ['MenuItem.java', 'Drink.java', 'PaymentMethod.java', 'CardPayment.java'] }),
        caption: 'Both arrows end in a hollow triangle. The solid line extends a class; the dashed line implements an interface.',
      },
    },
    {
      title: 'Watch the arrows at run time',
      md: 'A diagram is static, but each arrow is a promise about what objects do. Step through one order. The order keeps its customer, builds its own line, and borrows the card for exactly one call.',
      diagram: { kind: 'sequence', spec: orderRunSequence, caption: 'Association, composition and dependency, one message at a time.', title: 'Sequence of one order being built and paid' },
    },
  ],
  example: {
    intro: 'Eight small classes and a driver, with all six relationships at least once. Turn on line notes to see which line of Java creates each arrow.',
    files: unitFiles(EX, { order: CAFE_ORDER }),
    mainClass: 'dailygrind.cafe.Main',
    lineNotes: {
      'dailygrind/cafe/MenuItem.java:23': 'Each subclass must say how it is labeled. Menu calls label() without knowing which subclass it holds.',
      'dailygrind/cafe/Drink.java:4': 'Inheritance: a drink is a kind of menu item, so extends passes the is-a test.',
      'dailygrind/cafe/Drink.java:8': "super runs MenuItem's constructor first, so the inherited fields are set before Drink adds its own.",
      'dailygrind/cafe/Menu.java:9': 'Aggregation: a menu is made of items, but the items live on their own.',
      'dailygrind/cafe/Menu.java:13': 'List.copyOf copies the list, not the drinks. The same Drink objects can sit on several menus.',
      'dailygrind/cafe/Order.java:9': 'Association: the order keeps its customer for life. The customer existed before the order and outlives it.',
      'dailygrind/cafe/Order.java:10': 'Composition: the list is created here, inside Order, and never handed out.',
      'dailygrind/cafe/Order.java:17': 'The order builds each OrderLine itself. No caller passes a line in, so no one else can hold one.',
      'dailygrind/cafe/Order.java:28': 'Dependency: the payment method is a parameter. Order uses it during this call and keeps no field for it.',
      'dailygrind/cafe/OrderLine.java:6': 'Package-private: only code in dailygrind.cafe, in practice Order, can create a line.',
      'dailygrind/cafe/OrderLine.java:15': "Each line refers to one menu item, an association. It reads the item's price; it does not own the item.",
      'dailygrind/cafe/CardPayment.java:4': 'Realization: CardPayment promises to provide everything PaymentMethod declares.',
      'dailygrind/cafe/Main.java:11': 'The same latte object goes on a second menu. Aggregation allows that sharing; composition forbids it.',
      'dailygrind/cafe/Main.java:18': 'The card is created, lent to pay, and then nothing holds it.',
    },
    output: unitOutput(EX),
    notes: [
      {
        tone: 'javaNote',
        md: '`Customer` and `OrderLine` are [[record|records]], standard since Java 16: the compiler writes their constructor, accessors, `equals`, `hashCode` and `toString`. Go deeper shows the classic form for older Java.',
      },
    ],
  },
  beforeAfter: {
    intro: "Take Ana's latte code both ways: `Barista` as a kind of `EspressoMachine`, and `Barista` borrowing a machine for each drink. Then apply the same change request to each.",
    changeRequest: '"Add a second machine for decaf; each machine counts its own shots."',
    before,
    beforeChanged,
    after,
    afterChanged,
    filesTouched: { before: countTouched(before, beforeChanged), after: countTouched(after, afterChanged) },
    summary:
      'Before, the decaf machine forces a rewrite: `Barista.java` stops extending `EspressoMachine`, and `BaristaTest.java` changes because Ana no longer has a shot count of her own. After, the barista already borrows a machine per drink, so no existing file changes, and the new `DecafMachineTest.java` shows each machine counting its own shots.',
  },
  exerciseId: 'relationships-fields-from-diagram',
  visualizerIds: [],
  tryIt:
    "Daily Grind's shift planner exists only as a class diagram. Write the fields and parameters it describes: a field for the association, a constructor list for the aggregation, a list the shift fills itself for the composition, and a method parameter for the dependency. Design checks inspect your fields and parameters with [[reflection]].",
  tryItBlocks: [
    {
      kind: 'quickCheck',
      question: {
        kind: 'single',
        id: 'rel-try-1',
        prompt: '`Receipt.print(Order order)` formats an order and returns the text, keeping nothing. Which arrow goes from `Receipt` to `Order`?',
        options: [
          { text: 'A dependency: a dashed line with an open arrowhead', correct: true, why: 'The order arrives as a parameter and is not stored, so Receipt only uses it during one call.' },
          { text: 'An association: a solid line with an open arrowhead', correct: false, why: 'An association needs a field that outlives the call. Receipt keeps nothing.' },
          { text: 'Composition: a filled diamond at Receipt', correct: false, why: 'A receipt neither creates nor owns the order; the order existed long before it was printed.' },
          { text: 'Inheritance: a hollow triangle at Order', correct: false, why: 'A receipt is not a kind of order, so extends would fail the is-a test.' },
        ],
      },
    },
  ],
  whenToUse: {
    useWhen: [
      'Use composition when a part makes no sense without its whole and nothing else should touch it, like order lines or the rooms of a house.',
      'Use aggregation or a plain association when the other object has a life of its own: customers, drinks on a menu, players on a team.',
      'Use a dependency when you need the other object only during one call, like a payment method or a borrowed machine.',
      'Use inheritance only for a true *is a kind of* link, and realization whenever several classes share one role.',
    ],
    avoidWhen: [
      'Avoid inheritance just to reuse a method. `Barista extends EspressoMachine` reuses `pullShot` and gets the meaning wrong.',
      'Avoid composition when parts must be shared: a menu that builds its own copy of every drink turns a price change into a hunt for copies.',
      'Avoid a field when a parameter will do. A stored reference ties two objects together for life.',
    ],
    costs: [
      'Each stronger relationship adds [[coupling]]: a field ties two lifetimes together, and `extends` ties a class to every detail of its parent.',
      'Composition means the whole must create, protect and never leak its parts, which is more code to write.',
      'Aggregation shares parts, so a change to a shared part shows up everywhere it is used.',
    ],
    alternatives: [
      'When in doubt, prefer a dependency over an association, and an association over composition: pick the weakest link that works.',
      'Prefer an interface and realization over a base class when classes share a role but not code.',
      'Prefer holding an object over extending it when you only want its behavior; lesson 3.7, Composition over inheritance, goes deeper.',
    ],
    comparison: {
      caption: 'The six relationships, from the weakest link to the two type relationships, and how each one shows up in Java.',
      columns: ['Relationship', 'Java shape', 'Who controls the lifetime', 'UML line'],
      rows: [
        ['Dependency', 'A parameter or local variable', 'The caller; nothing is kept', 'Dashed line, open arrowhead'],
        ['Association', 'A field pointing at another object', 'Each object lives on its own', 'Solid line, open arrowhead for direction'],
        ['Aggregation', 'A collection field filled from outside', 'The parts live on their own', 'Solid line, hollow diamond at the whole'],
        ['Composition', 'A field the whole fills itself and never shares', 'The whole: parts go when it goes', 'Solid line, filled diamond at the whole'],
        ['Inheritance', '`class Drink extends MenuItem`', 'Not about lifetime: a kind of the parent', 'Solid line, hollow triangle at the parent'],
        ['Realization', '`class CardPayment implements PaymentMethod`', 'Not about lifetime: fulfills a role', 'Dashed line, hollow triangle at the interface'],
      ],
    },
  },
  inTheJdk: [
    {
      api: '`ArrayList` and its backing array',
      explanation: 'In the Java Development Kit (JDK), an `ArrayList` creates its internal `Object[]` itself, replaces it as it grows, and never hands it out: `toArray()` returns a copy. That is composition.',
    },
    {
      api: '`Collections.unmodifiableList`',
      explanation: 'The view it returns keeps a reference to your list without owning it, so later changes to the list show through the view. Two objects, each with a life of its own: an association.',
    },
    {
      api: '`List.sort(Comparator)`',
      explanation: 'The list uses the comparator while it sorts and does not keep it afterwards. The comparator arrives as a parameter, which makes it a dependency.',
    },
    {
      api: '`ArrayList extends AbstractList implements List`',
      explanation: 'One declaration shows both type relationships: inheritance from the abstract class that supplies shared code, and realization of the `List` interface.',
    },
  ],
  interview: {
    whenToMention:
      'As soon as you draw your first class diagram, and again whenever you add a field. Interviewers check that each arrow matches the code: a filled diamond should mean the whole creates its parts, and an inheritance arrow should pass the is-a test.',
    sayItLikeThis: [
      'An order owns its lines, so that is composition: `Order` creates each `OrderLine` and never exposes the list.',
      'A menu aggregates drinks. The same latte appears on the morning and the evening menu, so menus hold references, not copies.',
      "The barista needs the machine only while making a drink, so I'll pass it in as a parameter. That keeps the link down to a dependency.",
    ],
    followUps: [
      {
        q: 'Java has no destructors. What does composition actually mean in Java code?',
        a: 'The whole creates its parts, keeps the only references to them, and never hands them out. Once nothing can reach the whole, the garbage collector reclaims the parts with it. In a database, the same idea becomes a cascading delete.',
      },
      {
        q: 'Aggregation or plain association: does the difference matter?',
        a: 'Less than people think. Both are a field pointing at an object with a life of its own; aggregation only adds the idea of whole and part. Many teams draw a plain association and save diamonds for composition, the distinction that changes the code.',
      },
      {
        q: 'When would you choose inheritance over holding a reference?',
        a: 'Only when the child is truly a kind of the parent and can stand in anywhere the parent is used. If I just want to reuse code, I hold an instance of the other class and call it, which leaves both free to change.',
      },
    ],
    redFlags: [
      'Using inheritance to reuse a method, as in `Barista extends EspressoMachine`.',
      'Drawing composition but letting callers pass the parts in or take them out.',
      'Storing an object in a field when it is only needed during one method call.',
      'Arrows whose meaning you cannot explain in terms of the Java code.',
    ],
  },
  mistakes: [
    'Extending a class to reuse its methods. Ask "is it a kind of?" first; if the answer is no, hold or borrow the object instead.',
    'Drawing a filled diamond but exposing the parts through a getter that returns the live list. Callers can then add, remove or keep parts, so it is not really composition.',
    'Storing a collaborator in a field "just in case". A parameter is a weaker link, easier to test and easier to change.',
    'Copying shared objects into each whole, so the same drink exists three times and a price change misses two of them.',
    'Putting the diamond at the wrong end. The diamond always sits at the whole, never at the part.',
  ],
  quiz: [
    {
      kind: 'predictOutput',
      id: 'rel-q1',
      prompt: '`Team` copies the list it is given into a new `ArrayList`. What does this print?',
      snippetId: 'relationships-shared-player',
      distractors: ['0', '1'],
      distractorWhy: [
        '`new ArrayList<>(players)` copies the list of references, not the players, so scoring still reaches Ana.',
        'Both teams hold a reference to the same `Player` object, so each team adds a goal to Ana: 2, not 1.',
      ],
      why: 'Copying a list copies references. Both teams share one Ana, which is aggregation: the part has a life of its own and can belong to several wholes.',
    },
    {
      kind: 'single',
      id: 'rel-q2',
      prompt: 'Which Java code makes `Order` and `OrderLine` a composition?',
      options: [
        {
          text: '`Order` creates each line inside `add` and never lets a line in or out.',
          correct: true,
          why: "The whole controls the parts' creation and keeps the only references, so the parts live and die with it.",
        },
        { text: '`Order` has a constructor that takes a `List<OrderLine>` and stores it.', correct: false, why: 'Lines created outside can be shared or kept by the caller. That is aggregation at most.' },
        { text: '`OrderLine extends Order`.', correct: false, why: 'A line is not a kind of order. extends is inheritance, which says nothing about parts.' },
        { text: '`Order` receives an `OrderLine` as a parameter of `print` and uses it once.', correct: false, why: 'A parameter used during one call is a dependency.' },
      ],
    },
    {
      kind: 'single',
      id: 'rel-q3',
      prompt: 'A dashed line with a hollow triangle runs from `CardPayment` to `PaymentMethod`. What Java does it stand for?',
      options: [
        { text: '`class CardPayment implements PaymentMethod`', correct: true, why: 'A dashed line with a hollow triangle is a realization: a class fulfilling an interface.' },
        { text: '`class CardPayment extends PaymentMethod`', correct: false, why: 'Inheritance uses a solid line. The dashed line means an interface is being implemented.' },
        { text: 'A `PaymentMethod` field inside `CardPayment`', correct: false, why: 'A field is an association, drawn as a solid line with an open arrowhead.' },
        { text: "A `PaymentMethod` parameter in one of `CardPayment`'s methods", correct: false, why: 'A parameter is a dependency: dashed, but with an open arrowhead, not a triangle.' },
      ],
    },
    {
      kind: 'multi',
      id: 'rel-q4',
      prompt: 'Which of these are dependencies rather than associations?',
      options: [
        { text: '`String print(Order order)`, which formats the order and returns', correct: true, why: 'The order is used during one call and not kept.' },
        { text: 'A local variable `Grinder grinder = new Grinder("G-7");` inside one method', correct: true, why: 'A local variable disappears when the method returns, so the link lasts one call: a dependency.' },
        { text: '`private final Customer customer;` set in the constructor', correct: false, why: 'A field that lasts as long as the object is an association.' },
        { text: '`private final List<Barista> baristas;` filled from a constructor argument', correct: false, why: 'A collection field of independent objects is aggregation, a kind of association.' },
      ],
    },
    {
      kind: 'spotLines',
      id: 'rel-q5',
      prompt: '`Order` has three arrows in the diagram: to `Customer`, to `OrderLine` and to `PaymentMethod`. Click the field or parameter behind each one.',
      file: unitFile(EX, 'Order.java'),
      answerLines: [9, 10, 28],
      why: {
        9: 'The customer field is the association: the order keeps its customer for life.',
        10: 'The lines field holds parts the order creates itself: the composition.',
        28: 'The payment parameter is the dependency: used during one call, never stored.',
      },
    },
  ],
  takeaways: [
    'Every arrow is a promise about the code: a field, a parameter, `extends` or `implements`.',
    'Composition means the whole creates its parts and never shares them; aggregation and association point at objects with lives of their own.',
    'Pick the weakest relationship that does the job, and inherit only when the is-a test passes.',
  ],
  deeper: [
    {
      title: 'the classic form of a record',
      blocks: [
        {
          kind: 'prose',
          md: '`Customer` and `OrderLine` are [[record|records]], which arrived in Java 16. In an interview on Java 8 to 15, write a final class with a private final field, a constructor, an accessor, and `equals`, `hashCode` and `toString` by hand.',
        },
        { kind: 'code', files: unitFiles(`${U}/deeper-classic`), runnable: false, caption: 'Customer as a classic final class.' },
      ],
    },
    {
      title: 'a closed set of realizations: sealed interfaces',
      blocks: [
        {
          kind: 'prose',
          md: 'When you know every implementation up front, Java 17 lets you say so. A [[sealed-type|sealed interface]] lists its permitted classes after `permits`, and the compiler rejects any other class that tries to implement it. In UML, draw the same realization arrows and add a note naming the closed set, because there is no standard symbol for sealed.',
        },
        { kind: 'code', files: unitFiles(`${U}/deeper-sealed`, { order: ['PaymentMethod.java', 'CardPayment.java', 'CashPayment.java'] }), runnable: false, caption: 'Only CardPayment and CashPayment may implement PaymentMethod.' },
      ],
    },
    {
      title: 'thread safety and shared parts',
      blocks: [
        {
          kind: 'prose',
          md: 'Composition makes thread safety easier: the whole is the only way in, so guarding the whole guards its parts. Aggregation shares parts between wholes, so a mutable shared part, such as a `Player` on two teams, needs its own protection or must be [[immutable]]. A dependency used inside one call creates no shared state at all.',
        },
      ],
    },
    {
      title: 'variations: links that carry data',
      blocks: [
        {
          kind: 'prose',
          md: "Some links carry data of their own. A student's grade belongs to the pair of student and course, not to either one. UML draws this as an association class; in Java it becomes a small class such as `Enrollment` that holds both references and the grade.",
        },
      ],
    },
  ],
  flashcards: [
    { front: 'How does an association look in Java?', back: 'A field that points at another object and lasts as long as the object holding it. UML: a solid line, with an open arrowhead for direction.' },
    { front: 'Aggregation versus composition, in Java terms?', back: 'Aggregation: the parts come in from outside and may be shared. Composition: the whole creates its parts and never hands them out.' },
    { front: 'Which end of the line gets the diamond?', back: 'The whole. Hollow for aggregation, filled for composition.' },
    { front: 'How does a dependency look in Java?', back: 'A parameter or local variable used during one call and not stored. UML: a dashed line with an open arrowhead.' },
    { front: 'Inheritance versus realization in UML?', back: 'Both end in a hollow triangle at the parent. Inheritance (extends) is a solid line; realization (implements) is dashed.' },
    { front: 'What is the is-a test?', back: 'Inherit only if the child is truly a kind of the parent. A barista is not a kind of espresso machine, so Barista should borrow one.' },
    { front: 'Which relationship should you prefer when in doubt?', back: 'The weakest one that works: dependency, then association, then aggregation, then composition.' },
  ],
  glossaryTerms: [
    'association',
    'aggregation',
    'composition',
    'dependency',
    'inheritance',
    'realization',
    'class-diagram',
    'uml',
    'field',
    'interface',
    'abstract-class',
    'is-a-has-a',
    'garbage-collection',
    'coupling',
    'record',
    'sealed-type',
    'reflection',
    'immutable',
  ],
  related: ['multiplicity', 'uml-class-diagrams', 'composition-over-inheritance', 'inheritance-polymorphism', 'abstract-vs-interface', 'cohesion-coupling'],
};

export default relationshipsLesson;
