import type { Exercise } from '../types';
import { exerciseBundle } from '../java';

const bundle = exerciseBundle('proxy-caching-prices');

export const proxyCachingPricesExercise: Exercise = {
  id: 'proxy-caching-prices',
  kind: 'kata',
  title: 'Put a caching proxy in front of a slow price service',
  minutes: 15,
  openFirst: 'dailygrind/prices/PriceService.java',
  lessonId: 'proxy',
  brief: `Every call to \`SupplierPriceService\` is a slow trip to the supplier, and the tills ask for the same prices all day. Add a caching proxy in the \`dailygrind.prices\` package:

- create \`CachingPriceService\`, which implements \`PriceService\` and has a public constructor \`(PriceService supplier, Clock clock, Duration timeToLive)\`;
- the first request for an item goes to the supplier, and later requests for it come from the cache;
- a saved price is good for \`timeToLive\`: once it is that old, the next request asks the supplier again and saves the new answer;
- read the time only from the injected \`Clock\`, never cache a failed lookup, reject a missing argument with \`NullPointerException\`, and reject a time to live of zero or less with \`IllegalArgumentException\`.

Then put the proxy in front of the supplier in \`Main\`. Don't edit \`PriceService\`, \`SupplierPriceService\` or \`UnknownItemException\`.`,
  starter: bundle.starter,
  visibleTests: bundle.visibleTests,
  hiddenTests: bundle.hiddenTests,
  designChecks: bundle.designChecks,
  solution: bundle.solution,
  unchangedFiles: bundle.meta.unchangedFiles,
  mainClass: bundle.meta.mainClass ?? 'dailygrind.prices.Main',
  hints: [
    'Start like the lesson\'s proxy: `public final class CachingPriceService implements PriceService`, with `private final` fields for the supplier, the clock and the time to live, each checked with `Objects.requireNonNull`, plus `if (timeToLive.isZero() || timeToLive.isNegative()) throw new IllegalArgumentException(...)`.',
    'Each cache entry needs two things: the price and the moment it was fetched. A small `private record Entry(long priceCents, Instant fetchedAt)` inside the class works well, kept in a `Map<String, Entry>`.',
    'In `priceCents`, read `Instant now = clock.instant()` once. If there is an entry and `now.isBefore(entry.fetchedAt().plus(timeToLive))`, return its price; otherwise call the supplier first and only then `put` a new entry, so a lookup that throws saves nothing.',
  ],
  solutionNotes: `\`CachingPriceService\` has the same interface as the real service, so \`Main\` swaps it in with one line and nothing else knows. A hit is answered from the map; a miss is the only path that reaches the supplier, and because the \`put\` comes after the supplier call, an \`UnknownItemException\` leaves the cache untouched.

Each entry remembers when it was fetched, and the proxy compares that with \`clock.instant()\`. A price is fresh while \`now\` is before \`fetchedAt + timeToLive\`, so it expires exactly at the time to live, and a fetched-again price restarts its own countdown. Because the time comes from an injected \`Clock\`, the tests move a test clock forward by hand instead of sleeping, and they count calls on a fake supplier instead of timing anything.`,
  testLessons: {
    'dailygrind.prices.CachingPriceServiceTest': 'proxy',
    'dailygrind.prices.CachingPriceServiceHiddenTest': 'proxy',
    'dailygrind.prices.CachingDesignTest': 'proxy',
  },
  diagram: {
    classes: [
      {
        id: 'subject',
        name: 'PriceService',
        kind: 'interface',
        x: 30,
        y: 2,
        fields: [],
        methods: [{ visibility: '+', name: 'priceCents', params: 'item: String', returns: 'long', isAbstract: true }],
      },
      { id: 'real', name: 'SupplierPriceService', kind: 'class', x: 2, y: 22, fields: [], methods: [] },
      {
        id: 'proxy',
        name: 'CachingPriceService',
        kind: 'class',
        x: 44,
        y: 22,
        fields: [
          { visibility: '-', name: 'supplier', type: 'PriceService', isFinal: true },
          { visibility: '-', name: 'clock', type: 'Clock', isFinal: true },
          { visibility: '-', name: 'timeToLive', type: 'Duration', isFinal: true },
        ],
        methods: [],
      },
    ],
    relations: [
      { id: 'r-real', from: 'real', to: 'subject', kind: 'realization' },
      { id: 'r-proxy', from: 'proxy', to: 'subject', kind: 'realization' },
    ],
  },
};

export default proxyCachingPricesExercise;
