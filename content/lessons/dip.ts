import type { DecisionNode, DependencyGraphPreset, SequenceSpec, StandardLesson, UmlDiagram } from '../types';
import { countTouched, unitFile, unitFiles, unitOutput } from '../java';

const U = 'lessons/lesson-3-5-dip';

/** The messy design: both rule classes hold the concrete SQL database class. */
const painDiagram: UmlDiagram = {
  classes: [
    {
      id: 'service',
      name: 'OrderService',
      kind: 'class',
      x: 2,
      y: 2,
      fields: [
        { visibility: '-', name: 'database', type: 'SqlOrderDatabase', isFinal: true },
        { visibility: '-', name: 'nextNumber', type: 'int' },
      ],
      methods: [{ visibility: '+', name: 'placeOrder', params: 'drink: String, priceCents: long', returns: 'String' }],
    },
    {
      id: 'report',
      name: 'DailyReport',
      kind: 'class',
      x: 64,
      y: 2,
      fields: [{ visibility: '-', name: 'database', type: 'SqlOrderDatabase', isFinal: true }],
      methods: [
        { visibility: '+', name: 'orderCount', params: '', returns: 'int' },
        { visibility: '+', name: 'totalCents', params: '', returns: 'long' },
      ],
    },
    {
      id: 'database',
      name: 'SqlOrderDatabase',
      kind: 'class',
      x: 26,
      y: 24,
      fields: [
        { visibility: '-', name: 'url', type: 'String', isFinal: true },
        { visibility: '-', name: 'orderRows', type: 'List<List<String>>', isFinal: true },
      ],
      methods: [
        { visibility: '+', name: 'insertRow', params: 'table: String, values: List<String>', returns: 'void' },
        { visibility: '+', name: 'selectRows', params: 'table: String', returns: 'List<List<String>>' },
      ],
    },
  ],
  relations: [
    { id: 'service-database', from: 'service', to: 'database', kind: 'association', navigable: true, label: 'database', toMultiplicity: '1', field: 'database' },
    { id: 'report-database', from: 'report', to: 'database', kind: 'association', navigable: true, label: 'database', toMultiplicity: '1', field: 'database' },
  ],
};

/** The inverted design: the rules and the SQL class meet at OrderRepository. */
const invertedDiagram: UmlDiagram = {
  classes: [
    {
      id: 'service',
      name: 'OrderService',
      kind: 'class',
      x: 2,
      y: 2,
      fields: [
        { visibility: '-', name: 'repository', type: 'OrderRepository', isFinal: true },
        { visibility: '-', name: 'nextNumber', type: 'int' },
      ],
      methods: [{ visibility: '+', name: 'placeOrder', params: 'drink: String, priceCents: long', returns: 'String' }],
    },
    {
      id: 'report',
      name: 'DailyReport',
      kind: 'class',
      x: 64,
      y: 2,
      fields: [{ visibility: '-', name: 'repository', type: 'OrderRepository', isFinal: true }],
      methods: [
        { visibility: '+', name: 'orderCount', params: '', returns: 'int' },
        { visibility: '+', name: 'totalCents', params: '', returns: 'long' },
      ],
    },
    {
      id: 'repository',
      name: 'OrderRepository',
      kind: 'interface',
      x: 34,
      y: 24,
      fields: [],
      methods: [
        { visibility: '+', name: 'save', params: 'order: Order', returns: 'void', isAbstract: true },
        { visibility: '+', name: 'findAll', params: '', returns: 'List<Order>', isAbstract: true },
      ],
    },
    {
      id: 'sql',
      name: 'SqlOrderRepository',
      kind: 'class',
      x: 30,
      y: 44,
      fields: [{ visibility: '-', name: 'orderRows', type: 'List<List<String>>', isFinal: true }],
      methods: [
        { visibility: '+', name: 'save', params: 'order: Order', returns: 'void' },
        { visibility: '+', name: 'findAll', params: '', returns: 'List<Order>' },
      ],
    },
  ],
  relations: [
    { id: 'service-repository', from: 'service', to: 'repository', kind: 'association', navigable: true, label: 'repository', toMultiplicity: '1' },
    { id: 'report-repository', from: 'report', to: 'repository', kind: 'association', navigable: true, label: 'repository', toMultiplicity: '1' },
    { id: 'sql-realizes', from: 'sql', to: 'repository', kind: 'realization' },
  ],
  stages: [
    {
      caption: 'The rule classes depend on OrderRepository, an interface written in their own words.',
      add: ['service', 'report', 'repository', 'service-repository', 'report-repository'],
      focus: ['repository'],
    },
    {
      caption: 'The SQL class implements the interface, so its arrow points up at the rules.',
      add: ['sql', 'sql-realizes'],
      focus: ['sql', 'sql-realizes'],
    },
  ],
};

