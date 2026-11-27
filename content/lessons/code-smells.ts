import type { DecisionNode, DependencyGraphPreset, SequenceSpec, StandardLesson, UmlDiagram } from '../types';
import { countTouched, unitFile, unitFiles, unitOutput } from '../java';

const U = 'lessons/lesson-4-3-code-smells';

const COUNTER_FILES = ['Counter.java', 'Size.java', 'Address.java', 'Customer.java', 'Barista.java', 'MenuBoard.java', 'SizeTest.java', 'Main.java'];

const smellyCounter = unitFile(`${U}/pain`, 'Counter.java');

/** The smelly design: the smells show up in the types before you read a line of code. */
const smellyDiagram: UmlDiagram = {
  classes: [
    {
      id: 'counter',
      name: 'Counter',
      kind: 'class',
      x: 2,
      y: 2,
      fields: [],
      methods: [{ visibility: '+', name: 'checkout', params: 'customer, drink, size, street, city, postcode', returns: 'String' }],
    },
    {
      id: 'customer',
      name: 'Customer',
      kind: 'class',
      x: 2,
      y: 18,
      fields: [
        { visibility: '-', name: 'name', type: 'String', isFinal: true },
        { visibility: '-', name: 'member', type: 'boolean', isFinal: true },
        { visibility: '-', name: 'visits', type: 'int', isFinal: true },
      ],
      methods: [
        { visibility: '+', name: 'getName', params: '', returns: 'String' },
        { visibility: '+', name: 'isMember', params: '', returns: 'boolean' },
        { visibility: '+', name: 'getVisits', params: '', returns: 'int' },
      ],
    },
    {
      id: 'barista',
      name: 'Barista',
      kind: 'class',
      x: 44,
      y: 18,
      fields: [],
      methods: [{ visibility: '+', name: 'cupFor', params: 'size: String', returns: 'String' }],
    },
  ],
  relations: [{ id: 'counter-customer', from: 'counter', to: 'customer', kind: 'dependency', label: 'isMember(), getVisits()' }],
};

/** Who depends on whom, before and after the size codes become a type. */
const sizeGraph: DependencyGraphPreset = {
  title: 'Who knows about drink sizes?',
  versions: [
    {
      label: 'Smelly: size codes',
      caption: 'Counter, Barista and MenuBoard each keep their own copy of "S", "M" and "L". The graph shows only Counter’s arrow to Customer: the coupling through the codes is invisible.',
      files: unitFiles(`${U}/before`, { order: COUNTER_FILES, tests: 'exclude' }),
    },
    {
      label: 'Cured: a Size enum',
      caption: 'The shared knowledge has a name now. Every class that depends on sizes points at Size, and a new size is one new constant.',
      files: unitFiles(`${U}/after`, { order: COUNTER_FILES, tests: 'exclude' }),
    },
  ],
};

const envySequence: SequenceSpec = {
  participants: [
    { id: 'counter', label: 'counter: Counter' },
    { id: 'ana', label: 'ana: Customer' },
  ],
  messages: [
    { from: 'counter', to: 'ana', label: 'isMember()', kind: 'sync', caption: 'Pricing Ana’s latte, the counter first asks whether she is a member.' },
    { from: 'ana', to: 'counter', label: 'true', kind: 'return', caption: 'She is.' },
    { from: 'counter', to: 'ana', label: 'getVisits()', kind: 'sync', caption: 'Then it asks how often she has visited.' },
    { from: 'ana', to: 'counter', label: '12', kind: 'return', caption: 'Twelve visits.' },
    {
      from: 'counter',
      to: 'counter',
      label: 'take 10% off',
      kind: 'sync',
      caption: 'Now the counter applies the member rule itself. The rule is about customers, but it lives in Counter: that is feature envy.',
    },
  ],
};

