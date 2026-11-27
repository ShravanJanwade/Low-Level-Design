import type { SequenceSpec, StandardLesson, StateSpec, UmlDiagram } from '../types';
import { countTouched, unitFile, unitFiles, unitOutput } from '../java';

const U = 'lessons/lesson-7-1-strategy';

/** The Strategy structure: Checkout holds a PricingStrategy; each rule implements it. */
export const strategyDiagram: UmlDiagram = {
  classes: [
    {
      id: 'checkout',
      name: 'Checkout',
      kind: 'class',
      x: 2,
      y: 2,
      fields: [{ visibility: '-', name: 'pricing', type: 'PricingStrategy', isFinal: true }],
      methods: [
        { visibility: '+', name: 'Checkout', params: 'pricing: PricingStrategy', returns: '' },
        { visibility: '+', name: 'totalCents', params: 'subtotalCents: long', returns: 'long' },
      ],
    },
    {
      id: 'strategy',
      name: 'PricingStrategy',
      kind: 'interface',
      x: 54,
      y: 2,
      fields: [],
      methods: [{ visibility: '+', name: 'apply', params: 'subtotalCents: long', returns: 'long', isAbstract: true }],
    },
    {
      id: 'happy',
      name: 'HappyHourPricing',
      kind: 'class',
      x: 34,
      y: 26,
      fields: [],
      methods: [{ visibility: '+', name: 'apply', params: 'subtotalCents: long', returns: 'long' }],
    },
    {
      id: 'student',
      name: 'StudentPricing',
      kind: 'class',
      x: 76,
      y: 26,
      fields: [{ visibility: '-', name: 'DISCOUNT_CENTS', type: 'long', isStatic: true, isFinal: true }],
      methods: [{ visibility: '+', name: 'apply', params: 'subtotalCents: long', returns: 'long' }],
    },
  ],
  relations: [
    { id: 'holds', from: 'checkout', to: 'strategy', kind: 'association', navigable: true, label: 'pricing', toMultiplicity: '1' },
    { id: 'r-happy', from: 'happy', to: 'strategy', kind: 'realization' },
    { id: 'r-student', from: 'student', to: 'strategy', kind: 'realization' },
  ],
  stages: [
    { caption: 'One interface names the part that varies.', add: ['strategy'], focus: ['strategy'] },
    { caption: 'Each rule becomes a small class that implements it.', add: ['happy', 'student', 'r-happy', 'r-student'], focus: ['happy', 'student'] },
    { caption: 'Checkout holds a PricingStrategy and never names a concrete rule.', add: ['checkout', 'holds'], focus: ['checkout', 'holds'] },
  ],
};

const calculatorDiagram: UmlDiagram = {
  classes: [
    {
      id: 'calc',
      name: 'PriceCalculator',
      kind: 'class',
      x: 2,
      y: 2,
      fields: [],
      methods: [{ visibility: '+', name: 'totalCents', params: 'subtotalCents: long, promo: String', returns: 'long' }],
    },
  ],
  relations: [],
  stages: [{ caption: 'Every rule lives inside totalCents.', add: ['calc'], focus: ['calc'] }],
};

export const checkoutSequence: SequenceSpec = {
  participants: [
    { id: 'main', label: 'main: Main' },
    { id: 'checkout', label: 'checkout: Checkout' },
    { id: 'pricing', label: 'pricing: HappyHourPricing' },
  ],
  messages: [
    { from: 'main', to: 'checkout', label: 'totalCents(500)', kind: 'sync', caption: 'Main asks Checkout for the total of a 500-cent order.' },
    {
      from: 'checkout',
      to: 'pricing',
      label: 'apply(500)',
      kind: 'sync',
      caption: 'Checkout checks the subtotal, then calls apply on whatever PricingStrategy it holds. It does not know, or care, which class that is.',
    },
    { from: 'pricing', to: 'checkout', label: '400', kind: 'return', caption: 'HappyHourPricing takes 20% off and returns 400.' },
    {
      from: 'checkout',
      to: 'main',
      label: '400',
      kind: 'return',
      caption: 'Checkout passes the result back. Hand it a StudentPricing instead and only the middle two arrows change.',
    },
  ],
};