/** Placing an order and totaling the day: calls flow down, while the code depends upward. */
const placeSequence: SequenceSpec = {
  participants: [
    { id: 'main', label: 'main: Main' },
    { id: 'cafe', label: 'cafe: OrderService' },
    { id: 'report', label: 'report: DailyReport' },
    { id: 'repo', label: 'repo: SqlOrderRepository' },
  ],
  messages: [
    { from: 'main', to: 'cafe', label: 'placeOrder("latte", 450)', kind: 'sync', caption: 'Main asks the café’s order service for a latte. The rules check the price and pick the next id, A-1.' },
    { from: 'cafe', to: 'repo', label: 'save(A-1 latte 450)', kind: 'sync', caption: 'The service calls save on its OrderRepository. It cannot tell that this one writes rows of text.' },
    { from: 'repo', to: 'cafe', label: '', kind: 'return', caption: 'The order became a row inside SqlOrderRepository. The column order stays in there.' },
    { from: 'cafe', to: 'main', label: '"A-1"', kind: 'return', caption: 'The service returns the new id.' },
    { from: 'main', to: 'report', label: 'totalCents()', kind: 'sync', caption: 'Main asks the daily report for the day’s total.' },
    { from: 'report', to: 'repo', label: 'findAll()', kind: 'sync', caption: 'The report asks the same repository for every order, through the interface.' },
    { from: 'repo', to: 'report', label: '[A-1 latte 450]', kind: 'return', caption: 'The rows come back as Order records, so the report never parses text.' },
    { from: 'report', to: 'main', label: '450', kind: 'return', caption: 'Calls flowed from the rules down to the storage and back. In the source code, though, the storage class depends on the rules’ interface.' },
  ],
};

