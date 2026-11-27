import type { PatternScenePreset, StandardLesson, UmlDiagram } from '../types';
import { countTouched, unitFile, unitFiles, unitOutput } from '../java';

const U = 'lessons/lesson-6-5-composite';

/** The Composite structure: Box is a CateringItem and holds CateringItems; Product is a leaf. */
export const compositeDiagram: UmlDiagram = {
  classes: [
    {
      id: 'leaf',
      name: 'Product',
      kind: 'record',
      x: 2,
      y: 2,
      fields: [
        { visibility: '-', name: 'name', type: 'String', isFinal: true },
        { visibility: '-', name: 'priceCents', type: 'long', isFinal: true },
      ],
      methods: [{ visibility: '+', name: 'itemCount', params: '', returns: 'int' }],
    },
    {
      id: 'component',
      name: 'CateringItem',
      kind: 'interface',
      x: 30,
      y: 2,
      fields: [],
      methods: [
        { visibility: '+', name: 'name', params: '', returns: 'String', isAbstract: true },
        { visibility: '+', name: 'priceCents', params: '', returns: 'long', isAbstract: true },
        { visibility: '+', name: 'itemCount', params: '', returns: 'int', isAbstract: true },
      ],
    },
    {
      id: 'box',
      name: 'Box',
      kind: 'class',
      x: 44,
      y: 28,
      fields: [
        { visibility: '-', name: 'name', type: 'String', isFinal: true },
        { visibility: '-', name: 'items', type: 'List<CateringItem>', isFinal: true },
      ],
      methods: [
        { visibility: '+', name: 'priceCents', params: '', returns: 'long' },
        { visibility: '+', name: 'itemCount', params: '', returns: 'int' },
      ],
    },
    {
      id: 'order',
      name: 'CateringOrder',
      kind: 'class',
      x: 2,
      y: 28,
      fields: [{ visibility: '-', name: 'items', type: 'List<CateringItem>', isFinal: true }],
      methods: [{ visibility: '+', name: 'totalCents', params: '', returns: 'long' }],
    },
  ],
  relations: [
    { id: 'r-leaf', from: 'leaf', to: 'component', kind: 'realization' },
    { id: 'r-box', from: 'box', to: 'component', kind: 'realization' },
    {
      id: 'holds',
      from: 'box',
      to: 'component',
      kind: 'aggregation',
      label: 'items',
      toMultiplicity: '*',
      fromSide: 'top',
      toSide: 'right',
      field: 'items',
    },
    { id: 'r-order', from: 'order', to: 'component', kind: 'association', navigable: true, label: 'items', toMultiplicity: '*', fromSide: 'top', toSide: 'bottom' },
  ],
  stages: [
    { caption: 'CateringItem is the question set every part of an order answers. Product is a leaf.', add: ['component', 'leaf', 'r-leaf'], focus: ['component'] },
    {
      caption: 'Box is a CateringItem that holds CateringItems, so boxes can hold boxes. CateringOrder knows only the interface.',
      add: ['box', 'r-box', 'holds', 'order', 'r-order'],
      focus: ['box', 'holds'],
    },
  ],
};

/** Step 4: the transparent variant puts child management on the shared interface. */
const transparentDiagram: UmlDiagram = {
  classes: [
    {
      id: 'component',
      name: 'CateringItem',
      kind: 'interface',
      x: 24,
      y: 2,
      fields: [],
      methods: [
        { visibility: '+', name: 'priceCents', params: '', returns: 'long', isAbstract: true },
        { visibility: '+', name: 'add', params: 'item: CateringItem', returns: '', isAbstract: true },
        { visibility: '+', name: 'children', params: '', returns: 'List<CateringItem>', isAbstract: true },
      ],
    },
    {
      id: 'leaf',
      name: 'Product',
      kind: 'record',
      x: 4,
      y: 28,
      fields: [],
      methods: [
        { visibility: '+', name: 'priceCents', params: '', returns: 'long' },
        { visibility: '+', name: 'add', params: 'item: CateringItem', returns: '' },
        { visibility: '+', name: 'children', params: '', returns: 'List<CateringItem>' },
      ],
    },
    {
      id: 'box',
      name: 'Box',
      kind: 'class',
      x: 46,
      y: 28,
      fields: [],
      methods: [
        { visibility: '+', name: 'priceCents', params: '', returns: 'long' },
        { visibility: '+', name: 'add', params: 'item: CateringItem', returns: '' },
        { visibility: '+', name: 'children', params: '', returns: 'List<CateringItem>' },
      ],
    },
  ],
  relations: [
    { id: 't-leaf', from: 'leaf', to: 'component', kind: 'realization' },
    { id: 't-box', from: 'box', to: 'component', kind: 'realization' },
  ],
};

