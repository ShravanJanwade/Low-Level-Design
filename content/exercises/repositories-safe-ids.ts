import type { Exercise } from '../types';
import { exerciseBundle } from '../java';

const bundle = exerciseBundle('repositories-safe-ids');

export const repositoriesSafeIdsExercise: Exercise = {
  id: 'repositories-safe-ids',
  kind: 'kata',
  title: 'Finish an in-memory repository with safe IDs',
  minutes: 15,
  openFirst: 'dailygrind/preorders/InMemoryPreOrderRepository.java',
  lessonId: 'repositories',
  brief: `Customers can order a drink ahead in the app and pick it up at the counter. \`InMemoryPreOrderRepository\` stores those pre-orders, and the tills and the app all share one instance, on different threads. It is half written, and the half that exists builds IDs from the map's size. Press Run to see it stop at the first cancellation.

Finish it so that it keeps the contract in \`PreOrderRepository\`:

- \`nextId()\` returns P-1, P-2, P-3 and so on: a new ID on every call, even before anything is saved, and never one handed out before, even after a delete;
- count with a \`java.util.concurrent.atomic.AtomicLong\` (a \`synchronized\` \`nextId\` also passes), so two threads asking at once never get the same ID;
- keep the pre-orders in a \`ConcurrentHashMap\`;
- \`save\` adds a pre-order, or replaces the one with the same ID, and rejects \`null\` with a \`NullPointerException\`;
- \`findById\` returns an \`Optional\`, empty when there is no such pre-order;
- \`findByCustomer\` lists one customer's pre-orders, earliest pickup first, in a list the caller cannot change;
- \`delete\` removes a pre-order and returns whether there was one.

Keep every field private and none static. \`PreOrder\` and \`PreOrderRepository\` must stay as they are.`,
  starter: bundle.starter,
  visibleTests: bundle.visibleTests,
  hiddenTests: bundle.hiddenTests,
  designChecks: bundle.designChecks,
  solution: bundle.solution,
  unchangedFiles: bundle.meta.unchangedFiles,
  mainClass: bundle.meta.mainClass ?? 'dailygrind.preorders.Main',
  hints: [
    'Replace `size() + 1` with a counter that only goes up: a field `private final AtomicLong lastId = new AtomicLong();` and `return "P-" + lastId.incrementAndGet();`.',
    'Swap the `HashMap` for a `ConcurrentHashMap`. Then `findById` is `Optional.ofNullable(preOrders.get(id))`, and `delete` is `preOrders.remove(id) != null`.',
    'For `findByCustomer`, stream `preOrders.values()`, keep the customer’s pre-orders, sort with `Comparator.comparing(PreOrder::pickupAt)` and end with `toList()`, which is unmodifiable. Start `save` with `Objects.requireNonNull(preOrder, "preOrder")`.',
  ],
  solutionNotes: `An ID generator must never look at how many objects are stored. \`size() + 1\` works until the first delete, then hands an old ID out again, and the next \`save\` quietly replaces a live pre-order. It even gives the same ID twice if \`nextId()\` is called twice before a save. An \`AtomicLong\` only counts up, and \`incrementAndGet()\` reads, adds and writes as one indivisible step, so two tills calling it at the same moment still get different numbers.

The rest is the repository contract. A \`ConcurrentHashMap\` lets the tills and the app save at once; it has no order of its own, so \`findByCustomer\` sorts by pickup time, and \`toList()\` hands back an unmodifiable snapshot rather than a door into the map. \`Optional.ofNullable(get(id))\` turns a missing key into an honest empty result, and \`remove(id) != null\` tells the caller whether anything was deleted.`,
  testLessons: {
    'dailygrind.preorders.InMemoryPreOrderRepositoryTest': 'repositories',
    'dailygrind.preorders.InMemoryPreOrderRepositoryHiddenTest': 'repositories',
    'dailygrind.preorders.RepositoryDesignTest': 'repositories',
  },
  diagram: {
    classes: [
      {
        id: 'repo',
        name: 'PreOrderRepository',
        kind: 'interface',
        x: 2,
        y: 2,
        fields: [],
        methods: [
          { visibility: '+', name: 'nextId', params: '', returns: 'String', isAbstract: true },
          { visibility: '+', name: 'save', params: 'preOrder: PreOrder', returns: 'void', isAbstract: true },
          { visibility: '+', name: 'findById', params: 'id: String', returns: 'Optional<PreOrder>', isAbstract: true },
          { visibility: '+', name: 'findByCustomer', params: 'customer: String', returns: 'List<PreOrder>', isAbstract: true },
          { visibility: '+', name: 'delete', params: 'id: String', returns: 'boolean', isAbstract: true },
          { visibility: '+', name: 'count', params: '', returns: 'int', isAbstract: true },
        ],
      },
      {
        id: 'inmem',
        name: 'InMemoryPreOrderRepository',
        kind: 'class',
        x: 2,
        y: 30,
        fields: [
          { visibility: '-', name: 'preOrders', type: 'Map<String, PreOrder>', isFinal: true },
          { visibility: '-', name: 'lastId', type: 'AtomicLong', isFinal: true },
        ],
        methods: [],
      },
      {
        id: 'preorder',
        name: 'PreOrder',
        kind: 'record',
        x: 62,
        y: 2,
        fields: [
          { visibility: '-', name: 'id', type: 'String', isFinal: true },
          { visibility: '-', name: 'customer', type: 'String', isFinal: true },
          { visibility: '-', name: 'drink', type: 'String', isFinal: true },
          { visibility: '-', name: 'pickupAt', type: 'LocalTime', isFinal: true },
        ],
        methods: [],
      },
    ],
    relations: [
      { id: 'r-inmem', from: 'inmem', to: 'repo', kind: 'realization' },
      { id: 'stores', from: 'inmem', to: 'preorder', kind: 'aggregation', label: 'stores', toMultiplicity: '*', fromSide: 'right', toSide: 'bottom' },
    ],
  },
};

export default repositoriesSafeIdsExercise;
