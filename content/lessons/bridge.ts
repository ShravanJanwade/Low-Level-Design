import type { SequenceSpec, StandardLesson, UmlDiagram } from '../types';
import { countTouched, unitFile, unitFiles, unitOutput } from '../java';

const U = 'lessons/lesson-6-6-bridge';

/** The pain: one class for every report-and-format pair. */
const explosionDiagram: UmlDiagram = {
  classes: [
    {
      id: 'report',
      name: 'Report',
      kind: 'interface',
      x: 38,
      y: 2,
      fields: [],
      methods: [{ visibility: '+', name: 'render', params: '', returns: 'String', isAbstract: true }],
    },
    { id: 'salesText', name: 'SalesTextReport', kind: 'class', x: 2, y: 20, fields: [], methods: [] },
    { id: 'salesCsv', name: 'SalesCsvReport', kind: 'class', x: 26, y: 20, fields: [], methods: [] },
    { id: 'stockText', name: 'StockTextReport', kind: 'class', x: 50, y: 20, fields: [], methods: [] },
    { id: 'stockCsv', name: 'StockCsvReport', kind: 'class', x: 74, y: 20, fields: [], methods: [] },
  ],
  relations: [
    { id: 'r-salesText', from: 'salesText', to: 'report', kind: 'realization' },
    { id: 'r-salesCsv', from: 'salesCsv', to: 'report', kind: 'realization' },
    { id: 'r-stockText', from: 'stockText', to: 'report', kind: 'realization' },
    { id: 'r-stockCsv', from: 'stockCsv', to: 'report', kind: 'realization' },
  ],
};

/** The Bridge structure: Report holds a ReportFormat; each side has its own subclasses. */
export const bridgeDiagram: UmlDiagram = {
  classes: [
    {
      id: 'report',
      name: 'Report',
      kind: 'abstract',
      x: 2,
      y: 2,
      fields: [{ visibility: '-', name: 'format', type: 'ReportFormat', isFinal: true }],
      methods: [
        { visibility: '+', name: 'render', params: '', returns: 'String', isAbstract: true },
        { visibility: '#', name: 'format', params: '', returns: 'ReportFormat' },
      ],
    },
    {
      id: 'sales',
      name: 'SalesReport',
      kind: 'class',
      x: 2,
      y: 26,
      fields: [],
      methods: [{ visibility: '+', name: 'render', params: '', returns: 'String' }],
    },
    {
      id: 'stock',
      name: 'StockReport',
      kind: 'class',
      x: 30,
      y: 26,
      fields: [],
      methods: [{ visibility: '+', name: 'render', params: '', returns: 'String' }],
    },
    {
      id: 'format',
      name: 'ReportFormat',
      kind: 'interface',
      x: 56,
      y: 2,
      fields: [],
      methods: [
        { visibility: '+', name: 'title', params: 'name: String', returns: 'String', isAbstract: true },
        { visibility: '+', name: 'row', params: 'label: String, count: long', returns: 'String', isAbstract: true },
      ],
    },
    { id: 'text', name: 'PlainTextFormat', kind: 'class', x: 60, y: 26, fields: [], methods: [] },
    { id: 'csv', name: 'CsvFormat', kind: 'class', x: 84, y: 26, fields: [], methods: [] },
  ],
  relations: [
    { id: 'holds', from: 'report', to: 'format', kind: 'association', navigable: true, label: 'format', toMultiplicity: '1', field: 'format' },
    { id: 'r-sales', from: 'sales', to: 'report', kind: 'inheritance' },
    { id: 'r-stock', from: 'stock', to: 'report', kind: 'inheritance' },
    { id: 'r-text', from: 'text', to: 'format', kind: 'realization' },
    { id: 'r-csv', from: 'csv', to: 'format', kind: 'realization' },
  ],
  stages: [
    { caption: 'The implementor: one interface for how a report is written, and one class per format.', add: ['format', 'text', 'csv', 'r-text', 'r-csv'], focus: ['format'] },
    { caption: 'The abstraction: one class per kind of report, written only against ReportFormat.', add: ['report', 'sales', 'stock', 'r-sales', 'r-stock'], focus: ['report'] },
    { caption: 'One field joins the two sides. That field is the bridge.', add: ['holds'], focus: ['holds'] },
  ],
};

