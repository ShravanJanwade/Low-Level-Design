import type { DecisionNode, Question, RoundStyle, WorkedLesson } from '../types';
import { unitFiles, unitOutput } from '../java';
import { outlineById } from '../curriculum';
import { CODE_PHASE, MOCK_STYLES } from '../problems/framework';
import { ROUND_STYLES, ROUND_STYLES_LAST_REVIEWED, roundStyle } from '../problems/roundStyles';

const U = 'lessons/lesson-10-1-round-styles';

/** A Markdown link to a lesson, with its number and title from the curriculum. */
const lessonLink = (id: string): string => {
  const lesson = outlineById.get(id);
  return lesson ? `[${lesson.number} ${lesson.title}](/learn/${lesson.module}/${id})` : id;
};

/** What tends to earn and lose credit in each style. The styles themselves come from content/problems/roundStyles.ts. */
const JUDGED: Record<RoundStyle, { earns: string; loses: string }> = {
  OOD: {
    earns: 'Clarifying questions, a class diagram with clear responsibilities, a reason for each pattern, and the key methods written out.',
    loses: 'Coding before the design is agreed, or a diagram with no reasons behind it.',
  },
  MC: {
    earns: 'A thin version running end to end early, packages that read well, a demo or tests, and features added one at a time.',
    loses: 'Half-built features at the end, code that has never compiled, or one class doing everything.',
  },
  CD: {
    earns: 'Interfaces where the requirements say change will come, so each new requirement lands as new code.',
    loses: 'Edits spread across every class when a requirement arrives, or interfaces for things that never vary.',
  },
  PM: {
    earns: 'Each part passing before the next one arrives, with code that stays clean as the parts stack up.',
    loses: 'Polishing Part 1 until Part 2 has no time, or bolting Part 2 onto Part 1 until both break.',
  },
  DS: {
    earns: 'The cost of every operation stated and met, the right collections, and edge cases such as a full or empty structure.',
    loses: 'A working but slower answer with no cost analysis, or a class diagram nobody asked for.',
  },
};

