import type { UmlDiagram, WorkedLesson } from '../types';
import { unitFiles, unitOutput } from '../java';
import { FRAMEWORK_PHASES } from '../problems/framework';

const U = 'lessons/lesson-10-3-clarifying';

const clarifyMinutes = FRAMEWORK_PHASES[0]?.minutes ?? { 45: 5, 60: 5, 90: 6 };

/** The vending machine's first classes, each traceable to an answer from the clarifying questions. */
export const vendingDiagram: UmlDiagram = {
  classes: [
    {
      id: 'machine',
      name: 'VendingMachine',
      kind: 'class',
      x: 2,
      y: 2,
      fields: [
        { visibility: '-', name: 'products', type: 'Map<String, Product>', isFinal: true },
        { visibility: '-', name: 'insertedCents', type: 'long' },
      ],
      methods: [
        { visibility: '+', name: 'insert', params: 'coin: Coin', returns: 'void' },
        { visibility: '+', name: 'select', params: 'code: String', returns: 'Sale' },
      ],
    },
    {
      id: 'product',
      name: 'Product',
      kind: 'record',
      x: 48,
      y: 2,
      fields: [
        { visibility: '-', name: 'code', type: 'String', isFinal: true },
        { visibility: '-', name: 'name', type: 'String', isFinal: true },
        { visibility: '-', name: 'priceCents', type: 'long', isFinal: true },
      ],
      methods: [],
    },
    {
      id: 'coin',
      name: 'Coin',
      kind: 'enum',
      x: 2,
      y: 28,
      constants: ['NICKEL', 'DIME', 'QUARTER', 'DOLLAR'],
      fields: [{ visibility: '-', name: 'cents', type: 'int', isFinal: true }],
      methods: [{ visibility: '+', name: 'cents', params: '', returns: 'int' }],
    },
    {
      id: 'sale',
      name: 'Sale',
      kind: 'record',
      x: 48,
      y: 28,
      fields: [
        { visibility: '-', name: 'product', type: 'Product', isFinal: true },
        { visibility: '-', name: 'change', type: 'List<Coin>', isFinal: true },
      ],
      methods: [],
    },
  ],
  relations: [
    { id: 'catalog', from: 'machine', to: 'product', kind: 'association', navigable: true, label: 'products', toMultiplicity: '*', field: 'products' },
    { id: 'accepts', from: 'machine', to: 'coin', kind: 'dependency', label: 'accepts' },
    { id: 'returns', from: 'machine', to: 'sale', kind: 'dependency', label: 'returns' },
    { id: 'sold', from: 'sale', to: 'product', kind: 'association', navigable: true, label: 'product', toMultiplicity: '1', field: 'product' },
    { id: 'change', from: 'sale', to: 'coin', kind: 'association', navigable: true, label: 'change', toMultiplicity: '*', field: 'change' },
  ],
};

const VENDING_ORDER = ['VendingMachine.java', 'Coin.java', 'Product.java', 'Sale.java', 'NotEnoughMoneyException.java', 'Main.java'];

/** The driver's output from CI, as a Markdown list of inline code lines. */
const vendingOutput = (unitOutput(`${U}/vending`) ?? '')
  .trim()
  .split('\n')
  .map((line) => `- \`${line}\``)
  .join('\n');

