import type { DecisionNode, PatternScenePreset, StandardLesson, UmlDiagram } from '../types';
import { countTouched, unitFile, unitFiles, unitOutput } from '../java';

const U = 'lessons/lesson-7-5-template-method';

const MAKE = { visibility: '+', name: 'make', params: 'customer: String', returns: 'List<String>' } as const;

/** The pain: three drink classes, each with its own copy of the same steps. */
const copiesDiagram: UmlDiagram = {
  classes: [
    { id: 'latte', name: 'Latte', kind: 'class', x: 2, y: 2, fields: [], methods: [MAKE] },
    { id: 'mocha', name: 'Mocha', kind: 'class', x: 2, y: 11, fields: [], methods: [MAKE] },
    { id: 'americano', name: 'Americano', kind: 'class', x: 2, y: 20, fields: [], methods: [MAKE] },
  ],
  relations: [],
};

/** The Template Method structure: DrinkRecipe owns the sequence; each drink fills in its steps. */
export const drinkRecipeDiagram: UmlDiagram = {
  classes: [
    {
      id: 'recipe',
      name: 'DrinkRecipe',
      kind: 'abstract',
      x: 26,
      y: 2,
      fields: [],
      methods: [
        MAKE,
        { visibility: '#', name: 'brew', params: '', returns: 'String', isAbstract: true },
        { visibility: '#', name: 'wantsMilk', params: '', returns: 'boolean' },
        { visibility: '#', name: 'topping', params: '', returns: 'Optional<String>' },
      ],
    },
    {
      id: 'americano',
      name: 'Americano',
      kind: 'class',
      x: 2,
      y: 22,
      fields: [],
      methods: [{ visibility: '#', name: 'brew', params: '', returns: 'String' }],
    },
    {
      id: 'latte',
      name: 'Latte',
      kind: 'class',
      x: 26,
      y: 22,
      fields: [],
      methods: [
        { visibility: '#', name: 'brew', params: '', returns: 'String' },
        { visibility: '#', name: 'wantsMilk', params: '', returns: 'boolean' },
      ],
    },
    {
      id: 'mocha',
      name: 'Mocha',
      kind: 'class',
      x: 56,
      y: 22,
      fields: [],
      methods: [
        { visibility: '#', name: 'brew', params: '', returns: 'String' },
        { visibility: '#', name: 'wantsMilk', params: '', returns: 'boolean' },
        { visibility: '#', name: 'topping', params: '', returns: 'Optional<String>' },
      ],
    },
  ],
  relations: [
    { id: 'r-americano', from: 'americano', to: 'recipe', kind: 'inheritance' },
    { id: 'r-latte', from: 'latte', to: 'recipe', kind: 'inheritance' },
    { id: 'r-mocha', from: 'mocha', to: 'recipe', kind: 'inheritance' },
  ],
  stages: [
    { caption: 'make() is the template method. It is final, so the order of the steps is fixed.', add: ['recipe'], focus: ['recipe'] },
    { caption: 'Americano fills in the one abstract step, brew().', add: ['americano', 'r-americano'], focus: ['americano'] },
    { caption: 'Latte and Mocha also override hooks: wantsMilk() and topping().', add: ['latte', 'mocha', 'r-latte', 'r-mocha'], focus: ['latte', 'mocha'] },
  ],
};

