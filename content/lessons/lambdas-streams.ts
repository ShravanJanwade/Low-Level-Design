import type { SequenceSpec, StandardLesson, UmlDiagram } from '../types';
import { countTouched, unitFiles, unitOutput } from '../java';

const U = 'lessons/lesson-1-12-lambdas-streams';

/** The pain's OrderBoard: one method, and one copy of the loop, per view. */
const loopsDiagram: UmlDiagram = {
  classes: [
    {
      id: 'board',
      name: 'OrderBoard',
      kind: 'class',
      x: 2,
      y: 2,
      fields: [{ visibility: '-', name: 'orders', type: 'List<Order>', isFinal: true }],
      methods: [
        { visibility: '+', name: 'OrderBoard', params: 'orders: List<Order>', returns: '' },
        { visibility: '+', name: 'unpaid', params: '', returns: 'List<Order>' },
        { visibility: '+', name: 'largeOrders', params: '', returns: 'List<Order>' },
        { visibility: '+', name: 'biggestFirst', params: '', returns: 'List<Order>' },
      ],
    },
  ],
  relations: [],
};

/** The improved board: rules arrive as parameters typed by functional interfaces. */
export const behaviorDiagram: UmlDiagram = {
  classes: [
    {
      id: 'kitchen',
      name: 'KitchenScreen',
      kind: 'class',
      x: 2,
      y: 2,
      fields: [{ visibility: '-', name: 'board', type: 'OrderBoard', isFinal: true }],
      methods: [{ visibility: '+', name: 'oatMilkOrders', params: '', returns: 'List<Order>' }],
    },
    {
      id: 'board',
      name: 'OrderBoard',
      kind: 'class',
      x: 2,
      y: 24,
      fields: [{ visibility: '-', name: 'orders', type: 'List<Order>', isFinal: true }],
      methods: [
        { visibility: '+', name: 'matching', params: 'rule: Predicate<Order>', returns: 'List<Order>' },
        { visibility: '+', name: 'sortedBy', params: 'comparator: Comparator<Order>', returns: 'List<Order>' },
      ],
    },
    {
      id: 'predicate',
      name: 'Predicate',
      kind: 'interface',
      typeParams: 'T',
      x: 66,
      y: 14,
      fields: [],
      methods: [{ visibility: '+', name: 'test', params: 't: T', returns: 'boolean', isAbstract: true }],
    },
    {
      id: 'comparator',
      name: 'Comparator',
      kind: 'interface',
      typeParams: 'T',
      x: 66,
      y: 34,
      fields: [],
      methods: [{ visibility: '+', name: 'compare', params: 'a: T, b: T', returns: 'int', isAbstract: true }],
    },
  ],
  relations: [
    { id: 'd-rule', from: 'board', to: 'predicate', kind: 'dependency', label: 'rule' },
    { id: 'd-comparator', from: 'board', to: 'comparator', kind: 'dependency', label: 'comparator' },
    { id: 'a-board', from: 'kitchen', to: 'board', kind: 'association', navigable: true, label: 'board', toMultiplicity: '1' },
  ],
  stages: [
    { caption: 'Predicate<T> is the type of a yes-or-no rule: one abstract method, test.', add: ['predicate'], focus: ['predicate'] },
    { caption: 'OrderBoard takes its rules as parameters and never names a concrete rule.', add: ['board', 'comparator', 'd-rule', 'd-comparator'], focus: ['board'] },
    { caption: 'A new screen brings its own rule as a lambda. OrderBoard does not change.', add: ['kitchen', 'a-board'], focus: ['kitchen'] },
  ],
};

/** The four everyday shapes from java.util.function. */
const shapesDiagram: UmlDiagram = {
  classes: [
    {
      id: 'function',
      name: 'Function',
      kind: 'interface',
      typeParams: 'T, R',
      x: 2,
      y: 2,
      minWidth: 26,
      fields: [],
      methods: [{ visibility: '+', name: 'apply', params: 't: T', returns: 'R', isAbstract: true }],
    },
    {
      id: 'predicate',
      name: 'Predicate',
      kind: 'interface',
      typeParams: 'T',
      x: 34,
      y: 2,
      minWidth: 26,
      fields: [],
      methods: [{ visibility: '+', name: 'test', params: 't: T', returns: 'boolean', isAbstract: true }],
    },
    {
      id: 'supplier',
      name: 'Supplier',
      kind: 'interface',
      typeParams: 'T',
      x: 2,
      y: 20,
      minWidth: 26,
      fields: [],
      methods: [{ visibility: '+', name: 'get', params: '', returns: 'T', isAbstract: true }],
    },
    {
      id: 'consumer',
      name: 'Consumer',
      kind: 'interface',
      typeParams: 'T',
      x: 34,
      y: 20,
      minWidth: 26,
      fields: [],
      methods: [{ visibility: '+', name: 'accept', params: 't: T', returns: 'void', isAbstract: true }],
    },
  ],
  relations: [],
};

