import type { PatternScenePreset, SequenceSpec, StandardLesson, UmlDiagram } from '../types';
import { countTouched, unitFile, unitFiles, unitOutput } from '../java';

const U = 'lessons/lesson-8-6-extension-points';

/** Step 1: a factory that lists every format, and a kiosk with its own list of names. */
const painDiagram: UmlDiagram = {
  classes: [
    {
      id: 'kiosk',
      name: 'Kiosk',
      kind: 'class',
      x: 2,
      y: 2,
      fields: [
        { visibility: '-', name: 'FORMATS', type: 'Set<String>', isStatic: true, isFinal: true },
        { visibility: '-', name: 'format', type: 'String', isFinal: true },
      ],
      methods: [{ visibility: '+', name: 'sell', params: 'items: List<String>', returns: 'String' }],
    },
    {
      id: 'factory',
      name: 'ReceiptFactory',
      kind: 'class',
      x: 2,
      y: 24,
      fields: [],
      methods: [{ visibility: '+', name: 'create', params: 'format: String', returns: 'ReceiptWriter', isStatic: true }],
    },
    { id: 'paper', name: 'PaperReceipt', kind: 'class', x: 60, y: 16, fields: [], methods: [] },
    { id: 'email', name: 'EmailReceipt', kind: 'class', x: 60, y: 32, fields: [], methods: [] },
  ],
  relations: [
    { id: 'r-create', from: 'kiosk', to: 'factory', kind: 'dependency', label: 'create(format)' },
    { id: 'r-paper', from: 'factory', to: 'paper', kind: 'dependency', label: 'new' },
    { id: 'r-email', from: 'factory', to: 'email', kind: 'dependency', label: 'new' },
  ],
};

/** Step 2: a registry of makers, the interface they make, and a kiosk that holds one maker. */
export const extensionPointsDiagram: UmlDiagram = {
  classes: [
    {
      id: 'formats',
      name: 'ReceiptFormats',
      kind: 'class',
      x: 2,
      y: 2,
      fields: [{ visibility: '-', name: 'makers', type: 'Map<String, Supplier<ReceiptWriter>>', isFinal: true }],
      methods: [
        { visibility: '+', name: 'register', params: 'name, maker', returns: 'void' },
        { visibility: '+', name: 'maker', params: 'name: String', returns: 'Supplier<ReceiptWriter>' },
        { visibility: '+', name: 'names', params: '', returns: 'Set<String>' },
      ],
    },
    {
      id: 'writer',
      name: 'ReceiptWriter',
      kind: 'interface',
      x: 62,
      y: 2,
      fields: [],
      methods: [
        { visibility: '+', name: 'addLine', params: 'item, priceCents', returns: 'void', isAbstract: true },
        { visibility: '+', name: 'finish', params: '', returns: 'String', isAbstract: true },
      ],
    },
    { id: 'paper', name: 'PaperReceipt', kind: 'class', x: 64, y: 22, fields: [], methods: [] },
    { id: 'email', name: 'EmailReceipt', kind: 'class', x: 86, y: 22, fields: [], methods: [] },
    {
      id: 'kiosk',
      name: 'Kiosk',
      kind: 'class',
      x: 2,
      y: 26,
      fields: [{ visibility: '-', name: 'receipts', type: 'Supplier<ReceiptWriter>', isFinal: true }],
      methods: [{ visibility: '+', name: 'sell', params: 'items: List<String>', returns: 'String' }],
    },
  ],
  relations: [
    { id: 'r-paper', from: 'paper', to: 'writer', kind: 'realization' },
    { id: 'r-email', from: 'email', to: 'writer', kind: 'realization' },
    { id: 'r-makes', from: 'formats', to: 'writer', kind: 'dependency', label: 'makes' },
    { id: 'r-uses', from: 'kiosk', to: 'writer', kind: 'dependency', label: 'one per sale' },
  ],
  stages: [
    { caption: 'One interface covers every receipt format.', add: ['writer', 'paper', 'email', 'r-paper', 'r-email'], focus: ['writer'] },
    { caption: 'The registry maps names to makers, and never names a concrete class.', add: ['formats', 'r-makes'], focus: ['formats'] },
    { caption: 'The kiosk holds one maker and asks it for a fresh writer for every sale.', add: ['kiosk', 'r-uses'], focus: ['kiosk'] },
  ],
};