/** Step 4: make() walks its steps for two drinks. */
export const drinkTemplateScene: PatternScenePreset = {
  title: 'One recipe, two drinks',
  nodes: [
    { id: 'skeleton', kind: 'frame', label: 'DrinkRecipe.make(), final', x: 2, y: 2, w: 34, h: 46 },
    { id: 's1', kind: 'item', label: 'grind beans', lines: ['fixed'], x: 4, y: 5, w: 30 },
    { id: 's2', kind: 'item', label: 'brew()', lines: ['abstract: each drink fills in'], x: 4, y: 12, w: 30, ghost: true },
    { id: 's3', kind: 'item', label: 'wantsMilk()', lines: ['hook: false unless overridden'], x: 4, y: 19, w: 30, ghost: true },
    { id: 's4', kind: 'item', label: 'pour into a cup', lines: ['fixed'], x: 4, y: 26, w: 30 },
    { id: 's5', kind: 'item', label: 'topping()', lines: ['hook: none unless overridden'], x: 4, y: 33, w: 30, ghost: true },
    { id: 's6', kind: 'item', label: 'call the customer', lines: ['fixed'], x: 4, y: 40, w: 30 },
    { id: 'americano', label: 'americano : Americano', x: 60, y: 4 },
    { id: 'mocha', label: 'mocha : Mocha', x: 60, y: 22 },
  ],
  steps: [
    {
      caption: 'Every drink is made by one final method, make(). Solid cards are steps DrinkRecipe runs itself; dashed cards are left to subclasses: brew() is abstract, and wantsMilk() and topping() are hooks with defaults.',
      code: 'public final List<String> make(String customer)',
      focus: ['skeleton'],
    },
    {
      caption: 'A mocha is ordered. The first step, grinding the beans, belongs to DrinkRecipe, so no drink can skip it or move it.',
      code: 'new Mocha().make("Cai");',
      add: ['mocha'],
      focus: ['s1'],
    },
    {
      caption: 'The template calls brew(), and Java runs the Mocha override. The parent calls the child here, never the other way round.',
      code: 'steps.add(brew());',
      update: { s2: { ghost: false, lines: ['Mocha: double shot, chocolate'] } },
      signals: [
        { path: ['s2', 'mocha'], label: 'brew()' },
        { path: ['mocha', 's2'], label: 'double shot, chocolate', back: true, wave: 1 },
      ],
      focus: ['s2'],
    },
    {
      caption: 'wantsMilk() is a hook. Mocha overrides it to return true, so the template adds the steam-milk step.',
      code: 'if (wantsMilk()) steps.add("steam milk");',
      update: { s3: { ghost: false, lines: ['Mocha: true, steam milk'] } },
      signals: [
        { path: ['s3', 'mocha'], label: 'wantsMilk()' },
        { path: ['mocha', 's3'], label: 'true', back: true, wave: 1 },
      ],
      focus: ['s3'],
    },
    {
      caption: 'Pouring is fixed again. Every drink, now and later, is poured at exactly this point.',
      code: 'steps.add("pour into a cup");',
      focus: ['s4'],
    },
    {
      caption: 'topping() is the second hook. Mocha overrides it with whipped cream; a drink that keeps the default gets no topping.',
      code: 'topping().ifPresent(t -> steps.add("top with " + t));',
      update: { s5: { ghost: false, lines: ['Mocha: whipped cream'] } },
      signals: [
        { path: ['s5', 'mocha'], label: 'topping()' },
        { path: ['mocha', 's5'], label: 'whipped cream', back: true, wave: 1 },
      ],
      focus: ['s5'],
    },
    {
      caption: 'The last step calls the customer. Six steps ran in an order no subclass can change, because make() is final.',
      code: 'steps.add("call " + customer);',
      focus: ['s6'],
      badges: { mocha: 'made in 6 steps' },
    },
    {
      caption: 'An americano goes through the same make(). Its brew() pulls a shot and adds hot water, and it overrides neither hook.',
      code: 'new Americano().make("Ben");',
      add: ['americano'],
      update: {
        s2: { lines: ['Americano: shot, hot water'] },
        s3: { ghost: true, lines: ['default false: no milk'] },
        s5: { ghost: true, lines: ['default: no topping'] },
      },
      signals: [
        { path: ['s2', 'americano'], label: 'brew()' },
        { path: ['americano', 's2'], label: 'shot and hot water', back: true, wave: 1 },
      ],
      focus: ['s2'],
    },
    {
      caption: 'Both hooks kept their defaults, so the americano skips milk and topping and is done in four steps. A new drink is one more subclass; the sequence never changes.',
      code: 'return List.copyOf(steps);',
      focus: ['s1', 's4', 's6'],
      badges: { americano: 'made in 4 steps' },
    },
  ],
};

