import type { ObjectMemoryPreset, StandardLesson, UmlDiagram } from '../types';
import { countTouched, unitFile, unitFiles, unitOutput } from '../java';

const U = 'lessons/lesson-2-5-uml-class-diagrams';
const EX = `${U}/example`;

/** Step 1: one class and its three compartments. */
const compartmentsDiagram: UmlDiagram = {
  classes: [
    {
      id: 'drink',
      name: 'Drink',
      kind: 'class',
      x: 2,
      y: 2,
      fields: [
        { visibility: '+', name: 'MAX_SIZE_ML', type: 'int', isStatic: true, isFinal: true },
        { visibility: '-', name: 'SMALL_ML', type: 'int', isStatic: true, isFinal: true },
        { visibility: '-', name: 'sizeMl', type: 'int', isFinal: true },
      ],
      methods: [
        { visibility: '+', name: 'Drink', params: 'name: String, priceCents: long, sizeMl: int', returns: '' },
        { visibility: '+', name: 'small', params: 'name: String, priceCents: long', returns: 'Drink', isStatic: true },
        { visibility: '+', name: 'label', params: '', returns: 'String' },
      ],
    },
  ],
  relations: [],
};

/** Step 2: all four visibilities on one class. */
const visibilityDiagram: UmlDiagram = {
  classes: [
    {
      id: 'item',
      name: 'MenuItem',
      kind: 'abstract',
      x: 2,
      y: 2,
      fields: [
        { visibility: '#', name: 'name', type: 'String', isFinal: true },
        { visibility: '-', name: 'priceCents', type: 'long', isFinal: true },
      ],
      methods: [
        { visibility: '#', name: 'MenuItem', params: 'name: String, priceCents: long', returns: '' },
        { visibility: '+', name: 'priceCents', params: '', returns: 'long' },
        { visibility: '+', name: 'priceWith', params: 'discount: Discount', returns: 'long' },
        { visibility: '+', name: 'label', params: '', returns: 'String', isAbstract: true },
        { visibility: '~', name: 'staffPriceCents', params: '', returns: 'long' },
      ],
    },
  ],
  relations: [],
};

/** Step 3: abstract class, interface, and the arrows between them. */
const kindsDiagram: UmlDiagram = {
  classes: [
    {
      id: 'item',
      name: 'MenuItem',
      kind: 'abstract',
      x: 2,
      y: 2,
      fields: [
        { visibility: '#', name: 'name', type: 'String', isFinal: true },
        { visibility: '-', name: 'priceCents', type: 'long', isFinal: true },
      ],
      methods: [
        { visibility: '+', name: 'priceWith', params: 'discount: Discount', returns: 'long' },
        { visibility: '+', name: 'label', params: '', returns: 'String', isAbstract: true },
      ],
    },
    {
      id: 'drink',
      name: 'Drink',
      kind: 'class',
      x: 2,
      y: 28,
      fields: [{ visibility: '-', name: 'sizeMl', type: 'int', isFinal: true }],
      methods: [{ visibility: '+', name: 'label', params: '', returns: 'String' }],
    },
    {
      id: 'discount',
      name: 'Discount',
      kind: 'interface',
      x: 60,
      y: 2,
      fields: [],
      methods: [{ visibility: '+', name: 'apply', params: 'priceCents: long', returns: 'long', isAbstract: true }],
    },
    {
      id: 'happy',
      name: 'HappyHour',
      kind: 'class',
      x: 60,
      y: 28,
      fields: [],
      methods: [{ visibility: '+', name: 'apply', params: 'priceCents: long', returns: 'long' }],
    },
  ],
  relations: [
    { id: 'r-drink', from: 'drink', to: 'item', kind: 'inheritance' },
    { id: 'r-happy', from: 'happy', to: 'discount', kind: 'realization' },
    { id: 'r-discount', from: 'item', to: 'discount', kind: 'dependency', label: '«use»', field: 'discount' },
  ],
};

