import type { DecisionNode, RubricArea, WorkedLesson } from '../types';
import { unitFiles, unitOutput } from '../java';
import { RUBRIC_AREAS } from '../problems/rubric';

const U = 'lessons/lesson-10-10-level-expectations';

/** One observable signal per rubric area and level: entry, mid, senior. Each level also shows the signals to its left. */
const LEVEL_SIGNALS: Record<RubricArea, [string, string, string]> = {
  correctness: [
    'The core flow runs end to end, and the main cases give the right results.',
    'Edge cases work too: an empty lot, a full lot, an unknown ticket.',
    'Says which cases are deliberately out of scope, and why the rest are covered.',
  ],
  responsibilities: [
    'Each class has one clear job, and no class does everything.',
    'Service methods read like the use cases, and logic sits with the data it uses.',
    'Draws boundaries so the next requirement lands in one class, and says so.',
  ],
  extensibility: [
    'A new variant needs a small, local change, not edits all over.',
    'Interfaces sit at the variation points the requirements name, and nowhere else.',
    'Explains which changes the design absorbs cheaply and which it deliberately does not.',
  ],
  naming: [
    'Classes and methods are named for what they are and do, and methods stay short.',
    "Names use the problem's own words, the same in the diagram and the code.",
    'The public API reads clearly to a caller: method names, parameters and return types.',
  ],
  patterns: [
    'Uses a pattern only where it clearly fits, or none at all.',
    'Names each pattern used and the force in the problem behind it.',
    'Also names the tempting patterns not used, and what would change that.',
  ],
  encapsulation: [
    'Fields are private, and no class hands out its internal lists.',
    'Values are immutable where they can be, and each object guards its own rules.',
    'Shapes the public API so callers cannot break a rule, such as no setter for a status that only behavior may change.',
  ],
  validation: [
    'Rejects bad input with a clear exception instead of failing later.',
    'Has its own exceptions for rule violations, such as a full lot.',
    'Chooses deliberately between throwing and returning `Optional`, and says why.',
  ],
  threadSafety: [
    'Spots shared state when asked, and puts a lock around the right step.',
    'Guards each check-then-act with one lock and names what the lock protects.',
    'Chooses the lock scope on purpose, covers deadlock and slow work under locks, and says how to test it.',
  ],
  tests: [
    'A driver or a few tests show the main flow working.',
    'Tests cover the edge cases, with clear names and a fixed clock where time matters.',
    'Says what each test proves, including a concurrency test that starts threads together.',
  ],
  time: [
    'A working core before the extras, with code that compiles throughout.',
    'Paces each phase of the round, and takes a new part without a rewrite.',
    'Drives the session: proposes the plan, checks the time and decides what to cut.',
  ],
};

const rubricGridRows: string[][] = RUBRIC_AREAS.map((area) => [area.name, ...LEVEL_SIGNALS[area.id]]);

