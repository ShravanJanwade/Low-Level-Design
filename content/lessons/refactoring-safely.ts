import type { DecisionNode, DependencyGraphPreset, SequenceSpec, StandardLesson, StateSpec, UmlDiagram } from '../types';
import { countTouched, unitFile, unitFiles, unitOutput } from '../java';

const U = 'lessons/lesson-4-5-refactoring-safely';

/** Step 1: pin today's behavior by letting a failing assertion tell you the real answer. */
const pinSequence: SequenceSpec = {
  participants: [
    { id: 'you', label: 'you', kind: 'actor' },
    { id: 'test', label: 'test: TillCharacterizationTest' },
    { id: 'till', label: 'till: Till' },
  ],
  messages: [
    { from: 'you', to: 'test', label: 'assertEquals(0, ...)', kind: 'sync', caption: 'Write a test for a chai, and assert a value you know is wrong, such as 0.' },
    { from: 'test', to: 'till', label: 'total([CHAI], false)', kind: 'sync', caption: 'The test calls the legacy code exactly the way the café does.' },
    { from: 'till', to: 'test', label: '324', kind: 'return', caption: 'The till answers 324: 300 cents for a drink it does not know, plus tax.' },
    { from: 'test', to: 'you', label: 'expected: <0> but was: <324>', kind: 'return', caption: 'The failure message tells you what the code does today. That is the fact you need.' },
    { from: 'you', to: 'test', label: 'assertEquals(324, ...)', kind: 'sync', caption: 'Paste the real value in. You are recording behavior, not judging it.' },
    { from: 'test', to: 'till', label: 'total([CHAI], false)', kind: 'sync', caption: 'Run the test again.' },
    { from: 'till', to: 'test', label: '324', kind: 'return', caption: 'The same answer, of course.' },
    { from: 'test', to: 'you', label: 'passed', kind: 'return', caption: 'Green. From now on, any refactoring that changes the chai price turns this test red.' },
  ],
};

/** Step 2: the refactoring loop. Green, one small step, run the tests; red means undo. */
const loopMachine: StateSpec = {
  states: [
    { id: 'green', label: 'Green', x: 6, y: 12, description: 'Every test passes, and the work so far is committed.' },
    { id: 'changed', label: 'One step made', x: 46, y: 4, description: 'One small change, not yet tested.' },
    { id: 'red', label: 'Red', x: 66, y: 20, description: 'A test fails: the last step broke something.' },
  ],
  initial: 'green',
  initialAt: { x: 1.5, y: 14.5 },
  transitions: [
    { id: 't-step', from: 'green', to: 'changed', event: 'make one small change', fromSide: 'top', toSide: 'left' },
    { id: 't-pass', from: 'changed', to: 'green', event: 'tests pass', action: 'commit', fromSide: 'bottom', toSide: 'right' },
    { id: 't-fail', from: 'changed', to: 'red', event: 'tests fail', fromSide: 'right', toSide: 'top' },
    { id: 't-undo', from: 'red', to: 'green', event: 'undo', fromSide: 'left', toSide: 'bottom' },
  ],
  events: ['make one small change', 'tests pass', 'tests fail', 'undo'],
  rejections: {
    'green:tests pass': 'Nothing has changed since the last green run. Make one small change first.',
    'green:tests fail': 'Nothing has changed since the last green run, so the tests still pass.',
    'green:undo': 'There is nothing to undo: the code matches the last commit.',
    'changed:make one small change': 'Run the tests first, so a failure points at one small edit instead of two.',
    'changed:undo': 'Run the tests first. If the step broke something, the red bar will say so, and undo is one click away.',
    'red:make one small change': 'Never stack a change on a red bar. Undo the step that broke it first.',
    'red:tests pass': 'The code has not changed since the failing run. Undo the step, or the tests will fail again.',
    'red:tests fail': 'Running the tests again changes nothing. Undo the last step and take a smaller one.',
  },
};

