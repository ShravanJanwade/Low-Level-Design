import type { MethodDispatchPreset, StandardLesson, UmlDiagram } from '../types';
import { countTouched, unitFiles, unitOutput } from '../java';

const U = 'lessons/lesson-1-6-inheritance-polymorphism';

/** Step 3: which override runs, decided at run time from the object's class. */
export const overridePreset: MethodDispatchPreset = {
  title: 'Which steps() runs?',
  classes: [
    { name: 'Drink', methods: ['name()', 'priceCents()', 'priceCents(int)', 'steps()'] },
    { name: 'Espresso', parent: 'Drink', methods: ['steps()'] },
    { name: 'Latte', parent: 'Drink', methods: ['steps()'] },
    { name: 'IcedLatte', parent: 'Latte', methods: ['steps()'] },
  ],
  steps: [
    {
      code: 'latte.steps()',
      variable: 'Latte latte = new Latte()',
      staticType: 'Latte',
      runtimeType: 'Latte',
      compileTime: 'steps()',
      runTime: 'Latte',
      output: 'pull a shot, steam milk, pour',
      caption: "The static type and the runtime type match. The compiler checks that Latte has a steps() method, and Latte's own version runs.",
    },
    {
      code: 'drink.steps()',
      variable: 'Drink drink = new Latte()',
      staticType: 'Drink',
      runtimeType: 'Latte',
      compileTime: 'steps()',
      runTime: 'Latte',
      output: 'pull a shot, steam milk, pour',
      caption: 'The variable is declared as Drink, so the compiler only checks that Drink has steps(). At run time the JVM looks at the object, a Latte, and runs its override. That is dynamic dispatch.',
    },
    {
      code: 'drink.steps()',
      variable: 'Drink drink = new IcedLatte()',
      staticType: 'Drink',
      runtimeType: 'IcedLatte',
      compileTime: 'steps()',
      runTime: 'IcedLatte',
      output: 'pull a shot, steam milk, pour, add ice',
      caption: "IcedLatte overrides steps() too. Its version calls super.steps(), so Latte's code runs first and IcedLatte adds the ice.",
    },
    {
      code: 'drink.priceCents()',
      variable: 'Drink drink = new IcedLatte()',
      staticType: 'Drink',
      runtimeType: 'IcedLatte',
      compileTime: 'priceCents()',
      runTime: 'Drink',
      output: '500',
      caption: 'Neither IcedLatte nor Latte overrides priceCents(), so the JVM walks up the chain and runs the version in Drink, with the price IcedLatte passed to super(...).',
    },
    {
      code: 'drink.steps()',
      variable: 'Drink drink = new Drink("Bottled water", 200)',
      staticType: 'Drink',
      runtimeType: 'Drink',
      compileTime: 'steps()',
      runTime: 'Drink',
      output: 'pour and serve',
      caption: 'A plain Drink object runs the default version in Drink.',
    },
  ],
};

/** Step 4: the overload is fixed at compile time, then the override is found at run time. */
export const overloadPreset: MethodDispatchPreset = {
  title: 'Which overload, then which override?',
  classes: [
    { name: 'Object', methods: ['equals(Object)', 'toString()'] },
    { name: 'Drink', parent: 'Object', methods: ['steps()'] },
    { name: 'Latte', parent: 'Drink', methods: ['steps()', 'equals(Latte)'] },
  ],
  steps: [
    {
      code: 'a.equals(b)',
      variable: 'Latte a = new Latte(); Latte b = new Latte()',
      staticType: 'Latte',
      runtimeType: 'Latte',
      compileTime: 'equals(Latte)',
      runTime: 'Latte',
      output: 'true',
      caption: 'Suppose Latte adds equals(Latte other), an overload. With a and b both declared as Latte, the compiler sees two candidates, the inherited equals(Object) and equals(Latte), and picks the more specific one.',
    },
    {
      code: 'a.equals(b)',
      variable: 'Drink a = new Latte(); Latte b = new Latte()',
      staticType: 'Drink',
      runtimeType: 'Latte',
      compileTime: 'equals(Object)',
      runTime: 'Object',
      output: 'false',
      caption: "Now a is declared as Drink, and Drink only knows equals(Object), so the compiler locks in that signature. At run time the JVM looks for an override of equals(Object) in Latte, finds none, and runs Object's version, which compares references.",
    },
    {
      code: 'a.equals(b)',
      variable: 'Latte a = new Latte(); Object b = new Latte()',
      staticType: 'Latte',
      runtimeType: 'Latte',
      compileTime: 'equals(Object)',
      runTime: 'Object',
      output: 'false',
      caption: 'The argument counts too. b is declared as Object, which only fits equals(Object). That is exactly the call a HashMap makes, which is why equals(Latte) never helps a map.',
    },
  ],
};

