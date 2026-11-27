import type { DecisionNode, PatternScenePreset, StandardLesson, UmlDiagram } from '../types';
import { countTouched, unitFile, unitFiles, unitOutput } from '../java';

const U = 'lessons/lesson-6-1-adapter';

/** The pain: two classes read the supplier's probe and convert its readings themselves. */
const painDiagram: UmlDiagram = {
  classes: [
    {
      id: 'controller',
      name: 'BrewController',
      kind: 'class',
      x: 2,
      y: 2,
      fields: [{ visibility: '-', name: 'probe', type: 'FahrenheitProbe', isFinal: true }],
      methods: [{ visibility: '+', name: 'isReadyToBrew', params: '', returns: 'boolean' }],
    },
    {
      id: 'display',
      name: 'MachineDisplay',
      kind: 'class',
      x: 2,
      y: 18,
      fields: [{ visibility: '-', name: 'probe', type: 'FahrenheitProbe', isFinal: true }],
      methods: [{ visibility: '+', name: 'text', params: '', returns: 'String' }],
    },
    {
      id: 'probe',
      name: 'FahrenheitProbe',
      kind: 'class',
      x: 54,
      y: 9,
      fields: [{ visibility: '+', name: 'DISCONNECTED', type: 'int', isStatic: true, isFinal: true }],
      methods: [{ visibility: '+', name: 'readTenthsF', params: '', returns: 'int' }],
    },
  ],
  relations: [
    { id: 'r-controller', from: 'controller', to: 'probe', kind: 'association', navigable: true, label: 'reads and converts' },
    { id: 'r-display', from: 'display', to: 'probe', kind: 'association', navigable: true, label: 'reads and converts' },
  ],
};

/** The Adapter structure: the client depends on the target; the adapter implements it and wraps the adaptee. */
export const adapterDiagram: UmlDiagram = {
  classes: [
    {
      id: 'controller',
      name: 'BrewController',
      kind: 'class',
      x: 2,
      y: 2,
      fields: [{ visibility: '-', name: 'thermometer', type: 'BoilerThermometer', isFinal: true }],
      methods: [{ visibility: '+', name: 'isReadyToBrew', params: '', returns: 'boolean' }],
    },
    {
      id: 'target',
      name: 'BoilerThermometer',
      kind: 'interface',
      x: 46,
      y: 2,
      fields: [],
      methods: [{ visibility: '+', name: 'celsius', params: '', returns: 'int', isAbstract: true }],
    },
    {
      id: 'adapter',
      name: 'FahrenheitProbeAdapter',
      kind: 'class',
      x: 46,
      y: 24,
      fields: [{ visibility: '-', name: 'probe', type: 'FahrenheitProbe', isFinal: true }],
      methods: [{ visibility: '+', name: 'celsius', params: '', returns: 'int' }],
    },
    {
      id: 'probe',
      name: 'FahrenheitProbe',
      kind: 'class',
      x: 82,
      y: 24,
      fields: [{ visibility: '+', name: 'DISCONNECTED', type: 'int', isStatic: true, isFinal: true }],
      methods: [{ visibility: '+', name: 'readTenthsF', params: '', returns: 'int' }],
    },
  ],
  relations: [
    { id: 'r-thermometer', from: 'controller', to: 'target', kind: 'association', navigable: true, label: 'thermometer', toMultiplicity: '1' },
    { id: 'r-implements', from: 'adapter', to: 'target', kind: 'realization' },
    { id: 'r-probe', from: 'adapter', to: 'probe', kind: 'association', navigable: true, label: 'probe', toMultiplicity: '1' },
  ],
  stages: [
    { caption: 'BrewController depends only on BoilerThermometer, the target interface.', add: ['controller', 'target', 'r-thermometer'], focus: ['target'] },
    { caption: "The supplier's FahrenheitProbe, the adaptee: another method name, another unit.", add: ['probe'], focus: ['probe'] },
    { caption: 'FahrenheitProbeAdapter implements the target and holds the adaptee.', add: ['adapter', 'r-implements', 'r-probe'], focus: ['adapter'] },
  ],
};

