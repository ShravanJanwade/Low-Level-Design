import type { DecisionNode, SequenceSpec, StandardLesson, StateSpec, UmlDiagram } from '../types';
import { countTouched, unitFile, unitFiles, unitOutput } from '../java';

const U = 'lessons/lesson-4-6-testing-design';

/** Step 1: one JUnit run of CheckoutTest.paid(), part by part. */
const testRunSequence: SequenceSpec = {
  participants: [
    { id: 'junit', label: 'JUnit' },
    { id: 'test', label: 'test: CheckoutTest' },
    { id: 'fake', label: 'gateway: FakeGateway' },
    { id: 'checkout', label: 'checkout: Checkout' },
  ],
  messages: [
    { from: 'junit', to: 'test', label: 'new CheckoutTest()', kind: 'create', caption: 'JUnit creates a fresh test object for every test method, so no test can see what another left behind.' },
    { from: 'test', to: 'fake', label: 'new FakeGateway()', kind: 'create', caption: 'Arrange: the field initializers build a fake gateway...' },
    { from: 'test', to: 'checkout', label: 'new Checkout(gateway)', kind: 'create', caption: '...and the Checkout under test, handed the fake through its constructor.' },
    { from: 'junit', to: 'test', label: 'paid()', kind: 'sync', caption: 'JUnit runs one method marked @Test.' },
    { from: 'test', to: 'checkout', label: 'pay(450)', kind: 'sync', caption: 'Act: one call to the behavior being tested.' },
    { from: 'checkout', to: 'fake', label: 'charge(450)', kind: 'sync', caption: 'Checkout talks to the PaymentGateway interface. It cannot tell the fake from a real terminal.' },
    { from: 'fake', to: 'checkout', label: '"FAKE-1"', kind: 'return', caption: 'The fake records the charge and returns a reference: no card, no network.' },
    { from: 'checkout', to: 'test', label: '"PAID 450 (FAKE-1)"', kind: 'return', caption: 'Assert: the test compares the receipt with what it expects, and checks the charges the fake recorded.' },
    { from: 'test', to: 'junit', label: 'passed', kind: 'return', caption: 'Every assertion held. A failed one would stop the test and report the expected and actual values.' },
  ],
};

/** Step 2: the pain. Checkout builds its own terminal, so its tests cannot avoid it. */
const terminalDiagram: UmlDiagram = {
  classes: [
    {
      id: 'test',
      name: 'CheckoutTest',
      kind: 'class',
      x: 2,
      y: 2,
      fields: [],
      methods: [
        { visibility: '~', name: 'paid', params: '', returns: 'void' },
        { visibility: '~', name: 'declined', params: '', returns: 'void' },
      ],
    },
    {
      id: 'checkout',
      name: 'Checkout',
      kind: 'class',
      x: 2,
      y: 20,
      fields: [{ visibility: '-', name: 'terminal', type: 'CardTerminal', isFinal: true }],
      methods: [{ visibility: '+', name: 'pay', params: 'totalCents: long', returns: 'String' }],
    },
    {
      id: 'terminal',
      name: 'CardTerminal',
      kind: 'class',
      x: 54,
      y: 20,
      fields: [{ visibility: '-', name: 'LIMIT_CENTS', type: 'long', isStatic: true, isFinal: true }],
      methods: [{ visibility: '+', name: 'charge', params: 'cents: long', returns: 'String' }],
    },
  ],
  relations: [
    { id: 'r-test', from: 'test', to: 'checkout', kind: 'dependency', label: 'new Checkout()' },
    { id: 'r-terminal', from: 'checkout', to: 'terminal', kind: 'composition', label: 'creates its own', toMultiplicity: '1' },
  ],
};

