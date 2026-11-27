import type { PatternScenePreset, StandardLesson, ThreadTimelinePreset, UmlDiagram } from '../types';
import { countTouched, unitFiles, unitOutput } from '../java';

const U = 'lessons/lesson-9-10-deadlock';

/** Step 1: two transfers cross and each blocks on the card the other holds. */
export const deadlockTimeline: ThreadTimelinePreset = {
  title: 'Two transfers cross, and neither ever finishes',
  threads: [
    { id: 't1', label: 'Ana → Ben' },
    { id: 't2', label: 'Ben → Ana' },
  ],
  locks: [
    { id: 'ana', label: "Ana's card" },
    { id: 'ben', label: "Ben's card" },
  ],
  steps: [
    {
      thread: 't1',
      action: "lock(Ana's card)",
      owner: { ana: 't1' },
      caption: "Thread 1 runs transfer(ana, ben, 500). It locks the paying card first, Ana's, and gets it at once.",
    },
    {
      thread: 't2',
      action: "lock(Ben's card)",
      owner: { ben: 't2' },
      caption: "At the same moment, thread 2 runs transfer(ben, ana, 300). Its paying card is Ben's, which is free, so it gets that lock.",
    },
    {
      thread: 't1',
      action: "lock(Ben's card)",
      states: { t1: 'blocked' },
      caption: "Thread 1 asks for Ben's card. Thread 2 holds it, so thread 1 blocks, still holding Ana's card.",
    },
    {
      thread: 't2',
      action: "lock(Ana's card)",
      states: { t2: 'blocked' },
      note: 'deadlock',
      caption: "Thread 2 asks for Ana's card, which thread 1 holds, and blocks too. Each thread now waits for a lock the other will never release.",
    },
    {
      note: 'still waiting',
      caption: 'Nothing can change this. synchronized never times out and nobody can take a lock away, so both threads stay blocked until the program restarts.',
    },
  ],
};

/** Step 2: the wait-for cycle, then the same transfers with lock ordering. */
export const cycleScene: PatternScenePreset = {
  title: 'Who waits for whom',
  nodes: [
    { id: 't1', label: 't1 : Thread', lines: ['transfer(ana, ben, 500)'], x: 2, y: 4 },
    { id: 'ben', label: 'ben : GiftCard', lines: ['card 2, free'], x: 60, y: 4 },
    { id: 'ana', label: 'ana : GiftCard', lines: ['card 1, free'], x: 2, y: 26 },
    { id: 't2', label: 't2 : Thread', lines: ['transfer(ben, ana, 300)'], x: 60, y: 26 },
  ],
  links: [
    { id: 'a-t1', from: 'ana', to: 't1', label: 'held by' },
    { id: 't1-b', from: 't1', to: 'ben', label: 'waits for', dashed: true },
    { id: 'b-t2', from: 'ben', to: 't2', label: 'held by' },
    { id: 't2-a', from: 't2', to: 'ana', label: 'waits for', dashed: true },
    { id: 'b-t1', from: 'ben', to: 't1', label: 'held by' },
    { id: 'a-t2', from: 'ana', to: 't2', label: 'held by' },
  ],
  steps: [
    {
      caption: 'Two threads run transfers in opposite directions. Each card has one lock, and both start free.',
      code: 'transfer(ana, ben, 500); // t1      transfer(ben, ana, 300); // t2',
      focus: ['t1', 't2'],
    },
    {
      caption: "Thread 1 locks its paying card, Ana's.",
      code: "synchronized (from) { // t1 holds Ana's card",
      add: ['a-t1'],
      update: { ana: { lines: ['card 1, held by t1'] } },
      signals: [{ path: ['t1', 'ana'], label: 'lock' }],
    },
    {
      caption: "Thread 2 locks its paying card, Ben's.",
      code: "synchronized (from) { // t2 holds Ben's card",
      add: ['b-t2'],
      update: { ben: { lines: ['card 2, held by t2'] } },
      signals: [{ path: ['t2', 'ben'], label: 'lock' }],
    },
    {
      caption: "Thread 1 asks for Ben's card and blocks, still holding Ana's.",
      code: "synchronized (to) { // t1 wants Ben's card: blocked",
      add: ['t1-b'],
      badges: { t1: 'BLOCKED' },
    },
    {
      caption: "Thread 2 asks for Ana's card and blocks too. Follow the arrows from t1 and they lead back to t1: a cycle of waiting is a deadlock, and it never breaks on its own.",
      code: "synchronized (to) { // t2 wants Ana's card: blocked",
      add: ['t2-a'],
      focus: ['a-t1', 't1-b', 'b-t2', 't2-a'],
      badges: { t1: 'BLOCKED', t2: 'BLOCKED' },
    },
    {
      caption: "Rewind, and add one rule: every transfer locks the lower card number first. Ana's card is number 1, so both threads start there.",
      code: 'CardLocks.withBoth(from, to, move); // lower number first',
      remove: ['a-t1', 'b-t2', 't1-b', 't2-a'],
      update: { ana: { lines: ['card 1, free'] }, ben: { lines: ['card 2, free'] } },
      focus: ['ana'],
    },
    {
      caption: 'Thread 1 gets card 1. Thread 2 asks for card 1 as well and waits, but it holds nothing, so nobody is waiting for it.',
      code: 'first.lock(); // card 1: t1 gets it, t2 waits',
      add: ['a-t1', 't2-a'],
      update: { ana: { lines: ['card 1, held by t1'] } },
      badges: { t2: 'waits, holds nothing' },
    },
    {
      caption: 'Thread 1 takes card 2 as well, which is free, and moves $5.00 from Ana to Ben.',
      code: 'second.lock(); action.run(); // t1 moves the money',
      add: ['b-t1'],
      update: { ben: { lines: ['card 2, held by t1'] } },
      signals: [{ path: ['t1', 'ben'], label: 'lock' }],
    },
    {
      caption: 'Thread 1 unlocks both cards. Thread 2 takes card 1, then card 2, and moves $3.00: with one order for everyone, a cycle can never form.',
      code: 'CardLocks.withBoth(ben, ana, move); // t2 finishes',
      remove: ['a-t1', 'b-t1', 't2-a'],
      add: ['a-t2', 'b-t2'],
      update: { ana: { lines: ['card 1, held by t2'] }, ben: { lines: ['card 2, held by t2'] } },
      badges: { t2: 'gets both, finishes' },
      signals: [{ path: ['t2', 'ana'], label: 'lock' }, { path: ['t2', 'ben'], wave: 1 }],
    },
  ],
};

