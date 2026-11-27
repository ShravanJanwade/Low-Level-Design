import type { DecisionNode, ObjectMemoryPreset, StandardLesson, UmlDiagram } from '../types';
import { countTouched, unitFiles, unitOutput } from '../java';

const U = 'lessons/lesson-1-9-generics';

/** Step 1: the box with a label, before it knows anything about menu items. */
const plainMenuDiagram: UmlDiagram = {
  classes: [
    {
      id: 'menu',
      name: 'Menu',
      kind: 'class',
      typeParams: 'T',
      x: 2,
      y: 2,
      fields: [{ visibility: '-', name: 'items', type: 'List<T>', isFinal: true }],
      methods: [
        { visibility: '+', name: 'add', params: 'item: T', returns: 'void' },
        { visibility: '+', name: 'items', params: '', returns: 'List<T>' },
      ],
    },
  ],
  relations: [],
};

/** The example's design: a bounded generic Menu and the items it may hold. */
export const menuDiagram: UmlDiagram = {
  classes: [
    {
      id: 'item',
      name: 'MenuItem',
      kind: 'interface',
      x: 60,
      y: 2,
      fields: [],
      methods: [
        { visibility: '+', name: 'name', params: '', returns: 'String', isAbstract: true },
        { visibility: '+', name: 'priceCents', params: '', returns: 'long', isAbstract: true },
      ],
    },
    {
      id: 'drink',
      name: 'Drink',
      kind: 'record',
      x: 50,
      y: 24,
      fields: [
        { visibility: '-', name: 'name', type: 'String', isFinal: true },
        { visibility: '-', name: 'priceCents', type: 'long', isFinal: true },
      ],
      methods: [],
    },
    {
      id: 'pastry',
      name: 'Pastry',
      kind: 'record',
      x: 76,
      y: 24,
      fields: [
        { visibility: '-', name: 'name', type: 'String', isFinal: true },
        { visibility: '-', name: 'priceCents', type: 'long', isFinal: true },
      ],
      methods: [],
    },
    {
      id: 'menu',
      name: 'Menu',
      kind: 'class',
      typeParams: 'T extends MenuItem',
      x: 2,
      y: 2,
      fields: [{ visibility: '-', name: 'items', type: 'List<T>', isFinal: true }],
      methods: [
        { visibility: '+', name: 'add', params: 'item: T', returns: 'void' },
        { visibility: '+', name: 'addAll', params: 'more: Collection<? extends T>', returns: 'void' },
        { visibility: '+', name: 'copyTo', params: 'target: Collection<? super T>', returns: 'void' },
        { visibility: '+', name: 'cheapest', params: '', returns: 'Optional<T>' },
        { visibility: '+', name: 'items', params: '', returns: 'List<T>' },
      ],
    },
  ],
  relations: [
    { id: 'r-drink', from: 'drink', to: 'item', kind: 'realization' },
    { id: 'r-pastry', from: 'pastry', to: 'item', kind: 'realization' },
    { id: 'bound', from: 'menu', to: 'item', kind: 'dependency', label: 'T extends' },
  ],
  stages: [
    { caption: 'Drink and Pastry both implement MenuItem.', add: ['item', 'drink', 'pastry', 'r-drink', 'r-pastry'], focus: ['item'] },
    { caption: 'Menu accepts any T that extends MenuItem, so it may call priceCents() on its items.', add: ['menu', 'bound'], focus: ['menu', 'bound'] },
  ],
};

