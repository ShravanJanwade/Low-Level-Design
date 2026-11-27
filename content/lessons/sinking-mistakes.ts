import type { UmlDiagram, WorkedLesson } from '../types';
import { unitFile, unitFiles, unitOutput } from '../java';

const U = 'lessons/lesson-10-11-sinking-mistakes';

/** Before: one class with every job in the library, and a Book that only holds data. */
export const godClassDiagram: UmlDiagram = {
  classes: [
    {
      id: 'system',
      name: 'LibrarySystem',
      kind: 'class',
      x: 2,
      y: 2,
      fields: [
        { visibility: '-', name: 'books', type: 'Map<String, Book>', isFinal: true },
        { visibility: '-', name: 'dueDates', type: 'Map<String, LocalDate>', isFinal: true },
      ],
      methods: [
        { visibility: '+', name: 'addBook', params: 'isbn, title', returns: 'void' },
        { visibility: '+', name: 'searchByTitle', params: 'text', returns: 'List<Book>' },
        { visibility: '+', name: 'borrow', params: 'isbn, memberId, today', returns: 'void' },
        { visibility: '+', name: 'giveBack', params: 'isbn, today', returns: 'long' },
        { visibility: '+', name: 'overdueEmail', params: 'isbn, memberEmail', returns: 'String' },
      ],
    },
    {
      id: 'book',
      name: 'Book',
      kind: 'class',
      x: 56,
      y: 2,
      fields: [
        { visibility: '-', name: 'isbn', type: 'String' },
        { visibility: '-', name: 'title', type: 'String' },
        { visibility: '-', name: 'available', type: 'boolean' },
        { visibility: '-', name: 'borrowedBy', type: 'String' },
      ],
      methods: [
        { visibility: '+', name: 'getTitle', params: '', returns: 'String' },
        { visibility: '+', name: 'isAvailable', params: '', returns: 'boolean' },
        { visibility: '+', name: 'setAvailable', params: 'available: boolean', returns: 'void' },
        { visibility: '+', name: 'setBorrowedBy', params: 'borrowedBy: String', returns: 'void' },
      ],
    },
  ],
  relations: [{ id: 'system-books', from: 'system', to: 'book', kind: 'association', navigable: true, label: 'books', toMultiplicity: '*' }],
};

/** After: the same behavior split by reason to change. */
export const splitLibraryDiagram: UmlDiagram = {
  classes: [
    {
      id: 'loans',
      name: 'LoanService',
      kind: 'class',
      x: 34,
      y: 1,
      fields: [
        { visibility: '-', name: 'catalog', type: 'Catalog', isFinal: true },
        { visibility: '-', name: 'fines', type: 'FinePolicy', isFinal: true },
        { visibility: '-', name: 'notifier', type: 'Notifier', isFinal: true },
      ],
      methods: [
        { visibility: '+', name: 'borrow', params: 'isbn, memberId, today', returns: 'void' },
        { visibility: '+', name: 'giveBack', params: 'isbn, today', returns: 'long' },
      ],
    },
    {
      id: 'catalog',
      name: 'Catalog',
      kind: 'class',
      x: 2,
      y: 26,
      fields: [{ visibility: '-', name: 'books', type: 'Map<String, Book>', isFinal: true }],
      methods: [
        { visibility: '+', name: 'add', params: 'book: Book', returns: 'void' },
        { visibility: '+', name: 'find', params: 'isbn: String', returns: 'Optional<Book>' },
        { visibility: '+', name: 'searchByTitle', params: 'text', returns: 'List<Book>' },
      ],
    },
    {
      id: 'fines',
      name: 'FinePolicy',
      kind: 'interface',
      x: 44,
      y: 26,
      fields: [],
      methods: [{ visibility: '+', name: 'fineFor', params: 'daysLate: long', returns: 'long', isAbstract: true }],
    },
    {
      id: 'notifier',
      name: 'Notifier',
      kind: 'interface',
      x: 82,
      y: 26,
      fields: [],
      methods: [{ visibility: '+', name: 'send', params: 'to, message', returns: 'void', isAbstract: true }],
    },
    {
      id: 'rich-book',
      name: 'Book',
      kind: 'class',
      x: 2,
      y: 48,
      fields: [
        { visibility: '-', name: 'isbn', type: 'String', isFinal: true },
        { visibility: '-', name: 'title', type: 'String', isFinal: true },
        { visibility: '-', name: 'borrowedBy', type: 'String' },
      ],
      methods: [
        { visibility: '+', name: 'lendTo', params: 'memberId: String', returns: 'void' },
        { visibility: '+', name: 'giveBack', params: '', returns: 'void' },
        { visibility: '+', name: 'isAvailable', params: '', returns: 'boolean' },
      ],
    },
  ],
  relations: [
    { id: 'loans-catalog', from: 'loans', to: 'catalog', kind: 'association', navigable: true, label: 'catalog', toMultiplicity: '1' },
    { id: 'loans-fines', from: 'loans', to: 'fines', kind: 'association', navigable: true, label: 'fines', toMultiplicity: '1' },
    { id: 'loans-notifier', from: 'loans', to: 'notifier', kind: 'association', navigable: true, label: 'notifier', toMultiplicity: '1' },
    { id: 'catalog-books', from: 'catalog', to: 'rich-book', kind: 'association', navigable: true, label: 'books', toMultiplicity: '*' },
  ],
};

