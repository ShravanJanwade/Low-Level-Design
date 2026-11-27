import type { SequenceSpec, StandardLesson, UmlDiagram } from '../types';
import { countTouched, unitFile, unitFiles, unitOutput } from '../java';

const U = 'lessons/lesson-2-11-public-api';

/** The confusing queue: a flag argument and a method that answers and changes at once. */
const flagQueueDiagram: UmlDiagram = {
  classes: [
    {
      id: 'queue',
      name: 'PickupQueue',
      kind: 'class',
      x: 2,
      y: 2,
      fields: [
        { visibility: '-', name: 'priority', type: 'List<String>', isFinal: true },
        { visibility: '-', name: 'regular', type: 'List<String>', isFinal: true },
      ],
      methods: [
        { visibility: '+', name: 'add', params: 'order: String, isPriority: boolean', returns: 'void' },
        { visibility: '+', name: 'next', params: '', returns: 'String' },
      ],
    },
  ],
  relations: [],
};

/** The redesigned queue: named ways in, one query, one command. */
const namedQueueDiagram: UmlDiagram = {
  classes: [
    {
      id: 'queue',
      name: 'PickupQueue',
      kind: 'class',
      x: 2,
      y: 2,
      fields: [
        { visibility: '-', name: 'preOrders', type: 'Deque<String>', isFinal: true },
        { visibility: '-', name: 'walkIns', type: 'Deque<String>', isFinal: true },
      ],
      methods: [
        { visibility: '+', name: 'addWalkIn', params: 'orderNumber: String', returns: 'void' },
        { visibility: '+', name: 'addPreOrder', params: 'orderNumber: String', returns: 'void' },
        { visibility: '+', name: 'nextUp', params: '', returns: 'Optional<String>' },
        { visibility: '+', name: 'handOverNext', params: '', returns: 'void' },
        { visibility: '+', name: 'waitingCount', params: '', returns: 'int' },
      ],
    },
  ],
  relations: [],
};

/** Discount: a private constructor and two static factory methods (underlined). */
const discountDiagram: UmlDiagram = {
  classes: [
    {
      id: 'discount',
      name: 'Discount',
      kind: 'class',
      x: 2,
      y: 2,
      fields: [
        { visibility: '-', name: 'amount', type: 'long', isFinal: true },
        { visibility: '-', name: 'percent', type: 'boolean', isFinal: true },
      ],
      methods: [
        { visibility: '-', name: 'Discount', params: 'amount: long, percent: boolean', returns: '' },
        { visibility: '+', name: 'percentOff', params: 'percent: long', returns: 'Discount', isStatic: true },
        { visibility: '+', name: 'centsOff', params: 'cents: long', returns: 'Discount', isStatic: true },
        { visibility: '+', name: 'applyTo', params: 'priceCents: long', returns: 'long' },
      ],
    },
  ],
  relations: [],
};

const lookAndLoseSequence: SequenceSpec = {
  participants: [
    { id: 'screen', label: 'pickup screen', kind: 'actor' },
    { id: 'barista', label: 'barista', kind: 'actor' },
    { id: 'queue', label: 'queue: PickupQueue' },
  ],
  messages: [
    { from: 'screen', to: 'queue', label: 'next()', kind: 'sync', caption: 'The pickup screen only wants to show what is next, so it calls next().' },
    { from: 'queue', to: 'screen', label: '"A-18"', kind: 'return', caption: 'It gets A-18, and A-18 is gone: next() answered and changed the queue in one call.' },
    { from: 'barista', to: 'queue', label: 'next()', kind: 'sync', caption: 'The barista asks for the order to hand over.' },
    { from: 'queue', to: 'barista', label: '"A-17"', kind: 'return', caption: "A-17. The pre-paid A-18 was never handed over." },
    { from: 'barista', to: 'queue', label: 'next()', kind: 'sync', caption: 'One more call, with the queue now empty.' },
    { from: 'queue', to: 'barista', label: 'null', kind: 'return', caption: 'null: the next line that uses it will crash, far from the real cause.' },
  ],
};

