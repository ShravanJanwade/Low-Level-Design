import type { DecisionNode, StandardLesson, ThreadTimelinePreset, UmlDiagram } from '../types';
import { countTouched, unitFiles, unitOutput } from '../java';

const U = 'lessons/lesson-9-13-optimistic-pessimistic';

/** Step 1: a checkout lock held for as long as a person takes to edit. */
const checkoutTimeline: ThreadTimelinePreset = {
  title: 'Locked while Maya types',
  threads: [
    { id: 'maya', label: 'Maya (phone)' },
    { id: 'sam', label: 'Sam (phone)' },
    { id: 'kitchen', label: 'Kitchen display' },
  ],
  locks: [{ id: 'checkout', label: 'board checkout' }],
  shared: [{ id: 'version', label: 'version', value: '1' }],
  steps: [
    { thread: 'maya', action: 'checkOut()', owner: { checkout: 'maya' }, caption: 'Maya opens the specials editor on her phone, which checks the board out to her.' },
    { thread: 'maya', action: 'edits latte price', caption: 'She starts changing the latte price. With customers at the counter, that can take minutes.' },
    { thread: 'sam', action: 'checkOut() → busy', caption: 'Sam wants a ten-second fix to the scone price. The board is checked out, so he is turned away.' },
    { thread: 'kitchen', action: 'checkOut() → busy', caption: 'The last scone sells. The kitchen display cannot take it off the board either.' },
    {
      thread: 'maya',
      action: 'still editing',
      caption: 'Maya is still typing. If her phone died now, the board would stay checked out until someone cleared it by hand.',
    },
    { thread: 'maya', action: 'checkIn(latte 475)', owner: { checkout: null }, shared: { version: '2' }, states: { maya: 'done' }, caption: 'Maya saves and checks the board back in, as version 2.' },
    { thread: 'kitchen', action: 'checkOut()', owner: { checkout: 'kitchen' }, caption: 'Only now can the kitchen check the board out.' },
    {
      thread: 'kitchen',
      action: 'checkIn(no scone)',
      owner: { checkout: null },
      shared: { version: '3' },
      caption: 'The kitchen saves version 3. Every edit waited for the slowest editor in front of it.',
    },
  ],
};

/** Step 2: the optimistic design. Each save names the version its edit started from. */
const versionDiagram: UmlDiagram = {
  classes: [
    {
      id: 'specials',
      name: 'SpecialsBoard',
      kind: 'class',
      x: 2,
      y: 2,
      fields: [{ visibility: '-', name: 'current', type: 'AtomicReference<Board>', isFinal: true }],
      methods: [
        { visibility: '+', name: 'current', params: '', returns: 'Board' },
        { visibility: '+', name: 'save', params: 'expectedVersion, edit', returns: 'Board' },
        { visibility: '+', name: 'update', params: 'change', returns: 'Board' },
      ],
    },
    {
      id: 'board',
      name: 'Board',
      kind: 'record',
      x: 56,
      y: 2,
      fields: [
        { visibility: '-', name: 'version', type: 'long', isFinal: true },
        { visibility: '-', name: 'prices', type: 'Map<String, Long>', isFinal: true },
      ],
      methods: [
        { visibility: '+', name: 'withPrice', params: 'item, cents', returns: 'Board' },
        { visibility: '+', name: 'without', params: 'item', returns: 'Board' },
      ],
    },
    {
      id: 'stale',
      name: 'StaleBoardException',
      kind: 'class',
      x: 2,
      y: 26,
      fields: [],
      methods: [{ visibility: '+', name: 'StaleBoardException', params: 'startedFrom, current', returns: '' }],
    },
  ],
  relations: [
    { id: 'r-current', from: 'specials', to: 'board', kind: 'association', navigable: true, label: 'current', toMultiplicity: '1', field: 'current' },
    { id: 'r-throws', from: 'specials', to: 'stale', kind: 'dependency', label: 'throws' },
  ],
};

