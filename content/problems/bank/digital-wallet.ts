import type { Problem, SequenceSpec, UmlDiagram } from '../../types';
import { unitFiles } from '../../java';
import { demoOutput, pickFiles, problemPart } from '../helpers';

const EXT = 'problems/digital-wallet';

/** The wallet's classes, one stage per part. Members a later part adds carry `since`. */
const diagram: UmlDiagram = {
  classes: [
    {
      id: 'wallet',
      name: 'Wallet',
      kind: 'class',
      x: 2,
      y: 2,
      minWidth: 64,
      fields: [
        { visibility: '-', name: 'log', type: 'TransactionLog', isFinal: true, since: 1 },
        { visibility: '-', name: 'clock', type: 'Clock', isFinal: true },
        { visibility: '-', name: 'accounts', type: 'Map<String, Account>', isFinal: true },
        { visibility: '-', name: 'transfersByKey', type: 'Map<String, Transfer>', isFinal: true, since: 2 },
      ],
      methods: [
        { visibility: '+', name: 'openAccount', params: 'owner', returns: 'String' },
        { visibility: '+', name: 'addMoney', params: 'accountId, cents', returns: 'Deposit' },
        { visibility: '+', name: 'transfer', params: 'from, to, cents', returns: 'Transfer' },
        { visibility: '+', name: 'transfer', params: 'key, from, to, cents', returns: 'Transfer', since: 2 },
        { visibility: '+', name: 'balance', params: 'accountId', returns: 'long' },
        { visibility: '+', name: 'history', params: 'accountId, spec', returns: 'List<Transaction>', since: 1 },
      ],
    },
    {
      id: 'account',
      name: 'Account',
      kind: 'class',
      x: 84,
      y: 2,
      fields: [
        { visibility: '-', name: 'id', type: 'String', isFinal: true },
        { visibility: '-', name: 'owner', type: 'String', isFinal: true },
        { visibility: '-', name: 'balanceCents', type: 'long' },
      ],
      methods: [
        { visibility: '~', name: 'credit', params: 'cents', returns: 'void' },
        { visibility: '~', name: 'debit', params: 'cents', returns: 'void' },
      ],
    },
    {
      id: 'transaction',
      name: 'Transaction',
      kind: 'interface',
      x: 2,
      y: 48,
      fields: [],
      methods: [
        { visibility: '+', name: 'id', params: '', returns: 'String', isAbstract: true },
        { visibility: '+', name: 'amountCents', params: '', returns: 'long', isAbstract: true },
        { visibility: '+', name: 'time', params: '', returns: 'Instant', isAbstract: true },
        { visibility: '+', name: 'addsTo', params: 'accountId', returns: 'boolean', isAbstract: true },
        { visibility: '+', name: 'takesFrom', params: 'accountId', returns: 'boolean', isAbstract: true },
      ],
    },
    {
      id: 'deposit',
      name: 'Deposit',
      kind: 'record',
      x: 2,
      y: 82,
      fields: [
        { visibility: '-', name: 'id', type: 'String', isFinal: true },
        { visibility: '-', name: 'accountId', type: 'String', isFinal: true },
        { visibility: '-', name: 'amountCents', type: 'long', isFinal: true },
        { visibility: '-', name: 'time', type: 'Instant', isFinal: true },
      ],
      methods: [],
    },
    {
      id: 'transfer',
      name: 'Transfer',
      kind: 'record',
      x: 48,
      y: 82,
      fields: [
        { visibility: '-', name: 'id', type: 'String', isFinal: true },
        { visibility: '-', name: 'fromAccountId', type: 'String', isFinal: true },
        { visibility: '-', name: 'toAccountId', type: 'String', isFinal: true },
        { visibility: '-', name: 'amountCents', type: 'long', isFinal: true },
        { visibility: '-', name: 'time', type: 'Instant', isFinal: true },
      ],
      methods: [],
    },
    {
      id: 'log',
      name: 'TransactionLog',
      kind: 'interface',
      x: 84,
      y: 32,
      fields: [],
      methods: [
        { visibility: '+', name: 'append', params: 'transaction', returns: 'void', isAbstract: true },
        { visibility: '+', name: 'matching', params: 'spec', returns: 'List<Transaction>', isAbstract: true },
      ],
    },
    {
      id: 'memory',
      name: 'InMemoryTransactionLog',
      kind: 'class',
      x: 84,
      y: 54,
      fields: [{ visibility: '-', name: 'transactions', type: 'List<Transaction>', isFinal: true }],
      methods: [
        { visibility: '+', name: 'append', params: 'transaction', returns: 'void' },
        { visibility: '+', name: 'matching', params: 'spec', returns: 'List<Transaction>' },
      ],
    },
    {
      id: 'spec',
      name: 'TransactionSpec',
      kind: 'interface',
      x: 152,
      y: 32,
      fields: [],
      methods: [
        { visibility: '+', name: 'isSatisfiedBy', params: 'transaction', returns: 'boolean', isAbstract: true },
        { visibility: '+', name: 'and', params: 'other', returns: 'TransactionSpec' },
        { visibility: '+', name: 'or', params: 'other', returns: 'TransactionSpec' },
        { visibility: '+', name: 'not', params: '', returns: 'TransactionSpec' },
      ],
    },
    {
      id: 'specs',
      name: 'TransactionSpecs',
      kind: 'class',
      x: 152,
      y: 62,
      fields: [],
      methods: [
        { visibility: '+', name: 'moneyIn', params: 'accountId', returns: 'TransactionSpec', isStatic: true },
        { visibility: '+', name: 'moneyOut', params: 'accountId', returns: 'TransactionSpec', isStatic: true },
        { visibility: '+', name: 'amountAtLeast', params: 'cents', returns: 'TransactionSpec', isStatic: true },
        { visibility: '+', name: 'between', params: 'start, end', returns: 'TransactionSpec', isStatic: true },
      ],
    },
  ],
  relations: [
    { id: 'r-accounts', from: 'wallet', to: 'account', kind: 'composition', label: 'accounts', toMultiplicity: '0..*', field: 'accounts' },
    { id: 'r-creates', from: 'wallet', to: 'transaction', kind: 'dependency', label: 'creates' },
    { id: 'r-deposit', from: 'deposit', to: 'transaction', kind: 'realization' },
    { id: 'r-transfer', from: 'transfer', to: 'transaction', kind: 'realization' },
    { id: 'r-log', from: 'wallet', to: 'log', kind: 'association', navigable: true, label: 'log', toMultiplicity: '1', field: 'log' },
    { id: 'r-memory', from: 'memory', to: 'log', kind: 'realization' },
    { id: 'r-matching', from: 'log', to: 'spec', kind: 'dependency', label: 'matching' },
    { id: 'r-specs', from: 'specs', to: 'spec', kind: 'dependency', label: 'builds' },
    { id: 'r-keys', from: 'wallet', to: 'transfer', kind: 'association', navigable: true, label: 'transfersByKey', toMultiplicity: '0..*', field: 'transfersByKey' },
  ],
  stages: [
    {
      caption: 'Part 1: Wallet keeps its accounts and creates a Deposit or a Transfer for every movement of money.',
      add: ['wallet', 'account', 'transaction', 'deposit', 'transfer', 'r-accounts', 'r-creates', 'r-deposit', 'r-transfer'],
      focus: ['wallet', 'transaction'],
    },
    {
      caption: 'Part 2: every transaction goes into a TransactionLog, and history searches are TransactionSpec rules.',
      add: ['log', 'memory', 'spec', 'specs', 'r-log', 'r-memory', 'r-matching', 'r-specs'],
      focus: ['log', 'spec'],
    },
    {
      caption: 'Part 3: no new classes. Each Account is its own lock, and Wallet remembers each idempotency key\'s transfer.',
      add: ['r-keys'],
      focus: ['wallet', 'account'],
    },
  ],
};

