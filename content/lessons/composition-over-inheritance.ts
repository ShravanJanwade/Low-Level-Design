import type { DecisionNode, MethodDispatchPreset, SequenceSpec, StandardLesson, UmlDiagram } from '../types';
import { countTouched, unitFile, unitFiles, unitOutput } from '../java';

const U = 'lessons/lesson-3-7-composition-over-inheritance';

/** The inheritance version: one subclass per combination, with the ice rule copied three times. */
const explosionDiagram: UmlDiagram = {
  classes: [
    {
      id: 'drink',
      name: 'Drink',
      kind: 'abstract',
      x: 40,
      y: 2,
      fields: [],
      methods: [
        { visibility: '+', name: 'name', params: '', returns: 'String', isAbstract: true },
        { visibility: '+', name: 'priceCents', params: '', returns: 'long', isAbstract: true },
        { visibility: '+', name: 'label', params: '', returns: 'String' },
      ],
    },
    { id: 'latte', name: 'Latte', kind: 'class', x: 16, y: 20, fields: [], methods: [{ visibility: '+', name: 'priceCents', params: '', returns: 'long' }] },
    { id: 'mocha', name: 'Mocha', kind: 'class', x: 72, y: 20, fields: [], methods: [{ visibility: '+', name: 'priceCents', params: '', returns: 'long' }] },
    { id: 'oatLatte', name: 'OatLatte', kind: 'class', x: 2, y: 34, fields: [], methods: [{ visibility: '+', name: 'priceCents', params: '', returns: 'long' }] },
    {
      id: 'icedLatte',
      name: 'IcedLatte',
      kind: 'class',
      x: 32,
      y: 34,
      fields: [{ visibility: '-', name: 'ICE_CENTS', type: 'long', isStatic: true, isFinal: true }],
      methods: [{ visibility: '+', name: 'priceCents', params: '', returns: 'long' }],
    },
    {
      id: 'icedMocha',
      name: 'IcedMocha',
      kind: 'class',
      x: 72,
      y: 34,
      fields: [{ visibility: '-', name: 'ICE_CENTS', type: 'long', isStatic: true, isFinal: true }],
      methods: [{ visibility: '+', name: 'priceCents', params: '', returns: 'long' }],
    },
    {
      id: 'icedOatLatte',
      name: 'IcedOatLatte',
      kind: 'class',
      x: 2,
      y: 50,
      fields: [{ visibility: '-', name: 'ICE_CENTS', type: 'long', isStatic: true, isFinal: true }],
      methods: [{ visibility: '+', name: 'priceCents', params: '', returns: 'long' }],
    },
  ],
  relations: [
    { id: 'latte-drink', from: 'latte', to: 'drink', kind: 'inheritance' },
    { id: 'mocha-drink', from: 'mocha', to: 'drink', kind: 'inheritance' },
    { id: 'oat-latte', from: 'oatLatte', to: 'latte', kind: 'inheritance' },
    { id: 'iced-latte', from: 'icedLatte', to: 'latte', kind: 'inheritance' },
    { id: 'iced-mocha', from: 'icedMocha', to: 'mocha', kind: 'inheritance' },
    { id: 'iced-oat-latte', from: 'icedOatLatte', to: 'oatLatte', kind: 'inheritance' },
  ],
  stages: [
    { caption: 'Two drinks, two subclasses. So far, so tidy.', add: ['drink', 'latte', 'mocha', 'latte-drink', 'mocha-drink'] },
    {
      caption: 'Oat milk and ice arrive, and each becomes a subclass of every drink it applies to.',
      add: ['oatLatte', 'icedLatte', 'icedMocha', 'oat-latte', 'iced-latte', 'iced-mocha'],
      focus: ['oatLatte', 'icedLatte', 'icedMocha'],
    },
    {
      caption: 'An iced oat latte needs both options, but a class has one parent, so the ice rule is copied a third time.',
      add: ['icedOatLatte', 'iced-oat-latte'],
      focus: ['icedOatLatte', 'icedLatte', 'icedMocha'],
    },
  ],
};

