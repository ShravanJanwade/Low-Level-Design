import type { PatternScenePreset, SequenceSpec, StandardLesson, UmlDiagram } from '../types';
import { countTouched, unitFile, unitFiles, unitOutput } from '../java';

const U = 'lessons/lesson-6-2-decorator';

/** The Decorator structure: AddOn is a Drink and holds a Drink; each add-on extends AddOn. */
export const decoratorDiagram: UmlDiagram = {
  classes: [
    {
      id: 'espresso',
      name: 'Espresso',
      kind: 'class',
      x: 2,
      y: 2,
      fields: [{ visibility: '-', name: 'PRICE_CENTS', type: 'long', isStatic: true, isFinal: true }],
      methods: [
        { visibility: '+', name: 'priceCents', params: '', returns: 'long' },
        { visibility: '+', name: 'description', params: '', returns: 'String' },
      ],
    },
    {
      id: 'drink',
      name: 'Drink',
      kind: 'interface',
      x: 36,
      y: 2,
      fields: [],
      methods: [
        { visibility: '+', name: 'priceCents', params: '', returns: 'long', isAbstract: true },
        { visibility: '+', name: 'description', params: '', returns: 'String', isAbstract: true },
      ],
    },
    {
      id: 'addon',
      name: 'AddOn',
      kind: 'abstract',
      x: 52,
      y: 26,
      fields: [{ visibility: '-', name: 'inner', type: 'Drink', isFinal: true }],
      methods: [
        { visibility: '#', name: 'AddOn', params: 'inner: Drink', returns: '' },
        { visibility: '+', name: 'priceCents', params: '', returns: 'long' },
        { visibility: '+', name: 'description', params: '', returns: 'String' },
      ],
    },
    {
      id: 'oat',
      name: 'OatMilk',
      kind: 'class',
      x: 28,
      y: 52,
      fields: [{ visibility: '-', name: 'PRICE_CENTS', type: 'long', isStatic: true, isFinal: true }],
      methods: [{ visibility: '+', name: 'priceCents', params: '', returns: 'long' }],
    },
    {
      id: 'syrup',
      name: 'VanillaSyrup',
      kind: 'class',
      x: 53,
      y: 52,
      fields: [{ visibility: '-', name: 'PRICE_CENTS', type: 'long', isStatic: true, isFinal: true }],
      methods: [{ visibility: '+', name: 'priceCents', params: '', returns: 'long' }],
    },
    {
      id: 'whip',
      name: 'WhippedCream',
      kind: 'class',
      x: 78,
      y: 52,
      fields: [{ visibility: '-', name: 'PRICE_CENTS', type: 'long', isStatic: true, isFinal: true }],
      methods: [{ visibility: '+', name: 'priceCents', params: '', returns: 'long' }],
    },
  ],
  relations: [
    { id: 'r-espresso', from: 'espresso', to: 'drink', kind: 'realization' },
    { id: 'r-addon', from: 'addon', to: 'drink', kind: 'realization' },
    {
      id: 'wraps',
      from: 'addon',
      to: 'drink',
      kind: 'association',
      navigable: true,
      label: 'inner',
      toMultiplicity: '1',
      fromSide: 'top',
      toSide: 'right',
      field: 'inner',
    },
    { id: 'r-oat', from: 'oat', to: 'addon', kind: 'inheritance' },
    { id: 'r-syrup', from: 'syrup', to: 'addon', kind: 'inheritance' },
    { id: 'r-whip', from: 'whip', to: 'addon', kind: 'inheritance' },
  ],
  stages: [
    { caption: 'Drink is the one type the register knows. Espresso implements it.', add: ['drink', 'espresso', 'r-espresso'], focus: ['drink'] },
    { caption: 'AddOn is a Drink and has a Drink: the two arrows of a decorator.', add: ['addon', 'r-addon', 'wraps'], focus: ['addon', 'wraps'] },
    {
      caption: 'Each add-on extends AddOn and adds its own price and name.',
      add: ['oat', 'syrup', 'whip', 'r-oat', 'r-syrup', 'r-whip'],
      focus: ['oat', 'syrup', 'whip'],
    },
  ],
};

