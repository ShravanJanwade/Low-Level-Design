import type { Problem, SequenceSpec, StateSpec, UmlDiagram } from '../../types';
import { unitFiles } from '../../java';
import { demoOutput, pickFiles, problemPart } from '../helpers';

const EXT = 'problems/atm';

/** The ATM's classes, one stage per part. Members a later part adds carry `since`. */
const diagram: UmlDiagram = {
  classes: [
    {
      id: 'bank',
      name: 'Bank',
      kind: 'interface',
      x: 2,
      y: 2,
      fields: [],
      methods: [
        { visibility: '+', name: 'verifyPin', params: 'card, pin', returns: 'boolean', isAbstract: true },
        { visibility: '+', name: 'balance', params: 'card', returns: 'long', isAbstract: true },
        { visibility: '+', name: 'withdraw', params: 'card, cents', returns: '', isAbstract: true },
        { visibility: '+', name: 'deposit', params: 'card, cents', returns: '', isAbstract: true },
      ],
    },
    {
      id: 'inMemory',
      name: 'InMemoryBank',
      kind: 'class',
      x: 2,
      y: 32,
      fields: [
        { visibility: '-', name: 'clock', type: 'Clock', isFinal: true, since: 2 },
        { visibility: '-', name: 'accounts', type: 'Map<String, Account>', isFinal: true },
        { visibility: '-', name: 'cards', type: 'Map<String, CardRecord>', isFinal: true },
      ],
      methods: [
        { visibility: '+', name: 'openAccount', params: 'id, cents', returns: '' },
        { visibility: '+', name: 'openAccount', params: 'id, cents, limit', returns: '', since: 2 },
        { visibility: '+', name: 'issueCard', params: 'card, pin, accountId', returns: '' },
      ],
    },
    {
      id: 'account',
      name: 'Account',
      kind: 'class',
      x: 2,
      y: 66,
      fields: [
        { visibility: '-', name: 'balanceCents', type: 'long' },
        { visibility: '-', name: 'dailyLimitCents', type: 'long', isFinal: true, since: 2 },
        { visibility: '-', name: 'clock', type: 'Clock', isFinal: true, since: 2 },
        { visibility: '-', name: 'day', type: 'LocalDate', since: 2 },
        { visibility: '-', name: 'withdrawnTodayCents', type: 'long', since: 2 },
      ],
      methods: [
        { visibility: '~', name: 'balance', params: '', returns: 'long' },
        { visibility: '~', name: 'withdraw', params: 'cents: long', returns: '' },
        { visibility: '~', name: 'deposit', params: 'cents: long', returns: '' },
      ],
    },
    {
      id: 'atm',
      name: 'Atm',
      kind: 'class',
      x: 50,
      y: 2,
      fields: [
        { visibility: '-', name: 'bank', type: 'Bank', isFinal: true },
        { visibility: '-', name: 'cash', type: 'CashDispenser', isFinal: true, since: 1 },
        { visibility: '-', name: 'retainedCards', type: 'List<String>', isFinal: true },
        { visibility: '-', name: 'state', type: 'AtmState' },
        { visibility: '-', name: 'tray', type: 'Banknotes', since: 1 },
      ],
      methods: [
        { visibility: '+', name: 'insertCard', params: 'cardNumber: String', returns: '' },
        { visibility: '+', name: 'enterPin', params: 'pin: String', returns: 'boolean' },
        { visibility: '+', name: 'balance', params: '', returns: 'long' },
        { visibility: '+', name: 'withdraw', params: 'cents: long', returns: '' },
        { visibility: '+', name: 'deposit', params: 'cents: long', returns: '' },
        { visibility: '+', name: 'ejectCard', params: '', returns: '' },
        { visibility: '+', name: 'status', params: '', returns: 'AtmStatus' },
        { visibility: '+', name: 'takeCash', params: '', returns: 'Banknotes', since: 1 },
        { visibility: '+', name: 'notesLeft', params: '', returns: 'Banknotes', since: 1 },
        { visibility: '~', name: 'payOut', params: 'cardNumber, cents', returns: '', since: 1 },
      ],
    },
    {
      id: 'atmState',
      name: 'AtmState',
      kind: 'interface',
      x: 100,
      y: 2,
      fields: [],
      methods: [
        { visibility: '+', name: 'status', params: '', returns: 'AtmStatus', isAbstract: true },
        { visibility: '+', name: 'insertCard', params: 'atm, cardNumber', returns: '' },
        { visibility: '+', name: 'enterPin', params: 'atm, pin', returns: 'boolean' },
        { visibility: '+', name: 'balance', params: 'atm', returns: 'long' },
        { visibility: '+', name: 'withdraw', params: 'atm, cents', returns: '' },
        { visibility: '+', name: 'deposit', params: 'atm, cents', returns: '' },
        { visibility: '+', name: 'ejectCard', params: 'atm', returns: '' },
      ],
    },
    { id: 'idle', name: 'IdleState', kind: 'class', x: 96, y: 40, fields: [], methods: [] },
    {
      id: 'cardInserted',
      name: 'CardInsertedState',
      kind: 'class',
      x: 112,
      y: 40,
      fields: [
        { visibility: '-', name: 'cardNumber', type: 'String', isFinal: true },
        { visibility: '-', name: 'wrongPins', type: 'int' },
      ],
      methods: [],
    },
    {
      id: 'authenticated',
      name: 'AuthenticatedState',
      kind: 'class',
      x: 138,
      y: 40,
      fields: [{ visibility: '-', name: 'cardNumber', type: 'String', isFinal: true }],
      methods: [],
    },
    {
      id: 'cash',
      name: 'CashDispenser',
      kind: 'class',
      x: 50,
      y: 62,
      fields: [{ visibility: '-', name: 'first', type: 'NoteDispenser', isFinal: true }],
      methods: [
        { visibility: '+', name: 'plan', params: 'cents', returns: 'Optional<Banknotes>' },
        { visibility: '+', name: 'dispense', params: 'notes', returns: '' },
        { visibility: '+', name: 'notesLeft', params: '', returns: 'Banknotes' },
      ],
    },
    {
      id: 'note',
      name: 'NoteDispenser',
      kind: 'class',
      x: 50,
      y: 92,
      fields: [
        { visibility: '-', name: 'denomination', type: 'Denomination', isFinal: true },
        { visibility: '-', name: 'next', type: 'NoteDispenser', isFinal: true },
        { visibility: '-', name: 'count', type: 'int' },
      ],
      methods: [
        { visibility: '~', name: 'plan', params: 'cents', returns: 'Optional<Banknotes>' },
        { visibility: '~', name: 'take', params: 'notes', returns: '' },
        { visibility: '~', name: 'left', params: '', returns: 'Banknotes' },
      ],
    },
    {
      id: 'denom',
      name: 'Denomination',
      kind: 'enum',
      x: 54,
      y: 124,
      constants: ['FIFTY', 'TWENTY', 'TEN'],
      fields: [{ visibility: '-', name: 'cents', type: 'long', isFinal: true }],
      methods: [{ visibility: '+', name: 'cents', params: '', returns: 'long' }],
    },
    {
      id: 'banknotes',
      name: 'Banknotes',
      kind: 'record',
      x: 100,
      y: 62,
      fields: [{ visibility: '-', name: 'counts', type: 'Map<Denomination, Integer>', isFinal: true }],
      methods: [
        { visibility: '+', name: 'none', params: '', returns: 'Banknotes', isStatic: true },
        { visibility: '+', name: 'count', params: 'denomination', returns: 'int' },
        { visibility: '+', name: 'totalCents', params: '', returns: 'long' },
        { visibility: '+', name: 'plus', params: 'other', returns: 'Banknotes' },
      ],
    },
  ],
  relations: [
    { id: 'r-bank', from: 'atm', to: 'bank', kind: 'association', navigable: true, label: 'bank', toMultiplicity: '1', field: 'bank' },
    { id: 'r-state', from: 'atm', to: 'atmState', kind: 'association', navigable: true, label: 'state', toMultiplicity: '1', field: 'state' },
    { id: 'r-idle', from: 'idle', to: 'atmState', kind: 'realization' },
    { id: 'r-card', from: 'cardInserted', to: 'atmState', kind: 'realization' },
    { id: 'r-auth', from: 'authenticated', to: 'atmState', kind: 'realization' },
    { id: 'r-inmem', from: 'inMemory', to: 'bank', kind: 'realization' },
    { id: 'r-accounts', from: 'inMemory', to: 'account', kind: 'composition', label: 'accounts', toMultiplicity: '0..*', field: 'accounts' },
    { id: 'r-cash', from: 'atm', to: 'cash', kind: 'association', navigable: true, label: 'cash', toMultiplicity: '1', field: 'cash' },
    { id: 'r-first', from: 'cash', to: 'note', kind: 'composition', label: 'first', toMultiplicity: '1', field: 'first' },
    { id: 'r-denom', from: 'note', to: 'denom', kind: 'association', navigable: true, toMultiplicity: '1', field: 'denomination' },
    { id: 'r-tray', from: 'atm', to: 'banknotes', kind: 'association', navigable: true, label: 'tray', toMultiplicity: '1', field: 'tray' },
  ],
  stages: [
    {
      caption: 'Part 1: Atm hands every action to its current state object, and talks to the bank only through the Bank interface.',
      add: ['bank', 'inMemory', 'account', 'atm', 'atmState', 'idle', 'cardInserted', 'authenticated', 'r-bank', 'r-state', 'r-idle', 'r-card', 'r-auth', 'r-inmem', 'r-accounts'],
      focus: ['atmState'],
    },
    {
      caption: 'Part 2: a CashDispenser builds a chain of NoteDispensers, one link per denomination, and Atm keeps a tray of Banknotes.',
      add: ['cash', 'note', 'denom', 'banknotes', 'r-cash', 'r-first', 'r-denom', 'r-tray'],
      focus: ['cash', 'note'],
    },
    {
      caption: 'Part 3: no new classes. Each Account gains a daily limit and guards itself with its own lock, and the bank reads days from an injected Clock.',
      add: [],
      focus: ['account', 'inMemory'],
    },
  ],
};