/** Step 3: the power strip, a kiosk plugged into one socket, and a new writer per sale. */
export const powerStripScene: PatternScenePreset = {
  title: 'Labeled sockets, fresh writers',
  nodes: [
    { id: 'strip', kind: 'frame', label: 'formats : ReceiptFormats', x: 2, y: 3, w: 36, h: 26 },
    { id: 'paper', kind: 'item', label: 'paper → PaperReceipt::new', x: 5, y: 7 },
    { id: 'email', kind: 'item', label: 'email → EmailReceipt::new', x: 5, y: 13 },
    { id: 'sms', kind: 'item', label: 'sms → SmsReceipt::new', x: 5, y: 19 },
    { id: 'config', kind: 'note', label: 'kiosk config: receipt.format=email', x: 2, y: 34 },
    { id: 'kiosk', label: 'kiosk : Kiosk', lines: ['receipts: email maker'], x: 50, y: 6 },
    { id: 'sale1', label: 'sale1 : EmailReceipt', lines: ['latte: 450 cents', 'muffin: 300 cents'], x: 46, y: 21 },
    { id: 'sale2', label: 'sale2 : EmailReceipt', lines: ['latte: 450 cents'], x: 76, y: 21 },
  ],
  links: [
    { id: 'l-maker', from: 'kiosk', to: 'email' },
    { id: 'l-sale1', from: 'kiosk', to: 'sale1', dashed: true },
    { id: 'l-sale2', from: 'kiosk', to: 'sale2', dashed: true },
  ],
  steps: [
    {
      caption: 'The registry is a power strip with labeled sockets. At startup, Main plugs in one maker per format.',
      code: 'formats.register("email", EmailReceipt::new);',
      focus: ['paper', 'email'],
    },
    {
      caption: 'The kiosk’s configuration names a socket. Main looks the name up once and hands the kiosk the email maker.',
      code: 'Kiosk kiosk = new Kiosk(prices, formats.maker("email"));',
      add: ['kiosk', 'l-maker'],
      signals: [
        { path: ['config', 'email'], label: 'maker("email")' },
        { path: ['email', 'kiosk'], wave: 1 },
      ],
    },
    {
      caption: 'First sale. The kiosk calls get(), and the maker builds a brand-new writer that collects this sale’s lines.',
      code: 'ReceiptWriter receipt = receipts.get();',
      add: ['sale1', 'l-sale1'],
      signals: [
        { path: ['kiosk', 'email'], label: 'get()' },
        { path: ['email', 'kiosk'], back: true, wave: 1 },
      ],
      badges: { sale1: 'a new object' },
    },
    {
      caption: 'Second sale: another get(), another new writer. The muffin from the first sale cannot leak into this receipt.',
      code: 'kiosk.sell(List.of("latte"));',
      add: ['sale2', 'l-sale2'],
      remove: ['l-sale1'],
      signals: [
        { path: ['kiosk', 'email'], label: 'get()' },
        { path: ['email', 'kiosk'], back: true, wave: 1 },
      ],
      badges: { sale2: 'a new object' },
    },
    {
      caption: 'Text-message receipts arrive: one new socket, plugged in by one line in Main. The strip, the kiosk and the other sockets stay as they are.',
      code: 'formats.register("sms", SmsReceipt::new);',
      add: ['sms'],
      focus: ['sms'],
    },
    {
      caption: 'Another kiosk’s configuration has a typo that matches no socket. maker throws at startup and lists the formats it knows, instead of quietly printing paper receipts.',
      code: 'formats.maker("emial"); // throws IllegalArgumentException',
      update: { config: { label: 'kiosk config: receipt.format=emial' } },
      badges: { config: 'no such socket' },
      signals: [{ path: ['config', 'strip'], label: 'maker("emial")' }],
    },
  ],
};

