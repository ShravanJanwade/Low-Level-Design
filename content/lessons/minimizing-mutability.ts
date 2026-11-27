import type { MemValue, ObjectMemoryPreset, StandardLesson, StateSpec, UmlDiagram } from '../types';
import { countTouched, unitFile, unitFiles, unitOutput } from '../java';

const U = 'lessons/lesson-3-12-minimizing-mutability';

const ORDER = ['OrderLine.java', 'Order.java', 'OrderStatus.java', 'Reorder.java', 'Till.java', 'MobileApp.java', 'OrderTest.java', 'PaidOrderTest.java', 'Main.java'];

const ref = (to: string): MemValue => ({ kind: 'ref', to });
const prim = (text: string): MemValue => ({ kind: 'prim', text });
const order = (id: string, lines: string, status: string) => ({
  id,
  type: 'Order',
  fields: [
    { name: 'lines', text: lines },
    { name: 'status', text: status },
  ],
});
const line = (id: string, quantity: number) => ({
  id,
  type: 'OrderLine',
  fields: [
    { name: 'drink', text: '"latte"' },
    { name: 'quantity', text: String(quantity) },
    { name: 'unitCents', text: '450' },
  ],
});
const monday = { name: 'monday', type: 'Order', value: ref('#1') };
const tuesday = { name: 'tuesday', type: 'Order', value: ref('#3') };

/** Step 1: "Order again" shares one mutable line between two orders. */
export const sharedLinePreset: ObjectMemoryPreset = {
  title: 'One mutable line, two orders',
  code: [
    'Order monday = new Order();',
    'monday.getLines().add(new OrderLine("latte", 1, 450));',
    'monday.setStatus(OrderStatus.PAID);',
    'Order tuesday = new Reorder().repeat(monday);',
    'tuesday.getLines().get(0).setQuantity(3);',
    'long mondayTotal = monday.totalCents();',
  ],
  steps: [
    { line: 0, stack: [monday], heap: [order('#1', '[]', 'OPEN')], caption: "Monday's order starts empty and open." },
    {
      line: 1,
      stack: [monday],
      heap: [order('#1', '[→ #2]', 'OPEN'), line('#2', 1)],
      caption: "One latte. The order's list holds a reference to the line, not a copy of it.",
    },
    {
      line: 2,
      stack: [monday],
      heap: [order('#1', '[→ #2]', 'PAID'), line('#2', 1)],
      caption: 'Ben pays 450 cents. Nothing about this order should ever change again.',
    },
    {
      line: 3,
      stack: [monday, tuesday],
      heap: [order('#1', '[→ #2]', 'PAID'), line('#2', 1), order('#3', '[→ #2]', 'OPEN')],
      caption: 'Order again copies the list but not the lines: both orders now point at the same OrderLine.',
    },
    {
      line: 4,
      stack: [monday, tuesday],
      heap: [order('#1', '[→ #2]', 'PAID'), line('#2', 3), order('#3', '[→ #2]', 'OPEN')],
      caption: 'Ben wants three lattes today. setQuantity changes the one shared line, so Monday changes too.',
    },
    {
      line: 5,
      stack: [monday, tuesday, { name: 'mondayTotal', type: 'long', value: prim('1350') }],
      heap: [order('#1', '[→ #2]', 'PAID'), line('#2', 3), order('#3', '[→ #2]', 'OPEN')],
      caption: "Monday's paid order now totals 1350 cents for a 450-cent payment: a sticky note anyone can rewrite.",
    },
  ],
};

