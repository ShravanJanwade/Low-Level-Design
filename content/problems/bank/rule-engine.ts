import type { Problem, SequenceSpec, UmlDiagram } from '../../types';
import { unitFiles } from '../../java';
import { demoOutput, pickFiles, problemPart } from '../helpers';

const ID = 'rule-engine';
const EXT = `problems/${ID}`;

/** The rule engine's classes, one stage per part. Members a later part adds carry `since`. */
const diagram: UmlDiagram = {
  classes: [
    {
      id: 'parser',
      name: 'RuleParser',
      kind: 'class',
      x: 2,
      y: 2,
      fields: [{ visibility: '-', name: 'CLAUSE', type: 'Pattern', isStatic: true, isFinal: true }],
      methods: [
        { visibility: '+', name: 'parse', params: 'text: String', returns: 'List<Rule>', isStatic: true },
        { visibility: '-', name: 'condition', params: 'text, line', returns: 'Condition', isStatic: true },
        { visibility: '-', name: 'clause', params: 'text, line', returns: 'Condition', isStatic: true },
      ],
    },
    {
      id: 'engine',
      name: 'RuleEngine',
      kind: 'class',
      x: 50,
      y: 2,
      fields: [
        { visibility: '-', name: 'rules', type: 'List<Rule>', isFinal: true },
        { visibility: '-', name: 'defaultDecision', type: 'Decision', isFinal: true },
      ],
      methods: [{ visibility: '+', name: 'evaluate', params: 'expense: Expense', returns: 'Outcome' }],
    },
    {
      id: 'outcome',
      name: 'Outcome',
      kind: 'record',
      x: 104,
      y: 2,
      fields: [
        { visibility: '-', name: 'decision', type: 'Decision', isFinal: true },
        { visibility: '-', name: 'ruleName', type: 'Optional<String>', isFinal: true },
        { visibility: '-', name: 'reason', type: 'String', isFinal: true, since: 2 },
      ],
      methods: [
        { visibility: '+', name: 'byDefault', params: 'decision', returns: 'Outcome', isStatic: true },
        { visibility: '+', name: 'explanation', params: '', returns: 'String', since: 2 },
      ],
    },
    {
      id: 'rule',
      name: 'Rule',
      kind: 'interface',
      x: 50,
      y: 30,
      fields: [],
      methods: [
        { visibility: '+', name: 'name', params: '', returns: 'String', isAbstract: true },
        { visibility: '+', name: 'priority', params: '', returns: 'int', isAbstract: true },
        { visibility: '+', name: 'apply', params: 'expense', returns: 'Optional<Outcome>', isAbstract: true },
      ],
    },
    {
      id: 'condrule',
      name: 'ConditionRule',
      kind: 'record',
      x: 30,
      y: 58,
      fields: [
        { visibility: '-', name: 'name', type: 'String', isFinal: true },
        { visibility: '-', name: 'priority', type: 'int', isFinal: true },
        { visibility: '-', name: 'condition', type: 'Condition', isFinal: true },
        { visibility: '-', name: 'decision', type: 'Decision', isFinal: true },
      ],
      methods: [{ visibility: '+', name: 'apply', params: 'expense', returns: 'Optional<Outcome>' }],
    },
    {
      id: 'limitrule',
      name: 'CategoryLimitRule',
      kind: 'record',
      x: 84,
      y: 58,
      fields: [
        { visibility: '-', name: 'name', type: 'String', isFinal: true },
        { visibility: '-', name: 'priority', type: 'int', isFinal: true },
        { visibility: '-', name: 'limitsCents', type: 'Map<Category, Long>', isFinal: true },
        { visibility: '-', name: 'decision', type: 'Decision', isFinal: true },
      ],
      methods: [{ visibility: '+', name: 'apply', params: 'expense', returns: 'Optional<Outcome>' }],
    },
    {
      id: 'condition',
      name: 'Condition',
      kind: 'interface',
      x: 30,
      y: 92,
      fields: [],
      methods: [
        { visibility: '+', name: 'test', params: 'expense: Expense', returns: 'boolean', isAbstract: true },
        { visibility: '+', name: 'describe', params: '', returns: 'String', isAbstract: true, since: 2 },
        { visibility: '+', name: 'and', params: 'other: Condition', returns: 'Condition' },
        { visibility: '+', name: 'or', params: 'other: Condition', returns: 'Condition' },
        { visibility: '+', name: 'not', params: '', returns: 'Condition' },
      ],
    },
    {
      id: 'expense',
      name: 'Expense',
      kind: 'record',
      x: 96,
      y: 92,
      fields: [
        { visibility: '-', name: 'id', type: 'String', isFinal: true },
        { visibility: '-', name: 'employee', type: 'String', isFinal: true },
        { visibility: '-', name: 'category', type: 'Category', isFinal: true },
        { visibility: '-', name: 'amountCents', type: 'long', isFinal: true },
        { visibility: '-', name: 'hasReceipt', type: 'boolean', isFinal: true },
      ],
      methods: [],
    },
    {
      id: 'and',
      name: 'And',
      kind: 'record',
      x: 2,
      y: 124,
      fields: [
        { visibility: '-', name: 'left', type: 'Condition', isFinal: true },
        { visibility: '-', name: 'right', type: 'Condition', isFinal: true },
      ],
      methods: [],
    },
    {
      id: 'or',
      name: 'Or',
      kind: 'record',
      x: 38,
      y: 124,
      fields: [
        { visibility: '-', name: 'left', type: 'Condition', isFinal: true },
        { visibility: '-', name: 'right', type: 'Condition', isFinal: true },
      ],
      methods: [],
    },
    {
      id: 'category',
      name: 'CategoryIs',
      kind: 'record',
      x: 74,
      y: 124,
      fields: [{ visibility: '-', name: 'category', type: 'Category', isFinal: true }],
      methods: [],
    },
    {
      id: 'amount',
      name: 'AmountOver',
      kind: 'record',
      x: 112,
      y: 124,
      fields: [{ visibility: '-', name: 'cents', type: 'long', isFinal: true }],
      methods: [],
    },
  ],
  relations: [
    { id: 'r-rules', from: 'engine', to: 'rule', kind: 'association', navigable: true, label: 'rules', toMultiplicity: '0..*', field: 'rules' },
    { id: 'r-returns', from: 'engine', to: 'outcome', kind: 'dependency', label: 'returns' },
    { id: 'r-condrule', from: 'condrule', to: 'rule', kind: 'realization' },
    { id: 'r-condition', from: 'condrule', to: 'condition', kind: 'association', navigable: true, label: 'condition', toMultiplicity: '1', field: 'condition' },
    { id: 'r-tests', from: 'condition', to: 'expense', kind: 'dependency', label: 'tests' },
    { id: 'r-builds', from: 'parser', to: 'condrule', kind: 'dependency', label: 'builds' },
    { id: 'r-limitrule', from: 'limitrule', to: 'rule', kind: 'realization' },
    { id: 'r-and', from: 'and', to: 'condition', kind: 'realization' },
    { id: 'r-or', from: 'or', to: 'condition', kind: 'realization' },
    { id: 'r-category', from: 'category', to: 'condition', kind: 'realization' },
    { id: 'r-amount', from: 'amount', to: 'condition', kind: 'realization' },
  ],
  stages: [
    {
      caption: 'Part 1: the engine knows only the Rule interface. A ConditionRule pairs a Condition, built from lambdas, with a decision.',
      add: ['engine', 'outcome', 'rule', 'condrule', 'condition', 'expense', 'r-rules', 'r-returns', 'r-condrule', 'r-condition', 'r-tests'],
      focus: ['engine', 'rule'],
    },
    {
      caption: 'Part 2: RuleParser reads rule text into the same ConditionRule and Condition objects. The engine does not change.',
      add: ['parser', 'r-builds'],
      focus: ['parser'],
    },
    {
      caption: 'Part 3: conditions become records that can describe themselves, Outcome carries the reason, and CategoryLimitRule is a new kind of Rule. Still no change to the engine.',
      add: ['limitrule', 'and', 'or', 'category', 'amount', 'r-limitrule', 'r-and', 'r-or', 'r-category', 'r-amount'],
      focus: ['limitrule', 'condition'],
    },
  ],
};

