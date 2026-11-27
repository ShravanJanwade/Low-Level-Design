import type { DecisionNode, SequenceSpec, StandardLesson, UmlDiagram } from '../types';
import { countTouched, unitFiles, unitOutput } from '../java';

const U = 'lessons/lesson-1-7-abstract-vs-interface';

const equipmentDiagram: UmlDiagram = {
  classes: [
    {
      id: 'machine',
      name: 'Machine',
      kind: 'abstract',
      x: 2,
      y: 1,
      fields: [
        { visibility: '-', name: 'name', type: 'String', isFinal: true },
        { visibility: '-', name: 'cupsBrewed', type: 'int' },
      ],
      methods: [
        { visibility: '#', name: 'Machine', params: 'name: String', returns: '' },
        { visibility: '+', name: 'name', params: '', returns: 'String' },
        { visibility: '+', name: 'brew', params: 'drink: String', returns: 'String' },
        { visibility: '+', name: 'cupsBrewed', params: '', returns: 'int' },
        { visibility: '#', name: 'extract', params: 'drink: String', returns: 'String', isAbstract: true },
      ],
    },
    {
      id: 'espresso',
      name: 'EspressoMachine',
      kind: 'class',
      x: 2,
      y: 32,
      fields: [],
      methods: [
        { visibility: '+', name: 'EspressoMachine', params: '', returns: '' },
        { visibility: '#', name: 'extract', params: 'drink: String', returns: 'String' },
        { visibility: '+', name: 'cleaningSteps', params: '', returns: 'String' },
      ],
    },
    {
      id: 'cleanable',
      name: 'Cleanable',
      kind: 'interface',
      x: 46,
      y: 5,
      fields: [],
      methods: [
        { visibility: '+', name: 'name', params: '', returns: 'String', isAbstract: true },
        { visibility: '+', name: 'cleaningSteps', params: '', returns: 'String', isAbstract: true },
        { visibility: '+', name: 'checklistLine', params: '', returns: 'String' },
        { visibility: '+', name: 'of', params: 'name: String, steps: String', returns: 'Cleanable', isStatic: true },
      ],
    },
    {
      id: 'jug',
      name: 'MilkJug',
      kind: 'class',
      x: 56,
      y: 32,
      fields: [],
      methods: [
        { visibility: '+', name: 'name', params: '', returns: 'String' },
        { visibility: '+', name: 'cleaningSteps', params: '', returns: 'String' },
      ],
    },
  ],
  relations: [
    { id: 'espresso-extends', from: 'espresso', to: 'machine', kind: 'inheritance' },
    { id: 'espresso-cleanable', from: 'espresso', to: 'cleanable', kind: 'realization' },
    { id: 'jug-cleanable', from: 'jug', to: 'cleanable', kind: 'realization' },
  ],
  stages: [
    {
      caption: 'Machine is abstract: it holds fields and a constructor, fixes the steps in brew(), and leaves extract() abstract.',
      add: ['machine', 'espresso', 'espresso-extends'],
      focus: ['machine'],
    },
    {
      caption: 'Cleanable is an interface. EspressoMachine extends Machine and implements Cleanable; MilkJug implements Cleanable alone.',
      add: ['cleanable', 'jug', 'espresso-cleanable', 'jug-cleanable'],
      focus: ['cleanable', 'espresso-cleanable', 'jug-cleanable'],
    },
  ],
};

export const defaultMethodSequence: SequenceSpec = {
  participants: [
    { id: 'main', label: 'main: Main' },
    { id: 'jug', label: 'jug: MilkJug' },
  ],
  messages: [
    {
      from: 'main',
      to: 'jug',
      label: 'checklistLine()',
      kind: 'sync',
      caption: 'Main calls checklistLine() on the jug. MilkJug never wrote that method, so the default body from Cleanable runs on the jug object.',
    },
    { from: 'jug', to: 'jug', label: 'name()', kind: 'sync', caption: "The default calls name(), which is dispatched to MilkJug's own version." },
    { from: 'jug', to: 'jug', label: 'cleaningSteps()', kind: 'sync', caption: "Then it calls cleaningSteps(), again MilkJug's version." },
    {
      from: 'jug',
      to: 'main',
      label: '"Milk jug: rinse, then sanitize"',
      kind: 'return',
      caption: 'The default joins the two answers into one line. Every Cleanable, from the espresso machine to the counter, gets this line for free.',
    },
  ],
};

