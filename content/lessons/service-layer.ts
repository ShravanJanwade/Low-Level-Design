import type { DecisionNode, SequenceSpec, StandardLesson, UmlDiagram } from '../types';
import { countTouched, unitFile, unitFiles, unitOutput } from '../java';

const U = 'lessons/lesson-8-3-service-layer';

/** The thin service and the rich booking: the service holds collaborators, the booking holds the rules. */
const conductorDiagram: UmlDiagram = {
  classes: [
    {
      id: 'service',
      name: 'CancellationService',
      kind: 'class',
      x: 2,
      y: 2,
      fields: [
        { visibility: '-', name: 'bookings', type: 'BookingRepository', isFinal: true },
        { visibility: '-', name: 'payments', type: 'Payments', isFinal: true },
        { visibility: '-', name: 'notifier', type: 'Notifier', isFinal: true },
        { visibility: '-', name: 'clock', type: 'Clock', isFinal: true },
      ],
      methods: [{ visibility: '+', name: 'cancel', params: 'bookingId: String', returns: 'long' }],
    },
    {
      id: 'booking',
      name: 'Booking',
      kind: 'record',
      x: 66,
      y: 2,
      fields: [
        { visibility: '-', name: 'id', type: 'String', isFinal: true },
        { visibility: '-', name: 'customer', type: 'String', isFinal: true },
        { visibility: '-', name: 'start', type: 'LocalDateTime', isFinal: true },
        { visibility: '-', name: 'depositCents', type: 'long', isFinal: true },
      ],
      methods: [
        { visibility: '+', name: 'hasStarted', params: 'now', returns: 'boolean' },
        { visibility: '+', name: 'refundCents', params: 'cancelledAt', returns: 'long' },
      ],
    },
    {
      id: 'repo',
      name: 'BookingRepository',
      kind: 'interface',
      x: 2,
      y: 30,
      fields: [],
      methods: [
        { visibility: '+', name: 'findById', params: 'id: String', returns: 'Optional<Booking>', isAbstract: true },
        { visibility: '+', name: 'save', params: 'booking: Booking', returns: 'void', isAbstract: true },
        { visibility: '+', name: 'delete', params: 'id: String', returns: 'boolean', isAbstract: true },
      ],
    },
    {
      id: 'payments',
      name: 'Payments',
      kind: 'interface',
      x: 60,
      y: 30,
      fields: [],
      methods: [{ visibility: '+', name: 'refund', params: 'customer, cents', returns: 'void', isAbstract: true }],
    },
    {
      id: 'notifier',
      name: 'Notifier',
      kind: 'interface',
      x: 60,
      y: 44,
      fields: [],
      methods: [{ visibility: '+', name: 'bookingCancelled', params: 'booking, refund', returns: 'void', isAbstract: true }],
    },
  ],
  relations: [
    { id: 's-booking', from: 'service', to: 'booking', kind: 'dependency', label: 'asks' },
    { id: 's-repo', from: 'service', to: 'repo', kind: 'association', navigable: true, label: 'bookings', toMultiplicity: '1' },
    { id: 's-payments', from: 'service', to: 'payments', kind: 'association', navigable: true, label: 'payments', toMultiplicity: '1' },
    { id: 's-notifier', from: 'service', to: 'notifier', kind: 'association', navigable: true, label: 'notifier', toMultiplicity: '1', fromSide: 'right', toSide: 'left' },
  ],
};

