import type { DecisionNode, SequenceSpec, StandardLesson, UmlDiagram } from '../types';
import { countTouched, unitFile, unitFiles, unitOutput } from '../java';

const U = 'lessons/lesson-3-11-design-by-contract';

const ORDER = ['Order.java', 'Kiosk.java', 'MobileApp.java', 'PhoneDesk.java', 'OrderTest.java', 'CupLimitTest.java', 'Main.java'];

/** Step 2: the phone desk's typo, refused at the door. */
const failFastSequence: SequenceSpec = {
  participants: [
    { id: 'barista', label: 'barista', kind: 'actor' },
    { id: 'phone', label: 'phone: PhoneDesk' },
    { id: 'order', label: 'Order' },
  ],
  messages: [
    { from: 'barista', to: 'phone', label: 'orderLattes("Ana", -2)', kind: 'sync', caption: 'A barista on the phone mistypes the number of cups.' },
    { from: 'phone', to: 'order', label: 'new Order("Ana", -2)', kind: 'create', caption: 'The phone desk passes the input straight on. It has no checks of its own any more.' },
    { from: 'order', to: 'phone', label: 'IllegalArgumentException', kind: 'return', caption: 'The constructor checks its precondition first and refuses: cups must be at least 1. No order object ever exists.' },
    { from: 'phone', to: 'barista', label: '"cups must be at least 1, was -2"', kind: 'return', caption: 'The barista hears about it while the customer is still on the line. In the old design, this order surfaced hours later as -900 cents in the day’s takings.' },
  ],
};

/** Step 3: three ways in, one contract. */
const boundaryDiagram: UmlDiagram = {
  classes: [
    { id: 'kiosk', name: 'Kiosk', kind: 'class', x: 2, y: 2, fields: [], methods: [] },
    { id: 'app', name: 'MobileApp', kind: 'class', x: 30, y: 2, fields: [], methods: [] },
    { id: 'phone', name: 'PhoneDesk', kind: 'class', x: 58, y: 2, fields: [], methods: [] },
    {
      id: 'order',
      name: 'Order',
      kind: 'class',
      x: 26,
      y: 14,
      fields: [
        { visibility: '-', name: 'LATTE_CENTS', type: 'long', isStatic: true, isFinal: true },
        { visibility: '-', name: 'customer', type: 'String', isFinal: true },
        { visibility: '-', name: 'cups', type: 'int', isFinal: true },
        { visibility: '-', name: 'paid', type: 'boolean' },
      ],
      methods: [
        { visibility: '+', name: 'Order', params: 'customer: String, cups: int', returns: '' },
        { visibility: '+', name: 'totalCents', params: '', returns: 'long' },
        { visibility: '+', name: 'pay', params: 'tenderedCents: long', returns: 'long' },
      ],
    },
  ],
  relations: [
    { id: 'r-kiosk', from: 'kiosk', to: 'order', kind: 'dependency', label: 'creates' },
    { id: 'r-app', from: 'app', to: 'order', kind: 'dependency', label: 'creates' },
    { id: 'r-phone', from: 'phone', to: 'order', kind: 'dependency', label: 'creates' },
  ],
};

/** Step 5: whose bug is it, and how should the check be written? */
const ownerTree: DecisionNode = {
  id: 'part',
  question: 'Which part of the contract broke?',
  options: [
    {
      label: 'Precondition',
      next: {
        id: 'who-calls',
        question: 'Can code you do not control call it?',
        options: [
          {
            label: 'Yes, public',
            next: {
              id: 'throw',
              recommendation: 'Check it and throw',
              reason: 'The caller broke its side of the deal. Throw IllegalArgumentException or IllegalStateException, naming the rule, so the bug shows up where it happened.',
            },
          },
          {
            label: 'No, private',
            next: {
              id: 'assert',
              recommendation: 'An assert is enough',
              reason: 'Only your own checked code calls it. State the assumption with assert; test runs switch assertions on with -ea and catch your mistakes.',
            },
          },
        ],
      },
    },
    {
      label: 'Postcondition',
      next: {
        id: 'method',
        recommendation: 'The method has a bug',
        reason: 'It got valid input and broke its promise. A unit test that checks the result should catch this before any caller does.',
      },
    },
    {
      label: 'Invariant',
      next: {
        id: 'class',
        recommendation: 'The class has a bug',
        reason: 'A public method let the object reach a state it promised never to be in. Find the method that skipped a check.',
      },
    },
  ],
};