/** Step 4: our call in, the supplier's call out, the supplier's answer back, our answer out. */
export const adapterScene: PatternScenePreset = {
  title: 'One reading, translated both ways',
  nodes: [
    { id: 'ours', kind: 'frame', label: 'Daily Grind code', x: 1, y: 1, w: 66, h: 16 },
    { id: 'theirs', kind: 'frame', label: "supplier's library", x: 70, y: 1, w: 32, h: 16 },
    { id: 'controller', label: 'b : BrewController', x: 3, y: 8 },
    { id: 'adapter', label: 'a : FahrenheitProbeAdapter', x: 36, y: 8 },
    { id: 'probe', label: 'p : FahrenheitProbe', lines: ['reading: 1994'], x: 78, y: 8 },
  ],
  links: [
    { id: 'l-thermometer', from: 'controller', to: 'adapter' },
    { id: 'l-probe', from: 'adapter', to: 'probe' },
  ],
  steps: [
    {
      caption: "The brew controller holds a BoilerThermometer. At run time that is the adapter, which holds the supplier's probe.",
      code: 'BoilerThermometer t = new FahrenheitProbeAdapter(probe);',
      focus: ['adapter'],
    },
    {
      caption: 'The controller asks in its own words: celsius(). It cannot tell that a Fahrenheit probe sits behind the interface.',
      code: 'return thermometer.celsius() >= BREW_CELSIUS;',
      signals: [{ path: ['controller', 'adapter'], label: 'celsius()' }],
    },
    {
      caption: "The adapter translates the call into the supplier's words: another method, in another unit.",
      code: 'int tenths = probe.readTenthsF();',
      signals: [{ path: ['adapter', 'probe'], label: 'readTenthsF()' }],
    },
    {
      caption: 'The probe answers in its own unit: 1994 tenths of a degree Fahrenheit, or 199.4 degrees.',
      code: 'return tenths;',
      badges: { probe: '199.4 F' },
      signals: [{ path: ['probe', 'adapter'], label: '1994', back: true }],
    },
    {
      caption: 'The adapter translates the answer back: subtract the freezing point, divide by 18 and round. 1994 becomes 93.',
      code: 'double degrees = (tenths - FREEZING_TENTHS) / TENTHS_PER_CELSIUS;',
      focus: ['adapter'],
      badges: { adapter: '1994 -> 93 C' },
    },
    {
      caption: 'The controller gets 93, in the unit it asked for, so the boiler is hot enough to brew. Neither side changed to fit the other.',
      code: 'return (int) Math.round(degrees);',
      badges: { controller: '93 >= 92: ready' },
      signals: [{ path: ['adapter', 'controller'], label: '93', back: true }],
    },
    {
      caption: 'Unplugged, the probe answers -1. The adapter translates that too, into an IllegalStateException, so -1 never reaches the controller as -18 degrees.',
      code: 'throw new IllegalStateException("the boiler probe is disconnected");',
      update: { probe: { lines: ['reading: -1'] } },
      badges: { adapter: '-1 means unplugged' },
      signals: [
        { path: ['controller', 'adapter'], label: 'celsius()' },
        { path: ['adapter', 'probe'], label: 'readTenthsF()', wave: 1 },
        { path: ['probe', 'adapter'], label: '-1', back: true, wave: 2 },
        { path: ['adapter', 'controller'], label: 'throws', back: true, wave: 3 },
      ],
    },
  ],
};

