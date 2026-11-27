import type { Exercise } from '../types';
import { exerciseBundle } from '../java';

const bundle = exerciseBundle('completable-future-best-price');

export const completableFutureBestPriceExercise: Exercise = {
  id: 'completable-future-best-price',
  kind: 'kata',
  title: 'Ask three roasters at once and pick the best price',
  minutes: 15,
  openFirst: 'dailygrind/sourcing/BestPrice.java',
  lessonId: 'completable-future',
  brief: `Daily Grind buys beans from whichever roaster is cheapest today. Each \`Roaster\` answers \`priceCents(bean, kilos)\` with a \`CompletableFuture<Long>\`, and that future may complete with a price, fail, or never complete at all. \`BestPrice\` chains the roasters one after another, so the lookup takes the sum of every wait, and a single roaster that fails or goes silent ruins the whole answer. Press Run to see one offline roaster sink the lookup.

Rebuild \`bestQuote(bean, kilos)\` so that it:

- asks every roaster at once, before any of them has answered, and asks each one only once;
- leaves out a roaster whose future fails, and one that has not answered when the deadline passes (the \`timeout\` given to the constructor);
- completes with the lowest price as a \`Quote\`, keeping the earlier roaster in the list on a tie, or with an empty \`Optional\` when no roaster answered;
- never blocks: it returns its future at once, and never fails, whatever the roasters do.

The constructor must also reject an empty list of roasters with \`IllegalArgumentException\`. Build the answer by chaining futures; don't start threads or executors of your own.`,
  starter: bundle.starter,
  visibleTests: bundle.visibleTests,
  hiddenTests: bundle.hiddenTests,
  designChecks: bundle.designChecks,
  solution: bundle.solution,
  mainClass: bundle.meta.mainClass ?? 'dailygrind.sourcing.Main',
  hints: [
    'Turn each roaster into its own answer first: a helper `ask(roaster, bean, kilos)` that returns `CompletableFuture<Optional<Quote>>`. Start with `roaster.priceCents(bean, kilos).thenApply(price -> Optional.of(new Quote(roaster.name(), price)))`.',
    'Make that answer safe: `.completeOnTimeout(Optional.empty(), timeout.toMillis(), TimeUnit.MILLISECONDS)` covers a roaster that never answers, and `.exceptionally(failure -> Optional.empty())` covers one that fails. Now every answer completes, and none of them fails.',
    'Call `ask` for every roaster before waiting on anything, and collect the futures in a list. Then `CompletableFuture.allOf(answers.toArray(new CompletableFuture<?>[0]))`, and in its `thenApply`, stream the answers with `join()` (they are all done), `flatMap(Optional::stream)`, and take `min(Comparator.comparingLong(Quote::priceCents))`.',
  ],
  solutionNotes: `The solution first turns every roaster into an answer that cannot go wrong. \`ask\` maps the price to an \`Optional<Quote>\`, then \`completeOnTimeout\` fills in an empty \`Optional\` if the roaster has not answered by the deadline, and \`exceptionally\` turns a failure into an empty \`Optional\` too. All the roasters are asked in one pass over the list, before anything waits, so the lookup takes as long as the slowest answer or the deadline, whichever comes first.

\`allOf\` then gives a future that completes once every answer has, and its \`thenApply\` picks the cheapest. Calling \`join()\` there never blocks, because \`allOf\` only gets that far when every answer is already complete. \`Stream.min\` keeps the first of two equal prices, so a tie goes to the roaster listed earlier, and an empty stream gives the empty \`Optional\`. \`bestQuote\` itself returns the future at once and never waits.`,
  testLessons: {
    'dailygrind.sourcing.BestPriceTest': 'completable-future',
    'dailygrind.sourcing.BestPriceHiddenTest': 'completable-future',
    'dailygrind.sourcing.BestPriceDesignTest': 'completable-future',
  },
  diagram: {
    classes: [
      {
        id: 'best',
        name: 'BestPrice',
        kind: 'class',
        x: 2,
        y: 2,
        fields: [
          { visibility: '-', name: 'roasters', type: 'List<Roaster>', isFinal: true },
          { visibility: '-', name: 'timeout', type: 'Duration', isFinal: true },
        ],
        methods: [{ visibility: '+', name: 'bestQuote', params: 'bean, kilos', returns: 'CompletableFuture<Optional<Quote>>' }],
      },
      {
        id: 'roaster',
        name: 'Roaster',
        kind: 'interface',
        x: 2,
        y: 22,
        fields: [],
        methods: [
          { visibility: '+', name: 'name', params: '', returns: 'String', isAbstract: true },
          { visibility: '+', name: 'priceCents', params: 'bean, kilos', returns: 'CompletableFuture<Long>', isAbstract: true },
        ],
      },
      {
        id: 'quote',
        name: 'Quote',
        kind: 'record',
        x: 66,
        y: 2,
        fields: [
          { visibility: '-', name: 'roaster', type: 'String', isFinal: true },
          { visibility: '-', name: 'priceCents', type: 'long', isFinal: true },
        ],
        methods: [],
      },
    ],
    relations: [
      { id: 'r-roasters', from: 'best', to: 'roaster', kind: 'association', navigable: true, label: 'roasters', toMultiplicity: '1..*' },
      { id: 'r-quote', from: 'best', to: 'quote', kind: 'dependency', label: 'picks' },
    ],
  },
};

export default completableFutureBestPriceExercise;
