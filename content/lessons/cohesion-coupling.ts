import type { DependencyGraphPreset, SequenceSpec, StandardLesson, UmlDiagram } from '../types';
import { countTouched, unitFile, unitFiles, unitOutput } from '../java';

const U = 'lessons/lesson-2-8-cohesion-coupling';

/** CafeDesk: two groups of methods that share no fields. */
const deskDiagram: UmlDiagram = {
  classes: [
    {
      id: 'desk',
      name: 'CafeDesk',
      kind: 'class',
      x: 2,
      y: 2,
      fields: [
        { visibility: '-', name: 'prices', type: 'Map<String, Long>', isFinal: true },
        { visibility: '-', name: 'stamps', type: 'Map<String, Integer>', isFinal: true },
      ],
      methods: [
        { visibility: '+', name: 'prices', params: '', returns: 'Map<String, Long>' },
        { visibility: '+', name: 'addStamp', params: 'customer: String', returns: 'void' },
        { visibility: '+', name: 'freeDrinkDue', params: 'customer: String', returns: 'boolean' },
      ],
    },
  ],
  relations: [],
};

/** The split: Menu and StampBook never meet; Till knows Menu only. */
const splitDiagram: UmlDiagram = {
  classes: [
    {
      id: 'menu',
      name: 'Menu',
      kind: 'class',
      x: 2,
      y: 2,
      fields: [{ visibility: '-', name: 'pricesCents', type: 'Map<String, Long>', isFinal: true }],
      methods: [
        { visibility: '+', name: 'add', params: 'drink: String, priceCents: long', returns: 'void' },
        { visibility: '+', name: 'priceOf', params: 'drink: String', returns: 'long' },
      ],
    },
    {
      id: 'stamps',
      name: 'StampBook',
      kind: 'class',
      x: 58,
      y: 2,
      fields: [
        { visibility: '-', name: 'STAMPS_FOR_FREE_DRINK', type: 'int', isStatic: true, isFinal: true },
        { visibility: '-', name: 'stamps', type: 'Map<String, Integer>', isFinal: true },
      ],
      methods: [
        { visibility: '+', name: 'addStamp', params: 'customer: String', returns: 'void' },
        { visibility: '+', name: 'freeDrinkDue', params: 'customer: String', returns: 'boolean' },
      ],
    },
    {
      id: 'till',
      name: 'Till',
      kind: 'class',
      x: 2,
      y: 24,
      fields: [{ visibility: '-', name: 'menu', type: 'Menu', isFinal: true }],
      methods: [{ visibility: '+', name: 'totalCents', params: 'drinks: List<String>', returns: 'long' }],
    },
  ],
  relations: [{ id: 'uses-menu', from: 'till', to: 'menu', kind: 'association', navigable: true, label: 'menu', toMultiplicity: '1' }],
  stages: [
    { caption: 'Prices go to Menu and stamps go to StampBook: each class keeps only the data its methods use.', add: ['menu', 'stamps'], focus: ['menu', 'stamps'] },
    { caption: 'Till needs prices, so it knows Menu, and nothing about stamps.', add: ['till', 'uses-menu'], focus: ['till', 'uses-menu'] },
  ],
};

const DESK_ORDER = ['CafeDesk.java', 'Menu.java', 'StampBook.java', 'Till.java', 'MenuBoard.java', 'LoyaltyKiosk.java', 'DeskTest.java'];

const before = unitFiles(`${U}/before`, { order: DESK_ORDER });
const beforeChanged = unitFiles(`${U}/before-changed`, { order: DESK_ORDER });
const after = unitFiles(`${U}/after`, { order: DESK_ORDER });
const afterChanged = unitFiles(`${U}/after-changed`, { order: DESK_ORDER });

