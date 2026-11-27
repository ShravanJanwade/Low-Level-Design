import type { PatternScenePreset, StandardLesson, UmlDiagram } from '../types';
import { countTouched, unitFile, unitFiles, unitOutput } from '../java';

const U = 'lessons/lesson-5-5-builder';

const finalField = (name: string, type: string) => ({ visibility: '-' as const, name, type, isFinal: true });

/** The pain: one class, six constructors, each passing defaults to the next. */
const telescopingDiagram: UmlDiagram = {
  classes: [
    {
      id: 'order',
      name: 'DrinkOrder',
      kind: 'class',
      x: 2,
      y: 2,
      fields: [
        finalField('drink', 'String'),
        finalField('size', 'Size'),
        finalField('milk', 'Milk'),
        finalField('shots', 'int'),
        finalField('syrup', 'String'),
        finalField('extraHot', 'boolean'),
        finalField('decaf', 'boolean'),
      ],
      methods: [
        { visibility: '+', name: 'DrinkOrder', params: 'String', returns: '' },
        { visibility: '+', name: 'DrinkOrder', params: 'String, Size', returns: '' },
        { visibility: '+', name: 'DrinkOrder', params: 'String, Size, Milk', returns: '' },
        { visibility: '+', name: 'DrinkOrder', params: 'String, Size, Milk, int', returns: '' },
        { visibility: '+', name: 'DrinkOrder', params: 'String, Size, Milk, int, String', returns: '' },
        { visibility: '+', name: 'DrinkOrder', params: 'String, Size, Milk, int, String, boolean, boolean', returns: '' },
        { visibility: '+', name: 'label', params: '', returns: 'String' },
      ],
    },
  ],
  relations: [],
  stages: [{ caption: 'Six constructors, each passing defaults to the next.', add: ['order'], focus: ['order'] }],
};

/** The Builder structure: the builder collects options, build() checks them and creates the immutable product. */
export const builderDiagram: UmlDiagram = {
  classes: [
    {
      id: 'builder',
      name: 'DrinkOrder.Builder',
      kind: 'class',
      x: 2,
      y: 2,
      fields: [
        finalField('drink', 'String'),
        { visibility: '-', name: 'size', type: 'Size' },
        { visibility: '-', name: 'milk', type: 'Milk' },
        { visibility: '-', name: 'shots', type: 'int' },
        { visibility: '-', name: 'syrup', type: 'String' },
        { visibility: '-', name: 'extraHot', type: 'boolean' },
        { visibility: '-', name: 'decaf', type: 'boolean' },
      ],
      methods: [
        { visibility: '+', name: 'size', params: 'size: Size', returns: 'Builder' },
        { visibility: '+', name: 'milk', params: 'milk: Milk', returns: 'Builder' },
        { visibility: '+', name: 'shots', params: 'shots: int', returns: 'Builder' },
        { visibility: '+', name: 'syrup', params: 'syrup: String', returns: 'Builder' },
        { visibility: '+', name: 'extraHot', params: '', returns: 'Builder' },
        { visibility: '+', name: 'decaf', params: '', returns: 'Builder' },
        { visibility: '+', name: 'build', params: '', returns: 'DrinkOrder' },
      ],
    },
    {
      id: 'order',
      name: 'DrinkOrder',
      kind: 'class',
      x: 52,
      y: 2,
      fields: [
        finalField('drink', 'String'),
        finalField('size', 'Size'),
        finalField('milk', 'Milk'),
        finalField('shots', 'int'),
        finalField('syrup', 'String'),
        finalField('extraHot', 'boolean'),
        finalField('decaf', 'boolean'),
      ],
      methods: [
        { visibility: '-', name: 'DrinkOrder', params: 'builder: Builder', returns: '' },
        { visibility: '+', name: 'builder', params: 'drink: String', returns: 'Builder', isStatic: true },
        { visibility: '+', name: 'label', params: '', returns: 'String' },
      ],
    },
    {
      id: 'size',
      name: 'Size',
      kind: 'enum',
      x: 52,
      y: 40,
      constants: ['SMALL', 'MEDIUM', 'LARGE'],
      fields: [finalField('maxShots', 'int')],
      methods: [
        { visibility: '+', name: 'maxShots', params: '', returns: 'int' },
        { visibility: '+', name: 'label', params: '', returns: 'String' },
      ],
    },
  ],
  relations: [
    { id: 'r-creates', from: 'builder', to: 'order', kind: 'dependency', label: 'creates' },
    { id: 'r-asks', from: 'builder', to: 'size', kind: 'dependency', label: 'asks maxShots()' },
  ],
  stages: [
    { caption: 'DrinkOrder.Builder: one named step per option, each returning the builder.', add: ['builder'], focus: ['builder'] },
    { caption: 'build() calls the private constructor of DrinkOrder, the immutable product.', add: ['order', 'r-creates'], focus: ['order', 'r-creates'] },
    { caption: 'build() checks the combination, asking the Size for its maxShots().', add: ['size', 'r-asks'], focus: ['size', 'r-asks'] },
  ],
};