/** The decorator-layers animation: three add-ons wrapped around an espresso, then one priceCents() call. */
export const decoratorScene: PatternScenePreset = {
  title: 'Three add-ons around one espresso',
  nodes: [
    { id: 'main', label: 'main : Main', x: 2, y: 9 },
    { id: 'whip', kind: 'frame', label: 'whip : WhippedCream (+40)', x: 24, y: 2, w: 50, h: 38 },
    { id: 'syrup', kind: 'frame', label: 'syrup : VanillaSyrup (+50)', x: 28, y: 7, w: 42, h: 29 },
    { id: 'milk', kind: 'frame', label: 'milk : OatMilk (+60)', x: 32, y: 12, w: 36, h: 20 },
    { id: 'espresso', label: 'espresso : Espresso', lines: ['300 cents'], x: 36, y: 18 },
  ],
  links: [
    { id: 'ref-espresso', from: 'main', to: 'espresso', label: 'drink' },
    { id: 'ref-milk', from: 'main', to: 'milk', label: 'drink' },
    { id: 'ref-syrup', from: 'main', to: 'syrup', label: 'drink' },
    { id: 'ref-whip', from: 'main', to: 'whip', label: 'drink', via: [[20, 4]] },
  ],
  steps: [
    {
      caption: 'The core comes first. Espresso implements Drink and knows only its own price, 300 cents.',
      code: 'Drink drink = new Espresso();',
      focus: ['espresso'],
    },
    {
      caption: 'OatMilk wraps the espresso and keeps it as its inner drink. OatMilk is a Drink too, so the same variable can point at it.',
      code: 'drink = new OatMilk(drink);',
      add: ['milk', 'ref-milk'],
      remove: ['ref-espresso'],
      focus: ['milk'],
    },
    {
      caption: 'VanillaSyrup wraps the oat milk layer. It neither knows nor cares that an espresso sits inside.',
      code: 'drink = new VanillaSyrup(drink);',
      add: ['syrup', 'ref-syrup'],
      remove: ['ref-milk'],
      focus: ['syrup'],
    },
    {
      caption: 'The last layer goes on the outside. Main still holds one Drink reference and cannot tell how many layers sit behind it.',
      code: 'drink = new WhippedCream(drink);',
      add: ['whip', 'ref-whip'],
      remove: ['ref-syrup'],
      focus: ['whip'],
    },
    {
      caption: 'Asking for the price starts at the outermost layer. Each add-on first passes the call to the drink it wraps.',
      code: 'drink.priceCents()',
      signals: [{ path: ['main', 'whip', 'syrup', 'milk', 'espresso'], label: 'priceCents()' }],
    },
    {
      caption: 'The espresso answers 300. OatMilk adds its 60 on the way back out.',
      code: 'return super.priceCents() + PRICE_CENTS;',
      signals: [{ path: ['espresso', 'milk'], label: '300', back: true }],
      badges: { milk: '300 + 60 = 360' },
      focus: ['milk'],
    },
    {
      caption: 'VanillaSyrup receives 360 and adds its 50.',
      code: 'return super.priceCents() + PRICE_CENTS;',
      signals: [{ path: ['milk', 'syrup'], label: '360', back: true }],
      badges: { syrup: '360 + 50 = 410' },
      focus: ['syrup'],
    },
    {
      caption: 'WhippedCream receives 410 and adds its 40. Each layer did one small job.',
      code: 'return super.priceCents() + PRICE_CENTS;',
      signals: [{ path: ['syrup', 'whip'], label: '410', back: true }],
      badges: { whip: '410 + 40 = 450' },
      focus: ['whip'],
    },
    {
      caption: 'Main gets 450 cents, the same answer as the old class full of flags. A new add-on is one more class and one more wrapper, and no existing class changes.',
      code: 'drink.priceCents() // returns 450',
      signals: [{ path: ['whip', 'main'], label: '450', back: true }],
      badges: { main: '450 cents' },
      focus: ['main'],
    },
  ],
};