/** Step 3: the version check failing, then passing after a reload. */
const versionTimeline: ThreadTimelinePreset = {
  title: 'Two edits, one version check',
  threads: [
    { id: 'maya', label: 'Maya (phone)' },
    { id: 'sam', label: 'Sam (phone)' },
  ],
  shared: [
    { id: 'version', label: 'version', value: '1' },
    { id: 'scone', label: 'scone', value: '300' },
    { id: 'latte', label: 'latte', value: '450' },
  ],
  steps: [
    { thread: 'maya', action: 'read board, v1', caption: 'Maya opens the editor and reads the board at version 1. Nothing is locked.' },
    { thread: 'sam', action: 'read board, v1', caption: 'Sam opens it too, also at version 1. Neither waits for the other.' },
    {
      thread: 'sam',
      action: 'save scone, from v1',
      shared: { version: '2', scone: '325' },
      states: { sam: 'done' },
      caption: 'Sam saves first. The board is still at version 1, so his save lands and the version becomes 2.',
    },
    {
      thread: 'maya',
      action: 'save latte, from v1',
      caption: 'Maya saves, saying her edit started from version 1. The board is at version 2, so the save is refused with a StaleBoardException.',
    },
    { thread: 'maya', action: 'reload → v2', caption: "Maya reloads. Her screen now shows Sam's scone price, and her latte change is still in her hands." },
    {
      thread: 'maya',
      action: 'save latte, from v2',
      shared: { version: '3', latte: '475' },
      states: { maya: 'done' },
      caption: 'She saves again from version 2. Nothing changed in between, so it lands as version 3, with both edits kept.',
    },
  ],
};

