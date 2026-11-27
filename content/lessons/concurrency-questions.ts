import type { ThreadTimelinePreset, WorkedLesson } from '../types';
import { unitFile, unitFiles, unitOutput } from '../java';
import { problemOutline } from '../problems/outline';

const U = 'lessons/lesson-10-8-concurrency-questions';

/** The text of one part of a bank problem, from the bank outline. */
function partText(problemId: string, part: number): string {
  const parts = problemOutline.find((p) => p.id === problemId)?.parts ?? '';
  const text = parts.split(/\s*P\d: /).filter((s) => s.trim().length > 0)[part - 1]?.trim() ?? '';
  return text.charAt(0).toUpperCase() + text.slice(1);
}

const titleOf = (problemId: string) => problemOutline.find((p) => p.id === problemId)?.title ?? problemId;

/** Bank problems whose last part shares state across threads: [id, shared state, the check-then-act]. */
const CONCURRENT_PARTS: [string, string, string][] = [
  ['parking-lot', 'The free spots', 'Find a free spot, then mark it taken'],
  ['movie-ticket-booking', "Each show's seats", 'See a seat free, then hold or book it'],
  ['rate-limiter', "Each client's tokens", 'Read the token count, then spend one'],
  ['lru-cache', 'The map and the recency list', 'Even `get` writes: it moves the entry to the front'],
  ['digital-wallet', 'Two accounts in every transfer', 'Check the balance, then move money between two accounts'],
];

const concurrentRows: string[][] = CONCURRENT_PARTS.map(([id, state, step]) => [`[${titleOf(id)}](/problems/${id})`, partText(id, 3), state, step]);

/** Two requests for seat A7 with no lock: both check, both book. */
export const doubleBookingTimeline: ThreadTimelinePreset = {
  title: 'Two users, one seat, no lock',
  threads: [
    { id: 'ana', label: "Ana's request" },
    { id: 'bo', label: "Bo's request" },
  ],
  shared: [{ id: 'seat', label: 'seat A7', value: 'free' }],
  steps: [
    { thread: 'ana', action: 'check A7 → free', caption: "Ana's request checks seat A7 and finds it free." },
    { thread: 'bo', action: 'check A7 → free', caption: "Before Ana's request books it, Bo's request checks the same seat. It is still free." },
    { thread: 'ana', action: 'book A7', shared: { seat: 'ana' }, caption: "Ana's request books the seat." },
    {
      thread: 'bo',
      action: 'book A7',
      shared: { seat: 'bo' },
      note: 'double booking',
      caption: "Bo's request books it too, writing over Ana's booking. Both users were told the seat is theirs.",
    },
  ],
};

/** The same two requests with the show's lock around the check and the booking. */
export const showLockTimeline: ThreadTimelinePreset = {
  title: 'Two users, one seat, one lock per show',
  threads: [
    { id: 'ana', label: "Ana's request" },
    { id: 'bo', label: "Bo's request" },
  ],
  locks: [{ id: 'show', label: 'show lock' }],
  shared: [{ id: 'seat', label: 'seat A7', value: 'free' }],
  steps: [
    { thread: 'ana', action: 'lock(show)', owner: { show: 'ana' }, caption: "Ana's request enters the synchronized book method and takes the show's lock." },
    { thread: 'bo', action: 'lock(show)', states: { bo: 'blocked' }, caption: "Bo's request asks for the same lock and waits." },
    { thread: 'ana', action: 'check A7 → free', caption: "Ana's request checks the seat while it holds the lock." },
    { thread: 'ana', action: 'book A7', shared: { seat: 'ana' }, caption: 'It books the seat. Nobody can check A7 in between, because nobody else holds the lock.' },
    { thread: 'ana', action: 'unlock(show)', owner: { show: null }, caption: "Ana's request returns true and releases the lock." },
    { thread: 'bo', action: 'lock(show)', owner: { show: 'bo' }, states: { bo: 'running' }, caption: "Bo's request wakes up and takes the lock." },
    { thread: 'bo', action: 'check A7 → taken', caption: 'This time the check sees the seat taken by Ana.' },
    {
      thread: 'bo',
      action: 'unlock(show)',
      owner: { show: null },
      note: 'one booking',
      caption: "Bo's request releases the lock and returns false, so Bo sees a clear error instead of a seat that is not really his.",
    },
  ],
};

