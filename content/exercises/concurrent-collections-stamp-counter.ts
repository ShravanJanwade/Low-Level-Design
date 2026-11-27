import type { Exercise } from '../types';
import { exerciseBundle } from '../java';

const bundle = exerciseBundle('concurrent-collections-stamp-counter');

export const concurrentCollectionsStampCounterExercise: Exercise = {
  id: 'concurrent-collections-stamp-counter',
  kind: 'concurrency',
  title: 'Count loyalty stamps per customer with merge',
  minutes: 15,
  openFirst: 'dailygrind/loyalty/StampCounter.java',
  lessonId: 'concurrent-collections',
  brief: `Every drink at Daily Grind earns the customer a loyalty stamp, and every till stamps cards on one shared \`StampCounter\`. Its map comes from \`Collections.synchronizedMap\`, so each single call is thread-safe. But \`stamp\` reads the count and then writes it back, and two tills can lose a stamp in between; and since the wrapper locks every call, a till stamping one customer makes every other till wait. Press Run: two tills stamping the same card 50,000 times each almost never end at 100,000.

Rebuild \`StampCounter\` on a \`java.util.concurrent.ConcurrentHashMap\`:

- \`stamp(customer)\` adds one stamp and returns the new count in a single atomic call, \`merge\`, so no stamp is ever lost;
- \`stamps(customer)\` returns the customer's count, or 0, without waiting for tills that are stamping;
- tills stamping different customers never wait for each other;
- \`snapshot()\` returns a copy that later stamps do not change;
- a null customer is rejected with \`NullPointerException\`, and no method is \`synchronized\`.

The tests pause one till inside the map, the way the scheduler can pause a thread at any moment, and check that the other tills carry on. The tests tagged \`concurrency\` run 50 times, so a race that slips through once still fails.`,
  starter: bundle.starter,
  visibleTests: bundle.visibleTests,
  hiddenTests: bundle.hiddenTests,
  designChecks: bundle.designChecks,
  solution: bundle.solution,
  mainClass: bundle.meta.mainClass ?? 'dailygrind.loyalty.Main',
  repeatRuns: bundle.meta.repeat?.runs,
  hints: [
    'Change the field to `private final ConcurrentHashMap<K, Integer> stamps = new ConcurrentHashMap<>();`. Its single calls are thread-safe without one big lock, and its compound methods are atomic.',
    "Replace the read-then-write in `stamp` with one call: `stamps.merge(customer, 1, Integer::sum)`. It stores 1 for a new customer, adds 1 for a known one, and returns the new count. Check the customer with `Objects.requireNonNull` first.",
    "`getOrDefault` on a `ConcurrentHashMap` takes no lock, so `stamps(customer)` needs nothing else. For `snapshot`, `Map.copyOf(stamps)` copies the map without any `synchronized` block, because its iterator never throws while tills keep stamping.",
  ],
  solutionNotes: `\`stamp\` is now one call: \`merge(customer, 1, Integer::sum)\` reads the customer's count, adds one and writes it back while only that customer's bin is locked. No other till can slip in between the read and the write, because there is no between.

A \`ConcurrentHashMap\` locks one bin at a time, and only while it changes it, so a till stamping Maya never waits for a till stamping Sam, and reads such as \`stamps\` and \`snapshot\` take no lock at all. The synchronized wrapper did the opposite: one lock around every call, and nothing around the two calls that had to stay together.`,
  testLessons: {
    'dailygrind.loyalty.StampCounterTest': 'concurrent-collections',
    'dailygrind.loyalty.StampCounterHiddenTest': 'concurrent-collections',
    'dailygrind.loyalty.StampDesignTest': 'concurrent-collections',
  },
  diagram: {
    classes: [
      {
        id: 'counter',
        name: 'StampCounter',
        kind: 'class',
        typeParams: 'K',
        x: 2,
        y: 2,
        fields: [{ visibility: '-', name: 'stamps', type: 'ConcurrentHashMap<K, Integer>', isFinal: true }],
        methods: [
          { visibility: '+', name: 'stamp', params: 'customer: K', returns: 'int' },
          { visibility: '+', name: 'stamps', params: 'customer: K', returns: 'int' },
          { visibility: '+', name: 'snapshot', params: '', returns: 'Map<K, Integer>' },
        ],
      },
      {
        id: 'chm',
        name: 'ConcurrentHashMap',
        kind: 'class',
        typeParams: 'K, V',
        x: 52,
        y: 2,
        fields: [],
        methods: [
          { visibility: '+', name: 'merge', params: 'key: K, value: V, f: BiFunction', returns: 'V' },
          { visibility: '+', name: 'getOrDefault', params: 'key: Object, fallback: V', returns: 'V' },
        ],
      },
    ],
    relations: [{ id: 'r-stamps', from: 'counter', to: 'chm', kind: 'association', navigable: true, label: 'stamps', toMultiplicity: '1' }],
  },
};

export default concurrentCollectionsStampCounterExercise;
