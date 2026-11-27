import type { DecisionNode, StandardLesson, ThreadTimelinePreset, UmlDiagram } from '../types';
import { countTouched, unitFile, unitFiles, unitOutput } from '../java';

const U = 'lessons/lesson-9-12-thread-safe-classes';

/** Step 1: the improved design. Only Show holds state that is both shared and changing. */
const boxOfficeDiagram: UmlDiagram = {
  classes: [
    {
      id: 'till',
      name: 'Till',
      kind: 'class',
      x: 2,
      y: 2,
      fields: [
        { visibility: '-', name: 'name', type: 'String', isFinal: true },
        { visibility: '-', name: 'boxOffice', type: 'BoxOffice', isFinal: true },
        { visibility: '-', name: 'sold', type: 'int' },
      ],
      methods: [
        { visibility: '+', name: 'sell', params: 'showId, seat, customer', returns: 'void' },
        { visibility: '+', name: 'sold', params: '', returns: 'int' },
      ],
    },
    {
      id: 'boxOffice',
      name: 'BoxOffice',
      kind: 'class',
      x: 54,
      y: 2,
      fields: [{ visibility: '-', name: 'shows', type: 'ConcurrentMap<String, Show>', isFinal: true }],
      methods: [
        { visibility: '+', name: 'announce', params: 'info: ShowInfo', returns: 'void' },
        { visibility: '+', name: 'book', params: 'showId, seat, customer', returns: 'boolean' },
        { visibility: '+', name: 'seatsLeft', params: 'showId: String', returns: 'int' },
      ],
    },
    {
      id: 'show',
      name: 'Show',
      kind: 'class',
      x: 54,
      y: 28,
      fields: [
        { visibility: '-', name: 'info', type: 'ShowInfo', isFinal: true },
        { visibility: '-', name: 'holders', type: 'Map<Integer, String>', isFinal: true },
      ],
      methods: [
        { visibility: '+', name: 'book', params: 'seat, customer', returns: 'boolean' },
        { visibility: '+', name: 'seatsLeft', params: '', returns: 'int' },
      ],
    },
    {
      id: 'showInfo',
      name: 'ShowInfo',
      kind: 'record',
      x: 6,
      y: 28,
      fields: [
        { visibility: '-', name: 'id', type: 'String', isFinal: true },
        { visibility: '-', name: 'title', type: 'String', isFinal: true },
        { visibility: '-', name: 'seats', type: 'int', isFinal: true },
        { visibility: '-', name: 'priceCents', type: 'long', isFinal: true },
      ],
      methods: [],
    },
  ],
  relations: [
    { id: 'r-till', from: 'till', to: 'boxOffice', kind: 'association', navigable: true, toMultiplicity: '1', field: 'boxOffice' },
    { id: 'r-shows', from: 'boxOffice', to: 'show', kind: 'composition', toMultiplicity: '*', label: 'shows', field: 'shows' },
    { id: 'r-info', from: 'show', to: 'showInfo', kind: 'association', navigable: true, toMultiplicity: '1', field: 'info' },
  ],
};

/** Step 3: one lock for every show makes Ben wait for nothing. */
const oneLockTimeline: ThreadTimelinePreset = {
  title: 'One lock for every show',
  threads: [
    { id: 'ana', label: 'Ana: jazz seat 7' },
    { id: 'ben', label: 'Ben: poetry seat 2' },
  ],
  locks: [{ id: 'office', label: 'boxOffice' }],
  shared: [
    { id: 'jazz7', label: 'jazz 7', value: 'free' },
    { id: 'poetry2', label: 'poetry 2', value: 'free' },
  ],
  steps: [
    { thread: 'ana', action: 'lock(boxOffice)', owner: { office: 'ana' }, caption: "Ana's booking for jazz seat 7 takes the box office lock." },
    {
      thread: 'ben',
      action: 'lock(boxOffice)',
      states: { ben: 'blocked' },
      caption: 'Ben wants poetry seat 2, at a different show. He needs the same lock, so he blocks.',
    },
    { thread: 'ana', action: 'jazz 7 free? yes', caption: 'Ana checks her seat while Ben waits.' },
    { thread: 'ana', action: 'sell jazz 7', shared: { jazz7: 'Ana' }, caption: 'Ana takes the seat. Ben is still blocked, waiting to protect a seat nobody else wants.' },
    { thread: 'ana', action: 'unlock', owner: { office: null }, states: { ana: 'done' }, caption: 'Ana releases the lock and her booking is done.' },
    { thread: 'ben', action: 'lock(boxOffice)', owner: { office: 'ben' }, caption: 'Only now does Ben get the lock.' },
    { thread: 'ben', action: 'sell poetry 2', shared: { poetry2: 'Ben' }, caption: 'Ben sells poetry seat 2.' },
    {
      thread: 'ben',
      action: 'unlock',
      owner: { office: null },
      states: { ben: 'done' },
      caption: 'Ben waited the whole time Ana held the lock, for nothing. With eight shows on sale, every sale waits for all the others.',
    },
  ],
};