/** Withdrawing $80.00 in the final solution. */
const withdrawSequence: SequenceSpec = {
  participants: [
    { id: 'customer', label: 'customer', kind: 'actor' },
    { id: 'atm', label: 'atm: Atm' },
    { id: 'state', label: 'state: AuthenticatedState' },
    { id: 'cash', label: 'cash: CashDispenser' },
    { id: 'bank', label: 'bank: InMemoryBank' },
    { id: 'account', label: 'account: Account' },
  ],
  messages: [
    {
      from: 'customer',
      to: 'atm',
      label: 'withdraw(8_000)',
      kind: 'sync',
      caption: 'The customer asks for $80.00. Atm checks that the amount is positive and hands the call to its current state object.',
    },
    {
      from: 'atm',
      to: 'state',
      label: 'withdraw(atm, 8_000)',
      kind: 'sync',
      caption: 'Only AuthenticatedState accepts a withdrawal. In Idle or Card inserted, the default method in AtmState would throw IllegalStateException here.',
    },
    {
      from: 'state',
      to: 'atm',
      label: 'payOut("4000-0001", 8_000)',
      kind: 'sync',
      caption: 'The state knows whose card is inside, and asks the ATM to pay out for that card.',
    },
    {
      from: 'atm',
      to: 'cash',
      label: 'plan(8_000)',
      kind: 'sync',
      caption: 'First the plan. The chain of note dispensers works out the notes, largest first, and hands nothing out yet.',
    },
    {
      from: 'cash',
      to: 'atm',
      label: '1 x $50, 1 x $20, 1 x $10',
      kind: 'return',
      caption: 'The $50 link takes one note, the $20 link one, and the $10 link the rest. An empty plan would throw CannotDispenseException before the bank is asked.',
    },
    {
      from: 'atm',
      to: 'bank',
      label: 'withdraw("4000-0001", 8_000)',
      kind: 'sync',
      caption: 'Next the bank takes the money. It finds the card’s account in a concurrent map, with no lock on the whole bank.',
    },
    {
      from: 'bank',
      to: 'account',
      label: 'withdraw(8_000)',
      kind: 'sync',
      caption: 'The account’s synchronized withdraw reads today’s date from the clock, checks the balance, then the daily limit, and subtracts, all under its own lock.',
    },
    {
      from: 'account',
      to: 'bank',
      label: '',
      kind: 'return',
      caption: 'The lock is released. A second ATM waiting on this account now sees the new balance and the new total for today.',
    },
    {
      from: 'bank',
      to: 'atm',
      label: '',
      kind: 'return',
      caption: 'Had the bank refused, its exception would leave from here, and no note would have left the dispenser.',
    },
    {
      from: 'atm',
      to: 'cash',
      label: 'dispense(notes)',
      kind: 'sync',
      caption: 'Only now do the notes leave the dispenser. They wait in the tray until the customer calls takeCash.',
    },
  ],
};