/** One claim, decided and explained, as the final solution runs it. */
const evaluateSequence: SequenceSpec = {
  participants: [
    { id: 'desk', label: 'claims desk', kind: 'actor' },
    { id: 'engine', label: 'engine: RuleEngine' },
    { id: 'noReceipt', label: 'no-receipt: ConditionRule' },
    { id: 'bigMeal', label: 'big-meal: ConditionRule' },
    { id: 'tree', label: 'its condition: And' },
  ],
  messages: [
    {
      from: 'desk',
      to: 'engine',
      label: 'evaluate(E1: meal 92.40, with receipt)',
      kind: 'sync',
      caption: 'The engine holds its rules sorted by priority, highest first, so no-receipt, at priority 100, is asked first.',
    },
    {
      from: 'engine',
      to: 'noReceipt',
      label: 'apply(E1)',
      kind: 'sync',
      caption: 'no-receipt tests receipt = no AND amount > 2500. E1 has a receipt, so its condition fails.',
    },
    { from: 'noReceipt', to: 'engine', label: 'empty', kind: 'return', caption: 'An empty Optional means "not my business": the engine moves to the next rule.' },
    {
      from: 'engine',
      to: 'bigMeal',
      label: 'apply(E1)',
      kind: 'sync',
      caption: 'big-meal, at priority 50, is next. The engine calls it through the Rule interface, the same as any other kind of rule.',
    },
    {
      from: 'bigMeal',
      to: 'tree',
      label: 'test(E1)',
      kind: 'sync',
      caption: 'The rule\'s condition is a tree: an And of category = MEALS and amount > 7500. Both leaves hold for E1.',
    },
    { from: 'tree', to: 'bigMeal', label: 'true', kind: 'return', caption: 'The tree answers yes, and the rule asks it to describe itself for the reason.' },
    {
      from: 'bigMeal',
      to: 'engine',
      label: 'Outcome(REVIEW, big-meal, reason)',
      kind: 'return',
      caption: 'The rule returns its outcome with the reason inside, so the engine never has to know how any kind of rule explains itself.',
    },
    {
      from: 'engine',
      to: 'desk',
      label: 'REVIEW, "big-meal: category = MEALS AND amount > 7500"',
      kind: 'return',
      caption: 'The engine stops at the first rule that applies, so lower rules never run, and the desk shows the explanation to the reviewer.',
    },
  ],
};

