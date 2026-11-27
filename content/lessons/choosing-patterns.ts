import type { Block, PatternScenePreset, StandardLesson, UmlDiagram } from '../types';
import { countTouched, unitFiles, unitOutput } from '../java';
import { whichPatternTree } from '../decisions/which-pattern';

const U = 'lessons/lesson-7-13-choosing-patterns';

/** The pain: Visitor over a set of drinks that keeps growing. */
const misappliedDiagram: UmlDiagram = {
  classes: [
    {
      id: 'drink',
      name: 'Drink',
      kind: 'interface',
      x: 2,
      y: 2,
      fields: [],
      methods: [{ visibility: '+', name: 'accept', params: 'DrinkVisitor<R>', returns: 'R', isAbstract: true }],
    },
    { id: 'latte', name: 'Latte', kind: 'record', x: 2, y: 20, fields: [], methods: [] },
    { id: 'tea', name: 'Tea', kind: 'record', x: 18, y: 20, fields: [], methods: [] },
    {
      id: 'visitor',
      name: 'DrinkVisitor',
      kind: 'interface',
      typeParams: 'R',
      x: 46,
      y: 2,
      fields: [],
      methods: [
        { visibility: '+', name: 'visit', params: 'Latte', returns: 'R', isAbstract: true },
        { visibility: '+', name: 'visit', params: 'Tea', returns: 'R', isAbstract: true },
      ],
    },
    {
      id: 'price',
      name: 'PriceVisitor',
      kind: 'class',
      x: 38,
      y: 20,
      fields: [],
      methods: [
        { visibility: '+', name: 'visit', params: 'Latte', returns: 'Long' },
        { visibility: '+', name: 'visit', params: 'Tea', returns: 'Long' },
      ],
    },
    {
      id: 'caffeine',
      name: 'CaffeineVisitor',
      kind: 'class',
      x: 66,
      y: 20,
      fields: [],
      methods: [
        { visibility: '+', name: 'visit', params: 'Latte', returns: 'Integer' },
        { visibility: '+', name: 'visit', params: 'Tea', returns: 'Integer' },
      ],
    },
  ],
  relations: [
    { id: 'r-latte', from: 'latte', to: 'drink', kind: 'realization' },
    { id: 'r-tea', from: 'tea', to: 'drink', kind: 'realization' },
    { id: 'accepts', from: 'drink', to: 'visitor', kind: 'dependency', label: 'accept(visitor)' },
    { id: 'r-price', from: 'price', to: 'visitor', kind: 'realization' },
    { id: 'r-caffeine', from: 'caffeine', to: 'visitor', kind: 'realization' },
  ],
};

