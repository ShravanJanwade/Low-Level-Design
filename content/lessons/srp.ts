import type { DecisionNode, SequenceSpec, StandardLesson, UmlDiagram } from '../types';
import { countTouched, unitFile, unitFiles, unitOutput } from '../java';

const U = 'lessons/lesson-3-1-srp';

/** The mixed class: one card that holds the accountant's, the manager's and the archivist's rules. */
const printerDiagram: UmlDiagram = {
  classes: [
    {
      id: 'printer',
      name: 'ReceiptPrinter',
      kind: 'class',
      x: 2,
      y: 2,
      fields: [
        { visibility: '-', name: 'TAX_PERCENT', type: 'int', isStatic: true, isFinal: true },
        { visibility: '-', name: 'archive', type: 'List<String>', isFinal: true },
      ],
      methods: [
        { visibility: '+', name: 'print', params: 'orderNumber: int, lines: List<OrderLine>', returns: 'String' },
        { visibility: '+', name: 'receiptsFiled', params: '', returns: 'int' },
        { visibility: '-', name: 'money', params: 'cents: long', returns: 'String', isStatic: true },
      ],
    },
    {
      id: 'line',
      name: 'OrderLine',
      kind: 'record',
      x: 2,
      y: 30,
      fields: [
        { visibility: '-', name: 'item', type: 'String', isFinal: true },
        { visibility: '-', name: 'priceCents', type: 'long', isFinal: true },
        { visibility: '-', name: 'quantity', type: 'int', isFinal: true },
      ],
      methods: [{ visibility: '+', name: 'amountCents', params: '', returns: 'long' }],
    },
  ],
  relations: [{ id: 'printer-line', from: 'printer', to: 'line', kind: 'dependency', label: 'prints', field: 'lines' }],
};

/** The split: one class per reason to change, with a Bill record carrying the numbers between them. */
const splitDiagram: UmlDiagram = {
  classes: [
    {
      id: 'calc',
      name: 'BillCalculator',
      kind: 'class',
      x: 2,
      y: 2,
      fields: [{ visibility: '-', name: 'TAX_PERCENT', type: 'int', isStatic: true, isFinal: true }],
      methods: [{ visibility: '+', name: 'bill', params: 'lines: List<OrderLine>', returns: 'Bill' }],
    },
    {
      id: 'archive',
      name: 'ReceiptArchive',
      kind: 'class',
      x: 56,
      y: 2,
      fields: [{ visibility: '-', name: 'receipts', type: 'Map<Integer, String>', isFinal: true }],
      methods: [
        { visibility: '+', name: 'save', params: 'orderNumber: int, receipt: String', returns: 'void' },
        { visibility: '+', name: 'find', params: 'orderNumber: int', returns: 'Optional<String>' },
        { visibility: '+', name: 'size', params: '', returns: 'int' },
      ],
    },
    {
      id: 'bill',
      name: 'Bill',
      kind: 'record',
      x: 24,
      y: 24,
      fields: [
        { visibility: '-', name: 'lines', type: 'List<OrderLine>', isFinal: true },
        { visibility: '-', name: 'subtotalCents', type: 'long', isFinal: true },
        { visibility: '-', name: 'taxCents', type: 'long', isFinal: true },
      ],
      methods: [{ visibility: '+', name: 'totalCents', params: '', returns: 'long' }],
    },
    {
      id: 'fmt',
      name: 'ReceiptFormatter',
      kind: 'class',
      x: 24,
      y: 50,
      fields: [],
      methods: [{ visibility: '+', name: 'format', params: 'orderNumber: int, bill: Bill', returns: 'String' }],
    },
  ],
  relations: [
    { id: 'calc-bill', from: 'calc', to: 'bill', kind: 'dependency', label: 'creates' },
    { id: 'fmt-bill', from: 'fmt', to: 'bill', kind: 'dependency', label: 'reads' },
  ],
  stages: [
    { caption: 'BillCalculator owns the tax rules and hands out a Bill: numbers, no text.', add: ['calc', 'bill', 'calc-bill'], focus: ['calc'] },
    { caption: 'ReceiptFormatter turns a Bill into text. It never works out a price.', add: ['fmt', 'fmt-bill'], focus: ['fmt'] },
    { caption: 'ReceiptArchive stores finished receipts. It knows nothing about prices or layout.', add: ['archive'], focus: ['archive'] },
  ],
};