/** The dependency graph of the front desk, before and after the split (tests left out). */
export const deskDependencies: DependencyGraphPreset = {
  title: 'Dependencies at the front desk, before and after the split',
  versions: [
    {
      label: 'Before: one CafeDesk',
      caption: 'Till, MenuBoard and LoyaltyKiosk all depend on CafeDesk, even the kiosk, which only needs stamps.',
      files: unitFiles(`${U}/before`, { order: DESK_ORDER, tests: 'exclude' }),
    },
    {
      label: 'After: Menu and StampBook',
      caption: 'Two groups with no arrow between them: the price users depend on Menu, and the kiosk depends on StampBook.',
      files: unitFiles(`${U}/after`, { order: DESK_ORDER, tests: 'exclude' }),
    },
  ],
};

const priceSequence: SequenceSpec = {
  participants: [
    { id: 'main', label: 'main: Main' },
    { id: 'till', label: 'till: Till' },
    { id: 'menu', label: 'menu: Menu' },
  ],
  messages: [
    { from: 'main', to: 'till', label: 'totalCents([latte, mocha])', kind: 'sync', caption: 'Main asks the till to total a latte and a mocha.' },
    { from: 'till', to: 'menu', label: 'priceOf("latte")', kind: 'sync', caption: 'Till asks Menu a question. It does not know, or care, that Menu keeps a HashMap inside.' },
    { from: 'menu', to: 'till', label: '450', kind: 'return', caption: 'Menu answers 450. It could keep prices in a list or a file, and Till would never notice.' },
    { from: 'till', to: 'menu', label: 'priceOf("mocha")', kind: 'sync', caption: 'The same question for the next drink.' },
    { from: 'menu', to: 'till', label: '500', kind: 'return', caption: 'Menu answers 500.' },
    { from: 'till', to: 'main', label: '950', kind: 'return', caption: 'The till returns 950. All it knows about Menu is one method: that is low coupling.' },
  ],
};