export const clarifyingLesson: WorkedLesson = {
  id: 'clarifying',
  module: 'm10',
  order: 3,
  number: '10.3',
  format: 'worked',
  title: 'Clarifying requirements',
  idea: 'A handful of questions in a fixed order, from actors to what is out of scope, turns a vague prompt into requirements you can design against, and each answer shows up in your classes.',
  minutes: 13,
  prerequisites: ['framework', 'requirements-to-objects'],
  outcomes: [
    'Work through the clarifying checklist: actors, core use cases, constraints, limits, concurrency, persistence, input and output, extensibility and out of scope.',
    'Tell a question that changes the design from one that changes nothing, and skip the second kind.',
    'Write the answers down as requirements and stated assumptions, and trace each one into the code.',
  ],
  analogy: {
    title: "The architect's first visit",
    body: 'An architect hired to "design a house" does not start drawing. They ask who will live there, how many bedrooms, what the budget is, whether the plot is steep, and what can wait for later. Ten minutes of questions decide more of the house than ten hours of drawing.',
  },
  workedExamples: [
    {
      title: 'Nine things to clarify',
      intro:
        'Interview prompts are short on purpose: "Design a vending machine." The interviewer wants to see you turn that into a problem you can solve, using [[clarifying-question|clarifying questions]]. This checklist covers what a design depends on, in an order that flows.',
      blocks: [
        {
          kind: 'table',
          columns: ['Checklist item', 'Ask something like', 'What the answer changes'],
          rows: [
            ['Actors', 'Who uses it? Customers, staff, an admin?', 'Which use cases exist, and who calls each method.'],
            ['Core use cases', 'What has to work first?', 'The first code you write: the methods the driver calls.'],
            ['Constraints', 'Are there types, sizes or rules, such as coin types or spot sizes?', 'Enums, validation rules and the likely variation points.'],
            ['Limits', 'How many products, users or floors? How long can things wait?', 'Whether a simple list is fast enough, and what to validate.'],
            ['Concurrency', 'Can two requests touch the same thing at once?', 'Where a lock goes, and which steps must happen together.'],
            ['Persistence', 'Does data outlive the program, or is memory fine?', 'An in-memory repository, or an interface a database could implement later.'],
            ['Input and output', 'What comes in, what comes back, and how do errors show?', 'Parameter and return types, and the exceptions you throw.'],
            ['Extensibility', 'What is likely to change or grow?', 'Where an interface earns its place, and where a plain class is enough.'],
            ['Out of scope', 'What can I leave out: payments, screens, a database?', 'What you will not build, which protects your time.'],
          ],
          caption: 'The clarifying checklist, in the order that usually flows best.',
        },
        {
          kind: 'prose',
          md: 'The first two items come first for a reason. [[actor|Actors]] and core [[use-case|use cases]] tell you what the system is for, and every later answer hangs off them. Constraints and limits come next, then the cross-cutting questions: [[concurrency]], [[persistence]], and what goes in and out.',
        },
        {
          kind: 'prose',
          md: 'A question is worth asking when some answer to it would change a class, a method, a rule or a lock. "Can two couriers use the same locker bank at once?" changes where a lock goes. "What color is the machine?" changes nothing, so skip it.',
        },
        {
          kind: 'callout',
          tone: 'interview',
          md: `Clarifying is a [[timebox]] of about ${clarifyMinutes[45]} minutes in a 45- or 60-minute round and ${clarifyMinutes[90]} in a 90-minute one. Ask in checklist order, write the answers where the interviewer can see them, and stop when they signal that you have enough.`,
        },
      ],
    },
    {
      title: 'Clarifying the vending machine',
      intro:
        "Take the bank's [vending machine](/problems/vending-machine). Its first part is select, pay, dispense and return change; stock tracking comes in Part 2, and a refill mode with several payment methods in Part 3. Here is a five-minute conversation that pins down Part 1.",
      blocks: [
        {
          kind: 'table',
          columns: ['You ask', 'The interviewer says', 'What it changes'],
          rows: [
            ['Who uses the machine?', 'Customers buy. An operator refills it, but refills come later.', 'One actor for now, the customer. The operator waits for Part 3.'],
            ['What has to work first?', 'Pick a product, pay with coins, get the product and your change.', 'Two methods for the driver: insert a coin, then select a product.'],
            ['Which coins does it take?', 'Nickels, dimes, quarters and dollar coins.', 'A `Coin` enum with a value in cents, so no other coin can be passed in.'],
            ['How many products, at what prices?', 'Up to 30 slots, each under five dollars.', 'A map from slot code to product is plenty, with prices as `long` cents.'],
            ['How does a customer choose, and what comes back?', 'A slot code such as A1. Out comes the product and the change as coins.', '`select` takes a code and returns the product with a list of coins.'],
            ['What if they have not paid enough?', 'Keep the coins and say how much is missing.', 'An exception that carries the missing amount, thrown before anything changes.'],
            ['Does the machine always have coins for change?', '"Your call."', 'A stated assumption: unlimited coins for now. Limited coins would change how change is made.'],
            ['Can two people use it at once?', 'No. One machine, one coin slot.', 'No locks needed. One customer at a time.'],
            ['Does anything need to survive a restart?', 'No, keep it all in memory.', 'No repository or database yet.'],
            ['What will change later?', 'Stock counts, a refill mode and card payments.', 'All out of scope for Part 1, and payment is the likely variation point.'],
          ],
          caption: 'Ten questions, about five minutes. Every answer either shapes a class or rules something out.',
        },
        {
          kind: 'prose',
          md: 'Before designing, read the answers back as a short requirements list. Sorting them into [[functional-requirement|functional requirements]], [[non-functional-requirement|non-functional requirements]] and out of [[scope]] shows the interviewer what you heard, and gives you a checklist for the rest of the round.',
        },
        {
          kind: 'table',
          columns: ['Functional', 'Non-functional', 'Out of scope'],
          rows: [
            ['Insert nickels, dimes, quarters and dollar coins.', 'Everything stays in memory.', 'Stock counts and sold-out handling, for Part 2.'],
            ['Select a product by its slot code.', 'One customer at a time, so no locks.', 'Refill mode and card payments, for Part 3.'],
            ['Dispense the product and return the change as coins.', 'Money in whole cents, never a `double`.', 'Receipts and the screen.'],
            ['Refuse a sale that is not fully paid, and keep the coins.', 'Assumed: the machine never runs out of coins.', 'Remote monitoring.'],
          ],
          caption: 'The answers, written down the way you would on the whiteboard.',
        },
        {
          kind: 'callout',
          tone: 'intuition',
          md: '"Your call" is an invitation, not a dodge. Turn it into an [[assumption]]: say it out loud, write it in the requirements list, and keep it in one place in the code so it is cheap to change.',
        },
      ],
    },
    {
      title: 'The answers, visible in the code',
      intro:
        'Good clarifying leaves fingerprints. Here is Part 1 of the vending machine, and nearly every line traces back to one of the answers. Click a class to open its file.',
      blocks: [
        {
          kind: 'umlCode',
          title: 'The vending machine after clarifying',
          diagram: vendingDiagram,
          files: unitFiles(`${U}/vending`, { order: VENDING_ORDER }),
          caption: 'Four classes from ten answers: coins, products, a sale, and the machine that ties them together.',
        },
        {
          kind: 'prose',
          md: '"Nickels, dimes, quarters and dollar coins" became the `Coin` enum, so a foreign coin cannot even reach `insert`. "Prices in cents" became `long priceCents`. "Keep the coins and say what is missing" became `NotEnoughMoneyException`, thrown before `insertedCents` changes.',
        },
        {
          kind: 'prose',
          md: 'The assumption is visible too. `CHANGE_ORDER` hands out the largest coins first and never checks a supply, which only works if the machine never runs out, and the comment above it says so. If the interviewer later says coins are limited, that comment points at the one method to change.',
        },
        {
          kind: 'prose',
          md: `Run the driver and it prints:\n\n${vendingOutput}`,
        },
        {
          kind: 'callout',
          tone: 'simplification',
          md: '"One customer at a time" is why nothing here is locked: `insertedCents` belongs to whoever stands at the slot. Ask the same question about the parcel locker in Try it, and the answer is different.',
        },
      ],
    },
  ],
  tryIt:
    'A new prompt that is not in the problem bank. Pick the questions you would ask in the first five minutes, then reveal the answers and see how each question rates: must ask, useful or not needed.',
  tryItBlocks: [
    {
      kind: 'askInterviewer',
      title: 'Ask the interviewer: a parcel locker',
      prompt: 'Design the software for a self-service parcel locker.',
      questions: [
        {
          q: 'Who uses the locker?',
          answer: 'Couriers drop parcels off and customers pick them up. Staff can open any door, but leave staff out for now.',
          importance: 'mustAsk',
          why: 'The actors decide the use cases and the methods: a deposit for couriers and a pickup for customers.',
        },
        {
          q: 'What has to work first?',
          answer: 'A courier deposits a parcel in a free locker that fits, the customer gets a pickup code, and the code opens that locker once.',
          importance: 'mustAsk',
          why: 'This is the core flow and the first code you write. Everything else waits until it runs.',
        },
        {
          q: 'Do parcels and lockers come in sizes?',
          answer: 'Yes: small, medium and large. A parcel fits a locker of its size or bigger.',
          importance: 'mustAsk',
          why: 'Sizes add an enum, a fitting rule and a choice of locker. Finding out late means rewriting the allocation.',
        },
        {
          q: 'Can two couriers deposit at the same location at the same time?',
          answer: 'Yes, each location has two courier screens.',
          importance: 'mustAsk',
          why: 'Two deposits could grab the same free locker, so finding a locker and taking it must be one step under one lock.',
        },
        {
          q: 'How many lockers does a location have, and how long can a parcel wait?',
          answer: 'Up to 60 lockers. A parcel left for three days goes back to the courier.',
          importance: 'useful',
          why: 'Sixty lockers means a simple scan is fast enough. The three-day rule needs an injected clock so tests can move time.',
        },
        {
          q: 'What does a pickup code look like, and do I send it?',
          answer: 'Six digits, unique among the parcels waiting at that location. Just return it; another team sends the message.',
          importance: 'useful',
          why: 'It fixes the return type of the deposit method, adds a uniqueness rule to test, and keeps messaging out of scope.',
        },
        {
          q: 'What happens when no locker fits?',
          answer: 'Refuse the deposit with a clear reason. The courier keeps the parcel.',
          importance: 'useful',
          why: 'It defines the failure path: a domain exception, not a null or a waiting list.',
        },
        {
          q: 'Does anything need to survive a restart?',
          answer: 'No, keep everything in memory for this round.',
          importance: 'useful',
          why: 'In-memory repositories keep the round on the design, and an interface still leaves room for a database later.',
        },
        {
          q: 'What is likely to change later?',
          answer: 'How a locker is chosen, for example the one nearest the screen. New sizes are rare.',
          importance: 'useful',
          why: 'It tells you where an interface earns its place: the locker-choice rule, not the size enum.',
        },
        {
          q: 'Are payments or customer returns in scope?',
          answer: 'No payments. Returns might come up as a follow-up.',
          importance: 'useful',
          why: 'Naming what is out of scope protects your time, and you will recognize the follow-up when it arrives.',
        },
        {
          q: 'What color are the locker doors?',
          answer: 'No idea. Does it matter?',
          importance: 'irrelevant',
          why: 'No class, method or rule depends on it.',
        },
        {
          q: 'Should this run as microservices in the cloud?',
          answer: 'This round is about the classes inside one program.',
          importance: 'irrelevant',
          why: 'Deployment and service boundaries belong to high-level design, not to this round.',
        },
      ],
    },
  ],
  visualizerIds: [],
  interview: {
    whenToMention:
      'In every round, in the first few minutes, before any class appears. Say you will ask a handful of questions, ask them in checklist order, and read the answers back as a short requirements list before you design.',
    sayItLikeThis: [
      'Before I design anything, a few quick questions: who uses this, what has to work first, and what can I leave out?',
      "Can two couriers use the same location at once? If so, choosing a locker has to be atomic, and I'll design for that.",
      "I'll assume everything stays in memory and the machine never runs out of coins. Tell me if either is wrong.",
    ],
    followUps: [
      {
        q: 'Why do you need to know about concurrency this early?',
        a: 'Because it decides where the locks go. If two requests can take the same locker, finding it and taking it must happen as one step, and adding that late can mean reshaping the methods.',
      },
      {
        q: 'What would you leave out of scope?',
        a: "Payments, a real database, the screens, and anything the core use cases don't need. Saying it out loud saves time and shows judgment.",
      },
      {
        q: "You've asked a lot of questions. Can we start?",
        a: "Yes. Read the requirements back in one breath, name any assumptions, and move on to the entities. Once the interviewer signals they want to move, stop asking and keep the rest for later.",
      },
    ],
    redFlags: [
      'Starting the class diagram before asking a single question.',
      'Ten minutes of questions in a 45-minute round.',
      'Asking about deployment, databases or screen layouts in a round about classes.',
      'Hearing an answer, never writing it down, and designing against something else.',
    ],
  },
  mistakes: [
    'Asking only about features and forgetting the cross-cutting items: concurrency, persistence, and what goes in and out.',
    'Meeting "your call" with silence. State an assumption out loud and write it down.',
    'Treating every answer as something to build. "Out of scope" is a gift: it protects your time.',
    'Reading the whole checklist mechanically, including questions the prompt already answered.',
  ],
  quiz: [
    {
      kind: 'single',
      id: 'clr-q1',
      prompt: 'The interviewer says "Design a vending machine" and stops. What is your first move?',
      options: [
        {
          text: 'Ask who uses it and what has to work first, and note the answers',
          correct: true,
          why: 'Actors and core use cases anchor every other question, and noting the answers gives you a requirements list to design against.',
        },
        {
          text: 'Start the class diagram, since everyone knows how a vending machine works',
          correct: false,
          why: 'Everyone pictures a different machine. Coins or cards, stock or no stock, and what happens without change all shape the classes.',
        },
        {
          text: 'Ask which database the company uses',
          correct: false,
          why: 'Storage is a later, cross-cutting question, and in most rounds the answer is "keep it in memory".',
        },
        {
          text: 'List the design patterns that might apply',
          correct: false,
          why: 'Patterns answer requirements you do not know yet. Picking them first is pattern stuffing.',
        },
      ],
    },
    {
      kind: 'predictOutput',
      id: 'clr-q2',
      prompt: 'The vending machine gives change greedily, largest coin first. Here the machine holds a limited supply: each row of `supplies` is how many quarters, dimes and nickels it has. What does this print for 30 cents of change?',
      snippetId: 'clarifying-change',
      distractors: ['[25, 5]\n[10, 10, 10]\n[10, 10, 10]', '[25, 5]\n[25]\n[10, 10, 10]', '[25, 5]\ncannot make change\ncannot make change'],
      distractorWhy: [
        'Greedy takes the quarter whenever one is left, leaving 5 cents and no nickel. It never goes back to try three dimes instead.',
        '`change` returns an empty `Optional` unless the whole amount is paid, so a partial answer such as [25] is never printed.',
        'With no quarters at all, greedy moves straight to the dimes, and three of them make exactly 30.',
      ],
      why: 'With plenty of coins, greedy pays a quarter and a nickel. With one quarter, three dimes and no nickels it takes the quarter and gets stuck at 5 cents, even though three dimes would work. That is why "does the machine ever run out of coins?" changes the design.',
    },
    {
      kind: 'multi',
      id: 'clr-q3',
      prompt: 'Which of these questions could change the design of a parcel locker? Select all that apply.',
      options: [
        { text: 'Can two couriers deposit at the same location at once?', correct: true, why: 'If yes, choosing and taking a locker must be one step under one lock.' },
        { text: 'Do lockers come in sizes?', correct: true, why: 'Sizes add an enum, a fitting rule and an allocation choice.' },
        { text: 'How long can a parcel wait before it goes back?', correct: true, why: 'An expiry rule needs an injected clock and a check, and tests that move time.' },
        { text: 'What brand of touch screen do the lockers use?', correct: false, why: 'No class or method depends on the hardware brand.' },
        { text: 'Will it run on one server or many?', correct: false, why: 'That is a deployment question from high-level design. This round designs the classes inside one program.' },
      ],
    },
    {
      kind: 'single',
      id: 'clr-q4',
      prompt: 'You ask whether the machine always has coins for change, and the interviewer says "Your call." What do you do?',
      options: [
        {
          text: 'State an assumption out loud, write it down, and keep it in one place in the code',
          correct: true,
          why: 'A stated assumption shows judgment and keeps the round moving, and keeping it in one place makes it cheap to change later.',
        },
        { text: 'Ask again until the interviewer picks an answer', correct: false, why: '"Your call" is the answer. Pressing for more wastes time and suggests you cannot decide.' },
        { text: 'Handle every possibility, limited and unlimited coins, to be safe', correct: false, why: 'Building both doubles the work for a case nobody asked for. Choose one and say how you would switch.' },
        { text: 'Move on without mentioning it', correct: false, why: 'A silent assumption looks like a gap if the interviewer had the other answer in mind.' },
      ],
    },
    {
      kind: 'single',
      id: 'clr-q5',
      prompt: 'About how long should clarifying take in a 45-minute round?',
      options: [
        {
          text: `About ${clarifyMinutes[45]} minutes`,
          correct: true,
          why: 'Enough to fix the actors, use cases, constraints and scope, while leaving most of the round for design and code.',
        },
        { text: 'About fifteen minutes', correct: false, why: 'That is a third of the round. Questions this long crowd out the design and the code.' },
        { text: 'None: ask questions as they come up while coding', correct: false, why: 'Answers found mid-code often force rewrites. A few minutes up front are cheaper.' },
        { text: 'As long as it takes to answer every possible question', correct: false, why: 'Ask what changes the design and state assumptions for the rest; the checklist is a guide, not a quota.' },
      ],
    },
  ],
  takeaways: [
    'Cover the checklist in order: actors, core use cases, constraints, limits, concurrency, persistence, input and output, extensibility, and out of scope.',
    'Ask the questions whose answers change a class, a method, a rule or a lock, and skip the ones that change nothing.',
    'Write the answers down as a short requirements list, and turn "your call" into a stated assumption.',
  ],
  deeper: [
    {
      title: 'clarifying a data-structure round',
      blocks: [
        {
          kind: 'prose',
          md: 'Data-structure rounds need different questions. For a [[lru-cache|least recently used (LRU) cache]], ask: what types are the keys and values, does `get` count as a use, what happens at capacity zero, and what cost does each operation need? The answers decide the collections, so they matter as much as actors do in a bigger design.',
        },
      ],
    },
    {
      title: 'thread safety, and the question that decides it',
      blocks: [
        {
          kind: 'prose',
          md: 'The vending machine is not [[thread-safe]], and the clarifying answer says it does not need to be. The parcel locker is different: two couriers can each see locker 7 free and both put a parcel in it, a [[check-then-act]] [[race-condition|race condition]]. One lock around "find a free locker and take it" fixes it, and you only know to add it because you asked.',
        },
      ],
    },
    {
      title: 'requirements you did not hear',
      blocks: [
        {
          kind: 'prose',
          md: 'Some requirements go unspoken because everyone expects them: money never as a `double`, bad input rejected with a clear error, time from an injected `Clock`. Mention them in a sentence rather than asking, then build them in. Lesson 10.4 picks up from here, turning the requirements list into entities and relationships.',
        },
      ],
    },
  ],
  flashcards: [
    { front: 'Name the nine items on the clarifying checklist.', back: 'Actors, core use cases, constraints, limits, concurrency, persistence, input and output, extensibility, out of scope.' },
    { front: 'How long should clarifying take?', back: `About ${clarifyMinutes[45]} minutes in a 45- or 60-minute round and ${clarifyMinutes[90]} in a 90-minute one: enough to fix the scope, not to design.` },
    { front: 'What makes a clarifying question worth asking?', back: 'Some answer to it would change a class, a method, a rule or a lock. If no answer would, skip it.' },
    { front: 'The interviewer says "your call." What do you do?', back: 'State an assumption out loud, write it down, and keep it in one place so it is cheap to change.' },
    { front: 'Why ask about concurrency early?', back: 'It decides whether steps such as finding a free locker and taking it must happen together under one lock.' },
    { front: 'Why ask what is out of scope?', back: 'It protects your time and shows judgment. Payments, real databases and screens usually stay out.' },
  ],
  glossaryTerms: [
    'clarifying-question',
    'actor',
    'use-case',
    'concurrency',
    'persistence',
    'timebox',
    'functional-requirement',
    'non-functional-requirement',
    'scope',
    'assumption',
    'lru-cache',
    'thread-safe',
    'check-then-act',
    'race-condition',
  ],
  related: ['framework', 'entities-live', 'requirements-to-objects', 'round-styles', 'concurrency-questions'],
};

export default clarifyingLesson;