/** Step 5: four wrappers, told apart by what they do to the interface. */
const wrapperTree: DecisionNode = {
  id: 'interface',
  question: 'Does the wrapper offer a different interface?',
  options: [
    {
      label: 'Yes',
      next: {
        id: 'scope',
        question: 'How much does it wrap?',
        options: [
          {
            label: 'One class',
            next: {
              id: 'adapter',
              recommendation: 'Adapter',
              reason: 'It makes one existing class fit an interface your code already expects, translating each call and each answer.',
            },
          },
          {
            label: 'Many classes',
            next: {
              id: 'facade',
              recommendation: 'Facade',
              reason: "It puts a new, simpler interface in front of a whole group of classes, such as an espresso machine's grinder, boiler and pump.",
            },
          },
        ],
      },
    },
    {
      label: 'No, the same',
      next: {
        id: 'purpose',
        question: 'What does it add?',
        options: [
          {
            label: 'Behavior',
            next: {
              id: 'decorator',
              recommendation: 'Decorator',
              reason: 'It keeps the interface and adds behavior around each call, such as a surcharge for oat milk, and layers can be stacked.',
            },
          },
          {
            label: 'Access control',
            next: {
              id: 'proxy',
              recommendation: 'Proxy',
              reason: 'It keeps the interface and decides when, or whether, the real object is called: caching, lazy loading or permission checks.',
            },
          },
        ],
      },
    },
  ],
};

const MACHINE_ORDER = [
  'BoilerThermometer.java',
  'FahrenheitProbeAdapter.java',
  'KelvinProbeAdapter.java',
  'FahrenheitProbe.java',
  'KelvinProbe.java',
  'BrewController.java',
  'MachineDisplay.java',
  'MachineTest.java',
  'KelvinProbeAdapterTest.java',
];

const before = unitFiles(`${U}/before`, { order: MACHINE_ORDER });
const beforeChanged = unitFiles(`${U}/before-changed`, { order: MACHINE_ORDER });
const after = unitFiles(`${U}/after`, { order: MACHINE_ORDER });
const afterChanged = unitFiles(`${U}/after-changed`, { order: MACHINE_ORDER });

