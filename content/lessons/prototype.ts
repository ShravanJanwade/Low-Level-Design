import type { MemValue, ObjectMemoryPreset, SequenceSpec, StandardLesson, UmlDiagram } from '../types';
import { countTouched, unitFile, unitFiles, unitOutput } from '../java';

const U = 'lessons/lesson-5-6-prototype';

const ref = (to: string): MemValue => ({ kind: 'ref', to });
const order = (id: string, title: string, headcount: number, list: string) => ({
  id,
  type: 'CateringOrder',
  fields: [
    { name: 'title', text: `"${title}"` },
    { name: 'headcount', text: String(headcount) },
    { name: 'lines', text: `→ ${list}` },
  ],
});
const list = (id: string, first: string, second: string) => ({ id, type: 'ArrayList', fields: [{ name: 'data', text: `[→ ${first}, → ${second}]` }] });
const line = (id: string, item: string, quantity: number) => ({
  id,
  type: 'CateringLine',
  fields: [
    { name: 'item', text: `"${item}"` },
    { name: 'quantity', text: String(quantity) },
  ],
});

const PACKAGE_HEAP = [order('#1', 'Team breakfast', 10, '#2'), list('#2', '#3', '#4'), line('#3', 'croissants', 10), line('#4', 'coffees', 10)];

/** Step 1: the pain's copy makes a new order and a new list, but shares the lines. */
export const shallowCopyPreset: ObjectMemoryPreset = {
  title: 'A shallow copy shares the lines',
  code: [
    'CateringOrder pkg = new CateringOrder("Team breakfast", 10, lines);',
    'CateringOrder copy = new CateringOrder(',
    '        pkg.title(), pkg.headcount(), pkg.lines());',
    'copy.line("croissants").setQuantity(30);',
  ],
  steps: [
    {
      line: 0,
      stack: [{ name: 'pkg', type: 'CateringOrder', value: ref('#1') }],
      heap: PACKAGE_HEAP,
      caption: 'The package: one order, its list, and two CateringLine objects.',
    },
    {
      line: 1,
      stack: [
        { name: 'pkg', type: 'CateringOrder', value: ref('#1') },
        { name: 'copy', type: 'CateringOrder', value: ref('#5') },
      ],
      heap: [...PACKAGE_HEAP, order('#5', 'Team breakfast', 10, '#6'), list('#6', '#3', '#4')],
      compare: { left: 'pkg', right: 'copy', op: '==', result: false },
      caption: 'The constructor makes a new order and copies the list into a new ArrayList. The new list still points at lines #3 and #4, the very same objects.',
    },
    {
      line: 3,
      stack: [
        { name: 'pkg', type: 'CateringOrder', value: ref('#1') },
        { name: 'copy', type: 'CateringOrder', value: ref('#5') },
      ],
      heap: [order('#1', 'Team breakfast', 10, '#2'), list('#2', '#3', '#4'), line('#3', 'croissants', 30), line('#4', 'coffees', 10), order('#5', 'Team breakfast', 10, '#6'), list('#6', '#3', '#4')],
      caption: "Changing the copy's croissants changes line #3, which the package's list holds too. The package now says 30.",
    },
  ],
};

