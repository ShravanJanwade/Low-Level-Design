import type { StandardLesson, ThreadTimelinePreset, UmlDiagram } from '../types';
import { countTouched, unitFile, unitFiles, unitOutput } from '../java';

const U = 'lessons/lesson-9-1-why-concurrency';

/** Step 1: the state that payments change is spread over two classes. */
const spreadDiagram: UmlDiagram = {
  classes: [
    {
      id: 'till',
      name: 'Till',
      kind: 'class',
      x: 2,
      y: 2,
      fields: [{ visibility: '-', name: 'takings', type: 'Takings', isFinal: true }],
      methods: [{ visibility: '+', name: 'charge', params: 'card, amountCents', returns: 'boolean' }],
    },
    {
      id: 'card',
      name: 'GiftCard',
      kind: 'class',
      x: 56,
      y: 2,
      fields: [{ visibility: '-', name: 'balanceCents', type: 'long' }],
      methods: [
        { visibility: '+', name: 'pay', params: 'amountCents: long', returns: 'boolean' },
        { visibility: '+', name: 'balanceCents', params: '', returns: 'long' },
      ],
    },
    {
      id: 'takings',
      name: 'Takings',
      kind: 'class',
      x: 56,
      y: 20,
      fields: [{ visibility: '-', name: 'totalCents', type: 'long' }],
      methods: [
        { visibility: '+', name: 'add', params: 'cents: long', returns: 'void' },
        { visibility: '+', name: 'totalCents', params: '', returns: 'long' },
      ],
    },
  ],
  relations: [
    { id: 'r-card', from: 'till', to: 'card', kind: 'dependency', label: 'charge(card)' },
    { id: 'r-takings', from: 'till', to: 'takings', kind: 'association', navigable: true, label: 'takings', toMultiplicity: '1' },
  ],
};

/** Step 3: two tills check the same balance before either one changes it. */
export const collisionTimeline: ThreadTimelinePreset = {
  title: 'Two tills, one family card',
  threads: [
    { id: 'front', label: 'Front till' },
    { id: 'patio', label: 'Patio till' },
  ],
  shared: [{ id: 'balance', label: 'balance', value: '500' }],
  steps: [
    { thread: 'front', action: '450 ≤ 500? yes', caption: 'The front till runs pay(450). First it checks the balance: 500 covers 450.' },
    { thread: 'patio', action: '450 ≤ 500? yes', caption: 'Before the front till changes anything, the patio till checks too, and it also sees 500.' },
    { thread: 'front', action: 'balance -= 450', shared: { balance: '50' }, caption: 'The front till takes its 450. The balance is 50.' },
    {
      thread: 'patio',
      action: 'balance -= 450',
      shared: { balance: '-400' },
      note: 'overdrawn',
      caption: 'The patio till acts on a check that is no longer true, and takes 450 from 50.',
    },
    { thread: 'front', action: 'hand over order', caption: 'The front till hands over its latte and cake.' },
    {
      thread: 'patio',
      action: 'hand over order',
      states: { front: 'done' },
      caption: 'So does the patio till: two orders on a card worth 500, which now reads -400. No test saw it, because no test ran two payments at once.',
    },
  ],
};

/** Step 4: one desk owns every piece of shared state; each till keeps only its own count. */
const gatheredDiagram: UmlDiagram = {
  classes: [
    {
      id: 'desk',
      name: 'PaymentDesk',
      kind: 'class',
      x: 2,
      y: 2,
      fields: [
        { visibility: '-', name: 'balances', type: 'Map<String, Long>', isFinal: true },
        { visibility: '-', name: 'takingsCents', type: 'long' },
      ],
      methods: [
        { visibility: '+', name: 'issue', params: 'card, balanceCents', returns: 'void' },
        { visibility: '+', name: 'pay', params: 'card: String, amountCents: long', returns: 'boolean' },
        { visibility: '+', name: 'balanceOf', params: 'card: String', returns: 'long' },
        { visibility: '+', name: 'takingsCents', params: '', returns: 'long' },
      ],
    },
    {
      id: 'till',
      name: 'Till',
      kind: 'class',
      x: 62,
      y: 2,
      fields: [
        { visibility: '-', name: 'desk', type: 'PaymentDesk', isFinal: true },
        { visibility: '-', name: 'sales', type: 'int' },
      ],
      methods: [
        { visibility: '+', name: 'charge', params: 'card, amountCents', returns: 'boolean' },
        { visibility: '+', name: 'sales', params: '', returns: 'int' },
      ],
    },
  ],
  relations: [{ id: 'r-desk', from: 'till', to: 'desk', kind: 'association', navigable: true, label: 'desk', fromMultiplicity: '*', toMultiplicity: '1', field: 'desk' }],
};

