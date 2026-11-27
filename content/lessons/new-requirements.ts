import type { DecisionNode, UmlDiagram, WorkedLesson } from '../types';
import { unitFiles, unitOutput } from '../java';
import { problemOutline } from '../problems/outline';

const U = 'lessons/lesson-10-7-new-requirements';

/** Five bank problems whose parts show how requirements grow, read straight from the bank outline. */
const GROWING_PROBLEMS = ['parking-lot', 'rate-limiter', 'snake-and-ladder', 'shopping-cart-and-discounts', 'logger-framework'];

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

const partRows: string[][] = GROWING_PROBLEMS.map((id) => {
  const problem = problemOutline.find((p) => p.id === id);
  const parts = (problem?.parts ?? '')
    .split(/\s*P\d: /)
    .map((part) => part.trim())
    .filter((part) => part.length > 0)
    .map(capitalize);
  return [`[${problem?.title ?? id}](/problems/${id})`, ...parts];
});

/** Interface now, or later? The question to ask about each decision in a Part 1 design. */
export const interfaceNowTree: DecisionNode = {
  id: 'named',
  question: 'Does the prompt name two or more versions?',
  options: [
    {
      label: 'Yes',
      next: {
        id: 'interface-now',
        recommendation: 'Interface now, one class per version.',
        reason:
          'Fee rules, payment methods, dispatch strategies: when the prompt names several versions, the variation point is a requirement, not a guess. One interface and a small class per version costs a few minutes.',
      },
    },
    {
      label: 'No',
      next: {
        id: 'coming',
        question: 'Did a clarifying answer say one is coming?',
        options: [
          {
            label: 'Yes',
            next: {
              id: 'one-implementation',
              recommendation: 'Interface now, with one implementation.',
              reason: '"We may add other algorithms later" names a variation too. One small interface is cheap, and it shows you listened.',
            },
          },
          {
            label: 'No',
            next: {
              id: 'size',
              question: 'Is the logic more than a line or two?',
              options: [
                {
                  label: 'Yes',
                  next: {
                    id: 'one-place',
                    recommendation: 'Keep it in one method; extract later.',
                    reason: 'Give the decision one method or one class with a clear name. If a second version arrives, extracting an interface from one place takes minutes and touches one file.',
                  },
                },
                {
                  label: 'No',
                  next: {
                    id: 'inline',
                    recommendation: 'Keep it inline for now.',
                    reason: 'A one-line rule needs no home of its own yet. Give it one when a second version, or a test, needs it.',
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

/** The rate limiter at the end of Part 1 (stage 0) and Part 2 (stage 1). */
export const rateLimiterDiagram: UmlDiagram = {
  classes: [
    {
      id: 'limiter',
      name: 'RateLimiter',
      kind: 'class',
      x: 2,
      y: 2,
      fields: [
        { visibility: '-', name: 'byClient', type: 'Map<String, RateLimitAlgorithm>', isFinal: true },
        { visibility: '-', name: 'algorithmFor', type: 'Function<String, RateLimitAlgorithm>', isFinal: true },
      ],
      methods: [{ visibility: '+', name: 'allow', params: 'clientId: String', returns: 'boolean' }],
    },
    {
      id: 'algorithm',
      name: 'RateLimitAlgorithm',
      kind: 'interface',
      x: 64,
      y: 2,
      fields: [],
      methods: [{ visibility: '+', name: 'tryAcquire', params: '', returns: 'boolean', isAbstract: true }],
    },
    {
      id: 'bucket',
      name: 'TokenBucket',
      kind: 'class',
      x: 42,
      y: 24,
      fields: [
        { visibility: '-', name: 'capacity', type: 'int', isFinal: true },
        { visibility: '-', name: 'refillEvery', type: 'Duration', isFinal: true },
        { visibility: '-', name: 'clock', type: 'Clock', isFinal: true },
        { visibility: '-', name: 'tokens', type: 'int' },
        { visibility: '-', name: 'lastRefill', type: 'Instant' },
      ],
      methods: [
        { visibility: '+', name: 'tryAcquire', params: '', returns: 'boolean' },
        { visibility: '-', name: 'refill', params: '', returns: 'void' },
      ],
    },
    {
      id: 'window',
      name: 'FixedWindow',
      kind: 'class',
      x: 78,
      y: 24,
      fields: [
        { visibility: '-', name: 'limit', type: 'int', isFinal: true },
        { visibility: '-', name: 'window', type: 'Duration', isFinal: true },
        { visibility: '-', name: 'clock', type: 'Clock', isFinal: true },
        { visibility: '-', name: 'windowStart', type: 'Instant' },
        { visibility: '-', name: 'used', type: 'int' },
      ],
      methods: [{ visibility: '+', name: 'tryAcquire', params: '', returns: 'boolean' }],
    },
  ],
  relations: [
    { id: 'holds', from: 'limiter', to: 'algorithm', kind: 'association', navigable: true, label: 'byClient', toMultiplicity: '*' },
    { id: 'r-bucket', from: 'bucket', to: 'algorithm', kind: 'realization' },
    { id: 'r-window', from: 'window', to: 'algorithm', kind: 'realization' },
  ],
  stages: [
    { caption: 'Part 1: one client, one algorithm, so one plain class.', add: ['bucket'], focus: ['bucket'] },
    {
      caption: 'Part 2: an interface extracted from TokenBucket, and the new behavior in new classes.',
      add: ['algorithm', 'window', 'limiter', 'r-bucket', 'r-window', 'holds'],
      focus: ['algorithm', 'limiter'],
    },
  ],
};

const PART2_ORDER = ['RateLimitAlgorithm.java', 'TokenBucket.java', 'TokenBucketTest.java', 'FixedWindow.java', 'RateLimiter.java', 'RateLimiterTest.java', 'Main.java', 'ManualClock.java'];

const part1 = unitFiles(`${U}/part1`);
const part2 = unitFiles(`${U}/part2`, { order: PART2_ORDER });

const fileName = (path: string) => path.slice(path.lastIndexOf('/') + 1);

/** Why each file of Part 2 looks the way it does. The status column is computed from the real files. */
const PART2_WHY: Record<string, string> = {
  'RateLimitAlgorithm.java': 'The room you made: one method, `tryAcquire()`, pulled out of `TokenBucket`.',
  'TokenBucket.java': 'Gained `implements RateLimitAlgorithm` and an `@Override`. Its logic did not change.',
  'TokenBucketTest.java': 'Not one line changed, and it still passes. That is the proof that Part 1 still works.',
  'FixedWindow.java': 'The second algorithm, as a new class.',
  'RateLimiter.java': 'The other new idea, one algorithm per client, in a class of its own.',
  'RateLimiterTest.java': 'New tests for the new behavior.',
  'Main.java': 'The driver now picks an algorithm per client. It is the one place that names concrete classes.',
  'ManualClock.java': 'The clock the demo and tests control.',
};

const changeRows: string[][] = part2.map((file) => {
  const before = part1.find((f) => f.path === file.path);
  const status = !before ? 'Added' : before.source === file.source ? 'Unchanged' : 'Edited';
  const name = fileName(file.path);
  return [`\`${name}\``, status, PART2_WHY[name] ?? ''];
});

export const newRequirementsLesson: WorkedLesson = {
  id: 'new-requirements',
  module: 'm10',
  order: 7,
  number: '10.7',
  format: 'worked',
  title: 'Handling new requirements',
  idea: 'Put an interface only where the requirements already name a second version, keep every other decision plain but in one place, and when Part 2 arrives, rerun the old tests, make room with a small refactor, then add the new behavior as new code.',
  minutes: 14,
  prerequisites: ['time-pressure', 'encapsulate-what-varies', 'refactoring-safely'],
  outcomes: [
    'Decide which decisions in a Part 1 design deserve an interface, and which stay plain until a second version appears.',
    'Handle a Part 2 requirement in safe steps: restate it, rerun the old tests, make room, then add new code.',
    'Say out loud where a new requirement lands and what it leaves untouched.',
  ],
  analogy: {
    title: 'Room for two more guests',
    body: "A host laying a table for six doesn't set twelve places just in case. She leaves space at the end and keeps two spare chairs in the hall. When two more guests ring the bell, nobody clears the table: everyone shuffles down, and two places are added. Part 1 lays the table for the guests you know about; Part 2 adds places without starting over.",
  },
  workedExamples: [
    {
      title: "How the bank's problems grow, part by part",
      intro:
        "Every problem in the bank arrives in two or three parts, the way a code design or machine coding round does. Part 2 appears once Part 1's tests pass, so you never see the whole problem at the start. Reading a few problems side by side shows what the later parts tend to ask for.",
      blocks: [
        {
          kind: 'prose',
          md: 'In a [[code-design-round|code design round]] or a [[practical-multi-part|practical multi-part round]], the interviewer adds requirements while you code: "Part 2: support several floors." The problem pages work the same way. Each part has its own tests, and the next requirement unlocks when they pass, or when you ask for it.',
        },
        {
          kind: 'table',
          columns: ['Problem', 'Part 1', 'Part 2', 'Part 3'],
          rows: partRows,
          caption: 'Five problems from the bank, part by part, as the bank outline lists them.',
        },
        {
          kind: 'prose',
          md: 'Read across the rows and two habits show up. Part 2 often turns one thing into several: one floor into many, one algorithm into a choice of algorithms, one sink into several sinks. Part 3 often adds shared state and threads, or a new rule that has to plug in without edits to the core. You cannot know the exact next part, but you can expect one of these.',
        },
        {
          kind: 'callout',
          tone: 'interview',
          md: 'A new part is not a surprise; it is the round. Restate it in your own words, ask one question about it, and only then touch the code.',
        },
      ],
    },
    {
      title: 'Interface now, or later?',
      intro:
        'The skill is not predicting Part 2. It is noticing which variations the requirements already name, and keeping everything else cheap to change. One short decision tree covers most cases.',
      blocks: [
        {
          kind: 'prose',
          md: "A [[variation-point|variation point]] is a place where behavior is expected to vary, such as the fee rule in a parking lot. Giving every guess an interface is [[speculative-generality|speculative generality]]: code built for needs nobody has, which costs time in a 45-minute round and makes the design harder to read. [[yagni|You aren't gonna need it (YAGNI)]] is the rule of thumb that pushes back.",
        },
        {
          kind: 'decision',
          tree: interfaceNowTree,
          title: 'Interface now, or later?',
          caption: 'Ask these questions about one decision in your design, such as how a fee is computed or how a spot is chosen.',
        },
        {
          kind: 'prose',
          md: "Take [the parking lot](/problems/parking-lot)'s Part 1: one floor; park, unpark, tickets. Nothing in it names a second fee rule or a second floor, so most decisions stay plain. Two cheap choices still pay off: the ticket records its entry time, which any fee rule will need, and finding a free spot lives in one method, which is exactly what Part 3's several gates will have to protect.",
        },
        {
          kind: 'table',
          columns: ['Decision in Part 1', 'Over-built', 'Right-sized'],
          rows: [
            ['Vehicles', 'An abstract `Vehicle` with a subclass per type, made by a `VehicleFactory`', 'A `Vehicle` record holding a `VehicleType` enum'],
            ['Finding a spot', 'A `SpotAllocationStrategy` interface with three strategies nobody asked for', 'One `findFreeSpot` method on the lot'],
            ['Fees', 'A pricing engine whose rules load from a file', 'No fees yet, but each ticket keeps its entry time'],
            ['Floors', 'A `Floor` hierarchy for a building with one floor', 'Spots in one list; a `Floor` class can arrive with Part 2'],
          ],
          caption: "Two versions of the parking lot's Part 1. Both work, but the right-sized one finishes early and is just as easy to change.",
        },
        {
          kind: 'callout',
          tone: 'mistake',
          md: 'Building the over-built column "to be safe". Each extra layer costs minutes that Part 2 needs, and interviewers read unused abstractions as weak judgment, not foresight.',
        },
      ],
    },
    {
      title: 'Part 2 arrives: the rate limiter',
      intro:
        "Here is the safe way to take a new requirement, on [the rate limiter](/problems/rate-limiter)'s first two parts. Part 1 asks for a token bucket for one client. Part 2 adds per-client limits with configurable algorithms.",
      blocks: [
        {
          kind: 'prose',
          md: 'A token bucket holds a few tokens for a client. Each request spends one, and tokens come back at a steady rate, so a short burst passes and a flood is refused. Part 1 named one algorithm and one client, so the first version is one plain class that reads the time from an injected [[clock|Clock]], which the tests control.',
        },
        { kind: 'uml', diagram: rateLimiterDiagram, stage: 0, caption: 'Part 1: one class, no interface. Nothing else varied yet.', title: 'Rate limiter at the end of Part 1' },
        {
          kind: 'code',
          files: unitFiles(`${U}/part1`, { tests: 'exclude', order: ['TokenBucket.java', 'Main.java', 'ManualClock.java'] }),
          runnable: true,
          mainClass: 'ratelimiter.Main',
          output: unitOutput(`${U}/part1`),
          caption: 'Part 1, compiled and run. Its four tests, in `TokenBucketTest`, pass.',
        },
        {
          kind: 'prose',
          md: "Now the interviewer adds Part 2. Don't open the editor yet. Take it in steps, and say each one out loud:",
        },
        {
          kind: 'prose',
          md: '1. **Restate and clarify.** "So each client gets its own limit, and some clients use a different algorithm. Who decides which algorithm a client gets?"\n2. **Find where it lands.** How one bucket works does not change. What is new is many clients and a choice of algorithm.\n3. **Rerun the Part 1 tests.** Start from passing tests, so any later failure belongs to your change.\n4. **Make room.** Extract a `RateLimitAlgorithm` interface from `TokenBucket`. That [[refactoring|refactor]] changes structure, not behavior, so the same tests must still pass.\n5. **Add the new behavior as new code:** a `FixedWindow` class and a `RateLimiter` that keeps one algorithm per client, each with new tests.\n6. **Run everything, then say what did not change.** "`TokenBucket` gained one `implements` clause, and its tests are untouched."',
        },
        { kind: 'uml', diagram: rateLimiterDiagram, stage: 1, caption: 'Part 2: the interface was pulled out of TokenBucket, and the new behavior arrived as new classes.', title: 'Rate limiter at the end of Part 2' },
        {
          kind: 'table',
          columns: ['File', 'In Part 2', 'Why'],
          rows: changeRows,
          caption: 'Every file of Part 2, compared with Part 1. The middle column is computed from the two versions of the code.',
        },
        {
          kind: 'code',
          files: unitFiles(`${U}/part2`, { tests: 'exclude', order: PART2_ORDER }),
          runnable: true,
          mainClass: 'ratelimiter.Main',
          output: unitOutput(`${U}/part2`),
          caption: 'Part 2, run. Each client now has its own limit, and partner clients get a fixed window of three requests a minute.',
        },
        {
          kind: 'prose',
          md: 'Because the Part 1 tests ran before and after the refactor, a [[regression]], old behavior broken by new code, would have shown up at the step that caused it. That is the whole trick: small steps, each one starting from passing tests.',
        },
        {
          kind: 'callout',
          tone: 'simplification',
          md: "These classes are safe for one thread only. The rate limiter's Part 3 asks for correct behavior under concurrent requests, and [lesson 10.8](/learn/m10/concurrency-questions) shows how to answer that.",
        },
      ],
    },
  ],
  exerciseId: 'new-requirements-flag-rollouts',
  tryIt:
    'Now a round of your own, in miniature. Part 1 of a [[feature-flag]] service is done, and its tests pass. Start the workspace timer for 20 minutes, read the Part 2 requirement in the brief, and handle it the way the rate limiter did: rerun the tests, make room, then add. A check compares `FeatureFlags.java` and `UnknownFlagException.java` with the originals, so the new requirement has to land somewhere else.',
  tryItBlocks: [
    {
      kind: 'callout',
      tone: 'interview',
      md: 'Narrate as you go, as you would in the round: "Part 1 kept the on/off decision in one method, so Part 2 lands there. I\'ll make room first, rerun the tests, and then add the new rules as classes."',
    },
  ],
  visualizerIds: [],
  interview: {
    whenToMention:
      'Whenever the interviewer adds a part, changes a rule, or asks "how would you extend this?". Code design and practical multi-part rounds are built around that moment, so narrate it: what the change touches, what you will run first, and what stays the same.',
    sayItLikeThis: [
      "Before I change anything, let me rerun the Part 1 tests so I know I'm starting from green.",
      "This only changes how a client's limit is decided, so it should land in the limiter and nowhere else.",
      'In Part 1 there was one algorithm, so I kept it as one plain class. Now there are two, so this is the moment to extract an interface.',
      "I'll do the refactor first with no new behavior, rerun the tests, and then add the new class.",
    ],
    followUps: [
      {
        q: "Why didn't you add an interface for this in Part 1?",
        a: 'Nothing in Part 1 named a second version, and an interface for a guess costs time and readability. I kept the decision in one class, so extracting the interface now took a couple of minutes and touched one file.',
      },
      {
        q: 'How do you know Part 1 still works?',
        a: 'Its tests still pass, and I did not edit them. I ran them before the change and again after the refactor, so a failure would point at the step that caused it.',
      },
      {
        q: "What if Part 3 changes something you didn't make flexible?",
        a: 'The same steps: find the one place that owns the decision, make room with a small refactor while the tests pass, then add. Keeping each decision in one place is what makes that cheap, with or without an interface.',
      },
    ],
    redFlags: [
      'Rewriting Part 1 from scratch when Part 2 arrives.',
      'Adding an interface for every class in Part 1, just in case.',
      'Editing or deleting an old test to make the new code pass, without saying why.',
      'Copying a class and editing the copy, such as a `TokenBucket2`.',
    ],
  },
  mistakes: [
    'Building for requirements nobody mentioned. Every speculative interface costs minutes that Part 2 will need.',
    "Refactoring and adding behavior in the same step. When a test fails, you can't tell which change broke it; refactor first, rerun the tests, then add.",
    'Changing an old test to make Part 2 pass. If a Part 1 test really has to change, the requirement changed, so say that out loud first.',
    'Adding the new version as one more `if` branch inside the class that uses it. The branches grow with every part; extract the decision that varies instead.',
  ],
  quiz: [
    {
      kind: 'predictOutput',
      id: 'nreq-q1',
      prompt: 'Part 3 of a shopping cart says: apply both discounts, a dollar off and 20% off. Each line reads that requirement a different way. What does this print?',
      snippetId: 'new-requirements-stacking',
      distractors: ['720\n720\n800', '700\n720\n800', '720\n700\n900'],
      distractorWhy: [
        'Order matters. Taking 20% of 900 cents removes less than taking 20% of 1,000 cents, so the two stacked totals differ.',
        'The inner call runs first. On the first line the dollar comes off first, leaving 900, and 20% off that leaves 720.',
        '`Math.min` picks the lower price. A dollar off leaves 900 and 20% off leaves 800, so the better single discount leaves 800.',
      ],
      why: 'A dollar off and then 20% off gives 720, 20% off and then a dollar off gives 700, and the better single discount gives 800. Three readings give three totals, which is why a new requirement like this deserves a clarifying question.',
    },
    {
      kind: 'single',
      id: 'nreq-q2',
      prompt: 'Part 1 of a vending machine takes coins only, and nobody has mentioned other ways to pay. What should your Part 1 design do about payment?',
      options: [
        {
          text: 'Keep payment handling in one class with a clear name, and extract an interface if a second method arrives',
          correct: true,
          why: 'Nothing names a second way to pay, so an interface would be a guess. Keeping the logic in one place makes the later extraction small and safe.',
        },
        {
          text: 'Add a `PaymentStrategy` interface with coin, card and phone classes now',
          correct: false,
          why: 'That builds two versions nobody asked for. It spends Part 1 time on speculative generality.',
        },
        {
          text: 'Check for coins wherever a class needs to know about payment',
          correct: false,
          why: 'Then a second way to pay means edits in every one of those classes. Keep the decision in one place.',
        },
        {
          text: 'Ask the interviewer to list every payment method that might ever exist',
          correct: false,
          why: 'One question about payment is good, but asking for every future possibility stalls the round. Design for what is known and keep it easy to change.',
        },
      ],
    },
    {
      kind: 'order',
      id: 'nreq-q3',
      prompt: 'Part 2 has just arrived. Put the safe way of handling it in order.',
      items: [
        'Restate the requirement and ask about it',
        'Rerun the Part 1 tests',
        'Refactor to make room, with no new behavior',
        'Run the tests again',
        'Add the new behavior as new code, with new tests',
        'Run everything and say what did not change',
      ],
      why: 'Each step starts from passing tests, so a failure always points at the last step. Refactoring before adding keeps structure changes and behavior changes apart.',
    },
    {
      kind: 'single',
      id: 'nreq-q4',
      prompt: 'Right after you extract an interface from `TokenBucket`, one test in `TokenBucketTest` fails. What does that tell you?',
      options: [
        {
          text: 'The refactor changed behavior, so fix it before adding anything new',
          correct: true,
          why: 'A refactor should change structure only. Because you ran the tests straight after it, the failure points at the extraction.',
        },
        {
          text: 'The old test is out of date, so update it to match the code',
          correct: false,
          why: "Part 1's requirement did not change, so its test is still right. Editing it would hide a real bug.",
        },
        {
          text: 'Part 2 makes that test obsolete, so delete it',
          correct: false,
          why: 'Per-client limits change nothing about how one bucket refills. Deleting the test throws away the proof that Part 1 works.',
        },
        {
          text: 'Add `FixedWindow` first; the failure may go away',
          correct: false,
          why: 'Adding behavior on top of a broken step mixes two changes, so the cause gets harder to find.',
        },
      ],
    },
    {
      kind: 'multi',
      id: 'nreq-q5',
      prompt: 'Which of these justify an interface in Part 1? Select all that apply.',
      options: [
        { text: 'The prompt lists several fee rules', correct: true, why: 'Several named versions make the variation point a requirement, not a guess.' },
        { text: 'The interviewer says, "We may add other algorithms later."', correct: true, why: 'A clarifying answer that names a coming variation is enough for one small interface.' },
        { text: 'The class might change someday', correct: false, why: 'Any class might. A variation point needs a named second version, not a general worry.' },
        { text: 'Interfaces make a design look more professional', correct: false, why: 'An interface with no reason behind it is speculative generality, and interviewers notice.' },
        { text: 'The class has more than one method', correct: false, why: 'Size says nothing about variation. A large class may need splitting, which is a different problem.' },
      ],
    },
  ],
  takeaways: [
    'Give a decision an interface when the requirements name a second version; keep everything else plain, but in one place.',
    'When Part 2 arrives, restate it, rerun the old tests, make room with a refactor, then add the new behavior as new code.',
    'The old tests prove Part 1 still works: they change only when a requirement changes, and you say so when it does.',
  ],
  deeper: [
    {
      title: 'when Part 2 contradicts Part 1',
      blocks: [
        {
          kind: 'prose',
          md: 'Sometimes a new part really changes an old rule: parking that was free for the first 15 minutes now costs from the first minute. Then an old test should fail, and changing it is correct. Say so first: "Part 2 drops the grace period, so this Part 1 test changes on purpose." Interviewers want to see that you know the difference between breaking a rule and changing one.',
        },
      ],
    },
    {
      title: 'thread safety',
      blocks: [
        {
          kind: 'prose',
          md: "`TokenBucket`, `FixedWindow` and `RateLimiter` are safe for one thread only. Two requests from one client could both see the last token and both spend it, and two first requests could each create a bucket in the `HashMap`. The usual next step is a `ConcurrentHashMap` with `computeIfAbsent` for the map and a lock inside each algorithm; see [concurrent collections](/learn/m9/concurrent-collections) and [lesson 10.8](/learn/m10/concurrency-questions).",
        },
      ],
    },
    {
      title: 'the lambda in Main, and its classic form',
      blocks: [
        {
          kind: 'prose',
          md: '`Main` hands `RateLimiter` its client-to-algorithm rule as a [[lambda]], a `Function<String, RateLimitAlgorithm>`. Before Java 8, the same thing was an anonymous class overriding `apply`, or a small named class such as `ClientPlans`. A named class earns its place once the rule needs its own tests or reads plans from configuration.',
        },
      ],
    },
    {
      title: 'percentage rollouts in real flag services',
      blocks: [
        {
          kind: 'prose',
          md: "The kata hashes only the user ID, so every 10% flag picks the same users. Many flag services hash the flag's name together with the user ID, so each flag gets its own slice of users, and they use a hash built to spread values evenly. The idea is the same: each user has a stable bucket, so raising the percentage only adds users.",
        },
      ],
    },
  ],
  flashcards: [
    {
      front: 'When does a decision deserve an interface in Part 1?',
      back: 'When the prompt names two or more versions, or a clarifying answer says one is coming. Otherwise keep it plain, in one place.',
    },
    { front: 'What is speculative generality?', back: 'Abstractions built for needs nobody has, such as an interface with one class and no second version in sight.' },
    {
      front: 'What are the steps when Part 2 arrives?',
      back: 'Restate and clarify, rerun the old tests, refactor to make room, run the tests, add the new code with tests, then run everything.',
    },
    { front: 'Why refactor before adding the new behavior?', back: 'So structure changes and behavior changes are separate steps, and a failing test points at exactly one of them.' },
    { front: 'An old test fails after your Part 2 change. When is editing it right?', back: 'Only when the requirement it checks has changed, and you say so out loud.' },
    { front: 'What does Part 2 of a bank problem often do?', back: 'Turns one thing into several: one floor into many, one algorithm into a choice, one sink into several sinks.' },
    {
      front: 'Which cheap Part 1 choices pay off later?',
      back: "Keeping each decision in one method or class, and recording data the next part will need, such as a ticket's entry time.",
    },
  ],
  glossaryTerms: [
    'code-design-round',
    'practical-multi-part',
    'variation-point',
    'speculative-generality',
    'yagni',
    'clock',
    'refactoring',
    'regression',
    'feature-flag',
    'lambda',
  ],
  related: ['time-pressure', 'concurrency-questions', 'encapsulate-what-varies', 'refactoring-safely', 'extension-points', 'dry-kiss-yagni', 'ocp'],
};

export default newRequirementsLesson;