/** Step 4: CardLocks is the only class that takes two card locks. */
const cardLocksDiagram: UmlDiagram = {
  classes: [
    {
      id: 'transfers',
      name: 'CardTransfers',
      kind: 'class',
      x: 2,
      y: 2,
      fields: [],
      methods: [{ visibility: '+', name: 'transfer', params: 'from: GiftCard, to: GiftCard, cents: long', returns: '' }],
    },
    {
      id: 'merger',
      name: 'CardMerger',
      kind: 'class',
      x: 60,
      y: 2,
      fields: [],
      methods: [{ visibility: '+', name: 'merge', params: 'old: GiftCard, into: GiftCard', returns: '' }],
    },
    {
      id: 'locks',
      name: 'CardLocks',
      kind: 'class',
      x: 2,
      y: 18,
      fields: [],
      methods: [{ visibility: '~', name: 'withBoth', params: 'a: GiftCard, b: GiftCard, action: Runnable', returns: '', isStatic: true }],
    },
    {
      id: 'card',
      name: 'GiftCard',
      kind: 'class',
      x: 66,
      y: 18,
      fields: [
        { visibility: '-', name: 'number', type: 'int', isFinal: true },
        { visibility: '-', name: 'lock', type: 'ReentrantLock', isFinal: true },
        { visibility: '-', name: 'balanceCents', type: 'long' },
      ],
      methods: [
        { visibility: '+', name: 'number', params: '', returns: 'int' },
        { visibility: '+', name: 'balanceCents', params: '', returns: 'long' },
        { visibility: '~', name: 'lock', params: '', returns: 'ReentrantLock' },
        { visibility: '~', name: 'withdraw', params: 'cents: long', returns: '' },
        { visibility: '~', name: 'deposit', params: 'cents: long', returns: '' },
      ],
    },
  ],
  relations: [
    { id: 'r-transfers', from: 'transfers', to: 'locks', kind: 'dependency', label: 'uses' },
    { id: 'r-merger', from: 'merger', to: 'locks', kind: 'dependency', label: 'uses' },
    { id: 'r-card', from: 'locks', to: 'card', kind: 'dependency', label: 'locks two' },
  ],
};