const belongTogetherTree: DecisionNode = {
  id: 'who',
  question: 'Who asks for changes to each part?',
  options: [
    {
      label: 'Same person',
      next: {
        id: 'data',
        question: 'Do both parts use the same data?',
        options: [
          { label: 'Yes', next: { id: 'keep', recommendation: 'Keep them together', reason: 'One person and one set of data: that is one responsibility, in a cohesive class.' } },
          {
            label: 'No',
            next: {
              id: 'watch',
              recommendation: 'Keep them, but watch',
              reason: 'One person asks, but the parts share nothing. That often means two ideas, such as prices and loyalty stamps; split when either one grows.',
            },
          },
        ],
      },
    },
    {
      label: 'Different people',
      next: {
        id: 'wiring',
        question: 'Does one part only call the others?',
        options: [
          {
            label: 'Yes',
            next: { id: 'coordinator', recommendation: 'Keep it as a coordinator', reason: 'A class that only runs the steps in order, like Till.checkout, has one reason to change: the workflow.' },
          },
          {
            label: 'No',
            next: { id: 'split', recommendation: 'Split them', reason: 'Different people, different reasons to change. Give each part its own class, so one request edits one class.' },
          },
        ],
      },
    },
  ],
};

const checkoutSequence: SequenceSpec = {
  participants: [
    { id: 'till', label: 'till: Till' },
    { id: 'calc', label: 'calculator: BillCalculator' },
    { id: 'fmt', label: 'formatter: ReceiptFormatter' },
    { id: 'archive', label: 'archive: ReceiptArchive' },
  ],
  messages: [
    { from: 'till', to: 'calc', label: 'bill(lines)', kind: 'sync', caption: 'Ana pays for order 41. The till first asks the calculator for the numbers; the tax rule lives there and nowhere else.' },
    { from: 'calc', to: 'till', label: 'bill', kind: 'return', caption: 'A Bill comes back: subtotal 1225, tax 98, total 1323 cents. Numbers, no text.' },
    { from: 'till', to: 'fmt', label: 'format(41, bill)', kind: 'sync', caption: 'The formatter turns the numbers into a receipt. It never works out a price itself.' },
    { from: 'fmt', to: 'till', label: 'receipt', kind: 'return', caption: 'The receipt text comes back, ready to print.' },
    { from: 'till', to: 'archive', label: 'save(41, receipt)', kind: 'sync', caption: 'The archive files one copy. Storage could move to a database without the other two noticing.' },
    { from: 'archive', to: 'till', label: '', kind: 'return', caption: 'save returns nothing. The kiosk skips all of this: it calls calculator.bill() alone, so nothing is printed or filed.' },
  ],
};

const RECEIPT_ORDER = [
  'ReceiptPrinter.java',
  'BillCalculator.java',
  'ReceiptFormatter.java',
  'ReceiptArchive.java',
  'Till.java',
  'Kiosk.java',
  'Bill.java',
  'OrderLine.java',
  'ReceiptPrinterTest.java',
  'KioskTest.java',
  'BillCalculatorTest.java',
  'CheckoutTest.java',
  'Main.java',
];

const before = unitFiles(`${U}/before`, { order: RECEIPT_ORDER });
const beforeChanged = unitFiles(`${U}/before-changed`, { order: RECEIPT_ORDER });
const after = unitFiles(`${U}/after`, { order: RECEIPT_ORDER });
const afterChanged = unitFiles(`${U}/after-changed`, { order: RECEIPT_ORDER });

