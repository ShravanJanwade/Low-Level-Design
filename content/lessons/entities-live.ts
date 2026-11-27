import type { UmlBuilderTask, UmlDiagram, WorkedLesson } from '../types';
import { unitFiles, unitOutput } from '../java';

const U = 'lessons/lesson-10-4-entities-live';

/** The library's first class diagram, built up in the order the lesson finds it. */
export const libraryDiagram: UmlDiagram = {
  classes: [
    {
      id: 'library',
      name: 'Library',
      kind: 'class',
      x: 2,
      y: 2,
      fields: [
        { visibility: '-', name: 'copies', type: 'List<BookCopy>', isFinal: true },
        { visibility: '-', name: 'members', type: 'Map<String, Member>', isFinal: true },
        { visibility: '-', name: 'openLoans', type: 'Map<Integer, Loan>', isFinal: true },
      ],
      methods: [
        { visibility: '+', name: 'addCopy', params: 'book: Book', returns: 'BookCopy' },
        { visibility: '+', name: 'register', params: 'member: Member', returns: 'void' },
        { visibility: '+', name: 'borrow', params: 'memberId: String, isbn: String', returns: 'Loan' },
        { visibility: '+', name: 'returnCopy', params: 'copyId: int', returns: 'void' },
      ],
    },
    {
      id: 'member',
      name: 'Member',
      kind: 'class',
      x: 2,
      y: 34,
      fields: [
        { visibility: '-', name: 'id', type: 'String', isFinal: true },
        { visibility: '-', name: 'name', type: 'String', isFinal: true },
      ],
      methods: [],
    },
    {
      id: 'loan',
      name: 'Loan',
      kind: 'class',
      x: 26,
      y: 34,
      fields: [
        { visibility: '-', name: 'member', type: 'Member', isFinal: true },
        { visibility: '-', name: 'copy', type: 'BookCopy', isFinal: true },
        { visibility: '-', name: 'due', type: 'LocalDate', isFinal: true },
      ],
      methods: [],
    },
    {
      id: 'copy',
      name: 'BookCopy',
      kind: 'class',
      x: 54,
      y: 34,
      fields: [
        { visibility: '-', name: 'id', type: 'int', isFinal: true },
        { visibility: '-', name: 'book', type: 'Book', isFinal: true },
      ],
      methods: [],
    },
    {
      id: 'book',
      name: 'Book',
      kind: 'record',
      x: 54,
      y: 54,
      fields: [
        { visibility: '-', name: 'isbn', type: 'String', isFinal: true },
        { visibility: '-', name: 'title', type: 'String', isFinal: true },
        { visibility: '-', name: 'author', type: 'String', isFinal: true },
      ],
      methods: [],
    },
  ],
  relations: [
    { id: 'copy-book', from: 'copy', to: 'book', kind: 'association', navigable: true, label: 'book', fromMultiplicity: '*', toMultiplicity: '1' },
    { id: 'loan-member', from: 'loan', to: 'member', kind: 'association', navigable: true, label: 'member', toMultiplicity: '1' },
    { id: 'loan-copy', from: 'loan', to: 'copy', kind: 'association', navigable: true, label: 'copy', toMultiplicity: '1' },
    { id: 'lib-copies', from: 'library', to: 'copy', kind: 'composition', label: 'copies', fromMultiplicity: '1', toMultiplicity: '*', fromSide: 'bottom', toSide: 'top' },
    { id: 'lib-members', from: 'library', to: 'member', kind: 'aggregation', label: 'members', toMultiplicity: '*' },
    { id: 'lib-loans', from: 'library', to: 'loan', kind: 'composition', label: 'openLoans', fromMultiplicity: '1', toMultiplicity: '*' },
  ],
  stages: [
    { caption: 'Book and BookCopy: the title and the thing on the shelf are different classes.', add: ['book', 'copy', 'copy-book'], focus: ['book', 'copy'] },
    { caption: 'Member and Loan: a link with data of its own becomes a class.', add: ['member', 'loan', 'loan-member', 'loan-copy'], focus: ['loan'] },
    {
      caption: 'Library: the service the driver calls. It owns the copies and the open loans, and registers members.',
      add: ['library', 'lib-copies', 'lib-members', 'lib-loans'],
      focus: ['library'],
    },
  ],
};

