import type { DecisionNode, PatternScenePreset, StandardLesson, UmlDiagram } from '../types';
import { countTouched, unitFiles, unitOutput } from '../java';

const U = 'lessons/lesson-7-10-visitor';

/** The Visitor structure: menu components accept a MenuVisitor; each operation implements it. */
export const visitorDiagram: UmlDiagram = {
  classes: [
    {
      id: 'component',
      name: 'MenuComponent',
      kind: 'interface',
      x: 2,
      y: 2,
      fields: [],
      methods: [{ visibility: '+', name: 'accept', params: 'MenuVisitor<R>', returns: 'R', isAbstract: true }],
    },
    {
      id: 'item',
      name: 'MenuItem',
      kind: 'record',
      x: 2,
      y: 22,
      fields: [
        { visibility: '-', name: 'name', type: 'String', isFinal: true },
        { visibility: '-', name: 'priceCents', type: 'long', isFinal: true },
        { visibility: '-', name: 'calories', type: 'int', isFinal: true },
      ],
      methods: [],
    },
    {
      id: 'section',
      name: 'MenuSection',
      kind: 'record',
      x: 28,
      y: 22,
      fields: [
        { visibility: '-', name: 'name', type: 'String', isFinal: true },
        { visibility: '-', name: 'children', type: 'List<MenuComponent>', isFinal: true },
      ],
      methods: [],
    },
    {
      id: 'visitor',
      name: 'MenuVisitor',
      kind: 'interface',
      typeParams: 'R',
      x: 58,
      y: 2,
      fields: [],
      methods: [
        { visibility: '+', name: 'visit', params: 'MenuItem', returns: 'R', isAbstract: true },
        { visibility: '+', name: 'visit', params: 'MenuSection', returns: 'R', isAbstract: true },
      ],
    },
    {
      id: 'counter',
      name: 'ItemCounter',
      kind: 'class',
      x: 68,
      y: 22,
      fields: [],
      methods: [
        { visibility: '+', name: 'visit', params: 'MenuItem', returns: 'Integer' },
        { visibility: '+', name: 'visit', params: 'MenuSection', returns: 'Integer' },
      ],
    },
  ],
  relations: [
    { id: 'r-item', from: 'item', to: 'component', kind: 'realization' },
    { id: 'r-section', from: 'section', to: 'component', kind: 'realization' },
    { id: 'accepts', from: 'component', to: 'visitor', kind: 'dependency', label: 'accept(visitor)' },
    { id: 'r-counter', from: 'counter', to: 'visitor', kind: 'realization' },
  ],
  stages: [
    {
      caption: 'MenuComponent, the element, needs one method: accept a visitor. MenuItem and MenuSection are the concrete elements.',
      add: ['component', 'item', 'section', 'r-item', 'r-section'],
      focus: ['component'],
    },
    {
      caption: 'MenuVisitor, the visitor, has one visit method per element type. ItemCounter is one concrete operation.',
      add: ['visitor', 'counter', 'accepts', 'r-counter'],
      focus: ['visitor', 'counter'],
    },
  ],
};

