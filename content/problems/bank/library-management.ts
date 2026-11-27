import type { Problem, SequenceSpec, UmlDiagram } from '../../types';
import { unitFiles } from '../../java';
import { demoOutput, pickFiles, problemPart } from '../helpers';

const EXT = 'problems/library-management';

/** The library's classes, one stage per part. Members a later part adds carry `since`. */
const diagram: UmlDiagram = {
  classes: [
    {
      id: 'library',
      name: 'Library',
      kind: 'class',
      x: 46,
      y: 2,
      fields: [
        { visibility: '-', name: 'books', type: 'BookRepository', isFinal: true },
        { visibility: '-', name: 'members', type: 'MemberRepository', isFinal: true },
        { visibility: '-', name: 'fines', type: 'FinePolicy', isFinal: true, since: 1 },
        { visibility: '-', name: 'clock', type: 'Clock', isFinal: true },
        { visibility: '-', name: 'loanByBookId', type: 'Map<String, Loan>', isFinal: true },
        { visibility: '-', name: 'waitingByBookId', type: 'Map<String, Deque<String>>', isFinal: true, since: 1 },
        { visibility: '-', name: 'holdByBookId', type: 'Map<String, String>', isFinal: true, since: 1 },
        { visibility: '-', name: 'listeners', type: 'List<BookReadyListener>', isFinal: true, since: 2 },
      ],
      methods: [
        { visibility: '+', name: 'borrow', params: 'memberId, bookId', returns: 'Loan' },
        { visibility: '+', name: 'giveBack', params: 'bookId', returns: 'ReturnReceipt' },
        { visibility: '+', name: 'search', params: 'specification', returns: 'List<Book>' },
        { visibility: '+', name: 'reserve', params: 'memberId, bookId', returns: 'void', since: 1 },
        { visibility: '+', name: 'heldFor', params: 'bookId', returns: 'Optional<String>', since: 1 },
        { visibility: '+', name: 'subscribe', params: 'listener', returns: 'void', since: 2 },
        { visibility: '+', name: 'cancelReservation', params: 'memberId, bookId', returns: 'void', since: 2 },
      ],
    },
    {
      id: 'spec',
      name: 'Specification',
      kind: 'interface',
      typeParams: 'T',
      x: 2,
      y: 2,
      fields: [],
      methods: [
        { visibility: '+', name: 'isSatisfiedBy', params: 'item', returns: 'boolean', isAbstract: true },
        { visibility: '+', name: 'and', params: 'other', returns: 'Specification<T>' },
      ],
    },
    {
      id: 'title',
      name: 'TitleContains',
      kind: 'class',
      x: 2,
      y: 24,
      fields: [{ visibility: '-', name: 'words', type: 'String', isFinal: true }],
      methods: [{ visibility: '+', name: 'isSatisfiedBy', params: 'book', returns: 'boolean' }],
    },
    {
      id: 'repo',
      name: 'BookRepository',
      kind: 'interface',
      x: 102,
      y: 2,
      fields: [],
      methods: [
        { visibility: '+', name: 'save', params: 'book', returns: 'void', isAbstract: true },
        { visibility: '+', name: 'findById', params: 'id', returns: 'Optional<Book>', isAbstract: true },
        { visibility: '+', name: 'findAll', params: '', returns: 'List<Book>', isAbstract: true },
      ],
    },
    {
      id: 'book',
      name: 'Book',
      kind: 'record',
      x: 142,
      y: 2,
      fields: [
        { visibility: '-', name: 'id', type: 'String', isFinal: true },
        { visibility: '-', name: 'title', type: 'String', isFinal: true },
        { visibility: '-', name: 'author', type: 'String', isFinal: true },
      ],
      methods: [],
    },
    {
      id: 'loan',
      name: 'Loan',
      kind: 'record',
      x: 46,
      y: 56,
      fields: [
        { visibility: '-', name: 'bookId', type: 'String', isFinal: true },
        { visibility: '-', name: 'memberId', type: 'String', isFinal: true },
        { visibility: '-', name: 'borrowedOn', type: 'LocalDate', isFinal: true },
        { visibility: '-', name: 'dueOn', type: 'LocalDate', isFinal: true },
      ],
      methods: [],
    },
    {
      id: 'fine',
      name: 'FinePolicy',
      kind: 'interface',
      x: 2,
      y: 38,
      fields: [],
      methods: [{ visibility: '+', name: 'fineCents', params: 'loan, returnedOn', returns: 'long', isAbstract: true }],
    },
    {
      id: 'perday',
      name: 'PerDayFine',
      kind: 'class',
      x: 2,
      y: 56,
      fields: [{ visibility: '-', name: 'centsPerDay', type: 'long', isFinal: true }],
      methods: [{ visibility: '+', name: 'fineCents', params: 'loan, returnedOn', returns: 'long' }],
    },
    {
      id: 'listener',
      name: 'BookReadyListener',
      kind: 'interface',
      x: 102,
      y: 36,
      fields: [],
      methods: [{ visibility: '+', name: 'bookReady', params: 'member, book', returns: 'void', isAbstract: true }],
    },
    {
      id: 'board',
      name: 'NoticeBoard',
      kind: 'class',
      x: 102,
      y: 56,
      fields: [{ visibility: '-', name: 'notices', type: 'List<String>', isFinal: true }],
      methods: [{ visibility: '+', name: 'bookReady', params: 'member, book', returns: 'void' }],
    },
  ],
  relations: [
    { id: 'r-search', from: 'library', to: 'spec', kind: 'dependency', label: 'search' },
    { id: 'r-title', from: 'title', to: 'spec', kind: 'realization' },
    { id: 'r-books', from: 'library', to: 'repo', kind: 'association', navigable: true, label: 'books', toMultiplicity: '1', field: 'books' },
    { id: 'r-stores', from: 'repo', to: 'book', kind: 'dependency', label: 'stores' },
    { id: 'r-loans', from: 'library', to: 'loan', kind: 'association', navigable: true, label: 'loanByBookId', toMultiplicity: '0..*', field: 'loanByBookId' },
    {
      id: 'r-fines',
      from: 'library',
      to: 'fine',
      kind: 'association',
      navigable: true,
      label: 'fines',
      toMultiplicity: '1',
      field: 'fines',
    },
    { id: 'r-perday', from: 'perday', to: 'fine', kind: 'realization' },
    {
      id: 'r-listeners',
      from: 'library',
      to: 'listener',
      kind: 'association',
      navigable: true,
      label: 'listeners',
      toMultiplicity: '0..*',
      field: 'listeners',
    },
    { id: 'r-board', from: 'board', to: 'listener', kind: 'realization' },
  ],
  stages: [
    {
      caption: 'Part 1: Library lends and takes back books, the repositories keep books and members, and searches are Specification objects.',
      add: ['library', 'spec', 'title', 'repo', 'book', 'loan', 'r-search', 'r-title', 'r-books', 'r-stores', 'r-loans'],
      focus: ['library', 'spec'],
    },
    {
      caption: 'Part 2: fines move behind FinePolicy (CappedFine wraps any other policy), and each book gets a line and a hold.',
      add: ['fine', 'perday', 'r-fines', 'r-perday'],
      focus: ['fine'],
    },
    {
      caption: 'Part 3: Library tells every BookReadyListener when a book is held for its next reader. NoticeBoard is one listener.',
      add: ['listener', 'board', 'r-listeners', 'r-board'],
      focus: ['listener'],
    },
  ],
};