export const sinkingMistakesLesson: WorkedLesson = {
  id: 'sinking-mistakes',
  module: 'm10',
  order: 11,
  number: '10.11',
  format: 'worked',
  title: 'Mistakes that sink candidates',
  idea: 'The mistakes that sink design rounds are few and avoidable: in the design (god classes, anemic models or over-engineering, pattern stuffing, inheritance for reuse), in the code (ignoring invalid input, public mutable state) and in the process (no driver or tests, compiling only at the end, poor time management).',
  minutes: 14,
  prerequisites: ['code-smells', 'time-pressure', 'level-expectations'],
  outcomes: [
    'Recognize the design mistakes interviewers flag: god classes, anemic models, over-engineering, pattern stuffing and inheritance for reuse.',
    'Spot ignored invalid input and public mutable state in code, and fix each in a few lines.',
    'Avoid the process mistakes: no driver or tests, compiling only at the end, and running out of time.',
  ],
  analogy: {
    title: "The driving test's short list",
    body: "Driving examiners don't fail you for a slightly wide turn. They fail you for a short list of serious faults: running a red light, skipping the mirror check, mounting the curb. Knowing that list won't make you a great driver, but it keeps a good drive from ending early. Design rounds have a list like that, and every item on it is avoidable.",
  },
  workedExamples: [
    {
      title: 'Design mistakes you can see in the code',
      intro:
        'Three design mistakes show up in the code itself, often in the first ten minutes: a class that does everything, data classes with no behavior, and inheritance used only to borrow code. Each one makes the next requirement expensive, which is exactly what a later part tests.',
      blocks: [
        {
          kind: 'prose',
          md: 'A [[god-class|god class]] knows and does too much, so almost every change touches it. It usually comes with an [[anemic-model|anemic model]]: the other classes hold data with getters and setters, and the god class makes every decision for them. Here are both, in [library management](/problems/library-management), whose later parts add reservations, fine policies and notifications.',
        },
        { kind: 'uml', diagram: godClassDiagram, caption: 'One class with several reasons to change: the catalog, searching, lending, fines and emails. Book only holds data.', title: 'A god class and its anemic model' },
        {
          kind: 'code',
          files: unitFiles(`${U}/god-class`, { order: ['LibrarySystem.java', 'Book.java'] }),
          runnable: false,
          caption: '`LibrarySystem` and its anemic `Book`. You will review it line by line in Try it.',
        },
        {
          kind: 'prose',
          md: "Look at `borrow`: it asks `Book` for its state and then sets that state itself, so the lending rule lives far from the data it protects. Split the class by reason to change: the lending rule moves into `Book`, a `Catalog` owns adding and searching, fines become a `FinePolicy` (the strategy that Part 2's fine policies need), and emails go to a `Notifier` that Part 3 can grow into an observer. Each class then changes for one reason, and each later part lands in one place.",
        },
        {
          kind: 'uml',
          diagram: splitLibraryDiagram,
          caption: "The same behavior, split by reason to change. Part 2's fine policies and Part 3's notifications each touch one class.",
          title: 'The library split by responsibility',
        },
        {
          kind: 'prose',
          md: 'The third mistake is [[inheritance-for-reuse|inheritance for reuse]]: extending a class only to borrow its code. `TaskList` below, from [the task manager](/problems/task-manager), extends `ArrayList` to save writing a list, and checks every task in `add`. Run it and count how many bad tasks get in anyway.',
        },
        {
          kind: 'code',
          files: unitFiles(`${U}/inheritance-reuse`, { order: ['TaskList.java', 'Task.java', 'Main.java'] }),
          runnable: true,
          mainClass: 'taskmanager.Main',
          output: unitOutput(`${U}/inheritance-reuse`),
          caption: 'Every public `ArrayList` method came along with `extends`, and only one of them checks anything.',
        },
        {
          kind: 'prose',
          md: 'The fix is [[composition]]: `TaskList` keeps a private list and offers only the operations a task list needs, so every task goes through its checks. Inheritance still has its place, in a real is-a relationship whose subclass keeps every promise of its parent, as [composition over inheritance](/learn/m3/composition-over-inheritance) explains.',
        },
        {
          kind: 'code',
          files: unitFiles(`${U}/composition-fix`, { order: ['TaskList.java', 'Task.java', 'Main.java'] }),
          runnable: true,
          mainClass: 'taskmanager.Main',
          output: unitOutput(`${U}/composition-fix`),
          caption: 'The same checks with no back door: three bad tasks, three refusals.',
        },
      ],
    },
    {
      title: 'Over-engineering and pattern stuffing',
      intro:
        'The opposite failure is building too much. Over-engineering adds layers for requirements nobody stated, and pattern stuffing adds patterns to look skilled; both cost minutes and make the design harder to follow.',
      blocks: [
        {
          kind: 'prose',
          md: 'Here is Part 1 of [the vending machine](/problems/vending-machine): select, pay, dispense, return change. It needs one class and a map of prices. This version also has a Singleton, an Observer with no observers, and a factory for the only coin handler there is.',
        },
        {
          kind: 'code',
          files: unitFiles(`${U}/over-engineered`, {
            order: ['VendingMachine.java', 'CoinHandlerFactory.java', 'CoinHandler.java', 'StandardCoinHandler.java', 'VendingListener.java'],
          }),
          runnable: false,
          caption: 'Five files where one class and a set of accepted coins would do.',
        },
        {
          kind: 'table',
          columns: ['Pattern stuffed in', 'Why it hurts here', 'What would justify it'],
          rows: [
            [
              'Singleton',
              'A static instance is shared by every caller and every test, and callers cannot see the dependency.',
              'Almost never in a design round. Create one machine and pass it to whoever needs it.',
            ],
            ['Observer', 'A list of listeners that nothing registers with is more code to read and test, for nothing.', 'A requirement that something react to each sale, such as low-stock alerts.'],
            [
              'Factory and an interface for coins',
              'Two extra files, so that the only coin handler can be picked by name.',
              "Part 3's several payment methods: a real variation point, better served by a payment strategy.",
            ],
          ],
          caption: "The vending machine's extra patterns, and the requirement that would justify each one.",
        },
        {
          kind: 'callout',
          tone: 'mistake',
          md: 'Announcing patterns before problems: "I\'ll use a Factory and a Singleton, since good designs have them." Interviewers listen for the force behind each pattern, as [lesson 10.9](/learn/m10/explaining-choices) shows, and a pattern without one reads as [[pattern-itis]].',
        },
        {
          kind: 'prose',
          md: 'The cure is the right-sized design from [lesson 10.7](/learn/m10/new-requirements): an interface where the requirements name a second version, and plain code everywhere else, kept in one place so it stays cheap to change. When Part 3 of the vending machine asks for several payment methods, that is the moment for a payment strategy.',
        },
      ],
    },
    {
      title: 'Code habits and process habits',
      intro: 'The last five mistakes are habits rather than designs. Two show in the code within seconds, and three show in how the round goes.',
      blocks: [
        {
          kind: 'table',
          columns: ['Mistake', 'What the interviewer sees', 'The fix'],
          rows: [
            [
              'Ignoring invalid input',
              '[Splitwise](/problems/splitwise) accepts percentages that add up to 150, and a misspelled name quietly becomes a new user.',
              '[[guard-clause|Guard clauses]] at the top of each public method, with a clear exception for each broken rule.',
            ],
            [
              'Public mutable state',
              'The [elevator](/problems/elevator-system) has a public `currentFloor` that any caller can set to 99.',
              'Private fields that change only through methods that check the rules, and copies instead of internal lists.',
            ],
          ],
          caption: 'Two code mistakes and their fixes, each a few lines long. Try it reviews both files.',
        },
        {
          kind: 'prose',
          md: 'The process mistakes sink designs that would otherwise pass. No [[driver]] and no tests means nothing shows the design working. Compiling only at the end turns the last ten minutes into a hunt through twenty errors, and poor time management leaves the core flow unfinished while the extras look polished.',
        },
        {
          kind: 'table',
          columns: ['Minutes', 'A round that sinks', 'A round that holds'],
          rows: [
            ['0–5', 'Starts typing classes straight away.', 'Asks about scope and lists the main entities.'],
            ['5–15', 'Draws a large diagram with six patterns.', 'Sketches the classes, then writes a skeleton that compiles.'],
            ['15–30', 'Writes every class before compiling once.', 'Codes the core flow, compiling every few minutes, with a small driver.'],
            ['30–40', 'First compile: twenty errors.', 'Runs the driver, adds a test for an edge case, then the next part.'],
            ['40–45', 'Out of time, and nothing runs.', 'Says what runs, what comes next, and one trade-off to revisit.'],
          ],
          caption: 'The same 45-minute round, two ways.',
        },
        {
          kind: 'callout',
          tone: 'interview',
          md: 'Short of time? Say so and choose: "I have eight minutes, so I\'ll make unpark work and describe fees in words." A working core with a stated plan beats a half-built everything, as [lesson 10.6](/learn/m10/time-pressure) shows, and a small driver from [lesson 8.7](/learn/m8/testing-demoing) proves it runs.',
        },
      ],
    },
  ],
  tryIt:
    'Five code reviews of real files from this lesson, one mistake each. Click every line that shows the mistake, then check your answer: every line has its own explanation, so read the ones you missed.',
  tryItBlocks: [
    {
      kind: 'quickCheck',
      question: {
        kind: 'spotLines',
        id: 'snk-r1',
        prompt: '`LibrarySystem` was meant to lend and return books. Click the four lines that give it a different job, and so a different reason to change.',
        file: unitFile(`${U}/god-class`, 'LibrarySystem.java'),
        answerLines: [15, 22, 46, 49],
        why: {
          15: "Adding books is the catalog's job. A change to how books are stored or imported would edit the lending class.",
          22: 'Searching is another job: new search rules, such as by author, would edit this class too.',
          46: "The fine rule, 25 cents a day, is hard-coded inside returning. Part 2's fine policies belong in a `FinePolicy` of their own.",
          49: 'Writing emails is a notification job. A change of wording, or a switch to text messages, should not touch lending.',
        },
      },
    },
    {
      kind: 'quickCheck',
      question: {
        kind: 'spotLines',
        id: 'snk-r2',
        prompt: '`TaskList` extends `ArrayList` and checks every task in `add(Task)`. Click the three lines in this driver that get a bad task past those checks.',
        file: unitFile(`${U}/inheritance-reuse`, 'Main.java'),
        answerLines: [11, 12, 13],
        why: {
          11: '`add(int, Task)` is a different method from `add(Task)`, and `TaskList` never overrode it, so the blank title goes straight in.',
          12: '`ArrayList.addAll` copies the elements in directly without calling `add`, so the duplicate ID is never checked.',
          13: '`set` replaces an element with no check at all, here with an empty title.',
        },
      },
    },
    {
      kind: 'quickCheck',
      question: {
        kind: 'spotLines',
        id: 'snk-r3',
        prompt: "Click the four lines that let callers change this elevator's state without going through its rules.",
        file: unitFile(`${U}/public-state`, 'Elevator.java'),
        answerLines: [8, 9, 10, 28],
        why: {
          8: 'A public field: any caller can set `currentFloor` to 99 and skip the floor check in `request`.',
          9: 'Anyone can set the direction to UP while the car sits idle with no stops, so the movement rules never run.',
          10: '`final` stops the field from pointing at another list, not the list from changing: callers can add floor 99 to `stops` directly.',
          28: 'The getter hands out the internal list itself. Return `List.copyOf(stops)` so callers can read it but not change it.',
        },
      },
    },
    {
      kind: 'quickCheck',
      question: {
        kind: 'spotLines',
        id: 'snk-r4',
        prompt: '`addPercentExpense` trusts whatever it is given. Click the four lines where bad input slips through without an error.',
        file: unitFile(`${U}/invalid-input`, 'ExpenseService.java'),
        answerLines: [17, 20, 21, 22],
        why: {
          17: 'An expense with no shares is silently dropped, and the caller thinks it was recorded. Throw an `IllegalArgumentException` instead.',
          20: 'Nothing checks that the amount is positive or that the percentages add up to 100, so money appears or vanishes. Integer division can also drop cents.',
          21: 'A misspelled or unknown name in the shares becomes a new user with a debt, instead of an error.',
          22: 'An unknown payer is created too, and is owed money that nobody can collect.',
        },
      },
    },
    {
      kind: 'quickCheck',
      question: {
        kind: 'spotLines',
        id: 'snk-r5',
        prompt: 'Part 1 needs only select, pay, dispense and return change. Click every line that declares part of a pattern Part 1 has no use for.',
        file: unitFile(`${U}/over-engineered`, 'VendingMachine.java'),
        answerLines: [10, 13, 14, 17, 20],
        why: {
          10: "The Singleton's static instance: one machine shared by every caller and every test, so state leaks from one test into the next.",
          13: 'An Observer with no observers. Nothing registers a listener in Part 1, so this list is code to read for no benefit.',
          14: 'A factory and an interface for the only coin handler there is. One class, or a set of accepted coins, would do.',
          17: 'The private constructor is part of the Singleton too: not even a test can make a fresh machine.',
          20: 'The global access point. It hides the dependency from callers, and its lazy check is not even thread-safe.',
        },
      },
    },
  ],
  visualizerIds: [],
  interview: {
    whenToMention:
      'Use the list as a self-check at three moments: after the class diagram (god classes, inheritance, patterns), after the first working code (validation, public state, a driver), and with ten minutes left (time, tests, and what to say about the rest).',
    sayItLikeThis: [
      'This class is starting to do everything, so let me split out the fine rules before it grows.',
      "`TaskList` doesn't extend anything. It keeps a private list, so every task goes through `add`.",
      "Let me validate the input first: a negative amount, or percentages that don't add up to 100, should fail fast.",
      "I'll compile now and run the driver before I add anything else.",
    ],
    followUps: [
      {
        q: 'Why not just extend ArrayList?',
        a: 'Because every public `ArrayList` method comes along, including ones that skip my checks, such as `add(int, E)` and `addAll`. Holding a private list means callers get only the operations I chose, each with its validation.',
      },
      {
        q: 'Isn\'t a Singleton fine here, since there is only one machine?',
        a: 'One instance does not need a Singleton: I can create one machine and pass it to whoever needs it. A static instance would leak state between tests and hide the dependency.',
      },
      {
        q: 'What would you do if you had to stop now?',
        a: 'Make sure what exists compiles and runs, then say what works, what is next and what I would test. A small working core with a clear plan beats a large design that never ran.',
      },
    ],
    redFlags: [
      'One class that holds every rule in the problem.',
      'Public fields, or getters that hand out internal lists.',
      'Patterns named without a reason, or a Singleton by reflex.',
      'Never compiling until the last ten minutes.',
      'No driver and no tests, so nothing shows the design working.',
    ],
  },
  mistakes: [
    'Splitting a god class into classes named after verbs, such as `BookBorrower` and `FineCalculatorHelper`. Split by reason to change, and name classes after what they are.',
    'Swinging from one god class to a dozen tiny ones. The goal is one reason to change per class, not the most classes.',
    'Validating in the driver instead of the domain. Checks belong in the class that owns the rule, so every caller gets them.',
    'Treating this list as a speech. Show the habits in your code; the interviewer will notice them without being told.',
  ],
  quiz: [
    {
      kind: 'predictOutput',
      id: 'snk-q1',
      prompt: 'Inheritance for reuse, in miniature: `CountingSet` extends `HashSet` to count every tag ever added. What does this print?',
      snippetId: 'sinking-mistakes-counting-set',
      distractors: ['3\n3', '6\n6', '3\n6'],
      distractorWhy: [
        '`HashSet` inherits `addAll` from `AbstractCollection`, which calls `add` once per tag, so the override counts every tag a second time.',
        'The set still holds only three distinct tags. The counter doubled, not the contents.',
        'The counter is the number that doubles, and `size()` reports the three tags actually stored.',
      ],
      why: '`addAll` adds 3 to the counter, then `super.addAll` calls the overridden `add` three times, adding 3 more. The subclass depended on how its parent works inside, which is the hidden cost of inheritance for reuse.',
    },
    {
      kind: 'single',
      id: 'snk-q2',
      prompt: 'Twenty minutes into a 45-minute round, nothing has compiled yet. What should you do?',
      options: [
        {
          text: 'Stop adding features, get the smallest version compiling and running with a driver, then go on in small steps',
          correct: true,
          why: 'Every later minute is safer once something runs, and compiling now finds the errors while there are few of them.',
        },
        {
          text: 'Keep going and compile everything at the end',
          correct: false,
          why: 'That is the mistake itself: errors pile up, and the last minutes go to fixing them instead of showing the design.',
        },
        { text: 'Start again with a simpler design', correct: false, why: 'Restarting throws away twenty minutes. Make what you have compile first, then trim it.' },
        {
          text: 'Ask the interviewer for more time',
          correct: false,
          why: 'The round has a fixed length, so plan inside it. Getting a core running is the move that helps most.',
        },
      ],
    },
    {
      kind: 'multi',
      id: 'snk-q3',
      prompt: 'Which of these are signs of a god class? Select all that apply.',
      options: [
        { text: 'It holds the rules for lending, fines and notifications', correct: true, why: 'Several unrelated rules mean several reasons to change in one class.' },
        { text: 'Almost every new requirement edits it', correct: true, why: 'That is the price a god class charges: every part of the round lands in the same file.' },
        { text: 'Its name is a vague whole, such as `LibrarySystem` or `Manager`', correct: true, why: 'A name with no specific job leaves room for every job to move in.' },
        { text: 'It has a private constructor', correct: false, why: 'A private constructor says how objects are made, not how much the class does.' },
        { text: 'It implements an interface', correct: false, why: 'Implementing an interface says nothing about size; small, focused classes often do.' },
      ],
    },
    {
      kind: 'single',
      id: 'snk-q4',
      prompt: '`Book` has only getters and setters, and `LibrarySystem` decides when a book can be lent. What is this, and what is the fix?',
      options: [
        {
          text: 'An anemic model; move the rule into `Book`, such as a `lendTo(memberId)` method that refuses a book already on loan',
          correct: true,
          why: 'The rule then sits with the data it protects, and every caller gets it for free.',
        },
        { text: 'A rich model; it needs no change', correct: false, why: 'A rich model holds its own rules. This `Book` holds none, which is the opposite.' },
        { text: 'A god class; split `Book` into smaller classes', correct: false, why: '`Book` is too thin, not too big. The god class here is `LibrarySystem`.' },
        { text: 'Inheritance for reuse; make `Book` extend `LibrarySystem`', correct: false, why: 'Nothing here inherits, and making a book a kind of library would be a new mistake.' },
      ],
    },
    {
      kind: 'single',
      id: 'snk-q5',
      prompt: 'Which is the best fix for a `ParkingLot` that extends `ArrayList<Spot>`?',
      options: [
        {
          text: 'Keep a private list of spots, and offer only the operations the lot needs',
          correct: true,
          why: 'Composition hands callers exactly the methods you choose, each with its checks.',
        },
        {
          text: 'Override every `ArrayList` method to add the checks',
          correct: false,
          why: 'There are dozens, and a newer Java version can add more that skip your checks, as Java 21 did with `addFirst`.',
        },
        { text: 'Document which inherited methods callers must not use', correct: false, why: 'Documentation does not stop a call. The design should make the wrong call impossible.' },
        { text: 'Make the class `final`', correct: false, why: '`final` stops others extending `ParkingLot`; it does nothing about the methods `ParkingLot` itself inherited.' },
      ],
    },
  ],
  takeaways: [
    'Design mistakes show in the code: god classes with anemic models, over-engineering and pattern stuffing, and inheritance used only to borrow code.',
    'Code mistakes are cheap to avoid: guard clauses for invalid input, private fields, and copies instead of internal lists.',
    'Process mistakes sink working designs: keep a driver and tests, compile every few minutes, and keep a working core ahead of the clock.',
  ],
  deeper: [
    {
      title: 'self-use and the fragile base class',
      blocks: [
        {
          kind: 'prose',
          md: "The quiz's `CountingSet` counts six tags for three because `HashSet` inherits `addAll` from `AbstractCollection`, which calls `add` once per element. The subclass depended on its parent's inner workings, the [[fragile-base-class|fragile base class problem]], which is why *Effective Java* advises favoring composition over inheritance. New parent methods are a risk too: Java 21 added `addFirst` and `addLast` to every `List`, and they would slip past the old `TaskList`'s checks as well.",
        },
      ],
    },
    {
      title: 'when inheritance is the right call',
      blocks: [
        {
          kind: 'prose',
          md: "Inheritance fits a true is-a relationship where the subclass keeps every promise its parent makes: the Liskov Substitution Principle from [lesson 3.3](/learn/m3/lsp). `TaskList` could not keep `ArrayList`'s promise that `set` and `add(int, E)` accept any element, so it was never really an `ArrayList`. When you must extend a library class, as with `LinkedHashMap` for a small cache, override only what its documentation invites and say why.",
        },
      ],
    },
    {
      title: 'thread safety',
      blocks: [
        {
          kind: 'prose',
          md: 'The composed `TaskList` is safe for one thread. If several threads shared it, the duplicate check and the add would form a [[check-then-act]], so both methods would need one lock; [lesson 10.8](/learn/m10/concurrency-questions) shows how to say that in a round.',
        },
      ],
    },
    {
      title: 'records, and their classic form',
      blocks: [
        {
          kind: 'prose',
          md: '`Task` is a [[record]], which needs Java 16 or later. On older Java it would be a final class with two private final fields, a constructor, accessors, and `equals` and `hashCode`.',
        },
      ],
    },
  ],
  flashcards: [
    { front: 'What is a god class?', back: 'A class that knows and does too much, so almost every change touches it. Split it by reason to change.' },
    { front: 'What is an anemic model?', back: 'Domain classes with only data, getters and setters, while another class makes every decision for them.' },
    { front: 'Why is extending ArrayList for reuse a mistake?', back: 'Every public ArrayList method comes along, including add(int, E), addAll and set, which skip your checks.' },
    { front: 'What is pattern stuffing?', back: 'Adding patterns to look skilled rather than to solve a problem the requirements create, such as a Singleton by reflex.' },
    { front: 'Why is a public final List still public mutable state?', back: 'final stops the field from pointing at another list, but callers can still add to and remove from the list itself.' },
    { front: 'How do you handle invalid input in a design round?', back: 'Guard clauses at the top of each public method, with a clear exception for each broken rule, never a silent return.' },
    { front: 'Which process mistakes sink working designs?', back: 'No driver or tests, compiling only at the end, and running out of time before the core flow works.' },
  ],
  glossaryTerms: ['god-class', 'anemic-model', 'inheritance-for-reuse', 'composition', 'pattern-itis', 'guard-clause', 'driver', 'fragile-base-class', 'check-then-act', 'record'],
  related: ['code-smells', 'responsibilities', 'composition-over-inheritance', 'encapsulation', 'error-handling', 'time-pressure', 'testing-demoing', 'level-expectations'],
};

export default sinkingMistakesLesson;