const smellToCure: DecisionNode = {
  id: 'notice',
  question: 'What do you notice first?',
  options: [
    {
      label: 'Something big',
      next: {
        id: 'big',
        question: 'What has grown too big?',
        options: [
          { label: 'A method', next: { id: 'long-method', recommendation: 'Long method: extract methods.', reason: 'Give each step a name, as lesson 4.2 did with problemWith.' } },
          { label: 'A class', next: { id: 'large-class', recommendation: 'Large class: extract a class.', reason: 'Split it along its jobs, so each class has one reason to change.' } },
          { label: 'A parameter list', next: { id: 'data-clump', recommendation: 'Data clump: add a parameter object.', reason: 'Street, city and postcode become one Address that can check itself.' } },
        ],
      },
    },
    {
      label: 'Raw values',
      next: { id: 'primitive', recommendation: 'Primitive obsession: give the idea a type.', reason: 'An enum or a small value object, such as Size, lists the legal values and owns their rules.' },
    },
    {
      label: 'Type branches',
      next: { id: 'switch', recommendation: 'Switch statements: put the data on an enum.', reason: 'When each case only picks values, the enum carries them. When behavior differs, use polymorphism, the subject of lesson 4.4.' },
    },
    {
      label: 'Borrowed data',
      next: { id: 'envy', recommendation: 'Feature envy: move the method.', reason: 'Put the logic in the class whose data it reads, and call it from where it was.' },
    },
    {
      label: 'Painful change',
      next: {
        id: 'change',
        question: 'How does one change spread?',
        options: [
          { label: 'Many classes', next: { id: 'shotgun', recommendation: 'Shotgun surgery: gather it in one place.', reason: 'Move the scattered pieces into the class that should own the idea, as Size owns everything about sizes.' } },
          { label: 'Many reasons', next: { id: 'divergent', recommendation: 'Divergent change: split the class.', reason: 'Give each reason to change its own class, such as the tax rule apart from the receipt layout.' } },
        ],
      },
    },
  ],
};

const before = unitFiles(`${U}/before`, { order: COUNTER_FILES });
const beforeChanged = unitFiles(`${U}/before-changed`, { order: COUNTER_FILES });
const after = unitFiles(`${U}/after`, { order: COUNTER_FILES });
const afterChanged = unitFiles(`${U}/after-changed`, { order: COUNTER_FILES });