/** Ana's late return, as the final solution runs it in the demo. */
const giveBackSequence: SequenceSpec = {
  participants: [
    { id: 'desk', label: 'front desk', kind: 'actor' },
    { id: 'library', label: 'library: Library' },
    { id: 'board', label: 'board: NoticeBoard' },
    { id: 'capped', label: 'fines: CappedFine' },
    { id: 'perday', label: 'perDay: PerDayFine' },
  ],
  messages: [
    {
      from: 'desk',
      to: 'library',
      label: 'giveBack("B1")',
      kind: 'sync',
      caption: "Ana's copy of Effective Java comes back on April 25, 40 days late. Bo and Cy are waiting for it, in that order.",
    },
    {
      from: 'library',
      to: 'board',
      label: 'bookReady(Bo, Effective Java)',
      kind: 'sync',
      caption: 'The library closes the loan and holds B1 for Bo, the first in line, so nobody else can borrow it. Only then does it tell each listener; the notice board is one of them.',
    },
    { from: 'board', to: 'library', label: '', kind: 'return', caption: 'The board pins the notice and returns. The library never knew what the listener would do.' },
    {
      from: 'library',
      to: 'capped',
      label: 'fineCents(loan, Apr 25)',
      kind: 'sync',
      caption: 'Next the library prices the delay with the policy it was given. It never names PerDayFine or CappedFine.',
    },
    { from: 'capped', to: 'perday', label: 'fineCents(loan, Apr 25)', kind: 'sync', caption: 'CappedFine asks the policy it wraps first.' },
    { from: 'perday', to: 'capped', label: '1000', kind: 'return', caption: '40 days late at 25 cents a day is 1,000 cents.' },
    { from: 'capped', to: 'library', label: '500', kind: 'return', caption: 'The cap is 500 cents, so CappedFine answers 500.' },
    { from: 'library', to: 'desk', label: 'receipt, fine 500', kind: 'return', caption: 'The receipt carries the loan, the return day and the fine.' },
  ],
};