export const cohesionCouplingLesson: StandardLesson = {
  id: 'cohesion-coupling',
  module: 'm2',
  order: 8,
  number: '2.8',
  title: 'Cohesion and coupling, the two dials of design',
  idea: 'Cohesion is how focused a class is and coupling is how much it leans on other classes; turn cohesion up and coupling down, and each change lands in one place.',
  minutes: 12,
  prerequisites: ['responsibilities', 'relationships', 'encapsulation'],
  outcomes: [
    'Spot low cohesion by checking which fields each method uses, and split a class along that seam.',
    'Read a dependency graph and explain why fewer, narrower dependencies make change cheaper.',
    'Justify a class split in an interview in terms of cohesion and coupling.',
  ],
  analogy: {
    title: 'A utensil drawer and a standard plug',
    body: "A kitchen drawer that holds only utensils is easy to use: you know what's in it, and you know where a new spoon goes. A junk drawer with batteries, takeout menus and one spoon makes every search slow. That is cohesion.\n\nA toaster plugs into a standard socket, so you can swap it without calling an electrician. A hard-wired oven is tied into the house's wiring. That is coupling: how much it costs to change one thing without touching another.",
  },
  pain: {
    story:
      "Daily Grind's front desk runs on one helper class, `CafeDesk`. It keeps the menu prices and the loyalty stamps, and the `Till` reads prices straight out of its map. Everything works, and everything goes through `CafeDesk`.",
    code: unitFiles(`${U}/pain`, { order: ['CafeDesk.java', 'Till.java', 'Main.java'] }),
    changeRequest: '"Seasonal drinks: a drink can be retired from the menu, and a retired drink can\'t be sold or shown."',
    hurts: [
      '`CafeDesk` grows again, and the new menu rule sits next to loyalty code that has nothing to do with it.',
      '`Till` and the menu board both read the raw `prices` map, so both must learn to skip retired drinks.',
      'The loyalty kiosk depends on `CafeDesk` too, so a menu change reopens a class it never needed.',
    ],
  },
  steps: [
    {
      title: 'Ask whether everything belongs together',
      md: '[[cohesion|Cohesion]] is how focused a class is. Look at which fields each method uses: in `CafeDesk`, the price method touches only `prices`, and the stamp methods touch only `stamps`. Two groups of methods that share no data are two classes wearing one name. That is low cohesion, and every change to either group reopens the same file.',
      diagram: { kind: 'uml', diagram: deskDiagram, caption: 'One method reads prices; two read stamps. No method uses both maps.', title: 'CafeDesk and its two unrelated groups' },
    },
    {
      title: 'Split along the seam',
      md: 'Cut where the methods stop sharing data: prices go to `Menu`, and stamps go to `StampBook`. Each new class has one [[responsibility]], so each has one reason to change. Name each class after the one thing it knows; a name like `CafeDesk` or `Manager` often means it knows too much.',
      diagram: { kind: 'uml', diagram: splitDiagram, caption: 'Menu and StampBook never meet. Till knows Menu, and nothing else.', stage: 1, title: 'Menu, StampBook and Till after the split' },
    },
    {
      title: 'Watch the dependency graph redraw',
      md: '[[coupling|Coupling]] is how much a class depends on others. A [[dependency graph]] draws one box per class and one arrow per [[dependency]]; switch between the two versions below. Before, all three clients lean on one hub, so every change to the hub can reach all of them. After, the price users and the loyalty kiosk sit in two groups with no arrow between them.',
      diagram: { kind: 'visualizer', id: 'dependency-graph', preset: deskDependencies, caption: 'The same front desk, before and after the split. Hover a class to light up its arrows.' },
    },
    {
      title: 'Depend on behavior, not on data',
      md: 'Coupling also has a depth. The old `Till` read the desk’s raw map, so it depended on how prices were stored; the new one asks `menu.priceOf(drink)` and knows nothing else. That method is the standard plug from the analogy: small, stable, and agreed by both sides. Hide the data, and the class behind the method can change freely.',
      diagram: { kind: 'sequence', spec: priceSequence, caption: 'Till asks Menu for each price; it never sees the map behind the answer.', title: 'Sequence of a till asking the menu for prices' },
      callout: {
        tone: 'javaNote',
        md: 'An [[interface]] is the other kind of standard plug. Code that declares `List<String>` instead of `ArrayList<String>` works with any list, so either side can change. Lessons 3.5 and 3.8 build on this.',
      },
    },
  ],
  example: {
    intro: 'The core of the split design: `Menu` for prices, `StampBook` for stamps, and a `Till` that asks the menu for each price. The driver uses both halves, and they never meet.',
    files: unitFiles(`${U}/example`, { order: ['Menu.java', 'StampBook.java', 'Till.java', 'Main.java'] }),
    mainClass: 'dailygrind.desk.Main',
    lineNotes: {
      'dailygrind/desk/Menu.java:8': 'The map is private. No other class can see how prices are stored, let alone change them.',
      'dailygrind/desk/Menu.java:17': 'The one question other classes ask. This method is the plug; the map behind it is the wiring.',
      'dailygrind/desk/Menu.java:20': 'An unknown drink fails fast here, in one place, instead of as a null in every caller.',
      'dailygrind/desk/StampBook.java:8': 'The loyalty rule lives next to the data it reads. Changing it to eight stamps touches this file only.',
      'dailygrind/desk/Till.java:8': 'Till depends on Menu and nothing else. It cannot even see StampBook.',
      'dailygrind/desk/Till.java:17': 'Behavior, not data: Till asks for a price instead of reading a map.',
      'dailygrind/desk/Main.java:11': 'Main wires the price side together.',
      'dailygrind/desk/Main.java:14': 'The loyalty side needs no menu at all.',
    },
    output: unitOutput(`${U}/example`),
  },
  beforeAfter: {
    intro: 'Add the menu board and the loyalty kiosk, so three clients use the desk. Here it is both ways: one `CafeDesk` whose maps everyone reads, and the split design where clients ask `Menu` and `StampBook` questions. Then retire a drink in each.',
    changeRequest: '"Seasonal drinks: a drink can be retired from the menu, and a retired drink can\'t be sold or shown."',
    before,
    beforeChanged,
    after,
    afterChanged,
    filesTouched: { before: countTouched(before, beforeChanged), after: countTouched(after, afterChanged) },
    summary:
      'Before, retiring a drink edits `CafeDesk`, `Till` and `MenuBoard`, because both clients read the raw map, plus the test. After, it edits `Menu` and its test: `Till` and `MenuBoard` already ask `priceOf` and `drinks()`, which simply stop returning the retired drink.',
  },
  exerciseId: 'cohesion-coupling-split-class',
  visualizerIds: [],
  tryIt:
    "Daily Grind's `CafeManager` counts stock and minds the tip jar, two jobs that share no data. Split it into `Inventory` and `TipJar`, then delete it. Picture the dependency graph first: when you're done, `Main` should be the only class that knows both.",
  whenToUse: {
    useWhen: [
      "A class's methods fall into groups that use different fields.",
      'One change request keeps touching several classes, the smell called [[shotgun surgery]].',
      'A client depends on a big class but uses only a sliver of it.',
    ],
    avoidWhen: [
      'The pieces would call each other constantly. That is one concern, so keep it together.',
      'The class is small and every method shares the same data.',
      'You would split only to hit a line count.',
    ],
    costs: [
      'More classes to name, find and wire together.',
      'Callers that used both halves now need two collaborators.',
      'A split in the wrong place adds arrows instead of removing them.',
    ],
    alternatives: [
      'Keep the class whole but hide its data behind methods. That alone lowers coupling.',
      'Extract only the one group of methods that changes for its own reasons.',
      'Keep a small front class that delegates to the split classes, when many callers want one entry point.',
    ],
    comparison: {
      caption: 'The two dials, turned the wrong way and the right way.',
      columns: ['Dial', 'Turned the wrong way', 'Turned the right way'],
      rows: [
        ['Cohesion', 'Low: method groups that share no fields, so unrelated changes land in one file', 'High: every method serves one purpose and works on the same data'],
        ['Coupling', "High: classes reach into each other's data, so one change ripples", 'Low: classes meet through a few small, stable methods'],
      ],
    },
  },
  inTheJdk: [
    {
      api: '`java.time` versus `java.util.Date`',
      explanation:
        'In the Java Development Kit (JDK), the old `Date` mixed an instant in time with calendar fields; methods such as `getYear()` were deprecated back in Java 1.1. Java 8’s `java.time` splits those ideas into focused types: `Instant`, `LocalDate`, `ZoneId` and `Duration`.',
    },
    {
      api: '`List` versus `ArrayList`',
      explanation: 'Code that declares `List<String> drinks` depends on the interface, not on one implementation, so it works with an `ArrayList`, a `LinkedList` or `List.of(...)`. That is the standard plug.',
    },
    {
      api: '`List.copyOf` and `Collections.unmodifiableList`',
      explanation: 'Hand out one of these instead of your live list, and callers can read your data without coupling themselves to it. `List.copyOf` returns an unmodifiable copy; `unmodifiableList` returns a read-only view that still shows later changes.',
    },
  ],
  interview: {
    whenToMention:
      'When you explain how you split your classes: say which class owns which data, and point at how few arrows cross between groups. Bring it up again when the interviewer adds a requirement, and show that the change lands in one class.',
    sayItLikeThis: [
      "I'll keep prices in `Menu` and stamps in `StampBook`. They change for different reasons and share no data, so splitting them raises cohesion.",
      '`Till` only needs a price, so it depends on `Menu.priceOf`, not on how the menu stores prices. That keeps the coupling low.',
      "If one change request forces edits in four classes, that's my signal that a concern is spread out, and I'll pull it into one place.",
    ],
    followUps: [
      {
        q: 'How do you spot low cohesion?',
        a: "Groups of methods that use different fields, a name like `Manager` or `Helper`, and changes for unrelated reasons that keep landing in the same file.",
      },
      {
        q: 'Is zero coupling the goal?',
        a: 'No. Classes have to work together, so some coupling is the point. Aim for few dependencies, through small and stable methods, pointing toward the classes that change least.',
      },
      {
        q: 'How do cohesion and coupling relate to the Single Responsibility Principle (SRP)?',
        a: 'SRP is cohesion stated as a rule: one reason to change per class. Splitting by reason to change usually lowers coupling too, because each client then depends only on the piece it uses.',
      },
    ],
    redFlags: [
      'A `Manager`, `Helper` or `Utils` class that collects unrelated methods.',
      "Clients reaching into another class's collections or fields.",
      'Splitting one concern into tiny classes that all need each other: more arrows, not fewer.',
      'Calling a design decoupled while every class depends on one hub.',
    ],
  },
  mistakes: [
    'Splitting one concern into pieces that constantly call each other. That adds arrows instead of removing them.',
    'Returning a live internal collection, which couples every caller to how the data is stored.',
    'Naming a class `Manager`, `Helper` or `Utils`, which invites anything in.',
    'Chasing zero coupling. Some dependencies are the whole point; keep them few and stable.',
    'Judging cohesion by size. A short class can still do two unrelated jobs.',
  ],
  quiz: [
    {
      kind: 'predictOutput',
      id: 'cc-q1',
      prompt: 'A caller reaches into the menu, then tries the copy. What does this print?',
      snippetId: 'cohesion-coupling-live-map',
      distractors: ['450\nread-only\n450', '1\nread-only\n2', '1\n1'],
      distractorWhy: [
        "`prices()` returns the menu's own map, not a copy, so the caller's `put` changes the latte price to 1.",
        '`Map.copyOf` returns an unmodifiable copy, so `put` throws before anything changes, and the menu never sees the copy anyway.',
        'An unmodifiable map does not ignore writes quietly: `put` throws `UnsupportedOperationException`, so read-only is printed.',
      ],
      why: 'The first caller reached into the live map and changed the price to 1. The copy refused the second write with an exception, so the price stayed 1.',
    },
    {
      kind: 'single',
      id: 'cc-q2',
      prompt: 'Which class has the highest cohesion?',
      options: [
        { text: '`TipJar`, whose three methods all read or change its one `totalCents` field.', correct: true, why: 'Every method works on the same data for the same purpose.' },
        { text: '`CafeDesk`, whose price methods and stamp methods use different maps.', correct: false, why: 'Two groups that share no fields is the classic sign of low cohesion.' },
        { text: '`Utils`, a class of static helpers for dates, strings and money.', correct: false, why: 'Three unrelated jobs, grouped only by being helpful.' },
        { text: '`OrderManager`, which saves orders, emails receipts and prints labels.', correct: false, why: 'Three reasons to change in one class: storage, messaging and printing.' },
      ],
    },
    {
      kind: 'multi',
      id: 'cc-q3',
      prompt: 'Which of these couple two classes tightly?',
      options: [
        { text: "The till reads the menu's internal `Map` and calls `get` on it.", correct: true, why: 'The till now depends on how Menu stores prices, so a storage change breaks it.' },
        { text: 'The till calls `menu.priceOf(drink)`.', correct: false, why: 'One call to a method Menu promises to keep: that is loose coupling.' },
        { text: 'A method builds `new SmtpMailer("mail.dailygrind.example")` deep inside its body.', correct: true, why: 'It is hard-wired to one concrete class and its settings, like an oven wired into the wall.' },
        { text: 'Adding a field to `CafeDesk` forces edits in `Till`, `MenuBoard` and the kiosk.', correct: true, why: 'That ripple, shotgun surgery, is what tight coupling feels like.' },
        { text: 'The kiosk receives a `StampBook` in its constructor and calls two of its methods.', correct: false, why: 'Receiving a collaborator and using its methods is normal, narrow coupling.' },
      ],
    },
    {
      kind: 'single',
      id: 'cc-q4',
      prompt: 'With the split design, the free-drink rule changes to eight stamps. Which files change?',
      options: [
        { text: '`StampBook.java` and its test', correct: true, why: 'The rule lives in one place, and nothing else reads the stamp count.' },
        { text: '`StampBook.java`, `LoyaltyKiosk.java` and `Menu.java`', correct: false, why: 'The kiosk only asks `freeDrinkDue`, and Menu knows nothing about stamps.' },
        { text: 'Every class that used the desk', correct: false, why: 'That was the old design, where everything depended on `CafeDesk`.' },
        { text: '`Till.java`, because the till rings up the free drink', correct: false, why: 'Till depends on Menu only. It never sees stamps.' },
      ],
    },
    {
      kind: 'spotLines',
      id: 'cc-q5',
      prompt: 'Click the four lines that declare fields or methods that do not belong in `Menu`.',
      file: unitFile(`${U}/quiz-spot`, 'Menu.java'),
      answerLines: [9, 10, 20, 24],
      why: {
        9: 'A stamps map has nothing to do with prices. It belongs with the loyalty code.',
        10: 'Shift hours are staff data. A menu does not need to know who worked when.',
        20: 'addStamp uses only the stamps field and never a price: it belongs in another class.',
        24: 'logShift uses only shiftHours. It changes for payroll reasons, not menu reasons.',
      },
    },
  ],
  takeaways: [
    'Cohesion asks whether a class’s parts belong together; coupling asks how much it leans on other classes.',
    'Split a class where its methods stop sharing data, so each client depends only on the piece it uses.',
    'Depend on behavior, not data: a caller of `priceOf` survives a change that breaks every reader of the map.',
  ],
  deeper: [
    {
      title: 'measuring the two dials',
      blocks: [
        {
          kind: 'prose',
          md: 'Tools put numbers on both dials. Lack of cohesion in methods (LCOM) counts pairs of methods that share no fields. Fan-out counts the classes a class uses, and fan-in counts the classes that use it; the graph above labels each box with both.',
        },
        {
          kind: 'prose',
          md: "Robert C. Martin's instability metric divides fan-out by fan-in plus fan-out. A class near 1 uses many others but few use it, so it is cheap to change; a class near 0 is the opposite and should be stable. In an interview, just count the arrows that cross between groups.",
        },
      ],
    },
    {
      title: 'kinds of coupling, from loosest to tightest',
      blocks: [
        {
          kind: 'prose',
          md: 'Classic structured design ranks coupling. Passing simple values is the loosest; passing a whole object when one field would do is tighter; passing a flag that tells the callee what to do is tighter still. Sharing global data is worse, and reaching into another module’s internals is the tightest of all, which is what `CafeDesk`’s live map invites.',
        },
      ],
    },
    {
      title: 'thread safety',
      blocks: [
        {
          kind: 'prose',
          md: 'A class that hands out its live map is hard to make [[thread-safe]]: callers can change the map from any thread while the class is reading it. A cohesive class that keeps its data private can guard it with one lock, because every access goes through its own methods.',
        },
      ],
    },
    {
      title: 'modern Java: modules, and the classic form',
      blocks: [
        {
          kind: 'prose',
          md: '[[record|Records]] (Java 16) make small, focused value types cheap to write. The Java Platform Module System (Java 9) controls coupling at a larger scale: a module exports only the packages it chooses, and the rest stay hidden. The classic form, which works on any Java version, is a [[package-private]] class: leave off `public`, and only its own package can use it.',
        },
      ],
    },
  ],
  flashcards: [
    { front: 'What is cohesion?', back: 'How focused a class is. High cohesion: every method serves one purpose and works on the same data.' },
    { front: 'What is coupling?', back: 'How much a class depends on other classes, and on how much of their detail.' },
    { front: 'Name three signs of low cohesion.', back: 'Method groups that share no fields; names like Manager or Helper; unrelated changes landing in the same file.' },
    { front: 'What is the tightest kind of coupling?', back: "Reaching into another class's internals, such as its fields or a live collection it hands out." },
    { front: 'What does shotgun surgery tell you?', back: 'One concern is spread across many classes. Pull it into one place.' },
    { front: 'What should a dependency graph look like after a good split?', back: 'Separate groups with few arrows between them, and each client pointing only at the class it uses.' },
  ],
  glossaryTerms: [
    'cohesion',
    'coupling',
    'responsibility',
    'dependency',
    'dependency-graph',
    'shotgun-surgery',
    'separation-of-concerns',
    'god-class',
    'interface',
    'encapsulation',
    'information-hiding',
    'unmodifiable-collection',
    'package-private',
    'thread-safe',
  ],
  related: ['srp', 'dip', 'program-to-interface', 'tell-dont-ask', 'code-smells', 'responsibilities'],
};

export default cohesionCouplingLesson;
