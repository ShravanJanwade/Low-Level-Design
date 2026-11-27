import type { ObjectMemoryPreset, PatternScenePreset, SceneNode, StandardLesson, UmlDiagram } from '../types';
import { countTouched, unitFile, unitFiles, unitOutput } from '../java';

const U = 'lessons/lesson-6-7-flyweight';

/** The pain: every cup stores its drink's data beside its customer. */
const painDiagram: UmlDiagram = {
  classes: [
    {
      id: 'order',
      name: 'CateringOrder',
      kind: 'class',
      x: 2,
      y: 2,
      fields: [{ visibility: '-', name: 'cups', type: 'List<Cup>', isFinal: true }],
      methods: [
        { visibility: '+', name: 'add', params: 'drink: String, guest: String', returns: '' },
        { visibility: '+', name: 'iconBytes', params: '', returns: 'long' },
      ],
    },
    {
      id: 'cup',
      name: 'Cup',
      kind: 'class',
      x: 56,
      y: 2,
      fields: [
        { visibility: '-', name: 'drink', type: 'String', isFinal: true },
        { visibility: '-', name: 'priceCents', type: 'long', isFinal: true },
        { visibility: '-', name: 'icon', type: 'byte[]', isFinal: true },
        { visibility: '-', name: 'customer', type: 'String', isFinal: true },
      ],
      methods: [{ visibility: '+', name: 'label', params: '', returns: 'String' }],
    },
  ],
  relations: [{ id: 'r-cups', from: 'order', to: 'cup', kind: 'composition', label: 'cups', toMultiplicity: '*' }],
};

/** The Flyweight structure: cups share DrinkType objects handed out by DrinkTypes. */
export const flyweightDiagram: UmlDiagram = {
  classes: [
    {
      id: 'order',
      name: 'CateringOrder',
      kind: 'class',
      x: 2,
      y: 2,
      fields: [
        { visibility: '-', name: 'types', type: 'DrinkTypes', isFinal: true },
        { visibility: '-', name: 'cups', type: 'List<Cup>', isFinal: true },
      ],
      methods: [{ visibility: '+', name: 'add', params: 'drink: String, guest: String', returns: '' }],
    },
    {
      id: 'types',
      name: 'DrinkTypes',
      kind: 'class',
      x: 56,
      y: 2,
      fields: [{ visibility: '-', name: 'cache', type: 'Map<String, DrinkType>', isFinal: true }],
      methods: [
        { visibility: '+', name: 'of', params: 'drink: String', returns: 'DrinkType' },
        { visibility: '+', name: 'size', params: '', returns: 'int' },
      ],
    },
    {
      id: 'cup',
      name: 'Cup',
      kind: 'class',
      x: 2,
      y: 26,
      fields: [
        { visibility: '-', name: 'type', type: 'DrinkType', isFinal: true },
        { visibility: '-', name: 'customer', type: 'String', isFinal: true },
      ],
      methods: [{ visibility: '+', name: 'label', params: '', returns: 'String' }],
    },
    {
      id: 'type',
      name: 'DrinkType',
      kind: 'class',
      x: 56,
      y: 26,
      fields: [
        { visibility: '-', name: 'name', type: 'String', isFinal: true },
        { visibility: '-', name: 'priceCents', type: 'long', isFinal: true },
        { visibility: '-', name: 'icon', type: 'byte[]', isFinal: true },
      ],
      methods: [
        { visibility: '+', name: 'label', params: 'customer: String', returns: 'String' },
        { visibility: '+', name: 'priceCents', params: '', returns: 'long' },
      ],
    },
  ],
  relations: [
    { id: 'r-types', from: 'order', to: 'types', kind: 'association', navigable: true, label: 'types', toMultiplicity: '1', field: 'types' },
    { id: 'r-cups', from: 'order', to: 'cup', kind: 'composition', label: 'cups', toMultiplicity: '*', field: 'cups' },
    { id: 'r-cache', from: 'types', to: 'type', kind: 'aggregation', label: 'cache', toMultiplicity: '*', field: 'cache' },
    { id: 'r-type', from: 'cup', to: 'type', kind: 'association', navigable: true, label: 'type', fromMultiplicity: '*', toMultiplicity: '1', field: 'type' },
  ],
  stages: [
    { caption: 'Cup keeps only its customer and points at a shared DrinkType: many cups, one type.', add: ['cup', 'type', 'r-type'], focus: ['type'] },
    { caption: 'DrinkTypes, the factory, keeps one DrinkType per drink in its cache.', add: ['types', 'r-cache'], focus: ['types'] },
    { caption: 'CateringOrder asks the factory for a type and builds each cup from it.', add: ['order', 'r-types', 'r-cups'], focus: ['order'] },
  ],
};