/** Step 2: the copy constructor copies every mutable part. */
export const deepCopyPreset: ObjectMemoryPreset = {
  title: 'A deep copy owns its lines',
  code: [
    'CateringOrder pkg = new CateringOrder("Team breakfast", 10, lines);',
    'CateringOrder copy = new CateringOrder(pkg);',
    'copy.line("croissants").setQuantity(30);',
  ],
  steps: [
    {
      line: 0,
      stack: [{ name: 'pkg', type: 'CateringOrder', value: ref('#1') }],
      heap: PACKAGE_HEAP,
      caption: 'The same package as before.',
    },
    {
      line: 1,
      stack: [
        { name: 'pkg', type: 'CateringOrder', value: ref('#1') },
        { name: 'copy', type: 'CateringOrder', value: ref('#5') },
      ],
      heap: [...PACKAGE_HEAP, order('#5', 'Team breakfast', 10, '#6'), list('#6', '#7', '#8'), line('#7', 'croissants', 10), line('#8', 'coffees', 10)],
      caption: 'The copy constructor makes a new order, a new list and a new CateringLine for every line. Only the title string is shared, which is safe because a String cannot change.',
    },
    {
      line: 2,
      stack: [
        { name: 'pkg', type: 'CateringOrder', value: ref('#1') },
        { name: 'copy', type: 'CateringOrder', value: ref('#5') },
      ],
      heap: [...PACKAGE_HEAP, order('#5', 'Team breakfast', 10, '#6'), list('#6', '#7', '#8'), line('#7', 'croissants', 30), line('#8', 'coffees', 10)],
      caption: "The change lands on the copy's own line, #7. The package's line #3 still says 10.",
    },
  ],
};

/** The Prototype structure: the order copies itself and its lines; the registry hands out copies. */
export const prototypeDiagram: UmlDiagram = {
  classes: [
    {
      id: 'packages',
      name: 'CateringPackages',
      kind: 'class',
      x: 2,
      y: 2,
      fields: [{ visibility: '-', name: 'prototypes', type: 'Map<String, CateringOrder>', isFinal: true }],
      methods: [
        { visibility: '+', name: 'add', params: 'prototype: CateringOrder', returns: 'void' },
        { visibility: '+', name: 'copyOf', params: 'title: String', returns: 'CateringOrder' },
      ],
    },
    {
      id: 'order',
      name: 'CateringOrder',
      kind: 'class',
      x: 54,
      y: 2,
      fields: [
        { visibility: '-', name: 'title', type: 'String' },
        { visibility: '-', name: 'headcount', type: 'int' },
        { visibility: '-', name: 'lines', type: 'List<CateringLine>', isFinal: true },
      ],
      methods: [
        { visibility: '+', name: 'CateringOrder', params: 'original: CateringOrder', returns: '' },
        { visibility: '+', name: 'line', params: 'item: String', returns: 'CateringLine' },
        { visibility: '+', name: 'setHeadcount', params: 'headcount: int', returns: 'void' },
        { visibility: '+', name: 'summary', params: '', returns: 'String' },
      ],
    },
    {
      id: 'line',
      name: 'CateringLine',
      kind: 'class',
      x: 54,
      y: 36,
      fields: [
        { visibility: '-', name: 'item', type: 'String', isFinal: true },
        { visibility: '-', name: 'quantity', type: 'int' },
      ],
      methods: [
        { visibility: '+', name: 'CateringLine', params: 'original: CateringLine', returns: '' },
        { visibility: '+', name: 'setQuantity', params: 'quantity: int', returns: 'void' },
      ],
    },
  ],
  relations: [
    { id: 'r-prototypes', from: 'packages', to: 'order', kind: 'composition', label: 'prototypes', toMultiplicity: '*' },
    { id: 'r-lines', from: 'order', to: 'line', kind: 'composition', label: 'lines', toMultiplicity: '*' },
  ],
};