/** Daily Grind's order status, used in Go deeper to contrast Strategy with State. */
export const orderStatusMachine: StateSpec = {
  states: [
    { id: 'placed', label: 'Placed', x: 6, y: 6 },
    { id: 'paid', label: 'Paid', x: 28, y: 6 },
    { id: 'ready', label: 'Ready', x: 68, y: 6 },
  ],
  initialAt: { x: 1.5, y: 8.5 },
  initial: 'placed',
  transitions: [
    { id: 'pay', from: 'placed', to: 'paid', event: 'pay' },
    { id: 'brew', from: 'paid', to: 'ready', event: 'brew', guard: 'in stock', action: 'call name' },
  ],
  finals: [
    { id: 'collected', from: 'ready', event: 'collect', x: 96, y: 8.5 },
    { id: 'cancelled', from: 'placed', event: 'cancel', x: 13, y: 20 },
  ],
  events: ['pay', 'brew', 'collect', 'cancel'],
  rejections: {
    'placed:brew': "Baristas don't brew unpaid orders. The order has to be paid first.",
    'placed:collect': "There's nothing to collect yet: the order hasn't been paid or brewed.",
    'paid:pay': 'This order is already paid. Accepting a second payment would charge the customer twice.',
    'paid:collect': 'The drink is still being made, so it cannot be collected yet.',
    'paid:cancel': 'In this model a paid order needs a refund, not a cancel, so the event is rejected.',
    'ready:pay': 'This order is already paid.',
    'ready:brew': 'This drink has already been brewed.',
    'ready:cancel': 'The drink is made. Cancelling now would need a refund flow, which this model leaves out.',
  },
};

const STRATEGY_ORDER = ['PricingStrategy.java', 'HappyHourPricing.java', 'StudentPricing.java', 'WeekendPricing.java', 'Checkout.java', 'Main.java'];

const before = unitFiles(`${U}/before`);
const beforeChanged = unitFiles(`${U}/before-changed`);
const after = unitFiles(`${U}/after`, { order: STRATEGY_ORDER });
const afterChanged = unitFiles(`${U}/after-changed`, { order: STRATEGY_ORDER });