/** A customer's session, with the events the customer can fire. */
const sessionStates: StateSpec = {
  states: [
    { id: 'authenticated', label: 'Authenticated', x: 2, y: 6, description: 'The PIN was right, so the customer can check the balance, withdraw and deposit.' },
    { id: 'cardInserted', label: 'Card inserted', x: 32, y: 20, description: 'A card is inside, and its PIN is not checked yet.' },
    { id: 'idle', label: 'Idle', x: 21, y: 34, description: 'No card inside: waiting for the next customer.' },
  ],
  initial: 'idle',
  initialAt: { x: 28, y: 45 },
  transitions: [
    { id: 't-insert', from: 'idle', to: 'cardInserted', event: 'insert', fromSide: 'top', toSide: 'bottom' },
    { id: 't-right-pin', from: 'cardInserted', to: 'authenticated', event: 'enter PIN', guard: 'right PIN', fromSide: 'top', toSide: 'right' },
    { id: 't-keep', from: 'cardInserted', to: 'idle', event: 'enter PIN', guard: 'third wrong PIN', action: 'keep card', fromSide: 'bottom', toSide: 'right' },
    { id: 't-eject-early', from: 'cardInserted', to: 'idle', event: 'eject', fromSide: 'left', toSide: 'top' },
    { id: 't-withdraw', from: 'authenticated', to: 'authenticated', event: 'withdraw', action: 'notes to tray' },
    { id: 't-eject', from: 'authenticated', to: 'idle', event: 'eject', fromSide: 'bottom', toSide: 'left' },
  ],
  events: ['insert', 'enter PIN', 'withdraw', 'eject'],
  rejections: {
    'idle:enter PIN': 'No card is inside, so there is no PIN to check.',
    'idle:withdraw': 'Insert a card and enter its PIN first: money moves only in a checked session.',
    'idle:eject': 'There is no card inside to eject.',
    'cardInserted:insert': 'One card at a time: a card is already inside.',
    'cardInserted:withdraw': 'The PIN is not checked yet, so no money can move.',
    'authenticated:insert': 'One card at a time: eject this card first.',
    'authenticated:enter PIN': 'The PIN is already checked for this session.',
  },
  description:
    'A new ATM starts in Idle. A wrong PIN with tries left matches neither guard on enter PIN, so it is refused, counted, and the card stays in. Check balance and deposit follow the same rules as withdraw: refused until the PIN is checked, and the session stays in Authenticated, even when a withdrawal is refused.',
};