/** Step 5: a generic class and the type its parameter is bounded by. */
const genericDiagram: UmlDiagram = {
  classes: [
    {
      id: 'menu',
      name: 'Menu',
      kind: 'class',
      typeParams: 'T extends MenuItem',
      x: 2,
      y: 2,
      fields: [{ visibility: '-', name: 'items', type: 'List<T>', isFinal: true }],
      methods: [
        { visibility: '+', name: 'add', params: 'item: T', returns: 'void' },
        { visibility: '+', name: 'cheapest', params: '', returns: 'Optional<T>' },
        { visibility: '+', name: 'labels', params: '', returns: 'List<String>' },
      ],
    },
    {
      id: 'item',
      name: 'MenuItem',
      kind: 'abstract',
      x: 48,
      y: 2,
      fields: [],
      methods: [
        { visibility: '+', name: 'priceCents', params: '', returns: 'long' },
        { visibility: '+', name: 'label', params: '', returns: 'String', isAbstract: true },
      ],
    },
  ],
  relations: [{ id: 'r-items', from: 'menu', to: 'item', kind: 'association', navigable: true, toMultiplicity: '*', label: 'items', field: 'items' }],
};

/** Step 4: one static counter shared by every Drink object. */
export const staticCounterPreset: ObjectMemoryPreset = {
  title: 'One static counter, many drinks',
  code: [
    'Drink latte = new Drink("Latte", 450);',
    'Drink mocha = new Drink("Mocha", 500);',
    'till.ring(latte);   // Drink.sold++',
    'till.ring(mocha);   // Drink.sold++',
  ],
  steps: [
    {
      line: 0,
      stack: [{ name: 'latte', type: 'Drink', value: { kind: 'ref', to: '#1' } }],
      heap: [
        { id: 'statics', type: 'Drink (static)', fields: [{ name: 'sold', text: '0' }] },
        { id: '#1', type: 'Drink', fields: [{ name: 'name', text: '"Latte"' }, { name: 'priceCents', text: '450' }] },
      ],
      caption: 'The class has its static field before any object exists: one sold counter. new Drink makes the first object, with its own name and price.',
    },
    {
      line: 1,
      stack: [
        { name: 'latte', type: 'Drink', value: { kind: 'ref', to: '#1' } },
        { name: 'mocha', type: 'Drink', value: { kind: 'ref', to: '#2' } },
      ],
      heap: [
        { id: 'statics', type: 'Drink (static)', fields: [{ name: 'sold', text: '0' }] },
        { id: '#1', type: 'Drink', fields: [{ name: 'name', text: '"Latte"' }, { name: 'priceCents', text: '450' }] },
        { id: '#2', type: 'Drink', fields: [{ name: 'name', text: '"Mocha"' }, { name: 'priceCents', text: '500' }] },
      ],
      caption: 'A second drink gets its own name and price, but not its own counter. There is still exactly one sold.',
    },
    {
      line: 2,
      stack: [
        { name: 'latte', type: 'Drink', value: { kind: 'ref', to: '#1' } },
        { name: 'mocha', type: 'Drink', value: { kind: 'ref', to: '#2' } },
      ],
      heap: [
        { id: 'statics', type: 'Drink (static)', fields: [{ name: 'sold', text: '1' }] },
        { id: '#1', type: 'Drink', fields: [{ name: 'name', text: '"Latte"' }, { name: 'priceCents', text: '450' }] },
        { id: '#2', type: 'Drink', fields: [{ name: 'name', text: '"Mocha"' }, { name: 'priceCents', text: '500' }] },
      ],
      caption: 'Ringing up the latte adds one to Drink.sold, the counter that belongs to the class, not to the latte.',
    },
    {
      line: 3,
      stack: [
        { name: 'latte', type: 'Drink', value: { kind: 'ref', to: '#1' } },
        { name: 'mocha', type: 'Drink', value: { kind: 'ref', to: '#2' } },
      ],
      heap: [
        { id: 'statics', type: 'Drink (static)', fields: [{ name: 'sold', text: '2' }] },
        { id: '#1', type: 'Drink', fields: [{ name: 'name', text: '"Latte"' }, { name: 'priceCents', text: '450' }] },
        { id: '#2', type: 'Drink', fields: [{ name: 'name', text: '"Mocha"' }, { name: 'priceCents', text: '500' }] },
      ],
      caption: 'The mocha adds to the same counter. That is what the underline means: one copy, shared by every drink, so there is nowhere to keep a count per drink.',
    },
  ],
};

