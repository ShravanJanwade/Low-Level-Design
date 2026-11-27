import type { SequenceSpec, StandardLesson, UmlDiagram } from '../types';
import { countTouched, unitFiles, unitOutput } from '../java';

const U = 'lessons/lesson-1-13-sealed-pattern-matching';

/** The sealed hierarchy from the example: three records, the interface that seals them, and an enum. */
export const sealedDiagram: UmlDiagram = {
  classes: [
    {
      id: 'result',
      name: 'PaymentResult',
      kind: 'interface',
      x: 30,
      y: 2,
      fields: [],
      methods: [
        { visibility: '+', name: 'amountCents', params: '', returns: 'long', isAbstract: true },
        { visibility: '+', name: 'nextStep', params: '', returns: 'String', isAbstract: true },
      ],
    },
    {
      id: 'approved',
      name: 'Approved',
      kind: 'record',
      x: 2,
      y: 24,
      fields: [
        { visibility: '-', name: 'amountCents', type: 'long', isFinal: true },
        { visibility: '-', name: 'receiptId', type: 'String', isFinal: true },
      ],
      methods: [{ visibility: '+', name: 'nextStep', params: '', returns: 'String' }],
    },
    {
      id: 'declined',
      name: 'Declined',
      kind: 'record',
      x: 30,
      y: 24,
      fields: [
        { visibility: '-', name: 'amountCents', type: 'long', isFinal: true },
        { visibility: '-', name: 'reason', type: 'DeclineReason', isFinal: true },
      ],
      methods: [{ visibility: '+', name: 'nextStep', params: '', returns: 'String' }],
    },
    {
      id: 'pending',
      name: 'Pending',
      kind: 'record',
      x: 62,
      y: 24,
      fields: [
        { visibility: '-', name: 'amountCents', type: 'long', isFinal: true },
        { visibility: '-', name: 'reference', type: 'String', isFinal: true },
      ],
      methods: [{ visibility: '+', name: 'nextStep', params: '', returns: 'String' }],
    },
    {
      id: 'reason',
      name: 'DeclineReason',
      kind: 'enum',
      x: 30,
      y: 48,
      constants: ['INSUFFICIENT_FUNDS', 'CARD_EXPIRED', 'SUSPECTED_FRAUD'],
      fields: [{ visibility: '-', name: 'description', type: 'String', isFinal: true }],
      methods: [{ visibility: '+', name: 'description', params: '', returns: 'String' }],
    },
  ],
  relations: [
    { id: 'r-approved', from: 'approved', to: 'result', kind: 'realization' },
    { id: 'r-declined', from: 'declined', to: 'result', kind: 'realization' },
    { id: 'r-pending', from: 'pending', to: 'result', kind: 'realization' },
    { id: 'a-reason', from: 'declined', to: 'reason', kind: 'association', navigable: true, label: 'reason', toMultiplicity: '1' },
  ],
  stages: [
    { caption: 'Each outcome becomes a record that holds only its own data.', add: ['approved', 'declined', 'pending'], focus: ['approved', 'declined', 'pending'] },
    { caption: 'PaymentResult seals the set: these three records, and no others.', add: ['result', 'r-approved', 'r-declined', 'r-pending'], focus: ['result'] },
    { caption: 'Inside Declined, the reasons are an enum that a switch expression must cover completely.', add: ['reason', 'a-reason'], focus: ['reason'] },
  ],
};

/** The printer pattern-matching a Declined, then Main asking the record for its next step. */
export const printerSequence: SequenceSpec = {
  participants: [
    { id: 'main', label: 'main: Main' },
    { id: 'printer', label: 'printer: ReceiptPrinter' },
    { id: 'result', label: 'result: Declined' },
  ],
  messages: [
    { from: 'main', to: 'printer', label: 'line(result)', kind: 'sync', caption: 'Main passes the result as a PaymentResult. The printer does not know yet which outcome it holds.' },
    {
      from: 'printer',
      to: 'result',
      label: 'amountCents()',
      kind: 'sync',
      caption: 'result instanceof Approved is false. result instanceof Declined declined is true, so declined is now a Declined, with no cast.',
    },
    { from: 'result', to: 'printer', label: '520', kind: 'return', caption: 'Every outcome has an amount, because the interface declares it.' },
    { from: 'printer', to: 'result', label: 'reason()', kind: 'sync', caption: 'Only a Declined has a reason, and the pattern variable lets the printer ask for it.' },
    { from: 'result', to: 'printer', label: 'CARD_EXPIRED', kind: 'return', caption: 'The reason is an enum constant, never a null string.' },
    { from: 'printer', to: 'main', label: '"Declined $5.20: card expired"', kind: 'return', caption: 'The receipt line goes back to Main.' },
    { from: 'main', to: 'result', label: 'nextStep()', kind: 'sync', caption: 'For the next step, Main asks the result itself. Declined answers with a switch expression over its reason.' },
    {
      from: 'result',
      to: 'main',
      label: '"Ask for another card"',
      kind: 'return',
      caption: 'No instanceof needed: every record implements nextStep, and the compiler made sure this answer exists.',
    },
  ],
};