/** Try it: redraw the library from the lesson, then add Part 2's reservations. */
export const libraryDrill: UmlBuilderTask = {
  id: 'entities-live-library',
  title: 'The library, with reservations',
  prompt:
    "Part 2 arrives: a member can reserve a book when every copy is out, and the library keeps its reservations in the order they were made. Redraw the library's diagram from this lesson, then add `Reservation`. A reservation is for a book, not a particular copy, because any copy will do.\n\n`Book` is a record; every other class is a plain class. Use composition where the whole owns its parts, aggregation where a part also lives on its own, and an association where a class only knows another.",
  palette: ['Library', 'Member', 'Loan', 'BookCopy', 'Book', 'Reservation'],
  target: {
    classes: [
      { id: 'library', name: 'Library', kind: 'class', x: 30, y: 2, fields: [], methods: [] },
      { id: 'member', name: 'Member', kind: 'class', x: 2, y: 20, fields: [], methods: [] },
      { id: 'loan', name: 'Loan', kind: 'class', x: 30, y: 20, fields: [], methods: [] },
      { id: 'copy', name: 'BookCopy', kind: 'class', x: 58, y: 20, fields: [], methods: [] },
      { id: 'reservation', name: 'Reservation', kind: 'class', x: 2, y: 40, fields: [], methods: [] },
      { id: 'book', name: 'Book', kind: 'record', x: 58, y: 40, fields: [], methods: [] },
    ],
    relations: [
      { id: 'lib-copies', from: 'library', to: 'copy', kind: 'composition', fromMultiplicity: '1', toMultiplicity: '*' },
      { id: 'lib-members', from: 'library', to: 'member', kind: 'aggregation', toMultiplicity: '*' },
      { id: 'lib-loans', from: 'library', to: 'loan', kind: 'composition', fromMultiplicity: '1', toMultiplicity: '*' },
      { id: 'lib-reservations', from: 'library', to: 'reservation', kind: 'composition', fromMultiplicity: '1', toMultiplicity: '*', fromSide: 'left', toSide: 'right' },
      { id: 'loan-member', from: 'loan', to: 'member', kind: 'association', navigable: true, toMultiplicity: '1' },
      { id: 'loan-copy', from: 'loan', to: 'copy', kind: 'association', navigable: true, toMultiplicity: '1' },
      { id: 'copy-book', from: 'copy', to: 'book', kind: 'association', navigable: true, fromMultiplicity: '*', toMultiplicity: '1' },
      { id: 'res-member', from: 'reservation', to: 'member', kind: 'association', navigable: true, toMultiplicity: '1' },
      { id: 'res-book', from: 'reservation', to: 'book', kind: 'association', navigable: true, toMultiplicity: '1' },
    ],
  },
  hints: {
    'lib-copies': 'A library *owns* its copies: they enter its catalog with it and leave with it, so this is composition.',
    'lib-members': 'A member is registered with the library, but the person exists without it and may join other libraries: aggregation.',
    'lib-loans': 'The library keeps the record of every open loan, and a loan means nothing outside it: composition.',
    'lib-reservations': 'The library keeps its reservations in order, and a reservation means nothing outside it: composition.',
    'loan-member': 'A loan only *knows* which member borrowed: an association from Loan to Member.',
    'loan-copy': 'A loan only *knows* which copy is out: an association from Loan to BookCopy.',
    'copy-book': 'Each copy *knows* the book it is a copy of, and many copies share one book: an association from BookCopy to Book.',
    'res-member': 'A reservation *knows* who is waiting: an association from Reservation to Member.',
    'res-book': 'A reservation waits for any copy of a book, so it *knows* the Book, not a BookCopy.',
    book: "A book's title, author and number never change, so Book is a record.",
  },
};

const LIBRARY_ORDER = ['Library.java', 'Loan.java', 'BookCopy.java', 'Book.java', 'Member.java', 'BorrowRefusedException.java', 'Main.java'];

