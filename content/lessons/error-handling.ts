import type { DecisionNode, SequenceSpec, StandardLesson, UmlDiagram } from '../types';
import { countTouched, unitFile, unitFiles, unitOutput } from '../java';

const U = 'lessons/lesson-8-4-error-handling';

/** The pre-order family of exceptions: one abstract base, one class per kind of failure. */
const hierarchyDiagram: UmlDiagram = {
  classes: [
    { id: 'runtime', name: 'RuntimeException', kind: 'class', x: 42, y: 2, fields: [], methods: [] },
    {
      id: 'base',
      name: 'PreOrderException',
      kind: 'abstract',
      x: 34,
      y: 12,
      fields: [],
      methods: [
        { visibility: '#', name: 'PreOrderException', params: 'message', returns: '' },
        { visibility: '#', name: 'PreOrderException', params: 'message, cause', returns: '' },
      ],
    },
    { id: 'invalid', name: 'InvalidPreOrderException', kind: 'class', x: 2, y: 30, fields: [], methods: [] },
    {
      id: 'soldout',
      name: 'DrinkSoldOutException',
      kind: 'class',
      x: 36,
      y: 30,
      fields: [{ visibility: '-', name: 'drink', type: 'String', isFinal: true }],
      methods: [{ visibility: '+', name: 'drink', params: '', returns: 'String' }],
    },
    {
      id: 'notfound',
      name: 'PreOrderNotFoundException',
      kind: 'class',
      x: 68,
      y: 30,
      fields: [{ visibility: '-', name: 'preOrderId', type: 'String', isFinal: true }],
      methods: [{ visibility: '+', name: 'preOrderId', params: '', returns: 'String' }],
    },
  ],
  relations: [
    { id: 'base-runtime', from: 'base', to: 'runtime', kind: 'inheritance' },
    { id: 'invalid-base', from: 'invalid', to: 'base', kind: 'inheritance' },
    { id: 'soldout-base', from: 'soldout', to: 'base', kind: 'inheritance' },
    { id: 'notfound-base', from: 'notfound', to: 'base', kind: 'inheritance' },
  ],
};

/** A technical failure travels up: thrown low, translated at the boundary, caught high. */
const failureSequence: SequenceSpec = {
  participants: [
    { id: 'screen', label: 'screen: CounterScreen' },
    { id: 'service', label: 'service: PreOrderService' },
    { id: 'preOrders', label: 'preOrders: TillPreOrderRepository' },
    { id: 'till', label: 'till: TillConnection' },
  ],
  messages: [
    { from: 'screen', to: 'service', label: 'place("Maya", "flat white", 08:30)', kind: 'sync', caption: 'The counter screen asks the service to take Maya’s pre-order. The café’s network is down.' },
    { from: 'service', to: 'preOrders', label: 'save(P-1)', kind: 'sync', caption: 'The request is valid and the drink is in stock, so the service saves it.' },
    { from: 'preOrders', to: 'till', label: 'send("P-1;Maya;...")', kind: 'sync', caption: 'The repository sends the row to the till over the network.' },
    { from: 'till', to: 'preOrders', label: 'throws IOException', kind: 'return', caption: 'The network fails with an IOException: a technical failure, in the language of sockets.' },
    {
      from: 'preOrders',
      to: 'service',
      label: 'throws OrderSystemDownException',
      kind: 'return',
      caption: 'The repository translates it at its boundary: it throws OrderSystemDownException, a member of the pre-order family, and keeps the IOException as the cause.',
    },
    {
      from: 'service',
      to: 'screen',
      label: 'throws OrderSystemDownException',
      kind: 'return',
      caption: 'The service has nothing useful to do about it, so it lets the exception pass. The screen catches PreOrderException and tells the barista to take the order by hand.',
    },
  ],
};