/** Java I/O: one readLine() call through a BufferedReader stacked on an InputStreamReader. */
export const readerSequence: SequenceSpec = {
  participants: [
    { id: 'main', label: 'main: Main' },
    { id: 'in', label: 'in: BufferedReader' },
    { id: 'chars', label: 'chars: InputStreamReader' },
    { id: 'file', label: 'file: FileInputStream' },
  ],
  messages: [
    {
      from: 'main',
      to: 'in',
      label: 'readLine()',
      kind: 'sync',
      caption: 'Main asks the outer layer for one line of text. BufferedReader adds readLine, which a plain Reader does not have.',
    },
    {
      from: 'in',
      to: 'chars',
      label: 'read(buffer)',
      kind: 'sync',
      caption: 'Its buffer is empty, so it asks the Reader it wraps for a whole block of characters at once.',
    },
    { from: 'chars', to: 'file', label: 'read(bytes)', kind: 'sync', caption: 'InputStreamReader needs bytes before it can make characters, so it asks the stream it holds.' },
    { from: 'file', to: 'chars', label: 'bytes', kind: 'return', caption: 'The file stream reads raw bytes from the disk.' },
    { from: 'chars', to: 'in', label: 'chars', kind: 'return', caption: 'The bytes come back decoded into characters, using the charset you gave InputStreamReader.' },
    {
      from: 'in',
      to: 'main',
      label: '"latte,450"',
      kind: 'return',
      caption: 'BufferedReader keeps the rest of the block and returns one line. The next few readLine calls never touch the file.',
    },
  ],
};

const EXAMPLE_ORDER = ['Drink.java', 'Espresso.java', 'AddOn.java', 'OatMilk.java', 'VanillaSyrup.java', 'WhippedCream.java', 'Main.java'];
const SNAPSHOT_ORDER = [
  'Drink.java',
  'Espresso.java',
  'AddOn.java',
  'OatMilk.java',
  'VanillaSyrup.java',
  'WhippedCream.java',
  'CaramelDrizzle.java',
  'Menu.java',
  'AddOnTest.java',
  'CaramelDrizzleTest.java',
];
const BEFORE_ORDER = ['Drink.java', 'Menu.java', 'DrinkTest.java'];

const before = unitFiles(`${U}/before`, { order: BEFORE_ORDER });
const beforeChanged = unitFiles(`${U}/before-changed`, { order: BEFORE_ORDER });
const after = unitFiles(`${U}/after`, { order: SNAPSHOT_ORDER });
const afterChanged = unitFiles(`${U}/after-changed`, { order: SNAPSHOT_ORDER });

