import type { DecisionNode, SequenceSpec, StandardLesson, UmlDiagram } from '../types';
import { countTouched, unitFiles, unitOutput } from '../java';

const U = 'lessons/lesson-5-4-abstract-factory';

/** The Abstract Factory structure: ServingKit makes a Cup and a Cover; each kit makes one family. */
export const abstractFactoryDiagram: UmlDiagram = {
  classes: [
    {
      id: 'kit',
      name: 'ServingKit',
      kind: 'interface',
      x: 40,
      y: 2,
      fields: [],
      methods: [
        { visibility: '+', name: 'cup', params: '', returns: 'Cup', isAbstract: true },
        { visibility: '+', name: 'cover', params: '', returns: 'Cover', isAbstract: true },
      ],
    },
    {
      id: 'dinein',
      name: 'DineInKit',
      kind: 'class',
      x: 4,
      y: 16,
      fields: [],
      methods: [
        { visibility: '+', name: 'cup', params: '', returns: 'Cup' },
        { visibility: '+', name: 'cover', params: '', returns: 'Cover' },
      ],
    },
    {
      id: 'takeaway',
      name: 'TakeawayKit',
      kind: 'class',
      x: 76,
      y: 16,
      fields: [],
      methods: [
        { visibility: '+', name: 'cup', params: '', returns: 'Cup' },
        { visibility: '+', name: 'cover', params: '', returns: 'Cover' },
      ],
    },
    { id: 'mug', name: 'CeramicMug', kind: 'class', x: 2, y: 30, fields: [], methods: [] },
    { id: 'paper', name: 'PaperCup', kind: 'class', x: 82, y: 30, fields: [], methods: [] },
    {
      id: 'cup',
      name: 'Cup',
      kind: 'interface',
      x: 38,
      y: 30,
      fields: [],
      methods: [{ visibility: '+', name: 'fill', params: 'drink: String', returns: 'String', isAbstract: true }],
    },
    { id: 'saucer', name: 'Saucer', kind: 'class', x: 18, y: 42, fields: [], methods: [] },
    { id: 'lid', name: 'SipLid', kind: 'class', x: 68, y: 42, fields: [], methods: [] },
    {
      id: 'cover',
      name: 'Cover',
      kind: 'interface',
      x: 44,
      y: 44,
      fields: [],
      methods: [{ visibility: '+', name: 'fit', params: '', returns: 'String', isAbstract: true }],
    },
  ],
  relations: [
    { id: 'r-mug', from: 'mug', to: 'cup', kind: 'realization' },
    { id: 'r-paper', from: 'paper', to: 'cup', kind: 'realization' },
    { id: 'r-saucer', from: 'saucer', to: 'cover', kind: 'realization' },
    { id: 'r-lid', from: 'lid', to: 'cover', kind: 'realization' },
    { id: 'r-dinein', from: 'dinein', to: 'kit', kind: 'realization' },
    { id: 'r-takeaway', from: 'takeaway', to: 'kit', kind: 'realization' },
    { id: 'c-mug', from: 'dinein', to: 'mug', kind: 'dependency' },
    { id: 'c-saucer', from: 'dinein', to: 'saucer', kind: 'dependency' },
    { id: 'c-paper', from: 'takeaway', to: 'paper', kind: 'dependency' },
    { id: 'c-lid', from: 'takeaway', to: 'lid', kind: 'dependency' },
  ],
  stages: [
    {
      caption: 'The products: one interface for each kind of part, Cup and Cover, and a class for each family.',
      add: ['cup', 'mug', 'paper', 'cover', 'saucer', 'lid', 'r-mug', 'r-paper', 'r-saucer', 'r-lid'],
      focus: ['cup', 'cover'],
    },
    { caption: 'The abstract factory: ServingKit has one creation method for each kind of part.', add: ['kit'], focus: ['kit'] },
    {
      caption: 'The concrete factories: each kit creates the parts of one family, shown by its dashed arrows.',
      add: ['dinein', 'takeaway', 'r-dinein', 'r-takeaway', 'c-mug', 'c-saucer', 'c-paper', 'c-lid'],
      focus: ['dinein', 'takeaway'],
    },
  ],
};