/** A retried transfer from Ben's phone to Ana, as the final solution runs it. */
const transferSequence: SequenceSpec = {
  participants: [
    { id: 'phone', label: "Ben's phone", kind: 'actor' },
    { id: 'wallet', label: 'wallet: Wallet' },
    { id: 'keys', label: 'transfersByKey' },
    { id: 'a1', label: 'A1: Account' },
    { id: 'a2', label: 'A2: Account' },
    { id: 'log', label: 'log: TransactionLog' },
  ],
  messages: [
    {
      from: 'phone',
      to: 'wallet',
      label: 'transfer("pay-1", A2, A1, 500)',
      kind: 'sync',
      caption: "Ben's account A2 pays Ana's account A1. The phone made up the key pay-1 for this one payment and will send it again on every retry.",
    },
    {
      from: 'wallet',
      to: 'keys',
      label: 'computeIfAbsent("pay-1", ...)',
      kind: 'sync',
      caption: 'No transfer has this key yet, so the map runs the transfer, once. A retry with pay-1 that arrives now waits here for the answer.',
    },
    {
      from: 'wallet',
      to: 'a1',
      label: 'lock A1',
      kind: 'sync',
      caption: 'The lower id is locked first, A1, even though A2 pays. Every transfer agrees on this order, so no two transfers can wait for each other in a circle.',
    },
    { from: 'wallet', to: 'a2', label: 'lock A2', kind: 'sync', caption: 'Then the other account. The wallet holds both locks until the transfer is recorded.' },
    {
      from: 'wallet',
      to: 'a2',
      label: 'debit(500)',
      kind: 'sync',
      caption: 'A2 checks its balance and takes the money off in one step. No other transfer can spend the same money in between, because A2 is locked.',
    },
    { from: 'wallet', to: 'a1', label: 'credit(500)', kind: 'sync', caption: 'The money arrives in A1.' },
    {
      from: 'wallet',
      to: 'log',
      label: 'append(T7)',
      kind: 'sync',
      caption: "The transfer is recorded while both accounts are still locked, so each account's history lists its changes in the order they happened.",
    },
    {
      from: 'wallet',
      to: 'phone',
      label: 'T7',
      kind: 'return',
      caption: 'The locks are released, and the map now holds T7 under pay-1. A retry with pay-1 gets this same T7 and moves nothing.',
    },
  ],
};

