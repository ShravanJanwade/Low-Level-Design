import type { DecisionNode, StandardLesson, StateSpec, UmlDiagram } from '../types';
import { countTouched, unitFile, unitFiles, unitOutput } from '../java';

const U = 'lessons/lesson-3-10-dry-kiss-yagni';

const ORDER = ['HappyHour.java', 'Checkout.java', 'MenuBoard.java', 'Receipt.java', 'HappyHourTest.java', 'NewWindowTest.java', 'Main.java'];

/** Step 3: the rule of three as a little state machine for a piece of code. */
const ruleOfThree: StateSpec = {
  states: [
    { id: 'once', label: 'Written once', x: 8, y: 5 },
    { id: 'twice', label: 'Written twice', x: 8, y: 17 },
    { id: 'shared', label: 'One shared home', x: 8, y: 29 },
  ],
  initialAt: { x: 15, y: 1.5 },
  initial: 'once',
  transitions: [
    { id: 'copy', from: 'once', to: 'twice', event: 'needed again', action: 'copy it, note the copy' },
    { id: 'extract', from: 'twice', to: 'shared', event: 'needed again', action: 'extract instead of copying' },
  ],
  events: ['needed again', 'extract now'],
  rejections: {
    'once:extract now': 'One use is not duplication. Extracting now means guessing what a shared version should look like.',
    'twice:extract now': 'Two copies may still grow apart for good reasons. The third use shows what is really common, so wait for it.',
    'shared:needed again': 'Nothing to copy: new code calls the shared home.',
    'shared:extract now': 'It already has one home.',
  },
  description: 'The rule of three: code is copied once, and extracted when it is needed a third time.',
};

/** Step 4: the over-built design someone proposes for a single happy-hour rule. */
const engineDiagram: UmlDiagram = {
  classes: [
    {
      id: 'engine',
      name: 'DiscountEngine',
      kind: 'class',
      x: 2,
      y: 2,
      fields: [{ visibility: '-', name: 'registry', type: 'RuleRegistry', isFinal: true }],
      methods: [{ visibility: '+', name: 'price', params: 'cents: long, at: LocalTime', returns: 'long' }],
    },
    {
      id: 'registry',
      name: 'RuleRegistry',
      kind: 'class',
      x: 52,
      y: 2,
      fields: [],
      methods: [
        { visibility: '+', name: 'register', params: 'rule: DiscountRule', returns: 'void' },
        { visibility: '+', name: 'all', params: '', returns: 'List<DiscountRule>' },
      ],
    },
    {
      id: 'rule',
      name: 'DiscountRule',
      kind: 'interface',
      x: 52,
      y: 18,
      fields: [],
      methods: [
        { visibility: '+', name: 'applies', params: 'at: LocalTime', returns: 'boolean', isAbstract: true },
        { visibility: '+', name: 'discount', params: 'cents: long', returns: 'long', isAbstract: true },
      ],
    },
    {
      id: 'window',
      name: 'TimeWindowRule',
      kind: 'class',
      x: 52,
      y: 34,
      fields: [
        { visibility: '-', name: 'start', type: 'LocalTime', isFinal: true },
        { visibility: '-', name: 'end', type: 'LocalTime', isFinal: true },
        { visibility: '-', name: 'percentOff', type: 'int', isFinal: true },
      ],
      methods: [],
    },
    {
      id: 'factory',
      name: 'RuleFactory',
      kind: 'class',
      x: 2,
      y: 34,
      fields: [],
      methods: [{ visibility: '+', name: 'fromConfig', params: 'line: String', returns: 'DiscountRule', isStatic: true }],
    },
  ],
  relations: [
    { id: 'r-registry', from: 'engine', to: 'registry', kind: 'association', navigable: true, label: 'registry', toMultiplicity: '1' },
    { id: 'r-rules', from: 'registry', to: 'rule', kind: 'aggregation', label: 'rules', toMultiplicity: '*' },
    { id: 'r-window', from: 'window', to: 'rule', kind: 'realization' },
    { id: 'r-creates', from: 'factory', to: 'window', kind: 'dependency', label: 'creates' },
  ],
};

