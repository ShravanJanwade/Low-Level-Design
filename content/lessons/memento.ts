import type { PatternScenePreset, StandardLesson, UmlDiagram } from '../types';
import { countTouched, unitFile, unitFiles, unitOutput } from '../java';

const U = 'lessons/lesson-7-9-memento';

/** The Memento structure: Cart saves itself into a sealed Cart.Snapshot that CartHistory keeps. */
export const mementoDiagram: UmlDiagram = {
  classes: [
    {
      id: 'cart',
      name: 'Cart',
      kind: 'class',
      x: 2,
      y: 2,
      fields: [
        { visibility: '-', name: 'items', type: 'List<String>', isFinal: true },
        { visibility: '-', name: 'couponCode', type: 'String' },
      ],
      methods: [
        { visibility: '+', name: 'add', params: 'item: String', returns: '' },
        { visibility: '+', name: 'applyCoupon', params: 'code: String', returns: '' },
        { visibility: '+', name: 'save', params: '', returns: 'Snapshot' },
        { visibility: '+', name: 'restore', params: 'snapshot: Snapshot', returns: '' },
      ],
    },
    {
      id: 'snapshot',
      name: 'Cart.Snapshot',
      kind: 'class',
      x: 56,
      y: 2,
      fields: [
        { visibility: '-', name: 'items', type: 'List<String>', isFinal: true },
        { visibility: '-', name: 'couponCode', type: 'String', isFinal: true },
      ],
      methods: [{ visibility: '-', name: 'Snapshot', params: 'items, couponCode', returns: '' }],
    },
    {
      id: 'history',
      name: 'CartHistory',
      kind: 'class',
      x: 56,
      y: 28,
      fields: [{ visibility: '-', name: 'undoStack', type: 'Deque<Snapshot>', isFinal: true }],
      methods: [
        { visibility: '+', name: 'save', params: 'cart: Cart', returns: '' },
        { visibility: '+', name: 'undo', params: 'cart: Cart', returns: 'boolean' },
      ],
    },
  ],
  relations: [
    { id: 'creates', from: 'cart', to: 'snapshot', kind: 'dependency', label: 'creates and reads' },
    { id: 'keeps', from: 'history', to: 'snapshot', kind: 'association', navigable: true, label: 'undoStack', toMultiplicity: '0..*' },
    { id: 'asks', from: 'history', to: 'cart', kind: 'dependency', label: 'save() and restore()' },
  ],
  stages: [
    { caption: 'Cart, the originator, owns the state worth saving and can save and restore itself.', add: ['cart'], focus: ['cart'] },
    { caption: 'Cart.Snapshot, the memento, is a frozen copy that only Cart creates and reads.', add: ['snapshot', 'creates'], focus: ['snapshot', 'creates'] },
    { caption: 'CartHistory, the caretaker, keeps snapshots on a stack and never looks inside them.', add: ['history', 'keeps', 'asks'], focus: ['history'] },
  ],
};