const GUESTS = ['Ana', 'Ben', 'Caro', 'Dev', 'Eli', 'Fay'];

const cupNode = (guest: string, i: number): SceneNode => ({
  id: `cup${i + 1}`,
  kind: 'item',
  label: `cup${i + 1} : Cup`,
  lines: [`customer: ${guest}`, 'icon: 2,048 bytes'],
  x: 4,
  y: 6 + 9 * i,
});

/** Step 2 of the scene: the icons leave the cups, and only the customer stays. */
const slimCups = Object.fromEntries(GUESTS.map((guest, i) => [`cup${i + 1}`, { lines: [`customer: ${guest}`] }]));

/** Step 4: six cups share two DrinkType objects through the factory. */
export const flyweightScene: PatternScenePreset = {
  title: 'Six cups, two shared drink types',
  nodes: [
    { id: 'order', kind: 'frame', label: 'order : CateringOrder', x: 2, y: 2, w: 24, h: 60 },
    ...GUESTS.map(cupNode),
    { id: 'types', label: 'types : DrinkTypes', lines: ['cache: empty'], x: 40, y: 6 },
    { id: 'latte', label: 'latte : DrinkType', lines: ['name: Latte', 'icon: 2,048 bytes'], x: 78, y: 18 },
    { id: 'mocha', label: 'mocha : DrinkType', lines: ['name: Mocha', 'icon: 2,048 bytes'], x: 78, y: 40 },
    { id: 'count', kind: 'note', label: 'icon copies in memory: 6', x: 40, y: 56 },
  ],
  links: [
    { id: 'c-latte', from: 'types', to: 'latte' },
    { id: 'c-mocha', from: 'types', to: 'mocha' },
    { id: 'l1', from: 'cup1', to: 'latte' },
    { id: 'l2', from: 'cup2', to: 'mocha' },
    { id: 'l3', from: 'cup3', to: 'latte' },
    { id: 'l4', from: 'cup4', to: 'latte' },
    { id: 'l5', from: 'cup5', to: 'mocha' },
    { id: 'l6', from: 'cup6', to: 'latte' },
  ],
  steps: [
    {
      caption: 'Without sharing, every cup carries its own copy of its drink’s icon. Six cups hold six copies of just two pictures.',
      code: 'new Cup(drink, Menu.priceOf(drink), Menu.iconOf(drink), guest)',
      focus: ['cup1', 'cup3', 'count'],
    },
    {
      caption: 'Split the state. Name, price and icon are the same for every latte, so they are intrinsic and leave the cup; the customer is extrinsic and stays.',
      code: 'DrinkTypes types = new DrinkTypes();',
      add: ['types'],
      update: { ...slimCups, count: { label: 'icon copies in memory: 0' } },
      focus: ['types'],
    },
    {
      caption: 'Ana’s latte needs a DrinkType. The factory’s cache has no Latte yet, so it builds one, keeps it, and hands it back.',
      code: 'order.add("Latte", "Ana");   // types.of("Latte") builds one',
      add: ['latte', 'c-latte', 'l1'],
      update: { types: { lines: ['cache: Latte'] }, count: { label: 'icon copies in memory: 1' } },
      signals: [{ path: ['order', 'types'], label: 'of("Latte")' }, { path: ['types', 'latte'], wave: 1 }],
      badges: { latte: 'built once' },
    },
    {
      caption: 'Ben’s mocha is a miss too, so a second DrinkType appears. Two drinks so far, two objects.',
      code: 'order.add("Mocha", "Ben");   // a second miss',
      add: ['mocha', 'c-mocha', 'l2'],
      update: { types: { lines: ['cache: Latte, Mocha'] }, count: { label: 'icon copies in memory: 2' } },
      signals: [{ path: ['order', 'types'], label: 'of("Mocha")' }, { path: ['types', 'mocha'], wave: 1 }],
      badges: { mocha: 'built once' },
    },
    {
      caption: 'Every later order is a hit: the factory hands back the object it already has. The count stays at two however many cups arrive.',
      code: 'order.add("Latte", "Caro");  // a hit: Ana’s DrinkType again',
      add: ['l3', 'l4', 'l5', 'l6'],
      signals: [
        { path: ['order', 'types'], label: 'of("Latte")' },
        { path: ['types', 'order'], label: 'latte', back: true, wave: 1 },
      ],
      badges: { types: 'cache hit' },
    },
    {
      caption: 'Printing a label passes the customer in. Extrinsic state travels as an argument, so one DrinkType can label every latte.',
      code: 'cups.get(2).label();  // runs type.label("Caro")',
      signals: [
        { path: ['cup3', 'latte'], label: 'label("Caro")' },
        { path: ['latte', 'cup3'], label: '"Latte for Caro"', back: true, wave: 1 },
      ],
      focus: ['cup3'],
    },
    {
      caption: 'Ana’s cup and Caro’s cup point at the very same object, so == is true. Six cups, two DrinkType objects, two icons in memory.',
      code: 'cups.get(0).type() == cups.get(2).type()  // true',
      focus: ['l1', 'l3', 'latte'],
      badges: { latte: 'shared by 4 cups' },
    },
  ],
};