const parts = [
  problemPart('atm', 1, diagram, {
    requirement: 'Part 1: a customer inserts a card and enters the PIN, then checks the balance, withdraws and deposits.',
    brief: `Build \`Atm\` in \`atm.machine\`. \`Bank\`, \`InMemoryBank\`, \`InsufficientFundsException\` and \`AtmStatus\` are given; leave them as they are. The tests call:

- \`new Atm(Bank bank)\`: a new ATM is \`IDLE\`, with no card inside.
- \`insertCard(String cardNumber)\` moves \`IDLE\` to \`CARD_INSERTED\`.
- \`boolean enterPin(String pin)\` asks \`bank.verifyPin\` and returns its answer. A right PIN moves to \`AUTHENTICATED\`. A wrong one stays in \`CARD_INSERTED\` for another try, until the third wrong PIN in a session (\`Atm.MAX_PIN_ATTEMPTS\`): the ATM keeps the card, adds it to \`retainedCards()\` and goes back to \`IDLE\`. An unknown card is simply a wrong PIN, and the count starts at zero for every card.
- \`long balance()\`, \`withdraw(long cents)\` and \`deposit(long cents)\` work only in \`AUTHENTICATED\`, and go through the bank. The bank's \`InsufficientFundsException\` passes through, and the session goes on.
- \`ejectCard()\` ends the session from \`CARD_INSERTED\` or \`AUTHENTICATED\`.
- \`AtmStatus status()\`, and \`List<String> retainedCards()\`, oldest first.

An action the current state does not allow throws \`IllegalStateException\` and changes nothing: a PIN or money with no card inside, money before the PIN, a second card, or eject with nothing inside. An amount of zero or less throws \`IllegalArgumentException\`, and a null bank, card number or PIN throws \`NullPointerException\`.

Design checks make sure \`Atm\` keeps the session in a state object, not in flags or an \`AtmStatus\` field, that \`atm.machine\` uses only the \`Bank\` interface, and that no class there has a public instance field.`,
    hints: [
      'List the three states and, for each action, what it does in each one. Most cells say "refused", which is a sign that each state should be a class that lists only what it accepts.',
      'Make a package-private `AtmState` interface with one method per action, each taking the `Atm`. Default methods throw `IllegalStateException`, so `IdleState` overrides only `insertCard`, and `Atm` forwards every call to its current state.',
      '`CardInsertedState` holds the card number and its own count of wrong PINs, so every new card starts at zero. On the third wrong PIN it asks the ATM to keep the card and to move to a new `IdleState`; `AuthenticatedState` holds the card number and calls the bank.',
    ],
    solutionNotes:
      '`Atm` has one field that changes, its current `AtmState`, and forwards every action to it, so no method in `Atm` asks which state it is in. Each state class overrides only the actions it allows and inherits a refusal for the rest. The count of wrong PINs lives in `CardInsertedState`, which is created fresh for every card, so attempts can never leak into the next session.',
    openFirst: 'atm/machine/Atm.java',
  }),
  problemPart('atm', 2, diagram, {
    requirement: 'Part 2: the ATM now holds $50, $20 and $10 notes, and pays every withdrawal in notes, largest first.',
    brief: `Each kind of note is a [[denomination]]. \`Denomination\` (\`FIFTY\`, \`TWENTY\`, \`TEN\`, largest first), the immutable \`Banknotes\` and \`CannotDispenseException\` are given; \`CashDispenser\` and its package-private link, \`NoteDispenser\`, have stubs. The tests call:

- \`new Atm(Bank bank, CashDispenser cash)\`, which replaces the part 1 constructor.
- \`new CashDispenser(Banknotes loaded)\` builds a chain with one \`NoteDispenser\` per denomination, from \`FIFTY\` down to \`TEN\`. Each link holds its denomination, its count of notes and the next link, and nothing else.
- \`Optional<Banknotes> plan(long cents)\` hands nothing out. Each link takes as many of its notes as it can without going over, then passes the rest on, and the answer is empty if anything is left at the end. Loaded with 3 x $50, 1 x $20 and 5 x $10, $170 is 3 x $50 and 1 x $20, $220 takes every note, and $230 cannot be made.
- \`dispense(Banknotes notes)\` takes the notes out, or throws \`IllegalStateException\` and takes nothing if the ATM does not hold them all. \`Banknotes notesLeft()\` says what is left.
- \`withdraw\` plans first: no plan means \`CannotDispenseException\`, and neither the balance nor the notes change. Then the bank takes the money, so a refusal there leaves every note in place, and only then are the notes dispensed into the tray.
- \`Banknotes takeCash()\` on \`Atm\` empties the tray: every note withdrawn since the last take. \`Atm.notesLeft()\` asks the dispenser.

A design check makes sure each \`NoteDispenser\` has exactly one field for the next link and holds no collection or array. The part 1 rules still hold.`,
    hints: [
      'Build the chain from the smallest note up: start with `next = null`, create the `TEN` link, then the `TWENTY` link with `TEN` as its next, then `FIFTY`. The last link you build is the first one in line.',
      'In `plan`, a link takes `Math.min(cents / denomination.cents(), count)` notes. If nothing is left over it answers alone; otherwise it asks the next link for the rest and adds its own notes to that answer with `Banknotes.plus`.',
      'Order matters in the ATM: `cash.plan(cents)` first (throw `CannotDispenseException` when it is empty), then `bank.withdraw`, then `cash.dispense(notes)` and add the notes to the tray. Every refusal then happens before anything changes.',
    ],
    solutionNotes:
      'Each `NoteDispenser` is one link of a [[chain-of-responsibility|Chain of Responsibility]]: it takes its share of the amount and passes the rest on, so no class loops over the denominations or switches on note sizes. Planning and handing out are separate steps, so the ATM can plan, ask the bank, and only then dispense. A refusal at either step leaves the money and the notes exactly where they were.',
    openFirst: 'atm/machine/CashDispenser.java',
  }),
  problemPart('atm', 3, diagram, {
    requirement: 'Part 3: each account now has a daily withdrawal limit, and several ATMs on their own threads may use one account at the same time.',
    brief: `Both changes land in \`atm.bank\`. \`ManualClock\` and \`DailyLimitExceededException\` are given, and \`Account\` and \`InMemoryBank\` are yours to change. The tests call:

- \`new InMemoryBank(Clock clock)\`: the clock decides what day it is, and a null clock throws \`NullPointerException\`. The constructor with no arguments must still work: let it use \`Clock.systemUTC()\`.
- \`openAccount(String accountId, long balanceCents, long dailyLimitCents)\`: a limit below one cent throws \`IllegalArgumentException\`. The two-argument \`openAccount\` uses \`DEFAULT_DAILY_LIMIT_CENTS\`, $500.00.
- A withdrawal that would take the day's total past the limit throws \`DailyLimitExceededException\` and changes nothing. The balance is checked first, so too little money is still \`InsufficientFundsException\`. A refused withdrawal does not count, deposits do not raise the limit, and two cards on one account share its limit.
- A new day begins at midnight in the clock's time zone, and the day's total starts again at zero.

Several ATMs now share one bank, each on its own thread. Withdrawals, deposits and balance checks on one account must take turns, while ATMs on different accounts never wait for each other. The racing tests hold the first ATM inside the bank's clock, in the middle of a withdrawal, and check that a second ATM on the same account waits for the first one's lock, so read the date while holding it.

A design check makes sure dates come only from the injected clock: no \`Instant.now()\`, \`LocalDate.now()\` or \`System.currentTimeMillis()\`. The part 1 and 2 rules still hold.`,
    hints: [
      'A withdrawal is a [[check-then-act]]: read the balance and the total for today, compare, then subtract. Ask what a second ATM on the same account could do between the compare and the subtract.',
      'Give each account its own lock: `synchronized` methods on `Account` are enough. The bank only finds the account, so it needs no lock of its own if its maps are `ConcurrentHashMap`s.',
      'Inside the synchronized `withdraw`, work out today with `LocalDate.ofInstant(clock.instant(), clock.getZone())`, start the total again if the day changed, check the balance, then the limit, and only then subtract from both. Make `balance()` and `deposit()` synchronized too.',
    ],
    solutionNotes:
      'Each `Account` guards its balance and its total for today with its own [[intrinsic-lock|intrinsic lock]], and `withdraw` reads the date, checks both rules and takes the money inside that one lock. Two ATMs on a [[joint-account|joint account]] take turns there, while ATMs on other accounts never wait. The `Atm` itself needs no lock, because each one serves a single customer on a single thread.',
    openFirst: 'atm/bank/Account.java',
  }),
];

const solution = parts[parts.length - 1]!.solution;