/** Step 1: Barista picks each part on its own. */
const painDiagram: UmlDiagram = {
  classes: [
    {
      id: 'barista',
      name: 'Barista',
      kind: 'class',
      x: 2,
      y: 12,
      fields: [{ visibility: '-', name: 'station', type: 'String', isFinal: true }],
      methods: [
        { visibility: '+', name: 'serve', params: 'drink: String', returns: 'String' },
        { visibility: '-', name: 'cupFor', params: 'station: String', returns: 'Cup', isStatic: true },
        { visibility: '-', name: 'coverFor', params: 'station: String', returns: 'Cover', isStatic: true },
      ],
    },
    { id: 'mug', name: 'CeramicMug', kind: 'class', x: 46, y: 2, fields: [], methods: [] },
    { id: 'paper', name: 'PaperCup', kind: 'class', x: 46, y: 10, fields: [], methods: [] },
    { id: 'saucer', name: 'Saucer', kind: 'class', x: 46, y: 20, fields: [], methods: [] },
    { id: 'lid', name: 'SipLid', kind: 'class', x: 46, y: 28, fields: [], methods: [] },
    {
      id: 'cup',
      name: 'Cup',
      kind: 'interface',
      x: 70,
      y: 4,
      fields: [],
      methods: [{ visibility: '+', name: 'fill', params: 'drink: String', returns: 'String', isAbstract: true }],
    },
    { id: 'cover', name: 'Cover', kind: 'interface', x: 70, y: 22, fields: [], methods: [{ visibility: '+', name: 'fit', params: '', returns: 'String', isAbstract: true }] },
  ],
  relations: [
    { id: 'n-mug', from: 'barista', to: 'mug', kind: 'dependency' },
    { id: 'n-paper', from: 'barista', to: 'paper', kind: 'dependency' },
    { id: 'n-saucer', from: 'barista', to: 'saucer', kind: 'dependency' },
    { id: 'n-lid', from: 'barista', to: 'lid', kind: 'dependency' },
    { id: 'r-mug', from: 'mug', to: 'cup', kind: 'realization' },
    { id: 'r-paper', from: 'paper', to: 'cup', kind: 'realization' },
    { id: 'r-saucer', from: 'saucer', to: 'cover', kind: 'realization' },
    { id: 'r-lid', from: 'lid', to: 'cover', kind: 'realization' },
  ],
};

/** Step 4: one takeaway order, every part from the same kit. */
const takeawaySequence: SequenceSpec = {
  participants: [
    { id: 'main', label: 'main: Main' },
    { id: 'barista', label: 'window: Barista' },
    { id: 'kit', label: 'kit: TakeawayKit' },
    { id: 'cup', label: 'cup: PaperCup' },
    { id: 'lid', label: 'cover: SipLid' },
  ],
  messages: [
    {
      from: 'main',
      to: 'barista',
      label: 'serve("Mocha")',
      kind: 'sync',
      caption: "The takeaway window's barista serves a mocha. It was handed a TakeawayKit when the station was set up.",
    },
    { from: 'barista', to: 'kit', label: 'cup()', kind: 'sync', caption: 'Barista asks its kit for a cup. It knows only the ServingKit interface.' },
    { from: 'kit', to: 'cup', label: 'new PaperCup()', kind: 'create', caption: 'The kit decides: drinks to go get a paper cup.' },
    { from: 'kit', to: 'barista', label: 'cup', kind: 'return', caption: 'Barista gets the cup back as a Cup, not as a PaperCup.' },
    { from: 'barista', to: 'kit', label: 'cover()', kind: 'sync', caption: 'Then it asks for a cover, from the same kit.' },
    { from: 'kit', to: 'lid', label: 'new SipLid()', kind: 'create', caption: 'The same kit, so the cover matches the cup by construction.' },
    { from: 'kit', to: 'barista', label: 'cover', kind: 'return', caption: 'The second part comes back as a Cover.' },
    {
      from: 'barista',
      to: 'main',
      label: '"Mocha in a paper cup, with a sip lid"',
      kind: 'return',
      caption: 'Barista fills the cup and fits the cover. Hand it a DineInKit instead and every part changes together, with no switch anywhere.',
    },
  ],
};