const builderLines = (size: string, milk: string, shots: number, syrup: string, extraHot: boolean): string[] => [
  'drink: "Mocha"',
  `size: ${size}`,
  `milk: ${milk}`,
  `shots: ${shots}`,
  `syrup: ${syrup}`,
  `extraHot: ${extraHot}`,
  'decaf: false',
];

/** Step 5: one builder, one call at a time, then build() checks and creates. */
export const builderScene: PatternScenePreset = {
  title: 'Assembling a mocha',
  nodes: [
    { id: 'main', label: 'main : Main', x: 2, y: 12 },
    { id: 'builder', label: 'b : DrinkOrder.Builder', lines: builderLines('MEDIUM', 'WHOLE', 1, 'null', false), x: 36, y: 3 },
    {
      id: 'mocha',
      label: 'mocha : DrinkOrder',
      lines: ['drink: "Mocha"', 'size: LARGE', 'milk: OAT', 'shots: 2', 'syrup: "hazelnut"', 'extraHot: true', 'decaf: false'],
      x: 80,
      y: 3,
    },
  ],
  links: [
    { id: 'l-builder', from: 'main', to: 'builder' },
    { id: 'l-made', from: 'builder', to: 'mocha', dashed: true, label: 'creates' },
    { id: 'l-mocha', from: 'main', to: 'mocha', via: [[9, 28], [90, 28]] },
  ],
  steps: [
    {
      caption: 'builder("Mocha") returns a new builder. It already holds a default for every option, and no DrinkOrder exists yet.',
      code: 'DrinkOrder.Builder b = DrinkOrder.builder("Mocha");',
      add: ['builder', 'l-builder'],
      focus: ['builder'],
    },
    {
      caption: 'size(LARGE) changes one field and returns the same builder. Returning this is what lets the next call chain onto it.',
      code: 'b.size(Size.LARGE);',
      update: { builder: { lines: builderLines('LARGE', 'WHOLE', 1, 'null', false) } },
      signals: [
        { path: ['main', 'builder'], label: 'size(LARGE)' },
        { path: ['builder', 'main'], label: 'this', back: true, wave: 1 },
      ],
    },
    {
      caption: 'Each call names its option, so nobody passes a default or wonders what a bare 2 means.',
      code: 'b.milk(Milk.OAT).shots(2);',
      update: { builder: { lines: builderLines('LARGE', 'OAT', 2, 'null', false) } },
      signals: [
        { path: ['main', 'builder'], label: 'milk(OAT)' },
        { path: ['builder', 'main'], back: true, wave: 1 },
        { path: ['main', 'builder'], label: 'shots(2)', wave: 2 },
        { path: ['builder', 'main'], back: true, wave: 3 },
      ],
    },
    {
      caption: 'The syrup and extra hot go in the same way. The builder is still only a collection of choices.',
      code: 'b.syrup("hazelnut").extraHot();',
      update: { builder: { lines: builderLines('LARGE', 'OAT', 2, '"hazelnut"', true) } },
      signals: [
        { path: ['main', 'builder'], label: 'syrup("hazelnut")' },
        { path: ['builder', 'main'], back: true, wave: 1 },
        { path: ['main', 'builder'], label: 'extraHot()', wave: 2 },
        { path: ['builder', 'main'], back: true, wave: 3 },
      ],
    },
    {
      caption: 'build() checks the combination first: two shots fit a large cup. Only then does the private constructor copy every value into a final field of the new DrinkOrder.',
      code: 'DrinkOrder mocha = b.build();',
      add: ['mocha', 'l-made', 'l-mocha'],
      badges: { builder: '2 shots fit a large cup' },
      signals: [
        { path: ['main', 'builder'], label: 'build()' },
        { path: ['builder', 'mocha'], wave: 1 },
        { path: ['mocha', 'main'], label: 'mocha', back: true, wave: 2 },
      ],
    },
    {
      caption: 'The builder can keep changing. The mocha it already built does not, because its fields are final copies.',
      code: 'b.size(Size.SMALL).shots(3);',
      remove: ['l-made'],
      update: { builder: { lines: builderLines('SMALL', 'OAT', 3, '"hazelnut"', true) } },
      badges: { mocha: 'still large, 2 shots' },
      signals: [
        { path: ['main', 'builder'], label: 'size(SMALL)' },
        { path: ['builder', 'main'], back: true, wave: 1 },
        { path: ['main', 'builder'], label: 'shots(3)', wave: 2 },
        { path: ['builder', 'main'], back: true, wave: 3 },
      ],
    },
    {
      caption: 'Now build() finds three shots in a small cup and throws IllegalStateException. No second DrinkOrder is ever created.',
      code: 'b.build(); // throws IllegalStateException',
      badges: { builder: '3 shots > 2 for small' },
      signals: [
        { path: ['main', 'builder'], label: 'build()' },
        { path: ['builder', 'main'], label: 'throws', back: true, wave: 1 },
      ],
    },
  ],
};

