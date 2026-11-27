import type { DecisionNode, SequenceSpec, StandardLesson, UmlDiagram } from '../types';
import { countTouched, unitFiles, unitOutput } from '../java';

const U = 'lessons/lesson-1-11-exceptions';

/** Steps 1 and 2: the exception hierarchy, then Daily Grind's own exception in it. */
export const exceptionHierarchy: UmlDiagram = {
  classes: [
    {
      id: 'throwable',
      name: 'Throwable',
      kind: 'class',
      x: 30,
      y: 2,
      fields: [],
      methods: [
        { visibility: '+', name: 'getMessage', params: '', returns: 'String' },
        { visibility: '+', name: 'getCause', params: '', returns: 'Throwable' },
      ],
    },
    { id: 'error', name: 'Error', kind: 'class', x: 2, y: 22, fields: [], methods: [] },
    { id: 'exception', name: 'Exception', kind: 'class', x: 44, y: 22, fields: [], methods: [] },
    { id: 'io', name: 'IOException', kind: 'class', x: 30, y: 40, fields: [], methods: [] },
    { id: 'runtime', name: 'RuntimeException', kind: 'class', x: 56, y: 40, fields: [], methods: [] },
    {
      id: 'stamps',
      name: 'NotEnoughStampsException',
      kind: 'class',
      x: 48,
      y: 58,
      fields: [{ visibility: '-', name: 'missing', type: 'int', isFinal: true }],
      methods: [{ visibility: '+', name: 'missing', params: '', returns: 'int' }],
    },
  ],
  relations: [
    { id: 'error-extends', from: 'error', to: 'throwable', kind: 'inheritance' },
    { id: 'exception-extends', from: 'exception', to: 'throwable', kind: 'inheritance' },
    { id: 'io-extends', from: 'io', to: 'exception', kind: 'inheritance' },
    { id: 'runtime-extends', from: 'runtime', to: 'exception', kind: 'inheritance' },
    { id: 'stamps-extends', from: 'stamps', to: 'runtime', kind: 'inheritance' },
  ],
  stages: [
    {
      caption: 'Checked exceptions such as IOException extend Exception; unchecked ones extend RuntimeException.',
      add: ['throwable', 'error', 'exception', 'io', 'runtime', 'error-extends', 'exception-extends', 'io-extends', 'runtime-extends'],
      focus: ['io', 'runtime'],
    },
    { caption: 'NotEnoughStampsException extends RuntimeException, so it is unchecked.', add: ['stamps', 'stamps-extends'], focus: ['stamps'] },
  ],
};

/** Step 3: the exception leaves the card and the service unfinished, and the till catches it. */
export const layersSequence: SequenceSpec = {
  participants: [
    { id: 'customer', label: 'customer', kind: 'actor' },
    { id: 'till', label: 'till: Till' },
    { id: 'rewards', label: 'rewards: RewardsService' },
    { id: 'card', label: 'card: StampCard' },
  ],
  messages: [
    { from: 'customer', to: 'till', label: 'redeem("C-42")', kind: 'sync', caption: 'A customer with seven stamps asks for their free drink.' },
    {
      from: 'till',
      to: 'rewards',
      label: 'redeem("C-42")',
      kind: 'sync',
      caption: 'The till calls the service inside a try block, because it is the layer that can explain a refusal.',
    },
    {
      from: 'rewards',
      to: 'card',
      label: 'redeemFreeDrink()',
      kind: 'sync',
      caption: 'The service finds the card and calls the domain method. It has no try block of its own.',
    },
    {
      from: 'card',
      to: 'rewards',
      label: 'throws NotEnoughStampsException',
      kind: 'return',
      caption: 'Seven of ten stamps: the card throws. The rule is checked where the data lives, and the exception carries the numbers.',
    },
    {
      from: 'rewards',
      to: 'till',
      label: 'throws NotEnoughStampsException',
      kind: 'return',
      caption: 'The service does not catch it, because it has nobody to tell. redeem() ends early and the exception keeps travelling up.',
    },
    {
      from: 'till',
      to: 'customer',
      label: '"Not yet: 3 more stamps"',
      kind: 'return',
      caption: "The till catches it and turns the exception's data into a message a person can act on.",
    },
  ],
};