/** Step 3: the testable design. Checkout depends on an interface that a fake can fill. */
const gatewayDiagram: UmlDiagram = {
  classes: [
    {
      id: 'test',
      name: 'CheckoutTest',
      kind: 'class',
      x: 2,
      y: 2,
      fields: [
        { visibility: '-', name: 'gateway', type: 'FakeGateway', isFinal: true },
        { visibility: '-', name: 'checkout', type: 'Checkout', isFinal: true },
      ],
      methods: [],
    },
    {
      id: 'checkout',
      name: 'Checkout',
      kind: 'class',
      x: 44,
      y: 2,
      fields: [{ visibility: '-', name: 'gateway', type: 'PaymentGateway', isFinal: true }],
      methods: [{ visibility: '+', name: 'pay', params: 'totalCents: long', returns: 'String' }],
    },
    {
      id: 'gateway',
      name: 'PaymentGateway',
      kind: 'interface',
      x: 44,
      y: 20,
      fields: [],
      methods: [
        { visibility: '+', name: 'charge', params: 'cents: long', returns: 'String', isAbstract: true },
        { visibility: '+', name: 'refund', params: 'reference: String, cents: long', returns: 'void', isAbstract: true },
      ],
    },
    {
      id: 'fake',
      name: 'FakeGateway',
      kind: 'class',
      x: 2,
      y: 40,
      fields: [],
      methods: [
        { visibility: '+', name: 'declineNextCharge', params: '', returns: 'void' },
        { visibility: '+', name: 'charges', params: '', returns: 'List<Long>' },
      ],
    },
    {
      id: 'real',
      name: 'CardTerminalGateway',
      kind: 'class',
      x: 64,
      y: 40,
      fields: [{ visibility: '-', name: 'terminal', type: 'CardTerminal', isFinal: true }],
      methods: [],
    },
  ],
  relations: [
    { id: 'r-test-checkout', from: 'test', to: 'checkout', kind: 'association', navigable: true, label: 'checkout', toMultiplicity: '1', field: 'checkout' },
    { id: 'r-test-fake', from: 'test', to: 'fake', kind: 'association', navigable: true, label: 'gateway', toMultiplicity: '1', field: 'gateway' },
    { id: 'r-checkout-gateway', from: 'checkout', to: 'gateway', kind: 'association', navigable: true, label: 'gateway', toMultiplicity: '1', field: 'gateway' },
    { id: 'r-fake', from: 'fake', to: 'gateway', kind: 'realization' },
    { id: 'r-real', from: 'real', to: 'gateway', kind: 'realization' },
  ],
};

/** Step 4: which kind of stand-in a test needs. */
const doubleTree: DecisionNode = {
  id: 'real',
  question: 'Is the real collaborator fast and predictable?',
  options: [
    {
      label: 'Yes',
      next: {
        id: 'use-real',
        recommendation: 'Use the real object',
        reason: 'A value object or a pure calculation, such as a pricing class, needs no double. Real objects make the most honest tests.',
      },
    },
    {
      label: 'No',
      next: {
        id: 'need',
        question: 'What does the test need from it?',
        options: [
          {
            label: 'Just answers',
            next: { id: 'stub', recommendation: 'A stub', reason: 'Return canned answers, such as a fixed payment reference, so the code under test can run.' },
          },
          {
            label: 'Working behavior',
            next: {
              id: 'fake',
              recommendation: 'A fake',
              reason: 'A small working version, such as an in-memory gateway that records charges and declines on command. Check the results and its state afterwards.',
            },
          },
          {
            label: 'Proof of a call',
            next: {
              id: 'mock',
              recommendation: 'A mock',
              reason: 'When the call itself is the outcome, such as emailing a receipt, verify that it happened. Verify only the calls that matter.',
            },
          },
        ],
      },
    },
  ],
};