/** The composite-recursion animation: one priceCents() call walks a box that holds a box. */
export const compositeScene: PatternScenePreset = {
  title: 'One call through a box of boxes',
  nodes: [
    { id: 'main', label: 'main : Main', x: 2, y: 2 },
    { id: 'meeting', label: 'meeting : Box', lines: ['total: ?'], x: 40, y: 2 },
    { id: 'latte', label: 'latte : Product', lines: ['450 cents'], x: 4, y: 18 },
    { id: 'mocha', label: 'mocha : Product', lines: ['480 cents'], x: 28, y: 18 },
    { id: 'pastries', label: 'pastries : Box', lines: ['total: ?'], x: 56, y: 18 },
    { id: 'croissant', label: 'croissant : Product', lines: ['325 cents'], x: 44, y: 34 },
    { id: 'muffin', label: 'muffin : Product', lines: ['300 cents'], x: 72, y: 34 },
  ],
  links: [
    { id: 'ref-meeting', from: 'main', to: 'meeting', label: 'meeting' },
    { id: 'm-latte', from: 'meeting', to: 'latte' },
    { id: 'm-mocha', from: 'meeting', to: 'mocha' },
    { id: 'm-pastries', from: 'meeting', to: 'pastries' },
    { id: 'p-croissant', from: 'pastries', to: 'croissant' },
    { id: 'p-muffin', from: 'pastries', to: 'muffin' },
  ],
  steps: [
    {
      caption: 'Main asks the meeting box for its price. It holds a CateringItem and does not know there is a box inside the box.',
      code: 'meeting.priceCents()',
      signals: [{ path: ['main', 'meeting'], label: 'priceCents()' }],
      focus: ['meeting'],
    },
    {
      caption: 'A box answers by asking each of its items the same question. The latte and the mocha are leaves, so they answer at once.',
      code: 'total += item.priceCents();',
      signals: [
        { path: ['meeting', 'latte'], label: 'priceCents()' },
        { path: ['meeting', 'mocha'] },
        { path: ['latte', 'meeting'], label: '450', back: true, wave: 1 },
        { path: ['mocha', 'meeting'], label: '480', back: true, wave: 1 },
      ],
      focus: ['latte', 'mocha'],
    },
    {
      caption: 'The third item is a box too, so the same method runs again, one level down. That is the recursion: one method, called on smaller and smaller parts.',
      code: 'total += item.priceCents(); // item is the pastry tray',
      signals: [
        { path: ['meeting', 'pastries'], label: 'priceCents()' },
        { path: ['pastries', 'croissant'], wave: 1 },
        { path: ['pastries', 'muffin'], wave: 1 },
      ],
      focus: ['pastries'],
    },
    {
      caption: 'The croissant and the muffin answer, and the tray adds them up to 625.',
      code: 'return total;',
      signals: [
        { path: ['croissant', 'pastries'], label: '325', back: true },
        { path: ['muffin', 'pastries'], label: '300', back: true },
      ],
      update: { pastries: { lines: ['total: 625'] } },
      badges: { pastries: '325 + 300 = 625' },
    },
    {
      caption: 'The tray hands back its total just as a product hands back its price. The meeting box cannot tell the difference.',
      code: 'total += item.priceCents(); // 625 from the tray',
      signals: [{ path: ['pastries', 'meeting'], label: '625', back: true }],
      focus: ['meeting'],
    },
    {
      caption: 'The meeting box adds its three answers and returns 1555. One call covered the whole tree, however deep it goes.',
      code: 'return total;',
      signals: [{ path: ['meeting', 'main'], label: '1555', back: true }],
      update: { meeting: { lines: ['total: 1555'] } },
      badges: { meeting: '450 + 480 + 625 = 1555' },
    },
  ],
};

