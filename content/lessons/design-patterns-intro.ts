import type { Block, DecisionNode, Question, SequenceSpec, StandardLesson, UmlDiagram } from '../types';
import { countTouched, unitFiles, unitOutput } from '../java';

const U = 'lessons/lesson-5-1-design-patterns-intro';

/** The till: Strategy where promotions really vary, and a plain enum where sizes do not. */
export const tillDiagram: UmlDiagram = {
  classes: [
    {
      id: 'till',
      name: 'Till',
      kind: 'class',
      x: 2,
      y: 2,
      fields: [{ visibility: '-', name: 'promotion', type: 'Promotion', isFinal: true }],
      methods: [
        { visibility: '+', name: 'Till', params: 'promotion: Promotion', returns: '' },
        { visibility: '+', name: 'priceCents', params: 'base: long, size: CupSize', returns: 'long' },
      ],
    },
    {
      id: 'promotion',
      name: 'Promotion',
      kind: 'interface',
      x: 62,
      y: 2,
      fields: [],
      methods: [{ visibility: '+', name: 'apply', params: 'priceCents: long', returns: 'long', isAbstract: true }],
    },
    {
      id: 'happy',
      name: 'HappyHour',
      kind: 'class',
      x: 62,
      y: 20,
      fields: [{ visibility: '-', name: 'PERCENT_OFF', type: 'long', isStatic: true, isFinal: true }],
      methods: [{ visibility: '+', name: 'apply', params: 'priceCents: long', returns: 'long' }],
    },
    {
      id: 'cupsize',
      name: 'CupSize',
      kind: 'enum',
      x: 2,
      y: 20,
      constants: ['SMALL', 'MEDIUM', 'LARGE'],
      fields: [{ visibility: '-', name: 'surchargeCents', type: 'long', isFinal: true }],
      methods: [{ visibility: '+', name: 'priceCents', params: 'base: long', returns: 'long' }],
    },
  ],
  relations: [
    { id: 'holds', from: 'till', to: 'promotion', kind: 'association', navigable: true, label: 'promotion', toMultiplicity: '1' },
    { id: 'r-happy', from: 'happy', to: 'promotion', kind: 'realization' },
    { id: 'sizes', from: 'till', to: 'cupsize', kind: 'dependency', label: 'prices with' },
  ],
  stages: [
    { caption: 'Intent: let marketing add promotions without editing the till. The strategy role is one interface.', add: ['promotion'], focus: ['promotion'] },
    { caption: 'Each promotion plays the concrete strategy role: a small class that implements the interface.', add: ['happy', 'r-happy'], focus: ['happy'] },
    { caption: 'Till plays the context role: it holds a Promotion and never names a concrete one.', add: ['till', 'holds'], focus: ['till', 'holds'] },
    { caption: 'CupSize plays no role in any pattern. Sizes are a closed set of values, so they stay an enum.', add: ['cupsize', 'sizes'], focus: ['cupsize'] },
  ],
};

/** The plain design: one enum and the board that lists it. */
const plainDiagram: UmlDiagram = {
  classes: [
    {
      id: 'board',
      name: 'MenuBoard',
      kind: 'class',
      x: 2,
      y: 2,
      fields: [],
      methods: [{ visibility: '+', name: 'lines', params: 'drink: String, basePriceCents: long', returns: 'List<String>' }],
    },
    {
      id: 'cupsize',
      name: 'CupSize',
      kind: 'enum',
      x: 12,
      y: 16,
      constants: ['SMALL', 'MEDIUM', 'LARGE'],
      fields: [{ visibility: '-', name: 'surchargeCents', type: 'long', isFinal: true }],
      methods: [{ visibility: '+', name: 'priceCents', params: 'basePriceCents: long', returns: 'long' }],
    },
  ],
  relations: [{ id: 'lists', from: 'board', to: 'cupsize', kind: 'dependency', label: 'values()' }],
};