/** The fragile base class problem, call by call. */
const promoDispatch: MethodDispatchPreset = {
  title: 'Which stamp() runs inside StampCard.stampAll',
  classes: [
    { name: 'StampCard', methods: ['stamp()', 'stampAll(int)'] },
    { name: 'PromoCard', parent: 'StampCard', methods: ['stamp()', 'stampAll(int)'] },
  ],
  steps: [
    {
      code: 'card.stampAll(3)',
      variable: 'PromoCard card = new PromoCard()',
      staticType: 'PromoCard',
      runtimeType: 'PromoCard',
      compileTime: 'stampAll(int)',
      runTime: 'PromoCard',
      output: 'given = 3',
      caption: 'PromoCard counts three stamps, then hands the job to its parent with super.stampAll(3).',
    },
    {
      code: 'super.stampAll(3)',
      variable: 'PromoCard card = new PromoCard()',
      staticType: 'StampCard',
      runtimeType: 'PromoCard',
      compileTime: 'stampAll(int)',
      runTime: 'StampCard',
      caption: 'super runs the parent’s code directly. StampCard.stampAll loops three times, calling stamp() each time.',
    },
    {
      code: 'stamp()',
      variable: 'PromoCard card = new PromoCard()',
      staticType: 'StampCard',
      runtimeType: 'PromoCard',
      compileTime: 'stamp()',
      runTime: 'PromoCard',
      output: 'given = 4, then 5, then 6',
      caption: 'The parent calls its own method, but this object is a PromoCard, so the override runs and counts each stamp again.',
    },
    {
      code: 'super.stamp()',
      variable: 'PromoCard card = new PromoCard()',
      staticType: 'StampCard',
      runtimeType: 'PromoCard',
      compileTime: 'stamp()',
      runTime: 'StampCard',
      output: 'stamps = 1, then 2, then 3',
      caption: 'Only now does a real stamp land. Three stamps, six counted: PromoCard silently relied on how StampCard works inside.',
    },
  ],
};

/** The composed version: one Drink class holding a Milk and a Serving. */
const composedDiagram: UmlDiagram = {
  classes: [
    {
      id: 'drink',
      name: 'Drink',
      kind: 'class',
      x: 2,
      y: 2,
      fields: [
        { visibility: '-', name: 'base', type: 'String', isFinal: true },
        { visibility: '-', name: 'basePriceCents', type: 'long', isFinal: true },
        { visibility: '-', name: 'milk', type: 'Milk', isFinal: true },
        { visibility: '-', name: 'serving', type: 'Serving', isFinal: true },
      ],
      methods: [
        { visibility: '+', name: 'name', params: '', returns: 'String' },
        { visibility: '+', name: 'priceCents', params: '', returns: 'long' },
        { visibility: '+', name: 'label', params: '', returns: 'String' },
      ],
    },
    {
      id: 'milk',
      name: 'Milk',
      kind: 'enum',
      x: 52,
      y: 2,
      constants: ['DAIRY', 'OAT'],
      fields: [
        { visibility: '-', name: 'prefix', type: 'String', isFinal: true },
        { visibility: '-', name: 'extraCents', type: 'long', isFinal: true },
      ],
      methods: [
        { visibility: '+', name: 'prefix', params: '', returns: 'String' },
        { visibility: '+', name: 'extraCents', params: '', returns: 'long' },
      ],
    },
    {
      id: 'serving',
      name: 'Serving',
      kind: 'enum',
      x: 52,
      y: 30,
      constants: ['HOT', 'ICED'],
      fields: [
        { visibility: '-', name: 'prefix', type: 'String', isFinal: true },
        { visibility: '-', name: 'extraCents', type: 'long', isFinal: true },
      ],
      methods: [
        { visibility: '+', name: 'prefix', params: '', returns: 'String' },
        { visibility: '+', name: 'extraCents', params: '', returns: 'long' },
      ],
    },
  ],
  relations: [
    { id: 'drink-milk', from: 'drink', to: 'milk', kind: 'association', navigable: true, label: 'milk', toMultiplicity: '1', field: 'milk' },
    { id: 'drink-serving', from: 'drink', to: 'serving', kind: 'association', navigable: true, label: 'serving', toMultiplicity: '1', field: 'serving' },
  ],
};

