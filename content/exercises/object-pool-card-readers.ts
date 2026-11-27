import type { Exercise } from '../types';
import { exerciseBundle } from '../java';

const bundle = exerciseBundle('object-pool-card-readers');

export const objectPoolCardReadersExercise: Exercise = {
  id: 'object-pool-card-readers',
  kind: 'concurrency',
  title: 'Guard a pool of card readers with a Semaphore',
  minutes: 15,
  openFirst: 'dailygrind/payments/ReaderPool.java',
  lessonId: 'object-pool',
  brief: `Daily Grind has three paired card readers and six tills. \`ReaderPool\` hands the readers out in turn, which is fine for one till. When several tills ask at once it lends the same reader to two of them, it never makes a till wait, and \`giveBack\` does nothing at all. Press Run to see a fourth till get a reader that is already out.

Rebuild \`ReaderPool\` so that many tills can share it safely:

- \`lease()\` waits until a reader is free, then lends it; at most as many readers are out as the pool holds, and no reader is ever lent to two tills at once;
- \`tryLease(timeout, unit)\` waits at most that long and returns an empty \`Optional\` if no reader came free;
- \`giveBack(reader)\` puts the reader back for the next till, and throws \`IllegalArgumentException\` for a reader that is not out on lease from this pool, including one given back twice;
- \`available()\` says how many readers are on the shelf right now;
- the constructor rejects an empty list of readers with \`IllegalArgumentException\`.

Count the free readers with a \`java.util.concurrent.Semaphore\`, and keep every field private and final. The tests tagged \`concurrency\` run 50 times, so a race that slips through once still fails.`,
  starter: bundle.starter,
  visibleTests: bundle.visibleTests,
  hiddenTests: bundle.hiddenTests,
  designChecks: bundle.designChecks,
  solution: bundle.solution,
  mainClass: bundle.meta.mainClass ?? 'dailygrind.payments.Main',
  repeatRuns: bundle.meta.repeat?.runs,
  hints: [
    'Keep three fields: `new Semaphore(readers.size(), true)` with one permit per reader, a `Deque<CardReader>` of idle readers, and a `Set<CardReader>` of readers that are out. In `lease()`, call `permits.acquire()` first; it waits while no permit is left.',
    'The semaphore only counts. Moving a reader from the idle deque to the leased set must happen one till at a time, so do it in a small `synchronized` method, and use `permits.tryAcquire(timeout, unit)` for `tryLease`.',
    'In `giveBack`, inside the same lock, remove the reader from the leased set; if it was not there, throw `IllegalArgumentException`. Put it back on the idle deque, and only then call `permits.release()`, outside the lock, so the till it wakes always finds a reader.',
  ],
  solutionNotes: `The semaphore starts with one permit per reader. \`lease()\` takes a permit before touching anything else, so a seventh till simply waits inside \`acquire()\` until a permit comes back; no extra reader is ever invented, and at most three are out. \`tryLease\` is the same with \`tryAcquire(timeout, unit)\`, which gives up and lets the pool return an empty \`Optional\`.

A permit only says that some reader is free. Two tills holding permits could still reach for the same reader, so taking one from the idle deque and recording it as leased happens in a \`synchronized\` method. \`giveBack\` checks the leased set under the same lock: a reader that is not out, or comes back twice, is rejected, because releasing a permit for it would let one more till through than there are readers. The permit is released only after the reader is back on the shelf, so a woken till always finds one.`,
  testLessons: {
    'dailygrind.payments.ReaderPoolTest': 'object-pool',
    'dailygrind.payments.ReaderPoolHiddenTest': 'object-pool',
    'dailygrind.payments.PoolDesignTest': 'object-pool',
  },
  diagram: {
    classes: [
      {
        id: 'pool',
        name: 'ReaderPool',
        kind: 'class',
        x: 2,
        y: 2,
        fields: [
          { visibility: '-', name: 'permits', type: 'Semaphore', isFinal: true },
          { visibility: '-', name: 'idle', type: 'Deque<CardReader>', isFinal: true },
          { visibility: '-', name: 'leased', type: 'Set<CardReader>', isFinal: true },
        ],
        methods: [
          { visibility: '+', name: 'lease', params: '', returns: 'CardReader' },
          { visibility: '+', name: 'tryLease', params: 'timeout: long, unit: TimeUnit', returns: 'Optional<CardReader>' },
          { visibility: '+', name: 'giveBack', params: 'reader: CardReader', returns: 'void' },
          { visibility: '+', name: 'available', params: '', returns: 'int' },
        ],
      },
      {
        id: 'reader',
        name: 'CardReader',
        kind: 'class',
        x: 72,
        y: 2,
        fields: [{ visibility: '-', name: 'number', type: 'int', isFinal: true }],
        methods: [{ visibility: '+', name: 'number', params: '', returns: 'int' }],
      },
    ],
    relations: [{ id: 'r-lends', from: 'pool', to: 'reader', kind: 'composition', label: 'lends', toMultiplicity: '1..*' }],
  },
};

export default objectPoolCardReadersExercise;