/** Three look-alike wrappers, each handling the same kind of call for a different reason. */
export const wrappersScene: PatternScenePreset = {
  title: 'Decorator, Proxy and Adapter at work',
  nodes: [
    { id: 'main', label: 'main : Main', x: 2, y: 14 },
    { id: 'holiday', label: 'holiday : HolidayMenu', lines: ['adds 50 cents'], x: 22, y: 4 },
    { id: 'cached', label: 'cached : CachingMenu', lines: ['cache: empty'], x: 52, y: 4 },
    { id: 'cafe', label: 'cafe : CafeMenu', lines: ['lookups: 0'], x: 80, y: 4 },
    { id: 'bottles', label: 'bottles : BottleMenu', lines: ['drink name to code'], x: 22, y: 24 },
    { id: 'supplier', label: 'supplier : BottleSupplier', lines: ['unitPriceCents(sku)'], x: 22, y: 38 },
  ],
  links: [
    { id: 'to-holiday', from: 'main', to: 'holiday' },
    { id: 'to-cached', from: 'holiday', to: 'cached' },
    { id: 'to-cafe', from: 'cached', to: 'cafe' },
    { id: 'to-bottles', from: 'main', to: 'bottles' },
    { id: 'to-supplier', from: 'bottles', to: 'supplier' },
  ],
  steps: [
    {
      caption: 'The first call passes through both wrappers. The proxy has no cached answer yet, so it asks the real menu, and the decorator adds 50 cents on the way back.',
      code: 'holiday.priceCents("latte"); // first time',
      update: { cached: { lines: ['cache: latte=450'] }, cafe: { lines: ['lookups: 1'] } },
      signals: [
        { path: ['main', 'holiday'], label: 'priceCents("latte")' },
        { path: ['holiday', 'cached'], wave: 1 },
        { path: ['cached', 'cafe'], wave: 2 },
        { path: ['cafe', 'cached'], label: '450', back: true, wave: 3 },
        { path: ['cached', 'holiday'], back: true, wave: 4 },
        { path: ['holiday', 'main'], label: '500', back: true, wave: 5 },
      ],
      badges: { cached: 'miss: asks the real menu' },
    },
    {
      caption: 'The second call stops at the proxy, which answers from its cache. The answer is the same and the real menu is never asked: the proxy controls access.',
      code: 'holiday.priceCents("latte"); // again',
      signals: [
        { path: ['main', 'holiday'], label: 'priceCents("latte")' },
        { path: ['holiday', 'cached'], wave: 1 },
        { path: ['cached', 'holiday'], label: '450', back: true, wave: 2 },
        { path: ['holiday', 'main'], label: '500', back: true, wave: 3 },
      ],
      badges: { cached: 'hit: answers from cache' },
    },
    {
      caption: 'The adapter is the odd one out: it changes the interface. It turns a drink name into the supplier’s code and calls a method the till could never call directly.',
      code: 'bottles.priceCents("cold brew can");',
      update: { bottles: { lines: ['cold brew can = CB-330'] } },
      signals: [
        { path: ['main', 'bottles'], label: 'priceCents("cold brew can")' },
        { path: ['bottles', 'supplier'], label: 'unitPriceCents("CB-330")', wave: 1 },
        { path: ['supplier', 'bottles'], label: '375', back: true, wave: 2 },
        { path: ['bottles', 'main'], back: true, wave: 3 },
      ],
    },
    {
      caption: 'All three hold another object and forward calls to it, so their class diagrams look alike. Name each one by its intent: what the wrapper is for.',
      focus: ['holiday', 'cached', 'bottles'],
      badges: { holiday: 'Decorator: adds behavior', cached: 'Proxy: controls access', bottles: 'Adapter: changes interface' },
    },
  ],
};

const behaviorTable: Block = {
  kind: 'table',
  caption: 'Three behavioral look-alikes: the same shape, a different answer to "who decides?"',
  columns: ['Pattern', 'What varies', 'Who decides', 'Daily Grind example'],
  rows: [
    ['Strategy', 'The rule used for one job', 'The caller, usually once', 'This week’s promotion, injected into Checkout'],
    ['State', 'Behavior as the object’s status changes', 'The object itself, on each event', 'An order that refuses to brew until it is paid'],
    ['Command', 'Which request runs, and when', 'Whoever queues, runs or undoes it', 'An undoable "add a muffin to the cart" request'],
  ],
};

const creationTable: Block = {
  kind: 'table',
  caption: 'Three creational look-alikes: each keeps new out of the calling code, for a different reason.',
  columns: ['Pattern', 'What it hides', 'You call', 'Daily Grind example'],
  rows: [
    ['Factory Method', 'Which class gets created', 'One method that returns an interface', 'A fulfillment chosen from an order code'],
    ['Abstract Factory', 'Which family of classes gets created', 'A factory object with one method per product', 'Matching cups, lids and sleeves for one takeaway brand'],
    ['Builder', 'How one complicated object is put together', 'A chain of setters, then build()', 'A custom drink with a size, milk, shots and syrups'],
  ],
};