/** Step 5: mutation testing. A planted bug is either caught by a test or shows a missing one. */
const mutantMachine: StateSpec = {
  states: [
    { id: 'planted', label: 'Bug planted', x: 6, y: 6, description: 'One small, deliberate bug in otherwise correct code, such as a missing free hour.' },
    { id: 'missed', label: 'Bug missed', x: 50, y: 6, description: 'Every test still passes, so no test checks the behavior the bug broke.' },
  ],
  initial: 'planted',
  initialAt: { x: 1.5, y: 8.5 },
  transitions: [{ id: 't-missed', from: 'planted', to: 'missed', event: 'all tests pass' }],
  finals: [
    { id: 'caught', from: 'planted', event: 'a test fails', x: 14, y: 20 },
    { id: 'caught-later', from: 'missed', event: 'add a test that fails', x: 58, y: 20 },
  ],
  events: ['a test fails', 'all tests pass', 'add a test that fails'],
  rejections: {
    'planted:add a test that fails': 'Run the tests you already have first. They may catch this bug on their own.',
    'missed:a test fails': 'Not this time: every test passed against this bug. Add a test that fails on it.',
    'missed:all tests pass': 'They already did, and that is the problem. Write a test for the behavior the bug broke.',
  },
};

const ORDER = [
  'PaymentGateway.java',
  'PaymentDeclinedException.java',
  'Checkout.java',
  'RefundDesk.java',
  'CardTerminal.java',
  'CardTerminalGateway.java',
  'PayFastClient.java',
  'PayFastGateway.java',
  'FakeGateway.java',
  'CafeApp.java',
  'CheckoutTest.java',
  'RefundDeskTest.java',
  'PayFastGatewayTest.java',
  'Main.java',
];

const before = unitFiles(`${U}/before`, { order: ORDER });
const beforeChanged = unitFiles(`${U}/before-changed`, { order: ORDER });
const after = unitFiles(`${U}/after`, { order: ORDER });
const afterChanged = unitFiles(`${U}/after-changed`, { order: ORDER });

