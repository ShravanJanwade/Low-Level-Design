import type { ObjectMemoryPreset, SequenceSpec, StandardLesson, UmlDiagram } from '../types';
import { countTouched, unitFiles, unitOutput } from '../java';

const U = 'lessons/lesson-1-4-equals-hashcode';

/** Object-memory steps: two equal ids, an alias, then ==, == and equals. */
export const identityMemoryPreset: ObjectMemoryPreset = {
  title: 'Two equal ids, one alias',
  code: [
    'CustomerId a = new CustomerId("C-42");',
    'CustomerId b = new CustomerId("C-42");',
    'CustomerId c = a;',
    'boolean same = a == b;',
    'boolean alias = a == c;',
    'boolean equal = a.equals(b);',
  ],
  steps: [
    {
      line: 0,
      stack: [{ name: 'a', type: 'CustomerId', value: { kind: 'ref', to: '#1' } }],
      heap: [{ id: '#1', type: 'CustomerId', fields: [{ name: 'value', text: '"C-42"' }] }],
      caption: 'new creates a CustomerId object on the heap. The variable a holds a reference to it, drawn as an arrow.',
    },
    {
      line: 1,
      stack: [
        { name: 'a', type: 'CustomerId', value: { kind: 'ref', to: '#1' } },
        { name: 'b', type: 'CustomerId', value: { kind: 'ref', to: '#2' } },
      ],
      heap: [
        { id: '#1', type: 'CustomerId', fields: [{ name: 'value', text: '"C-42"' }] },
        { id: '#2', type: 'CustomerId', fields: [{ name: 'value', text: '"C-42"' }] },
      ],
      caption: 'A second new makes a second object, even though the text is the same. There are now two CustomerId objects.',
    },
    {
      line: 2,
      stack: [
        { name: 'a', type: 'CustomerId', value: { kind: 'ref', to: '#1' } },
        { name: 'b', type: 'CustomerId', value: { kind: 'ref', to: '#2' } },
        { name: 'c', type: 'CustomerId', value: { kind: 'ref', to: '#1' } },
      ],
      heap: [
        { id: '#1', type: 'CustomerId', fields: [{ name: 'value', text: '"C-42"' }] },
        { id: '#2', type: 'CustomerId', fields: [{ name: 'value', text: '"C-42"' }] },
      ],
      caption: 'c = a copies the reference, not the object. Two variables now point at one object, which is called aliasing.',
    },
    {
      line: 3,
      stack: [
        { name: 'a', type: 'CustomerId', value: { kind: 'ref', to: '#1' } },
        { name: 'b', type: 'CustomerId', value: { kind: 'ref', to: '#2' } },
        { name: 'c', type: 'CustomerId', value: { kind: 'ref', to: '#1' } },
      ],
      heap: [
        { id: '#1', type: 'CustomerId', fields: [{ name: 'value', text: '"C-42"' }] },
        { id: '#2', type: 'CustomerId', fields: [{ name: 'value', text: '"C-42"' }] },
      ],
      compare: { left: 'a', right: 'b', op: '==', result: false },
      caption: '== compares references. The arrows from a and b end at different objects.',
    },
    {
      line: 4,
      stack: [
        { name: 'a', type: 'CustomerId', value: { kind: 'ref', to: '#1' } },
        { name: 'b', type: 'CustomerId', value: { kind: 'ref', to: '#2' } },
        { name: 'c', type: 'CustomerId', value: { kind: 'ref', to: '#1' } },
      ],
      heap: [
        { id: '#1', type: 'CustomerId', fields: [{ name: 'value', text: '"C-42"' }] },
        { id: '#2', type: 'CustomerId', fields: [{ name: 'value', text: '"C-42"' }] },
      ],
      compare: { left: 'a', right: 'c', op: '==', result: true },
      caption: 'a and c hold the same reference, so == is true.',
    },
    {
      line: 5,
      stack: [
        { name: 'a', type: 'CustomerId', value: { kind: 'ref', to: '#1' } },
        { name: 'b', type: 'CustomerId', value: { kind: 'ref', to: '#2' } },
        { name: 'c', type: 'CustomerId', value: { kind: 'ref', to: '#1' } },
      ],
      heap: [
        { id: '#1', type: 'CustomerId', fields: [{ name: 'value', text: '"C-42"' }] },
        { id: '#2', type: 'CustomerId', fields: [{ name: 'value', text: '"C-42"' }] },
      ],
      compare: { left: 'a', right: 'b', op: 'equals', result: true },
      caption: 'equals compares what the objects mean. Once CustomerId overrides equals to compare value, a.equals(b) is true.',
    },
  ],
};

