import type { DecisionNode, PatternScenePreset, StandardLesson, UmlDiagram } from '../types';
import { countTouched, unitFile, unitFiles, unitOutput } from '../java';

const U = 'lessons/lesson-7-11-specification-interpreter';

/** The Specification structure: one rule interface, leaf rules, and rules made of rules. */
export const specificationDiagram: UmlDiagram = {
  classes: [
    {
      id: 'spec',
      name: 'Specification',
      kind: 'interface',
      typeParams: 'T',
      x: 24,
      y: 0,
      fields: [],
      methods: [
        { visibility: '+', name: 'isSatisfiedBy', params: 'T', returns: 'boolean', isAbstract: true },
        { visibility: '+', name: 'and', params: 'other', returns: 'Specification<T>' },
        { visibility: '+', name: 'or', params: 'other', returns: 'Specification<T>' },
        { visibility: '+', name: 'not', params: '', returns: 'Specification<T>' },
      ],
    },
    {
      id: 'price',
      name: 'PriceBelow',
      kind: 'record',
      x: 2,
      y: 24,
      fields: [{ visibility: '-', name: 'limitCents', type: 'long', isFinal: true }],
      methods: [],
    },
    {
      id: 'and',
      name: 'And',
      kind: 'record',
      typeParams: 'T',
      x: 28,
      y: 24,
      fields: [
        { visibility: '-', name: 'left', type: 'Specification<T>', isFinal: true },
        { visibility: '-', name: 'right', type: 'Specification<T>', isFinal: true },
      ],
      methods: [],
    },
    {
      id: 'not',
      name: 'Not',
      kind: 'record',
      typeParams: 'T',
      x: 62,
      y: 24,
      fields: [{ visibility: '-', name: 'rule', type: 'Specification<T>', isFinal: true }],
      methods: [],
    },
  ],
  relations: [
    { id: 'r-price', from: 'price', to: 'spec', kind: 'realization' },
    { id: 'r-and', from: 'and', to: 'spec', kind: 'realization' },
    { id: 'r-not', from: 'not', to: 'spec', kind: 'realization' },
  ],
  stages: [
    { caption: 'Specification names one yes-or-no question; PriceBelow is a leaf rule that answers it.', add: ['spec', 'price', 'r-price'], focus: ['spec', 'price'] },
    { caption: 'And and Not are rules made of rules, so every combination is itself a Specification. Or is shaped like And.', add: ['and', 'not', 'r-and', 'r-not'], focus: ['and', 'not'] },
  ],
};

/** The Interpreter roles: the parser builds a tree of expressions that evaluates a bean. */
export const interpreterDiagram: UmlDiagram = {
  classes: [
    {
      id: 'parser',
      name: 'RuleParser',
      kind: 'class',
      x: 2,
      y: 2,
      fields: [],
      methods: [{ visibility: '+', name: 'parse', params: 'String', returns: 'Specification<Bean>', isStatic: true }],
    },
    {
      id: 'spec',
      name: 'Specification',
      kind: 'interface',
      typeParams: 'T',
      x: 52,
      y: 2,
      fields: [],
      methods: [{ visibility: '+', name: 'isSatisfiedBy', params: 'T', returns: 'boolean', isAbstract: true }],
    },
    {
      id: 'bean',
      name: 'Bean',
      kind: 'record',
      x: 2,
      y: 22,
      fields: [
        { visibility: '-', name: 'origin', type: 'String', isFinal: true },
        { visibility: '-', name: 'priceCents', type: 'long', isFinal: true },
        { visibility: '-', name: 'inStock', type: 'boolean', isFinal: true },
      ],
      methods: [],
    },
    {
      id: 'price',
      name: 'PriceBelow',
      kind: 'record',
      x: 40,
      y: 22,
      fields: [{ visibility: '-', name: 'limitCents', type: 'long', isFinal: true }],
      methods: [],
    },
    {
      id: 'and',
      name: 'And',
      kind: 'record',
      typeParams: 'T',
      x: 68,
      y: 22,
      fields: [
        { visibility: '-', name: 'left', type: 'Specification<T>', isFinal: true },
        { visibility: '-', name: 'right', type: 'Specification<T>', isFinal: true },
      ],
      methods: [],
    },
  ],
  relations: [
    { id: 'builds', from: 'parser', to: 'spec', kind: 'dependency', label: 'builds a tree of' },
    { id: 'r-price', from: 'price', to: 'spec', kind: 'realization' },
    { id: 'r-and', from: 'and', to: 'spec', kind: 'realization' },
    { id: 'checks', from: 'price', to: 'bean', kind: 'dependency', label: 'checks' },
  ],
};