const scenarioQuiz: Block[] = [
  {
    kind: 'quickCheck',
    question: {
      kind: 'single',
      id: 'chs-t1',
      prompt: 'A parking lot charges by the hour on weekdays and a flat rate on weekends, and the owner will keep adding fee rules. The lot just applies whichever rule it is given. Which pattern fits?',
      options: [
        { text: 'Strategy', correct: true, why: 'Each fee rule is an interchangeable algorithm chosen from outside and injected into the lot, so a new rule is a new class.' },
        { text: 'State', correct: false, why: 'The lot does not switch rules by itself as events arrive; the rule is picked from outside.' },
        { text: 'Decorator', correct: false, why: 'Fees here replace each other rather than stacking as layers around a base price.' },
        { text: 'Template Method', correct: false, why: 'It would fix each rule in a subclass of the lot, so rules could not be swapped on an existing lot.' },
      ],
    },
  },
  {
    kind: 'quickCheck',
    question: {
      kind: 'single',
      id: 'chs-t2',
      prompt: 'A vending machine’s buttons do different things depending on whether money has been inserted, a product chosen, or the machine is empty. Which pattern fits?',
      options: [
        { text: 'State', correct: true, why: 'The machine changes its own behavior as events arrive. Each state object handles the buttons its own way and picks the next state.' },
        { text: 'Strategy', correct: false, why: 'Nobody outside picks the behavior; the machine moves between modes by itself.' },
        { text: 'Command', correct: false, why: 'Button presses could be commands, but that does not explain why the same press means different things at different times.' },
        { text: 'Observer', correct: false, why: 'Observer tells listeners about changes; it does not decide what a button does.' },
      ],
    },
  },
  {
    kind: 'quickCheck',
    question: {
      kind: 'single',
      id: 'chs-t3',
      prompt: 'A text editor needs undo and redo for typing, deleting and pasting. Which pattern fits best?',
      options: [
        { text: 'Command', correct: true, why: 'Each edit becomes an object that can run and reverse itself, so undo and redo are two stacks of commands.' },
        { text: 'Memento', correct: false, why: 'Snapshots would work, but saving the whole document before every keystroke costs far more memory than storing each small change.' },
        { text: 'Strategy', correct: false, why: 'Strategy swaps one algorithm; it keeps no history of requests to undo.' },
        { text: 'Observer', correct: false, why: 'Observer broadcasts changes to listeners; it cannot take a change back.' },
      ],
    },
  },
  {
    kind: 'quickCheck',
    question: {
      kind: 'single',
      id: 'chs-t4',
      prompt: 'Your checkout must call a payment company’s software development kit (SDK), whose methods and types do not match your `PaymentGateway` interface. Which pattern fits?',
      options: [
        { text: 'Adapter', correct: true, why: 'A class that implements PaymentGateway and translates each call into the company’s methods is exactly an adapter.' },
        { text: 'Proxy', correct: false, why: 'A proxy keeps the same interface as the object it wraps; here the interfaces differ.' },
        { text: 'Decorator', correct: false, why: 'A decorator adds behavior behind an interface the wrapped object already has.' },
        { text: 'Facade', correct: false, why: 'A facade simplifies a complicated subsystem behind a new, smaller interface; the problem here is a mismatch, not complexity.' },
      ],
    },
  },
  {
    kind: 'quickCheck',
    question: {
      kind: 'single',
      id: 'chs-t5',
      prompt: 'Customers can add any combination of extra shots, oat milk and caramel to a drink, and each one adds to the price. Which pattern fits?',
      options: [
        { text: 'Decorator', correct: true, why: 'Each add-on wraps the drink behind the same interface and adds its cost, and wrappers stack in any combination.' },
        { text: 'Builder', correct: false, why: 'A builder assembles an object once; it does not make each add-on a layer that changes the price behavior.' },
        { text: 'Strategy', correct: false, why: 'A drink would hold one pricing rule, not any number of stacked add-ons.' },
        { text: 'Adapter', correct: false, why: 'Nothing here has the wrong interface; the add-ons extend behavior.' },
      ],
    },
  },
  {
    kind: 'quickCheck',
    question: {
      kind: 'single',
      id: 'chs-t6',
      prompt: 'A takeaway order needs a cup, a lid and a sleeve, and each partner brand supplies its own matching set. Which pattern fits?',
      options: [
        { text: 'Abstract Factory', correct: true, why: 'One factory per brand creates the whole family, so a cup never meets a lid from another brand.' },
        { text: 'Factory Method', correct: false, why: 'A single factory method creates one product; the point here is keeping three products in a matching set.' },
        { text: 'Builder', correct: false, why: 'A builder assembles one complicated object step by step, not a family of separate matching objects.' },
        { text: 'Prototype', correct: false, why: 'Cloning existing objects does not guarantee that the pieces come from the same brand.' },
      ],
    },
  },
];