const overrideDiagram: UmlDiagram = {
  classes: [
    {
      id: 'object',
      name: 'Object',
      kind: 'class',
      x: 2,
      y: 2,
      fields: [],
      methods: [
        { visibility: '+', name: 'equals', params: 'other: Object', returns: 'boolean' },
        { visibility: '+', name: 'hashCode', params: '', returns: 'int' },
        { visibility: '+', name: 'toString', params: '', returns: 'String' },
      ],
    },
    {
      id: 'customer',
      name: 'CustomerId',
      kind: 'class',
      x: 2,
      y: 24,
      fields: [{ visibility: '-', name: 'value', type: 'String', isFinal: true }],
      methods: [
        { visibility: '+', name: 'CustomerId', params: 'value: String', returns: '' },
        { visibility: '+', name: 'value', params: '', returns: 'String' },
        { visibility: '+', name: 'equals', params: 'other: Object', returns: 'boolean' },
        { visibility: '+', name: 'hashCode', params: '', returns: 'int' },
        { visibility: '+', name: 'toString', params: '', returns: 'String' },
      ],
    },
  ],
  relations: [{ id: 'extends', from: 'customer', to: 'object', kind: 'inheritance' }],
  stages: [
    { caption: 'Every class inherits equals, hashCode and toString from Object.', add: ['object'], focus: ['object'] },
    { caption: 'CustomerId overrides all three, based on its value field.', add: ['customer', 'extends'], focus: ['customer'] },
  ],
};

export const lookupSequence: SequenceSpec = {
  participants: [
    { id: 'book', label: 'book: StampBook' },
    { id: 'map', label: 'stamps: HashMap' },
    { id: 'typed', label: 'typed: CustomerId' },
  ],
  messages: [
    { from: 'book', to: 'map', label: 'getOrDefault(typed, 0)', kind: 'sync', caption: 'StampBook asks the map for the stamps of a CustomerId the barista just typed.' },
    { from: 'map', to: 'typed', label: 'hashCode()', kind: 'sync', caption: 'The map asks the key for its hash code first.' },
    {
      from: 'typed',
      to: 'map',
      label: '2040904',
      kind: 'return',
      caption: 'CustomerId returns value.hashCode(), which is 2040904 for "C-42". The map turns it into a bucket index and searches only that bucket.',
    },
    { from: 'map', to: 'typed', label: 'equals(stored)', kind: 'sync', caption: 'That bucket holds an entry with the same hash, so the map asks: is this key equal to the stored one?' },
    { from: 'typed', to: 'map', label: 'true', kind: 'return', caption: 'Same text, so equals returns true. The map has found the entry.' },
    { from: 'map', to: 'book', label: '2', kind: 'return', caption: 'The map returns the stored count: 2 stamps.' },
  ],
};

const LOYALTY_ORDER = ['CustomerId.java', 'StampBook.java', 'VisitLog.java', 'FavoriteDrinks.java', 'Main.java'];

const before = unitFiles(`${U}/before`, { order: LOYALTY_ORDER });
const beforeChanged = unitFiles(`${U}/before-changed`, { order: LOYALTY_ORDER });
const after = unitFiles(`${U}/after`, { order: LOYALTY_ORDER });
const afterChanged = unitFiles(`${U}/after-changed`, { order: LOYALTY_ORDER });

