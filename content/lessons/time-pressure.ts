import type { SequenceSpec, WorkedLesson } from '../types';
import { unitFiles, unitOutput } from '../java';
import { CODE_PHASE, FRAMEWORK_PHASES } from '../problems/framework';

const U = 'lessons/lesson-10-6-time-pressure';

/** Minutes of the Code phase in a 60-minute round, from the shared framework. */
const codeMinutes60 = FRAMEWORK_PHASES[CODE_PHASE]?.minutes[60] ?? 22;

/** One park call in the grown version: the driver, the service and the in-memory repository. */
export const parkSequence: SequenceSpec = {
  participants: [
    { id: 'main', label: 'main: Main' },
    { id: 'lot', label: 'lot: ParkingLot' },
    { id: 'tickets', label: 'tickets: TicketRepository' },
  ],
  messages: [
    { from: 'main', to: 'lot', label: 'park("KA-04")', kind: 'sync', caption: 'The driver calls the service method from the API, exactly as it did in the skeleton.' },
    { from: 'lot', to: 'tickets', label: 'findAll()', kind: 'sync', caption: 'To find the lowest free spot, the service asks the repository which spots are taken.' },
    { from: 'tickets', to: 'lot', label: 'tickets 1 and 3', kind: 'return', caption: 'Spots 1 and 3 are taken, so spot 2 is the lowest free one.' },
    { from: 'lot', to: 'tickets', label: 'save(ticket 4)', kind: 'sync', caption: 'Only after the spot is chosen does the new ticket go into the in-memory repository.' },
    { from: 'tickets', to: 'lot', label: '', kind: 'return', caption: 'Saving returns nothing, because it is a command.' },
    { from: 'lot', to: 'main', label: 'ticket 4, spot 2', kind: 'return', caption: 'The driver prints one line for this step of the story.' },
  ],
};

const SKELETON_ORDER = ['ParkingLot.java', 'TicketRepository.java', 'InMemoryTicketRepository.java', 'Ticket.java', 'Main.java'];
const CORE_ORDER = ['ParkingLot.java', 'LotFullException.java', 'UnknownTicketException.java', 'InMemoryTicketRepository.java', 'TicketRepository.java', 'Ticket.java', 'Main.java'];