/** Step 2: which family a problem belongs to. */
const familyTree: DecisionNode = {
  id: 'about',
  question: 'What is the problem about?',
  options: [
    {
      label: 'Making objects',
      next: {
        id: 'creational',
        recommendation: 'A creational pattern',
        reason: 'Creational patterns decide how objects get made and who makes them: Singleton, Factory Method, Abstract Factory, Builder and Prototype.',
      },
    },
    {
      label: 'Combining objects',
      next: {
        id: 'structural',
        recommendation: 'A structural pattern',
        reason: 'Structural patterns wrap, adapt or combine objects into bigger structures: Adapter, Bridge, Composite, Decorator, Facade, Flyweight and Proxy.',
      },
    },
    {
      label: 'Sharing the work',
      next: {
        id: 'behavioral',
        recommendation: 'A behavioral pattern',
        reason:
          'Behavioral patterns split work between objects and decide how they talk: Chain of Responsibility, Command, Interpreter, Iterator, Mediator, Memento, Observer, State, Strategy, Template Method and Visitor.',
      },
    },
    {
      label: 'Only a value',
      next: {
        id: 'none',
        recommendation: 'No pattern',
        reason: 'When only a number or a name changes, a constant, a parameter or an enum does the job. A pattern would add classes and nothing else.',
      },
    },
  ],
};