/** Step 4: one package copied for one event, then changed. */
const copySequence: SequenceSpec = {
  participants: [
    { id: 'main', label: 'main: Main' },
    { id: 'packages', label: 'packages: CateringPackages' },
    { id: 'copy', label: 'offsite: CateringOrder' },
    { id: 'line', label: 'croissants: CateringLine' },
  ],
  messages: [
    { from: 'main', to: 'packages', label: 'copyOf("Team breakfast")', kind: 'sync', caption: 'Main asks for the package by name. It never touches the stored prototype.' },
    {
      from: 'packages',
      to: 'copy',
      label: 'new CateringOrder(prototype)',
      kind: 'create',
      caption: 'CateringPackages calls the copy constructor with the prototype it keeps.',
    },
    {
      from: 'copy',
      to: 'line',
      label: 'new CateringLine(line)',
      kind: 'create',
      caption: "For each of the prototype's lines, the copy constructor makes a new CateringLine with the same item and quantity.",
    },
    { from: 'packages', to: 'main', label: 'offsite', kind: 'return', caption: 'Main gets a complete order that shares nothing mutable with the package.' },
    { from: 'main', to: 'copy', label: 'setHeadcount(30)', kind: 'sync', caption: 'Main changes the copy freely.' },
    { from: 'copy', to: 'main', label: '', kind: 'return', caption: 'The package still says 10 people.' },
    {
      from: 'main',
      to: 'line',
      label: 'setQuantity(30)',
      kind: 'sync',
      caption: 'Main reaches the line through offsite.line("croissants") and changes it. The line belongs to the copy alone.',
    },
    { from: 'line', to: 'main', label: '', kind: 'return', caption: 'The package keeps its 10 croissants for the next event.' },
  ],
};

const CATERING_ORDER = ['CateringOrder.java', 'CateringLine.java', 'CateringPackages.java', 'StandingOrders.java', 'CateringOrderTest.java'];

const before = unitFiles(`${U}/before`, { order: CATERING_ORDER });
const beforeChanged = unitFiles(`${U}/before-changed`, { order: CATERING_ORDER });
const after = unitFiles(`${U}/after`, { order: CATERING_ORDER });
const afterChanged = unitFiles(`${U}/after-changed`, { order: CATERING_ORDER });