/** Step 4: report a failure with Optional, an unchecked exception, a checked one, or a bad-argument exception. */
export const failureTree: DecisionNode = {
  id: 'root',
  question: 'Why might the call not succeed?',
  options: [
    {
      label: 'Nothing found',
      next: {
        id: 'optional',
        recommendation: 'Optional',
        reason: 'Not finding a card is a normal answer, not an error. Return Optional<StampCard> and let the caller decide what empty means.',
      },
    },
    {
      label: 'Rule broken',
      next: {
        id: 'unchecked',
        recommendation: 'Unchecked exception',
        reason: 'A business rule failed, such as redeeming with too few stamps. Throw a custom RuntimeException that names the rule and carries the details.',
      },
    },
    {
      label: 'Outside failure',
      next: {
        id: 'checked',
        recommendation: 'Checked exception',
        reason: 'A file, a network or another outside resource failed, and the caller may recover by retrying or reporting it. IOException is the classic example.',
      },
    },
    {
      label: 'Bad argument',
      next: {
        id: 'illegal-argument',
        recommendation: 'IllegalArgumentException',
        reason: 'A caller passed something invalid, such as a negative stamp count. Fail fast at the top of the method, with a clear message.',
      },
    },
  ],
};

/** Step 5: try-with-resources closes the printer before the catch block runs (the Go deeper program). */
export const resourcesSequence: SequenceSpec = {
  participants: [
    { id: 'main', label: 'main: Main' },
    { id: 'printer', label: 'printer: ReceiptPrinter' },
    { id: 'card', label: 'card: StampCard' },
  ],
  messages: [
    {
      from: 'main',
      to: 'printer',
      label: 'new ReceiptPrinter()',
      kind: 'create',
      caption: 'try (ReceiptPrinter printer = new ReceiptPrinter()) opens the printer as the try block starts.',
    },
    { from: 'main', to: 'printer', label: 'print("free drink for C-42")', kind: 'sync', caption: 'Main starts the receipt.' },
    { from: 'main', to: 'card', label: 'redeemFreeDrink()', kind: 'sync', caption: 'Then it redeems the drink, still inside the try block.' },
    {
      from: 'card',
      to: 'main',
      label: 'throws NotEnoughStampsException',
      kind: 'return',
      caption: 'Seven of ten stamps: the card throws, and the exception starts to leave the try block.',
    },
    {
      from: 'main',
      to: 'printer',
      label: 'close()',
      kind: 'sync',
      caption: 'Before it leaves, Java calls close() automatically, so the printer is released even though the work failed halfway.',
    },
    { from: 'printer', to: 'main', label: 'closed', kind: 'return', caption: 'Only after close() returns does the catch block run. Go deeper has this exact program.' },
  ],
};

const SNAPSHOT_ORDER = [
  'StampCard.java',
  'RewardsException.java',
  'NotEnoughStampsException.java',
  'CardFrozenException.java',
  'RedeemResult.java',
  'Till.java',
  'MobileApp.java',
  'RewardsTest.java',
];
const EXAMPLE_ORDER = ['NotEnoughStampsException.java', 'StampCard.java', 'RewardsService.java', 'Till.java', 'Main.java'];

const before = unitFiles(`${U}/before`, { order: SNAPSHOT_ORDER });
const beforeChanged = unitFiles(`${U}/before-changed`, { order: SNAPSHOT_ORDER });
const after = unitFiles(`${U}/after`, { order: SNAPSHOT_ORDER });
const afterChanged = unitFiles(`${U}/after-changed`, { order: SNAPSHOT_ORDER });

