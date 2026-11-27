import type { DecisionNode, SequenceSpec, StandardLesson, UmlDiagram } from '../types';
import { countTouched, unitFile, unitFiles, unitOutput } from '../java';

const U = 'lessons/lesson-8-7-testing-demoing';

/** Step 1: what earns a test in a 90-minute round. */
const whatToTestTree: DecisionNode = {
  id: 'rule',
  question: 'Does the prompt state this rule?',
  options: [
    {
      label: 'Yes',
      next: {
        id: 'edge',
        question: 'Does it have an edge, such as a limit or a date?',
        options: [
          {
            label: 'Yes',
            next: {
              id: 'test-edge',
              recommendation: 'Test both sides of the edge',
              reason: 'A voucher on its last day and on the day after; a third book and a fourth. Bugs gather at the edges, and so do the interviewer’s questions.',
            },
          },
          {
            label: 'No',
            next: {
              id: 'test-flow',
              recommendation: 'One test of the main flow',
              reason: 'Draw a winner and redeem the voucher once. It proves the flow works end to end, and it doubles as a demo.',
            },
          },
        ],
      },
    },
    {
      label: 'No',
      next: {
        id: 'misuse',
        question: 'Can a user trigger it by mistake?',
        options: [
          {
            label: 'Yes',
            next: {
              id: 'test-error',
              recommendation: 'Test that it fails clearly',
              reason: 'A draw with no members, a voucher used twice: one short test each shows you thought about misuse.',
            },
          },
          {
            label: 'No',
            next: {
              id: 'skip',
              recommendation: 'Skip it in a timed round',
              reason: 'Getters, toString and code the JDK already tests cost minutes and prove nothing the interviewer will ask about.',
            },
          },
        ],
      },
    },
  ],
};

/** Step 2: time and chance come in through the constructor. */
const injectedDiagram: UmlDiagram = {
  classes: [
    {
      id: 'raffle',
      name: 'Raffle',
      kind: 'class',
      x: 2,
      y: 2,
      fields: [
        { visibility: '-', name: 'clock', type: 'Clock', isFinal: true },
        { visibility: '-', name: 'random', type: 'Random', isFinal: true },
        { visibility: '-', name: 'vouchers', type: 'Map<String, Voucher>', isFinal: true },
      ],
      methods: [
        { visibility: '+', name: 'draw', params: 'members: List<String>', returns: 'Voucher' },
        { visibility: '+', name: 'redeem', params: 'code: String', returns: 'Redemption' },
      ],
    },
    {
      id: 'clock',
      name: 'Clock',
      kind: 'abstract',
      x: 62,
      y: 2,
      fields: [],
      methods: [
        { visibility: '+', name: 'instant', params: '', returns: 'Instant', isAbstract: true },
        { visibility: '+', name: 'getZone', params: '', returns: 'ZoneId', isAbstract: true },
      ],
    },
    {
      id: 'fake',
      name: 'FakeClock',
      kind: 'class',
      x: 60,
      y: 20,
      fields: [{ visibility: '-', name: 'now', type: 'Instant' }],
      methods: [{ visibility: '+', name: 'advance', params: 'duration: Duration', returns: 'void' }],
    },
    {
      id: 'random',
      name: 'Random',
      kind: 'class',
      x: 2,
      y: 28,
      fields: [],
      methods: [{ visibility: '+', name: 'nextInt', params: 'bound: int', returns: 'int' }],
    },
  ],
  relations: [
    { id: 'r-clock', from: 'raffle', to: 'clock', kind: 'association', navigable: true, label: 'clock', toMultiplicity: '1' },
    { id: 'r-random', from: 'raffle', to: 'random', kind: 'association', navigable: true, label: 'random', toMultiplicity: '1' },
    { id: 'r-fake', from: 'fake', to: 'clock', kind: 'inheritance' },
  ],
};

