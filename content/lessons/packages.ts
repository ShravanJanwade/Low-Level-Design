import type { SequenceSpec, StandardLesson, UmlDiagram } from '../types';
import { countTouched, unitFiles, unitOutput } from '../java';

const U = 'lessons/lesson-1-14-packages';

/** The standard layout: model at the bottom, repository and strategy above it, service on top. */
export const layoutDiagram: UmlDiagram = {
  classes: [
    {
      id: 'notFound',
      name: 'OrderNotFoundException',
      kind: 'class',
      x: 2,
      y: 6,
      fields: [],
      methods: [],
    },
    {
      id: 'service',
      name: 'OrderService',
      kind: 'class',
      x: 40,
      y: 2,
      fields: [
        { visibility: '-', name: 'repository', type: 'OrderRepository', isFinal: true },
        { visibility: '-', name: 'pricing', type: 'PricingStrategy', isFinal: true },
        { visibility: '-', name: 'numbers', type: 'OrderNumbers', isFinal: true },
      ],
      methods: [
        { visibility: '+', name: 'place', params: 'drink: String, subtotalCents: long', returns: 'Order' },
        { visibility: '+', name: 'find', params: 'id: String', returns: 'Order' },
      ],
    },
    {
      id: 'repo',
      name: 'OrderRepository',
      kind: 'interface',
      x: 2,
      y: 30,
      fields: [],
      methods: [
        { visibility: '+', name: 'save', params: 'order: Order', returns: 'void', isAbstract: true },
        { visibility: '+', name: 'findById', params: 'id: String', returns: 'Optional<Order>', isAbstract: true },
      ],
    },
    {
      id: 'memory',
      name: 'InMemoryOrderRepository',
      kind: 'class',
      x: 2,
      y: 52,
      fields: [{ visibility: '-', name: 'orders', type: 'Map<String, Order>', isFinal: true }],
      methods: [
        { visibility: '+', name: 'save', params: 'order: Order', returns: 'void' },
        { visibility: '+', name: 'findById', params: 'id: String', returns: 'Optional<Order>' },
      ],
    },
    {
      id: 'pricing',
      name: 'PricingStrategy',
      kind: 'interface',
      x: 74,
      y: 30,
      fields: [],
      methods: [{ visibility: '+', name: 'apply', params: 'subtotalCents: long', returns: 'long', isAbstract: true }],
    },
    {
      id: 'order',
      name: 'Order',
      kind: 'record',
      x: 55,
      y: 56,
      fields: [
        { visibility: '-', name: 'id', type: 'String', isFinal: true },
        { visibility: '-', name: 'drink', type: 'String', isFinal: true },
        { visibility: '-', name: 'totalCents', type: 'long', isFinal: true },
      ],
      methods: [],
    },
  ],
  relations: [
    { id: 'r-memory', from: 'memory', to: 'repo', kind: 'realization' },
    { id: 'a-repo', from: 'service', to: 'repo', kind: 'association', navigable: true, label: 'repository', toMultiplicity: '1' },
    { id: 'a-pricing', from: 'service', to: 'pricing', kind: 'association', navigable: true, label: 'pricing', toMultiplicity: '1' },
    { id: 'd-order', from: 'service', to: 'order', kind: 'dependency' },
    { id: 'd-notFound', from: 'service', to: 'notFound', kind: 'dependency' },
  ],
  stages: [
    { caption: 'model: Order lives in dailygrind.orders.model and imports nothing else from the app.', add: ['order'], focus: ['order'] },
    {
      caption: 'repository and strategy: interfaces with their implementations, built on the model. HappyHourPricing sits beside PricingStrategy.',
      add: ['repo', 'memory', 'pricing', 'r-memory'],
      focus: ['repo', 'pricing'],
    },
    {
      caption: 'service and exception: OrderService coordinates everything below it, and every arrow points toward the model.',
      add: ['service', 'notFound', 'a-repo', 'a-pricing', 'd-order', 'd-notFound'],
      focus: ['service'],
    },
  ],
};