/** The "Abstract class or interface?" flowchart from spec section 10. */
export const abstractOrInterfaceTree: DecisionNode = {
  id: 'role',
  question: 'Could unrelated classes need this type, including classes that already extend something else?',
  options: [
    {
      label: 'Yes, it is a role, like "can be cleaned"',
      next: {
        id: 'interface-role',
        recommendation: 'An interface',
        reason: 'Any class can implement it, whatever it extends. Add default methods for shared behavior that needs no fields.',
      },
    },
    {
      label: 'No, it is one family of close relatives',
      next: {
        id: 'shared',
        question: 'Do the classes share fields, a constructor or a fixed sequence of steps?',
        options: [
          {
            label: 'Yes, they share code',
            next: {
              id: 'swap',
              question: 'Must callers also accept other implementations, such as a test fake?',
              options: [
                {
                  label: 'Yes, callers need flexibility',
                  next: {
                    id: 'both',
                    recommendation: 'Both: an interface, plus an abstract class that implements it',
                    reason: 'Callers depend on the interface. The abstract class holds the shared fields and steps, the way AbstractList helps implement List.',
                  },
                },
                {
                  label: 'No, the family is all there is',
                  next: {
                    id: 'abstract',
                    recommendation: 'An abstract class',
                    reason: 'It holds the shared fields, the constructor and the fixed steps, and leaves only the step that varies abstract.',
                  },
                },
              ],
            },
          },
          {
            label: 'No, only method signatures',
            next: {
              id: 'interface-signatures',
              recommendation: 'An interface',
              reason: 'With nothing to share, an abstract class would only use up the one superclass slot every class gets.',
            },
          },
        ],
      },
    },
  ],
};

const EQUIPMENT_ORDER = ['Cleanable.java', 'Machine.java', 'EspressoMachine.java', 'PourOverStation.java', 'MilkJug.java', 'Main.java'];

const before = unitFiles(`${U}/before`, { order: EQUIPMENT_ORDER });
const beforeChanged = unitFiles(`${U}/before-changed`, { order: EQUIPMENT_ORDER });
const after = unitFiles(`${U}/after`, { order: EQUIPMENT_ORDER });
const afterChanged = unitFiles(`${U}/after-changed`, { order: EQUIPMENT_ORDER });