/** Step 4: one render call crossing the bridge. */
export const renderSequence: SequenceSpec = {
  participants: [
    { id: 'main', label: 'main: Main' },
    { id: 'report', label: 'report: SalesReport' },
    { id: 'format', label: 'format: CsvFormat' },
  ],
  messages: [
    {
      from: 'main',
      to: 'report',
      label: 'render()',
      kind: 'sync',
      caption: 'Main asks a SalesReport for its text. Main built it with a CsvFormat, and it is the only code that knows that.',
    },
    { from: 'report', to: 'format', label: 'title("Sales")', kind: 'sync', caption: 'The report knows it opens with a title. How a title looks is the format’s job, so it asks.' },
    { from: 'format', to: 'report', label: '"item,count"', kind: 'return', caption: 'CSV has no title line, so this format answers with the row that names the columns.' },
    {
      from: 'report',
      to: 'format',
      label: 'row("Latte", 42)',
      kind: 'sync',
      caption: 'One call per drink, and the Mocha row works the same way. The report decides which rows exist; the format decides how a row is written.',
    },
    { from: 'format', to: 'report', label: '"Latte,42"', kind: 'return', caption: 'The format joins the label and the count with its separator.' },
    {
      from: 'report',
      to: 'format',
      label: 'row("Total", 59)',
      kind: 'sync',
      caption: 'The total is report logic. It lives in SalesReport, so every format gets it without repeating it.',
    },
    { from: 'format', to: 'report', label: '"Total,59"', kind: 'return', caption: 'Another row in the same shape.' },
    {
      from: 'report',
      to: 'main',
      label: 'text',
      kind: 'return',
      caption: 'The finished report goes back to Main. Hand the same report a PlainTextFormat and only the format’s answers change.',
    },
  ],
};

const PAIN_ORDER = ['Report.java', 'SalesTextReport.java', 'SalesCsvReport.java', 'StockTextReport.java', 'StockCsvReport.java', 'Tally.java', 'Main.java'];
const EXAMPLE_ORDER = ['ReportFormat.java', 'PlainTextFormat.java', 'CsvFormat.java', 'Report.java', 'SalesReport.java', 'StockReport.java', 'Tally.java', 'Main.java'];
const BEFORE_ORDER = [...PAIN_ORDER.slice(0, 6), 'SalesReportsTest.java', 'StockReportsTest.java'];
const AFTER_ORDER = [
  'Report.java',
  'SalesReport.java',
  'StockReport.java',
  'ReportFormat.java',
  'PlainTextFormat.java',
  'CsvFormat.java',
  'Tally.java',
  'SalesReportTest.java',
  'StockReportTest.java',
  'CsvFormatTest.java',
];

const before = unitFiles(`${U}/before`, { order: BEFORE_ORDER });
const beforeChanged = unitFiles(`${U}/before-changed`, { order: BEFORE_ORDER });
const after = unitFiles(`${U}/after`, { order: AFTER_ORDER });
const afterChanged = unitFiles(`${U}/after-changed`, { order: AFTER_ORDER });