/** Where to catch an exception. */
const whereToCatchTree: DecisionNode = {
  id: 'useful',
  question: 'Can this code do something useful about it?',
  options: [
    {
      label: 'Yes',
      next: {
        id: 'catch-here',
        recommendation: 'Catch the narrowest type here',
        reason: 'A screen can show a message and a retry loop can try again. Catch exactly the types you handle, such as DrinkSoldOutException, and let everything else pass.',
      },
    },
    {
      label: 'No',
      next: {
        id: 'leak',
        question: 'Would its type leak a lower layer’s details?',
        options: [
          {
            label: 'Yes',
            next: {
              id: 'translate',
              recommendation: 'Translate it at this boundary',
              reason: 'An IOException means nothing to a screen. Wrap it in an exception from your own family, keep it as the cause, and throw that.',
            },
          },
          {
            label: 'No',
            next: {
              id: 'propagate',
              recommendation: 'Let it propagate',
              reason: 'Catching only to log and rethrow, or to return null, hides the failure from the one place that can act on it.',
            },
          },
        ],
      },
    },
  ],
};

const EXAMPLE_ORDER = [
  'PreOrderService.java',
  'PreOrderException.java',
  'InvalidPreOrderException.java',
  'DrinkSoldOutException.java',
  'PreOrderNotFoundException.java',
  'CounterScreen.java',
  'PreOrder.java',
  'PreOrderRepository.java',
  'InMemoryPreOrderRepository.java',
  'Main.java',
];
const SNAPSHOT_ORDER = [
  'PreOrderService.java',
  'CounterScreen.java',
  'AppScreen.java',
  'PreOrderException.java',
  'InvalidPreOrderException.java',
  'DrinkSoldOutException.java',
  'PreOrderNotFoundException.java',
  'TooManyPreOrdersException.java',
  'PreOrder.java',
  'PreOrderRepository.java',
  'InMemoryPreOrderRepository.java',
  'PreOrderServiceTest.java',
];

const before = unitFiles(`${U}/before`, { order: SNAPSHOT_ORDER });
const beforeChanged = unitFiles(`${U}/before-changed`, { order: SNAPSHOT_ORDER });
const after = unitFiles(`${U}/after`, { order: SNAPSHOT_ORDER });
const afterChanged = unitFiles(`${U}/after-changed`, { order: SNAPSHOT_ORDER });