export const decoratorLesson: StandardLesson = {
  id: 'decorator',
  module: 'm6',
  order: 2,
  number: '6.2',
  title: 'Decorator, or adding behavior by wrapping',
  idea: 'Decorator wraps an object in another object with the same interface, so you can add behavior in layers, stacked in any order, without changing the class you wrap.',
  minutes: 13,
  prerequisites: ['composition-over-inheritance', 'abstract-vs-interface', 'ocp'],
  outcomes: [
    'Recognize when stacking extras call for wrapping instead of flags or a subclass per combination.',
    'Write a decorator in Java that forwards to the object it wraps and adds one behavior.',
    'Explain how Java input/output (I/O) streams use Decorator, and how it differs from Proxy and Adapter.',
  ],
  analogy: {
    title: 'A coffee, then a gift in layers',
    body: 'Order an espresso, then ask for oat milk, a pump of vanilla and whipped cream. Each extra goes on top of what is already in the cup, and the result is still a coffee you pay for and drink the same way.\n\nA wrapped gift works like that too. Each layer of paper goes around the one before, and you unwrap from the outside in. Decorator builds objects the same way: each layer wraps the last one and adds one thing.',
  },
  pain: {
    story:
      "Daily Grind's `Drink` class knows every add-on the café sells: a flag for oat milk, a count of vanilla pumps and a flag for whipped cream. `priceCents` and `description` each walk through those fields. It works, and the tests pass. But every drink is built with a call such as `new Drink(\"Espresso\", 300, true, 1, true)`, a row of [[flag-argument|flag arguments]] whose meaning lives only in the constructor.",
    code: unitFiles(`${U}/pain`, { order: ['Drink.java', 'Main.java'] }),
    changeRequest: '"Add caramel drizzle: 50 cents, on any drink."',
    hurts: [
      'One add-on means four edits in `Drink`: a field, a constructor parameter, a line in `priceCents` and a line in `description`.',
      'The new parameter breaks every `new Drink(...)` call in the code base, including the ones that never use caramel.',
      'Which `true` is the oat milk? Swap two flags and the code still compiles, then charges the wrong price.',
    ],
  },
  steps: [
    {
      title: 'Name what every drink can do',
      md: 'Start from the questions the register asks: what does this cost, and what goes on the ticket? Put those two methods in a `Drink` [[interface]]. `Espresso` [[implementation|implements]] it and knows only its own price. Nothing here mentions milk or syrup yet.',
      diagram: { kind: 'uml', diagram: decoratorDiagram, stage: 0, caption: 'Drink is the only type the register needs. Espresso is the core drink.', title: 'The Drink interface and its core drink' },
    },
    {
      title: 'An add-on is a drink that holds a drink',
      md: '`AddOn` implements `Drink`, so anything that accepts a drink accepts an add-on. It also keeps a field of type `Drink`, the drink it wraps, and passes every call on to it. That passing on is [[forwarding]], and an object built this way is a [[wrapper]].',
      diagram: { kind: 'uml', diagram: decoratorDiagram, stage: 1, caption: 'AddOn is a Drink and has a Drink. Those two arrows are the signature of a decorator.', title: 'AddOn realizing and holding Drink' },
      callout: {
        tone: 'intuition',
        md: 'Look for two arrows between the same pair of classes: a dashed one with a hollow triangle for "is a `Drink`", and a solid one for "has a `Drink`". Together they say decorator.',
      },
    },
    {
      title: 'Each add-on adds one thing',
      md: '`OatMilk`, `VanillaSyrup` and `WhippedCream` each extend `AddOn`. Each one asks the wrapped drink first, through `super.priceCents()`, then adds its own price on top. This is the [[decorator-pattern|Decorator pattern]]: behavior added by wrapping, one layer per job, instead of by editing the class or [[subclass|subclassing]] it.',
      diagram: {
        kind: 'uml',
        diagram: decoratorDiagram,
        stage: 2,
        caption: 'The roles: Drink plays the component, Espresso the concrete component, AddOn the decorator, and OatMilk, VanillaSyrup and WhippedCream the concrete decorators.',
        title: 'The full Decorator structure',
      },
    },
    {
      title: 'Watch a call pass through the layers',
      md: 'Build the drink one layer at a time, and the variable always points at the outermost layer. A call such as `priceCents()` travels inward until it reaches the espresso. The answer then comes back out, and each layer adds its part on the way.',
      diagram: { kind: 'visualizer', id: 'decorator-layers', preset: decoratorScene, caption: 'Step through the wrapping, then watch the price add up on the way out.' },
    },
    {
      title: 'Java I/O is built the same way',
      md: 'The Java Development Kit (JDK) builds `java.io` this way. `BufferedReader` is a `Reader` that wraps another `Reader` and adds a buffer plus `readLine()`, the same move `AddOn` makes. Its partner `InputStreamReader` is different: it takes an `InputStream` and gives you a `Reader`, so it changes the interface, which makes it [an adapter](/learn/m6/adapter).',
      diagram: { kind: 'sequence', spec: readerSequence, caption: 'One readLine call through a BufferedReader stacked on an InputStreamReader and a file stream.', title: 'Sequence of reading a line through stacked readers' },
    },
  ],
  example: {
    intro: 'Seven files: the interface, the core drink, the base class every add-on extends, three add-ons and a driver. `Main` prints the same two lines as the class full of flags, from a design that grows by adding classes. Turn on line notes for the reasoning behind each choice.',
    files: unitFiles(`${U}/example`, { order: EXAMPLE_ORDER }),
    mainClass: 'dailygrind.drinks.Main',
    lineNotes: {
      'dailygrind/drinks/Drink.java:4': 'Plain drinks and add-ons share this one type, so the register never needs to know which one it holds.',
      'dailygrind/drinks/Espresso.java:4': 'The core of every stack: it implements Drink directly and wraps nothing.',
      'dailygrind/drinks/AddOn.java:6': 'An AddOn is a Drink, so it can go anywhere a drink can, including inside another AddOn.',
      'dailygrind/drinks/AddOn.java:7': 'An AddOn also has a Drink. The field is typed as the interface, so it can hold an espresso or another add-on.',
      'dailygrind/drinks/AddOn.java:10': 'Fail fast: an add-on with nothing inside would break the first time anyone asked its price.',
      'dailygrind/drinks/AddOn.java:15': 'The default is pure forwarding. Each add-on overrides only what it changes.',
      'dailygrind/drinks/OatMilk.java:7': 'The constructor takes any Drink, not an Espresso. That is what lets layers stack in any order.',
      'dailygrind/drinks/OatMilk.java:13': "Ask the wrapped drink first, then add this layer's price. Those two steps, in that order, are the whole pattern.",
      'dailygrind/drinks/OatMilk.java:18': 'The description grows the same way, so the ticket lists the layers from the inside out.',
      'dailygrind/drinks/Main.java:7': 'Each line wraps the previous drink and points the variable at the new outer layer.',
      'dailygrind/drinks/Main.java:12': 'The same add-on twice is simply two layers. The class full of flags needed a pump counter for this.',
    },
    output: unitOutput(`${U}/example`),
  },
  beforeAfter: {
    intro: 'Here are the signature drinks written both ways, each with its tests: one `Drink` class with a field per add-on, and the decorator version. Then the same change request lands on each.',
    changeRequest: '"Add caramel drizzle: 50 cents, on any drink."',
    before,
    beforeChanged,
    after,
    afterChanged,
    filesTouched: { before: countTouched(before, beforeChanged), after: countTouched(after, afterChanged) },
    summary:
      'Before, caramel edits `Drink.java`, `Menu.java` and `DrinkTest.java`, because the new constructor parameter breaks every call. After, it adds `CaramelDrizzle.java` and its test, and edits no existing file.',
  },
  exerciseId: 'decorator-drink-add-ons',
  visualizerIds: ['decorator-layers'],
  tryIt:
    'Daily Grind needs three more layers: an extra shot, caramel drizzle, and a staff discount that halves everything inside it. Write them as add-ons without editing `Drink`, `AddOn`, `Espresso` or `Latte`; a check compares those files with the originals. The animation replays one call passing through the layers.',
  whenToUse: {
    useWhen: [
      'Extras stack on a core object in any number and order, such as add-ons on a drink or insurance on a car rental.',
      'You want to add a behavior around every call, such as buffering, logging or retries, without editing the class.',
      'You cannot or should not change the class itself, because it lives in the JDK, a library or another team’s code.',
    ],
    avoidWhen: [
      'The extras only add a price and a name. A list of extras on the order is simpler to show, edit and save.',
      'Callers need to know the exact class inside, for example with `instanceof Espresso`. Wrapping hides it.',
      'There is one fixed combination. A plain class with a clear name says more than a stack of wrappers.',
    ],
    costs: [
      'Many small classes, and objects nested several layers deep, which take longer to step through in a debugger.',
      'Order can matter: a discount wrapped around a shot is not the same as a discount inside it.',
      'Wrapping changes identity: a wrapped espresso is not `==` to the espresso, and `equals` on wrappers needs care.',
    ],
    alternatives: [
      'A list of extras on the order, such as `List<Extra>` where each `Extra` is a record with a name and a price, when extras only add data.',
      'Subclasses, when there are one or two fixed variations that never combine.',
      'Function composition with lambdas, such as `Function.andThen`, when each layer is one small calculation.',
    ],
    comparison: {
      caption: 'Four ways to handle drink add-ons, compared on what a new add-on costs.',
      columns: ['Approach', 'A new add-on', 'The same add-on twice', 'Fits'],
      rows: [
        ['A field per add-on', 'Edits the class and breaks every constructor call', 'Needs a counter field', 'Two or three options that never grow'],
        ['A subclass per combination', 'Doubles the number of classes', 'Yet another subclass', 'Almost never: a class explosion'],
        ['Decorator', 'One new class; nothing else changes', 'Wrap it twice', 'Behavior that stacks around calls'],
        ['A list of extras', 'One new value, often only data', 'Add it to the list twice', 'Extras that only add a price and a name'],
      ],
    },
  },
  inTheJdk: [
    {
      api: '`java.io.BufferedReader`, wrapping any `Reader`',
      explanation: 'It extends `Reader` and holds a `Reader`. It adds a buffer and `readLine()`, and forwards the actual reading to the reader inside, just as `AddOn` forwards to its drink.',
    },
    {
      api: '`java.io.FilterInputStream` and its subclasses',
      explanation: '`FilterInputStream` plays the role of `AddOn` for byte streams: it holds an `InputStream` and forwards every call. `BufferedInputStream`, `DataInputStream` and `java.util.zip.GZIPInputStream` extend it and add buffering, typed reads and decompression.',
    },
    {
      api: '`Collections.synchronizedList(list)`',
      explanation: 'It returns a `List` that wraps yours and runs each call inside a `synchronized` block. You get locking without changing `ArrayList`, although iterating still needs your own lock, as its documentation says.',
    },
  ],
  interview: {
    whenToMention:
      'Bring Decorator up when a prompt has optional extras that stack, such as add-ons in a coffee machine, insurance and child seats in a car rental, or retries and logging around a notification channel. Say it the moment you feel the pull to add a boolean per option or a subclass per combination.',
    sayItLikeThis: [
      "Add-ons stack in any order, so I'll make each one a `Drink` that wraps a `Drink`. A new add-on is one new class, and nothing that already works changes.",
      "It's the same shape as `BufferedReader` wrapping a `Reader`: the same interface outside, one extra behavior inside.",
      "If add-ons only carried a price, I'd keep a list of them on the order instead. Wrapping earns its place when a layer changes behavior, like a discount over everything inside it.",
    ],
    followUps: [
      {
        q: 'How is Decorator different from Proxy?',
        a: 'Both implement the interface and hold the real object. A decorator adds behavior and the client chooses which layers to stack; a proxy controls access to one real object, for example by creating it lazily, caching its answers or checking permissions, and the client usually does not know it is there.',
      },
      {
        q: 'Does the order of decorators matter?',
        a: 'Often, yes. A 50% staff discount wrapped around an extra shot halves the shot too; wrapped inside it, the shot is charged in full. Build stacks in one place, such as a factory or a builder, so the order is decided once.',
      },
      {
        q: 'What are the downsides of Decorator?',
        a: 'Lots of small classes, deep nesting that is harder to debug, and lost identity: code that checks `instanceof Espresso` or compares with `==` breaks once the espresso is wrapped. If the extras are only data, a list is simpler.',
      },
    ],
    redFlags: [
      'A boolean field or a subclass for every option, when the options combine freely.',
      'A decorator that never calls the object it wraps, so every layer inside it disappears.',
      'A decorator typed to one concrete class, such as a constructor that takes an `Espresso`, so it cannot wrap another layer.',
      'Code that checks `instanceof` on a wrapped object to find out what is inside.',
    ],
  },
  mistakes: [
    "Forgetting to forward. Returning only this layer's price drops everything inside it, so always start from the wrapped drink's answer.",
    'Typing the field or the constructor parameter as a concrete class, such as `Espresso`. Use the interface, so a layer can wrap another layer.',
    'Using Decorator for plain data. If add-ons only add a name and a price, a list of extras is simpler to show, edit and save.',
    'Building stacks in many places, so the order drifts from one screen to the next. Put the wrapping in one factory or builder.',
    'Expecting `instanceof` or `==` to see through the layers. A wrapped espresso is a different object from the espresso inside it.',
  ],
  quiz: [
    {
      kind: 'predictOutput',
      id: 'dec-q1',
      prompt: 'Both wrappers implement `Drink` and hold the drink they wrap. What does the program print?',
      snippetId: 'decorator-order',
      distractors: [
        'espresso (half) + shot: 187\nespresso + shot (half): 225',
        'espresso (half) + shot: 225\nespresso + shot (half): 187.5',
        'espresso (half) + shot: 187\nespresso + shot (half): 187',
      ],
      distractorWhy: [
        'The prices are swapped. In `a`, `HalfPrice` is the inner layer, so it halves only the espresso before the shot is added: 150 + 75 = 225.',
        '`priceCents` returns a `long`, so 375 / 2 is integer division and gives 187, not 187.5.',
        'A layer affects only what is inside it. In `a`, the shot sits outside the half-price layer, so it is added at full price.',
      ],
      why: 'Each layer asks its inner drink first, so the innermost layer works first. In `a` the espresso is halved to 150 and the shot adds 75; in `b` the shot makes 375 and the half-price layer cuts it to 187.',
    },
    {
      kind: 'single',
      id: 'dec-q2',
      prompt: 'Which line of Java Development Kit (JDK) code shows the Decorator pattern?',
      options: [
        {
          text: '`new BufferedReader(new FileReader("orders.csv"))`',
          correct: true,
          why: '`BufferedReader` is a `Reader` that wraps another `Reader` and adds buffering and `readLine()`.',
        },
        { text: '`List.of("latte", "mocha")`', correct: false, why: 'A static factory method that builds an unmodifiable list. Nothing is wrapped.' },
        {
          text: '`orders.sort(Comparator.comparing(Order::total))`',
          correct: false,
          why: 'That hands a comparison rule to the sort, which is the Strategy pattern.',
        },
        { text: '`Integer.parseInt("450")`', correct: false, why: 'A static method that turns text into a number. No object wraps another of the same type.' },
      ],
    },
    {
      kind: 'multi',
      id: 'dec-q3',
      prompt: 'Which statements are true of every add-on in this lesson?',
      options: [
        {
          text: 'It implements the same interface as the object it wraps.',
          correct: true,
          why: 'That is why a wrapped drink can go anywhere a plain drink can, including inside another add-on.',
        },
        { text: 'It holds a reference to the object it wraps.', correct: true, why: 'The `inner` field is what each layer forwards to before adding its part.' },
        {
          text: 'It must know the concrete class of the drink inside.',
          correct: false,
          why: 'It depends only on `Drink`. Knowing the concrete class would stop it from wrapping other layers.',
        },
        {
          text: 'It turns the interface into a different one the caller expects.',
          correct: false,
          why: 'Converting an interface is what an adapter does. A decorator keeps the interface exactly the same.',
        },
      ],
    },
    {
      kind: 'spotLines',
      id: 'dec-q4',
      prompt: 'This `CaramelDrizzle` compiles, but three lines stop it from working as a decorator. Click them.',
      file: unitFile(`${U}/quiz-spot`, 'CaramelDrizzle.java'),
      answerLines: [7, 9, 15],
      why: {
        7: 'The field is typed `Espresso`, so this layer can only wrap a plain espresso, never another add-on.',
        9: 'The constructor asks for an `Espresso` too. It should accept any `Drink`.',
        15: 'It returns only its own 50 cents and drops the price of everything inside. It should return `inner.priceCents() + PRICE_CENTS`.',
      },
    },
    {
      kind: 'single',
      id: 'dec-q5',
      prompt: 'Daily Grind’s add-ons only ever add a fixed price and a name, and the app must show, edit and save them per order. What is the simplest design?',
      options: [
        {
          text: 'A list of extras on each order line, each with a name and a price',
          correct: true,
          why: 'When extras are only data, a list is easy to display, change and store. Wrapping earns its place when a layer changes behavior.',
        },
        {
          text: 'One decorator class per add-on',
          correct: false,
          why: 'It works, but it turns plain data into a chain of objects that is harder to show, edit and save.',
        },
        { text: 'A boolean field per add-on on the drink', correct: false, why: 'Every new add-on would edit the class and its constructor again, the pain this lesson started with.' },
        { text: 'A subclass for every combination of add-ons', correct: false, why: 'Combinations multiply: three add-ons already make eight classes.' },
      ],
    },
  ],
  takeaways: [
    'A decorator is a [[wrapper]] with the same interface as the object it wraps, so layers stack in any number and order.',
    'Each layer forwards to the object inside, then adds one behavior; a new layer edits no existing class.',
    'Java I/O is the classic example: `BufferedReader` wraps a `Reader` the way `OatMilk` wraps a drink.',
  ],
  deeper: [
    {
      title: 'a stack of streams you can run',
      blocks: [
        {
          kind: 'prose',
          md: 'Compression is just another layer. Below, two lines of text go through an `OutputStreamWriter` and a `GZIPOutputStream` into a byte array, then come back through a `GZIPInputStream`, an `InputStreamReader` and a `BufferedReader`. The code that writes and reads the lines never learns that the bytes were compressed.',
        },
        {
          kind: 'code',
          files: unitFiles(`${U}/deeper-streams`),
          runnable: false,
          output: unitOutput(`${U}/deeper-streams`),
          caption: 'Writing through two layers and reading back through four.',
        },
      ],
    },
    {
      title: 'decorators as lambdas, and the classic form',
      blocks: [
        {
          kind: 'prose',
          md: 'When each layer is one small calculation, a function can be the layer. With `Function<Long, Long> shot = cents -> cents + 75;` and `half = cents -> cents / 2;`, the call `shot.andThen(half)` builds a stack whose order you can read left to right. The JDK does the same with comparators: `Comparator.nullsFirst(byTotal)` wraps a comparator and adds null handling.',
        },
        {
          kind: 'prose',
          md: 'Lambdas arrived in Java 8. Before that, a one-off wrapper was an anonymous class that implemented the interface and held the inner object, which is the form an interviewer on older Java may expect you to write.',
        },
      ],
    },
    {
      title: 'thread safety',
      blocks: [
        {
          kind: 'prose',
          md: 'Add-ons with only final fields add no shared state of their own, so a stack is as [[thread-safe]] as the object at its core. A layer that keeps state, such as a counter or a cache, needs its own care. `Collections.synchronizedList` shows the other direction: a decorator can add locking to an object that has none, though callers must still lock while iterating.',
        },
      ],
    },
    {
      title: 'identity, equality and what is inside',
      blocks: [
        {
          kind: 'prose',
          md: 'A wrapped espresso is a new object, so `drink == espresso` is false and `drink instanceof Espresso` is false too. If you need equality across wrappers, define it on what matters, such as the description and the price, not on identity. Most designs avoid asking what is inside at all; when you need to, the extras probably belong in a list.',
        },
        {
          kind: 'callout',
          tone: 'simplification',
          md: 'Real cafés price add-ons by cup size and record them on each order line. This lesson keeps one size and a fixed price per add-on, so the wrapping stays in focus.',
        },
      ],
    },
  ],
  flashcards: [
    { front: 'What does the Decorator pattern do?', back: 'It wraps an object in another object with the same interface, adding behavior in layers without changing the wrapped class.' },
    { front: 'Which two relationships does a decorator have with its interface?', back: 'It implements the interface (is a) and holds a field of that interface (has a).' },
    { front: "In a decorator's method, what comes first?", back: "Asking the wrapped object. Then the layer adds its own part; skipping the call drops every layer inside." },
    { front: 'Name a decorator in java.io.', back: 'BufferedReader wrapping any Reader, or BufferedInputStream and DataInputStream, which extend FilterInputStream.' },
    { front: 'Decorator versus Adapter?', back: 'A decorator keeps the interface and adds behavior. An adapter changes the interface so a class fits where it otherwise could not.' },
    { front: 'Decorator versus Proxy?', back: 'A decorator adds behavior and the client stacks it. A proxy controls access to one real object, often lazily or with a cache.' },
    { front: 'When is a list of extras better than decorators?', back: 'When the extras are only data, such as a name and a price, that must be shown, edited or saved.' },
  ],
  glossaryTerms: [
    'decorator-pattern',
    'wrapper',
    'forwarding',
    'interface',
    'implementation',
    'abstract-class',
    'subclass',
    'flag-argument',
    'class-explosion',
    'composition',
    'delegation',
    'open-closed-principle',
    'realization',
    'association',
    'design-pattern',
    'proxy-pattern',
    'lambda',
    'thread-safe',
  ],
  related: ['adapter', 'proxy', 'composite', 'composition-over-inheritance', 'ocp', 'choosing-patterns'],
};

export default decoratorLesson;
