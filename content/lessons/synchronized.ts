import type { StandardLesson, StateSpec, ThreadTimelinePreset, UmlDiagram } from '../types';
import { countTouched, unitFiles, unitOutput } from '../java';

const U = 'lessons/lesson-9-4-synchronized';

/** Step 1: the card guards itself; the till only calls it. */
const giftCardDiagram: UmlDiagram = {
  classes: [
    {
      id: 'till',
      name: 'Till',
      kind: 'class',
      x: 2,
      y: 2,
      fields: [{ visibility: '-', name: 'printer', type: 'ReceiptPrinter', isFinal: true }],
      methods: [{ visibility: '+', name: 'charge', params: 'card: GiftCard, cents: long', returns: 'String' }],
    },
    {
      id: 'printer',
      name: 'ReceiptPrinter',
      kind: 'class',
      x: 56,
      y: 2,
      fields: [],
      methods: [{ visibility: '+', name: 'print', params: 'card, paid, left', returns: 'String' }],
    },
    {
      id: 'card',
      name: 'GiftCard',
      kind: 'class',
      x: 2,
      y: 22,
      fields: [
        { visibility: '-', name: 'number', type: 'String', isFinal: true },
        { visibility: '-', name: 'balanceCents', type: 'long' },
        { visibility: '-', name: 'history', type: 'List<String>', isFinal: true },
      ],
      methods: [
        { visibility: '+', name: 'topUp', params: 'cents: long', returns: 'void' },
        { visibility: '+', name: 'pay', params: 'cents: long', returns: 'long' },
        { visibility: '+', name: 'balanceCents', params: '', returns: 'long' },
        { visibility: '+', name: 'history', params: '', returns: 'List<String>' },
        { visibility: '-', name: 'record', params: 'entry: String', returns: 'void' },
      ],
    },
  ],
  relations: [
    { id: 'r-printer', from: 'till', to: 'printer', kind: 'association', navigable: true, label: 'printer', toMultiplicity: '1', field: 'printer' },
    { id: 'r-charges', from: 'till', to: 'card', kind: 'dependency', label: 'charges', field: 'card' },
  ],
};

/** Step 2: the phone app holds the card's lock; the till blocks until it is released. */
export const giftCardLockTimeline: ThreadTimelinePreset = {
  title: 'A top-up and a payment, one card lock',
  threads: [
    { id: 'phone', label: 'phone app' },
    { id: 'till', label: 'till' },
  ],
  locks: [{ id: 'card', label: 'card' }],
  shared: [{ id: 'balance', label: 'balance', value: '500' }],
  steps: [
    { thread: 'phone', action: 'lock(card)', owner: { card: 'phone' }, caption: 'The phone app calls topUp(300), a synchronized method, and takes the card’s lock.' },
    { thread: 'till', action: 'lock(card)', states: { till: 'blocked' }, caption: 'The till calls pay(450) on the same card. The lock is taken, so the till blocks; it cannot even read the balance yet.' },
    { thread: 'phone', action: 'balance += 300', shared: { balance: '800' }, caption: 'Holding the lock, the phone app tops up. No other thread can touch the card.' },
    { thread: 'phone', action: 'unlock', owner: { card: null }, caption: 'topUp() returns, and returning releases the lock.' },
    { thread: 'till', action: 'lock(card)', owner: { card: 'till' }, caption: 'The till wakes, takes the lock, and sees 800, the balance the phone app left.' },
    { thread: 'till', action: 'check 800 ≥ 450', caption: 'The check and the payment now run with no gap: nothing else can change the balance in between.' },
    { thread: 'till', action: 'balance -= 450', shared: { balance: '350' }, caption: 'The till takes the payment while it still holds the lock.' },
    {
      thread: 'till',
      action: 'unlock',
      owner: { card: null },
      states: { phone: 'done' },
      note: 'no update lost',
      caption: 'pay() returns and releases the lock. Both changes count, one after the other, never mixed.',
    },
  ],
};