export const bridgeLesson: StandardLesson = {
  id: 'bridge',
  module: 'm6',
  order: 6,
  number: '6.6',
  title: 'Bridge, or splitting two dimensions that change independently',
  idea: 'Bridge splits a class that varies in two independent ways into two hierarchies joined by one field, so each side can grow without multiplying the classes of the other.',
  minutes: 12,
  prerequisites: ['abstract-vs-interface', 'composition-over-inheritance', 'program-to-interface'],
  outcomes: [
    'Spot a set of classes that multiplies along two independent dimensions.',
    'Split it into an abstraction and an implementor joined by one field, in Java.',
    'Tell Bridge apart from Strategy and Adapter in an interview.',
  ],
  analogy: {
    title: 'Any remote, any television',
    body: 'A remote and a television (TV) agree on a few signals: power, channel and volume. Because of that, any style of remote, from a basic one to one with a touch screen, works with any brand of TV. Nobody builds a separate touch-screen remote for every brand.\n\nThe remote decides what a button press means. The TV decides how to carry it out, and either side can change without the other.',
  },
  pain: {
    story:
      "Daily Grind's till prints two reports at closing: cups sold per drink, and stock left per ingredient. The owner reads them on the till screen as plain text, and the accountant gets comma-separated values (CSV) for a spreadsheet. Each pair became its own class, so there are four: `SalesTextReport`, `SalesCsvReport`, `StockTextReport` and `StockCsvReport`. It works, and every report prints correctly.",
    code: unitFiles(`${U}/pain`, { order: PAIN_ORDER }),
    changeRequest: '"The team wants the reports as Markdown for its chat app, and next month the owner wants a waste report."',
    hurts: [
      'Markdown alone adds `SalesMarkdownReport` and `StockMarkdownReport`, and the waste report adds three more. Two reports in two formats are four classes; three of each are nine.',
      'The running total is copied into both sales classes, and the CSV rules into both CSV classes. Fix one copy and the other stays wrong.',
      'Every class mixes two decisions, what the report says and how it is written, so a change to either one opens files that are mostly about the other.',
    ],
  },
  steps: [
    {
      title: 'Count the classes',
      md: 'Each class name joins one word from two lists: a report (sales, stock) and a format (text, CSV). The lists change for different reasons, yet a new entry on either list adds a class for every entry on the other. This is the [[class explosion]] you met with drinks and milks in [lesson 3.7](/learn/m3/composition-over-inheritance), now with two whole families of classes.',
      diagram: { kind: 'uml', diagram: explosionDiagram, caption: 'Two reports times two formats: four classes, each joining one word from each list.', title: 'One class per report-and-format pair' },
    },
    {
      title: 'Pull the format into its own hierarchy',
      md: 'Start with the "how". `ReportFormat` is an [[interface]] with two small operations every report can build on: `title` and `row`. `PlainTextFormat` and `CsvFormat` [[implementation|implement]] it, and each keeps its format rules in one place. In the [[Bridge pattern]], one of the classic [[structural pattern|structural patterns]], this side is the [[implementor]].',
      diagram: { kind: 'uml', diagram: bridgeDiagram, stage: 0, caption: 'ReportFormat names how a report is written; each format is one class.', title: 'The ReportFormat hierarchy' },
    },
    {
      title: 'Join the sides with one field',
      md: '`Report` keeps the "what". It is an [[abstract class]] that holds a `ReportFormat` and writes itself only through `title` and `row`, so `SalesReport` and `StockReport` never name a format. That field is the bridge: [[composition]] instead of one subclass per pair.\n\nIn the pattern’s terms, `Report` plays the abstraction role, `SalesReport` and `StockReport` are refined abstractions, `ReportFormat` is the implementor, and the two formats are concrete implementors. Click a class to open its code, and point at the `format` arrow to find the field.',
      diagram: {
        kind: 'umlCode',
        diagram: bridgeDiagram,
        files: unitFiles(`${U}/example`, { only: ['Report.java', 'SalesReport.java', 'ReportFormat.java', 'CsvFormat.java'] }),
        caption: 'Two hierarchies, one field between them.',
        title: 'The bridge and its code',
      },
    },
    {
      title: 'Watch a report render',
      md: 'At run time, `render()` on a `SalesReport` calls `title` once and `row` once per drink on whatever format it holds. The report decides which rows exist and adds the total; the format decides how each row looks. This is [[delegation]] across the bridge, and nothing in `SalesReport` changes when the format does.',
      diagram: { kind: 'sequence', spec: renderSequence, caption: 'One render call: the report asks, the format answers.', title: 'Sequence of a sales report rendered as CSV' },
    },
    {
      title: 'Grow either side alone',
      md: 'Markdown is now one class, `MarkdownFormat`, and every report can use it at once. A waste report is one class too, and it works with every format on its first day. Pairs multiply, but sides add: three reports and three formats are six classes instead of nine.',
      diagram: {
        kind: 'table',
        columns: ['Reports × formats', 'One class per pair', 'Bridge'],
        rows: [
          ['2 × 2', '4 classes', '4 classes'],
          ['3 × 2', '6 classes', '5 classes'],
          ['3 × 3', '9 classes', '6 classes'],
          ['5 × 4', '20 classes', '9 classes'],
        ],
        caption: 'Concrete classes needed, leaving out the shared Report and ReportFormat types. The gap widens with every new entry on either side.',
      },
      callout: {
        tone: 'intuition',
        md: 'If you can say a class name as "this kind of thing, done that way", you are looking at two dimensions. Give each one its own hierarchy.',
      },
    },
  ],
  example: {
    intro: 'Both sides of the bridge, the record they share, and a `Main` that pairs them. Turn on line notes for the reasoning behind each choice.',
    files: unitFiles(`${U}/example`, { order: EXAMPLE_ORDER }),
    mainClass: 'dailygrind.reports.Main',
    lineNotes: {
      'dailygrind/reports/ReportFormat.java:4': 'The implementor interface. Its methods are small pieces any report can build on, not one method per report.',
      'dailygrind/reports/ReportFormat.java:9': 'A primitive operation: one labeled number. Sales rows, stock rows and totals all use it.',
      'dailygrind/reports/CsvFormat.java:5': 'The CSV rules live here and nowhere else. The change in Before and after edits this one line.',
      'dailygrind/reports/CsvFormat.java:9': 'A format may ignore part of a request. CSV has no title line, so it answers with the column names.',
      'dailygrind/reports/Report.java:7': 'The bridge itself: one private final field pointing across to the implementor side.',
      'dailygrind/reports/Report.java:10': 'A report cannot exist without a format, so a missing one fails fast here.',
      'dailygrind/reports/Report.java:17': 'Subclasses reach the format through this method. They see the interface, never a concrete format.',
      'dailygrind/reports/SalesReport.java:6': 'A refined abstraction: it extends Report and adds what a sales report means.',
      'dailygrind/reports/SalesReport.java:20': 'The running total is report logic, written once. In the pain version it was copied into both sales classes.',
      'dailygrind/reports/SalesReport.java:22': 'The total goes out through the same row operation, so it looks right in every format.',
      'dailygrind/reports/StockReport.java:20': 'The reorder flag is stock logic. It changes the label, never the layout.',
      'dailygrind/reports/Main.java:10': 'Main is the one place that picks concrete classes and pairs them.',
      'dailygrind/reports/Main.java:14': 'The same SalesReport class, now writing CSV. No SalesCsvReport exists.',
    },
    output: unitOutput(`${U}/example`),
  },
  beforeAfter: {
    intro: 'Here are the same two reports and two formats written both ways, with their tests: one class per pair, and the bridge. Then the same change request lands on each.',
    changeRequest: '"The accountant’s spreadsheet now expects semicolons instead of commas."',
    before,
    beforeChanged,
    after,
    afterChanged,
    filesTouched: { before: countTouched(before, beforeChanged), after: countTouched(after, afterChanged) },
    summary:
      'Before, the semicolon edits both CSV report classes and both of their tests, because the CSV rule was copied into every pair. After, it edits `CsvFormat` and its test, and no report changes.',
  },
  exerciseId: 'bridge-notification-channels',
  visualizerIds: [],
  tryIt:
    'Daily Grind’s notifications have the same problem: `OrderReadyEmail`, `OrderReadySms`, `PromoEmail` and `PromoSms`. Split them into notification types and channels joined by a `Channel` field, then add push notifications as one new class. Design checks confirm that notifications never name a concrete channel and that the four pair classes are gone.',
  whenToUse: {
    useWhen: [
      'A class varies in two independent ways, such as what a report says and how it is written.',
      'Both dimensions keep growing, so one class per pair would multiply.',
      'You want to choose the implementation at run time, or keep platform-specific code out of the classes clients use.',
    ],
    avoidWhen: [
      'Only one dimension varies. An interface with a few implementations, or the [[Strategy pattern]], is enough.',
      'The pairs are few and fixed, and nothing new is coming. Two or three plain classes are easier to read than two hierarchies, and a Bridge there is [[pattern-itis]].',
      'The sides are not really independent: each report needs format-specific tricks, so the implementor interface keeps growing to serve one client.',
    ],
    costs: [
      'Two hierarchies and an extra hop to follow when you read the code.',
      'The implementor interface must serve every abstraction, so its operations need care up front.',
      'Something still has to pair an abstraction with an implementor, usually `Main`, configuration or a [[factory]].',
    ],
    alternatives: [
      'One class per pair, while there are two or three pairs and no growth in sight.',
      'Strategy, when only one side varies.',
      'A lambda as the implementor, when the implementor interface has a single method.',
    ],
  },
  inTheJdk: [
    {
      api: '`java.util.logging.Handler` and `Formatter`',
      explanation:
        'In the Java Development Kit (JDK), a handler decides where a log record goes: `ConsoleHandler`, `FileHandler` or `SocketHandler`. Each holds a `Formatter`, such as `SimpleFormatter` or `XMLFormatter`, that decides how the record looks, and `setFormatter` pairs any handler with any formatter.',
    },
    {
      api: '`Collections.newSetFromMap(Map)`',
      explanation:
        'It builds a `Set` on top of whatever `Map` you pass in. The set operations stay the same, while the map underneath, such as a `ConcurrentHashMap` or a `WeakHashMap`, decides the ordering, concurrency and speed.',
    },
    {
      api: '`java.sql.Connection` and `DriverManager`',
      explanation:
        'Your code talks to the Java Database Connectivity (JDBC) interfaces, such as `Connection` and `PreparedStatement`. Each database vendor ships a driver that implements them, and `DriverManager` finds the right one from the connection string, so application code and driver code change independently.',
    },
  ],
  interview: {
    whenToMention:
      'When the prompt crosses two lists, such as notification types and channels, shapes and renderers, or payment methods and providers. Say "these vary independently, so I’ll keep them in two hierarchies joined by one field" before you start drawing a subclass for each pair.',
    sayItLikeThis: [
      'Notification types and channels change for different reasons, so I’ll make `Channel` an interface and give `Notification` a `Channel` field. Three types and four channels are then seven classes, not twelve.',
      'The notification decides what to say; the channel decides how to deliver it. Either side can grow without touching the other.',
      'I’ll pair them in one place, a small factory, so the choice of channel is easy to find.',
    ],
    followUps: [
      {
        q: 'How is Bridge different from Strategy? The diagrams look the same.',
        a: 'The shapes match: a class holding an interface. Strategy pulls one varying algorithm out of one class. Bridge splits a whole hierarchy into two, abstractions and implementations, so both can grow; it is a structural decision you make while designing the classes.',
      },
      {
        q: 'How is it different from Adapter?',
        a: 'Adapter comes after the fact: it wraps an existing class so it fits an interface it was not written for. Bridge is planned from the start, so two sides that both vary are never welded together in the first place.',
      },
      {
        q: 'What belongs in the implementor interface?',
        a: 'Small operations every abstraction can build on, such as `title` and `row`. If each new report needs a new method on the format interface, the split is in the wrong place.',
      },
    ],
    redFlags: [
      'Class names that join two words from two lists, such as `PromoSmsNotification`.',
      'A Bridge with one abstraction and one implementor and no second of either in sight.',
      'Implementor methods named after one abstraction, such as `renderSalesReport`, which weld the sides back together.',
    ],
  },
  mistakes: [
    'Putting report logic in the implementor, such as adding up the total inside `CsvFormat`. Every format then repeats it; totals belong to the report.',
    'Shaping the implementor interface around one abstraction, with methods like `salesRow` and `stockRow`, so every new report edits every format.',
    'Calling an interface with one implementation a Bridge. With only one side varying, it is plain programming to an interface.',
    'Checking which format a report holds with `instanceof`. That ties the abstraction to concrete implementors again.',
  ],
  quiz: [
    {
      kind: 'single',
      id: 'brg-q1',
      prompt: 'Daily Grind sends 3 kinds of notification over 4 channels. How many concrete classes does each design need?',
      options: [
        { text: '12 with one class per pair, 7 with Bridge', correct: true, why: 'Pairs multiply: 3 × 4 = 12. With Bridge, each type and each channel is one class: 3 + 4 = 7.' },
        { text: '7 with one class per pair, 12 with Bridge', correct: false, why: 'That is backwards. One class per pair is the design that multiplies.' },
        { text: '12 either way', correct: false, why: 'Bridge stops the multiplying: one channel class works with every notification type, so no pair needs its own class.' },
        { text: '7 either way', correct: false, why: 'One class per pair needs a class for each of the 12 combinations.' },
      ],
    },
    {
      kind: 'predictOutput',
      id: 'brg-q2',
      prompt: '`Remote` holds a `Device`, and `MuteRemote` overrides `press`. What does the program print?',
      snippetId: 'bridge-remote',
      distractors: ['Radio on\nTV on\nRadio on', 'TV on\nTV volume 0\nTV volume 0', 'Radio on\nTV volume 0\nTV volume 0'],
      distractorWhy: [
        '`fancy` is declared as a `Remote`, but the object is a `MuteRemote`, so its override of `press` runs and calls `volume(0)`.',
        'Each remote talks to the device it was given. The first and last remotes hold radios, so they print radio lines.',
        '`MuteRemote` is not tied to TVs. The last one holds a `Radio`, so `volume(0)` runs on the radio.',
      ],
      why: 'The remote decides what a press means, and the device decides how it is done. `MuteRemote` works with any `Device`, so the same class mutes a TV and a radio.',
    },
    {
      kind: 'single',
      id: 'brg-q3',
      prompt: 'Which situation calls for Bridge?',
      options: [
        {
          text: 'You are designing payments where both the payment types and the providers will keep growing.',
          correct: true,
          why: 'Two dimensions that both vary, planned from the start, are exactly what Bridge is for.',
        },
        {
          text: 'A new card terminal ships a library whose method names do not match your `PaymentGateway` interface.',
          correct: false,
          why: 'One existing class that does not fit an interface you already have is a job for Adapter.',
        },
        { text: 'Checkout needs a different discount rule each week.', correct: false, why: 'Only one thing varies, the rule, so Strategy is enough.' },
        { text: 'Any drink can take optional add-ons, stacked in any order.', correct: false, why: 'Stacking extra behavior around an object, one layer at a time, is Decorator.' },
      ],
    },
    {
      kind: 'spotLines',
      id: 'brg-q4',
      prompt: '`StockCsvReport`, from the pain version, mixes two decisions. Click the lines that belong to the CSV format rather than to the stock report.',
      file: unitFile(`${U}/pain`, 'StockCsvReport.java'),
      answerLines: [17, 20],
      why: {
        17: 'The header row is CSV syntax. `StockTextReport` writes STOCK on the same line, so this line is about the format.',
        20: 'The comma between the label and the count is the CSV separator. The label and the count belong to the report; the comma belongs to the format.',
      },
    },
    {
      kind: 'multi',
      id: 'brg-q5',
      prompt: 'Which methods belong in the implementor interface `ReportFormat`?',
      options: [
        { text: '`row(String label, long count)`', correct: true, why: 'A small operation every report builds on: sales rows, stock rows and totals all use it.' },
        { text: '`title(String name)`', correct: true, why: 'Every report opens with a title, and each format decides how one looks.' },
        { text: '`salesTotal(List<Tally> sales)`', correct: false, why: 'Adding up cups is sales-report logic. In the implementor, every format would have to repeat it.' },
        {
          text: '`renderStockReport(List<Tally> stock)`',
          correct: false,
          why: 'A method named after one report welds the two sides back together: each new report would edit every format.',
        },
      ],
    },
  ],
  takeaways: [
    'When classes multiply along two independent dimensions, give each dimension its own hierarchy.',
    'The abstraction holds the implementor in one field and builds its work from the implementor’s small operations.',
    'Bridge is a design-time split for two growing sides; when only one side varies, Strategy is enough.',
  ],
  deeper: [
    {
      title: 'pairing the two sides',
      blocks: [
        {
          kind: 'prose',
          md: 'Something has to decide which format a report gets. Usually that is `Main`, a setting read at startup, or a small [[factory]] that turns "csv" into a `CsvFormat`. When several implementors must match each other, such as the fonts and colors of one platform, an Abstract Factory can build the matching set.',
        },
        {
          kind: 'prose',
          md: 'A report can even accept a new format after it is built, through a setter. That makes the implementor swappable at run time, but it also makes the report mutable, so prefer building a new report unless the swap is a real requirement.',
        },
      ],
    },
    {
      title: 'thread safety',
      blocks: [
        {
          kind: 'prose',
          md: 'The formats keep no state that changes, so they are [[stateless]] and one `CsvFormat` can serve every report on every thread. The reports copy their lists with `List.copyOf` and never change them, so a finished report is [[immutable]] and safe to share. If an abstraction lets callers swap its implementor later, that field needs `volatile` or a lock, which is one more reason to avoid the setter.',
        },
      ],
    },
    {
      title: 'Bridge, Strategy and Adapter side by side',
      blocks: [
        {
          kind: 'prose',
          md: 'All three hold an object behind an interface, so their class diagrams look alike. What differs is the problem each one solves and when you reach for it.',
        },
        {
          kind: 'table',
          columns: ['Pattern', 'What it does', 'When you choose it'],
          rows: [
            ['Bridge', 'Splits one hierarchy into two, the what and the how', 'While designing, when both sides will grow'],
            ['Strategy', 'Pulls one varying algorithm out of a class', 'Whenever a rule varies; often picked at run time'],
            ['Adapter', 'Wraps an existing class to fit an interface it was not written for', 'After the fact, when two pieces do not fit'],
          ],
          caption: 'Same shape, three different jobs.',
        },
      ],
    },
    {
      title: 'modern Java and the classic form',
      blocks: [
        {
          kind: 'prose',
          md: '`Tally` is a [[record]], standard since Java 16. Before records it would be a final class with private final fields, a constructor, accessors, `equals`, `hashCode` and `toString`, and `List.copyOf` (Java 10) would be `Collections.unmodifiableList(new ArrayList<>(sales))`. Sealing `ReportFormat` would close the implementor side to new formats, which is the opposite of what Bridge is for, so leave it open.',
        },
        {
          kind: 'callout',
          tone: 'simplification',
          md: 'Real CSV wraps any value that contains a separator or a quote in quotes. `CsvFormat` leaves that rule out to keep the example short; production code would add it, or use a CSV library.',
        },
      ],
    },
  ],
  flashcards: [
    { front: 'What problem does the Bridge pattern solve?', back: 'A class that varies in two independent ways. Instead of one subclass per pair, each dimension gets its own hierarchy, joined by one field.' },
    { front: 'In Bridge, what are the abstraction and the implementor?', back: 'The abstraction is the side clients use, such as Report. The implementor is the side it delegates to through small operations, such as ReportFormat.' },
    { front: 'What exactly is the "bridge"?', back: 'The field in the abstraction that refers to the implementor. It joins two hierarchies that grow independently.' },
    { front: 'How many classes for M abstractions and N implementors?', back: 'M × N with one class per pair; M + N with Bridge, plus the two shared types.' },
    { front: 'Bridge versus Strategy?', back: 'Same shape. Strategy pulls one varying algorithm out of a class; Bridge splits a whole hierarchy in two so both sides can grow.' },
    { front: 'Bridge versus Adapter?', back: 'Adapter makes an existing class fit an interface after the fact. Bridge is designed in from the start.' },
    { front: 'Name a Bridge in the JDK.', back: 'java.util.logging: any Handler, such as ConsoleHandler or FileHandler, works with any Formatter, such as SimpleFormatter or XMLFormatter, through setFormatter.' },
  ],
  glossaryTerms: [
    'bridge-pattern',
    'implementor',
    'class-explosion',
    'interface',
    'implementation',
    'abstract-class',
    'abstraction',
    'composition',
    'inheritance',
    'delegation',
    'strategy-pattern',
    'factory',
    'record',
    'stateless',
    'immutable',
    'thread-safe',
    'design-pattern',
    'structural-pattern',
    'pattern-itis',
  ],
  related: ['composition-over-inheritance', 'strategy', 'adapter', 'abstract-factory', 'decorator', 'program-to-interface'],
};

export default bridgeLesson;
