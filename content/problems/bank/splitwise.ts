import type { Problem, SequenceSpec, UmlDiagram } from '../../types';
import { unitFiles } from '../../java';
import { demoOutput, pickFiles, problemPart } from '../helpers';

const EXT = 'problems/splitwise';

/** Splitwise's classes, one stage per part. Members a later part adds carry `since`. */
const diagram: UmlDiagram = {
  classes: [
    {
      id: 'share',
      name: 'Share',
      kind: 'record',
      x: 2,
      y: 2,
      fields: [
        { visibility: '-', name: 'member', type: 'String', isFinal: true },
        { visibility: '-', name: 'cents', type: 'long', isFinal: true },
      ],
      methods: [],
    },
    {
      id: 'expense',
      name: 'Expense',
      kind: 'record',
      x: 60,
      y: 2,
      fields: [
        { visibility: '-', name: 'id', type: 'String', isFinal: true },
        { visibility: '-', name: 'description', type: 'String', isFinal: true },
        { visibility: '-', name: 'paidBy', type: 'String', isFinal: true },
        { visibility: '-', name: 'amountCents', type: 'long', isFinal: true },
        { visibility: '-', name: 'shares', type: 'List<Share>', isFinal: true },
      ],
      methods: [],
    },
    {
      id: 'group',
      name: 'Group',
      kind: 'class',
      x: 60,
      y: 34,
      fields: [
        { visibility: '-', name: 'members', type: 'List<String>', isFinal: true },
        { visibility: '-', name: 'balanceSheet', type: 'BalanceSheet', isFinal: true },
        { visibility: '-', name: 'expenses', type: 'List<Expense>', isFinal: true },
        { visibility: '-', name: 'simplifier', type: 'DebtSimplifier', isFinal: true, since: 2 },
        { visibility: '-', name: 'nextExpenseNumber', type: 'long' },
      ],
      methods: [
        { visibility: '+', name: 'addExpense', params: '…', returns: 'Expense' },
        { visibility: '+', name: 'expenses', params: '', returns: 'List<Expense>' },
        { visibility: '+', name: 'balances', params: '', returns: 'List<Debt>' },
        { visibility: '+', name: 'netBalance', params: 'member', returns: 'long' },
        { visibility: '+', name: 'simplifiedDebts', params: '', returns: 'List<Debt>', since: 2 },
      ],
    },
    {
      id: 'sheet',
      name: 'BalanceSheet',
      kind: 'class',
      x: 108,
      y: 34,
      fields: [],
      methods: [
        { visibility: '~', name: 'add', params: 'debtor, creditor, cents', returns: 'void' },
        { visibility: '~', name: 'debts', params: '', returns: 'List<Debt>' },
        { visibility: '~', name: 'netBalance', params: 'member', returns: 'long' },
        { visibility: '~', name: 'netBalances', params: '', returns: 'Map<String, Long>', since: 2 },
      ],
    },
    {
      id: 'debt',
      name: 'Debt',
      kind: 'record',
      x: 108,
      y: 64,
      fields: [
        { visibility: '-', name: 'debtor', type: 'String', isFinal: true },
        { visibility: '-', name: 'creditor', type: 'String', isFinal: true },
        { visibility: '-', name: 'cents', type: 'long', isFinal: true },
      ],
      methods: [],
    },
    {
      id: 'strategy',
      name: 'SplitStrategy',
      kind: 'interface',
      x: 2,
      y: 34,
      fields: [],
      methods: [{ visibility: '+', name: 'split', params: 'amountCents, participants', returns: 'List<Share>', isAbstract: true }],
    },
    { id: 'equal', name: 'EqualSplit', kind: 'class', x: 2, y: 54, fields: [], methods: [] },
    { id: 'exact', name: 'ExactSplit', kind: 'class', x: 20, y: 54, fields: [], methods: [] },
    { id: 'percent', name: 'PercentSplit', kind: 'class', x: 38, y: 54, fields: [], methods: [] },
    {
      id: 'simplifier',
      name: 'DebtSimplifier',
      kind: 'class',
      x: 60,
      y: 76,
      fields: [],
      methods: [{ visibility: '+', name: 'simplify', params: 'netBalances', returns: 'List<Debt>' }],
    },
  ],
  relations: [
    { id: 'r-expenses', from: 'group', to: 'expense', kind: 'composition', label: 'expenses', toMultiplicity: '0..*', field: 'expenses' },
    { id: 'r-shares', from: 'expense', to: 'share', kind: 'composition', label: 'shares', toMultiplicity: '1..*', field: 'shares' },
    { id: 'r-sheet', from: 'group', to: 'sheet', kind: 'composition', toMultiplicity: '1', field: 'balanceSheet' },
    { id: 'r-debts', from: 'sheet', to: 'debt', kind: 'dependency', label: 'creates' },
    { id: 'r-split', from: 'group', to: 'strategy', kind: 'dependency', label: 'split', field: 'split' },
    { id: 'r-creates', from: 'strategy', to: 'share', kind: 'dependency', label: 'creates' },
    { id: 'r-equal', from: 'equal', to: 'strategy', kind: 'realization' },
    { id: 'r-exact', from: 'exact', to: 'strategy', kind: 'realization' },
    { id: 'r-percent', from: 'percent', to: 'strategy', kind: 'realization' },
    { id: 'r-simplifier', from: 'group', to: 'simplifier', kind: 'association', navigable: true, label: 'simplifier', toMultiplicity: '1', field: 'simplifier' },
    { id: 'r-settles', from: 'simplifier', to: 'debt', kind: 'dependency', label: 'creates' },
  ],
  stages: [
    {
      caption: 'Part 1: Group checks and records each expense, splits it equally itself, and keeps a BalanceSheet of who owes whom.',
      add: ['share', 'expense', 'group', 'sheet', 'debt', 'r-expenses', 'r-shares', 'r-sheet', 'r-debts'],
      focus: ['group'],
    },
    {
      caption: 'Part 2: splitting moves behind the SplitStrategy interface, and addExpense takes whichever split the caller chooses.',
      add: ['strategy', 'equal', 'exact', 'percent', 'r-split', 'r-creates', 'r-equal', 'r-exact', 'r-percent'],
      focus: ['strategy'],
    },
    {
      caption: "Part 3: DebtSimplifier turns every member's net balance into a few payments, and the balance sheet stays as it was.",
      add: ['simplifier', 'r-simplifier', 'r-settles'],
      focus: ['simplifier'],
    },
  ],
};