export const testingDesignLesson: StandardLesson = {
  id: 'testing-design',
  module: 'm4',
  order: 6,
  number: '4.6',
  title: 'Testing your design',
  idea: 'Write small JUnit tests that arrange, act and assert one behavior each, and design your classes so a test can swap a slow or risky collaborator for a fake through an interface.',
  minutes: 14,
  prerequisites: ['java-workspace', 'abstract-vs-interface', 'dependency-injection'],
  outcomes: [
    'Write JUnit tests that follow arrange, act, assert, with names that state the behavior they check.',
    'Design a class so tests can replace its collaborators through an interface, and choose between a stub, a fake and a mock.',
    'Judge a test suite by whether it catches planted bugs, and explain that in an interview.',
  ],
  analogy: {
    title: 'Crash-test before anyone drives',
    body: 'Carmakers crash-test a new car before anyone drives it: they drive it into a wall on purpose, with sensors in the seats, so the failures happen in the lab instead of on the road. Each test checks one thing, such as the airbag or the seat belt, and a dummy, not a person, takes the hit.\n\nUnit tests crash your design in the lab. Each one checks a single behavior, and a fake stands in for the expensive parts, the way the dummy stands in for a driver.',
  },
  pain: {
    story:
      "Daily Grind's `Checkout` takes card payments through the terminal by the till, and it creates that terminal itself. It works, but testing it means running the real terminal: every test charges a card, and a decline can only be forced by charging more than $500.",
    code: unitFiles(`${U}/pain`, { order: ['Checkout.java', 'CardTerminal.java', 'PaymentDeclinedException.java', 'Main.java'] }),
    changeRequest: '"Move card payments to PayFast, our new provider."',
    hurts: [
      'Every test of `Checkout` goes through the real terminal: in the café, a real card and real money, and a network that can be slow or down.',
      'A test can force a decline only by charging more than the terminal’s $500 limit, so the tests depend on a detail of a class they are not testing.',
      'Switching to PayFast will break every test that knows the terminal’s limit or its `T-` references, though `Checkout`’s own logic does not change.',
    ],
  },
  steps: [
    {
      title: 'Arrange, act, assert',
      md: "A [[JUnit]] test is a method marked `@Test` that follows [[arrange, act, assert]]: build the objects, make one call, then check the result with `assertEquals` or `assertThrows`. JUnit creates a fresh test object for every test method, so no test can see another one's leftovers. Step through one run of `CheckoutTest`, which hands `Checkout` a fake gateway instead of a card terminal.",
      diagram: { kind: 'sequence', spec: testRunSequence, caption: 'One test, three parts: arrange in the fields, act with one call, assert on the result.', title: 'Sequence of one JUnit test run' },
      callout: {
        tone: 'intuition',
        md: 'Name each test for the behavior it pins, such as `@DisplayName("a declined card asks for another card")`. When it fails, the report reads like a sentence about what broke, while `test2()` tells you nothing.',
      },
    },
    {
      title: 'When the test needs the real terminal',
      md: "In the pain code, `Checkout` builds its own `CardTerminal`, so every test of `Checkout` drags the terminal in too. There is no [[seam]]: no place where a test can put something else in the terminal's way. That is why the only way to test a decline is to charge more than the terminal's $500 limit.",
      diagram: { kind: 'uml', diagram: terminalDiagram, caption: 'Checkout creates its own terminal, so its tests cannot avoid it.', title: 'A checkout welded to its terminal' },
    },
    {
      title: 'Test through an interface',
      md: 'Give the collaborator an [[interface]], `PaymentGateway`, and pass it in through the constructor, which is [[constructor injection]]. The till hands `Checkout` a `CardTerminalGateway`; the test hands it a `FakeGateway`, a [[test double]] that declines on command and records every charge. `Checkout` cannot tell them apart, and that is exactly what makes it testable.',
      diagram: {
        kind: 'umlCode',
        diagram: gatewayDiagram,
        files: unitFiles(`${U}/example`, { only: ['Checkout.java', 'PaymentGateway.java', 'FakeGateway.java', 'CardTerminalGateway.java', 'CheckoutTest.java'] }),
        caption: 'Click a class to open its code; point at an arrow to find the field behind it.',
        title: 'Checkout, its gateway and the fake its tests use',
      },
    },
    {
      title: 'Fakes, stubs and mocks',
      md: 'A [[stub]] only returns canned answers, a fake is a small working version you check by its results, and a [[mock]] fails the test unless the calls it expects arrive. Prefer real objects where they are fast, and fakes for the slow edges. Mocks tie a test to how the code works rather than what it does, so save them for calls that are the outcome, such as sending a receipt email.',
      diagram: { kind: 'decision', title: 'Which stand-in does this test need?', tree: doubleTree, caption: 'Answer each question; the path ends in a kind of test double and the reason for it.' },
      callout: {
        tone: 'javaNote',
        md: '[[Mockito]] builds mocks and stubs for you: `PaymentGateway gateway = mock(PaymentGateway.class);` makes one, `when(gateway.charge(450)).thenReturn("M-1");` stubs an answer, and `verify(gateway).charge(450);` checks the call. It saves writing small fakes by hand, but tests that verify every call break on harmless refactorings. Mockito is not on this workspace’s classpath, so the exercises use hand-written doubles.',
      },
    },
    {
      title: 'Crash-test your tests',
      md: 'How do you know the tests would catch a bug? Plant one on purpose and run them: if a test fails, the bug was caught, and if all pass, some behavior has no test. This is [[mutation testing]], and the hidden checks in this lesson’s exercise work exactly this way.',
      diagram: { kind: 'state', spec: mutantMachine, caption: 'Fire the events: every planted bug should end in a failing test.', title: 'The life of a planted bug' },
    },
  ],
  example: {
    intro: 'The testable checkout: the `PaymentGateway` interface, a `Checkout` that receives one, the real terminal behind an adapter, a fake for tests, the tests themselves, and a driver that uses both gateways. Turn on line notes for the reasoning.',
    files: unitFiles(`${U}/example`, { order: ORDER }),
    mainClass: 'dailygrind.checkout.Main',
    lineNotes: {
      'dailygrind/checkout/PaymentGateway.java:6': 'The one question Checkout needs answered. Anything that can charge a card can stand behind it.',
      'dailygrind/checkout/Checkout.java:9': 'Constructor injection: the caller decides which gateway. This is the seam a test uses.',
      'dailygrind/checkout/Checkout.java:18': 'Checkout talks to the interface only. Whether a real card is charged is decided outside this class.',
      'dailygrind/checkout/CardTerminalGateway.java:4': 'The real gateway: a thin adapter around the terminal, with no logic of its own to test.',
      'dailygrind/checkout/FakeGateway.java:12': 'A decline on demand: the case that was impossible to cause with the real terminal.',
      'dailygrind/checkout/FakeGateway.java:22': 'The fake records each charge, so a test can check what Checkout asked for.',
      'dailygrind/checkout/FakeGateway.java:32': 'A copy, so a test cannot change the fake’s record by accident.',
      'dailygrind/checkout/CheckoutTest.java:12': 'Shared arrange: JUnit builds a new test object, and so a new fake, for every test method.',
      'dailygrind/checkout/CheckoutTest.java:16': 'The name states the behavior. When this test fails, the report says what broke.',
      'dailygrind/checkout/CheckoutTest.java:18': 'Act: one call to the behavior under test.',
      'dailygrind/checkout/CheckoutTest.java:20': 'Assert: the receipt shows the fake’s reference, which proves the gateway was used.',
      'dailygrind/checkout/CheckoutTest.java:27': 'The unusual case takes one line to arrange, with no $500 charge.',
      'dailygrind/checkout/Main.java:6': 'Production wiring: the real terminal.',
      'dailygrind/checkout/Main.java:11': 'The same Checkout class with a fake. It cannot tell the difference.',
    },
    output: unitOutput(`${U}/example`),
  },
  beforeAfter: {
    intro: 'Here is the checkout both ways, with a refund desk and the tests for both: one where each class builds its own terminal, and one where everything talks to `PaymentGateway`. Then the café moves to PayFast.',
    changeRequest: '"Move card payments to PayFast, our new provider."',
    before,
    beforeChanged,
    after,
    afterChanged,
    filesTouched: { before: countTouched(before, beforeChanged), after: countTouched(after, afterChanged) },
    summary:
      'PayFast’s client library arrives in both versions. Before, `Checkout`, `RefundDesk` and both of their tests must change too, because each test knew the terminal’s limit and its references. After, the only other new file is `PayFastGateway` with its own test, and one line of `CafeApp` changes; the checkout and refund tests keep using the fake and never notice.',
  },
  exerciseId: 'testing-design-parking-fees',
  visualizerIds: [],
  tryItBlocks: [
    {
      kind: 'quickCheck',
      question: {
        kind: 'single',
        id: 'tdz-try-1',
        prompt: 'A broken calculator charges 400 cents for exactly two hours instead of 200, and gets every other stay right. Which test catches it?',
        options: [
          { text: '"exactly two hours costs 200 cents"', correct: true, why: 'The bug lives only at the exact hour, so only a test at that boundary sees it.' },
          { text: '"61 minutes costs 200 cents"', correct: false, why: 'At 61 minutes the broken calculator also charges 200, so this test passes against it.' },
          { text: '"a 30-minute stay is free"', correct: false, why: 'Both calculators agree that short stays are free.' },
          { text: '"8 hours costs 1,000 cents"', correct: false, why: 'Both calculators hit the 1,000-cent cap long before 8 hours.' },
        ],
      },
    },
  ],
  tryIt:
    "Daily Grind's customer car park charges by the stay, and its fee calculator has no tests yet. Write them in `ParkingFeeCalculatorTest`, one behavior per test, getting the calculator from `ParkingFees.calculator()`. Hidden checks then crash-test your tests: they run them against five broken calculators, and each broken one must make at least one of your tests fail.",
  whenToUse: {
    useWhen: [
      'A collaborator is slow, costs money, or is unpredictable: a card terminal, a network call, the clock.',
      'You need a case that is hard to cause for real, such as a declined card or a full disk.',
      'You want each class tested on its own, so a failure points at one class.',
    ],
    avoidWhen: [
      'The collaborator is a value object or a pure calculation: use the real one.',
      'A double would only repeat the implementation, so the test would check nothing real.',
      'You are verifying every internal call, which ties the test to how the code works instead of what it does.',
    ],
    costs: [
      'An interface and a constructor parameter for each collaborator you replace.',
      'Doubles can drift from the real thing, so a few tests should still run against the real implementation.',
      'Mock-heavy tests break on harmless refactorings, even when the behavior is right.',
    ],
    alternatives: [
      'Run the real collaborator in a test setup, such as an in-memory database or a payment provider’s sandbox.',
      'Contract tests: one set of tests run against both the fake and the real implementation, so the two cannot drift.',
      'Mockito, when writing a small fake by hand is more work than the test is worth.',
    ],
  },
  inTheJdk: [
    {
      api: '`java.time.Clock`',
      explanation: 'The Java Development Kit (JDK) builds a seam for time into `java.time`: `LocalDate.now(clock)` reads the clock you pass in, and `Clock.fixed(...)` gives tests a clock that never moves. Code that calls `LocalDate.now()` with no argument cannot be tested at a chosen moment.',
    },
    {
      api: '`java.util.Random(long seed)`',
      explanation: 'A `Random` built with a seed returns the same sequence on every run, so code that takes a `Random` in its constructor can be tested deterministically.',
    },
    {
      api: '`java.io.StringReader` and `StringWriter`',
      explanation: 'Code that takes a `Reader` or a `Writer` instead of opening files itself can be tested with in-memory text. These two classes are the JDK’s ready-made stand-ins for files.',
    },
  ],
  interview: {
    whenToMention:
      'When you design a class that talks to something slow or external, such as a payment provider or the clock, and whenever the interviewer asks how you would test your design. Saying "I’ll put the provider behind an interface so tests can use a fake" shows that you design for testing from the start.',
    sayItLikeThis: [
      '`Checkout` takes a `PaymentGateway` in its constructor, so the tests can hand it a fake that declines on command.',
      'Each test follows arrange, act, assert and is named for its behavior, like "a declined card asks for another card".',
      'I’d use a fake here and check the result; I’d reach for a mock only when the call itself is the outcome, like sending an email.',
    ],
    followUps: [
      {
        q: 'What is the difference between a fake and a mock?',
        a: 'A fake is a small working implementation, such as an in-memory gateway, and the test checks results or the fake’s state afterwards. A mock is programmed with the calls it expects and fails the test if they do not happen. Fakes check what the code does; mocks check how it talks to its collaborators.',
      },
      {
        q: 'Why not mock everything?',
        a: 'Tests that verify every call are tied to the implementation, so a harmless refactoring breaks them. They can also pass while the real objects fail to work together. I mock only at the boundaries I do not own and use real objects for the rest.',
      },
      {
        q: 'How do you know your tests are good enough?',
        a: 'Coverage tells you what code ran, not what was checked. Mutation testing goes further: it plants small bugs and checks that some test fails for each one. In Java, the PIT tool does this automatically.',
      },
    ],
    redFlags: [
      'Classes that create their own collaborators with `new`, so no test can replace them.',
      'Tests named `test1` and `test2`, with no hint of the behavior they check.',
      'Tests that depend on each other, or on the order they run in.',
      'Calling `LocalDateTime.now()` or a real network inside the code under test.',
    ],
  },
  mistakes: [
    'Testing several behaviors in one test, so a failure does not say which one broke.',
    'Naming tests after methods, such as `testPay`, instead of behaviors, such as "a declined card asks for another card".',
    'Writing a test without an assertion. It runs the code but checks nothing, so it passes even when the result is wrong.',
    'Mocking the class under test, or value objects, instead of the slow or external collaborators.',
    'Sharing mutable state, such as a static list, between tests, so their results depend on the order they run in.',
  ],
  quiz: [
    {
      kind: 'predictOutput',
      id: 'tdz-q1',
      prompt: 'A hand-written fake declines when told to. What does `main` print?',
      snippetId: 'testing-design-fake-gateway',
      distractors: ['paid F-1\ndeclined\npaid F-3\n[450, 300, 250]', 'paid F-1\ndeclined\ndeclined\n[450]', 'paid F-1\npaid F-2\npaid F-3\n[450, 300, 250]'],
      distractorWhy: [
        'The declined charge throws before `charges.add` runs, so 300 is never recorded and the next reference is F-2.',
        '`declineNext` goes back to false inside the first decline, so only one charge is refused.',
        '`declineNextCharge()` makes the very next charge throw, so the 300-cent payment is declined.',
      ],
      why: 'The fake refuses exactly one charge, the one right after `declineNextCharge()`, and records only the charges that went through: 450 and 250.',
    },
    {
      kind: 'single',
      id: 'tdz-q2',
      prompt: 'Which test name tells you the most when the test fails?',
      options: [
        { text: '`@DisplayName("a declined card asks for another card")`', correct: true, why: 'It states the behavior, so a failure report reads as a sentence about what broke.' },
        { text: '`void test2()`', correct: false, why: 'A number says nothing about the behavior, so every failure needs a trip into the code.' },
        { text: '`void testPay()`', correct: false, why: 'It names the method, not the behavior. Paying can succeed, fail or be declined, so which one broke?' },
        { text: '`void checkoutWorks()`', correct: false, why: 'Every test claims that. It does not say which case of working it pins.' },
      ],
    },
    {
      kind: 'order',
      id: 'tdz-q3',
      prompt: 'Put the lines of this test in arrange, act, assert order.',
      items: [
        'FakeGateway gateway = new FakeGateway();',
        'Checkout checkout = new Checkout(gateway);',
        'String receipt = checkout.pay(450);',
        'assertEquals("PAID 450 (FAKE-1)", receipt);',
      ],
      why: 'Arrange builds the fake and the object under test, act makes the one call being tested, and assert checks its result.',
    },
    {
      kind: 'single',
      id: 'tdz-q4',
      prompt: 'What is the main difference between a fake and a mock?',
      options: [
        {
          text: 'A fake is a small working version checked by results; a mock fails the test unless the calls it expects arrive',
          correct: true,
          why: 'Fakes check what the code did; mocks check how it talked to its collaborators.',
        },
        { text: 'A fake is written by hand, while a mock is always made by a library', correct: false, why: 'You can hand-write a mock or generate a fake. The difference is what the test checks, not who wrote the double.' },
        { text: 'A fake talks to the real system, while a mock does not', correct: false, why: 'Neither does. Both stand in for the real collaborator, so the test stays fast and predictable.' },
        { text: 'There is none: the words mean the same thing', correct: false, why: 'People do mix them up, but checking results and checking calls lead to very different tests.' },
      ],
    },
    {
      kind: 'multi',
      id: 'tdz-q5',
      prompt: 'Which of these make a unit test slow or unreliable?',
      options: [
        { text: 'Charging a card through the real terminal', correct: true, why: 'It needs hardware, a network and real money, and it can fail for reasons that have nothing to do with your code.' },
        { text: 'Reading `LocalDateTime.now()` inside the code under test', correct: true, why: 'The result depends on when the test runs. Pass in a `Clock` and use `Clock.fixed` in tests.' },
        { text: 'Keeping test data in a `static` list that every test adds to', correct: true, why: 'Tests then depend on which one ran first. Instance fields are rebuilt by JUnit for every test.' },
        { text: 'Handing `Checkout` a `FakeGateway`', correct: false, why: 'A fake runs in memory and does exactly what the test tells it, which is what makes the test fast and repeatable.' },
        { text: 'Building a new `Checkout` for each test', correct: false, why: 'Fresh objects keep tests independent. JUnit already does this for fields by creating a new test object per method.' },
      ],
    },
    {
      kind: 'spotLines',
      id: 'tdz-q6',
      prompt: 'In the pain code, click the line that makes `Checkout` hard to test.',
      file: unitFile(`${U}/pain`, 'Checkout.java'),
      answerLines: [5],
      why: {
        5: 'Checkout creates its own terminal, so no test can hand it anything else. Taking a PaymentGateway in the constructor opens a seam.',
      },
    },
  ],
  takeaways: [
    'A good test arranges, acts once and asserts, and its name states the behavior it pins.',
    'Design for testing: take slow or external collaborators through an interface, so a test can hand in a fake.',
    'Prefer real objects and fakes to mocks, and crash-test your tests: a planted bug should make one fail.',
  ],
  deeper: [
    {
      title: 'the test-double family',
      blocks: [
        {
          kind: 'prose',
          md: 'Gerard Meszaros named five kinds of [[test double]]: a dummy is passed but never used, a stub returns canned answers, a spy records calls, a fake is a simple working implementation, and a mock checks the calls it expects. `FakeGateway` is a fake that also records charges, so it is partly a spy. The names blur in everyday talk, but the question behind them stays useful: does this test check results, or calls?',
        },
      ],
    },
    {
      title: 'mutation testing with PIT',
      blocks: [
        {
          kind: 'prose',
          md: 'PIT, the main mutation-testing tool for Java, changes your compiled code in small ways, such as turning `<=` into `<`, and runs your tests against each change. A mutant that no test notices "survives" and points at a missing test, often at a [[boundary value]]. The exercise’s hidden checks are a hand-made version of the same idea.',
        },
      ],
    },
    {
      title: 'thread safety',
      blocks: [
        {
          kind: 'prose',
          md: 'JUnit creates a new test object for each test method, so instance fields are safe, but static fields are shared by every test. If you turn on JUnit’s parallel execution, shared fakes and static state become races. A fresh fake per test, as in `CheckoutTest`, avoids both problems.',
        },
      ],
    },
    {
      title: 'modern Java: lambdas as stubs, and the classic forms',
      blocks: [
        {
          kind: 'prose',
          md: 'When a collaborator is a [[functional interface]], a [[lambda]] is the shortest stub: if the code under test takes a `Supplier<LocalTime>`, the test can pass `() -> LocalTime.of(15, 30)`. The fake’s `List.copyOf` arrived in Java 10; before it, you would return `Collections.unmodifiableList(new ArrayList<>(charges))`.',
        },
      ],
    },
    {
      title: 'one test, many cases',
      blocks: [
        {
          kind: 'prose',
          md: 'With `@ParameterizedTest` and `@CsvSource({"30, 0", "61, 200", "121, 400"})`, one test method checks many inputs, and JUnit reports each row as its own case. It needs the junit-jupiter-params library, which this workspace includes. One `@Test` per case is still clearer when each case deserves its own name.',
        },
      ],
    },
  ],
  flashcards: [
    { front: 'What are the three parts of a unit test?', back: 'Arrange the objects, act with one call, and assert on the result.' },
    { front: 'What makes a good test name?', back: 'It states the behavior, such as "a declined card asks for another card", so a failure explains itself.' },
    { front: 'What is a test double?', back: 'Any stand-in for a real collaborator in a test, such as a stub, a fake or a mock.' },
    { front: 'Fake or mock: what is the difference?', back: 'A fake is a small working version you check by results; a mock fails the test unless the expected calls happen.' },
    { front: 'Why depend on an interface instead of the real terminal?', back: 'The interface is a seam: tests hand in a fake, production hands in the real thing, and the class cannot tell.' },
    { front: 'What does mutation testing check?', back: 'That your tests notice planted bugs: every mutant should make at least one test fail.' },
    { front: 'Why is calling LocalDate.now() inside a class hard to test?', back: 'The test cannot choose the date. Take a Clock instead, and pass Clock.fixed in tests.' },
  ],
  glossaryTerms: [
    'junit',
    'unit-test',
    'test-case',
    'assertion',
    'arrange-act-assert',
    'test-double',
    'stub',
    'mock',
    'mockito',
    'mutation-testing',
    'boundary-value',
    'seam',
    'interface',
    'constructor-injection',
    'dependency-injection',
    'regression',
  ],
  related: ['dependency-injection', 'dip', 'program-to-interface', 'refactoring-safely', 'testing-demoing', 'testing-concurrency'],
};

export default testingDesignLesson;