/** Two saves and two undos, matching the example's Main. */
export const mementoTimelineScene: PatternScenePreset = {
  title: 'Saving and restoring a cart',
  nodes: [
    { id: 'cart', label: 'cart : Cart', lines: ['items: [latte]', 'coupon: none'], x: 2, y: 6 },
    { id: 'history', label: 'history : CartHistory', lines: ['snapshots: 0'], x: 2, y: 25 },
    { id: 'stack', kind: 'lane', label: 'undoStack, oldest to newest', x: 34, y: 4, w: 46, h: 15 },
    { id: 's1', kind: 'item', label: 's1 : Snapshot', lines: ['fields: private'], x: 37, y: 8 },
    { id: 's2', kind: 'item', label: 's2 : Snapshot', lines: ['fields: private'], x: 59, y: 8 },
    { id: 'newest', kind: 'pointer', label: 'newest', x: 37, y: 15 },
    { id: 'note', kind: 'note', label: 'Only Cart can read inside a snapshot.', x: 34, y: 22 },
  ],
  links: [{ id: 'keeps', from: 'history', to: 'stack' }],
  steps: [
    {
      caption: 'Before the next change, history asks the cart for a snapshot. The cart copies its own fields into s1 and hands it back, and history pushes it onto its stack.',
      code: 'history.save(cart);',
      add: ['s1', 'newest'],
      update: { history: { lines: ['snapshots: 1'] } },
      signals: [
        { path: ['history', 'cart'], label: 'save()' },
        { path: ['cart', 'history', 's1'], label: 's1', back: true, wave: 1 },
      ],
    },
    {
      caption: 'The customer adds a muffin. Snapshot s1 still holds the old list, because save() stored a copy, not the live one.',
      code: 'cart.add("muffin");',
      update: { cart: { lines: ['items: [latte, muffin]', 'coupon: none'] } },
      focus: ['s1'],
    },
    {
      caption: 'Before the coupon goes on, history saves again. The new snapshot, s2, lands on top of the stack.',
      code: 'history.save(cart);',
      add: ['s2'],
      update: { history: { lines: ['snapshots: 2'] }, newest: { x: 59 } },
      signals: [
        { path: ['history', 'cart'], label: 'save()' },
        { path: ['cart', 'history', 's2'], label: 's2', back: true, wave: 1 },
      ],
    },
    {
      caption: 'The coupon goes through applyCoupon, which checks the cart’s rule. No setter exists that could skip it.',
      code: 'cart.applyCoupon("WELCOME10");',
      update: { cart: { lines: ['items: [latte, muffin]', 'coupon: WELCOME10'] } },
      badges: { cart: 'rule checked' },
    },
    {
      caption: 'Undo pops s2 and passes it back to the cart. Only Cart can read inside it, so the cart restores its own fields.',
      code: 'history.undo(cart);',
      update: { cart: { lines: ['items: [latte, muffin]', 'coupon: none'] }, history: { lines: ['snapshots: 1'] }, s2: { ghost: true }, newest: { x: 37 } },
      signals: [
        { path: ['s2', 'history'], label: 'pop()', back: true },
        { path: ['history', 'cart'], label: 'restore(s2)', wave: 1 },
      ],
      badges: { history: 'never reads s2' },
    },
    {
      caption: 'The second undo restores s1: back to a single latte, the moment of the first save.',
      code: 'history.undo(cart);',
      remove: ['s2', 'newest'],
      update: { cart: { lines: ['items: [latte]', 'coupon: none'] }, history: { lines: ['snapshots: 0'] }, s1: { ghost: true } },
      signals: [
        { path: ['s1', 'history'], label: 'pop()', back: true },
        { path: ['history', 'cart'], label: 'restore(s1)', wave: 1 },
      ],
    },
    {
      caption: 'The stack is empty, so undo returns false and leaves the cart alone.',
      code: 'history.undo(cart); // false',
      remove: ['s1'],
      badges: { history: 'returns false' },
    },
  ],
};

const SNAPSHOT_ORDER = ['Cart.java', 'CartHistory.java', 'CartHistoryTest.java'];

const before = unitFiles(`${U}/before`, { order: SNAPSHOT_ORDER });
const beforeChanged = unitFiles(`${U}/before-changed`, { order: SNAPSHOT_ORDER });
const after = unitFiles(`${U}/after`, { order: SNAPSHOT_ORDER });
const afterChanged = unitFiles(`${U}/after-changed`, { order: SNAPSHOT_ORDER });