/** Step 2: the same story with an immutable line. */
export const immutableLinePreset: ObjectMemoryPreset = {
  title: 'One immutable line, two orders',
  code: [
    'Order monday = new Order();',
    'monday.add(new OrderLine("latte", 1, 450));',
    'monday.pay();',
    'Order tuesday = new Reorder().repeat(monday);',
    'tuesday.changeQuantity("latte", 3);',
    'long mondayTotal = monday.totalCents();',
  ],
  steps: [
    { line: 0, stack: [monday], heap: [order('#1', '[]', 'OPEN')], caption: "Monday's order starts empty and open." },
    {
      line: 1,
      stack: [monday],
      heap: [order('#1', '[→ #2]', 'OPEN'), line('#2', 1)],
      caption: 'One latte, as an OrderLine record. Its fields are final, and it has no setters.',
    },
    {
      line: 2,
      stack: [monday],
      heap: [order('#1', '[→ #2]', 'PAID'), line('#2', 1)],
      caption: 'pay() checks that the order is open, then marks it paid.',
    },
    {
      line: 3,
      stack: [monday, tuesday],
      heap: [order('#1', '[→ #2]', 'PAID'), line('#2', 1), order('#3', '[→ #2]', 'OPEN')],
      caption: 'Again both orders point at one line. This time that is fine, because the line cannot change.',
    },
    {
      line: 4,
      stack: [monday, tuesday],
      heap: [order('#1', '[→ #2]', 'PAID'), line('#2', 1), order('#3', '[→ #4]', 'OPEN'), line('#4', 3)],
      caption: "changeQuantity asks the line for withQuantity(3), gets a new line, and swaps it into Tuesday's list. The shared line is untouched.",
    },
    {
      line: 5,
      stack: [monday, tuesday, { name: 'mondayTotal', type: 'long', value: prim('450') }],
      heap: [order('#1', '[→ #2]', 'PAID'), line('#2', 1), order('#3', '[→ #4]', 'OPEN'), line('#4', 3)],
      caption: 'Monday still totals 450. Sharing an immutable object is as safe as sharing a number.',
    },
  ],
};

/** Step 3: one mutable object with a small door, around immutable parts. */
const orderDiagram: UmlDiagram = {
  classes: [
    {
      id: 'order',
      name: 'Order',
      kind: 'class',
      x: 2,
      y: 2,
      fields: [
        { visibility: '-', name: 'lines', type: 'List<OrderLine>', isFinal: true },
        { visibility: '-', name: 'status', type: 'OrderStatus' },
      ],
      methods: [
        { visibility: '+', name: 'add', params: 'line: OrderLine', returns: 'void' },
        { visibility: '+', name: 'changeQuantity', params: 'drink: String, quantity: int', returns: 'void' },
        { visibility: '+', name: 'pay', params: '', returns: 'void' },
        { visibility: '+', name: 'cancel', params: '', returns: 'void' },
        { visibility: '+', name: 'lines', params: '', returns: 'List<OrderLine>' },
        { visibility: '+', name: 'totalCents', params: '', returns: 'long' },
      ],
    },
    {
      id: 'line',
      name: 'OrderLine',
      kind: 'record',
      x: 60,
      y: 2,
      fields: [
        { visibility: '-', name: 'drink', type: 'String', isFinal: true },
        { visibility: '-', name: 'quantity', type: 'int', isFinal: true },
        { visibility: '-', name: 'unitCents', type: 'long', isFinal: true },
      ],
      methods: [{ visibility: '+', name: 'withQuantity', params: 'newQuantity: int', returns: 'OrderLine' }],
    },
    {
      id: 'status',
      name: 'OrderStatus',
      kind: 'enum',
      x: 60,
      y: 22,
      fields: [],
      methods: [],
      constants: ['OPEN', 'PAID', 'CANCELLED'],
    },
  ],
  relations: [
    { id: 'r-lines', from: 'order', to: 'line', kind: 'aggregation', label: 'lines', toMultiplicity: '*' },
    { id: 'r-status', from: 'order', to: 'status', kind: 'association', navigable: true, label: 'status', toMultiplicity: '1' },
  ],
};