const problem: Problem = {
  id: 'atm',
  number: 19,
  title: 'ATM',
  tier: 2,
  flagship: false,
  styles: ['OOD'],
  minutes: 45,
  prompt:
    'Design the software for an automated teller machine (ATM). A customer inserts a card, types a personal identification number (PIN), and then checks the balance, withdraws cash or deposits money.',
  askTheInterviewer: [
    {
      q: 'What can a customer do once the card is in?',
      answer: 'Enter the PIN, then check the balance, withdraw cash or deposit, as many times as they like, until they take the card out.',
      importance: 'mustAsk',
      why: 'It fixes the public methods of `Atm` and the rule that money moves only after the PIN is checked. A session that moves through stages is what the [[state-pattern|State pattern]] models.',
    },
    {
      q: 'What happens when someone types the wrong PIN?',
      answer: 'They can try again. After the third wrong PIN in one session, the ATM keeps the card.',
      importance: 'mustAsk',
      why: 'The count belongs to one session, so it starts again at zero for the next card. The kept cards are a record the ATM itself holds.',
    },
    {
      q: 'Does the ATM check PINs and balances itself, or ask the bank?',
      answer: 'It asks the bank for everything. The ATM never stores a PIN or a balance.',
      importance: 'mustAsk',
      why: 'It draws the boundary: the ATM depends on a `Bank` interface, and tests can put any bank behind it, including one that writes down every PIN check.',
    },
    {
      q: 'Which notes does the ATM hold, and how should it pay out an amount?',
      answer: '$50, $20 and $10 notes. Pay with the largest notes first, and refuse an amount the notes cannot make.',
      importance: 'mustAsk',
      why: 'It gives you a `Denomination` enum, a dispensing rule, and a refusal that must come before any money moves.',
    },
    {
      q: 'Can two ATMs serve the same account at the same moment?',
      answer: 'Yes. A joint account has two cards, and both holders may be at different ATMs at once.',
      importance: 'mustAsk',
      why: 'Each account becomes [[shared-mutable-state|shared mutable state]]. A withdrawal is a [[check-then-act]], and two ATMs must never interleave theirs on one account.',
    },
    {
      q: 'Is there a limit on how much an account can withdraw?',
      answer: 'A daily limit: $500.00, unless the bank sets another for the account. It starts again at midnight.',
      importance: 'useful',
      why: 'It adds a second rule to every withdrawal and a date, which calls for an injected [[clock]] so tests can cross midnight.',
    },
    {
      q: 'If the ATM cannot pay or the bank says no, is any money taken?',
      answer: 'No. Either the customer gets the notes and the account is charged, or nothing changes.',
      importance: 'useful',
      why: 'It fixes the order inside a withdrawal: plan the notes, have the bank take the money, and only then hand the notes out.',
    },
    {
      q: 'Do amounts have cents?',
      answer: 'Accounts keep cents, but the ATM pays out only whole notes.',
      importance: 'useful',
      why: 'Money stays in `long` cents, and an amount such as $15 is refused by the dispenser rather than rounded.',
    },
    {
      q: 'Can a customer take the card back before entering a PIN?',
      answer: 'Yes, at any time a card is inside.',
      importance: 'useful',
      why: 'Eject is allowed in two states, and both lead back to idle.',
    },
    {
      q: 'Should a session time out if the customer walks away?',
      answer: 'Not in this round.',
      importance: 'useful',
      why: 'A timeout would add an event that time fires in every state. Ruling it out keeps the session to the customer’s own actions.',
    },
    {
      q: 'What happens if the bank cannot be reached?',
      answer: 'Assume it always answers for now.',
      importance: 'useful',
      why: 'It rules out retries and offline queues, so a withdrawal can call the bank directly and trust its answer.',
    },
    {
      q: 'What language should the screen use?',
      answer: 'Whatever you like.',
      importance: 'irrelevant',
      why: 'The screen is presentation. The classes you design end at the calls the screen would make.',
    },
  ],
  parts,
  walkthrough: {
    requirements: {
      functional: [
        'Run a customer’s session: insert a card, check the PIN with the bank, then check the balance, withdraw and deposit until the card comes out.',
        'Keep the card after the third wrong PIN in one session, and refuse every action the current stage of the session does not allow.',
        'Pay each withdrawal in $50, $20 and $10 notes, largest first, and refuse an amount the notes cannot make before any money moves.',
        'Enforce a daily withdrawal limit per account, which starts again at midnight.',
        'Let several ATMs use one account at once without ever spending the same money twice.',
      ],
      nonFunctional: [
        'Extensible: a new stage of the session, such as out of service, is a new class, and the ATM works with any bank behind the `Bank` interface.',
        'Thread-safe: withdrawals, deposits and balance checks on one account take turns, and different accounts never wait for each other.',
        'In-memory storage, with days from an injected `Clock`, so tests and the demo repeat exactly.',
      ],
      outOfScope: [
        'The card reader, the note counter and the screen: the design ends at the `Atm` methods that hardware would call.',
        'Transfers between accounts, statements and fees.',
        'Session timeouts, working offline, and keeping data across restarts.',
      ],
    },
    useCases: [
      'A customer inserts a card, enters the right PIN, withdraws $80.00 and takes three notes from the tray.',
      'A customer gets the PIN wrong three times, and the ATM keeps the card.',
      'A customer asks for $30.00 when the ATM holds only $20 notes, and the ATM refuses before the account is touched.',
      'Two holders of one joint account withdraw at two ATMs at the same moment, and the daily limit still holds.',
    ],
    api: [
      { signature: 'Atm(Bank bank, CashDispenser cash)', description: 'Builds an idle ATM with no card inside. Throws NullPointerException for a missing bank or dispenser.' },
      { signature: 'void insertCard(String cardNumber)', description: 'Starts a session. Throws IllegalStateException while a card is already inside.' },
      {
        signature: 'boolean enterPin(String pin)',
        description: 'Asks the bank whether the PIN is right; true moves the session to AUTHENTICATED, and the third wrong PIN keeps the card. Throws IllegalStateException when no card is waiting for a PIN.',
      },
      {
        signature: 'void withdraw(long cents)',
        description: 'Plans the notes, has the bank take the money, then puts the notes in the tray. Throws CannotDispenseException, InsufficientFundsException or DailyLimitExceededException and changes nothing, or IllegalStateException before the PIN is checked.',
      },
      { signature: 'void deposit(long cents)', description: 'Adds the amount through the bank, in a checked session only; long balance() reads the balance the same way.' },
      { signature: 'Banknotes takeCash()', description: 'Empties the tray: every note withdrawn since the customer last took cash.' },
      { signature: 'void ejectCard()', description: 'Ends the session from Card inserted or Authenticated. Throws IllegalStateException when no card is inside.' },
      {
        signature: 'Optional<Banknotes> plan(long cents)',
        description: "CashDispenser's planning step: the notes the chain would hand out, largest first, or empty when its notes cannot make the amount. Hands nothing out.",
      },
      {
        signature: 'void withdraw(String cardNumber, long cents)',
        description: "Bank's method: takes the money from the card's account, or throws and changes nothing. InMemoryBank does it under that account's lock.",
      },
    ],
    entities: [
      { name: 'Atm', why: 'The machine callers use. It forwards every action to its current state and owns the tray.' },
      { name: 'AtmState', why: 'One method per action; default methods refuse, so each state lists only what it allows.' },
      { name: 'IdleState', why: 'No card inside: it accepts only a card.' },
      { name: 'CardInsertedState', why: 'Holds the card number and this session’s count of wrong PINs.' },
      { name: 'AuthenticatedState', why: 'The only state in which money moves.' },
      { name: 'Bank', why: 'The boundary to the bank: four methods keyed by card number, so the ATM never sees an account.' },
      { name: 'InMemoryBank', why: 'The bank for the demo and the tests. It finds each card’s account without a bank-wide lock.' },
      { name: 'Account', why: 'A balance and a total for today, guarded by the account’s own lock.' },
      { name: 'CashDispenser', why: 'Builds the chain of note dispensers, then plans, dispenses and counts notes through it.' },
      { name: 'NoteDispenser', why: 'One link of the chain: one denomination, its count, and the next link.' },
      { name: 'Banknotes', why: 'An immutable bundle of notes, counted per denomination: a plan, a tray or a stock.' },
      { name: 'Denomination', why: 'An enum of the note values, largest first, which is the order of the chain.' },
    ],
    diagram,
    patternsUsed: [
      {
        pattern: 'State',
        why: 'Every action means something different at each stage of a session: a card is refused while one is inside, and a withdrawal is refused until the PIN is checked. Each stage is a class behind `AtmState`, whose default methods refuse, so the rules of one stage live in one file and a new mode is one new class.',
      },
      {
        pattern: 'Chain of Responsibility',
        why: 'Each `NoteDispenser` owns one denomination’s notes, takes its share of the amount and passes the rest to the next link, so nothing loops over note sizes or switches on them. Here every link may handle part of the request, the usual shape for dispensing, rather than one handler taking all of it. A new note size is one more `Denomination` constant, and `CashDispenser` builds its link.',
      },
      {
        pattern: 'Pessimistic Locking',
        why: 'A withdrawal takes the account’s lock before it reads anything and holds it until both totals are updated, so no other ATM can change the account in between.',
      },
      {
        pattern: 'Dependency Injection',
        why: 'The ATM receives its `Bank` and `CashDispenser`, and the bank receives its `Clock`. The tests pass a recording bank and a clock that holds a thread at a gate the same way.',
      },
      {
        pattern: 'Value Object',
        why: '`Banknotes` is an immutable [[record]] and `Denomination` an enum, so a plan, the tray and the stock left can be handed around without anyone changing them behind the dispenser’s back.',
      },
    ],
    patternsNotUsed: [
      {
        pattern: 'Singleton',
        why: 'One bank in the demo is not a rule of the domain. Every test builds its own bank with its own clock, and a static instance would share accounts and limits between tests.',
      },
      {
        pattern: 'Strategy',
        why: 'The dispensing rule could sit behind a `DispensingStrategy`. With one rule, the chain already keeps it in one small class, and the smarter-dispensing extension changes only that class. If each ATM needed its own rule, a strategy would be the next step.',
      },
      {
        pattern: 'Optimistic Locking',
        why: 'A version number on each account and a retry on conflict would also be correct. Withdrawals on one account rarely collide and take microseconds, so a plain lock is simpler and never retries.',
      },
      {
        pattern: 'Observer',
        why: 'Nothing in the three parts reacts to a withdrawal. A low-cash alert for the operator would add a listener that the dispenser tells when a link runs low.',
      },
    ],
    sequence: withdrawSequence,
    states: sessionStates,
    solution,
    solutionNotes: {
      'atm/machine/Atm.java:19': 'The one field that changes as the session moves on. Every public method forwards to whatever state object it holds.',
      'atm/machine/Atm.java:28': 'No if or switch on the status: the current state decides whether a card may go in.',
      'atm/machine/Atm.java:89': 'Plan first. If the notes cannot make the amount, the exception leaves before the bank is asked.',
      'atm/machine/Atm.java:91': 'The bank takes the money next. If it refuses, for the balance or the daily limit, no note has left the dispenser.',
      'atm/machine/Atm.java:92': 'Only now do notes leave, so either the customer gets the notes and the account is charged, or neither happens.',
      'atm/machine/AtmState.java:7': 'A package-private interface. Callers see only the methods of Atm, never the states.',
      'atm/machine/AtmState.java:34': 'Every default refuses through this one helper, so a state overrides only the actions it allows.',
      'atm/machine/CardInsertedState.java:6': 'The count lives in this session’s state object, which is new for every card, so wrong PINs never carry over.',
      'atm/machine/CardInsertedState.java:24': 'The third wrong PIN keeps the card and readies the ATM for the next customer.',
      'atm/machine/CashDispenser.java:15': 'The chain is built from the smallest note up, so the last link built, the $50 one, is first in line.',
      'atm/machine/NoteDispenser.java:12': 'A link knows only the next link, never the whole chain.',
      'atm/machine/NoteDispenser.java:23': 'As many of its own notes as fit in the amount, but never more than it holds.',
      'atm/machine/NoteDispenser.java:32': 'Whatever is left goes down the chain. An empty answer from further down means the whole amount cannot be made.',
      'atm/bank/Bank.java:9': 'The ATM never sees a stored PIN or an account: it asks the bank.',
      'atm/bank/InMemoryBank.java:17': 'A concurrent map makes looking up accounts safe from any thread. The money itself is guarded by each account’s own lock.',
      'atm/bank/Account.java:35': 'The account’s intrinsic lock: two ATMs on one account take turns here, while other accounts never wait.',
      'atm/bank/Account.java:36': 'The date is read inside the lock, so a new day starts in the same step as the checks.',
      'atm/bank/Account.java:45': 'Both checks pass before anything changes, so a refused withdrawal never counts toward the limit.',
      'atm/Main.java:46': 'Main joins both customers before printing, so the summary never depends on which thread ran first.',
    },
    demoOutput: demoOutput('atm-p3'),
    concurrency: `**What is shared.** One bank, and every account in it. A withdrawal is a [[check-then-act]] across two rules: read the balance and the total for today, compare both with the amount, then subtract. Two ATMs serving one [[joint-account|joint account]] that both compare before either subtracts can each pay $300.00 against a $500.00 limit, and that is the [[race-condition|race]] the part 3 tests force.

**What guards it.** Each \`Account\` guards its balance, its day and its total for today with its own [[intrinsic-lock|intrinsic lock]]: \`withdraw\`, \`deposit\` and \`balance\` are \`synchronized\`. The withdrawal reads the date from the clock inside that lock, so a new day, both checks and both updates happen as one [[atomicity|atomic]] step. The bank's maps are \`ConcurrentHashMap\`s, so finding an account takes no lock on the whole bank.

**Why a lock per account.** [[lock-granularity|Lock granularity]] trades simplicity against work running in parallel. One lock for the whole bank would be correct, but every ATM in the city would wait for every other one, and a hidden test checks that a withdrawal from another account never waits. Every rule here, the balance and the daily limit, belongs to one account, so the account is the natural unit.

**What needs no lock.** Each \`Atm\` serves one customer on one thread, so its state, its tray and its dispenser are not shared. A transfer between two accounts would be the first operation to need two locks, taken in a fixed [[lock-ordering|order]] to avoid [[deadlock]].`,
    edgeCases: [
      'A PIN, a withdrawal or an eject with no card inside: IllegalStateException, and nothing changes.',
      'The third wrong PIN keeps the card and readies the ATM for the next customer, while a right PIN on the third try still works.',
      'An unknown card: the bank says every PIN is wrong, so after three tries the ATM keeps it.',
      '$30.00 with only $20 notes, or $15.00 with any notes: CannotDispenseException before the bank is asked.',
      'The bank refuses after the notes are planned: no note leaves the dispenser, and the tray stays empty.',
      'A withdrawal that would pass the daily limit: DailyLimitExceededException. It does not count toward the limit, and a deposit does not raise it.',
      'Midnight in the clock’s own time zone starts a new day, even when that is the middle of the day somewhere else.',
      'An amount of zero or less: IllegalArgumentException.',
    ],
    testsExplained: [
      {
        test: "a second ATM's withdrawal from the same account waits while the first is in the middle of one",
        proves: 'The whole withdrawal runs under the account’s lock. The test holds the first ATM inside its clock read, so only a lock that covers the date, the checks and the subtraction makes the second ATM wait.',
      },
      {
        test: 'two withdrawals that together pass the daily limit: the first is paid and the second refused',
        proves: 'The limit check and the subtraction are one step. Checking the limit outside the lock would let both $200.00 withdrawals pass a $300.00 limit.',
      },
      {
        test: 'withdrawals from different accounts never wait for each other',
        proves: 'The lock belongs to one account, not to the whole bank, so ATMs on other accounts keep working while one account is busy.',
      },
      {
        test: 'an amount the notes cannot make is refused, and neither the balance nor the notes change',
        proves: 'The ATM plans the notes before it asks the bank, so a refusal by the dispenser leaves the account untouched.',
      },
      {
        test: 'if the bank refuses, no notes leave the ATM',
        proves: 'Notes are dispensed only after the bank has taken the money, so a refusal by the bank leaves every note in place.',
      },
      {
        test: 'wrong PINs do not carry over from one session to the next',
        proves: 'The count lives in the state object for one card, not in the ATM, so a new card always starts at zero.',
      },
      {
        test: 'Atm keeps its session in a state object, not in flags or a status field',
        proves: 'A reflection check that `Atm` has no boolean or `AtmStatus` field, so the session’s rules live in the state classes.',
      },
      {
        test: 'Each NoteDispenser knows only its own notes and the next link in the chain',
        proves: 'A link holds no list of other links, so the chain stays a chain and no class sees every denomination at once.',
      },
      {
        test: "a new day begins at midnight in the clock's time zone",
        proves: 'The day comes from the injected clock and its zone, so a test can step one second across midnight and watch the limit start again.',
      },
    ],
    extensions: [
      {
        whatIf: 'What if an operator must close the ATM for a refill, and customers are turned away until it reopens?',
        change:
          'Add one state class, `OutOfServiceState`, whose only allowed action is `returnToService`. `AtmState` gains two refusing defaults, `IdleState` accepts `takeOutOfService`, and `Atm` gets two operator methods. `CardInsertedState` and `AuthenticatedState` do not change, so a customer in the middle of a session finishes first. This is the [[state-pattern|State pattern]] paying off: a new mode is a new class plus one method in the state that can enter it.',
        before: pickFiles(solution, ['atm/machine/Atm.java', 'atm/machine/AtmState.java', 'atm/machine/AtmStatus.java', 'atm/machine/IdleState.java']),
        after: unitFiles(`${EXT}/ext-out-of-service`, { only: ['OutOfServiceState.java', 'Atm.java', 'AtmState.java', 'AtmStatus.java', 'IdleState.java'] }),
      },
      {
        whatIf: 'What if the ATM holds one $50 note and three $20 notes, and a customer asks for $60.00?',
        change:
          'Largest first is a [[greedy-algorithm|greedy algorithm]]: the $50 link takes its note and leaves $10, which no link below can make, so the plan fails although three $20 notes would do. Only `NoteDispenser.plan` changes: a link tries as many of its notes as it can, then one fewer each time, until the rest of the chain can make what is left. That search is called [[backtracking]], and it costs more only when the first try fails. `CashDispenser`, `Atm` and the shape of the chain stay the same.',
        before: pickFiles(solution, ['atm/machine/NoteDispenser.java']),
        after: unitFiles(`${EXT}/ext-smart-dispense`, { only: ['NoteDispenser.java', 'Main.java'] }),
      },
    ],
    complexity: [
      { operation: 'withdraw, with D denominations in the chain', time: 'O(D) to plan and to dispense, plus O(1) on average to find the account', space: 'O(D) for the plan' },
      { operation: 'enterPin, balance and deposit', time: 'O(1) on average: one hash map lookup in the bank', space: 'O(1)' },
      { operation: 'notesLeft', time: 'O(D): every link adds its notes', space: 'O(D)' },
    ],
    mistakes: [
      'Keeping the session in boolean flags such as `cardInserted` and `pinChecked`, with an if at the top of every method. Every new rule touches every method, and one forgotten check lets money move before the PIN.',
      'Charging the account first and then finding that the notes cannot make the amount. The customer pays and gets nothing, so plan the notes before the bank is asked.',
      'Making `Atm.withdraw` synchronized and calling the design thread-safe. Each ATM has its own lock, so two ATMs on one account still race inside the bank; the lock belongs to the account.',
      'One lock for the whole bank. It is correct, but every withdrawal in the city then waits for every other one.',
      'Reading the date outside the account’s lock, or from `LocalDate.now()`. The day can change between the read and the check, and the tests cannot move time.',
      'Storing PINs or balances in the ATM. The bank owns both, and the ATM only asks.',
      'Counting wrong PINs in `Atm` itself, so the next customer inherits the last one’s mistakes.',
    ],
    levelSignals: [
      {
        level: 'entry',
        signals: [
          'The session works, every action in the wrong state is refused with a clear exception, and money stays in `long` cents.',
          'The ATM asks the bank about PINs and money instead of keeping its own copies.',
        ],
      },
      {
        level: 'mid',
        signals: [
          'Each stage of the session is a class behind `AtmState`, and the dispensing chain plans before the bank is asked, so a refusal changes nothing.',
          'Spots the check-then-act in a withdrawal and puts one lock on the account around the date, both checks and the subtraction.',
        ],
      },
      {
        level: 'senior',
        signals: [
          'Explains why the lock belongs to the account rather than the ATM or the whole bank, and why the date is read inside it.',
          'Names the limit of largest-first dispensing, and plans transfers with locks taken in a fixed order.',
        ],
      },
    ],
  },
  followUps: [
    {
      q: 'Two people on one joint account press withdraw at two ATMs at the same moment. What happens?',
      a: 'Both ATMs call the bank, but the account’s lock lets only one withdrawal in at a time. The first checks the balance and the total for today and takes the money; the second then sees what is left and is paid or refused. Without the lock, both could check before either subtracts, and the racing tests show exactly that.',
    },
    {
      q: 'How would you add an out-of-service mode for refills?',
      a: 'Add an `OutOfServiceState` that refuses every customer action and accepts only `returnToService`, and let `IdleState` accept `takeOutOfService`. The other states and the session rules stay as they are, so a customer in the middle of a session finishes first.',
    },
    {
      q: 'Why does the ATM plan the notes before asking the bank?',
      a: 'So that every refusal happens before anything changes. If the bank charged first and the notes could not make the amount, you would need to undo the charge, and an undo can fail too. Planning is free, so the ATM plans, asks the bank, and only then hands notes out.',
    },
    {
      q: 'What if the notes jam after the bank has taken the money?',
      a: 'Then the ATM must tell the bank to reverse the charge, and the reversal must be safe to retry. A sturdier design reserves the money first, dispenses, and then confirms or releases the reservation, with an [[idempotent]] request id so a retry never charges twice.',
    },
    {
      q: 'How would you support a transfer between two accounts?',
      a: 'A transfer needs both accounts locked at once. Take the two locks in a fixed order, such as by account id, so two opposite transfers can never each hold one lock and wait for the other.',
    },
    {
      q: 'How would you make the ATM pay $60.00 from one $50 and three $20 notes?',
      a: 'Let a link try fewer of its own notes when the rest of the chain cannot make the remainder. Only `NoteDispenser.plan` changes, and the cost grows only when the first try fails.',
    },
    {
      q: 'How would you add a session timeout?',
      a: 'Give the ATM a clock and a `tick()` that time drives, as the tests drive the bank’s clock. Each state decides what a timeout means: Card inserted could return the card, and Authenticated could end the session.',
    },
  ],
  rubric: [
    { area: 'correctness', item: 'Sessions, PIN tries, dispensing and the daily limit behave as the parts describe, and every refusal changes nothing.', weight: 20, lessonId: 'testing-demoing' },
    { area: 'threadSafety', item: 'Each account’s lock covers the date read, both checks and the subtraction, and different accounts never share a lock.', weight: 20, lessonId: 'thread-safe-classes' },
    { area: 'patterns', item: 'State for the session and a chain of note dispensers for the cash, each solving a problem the parts create.', weight: 15, lessonId: 'state' },
    { area: 'extensibility', item: 'The ATM depends only on the `Bank` interface, and a new stage of the session is a new class.', weight: 10, lessonId: 'program-to-interface' },
    { area: 'responsibilities', item: 'The ATM runs the session, the dispenser owns the notes, and the bank owns PINs and money.', weight: 10, lessonId: 'responsibilities' },
    { area: 'validation', item: 'Bad amounts, actions in the wrong state and rule violations fail fast with named exceptions.', weight: 10, lessonId: 'error-handling' },
    { area: 'encapsulation', item: 'No public mutable state: the states are package-private, and the tray is handed out as immutable `Banknotes`.', weight: 5, lessonId: 'encapsulation' },
    { area: 'tests', item: 'Tests move a clock across midnight and hold a thread at a gated clock to force the race, and `Main` shows the parts running.', weight: 10, lessonId: 'testing-concurrency' },
  ],
};

export default problem;