/** Step 4: one lock per show. Different shows run together; the same seat is still sold once. */
const perShowTimeline: ThreadTimelinePreset = {
  title: 'One lock per show',
  threads: [
    { id: 'ana', label: 'Ana: jazz seat 7' },
    { id: 'ben', label: 'Ben: poetry seat 2' },
    { id: 'cy', label: 'Cy: jazz seat 7' },
  ],
  locks: [
    { id: 'jazz', label: 'jazz show' },
    { id: 'poetry', label: 'poetry show' },
  ],
  steps: [
    { thread: 'ana', action: 'lock(jazz)', owner: { jazz: 'ana' }, caption: "Ana's booking locks only the jazz show." },
    { thread: 'ben', action: 'lock(poetry)', owner: { poetry: 'ben' }, caption: 'Ben locks the poetry show. Nobody holds it, so he goes straight in, at the same time as Ana.' },
    { thread: 'cy', action: 'lock(jazz)', states: { cy: 'blocked' }, caption: 'Cy wants jazz seat 7 too. The jazz lock is taken, so Cy waits, and this wait protects a real seat.' },
    { thread: 'ana', action: 'sell jazz 7', caption: 'Ana sells jazz seat 7.' },
    { thread: 'ben', action: 'sell poetry 2', caption: 'Meanwhile Ben sells poetry seat 2. Neither of them waited for the other.' },
    { thread: 'ben', action: 'unlock', owner: { poetry: null }, states: { ben: 'done' }, caption: 'Ben releases the poetry lock.' },
    { thread: 'ana', action: 'unlock', owner: { jazz: null }, states: { ana: 'done' }, caption: 'Ana releases the jazz lock.' },
    { thread: 'cy', action: 'lock(jazz)', owner: { jazz: 'cy' }, caption: 'Cy gets the jazz lock at last.' },
    { thread: 'cy', action: 'jazz 7 free? no', caption: 'Seat 7 is already Ana’s, so book returns false. One lock per show still makes double-booking impossible.' },
    { thread: 'cy', action: 'unlock', owner: { jazz: null }, states: { cy: 'done' }, caption: 'Cy releases the lock and picks another seat.' },
  ],
};

/** Step 6: creating per-show locks lazily with a plain HashMap lets two threads in at once. */
const lazyRaceTimeline: ThreadTimelinePreset = {
  title: 'Two locks for one show',
  threads: [
    { id: 'ana', label: 'Ana: jazz seat 7' },
    { id: 'ben', label: 'Ben: jazz seat 7' },
  ],
  locks: [
    { id: 'lock1', label: 'lock #1' },
    { id: 'lock2', label: 'lock #2' },
  ],
  shared: [{ id: 'map', label: 'locks[jazz]', value: 'null' }],
  steps: [
    { thread: 'ana', action: 'get(jazz) → null', caption: "Ana's sale is the first for the jazz show, so the map holds no lock for it yet." },
    { thread: 'ben', action: 'get(jazz) → null', caption: 'Before Ana stores anything, Ben looks too, and also finds nothing.' },
    { thread: 'ana', action: 'put(jazz, #1)', shared: { map: '#1' }, caption: 'Ana creates lock #1 and stores it.' },
    {
      thread: 'ben',
      action: 'put(jazz, #2)',
      shared: { map: '#2' },
      caption: 'Ben creates lock #2 and stores it over Ana’s. A plain HashMap does not check, and two unguarded writes can even corrupt it.',
    },
    { thread: 'ana', action: 'lock #1', owner: { lock1: 'ana' }, caption: 'Ana locks the lock she created.' },
    { thread: 'ben', action: 'lock #2', owner: { lock2: 'ben' }, caption: 'Ben locks his own lock, which nobody holds. Both are now inside the jazz show at once.' },
    { thread: 'ana', action: 'seat 7 free? yes', caption: 'Ana finds seat 7 free.' },
    { thread: 'ben', action: 'seat 7 free? yes', caption: 'So does Ben, because neither lock keeps the other out.' },
    { thread: 'ana', action: 'sell seat 7', caption: 'Ana sells seat 7.' },
    { thread: 'ben', action: 'sell seat 7', caption: 'Ben sells it too: seat 7 is sold twice. With computeIfAbsent, both would have been handed lock #1.' },
  ],
};