const SNAPSHOT_ORDER = ['Drink.java', 'Latte.java', 'Tea.java', 'ColdBrew.java', 'DrinkVisitor.java', 'PriceVisitor.java', 'CaffeineVisitor.java', 'DrinkTest.java', 'ColdBrewTest.java'];
const EXAMPLE_ORDER = ['Menu.java', 'CafeMenu.java', 'CachingMenu.java', 'HolidayMenu.java', 'BottleSupplier.java', 'BottleMenu.java', 'Main.java'];

const before = unitFiles(`${U}/before`, { order: SNAPSHOT_ORDER });
const beforeChanged = unitFiles(`${U}/before-changed`, { order: SNAPSHOT_ORDER });
const after = unitFiles(`${U}/after`, { order: SNAPSHOT_ORDER });
const afterChanged = unitFiles(`${U}/after-changed`, { order: SNAPSHOT_ORDER });

export const choosingPatternsLesson: StandardLesson = {
  id: 'choosing-patterns',
  module: 'm7',
  order: 13,
  number: '7.13',
  title: 'Choosing the right pattern',
  idea: 'Pick a pattern by the change you expect and the job it does, not by how impressive it looks, and tell look-alikes apart by their intent rather than their class diagrams.',
  minutes: 14,
  prerequisites: ['design-patterns-intro', 'strategy', 'decorator'],
  outcomes: [
    'Narrow a problem to a pattern family, then to one pattern, with a few questions.',
    'Tell look-alikes apart: Strategy, State and Command; Decorator, Proxy and Adapter; Factory Method, Abstract Factory and Builder.',
    'Justify a pattern in an interview by the change it makes cheap, or argue for no pattern at all.',
  ],
  analogy: {
    title: 'Choosing a tool by the job',
    body: 'A carpenter does not reach for the shiniest tool in the box. To drive a nail she takes a hammer, to drive a screw a screwdriver, and a nail gun only when there are hundreds of nails. Patterns work the same way: the job, and how often it comes up, decides the tool.',
  },
  pain: {
    story:
      'After reading about Visitor, a Daily Grind developer rebuilt the drinks menu with it: `PriceVisitor` and `CaffeineVisitor` walk `Latte` and `Tea`. It works, the tests pass, and it looked impressive in review. But the café adds a new drink almost every month, while nobody has asked for a third report in a year.',
    code: unitFiles(`${U}/pain`, { order: ['Drink.java', 'Latte.java', 'Tea.java', 'DrinkVisitor.java', 'PriceVisitor.java', 'CaffeineVisitor.java', 'Main.java'] }),
    changeRequest: '"Add cold brew to the menu: $4.25, with 200 mg of caffeine."',
    hurts: [
      'Cold brew edits `DrinkVisitor`, `PriceVisitor` and `CaffeineVisitor`, because a visitor needs a method for every drink.',
      'A drink’s price and caffeine live in two classes far away from the drink, so reading one drink means opening three files.',
      'The pattern makes the rare change cheap and the frequent one expensive. That is [[pattern-itis]]: a pattern chosen for its looks rather than for the change it serves.',
    ],
  },
  steps: [
    {
      title: 'Start from the change, not the pattern',
      md: 'In this menu, `DrinkVisitor` plays the visitor role and each drink is an element. Visitor makes new operations cheap and new types expensive, and here the drinks are what keep arriving. A [[design-pattern|design pattern]] is a tool for one kind of change, so the first question is always which change you expect most often.',
      diagram: { kind: 'uml', diagram: misappliedDiagram, caption: 'DrinkVisitor plays the visitor role and the drinks are its elements. Every new drink adds a visit method here and in both visitors.', title: 'A Visitor over a growing set of drinks' },
    },
    {
      title: 'Ask what the design struggles with',
      md: 'The [[gang-of-four|Gang of Four]] sorted their patterns by the problem they solve: [[creational-pattern|creating objects]], [[structural-pattern|wrapping and combining them]], and [[behavioral-pattern|varying behavior]]. Start there, then let one more question split the look-alikes. The answer is a first guess to check against the change you expect, not a verdict.',
      diagram: { kind: 'decision', title: 'Which pattern?', tree: whichPatternTree, caption: 'Answer two questions; the path ends in a pattern and the reason for it.' },
    },
    {
      title: 'Strategy, State or Command?',
      md: 'These three can share one class diagram: an object holding an interface and calling it. What differs is who decides. With the [[strategy-pattern|Strategy pattern]] the caller picks a rule, with the [[state-pattern|State pattern]] the object switches itself as events arrive, and with the [[command-pattern|Command pattern]] each request becomes an object that can be queued, logged or undone.',
      diagram: behaviorTable,
    },
    {
      title: 'Decorator, Proxy or Adapter?',
      md: 'All three wrap another object, and in code they look almost the same. A [[decorator-pattern|decorator]] adds behavior behind the same interface, a [[proxy-pattern|proxy]] controls access behind the same interface, and an [[adapter-pattern|adapter]] changes the interface. Watch one call go through each.',
      diagram: { kind: 'visualizer', id: 'object-scene', preset: wrappersScene, caption: 'The same kind of call, through a decorator, a proxy and an adapter.' },
    },
    {
      title: 'Factory Method, Abstract Factory or Builder?',
      md: 'All three keep `new` out of the calling code. [[factory-method|Factory Method]] hides which class to create, [[abstract-factory|Abstract Factory]] hides which family of matching classes, and a [[builder-pattern|builder]] hides how one complicated object is put together. Ask whether the hard part is the choice of class, keeping a set consistent, or the number of options.',
      diagram: creationTable,
    },
  ],
  example: {
    intro: 'The three wrappers from the animation, as runnable code: a proxy that caches, a decorator that adds a holiday surcharge, and an adapter for a supplier’s price list, all behind one `Menu` interface. Turn on line notes to see where their code differs and where it does not.',
    files: unitFiles(`${U}/example`, { order: EXAMPLE_ORDER }),
    mainClass: 'dailygrind.prices.Main',
    lineNotes: {
      'dailygrind/prices/Menu.java:5': 'One interface for all four classes. That is why the wrappers can stand in for the real menu, and why they look alike.',
      'dailygrind/prices/CafeMenu.java:16': 'The counter shows when the real menu is asked; a real system would query a database here.',
      'dailygrind/prices/CachingMenu.java:9': 'A proxy holds the real object behind the same interface.',
      'dailygrind/prices/CachingMenu.java:18': 'The proxy’s whole job: answer from the cache, and ask the real menu only on a miss. The price itself never changes.',
      'dailygrind/prices/HolidayMenu.java:9': 'Structurally the same as the proxy: a field holding another Menu.',
      'dailygrind/prices/HolidayMenu.java:17': 'The decorator’s whole job: change the answer by adding behavior on top of whatever it wraps.',
      'dailygrind/prices/BottleSupplier.java:9': 'Someone else’s method: a product code instead of a drink name, and an int instead of a long. The till cannot call it directly.',
      'dailygrind/prices/BottleMenu.java:7': 'The adapter implements our interface and holds their class, which does not implement it.',
      'dailygrind/prices/BottleMenu.java:23': 'The translation: our call becomes their call, and their int widens into our long.',
      'dailygrind/prices/Main.java:10': 'Wrappers stack: the decorator wraps the proxy, which wraps the real menu.',
      'dailygrind/prices/Main.java:15': 'Two calls through the proxy, one lookup in the real menu.',
    },
    output: unitOutput(`${U}/example`),
  },
  beforeAfter: {
    intro: 'Here is the drinks menu written both ways, each with its tests: the Visitor version from the pain, and plain classes where each drink answers for itself. Then the change request the café actually keeps sending lands on each.',
    changeRequest: '"Add cold brew to the menu: $4.25, with 200 mg of caffeine."',
    before,
    beforeChanged,
    after,
    afterChanged,
    filesTouched: { before: countTouched(before, beforeChanged), after: countTouched(after, afterChanged) },
    summary:
      'Before, cold brew edits `DrinkVisitor`, `PriceVisitor`, `CaffeineVisitor` and the test, on top of adding `ColdBrew`. After, it adds `ColdBrew` and its own test and edits no existing file: the simpler design fits the change that actually happens.',
  },
  exerciseId: null,
  visualizerIds: ['object-scene'],
  tryIt:
    'This lesson’s exercise is a scenario quiz, as in an interview: for each requirement, pick the pattern that fits, then read why the others do not. Answer from the change each scenario describes, not from the pattern that sounds most impressive.',
  tryItBlocks: scenarioQuiz,
  whenToUse: {
    useWhen: [
      'A change keeps landing in the same place, and a pattern turns each one into a new class instead of an edit.',
      'Your team, or your interviewer, knows the pattern’s name, so it shortens the explanation.',
      'The pattern’s cost, usually more classes, is smaller than the cost of the changes it absorbs.',
    ],
    avoidWhen: [
      'Nothing varies yet. A pattern for a single case is [[pattern-itis]].',
      'The variation is a single value, such as a discount percentage. Pass it as a parameter.',
      'The pattern makes your most frequent change more expensive, like Visitor over a growing set of types.',
    ],
    costs: [
      'More classes and more indirection for every reader.',
      'A pattern fixed in the wrong place resists the change that actually comes.',
      'Time spent debating pattern names instead of solving the problem.',
    ],
    alternatives: [
      'A plain method, an `if` or a parameter, until the second case arrives.',
      'A lambda, for a variation that fits on one line.',
      'An enum with behavior, for a small, closed set of cases.',
    ],
    comparison: {
      caption: 'Look-alikes side by side: the structure matches, the intent differs.',
      columns: ['Look-alikes', 'Shared structure', 'Tell them apart by'],
      rows: [
        ['Strategy, State, Command', 'An object holding an interface it calls', 'Who decides, and whether the request is kept, queued or undone'],
        ['Decorator, Proxy, Adapter', 'A wrapper forwarding to another object', 'Adds behavior, controls access, or changes the interface'],
        ['Factory Method, Abstract Factory, Builder', 'Creation moved out of the calling code', 'One class, a matching family, or one complicated object built in steps'],
      ],
    },
  },
  inTheJdk: [
    {
      api: '`java.io.InputStreamReader` and `java.io.BufferedReader`',
      explanation: 'Both wrap a stream, and they are two different look-alikes in the Java Development Kit (JDK). `InputStreamReader` is an adapter: it turns a byte `InputStream` into a character `Reader`. `BufferedReader` is a decorator: a `Reader` that wraps another `Reader` and adds buffering and `readLine`.',
    },
    {
      api: '`Comparator`, and a `Runnable` given to an `ExecutorService`',
      explanation: 'A `Comparator` is a strategy: `List.sort` calls it whenever it compares two elements. A `Runnable` handed to an executor is a command: a request turned into an object that waits in a queue and runs later, on another thread.',
    },
    {
      api: '`Collection.iterator()`, `DocumentBuilderFactory` and `HttpRequest.newBuilder()`',
      explanation: 'Each collection class decides which iterator to create, which is Factory Method. `DocumentBuilderFactory.newInstance()` returns a concrete factory chosen at run time, which then creates the matching parser objects, the Abstract Factory shape. `HttpRequest.newBuilder()` assembles a request step by step, which is Builder.',
    },
  ],
  interview: {
    whenToMention:
      'Every pattern you name in an interview should come with the requirement that earned it. Bring patterns up after you have the entities and the likely changes, and say which change each one makes cheap. When two patterns look alike, name the difference out loud.',
    sayItLikeThis: [
      'Fee rules will keep changing and the lot just applies whichever one it is given, so this is Strategy, not State: the lot never switches rules by itself.',
      'I’ll wrap the payment company’s client in an adapter, because its interface doesn’t match ours. It adds no behavior, so it isn’t a decorator.',
      'I considered Visitor for the reports, but new item types arrive more often than new reports, so plain methods on the classes are simpler here.',
    ],
    followUps: [
      {
        q: 'Why did you choose this pattern over simpler code?',
        a: 'Point to the change it makes cheap, and show what that change would cost without it, such as one new class instead of edits in three. If you cannot name such a change, the simpler code is the better answer.',
      },
      {
        q: 'Decorator and Proxy have the same structure. How do you tell them apart?',
        a: 'By intent. A decorator adds behavior and is meant to be stacked; a proxy keeps the behavior and controls access to the real object, for caching, lazy loading or permission checks. A client should not be able to tell a proxy from the real thing.',
      },
      {
        q: 'When is no pattern the right answer?',
        a: 'When nothing varies yet, or the variation is a single value you can pass as a parameter. Start simple and add the pattern when the second or third case arrives, following the [[rule-of-three|rule of three]].',
      },
    ],
    redFlags: [
      'Naming patterns without the requirement that justifies them.',
      'Choosing a pattern because it is impressive, such as Visitor over types that keep growing.',
      'Mixing up look-alikes, such as calling every wrapper a decorator.',
    ],
  },
  mistakes: [
    'Choosing a pattern by its name, then bending the requirements to fit it. Start from the change you expect.',
    'Calling every wrapper a decorator. Ask what the wrapper is for: adding behavior, controlling access, or changing the interface.',
    'Adding patterns for changes that may never come, which is [[speculative-generality|speculative generality]]. Add the pattern when the second case arrives.',
    'Treating the decision tree as a verdict. It narrows the options; the change you expect makes the final call.',
  ],
  quiz: [
    {
      kind: 'predictOutput',
      id: 'chs-q1',
      prompt: '`WithMilk` wraps `Cached`, which wraps `Kitchen`. What does the program print?',
      snippetId: 'choosing-patterns-wrappers',
      distractors: ['460\n520\n1', '460\n460\n2', '400\n400\n1'],
      distractorWhy: [
        'The decorator adds 60 to whatever the proxy returns, and the proxy returns the same cached 400 each time, so both lines are 460.',
        'The proxy caches the latte after the first call, so the kitchen is asked once, not twice.',
        'The cache sits inside the decorator, so the decorator still adds its 60 to the cached price.',
      ],
      why: 'The first call misses the cache, asks the kitchen once, and the decorator adds 60. The second call is answered by the cache and still passes through `WithMilk`. So 460 twice, and one kitchen lookup.',
    },
    {
      kind: 'single',
      id: 'chs-q2',
      prompt: 'Strategy and State can share the same class diagram. What really tells them apart?',
      options: [
        { text: 'Who decides when the behavior changes: the caller, or the object itself', correct: true, why: 'A strategy is chosen from outside and stays put; a state object is swapped by the object as events arrive.' },
        { text: 'Strategy uses an interface, and State uses an abstract class', correct: false, why: 'Either pattern can use either. That is a detail, not the intent.' },
        { text: 'State is for concurrency, and Strategy is for algorithms', correct: false, why: 'Neither pattern is about threads.' },
        { text: 'Nothing: they are two names for one pattern', correct: false, why: 'The structure matches, but the intent differs, and the intent decides which changes stay cheap.' },
      ],
    },
    {
      kind: 'single',
      id: 'chs-q3',
      prompt: 'Which of these wrappers changes the interface it offers to its callers?',
      options: [
        { text: 'An adapter', correct: true, why: 'It exists to make one interface look like another, such as the supplier’s price list behind our Menu.' },
        { text: 'A decorator', correct: false, why: 'A decorator keeps the interface of what it wraps and adds behavior behind it.' },
        { text: 'A proxy', correct: false, why: 'A proxy keeps the same interface on purpose, so callers cannot tell it from the real object.' },
        { text: 'A caching layer such as `CachingMenu`', correct: false, why: 'That is a proxy: same interface, controlled access.' },
      ],
    },
    {
      kind: 'single',
      id: 'chs-q4',
      prompt: 'A teammate wants Visitor for a menu whose drink types change every month but whose two reports never change. What do you suggest?',
      options: [
        { text: 'Keep the methods on the drink classes, because new types are the frequent change and Visitor makes them expensive', correct: true, why: 'With methods on the classes, a new drink is one new class. With Visitor it edits the interface and every visitor.' },
        { text: 'Use Visitor, because it is the standard pattern for menus', correct: false, why: 'No pattern is standard for a domain; the expected change decides.' },
        { text: 'Use Visitor and add a default visit method that ignores unknown drinks', correct: false, why: 'Silently ignoring a new drink hides missing prices, which is worse than a compile error.' },
        { text: 'Replace both reports with one big switch on the drink’s class name', correct: false, why: 'A switch on a type name repeats the type check and compiles even when a drink is missing.' },
      ],
    },
    {
      kind: 'multi',
      id: 'chs-q5',
      prompt: 'Which are good reasons to choose a pattern?',
      options: [
        { text: 'It makes the change you expect most often cheap', correct: true, why: 'That is the core reason: a pattern pays for its extra classes by absorbing a frequent change.' },
        { text: 'Its name tells your team, or the interviewer, how the design works', correct: true, why: 'A shared name shortens explanations, as long as the pattern really fits.' },
        { text: 'It shows the interviewer how many patterns you know', correct: false, why: 'Patterns without a requirement behind them are a red flag, not a strength.' },
        { text: 'It might be needed some day', correct: false, why: 'That is speculative generality. Wait until the second case arrives.' },
      ],
    },
  ],
  takeaways: [
    'Choose a pattern by the change you expect most often, and be ready to choose no pattern at all.',
    'Look-alikes share a structure but not an intent: ask who decides, what the wrapper is for, and what is hard about creating the object.',
    'In an interview, name each pattern together with the requirement that earned it.',
  ],
  deeper: [
    {
      title: 'where the families come from',
      blocks: [
        {
          kind: 'prose',
          md: 'The book *Design Patterns* (1994) by the [[gang-of-four|Gang of Four]] sorted its 23 patterns into creational, structural and behavioral, and that split still works as a first question. Patterns from other sources fill gaps, such as Specification and Null Object in this module. Knowing a problem’s family narrows a long catalog to two or three candidates.',
        },
      ],
    },
    {
      title: 'combining patterns',
      blocks: [
        {
          kind: 'prose',
          md: 'Real designs combine patterns, and that is fine when each one earns its place. A parking lot might use Strategy for fees, a factory to build spots, and Observer to update a display board. Name each one with the change it serves, and be ready to drop one when that change never comes.',
        },
      ],
    },
    {
      title: 'thread safety',
      blocks: [
        {
          kind: 'prose',
          md: 'Patterns do not make code [[thread-safe]] on their own. [[stateless|Stateless]] strategies, null objects and immutable specifications can be shared freely, while a caching proxy like `CachingMenu` holds a `HashMap` and needs a `ConcurrentHashMap` or a lock before two threads can use it. When you name a pattern in an interview, say whether its objects hold state.',
        },
      ],
    },
    {
      title: 'patterns in modern Java',
      blocks: [
        {
          kind: 'prose',
          md: 'Modern Java makes some patterns lighter: a lambda is often a whole strategy or command, a record is a ready-made value object, and in Java 21 a sealed type with a switch can stand in for Visitor. The ideas stay while the code gets shorter. Interviewers on older codebases may still expect the classic class-based forms, so know both.',
        },
        {
          kind: 'callout',
          tone: 'simplification',
          md: 'The decision tree covers the look-alikes this lesson compares. Real choices weigh more than two questions, and some problems need two patterns, or none.',
        },
      ],
    },
  ],
  flashcards: [
    { front: 'What should decide which pattern you use?', back: 'The change you expect most often. Pick the pattern that makes that change cheap.' },
    { front: 'Strategy versus State versus Command?', back: 'Strategy: the caller picks a rule. State: the object switches itself as events arrive. Command: a request becomes an object to queue, log or undo.' },
    { front: 'Decorator versus Proxy versus Adapter?', back: 'A decorator adds behavior and a proxy controls access, both behind the same interface. An adapter changes the interface.' },
    { front: 'Factory Method versus Abstract Factory versus Builder?', back: 'Factory Method picks one class. Abstract Factory creates a matching family. Builder assembles one complicated object step by step.' },
    { front: 'What is pattern-itis?', back: 'Using patterns for their own sake, where nothing varies or where the pattern makes the common change harder.' },
    { front: 'When is no pattern the right answer?', back: 'When nothing varies yet, or the variation is a single value. Wait for the second case.' },
  ],
  glossaryTerms: [
    'design-pattern',
    'gang-of-four',
    'creational-pattern',
    'structural-pattern',
    'behavioral-pattern',
    'pattern-itis',
    'strategy-pattern',
    'state-pattern',
    'command-pattern',
    'decorator-pattern',
    'proxy-pattern',
    'factory-method',
    'builder-pattern',
    'visitor-pattern',
    'speculative-generality',
    'rule-of-three',
    'stateless',
    'thread-safe',
  ],
  related: ['design-patterns-intro', 'strategy', 'state', 'command', 'decorator', 'proxy', 'adapter', 'factory-method', 'abstract-factory', 'builder'],
};

export default choosingPatternsLesson;