const CARDS_ORDER = ['PaymentDesk.java', 'GiftCard.java', 'Takings.java', 'Till.java', 'Main.java', 'TillTest.java'];

const before = unitFiles(`${U}/before`, { order: CARDS_ORDER });
const beforeChanged = unitFiles(`${U}/before-changed`, { order: CARDS_ORDER });
const after = unitFiles(`${U}/after`, { order: CARDS_ORDER });
const afterChanged = unitFiles(`${U}/after-changed`, { order: CARDS_ORDER });

export const whyConcurrencyLesson: StandardLesson = {
  id: 'why-concurrency',
  module: 'm9',
  order: 1,
  number: '9.1',
  title: 'Why concurrency shows up in LLD',
  idea: 'Real systems serve many users at once, so the same objects are used by many threads at the same moment; the danger is shared mutable state, and a good design keeps it small, gathers it in one place and guards it.',
  minutes: 12,
  prerequisites: ['immutability-records', 'singleton'],
  outcomes: [
    'Explain why a design with many users means many threads, and spot the shared mutable state in a class.',
    'Remove the danger with confinement or immutability, and guard what is left as one critical section.',
    'Say what interviewers expect about concurrency at entry, mid and senior level.',
  ],
  analogy: {
    title: 'Two cards, one joint account',
    body: 'Sam and Maya share a bank account holding $100. At the same moment, at two different cash machines, each asks for $80. Each machine checks the balance, sees $100, and pays out.\n\nNeither machine did anything wrong on its own. The account ends up $60 overdrawn because both checks ran before either withdrawal, and software has the same problem whenever two threads check and change the same data.',
  },
  pain: {
    story:
      'Daily Grind sells family gift cards that the whole family can spend. `Till.charge` asks the `GiftCard` to pay, then adds the money to the shared `Takings`. Every test passes, and so does `Main`, which charges two orders one after the other: the second is declined, exactly as it should be.',
    code: unitFiles(`${U}/pain`, { order: CARDS_ORDER }),
    changeRequest: '"From Saturday, the patio till and the phone app take gift-card payments at the same time as the front till."',
    hurts: [
      'Each till runs on its own thread, and they all reach the same card. Two tills can both check a 500-cent balance before either takes 450, and the card ends at -400.',
      'The state that payments change hides in two classes, `GiftCard.balanceCents` and `Takings.totalCents`, and `Till.charge` is supposed to keep them in step.',
      'Nothing fails in testing, because every test makes one payment at a time. The bug waits for the first busy Saturday.',
    ],
  },
  steps: [
    {
      title: 'One customer at a time, it works',
      md: 'In the tests, and in `Main`, payments happen one after another, and `GiftCard.pay` is correct. But a café serves many customers at once: each till, and the server behind the phone app, runs on its own [[thread]], so several threads can call `pay` on the same card at the same moment. That is [[concurrency]]. In low-level design (LLD) it shows up wherever many users share things: seats, stock, wallets and counters.',
      diagram: { kind: 'uml', diagram: spreadDiagram, caption: 'The balance lives in GiftCard and the takings in Takings, and Till changes both.', title: 'The till, the card and the takings' },
    },
    {
      title: 'Find the shared mutable state',
      md: '[[shared-mutable-state|Shared mutable state]] is data that several threads can reach and that can change. Both words matter: take either away and the danger goes. A local variable belongs to one thread, and an [[immutable]] value such as a `String` or a record can be shared freely, but the card’s balance is both shared and mutable.',
      diagram: {
        kind: 'table',
        columns: ['', 'Never changes', 'Can change'],
        rows: [
          ['Used by one thread', 'Safe', 'Safe: it is confined to that thread, like a local variable or one till’s own count'],
          ['Reached by several threads', 'Safe: share it freely, like a String, a record or a price list', 'Danger: guard every read and write, like the card’s balance'],
        ],
        caption: 'Shared and mutable together is the only square that needs a lock.',
      },
    },
    {
      title: 'Watch two payments collide',
      md: 'Two tills charge the family card at the same moment. `pay` checks the balance and then changes it, and the other thread can run between those two steps. A bug that depends on that timing is a [[race-condition|race condition]], and [lesson 9.3](/learn/m9/race-conditions) takes it apart instruction by instruction.',
      diagram: { kind: 'visualizer', id: 'thread-interleaving', preset: collisionTimeline, caption: 'Both checks run before either update, and the card goes below zero.' },
    },
    {
      title: 'Gather the state, then guard it',
      md: 'Thread safety is easier when the shared mutable state lives in one place. `PaymentDesk` owns every balance and the takings, while each `Till` keeps only a reference to the desk and its own `sales` count, which one thread uses. Marking the desk’s methods [[synchronized-keyword|synchronized]] makes each payment a [[critical-section|critical section]]: the check and the update run as one step, one till at a time.',
      diagram: {
        kind: 'umlCode',
        diagram: gatheredDiagram,
        files: unitFiles(`${U}/example`, { only: ['PaymentDesk.java', 'Till.java'] }),
        caption: 'Every till shares one desk. The desk guards its state with its own lock; a till’s count never leaves its thread.',
        title: 'One desk owns the shared state',
      },
    },
    {
      title: 'What interviewers expect at each level',
      md: 'Interviewers rarely want a lecture on threads. They want you to point at the shared state and say how you will protect it, early, while you sketch the classes. How far you go depends on the level.',
      diagram: {
        kind: 'table',
        columns: ['Level', 'What to show', 'It sounds like'],
        rows: [
          ['Entry', 'Spot the shared state, and make each check and its update one step', '"One BookingService serves every request, so I’ll make book synchronized."'],
          ['Mid', 'Pick the right tool, and keep critical sections short', '"A ConcurrentHashMap with putIfAbsent claims the seat in one step, and the payment happens outside any lock."'],
          ['Senior', 'Weigh contention, failures and more than one server', '"With two servers, a lock in memory protects nothing, so the database must refuse a second booking of a seat."'],
        ],
        caption: 'The same booking question, answered at three levels.',
      },
      callout: {
        tone: 'intuition',
        md: 'The rest of Module 9 builds the toolkit: [threads and executors](/learn/m9/threads-executors), [race conditions](/learn/m9/race-conditions), [synchronized](/learn/m9/synchronized), [visibility](/learn/m9/visibility-volatile), [atomics](/learn/m9/atomics-cas) and [concurrent collections](/learn/m9/concurrent-collections).',
      },
    },
  ],
  example: {
    intro: 'Three files: the desk that owns the shared state, a till that uses it, and a `Main` that starts two tills at the same moment and waits for both before printing. Turn on line notes for the reasoning.',
    files: unitFiles(`${U}/example`, { order: CARDS_ORDER }),
    mainClass: 'dailygrind.giftcards.Main',
    lineNotes: {
      'dailygrind/giftcards/PaymentDesk.java:9': 'Shared and mutable: every till reaches this map. The comment names the lock that guards it.',
      'dailygrind/giftcards/PaymentDesk.java:10': 'The takings change with every payment, so they live beside the balances, under the same lock.',
      'dailygrind/giftcards/PaymentDesk.java:24': 'synchronized: one thread at a time runs this method on this desk, so the whole check-and-update is one critical section.',
      'dailygrind/giftcards/PaymentDesk.java:25': 'The check. No other till can change the balance between here and the update below.',
      'dailygrind/giftcards/PaymentDesk.java:30': 'The takings change in the same step as the balance, so nobody ever sees one without the other.',
      'dailygrind/giftcards/PaymentDesk.java:42': 'Even a read is synchronized, so a till never sees a half-finished payment or an old value.',
      'dailygrind/giftcards/Till.java:7': 'Shared: every till holds the same desk.',
      'dailygrind/giftcards/Till.java:8': 'Not shared: each till is used by one thread, so its own count needs no lock.',
      'dailygrind/giftcards/Main.java:15': 'Two tills, one desk. The shared object is the desk.',
      'dailygrind/giftcards/Main.java:17': 'A starting signal, so both tills charge as close to the same moment as possible.',
      'dailygrind/giftcards/Main.java:24': 'Release both tills at once.',
      'dailygrind/giftcards/Main.java:26': 'Wait for both threads before printing, so the output is the same on every run.',
      'dailygrind/giftcards/Main.java:29': 'The tills’ counts are read only after join, which makes their threads’ writes visible here.',
    },
    output: unitOutput(`${U}/example`),
  },
  beforeAfter: {
    intro: 'Here is the payment code written both ways, with its tests: the state spread over `GiftCard` and `Takings`, and the state gathered in one `PaymentDesk`. Then the same change lands on each: the tills start taking payments at the same time.',
    changeRequest: '"From Saturday, the patio till and the phone app take gift-card payments at the same time as the front till."',
    before,
    beforeChanged,
    after,
    afterChanged,
    filesTouched: { before: countTouched(before, beforeChanged), after: countTouched(after, afterChanged) },
    summary:
      'Before, every class that holds payment state needs its own lock, so `GiftCard` and `Takings` both change, and the two updates in `Till.charge` still run under different locks. After, only `PaymentDesk` changes: its methods become `synchronized`. `Till`, whose own count never leaves its thread, stays as it was.',
  },
  exerciseId: 'why-concurrency-booking',
  visualizerIds: ['thread-interleaving'],
  tryIt:
    "Daily Grind's `BookingService` sells seats for its latte-art workshop, and one service handles every customer's request. Spot its shared mutable state, leave the parts that never change alone, and make each booking one step, so two customers never get the same seat or the same reference. The concurrency tests run 50 times and catch the race on every run until it is fixed; the timeline replays the two tills.",
  whenToUse: {
    useWhen: [
      'Many users act at once on the same things: seats, rooms, stock, wallets, counters.',
      'One object, such as a service, a repository or a cache, serves every request in the program.',
      'Background work, such as a timer or a queue worker, touches data that requests also touch.',
    ],
    avoidWhen: [
      'Locks on data that never changes after startup, such as a price list. Make it immutable and share it.',
      'Locks on objects that never leave one thread, such as one request’s local variables.',
      'Worrying about threads in a one-off script or a tool that runs on a single thread.',
    ],
    costs: [
      'Every guarded call waits its turn, so a lock held for a long time, such as during a slow payment call, slows everyone down.',
      'Locking is easy to get subtly wrong, and the mistakes hide from ordinary tests.',
      'The design must say which state is shared and which lock guards it, which takes thought up front.',
    ],
    alternatives: [
      'Keep the data inside one thread, so there is nothing to share.',
      'Make shared data immutable, and replace it instead of changing it.',
      'Use a thread-safe class from `java.util.concurrent`, such as `ConcurrentHashMap`, instead of writing your own locks.',
    ],
  },
  inTheJdk: [
    {
      api: '`java.util.HashMap`',
      explanation:
        'Its documentation says it is not synchronized: if several threads use one map and at least one of them changes its structure, the map must be synchronized from outside. A shared seat map is exactly that case.',
    },
    {
      api: '`java.text.SimpleDateFormat` and `java.time.format.DateTimeFormatter`',
      explanation:
        '`SimpleDateFormat` keeps mutable state while it works, and its documentation recommends one instance per thread. `DateTimeFormatter` is immutable and thread-safe, so one shared constant serves every thread.',
    },
    {
      api: '`java.util.concurrent.ConcurrentHashMap`',
      explanation: 'A map built to be shared: many threads can read and update it at once, and `putIfAbsent` claims a key in one atomic step. Lesson 9.8 shows when to choose it.',
    },
  ],
  interview: {
    whenToMention:
      'Whenever the prompt has many users touching the same things: seats, rooms, stock, wallets, counters. Say early which objects are shared, which of their state changes, and how you will protect it, even before the interviewer asks.',
    sayItLikeThis: [
      'One `BookingService` serves every request, so its seat map is shared mutable state. Checking a seat and taking it must be one step.',
      'The price list never changes after startup, so I’ll make it immutable and share it with no lock at all.',
      'Each request’s own objects stay inside that request’s thread, so they need no protection.',
    ],
    followUps: [
      {
        q: 'There is only one server. Do you still need to think about concurrency?',
        a: 'Yes. One server handles many requests at once, each on its own thread, and they all share the same service objects. Concurrency is about threads, not machines.',
      },
      {
        q: 'What changes with several servers?',
        a: 'A lock inside one process means nothing to another process. The shared state moves to the database, which must make check-and-book one step, for example with a unique constraint or a conditional update; [lesson 9.13](/learn/m9/optimistic-pessimistic) covers the choices.',
      },
      {
        q: 'Why not make every method synchronized?',
        a: 'It is a fine first answer for correctness, but it lines every request up behind one lock, even requests for different seats, and a slow call inside the lock blocks everyone. Then you shorten the critical section or choose a finer tool.',
      },
    ],
    redFlags: [
      'Never mentioning threads in a design where many users book, pay or reserve at once.',
      'Saying a test with two threads passed, so the code must be thread-safe.',
      'Guarding a check and the update that depends on it with separate locks, or with none.',
      'Locking everything, including immutable data and objects that never leave one thread.',
    ],
  },
  mistakes: [
    'Thinking `final` makes an object thread-safe. It fixes the reference; a `final` `HashMap` can still change underneath.',
    'Locking the check and the update separately, so another thread can still run between them.',
    'Trusting a passing test. A race can stay hidden for a thousand runs and appear on the next.',
    'Forgetting static fields: every object and every thread shares them.',
    'Spreading state that must change together across several objects, so no single lock keeps it in step.',
  ],
  quiz: [
    {
      kind: 'predictOutput',
      id: 'whyc-q1',
      prompt: 'Two threads each count 1,000 sales in a local variable and add each sale to one shared, synchronized counter. What does the program print?',
      snippetId: 'why-concurrency-local-vs-shared',
      distractors: ['2000 2000\n2000', '1000 1000\n1000', '1000 1000\n1873'],
      distractorWhy: [
        '`sales` is a local variable, so each thread has its own copy that counts only its own 1,000 sales.',
        'Both threads add to the same `shared` counter, so it sees all 2,000 additions.',
        'A lost update like that needs unguarded access. Here `add` is synchronized, so every one of the 2,000 additions counts.',
      ],
      why: 'Each thread’s local `sales` is confined to that thread and ends at 1,000. The counter is shared, but `synchronized` makes each `count++` one step, and `join` waits for both threads, so it prints exactly 2,000.',
    },
    {
      kind: 'single',
      id: 'whyc-q2',
      prompt: 'One `BookingService` object serves every request. Which of its fields is shared mutable state?',
      options: [
        {
          text: '`private final Map<String, String> seats = new HashMap<>();`',
          correct: true,
          why: 'Every request reaches the same map, and booking changes it. `final` fixes only the reference, not the map’s contents.',
        },
        { text: '`private final Clock clock;`', correct: false, why: 'A `Clock` never changes once made, so every thread can share it safely.' },
        { text: '`private final List<String> rooms = List.of("A", "B");`', correct: false, why: '`List.of` makes an immutable list. Shared, but never changing, so it needs no lock.' },
        { text: 'The local variable `int seatsWanted` inside `book`', correct: false, why: 'Each call gets its own local variables, so they are confined to one thread.' },
      ],
    },
    {
      kind: 'multi',
      id: 'whyc-q3',
      prompt: 'Which of these remove the danger of shared mutable state?',
      options: [
        { text: 'Making the object immutable, so nobody can change it', correct: true, why: 'Without changes, threads can share it freely: nothing can be seen half-done.' },
        { text: 'Keeping the object inside one thread, so no other thread can reach it', correct: true, why: 'Confined data is not shared, so there is nothing to race on.' },
        { text: 'Guarding every read and write with the same lock', correct: true, why: 'One lock makes each check-and-update a critical section that one thread runs at a time.' },
        { text: 'Marking the field `final`', correct: false, why: 'Only the reference stops changing. The map or list behind it can still be changed by any thread.' },
        { text: 'Running a test with two threads once and seeing it pass', correct: false, why: 'A race depends on timing, so a single pass proves very little.' },
      ],
    },
    {
      kind: 'single',
      id: 'whyc-q4',
      prompt: 'Your booking service is correct with `synchronized`. What does a senior answer add?',
      options: [
        {
          text: 'With several servers, a lock in one process protects nothing, so the database must refuse a second booking of the same seat.',
          correct: true,
          why: 'Real systems run more than one copy. The shared state then lives in the database, and so must the one-step check.',
        },
        {
          text: 'Replace `synchronized` with `volatile` to make it faster',
          correct: false,
          why: '`volatile` makes writes visible to other threads, but it cannot make check-then-book one step.',
        },
        { text: 'Add `Thread.sleep` so the threads take turns', correct: false, why: 'Sleeping only changes the timing. Two threads can still overlap, just less often.' },
        {
          text: 'Make every method in every class synchronized',
          correct: false,
          why: 'That lines everything up behind locks and still does not make an action across several objects one step.',
        },
      ],
    },
    {
      kind: 'spotLines',
      id: 'whyc-q5',
      prompt: 'One `WorkshopDesk` serves every customer’s thread. Click the three fields that are shared mutable state.',
      file: unitFile(`${U}/quiz-spot`, 'WorkshopDesk.java'),
      answerLines: [9, 13, 14],
      why: {
        9: 'A static field belongs to the class, so every desk and every thread shares it, and `desksOpened++` can lose updates.',
        13: 'The reference is final, but the map behind it changes on every booking, and one desk serves every thread.',
        14: 'A plain `int` that any customer’s thread changes with `turnedAway++`: shared and mutable.',
      },
    },
  ],
  takeaways: [
    'Concurrency shows up whenever many users act at once, because each request or till runs on its own thread and they share the same objects.',
    'The danger is shared mutable state: data that several threads reach and that can change. Make it unshared or immutable wherever you can.',
    'Keep the state that must change together in one object, and make each check and its update one critical section.',
  ],
  deeper: [
    {
      title: 'confinement and immutability first',
      blocks: [
        {
          kind: 'prose',
          md: 'The cheapest thread safety needs no lock at all. Keep objects inside one thread, as each request’s local variables are, and make shared objects immutable, as `List.of` lists and records are. Only what is left, shared and mutable, needs a lock, and [designing thread-safe classes](/learn/m9/thread-safe-classes) shows how to build classes around that.',
        },
      ],
    },
    {
      title: 'thread safety of the example',
      blocks: [
        {
          kind: 'prose',
          md: '`PaymentDesk` guards its map and its takings with one lock, its own monitor, and every method that touches them is synchronized, including the ones that only read. Without that, a reader could see a stale value, as [lesson 9.5](/learn/m9/visibility-volatile) explains. `Till` needs no lock, because each till is used by one thread and its count is read only after that thread has been joined.',
        },
      ],
    },
    {
      title: 'how the example starts its threads',
      blocks: [
        {
          kind: 'prose',
          md: '`Main` releases both tills with a [[count-down-latch|CountDownLatch]], so they start as close together as possible, and `join` waits for both before printing, which keeps the output the same on every run. Real servers rarely start threads by hand; [lesson 9.2](/learn/m9/threads-executors) hands the work to an executor instead.',
        },
      ],
    },
    {
      title: 'virtual threads, and the classic form',
      blocks: [
        {
          kind: 'prose',
          md: 'Java 21 added virtual threads, which make one thread per request cheap. That means more threads sharing your objects, not fewer, so everything in this lesson still applies. Going the other way, before Java 8 there were no lambdas, so a thread’s job was an anonymous class: `new Thread(new Runnable() { public void run() { ... } })`.',
        },
        {
          kind: 'callout',
          tone: 'simplification',
          md: 'The timeline shows `balance -= 450` as one step, but it is really a read, a subtraction and a write, and lesson 9.3 shows how that gap loses updates too. The example prints only totals, never which till won, because that changes from run to run.',
        },
      ],
    },
  ],
  flashcards: [
    { front: 'Why does concurrency show up in low-level design interviews?', back: 'Real systems serve many users at once on many threads, and those threads share the same service objects.' },
    { front: 'What is shared mutable state?', back: 'Data that several threads can reach and that can change. It is where race conditions come from.' },
    { front: 'Name two ways to make state safe without a lock.', back: 'Confine it to one thread, or make it immutable.' },
    { front: 'Does final make a field thread-safe?', back: 'No. It fixes the reference. A final HashMap can still change underneath, and threads can race on it.' },
    { front: 'What is a critical section?', back: 'Code that reads or changes shared mutable state and must be run by one thread at a time, usually under a lock.' },
    { front: 'What does an entry-level answer on concurrency show?', back: 'It points at the shared state and makes each check and its update one synchronized step.' },
    { front: 'What does a senior answer add?', back: 'Contention, failures and several servers, where a database constraint, not a lock in memory, keeps bookings unique.' },
  ],
  glossaryTerms: [
    'concurrency',
    'thread',
    'shared-mutable-state',
    'critical-section',
    'race-condition',
    'synchronized-keyword',
    'thread-safe',
    'immutable',
    'compound-action',
    'volatile-keyword',
    'concurrent-hash-map',
    'count-down-latch',
    'service',
    'low-level-design',
  ],
  related: ['threads-executors', 'race-conditions', 'synchronized', 'thread-safe-classes', 'concurrent-collections', 'concurrency-questions'],
};

export default whyConcurrencyLesson;