/** Step 3: Producer Extends, Consumer Super as a one-question flowchart. */
const pecsTree: DecisionNode = {
  id: 'pecs-root',
  question: 'What does the method do with the collection?',
  options: [
    {
      label: 'Only reads',
      next: {
        id: 'pecs-extends',
        recommendation: '? extends T',
        reason: 'The collection produces T values for you: Producer Extends. A List<Drink> can then feed a method that reads MenuItem values, as addAll does.',
      },
    },
    {
      label: 'Only writes',
      next: {
        id: 'pecs-super',
        recommendation: '? super T',
        reason: 'The collection consumes the T values you put in: Consumer Super. A List<MenuItem> or a List<Object> can then receive drinks, as copyTo does.',
      },
    },
    {
      label: 'Reads and writes',
      next: {
        id: 'pecs-exact',
        recommendation: 'Plain T',
        reason: 'Code that both takes elements out and puts them in needs the exact type, so neither wildcard fits.',
      },
    },
  ],
};

const MENU_A = { id: '#1', type: 'Menu', fields: [{ name: 'items', text: '[]' }] };
const MENU_B = { id: '#2', type: 'Menu', fields: [{ name: 'items', text: '[]' }] };
const MENU_A_FILLED = { id: '#1', type: 'Menu', fields: [{ name: 'items', text: '[#3]' }] };
const LATTE = { id: '#3', type: 'Drink', fields: [{ name: 'name', text: '"Latte"' }, { name: 'priceCents', text: '450' }] };
const MENU_CLASS = { id: '#4', type: 'Class', fields: [{ name: 'name', text: '"dailygrind.menu.Menu"' }] };
const DRINKS_VAR = { name: 'drinks', type: 'Menu<Drink>', value: { kind: 'ref', to: '#1' } } as const;
const PASTRIES_VAR = { name: 'pastries', type: 'Menu<Pastry>', value: { kind: 'ref', to: '#2' } } as const;
const A_VAR = { name: 'a', type: 'Class<?>', value: { kind: 'ref', to: '#4' } } as const;
const B_VAR = { name: 'b', type: 'Class<?>', value: { kind: 'ref', to: '#4' } } as const;

/** Step 4: the variables keep their type arguments; the objects are plain Menus of one class. */
export const erasurePreset: ObjectMemoryPreset = {
  title: 'Two typed menus, one class',
  code: [
    'Menu<Drink> drinks = new Menu<>();',
    'Menu<Pastry> pastries = new Menu<>();',
    'drinks.add(new Drink("Latte", 450));',
    'Class<?> a = drinks.getClass();',
    'Class<?> b = pastries.getClass();',
    'boolean same = a == b;',
  ],
  steps: [
    {
      line: 0,
      stack: [DRINKS_VAR],
      heap: [MENU_A],
      caption: 'The variable is declared as Menu<Drink>, but the object new creates is simply a Menu. The type argument exists only for the compiler.',
    },
    {
      line: 1,
      stack: [DRINKS_VAR, PASTRIES_VAR],
      heap: [MENU_A, MENU_B],
      caption: 'A second menu, declared as Menu<Pastry>. On the heap it looks exactly like the first.',
    },
    {
      line: 2,
      stack: [DRINKS_VAR, PASTRIES_VAR],
      heap: [MENU_A_FILLED, MENU_B, LATTE],
      caption: 'The compiler already checked that the argument is a Drink. At run time the list just stores a reference.',
    },
    {
      line: 3,
      stack: [DRINKS_VAR, PASTRIES_VAR, A_VAR],
      heap: [MENU_A_FILLED, MENU_B, LATTE, MENU_CLASS],
      caption: 'getClass() returns the one Class object for Menu. There is no separate class for Menu<Drink>.',
    },
    {
      line: 4,
      stack: [DRINKS_VAR, PASTRIES_VAR, A_VAR, B_VAR],
      heap: [MENU_A_FILLED, MENU_B, LATTE, MENU_CLASS],
      caption: 'pastries.getClass() returns the very same Class object.',
    },
    {
      line: 5,
      stack: [DRINKS_VAR, PASTRIES_VAR, A_VAR, B_VAR, { name: 'same', type: 'boolean', value: { kind: 'prim', text: 'true' } }],
      heap: [MENU_A_FILLED, MENU_B, LATTE, MENU_CLASS],
      compare: { left: 'a', right: 'b', op: '==', result: true },
      caption: 'a == b is true. That is type erasure: generic types are checked when you compile, then removed.',
    },
  ],
};