export const srpLesson: StandardLesson = {
  id: 'srp',
  module: 'm3',
  order: 1,
  number: '3.1',
  title: 'Single Responsibility Principle',
  idea: 'Give each class one reason to change, so a request from one person never makes you edit code that serves someone else.',
  minutes: 12,
  prerequisites: ['responsibilities', 'cohesion-coupling'],
  outcomes: [
    'Spot a class with mixed responsibilities by asking who would request each change.',
    'Split a class along its reasons to change, with a small coordinator that runs the steps.',
    'Explain in an interview what "one reason to change" means, and when splitting further stops paying.',
  ],
  analogy: {
    title: 'A receipt printer that also calculates tax',
    body: "Picture a receipt printer with the tax rate built into its chip. When the tax rate changes, a technician has to open the printer, the one machine the counter can't work without. And when the manager wants a new receipt layout, the same technician opens the same chip, right next to the tax math.\n\nTwo different people, the accountant and the manager, want changes for different reasons, and both land in one box. A class with more than one reason to change is that printer.",
  },
  pain: {
    story:
      "Daily Grind's `ReceiptPrinter` does everything a receipt needs. It adds up the order, works out the 8% tax, lays out the text and files a copy in its archive. It works, and every receipt so far has been right.",
    code: unitFiles(`${U}/pain`, { order: RECEIPT_ORDER }),
    changeRequest: '"The accountant says: round the tax to the nearest cent, not down."',
    hurts: [
      'The tax rule sits in the middle of the printing loop, so a tax change means editing, and retesting, the code that lays out text and files copies.',
      'Nothing can get a total without printing. Run the code: the kiosk asked for one number, and the archive now holds two receipts for one sale.',
      'So the self-service kiosk keeps its own copy of the tax rule, and the change has to land there too. Miss it, and the screen and the receipt disagree by a cent.',
    ],
  },
  steps: [
    {
      title: 'Ask who would ask for each change',
      md: 'Read `ReceiptPrinter` line by line and ask who would come to you to change it. The tax lines belong to the accountant. The layout belongs to the manager who designs receipts, and the archive belongs to whoever keeps the records. Three people means three [[reason to change|reasons to change]] in one class.',
      diagram: {
        kind: 'umlCode',
        diagram: printerDiagram,
        files: unitFiles(`${U}/pain`, { only: ['ReceiptPrinter.java', 'OrderLine.java'] }),
        caption: 'One class, three people who might ask for changes. Click a class to open its code.',
        title: 'ReceiptPrinter and the order lines it prints',
      },
      callout: {
        tone: 'intuition',
        md: 'A class that keeps changing for unrelated reasons has a smell called [[divergent change]]. Its mirror image, one change spread over many classes, is [[shotgun surgery]]. Mixed responsibilities often cause both: the kiosk copied the tax rule, so a tax change now hits two files.',
      },
    },
    {
      title: 'One reason to change',
      md: 'The [[Single Responsibility Principle]] (SRP) says a class should have one reason to change. Robert Martin, who named it, later rephrased it: a class should answer to one group of people. A [[responsibility]] is not one method but one kind of request, such as a change to the tax rules. Use the flowchart to test any two parts of a class.',
      diagram: {
        kind: 'decision',
        title: 'Do these two parts belong in one class?',
        tree: belongTogetherTree,
        caption: 'Pick two parts of a class, such as the tax rule and the layout, and answer each question.',
      },
      callout: {
        tone: 'intuition',
        md: 'SRP is the first of the five [[SOLID]] principles. The next four lessons cover the rest: Open/Closed, Liskov Substitution, Interface Segregation and Dependency Inversion.',
      },
    },
    {
      title: 'Split along the reasons',
      md: 'Give each reason its own class. `BillCalculator` owns the tax rules, `ReceiptFormatter` owns the layout, and `ReceiptArchive` owns storage. They pass a `Bill`, a small [[record]] of numbers, instead of sharing private fields. Now the accountant’s change opens one class, and the kiosk can ask for a total without printing anything.',
      diagram: { kind: 'uml', diagram: splitDiagram, caption: 'Three classes, three reasons to change. Only the calculator knows the tax rate.', title: 'BillCalculator, ReceiptFormatter and ReceiptArchive' },
    },
    {
      title: 'A coordinator runs the steps',
      md: "Someone still has to run the steps in order, and that is `Till`'s whole job. It receives the three classes through its constructor and calls them one after another. If the workflow changes, say receipts are emailed as well, `Till` changes; if a rule inside a step changes, it doesn't. Step through a checkout and watch each message go to the class that owns the job.",
      diagram: { kind: 'sequence', spec: checkoutSequence, caption: 'One checkout: numbers from the calculator, text from the formatter, a copy in the archive.', title: 'Sequence of a checkout after the split' },
    },
    {
      title: 'Stop before it hurts',
      md: 'SRP is about reasons to change, not about tiny classes. One class per method scatters a single idea across many files, which is just as hard to change. Split when two parts change for different people or at different times, and keep a class whole when its parts always change together. If you can’t name the person who would ask for a change, you probably don’t need the split yet.',
      diagram: {
        kind: 'quickCheck',
        question: {
          kind: 'single',
          id: 'srp-qc1',
          prompt: 'Which split goes too far?',
          options: [
            {
              text: '`SubtotalCalculator`, `TaxCalculator` and `TotalCalculator`, one class each',
              correct: true,
              why: 'All three change for the same person, the accountant, and usually together. Splitting them scatters one responsibility over three files.',
            },
            { text: '`BillCalculator` apart from `ReceiptFormatter`', correct: false, why: 'Tax rules and layout change for different people, so this split pays for itself.' },
            { text: '`ReceiptArchive` apart from `ReceiptFormatter`', correct: false, why: 'Storage and layout change for different reasons: moving to a database should not touch the layout.' },
            { text: '`Till` apart from the three classes it calls', correct: false, why: 'The till owns the workflow. Keeping it separate lets each step change without touching the others.' },
          ],
        },
      },
    },
  ],
  example: {
    intro: 'Six classes and a driver: the order line, the `Bill` record, one class per reason to change, and the `Till` that runs them in order. Turn on line notes for the reasoning behind each line.',
    files: unitFiles(`${U}/example`, { order: RECEIPT_ORDER }),
    mainClass: 'dailygrind.receipts.Main',
    lineNotes: {
      'dailygrind/receipts/BillCalculator.java:7': 'The only copy of the tax rate. The kiosk and the receipt both get it through bill().',
      'dailygrind/receipts/BillCalculator.java:11': 'The tax rule. When the accountant asks for rounding to the nearest cent, this is the line that changes.',
      'dailygrind/receipts/BillCalculator.java:12': 'It returns numbers, not text, so anything can use them: the till, the kiosk, an end-of-day report.',
      'dailygrind/receipts/Bill.java:7': 'A record carries the numbers between the classes, so they never reach into each other’s fields.',
      'dailygrind/receipts/ReceiptFormatter.java:5': 'It takes a finished Bill. Layout code never works out a price.',
      'dailygrind/receipts/ReceiptFormatter.java:25': 'How money looks is a layout decision, so it lives with the layout. Printing euros would change only this class.',
      'dailygrind/receipts/ReceiptArchive.java:10': 'Storage is private. Moving to a database would rewrite this class and leave the others alone.',
      'dailygrind/receipts/Till.java:12': 'The till receives its three helpers. It never creates or configures them.',
      'dailygrind/receipts/Till.java:18': 'The till’s one job: run the steps in order. It changes only when the steps themselves change.',
      'dailygrind/receipts/Main.java:13': 'The kiosk screen asks for a number and gets one. Nothing is printed, and nothing is filed.',
      'dailygrind/receipts/Main.java:15': 'One sale, one receipt filed. The pain code filed two.',
    },
    output: unitOutput(`${U}/example`),
  },
  beforeAfter: {
    intro: 'Add the self-service kiosk, which shows the total before the customer pays. Here it is both ways: the kiosk keeping its own copy of the tax rule beside the mixed `ReceiptPrinter`, and the kiosk asking `BillCalculator`. Then round the tax to the nearest cent in each.',
    changeRequest: '"The accountant says: round the tax to the nearest cent, not down."',
    before,
    beforeChanged,
    after,
    afterChanged,
    filesTouched: { before: countTouched(before, beforeChanged), after: countTouched(after, afterChanged) },
    summary:
      'Before, rounding edits `ReceiptPrinter`, the kiosk’s copy of the rule and both tests: four files for one rule. After, it edits `BillCalculator` and its test. The formatter, the archive, the till and the kiosk are never opened, because none of them holds a tax rule.',
  },
  exerciseId: 'srp-split-invoice',
  visualizerIds: [],
  tryIt:
    "Daily Grind's catering `Invoice` prices itself, lays itself out and saves itself. Move each job into its own class, `InvoiceCalculator`, `InvoiceFormatter` and `InvoiceRepository`, and leave `Invoice` holding only its data. The visible tests check each new class, and design checks confirm that `Invoice` no longer calculates, formats or saves.",
  whenToUse: {
    useWhen: [
      'Two parts of a class change for different people, such as the accountant and the manager.',
      'You need one part without the other, like a total without a printed receipt.',
      'Testing one behavior forces you to set up, or parse, another.',
    ],
    avoidWhen: [
      'The parts always change together and for the same reason.',
      'The class is small and nobody has asked for a change yet; split when the second reason appears.',
      'The split would leave classes that only pass calls along.',
    ],
    costs: [
      'More classes and files to name and find your way around.',
      'A coordinator, such as `Till`, to wire the parts together.',
      'Values such as `Bill` to carry data between the parts.',
    ],
    alternatives: [
      'Extract a private method first, and promote it to a class when a second user appears.',
      'Keep the class but move one responsibility, such as storage, behind an interface.',
      'For a pure data holder, a record with no behavior keeps the question from coming up.',
    ],
  },
  inTheJdk: [
    {
      api: '`java.time.LocalDate` and `java.time.format.DateTimeFormatter`',
      explanation:
        'In the Java Development Kit (JDK), `LocalDate` holds and computes dates, while `DateTimeFormatter` turns them into text and back. Changing how a date prints never touches date arithmetic. The older `java.util.Date` had its own parsing and formatting methods, which were deprecated in favor of `DateFormat`.',
    },
    {
      api: '`BufferedReader` wrapping a `FileReader`',
      explanation: '`FileReader` knows where the characters come from; `BufferedReader` adds buffering and `readLine()`. Each class changes for its own reason, and you combine them when you need both.',
    },
    {
      api: '`List.sort(Comparator)`',
      explanation: 'The list knows how to sort, and the `Comparator` decides what comes first. You change the order by passing a different comparator, never by editing the sorting code.',
    },
  ],
  interview: {
    whenToMention:
      'When a class in your design starts collecting unrelated work, such as pricing, printing and saving, or when a new requirement lands in an already busy class. Say which person or rule each part answers to; that shows you design for change, not for line counts.',
    sayItLikeThis: [
      "Tax rules and receipt layout change for different people, so I'll keep `BillCalculator` and `ReceiptFormatter` apart and pass a `Bill` between them.",
      "`Till` only runs the steps in order. If the workflow changes, it changes; if a tax rule changes, it doesn't.",
      "I wouldn't split the subtotal and the tax into separate classes: the same person changes them, and always together.",
    ],
    followUps: [
      {
        q: "Isn't a class with one method the purest form of SRP?",
        a: 'No. SRP counts reasons to change, not methods. Splitting things that always change together scatters one responsibility across files, so every change gets harder to find.',
      },
      {
        q: 'How is SRP different from cohesion?',
        a: "They describe the same goal from two sides. Cohesion measures how well a class's parts belong together; SRP gives you the test: one group of people, one reason to change.",
      },
      {
        q: 'Your `Till` calls three classes. Doesn’t it have three responsibilities?',
        a: 'Its responsibility is the checkout workflow: which steps run, and in what order. It holds no tax rule, no layout and no storage code, so a change to any of those leaves it alone.',
      },
    ],
    redFlags: [
      'A `Manager`, `Helper` or `Util` class that prices, prints and saves.',
      'Explaining SRP as "a class should do one thing" or "one method per class".',
      'Copying a rule into a second class because the first only offers it bundled with other work.',
      'Testing a calculation by parsing printed text.',
    ],
  },
  mistakes: [
    'Counting methods instead of reasons. One huge method can hold three responsibilities, and ten small methods can share one.',
    'Moving unrelated code into a `ReceiptUtils` class full of static methods. The jobs are still mixed, just under a new name.',
    'Splitting too far: `SubtotalCalculator`, `TaxCalculator` and `TotalCalculator` all change for the accountant, so one class is right.',
    'Letting the new classes reach into each other’s fields instead of passing a value such as `Bill`.',
    'Copying a rule to dodge a mixed class, as the kiosk did, instead of splitting the class so the rule can be shared.',
  ],
  quiz: [
    {
      kind: 'predictOutput',
      id: 'srp-q1',
      prompt: 'The accountant changed `countedMinutes()` so that pay counts whole quarter hours. Pay and the manager’s rota both call it. What does this print?',
      snippetId: 'srp-shared-helper',
      distractors: ['5000\nworked 250 min', '5100\nworked 250 min', '5000\nworked 255 min'],
      distractorWhy: [
        'That was the output before the change. countedMinutes() now rounds 250 minutes up to 255.',
        'This is what the manager expected, with only pay changed. But rotaLine() calls the same helper, so the rota shows 255 too.',
        'Pay uses the rounded minutes as well: 255 minutes at 1,200 cents an hour is 5,100 cents.',
      ],
      why: 'Both methods share countedMinutes(), so the change made for pay also changed the rota. Two reasons to change met in one helper.',
    },
    {
      kind: 'spotLines',
      id: 'srp-q2',
      prompt: 'The city raises the tax to 9%, and the accountant wants it rounded to the nearest cent. Click the two lines of `ReceiptPrinter` that change.',
      file: unitFile(`${U}/pain`, 'ReceiptPrinter.java'),
      answerLines: [8, 19],
      why: {
        8: 'The tax rate. A new rate means editing the class that also prints and files receipts.',
        19: 'The tax rule itself, buried between the item loop and the layout. The rounding changes here.',
      },
    },
    {
      kind: 'multi',
      id: 'srp-q3',
      prompt: 'Which are signs that a class has more than one responsibility?',
      options: [
        { text: 'Its methods split into groups that use different fields', correct: true, why: 'Groups that share no data are usually separate jobs sharing a file: low cohesion.' },
        { text: 'Describing it honestly takes the word "and"', correct: true, why: '"Prices orders and prints receipts and files copies" names three jobs.' },
        { text: 'Requests to change it come from different people', correct: true, why: 'That is the definition: each group of people is a separate reason to change.' },
        { text: 'It has more than five methods', correct: false, why: 'Size alone proves nothing. A class with eight methods about one idea, such as a money value, has one responsibility.' },
        { text: 'It has a private helper method', correct: false, why: 'Private helpers are normal. A shared helper only hurts when two unrelated jobs depend on it.' },
      ],
    },
    {
      kind: 'single',
      id: 'srp-q4',
      prompt: 'After the split, which request would make you edit `ReceiptFormatter`?',
      options: [
        { text: 'Print the café’s phone number at the top of every receipt', correct: true, why: 'Layout is the formatter’s one job, so only `ReceiptFormatter` changes.' },
        { text: 'Raise the tax rate to 9%', correct: false, why: 'Tax rules belong to `BillCalculator`. The formatter prints whatever the `Bill` says.' },
        { text: 'Keep receipts in a database instead of a map', correct: false, why: 'Storage is `ReceiptArchive`’s job. The formatter never knows where receipts go.' },
        { text: 'Let the kiosk show the total before the customer pays', correct: false, why: 'The kiosk asks `BillCalculator` for the total. No layout is involved.' },
      ],
    },
    {
      kind: 'single',
      id: 'srp-q5',
      prompt: 'What does "one reason to change" mean?',
      options: [
        { text: 'The class answers to one group of people, so one kind of request changes it', correct: true, why: 'A reason is a source of change requests, such as the accountant or the manager.' },
        { text: 'The class has exactly one public method', correct: false, why: 'Responsibility is about who asks for changes, not method count. `BillCalculator` could gain a discount method and still have one reason.' },
        { text: 'The class may only be edited once', correct: false, why: 'Classes change all the time. SRP is about why they change, not how often.' },
        { text: 'The class does exactly one thing at run time', correct: false, why: 'One responsibility can take many steps, as long as they all serve the same people.' },
      ],
    },
  ],
  takeaways: [
    'A responsibility is a reason to change: one group of people whose requests change the class.',
    'Split along the reasons, pass plain data such as a record between the parts, and let a small coordinator run the steps.',
    'Stop splitting when the parts always change together; one class per method scatters a single responsibility.',
  ],
  deeper: [
    {
      title: 'actors, not "one thing"',
      blocks: [
        {
          kind: 'prose',
          md: 'Robert Martin first wrote the principle as "a class should have only one reason to change" in *Agile Software Development* (2002). In *Clean Architecture* (2017) he sharpened it: a module should answer to one actor, a group of people who want the same kind of change. His cautionary tale is an `Employee` class whose pay calculation and hours report shared a helper, so a change for the finance team quietly broke the operations report.',
        },
      ],
    },
    {
      title: 'thread safety',
      blocks: [
        {
          kind: 'prose',
          md: 'Splitting helps with threads too. `BillCalculator` and `ReceiptFormatter` hold no mutable state, so one instance can serve every till at once. Only `ReceiptArchive` keeps state; if several tills share it, make that one class [[thread-safe]], for example with a `ConcurrentHashMap`, instead of locking the whole checkout.',
        },
      ],
    },
    {
      title: 'modern Java: records and streams as glue',
      blocks: [
        {
          kind: 'prose',
          md: '`Bill` is a record, so carrying numbers between classes costs one line. Before Java 16, write a small final class with private final fields, a constructor and getters instead.',
        },
        {
          kind: 'prose',
          md: 'The calculator adds up the lines with a stream: `lines.stream().mapToLong(OrderLine::amountCents).sum()`. The classic form is a `for` loop that adds each line’s `amountCents()` to a running total, exactly what the old `ReceiptPrinter` did.',
        },
      ],
    },
  ],
  flashcards: [
    { front: 'What does the Single Responsibility Principle say?', back: 'A class should have one reason to change: it answers to one group of people.' },
    { front: "How do you find a class's reasons to change?", back: 'For each part, ask who would request a change to it. Different people means different reasons.' },
    { front: 'Name three signs of mixed responsibilities.', back: 'Method groups that share no fields, a description that needs "and", and tests that need setup unrelated to what they check.' },
    { front: 'Why can a shared private helper be dangerous?', back: 'When two responsibilities share it, a change made for one silently changes the other.' },
    { front: 'Is a coordinator like Till.checkout an SRP violation?', back: 'No. Running the steps in order is its one job, and it changes only when the workflow changes.' },
    { front: 'When does splitting go too far?', back: 'When the pieces always change together for the same person, as with one class per method.' },
  ],
  glossaryTerms: [
    'single-responsibility-principle',
    'reason-to-change',
    'divergent-change',
    'solid',
    'responsibility',
    'cohesion',
    'separation-of-concerns',
    'god-class',
    'shotgun-surgery',
    'record',
    'coupling',
    'refactoring',
    'thread-safe',
  ],
  related: ['responsibilities', 'cohesion-coupling', 'ocp', 'isp', 'code-smells', 'service-layer'],
};

export default srpLesson;
