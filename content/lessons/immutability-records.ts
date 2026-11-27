import type { MemValue, ObjectMemoryPreset, SequenceSpec, StandardLesson, UmlDiagram } from '../types';
import { countTouched, unitFiles, unitOutput } from '../java';

const U = 'lessons/lesson-1-5-immutability-records';

const ref = (to: string): MemValue => ({ kind: 'ref', to });
const item = (id: string, priceCents: number) => ({
  id,
  type: 'MenuItem',
  fields: [
    { name: 'name', text: '"Latte"' },
    { name: 'priceCents', text: String(priceCents) },
  ],
});
const receipt = (id: string, to: string) => ({ id, type: 'Receipt', fields: [{ name: 'items', text: `[→ ${to}]` }] });

/** Step 1: the pain, one mutable MenuItem shared by a receipt. */
export const sharedMenuItemPreset: ObjectMemoryPreset = {
  title: 'One MenuItem, rewritten',
  code: ['MenuItem latte = new MenuItem("Latte", 450);', 'Receipt morning = new Receipt(List.of(latte));', 'latte.setPriceCents(360);', 'long total = morning.totalCents();'],
  steps: [
    {
      line: 0,
      stack: [{ name: 'latte', type: 'MenuItem', value: ref('#1') }],
      heap: [item('#1', 450)],
      caption: "One MenuItem object holds the latte's name and price.",
    },
    {
      line: 1,
      stack: [
        { name: 'latte', type: 'MenuItem', value: ref('#1') },
        { name: 'morning', type: 'Receipt', value: ref('#2') },
      ],
      heap: [item('#1', 450), receipt('#2', '#1')],
      caption: 'The receipt stores a reference to that same object, not a copy of its price.',
    },
    {
      line: 2,
      stack: [
        { name: 'latte', type: 'MenuItem', value: ref('#1') },
        { name: 'morning', type: 'Receipt', value: ref('#2') },
      ],
      heap: [item('#1', 360), receipt('#2', '#1')],
      caption: 'Happy hour changes the price on the shared object. It is a whiteboard: anyone holding it can rewrite it.',
    },
    {
      line: 3,
      stack: [
        { name: 'latte', type: 'MenuItem', value: ref('#1') },
        { name: 'morning', type: 'Receipt', value: ref('#2') },
        { name: 'total', type: 'long', value: { kind: 'prim', text: '360' } },
      ],
      heap: [item('#1', 360), receipt('#2', '#1')],
      caption: 'The morning receipt adds up what the object says now: 360, for a latte sold at 450.',
    },
  ],
};

/** Step 3: a change makes a new object, and the old receipt keeps its price. */
export const newObjectPreset: ObjectMemoryPreset = {
  title: 'A new price, a new object',
  code: [
    'MenuItem latte = new MenuItem("Latte", 450);',
    'Receipt morning = new Receipt(List.of(latte));',
    'MenuItem happy = latte.withPriceCents(360);',
    'Receipt afternoon = new Receipt(List.of(happy));',
    'long total = morning.totalCents();',
  ],
  steps: [
    {
      line: 0,
      stack: [{ name: 'latte', type: 'MenuItem', value: ref('#1') }],
      heap: [item('#1', 450)],
      caption: 'The latte at its regular price.',
    },
    {
      line: 1,
      stack: [
        { name: 'latte', type: 'MenuItem', value: ref('#1') },
        { name: 'morning', type: 'Receipt', value: ref('#2') },
      ],
      heap: [item('#1', 450), receipt('#2', '#1')],
      caption: 'The morning receipt points at it.',
    },
    {
      line: 2,
      stack: [
        { name: 'latte', type: 'MenuItem', value: ref('#1') },
        { name: 'morning', type: 'Receipt', value: ref('#2') },
        { name: 'happy', type: 'MenuItem', value: ref('#3') },
      ],
      heap: [item('#1', 450), receipt('#2', '#1'), item('#3', 360)],
      caption: 'withPriceCents builds a second MenuItem. The first one is untouched: a printed receipt stays printed.',
    },
    {
      line: 3,
      stack: [
        { name: 'latte', type: 'MenuItem', value: ref('#1') },
        { name: 'morning', type: 'Receipt', value: ref('#2') },
        { name: 'happy', type: 'MenuItem', value: ref('#3') },
        { name: 'afternoon', type: 'Receipt', value: ref('#4') },
      ],
      heap: [item('#1', 450), receipt('#2', '#1'), item('#3', 360), receipt('#4', '#3')],
      caption: 'The afternoon receipt points at the happy-hour object.',
    },
    {
      line: 4,
      stack: [
        { name: 'latte', type: 'MenuItem', value: ref('#1') },
        { name: 'morning', type: 'Receipt', value: ref('#2') },
        { name: 'happy', type: 'MenuItem', value: ref('#3') },
        { name: 'afternoon', type: 'Receipt', value: ref('#4') },
        { name: 'total', type: 'long', value: { kind: 'prim', text: '450' } },
      ],
      heap: [item('#1', 450), receipt('#2', '#1'), item('#3', 360), receipt('#4', '#3')],
      caption: 'The morning total is still 450, because nothing it points at can change.',
    },
  ],
};