export const prototypeLesson: StandardLesson = {
  id: 'prototype',
  module: 'm5',
  order: 6,
  number: '5.6',
  title: 'Prototype, or copying an object instead of building it again',
  idea: 'Prototype makes a new object by copying a ready-made one, so you start from something that already works; in Java, a copy constructor makes that copy deep and explicit.',
  minutes: 13,
  prerequisites: ['references-aliasing', 'immutability-records', 'design-patterns-intro'],
  outcomes: [
    'Tell a shallow copy from a deep copy, and spot the shared mutable object that makes a copy unsafe.',
    'Copy an object and its parts with copy constructors, and keep ready-made prototypes in a registry.',
    'Explain why Java developers prefer copy constructors to Cloneable and clone().',
  ],
  analogy: {
    title: 'Photocopy the filled-in form',
    body: "Filling in a long catering form from scratch takes ages, so the café keeps a filled-in form for its regular team breakfast. When a new event comes in, staff photocopy it and change a few fields: the date, the headcount, one extra item.\n\nThe photocopy only works if writing on it leaves the master clean. If every note on a copy also appeared on the master, the next event would start from someone else's changes.",
  },
  pain: {
    story:
      'Daily Grind sells ready-made catering packages, such as a Team breakfast for 10. To plan an event, `CateringPackages.copyOf` copies a package so staff can change the headcount and quantities, and `StandingOrders.repeat` copies last week\'s order for next week. Each class copies the fields by hand, in its own way. The code compiles and the tests pass.',
    code: unitFiles(`${U}/pain`, { order: ['CateringPackages.java', 'StandingOrders.java', 'CateringOrder.java', 'CateringLine.java', 'Main.java'] }),
    changeRequest: '"Catering orders need dietary notes, such as 2 vegan or 1 nut allergy."',
    hurts: [
      'Run the code: planning 30 croissants for the Northwind offsite changed the Team breakfast package too. `copyOf` copied the list but not the lines inside it, so both orders share the same `CateringLine` objects.',
      'How to copy an order lives outside the order, in two classes that already disagree: `StandingOrders` copies each line, `CateringPackages` only the list.',
      'Dietary notes are one more field that both copy sites must remember. Forget it in one, and that copy silently loses the notes.',
    ],
  },
  steps: [
    {
      title: 'Spot what the copy shares',
      md: '`copyOf` makes a new `CateringOrder` and a new list, so it looks like a copy. But the new list holds references to the same two `CateringLine` objects, which makes it a [[shallow copy]]. Change a line through the copy and the package changes too, because there is only one line. A shallow copy is safe only when every shared object is [[immutable]].',
      diagram: { kind: 'visualizer', id: 'object-memory', preset: shallowCopyPreset, caption: 'A new order and a new list, but the same two lines.' },
    },
    {
      title: 'Copy all the way down',
      md: 'A [[deep copy]] copies every mutable object it reaches: a new order, a new list and a new `CateringLine` for each line. Strings and numbers need no copying, because they cannot change, so the title can be shared. Now a change to the copy stays in the copy.',
      diagram: { kind: 'visualizer', id: 'object-memory', preset: deepCopyPreset, caption: 'Every mutable part is copied; only the immutable title is shared.' },
    },
    {
      title: 'Let the object copy itself',
      md: 'The [[Prototype pattern]] makes new objects by copying a ready-made one, the prototype. The copying belongs inside the class, because only `CateringOrder` knows which of its parts are mutable. In Java the usual tool is a [[copy constructor]]: `new CateringOrder(original)` builds a deep copy, and `CateringLine` has a copy constructor of its own. Callers stop copying fields by hand, so a new field is copied in exactly one place.',
      diagram: {
        kind: 'uml',
        diagram: prototypeDiagram,
        caption: '`CateringOrder` plays the prototype role and copies its `CateringLine` parts; `CateringPackages` is the client that keeps prototypes and hands out copies.',
        title: 'The prototype, its parts and the registry',
      },
    },
    {
      title: 'Keep prototypes ready to copy',
      md: '`CateringPackages` is a prototype [[registry]]: a map from a name to a ready-made order. It copies an order on the way in, so the caller cannot change the stored prototype later, and it copies again on the way out, so every event starts clean. Watch one copy being made and then changed.',
      diagram: { kind: 'sequence', spec: copySequence, caption: 'One package copied for one event, then changed freely.', title: 'Sequence of copying a catering package' },
    },
    {
      title: 'Why not clone()?',
      md: 'Java has a built-in copy mechanism: implement the [[Cloneable]] interface and call `super.clone()`. It copies every field without running a constructor, so the copy is shallow and no constructor checks run. A deep copy then needs a cast, a checked `CloneNotSupportedException` that can never happen, and a `lines` field that cannot be `final`. A copy constructor does the same job in plain code, which is why *Effective Java* recommends it.',
      diagram: {
        kind: 'code',
        files: unitFiles(`${U}/clone-version`, { only: ['CateringOrder.java', 'CateringLine.java'] }),
        runnable: false,
        output: unitOutput(`${U}/clone-version`),
        caption: 'The clone() version works, at the cost of a cast, a checked exception and a field that can no longer be final.',
      },
    },
  ],
  example: {
    intro: 'Four files: the order and its line, each with a copy constructor, the package registry, and a driver that plans an event from a package. Turn on line notes for the reasoning behind each line.',
    files: unitFiles(`${U}/example`, { order: ['CateringOrder.java', 'CateringLine.java', 'CateringPackages.java', 'Main.java'] }),
    mainClass: 'dailygrind.catering.Main',
    lineNotes: {
      'dailygrind/catering/CateringOrder.java:13': 'The list reference is final, but the list and its lines can change. That is why a copy must go deep.',
      'dailygrind/catering/CateringOrder.java:18': "Every order gets its own new list, even when it is built from another order's lines.",
      'dailygrind/catering/CateringOrder.java:20': 'Each incoming line is copied too, so two orders never share a CateringLine.',
      'dailygrind/catering/CateringOrder.java:25': 'The copy constructor takes an order of its own class and reuses the main constructor, which already copies every line.',
      'dailygrind/catering/CateringOrder.java:26': 'title is a String, which cannot change, so sharing it is safe. headcount is an int, copied by value.',
      'dailygrind/catering/CateringLine.java:8': 'quantity can change after construction, so two orders must never share one line.',
      'dailygrind/catering/CateringLine.java:16': "The part's own copy constructor, which the order's copy constructor calls for every line.",
      'dailygrind/catering/CateringPackages.java:9': 'A prototype registry: ready-made orders, looked up by name.',
      'dailygrind/catering/CateringPackages.java:12': 'Copy on the way in, so the caller cannot change the stored prototype through its own reference.',
      'dailygrind/catering/CateringPackages.java:20': 'Copy on the way out, so every event starts from a clean package.',
      'dailygrind/catering/Main.java:16': 'Main asks for a copy by name; it never sees the stored prototype.',
      'dailygrind/catering/Main.java:19': "This changes the copy's own line. The package keeps its 10 croissants.",
      'dailygrind/catering/Main.java:23': 'false: the offsite and the breakfast it came from each have their own coffees line.',
    },
    output: unitOutput(`${U}/example`),
  },
  beforeAfter: {
    intro: 'Here are the catering classes written both ways, each with its tests: copying by hand in each caller, and copying done by the order itself. Then the same change request lands on each.',
    changeRequest: '"Catering orders need dietary notes, such as 2 vegan or 1 nut allergy."',
    before,
    beforeChanged,
    after,
    afterChanged,
    filesTouched: { before: countTouched(before, beforeChanged), after: countTouched(after, afterChanged) },
    summary:
      'Before, the notes field means editing `CateringOrder` and both copy sites, `CateringPackages` and `StandingOrders`, plus the test. After, the copy constructor copies the notes in one line inside `CateringOrder`, so only that class and its test change.',
  },
  exerciseId: 'prototype-menu-card',
  visualizerIds: ['object-memory'],
  tryIt:
    "Daily Grind's menu card has sections, and each section has its own list of items. Copying the winter card to start the spring one shares the sections, so a new spring price shows up on the winter card. Write deep copy constructors for `MenuCard`, `MenuSection` and `MenuItem`; design checks confirm that none of them uses `Cloneable`. The object memory view replays a shallow copy, the bug you are fixing.",
  whenToUse: {
    useWhen: [
      'New objects start out almost the same as an existing one, such as an event planned from a catering package.',
      'Setting an object up from scratch is slow or fiddly, and copying a ready-made one is easier.',
      'You keep a set of ready-made configurations and hand out copies, as a prototype registry does.',
    ],
    avoidWhen: [
      'The object is immutable. Share it instead: nobody can change it, so there is nothing to protect.',
      'A fresh object from a constructor, a builder or a factory is just as easy to make.',
      'The object holds something that must not be duplicated, such as an open connection or a unique ID; a copy would quietly share or repeat it.',
    ],
    costs: [
      'Every mutable class in the object graph needs its own copy constructor, and each new mutable field must be added to it.',
      'Deciding how deep to go: shared immutable parts are fine, shared mutable parts are bugs, and objects that point back at each other need care.',
      'A deep copy of a large graph costs time and memory on every copy.',
    ],
    alternatives: [
      'An [[immutable]] object, which can be shared instead of copied.',
      'A [[with-method|with method]] that returns a changed copy of an immutable object.',
      'A builder or a [[factory]] that builds each new object from scratch.',
    ],
    comparison: {
      caption: 'Four ways to get a second order that starts like the first.',
      columns: ['Approach', 'What is shared', 'Code needed', 'Risk'],
      rows: [
        ['Assign the reference', 'Everything: it is the same object', 'None', 'Every change shows up in both'],
        ['Shallow copy', 'The mutable parts inside', 'A new object and a new list', 'Changes to parts leak between copies'],
        ['Deep copy with copy constructors', 'Only immutable values', 'One copy constructor per mutable class', 'Forgetting to copy a new field'],
        ['clone()', 'Whatever you forget to replace', 'Cloneable, a cast and a checked exception', 'Shallow by default, and final fields block a deep copy'],
      ],
    },
  },
  inTheJdk: [
    {
      api: '`new ArrayList<>(collection)` and the other collection copy constructors',
      explanation: 'Every standard collection has a constructor that copies another collection. It is a shallow copy: the new list holds the same element objects, which is exactly the trap in this lesson.',
    },
    {
      api: '`ArrayList.clone()` and `HashMap.clone()`',
      explanation: 'Their documentation says each returns a shallow copy: the elements, or the keys and values, are not cloned themselves.',
    },
    {
      api: '`Object.clone()` and `Cloneable`',
      explanation: '`Object.clone()` throws `CloneNotSupportedException` unless the class implements `Cloneable`, an interface with no methods whose only job is to switch field-by-field copying on.',
    },
    {
      api: '`List.copyOf(collection)`',
      explanation: 'Since Java 10 it returns an unmodifiable list, and for a list that is already unmodifiable it generally makes no copy at all. An immutable object can be shared, so there is nothing to copy.',
    },
  ],
  interview: {
    whenToMention:
      'Bring up Prototype when new objects start as near copies of a template: a catering package, a game level, a document template, a recurring meeting. The stronger signal is a copy that has to be safe, so say how deep the copy goes and why.',
    sayItLikeThis: [
      "Events start from a package, so I'll keep the packages as prototypes and give `CateringOrder` a copy constructor. Callers ask for a copy and never copy fields themselves.",
      'The copy has to be deep for anything mutable: a new list and a new `CateringLine` for each line. The title is a `String`, so sharing it is fine.',
      "I'd use a copy constructor rather than `clone()`. It is plain code, it works with final fields, and it runs the same checks as any constructor.",
    ],
    followUps: [
      {
        q: 'What is the difference between a shallow and a deep copy?',
        a: 'A shallow copy duplicates the outer object but shares everything it points to. A deep copy also copies every mutable object it reaches, so the two copies share only immutable values.',
      },
      {
        q: 'Why not use clone()?',
        a: '`Object.clone()` copies fields without running a constructor, is shallow by default, needs a cast and a checked exception, and cannot reassign final fields for a deep copy. A copy constructor or a static copy factory does the same job in plain code.',
      },
      {
        q: 'How would you copy when the caller only knows an interface, not the class?',
        a: 'Give the interface a `copy()` method and let each class implement it with its own copy constructor. A copy constructor alone needs the concrete class, so `copy()` is the polymorphic form.',
      },
    ],
    redFlags: [
      'Calling a copy deep when it copies only the outer object and its list.',
      'Copying fields by hand in several callers instead of in the class itself.',
      'Reaching for `Cloneable` without knowing its problems.',
      'Copying immutable objects, such as strings, that could simply be shared.',
    ],
  },
  mistakes: [
    'Copying the list but not the mutable objects inside it. `new ArrayList<>(lines)` is a shallow copy.',
    'Writing the copy logic in every caller. Put it in the class, so a new field is copied in one place.',
    'Forgetting to update the copy constructor when a mutable field is added. A test that changes the copy and checks the original catches it.',
    'Implementing `Cloneable` and calling `super.clone()` on a class with mutable parts, then sharing those parts by accident.',
  ],
  quiz: [
    {
      kind: 'predictOutput',
      id: 'pro-q1',
      prompt: '`copy` is made with `new ArrayList<>(template)`. What does the program print?',
      snippetId: 'prototype-shallow-list',
      distractors: ['[10 croissants]\n[30 croissants, 30 coffees]\nfalse', '[30 croissants, 30 coffees]\n[30 croissants, 30 coffees]\ntrue', '[10 croissants]\n[30 croissants, 30 coffees]\ntrue'],
      distractorWhy: [
        'That would take a deep copy. `new ArrayList<>(template)` copies the list, not the `Line` objects, so both lists hold the same line.',
        'The two lists are different objects, so adding coffees to `copy` leaves `template` with one element.',
        'If the line is shared, as `true` says, a change to its quantity shows in both lists, so the template cannot still say 10.',
      ],
      why: 'The copy is a new list holding the same `Line` object. Changing that line shows up in both lists, adding to `copy` changes only `copy`, and `==` confirms the line is shared.',
    },
    {
      kind: 'single',
      id: 'pro-q2',
      prompt: 'A `CateringOrder` holds a `String` title, an `int` headcount and a list of mutable `CateringLine` objects. Which copy keeps a new order fully independent?',
      options: [
        {
          text: 'A new order with the same title and headcount, a new list, and a new `CateringLine` for each line',
          correct: true,
          why: 'Every mutable part is copied. The title and headcount cannot be changed through the copy, so sharing them is safe.',
        },
        { text: '`CateringOrder copy = original;`', correct: false, why: 'That copies the reference only. Both variables point at the same order.' },
        {
          text: 'A new order built with `new ArrayList<>(original.lines())`',
          correct: false,
          why: 'A shallow copy: the new list holds the same line objects, so a quantity change shows up in both orders.',
        },
        {
          text: 'A new order with a new title string and a new list that holds the same lines',
          correct: false,
          why: 'Copying the immutable title buys nothing, and sharing the mutable lines is the actual bug.',
        },
      ],
    },
    {
      kind: 'single',
      id: 'pro-q3',
      prompt: 'Why does *Effective Java* recommend a copy constructor over `Cloneable` and `clone()`?',
      options: [
        {
          text: '`clone()` copies fields without running a constructor, is shallow by default, needs a cast and a checked exception, and cannot reassign final fields',
          correct: true,
          why: 'A copy constructor is ordinary code: it works with final fields, runs the usual checks and needs no cast.',
        },
        { text: '`clone()` is much slower than a copy constructor', correct: false, why: 'Speed is not the issue. The problems are correctness and how awkward a correct `clone()` is to write.' },
        {
          text: '`clone()` was removed from Java in version 9',
          correct: false,
          why: '`Object.clone()` and `Cloneable` are still part of Java, and collections such as `ArrayList` still override `clone()`.',
        },
        {
          text: 'A copy constructor always makes a deep copy automatically',
          correct: false,
          why: 'A copy constructor copies exactly what you write; you still decide which parts to copy deeply.',
        },
      ],
    },
    {
      kind: 'multi',
      id: 'pro-q4',
      prompt: 'You write a copy constructor for `CateringOrder`. Which fields need copying, rather than sharing?',
      options: [
        { text: '`List<CateringLine> lines`', correct: true, why: 'The list itself can change, so each order needs its own list.' },
        { text: 'Each `CateringLine` in the list', correct: true, why: 'Lines have a mutable quantity, so a shared line would let one order change the other.' },
        { text: '`String title`', correct: false, why: 'Strings are immutable. Setting a new title replaces the reference in one order; it cannot change the other.' },
        { text: '`int headcount`', correct: false, why: 'A primitive is copied by value when it is assigned, so there is nothing to share.' },
      ],
    },
    {
      kind: 'spotLines',
      id: 'pro-q5',
      prompt: 'This copy constructor is meant to make a deep copy. Click every line that leaves the copy sharing something mutable with the original.',
      file: unitFile(`${U}/quiz-spot`, 'CateringOrder.java'),
      answerLines: [26, 28],
      why: {
        26: 'It adds the original line objects to the new list, so both orders share every CateringLine. Add `new CateringLine(line)` instead.',
        28: 'Both orders now point at one notes list, so a note added to the copy appears on the original. Copy it with `new ArrayList<>(original.notes)`.',
      },
    },
  ],
  takeaways: [
    'Prototype makes new objects by copying a ready-made one, and the copying belongs inside the class being copied.',
    'A shallow copy shares the mutable parts; a deep copy copies every mutable object and shares only immutable values.',
    'In Java, prefer copy constructors to `Cloneable` and `clone()`.',
  ],
  deeper: [
    {
      title: 'copying through an interface',
      blocks: [
        {
          kind: 'prose',
          md: 'A copy constructor needs the concrete class: `new CateringOrder(original)`. When the caller holds only an interface, such as a `Template` that could be a `CateringOrder` or a `MenuCard`, give the interface a `copy()` method and let each class implement it, usually by calling its own copy constructor. That is the polymorphic form the original *Design Patterns* book (1994) describes, and it lets one registry hold prototypes of many classes. A static copy factory, such as `CateringOrder.copyOf(original)`, is the same idea with a name.',
        },
      ],
    },
    {
      title: 'thread safety',
      blocks: [
        {
          kind: 'prose',
          md: 'Copying reads every field of the original, so copy only while nobody else is changing it, or hold the same lock its writers use. A copy taken that way can then be changed freely without the lock, which is the idea behind [[copy-on-write]]. Immutable objects avoid the question entirely, since there is nothing to copy.',
        },
      ],
    },
    {
      title: 'immutability: the copy you never make',
      blocks: [
        {
          kind: 'prose',
          md: 'If `CateringLine` were an immutable [[record]], `record CateringLine(String item, int quantity)`, a change would be a new line, and orders could share lines safely. The copy constructor would then copy only the list. Records arrived in Java 16; before them you wrote the same class by hand, with private final fields, a constructor, accessors, `equals`, `hashCode` and `toString`.',
        },
        {
          kind: 'callout',
          tone: 'simplification',
          md: 'Real catering orders carry dates, prices and a delivery address. They are left out so the copying stays in focus; each would be copied, or shared if immutable, in the same copy constructor.',
        },
      ],
    },
    {
      title: 'serialization and other shortcuts',
      blocks: [
        {
          kind: 'prose',
          md: 'Some codebases deep copy by serializing an object and reading it back, or with a library that copies through reflection. Both are slower, hide what gets copied, and fail as soon as one class in the graph cannot be serialized. In interview code, write the copy constructors: they show exactly what is copied and what is shared.',
        },
      ],
    },
  ],
  flashcards: [
    { front: 'What does the Prototype pattern do?', back: 'It makes new objects by copying a ready-made one, the prototype, instead of building each one from scratch.' },
    { front: 'Shallow copy versus deep copy?', back: 'A shallow copy shares the objects the original points to. A deep copy also copies every mutable object it reaches.' },
    { front: 'Is new ArrayList<>(list) a deep copy?', back: 'No. It is a new list holding the same element objects: a shallow copy.' },
    { front: 'What is a copy constructor?', back: 'A constructor that takes an object of its own class and copies its state, deeply for the mutable parts.' },
    { front: 'Why avoid Cloneable?', back: 'clone() skips constructors, is shallow by default, needs a cast and a checked exception, and cannot reassign final fields.' },
    { front: 'Which fields can a copy share safely?', back: 'Immutable ones, such as String, and primitives, which are copied by value anyway.' },
    { front: 'What is a prototype registry?', back: 'A map from names to ready-made objects that hands out copies, such as CateringPackages.copyOf("Team breakfast").' },
  ],
  glossaryTerms: [
    'prototype-pattern',
    'copy-constructor',
    'cloneable',
    'shallow-copy',
    'deep-copy',
    'immutable',
    'mutable',
    'aliasing',
    'defensive-copy',
    'registry',
    'record',
    'with-method',
    'factory',
    'copy-on-write',
    'design-pattern',
  ],
  related: ['builder', 'memento', 'references-aliasing', 'minimizing-mutability', 'flyweight', 'immutability-records'],
};

export default prototypeLesson;