/** Step 3: the same code in four versions, one kind of move each, all with the same tests green. */
export const refactoringStepsPreset: DependencyGraphPreset = {
  title: 'One refactoring at a time',
  versions: [
    {
      label: '1. Pinned',
      caption: 'The legacy code, untouched, with characterization tests around it. Till and PhoneOrders share nothing but pasted code.',
      files: unitFiles(`${U}/before`, { tests: 'exclude', order: ['Till.java', 'PhoneOrders.java'] }),
    },
    {
      label: '2. Extract Method',
      caption: 'Inside Till, Extract Method pulled out priceOf, discounted and withTax, while Rename and Extract Constant named the variables and numbers. No dependency changed.',
      files: unitFiles(`${U}/step-2-extract-method`, { tests: 'exclude', order: ['Till.java', 'PhoneOrders.java'] }),
    },
    {
      label: '3. Move to Pricing',
      caption: 'Move put the pricing methods in a new Pricing class, and Till now delegates to it. One new arrow.',
      files: unitFiles(`${U}/step-3-move-method`, { tests: 'exclude', order: ['Pricing.java', 'Till.java', 'PhoneOrders.java'] }),
    },
    {
      label: '4. Remove the copy',
      caption: 'PhoneOrders calls Pricing too, and its pasted copy is gone. One set of rules, in one place.',
      files: unitFiles(`${U}/after`, { tests: 'exclude', order: ['Pricing.java', 'Till.java', 'PhoneOrders.java'] }),
    },
  ],
};

/** Step 4: the structure after the last green step. */
const pricingDiagram: UmlDiagram = {
  classes: [
    {
      id: 'till',
      name: 'Till',
      kind: 'class',
      x: 2,
      y: 4,
      fields: [{ visibility: '-', name: 'pricing', type: 'Pricing', isFinal: true }],
      methods: [],
    },
    {
      id: 'phone',
      name: 'PhoneOrders',
      kind: 'class',
      x: 2,
      y: 20,
      fields: [{ visibility: '-', name: 'pricing', type: 'Pricing', isFinal: true }],
      methods: [],
    },
    {
      id: 'pricing',
      name: 'Pricing',
      kind: 'class',
      x: 40,
      y: 6,
      fields: [
        { visibility: '-', name: 'OAT_MILK_CENTS', type: 'long', isStatic: true, isFinal: true },
        { visibility: '-', name: 'UNKNOWN_DRINK_CENTS', type: 'long', isStatic: true, isFinal: true },
        { visibility: '-', name: 'TAX_PERCENT', type: 'int', isStatic: true, isFinal: true },
      ],
      methods: [
        { visibility: '+', name: 'totalCents', params: 'drinks: List<String>, member: boolean', returns: 'long' },
        { visibility: '-', name: 'priceOf', params: 'drink: String', returns: 'long' },
        { visibility: '-', name: 'withTax', params: 'cents: long', returns: 'long' },
      ],
    },
  ],
  relations: [
    { id: 'r-till', from: 'till', to: 'pricing', kind: 'association', navigable: true, label: 'pricing', toMultiplicity: '1', field: 'pricing' },
    { id: 'r-phone', from: 'phone', to: 'pricing', kind: 'association', navigable: true, label: 'pricing', toMultiplicity: '1', field: 'pricing' },
  ],
};

/** Step 5: is this edit safe to make right now? */
const safeTree: DecisionNode = {
  id: 'covered',
  question: 'Do tests cover the code you will touch?',
  options: [
    {
      label: 'No',
      next: {
        id: 'testable',
        question: 'Can a test call that code today?',
        options: [
          {
            label: 'Yes',
            next: { id: 'pin', recommendation: 'Write characterization tests', reason: 'Pin what it does now, odd results included, before you move a single line.' },
          },
          {
            label: 'No',
            next: {
              id: 'seam',
              recommendation: 'Make one tool-driven move, then test',
              reason: 'Use an automated refactoring, such as Extract Method, to open a seam a test can reach. Pin the behavior there before going further.',
            },
          },
        ],
      },
    },
    {
      label: 'Yes',
      next: {
        id: 'green',
        question: 'Are all the tests green right now?',
        options: [
          {
            label: 'No',
            next: { id: 'fix', recommendation: 'Get to green first', reason: 'On a red bar you cannot tell your breakage from the old one. Fix or understand the failure before you restructure.' },
          },
          {
            label: 'Yes',
            next: {
              id: 'hat',
              question: 'Will this edit change behavior?',
              options: [
                {
                  label: 'No',
                  next: { id: 'refactor', recommendation: 'Refactor in small steps', reason: 'One small move at a time, automated where the tools allow, with the tests run after each.' },
                },
                {
                  label: 'Yes',
                  next: { id: 'change', recommendation: 'Change behavior on its own', reason: 'Finish the refactoring and commit it. Then change the behavior and update the tests that pinned the old result.' },
                },
              ],
            },
          },
        ],
      },
    },
  ],
};