/** accept() reaches the element, then the element calls the matching visit method. */
export const visitorDispatchScene: PatternScenePreset = {
  title: 'Counting the drinks section with a visitor',
  nodes: [
    { id: 'main', label: 'main : Main', lines: ['count: ?'], x: 36, y: 2 },
    { id: 'tree', kind: 'frame', label: 'menu tree', x: 2, y: 11, w: 30, h: 37 },
    { id: 'drinks', label: 'drinks : MenuSection', lines: ['children: 2'], x: 4, y: 18 },
    { id: 'latte', label: 'latte : MenuItem', x: 8, y: 30 },
    { id: 'tea', label: 'tea : MenuItem', x: 8, y: 40 },
    { id: 'visitor', kind: 'frame', label: 'counter : ItemCounter', x: 52, y: 11, w: 34, h: 27 },
    { id: 'visitSection', kind: 'item', label: 'visit(MenuSection)', lines: ['adds the children'], x: 56, y: 18 },
    { id: 'visitItem', kind: 'item', label: 'visit(MenuItem)', lines: ['returns 1'], x: 56, y: 29 },
    { id: 'note', kind: 'note', label: 'accept() picks the element; visit() picks the operation.', x: 52, y: 41 },
  ],
  links: [
    { id: 'holds', from: 'main', to: 'drinks' },
    { id: 'to-latte', from: 'drinks', to: 'latte' },
    { id: 'to-tea', from: 'drinks', to: 'tea' },
  ],
  steps: [
    {
      caption: 'Main knows drinks only as a MenuComponent, so it cannot pick a visit method itself. It calls accept and passes the visitor in.',
      code: 'int count = drinks.accept(counter);',
      signals: [{ path: ['main', 'drinks'], label: 'accept(counter)' }],
      badges: { drinks: '1st dispatch: MenuSection' },
    },
    {
      caption: 'Inside MenuSection.accept, this is a MenuSection, so the call picks visit(MenuSection). The visitor’s class decides whose code runs: that is the second dispatch.',
      code: 'return visitor.visit(this); // in MenuSection',
      signals: [{ path: ['drinks', 'visitSection'], label: 'visit(this)' }],
      badges: { visitSection: '2nd dispatch: ItemCounter' },
      focus: ['visitSection'],
    },
    {
      caption: 'visit(MenuSection) walks the children. For each child it calls accept again and passes itself along.',
      code: 'count += child.accept(this);',
      signals: [{ path: ['visitSection', 'latte'], label: 'accept(this)' }],
    },
    {
      caption: 'This time accept runs in MenuItem, so the call lands on visit(MenuItem), which answers 1.',
      code: 'return visitor.visit(this); // in MenuItem',
      signals: [
        { path: ['latte', 'visitItem'], label: 'visit(this)' },
        { path: ['visitItem', 'visitSection'], label: '1', back: true, wave: 1 },
      ],
      focus: ['visitItem'],
    },
    {
      caption: 'The tea goes the same way: accept, then visit(MenuItem), then 1 back to the section.',
      code: 'count += child.accept(this); // the tea',
      signals: [
        { path: ['visitSection', 'tea'], label: 'accept(this)' },
        { path: ['tea', 'visitItem'], label: 'visit(this)', wave: 1 },
        { path: ['visitItem', 'visitSection'], label: '1', back: true, wave: 2 },
      ],
    },
    {
      caption: 'visit(MenuSection) adds up its children’s answers and returns 2, which accept hands back to Main.',
      code: 'return count; // 2',
      update: { main: { lines: ['count: 2'] } },
      signals: [
        { path: ['visitSection', 'drinks'], label: '2', back: true },
        { path: ['drinks', 'main'], label: '2', back: true, wave: 1 },
      ],
    },
    {
      caption: 'Pass a MenuBoard instead. Neither accept method changed, yet the second dispatch now runs MenuBoard’s code, so a new operation never touches the menu classes.',
      code: 'String board = drinks.accept(new MenuBoard());',
      update: {
        visitor: { label: 'board : MenuBoard' },
        visitSection: { lines: ['indents the children'] },
        visitItem: { lines: ['returns a line'] },
        main: { lines: ['board: "DRINKS..."'] },
      },
      signals: [
        { path: ['main', 'drinks'], label: 'accept(board)' },
        { path: ['drinks', 'visitSection'], label: 'visit(this)', wave: 1 },
      ],
      badges: { visitSection: 'now runs MenuBoard code' },
    },
  ],
};

/** Step 4: what Visitor makes cheap and what it makes expensive. */
const visitorOrSwitchTree: DecisionNode = {
  id: 'grows',
  question: 'What grows faster: types or operations?',
  options: [
    {
      label: 'New types',
      next: {
        id: 'methods',
        recommendation: 'Methods on the classes',
        reason: 'Give each class its own version of every operation, so a new type is one new class. With Visitor, every new type would edit the visitor interface and every visitor.',
      },
    },
    {
      label: 'New operations',
      next: {
        id: 'java21',
        question: 'Can you use Java 21 and seal the types?',
        options: [
          {
            label: 'Yes',
            next: {
              id: 'switch',
              recommendation: 'Sealed type and switch',
              reason: 'Seal the element interface and write each operation as a switch with type patterns. The compiler checks that every type is covered, and no accept methods are needed.',
            },
          },
          {
            label: 'No',
            next: {
              id: 'visitor',
              recommendation: 'Visitor',
              reason: 'Each operation is a visitor class, the elements only accept, and the compiler still forces every visitor to handle every type. It also works for types you cannot seal, such as a library’s.',
            },
          },
        ],
      },
    },
    {
      label: 'Neither',
      next: {
        id: 'simple',
        recommendation: 'Keep it simple',
        reason: 'Two or three operations fit as plain methods on the classes. Reach for a visitor when the operations start to pile up.',
      },
    },
  ],
};

