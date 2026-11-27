import type { SequenceSpec, StandardLesson, UmlDiagram } from '../types';
import { countTouched, unitFiles, unitOutput } from '../java';

const U = 'lessons/lesson-2-1-requirements-to-objects';

/** Every noun from the requirements as a class: the naive first draft. */
const nounsDiagram: UmlDiagram = {
  classes: [
    { id: 'customer', name: 'Customer', kind: 'class', x: 2, y: 2, fields: [], methods: [] },
    { id: 'drink', name: 'Drink', kind: 'class', x: 22, y: 2, fields: [], methods: [] },
    { id: 'counter', name: 'Counter', kind: 'class', x: 42, y: 2, fields: [], methods: [] },
    { id: 'size', name: 'Size', kind: 'class', x: 2, y: 14, fields: [], methods: [] },
    { id: 'price', name: 'Price', kind: 'class', x: 22, y: 14, fields: [], methods: [] },
    { id: 'oat', name: 'OatMilk', kind: 'class', x: 42, y: 14, fields: [], methods: [] },
    { id: 'barista', name: 'Barista', kind: 'class', x: 2, y: 26, fields: [], methods: [] },
    { id: 'order', name: 'Order', kind: 'class', x: 22, y: 26, fields: [], methods: [] },
    { id: 'total', name: 'Total', kind: 'class', x: 42, y: 26, fields: [], methods: [] },
  ],
  relations: [],
};

/** The model that survives: Order, OrderLine, MenuItem and the Size enum. */
export const orderingModelDiagram: UmlDiagram = {
  classes: [
    {
      id: 'order',
      name: 'Order',
      kind: 'class',
      x: 2,
      y: 2,
      fields: [
        { visibility: '-', name: 'customerName', type: 'String', isFinal: true },
        { visibility: '-', name: 'lines', type: 'List<OrderLine>', isFinal: true },
        { visibility: '-', name: 'ready', type: 'boolean' },
      ],
      methods: [
        { visibility: '+', name: 'add', params: 'item: MenuItem, size: Size, oatMilk: boolean', returns: 'void' },
        { visibility: '+', name: 'totalCents', params: '', returns: 'long' },
        { visibility: '+', name: 'markReady', params: '', returns: 'void' },
      ],
    },
    {
      id: 'line',
      name: 'OrderLine',
      kind: 'record',
      x: 2,
      y: 32,
      fields: [
        { visibility: '-', name: 'item', type: 'MenuItem', isFinal: true },
        { visibility: '-', name: 'size', type: 'Size', isFinal: true },
        { visibility: '-', name: 'oatMilk', type: 'boolean', isFinal: true },
      ],
      methods: [{ visibility: '+', name: 'priceCents', params: '', returns: 'long' }],
    },
    {
      id: 'item',
      name: 'MenuItem',
      kind: 'record',
      x: 36,
      y: 30,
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
      x: 36,
      y: 48,
      constants: ['SMALL', 'MEDIUM', 'LARGE'],
      fields: [{ visibility: '-', name: 'extraCents', type: 'long', isFinal: true }],
      methods: [{ visibility: '+', name: 'extraCents', params: '', returns: 'long' }],
    },
  ],
  relations: [
    { id: 'c-lines', from: 'order', to: 'line', kind: 'composition', label: 'lines', toMultiplicity: '*' },
    { id: 'a-item', from: 'line', to: 'item', kind: 'association', navigable: true, label: 'item', toMultiplicity: '1' },
    { id: 'a-size', from: 'line', to: 'size', kind: 'association', navigable: true, label: 'size', toMultiplicity: '1' },
  ],
  stages: [
    { caption: 'MenuItem holds what the menu lists; Size is a closed set, so an enum.', add: ['item', 'size'], focus: ['item', 'size'] },
    { caption: 'OrderLine: a drink as ordered, the class the requirements never name.', add: ['line', 'a-item', 'a-size'], focus: ['line'] },
    { caption: 'Order owns its lines and answers the verbs: add, totalCents and markReady.', add: ['order', 'c-lines'], focus: ['order'] },
  ],
};