const ORDER = ['Pricing.java', 'Till.java', 'PhoneOrders.java', 'TillCharacterizationTest.java', 'Main.java'];

const before = unitFiles(`${U}/before`, { order: ORDER });
const beforeChanged = unitFiles(`${U}/before-changed`, { order: ORDER });
const after = unitFiles(`${U}/after`, { order: ORDER });
const afterChanged = unitFiles(`${U}/after-changed`, { order: ORDER });

export const refactoringSafelyLesson: StandardLesson = {
  id: 'refactoring-safely',
  module: 'm4',
  order: 5,
  number: '4.5',
  title: 'Refactoring safely',
  idea: 'Pin what the code does today with tests, then change its structure in small steps that keep every test green, and change behavior only as a separate step.',
  minutes: 13,
  prerequisites: ['java-workspace', 'small-methods', 'code-smells'],
  outcomes: [
    'Write characterization tests that pin what legacy code does today, odd results included.',
    'Refactor in small, mostly automated steps, running the tests after each and undoing on red.',
    'Keep refactoring apart from behavior changes, and explain that discipline in an interview.',
  ],
  analogy: {
    title: 'One room at a time',
    body: 'When you renovate the house you live in, you do one room at a time. While the kitchen is torn up, you still sleep in the bedroom and shower in the bathroom, and every night the house is still a home.\n\nRefactoring safely works the same way. Each small step leaves the code working, with the tests as proof, so you can stop after any step and still ship.',
  },
  pain: {
    story:
      "Daily Grind's `Till.total` is the oldest code in the café: one loop of one-letter names and bare numbers, with no tests. Years ago, someone pasted its pricing into `PhoneOrders` for the phone-order screen. It works, as far as anyone knows.",
    code: unitFiles(`${U}/pain`, { order: ['Till.java', 'PhoneOrders.java', 'Main.java'] }),
    changeRequest: '"Oat milk goes up to 70 cents, at the counter and on the phone."',
    hurts: [
      'There are no tests, so the only way to learn what an edit broke is a customer complaining about a price.',
      'The pricing is pasted into `PhoneOrders`, so the change must be made twice, and the two copies can drift apart.',
      'Run the code: a chai, which is not on the menu, costs 324 cents. Bug or rule? Without tests, nobody knows what has to stay the same.',
    ],
  },
  steps: [
    {
      title: 'Pin down what it does today',
      md: 'Before you change anything, write [[characterization test|characterization tests]]: tests that record what the code does now, not what it should do. Assert a value you know is wrong, run the test, and copy the real answer from the failure message. Even the chai price gets a test, because a [[refactoring]] must not change it, however odd it looks.',
      diagram: { kind: 'sequence', spec: pinSequence, caption: 'Let the failure message tell you what the code really returns, then pin it.', title: 'Sequence of writing a characterization test' },
    },
    {
      title: 'Take one small step at a time',
      md: 'Now change the structure in steps so small that each one is obviously safe: rename one variable, extract one method. Run the tests after every step. Green means commit and take the next step; red means undo, not debug, because the step was tiny and redoing it costs a minute.',
      diagram: { kind: 'state', spec: loopMachine, caption: 'Fire the events: a change is only ever one step away from green.', title: 'The refactoring loop' },
    },
    {
      title: 'Let the IDE make the moves',
      md: 'Your [[ide|integrated development environment (IDE)]] performs the common moves for you: Rename, Extract Method, Extract Constant, Inline and Move. An [[automated refactoring]] updates every use at once and checks names as it goes, so it cannot slip in a typo. Click through the versions: each is a single kind of move, and the same five tests passed on all four.',
      diagram: { kind: 'visualizer', id: 'dependency-graph', preset: refactoringStepsPreset, caption: 'Four versions of the till, each one refactoring away from the last.' },
      callout: {
        tone: 'javaNote',
        md: 'In IntelliJ IDEA on Windows and Linux, Rename is Shift+F6 and Extract Method is Ctrl+Alt+M; Eclipse uses Alt+Shift+R and Alt+Shift+M. Both also list them under a Refactor menu.',
      },
    },
    {
      title: 'Check the structure you end with',
      md: 'After four green steps, the pricing lives in one class, with names that explain each number, and both screens [[delegation|delegate]] to it. The public methods, `Till.total` and `PhoneOrders.quote`, kept their exact signatures, which is why not one line of the tests changed. If a step needs a test edit, it changed behavior or a public method, so it was not a pure refactoring.',
      diagram: {
        kind: 'umlCode',
        diagram: pricingDiagram,
        files: unitFiles(`${U}/after`, { only: ['Pricing.java', 'Till.java', 'PhoneOrders.java'] }),
        caption: 'Click a class to open its code; point at an arrow to find the field behind it.',
        title: 'Pricing and the two screens that use it',
      },
    },
    {
      title: 'Change behavior on its own',
      md: 'Kent Beck calls this wearing two hats: while refactoring you never change behavior, and while changing behavior you do not restructure. Now the oat milk price is one constant in `Pricing`, plus the test that pinned the old price. In his words: "make the change easy, then make the easy change."',
      diagram: { kind: 'decision', title: 'Is this edit safe to make now?', tree: safeTree, caption: 'Answer each question; the path ends in what to do next and why.' },
    },
  ],
  example: {
    intro: 'The finished refactoring: `Pricing` with named rules, a `Till` and a `PhoneOrders` that delegate to it, the characterization tests that guarded every step, and a driver. Run it, and the output matches the legacy code line for line. Turn on line notes for the reasoning.',
    files: unitFiles(`${U}/example`, { order: ORDER }),
    mainClass: 'dailygrind.counter.Main',
    lineNotes: {
      'dailygrind/counter/Pricing.java:9': 'Each bare number from the old loop got a name. The oat milk change will touch only this line.',
      'dailygrind/counter/Pricing.java:10': 'The odd rule survived, and now its name admits it. Fixing it is a separate, deliberate change.',
      'dailygrind/counter/Pricing.java:20': 'The old loop, now readable as one sentence: price each drink, apply the discount, add tax.',
      'dailygrind/counter/Pricing.java:35': 'subtotal * 10 / 100 rounds exactly like the old subtotal / 10. The characterization tests confirmed it.',
      'dailygrind/counter/Till.java:7': 'Created here, so every caller that writes new Till() still works. Injecting it would change the constructor, which is a separate step.',
      'dailygrind/counter/Till.java:9': 'The public method kept its exact signature, so no caller and no test had to change.',
      'dailygrind/counter/PhoneOrders.java:10': 'The pasted copy is gone. The phone screen asks the same Pricing as the till.',
      'dailygrind/counter/TillCharacterizationTest.java:24': 'A pinned rounding result: 945 cents plus 8% tax is 1020, rounded down.',
      'dailygrind/counter/TillCharacterizationTest.java:36': 'This pins what the till does, not what it should do. Whether a chai should cost 300 cents is a question for later.',
      'dailygrind/counter/TillCharacterizationTest.java:42': 'Pinning both screens is what made deleting the pasted copy safe.',
    },
    output: unitOutput(`${U}/example`),
  },
  beforeAfter: {
    intro: 'Here is the till both ways, each guarded by the same characterization tests: the legacy loop with its pasted copy, and the refactored `Pricing`. Then the oat milk change lands on each.',
    changeRequest: '"Oat milk goes up to 70 cents, at the counter and on the phone."',
    before,
    beforeChanged,
    after,
    afterChanged,
    filesTouched: { before: countTouched(before, beforeChanged), after: countTouched(after, afterChanged) },
    summary:
      'Before, the new price edits `Till`, `PhoneOrders` and the test, and missing either copy would quietly charge two prices. After, it edits one constant in `Pricing`, plus the test; the till and the phone screen pick it up for free.',
  },
  exerciseId: 'refactoring-safely-legacy-payroll',
  visualizerIds: ['dependency-graph'],
  tryIt:
    "Daily Grind's payroll has the same problem: a dense loop of bare numbers in `Payroll`, pasted into `Payslip`. Characterization tests already pin what both pay today, so extract `PayRules` in small steps and keep every test green. Design checks confirm the final structure, and the graph replays this lesson's four steps.",
  whenToUse: {
    useWhen: [
      'Just before a change lands in code that is hard to change: make the change easy first.',
      'When legacy code has no tests: pin it with characterization tests before you touch it.',
      'When you meet duplicated or tangled code in a place you are editing anyway.',
    ],
    avoidWhen: [
      'Code that works, rarely changes, and that nobody needs to edit.',
      'While the tests are red: get back to green before you restructure anything.',
      'An emergency fix: make the smallest change that is safe now, and schedule the cleanup.',
    ],
    costs: [
      'Time spent writing characterization tests before any visible progress.',
      'Characterization tests pin bugs too, so fixing one later means updating its test on purpose.',
      'Small steps feel slow, although they are usually faster than debugging one big step.',
    ],
    alternatives: [
      'Make the minimal change now and record the cleanup as follow-up work.',
      'For a large rewrite, the strangler fig approach: build the new code beside the old and move callers over one at a time.',
      'Approval-testing libraries, such as ApprovalTests, record a whole output as a [[characterization test|golden master]] in one go.',
    ],
  },
  inTheJdk: [
    {
      api: '`@Deprecated(forRemoval = true)`',
      explanation: 'The Java Development Kit (JDK) changes itself in small, safe steps: a method is marked deprecated, kept for several releases, then removed. `Object.finalize()` was deprecated in Java 9 and marked for removal in Java 18.',
    },
    {
      api: '`Date.toInstant()` and `Date.from(Instant)`',
      explanation: 'Java 8 added `java.time` beside the old `java.util.Date` instead of changing it, plus these two bridges, so programs can move to the new classes one caller at a time.',
    },
    {
      api: "JUnit's `assertEquals`",
      explanation: 'Not part of the JDK, but the tool behind every characterization test here. Its failure message, `expected: <0> but was: <324>`, is how you read what legacy code really returns.',
    },
  ],
  interview: {
    whenToMention:
      'When the interviewer adds a requirement to code you already wrote, or asks how you would change old code safely. Say that you would pin the current behavior with tests first, then restructure in small steps, and only then make the change.',
    sayItLikeThis: [
      'Before I touch this, I’d pin its current behavior with a few characterization tests, odd cases included.',
      'I’ll refactor first, in small steps with the tests green after each one, and change the behavior as a separate step.',
      'The pricing is pasted in two places, so I’ll extract it into one class before I change the oat milk price.',
    ],
    followUps: [
      {
        q: 'What is a characterization test, and how is it different from a normal unit test?',
        a: 'It records what the code does today, not what it should do, and you often get its expected value by running the code. A normal unit test is written from the requirements, so when it fails, the code is wrong. When a characterization test fails, the code changed.',
      },
      {
        q: 'The characterization tests reveal what looks like a bug. Do you fix it during the refactoring?',
        a: 'No. I keep the behavior, finish the refactoring, then raise the bug and fix it as its own change, with a test that states the new behavior. Mixing the two makes every failure ambiguous, and some caller may depend on the odd behavior.',
      },
      {
        q: 'How do you refactor code that is too tangled to test?',
        a: 'I make the smallest safe change that lets a test reach it, ideally an automated refactoring such as Extract Method or Extract Interface. Michael Feathers calls the result a seam: a place where a test can change what the code does without editing it there. Then I pin the behavior and carry on in small steps.',
      },
    ],
    redFlags: [
      '"I’d just rewrite it from scratch" for working code that has no tests.',
      'Changing behavior and structure in the same commit.',
      'Updating test expectations during a refactoring to turn the bar green.',
      'Refactoring while the tests are red, or without running them between steps.',
    ],
  },
  mistakes: [
    'Fixing a bug in the middle of a refactoring. Note it, finish the refactoring, then fix it as its own change with its own test.',
    'Writing characterization tests from what the code should do. If the test fails against the old code, it is not pinning today’s behavior.',
    'Taking big steps, so a red bar could be any one of twenty edits. Undo and take a smaller step.',
    'Editing a test to make a refactoring pass. A refactoring that needs a test change has changed behavior or a public method.',
    'Renaming with find-and-replace, which also changes unrelated words that happen to match. The IDE’s Rename changes exactly the declaration and its uses.',
  ],
  quiz: [
    {
      kind: 'predictOutput',
      id: 'rsf-q1',
      prompt: 'A teammate “tidies” the member discount from `cents - cents / 10` to `cents * 9 / 10`. What does this print?',
      snippetId: 'refactoring-safely-rounding',
      distractors: ['1000: 900 900 same\n945: 851 851 same', '1000: 900 900 same\n945: 850 850 same', '1000: 900 900 same\n945: 850 851 CHANGED'],
      distractorWhy: [
        'The two formulas drop a remainder at different moments: `cents / 10` rounds the discount down, while `cents * 9 / 10` rounds the total down.',
        'The legacy formula keeps 945 - 94 = 851. Only the tidied one gives 850.',
        'The legacy result is printed first: 851 from the old formula, then 850 from the new one.',
      ],
      why: 'For 1000 cents both give 900, but for 945 the old code keeps 851 and the new one 850. Only a characterization test with an amount that does not divide by 10 catches this one-cent change.',
    },
    {
      kind: 'single',
      id: 'rsf-q2',
      prompt: 'What does a characterization test assert?',
      options: [
        { text: 'What the code does today, even where that looks wrong', correct: true, why: 'It pins current behavior, so any refactoring that changes it, even by a cent, turns the test red.' },
        { text: 'What the requirements say the code should do', correct: false, why: 'That is an ordinary unit test. Against legacy code it may fail before you change anything, so it cannot guard a refactoring.' },
        { text: 'Only that the code runs without throwing', correct: false, why: 'That catches crashes but not wrong answers, so a refactoring could change every price and still pass.' },
        { text: 'How the code is structured inside', correct: false, why: 'Structure is exactly what a refactoring changes. Pin behavior, not internals, or the tests will block every step.' },
      ],
    },
    {
      kind: 'single',
      id: 'rsf-q3',
      prompt: 'You extract a method, run the tests, and one turns red. What do you do?',
      options: [
        { text: 'Undo the step, then redo it as a smaller step', correct: true, why: 'The step was tiny, so redoing it costs less than debugging, and the code is green again at once.' },
        { text: 'Debug forward until the tests pass again', correct: false, why: 'It can work, but while you dig, the code stays broken and new edits pile on top. Undo is faster and safer.' },
        { text: 'Update the expected value in the test to the new result', correct: false, why: 'That hides the change the test just caught. A refactoring must not change behavior.' },
        { text: 'Carry on, and fix all the failures at the end', correct: false, why: 'Later failures will mix with this one, and you will not know which step caused which.' },
      ],
    },
    {
      kind: 'multi',
      id: 'rsf-q4',
      prompt: 'Which of these edits are refactorings, changing structure but not behavior?',
      options: [
        { text: 'Renaming `t` to `subtotal`', correct: true, why: 'The name changes and the behavior does not. An automated Rename does it safely.' },
        { text: 'Extracting the price lookup into `priceOf(String drink)`', correct: true, why: 'The same code runs, now behind a name.' },
        { text: 'Moving the pricing methods into a new `Pricing` class that `Till` calls', correct: true, why: 'Every caller gets the same answers; only where the code lives has changed.' },
        { text: 'Making tax round to the nearest cent instead of down', correct: false, why: 'Some totals change by a cent. That is a behavior change, even if it is a fix.' },
        { text: 'Charging 70 cents for oat milk', correct: false, why: 'That is the change request itself: new behavior, made after the refactoring.' },
      ],
    },
    {
      kind: 'order',
      id: 'rsf-q5',
      prompt: 'Put the lesson’s steps in a safe order.',
      items: [
        'Write characterization tests for both screens',
        'Extract methods and name the numbers inside Till',
        'Move the pricing methods into a new Pricing class',
        'Point PhoneOrders at Pricing and delete its copy',
        'Raise the oat milk price to 70 cents',
      ],
      why: 'Tests come first, so every step can be checked. The structure then changes in small moves, each one green, and the behavior change comes last, as its own step.',
    },
    {
      kind: 'spotLines',
      id: 'rsf-q6',
      prompt: 'In the legacy `Till`, click the line that looks like a bug but that the refactoring must keep.',
      file: unitFile(`${U}/pain`, 'Till.java'),
      answerLines: [18],
      why: {
        18: 'Any drink the till does not know costs 300 cents. It may be a bug, but changing it is a behavior change, so the refactoring keeps it and a test pins it.',
      },
    },
  ],
  takeaways: [
    'Before you change legacy code, pin what it does today with characterization tests, odd results included.',
    'Refactor in steps small enough to be obviously safe, with the tests green after each one; red means undo.',
    'Keep refactoring and behavior changes apart: make the change easy, then make the easy change.',
  ],
  deeper: [
    {
      title: 'golden masters for big outputs',
      blocks: [
        {
          kind: 'prose',
          md: 'When code produces a large output, such as a receipt or a report, one test can capture the whole thing as a [[characterization test|golden master]] and compare every later run with it. Approval-testing libraries such as ApprovalTests store the approved output in a file and show a diff when it changes. Feed it varied inputs, because a golden master pins only the paths those inputs reach.',
        },
      ],
    },
    {
      title: 'big refactorings: the Mikado Method and the strangler fig',
      blocks: [
        {
          kind: 'prose',
          md: 'Some refactorings take days. The Mikado Method tries the goal, notes what breaks, undoes the attempt, and fixes those prerequisites first, so the code stays green throughout. The strangler fig approach, named by Martin Fowler, grows new code beside the old and moves callers across one at a time until the old code can be deleted.',
        },
      ],
    },
    {
      title: 'thread safety',
      blocks: [
        {
          kind: 'prose',
          md: 'Characterization tests rarely catch races, so take care when a refactoring moves code across a lock. If `Till.total` were `synchronized`, moving its body into `Pricing` would leave the lock behind on `Till`. That is harmless here, because `Pricing` has no mutable state, but with shared fields the lock has to move with the code.',
        },
      ],
    },
    {
      title: 'modern Java: text blocks for expected output',
      blocks: [
        {
          kind: 'prose',
          md: 'A text block, standard since Java 15, keeps a multi-line expected output readable inside a test: three double quotes open and close it, and the lines in between stay as written. Before Java 15 you would join the lines with `+` and `"\\n"`. The tests here also use `List.of` from Java 9; the classic form is `Arrays.asList("LATTE", "ESPRESSO")`, which returns a fixed-size list rather than an unmodifiable one.',
        },
      ],
    },
  ],
  flashcards: [
    { front: 'What is a refactoring?', back: 'A change to the structure of code that keeps its behavior the same, so the code is easier to understand and change.' },
    { front: 'What is a characterization test?', back: 'A test that pins what code does today, odd results included, so a refactoring cannot change it unnoticed.' },
    { front: 'How do you find the expected value for a characterization test?', back: 'Assert a value you know is wrong, run the test, and copy the real value from the failure message.' },
    { front: 'The tests turn red after a small step. What now?', back: 'Undo the step and take a smaller one, instead of debugging forward.' },
    { front: 'Why use the IDE to rename or extract a method?', back: 'An automated refactoring updates every use at once and checks names, so it cannot slip in a typo.' },
    { front: 'What are the two hats?', back: 'Kent Beck’s rule: while refactoring, never change behavior; while changing behavior, do not restructure.' },
    { front: 'What is legacy code, in Michael Feathers’ words?', back: 'Code without tests.' },
  ],
  glossaryTerms: [
    'refactoring',
    'characterization-test',
    'legacy-code',
    'automated-refactoring',
    'regression',
    'seam',
    'ide',
    'unit-test',
    'test-case',
    'assertion',
    'junit',
    'code-smell',
    'delegation',
  ],
  related: ['code-smells', 'small-methods', 'testing-design', 'dry-kiss-yagni', 'naming', 'replace-conditionals'],
};

export default refactoringSafelyLesson;