/** Step 4: configuration picks the format once, at startup. */
const configSequence: SequenceSpec = {
  participants: [
    { id: 'main', label: 'main: Main' },
    { id: 'config', label: 'config: Properties' },
    { id: 'formats', label: 'formats: ReceiptFormats' },
    { id: 'kiosk', label: 'kiosk: Kiosk' },
  ],
  messages: [
    {
      from: 'main',
      to: 'config',
      label: 'getProperty("receipt.format")',
      kind: 'sync',
      caption: 'At startup, Main reads the kiosk’s setting. Each kiosk has its own file, so the same code prints email receipts here and paper ones at the till.',
    },
    { from: 'config', to: 'main', label: '"email"', kind: 'return', caption: 'This kiosk is set up for email receipts.' },
    {
      from: 'main',
      to: 'formats',
      label: 'maker("email")',
      kind: 'sync',
      caption: 'Main looks the name up once, now. A typo such as emial fails here, before the first customer arrives, with a message that lists the known formats.',
    },
    { from: 'formats', to: 'main', label: 'Supplier', kind: 'return', caption: 'It hands back the maker for email: a Supplier, not a writer.' },
    {
      from: 'main',
      to: 'kiosk',
      label: 'new Kiosk(prices, maker)',
      kind: 'create',
      caption: 'The kiosk gets only the maker. It never sees a format name, the configuration or the registry.',
    },
    {
      from: 'main',
      to: 'kiosk',
      label: 'sell([latte, muffin])',
      kind: 'sync',
      caption: 'Later, a customer buys a latte and a muffin. The kiosk asks its maker for a fresh writer and fills it.',
    },
    {
      from: 'kiosk',
      to: 'main',
      label: 'receipt',
      kind: 'return',
      caption: 'The receipt comes back as an email. Moving this kiosk to paper is a one-word change in its configuration, with no code edited.',
    },
  ],
};

const RECEIPTS_ORDER = [
  'ReceiptFormats.java',
  'ReceiptFactory.java',
  'Kiosk.java',
  'ReceiptWriter.java',
  'PaperReceipt.java',
  'EmailReceipt.java',
  'SmsReceipt.java',
  'Main.java',
  'ReceiptFormatsTest.java',
  'ReceiptFactoryTest.java',
  'KioskTest.java',
  'SmsReceiptTest.java',
];

const before = unitFiles(`${U}/before`, { order: RECEIPTS_ORDER });
const beforeChanged = unitFiles(`${U}/before-changed`, { order: RECEIPTS_ORDER });
const after = unitFiles(`${U}/after`, { order: RECEIPTS_ORDER });
const afterChanged = unitFiles(`${U}/after-changed`, { order: RECEIPTS_ORDER });