const EXAMPLE_ORDER = ['MenuComponent.java', 'MenuItem.java', 'MenuSection.java', 'MenuVisitor.java', 'ItemCounter.java', 'MenuBoard.java', 'Main.java'];
const SNAPSHOT_ORDER = [
  'MenuComponent.java',
  'MenuItem.java',
  'MenuSection.java',
  'MenuVisitor.java',
  'ItemCounter.java',
  'CalorieTotal.java',
  'MenuTest.java',
  'ItemCounterTest.java',
  'CalorieTotalTest.java',
];

const before = unitFiles(`${U}/before`, { order: SNAPSHOT_ORDER });
const beforeChanged = unitFiles(`${U}/before-changed`, { order: SNAPSHOT_ORDER });
const after = unitFiles(`${U}/after`, { order: SNAPSHOT_ORDER });
const afterChanged = unitFiles(`${U}/after-changed`, { order: SNAPSHOT_ORDER });

export const visitorLesson: StandardLesson = {
  id: 'visitor',
  module: 'm7',
  order: 10,
  number: '7.10',
  title: 'Visitor, or adding operations without touching the classes',
  idea: 'Visitor moves each operation over a fixed set of types into its own class, with one visit method per type, so a new operation is a new class instead of an edit to every type.',
  minutes: 13,
  prerequisites: ['inheritance-polymorphism', 'generics', 'composite'],
  outcomes: [
    'Move an operation over a fixed set of types into a visitor with one visit method per type.',
    'Explain double dispatch: why accept is needed and which call picks what.',
    'Choose between Visitor, plain methods and a sealed switch from what changes more often.',
  ],
  analogy: {
    title: 'A tax inspector on her rounds',
    body: 'A tax inspector visits a bakery, a garage and a bookshop. Each business opens its door and says what it is, and the inspector applies the rules for that kind of business. When a new rule arrives, the city trains its inspectors; the businesses change nothing.',
  },
  pain: {
    story:
      "Daily Grind's menu is a tree: sections such as Drinks hold items or smaller sections. The tree itself rarely changes, but the reports do. The menu board and the item count each live in `MenuComponent`, `MenuItem` and `MenuSection`, so every class holds a slice of every report. It works, and the board prints fine.",
    code: unitFiles(`${U}/pain`, { order: ['MenuComponent.java', 'MenuItem.java', 'MenuSection.java', 'Main.java'] }),
    changeRequest: '"The nutrition team wants a calorie total for any section, and the shop wants a price list next."',
    hurts: [
      'A calorie total edits `MenuComponent`, `MenuItem` and `MenuSection`, and the price list will edit all three again.',
      'The menu classes mix printing, counting and nutrition, so they change for reasons that have nothing to do with being a menu.',
      'Reading how the board prints means opening every class, because each one holds a piece of it.',
    ],
  },
  steps: [
    {
      title: 'Pull the operations out of the menu classes',
      md: 'The menu’s shape is settled: there are items, and there are sections that hold items or smaller sections. What keeps growing is the list of things the café wants to do with the menu. The [[visitor-pattern|Visitor pattern]] moves each of those operations into a class of its own and leaves every menu class with a single method, `accept`.',
      diagram: { kind: 'uml', diagram: visitorDiagram, stage: 0, caption: 'The elements keep their data and gain one method: accept.', title: 'The menu components as elements' },
    },
    {
      title: 'Give each operation a visit method per type',
      md: '`MenuVisitor<R>` has one `visit` method for each element type, and the [[type-parameter|type parameter]] `R` is the operation’s result: `Integer` for `ItemCounter`, `String` for a menu board. A new operation is a new class that implements both methods. The compiler checks that it handles every kind of component.',
      diagram: { kind: 'uml', diagram: visitorDiagram, stage: 1, caption: 'Each operation is a class that implements MenuVisitor.', title: 'MenuVisitor and one concrete visitor' },
    },
    {
      title: 'Two calls, two choices',
      md: 'Java picks an [[overload]] at compile time from the [[static-type|static type]] of the argument, so `counter.visit(component)` does not compile when `component` is just a `MenuComponent`. Instead, the visitor asks the element: `accept` runs in the element’s own class, where `this` has an exact type, and calls the matching `visit`. That is [[double-dispatch|double dispatch]]: the first call picks the element type, the second picks the operation.',
      diagram: { kind: 'visualizer', id: 'visitor-dispatch', preset: visitorDispatchScene, caption: 'accept() reaches the element, then the element calls the matching visit method.' },
      callout: {
        tone: 'intuition',
        md: 'Here the visitor walks the tree itself: `visit(MenuSection)` calls `accept` on each child and combines the answers. That keeps the walk inside the operation, which can then choose its own order.',
      },
    },
    {
      title: 'Know what Visitor makes expensive',
      md: 'Visitor makes new operations cheap and new element types expensive: a new type adds a `visit` method to the interface and to every visitor. That is the [[expression-problem|expression problem]] again, seen from the other side. Pick by the change you expect; in Java 21, a [[sealed-type|sealed type]] with a `switch` gives the same safety with less ceremony.',
      diagram: { kind: 'decision', title: 'Visitor, plain methods or a sealed switch?', tree: visitorOrSwitchTree, caption: 'Answer from the change you expect most often.' },
    },
  ],
  example: {
    intro: 'The element interface and its two records, the visitor interface, two operations (a count and a printed board), and a driver. Turn on line notes for the reasoning behind each line.',
    files: unitFiles(`${U}/example`, { order: EXAMPLE_ORDER }),
    mainClass: 'dailygrind.menu.Main',
    lineNotes: {
      'dailygrind/menu/MenuComponent.java:5': 'The only method the menu classes need for any number of operations. The type parameter R lets each visitor choose its own result type.',
      'dailygrind/menu/MenuItem.java:16': 'This code runs only for a MenuItem, so the first dispatch is done. Here `this` has the static type MenuItem, so the compiler picks visit(MenuItem).',
      'dailygrind/menu/MenuSection.java:15': 'The same line as in MenuItem, but here `this` is a MenuSection, so the compiler picks the other overload.',
      'dailygrind/menu/MenuVisitor.java:5': 'One visit method per element type. A new element type would add a method here and break every visitor until it handles the new type.',
      'dailygrind/menu/ItemCounter.java:4': 'The operation lives in its own class. Counting items never touches MenuItem or MenuSection.',
      'dailygrind/menu/ItemCounter.java:14': 'The visitor walks the children itself, calling accept again so each child picks its own visit method.',
      'dailygrind/menu/MenuBoard.java:4': 'A second operation is a second class. Its result type is String, chosen through the type parameter.',
      'dailygrind/menu/MenuBoard.java:19': 'String.indent adds two spaces to every line of the child’s board, so deeper sections indent further.',
      'dailygrind/menu/Main.java:13': 'Main sees the menu only as a MenuComponent. It never asks what kind of component it holds.',
      'dailygrind/menu/Main.java:16': 'The same tree with a different visitor gives a different operation.',
    },
    output: unitOutput(`${U}/example`),
  },
  beforeAfter: {
    intro: 'Here is the item count written both ways, each with its tests: as a method on every menu class, and as a visitor. Then the same change request lands on each.',
    changeRequest: '"Add a calorie total for any part of the menu."',
    before,
    beforeChanged,
    after,
    afterChanged,
    filesTouched: { before: countTouched(before, beforeChanged), after: countTouched(after, afterChanged) },
    summary:
      'Before, the calorie total edits `MenuComponent`, `MenuItem`, `MenuSection` and the test, the files every report shares. After, it adds `CalorieTotal` and its own test, and edits no existing file.',
  },
  exerciseId: 'visitor-price-allergens',
  visualizerIds: ['visitor-dispatch'],
  tryIt:
    'The café’s menu tree is finished, and `ItemCounter` shows how a visitor looks. Write two more operations as visitors: `PriceTotal`, which adds up every price, and `AllergenReport`, which lists every allergen once. The menu classes must stay exactly as they are, and a design check rejects any `instanceof`; the animation replays both dispatches.',
  whenToUse: {
    useWhen: [
      'The set of element types is stable, but new operations over them keep arriving.',
      'Operations need different code for each type, such as reports over a file system or a formula’s syntax tree.',
      'You want each operation in one place, instead of spread across every element class.',
    ],
    avoidWhen: [
      'New element types arrive often. Each one edits the visitor interface and every visitor.',
      'There are only one or two operations. Plain methods on the classes are easier to read.',
      'You use Java 21 and own the types. A [[sealed-type|sealed interface]] with a `switch` gives the same checks without `accept`.',
    ],
    costs: [
      'An `accept` method in every element and a `visit` method per type in every visitor.',
      'Visitors often need the elements’ data, so the elements must expose it, which weakens [[encapsulation]].',
      'Double dispatch is harder to follow than a plain method call.',
    ],
    alternatives: [
      'Plain methods on each class, when types grow faster than operations.',
      'A switch over a sealed type with type patterns, in Java 21.',
      'An iterator, when the operation is the same for every element and only the walk matters.',
    ],
    comparison: {
      caption: 'What each shape makes cheap, and what it makes costly.',
      columns: ['Shape', 'A new operation costs', 'A new type costs', 'Missing case caught by'],
      rows: [
        ['Methods on every class', 'An edit in every class', 'One new class', 'The compiler'],
        ['Visitor', 'One new visitor class', 'An edit in every visitor', 'The compiler'],
        ['instanceof chain', 'One new method', 'An edit in every chain', 'Nobody'],
        ['Sealed type with switch (Java 21)', 'One new switch', 'An edit in every switch', 'The compiler'],
      ],
    },
  },
  inTheJdk: [
    {
      api: '`java.nio.file.FileVisitor`, passed to `Files.walkFileTree`',
      explanation: 'In the Java Development Kit (JDK), `Files.walkFileTree` walks a directory tree and calls your visitor with a different method for each kind of node: `preVisitDirectory` and `postVisitDirectory` for folders, `visitFile` for files. `SimpleFileVisitor` supplies defaults, so you override only what your operation needs.',
    },
    {
      api: '`javax.lang.model.element.ElementVisitor`',
      explanation: 'The annotation processing application programming interface (API) models source code as elements. Each `Element` has `accept(ElementVisitor<R, P>, P)`, and the visitor has `visitType`, `visitExecutable`, `visitVariable` and more: the classic shape, with a result type `R` like this lesson’s `MenuVisitor<R>`.',
    },
  ],
  interview: {
    whenToMention:
      'Bring Visitor up when a prompt has a stable tree of types and a growing list of operations over it: a file system with size and search reports, a formula’s expression tree with evaluate and print, or a document with several export formats. Name the trade-off at the same time, because interviewers often ask what happens when a new type arrives.',
    sayItLikeThis: [
      'The node types are fixed, but the reports keep coming, so each report will be a `MenuVisitor`, and the menu classes only get an `accept` method.',
      '`accept` does the first dispatch on the node type and `visit` does the second on the operation, so no `instanceof` chain is needed.',
      'If node types were the thing that grows, I’d skip Visitor and put the methods on the classes. On Java 21 I’d also consider a sealed interface with a switch.',
    ],
    followUps: [
      {
        q: 'What happens when you add a new element type?',
        a: 'Every visitor must change: the interface gains a `visit` method, and each visitor implements it, or the code does not compile. That is the price of cheap operations, and why Visitor fits only a stable set of types.',
      },
      {
        q: 'Why not use instanceof instead of accept?',
        a: 'An `instanceof` chain compiles even when a case is missing, so a new type falls through silently. With Visitor, the compiler forces every visitor to handle every type. In Java 21, a switch over a sealed type gives the same check without `accept`.',
      },
      {
        q: 'Who should walk the tree, the elements or the visitor?',
        a: 'Either works. If `MenuSection.accept` visits its children, every operation gets the same order for free. If the visitor walks, as here, each operation can choose its order, skip branches or combine the children’s results, which is why returning visitors usually walk the tree themselves.',
      },
    ],
    redFlags: [
      'Using Visitor on a set of types that keeps growing.',
      'An `instanceof` chain inside a visitor, which undoes the point of `accept`.',
      'Visitors that keep results in mutable fields and get shared across threads.',
    ],
  },
  mistakes: [
    'Choosing Visitor when new element types arrive often. Every new type edits the interface and every visitor; put the methods on the classes instead.',
    'Calling `visitor.visit(component)` directly with a `MenuComponent`. The compiler picks overloads by static type, so call `component.accept(visitor)` and let the element choose.',
    'Writing `instanceof` checks inside a visitor. The second dispatch already knows the type.',
    'Keeping a visitor’s running total in a mutable field. Return the result instead, so one visitor object can be reused and shared.',
  ],
  quiz: [
    {
      kind: 'predictOutput',
      id: 'vis-q1',
      prompt: '`Printer` has an overload for `Item` and one for `Latte`. What does the program print?',
      snippetId: 'visitor-overloads',
      distractors: ['a latte\na latte\na latte', 'some item\nsome item\na latte', 'some item\na latte\nsome item'],
      distractorWhy: [
        'Overloads are chosen at compile time from the static type. `item` is declared as `Item`, so the first call picks print(Item).',
        'Inside `Latte.accept`, `this` has the static type `Latte`, so the compiler picks print(Latte). That is the trick accept relies on.',
        'The last call passes a variable declared as `Latte`, so the compiler picks print(Latte).',
      ],
      why: 'The first call sees only the static type `Item` and picks print(Item). Going through `accept` lets the object’s own class make the call, where `this` is a `Latte`. The last call passes a `Latte` variable directly.',
    },
    {
      kind: 'single',
      id: 'vis-q2',
      prompt: 'The café adds a new kind of menu component, `Combo`. With Visitor in place, what has to change?',
      options: [
        { text: '`MenuVisitor` gains `visit(Combo)`, and every existing visitor must implement it', correct: true, why: 'New element types are the expensive direction for Visitor. The compiler lists every visitor that still lacks the method.' },
        { text: 'Only a new `Combo` class; the visitors handle it automatically', correct: false, why: 'A visitor has one method per type it knows. Combo needs its own visit method, or its accept has nothing to call.' },
        { text: 'Only `ItemCounter`, because it counts items', correct: false, why: 'Every visitor, not just one, must say how to handle a Combo, since each has a visit method for every element type.' },
        { text: '`MenuItem` and `MenuSection` must each gain a method for `Combo`', correct: false, why: 'Elements do not know about each other. The change lands on the visitor side.' },
      ],
    },
    {
      kind: 'single',
      id: 'vis-q3',
      prompt: 'Why does Visitor need `accept` at all? Why not call `visitor.visit(component)`?',
      options: [
        { text: 'Java picks overloads from the static type at compile time, and `component` is only known as a `MenuComponent`', correct: true, why: 'There is no visit(MenuComponent), so the call does not compile. accept lets the element’s own class make the call with an exact type.' },
        { text: '`accept` makes the call faster', correct: false, why: 'Speed is not the reason; the reason is how Java chooses overloads.' },
        { text: 'The visit methods are private, so only elements can call them', correct: false, why: 'They are public interface methods. Any code can call them with a concrete element.' },
        { text: '`accept` copies the element so the visitor cannot change it', correct: false, why: 'accept passes `this`, the same object. No copy is made.' },
      ],
    },
    {
      kind: 'multi',
      id: 'vis-q4',
      prompt: 'Which of these are real Visitor examples in the Java Development Kit?',
      options: [
        { text: 'A `FileVisitor` passed to `Files.walkFileTree`', correct: true, why: 'The walker calls a different method for folders and files, and your visitor holds the operation.' },
        { text: '`ElementVisitor` in `javax.lang.model.element`', correct: true, why: 'Each element accepts the visitor and calls back visitType, visitExecutable or another method for its kind.' },
        { text: 'The `Iterator` returned by `List.iterator()`', correct: false, why: 'An iterator walks the elements one by one but has no per-type methods; the caller does the work.' },
        { text: 'A `Comparator` passed to `List.sort`', correct: false, why: 'That is Strategy: one swappable rule, not one method per element type.' },
      ],
    },
    {
      kind: 'single',
      id: 'vis-q5',
      prompt: 'A file system has files, folders and links. New reports arrive every sprint; new node types almost never. Which design fits best?',
      options: [
        { text: 'Visitor: one class per report, with a visit method per node type', correct: true, why: 'Operations grow and types are stable, which is exactly the trade Visitor makes.' },
        { text: 'A new method for every report on each node class', correct: false, why: 'Each new report would then edit every node class, the cost Visitor avoids.' },
        { text: 'An `instanceof` chain in each report class', correct: false, why: 'It works until a node type is missed, and the compiler never warns about the gap.' },
        { text: 'Strategy, with one report strategy injected into each node', correct: false, why: 'A strategy is one rule for one context. It does not give each node type its own handling.' },
      ],
    },
  ],
  takeaways: [
    'Visitor moves operations over a fixed set of types into their own classes, one visit method per type.',
    'accept and visit together give double dispatch: the element picks the method, and the visitor supplies the operation.',
    'Visitor makes new operations cheap and new types expensive, so use it only when the types are stable.',
  ],
  deeper: [
    {
      title: 'who walks the tree',
      blocks: [
        {
          kind: 'prose',
          md: 'In this lesson each visitor walks the children itself, inside `visit(MenuSection)`. The other choice is for `MenuSection.accept` to visit its children after calling `visitor.visit(this)`, so every operation gets the same order for free. Returning visitors such as `ItemCounter` usually walk the tree themselves, because combining the children’s answers is part of the operation.',
        },
      ],
    },
    {
      title: 'thread safety',
      blocks: [
        {
          kind: 'prose',
          md: 'A visitor that returns its result and has no mutable fields is [[stateless]], and so [[thread-safe]]: one `ItemCounter` can serve every thread. A classic visitor that adds to a running total in a field is not, so create one per use. The menu records are [[immutable]], so many visitors can walk the same tree at once.',
        },
      ],
    },
    {
      title: 'modern Java: sealed types and pattern matching',
      blocks: [
        {
          kind: 'callout',
          tone: 'javaNote',
          md: '**This section needs Java 21.** Pattern matching for switch is standard from Java 21; code built with `--release 17` cannot use it.',
        },
        {
          kind: 'prose',
          md: 'With a [[sealed-type|sealed interface]], the compiler knows every element type, so an operation can be a plain `switch` with a [[type-pattern|type pattern]] per case. If a case is missing, the switch stops compiling, which is the same safety Visitor gives, with no `accept` and no visitor classes. Visitor still earns its place when you cannot seal the types, such as a library’s, or when operations need to be passed around as objects.',
        },
        {
          kind: 'code',
          files: unitFiles(`${U}/deeper-switch-java21`),
          runnable: false,
          output: unitOutput(`${U}/deeper-switch-java21`),
          caption: 'Two operations as exhaustive switches over a sealed menu tree. Compiled with Java 21.',
        },
      ],
    },
    {
      title: 'the classic form',
      blocks: [
        {
          kind: 'prose',
          md: 'Before generics, visitors returned `void` and kept their result in a field, read after the walk through a getter such as `getTotal()`. You will still meet that form in older code and interviews. The menu classes here are [[record|records]], from Java 16; older code writes final classes with private final fields and accessor methods.',
        },
        {
          kind: 'callout',
          tone: 'simplification',
          md: 'This menu has two element types to keep the example short. Visitor pays off with more types and more operations, such as a file system or a syntax tree with a dozen node kinds.',
        },
      ],
    },
  ],
  flashcards: [
    { front: 'What problem does the Visitor pattern solve?', back: 'Adding many operations to a fixed set of types without editing those types each time. Each operation becomes a visitor class.' },
    { front: 'What is double dispatch?', back: 'Choosing the code from the runtime types of two objects. In Visitor, accept dispatches on the element, then visit dispatches on the visitor.' },
    { front: 'Why can’t you call visitor.visit(component) directly?', back: 'Java chooses overloads from the static type at compile time, and there is no visit method for the general MenuComponent type.' },
    { front: 'What does Visitor make expensive?', back: 'Adding a new element type: the visitor interface and every visitor must change.' },
    { front: 'When does a sealed type with a switch replace Visitor?', back: 'In Java 21, when you own the type hierarchy. The switch checks that every case is covered, with no accept methods.' },
    { front: 'Name a Visitor in the JDK.', back: 'FileVisitor with Files.walkFileTree, and ElementVisitor in the annotation processing API.' },
  ],
  glossaryTerms: [
    'visitor-pattern',
    'double-dispatch',
    'overload',
    'static-type',
    'runtime-type',
    'dynamic-dispatch',
    'type-parameter',
    'generics',
    'record',
    'expression-problem',
    'sealed-type',
    'type-pattern',
    'exhaustiveness',
    'encapsulation',
    'stateless',
    'thread-safe',
    'immutable',
    'abstract-syntax-tree',
  ],
  related: ['composite', 'iterator', 'sealed-pattern-matching', 'replace-conditionals', 'specification-interpreter', 'choosing-patterns'],
};

export default visitorLesson;