/** OrderBoard.matching calling the caller's lambda once per order. */
export const matchingSequence: SequenceSpec = {
  participants: [
    { id: 'main', label: 'main: Main' },
    { id: 'board', label: 'board: OrderBoard' },
    { id: 'rule', label: 'rule: Predicate<Order>' },
  ],
  messages: [
    {
      from: 'main',
      to: 'board',
      label: 'matching(order -> !order.paid())',
      kind: 'sync',
      caption: 'Main passes a rule written as a lambda. Passing it runs nothing; the lambda is just a value.',
    },
    { from: 'board', to: 'rule', label: "test(Ana's latte)", kind: 'sync', caption: "The board's filter asks the rule about the first order." },
    { from: 'rule', to: 'board', label: 'false', kind: 'return', caption: 'Ana has paid, so the rule answers false and the order is skipped.' },
    { from: 'board', to: 'rule', label: "test(Ben's oat latte)", kind: 'sync', caption: 'Then it asks about the next order, and so on down the list.' },
    { from: 'rule', to: 'board', label: 'true', kind: 'return', caption: 'Ben has not paid: true, so his order is kept.' },
    {
      from: 'board',
      to: 'main',
      label: "[Ben's oat latte]",
      kind: 'return',
      caption: 'The board returns the kept orders. It looped over them without ever knowing what the rule meant.',
    },
  ],
};

/** unpaidCustomers(): each order travels the whole pipeline before the next one starts. */
export const pipelineSequence: SequenceSpec = {
  participants: [
    { id: 'stream', label: 'stream: Stream<Order>' },
    { id: 'filter', label: 'filter: Predicate<Order>' },
    { id: 'map', label: 'map: Function<Order, String>' },
    { id: 'names', label: 'names: TreeSet<String>' },
  ],
  messages: [
    { from: 'stream', to: 'filter', label: 'test(Ana)', kind: 'sync', caption: 'collect, the terminal operation, starts the pipeline. The first order goes to filter.' },
    { from: 'filter', to: 'stream', label: 'false', kind: 'return', caption: 'Ana has paid, so her order stops here. map never sees it.' },
    { from: 'stream', to: 'filter', label: 'test(Ben)', kind: 'sync', caption: 'The next order goes to filter.' },
    { from: 'filter', to: 'stream', label: 'true', kind: 'return', caption: 'Ben has not paid, so his order moves on.' },
    { from: 'stream', to: 'map', label: 'apply(Ben)', kind: 'sync', caption: 'Only orders that pass filter reach map, one at a time.' },
    { from: 'map', to: 'stream', label: '"Ben"', kind: 'return', caption: 'Order::customer turns the order into a name.' },
    {
      from: 'stream',
      to: 'names',
      label: 'add("Ben")',
      kind: 'sync',
      caption: 'The name lands in the TreeSet that TreeSet::new supplied. Then the next order starts its trip.',
    },
  ],
};

const BOARD_ORDER = ['Order.java', 'OrderBoard.java', 'KitchenScreen.java', 'OrderBoardTest.java', 'KitchenScreenTest.java'];

const before = unitFiles(`${U}/before`, { order: BOARD_ORDER });
const beforeChanged = unitFiles(`${U}/before-changed`, { order: BOARD_ORDER });
const after = unitFiles(`${U}/after`, { order: BOARD_ORDER });
const afterChanged = unitFiles(`${U}/after-changed`, { order: BOARD_ORDER });

