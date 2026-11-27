import type { Exercise } from '../types';
import { exerciseBundle } from '../java';

const bundle = exerciseBundle('explicit-locks-price-cache');

export const explicitLocksPriceCacheExercise: Exercise = {
  id: 'explicit-locks-price-cache',
  kind: 'concurrency',
  title: 'Let tills read the price cache together with a ReadWriteLock',
  minutes: 15,
  openFirst: 'dailygrind/prices/PriceCache.java',
  lessonId: 'explicit-locks',
  brief: `Every till at Daily Grind asks \`PriceCache\` for prices, hundreds of times an hour. Head office is slow, so the cache asks it only the first time a drink is requested. The cache is already thread-safe, but both methods are \`synchronized\`, so tills wait for each other even when all of them only want to read. Press Run: the answers are right. The waiting is what the tests catch.

Rebuild \`PriceCache\` around a \`java.util.concurrent.locks.ReentrantReadWriteLock\`:

- \`price(item)\` reads a cached price under the read lock, so any number of tills can read at once;
- when a drink is not cached yet, \`price\` loads it from head office under the write lock, and several tills that miss the same drink at the same moment still make only one call;
- \`reprice(item, cents)\` changes a price under the write lock, so it waits for tills that are reading, and it rejects a negative price with \`IllegalArgumentException\`;
- no method is \`synchronized\`, and every field stays private and final.

A thread that holds the read lock can never get the write lock, so let go of it before you load. The tests tagged \`concurrency\` run 50 times, so a race that slips through once still fails.`,
  starter: bundle.starter,
  visibleTests: bundle.visibleTests,
  hiddenTests: bundle.hiddenTests,
  designChecks: bundle.designChecks,
  solution: bundle.solution,
  mainClass: bundle.meta.mainClass ?? 'dailygrind.prices.Main',
  repeatRuns: bundle.meta.repeat?.runs,
  hints: [
    'Add `private final ReadWriteLock lock = new ReentrantReadWriteLock();`, remove `synchronized` from both methods, and wrap each use of the map in `lock.readLock().lock(); try { ... } finally { lock.readLock().unlock(); }`, or the same with `writeLock()`.',
    'Split `price` in two: look the drink up under the read lock and let go of it. Only on a miss, take the write lock to load the drink. Never ask for the write lock while you still hold the read lock: it waits for every reader, you included, so the till hangs.',
    'Between letting go of the read lock and getting the write lock, another till may have loaded the same drink. So once you hold the write lock, check the map again, and call head office only if the drink is still missing.',
  ],
  solutionNotes: `\`price\` first takes the read lock, looks the drink up and lets go. Tills reading cached prices share the read lock, so none of them waits for another; only a load or a reprice, which take the write lock, makes them wait.

On a miss, \`price\` asks for the write lock without holding the read lock. A read lock cannot be upgraded: asking for the write lock while holding it deadlocks the till with itself. Once it holds the write lock, \`load\` checks the map again, because another till may have loaded the drink in the gap. That second check is why six tills that miss together make one call to head office.

\`reprice\` checks its argument before locking and holds the write lock only for the \`put\`, so tills wait as briefly as possible.`,
  testLessons: {
    'dailygrind.prices.PriceCacheTest': 'explicit-locks',
    'dailygrind.prices.PriceCacheHiddenTest': 'explicit-locks',
    'dailygrind.prices.CacheDesignTest': 'explicit-locks',
  },
  diagram: {
    classes: [
      {
        id: 'cache',
        name: 'PriceCache',
        kind: 'class',
        x: 2,
        y: 2,
        fields: [
          { visibility: '-', name: 'headOffice', type: 'HeadOffice', isFinal: true },
          { visibility: '-', name: 'prices', type: 'Map<String, Long>', isFinal: true },
          { visibility: '-', name: 'lock', type: 'ReadWriteLock', isFinal: true },
        ],
        methods: [
          { visibility: '+', name: 'price', params: 'item: String', returns: 'long' },
          { visibility: '+', name: 'reprice', params: 'item: String, cents: long', returns: 'void' },
        ],
      },
      {
        id: 'head',
        name: 'HeadOffice',
        kind: 'interface',
        x: 60,
        y: 2,
        fields: [],
        methods: [{ visibility: '+', name: 'priceOf', params: 'item: String', returns: 'long', isAbstract: true }],
      },
      {
        id: 'list',
        name: 'HeadOfficeList',
        kind: 'class',
        x: 60,
        y: 20,
        fields: [{ visibility: '-', name: 'calls', type: 'int' }],
        methods: [
          { visibility: '+', name: 'priceOf', params: 'item: String', returns: 'long' },
          { visibility: '+', name: 'calls', params: '', returns: 'int' },
        ],
      },
    ],
    relations: [
      { id: 'r-head', from: 'cache', to: 'head', kind: 'association', navigable: true, label: 'headOffice', toMultiplicity: '1' },
      { id: 'r-list', from: 'list', to: 'head', kind: 'realization' },
    ],
  },
};

export default explicitLocksPriceCacheExercise;