const PAY_ORDER = [
  'PaymentResult.java',
  'Approved.java',
  'Declined.java',
  'Pending.java',
  'NeedsVerification.java',
  'DeclineReason.java',
  'ReceiptPrinter.java',
  'Till.java',
  'Main.java',
  'PaymentTest.java',
  'NeedsVerificationTest.java',
];

const before = unitFiles(`${U}/before`, { order: PAY_ORDER });
const beforeChanged = unitFiles(`${U}/before-changed`, { order: PAY_ORDER });
const after = unitFiles(`${U}/after`, { order: PAY_ORDER });
const afterChanged = unitFiles(`${U}/after-changed`, { order: PAY_ORDER });

export const sealedPatternMatchingLesson: StandardLesson = {
  id: 'sealed-pattern-matching',
  module: 'm1',
  order: 13,
  number: '1.13',
  title: 'Sealed types and pattern matching',
  idea: 'A sealed type lists every subtype it allows, so the compiler knows the full set of cases and can check that your code handles each one.',
  minutes: 13,
  prerequisites: ['inheritance-polymorphism', 'abstract-vs-interface', 'immutability-records', 'enums-with-behavior'],
  outcomes: [
    'Model a closed set of outcomes as a sealed interface with one record per outcome.',
    'Take records apart with instanceof patterns and switch expressions, and let the compiler catch missing cases.',
    'Choose between a sealed hierarchy, an enum and an open interface, and explain why.',
  ],
  analogy: {
    title: 'A closed menu',
    body: 'A café with a printed menu knows every dish anyone can order. The kitchen sets up a station for each one, and nobody can order a dish that is not on the card. When a new dish arrives, the café reprints the menu and every station checks it can make it. A sealed type is that printed menu: the compiler knows every subtype that exists.',
  },
  pain: {
    story:
      "When Daily Grind's card terminal answers, the till gets a `PaymentResult`: a status string, plus a field for every possible outcome. An approved payment fills `receiptId`, a declined one fills `reason`, and the rest stay [[null]]. Every reader checks the status string and hopes the right field is set.",
    code: unitFiles(`${U}/pain`, { order: PAY_ORDER }),
    changeRequest: '"The payment provider is adding a fourth outcome: the customer must approve the payment in their banking app."',
    hurts: [
      'Nothing stops nonsense such as an approved payment with no receipt id and a decline reason: run the code and the third line prints `receipt null`.',
      'The new status falls into the last `return` of every reader and prints `Pending, reference null`. The compiler cannot tell you which readers forgot it.',
      'The new outcome needs a sixth constructor argument, so every `new PaymentResult(...)` in the code base changes too.',
    ],
  },
  steps: [
    {
      title: 'Give each outcome its own record',
      md: 'The messy `PaymentResult` keeps every outcome’s fields in one class, so most of them are null most of the time. Split it into one [[record]] per outcome: `Approved` holds a receipt id, `Declined` a reason, `Pending` a reference. Each record holds only its own data, and its [[compact constructor]] rejects a missing value. Nobody can build an approved payment without a receipt id anymore.',
      diagram: { kind: 'uml', diagram: sealedDiagram, stage: 0, caption: 'Three records, one per outcome, each with only the fields it needs.', title: 'One record per payment outcome' },
    },
    {
      title: 'Seal the set',
      md: 'Now say that these three are the only outcomes: `public sealed interface PaymentResult permits Approved, Declined, Pending`. A [[sealed type]] lists every subtype it allows in its [[permits-clause|permits clause]], and the compiler rejects any other class that tries to implement it. Records are implicitly final, which a permitted subtype must be unless it is itself sealed or [[non-sealed]]. The menu is printed, and the kitchen knows every dish.',
      diagram: { kind: 'uml', diagram: sealedDiagram, stage: 1, caption: 'Realization arrows from each record to the sealed interface. No fourth arrow can be added without editing permits.', title: 'PaymentResult sealing three records' },
      callout: {
        tone: 'javaNote',
        md: 'Without a `module-info.java` file, every permitted subtype must live in the same package as the sealed type. Sealed types are standard from Java 17.',
      },
    },
    {
      title: 'Let the compiler count the cases',
      md: 'Some questions every outcome must answer, such as what the barista should do next. Declare them on the sealed interface, as `String nextStep()`, and each record must implement them: add a fourth outcome and it will not compile until it answers. Inside `Declined`, the reasons are an [[enum]], and a [[switch expression]] over an enum must cover every constant. That compile-time check is called [[exhaustiveness]].',
      diagram: { kind: 'uml', diagram: sealedDiagram, stage: 2, caption: 'Every record implements nextStep, and Declined switches over a closed enum of reasons.', title: 'Records, the sealed interface and the DeclineReason enum' },
    },
    {
      title: 'Take a result apart with instanceof patterns',
      md: 'Formatting a receipt is the printer’s job, not the result’s, so the printer asks which outcome it holds. `result instanceof Declined declined` is [[instanceof-pattern|pattern matching for instanceof]]: a [[type pattern]] that tests the type and gives you a typed variable in one step, with no cast. In Java 17 the compiler does not check an if chain for missing cases, so the printer ends with a `throw` that fails fast if a new outcome slips through.',
      diagram: { kind: 'sequence', spec: printerSequence, caption: 'The printer matches the type; the record answers nextStep for itself.', title: 'Sequence of printing a declined payment' },
      callout: {
        tone: 'javaNote',
        md: '**Needs Java 21.** A switch can match types directly: `switch (result) { case Approved a -> ...; case Declined d -> ...; case Pending p -> ...; }`. With no `default`, the compiler checks that every permitted record has an arm, and the final `throw` disappears. Go deeper shows the full version.',
      },
    },
  ],
  example: {
    intro:
      'Seven short files: the sealed interface, its three records, the enum of decline reasons, the receipt printer and a driver. Turn on line notes to see what each line is for.',
    files: unitFiles(`${U}/example`, { order: PAY_ORDER }),
    mainClass: 'dailygrind.payments.Main',
    lineNotes: {
      'dailygrind/payments/PaymentResult.java:4': 'sealed plus permits: these three records are the only PaymentResults that can exist.',
      'dailygrind/payments/PaymentResult.java:5': "Every record has an amountCents component, and the record's generated accessor implements this method.",
      'dailygrind/payments/PaymentResult.java:8': 'An abstract method on the sealed interface: every outcome must answer it, or it will not compile.',
      'dailygrind/payments/Approved.java:6': 'A record is final and immutable. implements PaymentResult puts it in the sealed set.',
      'dailygrind/payments/Approved.java:8': 'The compact constructor runs before the fields are set, so an approval without a receipt id cannot be built.',
      'dailygrind/payments/Declined.java:13': 'A switch expression over an enum, with no default. Add a DeclineReason and this stops compiling until you handle it.',
      'dailygrind/payments/Declined.java:14': 'Two constants can share one arm, separated by a comma.',
      'dailygrind/payments/ReceiptPrinter.java:8': 'Pattern matching for instanceof: test the type and bind approved in one step, with no cast.',
      'dailygrind/payments/ReceiptPrinter.java:12': 'Inside this branch, declined is a Declined, so reason() is available.',
      'dailygrind/payments/ReceiptPrinter.java:17': 'Java 17 cannot prove this if chain covers every outcome, so it fails fast. A Java 21 pattern switch makes the line unnecessary.',
      'dailygrind/payments/ReceiptPrinter.java:21': 'Money stays a long count of cents; it becomes dollars only for display.',
      'dailygrind/payments/Main.java:10': 'DeclineReason.CARD_EXPIRED rather than free text, so a typo is a compile error.',
      'dailygrind/payments/Main.java:15': 'nextStep() needs no instanceof: each record answers for itself.',
    },
    output: unitOutput(`${U}/example`),
    notes: [
      {
        tone: 'javaNote',
        md: 'Switch expressions are standard from Java 14, records from Java 16 and sealed types from Java 17. Go deeper shows the classic form for older interview environments, and the Java 21 switch.',
      },
    ],
  },
  beforeAfter: {
    intro:
      'Take the status-string version from the pain and the sealed version, each with a receipt printer, the barista’s next step and tests. Then the payment provider adds a fourth outcome.',
    changeRequest: '"Add the outcome NEEDS_VERIFICATION: the customer approves the payment in their banking app."',
    before,
    beforeChanged,
    after,
    afterChanged,
    filesTouched: { before: countTouched(before, beforeChanged), after: countTouched(after, afterChanged) },
    summary:
      'Before, the new status edits the result class, both readers and the test, and a reader you forget silently treats it as pending. After, the change edits the permits line and the receipt printer, and adds the new record with its test. The compiler forces the record to implement `nextStep`, and in Java 21 a pattern switch would flag the printer too.',
  },
  exerciseId: 'sealed-payment-result',
  visualizerIds: [],
  tryIt:
    "Daily Grind's card terminal still returns a status string with nullable fields. Turn `PaymentResult` into a sealed interface with three records, and teach the terminal and the receipts to use them. The behavior tests already pass, so keep them green while the design checks turn green too.",
  tryItBlocks: [
    {
      kind: 'decision',
      title: 'Sealed interface, enum or open interface?',
      caption: 'Two questions about the set of cases you are modeling.',
      tree: {
        id: 'known',
        question: 'Do you know every case today, and should adding one be a deliberate change?',
        options: [
          {
            label: 'No, others will add cases, such as plugins or pricing rules',
            next: {
              id: 'open',
              recommendation: 'Use an open interface.',
              reason: 'New implementations arrive without editing your code, as with the Strategy pattern. Sealing would block them.',
            },
          },
          {
            label: 'Yes, the set is fixed',
            next: {
              id: 'data',
              question: 'Does each case carry different data, or need many instances?',
              options: [
                {
                  label: 'No, same fields and one instance each',
                  next: { id: 'enum', recommendation: 'Use an enum.', reason: 'An enum gives you named constants, values(), EnumMap and exhaustive switch expressions in Java 17.' },
                },
                {
                  label: 'Yes',
                  next: { id: 'sealed', recommendation: 'Use a sealed interface with one record per case.', reason: 'Each record holds only its own data, and the compiler knows the full set of cases.' },
                },
              ],
            },
          },
        ],
      },
    },
  ],
  whenToUse: {
    useWhen: [
      'A value is exactly one of a few known cases, each with its own data: payment results, events in a queue, tokens from a parser.',
      'Adding a case should be a deliberate change that the compiler walks you through.',
      'You want to get rid of nullable "only when the status is X" fields.',
    ],
    avoidWhen: [
      'Other code must be able to add cases, such as pricing rules or plugins. Keep the interface open.',
      'Every case has the same fields. An [[enum]] is simpler.',
      'The code base is on Java 16 or older. Use the classic closed hierarchy from Go deeper.',
    ],
    costs: [
      'One file per record, plus the permits line to keep in step.',
      'In Java 17, instanceof chains are not checked for missing cases, so each one needs a final throw.',
      'Every permitted subtype must sit in the same package as the sealed type, or in the same named module.',
    ],
    alternatives: [
      'An enum with fields, when every case has the same shape.',
      'An abstract class with a private constructor and nested subclasses: the closed hierarchy from before Java 17.',
      'An open interface with polymorphic methods, when the set of cases should grow freely.',
    ],
    comparison: {
      caption: 'Four ways to model the payment outcomes, compared on what a new outcome costs.',
      columns: ['Approach', 'Adding a case', 'Data per case', 'Missing cases caught'],
      rows: [
        ['Status string plus nullable fields', 'Find every if/else by hand', 'Every field on every result', 'Never'],
        ['Enum', 'Add a constant', 'The same fields for every case', 'By switch expressions, in Java 17'],
        ['Sealed interface plus records', 'Add a record and edit permits', 'Exactly its own fields', 'By abstract methods in Java 17, and pattern switches in Java 21'],
        ['Open interface', 'Add a class anywhere', 'Exactly its own fields', 'Only by abstract methods'],
      ],
    },
  },
  inTheJdk: [
    {
      api: '`java.lang.constant.ConstantDesc`',
      explanation:
        'A sealed interface in the Java Development Kit (JDK). It permits exactly `ClassDesc`, `MethodHandleDesc`, `MethodTypeDesc`, `DynamicConstantDesc`, `String`, `Integer`, `Long`, `Float` and `Double`: the kinds of constant a class file can hold.',
    },
    {
      api: '`Class.isSealed` and `Class.getPermittedSubclasses`',
      explanation: 'Added in Java 17, so code and tests can ask whether a type is sealed and list its permitted subtypes. The exercise’s design checks use both.',
    },
    {
      api: '`java.lang.Record` and `Class.getRecordComponents`',
      explanation: 'Every record extends `java.lang.Record`, and `getRecordComponents` lists its components in declaration order. That is how a test can check a record’s shape.',
    },
    {
      api: '`java.time.DayOfWeek` in a switch expression',
      explanation: 'A JDK enum with seven constants. A switch expression that lists all seven needs no default, and the compiler complains if one is missing.',
    },
  ],
  interview: {
    whenToMention:
      'Bring up sealed types when the prompt has a fixed set of outcomes or messages that carry different data: payment results, elevator requests, parking events, commands read from input. Say it while you sketch the classes, and name the Java version you are assuming.',
    sayItLikeThis: [
      "A payment has exactly three outcomes, each with different data, so I'll make `PaymentResult` a sealed interface with three records. No nullable fields, and the compiler knows every case.",
      "Behavior every outcome needs, like the barista's next step, goes on the interface, so a new outcome won't compile until it answers.",
      "In Java 21 I'd switch over the result with type patterns and no default, so the compiler checks every case. In Java 17, the printer's if chain ends with a throw.",
    ],
    followUps: [
      {
        q: 'Sealed interface or enum?',
        a: 'An enum when every case has the same fields and one instance each, like drink sizes. A sealed interface with records when cases carry different data or need many instances, like payment results.',
      },
      {
        q: 'How do you add a new outcome?',
        a: 'Write the record, add it to the permits clause, and let the compiler point at every abstract method it must implement. In Java 21, every pattern switch without a default also stops compiling until it handles the case. In Java 17, search for the instanceof chains.',
      },
      {
        q: "Doesn't instanceof break polymorphism?",
        a: 'On an open hierarchy it often does, so prefer a method there. A sealed hierarchy is closed on purpose, so matching on it is safe and can be checked. Put behavior that belongs to the outcome on the type, and logic that belongs to one caller, like formatting, in pattern matching.',
      },
    ],
    redFlags: [
      'A status string plus nullable fields for each status.',
      'A `default` branch in a switch over a closed set, which hides new cases from the compiler.',
      'instanceof chains over an open interface that silently ignore unknown types.',
      'Sealing a hierarchy that other teams are meant to extend.',
    ],
  },
  mistakes: [
    'Adding `default` to a switch expression over an enum or a sealed type. The compiler can no longer tell you about a new case.',
    'Sealing a set that should stay open, such as pricing rules that other teams add.',
    'Keeping one class with nullable fields for every outcome instead of one record per outcome.',
    'Putting a permitted subtype in another package without a module. In the unnamed module, every permitted subtype must share the sealed type’s package.',
    'Forgetting that Java 17 does not check instanceof chains: end them with a throw, not a silent fallback.',
  ],
  quiz: [
    {
      kind: 'predictOutput',
      id: 'sp-q1',
      prompt: 'Both checks use pattern matching for instanceof. What does the program print?',
      snippetId: 'sealed-instanceof-guard',
      distractors: ['big 450\nbig 1200\ndeclined: expired\ntrue', 'small 450\nsmall 1200\ndeclined: expired\ntrue', 'small 450\nbig 1200\ndeclined: expired\nfalse'],
      distractorWhy: [
        'The first check also needs cents > 1000, and 450 fails it, so the second if handles it: small 450.',
        '1200 passes both parts of the first check, so it returns big 1200 before the second if runs.',
        'Records compare by their components, so two Approved(450) records are equal.',
      ],
      why: 'The && runs only after the type test succeeds, so approved can be used in the condition. Records get equals from their components, so the last line is true.',
    },
    {
      kind: 'single',
      id: 'sp-q2',
      prompt: 'A teammate adds `record Refunded(long amountCents) implements PaymentResult {}` in its own file and does not touch `PaymentResult.java`. What happens?',
      options: [
        {
          text: 'It does not compile: Refunded is not listed in the permits clause.',
          correct: true,
          why: 'A sealed interface accepts only the subtypes it names, so adding Refunded means editing permits: a visible, deliberate change.',
        },
        { text: 'It compiles, and the receipt printer treats Refunded as an unknown type.', correct: false, why: 'That is what an open interface allows. Sealing exists to stop it.' },
        { text: 'It compiles, but only if Refunded is in another package.', correct: false, why: 'The package does not help: an unlisted class cannot implement a sealed interface anywhere.' },
        { text: 'It compiles once Refunded is declared non-sealed.', correct: false, why: 'non-sealed is for permitted subtypes. A class that is not permitted cannot join by changing its own modifiers.' },
      ],
    },
    {
      kind: 'single',
      id: 'sp-q3',
      prompt: 'Which of these does the Java 17 compiler check for exhaustiveness?',
      options: [
        {
          text: 'A switch expression over the `DeclineReason` enum, with no default',
          correct: true,
          why: 'A switch expression over an enum must cover every constant or have a default, so a missing reason is a compile error.',
        },
        { text: 'An if chain of instanceof checks over a sealed interface', correct: false, why: 'The compiler does not analyze if chains, which is why the printer ends with a throw.' },
        { text: 'An old-style switch statement over an enum', correct: false, why: 'A switch statement with old-style case labels may skip constants without any complaint.' },
        { text: 'A switch over a sealed interface with type patterns', correct: false, why: 'Pattern matching for switch is only a preview in Java 17. It is standard, and checked, from Java 21.' },
      ],
    },
    {
      kind: 'single',
      id: 'sp-q4',
      prompt: 'How must a class that extends a sealed class be declared?',
      options: [
        {
          text: '`final`, `sealed` or `non-sealed`',
          correct: true,
          why: 'Each permitted subtype must say whether the hierarchy stops, stays closed or reopens there. Records are implicitly final.',
        },
        { text: '`abstract`', correct: false, why: 'abstract alone is not enough: an abstract permitted subclass must still be sealed or non-sealed.' },
        { text: '`public`', correct: false, why: 'Visibility is separate from sealing; a permitted subtype can be package-private.' },
        { text: '`static`', correct: false, why: 'static applies to nested classes and members. It says nothing about how the hierarchy continues.' },
      ],
    },
    {
      kind: 'multi',
      id: 'sp-q5',
      prompt: 'When is a sealed interface with records a better fit than an enum?',
      options: [
        {
          text: 'Each case carries different data, like a receipt id for approvals and a reason for declines.',
          correct: true,
          why: 'Enum constants all share one set of fields. Records give each case its own.',
        },
        { text: 'You need many instances of each case, each with its own values.', correct: true, why: 'An enum has exactly one instance per constant, while records can be created as often as needed.' },
        { text: 'Every case has the same fields and there is one of each, like small, medium and large.', correct: false, why: 'That is exactly what an enum is for.' },
        { text: 'Other teams must add cases without editing your code.', correct: false, why: 'Neither fits. That calls for an open interface.' },
      ],
    },
    {
      kind: 'single',
      id: 'sp-q6',
      prompt: "Where should 'what the barista does next' live?",
      options: [
        {
          text: 'In an abstract method on `PaymentResult` that each record implements',
          correct: true,
          why: 'Every outcome must answer, so a new record cannot compile until it says what happens next.',
        },
        { text: 'In the receipt printer, as another instanceof chain', correct: false, why: 'Nothing checks that chain in Java 17, and the printer would take on a job that is not printing.' },
        { text: 'In a default method on the interface that returns "Wait for the bank"', correct: false, why: 'A default answers for any outcome that forgot to, which hides new cases.' },
        { text: 'In a switch on `result.getClass().getSimpleName()`', correct: false, why: 'That brings strings back: a typo compiles, and a new outcome is silently skipped.' },
      ],
    },
  ],
  takeaways: [
    'A sealed interface with one record per case models a closed set of outcomes, each holding only its own data.',
    'Put behavior every case must have on the interface; the compiler then forces each record to implement it, just as a switch expression must cover every enum constant.',
    'Use instanceof patterns for logic that belongs to the caller, end the chain with a throw in Java 17, and never hide new cases behind a default.',
  ],
  deeper: [
    {
      title: 'Java 21: switch patterns (needs Java 21)',
      blocks: [
        {
          kind: 'callout',
          tone: 'javaNote',
          md: '**This section needs Java 21.** Pattern matching for switch and record patterns are standard from Java 21. In Java 17 they were preview features, and code built with `--release 17` cannot use them.',
        },
        {
          kind: 'prose',
          md: 'A pattern switch matches types directly. With no `default`, the compiler checks that every permitted record has an arm, so adding `NeedsVerification` to permits makes this switch stop compiling until you handle it. `case Approved(long cents, String receiptId)` is a [[record-pattern|record pattern]] that pulls out the components, and `when` adds a guard to an arm.',
        },
        {
          kind: 'code',
          files: unitFiles(`${U}/deeper-switch-java21`, { only: ['ReceiptPrinter.java'] }),
          runnable: false,
          caption: 'The receipt printer as a Java 21 pattern switch, with a record pattern and a guard. Compiled with Java 21.',
        },
      ],
    },
    {
      title: 'the classic form for Java 8 to 16',
      blocks: [
        {
          kind: 'prose',
          md: 'Before Java 17 there was no `sealed`, and before Java 16 no records. The classic way to close a hierarchy is an abstract class with a private constructor: only classes nested inside it can call that constructor, so only they can extend it. Readers test with instanceof and then cast.',
        },
        { kind: 'code', files: unitFiles(`${U}/deeper-classic`, { order: ['PaymentResult.java', 'ReceiptPrinter.java'] }), runnable: false, caption: 'A closed hierarchy without sealed, and a reader without patterns.' },
      ],
    },
    {
      title: 'final, sealed and non-sealed',
      blocks: [
        {
          kind: 'prose',
          md: 'Each permitted subtype must say how the hierarchy continues: `final` stops it, `sealed` keeps it closed with its own permits clause, and `non-sealed` reopens it for anyone. Records and enums are implicitly final. Without a module-info file, all permitted subtypes must be in the same package as the sealed type; inside a named module, they may be in any package of that module.',
        },
      ],
    },
    {
      title: 'thread safety',
      blocks: [
        {
          kind: 'prose',
          md: 'Records with immutable components are [[thread-safe]] without locks: a payment callback thread can hand a `Declined` to the till thread, and neither can change it. A record is only as immutable as its components, so copy a mutable `List` with `List.copyOf` in the compact constructor.',
        },
      ],
    },
    {
      title: 'methods or patterns?',
      blocks: [
        {
          kind: 'prose',
          md: 'Adding a new outcome is easy when behavior lives in methods on the records: write one record, and the compiler lists what it must implement. Adding a new operation, such as a refund report, is easy with patterns: write one new reader, and no record changes. Sealed types let you choose per operation, which is why this lesson uses both styles.',
        },
      ],
    },
  ],
  flashcards: [
    { front: 'What does `sealed ... permits A, B` mean?', back: 'Only A and B may implement or extend the type. Any other class that tries is a compile error.' },
    { front: 'How must a permitted subtype be declared?', back: 'final, sealed or non-sealed. Records and enums are implicitly final.' },
    { front: 'Why pair sealed interfaces with records?', back: "Each record holds exactly its case's data, is immutable, and gets equals, hashCode and toString for free." },
    { front: 'In Java 17, which switches must be exhaustive?', back: 'Switch expressions, such as one over an enum without a default. Pattern switches over sealed types are checked from Java 21.' },
    { front: 'Why avoid default in a switch over a closed set?', back: 'The default silently handles new cases, so the compiler can no longer point at code that needs updating.' },
    { front: 'Sealed interface or enum?', back: 'Enum: the same fields and one instance per case. Sealed plus records: different data per case, or many instances.' },
    { front: 'What does `result instanceof Declined declined` do?', back: 'It tests the type and, if it matches, declares declined as a Declined, with no cast.' },
  ],
  glossaryTerms: [
    'sealed-type',
    'permits-clause',
    'non-sealed',
    'record',
    'compact-constructor',
    'pattern-matching',
    'instanceof-pattern',
    'type-pattern',
    'record-pattern',
    'switch-expression',
    'exhaustiveness',
    'enum',
    'null',
    'thread-safe',
  ],
  related: ['enums-with-behavior', 'immutability-records', 'inheritance-polymorphism', 'replace-conditionals', 'visitor'],
};

export default sealedPatternMatchingLesson;