/** Step 4: the status changes only through pay() and cancel(). */
const statusMachine: StateSpec = {
  states: [
    { id: 'open', label: 'OPEN', x: 6, y: 4 },
    { id: 'paid', label: 'PAID', x: 36, y: 4 },
    { id: 'cancelled', label: 'CANCELLED', x: 6, y: 18 },
  ],
  initialAt: { x: 1.5, y: 6.5 },
  initial: 'open',
  transitions: [
    { id: 'pay', from: 'open', to: 'paid', event: 'pay()' },
    { id: 'cancel', from: 'open', to: 'cancelled', event: 'cancel()' },
  ],
  events: ['pay()', 'cancel()'],
  rejections: {
    'paid:pay()': 'Already paid. pay() checks the status first and throws IllegalStateException, so nobody is charged twice.',
    'paid:cancel()': 'A paid order needs a refund, not a cancel. cancel() refuses, and the status stays PAID.',
    'cancelled:pay()': 'A cancelled order cannot be paid. pay() refuses before anything changes.',
    'cancelled:cancel()': 'It is already cancelled, so cancel() refuses.',
  },
  description: 'An order is open until it is paid or cancelled, and only its own methods can move it.',
};

const before = unitFiles(`${U}/before`, { order: ORDER });
const beforeChanged = unitFiles(`${U}/before-changed`, { order: ORDER });
const after = unitFiles(`${U}/after`, { order: ORDER });
const afterChanged = unitFiles(`${U}/after-changed`, { order: ORDER });