export const entitiesLiveLesson: WorkedLesson = {
  id: 'entities-live',
  module: 'm10',
  order: 4,
  number: '10.4',
  format: 'worked',
  title: 'Finding entities and relationships live',
  idea: 'Underline the nouns and verbs in the clarified requirements, keep the nouns that carry state or rules, ask the same few questions about every pair, and say each reason out loud as the first diagram takes shape.',
  minutes: 13,
  prerequisites: ['clarifying', 'requirements-to-objects', 'relationships'],
  outcomes: [
    'Turn clarified requirements into candidate classes live, crossing off attributes, rules and outside actors.',
    'Choose each relationship and its multiplicity by asking who owns whom, who knows whom, and how many.',
    'Think aloud while you model, so the interviewer hears every reason as the diagram appears.',
  ],
  analogy: {
    title: 'A detective at the whiteboard',
    body: 'A detective pins every name from the witness statements to the board, then takes down the ones that turn out to be details: a car color, a time of day. Strings go up between the people who are connected, each with a reason said out loud. By the end the board tells the story, and anyone watching knows why each string is there.',
  },
  workedExamples: [
    {
      title: 'From the prompt to candidate classes',
      intro:
        'The prompt is "Design a library management system," from the bank\'s [library management](/problems/library-management) problem. Its Part 1 is add, borrow and return; reservations and fine policies arrive in Part 2, and notifying the next reader in Part 3. Five minutes of clarifying produced these sentences.',
      blocks: [
        {
          kind: 'prose',
          md: '- A **member** *borrows* a **copy** of a **book** and *returns* it later.\n- The **library** *owns* several copies of the same book.\n- A **librarian** *adds* new copies.\n- A **loan** lasts 14 **days**, and a member may hold at most three loans.\n- Each book has a **title**, an **author** and an International Standard Book Number (**ISBN**).',
        },
        {
          kind: 'prose',
          md: 'This is [[noun-verb-analysis|noun and verb analysis]]: the bold nouns are [[candidate-class|candidate classes]] and the italic verbs are candidate methods. Now go through the nouns one at a time, out loud, and give each a verdict.',
        },
        {
          kind: 'table',
          columns: ['Noun', 'Verdict', 'Thinking aloud'],
          rows: [
            ['library', 'Class: `Library`', '"Something has to own the copies and enforce the loan limit. That is the service the driver calls."'],
            ['member', 'Class: `Member`', '"A member is an actor, but the system also stores members and counts their loans, so it is an entity too."'],
            ['book', 'Record: `Book`', '"Title, author and ISBN describe the book, and every copy shares them."'],
            ['copy', 'Class: `BookCopy`', '"Two copies of one book can be out at once, so the thing on the shelf needs its own class."'],
            ['loan', 'Class: `Loan`', '"A loan links one member and one copy, and it has data of its own: a due date."'],
            ['title, author, ISBN', 'Fields of `Book`', '"They describe a book and have no behavior of their own."'],
            ['14 days, three loans', 'Constants in `Library`', '"Rules, not things. They live where the rule is checked."'],
            ['librarian', 'An actor outside the system', '"A librarian calls `addCopy`, but nothing in Part 1 stores a librarian."'],
          ],
          caption: 'Every noun gets a verdict and a reason said out loud.',
        },
        {
          kind: 'prose',
          md: 'The verbs become methods on whichever class holds the data they need. *Borrows* and *returns* go on `Library`, because only the library sees every copy and every open loan. *Adds* becomes `addCopy`, and *owns* becomes a relationship rather than a method.',
        },
        {
          kind: 'callout',
          tone: 'interview',
          md: 'Keep [[thinking-aloud|thinking aloud]] the whole time. "Title sounds like a field, not a class" takes two seconds to say, and it lets the interviewer agree or push back before you draw anything.',
        },
      ],
    },
    {
      title: 'Relationships, one question at a time',
      intro:
        'With five classes on the board, take each pair that works together and ask the same questions: who owns whom, who only knows whom, and how many of each. The answers pick the arrows.',
      blocks: [
        {
          kind: 'table',
          columns: ['Pair', 'The question, out loud', 'The arrow'],
          rows: [
            ['Library and BookCopy', '"Does a copy mean anything here once the library drops it from its catalog? No: the library owns its copies."', '[[composition|Composition]]: one library, many copies.'],
            ['Library and Member', '"Does a member exist without this library? Yes: a person can join several."', '[[aggregation|Aggregation]]: one library, many members.'],
            ['Library and Loan', '"Who keeps the record of who has what? The library, and a loan means nothing outside it."', 'Composition: one library, many open loans.'],
            ['Loan with Member and BookCopy', '"Does a loan need to know who and what? Yes. Does a member need its list of loans yet? No."', 'One-way [[association|associations]] from `Loan`, one to each.'],
            ['BookCopy and Book', '"How many copies per book? Many. How many books per copy? Exactly one."', 'An association, many to one.'],
          ],
          caption: 'Three questions per pair: owns, knows, how many.',
        },
        {
          kind: 'uml',
          diagram: libraryDiagram,
          caption: 'The first diagram, built in the order it was found: the book and its copies, the loan between member and copy, then the library that owns them.',
          title: 'First class diagram of the library',
        },
        {
          kind: 'prose',
          md: 'This is a [[class-diagram|class diagram]] in the [[uml|Unified Modeling Language (UML)]], and `Loan` is the move worth saying out loud. A member and a copy are linked for a while, and the link has data of its own, so the link becomes a class: an [[association-class|association class]]. Without it, the due date would have nowhere sensible to live.',
        },
        {
          kind: 'callout',
          tone: 'mistake',
          md: 'Drawing inheritance from `BookCopy` to `Book` because they share a title. A copy *has* a book; it is not a kind of book. When in doubt, say the [[is-a-has-a|is-a test]] out loud: "a copy is a book" sounds wrong, so it is not inheritance.',
        },
      ],
    },
    {
      title: 'From the first diagram to code that runs',
      intro:
        'A first diagram is a hypothesis. Writing the Part 1 classes tests it in a few minutes: if the code reads naturally, the model is probably right.',
      blocks: [
        {
          kind: 'code',
          files: unitFiles(`${U}/library`, { order: LIBRARY_ORDER }),
          runnable: true,
          mainClass: 'library.Main',
          output: unitOutput(`${U}/library`),
          caption: 'Part 1 of the library: two copies of one book and three members. The third borrow is refused until a copy comes back.',
        },
        {
          kind: 'prose',
          md: 'Two details carry the diagram into code. `BookCopy` and `Loan` have package-private constructors, so only `Library` creates them: composition you can see in the code. And `openLoans` is a map keyed by copy id, so "is this copy free?" is one lookup, and the loan is the single source of truth.',
        },
        {
          kind: 'prose',
          md: '`Book` is a [[record]] because it is a [[value-object|value]]: two `Book` objects with the same fields mean the same title. `BookCopy` and `Member` are [[entity|entities]]: each one has an identity that matters, even when two of them hold the same data.',
        },
        {
          kind: 'callout',
          tone: 'simplification',
          md: 'Part 1 keeps members, copies and loans in plain collections inside `Library`. As the design grows, they move into [[in-memory-repository|in-memory repositories]], and `Library` becomes a thin service over them, as lesson 8.2 shows.',
        },
      ],
    },
  ],
  tryIt:
    'Redraw the library in the UML builder, then add Part 2: members can reserve a book when every copy is out. Check your diagram for feedback on each class and arrow, and compare it with the model answer.',
  tryItBlocks: [{ kind: 'umlBuilder', task: libraryDrill }],
  visualizerIds: [],
  interview: {
    whenToMention:
      'Right after clarifying, before any code. Think aloud as you choose classes and arrows: the interviewer grades your reasons as much as the diagram, and hearing them lets them steer you in seconds instead of minutes.',
    sayItLikeThis: [
      "The nouns I hear are library, member, book, copy and loan. Title and due date sound like fields, so I'll keep them inside classes.",
      'A book and a copy are different things, because two copies of one book can be out at once. So `Book` holds the title, and `BookCopy` is the thing on the shelf.',
      "A loan links a member and a copy and has its own due date, so I'll make it a class rather than just an arrow.",
    ],
    followUps: [
      {
        q: 'Why not give Member a list of its loans?',
        a: "Nothing in Part 1 asks a member for its loans, and a two-way link has to be kept in sync on every borrow and return. The library's open loans already answer \"how many does Ana have?\", and I can add the reverse link when a use case needs it.",
      },
      {
        q: 'Is Member an actor or an entity?',
        a: 'Both. As an actor, a member uses the system; as an entity, the system stores members and counts their loans. The class diagram shows the entity.',
      },
      {
        q: 'Where does the three-loan limit live?',
        a: 'In `Library.borrow`, because the library sees every open loan. Putting it in `Member` would need each member to track its loans, which the design chose not to do yet.',
      },
    ],
    redFlags: [
      'Drawing boxes in silence, then presenting a finished diagram with no reasons.',
      'A class for every noun, including title, author and due date.',
      'Inheritance between `BookCopy` and `Book` because they share a title.',
      'One `Library` class that holds every field and rule: a god class.',
    ],
  },
  mistakes: [
    "Modeling one `Book` with a quantity field, so the design can't tell which copy is out or overdue.",
    'Turning every noun into a class. Titles, dates and counts are usually fields or constants.',
    'Using inheritance for "is related to". A copy *has* a book; it is not a kind of book.',
    'Adding two-way links everywhere. Start one-way, and add the reverse only when a use case needs it.',
  ],
  quiz: [
    {
      kind: 'multi',
      id: 'elv-q1',
      prompt: 'From "a loan lasts 14 days, its due date is printed on a slip, and a member may hold at most three loans", which become fields or constants rather than classes? Select all that apply.',
      options: [
        { text: 'The 14-day loan period', correct: true, why: 'It is a rule, so it is a constant where the rule is checked: `Library` sets the due date with it.' },
        { text: 'The three-loan limit', correct: true, why: 'Another rule. It becomes a constant checked in `borrow`, not a class.' },
        { text: 'The due date', correct: true, why: 'It belongs to one loan, so it is a field of `Loan`.' },
        { text: 'The loan', correct: false, why: 'A loan links a member and a copy and carries its own data, so it earns a class.' },
        { text: 'The member', correct: false, why: 'The system stores members and counts their loans, so a member is an entity class.' },
      ],
    },
    {
      kind: 'predictOutput',
      id: 'elv-q2',
      prompt: '`Book` is a record and `BookCopy` is a plain class, as in the library. What does this print?',
      snippetId: 'entities-live-identity',
      distractors: ['true\ntrue\nfalse\ntrue\n1', 'true\nfalse\ntrue\ntrue\n1', 'true\nfalse\nfalse\ntrue\n2'],
      distractorWhy: [
        '`==` compares references, and `a` and `b` are two separate objects, even though the record makes them equal.',
        '`BookCopy` does not override `equals`, so it compares identity, as `Object` does. Two copies are different objects even with the same data.',
        "A record's `equals` and `hashCode` compare its fields, so the set treats `a` and `b` as one book.",
      ],
      why: 'A record is a value: equal fields mean equal objects, and a set keeps one of them. A plain class keeps its identity unless it overrides `equals`, so the two copies differ, while both point at the same `Book` object.',
    },
    {
      kind: 'single',
      id: 'elv-q3',
      prompt: 'Why is `Loan` a class, rather than a plain arrow between `Member` and `BookCopy`?',
      options: [
        { text: 'The link has data of its own, the due date, and a life of its own from borrow to return', correct: true, why: 'When a relationship carries data, it becomes an association class. Otherwise the due date has nowhere sensible to live.' },
        { text: 'Every relationship in a design should be a class', correct: false, why: 'Most relationships are plain fields. `BookCopy` simply holds its `Book`, for example.' },
        { text: 'Java cannot store a reference from one object to another', correct: false, why: 'It can: a field holding a reference is exactly how an association is written.' },
        { text: 'To avoid using a collection in Library', correct: false, why: '`Library` still keeps its loans in a map. The class exists for the data, not to avoid collections.' },
      ],
    },
    {
      kind: 'single',
      id: 'elv-q4',
      prompt: 'The library owns several copies of the same book. How do you model that?',
      options: [
        { text: '`Book` for the shared details, and `BookCopy` for each physical copy', correct: true, why: 'Loans, returns and overdue checks happen per copy, while the title details are shared.' },
        { text: 'One `Book` class with a `quantity` field', correct: false, why: 'A count cannot say which copy Ana has or when it is due back.' },
        { text: 'A subclass of `Book` for each copy', correct: false, why: 'Copies differ by data, not behavior, and a copy is not a kind of book.' },
        { text: 'A list of title strings inside `Library`', correct: false, why: 'Strings lose the author and number, and cannot tell copies apart.' },
      ],
    },
    {
      kind: 'single',
      id: 'elv-q5',
      prompt: 'A person can be a member of several libraries. Which arrow fits between `Library` and `Member`?',
      options: [
        { text: 'Aggregation', correct: true, why: 'The library has members, but each member exists on its own and may belong elsewhere.' },
        { text: 'Composition', correct: false, why: 'Composition means the part lives and dies with the whole. A member does not vanish when one library forgets them.' },
        { text: 'Inheritance', correct: false, why: 'A member is not a kind of library. Inheritance needs a true is-a relationship.' },
        { text: 'Realization', correct: false, why: 'Realization is a class implementing an interface, and neither class here is an interface.' },
      ],
    },
    {
      kind: 'order',
      id: 'elv-q6',
      prompt: 'Put the live modeling steps in order.',
      items: [
        'Write the clarified requirements as sentences',
        'Underline the nouns and verbs',
        'Cross off attributes, rules and outside actors',
        'Give each remaining class a one-line job',
        'Ask who owns whom, who knows whom, and how many',
        'Draw the first diagram and test it with code',
      ],
      why: 'Sentences give you the nouns, filtering leaves the real classes, each class needs a job before it gets arrows, and code is the quickest test of the diagram.',
    },
  ],
  takeaways: [
    'Write the requirements as sentences, underline the nouns and verbs, and cross off attributes, rules and outside actors.',
    'Ask the same questions about every pair: who owns whom, who only knows whom, and how many.',
    'Think aloud as you draw, so the interviewer hears each reason and can steer you early.',
  ],
  deeper: [
    {
      title: 'the second pass',
      blocks: [
        {
          kind: 'prose',
          md: 'Before coding, check the diagram against the use cases. Can `borrow` reach everything it needs? Can you say each class\'s job in one sentence, and is any class turning into a [[god-class|god class]] that collects every field? Two minutes here are cheaper than a refactor at minute forty.',
        },
      ],
    },
    {
      title: 'thread safety',
      blocks: [
        {
          kind: 'prose',
          md: 'Two members borrowing the last free copy at the same moment could both see it free and both take it, a [[check-then-act]] race. Making `borrow` and `returnCopy` `synchronized` on the library fixes it for Part 1, because both read and write the same open loans.',
        },
      ],
    },
    {
      title: 'records, and the classic form',
      blocks: [
        {
          kind: 'prose',
          md: 'Records arrived in Java 16: the compiler writes the constructor, the accessors, `equals`, `hashCode` and `toString`. On older Java, write `Book` as a final class with private final fields and override `equals` and `hashCode` yourself, as lesson 1.4 shows.',
        },
      ],
    },
  ],
  flashcards: [
    { front: 'How do you find candidate classes live?', back: 'Write the requirements as sentences, underline the nouns, then cross off attributes, rules and actors outside the system.' },
    { front: 'When does a relationship become a class?', back: 'When it has data or a lifecycle of its own, like a loan with a due date linking a member and a copy.' },
    { front: 'Book or BookCopy: which one goes out on a loan?', back: 'BookCopy, the physical copy. Book holds the details that all its copies share.' },
    { front: 'Composition or aggregation for a library and its members?', back: 'Aggregation: members are registered with the library but exist without it.' },
    { front: 'Why think aloud while modeling?', back: 'The interviewer grades your reasons, and hearing them lets them steer you before a wrong choice costs minutes.' },
    { front: 'Why start with one-way associations?', back: 'Two-way links must be kept in sync. Add the reverse only when a use case needs it.' },
  ],
  glossaryTerms: [
    'noun-verb-analysis',
    'candidate-class',
    'thinking-aloud',
    'composition',
    'aggregation',
    'association',
    'association-class',
    'class-diagram',
    'uml',
    'is-a-has-a',
    'record',
    'value-object',
    'entity',
    'in-memory-repository',
    'god-class',
    'check-then-act',
  ],
  related: ['clarifying', 'designing-api', 'requirements-to-objects', 'relationships', 'multiplicity', 'uml-class-diagrams'],
};

export default entitiesLiveLesson;