/** One request crossing the packages, from Main down to the repository. */
export const placeOrderSequence: SequenceSpec = {
  participants: [
    { id: 'main', label: 'main: Main' },
    { id: 'service', label: 'service: OrderService' },
    { id: 'pricing', label: 'pricing: HappyHourPricing' },
    { id: 'numbers', label: 'numbers: OrderNumbers' },
    { id: 'repo', label: 'repository: InMemoryOrderRepository' },
  ],
  messages: [
    {
      from: 'main',
      to: 'service',
      label: 'place("latte", 450)',
      kind: 'sync',
      caption: 'Main, in dailygrind.orders, calls the public place method of OrderService in dailygrind.orders.service.',
    },
    { from: 'service', to: 'pricing', label: 'apply(450)', kind: 'sync', caption: "The service asks the strategy package's rule for the price. It only knows the PricingStrategy interface." },
    { from: 'pricing', to: 'service', label: '360', kind: 'return', caption: 'Happy hour takes 20% off.' },
    { from: 'service', to: 'numbers', label: 'next()', kind: 'sync', caption: 'OrderNumbers is package-private. The service may call it because both live in dailygrind.orders.service.' },
    { from: 'numbers', to: 'service', label: '"A-1"', kind: 'return', caption: 'The next order number comes back.' },
    { from: 'service', to: 'repo', label: 'save(order)', kind: 'sync', caption: 'The service builds an Order from the model package and hands it to the repository.' },
    {
      from: 'service',
      to: 'main',
      label: 'Order A-1',
      kind: 'return',
      caption: 'Main gets the order back. Every call pointed down, toward the strategy, the repository and the model.',
    },
  ],
};

const FILE_ORDER = [
  'Main.java',
  'Order.java',
  'OrderRepository.java',
  'InMemoryOrderRepository.java',
  'PricingStrategy.java',
  'HappyHourPricing.java',
  'StudentPricing.java',
  'OrderService.java',
  'OrderNumbers.java',
  'OrderNotFoundException.java',
  'MainTest.java',
  'HappyHourPricingTest.java',
  'StudentPricingTest.java',
  'OrderServiceTest.java',
];

const before = unitFiles(`${U}/before`, { order: FILE_ORDER });
const beforeChanged = unitFiles(`${U}/before-changed`, { order: FILE_ORDER });
const after = unitFiles(`${U}/after`, { order: FILE_ORDER });
const afterChanged = unitFiles(`${U}/after-changed`, { order: FILE_ORDER });