/** Try it: a record without a compact constructor shares the caller's list. */
export const shallowRecordPreset: ObjectMemoryPreset = {
  title: 'A record is only as immutable as its fields',
  code: [
    'record Cup(String size, List<String> extras) {}',
    'List<String> extras = new ArrayList<>(List.of("oat"));',
    'Cup cup = new Cup("large", extras);',
    'extras.add("shot");',
    'List<String> seen = cup.extras();',
    'boolean same = seen == extras;',
  ],
  steps: [
    {
      line: 1,
      stack: [{ name: 'extras', type: 'List<String>', value: ref('#1') }],
      heap: [{ id: '#1', type: 'ArrayList', fields: [{ name: 'data', text: '[oat]' }] }],
      caption: 'Cup is a record with no compact constructor. The caller builds a list of extras.',
    },
    {
      line: 2,
      stack: [
        { name: 'extras', type: 'List<String>', value: ref('#1') },
        { name: 'cup', type: 'Cup', value: ref('#2') },
      ],
      heap: [
        { id: '#1', type: 'ArrayList', fields: [{ name: 'data', text: '[oat]' }] },
        { id: '#2', type: 'Cup', fields: [{ name: 'size', text: '"large"' }, { name: 'extras', text: '→ #1' }] },
      ],
      caption: "The record stores the reference it was given. Its field is final, but it points at the caller's list.",
    },
    {
      line: 3,
      stack: [
        { name: 'extras', type: 'List<String>', value: ref('#1') },
        { name: 'cup', type: 'Cup', value: ref('#2') },
      ],
      heap: [
        { id: '#1', type: 'ArrayList', fields: [{ name: 'data', text: '[oat, shot]' }] },
        { id: '#2', type: 'Cup', fields: [{ name: 'size', text: '"large"' }, { name: 'extras', text: '→ #1' }] },
      ],
      caption: "The caller adds a shot to its own list, and the record's extras change with it.",
    },
    {
      line: 4,
      stack: [
        { name: 'extras', type: 'List<String>', value: ref('#1') },
        { name: 'cup', type: 'Cup', value: ref('#2') },
        { name: 'seen', type: 'List<String>', value: ref('#1') },
      ],
      heap: [
        { id: '#1', type: 'ArrayList', fields: [{ name: 'data', text: '[oat, shot]' }] },
        { id: '#2', type: 'Cup', fields: [{ name: 'size', text: '"large"' }, { name: 'extras', text: '→ #1' }] },
      ],
      caption: 'The accessor hands out the same reference.',
    },
    {
      line: 5,
      stack: [
        { name: 'extras', type: 'List<String>', value: ref('#1') },
        { name: 'cup', type: 'Cup', value: ref('#2') },
        { name: 'seen', type: 'List<String>', value: ref('#1') },
      ],
      heap: [
        { id: '#1', type: 'ArrayList', fields: [{ name: 'data', text: '[oat, shot]' }] },
        { id: '#2', type: 'Cup', fields: [{ name: 'size', text: '"large"' }, { name: 'extras', text: '→ #1' }] },
      ],
      compare: { left: 'seen', right: 'extras', op: '==', result: true },
      caption: 'Same object. A compact constructor with extras = List.copyOf(extras) would have made Cup truly immutable.',
    },
  ],
};