/** Step 3: the till takes the card's lock twice, and frees it on the last return. */
const reentrancyMachine: StateSpec = {
  states: [
    { id: 'free', label: 'Free', x: 6, y: 4 },
    { id: 'once', label: 'Till holds it: 1', x: 40, y: 14 },
    { id: 'twice', label: 'Till holds it: 2', x: 74, y: 24 },
  ],
  initialAt: { x: 1.5, y: 6.5 },
  initial: 'free',
  transitions: [
    { id: 'enter-pay', from: 'free', to: 'once', fromSide: 'right', toSide: 'top', event: 'enter pay()' },
    { id: 'enter-record', from: 'once', to: 'twice', fromSide: 'right', toSide: 'top', event: 'enter record()' },
    { id: 'leave-record', from: 'twice', to: 'once', event: 'leave record()', fromSide: 'left', toSide: 'bottom' },
    { id: 'leave-pay', from: 'once', to: 'free', event: 'leave pay()', fromSide: 'left', toSide: 'bottom' },
  ],
  events: ['enter pay()', 'enter record()', 'leave record()', 'leave pay()'],
  rejections: {
    'free:enter record()': 'record() is private and called only from inside pay() or topUp(), so a thread that reaches it already holds the lock.',
    'free:leave record()': 'Nobody is inside record(), or holds the lock at all.',
    'free:leave pay()': 'Nobody is inside pay(), or holds the lock at all.',
    'once:enter pay()': 'The till is already inside pay(). In this model it handles one payment at a time.',
    'once:leave record()': 'The till is inside pay() but has not called record() yet.',
    'twice:enter pay()': 'The till is busy inside pay() and record().',
    'twice:enter record()': 'record() does not call itself, so the count stays at 2.',
    'twice:leave pay()': 'record() returns first: calls unwind in order, and each return takes one off the count.',
  },
};

const CARD_FILES = ['GiftCard.java', 'Till.java', 'PhoneApp.java', 'InsufficientBalanceException.java', 'GiftCardTest.java'];

const before = unitFiles(`${U}/before`, { order: CARD_FILES });
const beforeChanged = unitFiles(`${U}/before-changed`, { order: CARD_FILES });
const after = unitFiles(`${U}/after`, { order: CARD_FILES });
const afterChanged = unitFiles(`${U}/after-changed`, { order: CARD_FILES });