export const errorHandlingLesson: StandardLesson = {
  id: 'error-handling',
  module: 'm8',
  order: 4,
  number: '8.4',
  title: 'Error handling strategy',
  idea: 'Sort failures into validation errors, domain errors, technical failures and bugs; give the first three a small family of unchecked exceptions with clear messages; throw them low and catch them only where something useful can be done.',
  minutes: 14,
  prerequisites: ['exceptions', 'service-layer', 'layers'],
  outcomes: [
    'Tell a validation error from a domain error, a technical failure and a bug, and decide what each one needs.',
    'Design a small exception hierarchy with messages and fields that callers can act on.',
    'Decide where to catch, where to translate, and where to let an exception pass, without ever swallowing a bug.',
  ],
  analogy: {
    title: 'A hospital triage desk',
    body: 'At a hospital’s front desk, a triage nurse looks at each arrival and sends them to the right place: a scraped knee to the waiting room, a broken arm to X-ray, chest pain straight to the doctors. Nobody is told "something is wrong, go home", and the nurse does not try to set the arm.\n\nAn error handling strategy is that desk for your code. Each failure is sorted into a kind, labeled clearly, and sent up to the one place that can deal with it, while the rest of the code carries on with its own job.',
  },
  pain: {
    story:
      "Daily Grind's pre-order service reports trouble three different ways: a bad request throws a bare `RuntimeException`, a sold-out drink comes back as `null`, and a missing pre-order comes back as `null` too. The counter screen and the customer's app each guess what went wrong, with null checks and a catch-all.",
    code: unitFiles(`${U}/pain`, { order: [...SNAPSHOT_ORDER, 'Main.java'] }),
    changeRequest: '"Customers may have at most three pre-orders waiting. The counter screen and the app must both say so."',
    hurts: [
      'Run it: the blank name and the 9 pm pickup both print "Something went wrong", so neither the barista nor the customer learns what to fix.',
      'A new failure has no way back except one more `RuntimeException`, so both screens would have to compare its message text to tell it apart.',
      '`catch (RuntimeException e)` also catches real bugs: a `NullPointerException` inside `place` would show the same polite message and leave no trace.',
    ],
  },
  steps: [
    {
      title: 'Sort failures into kinds',
      md: 'Not every failure is the same, and each kind needs a different answer. A [[validation-error|validation error]] is a bad request, one you can reject by reading the request alone. A [[domain-error|domain error]] is a valid request the business refuses right now, a technical failure is something outside the program breaking, and a bug is our own code doing the wrong thing.',
      diagram: {
        kind: 'table',
        columns: ['Kind of failure', 'Example', 'Who can fix it', 'What the code does'],
        rows: [
          ['Validation error', 'A blank name; a pickup at 9 pm', 'The customer, by changing the request', 'Reject it at once, saying what to change'],
          ['Domain error', 'Pumpkin latte sold out; no pre-order P-9', 'Nobody right now: the café says no', 'Throw a named exception a screen can explain'],
          ['Technical failure', 'The till cannot be reached', 'Nobody in the request; try again later', 'Translate it at the boundary, keeping the cause'],
          ['Bug', 'A NullPointerException in our own code', 'The developers', 'Let it fail loudly in tests and logs'],
        ],
        caption: 'Four kinds of failure, and what the code should do about each.',
      },
    },
    {
      title: 'Give the failures a family',
      md: 'One abstract, unchecked base class, `PreOrderException`, and one small class per kind of failure: that is an [[exception-hierarchy|exception hierarchy]]. A screen can catch the whole family in one place, or pick out the kinds it treats differently. Each subclass carries the data a screen needs, such as `drink()`, so nobody has to parse a message to find out which drink ran out.',
      diagram: {
        kind: 'uml',
        diagram: hierarchyDiagram,
        caption: 'Every pre-order failure is a PreOrderException, which is a RuntimeException. OrderSystemDownException, in the next step, joins the same family.',
        title: 'The pre-order exception family',
      },
      callout: {
        tone: 'interview',
        md: 'Keep the family small: one class per failure a caller treats differently. Ten exception classes that every screen handles the same way are just noise.',
      },
    },
    {
      title: 'Translate at the boundary',
      md: 'The till’s connection throws `IOException`, a word from the network layer that means nothing to a screen. The repository catches it where it happens and throws `OrderSystemDownException` instead, passing the `IOException` in as the cause. That is [[exception-translation|exception translation]], and keeping the cause is [[exception-chaining|exception chaining]]: the customer gets plain words, and the log still shows the real reason.',
      diagram: {
        kind: 'code',
        files: unitFiles(`${U}/translation`, { only: ['TillPreOrderRepository.java', 'OrderSystemDownException.java'] }),
        runnable: false,
        caption: 'The catch in save() turns a network failure into one the rest of the app understands, keeping it as the cause.',
      },
    },
    {
      title: 'Throw low, catch high',
      md: 'Follow one technical failure up the layers. It is thrown at the bottom, translated once at the repository’s boundary, passes straight through the service, and is caught at the top by the screen, the one place that knows what to tell the barista. Nothing in between catches it, logs it or turns it into `null`.',
      diagram: { kind: 'sequence', spec: failureSequence, caption: 'An IOException leaves the till, becomes OrderSystemDownException, and reaches the screen.', title: 'Sequence of a failure travelling up the layers' },
    },
    {
      title: 'Decide where to catch',
      md: 'For every `try` you are tempted to write, ask two questions. Can this code do something useful about the failure? If not, would the exception’s type leak a lower layer’s details? Most of the time the answer is no to both, and the right move is to let the exception go.',
      diagram: { kind: 'decision', title: 'Should this code catch the exception?', tree: whereToCatchTree, caption: 'Follow the questions for one try block; the path ends with what to do.' },
    },
  ],
  example: {
    intro:
      'Ten files: the service that throws, the four classes of the exception family, the counter screen that catches, the pre-order record, its repository and a driver. Turn on line notes for the reasoning behind each line.',
    files: unitFiles(`${U}/example`, { order: EXAMPLE_ORDER }),
    mainClass: 'dailygrind.preorders.Main',
    lineNotes: {
      'dailygrind/preorders/PreOrderService.java:21': 'Validation comes first, so a bad request is rejected before anything is looked up.',
      'dailygrind/preorders/PreOrderService.java:23': 'A domain error: the request is fine, but the café cannot meet it today. It is thrown, never returned as null.',
      'dailygrind/preorders/PreOrderService.java:31': 'orElseThrow turns "not there" into a named exception in one line.',
      'dailygrind/preorders/PreOrderService.java:37': 'Validation reads only the request, so it is a static helper with no lookups.',
      'dailygrind/preorders/PreOrderService.java:45': 'A useful message says what was wrong, what is allowed and what was received.',
      'dailygrind/preorders/PreOrderException.java:4': 'Abstract and unchecked: code throws its subclasses, and callers that cannot help need not declare it.',
      'dailygrind/preorders/PreOrderException.java:9': 'The second constructor takes a cause, so a translated exception keeps the original failure.',
      'dailygrind/preorders/InvalidPreOrderException.java:4': 'One class for every validation error. The message carries the detail.',
      'dailygrind/preorders/DrinkSoldOutException.java:5': 'Data in a final field, so a screen can word its own message without parsing text.',
      'dailygrind/preorders/PreOrderNotFoundException.java:8': 'The message names the ID and suggests the likely reason.',
      'dailygrind/preorders/CounterScreen.java:18': 'Catch the specific kinds first. Java runs the first catch block that matches.',
      'dailygrind/preorders/CounterScreen.java:21': 'The screen words the sold-out case its own way, from the exception’s data.',
      'dailygrind/preorders/CounterScreen.java:22': 'The base class catches the rest of the family, including kinds added later. It does not catch bugs.',
      'dailygrind/preorders/Main.java:13': 'A blank name: a validation error, and the screen says exactly what to fix.',
      'dailygrind/preorders/Main.java:17': 'Collecting twice: a domain error with the ID in the message.',
    },
    output: unitOutput(`${U}/example`),
    notes: [
      {
        tone: 'javaNote',
        md: 'Exceptions extend `RuntimeException`, so they are unchecked: the compiler does not force every layer to declare them. A checked exception extends `Exception` instead and must be caught or declared by every method it passes through.',
      },
    ],
  },
  beforeAfter: {
    intro:
      'Here is the pre-order code written both ways, each with its test: nulls and a catch-all, and a small exception family. Then the three-order limit arrives in each.',
    changeRequest: '"Customers may have at most three pre-orders waiting. The counter screen and the app must both say so."',
    before,
    beforeChanged,
    after,
    afterChanged,
    filesTouched: { before: countTouched(before, beforeChanged), after: countTouched(after, afterChanged) },
    summary:
      'Before, the limit arrives as one more `RuntimeException`, so the service, both screens and the test change, and each screen matches on the message text. After, it is one new class, `TooManyPreOrdersException`, thrown by the service; both screens already catch `PreOrderException` and show its message, so only the service and its test change.',
  },
  exerciseId: 'error-handling-booking-exceptions',
  visualizerIds: [],
  tryIt:
    'Daily Grind’s booking service throws a bare `RuntimeException` for a bad request, returns `null` when the evening is full, and throws `IllegalStateException` for an unknown booking, while the desk hides everything behind "something went wrong". Design the booking flow’s exceptions: an abstract `BookingException` and three kinds beneath it, with messages and fields a screen can use. Then make the desk catch exactly those, so a real bug still reaches the caller.',
  whenToUse: {
    useWhen: [
      'A method can fail for a reason its caller needs to tell apart from other failures.',
      'Several front ends must show their own message for the same failure.',
      'A lower layer throws exceptions, such as `IOException`, that would leak its details upward.',
    ],
    avoidWhen: [
      'Absence is a normal answer, as in a search that may find nothing: return an `Optional` instead.',
      'Controlling ordinary flow, such as ending a loop: exceptions are for failures.',
      'A separate class for every message: if callers treat two failures the same, one class with two messages is enough.',
    ],
    costs: [
      'More small classes to name and keep in step with the rules.',
      'Unchecked exceptions are invisible in method signatures, so they must be documented and tested.',
      'Every boundary that translates exceptions needs care to keep the cause.',
    ],
    alternatives: [
      'An `Optional` for "there may be nothing here", such as a lookup by ID.',
      'A result type, such as a sealed interface with success and failure records, when failure is common and the caller must always branch.',
      'The JDK’s own exceptions, such as `IllegalArgumentException`, for programming mistakes that no screen will ever explain.',
    ],
    comparison: {
      caption: 'Four ways to report a failure, compared on what the caller learns.',
      columns: ['Approach', 'What the caller learns', 'Easy to ignore?', 'Fits'],
      rows: [
        ['Return null or false', 'That something failed, not what', 'Yes, and it fails later', 'Almost never'],
        ['One generic exception', 'Only message text', 'No, but every failure looks alike', 'Quick scripts'],
        ['An exception hierarchy', 'The kind of failure and its data', 'No', 'Interview code and most applications'],
        ['A result type', 'Success or a typed failure', 'No: the compiler makes callers branch', 'Frequent, expected failures'],
      ],
    },
  },
  inTheJdk: [
    {
      api: '`java.io.IOException` and its subclasses, such as `FileNotFoundException`',
      explanation: 'An exception hierarchy in the Java Development Kit (JDK): catch `IOException` to handle every input and output failure, or a subclass for one kind.',
    },
    {
      api: '`java.io.UncheckedIOException`',
      explanation: 'The JDK’s own exception translation: it wraps a checked `IOException` as its cause, so code such as `Files.lines` streams can throw it without a `throws` clause.',
    },
    {
      api: '`Throwable.getCause()` and the `(String message, Throwable cause)` constructors',
      explanation: 'Exception chaining, built into every exception class: the wrapped failure travels along and prints as "Caused by" in the stack trace.',
    },
    {
      api: '`IllegalArgumentException` and `IllegalStateException`',
      explanation: 'The JDK’s standard exceptions for a bad argument and an object in the wrong state, the right choice for programming mistakes inside your own code.',
    },
  ],
  interview: {
    whenToMention:
      'As soon as a method can fail for a reason the caller should know about: a full parking lot, an unknown booking, a bad request. Name the exceptions while you sketch the classes, and say where they will be caught.',
    sayItLikeThis: [
      'Failures are unchecked exceptions under one `BookingException`: `InvalidBookingException` for bad requests, and named domain errors such as `FullyBookedException`.',
      'The service never returns null and never prints. It throws, and the driver catches in one place and decides what to show.',
      'If the storage layer throws something low-level, the repository translates it and keeps the original as the cause.',
    ],
    followUps: [
      {
        q: 'Checked or unchecked exceptions?',
        a: 'Unchecked for domain errors: layers that cannot help should not have to declare them, and the driver catches them at the edge. A checked exception fits a failure the immediate caller must handle, such as a missing file, and even then many teams translate it at the boundary.',
      },
      {
        q: 'Why not return a result object instead of throwing?',
        a: 'A result type works well when failure is a frequent, expected outcome the caller must always branch on. Exceptions keep the main path clean when failure is rare. In Java interviews exceptions are the default, so use them and mention the alternative.',
      },
      {
        q: 'What makes an error message useful?',
        a: 'It says what was wrong, the value received and what is allowed: "Party size must be 1 to 8, got 12". Put the data in fields too, so a screen can word its own message, and keep stack traces and internal details out of what customers see.',
      },
    ],
    redFlags: [
      'Returning `null` or a magic value such as -1 to mean failure.',
      'A `catch (Exception e)` that logs and carries on, or returns a default.',
      '`throw new RuntimeException("error")` with no type and no detail.',
      'Translating an exception without passing the original as the cause.',
    ],
  },
  mistakes: [
    'Returning `null` or `false` for a failure, so a caller forgets to check and the error surfaces later as a `NullPointerException` far away.',
    'Catching `Exception` or `RuntimeException` in the middle of the code, which swallows bugs along with the failures you meant to handle.',
    'Throwing one generic exception for everything, so callers must read message text to tell failures apart.',
    'Wrapping a low-level exception without its cause, so the log loses the real reason.',
    'Messages that say nothing, such as "Invalid input", instead of "Pickup must be between 07:00 and 18:00, got 21:00".',
  ],
  quiz: [
    {
      kind: 'predictOutput',
      id: 'ehs-q1',
      prompt: 'One handler, three requests, two catch blocks and a finally. What does the program print?',
      snippetId: 'error-handling-catch-order',
      distractors: [
        'booked 2\nfix: party of 0\nnext\nsorry: no table for 8\nnext',
        'booked 2\nnext\nfix: party of 0\nnext\nfix: no table for 8\nnext',
        'booked 2\nnext\nsorry: party of 0\nnext\nsorry: no table for 8\nnext',
      ],
      distractorWhy: [
        '`finally` runs after every `try`, including the one that succeeded, so "next" follows "booked 2" too.',
        '`FullyBookedException` is not an `InvalidBookingException`, so the first catch block skips it and the `BookingException` block takes it.',
        'Catch blocks are tried from top to bottom, and the more specific `InvalidBookingException` block comes first, so it wins.',
      ],
      why: 'Java runs the first catch block whose type matches, which is why the specific type must come before its base. `finally` runs every time, whether the `try` succeeded or threw.',
    },
    {
      kind: 'single',
      id: 'ehs-q2',
      prompt: 'A customer asks to pick up a drink at 21:00, but the café closes at 18:00. What kind of failure is that?',
      options: [
        {
          text: 'A validation error: the request alone is out of range, whatever the café’s state',
          correct: true,
          why: 'You can reject it without looking anything up, and the customer can fix it by choosing another time.',
        },
        { text: 'A domain error, like a sold-out drink', correct: false, why: 'A sold-out drink depends on today’s stock. 21:00 is wrong every day, so the problem is in the request itself.' },
        { text: 'A technical failure', correct: false, why: 'Nothing outside the program broke. The request asked for something the rules never allow.' },
        { text: 'A bug', correct: false, why: 'The code behaved correctly by refusing. A bug is code doing the wrong thing.' },
      ],
    },
    {
      kind: 'multi',
      id: 'ehs-q3',
      prompt: 'Which of these are good places to catch `PreOrderException`?',
      options: [
        { text: 'The counter screen, which decides what to show the barista', correct: true, why: 'It can do something useful: word a message for the person at the counter.' },
        { text: 'The app’s screen, which words a message for the customer', correct: true, why: 'Another driver with its own audience, so it catches and words the failure its own way.' },
        { text: 'Inside `PreOrderService.place`, to log it and return null', correct: false, why: 'That hides the failure from the screens, the only places that can act on it.' },
        { text: 'Inside the repository, to swallow it and carry on', correct: false, why: 'The order would silently not be saved, and the customer would wait for a drink that never comes.' },
      ],
    },
    {
      kind: 'spotLines',
      id: 'ehs-q4',
      prompt: 'This receipt printer handles its errors badly. Click every line that hides a failure or loses why it happened.',
      file: unitFile(`${U}/quiz-spot`, 'ReceiptPrinter.java'),
      answerLines: [19, 27, 34, 35],
      why: {
        19: 'Turns a network failure into `false`, and the reason is gone. The caller cannot tell "printer offline" from any other problem.',
        27: 'Translating is right, but the `IOException` is dropped. Pass `e` as the cause so the log still shows why.',
        34: 'Catching `Exception` also catches bugs such as a `NullPointerException`, which should fail loudly instead.',
        35: 'Turns every failure into "there is no receipt", which is not true, and the caller will believe it.',
      },
    },
    {
      kind: 'single',
      id: 'ehs-q5',
      prompt: 'Why does `DrinkSoldOutException` have a `drink()` method as well as a message?',
      options: [
        {
          text: 'So each screen can word its own message from the data, without parsing the message text',
          correct: true,
          why: 'The counter offers a flat white and the app apologizes; both read `e.drink()`.',
        },
        { text: 'Exceptions cannot carry messages', correct: false, why: 'They can: `getMessage()` returns one. The field adds data a screen can use directly.' },
        { text: 'It makes the exception checked', correct: false, why: 'Checked or unchecked depends only on the superclass. Extra methods change nothing.' },
        { text: 'Java requires an accessor for every exception', correct: false, why: 'There is no such rule. It is a design choice made for the callers’ sake.' },
      ],
    },
  ],
  takeaways: [
    'Sort failures into validation errors, domain errors, technical failures and bugs, and give the first three their own exception types under one base.',
    'Throw low, catch high: services throw and never return null, drivers catch the narrowest types they can handle, and bugs are left to fail loudly.',
    'Write messages that say what was wrong, the value and what is allowed, and translate low-level exceptions at the boundary, keeping the cause.',
  ],
  deeper: [
    {
      title: 'checked exceptions, and when they fit',
      blocks: [
        {
          kind: 'prose',
          md: 'A [[checked-exception|checked exception]] forces every caller to catch or declare it, which suits a failure the immediate caller can and must handle, such as a file that may be missing. For domain errors in layered code, that force becomes noise: every layer between the service and the driver would declare it. That is why this module uses [[unchecked-exception|unchecked exceptions]] for its families, and why the JDK added `UncheckedIOException` to carry checked ones through streams.',
        },
      ],
    },
    {
      title: 'result types instead of exceptions',
      blocks: [
        {
          kind: 'prose',
          md: 'Some designs return a result instead of throwing: a sealed interface `PlaceResult` permitting two records, `Placed` and `Rejected`. The compiler then makes every caller handle both, which suits failures that are frequent and expected, such as a payment that is often declined. With Java 21, a `switch` with record patterns reads such a result neatly; on Java 17, use `instanceof` patterns. Interviewers accept either, as long as you choose one style and use it everywhere.',
        },
      ],
    },
    {
      title: 'thread safety',
      blocks: [
        {
          kind: 'prose',
          md: 'An exception object belongs to the thread that throws it, so it needs no locking, but its fields should still be `final` so that it never changes after it is built. Never keep one exception instance in a `static` field and throw it again from several threads: the stack trace would be wrong and the object would be shared. Build a new one at each `throw`.',
        },
      ],
    },
    {
      title: 'multi-catch and the classic form',
      blocks: [
        {
          kind: 'prose',
          md: 'Since Java 7, one block can catch several unrelated types: `catch (InvalidPreOrderException | DrinkSoldOutException e)`. Before that, each type needed its own block with the same body. Exception chaining is older still: the `(message, cause)` constructors and `getCause()` have been in every exception class since Java 1.4.',
        },
        {
          kind: 'callout',
          tone: 'simplification',
          md: 'The example shows exception messages straight to the barista. A public website would map each kind to its own wording and log the details, so internal text never reaches a customer.',
        },
      ],
    },
  ],
  flashcards: [
    { front: 'Validation error or domain error: how do you tell them apart?', back: 'A validation error can be rejected by reading the request alone; a domain error is a valid request the business refuses right now.' },
    { front: 'Why put a feature’s exceptions under one base class?', back: 'Callers can catch every failure of the feature in one place, or pick out each kind on its own.' },
    { front: 'Where should an exception be caught?', back: 'Where something useful can be done about it, usually the driver or a screen. Services throw and let it pass.' },
    { front: 'What is exception translation?', back: 'Catching a low-level exception at a layer boundary and throwing one from your own family, with the original as its cause.' },
    { front: 'What makes an error message useful?', back: 'It says what was wrong, the value received and what is allowed: "Party size must be 1 to 8, got 12".' },
    { front: 'Why is catch (Exception e) a red flag?', back: 'It catches bugs along with the expected failures, so real problems hide behind polite messages.' },
    { front: 'Why does the specific catch block come before the general one?', back: 'Java runs the first block that matches, and javac rejects a specific block placed after its base.' },
  ],
  glossaryTerms: [
    'validation-error',
    'domain-error',
    'exception-hierarchy',
    'exception-translation',
    'exception-chaining',
    'custom-exception',
    'unchecked-exception',
    'checked-exception',
    'illegal-argument-exception',
    'illegal-state-exception',
    'fail-fast',
    'driver',
    'service',
    'layer',
    'thread-safe',
  ],
  related: ['exceptions', 'service-layer', 'repositories', 'design-by-contract', 'sealed-pattern-matching', 'testing-demoing'],
};

export default errorHandlingLesson;