/** Step 3: a test moves time forward and checks the expiry rule. */
const expirySequence: SequenceSpec = {
  participants: [
    { id: 'test', label: 'test: RaffleTest' },
    { id: 'clock', label: 'clock: FakeClock' },
    { id: 'raffle', label: 'raffle: Raffle' },
  ],
  messages: [
    { from: 'test', to: 'clock', label: 'new FakeClock(Mon 2 March, 9:00)', kind: 'create', caption: 'Arrange: the test builds a clock stopped at 9 am on Monday 2 March.' },
    { from: 'test', to: 'raffle', label: 'new Raffle(clock, new Random(42))', kind: 'create', caption: 'The raffle gets the fake clock and a seeded Random through its constructor, and cannot tell them from the real things.' },
    { from: 'test', to: 'raffle', label: 'draw(members)', kind: 'sync', caption: 'Draw this week’s winner.' },
    { from: 'raffle', to: 'clock', label: 'instant()', kind: 'sync', caption: 'LocalDate.now(clock) asks the injected clock what time it is.' },
    { from: 'clock', to: 'raffle', label: 'Mon 2 March', kind: 'return', caption: 'It is Monday 2 March, whatever the computer’s calendar says.' },
    { from: 'raffle', to: 'test', label: 'V1, last day 9 March', kind: 'return', caption: 'The voucher is good up to and including Monday 9 March.' },
    { from: 'test', to: 'clock', label: 'advance(8 days)', kind: 'sync', caption: 'The test moves time forward eight days in an instant. No waiting, and no Thread.sleep.' },
    { from: 'clock', to: 'test', label: '', kind: 'return', caption: 'Nothing else changed: same raffle, same voucher.' },
    { from: 'test', to: 'raffle', label: 'redeem("V1")', kind: 'sync', caption: 'Act: try the voucher on Tuesday 10 March.' },
    { from: 'raffle', to: 'clock', label: 'instant()', kind: 'sync', caption: 'The raffle asks the same clock again.' },
    { from: 'clock', to: 'raffle', label: 'Tue 10 March', kind: 'return', caption: 'Now it is the day after the voucher’s last day.' },
    { from: 'raffle', to: 'test', label: 'EXPIRED', kind: 'return', caption: 'Assert: EXPIRED. A rule about weeks, checked in milliseconds, with the same result on every run.' },
  ],
};

const RAFFLE_ORDER = ['Raffle.java', 'FakeClock.java', 'Voucher.java', 'Redemption.java', 'Main.java', 'RaffleTest.java'];

const before = unitFiles(`${U}/before`, { order: RAFFLE_ORDER });
const beforeChanged = unitFiles(`${U}/before-changed`, { order: RAFFLE_ORDER });
const after = unitFiles(`${U}/after`, { order: RAFFLE_ORDER });
const afterChanged = unitFiles(`${U}/after-changed`, { order: RAFFLE_ORDER });