export const packagesLesson: StandardLesson = {
  id: 'packages',
  module: 'm1',
  order: 14,
  number: '1.14',
  title: 'Packages and project structure',
  idea: 'Packages group related classes into named folders and decide what other code can see, and a standard layout lets anyone find a class in seconds.',
  minutes: 12,
  prerequisites: ['encapsulation', 'exceptions'],
  outcomes: [
    'Name packages by convention and place classes in the standard layout for interview code.',
    'Keep dependencies pointing toward the model, and hide helpers with package-private access.',
    'Split a one-file solution into packages without changing what it does.',
  ],
  analogy: {
    title: 'Folders in a filing cabinet',
    body: 'An office that keeps every paper in one big drawer works for a week. A filing cabinet with labeled folders, such as invoices, contracts and payroll, lets anyone find a page in seconds, and some folders are locked so only payroll staff can open them. Packages are the folders, and access modifiers are the locks.',
  },
  pain: {
    story:
      "Daily Grind's prototype was written in an online editor that allowed only one file. So `Main.java` holds every class: the order, the repository, the pricing rule, the exception and the service. It compiles, it runs, and it works.",
    code: unitFiles(`${U}/pain`),
    changeRequest: '"A second developer joins to build loyalty points while you add new pricing rules."',
    hurts: [
      'Every feature edits `Main.java`, so two developers working at once get merge conflicts in the same file.',
      'There are no folders to browse. To find `OrderService` you scroll an 80-line file.',
      'Every class sees every other, so nothing stops `Order` from calling `OrderService`, and no rule says which way dependencies should point.',
    ],
  },
  steps: [
    {
      title: 'Put each class in a named folder',
      md: 'A [[package]] is a named group of classes, and its name mirrors the folder: `dailygrind/orders/model/Order.java` starts with `package dailygrind.orders.model;`. Package names are all lowercase and go from general to specific; real projects start with a reversed domain name such as `com.dailygrind`. The package becomes part of the class’s [[fully qualified name]], `dailygrind.orders.model.Order`, and other packages use the short name after an [[import]].',
      diagram: { kind: 'uml', diagram: layoutDiagram, stage: 0, caption: 'Order, alone in the model package.', title: 'The model package' },
    },
    {
      title: 'Give every class its own file',
      md: 'Java allows at most one public [[top-level-class|top-level class]] per file, and the file must be named after it. Go further and keep one class per file, public or not: a reader finds `OrderService` in `OrderService.java`, and two developers adding different classes never edit the same file. A file with no package line lands in the [[default-package|default package]], which code in other packages cannot import from at all.',
      diagram: { kind: 'uml', diagram: layoutDiagram, stage: 1, caption: 'Each box is one file in its own package folder.', title: 'The repository and strategy packages' },
    },
    {
      title: 'Use the standard layout for interview code',
      md: 'Interviewers expect five packages: `model` for the domain classes, `repository` for storage behind interfaces, `strategy` for interchangeable rules, `service` for the use cases, and `exception` for the app’s own errors. Each package is a [[layer]] with one kind of job. Dependencies point toward the model: the service uses everything below it, and `Order` imports nothing from the rest of the app. An arrow pointing the other way creates a [[cyclic-dependency|cycle]], where neither package can change alone.',
      diagram: { kind: 'uml', diagram: layoutDiagram, stage: 2, caption: 'The service on top, the model at the bottom, and every arrow pointing down.', title: 'The standard layout for interview code' },
    },
    {
      title: 'Follow one request across the packages',
      md: 'Placing an order starts in `Main`, the [[composition-root|composition root]] that creates every object and wires them together. The service asks the strategy for the price, gets a number from `OrderNumbers`, builds an `Order` and hands it to the repository. `OrderNumbers` has no access modifier, so it is [[package-private]]: only classes in `dailygrind.orders.service` can see it.',
      diagram: { kind: 'sequence', spec: placeOrderSequence, caption: 'One call from Main down through the service, the strategy and the repository.', title: 'Sequence of placing an order across packages' },
      callout: {
        tone: 'interview',
        md: 'If the interview platform allows only one file, say so out loud. Keep one top-level class per concept, model classes first, and name the packages you would split them into.',
      },
    },
  ],
  example: {
    intro:
      'Nine small files in five packages, plus `Main` at the top. Read the `package` and `import` lines first: they are the lesson. Turn on line notes for the reasoning.',
    files: unitFiles(`${U}/example`, { order: FILE_ORDER }),
    mainClass: 'dailygrind.orders.Main',
    lineNotes: {
      'dailygrind/orders/Main.java:3': 'Main imports from every package. It is the one class allowed to know them all, because it wires them together.',
      'dailygrind/orders/Main.java:12': 'Main picks the concrete classes: the in-memory repository and the happy hour rule.',
      'dailygrind/orders/Main.java:15': 'Prints the fully qualified name: the package plus the class name.',
      'dailygrind/orders/model/Order.java:1': 'The package line matches the folder, dailygrind/orders/model.',
      'dailygrind/orders/model/Order.java:6': 'public, so the other packages can use it. The model imports nothing from the rest of the app.',
      'dailygrind/orders/repository/OrderRepository.java:3': 'An import names a class in another package. Repositories depend on the model, never on services.',
      'dailygrind/orders/repository/InMemoryOrderRepository.java:9': 'The implementation sits beside its interface. Callers depend on OrderRepository, so a database version could replace it.',
      'dailygrind/orders/strategy/HappyHourPricing.java:4': 'Each rule is its own file in strategy, so a new rule adds a file and edits none.',
      'dailygrind/orders/service/OrderService.java:3': 'The service imports from exception, model, repository and strategy: it sits on top and coordinates.',
      'dailygrind/orders/service/OrderService.java:13': 'Same package, so OrderService may create and use the package-private OrderNumbers.',
      'dailygrind/orders/service/OrderNumbers.java:4': 'No access modifier: package-private. Classes outside dailygrind.orders.service cannot even see it.',
      'dailygrind/orders/exception/OrderNotFoundException.java:4': 'An unchecked domain exception in its own package, so any layer can throw it or catch it.',
    },
    output: unitOutput(`${U}/example`),
    notes: [
      {
        tone: 'javaNote',
        md: '`Order` is a record, standard from Java 16. On older Java, write it as a final class with private final fields and accessors, as Go deeper in the lambdas lesson shows.',
      },
    ],
  },
  beforeAfter: {
    intro:
      'Take the one-file app with its single test file, and the packaged version with a test per class. Then a new pricing rule arrives while a teammate works on loyalty.',
    changeRequest: '"Add student pricing: one dollar off, never below zero."',
    before,
    beforeChanged,
    after,
    afterChanged,
    filesTouched: { before: countTouched(before, beforeChanged), after: countTouched(after, afterChanged) },
    summary:
      "Before, the new rule edits `Main.java` and `MainTest.java`, the two files every feature shares, so it collides with the teammate's loyalty work. After, it adds `StudentPricing.java` and its test in `strategy` and edits no existing file.",
  },
  exerciseId: 'packages-reorganize',
  visualizerIds: [],
  tryIt:
    'A one-file café app is waiting to be split up. Move each class into its own file in the right package, add `public` wherever another package needs it, and keep the behavior tests green. Design checks confirm where each class lives, that each has its own file, and that the model depends on nothing above it.',
  tryItBlocks: [
    {
      kind: 'decision',
      title: 'Which package does this class belong in?',
      caption: 'Pick the job the class does.',
      tree: {
        id: 'job',
        question: "What is the class's job?",
        options: [
          {
            label: 'It is a business idea with data and rules, such as Order or Size',
            next: { id: 'model', recommendation: 'model', reason: 'Domain classes sit at the center and import nothing else from the app.' },
          },
          {
            label: 'It stores or finds objects, such as OrderRepository',
            next: { id: 'repository', recommendation: 'repository', reason: 'Storage hides behind an interface here, so the in-memory version can later give way to a database.' },
          },
          {
            label: 'It is one of several interchangeable rules, such as HappyHourPricing',
            next: { id: 'strategy', recommendation: 'strategy', reason: 'Each rule is its own file beside the interface, so a new rule adds a file and edits none.' },
          },
          {
            label: 'It runs a use case by calling the others, such as OrderService',
            next: { id: 'service', recommendation: 'service', reason: 'Services coordinate the layers below them and hold no storage details.' },
          },
          {
            label: 'It signals a broken rule, such as OrderNotFoundException',
            next: { id: 'exception', recommendation: 'exception', reason: 'Every layer may throw or catch these, so they live where all of them can find them.' },
          },
          {
            label: 'It creates the objects and starts the app, such as Main',
            next: { id: 'root', recommendation: 'the app’s root package', reason: 'The composition root may know every package, because its job is to wire them together.' },
          },
        ],
      },
    },
  ],
  whenToUse: {
    useWhen: [
      'The solution has more than a handful of classes, as any machine-coding answer does.',
      'You want readers to find a class by its job: storage in `repository`, rules in `strategy`.',
      'Some classes are helpers that no other package should use.',
    ],
    avoidWhen: [
      'A tiny kata of two or three classes. One package is clearer than five nearly empty ones.',
      'The platform allows only one file. Keep one top-level class per concept and say how you would split it.',
      'A package name such as `util`, `helpers` or `common` is the best name you can find. Name packages by job instead.',
    ],
    costs: [
      'More files, and more import lines at the top of each one.',
      'Classes used across packages must be public, which widens what other code can depend on.',
      'Moving a class to another package changes every import that names it, although an integrated development environment (IDE) can make those edits for you.',
    ],
    alternatives: [
      'One package with package-private helpers, for small solutions.',
      'Package by feature, such as orders, loyalty and payments, with the layers inside each feature, once there are several features.',
      'Java modules, which decide which packages are visible outside a library at all.',
    ],
    comparison: {
      caption: 'Three ways to organize the same classes, compared on daily work.',
      columns: ['Layout', 'Finding a class', 'Adding a feature', 'Hiding helpers'],
      rows: [
        ['One file or one package', 'Search the file', 'Edit the shared file', 'Nothing is hidden'],
        ['Package by layer', 'By its job: service, repository, strategy', 'A file in each layer it needs', 'Only within each layer'],
        ['Package by feature', 'By feature, then by job', 'A new feature package', 'Most classes stay package-private'],
      ],
    },
  },
  inTheJdk: [
    {
      api: '`java.lang`',
      explanation: 'The one package imported automatically into every file of the Java Development Kit (JDK) and your code, which is why `String`, `Math` and `Integer` need no import line.',
    },
    {
      api: '`java.util.List` and `java.awt.List`',
      explanation: 'Two classes with the same simple name in different packages. Import one, and write the fully qualified name for the other.',
    },
    {
      api: '`java.util.ImmutableCollections`',
      explanation: 'A package-private class behind `List.of`. `List.of(1, 2, 3).getClass().getName()` prints `java.util.ImmutableCollections$ListN`, yet no code outside `java.util` can name it.',
    },
    {
      api: '`java.util.concurrent` and `java.util.function`',
      explanation: 'The JDK groups classes by job: `java.util.concurrent` holds the concurrency tools, and `java.util.function` the functional interfaces.',
    },
  ],
  interview: {
    whenToMention:
      'Say it in the first minutes of a machine-coding round, while you create files: name the packages, then say which way dependencies point. In a discussion round, mention it as you list the classes, so the interviewer sees where each one lives.',
    sayItLikeThis: [
      "I'll use five packages: `model` for the domain classes, `repository` for storage behind interfaces, `strategy` for the pricing rules, `service` for the use cases and `exception` for our errors. Dependencies point toward the model.",
      "`OrderNumbers` is a helper only the service uses, so I'll keep it package-private.",
      "This platform gives me one file, so I'll keep one top-level class per concept, model first. In a real repository each would be its own file in these packages.",
    ],
    followUps: [
      {
        q: 'Package by layer or by feature?',
        a: 'By layer is quick for a one-feature interview answer, and it is what most interviewers expect. By feature, such as orders, loyalty and payments, scales better, because a feature’s classes change together and can stay package-private. Large code bases often combine them: feature packages with layers inside.',
      },
      {
        q: 'How would you stop the model from depending on the service?',
        a: 'Keep helpers package-private, and add an ArchUnit test such as `noClasses().that().resideInAPackage("..model..").should().dependOnClassesThat().resideInAPackage("..service..")`. In larger systems, Java modules or separate build modules enforce it.',
      },
      {
        q: 'Why not make everything public?',
        a: 'public is a promise: other code can start depending on the class, and then you cannot change it freely. Package-private keeps helpers changeable and the visible surface small.',
      },
    ],
    redFlags: [
      'Everything in the default package, or in one file, when the platform allows files.',
      'Packages named `util`, `misc` or `helpers` that collect unrelated code.',
      'A model class that imports a service or a repository.',
      'Every class and method public by default.',
    ],
  },
  mistakes: [
    'A package line that does not match the folder. Build tools and IDEs expect `dailygrind/orders/model/Order.java` to start with `package dailygrind.orders.model;`.',
    'Forgetting `public` after moving a class to another package. The compiler then says the class cannot be accessed from outside its package.',
    'Assuming a parent package can see its children’s package-private classes. For access, `dailygrind.orders` and `dailygrind.orders.service` are unrelated.',
    'A cycle between packages, such as the model importing the service while the service imports the model.',
    'A `util` package that becomes a junk drawer for anything without an obvious home.',
  ],
  quiz: [
    {
      kind: 'predictOutput',
      id: 'pk-q1',
      prompt: 'This `Main` has no package line. What does it print?',
      snippetId: 'packages-names',
      distractors: ['List\nList\njava.util\ntrue', 'java.util.List\nList\njava.util\nfalse', 'java.util.List\njava.util.List\njava.util\ntrue'],
      distractorWhy: [
        'getName returns the fully qualified name, package included: java.util.List.',
        'With no package line, Main is in the unnamed package, whose name is the empty string, so isEmpty() is true.',
        'getSimpleName drops the package and returns just List.',
      ],
      why: 'getName includes the package, getSimpleName does not, and getPackageName returns only the package. A file with no package line is in the unnamed package, so its package name is empty.',
    },
    {
      kind: 'single',
      id: 'pk-q2',
      prompt: '`Main` in `dailygrind.orders` writes `new OrderNumbers()`, where `OrderNumbers` is package-private in `dailygrind.orders.service`. What happens?',
      options: [
        {
          text: 'A compile error: OrderNumbers is not public in dailygrind.orders.service and cannot be accessed from outside the package.',
          correct: true,
          why: 'Package-private classes are invisible to every other package, including parent packages such as dailygrind.orders.',
        },
        { text: 'It compiles, because dailygrind.orders contains dailygrind.orders.service.', correct: false, why: 'Packages do not nest for access. To the compiler, the two packages are unrelated.' },
        { text: 'It compiles once Main imports dailygrind.orders.service.OrderNumbers.', correct: false, why: 'An import only shortens a name. It never grants access, so the import itself is the compile error.' },
        { text: 'It compiles, but throws IllegalAccessError at run time.', correct: false, why: 'The compiler catches it first, so the program never runs.' },
      ],
    },
    {
      kind: 'single',
      id: 'pk-q3',
      prompt: 'Which package name follows Java’s conventions?',
      options: [
        { text: '`com.dailygrind.orders.service`', correct: true, why: 'All lowercase, a reversed domain name first, then the app and the layer.' },
        { text: '`com.DailyGrind.Orders`', correct: false, why: 'Package names are all lowercase, so they never look like class names.' },
        { text: '`dailygrind_orders.Services`', correct: false, why: 'No underscores or capitals: dots separate the levels.' },
        { text: '`service`', correct: false, why: 'It compiles, but it is far too general to be unique. Real packages start with a reversed domain or at least the app name.' },
      ],
    },
    {
      kind: 'multi',
      id: 'pk-q4',
      prompt: 'Which dependencies fit the standard layout?',
      options: [
        { text: '`OrderService` uses `OrderRepository`', correct: true, why: 'The service coordinates the layers below it, including storage.' },
        { text: '`InMemoryOrderRepository` uses `Order`', correct: true, why: 'Repositories store model objects, so they depend on the model.' },
        { text: '`Order` uses `OrderService`', correct: false, why: 'The model is the center. If it imported the service, the two packages would depend on each other: a cycle.' },
        { text: '`HappyHourPricing` uses `OrderService`', correct: false, why: 'A pricing rule should not know which use case calls it. The service depends on the strategy, not the other way round.' },
      ],
    },
    {
      kind: 'single',
      id: 'pk-q5',
      prompt: 'Which class belongs in the `strategy` package?',
      options: [
        { text: '`StudentPricing`', correct: true, why: 'It is one of several interchangeable pricing rules behind PricingStrategy.' },
        { text: '`OrderService`', correct: false, why: 'It runs the place-order and find-order use cases, so it belongs in service.' },
        { text: '`Order`', correct: false, why: 'It is a domain class with data, so it belongs in model.' },
        { text: '`OrderNotFoundException`', correct: false, why: 'It signals a broken rule, so it belongs in exception.' },
      ],
    },
    {
      kind: 'single',
      id: 'pk-q6',
      prompt: 'The interview platform gives you a single file. What is the best plan?',
      options: [
        {
          text: 'Keep one top-level class per concept in the file, model classes first, and say which packages you would split them into.',
          correct: true,
          why: 'You respect the platform, keep the code readable, and still show the interviewer you know the layout.',
        },
        { text: 'Nest every class inside Main as a static class.', correct: false, why: 'It works, but every name becomes Main.Order and the file reads as one giant class.' },
        { text: 'Put all the logic in Main to save time.', correct: false, why: 'That trades a few minutes for a design the interviewer will score as a god class.' },
        { text: 'Ask to switch to a different language.', correct: false, why: 'The layout problem is the same in any language, and the round is about your design.' },
      ],
    },
  ],
  takeaways: [
    'A package is a named folder of related classes, and its name is part of every class’s full name.',
    'For interview code, use model, repository, strategy, service and exception, with dependencies pointing toward the model.',
    'Keep classes package-private unless another package needs them, and check the layout with a test such as ArchUnit.',
  ],
  deeper: [
    {
      title: 'checking the layout with ArchUnit',
      blocks: [
        {
          kind: 'prose',
          md: '[[ArchUnit]] reads your compiled classes and checks rules about them in an ordinary test. The rules below fail the build the moment the model imports a service, so the layout cannot drift while nobody is looking. The exercise’s design checks work the same way.',
        },
        { kind: 'code', files: unitFiles(`${U}/deeper-archunit`, { only: ['LayerRulesTest.java'] }), runnable: false, caption: 'Two package rules as plain JUnit tests.' },
      ],
    },
    {
      title: 'package by layer or by feature',
      blocks: [
        {
          kind: 'prose',
          md: '[[package-by-feature|Package by feature]] groups classes by business area instead: `dailygrind.orders`, `dailygrind.loyalty`, `dailygrind.payments`, each with its own model and service inside. A feature’s classes change together, so most of them can stay package-private. For one feature in a 90-minute round, package by layer is simpler and what interviewers expect.',
        },
      ],
    },
    {
      title: 'modules: packages for packages',
      blocks: [
        {
          kind: 'prose',
          md: 'Since Java 9, a [[java-module|module]] groups packages and declares, in `module-info.java`, which of them other code may use: `exports dailygrind.orders.service;` makes one package visible and keeps the rest hidden, public classes included. The JDK itself is split into modules such as `java.base` and `java.sql`. Interview code rarely needs modules, but they are the answer to "how do you enforce this in a large system?"',
        },
      ],
    },
    {
      title: 'thread safety',
      blocks: [
        {
          kind: 'prose',
          md: 'Packages and access modifiers do not make code [[thread-safe]]; they limit who can reach shared state, which makes it easier to check. `InMemoryOrderRepository` uses a `HashMap`, which is not safe for many baristas at once. Because callers only see `OrderRepository`, a version built on `ConcurrentHashMap` can replace it without touching them.',
        },
      ],
    },
  ],
  flashcards: [
    { front: 'What does `package dailygrind.orders.model;` do?', back: 'It puts the class in that package, makes its full name dailygrind.orders.model.Order, and means the file belongs in dailygrind/orders/model.' },
    { front: 'What is the convention for package names?', back: 'All lowercase, dot-separated, from general to specific, usually starting with a reversed domain: com.dailygrind.orders.service.' },
    { front: 'How many public top-level classes may one file have?', back: 'At most one, and the file must be named after it.' },
    { front: 'What does package-private mean for a class?', back: 'It has no access modifier, so only classes in the same package can use it. Sub-packages and parent packages do not count.' },
    { front: 'What are the five standard packages for interview code?', back: 'model, repository, strategy, service and exception.' },
    { front: 'Which way should dependencies point?', back: 'Toward the model: the service uses repository, strategy and model, and the model uses nothing else in the app.' },
    { front: 'How can a test check package rules?', back: 'With ArchUnit, for example: no classes in ..model.. should depend on classes in ..service...' },
  ],
  glossaryTerms: [
    'package',
    'fully-qualified-name',
    'import',
    'top-level-class',
    'default-package',
    'layer',
    'domain-model',
    'repository',
    'service',
    'package-private',
    'public',
    'cyclic-dependency',
    'composition-root',
    'package-by-feature',
    'java-module',
    'archunit',
  ],
  related: ['encapsulation', 'layers', 'repositories', 'service-layer', 'cohesion-coupling'],
};

export default packagesLesson;