export const lambdasStreamsLesson: StandardLesson = {
  id: 'lambdas-streams',
  module: 'm1',
  order: 12,
  number: '1.12',
  title: 'Lambdas, functional interfaces and streams',
  idea: 'A lambda is a small piece of behavior you pass around like a value, a functional interface gives it a type, and a stream chains such behaviors into a pipeline over a collection.',
  minutes: 13,
  prerequisites: ['abstract-vs-interface', 'generics', 'collections'],
  outcomes: [
    'Write lambdas and method references for Function, Predicate, Supplier and Consumer, and replace anonymous classes with them.',
    'Take behavior as a parameter, so a class stays unchanged while callers bring new rules.',
    'Choose between a stream and a loop, and explain the choice.',
  ],
  analogy: {
    title: 'A recipe card, not a chef',
    body: "Your friend is hosting dinner and wants your family's soup. You could hire a chef to go and cook it: a whole person with a name and a contract, just to carry one recipe. Or you hand your friend a recipe card: they already have the kitchen and the skills, and the card carries only the part that is yours. An anonymous class is the chef; a lambda is the card.",
  },
  pain: {
    story:
      "Daily Grind's barista screen shows the morning's orders in several views: unpaid, large, biggest first. Each view was written as its own loop, and the sort order as an [[anonymous-class|anonymous class]], the way Java looked before Java 8. It works, and the tests pass.",
    code: unitFiles(`${U}/pain`, { order: ['OrderBoard.java', 'Order.java', 'Main.java'] }),
    changeRequest: '"The kitchen wants its own screen of oat-milk orders, and the manager has three more views in mind."',
    hurts: [
      'Each new view copies the same six-line loop into `OrderBoard`; only the `if` line differs.',
      'The anonymous `Comparator` spends five lines of ceremony on one line of logic, `Long.compare(b.totalCents(), a.totalCents())`.',
      '`OrderBoard` changes for every view any screen wants, and every copy is one more place to type `>` where `>=` was meant.',
    ],
  },
  steps: [
    {
      title: 'Find the line that varies',
      md: "Put `unpaid()` and `largeOrders()` side by side and only one line differs: the `if` condition. That condition is a piece of behavior, so let the caller pass it in. Java needs a type for 'a piece of behavior', and that type is a [[functional interface]]: an [[interface]] with exactly one abstract method. The `java.util.function` package ships `Predicate<T>` for exactly this job, with one method, `boolean test(T t)`.",
      diagram: { kind: 'uml', diagram: loopsDiagram, caption: 'Every view is its own method with its own copy of the loop.', title: 'OrderBoard with one method per view' },
    },
    {
      title: 'Pass the rule in as a lambda',
      md: "Give `OrderBoard` one method, `matching(Predicate<Order> rule)`, and let each caller pass the rule. Write the rule as a [[lambda]]: `order -> !order.paid()` reads 'given an order, answer whether it is unpaid'. The compiler sees that `matching` wants a `Predicate<Order>` and turns the lambda into one. A parameter that carries behavior like this is a [[behavior-parameter|behavior parameter]].",
      diagram: { kind: 'uml', diagram: behaviorDiagram, stage: 2, caption: 'OrderBoard depends only on the two functional interfaces.', title: 'OrderBoard taking a Predicate and a Comparator' },
      callout: {
        tone: 'javaNote',
        md: 'Before Java 8 the same rule took an anonymous class: `new Predicate<Order>() { public boolean test(Order order) { return !order.paid(); } }`. The lambda keeps only the parameter and the body. Go deeper shows the classic form side by side.',
      },
    },
    {
      title: 'Watch the board call your lambda',
      md: "Passing the lambda runs nothing. `matching` hands it to the stream's `filter`, which calls `test` once per order and keeps the orders that get `true`. Your rule runs inside the board's loop, but the board never learns what the rule means.",
      diagram: { kind: 'sequence', spec: matchingSequence, caption: 'One call to matching, and the rule called back once per order.', title: 'Sequence of OrderBoard.matching with a lambda' },
    },
    {
      title: 'Learn the four everyday shapes',
      md: 'The `java.util.function` package has dozens of interfaces, but four shapes cover most needs. A [[Predicate]] answers yes or no, a [[Function]] turns one value into another, a [[Supplier]] produces a value from nothing, and a [[Consumer]] takes a value and returns nothing. When a lambda only calls an existing method, write a [[method reference]] instead: `Order::customer` is a `Function`, `System.out::println` is a `Consumer`, and `TreeSet::new`, a [[constructor-reference|constructor reference]], is a `Supplier`.',
      diagram: { kind: 'uml', diagram: shapesDiagram, caption: 'Four interfaces, one abstract method each. A lambda can be any of them.', title: 'Function, Predicate, Supplier and Consumer' },
    },
    {
      title: 'Chain the steps into a stream',
      md: "A [[stream]] is a pipeline over a collection: `orders.stream().filter(...).map(...).collect(...)`. `filter` and `map` are [[intermediate-operation|intermediate operations]], and they are [[lazy-evaluation|lazy]]: nothing happens until a [[terminal-operation|terminal operation]] such as `collect` or `toList()` asks for results. Then each order travels through the whole pipeline before the next one starts.\n\nStreams read best when every step has a name: filter, map, sort, collect. A loop reads better when the work stops early, throws checked exceptions, or updates several things at once. The flowchart in Try it walks through the choice.",
      diagram: { kind: 'sequence', spec: pipelineSequence, caption: 'unpaidCustomers() running: filter, then map, then into the set, one order at a time.', title: 'Sequence of a stream pipeline' },
      callout: {
        tone: 'simplification',
        md: 'The picture shows each order visiting filter and then map, which is what happens. It leaves out the internal stages the library builds to connect them, and steps such as `sorted` must collect every element before passing any on.',
      },
    },
  ],
  example: {
    intro:
      'Three files: the `Order` record, the board that takes its rules as parameters, and a driver that asks it five different questions. Every question is a lambda or a method reference, and `OrderBoard` never changes. Turn on line notes for the reasoning behind each line.',
    files: unitFiles(`${U}/example`, { order: ['OrderBoard.java', 'Main.java', 'Order.java'] }),
    mainClass: 'dailygrind.board.Main',
    lineNotes: {
      'dailygrind/board/OrderBoard.java:17': "List.copyOf makes an unmodifiable copy, so later changes to the caller's list never reach the board.",
      'dailygrind/board/OrderBoard.java:20': 'The rule arrives as a parameter. OrderBoard knows how to search, never what to look for.',
      'dailygrind/board/OrderBoard.java:21': 'filter takes a Predicate and keeps the orders for which test returns true. toList() is the terminal operation that makes the pipeline run.',
      'dailygrind/board/OrderBoard.java:24': 'Comparator is a functional interface too, so a sort order is just another parameter.',
      'dailygrind/board/OrderBoard.java:30': 'A lambda with one parameter needs no parentheses and no type: the compiler infers Order from the stream.',
      'dailygrind/board/OrderBoard.java:31': 'A method reference: Order::customer means order -> order.customer(), a Function from Order to String.',
      'dailygrind/board/OrderBoard.java:32': 'TreeSet::new is a constructor reference used as a Supplier: a fresh set that sorts the names and drops duplicates.',
      'dailygrind/board/OrderBoard.java:36': 'map takes a Function and forEach takes a Consumer. The caller decides the format and where the lines go.',
      'dailygrind/board/Main.java:16': 'The question is written where it is asked. No new method on OrderBoard.',
      'dailygrind/board/Main.java:18': 'A lambda is a value: store it in a variable typed as the functional interface, then pass it around.',
      'dailygrind/board/Main.java:21': 'comparingLong builds a Comparator from a key, and reversed() flips it to biggest first.',
      'dailygrind/board/Main.java:25': "System.out::println is a Consumer<String>. A test could pass a list's add method instead and check the lines.",
      'dailygrind/board/Order.java:6': 'A record: its components become private final fields with accessors such as customer() and paid().',
    },
    output: unitOutput(`${U}/example`),
    notes: [
      {
        tone: 'javaNote',
        md: '`Stream.toList()` arrived in Java 16. On Java 8 to 15, write `collect(Collectors.toList())`; Go deeper shows the classic forms.',
      },
    ],
  },
  beforeAfter: {
    intro:
      'Take the two views from the pain, written both ways: one loop per view, and one `matching` method that takes a [[Predicate]]. Then the kitchen asks for its oat-milk screen.',
    changeRequest: '"The kitchen wants a screen that shows only the oat-milk orders."',
    before,
    beforeChanged,
    after,
    afterChanged,
    filesTouched: { before: countTouched(before, beforeChanged), after: countTouched(after, afterChanged) },
    summary:
      'Before, the board itself must learn the new question, so the change edits `OrderBoard.java` and its test. After, `KitchenScreen` passes its own lambda to `matching`, so the change adds two files and edits none.',
  },
  exerciseId: 'lambdas-streams-order-filter',
  visualizerIds: [],
  tryIt:
    "The manager's end-of-day reports still use [[anonymous-class|anonymous classes]] and hand-written loops. Replace them with lambdas and method references, then write `customersToChase` as one stream pipeline. Design checks confirm that no anonymous class is left. The flowchart below helps you choose between a stream and a loop.",
  tryItBlocks: [
    {
      kind: 'decision',
      title: 'Stream or loop?',
      caption: 'Answer two questions about the code in front of you.',
      tree: {
        id: 'what',
        question: 'What does the code do with each element?',
        options: [
          {
            label: 'Filters, transforms or totals them into a result',
            next: {
              id: 'control',
              question: 'Does it stop early, throw a checked exception, or update several variables at once?',
              options: [
                {
                  label: 'No',
                  next: { id: 'stream', recommendation: 'Use a stream.', reason: 'A filter, map and collect pipeline names each step, and the stream does the looping and builds the result.' },
                },
                {
                  label: 'Yes',
                  next: {
                    id: 'loop-control',
                    recommendation: 'Use a plain loop.',
                    reason: 'Early exits, checked exceptions and several running totals read clearly as statements. In a stream they hide inside awkward lambdas.',
                  },
                },
              ],
            },
          },
          {
            label: 'Does something for each one, such as saving, printing or charging',
            next: {
              id: 'action',
              question: 'Is it one simple call per element?',
              options: [
                {
                  label: 'Yes',
                  next: {
                    id: 'for-each',
                    recommendation: 'Use forEach with a method reference, or a plain loop.',
                    reason: 'One call per element reads well either way, as in orders.forEach(printer::print). Keep side effects out of filter and map.',
                  },
                },
                {
                  label: 'No, several steps with error handling',
                  next: { id: 'loop-steps', recommendation: 'Use a plain loop.', reason: 'Several steps with error handling are easier to read, debug and step through as statements.' },
                },
              ],
            },
          },
        ],
      },
    },
  ],
  whenToUse: {
    useWhen: [
      'A class needs a small rule from its caller, such as a filter, a sort order or a formatter, and the rule fits in a line or two.',
      'You process a collection with filter, map, sort and collect steps that each have a clear name.',
      'The Java library already has the shape: `Comparator`, `Predicate`, `Function`, `Supplier`, `Consumer` or `Runnable`.',
    ],
    avoidWhen: [
      'The rule grows past a few lines, needs a name the business uses, or needs its own tests. Give it a class: that is the [[strategy-pattern|Strategy pattern]].',
      'The loop stops early, throws [[checked-exception|checked exceptions]], or updates several variables at once.',
      'The lambda would have to change outside state to work. Use a loop, or let `collect` and `sum` build the result.',
    ],
    costs: [
      'Stack traces through streams are longer, and a debugger steps through library code.',
      'A lambda has no name, so a long one hides its intent. Extract a method and pass a method reference.',
      'A `Stream<Long>` boxes every number. Use `mapToLong(...).sum()` for totals.',
    ],
    alternatives: [
      'A plain `for` loop, when there are few steps or the control flow is tricky.',
      'A named class that implements the interface, when the rule needs a name, fields or tests.',
      'Collection methods that take a lambda without a stream, such as `removeIf`, `forEach` and `Map.merge`.',
    ],
    comparison: {
      caption: 'Four ways to give the board a new view, compared on the work each one causes.',
      columns: ['Approach', 'Adding a view', 'Reading it', 'Testing it'],
      rows: [
        ['A loop per view', 'Edit OrderBoard every time', 'The one line that differs hides among six', 'Only through the board'],
        ['Anonymous class per rule', 'Pass a new rule, with five lines of ceremony', 'Ceremony around one line', 'The rule alone, if it is stored somewhere'],
        ['Lambda or method reference', 'Pass a one-line rule', 'Says just the rule', 'Easy for one-liners'],
        ['Named class (Strategy)', 'Add a class', 'A clear name, one more file', 'Each class alone'],
      ],
    },
  },
  inTheJdk: [
    {
      api: '`Collection.removeIf` and `Stream.filter`',
      explanation: 'In the Java Development Kit (JDK), both take a `Predicate`. `orders.removeIf(Order::paid)` deletes the paid orders from a mutable list without an explicit iterator.',
    },
    {
      api: '`Comparator.comparing`',
      explanation: 'Builds a comparator from a `Function` that extracts a key, such as `Comparator.comparing(Order::customer)`, and chains with `thenComparing` and `reversed`.',
    },
    {
      api: '`Map.computeIfAbsent`',
      explanation: 'Calls its `Function` only when the key is missing: `byCustomer.computeIfAbsent(name, key -> new ArrayList<>())` creates each list once.',
    },
    {
      api: '`Optional.orElseGet` and `Iterable.forEach`',
      explanation: '`orElseGet` calls its `Supplier` only when the `Optional` is empty, so an expensive default is built only if needed. `forEach` hands each element to a `Consumer`.',
    },
  ],
  interview: {
    whenToMention:
      "Reach for behavior parameters when a class needs small, swappable rules: a filter over a parking lot's free spots, a leaderboard's sort order, a notification's format. Use streams for queries in your code and demo, and say why when you choose a loop instead.",
    sayItLikeThis: [
      "The board shouldn't know every question a screen might ask, so `matching` takes a `Predicate<Order>`. Each screen passes its own rule as a lambda, and the board never changes.",
      "This is a filter, a map and a collect, so a stream reads best. The refund loop stops at the first failure and rolls back, so that one stays a plain loop.",
      'If a rule grows past a line or needs a name the business uses, I will make it a class that implements the same interface.',
    ],
    followUps: [
      {
        q: 'When would you replace a lambda with a named class?',
        a: 'When the rule needs a name the business uses, holds state, grows past a few lines, or deserves its own tests. The class implements the same functional interface, so callers do not change. A pricing rule usually ends up as a class, which is the Strategy pattern.',
      },
      {
        q: 'Are streams faster than loops?',
        a: 'Not usually. For small lists a loop is often a little faster, and the difference rarely matters, so choose for clarity. Parallel streams only pay off for large, computation-heavy work with no shared mutable state.',
      },
      {
        q: 'Why must local variables used in a lambda be effectively final?',
        a: 'The lambda captures the value, not the variable, and it may run later or on another thread. If the local could change, the copy and the variable would disagree. To count or total, use `count`, `sum` or `collect` instead of a counter.',
      },
    ],
    redFlags: [
      'Side effects inside `filter` or `map`, such as adding to an outside list.',
      'A ten-line lambda that nobody can name or test.',
      'Using `parallelStream()` by default because it sounds faster.',
      'A stream that wraps a `forEach` with an `if` inside, where a loop or `removeIf` says it more plainly.',
    ],
  },
  mistakes: [
    'Changing outside state from inside `filter` or `map`, such as `names.add(...)` in a `map`. Let a [[terminal-operation|terminal operation]] such as `toList()` build the result.',
    'Reusing a stream. A stream can be consumed once, and a second terminal operation throws `IllegalStateException`. Call `orders.stream()` again.',
    'Forgetting the terminal operation. Without `toList()`, `count()` or `forEach`, the lambdas in `filter` and `map` never run.',
    'Writing a long lambda with several statements. Extract a well-named private method and pass it as a [[method reference]].',
    'Declaring your own interface for a shape the library already has, such as `OrderFilter` instead of `Predicate<Order>`. Make your own only when a domain name, like `PricingStrategy`, helps.',
  ],
  quiz: [
    {
      kind: 'predictOutput',
      id: 'ls-q1',
      prompt: 'The filter prints each drink it checks. What does the program print?',
      snippetId: 'lambdas-streams-lazy',
      distractors: [
        'checking latte\nchecking mocha\nchecking espresso\nchecking flat white\npipeline built\nespresso',
        'pipeline built\nchecking latte\nchecking mocha\nchecking espresso\nchecking flat white\nespresso',
        'pipeline built\nespresso',
      ],
      distractorWhy: [
        'filter is lazy: building the pipeline runs nothing, so "pipeline built" prints before any check.',
        'findFirst stops the pipeline as soon as espresso passes, so flat white is never checked.',
        'The checks do run, one drink at a time, once findFirst starts pulling drinks through the filter.',
      ],
      why: 'Intermediate operations such as filter wait for a terminal operation. findFirst then pulls drinks one at a time and stops at the first match, espresso.',
    },
    {
      kind: 'single',
      id: 'ls-q2',
      prompt: 'Which functional interface does `Stream.filter` take?',
      options: [
        { text: '`Predicate<? super T>`', correct: true, why: 'filter keeps the elements for which test returns true, so it needs a rule that answers yes or no.' },
        { text: '`Function<? super T, ? extends R>`', correct: false, why: 'A Function turns a value into another value. That is what map takes.' },
        { text: '`Consumer<? super T>`', correct: false, why: 'A Consumer returns nothing, so filter could not decide what to keep. forEach takes one.' },
        { text: '`Supplier<T>`', correct: false, why: 'A Supplier takes no input, but filter has to look at each element.' },
      ],
    },
    {
      kind: 'single',
      id: 'ls-q3',
      prompt: 'Which method reference means the same as `order -> order.customer()`?',
      options: [
        { text: '`Order::customer`', correct: true, why: 'An unbound method reference: the stream supplies each order, and customer() is called on it.' },
        { text: '`Order::customer()`', correct: false, why: 'A method reference never has parentheses, so this does not compile.' },
        { text: '`order::customer`', correct: false, why: 'This binds to one existing variable named order, so every element would get the same answer, if it compiles at all.' },
        { text: '`Order.customer`', correct: false, why: 'That is field-access syntax, and a record component field is private. It is not a method reference.' },
      ],
    },
    {
      kind: 'single',
      id: 'ls-q4',
      prompt: 'What happens when you compile this code?',
      code: 'int unpaid = 0;\norders.forEach(order -> {\n    if (!order.paid()) {\n        unpaid++;\n    }\n});',
      options: [
        {
          text: 'It does not compile: a lambda may only use local variables that are effectively final.',
          correct: true,
          why: '`unpaid++` changes a captured local. Count with `orders.stream().filter(order -> !order.paid()).count()` instead.',
        },
        { text: 'It compiles and counts the unpaid orders.', correct: false, why: 'A lambda captures the value of a local variable, so changing that variable inside the lambda is a compile error.' },
        { text: 'It compiles, but `unpaid` stays 0.', correct: false, why: 'That is what a silent copy would do. Java refuses to compile it instead, so the bug cannot hide.' },
        { text: 'It throws `ConcurrentModificationException`.', correct: false, why: 'Nothing modifies the list. The problem is caught at compile time.' },
      ],
    },
    {
      kind: 'multi',
      id: 'ls-q5',
      prompt: 'Which of these read better as a plain loop than as a stream?',
      options: [
        {
          text: "Charge each order's card, stop at the first decline, and refund the ones already charged.",
          correct: true,
          why: 'An early exit, side effects and error handling are statements. In a stream they would hide inside lambdas.',
        },
        {
          text: 'Parse each line of a file, where parsing can throw a checked exception.',
          correct: true,
          why: 'Function and Predicate cannot throw checked exceptions, so every lambda would need its own try and catch.',
        },
        { text: 'Get the names of the unpaid customers, sorted.', correct: false, why: 'A filter, a map and a sort: each step is one line of a stream.' },
        { text: 'Total the paid orders.', correct: false, why: '`filter(Order::paid).mapToLong(Order::totalCents).sum()` says it directly.' },
      ],
    },
    {
      kind: 'predictOutput',
      id: 'ls-q6',
      prompt: 'Two functions are combined in two different orders. What does the program print?',
      snippetId: 'lambdas-streams-compose',
      distractors: ['495\n500', '550\n450', '500\n500'],
      distractorWhy: [
        'Swapped: andThen runs addTax first and the coupon second, while compose runs the coupon first.',
        'Each line runs both functions, not just the first one.',
        'The order matters: taking 50 off before adding tax gives 450 * 110 / 100 = 495.',
      ],
      why: 'andThen applies addTax, then takeCoupon: 550 - 50 = 500. compose applies takeCoupon first: (500 - 50) * 110 / 100 = 495.',
    },
  ],
  takeaways: [
    'A functional interface gives a behavior a type, so a lambda or a method reference can be passed like any other value.',
    'Take rules as parameters, such as a `Predicate<Order>` or a `Comparator<Order>`, and a class stays unchanged while callers bring new rules.',
    'Use a stream for filter, map and collect pipelines; keep a loop when the work stops early, throws checked exceptions or updates several things at once.',
  ],
  deeper: [
    {
      title: 'the classic form: anonymous classes and Collectors.toList()',
      blocks: [
        {
          kind: 'prose',
          md: "Before Java 8 there were no lambdas, so behavior traveled in [[anonymous-class|anonymous classes]]. They still have uses: an anonymous class can hold fields and implement an interface with several methods. One difference trips people up: inside an anonymous class, `this` means the anonymous object, while inside a lambda it means the enclosing object.",
        },
        {
          kind: 'prose',
          md: '`Stream.toList()` arrived in Java 16, and records in Java 16 too. On Java 8 to 15, collect with `collect(Collectors.toList())` and write `Order` as a final class with accessors. The two lists differ slightly: `toList()` returns an unmodifiable list, while `Collectors.toList()` makes no promise about the list it returns.',
        },
        {
          kind: 'code',
          files: unitFiles(`${U}/deeper-classic`, { order: ['Main.java', 'Order.java'] }),
          runnable: true,
          mainClass: 'dailygrind.board.Main',
          output: unitOutput(`${U}/deeper-classic`),
          caption: 'The same rules in the pre-Java 8 style, and a record written as a classic class.',
        },
      ],
    },
    {
      title: 'combining small rules',
      blocks: [
        {
          kind: 'prose',
          md: 'Functional interfaces come with default methods that build bigger rules from small ones. `Predicate` has `and`, `or` and `negate`; `Comparator` has `thenComparing` and `reversed`; `Function` has `andThen` and `compose`. Each small rule stays one line, and the combination reads like the requirement.',
        },
        {
          kind: 'code',
          files: unitFiles(`${U}/deeper-compose`, { only: ['Main.java'] }),
          runnable: true,
          mainClass: 'dailygrind.board.Main',
          output: unitOutput(`${U}/deeper-compose`),
          caption: 'and, negate, thenComparingLong and andThen in one driver.',
        },
      ],
    },
    {
      title: 'thread safety and parallel streams',
      blocks: [
        {
          kind: 'prose',
          md: 'A lambda that only reads its arguments and touches no shared state is [[stateless]], and so [[thread-safe]]: one rule object can serve every barista at once. Trouble starts when a lambda writes to something outside itself, such as an `ArrayList` that several threads add to.',
        },
        {
          kind: 'prose',
          md: '`parallelStream()` splits the work across threads. It only helps for large, computation-heavy work, and only when every step is stateless and touches no shared data. In a parallel stream, `forEach` visits elements in no fixed order; use `forEachOrdered` or `toList()` when order matters.',
        },
      ],
    },
    {
      title: 'your own functional interfaces, and the primitive versions',
      blocks: [
        {
          kind: 'prose',
          md: 'Declare your own functional interface when a domain name explains more than a generic one, as with `PricingStrategy` in the Strategy lesson. Mark it `@FunctionalInterface`, and the compiler rejects a second abstract method.',
        },
        {
          kind: 'prose',
          md: 'The library also has primitive versions such as `IntPredicate`, `ToLongFunction` and `LongStream`. They skip boxing every number into an object, which is why totals are written `mapToLong(Order::totalCents).sum()`.',
        },
      ],
    },
  ],
  flashcards: [
    { front: 'What is a functional interface?', back: 'An interface with exactly one abstract method, such as Predicate or Comparator. A lambda or a method reference can implement it.' },
    { front: 'Function, Predicate, Supplier, Consumer: what does each do?', back: 'Function turns T into R, Predicate answers yes or no about a T, Supplier makes a T from nothing, and Consumer accepts a T and returns nothing.' },
    { front: 'Name the four kinds of method reference.', back: 'Static (Integer::parseInt), bound to an object (System.out::println), unbound (Order::customer) and constructor (TreeSet::new).' },
    { front: 'When does a stream pipeline actually run?', back: 'Only when a terminal operation, such as toList, count or forEach, asks for results. Intermediate operations are lazy.' },
    { front: 'Why must captured local variables be effectively final?', back: 'The lambda captures their value and may run later or on another thread. Use count, sum or collect instead of changing a counter.' },
    { front: 'When does a loop read better than a stream?', back: 'When the work stops early, throws checked exceptions, or updates several variables at once.' },
    { front: 'What is the classic form of stream.toList()?', back: 'collect(Collectors.toList()), for Java 8 to 15. toList() returns an unmodifiable list; Collectors.toList() makes no promise.' },
  ],
  glossaryTerms: [
    'lambda',
    'functional-interface',
    'anonymous-class',
    'behavior-parameter',
    'method-reference',
    'constructor-reference',
    'predicate',
    'function-interface',
    'supplier',
    'consumer',
    'comparator',
    'stream',
    'intermediate-operation',
    'terminal-operation',
    'lazy-evaluation',
    'side-effect',
    'effectively-final',
    'strategy-pattern',
    'record',
  ],
  related: ['strategy', 'collections', 'generics', 'abstract-vs-interface', 'null-object-optional'],
};

export default lambdasStreamsLesson;