export const testingDemoingLesson: StandardLesson = {
  id: 'testing-demoing',
  module: 'm8',
  order: 7,
  number: '8.7',
  title: 'Testing and demoing in machine coding',
  idea: 'In a timed round, test the main flow and every rule with an edge, hand your classes a fake clock and a seeded Random so tests and demos repeat, and finish with a short driver that tells the story in plain words.',
  minutes: 13,
  prerequisites: ['testing-design', 'dependency-injection'],
  outcomes: [
    'Choose what to test in a 90-minute round: the main flow, both sides of every edge, and clear failures.',
    'Make time and randomness controllable with an injected Clock, a fake clock and a seeded Random.',
    'Write a readable driver, and use display names that let your tests serve as the demo.',
  ],
  analogy: {
    title: 'A cooking show',
    body: 'A cooking show never asks you to trust the recipe. The chef weighs everything out beforehand, works through the steps in order, and slides a finished dish out of the oven: the proof is on the plate.\n\nThe oven in the studio is a cheat, too. Nobody waits two hours for a roast; a ready one is waiting in a second oven. A fake clock is that second oven for your code.',
  },
  pain: {
    story:
      'Daily Grind runs a weekly raffle for loyalty members. `Raffle.draw` picks a winner with its own `new Random()` and dates the prize voucher with `LocalDate.now()`, and `redeem` checks the date the same way. It works, and the tests pass, but each run picks a different winner on a different day, so the demo can only print vague facts.',
    code: unitFiles(`${U}/pain`, { order: RAFFLE_ORDER }),
    changeRequest: '"In the demo, show that a voucher is refused the day after its last day."',
    hurts: [
      'The demo cannot reach next week: `Raffle` reads the computer’s calendar, so showing an expired voucher means waiting eight days.',
      'The expiry rule, the one most likely to be off by a day, has no test for the same reason.',
      'The winner changes on every run, so neither the tests nor the demo can say who won: `Main` prints "Someone won: true".',
    ],
  },
  steps: [
    {
      title: 'Spend the 90 minutes on what gets checked',
      md: 'In a [[machine-coding|machine coding round]] the interviewer judges what runs, so tests compete with features for the same 90 minutes. Spend them where bugs hide: the main flow end to end, every rule with an edge, and the mistakes a user can make. Skip what proves nothing, such as getters and `toString`.',
      diagram: { kind: 'decision', title: 'Does this earn a test in a timed round?', tree: whatToTestTree, caption: 'Answer for one rule at a time; the path ends in what to write, and why.' },
    },
    {
      title: 'Make time and chance inputs',
      md: 'A rule about weeks cannot be tested if the class asks the computer for today’s date, and a draw cannot be demoed if the class rolls its own dice. So `Raffle` takes a [[clock|Clock]] and a `Random` in its constructor, which is [[constructor injection]]. The tests and the driver hand it a `FakeClock`, a [[fake-object|fake object]] that stands still until you move it, and a [[seeded-random|seeded Random]].',
      diagram: { kind: 'uml', diagram: injectedDiagram, caption: 'Raffle holds a Clock and a Random it was given. FakeClock is a Clock that tests and the driver can move forward.', title: 'Raffle and the inputs it is handed' },
    },
    {
      title: 'Move time forward in a test',
      md: 'Step through the test for an expired voucher. It [[arrange-act-assert|arranges]] a clock on Monday 2 March, draws a winner, then moves time eight days with `advance`. The raffle asks the same clock each time, so it sees the week pass.',
      diagram: { kind: 'sequence', spec: expirySequence, caption: 'Arrange a Monday, jump eight days, and assert EXPIRED.', title: 'Sequence of the expired-voucher test' },
    },
    {
      title: 'Seed the dice',
      md: '`new Random(42)` returns the same numbers in the same order on every run, on any Java implementation, because the `Random` documentation fixes its algorithm. That makes the demo repeatable: Ada wins the first draw today, tomorrow and on the interviewer’s laptop. Tests can check that the same seed draws the same winner, or pass a stub when they need one particular winner.',
      diagram: {
        kind: 'table',
        columns: ['Approach', 'On every run', 'Use it for'],
        rows: [
          ['new Random()', 'Different numbers', 'Production, where real chance is the point'],
          ['new Random(42)', 'The same numbers, in the same order', 'A demo you can rerun, and tests that check the same seed gives the same result'],
          ['A stub that returns a chosen number', 'Exactly the number the test picked', 'A test that needs one particular winner'],
        ],
        caption: 'Three ways to handle chance, and when each one fits.',
      },
    },
    {
      title: 'Let the tests be the demo',
      md: 'Read only the display names in this test class: they are the requirements, one per test. When time is short, a green run of these tests is a demo in itself, and when one goes red, its name says which rule broke. The driver in the example then tells the story the tests cannot: a week of draws and redemptions, in order.',
      diagram: {
        kind: 'code',
        files: unitFiles(`${U}/example`, { only: ['RaffleTest.java'] }),
        runnable: false,
        caption: 'Seven short tests, and two of them sit on either side of the expiry edge.',
      },
      callout: {
        tone: 'intuition',
        md: 'Write the [[driver]] last, as a short story: one line per event, each starting with the date from the fake clock. Print what happened in plain words, never whole objects or hash codes, so the interviewer can check each line against the prompt.',
      },
    },
  ],
  example: {
    intro: 'Six files: the raffle, the fake clock, the voucher and the result of using it, the tests, and `Main`, the driver that tells the story. Turn on line notes for the reasoning behind each line.',
    files: unitFiles(`${U}/example`, { order: RAFFLE_ORDER }),
    mainClass: 'dailygrind.raffle.Main',
    lineNotes: {
      'dailygrind/raffle/Raffle.java:17': 'The clock is a collaborator, so it is handed in. The raffle never asks the computer what day it is.',
      'dailygrind/raffle/Raffle.java:18': 'The Random is handed in too, so the caller decides whether the draw repeats.',
      'dailygrind/raffle/Raffle.java:32': 'The only place chance enters. With a seeded Random, this picks the same member on every run.',
      'dailygrind/raffle/Raffle.java:48': 'isAfter, so the last day itself still counts. This is the edge the tests pin from both sides.',
      'dailygrind/raffle/Raffle.java:56': 'The one place that reads the time, from whichever clock the raffle was given.',
      'dailygrind/raffle/FakeClock.java:12': 'The only state: the current instant, which changes only when someone calls advance.',
      'dailygrind/raffle/FakeClock.java:19': 'A week passes in no time and lands exactly where the test wants it.',
      'dailygrind/raffle/FakeClock.java:24': 'Every java.time call that takes this clock, such as LocalDate.now(clock), asks here.',
      'dailygrind/raffle/Main.java:11': 'A named seed. Another seed gives another story, just as repeatable.',
      'dailygrind/raffle/Main.java:14': 'The driver controls time: the story starts at 9 am on Monday 2 March, whenever it runs.',
      'dailygrind/raffle/Main.java:15': 'The same Raffle class as in production. Only the clock and the random are chosen here.',
      'dailygrind/raffle/Main.java:20': 'Jump to the voucher’s last day, to show it still works.',
      'dailygrind/raffle/Main.java:26': 'Eight days: one day past the last day, the other side of the edge.',
      'dailygrind/raffle/Main.java:31': 'Every line starts with the date from the fake clock, so the story reads in order.',
      'dailygrind/raffle/RaffleTest.java:19': 'JUnit makes a new test object for every test, so each test starts with its own clock on the same Monday.',
      'dailygrind/raffle/RaffleTest.java:59': 'Eight days later is the first day the voucher must be refused.',
    },
    output: unitOutput(`${U}/example`),
  },
  beforeAfter: {
    intro: 'Here is the raffle written both ways, with its tests: one that reads the computer’s clock and rolls its own dice, and one that is handed both. Then the same demo request lands on each.',
    changeRequest: '"In the demo, show that a voucher is refused the day after its last day."',
    before,
    beforeChanged,
    after,
    afterChanged,
    filesTouched: { before: countTouched(before, beforeChanged), after: countTouched(after, afterChanged) },
    summary:
      'Before, the demo cannot reach next week, so `Raffle` must change to take a clock, and `RaffleTest` and `Main`, which build it, change with it; a fake clock is added too. After, the clock was injected from the start, so the demo adds four lines to `Main` and nothing else changes. The messy demo still cannot say who won, because its `Random` is not seeded.',
  },
  exerciseId: 'testing-demoing-library',
  visualizerIds: [],
  tryIt:
    "Daily Grind's lending shelf has a working `Library` and nothing to show for it. Write `LibraryTest`, one rule per test, and a driver in `Main` that tells the story: a refused borrow, a return on time and a late return with its fine, all on a `FakeClock`. The checks run your tests against six broken libraries, each with one rule broken, and every one of them must make a test fail.",
  whenToUse: {
    useWhen: [
      'A rule depends on the date or the time: expiry, opening hours, fines, rate limits, cache lifetimes.',
      'The code picks something at random: a winner, a shuffle, a dice roll, a server to try.',
      'Someone will judge the code by running it: an interviewer, a reviewer, a colleague reading the demo.',
    ],
    avoidWhen: [
      'A fake clock for code that never reads the time. Inject only what a class really uses.',
      'A driver that repeats every test. Keep it to the main flows; the tests cover the corners.',
      'Tests for getters, records and `toString` in a timed round. They cost minutes and prove little.',
    ],
    costs: [
      'Constructors grow by a `Clock` and a `Random`, and every caller has to pass them.',
      'A hand-written fake clock is one more class to keep correct.',
      'A seeded result, such as "Ada wins", holds only for that seed and that order of calls; one extra draw changes it.',
    ],
    alternatives: [
      '`Clock.fixed`, when time does not need to move during a test.',
      '`Clock.offset`, to build an object that runs a set amount ahead of another clock.',
      'A small `WinnerPicker` interface instead of `Random`, when a test must choose the winner directly.',
    ],
  },
  inTheJdk: [
    {
      api: '`Clock.fixed(instant, zone)` and `Clock.offset(clock, duration)`',
      explanation:
        'The `java.time` classes ask a `Clock` for the current instant whenever you pass one, as in `LocalDate.now(clock)`. `Clock.fixed` stops time at one moment, and `Clock.offset` shifts another clock forward or back, so a test can stand on any date.',
    },
    {
      api: '`new Random(42)`',
      explanation: 'The `Random` documentation specifies its algorithm exactly, so two `Random` objects made with the same seed return the same sequence of numbers on any Java implementation.',
    },
    {
      api: '`Collections.shuffle(list, random)`',
      explanation: 'It takes the `Random` as a parameter, so a test can pass a seeded one and get the same order on every run.',
    },
  ],
  interview: {
    whenToMention:
      'In every machine coding round, before you start typing: say you will inject a clock and a seeded random, test the main flows and the edge rules as you go, and finish with a short driver that walks through the requirements.',
    sayItLikeThis: [
      '`Raffle` takes a `Clock` and a `Random` in its constructor, so the tests can jump a week ahead and the demo draws the same winner on every run.',
      'I’ll test the rules with edges first: a voucher on its last day, and on the day after.',
      'The driver prints the story in order, with dates, so you can rerun it and check each line against the requirements.',
    ],
    followUps: [
      {
        q: 'You have ten minutes left and few tests. What do you write?',
        a: 'One test of the main flow end to end, then one for the riskiest rule, usually a boundary such as an expiry day or a capacity limit. A running driver that shows the flows matters more than a long list of thin tests.',
      },
      {
        q: 'How do you test code that picks something at random?',
        a: 'Inject the `Random`. Seed it in the driver for a repeatable demo; in tests, check properties such as "the winner is a member" and "the same seed gives the same winner", or pass a stub that returns a chosen index when a test needs a specific winner.',
      },
      {
        q: 'Why not just use Clock.fixed?',
        a: '`Clock.fixed` is perfect when time stands still for the whole test. When time must pass, as when a voucher expires, either build a second object on `Clock.offset` or use a small fake clock that moves, so the same raffle sees the week go by.',
      },
    ],
    redFlags: [
      'A demo whose output changes on every run, because it prints the current time or an unseeded random choice.',
      'No tests at all, or tests only for getters and `toString`.',
      '`Thread.sleep` in a test, to wait for time to pass.',
      'A driver that prints hash codes or debug dumps instead of a story.',
    ],
  },
  mistakes: [
    'Calling `LocalDate.now()` or `new Random()` inside the class under test, so neither the tests nor the demo can control them.',
    'Spending the round on tests for getters while the rule with an edge goes untested.',
    'Asserting the exact winner of an unseeded draw, so the test passes only some of the time.',
    'A driver that dumps objects with `toString` instead of saying what happened, in order, in plain words.',
    'Testing only the middle of a rule, such as day 3 of a 7-day voucher, instead of day 7 and day 8.',
  ],
  quiz: [
    {
      kind: 'predictOutput',
      id: 'tdm-q1',
      prompt: 'A voucher’s last day is 9 March, and this fake clock starts at 9 am on 2 March. What does the program print?',
      snippetId: 'testing-demoing-fake-clock',
      distractors: ['true\ntrue\n2026-03-09', 'false\nfalse\n2026-03-10', 'true\nfalse\n2026-03-09'],
      distractorWhy: [
        'Nine in the morning plus 15 hours is midnight, the first moment of 10 March, so the clock is already past the last day.',
        '`!isAfter(lastDay)` is true on the last day itself, so after exactly seven days the first line is true.',
        '`LocalDate.now(clock)` reads the moved clock, which is already on 10 March; that is exactly why the second line is false.',
      ],
      why: 'Seven days after 9 am on 2 March is 9 am on 9 March, the last day, so the voucher still counts. Fifteen more hours reach midnight, and the date turns to 10 March, one day past.',
    },
    {
      kind: 'single',
      id: 'tdm-q2',
      prompt: 'You have 90 minutes to build the raffle. Which tests are worth writing first?',
      options: [
        {
          text: 'One test of the main flow, then a voucher on its last day and on the day after',
          correct: true,
          why: 'The main flow proves the whole thing works, and the edge is where a 7-day rule is most likely to be off by one.',
        },
        { text: 'A test for each accessor on `Voucher`', correct: false, why: 'A record generates its accessors. Those tests take minutes and catch nothing the interviewer cares about.' },
        { text: 'A test that `toString` prints nicely', correct: false, why: 'Formatting rarely decides a round, and the driver already shows the output.' },
        { text: 'A load test with a million draws', correct: false, why: 'Nobody asked about speed, and it would slow every test run for the rest of the round.' },
      ],
    },
    {
      kind: 'multi',
      id: 'tdm-q3',
      prompt: 'Which of these keep a demo’s output the same on every run?',
      options: [
        { text: 'Passing a fake or fixed `Clock` to the classes that read the time', correct: true, why: 'The time is then whatever the driver says, not the moment someone pressed Run.' },
        { text: 'Creating the `Random` with a fixed seed, such as `new Random(42)`', correct: true, why: 'The same seed gives the same sequence, so the same member wins every time.' },
        { text: 'Printing results from a `List` or a sorted collection', correct: true, why: 'Their order is defined, so the lines come out in the same order.' },
        { text: 'Printing `LocalDateTime.now()` at the start of each line', correct: false, why: 'That text changes every second, so no two runs print the same thing.' },
        { text: 'Looping over a `HashSet` of member names', correct: false, why: 'A `HashSet` promises no order, so another Java version may print the names in a different order.' },
      ],
    },
    {
      kind: 'single',
      id: 'tdm-q4',
      prompt: 'Why does the expiry test move a `FakeClock` forward instead of calling `Thread.sleep`?',
      options: [
        {
          text: 'It jumps a week in an instant and lands exactly on the day the test needs',
          correct: true,
          why: 'The test stays fast, and the date is exact instead of depending on how long the machine took.',
        },
        { text: '`Thread.sleep` does not compile inside a JUnit test', correct: false, why: 'It compiles fine. It just makes tests slow and dependent on timing.' },
        { text: 'The fake clock makes the raffle run on another thread', correct: false, why: 'Nothing about threads changes. The raffle simply asks the fake for the time.' },
        { text: 'Sleeping would change the random winner', correct: false, why: 'A seeded `Random` gives the same winner however long the test sleeps. The problem is time, not chance.' },
      ],
    },
    {
      kind: 'spotLines',
      id: 'tdm-q5',
      prompt: 'This demo runs, but its output can change from run to run. Click the three lines responsible.',
      file: unitFile(`${U}/quiz-spot`, 'RaffleDemo.java'),
      answerLines: [14, 15, 21],
      why: {
        14: 'The system clock and an unseeded `Random`: the dates and the winner change from run to run. Hand in a fake clock and a seeded `Random` instead.',
        15: 'A `HashSet` promises no order, so the Entered lines, and the list the winner is drawn from, can come out differently on another Java version. Use the `List` as it is.',
        21: 'Printing the object itself shows its class name and identity hash code, a different number on every run, and tells the interviewer nothing.',
      },
    },
  ],
  takeaways: [
    'In a timed round, test the main flow, both sides of every edge, and the mistakes a user can make; skip getters and `toString`.',
    'Inject a `Clock` and a `Random`: a fake clock moves time in tests and demos, and a fixed seed makes every run the same.',
    'Name tests after the rules they pin, and end with a short driver that tells the story in plain words.',
  ],
  deeper: [
    {
      title: 'Clock.offset, or a fake clock',
      blocks: [
        {
          kind: 'prose',
          md: 'The Java Development Kit (JDK) already ships clocks for tests. `Clock.offset(base, Duration.ofDays(8))` is a clock eight days ahead of `base`, but an object built on `base` never sees it. A fake clock can move while the same raffle keeps using it, which is what an expiry story needs.',
        },
      ],
    },
    {
      title: 'thread safety',
      blocks: [
        {
          kind: 'prose',
          md: '`FakeClock` is not [[thread-safe]]: its `now` field changes without a lock. That is fine while one test thread uses it; a test that advances time while other threads read it needs a `volatile` field or an `AtomicReference<Instant>`. One seeded `Random` shared by several threads stays safe, but the order in which the threads take numbers varies, so their results stop being repeatable.',
        },
      ],
    },
    {
      title: 'modern Java: RandomGenerator',
      blocks: [
        {
          kind: 'prose',
          md: 'Since Java 17, `Random` implements the `java.util.random.RandomGenerator` interface, and `RandomGeneratorFactory` can build other algorithms from a seed. A class that asks for a `RandomGenerator` instead of a `Random` accepts any of them, and a test can still pass a seeded one.',
        },
      ],
    },
    {
      title: 'the classic form',
      blocks: [
        {
          kind: 'prose',
          md: 'Before Java 8 there was no `java.time.Clock`. Teams wrapped `System.currentTimeMillis()` in a small interface such as `TimeSource` and injected that, with a settable fake for tests. `new Random(long seed)` has been there since Java 1.0, so seeding needs nothing new.',
        },
        {
          kind: 'callout',
          tone: 'simplification',
          md: 'A real raffle would keep its vouchers in a repository and check who is redeeming them. This one keeps them in a map, so the clock and the random stay in focus.',
        },
      ],
    },
  ],
  flashcards: [
    { front: 'What should you test first in a machine coding round?', back: 'The main flow end to end, then each rule with an edge, such as the last valid day and the day after.' },
    { front: 'How do you make time controllable in tests and demos?', back: 'Inject a java.time.Clock. Use Clock.fixed for a moment that stands still, and a fake clock you can advance when time must pass.' },
    { front: 'What does a seeded Random give you?', back: 'The same sequence of numbers on every run, because the Random algorithm is specified exactly. Demos and tests become repeatable.' },
    { front: 'What is a fake object?', back: 'A test double with a small working implementation, such as an in-memory repository or a clock you can move forward.' },
    { front: 'What makes a good driver?', back: 'It runs the main flows in order and prints a short story in plain words, with the same output on every run.' },
    { front: 'How can tests serve as the demo?', back: 'Their display names read like the requirements, and a green run proves each one in seconds.' },
    { front: 'Why not Thread.sleep in a test?', back: 'It makes tests slow and flaky, and it cannot wait a week. A fake clock jumps exactly to the moment you need.' },
  ],
  glossaryTerms: [
    'fake-object',
    'seeded-random',
    'test-double',
    'stub',
    'clock',
    'driver',
    'machine-coding',
    'unit-test',
    'junit',
    'arrange-act-assert',
    'constructor-injection',
    'dependency-injection',
    'seam',
    'mutation-testing',
    'hidden-test',
    'thread-safe',
  ],
  related: ['testing-design', 'dependency-injection', 'domain-events', 'extension-points', 'testing-concurrency', 'time-pressure'],
};

export default testingDemoingLesson;