/** Pricing an iced oat latte: the drink asks its parts. */
const delegationSequence: SequenceSpec = {
  participants: [
    { id: 'main', label: 'main: Main' },
    { id: 'drink', label: 'icedOatLatte: Drink' },
    { id: 'milk', label: 'OAT: Milk' },
    { id: 'serving', label: 'ICED: Serving' },
  ],
  messages: [
    { from: 'main', to: 'drink', label: 'priceCents()', kind: 'sync', caption: 'Main asks the iced oat latte for its price. The drink does not work it out alone.' },
    { from: 'drink', to: 'milk', label: 'extraCents()', kind: 'sync', caption: 'It asks its milk what the milk adds.' },
    { from: 'milk', to: 'drink', label: '50', kind: 'return', caption: 'Oat milk adds 50 cents. Only Milk knows that number.' },
    { from: 'drink', to: 'serving', label: 'extraCents()', kind: 'sync', caption: 'Then it asks its serving.' },
    { from: 'serving', to: 'drink', label: '30', kind: 'return', caption: 'Iced adds 30 cents, a rule that now lives in one place for every drink.' },
    { from: 'drink', to: 'main', label: '530', kind: 'return', caption: 'The 450-cent latte base plus what each part added. Handing the work to the parts like this is delegation.' },
  ],
};