/** Step 6: two transfers that give up and retry in step, then a random pause that ends it. */
export const livelockTimeline: ThreadTimelinePreset = {
  title: 'Two polite transfers that never finish, until one waits longer',
  threads: [
    { id: 't1', label: 'Ana → Ben' },
    { id: 't2', label: 'Ben → Ana' },
  ],
  locks: [
    { id: 'ana', label: "Ana's card" },
    { id: 'ben', label: "Ben's card" },
  ],
  steps: [
    {
      thread: 't1',
      action: "lock(Ana's card)",
      owner: { ana: 't1' },
      caption: "Both transfers now use tryLock with a timeout, but still lock the paying card first. Thread 1 gets Ana's card.",
    },
    { thread: 't2', action: "lock(Ben's card)", owner: { ben: 't2' }, caption: "Thread 2 gets Ben's card at the same moment." },
    {
      thread: 't1',
      action: "tryLock(Ben's card)",
      states: { t1: 'waiting' },
      caption: "Thread 1 tries for Ben's card and waits, at most until its timeout.",
    },
    { thread: 't2', action: "tryLock(Ana's card)", states: { t2: 'waiting' }, caption: "Thread 2 does the same for Ana's card." },
    {
      thread: 't1',
      action: 'give up, unlock Ana',
      owner: { ana: null },
      caption: "Thread 1's timeout runs out. It gives up and releases Ana's card, as a careful transfer should.",
    },
    { thread: 't2', action: 'give up, unlock Ben', owner: { ben: null }, caption: "Thread 2 times out at the same moment and releases Ben's card." },
    { thread: 't1', action: "lock(Ana's card)", owner: { ana: 't1' }, caption: 'Both retry straight away, and thread 1 takes the paying card again.' },
    {
      thread: 't2',
      action: "lock(Ben's card)",
      owner: { ben: 't2' },
      note: 'livelock',
      caption: 'So does thread 2, and they are back where they started. Both threads keep working, yet neither transfer can ever finish: that is a livelock.',
    },
    {
      thread: 't1',
      action: 'unlock, sleep 9 ms',
      owner: { ana: null },
      states: { t1: 'waiting' },
      caption: 'They time out again, but now each waits a random time before retrying. Thread 1 happens to draw 9 milliseconds.',
    },
    {
      thread: 't2',
      action: 'unlock, sleep 2 ms',
      owner: { ben: null },
      states: { t2: 'waiting' },
      caption: 'Thread 2 draws 2 milliseconds, so it wakes first.',
    },
    { thread: 't2', action: 'lock both, move $3', owner: { ana: 't2', ben: 't2' }, caption: 'Thread 2 finds both cards free, takes them and moves the money.' },
    { thread: 't2', action: 'unlock both', owner: { ana: null, ben: null }, states: { t2: 'done' }, caption: 'It releases both cards and is done.' },
    { thread: 't1', action: 'lock both, move $5', owner: { ana: 't1', ben: 't1' }, caption: 'Thread 1 wakes up to two free cards and finishes too.' },
    {
      thread: 't1',
      action: 'unlock both',
      owner: { ana: null, ben: null },
      states: { t1: 'done' },
      note: 'both done',
      caption: 'A random pause breaks the lockstep. Lock ordering avoids the whole dance, which is why it comes first.',
    },
  ],
};

const CARD_FILES = ['GiftCard.java', 'CardLocks.java', 'CardTransfers.java', 'CardMerger.java', 'CardsBusyException.java', 'Main.java', 'CardTest.java', 'BusyCardTest.java'];

const before = unitFiles(`${U}/before`, { order: CARD_FILES });
const beforeChanged = unitFiles(`${U}/before-changed`, { order: CARD_FILES });
const after = unitFiles(`${U}/after`, { order: CARD_FILES });
const afterChanged = unitFiles(`${U}/after-changed`, { order: CARD_FILES });