/** Step 5: Integer.valueOf is a flyweight factory the JDK ships. */
const integerCachePreset: ObjectMemoryPreset = {
  title: 'Integer.valueOf hands out shared objects',
  code: ['Integer a = 127;', 'Integer b = 127;', 'Integer c = 128;', 'Integer d = 128;', 'boolean same = a == b;   // true', 'boolean twins = c == d;  // false'],
  steps: [
    {
      line: 0,
      stack: [{ name: 'a', type: 'Integer', value: { kind: 'ref', to: 'i127' } }],
      heap: [{ id: 'i127', type: 'Integer', fields: [{ name: 'value', text: '127' }] }],
      caption: 'Autoboxing calls Integer.valueOf(127). Values from -128 to 127 come from a cache built when the class loads, so no new object is made.',
    },
    {
      line: 1,
      stack: [
        { name: 'a', type: 'Integer', value: { kind: 'ref', to: 'i127' } },
        { name: 'b', type: 'Integer', value: { kind: 'ref', to: 'i127' } },
      ],
      heap: [{ id: 'i127', type: 'Integer', fields: [{ name: 'value', text: '127' }] }],
      caption: 'The second 127 gets the same cached object. Two variables share one Integer, the way two lattes share one DrinkType.',
    },
    {
      line: 2,
      stack: [
        { name: 'a', type: 'Integer', value: { kind: 'ref', to: 'i127' } },
        { name: 'b', type: 'Integer', value: { kind: 'ref', to: 'i127' } },
        { name: 'c', type: 'Integer', value: { kind: 'ref', to: 'i128a' } },
      ],
      heap: [
        { id: 'i127', type: 'Integer', fields: [{ name: 'value', text: '127' }] },
        { id: 'i128a', type: 'Integer', fields: [{ name: 'value', text: '128' }] },
      ],
      caption: '128 is outside the range the cache guarantees, so valueOf builds a new object.',
    },
    {
      line: 3,
      stack: [
        { name: 'a', type: 'Integer', value: { kind: 'ref', to: 'i127' } },
        { name: 'b', type: 'Integer', value: { kind: 'ref', to: 'i127' } },
        { name: 'c', type: 'Integer', value: { kind: 'ref', to: 'i128a' } },
        { name: 'd', type: 'Integer', value: { kind: 'ref', to: 'i128b' } },
      ],
      heap: [
        { id: 'i127', type: 'Integer', fields: [{ name: 'value', text: '127' }] },
        { id: 'i128a', type: 'Integer', fields: [{ name: 'value', text: '128' }] },
        { id: 'i128b', type: 'Integer', fields: [{ name: 'value', text: '128' }] },
      ],
      caption: 'Another 128, another new object with the same value inside.',
    },
    {
      line: 4,
      stack: [
        { name: 'a', type: 'Integer', value: { kind: 'ref', to: 'i127' } },
        { name: 'b', type: 'Integer', value: { kind: 'ref', to: 'i127' } },
        { name: 'c', type: 'Integer', value: { kind: 'ref', to: 'i128a' } },
        { name: 'd', type: 'Integer', value: { kind: 'ref', to: 'i128b' } },
      ],
      heap: [
        { id: 'i127', type: 'Integer', fields: [{ name: 'value', text: '127' }] },
        { id: 'i128a', type: 'Integer', fields: [{ name: 'value', text: '128' }] },
        { id: 'i128b', type: 'Integer', fields: [{ name: 'value', text: '128' }] },
      ],
      compare: { left: 'a', right: 'b', op: '==', result: true },
      caption: '== compares references. a and b point at one shared object, so the answer is true.',
    },
    {
      line: 5,
      stack: [
        { name: 'a', type: 'Integer', value: { kind: 'ref', to: 'i127' } },
        { name: 'b', type: 'Integer', value: { kind: 'ref', to: 'i127' } },
        { name: 'c', type: 'Integer', value: { kind: 'ref', to: 'i128a' } },
        { name: 'd', type: 'Integer', value: { kind: 'ref', to: 'i128b' } },
      ],
      heap: [
        { id: 'i127', type: 'Integer', fields: [{ name: 'value', text: '127' }] },
        { id: 'i128a', type: 'Integer', fields: [{ name: 'value', text: '128' }] },
        { id: 'i128b', type: 'Integer', fields: [{ name: 'value', text: '128' }] },
      ],
      compare: { left: 'c', right: 'd', op: '==', result: false },
      caption: 'c and d hold equal values in two objects, so == is false. Compare boxed numbers with equals, never with ==.',
    },
  ],
};