/** The use case "Ana orders a medium oat latte and sees the total", walked through the model. */
export const placeOrderSequence: SequenceSpec = {
  participants: [
    { id: 'main', label: 'main: Main' },
    { id: 'order', label: 'order: Order' },
    { id: 'line', label: 'line: OrderLine' },
    { id: 'size', label: 'MEDIUM: Size' },
  ],
  messages: [
    { from: 'main', to: 'order', label: 'add(latte, MEDIUM, true)', kind: 'sync', caption: '"A medium oat latte" arrives as one call on Order. The verb "order" became a method.' },
    {
      from: 'order',
      to: 'line',
      label: 'new OrderLine(latte, MEDIUM, true)',
      kind: 'create',
      caption: 'Order creates the line: a drink as ordered, which the requirements never named.',
    },
    { from: 'main', to: 'order', label: 'totalCents()', kind: 'sync', caption: '"The order shows its total" became totalCents().' },
    { from: 'order', to: 'line', label: 'priceCents()', kind: 'sync', caption: "Order asks each line for its price instead of adding up the line's parts itself." },
    { from: 'line', to: 'size', label: 'extraCents()', kind: 'sync', caption: 'The line needs the size’s price step, so it asks the enum constant.' },
    { from: 'size', to: 'line', label: '50', kind: 'return', caption: 'MEDIUM adds 50 cents.' },
    { from: 'line', to: 'order', label: '490', kind: 'return', caption: '380 for the latte, 50 for medium and 60 for oat milk.' },
    { from: 'order', to: 'main', label: '490', kind: 'return', caption: 'With one line, the total is 490. Every step had an owner, and every class had a job.' },
  ],
};

const MODEL_ORDER = ['OrderTaker.java', 'Order.java', 'OrderLine.java', 'MenuItem.java', 'Size.java', 'KitchenTicket.java', 'Main.java', 'OrderTakerTest.java', 'OrderTest.java'];

const before = unitFiles(`${U}/before`, { order: MODEL_ORDER });
const beforeChanged = unitFiles(`${U}/before-changed`, { order: MODEL_ORDER });
const after = unitFiles(`${U}/after`, { order: MODEL_ORDER });
const afterChanged = unitFiles(`${U}/after-changed`, { order: MODEL_ORDER });