export const abstractVsInterfaceLesson: StandardLesson = {
  id: 'abstract-vs-interface',
  module: 'm1',
  order: 7,
  number: '1.7',
  title: 'Abstract classes vs. interfaces',
  idea: 'An abstract class is a half-built class that a family of subclasses finishes; an interface is a promise any class can make; use the first to share code and the second to name a role.',
  minutes: 14,
  prerequisites: ['inheritance-polymorphism'],
  outcomes: [
    'Explain what an abstract class can hold that an interface cannot, and the other way round.',
    'Use default and static interface methods, and implement several interfaces in one class.',
    'Choose between an abstract class, an interface or both, and say why.',
  ],
  analogy: {
    title: 'A house template and a building code',
    body: 'A builder sells a half-built house template: the walls, plumbing and wiring are done, and you finish the kitchen your way. A building code is different: it builds nothing, but every house in town must follow it, whoever builds it and whatever it looks like. An abstract class is the template, shared work with a gap left open. An interface is the code: rules that any class can promise to meet.',
  },
  pain: {
    story:
      "Daily Grind's closing checklist lists everything that must be cleaned each night. A developer made `Cleanable` an abstract class, so the milk jug extends it, while the machines already extend `Machine` for their brewing code.",
    code: unitFiles(`${U}/pain`, { order: EQUIPMENT_ORDER }),
    changeRequest: '"Health inspection: the espresso machine must be cleaned every night, so put it on the closing checklist."',
    hurts: [
      '`EspressoMachine` already extends `Machine`, and a Java class can extend only one class: `class EspressoMachine extends Machine, Cleanable` does not compile.',
      'Every workaround hurts: make every `Machine` extend `Cleanable`, even machines nobody cleans, or write a wrapper class for each machine just to put it on a list.',
      '`Cleanable` used up the only superclass slot to say something simple, "I can be cleaned". That is a promise, not a family.',
    ],
  },
  steps: [
    {
      title: 'An abstract class is a half-built house',
      md: 'An [[abstract-class|abstract class]] is a class you cannot create with `new`. It can hold fields, a constructor and finished methods, and leave some [[abstract-method|abstract methods]] for its subclasses to write. `Machine` keeps the name and the cup counter, fixes the steps in a final `brew()`, and leaves `extract()` abstract, the way a house template leaves the kitchen to you. A fixed sequence with a gap to fill is the [[template-method|Template Method pattern]].',
      diagram: { kind: 'uml', diagram: equipmentDiagram, stage: 0, caption: 'Machine is abstract; EspressoMachine fills in the missing step.', title: 'The abstract Machine class' },
    },
    {
      title: 'An interface is a building code',
      md: 'An [[interface]] lists methods that a class promises to provide, and it holds no instance fields. Any class can implement it, whatever it extends, and a class can implement several at once: [[multiple-inheritance|multiple inheritance of type]]. So `EspressoMachine extends Machine implements Cleanable` compiles, and `MilkJug`, which is not a machine at all, implements `Cleanable` too. In the Unified Modeling Language (UML), each dashed arrow with a hollow triangle is a [[realization]].',
      diagram: { kind: 'uml', diagram: equipmentDiagram, stage: 1, caption: 'One superclass, any number of interfaces.', title: 'Machine, Cleanable and their classes' },
    },
    {
      title: 'Default and static methods',
      md: "Since Java 8, an interface can carry code. A [[default-method|default method]] such as `checklistLine()` has a body that every implementation inherits, built only from the interface's own abstract methods. A static method such as `Cleanable.of(...)` belongs to the interface itself, often as a small [[factory]]. If a class inherits the same default from two interfaces it must override it, and a method from a superclass always beats an interface default.",
      diagram: { kind: 'sequence', spec: defaultMethodSequence, caption: 'A default method running on a MilkJug.', title: 'Sequence of a default method call' },
    },
    {
      title: 'How to choose',
      md: 'Two questions settle most cases. Is the type a role that unrelated classes might play, or a family of close relatives that share code? Roles become interfaces, and shared fields and fixed steps belong in an abstract class. When callers need the flexibility of an interface and the implementations need shared code, use both.',
      diagram: { kind: 'decision', title: 'Abstract class or interface?', tree: abstractOrInterfaceTree, caption: 'Answer each question; the path ends in a recommendation and the reason for it.' },
    },
  ],
  example: {
    intro:
      'Five files: an interface with a default and a static method, an abstract class with a fixed `brew()` sequence, a class that uses both, a class that only implements the interface, and a driver. Turn on line notes for the reasoning behind each line.',
    files: unitFiles(`${U}/example`, { order: EQUIPMENT_ORDER }),
    mainClass: 'dailygrind.equipment.Main',
    lineNotes: {
      'dailygrind/equipment/Cleanable.java:4': 'An interface: a promise with no fields. Any class can make it, whatever it already extends.',
      'dailygrind/equipment/Cleanable.java:5': 'An interface method without a body is public and abstract, so every implementation must write it.',
      'dailygrind/equipment/Cleanable.java:10': "A default method. It is built only from the interface's abstract methods, so it works for every implementation.",
      'dailygrind/equipment/Cleanable.java:15': 'A static method belongs to the interface itself, like List.of. Callers write Cleanable.of(...).',
      'dailygrind/equipment/Cleanable.java:16': 'An anonymous class: a one-off implementation with no name, for things like the counter.',
      'dailygrind/equipment/Machine.java:6': 'abstract: new Machine(...) does not compile. Only complete subclasses can be created.',
      'dailygrind/equipment/Machine.java:8': 'Shared mutable state. An interface cannot hold this field; an abstract class can.',
      'dailygrind/equipment/Machine.java:10': 'A protected constructor: only subclasses call it, through super(...).',
      'dailygrind/equipment/Machine.java:18': 'final: the sequence is fixed. Subclasses fill in extract() but cannot reorder the steps.',
      'dailygrind/equipment/Machine.java:27': 'The one step each machine must write. A subclass that forgets it does not compile.',
      'dailygrind/equipment/EspressoMachine.java:4': "One superclass and an interface. Machine's public name() also fulfills Cleanable's name().",
      'dailygrind/equipment/EspressoMachine.java:10': 'Fills in the abstract step from Machine.',
      'dailygrind/equipment/EspressoMachine.java:15': 'Keeps the promise made by implementing Cleanable.',
      'dailygrind/equipment/MilkJug.java:4': 'Not a machine, so it extends nothing and implements Cleanable alone.',
      'dailygrind/equipment/Main.java:11': 'One list, three unrelated classes. All the list needs is the Cleanable promise.',
      'dailygrind/equipment/Main.java:14': 'checklistLine() is the default method; none of the three classes wrote it.',
    },
    output: unitOutput(`${U}/example`),
    notes: [
      {
        tone: 'javaNote',
        md: '`Cleanable.of` returns an [[anonymous-class|anonymous class]]: a one-off implementation written inline, without a name. When an interface has exactly one abstract method, a lambda can replace it, as [lesson 1.12](/learn/m1/lambdas-streams) shows.',
      },
    ],
  },
  beforeAfter: {
    intro:
      'The opposite mistake happens too: making `Machine` an interface when the machines share real code. Each machine then keeps its own copy of the cup counter and the heat-water step. It works, and the tests pass, but every shared rule now lives in every machine.',
    changeRequest: '"Every machine must refuse to brew after 200 cups in a day."',
    before,
    beforeChanged,
    after,
    afterChanged,
    filesTouched: { before: countTouched(before, beforeChanged), after: countTouched(after, afterChanged) },
    summary:
      'Before, each machine has its own copy of the brewing steps, so the limit edits `EspressoMachine`, `PourOverStation` and the test. After, the steps live once in the abstract `Machine`, so the change edits that class and its test, and every machine gets the limit.',
  },
  exerciseId: 'abstract-vs-interface-notifier',
  visualizerIds: [],
  tryIt:
    'Daily Grind tells customers their drink is ready by email, and now some want a text message instead. Model `Notifier` as an interface with email and text-message implementations, so the order code never needs to know which one it holds. Check your choice against the flowchart in step 4 first.',
  whenToUse: {
    useWhen: [
      'Use an interface for a role that unrelated classes play, such as `Cleanable`, `Notifier` or `Comparable`.',
      'Use an abstract class when closely related classes share fields, a constructor or a fixed sequence of steps, as the machines share `brew()`.',
      'Use both when callers should depend on a small interface while implementations reuse an abstract base, like `List` and `AbstractList`.',
    ],
    avoidWhen: [
      'Avoid an abstract class for a simple capability: it takes the only superclass slot from every class that needs the capability.',
      'Avoid an interface when every implementation would copy the same fields and logic; that code belongs in an abstract class.',
      'Avoid default methods that need state. An interface holds no fields, so a default can only combine its other methods.',
    ],
    costs: [
      'An abstract class ties its subclasses to its fields and constructor, and a class gets only one superclass.',
      'Adding an abstract method to an interface that others implement breaks every one of them; a default method does not, but can clash with methods they already have.',
      'An interface plus an abstract class means one more file to read and name.',
    ],
    alternatives: [
      'Composition: hold a helper object and delegate to it, instead of inheriting shared code ([lesson 3.7](/learn/m3/composition-over-inheritance)).',
      'A functional interface and a lambda, when the role has exactly one method ([lesson 1.12](/learn/m1/lambdas-streams)).',
      'A sealed interface, when the set of implementations is closed and known ([lesson 1.13](/learn/m1/sealed-pattern-matching)).',
    ],
    comparison: {
      caption: 'What each one can hold, side by side.',
      columns: ['Feature', 'Abstract class', 'Interface'],
      rows: [
        ['Instance fields', 'Yes, of any kind', 'No; only public static final constants'],
        ['Constructors', 'Yes, called through super(...)', 'No'],
        ['Methods with bodies', 'Yes', 'Default and static methods (Java 8), private methods (Java 9)'],
        ['Abstract methods', 'Yes, marked abstract', 'Yes: every method without a body'],
        ['How many a class can have', 'One superclass', 'As many as it likes'],
        ['Visibility of members', 'Any access modifier', 'Public, except private helper methods'],
      ],
    },
  },
  inTheJdk: [
    {
      api: '`List` and `AbstractList`',
      explanation: '`List` is the interface every caller uses. `AbstractList` is an abstract class that implements most of it on top of `get` and `size`, so a new read-only list writes two methods instead of dozens.',
    },
    {
      api: '`Comparable` and `Comparator`',
      explanation: '`String`, `Integer` and `LocalDate` all implement `Comparable`, though they share no parent besides `Object`. `Comparator` adds static methods such as `Comparator.comparing` and default methods such as `reversed` and `thenComparing`.',
    },
    {
      api: '`Collection.removeIf` and `Iterable.forEach`',
      explanation: 'Default methods added in Java 8. Every collection, including ones written years earlier, gained them without changing a line.',
    },
    {
      api: '`InputStream`',
      explanation: 'An abstract class: it holds shared code such as `read(byte[])` and `skip`, all built on the one abstract method, `read()`, that each stream must write.',
    },
  ],
  interview: {
    whenToMention:
      'Whenever your design has a variation point: payment methods, notification channels, fee rules or storage. Name the interface first, then say whether the implementations share enough code to justify an abstract base class.',
    sayItLikeThis: [
      "`Notifier` is a role, so it's an interface. `EmailNotifier` and `SmsNotifier` implement it, and `OrderService` depends only on `Notifier`.",
      'The machines share a counter and a fixed brewing sequence, so that part goes in an abstract class with a final `brew()` method.',
      "If callers need flexibility and the implementations need shared code, I'll use both: an interface, plus an abstract class that implements it.",
    ],
    followUps: [
      {
        q: 'Interfaces have had default methods since Java 8. Why still use abstract classes?',
        a: 'Interfaces still cannot hold instance fields or constructors. When the implementations share state, such as a counter or a name set at construction, that state needs an abstract class.',
      },
      {
        q: 'What happens if a class inherits the same default method from two interfaces?',
        a: 'It does not compile until the class overrides the method. Inside the override it can call one version with `Cleanable.super.status()`, or combine both. A method inherited from a superclass always wins over an interface default.',
      },
      {
        q: 'Why can an abstract class have a constructor if nobody can create it?',
        a: 'Subclass constructors call it through `super(...)`. It sets up the shared fields and checks their values once, for every subclass.',
      },
    ],
    redFlags: [
      'An abstract class with no fields and only abstract methods: an interface in the wrong clothes.',
      'An interface whose implementations all copy the same fields and logic.',
      'Default methods that fake state, for example with a static map keyed by `this`.',
      'Saying that interfaces cannot contain any code, which has not been true since Java 8.',
    ],
  },
  mistakes: [
    'Using an abstract class for a capability such as "can be cleaned", which locks out every class that already extends something.',
    'Copying the same fields and steps into every implementation of an interface instead of moving them into an abstract base class.',
    'Forgetting that a class inheriting the same default method from two interfaces must override it.',
    'Adding an abstract method to an interface that other classes already implement, which breaks all of them; add a default method instead.',
    'Trying to create an abstract class with `new`. Only its concrete subclasses can be created.',
  ],
  quiz: [
    {
      kind: 'predictOutput',
      id: 'ai-q1',
      prompt: 'Two interfaces, one default method name. What does this print?',
      snippetId: 'abstract-vs-interface-defaults',
      distractors: ['needs cleaning\nneeds cleaning', 'needs cleaning and needs repair\nneeds cleaning', 'needs repair\nmachine ok'],
      distractorWhy: [
        '`Grinder` has to override `status()`, because it inherits two defaults with the same signature, and its override calls both.',
        "A method inherited from a superclass beats an interface default, so `EspressoMachine` uses Machine's version: machine ok.",
        "`Cleanable.super.status()` runs first in Grinder's override, so the line starts with needs cleaning, then adds needs repair.",
      ],
      why: 'Grinder inherits two clashing defaults, so it must override status(), and its override calls both through Interface.super. EspressoMachine gets status() from Machine, and a class method always wins over an interface default.',
    },
    {
      kind: 'predictOutput',
      id: 'ai-q2',
      prompt: '`Machine` is an abstract class with a fixed `brew()` and two steps. What does this print?',
      snippetId: 'abstract-vs-interface-template',
      distractors: [
        'heat water, pour slowly for Ana (cup 1)\nskip heating, steep overnight for Ben (cup 2)\nheat water, pour slowly for Cai (cup 3)',
        'heat water, pour slowly for Ana (cup 1)\nheat water, steep overnight for Ben (cup 1)\nheat water, pour slowly for Cai (cup 2)',
        'heat water, pour slowly for Ana (cup 1)\nskip heating, steep overnight for Ben (cup 1)\nheat water, pour slowly for Cai (cup 1)',
      ],
      distractorWhy: [
        "The counter is an instance field, so each machine object keeps its own count, and the cold brew's first cup is cup 1.",
        '`ColdBrew` overrides `heat()`, and `brew()` calls it through dynamic dispatch, so the cold brew skips heating.',
        '`pourOver` is the same object both times, so its counter is at 2 by its second cup.',
      ],
      why: 'brew() is fixed in the abstract class, but heat() and extract() are dispatched to each subclass, and every object keeps its own cup counter.',
    },
    {
      kind: 'single',
      id: 'ai-q3',
      prompt: 'Receipts, drink labels and the menu board can all be printed, but they share no code. How should you model "printable"?',
      options: [
        { text: 'As an interface, `Printable`, that each class implements', correct: true, why: 'It is a role that unrelated classes play, and each class can implement it whatever else it extends.' },
        { text: 'As an abstract class, `Printable`, that each class extends', correct: false, why: 'With no shared code there is nothing to inherit, and each class would give up its only superclass slot.' },
        { text: 'As a field `boolean printable` on each class', correct: false, why: 'A flag says that something can be printed, but not how; callers would need type checks to print it.' },
        { text: 'As one `Printer` class with an if/else branch for each kind of document', correct: false, why: 'That is the switch-on-type smell: every new kind of document edits the printer.' },
      ],
    },
    {
      kind: 'multi',
      id: 'ai-q4',
      prompt: 'Which of these can a Java 17 interface contain?',
      options: [
        { text: 'Abstract methods', correct: true, why: 'Every method without a body is implicitly public and abstract.' },
        { text: 'Default methods with bodies', correct: true, why: 'Since Java 8. Implementations inherit them unless they override them.' },
        { text: 'Static methods', correct: true, why: 'Since Java 8, such as `Comparator.naturalOrder()`. Callers call them on the interface itself.' },
        { text: 'Private helper methods', correct: true, why: 'Since Java 9, so default methods can share code without exposing it.' },
        { text: 'Instance fields that each object can change', correct: false, why: 'Fields in an interface are implicitly public, static and final: constants, never per-object state.' },
        { text: 'A constructor', correct: false, why: 'Interfaces cannot be instantiated, so they have no constructors.' },
      ],
    },
    {
      kind: 'single',
      id: 'ai-q5',
      prompt: 'What can an abstract class do that an interface cannot?',
      options: [
        { text: 'Hold instance fields and set them in a constructor', correct: true, why: 'That is the half-built house: shared state, set up once for every subclass.' },
        { text: 'Declare methods without bodies', correct: false, why: 'Both can. In an interface, every method without a body is abstract.' },
        { text: 'Provide method bodies', correct: false, why: 'Interfaces can too, through default and static methods.' },
        { text: 'Be taken on by a class that already extends another class', correct: false, why: "That is the interface's strength: a class has one superclass but can implement many interfaces." },
      ],
    },
  ],
  takeaways: [
    'An abstract class is a half-built class: shared fields, a constructor and fixed steps, with the steps that vary left abstract.',
    'An interface is a promise any class can make, and a class can make many; default and static methods let it carry code, but never state.',
    'Choose an interface for a role and an abstract class for a family that shares code, and often use both together.',
  ],
  deeper: [
    {
      title: 'an interface plus a skeletal implementation',
      blocks: [
        {
          kind: 'prose',
          md: 'The Java Development Kit (JDK) often uses both: an interface for callers and an abstract class that does most of the work, which Joshua Bloch calls a [[skeletal-implementation|skeletal implementation]]. `List` and `AbstractList`, `Map` and `AbstractMap`, and `Collection` and `AbstractCollection` all follow it. Callers depend on the interface, so anything can implement it, while most implementations save work by extending the abstract class.',
        },
      ],
    },
    {
      title: 'the diamond problem, and how Java avoids it',
      blocks: [
        {
          kind: 'prose',
          md: 'If a class could extend two classes, it might inherit two versions of the same method or field, the [[diamond-problem|diamond problem]]. Java allows only one superclass, and interfaces hold no instance fields, so the only clash left is two default methods with the same signature. The compiler makes you settle it by overriding, and `Cleanable.super.status()` calls the default you choose.',
        },
      ],
    },
    {
      title: 'private interface methods, and the classic form',
      blocks: [
        {
          kind: 'prose',
          md: 'Java 9 added private methods to interfaces, so two default methods can share a helper without exposing it. Before Java 8, interfaces held only abstract methods and constants, and shared code lived in a companion utility class, such as `Collections` for `Collection`; that is why the class exists. In an interview on old Java, put helpers in such a class or in an abstract base class.',
        },
      ],
    },
    {
      title: 'thread safety',
      blocks: [
        {
          kind: 'prose',
          md: "Interfaces hold no instance state, so they add no thread-safety questions of their own. An abstract class can: `Machine`'s cup counter is shared mutable state, and if two baristas brew on one machine at once, `cupsBrewed++` can lose an update. Module 9 shows how to guard it, for example with an `AtomicInteger`.",
        },
      ],
    },
  ],
  flashcards: [
    { front: 'Abstract class or interface for a capability like Cleanable?', back: 'An interface: any class can implement it, even one that already extends another class.' },
    { front: 'What can an abstract class hold that an interface cannot?', back: 'Instance fields and constructors.' },
    { front: 'What is a default method?', back: 'An interface method with a body. Implementations inherit it unless they override it.' },
    { front: 'How many classes can a class extend, and how many interfaces can it implement?', back: 'One class, and any number of interfaces.' },
    { front: 'Two interfaces give a class the same default method. What happens?', back: 'It will not compile until the class overrides the method, optionally calling A.super.method() inside.' },
    { front: 'A superclass method or an interface default: which wins?', back: 'The superclass method. Classes always win over interface defaults.' },
    { front: 'What is a skeletal implementation?', back: 'An abstract class that implements most of an interface, like AbstractList for List, so new implementations write only the rest.' },
  ],
  glossaryTerms: [
    'abstract-class',
    'abstract-method',
    'interface',
    'implementation',
    'realization',
    'default-method',
    'static-member',
    'multiple-inheritance',
    'template-method',
    'factory',
    'anonymous-class',
    'skeletal-implementation',
    'diamond-problem',
  ],
  related: ['inheritance-polymorphism', 'strategy', 'template-method', 'isp', 'program-to-interface', 'composition-over-inheritance'],
};

export default abstractVsInterfaceLesson;