const parts = [
  problemPart('digital-wallet', 1, diagram, {
    requirement: 'Part 1: open accounts, add money to them and transfer money between them, never letting a balance drop below zero.',
    brief: `Build \`Wallet\` in \`digitalwallet.service\`. Money is always \`long\` cents. The records \`Deposit\` and \`Transfer\`, the [[sealed-type|sealed]] interface \`Transaction\` they implement, the two exceptions and \`ManualClock\` are given; the tests call:

- \`new Wallet(Clock clock)\`.
- \`String openAccount(String owner)\` opens an empty account and returns its id: \`"A1"\`, then \`"A2"\` and so on. Throw \`IllegalArgumentException\` for a blank owner. \`String owner(String accountId)\` returns the name.
- \`Deposit addMoney(String accountId, long amountCents)\` adds money from outside the wallet, such as from a bank card.
- \`Transfer transfer(String fromAccountId, String toAccountId, long amountCents)\` moves money from one account to another.
- \`long balance(String accountId)\` returns the balance in cents.

Every deposit and transfer gets the next transaction id (\`"T1"\`, \`"T2"\` and so on, shared by both kinds) and the clock's time. Throw \`IllegalArgumentException\` for an amount of zero or less or a transfer to the same account, \`AccountNotFoundException\` for an unknown id, and \`InsufficientFundsException\` when the paying account has less than the amount. A refused call changes nothing and uses up no id.`,
    hints: [
      'An `Account` class with an id, an owner and a balance keeps the money rules in one place. The wallet keeps its accounts in a map by id and counts accounts and transactions for the ids.',
      'Run every check that can fail (the amount, both accounts, the balance) before you change anything, and take the transaction id last, so a refused call leaves no trace.',
      'In `transfer`, `from.debit(amount)` can check the balance and throw before it subtracts; only then call `to.credit(amount)` and build `new Transfer(nextId(), fromId, toId, amount, clock.instant())`.',
    ],
    solutionNotes:
      '`Account` is package-private in `digitalwallet.service`, so only the wallet can change a balance, and `debit` checks the balance before it subtracts. Every check runs before any change, and the id is taken last, so a refused call uses up nothing. `Transaction` is a [[sealed-type|sealed]] interface with two [[record|records]], so a deposit never needs an empty paying account: each kind answers `addsTo` and `takesFrom` itself.',
    openFirst: 'digitalwallet/service/Wallet.java',
  }),
  problemPart('digital-wallet', 2, diagram, {
    requirement: 'Part 2: customers want to search their history for money in or out, deposits or transfers, amounts and time windows, combined freely.',
    brief: `Every transaction now goes into a \`TransactionLog\` (given): \`append\` records one, and \`matching(spec)\` returns the ones a rule accepts, oldest first. \`InMemoryTransactionLog\` (given) keeps them in a list. History filters are [[specification-pattern|specifications]]: a \`TransactionSpec\` is one yes-or-no rule with \`isSatisfiedBy(Transaction)\`.

- Replace the constructor with \`Wallet(TransactionLog log, Clock clock)\`, and append every deposit and transfer to the log. A refused call records nothing.
- \`List<Transaction> history(String accountId, TransactionSpec spec)\` returns the account's transactions (deposits into it, and transfers it sent or received) that the rule accepts, oldest first, in a list the caller cannot change. Throw \`AccountNotFoundException\` for an unknown account and \`NullPointerException\` for a missing rule.
- In \`TransactionSpec\`, write the default methods \`and\`, \`or\` and \`not\`. \`and\` and \`or\` throw \`NullPointerException\` for a missing rule.
- In \`TransactionSpecs\`, write \`any()\`, \`deposits()\`, \`transfers()\`, \`moneyIn(accountId)\` (deposits into it and transfers it received), \`moneyOut(accountId)\` (transfers it sent), \`involving(accountId)\` (either), \`amountAtLeast(cents)\` and \`amountAtMost(cents)\` (both inclusive), and \`between(start, end)\`.
- \`between\` keeps times from \`start\` up to but not including \`end\`, a [[half-open-interval|half-open interval]], and throws \`IllegalArgumentException\` when the end comes before the start.

For example, \`history("A1", moneyIn("A1").and(amountAtLeast(2_000)))\` finds every deposit or incoming transfer of 20.00 or more. A design check makes sure \`Wallet\` names only \`TransactionLog\`, never \`InMemoryTransactionLog\`. The part 1 rules still hold.`,
    hints: [
      'Each rule is one lambda: `moneyOut(id)` is `t -> t.takesFrom(id)`, and `deposits()` is `t -> t instanceof Deposit`. `Transaction` already answers `addsTo` and `takesFrom` for both kinds.',
      '`and` returns a new rule that asks both: `t -> isSatisfiedBy(t) && other.isSatisfiedBy(t)`. `or` and `not` have the same shape, and `involving(id)` is `moneyIn(id).or(moneyOut(id))`.',
      '`history` is one query once you have checked that the account exists: `log.matching(TransactionSpecs.involving(accountId).and(spec))`. The list the log returns is already read-only.',
    ],
    solutionNotes:
      'History is one query: the log keeps every transaction once, and `history` asks it for `involving(accountId).and(spec)`. Each filter is a one-line [[specification-pattern|specification]], and `and`, `or` and `not` build bigger rules from small ones, so the wallet never grows a method per combination. `Wallet` names only the `TransactionLog` interface, and `Main` picks the in-memory one.',
    openFirst: 'digitalwallet/spec/TransactionSpecs.java',
  }),
  problemPart('digital-wallet', 3, diagram, {
    requirement: 'Part 3: transfers now arrive from many phones at once, two friends can pay each other at the same moment, and a phone that times out retries its transfer.',
    brief: `Many threads now share one \`Wallet\`, and every public method must be safe to call from several of them at once:

- Give each account its own lock. A deposit locks its account, and a transfer locks both of its accounts, always the one whose id comes first (\`String.compareTo\`) first. Then two transfers can never each hold one account and wait for the other, which would be a [[deadlock]].
- Hold the locks from the balance check to the end, and append to the log before you release them, so each account's history lists its changes in the order they happened.
- Transfers that share no account must not wait for each other, so use no lock for the whole wallet. Take ids from counters that are safe for many threads, such as \`AtomicLong\`.

Then add \`Transfer transfer(String idempotencyKey, String fromAccountId, String toAccountId, long amountCents)\`, so a phone can retry safely with an [[idempotency-key|idempotency key]]:

- The first call with a key makes the transfer and remembers it under the key.
- A retry with the same key, accounts and amount returns that same \`Transfer\` and moves nothing. The same key with a different transfer throws \`IdempotencyKeyReusedException\` (given) and changes nothing.
- A refused transfer is not remembered, so its retry tries again. A blank key throws \`IllegalArgumentException\`.
- Two calls with the same key at the same moment make one transfer, and both get it back.

The racing tests hold each transaction inside \`TransactionLog.append\` until the other threads have arrived there or are waiting for a lock. The part 1 and 2 tests still apply.`,
    hints: [
      'A transfer is a [[check-then-act]] on two balances. Ask what a second transfer could do between the balance check and the debit, and between the debit and the log append.',
      '`Account first = from.id().compareTo(to.id()) < 0 ? from : to;` then `synchronized (first) { synchronized (second) { ... } }`, with the debit, the credit and `log.append` inside both blocks.',
      '`ConcurrentHashMap.computeIfAbsent(key, k -> transfer(from, to, cents))` runs the transfer at most once per key, makes a racing retry wait, and remembers nothing when the transfer throws. Then compare the returned transfer\'s accounts and amount with the call\'s.',
    ],
    solutionNotes:
      'Each `Account` is its own lock, and a transfer always takes the lower id first, so the deadlock cycle can never form, while transfers between unrelated accounts run in parallel. The log append sits inside both locks, so the history agrees with the balances. Retries go through `computeIfAbsent`, which makes "is this key new? then transfer and remember it" one atomic step per key.',
    openFirst: 'digitalwallet/service/Wallet.java',
  }),
];