const drinkDiagram: UmlDiagram = {
  classes: [
    {
      id: 'drink',
      name: 'Drink',
      kind: 'class',
      x: 14,
      y: 2,
      fields: [
        { visibility: '-', name: 'name', type: 'String', isFinal: true },
        { visibility: '-', name: 'priceCents', type: 'long', isFinal: true },
      ],
      methods: [
        { visibility: '+', name: 'Drink', params: 'name: String, priceCents: long', returns: '' },
        { visibility: '+', name: 'name', params: '', returns: 'String' },
        { visibility: '+', name: 'priceCents', params: '', returns: 'long' },
        { visibility: '+', name: 'priceCents', params: 'quantity: int', returns: 'long' },
        { visibility: '+', name: 'steps', params: '', returns: 'String' },
      ],
    },
    {
      id: 'espresso',
      name: 'Espresso',
      kind: 'class',
      x: 2,
      y: 30,
      fields: [],
      methods: [
        { visibility: '+', name: 'Espresso', params: '', returns: '' },
        { visibility: '+', name: 'steps', params: '', returns: 'String' },
      ],
    },
    {
      id: 'latte',
      name: 'Latte',
      kind: 'class',
      x: 28,
      y: 30,
      fields: [],
      methods: [
        { visibility: '+', name: 'Latte', params: '', returns: '' },
        { visibility: '#', name: 'Latte', params: 'name: String, priceCents: long', returns: '' },
        { visibility: '+', name: 'steps', params: '', returns: 'String' },
      ],
    },
    {
      id: 'iced',
      name: 'IcedLatte',
      kind: 'class',
      x: 34,
      y: 50,
      fields: [],
      methods: [
        { visibility: '+', name: 'IcedLatte', params: '', returns: '' },
        { visibility: '+', name: 'steps', params: '', returns: 'String' },
      ],
    },
  ],
  relations: [
    { id: 'espresso-extends', from: 'espresso', to: 'drink', kind: 'inheritance' },
    { id: 'latte-extends', from: 'latte', to: 'drink', kind: 'inheritance' },
    { id: 'iced-extends', from: 'iced', to: 'latte', kind: 'inheritance' },
  ],
  stages: [
    { caption: 'Drink holds what every drink shares: a name, a price and a default steps().', add: ['drink'], focus: ['drink'] },
    {
      caption: 'Espresso and Latte extend Drink. Each inherits name() and priceCents() and overrides steps().',
      add: ['espresso', 'latte', 'espresso-extends', 'latte-extends'],
      focus: ['espresso', 'latte'],
    },
    { caption: 'IcedLatte extends Latte, reuses its steps through super, and is final: the hierarchy stops here.', add: ['iced', 'iced-extends'], focus: ['iced'] },
  ],
};

const DRINK_ORDER = ['Drink.java', 'Espresso.java', 'Latte.java', 'IcedLatte.java', 'Tea.java', 'HotChocolate.java', 'Main.java'];

const before = unitFiles(`${U}/before`, { order: DRINK_ORDER });
const beforeChanged = unitFiles(`${U}/before-changed`, { order: DRINK_ORDER });
const after = unitFiles(`${U}/after`, { order: DRINK_ORDER });
const afterChanged = unitFiles(`${U}/after-changed`, { order: DRINK_ORDER });