export const extensionPointsLesson: StandardLesson = {
  id: 'extension-points',
  module: 'm8',
  order: 6,
  number: '8.6',
  title: 'Extension points',
  idea: 'Leave a design open on purpose: a registry maps names to strategies, or to Suppliers that make a fresh one per use, so configuration can pick the behavior and a new variant is one class plus one registration instead of another case in a giant factory.',
  minutes: 13,
  prerequisites: ['strategy', 'dependency-injection'],
  outcomes: [
    'Replace a growing switch factory with a registry of strategies filled in the composition root.',
    'Choose between storing strategy objects and storing Suppliers, and between enum and string keys.',
    'Let configuration pick a strategy by name, and fail at startup on a name nobody registered.',
  ],
  analogy: {
    title: 'A power strip with labeled sockets',
    body: 'A power strip does not care what you plug in. Each socket has a label, the lamp goes in "lamp" and the kettle in "kettle", and adding a fan means using a free socket, not rewiring the strip.\n\nA registry is that strip for your code: names on the sockets, makers plugged in at startup, and the rest of the program asking for a socket by its label.',
  },
  pain: {
    story:
      "Daily Grind's kiosks print receipts in the format each kiosk is set up for: paper at the till, email at the self-service kiosk. `ReceiptFactory.create` picks the writer with a switch, and `Kiosk` checks the configured name against its own list of formats first. It works, and the tests pass.",
    code: unitFiles(`${U}/pain`, { order: RECEIPTS_ORDER }),
    changeRequest: '"Add text-message receipts for customers who order in the app."',
    hurts: [
      'Every new format edits `ReceiptFactory.create`, the same switch every other format lives in.',
      'The list of valid names lives twice, in the switch and in `Kiosk.FORMATS`. Forget one, and a kiosk rejects a format the factory knows, or the other way round.',
      'The factory test grows by one case per format, so the tests of formats nobody touched change too.',
    ],
  },
  steps: [
    {
      title: 'Find the switch every format edits',
      md: 'A factory with a switch is fine at two cases. The trouble is that it is a [[switch-on-type|switch on a type code]]: every new format edits it, and the same names hide again in `Kiosk.FORMATS`. Over a few months it becomes a giant factory that knows every class in the package, and every feature waits on it.',
      diagram: { kind: 'uml', diagram: painDiagram, caption: 'ReceiptFactory names every format, and Kiosk keeps its own list of the same names.', title: 'The factory, the kiosk and the formats' },
    },
    {
      title: 'Label the sockets',
      md: 'An [[extension-point|extension point]] is a place the design leaves open on purpose. Here it is the `ReceiptWriter` interface plus a [[strategy-registry|strategy registry]], `ReceiptFormats`, that maps each name to a [[supplier|Supplier]] that makes a writer. `Main`, the [[composition root]], registers one maker per format with a [[method reference]] such as `PaperReceipt::new`, so the registry itself never names a concrete class.',
      diagram: {
        kind: 'uml',
        diagram: extensionPointsDiagram,
        stage: 2,
        caption: '`ReceiptFormats` maps names to makers; `Kiosk` holds one maker and depends only on `ReceiptWriter`.',
        title: 'The registry, the interface and the kiosk',
      },
    },
    {
      title: 'Plug in, then take out fresh writers',
      md: 'Why store makers and not writers? A writer collects one sale’s lines in a `StringBuilder`, so it keeps state. A registry that stored one writer per name would hand the same object to every sale, and yesterday’s muffin would turn up on today’s receipt. A `Supplier` builds a new writer on every `get()`.',
      diagram: { kind: 'visualizer', id: 'object-scene', preset: powerStripScene, caption: 'Register makers, look one up, and get a new writer for each sale.' },
    },
    {
      title: 'Let configuration choose',
      md: 'Behavior that is [[configuration-driven]] is picked by a setting rather than by code. The kiosk’s settings say `receipt.format=email`, and `Main` turns that name into a maker once, at startup. Looking it up early is a small [[fail-fast]] habit: a typo stops the kiosk before the first customer instead of failing in the middle of a sale.',
      diagram: { kind: 'sequence', spec: configSequence, caption: 'The name is read and checked once; the kiosk only ever sees a maker.', title: 'Sequence of startup and one sale' },
    },
    {
      title: 'Pick the key and the value',
      md: 'Every registry makes two choices. The keys can be strings, which suit names that come from configuration or plugins, or an enum in an [[enum-map|EnumMap]] when the set is closed. The values can be shared strategy objects, when they are [[stateless]], or `Supplier`s, when each use needs its own object.',
      diagram: {
        kind: 'table',
        columns: ['Choice', 'Use it when', 'Watch out for'],
        rows: [
          ['String keys', 'Names come from configuration or from plugins', 'A typo is only caught at lookup, so look up at startup'],
          ['Enum keys in an EnumMap', 'The set is closed and known when you compile', 'A new key edits the enum, which suits a set that rarely changes'],
          ['Map<K, Strategy>', 'Strategies keep no state, so one object serves every caller', 'Never share an object that keeps state for one use'],
          ['Map<K, Supplier<Strategy>>', 'Each use needs its own object, or making one is costly', 'The supplier must return a new object every time'],
        ],
        caption: 'What a registry maps from, and what it maps to.',
      },
    },
  ],
  example: {
    intro: 'Six files: the writer interface, two formats, the registry, a kiosk that holds one maker, and `Main`, which registers the formats, reads the kiosk’s setting and rings up two sales. Turn on line notes for the reasoning.',
    files: unitFiles(`${U}/example`, { order: RECEIPTS_ORDER }),
    mainClass: 'dailygrind.receipts.Main',
    lineNotes: {
      'dailygrind/receipts/ReceiptFormats.java:12': 'The values are makers, not writers. A TreeMap keeps the names sorted, so error messages read the same every time.',
      'dailygrind/receipts/ReceiptFormats.java:18': 'Registering a name twice is a mistake, so it fails instead of quietly replacing the first maker.',
      'dailygrind/receipts/ReceiptFormats.java:27': 'An unknown name fails loudly and lists the known ones. There is no silent default.',
      'dailygrind/receipts/ReceiptFormats.java:35': 'A read-only view, so callers can list the names but cannot change the registry.',
      'dailygrind/receipts/Kiosk.java:11': 'The kiosk holds one maker. It never sees a format name, the configuration or the registry.',
      'dailygrind/receipts/Kiosk.java:20': 'A fresh writer for every sale, because a writer keeps the lines of one receipt.',
      'dailygrind/receipts/PaperReceipt.java:5': 'This is the state that makes a shared writer dangerous: the lines of the receipt being built.',
      'dailygrind/receipts/Main.java:14': 'One line per format. PaperReceipt::new is a Supplier that builds a new PaperReceipt on every get().',
      'dailygrind/receipts/Main.java:18': 'The settings text stands in for a kiosk.properties file, so the example runs anywhere.',
      'dailygrind/receipts/Main.java:19': 'Look the name up once, at startup. A typo fails here, before the first customer.',
      'dailygrind/receipts/Main.java:24': 'The second sale gets a brand-new writer, so its receipt holds only the latte.',
      'dailygrind/receipts/Main.java:28': 'A typo in a name: the message lists the formats that do exist.',
    },
    output: unitOutput(`${U}/example`),
  },
  beforeAfter: {
    intro: 'Here are the receipts written both ways, with their tests: the switch factory with the kiosk’s own list of names, and the registry filled in `Main`. Then text-message receipts land on each.',
    changeRequest: '"Add text-message receipts for customers who order in the app."',
    before,
    beforeChanged,
    after,
    afterChanged,
    filesTouched: { before: countTouched(before, beforeChanged), after: countTouched(after, afterChanged) },
    summary:
      'Before, text-message receipts edit `ReceiptFactory` (one more case), `Kiosk` (its list of valid names) and `ReceiptFactoryTest`. After, they add `SmsReceipt` and its test and edit one line in `Main`, the composition root: `formats.register("sms", SmsReceipt::new)`. `ReceiptFormats` and `Kiosk` stay exactly as they were.',
  },
  exerciseId: 'extension-points-notifier-registry',
  visualizerIds: ['object-scene'],
  tryIt:
    'Daily Grind tells customers their drink is ready by text, email or push, and `NotifierFactory` picks the notifier with a switch. Build `NotifierRegistry` around a map, register the three channels in `Channels.standard()`, make `ReadyAlerts` ask the registry, and delete the factory. A test plugs in a new channel without editing any of your classes; the animation replays the power strip.',
  whenToUse: {
    useWhen: [
      'New variants keep arriving: payment methods, vehicle types, split rules, receipt formats, commands.',
      'Configuration or the caller picks the variant by name at run time.',
      'Variants may come from outside your code, such as plugins found on the classpath.',
    ],
    avoidWhen: [
      'There are two variants and no sign of a third. A plain `if` or a constructor argument is clearer.',
      'The set is closed and each variant is a few lines. An enum with a method per constant keeps it all in one place.',
      'Nothing ever chooses at run time: the code always uses the same implementation.',
    ],
    costs: [
      'Indirection: to see which class runs for "email", you read the registrations, not the call site.',
      'Typos in keys surface only at lookup, so you need the startup check and a clear error message.',
      'Someone must keep the registrations in one place, or the registry fills up from all over the code.',
    ],
    alternatives: [
      'A switch in a small factory, while there are two or three cases that rarely change.',
      'An enum whose constants carry the behavior, for a closed set.',
      '`java.util.ServiceLoader`, when implementations should arrive as plugins without any registration code.',
    ],
  },
  inTheJdk: [
    {
      api: '`java.util.ServiceLoader`',
      explanation:
        'The plugin registry built into the Java Development Kit (JDK). Implementations of an interface are listed in a `META-INF/services` file or in a module’s `provides` clause, and `ServiceLoader.load(Type.class)` finds them, so adding one means adding a jar, not editing code.',
    },
    {
      api: '`Charset.forName("UTF-8")`',
      explanation: 'Looks a character set up by name among the installed ones, and throws `UnsupportedCharsetException` for a name it does not support: a string-keyed registry with a clear failure.',
    },
    {
      api: '`MessageDigest.getInstance("SHA-256")`',
      explanation:
        'Finds a hashing algorithm by name among the registered security providers and returns a new `MessageDigest` object on every call, because each one keeps the state of the data hashed so far. It is a registry of makers, like `ReceiptFormats`.',
    },
  ],
  interview: {
    whenToMention:
      'When the interviewer asks how you would add a new vehicle type, payment method, split rule or command. Answer with an interface, a registry filled in the composition root, and a lookup that fails fast on unknown keys, then show that the new variant is one class and one registration.',
    sayItLikeThis: [
      'Each fee rule implements `FeeStrategy`, and a `Map<VehicleType, FeeStrategy>` built at startup picks one, so there is no switch to edit when trucks arrive.',
      'I store `Supplier`s rather than objects, because each splitter keeps state for one bill, so every bill needs its own.',
      'An unknown key fails at startup with a message that lists the known ones, never with a silent default.',
    ],
    followUps: [
      {
        q: 'Isn’t the list of register calls just the switch moved somewhere else?',
        a: 'Partly, and that is the point: the choices now live in the composition root, one line each with no logic. The registry, the kiosk and every existing format stay closed, and a plugin could even register itself from outside, as `ServiceLoader` allows.',
      },
      {
        q: 'Enum keys or string keys?',
        a: 'Enum keys in an `EnumMap` when the set is closed and known at compile time, because the compiler catches typos. String keys when names come from configuration or from plugins, with a lookup at startup that fails fast.',
      },
      {
        q: 'When is a registry overkill?',
        a: 'When there are two variants and no sign of a third, a plain `if` or a constructor argument is easier to read. Reach for a registry once new variants keep arriving, or when configuration chooses them.',
      },
    ],
    redFlags: [
      'A factory whose switch grows with every requirement, with a second list of valid names somewhere else.',
      'A registry that stores one shared object for something that keeps state per use.',
      'An unknown key that quietly falls back to a default.',
      'A registry class that imports every concrete implementation itself.',
    ],
  },
  mistakes: [
    'Storing one object per key when the object keeps state, so every sale writes into the same receipt.',
    'Falling back to a default for an unknown key. A typo in the configuration should fail loudly, at startup.',
    'Registering the built-in formats inside the registry class, so every new built-in edits it again.',
    'Looking the name up on every sale instead of once at startup, which turns a configuration typo into an error in front of a customer.',
    'Building a registry for two variants with no third in sight.',
  ],
  quiz: [
    {
      kind: 'predictOutput',
      id: 'ext-q1',
      prompt: 'One map stores a stamp card, the other stores a maker of stamp cards. What does the program print?',
      snippetId: 'extension-points-shared-card',
      distractors: ['1 1\n1 1', '2 2\n2 2', '1 1\n2 2'],
      distractorWhy: [
        '`cards.get("classic")` returns the same object both times; a map lookup never copies it. Maya and Sam share one card, so it shows 2 stamps for each.',
        'A `Supplier` made from `StampCard::new` builds a new card on every `get()`, so Ada and Ben each have their own card with one stamp.',
        'That swaps the two lines. The shared card is the first map, so the first line shows 2 2; the makers give separate cards, so the second shows 1 1.',
      ],
      why: 'The first map holds one card that every lookup returns, so two stamps land on the same card. The second map holds a maker, and each `get()` builds a fresh card.',
    },
    {
      kind: 'single',
      id: 'ext-q2',
      prompt: 'Why does `ReceiptFormats` store `Supplier<ReceiptWriter>` values instead of `ReceiptWriter` objects?',
      options: [
        {
          text: 'A writer keeps the lines of one receipt, so every sale needs its own new writer.',
          correct: true,
          why: 'A stored writer would be shared by every sale, and lines from one customer would land on the next customer’s receipt.',
        },
        { text: 'A map cannot hold interface types as values.', correct: false, why: 'Maps hold interface types all the time, such as `Map<String, Runnable>`. The reason is the writer’s state.' },
        { text: 'Suppliers make the registry run faster.', correct: false, why: 'Building a new object per sale costs a little more, not less. It is chosen for correctness.' },
        { text: 'It lets the kiosk choose its format on every sale.', correct: false, why: 'The kiosk’s format is fixed at startup. The supplier only decides that each sale gets a fresh writer of that format.' },
      ],
    },
    {
      kind: 'single',
      id: 'ext-q3',
      prompt: 'A kiosk’s configuration says `receipt.format=emial`. When should the program find out?',
      options: [
        {
          text: 'At startup, when `Main` looks the name up, with a message that lists the formats that exist.',
          correct: true,
          why: 'Failing fast turns a typo into a clear startup error that someone fixes before the kiosk opens.',
        },
        {
          text: 'On the first sale, when the kiosk needs a receipt.',
          correct: false,
          why: 'Then the first customer sees the failure, and the kiosk ran broken until someone bought something.',
        },
        {
          text: 'Never: fall back to paper receipts.',
          correct: false,
          why: 'A silent default hides the typo. Email customers quietly get no receipt, and nobody knows why.',
        },
        {
          text: 'At compile time, because the compiler checks the names.',
          correct: false,
          why: 'The name is a string read from a settings file, so the compiler never sees it. Only an enum key would let it check names, and the file would still need checking at startup.',
        },
      ],
    },
    {
      kind: 'multi',
      id: 'ext-q4',
      prompt: 'Text-message receipts are coming. In the registry design, which of these does the change need?',
      options: [
        { text: 'A new `SmsReceipt` class that implements `ReceiptWriter`', correct: true, why: 'The new behavior is new code in its own class.' },
        { text: 'One `formats.register("sms", SmsReceipt::new)` line in `Main`', correct: true, why: 'The composition root is the one place that knows which formats exist.' },
        { text: 'A new case in `ReceiptFormats.maker`', correct: false, why: '`ReceiptFormats` maps names to makers generically. It never names a format, so it does not change.' },
        { text: 'An edit to `Kiosk` so it knows the new name', correct: false, why: 'The kiosk only holds a maker. It never sees format names at all.' },
      ],
    },
    {
      kind: 'spotLines',
      id: 'ext-q5',
      prompt: 'This registry brings back the problems it was meant to solve. Click the four lines that cause them.',
      file: unitFile(`${U}/quiz-spot`, 'ReceiptFormats.java'),
      answerLines: [9, 12, 16, 19],
      why: {
        9: 'The map holds writer objects, one per format, so every sale would share that one writer and its lines.',
        12: '`maker.get()` runs once, at registration, so the registry keeps a single writer instead of the maker.',
        16: 'A special case for one name brings the switch back: the next format will get its own `if` here too.',
        19: 'An unknown name quietly becomes a paper receipt, so a typo in the configuration is never noticed.',
      },
    },
  ],
  takeaways: [
    'An extension point is a place left open on purpose: an interface plus a registry, so a new variant is a new class and one registration.',
    'Store `Supplier`s when each use needs its own object, and shared instances only for stateless strategies.',
    'Let configuration pick by name, look the name up once at startup, and fail loudly on a name nobody registered.',
  ],
  deeper: [
    {
      title: 'plugins with ServiceLoader',
      blocks: [
        {
          kind: 'prose',
          md: 'A registry still needs someone to call `register`. With `java.util.ServiceLoader`, the classpath does it: each jar lists its implementations in a file under `META-INF/services` named after the interface, and `ServiceLoader.load(ReceiptWriterProvider.class)` finds every one. Drop in a new jar, and a new format appears without any edit to existing code.',
        },
      ],
    },
    {
      title: 'thread safety',
      blocks: [
        {
          kind: 'prose',
          md: 'Fill the registry at startup and only read it afterwards, and it is safe to share, as long as other threads get it after it is filled, for example through a final field or by starting them later. If formats can be registered while kiosks are running, use a `ConcurrentHashMap` and `putIfAbsent`. The writers need no locks at all: each sale gets its own, and no other thread ever sees it.',
        },
      ],
    },
    {
      title: 'enum keys and EnumMap',
      blocks: [
        {
          kind: 'prose',
          md: 'When the set of formats is closed, an `enum ReceiptFormat { PAPER, EMAIL }` with an `EnumMap<ReceiptFormat, Supplier<ReceiptWriter>>` gives you keys the compiler checks. `ReceiptFormat.valueOf(name)` still turns the configuration text into a key, and throws `IllegalArgumentException` for an unknown name. A new format then edits the enum, which is fine for a set that rarely changes.',
        },
      ],
    },
    {
      title: 'constructor references and the classic form',
      blocks: [
        {
          kind: 'prose',
          md: '`PaperReceipt::new` is a [[constructor-reference|constructor reference]], Java 8 shorthand for the lambda `() -> new PaperReceipt()`. Before Java 8, the registry held small factory objects instead, each one an anonymous class such as `new ReceiptMaker() { public ReceiptWriter make() { return new PaperReceipt(); } }`.',
        },
        {
          kind: 'callout',
          tone: 'simplification',
          md: 'A real kiosk reads `kiosk.properties` from disk with `Properties.load(reader)`. The example loads the same text from a string, so it runs anywhere and prints the same output every time.',
        },
      ],
    },
  ],
  flashcards: [
    { front: 'What is an extension point?', back: 'A place a design leaves open on purpose, such as an interface plus a registry, so new behavior plugs in without editing existing code.' },
    { front: 'Why Map<String, Supplier<T>> instead of Map<String, T>?', back: 'Each lookup gets a new object, so objects that keep state for one use, like a receipt being written, are never shared.' },
    { front: 'When is Map<K, T> enough?', back: 'When the strategies are stateless, so one shared object can serve every caller.' },
    { front: 'Enum keys or string keys?', back: 'Enum keys in an EnumMap for a closed set known at compile time; string keys when names come from configuration or plugins.' },
    { front: 'What should a registry do with an unknown key?', back: 'Fail, ideally at startup, with a message that names the known keys. Never fall back to a silent default.' },
    { front: 'Where do the registrations go?', back: 'In the composition root, one line per variant, so the registry class itself never changes.' },
    { front: 'Name a registry of makers in the JDK.', back: 'MessageDigest.getInstance("SHA-256") finds an algorithm by name and returns a new object on every call.' },
  ],
  glossaryTerms: [
    'extension-point',
    'strategy-registry',
    'configuration-driven',
    'registry',
    'strategy-pattern',
    'variation-point',
    'switch-on-type',
    'factory',
    'supplier',
    'method-reference',
    'constructor-reference',
    'composition-root',
    'enum-map',
    'stateless',
    'fail-fast',
    'open-closed-principle',
  ],
  related: ['strategy', 'factory-method', 'ocp', 'replace-conditionals', 'domain-events', 'testing-demoing'],
};

export default extensionPointsLesson;