const parts = [
  problemPart('library-management', 1, diagram, {
    requirement: 'Part 1: add books and members, lend and take back books, and search the catalog.',
    brief: `Build \`Library\` in \`librarymanagement.service\`. The model records, the repository interfaces with their in-memory versions, \`Specification\`, the three exceptions and \`ManualClock\` are given; the tests call:

- \`new Library(BookRepository books, MemberRepository members, Clock clock)\`.
- \`void addBook(Book book)\` and \`void addMember(Member member)\`, each throwing \`IllegalArgumentException\` for an id that is already taken.
- \`Loan borrow(String memberId, String bookId)\` lends the book for 14 days from today. Throw \`MemberNotFoundException\` or \`BookNotFoundException\` for an unknown id, and \`BookUnavailableException\` when the book is out.
- \`ReturnReceipt giveBack(String bookId)\` closes the loan and charges 25 cents for each day after the due date. Returning a book that is not on loan throws \`IllegalStateException\`.
- \`boolean isAvailable(String bookId)\`, and \`List<Book> search(Specification<Book> specification)\`, which returns every matching book sorted by title, then by id.

Also write two specifications in \`librarymanagement.search\`: \`TitleContains(words)\` matches titles that contain the words, ignoring case, and \`WrittenBy(author)\` matches the whole author name, ignoring case. Both refuse a blank argument with \`IllegalArgumentException\`. A design check makes sure \`Library\` names only the repository interfaces.`,
    hints: [
      'A map from book id to its active loan answers both "is it out?" and "whose is it?" in one lookup, so `isAvailable` and `giveBack` stay short.',
      'Read today as `LocalDate.now(clock)`, never from the system clock, and count late days with `ChronoUnit.DAYS.between(dueOn, today)`, so the tests can move time.',
      'Search is a filter and a sort: `books.findAll().stream().filter(specification::isSatisfiedBy).sorted(...)`. `TitleContains` lower-cases both sides with `Locale.ROOT`.',
    ],
    solutionNotes:
      '`Library` keeps one map of active loans keyed by book id, and the repositories keep the books and members, so lending is one lookup and one put. Every check that can fail runs before anything changes. Search takes any `Specification`, so a new search is a new small class combined with `and`, never a new method for every mix of criteria.',
    openFirst: 'librarymanagement/service/Library.java',
  }),
  problemPart('library-management', 2, diagram, {
    requirement: 'Part 2: members can reserve a book that is out, and the library wants to be able to change its fine rules.',
    brief: `Fines are now a policy: the \`FinePolicy\` interface is given, and the constructor becomes \`Library(BookRepository books, MemberRepository members, FinePolicy fines, Clock clock)\`, replacing the part 1 one. \`giveBack\` charges whatever the policy says. Write two policies in \`librarymanagement.fine\`:

- \`PerDayFine(centsPerDay)\` charges the rate for each day after the due date, and nothing for an early or on-time return.
- \`CappedFine(policy, maxCents)\` asks the policy it wraps, then never charges more than \`maxCents\`.

Both refuse a negative number with \`IllegalArgumentException\`. Then add reservations:

- \`void reserve(String memberId, String bookId)\` puts the member at the back of the book's line. Refuse with \`IllegalStateException\` a book that is on the shelf, a member who already has the book or has it held for them, and a second reservation by the same member.
- When a book with a line comes back, it is held for the first member in line: \`Optional<String> heldFor(String bookId)\` names them, \`isAvailable\` is false, and \`borrow\` throws \`BookUnavailableException\` for anyone else. Borrowing clears the hold, and the rest of the line waits for the next return.

A design check makes sure \`Library\` names only the \`FinePolicy\` interface. The part 1 rules still hold.`,
    hints: [
      'Give each book its own line, a `Map<String, Deque<String>>` from book id to member ids, so first come is first served, and a second map from book id to the member it is held for.',
      '`isAvailable` now means "not on loan and not held". Reserving checks that it is false, which covers both a book that is out and one waiting at the desk for someone else.',
      '`CappedFine` holds another `FinePolicy` and returns `Math.min(maxCents, policy.fineCents(loan, returnedOn))`, so a cap works on any rule, including rules written later.',
    ],
    solutionNotes:
      'Pricing moved out of `Library` into `FinePolicy` classes that `Main` chooses, and `CappedFine` wraps any other policy instead of copying it. Reservations are a queue per book plus a hold per book, and `isAvailable` folds both into one answer, so `borrow` and `reserve` each check one rule.',
    openFirst: 'librarymanagement/service/Library.java',
  }),
  problemPart('library-management', 3, diagram, {
    requirement: 'Part 3: tell the next reader when a reserved book comes back, and let members cancel a reservation.',
    brief: `The \`BookReadyListener\` interface, and a \`NoticeBoard\` that implements it, are given. Add to \`Library\`:

- \`void subscribe(BookReadyListener listener)\`: every subscribed listener is told when a book is held for a member, through \`bookReady(member, book)\`. A \`null\` listener throws \`NullPointerException\`.
- When a returned book is held for the next member in line, tell every listener after the hold is set, so a listener that asks \`heldFor\` sees the new holder. A book nobody reserved tells nobody.
- \`void cancelReservation(String memberId, String bookId)\` takes the member out of the line. If the book was held for them, it is held for the next member in line instead, who is told, or it goes back on the shelf when the line is empty. With no reservation to cancel, throw \`IllegalStateException\`.

A design check makes sure \`Library\` names only the listener interface, never \`NoticeBoard\`. The part 2 rules still hold.`,
    hints: [
      'Keep a `List<BookReadyListener>`: the library is the subject, and anything that wants to hear about holds is an observer.',
      'Returning a book and cancelling a hold end the same way: hold the book for the next member in line and tell the listeners. Put that in one private method and call it from both.',
      'Set the hold first, then loop over `List.copyOf(listeners)`, so a listener that reads the library or subscribes during the call sees a finished change.',
    ],
    solutionNotes:
      '`Library` keeps a list of `BookReadyListener` objects and calls each one after the hold is set; it never knows whether a listener pins a notice, writes an email or logs. Returning a book and cancelling a hold share one private method, `holdForNextInLine`, so the line is served the same way in both cases.',
    openFirst: 'librarymanagement/service/Library.java',
  }),
];

