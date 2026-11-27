import type { SequenceSpec, WorkedLesson } from '../types';
import { unitFiles, unitOutput } from '../java';

const U = 'lessons/lesson-10-5-designing-api';

/** A driver calling the Splitwise service: a command, a query, and a broken rule. */
export const expenseApiSequence: SequenceSpec = {
  participants: [
    { id: 'main', label: 'main: Main' },
    { id: 'service', label: 'service: ExpenseService' },
    { id: 'expense', label: 'e1: Expense' },
  ],
  messages: [
    {
      from: 'main',
      to: 'service',
      label: 'addEqualExpense("ana", 9000, [ana, ben, cy])',
      kind: 'sync',
      caption: 'A command: the driver asks for a change. The service checks the payer, the amount and every participant before it touches anything.',
    },
    { from: 'service', to: 'expense', label: 'new Expense(...)', kind: 'create', caption: 'Only after the checks pass does the service create the expense, with the shares split evenly.' },
    { from: 'service', to: 'main', label: '"e1"', kind: 'return', caption: 'The command returns only the id of what it created, so the driver can refer to it later.' },
    { from: 'main', to: 'service', label: 'netBalanceCents("ana")', kind: 'sync', caption: 'A query: it reads the expenses and changes nothing.' },
    { from: 'service', to: 'main', label: '6000', kind: 'return', caption: 'Ask again and the answer is the same, because a query has no side effects.' },
    { from: 'main', to: 'service', label: 'addEqualExpense("dan", 500, [dan])', kind: 'sync', caption: 'Another command, this time naming a user the service does not know.' },
    {
      from: 'service',
      to: 'main',
      label: 'UnknownUserException',
      kind: 'return',
      caption: 'The broken rule comes back as a specific exception that carries the reason, instead of null or false. Nothing was changed.',
    },
  ],
};

const SPLITWISE_ORDER = ['ExpenseService.java', 'Expense.java', 'UnknownUserException.java', 'Main.java'];