/** Step 5: the simple design, linked to the example's code. */
const simpleDiagram: UmlDiagram = {
  classes: [
    { id: 'checkout', name: 'Checkout', kind: 'class', x: 2, y: 2, fields: [], methods: [] },
    { id: 'board', name: 'MenuBoard', kind: 'class', x: 30, y: 2, fields: [], methods: [] },
    { id: 'receipt', name: 'Receipt', kind: 'class', x: 58, y: 2, fields: [], methods: [] },
    {
      id: 'happyHour',
      name: 'HappyHour',
      kind: 'class',
      x: 22,
      y: 14,
      fields: [
        { visibility: '-', name: 'START', type: 'LocalTime', isStatic: true, isFinal: true },
        { visibility: '-', name: 'END', type: 'LocalTime', isStatic: true, isFinal: true },
        { visibility: '-', name: 'PERCENT_OFF', type: 'int', isStatic: true, isFinal: true },
      ],
      methods: [
        { visibility: '+', name: 'isOn', params: 'time: LocalTime', returns: 'boolean', isStatic: true },
        { visibility: '+', name: 'savingCents', params: 'listPriceCents: long', returns: 'long', isStatic: true },
        { visibility: '+', name: 'offer', params: '', returns: 'String', isStatic: true },
      ],
    },
  ],
  relations: [
    { id: 'r-checkout', from: 'checkout', to: 'happyHour', kind: 'dependency' },
    { id: 'r-board', from: 'board', to: 'happyHour', kind: 'dependency' },
    { id: 'r-receipt', from: 'receipt', to: 'happyHour', kind: 'dependency' },
  ],
};