const SNAPSHOT_ORDER = ['MenuItem.java', 'Menu.java', 'DrinkMenu.java', 'PastryMenu.java', 'Drink.java', 'Pastry.java', 'MenuTest.java'];
const EXAMPLE_ORDER = ['MenuItem.java', 'Drink.java', 'Pastry.java', 'Menu.java', 'Main.java'];

const before = unitFiles(`${U}/before`, { order: SNAPSHOT_ORDER });
const beforeChanged = unitFiles(`${U}/before-changed`, { order: SNAPSHOT_ORDER });
const after = unitFiles(`${U}/after`, { order: SNAPSHOT_ORDER });
const afterChanged = unitFiles(`${U}/after-changed`, { order: SNAPSHOT_ORDER });

export const genericsLesson: StandardLesson = {
  id: 'generics',
  module: 'm1',
  order: 9,
  number: '1.9',
  title: 'Generics for reusable designs',
  idea: 'Generics let you write a class once with a placeholder type and fill the type in when you use it, so one Menu or one repository works for many types while the compiler checks every use.',
  minutes: 14,
  prerequisites: ['inheritance-polymorphism', 'abstract-vs-interface', 'equals-hashcode'],
  outcomes: [
    'Write a generic class or method with type parameters and bounds, such as <T extends Comparable<T>>.',
    'Choose ? extends or ? super for a parameter with Producer Extends, Consumer Super (PECS).',
    'Explain type erasure and the limits it puts on generic code.',
  ],
  analogy: {
    title: 'A labeled box',
    body: 'A storeroom box labeled "oat milk" takes only cartons of oat milk. Nobody has to open it to check what is inside, and nobody can slip a bag of beans in by mistake. Generics put that label on a class: a `List<Drink>` holds only drinks, and the compiler reads the label for you.',
  },
  pain: {
    story:
      "Daily Grind's menu has a drinks section and a pastries section. `DrinkMenu` came first, and `PastryMenu` is the same class copied with `Drink` replaced by `Pastry` everywhere. It works, and each section finds its cheapest item. But the copy was made before `DrinkMenu.cheapest()` switched to returning an `Optional`, so the two already disagree.",
    code: unitFiles(`${U}/pain`, { order: ['DrinkMenu.java', 'PastryMenu.java', 'Drink.java', 'Pastry.java', 'Main.java'] }),
    changeRequest: '"Sandwiches arrive next month, with the same menu features as drinks and pastries."',
    hurts: [
      'A third section means a third copy, `SandwichMenu`, and every later feature gets written three times.',
      'Copies drift: `PastryMenu.cheapest()` still returns null when there are no pastries. Run the code and the second line prints null.',
      'The usual shortcut, one menu of `Object`, needs a cast on every read and turns a mixed-up item into a `ClassCastException` at run time.',
    ],
  },
  steps: [
    {
      title: 'Put a label on the box',
      md: '[[generics|Generics]] let you write `Menu` once with a [[type parameter]], `T`, and fill it in when you use it: a `Menu<Drink>` holds drinks and a `Menu<Pastry>` holds pastries. `Drink` here is the [[type argument]]. The compiler checks every call, so adding a pastry to a `Menu<Drink>` is a compile error and reading from it needs no cast. That is the labeled box: you never open it to check what is inside.',
      diagram: { kind: 'uml', diagram: plainMenuDiagram, caption: 'One Menu class with a type parameter T.', title: 'Menu with a type parameter' },
    },
    {
      title: 'Bound the type to use its methods',
      md: "Inside `Menu`, a plain `T` could be any object, so the compiler won't let you call `priceCents()` on it. Declaring `T extends MenuItem` makes it a [[bounded type|bounded type parameter]]: only types that implement `MenuItem` fit, and in return `Menu` may call any `MenuItem` method on its items. The same idea gives `<T extends Comparable<T>>`, which lets a [[generic method]] call `compareTo` to find a maximum. A `Menu<String>` is now a compile error, which is exactly what you want.",
      diagram: { kind: 'uml', diagram: menuDiagram, stage: 1, caption: 'The bound T extends MenuItem, drawn as a dependency on MenuItem.', title: 'Menu bounded by MenuItem' },
    },
    {
      title: 'Read with extends, write with super',
      md: 'A `List<Drink>` is not a `List<MenuItem>`, even though every drink is a menu item. That rule is called [[invariance]], and it bites when a method takes a collection, so loosen the parameter with a [[wildcard]]. The rule of thumb is [[pecs|Producer Extends, Consumer Super (PECS)]]: `addAll(Collection<? extends T>)` only reads from its argument, and `copyTo(Collection<? super T>)` only writes into it. Follow the flowchart to pick one.',
      diagram: {
        kind: 'decision',
        tree: pecsTree,
        title: 'Which wildcard for a collection parameter?',
        caption: 'Ask what the method does with the collection it receives.',
      },
      callout: {
        tone: 'intuition',
        md: 'If a `List<Drink>` could be passed as a `List<MenuItem>`, the method could add a croissant to it, and your list of drinks would hold a pastry. Invariance stops that. `? extends` lets a method read safely because it forbids adding.',
      },
    },
    {
      title: 'The label comes off at run time',
      md: 'Generics exist for the compiler. After checking every use, it removes the type arguments, which is called [[type erasure]]: at run time a `Menu<Drink>` and a `Menu<Pastry>` are both plain `Menu` objects of one class. That is why you cannot write `new T()`, test `instanceof Menu<Drink>`, or create a `T[]` array. The safety you get is entirely at compile time, so never switch it off with a cast or a [[raw type]].',
      diagram: { kind: 'visualizer', id: 'object-memory', preset: erasurePreset, caption: 'Step through: two typed variables, two plain Menu objects, one Class.' },
      callout: {
        tone: 'simplification',
        md: 'The picture shows the drink inside the menu\'s items field. Really, `items` points at a separate `ArrayList` object, which holds the reference to the drink.',
      },
    },
  ],
  example: {
    intro: 'Five files: the `MenuItem` interface, two records that implement it, the generic `Menu`, and a driver that mixes them. Turn on line notes for the reasoning behind each line.',
    files: unitFiles(`${U}/example`, { order: EXAMPLE_ORDER }),
    mainClass: 'dailygrind.menu.Main',
    lineNotes: {
      'dailygrind/menu/MenuItem.java:4': 'The bound for Menu. Anything that implements MenuItem can go on a menu.',
      'dailygrind/menu/Drink.java:6': "The record's accessors, name() and priceCents(), implement MenuItem's two methods.",
      'dailygrind/menu/Drink.java:7': 'A compact constructor validates the values before the record exists.',
      'dailygrind/menu/Menu.java:10': 'T is the type parameter. extends MenuItem bounds it, so Menu may call MenuItem methods on any T.',
      'dailygrind/menu/Menu.java:11': 'A List<T>: inside a Menu<Drink>, the compiler treats it as a list of drinks.',
      'dailygrind/menu/Menu.java:18': '? extends T: more only produces items, so a List<Drink> can feed a Menu<MenuItem>.',
      'dailygrind/menu/Menu.java:25': '? super T: target only consumes items, so drinks can go into a List<MenuItem> or a List<Object>.',
      'dailygrind/menu/Menu.java:32': 'Allowed only because of the bound. With a plain T, priceCents() would not compile.',
      'dailygrind/menu/Menu.java:40': 'List.copyOf returns an unmodifiable copy, so callers cannot change the menu through it.',
      'dailygrind/menu/Main.java:9': 'The diamond <> lets the compiler infer Drink from the declared type.',
      'dailygrind/menu/Main.java:12': 'Uncomment this line and the compiler stops you: a Menu<Drink> takes only drinks.',
      'dailygrind/menu/Main.java:18': 'drinks.items() is a List<Drink>, which fits Collection<? extends MenuItem>.',
      'dailygrind/menu/Main.java:22': 'board is a List<MenuItem>, which fits Collection<? super Drink>.',
      'dailygrind/menu/Main.java:24': 'No cast: cheapest() on a Menu<Drink> returns an Optional<Drink>.',
      'dailygrind/menu/Main.java:28': 'Prints true. After type erasure, both menus are instances of the same Menu class.',
    },
    output: unitOutput(`${U}/example`),
    notes: [
      {
        tone: 'javaNote',
        md: 'Drink and Pastry are [[record|records]], standard since Java 16, and the diamond `<>` dates from Java 7. Go deeper shows the classic form of both for older interview environments.',
      },
    ],
  },
  beforeAfter: {
    intro: 'Take the two sections written both ways: one class per item type, and one generic `Menu<T extends MenuItem>`. Then apply the same change request to each.',
    changeRequest: '"The website wants every section to list its items at or below a given price."',
    before,
    beforeChanged,
    after,
    afterChanged,
    filesTouched: { before: countTouched(before, beforeChanged), after: countTouched(after, afterChanged) },
    summary:
      'Before, the feature is written twice: `DrinkMenu.java` and `PastryMenu.java` both change, plus the test. After, `Menu.java` gains one `atMost` method that every section shares, plus the test.',
  },
  exerciseId: 'generics-in-memory-repository',
  visualizerIds: ['object-memory'],
  tryIt:
    'Daily Grind keeps customers and tables in two copies of the same repository class. Replace both with one generic `InMemoryRepository<T, ID>` that stores anything with an id. The tests save customers keyed by `String` and tables keyed by `Integer` in the very same class.',
  whenToUse: {
    useWhen: [
      'The same logic works for many types and only the type changes: repositories, menus, caches, result wrappers.',
      'You want the compiler to catch mix-ups, such as a pastry in a drinks list, instead of finding them at run time.',
      'The code must call something on its type parameter. Add a bound, such as `T extends MenuItem`.',
    ],
    avoidWhen: [
      'Only one type will ever use the class. A plain `DrinkMenu` is easier to read.',
      'The types need different behavior. That is polymorphism through an interface, not a type parameter.',
      'The signature needs three or more type parameters and nested wildcards. Readers give up, so simplify the design.',
    ],
    costs: [
      'Angle brackets and wildcards make signatures harder to read.',
      'Type erasure rules out `new T()`, `instanceof Menu<Drink>` and generic arrays.',
      'Type arguments must be objects, so an `int` id becomes an `Integer`, with the small cost of [[autoboxing]].',
    ],
    alternatives: [
      'One small class per type, when a second type is unlikely. Generify when the second copy appears.',
      'An interface such as `MenuItem` on its own, when callers never need the exact type back.',
      '`Object` with casts, which is how Java looked before Java 5. Avoid it in new code.',
    ],
    comparison: {
      caption: 'Three ways to reuse one menu class across item types.',
      columns: ['Approach', 'Mix-ups caught', 'Adding an item type', 'Casts needed'],
      rows: [
        ['One class per type', 'At compile time', 'Copy the whole class', 'None'],
        ['One class of Object', 'At run time, as a ClassCastException', 'Nothing to copy', 'On every read'],
        ['One generic class', 'At compile time', 'Nothing to copy', 'None'],
      ],
    },
  },
  inTheJdk: [
    {
      api: '`List<E>` and the collections framework',
      explanation: 'Every collection in the Java Development Kit (JDK) is generic: `List<Order>`, `Map<String, Customer>`. Since Java 5 the compiler checks what goes in, so reading needs no cast.',
    },
    {
      api: '`Collections.max`',
      explanation: 'Its signature is `<T extends Object & Comparable<? super T>> T max(Collection<? extends T> coll)`: a bounded type parameter and both kinds of wildcard in one line.',
    },
    {
      api: '`Collections.copy`',
      explanation: '`copy(List<? super T> dest, List<? extends T> src)` is PECS exactly: it reads from `src` and writes into `dest`.',
    },
  ],
  interview: {
    whenToMention:
      'Bring generics up when two classes in your design differ only by type, most often repositories: one `InMemoryRepository<T, ID>` instead of one repository per entity. Mention a bound when the generic code calls a method on its type, and a wildcard when a method takes a collection from callers.',
    sayItLikeThis: [
      "Every entity needs save, find and delete, so I'll write one `InMemoryRepository<T, ID>` and bound `T` by an `Identifiable<ID>` interface, so the repository can ask each item for its id.",
      "This method only reads from the list, so I'll take a `List<? extends MenuItem>`. Callers can then pass a list of drinks or of pastries.",
      "Generics are checked at compile time and erased at run time, so I can't write `new T()`. I'd pass in a factory instead.",
    ],
    followUps: [
      {
        q: 'Why is a List<Drink> not a List<MenuItem>?',
        a: 'If it were, code holding it as a List<MenuItem> could add a pastry into what is really a list of drinks. Generics are invariant to stop that, and `List<? extends MenuItem>` lets you read safely without adding.',
      },
      {
        q: 'What is type erasure, and what does it stop you doing?',
        a: 'The compiler checks generic types, then removes them, so at run time there is one Menu class. You cannot call `new T()`, create a `T[]`, or test `instanceof Menu<Drink>`; pass a `Class<T>` or a factory when you need the type.',
      },
      {
        q: 'When do you use ? extends, and when ? super?',
        a: 'Producer Extends, Consumer Super: `? extends T` when you only read T values out, `? super T` when you only put T values in. If you do both, use the plain type.',
      },
    ],
    redFlags: [
      'Raw types, such as `List` with no type argument.',
      'A cast that silences a generics warning, with no comment saying why it is safe.',
      'One copy of the same class per entity type.',
      'Generic signatures so nested that nobody in the room can read them.',
    ],
  },
  mistakes: [
    'Using a raw type, as in `List orders = new ArrayList();`. The compiler stops checking the elements, and the mix-ups come back as run-time casts.',
    'Expecting a `List<Drink>` to fit where a `List<MenuItem>` is required. Generics are invariant, so take a `List<? extends MenuItem>` instead.',
    'Leaving out the bound and casting instead, as in `((MenuItem) item).priceCents()`. Write `T extends MenuItem` and the cast disappears.',
    'Trying to write `new T()` or `new T[10]`. Erasure removes T at run time, so pass a `Supplier<T>` or a `Class<T>`.',
    'Using a primitive as a type argument, as in `Repository<Table, int>`. Type arguments must be objects, so use `Integer`.',
  ],
  quiz: [
    {
      kind: 'predictOutput',
      id: 'ge-q1',
      prompt: 'What does this print?',
      snippetId: 'generics-erasure',
      distractors: ['false\nArrayList', 'true\nArrayList<String>', 'false\nArrayList<String>'],
      distractorWhy: [
        'Both lists are ArrayList objects, and erasure leaves one ArrayList class at run time, so the classes are the same.',
        'The class name carries no type argument. After erasure there is no ArrayList<String> class, only ArrayList.',
        'There is one ArrayList class for every list, and its simple name is just ArrayList.',
      ],
      why: 'Type erasure removes String and Integer after compiling, so both objects have the class ArrayList, and getSimpleName() returns the name without angle brackets.',
    },
    {
      kind: 'predictOutput',
      id: 'ge-q2',
      prompt: 'The bound lets `max` call `compareTo`. What does this print?',
      snippetId: 'generics-max',
      distractors: ['7\nmocha', '11\namericano', '11\nlatte'],
      distractorWhy: [
        'max keeps the largest element it has seen, not the last one, so 11 beats 7.',
        'Strings compare alphabetically, not by length. americano starts with a, so it is the smallest.',
        'm comes after l in the alphabet, so mocha is larger than latte.',
      ],
      why: 'Integers compare by value, so 11 wins. Strings compare alphabetically, and mocha comes after latte and americano.',
    },
    {
      kind: 'single',
      id: 'ge-q3',
      prompt: 'Which line does not compile?',
      options: [
        {
          text: '`List<MenuItem> items = new ArrayList<Drink>();`',
          correct: true,
          why: 'Generics are invariant: an ArrayList<Drink> is not a List<MenuItem>, even though every Drink is a MenuItem.',
        },
        {
          text: '`List<? extends MenuItem> items = new ArrayList<Drink>();`',
          correct: false,
          why: 'The wildcard accepts a list of any subtype of MenuItem, so this compiles. You can read MenuItem values from it, but not add to it.',
        },
        { text: '`List<MenuItem> items = new ArrayList<>();`', correct: false, why: 'The diamond infers ArrayList<MenuItem> from the declared type.' },
        { text: '`Menu<Drink> drinks = new Menu<>();`', correct: false, why: 'Drink implements MenuItem, so it satisfies the bound T extends MenuItem.' },
      ],
    },
    {
      kind: 'single',
      id: 'ge-q4',
      prompt:
        "A method copies today's specials into a list the caller provides, which may be a `List<Drink>`, a `List<MenuItem>` or a `List<Object>`. Which parameter type fits?",
      options: [
        {
          text: '`List<? super Drink>`',
          correct: true,
          why: 'The method only writes drinks into the list, so the list is a consumer. Consumer Super accepts all three lists.',
        },
        {
          text: '`List<? extends Drink>`',
          correct: false,
          why: 'The compiler cannot know the exact element type of such a list, so it refuses to let you add drinks to it.',
        },
        { text: '`List<Drink>`', correct: false, why: 'Invariance rejects a List<MenuItem> or a List<Object> here.' },
        { text: '`List<Object>`', correct: false, why: 'Invariance rejects a List<Drink> and a List<MenuItem>, and the type says nothing about drinks.' },
      ],
    },
    {
      kind: 'multi',
      id: 'ge-q5',
      prompt: 'Inside `class Menu<T extends MenuItem>`, which of these does type erasure rule out?',
      options: [
        { text: '`T fresh = new T();`', correct: true, why: 'At run time T is gone, so Java cannot know which class to construct.' },
        {
          text: '`if (other instanceof Menu<Drink>)`',
          correct: true,
          why: 'The type argument does not exist at run time, so the check cannot be made. `instanceof Menu<?>` is allowed.',
        },
        { text: '`T[] slots = new T[10];`', correct: true, why: 'Creating an array needs the element class at run time, which erasure removed.' },
        {
          text: '`item.priceCents()` on a `T item`',
          correct: false,
          why: 'The bound makes this legal. Erasure turns T into MenuItem, so the call works at run time too.',
        },
        {
          text: 'A field declared as `List<T> items`',
          correct: false,
          why: 'Fields, parameters and return types can use T freely. Only run-time uses of T are blocked.',
        },
      ],
    },
  ],
  takeaways: [
    'Generics turn mix-ups into compile errors and remove casts: write the class once, fill in the type when you use it.',
    'Bound a type parameter when the code must call its methods, and use ? extends to read and ? super to write.',
    'Type arguments are erased at run time, so generics check your code but never change what it does.',
  ],
  deeper: [
    {
      title: 'type erasure in more detail',
      blocks: [
        {
          kind: 'prose',
          md: "The compiler replaces each type parameter with its bound, `MenuItem` for `Menu`'s `T` and `Object` when there is no bound, then inserts the casts you would have written by hand. One `Menu.class` serves every `Menu<...>`. When you truly need the type at run time, ask for it: a `Class<T>` parameter, or a `Supplier<T>` that creates instances.",
        },
        {
          kind: 'prose',
          md: 'Erasure also explains a confusing compile error. Two methods `print(List<String>)` and `print(List<Integer>)` cannot live in one class, because after erasure they have the same signature.',
        },
      ],
    },
    {
      title: 'raw types, and the classic forms',
      blocks: [
        {
          kind: 'prose',
          md: 'Before Java 5 there were no generics: collections held `Object`, and every read needed a cast. That style survives as the [[raw type]], a generic class used with no type argument, which compiles with an unchecked warning and switches the checking off. The [[diamond operator|diamond]] arrived in Java 7, so older code writes `new Menu<Drink>()` in full.',
        },
        {
          kind: 'prose',
          md: '[[record|Records]] arrived in Java 16. Here is `Drink` as a classic final class: the fields, constructor, accessors, `equals`, `hashCode` and `toString` that the record generates for you.',
        },
        { kind: 'code', files: unitFiles(`${U}/deeper-classic`, { order: ['Drink.java', 'MenuItem.java'] }), runnable: false, caption: 'Drink without records.' },
      ],
    },
    {
      title: 'generic methods and Comparable<? super T>',
      blocks: [
        {
          kind: 'prose',
          md: 'A [[generic method]] declares its own type parameter before the return type, as in `static <T extends Comparable<T>> T max(List<T> items)`. The compiler infers `T` from the argument, so `max(List.of(3, 11, 7))` needs no angle brackets at the call. The JDK\'s own `Collections.max` writes the bound as `Comparable<? super T>`, which also accepts a class that inherits `compareTo` from its parent.',
        },
      ],
    },
    {
      title: 'thread safety',
      blocks: [
        {
          kind: 'prose',
          md: 'Generics change nothing about threads. `Menu` wraps an `ArrayList` and an in-memory repository wraps a `LinkedHashMap`, so neither is [[thread-safe]]. Share one between threads and you need a lock or a concurrent collection such as `ConcurrentHashMap` (lesson 9.8).',
        },
      ],
    },
  ],
  flashcards: [
    { front: 'What does a type parameter do?', back: 'It is a placeholder, such as T in Menu<T>, filled in by a type argument when the class is used, so the compiler can check every call.' },
    { front: 'Why write T extends MenuItem?', back: 'A bounded type parameter accepts only MenuItem types, and in return the code may call MenuItem methods on any T.' },
    { front: 'What does PECS stand for?', back: 'Producer Extends, Consumer Super: ? extends T for a collection you only read from, ? super T for one you only write into.' },
    { front: 'Is a List<Drink> a List<MenuItem>?', back: 'No. Generics are invariant, or code could add a pastry to a list of drinks. Use List<? extends MenuItem> to read.' },
    { front: 'What is type erasure?', back: 'The compiler checks generic types, then removes them, so at run time Menu<Drink> and Menu<Pastry> are one Menu class.' },
    { front: 'Name three things erasure rules out.', back: 'new T(), new T[10], and instanceof Menu<Drink>.' },
    { front: "Why is a Table's id an Integer, not an int?", back: 'Type arguments must be reference types, so the interface is Identifiable<Integer>. Java boxes int values automatically.' },
  ],
  glossaryTerms: [
    'generics',
    'type-parameter',
    'type-argument',
    'bounded-type',
    'generic-method',
    'wildcard',
    'pecs',
    'invariance',
    'type-erasure',
    'raw-type',
    'diamond-operator',
    'autoboxing',
    'type-safety',
    'repository',
    'record',
    'thread-safe',
  ],
  related: ['collections', 'repositories', 'lambdas-streams', 'program-to-interface', 'immutability-records'],
};

export default genericsLesson;
