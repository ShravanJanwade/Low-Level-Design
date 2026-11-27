import type { SequenceSpec, UmlDiagram, WorkedLesson } from '../types';
import { unitFiles, unitOutput } from '../java';

const U = 'lessons/lesson-0-1-what-is-lld';

/** The city view: Daily Grind's mobile order as separate programs talking over the network. */
export const hldOrderSequence: SequenceSpec = {
  participants: [
    { id: 'app', label: 'Customer app', kind: 'actor' },
    { id: 'orders', label: 'Ordering service' },
    { id: 'payments', label: 'Payment service' },
    { id: 'db', label: 'Orders database' },
    { id: 'screen', label: 'Barista screen' },
  ],
  messages: [
    { from: 'app', to: 'orders', label: 'place order', kind: 'sync', caption: 'The phone app sends the order to the ordering service, a separate program on a server.' },
    { from: 'orders', to: 'payments', label: 'charge 1,225 cents', kind: 'sync', caption: 'The ordering service asks the payment service to take the money.' },
    { from: 'payments', to: 'orders', label: 'approved', kind: 'return', caption: 'The payment service answers: approved.' },
    { from: 'orders', to: 'db', label: 'save order', kind: 'sync', caption: 'The order is written to the orders database, so it survives a restart.' },
    { from: 'db', to: 'orders', label: 'saved', kind: 'return', caption: 'The database confirms the write.' },
    { from: 'orders', to: 'screen', label: 'new ticket #42', kind: 'async', caption: 'The barista screen hears about the new ticket. The ordering service does not wait for a reply.' },
    { from: 'orders', to: 'app', label: 'ticket #42', kind: 'return', caption: 'The app shows the ticket number. Every arrow here crosses a network; none of them says which classes exist.' },
  ],
};

/** The floor plan: the classes inside the ordering service. */
export const orderingDiagram: UmlDiagram = {
  classes: [
    {
      id: 'order',
      name: 'Order',
      kind: 'class',
      x: 2,
      y: 2,
      fields: [
        { visibility: '-', name: 'ticket', type: 'int', isFinal: true },
        { visibility: '-', name: 'lines', type: 'List<LineItem>', isFinal: true },
        { visibility: '-', name: 'paid', type: 'boolean' },
      ],
      methods: [
        { visibility: '+', name: 'add', params: 'line: LineItem', returns: 'void' },
        { visibility: '+', name: 'totalCents', params: '', returns: 'long' },
        { visibility: '+', name: 'pay', params: 'method: PaymentMethod', returns: 'boolean' },
      ],
    },
    {
      id: 'line',
      name: 'LineItem',
      kind: 'class',
      x: 2,
      y: 34,
      fields: [
        { visibility: '-', name: 'drink', type: 'String', isFinal: true },
        { visibility: '-', name: 'unitPriceCents', type: 'long', isFinal: true },
        { visibility: '-', name: 'quantity', type: 'int', isFinal: true },
      ],
      methods: [{ visibility: '+', name: 'totalCents', params: '', returns: 'long' }],
    },
    {
      id: 'payment',
      name: 'PaymentMethod',
      kind: 'interface',
      x: 54,
      y: 2,
      fields: [],
      methods: [{ visibility: '+', name: 'charge', params: 'cents: long', returns: 'boolean', isAbstract: true }],
    },
    {
      id: 'cash',
      name: 'CashPayment',
      kind: 'class',
      x: 54,
      y: 22,
      fields: [{ visibility: '-', name: 'handedOverCents', type: 'long', isFinal: true }],
      methods: [{ visibility: '+', name: 'charge', params: 'cents: long', returns: 'boolean' }],
    },
  ],
  relations: [
    { id: 'has-lines', from: 'order', to: 'line', kind: 'composition', fromMultiplicity: '1', toMultiplicity: '*', label: 'lines', field: 'lines' },
    { id: 'pays-with', from: 'order', to: 'payment', kind: 'dependency', label: 'pays with' },
    { id: 'r-cash', from: 'cash', to: 'payment', kind: 'realization' },
  ],
  stages: [
    { caption: 'An Order is made of line items: composition, drawn with a filled diamond at the whole.', add: ['order', 'line', 'has-lines'], focus: ['order', 'line'] },
    { caption: 'Order pays through the PaymentMethod interface, and CashPayment is one implementation.', add: ['payment', 'cash', 'pays-with', 'r-cash'], focus: ['payment', 'cash'] },
  ],
};