export const minimizingMutabilityLesson: StandardLesson = {
  id: 'minimizing-mutability',
  module: 'm3',
  order: 12,
  number: '3.12',
  title: 'Minimizing mutability',
  idea: 'Make objects immutable by default so they are safe to share, and let the few things that must change do so only through a handful of named methods that check the rules.',
  minutes: 13,
  prerequisites: ['immutability-records', 'entities-value-objects', 'references-aliasing'],
  outcomes: [
    'Explain why immutable objects are simpler to reason about and safe to share, and spot bugs caused by shared mutable state.',
    'Keep the state that must change in one class, behind named methods such as `pay()` that check the current state.',
    'Measure how mutable a design is by counting the ways outside code can change it, and shrink that count.',
  ],
  analogy: {
    title: 'A signed contract, not a sticky note',
    body: 'A sticky note on the fridge can be rewritten by anyone, at any time, and nobody can tell what it said yesterday. A signed contract never changes: to change the deal, you sign an amendment, and the original stays in the file.\n\nIn code, a mutable object is the sticky note. An immutable object is the signed contract, and an entity that must change does so only through amendments it controls, such as `pay()`.',
  },
  pain: {
    story:
      'Daily Grind\'s app has an "Order again" button that starts a new order from a past one. `OrderLine` has a setter for its quantity, `Order` hands out its live list of lines, and anyone can call `setStatus` with any value. It works, and the tests pass.',
    code: unitFiles(`${U}/pain`, { order: ORDER }),
    changeRequest: '"A paid order is final: its drinks and quantities can no longer change."',
    hurts: [
      'Every class that edits lines must check the status first: the till, the app, and anything written later.',
      '"Order again" shares the same line objects, so editing Tuesday\'s order rewrites Monday\'s. Run the code: the paid Monday order now totals 1350 cents.',
      'Anyone can set the status back to OPEN, so "paid" means nothing until every caller has been checked.',
    ],
  },
  steps: [
    {
      title: 'A sticky note anyone can rewrite',
      md: "Ben paid 450 cents for one latte on Monday. On Tuesday he taps Order again and asks for three, and Monday's paid order changes too. Both orders hold a reference to the same `OrderLine`, so a change through one is a change to both. That is [[aliasing]], and a [[mutable]] object makes it dangerous.",
      diagram: { kind: 'visualizer', id: 'object-memory', preset: sharedLinePreset, caption: 'Step through "Order again" with a mutable line.' },
    },
    {
      title: 'Immutable parts are safe to share',
      md: 'Make `OrderLine` an [[immutable]] [[record]], as in [Immutability and records](/learn/m1/immutability-records). A new quantity means a new line from `withQuantity`, so the shared one can never change. Two orders can now point at the same line as safely as at the same number, with no copies and no surprises.',
      diagram: { kind: 'visualizer', id: 'object-memory', preset: immutableLinePreset, caption: 'The same story with an immutable line: a change makes a new object.' },
    },
    {
      title: 'One mutable object, behind a small door',
      md: 'Some things really do change: an order gets paid. Keep that change in one place, the `Order` [[entity]] from [Entities, value objects and services](/learn/m2/entities-value-objects), and keep its door small: private fields, no setters, and a `lines()` method that returns a copy. Everything around it, the lines and the status values, is immutable.',
      diagram: {
        kind: 'uml',
        diagram: orderDiagram,
        caption: 'Order is the only class with state that changes. OrderLine is a record and OrderStatus is an enum, so neither can change.',
        title: 'The controlled order and its immutable parts',
      },
    },
    {
      title: 'Change state through named methods',
      md: 'Instead of `setStatus(anything)`, the order offers `pay()` and `cancel()`. Each method checks the current state first, so an order cannot be paid twice or cancelled after payment. Fire the events and watch which ones the order refuses.',
      diagram: { kind: 'state', spec: statusMachine, caption: 'Only pay() and cancel() move an order, and only from OPEN.', title: 'An order’s status, changed only by its methods' },
      callout: {
        tone: 'intuition',
        md: 'A setter says how the data is stored; a named method says what happened. `pay()` can check, change several fields together and keep the order valid, while `setStatus(PAID)` trusts every caller to do all of that right.',
      },
    },
    {
      title: 'Count the ways things can change',
      md: 'Minimizing mutability is a count you can make. List every way outside code can change an object, then shrink the list: make the parts immutable, hide the rest, and guard each remaining door with a check. The fewer the ways in, the fewer places a rule has to live.',
      diagram: {
        kind: 'table',
        columns: ['How Monday’s order can change', 'Mutable design', 'Controlled design'],
        rows: [
          ['Change a quantity', 'Anyone holding the line calls setQuantity, even through another order', 'Only Order.changeQuantity, which refuses once the order is paid'],
          ['Add or remove a line', 'Anyone calls getLines().add or remove', 'Only Order.add; lines() hands out a copy'],
          ['Change the status', 'setStatus, to any value, in any order', 'pay() and cancel(), each checking the current status'],
          ['Places to update when a rule changes', 'Every caller', 'One class'],
        ],
        caption: 'Minimizing mutability means shrinking this list: fewer ways in, each one guarded.',
      },
    },
  ],
  example: {
    intro: 'Immutable lines, one mutable `Order` with a small door, and an "Order again" that shares lines safely. Turn on line notes for the reasoning behind each line.',
    files: unitFiles(`${U}/example`, { order: ORDER }),
    mainClass: 'dailygrind.orders.Main',
    lineNotes: {
      'dailygrind/orders/OrderLine.java:6': 'A record: final fields and no setters. Once built, a line can be shared by any number of orders.',
      'dailygrind/orders/OrderLine.java:19': 'A change makes a new line and leaves this one alone, like an amendment to a signed contract.',
      'dailygrind/orders/Order.java:9': 'The list is private and final. Only the methods below can put lines into it or swap them.',
      'dailygrind/orders/Order.java:13': 'A paid order is final. The rule lives here, so no caller can skip it.',
      'dailygrind/orders/Order.java:22': 'Copy-on-write: a new line replaces the old one in this order only. Any other holder of the old line is unaffected.',
      'dailygrind/orders/Order.java:30': 'A named method checks the current state before it changes anything. There is no setStatus to go around it.',
      'dailygrind/orders/Order.java:41': 'Callers get a read-only copy of the list, holding lines that cannot change.',
      'dailygrind/orders/Reorder.java:7': 'Sharing immutable lines needs no copies of the lines, only a new list for the new order.',
      'dailygrind/orders/Main.java:11': "Tuesday gets a new line with three lattes. Monday's line, shared until now, still says one.",
      'dailygrind/orders/Main.java:15': 'Monday is paid, so changing it is refused.',
    },
    output: unitOutput(`${U}/example`),
  },
  beforeAfter: {
    intro: 'Here are both versions with their tests: mutable lines with setters everywhere, and immutable lines with an `Order` that controls its own changes. Then the same change request lands on each.',
    changeRequest: '"A paid order is final: its drinks and quantities can no longer change."',
    before,
    beforeChanged,
    after,
    afterChanged,
    filesTouched: { before: countTouched(before, beforeChanged), after: countTouched(after, afterChanged) },
    summary:
      'Before, the rule edits `Till` and `MobileApp`, which each change lines, and `Reorder`, which must now copy every line so that editing a repeat cannot rewrite the paid original. After, it adds one check to `Order.java`: immutable lines were always safe to share, and the order’s methods are the only way in.',
  },
  exerciseId: 'minimizing-mutability-order-lines',
  visualizerIds: ['object-memory'],
  tryIt:
    "At Daily Grind's bar, the kitchen screen shares mutable order lines, and any screen can set an order's status to anything. Make `OrderLine` immutable, give `Order` a method for each status change, and make it refuse the changes its current status does not allow. Design checks confirm there are no setters left.",
  whenToUse: {
    useWhen: [
      'Objects are shared between orders, screens, caches or threads.',
      'A class describes a value, such as a line, an amount or an address, rather than something with a life of its own.',
      'An object does change, but only in a few named ways that have rules.',
    ],
    avoidWhen: [
      'An object changes constantly inside one method, such as a builder or a buffer; a local mutable object is fine there.',
      'A large structure changes in small pieces, and copying it on every change would cost too much.',
      'A framework at the edge of your design needs a no-argument constructor and setters.',
    ],
    costs: [
      'A new object for every change, which is usually cheap in modern Java but not free.',
      'Methods such as `withQuantity` for each kind of change you allow.',
      'Entities still need careful methods and checks; immutability does not remove every piece of state.',
    ],
    alternatives: [
      'Defensive copies on the way in and out, when you must keep a mutable type.',
      'Unmodifiable views such as `Collections.unmodifiableList`, when callers only need to read.',
      'A builder that is mutable while you assemble an object, then hands out an immutable one.',
    ],
  },
  inTheJdk: [
    {
      api: '`String` and `java.time.LocalDate`',
      explanation: 'Both are immutable, so the Java Development Kit (JDK) and your code can share them freely. `date.plusDays(1)` returns a new date and leaves the original alone, just like `withQuantity`.',
    },
    {
      api: '`List.copyOf` and `List.of`',
      explanation: 'They return unmodifiable lists, a good return value for a method such as `lines()`: callers can read the lines but cannot add or remove one.',
    },
    {
      api: '`Thread.start()`',
      explanation: 'A thread changes state only through its own methods. Calling `start()` a second time throws `IllegalThreadStateException`, the same kind of refusal as paying an order twice.',
    },
  ],
  interview: {
    whenToMention:
      'When you design value classes, such as money, order lines or coordinates, say that they will be immutable. When an entity must change, name the methods that change it and what each one checks, instead of offering setters.',
    sayItLikeThis: [
      "OrderLine is a value, so I'll make it an immutable record; changing a quantity gives a new line.",
      'Order is the one thing that changes, and only through pay(), cancel() and changeQuantity(), each of which checks the status.',
      "Because the lines are immutable, reordering can share them without copying.",
    ],
    followUps: [
      {
        q: "Isn't creating a new object for every change slow?",
        a: 'Usually not. Short-lived objects are cheap for the garbage collector, and immutability removes work elsewhere, such as defensive copies and locks. Measure before optimizing; if one hot spot really needs it, use a mutable builder there.',
      },
      {
        q: 'If Order must change, why not just add setters with checks?',
        a: 'A setter describes how the data is stored, not what happened. `pay()` names the event, checks the current status and can change several fields together, while `setStatus(PAID)` lets callers skip steps and pick any order of events.',
      },
      {
        q: 'How does immutability help with threads?',
        a: 'An immutable object, with final fields and no way to change after construction, can be shared between threads without locks. Only the few mutable objects need synchronization, so the hard part of concurrency shrinks to a small, known place.',
      },
    ],
    redFlags: [
      'Setters on every field by default.',
      'Getters that return internal mutable collections.',
      'Value objects, such as money or order lines, that can change after creation.',
      'A status field that any caller can set to any value.',
    ],
  },
  mistakes: [
    'Making the fields final but returning the internal list, so callers can still change the object.',
    'Sharing a mutable object between two owners, such as two orders, and changing it through one of them.',
    'Replacing `setStatus` with `pay()` but forgetting to check the current status inside it.',
    'Making everything immutable, including things that genuinely change, and then faking the change by passing copies around.',
    'Adding a with method for every field out of habit, when the domain never changes that field.',
  ],
  quiz: [
    {
      kind: 'predictOutput',
      id: 'mm-q1',
      prompt: 'Two lists each start with one line of quantity 1. What does this print?',
      snippetId: 'minimizing-mutability-shared-line',
      distractors: [
        'mutable: monday 1, tuesday 3\nimmutable: monday 1, tuesday 3',
        'mutable: monday 3, tuesday 3\nimmutable: monday 3, tuesday 3',
        'mutable: monday 1, tuesday 1\nimmutable: monday 1, tuesday 1',
      ],
      distractorWhy: [
        'new ArrayList<>(monday) copies the list, not the Line objects, so both lists share one mutable line.',
        'withQuantity builds a new FixedLine, and set swaps it into the tuesday list only. The shared one is untouched.',
        'tuesday.get(0).quantity = 3 really changes the shared Line, and set really replaces the element in the tuesday list.',
      ],
      why: 'Copying a list copies references. With a mutable element, one change shows up in both lists; with an immutable one, a change means a new object in one list only.',
    },
    {
      kind: 'single',
      id: 'mm-q2',
      prompt: 'Why is it safe for two orders to share one immutable `OrderLine`?',
      options: [
        { text: 'Nobody can change it after it is built, so neither order can surprise the other', correct: true, why: 'Sharing is only dangerous when the shared thing can change. A record cannot.' },
        { text: 'Java copies records automatically when they are shared', correct: false, why: 'References to records are copied, not the records. Sharing is safe because the object cannot change.' },
        { text: 'Records are stored on the stack instead of the heap', correct: false, why: 'Records are ordinary objects on the heap, shared by reference like any other object.' },
        { text: 'Each order locks the line before reading it', correct: false, why: 'No lock is needed: there is nothing to protect when nothing can change.' },
      ],
    },
    {
      kind: 'single',
      id: 'mm-q3',
      prompt: 'Which `Order` method is the best replacement for `setStatus(OrderStatus status)`?',
      options: [
        { text: '`pay()`, which checks the order is open and then marks it paid', correct: true, why: 'It names the event and checks the current state, so callers cannot skip steps or go backwards.' },
        { text: '`setStatus` with a comment asking callers to be careful', correct: false, why: 'A comment checks nothing. Any caller can still set any status in any order.' },
        { text: 'A public `status` field', correct: false, why: 'That is even more open than a setter: no code at all runs when it changes.' },
        { text: '`changeStatus(String newStatus)`', correct: false, why: 'A setter in disguise, now with typos possible. The order still cannot decide which moves are allowed.' },
      ],
    },
    {
      kind: 'multi',
      id: 'mm-q4',
      prompt: 'Which of these let outside code change an `Order` behind its back?',
      options: [
        { text: '`getLines()` returning the internal `ArrayList`', correct: true, why: 'Callers can add or remove lines directly, skipping every check.' },
        { text: 'A public `setStatus` method', correct: true, why: 'Any caller can move the order to any status, in any order.' },
        { text: 'Mutable `OrderLine` objects shared with another order', correct: true, why: 'A change made through the other order changes this one too.' },
        { text: '`lines()` returning `List.copyOf(lines)` of immutable records', correct: false, why: 'Callers get a read-only copy holding lines that cannot change, so the order is untouched.' },
        { text: 'A `pay()` method that checks the status first', correct: false, why: 'This is the controlled door: the order itself decides whether the change is allowed.' },
      ],
    },
    {
      kind: 'spotLines',
      id: 'mm-q5',
      prompt: 'In the original `Order`, click the two lines where it gives away control of its own state.',
      file: unitFile(`${U}/pain`, 'Order.java'),
      answerLines: [12, 20],
      why: {
        12: 'Hands out the live list, so any caller can add, remove or reach in and change lines.',
        20: 'Accepts any status at any time, so an order can be paid twice or go from PAID back to OPEN.',
      },
    },
  ],
  takeaways: [
    'Immutable objects can be shared freely: nobody can change them under you, and they need no copies or locks.',
    'Keep the state that must change in a few entities, behind named methods that check the current state.',
    'Minimize mutability by counting the ways outside code can change an object, and shrinking that list.',
  ],
  deeper: [
    {
      title: 'how far to go',
      blocks: [
        {
          kind: 'prose',
          md: 'Joshua Bloch’s *Effective Java* puts it plainly: classes should be immutable unless there is a very good reason to make them mutable, and a class that must be mutable should limit its mutability as much as possible. In practice, make every field final unless it must change, keep the number of states small, and give each change a named method.',
        },
      ],
    },
    {
      title: 'thread safety',
      blocks: [
        {
          kind: 'prose',
          md: 'An immutable object with final fields is [[thread-safe]] once its constructor finishes: the Java memory model guarantees other threads see the final values, provided the constructor does not leak `this`. In this design only `Order` has state that changes, so only `Order` needs locking, for example with `synchronized` methods, if several threads share one order.',
        },
      ],
    },
    {
      title: 'copy-on-write, the general pattern',
      blocks: [
        {
          kind: 'prose',
          md: 'Replacing a value instead of changing it in place is called [[copy-on-write]]. The JDK’s `CopyOnWriteArrayList` applies it to a whole list: every change builds a new array, so readers never see a half-made change. It suits lists that are read far more often than they change, such as a list of listeners.',
        },
      ],
    },
    {
      title: 'modern Java and the classic form',
      blocks: [
        {
          kind: 'prose',
          md: 'Records, standard since Java 16, make an immutable value one line long. Before them, you wrote a final class with private final fields, a constructor that validates and copies, accessors, and `equals`, `hashCode` and `toString`, as lesson 1.5 shows. A [[with method]] such as `withQuantity` works the same way in both forms.',
        },
      ],
    },
  ],
  flashcards: [
    { front: 'Why are immutable objects safe to share?', back: 'Nobody can change them after construction, so no owner can surprise another.' },
    { front: 'What does copying a List of mutable objects copy?', back: 'Only the references. Both lists still share the same element objects.' },
    { front: 'How does an immutable OrderLine change its quantity?', back: 'It does not. withQuantity returns a new line, and the order swaps it into its own list.' },
    { front: 'What should replace setStatus?', back: 'Named methods such as pay() and cancel() that check the current status before they change it.' },
    { front: 'How do you measure mutability?', back: 'Count the ways outside code can change an object, then shrink that list.' },
    { front: 'When is mutability still the right choice?', back: 'For things that really change, such as an order’s status, or a local builder, kept small and behind methods.' },
    { front: 'Why are immutable objects thread-safe?', back: 'Their final fields never change after construction, so there is nothing for threads to race on.' },
  ],
  glossaryTerms: [
    'immutable',
    'mutable',
    'aliasing',
    'reference',
    'record',
    'with-method',
    'value-object',
    'entity',
    'defensive-copy',
    'unmodifiable-collection',
    'copy-on-write',
    'state-machine',
    'illegal-state-exception',
    'thread-safe',
    'encapsulation',
  ],
  related: ['immutability-records', 'entities-value-objects', 'design-by-contract', 'state', 'thread-safe-classes', 'enums-with-behavior'],
};

export default minimizingMutabilityLesson;