export const strategyLesson: StandardLesson = {
  id: 'strategy',
  module: 'm7',
  order: 1,
  number: '7.1',
  title: 'Strategy, or swapping the algorithm without touching the code',
  idea: 'Strategy puts each version of an algorithm in its own class behind one interface, so you can swap versions without editing the code that uses them.',
  minutes: 12,
  prerequisites: ['abstract-vs-interface', 'lambdas-streams', 'ocp'],
  outcomes: [
    'Spot the part of a design that varies and move it behind one interface.',
    'Implement and inject strategies in Java, including strategies written as lambdas.',
    'Explain in an interview why you chose Strategy, and when you would not.',
  ],
  analogy: {
    title: 'Three routes, one trip',
    body: 'A maps app offers the fastest, the shortest and a no-tolls route. The trip is the same and so is the app; only the rule for picking the route changes, and you choose it at the last moment.',
  },
  pain: {
    story:
      "Daily Grind's pricing started simple. Then came happy hour, a student discount and loyalty pricing, all inside one method. It works, and the tests pass. This kind of branching on a code is called the [[switch-on-type smell|switch-on-type smell]].",
    code: unitFiles(`${U}/pain`, { order: ['PriceCalculator.java', 'Main.java'] }),
    changeRequest: '"Marketing will add a new promotion every month."',
    hurts: [
      'Every new promotion edits `PriceCalculator.totalCents`, the same method the other rules live in.',
      'A typo such as `"HAPY_HOUR"` silently charges full price: run the code and the third line prints 500.',
      "Each change risks the other rules, so every promotion's tests have to run again.",
    ],
  },
  steps: [
    {
      title: 'Name what varies',
      md: 'Ask what changes most often in this code. It is not totaling an order; it is the pricing rule. That rule is the [[variation point]], the one place a new requirement keeps landing.',
      diagram: { kind: 'uml', diagram: calculatorDiagram, caption: 'Today every rule is buried inside one method of one class.', stage: 0, title: 'PriceCalculator before the refactor' },
    },
    {
      title: 'Put it behind one interface',
      md: 'Give the rule a name and one method: `PricingStrategy` with `apply(long subtotalCents)`. An [[interface]] lists what a rule can do without saying how. Because it has exactly one method, it is also a [[functional interface]], so a [[lambda]] can be a rule.',
      diagram: { kind: 'uml', diagram: strategyDiagram, caption: 'PricingStrategy names the part that varies.', stage: 0, title: 'The PricingStrategy interface' },
    },
    {
      title: 'Give each rule its own small class',
      md: '`HappyHourPricing` and `StudentPricing` each [[implementation|implement]] the interface. In the Unified Modeling Language (UML), that is a [[realization]]: a dashed line with a hollow triangle pointing at the interface. Each class is short, does one thing, and can be tested on its own.',
      diagram: { kind: 'uml', diagram: strategyDiagram, caption: 'Each rule is a class that implements PricingStrategy.', stage: 1, title: 'Two strategies implementing PricingStrategy' },
    },
    {
      title: 'Inject the rule into Checkout',
      md: '`Checkout` keeps a field of type `PricingStrategy` and receives it in its constructor. That is [[constructor injection]]: the caller decides which rule to use, and `Checkout` never names a concrete class. The solid arrow is an [[association]]; the label `pricing` is the field.',
      diagram: { kind: 'uml', diagram: strategyDiagram, caption: 'Checkout depends only on the interface.', stage: 2, title: 'Checkout holding a PricingStrategy' },
    },
    {
      title: 'Watch it run',
      md: 'At run time, `checkout.totalCents(500)` calls `pricing.apply(500)`. Which code runs depends on the object that was passed in, not on any `if`. That is [[polymorphism]], decided by [[dynamic dispatch]].',
      diagram: { kind: 'sequence', spec: checkoutSequence, caption: 'One call through Checkout to whichever strategy it holds.', title: 'Sequence of a checkout with happy hour pricing' },
    },
  ],
  example: {
    intro: 'Five files: the interface, two rules, the class that uses them, and a driver. Turn on line notes for the reasoning behind each choice.',
    files: unitFiles(`${U}/example`, { order: STRATEGY_ORDER }),
    mainClass: 'dailygrind.pricing.Main',
    lineNotes: {
      'dailygrind/pricing/PricingStrategy.java:5': 'One method: turn a subtotal into a total. With exactly one abstract method, lambdas can implement it too.',
      'dailygrind/pricing/HappyHourPricing.java:4': 'final: nobody needs to extend a rule. A different rule is a different class.',
      'dailygrind/pricing/HappyHourPricing.java:7': 'Money is a long count of cents, never a double. Integer division rounds down.',
      'dailygrind/pricing/StudentPricing.java:5': 'A named constant instead of a bare 100 in the code.',
      'dailygrind/pricing/StudentPricing.java:9': 'Math.max keeps an order under a dollar from going below zero.',
      'dailygrind/pricing/Checkout.java:7': 'The field is typed as the interface. Checkout never mentions HappyHourPricing or StudentPricing.',
      'dailygrind/pricing/Checkout.java:10': 'Constructor injection. requireNonNull fails fast with a clear message if the rule is missing.',
      'dailygrind/pricing/Checkout.java:14': 'Rules that never vary, like rejecting a negative subtotal, stay in Checkout.',
      'dailygrind/pricing/Checkout.java:17': 'The one line that delegates. Which apply runs depends on the object passed in.',
      'dailygrind/pricing/Main.java:6': 'Main is the one place that picks concrete classes.',
      'dailygrind/pricing/Main.java:9': 'A lambda that returns the subtotal unchanged is also a PricingStrategy.',
    },
    output: unitOutput(`${U}/example`),
  },
  beforeAfter: {
    intro: 'Take the two promotions from the example, written both ways: the if/else calculator and the strategy version. Then apply the same change request to each.',
    changeRequest: '"Add a weekend promotion: 15% off."',
    before,
    beforeChanged,
    after,
    afterChanged,
    filesTouched: { before: countTouched(before, beforeChanged), after: countTouched(after, afterChanged) },
    summary:
      'Before, the weekend promotion edits `PriceCalculator.java` and its test, the files every other rule shares. After, it adds `WeekendPricing.java` and its own test, and edits no existing file.',
  },
  exerciseId: 'strategy-loyalty-pricing',
  visualizerIds: ['strategy-swap'],
  tryIt:
    'Loyalty pricing is still stuck in the old if/else chain. Move it into its own strategy without editing `Checkout.java`; a design check compares the file with the original. The animation shows the same Checkout running three different rules.',
  whenToUse: {
    useWhen: [
      'One job has several versions and more are coming, such as promotions, parking fees or ride matching.',
      'The caller or configuration should choose the version at run time.',
      'You want to test each version alone, without the code around it.',
    ],
    avoidWhen: [
      'There is one rule and no real sign of a second. A plain method is clearer.',
      'Versions differ only by a number. Pass the number in, as in `new PercentOff(20)`.',
      'The object should switch behavior by itself as its state changes. That is the [[State pattern]].',
    ],
    costs: [
      'An extra interface, plus one class per rule to name, read and find.',
      'Something still has to choose the strategy, so that choice needs a home: a [[factory]] or a [[registry]].',
      'Rules that need a lot of data from the caller make the interface grow.',
    ],
    alternatives: [
      'An enum with a method per constant, when the set of rules is small and closed.',
      'A lambda or method reference, when a rule fits on one line.',
      'A plain parameter, when only a value changes.',
    ],
    comparison: {
      caption: 'Four ways to hold pricing rules, compared on the work a new rule causes.',
      columns: ['Approach', 'Adding a rule', 'Testing a rule', 'Reading the code'],
      rows: [
        ['if/else chain', 'Edit the same method every time', 'Only through the whole method', 'Fine at two rules, painful at ten'],
        ['Enum with behavior', 'Add a constant, which still edits the enum file', 'One constant at a time', 'Compact while the set is closed'],
        ['Strategy classes', 'Add one new class; nothing else changes', 'Each class alone', 'One small file per rule'],
        ['Lambdas', 'Pass a new lambda', 'Easy for one-liners', 'Great until a rule needs a name and tests'],
      ],
    },
  },
  inTheJdk: [
    {
      api: '`Comparator`, passed to `List.sort`',
      explanation: 'The sorting algorithm stays the same; the comparison rule is a strategy you hand in, such as `Comparator.comparing(Order::total)`.',
    },
    {
      api: '`RejectedExecutionHandler`, given to a `ThreadPoolExecutor`',
      explanation: 'When the pool is full, the executor asks its handler what to do. `AbortPolicy`, `CallerRunsPolicy` and `DiscardPolicy` are interchangeable strategies.',
    },
    {
      api: '`Predicate`, passed to `Collection.removeIf`',
      explanation: '`removeIf` walks the collection, and the predicate you pass decides which elements go. The rule is chosen at the call site.',
    },
  ],
  interview: {
    whenToMention:
      'Bring Strategy up when the prompt lists several ways of doing one thing: fee rules in a parking lot, split types in Splitwise, matching in ride sharing, or eviction in a cache. Say it as soon as you spot the variation point, while you sketch the classes.',
    sayItLikeThis: [
      "Pricing rules change far more often than checkout does, so I'll put each rule behind a `PricingStrategy` interface and inject it into `Checkout`. A new promotion is then one new class, and `Checkout` never changes.",
      'The interface has one method, so a simple rule can even be a lambda.',
      "I'll choose the strategy in one place, a small factory, so the if/else doesn't just move into `Checkout`.",
    ],
    followUps: [
      {
        q: 'Who picks the strategy at run time?',
        a: 'A small factory or a `Map<PromoCode, PricingStrategy>` registry, so the choice lives in one place instead of an if/else inside `Checkout`.',
      },
      {
        q: 'What if two promotions apply at once?',
        a: 'Clarify the business rule first. Then either apply them in a fixed order with a composite strategy, or compute each one and pick the cheapest.',
      },
      {
        q: 'How is Strategy different from State?',
        a: 'With Strategy, the caller chooses the behavior. With State, the object switches its own behavior as its state changes.',
      },
    ],
    redFlags: [
      'A strategy for something that will never vary.',
      "Strategies that reach into the caller's internals.",
      'Choosing the strategy with a switch inside the class that uses it.',
    ],
  },
  mistakes: [
    "Choosing the strategy with the same if/else chain inside `Checkout`, which moves the mess instead of removing it. Pick it outside and inject it.",
    "Strategies that share mutable state, so one order's pricing leaks into the next. Keep them [[stateless]].",
    'One strategy interface with many unrelated methods. Each strategy should do one job.',
    "Passing the whole `Checkout` into `apply`. That couples every rule to Checkout's internals; pass only the data a rule needs.",
  ],
  quiz: [
    {
      kind: 'single',
      id: 'st-q1',
      prompt: 'Marketing adds a new promotion. With Strategy in place, what is the smallest correct change?',
      options: [
        {
          text: 'Add a class that implements `PricingStrategy`, and pass it to `Checkout` where orders are built.',
          correct: true,
          why: 'The new rule is new code, and `Checkout` and the existing rules stay untouched.',
        },
        { text: 'Add an `else if` branch to `Checkout.totalCents`.', correct: false, why: 'That brings the if/else chain back, and every future rule would edit `Checkout` again.' },
        {
          text: 'Add a method called `applyPromotion` to `PricingStrategy`.',
          correct: false,
          why: 'Changing the interface forces every existing strategy to change too.',
        },
        {
          text: 'Make `Checkout` abstract and subclass it once per promotion.',
          correct: false,
          why: "That uses inheritance for the variation: one Checkout subclass per rule, and you can't swap rules on an existing object.",
        },
      ],
    },
    {
      kind: 'predictOutput',
      id: 'st-q2',
      prompt: 'Both strategies below are lambdas. What does the program print?',
      snippetId: 'strategy-lambda',
      distractors: ['499.5\n0', '500\n-10', '499\n30'],
      distractorWhy: [
        '`subtotal` is a long, so 999 / 2 is integer division: 499, not 499.5.',
        'Integer division rounds 999 / 2 down to 499, and Math.max stops the second total at 0, never -10.',
        'half.apply(80) runs first and gives 40; 40 - 50 is -10, which Math.max raises to 0.',
      ],
      why: 'half.apply(999) is integer division, 499. Then half.apply(80) is 40, and fiftyOff turns 40 - 50 = -10 into 0.',
    },
    {
      kind: 'single',
      id: 'st-q3',
      prompt: 'How is Strategy different from State?',
      options: [
        {
          text: 'With Strategy the caller picks the behavior; with State the object switches its own behavior as its state changes.',
          correct: true,
          why: 'Their class diagrams look alike. The difference is who decides when the behavior changes.',
        },
        { text: 'Strategy uses interfaces, and State uses abstract classes.', correct: false, why: 'Either pattern can use either. That is a detail, not the difference in intent.' },
        { text: 'State is for concurrency, and Strategy is for algorithms.', correct: false, why: 'Neither pattern is about threads. State models an object whose behavior depends on its current state.' },
        { text: 'They are two names for the same pattern.', correct: false, why: 'The structure is similar, but the intent differs: chosen from outside versus switched from inside.' },
      ],
    },
    {
      kind: 'multi',
      id: 'st-q4',
      prompt: 'Which of these are real examples of Strategy in the Java Development Kit (JDK)?',
      options: [
        { text: 'A `Comparator` passed to `List.sort`', correct: true, why: 'The sort is fixed; the comparison rule is the swappable strategy.' },
        { text: 'A `RejectedExecutionHandler` given to a `ThreadPoolExecutor`', correct: true, why: 'Abort, caller-runs and discard are interchangeable policies for a full pool.' },
        { text: '`Math.max`', correct: false, why: 'One static function with no interchangeable implementations behind an interface.' },
        { text: 'The overloads of `String.valueOf`', correct: false, why: 'Overloads are chosen by the compiler from argument types, not swapped at run time.' },
      ],
    },
    {
      kind: 'spotLines',
      id: 'st-q5',
      prompt: 'This `Checkout` uses strategies but still breaks the Open/Closed Principle. Click the lines that tie it to specific promotions.',
      file: unitFile(`${U}/quiz-spot`, 'Checkout.java'),
      answerLines: [13, 14, 16],
      why: {
        13: 'It checks one specific promo code. Every new promotion adds another branch here.',
        14: '`new HappyHourPricing()` names a concrete strategy, so Checkout depends on it directly.',
        16: '`new StudentPricing()` is another concrete dependency, and the bare else makes it the silent default for any typo.',
      },
    },
  ],
  takeaways: [
    'Strategy isolates the part that varies behind one interface.',
    "Inject the strategy; don't choose it inside the class that uses it.",
    'When the interface has one method, a lambda is often all the strategy you need.',
  ],
  deeper: [
    {
      title: 'choosing the strategy at run time',
      blocks: [
        {
          kind: 'prose',
          md: "Someone still has to turn a promo code into a strategy. Put that choice in one place: a [[registry]] that maps codes to strategies. `Checkout` stays unaware of codes, and an unknown code comes back as an empty `Optional` instead of a silent full price.",
        },
        { kind: 'code', files: unitFiles(`${U}/deeper-registry`, { only: ['PromotionRegistry.java', 'Main.java'] }), runnable: false, caption: 'A registry keeps the code-to-rule mapping in one place.' },
      ],
    },
    {
      title: 'thread safety',
      blocks: [
        {
          kind: 'prose',
          md: 'A [[stateless]] strategy, one with no fields that change, is automatically [[thread-safe]]. One `HappyHourPricing` object can serve every barista at once. If a strategy must keep state, such as a running count, make that state immutable or create one strategy object per use.',
        },
      ],
    },
    {
      title: 'enums, method references and the classic form',
      blocks: [
        {
          kind: 'prose',
          md: 'When the set of rules is closed and small, an enum can implement the interface, one constant per rule. A method reference such as `Main::roundDownToDollar` is a strategy too. Before Java 8 there were no lambdas, so strategies were written as anonymous classes; interviewers on older codebases still use that form.',
        },
        { kind: 'code', files: unitFiles(`${U}/deeper-enum`, { only: ['Promotion.java', 'Main.java'] }), runnable: false, caption: 'An enum strategy, a method reference, and an anonymous class.' },
        {
          kind: 'callout',
          tone: 'simplification',
          md: 'Real pricing needs an explicit rounding rule. This lesson rounds down because integer division does; real systems often use `BigDecimal` with a named `RoundingMode`.',
        },
      ],
    },
    {
      title: 'Strategy versus State, side by side',
      blocks: [
        {
          kind: 'prose',
          md: "With Strategy, the caller hands `Checkout` a rule and the rule stays put. With the [[State pattern]], the object changes its own behavior as events arrive: the same `pay` event means something different for a placed order than for a paid one. Fire events in the [[state diagram]] below and watch which ones the order rejects.",
        },
        { kind: 'state', spec: orderStatusMachine, caption: "A Daily Grind order's status. The order itself decides what each event means right now.", title: 'Order status state machine' },
      ],
    },
  ],
  flashcards: [
    { front: 'What problem does the Strategy pattern solve?', back: 'Several versions of one algorithm that change independently of the code using them. Each version goes in its own class behind one interface.' },
    { front: 'In Strategy, who chooses which strategy to use?', back: 'The caller or configuration, usually once, at construction. The class that uses the strategy never chooses it.' },
    { front: 'Strategy versus State, in one sentence?', back: 'Strategy: the caller picks the behavior. State: the object switches its own behavior as its state changes.' },
    { front: 'When is a lambda enough for a strategy?', back: 'When the interface has one method and the rule is short. Give it a class once it needs a name, state or its own tests.' },
    { front: 'Name two Strategy examples in the JDK.', back: 'A Comparator passed to List.sort, and a RejectedExecutionHandler such as CallerRunsPolicy given to a ThreadPoolExecutor.' },
    { front: 'What is the red flag when choosing a strategy?', back: 'Picking it with an if/else chain inside the class that uses it. Move the choice to a factory or a Map registry.' },
    { front: 'How do you test code that uses Strategy?', back: 'Test each strategy alone with plain unit tests, and test the context class with a stub strategy, often a lambda.' },
  ],
  glossaryTerms: [
    'strategy-pattern',
    'variation-point',
    'interface',
    'implementation',
    'functional-interface',
    'lambda',
    'constructor-injection',
    'polymorphism',
    'dynamic-dispatch',
    'realization',
    'association',
    'switch-on-type',
    'open-closed-principle',
    'registry',
    'factory',
    'state-pattern',
    'stateless',
    'thread-safe',
  ],
  related: ['state', 'template-method', 'ocp', 'replace-conditionals', 'extension-points', 'lambdas-streams'],
};

export default strategyLesson;
