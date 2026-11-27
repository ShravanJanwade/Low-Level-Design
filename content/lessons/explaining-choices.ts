import type { UmlDiagram, WorkedLesson } from '../types';
import { unitFiles, unitOutput } from '../java';

const U = 'lessons/lesson-10-9-explaining-choices';

/** The logger sketch: formats and sinks vary independently, and Logger pairs them. */
export const loggerChoicesDiagram: UmlDiagram = {
  classes: [
    {
      id: 'logger',
      name: 'Logger',
      kind: 'class',
      x: 34,
      y: 2,
      fields: [{ visibility: '-', name: 'outputs', type: 'List<Output>', isFinal: true }],
      methods: [
        { visibility: '+', name: 'addOutput', params: 'formatter, sink', returns: 'void' },
        { visibility: '+', name: 'log', params: 'level, message', returns: 'void' },
      ],
    },
    {
      id: 'formatter',
      name: 'Formatter',
      kind: 'interface',
      x: 2,
      y: 20,
      fields: [],
      methods: [{ visibility: '+', name: 'format', params: 'record', returns: 'String', isAbstract: true }],
    },
    {
      id: 'sink',
      name: 'Sink',
      kind: 'interface',
      x: 74,
      y: 20,
      fields: [],
      methods: [{ visibility: '+', name: 'write', params: 'line', returns: 'void', isAbstract: true }],
    },
    { id: 'plain', name: 'PlainFormatter', kind: 'class', x: 0, y: 36, fields: [], methods: [] },
    { id: 'json', name: 'JsonFormatter', kind: 'class', x: 21, y: 36, fields: [], methods: [] },
    { id: 'console', name: 'ConsoleSink', kind: 'class', x: 58, y: 36, fields: [{ visibility: '-', name: 'label', type: 'String', isFinal: true }], methods: [] },
    { id: 'memory', name: 'MemorySink', kind: 'class', x: 80, y: 36, fields: [], methods: [{ visibility: '+', name: 'lines', params: '', returns: 'List<String>' }] },
  ],
  relations: [
    { id: 'uses-formatter', from: 'logger', to: 'formatter', kind: 'association', navigable: true, label: 'formatter', toMultiplicity: '*' },
    { id: 'uses-sink', from: 'logger', to: 'sink', kind: 'association', navigable: true, label: 'sink', toMultiplicity: '*' },
    { id: 'r-plain', from: 'plain', to: 'formatter', kind: 'realization' },
    { id: 'r-json', from: 'json', to: 'formatter', kind: 'realization' },
    { id: 'r-console', from: 'console', to: 'sink', kind: 'realization' },
    { id: 'r-memory', from: 'memory', to: 'sink', kind: 'realization' },
  ],
};

const LOGGER_ORDER = [
  'Logger.java',
  'Formatter.java',
  'Sink.java',
  'PlainFormatter.java',
  'JsonFormatter.java',
  'ConsoleSink.java',
  'MemorySink.java',
  'LogRecord.java',
  'Level.java',
  'Main.java',
];