const before = unitFiles(`${U}/before`, { order: ORDER });
const beforeChanged = unitFiles(`${U}/before-changed`, { order: ORDER });
const after = unitFiles(`${U}/after`, { order: ORDER });
const afterChanged = unitFiles(`${U}/after-changed`, { order: ORDER });

export const designByContractLesson: StandardLesson = {
  id: 'design-by-contract',
  module: 'm3',
  order: 11,
  number: '3.11',
  title: 'Design by contract, failing fast',
  idea: 'Treat every method as a deal: state what callers must provide, what the method promises back and what the object keeps true, check the deal at the door, and fail the moment it is broken.',
  minutes: 13,
  prerequisites: ['encapsulation', 'exceptions', 'public-api'],
  outcomes: [
    'Name the preconditions, postconditions and invariant of a class, and say who is responsible for each.',
    'Fail fast: check preconditions in the first lines of constructors and public methods, with the right exception, before anything changes.',
    'Validate once, at the boundary of the object that owns a rule, so a new rule is a change in one place.',
  ],
  analogy: {
    title: "The vending machine's deal",
    body: 'A vending machine makes a simple deal. You put in enough money and pick something that is in stock; it gives you the item and the right change. If you put in too little, it refuses at once and hands your coins back, instead of dropping half a sandwich.\n\nA method can make the same deal: what the caller must provide, what it gives back, and what it never lets go wrong inside.',
  },
  pain: {
    story:
      "Daily Grind takes latte orders at a kiosk, in the mobile app and over the phone. `Order` accepts whatever it is given, so each channel checks the input itself, and each one checks something different. It works on a good day, and the tests pass.",
    code: unitFiles(`${U}/pain`, { order: ORDER }),
    changeRequest: '"No order may have more than 20 cups. The espresso machine cannot keep up."',
    hurts: [
      'The rule has to be added in three places, `Kiosk`, `MobileApp` and `PhoneDesk`, because each one does its own checking.',
      'The channels already disagree. Run the code: the phone desk accepts -2 cups, and the order totals -900 cents.',
      '`pay` returns -50 cents of change when a customer pays 400 for a 450 latte, and marks the order paid anyway.',
    ],
  },
  steps: [
    {
      title: 'Three promises in every contract',
      md: '[[design by contract|Design by contract]] treats a method like the vending machine’s deal. A [[precondition]] is what the caller must make true before the call, a [[postcondition]] is what the method promises afterward, and an [[invariant]] is what the class keeps true between every call. Write all three down, and every failure has an obvious owner.',
      diagram: {
        kind: 'table',
        columns: ['Part', 'Who keeps it', 'At the vending machine', 'In Order.pay'],
        rows: [
          ['Precondition', 'The caller', 'Enough money in, and the item is in stock', 'The order is unpaid, and the money covers the total'],
          ['Postcondition', 'The method', 'The item comes out, with the right change', 'The order is paid, and the change is never negative'],
          ['Invariant', 'The class, always', 'The cash box never goes below zero', 'A named customer, at least one cup, and paid stays paid'],
        ],
        caption: 'The same three promises, at the machine and in code.',
      },
    },
    {
      title: 'Fail fast, at the door',
      md: "A broken precondition should stop the program the moment it happens, not hours later. In the old design, the phone desk's typo became an order for -2 cups and surfaced as -900 cents in the day's takings. With the contract in the constructor, the same typo is refused before any order exists. That is [[fail fast|failing fast]]: the error appears where the bug is.",
      diagram: { kind: 'sequence', spec: failFastSequence, caption: 'The constructor refuses the typo before an order exists.', title: 'Sequence of a refused phone order' },
    },
    {
      title: 'Validate at the boundary, trust inside',
      md: 'Put each check at the boundary of the object that owns the rule: its constructor and its public methods. Every way in, the kiosk, the app and the phone desk, then gets the same rules, and none of them has to remember them. Inside, private code can trust the invariant instead of checking it again and again.',
      diagram: {
        kind: 'umlCode',
        diagram: boundaryDiagram,
        files: unitFiles(`${U}/after`, { only: ['Order.java', 'Kiosk.java', 'MobileApp.java', 'PhoneDesk.java'] }),
        caption: 'Three ways in, one contract. Click a class to see where the checks live now.',
        title: 'Three channels and the order that checks itself',
      },
      callout: {
        tone: 'simplification',
        md: 'Real channels still check raw input at the system boundary, such as text that is not a number, so they can show friendly messages. What moves into `Order` are the business rules, which no channel may skip.',
      },
    },
    {
      title: 'Say it in Java',
      md: 'Java has no contract keywords, so you state the contract in Javadoc and enforce it in the first lines of each method. `Objects.requireNonNull` handles missing arguments, [[IllegalArgumentException]] covers bad values, and [[IllegalStateException]] covers calls at the wrong time. Check everything before you change anything, so a refused call leaves the object exactly as it was.',
      diagram: {
        kind: 'table',
        columns: ['Check', 'Throws', 'Use it when'],
        rows: [
          ['Objects.requireNonNull(x, "x")', 'NullPointerException, naming x', 'an argument must be present'],
          ['if (bad) throw new IllegalArgumentException(...)', 'IllegalArgumentException', 'a value is wrong, such as -2 cups'],
          ['if (bad) throw new IllegalStateException(...)', 'IllegalStateException', 'the call comes at the wrong time, such as paying twice'],
          ['Objects.checkIndex(i, size)', 'IndexOutOfBoundsException', 'an index must fall inside a list'],
          ['assert condition : "message"', 'AssertionError, only with -ea', 'an internal assumption, never input'],
        ],
        caption: 'The standard tools for stating a contract in Java. Name the broken rule in every message.',
      },
    },
    {
      title: 'When a contract breaks, find the owner',
      md: 'A failed check tells you whose bug it is. A broken precondition means the caller is wrong, a broken postcondition means the method is wrong, and a broken invariant means some public method let the object slip. Walk through the questions to see what to write in each case.',
      diagram: {
        kind: 'decision',
        tree: ownerTree,
        title: 'Whose bug is it?',
        caption: 'Try it for -2 cups at the phone desk, then for a private helper that expects a positive total.',
      },
    },
  ],
  example: {
    intro: '`Order` now keeps its own contract: the constructor checks the invariant, and `pay` checks its preconditions before it changes anything. Turn on line notes for the reasoning behind each line.',
    files: unitFiles(`${U}/example`, { order: ORDER }),
    mainClass: 'dailygrind.ordering.Main',
    lineNotes: {
      'dailygrind/ordering/Order.java:8': 'The invariant, written where readers look first. Every public method must keep it true.',
      'dailygrind/ordering/Order.java:19': 'Fail fast on a missing name: the NullPointerException names the argument here, not on some later line.',
      'dailygrind/ordering/Order.java:23': 'The precondition on cups. A typo of -2 is refused before any order exists.',
      'dailygrind/ordering/Order.java:34': 'The contract of pay in two sentences: what it requires, and what it ensures.',
      'dailygrind/ordering/Order.java:38': 'Paying twice is a call at the wrong time, so it is an IllegalStateException.',
      'dailygrind/ordering/Order.java:42': 'Too little money is a bad argument for this order, so it is an IllegalArgumentException.',
      'dailygrind/ordering/Order.java:45': 'State changes only after every check has passed, so a refused payment leaves the order unpaid.',
      'dailygrind/ordering/Kiosk.java:6': 'No checks here any more. The kiosk collects input; the order decides what is valid.',
      'dailygrind/ordering/Main.java:9': 'Each broken call fails at once, with a message that names the rule it broke.',
      'dailygrind/ordering/Main.java:12': 'The order is already paid, so the second payment is refused and the first one stands.',
      'dailygrind/ordering/Main.java:19': 'These three exceptions are the standard ways a Java contract says no.',
    },
    output: unitOutput(`${U}/example`),
  },
  beforeAfter: {
    intro: 'Here are both versions with their tests: checks spread across the three channels, and a contract inside `Order`. Then the same change request lands on each.',
    changeRequest: '"No order may have more than 20 cups. The espresso machine cannot keep up."',
    before,
    beforeChanged,
    after,
    afterChanged,
    filesTouched: { before: countTouched(before, beforeChanged), after: countTouched(after, afterChanged) },
    summary:
      'Before, the 20-cup limit edits `Kiosk`, `MobileApp` and `PhoneDesk`, because each channel does its own checking. After, it edits one precondition in `Order.java`, and every channel, including any added later, gets the rule for free.',
  },
  exerciseId: 'design-by-contract-account',
  visualizerIds: [],
  tryIt:
    "Daily Grind's office accounts order catering on credit, and nothing stops an account from passing its limit or closing while it still owes money. Add preconditions to every method, write `checkInvariant()`, and call it after each change. Design checks break the account on purpose to confirm that your invariant check catches it.",
  whenToUse: {
    useWhen: [
      'A constructor or public method can receive values from code you do not control.',
      'An object has rules that must always hold, such as a balance that never passes its limit.',
      'Several callers create or change the same kind of object.',
    ],
    avoidWhen: [
      'Private helpers called only from already-checked code: an assert, or nothing, is enough.',
      'Checking the same rule again at every layer: validate once, where the rule lives.',
      'Normal outcomes, such as a search that finds nothing: return an `Optional` instead of throwing.',
    ],
    costs: [
      'A few lines of checks at the top of each public method.',
      'Good error messages take thought, and each rule needs its own tests.',
      'Strict preconditions make a class less forgiving until its callers learn the contract.',
    ],
    alternatives: [
      'Types that make bad values impossible, such as an enum instead of a string, or a small record that validates once.',
      'Friendly validation at the system boundary for user input, as well as the object’s own checks.',
      'Assertions for internal assumptions, switched on in test runs with `-ea`.',
    ],
    comparison: {
      caption: 'Three layers, three kinds of check. Each rule is enforced once, where it belongs.',
      columns: ['Where', 'What to check', 'How'],
      rows: [
        ['System boundary: kiosk, app, phone', 'Raw input such as text and formats', 'Parse it and show the user a friendly message'],
        ['Constructors and public methods', 'Preconditions and the invariant', 'Throw IllegalArgumentException or IllegalStateException'],
        ['Private helpers', 'Assumptions the public methods already checked', 'Trust the invariant, or state it with assert'],
      ],
    },
  },
  inTheJdk: [
    {
      api: '`Objects.requireNonNull(obj, "name")`',
      explanation: 'Throws a `NullPointerException` that names the missing argument at the moment it arrives. The Java Development Kit (JDK) uses it throughout; `Optional.of(null)`, for example, fails on its first line this way.',
    },
    {
      api: '`ArrayList.get(int index)`',
      explanation: 'Its precondition is 0 ≤ index < size(). It checks with `Objects.checkIndex` and throws `IndexOutOfBoundsException` before it touches the array behind the list.',
    },
    {
      api: '`Iterator.next()` and `Iterator.remove()`',
      explanation: '`next()` requires another element and throws `NoSuchElementException` when there is none. `remove()` throws `IllegalStateException` when called at the wrong time, such as twice in a row.',
    },
  ],
  interview: {
    whenToMention:
      'When you write a constructor or a public method, say what it requires and what it promises, and check the inputs in its first lines. Name each core class’s invariant in one sentence, such as "a parking spot never holds two cars at once".',
    sayItLikeThis: [
      "The order's invariant is a named customer and at least one cup, and the constructor enforces it, so an invalid order can't exist.",
      "Paying an order that's already paid is a state problem, so that's an IllegalStateException; a negative amount is an IllegalArgumentException.",
      "I'll validate at the boundary, in the constructor and the public methods, and let the private helpers trust the invariant.",
    ],
    followUps: [
      {
        q: 'Why not return false or null when the input is bad?',
        a: 'Because callers forget to check, and the bad state travels until it breaks somewhere unrelated. An exception stops the program at the broken promise and names it. Return a value such as an `Optional` only when "no result" is a normal outcome, not a bug.',
      },
      {
        q: 'Should every method validate everything?',
        a: 'Public methods and constructors should check their preconditions, because they cannot trust their callers. Private helpers called only from checked code can trust the invariant; an assert documents the assumption without repeating the work.',
      },
      {
        q: 'How does design by contract relate to inheritance?',
        a: 'A subclass must honor its parent’s contract: it may accept more, with weaker preconditions, and promise more, with stronger postconditions, but never the reverse. That is the Liskov Substitution Principle seen through contracts.',
      },
    ],
    redFlags: [
      'Constructors that accept anything and leave the checking to callers.',
      'Methods that change state first and validate afterward.',
      'Returning null, -1 or false for a broken precondition.',
      'The same validation copied into every caller.',
    ],
  },
  mistakes: [
    'Checking after changing state, so a refused call still leaves a half-done change behind.',
    'Validating in every caller instead of once, in the object that owns the rule.',
    'Using assert to validate input. Assertions are off unless Java runs with -ea, so in production the check silently disappears.',
    'Throwing a bare `RuntimeException` with no message, so nobody can tell which rule broke.',
    'Returning a sentinel value such as -1 instead of throwing, so the broken contract travels on unnoticed.',
  ],
  quiz: [
    {
      kind: 'predictOutput',
      id: 'dbc-q1',
      prompt: 'Both methods refuse a charge that would pass the 1,000-cent limit. What does this print?',
      snippetId: 'design-by-contract-check-first',
      distractors: [
        'late refused\nfast refused\nlate owes 0, fast owes 0',
        'late refused\nfast refused\nlate owes 1500, fast owes 1500',
        'fast refused\nlate owes 1500, fast owes 0',
      ],
      distractorWhy: [
        'chargeThenCheck adds the 1,500 cents before it checks, and throwing does not undo the addition.',
        'checkThenCharge throws before the addition runs, so the fast tab never changes.',
        'chargeThenCheck throws too, just after the damage is done, so "late refused" is printed first.',
      ],
      why: 'Both calls are refused, but only checkThenCharge refused before changing anything. A precondition checked after the change still leaves the tab broken.',
    },
    {
      kind: 'single',
      id: 'dbc-q2',
      prompt: 'In `Order.pay`, which part of the contract is "afterward the order is paid, and the change is never negative"?',
      options: [
        { text: 'A postcondition', correct: true, why: 'It is what pay promises once it has been called correctly.' },
        { text: 'A precondition', correct: false, why: 'A precondition is what must be true before the call, such as the order being unpaid.' },
        { text: 'An invariant', correct: false, why: 'An invariant holds between every call, for the whole object. This promise is about the result of one method.' },
        { text: 'A guard clause', correct: false, why: 'A guard clause is a way to check a precondition in code, not a promise about the result.' },
      ],
    },
    {
      kind: 'single',
      id: 'dbc-q3',
      prompt: '`pay` is called on an order that is already paid. What should it do?',
      options: [
        { text: 'Throw an `IllegalStateException`', correct: true, why: 'The amount is fine; the object is in the wrong state for this call.' },
        { text: 'Throw an `IllegalArgumentException`', correct: false, why: 'Nothing is wrong with the argument. The problem is when the call came, which is what IllegalStateException is for.' },
        { text: 'Return -1', correct: false, why: 'A sentinel value is easy to ignore, so the broken contract travels on unnoticed.' },
        { text: 'Take the money again', correct: false, why: 'That charges the customer twice and hides a bug in whichever code called pay a second time.' },
      ],
    },
    {
      kind: 'multi',
      id: 'dbc-q4',
      prompt: "Which of these belong in the order's invariant?",
      options: [
        { text: 'The customer has a name', correct: true, why: 'It is true from construction until the order is gone, after every call.' },
        { text: 'There is at least one cup', correct: true, why: 'The constructor guarantees it and nothing ever changes cups, so it always holds.' },
        { text: 'Once paid, the order stays paid', correct: true, why: 'No method sets paid back to false, so it holds between every call.' },
        { text: 'The money tendered covers the total', correct: false, why: 'That is a precondition of one call to pay, not something always true of the order.' },
        { text: 'The change returned is never negative', correct: false, why: 'That is a postcondition of pay: a promise about one result.' },
      ],
    },
    {
      kind: 'spotLines',
      id: 'dbc-q5',
      prompt: 'Click the four lines where the old `Order` lets a broken contract through.',
      file: unitFile(`${U}/pain`, 'Order.java'),
      answerLines: [12, 13, 22, 23],
      why: {
        12: 'Any customer is accepted, even null, which fails much later on whatever line first uses the name.',
        13: 'Any number of cups is accepted, even -2: the precondition is never checked.',
        22: 'The order is marked paid with no check first, so it can be paid twice.',
        23: 'A customer who pays short gets negative change: the postcondition is never ensured.',
      },
    },
  ],
  takeaways: [
    'A contract has three parts: preconditions the caller must meet, postconditions the method promises, and invariants that are always true.',
    'Fail fast: check preconditions in the first lines of every constructor and public method, before changing anything.',
    'Validate once, at the boundary of the object that owns the rule, and let its callers trust it.',
  ],
  deeper: [
    {
      title: 'where design by contract comes from',
      blocks: [
        {
          kind: 'prose',
          md: 'Bertrand Meyer named design by contract in the 1980s and built it into his language, Eiffel, where `require`, `ensure` and `invariant` are keywords the runtime can check. The idea of preconditions and postconditions goes back to Tony Hoare’s 1969 work on proving programs correct. Java has no such keywords, so we state contracts in Javadoc and enforce them with checks at the top of each method.',
        },
      ],
    },
    {
      title: 'the Ariane 5 lesson',
      blocks: [
        {
          kind: 'prose',
          md: 'In 1996 the first Ariane 5 rocket destroyed itself about 37 seconds after launch. Flight software reused from Ariane 4 converted a 64-bit number into a 16-bit integer that could not hold it on the faster new rocket. The assumption that the value always fits had held on Ariane 4, but it was never stated as a checked precondition, and Meyer later argued that an explicit contract would have exposed the mismatch during reuse.',
        },
      ],
    },
    {
      title: 'assertions for internal checks',
      blocks: [
        {
          kind: 'prose',
          md: 'Java’s [[assert statement]], such as `assert change >= 0 : "change";`, runs only when assertions are switched on with the `-ea` flag, which test runs usually do and production usually does not. That makes it right for internal assumptions, such as a postcondition you expect your own code to keep, and wrong for checking input.',
        },
      ],
    },
    {
      title: 'thread safety',
      blocks: [
        {
          kind: 'prose',
          md: 'A check-then-act pair, such as `if (cents <= availableCents()) owedCents += cents;`, is only safe if no other thread changes the object in between. Make the check and the change one atomic step, for example a `synchronized` method, or the precondition you checked may be false by the time you act. Immutable objects avoid the problem: their invariant is checked once, in the constructor.',
        },
      ],
    },
    {
      title: 'modern Java and the classic form',
      blocks: [
        {
          kind: 'prose',
          md: 'A [[record]] checks its contract in a [[compact constructor]]: `record Cups(int count) { Cups { if (count < 1) throw new IllegalArgumentException("count"); } }`. Before Java 16, write a final class whose constructor runs the same checks before it assigns its final fields. Either way, a value that passed the constructor is valid for good, which is why small validated types make contracts easier.',
        },
      ],
    },
  ],
  flashcards: [
    { front: 'What is a precondition?', back: 'What must be true before a call, such as at least one cup. The caller is responsible for it; the method checks it.' },
    { front: 'What is a postcondition?', back: 'What the method promises after a valid call, such as the order being paid and the change never negative.' },
    { front: 'What is an invariant?', back: 'A rule that is true of an object after every public call, such as an amount owed between zero and the limit.' },
    { front: 'IllegalArgumentException or IllegalStateException?', back: 'Argument: the value is wrong for this call. State: the object is in the wrong state for it, such as paying twice.' },
    { front: 'What does fail fast mean?', back: 'Detect a broken rule at the first moment, in the first lines of the method, before any state changes.' },
    { front: 'Why not validate input with assert?', back: 'Assertions are off unless switched on with -ea, so the check disappears in production.' },
    { front: 'A precondition fails. Whose bug is it?', back: "The caller's. A failed postcondition or invariant is a bug in the method or the class." },
  ],
  glossaryTerms: [
    'design-by-contract',
    'precondition',
    'postcondition',
    'invariant',
    'contract',
    'fail-fast',
    'illegal-argument-exception',
    'illegal-state-exception',
    'unchecked-exception',
    'assert-statement',
    'sentinel-value',
    'encapsulation',
    'record',
    'compact-constructor',
    'thread-safe',
  ],
  related: ['lsp', 'exceptions', 'encapsulation', 'error-handling', 'minimizing-mutability', 'public-api'],
};

export default designByContractLesson;