export const synchronizedLesson: StandardLesson = {
  id: 'synchronized',
  module: 'm9',
  order: 4,
  number: '9.4',
  title: 'synchronized and intrinsic locks',
  idea: 'synchronized lets only one thread at a time hold an object’s lock, so a check and a change happen as one step; guard all of an object’s shared state with that one lock, and hold it no longer than you must.',
  minutes: 14,
  prerequisites: ['race-conditions', 'exceptions'],
  outcomes: [
    'Make a class thread-safe with synchronized methods and blocks, guarding every read and write of its state with one lock.',
    'Explain reentrancy, and why a synchronized method can call another synchronized method on the same object.',
    'Choose what to lock and for how long, and keep slow work and other code’s callbacks outside the lock.',
  ],
  analogy: {
    title: 'One restroom, one key',
    body: 'A café’s single restroom has one key on a big wooden tag. Whoever holds the key goes in and locks the door; everyone else waits until the key comes back to the counter.\n\nNobody walks in on anybody, because there is only one key. And a sensible customer hands the key back as soon as they are done, not after finishing their coffee.',
  },
  pain: {
    story:
      "Daily Grind’s gift cards hold a balance and a history. The till charges a card with `pay()`, which checks the balance before taking the money, and `topUp()` adds money; both also write a history line. With one till and no phone app, it works, and the tests pass.",
    code: unitFiles(`${U}/pain`, { order: ['GiftCard.java', 'InsufficientBalanceException.java', 'Main.java'] }),
    changeRequest: '"Customers can now top up their card from the phone app, even while a till is charging it."',
    hurts: [
      'A top-up and a payment can run at the same time: `balanceCents += cents` and `balanceCents -= cents` are read-modify-writes, so one of them can be lost.',
      '`pay()` is a check-then-act. A top-up landing between the check and the update can leave the history and the balance telling different stories.',
      'The history is a plain `ArrayList`. Two threads adding at once can lose a line, or break the list’s insides altogether.',
    ],
  },
  steps: [
    {
      title: 'One key for the whole card',
      md: 'Every Java object carries an [[intrinsic lock]], and a [[synchronized-keyword|synchronized]] method takes the lock of the object it runs on. While one thread holds the card’s lock, any other thread that wants it waits: that is [[mutual exclusion]]. So `topUp`, `pay`, `balanceCents` and `history` never overlap on the same card, and each one runs as a single step. The code that runs under the lock, touching the shared state, is a [[critical section]].',
      diagram: {
        kind: 'umlCode',
        title: 'The gift card and the till that charges it',
        diagram: giftCardDiagram,
        files: unitFiles(`${U}/example`, { only: ['GiftCard.java', 'Till.java', 'ReceiptPrinter.java'] }),
        caption: 'Every `GiftCard` method that touches the balance or the history is `synchronized`; the till never locks anything itself.',
      },
    },
    {
      title: 'Watch the second thread wait',
      md: 'Here the phone app tops up a card while the till charges it. The till asks for the lock while the phone app holds it, so it blocks: it does not spin or retry, it simply waits until the lock is released. Then it takes the lock and sees everything the phone app wrote.',
      diagram: { kind: 'visualizer', id: 'lock-timeline', preset: giftCardLockTimeline, caption: 'One lock, two threads: the till waits its turn, and no update is lost.' },
    },
    {
      title: 'The lock is reentrant',
      md: '`pay()` calls `record()`, which is also `synchronized` on the same card. If the lock refused its own holder, the till would wait for itself forever. Java’s intrinsic locks are [[reentrant]]: the Java Virtual Machine (JVM) counts how many times the holder has taken the lock and frees it only when the count drops back to zero. Fire the events to watch the count rise and fall.',
      diagram: {
        kind: 'state',
        spec: reentrancyMachine,
        caption: 'The till takes the card’s lock twice, once for pay() and once for record(), and frees it on the last return.',
        title: 'The hold count of a reentrant lock',
      },
      callout: {
        tone: 'intuition',
        md: 'Each intrinsic lock is part of the object’s [[monitor]], which also holds the waiting room that `wait()` and `notify()` use. Lesson 9.9 meets those two.',
      },
    },
    {
      title: 'Choose what to lock',
      md: 'Lock the object that owns the state, and guard every read and every write of that state with the same lock, or the lock protects nothing. State that must change together, like the balance and the history, needs one lock, not one each. Never lock an object that can be replaced, such as a field that gets reassigned.',
      diagram: {
        kind: 'table',
        columns: ['Lock on', 'Good for', 'Watch out for'],
        rows: [
          ['this, through synchronized methods', 'The object’s own fields; the simplest choice', 'Outside code can lock your object too'],
          ['A private final lock object', 'The same, when outsiders must not interfere', 'Every method must use this one lock'],
          ['The class, through static synchronized', 'Static fields shared by all instances', 'One lock for every instance: a bottleneck'],
          ['A field that is reassigned', 'Never', 'Two threads can end up holding two different locks'],
          ['A string literal or a boxed number', 'Never', 'The JVM may share that object with unrelated code'],
        ],
        caption: 'Lock the object that owns the state, and use that one lock wherever the state is read or written.',
      },
    },
    {
      title: 'Hold it only as long as you must',
      md: 'While one thread holds the lock, every other thread that needs the card waits. So hold it only for the reads and writes it protects: `pay()` returns the balance left, and the till prints the receipt *after* the lock is released. Slow work, and calls into code you do not control, belong outside the lock, where they cannot make other threads queue or call back in at the wrong moment.',
      diagram: {
        kind: 'code',
        files: unitFiles(`${U}/example`, { only: ['Till.java'] }),
        runnable: false,
        caption: 'Pay under the card’s lock; print the receipt after it is released.',
      },
    },
  ],
  example: {
    intro: 'Five files: the card that guards itself, the till and its receipt printer, the exception, and a driver that runs a top-up thread and a till thread at once. Turn on line notes for the reasoning behind each line.',
    files: unitFiles(`${U}/example`, { order: ['GiftCard.java', 'Till.java', 'ReceiptPrinter.java', 'InsufficientBalanceException.java', 'Main.java'] }),
    mainClass: 'dailygrind.giftcards.Main',
    lineNotes: {
      'dailygrind/giftcards/GiftCard.java:10': 'The comment names the lock that guards the field: here, the card itself.',
      'dailygrind/giftcards/GiftCard.java:11': 'The history changes together with the balance, so the same lock guards both.',
      'dailygrind/giftcards/GiftCard.java:19': 'number is final and never changes, so reading it needs no lock at all.',
      'dailygrind/giftcards/GiftCard.java:31': 'synchronized on the card: the check two lines down is still true when the money is taken, because no other thread can get in between.',
      'dailygrind/giftcards/GiftCard.java:34': 'Throwing leaves the method, and leaving a synchronized method always releases the lock, exception or not.',
      'dailygrind/giftcards/GiftCard.java:38': 'Return the balance from inside the lock. Asking for it again afterwards could see another thread’s change.',
      'dailygrind/giftcards/GiftCard.java:41': 'Reads take the lock too, because the lock is also what makes other threads’ writes visible.',
      'dailygrind/giftcards/GiftCard.java:47': 'A copy made under the lock, so callers can loop over it later without holding anything.',
      'dailygrind/giftcards/GiftCard.java:51': 'pay() already holds this lock when it calls record(). Reentrancy lets the same thread take it again.',
      'dailygrind/giftcards/Till.java:15': 'The card’s lock is held only inside pay(). By the next line it has been released.',
      'dailygrind/giftcards/Till.java:16': 'The slow printer runs with no lock held, so other tills can charge the card meanwhile.',
      'dailygrind/giftcards/Main.java:8': '30,000 cents covers all 100 payments even before any top-up lands, so the output is the same in every interleaving.',
      'dailygrind/giftcards/Main.java:15': 'join() waits for each thread before main reads the card, so the totals are final.',
      'dailygrind/giftcards/Main.java:18': 'Always 20,000: 30,000 plus 100 top-ups of 200, minus 100 payments of 300.',
      'dailygrind/giftcards/Main.java:19': 'Always 200 entries: no history line is lost either.',
    },
    output: unitOutput(`${U}/example`),
  },
  beforeAfter: {
    intro: 'Here is the gift card written both ways, with its tests: a card that every caller must lock for itself, and a card that takes its own lock. Then the same change request lands on each.',
    changeRequest: '"Every top-up and payment must appear on the card’s statement, in the order it happened."',
    before,
    beforeChanged,
    after,
    afterChanged,
    filesTouched: { before: countTouched(before, beforeChanged), after: countTouched(after, afterChanged) },
    summary:
      'Before, the lock lives in every caller, so the statement line has to go inside the till’s and the phone app’s `synchronized` blocks, and `GiftCard` gains methods that are safe only under someone else’s lock. After, the card already guards its own state, so the line goes inside `topUp()` and `pay()`, and nothing outside `GiftCard` changes. Both versions gain the same statement test.',
  },
  exerciseId: 'synchronized-bank-account',
  visualizerIds: ['lock-timeline'],
  tryIt:
    'The café’s `BankAccount` takes deposits from four tills while the office pays suppliers, and nothing in it is synchronized. Make it thread-safe with one lock for the balance and the statement, and report each change to the slow audit trail only after the lock is released. The concurrency tests run 50 times, and the timeline replays one thread waiting for another’s lock.',
  whenToUse: {
    useWhen: [
      'Several threads read and change the same object, and some changes involve more than one field, or a check before a change.',
      'The critical section is short, and you need no timeout, fairness or interruptible waiting.',
      'You want the simplest correct lock: a synchronized block cannot be left locked by a forgotten unlock.',
    ],
    avoidWhen: [
      'One number changes on its own. An [[atomic variable]] is cheaper and never blocks.',
      'Reads far outnumber writes on a large structure. A read-write lock or a concurrent collection lets readers run together.',
      'A thread must give up after a timeout, or stop waiting when interrupted. `ReentrantLock` offers both.',
    ],
    costs: [
      'Threads queue for the lock, so a busy lock limits how much work runs in parallel.',
      'Every path to the state must use the same lock; one forgotten method breaks it all.',
      'A thread that holds one lock and asks for another invites a deadlock, the subject of lesson 9.10.',
    ],
    alternatives: [
      'An atomic variable, for a single counter or reference.',
      'A [[ReentrantLock]], for timeouts, fairness or several conditions.',
      'A concurrent collection such as `ConcurrentHashMap`, for shared maps and queues.',
      '[[immutable|Immutable]] objects that are swapped whole, never changed.',
    ],
    comparison: {
      caption: 'Four ways to protect a shared gift card.',
      columns: ['Approach', 'Guards several fields together', 'Can time out', 'Who must remember the rule'],
      rows: [
        ['Callers lock the card', 'Yes', 'No', 'Every caller, forever'],
        ['Synchronized methods', 'Yes', 'No', 'Only the card'],
        ['A private lock object', 'Yes', 'No', 'Only the card, and outsiders cannot interfere'],
        ['ReentrantLock', 'Yes', 'Yes, with tryLock', 'Only the card, plus an unlock in finally'],
      ],
    },
  },
  inTheJdk: [
    {
      api: '`java.util.Vector` and `java.util.Hashtable`',
      explanation: 'Early thread-safe collections whose public methods are synchronized on the collection itself. Each call is safe, but a check in one call and an update in the next still race.',
    },
    {
      api: '`Collections.synchronizedMap(map)`',
      explanation: 'Wraps a map so that every method locks one mutex. To iterate safely you hold that same lock yourself, `synchronized (map) { ... }`, as its documentation says.',
    },
    {
      api: '`StringBuffer`',
      explanation: 'The synchronized twin of `StringBuilder`: every append takes the buffer’s lock, which is why `StringBuilder` is preferred when only one thread uses it.',
    },
    {
      api: '`Thread.holdsLock(obj)`',
      explanation: 'Says whether the current thread holds that object’s intrinsic lock, handy in an assertion such as `assert Thread.holdsLock(this)`.',
    },
  ],
  interview: {
    whenToMention:
      'When a design has an object that several threads change: an account, a seat map, a parking lot’s free spaces. Say which lock guards which state, keep each check and change under that one lock, and say what you deliberately do outside it.',
    sayItLikeThis: [
      '`GiftCard`’s methods are `synchronized`, so a balance check and a payment happen as one step on the card’s own lock.',
      'One lock guards the balance and the history together, because they change together.',
      'The till prints the receipt after `pay()` returns, so nobody waits on the printer while the card is locked.',
    ],
    followUps: [
      {
        q: 'What does reentrant mean, and why does it matter?',
        a: 'A thread that already holds a lock can take it again without blocking itself; the JVM counts the holds and frees the lock when the count reaches zero. It lets one synchronized method call another on the same object, as `pay()` calls `record()`.',
      },
      {
        q: 'Synchronized methods, or a private lock object?',
        a: 'Synchronized methods lock `this`, which outside code can lock too, by accident or on purpose. A `private final Object lock` keeps the lock to yourself, at the cost of writing `synchronized (lock)` blocks. Either way, every access to the guarded state must use that same lock.',
      },
      {
        q: 'When would you reach for ReentrantLock instead?',
        a: 'When you need what synchronized cannot give: `tryLock` with a timeout, a fair lock, waiting that an interrupt can stop, or several conditions. For plain mutual exclusion, synchronized is shorter and cannot forget to unlock.',
      },
    ],
    redFlags: [
      'Synchronizing the writes but not the reads.',
      'Locking on a field that is reassigned, a boxed number or a string literal.',
      'Calling a slow service, or another object’s callback, while holding a lock.',
      'One global lock for every account, when each account could lock itself.',
    ],
  },
  mistakes: [
    'Synchronizing the writes but not the reads. A reader can see a stale or half-updated state, because the lock also makes writes visible.',
    'Guarding the balance with one lock and the history with another, when the two must change together.',
    'Holding the lock while printing, emailing or calling another service, so every other thread queues behind the slow call.',
    'Locking on an object that changes, such as a `Long` field that each update replaces, so different threads hold different locks.',
    'Assuming two different synchronized methods can run at once on one object. They share the object’s single lock.',
  ],
  quiz: [
    {
      kind: 'predictOutput',
      id: 'syn-q1',
      prompt: '`pay()` calls `record()`, and both are `synchronized` on the same object. What does the program print?',
      snippetId: 'synchronized-reentrant',
      distractors: [
        '(nothing: record() waits forever for the lock that pay() holds)',
        'record runs at depth 1, holding the lock: false\nafter pay, holding the lock: false',
        'record runs at depth 1, holding the lock: true\nafter pay, holding the lock: true',
      ],
      distractorWhy: [
        'Intrinsic locks are reentrant: the thread that holds the lock may take it again, so record() runs straight away.',
        'record() runs while pay() still holds the lock, so `Thread.holdsLock(this)` is true inside it.',
        'Leaving pay() drops the hold count to zero and frees the lock, so main no longer holds it afterwards.',
      ],
      why: 'The main thread takes the lock in pay(), takes it again in record() because the lock is reentrant, and sees depth 1 with the lock held. When pay() returns, the count drops to zero and the lock is free.',
    },
    {
      kind: 'single',
      id: 'syn-q2',
      prompt: 'The till is inside `card.pay()`. Meanwhile the phone app calls `card.topUp()` on the same card. What happens?',
      options: [
        {
          text: 'The phone app blocks until the till leaves `pay()`; then it takes the lock and tops up.',
          correct: true,
          why: 'Both methods are synchronized on the same card, so they need the same lock, and only one thread can hold it.',
        },
        { text: 'Both run at once, because they are different methods.', correct: false, why: 'The lock belongs to the object, not to the method. Every synchronized method of one card shares it.' },
        { text: '`topUp()` throws an exception because the card is busy.', correct: false, why: 'synchronized never throws when the lock is taken; the asking thread simply waits.' },
        { text: 'The phone app tops up a copy of the card, and the copies are merged later.', correct: false, why: 'Java makes no copies here. Both threads work on the one card object, which is why it needs a lock.' },
      ],
    },
    {
      kind: 'single',
      id: 'syn-q3',
      prompt: 'Which of these lock choices is a bug?',
      options: [
        {
          text: 'Synchronizing on a `Long balance` field that every top-up replaces with a new `Long`',
          correct: true,
          why: 'Each update swaps the object, so two threads can end up holding locks on two different objects and both get in.',
        },
        { text: 'Synchronized methods on the card itself', correct: false, why: 'This is the simplest correct choice, as long as every access to the state goes through them.' },
        { text: 'A `private final Object lock` used by every method', correct: false, why: 'A fine choice: the lock never changes, and no outside code can take it.' },
        { text: '`static synchronized` for a static counter that all cards share', correct: false, why: 'Static state is shared by every instance, so the class lock is the right guard for it.' },
      ],
    },
    {
      kind: 'multi',
      id: 'syn-q4',
      prompt: 'Which of these should happen outside the card’s lock?',
      options: [
        { text: 'Printing the receipt', correct: true, why: 'Printing is slow and touches no shared card state, so holding the lock would only make other threads wait.' },
        { text: 'Sending the top-up confirmation email', correct: true, why: 'A network call can take seconds; do it after the balance has been updated and the lock released.' },
        { text: 'Calling a listener that other code registered', correct: true, why: 'You cannot know what it does: it might be slow, or take another lock and risk a deadlock.' },
        { text: 'Checking the balance before a payment', correct: false, why: 'The check must happen under the same lock as the update, or another thread can change the balance in between.' },
        { text: 'Adding the payment to the history list', correct: false, why: 'The history changes together with the balance, so it belongs under the same lock.' },
      ],
    },
    {
      kind: 'single',
      id: 'syn-q5',
      prompt: 'Why is `balanceCents()` synchronized when it only reads?',
      options: [
        {
          text: 'Without the lock, a reading thread may see a stale balance; taking the lock also makes the other threads’ writes visible.',
          correct: true,
          why: 'A lock does two jobs: mutual exclusion and visibility. A reader that skips it gets neither.',
        },
        { text: 'Reading a `long` takes three steps.', correct: false, why: 'A read is not a read-modify-write. The problem is seeing other threads’ writes, not the read itself.' },
        {
          text: 'Java refuses to compile unsynchronized reads of fields written in synchronized methods.',
          correct: false,
          why: 'It compiles happily. That is what makes this mistake easy to make.',
        },
        { text: 'It does not need to be; reads are always safe.', correct: false, why: 'A read without the lock may see an old value, or the middle of another thread’s change.' },
      ],
    },
  ],
  takeaways: [
    '`synchronized` gives mutual exclusion: one thread at a time holds an object’s intrinsic lock, and the others block until it is released.',
    'Guard all the state of one invariant, reads included, with one lock, and keep each check and its change inside it.',
    'Hold a lock only for the reads and writes it protects; do slow work, and calls into other code, after releasing it.',
  ],
  deeper: [
    {
      title: 'synchronized blocks and private locks',
      blocks: [
        {
          kind: 'prose',
          md: 'A `synchronized (lock) { ... }` block locks any object you name, for just the lines inside. With `private final Object lock = new Object();` the lock is invisible to other classes, so no outside code can hold it by accident or on purpose. A block also lets one method do part of its work under the lock and the rest outside it, which the exercise needs. A `static synchronized` method locks the class object, which every instance shares.',
        },
      ],
    },
    {
      title: 'thread safety and visibility',
      blocks: [
        {
          kind: 'prose',
          md: 'A lock does two jobs. Besides mutual exclusion, releasing a lock makes every write made before it visible to the next thread that takes the same lock, which is why `balanceCents()` locks even though it only reads. Lesson 9.5 names that rule and shows what goes wrong without it.',
        },
      ],
    },
    {
      title: 'modern alternatives',
      blocks: [
        {
          kind: 'prose',
          md: '`ReentrantLock` (lesson 9.6) does everything `synchronized` does, plus `tryLock` with a timeout, fairness, waiting that an interrupt can stop, and several conditions, at the price of an `unlock()` you must put in `finally`. In Java 21, a virtual thread that blocked inside `synchronized` pinned its carrier thread, so code written for virtual threads often used `ReentrantLock` instead; Java 24 removed that limit.',
        },
      ],
    },
    {
      title: 'the classic form',
      blocks: [
        {
          kind: 'prose',
          md: '`synchronized` is as old as Java, and so are `Vector` and `Hashtable`, whose methods are all synchronized. Each single call is safe, but a check-then-act across two calls still races, which is why `java.util.concurrent` arrived in Java 5 with collections whose compound actions are atomic.',
        },
        {
          kind: 'callout',
          tone: 'simplification',
          md: 'The timeline shows the till blocking the instant it asks for the lock. The JVM may spin for a moment before it parks a waiting thread; either way the thread waits until the lock is free.',
        },
      ],
    },
  ],
  flashcards: [
    { front: 'What does synchronized guarantee?', back: 'Mutual exclusion: one thread at a time holds the object’s intrinsic lock. Releasing it also makes that thread’s writes visible to the next holder.' },
    { front: 'Which lock does a synchronized instance method take?', back: 'The intrinsic lock of this, the object it was called on. A static synchronized method takes the class object’s lock.' },
    { front: 'What does reentrant mean?', back: 'The holder can take the lock again without blocking itself. The JVM counts the holds and frees the lock at zero.' },
    { front: 'Can two synchronized methods run at once on one object?', back: 'No. They share the object’s single lock, so one waits for the other.' },
    { front: 'Why lock a method that only reads?', back: 'Without the lock, a reader may see a stale or half-finished state; the lock also makes writes visible.' },
    { front: 'What should never happen while holding a lock?', back: 'Slow work, such as printing or network calls, and calls into code you do not control.' },
    { front: 'What must never be used as a lock?', back: 'A field that gets reassigned, a boxed number or a string literal: threads end up locking different objects, or share yours with unrelated code.' },
  ],
  glossaryTerms: [
    'synchronized-keyword',
    'intrinsic-lock',
    'mutual-exclusion',
    'monitor',
    'reentrant',
    'critical-section',
    'race-condition',
    'check-then-act',
    'read-modify-write',
    'thread',
    'thread-safe',
    'invariant',
    'deadlock',
    'reentrant-lock',
    'atomic-variable',
    'jvm',
    'immutable',
    'custom-exception',
  ],
  related: ['race-conditions', 'visibility-volatile', 'explicit-locks', 'deadlock', 'thread-safe-classes', 'producer-consumer'],
};

export default synchronizedLesson;