/** A parsed rule deciding, bean by bean. */
export const ruleTreeScene: PatternScenePreset = {
  title: 'A parsed rule deciding about two beans',
  nodes: [
    { id: 'bean', label: 'bean : Bean', lines: ['name: Sumatra Night', 'origin: Indonesia', 'price: $15.00'], x: 2, y: 4 },
    { id: 'and', label: 'rule : And', lines: ['answer: ?'], x: 50, y: 4 },
    { id: 'below', label: ': PriceBelow', lines: ['limit: $20.00'], x: 30, y: 22 },
    { id: 'not', label: ': Not', lines: ['answer: ?'], x: 66, y: 22 },
    { id: 'origin', label: ': OriginIs', lines: ['origin: "Kenya"'], x: 66, y: 36 },
    { id: 'text', kind: 'note', label: 'Parsed from: price < 20 AND NOT origin = "Kenya"', x: 2, y: 46 },
  ],
  links: [
    { id: 'to-left', from: 'and', to: 'below' },
    { id: 'to-right', from: 'and', to: 'not' },
    { id: 'to-rule', from: 'not', to: 'origin' },
  ],
  steps: [
    {
      caption: 'RuleParser reads the text once and builds a tree of rule objects: AND at the root, a price rule on the left, NOT wrapping an origin rule on the right. This is the abstract syntax tree.',
      code: 'Specification<Bean> rule = RuleParser.parse(text);',
      add: ['and', 'below', 'not', 'origin', 'to-left', 'to-right', 'to-rule'],
      badges: { and: 'root of the tree' },
    },
    {
      caption: 'Evaluating starts at the root. And asks its left side first, and $15.00 is under the limit, so PriceBelow answers true.',
      code: 'rule.isSatisfiedBy(sumatra);',
      update: { below: { lines: ['limit: $20.00', 'answer: true'] } },
      signals: [
        { path: ['bean', 'and'], label: 'isSatisfiedBy(bean)' },
        { path: ['and', 'below'], wave: 1 },
        { path: ['below', 'and'], back: true, wave: 2 },
      ],
    },
    {
      caption: 'Then And asks its right side. Not passes the bean down, OriginIs answers false because the bean is from Indonesia, and Not flips that to true.',
      code: 'return !rule.isSatisfiedBy(candidate); // in Not',
      update: { origin: { lines: ['origin: "Kenya"', 'answer: false'] }, not: { lines: ['answer: true'] } },
      signals: [
        { path: ['and', 'not'] },
        { path: ['not', 'origin'], wave: 1 },
        { path: ['origin', 'not'], back: true, wave: 2 },
        { path: ['not', 'and'], back: true, wave: 3 },
      ],
      badges: { not: 'flips false to true' },
    },
    {
      caption: 'Both sides are true, so Sumatra Night belongs on the shelf. Each node did one small job, and the answer came back up the tree.',
      code: 'return left.isSatisfiedBy(c) && right.isSatisfiedBy(c);',
      update: { and: { lines: ['answer: true'] } },
      signals: [{ path: ['and', 'bean'], label: 'true', back: true }],
    },
    {
      caption: 'Kenya Peaberry costs $24.00, so the left side answers false. The && stops there: Not and OriginIs are never asked.',
      code: 'rule.isSatisfiedBy(peaberry);',
      update: {
        bean: { lines: ['name: Kenya Peaberry', 'origin: Kenya', 'price: $24.00'] },
        below: { lines: ['limit: $20.00', 'answer: false'] },
        not: { lines: ['answer: ?'] },
        origin: { lines: ['origin: "Kenya"'] },
        and: { lines: ['answer: false'] },
      },
      signals: [
        { path: ['bean', 'and'], label: 'isSatisfiedBy(bean)' },
        { path: ['and', 'below'], wave: 1 },
        { path: ['below', 'and'], back: true, wave: 2 },
      ],
      badges: { not: 'never asked' },
    },
    {
      caption: 'toString walks the same tree to print the rule back as text. Evaluating and printing are two operations over one syntax tree.',
      code: 'System.out.println(rule);',
      signals: [{ path: ['and', 'below'] }, { path: ['and', 'not'] }, { path: ['not', 'origin'], wave: 1 }],
      badges: { and: 'prints the rule as text' },
    },
  ],
};