const PAIN_ORDER = ['Cup.java', 'CateringOrder.java', 'Menu.java', 'Main.java'];
const EXAMPLE_ORDER = ['DrinkType.java', 'DrinkTypes.java', 'Cup.java', 'CateringOrder.java', 'Main.java'];
const BEFORE_ORDER = ['Cup.java', 'Menu.java', 'CateringOrder.java', 'Till.java', 'CupLabelTest.java'];
const AFTER_ORDER = ['DrinkType.java', 'DrinkTypes.java', 'Cup.java', 'CateringOrder.java', 'Till.java', 'CupLabelTest.java'];

const before = unitFiles(`${U}/before`, { order: BEFORE_ORDER });
const beforeChanged = unitFiles(`${U}/before-changed`, { order: BEFORE_ORDER });
const after = unitFiles(`${U}/after`, { order: AFTER_ORDER });
const afterChanged = unitFiles(`${U}/after-changed`, { order: AFTER_ORDER });

export const flyweightLesson: StandardLesson = {
  id: 'flyweight',
  module: 'm6',
  order: 7,
  number: '6.7',
  title: 'Flyweight, or sharing what thousands of objects have in common',
  idea: 'Flyweight moves the state that many objects share into a few immutable objects handed out by a factory, so each object keeps only what is truly its own.',
  minutes: 12,
  prerequisites: ['references-aliasing', 'immutability-records', 'collections'],
  outcomes: [
    'Split an object’s state into intrinsic state to share and extrinsic state to pass in.',
    'Build a flyweight factory that caches and hands out shared, immutable objects.',
    'Spot flyweights in the JDK, such as `Integer.valueOf`, and judge when the saving is worth the extra design.',
  ],
  analogy: {
    title: 'One glyph for every letter e',
    body: 'A page of text holds hundreds of letter e’s, yet the font draws every one of them from the same glyph: one shape, stored once. What changes from one e to the next is only where it sits on the page.\n\nThe font is the shared part, and the position is supplied each time a letter is drawn. Nobody keeps a separate copy of the shape for every e.',
  },
  pain: {
    story:
      'Daily Grind caters events now, and a conference has ordered 300 drinks. Each guest gets a `Cup`, and each cup stores its drink’s name, price and label icon, a 2,048-byte picture, beside the guest’s name. The order builds fine, and every label prints.',
    code: unitFiles(`${U}/pain`, { order: PAIN_ORDER }),
    changeRequest: '"Next week the conference wants 5,000 cups."',
    hurts: [
      '5,000 cups would hold 5,000 copies of three pictures: 10,240,000 bytes of icons, where three copies, 6,144 bytes, would do. Run the code: 300 cups already hold 614,400.',
      '`Menu.iconOf` runs once per cup, so building the order loads the same three icons over and over.',
      'Data that never changes for a drink sits in every cup beside the one field that differs, the customer, so the class mixes what is shared with what is not.',
    ],
  },
  steps: [
    {
      title: 'Find what repeats',
      md: 'Look at the fields of `Cup`. The drink’s name, price and icon are identical in every latte; only `customer` differs from cup to cup. State that many objects have in common is [[intrinsic state]], and state that belongs to one object or one moment is [[extrinsic state]].',
      diagram: { kind: 'uml', diagram: painDiagram, caption: 'Each of the 300 cups stores its own copy of its drink’s data.', title: 'Cup before the split' },
    },
    {
      title: 'Move the shared part into a flyweight',
      md: '`DrinkType` holds the intrinsic state: name, price and icon. It is [[immutable]], because every cup that points at it would see a change. In the [[Flyweight pattern]], one of the classic [[structural pattern|structural patterns]], this shared object is the flyweight, and `Cup` keeps a reference to it plus the customer.',
      diagram: { kind: 'uml', diagram: flyweightDiagram, stage: 0, caption: 'The star on the type arrow is the point: many cups, one DrinkType.', title: 'Cup and its shared DrinkType' },
    },
    {
      title: 'Hand them out from a factory',
      md: 'Sharing only works if one class owns creation. `DrinkTypes` is the flyweight factory: `of("Latte")` returns the cached object and builds it only the first time. The constructor of `DrinkType` is package-private, so code outside the package has to ask the factory.\n\nIn the pattern’s terms, `DrinkType` is the flyweight, `DrinkTypes` the flyweight factory, `Cup` the context that keeps the extrinsic state, and `CateringOrder` the client. Click a class to open its code.',
      diagram: {
        kind: 'umlCode',
        diagram: flyweightDiagram,
        files: unitFiles(`${U}/example`, { only: ['DrinkType.java', 'DrinkTypes.java', 'Cup.java', 'CateringOrder.java'] }),
        caption: 'Point at an arrow to find the field that creates it.',
        title: 'The flyweight, its factory and its users',
      },
    },
    {
      title: 'Watch the cups share',
      md: 'Six cups, two drinks. Step through and watch the factory build each `DrinkType` once, then hand the same object to every later cup. When a label prints, the cup passes its customer in, so the shared object never needs to know who it is serving.',
      diagram: { kind: 'visualizer', id: 'flyweight-sharing', preset: flyweightScene, caption: 'Many small cups, a few heavy drink types, one factory between them.' },
    },
    {
      title: 'Flyweights you already use',
      md: 'The Java Development Kit (JDK) shares boxed numbers the same way. `Integer.valueOf` keeps a cache of the values from -128 to 127, and [[autoboxing]] calls it, so every boxed 100 in your program is the same object. That is why `==` on two boxed numbers is sometimes true and sometimes false: compare them with `equals`.',
      diagram: { kind: 'visualizer', id: 'object-memory', preset: integerCachePreset, caption: 'Two boxed 127s share one object; two boxed 128s do not.' },
      callout: {
        tone: 'javaNote',
        md: 'Only -128 to 127 is guaranteed. The upper end of the cache can be raised with a Java Virtual Machine (JVM) option, `-XX:AutoBoxCacheMax`, so never let program logic depend on which values are shared.',
      },
    },
  ],
  example: {
    intro: 'The flyweight, its factory, the cup that uses it, the order that builds cups, and a driver. Turn on line notes for the reasoning behind each choice.',
    files: unitFiles(`${U}/example`, { order: EXAMPLE_ORDER }),
    mainClass: 'dailygrind.catering.Main',
    lineNotes: {
      'dailygrind/catering/DrinkType.java:6': 'A final class with final fields: a flyweight must never change, because hundreds of cups see the same object.',
      'dailygrind/catering/DrinkType.java:11': 'Package-private constructor. Code outside the package cannot make its own copy; it has to ask the factory.',
      'dailygrind/catering/DrinkType.java:14': 'A defensive copy of the icon, so nobody holding the original array can change the shared picture.',
      'dailygrind/catering/DrinkType.java:18': 'The customer arrives as an argument. Extrinsic state is passed in, never stored in the flyweight.',
      'dailygrind/catering/DrinkTypes.java:14': 'The cache: one entry per drink. With 300 cups or 5,000, it still holds three objects.',
      'dailygrind/catering/DrinkTypes.java:17': 'computeIfAbsent builds a DrinkType only when the drink is missing. Every later call returns the same object.',
      'dailygrind/catering/DrinkTypes.java:35': 'The expensive part, loading the icon, now runs once per drink instead of once per cup.',
      'dailygrind/catering/Cup.java:7': 'A reference to the shared flyweight: a few bytes per cup instead of a 2,048-byte icon.',
      'dailygrind/catering/Cup.java:8': 'The extrinsic state, the one thing that differs from cup to cup, stays in the cup.',
      'dailygrind/catering/Cup.java:16': 'The cup hands its own customer to the shared object.',
      'dailygrind/catering/CateringOrder.java:17': 'Every cup gets its DrinkType from the factory, never from new.',
      'dailygrind/catering/Main.java:22': '== compares references. True means the two cups share one object, not merely two equal ones.',
    },
    output: unitOutput(`${U}/example`),
    notes: [
      {
        tone: 'simplification',
        md: 'The icons are filled byte arrays standing in for picture files, and the byte counts leave out object headers and references. Real savings depend on the JVM, so measure with a profiler before and after.',
      },
    ],
  },
  beforeAfter: {
    intro: 'Here is the order code written both ways, now with the counter till that also builds cups, and a test for each. Then the same change request lands on each version.',
    changeRequest: '"Every label must show the drink’s calories, as in Latte (190 kcal) for Ana."',
    before,
    beforeChanged,
    after,
    afterChanged,
    filesTouched: { before: countTouched(before, beforeChanged), after: countTouched(after, afterChanged) },
    summary:
      'Before, calories thread through every place that builds a cup: `Menu`, `Cup`, `CateringOrder`, `Till` and the test. After, they are one more piece of shared state: `DrinkTypes` supplies them, `DrinkType` prints them, and the cups never notice.',
  },
  exerciseId: 'flyweight-chess-pieces',
  visualizerIds: ['flyweight-sharing'],
  tryIt:
    'The chess set in Daily Grind’s games corner loads a 4,096-byte sprite for each of its 32 pieces. Finish the half-done refactor: write the `PieceTypes` factory, make each `Piece` hold a shared `PieceType` and its own square, and let `Board` build every piece through the factory. Design checks confirm that `PieceType` is immutable and that only the factory creates one; the animation replays the cups sharing their drink types.',
  whenToUse: {
    useWhen: [
      'You need a very large number of similar objects, and memory or load time is a measured problem.',
      'Most of each object’s state can be shared, and the rest can be passed in or kept small.',
      'The shared part can be made immutable, so one copy can safely serve everyone.',
    ],
    avoidWhen: [
      'There are only a few dozen objects. The saving is tiny and the split costs clarity, which is [[pattern-itis]].',
      'The "shared" state must change for one object but not the others. Then it is per-object state, not intrinsic state.',
      'Nobody has measured a memory problem. Build the simple version first, and profile before you split state.',
    ],
    costs: [
      'Callers must pass the extrinsic state in on every call, which makes method signatures longer.',
      'A factory and a cache to maintain, and a cache shared across threads must be [[thread-safe]].',
      'Identity surprises: two things that look separate are one object, so `==` and mutation behave differently than readers expect.',
    ],
    alternatives: [
      'Plain objects, while the count stays small.',
      'An [[enum]], when the shared values are few and known at compile time; each constant is already one shared instance.',
      'Parallel arrays or a table of primitives, when millions of tiny records make even one reference per object too costly.',
    ],
  },
  inTheJdk: [
    {
      api: '`Integer.valueOf(int)`',
      explanation:
        'In the Java Development Kit (JDK), `Integer.valueOf` always returns cached objects for -128 to 127, and autoboxing calls it. `Short`, `Byte` and `Character` document caches of their own, and `Boolean.valueOf` only ever returns `Boolean.TRUE` or `Boolean.FALSE`.',
    },
    {
      api: '`String.intern()` and string literals',
      explanation:
        'Identical string literals share one `String` object from the [[string pool]], and `intern()` returns the pooled copy of any string. Many equal strings collapse into one shared, immutable object.',
    },
  ],
  interview: {
    whenToMention:
      'When the prompt has huge numbers of near-identical objects: pieces on game boards, characters in a text editor, seats in a stadium, or tiles on a map. Bring it up once the design works and the interviewer asks about memory, and say exactly what is intrinsic and what is extrinsic.',
    sayItLikeThis: [
      'Every pawn looks the same, so I’ll put the kind, color and sprite into one immutable `PieceType` and let each `Piece` keep only its square.',
      'A small factory with a map caches the types, so 32 pieces share 12 objects, and a million pieces would still share 12.',
      'The square is extrinsic, so it is passed into `describe(square)` instead of being stored in the shared object.',
    ],
    followUps: [
      {
        q: 'What makes state intrinsic rather than extrinsic?',
        a: 'Intrinsic state is the same for every object of a kind and never changes, such as a pawn’s sprite. Extrinsic state differs per object or per moment, such as the square, and the context keeps it or passes it in.',
      },
      {
        q: 'Why must a flyweight be immutable?',
        a: 'Every user holds the same object. If one caller changed it, every other piece or cup would change too, and with threads it would also be a race.',
      },
      {
        q: 'Is the factory thread-safe?',
        a: 'Not with a plain `HashMap`. Use `ConcurrentHashMap.computeIfAbsent`, which builds each flyweight at most once per key, or create every flyweight up front so the cache is only ever read.',
      },
    ],
    redFlags: [
      'A flyweight with setters, or any field that changes after construction.',
      'Callers creating flyweights with `new` instead of asking the factory.',
      'Reaching for Flyweight for a few dozen objects, with no memory problem in sight.',
    ],
  },
  mistakes: [
    'Leaving a setter on the flyweight. One caller’s change shows up in every object that shares it.',
    'Storing extrinsic state, such as a customer or a square, in the shared object. That forces one flyweight per object and saves nothing.',
    'Comparing boxed numbers with `==`. It seems to work for small values thanks to the cache, then fails at 128.',
    'Letting code build flyweights with `new`, which quietly creates unshared copies. Keep the constructor package-private and go through the factory.',
    'Using a plain `HashMap` as the cache when several threads ask at once.',
  ],
  quiz: [
    {
      kind: 'predictOutput',
      id: 'fly-q1',
      prompt: 'Four boxed numbers and one plain `int`. What does the program print?',
      snippetId: 'flyweight-boxed-cache',
      distractors: ['true\nfalse\nfalse\ntrue', 'true\ntrue\ntrue\ntrue', 'false\nfalse\ntrue\ntrue'],
      distractorWhy: [
        '`big1 == plain` compares an `Integer` with an `int`, so Java unboxes `big1` and compares the numbers: 1000 equals 1000.',
        '1000 is outside the cached range of -128 to 127, so `big1` and `big2` are two different objects and `==` is false.',
        '100 is inside the cached range, so both boxes come from the cache and `small1 == small2` is true.',
      ],
      why: 'Small values share cached objects, so the first `==` is true and the second is false. Comparing with a primitive unboxes, and `equals` always compares values.',
    },
    {
      kind: 'spotLines',
      id: 'fly-q2',
      prompt: 'In the pain version’s `Cup`, click the fields that hold intrinsic state: the same for every cup of one drink.',
      file: unitFile(`${U}/pain`, 'Cup.java'),
      answerLines: [7, 8, 9],
      why: {
        7: 'Every latte has the drink name "Latte", so the name can be shared.',
        8: 'The price belongs to the drink, not to the cup, so every latte repeats it.',
        9: 'The icon is the heaviest field, and it is identical for every cup of one drink.',
      },
    },
    {
      kind: 'predictOutput',
      id: 'fly-q3',
      prompt: '`Glyphs` caches one `Glyph` per character, but `Glyph` has a field that can change. What does the program print?',
      snippetId: 'flyweight-shared-mutation',
      distractors: ['regular\ntrue\nregular', 'regular\nfalse\nregular', 'bold\ntrue\nbold'],
      distractorWhy: [
        '`inTitle` and `inBody` are the same object, as the second line confirms, so setting the style through one changes it for both.',
        'The factory returns the cached glyph for the second `e`, so both variables refer to one object and `==` is true.',
        '`x` is a different character, so it gets its own glyph, which still has the default style.',
      ],
      why: 'Both variables hold the one cached `e`. Changing it for the title changed it for the body too, which is why a flyweight must be immutable.',
    },
    {
      kind: 'single',
      id: 'fly-q4',
      prompt: 'A map app draws 50,000 tree markers. Which state belongs in the shared flyweight?',
      options: [
        { text: 'The tree species’ name, color and icon', correct: true, why: 'They are the same for every marker of one species and never change, so one copy can serve them all.' },
        { text: 'Each marker’s latitude and longitude', correct: false, why: 'Every marker has its own position, so it is extrinsic: keep it in the marker or pass it in.' },
        {
          text: 'Whether the user has tapped this marker',
          correct: false,
          why: 'That changes for one marker at a time. Stored in a shared object, it would mark every tree of that species as tapped.',
        },
        { text: 'The marker’s place in the drawing order', correct: false, why: 'It differs from marker to marker, so it is extrinsic state.' },
      ],
    },
    {
      kind: 'multi',
      id: 'fly-q5',
      prompt: 'Which of these hand out shared objects, the way a flyweight factory does?',
      options: [
        { text: '`Integer.valueOf(100)`', correct: true, why: 'Values from -128 to 127 always come from a cache, so every call returns the same object.' },
        { text: 'String literals such as `"latte"`', correct: true, why: 'Identical literals share one object from the string pool.' },
        { text: '`new Integer(100)`', correct: false, why: '`new` always creates a fresh object, which is one reason this constructor has been deprecated since Java 9.' },
        { text: '`new ArrayList<>()`', correct: false, why: 'Each call makes a new, mutable list. Sharing one would let a single caller’s additions show up for everyone.' },
      ],
    },
  ],
  takeaways: [
    'Flyweight splits state into intrinsic state, shared by many objects, and extrinsic state, kept by each object or passed in.',
    'A factory with a cache hands out one immutable flyweight per key, and nobody else calls new.',
    'Use it when the object count is huge and memory is a measured problem; for a few dozen objects it is complexity for nothing.',
  ],
  deeper: [
    {
      title: 'thread safety',
      blocks: [
        {
          kind: 'prose',
          md: 'The `HashMap` in `DrinkTypes` is fine on one thread. If many threads ask the factory at once, use `ConcurrentHashMap` and its `computeIfAbsent`, which builds each flyweight at most once per key. The flyweights themselves need no locks: they are immutable, and immutable objects are [[thread-safe]] to share.',
        },
      ],
    },
    {
      title: 'a cache that never shrinks',
      blocks: [
        {
          kind: 'prose',
          md: 'A flyweight cache keeps every key it has ever seen. That is fine for three drinks or twelve chess pieces, but a cache keyed by user input can grow without limit. Then bound it, or build the full set up front from a closed list, such as an [[enum]].',
        },
      ],
    },
    {
      title: 'enums, records and the classic form',
      blocks: [
        {
          kind: 'prose',
          md: 'When the shared values are known at compile time, an [[enum]] is a ready-made flyweight factory: each constant is created once, and `valueOf` looks it up. A [[record]] can hold intrinsic state too, but a record hands out its array fields as they are, so a byte array still needs a [[defensive copy]]. Before Java 8 added `computeIfAbsent`, the factory was a `get`, a null check and a `put`.',
        },
      ],
    },
    {
      title: 'Flyweight next to Singleton and Object Pool',
      blocks: [
        {
          kind: 'table',
          columns: ['Pattern', 'How many instances', 'Who uses an instance'],
          rows: [
            ['Singleton', 'One in total', 'Everyone, at the same time'],
            ['Flyweight', 'One per key, such as one per drink', 'Everyone with that key, at the same time; it never changes'],
            ['Object Pool', 'A fixed set of reusable objects', 'One borrower at a time, who gives it back'],
          ],
          caption: 'Three ways to avoid making new objects, with different sharing rules.',
        },
      ],
    },
  ],
  flashcards: [
    { front: 'What problem does the Flyweight pattern solve?', back: 'Huge numbers of similar objects, each carrying its own copy of the same data. The shared part moves into a few objects that everyone references.' },
    { front: 'Intrinsic versus extrinsic state?', back: 'Intrinsic: the same for every object of a kind, and shared, such as a drink’s icon. Extrinsic: differs per object or moment, and kept by the context or passed in, such as the customer.' },
    { front: 'Why must a flyweight be immutable?', back: 'Every user holds the same object, so one change would show up everywhere.' },
    { front: 'What does the flyweight factory do?', back: 'It caches one flyweight per key and returns the cached one on every later request, so nobody creates copies with new.' },
    { front: 'Which values does Integer.valueOf always cache?', back: '-128 to 127. That is why == on two boxed 100s is true and on two boxed 1000s is false.' },
    { front: 'Flyweight versus Singleton?', back: 'A Singleton has one instance in total. A flyweight factory has one instance per key, such as one per drink.' },
    { front: 'When is Flyweight not worth it?', back: 'When there are only a few dozen objects, or when nobody has measured a memory problem.' },
  ],
  glossaryTerms: [
    'flyweight-pattern',
    'intrinsic-state',
    'extrinsic-state',
    'structural-pattern',
    'immutable',
    'defensive-copy',
    'factory',
    'identity',
    'reference-equality',
    'autoboxing',
    'string-pool',
    'thread-safe',
    'enum',
    'record',
    'pattern-itis',
    'design-pattern',
  ],
  related: ['singleton', 'object-pool', 'composite', 'immutability-records', 'references-aliasing', 'enums-with-behavior'],
};

export default flyweightLesson;