const classicDiagram: UmlDiagram = {
  classes: [
    {
      id: 'item',
      name: 'MenuItem',
      kind: 'class',
      x: 2,
      y: 2,
      fields: [
        { visibility: '-', name: 'name', type: 'String', isFinal: true },
        { visibility: '-', name: 'priceCents', type: 'long', isFinal: true },
      ],
      methods: [
        { visibility: '+', name: 'MenuItem', params: 'name: String, priceCents: long', returns: '' },
        { visibility: '+', name: 'name', params: '', returns: 'String' },
        { visibility: '+', name: 'priceCents', params: '', returns: 'long' },
        { visibility: '+', name: 'withPriceCents', params: 'priceCents: long', returns: 'MenuItem' },
      ],
    },
  ],
  relations: [],
  stages: [{ caption: 'Every field is final, there are no setters, and a change returns a new MenuItem.', add: ['item'], focus: ['item'] }],
};

const recordDiagram: UmlDiagram = {
  classes: [
    {
      id: 'receipt',
      name: 'Receipt',
      kind: 'record',
      x: 2,
      y: 2,
      fields: [{ visibility: '-', name: 'items', type: 'List<MenuItem>', isFinal: true }],
      methods: [
        { visibility: '+', name: 'Receipt', params: 'items: List<MenuItem>', returns: '' },
        { visibility: '+', name: 'items', params: '', returns: 'List<MenuItem>' },
        { visibility: '+', name: 'totalCents', params: '', returns: 'long' },
      ],
    },
    {
      id: 'item',
      name: 'MenuItem',
      kind: 'record',
      x: 48,
      y: 2,
      fields: [
        { visibility: '-', name: 'name', type: 'String', isFinal: true },
        { visibility: '-', name: 'priceCents', type: 'long', isFinal: true },
      ],
      methods: [
        { visibility: '+', name: 'name', params: '', returns: 'String' },
        { visibility: '+', name: 'priceCents', params: '', returns: 'long' },
        { visibility: '+', name: 'withPriceCents', params: 'priceCents: long', returns: 'MenuItem' },
      ],
    },
  ],
  relations: [{ id: 'sold', from: 'receipt', to: 'item', kind: 'association', navigable: true, label: 'items', toMultiplicity: '1..*' }],
  stages: [
    { caption: 'MenuItem as a record: one header line gives it private final fields, a constructor and accessors.', add: ['item'], focus: ['item'] },
    { caption: 'Receipt is a record too. It holds one or more MenuItems, in a list its compact constructor copies.', add: ['receipt', 'sold'], focus: ['receipt', 'sold'] },
  ],
};

export const compactConstructorSequence: SequenceSpec = {
  participants: [
    { id: 'main', label: 'main: Main' },
    { id: 'receipt', label: 'receipt: Receipt' },
    { id: 'list', label: 'List' },
  ],
  messages: [
    { from: 'main', to: 'receipt', label: 'new Receipt(sold)', kind: 'create', caption: 'Main asks for a new Receipt. The compact constructor runs first, before any field is set.' },
    {
      from: 'receipt',
      to: 'list',
      label: 'copyOf(items)',
      kind: 'sync',
      caption: 'It replaces the items parameter with List.copyOf(items): an unmodifiable copy that also rejects null elements.',
    },
    { from: 'list', to: 'receipt', label: 'unmodifiable copy', kind: 'return', caption: "The copy has no link back to the caller's list, and it can never change." },
    { from: 'receipt', to: 'receipt', label: 'check: not empty', kind: 'sync', caption: 'It checks the rule on the copy. An empty list would throw here, and no Receipt would ever exist.' },
    { from: 'receipt', to: 'main', label: 'receipt', kind: 'return', caption: 'Only now does Java assign the field, from the parameter as the compact constructor left it.' },
  ],
};

const SALES_ORDER = ['MenuItem.java', 'Receipt.java', 'Favorites.java', 'Main.java'];

const before = unitFiles(`${U}/before`, { order: SALES_ORDER });
const beforeChanged = unitFiles(`${U}/before-changed`, { order: SALES_ORDER });
const after = unitFiles(`${U}/after`, { order: SALES_ORDER });
const afterChanged = unitFiles(`${U}/after-changed`, { order: SALES_ORDER });