const parts = [
  problemPart(ID, 1, diagram, {
    requirement: 'Part 1: evaluate expense claims against rules. Each rule has a priority, a condition and a decision.',
    brief: `Build the engine in \`ruleengine\`. \`Expense\`, \`Category\`, \`Decision\`, \`Outcome\`, the \`Rule\` interface and \`ConditionRule\` are given, and amounts are long cents. The tests call:

- \`Conditions.category(Category)\`, \`amountOver(long cents)\`, \`amountUnder(long cents)\` and \`receipt(boolean attached)\` build the basic conditions. Over and under are strict: an amount equal to the limit does not match.
- \`Condition.and\`, \`or\` and \`not\` combine conditions into bigger ones.
- \`ConditionRule.apply(expense)\` returns \`Outcome.fromRule(name, decision)\` when its condition holds, and an empty Optional otherwise.
- \`new RuleEngine(List<Rule> rules, Decision defaultDecision)\` keeps its own copy of the rules. Two rules with the same name throw \`IllegalArgumentException\`.
- \`Outcome evaluate(Expense expense)\` asks the rules in priority order, highest first, and returns the first outcome; rules with equal priority go in the order given. When no rule applies, it returns \`Outcome.byDefault(defaultDecision)\`.

A design check makes sure \`RuleEngine\` names only the \`Rule\` interface, never \`ConditionRule\`, so other kinds of rules can run in it later.`,
    hints: [
      'A condition is one yes-or-no method on an expense, so each basic condition can be a lambda, and `and` is a lambda that asks both.',
      'Sort a copy of the rules once, in the constructor, with `Comparator.comparingInt(Rule::priority).reversed()`. `List.sort` is stable, so equal priorities keep their order.',
      '`evaluate` loops over the sorted rules and returns the first present Optional from `apply`. Check for repeated names with a `HashSet` while you copy the list.',
    ],
    solutionNotes:
      'Each condition is a small lambda behind the `Condition` interface, and `and`, `or` and `not` are default methods that build new conditions from old ones: the [[specification-pattern|Specification pattern]]. The engine sorts a copy of its rules once, by priority, and returns the first outcome a rule gives. It knows rules only through the `Rule` interface, so it never needs to know what kind of rule it holds.',
    openFirst: 'ruleengine/engine/RuleEngine.java',
  }),
  problemPart(ID, 2, diagram, {
    requirement: 'Part 2: finance wants to edit the rules as text, one rule per line, without a code change.',
    brief: `Build \`RuleParser.parse(String text)\`, which returns the rules in the text as \`ConditionRule\`s, in order. \`RuleFormatException\` is given, and the engine does not change: \`RuleEngine.java\` is listed in unchangedFiles.

Each line is \`name; priority; DECISION; condition\`, such as \`big-meal; 50; REVIEW; category = MEALS AND amount > 7500\`.

- Blank lines and lines starting with # are skipped, and spaces around each part are ignored.
- A condition is clauses joined by AND and OR, where AND binds tighter: \`a AND b OR c\` means (a and b) or c. There are no brackets, and AND and OR are keywords only in capitals.
- A clause is one of \`category = MEALS\`, \`amount > 7500\`, \`amount < 1000\` (whole cents), \`receipt = yes\` and \`receipt = no\`.
- Anything that cannot be read throws \`RuleFormatException\`, whose \`line()\` is the line number counting from 1: a line without exactly four parts, an empty name or condition, a priority that is not a whole number, an unknown decision, category, field or operator, an amount that is not whole cents, or a receipt that is not yes or no.`,
    hints: [
      'Split the text into lines, and each line on ";" into exactly four parts. Convert the priority and the decision, and turn the exceptions those conversions throw into a `RuleFormatException` with the line number.',
      'For the condition, split on " OR " first, then each group on " AND ". Join the clauses of a group with `and()` and the groups with `or()`, which gives AND its higher precedence with no extra work.',
      'Match each clause with one regular expression for field, operator and value, then switch on the field and operator together, such as "amount >", to pick the factory in `Conditions`.',
    ],
    solutionNotes:
      'The parser turns each line into a `ConditionRule`, and each condition into a tree built from the same `Conditions` factories and `and`/`or` methods that code uses. That is the [[interpreter-pattern|Interpreter pattern]]: text goes in, and a tree of objects that can evaluate itself comes out. Splitting on OR before AND gives AND its higher precedence, every error carries its line number, and the engine did not change at all.',
    openFirst: 'ruleengine/parse/RuleParser.java',
  }),
  problemPart(ID, 3, diagram, {
    requirement: 'Part 3: every decision must explain which rule made it and why, and finance needs a new kind of rule: limits per category.',
    brief: `The engine must not change: \`RuleEngine.java\` and \`Rule.java\` are in unchangedFiles. Everything else may change.

- \`Outcome.explanation()\` says which rule decided and why. For a condition rule it is the rule's name, a colon, and its condition in the rule language, such as \`big-meal: category = MEALS AND amount > 7500\`. When no rule applies it is \`no rule applied, so the default APPROVE stands\`, with the default decision. \`Outcome.reason()\` is the part after the colon, and \`Outcome.fromRule(name, decision, reason)\` builds an outcome with a reason.
- \`Condition.describe()\` writes a condition in the rule language: \`category = MEALS\`, \`amount > 7500\`, \`amount < 1000\`, \`receipt = yes\` or \`receipt = no\`, joined by AND and OR with a space on each side. An OR inside an AND gets brackets, as in \`(category = MEALS OR category = TRAVEL) AND amount > 100\`, and not is written \`NOT (receipt = yes)\`.
- \`new CategoryLimitRule(name, priority, Map<Category, Long> limitsCents, decision)\` applies to an expense whose category has a limit and whose amount is over it; other expenses pass to the next rule. Its reason is \`OFFICE limit is 4000 cents, and this expense is 4500\`. It needs a name and at least one limit, none negative, and keeps its own copy of the map.
- Any class that implements \`Rule\` must run in the engine unchanged, and a test brings its own.`,
    hints: [
      'A lambda cannot describe itself, so turn each basic condition, and `and`, `or` and `not`, into a small record that implements both `test` and `describe`. `Conditions` then returns the records.',
      'Give `Outcome` a reason. A condition rule\'s reason is its condition\'s `describe()`, the default\'s reason is fixed text, and `explanation()` joins the rule name and the reason.',
      '`CategoryLimitRule` is one more implementation of `Rule`: look up the expense\'s category in a copy of the map, and apply only when the amount is over that limit. The engine already accepts it.',
    ],
    solutionNotes:
      'Each condition became a record that can both test and describe itself, so one tree now has two interpretations: one decides and one explains. The reason travels inside the `Outcome` a rule returns, so the engine, which only passes outcomes along, did not change. `CategoryLimitRule` is a second kind of `Rule`, and the engine runs it unchanged because it has only ever known the interface, the [[open-closed-principle|Open/Closed Principle]] kept.',
    openFirst: 'ruleengine/model/Outcome.java',
  }),
];

