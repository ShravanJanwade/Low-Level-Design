import type { DecisionNode, SequenceSpec, StandardLesson, UmlDiagram } from '../types';
import { countTouched, unitFile, unitFiles, unitOutput } from '../java';

const U = 'lessons/lesson-6-3-facade';

/** The pain: both screens hold all four parts and drive them in order. */
const tangledDiagram: UmlDiagram = {
  classes: [
    { id: 'till', name: 'Till', kind: 'class', x: 2, y: 8, fields: [], methods: [] },
    { id: 'mobile', name: 'MobileApp', kind: 'class', x: 2, y: 28, fields: [], methods: [] },
    { id: 'grinder', name: 'Grinder', kind: 'class', x: 44, y: 2, fields: [], methods: [] },
    { id: 'boiler', name: 'Boiler', kind: 'class', x: 44, y: 13, fields: [], methods: [] },
    { id: 'pump', name: 'Pump', kind: 'class', x: 44, y: 24, fields: [], methods: [] },
    { id: 'steamer', name: 'MilkSteamer', kind: 'class', x: 44, y: 35, fields: [], methods: [] },
  ],
  relations: [
    { id: 't-grinder', from: 'till', to: 'grinder', kind: 'association', navigable: true },
    { id: 't-boiler', from: 'till', to: 'boiler', kind: 'association', navigable: true },
    { id: 't-pump', from: 'till', to: 'pump', kind: 'association', navigable: true },
    { id: 't-steamer', from: 'till', to: 'steamer', kind: 'association', navigable: true },
    { id: 'm-grinder', from: 'mobile', to: 'grinder', kind: 'association', navigable: true },
    { id: 'm-boiler', from: 'mobile', to: 'boiler', kind: 'association', navigable: true },
    { id: 'm-pump', from: 'mobile', to: 'pump', kind: 'association', navigable: true },
    { id: 'm-steamer', from: 'mobile', to: 'steamer', kind: 'association', navigable: true },
  ],
};

/** The Facade structure: the screens know CoffeeMachine, and CoffeeMachine knows the parts. */
export const facadeDiagram: UmlDiagram = {
  classes: [
    { id: 'till', name: 'Till', kind: 'class', x: 2, y: 13, fields: [], methods: [] },
    { id: 'mobile', name: 'MobileApp', kind: 'class', x: 2, y: 23, fields: [], methods: [] },
    {
      id: 'machine',
      name: 'CoffeeMachine',
      kind: 'class',
      x: 26,
      y: 14,
      fields: [],
      methods: [
        { visibility: '+', name: 'espresso', params: '', returns: 'String' },
        { visibility: '+', name: 'latte', params: '', returns: 'String' },
      ],
    },
    {
      id: 'grinder',
      name: 'Grinder',
      kind: 'class',
      x: 60,
      y: 0,
      fields: [],
      methods: [{ visibility: '+', name: 'grind', params: 'grams: int', returns: 'String' }],
    },
    {
      id: 'boiler',
      name: 'Boiler',
      kind: 'class',
      x: 60,
      y: 14,
      fields: [],
      methods: [
        { visibility: '+', name: 'heat', params: '', returns: 'String' },
        { visibility: '+', name: 'isHot', params: '', returns: 'boolean' },
      ],
    },
    {
      id: 'pump',
      name: 'Pump',
      kind: 'class',
      x: 60,
      y: 31,
      fields: [],
      methods: [
        { visibility: '+', name: 'flush', params: '', returns: 'String' },
        { visibility: '+', name: 'pullShot', params: '', returns: 'String' },
      ],
    },
    {
      id: 'steamer',
      name: 'MilkSteamer',
      kind: 'class',
      x: 60,
      y: 48,
      fields: [],
      methods: [{ visibility: '+', name: 'steam', params: 'ml: int', returns: 'String' }],
    },
  ],
  relations: [
    { id: 'r-till', from: 'till', to: 'machine', kind: 'association', navigable: true, label: 'machine', toMultiplicity: '1' },
    { id: 'r-mobile', from: 'mobile', to: 'machine', kind: 'association', navigable: true, label: 'machine', toMultiplicity: '1' },
    { id: 'r-grinder', from: 'machine', to: 'grinder', kind: 'association', navigable: true, fromSide: 'top', toSide: 'left' },
    { id: 'r-boiler', from: 'machine', to: 'boiler', kind: 'association', navigable: true },
    { id: 'r-steamer', from: 'machine', to: 'steamer', kind: 'association', navigable: true, fromSide: 'bottom', toSide: 'left' },
    { id: 'r-pump', from: 'machine', to: 'pump', kind: 'association', navigable: true, fromSide: 'bottom', toSide: 'left' },
    { id: 'r-pump-boiler', from: 'pump', to: 'boiler', kind: 'association', navigable: true, label: 'boiler' },
  ],
  stages: [
    {
      caption: 'The subsystem: four parts, each with its own rules, such as heating before pulling.',
      add: ['grinder', 'boiler', 'pump', 'steamer', 'r-pump-boiler'],
      focus: ['pump', 'boiler'],
    },
    {
      caption: 'CoffeeMachine is the facade: it holds the parts and knows the order.',
      add: ['machine', 'r-grinder', 'r-boiler', 'r-steamer', 'r-pump'],
      focus: ['machine'],
    },
    { caption: 'Till and MobileApp now know one class.', add: ['till', 'mobile', 'r-till', 'r-mobile'], focus: ['till', 'mobile'] },
  ],
};

