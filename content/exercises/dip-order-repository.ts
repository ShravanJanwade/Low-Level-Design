import type { Exercise } from '../types';
import { exerciseBundle } from '../java';

const bundle = exerciseBundle('dip-order-repository');

export const dipOrderRepositoryExercise: Exercise = {
  id: 'dip-order-repository',
  kind: 'refactor',
  title: 'Decouple OrderService from the database class',
  minutes: 15,
  openFirst: 'dailygrind/checkout/OrderService.java',
  lessonId: 'dip',
  brief: `Daily Grind's \`OrderService\` makes every fifth drink a customer orders free. It creates its own \`MySqlOrderDatabase\` and reads and writes Structured Query Language (SQL) rows itself, so nobody can test the loyalty rule without the database. Invert the dependency:

- make \`MySqlOrderDatabase\` implement \`OrderRepository\`: \`save\` turns an order into a row, and \`findByCustomer\` turns that customer's rows back into orders;
- give \`OrderService\` a public constructor that takes an \`OrderRepository\`, keep it in a \`private final\` field, and use only \`save\` and \`findByCustomer\`;
- remove every mention of \`MySqlOrderDatabase\` from \`OrderService\`, including the \`new\`;
- create the database in \`Main\` and pass it to the service.

Keep \`Order\` and \`OrderRepository\` exactly as they are. The interface belongs to the order code, and the tests plug a small fake in through it.`,
  starter: bundle.starter,
  visibleTests: bundle.visibleTests,
  hiddenTests: bundle.hiddenTests,
  designChecks: bundle.designChecks,
  unchangedFiles: bundle.meta.unchangedFiles,
  solution: bundle.solution,
  mainClass: bundle.meta.mainClass ?? 'dailygrind.checkout.Main',
  hints: [
    'Start in `MySqlOrderDatabase`: add `implements OrderRepository` and write `save` and `findByCustomer`. The code that builds a row and reads one back is already in `OrderService`; move it here, where the SQL details belong.',
    'In `OrderService`, replace the field with `private final OrderRepository repository;` and set it in a constructor, checked with `Objects.requireNonNull`. Count earlier orders with `repository.findByCustomer(customer).size()`, and total with a loop over the orders it returns.',
    'When `OrderService` no longer mentions rows, tables or `MySqlOrderDatabase`, write `new OrderService(new MySqlOrderDatabase("jdbc:mysql://grind-db/cafe"))` in `Main`. Then run the design checks.',
  ],
  solutionNotes: `\`OrderService\` now holds the loyalty rule and nothing else: it knows storage only as an \`OrderRepository\`, an interface written in its own words. The SQL details, the table name, the column order and the prices stored as text, moved into \`MySqlOrderDatabase\`, which implements that interface. The dependency now points from the database class to the order code's interface, which is the inversion in the name.

That is why the tests could check the fifth-drink rule with a ten-line fake, and why a market stall or a cloud database could plug in later as a new class. The design checks confirm that \`OrderService\` never mentions \`MySqlOrderDatabase\` and holds its repository as the interface.`,
  testLessons: {
    'dailygrind.checkout.OrderServiceTest': 'dip',
    'dailygrind.checkout.OrderServiceHiddenTest': 'dip',
    'dailygrind.checkout.DipDesignTest': 'dip',
  },
  diagram: {
    classes: [
      {
        id: 'service',
        name: 'OrderService',
        kind: 'class',
        x: 2,
        y: 0,
        fields: [
          { visibility: '-', name: 'FREE_EVERY', type: 'int', isStatic: true, isFinal: true },
          { visibility: '-', name: 'repository', type: 'OrderRepository', isFinal: true },
        ],
        methods: [
          { visibility: '+', name: 'placeOrder', params: 'customer: String, drink: String, priceCents: long', returns: 'Order' },
          { visibility: '+', name: 'totalSpentBy', params: 'customer: String', returns: 'long' },
        ],
      },
      {
        id: 'repository',
        name: 'OrderRepository',
        kind: 'interface',
        x: 2,
        y: 22,
        fields: [],
        methods: [
          { visibility: '+', name: 'save', params: 'order: Order', returns: 'void', isAbstract: true },
          { visibility: '+', name: 'findByCustomer', params: 'customer: String', returns: 'List<Order>', isAbstract: true },
        ],
      },
      {
        id: 'database',
        name: 'MySqlOrderDatabase',
        kind: 'class',
        x: 60,
        y: 22,
        fields: [{ visibility: '-', name: 'url', type: 'String', isFinal: true }],
        methods: [
          { visibility: '+', name: 'save', params: 'order: Order', returns: 'void' },
          { visibility: '+', name: 'findByCustomer', params: 'customer: String', returns: 'List<Order>' },
        ],
      },
      {
        id: 'order',
        name: 'Order',
        kind: 'record',
        x: 2,
        y: 40,
        fields: [
          { visibility: '-', name: 'customer', type: 'String', isFinal: true },
          { visibility: '-', name: 'drink', type: 'String', isFinal: true },
          { visibility: '-', name: 'priceCents', type: 'long', isFinal: true },
        ],
        methods: [],
      },
    ],
    relations: [
      { id: 'service-repository', from: 'service', to: 'repository', kind: 'association', navigable: true, label: 'repository', toMultiplicity: '1' },
      { id: 'database-realizes', from: 'database', to: 'repository', kind: 'realization' },
      { id: 'repository-order', from: 'repository', to: 'order', kind: 'dependency' },
    ],
  },
};

export default dipOrderRepositoryExercise;