export const exceptionsLesson: StandardLesson = {
  id: 'exceptions',
  module: 'm1',
  order: 11,
  number: '1.11',
  title: 'Exceptions and error handling',
  idea: 'An exception reports a broken rule at the point where it breaks and carries it up to the one layer that can act on it, so your design decides which failures are exceptions, what to name them, and where to catch them.',
  minutes: 14,
  prerequisites: ['encapsulation', 'inheritance-polymorphism'],
  outcomes: [
    'Choose between a checked exception, an unchecked exception and an Optional for a failure, and say why.',
    'Write a custom exception that names a broken rule, and catch it at the layer that can act on it.',
    'Fail fast on bad input and release resources with try-with-resources.',
  ],
  analogy: {
    title: 'A fire alarm and an evacuation plan',
    body: "A smoke detector doesn't put out fires. It makes a loud, specific noise the moment something is wrong, right where it happens. The building's evacuation plan then says who acts on that noise, and where. An exception is the alarm, thrown where a rule breaks, and a catch block is the plan, written in the one place that knows what to do.",
  },
  pain: {
    story:
      "Daily Grind's loyalty cards earn a free drink at ten stamps. `StampCard.redeemFreeDrink()` returns false when the card is short and leaves it to the caller to check. The till's code forgot. It compiles, it runs, and nobody notices until the stamp counts stop adding up.",
    code: unitFiles(`${U}/pain`, { order: ['StampCard.java', 'Till.java', 'Main.java'] }),
    changeRequest: '"When a card is short, the till must tell the customer how many more stamps they need."',
    hurts: [
      'The till ignores the false, so a customer with seven stamps gets a free latte. Run it: the second line still says 7 stamps.',
      'A boolean cannot say why or by how much, so the message the change request asks for needs another method and another check in every caller.',
      'Every caller must remember to check, and the compiler never reminds anyone.',
    ],
  },
  steps: [
    {
      title: 'Know the two kinds of exception',
      md: 'An [[exception]] is an object. `throw` stops the current method, and the exception travels up the [[call stack]], method by method, until a `catch` block for its type handles it. Java has two kinds: a [[checked exception]], such as `IOException`, must be caught or declared with `throws`, while an [[unchecked exception]], any subclass of `RuntimeException`, needs neither. Use checked exceptions for outside failures a caller can recover from, and unchecked ones for broken rules and programming mistakes.',
      diagram: { kind: 'uml', diagram: exceptionHierarchy, stage: 0, caption: 'Everything throwable extends Throwable. RuntimeException marks the unchecked branch.', title: 'The exception hierarchy' },
    },
    {
      title: 'Name the broken rule',
      md: 'A [[custom exception]] names one broken rule and carries its details. `NotEnoughStampsException` extends `RuntimeException`, passes a readable message to `super`, and keeps `missing`, so the till can say exactly how many stamps are left to go. It is unchecked because the caller could have checked the stamps first, and forcing every method in between to declare it would add noise, not safety. The boolean that was so easy to ignore becomes something nobody can ignore.',
      diagram: { kind: 'uml', diagram: exceptionHierarchy, stage: 1, caption: 'A custom exception sits under RuntimeException and carries its own data.', title: 'NotEnoughStampsException in the hierarchy' },
    },
    {
      title: 'Catch it where someone can act',
      md: '`StampCard` throws, `RewardsService` lets the exception pass, and `Till` catches it. Each [[layer]] does only what it can: the card knows the rule, the service knows the flow, and only the till talks to customers. Catching too early, inside the service, would leave it with nobody to tell, so it would have to return a flag again. Step through the messages to watch the exception leave two methods unfinished.',
      diagram: { kind: 'sequence', spec: layersSequence, caption: 'The exception travels up from the card, through the service, to the till.', title: 'Sequence of a refused redemption' },
    },
    {
      title: 'Throw, or return an Optional?',
      md: 'Not every failure is an exception. A lookup that may find nothing is a normal answer, so `findCard` returns an [[Optional]] and the caller decides what an empty result means. Throw when a rule is broken or the input is invalid, and reach for a checked exception only when something outside the program failed and the caller can recover. The flowchart sums it up.',
      diagram: {
        kind: 'decision',
        tree: failureTree,
        title: 'How should this failure be reported?',
        caption: 'Ask why the call might not succeed. Each answer names the tool and when it fits.',
      },
    },
    {
      title: 'Fail fast, and always clean up',
      md: "[[fail fast|Failing fast]] means rejecting bad input at the door: `StampCard`'s constructor refuses a negative stamp count before the object exists, so no half-valid card can cause trouble later. Resources that must be released, such as a receipt printer or a file, belong in [[try-with-resources]]. Java calls `close()` as the block exits, whether it finishes or throws, and before any `catch` block runs. Step through the messages to see the order.",
      diagram: { kind: 'sequence', spec: resourcesSequence, caption: 'close() runs as the exception leaves the try block, before the catch.', title: 'Sequence of try-with-resources with an exception' },
    },
  ],
  example: {
    intro: 'Five files: the exception, the card that throws it, the service that lets it pass, the till that catches it, and a driver with three customers. Turn on line notes for the reasoning behind each line.',
    files: unitFiles(`${U}/example`, { order: EXAMPLE_ORDER }),
    mainClass: 'dailygrind.rewards.Main',
    lineNotes: {
      'dailygrind/rewards/NotEnoughStampsException.java:4': 'Extends RuntimeException, so it is unchecked: no method in between has to declare it.',
      'dailygrind/rewards/NotEnoughStampsException.java:5': 'The data the handler needs travels with the exception, in a final field.',
      'dailygrind/rewards/NotEnoughStampsException.java:8': 'super(message) gives getMessage() and every stack trace a readable explanation.',
      'dailygrind/rewards/StampCard.java:13': 'Fail fast: requireNonNull rejects a missing id before the card exists.',
      'dailygrind/rewards/StampCard.java:15': 'Fail fast again: a negative stamp count is a bad argument, so IllegalArgumentException.',
      'dailygrind/rewards/StampCard.java:30': 'The rule is checked where the data lives. throw ends the method here, so the stamps below stay untouched.',
      'dailygrind/rewards/RewardsService.java:16': 'A missing card is a normal answer, so the lookup returns an Optional.',
      'dailygrind/rewards/RewardsService.java:21': 'Where a card must exist, orElseThrow turns an empty Optional into an exception.',
      'dailygrind/rewards/RewardsService.java:22': 'No try block: the service cannot explain anything to a customer, so it lets the exception pass.',
      'dailygrind/rewards/Till.java:14': 'The till checks the Optional first, so a mistyped card number gets a friendly answer.',
      'dailygrind/rewards/Till.java:20': 'Catch the specific type, never Exception, so unrelated bugs still surface.',
      'dailygrind/rewards/Till.java:21': "The exception's data becomes a message the customer can act on.",
      'dailygrind/rewards/Main.java:12': 'C-42 has 7 stamps, so the till prints Not yet: 3 more stamps.',
      'dailygrind/rewards/Main.java:16': 'The constructor refuses -3 at once, instead of letting a broken card into the system.',
    },
    output: unitOutput(`${U}/example`),
    notes: [
      {
        tone: 'javaNote',
        md: '`orElseThrow(() -> new IllegalArgumentException(...))` takes a [[lambda]] that builds the exception only when the Optional is empty. `Optional` and lambdas arrived in Java 8.',
      },
    ],
  },
  beforeAfter: {
    intro:
      'Take the stamp card written both ways: `redeemFreeDrink()` returning a boolean that `Till` and `MobileApp` each check, and a version that throws exceptions from one `RewardsException` family, which both callers catch and show. Then apply the same change request to each.',
    changeRequest: '"Cards reported lost are frozen. A frozen card cannot be redeemed, and customers must be told why."',
    before,
    beforeChanged,
    after,
    afterChanged,
    filesTouched: { before: countTouched(before, beforeChanged), after: countTouched(after, afterChanged) },
    summary:
      "Before, a boolean can't say why, so it becomes a `RedeemResult` enum, and `StampCard`, `Till`, `MobileApp` and the test all change. After, the change adds `CardFrozenException` and edits only `StampCard` and the test, because both callers already catch `RewardsException` and show its message.",
  },
  exerciseId: 'exceptions-insufficient-funds',
  visualizerIds: [],
  tryIt:
    'Daily Grind\'s prepaid cards have the same flaw: `charge` returns false, the checkout ignores it, and a short card still gets its latte. Add `InsufficientFundsException`, throw it from the card, and catch it in the till, the one layer that talks to customers. `CheckoutService.java` must stay unchanged, because the exception passes straight through it.',
  whenToUse: {
    useWhen: [
      'A rule is broken that the caller must not ignore, such as redeeming with too few stamps.',
      'The failure is detected deep inside but must be handled several layers up, where someone can act on it.',
      'An outside resource failed and the caller can recover. That calls for a checked exception, such as `IOException`.',
    ],
    avoidWhen: [
      'Not finding something is a normal outcome. Return an `Optional`, as `findCard` does.',
      'The failure is an expected answer on every call, such as validation results shown on a form. Return a result object instead.',
      'You would only catch it to ignore it. Fix the cause, or let it reach a layer that can act.',
    ],
    costs: [
      'Each exception type is another class to name, write and document.',
      'Unchecked exceptions do not appear in method signatures, so document them with `@throws` in the Javadoc.',
      'Creating an exception captures a [[stack trace]], which is slow next to a return value, so never use exceptions for normal control flow.',
    ],
    alternatives: [
      'An `Optional` for lookups that may find nothing.',
      'A small result type, such as a sealed interface of success and failure records, when failure is a normal answer (lesson 1.13).',
      'A query method checked first, such as `card.canRedeem()`, followed by the command.',
    ],
    comparison: {
      caption: 'Four ways to report that something went wrong.',
      columns: ['Approach', 'Can it be ignored?', 'Does it say why?', 'Best for'],
      rows: [
        ['Boolean or error code', 'Yes, silently', 'Only with more codes', 'Very little in new code'],
        ['Optional', 'No, the caller must unwrap it', 'No: present or empty', 'Lookups that may find nothing'],
        ['Unchecked exception', 'No, it stops the method', 'Yes: type, message and fields', 'Broken rules and bad arguments'],
        ['Checked exception', 'No, and the compiler insists', 'Yes', 'Outside failures a caller can recover from'],
      ],
    },
  },
  inTheJdk: [
    {
      api: '`Optional.orElseThrow`',
      explanation:
        'Lookups in the Java Development Kit (JDK) return `Optional`, and the caller chooses: `findCard(id).orElseThrow(...)` turns empty into an exception only where absence really is a mistake.',
    },
    {
      api: '`Objects.requireNonNull`',
      explanation: 'Fails fast with a `NullPointerException` carrying your message the moment a null arrives, instead of somewhere far away later.',
    },
    {
      api: '`IOException` and `UncheckedIOException`',
      explanation:
        '`Files.readString` throws the checked `IOException`. `BufferedReader.lines()` wraps the same failures in the unchecked `UncheckedIOException`, keeping the original as its cause.',
    },
    {
      api: '`AutoCloseable`',
      explanation: 'Any class that implements it, such as `BufferedReader` or `Scanner`, can be opened in a try-with-resources statement and is closed automatically.',
    },
  ],
  interview: {
    whenToMention:
      'Mention exceptions as soon as you write the first method that can fail: no free spot in a parking lot, a seat already booked, a balance too low. Name the custom exception, say it is unchecked, and say which layer catches it, usually the controller or the driver.',
    sayItLikeThis: [
      "Redeeming with too few stamps breaks a business rule, so `StampCard` throws a `NotEnoughStampsException` that carries the missing count. It's unchecked, because callers can check first.",
      "The service doesn't catch it, since it can't do anything useful with it. The till catches it and turns it into a message for the customer.",
      'Finding a card returns an `Optional`, because a missing card is a normal answer, not an error.',
    ],
    followUps: [
      {
        q: 'Why unchecked instead of checked?',
        a: 'The caller can prevent it by checking the stamps, and otherwise every method between the card and the till would have to declare it. Checked exceptions suit outside failures, such as a file that cannot be read, where the caller can actually recover.',
      },
      {
        q: 'Where should exceptions be caught?',
        a: 'At the layer that can act on them: usually the outermost one, such as a controller, the till or the driver, which can show a message, retry or log. Catching in the middle mostly hides the problem.',
      },
      {
        q: 'Why not return null or -1 instead?',
        a: 'A [[sentinel value|special return value]] is easy to ignore, says nothing about why, and leaks into every caller as another if statement. An exception stops the method and carries a name, a message and data; for absence, an `Optional` is clearer than null.',
      },
    ],
    redFlags: [
      'An empty `catch` block, or one that only prints and carries on.',
      'Catching `Exception` everywhere instead of the specific type.',
      'Using exceptions for normal flow, such as ending a loop.',
      'Returning null to mean that something failed.',
    ],
  },
  mistakes: [
    'Swallowing an exception with an empty `catch` block. The program carries on in a broken state, and the [[stack trace]] that would explain it is gone.',
    'Catching too early, in a layer that cannot do anything about it, then returning a flag again. Let the exception travel to the layer that can act.',
    'Throwing a bare `RuntimeException("error")`. A named custom exception with its details in fields lets callers react to the exact problem.',
    'Wrapping an exception without passing the original as its cause. Write `new IllegalStateException("Could not load cards", e)` so the stack trace still shows what really failed.',
    'Closing a resource by hand at the end of a `try` block. If anything throws first, `close()` never runs, so use try-with-resources.',
  ],
  quiz: [
    {
      kind: 'predictOutput',
      id: 'ex-q1',
      prompt: 'What does this print?',
      snippetId: 'exceptions-resources',
      distractors: ['open\nprint\ncaught jam\nclose\nfinally', 'open\nprint\ncaught jam\nfinally', 'open\nprint\nclose\nfinally\ncaught jam'],
      distractorWhy: [
        'try-with-resources closes the printer as the try block exits, before the catch block runs.',
        'The printer is still closed automatically, even though the try block threw.',
        'The finally block runs last, after the catch block has finished.',
      ],
      why: 'The resource is closed as soon as the try block exits, so close comes before the catch. The finally block always runs last.',
    },
    {
      kind: 'predictOutput',
      id: 'ex-q2',
      prompt: '`redeem` throws inside a try block that has a finally. What does this print?',
      snippetId: 'exceptions-finally',
      distractors: ['caught: short by 3\nlogged', 'logged\nserved\ncaught: short by 3', 'redeemed\nlogged\nserved'],
      distractorWhy: [
        "redeem's finally block runs as the exception leaves redeem, before main's catch block receives it.",
        'The exception skips the rest of the try block in main, so served never prints.',
        'stamps is 7, so redeem throws before it can print redeemed.',
      ],
      why: 'redeem throws, its finally block prints logged on the way out, and the exception skips served in main and lands in the catch block.',
    },
    {
      kind: 'single',
      id: 'ex-q3',
      prompt: 'Which choice fits a customer redeeming a free drink with too few stamps?',
      options: [
        {
          text: 'A custom unchecked exception, such as `NotEnoughStampsException extends RuntimeException`',
          correct: true,
          why: 'It names the rule, carries the missing count, and does not force every method in between to declare it.',
        },
        {
          text: 'A checked exception that every caller must declare',
          correct: false,
          why: 'The caller could have checked the stamps first. Making every layer declare it adds noise, not safety.',
        },
        { text: 'Returning null from `redeemFreeDrink()`', correct: false, why: 'Null is easy to ignore and says nothing about why the redemption failed.' },
        {
          text: 'Throwing `new Exception("error")`',
          correct: false,
          why: 'Callers cannot tell this failure from any other, and catching it means catching everything.',
        },
      ],
    },
    {
      kind: 'single',
      id: 'ex-q4',
      prompt: 'Where should `NotEnoughStampsException` be caught?',
      options: [
        {
          text: 'In `Till`, which can tell the customer how many stamps they still need',
          correct: true,
          why: 'The outermost layer talks to people, so it is the one that can turn the exception into an action.',
        },
        {
          text: 'In `StampCard`, right after throwing it',
          correct: false,
          why: 'Catching your own exception in the same method is a hidden if statement, and the caller learns nothing.',
        },
        { text: 'In `RewardsService`, which then returns false', correct: false, why: 'That brings the ignorable boolean back. The service has nobody to tell.' },
        { text: 'Nowhere: let it crash the program', correct: false, why: 'The customer deserves a message, and one short card should not stop the till.' },
      ],
    },
    {
      kind: 'multi',
      id: 'ex-q5',
      prompt: 'Which of these are checked exceptions?',
      options: [
        { text: '`IOException`', correct: true, why: 'It extends Exception but not RuntimeException, so the compiler makes you catch or declare it.' },
        { text: '`InterruptedException`', correct: true, why: 'Also a subclass of Exception outside RuntimeException, so it is checked. You meet it with threads in Module 9.' },
        { text: '`IllegalArgumentException`', correct: false, why: 'It extends RuntimeException, so it is unchecked.' },
        { text: '`NullPointerException`', correct: false, why: 'Unchecked: it extends RuntimeException, like the other programming-mistake exceptions.' },
      ],
    },
  ],
  takeaways: [
    'Throw a named, unchecked exception where a rule breaks, and carry the details the handler will need.',
    'Catch only where someone can act, usually the outermost layer, and let the layers in between pass exceptions through.',
    'Return Optional for lookups that may find nothing, fail fast on bad input, and release resources with try-with-resources.',
  ],
  deeper: [
    {
      title: 'checked exceptions at the edges',
      blocks: [
        {
          kind: 'prose',
          md: 'Checked exceptions belong at the edges of a program, where it reads files or talks to a network. `CardFile.read` declares `throws IOException`, so its caller must decide what to do. `Main.load` wraps it in the unchecked `UncheckedIOException` and passes the original as the cause, which is called [[exception chaining]]: the rest of the code stays free of `throws` clauses, and the stack trace still shows the real failure.',
        },
        {
          kind: 'code',
          files: unitFiles(`${U}/deeper-checked`, { only: ['CardFile.java', 'Main.java'] }),
          runnable: true,
          mainClass: 'dailygrind.rewards.Main',
          output: unitOutput(`${U}/deeper-checked`),
          caption: 'A checked exception declared at the edge, then wrapped with its cause.',
        },
      ],
    },
    {
      title: 'try-with-resources, and the classic form',
      blocks: [
        {
          kind: 'prose',
          md: 'Any class that implements [[AutoCloseable]] can be opened in try-with-resources. If `close()` itself throws while another exception is already leaving the block, Java keeps the first one and attaches the second as a [[suppressed exception]], so neither is lost. Before Java 7 you wrote a [[finally block]] that called `close()` by hand, which the second half of this program shows.',
        },
        {
          kind: 'code',
          files: unitFiles(`${U}/deeper-resources`, { only: ['ReceiptPrinter.java', 'Main.java'] }),
          runnable: true,
          mainClass: 'dailygrind.rewards.Main',
          output: unitOutput(`${U}/deeper-resources`),
          caption: 'The printer closes before the catch block runs; below it, the classic try/finally.',
        },
      ],
    },
    {
      title: 'exception hierarchies',
      blocks: [
        {
          kind: 'prose',
          md: 'Larger designs give each area one base exception, such as `RewardsException`, so a caller can catch every rule violation from that area in one place, as the before-and-after showed. Keep the hierarchy shallow: a base type plus one class per rule is usually enough. [Lesson 8.4](/learn/m8/error-handling) builds a full error-handling strategy on this idea.',
        },
      ],
    },
    {
      title: 'thread safety',
      blocks: [
        {
          kind: 'prose',
          md: 'An exception travels up the call stack of the thread that threw it, never across to another thread. A task that fails on an `ExecutorService` thread surfaces later, wrapped in an `ExecutionException`, when you call `Future.get()` (lesson 9.2). Exception objects are usually immutable, so they are safe to pass between threads.',
        },
      ],
    },
  ],
  flashcards: [
    {
      front: 'Checked or unchecked: what is the difference?',
      back: 'A checked exception (Exception but not RuntimeException) must be caught or declared; an unchecked one (RuntimeException and its subclasses) need not be.',
    },
    { front: 'When should a custom exception be unchecked?', back: 'When it reports a broken rule or bad input the caller could have avoided, such as redeeming with too few stamps.' },
    { front: 'Where should an exception be caught?', back: 'At the layer that can act on it, usually the outermost one, such as the till, a controller or the driver.' },
    { front: 'Throw, or return Optional?', back: 'Optional when finding nothing is a normal answer; an exception when a rule is broken or the input is invalid.' },
    { front: 'What does try-with-resources guarantee?', back: 'close() runs as the block exits, whether it finishes or throws, and before any catch block runs.' },
    { front: 'What is failing fast?', back: 'Rejecting invalid input at once, such as a negative stamp count in the constructor, so the error shows up where it starts.' },
    { front: 'Why pass the original exception as the cause when you wrap it?', back: 'So the stack trace still shows the root failure. Without it, the real reason is lost.' },
  ],
  glossaryTerms: [
    'exception',
    'checked-exception',
    'unchecked-exception',
    'custom-exception',
    'stack',
    'stack-trace',
    'layer',
    'optional',
    'fail-fast',
    'try-with-resources',
    'autocloseable',
    'suppressed-exception',
    'finally-block',
    'exception-chaining',
    'sentinel-value',
    'lambda',
  ],
  related: ['error-handling', 'design-by-contract', 'null-object-optional', 'public-api', 'service-layer', 'layers'],
};

export default exceptionsLesson;