/** Which collaborators deserve an interface. */
const invertTree: DecisionNode = {
  id: 'outside',
  question: 'Does it touch a database, network, file or clock?',
  options: [
    {
      label: 'Yes',
      next: {
        id: 'invert',
        recommendation: 'Invert it behind an interface the rules own',
        reason: 'Outside systems change, differ between places, and are slow or unpredictable in tests. An interface lets each one plug in behind the rules.',
      },
    },
    {
      label: 'No',
      next: {
        id: 'stable',
        question: 'Is it a stable value or JDK type?',
        options: [
          {
            label: 'Yes',
            next: {
              id: 'direct',
              recommendation: 'Depend on it directly',
              reason: 'String, List, LocalDate and your own records will not be swapped. An interface would add a file and nothing else.',
            },
          },
          {
            label: 'No',
            next: {
              id: 'second',
              question: 'Do you need a second version or a fake?',
              options: [
                {
                  label: 'Yes',
                  next: {
                    id: 'extract',
                    recommendation: 'Extract an interface now',
                    reason: 'A second implementation, or a test that needs a stand-in, is the signal. Name the interface after what its user needs.',
                  },
                },
                {
                  label: 'Not yet',
                  next: {
                    id: 'wait',
                    recommendation: 'Keep it concrete for now',
                    reason: 'Extracting an interface later is a small, safe refactoring. An interface with one implementation and no test need is clutter.',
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

const PAIN_ORDER = ['OrderService.java', 'DailyReport.java', 'SqlOrderDatabase.java', 'Main.java'];
const EXAMPLE_ORDER = ['OrderRepository.java', 'Order.java', 'OrderService.java', 'DailyReport.java', 'SqlOrderRepository.java', 'InMemoryOrderRepository.java', 'Main.java'];
const BA_ORDER = [
  'OrderService.java',
  'DailyReport.java',
  'OrderRepository.java',
  'Order.java',
  'SqlOrderDatabase.java',
  'SqlOrderRepository.java',
  'MemoryOrderStore.java',
  'InMemoryOrderRepository.java',
  'OrderServiceTest.java',
  'InMemoryOrderRepositoryTest.java',
];

const before = unitFiles(`${U}/before`, { order: BA_ORDER });
const beforeChanged = unitFiles(`${U}/before-changed`, { order: BA_ORDER });
const after = unitFiles(`${U}/after`, { order: BA_ORDER });
const afterChanged = unitFiles(`${U}/after-changed`, { order: BA_ORDER });

/** The order code's dependency graph before and after inversion, and with the market stall added (tests left out). */
export const dipDependencies: DependencyGraphPreset = {
  title: 'Dependencies in the order code, before and after inversion',
  versions: [
    {
      label: 'Before: rules on top of SQL',
      caption: 'OrderService and DailyReport both point at SqlOrderDatabase, so the database class sits under everything.',
      files: unitFiles(`${U}/before`, { order: BA_ORDER, tests: 'exclude' }),
    },
    {
      label: 'After: the detail plugs in',
      caption: 'SqlOrderRepository points at OrderRepository, the interface the rules own. Nothing points at the SQL class.',
      files: unitFiles(`${U}/after`, { order: BA_ORDER, tests: 'exclude' }),
    },
    {
      label: 'After, plus the market stall',
      caption: 'InMemoryOrderRepository joins the same way. No arrow out of OrderService or DailyReport changed.',
      files: unitFiles(`${U}/after-changed`, { order: BA_ORDER, tests: 'exclude' }),
    },
  ],
};

export const dipLesson: StandardLesson = {
  id: 'dip',
  module: 'm3',
  order: 5,
  number: '3.5',
  title: 'Dependency Inversion Principle',
  idea: 'High-level policy should depend on an abstraction it owns, not on low-level details; the details implement that abstraction, so they plug in without the policy changing.',
  minutes: 13,
  prerequisites: ['abstract-vs-interface', 'cohesion-coupling', 'ocp'],
  outcomes: [
    'Tell high-level policy from low-level details, and spot rule code that depends on a concrete database or vendor class.',
    'Invert a dependency with an interface the policy owns and shapes, so a new detail plugs in as a new class.',
    'Explain in an interview how dependency inversion differs from dependency injection, and which dependencies are worth inverting.',
  ],
  analogy: {
    title: 'A lamp and a wall socket',
    body: "A lamp plugs into a socket, not straight into the power plant. It only knows the socket's shape and voltage. The power company can switch from coal to wind, or you can run the lamp from a camping battery, and the lamp never changes.\n\nNotice who the socket is designed around: the appliances. The power plant meets the socket's standard, not the other way round. In code, `OrderService` is the lamp, `OrderRepository` is the socket, and the database is the power plant.",
  },
  pain: {
    story:
      "Daily Grind's `OrderService` places orders and numbers them A-1, A-2, and so on. It saves each one through `SqlOrderDatabase`, the class that talks to the café's Structured Query Language (SQL) database, by writing a row of text. `DailyReport` reads those rows back to total the day. Everything works, and both classes are even handed the database through their constructors.",
    code: unitFiles(`${U}/pain`, { order: PAIN_ORDER }),
    changeRequest: '"Daily Grind is opening a weekend market stall with no network. Keep the stall\'s orders in memory, and the daily report must still work."',
    hurts: [
      'Both `OrderService` and `DailyReport` hold a `SqlOrderDatabase`, so a storage decision forces edits to the classes that hold the ordering rules.',
      'The rules build and read rows themselves: the table name `"orders"` and the column order are repeated in both classes.',
      'A second store means an if/else in every class that touches orders, and a third store means another branch in each.',
    ],
  },
  steps: [
    {
      title: 'Find the policy and the details',
      md: '[[high-level policy|High-level policy]] is the code that makes business decisions: a drink must cost something, and orders are numbered A-1, A-2. [[low-level detail|Low-level details]] are the mechanisms underneath, such as database tables, files and network calls. Here the arrows run from policy down to detail: both rule classes hold a `SqlOrderDatabase` and speak its language of tables and rows. So a storage decision, like the market stall, lands in the rules.',
      diagram: {
        kind: 'umlCode',
        title: 'The rules depend on the database class',
        diagram: painDiagram,
        files: unitFiles(`${U}/pain`, { only: ['OrderService.java', 'DailyReport.java', 'SqlOrderDatabase.java'] }),
        caption: 'Both rule classes point at the concrete database. Hover an arrow to find the field that creates it.',
      },
      callout: {
        tone: 'simplification',
        md: '`SqlOrderDatabase` keeps its rows in a list so the code runs in your browser. A real one would open a connection through Java Database Connectivity (JDBC) and send SQL to a database server, which makes the coupling worse: the rules could not even be tested without that server.',
      },
    },
    {
      title: 'Both sides depend on an abstraction',
      md: 'The [[Dependency Inversion Principle]] (DIP) has two parts. High-level modules should not depend on low-level modules; both should depend on [[abstraction|abstractions]]. Abstractions should not depend on details; details should depend on abstractions. Here the abstraction is the [[interface]] `OrderRepository`: the two rule classes use it, and `SqlOrderRepository` implements it.',
      diagram: { kind: 'uml', diagram: invertedDiagram, caption: 'OrderService and DailyReport point at OrderRepository, and so does the SQL class.', title: 'The rules and the SQL class meet at an interface' },
    },
    {
      title: 'The interface belongs to the policy',
      md: "The inversion is about ownership. `OrderRepository` is written in the order code's words, `save(Order)` and `findAll()`, not in the database's words, `insertRow(table, values)`. It lives with the rules, so the SQL class has to know the rules' interface, never the other way round. At run time the calls still flow from policy to detail; only the source-code dependency turned around.",
      diagram: { kind: 'sequence', spec: placeSequence, caption: 'Control flows from the rules to the storage and back. Neither rule class ever sees a row of text.', title: 'Sequence of placing an order and totaling the day' },
      callout: {
        tone: 'mistake',
        md: 'Dependency inversion is not dependency injection. The first `OrderService` already received its database through the constructor, which is injection, yet it still depended on the concrete class. Injection decides who creates a collaborator; inversion decides what type you depend on. [Dependency injection by hand](/learn/m3/dependency-injection) covers the first.',
      },
    },
    {
      title: 'Watch the arrows turn',
      md: 'A [[dependency graph]] draws an arrow from each class to every class its code mentions. Before, both rule classes point at `SqlOrderDatabase`, so the database sits under everything. After, `SqlOrderRepository` points at `OrderRepository` just like the rules do: the detail has become a plug-in. The third version adds the market stall’s `InMemoryOrderRepository`, and no arrow out of `OrderService` or `DailyReport` changes.',
      diagram: {
        kind: 'visualizer',
        id: 'dependency-graph',
        preset: dipDependencies,
        caption: 'Switch versions to watch the database class move from the bottom of the graph to the edge. Hover a class to light up its arrows.',
      },
    },
    {
      title: 'Decide which dependencies to invert',
      md: 'Not every dependency needs an interface. Invert the ones that cross a boundary to something that changes, differs between places, or is slow or unpredictable in tests: databases, networks, files, clocks and vendors. Depend directly on stable things, such as `String`, `List` or your own `Order` record. Answer the questions for each collaborator in your design.',
      diagram: { kind: 'decision', title: 'Should this dependency be inverted?', tree: invertTree, caption: 'Follow the questions for one collaborator; the path ends in a recommendation and the reason for it.' },
    },
  ],
  example: {
    intro:
      'Seven files: the `Order` record, the `OrderRepository` interface the rules own, the two rule classes, two storage classes that plug in, and a `Main` that wires the café and the stall. Turn on line notes for the reasoning behind each line.',
    files: unitFiles(`${U}/example`, { order: EXAMPLE_ORDER }),
    mainClass: 'dailygrind.orders.Main',
    lineNotes: {
      'dailygrind/orders/OrderRepository.java:6': 'The abstraction. It is named after what the rules need, not after the database.',
      'dailygrind/orders/OrderRepository.java:7': 'save takes an Order, a word from the rules. No table names, no rows, no SQL.',
      'dailygrind/orders/OrderService.java:7': 'The field is typed by the interface, so this class compiles without any storage class existing.',
      'dailygrind/orders/OrderService.java:10': 'Whoever builds the service decides which storage it gets. That choice is not this class’s business.',
      'dailygrind/orders/OrderService.java:15': 'The rules stay here: a drink must cost something.',
      'dailygrind/orders/OrderService.java:19': 'One call through the interface. At run time it reaches SQL or memory; this line never knows which.',
      'dailygrind/orders/DailyReport.java:19': 'The report reads Order records, not text columns. Parsing rows became the storage class’s job.',
      'dailygrind/orders/SqlOrderRepository.java:7': 'The detail depends on the abstraction. This implements clause is the arrow that points up, toward the rules.',
      'dailygrind/orders/SqlOrderRepository.java:15': 'The SQL details live here and only here: the column order, and prices stored as text.',
      'dailygrind/orders/InMemoryOrderRepository.java:8': 'A second detail, for the market stall. Adding it changed no other file.',
      'dailygrind/orders/Main.java:6': 'Main makes the choice. Apart from the class itself, it is the only code that names SqlOrderRepository.',
      'dailygrind/orders/Main.java:13': 'The same OrderService class, plugged into different storage.',
    },
    output: unitOutput(`${U}/example`),
    notes: [
      {
        tone: 'javaNote',
        md: 'The example keeps everything in one package to stay small. In a bigger codebase, put `OrderRepository` in the order package and the storage classes in their own package, such as `dailygrind.orders.storage`, which imports the order package and never the reverse.',
      },
    ],
  },
  beforeAfter: {
    intro: 'Here is the change both ways. Before, the two rule classes hold a `SqlOrderDatabase`; after, they hold an `OrderRepository`, and the SQL class implements it. Then add the market stall to each.',
    changeRequest: '"Daily Grind is opening a weekend market stall with no network. Keep the stall\'s orders in memory, and the daily report must still work."',
    before,
    beforeChanged,
    after,
    afterChanged,
    filesTouched: { before: countTouched(before, beforeChanged), after: countTouched(after, afterChanged) },
    summary:
      'Before, the stall edits `OrderService` and `DailyReport`, which each grow the same if/else between the database and the memory store, plus the test. After, it edits nothing: `InMemoryOrderRepository` and its test are new files, and the rules already accept any `OrderRepository`.',
  },
  exerciseId: 'dip-order-repository',
  visualizerIds: [],
  tryIt:
    "Daily Grind's `OrderService` gives every fifth drink free, but it creates its own `MySqlOrderDatabase` and builds rows itself. Make the database class implement `OrderRepository`, hand the service an `OrderRepository` through its constructor, and watch the tests check the loyalty rule against a small fake. Design checks confirm that the service no longer mentions the database class.",
  tryItBlocks: [
    {
      kind: 'quickCheck',
      question: {
        kind: 'single',
        id: 'dip-try-1',
        prompt: '`OrderService` needs to save orders and read them back. Which abstraction follows the Dependency Inversion Principle?',
        options: [
          { text: '`interface OrderRepository { void save(Order order); List<Order> findAll(); }`', correct: true, why: 'It speaks the rules’ language. SQL, memory or a test fake can all implement it.' },
          { text: '`interface OrderTable { void insertRow(String table, List<String> values); }`', correct: false, why: 'It mirrors the database, so the rules would still build rows and know table names. The abstraction depends on the detail.' },
          { text: '`interface MySqlOrders { void save(Order order) throws SQLException; }`', correct: false, why: 'The name and the checked exception both leak the detail. Every caller would have to handle a database exception.' },
          { text: '`abstract class OrderService { abstract Connection connection(); }`', correct: false, why: 'The rules would become a base class that still asks for a database connection, the very detail we wanted to hide.' },
        ],
      },
    },
  ],
  whenToUse: {
    useWhen: [
      'Business rules talk to something outside the program: a database, a payment provider, the file system or the network.',
      'A detail is likely to change, or to differ between places, such as the café and the market stall.',
      'You want to test the rules without the slow or unreliable detail behind them.',
    ],
    avoidWhen: [
      'The dependency is stable and part of the language, such as `String`, `List` or `LocalDate`.',
      'There is one implementation, no testing pain, and no sign of a second one; an interface would be ceremony.',
      'The code is a short script or a throwaway prototype.',
    ],
    costs: [
      'An extra interface, and one more hop when you read the code.',
      'A good abstraction takes thought; a careless one leaks the detail anyway.',
      'Something has to create the implementation and hand it in, usually `Main`.',
    ],
    alternatives: [
      'Pass a function, such as a `Consumer<Order>`, when the rules need just one operation.',
      'Use an abstraction the platform already gives you, such as `java.time.Clock`, `javax.sql.DataSource` or `java.nio.file.Path`.',
      'Keep the concrete class for now, and extract the interface when a second implementation or a test needs it.',
    ],
    comparison: {
      caption: 'The same order code, depending on a concrete class or on an interface it owns.',
      columns: ['', 'Depends on the concrete class', 'Depends on its own interface'],
      rows: [
        ['The rules import', 'SqlOrderDatabase', 'OrderRepository'],
        ['A new kind of storage', 'Edits every rule class', 'One new class'],
        ['Testing the rules', 'Needs the database', 'A ten-line fake'],
        ['Extra code', 'None', 'An interface, plus wiring in Main'],
      ],
    },
  },
  inTheJdk: [
    {
      api: '`java.sql.Connection` and `ResultSet`',
      explanation: 'In the Java Development Kit (JDK), Java Database Connectivity is made of interfaces. Your code calls `Connection`, `PreparedStatement` and `ResultSet`, and each database vendor ships a driver that implements them, so the code that uses them never names a vendor class.',
    },
    {
      api: '`java.util.ServiceLoader`',
      explanation: 'A library declares a service interface, and `ServiceLoader` finds the classes that implement it at run time. `DriverManager` finds database drivers this way, without depending on any of them.',
    },
    {
      api: '`System.Logger`',
      explanation: 'Since Java 9, JDK classes log through the `System.Logger` interface. An application can route those messages to its own logging library through `System.LoggerFinder`, and the JDK never depends on that library.',
    },
  ],
  interview: {
    whenToMention:
      'As soon as your design has a service that talks to a database, a payment provider, the clock or any other outside system. Say that the service depends on an interface you own, and that the outside system plugs in behind it.',
    sayItLikeThis: [
      '`OrderService` is policy, so it shouldn’t know about SQL. I’ll give it an `OrderRepository` interface shaped by what it needs, and put the SQL behind that.',
      'The interface lives with the order code, so the database adapter depends on the rules, not the other way round.',
      'For tests and the market stall, I can plug in an in-memory repository without touching the rules.',
    ],
    followUps: [
      {
        q: "Isn't dependency inversion just dependency injection?",
        a: 'No. Inversion is about which way the source-code dependency points: toward an abstraction the policy owns. Injection is one way to hand the implementation over at run time. You can inject a concrete class and still break the principle, as the first `OrderService` did.',
      },
      {
        q: 'Do you need an interface for every class, then?',
        a: 'No. Invert dependencies that cross a boundary to something volatile or slow: databases, networks, clocks and vendors. Stable things such as `String`, `List` or your own value objects can be used directly, and an interface can be extracted later if a second implementation appears.',
      },
      {
        q: "What does 'abstractions should not depend on details' mean in practice?",
        a: 'The interface must not mention the detail: no SQL strings, table names, vendor types or vendor exceptions. If `save` were declared `throws SQLException`, every caller would depend on the database library again.',
      },
    ],
    redFlags: [
      'A service whose field or parameter is typed as a concrete database, network or vendor class.',
      'An interface that mirrors the detail, such as `insertRow(String table, List<String> values)`.',
      'Business rules that build SQL strings or parse rows.',
      'An interface in front of every class, including stable values, "just in case".',
    ],
  },
  mistakes: [
    'Shaping the interface after the database: `insertRow(String table, List<String> values)` keeps tables and rows in the rules, behind a new name.',
    'Thinking constructor injection is enough. A constructor that takes a `SqlOrderDatabase` still ties the rules to SQL; the parameter’s type is what matters.',
    'Letting the detail leak through the interface, as in `save(Order) throws SQLException`, so every caller depends on the database library again.',
    'Putting the interface in the storage package, so the order code has to import storage anyway and the arrow still points down.',
    'Inverting everything. An interface in front of `String`, `List` or a stable value object adds a file and no flexibility.',
  ],
  quiz: [
    {
      kind: 'predictOutput',
      id: 'dip-q1',
      prompt: '`Till` depends only on the `OrderLog` interface, and each till is handed a different implementation. What does this print?',
      snippetId: 'dip-two-logs',
      distractors: [
        'SQL <- latte 450\nSQL <- mocha 500\nSQL <- tea 300\nstall: []',
        'stall: [latte 450, tea 300]\nSQL <- mocha 500',
        'SQL <- mocha 500\nstall: [latte 450, mocha 500, tea 300]',
      ],
      distractorWhy: [
        'Only the café till was handed the printing log. The stall till was handed `stallMemory::add`, so its lines go into the list.',
        'The café log prints the moment `cafe.sell` runs, which is before the last line prints the list.',
        'Each till keeps the log it was given. The café mocha goes to the printing log, never into the stall list.',
      ],
      why: 'Each `Till` calls `log.record` without knowing what is behind it. The stall till adds to a list and the café till prints at once, so one line prints early and the list holds two drinks.',
    },
    {
      kind: 'single',
      id: 'dip-q2',
      prompt: 'Which statement describes the Dependency Inversion Principle?',
      options: [
        { text: 'High-level policy and low-level details both depend on an abstraction, and the abstraction is shaped by the policy.', correct: true, why: 'That is both halves: the rules and the details meet at an interface, and the interface speaks the rules’ language.' },
        { text: 'Low-level classes should call high-level classes, instead of the other way round.', correct: false, why: 'At run time the rules still call the details. What turns around is the source-code dependency, not the direction of the calls.' },
        { text: 'Every class should have an interface, and code should depend only on interfaces.', correct: false, why: 'Stable things such as `String` or a value record need no interface. The principle targets dependencies on volatile details.' },
        { text: 'A class should receive its collaborators through its constructor.', correct: false, why: 'That is dependency injection. You can inject a concrete `SqlOrderDatabase` and still depend on the detail.' },
      ],
    },
    {
      kind: 'spotLines',
      id: 'dip-q3',
      prompt: 'Click the three lines where `DailyReport`, a rule class, depends on storage details.',
      file: unitFile(`${U}/pain`, 'DailyReport.java'),
      answerLines: [7, 19, 20],
      why: {
        7: 'The field is typed as the concrete database class, so the report cannot work with any other storage.',
        19: 'The report knows the table name, and that orders come back as lists of text.',
        20: 'The report knows the price is the third column and is stored as text, which is how this database lays out its rows.',
      },
    },
    {
      kind: 'single',
      id: 'dip-q4',
      prompt: '`OrderService` needs storage. Where should the `OrderRepository` interface live, and who decides its methods?',
      options: [
        { text: 'With the order code, and the order code decides: `save(Order)` and `findAll()`.', correct: true, why: 'The policy owns the abstraction, so storage classes depend on the rules and never the reverse.' },
        { text: 'With the SQL code, mirroring the database: `insertRow` and `selectRows`.', correct: false, why: 'An interface shaped like the database is an abstraction that depends on a detail. The rules would still think in tables.' },
        { text: 'In a shared utilities package, with every method any class might need.', correct: false, why: 'A grab-bag interface belongs to nobody and keeps growing. Shape it after what its user needs.' },
        { text: 'Nowhere: `OrderService` should extend `SqlOrderRepository` and override what it needs.', correct: false, why: 'Inheriting from the detail ties the rules to it even more tightly than a field does.' },
      ],
    },
    {
      kind: 'multi',
      id: 'dip-q5',
      prompt: 'In the improved design, which changes need no edit to `OrderService`?',
      options: [
        { text: 'Moving the café from the SQL database to a cloud document store', correct: true, why: 'A new class implements `OrderRepository`, and `Main` hands it in. The rules never see it.' },
        { text: "Keeping the market stall's orders in memory", correct: true, why: '`InMemoryOrderRepository` plugs in the same way, as a new class.' },
        { text: 'Testing the numbering rule without any database', correct: true, why: 'A test hands the service a small fake `OrderRepository`.' },
        { text: 'Numbering the stall’s orders B-1, B-2 instead of A-1, A-2', correct: false, why: 'Numbering is policy, and it lives in `OrderService`. Inversion protects the rules from storage changes, not from rule changes.' },
        { text: "Saving the customer's name with every order", correct: false, why: 'That changes `Order` and what the rules pass to `save`, so the abstraction itself changes, and its users with it.' },
      ],
    },
  ],
  takeaways: [
    'High-level policy depends on an abstraction it owns; low-level details implement it.',
    'Shape the interface after what the policy needs, never after the detail, so no SQL, vendor types or rows leak through.',
    'Once the dependency is inverted, a new storage, a test fake or a market stall plugs in as a new class, and the rules stay untouched.',
  ],
  deeper: [
    {
      title: 'ports and adapters',
      blocks: [
        {
          kind: 'prose',
          md: 'Scale the idea up and you get hexagonal architecture, also called ports and adapters. Each interface the core owns, like `OrderRepository`, is a port; each class that plugs in, like `SqlOrderRepository`, is an adapter. The package rule is the one from this lesson: adapters import the core, and the core imports no adapter.',
        },
      ],
    },
    {
      title: 'thread safety',
      blocks: [
        {
          kind: 'prose',
          md: 'An interface says nothing about threads, so say it in the Javadoc. `InMemoryOrderRepository` uses a plain `ArrayList`, which is fine for one stall tablet but unsafe if several threads save at once; a server version could use a `CopyOnWriteArrayList` or `synchronized` methods, and the rules would not change. `OrderService` has its own race: `nextNumber++` from two threads can hand out the same id, which an `AtomicInteger` fixes.',
        },
      ],
    },
    {
      title: 'modern Java: a lambda as the detail',
      blocks: [
        {
          kind: 'prose',
          md: 'When the policy needs only one operation, make the abstraction a [[functional interface]]. Then a lambda or a method reference can be the detail, as in `new Till(stallMemory::add)` from the quiz. For several operations, such as `save` and `findAll`, a named interface with named classes reads better.',
        },
      ],
    },
    {
      title: 'the classic form of records and List.copyOf',
      blocks: [
        {
          kind: 'prose',
          md: 'Before Java 16, write `Order` as a final class with private final fields, a constructor, accessors, and hand-written `equals`, `hashCode` and `toString`. Before Java 10, return `Collections.unmodifiableList(new ArrayList<>(orders))` instead of `List.copyOf(orders)`.',
        },
      ],
    },
  ],
  flashcards: [
    { front: 'State the Dependency Inversion Principle.', back: 'High-level modules should not depend on low-level modules; both depend on abstractions. Abstractions should not depend on details; details depend on abstractions.' },
    { front: "What is 'inverted' in dependency inversion?", back: 'The source-code dependency: the detail now points at an interface the policy owns, against the flow of control.' },
    { front: 'Who should own and shape the interface?', back: 'The high-level policy that uses it, in its own words, such as save(Order) rather than insertRow(table, values).' },
    { front: 'Is injecting a concrete class enough to follow the principle?', back: 'No. The parameter’s type still names the detail.' },
    { front: 'Which dependencies are worth inverting?', back: 'Ones that cross a boundary to something volatile or slow: databases, networks, files, clocks and vendors.' },
    { front: 'Give a JDK example of dependency inversion.', back: 'JDBC: code uses the Connection and ResultSet interfaces, and each database vendor’s driver implements them.' },
  ],
  glossaryTerms: [
    'dependency-inversion-principle',
    'high-level-policy',
    'low-level-detail',
    'abstraction',
    'interface',
    'dependency',
    'coupling',
    'dependency-graph',
    'repository',
    'dependency-injection',
    'constructor-injection',
    'test-double',
    'composition-root',
    'functional-interface',
    'record',
    'thread-safe',
  ],
  related: ['dependency-injection', 'program-to-interface', 'ocp', 'isp', 'packages', 'repositories', 'strategy'],
};

export default dipLesson;