/** Step 5: whether a problem needs a pattern at all. */
const whenTree: DecisionNode = {
  id: 'today',
  question: 'Is the problem in your code today?',
  options: [
    {
      label: 'Not yet',
      next: {
        id: 'wait',
        recommendation: 'Write the plain code',
        reason: 'A guessed need is often wrong, and the pattern costs classes now. Refactor to the pattern when the second case actually arrives.',
      },
    },
    {
      label: 'Yes',
      next: {
        id: 'plain',
        question: 'Would a method, enum or parameter solve it?',
        options: [
          {
            label: 'Yes',
            next: {
              id: 'tool',
              recommendation: 'Use the plain tool',
              reason: 'Three cup sizes are three numbers, so an enum holds them in one file. Simple code is quicker to read and to change.',
            },
          },
          {
            label: 'No',
            next: {
              id: 'intent',
              question: "Does a pattern's intent match the problem?",
              options: [
                {
                  label: 'Yes',
                  next: {
                    id: 'use',
                    recommendation: 'Use that pattern, by name',
                    reason: "Promotions that change every month match Strategy's intent. Saying its name tells readers the roles and the trade-offs in one word.",
                  },
                },
                {
                  label: 'No',
                  next: {
                    id: 'own',
                    recommendation: 'Design it plainly',
                    reason: 'A pattern is a tool, not a goal. Well-named classes with clear jobs need no pattern name.',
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

/** Step 3: one price through the forced design. */
const forcedSequence: SequenceSpec = {
  participants: [
    { id: 'main', label: 'main: Main' },
    { id: 'board', label: 'board: MenuBoard' },
    { id: 'factory', label: 'SizePricingFactory' },
    { id: 'medium', label: 'pricing: MediumPricing' },
  ],
  messages: [
    { from: 'main', to: 'board', label: 'lines("Latte", 400)', kind: 'sync', caption: 'Main asks the board for the latte row.' },
    { from: 'board', to: 'factory', label: 'create("MEDIUM")', kind: 'sync', caption: 'For each size code, the board asks the factory for a pricing object. Follow the medium one.' },
    { from: 'factory', to: 'medium', label: 'new MediumPricing()', kind: 'create', caption: 'The switch picks a class and builds a new object whose only job is to hold the number 50.' },
    { from: 'factory', to: 'board', label: 'pricing', kind: 'return', caption: 'The factory hands the new object back.' },
    { from: 'board', to: 'medium', label: 'priceCents(400)', kind: 'sync', caption: 'The board asks that object for the price.' },
    { from: 'medium', to: 'board', label: '450', kind: 'return', caption: 'Four objects and a fresh allocation, to add 50 to 400. The small and large rows make the same trip.' },
    {
      from: 'board',
      to: 'main',
      label: 'lines',
      kind: 'return',
      caption: 'The plain design gets the same price from CupSize.MEDIUM.priceCents(400): one call, and no new object.',
    },
  ],
};

const FAMILY_OPTIONS = ['A creational pattern', 'A structural pattern', 'A behavioral pattern', 'No pattern: plain code'] as const;

/** A "which family?" scenario: one option per family, each with its own reason. */
function familyCheck(id: string, prompt: string, correct: (typeof FAMILY_OPTIONS)[number], why: [string, string, string, string]): Block {
  const question: Question = {
    kind: 'single',
    id,
    prompt,
    options: FAMILY_OPTIONS.map((text, i) => ({ text, correct: text === correct, why: why[i] ?? '' })),
  };
  return { kind: 'quickCheck', question };
}

const PAIN_ORDER = ['SizePricing.java', 'SmallPricing.java', 'MediumPricing.java', 'LargePricing.java', 'SizePricingFactory.java', 'MenuBoard.java', 'Main.java'];
const BEFORE_ORDER = [...PAIN_ORDER.slice(0, 4), 'ExtraLargePricing.java', 'SizePricingFactory.java', 'MenuBoard.java', 'MenuBoardTest.java'];
const AFTER_ORDER = ['CupSize.java', 'MenuBoard.java', 'MenuBoardTest.java'];
const EXAMPLE_ORDER = ['CupSize.java', 'Promotion.java', 'HappyHour.java', 'Till.java', 'Main.java'];

const before = unitFiles(`${U}/before`, { order: BEFORE_ORDER });
const beforeChanged = unitFiles(`${U}/before-changed`, { order: BEFORE_ORDER });
const after = unitFiles(`${U}/after`, { order: AFTER_ORDER });
const afterChanged = unitFiles(`${U}/after-changed`, { order: AFTER_ORDER });

export const designPatternsIntroLesson: StandardLesson = {
  id: 'design-patterns-intro',
  module: 'm5',
  order: 1,
  number: '5.1',
  title: 'What design patterns are, and when to leave them out',
  idea: 'A design pattern is a named, proven answer to a problem that keeps coming back, described by its intent, structure and participants; use one when its problem is in your code, not because it exists.',
  minutes: 11,
  prerequisites: ['program-to-interface', 'encapsulate-what-varies', 'ocp'],
  outcomes: [
    'Describe a design pattern by its intent, its structure and its participants.',
    'Sort the 23 classic patterns into the creational, structural and behavioral families.',
    'Spot pattern-itis, and choose the plain design when a pattern would only add classes.',
  ],
  analogy: {
    title: 'Recipes in a cookbook',
    body: "A cookbook holds proven recipes. Each has a name, says what it makes, and lists the ingredients and the steps, so you don't have to invent bread from scratch.\n\nA good cook knows many recipes and picks the one tonight's meal calls for. Nobody cooks every recipe in the book for one dinner, and a sandwich needs no recipe at all.",
  },
  pain: {
    story:
      'A new developer at Daily Grind had just read about design patterns and wanted to use them. The cup sizes became a `SizePricing` interface with one class per size, plus a `SizePricingFactory` that builds the right one from a code. It works, and the tests pass, yet all it holds is three numbers: 0, 50 and 80 cents.\n\nThis is [[pattern-itis]]: patterns used because they exist, not because the problem calls for them.',
    code: unitFiles(`${U}/pain`, { order: PAIN_ORDER }),
    changeRequest: '"Add an extra-large cup: 120 cents more than a small."',
    hurts: [
      'One new size means a new class, a new case in `SizePricingFactory` and a new code in `MenuBoard`: three places for one number.',
      'Forget the list in `MenuBoard` and everything still compiles. The extra-large cup just never shows up on the board.',
      'To learn what a medium costs, you open `MenuBoard`, then the factory, then `MediumPricing`.',
    ],
  },
  steps: [
    {
      title: 'A pattern is a named answer',
      md: 'A [[design pattern]] is a proven answer to a problem that keeps coming back, with a name. Every pattern has three parts: its **intent** (the problem it solves), its **structure** (the classes and arrows) and its **participants** (the role each class plays). Here is Strategy, the subject of [lesson 7.1](/learn/m7/strategy), drawn with the classes of Daily Grind’s till.',
      diagram: {
        kind: 'uml',
        diagram: tillDiagram,
        caption: '`Promotion` plays the strategy role, `HappyHour` a concrete strategy, and `Till` the context. `CupSize` is an enum and plays no role.',
        title: 'The roles of Strategy in the till',
      },
    },
    {
      title: 'Three families of patterns',
      md: 'In 1994 four authors, now called the [[Gang of Four]], collected 23 patterns in the book *Design Patterns*. They sorted them by the kind of problem each one solves. [[creational pattern|Creational patterns]] are about making objects, [[structural pattern|structural patterns]] about fitting objects together, and [[behavioral pattern|behavioral patterns]] about how objects share the work. Pick an answer below to see which patterns sit in each family.',
      diagram: { kind: 'decision', title: 'Which family does a problem belong to?', tree: familyTree, caption: 'Pick what the problem is about; each answer lists the patterns in that family.' },
      callout: {
        tone: 'interview',
        md: 'Interviewers rarely ask you to recite all 23. They listen for whether you can name the problem a pattern solves and what it costs.',
      },
    },
    {
      title: 'Watch a forced pattern run',
      md: 'Back to the cup sizes. Follow one price through the code from the pain section: four objects take part, and a new one is built on every call, just to add 50 cents. Nothing in this run needs a pattern, because nothing varies except a number.',
      diagram: { kind: 'sequence', spec: forcedSequence, caption: 'The medium row of the menu board, one message at a time.', title: 'Sequence of one price through the forced design' },
    },
    {
      title: 'Use the plain tool that fits',
      md: 'Three sizes that differ only by a surcharge are a small, closed set of values. An [[enum]] holds all of them in one file, and `CupSize.values()` lets `MenuBoard` list every size without a second list to keep in step. The design is smaller, and a new size is one new line.',
      diagram: {
        kind: 'umlCode',
        diagram: plainDiagram,
        files: unitFiles(`${U}/after`, { only: ['CupSize.java', 'MenuBoard.java'] }),
        caption: 'Click a class to open its code. One enum replaces the interface, the three classes and the factory.',
        title: 'The plain design and its code',
      },
    },
    {
      title: 'Ask before you reach for a pattern',
      md: "Use a pattern when its problem is in front of you, not before. Promotions that change every month are Strategy's problem, so the till uses it; cup sizes are not, so they stay an enum. Structure added for a need nobody has asked for is [[speculative generality]], and [[yagni|you aren't gonna need it]] is the rule against it.",
      diagram: { kind: 'decision', title: 'Does this problem need a pattern?', tree: whenTree, caption: 'Answer each question; the path ends in what to write, and why.' },
    },
  ],
  example: {
    intro: 'The till from the first step, in full: an enum where the problem is a set of values, and Strategy where the problem really varies. Turn on line notes to see why each part got the design it did.',
    files: unitFiles(`${U}/example`, { order: EXAMPLE_ORDER }),
    mainClass: 'dailygrind.till.Main',
    lineNotes: {
      'dailygrind/till/CupSize.java:4': 'An enum, not a pattern. The sizes are a small, closed set, and they differ only by a number.',
      'dailygrind/till/CupSize.java:6': 'Every size and its surcharge fit on three lines you can read at a glance.',
      'dailygrind/till/CupSize.java:15': 'Behavior can live on the enum, so callers ask the size for its price.',
      'dailygrind/till/Promotion.java:4': 'Promotions are the part that keeps changing, so they get an interface. This is Strategy, used where its problem really exists.',
      'dailygrind/till/HappyHour.java:9': 'Money is a long count of cents. Integer division rounds the discount down.',
      'dailygrind/till/Till.java:7': 'Till knows only the Promotion interface, never a concrete promotion.',
      'dailygrind/till/Till.java:15': 'The plain part and the pattern meet in one line: the size prices the drink, then the promotion discounts it.',
      'dailygrind/till/Main.java:8': '"No discount" is a lambda, so it needs no class of its own.',
      'dailygrind/till/Main.java:10': 'values() lists every size in declaration order, so a new size appears here with no edit.',
    },
    output: unitOutput(`${U}/example`),
  },
  beforeAfter: {
    intro: 'Here is the cup-size code written both ways, each with its test: the forced Strategy-and-factory version and the plain enum. Then the same change request lands on each.',
    changeRequest: '"Add an extra-large cup: 120 cents more than a small."',
    before,
    beforeChanged,
    after,
    afterChanged,
    filesTouched: { before: countTouched(before, beforeChanged), after: countTouched(after, afterChanged) },
    summary:
      'Before, the extra-large cup adds a class and edits `SizePricingFactory`, `MenuBoard` and the test. After, it edits `CupSize` and the test, and the board picks up the new size by itself.',
  },
  exerciseId: null,
  visualizerIds: [],
  tryIt:
    'There is no Java to write in this lesson. Instead, sort six Daily Grind problems into the three families, and spot the one that needs no pattern at all. Every answer explains its reasoning.',
  tryItBlocks: [
    familyCheck(
      'dpi-t1',
      'An order has eight optional parts, such as size, milk, syrup and extra shots, and some combinations are not allowed. Constructors with long parameter lists keep getting the arguments mixed up. Which kind of pattern helps?',
      'A creational pattern',
      [
        'Right. The problem is how to make an order step by step and check it before it exists. That is Builder, a creational pattern.',
        'Structural patterns wrap or combine objects that already exist. Here the trouble is making the object in the first place.',
        'Behavioral patterns split work between living objects. The pain here is in the constructor call.',
        'Eight optional parts with rules between them is a real problem. A plain constructor is exactly what keeps failing.',
      ],
    ),
    familyCheck(
      'dpi-t2',
      "A new card reader arrives with its own class, `CardTerminal`, whose methods don't match the `PaymentGateway` interface the checkout calls. Which kind of pattern helps?",
      'A structural pattern',
      [
        'Nothing new needs to be made in a special way. Both objects exist; they just do not fit together.',
        'Right. A class that translates one interface into another is Adapter, a structural pattern.',
        'Nothing about who does the work changes. The checkout still pays; it only needs the reader to speak its language.',
        "You can't edit `CardTerminal`, so something has to sit in between. That in-between class is a pattern.",
      ],
    ),
    familyCheck(
      'dpi-t3',
      'Marketing adds a new promotion every month, and the checkout code should not change when they do. Which kind of pattern helps?',
      'A behavioral pattern',
      [
        'How promotions are created is not the problem. Which pricing rule runs is.',
        'No objects need wrapping or adapting. The checkout needs a rule it can swap.',
        'Right. Each promotion is a rule behind one interface, and the checkout runs whichever it holds. That is Strategy, a behavioral pattern.',
        'A new rule every month is exactly the kind of variation a pattern is for. An if/else chain would grow with every promotion.',
      ],
    ),
    familyCheck(
      'dpi-t4',
      'Add-ons such as oat milk, an extra shot and caramel wrap a drink, and each one adds to the price without changing the drink class. Which kind of pattern helps?',
      'A structural pattern',
      [
        'The drink is made the normal way. The question is how the add-ons attach to it.',
        'Right. Layers that wrap an object and add to what it does are Decorator, a structural pattern.',
        "Each layer does add to the price, but the pattern's problem is how the layers fit around the drink.",
        'Add-ons combine freely, so one class per combination would multiply fast. Wrapping avoids that.',
      ],
    ),
    familyCheck(
      'dpi-t5',
      'When an order is ready, the kitchen screen, the customer app and the loyalty counter all need to hear about it, and more listeners are coming. Which kind of pattern helps?',
      'A behavioral pattern',
      [
        'No object is hard to create here. The problem is who tells whom about a change.',
        'The listeners are not wrapped or combined into one structure. They each react on their own.',
        'Right. An order that notifies a list of subscribers without knowing what they do is Observer, a behavioral pattern.',
        'Calling three screens by hand from the order would mean editing it for every new listener, which is the problem a pattern solves.',
      ],
    ),
    familyCheck(
      'dpi-t6',
      'Each cup size adds a fixed surcharge to a drink, and the three sizes have not changed in years. Which kind of pattern helps?',
      'No pattern: plain code',
      [
        'Nothing about making objects is hard here. The sizes are three values.',
        'There is nothing to wrap or adapt. The sizes are numbers attached to names.',
        'A class per size with a strategy interface is the pain from this lesson: three classes and a factory for three numbers.',
        'Right. A small, closed set of values is an enum with a field, one file and no pattern.',
      ],
    ),
  ],
  whenToUse: {
    useWhen: [
      'The problem the pattern names is in your code today, such as a rule that changes every month.',
      "Nothing simpler solves it: a constant, a parameter or an enum can't hold what varies.",
      'The pattern removes more pain, such as a repeated switch or a class that must change for every new case, than its extra types cost.',
    ],
    avoidWhen: [
      'The need is only a guess about the future. That is speculative generality; refactor when the need is real.',
      'Only a value changes, such as a surcharge or a percentage. Use a constant, a parameter or an enum.',
      'You are adding it to show that you know it, in code or in an interview.',
    ],
    costs: [
      'More types and more hops between them, so each behavior takes more files to read.',
      'Every participant is a name that readers must learn before the code makes sense.',
      'Patterns stacked on patterns bury a simple idea under machinery.',
    ],
    alternatives: [
      'A constant or a constructor parameter, when only a value varies.',
      'An enum with a field or a method per constant, for a small closed set.',
      'A lambda, when the behavior that varies fits in one method.',
      'Plain code now, refactored toward a pattern once the second case arrives.',
    ],
    comparison: {
      caption: 'The cup sizes, designed both ways.',
      columns: ['Design', 'What you read', 'Adding a size', 'A size you forget to list'],
      rows: [
        ['Strategy and factory', 'An interface, a class per size and a factory', 'A new class, a factory case and a board entry', 'Missing from the board, with no error'],
        ['Enum', 'One enum', 'One new constant', 'Cannot happen: values() lists every size'],
      ],
    },
  },
  inTheJdk: [
    {
      api: '`java.io.InputStreamReader`',
      explanation:
        'A structural pattern in the Java Development Kit (JDK). It adapts a byte stream, an `InputStream`, to the character-based `Reader` interface. That is Adapter.',
    },
    {
      api: '`java.io.BufferedReader` wrapping another `Reader`',
      explanation: 'Also structural: it wraps any reader and adds buffering and `readLine()` without changing the reader inside. That is Decorator.',
    },
    {
      api: '`java.util.Iterator`, returned by every `Collection`',
      explanation: 'Behavioral: it walks a collection one element at a time without showing how the elements are stored. That is Iterator.',
    },
    {
      api: '`java.net.http.HttpClient.newBuilder()`',
      explanation: 'Creational: a builder collects optional settings, such as a connect timeout, and then `build()` makes the client. That is Builder.',
    },
    {
      api: '`Runtime.getRuntime()`',
      explanation: 'Creational: every call returns the one `Runtime` object of the running Java Virtual Machine (JVM). That is Singleton.',
    },
  ],
  interview: {
    whenToMention:
      'Name a pattern when it explains a decision you have just made, such as "fee rules change often, so each one is a strategy". A pattern name is a shortcut for an intent, its roles and its trade-offs; use it to save words, not to show how many patterns you know.',
    sayItLikeThis: [
      "Fee rules will keep changing, so I'll put each one behind a `FeeStrategy` interface. That's the Strategy pattern.",
      "I'm not adding a factory here. There's one kind of ticket, so a constructor says it more clearly.",
      "Spot sizes are a closed set of three, so I'll use an enum rather than a class per size.",
    ],
    followUps: [
      {
        q: 'Can you name the three families of patterns?',
        a: 'Creational patterns control how objects are made, such as Builder and Factory Method. Structural patterns fit objects together, such as Adapter and Decorator. Behavioral patterns split the work between objects, such as Strategy and Observer.',
      },
      {
        q: "Isn't a design with more patterns a better design?",
        a: 'No. Each pattern adds types and indirection, so it has to pay for itself by removing a real problem, such as a repeated switch or a rule that changes often. The simplest design that meets the requirements is the better one.',
      },
      {
        q: 'How do you decide whether a pattern is worth it?',
        a: 'I check that its problem is in the requirements today, that nothing simpler, like an enum or a parameter, solves it, and that it saves more than it costs. If the need is only a guess, I write the plain version and refactor when the need shows up.',
      },
    ],
    redFlags: [
      'Listing patterns before the requirements are clear.',
      'A pattern in every class, or a factory for a class with a single implementation.',
      'Naming a pattern without saying which problem it solves here.',
    ],
  },
  mistakes: [
    'Starting from a pattern and hunting for a place to use it. Start from the problem, then see whether a pattern fits.',
    'Treating the class diagram as the pattern. Strategy and State draw almost the same diagram; their intents tell them apart.',
    'Copying every participant from the book when the problem needs only half of them. A pattern is a shape to adapt, not a form to fill in.',
    'Keeping a pattern after its reason is gone. When the variation disappears, fold the classes back into plain code.',
  ],
  quiz: [
    {
      kind: 'predictOutput',
      id: 'dpi-q1',
      prompt: 'One cup size, priced through a factory and through an enum. What does the program print?',
      snippetId: 'design-patterns-intro-two-designs',
      distractors: ['true\ntrue\ntrue\n3', 'true\nfalse\nfalse\n3', 'false\nfalse\ntrue\n3'],
      distractorWhy: [
        '`create` runs `new MediumPricing()` on every call, so two calls return two different objects and `==` is false.',
        '`valueOf` creates nothing. It returns the one `MEDIUM` constant, so `==` is true.',
        'Both prices are `long` values of 450, and `==` on primitives compares the numbers, so the first line is true.',
      ],
      why: 'Both designs price a medium at 450. The factory builds a new strategy object on every call, while an enum has exactly one object per constant, and it has three constants.',
    },
    {
      kind: 'single',
      id: 'dpi-q2',
      prompt: 'What is the *intent* of a design pattern?',
      options: [
        {
          text: 'The problem it solves, stated in a sentence',
          correct: true,
          why: 'Intent comes first because it tells you when the pattern applies. Two patterns can share a diagram and still have different intents.',
        },
        { text: 'Its class diagram', correct: false, why: 'That is its structure. Strategy and State have nearly the same diagram but different intents.' },
        { text: 'The classes that take part and the role of each', correct: false, why: 'Those are its participants, the third part of a pattern description.' },
        { text: 'A library you add to your build', correct: false, why: 'A pattern is a shared idea, not code you download. You write it yourself, shaped to your classes.' },
      ],
    },
    {
      kind: 'multi',
      id: 'dpi-q3',
      prompt: 'Which of these are signs of pattern-itis?',
      options: [
        {
          text: 'A factory for a class that has one implementation and no second one on the way',
          correct: true,
          why: 'The factory adds a type and a call without choosing anything. A constructor does the same job.',
        },
        {
          text: 'An interface with one class for each value of a number',
          correct: true,
          why: 'When the classes differ only by a constant, an enum or a parameter holds the values with far less code.',
        },
        { text: 'Choosing patterns from a list before reading the requirements', correct: true, why: 'The problem should pick the pattern, not the other way round.' },
        {
          text: 'A `Comparator` passed to `List.sort` to change the sort order',
          correct: false,
          why: 'Here the variation is real: callers sort by many different rules, and the sort was designed around that.',
        },
      ],
    },
    {
      kind: 'single',
      id: 'dpi-q4',
      prompt: 'Marketing adds a promotion every month, while the cup sizes have not changed in years. Which design fits?',
      options: [
        {
          text: 'Strategy for promotions, an enum for cup sizes',
          correct: true,
          why: 'Each part gets the design its problem calls for: promotions really vary, and the sizes are a closed set of values.',
        },
        { text: 'Strategy for both', correct: false, why: 'Sizes differ only by a number, so a class per size adds files without adding flexibility anyone needs.' },
        { text: 'An enum for both', correct: false, why: 'Every new promotion would edit the enum file, the same edit-in-one-place problem Strategy removes.' },
        {
          text: 'A factory and a singleton for both, to be safe',
          correct: false,
          why: 'Patterns added "to be safe" are speculative generality. They cost classes now for a need nobody has.',
        },
      ],
    },
    {
      kind: 'order',
      id: 'dpi-q5',
      prompt: 'Put the steps of choosing a design in a sensible order.',
      items: [
        'Read the requirement and ask what is likely to change',
        'Check whether a constant, a parameter or an enum already handles it',
        "Look for a pattern whose intent matches what's left",
        "Adapt the pattern's structure to the classes you have",
        'Use the pattern’s name when you explain the design',
      ],
      why: 'The problem comes first and the plain tools second. Only when neither settles it do you look for a pattern, fit its structure to your code, and use its name to explain the result.',
    },
  ],
  takeaways: [
    'A pattern is a named problem with a proven solution: its intent first, then its structure and participants.',
    'The 23 classic patterns sort into three families: creational (making objects), structural (fitting objects together) and behavioral (sharing the work).',
    'Use a pattern when its problem is in your code today; otherwise the plain design is the better design.',
  ],
  deeper: [
    {
      title: 'where the 23 patterns come from',
      blocks: [
        {
          kind: 'prose',
          md: "The book is *Design Patterns: Elements of Reusable Object-Oriented Software* (1994) by Erich Gamma, Richard Helm, Ralph Johnson and John Vlissides. Its idea of a pattern came from the architect Christopher Alexander, who catalogued recurring solutions in buildings and towns. The book's examples are in C++ and Smalltalk, written before Java existed, so some patterns look heavier there than they need to in Java today.",
        },
        {
          kind: 'table',
          columns: ['Family', 'The question it answers', 'Patterns'],
          rows: [
            ['Creational', 'How should this object be made?', 'Abstract Factory, Builder, Factory Method, Prototype, Singleton'],
            ['Structural', 'How do these objects fit together?', 'Adapter, Bridge, Composite, Decorator, Facade, Flyweight, Proxy'],
            ['Behavioral', 'Which object does which part of the work?', 'Chain of Responsibility, Command, Interpreter, Iterator, Mediator, Memento, Observer, State, Strategy, Template Method, Visitor'],
          ],
          caption: 'The 23 classic patterns by family.',
        },
        {
          kind: 'prose',
          md: 'This course teaches them family by family: creational patterns in Module 5, such as [Singleton](/learn/m5/singleton) and [Builder](/learn/m5/builder); structural ones in Module 6, such as [Adapter](/learn/m6/adapter) and [Decorator](/learn/m6/decorator); and behavioral ones in Module 7, such as [Observer](/learn/m7/observer) and [State](/learn/m7/state).',
        },
        {
          kind: 'callout',
          tone: 'simplification',
          md: 'The book sorts patterns two ways: by purpose, the three families used here, and by scope, which says whether a pattern works through inheritance or through objects holding other objects. This lesson uses only the first.',
        },
      ],
    },
    {
      title: 'patterns that modern Java absorbed',
      blocks: [
        {
          kind: 'prose',
          md: "Some patterns shrank as Java grew. Since Java 8, a one-method Strategy or Command can be a [[lambda]]; the for-each loop drives an Iterator for you; and an enum with a single constant is the simplest safe Singleton. The intent stays the same, and only the amount of code changes.",
        },
      ],
    },
    {
      title: 'thread safety',
      blocks: [
        {
          kind: 'prose',
          md: 'A pattern does not make code thread-safe by itself. Patterns that share one object between callers, such as Singleton and Flyweight, need that object to be [[immutable]] or guarded, while patterns that build a fresh object for each use, such as Builder, avoid the question. Each pattern lesson ends with its own thread-safety notes.',
        },
      ],
    },
    {
      title: 'patterns beyond the 23',
      blocks: [
        {
          kind: 'prose',
          md: "The 23 are not the only patterns. Object Pool, Null Object and Specification come from later books, and this course covers them too. Martin Fowler's *Patterns of Enterprise Application Architecture* (2002) named Repository, which you will use in Module 8.",
        },
      ],
    },
    {
      title: 'the classic forms of the Java used here',
      blocks: [
        {
          kind: 'prose',
          md: 'The factory in the pain code uses a [[switch expression]], standard since Java 14. On older Java the same code is a switch statement, `case "SMALL": return new SmallPricing();`, with a `default` that throws. The lambda `price -> price` in the example needs Java 8; before that, "no discount" was an anonymous class implementing `Promotion`.',
        },
      ],
    },
  ],
  flashcards: [
    { front: 'What three parts describe a design pattern?', back: 'Its intent (the problem it solves), its structure (the classes and arrows) and its participants (the role each class plays).' },
    { front: 'What are the three families of classic patterns?', back: 'Creational (making objects), structural (fitting objects together) and behavioral (sharing the work between objects).' },
    { front: 'How many patterns does the Gang of Four book describe?', back: 'Twenty-three: five creational, seven structural and eleven behavioral.' },
    { front: 'What is pattern-itis?', back: 'Using patterns because they exist rather than because the problem needs them, so the code gains classes and loses clarity.' },
    { front: 'When should you reach for a pattern?', back: 'When its problem is in your code today and nothing simpler, such as an enum or a parameter, solves it.' },
    { front: 'Why does intent matter more than structure?', back: 'Different patterns can share a structure, as Strategy and State do. Only the intent tells you which one you are using, and why.' },
  ],
  glossaryTerms: [
    'design-pattern',
    'gang-of-four',
    'creational-pattern',
    'structural-pattern',
    'behavioral-pattern',
    'pattern-itis',
    'strategy-pattern',
    'enum',
    'speculative-generality',
    'yagni',
    'lambda',
    'immutable',
    'switch-expression',
  ],
  related: ['strategy', 'singleton', 'factory-method', 'choosing-patterns', 'dry-kiss-yagni', 'enums-with-behavior'],
};

export default designPatternsIntroLesson;