/** The UML builder drill: draw the diagram for the gift card code. */
const giftCardTarget: UmlDiagram = {
  classes: [
    {
      id: 'redeemable',
      name: 'Redeemable',
      kind: 'interface',
      x: 52,
      y: 2,
      fields: [],
      methods: [{ visibility: '+', name: 'redeem', params: 'amountCents: long', returns: 'long', isAbstract: true }],
    },
    {
      id: 'card',
      name: 'Card',
      kind: 'abstract',
      x: 2,
      y: 2,
      fields: [{ visibility: '#', name: 'number', type: 'String', isFinal: true }],
      methods: [
        { visibility: '#', name: 'Card', params: 'number: String', returns: '' },
        { visibility: '+', name: 'describe', params: '', returns: 'String', isAbstract: true },
      ],
    },
    {
      id: 'gift',
      name: 'GiftCard',
      kind: 'class',
      x: 20,
      y: 30,
      fields: [
        { visibility: '+', name: 'MAX_BALANCE_CENTS', type: 'long', isStatic: true, isFinal: true },
        { visibility: '-', name: 'balanceCents', type: 'long' },
      ],
      methods: [
        { visibility: '+', name: 'GiftCard', params: 'number: String, balanceCents: long', returns: '' },
        { visibility: '+', name: 'redeem', params: 'amountCents: long', returns: 'long' },
        { visibility: '+', name: 'describe', params: '', returns: 'String' },
      ],
    },
  ],
  relations: [
    { id: 'r-extends', from: 'gift', to: 'card', kind: 'inheritance' },
    { id: 'r-implements', from: 'gift', to: 'redeemable', kind: 'realization' },
  ],
};

const MENU_ORDER = ['Drink.java', 'SalesLedger.java', 'Till.java', 'DeliveryApp.java', 'Main.java', 'SalesTest.java', 'SalesLedgerTest.java', 'PerDrinkSalesTest.java'];

const before = unitFiles(`${U}/before`, { order: MENU_ORDER });
const beforeChanged = unitFiles(`${U}/before-changed`, { order: MENU_ORDER });
const after = unitFiles(`${U}/after`, { order: MENU_ORDER });
const afterChanged = unitFiles(`${U}/after-changed`, { order: MENU_ORDER });