export const equalsHashCodeLesson: StandardLesson = {
  id: 'equals-hashcode',
  module: 'm1',
  order: 4,
  number: '1.4',
  title: 'equals, hashCode and toString',
  idea: 'equals decides when two objects mean the same thing, hashCode lets hash tables find them fast, and the two must always agree.',
  minutes: 13,
  prerequisites: ['classes-objects', 'references-aliasing'],
  outcomes: [
    'Explain the difference between == and equals, and say which one collections use.',
    'Override equals, hashCode and toString correctly, and recognize the classic mistakes.',
    'Predict what a HashMap or HashSet does with keys that break the rules.',
  ],
  analogy: {
    title: 'Two copies of the same edition',
    body: 'A library buys two copies of the same edition of a novel. They are separate books you can hold, yet the catalog treats them as the same title on the same shelf. To find a copy, a librarian first walks to the shelf from its call number, then checks the titles on that shelf. Java does the same: hashCode picks the shelf, and equals checks the title.',
  },
  pain: {
    story:
      "Daily Grind's loyalty program counts stamps per customer; ten stamps earn a free drink. Each member is identified by a `CustomerId`. The app creates one at sign-up and passes that same [[object]] around, so the counting works.",
    code: unitFiles(`${U}/pain`, { order: LOYALTY_ORDER }),
    changeRequest: '"Baristas want to type a customer\'s ID at the till to add a stamp."',
    hurts: [
      'The typed text becomes a new `CustomerId` object, and `stampsFor` returns 0 for a customer who has 2 stamps. Run the code: the second line prints 0.',
      "`addStamp` with a typed ID creates a second entry for the same customer, so stamps split across keys and nobody reaches ten.",
      "Nothing fails loudly. The map treats two equal IDs as strangers, because `CustomerId` never said what equal means.",
    ],
  },
  steps: [
    {
      title: 'A new object is a new identity',
      md: "Every `new` creates a separate [[object]] on the [[heap]]. Variables don't hold objects; they hold [[reference|references]] to them. The `==` operator compares those references, so it is true only when both sides point at the very same object. That is [[identity|object identity]].",
      diagram: { kind: 'visualizer', id: 'object-memory', preset: identityMemoryPreset, caption: 'Step through: two equal ids, one alias, then == and equals.' },
      callout: {
        tone: 'simplification',
        md: "The picture shows each id's text inside its object. In the real Java Virtual Machine (JVM), the text is its own String object on the heap, and the field holds a reference to it.",
      },
    },
    {
      title: "equals says what 'the same' means",
      md: "Every class inherits `equals`, `hashCode` and `toString` from `Object`, and `Object.equals` simply uses `==`. A value-like class such as `CustomerId` should [[override]] `equals` to say: two ids are equal when their text is equal. It overrides `toString` too, so logs and failed tests show `CustomerId(C-42)` instead of `CustomerId@1b6d3586`.",
      diagram: { kind: 'uml', diagram: overrideDiagram, stage: 1, caption: 'CustomerId overrides the three methods it inherits from Object.', title: 'CustomerId extends Object' },
    },
    {
      title: 'hashCode picks the bucket',
      md: "A `HashMap` doesn't compare your key with every entry. It asks for `hashCode()`, turns the number into a [[bucket]] index, and searches only that bucket. Inside the bucket it calls `equals` to find the exact key. That is how a [[hash table]] stays fast as it grows.",
      diagram: { kind: 'sequence', spec: lookupSequence, caption: 'What getOrDefault does with a freshly typed key.', title: 'Sequence of a HashMap lookup' },
    },
    {
      title: 'The rule that binds them',
      md: 'If `a.equals(b)` is true, then `a.hashCode()` must equal `b.hashCode()`. Break that rule and equal keys land in different buckets, so lookups miss and sets keep duplicates. The reverse is not required: unequal keys may share a [[hash code]]. That is a [[collision]], and `equals` sorts it out.',
      diagram: { kind: 'visualizer', id: 'hashmap-buckets', preset: { behavior: 'noHashCode' }, caption: 'With equals but no hashCode, the second C-42 lands in a different bucket.' },
    },
  ],
  example: {
    intro: '`CustomerId` with all three methods, the unchanged `StampBook`, and a driver that types the id three times. Turn on line notes for the reasoning behind each line.',
    files: unitFiles(`${U}/example`, { order: LOYALTY_ORDER }),
    mainClass: 'dailygrind.loyalty.Main',
    lineNotes: {
      'dailygrind/loyalty/CustomerId.java:6': 'final: a subclass that adds fields could break the symmetry of equals. Value classes are usually final.',
      'dailygrind/loyalty/CustomerId.java:7': 'private final: once built, an id never changes, so it stays safe inside a HashMap.',
      'dailygrind/loyalty/CustomerId.java:10': 'Rejects null up front, so equals and hashCode never have to handle a null value.',
      'dailygrind/loyalty/CustomerId.java:17': '@Override makes the compiler check that this really overrides Object.equals.',
      'dailygrind/loyalty/CustomerId.java:18': 'The parameter must be Object. equals(CustomerId) would be an overload that HashMap never calls.',
      'dailygrind/loyalty/CustomerId.java:19': 'A cheap shortcut: an object always equals itself.',
      'dailygrind/loyalty/CustomerId.java:22': 'instanceof is false for null and for other types, which covers two rules of the contract in one check.',
      'dailygrind/loyalty/CustomerId.java:25': 'Compare exactly the fields that make two ids the same.',
      'dailygrind/loyalty/CustomerId.java:30': 'Built from the same field equals uses, so equal ids always get equal hash codes.',
      'dailygrind/loyalty/CustomerId.java:35': 'Readable output for logs and failing tests.',
      'dailygrind/loyalty/StampBook.java:8': "StampBook didn't change at all. Fixing CustomerId fixed every map and set that uses it.",
      'dailygrind/loyalty/Main.java:8': 'A different object with equal text. merge finds the first entry, so the count becomes 2.',
      'dailygrind/loyalty/Main.java:11': 'Prints 2, using a third object as the key.',
      'dailygrind/loyalty/Main.java:13': 'Prints false: == still compares references, and these are two objects.',
      'dailygrind/loyalty/Main.java:14': 'println calls toString, which prints CustomerId(C-42).',
    },
    output: unitOutput(`${U}/example`),
    notes: [
      {
        tone: 'javaNote',
        md: '`other instanceof CustomerId that` is [[instanceof-pattern|pattern matching for instanceof]], standard since Java 16. It checks the type and declares `that` in one step. Go deeper shows the classic form for older Java.',
      },
    ],
  },
  beforeAfter: {
    intro:
      "A common workaround for a missing equals is to key every map and set by the raw text, `customer.value()`. That is [[primitive obsession]], and it works. But now three classes each decide what makes two ids the same.",
    changeRequest: "\"IDs typed at the till may be lower case or padded with spaces: ' c-42 ' must match 'C-42'.\"",
    before,
    beforeChanged,
    after,
    afterChanged,
    filesTouched: { before: countTouched(before, beforeChanged), after: countTouched(after, afterChanged) },
    summary:
      "Before, the rule for 'same id' lives in three classes, so the change edits all three plus the test. After, the rule lives in `CustomerId`, so the change edits that class plus the test.",
  },
  exerciseId: 'equals-hashcode-point',
  visualizerIds: ['hashmap-buckets'],
  tryIt:
    "Daily Grind's floor plan maps grid cells to table numbers, and a lookup with freshly typed coordinates comes back empty. Fix `Point` so it works as a map key. In the visualizer, break equals and hashCode on purpose and predict each result before you step.",
  whenToUse: {
    useWhen: [
      'The class is a [[value object]]: two instances with the same data are interchangeable, like `Money`, `CustomerId` or `Point`.',
      'Instances go into a `HashSet` or serve as `HashMap` keys.',
      'Tests compare instances with `assertEquals`.',
    ],
    avoidWhen: [
      'The class is an [[entity]] whose identity outlives its data, like an `Order` that changes over time. Keep identity equality, or compare only a stable ID.',
      'The fields can change after the object goes into a hash-based collection. Make them final first.',
      'You only need equality for one sort or lookup. A `Comparator` or a key field keeps that decision local.',
    ],
    costs: [
      'Three methods to keep in step with the fields; a new field means updating all three.',
      'A wrong equals quietly breaks every collection that uses the class.',
      'Mutable fields inside equals make objects vanish inside hash sets.',
    ],
    alternatives: [
      'A [[record]], which generates all three methods from its components.',
      'A map keyed by a stable identifier, such as `Map<String, Order>`, when the object is an entity.',
      'Generating the methods with your integrated development environment (IDE), then reading what it generated.',
    ],
  },
  inTheJdk: [
    {
      api: '`String.equals` and `String.hashCode`',
      explanation: 'In the Java Development Kit (JDK), strings compare by their characters, and `String.hashCode` is specified exactly, so `"C-42".hashCode()` is 2040904 on every Java Virtual Machine.',
    },
    {
      api: '`Integer.valueOf` and `==`',
      explanation: '`Integer.valueOf` caches the values from -128 to 127, so `==` between boxed Integers can be true for small numbers and false for large ones. Always compare them with `equals`.',
    },
    {
      api: '`Objects.equals` and `Objects.hash`',
      explanation: 'Helpers for writing these methods: `Objects.equals(a, b)` handles nulls, and `Objects.hash(x, y)` combines several fields into one hash code.',
    },
    {
      api: '`record` classes',
      explanation: 'A record such as `record Point(int x, int y)` gets `equals`, `hashCode` and `toString` generated from its components (Java 16 and later).',
    },
  ],
  interview: {
    whenToMention:
      'Whenever your design puts objects in a `HashMap` or `HashSet`, or compares them in tests: value objects such as `Money`, `Location`, `CustomerId`, or a `Point` on a game board. Say it when you introduce the class, not after a bug shows up.',
    sayItLikeThis: [
      "`CustomerId` is a value object, so I'll make it immutable and base `equals` and `hashCode` on its one field. That way it works as a map key.",
      "In Java 17 I'd write it as a record, which generates `equals`, `hashCode` and `toString` for me.",
      "`Order` is an entity, so I won't base `equals` on its changing fields. I'll compare by order ID or keep identity equality.",
    ],
    followUps: [
      {
        q: 'What happens if you override equals but not hashCode?',
        a: 'Equal objects usually get different identity hash codes, so a HashMap looks in the wrong bucket. `get` returns null and a HashSet keeps duplicates, even though `equals` says the keys are equal.',
      },
      {
        q: 'Can two unequal objects have the same hash code?',
        a: "Yes. That's a collision, and it's legal. The map finds the bucket, then uses `equals` to tell the keys apart. Many collisions only make lookups slower.",
      },
      {
        q: 'Why should map keys be immutable?',
        a: 'The bucket is chosen from the hash code when the entry is stored. If a field used by `hashCode` changes later, the entry sits in the old bucket and lookups with the new value miss it.',
      },
    ],
    redFlags: [
      'Writing `equals(MyType other)` instead of `equals(Object other)`.',
      'Overriding `equals` without `hashCode`, or basing the two on different fields.',
      'Using mutable fields in `equals` for objects kept in hash-based collections.',
      'Comparing strings or boxed numbers with `==`.',
    ],
  },
  mistakes: [
    'Declaring `equals(CustomerId other)`. It [[overload|overloads]] instead of overriding, so collections never call it; `@Override` catches this at compile time.',
    'Overriding `equals` and forgetting `hashCode`, or computing them from different fields.',
    'Including mutable fields, then changing them while the object sits in a `HashSet`.',
    "Mixing `getClass()` checks and `instanceof` checks across a class hierarchy, which breaks the symmetry of equals.",
    'Comparing `String` or `Integer` values with `==`, which works for some values only by accident.',
  ],
  quiz: [
    {
      kind: 'predictOutput',
      id: 'eh-q1',
      prompt: 'What does this print?',
      snippetId: 'equals-string-identity',
      distractors: ['true\ntrue\ntrue', 'false\nfalse\ntrue', 'true\nfalse\nfalse'],
      distractorWhy: [
        '`new String` always creates a new object, so `a == c` compares two different references: false.',
        'Identical string literals share one object from the [[string pool]], so `a == b` is true.',
        '`equals` compares characters, and both strings spell latte, so `a.equals(c)` is true.',
      ],
      why: 'a and b are the same pooled literal, so true; c is a new object, so false; equals compares characters, so true.',
    },
    {
      kind: 'predictOutput',
      id: 'eh-q2',
      prompt: '`Cup` overrides hashCode but not equals. What does this print?',
      snippetId: 'equals-hash-without-equals',
      distractors: ['1\ntrue', '1\nfalse', '2\ntrue'],
      distractorWhy: [
        'Both cups land in the same bucket, but Object.equals compares references, so the set sees two different cups.',
        "The set never finds the second cup equal to the first, so it keeps both: the size is 2.",
        'contains builds a third Cup, and equals compares references, so no stored cup matches it.',
      ],
      why: 'Same hash, same bucket, but equals still compares identity: the set keeps both cups and cannot find a third.',
    },
    {
      kind: 'single',
      id: 'eh-q3',
      prompt: 'Which declaration actually overrides `equals`?',
      options: [
        { text: '`public boolean equals(Object other)`', correct: true, why: 'Same name and parameter type as `Object.equals`, so collections will call it.' },
        { text: '`public boolean equals(CustomerId other)`', correct: false, why: 'A different parameter type makes this an overload. HashMap calls `equals(Object)`, which still compares references.' },
        { text: '`public boolean equal(Object other)`', correct: false, why: 'A different name creates a brand-new method that nothing in the JDK calls.' },
        { text: '`public static boolean equals(Object a, Object b)`', correct: false, why: 'A static method with two parameters cannot override an instance method.' },
      ],
    },
    {
      kind: 'multi',
      id: 'eh-q4',
      prompt: '`Point.equals` compares `x` and `y`. Which of these `hashCode` implementations are correct, even if slow?',
      options: [
        { text: '`return Objects.hash(x, y);`', correct: true, why: 'Built from the same fields as equals: the usual, good choice.' },
        { text: '`return 42;`', correct: true, why: "Legal: equal points get equal hashes. It is just slow, because every point shares one bucket." },
        { text: '`return x;`', correct: true, why: 'Legal: equal points have equal x. Points that share an x collide, which only costs speed.' },
        { text: '`return Objects.hash(x, y, System.nanoTime());`', correct: false, why: 'The value changes on every call, so equal points get different hash codes.' },
        { text: '`return super.hashCode();`', correct: false, why: "That's Object's identity hash, which differs between equal points." },
      ],
    },
    {
      kind: 'order',
      id: 'eh-q5',
      prompt: 'Put the steps of `HashMap.get(key)` in order.',
      items: [
        'Call `key.hashCode()`',
        'Spread the bits and pick a bucket from the lowest bits',
        "Walk that bucket's entries, skipping any whose stored hash differs",
        'Call `key.equals(storedKey)` on an entry with the same hash',
        'Return the value of the first equal key, or null',
      ],
      why: 'The hash narrows the search to one bucket, and equals makes the final decision. That is why the two methods must agree.',
    },
  ],
  takeaways: [
    '== compares references; equals compares meaning, but only once you override it.',
    'Equal objects must have equal hash codes, so override equals and hashCode together, from the same fields.',
    'Keys in hash-based collections should be immutable, and a record gives you all three methods for free.',
  ],
  deeper: [
    {
      title: 'records do all three for you',
      blocks: [
        {
          kind: 'prose',
          md: 'A [[record]] generates `equals`, `hashCode` and `toString` from its components, plus a constructor and accessors. A compact constructor still lets you validate the input. The generated `toString` format is not guaranteed by the language; current JDKs print `CustomerId[value=C-42]`.',
        },
        { kind: 'code', files: unitFiles(`${U}/deeper-record`, { order: LOYALTY_ORDER }), runnable: true, mainClass: 'dailygrind.loyalty.Main', output: unitOutput(`${U}/deeper-record`), caption: 'The same value object as a record.' },
      ],
    },
    {
      title: 'the classic form for Java 8 to 15',
      blocks: [
        {
          kind: 'prose',
          md: 'Pattern matching for instanceof arrived in Java 16. In older interview environments, check the type first, then cast. The logic is identical.',
        },
        { kind: 'code', files: unitFiles(`${U}/deeper-classic`), runnable: false, caption: 'equals without pattern matching.' },
      ],
    },
    {
      title: 'what HashMap does when a bucket gets crowded',
      blocks: [
        {
          kind: 'prose',
          md: "Java's `HashMap` grows when it is 75% full, its default [[load factor]], doubling its buckets and moving entries. Since Java 8, a bucket holding more than eight keys in a table of at least 64 buckets turns from a list into a balanced tree. So even a bad hash code costs a logarithmic search instead of a linear one, but a good hash code is still far faster.",
        },
      ],
    },
    {
      title: 'getClass versus instanceof, and thread safety',
      blocks: [
        {
          kind: 'prose',
          md: "Writing `getClass() != other.getClass()` makes equals strict: a subclass is never equal to its parent. `instanceof` lets subclasses compare equal, which breaks symmetry if a subclass adds fields. Making value classes `final` avoids the question.",
        },
        {
          kind: 'prose',
          md: "Immutable value objects are [[thread-safe]] without locks, because nothing changes after construction. `String` even caches its hash code the first time it is computed, which is safe for the same reason.",
        },
      ],
    },
  ],
  flashcards: [
    { front: 'What does == compare for objects?', back: 'References: it is true only when both sides point at the same object.' },
    { front: 'What is the rule linking equals and hashCode?', back: 'If a.equals(b) is true, a.hashCode() must equal b.hashCode(). Unequal objects may share a hash code.' },
    { front: 'Why is equals(Point other) a bug?', back: 'It overloads equals instead of overriding equals(Object). HashMap and HashSet only call equals(Object).' },
    { front: 'What happens to HashMap.get when hashCode is not overridden?', back: 'Equal keys usually land in different buckets, so get returns null.' },
    { front: 'Why should hash keys be immutable?', back: "The bucket is fixed when the entry is stored. Changing a field used by hashCode strands the entry in the wrong bucket." },
    { front: 'What does a record generate?', back: 'A canonical constructor, accessors, and equals, hashCode and toString based on all its components.' },
    { front: 'Is `return 42;` a legal hashCode?', back: 'Yes: equal objects get equal hashes. It is very slow, because every key shares one bucket.' },
  ],
  glossaryTerms: [
    'object',
    'reference',
    'heap',
    'identity',
    'reference-equality',
    'equals',
    'hash-code',
    'tostring',
    'override',
    'overload',
    'bucket',
    'hash-table',
    'collision',
    'equals-contract',
    'value-object',
    'entity',
    'record',
    'immutable',
    'string-pool',
    'primitive-obsession',
  ],
  related: ['references-aliasing', 'immutability-records', 'collections', 'entities-value-objects'],
};

export default equalsHashCodeLesson;