/** Go deeper: a question for each field, ending in a technique. */
const techniqueTree: DecisionNode = {
  id: 'changes',
  question: 'Can the field change after construction?',
  options: [
    {
      label: 'No',
      next: {
        id: 'immutable',
        recommendation: 'Make it final and immutable',
        reason: 'Immutable state can be shared by every thread with no lock at all, like ShowInfo.',
      },
    },
    {
      label: 'Yes',
      next: {
        id: 'shared',
        question: 'Can more than one thread reach it?',
        options: [
          {
            label: 'No',
            next: {
              id: 'confine',
              recommendation: 'Confine it to that thread',
              reason: 'A field only one thread touches, like Till.sold, needs no lock. Hand it over only through start(), join() or a thread-safe queue.',
            },
          },
          {
            label: 'Yes',
            next: {
              id: 'entities',
              question: 'How many independent parts does it split into?',
              options: [
                {
                  label: 'One',
                  next: {
                    id: 'one-lock',
                    recommendation: 'Guard it with the class’s own lock',
                    reason: 'Take one private lock around every read and write. Simple, and correct as long as callers never have to lock.',
                  },
                },
                {
                  label: 'A few',
                  next: {
                    id: 'per-entity',
                    recommendation: 'One lock per entity',
                    reason: 'Each show, account or parking floor guards itself, so unrelated work never waits.',
                  },
                },
                {
                  label: 'Very many',
                  next: {
                    id: 'striped',
                    recommendation: 'Striped locks, or a ConcurrentHashMap',
                    reason: 'A fixed set of locks picked by hash code, or the map’s own per-key updates, keeps memory bounded however many keys arrive.',
                  },
                },
              ],
            },
          },
        ],
      },
    },
  ],
};

const SNAPSHOT_ORDER = ['BoxOffice.java', 'Show.java', 'Till.java', 'WebShop.java', 'BoxOfficeTest.java'];

const before = unitFiles(`${U}/before`, { order: SNAPSHOT_ORDER });
const beforeChanged = unitFiles(`${U}/before-changed`, { order: SNAPSHOT_ORDER });
const after = unitFiles(`${U}/after`, { order: SNAPSHOT_ORDER });
const afterChanged = unitFiles(`${U}/after-changed`, { order: SNAPSHOT_ORDER });