/** Step 5: which strategy fits. */
const whichLockTree: DecisionNode = {
  id: 'pause',
  question: 'Does an edit span a long pause?',
  options: [
    {
      label: 'Yes',
      next: {
        id: 'optimistic-version',
        recommendation: 'Optimistic, with a version number',
        reason: 'Holding a lock while a person types or a network call runs blocks everyone, and an abandoned edit would hold it forever. A version check costs nothing until two saves collide.',
      },
    },
    {
      label: 'No',
      next: {
        id: 'twice',
        question: 'Can the change safely run twice?',
        options: [
          {
            label: 'No',
            next: {
              id: 'pessimistic-effects',
              recommendation: 'Pessimistic, or move the side effect out',
              reason: 'A retry loop may run the change more than once. Take a short lock, or charge the card only after the save has succeeded.',
            },
          },
          {
            label: 'Yes',
            next: {
              id: 'collide',
              question: 'Do writers often collide on one record?',
              options: [
                {
                  label: 'Rarely',
                  next: {
                    id: 'optimistic-cas',
                    recommendation: 'Optimistic: compare-and-set and retry',
                    reason: 'Retries are rare and cheap, and nobody ever waits for a lock.',
                  },
                },
                {
                  label: 'Often',
                  next: {
                    id: 'pessimistic-short',
                    recommendation: 'Pessimistic: a short lock',
                    reason: 'When most attempts collide, optimistic writers keep redoing their work. A short lock lets them queue and do it once each.',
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

const SNAPSHOT_ORDER = ['SpecialsBoard.java', 'Board.java', 'StaleBoardException.java', 'ManagerApp.java', 'KitchenDisplay.java', 'SpecialsTest.java', 'AbandonedEditTest.java'];

const before = unitFiles(`${U}/before`, { order: SNAPSHOT_ORDER });
const beforeChanged = unitFiles(`${U}/before-changed`, { order: SNAPSHOT_ORDER });
const after = unitFiles(`${U}/after`, { order: SNAPSHOT_ORDER });
const afterChanged = unitFiles(`${U}/after-changed`, { order: SNAPSHOT_ORDER });

export const optimisticPessimisticLesson: StandardLesson = {
  id: 'optimistic-pessimistic',
  module: 'm9',
  order: 13,
  number: '9.13',
  title: 'Optimistic vs. pessimistic locking',
  idea: 'Pessimistic locking holds a lock while you edit, so nobody else can change the data; optimistic locking holds nothing and checks a version number when you save, so a conflicting save fails and is retried.',
  minutes: 13,
  prerequisites: ['atomics-cas', 'thread-safe-classes', 'immutability-records'],
  outcomes: [
    'Explain how pessimistic and optimistic locking each prevent a lost update, and what each one costs.',
    'Implement an optimistic save with a version number and compareAndSet, and an automatic update with a retry loop.',
    'Choose between them from how often writers collide and how long an edit takes.',
  ],
  analogy: {
    title: 'Locking the document, or checking before you save',
    body: 'Two colleagues need to edit one shared document. One way is to lock it while you edit: nobody else can type until you close it, which is safe but painful when you go to lunch with it open.\n\nThe other way is to edit freely and check, just before saving, whether anyone saved since you opened it. Usually nobody has and your save goes through; if someone did, you reload, redo your change on top of theirs, and save again.',
  },
  pain: {
    story:
      "Daily Grind's specials board lists today's prices, and managers edit it from the till. To stop two managers overwriting each other, `SpecialsBoard` uses [[pessimistic-locking|pessimistic locking]]: `checkOut` locks the board for one editor, and nobody else may edit until `checkIn`. It works, and the tests pass.",
    code: unitFiles(`${U}/pain`, { order: ['SpecialsBoard.java', 'Board.java', 'Main.java'] }),
    changeRequest: '"Managers will edit the specials from their phones, and the kitchen display will take items off the board the moment they sell out."',
    hurts: [
      'Run it: while Maya’s editor is open, Sam’s ten-second price fix and the kitchen’s sold-out mark are both turned away, although they touch different items.',
      'Editing on a phone takes minutes, and the board stays locked the whole time. If the phone dies mid-edit, it stays locked until someone clears it by hand.',
      'The kitchen updates the board many times an hour. Under a checkout lock, each of those updates fails whenever any manager is typing.',
    ],
  },
  steps: [
    {
      title: 'Locking while you edit',
      md: 'Pessimistic locking assumes a conflict will happen, so it prevents one: take the lock first, edit, then release it. Here the lock is held for as long as a person takes to edit, minutes rather than microseconds. Everyone else waits or is turned away the whole time, and a lock whose owner disappears is never released at all. Step through Maya’s edit.',
      diagram: { kind: 'visualizer', id: 'lock-timeline', preset: checkoutTimeline, caption: 'A checkout lock held across minutes of editing.' },
    },
    {
      title: 'Give every save a version number',
      md: '[[optimistic-locking|Optimistic locking]] assumes conflicts are rare and locks nothing. Instead, each `Board` carries a [[version-number|version number]], and every edit makes a new, [[immutable]] `Board` with the next version. An edit remembers the version it started from, and a save succeeds only if the board is still at that version; otherwise it throws `StaleBoardException` instead of causing a [[lost-update|lost update]].',
      diagram: {
        kind: 'umlCode',
        title: 'An optimistic specials board',
        diagram: versionDiagram,
        files: unitFiles(`${U}/example`, { only: ['SpecialsBoard.java', 'Board.java', 'StaleBoardException.java'] }),
        caption: '`SpecialsBoard` holds the current `Board` in an `AtomicReference`. Click a class to open its code.',
      },
    },
    {
      title: 'Check the version when you save',
      md: 'Maya and Sam open the board at once, and nobody waits. Sam saves first, so the board moves to version 2. Maya’s save still says version 1, so it is refused, and her app reloads the board and applies her change again on top of Sam’s. Both edits survive, and no lock was ever held.',
      diagram: { kind: 'visualizer', id: 'lock-timeline', preset: versionTimeline, caption: 'A version check fails, then passes after a reload.' },
    },
    {
      title: 'Compare-and-set, and a retry loop',
      md: 'Checking the version and then writing are two steps, and another thread could save between them. So `save` writes with [[compare-and-set]]: `current.compareAndSet(seen, next)` swaps in the new board only if the reference is still the one it read. The kitchen’s automatic edits have no person to resolve a conflict, so `update` simply loops: read, apply the change, compare-and-set, and try again if someone got in first.',
      diagram: {
        kind: 'code',
        files: unitFiles(`${U}/example`, { only: ['SpecialsBoard.java'] }),
        runnable: false,
        caption: '`save` refuses a stale edit; `update` re-reads and retries until its compare-and-set lands.',
      },
      callout: {
        tone: 'intuition',
        md: 'The version number covers the minutes a person spends editing; `compareAndSet` covers the microseconds between reading the board and writing it. `save` needs both checks, while `update` needs only the second, because it re-reads the board on every try.',
      },
    },
    {
      title: 'When each one wins',
      md: 'Neither approach is better everywhere. Optimistic locking wins when conflicts are rare and an edit spans a long pause, because nobody ever waits. Pessimistic locking wins when writers collide constantly, since optimistic writers would keep redoing their work, and when a change cannot safely run twice. Follow the questions for your case.',
      diagram: { kind: 'decision', title: 'Optimistic or pessimistic?', tree: whichLockTree, caption: 'Answer for one kind of edit; the path ends in a strategy and the reason for it.' },
    },
  ],
  example: {
    intro:
      'Four files: the optimistic `SpecialsBoard`, the immutable `Board`, the `StaleBoardException` a stale save throws, and a driver in which Maya hits a conflict and two kitchen screens edit at once. Turn on line notes for the reasoning behind each line.',
    files: unitFiles(`${U}/example`, { order: ['SpecialsBoard.java', 'Board.java', 'StaleBoardException.java', 'Main.java'] }),
    mainClass: 'dailygrind.specials.Main',
    lineNotes: {
      'dailygrind/specials/SpecialsBoard.java:9': 'The whole board lives in one AtomicReference. Swapping that one reference publishes a complete new board at once.',
      'dailygrind/specials/SpecialsBoard.java:17': 'No lock to read. Boards are immutable, so a reader always sees a whole version, never half an edit.',
      'dailygrind/specials/SpecialsBoard.java:23': 'The version check: if anyone saved since this person opened the editor, refuse rather than overwrite their change.',
      'dailygrind/specials/SpecialsBoard.java:26': 'The edit runs on the board just read and returns a new board with the next version.',
      'dailygrind/specials/SpecialsBoard.java:27': 'compareAndSet writes only if the reference is still seen, closing the gap between checking the version and writing.',
      'dailygrind/specials/SpecialsBoard.java:35': 'The retry loop. An automatic change has no person to ask, so it simply tries again on the fresh board.',
      'dailygrind/specials/SpecialsBoard.java:37': 'The change is applied to whatever board is current, so it never throws away someone else’s edit. It may run more than once, so it must have no side effects.',
      'dailygrind/specials/Board.java:14': 'A sorted, unmodifiable copy: nobody can change a board after it is made, and it always prints in the same order.',
      'dailygrind/specials/Board.java:22': 'Every edit returns a new board with version + 1. The old board stays as it was for anyone still reading it.',
      'dailygrind/specials/Main.java:12': 'Maya and Sam both open the editor at version 1. Nobody is locked out.',
      'dailygrind/specials/Main.java:18': 'Maya’s edit started from version 1, but Sam saved version 2 meanwhile, so this throws.',
      'dailygrind/specials/Main.java:21': 'On a conflict, the app reloads and applies Maya’s change again, on top of Sam’s.',
      'dailygrind/specials/Main.java:30': 'Join both screens before printing, so the output is the same on every run.',
      'dailygrind/specials/Main.java:41': 'Both screens update at the same moment. If one compare-and-set loses, update loops, so both items come off.',
    },
    output: unitOutput(`${U}/example`),
    notes: [
      {
        tone: 'simplification',
        md: 'A real specials board would live in a database, where the version check is part of the update statement (see Go deeper). The in-memory `AtomicReference` shows the same idea, with the same way of failing.',
      },
    ],
  },
  beforeAfter: {
    intro: 'Here is the board written both ways, each with its tests: a checkout lock held while a manager edits, and an optimistic board with a version check. Then the same change request lands on each.',
    changeRequest: '"A manager’s phone can drop off mid-edit. An abandoned edit must never block anyone, or overwrite newer changes when the phone comes back."',
    before,
    beforeChanged,
    after,
    afterChanged,
    filesTouched: { before: countTouched(before, beforeChanged), after: countTouched(after, afterChanged) },
    summary:
      'Before, the checkout lock has to expire: `SpecialsBoard` gains a clock and a takeover rule, `ManagerApp` must keep renewing its checkout, and the test changes too. After, no existing file changes, because an abandoned edit never held anything and a late save from an old version is already refused; the only addition is `AbandonedEditTest.java`, which proves it.',
  },
  exerciseId: 'optimistic-pessimistic-seat-versions',
  visualizerIds: [],
  tryIt:
    "Daily Grind's `ShowSeats` keeps a version on every seat map but never checks it, so a slow customer's pick can wipe out a booking made while they were choosing. Make `book` refuse a booking from an old version, and make `bookChosen` retry with compare-and-set, asking its chooser again on the fresh map. A test pauses one customer mid-choice while another books, and the concurrency tests run 50 times.",
  whenToUse: {
    useWhen: [
      'Conflicts are rare: most edits touch different records, or the same record seldom at the same moment.',
      'An edit spans a long pause, such as a person typing or a network round trip, where holding a lock would block others.',
      'Readers far outnumber writers, and readers must never wait.',
    ],
    avoidWhen: [
      'Writers collide constantly on one hot record, such as the last seats of a sell-out show; retries waste work, so a short lock is better.',
      'The change has side effects that must not run twice, such as charging a card inside the retry loop.',
      'A refused save has no good answer: it cannot be retried automatically, and there is no person to ask.',
    ],
    costs: [
      'Every caller must handle a conflict: retry automatically, or reload and ask the person.',
      'Under heavy contention, writers redo work again and again, and an unlucky one can keep losing.',
      'One version for a big object makes unrelated edits conflict; a version per item conflicts less but takes more bookkeeping.',
    ],
    alternatives: [
      'A short pessimistic lock (`synchronized` or a `ReentrantLock`) around the update, when the update itself is quick.',
      'A hold with an expiry, such as reserving a seat for five minutes while the customer pays.',
      'A single writer thread that owns the data, while other threads send it requests through a queue.',
    ],
    comparison: {
      caption: 'The two strategies side by side.',
      columns: ['', 'Pessimistic', 'Optimistic'],
      rows: [
        ['When it checks', 'Before editing: take the lock', 'When saving: compare the version'],
        ['Who waits', 'Everyone else, until the lock is released', 'Nobody; a loser retries or reloads'],
        ['Cost with no conflict', 'Taking and releasing a lock', 'Almost nothing'],
        ['Cost under heavy conflict', 'Callers queue, each working once', 'Callers keep redoing work'],
        ['If the editor vanishes', 'The lock stays held unless it expires', 'Nothing is held, so nothing is stuck'],
      ],
    },
  },
  inTheJdk: [
    {
      api: '`AtomicReference.compareAndSet` and `updateAndGet`',
      explanation: 'The optimistic write in one call: swap in a new value only if the reference is still the one you read. `updateAndGet` runs the retry loop for you, and its documentation warns that the function may be re-applied, so it must be free of side effects.',
    },
    {
      api: '`ConcurrentHashMap.replace(key, oldValue, newValue)`',
      explanation: 'A compare-and-set on one map entry: the new value goes in only if the key still maps to the old one.',
    },
    {
      api: '`StampedLock.tryOptimisticRead()` and `validate(stamp)`',
      explanation: 'An optimistic read built into a lock, since Java 8: read without locking, then ask whether a write happened meanwhile, and fall back to a real read lock if it did.',
    },
    {
      api: '`synchronized` and `ReentrantLock`',
      explanation: 'The pessimistic side: take the lock before touching the data, and nobody else gets in until you release it.',
    },
  ],
  interview: {
    whenToMention:
      'Whenever two users or services can change the same record: seat booking, inventory, wallet balances, a shared document, a cart open in two tabs. Name the strategy, then name its failure path: who waits under a lock, or what a caller does when an optimistic save is refused.',
    sayItLikeThis: [
      'Most edits won’t collide, so I’ll use optimistic locking: each record has a version, and a save only succeeds if the version hasn’t moved.',
      'If a save is refused, a person reloads and reapplies their change; an automatic job just retries with compare-and-set.',
      'For the last seats of a sell-out show, where everyone collides, I’d switch to a short pessimistic lock or a timed hold.',
    ],
    followUps: [
      {
        q: 'How do you do optimistic locking in a database?',
        a: 'Add a version column and update with `UPDATE seats SET holder = ?, version = version + 1 WHERE id = ? AND version = ?`. If it changes zero rows, someone saved first, so reload and retry or report a conflict. Jakarta Persistence does this for you with a `@Version` field.',
      },
      {
        q: 'What happens under heavy contention?',
        a: 'Optimistic writers keep failing and redoing their work, and an unlucky one can starve. Cap the retries, back off between them, or move that hot record to a short pessimistic lock.',
      },
      {
        q: 'Why must the change inside a retry loop be free of side effects?',
        a: 'The loop may apply it several times before one compare-and-set wins. Charging a card or sending an email inside it could then happen twice, so do those after the save succeeds.',
      },
    ],
    redFlags: [
      'Holding a lock while waiting for a person, a network call or a payment.',
      'Reading the version, then writing with a plain `set`, so the check and the write can be split.',
      'A retry loop that saves the old result again instead of reapplying the change to the fresh value.',
      'No answer to what the caller does when an optimistic save fails.',
    ],
  },
  mistakes: [
    'Checking the version with an `if` and then writing with a plain `set`. Another thread can save between the two; write with compare-and-set.',
    'Retrying with the object built before the conflict. It lacks the other writer’s change, so saving it is a lost update; reapply the change to the fresh value.',
    'Side effects inside a retry loop, such as sending a notification, which then happen once per attempt.',
    'Mutable snapshots. If someone can change a board after it was read, its version no longer describes what the reader saw.',
    'Holding a pessimistic lock across a person’s editing time, with no expiry for an editor who never comes back.',
  ],
  quiz: [
    {
      kind: 'predictOutput',
      id: 'opl-q1',
      prompt: 'Ben and Ana read the same seat, then a third update tries with a lookalike record. What does this print?',
      snippetId: 'optimistic-pessimistic-cas-identity',
      distractors: ['true\nfalse\nSeat[version=2, holder=Ben]\ntrue\nCy', 'true\ntrue\nSeat[version=2, holder=Ana]\nfalse\nAna', 'false\ntrue\nSeat[version=2, holder=Ana]\nfalse\nAna'],
      distractorWhy: [
        '`compareAndSet` compares references with `==`, not `equals`. The lookalike equals the current seat but is a different object, so the swap fails and Ben keeps the seat.',
        'Ana expected the version 1 seat, but Ben had already replaced it, so her `compareAndSet` finds a different object and returns false.',
        'Ben’s call comes first, while the reference still holds the seat he read, so his swap succeeds; Ana’s, second, is the one that fails.',
      ],
      why: 'Ben’s `compareAndSet` runs first and succeeds. Ana expected the old seat, so hers fails. The lookalike equals the current seat but is a different object, and `compareAndSet` compares references, so it fails too and Ben keeps the seat.',
    },
    {
      kind: 'single',
      id: 'opl-q2',
      prompt: 'Maya opened the board at version 3. When she saves, the board is at version 5. What should `save` do?',
      options: [
        {
          text: 'Refuse with a conflict, so Maya’s app can reload version 5 and reapply her change',
          correct: true,
          why: 'Two saves happened after she opened it. Writing a board built from version 3 would erase them.',
        },
        { text: 'Save Maya’s board anyway, because her save is the newest', correct: false, why: 'That overwrites the two changes saved since version 3: a lost update.' },
        { text: 'Wait until the board is back at version 3', correct: false, why: 'Versions only go up, so it would wait forever.' },
        { text: 'Lock the board, then save Maya’s version', correct: false, why: 'Locking now changes nothing: the conflict already happened while she was editing.' },
      ],
    },
    {
      kind: 'multi',
      id: 'opl-q3',
      prompt: 'In which of these cases does optimistic locking fit best?',
      options: [
        {
          text: 'A manager edits the specials board on a phone for several minutes',
          correct: true,
          why: 'A long pause is exactly where holding a lock hurts, and two managers rarely save at the same moment.',
        },
        {
          text: 'Customers edit their own profiles, and two edits to one profile almost never overlap',
          correct: true,
          why: 'Conflicts are rare, so the version check almost always passes and nobody ever waits.',
        },
        {
          text: 'Thousands of fans try for the last ten seats of a sell-out show in the same second',
          correct: false,
          why: 'Nearly every attempt collides, so optimistic writers would keep redoing work; a short lock or a queue is better.',
        },
        { text: 'Each attempt charges the customer’s card before saving', correct: false, why: 'A retry would charge the card again. Charge after the save succeeds, or hold a lock.' },
      ],
    },
    {
      kind: 'order',
      id: 'opl-q4',
      prompt: 'Put the steps of one automatic optimistic update in order.',
      items: [
        'Read the current board and its version',
        'Apply the change to make a new board with the next version',
        'Compare-and-set: swap the new board in only if the current one is still the board you read',
        'If the swap failed, read the fresh board and start again',
      ],
      why: 'Read, build a new version from what you read, then publish it atomically only if nothing changed. A failed swap means someone got in first, so repeat with their board.',
    },
    {
      kind: 'single',
      id: 'opl-q5',
      prompt: 'After a failed compareAndSet, a buggy retry writes the board it built before the conflict. What goes wrong?',
      options: [
        {
          text: 'The other writer’s change is lost, because that board was built from the old version',
          correct: true,
          why: 'A retry must reapply the change to the fresh board. Reusing the stale result is a lost update.',
        },
        {
          text: 'Nothing: the second compareAndSet checks again',
          correct: false,
          why: 'Compared against the fresh board, the swap succeeds and writes the stale board right over the other change.',
        },
        { text: 'The loop deadlocks', correct: false, why: 'No lock is held, so nothing can deadlock. The bug is lost data.' },
        {
          text: 'The program throws a StaleBoardException',
          correct: false,
          why: 'Only `save` checks versions and throws. An automatic update that writes a stale board fails silently, which is worse.',
        },
      ],
    },
  ],
  takeaways: [
    'Pessimistic locking locks before editing, so others wait; optimistic locking checks a version when saving, so a conflicting save fails and is retried.',
    'Make the optimistic write atomic with compare-and-set on an immutable snapshot, and retry by reapplying the change to the fresh value.',
    'Choose optimistic when conflicts are rare or edits span long pauses, and pessimistic when writers collide constantly or a change must not run twice.',
  ],
  deeper: [
    {
      title: 'optimistic and pessimistic locking in a database',
      blocks: [
        {
          kind: 'prose',
          md: 'In a database, the version is a column. An update reads the row and its version, then writes with `UPDATE board SET price = 475, version = 4 WHERE id = 1 AND version = 3`; if that changes zero rows, someone saved first. Jakarta Persistence automates it: mark a field with `@Version`, and a stale update throws `OptimisticLockException`.\n\nThe pessimistic form is `SELECT ... FOR UPDATE`, which locks the row until the transaction ends. Keep such transactions short, and never keep one open while a person decides.',
        },
      ],
    },
    {
      title: 'capping retries, and version granularity',
      blocks: [
        {
          kind: 'prose',
          md: 'An unbounded retry loop can spin for a long time on a hot record. Production code often caps the attempts, waits a little longer after each failure, and then reports the conflict. `AtomicReference.updateAndGet` gives you the plain unbounded loop for free.\n\nA version covers whatever it is attached to. One version for the whole board means a scone edit conflicts with a latte edit; one version per item conflicts only when two people change the same item, the same trade-off as lock granularity in [designing thread-safe classes](/learn/m9/thread-safe-classes).',
        },
      ],
    },
    {
      title: 'thread safety',
      blocks: [
        {
          kind: 'prose',
          md: 'The optimistic board is [[thread-safe]] because of two things together. Each `Board` is immutable, so a reader can never see half an edit. And `AtomicReference` has the visibility of a [[volatile-keyword|volatile]] field: once a `compareAndSet` succeeds, every thread that reads the reference afterwards sees the whole new board.',
        },
      ],
    },
    {
      title: 'the classic form',
      blocks: [
        {
          kind: 'prose',
          md: 'Before Java 5 there was no `AtomicReference`, so an optimistic save was a `synchronized` method that compared the version and wrote, holding the lock only for that instant. Java 8 added `updateAndGet` and `StampedLock`, and Java 9 added `VarHandle`, which offers `compareAndSet` on an ordinary field without wrapping it in an atomic object.',
        },
      ],
    },
  ],
  flashcards: [
    { front: 'What is pessimistic locking?', back: 'Taking a lock before editing and holding it until you finish, so nobody else can change the data meanwhile.' },
    { front: 'What is optimistic locking?', back: 'Editing without a lock, then saving only if the data is still at the version you started from.' },
    { front: 'What does a version number protect against?', back: 'Lost updates. A save that names an old version would overwrite someone else’s change, so it is refused.' },
    { front: 'Why write an optimistic save with compareAndSet?', back: 'Checking the version and writing are two steps; compareAndSet does both as one atomic step, so nobody can save in between.' },
    { front: 'What must a retry loop do after a failed compareAndSet?', back: 'Read the fresh value and reapply the change to it, never save the stale result again.' },
    { front: 'When does pessimistic locking win?', back: 'When writers collide constantly, or when a change has side effects that must not run twice.' },
    { front: 'Does compareAndSet compare with == or with equals?', back: 'With ==. It swaps only if the current reference is the very object you expected.' },
  ],
  glossaryTerms: [
    'pessimistic-locking',
    'optimistic-locking',
    'version-number',
    'lost-update',
    'compare-and-set',
    'atomic-variable',
    'immutable',
    'record',
    'thread-safe',
    'volatile-keyword',
    'reentrant-lock',
    'concurrent-hash-map',
    'lock-granularity',
    'race-condition',
  ],
  related: ['atomics-cas', 'thread-safe-classes', 'explicit-locks', 'concurrent-collections', 'immutability-records', 'testing-concurrency'],
};

export default optimisticPessimisticLesson;