/** Adding the hotel bill with a percent split, as the final solution runs it. */
const expenseSequence: SequenceSpec = {
  participants: [
    { id: 'main', label: 'Main', kind: 'actor' },
    { id: 'group', label: 'trip: Group' },
    { id: 'split', label: 'percent: PercentSplit' },
    { id: 'expense', label: 'e4: Expense' },
    { id: 'sheet', label: 'sheet: BalanceSheet' },
  ],
  messages: [
    {
      from: 'main',
      to: 'group',
      label: 'addExpense("Hotel", "dave", 12000, everyone, percent)',
      kind: 'sync',
      caption: 'Main picks the split for this one expense, 40/20/20/20 by percent, and passes it in. Group first checks that dave and all four participants are members and that the amount is at least a cent.',
    },
    {
      from: 'group',
      to: 'split',
      label: 'split(12000, [alice, bob, carol, dave])',
      kind: 'sync',
      caption: 'Group hands the strategy the amount and the participants. It never asks which kind of split it was given.',
    },
    {
      from: 'split',
      to: 'group',
      label: '[4800, 2400, 2400, 2400]',
      kind: 'return',
      caption: 'PercentSplit rounds each share down and would give any leftover cents to the first participants. Here 12000 divides evenly.',
    },
    {
      from: 'group',
      to: 'expense',
      label: 'new Expense("E4", ..., shares)',
      kind: 'create',
      caption: 'Group checks the answer first: one share per participant, in order, adding up to 12000. Only then does it hand out the next id, E4, and add the expense to its log.',
    },
    {
      from: 'group',
      to: 'sheet',
      label: 'add("alice", "dave", 4800)',
      kind: 'sync',
      caption: 'Each participant now owes dave their share. The sheet nets it against the 1500 dave already owed alice for dinner, so alice now owes dave 3300.',
    },
    {
      from: 'sheet',
      to: 'group',
      label: '',
      kind: 'return',
      caption: "bob's and carol's shares go the same way. dave's own share changes nothing, because nobody owes themselves.",
    },
    {
      from: 'group',
      to: 'main',
      label: 'E4',
      kind: 'return',
      caption: 'Main gets the recorded expense back. balances() and simplifiedDebts() read the sheet whenever they are asked.',
    },
  ],
};