/** One espresso() call fanning out into the subsystem. */
export const espressoSequence: SequenceSpec = {
  participants: [
    { id: 'till', label: 'till: Till' },
    { id: 'machine', label: 'machine: CoffeeMachine' },
    { id: 'grinder', label: 'grinder: Grinder' },
    { id: 'boiler', label: 'boiler: Boiler' },
    { id: 'pump', label: 'pump: Pump' },
  ],
  messages: [
    { from: 'till', to: 'machine', label: 'espresso()', kind: 'sync', caption: 'The till asks for a drink by name. It knows one class and one method.' },
    { from: 'machine', to: 'grinder', label: 'grind(18)', kind: 'sync', caption: 'The facade runs the steps the till used to run itself, starting with the grinder.' },
    { from: 'grinder', to: 'machine', label: '"18 g ground"', kind: 'return', caption: 'Each part reports what it did.' },
    { from: 'machine', to: 'boiler', label: 'heat()', kind: 'sync', caption: 'Heating comes before the shot. Only the facade has to remember that.' },
    { from: 'boiler', to: 'machine', label: '"water at 93 C"', kind: 'return', caption: 'The water is at brewing temperature.' },
    { from: 'machine', to: 'pump', label: 'pullShot()', kind: 'sync', caption: 'Now the pump can run.' },
    { from: 'pump', to: 'boiler', label: 'isHot()', kind: 'sync', caption: 'Inside the subsystem, the pump checks the boiler itself. The facade neither sees this nor needs to.' },
    { from: 'boiler', to: 'pump', label: 'true', kind: 'return', caption: 'The boiler is hot, so the shot can go ahead.' },
    { from: 'pump', to: 'machine', label: '"30 ml shot"', kind: 'return', caption: 'The shot is pulled.' },
    {
      from: 'machine',
      to: 'till',
      label: '"espresso: 18 g ground, …"',
      kind: 'return',
      caption: 'The till gets one string back. When the supplier adds a flush step, only CoffeeMachine changes.',
    },
  ],
};

/** Step 5: three patterns put a class in the middle; the job decides which one. */
const middleTree: DecisionNode = {
  id: 'interface',
  question: 'Does one class have the wrong interface?',
  options: [
    {
      label: 'Yes',
      next: {
        id: 'adapter',
        recommendation: 'Adapter',
        reason: 'Wrap that one class so it answers the interface callers expect, such as a legacy till that takes pence when your code passes cents.',
      },
    },
    {
      label: 'No',
      next: {
        id: 'steps',
        question: 'Do callers drive several classes in order?',
        options: [
          {
            label: 'Yes',
            next: {
              id: 'facade',
              recommendation: 'Facade',
              reason: 'Give the subsystem one front door that runs the steps in the right order. The parts never know the facade exists, and callers who need more can still reach them.',
            },
          },
          {
            label: 'No',
            next: {
              id: 'peers',
              question: 'Do peers keep calling one another?',
              options: [
                {
                  label: 'Yes',
                  next: {
                    id: 'mediator',
                    recommendation: 'Mediator',
                    reason: 'Route their messages through one hub that every peer knows, so they stop holding references to each other. Unlike a facade, the peers talk back to the hub.',
                  },
                },
                {
                  label: 'No',
                  next: {
                    id: 'none',
                    recommendation: 'No pattern needed',
                    reason: 'If nothing is tangled, plain method calls are the clearest design. A pattern here would only add a class.',
                  },
                },
              ],
            },
          },
        ],
      },
    },
  ],
};

