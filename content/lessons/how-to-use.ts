import type { SequenceSpec, WorkedLesson } from '../types';
import { unitFiles, unitOutput } from '../java';

const U = 'lessons/lesson-0-2-how-to-use';

/** What happens between pressing Run tests and reading the Tests tab. */
export const runTestsSequence: SequenceSpec = {
  participants: [
    { id: 'you', label: 'You', kind: 'actor' },
    { id: 'workspace', label: 'Workspace' },
    { id: 'runner', label: 'Code runner' },
    { id: 'javac', label: 'javac' },
    { id: 'junit', label: 'JUnit' },
  ],
  messages: [
    { from: 'you', to: 'workspace', label: 'Run tests', kind: 'sync', caption: 'You press Run tests, or Ctrl+Enter (Cmd+Enter on a Mac).' },
    {
      from: 'workspace',
      to: 'runner',
      label: 'your files, mode: test',
      kind: 'sync',
      caption: 'The workspace sends every file in your project to the code runner, a small Java service that runs code in a sandbox.',
    },
    {
      from: 'runner',
      to: 'javac',
      label: 'compile, --release 17',
      kind: 'sync',
      caption: 'The runner compiles everything at Java 17. A compile error stops the run here and comes back with its file and line.',
    },
    { from: 'javac', to: 'runner', label: 'class files', kind: 'return', caption: 'Everything compiled, so javac hands back class files.' },
    { from: 'runner', to: 'junit', label: 'run tests + design checks', kind: 'sync', caption: 'JUnit runs the visible tests and the design checks. The hidden tests wait for Submit.' },
    { from: 'junit', to: 'runner', label: '7 of 8 passed', kind: 'return', caption: 'Each test reports passed or failed. A failure carries the expected and the actual value.' },
    { from: 'runner', to: 'workspace', label: 'results', kind: 'return', caption: 'The runner sends back the test results, anything your code printed, and how long the run took.' },
    {
      from: 'workspace',
      to: 'you',
      label: 'Tests tab',
      kind: 'return',
      caption: 'The Tests tab lists each test by its plain-English name, with expected and actual values for every failure.',
    },
  ],
};