/** "Which style is this round?" in three questions: the deliverable, the length and what earns credit. */
export const whichStyleTree: DecisionNode = {
  id: 'deliverable',
  question: 'What must exist when the round ends?',
  options: [
    {
      label: 'Diagram and classes',
      next: {
        id: 'ood',
        recommendation: 'OOD discussion: invest in the diagram and your reasons',
        reason: 'Working code is a bonus here. Clarify, draw the classes and relationships, write the key methods, and say why each choice fits.',
      },
    },
    {
      label: 'One fast class',
      next: {
        id: 'ds',
        recommendation: 'Data-structure design: state each cost, then meet it',
        reason: 'One class with guarantees, such as constant-time get and put, is the whole round. Pick the collections that give those costs, then test the edges.',
      },
    },
    {
      label: 'Running code',
      next: {
        id: 'length',
        question: 'How long is the round?',
        options: [
          {
            label: '90+ minutes',
            next: {
              id: 'mc',
              recommendation: 'Machine coding: run early, then grow',
              reason: 'A modular program that runs, with a demo or tests, is the finish line. Get a thin version working first, compile often, and add features one at a time.',
            },
          },
          {
            label: 'About an hour',
            next: {
              id: 'credit',
              question: 'What earns the most credit here?',
              options: [
                {
                  label: 'Design for change',
                  next: {
                    id: 'cd',
                    recommendation: 'Code design: make the next change new code',
                    reason: 'Requirements arrive as you go. Put interfaces where the prompt says change will come, and nowhere else.',
                  },
                },
                {
                  label: 'Passing each part',
                  next: {
                    id: 'pm',
                    recommendation: 'Practical multi-part: pass each part, keep it clean',
                    reason: 'Each part brings its own cases. Make room for the next part with a quick refactor, and rerun the earlier cases as you go.',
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

/** A "which style is this?" question: every option is one of the five styles, each with its own reason. */
function whichStyle(id: string, prompt: string, answer: RoundStyle, why: Record<RoundStyle, string>): Question {
  return {
    kind: 'single',
    id,
    prompt,
    options: ROUND_STYLES.map((s) => ({ text: s.name, correct: s.id === answer, why: why[s.id] })),
  };
}

export const roundStylesLesson: WorkedLesson = {
  id: 'round-styles',
  module: 'm10',
  order: 1,
  number: '10.1',
  format: 'worked',
  title: 'The five round styles',
  idea: 'Low-level design is tested in five formats, and each rewards a different mix of design talk, running code, extensibility and performance, so knowing the format tells you where to spend your time.',
  minutes: 12,
  prerequisites: ['what-is-lld'],
  outcomes: [
    'Recognize each of the five round styles from how it opens and what it asks you to deliver.',
    'Say what each style rewards, and plan your time to match.',
    'Read "commonly reported at" lists as patterns from candidate reports, not promises about any company.',
  ],
  analogy: {
    title: 'Ten events, one athlete',
    body: 'A decathlete trains one body for ten events, yet the 100 meters and the javelin reward different things. Nobody sprints the whole 1500 meters, and nobody holds back in the 100. Interview rounds work the same way: one skill set, but each format scores a different mix, so pace yourself for the event you are in.',
  },
  workedExamples: [
    {
      title: 'The five styles side by side',
      intro:
        'Every [[round-style|round style]] asks you to design classes and write Java. They differ in what must exist when time runs out, and in how long you get. Here they are as candidates report them.',
      blocks: [
        {
          kind: 'prose',
          md: 'An [[ood-round|object-oriented design (OOD) discussion]] is a conversation at a whiteboard or in a shared document: you clarify, draw the [[class-diagram|class diagram]] in the [[uml|Unified Modeling Language (UML)]], and write the key methods. A [[machine-coding|machine coding round]] gives you 90 minutes or more in an [[ide|integrated development environment (IDE)]] and expects a modular program that runs, with a [[driver]] or tests. The other three styles sit between those two.',
        },
        {
          kind: 'table',
          columns: ['Style', 'What happens', 'Typical length', 'Commonly reported at'],
          rows: ROUND_STYLES.map((s) => [s.name, s.what, s.length, s.reportedAt]),
          caption: `From candidate reports, last reviewed ${ROUND_STYLES_LAST_REVIEWED}. Formats vary by team, level and year, so read these as patterns, not promises.`,
        },
        {
          kind: 'prose',
          md: 'A [[data-structure-design|data-structure design round]] is the narrowest: one class, such as a [[lru-cache|least recently used (LRU) cache]], with a promised cost for each operation in [[big-o|Big-O notation]]. [[code-design-round|Code design]] and [[practical-multi-part|practical multi-part]] rounds look alike, since both last about an hour and both add requirements as you go. The difference is emphasis: code design asks you to shape one component so the next requirement lands cleanly, while a multi-part round gives each part its own cases to pass, and clean code still counts.',
        },
        { kind: 'decision', tree: whichStyleTree, title: 'Which style is this round?', caption: 'Three questions, about the deliverable, the length and the grading, usually settle it.' },
        {
          kind: 'callout',
          tone: 'simplification',
          md: 'Five labels are a map, not a law. Many rounds blend two styles: a discussion that ends with "can you make it run?", or a data-structure question inside a general coding round. When in doubt, ask the recruiter or the interviewer what they want to see at the end.',
        },
      ],
    },
    {
      title: 'One problem, three rounds: the rate limiter',
      intro:
        "The bank's [rate limiter](/problems/rate-limiter) is listed under three styles: code design, practical multi-part and data-structure design. Its parts are a token bucket for one client, then per-client limits with configurable algorithms, then correct behavior under concurrent requests. The heart of Part 1 is one small class.",
      blocks: [
        {
          kind: 'prose',
          md: 'A token bucket holds a few tokens. Each request spends one, and tokens come back at a fixed rate, so short bursts pass but a flood does not. `TokenBucket` takes an injected [[clock|Clock]] so tests control time, and it works out the refill from the time since the last one, so every call costs O(1).',
        },
        {
          kind: 'code',
          files: unitFiles(`${U}/token-bucket`, { order: ['TokenBucket.java', 'ManualClock.java', 'Main.java'] }),
          runnable: true,
          mainClass: 'ratelimiter.Main',
          output: unitOutput(`${U}/token-bucket`),
          caption: 'Two tokens, one back every second. The third request at 0 ms and the one at 999 ms find the bucket empty. ManualClock moves time by hand, the way a test would.',
        },
        {
          kind: 'table',
          columns: ['Round', 'The next thing the interviewer says', 'What this code needs next'],
          rows: [
            [
              'Data-structure design',
              '"What does each call cost, and how much memory does it use?"',
              'Nothing structural. State the cost of `tryAcquire`, test the boundaries at 999 ms and 1,000 ms, and say what happens if the clock jumps backward.',
            ],
            [
              'Code design',
              '"Now each client gets its own limit, and some clients use a fixed window instead."',
              'A `RateLimiter` interface, one class per algorithm, and a map from client to limiter. `TokenBucket` becomes one strategy among several.',
            ],
            [
              'Practical multi-part',
              '"Part 1 passes. Part 2: per-client limits." Later: "Part 3: many threads at once."',
              "Part 1's cases must keep passing while Part 2 lands, and Part 3 needs one lock around refill-then-spend, a [[check-then-act]] on shared state.",
            ],
          ],
          caption: 'The same class in three rounds. What changes is the next question.',
        },
        {
          kind: 'callout',
          tone: 'interview',
          md: 'Listen to the second question, because it tells you what the round is scoring. "What does each call cost?" points to data-structure design. "Now support another algorithm" points to code design, and "Part 2:" with fresh cases points to a multi-part round.',
        },
      ],
    },
    {
      title: 'How each style is judged',
      intro:
        'Every style values clean classes and logic that works, but the weights differ. Here is what tends to earn credit in each one, what tends to lose it, and the lessons that prepare you.',
      blocks: [
        {
          kind: 'table',
          columns: ['Style', 'Earns credit', 'Loses credit', 'Prepare with'],
          rows: ROUND_STYLES.map((s) => [s.name, JUDGED[s.id].earns, JUDGED[s.id].loses, s.lessons.map(lessonLink).join(', ')]),
          caption: 'What each style rewards. The lesson links come from the same round-style data the Problems page uses.',
        },
        {
          kind: 'prose',
          md: 'Code design and data-structure rounds also look hard at the public [[api|application programming interface (API)]] of what you build: the methods a caller sees, what they return and what they throw. Lesson 10.5 covers that. Machine coding rounds add the shape of the whole program: packages, an in-memory [[repository]] and a driver anyone can read.',
        },
        {
          kind: 'callout',
          tone: 'intuition',
          md: 'Look at what every row shares: questions first, small classes with one job, code that compiles. The styles change the weights, not the skills, which is why [lesson 10.2](/learn/m10/framework) teaches one framework and then shows how to shift its time for each style.',
        },
        {
          kind: 'callout',
          tone: 'mistake',
          md: 'Running one playbook in every room. A beautiful diagram with nothing running loses a machine coding round, and racing to code loses a discussion round where the interviewer wanted to hear your reasons.',
        },
      ],
    },
  ],
  tryIt:
    'Six rounds, described the way candidates describe them afterwards. Name the style of each one; every option says why it fits or does not.',
  tryItBlocks: [
    {
      kind: 'quickCheck',
      question: whichStyle(
        'rst-try-1',
        'You have 90 minutes in your own IDE. The prompt: build the core of a food delivery app, where customers browse and order, and orders move through their states. At the end you run a demo from `main`, and the interviewer reads through your packages.',
        'MC',
        {
          MC: 'Ninety minutes, an IDE, a whole app and a demo at the end are the marks of machine coding, which is judged on running, modular code.',
          OOD: 'A discussion round centers on the diagram and your reasons, and rarely runs anything. Here the demo is the finish line.',
          CD: 'Code design spends about an hour growing one component. This round builds and runs a whole application.',
          PM: 'Multi-part rounds hand you numbered parts with their own cases, usually within an hour. This one is a single big brief over 90 minutes.',
          DS: 'There is no single class with promised costs here. The round is an application with several features.',
        },
      ),
    },
    {
      kind: 'quickCheck',
      question: whichStyle(
        'rst-try-2',
        'In a 45-minute coding interview you are asked for a class that counts hits in the last five minutes. The interviewer asks what each method costs, then how memory grows if a hit arrives every millisecond.',
        'DS',
        {
          DS: 'One class, questions about the cost of each method and about memory: that is data-structure design, where the guarantees are the grade.',
          OOD: 'Nobody asked for a class diagram or a discussion of several classes. The focus is one class and its costs.',
          MC: 'Forty-five minutes on one class is far from a 90-minute program with a demo.',
          CD: 'No new requirements reshape a component here. The follow-ups probe performance, not change.',
          PM: 'There are no numbered parts with their own cases, only cost questions about one class.',
        },
      ),
    },
    {
      kind: 'quickCheck',
      question: whichStyle(
        'rst-try-3',
        'You spend ten minutes asking about members, loans and fines for a library system, then draw a class diagram and explain why the fine rule is an interface. In the last fifteen minutes you write `Library.borrow` and `Library.returnBook` in a shared document. Nobody runs anything.',
        'OOD',
        {
          OOD: 'Questions, a class diagram, reasons for an interface and the key methods written but never run: a textbook OOD discussion.',
          MC: 'Machine coding needs a program that runs, in an IDE, with a demo or tests. Nothing ran here.',
          CD: 'Code design implements a component and then extends it as requirements arrive. Here the round stayed on the design and two methods.',
          PM: 'There were no parts with their own cases to pass.',
          DS: 'The round covered several classes and their relationships, not one class with performance guarantees.',
        },
      ),
    },
    {
      kind: 'quickCheck',
      question: whichStyle(
        'rst-try-4',
        'You write a small logger with levels and console output in twenty minutes. The interviewer then asks for several outputs with different formats, and later for logging on a background thread, each time asking which classes you would touch.',
        'CD',
        {
          CD: 'One component, extended as requirements arrive, with the interviewer asking what each change touches: that is code design.',
          OOD: 'You implemented and extended real code rather than stopping at a diagram and key methods.',
          MC: 'Twenty-minute steps on one component are not a 90-minute application with a demo.',
          PM: 'Close, since requirements arrive in steps. But the questions are about which classes change, not about passing each part\'s cases, so the emphasis is design for change.',
          DS: 'The questions are about extending the design, not about the cost of operations.',
        },
      ),
    },
    {
      kind: 'quickCheck',
      question: whichStyle(
        'rst-try-5',
        "A shopping cart problem in three parts, each with sample inputs and expected outputs. Part 1: totals. Part 2: coupon rules. Part 3: stacking versus best discount. You move on only when the current part's cases pass, and the interviewer watches how your Part 1 code holds up.",
        'PM',
        {
          PM: 'Numbered parts that build on each other, each with cases to pass, and attention to how the code holds up: a practical multi-part round.',
          OOD: 'A discussion round would not gate you on passing cases. This round runs your code part by part.',
          MC: 'Machine coding gives one big brief and 90 minutes or more. Here the parts arrive one at a time with their own cases.',
          CD: 'Close, since the design must absorb new rules. But passing each part\'s cases is the gate, which marks a multi-part round.',
          DS: 'The cart is a small system of rules, not one class with promised costs.',
        },
      ),
    },
    {
      kind: 'quickCheck',
      question: whichStyle(
        'rst-try-6',
        'Forty-five minutes on an elevator system. You clarify, draw the classes and explain where the scheduling strategy plugs in. With ten minutes left, the interviewer says: "Show me the dispatcher code."',
        'OOD',
        {
          OOD: 'A discussion round that ends in key methods. Writing the dispatcher is the "key classes and methods" step, and working code is still a bonus.',
          MC: 'A machine coding round would have had you coding from early on, in an IDE, toward a demo.',
          CD: 'Nothing was extended as new requirements arrived. The code request is the last step of the discussion.',
          PM: 'There were no parts with their own cases to pass.',
          DS: 'An elevator system has several classes and a strategy, not one class with performance guarantees.',
        },
      ),
    },
  ],
  visualizerIds: [],
  interview: {
    whenToMention:
      'Find out the style before the round, from the recruiter, and confirm it in the first minute. One question does it: "Would you like running code at the end, or mainly the class design and key methods?"',
    sayItLikeThis: [
      'Before I start, what would you like to see at the end: running code with a demo, or the class design and the key methods?',
      "Since we have 90 minutes, I'll get a thin version running end to end first, then add features one at a time and keep it compiling.",
      "This is a data-structure question, so I'll state the target first: get and put in O(1), and memory that grows with the capacity, not with the traffic.",
    ],
    followUps: [
      {
        q: "We're out of time for code. How would you finish?",
        a: "Name the remaining classes and methods in the order you would write them, point to where the next requirement would land, and list the first tests you would add. In a discussion round the plan is graded, so make it concrete.",
      },
      {
        q: 'What does each operation cost?',
        a: 'Give the time per operation and the data structure that delivers it: "get and put are O(1) on average because of the hash map, and eviction is O(1) because the linked list keeps the usage order." Then give the memory, such as O(capacity).',
      },
      {
        q: 'A new requirement just arrived. What would you change?',
        a: 'Name the variation point first, then the files you would touch. In code design and multi-part rounds, a change that lands as a new class earns more than edits spread across the design.',
      },
    ],
    redFlags: [
      'Writing a full program in a discussion round while the class diagram stays empty.',
      'Spending half of a machine coding round on a diagram, so nothing runs at the end.',
      'Skipping the cost of each operation in a data-structure round.',
      'Claiming that a company always asks a particular question.',
    ],
  },
  mistakes: [
    'Preparing for one style only. The same problem, such as a rate limiter, can appear as a data-structure, code design or multi-part round.',
    'Treating "commonly reported at" as a promise. Formats vary by team, level and year, so ask the recruiter what to expect.',
    'Polishing Part 1 of a multi-part round until Part 2 has no time left.',
    'Stopping a data-structure round when the code works, without stating what each operation costs.',
  ],
  quiz: [
    {
      kind: 'single',
      id: 'rst-q1',
      prompt: 'Twenty-five minutes into a 45-minute OOD discussion, your class diagram is agreed and explained, but you have written no code. What do you do next?',
      options: [
        {
          text: 'Write the key classes and methods of the core flow, and talk through each choice',
          correct: true,
          why: 'Key methods that show the design working are the next step in a discussion round. A complete program is a bonus, not the goal.',
        },
        {
          text: 'Start a complete runnable program with packages and tests',
          correct: false,
          why: 'That is the machine coding playbook. In twenty minutes you would end with half a program and no time left to discuss your choices.',
        },
        {
          text: 'Keep refining the diagram until the interviewer stops you',
          correct: false,
          why: 'The diagram is already agreed. More boxes add little, and the interviewer wants to see the design turn into code.',
        },
        {
          text: 'Switch to pseudocode so you can cover more ground',
          correct: false,
          why: 'Pseudocode hides the gaps that real method signatures expose. Write real Java for the few methods that matter.',
        },
      ],
    },
    {
      kind: 'predictOutput',
      id: 'rst-q2',
      prompt: 'The token bucket from this lesson, with the time passed in as a number. It holds 2 tokens and earns one back every 1,000 ms. What does this print?',
      snippetId: 'round-styles-token-bucket',
      distractors: [
        '0 allowed\n0 allowed\n0 rejected\n1500 allowed\n2000 rejected',
        '0 allowed\n0 allowed\n0 rejected\n1500 rejected\n2000 allowed',
        '0 allowed\n0 rejected\n0 rejected\n1500 allowed\n2000 allowed',
      ],
      distractorWhy: [
        'The refill moves `lastRefillMillis` forward by whole periods, to 1,000 rather than 1,500, so the half second already waited still counts. At 2,000 a full period has passed since 1,000.',
        '1,500 / 1,000 is 1 in integer division, so one token comes back at 1,500. The bucket does not wait until it is full again.',
        'The bucket starts full, with two tokens, so both calls at time 0 before the third one succeed.',
      ],
      why: 'Two tokens cover the first two calls, and the third finds the bucket empty. At 1,500 one token has been earned and the refill time moves to 1,000, so at 2,000 another full period has passed and one more token is ready.',
    },
    {
      kind: 'single',
      id: 'rst-q3',
      prompt: 'Part 1 of a practical multi-part round passes, but all the logic sits in one long method. Part 2 arrives and changes how prices are worked out. What is the strongest move?',
      options: [
        {
          text: "Pull the pricing into its own class, rerun Part 1's cases, then add Part 2",
          correct: true,
          why: "Part 1's cases protect you while you make room for the change, and clean code is part of the grade in this style.",
        },
        {
          text: 'Add Part 2 as more branches inside the long method',
          correct: false,
          why: 'It may pass today, but each later part makes the method harder to change, and readability counts as much as passing cases.',
        },
        {
          text: 'Rewrite the whole solution before touching Part 2',
          correct: false,
          why: 'A rewrite burns the time Part 2 needs and risks breaking what already passes.',
        },
        {
          text: 'Skip Part 2 and polish Part 1 instead',
          correct: false,
          why: 'An unattempted part usually costs more than imperfect code. Keep moving through the parts.',
        },
      ],
    },
    {
      kind: 'multi',
      id: 'rst-q4',
      prompt: 'How should you use the "commonly reported at" column? Select all that apply.',
      options: [
        {
          text: 'To decide which styles to practice first for the companies you are aiming at',
          correct: true,
          why: 'That is what the column is for: a rough guide to where your practice time pays off.',
        },
        {
          text: 'Expecting formats to vary by team, level and year',
          correct: true,
          why: 'The column comes from candidate reports, and one company can run different rounds for different teams.',
        },
        {
          text: 'Asking your recruiter what the round will look like',
          correct: true,
          why: 'Recruiters can usually describe the format, which beats any list.',
        },
        {
          text: 'Assuming a company will ask a particular problem',
          correct: false,
          why: 'Nothing in the reports promises a specific question, and preparing for one prompt leaves you exposed on every other.',
        },
      ],
    },
    {
      kind: 'single',
      id: 'rst-q5',
      prompt: 'In a data-structure design round you build a hit counter for the last five minutes, and it works. What should you add before you say you are done?',
      options: [
        {
          text: "The time and space cost of each method, and tests at the window's edges",
          correct: true,
          why: 'This style is graded on guarantees: state what every operation costs and prove the boundaries, such as a hit exactly five minutes old.',
        },
        {
          text: 'A class diagram of the hit counter',
          correct: false,
          why: 'One class needs no diagram, and drawing one spends the time the cost analysis needs.',
        },
        {
          text: 'A `HitCounter` interface with two implementations',
          correct: false,
          why: 'An interface for something nobody asked to vary is [[speculative-generality|speculative generality]]. The round wants one fast class.',
        },
        {
          text: 'A driver that prints every stored hit',
          correct: false,
          why: 'A quick demo is fine, but it proves less than stated costs and boundary tests.',
        },
      ],
    },
  ],
  takeaways: [
    'The five styles test one skill set with different weights: reasons and diagrams, a running program, change, parts, or performance.',
    'Find out the style early, from the recruiter or in the first minute, and spend your time where that style gives credit.',
    'Company lists are patterns from candidate reports that vary by team, level and year, never a promise of a specific question.',
  ],
  deeper: [
    {
      title: 'how mock interviews time each style',
      blocks: [
        {
          kind: 'prose',
          md: "Practice has a [[mock-interview|mock interview]] mode for every style. It follows the framework from [lesson 10.2](/learn/m10/framework) and shifts the minutes to match what the style rewards, as this table shows.",
        },
        {
          kind: 'table',
          columns: ['Style', 'Mock length', 'Minutes of coding', 'How the mock shifts the framework'],
          rows: Object.values(MOCK_STYLES).map((m) => [roundStyle(m.style).name, `${m.minutes} min`, String(m.phaseMinutes[CODE_PHASE] ?? 0), m.note]),
          caption: 'The same data drives the mock timer, so the lesson and the practice never disagree.',
        },
      ],
    },
    {
      title: 'when the token bucket meets threads',
      blocks: [
        {
          kind: 'prose',
          md: '`TokenBucket` is not [[thread-safe]]. Two threads can both see one token left and both spend it, a [[check-then-act]] [[race-condition|race condition]]. Making `tryAcquire` `synchronized` fixes it for one bucket, and per-client buckets in a `ConcurrentHashMap` keep clients from blocking each other, which is what the rate limiter\'s Part 3 asks for.',
        },
      ],
    },
    {
      title: 'the modern-Java version',
      blocks: [
        {
          kind: 'prose',
          md: 'Since Java 17, `java.time.InstantSource` is a smaller interface than `Clock` that only supplies the current instant, through `instant()` and `millis()`, and `Clock` implements it. A bucket that only reads the time could take an `InstantSource`. This lesson uses `Clock` because every Java version since 8 has it and interviewers recognize it at once.',
        },
      ],
    },
  ],
  flashcards: [
    { front: 'What does an OOD discussion round expect at the end?', back: 'A clear class diagram, the key classes and methods, and a reason for each choice. Working code is a bonus.' },
    { front: 'What marks a machine coding round?', back: 'Ninety minutes or more in an IDE, a modular program that runs, and a demo or tests. It is judged on correctness, extensibility and readability.' },
    { front: 'What does a code design round test?', back: 'Designing and implementing one component, then extending it as requirements arrive, so each change lands as new code.' },
    { front: 'What does a practical multi-part round test?', back: 'A realistic problem in parts that build on each other. Each part must pass, and clean code matters as much as passing cases.' },
    { front: 'What does a data-structure design round test?', back: 'One class with performance guarantees, such as O(1) operations, and your explanation of the costs and choices.' },
    { front: 'How do you tell code design from practical multi-part?', back: 'By emphasis: code design rewards shaping one component for change; multi-part rewards passing each part while keeping the code clean.' },
    { front: 'How should you read "commonly reported at" lists?', back: 'As patterns from candidate reports that vary by team, level and year, never as a promise that a company asks a specific question.' },
  ],
  glossaryTerms: [
    'round-style',
    'ood-round',
    'object-oriented-design',
    'machine-coding',
    'code-design-round',
    'practical-multi-part',
    'data-structure-design',
    'class-diagram',
    'uml',
    'ide',
    'driver',
    'lru-cache',
    'big-o',
    'clock',
    'api',
    'repository',
    'check-then-act',
    'race-condition',
    'thread-safe',
    'speculative-generality',
    'mock-interview',
  ],
  related: ['what-is-lld', 'framework', 'clarifying', 'time-pressure', 'new-requirements', 'level-expectations'],
};

export default roundStylesLesson;