const askThenActSequence: SequenceSpec = {
  participants: [
    { id: 'screen', label: 'pickup screen', kind: 'actor' },
    { id: 'barista', label: 'barista', kind: 'actor' },
    { id: 'queue', label: 'queue: PickupQueue' },
  ],
  messages: [
    { from: 'screen', to: 'queue', label: 'nextUp()', kind: 'sync', caption: 'The screen asks what is next. A query: nothing changes.' },
    { from: 'queue', to: 'screen', label: 'Optional[A-18]', kind: 'return', caption: 'The answer is an Optional holding A-18.' },
    { from: 'screen', to: 'queue', label: 'nextUp()', kind: 'sync', caption: 'Asking again is safe.' },
    { from: 'queue', to: 'screen', label: 'Optional[A-18]', kind: 'return', caption: 'Same question, same answer.' },
    { from: 'barista', to: 'queue', label: 'handOverNext()', kind: 'sync', caption: 'The barista gives the command. It changes the queue and returns nothing.' },
    { from: 'queue', to: 'barista', label: 'done', kind: 'return', caption: 'A-18 is handed over, and A-17 is next up. On an empty queue, this command would throw.' },
  ],
};

const QUEUE_ORDER = ['PickupQueue.java', 'Till.java', 'MobileApp.java', 'StaffRoom.java', 'PickupQueueTest.java', 'Main.java'];

const before = unitFiles(`${U}/before`, { order: QUEUE_ORDER });
const beforeChanged = unitFiles(`${U}/before-changed`, { order: QUEUE_ORDER });
const after = unitFiles(`${U}/after`, { order: QUEUE_ORDER });
const afterChanged = unitFiles(`${U}/after-changed`, { order: QUEUE_ORDER });