/** When inheritance still fits, and when to hold a part instead. */
const inheritOrComposeTree: DecisionNode = {
  id: 'is-a',
  question: 'Is it truly a kind of the parent, everywhere?',
  options: [
    {
      label: 'No',
      next: {
        id: 'compose-has-a',
        recommendation: 'Compose: hold it in a field',
        reason: 'A drink has a milk; it is not a kind of milk. A has-a relationship is a field, and the class delegates to it.',
      },
    },
    {
      label: 'Yes',
      next: {
        id: 'axes',
        question: 'Do the options vary along several axes?',
        options: [
          {
            label: 'Yes',
            next: {
              id: 'compose-axes',
              recommendation: 'Compose one part per axis',
              reason: 'Milk and serving vary independently. A part per axis gives 2 + 2 small types instead of 2 × 2 subclasses, and a new option is one new value.',
            },
          },
          {
            label: 'No',
            next: {
              id: 'designed',
              question: 'Was the parent built and documented for extension?',
              options: [
                {
                  label: 'Yes',
                  next: {
                    id: 'inherit',
                    recommendation: 'Inheritance is fine',
                    reason: 'A true is-a on one stable axis, with a parent built to be extended, such as an abstract class with documented hooks, is what inheritance is for.',
                  },
                },
                {
                  label: 'No',
                  next: {
                    id: 'wrap',
                    recommendation: 'Wrap it and forward the calls',
                    reason: 'Extending a class you do not control ties you to its insides. Hold an instance and forward to it, so its changes cannot surprise you.',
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

const DRINK_ORDER = ['Drink.java', 'Milk.java', 'Serving.java', 'Latte.java', 'OatLatte.java', 'IcedLatte.java', 'IcedOatLatte.java', 'Mocha.java', 'IcedMocha.java', 'Main.java', 'DrinkTest.java'];

const before = unitFiles(`${U}/before`, { order: DRINK_ORDER });
const beforeChanged = unitFiles(`${U}/before-changed`, { order: DRINK_ORDER });
const after = unitFiles(`${U}/after`, { order: DRINK_ORDER });
const afterChanged = unitFiles(`${U}/after-changed`, { order: DRINK_ORDER });

export const compositionOverInheritanceLesson: StandardLesson = {
  id: 'composition-over-inheritance',
  module: 'm3',
  order: 7,
  number: '3.7',
  title: 'Composition over inheritance',
  idea: 'Build objects from small parts they hold and delegate to, instead of a subclass for every combination, so options combine freely and a change to one part stays in one place.',
  minutes: 13,
  prerequisites: ['inheritance-polymorphism', 'relationships', 'abstract-vs-interface'],
  outcomes: [
    'Recognize a class explosion and the fragile base class problem in an inheritance hierarchy.',
    'Replace a hierarchy with parts held in fields, and use delegation to answer through them.',
    'Decide in an interview when inheritance is still the right tool, using the is-a test.',
  ],
  analogy: {
    title: 'LEGO bricks and a molded toy',
    body: 'A molded plastic car is one solid piece. It looks great, but if you want it with bigger wheels, you need a whole new toy. A LEGO car is built from bricks: swap the wheels, add a spoiler, and the rest stays as it was.\n\nInheritance builds molded toys: an iced oat latte is a class of its own, cast in one piece. Composition builds with bricks: a drink holds a milk and a way of serving, and you snap in whichever ones the order needs.',
  },
  pain: {
    story:
      "Daily Grind's menu code gives every drink its own class. `OatLatte` and `IcedLatte` extend `Latte`, `IcedOatLatte` extends `OatLatte`, and `IcedMocha` extends `Mocha`. Each subclass overrides `name()` and `priceCents()`, and the 30-cent ice surcharge is copied into all three iced classes, because a Java class can extend only one parent. It all works, and the menu prints correctly.",
    code: unitFiles(`${U}/pain`, { order: DRINK_ORDER }),
    changeRequest: '"Iced drinks now come with cold foam, so the iced surcharge goes up from 30 to 80 cents."',
    hurts: [
      'The ice rule is copied into `IcedLatte`, `IcedOatLatte` and `IcedMocha`, so one new number means three edits, and missing one charges some customers the old price.',
      'Every new option multiplies the classes: an oat mocha and an iced oat mocha are missing from the menu only because nobody has written them yet.',
      'A drink can never change its milk after it is created, because an object cannot change its class.',
    ],
  },
  steps: [
    {
      title: 'Count the classes',
      md: 'Inheritance models one axis of variation well: a latte and a mocha are both drinks. Add a second axis, the milk, and a third, iced or hot, and every combination needs its own subclass. Two drinks, two milks and two servings already make eight classes, and each new option multiplies them again. That growth is a [[class explosion]], and because each class has one parent, shared behavior such as the ice surcharge gets copied.',
      diagram: { kind: 'uml', diagram: explosionDiagram, caption: 'Every option becomes a subclass of every drink it applies to, and the ice rule appears three times.', title: 'The drink hierarchy' },
    },
    {
      title: 'Subclasses depend on their parent’s insides',
      md: 'Inheritance has a second, quieter cost. A subclass that overrides methods depends on how its parent calls them, which the parent never promised to keep. `PromoCard` counts the stamps it hands out by overriding both `stamp()` and `stampAll()`, but `StampCard.stampAll` happens to call `stamp()` in a loop, a habit called [[self-use]], so each bulk stamp is counted twice. That is the [[fragile base class problem]]: if the café later speeds up `stampAll` to `stamps += drinks`, the count changes again, though nobody touched `PromoCard`.',
      diagram: { kind: 'visualizer', id: 'method-dispatch', preset: promoDispatch, caption: 'Step through card.stampAll(3) on a PromoCard and watch where each call lands.' },
      callout: {
        tone: 'javaNote',
        md: 'Joshua Bloch’s *Effective Java* shows the same trap with a `HashSet` subclass that counts additions: `HashSet.addAll` calls `add`, so every element added in bulk is counted twice. The item’s title is the advice of this lesson: favor composition over inheritance.',
      },
    },
    {
      title: 'Build the drink from parts',
      md: 'Composition turns each axis into a part that the drink holds in a field. `Drink` has a `Milk` and a `Serving`, two small [[enum|enums]] that know their own surcharges, plus a base recipe and price. Two drinks, two milks and two servings still give eight combinations, but from one class and two enums, and the ice rule lives in exactly one place: `Serving.ICED`. This is the [[is-a-has-a|has-a]] relationship: a drink is not a kind of milk; it has one.',
      diagram: {
        kind: 'umlCode',
        title: 'Drink holds a Milk and a Serving',
        diagram: composedDiagram,
        files: unitFiles(`${U}/example`, { only: ['Drink.java', 'Milk.java', 'Serving.java'] }),
        caption: 'No subclasses at all. Hover an arrow to see the field behind it.',
      },
      callout: {
        tone: 'simplification',
        md: 'Composition over inheritance uses *composition* in its everyday sense: an object built from other objects it holds in fields. In Unified Modeling Language (UML) terms this link is a plain association, not the filled diamond, because one `Milk.OAT` is shared by every oat drink rather than owned by one.',
      },
    },
    {
      title: 'Delegation: let the parts answer',
      md: '[[delegation|Delegation]] is how a composed object does its job: it passes each part of a question to the part that knows the answer. `priceCents()` adds the base price to what the milk and the serving each say they add. No class needs to know every combination, because each piece of knowledge lives in one place. Step through the price of an iced oat latte.',
      diagram: { kind: 'sequence', spec: delegationSequence, caption: 'One question to the drink, answered by asking its parts.', title: 'Sequence of pricing an iced oat latte' },
      callout: {
        tone: 'intuition',
        md: 'Delegation also fixes the fragile stamp card. Instead of extending `StampCard`, `PromoCard` can hold one in a field and forward `stamp()` and `stampAll()` to it. Then it counts each call it receives exactly once, however `StampCard` works inside; Go deeper shows the code.',
      },
    },
    {
      title: 'Inherit or compose?',
      md: 'Inheritance is not wrong; it is a strong tool with a narrow job. Use it when the child truly is a kind of the parent everywhere, the variation runs along one stable axis, and the parent was built to be extended. Otherwise, hold the other object in a field and delegate. Answer the questions for one relationship in your design.',
      diagram: { kind: 'decision', title: 'Should this class inherit or compose?', tree: inheritOrComposeTree, caption: 'Follow the questions for one relationship; the path ends in a recommendation and the reason for it.' },
    },
  ],
  example: {
    intro:
      'Four files: `Drink`, which holds its parts and delegates to them, the two enums it is built from, and a `Main` that prints the whole menu, eight drinks from one class. Turn on line notes for the reasoning behind each line.',
    files: unitFiles(`${U}/example`, { order: DRINK_ORDER }),
    mainClass: 'dailygrind.drinks.Main',
    lineNotes: {
      'dailygrind/drinks/Drink.java:6': 'final: nobody extends Drink. A new option is a new part, not a new subclass.',
      'dailygrind/drinks/Drink.java:9': 'Composition: the drink has a milk. It is a field, not a parent class.',
      'dailygrind/drinks/Drink.java:12': 'Every combination is just a different set of constructor arguments.',
      'dailygrind/drinks/Drink.java:20': 'Delegation: each part contributes its own word to the name.',
      'dailygrind/drinks/Drink.java:24': 'Delegation again: the drink adds up what each part says it costs. It knows no option by name.',
      'dailygrind/drinks/Milk.java:6': 'Oat milk’s surcharge lives here, once, for every drink that uses it.',
      'dailygrind/drinks/Serving.java:6': 'The ice rule, in exactly one place. The cold-foam change edits this line and nothing else.',
      'dailygrind/drinks/Main.java:12': 'Eight drinks from one class and two enums. A third milk would add four drinks and one line in Milk.',
    },
    output: unitOutput(`${U}/example`),
  },
  beforeAfter: {
    intro: 'Here is the menu both ways: a subclass per drink, and one `Drink` built from parts. Then raise the iced surcharge in each.',
    changeRequest: '"Iced drinks now come with cold foam, so the iced surcharge goes up from 30 to 80 cents."',
    before,
    beforeChanged,
    after,
    afterChanged,
    filesTouched: { before: countTouched(before, beforeChanged), after: countTouched(after, afterChanged) },
    summary:
      'Before, the new surcharge edits `IcedLatte`, `IcedOatLatte` and `IcedMocha`, which each carry their own copy of the ice rule, plus the test. After, it edits `Serving`, where the rule lives once, plus the test. A new milk would show the same gap: one enum constant after, a new subclass for every drink before.',
  },
  exerciseId: 'composition-over-inheritance-cars',
  visualizerIds: [],
  tryIt:
    "Daily Grind's delivery fleet has a subclass for every engine and tuning, from `ElectricCar` to `PetrolSportsCar`, and a hybrid is on its way. Replace the hierarchy with an `Engine` interface, a `Tuning` enum and one final `Car` that delegates to both. The tests build cars from parts, including an engine they invent at run time, and design checks confirm that nothing extends `Car` any more.",
  tryItBlocks: [
    {
      kind: 'quickCheck',
      question: {
        kind: 'single',
        id: 'coi-try-1',
        prompt: 'A fleet offers 3 engines and 2 tunings. Besides the one `Car` class, how many types does the composed design need?',
        options: [
          { text: 'Five: an `Engine` interface, three engine classes and a `Tuning` enum', correct: true, why: 'Parts add up: three engines behind one interface, and one enum for both tunings. One `Car` class combines any of them.' },
          { text: 'Six, one subclass per combination', correct: false, why: 'That is the inheritance count, 3 × 2. Composition builds the six cars as objects, not as classes.' },
          { text: 'One: a single `Engine` class with a type field', correct: false, why: 'Each engine behaves differently, and a type field would bring back if/else chains inside one class.' },
          { text: 'Nine, because a hybrid needs extra classes for each tuning', correct: false, why: 'A hybrid is one more `Engine` class, and every tuning already works with it.' },
        ],
      },
    },
  ],
  whenToUse: {
    useWhen: [
      'Options vary along two or more independent axes, such as milk and serving, or engine and tuning.',
      'Behavior should change at run time, such as swapping a drink’s milk or a car’s tuning.',
      'You want to reuse a class you do not control: wrap it and forward instead of extending it.',
    ],
    avoidWhen: [
      'The child truly is a kind of the parent everywhere, with one stable axis of variation.',
      'A framework or library hands you an abstract class designed for extension, with documented hooks.',
      'A sealed hierarchy of a few records models a closed set of cases that each carry different data.',
    ],
    costs: [
      'More small types, and more objects to wire together.',
      'Forwarding methods that you write by hand instead of inheriting.',
      'Behavior spread across parts, so you follow the delegation to find where a rule lives.',
    ],
    alternatives: [
      'Interfaces with default methods, to share behavior that needs no fields.',
      'A sealed interface with records, when the variations are a closed set of cases.',
      'The [Decorator](/learn/m6/decorator) pattern, which wraps an object to add behavior in layers, such as cold foam on any drink.',
    ],
    comparison: {
      caption: 'The same menu built by inheritance and by composition.',
      columns: ['', 'Inheritance', 'Composition'],
      rows: [
        ['Relationship', 'is-a', 'has-a'],
        ['Chosen', 'At compile time, for the object’s whole life', 'At construction, and can be swapped later'],
        ['Classes for 2 × 2 × 2 options', '8 subclasses', '1 class and 2 enums'],
        ['Reusing a class you do not own', 'Ties you to its insides', 'Uses only its public methods'],
        ['Code you write', 'Overrides', 'Fields and forwarding methods'],
      ],
    },
  },
  inTheJdk: [
    {
      api: '`java.util.Stack` extends `Vector`',
      explanation: 'A famous inheritance mistake in the Java Development Kit (JDK). Because `Stack` extends `Vector`, callers can call `insertElementAt` or `remove(int)` and change the middle of a stack; its documentation now recommends the `Deque` interface, such as `ArrayDeque`, instead.',
    },
    {
      api: '`java.util.Properties` extends `Hashtable`',
      explanation: '`Properties` should hold only strings, but inheriting from `Hashtable<Object, Object>` gives it a `put` that accepts any object. Its documentation strongly discourages `put` and `putAll` for exactly that reason.',
    },
    {
      api: '`Collections.unmodifiableList` and `Collections.synchronizedList`',
      explanation: 'Composition done right: each wraps any `List` and forwards calls to it, so one wrapper serves `ArrayList`, `LinkedList` and every list yet to be written, instead of a subclass for each.',
    },
  ],
  interview: {
    whenToMention:
      'Whenever you are about to draw an inheritance arrow, especially a second level of subclasses or one subclass per combination of options. Say which relationship is really has-a, and that the class will hold that part in a field and delegate to it.',
    sayItLikeThis: [
      'Milk and serving vary independently, so I’ll make each a part that `Drink` holds, rather than a subclass per combination.',
      'A drink has a milk; it isn’t a kind of milk. So milk is a field, and `priceCents()` delegates to it.',
      'I don’t control `StampCard`, so I won’t extend it. I’ll wrap it and forward calls, so its internals can change without breaking me.',
    ],
    followUps: [
      {
        q: 'Is inheritance ever the right choice?',
        a: 'Yes: when the child really is a kind of the parent everywhere, the variation runs along one stable axis, and the parent was designed for extension, such as an abstract class with documented hooks. The Template Method pattern relies on exactly that.',
      },
      {
        q: 'What is the fragile base class problem?',
        a: 'A subclass depends on how its parent works inside, such as which of its own methods it calls. A harmless-looking change to the parent, like no longer calling `stamp()` inside `stampAll()`, then breaks the subclass without anyone touching it.',
      },
      {
        q: "Doesn't composition mean writing lots of forwarding methods?",
        a: 'Some, and that is the price of depending only on the part’s public methods. When a class forwards almost everything, check whether it should simply expose the part’s interface, or whether you are really building a Decorator.',
      },
    ],
    redFlags: [
      'Class names that combine options, such as `IcedOatLatte` or `ElectricSportsCar`.',
      'The same override copied into sibling subclasses.',
      'Extending a concrete library class just to reuse a few of its methods.',
      'Hierarchies more than two levels deep that mix unrelated axes of variation.',
    ],
  },
  mistakes: [
    'Inheriting only to reuse code when the child is not a kind of the parent: a `Stack` is not a `Vector`.',
    'Overriding methods of a class whose self-calls you don’t know, as `PromoCard` did with `stampAll()`.',
    'Copying shared behavior into sibling subclasses because a class has one parent, instead of moving it into a part.',
    'Composing, then reaching through the part from outside, as in `drink.milk().extraCents()`, instead of letting the drink delegate.',
    'Treating composition as a ban on inheritance; a true, single-axis is-a with a parent built for extension is still fine.',
  ],
  quiz: [
    {
      kind: 'predictOutput',
      id: 'coi-q1',
      prompt: '`PromoCard` extends `StampCard` to count the stamps it hands out. What does this print?',
      snippetId: 'composition-over-inheritance-promo-card',
      distractors: ['4 4', '7 7', '1 4'],
      distractorWhy: [
        'That is what `PromoCard` meant to count. But `StampCard.stampAll` calls `stamp()` for each drink, and `stamp()` is overridden, so those three stamps are counted a second time.',
        '`stamps()` counts real stamps: one, then three. Only `given` is inflated, because only `PromoCard` counts twice.',
        '`stampAll(3)` adds three stamps through the loop in `StampCard`, so `stamps()` is 4, not 1.',
      ],
      why: 'Inside `StampCard.stampAll`, the call to `stamp()` is dispatched at run time, so it runs the override in `PromoCard`. `PromoCard` counted those three stamps once in `stampAll` and again in `stamp`, because it depends on how its parent works inside.',
    },
    {
      kind: 'single',
      id: 'coi-q2',
      prompt: 'A menu has 3 drinks, 3 milks and 2 servings. How many classes does a subclass-per-combination design need, and what does the composed design need?',
      options: [
        { text: '18 subclasses, versus one `Drink` class plus a `Milk` type and a `Serving` type', correct: true, why: 'Combinations multiply: 3 × 3 × 2 = 18. Parts add up instead, and one class with two small types covers all 18 drinks.' },
        { text: '8 subclasses, versus 3 types', correct: false, why: '3 × 3 × 2 is 18, not 8, and every combination needs its own class.' },
        { text: '18 subclasses either way', correct: false, why: 'Composition builds the 18 drinks as objects from parts. No combination needs its own class.' },
        { text: '3 subclasses, versus 8 types', correct: false, why: 'Three classes would cover only the drinks, with no way to vary the milk or the serving.' },
      ],
    },
    {
      kind: 'multi',
      id: 'coi-q3',
      prompt: 'Which of these are signs that composition would fit better than inheritance?',
      options: [
        { text: 'Class names that combine options, such as `IcedOatLatte`', correct: true, why: 'Each name is a combination, so the classes multiply with every new option.' },
        { text: 'The same override copied into two sibling subclasses', correct: true, why: 'A class has one parent, so behavior shared across branches gets copied; a part removes the copies.' },
        { text: 'Needing to change an object’s behavior after it is created', correct: true, why: 'An object cannot change its class, but it can swap a part.' },
        { text: 'A `Circle` that is a kind of `Shape` everywhere, with one axis of variation', correct: false, why: 'That is a true is-a on a single axis, where inheritance or an interface fits naturally.' },
        { text: 'A class with two fields', correct: false, why: 'The number of fields says nothing about whether inheritance or composition fits.' },
      ],
    },
    {
      kind: 'spotLines',
      id: 'coi-q4',
      prompt: 'Click the two lines in `IcedOatLatte` that repeat what `IcedLatte` already does.',
      file: unitFile(`${U}/pain`, 'IcedOatLatte.java'),
      answerLines: [5, 14],
      why: {
        5: 'A second copy of the ice surcharge. `IcedLatte` and `IcedMocha` each hold one too.',
        14: 'The ice rule itself, copied, because `IcedOatLatte` can extend `OatLatte` or `IcedLatte` but not both.',
      },
    },
    {
      kind: 'single',
      id: 'coi-q5',
      prompt: 'In the composed design, where does the rule "iced drinks cost 30 cents more" live?',
      options: [
        { text: 'In `Serving.ICED`, once for every drink', correct: true, why: 'The serving part knows its own surcharge, and every drink delegates to it.' },
        { text: 'In `Drink.priceCents()`, as an if statement on the serving', correct: false, why: '`Drink` only adds up what its parts report. An if on the serving would bring back the branching that the parts replaced.' },
        { text: 'In each iced drink’s class', correct: false, why: 'There are no per-drink classes any more. That duplication is exactly what the redesign removed.' },
        { text: 'In `DrinkTest`', correct: false, why: 'Tests check the rule; they do not hold it.' },
      ],
    },
  ],
  takeaways: [
    'When options vary along several axes, give each axis a part the object holds, instead of a subclass for every combination.',
    'Subclasses depend on their parent’s insides, so a harmless change to the parent can break them: the fragile base class problem.',
    'Delegate to the parts, and keep inheritance for true, single-axis is-a relationships with parents built for extension.',
  ],
  deeper: [
    {
      title: 'forwarding wrappers',
      blocks: [
        {
          kind: 'prose',
          md: 'The fix for the fragile stamp card is a wrapper. `PromoCard` holds a `StampCard` and [[forwarding|forwards]] each call to it, counting as it goes, so it depends only on the public methods of `StampCard`. Whether `stampAll` loops over `stamp()` or not, the count stays right.',
        },
        {
          kind: 'code',
          files: unitFiles(`${U}/deeper-forwarding`, { order: ['PromoCard.java', 'StampCard.java', 'Main.java'] }),
          runnable: true,
          mainClass: 'dailygrind.stamps.Main',
          output: unitOutput(`${U}/deeper-forwarding`),
          caption: 'PromoCard wraps a StampCard instead of extending it, so each stamp is counted once: 4 4.',
        },
      ],
    },
    {
      title: 'thread safety',
      blocks: [
        {
          kind: 'prose',
          md: 'Composition makes thread safety easier to reason about. `Drink`, `Milk` and `Serving` are immutable, so any number of threads can share them, and one `Milk.OAT` can sit in every oat drink at once. `Collections.synchronizedList` shows the other side: it adds locking around a list it holds, without subclassing any list.',
        },
      ],
    },
    {
      title: 'modern Java: sealed interfaces and records',
      blocks: [
        {
          kind: 'prose',
          md: 'When the variations are a closed set of cases that carry different data, Java 17’s sealed interfaces with records are a third option, such as `sealed interface Serving permits Hot, Iced {}` with `record Iced(int iceCubes) implements Serving {}`. Each record is a small part. With pattern matching for `switch`, final in Java 21, the compiler can also check that a switch covers every case.',
        },
      ],
    },
    {
      title: 'the classic form of List.of',
      blocks: [
        {
          kind: 'prose',
          md: 'The pain version builds its menu with `List.of(...)`, added in Java 9. Before that, write `Arrays.asList(...)`, or `Collections.unmodifiableList(Arrays.asList(...))` for a list nobody can change. Enums with fields and constructors, as `Milk` and `Serving` use, have been part of Java since Java 5.',
        },
      ],
    },
  ],
  flashcards: [
    { front: 'What is a class explosion?', back: 'One subclass per combination of options, so the number of classes multiplies with every new option.' },
    { front: 'What is the fragile base class problem?', back: 'A subclass breaks when its parent changes how it works inside, though the subclass’s own code never changed.' },
    { front: 'What is delegation?', back: 'Handing part of a job to an object you hold, such as a Drink asking its Milk for its surcharge.' },
    { front: 'How does composition beat a class explosion?', back: 'Each axis becomes a part. Parts add up (2 + 2), while subclasses multiply (2 × 2).' },
    { front: 'When is inheritance still the right choice?', back: 'For a true is-a on one stable axis, with a parent designed and documented for extension.' },
    { front: 'How do you reuse a class you do not control?', back: 'Wrap it: hold an instance in a field and forward calls to it, instead of extending it.' },
  ],
  glossaryTerms: [
    'class-explosion',
    'fragile-base-class',
    'self-use',
    'delegation',
    'forwarding',
    'composition',
    'inheritance',
    'is-a-has-a',
    'enum',
    'override',
    'dynamic-dispatch',
    'superclass',
    'subclass',
    'final-class',
    'immutable',
  ],
  related: ['inheritance-polymorphism', 'relationships', 'lsp', 'strategy', 'decorator', 'template-method', 'program-to-interface'],
};

export default compositionOverInheritanceLesson;