const solution = parts[parts.length - 1]!.solution;

const problem: Problem = {
  id: 'library-management',
  number: 4,
  title: 'Library management',
  tier: 1,
  flagship: false,
  styles: ['OOD'],
  minutes: 45,
  prompt: 'Design a library system. Members borrow and return books, and some books are so popular that people wait for them.',
  askTheInterviewer: [
    {
      q: 'What can members do: borrow, return, reserve?',
      answer: 'Borrow a copy, return it, and reserve a copy that is out. They also search the catalog first.',
      importance: 'mustAsk',
      why: 'It fixes the use cases, and so the public methods of `Library`.',
    },
    {
      q: 'How long is a loan, and what happens when a book comes back late?',
      answer: 'Two weeks. Late returns pay a fine, 25 cents a day for now, and the library expects to change that rule.',
      importance: 'mustAsk',
      why: 'A rule that holds "for now" is a [[variation-point|variation point]]: a `FinePolicy` interface, with money in `long` cents and dates from an injected [[clock]].',
    },
    {
      q: 'When a reserved book comes back, who gets it?',
      answer: 'The first member in line. It waits at the desk for them, and they should be told.',
      importance: 'mustAsk',
      why: 'It fixes a line per book served in order, a hold that others cannot borrow, and the notification that part 3 builds with the [[observer-pattern|Observer pattern]].',
    },
    {
      q: 'Do we track individual copies, or just titles?',
      answer: 'Each copy has its own id. Two copies of the same title are two books.',
      importance: 'mustAsk',
      why: 'It decides the key for loans and reservations: a copy id, so lending one copy never blocks another.',
    },
    {
      q: 'How do members search?',
      answer: 'By words in the title and by author, sometimes both at once.',
      importance: 'useful',
      why: 'Criteria that combine call for small [[specification-pattern|specification]] objects joined with `and`, instead of a search method for every combination.',
    },
    {
      q: 'Can a member reserve a book that is on the shelf?',
      answer: 'No. They should just borrow it.',
      importance: 'useful',
      why: 'One rule, and one refused case, that keeps reservations for books that are out or held.',
    },
    {
      q: 'How should members be told that a reserved book is ready?',
      answer: 'A notice at the desk for now; email may come later.',
      importance: 'useful',
      why: 'Several ways to tell someone, with more to come, point to listeners that the library notifies without knowing what each one does.',
    },
    {
      q: 'Is there a limit to how big a fine can grow?',
      answer: 'Yes, never more than five dollars.',
      importance: 'useful',
      why: 'A second fine rule that wraps the first confirms that fines are a family of policies.',
    },
    {
      q: 'Do loans need to survive a restart?',
      answer: 'Not in this round. Keep everything in memory.',
      importance: 'useful',
      why: 'It keeps the round on the design: [[repository|repositories]] behind interfaces, with in-memory versions that a database could replace.',
    },
    {
      q: 'Can several librarians use the system at the same time?',
      answer: 'One desk for now.',
      importance: 'useful',
      why: 'One desk means one thread, so no locking yet. The concurrency notes say what changes with more desks.',
    },
    {
      q: 'What shelving system does the library use?',
      answer: 'That is for the librarians. The system only needs book ids.',
      importance: 'irrelevant',
      why: 'Shelf numbers and classification codes change nothing about lending, fines or reservations.',
    },
    {
      q: 'Should the catalog show book covers?',
      answer: 'Not your concern today.',
      importance: 'irrelevant',
      why: 'Pictures are presentation. No class depends on them.',
    },
  ],
  parts,
  walkthrough: {
    requirements: {
      functional: [
        'Add books and members, lend a book for 14 days, and take it back with a fine for each day late.',
        'Search the catalog by words in the title and by author, in any combination.',
        'Let members reserve a book that is out; when it comes back, hold it for the first member in line.',
        'Tell the next reader when a reserved book is held for them, and let members cancel a reservation.',
      ],
      nonFunctional: [
        'Extensible: new fine rules, new searches and new ways to notify members plug in without editing `Library`.',
        'Testable: dates come from an injected `Clock` and money is `long` cents, so tests repeat exactly.',
        'In-memory storage behind repository interfaces, so a database could take its place later.',
      ],
      outOfScope: [
        "Collecting fines: the receipt states the fine, and taking the money is another system's job.",
        'Real emails, and holds that expire; the extensions sketch both.',
        'Several branches, and catalog details such as shelves and covers.',
      ],
    },
    useCases: [
      'A member finds a book by title and author, then borrows the copy that is on the shelf.',
      'A member returns a book late and gets a receipt with the fine.',
      'A member reserves a book that is out and is told when it is waiting at the desk.',
      'A member who no longer wants a held book cancels, and the next reader is told.',
    ],
    api: [
      {
        signature: 'Loan borrow(String memberId, String bookId)',
        description: 'Lends the copy for 14 days if it is on the shelf or held for this member. Throws MemberNotFoundException, BookNotFoundException or BookUnavailableException.',
      },
      {
        signature: 'ReturnReceipt giveBack(String bookId)',
        description: 'Closes the loan, holds the copy for the next member in line and tells the listeners, then prices any delay with the fine policy.',
      },
      {
        signature: 'List<Book> search(Specification<Book> specification)',
        description: 'Every book the specification accepts, sorted by title, then by id.',
      },
      {
        signature: 'void reserve(String memberId, String bookId)',
        description: "Puts the member at the back of the copy's line. Throws IllegalStateException for a copy on the shelf, or a member who already has it, holds it or reserved it.",
      },
      {
        signature: 'void subscribe(BookReadyListener listener)',
        description: 'Adds a listener that hears bookReady(member, book) whenever a copy is held for its next reader.',
      },
      {
        signature: 'long fineCents(Loan loan, LocalDate returnedOn)',
        description: "FinePolicy's one method: the fine in cents for a return on that day.",
      },
    ],
    entities: [
      { name: 'Library', why: 'The front desk every use case goes through. It owns loans, lines and holds, and tells the listeners.' },
      { name: 'Book', why: 'One copy, with the title and author it shares with other copies.' },
      { name: 'Loan', why: 'Who has which copy, since when, and when it is due back.' },
      { name: 'BookRepository', why: 'Hides where books live, so storage can change without touching Library.' },
      { name: 'Specification', why: 'One search rule that combines with others through and, or and not.' },
      { name: 'TitleContains', why: 'A search rule: titles containing some words.' },
      { name: 'FinePolicy', why: 'The variation point for fines; PerDayFine and CappedFine are today\'s rules.' },
      { name: 'PerDayFine', why: 'Charges a fixed number of cents for each day late.' },
      { name: 'BookReadyListener', why: 'Anything that wants to hear when a reserved copy is ready.' },
      { name: 'NoticeBoard', why: 'One listener: pins a notice for the member.' },
    ],
    diagram,
    patternsUsed: [
      {
        pattern: 'Repository',
        why: '`BookRepository` and `MemberRepository` hide where books and members live. `Library` names only the interfaces, so the in-memory maps could become a database without editing it.',
      },
      {
        pattern: 'Specification',
        why: 'Searches are small objects such as `TitleContains` and `WrittenBy` that combine with `and`, `or` and `not`. A new search is a new class, never a new `Library` method for every mix of criteria.',
      },
      {
        pattern: 'Strategy',
        why: 'Fines change on their own schedule, so each rule is a `FinePolicy`: `PerDayFine` today, anything later. `Library` asks the policy it was given and never names one.',
      },
      {
        pattern: 'Observer',
        why: '`Library` is the subject and each `BookReadyListener` an observer: when a copy is held for its next reader, every listener hears about it. A notice board and an email writer can both listen, and neither edits `Library`.',
      },
      {
        pattern: 'Decorator',
        why: '`CappedFine` wraps another `FinePolicy` and limits its answer, so a cap works on any rule, including rules written later.',
      },
      {
        pattern: 'Dependency Injection',
        why: 'The repositories, the fine policy and the clock all arrive through the constructor, and `Main` is the [[composition-root|composition root]] that picks them.',
      },
    ],
    patternsNotUsed: [
      {
        pattern: 'Singleton',
        why: 'There is one library today, but every test needs a fresh one with its own clock, and a second branch would be one more `new`.',
      },
      {
        pattern: 'State',
        why: 'A copy is on the shelf, out or held, and two maps answer which. A class per state would be more code than three simple rules need; State would earn its place if each state had much more behavior.',
      },
    ],
    sequence: giveBackSequence,
    solution,
    solutionNotes: {
      'librarymanagement/service/Library.java:35': 'The fine rule arrives as an interface, so a new rule is a new class and Library never changes.',
      'librarymanagement/service/Library.java:38': 'One line per copy, and an ArrayDeque serves it first come, first served.',
      'librarymanagement/service/Library.java:39': 'The hold map says who a returned copy is waiting for, and isAvailable checks it as well as the loans.',
      'librarymanagement/service/Library.java:75': 'A held copy refuses everyone except its holder.',
      'librarymanagement/service/Library.java:93': "A return serves the line first: the next member's hold is set and the listeners are told.",
      'librarymanagement/service/Library.java:94': 'The fine comes from whatever policy Main injected; Library never names PerDayFine or CappedFine.',
      'librarymanagement/service/Library.java:142': 'Map.remove(key, value) removes the hold only if it belongs to this member, in one call.',
      'librarymanagement/service/Library.java:159': 'The hold is set before any listener runs, so a listener that asks heldFor sees the new holder.',
      'librarymanagement/service/Library.java:162': 'A copy of the listener list, so a listener that subscribes during the loop cannot break it.',
      'librarymanagement/fine/CappedFine.java:22': 'The cap wraps any policy, and CappedFine never knows which rule it limits.',
      'librarymanagement/search/Specification.java:12': 'and builds a new specification from two others, so searches combine without new classes.',
      'librarymanagement/search/TitleContains.java:21': "Both sides are lower-cased with Locale.ROOT, so a search never depends on the machine's language settings.",
    },
    demoOutput: demoOutput('library-management-p3'),
    concurrency: `**What would be shared.** Nothing in these three parts: one desk, one thread. With several desks, or members reserving online, the library's maps would be shared, and \`borrow\` is a [[check-then-act]]: two desks could both see a copy on the shelf and both lend it, or a return and a cancel could hand the same hold to two members.

**How you would guard it.** One private lock in \`Library\` around every public method, so each loan, return, reservation and cancel is one atomic step across the three maps. Call the listeners after releasing the lock, with a copy of what to tell them, so a slow email never holds up a desk.

**Why one lock.** A library handles a few loans a minute, and the three maps change together, so a lock per copy would need care whenever a return passes a hold to another member. Split the lock only if measurements show desks waiting.`,
    edgeCases: [
      'A copy returned on its due date costs nothing, and a fine counts every late day, across the end of a month.',
      'A held copy refuses every member but its holder, and borrowing it clears the hold.',
      'Reserving a copy on the shelf, a copy you already have, or the same copy twice throws IllegalStateException.',
      'Cancelling a held reservation passes the copy to the next member, or back to the shelf when nobody is waiting.',
      'A member who leaves the line is skipped when the copy comes back.',
      'Unknown member or book ids throw MemberNotFoundException or BookNotFoundException before anything changes.',
    ],
    testsExplained: [
      { test: 'reservations are served in the order they were made', proves: 'Each copy keeps a first-come, first-served line, and the next return serves the next member.' },
      { test: 'a held book cannot be borrowed by anyone else', proves: 'The hold is a rule, not a note: borrow refuses everyone but the holder.' },
      {
        test: 'listeners are told after the hold is set, so they can see who it is for',
        proves: 'The library finishes its change before notifying, so observers never see a half-done state.',
      },
      {
        test: 'cancelling a held reservation passes the book to the next reader and tells them',
        proves: 'Returning and cancelling share one way of serving the line, notification included.',
      },
      {
        test: 'a fine counts every late day, across the end of a month',
        proves: "Late days are counted with ChronoUnit.DAYS, not with a Period's day field, which starts again each month.",
      },
      {
        test: 'Library depends only on the FinePolicy interface, never on a concrete fine rule',
        proves: 'An ArchUnit rule shows that new fine rules plug in without editing Library.',
      },
      { test: 'specifications combine with and', proves: 'Searches compose: two small rules make a third without a new method.' },
      { test: 'a capped fine never charges more than its cap', proves: 'CappedFine wraps PerDayFine and stops at the cap.' },
    ],
    extensions: [
      {
        whatIf: 'What if a hold lasts only three days, then passes to the next reader?',
        change:
          'Each hold now records its last day, in a small private `Hold` record. A daily job calls `expireHolds()`, which passes every hold past its last day to the next member in line, telling the listeners as before, or puts the copy back on the shelf. The clock is already injected, so a test moves to the fourth day in one call.',
        before: pickFiles(solution, ['librarymanagement/service/Library.java']),
        after: unitFiles(`${EXT}/ext-hold-expiry`, { only: ['Library.java'] }),
      },
      {
        whatIf: 'What if members also want an email when a reserved book is ready?',
        change:
          'Write `EmailNotifier`, another `BookReadyListener`, which writes an email to each member with an address on file, and subscribe it in `Main` next to the notice board. `Library` does not change at all: the Observer pattern lets any number of listeners hear the same news.',
        before: pickFiles(solution, ['librarymanagement/Main.java']),
        after: unitFiles(`${EXT}/ext-email-notice`, { only: ['EmailNotifier.java', 'Main.java'] }),
      },
    ],
    complexity: [
      { operation: 'borrow or giveBack', time: "O(1) on average: hash map lookups, plus one poll from the copy's line", space: 'O(1)' },
      { operation: "reserve, with R members already in the copy's line", time: 'O(R), to refuse a second reservation by the same member', space: 'O(R) per copy for its line' },
      { operation: 'search, over B books', time: 'O(B log B): one filter, then a sort of the matches', space: 'O(B) for the results' },
      { operation: 'telling L listeners about a hold', time: 'O(L)', space: 'O(L) for the copy of the list' },
    ],
    mistakes: [
      'A `searchByTitle`, `searchByAuthor` and `searchByTitleAndAuthor` method for every combination. Specifications combine instead.',
      'An if/else inside `giveBack` for every new fine rule. Put each rule in its own `FinePolicy`.',
      'Telling listeners before the hold is set, so a listener that checks `heldFor` sees the old state.',
      'Letting anyone borrow a returned copy that was reserved, because "available" only checked the loans.',
      'Counting late days with `Period.getDays()`, which forgets whole months.',
      '`Library` naming `NoticeBoard` or an email class directly, so every new way to notify edits it.',
    ],
    levelSignals: [
      {
        level: 'entry',
        signals: [
          'Loans, returns, fines and search work, with named exceptions for unknown ids and a copy that is out.',
          'Dates come from an injected clock, and money is kept in cents.',
        ],
      },
      {
        level: 'mid',
        signals: [
          'Fine rules behind `FinePolicy`, searches as specifications and repositories behind interfaces, each injected.',
          'Reservations as a line per copy with a hold, and listeners told after the state changes.',
        ],
      },
      {
        level: 'senior',
        signals: [
          'Explains why returns and cancellations share one way of serving the line, and why listeners run after the change and outside any lock.',
          'Discusses expiring holds, several desks and one lock around the three maps, and when to split it.',
        ],
      },
    ],
  },
  followUps: [
    {
      q: 'Two desks lend the last copy of a book at the same moment. What happens?',
      a: 'Today one desk runs at a time, so it cannot happen. With several desks, borrow is a check-then-act on the loans and holds, so wrap every public method in one private lock and call the listeners after releasing it. The second desk then sees the copy out and gets BookUnavailableException.',
    },
    {
      q: 'How would you add a new fine rule, such as half price for students?',
      a: 'Write a FinePolicy that knows each member type, perhaps wrapping PerDayFine, and pass it in from Main. Library does not change, and CappedFine can still wrap the new rule.',
    },
    {
      q: 'How would you send emails as well as notices?',
      a: 'Write an EmailNotifier that implements BookReadyListener and subscribe it. The library tells every listener and never knows what each one does with the news.',
    },
    {
      q: 'What if holds should expire after three days?',
      a: 'Record the last day with each hold and run a daily expireHolds that passes expired holds to the next reader, or back to the shelf. The injected clock makes it easy to test.',
    },
    {
      q: 'Why repositories instead of maps inside Library?',
      a: 'So Library owns the lending rules and nothing else, and storage can change behind the interfaces. Tests and the demo use the in-memory versions; production could use a database.',
    },
    {
      q: 'How would search cope with a million books?',
      a: 'A scan costs O(B) per search. Keep indexes from title words and from authors to book ids, and let a specification say whether it can use one; the Specification interface stays the same.',
    },
  ],
  rubric: [
    { area: 'correctness', item: 'Loans, returns, fines, holds and cancellations behave as the parts describe, including the order of the line and a refused loan that changes nothing.', weight: 20, lessonId: 'testing-demoing' },
    { area: 'patterns', item: 'Observer for holds, Specification for search and Strategy for fines, each tied to a requirement.', weight: 15, lessonId: 'observer' },
    { area: 'extensibility', item: 'New fine rules, searches and notifiers plug in through interfaces without editing `Library`.', weight: 15, lessonId: 'encapsulate-what-varies' },
    { area: 'responsibilities', item: '`Library` owns the lending rules; repositories own storage, policies own pricing, and listeners own telling members.', weight: 15, lessonId: 'repositories' },
    { area: 'validation', item: 'Unknown ids, copies that are out and invalid reservations fail with named exceptions before anything changes.', weight: 10, lessonId: 'error-handling' },
    { area: 'encapsulation', item: 'No public mutable state: the maps are private, and the model classes are immutable records.', weight: 5, lessonId: 'immutability-records' },
    { area: 'tests', item: 'Tests move time with a manual clock and cover the order of the line and of notifications, and the driver runs every part.', weight: 15, lessonId: 'testing-demoing' },
    { area: 'time', item: 'Lending and search working before reservations, and reservations before notifications.', weight: 5, lessonId: 'time-pressure' },
  ],
};

export default problem;