export const codeSmellsLesson: StandardLesson = {
  id: 'code-smells',
  module: 'm4',
  order: 3,
  number: '4.3',
  title: 'Code smells to recognize',
  idea: 'A code smell is a warning sound in working code: learn to name the common ones, from long methods to shotgun surgery, and the usual cure for each.',
  minutes: 14,
  prerequisites: ['naming', 'small-methods', 'responsibilities', 'cohesion-coupling'],
  outcomes: [
    'Recognize the eight common smells by sight: long method, large class, data clumps, primitive obsession, switch statements, feature envy, shotgun surgery and divergent change.',
    'Name the usual cure for each smell, and judge when a smell is worth fixing now.',
    'Use the smell names in an interview to explain what you would improve in a design and why.',
  ],
  analogy: {
    title: 'Warning sounds in a car',
    body: 'A good mechanic knows the sounds: a squeal when you brake means worn pads, and a knock under the hood means trouble in the engine. None of the sounds is the problem itself, and a car can make one for months and still run. But each sound points at a part worth checking.\n\nCode smells are the warning sounds of code. A long method or a switch copied into three classes still works, but it tells you where the next change will hurt.',
  },
  pain: {
    story:
      'Daily Grind’s counter grew one feature at a time: sizes, then member discounts, then delivery. Everything lives in one `checkout` method that takes six parameters, and the barista keeps its own list of sizes. It works: Ana’s latte and Ben’s delivery come out right. But listen for the warning sounds.',
    code: unitFiles(`${U}/pain`, { order: COUNTER_FILES }),
    changeRequest: '"Add an extra-large size: 500 cents, in a 20 oz cup."',
    hurts: [
      'The size codes live in two switches and a chain of ternaries, in two classes. Miss one, and an extra large prints as "large" with no error.',
      '`checkout` prices, discounts, delivers and formats in one 27-line method, so the new size lands in the middle of all four jobs.',
      'Nothing connects `Counter` and `Barista` except the strings "S", "M" and "L", so no tool can tell you that changing one means changing the other.',
    ],
  },
  steps: [
    {
      title: 'Smells you can see in a class diagram',
      md: 'A [[code smell]] is a sign in working code that often points to a design problem: not a bug, but a warning sound. The first family, the bloaters, is code that grew too big: a [[long method]], a [[large class]], a [[data clump]] of values that always travel together, and [[primitive obsession]], where plain strings and numbers stand in for real ideas. Some of them show in a class diagram before you read any code. Look at the six-parameter `checkout` and the `String` size.',
      diagram: {
        kind: 'uml',
        diagram: smellyDiagram,
        caption: 'Six parameters, three of them an address in pieces; a size that is just a String; and Counter reaching into Customer’s getters.',
        title: 'The smelly counter',
      },
    },
    {
      title: 'Switch statements and the coupling you cannot see',
      md: 'A switch on a type code, such as `switch (size)`, is the classic [[switch-on-type|switch statements]] smell, and it rarely comes alone: the barista and the menu board know the same codes. Nothing in the code connects those classes, so the dependency graph shows no arrow, yet adding a size means editing all of them. Flip to the cured version: once the codes become a `Size` enum, the shared knowledge has a name and every class points at it.',
      diagram: { kind: 'visualizer', id: 'dependency-graph', preset: sizeGraph, caption: 'The same café, before and after the size codes become a type. Hover a class to light up its arrows.' },
    },
    {
      title: 'Feature envy: a method that wants to move',
      md: '[[feature envy|Feature envy]] is a method more interested in another object’s data than in its own. Step through how the counter prices Ana’s latte: it asks her two questions and then decides her discount itself. The member rule is about customers, so it belongs in `Customer`. The cure is [[move-method|Move Method]]: `customer.discountPercent()` asks one question and gets one answer.',
      diagram: { kind: 'sequence', spec: envySequence, caption: 'Two questions to the customer, then the counter decides for her.', title: 'Sequence of an envious discount' },
      callout: {
        tone: 'intuition',
        md: 'Count where a method’s data comes from. When most of what it reads belongs to one other object, the method is telling you where it wants to live.',
      },
    },
    {
      title: 'Change preventers: shotgun surgery and divergent change',
      md: 'The last family shows up when you change code. [[shotgun surgery|Shotgun surgery]] is one change that needs small edits in many classes, like a new size touching the counter, the barista and the menu board. [[divergent change|Divergent change]] is the mirror image: one class that you edit for many unrelated reasons. Both say the same thing: a responsibility is in the wrong place.',
      diagram: {
        kind: 'table',
        caption: 'The two change preventers side by side.',
        columns: ['Question', 'Shotgun surgery', 'Divergent change'],
        rows: [
          ['What spreads?', 'One change edits many classes.', 'One class is edited for many kinds of change.'],
          ['How it feels', 'You search for "L" and hope you found every switch.', 'You open Register for a tax change, then again for a receipt layout change.'],
          ['In the café', 'A new size edits Counter, Barista and MenuBoard.', 'Register changes for the tax rule, the receipt layout and the log format.'],
          ['Usual cure', 'Gather the idea into one class, such as Size.', 'Split the class by reason: a tax rule, a receipt printer, a sales log.'],
          ['Often found with', 'Switch statements and primitive obsession', 'A large class, and the Single Responsibility Principle of lesson 3.1'],
        ],
      },
    },
    {
      title: 'From smell to refactoring',
      md: 'A smell is a reason to look, not an order to refactor: a 25-line method that reads straight down may be fine. When a smell does hurt, each one has a usual cure, and most are small moves you already know. Walk the questions below with any smell you find.',
      diagram: { kind: 'decision', tree: smellToCure, title: 'Which smell, which cure?', caption: 'Start from what you notice first in the code.' },
      callout: {
        tone: 'simplification',
        md: 'The smell names come from the chapter Martin Fowler and Kent Beck wrote for *Refactoring*, and the families are a later grouping that many teams use. The full catalog has more smells, such as long parameter list and speculative generality, and real code usually shows several at once.',
      },
    },
  ],
  example: {
    intro:
      'The same counter with each smell treated: `Size` owns everything that depends on a size, `Address` carries the clump, `Customer` works out its own discount, and `Counter` is a few short methods. It prints exactly what the smelly version printed. Turn on line notes to see which smell each line removes.',
    files: unitFiles(`${U}/example`, { order: COUNTER_FILES }),
    mainClass: 'dailygrind.counter.Main',
    lineNotes: {
      'dailygrind/counter/Size.java:4': 'Primitive obsession cured: a size is a type with exactly three legal values, not any String.',
      'dailygrind/counter/Size.java:5': 'Each constant carries its own price, cup and label, so no switch has to look them up.',
      'dailygrind/counter/Address.java:6': 'The data clump becomes one type. Street, city and postcode can no longer be passed in the wrong order.',
      'dailygrind/counter/Address.java:16': 'The local-delivery rule lives with the postcode it reads, instead of in the counter.',
      'dailygrind/counter/Customer.java:24': 'Feature envy cured: the discount rule moved to the class that owns membership and visits.',
      'dailygrind/counter/Counter.java:8': 'Two short public methods replace the long one, and the empty-street trick is gone: pickup and delivery are separate calls.',
      'dailygrind/counter/Counter.java:20': 'The counter asks the customer one question instead of reading two getters.',
      'dailygrind/counter/Counter.java:24': 'The delivery fee asks the address whether it is local.',
      'dailygrind/counter/Barista.java:6': 'No switch: the size knows its cup, so a new size needs no change here.',
      'dailygrind/counter/Main.java:10': 'The address is built once, as one value.',
    },
    output: unitOutput(`${U}/example`),
  },
  beforeAfter: {
    intro:
      'Add the menu board above the counter, which lists every size with its price. Here it is both ways: the smelly version, where the counter, the barista and the board each know the size codes, and the version where they all ask `Size`. Then add an extra-large size to each.',
    changeRequest: '"Add an extra-large size: 500 cents, in a 20 oz cup."',
    before,
    beforeChanged,
    after,
    afterChanged,
    filesTouched: { before: countTouched(before, beforeChanged), after: countTouched(after, afterChanged) },
    summary:
      'Before, the new size edits `Counter` (a switch and an easy-to-miss label), `Barista` and `MenuBoard`, plus the test: shotgun surgery. After, it adds one constant to `Size`, plus the test, and the counter, the barista and the board pick it up without an edit.',
  },
  exerciseId: 'code-smells-loyalty-tiers',
  visualizerIds: [],
  tryIt:
    'First, play smell detective: each quick check below shows real Daily Grind code from one family of smells, and you click the lines where the smell shows. Then refactor `Till` and `Customer` to remove three smells at once: a loyalty tier kept as a `String`, the switch statements on it, and a discount worked out from the customer’s getters. The behavior tests pass now and must keep passing; the design checks look for an enum, no switch, and a till that asks instead of reaching.',
  tryItBlocks: [
    {
      kind: 'quickCheck',
      question: {
        kind: 'spotLines',
        id: 'cs-try-bloaters',
        prompt: 'Bloaters: in the smelly `checkout`, click the lines where plain strings stand in for a size, an address or "no delivery".',
        file: smellyCounter,
        answerLines: [5, 6, 25, 26],
        why: {
          5: '`String size`: any text fits, so "XXL" or "m" can get this far. A `Size` type would allow only the real sizes.',
          6: 'Street, city and postcode always travel together: a data clump that wants to be an `Address`.',
          25: 'An empty street is a secret signal for pickup. Every reader has to know the trick.',
          26: 'The postcode is a raw String, so the local-delivery rule hides in a `startsWith("97")` here instead of living with the postcode.',
        },
      },
    },
    {
      kind: 'quickCheck',
      question: {
        kind: 'spotLines',
        id: 'cs-try-switch',
        prompt: 'Object-orientation abusers: click the lines where `MilkSteamer` branches on the milk code.',
        file: unitFile(`${U}/specimens`, 'MilkSteamer.java'),
        answerLines: [6, 19],
        why: {
          6: 'A switch on a String code. Adding soy milk means finding this switch and every other one.',
          19: 'The same codes, switched on a second time. Forget this one and soy milk quietly gets light foam. A `Milk` enum with a temperature and a foam would remove both.',
        },
      },
    },
    {
      kind: 'quickCheck',
      question: {
        kind: 'spotLines',
        id: 'cs-try-envy',
        prompt: 'Couplers: click the lines where `LoyaltyDesk.stamp` does the card’s work for it.',
        file: unitFile(`${U}/specimens`, 'LoyaltyDesk.java'),
        answerLines: [11, 12, 13, 14],
        why: {
          11: 'Reads the card’s stamps and writes them back. The card should stamp itself.',
          12: 'Checks the card’s rule from outside, using the card’s own data.',
          13: 'Resets the card’s count from outside.',
          14: 'Hands out the free drink by rewriting another of the card’s fields. A `card.stamp()` method would own all four lines.',
        },
      },
    },
    {
      kind: 'quickCheck',
      question: {
        kind: 'spotLines',
        id: 'cs-try-change',
        prompt: 'Change preventers: the tax rate goes from 8% to 9%. Click every line in `Register` that has to change.',
        file: unitFile(`${U}/specimens`, 'Register.java'),
        answerLines: [11, 18],
        why: {
          11: 'The rate in a sale. `Register` also changes for the receipt layout and the log format: three reasons to change in one class, which is divergent change.',
          18: 'The same rate copied into refunds. Miss it and refunds pay back the old tax: shotgun surgery in miniature.',
        },
      },
    },
  ],
  whenToUse: {
    useWhen: [
      'In code review: "feature envy" says in two words what would otherwise take a paragraph.',
      'Before you add a feature: cleaning the spot you are about to change pays off at once.',
      'When a smell slows down the change you are making now, or hides a bug.',
    ],
    avoidWhen: [
      'Code that is clear and stable: a long method nobody needs to change may be fine as it is.',
      'Code you are about to delete or replace.',
      'Treating a smell as a rule: one switch over a small, fixed set of values can be the simplest design.',
    ],
    costs: [
      'Each cure adds a type or a method, and curing too eagerly makes simple code harder to follow.',
      'Refactoring takes time and needs tests you trust, or behavior changes slip in.',
      'Smells are judgment calls, so teammates may disagree about when a method is too long.',
    ],
    alternatives: [
      'Static analysis tools such as PMD and Checkstyle flag some smells automatically, such as overly long methods.',
      'Clean up a little each time you touch the code, instead of planning one big refactoring.',
      'When smelly code has no tests, first pin down what it does today with tests, as lesson 4.5 shows.',
    ],
  },
  inTheJdk: [
    {
      api: '`java.util.Calendar` and the `java.time.Month` enum',
      explanation:
        'In the Java Development Kit (JDK), `Calendar` is a well-known case of primitive obsession: fields are set through int codes, as in `cal.set(Calendar.MONTH, 0)` for January. The `java.time` types replaced the codes with real types, such as the `Month` enum.',
    },
    {
      api: '`java.util.concurrent.TimeUnit`',
      explanation: 'An enum whose constants carry their own conversions, as in `TimeUnit.SECONDS.toMillis(5)`, instead of a switch on unit codes in every caller.',
    },
    {
      api: '`java.nio.file.Path`',
      explanation: 'A type instead of a raw `String` for file paths: `path.getFileName()` and `path.resolve("orders.csv")` replace the string slicing every caller would otherwise repeat.',
    },
  ],
  interview: {
    whenToMention:
      'When you review your own design before the interviewer does, or when they ask "what would you improve?". Naming the smell and its cure in one breath, as in "this is feature envy, so I’d move the method to Customer", shows you can see problems and fix them on purpose.',
    sayItLikeThis: [
      "This switch on a size code shows up in three classes, so I'd turn the codes into a `Size` enum that carries the price and the cup.",
      "`checkout` reads two getters on `Customer` to decide the discount. That's feature envy, so I'll move it to `Customer.discountPercent()`.",
      "It's a smell, not a bug, so I'll note it now and fix it when this code next needs to change.",
    ],
    followUps: [
      {
        q: 'Is every switch statement a smell?',
        a: 'No. A single switch over a small, stable set, such as mapping an enum to a label in one place, is often the simplest design. It becomes a smell when the same switch is repeated across classes, so every new case means hunting for all of them.',
      },
      {
        q: 'How do you decide which smell to fix first?',
        a: 'Start with the one slowing down the change in front of you: if a new size touches four files, gather the scattered switches before adding it. Smells in code that nobody changes can wait.',
      },
      {
        q: 'What is the difference between shotgun surgery and divergent change?',
        a: 'They are mirror images. Shotgun surgery is one change that forces edits in many classes, while divergent change is one class edited for many unrelated reasons. The first calls for gathering scattered pieces into one place, the second for splitting a class by reason to change.',
      },
    ],
    redFlags: [
      'The same switch on the same codes in several classes.',
      'A method that calls three getters on one object and then decides something.',
      'Three or more parameters that always travel together.',
      'Strings or ints standing in for sizes, statuses or tiers.',
    ],
  },
  mistakes: [
    'Treating a smell as a bug and refactoring on sight, even code that is clear, stable or about to be deleted.',
    'Curing a switch statement by moving it somewhere else. The knowledge has to move into the type, not into a new switch.',
    'Splitting a long method into pieces that still pass the same five values around: the data clump survives the split.',
    'Calling every getter feature envy. Reading a value to display it is fine; deciding with another object’s data is the smell.',
    'Curing the symptom only: a constant `SMALL = "S"` still leaves a String that any text can fill.',
  ],
  quiz: [
    {
      kind: 'predictOutput',
      id: 'cs-q1',
      prompt: 'A new XL size was added to `price`. What does this print?',
      snippetId: 'code-smells-missed-label',
      distractors: ['medium 400\nlarge 450\nextra large 500', 'medium 400\nlarge 450\nlarge 450', 'medium 400\nlarge 450'],
      distractorWhy: [
        'That is what the change meant to do, but nobody updated `label`. Its last branch catches every size that is not S or M, so XL prints as large.',
        '`price` did get its new case: `price("XL")` returns 500. Only the label is wrong.',
        'Nothing throws: `label` has no branch that rejects unknown sizes, so XL prints a line like the others.',
      ],
      why: 'Adding a size meant editing every place that knows the size codes. `price` got its case, but `label` was missed, and its catch-all branch hid the mistake. One change, many places, and nothing to tell you which one you forgot: shotgun surgery, fed by switch statements on a primitive.',
    },
    {
      kind: 'single',
      id: 'cs-q2',
      prompt: '`Till.discountFor(Customer c)` calls `c.getTier()`, `c.getVisits()` and `c.getBirthday()`, then works out a percentage from them. Which smell is it, and what is the usual cure?',
      options: [
        { text: 'Feature envy: move the method into `Customer`, as `discountPercent()`.', correct: true, why: 'The method uses three of the customer’s values and none of the till’s. Moving it puts the rule next to the data.' },
        { text: 'Data clump: pass the three values as one object.', correct: false, why: 'They already travel together inside Customer. The problem is who does the work, not how the values travel.' },
        { text: 'Large class: split `Till` in two.', correct: false, why: 'One envious method does not make a class large. Moving the method shrinks Till anyway.' },
        { text: 'Divergent change: split `Customer`.', correct: false, why: 'Nothing here says Customer changes for many reasons. The rule is simply in the wrong class.' },
      ],
    },
    {
      kind: 'multi',
      id: 'cs-q3',
      prompt: 'Which of these are signs of primitive obsession?',
      options: [
        { text: 'A `String size` compared with "S", "M" and "L"', correct: true, why: 'Any text fits in a String, so "XXL" or "m" can sneak in. An enum allows only the real sizes.' },
        { text: 'A postcode passed around as a `String` and checked with `startsWith` in several classes', correct: true, why: 'The postcode rules have no home, so they get copied. An `Address` or `Postcode` type would own them.' },
        { text: 'An `int status` where 1 means paid and 2 means ready', correct: true, why: 'The meaning lives in comments and memory. An enum such as `OrderStatus` names each state.' },
        { text: 'An `enum Size { SMALL, MEDIUM, LARGE }`', correct: false, why: 'That is the cure: a type that lists the only legal values.' },
        { text: 'A `boolean member` field on `Customer`', correct: false, why: 'A genuine yes-or-no fact is exactly what a boolean is for.' },
      ],
    },
    {
      kind: 'spotLines',
      id: 'cs-q4',
      prompt: 'Click the two lines in the smelly `checkout` that decide something from the size code.',
      file: smellyCounter,
      answerLines: [8, 29],
      why: {
        8: 'A switch on a String code: one of the places that must change for every new size.',
        29: 'A second decision on the same code, hidden in a chain of ternaries. Add XL and it quietly prints large.',
      },
    },
    {
      kind: 'single',
      id: 'cs-q5',
      prompt: '`Register` gets edited when the tax rule changes, when the receipt layout changes and when the log format changes. Which smell is that?',
      options: [
        { text: 'Divergent change', correct: true, why: 'One class with many unrelated reasons to change. Split it so each reason has a class of its own.' },
        { text: 'Shotgun surgery', correct: false, why: 'That is the mirror image: one change that forces edits in many classes.' },
        { text: 'Feature envy', correct: false, why: 'Feature envy is a method using another object’s data, not a class that changes often.' },
        { text: 'Primitive obsession', correct: false, why: 'The tax rate is a bare number, but the symptom described here is about reasons to change.' },
      ],
    },
  ],
  takeaways: [
    'A code smell is a warning sound, not a bug: it tells you where to look, and you decide whether it is worth fixing now.',
    'Learn the families: bloaters grow too big, switch statements copy knowledge, feature envy puts behavior in the wrong class, and change preventers make one change spread.',
    'Each smell has a usual cure, such as Extract Method, a small type, an enum with data or Move Method, and the payoff is a change that touches one place.',
  ],
  deeper: [
    {
      title: 'the smell families',
      blocks: [
        {
          kind: 'prose',
          md: 'The families come from a taxonomy by Mika Mäntylä and colleagues, who grouped the smells in Fowler and Beck’s catalog by what they have in common. Two more families exist: the dispensables, such as duplicated code and dead code, and a few smells that fit nowhere else.',
        },
        {
          kind: 'table',
          caption: 'The four families in this lesson.',
          columns: ['Family', 'Smells', 'What they have in common'],
          rows: [
            ['Bloaters', 'Long method, large class, primitive obsession, data clumps', 'Code that has grown too big to work with comfortably.'],
            ['Object-orientation abusers', 'Switch statements', 'Branching on a type code instead of letting types carry their own behavior.'],
            ['Couplers', 'Feature envy', 'Classes too wrapped up in each other’s data.'],
            ['Change preventers', 'Shotgun surgery, divergent change', 'One change spreads everywhere, or one class absorbs every change.'],
          ],
        },
      ],
    },
    {
      title: 'thread safety',
      blocks: [
        {
          kind: 'prose',
          md: 'Smells hide concurrency bugs too. A data clump updated field by field can be seen half-changed by another thread, while an immutable record such as `Address` is replaced in one assignment. Feature envy spreads locking thin: when callers read three getters and then decide, no single lock covers the decision, but moved into the owner, it can be one `synchronized` method.',
        },
      ],
    },
    {
      title: 'modern Java: records and enums',
      blocks: [
        {
          kind: 'prose',
          md: 'A [[record]] (Java 16) makes the data-clump cure one line: `record Address(String street, String city, String postcode) {}`. An [[enum]] with fields, standard since Java 5, is the usual cure for switch statements over a fixed set, as `Size` shows.',
        },
        {
          kind: 'prose',
          md: 'The classic form of a parameter object, before records, is a small final class with private final fields, a constructor, accessors, and `equals`, `hashCode` and `toString` written by hand.',
        },
      ],
    },
  ],
  flashcards: [
    { front: 'What is a code smell?', back: 'A surface sign that often points to a deeper design problem. A reason to look, not a bug.' },
    { front: 'Feature envy: the symptom and the cure?', back: 'A method that uses another object’s data more than its own. Move the method to that object.' },
    { front: 'Data clump: the symptom and the cure?', back: 'Values that always travel together, like street, city and postcode. Replace them with a parameter object such as an `Address` record.' },
    { front: 'Primitive obsession: the symptom and the cure?', back: 'Strings or numbers standing in for domain ideas, like a String size. Give the idea a type, such as an enum.' },
    { front: 'Shotgun surgery or divergent change?', back: 'Shotgun surgery: one change, many classes. Divergent change: one class, many reasons to change.' },
    { front: 'When is a switch statement a smell?', back: 'When the same switch on the same codes appears in several places, so every new case means finding them all.' },
    { front: 'What is the cure for a long method?', back: 'Extract Method: split it into steps that each have a name.' },
  ],
  glossaryTerms: [
    'code-smell',
    'long-method',
    'large-class',
    'data-clump',
    'primitive-obsession',
    'switch-on-type',
    'feature-envy',
    'shotgun-surgery',
    'divergent-change',
    'move-method',
    'parameter-object',
    'extract-method',
    'god-class',
    'refactoring',
    'enum',
    'record',
    'design-check',
    'archunit',
    'javap',
  ],
  related: ['naming', 'small-methods', 'replace-conditionals', 'refactoring-safely', 'tell-dont-ask', 'srp'],
};

export default codeSmellsLesson;