/** Step 5: the lightest tool that fits. */
const ruleShapeTree: DecisionNode = {
  id: 'source',
  question: 'Where do the rules come from?',
  options: [
    {
      label: 'Text or data',
      next: {
        id: 'interpreter',
        recommendation: 'Interpreter',
        reason: 'Rules typed by staff or loaded from a file must be read at run time. Parse each one once into a tree of rule objects, and let the tree evaluate itself.',
      },
    },
    {
      label: 'Written in code',
      next: {
        id: 'reuse',
        question: 'Are rules reused, named or explained?',
        options: [
          {
            label: 'Yes',
            next: {
              id: 'specification',
              recommendation: 'Specification classes',
              reason: 'Give each rule a class, such as PriceBelow, and combine rules with and, or and not. Each rule can be tested alone and can print itself to explain a decision.',
            },
          },
          {
            label: 'No, one place',
            next: {
              id: 'predicate',
              recommendation: 'A Predicate lambda',
              reason: 'A filter used once, in one place, reads best as a lambda passed to Stream.filter. Promote it to a class when a second place needs it.',
            },
          },
        ],
      },
    },
  ],
};

const EXAMPLE_ORDER = ['Specification.java', 'And.java', 'Or.java', 'Not.java', 'PriceBelow.java', 'OriginIs.java', 'InStock.java', 'Bean.java', 'RuleParser.java', 'Main.java'];
const SNAPSHOT_ORDER = [
  'Bean.java',
  'BeanSearch.java',
  'Specification.java',
  'And.java',
  'Or.java',
  'Not.java',
  'PriceBelow.java',
  'OriginIs.java',
  'InStock.java',
  'Decaf.java',
  'BeanSearchTest.java',
  'ShelvesTest.java',
];

const before = unitFiles(`${U}/before`, { order: SNAPSHOT_ORDER });
const beforeChanged = unitFiles(`${U}/before-changed`, { order: SNAPSHOT_ORDER });
const after = unitFiles(`${U}/after`, { order: SNAPSHOT_ORDER });
const afterChanged = unitFiles(`${U}/after-changed`, { order: SNAPSHOT_ORDER });