const parts = [
  problemPart('splitwise', 1, diagram, {
    requirement: 'Part 1: friends in a group record shared expenses, split equally, and see who owes whom.',
    brief: `Build \`Group\` in \`splitwise.service\`. The records \`Expense\`, \`Share\` and \`Debt\` and the exception \`NotAMemberException\` are given, and money is always \`long\` cents. The tests call:

- \`new Group(List<String> members)\`. A member is a short id such as \`"alice"\`. Throw \`IllegalArgumentException\` for fewer than two members or a member listed twice.
- \`Expense addExpense(String description, String paidBy, long amountCents, List<String> participants)\` splits the amount equally. Each share is \`amountCents / n\` rounded down, and the leftover cents go one each to the first participants in the list: 1000 cents among bob, carol and alice is 334, 333 and 333. Every participant except the payer then owes the payer their share, and the payer need not be a participant. Expense ids are \`"E1"\`, \`"E2"\` and so on.
- \`List<Expense> expenses()\` lists the expenses in the order they were added.
- \`List<Debt> balances()\` says who owes whom. What two members owe each other cancels out, so each pair appears at most once, as \`new Debt(debtor, creditor, cents)\`, and pairs that owe nothing are left out. Sort by debtor, then by creditor, alphabetically.
- \`long netBalance(String member)\` is what the member is owed minus what they owe: positive means they get money back.

Throw \`IllegalArgumentException\` for an amount below one cent, no participants or a participant listed twice, and \`NotAMemberException\` when the payer, a participant or the member asked about is not in the group. A refused expense changes nothing and uses up no id.`,
    hints: [
      'Keep one running amount per pair of members instead of a list of every debt. When bob owes alice 1000 and alice then owes bob 400, the pair simply moves to 600: that is the netting.',
      'Equal shares: `amountCents / n` for everyone, plus one cent each for the first `amountCents % n` participants. The shares then add up to the amount exactly, which the given `Expense` record checks.',
      'A map of maps where `owes.get(a).get(b)` is always minus `owes.get(b).get(a)` answers both questions: debts are the positive cells, already sorted in a `TreeMap`, and a net balance is minus the sum of a row. Run every check before you change anything.',
    ],
    solutionNotes:
      '`Group` checks first and records second, so a refused expense leaves no trace and uses up no id. Its `BalanceSheet` keeps one signed amount per pair of members, stored both ways round, so netting is plain addition and `balances()` lists the positive cells in sorted order. The equal split lives in one private method, which part 2 lifts into its own class.',
    openFirst: 'splitwise/service/Group.java',
  }),
  problemPart('splitwise', 2, diagram, {
    requirement: 'Part 2: an expense can also be split by exact amounts or by percentages, and numbers that do not add up are rejected.',
    brief: `Splitting now varies from one expense to the next, so it moves behind the given interface \`SplitStrategy\`. Its one method, \`List<Share> split(long amountCents, List<String> participants)\`, returns one share per participant in the participants' order. \`InvalidSplitException\` is given too.

- Replace \`addExpense\` with \`Expense addExpense(String description, String paidBy, long amountCents, List<String> participants, SplitStrategy split)\`. The part 1 rule becomes \`new EqualSplit()\`.
- \`ExactSplit(List<Long> amountsCents)\` charges each participant the amount at the same position. Each amount is at least one cent, there is one per participant, and together they make the expense.
- \`PercentSplit(List<Integer> percents)\` charges whole-number percentages from 1 to 100, one per participant, adding up to exactly 100. Each share is rounded down and the leftover cents go one each to the first participants, as in an equal split: 999 cents at 40, 30 and 30 is 400, 300 and 299.
- When a split's numbers break those rules, throw \`InvalidSplitException\` and record nothing.
- \`Group\` checks the strategy's answer: one share per participant, in order, adding up to the amount. Anything else is a bug in the strategy, so throw \`IllegalStateException\`.

A design check makes sure \`Group\` names only \`SplitStrategy\`, never a concrete split, because the caller picks the split for each expense. Another wants every split's fields private and final, so one split can serve many expenses. The part 1 rules still hold.`,
    hints: [
      'Each split keeps only its own numbers, given to its constructor, and receives the amount and the participants in `split`. That is why one `PercentSplit` can serve expenses of any size.',
      'Percent shares: `amountCents * percent / 100` in `long` arithmetic rounds down for you. Add up the rounded shares, and the difference from the amount is the leftover to hand out.',
      'In `addExpense`, run the member and amount checks, then call `split.split(amountCents, participants)`, then compare the shares\' members with the participants and their total with the amount, all before you record anything.',
    ],
    solutionNotes:
      'The rule that varies, how an expense is divided, moved out of `Group` into three small classes behind `SplitStrategy`, and the caller passes one per expense. The rounding rule lives once, in a helper the equal and percent splits share. `Group` still owns what never varies: membership, the checks, the ids and the balance sheet, and it checks a strategy\'s answer instead of trusting it.',
    openFirst: 'splitwise/service/Group.java',
  }),
  problemPart('splitwise', 3, diagram, {
    requirement: "Part 3: simplify the group's debts, so everyone settles up in as few payments as a simple rule finds.",
    brief: `Add \`List<Debt> simplifiedDebts()\` to \`Group\`: the payments that would settle the group, worked out from each member's net balance. It changes nothing, so \`balances()\` still shows the pairwise debts afterwards. The work happens in \`DebtSimplifier\` in \`splitwise.service\`, whose method the tests also call directly: \`List<Debt> simplify(Map<String, Long> netBalances)\`, where a positive balance is owed money and a negative one owes it.

1. Members with a positive balance are creditors, members with a negative balance are debtors, and members at zero take no part.
2. While anyone still owes, the debtor who owes the most pays the creditor who is owed the most, the smaller of their two amounts. Ties go to the member whose id sorts first alphabetically.
3. Return the payments in the order they are made, as \`new Debt(debtor, creditor, cents)\`.

Throw \`IllegalArgumentException\` when the balances do not add up to zero, and leave the map you are given unchanged. For example, alice +3000, bob −2334, carol +2667 and dave −3333 settle in three payments: dave pays alice 3000, bob pays carol 2334, then dave pays carol 333.`,
    hints: [
      'Work from net balances, not from the pairwise debts: two members who owe each other nothing directly can still be the best pair to settle. The balance sheet already knows every net balance.',
      'Two [[priority-queue|priority queues]], one of creditors and one of debtors, both ordered by amount from largest and then by member id, hand you the next pair in O(log n).',
      'Each round: take the top debtor and the top creditor, record a payment of the smaller amount, and put back whichever one still has money left. When the balances add up to zero, both queues run out together.',
    ],
    solutionNotes:
      'Simplifying is a query: `DebtSimplifier` reads every net balance and plans payments, while the balance sheet stays the record of who paid for what. Two priority queues with one comparator make the greedy order and its tie-breaker the same rule. Each payment settles at least one member, so a group of n members never needs more than n − 1 payments.',
    openFirst: 'splitwise/service/DebtSimplifier.java',
  }),
];