export const requirementsToObjectsLesson: StandardLesson = {
  id: 'requirements-to-objects',
  module: 'm2',
  order: 1,
  number: '2.1',
  title: 'From requirements to objects',
  idea: 'Underline the nouns and verbs in the requirements to find candidate classes and methods, then keep only the candidates that have data and behavior of their own.',
  minutes: 13,
  prerequisites: ['classes-objects', 'enums-with-behavior'],
  outcomes: [
    'Pull candidate classes and methods out of a requirements paragraph with noun and verb analysis.',
    'Sort candidates into classes, attributes, enums and things to drop, with a reason for each.',
    'Explain the limits of noun hunting, and find the classes the text never names.',
  ],
  analogy: {
    title: 'Underlining a story',
    body: 'At school you may have underlined the characters in a story in one color and their actions in another. The characters are who the story is about; the actions are what they do. Requirements are a story about the system, so the nouns are candidate classes and the verbs are candidate methods. Not every underlined word matters, though: "the morning" is not a character, and "Ana" and "the customer" may be the same person.',
  },
  pain: {
    story:
      "Daily Grind's first ordering code was written straight from the requirements, without stopping to ask what the classes are. Everything lives in `OrderTaker`: drink names, sizes and prices are three lists that must stay in step, and a size is a string. It works for small and medium drinks.",
    code: unitFiles(`${U}/pain`, { order: MODEL_ORDER }),
    changeRequest: '"Add a large size, 100 cents more, and let customers add oat milk for 60 cents."',
    hurts: [
      'The size rule appears twice in `add`, so a large size edits both places, and a typo such as `"LRAGE"` only fails when a customer orders one.',
      'Oat milk needs a fourth list, kept in step with the other three by index.',
      'There is no `Order` or `OrderLine` anywhere, so nobody can say what an order *is*, and every new rule lands in `OrderTaker`.',
    ],
  },
  steps: [
    {
      title: 'Underline the nouns and verbs',
      md: '*Customers order drinks at the counter. Each drink comes in a size, small, medium or large, and a medium costs 50 cents more than the menu price, a large 100 more. Customers can add oat milk to any drink for 60 cents. The barista marks an order ready, and the order shows its total.*\n\n[[noun-verb-analysis|Noun and verb analysis]] underlines the nouns as [[candidate-class|candidate classes]] and the verbs as candidate methods. The nouns are customer, drink, counter, size, menu price, oat milk, barista, order and total. The verbs are order, add, mark ready and show the total.',
      diagram: { kind: 'uml', diagram: nounsDiagram, caption: 'Every noun as a class: nine candidates, and most of them will not survive.', title: 'Nine candidate classes, one per noun' },
    },
    {
      title: 'Sort the candidates',
      md: "Now ask of each candidate: does it have data and behavior of its own? A price or a total is a single number, so it is an [[attribute]], a field on another class. The customer and the barista are [[actor|actors]], people outside the system who use it, and here the system only needs the customer's name. The counter is just a place, so it disappears.",
      diagram: {
        kind: 'table',
        caption: 'Each candidate, its verdict, and the reason.',
        columns: ['Candidate', 'Verdict', 'Why'],
        rows: [
          ['Order', 'Class', 'It holds lines and a ready flag, and it changes over time.'],
          ['Drink', 'Class: MenuItem', 'The menu lists each drink with a name and a base price.'],
          ['Size', 'Enum', 'Exactly three values, each with its own price step.'],
          ['Oat milk', 'Attribute', 'A yes-or-no choice on each ordered drink.'],
          ['Price, total', 'Attributes', 'Single numbers in cents, stored in fields or computed by methods.'],
          ['Customer', 'Attribute', 'An actor; the order only needs the name to call out.'],
          ['Barista', 'Actor, no class', 'Uses the system; nothing in the requirements needs data about baristas.'],
          ['Counter', 'Nothing', 'A place in the café, not something the software tracks.'],
        ],
      },
      callout: {
        tone: 'simplification',
        md: 'This paragraph is tidy on purpose. Real requirements use synonyms such as drink, beverage and coffee for one idea; merge them before you sort, or you will model one concept three times.',
      },
    },
    {
      title: 'Find the class the text never names',
      md: 'One class is missing from the noun list. A drink on an order has a size and maybe oat milk, but a drink on the menu has neither, so the two cannot be one class. That ordered drink is an `OrderLine`: a class hidden in the relationship between an order and the menu. Noun hunting misses classes like this, which is why you test the model with a [[use case]] at the end.',
      diagram: { kind: 'uml', diagram: orderingModelDiagram, stage: 1, caption: 'OrderLine joins a menu item to a size and a milk choice.', title: 'MenuItem, Size and the hidden OrderLine' },
    },
    {
      title: 'Turn the verbs into methods',
      md: "Verbs become methods on the class that holds the data: 'add oat milk to a drink' becomes `add(item, size, oatMilk)` on `Order`, 'shows its total' becomes `totalCents()`, and 'marks it ready' becomes `markReady()`. The barista performs that last verb, but the method belongs to the order, because the order is what changes. The next lesson, on responsibilities, makes this choice precise.",
      diagram: { kind: 'uml', diagram: orderingModelDiagram, stage: 2, caption: 'Order holds its lines, and each verb is a method on the class whose data it changes.', title: 'The ordering model' },
    },
    {
      title: 'Walk a use case through the classes',
      md: "Finally, test the model with one use case: 'Ana orders a medium oat latte and sees the total'. Follow the calls and check that every step has an owner and every class has a job. If a step has nowhere to go, a class is missing; if a class is never called, you probably do not need it.",
      diagram: { kind: 'sequence', spec: placeOrderSequence, caption: 'One use case, from the first call to the total.', title: 'Sequence of placing an order' },
    },
  ],
  example: {
    intro:
      'Five files: the `Size` enum, the `MenuItem` and `OrderLine` records, the `Order` class, and a driver that plays the use case. Turn on line notes to see which noun or verb each line came from.',
    files: unitFiles(`${U}/example`, { order: MODEL_ORDER }),
    mainClass: 'dailygrind.ordering.Main',
    lineNotes: {
      'dailygrind/ordering/Size.java:4': '"small, medium or large" is a closed set, so it is an enum, not a String.',
      'dailygrind/ordering/Size.java:7': 'Each size carries its own price step, so the rule lives in one place.',
      'dailygrind/ordering/MenuItem.java:6': 'The noun "drink" survived as MenuItem: what the menu lists, with no size yet.',
      'dailygrind/ordering/OrderLine.java:6': 'The class the requirements never named: one drink as ordered, joining a menu item to a size and a milk choice.',
      'dailygrind/ordering/OrderLine.java:7': '"Oat milk ... for 60 cents" became a named constant, not a class.',
      'dailygrind/ordering/OrderLine.java:15': 'The line has the item, the size and the milk choice, so it computes its own price.',
      'dailygrind/ordering/Order.java:17': 'The verb "add oat milk to any drink" became this method.',
      'dailygrind/ordering/Order.java:18': 'Order creates its own lines, so a line can never be added half-built.',
      'dailygrind/ordering/Order.java:22': '"The order shows its total": a method that sums the lines, not a Total class.',
      'dailygrind/ordering/Order.java:25': '"The barista marks an order ready": the order changes, so the method lives on Order.',
      'dailygrind/ordering/Order.java:38': 'A copy, so callers can read the lines without changing them.',
      'dailygrind/ordering/Main.java:9': 'The customer survived only as a name on the order.',
      'dailygrind/ordering/Main.java:10': 'Size.MEDIUM, not "MEDIUM": a typo here is a compile error.',
    },
    output: unitOutput(`${U}/example`),
    notes: [
      {
        tone: 'javaNote',
        md: '`MenuItem` and `OrderLine` are records, standard from Java 16. Go deeper shows the classic final-class form for older Java.',
      },
    ],
  },
  beforeAfter: {
    intro:
      'Take the string-based `OrderTaker` with its kitchen ticket, and the model with `Order`, `OrderLine`, `MenuItem` and a `Size` enum. Then apply the first half of the change request to both.',
    changeRequest: '"Add a large size: 100 cents more, in a 16 oz cup."',
    before,
    beforeChanged,
    after,
    afterChanged,
    filesTouched: { before: countTouched(before, beforeChanged), after: countTouched(after, afterChanged) },
    summary:
      'Before, the size rule lives in strings in two classes, so the change edits `OrderTaker.java`, `KitchenTicket.java` and the test. After, the price step and the cup live in the `Size` enum, so the change adds one constant there and one test.',
  },
  exerciseId: 'requirements-to-objects-ordering',
  visualizerIds: [],
  tryIt:
    'Daily Grind is starting pastry pre-orders, and the requirements are a single paragraph. Decide which nouns become classes, records, enums or plain fields, then create them; the tests and design checks tell you when a choice does not fit. The flowchart below walks one candidate at a time.',
  tryItBlocks: [
    {
      kind: 'decision',
      title: 'Class, attribute, enum or nothing?',
      caption: 'Ask these questions of each noun you underlined.',
      tree: {
        id: 'inside',
        question: 'Does the system need to remember anything about it?',
        options: [
          {
            label: 'No, it is a place, a time of day, or the system itself',
            next: { id: 'drop', recommendation: 'Drop it.', reason: 'Nouns such as counter, morning or system describe the setting, not something the software tracks.' },
          },
          {
            label: 'Yes',
            next: {
              id: 'shape',
              question: 'What does the system remember about it?',
              options: [
                {
                  label: 'A single value, such as a price or a name',
                  next: { id: 'attribute', recommendation: 'Make it an attribute: a field on another class.', reason: 'One value has no behavior of its own yet. Promote it to a class when rules appear.' },
                },
                {
                  label: 'One of a few fixed choices, such as a size or a status',
                  next: { id: 'enum', recommendation: 'Make it an enum.', reason: 'A closed set of named values rejects typos at compile time and can carry each value’s data.' },
                },
                {
                  label: 'Several values and some behavior',
                  next: {
                    id: 'class',
                    recommendation: 'Make it a class, or a record if it never changes.',
                    reason: 'Data plus behavior is what a class is for. A value that never changes, like a menu item, fits a record.',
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
      'You face a paragraph of requirements and a blank page, as at the start of every design round.',
      'You need a first list of classes to discuss with the interviewer.',
      'You want to check that the model covers every sentence of the requirements.',
    ],
    avoidWhen: [
      'You are about to keep every noun as a class. Treat the list as candidates, then sort hard.',
      'The real classes hide in verbs or relationships, such as a payment or an order line. Walk a use case to find them.',
      'The text is full of synonyms. Merge them before you sort.',
    ],
    costs: [
      'A few minutes of the round, before any code.',
      'It over-produces classes: places, people outside the system and single numbers all show up as nouns.',
      'It misses classes the text never names.',
    ],
    alternatives: [
      'Start from the use cases and ask what each step needs to remember.',
      'Sketch one Class-Responsibility-Collaborator (CRC) card per candidate, which the next lesson covers.',
      'Reuse the model from a similar problem you have solved, then check it against these requirements.',
    ],
  },
  inTheJdk: [
    {
      api: '`java.time.DayOfWeek` and `java.time.Month`',
      explanation: 'The Java Development Kit (JDK) models closed sets as enums, not strings or ints: `DayOfWeek.MONDAY`, `Month.JANUARY`.',
    },
    {
      api: '`java.util.Currency`',
      explanation: 'A currency earned a class because it has data and behavior of its own: `Currency.getInstance("USD").getDefaultFractionDigits()` returns 2.',
    },
    {
      api: '`java.time.LocalTime`',
      explanation: 'A time of day is a ready-made value type. Use it as the type of an attribute, such as a pickup time, instead of writing your own class or storing a string.',
    },
  ],
  interview: {
    whenToMention:
      'Every discussion and machine-coding round starts here, right after the clarifying questions. List the nouns and verbs out loud, then say which candidates survive and why; interviewers want to hear the sorting, not just the final list.',
    sayItLikeThis: [
      'Let me pull out the nouns: customer, drink, size, order, price, barista. Customer and barista are actors, price and total are attributes, and size is a fixed set, so an enum. That leaves Order, OrderLine, MenuItem and Size.',
      "The text never says 'order line', but an order holds drinks in different sizes and the menu's drink has no size, so each ordered drink needs its own class.",
      "I'll walk 'place an order' through these classes to check nothing is missing.",
    ],
    followUps: [
      {
        q: "Why isn't Customer a class?",
        a: 'Here the system only needs a name to call out. If the requirements add loyalty points or saved cards, Customer gets data and behavior of its own and becomes a class. Say that condition out loud.',
      },
      {
        q: 'When does an attribute become a class?',
        a: 'When it gets rules or behavior of its own, when several fields always travel together, or when it needs an identity. A price in cents becomes a `Money` class once currencies or rounding rules appear.',
      },
      {
        q: 'What does noun analysis miss?',
        a: 'Classes hidden in verbs and relationships, such as OrderLine or Payment, and implicit ideas such as a status. It also over-produces nouns like counter or system, so it is a starting list, never the answer.',
      },
    ],
    redFlags: [
      'A class for every noun, including System, Counter and Morning.',
      'Classes for actors, such as Barista, that hold nothing the system needs.',
      'Strings for closed sets, such as sizes and statuses.',
      'Writing code before naming the core classes.',
    ],
  },
  mistakes: [
    'Making every noun a class, so `Price`, `Total` and `Counter` appear next to `Order`.',
    'Keeping a closed set as strings, so `"MEDIUM"` and `"medium"` become two different sizes.',
    'Treating synonyms such as drink, beverage and coffee as separate classes.',
    'Missing the classes the text never names, such as `OrderLine`.',
    'Modeling the people who use the system, such as the barista, instead of what the system must remember.',
  ],
  quiz: [
    {
      kind: 'predictOutput',
      id: 'ro-q1',
      prompt: 'A barista types a size with a typo. What does the program print?',
      snippetId: 'requirements-enum-vs-string',
      distractors: ['100\nrejected LRAGE\n2', '0\nLARGE\n2', '0\nrejected LRAGE\n3'],
      distractorWhy: [
        'typed.equals("LARGE") is false for the typo, so the string version silently adds 0, not 100.',
        'valueOf does not fix typos: LRAGE matches no constant, so it throws IllegalArgumentException.',
        'ordinal counts from zero, so LARGE, the third constant, is 2.',
      ],
      why: 'The string comparison quietly fails and charges nothing extra, while the enum refuses the typo loudly. ordinal() starts at 0, so LARGE is 2.',
    },
    {
      kind: 'single',
      id: 'ro-q2',
      prompt: '"The barista marks the order ready." What does this sentence add to the design?',
      options: [
        {
          text: 'A `markReady()` method on `Order`; the barista is an actor, not a class.',
          correct: true,
          why: 'The order is what changes, so it owns the method. Nothing in the requirements needs data about baristas.',
        },
        { text: 'A `Barista` class with a `markReady(Order)` method.', correct: false, why: 'That class would hold no data of its own and reach into Order to change it.' },
        { text: 'A `Ready` class.', correct: false, why: 'Ready is a state of an order: a field or an enum value, not a class.' },
        { text: 'Nothing, because verbs do not matter.', correct: false, why: 'Verbs are candidate methods, and this one changes the order.' },
      ],
    },
    {
      kind: 'multi',
      id: 'ro-q3',
      prompt: 'Which nouns from the café requirements should be attributes rather than classes?',
      options: [
        { text: 'The total', correct: true, why: 'A single number that Order computes from its lines.' },
        { text: "The customer's name", correct: true, why: 'The order only needs the name to call out.' },
        { text: 'Oat milk', correct: true, why: 'A yes-or-no choice on each ordered drink.' },
        { text: 'The order', correct: false, why: 'It holds lines and a ready flag, and it changes over time, so it is a class.' },
      ],
    },
    {
      kind: 'single',
      id: 'ro-q4',
      prompt: 'The requirements never say "order line". Why does the design have an `OrderLine` class?',
      options: [
        {
          text: "A drink on an order has a size and maybe oat milk, which the menu's drink does not, so it needs its own class.",
          correct: true,
          why: 'Noun analysis misses classes hidden in relationships. Walking a use case finds them.',
        },
        { text: 'Every collection needs a wrapper class.', correct: false, why: 'Many collections hold plain values. OrderLine exists because the ordered drink has data of its own.' },
        { text: 'Interviewers expect to see it.', correct: false, why: 'It is there because the data needs it, and that is also the reason to give an interviewer.' },
        { text: 'To store the total.', correct: false, why: 'The total is computed from the lines, so it belongs to Order, not to a line.' },
      ],
    },
    {
      kind: 'single',
      id: 'ro-q5',
      prompt: 'What is the best type for a drink size with three fixed choices, each adding a price?',
      options: [
        { text: 'An enum with a field for the extra cents', correct: true, why: 'A closed set with data per value: typos fail at compile time, and each price step lives in one place.' },
        { text: 'A String such as "MEDIUM"', correct: false, why: 'Typos compile, and the price rule ends up repeated wherever sizes are checked.' },
        { text: 'An int constant such as 2', correct: false, why: 'Any int is accepted, and 2 says nothing when you read it.' },
        { text: 'A Size class with Small, Medium and Large subclasses', correct: false, why: 'Three subclasses that differ only by a number are heavier than an enum.' },
      ],
    },
    {
      kind: 'order',
      id: 'ro-q6',
      prompt: 'Put the steps for turning requirements into classes in order.',
      items: [
        'Underline the nouns and verbs',
        'List the nouns as candidate classes and merge synonyms',
        'Sort each candidate: class, attribute, enum or nothing',
        'Give the verbs to the classes as methods',
        'Walk a use case through the classes to find what is missing',
      ],
      why: 'Collect broadly first, then sort, then assign behavior, and finally test the model with a real use case.',
    },
  ],
  takeaways: [
    'Nouns are candidate classes and verbs are candidate methods: the underlining starts the analysis, it does not finish it.',
    'A candidate earns a class when it has data and behavior of its own; a single value is an attribute, and a fixed set of values is an enum.',
    'Walk a use case through your classes to find what the text never names, such as an `OrderLine`.',
  ],
  deeper: [
    {
      title: 'actors, use cases and the system boundary',
      blocks: [
        {
          kind: 'prose',
          md: 'An actor is someone or something outside the system that uses it: a customer, a barista, a payment provider. The [[system boundary]] is the line between what your code models and what it only talks to. A payment provider stays outside, behind an interface, even though it is a noun in every payment requirement.',
        },
      ],
    },
    {
      title: 'when an attribute grows into a class',
      blocks: [
        {
          kind: 'prose',
          md: 'Today a price is a `long` count of cents. When the requirements add currencies, tax or rounding rules, those rules need a home, and the attribute grows into a `Money` [[value object]]; lesson 2.9 does exactly that. The signal is behavior: once a value has rules of its own, give it a class.',
        },
      ],
    },
    {
      title: 'thread safety',
      blocks: [
        {
          kind: 'prose',
          md: '`MenuItem` and `OrderLine` are records, so they are immutable and safe to share between baristas. `Order` changes as lines are added and when it is marked ready, so if two baristas could touch the same order at once, it would need a lock. Module 9 shows how.',
        },
      ],
    },
    {
      title: 'the classic form of a record',
      blocks: [
        {
          kind: 'prose',
          md: 'Records are standard from Java 16. On older Java, write a value such as `MenuItem` as a final class with private final fields, a validating constructor, accessors, and `equals` and `hashCode`.',
        },
        { kind: 'code', files: unitFiles(`${U}/deeper-classic`), runnable: false, caption: 'MenuItem as a classic final class.' },
      ],
    },
  ],
  flashcards: [
    { front: 'What is noun and verb analysis?', back: 'Underlining the nouns in requirements as candidate classes and the verbs as candidate methods. It gives a starting list, not the design.' },
    { front: 'Candidate class or real class: what is the test?', back: 'A real class has data and behavior of its own. Otherwise the candidate is an attribute, an enum value, an actor or nothing.' },
    { front: 'Attribute or class?', back: 'A single value, such as a price or a name, is an attribute. It becomes a class when it gains rules, travels with other fields, or needs an identity.' },
    { front: 'Why model a drink size as an enum, not a String?', back: 'The set is closed: an enum rejects typos at compile time and keeps each size’s price step in one place.' },
    { front: 'Name three limits of noun analysis.', back: 'It misses classes hidden in relationships (OrderLine), it is fooled by synonyms, and it over-produces nouns such as counter or system.' },
    { front: 'Is an actor a class?', back: 'Usually not. An actor uses the system from outside; it becomes a class only if the system must remember data about it.' },
    { front: 'How do you check a first model?', back: 'Walk a use case through it: every step needs an owner, and every class needs a job.' },
  ],
  glossaryTerms: [
    'noun-verb-analysis',
    'candidate-class',
    'attribute',
    'actor',
    'use-case',
    'system-boundary',
    'class',
    'enum',
    'record',
    'field',
    'method',
    'primitive-obsession',
    'value-object',
  ],
  related: ['responsibilities', 'relationships', 'entities-value-objects', 'clarifying', 'entities-live'],
};

export default requirementsToObjectsLesson;