export const explainingChoicesLesson: WorkedLesson = {
  id: 'explaining-choices',
  module: 'm10',
  order: 9,
  number: '10.9',
  format: 'worked',
  title: 'Explaining your choices',
  idea: 'Give every design decision a "because": what you chose, the force in the problem behind it, and what it buys for the next change; then name the tempting patterns you skipped and what each choice costs.',
  minutes: 13,
  prerequisites: ['encapsulate-what-varies', 'choosing-patterns', 'framework'],
  outcomes: [
    'Explain a design decision in one sentence that names the decision, the force behind it and what it buys.',
    'Name the patterns a problem invites that you chose not to use, with the reason and what would change your mind.',
    'State the trade-off behind a choice before the interviewer asks for it.',
  ],
  analogy: {
    title: 'The hiking guide who says why',
    body: "A good hiking guide doesn't just point at a trail. She says, \"We'll take the ridge, because the valley path floods after rain; not the shortcut, because it's steep and we have kids with us; and if the sky clears, we'll come back through the valley.\" You trust the route because you heard the reason, the options she turned down and when she would change her mind.",
  },
  workedExamples: [
    {
      title: 'The because sentence',
      intro:
        "Interviewers can't see your reasoning unless you say it. One sentence per decision is enough if it has three parts: what you chose, the force behind it, and what it buys.",
      blocks: [
        {
          kind: 'prose',
          md: 'The force is usually something that varies, or a requirement you can point at. The classic shape is **"I\'m using X here because Y varies independently of Z."** Then add what it buys: "so a new Y is one new class, and Z doesn\'t change."',
        },
        {
          kind: 'table',
          columns: ['Template', 'Said in a bank problem'],
          rows: [
            [
              '"I\'m using X because Y varies independently of Z."',
              '[Parking lot](/problems/parking-lot): "I\'m putting fees behind a `FeeStrategy` because how we charge varies independently of how we park, so a new rate is one new class."',
            ],
            [
              '"Part N asks for A, so B sits behind an interface."',
              '[Snake and ladder](/problems/snake-and-ladder): "Part 3 adds special cells without editing the game loop, so every cell kind implements one `Cell` interface."',
            ],
            [
              '"I need A and B to be fast, so I combine C and D."',
              '[LRU cache](/problems/lru-cache): "A `HashMap` finds an entry in O(1) and a doubly linked list moves it in O(1), so `get` and `put` are both O(1)."',
            ],
            [
              '"The same action means different things in different states, so I\'m using State."',
              '[Vending machine](/problems/vending-machine): "Pressing select before paying and after paying do different things, and refill mode in Part 3 is one more state."',
            ],
            [
              '"This costs A; I\'m accepting it because B."',
              '[Rate limiter](/problems/rate-limiter): "A token bucket lets a short burst through; I\'m accepting that because it keeps two numbers per client instead of every request time."',
            ],
          ],
          caption: 'Five templates, each with a sentence you could say in that bank problem.',
        },
        {
          kind: 'prose',
          md: 'Each example names something specific from its problem: fees, cells, [[big-o|O(1)]] operations, states, memory. "It\'s more flexible" or "it\'s best practice" names nothing, so the interviewer learns nothing about your judgment. In the least recently used (LRU) cache row, the sentence even carries the performance argument that a data-structure round grades.',
        },
        {
          kind: 'prose',
          md: "Here is the first template on [the logger framework](/problems/logger-framework), whose Part 2 asks for several sinks and formats. A sink is where log lines go, such as the console or a file, and a format is how each line looks, such as plain text or JavaScript Object Notation (JSON). Any format can go to any sink, so the two are separate [[variation-point|variation points]].",
        },
        { kind: 'uml', diagram: loggerChoicesDiagram, caption: 'Formatter and Sink vary independently; Logger pairs one of each per output.', title: 'A logger with two independent variation points' },
        {
          kind: 'code',
          files: unitFiles(`${U}/logger-choices`, { order: LOGGER_ORDER }),
          runnable: true,
          mainClass: 'logger.Main',
          output: unitOutput(`${U}/logger-choices`),
          caption: 'The sketch, run: plain text to the console and JSON to an audit file, from one logger.',
        },
        {
          kind: 'prose',
          md: 'Say it like this: "Sinks and formats vary independently: any format can go to any sink. So each is its own interface, and the logger pairs them when it is set up. Two sinks and two formats are four small classes covering four pairings, where a subclass per pairing would multiply into a [[class-explosion|class explosion]]."',
        },
      ],
    },
    {
      title: 'Naming the patterns you chose not to use',
      intro:
        'Every walkthrough in the bank lists the patterns it used and the ones it deliberately skipped. The skipped list matters as much: it shows you saw the obvious options and turned them down for a reason, not out of ignorance.',
      blocks: [
        {
          kind: 'prose',
          md: 'Use the same shape, turned around: **"I considered X, but Y, so I went with Z."** If a later part might change your mind, add the trigger: "If we ever need W, X becomes worth it." Mention a skipped pattern only when the problem seems to invite it; listing every pattern you know is a [[red-flag|red flag]] of its own.',
        },
        {
          kind: 'table',
          columns: ['Problem', 'Pattern not used', 'Why not', 'What would change my mind'],
          rows: [
            [
              '[Parking lot](/problems/parking-lot)',
              'Singleton for the lot',
              'Tests need fresh lots, and the gates in Part 3 can share one lot that is passed to them.',
              'Nothing: one instance passed in still beats a hidden global.',
            ],
            [
              '[Parking lot](/problems/parking-lot)',
              'Factory for vehicles',
              'A `Vehicle` record with a `VehicleType` enum covers every type, and making one never varies.',
              'Vehicle types that need different setup, such as electric cars with a charging plan.',
            ],
            ['[Vending machine](/problems/vending-machine)', 'Strategy for payment, in Part 1', 'Coins are the only way to pay in Part 1.', 'Part 3 adds several payment methods.'],
            ['[Library management](/problems/library-management)', 'Observer, in Part 1', 'Nothing needs to hear about returns yet.', 'Part 3: notify the next reader when a reserved book comes back.'],
            ['[Logger framework](/problems/logger-framework)', 'Decorator for formats', 'Formats do not stack: each output uses exactly one.', 'Formats that layer, such as a timestamp wrapped around JSON.'],
          ],
          caption: 'Patterns deliberately not used, each with its reason and the trigger that would bring it in.',
        },
        {
          kind: 'prose',
          md: 'Look at the last column. Saying what would change your mind turns a "no" into a judgment the interviewer can follow, and it often predicts the next part. When Part 3 of the vending machine asks for several payment methods, you have already said where Strategy goes.',
        },
        {
          kind: 'callout',
          tone: 'interview',
          md: 'Interviewers often ask "Why isn\'t this a Singleton?", because a one-of-a-kind object seems to invite one. A calm answer about tests and hidden dependencies, as in [the Singleton lesson](/learn/m5/singleton), scores better than either using it by reflex or announcing that Singletons are bad.',
        },
      ],
    },
    {
      title: 'Trade-offs, out loud',
      intro:
        'Every real choice gives something up. Naming what you gave up, before the interviewer asks, is what [[trade-off]] talk sounds like, and it is one of the clearest signals of seniority.',
      blocks: [
        {
          kind: 'prose',
          md: 'The template has four beats: **"I chose A over B; A costs X; I\'m accepting that because Y; if Z changed, I\'d switch to B."** It works the same for data structures, locks and storage.',
        },
        {
          kind: 'table',
          columns: ['Choice', 'What it costs', 'Why that is acceptable here', 'When to switch'],
          rows: [
            [
              '[Rate limiter](/problems/rate-limiter): a token bucket over a log of request times',
              'A short burst gets through after a quiet spell',
              'It keeps two numbers per client instead of every request time',
              'When the limit must hold exactly over any window',
            ],
            [
              '[Movie ticket booking](/problems/movie-ticket-booking): one lock per show',
              'Bookings for one popular show wait in line',
              'Shows never share seats, so the waiting stays inside one show',
              'If one show becomes the bottleneck, lock per row or per seat',
            ],
            [
              '[Library management](/problems/library-management): an in-memory repository',
              'Everything is lost on restart',
              'The round is about the design, and an interface lets a database plug in later',
              'When the interviewer makes persistence a requirement',
            ],
            [
              '[Parking lot](/problems/parking-lot): an enum for spot sizes',
              'A new size edits the enum',
              'Sizes are a small, closed set with no behavior of their own',
              'When each size needs its own rules, give each one a class',
            ],
          ],
          caption: 'Four choices from bank problems, with both sides of each trade-off.',
        },
        {
          kind: 'prose',
          md: 'Weak explanations reuse a few empty phrases. Swap each one for the force behind the choice:',
        },
        {
          kind: 'table',
          columns: ['Instead of', 'Say'],
          rows: [
            ['"It\'s more flexible."', 'Flexible for what change? "A new fee rule is one new class."'],
            ['"It\'s best practice."', 'Why here? "Fees vary independently of parking."'],
            ['"Just in case we need it."', 'Name the case, or leave the code out. "Part 2 may add floors" is a reason to keep spots in one place, not to build floors now.'],
            ['"I always use X."', 'Tie it to this problem: "Two users can book one seat, so booking takes the show\'s lock."'],
            ['"It\'s cleaner."', 'Say what got simpler: "`ParkingLot` no longer knows any fee rule."'],
          ],
          caption: 'Empty phrases, and what to say instead.',
        },
        {
          kind: 'callout',
          tone: 'mistake',
          md: 'Explaining only when asked. A silent design looks like luck; one sentence per decision, said as you make it, costs seconds and earns most of the credit.',
        },
      ],
    },
  ],
  tryIt:
    'Phrase cards. Each front describes a moment in a bank problem. Say your explanation out loud before you flip the card, then compare: does yours name the decision, the force behind it and what it buys?',
  tryItBlocks: [
    {
      kind: 'cards',
      title: 'Phrase cards: say why',
      cards: [
        {
          front: 'Parking lot: fees differ by vehicle type and time of day, and the interviewer asks why you added an interface.',
          back: '"I\'m putting fees behind a `FeeStrategy` because how we charge varies independently of how we park. A new rate is one new class, and `ParkingLot` doesn\'t change."',
        },
        {
          front: 'Logger framework: any format can be written to any sink.',
          back: '"Sinks and formats vary independently, so each is its own interface and the logger pairs them. Two of each is four classes, not a subclass per pairing."',
        },
        {
          front: "Parking lot: the interviewer asks why `ParkingLot` isn't a Singleton.",
          back: '"I considered it, but tests need fresh lots, and the gates can share one instance that I pass in. A static instance would hide that dependency and let tests leak into each other."',
        },
        {
          front: 'Vending machine: what a button does depends on whether money has been inserted.',
          back: '"I\'m using State because the same action means different things in different states. Refill mode in Part 3 is then one more state class, not another `if` in every method."',
        },
        {
          front: 'LRU cache: the interviewer asks why you need two data structures.',
          back: '"The `HashMap` finds an entry in O(1), and the doubly linked list moves or removes it in O(1). Either one alone makes `get` or eviction O(n)."',
        },
        {
          front: 'Movie ticket booking: you guarded booking with a simple synchronized method, and the interviewer asks if that is the best choice.',
          back: '"It\'s correct and simple, and it makes bookings for the same show wait for each other. If that showed up under load, I\'d lock per row instead. Part 3 asks for correctness first, so I chose the simple version."',
        },
        {
          front: 'Library management: you left Observer out of Part 1.',
          back: '"Nothing needs to hear about returns yet. When Part 3 asks to notify the next reader, Observer earns its place; adding it now would be a subject with no observers."',
        },
        {
          front: 'Rate limiter: you picked a token bucket, and the interviewer asks what it costs.',
          back: '"It lets a short burst through after a quiet spell. I\'m accepting that because it stores two numbers per client; if the limit had to be exact over any window, I\'d keep a log of request times instead."',
        },
      ],
    },
  ],
  visualizerIds: [],
  interview: {
    whenToMention:
      'Every time you make a design decision: while you sketch the classes, when you add an interface, when you pick a data structure or a lock, and when a new part arrives. Say the reason as you make the choice, not in a summary at the end.',
    sayItLikeThis: [
      "I'm putting fees behind a `FeeStrategy` because how we charge varies independently of how we park, so a new rate is one new class.",
      'I considered a Singleton for the lot, but tests need fresh lots and the gates can share one instance that I pass in.',
      'I chose a token bucket over a log of request times: it lets a short burst through, but it keeps two numbers per client instead of every timestamp.',
      'Nothing else varies yet, so everything else stays a plain class.',
    ],
    followUps: [
      {
        q: 'Why did you use a pattern here?',
        a: 'Point at the force in the requirements: "The prompt lists three fee rules and says more are coming, so the fee rule varies independently of parking." Then the consequence: "A new rule is one class, and `ParkingLot` doesn\'t change."',
      },
      {
        q: 'What else did you consider?',
        a: 'Name one real alternative and why you turned it down: "An enum with a method per constant, but the rules need settings such as rates, and the set isn\'t closed." Then say what would make you switch.',
      },
      {
        q: 'What does this design cost you?',
        a: 'Give an honest cost and why it is acceptable: "An interface and a class per rule, so more files to read. With three rules already named, that beats one method full of branches."',
      },
    ],
    redFlags: [
      '"It\'s best practice" or "it\'s more flexible", with no force from the problem named.',
      'Listing skipped patterns that have nothing to do with the problem.',
      'Defending a choice instead of weighing it when the interviewer pushes back.',
      'Saying nothing about any decision until the end of the round.',
    ],
  },
  mistakes: [
    'Naming the pattern instead of the reason. "I used Strategy" says what; "because fees vary independently of parking" says why, and the why is what gets graded.',
    'Vague forces such as flexible, clean or scalable. Name the specific change the design absorbs.',
    'Listing every pattern you turned down. Mention only the ones the problem seems to invite.',
    'Treating pushback as an attack. Weigh the alternative out loud; changing your mind for a stated reason scores well.',
  ],
  quiz: [
    {
      kind: 'predictOutput',
      id: 'exc-q1',
      prompt:
        'A candidate says: "I\'m using a `LinkedHashMap` in access order because it keeps entries from least to most recently used, so removing the eldest gives me a least recently used cache." What does this print?',
      snippetId: 'explaining-choices-access-order',
      distractors: ['[b, c]', '[a, b, c]', '[c, a]'],
      distractorWhy: [
        '`get("a")` made a the most recently used entry, so b became the eldest and was removed when c arrived.',
        '`removeEldestEntry` returns true once there are more than two entries, so the map never keeps three.',
        'Access order runs from least to most recently used. a was read before c was added, so a comes first.',
      ],
      why: 'The constructor\'s third argument, true, puts the map in access order, so `get("a")` moves a to the end. Adding c makes three entries, and the eldest, b, is removed, leaving [a, c]. The explanation was right, and the code backs it up.',
    },
    {
      kind: 'single',
      id: 'exc-q2',
      prompt: 'Which explanation of a `FeeStrategy` interface in the parking lot is strongest?',
      options: [
        {
          text: '"The prompt lists three fee rules and more are coming, so fees vary independently of parking. A new rule is one class, and `ParkingLot` doesn\'t change."',
          correct: true,
          why: 'It names the force from the requirements and the consequence for the next change.',
        },
        { text: '"Strategy is best practice for fees."', correct: false, why: 'It names a pattern and an authority, but nothing about this problem.' },
        { text: '"Interfaces make code more flexible."', correct: false, why: 'Flexible for what? Without the specific change it absorbs, the interviewer learns nothing.' },
        { text: '"I put an interface in front of every class."', correct: false, why: 'That is a habit, not a reason, and it hints at building abstractions nobody needs.' },
      ],
    },
    {
      kind: 'single',
      id: 'exc-q3',
      prompt: 'The interviewer asks, "Why didn\'t you use a factory for vehicles?" Which answer is best?',
      options: [
        {
          text: '"Making a vehicle doesn\'t vary: a record with a `VehicleType` enum covers every type. If types needed different setup, I\'d add a factory then."',
          correct: true,
          why: 'It gives the reason, ties it to this problem, and says what would change the decision.',
        },
        { text: '"Factories are overused."', correct: false, why: 'That is a general opinion, not a reason about this design.' },
        { text: '"I didn\'t think of it."', correct: false, why: 'Honest, but it wastes the chance to reason about it now. Weigh it out loud instead.' },
        { text: '"Patterns slow the round down."', correct: false, why: 'Some cost time and some save it. The question is whether this one solves a problem here.' },
      ],
    },
    {
      kind: 'multi',
      id: 'exc-q4',
      prompt: 'When is a pattern you chose not to use worth mentioning? Select all that apply.',
      options: [
        { text: 'When the problem seems to invite it, such as a Singleton for the one parking lot', correct: true, why: 'Addressing the obvious option shows you weighed it.' },
        { text: 'When a later part might bring it in, and you can name the trigger', correct: true, why: 'Naming the trigger shows foresight without building anything early.' },
        { text: 'To show how many patterns you know', correct: false, why: 'A list of unrelated patterns reads as [[pattern-itis]], not judgment.' },
        { text: 'For every class in the design', correct: false, why: 'That buries the decisions that matter. Mention only the tempting alternatives.' },
      ],
    },
    {
      kind: 'order',
      id: 'exc-q5',
      prompt: 'Put the beats of a full explanation in order.',
      items: [
        'The decision: what you chose',
        'The force: what varies, or which requirement asks for it',
        'The consequence: what the next change will cost',
        'The trade-off: what it gives up, and when you would switch',
      ],
      why: 'The decision comes first so the interviewer knows what you are justifying, then the force that justifies it, then what it buys, and finally its price.',
    },
  ],
  takeaways: [
    'Give every design decision a because: the decision, the force behind it, and what it buys for the next change.',
    'Name the patterns the problem invites but you skipped, with the reason and what would change your mind.',
    'Say what each choice costs before you are asked; a specific force beats words like flexible, clean or best practice.',
  ],
  deeper: [
    {
      title: 'Bridge, when two things vary independently',
      blocks: [
        {
          kind: 'prose',
          md: "When the two dimensions are a class hierarchy and the way each class is carried out, the arrangement has a name: the [[bridge-pattern|Bridge pattern]], from [lesson 6.6](/learn/m6/bridge). The logger's sinks and formats are simpler, two strategies paired at setup. Either way the sentence is the same: these two things vary independently, so neither should be a subclass of the other.",
        },
      ],
    },
    {
      title: 'when the interviewer disagrees',
      blocks: [
        {
          kind: 'prose',
          md: 'Pushback is often a test of judgment, not a sign you are wrong. Restate the concern, weigh it against your reason, and decide out loud: "Fair point: with one fee rule, the interface may be early. I\'d keep it because the prompt says more are coming, and drop it otherwise." Changing your mind for a stated reason is a strong signal, not a weak one.',
        },
      ],
    },
    {
      title: 'thread safety',
      blocks: [
        {
          kind: 'prose',
          md: "`Logger` and `MemorySink` keep `ArrayList`s, which are not safe for several threads. A logger shared by many threads would guard `log` and `addOutput` with one lock, or hand records to a background thread; the logger framework's Part 3 asks for exactly that, and [producer–consumer](/learn/m9/producer-consumer) shows the queue behind it.",
        },
      ],
    },
    {
      title: 'records, and their classic form',
      blocks: [
        {
          kind: 'prose',
          md: "`LogRecord` and the logger's private `Output` are [[record|records]], which need Java 16 or later. On older Java each would be a small final class with private final fields, a constructor that validates them, accessors, and `equals` and `hashCode`. The explanation stays the same either way: a value with no identity of its own.",
        },
      ],
    },
  ],
  flashcards: [
    { front: 'What are the three parts of a design explanation?', back: 'The decision, the force behind it (what varies, or which requirement asks for it), and what it buys for the next change.' },
    { front: 'Complete the template: "I\'m using X here because Y…"', back: '"…varies independently of Z", then what that buys: "so a new Y is one new class, and Z doesn\'t change."' },
    { front: 'How do you mention a pattern you chose not to use?', back: '"I considered X, but Y, so I went with Z", plus what would change your mind.' },
    { front: 'Which skipped patterns are worth mentioning?', back: 'Only those the problem seems to invite, such as a Singleton for the one parking lot, or one a later part may need.' },
    { front: 'What is the four-beat trade-off template?', back: '"I chose A over B; A costs X; I accept that because Y; if Z changed, I would switch to B."' },
    { front: 'Why are "flexible" and "best practice" weak reasons?', back: 'They name no force from the problem, so the interviewer cannot tell whether you understood why the choice fits.' },
  ],
  glossaryTerms: ['variation-point', 'big-o', 'class-explosion', 'red-flag', 'trade-off', 'pattern-itis', 'bridge-pattern', 'record'],
  related: ['encapsulate-what-varies', 'choosing-patterns', 'strategy', 'singleton', 'bridge', 'level-expectations', 'new-requirements'],
};

export default explainingChoicesLesson;