export const umlClassDiagramsLesson: StandardLesson = {
  id: 'uml-class-diagrams',
  module: 'm2',
  order: 5,
  number: '2.5',
  title: 'Reading and drawing UML class diagrams',
  idea: 'A class diagram packs a design into a few boxes and symbols, and every symbol (the compartments, + - # ~, underlines, italics and stereotypes) maps to exactly one thing in Java.',
  minutes: 13,
  prerequisites: ['relationships', 'multiplicity', 'encapsulation'],
  outcomes: [
    'Read every symbol on a class diagram: compartments, visibility, static, abstract, interfaces and generics.',
    'Draw the diagram for a piece of Java code, and write the Java that a diagram describes.',
    'Spot design smells, such as public or shared mutable fields, straight from the diagram.',
  ],
  analogy: {
    title: 'The symbols on a floor plan',
    body: 'A floor plan uses a handful of symbols: a gap in a wall with an arc is a door that swings, a thin double line is a window, a dashed line is something overhead. Once you know the legend, you can read any architect’s plan in a minute, and you can spot a door that opens into a wall. A class diagram works the same way for code.',
  },
  pain: {
    story:
      "Daily Grind's first developer wrote `Drink` with every field public and one static counter, `sold`, that both the till and the delivery app bump. It works: the report at closing time prints the day's total. Draw it as a class diagram and two things jump out: a `+` in front of every field, and `sold` underlined, which means one copy for the whole class. Nobody drew it, so nobody noticed.",
    code: unitFiles(`${U}/pain`, { order: MENU_ORDER }),
    changeRequest: '"Show how many of each drink we sell, not one number for everything."',
    hurts: [
      '`sold` is static, one counter shared by every drink, so a count per drink means changing `Drink` itself.',
      '`Till` and `DeliveryApp` each write `Drink.sold++` themselves, so both change too, and so does the test that resets the counter.',
      'Every field is public, so any class can change `priceCents` or reset `sold`, and nothing says which class is in charge of either.',
    ],
  },
  steps: [
    {
      title: 'Three compartments: name, fields, methods',
      md: 'A Unified Modeling Language (UML) [[class diagram]] draws each class as a box with three [[compartment|compartments]]: the name on top, the [[field|fields]] in the middle, and the [[method|methods]] at the bottom. Each member reads name first, then a colon and the type: `- sizeMl: int` is a private int field, and `+ label(): String` is a public method that returns a `String`. Constructors appear as methods named after the class, with no return type. You may leave out members that do not matter for your point, because a diagram is a view of the code, not a copy of it.',
      diagram: {
        kind: 'umlCode',
        title: 'The Drink class and its compartments',
        diagram: compartmentsDiagram,
        files: unitFiles(EX, { only: ['Drink.java'] }),
        caption: 'Name, fields, methods. Hover the class to see the code it stands for.',
      },
    },
    {
      title: 'Visibility: + - # ~',
      md: 'The symbol before each member is its [[visibility marker]], and each one maps to a Java [[access modifier]]: `+` is [[public]], `-` is [[private]], `#` is [[protected]], and `~` is [[package-private]], the access you get when you write no modifier. A healthy class shows mostly `-` fields and `+` methods. A column of `+` fields is the first thing to question in a review.',
      diagram: {
        kind: 'umlCode',
        title: 'MenuItem with all four visibilities',
        diagram: visibilityDiagram,
        files: unitFiles(EX, { only: ['MenuItem.java'] }),
        caption: 'One member of each visibility: # name, - priceCents, + priceCents() and ~ staffPriceCents().',
      },
    },
    {
      title: 'Abstract classes and interfaces',
      md: 'An [[abstract class]] has its name in *italics*, usually with «abstract» above it, and its [[abstract method|abstract methods]] are in italics too. An [[interface]] carries the [[stereotype]] «interface» above its name. Children point at their parent with a hollow triangle: a solid line for `extends`, a dashed line for `implements`, exactly as in lesson 2.3.',
      diagram: {
        kind: 'umlCode',
        title: 'MenuItem, Drink, Discount and HappyHour',
        diagram: kindsDiagram,
        files: unitFiles(EX, { only: ['MenuItem.java', 'Drink.java', 'Discount.java', 'HappyHour.java'] }),
        caption: 'Italics mark what is abstract; «interface» marks the interface. The dashed «use» arrow is the Discount parameter of priceWith.',
      },
    },
    {
      title: 'Underlined means static',
      md: 'A [[static member|static member]] belongs to the class, not to any one object, and UML underlines it. In the diagram of `Drink`, the constant `MAX_SIZE_ML` and the factory method `small` are underlined. An underlined field that can change deserves a hard look, because every object shares the one copy: step through the old `Drink.sold` counter to see it happen.',
      diagram: { kind: 'visualizer', id: 'object-memory', preset: staticCounterPreset, caption: 'Two drinks, one static counter.' },
      callout: {
        tone: 'simplification',
        md: 'The picture draws the static field as its own box. In the Java Virtual Machine (JVM), static fields are stored with the class rather than inside any object; however many drinks you create, there is exactly one `sold`.',
      },
    },
    {
      title: 'Generics, and the legend',
      md: 'A [[generics|generic]] class shows its [[type parameter|type parameters]] with its name, as in `Menu<T extends MenuItem>`; standard UML draws them in a small dashed box at the top-right corner, and many tools simply write them inline. Inside the class, fields and methods use `T` like any other type. When a symbol is unfamiliar, open the UML legend, one click away on every diagram in this app.',
      diagram: {
        kind: 'umlCode',
        title: 'A generic Menu of menu items',
        diagram: genericDiagram,
        files: unitFiles(EX, { only: ['Menu.java', 'MenuItem.java'] }),
        caption: 'T is bounded by MenuItem, so the items field points at MenuItem with a * multiplicity.',
      },
    },
  ],
  example: {
    intro: 'Five types and a driver that use every symbol from this lesson: an interface, an abstract class, a static constant and factory, all four visibilities, and a generic class. Switch the diagrams between UML style and Java style to see each symbol become a keyword.',
    files: unitFiles(EX, { order: ['Discount.java', 'HappyHour.java', 'MenuItem.java', 'Drink.java', 'Menu.java', 'Main.java'] }),
    mainClass: 'dailygrind.menu.Main',
    lineNotes: {
      'dailygrind/menu/Discount.java:4': 'An interface: drawn with «interface» above the name. Its one method is abstract.',
      'dailygrind/menu/HappyHour.java:4': 'implements: a dashed line with a hollow triangle from HappyHour to Discount.',
      'dailygrind/menu/MenuItem.java:6': 'An abstract class: the name is drawn in italics, with «abstract» above it.',
      'dailygrind/menu/MenuItem.java:7': '# name: String. Protected, so the Drink subclass can read it directly.',
      'dailygrind/menu/MenuItem.java:8': '- priceCents: long. Private: subclasses go through priceCents() like everyone else.',
      'dailygrind/menu/MenuItem.java:10': 'A protected constructor: only subclasses can call it, which suits an abstract class.',
      'dailygrind/menu/MenuItem.java:19': 'Discount is only a parameter here, so the diagram shows a dashed dependency arrow, not an association.',
      'dailygrind/menu/MenuItem.java:23': 'An abstract method, drawn in italics. Every concrete subclass must implement it.',
      'dailygrind/menu/MenuItem.java:25': 'No modifier means package-private, drawn ~. Main can call it because it is in the same package.',
      'dailygrind/menu/Drink.java:5': '+ MAX_SIZE_ML: int, underlined: one public constant for the whole class.',
      'dailygrind/menu/Drink.java:18': 'A static factory method, also underlined. You call it on the class: Drink.small(...).',
      'dailygrind/menu/Drink.java:24': 'name is readable here because MenuItem made it protected.',
      'dailygrind/menu/Menu.java:9': 'The type parameter belongs with the name: Menu<T extends MenuItem>.',
      'dailygrind/menu/Menu.java:10': '- items: List<T>. The field uses T like any other type.',
      'dailygrind/menu/Main.java:6': 'Menu<Drink> fills in T, so cheapest() returns an Optional<Drink>.',
      'dailygrind/menu/Main.java:15': 'Static members are read through the class name, not through an object.',
    },
    output: unitOutput(EX),
    notes: [
      {
        tone: 'javaNote',
        md: 'UML style and Java style say the same thing: `- sizeMl: int` is `private final int sizeMl;`, and an underlined `+ small(...)` is `public static Drink small(...)`. In an interview either style is fine, as long as you stay consistent.',
      },
    ],
  },
  beforeAfter: {
    intro: 'Here is the sales count written both ways: public fields with a static counter that every caller bumps, and a `SalesLedger` that owns the count behind private fields. Then apply the same change request to each.',
    changeRequest: '"Count sales per drink, not one number for everything."',
    before,
    beforeChanged,
    after,
    afterChanged,
    filesTouched: { before: countTouched(before, beforeChanged), after: countTouched(after, afterChanged) },
    summary:
      'Before, a count per drink edits `Drink.java`, `Till.java`, `DeliveryApp.java` and `SalesTest.java`, because every one of them touched the static counter. After, only `SalesLedger.java` changes, because it is the one class that knows how sales are stored, and a new test covers the per-drink counts.',
  },
  exerciseId: 'uml-class-diagrams-implement',
  visualizerIds: ['object-memory'],
  tryIt:
    'Two drills, one in each direction. In the builder, draw the class diagram for the gift card code, members and all; the checker compares every symbol. Then the Java exercise goes the other way: make a teammate’s code match a rewards diagram, symbol by symbol, with design checks reading each modifier through [[reflection]].',
  tryItBlocks: [
    {
      kind: 'umlBuilder',
      task: {
        id: 'uml-builder-gift-cards',
        title: 'Draw the gift card classes',
        prompt:
          'Draw the class diagram for this code, members and all. Pick the right card for each type, the right visibility symbol for each member, underline what is static, mark what is abstract, and connect the classes with the correct arrows.',
        given: unitFiles(`${U}/builder`, { order: ['Redeemable.java', 'Card.java', 'GiftCard.java'] }),
        palette: ['Redeemable', 'Card', 'GiftCard'],
        target: giftCardTarget,
        hints: {
          'r-extends': 'GiftCard extends Card: a solid line with a hollow triangle at Card. A dashed line would mean implements.',
          'r-implements': 'GiftCard implements Redeemable: a dashed line with a hollow triangle at the interface. A solid line would mean extends.',
        },
        checkMembers: true,
      },
    },
  ],
  whenToUse: {
    useWhen: [
      'Draw a class diagram early in a design interview, before code, so you and the interviewer agree on the classes and arrows.',
      'Draw one when reviewing a change that adds classes or relationships; the arrows show coupling that a diff hides.',
      'Use one to explain a design to someone new in two minutes, instead of a tour of ten files.',
    ],
    avoidWhen: [
      'Leave out members that do not matter for the point. A diagram with every getter is the code, drawn badly.',
      'Avoid diagrams of more than about nine classes; split them by feature instead.',
      'Do not keep a hand-drawn diagram as the only truth about a living codebase. It drifts; keep it small, or generate it from the code.',
    ],
    costs: [
      'Every member you draw is a detail to keep in step with the code.',
      'Precise notation takes practice: a wrong arrowhead or a missing underline tells the reader something false.',
      'A class diagram shows structure, not behavior over time; that needs a sequence diagram, the next lesson.',
    ],
    alternatives: [
      'A list of classes with one line of responsibility each, when the relationships are obvious.',
      'A [[sequence diagram]], when the question is who calls whom, and in what order.',
      'The code itself, with good names, once the design has settled.',
    ],
    comparison: {
      caption: 'Every symbol from this lesson and the Java it stands for.',
      columns: ['Notation', 'Meaning', 'Java'],
      rows: [
        ['+ name', 'Public member', 'public'],
        ['- name', 'Private member', 'private'],
        ['# name', 'Protected member', 'protected'],
        ['~ name', 'Package-private member', 'no modifier'],
        ['Underlined member', 'Static member', 'static'],
        ['Italic name', 'Abstract class or method', 'abstract'],
        ['«interface»', 'Interface', 'interface'],
        ['«enum», «record»', 'Enum or record', 'enum, record'],
        ['Name<T>', 'Generic type', 'class Name<T>'],
      ],
    },
  },
  inTheJdk: [
    {
      api: '`AbstractList.modCount`',
      explanation:
        'In the Java Development Kit (JDK), `java.util.AbstractList` declares `protected transient int modCount`. On a diagram that is `# modCount: int`: subclasses such as `ArrayList` update it, and outside code cannot see it.',
    },
    {
      api: '`Integer.MAX_VALUE` and `Integer.parseInt`',
      explanation: 'A public static final field and a public static method. On a class diagram of `Integer`, both are underlined: `+ MAX_VALUE: int` and `+ parseInt(s: String): int`.',
    },
    {
      api: '`AbstractList`, `List` and `ArrayList`',
      explanation: '`AbstractList` is an abstract class (italic name) that supplies shared code, and `List` is an interface (marked «interface»). `ArrayList` extends the first and implements the second.',
    },
    {
      api: '`Map<K, V>`',
      explanation: 'A generic interface with two type parameters. A diagram names it `Map<K, V>`, and a field typed `Map<String, Drink>` fills them in.',
    },
  ],
  interview: {
    whenToMention:
      'Draw the class diagram right after clarifying the requirements, before any code, and update it as the design changes. Interviewers read the notation: wrong arrowheads or missing symbols suggest you are guessing.',
    sayItLikeThis: [
      "I'll draw the classes first: names, then the key fields and methods. I'll leave the getters out to keep it readable.",
      '`MenuItem` is abstract, so its name is in italics, and `label()` is italic because every subclass must implement it.',
      '`MAX_SIZE_ML` is underlined because it is static: one constant for the whole class.',
    ],
    followUps: [
      {
        q: 'What is the difference between # and ~?',
        a: '# is protected: visible to subclasses, and in Java to the same package as well. ~ is package-private: visible only inside the package, which is what Java gives you when you write no modifier.',
      },
      {
        q: 'How much detail should a class diagram have in an interview?',
        a: 'Enough to show the design decisions: the classes, the fields that create relationships, the public methods that matter, and correct arrows with multiplicities. Getters, setters and private helpers usually stay out.',
      },
      {
        q: 'How do you show a class that extends one class and implements an interface?',
        a: 'Two arrows leave the class: a solid line with a hollow triangle to the parent class, and a dashed line with a hollow triangle to the interface.',
      },
    ],
    redFlags: [
      'Mixing up the arrows for extends and implements, or putting a diamond at the wrong end.',
      'A diagram where every field is public.',
      'Drawing every getter and setter until the important classes disappear.',
      'No way to tell which classes are interfaces or abstract.',
    ],
  },
  mistakes: [
    'Mixing styles in one diagram. Pick `- sizeMl: int` or `private int sizeMl;` and stay consistent.',
    'Forgetting to underline static members, so a shared counter looks like data each object owns.',
    'Leaving abstract classes and methods in plain text, so readers think they can create a `MenuItem`.',
    'Using `#` for package-private. `#` is protected; package-private is `~`.',
    'Drawing a type parameter as a separate class instead of writing it with the name, as in `Menu<T extends MenuItem>`.',
  ],
  quiz: [
    {
      kind: 'predictOutput',
      id: 'uml-q1',
      prompt: 'In the class diagram of `Cup`, `made` is underlined and `refills` is not. What does this print?',
      snippetId: 'uml-class-diagrams-static-counter',
      distractors: ['1 2 1', '2 3 3', '1 1 1'],
      distractorWhy: [
        '`made` is static, so both constructors add to the same counter: 2, not 1.',
        '`refills` is an instance field: each cup counts its own refills, 2 and 1, not a shared 3.',
        '`made` counts both cups, and cup a was refilled twice.',
      ],
      why: '`made` is one counter for the class, so two cups make it 2. Each cup has its own `refills`: 2 for a and 1 for b.',
    },
    {
      kind: 'single',
      id: 'uml-q2',
      prompt: 'What does the member `# name: String` mean?',
      options: [
        { text: 'A protected field called name, of type String', correct: true, why: '# is protected, and the type follows the colon.' },
        { text: 'A private field called name', correct: false, why: 'Private is written with -, not #.' },
        { text: 'A static field called name', correct: false, why: 'Static members are underlined; # is about visibility.' },
        { text: 'A package-private field called name', correct: false, why: 'Package-private is written with ~.' },
      ],
    },
    {
      kind: 'single',
      id: 'uml-q3',
      prompt: 'A class name is in italics, and so is one of its methods. What should the Java look like?',
      options: [
        { text: 'An abstract class with an abstract method', correct: true, why: 'Italics mark what is abstract, for classes and methods alike.' },
        { text: 'An interface', correct: false, why: 'An interface is marked with the «interface» stereotype, not with italics alone.' },
        { text: 'A final class', correct: false, why: 'UML has no italics for final. A final class is the opposite of abstract: it cannot be extended at all.' },
        { text: 'A class with a static method', correct: false, why: 'Static members are underlined, not italic.' },
      ],
    },
    {
      kind: 'multi',
      id: 'uml-q4',
      prompt: 'Which of these belong in the method compartment of `Drink`, written in UML style?',
      options: [
        { text: '`+ label(): String`', correct: true, why: 'A public method that returns a String, in UML order: name, then colon and type.' },
        { text: '`+ small(name: String, priceCents: long): Drink`, underlined', correct: true, why: 'small is a static factory method, so it is underlined.' },
        { text: '`+ Drink(name: String, priceCents: long, sizeMl: int)`', correct: true, why: 'Constructors appear as methods named after the class, with no return type.' },
        { text: '`public String label()`', correct: false, why: 'That is Java style. In UML style the return type comes after a colon.' },
      ],
    },
    {
      kind: 'spotLines',
      id: 'uml-q5',
      prompt: 'Click the lines of `MenuItem` that its class diagram marks with `#`.',
      file: unitFile(EX, 'MenuItem.java'),
      answerLines: [7, 10],
      why: {
        7: 'The name field is protected: `# name: String`.',
        10: 'The constructor is protected: `# MenuItem(name: String, priceCents: long)`.',
      },
    },
  ],
  takeaways: [
    'A class box has three compartments, and each member reads visibility, name, then a colon and the type.',
    '+ - # ~ mean public, private, protected and package-private; underlined means static, and italics mean abstract.',
    'A diagram is a view: show what the reader needs, and get every symbol exactly right.',
  ],
  deeper: [
    {
      title: 'records, enums and sealed types on a diagram',
      blocks: [
        {
          kind: 'prose',
          md: 'A [[record]] gets the «record» stereotype, with its components drawn as private final fields and accessors. An [[enum]] gets «enum», with its constants in their own compartment. UML has no symbol for a [[sealed-type|sealed]] type, so draw the permitted subclasses and add a note, or a «sealed» label your team agrees on.',
        },
        {
          kind: 'prose',
          md: 'In the before and after, `Drink` became a record, which needs Java 16. On older Java, write it as a final class with private final fields, a constructor, accessors, and `equals`, `hashCode` and `toString`, as lesson 2.3 shows in its Go deeper panel.',
        },
      ],
    },
    {
      title: 'thread safety: underlined fields are shared',
      blocks: [
        {
          kind: 'prose',
          md: 'A static field that can change is shared by every thread, not just every object. Two tills ringing up drinks at once can both read `Drink.sold` as 7 and both write 8, losing a sale, because `sold++` is a read, an add and a write. On a class diagram, an underlined field without `{readOnly}` is the first place to look for that kind of bug; lesson 9.3 covers it in depth.',
        },
      ],
    },
    {
      title: 'variations: how much to draw',
      blocks: [
        {
          kind: 'prose',
          md: 'Three levels of detail are common. A conceptual sketch shows class names and arrows only. A design diagram adds the fields that create relationships and the public methods, which is the right level for most interviews. A full implementation diagram shows every member and is usually better generated from code than drawn by hand.',
        },
      ],
    },
  ],
  flashcards: [
    { front: 'What are the three compartments of a UML class box?', back: 'The name, the fields and the methods, from top to bottom.' },
    { front: 'What do + - # ~ mean?', back: 'Public, private, protected and package-private.' },
    { front: 'How does UML show a static member?', back: 'Underlined.' },
    { front: 'How does UML show an abstract class or method?', back: 'Its name in italics, often with «abstract» above a class name.' },
    { front: 'How does UML mark an interface?', back: 'With the stereotype «interface» above its name.' },
    { front: 'How is a generic class drawn?', back: 'With its type parameters by the name, such as Menu<T extends MenuItem>; standard UML uses a small dashed box at the top-right corner.' },
    { front: 'Why is an underlined field that can change a warning sign?', back: 'It is one value shared by every object and every thread, so any code can change it for everyone.' },
  ],
  glossaryTerms: [
    'class-diagram',
    'compartment',
    'visibility-marker',
    'access-modifier',
    'public',
    'private',
    'protected',
    'package-private',
    'abstract-class',
    'abstract-method',
    'interface',
    'stereotype',
    'static-member',
    'generics',
    'type-parameter',
    'uml',
    'record',
    'enum',
    'sealed-type',
    'reflection',
  ],
  related: ['relationships', 'multiplicity', 'sequence-diagrams', 'abstract-vs-interface', 'generics', 'encapsulation'],
};

export default umlClassDiagramsLesson;