/** Step 5: inheritance or composition for the step that varies. */
const templateOrStrategy: DecisionNode = {
  id: 'swap',
  question: 'Must the varying step change at run time?',
  options: [
    {
      label: 'Yes',
      next: {
        id: 'strategy-runtime',
        recommendation: 'Strategy',
        reason: 'Inheritance fixes the steps when you pick the class. Inject a strategy object or a lambda to swap a step on a live object.',
      },
    },
    {
      label: 'No',
      next: {
        id: 'shape',
        question: 'Do the variants share a fixed order of steps?',
        options: [
          {
            label: 'No',
            next: {
              id: 'separate',
              recommendation: 'Separate classes or Strategy',
              reason: 'Without a shared sequence there is no skeleton to protect; each variant is its own algorithm.',
            },
          },
          {
            label: 'Yes',
            next: {
              id: 'mix',
              question: 'Will steps be mixed and matched across variants?',
              options: [
                {
                  label: 'Yes',
                  next: {
                    id: 'compose',
                    recommendation: 'Strategy objects for the steps',
                    reason: 'One subclass per combination would multiply classes. Pass each step in, as the lambda version in Go deeper does.',
                  },
                },
                {
                  label: 'No',
                  next: {
                    id: 'template',
                    recommendation: 'Template Method',
                    reason: 'One final method keeps the order, and each subclass fills in a few steps and hooks.',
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

const DRINK_ORDER = ['DrinkRecipe.java', 'Americano.java', 'Latte.java', 'Mocha.java', 'DrinkTest.java', 'Main.java'];
const COPY_ORDER = ['Latte.java', 'Mocha.java', 'Americano.java', 'DrinkTest.java', 'Main.java'];

const before = unitFiles(`${U}/before`, { order: COPY_ORDER });
const beforeChanged = unitFiles(`${U}/before-changed`, { order: COPY_ORDER });
const after = unitFiles(`${U}/after`, { order: DRINK_ORDER });
const afterChanged = unitFiles(`${U}/after-changed`, { order: DRINK_ORDER });

export const templateMethodLesson: StandardLesson = {
  id: 'template-method',
  module: 'm7',
  order: 5,
  number: '7.5',
  title: 'Template Method, or one fixed recipe with steps left to fill in',
  idea: 'Template Method writes a sequence of steps once, in a final method of a base class, and lets subclasses fill in the steps that differ, plus optional hooks.',
  minutes: 12,
  prerequisites: ['inheritance-polymorphism', 'abstract-vs-interface', 'strategy'],
  outcomes: [
    'Spot classes that copy the same sequence of steps, and pull that sequence up into one final template method.',
    'Write abstract steps and hook methods in Java, and choose which steps subclasses may change.',
    'Explain when Template Method beats Strategy, and when it does not.',
  ],
  analogy: {
    title: 'Same pie, new filling',
    body: 'A pie recipe always goes the same way: roll the crust, add the filling, bake, then add a topping if you want one. Apple, cherry and pumpkin pies follow exactly those steps; only the filling changes, and the topping is up to you.\n\nNobody rewrites the whole recipe for each pie. The recipe card fixes the order and leaves a blank for the filling.',
  },
  pain: {
    story:
      'Daily Grind’s bar makes every drink the same way: grind the beans, brew, steam milk if the drink needs it, pour, add any topping, and call the customer. Each drink class has its own `make()` with its own copy of those steps. The code works, and each drink passes its test.',
    code: unitFiles(`${U}/pain`, { order: COPY_ORDER }),
    changeRequest: '"Every cup must be labeled with the customer’s name right after it is poured."',
    hurts: [
      'The label step has to go into `Latte`, `Mocha` and `Americano`, one copy each, and into every drink added later.',
      'The copies have already drifted: run the code, and the third line shows the americano customer being called before the drink is poured.',
      'Nothing in the code says which steps are fixed and which may differ, so each new drink starts as another hand-edited copy.',
    ],
  },
  steps: [
    {
      title: 'Spot the sequence every drink copies',
      md: 'Each drink class has its own `make()`, and all three run the same sequence: grind, brew, maybe milk, pour, maybe a topping, call the customer. Only a few steps differ from drink to drink. Copies like these drift apart, and the americano already calls the customer before pouring.',
      diagram: { kind: 'uml', diagram: copiesDiagram, caption: 'Three unrelated classes, three copies of the same steps.', title: 'Three drinks with copied steps' },
    },
    {
      title: 'Write the sequence once, in a final method',
      md: 'Move the sequence into an [[abstract class]], `DrinkRecipe`, as one method: `make()`. That method is the template method of the [[Template Method pattern]]. It is `final`, so no subclass can reorder or skip a step, and the step that differs, `brew()`, is an [[abstract method]].',
      diagram: { kind: 'uml', diagram: drinkRecipeDiagram, stage: 0, caption: 'DrinkRecipe plays the abstract class role; make() is the template method.', title: 'DrinkRecipe and its template method' },
    },
    {
      title: 'Fill in the steps, and use hooks for optional ones',
      md: 'Each drink [[inheritance|extends]] `DrinkRecipe` and fills in `brew()`. Optional steps become [[hook method|hooks]]: `wantsMilk()` and `topping()` have default bodies, so a drink overrides them only when it needs to. The steps are [[protected]], so subclasses can override them, but callers can only call `make()`.',
      diagram: {
        kind: 'umlCode',
        diagram: drinkRecipeDiagram,
        files: unitFiles(`${U}/example`, { only: ['DrinkRecipe.java', 'Americano.java', 'Latte.java', 'Mocha.java'] }),
        caption: 'Each drink is a concrete class that overrides only what it needs. Click a class to open its code.',
        title: 'DrinkRecipe and three drinks, beside the code',
      },
      callout: {
        tone: 'intuition',
        md: 'The base class calls the subclass, never the other way round. That is the [[Hollywood Principle]]: "don’t call us, we’ll call you."',
      },
    },
    {
      title: 'Watch the skeleton run',
      md: 'Follow `make()` down its six steps for a mocha, then for an americano. The fixed steps run in `DrinkRecipe`; at each dashed step the template calls down into the subclass, and [[dynamic dispatch]] picks the override. When a drink keeps a hook’s default, that step is skipped.',
      diagram: { kind: 'visualizer', id: 'template-skeleton', preset: drinkTemplateScene, caption: 'The fixed sequence, with the steps each drink fills in.' },
    },
    {
      title: 'Template Method or Strategy?',
      md: 'Both patterns let one step vary. Template Method varies it by [[inheritance]], so the choice is fixed when you pick the class; [[Strategy pattern|Strategy]] varies it by [[composition]], so you can swap it on a live object. Pick Template Method when the order of the steps is the thing to protect and the variants are few.',
      diagram: { kind: 'decision', title: 'Template Method or Strategy?', tree: templateOrStrategy, caption: 'Answer each question; the path ends in a recommendation and the reason for it.' },
    },
  ],
  example: {
    intro: 'An abstract class with the template method and two hooks, three drinks, and a driver. Turn on line notes for the reasoning behind each choice.',
    files: unitFiles(`${U}/example`, { order: DRINK_ORDER }),
    mainClass: 'dailygrind.drinks.Main',
    lineNotes: {
      'dailygrind/drinks/DrinkRecipe.java:8': 'abstract: there is no plain "drink". Every real drink is a subclass that fills in brew().',
      'dailygrind/drinks/DrinkRecipe.java:10': 'The template method. final means no subclass can reorder, skip or replace the steps.',
      'dailygrind/drinks/DrinkRecipe.java:13': 'The template calls the abstract step. Which brew() runs depends on the object, through dynamic dispatch.',
      'dailygrind/drinks/DrinkRecipe.java:14': 'A hook decides whether an optional step runs. The default answer is no.',
      'dailygrind/drinks/DrinkRecipe.java:18': 'The second hook returns an Optional: an empty one means "no topping", with no null to check.',
      'dailygrind/drinks/DrinkRecipe.java:20': 'List.copyOf hands back an unmodifiable list, so callers cannot edit the steps afterwards.',
      'dailygrind/drinks/DrinkRecipe.java:24': 'protected abstract: subclasses must fill it in, and outside code cannot call it directly.',
      'dailygrind/drinks/DrinkRecipe.java:27': 'A hook with a default body. Subclasses override it only when they need to.',
      'dailygrind/drinks/Americano.java:4': 'final: the drink is a leaf. A new drink is a new subclass of DrinkRecipe, not of Americano.',
      'dailygrind/drinks/Mocha.java:18': 'Mocha overrides both hooks and Americano neither; the template is the same for all three.',
      'dailygrind/drinks/Main.java:11': 'Main sees only DrinkRecipe and make(). It never calls brew() or a hook itself.',
    },
    output: unitOutput(`${U}/example`),
  },
  beforeAfter: {
    intro: 'Here are the three drinks written both ways, each with its tests: three classes with copied steps, and one template method with three small subclasses. Then the same change request lands on each.',
    changeRequest: '"Every cup must be labeled with the customer’s name right after it is poured."',
    before,
    beforeChanged,
    after,
    afterChanged,
    filesTouched: { before: countTouched(before, beforeChanged), after: countTouched(after, afterChanged) },
    summary:
      'Before, the label step edits `Latte`, `Mocha`, `Americano` and the test, one copy per drink. After, it edits `DrinkRecipe` and the test: one line in the template, and every drink gets the step, including drinks added next month.',
  },
  exerciseId: 'template-method-report-exporter',
  visualizerIds: ['template-skeleton'],
  tryIt:
    'Daily Grind exports each day’s sales in two formats, and `CsvExporter` and `TextExporter` each carry their own copy of the same steps. Pull those steps up into a final template method in a new `ReportExporter`, keep only the format-specific steps in each exporter, and use a hook for the total line. The animation shows `make()` walking its steps for two drinks.',
  whenToUse: {
    useWhen: [
      'Several classes run the same steps in the same order, and only a few steps differ.',
      'The order of the steps matters and must not drift, such as validating before saving.',
      'You write a base class or framework that others extend at fixed points.',
    ],
    avoidWhen: [
      'The step that varies must change at run time, or be chosen by configuration. Inject a strategy instead.',
      'Variants would mix and match several steps, which means one subclass per combination: a [[class explosion]].',
      'There is only one variant, or the shared part is a single line. A plain method is clearer.',
    ],
    costs: [
      'Inheritance ties each subclass to the base class, so a change to the template can break every subclass: the [[fragile base class|fragile base class problem]].',
      'Readers jump between the base class and the subclass to follow one run.',
      'Java allows one superclass, so a class that already extends something cannot use your template.',
    ],
    alternatives: [
      'Strategy: pass the varying step in as an object or a lambda.',
      'A plain method with parameters, when only values differ between variants.',
      'Default methods on an interface, for a short sequence that needs no fields.',
    ],
    comparison: {
      caption: 'Four ways to share a sequence of steps, compared on the work a change causes.',
      columns: ['Approach', 'Changing a shared step', 'Swapping a step at run time', 'Fits'],
      rows: [
        ['Copied sequences', 'An edit in every copy', 'Not possible', 'Never past two copies'],
        ['Template Method', 'One edit in the template', 'No: the class decides', 'A fixed order with a few varying steps'],
        ['Strategy per step', 'One edit in the class that runs the steps', 'Yes: pass another object or lambda', 'Steps mixed and matched at run time'],
        ['Plain method with parameters', 'One edit', 'Yes, by passing other values', 'Variants that differ only in data'],
      ],
    },
  },
  inTheJdk: [
    {
      api: '`java.util.AbstractList`',
      explanation:
        'In the Java Development Kit (JDK), you implement two steps, `get(int)` and `size()`, and `AbstractList` builds `iterator()`, `indexOf`, `contains`, `equals` and `hashCode` on top of them. Its documentation calls it a skeletal implementation of `List`.',
    },
    {
      api: '`InputStream.read(byte[], int, int)`',
      explanation: 'The bulk read is written once in `InputStream` and calls the abstract single-byte `read()` in a loop. A subclass must supply `read()`, and may override the bulk version when it can do better.',
    },
    {
      api: '`AbstractQueuedSynchronizer.acquire(int)`',
      explanation:
        'The `final` method `acquire` does the queueing and waiting, and calls the hook `tryAcquire`, which throws `UnsupportedOperationException` unless a subclass overrides it. The locks inside `ReentrantLock` and `Semaphore` are built this way.',
    },
  ],
  interview: {
    whenToMention:
      'When several classes in your design run the same steps and differ in one or two of them: report exporters, game turns, payment flows with provider-specific steps, or parsers for several file formats. Say it as soon as you notice the shared sequence, and say right away why you chose it over Strategy.',
    sayItLikeThis: [
      'Every exporter checks the data, sorts it, then writes a header, the rows and an optional footer, so I’ll put that sequence in one final `export()` method and let each format fill in its header and rows.',
      'The footer is a hook with an empty default, so only the formats that need one override it.',
      'If formats had to be chosen at run time or combined, I’d inject a strategy for each step instead of subclassing.',
    ],
    followUps: [
      {
        q: 'Why make the template method final?',
        a: 'So no subclass can change the order of the steps or skip one, such as the validation. Subclasses customize the steps, not the sequence; without `final`, one override could quietly break the whole contract.',
      },
      {
        q: 'What is the difference between an abstract step and a hook?',
        a: 'An abstract step has no body, so every subclass must fill it in. A hook has a default body, often empty, so a subclass overrides it only when it wants to add or change something at that point.',
      },
      {
        q: 'How is Template Method different from Strategy?',
        a: 'Template Method varies steps through inheritance, so the choice is fixed when you pick the class. Strategy varies them through composition, so you can swap them at run time and mix them freely. I reach for Strategy when variants combine or change at run time, and for Template Method when the order of the steps is what needs protecting.',
      },
    ],
    redFlags: [
      'A template method that is not final, so a subclass can reorder or skip the steps.',
      'Subclasses that call `super.make()` and then patch the result instead of filling in steps.',
      'Deep chains of subclasses, each overriding a different hook.',
      'Public step methods that callers can run out of order.',
    ],
  },
  mistakes: [
    'Leaving the template method overridable. Make it `final`, so subclasses can change steps but never the order.',
    'Making the steps `public`. Callers should call only the template method; the steps are `protected`.',
    'Turning every line into a hook "just in case". Each hook is a promise to subclasses that is hard to take back, so add hooks only where variants really differ.',
    'Calling overridable steps from the base class’s constructor. The subclass’s fields are not set yet when the step runs.',
  ],
  quiz: [
    {
      kind: 'predictOutput',
      id: 'tpl-q1',
      prompt: '`bake()` is a final template method. What does the program print?',
      snippetId: 'template-method-pie',
      distractors: [
        'butter crust + apple + crumble\nalmond crust + cherry + no topping',
        'butter crust + apple + no topping\nbutter crust + cherry + no topping',
        'butter crust + apple + crumble\nbutter crust + cherry + crumble',
      ],
      distractorWhy: [
        'A private method is never overridden. `CherryPie.crust()` is a new, unrelated method, and `bake()` still calls `Pie.crust()`.',
        'Making `bake()` final stops subclasses from overriding `bake()`, not the steps it calls. `ApplePie` overrides the `topping()` hook, so its version runs.',
        '`CherryPie` does not override `topping()`, so it inherits the default from `Pie`: "no topping".',
      ],
      why: 'The template calls `crust()`, `filling()` and `topping()`. The private `crust()` always runs in `Pie`, each pie supplies its own filling, and only `ApplePie` overrides the topping hook.',
    },
    {
      kind: 'single',
      id: 'tpl-q2',
      prompt: 'What is a hook method in the Template Method pattern?',
      options: [
        { text: 'A step with a default body that subclasses may override', correct: true, why: 'The template calls it at a fixed point, and a subclass overrides it only when it wants to change that point, like `wantsMilk()`.' },
        { text: 'An abstract step every subclass must implement', correct: false, why: 'That is an abstract step such as `brew()`. A hook has a default, so overriding it is optional.' },
        { text: 'A method that registers a callback to run later', correct: false, why: 'That is closer to Observer. A hook is a method in the class hierarchy, called by the template.' },
        { text: 'The final method that runs every step', correct: false, why: 'That is the template method itself, `make()`.' },
      ],
    },
    {
      kind: 'single',
      id: 'tpl-q3',
      prompt: 'Why is `make()` declared `final`?',
      options: [
        { text: 'So no subclass can reorder or skip the steps', correct: true, why: 'Subclasses customize individual steps; the base class guarantees the sequence, including calling the customer last.' },
        { text: 'So the method runs faster', correct: false, why: 'Any speed difference is negligible. Here `final` is about the design contract.' },
        { text: 'So subclasses cannot override `brew()`', correct: false, why: '`final` on `make()` says nothing about `brew()`; subclasses must still override it.' },
        { text: 'Because abstract classes require final methods', correct: false, why: 'An abstract class can have any mix of final, abstract and ordinary methods.' },
      ],
    },
    {
      kind: 'single',
      id: 'tpl-q4',
      prompt: 'Baristas want to switch a drink’s brew method, espresso or pour-over, at run time for the same order. Which fits better?',
      options: [
        { text: 'Strategy: hold the brew step as an object and swap it', correct: true, why: 'Inheritance fixes the steps when the class is chosen; composition lets you swap a step on a live object.' },
        { text: 'Template Method with one subclass per brew method', correct: false, why: 'An object cannot change its class, so switching at run time would mean building a new drink object.' },
        { text: 'A boolean flag passed to `make()`', correct: false, why: 'Flags bring back if/else chains, and every new brew method adds another branch.' },
        { text: 'Making `brew()` public so baristas can call it directly', correct: false, why: 'Callers could then run steps out of order, which is exactly what the template prevents.' },
      ],
    },
    {
      kind: 'spotLines',
      id: 'tpl-q5',
      prompt: 'These copied recipes have already drifted apart. Click the two lines of `Americano` that run in a different order from every other drink.',
      file: unitFile(`${U}/pain`, 'Americano.java'),
      answerLines: [12, 13],
      why: {
        12: 'The customer is called before the drink exists. Every other drink calls the customer last.',
        13: 'The pour now comes after the call. Nothing shared enforces the order, so this copy drifted.',
      },
    },
  ],
  takeaways: [
    'Template Method writes a sequence of steps once, in a final method, and lets subclasses fill in the steps that differ.',
    'Abstract steps must be filled in; hooks have defaults and are overridden only when needed.',
    'Use it when the order of the steps is what needs protecting; use Strategy when steps must change at run time or combine.',
  ],
  deeper: [
    {
      title: 'abstract steps, hooks and the Hollywood Principle',
      blocks: [
        {
          kind: 'prose',
          md: 'A template mixes three kinds of steps: fixed ones the base class runs itself, abstract ones every subclass must write, and [[hook method|hooks]] with a default body. The base class calls the subclass at those points, never the other way round, which is the [[Hollywood Principle]]. Name hooks for the moment they cover, such as `beforeSave()` or `shouldNotify()`, so subclass authors know when they run.',
        },
      ],
    },
    {
      title: 'the fragile base class',
      blocks: [
        {
          kind: 'prose',
          md: 'A subclass depends on when and how the template calls its steps, a form of [[self-use]]. Change the template, say by calling `topping()` before pouring, and every subclass can break without being edited: the [[fragile base class|fragile base class problem]]. Keep templates small, document which steps are called and when, and prefer composition once the hierarchy grows past a few subclasses.',
        },
      ],
    },
    {
      title: 'the modern-Java alternative: pass the steps in',
      blocks: [
        {
          kind: 'prose',
          md: 'Since Java 8, the varying step can be a [[lambda]] passed to one final class instead of an override. The skeleton still lives in one place, and you can build new drinks at run time without new classes. This is Strategy applied to a single step, and it trades the clear "is a drink" hierarchy for flexibility.',
        },
        {
          kind: 'code',
          files: unitFiles(`${U}/deeper-lambdas`, { only: ['Recipe.java', 'Main.java'] }),
          runnable: false,
          output: unitOutput(`${U}/deeper-lambdas`),
          caption: 'The same fixed steps with no subclasses: the brew step is a lambda.',
        },
      ],
    },
    {
      title: 'thread safety and the classic form',
      blocks: [
        {
          kind: 'prose',
          md: '`make()` keeps its working list in a local variable, and the drinks have no fields, so one `Latte` object can serve every barista at once. If a template needs data between steps, pass it as a parameter or keep it in a local variable rather than a field. `Optional` arrived in Java 8 and `List.copyOf` in Java 10; before them, `topping()` returned `null` for "no topping" and the template checked for it.',
        },
        {
          kind: 'callout',
          tone: 'simplification',
          md: 'Each step here is a string, so the output is easy to check. A real bar system would send commands to the grinder and the espresso machine, and some steps, such as steaming milk, would run at the same time as others.',
        },
      ],
    },
  ],
  flashcards: [
    { front: 'What does the Template Method pattern do?', back: 'It writes a fixed sequence of steps once, in a final method of a base class, and lets subclasses fill in the steps that differ.' },
    { front: 'Abstract step versus hook?', back: 'An abstract step has no body, so every subclass must write it. A hook has a default body, so overriding it is optional.' },
    { front: 'Why is the template method final?', back: 'So no subclass can reorder or skip the steps.' },
    { front: 'What is the Hollywood Principle?', back: '"Don’t call us, we’ll call you": the base class calls the subclass’s steps, never the other way round.' },
    { front: 'Template Method versus Strategy, in one sentence?', back: 'Template Method varies steps through inheritance, fixed when the class is picked; Strategy varies them through composition, swappable at run time.' },
    { front: 'Name a Template Method in the JDK.', back: 'AbstractList: implement get and size, and it builds iterator, indexOf, contains, equals and hashCode on them.' },
    { front: 'Why should the steps be protected, not public?', back: 'So callers can run only the template method, never a single step out of order.' },
  ],
  glossaryTerms: [
    'template-method',
    'hook-method',
    'hollywood-principle',
    'abstract-class',
    'abstract-method',
    'inheritance',
    'override',
    'dynamic-dispatch',
    'protected',
    'final-keyword',
    'optional',
    'strategy-pattern',
    'composition',
    'class-explosion',
    'fragile-base-class',
    'self-use',
    'skeletal-implementation',
    'lambda',
    'unmodifiable-collection',
    'thread-safe',
  ],
  related: ['strategy', 'abstract-vs-interface', 'inheritance-polymorphism', 'composition-over-inheritance', 'factory-method', 'state'],
};

export default templateMethodLesson;