const solution = parts[parts.length - 1]!.solution;

const problem: Problem = {
  id: 'digital-wallet',
  number: 28,
  title: 'Digital wallet',
  tier: 2,
  flagship: false,
  styles: ['MC', 'PM'],
  minutes: 90,
  prompt: 'Design a digital wallet. People keep money in it, add more from their bank card, send it to each other and look back at what they spent.',
  askTheInterviewer: [
    {
      q: 'Can a balance ever go below zero?',
      answer: 'No. A transfer that needs more than the balance is refused, and nothing moves.',
      importance: 'mustAsk',
      why: 'It makes "check the balance, then take the money" an [[invariant]] the wallet must protect, and it names `InsufficientFundsException`. With several threads, that check-then-act is the race at the heart of part 3.',
    },
    {
      q: 'How should money be stored?',
      answer: 'Whole cents, in one currency.',
      importance: 'mustAsk',
      why: 'It means `long` cents everywhere and never `double`, whose rounding loses cents. One currency keeps conversion out of the round.',
    },
    {
      q: 'Can several transfers happen at the same time, even between the same two accounts?',
      answer: 'Yes. People use the wallet from many phones at once, and two friends may pay each other at the same moment.',
      importance: 'mustAsk',
      why: 'Every balance becomes [[shared-mutable-state|shared mutable state]], and two crossing transfers that lock their accounts in different orders can [[deadlock]]. This answer is why part 3 needs a [[lock-ordering|lock order]].',
    },
    {
      q: 'What happens when a phone loses its connection and sends the same transfer again?',
      answer: 'It sends the same idempotency key with the retry, and the money must move only once.',
      importance: 'mustAsk',
      why: 'It calls for [[idempotent]] transfers: the wallet remembers each key\'s result and returns it to a retry. Without the key, a retry and a second real payment look the same.',
    },
    {
      q: 'Which filters does the history need?',
      answer: 'Money in or out, deposits or transfers, an amount range and a time window, combined any way the customer likes.',
      importance: 'useful',
      why: 'Free combinations rule out one method per filter. Small rule objects that combine with and, or and not, the [[specification-pattern|Specification pattern]], cover every combination with a handful of classes.',
    },
    {
      q: 'Where does added money come from?',
      answer: 'From outside the wallet, such as a bank card. Charging the card is another system\'s job.',
      importance: 'useful',
      why: 'A deposit has no paying account, so it is its own kind of transaction. Modeling it as a separate record avoids a transfer with an empty sender.',
    },
    {
      q: 'Does a refused transfer get a transaction id?',
      answer: 'No. Ids T1, T2 and so on belong only to money that moved.',
      importance: 'useful',
      why: 'It decides the order of the steps: every check first, the id last. A refused call then leaves no gap in the ids.',
    },
    {
      q: 'If a retry arrives with the same key but a different amount, what should happen?',
      answer: 'Refuse it. A key belongs to exactly one transfer.',
      importance: 'useful',
      why: 'It adds `IdempotencyKeyReusedException`, and it means the wallet must store the request with its result, not just the fact that the key was seen.',
    },
    {
      q: 'Does the history have to survive a restart?',
      answer: 'Not in this round. Keep it in memory, but a database will hold it later.',
      importance: 'useful',
      why: 'In-memory storage keeps the round small, and "a database later" says to put the log behind an interface, a [[repository]], so the wallet never changes when it moves.',
    },
    {
      q: 'Is a time window inclusive at both ends?',
      answer: 'From the start time, up to but not including the end.',
      importance: 'useful',
      why: 'A [[half-open-interval|half-open window]] lets one day end exactly where the next begins, with no transaction counted twice.',
    },
    {
      q: 'Is there a limit on how much an account can send?',
      answer: 'Not today. A daily limit may come later.',
      importance: 'useful',
      why: 'It keeps limits out of the three parts while warning that a rule may arrive. The daily limit extension shows where it would plug in.',
    },
    {
      q: 'Which phones does the app run on?',
      answer: 'Both of the big ones. It makes no difference to you.',
      importance: 'irrelevant',
      why: 'The classes you design end at the wallet\'s public methods, and no phone platform changes them.',
    },
  ],
  parts,
  walkthrough: {
    requirements: {
      functional: [
        'Open accounts, add money from outside and send money between accounts, never letting a balance go below zero.',
        'Give every deposit and transfer an id and a time, and refuse a bad call without changing anything.',
        "Search an account's history with rules that combine: money in or out, deposits or transfers, an amount range and a time window.",
        'Make a transfer safe to retry with an idempotency key, so a retry never moves the money twice.',
        'Let many threads use the wallet at once with no deadlock and no lost money.',
      ],
      nonFunctional: [
        'Thread-safe: every public method of `Wallet` works under concurrent calls, and transfers between unrelated accounts never wait for each other.',
        'Extensible: a new history filter is one more rule, and the log can move to a database without editing `Wallet`.',
        'In-memory storage, with time from an injected `Clock`, so tests and the demo repeat exactly.',
      ],
      outOfScope: [
        'Charging the bank card behind a deposit, and paying money out of the wallet.',
        'Several currencies, fees, interest and limits on what an account may hold or send.',
        'Keeping data across restarts, and the phone app itself.',
      ],
    },
    useCases: [
      'A customer opens an account and adds money from a bank card.',
      'A customer sends money to a friend, and the wallet refuses it when the balance is too low.',
      'A customer searches their history, such as the money they sent last week or every transfer with one friend.',
      'A phone times out and retries a transfer, and the money still moves once.',
      'Two friends pay each other at the same moment, and both transfers finish.',
    ],
    api: [
      {
        signature: 'Wallet(TransactionLog log, Clock clock)',
        description: 'Builds an empty wallet that records into the log. Throws NullPointerException for a missing log or clock.',
      },
      {
        signature: 'String openAccount(String owner)',
        description: 'Opens an empty account and returns its id, A1 first. Throws IllegalArgumentException for a blank owner.',
      },
      {
        signature: 'Deposit addMoney(String accountId, long amountCents)',
        description: 'Adds money from outside the wallet. Throws IllegalArgumentException for an amount of zero or less, and AccountNotFoundException.',
      },
      {
        signature: 'Transfer transfer(String fromAccountId, String toAccountId, long amountCents)',
        description: 'Moves money between two accounts, locking both in id order. Throws InsufficientFundsException when the payer has too little, and changes nothing.',
      },
      {
        signature: 'Transfer transfer(String idempotencyKey, String fromAccountId, String toAccountId, long amountCents)',
        description: 'The same transfer, made at most once per key; a retry gets the first Transfer back. Throws IdempotencyKeyReusedException for a key used for a different transfer.',
      },
      {
        signature: 'List<Transaction> history(String accountId, TransactionSpec spec)',
        description: "The account's transactions that the rule accepts, oldest first, in a read-only list.",
      },
      {
        signature: 'long balance(String accountId)',
        description: 'The balance in cents, read under the account\'s lock.',
      },
    ],
    entities: [
      { name: 'Wallet', why: 'The service every caller uses: it runs each use case and owns the lock order.' },
      { name: 'Account', why: 'One balance and its own lock. It is package-private, so only the wallet can change money.' },
      { name: 'Transaction', why: 'A sealed interface for anything that moved money, so rules ask addsTo and takesFrom instead of checking types.' },
      { name: 'Deposit', why: 'Money from outside the wallet into one account: an immutable record with no paying account.' },
      { name: 'Transfer', why: 'Money from one account to another; the idempotency map stores it as the answer to a retry.' },
      { name: 'TransactionLog', why: 'The repository for every transaction, so a database can replace the list later.' },
      { name: 'InMemoryTransactionLog', why: 'The log in a list, with every method synchronized, so threads can share it.' },
      { name: 'TransactionSpec', why: 'One yes-or-no rule about a transaction, with and, or and not to build bigger rules.' },
      { name: 'TransactionSpecs', why: 'The basic rules in one place: money in or out, kind, amount and time window.' },
    ],
    diagram,
    patternsUsed: [
      {
        pattern: 'Specification',
        why: 'Customers combine filters freely, so each filter is a small `TransactionSpec`, and `and`, `or` and `not` build any combination. A new filter is one more method in `TransactionSpecs`, and `Wallet.history` never changes.',
      },
      {
        pattern: 'Repository',
        why: '`TransactionLog` hides where transactions live behind `append` and `matching`. The wallet names only the interface, so a database log is a new class, not an edit.',
      },
      {
        pattern: 'Value Object',
        why: '`Deposit` and `Transfer` are immutable [[record|records]], so the log, the idempotency map and every caller can share them across threads without a lock.',
      },
      {
        pattern: 'Dependency Injection',
        why: 'The log and the clock arrive through the constructor, and `Main` is the [[composition-root|composition root]] that picks them. The racing tests inject a gated log the same way.',
      },
    ],
    patternsNotUsed: [
      {
        pattern: 'Singleton',
        why: 'There is one wallet in the demo, but a static instance would share accounts and keys between tests, and each racing test needs a fresh wallet with its own gated log. Create one in `Main` and pass it around.',
      },
      {
        pattern: 'Strategy',
        why: 'No rule varies in the three parts: a transfer is always "enough money, then move it". The daily limit extension adds the first strategy, `TransferLimit`, when a rule that changes arrives.',
      },
      {
        pattern: 'Command',
        why: 'A transfer is never undone or queued, so a record of what happened is enough. A reversal would be a new transaction that moves the money back, not an undo.',
      },
      {
        pattern: 'Optimistic Locking',
        why: 'A version number per account with retry on conflict would also work, but a transfer here takes microseconds and must check two balances together. Two short [[pessimistic-locking|pessimistic]] locks in a fixed order are simpler to get right.',
      },
    ],
    sequence: transferSequence,
    solution,
    solutionNotes: {
      'digitalwallet/service/Wallet.java:25': 'The registry is a ConcurrentHashMap, so threads look accounts up safely. It guards only the map: each balance has its own lock.',
      'digitalwallet/service/Wallet.java:28': 'Two transfers on different accounts take ids at the same moment, so the counter is an AtomicLong rather than a plain long.',
      'digitalwallet/service/Wallet.java:53': 'A deposit locks only its own account, so it waits for a transfer using that account and for nothing else.',
      'digitalwallet/service/Wallet.java:69': 'The lock order: the lower id is always locked first, whichever account pays. No two transfers can then hold one account each and wait for the other.',
      'digitalwallet/service/Wallet.java:73': 'The balance check and the debit happen while both accounts are locked, so no other transfer can spend the same money in between.',
      'digitalwallet/service/Wallet.java:76': "The transfer is recorded before the locks are released, so the log lists each account's changes in the order they happened.",
      'digitalwallet/service/Wallet.java:87': 'computeIfAbsent runs the transfer at most once per key, and a retry that arrives meanwhile waits for it. When the transfer throws, nothing is remembered.',
      'digitalwallet/service/Wallet.java:89': 'A key that comes back with a different transfer is refused, rather than answered with a transfer the caller never asked for.',
      'digitalwallet/service/Wallet.java:106': "History is one query: transactions involving the account, and whatever rule the caller passed.",
      'digitalwallet/service/Account.java:12': "The balance is guarded by the account's own lock, which the wallet holds around every change.",
      'digitalwallet/model/Transaction.java:6': 'A sealed interface with two records: each kind answers addsTo and takesFrom itself, so no rule needs a null check.',
      'digitalwallet/spec/TransactionSpec.java:14': 'and builds a new rule from two; no rule class ever needs to know about the others.',
      'digitalwallet/spec/TransactionSpecs.java:59': 'A half-open window: the start counts and the end does not, so back-to-back windows never share a transaction.',
      'digitalwallet/Main.java:62': 'Both threads start at the same moment, and the joins have a timeout, so a deadlock would print false instead of hanging the demo.',
    },
    demoOutput: demoOutput('digital-wallet-p3'),
    concurrency: `**What is shared.** Every account's balance, the registry of accounts, the two id counters, the transaction log and the idempotency keys. A transfer is a [[check-then-act]] on two balances: check that the payer has enough, take it off, add it to the payee, record it. Two transfers that both check before either takes would spend the same money twice, and a record written after the locks are released could list a debit before the deposit that paid for it.

**What guards it.** Each \`Account\`'s own lock. A deposit takes its account's lock, and a transfer takes both, always the lower id first, from the balance check to the log append. The registry is a [[concurrent-hash-map|ConcurrentHashMap]], the counters are [[atomic-variable|atomic variables]], and the given log is synchronized. For retries, \`computeIfAbsent\` makes "is this key new? then transfer and remember it" one atomic step per key; the key's slot is taken before any account lock, never after, so that step adds no new lock order.

**Why this lock granularity.** One lock for the whole wallet would be correct and simpler, but every transfer would wait for every other, even between strangers. A lock per account lets unrelated transfers run in parallel, and the price is a [[lock-ordering|lock order]]: without it, Ana paying Ben while Ben pays Ana leaves each transfer holding one account and waiting forever for the other. Any fixed order works; the account id is the simplest one everybody can compute.

**How the tests force it.** A gated log holds each transfer inside \`append\`, where it still holds both locks, until the other racing threads have arrived or are waiting for a lock. That makes every race happen on every run, and the lock-order test checks that a waiting transfer holds nothing, so a "lock from, then to" design fails every time without ever really deadlocking.`,
    edgeCases: [
      'A transfer of exactly the balance leaves zero, and one cent more is refused with InsufficientFundsException.',
      'A transfer to the same account, or an amount of zero or less: IllegalArgumentException, and nothing changes.',
      'An unknown account id anywhere: AccountNotFoundException.',
      'Refused calls use up no transaction id, so the next transaction gets the next number.',
      'A refused transfer with a key is not remembered, so its retry runs again once the money is there.',
      'The same key with a different amount or receiving account: IdempotencyKeyReusedException, and nothing moves.',
      'between(start, start) keeps nothing, and an end before the start is refused.',
    ],
    testsExplained: [
      {
        test: 'a transfer that waits for a busy account holds no lock on its other account',
        proves: 'Transfers lock the lower id first. While A2 to A1 waits for A1, A2 must stay free, so a third transfer from A2 can still run; a "from, then to" order fails here on every run.',
      },
      {
        test: 'Ana and Ben send each other money at the same moment, and both transfers finish',
        proves: 'Crossing transfers cannot deadlock, and they are never recorded at the same moment, because each holds both accounts while it records.',
      },
      {
        test: 'transfers between two different pairs of accounts run at the same time',
        proves: 'There is no lock for the whole wallet: two transfers that share no account are both inside the log at once.',
      },
      {
        test: 'two calls with the same idempotency key at the same moment move the money once',
        proves: 'Checking the key and making the transfer are one atomic step. A get-then-put on the map would let the retry move the money a second time.',
      },
      {
        test: 'a refused transfer is not remembered, so its retry goes through once the money is there',
        proves: 'Only a transfer that happened is stored under its key, so a failure is not frozen into the answer.',
      },
      {
        test: 'four threads making random transfers among four accounts never lose a cent, and the log agrees',
        proves: "No money appears or vanishes under load, and replaying each account's history in log order adds up to its balance without going below zero.",
      },
      {
        test: 'between keeps transactions from the start time up to, but not including, the end',
        proves: 'The time window is half-open, so back-to-back windows never count a transaction twice.',
      },
      {
        test: 'Wallet depends on the TransactionLog interface, never on a concrete log',
        proves: 'An ArchUnit rule shows that the wallet names only the repository interface, so a database log needs no edit to Wallet.',
      },
    ],
    extensions: [
      {
        whatIf: 'What if each account may send at most 300.00 a day?',
        change:
          'Add a `TransferLimit` interface, a [[strategy-pattern|strategy]], with `DailyLimit` as today\'s rule: it adds up the account\'s money out for the current day from the log. The wallet asks it inside both locks, because checking the limit and taking the money must be one step, or two transfers could each squeeze under the limit. `Main` wires in `DailyLimit`, and the old constructor passes `TransferLimit.none()`, so every existing caller keeps working.',
        before: pickFiles(solution, ['digitalwallet/service/Wallet.java', 'digitalwallet/Main.java']),
        after: unitFiles(`${EXT}/ext-daily-limit`, { only: ['TransferLimit.java', 'DailyLimit.java', 'LimitExceededException.java', 'Wallet.java', 'Main.java'] }),
      },
      {
        whatIf: 'What if each statement line shows the balance right after it?',
        change:
          'Add a `StatementLine` record and a `statement` method that replays the account\'s whole history from zero and keeps the lines the rule accepts, each with its [[running-balance|running balance]]. The replay is right only because part 3 appends to the log inside the account locks, so the log lists each account\'s changes in the order they happened. Nothing else changes.',
        before: pickFiles(solution, ['digitalwallet/service/Wallet.java']),
        after: unitFiles(`${EXT}/ext-running-balance`, { only: ['StatementLine.java', 'Wallet.java'] }),
      },
    ],
    complexity: [
      { operation: 'transfer, with or without a key', time: 'O(1) on average: two map lookups, two locks and one append', space: 'O(1), plus one map entry per key' },
      { operation: 'history, with N transactions in the log', time: 'O(N): the log tests every transaction against the rule', space: 'O(N) for the matches' },
      { operation: 'balance', time: 'O(1)', space: 'O(1)' },
    ],
    mistakes: [
      'Locking the paying account and then the receiving one. Ana paying Ben while Ben pays Ana leaves each transfer holding one lock and waiting forever for the other.',
      'One lock for the whole wallet. It is safe, but every transfer waits for every other, even between strangers.',
      'Checking the balance before taking the lock, or locking only `debit`. Two transfers both see enough money, and the account goes below zero.',
      'Recording the transaction after the locks are released. The history can then show money leaving before the deposit that paid for it.',
      'Handling a key with `get`, then a transfer, then `put`. Two retries both miss the key and both move the money.',
      'Money as `double`, or a transaction with a null sender for deposits. Use `long` cents and a separate `Deposit` record.',
    ],
    levelSignals: [
      {
        level: 'entry',
        signals: [
          'Deposits and transfers work in `long` cents, with named exceptions for a low balance and an unknown account.',
          'A refused call changes nothing, and the code reads like the use cases.',
        ],
      },
      {
        level: 'mid',
        signals: [
          'History filters are specifications combined with and, or and not, and the log sits behind an interface.',
          'Spots the check-then-act in `transfer` and guards both balances with locks taken in a fixed order.',
        ],
      },
      {
        level: 'senior',
        signals: [
          'Explains why the log append sits inside the locks, and why a per-account lock beats one wallet lock here.',
          'Makes retries one atomic step per key, refuses a reused key, and says how the same rules map onto a database.',
        ],
      },
    ],
  },
  followUps: [
    {
      q: 'Ana sends Ben 5.00 at the same moment Ben sends Ana 3.00. What happens?',
      a: "Both transfers lock the lower id first, A1, so one of them gets it and the other waits without holding anything. The first takes A2 too, moves its money, records it and releases both, and then the second runs. If each locked its own paying account first, each would hold one account and wait forever for the other: a deadlock.",
    },
    {
      q: 'A phone times out and retries a transfer. How do you stop the money moving twice?',
      a: 'The phone sends the same idempotency key with every retry, and the wallet remembers each key\'s transfer. The first call makes the transfer inside `computeIfAbsent`, and any retry, even one racing the first, gets that same transfer back. A key that comes back with a different amount is refused.',
    },
    {
      q: 'How would you add a daily limit on what an account can send?',
      a: 'Put the rule behind a `TransferLimit` interface and inject it, with `DailyLimit` summing today\'s money out from the log. The wallet asks it inside both account locks, so the limit check and the debit are one step, and the old constructor passes a "no limit" rule so nothing else changes.',
    },
    {
      q: 'Why not one lock for the whole wallet?',
      a: 'It would be correct and simpler, and for a small app it might be fine. But every transfer would wait for every other, even between strangers, and a busy wallet would spend its time queueing. Per-account locks let unrelated transfers run in parallel, at the price of a lock order that you must follow everywhere.',
    },
    {
      q: 'What changes when the log and balances move to a database?',
      a: 'A new `TransactionLog` class does the storage, and the wallet does not change. The locking moves into the database: lock the two account rows in id order inside one database transaction, or keep a version number per account and retry on conflict. The idempotency keys become a table with a unique key, so two retries cannot both insert.',
    },
    {
      q: 'How long do you keep idempotency keys?',
      a: 'In memory they pile up forever, which is fine for a round but not for a real service. Keep each key for a fixed window, such as a day, longer than any client keeps retrying, and drop older ones. A retry after the window is treated as a new transfer.',
    },
    {
      q: 'How would you show a running balance on every statement line?',
      a: "Replay the account's history from zero in log order, adding deposits and money in and subtracting money out, and keep the lines the filter accepts. It works because each account's changes are recorded in the order they happened, inside its lock.",
    },
  ],
  rubric: [
    { area: 'correctness', item: 'Deposits, transfers, history and retries behave as the parts describe: a retried key moves money once, and a refused call changes nothing.', weight: 20, lessonId: 'testing-demoing' },
    { area: 'threadSafety', item: 'Each account has its own lock, transfers always lock the lower id first, and the log append sits inside both locks.', weight: 20, lessonId: 'deadlock' },
    { area: 'patterns', item: 'History filters are Specification objects combined with and, or and not, not a method per combination.', weight: 10, lessonId: 'specification-interpreter' },
    { area: 'extensibility', item: '`Wallet` names only `TransactionLog`, so a database log plugs in without editing it.', weight: 10, lessonId: 'repositories' },
    { area: 'encapsulation', item: 'Balances change only inside the wallet: `Account` is package-private, and transactions are immutable records.', weight: 10, lessonId: 'encapsulation' },
    { area: 'validation', item: 'Bad amounts, unknown accounts, transfers to self and reused keys fail fast with named exceptions.', weight: 10, lessonId: 'error-handling' },
    { area: 'responsibilities', item: '`Wallet` runs the use cases, `Account` guards one balance, the log stores, and the rules decide what a search keeps.', weight: 5, lessonId: 'responsibilities' },
    { area: 'tests', item: 'Tests force each race with a gated log instead of hoping for it, and `Main` shows every part running.', weight: 10, lessonId: 'testing-concurrency' },
    { area: 'naming', item: 'Names say what the money does: `addsTo`, `takesFrom`, `moneyIn`, `moneyOut`, `amountCents`.', weight: 5, lessonId: 'naming' },
  ],
};

export default problem;