/** Step 5: Abstract Factory is for sets; the other creational patterns cover the rest. */
const creationalTree: DecisionNode = {
  id: 'what',
  question: 'What are you creating?',
  options: [
    {
      label: 'One object',
      next: {
        id: 'who',
        question: 'What chooses its class?',
        options: [
          {
            label: 'Input data',
            next: {
              id: 'simple',
              recommendation: 'A simple factory',
              reason: 'A code from a form or a file picks the class, so one factory reads it, builds the object and fails fast on an unknown code.',
            },
          },
          {
            label: 'A subclass',
            next: {
              id: 'fm',
              recommendation: 'Factory Method',
              reason: 'A parent class runs shared steps and each subclass overrides one creation method, as the checkouts of lesson 5.3 do.',
            },
          },
        ],
      },
    },
    {
      label: 'A matching set',
      next: {
        id: 'af',
        recommendation: 'Abstract Factory',
        reason: 'Several parts must come from one family, so one factory object makes all of them and the client takes every part from it.',
      },
    },
    {
      label: 'One complex object',
      next: {
        id: 'builder',
        recommendation: 'Builder',
        reason: 'Many optional parts are collected step by step and checked before the object exists. Lesson 5.5 covers it.',
      },
    },
  ],
};

const PAIN_ORDER = ['Cup.java', 'CeramicMug.java', 'PaperCup.java', 'Cover.java', 'Saucer.java', 'SipLid.java', 'Barista.java', 'Main.java'];
const EXAMPLE_ORDER = [
  'ServingKit.java',
  'DineInKit.java',
  'TakeawayKit.java',
  'Cup.java',
  'CeramicMug.java',
  'PaperCup.java',
  'Cover.java',
  'Saucer.java',
  'SipLid.java',
  'Barista.java',
  'Main.java',
];
const SNAPSHOT_ORDER = [
  'ServingKit.java',
  'DineInKit.java',
  'TakeawayKit.java',
  'DeliveryKit.java',
  'Cup.java',
  'CeramicMug.java',
  'PaperCup.java',
  'SealedCup.java',
  'Cover.java',
  'Saucer.java',
  'SipLid.java',
  'TamperSeal.java',
  'Barista.java',
  'BaristaTest.java',
  'DeliveryKitTest.java',
];

const before = unitFiles(`${U}/before`, { order: SNAPSHOT_ORDER });
const beforeChanged = unitFiles(`${U}/before-changed`, { order: SNAPSHOT_ORDER });
const after = unitFiles(`${U}/after`, { order: SNAPSHOT_ORDER });
const afterChanged = unitFiles(`${U}/after-changed`, { order: SNAPSHOT_ORDER });