const solution = parts[parts.length - 1]!.solution;

const problem: Problem = {
  id: 'splitwise',
  number: 14,
  title: 'Splitwise',
  tier: 2,
  flagship: true,
  styles: ['MC'],
  minutes: 90,
  prompt: 'Design Splitwise. Friends share expenses in a group, and the app keeps track of who owes whom.',
  askTheInterviewer: [
    {
      q: 'How should money be stored?',
      answer: 'In cents, in one currency. Nobody ever owes a fraction of a cent.',
      importance: 'mustAsk',
      why: 'It fixes `long` cents everywhere and rules out [[floating-point|double]], where three shares of $10.00 never quite add back to $10.00.',
    },
    {
      q: 'When an amount does not divide evenly, who pays the extra cent?',
      answer: 'Round each share down, then give the leftover cents one at a time to the participants, in the order they were listed.',
      importance: 'mustAsk',
      why: 'It makes every split deterministic, and the shares always add up to the expense. Without a stated rule, no test can say what $10.00 among three people should be.',
    },
    {
      q: 'Which kinds of split do we need?',
      answer: 'Equal splits first. Then exact amounts and percentages, and the product team has more ideas after that.',
      importance: 'mustAsk',
      why: '"More ideas" marks the split as a [[variation-point|variation point]]: one interface, one class per rule, chosen for each expense.',
    },
    {
      q: 'How should balances be shown?',
      answer: "For each pair of friends, who owes whom after their debts cancel out. Also each person's overall balance.",
      importance: 'mustAsk',
      why: 'It defines two queries: netted pairwise debts and a [[net-balance|net balance]] per member. Ask for a sort order too, so a test can compare whole lists.',
    },
    {
      q: 'What exactly does simplifying debts mean?',
      answer: "Replace the web of debts with fewer payments that leave everyone's overall balance the same. It need not be the absolute fewest; a simple rule that always gives the same answer is fine.",
      importance: 'mustAsk',
      why: 'It allows a [[greedy-algorithm|greedy rule]] and asks for determinism, so you must state a [[tie-breaker]] for equal amounts.',
    },
    {
      q: 'Does the payer have to be one of the people sharing the expense?',
      answer: 'No. Someone can pay for tickets they do not use.',
      importance: 'useful',
      why: 'The payer and the participants are separate inputs, and a payer outside the split is owed the whole amount.',
    },
    {
      q: 'Can a percentage have decimals, such as 33.5 percent?',
      answer: 'Whole percentages only, adding up to exactly 100.',
      importance: 'useful',
      why: 'Whole numbers keep the arithmetic in `long` and `int`, and the same rounding rule hands out the leftover cents.',
    },
    {
      q: 'What should happen when exact amounts or percentages do not add up?',
      answer: 'Reject the expense with a clear message, and record nothing.',
      importance: 'useful',
      why: 'It calls for a named `InvalidSplitException`, thrown before any balance changes.',
    },
    {
      q: 'Do we manage user accounts and profiles too?',
      answer: 'No. Assume people exist; a member is a unique name such as alice.',
      importance: 'useful',
      why: 'It keeps the round on splits and balances: no `User` class, no sign-in and no emails.',
    },
    {
      q: 'Can friends record that they paid each other back?',
      answer: 'Not in this round.',
      importance: 'useful',
      why: 'Recording payments would add a second kind of entry to the balances. Ruling it out keeps part 3 about planning payments, not recording them.',
    },
    {
      q: 'Will several people add expenses to the same group at the same moment?',
      answer: 'Not in this round; assume one at a time.',
      importance: 'useful',
      why: 'The code needs no locks, but a strong answer still says what would be shared and how one lock per group would guard it.',
    },
    {
      q: 'Do groups need to survive a restart?',
      answer: 'No. Keep everything in memory.',
      importance: 'useful',
      why: 'It takes storage out of the round, so `Group` keeps its expenses in a list instead of a repository.',
    },
    {
      q: 'Which payment app will people use to settle up?',
      answer: 'Whatever they like. The app only says who should pay whom.',
      importance: 'irrelevant',
      why: 'Money moves outside the system, so no class you design depends on the answer.',
    },
  ],
  parts,
  walkthrough: {
    requirements: {
      functional: [
        'Keep a group of friends and record expenses, each paid by one member and shared by some of the members.',
        'Split an expense equally, by exact amounts or by whole-number percentages, with leftover cents going to the first participants in order.',
        "Show who owes whom, with each pair's debts netted, and each member's net balance.",
        'Reject expenses with a bad amount, an outsider or split numbers that do not add up, and record nothing when that happens.',
        'Plan the payments that settle the group, the biggest debtor paying the biggest creditor first, without changing the balances.',
      ],
      nonFunctional: [
        'Extensible: a new kind of split plugs in as one class, without editing `Group`.',
        'Exact and deterministic: money is `long` cents, shares always add up to the expense, and every rounding and ordering rule is stated.',
        'In-memory storage, one caller at a time in this round, with a plan for guarding a group if expenses arrive at once.',
      ],
      outOfScope: [
        'Recording payments when friends settle up, and reminders to people who owe.',
        'User accounts, sign-in and profiles: a member is a unique id.',
        'Several currencies, and keeping groups between runs.',
      ],
    },
    useCases: [
      'A friend pays for dinner and splits it equally among the group.',
      'A friend pays for a taxi and enters exactly what each passenger owes.',
      'The hotel bill is split by percentages, because one room was bigger.',
      'Someone opens the group and sees who owes whom, and their own net balance.',
      'The group decides to settle up, and the app lists the few payments that make everyone even.',
    ],
    api: [
      {
        signature: 'Group(List<String> members)',
        description: 'Starts a group of at least two members, none listed twice. Throws IllegalArgumentException otherwise.',
      },
      {
        signature: 'Expense addExpense(String description, String paidBy, long amountCents, List<String> participants, SplitStrategy split)',
        description: 'Records an expense divided by the given split and returns it with its id. Throws IllegalArgumentException for a bad amount or participant list, NotAMemberException for an outsider, and InvalidSplitException when the numbers do not fit.',
      },
      {
        signature: 'List<Debt> balances()',
        description: 'Who owes whom: one netted debt per pair, sorted by debtor and then creditor.',
      },
      {
        signature: 'long netBalance(String member)',
        description: 'What the member is owed minus what they owe. Throws NotAMemberException for someone outside the group.',
      },
      {
        signature: 'List<Debt> simplifiedDebts()',
        description: 'The payments that would settle the group, planned from the net balances. Changes nothing.',
      },
      {
        signature: 'List<Share> split(long amountCents, List<String> participants)',
        description: "SplitStrategy's one method: one share per participant, in order, adding up to the amount.",
      },
      {
        signature: 'List<Debt> simplify(Map<String, Long> netBalances)',
        description: "DebtSimplifier's one method: the biggest debtor pays the biggest creditor until everyone is even.",
      },
    ],
    entities: [
      { name: 'Group', why: 'The object the app calls for one group. It checks every expense, hands out ids and owns the balance sheet.' },
      { name: 'BalanceSheet', why: 'One running amount for every pair of members, netted as expenses arrive.' },
      { name: 'Expense', why: "An immutable record of one expense and its shares, kept in the group's log." },
      { name: 'Share', why: "One participant's part of an expense, in cents." },
      { name: 'Debt', why: 'Who owes whom and how much, used both for balances and for planned payments.' },
      { name: 'SplitStrategy', why: 'The variation point for dividing an expense, chosen by the caller for each one.' },
      { name: 'EqualSplit', why: 'Equal shares, with the leftover cents going to the first participants.' },
      { name: 'ExactSplit', why: 'The amounts the payer typed, checked against the total.' },
      { name: 'PercentSplit', why: 'Whole-number percentages that must make 100, rounded the same way as equal shares.' },
      { name: 'DebtSimplifier', why: 'A stateless rule that turns net balances into a few payments.' },
    ],
    diagram,
    patternsUsed: [
      {
        pattern: 'Strategy',
        why: 'How an expense is divided varies from one expense to the next. `SplitStrategy` has one method, the three splits implement it, and the caller passes one into `addExpense`, so a new kind of split is a new class and `Group` never changes.',
      },
      {
        pattern: 'Value Object',
        why: '`Expense`, `Share` and `Debt` are immutable [[record|records]] checked in their constructors, so the log and every returned list can be shared without copies going stale.',
      },
    ],
    patternsNotUsed: [
      {
        pattern: 'Template Method',
        why: 'The equal and percent splits share only their rounding rule. A small helper both call keeps it in one place; an abstract base class would tie three unrelated rules together for one loop.',
      },
      {
        pattern: 'Simple Factory',
        why: 'Nothing parses a word like "PERCENT" into a split: the caller builds the split it means. A factory would earn its place only if commands arrived as text.',
      },
      {
        pattern: 'Singleton',
        why: 'There are many groups, each with its own balances. A single shared instance would leak expenses from one test into the next.',
      },
      {
        pattern: 'Observer',
        why: 'Nothing in the three parts reacts to a new expense. Telling members about one would be the natural place for it later.',
      },
      {
        pattern: 'Repository',
        why: 'Expenses live only as long as their group, in a list the group guards. Storing groups between runs would bring a `GroupRepository`.',
      },
    ],
    sequence: expenseSequence,
    solution,
    solutionNotes: {
      'splitwise/service/Group.java:21': 'The simplifier keeps no state, so the group can simply create one; no caller ever needs to choose it.',
      'splitwise/service/Group.java:35': 'The caller passes the split for this one expense. Group knows only the SplitStrategy interface, and a design check keeps it that way.',
      'splitwise/service/Group.java:43': 'Ask the strategy, then check its answer, before anything changes. A buggy split can fail an expense, but it can never unbalance the sheet.',
      'splitwise/service/Group.java:45': 'The counter moves only after every check has passed, so a refused expense uses up no id.',
      'splitwise/service/Group.java:48': "Each participant owes the payer their share. The payer's own share is skipped inside the sheet, since nobody owes themselves.",
      'splitwise/service/Group.java:71': 'A query, not a command: simplifying reads the net balances and changes nothing, so balances() still shows who paid for what. That is [[command-query-separation|command-query separation]].',
      'splitwise/service/Group.java:79': 'Both checks on the strategy in one place: the shares must name exactly the participants, in order, and add up to the amount.',
      'splitwise/service/BalanceSheet.java:11': 'The [[invariant]] that makes netting free: each pair is stored both ways round, one cell the negative of the other.',
      'splitwise/service/BalanceSheet.java:32': 'Recording a debt updates both cells, so "bob owes alice 1000" and "alice owes bob 400" simply add up to 600.',
      'splitwise/service/BalanceSheet.java:39': 'Only positive cells are debts, and the TreeMaps keep them sorted by debtor and then creditor, as balances() promises.',
      'splitwise/service/BalanceSheet.java:49': "A net balance is minus the sum of the member's row: what they owe, turned around.",
      'splitwise/strategy/RoundedShares.java:16': 'The leftover-cents rule, written once for the equal and percent splits: one extra cent each for the first participants.',
      'splitwise/strategy/PercentSplit.java:23': 'Percentages must make 100 whatever the amount, so they are checked as soon as the split is built.',
      'splitwise/strategy/PercentSplit.java:36': 'Whole-number arithmetic in long: dividing by 100 rounds down, and no double ever touches the money.',
      'splitwise/strategy/ExactSplit.java:29': 'Exact amounts can only be checked against an expense, so this check waits for split.',
      'splitwise/model/Expense.java:17': "The record refuses to exist with shares that do not add up: a second guard behind Group's check.",
      'splitwise/service/DebtSimplifier.java:14': 'The greedy order and its [[tie-breaker]] in one comparator: the biggest amount first, then the id that sorts first.',
      'splitwise/service/DebtSimplifier.java:25': 'Each payment is the smaller of the two amounts, so it settles at least one member. That is why n members need at most n − 1 payments.',
      'splitwise/service/DebtSimplifier.java:27': 'Whoever still has money left goes back in the queue with the rest.',
      'splitwise/Main.java:28': 'The caller, not Group, decides how each expense is split: a new PercentSplit for the hotel.',
    },
    demoOutput: demoOutput('splitwise-p3'),
    concurrency: `**What would be shared.** Nothing in the three parts runs on two threads, but a real group has several phones adding expenses at once. They would share one \`Group\`: its expense log, its id counter and its balance sheet. One \`addExpense\` is a [[read-modify-write]] on several pairwise amounts plus the counter, so two at once could hand out the same id or overwrite each other's change to the same pair, a [[lost-update|lost update]].

**How to guard it.** One private lock per group, held from handing out the id to the last balance update in \`addExpense\`. \`balances\`, \`netBalance\` and \`simplifiedDebts\` take the same lock, so a reader never sees half an expense, with bob's share recorded and carol's not yet. The split itself can run before the lock is taken, because a strategy is [[immutable]] and reads only its own arguments, and \`DebtSimplifier\` is [[stateless]].

**Why one lock per group.** A group is the [[aggregate]] whose rules must hold together: every expense's shares add up, and every pair's amount matches the log. Two groups share nothing, so they never wait for each other, and [[lock-granularity|finer locks]] buy little: one expense touches several pairs, so a lock per pair would mean taking several locks in a fixed [[lock-ordering|order]]. A group sees a few expenses a minute, so one lock costs nothing you could measure.

**Why concurrent maps are not enough.** Swapping the sheet's maps for \`ConcurrentHashMap\` makes each cell safe on its own, but one expense changes several cells and the log together. A reader could still see the dinner half recorded, so the whole expense must be one [[atomicity|atomic]] step under the group's lock.`,
    edgeCases: [
      'An amount that does not divide evenly: each share rounds down and the leftover cents go one each to the first participants, so 1000 among three is 334, 333 and 333.',
      'Fewer cents than people: 2 cents among three gives shares of 1, 1 and 0, and the last person owes nothing.',
      'A payer outside the split is owed the whole amount, and a payer who is the only participant leaves nothing owed.',
      'Debts that cancel exactly disappear from the balances instead of showing as zero.',
      'Exact amounts that do not add up, or percentages that do not make 100: InvalidSplitException, and nothing is recorded.',
      'A payer or participant outside the group, a participant listed twice, or an amount below one cent: refused before anything changes, and no id is used up.',
      'A split whose shares do not match the participants or the amount: IllegalStateException, so a buggy rule never reaches the balances.',
      'Net balances that do not add up to zero: the simplifier refuses them, because no set of payments could settle them.',
    ],
    testsExplained: [
      {
        test: 'the member who owes the most pays the member owed the most first',
        proves: 'The greedy order: the biggest debtor and the biggest creditor settle first, and the test pins the exact list of payments.',
      },
      {
        test: 'ties between creditors go to the member whose id sorts first',
        proves: 'The tie-breaker is part of the rule, so the same balances always give the same payments.',
      },
      {
        test: 'the simplified payments leave every member exactly even',
        proves: "Simplifying never changes anyone's net balance: what each member pays and receives matches what they were owed.",
      },
      {
        test: 'simplifying leaves the pairwise balances as they were',
        proves: 'Simplifying is a query. The balance sheet is still the record of who paid for what.',
      },
      {
        test: 'the greedy rule can miss the fewest payments: here it makes four where three would do',
        proves: 'The limit of greedy, written down as a test: creditors owed 4, 3 and 3 against debtors owing 6 and 4 take four payments, though three would do.',
      },
      {
        test: 'an uneven split gives the leftover cents to the first participants in order',
        proves: 'The rounding rule the interviewer stated, so the shares always add up to the expense.',
      },
      {
        test: 'the group rejects a split whose shares do not add up to the amount',
        proves: "Group checks a plug-in's answer instead of trusting it, and a refusal records nothing.",
      },
      {
        test: 'membership is checked before the split is worked out',
        proves: 'An outsider is refused even when the split itself would add up, so no balance ever names a stranger.',
      },
      {
        test: 'Group depends only on the SplitStrategy interface, never on a concrete split',
        proves: 'An ArchUnit rule shows that Group never names EqualSplit, ExactSplit or PercentSplit, so a new split plugs in without editing it.',
      },
    ],
    extensions: [
      {
        whatIf: 'What if a couple wants to count as two shares when the cabin is split?',
        change:
          'Add one class, `ShareSplit`, that implements `SplitStrategy`: each participant pays in proportion to their number of shares, rounded with the same helper as the other splits. `Group` does not change and its design check still passes, which is the [[open-closed-principle|Open/Closed Principle]] at work. The caller passes `new ShareSplit(List.of(2, 1, 1))` for the cabin.',
        before: pickFiles(solution, ['splitwise/Main.java']),
        after: unitFiles(`${EXT}/ext-share-split`, { only: ['ShareSplit.java', 'Main.java'] }),
      },
      {
        whatIf: 'What if someone deletes an expense they entered by mistake?',
        change:
          'Add `deleteExpense(String expenseId)` to `Group`: it removes the expense from the log and records each share again the other way round, so the balance sheet nets it away. Nothing else changes, because every balance came from an expense the group kept. Ids are never reused, so deleting E1 still leaves the next expense E2, and an unknown id throws the new `ExpenseNotFoundException`.',
        before: pickFiles(solution, ['splitwise/service/Group.java', 'splitwise/Main.java']),
        after: unitFiles(`${EXT}/ext-delete-expense`, { only: ['ExpenseNotFoundException.java', 'Group.java', 'Main.java'] }),
      },
    ],
    complexity: [
      { operation: 'addExpense with p participants in a group of n', time: 'O(p log n): the split, then one TreeMap update per share', space: 'O(p) for the shares' },
      { operation: 'balances()', time: 'O(n²): every pair of members', space: 'O(n²) for the sheet itself' },
      { operation: 'netBalance(member)', time: "O(n): the member's row", space: 'O(1)' },
      { operation: 'simplifiedDebts()', time: 'O(n²) to total every row, then O(n log n) for the payments', space: 'O(n) for the two queues' },
    ],
    mistakes: [
      'Money as `double`: $10.00 split three ways never adds back to $10.00. Keep `long` cents and hand out the leftover cents by a stated rule.',
      'Dropping the leftover cents, so the shares add up to less than the expense and the payer quietly covers the difference.',
      'A class per expense type, such as `EqualExpense` and `ExactExpense`, each checking its own list of splits by downcasting. How an expense is divided is a rule that varies, so it belongs behind one interface.',
      'Keeping both directions of a debt without netting, so the app says bob owes alice 1000 and alice owes bob 400 at the same time.',
      'Rewriting the balances when simplifying. Simplification plans payments; the pairwise sheet is still the record of who paid for what.',
      'Recording shares before checking the split, so a refused expense leaves half its shares in the balances.',
    ],
    levelSignals: [
      {
        level: 'entry',
        signals: [
          'Equal splits and pairwise balances work, with money in cents and a clear rule for the leftover cents.',
          'Bad input fails with named exceptions before anything changes.',
        ],
      },
      {
        level: 'mid',
        signals: [
          "Splits sit behind a `SplitStrategy` interface chosen per expense, and the group checks the strategy's answer.",
          'Simplification works from net balances with a stated tie-breaker and leaves the balances alone.',
        ],
      },
      {
        level: 'senior',
        signals: [
          'Explains that greedy settles in at most n − 1 payments but is not always the minimum, and why the true minimum needs a much costlier search.',
          'Names the group as the unit that must stay consistent, guards it with one lock if expenses arrive at once, and keeps strategies immutable so they need none.',
        ],
      },
    ],
  },
  followUps: [
    {
      q: 'How would you add a new way to split, such as by shares?',
      a: 'Write a `ShareSplit` that implements `SplitStrategy`, divides the amount in proportion to each person\'s shares, and reuses the rounding helper. `Group` does not change, because it only knows the interface, and the caller passes the new split for the expenses that need it.',
    },
    {
      q: 'Is your simplification always the fewest payments?',
      a: 'No. With creditors owed 4, 3 and 3 and debtors owing 6 and 4, greedy makes four payments, but three are enough: the 4 pays the 4, and the 6 pays both 3s. The true minimum means splitting the group into as many zero-sum subgroups as possible, and no fast method is known for that in general. Greedy always stays within n − 1 payments, and the interviewer asked for a simple, predictable rule.',
    },
    {
      q: 'What changes if two people add expenses to the same group at the same moment?',
      a: 'Both would update the same balance sheet and id counter, so each `addExpense` must be one atomic step. One private lock per group, held while the id is handed out and every share is recorded, and taken by every query, is enough. Strategies are immutable, so the split can be worked out before taking the lock, and different groups never wait for each other.',
    },
    {
      q: 'How do you delete or edit an expense?',
      a: 'Delete it from the log and record each of its shares again the other way round, so the sheet nets it away. An edit is a delete and an add under the same lock. This works because every balance comes from an expense the group kept.',
    },
    {
      q: 'How would you show one balance per friend across all their groups?',
      a: "Add a small directory that holds every group and adds up a member's net balance in each one. The groups do not change. If the totals are read often, the directory can cache them and update them after each expense.",
    },
    {
      q: 'Why not allow percentages like 33.33 with a double?',
      a: 'Because 33.33 three times is not exactly 99.99 in binary floating point, and the check that percentages make 100 becomes a guess. Keep whole numbers in smaller units instead: basis points, where 3333 means 33.33 percent and the total must be 10000. The rounding rule stays the same.',
    },
  ],
  rubric: [
    { area: 'correctness', item: 'Equal, exact and percent splits, netted balances and planned payments match the stated rules, leftover cents and tie-breaks included.', weight: 25, lessonId: 'testing-demoing' },
    { area: 'validation', item: 'Amounts, participants and split numbers are checked before anything changes, with InvalidSplitException and NotAMemberException for rule violations.', weight: 15, lessonId: 'error-handling' },
    { area: 'extensibility', item: 'Dividing an expense sits behind `SplitStrategy`, chosen by the caller, so a new kind of split is one new class.', weight: 15, lessonId: 'encapsulate-what-varies' },
    { area: 'patterns', item: 'Strategy where the split rule varies, and no hierarchy of expense types or factory without a reason.', weight: 10, lessonId: 'strategy' },
    { area: 'responsibilities', item: '`Group` checks and records, `BalanceSheet` nets the amounts, and `DebtSimplifier` only plans payments.', weight: 10, lessonId: 'responsibilities' },
    { area: 'encapsulation', item: 'Expenses, shares and debts are immutable records; the sheet and the log stay private, and `expenses()` returns a copy.', weight: 5, lessonId: 'immutability-records' },
    { area: 'naming', item: 'Names such as `netBalance`, `simplifiedDebts`, `debtor` and `creditor` say what each number means.', weight: 5, lessonId: 'naming' },
    { area: 'tests', item: 'Tests pin the rounding and tie-break rules with exact expected lists, and `Main` shows every part running.', weight: 10, lessonId: 'testing-demoing' },
    { area: 'time', item: 'Equal splits and balances work early; percent and exact splits, then simplification, arrive as the parts do.', weight: 5, lessonId: 'time-pressure' },
  ],
};

export default problem;
