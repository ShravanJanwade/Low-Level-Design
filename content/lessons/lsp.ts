import type { DecisionNode, MethodDispatchPreset, SequenceSpec, StandardLesson, UmlDiagram } from '../types';
import { countTouched, unitFile, unitFiles, unitOutput } from '../java';

const U = 'lessons/lesson-3-3-lsp';

/** The broken promise: a subclass that refuses large cups, and a caller that has to know about it. */
const brokenDiagram: UmlDiagram = {
  classes: [
    {
      id: 'station',
      name: 'OrderStation',
      kind: 'class',
      x: 2,
      y: 12,
      fields: [{ visibility: '-', name: 'machine', type: 'CoffeeMachine', isFinal: true }],
      methods: [{ visibility: '+', name: 'serve', params: 'size: Size', returns: 'String' }],
    },
    {
      id: 'coffee',
      name: 'CoffeeMachine',
      kind: 'class',
      x: 50,
      y: 2,
      fields: [],
      methods: [{ visibility: '+', name: 'brew', params: 'size: Size', returns: 'String' }],
    },
    {
      id: 'compact',
      name: 'CompactMachine',
      kind: 'class',
      x: 50,
      y: 24,
      fields: [],
      methods: [{ visibility: '+', name: 'brew', params: 'size: Size', returns: 'String' }],
    },
  ],
  relations: [
    { id: 'r-machine', from: 'station', to: 'coffee', kind: 'association', navigable: true, label: 'machine', toMultiplicity: '1', field: 'machine' },
    { id: 'r-check', from: 'station', to: 'compact', kind: 'dependency', label: 'instanceof', fromSide: 'bottom', toSide: 'left' },
    { id: 'r-extends', from: 'compact', to: 'coffee', kind: 'inheritance' },
  ],
};

/** The honest promise: every machine states its sizes, and callers know only the parent. */
const honestDiagram: UmlDiagram = {
  classes: [
    {
      id: 'station',
      name: 'OrderStation',
      kind: 'class',
      x: 2,
      y: 2,
      fields: [{ visibility: '-', name: 'machine', type: 'CoffeeMachine', isFinal: true }],
      methods: [{ visibility: '+', name: 'serve', params: 'size: Size', returns: 'String' }],
    },
    {
      id: 'menu',
      name: 'MenuBoard',
      kind: 'class',
      x: 48,
      y: 2,
      fields: [{ visibility: '-', name: 'machine', type: 'CoffeeMachine', isFinal: true }],
      methods: [{ visibility: '+', name: 'sizes', params: '', returns: 'List<Size>' }],
    },
    {
      id: 'coffee',
      name: 'CoffeeMachine',
      kind: 'abstract',
      x: 24,
      y: 24,
      fields: [],
      methods: [
        { visibility: '+', name: 'sizes', params: '', returns: 'Set<Size>', isAbstract: true },
        { visibility: '+', name: 'brew', params: 'size: Size', returns: 'String' },
      ],
    },
    {
      id: 'shop',
      name: 'ShopMachine',
      kind: 'class',
      x: 2,
      y: 46,
      fields: [],
      methods: [{ visibility: '+', name: 'sizes', params: '', returns: 'Set<Size>' }],
    },
    {
      id: 'compact',
      name: 'CompactMachine',
      kind: 'class',
      x: 34,
      y: 46,
      fields: [],
      methods: [{ visibility: '+', name: 'sizes', params: '', returns: 'Set<Size>' }],
    },
    {
      id: 'travel',
      name: 'TravelMachine',
      kind: 'class',
      x: 66,
      y: 46,
      fields: [],
      methods: [{ visibility: '+', name: 'sizes', params: '', returns: 'Set<Size>' }],
    },
  ],
  relations: [
    { id: 'r-station', from: 'station', to: 'coffee', kind: 'association', navigable: true, label: 'machine', toMultiplicity: '1' },
    { id: 'r-menu', from: 'menu', to: 'coffee', kind: 'association', navigable: true, label: 'machine', toMultiplicity: '1' },
    { id: 'r-shop', from: 'shop', to: 'coffee', kind: 'inheritance' },
    { id: 'r-compact', from: 'compact', to: 'coffee', kind: 'inheritance' },
    { id: 'r-travel', from: 'travel', to: 'coffee', kind: 'inheritance' },
  ],
  stages: [
    { caption: 'CoffeeMachine promises what every machine can keep: brew works for any size in sizes().', add: ['coffee', 'shop', 'compact', 'r-shop', 'r-compact'], focus: ['coffee'] },
    { caption: 'Callers know CoffeeMachine only: no instanceof, no list of subclasses.', add: ['station', 'menu', 'r-station', 'r-menu'], focus: ['station', 'menu'] },
    { caption: 'The travel machine states its one size. No caller changes.', add: ['travel', 'r-travel'], focus: ['travel'] },
  ],
};