export const inheritancePolymorphismLesson: StandardLesson = {
  id: 'inheritance-polymorphism',
  module: 'm1',
  order: 6,
  number: '1.6',
  title: 'Inheritance and polymorphism',
  idea: "A subclass inherits its parent's code and overrides what differs; at run time the object's class decides which override runs, while the compiler fixes which overload is called.",
  minutes: 14,
  prerequisites: ['classes-objects', 'encapsulation', 'equals-hashcode'],
  outcomes: [
    'Build a small class hierarchy with extends, overriding, super and final classes.',
    'Predict which method runs: overloads chosen at compile time, overrides at run time.',
    'Decide when inheritance fits, using the is-a test.',
  ],
  analogy: {
    title: 'One button, three kinds of play',
    body: 'Press play on your phone. A song starts from the beginning, a podcast resumes where you stopped, and an audiobook picks up at your bookmark. The button and the word are the same; what happens depends on what you are playing. In Java, that is one method call doing different things for different objects.',
  },
  pain: {
    story:
      "Daily Grind's barista screen shows each drink's price and steps. One `Drink` class handles every kind by checking a `kind` string in each method, and with three drinks it works fine.",
    code: unitFiles(`${U}/pain`, { order: DRINK_ORDER }),
    changeRequest: '"Add an iced latte: made like a latte, then poured over ice, for 500 cents."',
    hurts: [
      'Every method gains another branch: the iced latte means editing `priceCents()` and `steps()`, and every method added later.',
      "The iced latte's steps repeat the latte's, so a change to the latte recipe has to be made twice.",
      'A typo such as `"icedlatte"` compiles fine and only fails at run time, with an exception.',
    ],
  },
  steps: [
    {
      title: 'Put what is shared in a parent class',
      md: 'Every drink has a name, a price and a list of steps, so those go in one parent class, `Drink`. Each kind of drink [[inheritance|extends]] it, as in `class Latte extends Drink`, and the [[subclass]] inherits the fields and methods of its [[superclass]]: `Latte` gets `name()` and `priceCents()` for free. Use inheritance only when the child really *is a* kind of the parent, the [[is-a]] test. A latte is a drink, so this one passes.',
      diagram: { kind: 'uml', diagram: drinkDiagram, stage: 1, caption: 'Espresso and Latte extend Drink and inherit what it shares.', title: 'Drink and two subclasses' },
    },
    {
      title: 'Override what differs, reuse with super',
      md: "A subclass [[override|overrides]] a method by declaring it again with the same [[signature]], marked `@Override`: `Espresso` and `Latte` each write their own `steps()`. Inside an override, `super.steps()` runs the parent's version, so `IcedLatte` just adds ice to whatever a latte does. The [[super-keyword|super]] keyword also chains constructors: `super(\"Iced latte\", 500)` runs the parent's constructor first. Declaring `IcedLatte` a [[final-class|final class]] says nothing may extend it.",
      diagram: { kind: 'uml', diagram: drinkDiagram, stage: 2, caption: 'IcedLatte extends Latte, reuses its steps through super, and is final.', title: 'The full drink hierarchy' },
    },
    {
      title: 'The object decides which override runs',
      md: "A variable has a [[static-type|static type]], the type it was declared with, and it points at an object whose class is its [[runtime-type|runtime type]]. The compiler uses the static type to check that a call is allowed. At run time, the Java Virtual Machine (JVM) looks at the object and runs its class's override; that is [[dynamic-dispatch|dynamic dispatch]]. So one loop over `Drink` references prints each drink's own steps, which is [[polymorphism]] at work.",
      diagram: { kind: 'visualizer', id: 'method-dispatch', preset: overridePreset, caption: 'Same call, different objects: watch which class runs.' },
    },
    {
      title: 'The compiler decides which overload',
      md: 'An [[overload]] is another method with the same name and different parameters, such as `priceCents()` and `priceCents(int quantity)`. The compiler picks the overload from the static types of the receiver and the arguments, and that choice is fixed before the program runs. Only then does dynamic dispatch pick an override of that one signature. That two-step rule is why an `equals(Latte)` method never helps a `HashMap`.',
      diagram: { kind: 'visualizer', id: 'method-dispatch', preset: overloadPreset, caption: 'Overload first, at compile time; override second, at run time.' },
      callout: {
        tone: 'mistake',
        md: 'An overload is easy to create by accident: give a subclass method a different parameter type and you get a new method, not an override. Write `@Override` every time, and the compiler rejects the mistake.',
      },
    },
  ],
  example: {
    intro: 'Five files: the parent class, three kinds of drink, and a barista screen that loops over `Drink` references. Turn on line notes for the reasoning behind each line.',
    files: unitFiles(`${U}/example`, { order: DRINK_ORDER }),
    mainClass: 'dailygrind.drinks.Main',
    lineNotes: {
      'dailygrind/drinks/Drink.java:6': 'Not final: Drink is designed to be extended, and each subclass is a kind of drink.',
      'dailygrind/drinks/Drink.java:10': 'Every subclass constructor calls this one through super(...), so these checks always run.',
      'dailygrind/drinks/Drink.java:18': 'A final method: subclasses inherit name() but cannot override it.',
      'dailygrind/drinks/Drink.java:22': 'Inherited unchanged by every drink in this lesson; nobody needs to override it.',
      'dailygrind/drinks/Drink.java:26': 'An overload: same name, different parameters. The compiler picks priceCents() or priceCents(int) from the arguments.',
      'dailygrind/drinks/Drink.java:27': 'Calls priceCents(), which is dispatched at run time, so a subclass that overrode it would get its own price here.',
      'dailygrind/drinks/Drink.java:30': 'The default recipe, for drinks that need no preparation, like bottled water.',
      'dailygrind/drinks/Espresso.java:4': 'extends Drink: an Espresso is a kind of Drink. final: nothing extends it.',
      'dailygrind/drinks/Espresso.java:6': "super(...) runs the Drink constructor first, with this drink's name and price.",
      'dailygrind/drinks/Espresso.java:9': '@Override asks the compiler to confirm this really replaces a method of Drink.',
      'dailygrind/drinks/Latte.java:4': 'Not final, because IcedLatte extends it.',
      'dailygrind/drinks/Latte.java:6': 'this(...) chains to the other Latte constructor, so the setup lives in one place.',
      'dailygrind/drinks/Latte.java:9': 'protected: subclasses such as IcedLatte can pass their own name and price.',
      'dailygrind/drinks/IcedLatte.java:6': "Calls the protected Latte constructor with the iced latte's name and price.",
      'dailygrind/drinks/IcedLatte.java:11': "super.steps() runs Latte's version, then adds the ice. Change the latte recipe and the iced latte follows.",
      'dailygrind/drinks/Main.java:8': 'The list is typed as Drink, but it holds four different classes.',
      'dailygrind/drinks/Main.java:11': 'One call, four behaviors: each object runs its own steps(). No if, no type check.',
      'dailygrind/drinks/Main.java:14': 'The argument makes the compiler pick the priceCents(int) overload: 2 times 450 is 900.',
    },
    output: unitOutput(`${U}/example`),
  },
  beforeAfter: {
    intro:
      'Take three drinks from the pain, written both ways: one class that switches on a kind string, and a parent class with one subclass per drink. Then apply the same change request to each.',
    changeRequest: '"Add hot chocolate: steam milk, stir in chocolate, 400 cents."',
    before,
    beforeChanged,
    after,
    afterChanged,
    filesTouched: { before: countTouched(before, beforeChanged), after: countTouched(after, afterChanged) },
    summary:
      'Before, hot chocolate edits `Drink.java` in two places plus its test, the files every drink shares. After, it adds `HotChocolate.java` and its own test, and edits no existing file.',
  },
  exerciseId: 'inheritance-polymorphism-shapes',
  visualizerIds: ['method-dispatch'],
  tryIt:
    'Daily Grind is planning a patio, and the floor planner adds up table space with a chain of `instanceof` checks. Give each shape its own `area()` so the planner works for any shape, even one it has never seen. Then replay the dispatch visualizer and predict each step before you click.',
  whenToUse: {
    useWhen: [
      'Several kinds of one thing share data and behavior but differ in a few methods, and each kind really *is a* version of the parent.',
      'Callers should treat every kind the same way, through the parent type, as the barista screen does with `Drink`.',
      'The parent was designed for extension and says which methods subclasses may override.',
    ],
    avoidWhen: [
      'You only want to reuse some code. Hold the other object in a field and delegate to it, which is [[composition]].',
      'The kinds differ only in data, such as a price. Use one class with a field, not one subclass per value.',
      'A subclass would have to refuse an inherited method, like a penguin that cannot `fly()`. The hierarchy is wrong.',
    ],
    costs: [
      "Subclasses depend on the parent's details, so a change in the parent can break them: the [[fragile-base-class|fragile base class problem]].",
      'A class can extend only one parent, so the first `extends` uses up the only slot.',
      'In a deep hierarchy it is hard to see which version of a method actually runs.',
    ],
    alternatives: [
      'An interface with one implementation per kind, when the kinds share a role but no code ([lesson 1.7](/learn/m1/abstract-vs-interface)).',
      'Composition with a strategy object, when the behavior should be swappable at run time ([lesson 7.1](/learn/m7/strategy)).',
      'An enum with behavior per constant, when the set of kinds is small and fixed ([lesson 1.8](/learn/m1/enums-with-behavior)).',
    ],
  },
  inTheJdk: [
    {
      api: '`Object.toString`, `equals` and `hashCode`',
      explanation: 'Every class extends `Object` and may override these three. `System.out.println(drink)` calls `toString` through dynamic dispatch, so each class decides how it prints.',
    },
    {
      api: '`PrintStream.println` overloads',
      explanation: '`println(char[])` prints the characters, but the same array held in an `Object` variable goes to `println(Object)` and prints something like `[C@1b6d3586`. The compiler chose the overload from the static type.',
    },
    {
      api: '`InputStream` and `FileInputStream`',
      explanation: '`FileInputStream` and `ByteArrayInputStream` extend `InputStream` and override `read()`. Code written against `InputStream` reads from a file or a byte array without knowing which.',
    },
    {
      api: '`String` and `Integer`',
      explanation: 'Both are final classes. Nobody can subclass `String` to break its immutability or its `equals`, which is part of why it is safe to share.',
    },
  ],
  interview: {
    whenToMention:
      'When the prompt has kinds of one thing that behave differently: vehicle types in a parking lot, pieces in chess, account types in a bank. Say it while you sketch the classes, and say why each one passes the is-a test rather than just sharing code.',
    sayItLikeThis: [
      "`Car`, `Bike` and `Truck` are all kinds of `Vehicle`, and each one computes its own fee, so I'll override `fee()` in each subclass. The parking lot calls `vehicle.fee()` and never checks the type.",
      "I'll mark the leaf classes `final`, so nobody extends them by accident; extension happens only where I planned for it.",
      "Overloads are picked by the compiler from static types, so I won't rely on overloading where I need run-time behavior.",
    ],
    followUps: [
      {
        q: 'What is the difference between overloading and overriding?',
        a: "Overloading is several methods with the same name and different parameters; the compiler picks one from the static types. Overriding is a subclass replacing an inherited method with the same signature; the JVM picks the version at run time from the object's class.",
      },
      {
        q: 'When would you avoid inheritance?',
        a: 'When the relationship is has-a or uses-a, when I only want to reuse code, or when the parent was not designed for extension. Then I prefer composition: hold the other object in a field and delegate to it.',
      },
      {
        q: 'Can you override a static method?',
        a: "No. A static method with the same signature in a subclass hides the parent's, and the static type decides which one runs. Only instance methods are dispatched at run time.",
      },
    ],
    redFlags: [
      'Using inheritance just to reuse a few methods, with no is-a relationship.',
      'Checking types with `instanceof` chains instead of overriding a method.',
      'Leaving out `@Override`, so a typo silently creates a new method.',
      'Deep hierarchies, five levels or more, where nobody can tell which version of a method runs.',
    ],
  },
  mistakes: [
    "Forgetting `@Override`. A typo such as `step()`, or a different parameter type, silently creates a new method, and the parent's version keeps running.",
    'Expecting overloads to be chosen at run time. `serve(order)` calls `serve(Drink)` when `order` is declared as a `Drink`, whatever the object is.',
    'Using inheritance only to reuse code. If a `Receipt` is not a kind of `Printer`, it should hold one, not extend it.',
    "Calling an overridable method from a constructor. The subclass's override runs before the subclass's own fields are set.",
    "Overriding a method just to throw `UnsupportedOperationException`. A subclass must keep its parent's promises ([lesson 3.3](/learn/m3/lsp)).",
  ],
  quiz: [
    {
      kind: 'predictOutput',
      id: 'ip-q1',
      prompt: 'Overload or override? What does this print?',
      snippetId: 'inheritance-polymorphism-overload',
      distractors: [
        'latte: pull a shot, steam milk\nlatte: pull a shot, steam milk',
        'drink: make a drink\nlatte: pull a shot, steam milk',
        'drink: make a drink\nlatte: make a drink',
      ],
      distractorWhy: [
        '`order` is declared as `Drink`, so the compiler picks `serve(Drink)` for the first call. Overloads are never chosen at run time.',
        'Inside `serve(Drink)`, `drink.steps()` is dispatched at run time to the object, which is a `Latte`.',
        "`Latte` overrides `steps()`, so every call on a Latte object runs the latte version.",
      ],
      why: "The compiler picks serve(Drink) from order's static type; inside it, drink.steps() is dispatched at run time to Latte. The second call passes a Latte, so the compiler picks serve(Latte).",
    },
    {
      kind: 'predictOutput',
      id: 'ip-q2',
      prompt: 'What does this print?',
      snippetId: 'inheritance-polymorphism-super',
      distractors: ['Order: drink\nOrder: drink', 'Order: iced drink\nOrder: drink', 'Order: latte\nOrder: drink'],
      distractorWhy: [
        '`label()` lives in `Drink`, but the `name()` it calls is dispatched at run time to the object, an `IcedLatte`.',
        "`super.name()` in `IcedLatte` runs its parent's version, and its parent is `Latte`, which returns latte.",
        '`IcedLatte` overrides `name()` too, so its version runs first and adds iced before calling `super.name()`.',
      ],
      why: "label() calls name() on the object, so IcedLatte's version runs, and it calls super.name(), which is Latte's. A plain Drink uses its own name().",
    },
    {
      kind: 'single',
      id: 'ip-q3',
      prompt: 'Which of these does the compiler decide, before the program runs?',
      options: [
        { text: 'Which overload of `serve` to call, from the static types of the arguments', correct: true, why: 'Overload resolution only looks at declared types, so the compiler can settle it.' },
        { text: 'Which override of `steps()` runs, from the class of the object', correct: false, why: "That is dynamic dispatch, decided at run time from the object's class." },
        { text: 'Whether `drink` points at a `Latte` or an `Espresso` right now', correct: false, why: 'The object a variable points at is only known while the program runs.' },
        { text: "Which class's `toString` runs when you print an object", correct: false, why: '`toString` is an ordinary instance method, so it is dispatched at run time too.' },
      ],
    },
    {
      kind: 'single',
      id: 'ip-q4',
      prompt: '`Latte` declares `public boolean equals(Latte other)`. What has it done?',
      options: [
        {
          text: 'Overloaded `equals`: a new method that takes a different parameter type',
          correct: true,
          why: 'Collections call `equals(Object)`, which Latte still inherits unchanged from `Object`.',
        },
        { text: 'Overridden `equals`', correct: false, why: 'An override needs the same parameter type, `Object`. With `@Override`, the compiler would reject this method.' },
        { text: 'Hidden `Object.equals`', correct: false, why: 'Hiding applies to static methods and fields, not to instance methods.' },
        { text: 'Caused a compile error', correct: false, why: 'It compiles without a word, which is what makes the mistake dangerous.' },
      ],
    },
    {
      kind: 'multi',
      id: 'ip-q5',
      prompt: 'Which statements about `final` are true?',
      options: [
        { text: 'A `final` class, such as `String`, cannot be extended.', correct: true, why: 'Writing `class MyString extends String` is a compile error.' },
        { text: 'A `final` method cannot be overridden, though its class can still be extended.', correct: true, why: 'Subclasses inherit it as it is, like `name()` in `Drink`.' },
        { text: 'A `final` class makes its objects immutable.', correct: false, why: 'final on a class only stops subclasses. Its fields can still change unless they are final too and there are no setters.' },
        { text: 'A `final` method cannot be overloaded.', correct: false, why: 'A method with the same name and different parameters is a separate method, so final does not stop it.' },
      ],
    },
  ],
  takeaways: [
    'A subclass extends its parent: it inherits the fields and methods, overrides what differs, and reuses the rest with super.',
    "Overrides are chosen at run time from the object's class; overloads are chosen at compile time from the static types.",
    'Inherit only for a real is-a relationship, and make classes final unless you designed them to be extended.',
  ],
  deeper: [
    {
      title: 'inheritance couples you to the parent',
      blocks: [
        {
          kind: 'prose',
          md: 'A subclass depends on how its parent works inside, not just on what it promises. Below, `CountingSet` overrides both `add` and `addAll`, but the `addAll` that `HashSet` inherits calls `add` for each element, so three drinks are counted twice. That is the [[fragile-base-class|fragile base class problem]], and it is why you should extend only classes designed for it and otherwise prefer [[composition]] ([lesson 3.7](/learn/m3/composition-over-inheritance)).',
        },
        {
          kind: 'code',
          files: unitFiles(`${U}/deeper-fragile`, { order: ['CountingSet.java', 'Main.java'] }),
          runnable: true,
          mainClass: 'dailygrind.drinks.Main',
          output: unitOutput(`${U}/deeper-fragile`),
          caption: 'Three drinks, six adds: addAll counts them, then each inherited call to add counts them again.',
        },
      ],
    },
    {
      title: 'fields, static methods and constructors',
      blocks: [
        {
          kind: 'prose',
          md: "Only instance methods are dispatched at run time. Fields and static methods are picked by the static type: a static method with the same signature in a subclass hides the parent's instead of overriding it, which is called [[method-hiding|method hiding]]. Constructors are never inherited; each subclass constructor calls one of its parent's with `super(...)` as its first statement, or Java inserts `super()` for you. Avoid calling overridable methods from a constructor, because the subclass's override would run before its own fields are set.",
        },
      ],
    },
    {
      title: 'sealed hierarchies, the modern alternative',
      blocks: [
        {
          kind: 'prose',
          md: 'Java 17 lets a class list exactly which classes may extend it: `sealed class Drink permits Espresso, Latte`. Each permitted subclass must say whether it is `final`, `sealed` or `non-sealed`, so nobody can add an unexpected kind of drink. [Lesson 1.13](/learn/m1/sealed-pattern-matching) pairs sealed types with pattern matching.',
        },
        { kind: 'code', files: unitFiles(`${U}/deeper-sealed`, { order: ['Drink.java', 'Espresso.java', 'Latte.java'] }), runnable: false, caption: 'A sealed Drink with a final and a non-sealed subclass.' },
      ],
    },
    {
      title: 'thread safety',
      blocks: [
        {
          kind: 'prose',
          md: "Inheritance changes nothing about thread safety, but it can hide shared state: a subclass inherits every field of its parent, including mutable ones, and must follow the parent's locking rules. A parent whose fields are all final avoids the question, which is one more reason `Drink` keeps its fields final.",
        },
      ],
    },
  ],
  flashcards: [
    { front: 'Overloading versus overriding?', back: 'Overloading: same name, different parameters, picked by the compiler. Overriding: same signature in a subclass, picked at run time from the object.' },
    { front: 'What is dynamic dispatch?', back: "Choosing which override runs from the object's actual class at run time, not from the variable's declared type." },
    { front: 'What does super.steps() do inside an override?', back: "It calls the parent class's version of steps(), even though this class overrides it." },
    { front: 'What must a subclass constructor do first?', back: 'Call a parent constructor with super(...), or another constructor of its own with this(...). Java inserts super() if you write neither.' },
    { front: 'What does final mean on a class and on a method?', back: 'A final class cannot be extended. A final method cannot be overridden.' },
    { front: 'Drink order = new Latte(); which overload does serve(order) call?', back: 'serve(Drink). Overloads are chosen from the static type, Drink, not from the object.' },
    { front: 'Are static methods dispatched at run time?', back: "No. A subclass's static method hides the parent's, and the static type decides which one runs." },
  ],
  glossaryTerms: [
    'inheritance',
    'subclass',
    'superclass',
    'is-a-has-a',
    'override',
    'signature',
    'super-keyword',
    'final-class',
    'static-type',
    'runtime-type',
    'dynamic-dispatch',
    'polymorphism',
    'overload',
    'fragile-base-class',
    'method-hiding',
    'composition',
  ],
  related: ['abstract-vs-interface', 'equals-hashcode', 'lsp', 'composition-over-inheritance', 'replace-conditionals', 'sealed-pattern-matching'],
};

export default inheritancePolymorphismLesson;