const PARTS = ['Grinder.java', 'Boiler.java', 'Pump.java', 'MilkSteamer.java'];
const PAIN_ORDER = ['Till.java', 'MobileApp.java', ...PARTS, 'Main.java'];
const EXAMPLE_ORDER = ['CoffeeMachine.java', ...PARTS, 'Main.java'];
const BEFORE_ORDER = ['Till.java', 'MobileApp.java', ...PARTS, 'TillTest.java', 'MobileAppTest.java'];
const AFTER_ORDER = ['CoffeeMachine.java', 'Till.java', 'MobileApp.java', ...PARTS, 'CoffeeMachineTest.java'];

const before = unitFiles(`${U}/before`, { order: BEFORE_ORDER });
const beforeChanged = unitFiles(`${U}/before-changed`, { order: BEFORE_ORDER });
const after = unitFiles(`${U}/after`, { order: AFTER_ORDER });
const afterChanged = unitFiles(`${U}/after-changed`, { order: AFTER_ORDER });

export const facadeLesson: StandardLesson = {
  id: 'facade',
  module: 'm6',
  order: 3,
  number: '6.3',
  title: 'Facade, or one front door to a complicated subsystem',
  idea: 'A facade gives a group of classes one simple entry point that runs their steps in the right order, so callers make one call instead of driving every part themselves.',
  minutes: 12,
  prerequisites: ['cohesion-coupling', 'tell-dont-ask', 'dependency-injection'],
  outcomes: [
    'Spot callers that coordinate the same group of classes, and move that coordination behind one facade.',
    'Write a facade in Java that hides the order of the steps without hiding the parts.',
    'Tell a facade apart from an adapter, a mediator and a god class in an interview.',
  ],
  analogy: {
    title: 'The hotel concierge',
    body: 'At a good hotel you do not phone the restaurant, the taxi company and the theater yourself. You tell the concierge "dinner at eight, then a show", and they call everyone in the right order.\n\nThe restaurant and the theater still exist, and you can call them directly when you want something unusual. The concierge just gives you one person to ask. A facade is that person for a group of classes.',
  },
  pain: {
    story:
      "Daily Grind's espresso machine is four parts with their own controls: a `Grinder`, a `Boiler`, a `Pump` and a `MilkSteamer`. The `Till` at the counter and the `MobileApp` both make drinks by driving every part themselves, in the right order: grind, heat, then pull. It works, and every drink comes out. But each screen holds all four parts and its own copy of the steps.",
    code: unitFiles(`${U}/pain`, { order: PAIN_ORDER }),
    changeRequest: '"The supplier says to flush the group head before every shot."',
    hurts: [
      'Every drink method on every screen pulls its own shot, so the flush goes into four methods across two classes.',
      'Each screen has to know the order of the steps. Pull before heating and the pump throws, wherever the mistake was made.',
      "The copies have already drifted: run the code, and the app's latte gets 150 ml of milk while the till's gets 180 ml.",
    ],
  },
  steps: [
    {
      title: 'Count what each screen has to know',
      md: "Draw who depends on whom. Each screen holds a field for every part and calls them in a fixed order, so both screens are tightly [[coupling|coupled]] to the machine's insides. Any change to how a shot is pulled lands in every screen.",
      diagram: {
        kind: 'uml',
        diagram: tangledDiagram,
        caption: 'Two screens, four parts, eight arrows. Each screen also has to know the order: grind, heat, then pull.',
        title: 'Both screens wired to every part',
      },
    },
    {
      title: 'Give the parts one front door',
      md: 'The four parts form a [[subsystem]]: classes that work together on one job. Put a new class in front of them, `CoffeeMachine`, with one method per drink. It holds the parts and runs the steps in order, so the order lives in exactly one place.',
      diagram: {
        kind: 'uml',
        diagram: facadeDiagram,
        stage: 1,
        caption: 'CoffeeMachine plays the facade; Grinder, Boiler, Pump and MilkSteamer are the subsystem classes behind it.',
        title: 'CoffeeMachine in front of the four parts',
      },
    },
    {
      title: 'Point the screens at the facade',
      md: 'Now `Till` and `MobileApp` each hold a `CoffeeMachine` and nothing else. This is the [[facade-pattern|Facade pattern]]: one simplified entry point to a subsystem. The parts did not change, and they do not know the facade exists.',
      diagram: {
        kind: 'uml',
        diagram: facadeDiagram,
        stage: 2,
        caption: 'Till and MobileApp are the clients: they know one class, and the subsystem knows none of them.',
        title: 'The full Facade structure',
      },
    },
    {
      title: 'Watch one call fan out',
      md: 'When the till asks for an espresso, the facade makes the calls the till used to make: grind, heat, pull. The pump still checks the boiler on its own, because the subsystem keeps its rules. The till sees one call and one answer.',
      diagram: { kind: 'sequence', spec: espressoSequence, caption: 'One call from the till becomes the whole sequence of steps behind the facade.', title: 'Sequence of an espresso through the facade' },
    },
    {
      title: 'Facade, adapter or mediator?',
      md: "Several patterns put a class between callers and other classes, so name the job it does. An adapter changes one class's interface, a facade simplifies many classes, and a mediator sits between peers that would otherwise call each other.",
      diagram: { kind: 'decision', title: 'Which class belongs in the middle?', tree: middleTree, caption: 'Answer each question; the path ends in a pattern and the reason for it.' },
    },
  ],
  example: {
    intro: 'Six files: the facade, the four parts and a driver that wires them once. Every drink is now one call, and the order of the steps lives in one private method. Turn on line notes for the reasoning behind each choice.',
    files: unitFiles(`${U}/example`, { order: EXAMPLE_ORDER }),
    mainClass: 'dailygrind.machine.Main',
    lineNotes: {
      'dailygrind/machine/CoffeeMachine.java:6': 'An ordinary class. What makes it a facade is its job: one simple entry point in front of four parts.',
      'dailygrind/machine/CoffeeMachine.java:10': 'It holds every part, so callers do not have to. The parts stay plain classes that know nothing about the facade.',
      'dailygrind/machine/CoffeeMachine.java:15': 'The parts come in through the constructor. Main wires them once, and the screens never see them.',
      'dailygrind/machine/CoffeeMachine.java:22': "One method per thing a caller wants, named in the caller's words: espresso, not grind, heat and pull.",
      'dailygrind/machine/CoffeeMachine.java:27': 'A latte reuses the shot and adds milk. The milk amount lives here once, so two screens cannot drift apart.',
      'dailygrind/machine/CoffeeMachine.java:31': 'The order of the steps lives in exactly one place. Java evaluates + from left to right, so the boiler heats before the pump runs.',
      'dailygrind/machine/Pump.java:20': 'The subsystem keeps its own rules. The facade does not replace this check; it just never trips it.',
      'dailygrind/machine/Main.java:7': 'The composition root: the only code that knows how the parts connect, such as the pump needing the boiler.',
      'dailygrind/machine/Main.java:9': 'From here on, a drink is one call.',
    },
    output: unitOutput(`${U}/example`),
  },
  beforeAfter: {
    intro: "Here are both screens written two ways, each with its tests: driving the parts directly, and asking the facade. Then the supplier's flush step lands on each.",
    changeRequest: '"The supplier says to flush the group head before every shot."',
    before,
    beforeChanged,
    after,
    afterChanged,
    filesTouched: { before: countTouched(before, beforeChanged), after: countTouched(after, afterChanged) },
    summary:
      'Before, the flush edits `Till.java`, `MobileApp.java` and both of their tests: four drink methods in all. After, it edits `CoffeeMachine.java` and its test, and neither screen changes.',
  },
  exerciseId: 'facade-checkout',
  visualizerIds: [],
  tryIt:
    'The kiosk runs every checkout step itself and gets one case wrong: a declined card leaves a latte reserved forever. Fill in `CheckoutFacade` so it reserves, charges and messages in order and puts the item back when a card is declined, then make `Kiosk` order through it. Design checks confirm that the kiosk no longer touches the inventory, payments or notifier.',
  whenToUse: {
    useWhen: [
      'Several callers drive the same group of classes through the same steps.',
      'A subsystem has an order or rules that callers keep getting wrong, such as heating before pulling or putting stock back after a failed payment.',
      'You want to wrap a library or a legacy module behind a small interface of your own, so the rest of the code does not depend on its details.',
    ],
    avoidWhen: [
      'There is one caller and two simple calls. A facade would only add a class.',
      'Callers need fine control of each part. Let them use the parts, and give the facade methods only for the common path.',
      'The facade is collecting every feature in the module and becoming a [[god-class|god class]]. Split it by job, such as one facade for brewing and one for cleaning.',
    ],
    costs: [
      'One more class to name, test and keep in step with the subsystem.',
      "A facade that grows a method for every caller's special case turns into a god class.",
      'Callers who need something the facade does not offer still have to reach past it.',
    ],
    alternatives: [
      'Plain calls to the parts, when there is one caller and no order to protect.',
      'A [[service]] class, which in layered code is often a facade over repositories and domain objects.',
      'An adapter, when the problem is one class with the wrong interface rather than many classes in a tangle.',
    ],
    comparison: {
      caption: 'Four patterns that put a class in the middle, and what tells them apart.',
      columns: ['Pattern', 'Wraps', 'Interface it offers', 'Do the wrapped classes know it?'],
      rows: [
        ['Facade', 'Several classes', 'A new, simpler one', 'No'],
        ['Adapter', 'One class', 'The one callers already expect', 'No'],
        ['Proxy', 'One object', 'The same one as the real object', 'No'],
        ['Mediator', 'Peers that talk to each other', 'One hub the peers call', 'Yes, every peer knows the hub'],
      ],
    },
  },
  inTheJdk: [
    {
      api: '`java.nio.file.Files.readString(path)`',
      explanation: 'One static call opens the file, decodes its bytes as UTF-8 and closes it again; the file system providers, channels and decoders behind it stay out of your code. It arrived in Java 11, and `Files.readAllLines(path, charset)` has done the same job since Java 7.',
    },
    {
      api: '`java.net.URL.openStream()`',
      explanation: 'Its documentation calls it a shorthand for `openConnection().getInputStream()`. One call picks the protocol handler, opens the connection and hands you the stream.',
    },
  ],
  interview: {
    whenToMention:
      "Bring up Facade when a caller must drive a group of classes in order, such as a coffee machine's parts, a checkout's reserve, charge and notify steps, or a media player's decoder and renderer. It also fits when you wrap a third-party library so the rest of your code depends only on a small interface of your own.",
    sayItLikeThis: [
      "Placing an order touches inventory, payments and notifications in a fixed order, so I'll put a `CheckoutFacade` in front of them. The controllers call `placeOrder`, and the order of the steps lives in one place.",
      "The facade doesn't hide the parts: an admin tool can still talk to `Inventory` directly. It's a shortcut, not a wall.",
      "I'll keep it thin. It coordinates, and the rules stay in the parts, so it doesn't turn into a god class.",
    ],
    followUps: [
      {
        q: 'How is a facade different from an adapter?',
        a: 'An adapter makes one existing class fit an interface callers already expect. A facade defines a new, simpler interface over several classes. Both wrap, but an adapter converts and a facade simplifies.',
      },
      {
        q: "Isn't a facade just a god class?",
        a: 'It becomes one if it collects rules and features. A good facade only coordinates: it calls the parts in order and handles failures between them, while each rule stays in its part. When it grows too many methods, split it by job.',
      },
      {
        q: 'Should callers be blocked from using the subsystem directly?',
        a: 'Usually not. The facade is a convenience for the common path, and callers with unusual needs may still use the parts. If you must enforce it, make the parts package-private or export only the facade from a Java module.',
      },
    ],
    redFlags: [
      'A facade that also prices, validates and stores orders: coordination has turned into a god class.',
      'Getters on the facade that hand out its parts, so callers reach around it anyway.',
      "Facade methods with low-level parameters such as dose grams, which push the subsystem's details back onto callers.",
      'Screens that still call the parts directly after the facade exists, so the steps are copied again.',
    ],
  },
  mistakes: [
    'Moving the rules into the facade. It should call the parts in order; the pump still decides when the boiler is hot enough.',
    'Handing the parts out through getters, so callers skip the facade and the order of the steps leaks back out.',
    'Copying low-level settings into every facade method, such as dose and milk amounts, instead of choosing them inside.',
    'Letting one facade grow a method for every feature until it is a god class. Split it by job.',
    'Creating the parts inside the facade with `new`, which makes it hard to test. Inject them, as `CoffeeMachine` does.',
  ],
  quiz: [
    {
      kind: 'predictOutput',
      id: 'fac-q1',
      prompt: 'The facade and `main` share the same boiler and pump. What does the program print?',
      snippetId: 'facade-shared-parts',
      distractors: [
        'error: boiler is cold\nespresso: water at 93 C, 30 ml shot\nerror: boiler is cold',
        '30 ml shot\nespresso: water at 93 C, 30 ml shot\n30 ml shot',
        'error: boiler is cold',
      ],
      distractorWhy: [
        'The facade does not get private copies of the parts. It holds the same `Boiler` object, so once `espresso()` has heated it, the direct `pullShot()` works.',
        'The pump never heats the boiler itself. The first direct call happens before anything has heated it, so it fails.',
        'Java evaluates the operands of `+` from left to right, so `boiler.heat()` runs before `pump.pullShot()` and the espresso succeeds. All three lines print.',
      ],
      why: 'The first direct shot fails because the boiler is cold. `espresso()` heats the shared boiler and pulls a shot, and after that a direct call to the same pump works too: a facade is a shortcut to the parts, not a copy of them.',
    },
    {
      kind: 'single',
      id: 'fac-q2',
      prompt: 'Which situation calls for a facade?',
      options: [
        {
          text: 'Three screens each call the grinder, boiler and pump in the same order',
          correct: true,
          why: 'Several callers repeat the same coordination of a subsystem. One entry point puts the steps in one place.',
        },
        { text: 'A legacy till takes prices in pence, but your code passes cents', correct: false, why: 'One class with the wrong interface calls for an adapter, which converts each call.' },
        { text: 'Every screen must hear when an order becomes ready', correct: false, why: 'Telling many listeners about one change is the Observer pattern.' },
        { text: 'You want buffering added to any reader', correct: false, why: 'Adding a behavior by wrapping one object of the same interface is the Decorator pattern.' },
      ],
    },
    {
      kind: 'multi',
      id: 'fac-q3',
      prompt: 'Which statements about a facade are true?',
      options: [
        { text: 'It gives callers one simple entry point to a group of classes.', correct: true, why: 'That is its whole job: one front door to a subsystem.' },
        {
          text: 'Callers who need more control may still use the subsystem classes directly.',
          correct: true,
          why: 'A facade is a convenience, not a wall. The parts stay ordinary classes.',
        },
        {
          text: 'The subsystem classes must hold a reference back to the facade.',
          correct: false,
          why: 'The parts know nothing about the facade. Peers that talk back to a hub describe a mediator.',
        },
        {
          text: 'It must implement the same interface as the classes it wraps.',
          correct: false,
          why: 'That describes a proxy or a decorator. A facade offers a new, simpler interface of its own.',
        },
      ],
    },
    {
      kind: 'spotLines',
      id: 'fac-q4',
      prompt: 'This `CoffeeMachine` started as a good facade. Click the three lines that are turning it into something worse.',
      file: unitFile(`${U}/quiz-spot`, 'CoffeeMachine.java'),
      answerLines: [25, 30, 34],
      why: {
        25: 'Dose and milk amounts are subsystem details. Making callers pass them pushes that knowledge back out of the facade.',
        30: 'Handing out the boiler lets callers drive the parts themselves and skip the order the facade protects.',
        34: 'Pricing has nothing to do with brewing. A facade that collects unrelated jobs grows into a god class.',
      },
    },
    {
      kind: 'single',
      id: 'fac-q5',
      prompt: "A teammate's `CheckoutFacade` now also calculates discounts, validates addresses and writes sales reports. What would you suggest?",
      options: [
        {
          text: 'Move each rule into its own class, and keep the facade to calling them in order',
          correct: true,
          why: 'A facade coordinates, and the rules belong in the parts. If it still has too many methods, split it by job.',
        },
        {
          text: 'Nothing: a facade is meant to hold all the logic for its area',
          correct: false,
          why: 'Collecting every rule makes it a god class that changes for every kind of request.',
        },
        { text: 'Make the facade a singleton so everyone shares its logic', correct: false, why: 'Sharing one instance does nothing to shrink what the class is responsible for.' },
        {
          text: 'Delete the facade so callers use the parts directly again',
          correct: false,
          why: 'That brings the copied coordination back. The fix is a thinner facade, not no facade.',
        },
      ],
    },
  ],
  takeaways: [
    'A facade is one simple entry point to a [[subsystem]]: callers make one call, and the facade runs the steps in order.',
    'Keep it thin: it coordinates, the rules stay in the parts, and the parts never know the facade exists.',
    'A facade simplifies without locking the door; callers with unusual needs can still reach the parts.',
  ],
  deeper: [
    {
      title: 'a facade at the edge of your code',
      blocks: [
        {
          kind: 'prose',
          md: "A facade is a good wrapper for a third-party library or a legacy module. Your code calls a small interface of your own, such as `Payments.charge(order)`, and only the facade knows the library's classes. When the library changes, one class changes; if tests need a fake, extract an interface from the facade and let callers depend on that.",
        },
      ],
    },
    {
      title: 'thread safety',
      blocks: [
        {
          kind: 'prose',
          md: 'A facade with only final fields adds no shared state of its own, so it is exactly as [[thread-safe]] as its parts. Here the `Boiler` has a mutable flag, so two threads making drinks at once would need safe parts or a lock around each drink. A lock in the facade is simple, but it makes every drink wait its turn.',
        },
      ],
    },
    {
      title: 'service classes, modules and real machines',
      blocks: [
        {
          kind: 'prose',
          md: 'In layered code, a [[service]] class is often a facade: `OrderService.placeOrder` coordinates repositories and domain objects for a controller. Java modules can go one step further and export only the facade’s package, so other modules cannot reach the parts at all.',
        },
        {
          kind: 'callout',
          tone: 'simplification',
          md: 'A real machine reports through sensors and timers, not strings. Each part here returns a line of text so you can see the steps in the output.',
        },
      ],
    },
    {
      title: 'the classic form of the receipt',
      blocks: [
        {
          kind: 'prose',
          md: "The exercise's `Receipt` is a [[record]], a feature from Java 16. On older Java you would write a final class with private final fields, a constructor that checks them, accessors, and `equals`, `hashCode` and `toString`.",
        },
      ],
    },
  ],
  flashcards: [
    { front: 'What does the Facade pattern do?', back: 'It gives a subsystem one simple entry point, so callers make one call and the facade runs the steps in order.' },
    { front: 'Do the subsystem classes know about the facade?', back: 'No. They stay plain classes, and callers may still use them directly.' },
    { front: 'Facade versus Adapter?', back: 'An adapter makes one class fit an interface callers expect. A facade defines a new, simpler interface over several classes.' },
    { front: 'Facade versus Mediator?', back: 'A facade is one-way: callers use it and the parts never call it. A mediator sits between peers that call it and reach each other through it.' },
    { front: 'How does a facade go wrong?', back: 'It collects rules and features until it is a god class, or it hands out its parts so callers skip it.' },
    { front: 'Name a facade in the Java Development Kit (JDK).', back: 'Files.readString(path), which opens, decodes and closes a file in one call, or URL.openStream().' },
  ],
  glossaryTerms: [
    'facade-pattern',
    'subsystem',
    'structural-pattern',
    'coupling',
    'god-class',
    'service',
    'composition-root',
    'dependency-injection',
    'law-of-demeter',
    'single-responsibility-principle',
    'design-pattern',
    'record',
    'thread-safe',
  ],
  related: ['adapter', 'mediator', 'proxy', 'cohesion-coupling', 'service-layer', 'tell-dont-ask'],
};

export default facadeLesson;