export const howToUseLesson: WorkedLesson = {
  id: 'how-to-use',
  module: 'm0',
  order: 2,
  number: '0.2',
  format: 'worked',
  title: 'How to use Blueprint LLD',
  idea: 'Lessons teach one low-level design idea at a time, exercises prove it in Java, flashcards bring it back, and problems and mock rounds put it all together.',
  minutes: 10,
  prerequisites: ['what-is-lld'],
  outcomes: [
    'Set up a study plan that fits your interview date and target level.',
    'Use the workspace buttons, hints and tests to get the most out of every exercise.',
    'Explain what mastered means, and how flashcard reviews get you there.',
  ],
  analogy: {
    title: 'A training plan, not a reading list',
    body: 'Nobody gets fit by reading about exercise. A good training plan mixes learning a movement, practicing it with light weights, coming back to it days later, and testing yourself under real conditions. Blueprint works the same way: lessons teach the movement, exercises and problems are the practice, flashcards bring it back, and mock rounds are the test.',
  },
  workedExamples: [
    {
      title: 'Planning your weeks',
      intro:
        'Your first visit asks four short questions, and you can skip any of them. The answers build a weekly study plan, which you can change at any time.',
      blocks: [
        {
          kind: 'prose',
          md: 'First comes a 12-question [[placement-quiz]] on Java. Module 1 lessons whose topics you answer correctly are marked *known*: your plan can skip them, but they stay open for review. Then you pick your interview timeline (2, 4, 8 or 12 weeks) and about how many hours a week you can study, your target level (entry, mid or senior), and the round styles you want to prepare for.',
        },
        {
          kind: 'table',
          columns: ['Plan', 'What it covers'],
          rows: [
            ['Entry level', 'Modules 0 to 8 and 10, lessons 9.1 to 9.8, and the Tier 1 and Tier 2 problems.'],
            ['Mid level', 'Everything in entry, plus all of Module 9 and the Tier 3 flagship problem.'],
            ['Senior', 'Everything, including all of Module 9 on concurrency and the Tier 3 problems.'],
          ],
          caption: 'Your level sets what the plan covers; your weeks and hours decide how much of it fits. Whatever does not fit waits in a stretch list.',
        },
        {
          kind: 'prose',
          md: 'Whatever the plan, the pieces of the app fit together the same way. Each one has a single job.',
        },
        {
          kind: 'table',
          columns: ['Piece', 'Its job', 'When to use it'],
          rows: [
            ['Lessons', 'Teach one idea in 10 to 15 minutes, with an analogy, diagrams and Java that runs.', 'First, in curriculum order'],
            ['Exercises', 'Make you build the idea in Java, checked by JUnit tests.', 'Right after each lesson'],
            ['Flashcards', 'Bring each idea back days later, just before you would forget it.', 'A few minutes every day, from Home'],
            ['Problems', 'Whole interview problems in two or three parts, from tic-tac-toe to an order matching engine.', 'Once the lessons they need are done'],
            ['Mock interviews', 'Timed rounds that feel like the real thing.', 'In the last weeks before your interview'],
          ],
          caption: 'How the pieces fit together.',
        },
      ],
    },
    {
      title: 'Inside a lesson and its exercise',
      intro:
        'Every lesson follows the same fifteen parts in the same order, so you always know where you are. Modules 0 and 10, like this one, swap the middle parts for worked examples.',
      blocks: [
        {
          kind: 'table',
          columns: ['Part', 'What it gives you'],
          rows: [
            ['1. Header', 'The idea in one sentence, the reading time, the prerequisites, and what you will be able to do.'],
            ['2. The analogy', 'A real-life comparison, before any jargon.'],
            ['3. The pain', 'Working but messy Daily Grind code, and a change request that makes it hurt.'],
            ['4. The idea, step by step', 'Three to six short steps, each paired with a diagram or an animation.'],
            ['5. The code', 'A complete Java example that compiles and runs, with line-by-line notes.'],
            ['6. Before and after', 'The same change applied to the messy design and the improved one, with the files each had to touch.'],
            ['7. Try it', 'The Java exercise, plus a visualizer where one exists.'],
            ['8. When to use it', 'When to use the idea, when to avoid it, what it costs, and simpler alternatives.'],
            ['9. In the JDK', 'Real examples from the Java Development Kit (JDK) and well-known code.'],
            ['10. In the interview', 'When to bring it up, sample sentences, three follow-ups with answers, and red flags.'],
            ['11. Common mistakes', 'Three to five traps, and how to avoid them.'],
            ['12. Check yourself', "Four to six questions, including at least one where you predict a program's output."],
            ['13. Key takeaways', 'Exactly three points worth remembering.'],
            ['14. Go deeper', 'Collapsed extras: variations, thread safety, and modern-Java alternatives.'],
            ['15. Footer', 'Previous and next lessons, mark complete, and add the flashcards to your deck.'],
          ],
          caption: 'The fifteen parts of a lesson, in order.',
        },
        {
          kind: 'prose',
          md: 'Each lesson ends with a Java exercise in the workspace. **Run** runs your `main` method. **Run tests** (Ctrl+Enter, or Cmd+Enter on a Mac) compiles your code and runs the visible tests and the [[design-check|design checks]]. **Submit** adds the [[hidden-test|hidden tests]], which probe edge cases the visible ones leave out.',
        },
        { kind: 'sequence', spec: runTestsSequence, caption: 'From one key press to a list of passing and failing tests.', title: 'Sequence of a Run tests press' },
        {
          kind: 'prose',
          md: 'The [[code-runner]] compiles with [[javac]] and runs the tests with [[junit|JUnit]], the standard Java testing framework. Stuck? Each exercise has three hints that get more specific, and **View solution** unlocks after your first test run. Your code saves itself, and every run keeps a snapshot you can return to from History.',
        },
        {
          kind: 'callout',
          tone: 'intuition',
          md: 'Use the hints one at a time before you open the solution. A fix you worked out sticks far better than one you read.',
        },
      ],
    },
    {
      title: 'Problems and mock rounds',
      intro: 'Lessons teach one idea at a time; real rounds mix them. The problem bank and the mock interviews are where the ideas meet.',
      blocks: [
        {
          kind: 'prose',
          md: "Each problem comes in two or three parts. Part 2 arrives like a new requirement from the interviewer, once Part 1's tests pass or when you ask for it, and each part has its own tests and hints. Your job is to extend the design without rewriting it, which is exactly what [[code-design-round|code design]] and [[machine-coding|machine coding]] rounds test.",
        },
        {
          kind: 'table',
          columns: ['Round style', 'Mock interview length'],
          rows: [
            ['Object-oriented design (OOD) discussion', '45 minutes'],
            ['Data-structure design', '45 minutes'],
            ['Code design, or practical multi-part', '60 minutes'],
            ['Machine coding', '90 minutes'],
          ],
          caption: 'Mock interview lengths by round style.',
        },
        {
          kind: 'prose',
          md: 'A [[mock-interview|mock interview]] runs a phase timer: clarify, sketch the design, code, then handle follow-ups. New requirements arrive mid-round, as they do in real rounds, and two or three follow-up questions come near the end. Then the hidden tests and design checks run, and you score yourself with a rubric before comparing your code with the reference.',
        },
        {
          kind: 'callout',
          tone: 'interview',
          md: 'Do your mock rounds out loud. Explaining while you design is a separate skill from designing, and it only improves with practice.',
        },
      ],
    },
    {
      title: 'Remembering it: flashcards and mastery',
      intro:
        'Reading a lesson once is not enough to recall it in an interview weeks later. Blueprint schedules every lesson’s flashcards with a [[leitner-box|Leitner box]], a simple form of [[spaced-repetition|spaced repetition]].',
      blocks: [
        {
          kind: 'prose',
          md: 'Boxes 1 to 6 bring a card back after 1, 2, 4, 7, 15 and 30 days. Know a card, and it moves up one box; miss it, and it drops to box 1 and comes back tomorrow. New cards start in box 1.',
        },
        {
          kind: 'code',
          files: unitFiles(`${U}/leitner`, { order: ['RecipeCard.java', 'Main.java'] }),
          runnable: true,
          mainClass: 'dailygrind.training.Main',
          output: unitOutput(`${U}/leitner`),
          caption: 'Daily Grind trains new baristas with recipe cards scheduled the same way. One miss sends the card back to the start.',
        },
        {
          kind: 'prose',
          md: 'A lesson is *done* once you have read it and attempted its exercise. It is *mastered* when three things are true: its exercise passes every hidden test, your best quiz score is at least 80%, and each of its flashcards has reached an interval of a week or more. As the code shows, a new card needs three correct reviews in a row to reach that week.',
        },
        {
          kind: 'callout',
          tone: 'javaNote',
          md: '`List.of(1, 2, 4, 7, 15, 30)` builds an unmodifiable list, so no code can change the intervals by accident. Lesson 1.5 explains why that matters for design.',
        },
      ],
    },
  ],
  visualizerIds: [],
  interview: {
    whenToMention:
      "You won't mention this app in an interview, but its habits will show. Interviewers notice candidates who ask before designing, compile early, test the main flow and explain their choices. Every exercise here trains those habits.",
    sayItLikeThis: [
      'Let me compile what I have so far before I add the next class.',
      "I'll write a quick driver for the main flow, then add a couple of tests for the edge cases.",
      "Here's my plan for the time we have: questions, the class diagram, the core flow, then extensions.",
    ],
    followUps: [
      {
        q: 'How did you prepare for this round?',
        a: 'Describe the practice honestly: lessons for the ideas, timed problems in parts, then mock rounds out loud. Specific habits, such as compiling every few minutes, are more convincing than hours spent.',
      },
      {
        q: 'Can you add tests for this?',
        a: 'Yes: one test per behavior, named in plain English, written as [[arrange-act-assert|arrange, act, assert]]. The exercises here use the same JUnit style, so it should feel familiar.',
      },
      {
        q: 'We have ten minutes left. What would you do?',
        a: 'Make sure the core flow compiles and runs end to end, then describe the extensions you would add next and where they plug in. Running code and a clear plan beat half-finished extras.',
      },
    ],
    redFlags: [
      'Practicing only by reading solutions, then freezing when the code has to compile.',
      'Designing in silence, so the interviewer cannot follow your reasoning.',
      'Skipping the driver and the tests because time felt short.',
    ],
  },
  mistakes: [
    'Reading lessons without doing the exercises. The tests are where you find out what you really understood.',
    'Opening View solution at the first failing test. Use the three hints first, one at a time.',
    'Letting flashcards pile up. A few minutes a day keeps every review short.',
    'Starting mock interviews before the lessons they draw on. Save them for the last weeks of your plan.',
  ],
  quiz: [
    {
      kind: 'predictOutput',
      id: 'use-q1',
      prompt: 'This loop applies the Leitner rule to six reviews of one card. What does it print?',
      snippetId: 'how-to-use-leitner',
      distractors: ['6\n30', '4\n7', '2\n2'],
      distractorWhy: [
        'The fourth review is a miss, which sends the card back to box 1. Only the last two reviews move it up again.',
        'The card did reach box 4 after three correct reviews, but the miss then reset it to box 1.',
        'Two correct reviews follow the reset, not one, so the card ends in box 3, not box 2.',
      ],
      why: 'Three correct reviews reach box 4, the miss resets the card to box 1, and two more correct reviews end in box 3, whose interval is 4 days.',
    },
    {
      kind: 'single',
      id: 'use-q2',
      prompt: 'You press Run tests. What runs?',
      options: [
        { text: 'The visible tests and the design checks', correct: true, why: 'Run tests compiles your code and runs both. The hidden tests wait for Submit.' },
        { text: 'Only your `main` method', correct: false, why: 'That is the Run button, which runs your driver and shows what it prints.' },
        { text: 'The visible tests, the hidden tests and the design checks', correct: false, why: 'That is Submit. It adds the hidden tests to everything Run tests runs.' },
        { text: 'Nothing, until you press Format', correct: false, why: 'Format only tidies the layout of your code. It never runs anything.' },
      ],
    },
    {
      kind: 'multi',
      id: 'use-q3',
      prompt: 'Which of these must be true for a lesson to count as mastered? Select all that apply.',
      options: [
        { text: 'Its exercise passes every hidden test', correct: true, why: 'Hidden tests probe edge cases, so passing them shows the idea works beyond the visible examples.' },
        { text: 'Your best quiz score is at least 80%', correct: true, why: 'The quiz checks understanding as well as the code, including one predict-the-output question.' },
        { text: 'Each of its flashcards has reached an interval of a week or more', correct: true, why: 'A week-long interval shows you can still recall the idea days later.' },
        { text: 'You read the lesson twice', correct: false, why: 'Reading once counts toward done. Mastery depends on the exercise, the quiz and the flashcards.' },
        { text: 'You never opened View solution', correct: false, why: 'Viewing the solution does not block mastery. It simply teaches less than working the fix out yourself.' },
      ],
    },
    {
      kind: 'single',
      id: 'use-q4',
      prompt: 'When does View solution unlock?',
      options: [
        { text: 'After your first test run', correct: true, why: 'It needs an attempt first, so you have tried the problem before you compare.' },
        { text: 'As soon as the exercise opens', correct: false, why: 'Reading a solution before trying teaches very little, so the button stays disabled until you run the tests once.' },
        { text: 'Only after every test passes', correct: false, why: 'It unlocks earlier than that, so you can compare your code with the reference when you are stuck.' },
        { text: 'After you have seen all three hints', correct: false, why: 'Hints and the solution are separate. The solution needs one test run, not the hints.' },
      ],
    },
    {
      kind: 'single',
      id: 'use-q5',
      prompt: "A problem's Part 2 appears after your Part 1 tests pass. What is it testing?",
      options: [
        { text: 'Whether your Part 1 design can take a new requirement without a rewrite', correct: true, why: 'That is extensibility, the same thing code design and machine coding rounds test with their later parts.' },
        { text: 'Whether you can start again from scratch more quickly', correct: false, why: 'Starting over wastes the working design. Part 2 rewards extending what you built.' },
        { text: 'Whether you memorized the reference solution', correct: false, why: 'Parts check that your own design extends cleanly; there are many good solutions.' },
        { text: 'Whether your Part 1 code is formatted', correct: false, why: 'Format tidies code with one click. Part 2 is about the design, not the layout.' },
      ],
    },
  ],
  takeaways: [
    'Lessons teach, exercises prove, flashcards bring ideas back, and problems and mock rounds put them together.',
    'Run tests runs the visible tests and design checks; Submit adds the hidden tests, and the solution unlocks after your first test run.',
    'Mastered means the hidden tests pass, your quiz score is 80% or more, and every flashcard has reached a week.',
  ],
  deeper: [
    {
      title: 'why spacing works',
      blocks: [
        {
          kind: 'prose',
          md: 'Recalling a fact just as it starts to fade makes it stick longer than rereading it does. The Leitner box approximates that moment cheaply: cards you know drift to longer intervals, and cards you miss come back quickly. Rating yourself honestly matters more than the exact intervals.',
        },
      ],
    },
    {
      title: 'keeping your code: history and export',
      blocks: [
        {
          kind: 'prose',
          md: 'Every run stores a snapshot, so History can bring back the code from before a bad edit. Export project downloads a Gradle project that opens in IntelliJ IDEA, and lesson 0.3 shows what is inside it.',
        },
      ],
    },
    {
      title: 'the classic form of List.of',
      blocks: [
        {
          kind: 'prose',
          md: '`List.of` arrived in Java 9. On Java 8, the classic way to build the same unmodifiable list is `Collections.unmodifiableList(Arrays.asList(1, 2, 4, 7, 15, 30))`.',
        },
      ],
    },
    {
      title: 'thread safety',
      blocks: [
        {
          kind: 'prose',
          md: '`RecipeCard` changes its `box` field on every review, so it is not [[thread-safe]]. That is fine for one learner on one device. Module 9 shows what changes when many threads share one object.',
        },
      ],
    },
  ],
  flashcards: [
    { front: 'What does Run tests run?', back: 'It compiles your code, then runs the visible tests and the design checks. Submit adds the hidden tests.' },
    { front: 'When does View solution unlock?', back: 'After your first test run on the exercise.' },
    { front: "What are Blueprint's Leitner intervals?", back: 'Boxes 1 to 6 bring a card back after 1, 2, 4, 7, 15 and 30 days. A miss sends the card back to box 1.' },
    { front: 'When is a lesson mastered?', back: 'Its exercise passes every hidden test, your best quiz score is at least 80%, and its flashcards have reached an interval of a week or more.' },
    { front: 'What does the placement quiz do?', back: 'It asks 12 Java questions. Module 1 lessons you answer correctly are marked known, and they stay open for review.' },
    { front: 'How do problems test extensibility?', back: 'They come in two or three parts, and each new part is a requirement your earlier design has to absorb.' },
  ],
  glossaryTerms: [
    'placement-quiz',
    'design-check',
    'hidden-test',
    'code-runner',
    'javac',
    'junit',
    'mock-interview',
    'code-design-round',
    'machine-coding',
    'leitner-box',
    'spaced-repetition',
    'arrange-act-assert',
    'thread-safe',
  ],
  related: ['what-is-lld', 'java-workspace', 'round-styles', 'framework'],
};

export default howToUseLesson;