export const adapterLesson: StandardLesson = {
  id: 'adapter',
  module: 'm6',
  order: 1,
  number: '6.1',
  title: 'Adapter, or making a class fit the interface you already have',
  idea: 'An adapter implements the interface your code expects and translates every call, answer and failure for a class that speaks differently, so neither side has to change.',
  minutes: 12,
  prerequisites: ['abstract-vs-interface', 'program-to-interface', 'composition-over-inheritance'],
  outcomes: [
    'Recognize when a class does the right job behind the wrong interface, and keep its details out of your code.',
    'Write an object adapter that translates calls, units, results and error codes in both directions.',
    'Tell Adapter apart from Decorator, Proxy and Facade in an interview.',
  ],
  analogy: {
    title: 'A travel plug adapter',
    body: "Your laptop charger has a plug for home, and the hotel's wall socket has a different shape. You don't rewire the hotel or cut the plug off your charger: you push a small adapter in between.\n\nThe charger keeps its plug, the wall keeps its socket, and the adapter is the only thing that knows both shapes. Travel somewhere else and you swap in a different adapter, not a different charger.",
  },
  pain: {
    story:
      "Daily Grind's espresso machine now has a boiler probe from an American supplier. Its driver class, `FahrenheitProbe`, reports tenths of a degree Fahrenheit, and the café cannot change it. `BrewController` and `MachineDisplay` both call it directly and convert the reading themselves. It works, and the tests pass.",
    code: unitFiles(`${U}/pain`, { order: ['BrewController.java', 'MachineDisplay.java', 'FahrenheitProbe.java', 'Main.java'] }),
    changeRequest: '"The second espresso machine uses another supplier\'s probe, which reports kelvin."',
    hurts: [
      'The Fahrenheit formula is copied into two classes, magic numbers and all, so every class that reads the probe has to know the supplier speaks Fahrenheit.',
      'Run the code: unplug the probe and the screen shows -18 C. Only `BrewController` remembered that the supplier signals an unplugged probe with -1.',
      'A kelvin probe means teaching both classes a second supplier, with an if/else on which probe they hold.',
    ],
  },
  steps: [
    {
      title: "Find the code that speaks the supplier's language",
      md: "The new probe reports tenths of a degree Fahrenheit, while the café thinks in Celsius. So `BrewController` and `MachineDisplay` each call `readTenthsF()` and convert the reading themselves, with the same formula copied twice. Only one of them checks for the supplier's -1, which means unplugged; the other shows -18 °C. The supplier's details have leaked into the café's own classes.",
      diagram: { kind: 'uml', diagram: painDiagram, caption: "Both classes hold the supplier's probe and convert its readings themselves.", title: 'Two classes reading the probe directly' },
    },
    {
      title: 'Name the interface your code wants',
      md: "Start from your side, not the supplier's. The café needs one thing from any thermometer: `celsius()`, in whole degrees. Put that in an interface, `BoilerThermometer`, and make `BrewController` depend on it alone. In the [[Adapter pattern]] this is the [[target interface]], and it stays the same whoever made the probe.",
      diagram: {
        kind: 'uml',
        diagram: adapterDiagram,
        stage: 0,
        caption: '`BoilerThermometer` plays the target role, and `BrewController` is the client.',
        title: 'The client and the target interface',
      },
    },
    {
      title: "Wrap the supplier's class",
      md: '`FahrenheitProbe` is the [[adaptee]]: it does the work, but in the wrong shape, and the café cannot change it. `FahrenheitProbeAdapter` implements `BoilerThermometer` and keeps the probe in a field, a [[wrapper]] built by [[composition]]. Each call to `celsius()` becomes a call to `readTenthsF()`, so the controller and the probe never meet.',
      diagram: {
        kind: 'uml',
        diagram: adapterDiagram,
        stage: 2,
        caption: '`FahrenheitProbeAdapter` plays the adapter role: it implements the target and holds the adaptee, `FahrenheitProbe`.',
        title: 'Adapter, target and adaptee',
      },
    },
    {
      title: 'Translate the answer too',
      md: "Translating the call is half the job. The answer comes back in the supplier's unit and must be converted, and failures need translating as well: the probe's -1 is a [[sentinel-value|sentinel value]], and the adapter turns it into an exception. Watch one reading travel in, and back out in Celsius.",
      diagram: { kind: 'visualizer', id: 'adapter-convert', preset: adapterScene, caption: "Our call in, the supplier's call out, the supplier's answer back, our answer out." },
    },
    {
      title: 'Adapter, Decorator, Proxy or Facade?',
      md: 'Several patterns wrap another object, so tell them apart by what they do to the interface. An adapter changes it to fit; a [[decorator-pattern|Decorator]] keeps it and adds behavior; a [[proxy-pattern|Proxy]] keeps it and controls access; a [[facade-pattern|Facade]] offers a new, simpler one over many classes. Answer the questions to see which one you are looking at.',
      diagram: { kind: 'decision', title: 'Which wrapper is it?', tree: wrapperTree, caption: 'Two questions tell the four wrappers apart.' },
    },
  ],
  example: {
    intro: "Five files: the target interface, the adapter, the supplier's probe, the brew controller that uses the interface, and a driver. Turn on line notes for the reasoning behind each line.",
    files: unitFiles(`${U}/example`, { order: ['BoilerThermometer.java', 'FahrenheitProbeAdapter.java', 'FahrenheitProbe.java', 'BrewController.java', 'Main.java'] }),
    mainClass: 'dailygrind.machine.Main',
    lineNotes: {
      'dailygrind/machine/BoilerThermometer.java:6': 'The target: one method, in the unit the café works in. Nothing here mentions Fahrenheit or a supplier.',
      'dailygrind/machine/FahrenheitProbeAdapter.java:6': 'The adapter implements the target, so it can go anywhere a BoilerThermometer is expected.',
      'dailygrind/machine/FahrenheitProbeAdapter.java:7': 'The conversion constants live in the adapter, the one class that knows the probe works in Fahrenheit.',
      'dailygrind/machine/FahrenheitProbeAdapter.java:10': 'It holds the adaptee in a field: an object adapter. Composition works even though FahrenheitProbe is final.',
      'dailygrind/machine/FahrenheitProbeAdapter.java:18': "Translate the call: celsius() becomes the supplier's readTenthsF().",
      'dailygrind/machine/FahrenheitProbeAdapter.java:19': "Translate failures too. The supplier's -1 becomes an exception instead of a believable -18 degrees.",
      'dailygrind/machine/FahrenheitProbeAdapter.java:22': 'Translate the answer: tenths of a degree Fahrenheit become degrees Celsius, rounded on the next line.',
      'dailygrind/machine/FahrenheitProbe.java:6': 'A sentinel value: the supplier signals an unplugged probe with -1 rather than an exception.',
      'dailygrind/machine/FahrenheitProbe.java:16': "The supplier's own method name and unit. We cannot rename it, so we adapt to it.",
      'dailygrind/machine/BrewController.java:9': 'The controller knows only the interface, so it works unchanged with any thermometer.',
      'dailygrind/machine/Main.java:7': 'The one place that picks the supplier: wrap the probe in its adapter and hand it over as a BoilerThermometer.',
      'dailygrind/machine/Main.java:13': 'An unplugged probe, adapted the same way. The controller sees a clear exception, not a cold boiler.',
    },
    output: unitOutput(`${U}/example`),
  },
  beforeAfter: {
    intro: "Here are the machine classes written both ways, each with its tests: reading the supplier's probe directly, and reading it through an adapter. Then the same change request lands on each.",
    changeRequest: '"The second espresso machine uses another supplier\'s probe, which reports kelvin."',
    before,
    beforeChanged,
    after,
    afterChanged,
    filesTouched: { before: countTouched(before, beforeChanged), after: countTouched(after, afterChanged) },
    summary:
      'Before, `BrewController`, `MachineDisplay` and their test all learn about kelvin, and both classes now branch on which probe they hold. After, the change adds `KelvinProbe`, `KelvinProbeAdapter` and a test for it, and edits no existing file: the controller and the screen still see a `BoilerThermometer`.',
  },
  exerciseId: 'adapter-legacy-payment',
  visualizerIds: ['adapter-convert'],
  tryIt:
    "Daily Grind's `Checkout` takes payments through a `PaymentProcessor`, but the old provider's `LegacyPaymentGateway` wants dollars as text, takes its arguments in another order and answers with number codes. Write `LegacyGatewayAdapter` so the checkout can use the gateway without editing either side; checks confirm that `Checkout`, `PaymentProcessor` and the gateway stay exactly as they are. The animation replays one call translated on the way in and its answer on the way out.",
  whenToUse: {
    useWhen: [
      'A class does the job you need, but its interface does not match the one your code expects, and you cannot or should not change it.',
      "You bring in a third-party library, a legacy system or a vendor's driver and want to keep its names and units out of your domain.",
      'Several suppliers do the same job in different ways, and each should plug into one interface.',
    ],
    avoidWhen: [
      'You own both sides. Change one of them to fit; an adapter between your own classes is [[pattern-itis]].',
      'The interfaces already match apart from a name; an extra class buys nothing.',
      'You want to simplify a whole subsystem rather than fit one class; that is a [[facade-pattern|Facade]].',
    ],
    costs: [
      'One more class per adaptee, and one more hop on every call.',
      'The adapter must translate everything: units, argument order, error codes and exceptions. Anything it forgets leaks through.',
      'A mismatch too deep to translate, such as a blocking interface over a service that answers later, can make the adapter complicated.',
    ],
    alternatives: [
      'Change the class itself, when you own it.',
      'A [[lambda]], when the target has a single method: `BoilerThermometer t = () -> toCelsius(probe.readTenthsF());`.',
      'A [[facade-pattern|Facade]], when the goal is a simpler interface over many classes.',
    ],
    comparison: {
      caption: 'Wrappers that look alike, told apart by what they do to the interface.',
      columns: ['Pattern', 'Interface it offers', 'What it wraps', 'Why'],
      rows: [
        ['Adapter', 'A different one, the one your code expects', 'One existing class', 'To make it fit'],
        ['Decorator', 'The same one', 'One object of the same type', 'To add behavior'],
        ['Proxy', 'The same one', 'One object of the same type', 'To control access, such as caching or lazy loading'],
        ['Facade', 'A new, simpler one', 'A whole group of classes', 'To make them easy to use'],
      ],
    },
  },
  inTheJdk: [
    {
      api: '`java.io.InputStreamReader`',
      explanation: 'Adapts a byte-based `InputStream` to the character-based `Reader` interface, decoding the bytes with a charset on the way.',
    },
    {
      api: '`Arrays.asList(array)`',
      explanation: 'Presents an array through the `List` interface. It is a view, not a copy: `set` writes through to the array, and `add` throws because an array cannot grow.',
    },
    {
      api: '`Executors.callable(Runnable)`',
      explanation: 'Wraps a `Runnable`, which returns nothing, as a `Callable` that returns null, so it fits methods that expect a `Callable`.',
    },
    {
      api: '`Collections.enumeration(collection)`',
      explanation: 'Hands a modern collection to old code that still expects the legacy `Enumeration` interface.',
    },
  ],
  interview: {
    whenToMention:
      'Bring up Adapter whenever your design meets something you do not control: a payment provider, a notification vendor, a legacy service, a hardware driver. Name the interface your code wants first, then say that each outside system plugs in through its own adapter.',
    sayItLikeThis: [
      'The checkout depends on a `PaymentProcessor` interface I define. Each provider gets an adapter that translates our call into its interface, and its result codes back into our receipt or exception.',
      "The adapter is the only class that knows the vendor's units and error codes, so a change on their side stays in one file.",
      "I'll write an object adapter that holds the vendor client in a field, so it works even when their classes are final.",
    ],
    followUps: [
      {
        q: 'Adapter or Facade?',
        a: 'An adapter makes one existing class fit an interface your code already expects. A facade gives a new, simpler interface to a whole group of classes. Both wrap, but for different reasons.',
      },
      {
        q: 'Object adapter or class adapter?',
        a: 'In Java, prefer the object adapter: hold the adaptee in a field. A class adapter extends the adaptee, which fails on final classes, ties the adapter to one class and exposes all of its public methods.',
      },
      {
        q: 'How do you test code that uses an adapter?',
        a: 'Test the adapter on its own against the real client or a recording fake, checking each translation. Test everything else against the target interface with a simple fake, so it never needs the vendor at all.',
      },
    ],
    redFlags: [
      'Letting vendor types or error codes leak into domain classes.',
      'An adapter that exposes the adaptee through a getter, so callers can bypass it.',
      'Translating the happy path but passing failure codes straight through.',
      'Adding an adapter between two classes you own.',
    ],
  },
  mistakes: [
    'Converting units in every class that reads the vendor class, instead of once, in an adapter.',
    'Translating the result but not the failures, so a sentinel such as -1 slips through as a real reading.',
    'Exposing the adaptee, for example with a `probe()` getter, so other classes depend on the vendor again.',
    'Extending the vendor class to adapt it, which fails for final classes and drags in every public method it has.',
  ],
  quiz: [
    {
      kind: 'predictOutput',
      id: 'adp-q1',
      prompt: '`Arrays.asList` adapts an array to the `List` interface. What does the program print?',
      snippetId: 'adapter-arrays-aslist',
      distractors: ['small\n3\ncannot add', 'kids\n3', 'small\n3'],
      distractorWhy: [
        'The list is a view of the array, not a copy, so `set(0, "kids")` writes into `cups` too.',
        'The array underneath cannot grow, so `add` throws `UnsupportedOperationException` and the catch prints cannot add.',
        'Two mistakes at once: the write goes through to the array, and `add` is not supported.',
      ],
      why: 'The adapter keeps using the array underneath: `set` writes through to it, `size` reports its length, and `add` throws because an array cannot grow.',
    },
    {
      kind: 'single',
      id: 'adp-q2',
      prompt: 'Which description fits the Adapter pattern?',
      options: [
        {
          text: 'A class that implements the interface your code expects and translates each call to an existing class with a different interface',
          correct: true,
          why: 'That is the whole pattern: the client keeps its interface, the adaptee keeps its own, and the adapter translates between them.',
        },
        {
          text: 'A wrapper with the same interface as the object inside, adding behavior such as a milk surcharge',
          correct: false,
          why: 'The same interface plus new behavior is a Decorator.',
        },
        {
          text: "One simple class in front of a whole group of classes, such as an espresso machine's grinder, boiler and pump",
          correct: false,
          why: 'A simpler front for a whole subsystem is a Facade.',
        },
        {
          text: 'A stand-in with the same interface that controls access, such as a cache in front of a slow service',
          correct: false,
          why: 'The same interface plus control over access is a Proxy.',
        },
      ],
    },
    {
      kind: 'single',
      id: 'adp-q3',
      prompt: '`FahrenheitProbe` is a final class from a supplier. How should the adapter use it?',
      options: [
        {
          text: 'Hold a `FahrenheitProbe` in a private final field and implement `BoilerThermometer`',
          correct: true,
          why: 'An object adapter uses composition, which works with final classes and exposes only the target interface.',
        },
        {
          text: 'Extend `FahrenheitProbe` and implement `BoilerThermometer`',
          correct: false,
          why: "A final class cannot be extended, and even when one can be, the adapter would expose every public method of the supplier's class.",
        },
        {
          text: "Copy the supplier's source into the café's project and edit it",
          correct: false,
          why: 'Every supplier update would then have to be merged by hand, and the café would own code it did not write.',
        },
        {
          text: 'Add a `celsius()` method to `FahrenheitProbe`',
          correct: false,
          why: "It is the supplier's class. The café cannot change it, which is exactly why an adapter is needed.",
        },
      ],
    },
    {
      kind: 'multi',
      id: 'adp-q4',
      prompt: 'Which of these Java Development Kit (JDK) classes and methods act as adapters?',
      options: [
        { text: '`InputStreamReader`', correct: true, why: 'It presents a byte stream through the character-based `Reader` interface.' },
        { text: '`Executors.callable(Runnable)`', correct: true, why: 'It makes a `Runnable` fit where a `Callable` is expected.' },
        { text: '`Arrays.asList(array)`', correct: true, why: 'It lets an array be used through the `List` interface.' },
        {
          text: '`Collections.unmodifiableList(list)`',
          correct: false,
          why: 'It keeps the same `List` interface and blocks changes, which is closer to a Proxy than an Adapter.',
        },
        { text: '`StringBuilder`', correct: false, why: 'It builds a `String` step by step; nothing is translated from one interface to another.' },
      ],
    },
    {
      kind: 'spotLines',
      id: 'adp-q5',
      prompt: "This adapter lets the supplier's quirks leak into the café's code. Click every line that does.",
      file: unitFile(`${U}/quiz-spot`, 'FahrenheitProbeAdapter.java'),
      answerLines: [14, 21, 25],
      why: {
        14: 'A getter for the adaptee lets any class reach past the adapter and depend on the supplier again.',
        21: 'The reading is converted without checking for -1, so an unplugged probe becomes a believable -18 degrees.',
        25: "Re-exporting the supplier's method, unit and all, puts Fahrenheit back into the café's code.",
      },
    },
  ],
  takeaways: [
    'An adapter implements the interface your code expects and translates each call into an existing class that speaks differently.',
    'Translate everything at the boundary: names, units, argument order, error codes and exceptions.',
    'In Java, prefer an object adapter that holds the adaptee in a field: it works with final classes and hides the adaptee completely.',
  ],
  deeper: [
    {
      title: 'class adapters and two-way adapters',
      blocks: [
        {
          kind: 'prose',
          md: "The [[gang-of-four|Gang of Four]] book also describes a class adapter, which inherits from the adaptee and implements the target at once. Java has no multiple inheritance of classes, so that only works when the adaptee is not final and the target is an interface, and it exposes all of the adaptee's public methods. A two-way adapter implements both interfaces so either side can use it; it is rare, and often a sign that two models should be merged.",
        },
      ],
    },
    {
      title: 'adapters at the system boundary',
      blocks: [
        {
          kind: 'prose',
          md: 'In larger designs, adapters sit at the [[system boundary]]: the domain defines interfaces such as `PaymentProcessor`, and each outside system gets an adapter. That is the core idea of the ports-and-adapters architecture, also called hexagonal architecture, and of the anti-corruption layer from domain-driven design. Your domain classes then speak only your own language, and a change on the vendor\'s side stops at the adapter.',
        },
      ],
    },
    {
      title: 'lambdas as adapters, and the classic form',
      blocks: [
        {
          kind: 'prose',
          md: 'When the target has a single method, a lambda can be the adapter: `BoilerThermometer thermometer = () -> toCelsius(probe.readTenthsF());`. That suits a one-line translation. Give the adapter a class of its own once it handles errors, constants or several methods, as `FahrenheitProbeAdapter` does. Lambdas arrived in Java 8; before that, the same small adapter would be an anonymous class.',
        },
      ],
    },
    {
      title: 'thread safety',
      blocks: [
        {
          kind: 'prose',
          md: 'An adapter usually adds no state of its own, so it is exactly as thread-safe as the adaptee it wraps. If the vendor client is not thread-safe, the adapter is the natural place to add a lock, or to give each thread its own client. Write down which one you chose.',
        },
        {
          kind: 'callout',
          tone: 'simplification',
          md: 'The probes here return fixed readings. A real driver talks to hardware, can be slow or fail, and usually reports a time and a status along with the value.',
        },
      ],
    },
  ],
  flashcards: [
    { front: 'What does the Adapter pattern do?', back: 'It makes an existing class fit the interface your code expects, translating each call and each answer.' },
    { front: 'Target, adaptee, adapter?', back: 'The target is the interface your code uses, the adaptee is the class that does not fit, and the adapter implements the target by calling the adaptee.' },
    { front: 'Object adapter or class adapter in Java?', back: 'Object adapter: hold the adaptee in a field. It works with final classes and exposes only the target interface.' },
    { front: 'Adapter versus Decorator?', back: 'An adapter changes the interface to fit. A decorator keeps the same interface and adds behavior.' },
    { front: 'Adapter versus Facade?', back: 'An adapter fits one class to an interface you already have. A facade puts a new, simpler interface in front of many classes.' },
    { front: 'Name two adapters in the JDK.', back: 'InputStreamReader, which turns bytes into characters, and Arrays.asList, which shows an array as a List.' },
    { front: 'What must an adapter translate besides method names?', back: 'Units, argument order, error codes and exceptions, so nothing of the adaptee leaks through.' },
  ],
  glossaryTerms: [
    'adapter-pattern',
    'adaptee',
    'target-interface',
    'structural-pattern',
    'interface',
    'composition',
    'delegation',
    'wrapper',
    'sentinel-value',
    'system-boundary',
    'program-to-an-interface',
    'facade-pattern',
    'decorator-pattern',
    'proxy-pattern',
    'gang-of-four',
    'lambda',
    'open-closed-principle',
    'pattern-itis',
  ],
  related: ['decorator', 'facade', 'proxy', 'bridge', 'program-to-interface', 'dip'],
};

export default adapterLesson;