export const deadlockLesson: StandardLesson = {
  id: 'deadlock',
  module: 'm9',
  order: 10,
  number: '9.10',
  title: 'Deadlock, livelock and starvation: when threads stop making progress',
  idea: 'A deadlock is threads waiting for each other in a cycle; take locks in one agreed order so the cycle cannot form, or use tryLock with a timeout so a waiting thread gives up, and watch for livelock and starvation, where threads run but never get anywhere.',
  minutes: 14,
  prerequisites: ['synchronized', 'explicit-locks', 'race-conditions'],
  outcomes: [
    'Name the four conditions a deadlock needs, and find the cycle in code that locks two objects.',
    'Prevent deadlock with one global lock order, or with tryLock and a timeout.',
    'Tell deadlock, livelock and starvation apart, and explain the fix for each in an interview.',
  ],
  analogy: {
    title: 'Two cars on a one-lane bridge',
    body: 'Two cars drive onto a one-lane bridge from opposite ends and meet in the middle. Each needs the half of the bridge the other is sitting on, neither will reverse, and nobody can lift a car away. They wait forever.\n\nA traffic light at each end prevents it: only one direction may enter at a time, so the standoff never starts. If both drivers instead reverse, try again and meet again, over and over, that is livelock; if a long line from one side never lets the other side across, that is starvation.',
  },
  pain: {
    story:
      "Daily Grind's app lets customers send credit from one gift card to another, and merge an old card into a new one. Each operation locks both cards with nested `synchronized` blocks, in the order its arguments arrive: the first card, then the second. It works, and the tests pass.",
    code: unitFiles(`${U}/pain`, { order: ['CardTransfers.java', 'CardMerger.java', 'GiftCard.java', 'Main.java'] }),
    changeRequest: '"The app is getting a Send credit button, so transfers will run on many threads at once, in every direction."',
    hurts: [
      "Ana sends Ben $5.00 at the same moment Ben sends Ana $3.00. Thread 1 holds Ana's card and waits for Ben's, thread 2 holds Ben's and waits for Ana's, and neither ever moves again.",
      '`synchronized` has no timeout, so a stuck transfer never gives up, and every later transfer that touches either card piles up behind it.',
      'The lock order is decided separately inside `CardTransfers` and `CardMerger`, so even a transfer and a merge on the same two cards can deadlock each other.',
    ],
  },
  steps: [
    {
      title: 'Watch two transfers cross',
      md: 'A [[deadlock]] needs only two threads and two locks taken in opposite orders. Thread 1 runs `transfer(ana, ben, 500)` and thread 2 runs `transfer(ben, ana, 300)`. Each locks its paying card first, so each ends up holding the card the other one needs next.',
      diagram: { kind: 'visualizer', id: 'lock-timeline', preset: deadlockTimeline, caption: "Time runs down. Each thread holds one card's lock and is blocked forever on the other." },
    },
    {
      title: 'Draw who waits for whom',
      md: 'Draw each thread, the lock it holds and the lock it waits for, then follow the arrows. If they lead back to where you started, the threads are deadlocked; this drawing is called a wait-for graph. Then replay the same two transfers with one rule, lower card number first, and watch the cycle fail to form.',
      diagram: { kind: 'visualizer', id: 'deadlock-cycle', preset: cycleScene, caption: 'The cycle, then the same two transfers with lock ordering.' },
    },
    {
      title: 'Break one of four conditions',
      md: 'A deadlock needs four conditions at once, first set out by Coffman and colleagues in 1971. Remove any one of them and deadlock becomes impossible. In practice you break circular wait by ordering your locks, or no preemption by letting a waiting thread give up.',
      diagram: {
        kind: 'table',
        columns: ['Condition', 'What it means', 'In the crossing transfers', 'How to break it'],
        rows: [
          ['Mutual exclusion', 'A lock is held by one thread at a time', 'Only one thread can hold a card', 'Rarely possible: a balance needs exclusive access'],
          ['Hold and wait', 'A thread keeps one lock while it waits for another', "Thread 1 keeps Ana's card while it waits for Ben's", 'Take every lock you need at once, or let go before you wait'],
          ['No preemption', 'Nobody can take a lock away from its holder', 'synchronized never gives up', 'tryLock with a timeout, then release and retry'],
          ['Circular wait', 'The waits form a cycle', 'Thread 1 waits for thread 2, which waits for thread 1', 'Lock ordering: lowest card number first'],
        ],
        caption: 'All four must hold for a deadlock. Real code breaks one of the last two.',
      },
    },
    {
      title: 'Lock in one order, everywhere',
      md: '[[lock-ordering|Lock ordering]] breaks the cycle: if every thread takes card locks lowest number first, no thread ever holds a higher card while waiting for a lower one, so all the waits point the same way. The order must hold everywhere two cards are locked, so put it in one place. In the example, `CardLocks.withBoth` is the only code that locks two cards; `CardTransfers` and `CardMerger` hand it the cards and the work.',
      diagram: {
        kind: 'umlCode',
        title: 'CardLocks takes every pair of card locks',
        diagram: cardLocksDiagram,
        files: unitFiles(`${U}/example`, { only: ['CardLocks.java', 'CardTransfers.java', 'CardMerger.java', 'GiftCard.java'] }),
        caption: 'Click a class to open its file. Only CardLocks decides the order in which card locks are taken.',
      },
      callout: {
        tone: 'intuition',
        md: 'The example gives each card a [[reentrant-lock|ReentrantLock]] instead of using `synchronized`, which the next step needs. Ordering works exactly the same with `synchronized`, as the exercise shows.',
      },
    },
    {
      title: 'Or give up after a timeout',
      md: "When you can't impose an order, for example because the locks are chosen at run time or taken by code you don't own, break no preemption instead. [[try-lock|tryLock]] with a timeout waits a limited time; if it fails, release what you hold and report \"busy\" or try again later. A thread that gives up can't stay in a cycle.",
      diagram: {
        kind: 'code',
        files: unitFiles(`${U}/after-changed`, { only: ['CardLocks.java'] }),
        runnable: false,
        caption: 'CardLocks with a one-second limit on each lock, from Before and after: still in card-number order, but it gives up instead of waiting forever.',
      },
    },
    {
      title: 'Livelock and starvation',
      md: 'Retrying has its own trap. Two threads that time out, let go and retry in lockstep keep colliding: that is [[livelock]], busy but going nowhere, and a random pause before each retry breaks it. [[starvation|Starvation]] is quieter: one thread keeps losing the race for a lock while others get through, and a [[lock-fairness|fair lock]], `new ReentrantLock(true)`, serves waiting threads in arrival order at some cost in speed.',
      diagram: { kind: 'visualizer', id: 'lock-timeline', preset: livelockTimeline, caption: 'Two transfers that give up and retry in step, then the random pause that ends it.' },
    },
  ],
  example: {
    intro: 'Five files: `CardLocks` with the one lock order, the card with its lock, the two operations that use the helper, and a driver that sends 20,000 transfers across in both directions at once. Turn on line notes for the reasoning behind each line.',
    files: unitFiles(`${U}/example`, { order: ['CardLocks.java', 'GiftCard.java', 'CardTransfers.java', 'CardMerger.java', 'Main.java'] }),
    mainClass: 'dailygrind.cards.Main',
    lineNotes: {
      'dailygrind/cards/CardLocks.java:6': 'Package-private: only the card classes in this package can take card locks, and they all come through here.',
      'dailygrind/cards/CardLocks.java:11': 'The lower card number goes first, whichever card pays. Two threads working on the same two cards always agree.',
      'dailygrind/cards/CardLocks.java:13': 'The first lock is always taken before the second, everywhere. That one rule makes a cycle of waiting impossible.',
      'dailygrind/cards/CardLocks.java:19': 'Locks are released in finally blocks, in reverse order, even when the action throws.',
      'dailygrind/cards/GiftCard.java:8': 'The card number is final and unique, which is what makes it usable as a global lock order.',
      'dailygrind/cards/GiftCard.java:10': 'One lock per card, so transfers between different cards never wait for each other.',
      'dailygrind/cards/GiftCard.java:11': 'The comment names the lock that guards the field, as the code style asks for shared state.',
      'dailygrind/cards/GiftCard.java:29': 'Even a read takes the lock, so nobody sees a balance halfway through a transfer. The lock is reentrant, so CardMerger can call this while it already holds it.',
      'dailygrind/cards/GiftCard.java:57': "A guard against misuse: changing a balance without holding the card's lock fails loudly instead of racing quietly.",
      'dailygrind/cards/CardTransfers.java:7': 'Sending to the same card would lock one card twice. A ReentrantLock would allow it, but the transfer makes no sense, so it is refused.',
      'dailygrind/cards/CardTransfers.java:10': 'No lock calls here: the transfer says what to do with the two cards, and CardLocks decides how to lock them.',
      'dailygrind/cards/CardMerger.java:10': 'The same helper as transfers, so a merge and a transfer on the same two cards lock them in the same order.',
      'dailygrind/cards/Main.java:12': 'Opposite directions on purpose. With the old nested synchronized code, these two threads would sooner or later deadlock.',
      'dailygrind/cards/Main.java:16': 'join() waits for both threads, so the balances below are read after every transfer is done.',
      'dailygrind/cards/Main.java:19': 'Each card sent and received 10,000 cents, so both balances end where they started.',
    },
    output: unitOutput(`${U}/example`),
  },
  beforeAfter: {
    intro: 'Here are the card operations written both ways, each with its tests: nested `synchronized` blocks inside each operation, and one `CardLocks` that every operation goes through. Then the same change request lands on each.',
    changeRequest: '"A transfer or merge that cannot get both cards within one second must give up and ask the customer to try again."',
    before,
    beforeChanged,
    after,
    afterChanged,
    filesTouched: { before: countTouched(before, beforeChanged), after: countTouched(after, afterChanged) },
    summary:
      'Before, every operation locks cards its own way, so the timeout needs a lock object in `GiftCard` and the same `tryLock` code written into both `CardTransfers` and `CardMerger`. After, `GiftCard` already has its lock and nobody else takes card locks, so only `CardLocks` changes. Both versions add `CardsBusyException` and a test for it.',
  },
  exerciseId: 'deadlock-card-transfers',
  visualizerIds: ['deadlock-cycle', 'lock-timeline'],
  tryIt:
    "Daily Grind's `CardTransfers` still locks the paying card first and the receiving card second, so two friends sending each other credit at the same moment deadlock. Fix it with one lock order, keeping the fraud check inside the paying card's lock. The tests force the unlucky timing on every run and fail fast when the Java Virtual Machine (JVM) reports a deadlock, and the animations replay the cycle.",
  whenToUse: {
    useWhen: [
      'An operation must lock two or more objects of the same kind at once: two cards, two seats, two stock bins.',
      'Locks are taken in many places. Put the order in one helper, as `CardLocks` does, so nobody can get it wrong.',
      'A caller is waiting, such as a customer at the till. tryLock with a timeout turns "frozen forever" into "busy, try again".',
    ],
    avoidWhen: [
      'One lock is enough. If an operation touches only one card, lock only that card and never nest.',
      'You reach for tryLock with no pause between retries. Retrying at once, in a loop, can turn a deadlock into a livelock.',
      'Traffic is light and the code is simple. One lock for everything is slower but cannot deadlock, and may be all you need.',
    ],
    costs: [
      'Every piece of code that takes two locks must follow the order, which takes discipline, review and a single helper.',
      'Holding several locks at once makes those objects wait for each other, so keep the work inside them short.',
      'Timeouts hand the problem to the caller, which now needs a plan for "busy": retry, report or queue.',
    ],
    alternatives: [
      'One lock for all cards: no deadlock is possible, but every transfer waits for every other one.',
      'One thread that owns all the balances, fed by a queue, so nobody else locks a card at all (lesson 9.9).',
      'Optimistic updates with version numbers and retries instead of locks (lesson 9.13).',
    ],
    comparison: {
      caption: 'Four ways to keep crossing transfers from freezing.',
      columns: ['Approach', 'How it prevents deadlock', 'What it costs'],
      rows: [
        ['Lock ordering', 'Every thread takes locks in the same order, so no cycle can form', 'Every place that takes two locks must follow the order'],
        ['tryLock with a timeout', 'A waiting thread gives up and releases what it holds', 'Callers must handle "busy", and retries need a random pause'],
        ['One lock for all cards', 'There is only one lock, so nobody waits while holding another', 'Transfers between unrelated cards wait for each other'],
        ['One thread owns the balances', 'Other threads queue requests and never lock cards at all', 'A queue, a thread, and answers that arrive later'],
      ],
    },
  },
  inTheJdk: [
    {
      api: '`ReentrantLock.tryLock(long, TimeUnit)`',
      explanation: 'Waits up to the timeout for the lock and returns false if it did not get it, so a thread can back off instead of waiting forever. The plain `tryLock()` does not wait at all.',
    },
    {
      api: '`ThreadMXBean.findDeadlockedThreads()`',
      explanation: 'From `java.lang.management`: returns the ids of threads stuck in a cycle waiting for monitors or for locks such as `ReentrantLock`, or null when there are none. Go deeper uses it to catch a deadlock as it happens.',
    },
    {
      api: 'The `jstack` tool',
      explanation: 'Prints a thread dump of a running Java program. When threads are deadlocked, the dump says "Found one Java-level deadlock" and lists which thread holds and waits for which lock.',
    },
    {
      api: '`new ReentrantLock(true)`',
      explanation: 'A fair lock: under contention it favors the thread that has waited longest, which prevents starvation at some cost in throughput.',
    },
  ],
  interview: {
    whenToMention:
      'Bring up deadlock whenever one operation locks two objects of the same kind: a wallet or bank transfer, swapping two seats in a booking system, moving stock between two warehouses. Say the lock order out loud and where it is enforced, and mention a timeout if a user is waiting.',
    sayItLikeThis: [
      "A transfer locks two cards, so two crossing transfers could deadlock. I'll always lock the lower card number first, inside one `withBoth` helper.",
      "With a single order, every thread waits in the same direction, so a cycle of waiting, which is what a deadlock is, can't form.",
      "If a user is waiting, I'd switch to `tryLock` with a timeout and answer \"busy, try again\", with a random pause before any retry to avoid livelock.",
    ],
    followUps: [
      {
        q: 'What are the four conditions for deadlock?',
        a: 'Mutual exclusion, hold and wait, no preemption and circular wait. All four must hold at once, so breaking any one prevents deadlock; lock ordering breaks circular wait, and tryLock with a timeout breaks no preemption.',
      },
      {
        q: 'What if the objects have no natural order?',
        a: 'Give them one: a unique id, or `System.identityHashCode` with an extra tie-breaking lock for the rare case where two hash codes are equal. If even that is impossible, use tryLock with a timeout and back off.',
      },
      {
        q: 'How would you find a deadlock in production?',
        a: 'Take a thread dump with `jstack` or `jcmd <pid> Thread.print`; it reports Java-level deadlocks and shows which thread holds and waits for which lock. From code, `ThreadMXBean.findDeadlockedThreads()` asks the same question.',
      },
    ],
    redFlags: [
      'Nested `synchronized` blocks on two objects, in argument order.',
      'Retrying a busy lock instantly in a loop, or adding a sleep and hoping.',
      'Fixing a deadlock with one global lock without saying that it makes every operation wait for every other.',
      'No idea where the lock order is written down, or two classes that each choose their own.',
    ],
  },
  mistakes: [
    'Taking the lock order from the arguments, paying card first. The order must come from the objects, such as the lower card number, or two callers will disagree.',
    'Ordering the locks in `CardTransfers` but not in `CardMerger`. Every place that locks two cards must follow the same order, which is why it belongs in one helper.',
    'Retrying a failed `tryLock` at once, in step with the other thread. Add a random pause, or the two threads can livelock.',
    'Calling `tryLock` on the second card and forgetting to release the first when it fails.',
  ],
  quiz: [
    {
      kind: 'predictOutput',
      id: 'dlk-q1',
      prompt: "Ana's card is a `ReentrantLock`. The main thread locks it, then another thread tries for it. What does the program print?",
      snippetId: 'deadlock-trylock',
      distractors: ['locked once\nfalse\nfalse\ntrue\nfalse', 'locked once\ntrue\ntrue\ntrue\nfalse', 'locked once\ntrue\nfalse\nfalse\nfalse'],
      distractorWhy: [
        'The main thread already holds the lock, and a `ReentrantLock` lets its owner take it again, so its own `tryLock()` returns true. A thread never blocks on a lock it holds.',
        "Ben's thread does not own the lock, and `tryLock()` never waits: it returns false at once, because main holds it.",
        'main took the lock twice, so it must unlock twice. After the first `unlock()` the hold count is still 1, and `isLocked()` is true.',
      ],
      why: "main holds the lock and takes it again with `tryLock()`, which works because the lock is reentrant. Ben's `tryLock()` fails at once instead of waiting. The lock is free only after main unlocks it as many times as it locked it.",
    },
    {
      kind: 'single',
      id: 'dlk-q2',
      prompt: 'Lock ordering, lower card number first, prevents deadlock by breaking which of the four conditions?',
      options: [
        { text: 'Circular wait', correct: true, why: 'Every thread waits in the same direction, from lower card numbers to higher, so the waits can never loop back into a cycle.' },
        { text: 'Mutual exclusion', correct: false, why: 'Each card is still locked by one thread at a time. That never changes.' },
        { text: 'Hold and wait', correct: false, why: 'A thread still holds card 1 while it waits for card 2.' },
        { text: 'No preemption', correct: false, why: 'Nothing takes a lock away or times out. That is what tryLock with a timeout changes.' },
      ],
    },
    {
      kind: 'multi',
      id: 'dlk-q3',
      prompt: 'Two transfers in opposite directions keep deadlocking. Which changes prevent it?',
      options: [
        { text: 'Lock the two cards lowest card number first, in every operation', correct: true, why: 'One global order rules out a cycle of waiting.' },
        { text: 'Use tryLock with a timeout, and release the first card if the second does not come', correct: true, why: 'A thread that gives up and lets go cannot stay stuck in a cycle.' },
        { text: 'Make the balance field `volatile`', correct: false, why: "`volatile` is about seeing another thread's writes. It does nothing about two threads waiting for each other's locks." },
        { text: 'Use fair locks, `new ReentrantLock(true)`', correct: false, why: 'Fairness decides who gets a free lock next. Two threads that each hold the lock the other wants still wait forever.' },
      ],
    },
    {
      kind: 'single',
      id: 'dlk-q4',
      prompt: 'Two transfers use tryLock with a timeout. They keep timing out at the same moment, releasing their first card and grabbing it again straight away. The app is busy, but no transfer finishes. What is happening, and what helps?',
      options: [
        { text: 'A livelock; wait a random time before each retry', correct: true, why: 'The threads are not blocked, they are reacting to each other in step. A random pause lets one of them get both cards first.' },
        { text: 'A deadlock; restart the server', correct: false, why: 'In a deadlock the threads are blocked and do nothing. Here they keep running, which makes it a livelock.' },
        { text: 'Starvation; make the locks fair', correct: false, why: 'Starvation is one thread losing while others win. Here nobody wins.' },
        { text: 'A race condition; make the balance `volatile`', correct: false, why: 'No data is being corrupted. The problem is that neither transfer ever holds both locks.' },
      ],
    },
    {
      kind: 'single',
      id: 'dlk-q5',
      prompt: "At rush hour a report thread needs one card's lock, but short transfers keep getting it first, and the report waits for minutes. What is this called?",
      options: [
        { text: 'Starvation', correct: true, why: 'The program as a whole moves on, but one thread keeps losing the race for the lock. A fair lock, which serves waiting threads in order, helps.' },
        { text: 'Deadlock', correct: false, why: 'Nobody holds a lock while waiting for another in a cycle, and transfers keep finishing.' },
        { text: 'Livelock', correct: false, why: 'In a livelock nobody makes progress. Here the transfers do; only the report does not.' },
        { text: 'Lock ordering', correct: false, why: 'Lock ordering is a cure for deadlock, not a problem. The report needs only one lock, so ordering does not come into it.' },
      ],
    },
  ],
  takeaways: [
    'A deadlock needs mutual exclusion, hold and wait, no preemption and circular wait at once; break any one and it cannot happen.',
    'Lock several objects in one global order, such as card number, and enforce it in a single helper that every operation uses.',
    'When no order is possible, use tryLock with a timeout and a random pause before retrying, and watch for livelock and starvation.',
  ],
  deeper: [
    {
      title: 'finding a deadlock',
      blocks: [
        {
          kind: 'prose',
          md: 'A deadlocked program does not crash; it just stops. Take a thread dump with `jstack <pid>` or `jcmd <pid> Thread.print`, and the JVM reports any deadlock among monitors and explicit locks, with who holds and who waits for each lock. From code, `ThreadMXBean.findDeadlockedThreads()` asks the same question. The program below makes a deadlock on purpose and prints what it finds.',
        },
        {
          kind: 'code',
          files: unitFiles(`${U}/deeper-detect`, { only: ['Main.java'] }),
          runnable: true,
          mainClass: 'dailygrind.cards.Main',
          output: unitOutput(`${U}/deeper-detect`),
          caption: 'A CyclicBarrier makes both threads hold one card before either asks for the other; ThreadMXBean then finds the cycle.',
        },
      ],
    },
    {
      title: 'objects with no natural order',
      blocks: [
        {
          kind: 'prose',
          md: 'Lock ordering needs a unique key that never changes, and card numbers are perfect. When objects have no such key, the classic trick from *Java Concurrency in Practice* orders them by `System.identityHashCode`. For the rare tie, it takes one extra shared lock first, so even two equal hash codes cannot deadlock.',
        },
      ],
    },
    {
      title: 'thread safety',
      blocks: [
        {
          kind: 'prose',
          md: "Two habits keep code that holds several locks safe. Hold locks briefly: gather what you need first, then lock, update and unlock. And never call code you don't control while holding a lock, such as a listener or a callback, because it may take locks of its own in an order you can't see.",
        },
      ],
    },
    {
      title: 'modern Java and the classic form',
      blocks: [
        {
          kind: 'prose',
          md: '`synchronized` cannot time out or be interrupted while it waits, which is why timeouts need `ReentrantLock` from `java.util.concurrent.locks`, added in Java 5. Lock ordering itself works the same in both: in the exercise you apply it with plain `synchronized` blocks.',
        },
        {
          kind: 'callout',
          tone: 'javaNote',
          md: "Java 21's [[virtual-thread|virtual threads]] make a blocked thread cheap, but cheap is not free: two virtual threads waiting for each other's locks are deadlocked just the same.",
        },
        {
          kind: 'callout',
          tone: 'simplification',
          md: 'The timelines show two threads moving in perfect step. Real schedulers interleave far less tidily, which is why a deadlock can hide through months of testing and then appear at rush hour.',
        },
      ],
    },
  ],
  flashcards: [
    { front: 'What is a deadlock?', back: 'Two or more threads each holding a lock another one needs and waiting in a cycle, so none can ever continue.' },
    { front: 'The four conditions for deadlock?', back: 'Mutual exclusion, hold and wait, no preemption and circular wait. All four must hold at once.' },
    { front: 'How does lock ordering prevent deadlock?', back: 'Every thread takes locks in one global order, so all the waits point one way and no cycle can form.' },
    { front: 'How does tryLock with a timeout help?', back: 'A thread that cannot get a lock in time gives up and releases what it holds, so it cannot stay stuck in a cycle.' },
    { front: 'What is livelock?', back: 'Threads that keep reacting to each other, such as giving up and retrying in step, so they are busy but make no progress.' },
    { front: 'What is starvation?', back: 'One thread waits indefinitely because others keep getting the lock first. A fair lock serves waiting threads in order.' },
    { front: 'How do you find a deadlock in a running Java program?', back: 'Take a thread dump with jstack or jcmd Thread.print, or call ThreadMXBean.findDeadlockedThreads() from code.' },
  ],
  glossaryTerms: [
    'deadlock',
    'livelock',
    'starvation',
    'lock-ordering',
    'try-lock',
    'reentrant-lock',
    'lock-fairness',
    'synchronized-keyword',
    'thread',
    'concurrency',
    'race-condition',
    'thread-safe',
    'cyclic-barrier',
    'virtual-thread',
  ],
  related: ['synchronized', 'explicit-locks', 'thread-safe-classes', 'optimistic-pessimistic', 'testing-concurrency', 'producer-consumer'],
};

export default deadlockLesson;