/** One cancellation, cue by cue. */
const cancelSequence: SequenceSpec = {
  participants: [
    { id: 'main', label: 'main: Main' },
    { id: 'service', label: 'service: CancellationService' },
    { id: 'bookings', label: 'bookings: InMemoryBookingRepository' },
    { id: 'booking', label: 'booking: Booking' },
    { id: 'payments', label: 'payments: Payments' },
    { id: 'notifier', label: 'notifier: Notifier' },
  ],
  messages: [
    { from: 'main', to: 'service', label: 'cancel("B-1")', kind: 'sync', caption: 'It is Thursday, 6 pm. Main asks the service to cancel Maya’s Saturday booking.' },
    { from: 'service', to: 'bookings', label: 'findById("B-1")', kind: 'sync', caption: 'First cue: the repository fetches the booking.' },
    { from: 'bookings', to: 'service', label: 'Optional[B-1]', kind: 'return', caption: 'Found. A missing booking would throw BookingNotFoundException and stop the use case here.' },
    { from: 'service', to: 'booking', label: 'hasStarted(now)', kind: 'sync', caption: 'The service asks the booking, not the calendar, whether it has started.' },
    { from: 'booking', to: 'service', label: 'false', kind: 'return', caption: 'Saturday evening is still ahead.' },
    { from: 'service', to: 'booking', label: 'refundCents(now)', kind: 'sync', caption: 'The refund rule lives on Booking. The service asks for the answer.' },
    { from: 'booking', to: 'service', label: '3000', kind: 'return', caption: 'Forty-nine hours’ notice is more than 24, so the whole deposit comes back.' },
    { from: 'service', to: 'bookings', label: 'delete("B-1")', kind: 'sync', caption: 'Only now, with every rule checked, does anything change.' },
    { from: 'bookings', to: 'service', label: 'true', kind: 'return', caption: 'The booking is gone.' },
    { from: 'service', to: 'payments', label: 'refund("Maya", 3000)', kind: 'sync', caption: 'The card refund. The service has no idea how cards work.' },
    { from: 'payments', to: 'service', label: '', kind: 'return', caption: 'Done.' },
    { from: 'service', to: 'notifier', label: 'bookingCancelled(B-1, 3000)', kind: 'sync', caption: 'Tell Maya. The service passes the facts; the notifier picks the words.' },
    { from: 'notifier', to: 'service', label: '', kind: 'return', caption: 'Sent.' },
    { from: 'service', to: 'main', label: '3000', kind: 'return', caption: 'The service returns the refund. It decided nothing; it kept time.' },
  ],
};