/** Step 6: what to do when DRY, KISS and YAGNI pull in different directions. */
const conflictTree: DecisionNode = {
  id: 'same',
  question: 'Do the copies hold the same knowledge?',
  options: [
    {
      label: 'Only look alike',
      next: {
        id: 'apart',
        recommendation: 'Leave them apart',
        reason: 'Code that only looks the same will change for different reasons. Merging it couples two rules, like the student discount and happy hour.',
      },
    },
    {
      label: 'Yes',
      next: {
        id: 'flags',
        question: 'Would a shared version need flags or modes?',
        options: [
          {
            label: 'Yes',
            next: {
              id: 'keep',
              recommendation: 'Keep the copies for now',
              reason: 'A shared method full of if (forReceipt) branches is harder to read than the copies. Duplication is cheaper than the wrong abstraction.',
            },
          },
          {
            label: 'No',
            next: {
              id: 'kind',
              question: 'Is it one fact, or repeated code?',
              options: [
                {
                  label: 'One clear fact',
                  next: {
                    id: 'fact',
                    recommendation: 'Give it one home now',
                    reason: 'A single fact, such as the happy-hour window or a tax rate, gets one home from the start. Copies of a fact only drift.',
                  },
                },
                {
                  label: 'Second copy',
                  next: {
                    id: 'wait',
                    recommendation: 'Copy it and note it',
                    reason: 'Two copies of code may still grow apart. The rule of three says wait for the third, which shows what is really shared.',
                  },
                },
                {
                  label: 'Third copy',
                  next: {
                    id: 'extract',
                    recommendation: 'Extract the simplest home',
                    reason: 'One constant, one method or one small class. Not a framework: just enough that the next change edits one place.',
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

const before = unitFiles(`${U}/before`, { order: ORDER });
const beforeChanged = unitFiles(`${U}/before-changed`, { order: ORDER });
const after = unitFiles(`${U}/after`, { order: ORDER });
const afterChanged = unitFiles(`${U}/after-changed`, { order: ORDER });

export const dryKissYagniLesson: StandardLesson = {
  id: 'dry-kiss-yagni',
  module: 'm3',
  order: 10,
  number: '3.10',
  title: 'DRY, KISS and YAGNI',
  idea: "Don't repeat yourself (DRY), keep it simple (KISS), and remember that you aren't gonna need it (YAGNI): give each fact one home, build the simplest design that works, and add flexibility only when a real need arrives.",
  minutes: 14,
  prerequisites: ['cohesion-coupling', 'encapsulate-what-varies', 'ocp'],
  outcomes: [
    'Tell real duplication of knowledge from code that only looks alike, and give each fact one home.',
    "Spot speculative generality and replace it with the simplest design that meets today's requirements.",
    'Use the rule of three, and the cost of the wrong abstraction, to decide what to do when the principles conflict.',
  ],
  analogy: {
    title: 'One good road to the village',
    body: 'A village of two hundred people needs a road. Three dirt tracks that each wander there their own way are a mess: fix a bridge on one, and the other two still flood. A six-lane highway is no better, because it costs a fortune, and if the village grows toward the river instead, it points the wrong way.\n\nBuild one good two-lane road now, and widen it when the traffic shows up. One road is DRY, two lanes is KISS, and waiting to widen it is YAGNI.',
  },
  pain: {
    story:
      "Daily Grind's happy hour takes 20% off between 3 and 5 pm. Three classes need to know when it is on: `Checkout` for the price, `MenuBoard` for the banner and `Receipt` for the savings line. Each one wrote its own check. It works, and the tests pass.",
    code: unitFiles(`${U}/pain`, { order: ORDER }),
    changeRequest: '"Happy hour moves to 2 to 4 pm."',
    hurts: [
      'Moving the window means three edits in three files, and three chances to miss one.',
      'The copies already disagree. Run the code: at exactly 3:00 pm the customer pays the happy-hour price, but the receipt shows no savings.',
      'The banner\'s "until 5 pm" is a fourth copy of the same fact, hidden inside a string.',
    ],
  },
  steps: [
    {
      title: 'One fact, three copies',
      md: "The happy-hour window, 3 to 5 pm, is one fact, and Daily Grind's code states it three times in three slightly different ways. [[dry|DRY]] says every piece of knowledge should have one authoritative home. These copies have already drifted apart: at 3:00 pm sharp, the receipt disagrees with the till.",
      diagram: {
        kind: 'table',
        columns: ['Copy', 'Its check', 'At 3:00 pm sharp'],
        rows: [
          ['Checkout', 'not before 15:00, and before 17:00', 'happy hour'],
          ['MenuBoard', 'the hour is 15 or 16', 'happy hour'],
          ['Receipt', 'after 15:00, and before 17:00', 'not happy hour'],
        ],
        caption: 'Three copies of one rule, and they already disagree about the first minute of happy hour.',
      },
    },
    {
      title: 'Same text, different knowledge',
      md: 'DRY is about knowledge, not text. Happy hour takes 20% off, students get 20% off, and UK VAT is 20%: three equal numbers, three unrelated facts. Merge them into one constant and the next promotion changes the student price too. Before you remove a duplicate, ask whether both copies would change for the same reason.',
      diagram: {
        kind: 'table',
        columns: ['Rule', 'Today', 'Changes when'],
        rows: [
          ['Happy-hour discount', '20%', 'marketing plans a new promotion'],
          ['Student discount', '20%', 'the campus deal is renegotiated'],
          ['UK VAT', '20%', 'the government sets a new rate'],
        ],
        caption: 'Three 20s with three different owners. Equal values are not the same knowledge.',
      },
    },
    {
      title: 'The rule of three',
      md: 'A single fact, such as the window, deserves one home from the start. For code whose shared shape is not clear yet, follow the [[rule of three]]: write it once, copy it the second time and note it, and extract a shared version the third time. Two copies may still grow apart for good reasons, while three show you what is really common. Try extracting too early in the diagram.',
      diagram: { kind: 'state', spec: ruleOfThree, caption: 'Fire the events: extracting is refused until the code is needed a third time.', title: 'The rule of three' },
    },
    {
      title: 'YAGNI: the six-lane highway',
      md: 'Once someone decides to fix the copies, the temptation is to build for every promotion marketing might ever dream up: a rule engine, a registry and a config format. [[yagni|YAGNI]] says to wait until a real requirement asks. Every type here must be read, tested and kept working, and the guesses built into them are usually wrong. Layers like these have a name: [[speculative generality]].',
      diagram: {
        kind: 'uml',
        diagram: engineDiagram,
        caption: 'Five types, a registry and a config format, for one rule that has never had a sibling.',
        title: 'The over-built discount engine',
      },
      callout: {
        tone: 'interview',
        md: 'YAGNI is not "never plan". A few decisions are cheap today and very costly later, such as storing money in cents or keeping ids apart from database rows. Make those calls on day one, and skip the features and plug-in points.',
      },
    },
    {
      title: 'KISS: one small home',
      md: '[[kiss|KISS]] asks for the smallest design that does the job, and here that is one class that owns the window and the discount. `Checkout`, `MenuBoard` and `Receipt` ask `HappyHour` instead of deciding for themselves. If a second promotion really arrives, turning this class into an interface takes minutes, and by then you will know what the two have in common.',
      diagram: {
        kind: 'umlCode',
        diagram: simpleDiagram,
        files: unitFiles(`${U}/example`, { only: ['HappyHour.java', 'Checkout.java', 'MenuBoard.java', 'Receipt.java'] }),
        caption: 'One home for the rule and three callers that ask it. Click a class to open its code.',
        title: 'The happy-hour rule in one place',
      },
    },
    {
      title: 'When the principles pull apart',
      md: 'The three usually agree, but not always. Removing duplication can demand an abstraction that is harder to read than the copies, and then DRY fights KISS. When in doubt, remember that duplication is cheaper than the wrong abstraction, and walk through the questions below.',
      diagram: {
        kind: 'decision',
        tree: conflictTree,
        title: 'Should this duplication go?',
        caption: 'Try it for the happy-hour window, then for the student and happy-hour discounts.',
      },
    },
  ],
  example: {
    intro: 'The rule now has one home: `HappyHour` owns the window and the discount, and three small classes ask it. Turn on line notes for the reasoning behind each line.',
    files: unitFiles(`${U}/example`, { order: ORDER }),
    mainClass: 'dailygrind.happyhour.Main',
    lineNotes: {
      'dailygrind/happyhour/HappyHour.java:7': 'The window, stated once. Moving happy hour edits these two lines and nothing else.',
      'dailygrind/happyhour/HappyHour.java:9': "Happy hour's own discount, not a shared 20 for every discount in the café.",
      'dailygrind/happyhour/HappyHour.java:11': 'A private constructor: this class holds a rule, not objects, so nobody needs an instance.',
      'dailygrind/happyhour/HappyHour.java:15': 'One definition of "on", boundaries included: 3:00 pm counts, 5:00 pm does not.',
      'dailygrind/happyhour/HappyHour.java:25': "Even the banner's wording comes from the same facts, so the end time cannot go stale.",
      'dailygrind/happyhour/Checkout.java:8': 'Checkout asks instead of deciding. It no longer knows when happy hour is.',
      'dailygrind/happyhour/MenuBoard.java:9': 'No hard-coded "until 5 pm" to forget when the window moves.',
      'dailygrind/happyhour/Receipt.java:8': 'The same check as Checkout, because it is the same call. At 3:00 pm sharp they now agree.',
      'dailygrind/happyhour/Main.java:13': '3:00 pm and 5:00 pm sharp are the boundary cases where the old copies disagreed.',
    },
    output: unitOutput(`${U}/example`),
  },
  beforeAfter: {
    intro: 'Here are both versions with their tests: three copies of the rule, and one small `HappyHour` class. Then the same change request lands on each.',
    changeRequest: '"Happy hour moves to 2 to 4 pm."',
    before,
    beforeChanged,
    after,
    afterChanged,
    filesTouched: { before: countTouched(before, beforeChanged), after: countTouched(after, afterChanged) },
    summary:
      "Before, moving the window edits `Checkout`, `MenuBoard` and `Receipt`, including the end time inside the banner's text. After, it edits two constants in `HappyHour.java`, and the banner follows by itself. The simple version has no interface, factory or config file, and it is still the cheaper one to change.",
  },
  exerciseId: 'dry-kiss-yagni-speculative-generality',
  visualizerIds: [],
  tryIt:
    "Daily Grind's loyalty card was built for every program marketing might ever run: a reward rule interface, a factory, tiers and listeners. Strip out what nobody uses, keep the behavior tests green, and fix the bug the made-up tiers were hiding. Design checks confirm the speculative types are gone.",
  whenToUse: {
    useWhen: [
      'The same rule, number or decision is written in more than one place.',
      'You are about to add an interface, a factory or an option that only one caller would use.',
      'A design has layers that no requirement explains.',
    ],
    avoidWhen: [
      'The copies only look alike and will change for different reasons.',
      'A shared version would need flags or modes for each caller.',
      'The future need is known and costly to add later, such as storing money in cents from day one.',
    ],
    costs: [
      'DRY: shared code couples its callers, so a change to it affects all of them.',
      'KISS: the simple design may need reworking when real growth comes.',
      'YAGNI: sometimes you add later what you could have built earlier, and pay for the rework.',
    ],
    alternatives: [
      'Tolerate two copies, with a comment or a test that ties them together, until a third appears.',
      'Put in a cheap seam now when a change is certain, such as an interface around a payment provider you already plan to replace.',
      'Keep values that change often in data, a table or a config file, instead of in code.',
    ],
    comparison: {
      caption: 'Each principle has a failure on the far side. Most design judgment is staying between them.',
      columns: ['Principle', 'Asks for', 'Pushed too far, it becomes'],
      rows: [
        ['DRY', 'One home for each piece of knowledge', 'Look-alike code merged into a method full of flags'],
        ['KISS', 'The simplest design that works today', 'One giant method, to avoid "too many classes"'],
        ['YAGNI', 'No flexibility before a real need', 'Ignoring a cost you know is coming, such as money in doubles'],
      ],
    },
  },
  inTheJdk: [
    {
      api: '`Objects.requireNonNull(value, "name")`',
      explanation: 'Before Java 7, every class wrote its own null check and error message. The Java Development Kit (JDK) gave that one piece of knowledge a single home, so a constructor states it in one line.',
    },
    {
      api: '`List.of("latte", "mocha")`',
      explanation: 'Java 9 replaced `Collections.unmodifiableList(Arrays.asList(...))` with the simplest thing that says what you mean: a small list that cannot change.',
    },
    {
      api: '`Optional`',
      explanation: 'Its documentation says it is meant mainly as a method return type for "no result". It does one job, and it is not a general replacement for every null, a field type or a collection.',
    },
  ],
  interview: {
    whenToMention:
      'When you are about to add a factory, an interface or a config option "for later", and when you spot the same rule in two places. Saying "I\'ll keep this simple until we need more" shows judgment, as long as you can name what would make you change it.',
    sayItLikeThis: [
      'The happy-hour window is one fact, so it gets one home. The three copies have already drifted apart.',
      "I'll hard-code the single rule for now. If marketing adds a second one, I'll extract an interface then; it's a five-minute change.",
      "These two methods look alike, but they change for different reasons, so I'll leave them separate.",
    ],
    followUps: [
      {
        q: "Doesn't YAGNI lead to designs you have to rewrite?",
        a: 'It leads to designs you have to change, which is cheap while the code is small, simple and tested. YAGNI assumes you keep the code easy to change; skipping tests or refactoring is what makes it expensive.',
      },
      {
        q: 'When do DRY and KISS conflict?',
        a: 'When removing duplication needs an abstraction that is harder to understand than the copies, such as one method with a flag for every caller. Then the duplication is the simpler choice, at least until the shared idea is clear.',
      },
      {
        q: 'Is there anything you would build ahead of time?',
        a: 'Decisions that are cheap now and very expensive later: a seam around a third-party payment provider, ids that are not database row numbers, money as cents instead of doubles. Those are choices about today’s code, not features for imaginary users.',
      },
    ],
    redFlags: [
      'Interfaces, factories or config options with exactly one use, added "for later".',
      'The same business rule copied into several classes.',
      'One shared method full of boolean flags so that every caller can bend it.',
      'Merging code just because it looks alike.',
    ],
  },
  mistakes: [
    'Merging code that only looks alike, so a change to one rule silently changes another.',
    'Removing duplication with a shared method full of flags. Duplication is cheaper than the wrong abstraction.',
    'Building plug-in points, factories and options for requirements nobody has asked for.',
    'Treating YAGNI as permission to skip tests or design. Simple code still needs both to stay cheap to change.',
    'Extracting after the first copy, before you know what is really shared.',
  ],
  quiz: [
    {
      kind: 'predictOutput',
      id: 'dky-q1',
      prompt: 'Happy hour and the student discount were both 20%, so someone merged them into one constant, `DISCOUNT_PERCENT`. Marketing then raised happy hour to 30%, and the constant was updated. What does this print?',
      snippetId: 'dry-kiss-yagni-shared-constant',
      distractors: ['happy hour: 350\nstudent: 400', 'happy hour: 400\nstudent: 400', 'happy hour: 350\nstudent: 500'],
      distractorWhy: [
        'That is what marketing wanted, but both methods read the same constant, so students get 30% off too.',
        'The constant is 30 now, so 500 minus 150 is 350, for both prices.',
        'studentPrice subtracts DISCOUNT_PERCENT as well, so it is not full price.',
      ],
      why: 'Both prices read one constant, so raising happy hour also raised the student discount. The two 20s were equal numbers, not the same knowledge.',
    },
    {
      kind: 'single',
      id: 'dky-q2',
      prompt: 'What does DRY ask you to remove?',
      options: [
        { text: 'A second copy of the same piece of knowledge, such as the happy-hour window', correct: true, why: 'DRY is about knowledge: each fact or rule should have one authoritative home.' },
        { text: 'Any two lines of code that look the same', correct: false, why: 'Look-alike code that changes for different reasons is not duplicated knowledge. Merging it couples unrelated rules.' },
        { text: 'Every number written in the code', correct: false, why: 'Naming a bare number is about readability. One named constant per fact is DRY; one shared constant for unrelated facts is not.' },
        { text: 'Any class with fewer than three methods', correct: false, why: 'Small classes are often the simplest design. DRY says nothing about class size.' },
      ],
    },
    {
      kind: 'single',
      id: 'dky-q3',
      prompt: 'You wrote a loop that formats the lines of a receipt. The barista ticket now needs a similar loop, though the two may grow apart. What does the rule of three suggest?',
      options: [
        { text: 'Copy it for now and note the duplication; extract when a third use shows what is really shared', correct: true, why: 'Two uses rarely reveal the right abstraction. The third shows what is common and what is not.' },
        { text: 'Extract one shared formatter with a flag for receipts and tickets', correct: false, why: 'A flag per caller is the start of the wrong abstraction: every caller ends up depending on every branch.' },
        { text: 'Build a template engine so any future document can reuse it', correct: false, why: 'That is building a highway for a village: speculative generality for documents nobody has asked for.' },
        { text: 'Never extract, because duplication is always cheaper', correct: false, why: 'Duplication is cheaper than the wrong abstraction, not than the right one. By the third copy, extract.' },
      ],
    },
    {
      kind: 'multi',
      id: 'dky-q4',
      prompt: 'Which of these are speculative generality?',
      options: [
        { text: 'An interface with one implementation, added for plug-ins nobody has asked for', correct: true, why: 'A plug-in point nobody plugs into is code to read and maintain, for a guessed need.' },
        { text: 'A currency option in `LoyaltyOptions` that no code reads', correct: true, why: 'An unused option is the purest form: it costs a field, a parameter and a test, and does nothing.' },
        { text: 'A factory that can only build one class', correct: true, why: 'A plain constructor call says the same thing with one less type.' },
        { text: 'An `OrderChannel` interface with three channels in use today', correct: false, why: 'Three real variants exist today, so the interface pays for itself. That is encapsulating what varies.' },
        { text: 'A private helper method extracted from a long method', correct: false, why: 'Extracting a helper simplifies code that already exists. It adds no flexibility for imaginary needs.' },
      ],
    },
    {
      kind: 'spotLines',
      id: 'dky-q5',
      prompt: "Click the two lines in the original `Receipt` that repeat knowledge `HappyHour` should own.",
      file: unitFile(`${U}/pain`, 'Receipt.java'),
      answerLines: [8, 9],
      why: {
        8: 'The window, written a third time and differently: isAfter leaves out 3:00 pm itself.',
        9: 'The 20% discount, repeated from Checkout. Change one copy and the receipt reports a saving the customer never got.',
      },
    },
  ],
  takeaways: [
    'DRY is about knowledge: each fact gets one home, but code that only looks alike can stay apart.',
    "Build for today's requirements in the simplest way that works, and add flexibility when a real need arrives.",
    'When the principles conflict, prefer duplication over the wrong abstraction, and use the rule of three to decide when to extract.',
  ],
  deeper: [
    {
      title: 'where the names come from',
      blocks: [
        {
          kind: 'prose',
          md: "*The Pragmatic Programmer* by Andy Hunt and Dave Thomas (1999) named DRY and defined it in terms of knowledge, not code. KISS is usually credited to Kelly Johnson, an aircraft engineer at Lockheed, around 1960. YAGNI comes from Extreme Programming in the late 1990s, and the rule of three is credited to Don Roberts in Martin Fowler's *Refactoring* (1999).",
        },
      ],
    },
    {
      title: 'duplication is cheaper than the wrong abstraction',
      blocks: [
        {
          kind: 'prose',
          md: 'Sandi Metz describes a common story. Someone extracts a shared method, the next caller needs something slightly different, so the method grows a parameter and an `if`, and then another, until nobody understands it and every caller depends on every branch. Her advice is to inline the method back into its callers and start again from the duplication, which is cheaper than living with the wrong abstraction.',
        },
      ],
    },
    {
      title: 'thread safety',
      blocks: [
        {
          kind: 'prose',
          md: 'Shared code is only shared state if it holds state. `HappyHour` holds constants and no fields that change, so it is [[stateless]] and every caller can use it from any thread. Duplicated mutable data is worse than duplicated code: two caches of the same price can disagree between threads as well as between classes.',
        },
      ],
    },
    {
      title: 'modern Java and the classic form',
      blocks: [
        {
          kind: 'prose',
          md: 'The example leans on `java.time` from Java 8: `LocalTime.of(15, 0)` and `isBefore` make the window easy to state once. Before Java 8 you would read `Calendar.getInstance().get(Calendar.HOUR_OF_DAY)`, which made boundary bugs easier to write. If a second happy hour ever arrives, a [[record]] such as `record HappyHour(LocalTime start, LocalTime end, int percentOff)` is the natural next step, or before Java 16 a final class with final fields; until then, constants are enough.',
        },
      ],
    },
  ],
  flashcards: [
    { front: 'What does DRY stand for, and what does it really ask?', back: "Don't repeat yourself: each piece of knowledge has one authoritative home. It is about knowledge, not identical text." },
    { front: 'What is KISS?', back: "Keep it simple: choose the simplest design that meets today's needs." },
    { front: 'What is YAGNI?', back: "You aren't gonna need it: build no feature or flexibility until a real requirement needs it." },
    { front: 'State the rule of three.', back: 'Write it once, copy it the second time and note it, and extract a shared home the third time.' },
    { front: 'Two methods look the same but change for different reasons. Merge them?', back: 'No. That is coincidental duplication, and merging couples two unrelated rules.' },
    { front: 'DRY and KISS conflict. Which usually wins?', back: 'KISS. Duplication is cheaper than the wrong abstraction, such as a shared method full of flags.' },
    { front: 'Name the smell that YAGNI prevents.', back: 'Speculative generality: interfaces with one implementation, factories for one product, options nobody reads.' },
  ],
  glossaryTerms: [
    'dry',
    'kiss',
    'yagni',
    'rule-of-three',
    'speculative-generality',
    'shotgun-surgery',
    'code-smell',
    'refactoring',
    'trade-off',
    'interface',
    'factory',
    'registry',
    'stateless',
    'record',
    'encapsulate-what-varies',
  ],
  related: ['code-smells', 'refactoring-safely', 'encapsulate-what-varies', 'small-methods', 'design-patterns-intro', 'time-pressure'],
};

export default dryKissYagniLesson;