const surpriseSequence: SequenceSpec = {
  participants: [
    { id: 'station', label: 'station: OrderStation' },
    { id: 'machine', label: 'machine: CompactMachine' },
  ],
  messages: [
    { from: 'station', to: 'machine', label: 'brew(MEDIUM)', kind: 'sync', caption: 'This is serve before anyone added the check. The station holds a CoffeeMachine and trusts its promise; a medium works fine.' },
    { from: 'machine', to: 'station', label: '"medium coffee"', kind: 'return', caption: 'So far the compact machine behaves like any other machine.' },
    { from: 'station', to: 'machine', label: 'brew(LARGE)', kind: 'sync', caption: 'Large is on the menu, and CoffeeMachine promised every size, so the station asks.' },
    {
      from: 'machine',
      to: 'station',
      label: 'IllegalArgumentException',
      kind: 'return',
      caption: 'The subtype demanded more than its parent: anything but large. The station gets an exception its parent type never mentioned, and the order fails.',
    },
  ],
};

const squarePreset: MethodDispatchPreset = {
  title: 'Which setter runs, and what does it change?',
  classes: [
    { name: 'Rectangle', methods: ['setWidth(int)', 'setHeight(int)', 'area()'] },
    { name: 'Square', parent: 'Rectangle', methods: ['setWidth(int)', 'setHeight(int)'] },
  ],
  steps: [
    {
      code: 'shape.setWidth(5)',
      variable: 'Rectangle shape = new Square(1)',
      staticType: 'Rectangle',
      runtimeType: 'Square',
      compileTime: 'setWidth(int)',
      runTime: 'Square',
      caption: "The caller sees a Rectangle. Square's override runs and, to stay square, sets the height to 5 as well.",
    },
    {
      code: 'shape.setHeight(2)',
      variable: 'Rectangle shape = new Square(1)',
      staticType: 'Rectangle',
      runtimeType: 'Square',
      compileTime: 'setHeight(int)',
      runTime: 'Square',
      caption: 'Now the height override runs and sets the width back to 2. The width the caller just set is gone.',
    },
    {
      code: 'shape.area()',
      variable: 'Rectangle shape = new Square(1)',
      staticType: 'Rectangle',
      runtimeType: 'Square',
      compileTime: 'area()',
      runTime: 'Rectangle',
      output: '4',
      caption: "area() is inherited, so Rectangle's code runs: 2 times 2 is 4. The caller set 5 by 2 and expected 10.",
    },
  ],
};

const substitutableTree: DecisionNode = {
  id: 'inputs',
  question: 'Does it accept every input the parent accepts?',
  options: [
    {
      label: 'No',
      next: { id: 'pre', recommendation: 'Stronger precondition', reason: "Callers only know the parent's rules. A subtype that refuses some inputs, like a compact machine refusing large, breaks them." },
    },
    {
      label: 'Yes',
      next: {
        id: 'results',
        question: 'Does it deliver everything the parent promises?',
        options: [
          {
            label: 'No',
            next: { id: 'post', recommendation: 'Weaker postcondition', reason: 'A subtype that returns less, such as null where the parent always returns a value, breaks code that relied on the promise.' },
          },
          {
            label: 'Yes',
            next: {
              id: 'errors',
              question: 'Does it throw only what the parent allows?',
              options: [
                {
                  label: 'No',
                  next: { id: 'surprise', recommendation: 'Surprise exception', reason: 'An exception the parent never mentioned, such as UnsupportedOperationException, is a broken promise in disguise.' },
                },
                {
                  label: 'Yes',
                  next: { id: 'ok', recommendation: 'Substitutable', reason: "It keeps the parent's promises, so any code written for the parent works with it." },
                },
              ],
            },
          },
        ],
      },
    },
  ],
};