export const threadSafeClassesLesson: StandardLesson = {
  id: 'thread-safe-classes',
  module: 'm9',
  order: 12,
  number: '9.12',
  title: 'Designing thread-safe classes',
  idea: 'A thread-safe class keeps its locking on the inside: share only what cannot change, confine what one thread owns, and size each lock to the state it protects.',
  minutes: 14,
  prerequisites: ['race-conditions', 'synchronized', 'concurrent-collections'],
  outcomes: [
    'Decide, field by field, whether shared state can be immutable, confined to one thread, or guarded by a lock.',
    'Choose a lock granularity: one lock for the class, one lock per entity, or striped locks for many keys.',
    'Create shared objects lazily without a race, using computeIfAbsent or the holder idiom.',
  ],
  analogy: {
    title: 'One key for the hotel, or one per room',
    body: 'Picture a hotel with a single key that opens every room. It is perfectly safe: whoever holds the key is alone in every room. But the guest who only wants a towel from room 12 waits while a stranger unpacks in room 3.\n\nGive every room its own key, and guests stop waiting for strangers. Two people still never share a room, because each room’s key is in one pocket at a time.',
  },
  pain: {
    story:
      "Daily Grind's back room hosts evening shows: a jazz trio on Fridays, a poetry night on Tuesdays. `BoxOffice` keeps every show's seats in plain `HashMap`s and is not [[thread-safe]] on its own, so `Till` and `WebShop` each wrap their sales in `synchronized (boxOffice)`. It works, and the tests pass.",
    code: unitFiles(`${U}/pain`, { order: ['BoxOffice.java', 'Till.java', 'WebShop.java', 'Main.java'] }),
    changeRequest: '"Festival weekend: eight shows go on sale at 10:00, on the tills, the website and a new phone app."',
    hurts: [
      'Every sale, for any show, takes the one `boxOffice` lock, so a jazz booking waits behind a poetry booking although they share no seat.',
      'The locking lives in the callers. The phone app must copy `synchronized (boxOffice)` exactly; if it forgets, seats are sold twice and no test notices.',
      '`isFree` and `reserve` are two separate calls, and only the caller’s lock holds them together: a [[compound-action|compound action]] that any new caller can split.',
    ],
  },
  steps: [
    {
      title: 'Find the state that is shared and changes',
      md: 'Start with the fields, not the locks. For each one, ask two questions: can more than one [[thread]] reach it, and can it change after construction? Only a field that answers yes to both needs a lock, and the class that owns it should take that lock itself, so callers never lock anything. In the improved design, `ShowInfo` cannot change, `Till.sold` is used by one thread, and only `Show.holders` is both shared and changing.',
      diagram: {
        kind: 'umlCode',
        title: 'The box office, rebuilt',
        diagram: boxOfficeDiagram,
        files: unitFiles(`${U}/example`, { only: ['Show.java', 'BoxOffice.java', 'ShowInfo.java', 'Till.java'] }),
        caption: 'Click a class to open its code. Only `Show` has state that is both shared and changing, so only `Show` takes a lock.',
      },
    },
    {
      title: 'Share what cannot change, confine the rest',
      md: 'The cheapest lock is the one you never need. An [[immutable]] object such as the `ShowInfo` [[record]] can be read by any number of threads at once, because nobody can write to it. [[thread-confinement|Thread confinement]] is the other free win: `Till.sold` is touched only by the thread running that till, and `Main` reads it after `join()`, which makes every write visible. Locks are for whatever is left.',
      diagram: {
        kind: 'table',
        columns: ['Technique', 'What it means', 'In the box office', 'Lock needed?'],
        rows: [
          ['Immutability', 'Nothing changes after the constructor', 'ShowInfo: id, title, seats, price', 'No'],
          ['Thread confinement', 'Only one thread ever touches it', 'Till.sold, one till per thread', 'No'],
          ['A thread-safe collection', 'The collection guards itself', 'BoxOffice.shows, a ConcurrentHashMap', 'No lock of your own'],
          ['A lock inside the class', 'The owner locks around every read and write', 'Show.holders, guarded by its show', 'Yes, but callers never see it'],
        ],
        caption: 'Work down the list for every field. Most fields stop at the first or second row.',
      },
    },
    {
      title: 'One key for the whole hotel',
      md: 'Now choose the size of the lock. The simplest choice is one lock for everything, such as `synchronized` on every method of `BoxOffice`. It is always correct, and it is how the pain code behaves, but every sale waits for every other sale. In the timeline, Ben’s poetry booking waits for Ana’s jazz booking although they never touch the same seat.',
      diagram: { kind: 'visualizer', id: 'lock-timeline', preset: oneLockTimeline, caption: 'One lock serializes every sale, related or not.' },
    },
    {
      title: 'One key per room',
      md: 'Give each `Show` its own lock instead. Its `synchronized` methods lock that one show, so a jazz sale and a poetry sale run side by side, while two sales for the same show still take turns. That choice is your [[lock-granularity|lock granularity]]: here, one lock per entity, sized to the thing it protects. `BoxOffice` keeps the shows in a [[concurrent-hash-map|ConcurrentHashMap]], so finding a show needs no lock of its own.',
      diagram: { kind: 'visualizer', id: 'lock-timeline', preset: perShowTimeline, caption: 'Ana and Ben never wait for each other; Cy waits only for the seat he wants.' },
    },
    {
      title: 'Stripe the locks when keys are many',
      md: 'Some state has too many keys for a lock each. Daily Grind caps every customer at four festival tickets, and there are thousands of customers. [[lock-striping|Lock striping]] keeps a fixed array of locks, 16 here, and maps each customer to one of them by hash code: the same customer always gets the same lock, and two customers share one only by chance. It sits between one lock for everything and one lock per key.',
      diagram: {
        kind: 'code',
        files: unitFiles(`${U}/striping`, { only: ['TicketLimits.java'] }),
        runnable: false,
        caption: 'Sixteen locks, each guarding its own map. A customer’s hash code picks the stripe.',
      },
      callout: {
        tone: 'intuition',
        md: '`ConcurrentHashMap` in Java 5 to 7 was built the same way: 16 segments by default, each with its own lock. Since Java 8 it locks one bucket at a time, which is striping taken as far as it goes.',
      },
    },
    {
      title: 'Create shared things lazily, but only once',
      md: 'Locks and shows are often created on first use, which is [[lazy-initialization|lazy initialization]]. With a plain `HashMap`, two threads can both find no lock for a new show, each create one, and each lock their own, so both get in. `ConcurrentHashMap.computeIfAbsent` makes the look, the creation and the store one atomic step, so every thread gets the same object. For a single shared object, such as a floor plan, the [[holder-idiom|holder idiom]] from the [Singleton lesson](/learn/m5/singleton) does the same job.',
      diagram: { kind: 'visualizer', id: 'lock-timeline', preset: lazyRaceTimeline, caption: 'Check-then-create on a plain HashMap hands out two locks for one show.' },
    },
  ],
  example: {
    intro:
      'Five files: the immutable `ShowInfo`, a `Show` that guards its own seats, a `BoxOffice` that finds shows, a `Till` whose count is confined to one thread, and a driver that runs two tills at once. Turn on line notes for the reasoning behind each choice.',
    files: unitFiles(`${U}/example`, { order: ['ShowInfo.java', 'Show.java', 'BoxOffice.java', 'Till.java', 'Main.java'] }),
    mainClass: 'dailygrind.shows.Main',
    lineNotes: {
      'dailygrind/shows/ShowInfo.java:6': 'A record: final fields and no setters. Once a show is announced it cannot change, so any thread may read it without a lock.',
      'dailygrind/shows/ShowInfo.java:10': 'Validate in the compact constructor, so an invalid show never exists for any thread to see.',
      'dailygrind/shows/Show.java:11': 'The only shared, changing state in the design. The comment names its lock, as every guarded field should.',
      'dailygrind/shows/Show.java:18': 'No synchronized here: info is final and immutable, so reading it is always safe.',
      'dailygrind/shows/Show.java:23': 'synchronized locks this one Show. A sale for another show takes a different lock and never waits.',
      'dailygrind/shows/Show.java:28': 'putIfAbsent checks and claims the seat in one step, under the lock, so no caller can split them.',
      'dailygrind/shows/Show.java:31': 'Reads take the lock too. Without it, a reader could see a half-updated map or a stale count.',
      'dailygrind/shows/BoxOffice.java:9': 'A ConcurrentHashMap guards itself, so BoxOffice needs no lock to add or find shows.',
      'dailygrind/shows/BoxOffice.java:14': 'putIfAbsent: if two managers announce the same show at once, exactly one of them wins.',
      'dailygrind/shows/BoxOffice.java:20': 'BoxOffice holds no lock while it calls the show; the show takes its own.',
      'dailygrind/shows/Till.java:9': 'Not volatile, not atomic, no lock: one thread runs this till, so nothing else ever touches sold.',
      'dailygrind/shows/Main.java:12': 'Each till runs on its own thread, selling a different show.',
      'dailygrind/shows/Main.java:16': 'join() waits for the thread and makes everything it wrote visible to main, so reading sold below is safe.',
      'dailygrind/shows/Main.java:23': 'Seat 3 went to Ana, so Cy is turned away. Per-show locks never let a seat go twice.',
    },
    output: unitOutput(`${U}/example`),
    notes: [
      {
        tone: 'simplification',
        md: 'A real box office would also take payment, hold a seat while the customer pays, and keep sales in a database, which brings locking of its own. The next lesson, on optimistic and pessimistic locking, picks up that thread.',
      },
    ],
  },
  beforeAfter: {
    intro: 'Here is the box office written both ways, each with its tests: callers that lock the box office themselves, and a box office that takes its own lock. Then the same change request lands on each.',
    changeRequest: '"Festival weekend: a sale for one show must never wait for a sale for another."',
    before,
    beforeChanged,
    after,
    afterChanged,
    filesTouched: { before: countTouched(before, beforeChanged), after: countTouched(after, afterChanged) },
    summary:
      'Before, the lock lives in every caller, so splitting it per show edits `BoxOffice`, `Till` and `WebShop`, and a caller that misses the change still locks the old way. After, the lock is a private detail of `BoxOffice`: the change edits `BoxOffice.java`, adds `Show.java`, and leaves the callers and the tests exactly as they were.',
  },
  exerciseId: 'thread-safe-classes-show-locks',
  visualizerIds: ['lock-timeline'],
  tryIt:
    "The festival's `TicketService` sells every show under one lock, and it prints each ticket while holding that lock, so one slow printer stalls every show. Give each show its own lock: a booking for one show must go through while another show's ticket prints, two bookings for the same show still take turns, and no seat sells twice. The tests hold a ticket inside the printer and run 50 times; the timeline replays the one-lock problem your starter has.",
  whenToUse: {
    useWhen: [
      'Several threads share one object, such as a box office used by every till, the website and the app.',
      'The state splits into independent parts, such as shows, accounts or parking floors, so each part can have its own lock.',
      'Many keys arrive at run time, such as customers, and you need a bounded number of locks: stripe them.',
    ],
    avoidWhen: [
      'Only one thread uses the object. Confinement is simpler and faster than any lock.',
      'The state can be immutable. Build a new immutable copy instead of locking the old one.',
      'Most operations span several entities, such as moving a booking between shows. Fine-grained locks then need a fixed lock order, and one coarser lock may be simpler.',
    ],
    costs: [
      'More locks mean more to reason about, so which lock guards which field must be written down.',
      'Work across entities gets harder: swapping two shows’ seats needs both locks, taken in a fixed order.',
      'Striping and lazy creation add code that a single lock does not need.',
    ],
    alternatives: [
      'One coarse lock, when traffic is low; it is the simplest correct design.',
      'Immutable snapshots swapped through an `AtomicReference`, for state that is read far more than written.',
      'A thread-safe collection such as `ConcurrentHashMap`, when the state is one map and each update touches one key.',
      'Confinement: give each thread its own object and combine the results at the end.',
    ],
    comparison: {
      caption: 'Four ways to size the locking of shared state.',
      columns: ['Lock size', 'Who waits for whom', 'Locks in memory', 'Good for'],
      rows: [
        ['One lock for everything', 'Every caller waits for every other', 'One', 'Low traffic, or state that always changes together'],
        ['One lock per entity', 'Only callers of the same entity wait', 'One per entity', 'A known set of shows, accounts or floors'],
        ['Striped locks', 'Callers wait only when their keys share a stripe', 'A fixed number', 'Many keys, such as customers or sessions'],
        ['No lock (immutable or confined)', 'Nobody waits', 'None', 'Values, and state owned by one thread'],
      ],
    },
  },
  inTheJdk: [
    {
      api: '`java.util.concurrent.ConcurrentHashMap`',
      explanation: 'Fine-grained locking inside a map: reads take no lock, and an update locks only the bucket it changes. Java 5 to 7 striped it into 16 segments by default, and `computeIfAbsent` applies its function at most once per key, which makes lazy creation safe.',
    },
    {
      api: '`Collections.synchronizedMap(map)` and `Hashtable`',
      explanation: 'One lock for the whole map: every single call takes it. Iteration and compound steps such as check-then-put still need the caller to lock the map, the pain code’s problem in Java Development Kit (JDK) form.',
    },
    {
      api: '`String`, `LocalDate` and `BigDecimal`',
      explanation: 'Immutable classes: every method returns a new object instead of changing the old one, so they are thread-safe without a single lock.',
    },
    {
      api: '`ThreadLocalRandom.current()`',
      explanation: 'Thread confinement in the JDK: each thread gets its own random number generator, so threads never fight over one shared seed.',
    },
  ],
  interview: {
    whenToMention:
      'Whenever a design object is shared by several threads: a parking lot used by many gates, a booking service, a rate limiter, an elevator controller. Say which state is shared, which lock guards it, and why the lock is that size.',
    sayItLikeThis: [
      '`ShowInfo` is immutable and each `Till` counts on its own thread, so neither needs a lock. Only the seat map is shared and changing.',
      'Each `Show` locks itself, so sales for different shows run in parallel, while two sales for one show take turns.',
      'The lock is private to the class. Callers just call `book`, so I can change the locking later without touching them.',
    ],
    followUps: [
      {
        q: 'Why not one lock for the whole booking service?',
        a: 'It is correct and simplest, and I would start there if traffic were low. But every sale would wait for every other, even for unrelated shows. Per-show locks remove that waiting without making double-booking possible.',
      },
      {
        q: 'What if there are a million keys, not eight shows?',
        a: 'Then a lock per key costs too much memory, and creating them lazily needs care. I would stripe a fixed array of, say, 64 locks picked by hash code, or use `ConcurrentHashMap.compute`, which updates one key while locking only its bucket.',
      },
      {
        q: 'How do you handle an operation across two shows, such as swapping a ticket?',
        a: 'Take both show locks in one global order, for example by show id, so two swaps in opposite directions cannot deadlock. If such operations are common, a coarser lock may be the simpler design.',
      },
    ],
    redFlags: [
      'Callers that must remember to lock someone else’s object.',
      'A guarded field returned or exposed, so code outside the lock can read or change it.',
      '`synchronized` everywhere "to be safe", with no word about which state it protects.',
      'Creating locks or entities lazily with a plain `HashMap` check-then-put.',
    ],
  },
  mistakes: [
    'Locking writes but not reads. A reader without the lock can see a half-updated map, or a stale value that never refreshes.',
    'Returning a guarded collection, or a view of it, from a method. The caller then reads and changes it outside your lock.',
    'Making each method `synchronized` but letting callers combine them, such as `isFree` and then `reserve`. Each call is safe; the pair is not.',
    'Creating per-key locks lazily with get-then-put on a `HashMap`, so two threads end up with two different locks for one key.',
    'Calling slow or unknown code, such as a network call, while holding a lock that every thread needs.',
  ],
  quiz: [
    {
      kind: 'predictOutput',
      id: 'tsc-q1',
      prompt: 'Per-show locks are created on first use. What does this program print?',
      snippetId: 'thread-safe-classes-lazy-locks',
      distractors: ['true\n2\ntrue\n3\ntrue', 'true\n1\ntrue\n2\ntrue', 'false\n2\ntrue\n4\nfalse'],
      distractorWhy: [
        'The second `computeIfAbsent` finds "jazz" already in the map and never runs its function, so `made` stays at 1 after the first two lines.',
        '`putIfAbsent` takes a finished object, so `newLock` runs before the map even looks. Both calls create a lock, taking `made` to 3, although the second lock is thrown away.',
        '`computeIfAbsent` returns the value already stored, so `first` and `again` are one object; and the second `putIfAbsent` returns the stored poetry lock, so `kept` is that same lock.',
      ],
      why: '`computeIfAbsent` runs its function only when the key is missing and returns whatever is stored, so both calls return one lock and `made` is 1. A `putIfAbsent` argument is built before the call, so two calls make two locks (`made` is 3), and the second call returns the lock already in the map.',
    },
    {
      kind: 'single',
      id: 'tsc-q2',
      prompt: 'With one lock for the whole box office, Ana books jazz seat 7 while Ben books poetry seat 2. What happens?',
      options: [
        {
          text: 'Whoever asks second waits until the first sale finishes, although the two sales share no seat.',
          correct: true,
          why: 'One lock serializes every sale. That is correct, but here the waiting buys nothing.',
        },
        { text: 'Both sales run at once, because they touch different shows.', correct: false, why: 'That needs one lock per show. With one lock for everything, the second sale blocks.' },
        {
          text: 'The second booking throws an exception because the lock is taken.',
          correct: false,
          why: '`synchronized` never throws for a held lock; the thread simply blocks until the lock is free.',
        },
        { text: 'Poetry seat 2 could be sold twice.', correct: false, why: 'One lock is coarse but safe. Double-booking comes from a missing lock, not a big one.' },
      ],
    },
    {
      kind: 'multi',
      id: 'tsc-q3',
      prompt: 'Which of these need no lock at all?',
      options: [
        { text: 'A `ShowInfo` record shared by every till', correct: true, why: 'It is immutable, so nothing can change while others read it.' },
        {
          text: '`Till.sold`, read and written only by the thread running that till',
          correct: true,
          why: 'It is confined to one thread, and `Main` reads it only after `join()`, which makes the writes visible.',
        },
        {
          text: 'A map built in the constructor, copied with `Map.copyOf` into a final field',
          correct: true,
          why: 'An unmodifiable map in a final field is safely published and never changes.',
        },
        { text: 'A `HashMap` of seats that every till updates', correct: false, why: 'It is shared and changing, the one case that needs a lock or a thread-safe map.' },
        {
          text: 'An `int` counter that two tills both increment',
          correct: false,
          why: '`count++` is a read, an add and a write, so two tills can lose an update without a lock or an atomic.',
        },
      ],
    },
    {
      kind: 'spotLines',
      id: 'tsc-q4',
      prompt: 'This `BoxOffice` marks its fields "guarded by this", yet it is not thread-safe. Click the lines that break its locking policy.',
      file: unitFile(`${U}/quiz-spot`, 'BoxOffice.java'),
      answerLines: [27, 35, 39],
      why: {
        27: '`isFree` and `reserve` each take the lock, but between the two calls another thread can reserve the same seat. The check and the act must happen under one lock.',
        35: 'It hands out the guarded map itself. Callers then read and change it without the lock.',
        39: '`sold` is read without the lock, so a caller can see a stale count.',
      },
    },
    {
      kind: 'single',
      id: 'tsc-q5',
      prompt: 'Why stripe 16 locks over the customers instead of creating one lock per customer?',
      options: [
        {
          text: 'Memory stays fixed however many customers there are, and two customers share a lock only when their hash codes pick the same stripe.',
          correct: true,
          why: 'Striping trades a little extra waiting, on collisions, for a bounded number of locks and no lazy creation.',
        },
        {
          text: 'Sixteen locks always wait less than one lock per customer.',
          correct: false,
          why: 'Per-customer locks never collide, so they can wait less. Striping is about memory and simplicity, not raw speed.',
        },
        {
          text: 'Striping makes the four-ticket limit approximate.',
          correct: false,
          why: 'Each customer always maps to the same stripe, so their count is always guarded by one lock and stays exact.',
        },
        {
          text: 'A customer’s count is guarded by a different lock on each call, which spreads the load.',
          correct: false,
          why: 'The stripe comes from the hash code, which never changes for the same name. A different lock each time would break the guarding.',
        },
      ],
    },
  ],
  takeaways: [
    'Ask of every field whether it is shared and whether it changes; make it immutable or confined when you can, and lock only what is left.',
    'Keep the locks inside the class that owns the state, so callers never lock and the policy can change in one place.',
    'Size each lock to what it protects: one per entity, striped for many keys, and created with computeIfAbsent when it is lazy.',
  ],
  deeper: [
    {
      title: 'lazy initialization, done once',
      blocks: [
        {
          kind: 'prose',
          md: 'For a value per key, `computeIfAbsent` on a `ConcurrentHashMap` is the safe lazy creator: four tills that ask for the same seat chart at once get one chart, drawn once. For a single shared object, the holder idiom lets the Java Virtual Machine (JVM) do the work, because a class is initialized exactly once, on first use, and that initialization is thread-safe. [[double-checked-locking|Double-checked locking]] with a [[volatile-keyword|volatile]] field also works, but it is easy to get wrong.',
        },
        {
          kind: 'code',
          files: unitFiles(`${U}/deeper-lazy`, { only: ['SeatCharts.java', 'FloorPlan.java', 'Main.java'] }),
          runnable: false,
          caption: 'computeIfAbsent for one object per key; the holder idiom for one object in all.',
        },
      ],
    },
    {
      title: 'read-mostly state',
      blocks: [
        {
          kind: 'prose',
          md: 'When reads far outnumber writes, a single lock makes readers wait for each other for no reason. A [[read-write-lock|ReadWriteLock]] lets many readers in together and gives writers the lock alone. For small state, [[copy-on-write]] goes further: writers build a new immutable copy and swap it in, and readers never lock at all.',
        },
      ],
    },
    {
      title: 'thread safety, written down',
      blocks: [
        {
          kind: 'prose',
          md: 'A locking policy only works if the next person can see it. Say "thread-safe" or "not thread-safe" in every class comment, and put a guarded-by comment on every field that needs a lock, as `Show.holders` does. Error Prone, a static analysis tool from Google, can check a `@GuardedBy` annotation at compile time and flag reads outside the named lock.',
        },
      ],
    },
    {
      title: 'the classic form, and Java 21',
      blocks: [
        {
          kind: 'prose',
          md: 'Java 1.0 shipped `Hashtable` and `Vector`, which make every method `synchronized`: one lock per collection, like the pain code. Java 5 brought `ConcurrentHashMap` with 16 striped segments, and Java 8 rebuilt it to lock single buckets. Interview code on older Java still uses `synchronized` blocks on a private lock object, which is exactly what `Show` does with its own monitor.',
        },
        {
          kind: 'callout',
          tone: 'javaNote',
          md: 'Java 21 adds virtual threads. On Java 21, a virtual thread that blocks inside a `synchronized` block pins the platform thread under it, while a `ReentrantLock` does not, so code written for many virtual threads often uses `ReentrantLock`. JDK 24 removed that limitation (JDK Enhancement Proposal 491).',
        },
      ],
    },
    {
      title: 'choosing a technique, field by field',
      blocks: [
        {
          kind: 'decision',
          title: 'How should this field be made thread-safe?',
          tree: techniqueTree,
          caption: 'Answer the questions for one field; the path ends in a technique and the reason for it.',
        },
      ],
    },
  ],
  flashcards: [
    { front: 'Which fields of a class need a lock?', back: 'Only fields that are both shared between threads and changed after construction. Make the rest immutable or confine them to one thread.' },
    { front: 'What is thread confinement?', back: 'Keeping an object reachable by only one thread, so it needs no lock, such as a sale counter inside a till that one thread runs.' },
    { front: 'What is lock granularity?', back: 'How much state one lock covers. One lock for a whole service is coarse; one lock per show is fine-grained.' },
    { front: 'What is lock striping?', back: 'A fixed array of locks, with each key guarded by the lock its hash code picks. It bounds memory when there are too many keys for a lock each.' },
    { front: 'Why should a thread-safe class take its own locks?', back: 'So callers cannot forget them, guarded state never leaks, and the locking can change in one place.' },
    { front: 'How do you create a per-key object lazily and safely?', back: 'ConcurrentHashMap.computeIfAbsent: it looks, creates and stores as one atomic step, so every thread gets the same object.' },
    { front: 'Why is putIfAbsent(key, new Object()) wasteful?', back: 'Its argument is created on every call, even when the key is already there. computeIfAbsent creates only when needed.' },
  ],
  glossaryTerms: [
    'thread-safe',
    'thread',
    'immutable',
    'record',
    'thread-confinement',
    'lock-granularity',
    'lock-striping',
    'concurrent-hash-map',
    'compound-action',
    'lazy-initialization',
    'holder-idiom',
    'double-checked-locking',
    'volatile-keyword',
    'synchronized-keyword',
    'read-write-lock',
    'copy-on-write',
    'synchronized-wrapper',
    'race-condition',
  ],
  related: ['synchronized', 'concurrent-collections', 'optimistic-pessimistic', 'deadlock', 'object-pool', 'singleton', 'minimizing-mutability'],
};

export default threadSafeClassesLesson;