const DRINK_ORDER = ['DrinkOrder.java', 'HouseDrinks.java', 'Kiosk.java', 'Size.java', 'Milk.java', 'DrinkOrderTest.java'];

const before = unitFiles(`${U}/before`, { order: DRINK_ORDER });
const beforeChanged = unitFiles(`${U}/before-changed`, { order: DRINK_ORDER });
const after = unitFiles(`${U}/after`, { order: DRINK_ORDER });
const afterChanged = unitFiles(`${U}/after-changed`, { order: DRINK_ORDER });

export const builderLesson: StandardLesson = {
  id: 'builder',
  module: 'm5',
  order: 5,
  number: '5.5',
  title: 'Builder, or assembling an object one named step at a time',
  idea: "A builder collects an object's options through named steps, checks the whole combination in build(), and hands back an immutable object, so long constructor calls stop being guesswork.",
  minutes: 13,
  prerequisites: ['classes-objects', 'immutability-records', 'design-patterns-intro'],
  outcomes: [
    'Spot telescoping constructors and long argument lists that call for a builder.',
    'Write a static nested Builder that checks the combination in build() and returns an immutable object.',
    'Explain in an interview when a builder earns its place, and when a constructor or a record is enough.',
  ],
  analogy: {
    title: 'A custom sandwich, one choice at a time',
    body: "At a sandwich counter you don't recite eleven choices in a fixed order. You pick the bread, then the filling, then the extras, and the person behind the counter notes each choice as you make it.\n\nOnly when you say \"that's it\" do they check that it all works together and wrap the sandwich. A builder is that counter: one named choice per call, and one final check before anything is handed over.",
  },
  pain: {
    story:
      "Daily Grind's drinks have grown options: size, milk, shots, a syrup, extra hot and decaf. `DrinkOrder` answers with six constructors, each adding a parameter and passing defaults to the next. This shape is called a [[telescoping constructor]]. It works, and the tests pass.",
    code: unitFiles(`${U}/pain`, { order: ['DrinkOrder.java', 'Main.java', 'Size.java', 'Milk.java'] }),
    changeRequest: '"Customers can now add two syrups, such as vanilla and caramel."',
    hurts: [
      'Read `new DrinkOrder("Mocha", Size.LARGE, Milk.OAT, 2, null, false, true)` aloud: is that mocha extra hot or decaf? Run the code: the customer asked for extra hot and got decaf, because two booleans swapped places and it still compiled.',
      'Java has no named or default parameters, so asking for decaf means passing every option before it, defaults included: `2, null, false`.',
      'Two syrups means changing the syrup parameter of the constructors, and every call that passes a syrup has to change with it.',
    ],
  },
  steps: [
    {
      title: 'Count the constructors',
      md: 'Each constructor in the chain takes one more parameter and calls the next with a default, so `new DrinkOrder("Flat white")` means medium, whole milk and one shot. The shape is safe: the last constructor checks every value before the object exists. The trouble is the call site. Past four or five parameters nobody can read it, and two arguments of the same type can swap places without a compiler error.',
      diagram: { kind: 'uml', diagram: telescopingDiagram, caption: 'Six constructors, each passing defaults to the next.', title: 'DrinkOrder with telescoping constructors' },
    },
    {
      title: 'Give every option a name',
      md: 'A builder is a separate object with one method per option: `size`, `milk`, `shots`, `syrup`, `extraHot` and `decaf`. It lives inside `DrinkOrder` as a static nested class, `DrinkOrder.Builder`, and you get one from `DrinkOrder.builder("Mocha")`, which takes the only required value. Each method stores its value and returns the same builder, so the calls chain into a [[fluent interface]]. Defaults live in the builder\'s fields, so nobody passes them.',
      diagram: {
        kind: 'uml',
        diagram: builderDiagram,
        stage: 0,
        caption: '`DrinkOrder.Builder` plays the builder role: one named step per option, each returning the builder.',
        title: 'The builder and its steps',
      },
      callout: {
        tone: 'intuition',
        md: 'Setters on `DrinkOrder` would read just as well, but they leave a half-set drink lying around and keep it [[mutable]] forever. A builder gives you the named steps without either problem.',
      },
    },
    {
      title: 'Hand back an immutable drink',
      md: "`build()` passes the builder to a private constructor, and `DrinkOrder` copies each value into a `private final` field. There are no setters, so a built drink is [[immutable]]: the barista's screen and the receipt can share it safely. Because the constructor is private, the builder is the only way to make one. A list field needs one more step: copy it with `List.copyOf`, a [[defensive copy]], so the builder and the built drink never share it.",
      diagram: {
        kind: 'uml',
        diagram: builderDiagram,
        stage: 1,
        caption: '`DrinkOrder` plays the product role: final fields and a private constructor that only the builder calls.',
        title: 'The builder and the product it creates',
      },
    },
    {
      title: 'Check the whole drink in build()',
      md: 'Check a single value as soon as it arrives, so `shots(-1)` fails on the line that made the mistake. That is [[fail fast]]. Rules that compare two values have to wait: in `.shots(3).size(Size.SMALL)` the size arrives last, so only `build()` sees the whole drink. If the combination breaks a rule, `build()` throws an [[IllegalStateException]] and no half-checked `DrinkOrder` ever exists.',
      diagram: {
        kind: 'uml',
        diagram: builderDiagram,
        stage: 2,
        caption: '`build()` asks the `Size` for its `maxShots()` before it creates anything.',
        title: 'Builder, product and the rule build() checks',
      },
    },
    {
      title: 'Watch it run',
      md: 'Each call changes one field of the builder and returns the builder itself. Nothing becomes a `DrinkOrder` until `build()` has checked the combination. Afterwards the builder can keep changing, and the drink it already built stays exactly as it was.',
      diagram: { kind: 'visualizer', id: 'builder-assembly', preset: builderScene, caption: 'One builder, one call at a time, then build() checks and creates.' },
    },
  ],
  example: {
    intro: 'Four files: `DrinkOrder` with its nested `Builder`, the two enums, and a driver that builds three drinks. Turn on line notes for the reasoning behind each line.',
    files: unitFiles(`${U}/example`, { order: ['DrinkOrder.java', 'Size.java', 'Milk.java', 'Main.java'] }),
    mainClass: 'dailygrind.drinks.Main',
    lineNotes: {
      'dailygrind/drinks/DrinkOrder.java:7': 'final: nobody can subclass DrinkOrder and add a setter back.',
      'dailygrind/drinks/DrinkOrder.java:8': 'Every field is private and final. Once built, a drink never changes.',
      'dailygrind/drinks/DrinkOrder.java:16': 'The constructor is private and takes the builder, so build() is the only way to get a DrinkOrder.',
      'dailygrind/drinks/DrinkOrder.java:26': 'A static factory method takes the one required value. Everything else has a default.',
      'dailygrind/drinks/DrinkOrder.java:46': 'A static nested class needs no DrinkOrder object to exist, and it may call the private constructor.',
      'dailygrind/drinks/DrinkOrder.java:48': 'Defaults live here, in one place, instead of in a chain of constructors.',
      'dailygrind/drinks/DrinkOrder.java:59': 'Each step checks its own value, stores it, and returns the same builder so calls can chain.',
      'dailygrind/drinks/DrinkOrder.java:70': 'A single bad value fails right away, on the line that caused it.',
      'dailygrind/drinks/DrinkOrder.java:93': 'A rule that compares two values waits for build(), because the size may arrive after the shots.',
      'dailygrind/drinks/DrinkOrder.java:98': 'Only a drink that passed every check gets created.',
      'dailygrind/drinks/Size.java:7': 'Each size knows its own limit, so build() asks the enum instead of hard-coding numbers.',
      'dailygrind/drinks/Main.java:7': 'The required value first, then only the options this drink needs, each one named.',
      'dailygrind/drinks/Main.java:16': 'No options at all: every default applies.',
      'dailygrind/drinks/Main.java:18': 'Shots before size: the builder does not care about the order, because build() checks at the end.',
    },
    output: unitOutput(`${U}/example`),
  },
  beforeAfter: {
    intro: 'Here are the drinks written both ways, each with its tests: telescoping constructors, and a builder. Then the same change request lands on each.',
    changeRequest: '"Customers can now add two syrups, such as vanilla and caramel."',
    before,
    beforeChanged,
    after,
    afterChanged,
    filesTouched: { before: countTouched(before, beforeChanged), after: countTouched(after, afterChanged) },
    summary:
      'Before, the syrup parameter becomes a list in the constructors, so `HouseDrinks`, `Kiosk` and the test change at every call that passes a syrup. After, `syrup("vanilla")` keeps its shape and simply adds to a list inside the builder, so only `DrinkOrder` and its test change.',
  },
  exerciseId: 'builder-order',
  visualizerIds: ['builder-assembly'],
  tryIt:
    "Daily Grind's `Order` is ready except for its builder. Write `Order.Builder`: a customer name to start, named steps for items, a pickup time, a table and a note, and a `build()` that rejects an empty order or a table order with a pickup time. Design checks confirm that a built order can never change. The animation replays the drink builder one call at a time.",
  whenToUse: {
    useWhen: [
      'An object has several optional settings, so constructor calls grow long and positional.',
      'Some settings depend on each other, and the combination must be checked before the object exists.',
      'The result should be immutable, but it is easier to assemble step by step.',
    ],
    avoidWhen: [
      'The object has two or three required values. A constructor, or a [[record]], says it in one line.',
      'Most callers need the same few combinations. A few well-named [[static-factory-method|static factory methods]] read better, such as `DrinkOrder.flatWhite()`.',
      'You only need a copy with one value changed. A [[with-method|with method]] on the object does that without a second class.',
    ],
    costs: [
      'A second class that repeats every field of the product, and one more place to update when a field is added.',
      'The compiler checks only what goes into `builder(...)`. Every other rule is checked at run time, in `build()`.',
      'A builder is mutable and not [[thread-safe]], so keep each one inside one method or one thread.',
    ],
    alternatives: [
      'A constructor or a record, for a few required values.',
      'Named static factory methods, for a handful of common combinations.',
      'A [[parameter object]], when a group of values always travels together.',
    ],
    comparison: {
      caption: 'Four ways to make a drink with many options, compared.',
      columns: ['Approach', 'Reading a call', 'Checking a combination', 'The result'],
      rows: [
        ['Telescoping constructors', 'Positional: 2, null, false, true', 'In the last constructor', 'Immutable'],
        ['No-argument constructor and setters', 'Named, one setter per line', 'No single moment to check', 'Mutable, and can be half-set'],
        ['Builder', 'Named, chained steps', 'In build(), before the object exists', 'Immutable'],
        ['Record', 'Positional, every value required', 'In the compact constructor', 'Immutable'],
      ],
    },
  },
  inTheJdk: [
    {
      api: '`java.net.http.HttpRequest.newBuilder()`',
      explanation: 'Since Java 11, an HTTP request is assembled with named steps such as `uri(...)`, `header(...)` and `GET()`, and `build()` returns an immutable `HttpRequest` that can be sent many times.',
    },
    {
      api: '`java.util.Locale.Builder`',
      explanation: 'Each setter checks its own value and throws `IllformedLocaleException` straight away; `build()` then returns an immutable `Locale`.',
    },
    {
      api: '`Stream.builder()`',
      explanation: 'Add elements with `add` or `accept`, then `build()` returns the stream. Adding after `build()` throws `IllegalStateException`.',
    },
    {
      api: '`StringBuilder`',
      explanation: 'A looser relative: you append one piece at a time to a mutable buffer, and `toString()` hands back an immutable `String`, with no checks in between.',
    },
  ],
  interview: {
    whenToMention:
      'Bring up Builder when an entity in your design has a long list of optional settings: a coffee or pizza order, an HTTP request, a search query, a notification with optional channels. Say it while you sketch the class, and mention that `build()` is where you check the combination.',
    sayItLikeThis: [
      "`DrinkOrder` has one required value and six optional ones, so I'll give it a static nested `Builder`. Call sites name every option, and nobody passes defaults.",
      'Single values fail fast in their own step; rules that compare values, like shots against cup size, go in `build()`, so an invalid drink never exists.',
      'The built `DrinkOrder` is immutable, so the barista screen and the receipt printer can share it without copying.',
    ],
    followUps: [
      {
        q: 'Why not just use setters?',
        a: 'Setters let a half-configured object escape, and they keep it mutable forever. With a builder, the object exists only after `build()` has checked it, and it never changes afterwards.',
      },
      {
        q: 'How would you make a required field impossible to forget?',
        a: "Take required values in `builder(...)`, so the compiler enforces them. For several required values in a fixed order, a step builder returns a different interface after each step, so `build()` only appears once everything required is set.",
      },
      {
        q: 'Is your builder thread-safe?',
        a: 'No, and it does not need to be: one builder belongs to one method call. The product is immutable, so it is safe to share between threads once it is built.',
      },
    ],
    redFlags: [
      'A builder for a class with two fields.',
      'Rules that compare two values, checked inside a step whose result depends on call order.',
      'A product that still has public setters or a public constructor, which makes the builder optional.',
      '`build()` handing the product a list the builder still holds.',
    ],
  },
  mistakes: [
    'Checking a rule that compares two values inside one step, such as shots against size. The other value may not be set yet, so check combinations in `build()`.',
    "Passing the builder's list straight to the product. Later steps then change the built object; copy it with `List.copyOf`.",
    'Leaving a public constructor or setters on the product. Then the builder is optional, and so are its checks.',
    'Adding a builder to every class by habit, a form of [[pattern-itis]]. A record or a two-argument constructor is clearer when there are only a few values.',
  ],
  quiz: [
    {
      kind: 'predictOutput',
      id: 'bld-q1',
      prompt: 'This builder hands its own list to every drink it builds. What does the program print?',
      snippetId: 'builder-shared-list',
      distractors: ['[vanilla]\n[vanilla, caramel]\nfalse', '[vanilla]\n[vanilla]\nfalse', '[vanilla, caramel]\n[vanilla, caramel]\ntrue'],
      distractorWhy: [
        'That is what a builder with a defensive copy would print. Here `first` and the builder share one list, so caramel added later shows up in `first` too.',
        'The second build happens after `syrup("caramel")`, so `second` certainly has caramel, and `first` shares the same list.',
        '`build()` runs `new Drink(this)` each time, so the two drinks are different objects, even though they share one list.',
      ],
      why: "The `Drink` constructor keeps the builder's list itself instead of a copy. Both drinks point at that one list, so caramel shows up in both, yet they are still two objects, so `==` is false.",
    },
    {
      kind: 'single',
      id: 'bld-q2',
      prompt: 'A small cup holds at most two shots. Where should `DrinkOrder.Builder` check that rule?',
      options: [
        { text: 'In `build()`, once every value is set', correct: true, why: 'The rule compares two values, and callers may set them in any order. Only `build()` sees the whole drink.' },
        {
          text: 'In `shots(int)`, so the mistake fails fast',
          correct: false,
          why: 'If `size(Size.SMALL)` comes after `shots(3)`, the check in `shots` sees the default medium size and lets three shots through.',
        },
        {
          text: 'In `size(Size)`, because the limit belongs to the size',
          correct: false,
          why: 'Then `.size(Size.SMALL).shots(3)` slips through, because the shots arrive after the check has run.',
        },
        {
          text: 'In the code that calls the builder',
          correct: false,
          why: 'Every caller would have to remember the rule, and the first one that forgets lets a bad drink through.',
        },
      ],
    },
    {
      kind: 'single',
      id: 'bld-q3',
      prompt: 'Which class gains the most from a builder?',
      options: [
        {
          text: 'A catering order with a customer, a delivery time, a list of items, an optional deposit and rules that tie them together',
          correct: true,
          why: 'Many optional values plus rules across them: named steps keep the calls readable, and `build()` checks the combination.',
        },
        { text: '`Money`, with an amount in cents and a currency', correct: false, why: 'Two required values fit a constructor or a record in one readable line.' },
        {
          text: 'A pricing rule chosen at run time, such as happy hour or student pricing',
          correct: false,
          why: 'That is about choosing behavior, which is Strategy, not about assembling one object.',
        },
        {
          text: 'A drink that needs a copy with only the size changed',
          correct: false,
          why: 'A with method such as `withSize(Size.LARGE)` makes that copy without a second class.',
        },
      ],
    },
    {
      kind: 'multi',
      id: 'bld-q4',
      prompt: 'Which of these follow the Builder pattern in the Java Development Kit (JDK)?',
      options: [
        { text: '`HttpRequest.newBuilder()`, from `java.net.http`', correct: true, why: 'Named steps such as `uri` and `header`, then `build()` returns an immutable request.' },
        { text: '`new Locale.Builder()`', correct: true, why: 'Each setter checks its value, and `build()` returns an immutable `Locale`.' },
        { text: '`Stream.builder()`', correct: true, why: 'You add elements one at a time, then `build()` makes the stream; adding afterwards throws.' },
        {
          text: '`List.of("latte", "mocha")`',
          correct: false,
          why: 'A static factory method that takes every element in one call. There are no steps and no separate builder.',
        },
        {
          text: '`Collections.unmodifiableList(list)`',
          correct: false,
          why: 'It wraps an existing list in a read-only view. Nothing is assembled step by step.',
        },
      ],
    },
    {
      kind: 'spotLines',
      id: 'bld-q5',
      prompt: 'A builder promises two things: it checks the combination once every value is known, and a built order never changes. Click every line that breaks one of those promises.',
      file: unitFile(`${U}/quiz-spot`, 'DrinkOrder.java'),
      answerLines: [9, 21, 47, 55],
      why: {
        9: '`shots` is not final, so the field can be changed after construction, which is exactly what `setShots` does.',
        21: 'A public setter lets anyone change a built order, so the drink on the receipt can differ from the one being made.',
        47: 'This compares shots with the cup inside `shots()`. Call `.shots(3).small()` and the check runs before the cup is small, so three shots slip through.',
        55: '`build()` creates the order without checking anything. The small-cup rule belongs here, where every value is known.',
      },
    },
  ],
  takeaways: [
    'A builder replaces long positional constructor calls with named steps, and keeps the defaults in one place.',
    'Check single values in their own step, and combinations in `build()`, before the object exists.',
    'Make the product immutable: private final fields, a private constructor, no setters and copied collections.',
  ],
  deeper: [
    {
      title: 'the Gang of Four builder, with a director',
      blocks: [
        {
          kind: 'prose',
          md: 'The [[gang-of-four|Gang of Four]] book, *Design Patterns* (1994), describes Builder with a director: an object that runs the same construction steps against an abstract builder, so different concrete builders produce different results. A `TicketWriter` director could call `addLine` and `addTotal` on a `KitchenTicketBuilder` or a `ReceiptBuilder` and get two different documents from one order. The static nested builder in this lesson comes from Joshua Bloch\'s *Effective Java*. It drops the director and the interface because there is only one product.',
        },
      ],
    },
    {
      title: 'required values and step builders',
      blocks: [
        {
          kind: 'prose',
          md: 'Values passed to `builder(...)` are checked by the compiler, but a builder with many required values turns that call back into a telescope. A step builder fixes the order instead: `builder()` returns an interface with only `customer(...)`, which returns an interface with only `item(...)`, and only the last interface has `build()`. The compiler then refuses to build an order without its required parts. It costs one interface per step, so keep it for libraries where misuse is likely.',
        },
      ],
    },
    {
      title: 'thread safety',
      blocks: [
        {
          kind: 'prose',
          md: 'A builder is [[mutable]] and has no locks, so it is not [[thread-safe]]. That is fine: create one inside a method, use it there and let it go. The product is the part that travels, and because it is immutable, any number of threads can share it without locking.',
        },
      ],
    },
    {
      title: 'records, with methods and the classic forms',
      blocks: [
        {
          kind: 'prose',
          md: 'A [[record]] is the modern-Java choice when every value is required: `record LineItem(String name, long priceCents)` gets its constructor, accessors and `equals` for free, and its [[compact constructor]] does the checking. For a copy with one value changed, add a [[with-method|with method]] such as `withSize(Size.LARGE)`. Records arrived in Java 16; before that, the same class is written by hand with private final fields, a constructor, accessors, `equals`, `hashCode` and `toString`. `List.copyOf` arrived in Java 10, and its classic form is `Collections.unmodifiableList(new ArrayList<>(items))`.',
        },
        {
          kind: 'callout',
          tone: 'simplification',
          md: 'Drink names are free text here, and prices are left out, so the builder stays in focus. A real menu would look names up and give each option a price in cents.',
        },
      ],
    },
  ],
  flashcards: [
    { front: 'What problem does the Builder pattern solve?', back: 'Objects with many optional settings, where constructor calls become long, positional and easy to get wrong.' },
    { front: 'What is a telescoping constructor?', back: 'A chain of constructors, each taking one more parameter and passing defaults to the next.' },
    { front: 'Where does a builder check a rule that compares two values?', back: 'In build(), because callers can set the values in any order.' },
    { front: 'Why does each builder step return this?', back: 'So the calls chain into one readable expression, a fluent interface.' },
    { front: 'How does a builder keep its product immutable?', back: 'Private final fields, a private constructor that takes the builder, no setters, and collections copied with List.copyOf.' },
    { front: 'Name two builders in the JDK.', back: 'HttpRequest.newBuilder() in java.net.http, and Locale.Builder.' },
    { front: 'When is a builder overkill?', back: 'When there are two or three required values. A constructor or a record is clearer.' },
  ],
  glossaryTerms: [
    'builder-pattern',
    'telescoping-constructor',
    'fluent-interface',
    'immutable',
    'mutable',
    'fail-fast',
    'illegal-state-exception',
    'defensive-copy',
    'static-factory-method',
    'with-method',
    'record',
    'compact-constructor',
    'parameter-object',
    'thread-safe',
    'design-pattern',
    'gang-of-four',
    'pattern-itis',
  ],
  related: ['factory-method', 'prototype', 'immutability-records', 'minimizing-mutability', 'public-api', 'abstract-factory'],
};

export default builderLesson;