export const designingApiLesson: WorkedLesson = {
  id: 'designing-api',
  module: 'm10',
  order: 5,
  number: '10.5',
  format: 'worked',
  title: 'Designing the public API',
  idea: 'The public API is the set of service methods a driver calls, one per use case: commands change state, queries answer without changing anything, and return types and exceptions say exactly what comes back and what can go wrong.',
  minutes: 13,
  prerequisites: ['entities-live', 'public-api', 'service-layer'],
  outcomes: [
    'Turn core use cases into the service methods a driver calls, with clear names and parameters.',
    'Keep commands and queries apart, and explain the one common exception.',
    'Choose return types and exceptions that say what comes back and what can go wrong.',
  ],
  analogy: {
    title: 'A restaurant menu',
    body: 'A menu lists what you can order and what each dish costs, without showing the kitchen. Ordering changes something, since food gets made and a bill grows. Asking "what is in the soup?" changes nothing, and a good waiter never confuses the two.',
  },
  workedExamples: [
    {
      title: 'From use cases to service methods',
      intro:
        "The bank's [Splitwise](/problems/splitwise) problem starts with equal splits and balances. Exact and percent splits arrive in Part 2, and simplifying a group's debts in Part 3. After clarifying, Part 1 has three use cases.",
      blocks: [
        {
          kind: 'prose',
          md: '- A user records an expense they paid, split equally among some people.\n- Anyone can ask how much a user is owed, or owes, overall.\n- Anyone can look up an expense by its id.',
        },
        {
          kind: 'prose',
          md: 'The public [[api|application programming interface (API)]] of the service is the set of methods a [[driver]] calls to run those [[use-case|use cases]]: one method each, named for the use case. Write them as Java signatures before you draw anything, because the classes exist to serve them.',
        },
        {
          kind: 'table',
          columns: ['Use case', 'Method a driver calls', 'Kind', 'Returns and throws'],
          rows: [
            [
              'Record an equal expense',
              '`String addEqualExpense(String paidBy, long amountCents, List<String> participants)`',
              'Command',
              'The new expense id. Throws `UnknownUserException` for a stranger, and `IllegalArgumentException` for a bad amount or an empty list.',
            ],
            ['Ask a net balance', '`long netBalanceCents(String user)`', 'Query', 'Cents owed (positive) or owing (negative). Throws `UnknownUserException`.'],
            ['Look up an expense', '`Optional<Expense> findExpense(String id)`', 'Query', 'The expense, or an empty `Optional` when no expense has that id.'],
          ],
          caption: 'Three use cases, three methods. Each signature says what goes in, what comes back and what can fail.',
        },
        {
          kind: 'prose',
          md: 'The methods take ids and plain values, not internal objects, so the service stays in charge of finding and checking users. A caller can use all three without knowing how expenses are stored, and you can change that storage later without touching a single caller.',
        },
        { kind: 'sequence', spec: expenseApiSequence, caption: 'A driver calls a command, then a query, then breaks a rule.', title: 'Sequence of a driver calling the expense service' },
      ],
    },
    {
      title: 'Commands and queries',
      intro:
        '[[command-query-separation|Command-query separation (CQS)]] is a small rule with large effects: a method either changes state or answers a question, not both. Here is the service built that way.',
      blocks: [
        {
          kind: 'prose',
          md: 'A [[command-method|command]] such as `addEqualExpense` changes state. A [[query-method|query]] such as `netBalanceCents` only reads, so calling it twice, from a log line or from a test, gives the same answer and changes nothing.',
        },
        {
          kind: 'code',
          files: unitFiles(`${U}/splitwise`, { order: SPLITWISE_ORDER }),
          runnable: true,
          mainClass: 'splitwise.Main',
          output: unitOutput(`${U}/splitwise`),
          caption: 'Three commands, then queries, then a broken rule. The balances add up to zero, and the rejected call changed nothing.',
        },
        {
          kind: 'prose',
          md: 'Look at what `addEqualExpense` returns: the new id, and nothing else. Strict CQS says a command returns nothing, but handing back the identity of what you just created is a common, deliberate exception, because the caller needs it to refer to the expense later. Returning computed state, such as everyone\'s new balance, would tempt callers to rely on a side effect.',
        },
        {
          kind: 'callout',
          tone: 'intuition',
          md: 'A good signature hides a choice. `netBalanceCents` adds up every expense, which is fine for a few hundred of them. If it ever gets slow, keep a running total per user inside the service and the query becomes constant time, without a single caller changing.',
        },
        {
          kind: 'callout',
          tone: 'simplification',
          md: 'Splitting 1,000 cents three ways cannot be exact. This service gives the leftover cents to the first participants, so the shares are 334, 333 and 333 and still add up. Whatever rule you choose, say it out loud and put it in the Javadoc, as `addEqualExpense` does.',
        },
      ],
    },
    {
      title: 'Return types and errors',
      intro:
        'A signature is a promise. Its return type says what comes back, and its exceptions say what can go wrong. Choosing them well is most of designing an API.',
      blocks: [
        {
          kind: 'table',
          columns: ['Situation', 'Return or throw', 'Avoid'],
          rows: [
            ['A lookup that may find nothing', '`Optional<Expense>`', '`null`, which every caller must remember to check.'],
            ['Several values that belong together', 'A record, such as `Expense`', 'An `Object[]`, or a map of strings.'],
            ['A collection', 'An unmodifiable list, empty when there is nothing', 'The internal list itself, or `null`.'],
            ['Money', '`long` cents', '`double`, which cannot hold 0.1 exactly.'],
            ['A broken business rule', 'A specific unchecked exception, such as `UnknownUserException`', '`false` or `-1`, which say nothing about why.'],
            ['A bad argument', '`IllegalArgumentException`, or `NullPointerException` from `Objects.requireNonNull`', 'Carrying on with bad data and failing somewhere else later.'],
          ],
          caption: 'Return types that tell the truth, and the habits they replace.',
        },
        {
          kind: 'prose',
          md: '[[fail-fast|Fail fast]]: check the arguments at the top of each public method, before anything changes. `addEqualExpense` checks the payer, the amount and every participant before it creates the expense, so a rejected call leaves the service exactly as it was.',
        },
        {
          kind: 'prose',
          md: 'Name each exception after the rule it protects. `UnknownUserException` tells the caller what went wrong without parsing a message, and it can be caught on its own. A boolean or an error code is a [[sentinel-value|sentinel value]]: easy to ignore, and silent about the cause.',
        },
        {
          kind: 'callout',
          tone: 'mistake',
          md: "Returning the service's internal list from an `expenses()` method. Any caller could add or remove expenses without going through `addEqualExpense`, skipping every rule it checks. Return `List.copyOf(expenses)`, or answer a narrower question.",
        },
      ],
    },
  ],
  tryIt:
    'Each card shows a signature or a call from a real-looking design. Decide what is wrong with it and how you would fix it, then turn the card over to compare.',
  tryItBlocks: [
    {
      kind: 'cards',
      title: 'API critique cards',
      cards: [
        {
          front: '`boolean park(Vehicle vehicle)`',
          back: 'A boolean hides *why* parking failed: a full lot, a car already inside, or bad input. Return what the caller needs and throw for broken rules: `Ticket park(Vehicle vehicle)`, throwing `LotFullException`.',
        },
        {
          front: '`Book findBook(String isbn)`, which returns `null` when nothing matches',
          back: 'Every caller must remember the null check, and the one who forgets gets a `NullPointerException` far from the cause. Say "maybe" in the type: `Optional<Book> findBook(String isbn)`.',
        },
        {
          front: '`int nextTicket()`, which also marks that ticket as issued',
          back: 'It reads like a query but changes state, so calling it in a log line issues a ticket. Split it: `Ticket issueTicket()` as a command, and `int ticketsIssued()` as a query.',
        },
        {
          front: '`Map<String, Long> getBalances()`, which returns the service\'s own map',
          back: 'Callers can change your state through it and skip every rule. Return a copy, `Map.copyOf(balances)`, or ask a narrower question: `long netBalanceCents(String user)`.',
        },
        {
          front: '`double totalPrice(List<Item> items)`',
          back: 'A `double` cannot hold most decimal amounts exactly, so totals drift by fractions of a cent. Use whole cents, `long totalCents(List<Item> items)`, or `BigDecimal` with a stated rounding rule.',
        },
        {
          front: '`void bookSeat(int showId, int seat, boolean holdOnly)`',
          back: 'A [[flag-argument|flag argument]] means two methods are hiding in one, and `true` means nothing at the call site. Split it: `Hold holdSeat(int showId, int seat)` and `Booking bookSeat(int showId, int seat)`.',
        },
        {
          front: '`int withdraw(long cents)`, which returns -1 when the balance is too low',
          back: 'An error code looks like a valid number and is easy to ignore. Make it `void withdraw(long cents)` that throws `InsufficientFundsException`, and add a separate query for the balance.',
        },
      ],
    },
  ],
  visualizerIds: [],
  interview: {
    whenToMention:
      'Right after the entities, before the class diagram: list the methods a driver will call, one per core use case, with return types and what they throw. Saying the API out loud gives the interviewer something concrete to agree with, and it becomes the outline of your code and tests.',
    sayItLikeThis: [
      'For Part 1 the driver needs three things: add an expense split equally, ask a net balance, and look up an expense. So the service has `addEqualExpense`, `netBalanceCents` and `findExpense`.',
      'Adding an expense is a command, so it returns only the new id. Balances are queries, so they never change anything.',
      'An unknown user is a broken rule, so it throws `UnknownUserException` instead of returning null or false.',
    ],
    followUps: [
      {
        q: 'Your command returns an id. Does that break command-query separation?',
        a: 'Strictly, yes, and it is a deliberate exception: the caller needs the identity of what it just created. What I avoid is a command that returns computed state, such as the new balances, because callers start relying on the side effect.',
      },
      {
        q: 'Why not return a boolean for success?',
        a: 'A boolean says that something failed but not why, and nothing forces the caller to check it. A specific exception carries the reason and cannot be silently ignored.',
      },
      {
        q: 'Would you pass `User` objects or user ids into the service?',
        a: 'Ids at the boundary. The driver has ids; the service looks the users up, so it controls validation, and no caller can hand it a user it does not know.',
      },
    ],
    redFlags: [
      'Methods named `process`, `handle` or `doWork` that say nothing about the use case.',
      'Returning `null` for "not found" and `-1` for errors.',
      'Handing out internal collections that callers can change.',
      'Queries that change state, so calling them twice gives different answers.',
    ],
  },
  mistakes: [
    'Designing classes before methods. The methods a driver calls come straight from the use cases, and they decide what the classes must offer.',
    'Returning booleans or error codes for failures, so the reason is lost and the check is easy to skip.',
    'A query with a side effect, such as a getter that also resets a counter or issues a ticket.',
    'Returning the internal list or map, so callers can break your rules without calling a method.',
  ],
  quiz: [
    {
      kind: 'single',
      id: 'dapi-q1',
      prompt: 'Which of these methods follows command-query separation?',
      options: [
        { text: '`long netBalanceCents(String user)`, which only reads the expenses', correct: true, why: 'It answers a question and changes nothing, so it is a pure query.' },
        { text: '`int nextTicket()`, which also marks the ticket as issued', correct: false, why: 'It answers and changes state in one call, so reading it twice gives different results.' },
        { text: '`List<Expense> expenses()`, which clears the list after returning it', correct: false, why: 'A query that empties the list is a hidden command. A second caller would find nothing.' },
        { text: '`boolean addExpense(...)`, which returns whether the payer is now owed money', correct: false, why: 'A command that returns computed state mixes the two; callers start depending on the side effect.' },
      ],
    },
    {
      kind: 'predictOutput',
      id: 'dapi-q2',
      prompt: '`nextOrder()` sounds like a query, but it removes the order it returns. What does this print?',
      snippetId: 'designing-api-queries',
      distractors: ['latte latte\nlatte latte\n3 latte', 'latte mocha\nlatte mocha\n1 tea', 'latte latte\nlatte mocha\n3 latte'],
      distractorWhy: [
        '`nextOrder` calls `pollFirst`, which removes the order. The second call in the same line gets the next one, mocha.',
        '`peekNext` calls `peekFirst`, which only looks. Both calls see latte, because nothing was removed between them.',
        'Two calls to `nextOrder` removed latte and mocha, so one order is left, and the next one is tea.',
      ],
      why: 'The two peeks are true queries and both see latte. The two `nextOrder` calls are commands in disguise: they remove latte, then mocha, leaving only tea.',
    },
    {
      kind: 'single',
      id: 'dapi-q3',
      prompt: 'A lookup by id may find nothing, and that is a normal outcome. What should it return?',
      options: [
        { text: 'An `Optional` of the result', correct: true, why: 'The type itself says "maybe", so callers handle the empty case where they use the value.' },
        { text: '`null` when nothing matches', correct: false, why: 'Nothing in the signature warns the caller, so a forgotten check fails later with a `NullPointerException`.' },
        { text: 'Throw an exception every time nothing matches', correct: false, why: 'Exceptions are for broken rules. When "not found" is a normal answer, an exception makes callers wrap every lookup in try and catch.' },
        { text: 'An empty object with blank fields', correct: false, why: 'A fake object looks real, so callers may act on blank data without noticing.' },
      ],
    },
    {
      kind: 'multi',
      id: 'dapi-q4',
      prompt: 'Which of these belong in the public API of the Splitwise service for Part 1? Select all that apply.',
      options: [
        { text: '`addEqualExpense(String paidBy, long amountCents, List<String> participants)`', correct: true, why: 'It serves the first use case, recording an expense.' },
        { text: '`netBalanceCents(String user)`', correct: true, why: 'It serves the second use case, asking what someone owes or is owed.' },
        { text: '`findExpense(String id)`', correct: true, why: 'It serves the third use case, looking up an expense.' },
        { text: '`splitEvenly(long amountCents, List<String> participants)`', correct: false, why: 'Splitting is a detail of how an expense is added, so it stays private where it can change freely.' },
        { text: '`setBalances(Map<String, Long> balances)`', correct: false, why: 'It would let callers write balances directly and skip every rule `addEqualExpense` checks.' },
      ],
    },
    {
      kind: 'single',
      id: 'dapi-q5',
      prompt: 'Where should the rule "the amount must be positive" be enforced?',
      options: [
        {
          text: 'At the top of `addEqualExpense`, throwing `IllegalArgumentException` before anything changes',
          correct: true,
          why: 'Failing fast inside the service protects every caller, and the rejected call leaves no half-made expense behind.',
        },
        { text: 'In the driver, before it calls the service', correct: false, why: 'Every other caller could still pass a bad amount. The service owns its rules.' },
        { text: 'Nowhere: the tests will catch bad amounts', correct: false, why: 'Tests check the code you wrote; they do not stop bad input at run time.' },
        { text: 'By returning `false` from `addEqualExpense`', correct: false, why: 'A boolean is easy to ignore and says nothing about which rule failed.' },
      ],
    },
  ],
  takeaways: [
    'Start from the use cases: one service method for each thing the driver needs, named for that use case.',
    'Keep commands and queries apart: commands change state and return at most what they created; queries answer and change nothing.',
    'Choose return types that tell the truth: Optional for maybe, records for results, long cents for money, and specific exceptions for broken rules.',
  ],
  deeper: [
    {
      title: 'command-query separation in the standard library',
      blocks: [
        {
          kind: 'prose',
          md: '`Iterator.next()` returns the next element and moves past it. `Queue.poll()` returns the head of the queue and removes it, and `Map.put` returns the previous value for the key. Each combines a command and a query on purpose, for convenience, and their verb names warn you that something changes.',
        },
      ],
    },
    {
      title: 'thread safety',
      blocks: [
        {
          kind: 'prose',
          md: 'If two threads call `addEqualExpense` at once, both can read the same `expenses.size()` and create two expenses with the same id, a [[race-condition|race condition]] on [[shared-mutable-state|shared state]]. Making the public methods `synchronized` fixes it. The clean split helps later: queries could share a read lock while commands take a write lock.',
        },
      ],
    },
    {
      title: 'the classic form',
      blocks: [
        {
          kind: 'prose',
          md: '`Optional` arrived in Java 8 and records in Java 16. Before them, a lookup returned `null` and said so in its Javadoc, and a result type was a small final class with private final fields and getters. The ideas are the same; the modern forms just let the compiler enforce them.',
        },
      ],
    },
  ],
  flashcards: [
    { front: 'Where do the public methods of a service come from?', back: 'From the use cases: one method for each thing the driver needs, named for it.' },
    { front: 'What is command-query separation?', back: 'A method either changes state (a command) or answers a question (a query), not both.' },
    { front: 'When may a command return a value?', back: 'When it returns what it just created, such as a new id. It should not return computed state.' },
    { front: 'What should a lookup that may find nothing return?', back: 'An Optional, never null.' },
    { front: 'How should a method report a broken rule?', back: 'Throw a specific unchecked exception, such as UnknownUserException, rather than return false or -1.' },
    { front: 'Why not return the internal list?', back: 'Callers could change it and skip your rules. Return an unmodifiable copy or answer a narrower question.' },
  ],
  glossaryTerms: [
    'api',
    'driver',
    'use-case',
    'command-query-separation',
    'command-method',
    'query-method',
    'fail-fast',
    'sentinel-value',
    'flag-argument',
    'race-condition',
    'shared-mutable-state',
  ],
  related: ['entities-live', 'public-api', 'service-layer', 'error-handling', 'framework', 'time-pressure'],
};

export default designingApiLesson;