const solution = parts[parts.length - 1]!.solution;

const problem: Problem = {
  id: ID,
  number: 40,
  title: 'Rule engine',
  tier: 3,
  flagship: false,
  styles: ['CD', 'PM'],
  minutes: 60,
  prompt: 'Build a rule engine for expense claims. Finance writes rules such as "meals over $75 need review", and the engine decides each claim.',
  askTheInterviewer: [
    {
      q: 'What does a rule look like: a condition and a decision?',
      answer: 'Yes. When a condition on the expense holds, the rule gives its decision: approve, review or reject.',
      importance: 'mustAsk',
      why: 'It splits a rule into a condition, which is a [[specification-pattern|specification]], and a decision, so conditions can be reused and combined.',
    },
    {
      q: 'What happens when several rules apply to one claim?',
      answer: 'Each rule has a priority, and the highest-priority rule that applies decides. A tie goes to the rule listed first.',
      importance: 'mustAsk',
      why: "It fixes the engine's algorithm: sort once by priority, then stop at the first rule that applies.",
    },
    {
      q: 'What if no rule applies?',
      answer: 'A default decision, which whoever builds the engine chooses.',
      importance: 'mustAsk',
      why: 'The engine always answers, and the default is configuration rather than a hidden extra rule.',
    },
    {
      q: 'Where do the rules come from?',
      answer: 'From code at first. Later, finance edits them as text, one rule per line.',
      importance: 'mustAsk',
      why: 'Rules loaded from text need a parser that turns text into condition objects, which is the Interpreter pattern.',
    },
    {
      q: 'Which fields can a condition look at?',
      answer: 'The category, the amount, and whether a receipt is attached.',
      importance: 'useful',
      why: 'It bounds the first set of basic conditions and hints that the set will grow.',
    },
    {
      q: 'How are amounts written?',
      answer: 'In whole cents.',
      importance: 'useful',
      why: 'Money as `long` cents keeps comparisons exact, and the text format needs no decimal parsing.',
    },
    {
      q: 'Do people need to know why a claim was flagged?',
      answer: 'Yes, later. Every decision must say which rule made it and why.',
      importance: 'useful',
      why: 'Conditions must then describe themselves, so a lambda that can only test will not be enough by part 3.',
    },
    {
      q: 'Will there be kinds of rules other than "condition, then decision"?',
      answer: 'Yes. Finance already wants limits per category, and more will come.',
      importance: 'useful',
      why: 'It makes `Rule` the [[variation-point|variation point]]: the engine must run any kind of rule without changing.',
    },
    {
      q: 'Can the rules change while the app is running?',
      answer: 'Not in this round.',
      importance: 'useful',
      why: 'Reloading safely needs the engine swapped in one step, which the second extension shows.',
    },
    {
      q: 'How many rules and claims are there?',
      answer: 'A few dozen rules, and thousands of claims a day.',
      importance: 'useful',
      why: 'Asking every rule for each claim is cheap at that size, so no index of rules is needed.',
    },
    {
      q: 'Which currency symbol should explanations show?',
      answer: 'That is not important here.',
      importance: 'irrelevant',
      why: 'Formatting money for people is presentation, outside the rules.',
    },
    {
      q: 'What color should flagged claims be on the dashboard?',
      answer: 'That is up to the dashboard team.',
      importance: 'irrelevant',
      why: 'Display has nothing to do with deciding a claim.',
    },
  ],
  parts,
  walkthrough: {
    requirements: {
      functional: [
        'Decide each expense claim with the highest-priority rule that applies, or with a default decision.',
        'Build conditions on category, amount and receipt, combined with and, or and not.',
        'Load rules from text, one per line, and report the line of any error.',
        'Explain each decision: which rule made it and why, or that the default applied.',
        'Run new kinds of rules, such as limits per category, without changing the engine.',
      ],
      nonFunctional: [
        'Open for extension: the engine depends only on the Rule interface, and new conditions and rule types never edit it.',
        'Exact money: amounts are long cents.',
        'In-memory and immutable once built, so one engine can be shared by many threads.',
      ],
      outOfScope: [
        'Brackets and NOT in the text format.',
        'Editing rules while the app runs, and storing them in a database.',
        "Paying the claims, which is another system's job.",
      ],
    },
    useCases: [
      'A claims desk submits an expense and gets approve, review or reject.',
      'Finance edits the rules text, and the next claims follow the new rules.',
      'A reviewer opens a flagged claim and reads which rule flagged it and why.',
      'A developer adds limits per category as a new kind of rule, and the engine runs it untouched.',
    ],
    api: [
      {
        signature: 'RuleEngine(List<Rule> rules, Decision defaultDecision)',
        description: 'Copies the rules and sorts them by priority, once. Throws IllegalArgumentException for two rules with one name.',
      },
      {
        signature: 'Outcome evaluate(Expense expense)',
        description: 'Asks the rules in priority order and returns the first outcome, or the default. Throws NullPointerException for a missing expense.',
      },
      {
        signature: 'Optional<Outcome> apply(Expense expense)',
        description: "Rule: this rule's outcome for the expense, or empty when it does not apply.",
      },
      {
        signature: 'static List<Rule> parse(String text)',
        description: 'RuleParser: reads one rule per line. Throws RuleFormatException, which names the line.',
      },
      {
        signature: 'String describe()',
        description: 'Condition: the condition in the rule language, which becomes the reason.',
      },
      {
        signature: 'String explanation()',
        description: 'Outcome: which rule decided and why, or that the default applied.',
      },
    ],
    entities: [
      { name: 'RuleEngine', why: 'Orders the rules once and asks them in turn; it knows only the Rule interface.' },
      { name: 'Rule', why: 'The variation point: a name, a priority, and an outcome for the expenses it applies to.' },
      { name: 'ConditionRule', why: 'The common kind of rule: a condition paired with a decision.' },
      { name: 'CategoryLimitRule', why: 'A second kind of rule, a table of limits per category, added without touching the engine.' },
      { name: 'Condition', why: 'A specification: one yes-or-no question about an expense that can also describe itself.' },
      { name: 'And', why: 'A composite condition met when both of its children are met.' },
      { name: 'Or', why: 'A composite condition met when either child is met.' },
      { name: 'CategoryIs', why: 'A leaf condition on the category.' },
      { name: 'AmountOver', why: 'A leaf condition on the amount; AmountUnder and ReceiptIs work the same way.' },
      { name: 'Outcome', why: 'What was decided, by which rule, and the reason, so the explanation travels with the answer.' },
      { name: 'Expense', why: 'An immutable claim: who, what category, how many cents, and whether a receipt is attached.' },
      { name: 'RuleParser', why: 'Turns rule text into the same rule and condition objects that code builds.' },
    ],
    diagram,
    patternsUsed: [
      {
        pattern: 'Specification',
        why: 'Each condition is an object with one yes-or-no method, and `and`, `or` and `not` combine conditions into new ones. Rules reuse the same conditions, and tests can check a condition alone.',
      },
      {
        pattern: 'Interpreter',
        why: 'The parser turns rule text into a tree of condition objects, and the tree interprets itself twice: `test` decides and `describe` explains. A new clause is one more leaf record and one more case in the parser.',
      },
      {
        pattern: 'Composite',
        why: '`And`, `Or` and `Not` hold child conditions of any kind, so a whole condition is one object that the rule can test or describe without looking inside.',
      },
      {
        pattern: 'Strategy',
        why: '`Rule` is the variation point: `ConditionRule` and `CategoryLimitRule` are two ways of deciding, and the engine runs either through the interface.',
      },
    ],
    patternsNotUsed: [
      {
        pattern: 'Chain of Responsibility',
        why: 'Rules are tried in order until one applies, which looks like a chain. But the engine holds the list and does the walking, so no rule needs to know its successor, and priority stays in one place.',
      },
      {
        pattern: 'Visitor',
        why: 'A condition tree has two operations, `test` and `describe`, written into each record. A [[visitor-pattern|Visitor]] would pay off with more operations, such as simplifying or translating conditions.',
      },
      {
        pattern: 'Singleton',
        why: 'An app may run one engine, but each test builds its own with its own rules, and a reload builds a new engine rather than changing the old one.',
      },
    ],
    sequence: evaluateSequence,
    solution,
    solutionNotes: {
      'ruleengine/engine/RuleEngine.java:17': 'One comparator holds the whole policy: highest priority first. The sort runs once, when the engine is built, not on every claim.',
      'ruleengine/engine/RuleEngine.java:31': 'The engine asks each rule through the interface and stops at the first answer; it never learns what kind of rule it holds.',
      'ruleengine/engine/RuleEngine.java:36': 'No rule applied, so the default decides. Outcome builds its own reason, so this line stayed the same when explanations arrived.',
      'ruleengine/engine/RuleEngine.java:48': 'List.sort is stable, so rules of equal priority keep the order they were given in.',
      'ruleengine/parse/RuleParser.java:58': 'Splitting on OR first and AND second gives AND its higher precedence without a full grammar.',
      'ruleengine/parse/RuleParser.java:62': 'The parser builds conditions with the same and and or methods that code uses, so rules from text and rules from code are the same objects.',
      'ruleengine/condition/And.java:24': 'An OR inside an AND is bracketed, so the description reads the way the condition tests.',
      'ruleengine/rule/CategoryLimitRule.java:23': 'Map.copyOf keeps a private copy, so a caller who changes their map later cannot change the limits.',
      'ruleengine/rule/CategoryLimitRule.java:35': "A category without a limit, or an amount within it, is not this rule's business, so the next rule decides.",
    },
    demoOutput: demoOutput(`${ID}-p3`),
    concurrency: `**What would be shared.** Nothing changes after a \`RuleEngine\` is built: its rules are an unmodifiable list sorted once, and every condition, rule and outcome is [[immutable]]. One engine can therefore serve any number of threads with no lock at all, because each \`evaluate\` works only on its own local variables.

**Where a lock would come in.** If finance could reload the rules while claims arrive, the reference to the current engine would be [[shared-mutable-state|shared mutable state]]. Build the new engine first, from the new text, and swap it in with one write to an \`AtomicReference\`, so each claim sees either the whole old rule set or the whole new one, never a mix. The hot-reload extension does exactly that.

**What not to do.** Do not let a reload change the current engine's list in place, even with a lock around the list. A claim halfway through the loop could see some old rules and some new, and every \`evaluate\` would pay for the lock.`,
    edgeCases: [
      'Two rules with the same name: IllegalArgumentException when the engine is built.',
      'Two rules of the same priority both apply: the one listed first decides.',
      'An amount exactly at a limit: amount > limit is false, so the rule does not apply.',
      'A rule line with a bad priority, decision, field or value: RuleFormatException naming the line.',
      'Lowercase and or or in a rule line: refused, since only capitals are keywords.',
      'An expense in a category without a limit: the category limit rule passes it to the next rule.',
      'No rule applies: the default decision, with an explanation that says so.',
    ],
    testsExplained: [
      {
        test: 'the highest-priority rule that applies wins, whatever the list order',
        proves: 'The engine sorts by priority itself, so callers can list rules in any order.',
      },
      {
        test: 'AND binds tighter than OR',
        proves: 'Splitting on OR before AND gives the expected precedence: a AND b OR c is (a and b) or c.',
      },
      {
        test: 'a line that cannot be read is refused, naming its line number',
        proves: 'Errors point finance at the exact line to fix.',
      },
      {
        test: 'the outcome explains which rule fired and why',
        proves: "The explanation is the rule's name plus its condition's own description.",
      },
      {
        test: 'rules read from text explain themselves with their own condition',
        proves: 'describe() turns a parsed tree back into the text it came from.',
      },
      {
        test: 'a new kind of rule runs in the engine without any change to it',
        proves: 'A rule written inside the test runs in the unchanged engine: the Open/Closed promise kept.',
      },
      {
        test: 'condition rules and category limit rules mix in priority order',
        proves: 'Different kinds of rules share one priority order.',
      },
      {
        test: 'RuleEngine depends only on the Rule interface, never on a kind of rule',
        proves: 'An ArchUnit rule keeps the engine closed: it may never name ConditionRule or CategoryLimitRule.',
      },
    ],
    extensions: [
      {
        whatIf: 'What if rules need a new field, such as the employee who made the claim?',
        change:
          'Add one condition record, `EmployeeIs`, a factory in `Conditions`, and one case in the parser\'s switch. The engine, the rule types and every existing condition stay as they are, and the new clause explains itself like the others.',
        before: pickFiles(solution, ['Conditions.java', 'RuleParser.java']),
        after: unitFiles(`${EXT}/ext-employee-field`, { only: ['EmployeeIs.java', 'Conditions.java', 'RuleParser.java'] }),
      },
      {
        whatIf: 'What if finance edits the rules while claims keep arriving?',
        change:
          'Add `RuleBook`, which keeps the current `RuleEngine` in an `AtomicReference`. A reload parses the new text into a whole new engine first and swaps it in with one write, so a bad file leaves the old rules running and every claim sees one complete rule set. Nothing in the engine changes, because it was immutable all along.',
        before: pickFiles(solution, ['Main.java']),
        after: unitFiles(`${EXT}/ext-hot-reload`, { only: ['RuleBook.java', 'Main.java'] }),
      },
    ],
    complexity: [
      { operation: 'build the engine with r rules', time: 'O(r log r) to sort them once', space: 'O(r)' },
      { operation: 'evaluate one claim', time: 'O(r × c) in the worst case, where c is the size of a condition tree', space: 'O(1) beyond the outcome' },
      { operation: 'parse rule text', time: 'O(n) in the length of the text', space: 'O(n)' },
    ],
    mistakes: [
      'Sorting the rules on every evaluate instead of once, in the constructor.',
      'An engine with a switch over kinds of rule, or instanceof checks. Every new kind of rule then edits the engine, which part 3 forbids.',
      'Keeping conditions as lambdas into part 3. A lambda can test but cannot describe itself, so explanations need records.',
      'Splitting on AND before OR, which gives OR the higher precedence and silently changes what the rules mean.',
      'Parse errors without line numbers, so finance has to hunt for the broken rule.',
      'Building explanations inside the engine, so every new kind of rule means editing the engine to explain it.',
    ],
    levelSignals: [
      {
        level: 'entry',
        signals: [
          'Rules decide by priority with a default, and conditions combine with and, or and not.',
          'Bad rule text fails with a clear message.',
        ],
      },
      {
        level: 'mid',
        signals: [
          'The engine depends only on the Rule interface, and the parser builds the same condition objects that code builds.',
          'Explanations come from the conditions themselves.',
        ],
      },
      {
        level: 'senior',
        signals: [
          'Keeps the engine closed across all three parts, and explains why the reason travels in the Outcome rather than in the engine.',
          'Talks through precedence in the format, immutable engines shared across threads, and swapping rule sets in one step.',
        ],
      },
    ],
  },
  followUps: [
    {
      q: 'Many threads evaluate claims with one engine at once. Is that safe?',
      a: 'Yes. The engine and everything in it is immutable once built, and `evaluate` uses only local variables, so threads share it with no lock. Reloading rules is the one change, and the safe way is to build a new engine and swap it in through an `AtomicReference`.',
    },
    {
      q: 'How would you support brackets and NOT in the rule text?',
      a: 'Replace the two splits with a [[recursive-descent-parser|recursive-descent parser]]: an expression is terms joined by OR, a term is factors joined by AND, and a factor is NOT, a bracketed expression or a clause. It builds the same condition records, so nothing else changes.',
    },
    {
      q: 'A reviewer wants every rule that matched, not only the first. What changes?',
      a: 'Add a second method, or a separate auditor class, that collects every present outcome in priority order. The first-match policy stays as it is for decisions.',
    },
    {
      q: 'How would you add a rule that needs history, such as a monthly limit per employee?',
      a: "A new `Rule` implementation that receives a spending history through its constructor and checks the month's total plus this claim. The engine still runs it unchanged; the history is the rule's own dependency.",
    },
    {
      q: 'Why keep the rule format so small?',
      a: 'Every feature of the format is parser code and error messages to maintain. Three fields and two keywords cover the rules finance asked for, and the parser can grow, as the employee-field extension shows.',
    },
    {
      q: 'How do you test rules without the engine?',
      a: 'Conditions and rules are plain objects: build an expense, call `test` or `apply`, and check the result and its description. The engine has its own tests, with rules written inside the tests.',
    },
  ],
  rubric: [
    { area: 'correctness', item: 'Priority order, ties, defaults, parsing with line numbers, and explanations all behave as the parts describe.', weight: 20, lessonId: 'testing-demoing' },
    { area: 'extensibility', item: 'The engine stays unchanged through parts 2 and 3: new kinds of rule implement Rule, and new clauses touch only conditions and the parser.', weight: 20, lessonId: 'ocp' },
    { area: 'patterns', item: 'Conditions are specifications that combine, the parser interprets text into a condition tree, and And and Or hold child conditions.', weight: 15, lessonId: 'specification-interpreter' },
    { area: 'responsibilities', item: 'The engine orders and asks, rules decide, conditions test and describe, and the parser only reads text.', weight: 15, lessonId: 'responsibilities' },
    { area: 'validation', item: 'Repeated names and unreadable rule lines fail fast with named exceptions and line numbers.', weight: 10, lessonId: 'error-handling' },
    { area: 'tests', item: 'Tests use a rule written in the test to prove the engine is closed, and check explanations word for word.', weight: 10, lessonId: 'testing-design' },
    { area: 'time', item: 'Lambdas get part 1 working fast, and records arrive only when part 3 needs descriptions.', weight: 10, lessonId: 'time-pressure' },
  ],
};

export default problem;