const ORDERING_ORDER = ['Order.java', 'LineItem.java', 'PaymentMethod.java', 'CashPayment.java', 'Main.java'];

export const whatIsLldLesson: WorkedLesson = {
  id: 'what-is-lld',
  module: 'm0',
  order: 1,
  number: '0.1',
  format: 'worked',
  title: 'What low-level design is',
  idea: 'High-level design chooses the services and data stores of a system; low-level design decides the classes, interfaces and code inside one of them.',
  minutes: 10,
  prerequisites: [],
  outcomes: [
    'Tell high-level design from low-level design, and say which one a round is asking for.',
    'Name the seven areas interviewers evaluate in a low-level design round.',
    'Recognize what separates a strong answer from a weak one, before any code is written.',
  ],
  analogy: {
    title: 'The city plan and the floor plan',
    body: "City planners decide where the roads, the power station and the water mains go. They never decide where a kitchen's outlets sit. An architect takes one plot on that plan and draws the building: its rooms, its doors and its wiring. System design plans the city; low-level design draws one building's floor plan and wiring.",
  },
  workedExamples: [
    {
      title: "Daily Grind's ordering, seen from two heights",
      intro:
        'Daily Grind is the café whose software you will grow throughout this course. It wants customers to order from a phone app. Here is that one feature designed twice: first as a city plan, then as a floor plan.',
      blocks: [
        {
          kind: 'prose',
          md: 'At the [[high-level-design|high-level design (HLD)]] level, you choose the big pieces: a customer app, an ordering service, a payment service and a database. You decide how they talk and where the data lives. Nothing at this height says which classes exist.',
        },
        { kind: 'sequence', spec: hldOrderSequence, caption: 'The high-level view: separate programs and a database, talking over the network.', title: 'Sequence of a mobile order between services' },
        {
          kind: 'prose',
          md: 'Now zoom into one box, the ordering service. [[low-level-design|Low-level design (LLD)]] asks what lives inside it: which [[class|classes]] exist, what each one knows and does, and how they work together. The answer is a [[class-diagram]] in the [[uml|Unified Modeling Language (UML)]], and then real Java.',
        },
        { kind: 'uml', diagram: orderingDiagram, caption: 'Inside the ordering service: an Order is made of line items and is paid through a PaymentMethod interface.', title: 'Classes inside the ordering service' },
        {
          kind: 'prose',
          md: 'The filled diamond is [[composition]]: line items belong to their order and mean nothing without it. The dashed arrow is a [[dependency]]: `Order` uses a `PaymentMethod` only while it pays. The dashed line with a hollow triangle is a [[realization]]: `CashPayment` implements the [[interface]], so cards or app wallets can arrive later as new classes.',
        },
        {
          kind: 'code',
          files: unitFiles(`${U}/ordering-lld`, { order: ORDERING_ORDER }),
          runnable: true,
          mainClass: 'dailygrind.ordering.Main',
          output: unitOutput(`${U}/ordering-lld`),
          caption: 'A tiny skeleton of that design. It compiles, it runs, and it already shows the core flow.',
        },
        {
          kind: 'callout',
          tone: 'simplification',
          md: 'A real ordering service also stores orders, recovers from failures and serves many customers at once. A first low-level design answer keeps data in memory and adds those concerns when the interviewer asks for them.',
        },
      ],
    },
    {
      title: 'What interviewers evaluate',
      intro:
        "A low-level design round isn't graded on whether your code matches a hidden answer. Interviewers watch how you get there, across seven areas. This course has lessons for each one.",
      blocks: [
        {
          kind: 'table',
          columns: ['Area', 'What the interviewer looks for', 'Where you learn it'],
          rows: [
            ['Clarifying', 'You ask about users, scope and limits before designing, and write the answers down.', 'Lesson 10.3, clarifying requirements'],
            ['Modeling', 'Classes with clear responsibilities, and relationships drawn correctly in a class diagram.', 'Module 2, thinking in objects'],
            ['Principles', 'Small classes with one job each, and code that depends on interfaces rather than details.', 'Module 3, design principles'],
            ['Patterns, with reasons', 'A pattern only where something varies, plus one sentence on why it fits.', 'Modules 5 to 7, the patterns'],
            ['Working code', 'Java that compiles and runs, with a driver or tests that show the main flows.', 'Lesson 10.6, coding under time pressure'],
            ['Extensibility', 'A new requirement lands as new code, not as edits all over the design.', 'Lesson 10.7, handling new requirements'],
            ['Concurrency', 'You spot shared state, protect it, and explain the locking choice.', 'Module 9, concurrency for low-level design'],
          ],
          caption: 'The seven areas, and what a good answer shows in each.',
        },
        {
          kind: 'prose',
          md: '[[clarifying-question|Clarifying questions]] pin down the problem before you design: who uses the system, what is in scope, and how big it gets. [[extensibility|Extensibility]] is how easily a design takes a new requirement without rewriting what works. [[concurrency|Concurrency]] means several [[thread|threads]] running at once, such as two baristas updating the same order from two tablets.',
        },
        {
          kind: 'callout',
          tone: 'interview',
          md: 'The weight shifts with level. At entry level, clean object-oriented code that works carries most of it. Mid-level candidates add principles, patterns with reasons and basic thread safety, and senior candidates drive the session and talk through [[trade-off|trade-offs]] and concurrency in depth.',
        },
      ],
    },
    {
      title: 'A weak answer and a strong one',
      intro:
        'Here is a short prompt of the kind that opens a round: *design the pickup counter for Daily Grind; baristas mark drinks ready, and a screen calls each customer.* Two candidates get it. Both can write Java, but only one shows design.',
      blocks: [
        {
          kind: 'table',
          columns: ['Moment', 'Weak answer', 'Strong answer'],
          rows: [
            ['The first two minutes', 'Starts typing a `PickupCounter` class straight away.', 'Asks how many baristas share the counter, whether customers are called by name or by ticket, and what happens to drinks nobody collects.'],
            ['Modeling', 'One class holds a list of strings and every rule.', 'Names `Order`, `PickupCounter` and `CallScreen`, gives each one job, and sketches the arrows between them.'],
            ['Patterns', '"I\'ll add a Singleton and a Factory, since good designs use them."', '"The screen only reacts when a drink is ready, so Observer fits there. Nothing else varies yet, so no other pattern."'],
            ['Code', 'Pseudocode on the whiteboard, or Java that has never compiled.', 'A small driver that marks two drinks ready and prints the calls, compiled early and often.'],
            ['A new requirement: also notify the phone app', 'Edits `PickupCounter` in five places.', 'Adds one new listener class; `PickupCounter` does not change.'],
            ['Concurrency', 'Not mentioned.', '"Two baristas could mark the same drink at once, so marking a drink ready has to happen once and only once."'],
          ],
          caption: 'The same prompt, two candidates.',
        },
        {
          kind: 'prose',
          md: "The strong answer isn't longer, and it isn't clever. It asks before it builds, gives every class one job, uses a [[design-pattern|pattern]] only where something varies, and runs real code. Each of those habits has a module in this course.",
        },
        {
          kind: 'callout',
          tone: 'mistake',
          md: 'Treating the round as a coding test. A design with no questions asked and no reasons given can fail even when the code works.',
        },
      ],
    },
  ],
  visualizerIds: [],
  interview: {
    whenToMention:
      "Low-level design prompts often sound like system design: 'design a parking lot' or 'design a café's ordering app'. Say early that you will design the classes inside one service, and check that this is what the interviewer wants.",
    sayItLikeThis: [
      "Before I design anything, can I ask a few questions about scope? Then I'll list the main entities, sketch the class diagram and code the core flow.",
      "I'll keep everything in memory and inside one service, so we can focus on the classes. If you'd like a database later, I'll show where it plugs in.",
      "Payment methods are likely to grow, so that's where I'll put an interface. Everything else stays a plain class until a requirement says otherwise.",
    ],
    followUps: [
      {
        q: 'How is this different from a system design interview?',
        a: 'System design picks the services, databases, caches and queues of a whole system, and talks about scale. Low-level design takes one component and designs its classes, interfaces and code, and usually ends in working Java.',
      },
      {
        q: 'Would you add a database?',
        a: 'Not at first. An in-memory [[repository]] behind an interface keeps the round about the design, and a database version can implement the same interface later.',
      },
      {
        q: 'What if the requirements change halfway through?',
        a: 'That is expected; many rounds add a second part on purpose. Small classes and interfaces at the points that vary let the new requirement land as new code instead of edits everywhere.',
      },
    ],
    redFlags: [
      'Drawing boxes for services, load balancers and databases when the round asks for classes.',
      'Writing code before asking a single question.',
      'Naming patterns without saying what problem each one solves.',
      'Running out of time with code that has never compiled.',
    ],
  },
  mistakes: [
    'Answering a low-level design prompt with a diagram of services and databases. Confirm which height the interviewer wants first.',
    'Skipping clarifying questions, then designing for a problem nobody asked about.',
    'Using patterns as decoration. Every pattern needs a reason tied to something that varies.',
    'Leaving the code until the last ten minutes, so nothing runs when time is up.',
  ],
  quiz: [
    {
      kind: 'single',
      id: 'lld-q1',
      prompt: 'Which of these is a low-level design decision?',
      options: [
        {
          text: 'Whether `Order` keeps its own line items, or a separate class tracks them',
          correct: true,
          why: 'That is a choice about classes and their responsibilities inside one service, which is exactly what low-level design decides.',
        },
        { text: 'Whether orders live in a relational database or a key-value store', correct: false, why: 'Choosing data stores is a high-level design decision.' },
        { text: 'How many copies of the ordering service run at lunchtime', correct: false, why: 'Scaling whole services is a system design question.' },
        { text: 'Whether the app calls the ordering service directly or through a message queue', correct: false, why: 'How separate programs communicate is decided at the high level.' },
      ],
    },
    {
      kind: 'predictOutput',
      id: 'lld-q2',
      prompt: 'An interface and one implementation, as in the Daily Grind skeleton. What does this print?',
      snippetId: 'what-is-lld-payment',
      distractors: ['1225\ntrue\ntrue', '1550\nfalse\nfalse', '1225\nfalse\nfalse'],
      distractorWhy: [
        '`tooLittle` holds 1,200 cents, which is less than 1,225, so its `charge` returns false.',
        'Multiplication happens before addition, so the total is 2 × 450 + 325 = 1,225, not 2 × (450 + 325).',
        '`exact` holds exactly 1,225 cents, and `>=` is true when the two numbers are equal.',
      ],
      why: 'Multiplication first gives 1,225. The exact payment covers it because `>=` includes equality, and 1,200 cents does not cover it.',
    },
    {
      kind: 'multi',
      id: 'lld-q3',
      prompt: 'Which of these do interviewers evaluate in a low-level design round? Select all that apply.',
      options: [
        { text: 'Asking clarifying questions before designing', correct: true, why: 'Questions show you design for the real problem, and the answers shape every later choice.' },
        { text: 'Java that compiles and runs', correct: true, why: 'Working code, with a driver or tests, proves the design holds together.' },
        { text: 'How easily the design takes a new requirement', correct: true, why: 'Extensibility is often tested directly, with a second part added mid-round.' },
        { text: 'Naming as many patterns as possible', correct: false, why: 'Interviewers reward a pattern used for a reason; a list of pattern names is a red flag.' },
        { text: 'How fast you type', correct: false, why: 'Speed comes from a clear plan and compiling often, not from typing.' },
      ],
    },
    {
      kind: 'order',
      id: 'lld-q4',
      prompt: 'Put the opening of a strong answer in order.',
      items: ['Ask clarifying questions', 'List the main entities', 'Sketch the class diagram', 'Code the core flow with a driver', 'Discuss extensions and concurrency'],
      why: 'Questions shape the design, the diagram shapes the code, and extensions build on code that already runs. Lesson 10.2 turns this order into a timed framework.',
    },
    {
      kind: 'single',
      id: 'lld-q5',
      prompt: 'The interviewer adds: "Customers can also pay with an app wallet." In the skeleton, what is the smallest correct change?',
      options: [
        { text: 'Add a `WalletPayment` class that implements `PaymentMethod`', correct: true, why: '`Order` depends only on the interface, so the new way to pay is purely new code.' },
        { text: 'Add an if/else branch for wallets inside `Order.pay`', correct: false, why: 'That edits `Order` for every new way to pay, and the branches pile up in one method.' },
        { text: 'Copy `Order` into a new `WalletOrder` class', correct: false, why: 'Two copies of the order logic would drift apart with every later change.' },
        { text: 'Change `charge` so it also takes a wallet ID', correct: false, why: 'Changing the interface breaks `CashPayment` and every other implementation.' },
      ],
    },
  ],
  takeaways: [
    'High-level design picks the services and data stores; low-level design designs the classes and code inside one of them.',
    'Interviewers grade the path: clarifying, modeling, principles, patterns with reasons, working code, extensibility and concurrency.',
    'A strong answer asks first, gives every class one job, and ends with Java that runs.',
  ],
  deeper: [
    {
      title: 'the five round styles',
      blocks: [
        {
          kind: 'prose',
          md: 'Low-level design shows up in five formats, and lesson 10.1 covers each one in depth.',
        },
        {
          kind: 'prose',
          md: '- An [[ood-round|object-oriented design (OOD) discussion]]: clarify, draw the class diagram, write the key classes.\n- A [[machine-coding|machine coding round]]: build a runnable, modular solution in 90 to 120 minutes.\n- A [[code-design-round|code design round]]: implement a component, then extend it as requirements arrive.\n- A [[practical-multi-part|practical multi-part round]]: one realistic problem in parts that build on each other.\n- A [[data-structure-design|data-structure design round]]: a class with performance guarantees, such as constant-time operations.',
        },
      ],
    },
    {
      title: 'where the two heights meet',
      blocks: [
        {
          kind: 'prose',
          md: 'The line between the two heights is not a wall. A system design round may zoom into one component, and a low-level design round may ask how your service would handle more traffic. Answer the question asked, and offer the other height in a sentence.',
        },
      ],
    },
    {
      title: 'thread safety, in one paragraph',
      blocks: [
        {
          kind: 'prose',
          md: "The skeleton isn't [[thread-safe]]. If two threads add lines to one `Order` at the same moment, the `ArrayList` inside can lose an update or even throw an exception. A good first answer says so out loud, and Module 9 shows the fixes.",
        },
      ],
    },
    {
      title: 'the modern-Java version',
      blocks: [
        {
          kind: 'prose',
          md: "Since Java 16, a small value class such as `LineItem` can be a [[record]]: one line declares the fields, the constructor and the accessors. The skeleton uses classic classes because they work on every Java version an interview might use. Lesson 1.5 shows records, including how to validate them.",
        },
      ],
    },
  ],
  flashcards: [
    { front: 'What does high-level design decide?', back: 'The services, data stores and connections of a whole system: the city plan.' },
    { front: 'What does low-level design decide?', back: 'The classes, interfaces and code inside one component: the floor plan and its wiring.' },
    { front: 'Name the seven areas interviewers evaluate in a low-level design round.', back: 'Clarifying, modeling, principles, patterns with reasons, working code, extensibility and concurrency.' },
    { front: 'What should you do in the first minutes of a round?', back: 'Ask clarifying questions about users, scope and limits, and confirm you are designing the classes inside one service.' },
    { front: 'When does a design pattern belong in your answer?', back: 'When something in the problem varies, and you can say in one sentence why the pattern fits.' },
    { front: 'Why keep data in memory in a first low-level design answer?', back: 'It keeps the round on the design. A repository interface lets a database version plug in later.' },
  ],
  glossaryTerms: [
    'low-level-design',
    'high-level-design',
    'class',
    'class-diagram',
    'uml',
    'composition',
    'dependency',
    'realization',
    'interface',
    'clarifying-question',
    'extensibility',
    'concurrency',
    'thread',
    'trade-off',
    'design-pattern',
    'repository',
    'thread-safe',
    'record',
  ],
  related: ['how-to-use', 'java-workspace', 'round-styles', 'framework', 'requirements-to-objects'],
};

export default whatIsLldLesson;