export const abstractFactoryLesson: StandardLesson = {
  id: 'abstract-factory',
  module: 'm5',
  order: 4,
  number: '5.4',
  title: 'Abstract Factory, or making parts that always match',
  idea: 'When several objects must come from the same family, one factory object with a creation method per part hands them all out, so the parts always match and the client never names a concrete class.',
  minutes: 12,
  prerequisites: ['factory-method', 'program-to-interface', 'abstract-vs-interface'],
  outcomes: [
    'Recognize a family of related objects that must be used together, and give it an abstract factory.',
    'Implement concrete factories and inject one, so every part a client uses comes from the same family.',
    'Explain what Abstract Factory makes cheap and what it makes costly, and how it differs from Factory Method.',
  ],
  analogy: {
    title: 'Furniture sold as matching collections',
    body: 'A furniture shop sells collections: an oak table with oak chairs and an oak shelf, or a white set in the same shapes. Buy everything from one collection and it all goes together, without you checking each piece.\n\nThe shop never sells you a table and asks you to find matching chairs yourself. Abstract Factory is the collection: pick it once, and every piece comes from it.',
  },
  pain: {
    story:
      'Daily Grind serves drinks two ways: at a table, in a ceramic mug on a saucer, and to go, in a paper cup with a sip lid. `Barista` picks the cup in one method and the cover in another, each with its own switch on the station. The parts have always matched, and the tests pass.',
    code: unitFiles(`${U}/pain`, { order: PAIN_ORDER }),
    changeRequest: '"Start delivery orders: a sealed delivery cup with a tamper-proof seal."',
    hurts: [
      'Delivery needs a new case in `cupFor` and another in `coverFor`. Miss the second and the `default` hands every delivery a sip lid, and it all still compiles.',
      'Nothing in the code says a mug belongs with a saucer. The two switches agree only because someone kept them in step.',
      'A third kind of part, such as a stirrer, would add a third switch over the same list of stations.',
    ],
  },
  steps: [
    {
      title: 'Parts that must match',
      md: 'A mug comes with a saucer, and a paper cup with a sip lid. Parts like these form a [[product family]]: objects designed to be used together. `Barista` creates each part on its own, so the only thing keeping a mug away from a sip lid is two switches that happen to agree.',
      diagram: { kind: 'uml', diagram: painDiagram, caption: 'Barista creates every concrete part itself, choosing the cup and the cover separately.', title: 'Barista before the refactor' },
    },
    {
      title: 'One creation method per kind of part',
      md: 'The [[abstract-factory|Abstract Factory]] pattern gives the family a name: an [[interface]], `ServingKit`, with one creation method for each kind of part, `cup()` and `cover()`. The parts stay behind their own interfaces, `Cup` and `Cover`, so the code that uses them never names a concrete class.',
      diagram: {
        kind: 'uml',
        diagram: abstractFactoryDiagram,
        stage: 1,
        caption: '`ServingKit` plays the abstract factory role, and `Cup` and `Cover` are the abstract products.',
        title: 'The abstract factory and its products',
      },
    },
    {
      title: 'One class per family',
      md: 'Each family becomes one concrete factory. `DineInKit` makes a `CeramicMug` and a `Saucer`, and `TakeawayKit` makes a `PaperCup` and a `SipLid`. The family is chosen once, when a kit is picked; after that, every part comes from the same kit and matches by construction.',
      diagram: {
        kind: 'uml',
        diagram: abstractFactoryDiagram,
        stage: 2,
        caption: '`DineInKit` and `TakeawayKit` are the concrete factories, and each creates the concrete products of its own family.',
        title: 'The Abstract Factory structure',
      },
    },
    {
      title: 'Watch it run',
      md: '`Barista` now receives one `ServingKit` through its constructor, which is [[constructor injection]], and asks it for every part. The takeaway window is set up with a `TakeawayKit`, so whatever it serves gets a paper cup and a sip lid. `Barista` has no switch left, and it names no concrete part.',
      diagram: { kind: 'sequence', spec: takeawaySequence, caption: 'One takeaway order: two parts, one kit.', title: 'Sequence of a takeaway order' },
    },
    {
      title: 'Which creational pattern fits?',
      md: 'Abstract Factory is for sets. When you make one object whose class varies, a [[factory|simple factory]] or [[factory-method|Factory Method]] is enough, and when one object has many optional parts, use Builder from [lesson 5.5](/learn/m5/builder). Know the cost too: a new family is cheap, but a new kind of part changes `ServingKit` and every kit.',
      diagram: { kind: 'decision', title: 'Which creational pattern fits?', tree: creationalTree, caption: 'Answer each question; the path ends in a pattern and the reason for it.' },
      callout: {
        tone: 'intuition',
        md: 'Each method of an abstract factory is a small factory method. The pattern is what you get when several of them must agree, so they live together in one object you can swap whole.',
      },
    },
  ],
  example: {
    intro: 'The abstract factory and its two kits, the two kinds of part with a class per family, and the barista that uses them. Turn on line notes for the role each file plays.',
    files: unitFiles(`${U}/example`, { order: EXAMPLE_ORDER }),
    mainClass: 'dailygrind.serving.Main',
    lineNotes: {
      'dailygrind/serving/ServingKit.java:4': 'The abstract factory: one creation method for each kind of part.',
      'dailygrind/serving/ServingKit.java:7': 'A new kind of part, such as a stirrer, would add a method here and an edit in every kit. That is the cost of the pattern.',
      'dailygrind/serving/DineInKit.java:4': 'A concrete factory, one per family. The family is the class itself.',
      'dailygrind/serving/DineInKit.java:7': 'The only place in the design that knows a dine-in drink gets a ceramic mug.',
      'dailygrind/serving/TakeawayKit.java:12': 'The cover comes from the same class as the cup, so a paper cup always gets a sip lid.',
      'dailygrind/serving/Cup.java:4': 'An abstract product. Whatever the family, every cup looks like this to Barista.',
      'dailygrind/serving/Cover.java:4': 'The second abstract product. Each kind of part gets its own interface.',
      'dailygrind/serving/Barista.java:7': 'The client holds one kit, received through its constructor. It never sees a concrete part.',
      'dailygrind/serving/Barista.java:14': 'Every part comes from the same kit. That one habit keeps the parts matching.',
      'dailygrind/serving/Main.java:6': 'The family is chosen once, where the station is set up. Nothing after this line knows which kit it holds.',
    },
    output: unitOutput(`${U}/example`),
  },
  beforeAfter: {
    intro: 'Here are the serving parts written both ways, each with its test: two switches inside `Barista`, and one kit per family. Then delivery orders arrive.',
    changeRequest: '"Start delivery orders: a sealed delivery cup with a tamper-proof seal."',
    before,
    beforeChanged,
    after,
    afterChanged,
    filesTouched: { before: countTouched(before, beforeChanged), after: countTouched(after, afterChanged) },
    summary:
      'Before, delivery edits both switches in `Barista` and its test, and forgetting either one still compiles. After, delivery adds `DeliveryKit`, its two parts and a test, and edits no existing file.',
  },
  exerciseId: 'abstract-factory-payment-provider',
  visualizerIds: [],
  tryIt:
    'Daily Grind takes card payments through a `PaymentProvider`, a factory that hands out a matching client, validator and refunder. Add the mobile-wallet family, `WalletProvider` and its three parts, without touching `PaymentDesk`. The tests check that the parts work together, and a design check makes sure no wallet class reaches for a card class.',
  whenToUse: {
    useWhen: [
      'Several parts must come from the same family, such as a payment client, validator and refunder from one provider.',
      'The family is chosen once, from configuration or per station, and the rest of the code should not know which one it got.',
      'New families arrive more often than new kinds of part.',
    ],
    avoidWhen: [
      'There is only one kind of product. A simple factory or Factory Method is enough.',
      'New kinds of part keep arriving. Each one changes the factory interface and every concrete factory.',
      'The parts never need to match. Create each one on its own.',
    ],
    costs: [
      'A new kind of part changes the factory interface and every concrete factory.',
      'Many small classes: one per part per family, plus the factories themselves.',
      'Concrete classes hide behind two layers of interfaces, so reading the code takes more hops.',
    ],
    alternatives: [
      'A simple factory or Factory Method, when there is one kind of product.',
      'A record of parts, such as `record ServingKit(Cup cup, Cover cover)`, when each family is a fixed set built once.',
      'Separate factories, when the parts never need to match.',
    ],
    comparison: {
      caption: 'Three ways to choose the cup and the cover, compared.',
      columns: ['Approach', 'A new family costs', 'A new kind of part costs', 'Can the parts mismatch?'],
      rows: [
        ['A switch per part', 'An edit in every switch', 'A new switch', 'Yes, silently'],
        ['Abstract Factory', 'New classes and no edits', 'An edit in the interface and every factory', 'Only if a client mixes two kits'],
        ['A record of parts', 'A new record value', 'A new field in every value', 'Only if a value is built wrongly'],
      ],
    },
  },
  inTheJdk: [
    {
      api: '`java.sql.Connection`',
      explanation:
        "In the Java Development Kit (JDK), a Java Database Connectivity (JDBC) connection is an abstract factory. Each driver's `Connection` creates `Statement`, `PreparedStatement` and `Blob` objects that belong to that driver, and your code sees only the interfaces.",
    },
    {
      api: '`java.nio.file.FileSystem`',
      explanation:
        'Each file system makes its own matching `Path`, `PathMatcher` and `WatchService` objects through `getPath`, `getPathMatcher` and `newWatchService`. A path from a zip file system belongs to that file system, not to the default one.',
    },
  ],
  interview: {
    whenToMention:
      'When the prompt has interchangeable providers or platforms whose parts must be used together: payment providers with a client, a validator and a refunder, or storage back ends with a reader and a writer. Say that one factory per family hands out every part, so the parts cannot be mixed by accident.',
    sayItLikeThis: [
      "Each payment provider needs a client, a validator and a refunder that work together, so I'll define a `PaymentProvider` factory with one method per part.",
      'The checkout gets one provider through its constructor, and every part it uses comes from that provider.',
      "A new provider is one new family of classes. A new kind of part would touch every provider, so I'll settle the parts early.",
    ],
    followUps: [
      {
        q: 'How is Abstract Factory different from Factory Method?',
        a: 'Factory Method is one overridable method that makes one product, and it works through inheritance. Abstract Factory is an object with several creation methods that make a family of matching products, and you pass that object in.',
      },
      {
        q: 'What does Abstract Factory make hard?',
        a: 'Adding a new kind of product. The factory interface gains a method, and every concrete factory must implement it. Adding a new family, by contrast, is new classes and no edits.',
      },
      {
        q: 'How would you choose the factory at run time?',
        a: 'Once, at startup or per request, from configuration: a simple factory or a map from provider name to factory, then inject it. After that, nothing in the code looks at the provider name again.',
      },
    ],
    redFlags: [
      'A client that takes some parts from the factory and builds others with new.',
      'A factory interface with a single creation method; that is a simple factory or Factory Method.',
      "Product classes from one family that reach for another family's classes.",
      'Switching on the provider name in several places after the factory exists.',
    ],
  },
  mistakes: [
    'Taking parts from two factories in one place. Pass one factory around, and take every part from it.',
    'A factory interface that grows a method for every new idea. Keep it to the parts that really must match.',
    'Using Abstract Factory for a single product. With one product, a simple factory or Factory Method is enough.',
    "Letting a product reach for parts of another family. Each family should know only its own classes.",
  ],
  quiz: [
    {
      kind: 'predictOutput',
      id: 'af-q1',
      prompt: 'Each kit makes a matching cup and cover. The last line takes parts from two kits. What does the program print?',
      snippetId: 'abstract-factory-mixed-kits',
      distractors: ['mug + saucer\npaper cup + lid\nmug + saucer', 'mug + saucer\npaper cup + lid\npaper cup + lid', 'mug + saucer\nmug + saucer\nmug + lid'],
      distractorWhy: [
        'Nothing in the factories corrects a mix. The last line asks the dine-in kit for a cup and the takeaway kit for a cover, and gets exactly that.',
        "The cup comes from `counter`, the dine-in kit, so it is a mug; only the cover comes from the takeaway kit.",
        '`serve(window)` uses the takeaway kit for both parts, so the second line is a paper cup with a lid.',
      ],
      why: 'Taking both parts from one kit always gives a matching pair. The pattern makes matching the easy path, not the only path: the last line mixes two kits and gets a mug with a lid.',
    },
    {
      kind: 'single',
      id: 'af-q2',
      prompt: 'What does Abstract Factory add that Factory Method does not?',
      options: [
        {
          text: 'A way to make several related objects that must be used together, chosen as one family',
          correct: true,
          why: 'One factory object creates every part of a family, so swapping the factory swaps all the parts together.',
        },
        { text: 'A way to make exactly one instance of a class', correct: false, why: 'That is Singleton, which controls how many instances exist, not which family they come from.' },
        { text: 'A way to build one object step by step', correct: false, why: 'That is Builder, which assembles one complex object before handing it over.' },
        { text: 'A way to let subclasses override a creation method', correct: false, why: 'That is Factory Method itself. Abstract Factory works by passing in a whole factory object.' },
      ],
    },
    {
      kind: 'single',
      id: 'af-q3',
      prompt: 'Daily Grind now wants a stirrer in every kit. With Abstract Factory in place, what has to change?',
      options: [
        {
          text: '`ServingKit`, plus every concrete kit',
          correct: true,
          why: 'The interface gains a stirrer() method, and every kit must implement it. A new kind of part is the change this pattern makes costly.',
        },
        { text: 'Only a new Stirrer interface and its classes', correct: false, why: 'Something has to create the stirrers, and the kits are the only creators, so they must change too.' },
        { text: 'Only `Barista`', correct: false, why: 'Barista can only ask its kit for parts the kit offers, so the kits come first.' },
        { text: 'Nothing; the pattern is open to every kind of change', correct: false, why: 'It is open to new families, not to new kinds of part. Every design makes some changes cheap and others costly.' },
      ],
    },
    {
      kind: 'multi',
      id: 'af-q4',
      prompt: 'Which of these call for Abstract Factory?',
      options: [
        {
          text: 'A payment client, validator and refunder that must all come from the same provider',
          correct: true,
          why: 'Three kinds of part, one family per provider, and mixing providers would break payments.',
        },
        { text: 'Choosing one pricing rule for each order', correct: false, why: 'One varying behavior chosen by the caller is Strategy. There is no family of parts.' },
        { text: 'A dine-in or takeaway set with a matching cup and cover', correct: true, why: 'The parts belong together, and the family is chosen once per station.' },
        { text: 'Building an order with many optional extras', correct: false, why: 'One complex object assembled step by step calls for Builder.' },
        { text: 'Sharing one order-number counter between every till', correct: false, why: 'That is about how many instances exist, which is the question Singleton or injection answers.' },
      ],
    },
    {
      kind: 'single',
      id: 'af-q5',
      prompt: 'How should `Barista` get its parts?',
      options: [
        {
          text: 'From one ServingKit received through its constructor, chosen where the station is set up',
          correct: true,
          why: 'The family is chosen once, outside Barista, and every part comes from that one kit.',
        },
        { text: 'By calling new TakeawayKit() inside serve()', correct: false, why: 'That hard-codes one family into Barista, so the dine-in counter could never use it.' },
        { text: 'By switching on a station code in each method', correct: false, why: 'That is the pain this lesson started with: one switch per part, free to drift apart.' },
        { text: 'By taking each part from whichever kit offers the best one', correct: false, why: 'Mixing kits is exactly how a mug ends up with a sip lid.' },
      ],
    },
  ],
  takeaways: [
    'Abstract Factory makes families of related objects that must be used together, with one creation method per kind of part.',
    'A client receives one factory and takes every part from it, so the parts always match.',
    'A new family is cheap and needs no edits; a new kind of part is costly, because every factory changes.',
  ],
  deeper: [
    {
      title: 'new families versus new kinds of part',
      blocks: [
        {
          kind: 'prose',
          md: 'Abstract Factory makes one kind of change cheap and the other costly. A new family is new classes only, while a new kind of part, such as a stirrer, adds a method to `ServingKit` and an edit in every kit. This is the [[expression problem]] again: choose the design that makes your most frequent change cheap.',
        },
        {
          kind: 'callout',
          tone: 'simplification',
          md: 'Real serving kits have more parts, and some parts are shared between families, such as napkins. A family may reuse a product class from another family; what matters is that one factory hands out the whole set.',
        },
      ],
    },
    {
      title: 'choosing the family at run time',
      blocks: [
        {
          kind: 'prose',
          md: 'Something still picks the kit: `Main` for a fixed station, or a [[registry]] such as `Map<Station, ServingKit>` when the station arrives as data. Choose once, at the edge, and pass the kit in. Switching on the station again deeper in the code would undo the pattern.',
        },
      ],
    },
    {
      title: 'thread safety',
      blocks: [
        {
          kind: 'prose',
          md: 'A kit that builds new parts on each call and holds no fields is [[thread-safe]], so one kit can serve every barista at once. If a kit hands out shared parts instead, to save building them, those parts must be [[immutable]] or guarded like any other shared object.',
        },
      ],
    },
    {
      title: 'modern Java: sealed products and records of parts',
      blocks: [
        {
          kind: 'prose',
          md: 'Since Java 17 you can seal a product interface, as in `sealed interface Cup permits CeramicMug, PaperCup`, so the compiler knows every cup. That suits families that rarely change, but it reverses the trade-off: each new family then edits the `permits` list. When the families differ only in which parts they hold, a record such as `record ServingKit(Cup cup, Cover cover)` with one constant per family is lighter than a class per kit. Both build on the [[sealed type]] and record features of modern Java.',
        },
      ],
    },
    {
      title: 'the classic forms for older Java',
      blocks: [
        {
          kind: 'prose',
          md: 'The pain code uses [[switch expression|switch expressions]], standard since Java 14. On older Java each one is a switch statement such as `case "DINE_IN": return new CeramicMug();`, with a `default` that throws. Everything else in this lesson, interfaces and plain classes, works on any version of Java.',
        },
      ],
    },
  ],
  flashcards: [
    { front: 'What problem does Abstract Factory solve?', back: 'Creating a family of related objects that must be used together, without the client naming any concrete class.' },
    { front: 'What are the roles in Abstract Factory?', back: 'An abstract factory interface, one concrete factory per family, abstract products, concrete products, and the client.' },
    { front: 'What does Abstract Factory make easy, and what does it make hard?', back: 'A new family is easy: new classes, no edits. A new kind of product is hard: the interface and every factory change.' },
    { front: 'Abstract Factory versus Factory Method?', back: 'Abstract Factory is an object with several creation methods for a matching family, passed in. Factory Method is one method that subclasses override.' },
    { front: 'Name an Abstract Factory in the JDK.', back: "java.sql.Connection: each driver's connection creates statements and other objects that belong to that driver." },
    { front: 'Does Abstract Factory stop a client from mixing families?', back: 'Not by force. It makes matching the easy path; the client must take every part from the one factory it was given.' },
  ],
  glossaryTerms: [
    'abstract-factory',
    'product-family',
    'factory-method',
    'factory',
    'creational-pattern',
    'interface',
    'constructor-injection',
    'expression-problem',
    'registry',
    'thread-safe',
    'immutable',
    'sealed-type',
    'switch-expression',
  ],
  related: ['factory-method', 'builder', 'strategy', 'bridge', 'dip', 'program-to-interface'],
};

export default abstractFactoryLesson;