/** Where a line of logic belongs. */
const whereItGoesTree: DecisionNode = {
  id: 'swap',
  question: 'Does the café want to swap this rule?',
  options: [
    {
      label: 'Yes',
      next: {
        id: 'strategy',
        recommendation: 'A strategy behind an interface',
        reason: 'A rule with several versions, such as how big a deposit is, goes behind an interface like DepositPolicy, and the driver picks the version.',
      },
    },
    {
      label: 'No',
      next: {
        id: 'one-object',
        question: 'Does it decide something about one object?',
        options: [
          {
            label: 'Yes',
            next: {
              id: 'method',
              recommendation: 'A method on that object',
              reason: 'hasStarted and refundCents read only the booking’s own fields, so they live on Booking, where every use case can ask.',
            },
          },
          {
            label: 'No',
            next: {
              id: 'side-effects',
              question: 'Does it fetch, save, pay or notify?',
              options: [
                {
                  label: 'Yes',
                  next: {
                    id: 'service',
                    recommendation: 'A step in the service',
                    reason: 'Fetching, saving, refunding and notifying in the right order is orchestration, the service’s real job.',
                  },
                },
                {
                  label: 'No',
                  next: {
                    id: 'domain-service',
                    recommendation: 'A domain service',
                    reason: 'A rule that weighs several objects, such as moving a deposit between two bookings, goes in a stateless domain service. Wording and formatting are different again: they belong to the driver.',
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

const EXAMPLE_ORDER = [
  'CancellationService.java',
  'Booking.java',
  'RefundQuote.java',
  'BookingRepository.java',
  'InMemoryBookingRepository.java',
  'Payments.java',
  'Notifier.java',
  'BookingNotFoundException.java',
  'Main.java',
];
const SNAPSHOT_ORDER = [...EXAMPLE_ORDER, 'BookingTest.java', 'CancellationServiceTest.java', 'RefundQuoteTest.java'];

const before = unitFiles(`${U}/before`, { order: SNAPSHOT_ORDER });
const beforeChanged = unitFiles(`${U}/before-changed`, { order: SNAPSHOT_ORDER });
const after = unitFiles(`${U}/after`, { order: SNAPSHOT_ORDER });
const afterChanged = unitFiles(`${U}/after-changed`, { order: SNAPSHOT_ORDER });

export const serviceLayerLesson: StandardLesson = {
  id: 'service-layer',
  module: 'm8',
  order: 3,
  number: '8.3',
  title: 'The service layer',
  idea: 'A service method runs one use case by calling repositories, domain objects and outside systems in the right order, while the business rules stay on the domain objects they are about.',
  minutes: 13,
  prerequisites: ['layers', 'repositories', 'tell-dont-ask'],
  outcomes: [
    'Split a long service method into orchestration, which stays in the service, and business rules, which move to domain objects.',
    'Write a thin, stateless service that checks every rule before it changes anything.',
    'Test the rules on the domain objects alone, and the service with in-memory repositories and fakes.',
  ],
  analogy: {
    title: 'A conductor and an orchestra',
    body: 'A conductor never plays the violin. They know the score, cue each section at the right moment and keep everyone in time, and the violinists decide how to bow and the oboist how to breathe. Swap in a new violinist and the conductor’s job does not change.\n\nA service is the conductor of one use case. It cues the repository, asks the domain objects to decide, calls the payments and the notifier in order, and never plays their parts.',
  },
  pain: {
    story:
      "Daily Grind's `CancellationService` does everything inside `cancel`: it finds the booking, reads the clock, works out the refund from the hours of notice, refunds the card and words the text. The website's `RefundQuote` needs the same refund rule, so it has a copy of its own. `Booking` is only data.",
    code: unitFiles(`${U}/pain`, { order: EXAMPLE_ORDER }),
    changeRequest: '"From next month, 48 hours\' notice gets the whole deposit back, 24 to 48 hours gets half, and less gets nothing."',
    hurts: [
      'The refund rule lives in two services, so the new tiers must be written twice, and a slip in either one makes the website quote one amount while the till refunds another.',
      '`cancel` mixes the rule with fetching, deleting, paying and wording, so a change to any one of them edits the same method.',
      'Testing the rule means building a whole service with a repository, payments and a notifier, just to check one `if`.',
    ],
  },
  steps: [
    {
      title: 'Tell the conducting from the playing',
      md: 'Read the fat `cancel()` line by line and ask of each one: is this deciding something, or making something happen? Deciding, such as how much of the deposit comes back, is a business rule. Making things happen in order, find, delete, refund, tell, is [[orchestration]], the [[service]]’s real job.',
      diagram: {
        kind: 'table',
        columns: ['Line in cancel()', 'Kind', 'Where it belongs'],
        rows: [
          ['Find the booking', 'Orchestration', 'The service, through the repository'],
          ['Has it started yet?', 'Business rule', 'Booking.hasStarted(now)'],
          ['How much comes back?', 'Business rule', 'Booking.refundCents(now)'],
          ['Delete the booking', 'Orchestration', 'The service, through the repository'],
          ['Refund the card', 'Orchestration', 'The service, through Payments'],
          ['Tell the customer', 'Orchestration', 'The service, through Notifier'],
          ['Word the text message', 'Presentation', 'The notifier’s implementation, at the edge'],
        ],
        caption: 'Two lines of the old cancel() were rules. The rest was the service doing its job, plus one line of wording.',
      },
    },
    {
      title: 'Put each rule on the object it is about',
      md: 'A rule about a booking belongs on `Booking`: `hasStarted(now)` and `refundCents(now)`. The [[domain-model|domain model]] is now more than data, and every [[use-case|use case]] that needs a rule asks the same object, so the cancellation and the website’s quote can never disagree. The service keeps only the collaborators it cues.',
      diagram: {
        kind: 'uml',
        diagram: conductorDiagram,
        caption: 'CancellationService holds interfaces and asks Booking for decisions. RefundQuote, left out to keep the picture small, asks Booking the same way.',
        title: 'A thin service and a booking that knows its rules',
      },
      callout: {
        tone: 'mistake',
        md: 'Records with every rule written in the services are an [[anemic-model|anemic domain model]]. The objects look tidy, but each rule gets copied into whichever service needs it next.',
      },
    },
    {
      title: 'Watch the service conduct one cancellation',
      md: 'Step through Maya’s cancellation. The service fetches, asks, and only then acts: every rule is checked before anything changes, so a booking that has started is never half cancelled. Notice how little the service itself decides.',
      diagram: { kind: 'sequence', spec: cancelSequence, caption: 'Four cues: the repository, the booking, the payments and the notifier.', title: 'Sequence of one cancellation' },
    },
    {
      title: 'Decide where each line goes',
      md: 'When you write a new use case, sort each piece of logic before you type it. Rules that vary become strategies, rules about one object become its methods, and the fetching, saving and sending that is left is orchestration for the service. A rule that weighs several objects goes in a stateless [[domain-service|domain service]].',
      diagram: { kind: 'decision', title: 'Where does this logic go?', tree: whereItGoesTree, caption: 'Follow the questions for one piece of logic; the path ends with its home.' },
    },
    {
      title: 'Test the rule alone, and the service with fakes',
      md: 'With the rule on `Booking`, its test is three lines: build a booking, ask it, check the answer. The service test checks the cues instead, with a real in-memory repository and two lambdas that record what they were asked to do. Neither test needs a database, a card company or a phone.',
      diagram: {
        kind: 'code',
        files: unitFiles(`${U}/after`, { only: ['BookingTest.java', 'CancellationServiceTest.java'] }),
        runnable: false,
        caption: 'The rule is tested on Booking alone; the service is tested for its cues.',
      },
    },
  ],
  example: {
    intro:
      'Nine files: the cancellation service, the `Booking` record with its two rules, the website’s quote, the interfaces the service cues, an in-memory repository, an exception and a driver. Turn on line notes for the reasoning behind each line.',
    files: unitFiles(`${U}/example`, { order: EXAMPLE_ORDER }),
    mainClass: 'dailygrind.bookings.Main',
    lineNotes: {
      'dailygrind/bookings/CancellationService.java:9': 'Every field is a collaborator, private and final. The service keeps nothing about any one booking between calls.',
      'dailygrind/bookings/CancellationService.java:21': 'One public method per use case.',
      'dailygrind/bookings/CancellationService.java:22': 'First cue: the repository fetches. A missing booking stops everything before any change.',
      'dailygrind/bookings/CancellationService.java:23': 'The time comes from the injected clock, so a test can cancel at any moment it likes.',
      'dailygrind/bookings/CancellationService.java:24': 'The service asks the booking. It never compares dates itself.',
      'dailygrind/bookings/CancellationService.java:27': 'The refund rule lives on Booking. The service only asks for the answer.',
      'dailygrind/bookings/CancellationService.java:29': 'State changes only after every rule has been checked. If another till deleted the booking first, delete says false and the card is not refunded twice.',
      'dailygrind/bookings/CancellationService.java:33': 'The service does not know how card refunds work; Payments does.',
      'dailygrind/bookings/CancellationService.java:35': 'It reports what happened, not how to say it. The notifier picks the words.',
      'dailygrind/bookings/Booking.java:9': 'The rule’s one number has a name, so a change to the notice period is easy to find.',
      'dailygrind/bookings/Booking.java:24': 'A fact about this booking, answered from its own fields.',
      'dailygrind/bookings/Booking.java:29': 'The refund rule, written once. The cancellation and the website’s quote both call it.',
      'dailygrind/bookings/Booking.java:30': 'Duration measures the exact notice, so 23 hours and 59 minutes does not count as 24 hours.',
      'dailygrind/bookings/RefundQuote.java:19': 'The website asks the same rule, so the quote and the refund can never disagree.',
      'dailygrind/bookings/Notifier.java:5': 'The service passes facts: which booking, how much back. The wording belongs at the edge.',
      'dailygrind/bookings/Main.java:16': 'In the demo, a lambda stands in for the card company. Payments has one method, so a lambda is enough.',
      'dailygrind/bookings/Main.java:19': 'Main wires the service with its four collaborators: it is the composition root.',
    },
    output: unitOutput(`${U}/example`),
    notes: [
      {
        tone: 'javaNote',
        md: 'To keep each file short, this lesson puts everything in one package; in a full solution the service, the model and the repository each go in their package from lesson 8.1. A record may declare static fields and methods, which is how `Booking` holds its rules and its named notice period.',
      },
    ],
  },
  beforeAfter: {
    intro:
      'Here is the cancellation code written both ways, each with its tests: services that each work out the refund, and services that ask `Booking`. Then the refund tiers change in each.',
    changeRequest: '"From next month, 48 hours\' notice gets the whole deposit back, 24 to 48 hours gets half, and less gets nothing."',
    before,
    beforeChanged,
    after,
    afterChanged,
    filesTouched: { before: countTouched(before, beforeChanged), after: countTouched(after, afterChanged) },
    summary:
      'Before, the new tiers go into both `CancellationService` and `RefundQuote`, and both of their tests gain a half-refund case. After, they go into `Booking.refundCents` and its test. Neither service changes, because neither ever knew the rule.',
  },
  exerciseId: 'service-layer-book',
  visualizerIds: [],
  tryIt:
    'Now conduct a use case yourself. `BookingService.book()` is empty, while the rules it needs already live in `Table`, `FloorPlan` and a deposit policy. Write the method as a sequence of cues: check the time, find the taken tables, ask the floor plan, price the deposit, save and confirm. Design checks make sure the service asks the floor plan instead of comparing seats itself.',
  whenToUse: {
    useWhen: [
      'A use case touches several objects or outside systems: storage, payments, messages.',
      'Several front ends, such as the till and the website, run the same use cases.',
      'Steps must happen in a set order, with every rule checked before anything changes.',
    ],
    avoidWhen: [
      'The logic is a rule about one object: put it on that object instead.',
      'A tiny program with a single use case, where a service class adds a file and nothing else.',
      'A service method that only passes a call through to a repository, with nothing to coordinate.',
    ],
    costs: [
      'Another class between the driver and the domain.',
      'Services tend to grow; without care they swallow the rules and leave the domain objects empty.',
      'Coordination spread across many small services can be harder to follow than one long method.',
    ],
    alternatives: [
      'Richer domain objects that do more themselves, with a thinner service on top.',
      'A [[domain-service|domain service]] for a rule that spans several objects.',
      'One small handler class per use case, instead of one service with many methods.',
    ],
    comparison: {
      caption: 'Three ways to organize use cases, compared on where the rules end up.',
      columns: ['Approach', 'Where rules live', 'Reusing a rule', 'Testing a rule'],
      rows: [
        ['Fat service, anemic model', 'Inside service methods', 'Copied into each service', 'Only through a whole service'],
        ['Thin service, rich model', 'On the domain objects', 'Every use case asks the same object', 'A plain unit test of the object'],
        ['Transaction script', 'One procedure per use case', 'Shared helper methods, if any', 'Through the procedure'],
      ],
    },
  },
  inTheJdk: [
    {
      api: '`java.time.Clock` and `LocalDateTime.now(clock)`',
      explanation: 'Services ask an injected clock for the time, so a cancellation can be tested at any moment. The Java Development Kit (JDK) designed `Clock` for exactly this.',
    },
    {
      api: '`java.time.Duration.between`',
      explanation: 'The kind of small, exact calculation a domain rule is built from: `Booking.refundCents` uses it to measure notice to the second.',
    },
    {
      api: '`Optional.orElseThrow(Supplier)`',
      explanation: 'The one-line guard at the top of most service methods: fetch, and stop the use case with a clear exception if nothing came back.',
    },
    {
      api: "Spring's `@Service` and `@Transactional`",
      explanation: 'The Spring Framework marks service classes with `@Service`, and `@Transactional` on a service method makes the whole method one database transaction, which is why the service method is the natural unit of work.',
    },
  ],
  interview: {
    whenToMention:
      'When you write the first method that does real work, such as `book` or `cancel`. Say that the service runs the use case in order and that the rules live on the domain objects; interviewers probe for exactly this split.',
    sayItLikeThis: [
      '`CancellationService.cancel` finds the booking, asks it for the refund, deletes it, refunds the card and tells the customer. It decides nothing itself.',
      'The refund rule lives on `Booking`, so the website’s quote and the cancellation run the same code.',
      'The service is stateless: its collaborators come in through the constructor, so one instance serves every request.',
    ],
    followUps: [
      {
        q: 'What is the difference between a service and a domain object?',
        a: 'A domain object holds state and the rules about that state, like `Booking.refundCents`. A service holds no state of its own; it runs a use case by calling repositories, domain objects and outside systems in order.',
      },
      {
        q: 'What if the refund succeeds but sending the text fails?',
        a: 'Decide which steps must succeed together. Here the delete and the refund matter, and the text is best effort, so a failed text is logged and retried rather than undoing the refund. With a real database, the delete and a record of the refund would share one transaction.',
      },
      {
        q: 'When would you use a domain service?',
        a: 'When a rule weighs several objects and belongs to none of them, such as moving a deposit from one booking to another. It is still a rule, so it lives with the model, stateless, with no repositories or messages.',
      },
    ],
    redFlags: [
      'Service methods full of `if` statements on the fields of a record.',
      'The same rule worked out in two services.',
      'A service that keeps the details of the current request in its fields.',
      'Domain objects that are only getters and setters, with every rule in a service.',
    ],
  },
  mistakes: [
    'Letting rules pile up in the services while the domain objects shrink to getters: an anemic domain model.',
    'Changing state before checking the rules, so a cancellation that fails halfway has already deleted the booking.',
    'Keeping per-request data in service fields, which breaks the moment two requests run at once.',
    'Services calling services for every small thing until they form a tangle. Share rules through the domain objects instead.',
    'Creating collaborators inside the service instead of receiving them, which makes the use case impossible to test with fakes.',
  ],
  quiz: [
    {
      kind: 'predictOutput',
      id: 'svc-q1',
      prompt: 'A cancel method checks the booking’s rules and then acts. What does the program print?',
      snippetId: 'service-layer-cancel-order',
      distractors: [
        'found B-1\ndeleted B-1\nrefunded 3000\nfound B-2\ndeleted B-2\nrefunded 0\nfound B-3\nB-3 has started',
        'found B-1\ndeleted B-1\nrefunded 3000\nfound B-2\ndeleted B-2\nfound B-3\ndeleted B-3\nB-3 has started',
        'found B-1\ndeleted B-1\nrefunded 3000\nfound B-2\ndeleted B-2\nrefunded 3000\nfound B-3\nB-3 has started',
      ],
      distractorWhy: [
        'B-2’s refund is 0, and `cancel` refunds only when there is something to pay, so no "refunded" line appears for it.',
        '`hasStarted` is checked before anything changes, so the exception stops B-3 before the delete.',
        'Two hours is less than 24 hours’ notice, so `refundCents` returns 0 for B-2.',
      ],
      why: 'Each cancellation asks the booking before it acts. B-1 has 30 hours’ notice, so it is deleted and refunded; B-2 has two hours, so it is deleted with no refund; B-3 has started, so the exception stops it before anything changes.',
    },
    {
      kind: 'single',
      id: 'svc-q2',
      prompt: 'Where should the rule "with 24 hours’ notice, the whole deposit comes back" live?',
      options: [
        {
          text: 'On `Booking`, as `refundCents(cancelledAt)`',
          correct: true,
          why: 'It reads only the booking’s own start time and deposit, and every use case that needs it can ask the booking.',
        },
        { text: 'In `CancellationService.cancel`', correct: false, why: 'Then the website’s quote needs a copy of its own, and the two copies drift apart.' },
        { text: 'In the `Notifier`', correct: false, why: 'The notifier tells customers what happened. It should never decide what happens.' },
        { text: 'In `BookingRepository`', correct: false, why: 'Storage stores and finds. A rule hidden there is hard to find and cannot be tested alone.' },
      ],
    },
    {
      kind: 'multi',
      id: 'svc-q3',
      prompt: 'Which of these steps in `cancel` are orchestration, the service’s own job?',
      options: [
        { text: 'Fetch the booking from the repository', correct: true, why: 'Fetching what the use case needs is the first cue a service gives.' },
        { text: 'Refund the card through `Payments`', correct: true, why: 'Calling the outside world at the right moment is orchestration.' },
        { text: 'Tell the customer through `Notifier`', correct: true, why: 'The service decides when to notify; the notifier decides how.' },
        { text: 'Work out how much of the deposit comes back', correct: false, why: 'That is a business rule, and `Booking.refundCents` decides it.' },
        { text: 'Decide whether the booking has started', correct: false, why: 'A fact about the booking, answered by `Booking.hasStarted`.' },
      ],
    },
    {
      kind: 'spotLines',
      id: 'svc-q4',
      prompt: 'This service moves a booking to a new time. Click the lines that are business rules the service should be asking a domain object or a strategy about.',
      file: unitFile(`${U}/quiz-spot`, 'MoveService.java'),
      answerLines: [21, 24, 28],
      why: {
        21: 'How much notice a move needs is a rule about the booking. Ask the booking, so every use case that moves or cancels shares one answer.',
        24: 'Opening hours are a rule of the café, not of this one use case. A value object or the floor plan should own them.',
        28: 'A Saturday surcharge is a deposit rule, and deposit rules vary, so it belongs in a `DepositPolicy` strategy.',
      },
    },
    {
      kind: 'single',
      id: 'svc-q5',
      prompt: 'Why should a service keep no per-request data in its fields?',
      options: [
        {
          text: 'One service object serves every request, so two requests at once would overwrite each other’s data',
          correct: true,
          why: 'Keep a booking’s details in local variables, and one instance can safely serve every till and thread.',
        },
        { text: 'Fields make the service slower', correct: false, why: 'Reading a field is as fast as reading a local variable. The problem is sharing, not speed.' },
        { text: 'Java does not allow fields in services', correct: false, why: 'Services do have fields: their collaborators, set once in the constructor and never changed.' },
        { text: 'Fields cannot be tested', correct: false, why: 'Tests can observe state through methods. The danger is two callers sharing one changing value.' },
      ],
    },
  ],
  takeaways: [
    'A service method runs one use case: fetch, ask the domain, then act, save, notify and return.',
    'Business rules live on the domain objects they are about, so every use case shares one copy and can test it alone.',
    'Keep services stateless and give them interfaces, so one instance serves every request and tests can hand in fakes.',
  ],
  deeper: [
    {
      title: 'anemic and rich domain models',
      blocks: [
        {
          kind: 'prose',
          md: 'Martin Fowler named the anemic domain model an anti-pattern: objects with data and no behavior, and services that do all the thinking. A rich model goes too far when an entity starts calling repositories or sending messages, so keep the line where this lesson draws it: decisions on the objects, coordination in the service.',
        },
      ],
    },
    {
      title: 'transactions and the unit of work',
      blocks: [
        {
          kind: 'prose',
          md: 'A service method is the natural boundary of a transaction: either every change in `cancel` happens, or none does. With a database, the service opens the transaction, the repositories work inside it, and an exception rolls it back; frameworks such as Spring do this with `@Transactional`. Outside calls, such as a card refund, cannot be rolled back, which is why the service checks every rule first and calls them last.',
        },
        {
          kind: 'callout',
          tone: 'simplification',
          md: 'Here a refund never fails and a text always arrives. Real payment providers time out and decline, so a real `cancel` must decide what happens to a booking whose refund did not go through.',
        },
      ],
    },
    {
      title: 'thread safety',
      blocks: [
        {
          kind: 'prose',
          md: 'A [[stateless]] service is [[thread-safe]] as long as its collaborators are: every request gets its own local variables, and the fields never change after the constructor. The risk moves to sequences of calls: two tills cancelling the same booking at the same moment can both find it. That is why `cancel` checks what `delete` returns; a `ConcurrentHashMap` removes a key for only one caller, so only one till goes on to refund the card.',
        },
      ],
    },
    {
      title: 'records, java.time and the classic form',
      blocks: [
        {
          kind: 'prose',
          md: '`Booking` is a record with methods, which needs Java 16 or later; on older Java it is a final class with the same methods. `Clock`, `Duration` and `LocalDateTime` arrived with `java.time` in Java 8. Before that, code passed `long` milliseconds around and wrapped `System.currentTimeMillis()` in its own small interface to make time testable.',
        },
      ],
    },
  ],
  flashcards: [
    { front: 'What does a service method do?', back: 'It runs one use case: fetch what it needs, ask the domain objects to decide, then save, call outside systems and notify, in order.' },
    { front: 'Where do business rules belong?', back: 'On the domain objects they are about, such as Booking.refundCents, or in a strategy when the rule varies.' },
    { front: 'What is an anemic domain model?', back: 'Domain objects with data but no behavior, so every rule lives in services and gets copied between them.' },
    { front: 'Why check every rule before changing anything?', back: 'So a use case that fails stops cleanly, with nothing half done.' },
    { front: 'Why keep a service stateless?', back: 'One instance serves every request; per-request data lives in local variables, never in fields.' },
    { front: 'How do you test a service?', back: 'With an in-memory repository and simple fakes, often lambdas, that record what the service asked them to do.' },
  ],
  glossaryTerms: [
    'service',
    'orchestration',
    'use-case',
    'domain-model',
    'anemic-model',
    'domain-service',
    'tell-dont-ask',
    'stateless',
    'repository',
    'clock',
    'test-double',
    'strategy-pattern',
    'composition-root',
    'thread-safe',
    'layered-architecture',
  ],
  related: ['layers', 'repositories', 'error-handling', 'domain-events', 'tell-dont-ask', 'entities-value-objects'],
};

export default serviceLayerLesson;