export const publicApiLesson: StandardLesson = {
  id: 'public-api',
  module: 'm2',
  order: 11,
  number: '2.11',
  title: "Designing a class's public API",
  idea: 'A good public API is small and says what it does: named commands that change things, queries that only answer, Optional for "maybe nothing", exceptions for mistakes, and no boolean flags.',
  minutes: 14,
  prerequisites: ['encapsulation', 'exceptions', 'tell-dont-ask'],
  outcomes: [
    'Review a class from the caller’s side and spot flag arguments, null returns and queries with side effects.',
    'Redesign an API with command-query separation, Optional, exceptions and static factory methods.',
    'Defend each public method you add in an interview, and keep the rest private.',
  ],
  analogy: {
    title: 'Few buttons, each clearly labeled',
    body: 'A good coffee grinder has a power switch and a dial marked from fine to coarse. You can use it the first time without the manual, and you can’t press the wrong thing by accident.\n\nA remote with forty unlabeled buttons is the opposite: every button is a question you have to look up. A class’s public methods are its buttons.',
  },
  pain: {
    story:
      "Daily Grind's pickup counter keeps a `PickupQueue`. Orders paid ahead in the app skip the line, so `add` takes a flag, and `next` hands back the next order. The barista and the pickup screen both use it, and the code works.",
    code: unitFiles(`${U}/pain`, { order: QUEUE_ORDER }),
    changeRequest: '"Staff drinks should wait behind every customer order."',
    hurts: [
      '`add` needs a second boolean, so every call changes to something like `add("A-17", false, false)`. Which flag is which?',
      'The screen cannot show the next order without removing it, because `next()` answers and changes the queue in one call. Run the code: A-18 vanishes.',
      '`next()` returns null when the queue is empty, so every caller has to remember to check.',
    ],
  },
  steps: [
    {
      title: 'Read the API the way a caller does',
      md: "A class's [[api|application programming interface (API)]] is the set of public methods other code calls. Read each one from the caller's side: `queue.add(\"A-18\", true)` doesn't say what `true` means, and `next()` doesn't say whether it removes anything. Every public method is a promise you have to keep, so keep the [[public surface]] small and let each name say what happens.",
      diagram: { kind: 'uml', diagram: flagQueueDiagram, caption: 'Two public methods, and each one hides a surprise.', title: 'The flag-based PickupQueue' },
    },
    {
      title: 'Separate commands from queries',
      md: '[[command-query separation (CQS)]] says a method should either change state, a command, or answer a question, a query, but not both. `next()` does both, so the screen cannot look without taking. Step through: one innocent look loses an order.',
      diagram: { kind: 'sequence', spec: lookAndLoseSequence, caption: 'The screen looks, the order disappears, and the barista hands over the wrong drink.', title: 'Sequence of a query that changes the queue' },
    },
    {
      title: 'Replace flags with names',
      md: 'A [[flag argument]] makes one method do two jobs and hides which one at the call site. Give each job its own name: `addWalkIn` and `addPreOrder`. Split `next()` the same way: `nextUp()` answers, and `handOverNext()` acts.',
      diagram: { kind: 'uml', diagram: namedQueueDiagram, caption: 'Two named ways in, one question, one command, and a count.', title: 'The redesigned PickupQueue' },
    },
    {
      title: 'Optional for maybe-nothing, exceptions for mistakes',
      md: "An empty queue is a normal answer to 'what's next?', so `nextUp()` returns an [[Optional]] instead of null. Handing over an order when nothing is waiting is the caller's mistake, so `handOverNext()` throws an [[IllegalStateException]]. Never return null from a public method: sooner or later a caller forgets to check.",
      diagram: { kind: 'sequence', spec: askThenActSequence, caption: 'The screen can ask as often as it likes; only the barista changes the queue.', title: 'Sequence of a query and a command' },
    },
    {
      title: 'Name your constructors: static factory methods',
      md: 'Constructors cannot have names, so `new Discount(10, true)` hides whether it means 10% or 10 cents. A [[static factory method]] can: `Discount.percentOff(10)` and `Discount.centsOff(10)`. Make the constructor private, and every caller has to pick a name.',
      diagram: { kind: 'uml', diagram: discountDiagram, caption: 'The confusing constructor is private; the two public ways in have names. Static methods are underlined.', title: 'Discount with static factory methods' },
      callout: {
        tone: 'javaNote',
        md: 'The JDK is full of them: `List.of(...)`, `Optional.empty()` and `Duration.ofMinutes(5)`. Go deeper shows the whole `Discount` class.',
      },
    },
  ],
  example: {
    intro: 'The redesigned `PickupQueue` and a driver: two named ways in, one question and one command. The screen asks as often as it likes; only the barista changes the queue.',
    files: unitFiles(`${U}/example`, { order: QUEUE_ORDER }),
    mainClass: 'dailygrind.pickup.Main',
    lineNotes: {
      'dailygrind/pickup/PickupQueue.java:14': 'A name instead of a flag: the call site reads queue.addWalkIn("A-17").',
      'dailygrind/pickup/PickupQueue.java:15': 'Fail fast on null at the boundary, so the queue never holds a missing order number.',
      'dailygrind/pickup/PickupQueue.java:19': 'The second way in has its own name. A third kind of order gets a third method, and no caller changes.',
      'dailygrind/pickup/PickupQueue.java:24': 'A query: it returns a value and changes nothing, so the screen can call it all day.',
      'dailygrind/pickup/PickupQueue.java:26': 'Optional puts "there may be nothing" in the type. ofNullable turns the null from peekFirst into an empty Optional.',
      'dailygrind/pickup/PickupQueue.java:30': 'A command: it changes the queue and returns nothing.',
      'dailygrind/pickup/PickupQueue.java:36': 'Handing over from an empty queue is a mistake by the caller, so it throws instead of returning null.',
      'dailygrind/pickup/Main.java:11': 'Asking twice gives the same answer. That is what a query promises.',
      'dailygrind/pickup/Main.java:15': 'orElse supplies the text to show when nobody is waiting.',
      'dailygrind/pickup/Main.java:18': 'The third hand-over is rejected loudly, at the line that made the mistake.',
    },
    output: unitOutput(`${U}/example`),
  },
  beforeAfter: {
    intro: 'Add the two places that put orders into the queue: the till and the mobile app. Here it is both ways: one `add` with a boolean flag, and one named method per kind of order. Then add staff drinks to each.',
    changeRequest: '"Staff drinks should wait behind every customer order."',
    before,
    beforeChanged,
    after,
    afterChanged,
    filesTouched: { before: countTouched(before, beforeChanged), after: countTouched(after, afterChanged) },
    summary:
      'Before, staff drinks need a second flag, so `PickupQueue`, `Till` and `MobileApp` all change, plus the test. After, `PickupQueue` gains `addStaffOrder` and the test grows; the till and the app keep calling the methods they already had.',
  },
  exerciseId: 'public-api-reservation-manager',
  visualizerIds: [],
  tryIt:
    "Daily Grind's `ReservationManager` books and cancels with one method and a boolean, returns null when it finds nothing, and its availability check quietly deletes old bookings. Implement the new API beside the old one, then delete the old methods. Design checks look for flags, nulls and leaked maps.",
  whenToUse: {
    useWhen: [
      'Any class that other code calls, and above all one that several callers share.',
      'Before you code: write the signatures first, the way an interviewer will read them.',
      'Whenever a call site needs a comment to explain its arguments.',
    ],
    avoidWhen: [
      'Private helpers can be pragmatic. The rules matter most at the public surface.',
      'Do not split an operation that must be atomic, such as taking the next item, into a query and a command when another thread could act in between.',
      'Do not wrap collections in Optional. Return an empty collection instead.',
    ],
    costs: [
      'More method names to choose, and more to document.',
      'Strict command-query separation sometimes needs two calls where one would do.',
      'Callers must unwrap an Optional explicitly, which is a little more code at each call site.',
    ],
    alternatives: [
      'An enum parameter instead of named methods, when the cases are many and keep growing, as in `add(order, Lane.STAFF)`.',
      'A builder, when a constructor has many optional arguments.',
      'A small record as a parameter object, when several arguments always travel together.',
    ],
    comparison: {
      caption: 'Return something or throw? It depends on what kind of "nothing" it is.',
      columns: ['Situation', 'Return or throw', 'Example'],
      rows: [
        ['A lookup may find nothing', 'Return Optional', 'findByName(name) returns Optional<Reservation>'],
        ['A collection may be empty', 'Return an empty collection', 'reservations() returns List.of()'],
        ['A command cannot be carried out', 'Throw an unchecked exception', 'cancel(name) when there is no booking'],
        ['An argument breaks the contract', 'Throw at once', 'Objects.requireNonNull(name, "name")'],
      ],
    },
  },
  inTheJdk: [
    {
      api: '`Queue.peek` and `Queue.poll`',
      explanation:
        'In the Java Development Kit (JDK), `peek` only looks at the head, while `poll` removes and returns it: a deliberate, well-named exception to command-query separation. Both return null on an empty queue, which predates `Optional`; `element()` and `remove()` throw instead.',
    },
    {
      api: '`Duration.ofMinutes`, `List.of` and `Optional.empty`',
      explanation: 'Static factory methods everywhere. `Duration.ofMinutes(5)` says what the 5 means, which a constructor could not, and `List.of(...)` returns an unmodifiable list without exposing its class.',
    },
    {
      api: '`String.regionMatches` versus `String.equalsIgnoreCase`',
      explanation: 'The JDK has flag arguments too: in `"Latte".regionMatches(true, 0, "LATTE", 0, 5)`, the `true` means ignore case, which no reader can tell. `equalsIgnoreCase` shows the better shape: a separate, named method.',
    },
  ],
  interview: {
    whenToMention:
      'Right after the class diagram, when you write the method signatures, and again as you code the main class. Read each signature aloud: if you cannot say what it does from the name and the types, the interviewer cannot either.',
    sayItLikeThis: [
      "I'll keep the public surface small: `book`, `cancel`, `findByName` and `freeTablesAt`. Everything else stays private.",
      "`findByName` returns an `Optional<Reservation>`, because finding nothing is a normal answer. Cancelling a booking that doesn't exist throws, because that's the caller's mistake.",
      "Instead of `add(order, true)`, I'll have `addWalkIn` and `addPreOrder`, so every call site reads like a sentence.",
    ],
    followUps: [
      {
        q: 'When is it fine for a method to change state and return something?',
        a: 'When the two must happen together and the convention is well known, like `Queue.poll`, `Map.put` returning the old value, or a create method returning the new object. Name it so the change is obvious, and keep plain queries free of side effects.',
      },
      {
        q: 'Optional or exception: how do you choose?',
        a: 'Ask whether "nothing" is a normal answer. A lookup that may find nothing returns Optional. A command that cannot be carried out, or a broken rule, throws. Never return null from a public method.',
      },
      {
        q: 'Why use a static factory method instead of a constructor?',
        a: 'It has a name, so `Discount.percentOff(10)` cannot be confused with `Discount.centsOff(10)`. It can also validate first, return a cached instance, as `Integer.valueOf` does, or return a subtype.',
      },
    ],
    redFlags: [
      'Boolean parameters that change what a method does.',
      'Public methods that return null.',
      'Getters that hand out internal collections.',
      'A query that quietly changes state.',
      'Names such as process, handle, manage or doStuff.',
    ],
  },
  mistakes: [
    'Returning null for "not found". Every caller has to remember a check, and one of them forgets.',
    'A query with a side effect, such as a check that also deletes old bookings.',
    'Boolean flags in public methods. Replace `add(order, true)` with two named methods, or an enum when there are many cases.',
    'Making everything public just in case. Every public method is a promise you have to keep.',
    'Using `Optional` for fields, parameters or collections. It is meant for return values; return an empty list instead of an Optional of a list.',
  ],
  quiz: [
    {
      kind: 'predictOutput',
      id: 'pa-q1',
      prompt: 'What does this print?',
      snippetId: 'public-api-peek-poll',
      distractors: ['A-17\nA-18\nnull\n0\nnobody', 'A-17\nA-17\nA-18\n1\nnobody', 'A-17\nA-17\nA-17\n2\nnull'],
      distractorWhy: [
        'peek only looks and never removes, so the second peek sees A-17 again and poll then takes A-17.',
        'poll removes and returns the head, and the head is still A-17, because peek removed nothing.',
        'poll removed A-17, so one order is left; and orElse turns the empty Optional into "nobody", not null.',
      ],
      why: 'peek is a query, so asking twice gives A-17 both times. poll removes A-17 and returns it, leaving one order. An empty queue’s peek gives null, which Optional.ofNullable turns into an empty Optional.',
    },
    {
      kind: 'single',
      id: 'pa-q2',
      prompt: 'Which design follows command-query separation?',
      options: [
        { text: '`Optional<String> nextUp()` to look, and `void handOverNext()` to act', correct: true, why: 'The query only answers and the command only acts, so looking is always safe.' },
        { text: '`String next()`, which returns the next order and removes it', correct: false, why: 'It answers and changes at once, so nobody can look without taking.' },
        { text: '`boolean book(...)`, which books and returns false when it fails', correct: false, why: 'A command that reports failure through its return value. Throw instead, so failures cannot be ignored.' },
        { text: '`int freeTables(LocalTime time)`, which also deletes earlier bookings', correct: false, why: 'A query with a hidden side effect: just asking changes the data.' },
      ],
    },
    {
      kind: 'single',
      id: 'pa-q3',
      prompt: 'Callers write `queue.add("A-18", true)`. What is the best fix?',
      options: [
        { text: 'Two named methods, `addWalkIn` and `addPreOrder`', correct: true, why: 'Each call site now says what it does, and a new kind of order is a new method, not a new flag.' },
        { text: 'A comment such as `/* priority */` at each call', correct: false, why: 'Comments drift out of date, and nothing stops a caller from passing the wrong value.' },
        { text: 'Rename the parameter to `isPriority`', correct: false, why: 'The call site still reads `true`. Parameter names are invisible where the method is called.' },
        { text: 'Use a `Boolean` object instead of a `boolean`', correct: false, why: 'Same unreadable call, plus a possible null.' },
      ],
    },
    {
      kind: 'multi',
      id: 'pa-q4',
      prompt: 'When should a method return an `Optional` instead of throwing?',
      options: [
        { text: 'Finding a booking by name, where "no booking" is a normal answer', correct: true, why: 'Nothing went wrong; the answer is simply "none".' },
        { text: 'The screen asks what is next, and the queue is empty', correct: true, why: 'An empty queue is an ordinary state, so the query returns an empty Optional.' },
        { text: 'Handing over the next order when nothing is waiting', correct: false, why: 'A command that cannot be carried out is the caller’s mistake, so it throws.' },
        { text: 'An argument is null where null is never allowed', correct: false, why: 'That breaks the contract. Fail fast with Objects.requireNonNull.' },
        { text: 'Reading a setting that must always exist', correct: false, why: 'A missing required setting is a bug to report at once, so throw.' },
      ],
    },
    {
      kind: 'spotLines',
      id: 'pa-q5',
      prompt: 'Click the three lines that make the old `PickupQueue` hard to use correctly.',
      file: unitFile(`${U}/pain`, 'PickupQueue.java'),
      answerLines: [11, 19, 23],
      why: {
        11: 'A boolean flag: at the call site, add("A-18", true) does not say what true means, and a third kind of order needs a second flag.',
        19: 'next() both answers and removes, so nobody can look at the next order without taking it.',
        23: 'Returning null for an empty queue pushes a check onto every caller, and the one who forgets crashes later.',
      },
    },
  ],
  takeaways: [
    'Every public method is a promise: keep the surface small and name each method for what it does.',
    'Separate commands from queries, and replace boolean flags with named methods.',
    'Return Optional when "nothing" is a normal answer, throw when a command cannot be carried out, and never return null.',
  ],
  deeper: [
    {
      title: 'static factory methods in code',
      blocks: [
        {
          kind: 'prose',
          md: 'Here is the whole `Discount`. The constructor is private, so `percentOff` and `centsOff` are the only ways in, and each one can check its own rule, such as at most 100% off.',
        },
        {
          kind: 'code',
          files: unitFiles(`${U}/deeper-factories`, { order: ['Discount.java', 'Main.java'] }),
          runnable: true,
          mainClass: 'dailygrind.pricing.Main',
          output: unitOutput(`${U}/deeper-factories`),
          caption: 'Ten percent off and ten cents off, impossible to mix up.',
        },
      ],
    },
    {
      title: 'accepted exceptions to command-query separation',
      blocks: [
        {
          kind: 'prose',
          md: 'Some operations must happen in one step: `Queue.poll`, `Iterator.next`, `Map.put` returning the old value, and `AtomicInteger.incrementAndGet`. Splitting them into a query and a command would let another thread act in between. Keep them, but name them so the change is obvious.',
        },
      ],
    },
    {
      title: 'thread safety',
      blocks: [
        {
          kind: 'prose',
          md: 'A query with no side effects is safe to call as often as you like. But `if (queue.nextUp().isPresent()) queue.handOverNext()` is a check-then-act race when two baristas share one queue. For shared queues, offer one atomic command that takes the next order and returns it in an `Optional`, the way `Queue.poll` does.',
        },
      ],
    },
    {
      title: 'the classic form of Optional',
      blocks: [
        {
          kind: 'prose',
          md: '`Optional` arrived in Java 8. Older code returned null and said so in the Javadoc, or threw an exception. If you must target an older Java, document the null clearly and check for it right where the value enters your code.',
        },
      ],
    },
  ],
  flashcards: [
    { front: 'What is command-query separation?', back: 'A method either changes state (a command, returning void) or answers a question (a query, with no side effects), not both.' },
    { front: 'Why avoid boolean flag parameters?', back: 'A call like add(order, true) cannot be read without looking up the method, and the method does two jobs. Use two named methods or an enum.' },
    { front: 'Optional or exception?', back: 'Optional when "nothing" is a normal answer to a lookup; an exception when a command cannot be carried out or a rule is broken.' },
    { front: 'What should a method return instead of null when there are no results?', back: 'An empty collection, such as List.of().' },
    { front: 'Name two advantages of static factory methods.', back: 'They have names, and they can validate, return a cached instance or return a subtype.' },
    { front: 'Name a JDK method that breaks command-query separation on purpose.', back: 'Queue.poll, which removes and returns the head in one atomic step. Iterator.next and Map.put do the same.' },
    { front: 'What does a small public surface buy you?', back: 'Fewer promises to keep: everything private can change freely without breaking callers.' },
  ],
  glossaryTerms: [
    'api',
    'public-surface',
    'command-query-separation',
    'flag-argument',
    'static-factory-method',
    'optional',
    'illegal-state-exception',
    'exception',
    'unchecked-exception',
    'side-effect',
    'fail-fast',
    'encapsulation',
    'unmodifiable-collection',
    'deque',
  ],
  related: ['tell-dont-ask', 'exceptions', 'null-object-optional', 'designing-api', 'factory-method', 'naming'],
};

export default publicApiLesson;