export const concurrencyQuestionsLesson: WorkedLesson = {
  id: 'concurrency-questions',
  module: 'm10',
  order: 8,
  number: '10.8',
  format: 'worked',
  title: 'Concurrency questions in low-level design',
  idea: 'When a round asks "what if two users do this at once?", name the shared state, find the check-then-act on it, and make that whole step atomic; entry-level answers stop there, and senior answers add the lock\'s scope, how the fix could fail, and how to prove it.',
  minutes: 14,
  prerequisites: ['race-conditions', 'synchronized', 'thread-safe-classes'],
  outcomes: [
    'Recognize where concurrency questions come up in a round, and which shared state each bank problem puts at risk.',
    'Find the check-then-act in a design and choose what to lock: one lock, a finer lock, or one atomic operation.',
    'Answer a "two users at once" question at entry level, and know what a senior answer adds.',
  ],
  analogy: {
    title: "The box office's one pen",
    body: "Two clerks at two box office windows look at the same seating chart, both see seat 14 free, and both sell it. Faster clerks won't fix that. A rule will: you may sell a seat only while you hold the chart's one pen, and you hand the pen back right after the sale. Every concurrency question in a design round is some form of: who holds the pen, and for how long?",
  },
  workedExamples: [
    {
      title: 'Where the questions come up',
      intro:
        'Concurrency rarely opens a low-level design round. It shows up later, in a part or a follow-up, and the bank\'s problems show exactly which state it puts at risk.',
      blocks: [
        {
          kind: 'prose',
          md: "A [[race-condition|race condition]] is a bug whose result depends on how two threads' steps interleave. In design rounds it nearly always hides in a [[check-then-act]]: a thread checks something (\"is the spot free?\"), acts on the answer (\"take it\"), and another thread acts in between. [Lesson 9.3](/learn/m9/race-conditions) shows the mechanics; this lesson is about finding the race in a round and answering well.",
        },
        {
          kind: 'table',
          columns: ['Problem', 'Its Part 3', 'Shared state', 'The check-then-act'],
          rows: concurrentRows,
          caption: 'Five bank problems whose last part shares state across threads, with the step that can interleave.',
        },
        {
          kind: 'prose',
          md: 'In the least recently used (LRU) cache, even a read changes shared state, because a hit moves the entry to the front of the recency list. Watch for that pattern: any method that updates bookkeeping is a writer, whatever its name says.',
        },
        {
          kind: 'prose',
          md: 'Concurrency arrives through one of three doors: a later part like the ones above, a follow-up near the end ("What happens if two requests arrive at once?"), or your own remark while designing. The last door is the cheapest. One sentence such as "two gates could call `park` at the same moment, so I\'ll guard that step" shows you saw it, even if the round never comes back to it.',
        },
        {
          kind: 'callout',
          tone: 'interview',
          md: '[Lesson 9.1](/learn/m9/why-concurrency) explains why these questions exist: a real system serves many users at once, so the same objects meet many threads. A design that is correct for one user can still be wrong for two, and that is what the interviewer is checking.',
        },
      ],
    },
    {
      title: 'What to lock: one check-then-act, made atomic',
      intro:
        "Take [movie ticket booking](/problems/movie-ticket-booking)'s Part 3: two users, one seat, never a double booking. The useful question is not which keyword to type. It is which steps must happen as one.",
      blocks: [
        {
          kind: 'prose',
          md: 'Here is a `Show` written for one thread. `book` checks whether anyone has the seat, then records the booking: a check-then-act on [[shared-mutable-state|shared mutable state]], the map of bookings.',
        },
        {
          kind: 'code',
          files: unitFiles(`${U}/unsafe-booking`),
          runnable: false,
          caption: 'Correct for one user at a time. Look at the gap between the check on line 25 and the write on line 28.',
        },
        { kind: 'visualizer', id: 'thread-interleaving', preset: doubleBookingTimeline, caption: 'Step through two requests for the same seat, with no lock.' },
        {
          kind: 'prose',
          md: "The fix is to make the check and the write one [[atomicity|atomic]] step, so no other request can run between them. Marking `book` [[synchronized-keyword|synchronized]] does that: a thread must hold the show's lock to check or book, and only one thread holds it at a time. The lock belongs to one `Show`, so bookings for different shows never wait on each other, and that choice of scope is the [[lock-granularity|lock granularity]].",
        },
        { kind: 'visualizer', id: 'lock-timeline', preset: showLockTimeline, caption: 'The same two requests, with one lock per show.' },
        {
          kind: 'code',
          files: unitFiles(`${U}/safe-booking`, { order: ['Show.java', 'Main.java'] }),
          runnable: true,
          mainClass: 'movietickets.Main',
          output: unitOutput(`${U}/safe-booking`),
          caption: 'The fixed `Show`, raced a thousand times: two users released together by a latch, and exactly one booking in every round.',
        },
        {
          kind: 'prose',
          md: 'Point the same driver at the unlocked `Show` and the double bookings are no longer guaranteed to be zero: the count can differ from run to run, and a run that shows zero proves nothing. That is why the driver repeats the race, and why [lesson 9.15](/learn/m9/testing-concurrency) tests concurrent code with a [[count-down-latch|latch]] and many runs.',
        },
        {
          kind: 'prose',
          md: 'When the whole check-then-act fits in one method of a concurrent collection, that method can do the locking for you. `ConcurrentHashMap.putIfAbsent(seat, user)` records a booking only if nobody holds the seat, in one atomic call. Booking three seats together does not fit one call, so it needs a lock around the group.',
        },
        {
          kind: 'callout',
          tone: 'mistake',
          md: 'Reaching for `volatile` or a concurrent map by reflex. [[volatile-keyword|volatile]] makes a write visible to other threads, and a [[concurrent-hash-map|ConcurrentHashMap]] makes each call safe on its own, but neither joins two separate calls into one step. [Lesson 9.5](/learn/m9/visibility-volatile) and [lesson 9.8](/learn/m9/concurrent-collections) show the difference.',
        },
      ],
    },
    {
      title: 'Entry-level and senior answers',
      intro: 'Interviewers ask the same "two users at once" question at every level. What changes is how much of the answer you give before they have to ask for it.',
      blocks: [
        { kind: 'prose', md: 'Whatever the problem, answer in this order:' },
        {
          kind: 'prose',
          md: '1. **Name the shared state.** "The free spots are shared by every gate."\n2. **Find the check-then-act.** "Finding a free spot and taking it must be one step."\n3. **Choose the guard and its scope.** "One lock per floor, held only for the claim; the ticket is printed after."\n4. **Name the risks.** "Each claim takes one lock, so nothing can deadlock."\n5. **Say how you would prove it.** "Ten gates released at once by a latch, no spot assigned twice, over many runs."',
        },
        {
          kind: 'table',
          columns: ['Question', 'Entry-level answer', 'Senior answer'],
          rows: [
            [
              '[Parking lot](/problems/parking-lot): two cars reach the last spot at the same moment. What happens?',
              'Both gates could see the spot free and assign it twice. I would make `park` synchronized, so finding the spot and taking it happen as one step.',
              'Same race and the same first fix, but a synchronized `park` makes every gate wait for every other. Gates only collide on the same spot, so I would claim each spot with a compare-and-set, print the ticket outside any lock, and prove it with ten gates released together.',
            ],
            [
              '[Movie ticket booking](/problems/movie-ticket-booking): two users click the same seat. Who gets it?',
              "Whichever request takes the show's lock first. The second sees the seat taken and gets an error.",
              'One lock per show, never one for the whole service, and expiring holds use the same lock as confirming them. With a database behind it, a unique constraint on show and seat, or a version check, does the same job.',
            ],
            [
              '[Rate limiter](/problems/rate-limiter): one token is left, and two requests from the same client arrive together.',
              'Make `tryAcquire` synchronized, so reading and spending the token is one step.',
              'Buckets in a `ConcurrentHashMap` created with `computeIfAbsent`, and a lock per bucket, so clients never wait on each other. One atomic counter is not enough, because a refill changes two fields: the tokens and the refill time.',
            ],
            [
              '[Digital wallet](/problems/digital-wallet): two transfers run between the same two accounts in opposite directions.',
              'Lock both accounts for the whole transfer.',
              'Locking in the order the request names them can deadlock, because each transfer can hold one account and wait for the other. Lock the smaller account ID first, every time, and give each request an ID so a retry takes effect only once.',
            ],
          ],
          caption: 'The same questions answered at two levels. Both answers are correct; the senior one adds scope, failure modes and proof.',
        },
        {
          kind: 'prose',
          md: 'Both columns are correct. An entry-level answer that names the shared state and makes the check-then-act atomic is a passing answer, and many candidates never get that far. The senior column adds three things without being asked: the cost of the lock\'s scope, how the fix itself could fail (a [[deadlock]], or slow work done while holding the lock), and how to prove the fix works.',
        },
        {
          kind: 'callout',
          tone: 'interview',
          md: 'Unsure of the best fix? Say the correct simple one first, with its cost: "A synchronized `park` is safe. It makes every gate wait for every other, so if gates are busy I\'d lock per floor instead." A correct coarse lock with its cost named beats a clever fine-grained one you cannot finish.',
        },
      ],
    },
  ],
  tryIt:
    'Five "what if two users…?" drills, each a race from a bank problem. For each one, find the shared state and the check-then-act before you read the options, then pick the fix that closes the gap.',
  tryItBlocks: [
    {
      kind: 'quickCheck',
      question: {
        kind: 'single',
        id: 'cqs-d1',
        prompt:
          'Parking lot, Part 3: two entry gates call `park` at the same moment, and one spot is left. `park` finds the first free spot, then marks it taken. Which fix stops both cars getting the same spot?',
        options: [
          {
            text: 'Make finding the spot and marking it taken one atomic step, with a synchronized method or a compare-and-set on the spot',
            correct: true,
            why: 'The bug is the gap between the check and the act. One lock around both, or one atomic claim, closes it.',
          },
          {
            text: "Mark the spot's `occupied` field `volatile`",
            correct: false,
            why: '`volatile` makes each write visible, but both gates can still read false before either writes true.',
          },
          {
            text: 'Keep the spots in a `ConcurrentHashMap`',
            correct: false,
            why: 'Each map call is safe on its own, but finding a free spot and taking it are still two calls with a gap between them.',
          },
          {
            text: 'Add a short `Thread.sleep` before marking the spot, so the gates spread out',
            correct: false,
            why: 'Sleeping only shifts the timing. The gap is still there, and the race just gets rarer and harder to reproduce.',
          },
        ],
      },
    },
    {
      kind: 'quickCheck',
      question: {
        kind: 'single',
        id: 'cqs-d2',
        prompt:
          'Movie ticket booking: seat holds expire after ten minutes. A cleanup thread finds an expired hold and releases the seat, while at the same moment the user presses Confirm, whose code checks that the hold exists and then books the seat. What fixes it?',
        options: [
          {
            text: "Run confirm's check-and-book and the cleanup's check-and-release under the same lock, the show's, with confirm checking the expiry time inside it",
            correct: true,
            why: 'Both are check-then-acts on the same hold. Under one lock, either the cleanup releases first and confirm fails cleanly, or confirm books first and the cleanup finds nothing to release.',
          },
          {
            text: 'Lock confirm, but leave the cleanup thread unlocked, since it only deletes',
            correct: false,
            why: 'Deleting is a write. If only one side takes the lock, the other can still slip between the check and the act.',
          },
          {
            text: "Make the hold's expiry time a `volatile` field",
            correct: false,
            why: 'Each thread then sees the latest expiry time, but the check and the act are still separate steps that can interleave.',
          },
          {
            text: 'Have the cleanup thread wait a second after finding an expired hold',
            correct: false,
            why: 'A delay narrows the window but never closes it, and the bug becomes harder to reproduce.',
          },
        ],
      },
    },
    {
      kind: 'quickCheck',
      question: {
        kind: 'single',
        id: 'cqs-d3',
        prompt:
          'Rate limiter, Part 3: Ana has one token left, and two of her requests call `tryAcquire` at the same moment. It reads `tokens`, checks that it is above zero, then writes `tokens - 1`. Which fix is correct and keeps other clients from waiting on Ana?',
        options: [
          {
            text: "Guard the refill, the check and the spend with each bucket's own lock, such as a synchronized `tryAcquire`",
            correct: true,
            why: 'The read, the check and the write become one step, and because the lock belongs to one bucket, other clients never wait on it.',
          },
          {
            text: 'Make `tokens` volatile',
            correct: false,
            why: 'Both requests can still read 1 before either writes 0, so both pass: a lost update.',
          },
          {
            text: 'Lock the whole `RateLimiter` for every request',
            correct: false,
            why: 'That is safe, but every client then waits for every other client. A lock per bucket gives the same guarantee without the waiting.',
          },
          {
            text: 'Store `tokens` in an `AtomicInteger`, then call `get()` and `set(value - 1)`',
            correct: false,
            why: 'Each call is atomic, but get and then set are still two steps with a gap. Only one atomic step, such as `compareAndSet` in a loop, or a lock, closes it.',
          },
        ],
      },
    },
    {
      kind: 'quickCheck',
      question: {
        kind: 'single',
        id: 'cqs-d4',
        prompt:
          'Least recently used (LRU) cache, Part 3: `put` takes the write lock of a `ReentrantReadWriteLock` and `get` takes the read lock, so readers can share. Under load, the recency list gets corrupted. What fixes it?',
        options: [
          {
            text: '`get` moves the entry to the front of the list, which is a write, so it needs the exclusive lock too',
            correct: true,
            why: 'In this cache every hit changes the recency order. Two readers moving nodes at once can tangle the linked list.',
          },
          {
            text: 'Swap the read-write lock for `synchronized` on `put` only',
            correct: false,
            why: '`get` would then run with no lock at all, and the list would break even faster.',
          },
          {
            text: 'Keep the entries in a `ConcurrentHashMap` and keep the read lock for `get`',
            correct: false,
            why: 'The map is not the part that breaks. The linked list behind it is still changed by two threads at once.',
          },
          {
            text: "Make the list's head and tail fields `volatile`",
            correct: false,
            why: 'Moving a node updates several pointers. Making single fields visible does not make the move atomic.',
          },
        ],
      },
    },
    {
      kind: 'quickCheck',
      question: {
        kind: 'single',
        id: 'cqs-d5',
        prompt:
          "Digital wallet, Part 3: `transfer(from, to)` locks `from`, then locks `to`. Ana sends Bo money while Bo sends Ana money, and both transfers hang forever. What fixes it?",
        options: [
          {
            text: 'Always lock the two accounts in one global order, such as the smaller account ID first',
            correct: true,
            why: 'Both transfers then reach for the same account first, so one waits before holding anything and no cycle can form. That is lock ordering.',
          },
          {
            text: 'Lock `to` first, then `from`',
            correct: false,
            why: 'That only flips the cycle: each transfer still holds one account and waits for the other.',
          },
          {
            text: "Make each balance an `AtomicLong` and drop the locks",
            correct: false,
            why: 'Each balance then changes atomically, but a transfer is two changes, and the balance check is a check-then-act of its own.',
          },
          {
            text: 'Give each account a second lock for its history',
            correct: false,
            why: 'More locks with no agreed order make deadlock more likely, not less.',
          },
        ],
      },
    },
  ],
  visualizerIds: [],
  interview: {
    whenToMention:
      'When a part or follow-up mentions several gates, two users, concurrent requests or thread safety, and once, briefly, whenever your design has state that many callers update. One sentence while designing ("two gates could park at once; I\'ll guard that") is worth more than a paragraph at the end.',
    sayItLikeThis: [
      'The shared state here is the set of free spots. The race is between finding a free spot and taking it, so those two steps have to happen as one.',
      "I'll lock per show rather than the whole service, because two shows never compete for the same seat.",
      "I'll charge the card and send the email after releasing the lock; only the check and the booking need it.",
      'To prove it, I would release ten threads at once with a CountDownLatch, assert that exactly one booking succeeds, and run that test many times.',
    ],
    followUps: [
      {
        q: 'Why not make every method synchronized?',
        a: 'For one object it is correct, and a fine first answer. But it makes unrelated work wait, and it does not help when one operation spans two objects, such as a transfer. I would lock exactly the state each check-then-act touches.',
      },
      {
        q: 'Would you use a ConcurrentHashMap instead of a lock?',
        a: 'When the whole check-then-act fits in one of its atomic methods, yes: `putIfAbsent`, `computeIfAbsent` or `merge`. Booking one seat fits `putIfAbsent`. Booking three seats together does not, so that needs a lock around the group.',
      },
      {
        q: 'How do you know your fix works?',
        a: 'A test that starts many threads together with a CountDownLatch, sends them all at the same seat, and asserts exactly one success, repeated many times. One passing run proves little, which is the point of lesson 9.15.',
      },
    ],
    redFlags: [
      'Saying "I\'d use a ConcurrentHashMap" as if that made a check-then-act across two calls safe.',
      'Answering a race that needs atomicity with `volatile`.',
      'One global lock for everything, with no word about what it costs.',
      'Holding a lock while doing slow work such as a payment call.',
      'Dismissing the question: "users won\'t really click at the same moment."',
    ],
  },
  mistakes: [
    'Treating a concurrency question as a keyword quiz. Start from the shared state and the check-then-act, then pick the tool.',
    'Fixing a check-then-act with `volatile` or a concurrent collection. Both make single operations safe; neither joins two operations into one.',
    'Holding the lock while charging a card or sending an email. Keep only the check-then-act inside it.',
    'Taking two locks in whatever order the request names them. Pick one global order, such as by ID.',
    'Calling code thread-safe without a test that starts threads together and runs many times.',
  ],
  quiz: [
    {
      kind: 'predictOutput',
      id: 'cqs-q1',
      prompt: '`putIfAbsent` is a check-then-act done in one atomic call. What does this print?',
      snippetId: 'concurrency-questions-put-if-absent',
      distractors: ['null\nnull\nbo', 'ana\nbo\nbo', 'null\nana\nbo'],
      distractorWhy: [
        'The second call finds A7 taken, so it stores nothing and returns the current holder, ana. Only `put` would overwrite.',
        'The first call finds no holder, so it returns null: there was no previous value to return.',
        '`putIfAbsent` never replaces an existing value, so A7 still belongs to ana at the end.',
      ],
      why: 'The first call finds no holder, stores ana and returns null. The second finds ana, stores nothing and returns ana, so the seat stays with ana.',
    },
    {
      kind: 'spotLines',
      id: 'cqs-q2',
      prompt: "Two users call `book` for seat A7 at the same moment. Click the two lines between which the other user's request can slip in.",
      file: unitFile(`${U}/unsafe-booking`, 'Show.java'),
      answerLines: [25, 28],
      why: {
        25: 'The check. Both requests can find no booking here before either one writes.',
        28: 'The act. Each request writes its own booking, so the second silently replaces the first.',
      },
    },
    {
      kind: 'single',
      id: 'cqs-q3',
      prompt: 'The interviewer asks, "What happens if two users book the same seat at once?" Which answer passes at entry level?',
      options: [
        {
          text: 'Both could see it free and book it. I would make booking synchronized, so the check and the booking happen as one step.',
          correct: true,
          why: 'It names the race and closes the gap between the check and the act, which is the core of every good answer.',
        },
        {
          text: 'Nothing goes wrong, because the bookings are in a `HashMap`.',
          correct: false,
          why: '`HashMap` is not thread-safe at all, and even a thread-safe map would not join the check and the booking into one step.',
        },
        {
          text: 'I would mark the map field `volatile`.',
          correct: false,
          why: 'That only makes the reference to the map visible. Both requests can still check before either books.',
        },
        {
          text: 'Users rarely click at the same moment, so it can be ignored.',
          correct: false,
          why: 'Rare is not never, and Part 3 asks for it outright. Dismissing the question is a red flag.',
        },
      ],
    },
    {
      kind: 'multi',
      id: 'cqs-q4',
      prompt: 'Which of these does a senior answer add to "make it synchronized"? Select all that apply.',
      options: [
        {
          text: "The lock's scope and its cost, such as one lock per show instead of one for the service",
          correct: true,
          why: 'Scope decides how much unrelated work waits. Naming it shows you see the trade-off.',
        },
        { text: 'How the fix could fail, such as deadlock when two locks are taken', correct: true, why: 'Locks bring failures of their own, and lock ordering is the standard answer for two accounts.' },
        { text: 'How to prove it, with threads released together and many runs', correct: true, why: 'One passing run proves little. A latch and repetition make a test that can catch the race.' },
        { text: '`volatile` on every field, to be safe', correct: false, why: '`volatile` fixes visibility, not a check-then-act. Adding it everywhere signals guessing.' },
        {
          text: 'Lock-free atomics everywhere, because locks are slow',
          correct: false,
          why: 'Atomics fit updates to one variable. For a step across several fields, a small lock is clearer and fast enough.',
        },
      ],
    },
    {
      kind: 'single',
      id: 'cqs-q5',
      prompt: "`BookingService.confirm` holds the show's lock while it charges the card and sends the confirmation email. What is wrong?",
      options: [
        {
          text: 'Every other booking for that show waits on slow work; keep only the check-then-act inside the lock and do the slow work after',
          correct: true,
          why: 'Hold a lock only as long as the rule it protects needs. A payment call takes far longer than updating a map.',
        },
        {
          text: 'Nothing: holding the lock longer is always safer',
          correct: false,
          why: 'Longer is not safer, only slower. The seat is already safe once the booking is recorded under the lock.',
        },
        {
          text: 'The email should be sent before the lock is taken',
          correct: false,
          why: 'Then a customer could be told a seat is theirs and lose it to someone else. Record the booking first, then notify.',
        },
        {
          text: 'The lock should be global, so all shows share it',
          correct: false,
          why: 'That makes the waiting worse: every show would queue behind this slow work.',
        },
      ],
    },
  ],
  takeaways: [
    'Concurrency questions arrive as a later part, a "two users at once" follow-up, or your own remark about shared state.',
    'Answer in order: name the shared state, find the check-then-act, and make that whole step atomic with one lock or one atomic call.',
    'Entry-level answers make the step atomic; senior answers also size the lock, name how the fix could fail, and say how they would prove it.',
  ],
  deeper: [
    {
      title: 'Module 9, question by question',
      blocks: [
        {
          kind: 'table',
          columns: ['The question in your head', 'Where Module 9 answers it'],
          rows: [
            ['Why do these questions exist at all?', '[9.1 Why concurrency shows up](/learn/m9/why-concurrency)'],
            ['Who runs the requests, and on which threads?', '[9.2 Threads and executors](/learn/m9/threads-executors)'],
            ['Why does the check-then-act break?', '[9.3 Race conditions](/learn/m9/race-conditions)'],
            ['How do I make two steps one?', '[9.4 synchronized and intrinsic locks](/learn/m9/synchronized)'],
            ['Why does volatile not fix it?', '[9.5 Visibility, volatile, happens-before](/learn/m9/visibility-volatile)'],
            ['Can readers share while one thread writes?', '[9.6 Explicit locks](/learn/m9/explicit-locks)'],
            ['Can I avoid the lock?', '[9.7 Atomics and compare-and-set](/learn/m9/atomics-cas)'],
            ['Is a concurrent map enough?', '[9.8 Concurrent collections](/learn/m9/concurrent-collections)'],
            ['What if work queues up for a background thread?', '[9.9 Producer–consumer](/learn/m9/producer-consumer)'],
            ['Could two locks deadlock?', '[9.10 Deadlock, livelock, starvation](/learn/m9/deadlock)'],
            ['How do threads wait for each other, or limit how many run?', '[9.11 Coordination tools](/learn/m9/coordination-tools)'],
            ['How big should each lock be?', '[9.12 Designing thread-safe classes](/learn/m9/thread-safe-classes)'],
            ['What if the data lives in a database?', '[9.13 Optimistic vs. pessimistic locking](/learn/m9/optimistic-pessimistic)'],
            ['What about slow calls that could run at once?', '[9.14 Async workflows with CompletableFuture](/learn/m9/completable-future)'],
            ['How do I prove the fix works?', '[9.15 Testing concurrent code](/learn/m9/testing-concurrency)'],
          ],
          caption: 'Every Module 9 lesson, by the question it answers in a round.',
        },
      ],
    },
    {
      title: 'atomics instead of locks',
      blocks: [
        {
          kind: 'prose',
          md: "When the whole step touches one variable, an atomic can replace the lock. A parking spot's `AtomicBoolean` with `compareAndSet(false, true)` claims the spot in one step, and a gate that loses simply tries the next spot; [lesson 9.7](/learn/m9/atomics-cas) shows [[compare-and-set]] loops. Once the step spans two variables, such as a token count and a refill time, a small lock is clearer.",
        },
      ],
    },
    {
      title: 'the same question with a database',
      blocks: [
        {
          kind: 'prose',
          md: 'If bookings lived in a database, the guard would move there: a unique constraint on show and seat, or a version column checked on save. That is [[optimistic-locking|optimistic locking]], and [lesson 9.13](/learn/m9/optimistic-pessimistic) compares it with [[pessimistic-locking|pessimistic locking]]. In a low-level design round, mention it in one sentence and keep the in-memory lock in your code.',
        },
      ],
    },
    {
      title: "two locks, and the order you take them in",
      blocks: [
        {
          kind: 'prose',
          md: 'An operation that touches two objects, such as a transfer, needs both locks. Take them in one global order, such as by account ID, and two transfers can never each hold one lock while waiting for the other; that is [[lock-ordering|lock ordering]], from [lesson 9.10](/learn/m9/deadlock). Say the order out loud, because it is the part interviewers listen for.',
        },
      ],
    },
  ],
  flashcards: [
    {
      front: 'Where do concurrency questions come up in a design round?',
      back: 'As a later part (several gates, two users, concurrent requests), as a follow-up near the end, or when you point out shared state yourself.',
    },
    { front: 'What do you name first in a concurrency answer?', back: "The shared state: the data several threads read and write, such as the free spots or a show's seats." },
    { front: "Why doesn't volatile fix a double booking?", back: 'It makes writes visible, but the check and the booking are still two steps another thread can slip between.' },
    { front: 'When is a ConcurrentHashMap enough on its own?', back: 'When the whole check-then-act fits in one atomic call, such as putIfAbsent for one seat.' },
    {
      front: 'What does a senior answer add to "make it synchronized"?',
      back: "The lock's scope and its cost, how the fix could fail (deadlock, slow work under the lock), and how to prove it.",
    },
    { front: 'How do you avoid deadlock in a transfer between two accounts?', back: 'Lock both accounts in one global order, such as the smaller ID first.' },
    {
      front: 'How do you test a fix for a race?',
      back: 'Start many threads together with a CountDownLatch, send them at the same resource, assert one exact result, and repeat many times.',
    },
  ],
  glossaryTerms: [
    'race-condition',
    'check-then-act',
    'shared-mutable-state',
    'atomicity',
    'synchronized-keyword',
    'lock-granularity',
    'count-down-latch',
    'volatile-keyword',
    'concurrent-hash-map',
    'deadlock',
    'compare-and-set',
    'optimistic-locking',
    'pessimistic-locking',
    'lock-ordering',
  ],
  related: ['why-concurrency', 'race-conditions', 'synchronized', 'thread-safe-classes', 'deadlock', 'optimistic-pessimistic', 'testing-concurrency', 'level-expectations'],
};

export default concurrencyQuestionsLesson;
