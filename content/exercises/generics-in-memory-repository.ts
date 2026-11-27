import type { Exercise } from '../types';
import { exerciseBundle } from '../java';

const bundle = exerciseBundle('generics-in-memory-repository');

export const genericsInMemoryRepositoryExercise: Exercise = {
  id: 'generics-in-memory-repository',
  kind: 'kata',
  title: 'Write a generic InMemoryRepository<T, ID>',
  minutes: 15,
  openFirst: 'dailygrind/storage/CustomerRepository.java',
  lessonId: 'generics',
  brief: `Daily Grind stores customers in \`CustomerRepository\` and tables in \`TableRepository\`: the same class twice, with the types swapped. Replace both with one generic class:

- create \`InMemoryRepository<T extends Identifiable<ID>, ID>\` in the \`dailygrind.storage\` package, implementing \`Repository<T, ID>\`, with a public constructor that takes no arguments;
- keep the items in a \`Map<ID, T>\`, so \`findById\` never scans a list, and return \`findAll()\` in the order items were first saved (a \`LinkedHashMap\` keeps that order);
- reject a null item, or an item whose id is null, with a \`NullPointerException\` (\`Objects.requireNonNull\` does exactly this);
- return a copy from \`findAll()\`, so callers cannot change the repository through it.

Use **Add class** in the file tree to create the file. Then switch \`Main\` to the new class and delete the two old repositories.`,
  starter: bundle.starter,
  visibleTests: bundle.visibleTests,
  hiddenTests: bundle.hiddenTests,
  designChecks: bundle.designChecks,
  solution: bundle.solution,
  mainClass: bundle.meta.mainClass ?? 'dailygrind.storage.Main',
  hints: [
    'Open `CustomerRepository`. Your class is the same code with `Customer` replaced by `T` and `String` replaced by `ID`.',
    'Declare `public final class InMemoryRepository<T extends Identifiable<ID>, ID> implements Repository<T, ID>`. The bound is what lets `save` call `item.id()`.',
    'Use `private final Map<ID, T> items = new LinkedHashMap<>();`, call `Objects.requireNonNull` on the item and on `item.id()` in `save`, and return `List.copyOf(items.values())` from `findAll`.',
  ],
  solutionNotes: `Two type parameters do all the work. \`T\` is the item and \`ID\` is its key, and the bound \`T extends Identifiable<ID>\` ties them together: the repository may call \`item.id()\` and gets back exactly an \`ID\`, with no cast. One class now stores customers keyed by \`String\` and tables keyed by \`Integer\`.

\`LinkedHashMap\` gives constant-time lookups and remembers insertion order, and \`List.copyOf\` hands out an unmodifiable snapshot. The design checks confirm the two type parameters, the bound, the private final map, and that nothing is static: a static map would make every repository share one set of items.`,
  testLessons: {
    'dailygrind.storage.InMemoryRepositoryTest': 'generics',
    'dailygrind.storage.InMemoryRepositoryHiddenTest': 'generics',
    'dailygrind.storage.InMemoryRepositoryDesignTest': 'generics',
  },
  diagram: {
    classes: [
      {
        id: 'repo',
        name: 'Repository',
        kind: 'interface',
        typeParams: 'T, ID',
        x: 2,
        y: 2,
        fields: [],
        methods: [
          { visibility: '+', name: 'save', params: 'item: T', returns: 'void', isAbstract: true },
          { visibility: '+', name: 'findById', params: 'id: ID', returns: 'Optional<T>', isAbstract: true },
          { visibility: '+', name: 'findAll', params: '', returns: 'List<T>', isAbstract: true },
          { visibility: '+', name: 'deleteById', params: 'id: ID', returns: 'boolean', isAbstract: true },
          { visibility: '+', name: 'count', params: '', returns: 'int', isAbstract: true },
        ],
      },
      {
        id: 'memory',
        name: 'InMemoryRepository',
        kind: 'class',
        typeParams: 'T extends Identifiable<ID>, ID',
        x: 2,
        y: 32,
        fields: [{ visibility: '-', name: 'items', type: 'Map<ID, T>', isFinal: true }],
        methods: [
          { visibility: '+', name: 'save', params: 'item: T', returns: 'void' },
          { visibility: '+', name: 'findById', params: 'id: ID', returns: 'Optional<T>' },
          { visibility: '+', name: 'findAll', params: '', returns: 'List<T>' },
          { visibility: '+', name: 'deleteById', params: 'id: ID', returns: 'boolean' },
          { visibility: '+', name: 'count', params: '', returns: 'int' },
        ],
      },
      {
        id: 'identifiable',
        name: 'Identifiable',
        kind: 'interface',
        typeParams: 'ID',
        x: 66,
        y: 36,
        fields: [],
        methods: [{ visibility: '+', name: 'id', params: '', returns: 'ID', isAbstract: true }],
      },
      {
        id: 'customer',
        name: 'Customer',
        kind: 'record',
        x: 56,
        y: 58,
        fields: [
          { visibility: '-', name: 'id', type: 'String', isFinal: true },
          { visibility: '-', name: 'name', type: 'String', isFinal: true },
        ],
        methods: [],
      },
      {
        id: 'table',
        name: 'Table',
        kind: 'record',
        x: 80,
        y: 58,
        fields: [
          { visibility: '-', name: 'id', type: 'Integer', isFinal: true },
          { visibility: '-', name: 'seats', type: 'int', isFinal: true },
        ],
        methods: [],
      },
    ],
    relations: [
      { id: 'implements-repo', from: 'memory', to: 'repo', kind: 'realization' },
      { id: 'bound', from: 'memory', to: 'identifiable', kind: 'dependency', label: 'T extends' },
      { id: 'customer-id', from: 'customer', to: 'identifiable', kind: 'realization' },
      { id: 'table-id', from: 'table', to: 'identifiable', kind: 'realization' },
    ],
  },
};

export default genericsInMemoryRepositoryExercise;