const MACHINE_ORDER = [
  'Size.java',
  'CoffeeMachine.java',
  'ShopMachine.java',
  'CompactMachine.java',
  'TravelMachine.java',
  'OrderStation.java',
  'MenuBoard.java',
  'MachineTest.java',
  'TravelMachineTest.java',
  'Main.java',
];

const before = unitFiles(`${U}/before`, { order: MACHINE_ORDER });
const beforeChanged = unitFiles(`${U}/before-changed`, { order: MACHINE_ORDER });
const after = unitFiles(`${U}/after`, { order: MACHINE_ORDER });
const afterChanged = unitFiles(`${U}/after-changed`, { order: MACHINE_ORDER });

export const lspLesson: StandardLesson = {
  id: 'lsp',
  module: 'm3',
  order: 3,
  number: '3.3',
  title: 'Liskov Substitution Principle',
  idea: 'A subtype must keep every promise its parent makes, so code written for the parent works with any subtype, no questions asked.',
  minutes: 13,
  prerequisites: ['inheritance-polymorphism', 'abstract-vs-interface', 'ocp'],
  outcomes: [
    'Spot broken promises in a subtype: stronger preconditions, weaker results and surprise exceptions.',
    'Fix a hierarchy by making the parent promise only what every subtype can keep, instead of patching callers with instanceof.',
    'Explain the rectangle and square problem in an interview, and why "is a" in English is not enough.',
  ],
  analogy: {
    title: 'A toy duck that needs batteries',
    body: "Your recipe for a pond says: add ducks, and they will swim. A toy duck looks like a duck and quacks like a duck, but it only swims when someone has put batteries in it. Drop it in, and your pond needs a new rule: check for batteries first.\n\nThe toy isn't a drop-in duck, because it needs something real ducks don't. A subtype that asks for more than its parent, or delivers less, is that toy.",
  },
  pain: {
    story:
      "Daily Grind's pop-up stand got a compact espresso machine, and a developer wrote `CompactMachine extends CoffeeMachine`. A large cup doesn't fit under its spout, so its `brew` throws for large. The first time a large order crashed the stand, the team patched `OrderStation` and `MenuBoard` with `instanceof` checks, and now everything works.",
    code: unitFiles(`${U}/pain`, { order: MACHINE_ORDER }),
    changeRequest: '"The bike cart is getting a travel machine. Only a small cup fits."',
    hurts: [
      '`CoffeeMachine` promises that `brew` works for every size; `CompactMachine` breaks that promise. Run the code: any caller without the check gets an exception.',
      'Every caller has to know which subclass it holds, so a travel machine means another round of `instanceof` checks in `OrderStation` and `MenuBoard`.',
      'Miss one check, and the bike cart crashes in the middle of an order.',
    ],
  },
  steps: [
    {
      title: 'A subtype is a promise',
      md: 'Code written against `CoffeeMachine` trusts its promise: `brew` works for every size on the menu. `CompactMachine` breaks that promise for large cups, so `OrderStation` had to learn about it; find the `instanceof` check. When callers must check which subtype they hold, the subtype is not really substitutable.',
      diagram: {
        kind: 'umlCode',
        diagram: brokenDiagram,
        files: unitFiles(`${U}/pain`, { only: ['OrderStation.java', 'CoffeeMachine.java', 'CompactMachine.java'] }),
        caption: 'OrderStation holds a CoffeeMachine, yet it has to know about one particular subclass.',
        title: 'OrderStation, CoffeeMachine and CompactMachine',
      },
    },
    {
      title: 'Stronger preconditions break callers',
      md: "A method's [[precondition]] is what callers must make true before calling it. `CoffeeMachine.brew` asks only for a size from the menu, and `CompactMachine` demands more: anything but large. A subtype may ask for less than its parent, never more, because callers only know the parent's rules. Step through an order that works on every other machine.",
      diagram: { kind: 'sequence', spec: surpriseSequence, caption: 'The medium works, the large throws: an exception CoffeeMachine never mentioned.', title: 'Sequence of an order that trusts CoffeeMachine' },
      callout: {
        tone: 'intuition',
        md: 'The mirror rule covers results. A [[postcondition]] is what a method promises after a valid call, and a subtype may promise more, never less. Returning null where the parent always returns a coffee breaks callers just as surely.',
      },
    },
    {
      title: 'The classic: rectangle and square',
      md: "Geometry says a square is a rectangle, so `Square extends Rectangle` feels right. But `Rectangle` promises that `setWidth` leaves the height alone, and a square must keep its sides equal. Code written for rectangles sets a width of 5 and a height of 2, then gets an area of 4. A subtype must keep the parent's behavior, not just its method names.",
      diagram: { kind: 'visualizer', id: 'method-dispatch', preset: squarePreset, caption: 'Same calls a rectangle would get; the square answers by its own rules.' },
    },
    {
      title: 'Check a subtype against its parent',
      md: "The [[Liskov Substitution Principle]] says objects of a [[subtype]] must work anywhere the parent type is expected. Barbara Liskov stated it in 1987: a subtype keeps every promise of its parent's [[contract]]. In practice that means three checks: accept at least what the parent accepts, deliver at least what it promises, and throw nothing new. Run any subclass through the flowchart.",
      diagram: { kind: 'decision', title: 'Is this subtype substitutable?', tree: substitutableTree, caption: 'Try it on CompactMachine, then on Square, then on a subclass from your own code.' },
      callout: {
        tone: 'intuition',
        md: 'This is the L in [[SOLID]]. Breaking it also breaks the Open/Closed Principle: once callers check for subclasses, every new subclass edits them.',
      },
    },
    {
      title: 'Fix the promise, not the callers',
      md: 'Remove the lie instead of patching every caller. `CoffeeMachine` now promises something every machine can keep: `brew` works for any size in `sizes()`. Each machine states its sizes, the check in `brew` lives once in the parent and is `final`, and callers ask `sizes()` instead of checking classes. The travel machine becomes one more subclass, and no caller changes.',
      diagram: { kind: 'uml', diagram: honestDiagram, caption: 'Callers know CoffeeMachine only. Every machine keeps the same promise.', title: 'CoffeeMachine with an honest promise' },
    },
  ],
  example: {
    intro: 'Seven files: the menu sizes, an abstract `CoffeeMachine` with an honest promise, two machines that keep it, the two callers, and a driver. Turn on line notes for the reasoning behind each line.',
    files: unitFiles(`${U}/example`, { order: MACHINE_ORDER }),
    mainClass: 'dailygrind.machines.Main',
    lineNotes: {
      'dailygrind/machines/CoffeeMachine.java:9': 'The new promise: each machine says which sizes it makes. Every machine can keep this one.',
      'dailygrind/machines/CoffeeMachine.java:12': 'final: no subclass can override brew to add a condition of its own, so the promise cannot be quietly broken.',
      'dailygrind/machines/CoffeeMachine.java:13': 'The precondition, stated once for every machine: the size must be one this machine makes.',
      'dailygrind/machines/CompactMachine.java:10': 'The compact machine is honest about its limits instead of throwing a surprise.',
      'dailygrind/machines/OrderStation.java:15': 'The station asks the machine, not its class. A machine added next year works here unchanged.',
      'dailygrind/machines/MenuBoard.java:15': 'The menu shows whatever the machine says it can make. No instanceof, no list of subclasses.',
      'dailygrind/machines/Main.java:8': 'Two different machines behind one type. The loop treats them exactly the same.',
      'dailygrind/machines/Main.java:12': 'A large order works at the shop and is politely turned away at the pop-up stand, with no exception.',
    },
    output: unitOutput(`${U}/example`),
  },
  beforeAfter: {
    intro: 'Here is the machine code both ways: a `CompactMachine` that throws, with callers that check for it, and machines that state their sizes, with callers that ask. Then add the bike cart’s travel machine to each.',
    changeRequest: '"The bike cart is getting a travel machine. Only a small cup fits."',
    before,
    beforeChanged,
    after,
    afterChanged,
    filesTouched: { before: countTouched(before, beforeChanged), after: countTouched(after, afterChanged) },
    summary:
      'Before, the travel machine is a new subclass that throws, so `OrderStation`, `MenuBoard` and the test all grow another check. After, it is a new subclass that states its one size, with its own test; no existing file is edited, because no caller knows which machine it holds.',
  },
  exerciseId: 'lsp-flightless-birds',
  visualizerIds: ['method-dispatch'],
  tryIt:
    "The garden café's aviary has a `Bird` class with `fly()`, and `Penguin.fly()` throws, so the keeper's morning round crashes at the penguin. Take flying out of `Bird`, give birds that really fly a `Flyer` interface, and give every bird an `exercise()` it can keep. Design checks confirm that `Bird` no longer promises flight and that no bird refuses a method.",
  whenToUse: {
    useWhen: [
      'You are about to write `extends` or `implements`: check every inherited promise first.',
      'A subclass would throw, ignore a call, or demand extra conditions.',
      'Callers have started checking which subclass they hold.',
    ],
    avoidWhen: [
      'Avoid inheritance when a subclass would keep only part of the parent’s behavior; use composition or a smaller interface.',
      'Avoid capability flags such as `canFly()` on the parent; they push type checks back into every caller.',
      'Avoid a hierarchy for types that merely share some fields; share a helper or a value instead.',
    ],
    costs: [
      'More types, such as a `Bird` class plus a `Flyer` interface.',
      'Contracts must be written down, in Javadoc and tests, so subclasses know what to keep.',
      'Sometimes an attractive is-a relationship, like square and rectangle, has to go.',
    ],
    alternatives: [
      'Composition: hold a collaborator instead of extending it (lesson 3.7).',
      'Split an interface by role, so each class implements only what it can do (lesson 3.4).',
      'Immutable values, which remove setter promises like the rectangle’s.',
    ],
  },
  inTheJdk: [
    {
      api: '`List.of(...).add(...)`',
      explanation:
        'In the Java Development Kit (JDK), `List.of` returns an unmodifiable list whose `add` throws `UnsupportedOperationException`. The `List` documentation marks `add` as an optional operation, so the exception is part of the contract. It is a known compromise, and a reminder to read the parent’s contract before trusting a subtype.',
    },
    {
      api: '`java.sql.Timestamp extends java.util.Date`',
      explanation: 'The `Timestamp` documentation itself advises against treating a `Timestamp` as a `Date`, because its `equals` and `hashCode` behave differently. It calls the relationship implementation inheritance, not type inheritance.',
    },
    {
      api: '`java.util.Properties extends Hashtable<Object, Object>`',
      explanation: '`Properties` should hold only strings, but it inherits `put`, which accepts any object. Its documentation strongly discourages `put` and `putAll` for exactly that reason.',
    },
  ],
  interview: {
    whenToMention:
      'Whenever you draw an inheritance arrow, and whenever a subclass in your design would throw, ignore a call or demand extra conditions. Saying "a penguin can\'t keep Bird\'s promise to fly, so flying gets its own interface" shows you think about behavior, not just is-a sentences.',
    sayItLikeThis: [
      "If `CompactMachine` throws for large cups, it isn't a drop-in `CoffeeMachine`. I'll make the sizes part of the parent's promise instead.",
      "Callers shouldn't need `instanceof` to use a subtype safely. If they do, the hierarchy is promising something it can't keep.",
      "A square isn't a substitutable rectangle when rectangles have independent setters, so I'd make them separate immutable shapes.",
    ],
    followUps: [
      {
        q: 'Is throwing UnsupportedOperationException ever acceptable?',
        a: 'Only when the parent’s contract says the operation is optional, as `List.add` does, so callers know to expect it. Even then it is a compromise; when you design the types yourself, prefer smaller interfaces so no class has to refuse a method.',
      },
      {
        q: 'How would you fix the rectangle and square problem?',
        a: 'Drop the setters and make shapes immutable, so a square never has to break a promise about independent sides. Or do not relate them by inheritance at all: both can implement a `Shape` interface with `area()`.',
      },
      {
        q: 'How does this relate to the Open/Closed Principle?',
        a: 'Open/closed designs rely on substitution: the till calls any `PaymentMethod` without checking its class. A subtype that breaks the promise forces callers to add type checks, and every new subtype then edits them, which is exactly what open/closed was meant to prevent.',
      },
    ],
    redFlags: [
      'A subclass that overrides a method only to throw or do nothing.',
      '`instanceof` checks on subclasses in code that should only know the parent.',
      'Justifying inheritance with an is-a sentence alone, such as "a square is a rectangle".',
      'A subclass that checks its inputs more strictly than the parent ever did.',
    ],
  },
  mistakes: [
    'Treating "is a" in English as proof of a subtype. A square is a rectangle in geometry, not when rectangles can change their width alone.',
    'Patching callers with `instanceof` checks instead of fixing the hierarchy.',
    'Overriding a method to throw `UnsupportedOperationException`, so the subtype refuses part of its parent’s job.',
    'Adding a check to an override that the parent never made, such as refusing large cups.',
    'Returning less than the parent promised, such as null where the parent never returns null.',
  ],
  quiz: [
    {
      kind: 'predictOutput',
      id: 'lsp-q1',
      prompt: '`doubleWidth` was written for rectangles: doubling the width should double the area. What does this print?',
      snippetId: 'lsp-double-width',
      distractors: ['12\n18', '6\n9', '24\n36'],
      distractorWhy: [
        '18 is what the caller expected for the square. But Square.setWidth sets the height too, so the 3 by 3 square becomes 6 by 6.',
        'Both calls change the width before printing, so neither area stays the same.',
        'The rectangle only changes its width: 4 by 3 is 12. Only the square drags its height along.',
      ],
      why: 'The rectangle doubles from 6 to 12, as promised. The square, keeping its own rule, quadruples to 36: a subtype that breaks the promise setWidth makes.',
    },
    {
      kind: 'single',
      id: 'lsp-q2',
      prompt: '`CoffeeMachine.brew(Size size)` promises a coffee of the requested size, for every size. Which override keeps that promise?',
      options: [
        { text: 'An override that brews every size, and also logs each cup', correct: true, why: 'Extra behavior is fine. It still accepts every size and returns the coffee asked for.' },
        { text: 'An override that throws for `LARGE`', correct: false, why: 'A stronger precondition: callers who pass a size from the menu get a surprise exception.' },
        { text: 'An override that returns null for `LARGE`', correct: false, why: 'A weaker postcondition: callers expect a coffee and get nothing.' },
        { text: 'An override that brews a small coffee, whatever size is asked for', correct: false, why: 'It accepts every input but breaks the promise about the result: a large order must get a large coffee.' },
      ],
    },
    {
      kind: 'multi',
      id: 'lsp-q3',
      prompt: 'Which of these break the Liskov Substitution Principle?',
      options: [
        { text: 'An override throws an exception the parent never mentions', correct: true, why: 'Callers written for the parent have no reason to expect it, so it is a surprise exception.' },
        { text: 'An override rejects inputs the parent accepts', correct: true, why: 'A stronger precondition breaks every caller that relies on the parent’s rules.' },
        { text: 'An override returns null where the parent promises a value', correct: true, why: 'A weaker postcondition: the caller gets less than it was promised.' },
        { text: 'An override accepts more inputs than the parent', correct: false, why: 'Asking for less is always safe: every caller of the parent still works.' },
        { text: 'A subclass adds a new method the parent does not have', correct: false, why: 'New methods are fine. Code that only knows the parent never calls them.' },
      ],
    },
    {
      kind: 'spotLines',
      id: 'lsp-q4',
      prompt: 'Click the line where `OrderStation` has to know which subclass of `CoffeeMachine` it holds.',
      file: unitFile(`${U}/pain`, 'OrderStation.java'),
      answerLines: [15],
      why: {
        15: 'The instanceof check exists only because CompactMachine breaks the parent’s promise. Every new machine with limits would add another one.',
      },
    },
    {
      kind: 'single',
      id: 'lsp-q5',
      prompt: 'Which fix for `CompactMachine` keeps callers free of type checks?',
      options: [
        {
          text: 'Make the sizes part of the parent’s promise: each machine lists its `sizes()`, and `brew` works for any of them',
          correct: true,
          why: 'Every machine can keep that promise, so callers ask `sizes()` and never need to know the class.',
        },
        { text: 'Catch `IllegalArgumentException` around every `brew` call', correct: false, why: 'That spreads the problem to every caller, and each one must decide what to do with a failed order.' },
        { text: 'Have `CompactMachine` brew a small coffee when asked for a large one', correct: false, why: 'The customer paid for a large. Changing the result quietly still breaks the promise.' },
        { text: 'Add `instanceof` checks wherever a machine is used', correct: false, why: 'That is the patch the pain code already has, and it grows with every new machine.' },
      ],
    },
  ],
  takeaways: [
    'A subtype must keep every promise its parent makes: accept what the parent accepts, deliver what it delivers, throw nothing new.',
    'If callers need instanceof to use a subtype safely, the hierarchy is broken; fix the parent’s promise, not the callers.',
    '"Is a" in English is not enough: a square is a rectangle in geometry, but not when rectangles can change their width alone.',
  ],
  deeper: [
    {
      title: 'the rules, precisely',
      blocks: [
        {
          kind: 'prose',
          md: 'Barbara Liskov and Jeannette Wing wrote the rules down in 1994. A subtype may weaken preconditions and strengthen postconditions, never the reverse; it must keep the parent’s [[invariant|invariants]]; and it must not allow state changes the parent rules out, which they called the history rule. Java’s compiler checks only signatures, so the behavior is up to you, your Javadoc and your tests.',
        },
      ],
    },
    {
      title: 'what Java already enforces',
      blocks: [
        {
          kind: 'prose',
          md: 'Some of the rules are built into Java. An override cannot reduce visibility, cannot declare broader checked exceptions, and may return a narrower type, called a covariant return. Unchecked exceptions are not checked at all, which is why a surprise `UnsupportedOperationException` compiles without complaint.',
        },
      ],
    },
    {
      title: 'thread safety',
      blocks: [
        {
          kind: 'prose',
          md: 'Substitution includes promises about threads. If a parent documents that it is safe to share between threads, a subclass that adds unguarded mutable state breaks that promise, even though every method signature still matches.',
        },
      ],
    },
    {
      title: 'modern Java: sealed hierarchies',
      blocks: [
        {
          kind: 'prose',
          md: 'Java 17’s sealed classes let the parent list every permitted subtype, such as `sealed abstract class CoffeeMachine permits ShopMachine, CompactMachine, TravelMachine`. That does not make a subtype keep its promises, but it limits who can write one, so every subtype can be reviewed. The classic form is a parent whose constructors are package-private, so only classes in the same package can extend it.',
        },
      ],
    },
  ],
  flashcards: [
    { front: 'State the Liskov Substitution Principle.', back: 'Objects of a subtype must work anywhere the parent type is expected, keeping every promise of its contract.' },
    { front: 'Can a subtype strengthen a precondition?', back: 'No. It may accept more than its parent, never less.' },
    { front: 'Can a subtype weaken a postcondition?', back: 'No. It must deliver at least what the parent promises.' },
    { front: 'Why is Square extends Rectangle a classic violation?', back: 'Rectangle promises that setWidth leaves the height alone; a square cannot keep that promise.' },
    { front: 'What is a refused bequest?', back: 'A subclass that refuses part of what it inherits, by throwing or by doing nothing.' },
    { front: 'What signals a substitution problem in calling code?', back: 'instanceof checks on subclasses in code that should only know the parent.' },
  ],
  glossaryTerms: [
    'liskov-substitution-principle',
    'subtype',
    'precondition',
    'postcondition',
    'contract',
    'refused-bequest',
    'unsupported-operation-exception',
    'inheritance',
    'override',
    'subclass',
    'superclass',
    'invariant',
    'is-a-has-a',
    'solid',
  ],
  related: ['inheritance-polymorphism', 'ocp', 'isp', 'composition-over-inheritance', 'design-by-contract', 'abstract-vs-interface'],
};

export default lspLesson;