const EXAMPLE_ORDER = ['CateringItem.java', 'Product.java', 'Box.java', 'Main.java'];
const PAIN_ORDER = ['CateringOrder.java', 'Box.java', 'Product.java', 'Main.java'];
const SNAPSHOT_ORDER = ['CateringItem.java', 'Product.java', 'Box.java', 'CateringOrder.java', 'CateringOrderTest.java', 'ConferencePackTest.java'];

const before = unitFiles(`${U}/before`, { order: SNAPSHOT_ORDER });
const beforeChanged = unitFiles(`${U}/before-changed`, { order: SNAPSHOT_ORDER });
const after = unitFiles(`${U}/after`, { order: SNAPSHOT_ORDER });
const afterChanged = unitFiles(`${U}/after-changed`, { order: SNAPSHOT_ORDER });

export const compositeLesson: StandardLesson = {
  id: 'composite',
  module: 'm6',
  order: 5,
  number: '6.5',
  title: 'Composite, or treating one thing and a group the same way',
  idea: 'Composite gives single objects and groups of them one interface, so code can ask a whole tree the same question it asks one item, and each group answers by asking its children.',
  minutes: 12,
  prerequisites: ['abstract-vs-interface', 'inheritance-polymorphism', 'collections'],
  outcomes: [
    'Spot a part-whole hierarchy in requirements, such as boxes inside boxes or folders inside folders.',
    'Implement a leaf and a composite in Java so totals recurse through a tree of any depth.',
    'Choose between the transparent and safe variants, and explain the trade-off in an interview.',
  ],
  analogy: {
    title: 'Folders inside folders',
    body: 'On your computer, a folder can hold files and other folders, and those folders can hold more of both. Ask for the size of a folder and you get one number, however deep it goes.\n\nYou never ask "is this a file or a folder?" before asking its size. The folder simply asks everything inside it and adds up the answers. Composite builds objects that work the same way.',
  },
  pain: {
    story:
      "Daily Grind's catering orders hold products on their own, such as two lattes, and boxes of products, such as a pastry tray. `CateringOrder` keeps them in two lists, and every method walks both: one loop for the products, and a loop inside a loop for the boxes. It works, and today's orders total correctly. But a box can only hold products, because that is all the code knows how to walk.",
    code: unitFiles(`${U}/pain`, { order: PAIN_ORDER }),
    changeRequest: '"Corporate clients want boxes inside boxes: a conference pack that holds three meeting boxes."',
    hurts: [
      'A box of boxes needs a second list in `Box`, a new constructor parameter, and new loops in every method that walks an order.',
      'Each level of nesting is another loop, so the code only works to a fixed depth. A box four levels deep would need yet more loops.',
      '`CateringOrder` treats products and boxes differently, so every new method has to remember both lists.',
    ],
  },
  steps: [
    {
      title: 'One question for single items and groups',
      md: 'Catering orders form a [[part-whole-hierarchy|part-whole hierarchy]]: boxes hold products, and could hold boxes. Start with what the till asks of every part, whatever its size: its name, its price and how many products it holds. Put those questions in one [[interface]], `CateringItem`, and make `Product` implement it as a [[leaf]], an item with nothing inside.',
      diagram: { kind: 'uml', diagram: compositeDiagram, stage: 0, caption: 'CateringItem is the question set; Product answers it on its own.', title: 'CateringItem and its leaf' },
    },
    {
      title: 'A group is an item that holds items',
      md: '`Box` implements `CateringItem` too, and holds a list of `CateringItem`s. Because a box is an item, a box can hold boxes, to any depth. This is the [[composite-pattern|Composite pattern]]: groups and single objects share one interface, so callers such as `CateringOrder` never ask which one they hold.',
      diagram: {
        kind: 'uml',
        diagram: compositeDiagram,
        stage: 1,
        caption: 'The roles: CateringItem plays the component, Product the leaf, Box the composite, and CateringOrder the client.',
        title: 'The full Composite structure',
      },
      callout: {
        tone: 'intuition',
        md: 'The whole trick is the type of the list inside `Box`. Make it `List<Product>` and boxes can never nest; make it `List<CateringItem>` and they nest for free.',
      },
    },
    {
      title: 'Watch one call walk the tree',
      md: 'Ask the meeting box for its price and it asks each item in turn. The products answer at once; the pastry tray runs the same method one level down and adds up its own items. The answers flow back up, and the caller gets one number for the whole tree.',
      diagram: { kind: 'visualizer', id: 'composite-recursion', preset: compositeScene, caption: 'Step through one priceCents() call: down through every child, then the totals back up.' },
    },
    {
      title: 'Where do add and remove belong?',
      md: 'Composite has one real design choice. Put `add` and `children()` on the shared interface, the transparent variant, and every node looks the same, but a `Product` can only refuse to add, usually with an [[unsupported-operation-exception|UnsupportedOperationException]]. Keep them on `Box`, the safe variant, and only the code that builds boxes needs the concrete type; passing the children to the constructor, as this lesson does, is the safe variant at its simplest.',
      diagram: {
        kind: 'uml',
        diagram: transparentDiagram,
        caption: 'The transparent variant: add and children live on the interface, so Product must implement add, and can only refuse.',
        title: 'The transparent variant of Composite',
      },
      callout: {
        tone: 'mistake',
        md: 'A leaf that throws from a method it was forced to inherit weakens the [[liskov-substitution-principle|Liskov Substitution Principle]]: code written against the interface can no longer trust every implementation. That is the price of transparency.',
      },
    },
  ],
  example: {
    intro: 'Four files: the interface, the leaf, the composite and a driver. `Main` builds a meeting box that holds a pastry tray, then asks a product and two boxes the same two questions in one loop. Turn on line notes for the reasoning behind each choice.',
    files: unitFiles(`${U}/example`, { order: EXAMPLE_ORDER }),
    mainClass: 'dailygrind.catering.Main',
    lineNotes: {
      'dailygrind/catering/CateringItem.java:4': 'The questions products and boxes both answer. Callers hold this type and never ask which kind they have.',
      'dailygrind/catering/Product.java:6': "A leaf. The record's accessors name() and priceCents() already satisfy the interface.",
      'dailygrind/catering/Product.java:16': 'A product counts as one. Leaves are where the recursion stops.',
      'dailygrind/catering/Box.java:7': 'A Box is a CateringItem, so it can go anywhere an item can, including inside another Box.',
      'dailygrind/catering/Box.java:9': 'The children are typed as the interface, not as Product. That one choice is what lets boxes nest.',
      'dailygrind/catering/Box.java:13': 'A defensive copy: the box cannot change after it is built, and it can never end up containing itself.',
      'dailygrind/catering/Box.java:25': 'Ask each child the same question. A product answers at once; a box runs this same loop one level down.',
      'dailygrind/catering/Box.java:34': "Add up the children's counts, not the number of children, so a tray of two products counts as two.",
      'dailygrind/catering/Main.java:14': 'A box holding a box. Nothing in Box had to change to allow it.',
      'dailygrind/catering/Main.java:16': 'A product and two boxes in one list, asked the same questions in one loop.',
    },
    output: unitOutput(`${U}/example`),
  },
  beforeAfter: {
    intro: 'Here is the catering order written both ways, each with its tests: separate lists for products and boxes, and one list of `CateringItem`s. Then the conference pack arrives.',
    changeRequest: '"Corporate clients want boxes inside boxes: a conference pack that holds three meeting boxes."',
    before,
    beforeChanged,
    after,
    afterChanged,
    filesTouched: { before: countTouched(before, beforeChanged), after: countTouched(after, afterChanged) },
    summary:
      'Before, nesting edits `Box.java`, `CateringOrder.java` and their test, because each level needs its own list and loop. After, boxes already nest: the change adds `ConferencePackTest.java` and edits no existing file.',
  },
  exerciseId: 'composite-menu-totals',
  visualizerIds: ['composite-recursion'],
  tryIt:
    "Daily Grind's menu has categories, such as Drinks and Pastries, that hold items and smaller categories. Create `MenuItem` and `MenuCategory` so any entry can report its item count, the price of one of everything, and an indented outline, to any depth. Design checks confirm that a category holds `MenuEntry` values and never checks which kind it has.",
  whenToUse: {
    useWhen: [
      'The data is a tree: groups that hold items and other groups, to any depth.',
      'Callers should ask a single item and a whole group the same questions, such as a price or a count.',
      'New kinds of items, or deeper nesting, keep arriving, and the code that walks the tree should not change.',
    ],
    avoidWhen: [
      'The structure is flat and will stay flat, such as the lines of one order. A list and a loop are clearer.',
      'Leaves and groups need very different operations, so a shared interface would be mostly refusals.',
      'The data is a general graph with shared parts and cycles; a tree walk would count things twice or never finish.',
    ],
    costs: [
      'A shared interface is general: it is hard to restrict which children a group may hold.',
      'Recursion is harder to follow than a loop, and an accidental cycle means a stack overflow.',
      'Totals are recomputed on every call unless you cache them, and then keeping the cache correct is your problem.',
    ],
    alternatives: [
      'A flat list with a group name on each line, when nesting never goes past one level.',
      'A sealed interface of records and a recursive `switch` in Java 21, when the node types are fixed.',
      'The Visitor pattern, when new operations keep arriving over a fixed set of node types.',
    ],
    comparison: {
      caption: 'Three ways to hold catering orders, compared on the next change.',
      columns: ['Design', 'A box inside a box', 'A new kind of item', 'Code that totals an order'],
      rows: [
        ['A list per kind', 'Another list and another loop', 'Another list, in every class', 'One loop per list, per level'],
        ['Composite', 'Already works', 'One new class', 'One loop over the items'],
        ['A flat list with box names', 'Not possible', 'Usually only data', 'One loop, but no nesting'],
      ],
    },
  },
  inTheJdk: [
    {
      api: '`java.awt.Container`',
      explanation: 'A `Container` is a `Component` that holds other `Component`s, including other containers. Laying out and painting a container works through its children, so a panel full of buttons can sit anywhere a single button can.',
    },
    {
      api: '`org.w3c.dom.Node`',
      explanation: 'In the Extensible Markup Language (XML) document model that ships with the JDK, the document, its elements and their text are all `Node`s. `getChildNodes()` is on the shared interface, and a text node returns an empty list: the transparent variant.',
    },
    {
      api: '`java.io.File.listFiles()`',
      explanation: "One `File` type stands for both files and folders. `listFiles()` returns a folder's children and `null` for a plain file, which shows why the transparent variant needs care.",
    },
  ],
  interview: {
    whenToMention:
      'Bring up Composite whenever the requirements describe a tree: files and folders, menus and submenus, boxes inside boxes, an organization chart, or rules built from smaller rules. The giveaway is one question you must ask both a single thing and a group, such as "what does this cost?" or "how big is this?"',
    sayItLikeThis: [
      "A box can hold products or other boxes, so I'll make `Product` and `Box` both implement `CateringItem`. A box's price is the sum of its items' prices, which works at any depth.",
      'Nothing that totals an order checks types: it calls `priceCents()` and each item answers for itself.',
      "I'll pass the children into the box's constructor, so leaves never need an `add` method that can only throw.",
    ],
    followUps: [
      {
        q: 'Where do you put add and remove: on the interface or on the composite?',
        a: 'On the interface is the transparent choice: every node looks the same, but leaves must refuse with an exception, which weakens Liskov substitution. On the composite is the safe choice: only code that builds trees needs the concrete type. I default to the safe choice, with children passed to the constructor.',
      },
      {
        q: 'How do you stop a box from containing itself?',
        a: 'An immutable box built from items that already exist cannot form a cycle, because the box does not exist yet when its children are chosen. With a mutable `add`, check that the new child does not already contain the box, or a walk will recurse until the stack overflows.',
      },
      {
        q: 'What if the tree is very large or very deep?',
        a: 'Recursion uses one stack frame per level, so depth is the limit, not size, and menus or catering boxes are never deep enough to matter. For huge trees, walk with an explicit stack, or cache each group\'s total and clear it when a child changes.',
      },
    ],
    redFlags: [
      '`instanceof` checks that tell leaves from groups in code that walks the tree.',
      'One loop per level of nesting, which fixes the maximum depth.',
      'Leaves forced to implement `add` and `remove` that can only throw.',
      'A group that hands out its mutable child list, so callers change it behind its back.',
    ],
  },
  mistakes: [
    "Counting direct children instead of leaves. A box's item count is the sum of its children's counts, not `items.size()`.",
    'Checking `instanceof Box` while walking the tree. Ask every child the same question and let it answer.',
    'Typing the children as the leaf class, such as `List<Product>`, so a box can never hold a box.',
    "Storing the caller's list without copying it, so later changes to that list change the box.",
    'Putting `add` on the shared interface and making leaves throw, when only the code that builds trees needs it.',
  ],
  quiz: [
    {
      kind: 'predictOutput',
      id: 'cmp-q1',
      prompt: '`menu` holds the `drinks` group twice and `latte` once more. What does the program print?',
      snippetId: 'composite-count',
      distractors: ['2\n3\n0', '2\n2\n0', '2\n5\n1'],
      distractorWhy: [
        '`count()` adds up what each child reports, not how many children there are. Each drinks group reports 2 and the latte 1, so the menu reports 5.',
        'Nothing removes duplicates. The same group added twice is asked twice, and the latte counts in every place it appears.',
        'An empty group has no entries to ask, so its loop adds nothing and it returns 0. Only items count as 1.',
      ],
      why: 'A group asks every entry and adds up the answers. `drinks` is 1 + 1 = 2, `menu` is 2 + 2 + 1 = 5, and an empty group asks nobody, so it returns 0.',
    },
    {
      kind: 'single',
      id: 'cmp-q2',
      prompt: 'Which requirement is a sign you need Composite?',
      options: [
        {
          text: 'A box can hold products and other boxes, and the till needs the price of any of them',
          correct: true,
          why: 'Single items and groups answer the same question, to any depth: a part-whole hierarchy.',
        },
        { text: 'Each product needs its own discount rule, chosen at checkout', correct: false, why: 'A rule chosen per case is the Strategy pattern.' },
        { text: 'The kitchen screen must update whenever an order changes', correct: false, why: 'Telling listeners about a change is the Observer pattern.' },
        {
          text: "A supplier's price-list class uses different method names from ours",
          correct: false,
          why: 'Converting one interface into another is the Adapter pattern.',
        },
      ],
    },
    {
      kind: 'multi',
      id: 'cmp-q3',
      prompt: "Which statements are true of this lesson's design?",
      options: [
        { text: 'A `Box` can hold other boxes, to any depth.', correct: true, why: 'Its children are `CateringItem`s, and a box is one.' },
        { text: 'Code that totals an order never asks whether an item is a box.', correct: true, why: 'It calls `priceCents()` on each item and lets the item answer.' },
        {
          text: '`Product` has to implement an `add` method.',
          correct: false,
          why: "Only the transparent variant puts `add` on the interface. Here the children go into the box's constructor.",
        },
        {
          text: 'The deepest box decides how many loops the code needs.',
          correct: false,
          why: 'One loop in `Box` handles every level, because each nested box runs the same loop.',
        },
      ],
    },
    {
      kind: 'spotLines',
      id: 'cmp-q4',
      prompt: "This `Box` compiles and works for today's orders, but three lines will cause trouble. Click them.",
      file: unitFile(`${U}/quiz-spot`, 'Box.java'),
      answerLines: [13, 25, 36],
      why: {
        13: "It keeps the caller's list instead of a copy, so adding to that list later quietly changes the box, and the box could even end up inside itself.",
        25: 'Checking the type of each item is the switch Composite removes. A new kind of item, such as a gift card, matches neither branch and silently adds 0, while `total += item.priceCents()` handles every kind.',
        36: "It counts direct children, so a pastry tray of two products counts as one item. It should add up each child's `itemCount()`.",
      },
    },
    {
      kind: 'single',
      id: 'cmp-q5',
      prompt: 'Your team puts `add(CateringItem)` on the `CateringItem` interface so code can add to any item. What must `Product` do?',
      options: [
        {
          text: 'Refuse, usually by throwing `UnsupportedOperationException`, because a product cannot hold anything',
          correct: true,
          why: 'That is the cost of the transparent variant: leaves must refuse operations that only make sense for groups.',
        },
        {
          text: 'Keep the added items in a hidden list',
          correct: false,
          why: 'Then a product would quietly hold items it never prices or counts, hiding bugs instead of reporting them.',
        },
        { text: 'Ignore the call and return', correct: false, why: 'Silently doing nothing hides the mistake from whoever made the call.' },
        { text: 'Turn itself into a box', correct: false, why: 'An object cannot change its class. Keeping `add` on `Box` alone avoids the question.' },
      ],
    },
  ],
  takeaways: [
    'Composite gives single objects and groups one interface, so callers can treat a whole tree like one object.',
    'A group answers by asking each child the same question and combining the answers, which recurses to any depth.',
    'Type the children as the interface, never the leaf, and keep `add` on the group unless every node truly needs it.',
  ],
  deeper: [
    {
      title: 'cycles, depth and cached totals',
      blocks: [
        {
          kind: 'prose',
          md: 'A box built from items that already exist can never contain itself, which is one more reason to pass children to the constructor. With a mutable `add`, check that the new child does not already contain the box, or a walk will recurse until the stack overflows. Deep trees cost one stack frame per level, so depth, not size, is the limit; very large trees can cache each total and clear it when a child changes.',
        },
      ],
    },
    {
      title: 'thread safety',
      blocks: [
        {
          kind: 'prose',
          md: 'An [[immutable]] composite, built bottom-up from final fields and `List.copyOf`, is [[thread-safe]] and can be shared by every till. A mutable one needs a lock around every `add` and every walk, because a walk running during an `add` could miss a child or fail with a `ConcurrentModificationException`.',
        },
      ],
    },
    {
      title: 'modern Java: sealed types and pattern matching',
      blocks: [
        { kind: 'callout', tone: 'javaNote', md: '**The switch described here needs Java 21.** Sealed interfaces arrived in Java 17, and pattern matching for `switch` became standard in Java 21.' },
        {
          kind: 'prose',
          md: 'Declare `sealed interface CateringItem permits Product, Box` and the compiler knows every kind of node, making it a [[sealed-type|sealed type]]. Java 21 can then walk the tree with a `switch` over the two records instead of a method on each class, which suits trees whose node types are fixed while new operations keep arriving. The [[visitor-pattern|Visitor pattern]] solves the same problem in older Java.',
        },
      ],
    },
    {
      title: 'the classic form of records',
      blocks: [
        {
          kind: 'prose',
          md: "`Product` and the exercise's `MenuItem` are [[record|records]], a Java 16 feature. On older Java each would be a final class with private final fields, a constructor that checks them, accessors, and `equals`, `hashCode` and `toString`.",
        },
        {
          kind: 'callout',
          tone: 'simplification',
          md: 'Real catering prices include box discounts and delivery fees. Here a box costs exactly the sum of what it holds, so the recursion stays in focus.',
        },
      ],
    },
  ],
  flashcards: [
    { front: 'What does the Composite pattern do?', back: 'It gives single objects and groups one interface, so code can treat a whole tree like one object.' },
    { front: 'What is a leaf?', back: 'An element with no children, such as a product in a box or a file in a folder.' },
    { front: 'How does a composite answer priceCents()?', back: 'It asks each child the same question and adds up the answers; any box inside does the same, recursively.' },
    { front: 'Transparent versus safe Composite?', back: 'Transparent: add and remove on the shared interface, and leaves must refuse. Safe: only the composite has them.' },
    { front: 'Name a Composite in the Java Development Kit (JDK).', back: 'java.awt.Container, a Component that holds Components, or org.w3c.dom.Node.' },
    { front: 'Composite versus Decorator?', back: 'Both use a shared interface, but a composite holds many children and combines them, while a decorator holds one and adds to it.' },
    { front: 'What is the red flag when walking a tree?', back: 'instanceof checks to tell leaves from groups, or one loop per level of nesting.' },
  ],
  glossaryTerms: [
    'composite-pattern',
    'leaf',
    'part-whole-hierarchy',
    'interface',
    'record',
    'aggregation',
    'realization',
    'association',
    'polymorphism',
    'immutable',
    'defensive-copy',
    'unsupported-operation-exception',
    'liskov-substitution-principle',
    'sealed-type',
    'visitor-pattern',
    'decorator-pattern',
    'thread-safe',
    'design-pattern',
  ],
  related: ['decorator', 'visitor', 'iterator', 'specification-interpreter', 'inheritance-polymorphism', 'lsp'],
};

export default compositeLesson;