export const timePressureLesson: WorkedLesson = {
  id: 'time-pressure',
  module: 'm10',
  order: 6,
  number: '10.6',
  format: 'worked',
  title: 'Coding under time pressure',
  idea: 'Under the clock, get a walking skeleton running first, compile every few minutes, build the core flow before any extra, keep data in in-memory repositories, and let a readable driver show the system working.',
  minutes: 13,
  prerequisites: ['framework', 'repositories', 'testing-demoing'],
  outcomes: [
    'Build a walking skeleton in the first minutes of coding, then grow it one rule at a time.',
    'Keep the code compiling every few minutes, and order the work so the core flow runs before any extra.',
    'Use in-memory repositories and a readable driver so the system can be shown working at any moment.',
  ],
  analogy: {
    title: 'Framing a house',
    body: 'Builders put up the whole frame before they finish any room: walls, roof and doorways, rough but standing. From then on, every day of work makes a standing house better. Nobody tiles a bathroom on a lot with no walls.',
  },
  workedExamples: [
    {
      title: 'Minute 8: a walking skeleton',
      intro: `Take the bank's [parking lot](/problems/parking-lot). Part 1 is one floor with park, unpark and tickets; Part 2 adds floors, spot sizes and hourly fees, and Part 3 several entry gates at once. In a 60-minute round the code phase is about ${codeMinutes60} minutes, so its first few minutes must produce something that runs.`,
      blocks: [
        {
          kind: 'prose',
          md: 'A [[walking-skeleton|walking skeleton]] is the thinnest version of the system that runs end to end. Every class from your [[api|application programming interface (API)]] exists and is wired to the next, the [[driver]] calls the service, and the service keeps its data in an [[in-memory-repository|in-memory repository]]. The logic can still be fake.',
        },
        {
          kind: 'code',
          files: unitFiles(`${U}/skeleton`, { order: SKELETON_ORDER }),
          runnable: true,
          mainClass: 'parkinglot.Main',
          output: unitOutput(`${U}/skeleton`),
          caption: 'The skeleton at minute 8. It runs end to end, and both cars land in spot 1, because the rules are not real yet.',
        },
        {
          kind: 'prose',
          md: 'That wrong spot is fine at minute 8. The skeleton has already proved the packages, the names and the wiring, so every change from here is small and can run at once. The alternative is forty minutes of classes that have never met each other.',
        },
        {
          kind: 'callout',
          tone: 'interview',
          md: 'Say what you are doing: "I\'ll get a skeleton running end to end first, with every car in spot 1, and then make the rules real." The interviewer knows the wrong spot is deliberate, and sees a plan.',
        },
      ],
    },
    {
      title: 'Minute 25: the core flow, grown from the skeleton',
      intro:
        'Now grow the skeleton one rule at a time, compiling and running after each: the lowest free spot, a full lot, an unknown ticket, a blank plate. The model and the repository did not change at all; only `ParkingLot` and the driver grew.',
      blocks: [
        { kind: 'sequence', spec: parkSequence, caption: 'One park call in the grown version: the driver, the service and the in-memory repository.', title: 'Sequence of parking a car' },
        {
          kind: 'code',
          files: unitFiles(`${U}/core`, { order: CORE_ORDER }),
          runnable: true,
          mainClass: 'parkinglot.Main',
          output: unitOutput(`${U}/core`),
          caption: 'The core flow at minute 25: the lowest free spot, a full lot, a freed spot reused and a bad ticket refused.',
        },
        {
          kind: 'prose',
          md: 'Two choices made the growth cheap. `ParkingLot` talks to the `TicketRepository` interface, so storage never got in the way, and a database version could replace `InMemoryTicketRepository` later without touching the service. The repository keeps tickets in a `LinkedHashMap`, so it returns them in the order they were issued, and the driver prints the same story on every run.',
        },
        {
          kind: 'prose',
          md: 'The driver reads like the use cases: each step prints one line, in a fixed order, and the refusals are part of the story. In a machine coding round it is often the first thing the interviewer runs, so it doubles as your demo.',
        },
        {
          kind: 'callout',
          tone: 'mistake',
          md: 'Writing for twenty minutes without compiling. When javac finally runs, the [[compile-error|compile errors]] point at code you wrote long ago, and fixing them eats the time you thought you saved. Compile after each method, and the error is in the last few lines you typed.',
        },
      ],
    },
    {
      title: 'What to build first, and what to drop',
      intro:
        'The clock forces choices. Order the work so that, whenever time runs out, what exists compiles, runs and shows the core flow.',
      blocks: [
        {
          kind: 'table',
          columns: ['Coding minutes', 'Build', 'Done when'],
          rows: [
            ['0–3', 'Packages and empty classes with the methods from your API.', 'It compiles, with every method stubbed.'],
            ['3–8', 'The walking skeleton: repository, service and driver, wired end to end.', 'The driver parks a car and prints a line.'],
            ['8–15', 'The core rules: the lowest free spot, ticket numbers, freeing a spot.', 'The main use cases work in the driver.'],
            ['15–19', 'Errors and edge cases: a full lot, an unknown ticket, a blank plate.', 'Each failure has its own exception and a line in the driver.'],
            [`19–${codeMinutes60}`, 'Run everything, tidy the names, and say what comes next.', 'The driver and the tests pass, and the next steps are named.'],
          ],
          caption: `A ${codeMinutes60}-minute code phase, from a 60-minute round, in steps that each end with something running.`,
        },
        {
          kind: 'prose',
          md: 'Extras wait until the core runs: fees, reports, more floors, thread safety. Each step above is a small [[timebox]], and when one runs over, its overflow comes out of the extras, never out of compiling. When Part 2 arrives, it lands on a working core and the same loop starts again: a skeleton for the new piece, then the real rules, then the driver.',
        },
        {
          kind: 'callout',
          tone: 'interview',
          md: 'When time runs short, cut extras, never the compiling. Stub what is missing with an `UnsupportedOperationException` that names it, check that everything compiles and the driver runs, then say out loud what you would build next and where it would go.',
        },
      ],
    },
  ],
  exerciseId: 'time-pressure-coat-check',
  tryIt:
    'A timed [[kata]]: a coat check for a theater, built in the order this lesson teaches. Press **Start timer** in the workspace before you read the brief, and aim for 25 minutes. When you finish, look at how long each step took.',
  visualizerIds: [],
  interview: {
    whenToMention:
      'When the coding phase starts, say how you will build: a skeleton first, then the core flow, then the extras, compiling as you go. It sets expectations, and if time runs out the interviewer still sees a working core and knows what came next.',
    sayItLikeThis: [
      "I'll start with a walking skeleton: the classes from our API, an in-memory repository and a driver that parks one car, all compiling. Then I'll make the rules real.",
      'Let me compile and run the driver before I add the next method.',
      "I have ten minutes left, so I'll finish the full-lot case and leave fees as a stub. Here's where fees would plug in.",
    ],
    followUps: [
      {
        q: 'Why an in-memory repository instead of a database?',
        a: 'It keeps the round on the design and runs instantly in tests. Because the service depends on the `TicketRepository` interface, a database version can replace it later without touching `ParkingLot`.',
      },
      {
        q: 'What would you do with more time?',
        a: 'Name the next steps in order: the remaining edge cases and their tests, then Part 2 behind an interface, then thread safety for several gates. A concrete list shows you were managing the time, not running out of it.',
      },
      {
        q: 'Why does your driver print so much?',
        a: 'It is the demo. Each line is a step of a use case, refusals included, so anyone can run it and watch the system work without reading the code.',
      },
    ],
    redFlags: [
      'Writing for twenty minutes without compiling.',
      'Building fees and reports before park and leave work end to end.',
      'No driver and no tests, so nothing shows the code running.',
      'A real database, a framework or a user interface in a round that asked for classes.',
    ],
  },
  mistakes: [
    'Starting with the hardest extra instead of the core flow. A working core with no extras beats a brilliant extra with no core.',
    'Writing every class before compiling any of them, then facing a wall of errors with ten minutes left.',
    'Leaving the driver until the end, so the first time anything runs is the last minute.',
    'Keeping data in fields scattered across the service instead of a repository, so tests and later parts get harder.',
  ],
  quiz: [
    {
      kind: 'single',
      id: 'tmp-q1',
      prompt: 'Ten minutes into the coding phase of a 60-minute round, what should exist?',
      options: [
        {
          text: 'A walking skeleton: the classes from the API, compiling, with a driver that runs one flow end to end',
          correct: true,
          why: 'Everything after this is a small, runnable change. Even if time ran out now, something would run.',
        },
        {
          text: 'All of Part 1 written in one class, not yet compiled',
          correct: false,
          why: 'Code that has never compiled hides its errors until the end, and one class doing everything is hard to grow.',
        },
        { text: 'A complete test suite for every edge case', correct: false, why: 'Tests for edge cases come after the core flow runs. At minute ten there is little to test yet.' },
        { text: 'The fee rules from Part 2', correct: false, why: 'An extra before the core flow is the classic time trap. Part 2 lands better on a working Part 1.' },
      ],
    },
    {
      kind: 'predictOutput',
      id: 'tmp-q2',
      prompt: 'A repository keeps tickets in a `LinkedHashMap`, and a report copies them into a `TreeMap`. What does this print?',
      snippetId: 'time-pressure-map-order',
      distractors: [
        '[1, 2, 3]\n[1, 2, 3]\n[KA-09, KA-02, KA-03]',
        '[3, 1, 2]\n[3, 1, 2]\n[KA-03, KA-02, KA-09]',
        '[3, 1, 2]\n[1, 2, 3]\n[KA-03, KA-09, KA-02]',
      ],
      distractorWhy: [
        'A `LinkedHashMap` keeps the order keys were inserted, not their sorted order. Only the `TreeMap` sorts.',
        'A `TreeMap` sorts its keys whatever order they arrived in, so the copy prints 1, 2, 3.',
        'Removing key 1 takes it out of the order, and putting it back adds it at the end, so KA-09 comes last.',
      ],
      why: "The `LinkedHashMap` remembers insertion order: 3, 1, 2. The `TreeMap` copy sorts by key. Removing 1 and putting it back moves it to the end, so the values read KA-03, KA-02, KA-09. A fixed order like this is what keeps a driver's output the same on every run.",
    },
    {
      kind: 'single',
      id: 'tmp-q3',
      prompt: 'You have not compiled for twenty minutes, and javac now reports fourteen errors. What would have prevented this?',
      options: [
        { text: 'Compiling after each method, so each error pointed at the last few lines you wrote', correct: true, why: 'Small steps keep each error close to its cause, so fixing it takes seconds instead of minutes.' },
        { text: 'Writing every class first, then compiling once at the end', correct: false, why: 'That is how the fourteen errors piled up. Batching compiles batches the debugging.' },
        { text: 'Commenting out the classes that do not compile yet', correct: false, why: 'Commented-out code does not run, so the core flow breaks somewhere else instead.' },
        { text: 'Leaving the driver until the last five minutes', correct: false, why: 'A late driver hides problems even longer. Run it from the skeleton onward.' },
      ],
    },
    {
      kind: 'single',
      id: 'tmp-q4',
      prompt: 'Fifteen minutes are left, the core flow works, and Part 2 arrives: hourly fees. What do you do first?',
      options: [
        {
          text: 'Check that everything compiles and the driver runs, add the fee rule in its smallest working form, and name what you would refine',
          correct: true,
          why: 'Part 2 lands on a working core in small, runnable steps, and naming the refinements shows you know what is left.',
        },
        { text: 'Refactor the whole design into patterns before starting Part 2', correct: false, why: 'A big refactor with fifteen minutes left risks breaking the core that already works.' },
        { text: 'Start Part 2 in a fresh copy of the project', correct: false, why: 'Two versions split your time, and the interviewer wants to see the design absorb the change.' },
        { text: 'Ignore Part 2 and keep polishing Part 1', correct: false, why: 'An unattempted part usually costs more than an imperfect one. Start it small.' },
      ],
    },
    {
      kind: 'multi',
      id: 'tmp-q5',
      prompt: 'Which of these belong in the first ten minutes of coding? Select all that apply.',
      options: [
        { text: 'Packages and empty classes that compile', correct: true, why: 'They are the frame everything else hangs on, and compiling them proves the names line up.' },
        { text: 'An in-memory repository behind an interface', correct: true, why: 'It takes a minute and gives the service somewhere to keep data from the start.' },
        { text: 'A driver that runs one flow end to end', correct: true, why: 'It turns the classes into a walking skeleton you can run after every change.' },
        { text: 'Fee rules for every vehicle type', correct: false, why: 'Fees are an extra from Part 2. They wait until park and leave work.' },
        { text: 'Locks for several entry gates at once', correct: false, why: 'Thread safety is Part 3. It matters, but only once there is a core flow to protect.' },
      ],
    },
  ],
  takeaways: [
    'Get a walking skeleton running first: the classes from your API, an in-memory repository and a driver, compiling and wired end to end.',
    'Compile and run every few minutes, so each error points at the last few lines you wrote.',
    'Build the core flow before any extra, and keep a readable driver that tells the story of each use case.',
  ],
  deeper: [
    {
      title: 'one package or several?',
      blocks: [
        {
          kind: 'prose',
          md: 'Splitting into `model`, `repository` and `service` costs a minute at the start and keeps a 90-minute solution readable, as lesson 8.1 shows. In a 45-minute round, one package is fine: say so, and keep the classes small.',
        },
      ],
    },
    {
      title: 'thread safety',
      blocks: [
        {
          kind: 'prose',
          md: '`InMemoryTicketRepository` uses a plain `LinkedHashMap`, which is not [[thread-safe]]. A `ConcurrentHashMap` alone would not fix Part 3 either, because finding the lowest free spot and saving the ticket is a [[check-then-act]]: two gates could both pick spot 2. One lock in `ParkingLot` around the find and the save closes the gap.',
        },
      ],
    },
    {
      title: 'the modern-Java version',
      blocks: [
        {
          kind: 'prose',
          md: '`var`, from Java 10, shortens local declarations such as `var lot = new ParkingLot(3, new InMemoryTicketRepository());`, which saves typing against the clock. Fields and method signatures still need their types written out, which also helps the reader. Records, from Java 16, did the same for `Ticket`: one line instead of a class with a constructor, accessors, `equals` and `hashCode`.',
        },
      ],
    },
  ],
  flashcards: [
    { front: 'What is a walking skeleton?', back: 'The thinnest version of the system that runs end to end: the main classes wired together with a driver, even while the logic is still fake.' },
    { front: 'How often should you compile in a timed round?', back: 'Every few minutes, after each small step, so each error points at the lines you just wrote.' },
    { front: 'What comes first: the core flow or the extras?', back: 'The core flow. Extras only count once the main use case runs end to end.' },
    { front: 'Why use an in-memory repository in an interview?', back: 'It keeps the round on the design, runs instantly in tests, and sits behind an interface a database could implement later.' },
    { front: 'What makes a driver readable?', back: 'It reads like the use cases: one printed line per step, in a fixed order, refusals included.' },
    { front: 'Time is almost up and Part 2 is half done. What do you do?', back: 'Make sure everything compiles and the driver runs, stub what is missing, and say what you would do next.' },
  ],
  glossaryTerms: ['walking-skeleton', 'api', 'driver', 'in-memory-repository', 'compile-error', 'timebox', 'kata', 'thread-safe', 'check-then-act'],
  related: ['framework', 'designing-api', 'repositories', 'testing-demoing', 'layers', 'new-requirements'],
};

export default timePressureLesson;