export const specificationInterpreterLesson: StandardLesson = {
  id: 'specification-interpreter',
  module: 'm7',
  order: 11,
  number: '7.11',
  title: 'Specification and Interpreter, or business rules as objects',
  idea: 'Specification turns each business rule into a small object that can be combined with and, or and not; Interpreter reads rules written as text into a tree of those same objects.',
  minutes: 14,
  prerequisites: ['lambdas-streams', 'generics', 'composite'],
  outcomes: [
    'Turn filter rules into specification objects and combine them with and, or and not.',
    'Read a tiny rule language into a syntax tree of rule objects that evaluates itself.',
    'Choose between a lambda, Specification classes and an interpreter for a given rule source.',
  ],
  analogy: {
    title: 'Filters in an online shop',
    body: 'An online shop lets you tick "brand is Northside" and "price under $100" and shows only what passes both. Each filter is a small, separate rule, and ticking a box combines it with the others. Nobody at the shop writes a new page for every combination of ticks.',
  },
  pain: {
    story:
      'Daily Grind sells coffee beans online, and the shop page has shelves: Kenyan beans under $20, beans in stock under $20, and so on. `BeanSearch` has a finder method for each shelf, each with its own copy of the conditions. It works, and every shelf shows the right beans.',
    code: unitFiles(`${U}/pain`, { order: ['Bean.java', 'BeanSearch.java', 'Main.java'] }),
    changeRequest: '"Marketing wants new shelves every week, and staff want to type a shelf rule into the admin page themselves."',
    hurts: [
      'Each new shelf is another method in `BeanSearch`, and four simple rules already allow dozens of combinations.',
      'The price check is copied into three methods, so changing how prices compare means finding every copy.',
      'A rule typed by staff cannot become a method at run time, so the admin page has nothing to call.',
    ],
  },
  steps: [
    {
      title: 'Turn each rule into an object',
      md: 'Look at the finder methods again: they ask the same few questions in different combinations. Give each question its own small class with one method, `isSatisfiedBy`. That is a [[specification-pattern|specification]]: a business rule as an object, such as `PriceBelow` or `OriginIs`.',
      diagram: { kind: 'uml', diagram: specificationDiagram, stage: 0, caption: 'One question per class, behind one interface.', title: 'Specification and a leaf rule' },
    },
    {
      title: 'Combine rules with and, or and not',
      md: '`And`, `Or` and `Not` are specifications made of specifications: the [[composite-pattern|Composite pattern]] applied to rules. The interface gives every rule [[default-method|default methods]] that build them, so `new OriginIs("Kenya").and(new InStock())` is a new rule assembled from two old ones. A new shelf is now an expression, not a method.',
      diagram: { kind: 'uml', diagram: specificationDiagram, stage: 1, caption: 'Rules made of rules: any combination is itself a Specification.', title: 'And and Not as composite rules' },
    },
    {
      title: 'Read rules from text',
      md: 'Staff want to type `price < 20 AND NOT origin = "Kenya"`. The [[interpreter-pattern|Interpreter pattern]] gives each part of that small language a class: leaves such as `PriceBelow` are terminal expressions, and `And`, `Or` and `Not` are nonterminal expressions. `RuleParser` reads the text once and builds an [[abstract-syntax-tree|abstract syntax tree]] of those same objects, and the tree does the evaluating.',
      diagram: { kind: 'uml', diagram: interpreterDiagram, caption: 'RuleParser is the client that builds the tree; Specification is the expression; the bean is the context it is evaluated against.', title: 'The Interpreter roles' },
      callout: {
        tone: 'simplification',
        md: 'This grammar has two comparisons, AND, OR and NOT, and no parentheses. Real rule engines use a parser generator such as ANTLR, or an existing expression language, rather than a hand-written parser.',
      },
    },
    {
      title: 'Watch the tree decide',
      md: 'Evaluating a rule is a walk down the tree. Each node does one small job and passes its answer up. When the left side of an AND already says no, `&&` skips the right side entirely.',
      diagram: { kind: 'visualizer', id: 'object-scene', preset: ruleTreeScene, caption: 'The parsed rule evaluates one bean, then another, then prints itself.' },
    },
    {
      title: 'Pick the lightest tool',
      md: 'Not every filter needs classes, and few need a language. Start from where the rules come from, and stop at the first answer that fits.',
      diagram: { kind: 'decision', title: 'Lambda, Specification or Interpreter?', tree: ruleShapeTree, caption: 'Where the rules come from decides how much structure they need.' },
    },
  ],
  example: {
    intro: 'The rule interface and its combinators, three leaf rules, the parser, and a driver that filters one shelf with a rule built in code and another read from text. Turn on line notes for the reasoning behind each line.',
    files: unitFiles(`${U}/example`, { order: EXAMPLE_ORDER }),
    mainClass: 'dailygrind.shop.Main',
    lineNotes: {
      'dailygrind/shop/Specification.java:5': 'One yes-or-no question about a candidate. With a single abstract method, a lambda can be a specification too.',
      'dailygrind/shop/Specification.java:8': 'Combining two rules makes a new rule object; neither original changes. Every rule gets and, or and not for free.',
      'dailygrind/shop/And.java:6': 'And is itself a Specification that holds two others: Composite applied to rules, and a nonterminal expression in Interpreter terms.',
      'dailygrind/shop/And.java:14': '&& stops at the first false, so the right side is never asked when the left already says no.',
      'dailygrind/shop/Not.java:13': 'Not wraps one rule and flips its answer.',
      'dailygrind/shop/PriceBelow.java:4': 'A leaf rule, or terminal expression: it answers on its own. As a record, its limit cannot change.',
      'dailygrind/shop/PriceBelow.java:9': 'Money stays in long cents. Only toString turns it into dollars for people to read.',
      'dailygrind/shop/OriginIs.java:13': 'The comparison ignores capitals, so "kenya" typed into a search box still matches.',
      'dailygrind/shop/RuleParser.java:10': 'The tokenizer: a quoted text, a < or an =, or a word or number. Everything else, such as spaces, is skipped.',
      'dailygrind/shop/RuleParser.java:39': 'One method per grammar rule. OR is handled at the outermost level, so it binds loosest.',
      'dailygrind/shop/RuleParser.java:51': 'AND is handled one level deeper, so a OR b AND c reads as a OR (b AND c).',
      'dailygrind/shop/RuleParser.java:66': 'A comparison becomes a leaf rule object. From here on the text is gone, and only the tree remains.',
      'dailygrind/shop/Main.java:15': 'A rule built in code: two small rules combined.',
      'dailygrind/shop/Main.java:18': 'A rule read from text, as the admin page would send it. It becomes the same kind of tree.',
      'dailygrind/shop/Main.java:24': 'toString walks the tree, so every rule can explain itself.',
    },
    output: unitOutput(`${U}/example`),
  },
  beforeAfter: {
    intro: 'Here are two shelves written both ways, each with its tests: a finder method per shelf, and specifications combined where the shelf is defined. Then the same change request lands on each.',
    changeRequest: '"Add two shelves: decaf beans under $15, and Kenyan beans that are in stock."',
    before,
    beforeChanged,
    after,
    afterChanged,
    filesTouched: { before: countTouched(before, beforeChanged), after: countTouched(after, afterChanged) },
    summary:
      'Before, both shelves edit `BeanSearch` and its test: two more methods, each with another copy of the conditions. After, the decaf shelf adds one small rule, `Decaf`, the Kenyan shelf reuses two rules that already existed, and no existing file changes.',
  },
  exerciseId: 'specification-product-filter',
  visualizerIds: ['object-scene'],
  tryIt:
    'The web shop also sells brewing gear. Give `Specification` working `and`, `or` and `not` methods, write the `PriceBelow` and `BrandIs` rules, and watch the provided `RuleParser` turn `price < 100 AND brand = "Northside"` into a tree of your rule objects. The animation replays a parsed rule deciding bean by bean.',
  whenToUse: {
    useWhen: [
      'Filters or eligibility rules combine in many ways, such as search filters or coupon conditions.',
      'The same rule is needed in several places: filtering, validating, and explaining why something was rejected.',
      'Rules arrive as text or data at run time. That is when Interpreter earns its place.',
    ],
    avoidWhen: [
      'There is one fixed filter in one place. A lambda passed to `Stream.filter` is enough.',
      'Nobody outside the code writes rules. A text language is then a parser to maintain for no gain.',
      'The language would grow beyond a handful of rules. Use a parser generator or an existing expression language.',
    ],
    costs: [
      'One small class per rule, plus the combinators.',
      'With Interpreter, a parser, its error messages and a grammar to keep in step with the rule classes.',
      'A deep tree is harder to debug than one `if`, unless each rule can print itself.',
    ],
    alternatives: [
      '`Predicate` lambdas with `and`, `or` and `negate`, for rules that live only in code.',
      'A query to the database, when the data lives there and the rules can become a `WHERE` clause.',
      'A parser generator or an existing expression language, for anything bigger than a tiny grammar.',
    ],
    comparison: {
      caption: 'What each shape makes cheap, compared on the shop’s shelves.',
      columns: ['Approach', 'A new combination costs', 'A new kind of rule costs', 'Rules from text'],
      rows: [
        ['A finder method per shelf', 'A new method', 'Edits to several methods', 'No'],
        ['Predicate lambdas', 'A new expression in code', 'A new lambda', 'No'],
        ['Specification classes', 'A new expression in code', 'One new class', 'No'],
        ['Specification and Interpreter', 'A new line of text', 'One new class and a grammar rule', 'Yes'],
      ],
    },
  },
  inTheJdk: [
    {
      api: '`java.util.function.Predicate`, with `and`, `or`, `negate` and `Predicate.not`',
      explanation: 'In the Java Development Kit (JDK), `Predicate` is a ready-made specification: one yes-or-no method, `test`, and default methods that combine predicates into new ones. `Collection.removeIf` and `Stream.filter` each take one.',
    },
    {
      api: '`java.util.regex.Pattern`, run by a `Matcher`',
      explanation: '`Pattern.compile` reads a regular expression once and builds a structure of internal node objects; each `Matcher` then interprets those nodes against your text. That is the Interpreter pattern: a small language, parsed into objects that evaluate it.',
    },
  ],
  interview: {
    whenToMention:
      'Bring Specification up when a prompt has filters or eligibility rules that combine: search filters in a library or food delivery app, coupon rules in a shopping cart, expense rules in a rule engine. Bring Interpreter up only when rules arrive as text or data, such as a rule engine that loads rules from a file or a spreadsheet with formulas.',
    sayItLikeThis: [
      'Each filter becomes a small `Specification<Book>`, such as `AuthorIs` or `AvailableNow`, and search takes one combined rule, so new combinations need no new methods.',
      'If rules come from an admin screen as text, I’ll parse each one once into the same rule objects, so the tree is the interpreter.',
      'For a one-off filter in a single place, a `Predicate` lambda is enough. I’d add named classes when rules are reused or need explaining.',
    ],
    followUps: [
      {
        q: 'How is a specification different from a Predicate?',
        a: 'Structurally they match: one yes-or-no method and ways to combine. A specification is a named domain object, such as `PriceBelow`, that can be reused, tested on its own, explained with `toString`, or translated into a database query, while a lambda is anonymous code.',
      },
      {
        q: 'How would you run these rules against a database instead of a list?',
        a: 'Give each specification a second operation that produces a query fragment, such as a `WHERE` condition with parameters, and let `And` and `Or` join their children’s fragments. The Spring Data library offers a `Specification` interface that builds database queries in exactly this way.',
      },
      {
        q: 'When is Interpreter the wrong choice?',
        a: 'When the language grows. Dozens of grammar rules mean dozens of classes and a hand-written parser that is hard to keep correct. Use a parser generator, an existing expression language, or plain configuration with a fixed set of rule types instead.',
      },
    ],
    redFlags: [
      'A finder method for every combination of filters.',
      'The same condition copied as raw code into several classes.',
      'A homemade text language for rules that never come from outside the code.',
    ],
  },
  mistakes: [
    'Writing a finder method for each combination, such as `inStockFromOriginUnder`. With a handful of rules there are far more combinations than methods you want to write.',
    'Writing `a.or(b).and(c)` and expecting AND to bind tighter. Method calls build the tree in the order you write them, so nest the calls to group them.',
    'Inventing a text language when rules only ever live in code. Specification objects alone are enough.',
    'Letting a rule change the object it checks. A specification answers yes or no and has no [[side-effect|side effects]].',
  ],
  quiz: [
    {
      kind: 'predictOutput',
      id: 'spc-q1',
      prompt: 'Both lines combine the same three predicates. What does the program print?',
      snippetId: 'specification-interpreter-grouping',
      distractors: ['true\ntrue', 'false\nfalse', 'true\nfalse'],
      distractorWhy: [
        'The first line builds (cheap OR kenyan) AND inStock. Calls group in the order written, and the bean is out of stock, so it prints false.',
        'The second line builds cheap OR (kenyan AND inStock). The bean is cheap, so OR is true without asking the right side.',
        'It is the other way around: the chained calls give false, and the nested call gives true.',
      ],
      why: '`cheap.or(kenyan).and(inStock)` means (cheap OR kenyan) AND inStock, which is false for a bean out of stock. `cheap.or(kenyan.and(inStock))` means cheap OR (kenyan AND inStock), which is true because the bean is cheap. The tree has the shape you build, whatever precedence you expect.',
    },
    {
      kind: 'single',
      id: 'spc-q2',
      prompt: 'Marketing wants a "decaf under $15" shelf. With specifications in place, what is the smallest correct change?',
      options: [
        { text: 'Add a `Decaf` rule and combine it: `new Decaf().and(new PriceBelow(1_500))`', correct: true, why: 'One new leaf rule, and the shelf itself is just a combination. No existing class changes.' },
        { text: 'Add a `decafUnder` method to `BeanSearch`', correct: false, why: 'That brings back a finder method per shelf, with yet another copy of the price check.' },
        { text: 'Add a decaf flag to every specification', correct: false, why: 'Each rule should ask one question. A decaf flag inside PriceBelow mixes two rules into one.' },
        { text: 'Subclass `PriceBelow` as `DecafPriceBelow`', correct: false, why: 'Inheritance welds two rules together. Combining them with and keeps each one reusable.' },
      ],
    },
    {
      kind: 'single',
      id: 'spc-q3',
      prompt: 'In the Interpreter pattern, which class in this lesson is a nonterminal expression?',
      options: [
        { text: '`And`, because it holds two other expressions and combines their answers', correct: true, why: 'Nonterminal expressions are the inner nodes of the syntax tree, built from other expressions.' },
        { text: '`PriceBelow`', correct: false, why: 'It answers on its own without holding other expressions, so it is a terminal expression, a leaf.' },
        { text: '`RuleParser`', correct: false, why: 'The parser builds the tree. It is the client that creates expressions, not an expression itself.' },
        { text: '`Bean`', correct: false, why: 'The bean is the context: the input every expression is evaluated against.' },
      ],
    },
    {
      kind: 'multi',
      id: 'spc-q4',
      prompt: 'Which JDK classes play these patterns?',
      options: [
        { text: '`Predicate`, with `and`, `or` and `negate`, plays Specification', correct: true, why: 'It has one yes-or-no method plus default methods that combine predicates into new ones.' },
        { text: '`java.util.regex.Pattern`, run by a `Matcher`, plays Interpreter', correct: true, why: 'compile parses the regular expression into node objects, and the matcher interprets them against the input.' },
        { text: '`Comparator` plays Interpreter', correct: false, why: 'A comparator is a swappable ordering rule, which is Strategy. It parses no language.' },
        { text: '`StringBuilder` plays Specification', correct: false, why: 'It assembles text step by step and answers no yes-or-no question.' },
      ],
    },
    {
      kind: 'spotLines',
      id: 'spc-q5',
      prompt: 'The price rule should live in one place. Click every line that repeats the price check.',
      file: unitFile(`${U}/pain`, 'BeanSearch.java'),
      answerLines: [18, 23, 30],
      why: {
        18: 'The first copy: in stock and under the limit, written inline.',
        23: 'The second copy, mixed into the origin check.',
        30: 'A third copy, in a method that exists for one combination only.',
      },
    },
  ],
  takeaways: [
    'A specification is a business rule as an object with one yes-or-no method, so rules can be named, tested and reused.',
    'and, or and not combine small rules into bigger ones, so a new filter is a combination, not a new method.',
    'Interpreter reads text into a tree of those same rule objects; use it only when rules really arrive as text or data.',
  ],
  deeper: [
    {
      title: 'Specification and Predicate',
      blocks: [
        {
          kind: 'prose',
          md: '`java.util.function.Predicate` is the JDK’s built-in specification: `test` plays `isSatisfiedBy`, and `and`, `or`, `negate` and the static `Predicate.not` combine predicates. Named specification classes add what a lambda lacks: a name from the domain, a `toString` that explains the rule, and room for a second operation, such as turning the rule into a database query.',
        },
      ],
    },
    {
      title: 'parentheses and precedence',
      blocks: [
        {
          kind: 'prose',
          md: 'The parser makes AND bind tighter than OR by giving each level its own method: `anyOf` handles OR and calls `allOf`, which handles AND and calls `single`. Supporting parentheses is one more case in `single`: on "(", read a whole `anyOf`, then expect ")". Rules built in code have no precedence at all, because `a.or(b).and(c)` groups exactly as written.',
        },
      ],
    },
    {
      title: 'thread safety',
      blocks: [
        {
          kind: 'prose',
          md: 'Every rule here is an [[immutable]] record, so a rule tree is [[thread-safe]] and can be shared by every request. `RuleParser` keeps a position while it reads, so one parser must never be shared; that is why `parse` creates a fresh parser on each call. Parse a rule once, then reuse the tree as often as you like.',
        },
      ],
    },
    {
      title: 'modern Java and the classic form',
      blocks: [
        {
          kind: 'prose',
          md: 'The rules are [[record|records]], from Java 16, and `toList()` on a stream arrived in Java 16 too. Before that, each rule was a final class with a private final field and a constructor, and streams ended with `collect(Collectors.toList())`. Before Java 8 there were no default methods, so `and`, `or` and `not` lived in an abstract base class, often called `CompositeSpecification`.',
        },
      ],
    },
  ],
  flashcards: [
    { front: 'What is a specification?', back: 'A business rule as an object with one yes-or-no method, isSatisfiedBy, that can be combined with and, or and not.' },
    { front: 'What problem does Specification solve?', back: 'Filter or eligibility rules that combine in many ways. Without it you write a method per combination.' },
    { front: 'What does the Interpreter pattern do?', back: 'It represents each rule of a small language as a class, so a sentence becomes a tree of objects that evaluates itself.' },
    { front: 'Terminal versus nonterminal expression?', back: 'A terminal expression is a leaf, such as PriceBelow. A nonterminal expression holds other expressions, such as And or Not.' },
    { front: 'What does a.or(b).and(c) build?', back: '(a OR b) AND c. Method calls build the tree in the order written; AND does not bind tighter.' },
    { front: 'Name a Specification and an Interpreter in the JDK.', back: 'Predicate, with and, or and negate. And java.util.regex.Pattern, which parses a regular expression into nodes that a Matcher runs.' },
  ],
  glossaryTerms: [
    'specification-pattern',
    'interpreter-pattern',
    'abstract-syntax-tree',
    'composite-pattern',
    'predicate',
    'default-method',
    'functional-interface',
    'lambda',
    'record',
    'generics',
    'immutable',
    'thread-safe',
    'side-effect',
    'open-closed-principle',
    'stream',
  ],
  related: ['composite', 'strategy', 'visitor', 'lambdas-streams', 'ocp', 'choosing-patterns'],
};

export default specificationInterpreterLesson;