export const immutabilityRecordsLesson: StandardLesson = {
  id: 'immutability-records',
  module: 'm1',
  order: 5,
  number: '1.5',
  title: 'Immutability and records',
  idea: 'An immutable object never changes after it is built, so anyone can share it safely; a record gives you one in a line, and its compact constructor checks the values at the door.',
  minutes: 14,
  prerequisites: ['references-aliasing', 'equals-hashcode'],
  outcomes: [
    'Make a class immutable: final fields, no setters, checked inputs and copied collections.',
    'Write a record with a compact constructor that validates and normalizes its components.',
    'Explain why immutable objects need no defensive copies and are safe to share.',
  ],
  analogy: {
    title: 'A printed receipt, not a whiteboard',
    body: 'The specials whiteboard changes all day: anyone with a marker can rewrite it, and what you read depends on when you look. A printed receipt never changes; if a price was wrong, the café prints a new one. Mutable objects are whiteboards, and immutable objects are receipts. You can hand a receipt to anyone without worrying about what they will do to it.',
  },
  pain: {
    story:
      "Daily Grind's `MenuItem` holds a drink's name and price, and every receipt keeps references to the items it sold. Prices never changed during the day, so nobody noticed that receipts don't store a price of their own.",
    code: unitFiles(`${U}/pain`, { order: SALES_ORDER }),
    changeRequest: '"Happy hour: lattes drop from 4.50 to 3.60 between 3 and 5 pm."',
    hurts: [
      "Changing the latte's price rewrote the morning's receipt: run the code, and the last line prints 360 for a latte sold at 450.",
      "The receipt's list never changed. The `MenuItem` inside it did, and every receipt, order and report that holds that object sees the new price.",
      'Nothing stops `setPriceCents(-50)` either, so one typo makes a drink pay the customer.',
    ],
  },
  steps: [
    {
      title: 'Shared and mutable is the problem',
      md: 'A [[mutable]] object can change after it is built, through a setter such as `setPriceCents`. On its own that is fine. Shared, it is a whiteboard: the morning receipt and the happy-hour code hold [[reference|references]] to the same `MenuItem`, so a change made for one rewrites the other. A [[defensive-copy|defensive copy]] at every door would work, but there is a simpler fix.',
      diagram: { kind: 'visualizer', id: 'object-memory', preset: sharedMenuItemPreset, caption: 'The pain, in memory: one MenuItem, rewritten after the sale.' },
    },
    {
      title: 'The rules of an immutable class',
      md: 'An [[immutable]] object never changes once its constructor finishes. The recipe has four rules: make the class [[final-class|final]], make every field private and [[final-keyword|final]], check every value in the constructor, and leave out setters. A method that would change the object returns a new one instead, such as `withPriceCents`; that is called a [[with-method|with method]]. If a field holds a collection, store an [[unmodifiable-collection|unmodifiable]] copy.',
      diagram: { kind: 'uml', diagram: classicDiagram, caption: 'An immutable MenuItem: final fields, no setters, and a with method that returns a new object.', title: 'MenuItem as an immutable class' },
    },
    {
      title: 'A change makes a new object',
      md: '`latte.withPriceCents(360)` builds a second `MenuItem` and leaves the first alone. The morning receipt still points at the 4.50 latte, and the happy-hour receipt points at the new one. Nothing can rewrite the morning receipt, because nothing it points at can change. That is why immutable objects never need defensive copies: sharing a receipt is safe.',
      diagram: { kind: 'visualizer', id: 'object-memory', preset: newObjectPreset, caption: 'Happy hour, the immutable way: a new object for the new price.' },
    },
    {
      title: 'A record writes the boilerplate',
      md: 'A [[record]] declares its fields once, in the header: `record MenuItem(String name, long priceCents)`. Java generates private final fields, a [[canonical-constructor|canonical constructor]], accessors such as `priceCents()`, and `equals`, `hashCode` and `toString`. Records are implicitly final and have no setters. What Java cannot guess is your rules, so you add them in a [[compact-constructor|compact constructor]].',
      diagram: { kind: 'uml', diagram: recordDiagram, stage: 1, caption: 'MenuItem and Receipt as records, marked with the «record» stereotype.', title: 'Receipt and MenuItem records' },
    },
    {
      title: 'Check and copy at the door',
      md: "A compact constructor has no parameter list and runs before the fields are set. Inside it you check each component and may replace it: `items = List.copyOf(items)` swaps the caller's list for an unmodifiable copy. When it finishes, Java assigns the fields from the parameters as you left them. So every `Receipt` that exists has passed the checks, and its list can never change.",
      diagram: { kind: 'sequence', spec: compactConstructorSequence, caption: 'What new Receipt(sold) does, step by step.', title: 'Sequence of a compact constructor' },
      callout: {
        tone: 'javaNote',
        md: 'Inside a compact constructor, write `items = ...`, not `this.items = ...`. Assigning a field there is a compile error, because Java assigns the fields itself at the end.',
      },
    },
  ],
  example: {
    intro: '`MenuItem` and `Receipt` are now records. A price change makes a new `MenuItem`, so the morning receipt keeps the price the customer paid. Turn on line notes for the reasoning behind each line.',
    files: unitFiles(`${U}/example`, { order: SALES_ORDER }),
    mainClass: 'dailygrind.sales.Main',
    lineNotes: {
      'dailygrind/sales/MenuItem.java:6': 'The header declares both components. Java generates the private final fields, the constructor, the accessors, equals, hashCode and toString.',
      'dailygrind/sales/MenuItem.java:7': 'A compact constructor: no parameter list. It runs before the fields are assigned.',
      'dailygrind/sales/MenuItem.java:8': 'Rejects a missing name with a clear message.',
      'dailygrind/sales/MenuItem.java:12': 'The rule Java cannot guess: a price is never negative. No invalid MenuItem can exist.',
      'dailygrind/sales/MenuItem.java:17': 'A with method. Instead of changing this object, it returns a new one with the new price.',
      'dailygrind/sales/Receipt.java:8': "Replaces the parameter with an unmodifiable copy: later changes to the caller's list never reach the receipt, and items().add(...) throws.",
      'dailygrind/sales/Receipt.java:9': "Checks the copy, not the caller's list, so the check and the stored value always agree.",
      'dailygrind/sales/Receipt.java:14': 'Records can have ordinary methods too.',
      'dailygrind/sales/Main.java:11': 'Happy hour makes a new object. latte itself still says 450.',
      'dailygrind/sales/Main.java:14': 'Prints 450: the morning receipt points at an object that cannot change.',
      'dailygrind/sales/Main.java:16': 'The generated toString names the record and each component.',
      'dailygrind/sales/Main.java:17': 'The generated equals compares components, so two lattes at 450 are equal.',
      'dailygrind/sales/Main.java:19': 'The compact constructor throws, so a negative price never becomes a MenuItem.',
    },
    output: unitOutput(`${U}/example`),
    notes: [
      {
        tone: 'javaNote',
        md: 'Records are standard since Java 16. The exact format of the generated `toString` is not fixed by the language; current versions of Java print `MenuItem[name=Latte, priceCents=450]`.',
      },
    ],
  },
  beforeAfter: {
    intro:
      'The usual workaround for shared mutable objects is the defensive copy from [lesson 1.3](/learn/m1/references-aliasing): every class that stores a `MenuItem` copies it first, field by field. It works, and the tests pass. But every copy site has to know every field of `MenuItem`.',
    changeRequest: '"Mark vegan drinks: every menu item gets a vegan flag, and receipts and favorites must keep it."',
    before,
    beforeChanged,
    after,
    afterChanged,
    filesTouched: { before: countTouched(before, beforeChanged), after: countTouched(after, afterChanged) },
    summary:
      'Before, every class that copies a `MenuItem` has to learn the new field, so the change edits `MenuItem`, `Receipt`, `Favorites` and the test; miss one copy and the flag silently disappears. After, nobody copies an immutable `MenuItem`, so the change edits the record and its test.',
  },
  exerciseId: 'immutability-records-money',
  visualizerIds: [],
  tryIt:
    "Daily Grind's prices keep drifting: adding an extra shot to a latte also changes the latte's price on the menu. Make `Money` immutable and validated without editing `Menu.java`. Then step through the visualizer below to see why a record is only as immutable as its fields.",
  tryItBlocks: [{ kind: 'visualizer', id: 'object-memory', preset: shallowRecordPreset, caption: 'A record with a List component and no compact constructor.' }],
  whenToUse: {
    useWhen: [
      'The class is a [[value-object|value object]], such as `Money`, `MenuItem`, a time slot or a coordinate: equal values are interchangeable.',
      'Objects are shared between classes or threads, or used as `HashMap` keys.',
      'History must not change, as with receipts, placed orders and audit records.',
    ],
    avoidWhen: [
      'The object is an [[entity]] whose state really does change over its life, such as an `Order` moving from placed to paid. Keep those changes behind methods that check the rules.',
      'You build a value in many small steps, such as a long string in a loop. Use a mutable builder such as `StringBuilder`, then freeze the result.',
      'A framework needs a no-argument constructor and setters to fill the object in. Keep that class at the edge and convert it to an immutable one inside.',
    ],
    costs: [
      'Every change allocates a new object, which is cheap almost everywhere but adds up in tight loops.',
      "A record's components are part of its public face: renaming one renames the accessor every caller uses.",
      'Collections still need copying in the constructor. That copy is a [[shallow-copy|shallow copy]], so the elements should be immutable too.',
    ],
    alternatives: [
      'A hand-written final class with private final fields, for Java before 16 or when the internal representation should stay hidden.',
      'Defensive copies around a mutable class, as in [lesson 1.3](/learn/m1/references-aliasing), when the object must change.',
      '`Collections.unmodifiableList` for a read-only view of a list you still change yourself.',
    ],
  },
  inTheJdk: [
    {
      api: '`String` and `StringBuilder`',
      explanation: '`String` is immutable: `toUpperCase` returns a new string and leaves the old one alone. `StringBuilder` is its mutable partner, for building text in steps before freezing it with `toString`.',
    },
    {
      api: '`java.time.LocalDate` and `Instant`',
      explanation: 'Every date-time class in `java.time` is immutable: `date.plusDays(1)` returns a new date. The older `java.util.Date` is mutable, which is why code that stores one must copy it.',
    },
    {
      api: '`BigDecimal.add`',
      explanation: '`BigDecimal` is immutable, so `total.add(tip)` returns the sum and leaves `total` unchanged. Ignoring the result is a classic bug.',
    },
    {
      api: '`List.of` and `List.copyOf`',
      explanation: 'Both return unmodifiable lists that throw `UnsupportedOperationException` on any change, and both reject null elements. They arrived in Java 9 and 10.',
    },
    {
      api: '`Integer.valueOf`',
      explanation: 'Caches the boxed values from -128 to 127 and hands the same objects to every caller. Sharing them like that is only safe because `Integer` is immutable.',
    },
  ],
  interview: {
    whenToMention:
      "Whenever you introduce a value object: `Money`, `Location`, a `TimeSlot`, a parking ticket's entry time. Say it as you write the class, and again when the interviewer asks about thread safety or map keys.",
    sayItLikeThis: [
      "`Money` is a value object, so I'll make it an immutable record and validate it in the compact constructor. Then I can share it freely and use it as a map key.",
      'Adding money returns a new `Money`, the same way `BigDecimal.add` returns a new number.',
      "The receipt's items go through `List.copyOf`, so nobody can change a receipt after it is printed.",
    ],
    followUps: [
      {
        q: 'Why prefer immutable objects?',
        a: 'Their state is fixed at construction, so they are simpler to reason about. They can be shared without defensive copies, used safely as map keys, and read by many threads without locks.',
      },
      {
        q: 'Is a record always immutable?',
        a: 'Only shallowly. Its fields are final, but a `List` component still points at a mutable list unless the compact constructor copies it with `List.copyOf`, and mutable elements can still change.',
      },
      {
        q: "Doesn't creating a new object for every change hurt performance?",
        a: 'Rarely. Short-lived objects are cheap for the garbage collector. When a value is built in many steps, use a mutable builder such as `StringBuilder` and freeze the result once.',
      },
    ],
    redFlags: [
      'A value object with setters.',
      "A record that stores the caller's `ArrayList` as it is.",
      'Calling a class immutable because its fields are final, while one of them points at a mutable list.',
      'Validating in every caller instead of once, in the constructor.',
    ],
  },
  mistakes: [
    'Calling an object immutable because its fields are `final`, while one field points at a mutable `List`, array or `Date`.',
    'Giving a record a `List` component without `List.copyOf` in the compact constructor.',
    'Validating in a static factory but leaving the public constructor unchecked, so `new Money(-5, "USD")` still works.',
    "Writing a with method that changes `this` and returns it. It looks immutable at the call site, but it rewrites the shared object.",
    'Ignoring the result of an immutable operation, as in `total.add(tip);`, and expecting `total` to change.',
  ],
  quiz: [
    {
      kind: 'predictOutput',
      id: 'ir-q1',
      prompt: 'The record below has a compact constructor. What does the program print?',
      snippetId: 'immutability-records-compact',
      distractors: ['large\n[oat milk, extra shot]\nfalse', 'LARGE\n[oat milk, extra shot]\nfalse', 'LARGE\n[oat milk]\nfalse'],
      distractorWhy: [
        'The compact constructor replaces size with its upper-case form before the field is set, so the record holds LARGE.',
        '`List.copyOf` copied the extras before the shot was added, so the record never sees the later change.',
        'Records compare their components with equals: both cups hold LARGE and a list equal to [oat milk], so `a.equals(b)` is true.',
      ],
      why: 'The compact constructor normalizes size and copies the list, so a holds LARGE and [oat milk], exactly like b, and the generated equals says true.',
    },
    {
      kind: 'predictOutput',
      id: 'ir-q2',
      prompt: 'What does this print?',
      snippetId: 'immutability-records-jdk',
      distractors: ['5.25\nLATTE\nlatte + shot', '4.50\nlatte\nlatte', '5.25\nlatte\nlatte + shot'],
      distractorWhy: [
        '`BigDecimal` and `String` are immutable: `add` and `toUpperCase` return new objects, and the code throws them away.',
        '`StringBuilder` is mutable, so `append` changes the builder itself, and it prints latte + shot.',
        '`total.add(...)` returns a new BigDecimal that nobody keeps, so `total` still holds 4.50.',
      ],
      why: 'BigDecimal and String never change, so ignoring the results of add and toUpperCase leaves both as they were. StringBuilder is mutable, so append changes it in place.',
    },
    {
      kind: 'single',
      id: 'ir-q3',
      prompt: 'Every field of this class is final. Is the class immutable?',
      code: 'public final class Order {\n    private final List<String> items;\n\n    public Order(List<String> items) {\n        this.items = items;\n    }\n\n    public List<String> items() {\n        return items;\n    }\n}',
      options: [
        { text: 'Yes: the class is final and every field is final.', correct: false, why: 'final fields freeze references, not objects. The list behind `items` can still change.' },
        {
          text: 'No: the caller still holds the list it passed in, and `items()` hands it to everyone else.',
          correct: true,
          why: 'Both doors are open. `this.items = List.copyOf(items)` closes them, because that copy can never change.',
        },
        { text: 'No: an immutable class has to be a record.', correct: false, why: 'A hand-written final class with private final fields and copied collections is just as immutable.' },
        { text: 'Yes, as long as nobody calls a setter.', correct: false, why: 'There is no setter, yet `order.items().add("tea")` changes the order anyway.' },
      ],
    },
    {
      kind: 'multi',
      id: 'ir-q4',
      prompt: 'What does Java generate for `record Money(long cents, String currency)`?',
      options: [
        { text: 'A constructor that takes cents and currency', correct: true, why: 'The canonical constructor has one parameter per component, in order.' },
        { text: 'Accessors named `cents()` and `currency()`', correct: true, why: 'Accessors take the component names, with no get prefix.' },
        { text: '`equals`, `hashCode` and `toString` based on both components', correct: true, why: 'Two Money records with equal components are equal and have equal hash codes.' },
        { text: 'A private final field for each component', correct: true, why: 'That is what makes a record immutable, at least shallowly.' },
        { text: 'Setters such as `setCents`', correct: false, why: 'The fields are final, so there is nothing to set.' },
        { text: 'A check that cents is not negative', correct: false, why: 'Java cannot guess your rules. You write that check in a compact constructor.' },
      ],
    },
    {
      kind: 'single',
      id: 'ir-q5',
      prompt: 'Where should `Money` check that `cents` is not negative?',
      options: [
        {
          text: 'In a compact constructor: `public Money { if (cents < 0) throw ...; }`',
          correct: true,
          why: 'Every Money is built through it, so an invalid amount can never exist.',
        },
        { text: 'In each method that does arithmetic, such as `plus`', correct: false, why: 'An invalid Money could still be created and passed around before any method noticed.' },
        { text: 'In the callers, before they call `new Money(...)`', correct: false, why: 'Every caller must remember, and the one that forgets creates an invalid object.' },
        { text: 'In the `cents()` accessor', correct: false, why: 'By then the bad value is already inside the object, and the check runs on every read.' },
      ],
    },
  ],
  takeaways: [
    'An immutable object is fixed when its constructor finishes: final class, private final fields, checked inputs, copied collections and no setters.',
    'A change to an immutable value makes a new object, so sharing one never needs a defensive copy.',
    'A record gives you an immutable value in one line; put your checks and copies in its compact constructor.',
  ],
  deeper: [
    {
      title: 'the classic immutable class, before records',
      blocks: [
        {
          kind: 'prose',
          md: 'Records arrived in Java 16. On older Java, write the class by hand: final class, private final fields, a validating constructor, accessors, and `equals`, `hashCode` and `toString` as in [lesson 1.4](/learn/m1/equals-hashcode). It is longer, but every rule is visible.',
        },
        { kind: 'code', files: unitFiles(`${U}/deeper-classic`), runnable: false, caption: 'MenuItem as a hand-written immutable class.' },
      ],
    },
    {
      title: 'final fields and thread safety',
      blocks: [
        {
          kind: 'prose',
          md: "Java's memory model makes a special promise about final fields: once a constructor finishes, every thread sees their values, without locks. The promise holds as long as the constructor does not hand `this` to other code before it ends. That is why `String` and `LocalDate` objects can be shared freely between threads, and why an immutable class is [[thread-safe]] by construction.",
        },
      ],
    },
    {
      title: 'what records can and cannot do',
      blocks: [
        {
          kind: 'prose',
          md: 'A record can implement interfaces, add methods and static factory methods, and override an accessor or `toString`. It cannot extend another class, because it already extends `java.lang.Record`, and it cannot declare extra instance fields. If you need hidden fields or a parent class, write a final class instead.',
        },
      ],
    },
    {
      title: 'when an object should stay mutable',
      blocks: [
        {
          kind: 'prose',
          md: 'An [[entity]] such as an `Order` that moves from placed to paid changes by nature. Keep that state private, change it only through methods that check the rules, and make the values inside it, such as `Money` and order lines, immutable. [Lesson 3.12](/learn/m3/minimizing-mutability) returns to this balance.',
        },
      ],
    },
  ],
  flashcards: [
    { front: 'What makes a class immutable?', back: 'A final class, private final fields, values checked in the constructor, collections copied into unmodifiable lists, and no setters.' },
    { front: 'Why do immutable objects never need defensive copies?', back: 'Nobody can change them, so sharing a reference is as safe as sharing a copy.' },
    { front: 'What does a record generate?', back: 'Private final fields, a canonical constructor, accessors, and equals, hashCode and toString.' },
    { front: 'What is a compact constructor?', back: 'A record constructor with no parameter list. It checks or replaces the parameters before Java assigns the fields.' },
    { front: 'Is a record with a List component immutable?', back: 'Only if the compact constructor copies the list with List.copyOf; otherwise the caller can still change it.' },
    { front: 'What does total.add(tip) do to a BigDecimal called total?', back: 'Nothing. BigDecimal is immutable: add returns a new BigDecimal, which you must keep.' },
    { front: 'LocalDate or java.util.Date: which is safe to share?', back: 'LocalDate, which is immutable. Date has setters, so a class that stores one must copy it.' },
  ],
  glossaryTerms: [
    'immutable',
    'mutable',
    'final-keyword',
    'final-class',
    'record',
    'compact-constructor',
    'canonical-constructor',
    'with-method',
    'unmodifiable-collection',
    'defensive-copy',
    'shallow-copy',
    'value-object',
    'entity',
    'reference',
    'thread-safe',
  ],
  related: ['references-aliasing', 'equals-hashcode', 'entities-value-objects', 'minimizing-mutability', 'sealed-pattern-matching'],
};

export default immutabilityRecordsLesson;