/** What to add next in a round, in the order the level bars stack. */
export const nextStepTree: DecisionNode = {
  id: 'runs',
  question: 'Does the core flow run end to end?',
  options: [
    {
      label: 'Not yet',
      next: {
        id: 'make-it-run',
        recommendation: 'Make the core flow run.',
        reason: 'Every level is checked against the entry bar first. Working code, compiled and driven by a small Main, comes before any extra.',
      },
    },
    {
      label: 'Yes',
      next: {
        id: 'variation',
        question: 'Do the named variation points have interfaces?',
        options: [
          {
            label: 'No',
            next: {
              id: 'extract',
              recommendation: 'Extract them, with a reason for each.',
              reason: 'That is the mid-level bar: an interface where the requirements name a second version, and one sentence saying why.',
            },
          },
          {
            label: 'Yes',
            next: {
              id: 'shared',
              question: 'Is any state shared between threads?',
              options: [
                {
                  label: 'Yes',
                  next: {
                    id: 'guard',
                    recommendation: 'Guard each check-then-act, then size the lock.',
                    reason: 'One correct lock is the mid-level bar. Choosing its scope, naming the deadlock risks and saying how you would test it is the senior bar.',
                  },
                },
                {
                  label: 'No',
                  next: {
                    id: 'trade-offs',
                    recommendation: 'Discuss trade-offs and extensions.',
                    reason: 'With the core working and the variation points covered, spend the time on what senior answers add: costs said out loud, the public methods, and the next likely requirement.',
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

export const levelExpectationsLesson: WorkedLesson = {
  id: 'level-expectations',
  module: 'm10',
  order: 10,
  number: '10.10',
  format: 'worked',
  title: 'What each level is expected to show',
  idea: 'The same problem is graded differently by level: entry candidates show clean object-oriented code that works, mid-level candidates add principles, patterns with reasons, extensibility and basic thread safety, and senior candidates add trade-offs, concurrency depth, the design of the public application programming interface (API), and driving the session.',
  minutes: 13,
  prerequisites: ['framework', 'concurrency-questions', 'explaining-choices'],
  outcomes: [
    'Describe what entry, mid and senior candidates are expected to show in a low-level design round.',
    'Map your target level to observable signals in the shared self-review rubric.',
    'Choose what to add next in a round so the bars stack in the right order.',
  ],
  analogy: {
    title: 'Three cooks, one omelette',
    body: 'Ask a trainee, a line cook and a head chef for an omelette, and you hold each to a different bar. The trainee makes a good one, cooked through and seasoned. The line cook makes it just as well, knows why the pan must be hot, and can switch to egg whites without starting over. The head chef does all that while running the kitchen: she plans the order, says what she is trading for speed, and keeps three other dishes moving.',
  },
  workedExamples: [
    {
      title: 'The three bars',
      intro: 'Each level keeps everything the level below it shows, and adds to it. Knowing your bar tells you where your minutes should go.',
      blocks: [
        {
          kind: 'prose',
          md: 'Interview loops are calibrated to the level of the role. The same answer to [the parking lot](/problems/parking-lot) can pass for an entry-level role and fall short for a senior one, because each level is graded on different signals. Level names differ by company: entry level is L3 at Google, E3 at Meta and SDE I at Amazon.',
        },
        {
          kind: 'table',
          columns: ['Level', 'What the interviewer needs to see', 'What it sounds like'],
          rows: [
            [
              'Entry',
              'Clean object-oriented code that works: classes with one job each, private state, validated input, and a driver or tests that run the main flow.',
              '"`ParkingLot` finds a free spot and returns a `Ticket`. Here is a driver that parks and unparks two cars."',
            ],
            [
              'Mid',
              'All of that, plus principles and patterns with reasons, interfaces at the real variation points, and basic thread safety when state is shared.',
              '"Fees vary independently of parking, so they sit behind `FeeStrategy`. `park` is synchronized because two gates share the spots."',
            ],
            [
              'Senior',
              'All of that, plus trade-offs said out loud, concurrency in depth, a public API designed for its callers, and driving the session.',
              '"Five minutes on scope, then the diagram, then park and unpark. One lock for the lot is simplest, but it makes every gate wait, so I will claim spots with compare-and-set."',
            ],
          ],
          caption: 'Each row includes everything in the rows above it, and adds to it.',
        },
        {
          kind: 'prose',
          md: 'Read the table as a ladder, not three separate lists. A senior candidate whose code never runs, or whose lot exposes a public mutable list, fails the entry bar first, and no amount of trade-off talk makes up for it. In the other direction, an entry-level candidate who names one [[trade-off]] without being asked stands out.',
        },
        {
          kind: 'callout',
          tone: 'simplification',
          md: 'Companies calibrate their own loops, and the same title can mean different things in different places. Treat these bars as the common shape, not as any one company\'s rules, and ask your recruiter which level the role is.',
        },
      ],
    },
    {
      title: 'One method, three levels',
      intro:
        'Here is the core of [the parking lot](/problems/parking-lot), parking a car, written three ways. All three are correct for what they promise; what differs is what each one shows the interviewer.',
      blocks: [
        {
          kind: 'prose',
          md: "`EntryLot` is what the entry bar asks for: small, encapsulated, validated, and correct on one thread. `MidLot` adds basic thread safety with one lock around each [[check-then-act]], because the lot's Part 3 lets several gates in at once. `SeniorLot` claims each spot with a [[compare-and-set]], so gates compete only when they reach for the same spot, and the candidate can say what that costs.",
        },
        {
          kind: 'code',
          files: unitFiles(`${U}/three-levels`, {
            order: ['EntryLot.java', 'MidLot.java', 'SeniorLot.java', 'ParkingLot.java', 'Ticket.java', 'LotFullException.java', 'Main.java'],
          }),
          runnable: true,
          mainClass: 'parkinglot.Main',
          output: unitOutput(`${U}/three-levels`),
          caption: 'Three versions behind one small interface, so the driver runs them the same way. The last lines race four gates at once against the two thread-safe versions.',
        },
        {
          kind: 'table',
          columns: ['Version', 'What it shows', 'What the candidate says'],
          rows: [
            [
              '`EntryLot`',
              'Private state, validated input, a domain exception for a full lot, and a driver that runs.',
              '"It is single-threaded for now. If gates run at once, `park` needs a lock."',
            ],
            [
              '`MidLot`',
              'One lock covers each check-then-act, and a comment names the state it guards.',
              '"Both methods lock the lot, so a spot can never go to two cars. Every gate waits for every other, which is fine at this size."',
            ],
            [
              '`SeniorLot`',
              'No lot-wide lock: each spot is claimed in one atomic step, and ticket numbers come from an atomic counter.',
              '"Gates only collide on the same spot, so I claim spots with compare-and-set. Finding a spot is a scan; with thousands of spots I would keep a queue of free ones."',
            ],
          ],
          caption: 'What each version tells the interviewer.',
        },
        {
          kind: 'prose',
          md: 'This example isolates one dimension, thread safety. In a full answer, the mid-level signals also include fee rules behind an interface with a stated reason, and the senior ones include public methods shaped for their callers and the trade-offs behind each choice.',
        },
        {
          kind: 'callout',
          tone: 'mistake',
          md: 'Jumping straight to `SeniorLot`. Strong senior candidates usually say the simple correct version first and then improve it for a stated reason; a lock-free design that is subtly wrong scores below a coarse lock that is right.',
        },
      ],
    },
    {
      title: 'Driving the session',
      intro:
        'The clearest senior signal is not in the code. It is who runs the round: the candidate proposes the plan, keeps time and decides what to cut, while the interviewer mostly listens.',
      blocks: [
        {
          kind: 'prose',
          md: '[[driving-the-session|Driving the session]] does not mean talking more. It means saying the plan at the start, checking the time at each phase of [the framework](/learn/m10/framework), and making the calls an interviewer would otherwise make for you: what is in scope, what to code first, and what to leave as a sentence.',
        },
        {
          kind: 'table',
          columns: ['Moment', 'Waiting to be led', 'Driving'],
          rows: [
            ['The first minute', 'Waits for the interviewer to say what to do.', '"I\'ll take five minutes on scope, sketch the classes, code park and unpark, then come back to fees and gates."'],
            ['Halfway', 'Keeps polishing one class.', '"Twenty minutes left. Park and unpark work, so I\'ll add fees next and describe reporting in a sentence."'],
            ['A new part arrives', 'Starts editing at once.', '"That only touches the fee rule. Let me rerun the tests, then add it."'],
            ['Shared state appears', 'Waits to be asked about it.', '"Two gates can call park at once. I\'ll guard the claim now and explain the lock\'s scope at the end."'],
            ['The last five minutes', 'Stops mid-method.', '"Here is what runs, what I\'d test next, and the one trade-off I\'d revisit."'],
          ],
          caption: 'The same moments, led by the interviewer or by the candidate.',
        },
        { kind: 'decision', tree: nextStepTree, title: 'What should I add next?', caption: 'Walk through it whenever you finish a piece; it keeps the bars in order.' },
        {
          kind: 'callout',
          tone: 'interview',
          md: 'Entry-level candidates are not expected to drive, but a little of it stands out. Say your plan in one sentence at the start and check the time once halfway; each costs about ten seconds.',
        },
      ],
    },
  ],
  tryIt:
    'The rubric grid below uses the same ten areas as every problem\'s self-review. Find your target level\'s column and read it top to bottom: each cell is one thing an interviewer can observe. Then pick the two cells you are least sure you would show today, and practice those first.',
  tryItBlocks: [
    {
      kind: 'table',
      columns: ['Rubric area', 'Entry', 'Mid', 'Senior'],
      rows: rubricGridRows,
      caption: 'The shared rubric by level, one observable signal per cell. Each level also shows every signal to its left.',
    },
  ],
  visualizerIds: [],
  interview: {
    whenToMention:
      "Before the round, find out the level of the role, and prepare for that bar and the one above it. During the round, don't announce a level; show its signals in order: a working core first, then reasons, then trade-offs and the plan for the session.",
    sayItLikeThis: [
      "Let me get park and unpark running end to end first. Then I'll come back for fees and the gates.",
      'Fees vary independently of parking, so they get an interface. Nothing else varies yet.',
      "One lock for the lot is simplest and correct. If gates were busy, I'd claim spots with compare-and-set, at the cost of code that is harder to reason about.",
      "We have twenty minutes left. I'll finish unpark, add one test for a full lot, and describe the rest.",
    ],
    followUps: [
      {
        q: 'What would you do with more time?',
        a: 'Name the next two things by value, not a wish list: a test with several gates released at once, then fees behind an interface. Then name the one trade-off you would revisit, such as the lot-wide lock.',
      },
      {
        q: 'How would this change for a much bigger lot?',
        a: 'The scan for a free spot grows with the lot. I would keep free spot numbers in a concurrent queue, so parking takes a spot in one atomic step without a scan or a lot-wide lock.',
      },
      {
        q: 'Why did you start with the simple version?',
        a: 'Because it is correct and quick to check, so there is always working code. Improving a correct design for a stated reason is safer than debugging a clever one under time pressure.',
      },
    ],
    redFlags: [
      'Claiming a level\'s signals without showing them, such as calling a design "scalable" with no reason.',
      'Skipping the working core to talk about trade-offs.',
      'At senior level, waiting to be told what to do next.',
      'At any level, public mutable state or code that never ran.',
    ],
  },
  mistakes: [
    "Preparing only your level's column. Each bar sits on the ones below it, so the entry signals are checked at every level.",
    'Over-engineering to look senior. Seniority shows in judgment, which often means choosing the simpler design and saying why.',
    'Leaving the interviewer to run a senior round. Propose the plan and check the time yourself.',
    'Assuming level names match across companies. Check the level of the role, then prepare for its bar.',
  ],
  quiz: [
    {
      kind: 'predictOutput',
      id: 'lvl-q1',
      prompt: '`SeniorLot` claims spots the way this snippet does. What does it print?',
      snippetId: 'level-expectations-claim-spot',
      distractors: ['true\ntrue\ntrue\n[KA-02, KA-02]', 'true\nfalse\nfalse\n[KA-01, null]', 'false\nfalse\ntrue\n[null, KA-02]'],
      distractorWhy: [
        'The second call expects spot 0 to be empty, but it already holds KA-01, so the swap fails and nothing is overwritten.',
        'Spot 1 is still empty when the third call runs, so that compare-and-set succeeds and KA-02 lands there.',
        'A new `AtomicReferenceArray` starts with every element null, so the first claim of spot 0 succeeds.',
      ],
      why: 'The first call finds spot 0 empty and claims it, the second finds it taken and fails, and the third claims spot 1. Each claim is one atomic step, which is why two gates can never take the same spot.',
    },
    {
      kind: 'single',
      id: 'lvl-q2',
      prompt: 'Which of these is the entry-level bar?',
      options: [
        {
          text: 'Clean object-oriented code that works, with a driver or tests that show it',
          correct: true,
          why: 'Entry candidates are judged mostly on sensible classes, encapsulation and code that runs.',
        },
        { text: 'Trade-offs and concurrency in depth', correct: false, why: 'Those are senior signals. At entry level they are a bonus, not the bar.' },
        { text: 'An interface for every class, in case it varies', correct: false, why: 'That is speculative generality at any level. Interfaces belong at named variation points.' },
        { text: 'Running the session without the interviewer\'s help', correct: false, why: 'Driving the session is the senior bar. Entry candidates are expected to follow the interviewer\'s lead.' },
      ],
    },
    {
      kind: 'single',
      id: 'lvl-q3',
      prompt: 'A senior candidate gives a thoughtful talk on trade-offs, but their `ParkingLot` has a public mutable list of spots and the code never ran. How does that land?',
      options: [
        {
          text: 'It misses the entry bar, and the trade-off talk cannot make up for it',
          correct: true,
          why: 'Each level includes the bars below it. Public mutable state and code that never ran fail the entry signals first.',
        },
        { text: 'It passes, because seniors are graded on trade-offs', correct: false, why: 'Trade-offs are added on top of working, encapsulated code, not instead of it.' },
        { text: 'It passes at mid level instead', correct: false, why: 'The mid bar also includes the entry bar, which this answer misses.' },
        { text: 'Only the missing tests matter', correct: false, why: 'The public mutable list breaks encapsulation, and code that never ran fails correctness too.' },
      ],
    },
    {
      kind: 'multi',
      id: 'lvl-q4',
      prompt: 'Which signals belong to the senior bar? Select all that apply.',
      options: [
        { text: 'Proposing the plan and checking the time', correct: true, why: 'That is driving the session, which is part of the senior bar.' },
        { text: 'Choosing a lock scope and saying what it costs', correct: true, why: 'Concurrency in depth means sizing locks on purpose and naming the price.' },
        { text: 'A public API designed for the people who call it', correct: true, why: 'Deliberate API design, with clear names, inputs and results, is part of the senior bar.' },
        { text: 'Using more patterns than a mid-level candidate would', correct: false, why: 'More patterns is not more seniority. Judgment often means fewer, each with a reason.' },
        { text: 'Writing more lines of code', correct: false, why: 'Volume is not a signal. Clear, working code that absorbs the next change is.' },
      ],
    },
    {
      kind: 'single',
      id: 'lvl-q5',
      prompt: 'You are interviewing for an entry-level role and have ten spare minutes. Where should they go?',
      options: [
        {
          text: 'Make sure the core flow runs and reads cleanly, then add one reasoned extra, such as a lock around the shared step',
          correct: true,
          why: 'Secure the entry bar first; one extra with a reason then stands out.',
        },
        { text: 'Rewrite the lot lock-free to look senior', correct: false, why: 'A risky rewrite late in the round can break working code, and cleverness is not the entry bar.' },
        { text: 'Add three more patterns', correct: false, why: 'Patterns without forces behind them read as pattern-itis at any level.' },
        { text: 'Give a long talk on trade-offs before checking that anything runs', correct: false, why: 'Talk cannot replace working code, which is the first thing an entry-level round checks.' },
      ],
    },
  ],
  takeaways: [
    'Entry level shows clean object-oriented code that works; mid adds principles, patterns with reasons, extensibility and basic thread safety.',
    'Senior adds trade-offs said out loud, concurrency in depth, API design, and driving the session.',
    'Each bar sits on the ones below it: get the core working first, because nothing above it counts without it.',
  ],
  deeper: [
    {
      title: 'a queue of free spots',
      blocks: [
        {
          kind: 'prose',
          md: '`SeniorLot` scans for a free spot, so parking takes longer as the lot grows. Keeping free spot numbers in a `ConcurrentLinkedQueue` makes each park one step: `poll()` hands every spot to exactly one gate, and unparking offers the spot back. The trade-off is order, since the queue no longer fills the lowest-numbered spot first, which matters only if the requirements say so.',
        },
      ],
    },
    {
      title: 'compare-and-set compares references',
      blocks: [
        {
          kind: 'prose',
          md: '`AtomicReferenceArray.compareAndSet` compares with `==`, not `equals`. That is why `SeniorLot.unpark` first reads the current plate, checks it with `equals`, and then passes that exact object to `compareAndSet`. It is the kind of detail a senior candidate mentions in one sentence, and [lesson 9.7](/learn/m9/atomics-cas) covers atomics in full.',
        },
      ],
    },
    {
      title: 'thread safety of the entry version',
      blocks: [
        {
          kind: 'prose',
          md: '`EntryLot` is not [[thread-safe]]: two gates could both see spot 0 empty and both take it, and `nextTicketId++` can lose an update. That is fine for an entry-level Part 1 with one gate, as long as you can say it out loud and point at the step that needs a lock, as [lesson 10.8](/learn/m10/concurrency-questions) shows.',
        },
      ],
    },
  ],
  flashcards: [
    {
      front: 'What must an entry-level candidate show?',
      back: 'Clean object-oriented code that works: classes with one job, private state, validated input, and a driver or tests that run.',
    },
    {
      front: 'What does a mid-level candidate add?',
      back: 'Principles and patterns with reasons, interfaces at the real variation points, and basic thread safety when state is shared.',
    },
    { front: 'What does a senior candidate add?', back: 'Trade-offs said out loud, concurrency in depth, API design, and driving the session.' },
    { front: 'What does driving the session mean?', back: 'Proposing the plan, checking the time at each phase, and deciding what to code, what to cut and what to leave as a sentence.' },
    {
      front: "Why can't trade-off talk rescue a broken core?",
      back: 'Each level includes the bars below it, so code that never ran or exposes public mutable state fails the entry bar at any level.',
    },
    { front: 'What is entry level called at Google, Meta and Amazon?', back: 'L3 at Google, E3 at Meta and SDE I at Amazon. Names differ by company, so check the level of the role.' },
  ],
  glossaryTerms: ['trade-off', 'check-then-act', 'compare-and-set', 'driving-the-session', 'thread-safe'],
  related: ['framework', 'concurrency-questions', 'explaining-choices', 'sinking-mistakes', 'what-is-lld', 'thread-safe-classes'],
};

export default levelExpectationsLesson;