export const mementoLesson: StandardLesson = {
  id: 'memento',
  module: 'm7',
  order: 9,
  number: '7.9',
  title: 'Memento, or saving and restoring state without exposing it',
  idea: 'Memento lets an object save its state into a sealed snapshot that only it can read, so other code can keep snapshots for undo without seeing inside them.',
  minutes: 12,
  prerequisites: ['encapsulation', 'references-aliasing', 'command'],
  outcomes: [
    'Let an object save and restore its own state through a snapshot no other class can read.',
    'Build an undo history that stores snapshots without reading them, and bound its memory.',
    'Choose between Memento and Command for undo, and explain the choice in an interview.',
  ],
  analogy: {
    title: 'Save points in a game',
    body: 'A video game lets you save before the boss fight. The save file holds everything needed to put you back: your health, your items, where you stood. You can keep many save slots, but you never edit a save file by hand; you hand it back to the game, and only the game knows how to read it.',
  },
  pain: {
    story:
      "Daily Grind's ordering app needs undo: a customer adds a muffin by mistake and wants it gone. `CartHistory` does the job by copying each field of `Cart` before every change and writing the fields back on undo. It works, and the tests pass. To make that possible, `Cart` grew [[getter-setter|getters and setters]] whose only job is undo.",
    code: unitFiles(`${U}/pain`, { order: ['Cart.java', 'CartHistory.java', 'Main.java'] }),
    changeRequest: '"Customers can now add a tip, and undo must bring the old tip back too."',
    hurts: [
      'Every new field in `Cart` needs a new stack in `CartHistory`, so the tip edits two classes that should not know about each other.',
      '`replaceItems` and `setCouponCode` are public, so any class can skip the cart’s rules: run the code and the second line shows an empty cart holding a staff coupon.',
      '`CartHistory` depends on the shape of `Cart`. Rename a field or change its type, and undo breaks with it.',
    ],
  },
  steps: [
    {
      title: 'Let the object save itself',
      md: 'Who knows everything a cart needs to come back to an earlier moment? The cart itself. So instead of letting another class copy its fields, the cart makes a snapshot of itself. That snapshot is a [[memento-pattern|memento]], and the cart, the object whose state it saves, is the [[originator]].',
      diagram: { kind: 'uml', diagram: mementoDiagram, stage: 0, caption: 'Cart gains two methods: save() returns a snapshot, and restore() takes one back.', title: 'Cart as the originator' },
    },
    {
      title: 'Seal the snapshot',
      md: '`Cart.Snapshot` is a class nested inside `Cart`, with private fields and a private constructor. Java lets an outer class read the private members of a class nested in it, so `Cart` can fill and read a snapshot while every other class sees a type with nothing to call. The cart’s [[encapsulation]] holds even while its state travels.',
      diagram: { kind: 'uml', diagram: mementoDiagram, stage: 1, caption: 'Cart creates and reads Cart.Snapshot; no other class can look inside.', title: 'Cart.Snapshot as the memento' },
      callout: {
        tone: 'mistake',
        md: 'A [[record]] looks like the perfect snapshot, but its accessors are public, so any class could read the saved state. Keep the memento a final class with private members, and copy mutable fields such as the list with `List.copyOf`.',
      },
    },
    {
      title: 'Give the history only snapshots',
      md: '`CartHistory` is the [[caretaker]]: it decides when to save and when to undo, and it keeps the snapshots on a [[deque|stack]]. It calls `cart.save()` before a change and `cart.restore(snapshot)` on undo, and nothing else. A new field in `Cart` now changes `Cart` and its snapshot, never the history.',
      diagram: { kind: 'uml', diagram: mementoDiagram, stage: 2, caption: 'The full structure: originator, memento and caretaker.', title: 'CartHistory as the caretaker' },
    },
    {
      title: 'Watch save and undo run',
      md: 'Step through two saves and two undos. The stack grows along the lane as the cart saves, then shrinks as undo hands each snapshot back. Notice that the history passes snapshots around without ever reading one.',
      diagram: { kind: 'visualizer', id: 'memento-timeline', preset: mementoTimelineScene, caption: 'Snapshots are saved along a stack and restored by the cart that made them.' },
    },
  ],
  example: {
    intro: 'Three files: the cart with its nested snapshot, the history, and a driver that saves twice and undoes until the stack is empty. Turn on line notes for the reasoning behind each choice.',
    files: unitFiles(`${U}/example`, { order: ['Cart.java', 'CartHistory.java', 'Main.java'] }),
    mainClass: 'dailygrind.cart.Main',
    lineNotes: {
      'dailygrind/cart/Cart.java:9': 'The state worth saving stays private. No getter or setter exists for the sake of undo.',
      'dailygrind/cart/Cart.java:17': 'The coupon rule. With no setter around, no other class can skip this check.',
      'dailygrind/cart/Cart.java:28': 'List.copyOf makes an unmodifiable copy, so later changes to the cart cannot reach into the snapshot.',
      'dailygrind/cart/Cart.java:34': 'Cart may read the snapshot’s private field: Java gives an outer class access to the private members of its nested classes.',
      'dailygrind/cart/Cart.java:39': 'Public, so other classes can hold a snapshot. Everything inside it is private.',
      'dailygrind/cart/Cart.java:43': 'A private constructor: only Cart can make snapshots.',
      'dailygrind/cart/CartHistory.java:9': 'The caretaker keeps snapshots on a stack, newest first. It knows the type and nothing about the fields.',
      'dailygrind/cart/CartHistory.java:12': 'Saving is one call. The cart decides what goes into its snapshot.',
      'dailygrind/cart/CartHistory.java:20': 'Undo hands the newest snapshot back to the cart that made it.',
      'dailygrind/cart/Main.java:10': 'Save before each change, so undo always has a moment to return to.',
      'dailygrind/cart/Main.java:20': 'With the stack empty, undo returns false instead of throwing.',
    },
    output: unitOutput(`${U}/example`),
  },
  beforeAfter: {
    intro: 'Here is undo written both ways, each with its tests: a history that copies the cart’s fields, and a cart that saves itself into a sealed snapshot. Then the same change request lands on each.',
    changeRequest: '"Add a tip to the cart, and make undo bring the old tip back."',
    before,
    beforeChanged,
    after,
    afterChanged,
    filesTouched: { before: countTouched(before, beforeChanged), after: countTouched(after, afterChanged) },
    summary:
      'Before, the tip edits `Cart`, `CartHistory` and the test: the cart gains a getter and a setter, and the history gains a third stack. After, it edits `Cart`, whose snapshot gains one field, and the test. `CartHistory` stays exactly as it was.',
  },
  exerciseId: 'memento-cart-history',
  visualizerIds: ['memento-timeline'],
  tryIt:
    'This cart counts cups per drink and holds a tip. Give it `save()` and `restore()` through a sealed `Cart.Snapshot`, then build a `CartHistory` that keeps only the newest snapshots up to its limit. Design checks confirm that nothing outside `Cart` can read a snapshot; the animation replays the lesson’s saves and undos.',
  whenToUse: {
    useWhen: [
      'You need undo, rollback or checkpoints, such as an editor, a game, a form wizard or a transaction.',
      'Saving the whole state is cheap enough, and restoring it is simpler than reversing each change.',
      'The state should stay private, so outside code must not copy it field by field.',
    ],
    avoidWhen: [
      'The state is large and changes a little at a time, such as a long document. Store the changes, as Command does, or store differences.',
      'Every change already has an easy inverse, such as add and remove. Undo through commands is lighter.',
      'The object is [[immutable]]. Every old version is already a snapshot, so keep the old objects.',
    ],
    costs: [
      'Memory: every snapshot is a full copy, so a long history needs a limit.',
      'The copy must be deep enough. A mutable list shared with the live object changes the snapshot behind your back.',
      'A snapshot class per originator, plus a history to manage.',
    ],
    alternatives: [
      'Command with an undo method, which stores what changed instead of everything.',
      'Immutable objects kept in a list, where each version is its own snapshot.',
      'Serialization to bytes or JSON, when snapshots must outlive the program.',
    ],
    comparison: {
      caption: 'Three ways to undo, compared on what they store and what they cost.',
      columns: ['Approach', 'Stores', 'Memory per step', 'Encapsulation'],
      rows: [
        ['History copies fields', 'Every field, read through getters', 'A full copy', 'Broken: setters open to all'],
        ['Memento', 'A sealed snapshot the object made', 'A full copy', 'Kept: only the originator reads it'],
        ['Command with undo', 'The change and how to reverse it', 'Just the change', 'Kept, but each command needs an inverse'],
      ],
    },
  },
  inTheJdk: [
    {
      api: '`javax.swing.undo.StateEditable` and `StateEdit`',
      explanation: 'In the Java Development Kit (JDK), an object that implements `StateEditable` writes its own state into a `Hashtable` in `storeState` and reads it back in `restoreState`. A `StateEdit` holds the states from before and after an edit and hands them back to the object on undo and redo.',
    },
    {
      api: '`java.io.Serializable`, with private `writeObject` and `readObject`',
      explanation: 'Serialization turns an object’s state into bytes that can be stored and turned back into an object later. A class can write its own `writeObject` and `readObject` methods to decide what goes into the bytes, just as an originator decides what goes into its memento.',
    },
  ],
  interview: {
    whenToMention:
      'Bring Memento up when a prompt asks for undo, rollback or checkpoints: a text editor with undo, a key-value store with transactions, a game with save points. Mention it while you decide who owns the state and who keeps the history, and say how you will bound memory.',
    sayItLikeThis: [
      '`Cart` will save itself into a `Snapshot` that only it can read, and `CartHistory` keeps those snapshots on a stack, so undo needs no getters or setters on the cart.',
      'Snapshots are full copies, so I’ll cap the history at, say, fifty entries and drop the oldest.',
      'If the state were large, I’d switch to commands that know how to undo themselves, and store only the change.',
    ],
    followUps: [
      {
        q: 'How do you stop snapshots from using too much memory?',
        a: 'Cap the history and drop the oldest entries, store differences instead of full copies, or switch to Command so each step stores only what changed. Immutable data helps too, because snapshots can share the parts that did not change.',
      },
      {
        q: 'Memento or Command for undo?',
        a: 'Command stores an operation and its inverse, which is small but needs an inverse for every change. Memento stores the whole state, which is simple and always exact but costs memory. Many editors combine them: a command keeps a memento when its change has no easy inverse.',
      },
      {
        q: 'How would you add redo?',
        a: 'Keep a second stack. Undo saves the current state onto the redo stack before restoring, and redo does the reverse. Any new change clears the redo stack, because that old future no longer applies.',
      },
    ],
    redFlags: [
      'A caretaker that reads or writes the originator’s fields.',
      'Snapshots that share mutable objects with the live state.',
      'An unbounded history and no word about memory.',
    ],
  },
  mistakes: [
    'Storing the live list in the snapshot. When the cart changes, the snapshot changes with it; copy mutable fields with `List.copyOf` or a [[deep-copy|deep copy]].',
    'Using a record as the memento. Its accessors are public, so every class can read the saved state.',
    'Adding public setters "just for undo". They let any class skip the object’s rules; restore through one method that takes a snapshot.',
    'Keeping every snapshot forever. Cap the history, or store changes instead of whole copies.',
  ],
  quiz: [
    {
      kind: 'predictOutput',
      id: 'mmt-q1',
      prompt: 'One snapshot keeps the list it was given; the other keeps a copy. What does the program print?',
      snippetId: 'memento-shared-list',
      distractors: ['[latte]\n[latte]', '[latte, muffin]\n[latte, muffin]', '[latte]\n[latte, muffin]'],
      distractorWhy: [
        'A record stores the reference it receives. `shared` points at the same list as `cart`, so it sees the muffin.',
        '`List.copyOf` made a separate list before the muffin was added, so `copied` still holds only the latte.',
        'It is the other way around: the shared list sees the change, and the copy does not.',
      ],
      why: '`shared` holds the same list object as `cart`, so the muffin shows up in it. `copied` holds a copy taken before the change. That is why a memento must copy mutable fields.',
    },
    {
      kind: 'single',
      id: 'mmt-q2',
      prompt: 'Which classes can read the fields inside a `Cart.Snapshot`?',
      options: [
        { text: 'Only `Cart`, the class it is nested in', correct: true, why: 'The fields and the constructor are private. Java gives the enclosing class access to them, and no other class.' },
        { text: '`CartHistory`, because it stores the snapshots', correct: false, why: 'The caretaker holds snapshots as opaque objects. If it could read them, it would depend on the cart’s fields again.' },
        { text: 'Any class in the `dailygrind.cart` package', correct: false, why: 'That would be package-private access. These members are private, which is narrower.' },
        { text: 'Any class that holds a reference to the snapshot', correct: false, why: 'A reference lets you keep and pass the object around, not read its private fields.' },
      ],
    },
    {
      kind: 'single',
      id: 'mmt-q3',
      prompt: 'Why is `Cart.Snapshot` a final class with private fields instead of a record?',
      options: [
        { text: 'A record’s accessors are public, so any class could read the saved state.', correct: true, why: 'Records are built for transparent data. A memento must be opaque to everyone except its originator.' },
        { text: 'A record cannot be nested inside another class.', correct: false, why: 'It can: a record may be a nested type, and it is implicitly static.' },
        { text: 'A record cannot hold a `List` field.', correct: false, why: 'A record component can have any type, including `List`.' },
        { text: 'A record is slower to create than a class.', correct: false, why: 'Speed is not the issue here; the public accessors are.' },
      ],
    },
    {
      kind: 'single',
      id: 'mmt-q4',
      prompt: 'A drawing app saves a full snapshot of a large canvas before every brush stroke, and memory keeps growing. What is the best first fix?',
      options: [
        { text: 'Cap the history, and store each stroke as a command that can undo itself', correct: true, why: 'A cap bounds memory, and a stroke is a small change with an easy inverse, which is what Command stores.' },
        { text: 'Make the snapshot fields public so they can be compressed', correct: false, why: 'Opening the snapshot breaks encapsulation and does nothing for memory on its own.' },
        { text: 'Save only when the app closes', correct: false, why: 'Then undo could only go back to the last session, which is not undo.' },
        { text: 'Keep the canvas in a static field that every snapshot shares', correct: false, why: 'Shared mutable state means every snapshot shows the current canvas, so undo restores nothing.' },
      ],
    },
    {
      kind: 'spotLines',
      id: 'mmt-q5',
      prompt: 'This caretaker works, but it breaks the cart’s encapsulation. Click the lines that read or write the cart’s state directly.',
      file: unitFile(`${U}/pain`, 'CartHistory.java'),
      answerLines: [13, 14, 21, 22],
      why: {
        13: 'It reads the items through a getter, so the history depends on how the cart stores them.',
        14: 'It reads the coupon code, a second field the history now has to know about.',
        21: '`replaceItems` is a public setter that exists only for undo, and any class can call it.',
        22: '`setCouponCode` skips the coupon rule in `applyCoupon`, which is how the empty cart got a coupon.',
      },
    },
  ],
  takeaways: [
    'Memento lets an object save its own state into a snapshot that only it can read.',
    'The caretaker keeps snapshots and hands them back; it never looks inside.',
    'Copy mutable state into the snapshot and bound the history, because every snapshot costs memory.',
  ],
  deeper: [
    {
      title: 'Memento and Command, side by side',
      blocks: [
        {
          kind: 'prose',
          md: 'Both patterns give you undo. A [[command-pattern|command]] remembers the change, such as "add a muffin", and knows how to reverse it, so each step costs little memory. A memento remembers the whole state, so undo is always exact but each step costs a full copy. Text editors often use commands for typing and keep a memento for changes with no easy inverse, such as a find-and-replace across a whole file.',
        },
      ],
    },
    {
      title: 'redo and a bounded history',
      blocks: [
        {
          kind: 'prose',
          md: 'Redo needs a second stack. On undo, save the current state onto the redo stack before restoring; on redo, do the reverse; on any new change, clear the redo stack. A bounded history drops the oldest snapshot from the bottom of the [[deque]], which `ArrayDeque.removeLast()` does in constant time.',
        },
      ],
    },
    {
      title: 'thread safety',
      blocks: [
        {
          kind: 'prose',
          md: 'A snapshot with final fields and an unmodifiable list is [[immutable]], so it is [[thread-safe]] and can be shared freely. `Cart` and `CartHistory` are not: two threads saving and undoing at once could interleave their pushes and pops. Give each customer session its own cart and history, or guard both with one lock.',
        },
      ],
    },
    {
      title: 'immutable objects, the narrow interface, and the classic form',
      blocks: [
        {
          kind: 'prose',
          md: 'If `Cart` were immutable, every change would return a new cart, and the history could keep the old carts: each version is its own memento, and records make such classes short. Another common shape is an empty public interface, say `CartMemento`, implemented by a private nested record. The caretaker sees only the interface, and the cart casts it back when it restores.',
        },
        {
          kind: 'prose',
          md: '`List.copyOf` arrived in Java 10. The classic form, which you will still see in older code, is `Collections.unmodifiableList(new ArrayList<>(items))`: copy first, then wrap the copy so nobody can change it.',
        },
        {
          kind: 'callout',
          tone: 'simplification',
          md: 'This lesson keeps snapshots in memory for one session. An app that must survive a restart would serialize them, and an app with large documents would store changes rather than full copies.',
        },
      ],
    },
  ],
  flashcards: [
    { front: 'What problem does the Memento pattern solve?', back: 'Saving and restoring an object’s state, for undo or rollback, without exposing its fields to the code that keeps the history.' },
    { front: 'Name the three roles in Memento.', back: 'The originator saves and restores itself, the memento holds the saved state, and the caretaker keeps mementos without reading them.' },
    { front: 'How do you make a memento opaque in Java?', back: 'Nest it in the originator as a final class with private fields and a private constructor. Only the outer class can read it.' },
    { front: 'Why not use a record as a memento?', back: 'Its accessors are public, so any class could read the saved state.' },
    { front: 'What must a snapshot do with a mutable list?', back: 'Copy it, for example with List.copyOf. Otherwise later changes to the original show up in the snapshot.' },
    { front: 'Memento versus Command for undo?', back: 'Memento stores the whole state; Command stores the change and its inverse. Memento is simpler, Command uses less memory.' },
    { front: 'Name a Memento in the JDK.', back: 'javax.swing.undo.StateEditable, which stores and restores its own state for a StateEdit. Serializable classes with writeObject and readObject work the same way.' },
  ],
  glossaryTerms: [
    'memento-pattern',
    'originator',
    'caretaker',
    'encapsulation',
    'getter-setter',
    'record',
    'deque',
    'deep-copy',
    'aliasing',
    'immutable',
    'thread-safe',
    'command-pattern',
    'design-pattern',
  ],
  related: ['command', 'prototype', 'encapsulation', 'references-aliasing', 'immutability-records', 'state'],
};

export default mementoLesson;
