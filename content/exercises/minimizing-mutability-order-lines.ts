import type { Exercise } from '../types';
import { exerciseBundle } from '../java';

const bundle = exerciseBundle('minimizing-mutability-order-lines');

export const minimizingMutabilityOrderLinesExercise: Exercise = {
  id: 'minimizing-mutability-order-lines',
  kind: 'refactor',
  title: 'Make order lines immutable and status changes go through methods',
  minutes: 20,
  openFirst: 'dailygrind/kitchen/Order.java',
  lessonId: 'minimizing-mutability',
  brief: `At Daily Grind's bar, the kitchen screen keeps the \`OrderLine\` objects of each order it shows. Lines have setters, so changing an order rewrites the kitchen's ticket behind its back. \`Order\` hands out its live list, and anyone can call \`setStatus\` with any value, so an order can jump from READY back to PLACED. Minimize what can change:

- make \`OrderLine\` immutable: final fields, no setters, at least one cup, and \`withQuantity(int)\` returning a new line. A record works well;
- implement \`Order\`'s methods: \`add\` and \`changeQuantity\` only while the order is PLACED, with \`changeQuantity\` swapping in a new line; \`lines()\` returning a copy callers cannot use to change the order;
- implement the status changes: \`startBrewing()\` from PLACED, \`markReady()\` from BREWING, \`collect()\` from READY and \`cancel()\` from PLACED. Each one throws \`IllegalStateException\` from any other status and changes nothing;
- move \`Barista\` to the new methods, then delete \`setStatus\` and \`getLines\`.

Keep the accessor names \`drink()\` and \`quantity()\`; the tests use them.`,
  starter: bundle.starter,
  visibleTests: bundle.visibleTests,
  hiddenTests: bundle.hiddenTests,
  designChecks: bundle.designChecks,
  solution: bundle.solution,
  mainClass: bundle.meta.mainClass ?? 'dailygrind.kitchen.Main',
  hints: [
    'Turn `OrderLine` into `public record OrderLine(String drink, int quantity)`. A record already has final fields and the accessors `drink()` and `quantity()`; add a compact constructor that rejects fewer than one cup, and `withQuantity` that returns `new OrderLine(drink, newQuantity)`.',
    'In `Order`, write one private helper, `move(OrderStatus from, OrderStatus to)`, that throws `IllegalStateException` unless the status is `from`, then sets it to `to`. Each status method becomes one line, such as `move(OrderStatus.PLACED, OrderStatus.BREWING)`.',
    'For `changeQuantity`, find the index of the line for that drink and call `lines.set(i, lines.get(i).withQuantity(quantity))`. Return `List.copyOf(lines)` from `lines()`. Then make `Barista.make` call `startBrewing()` and `markReady()`, and delete `setStatus` and `getLines`.',
  ],
  solutionNotes: `\`OrderLine\` is now a value: a record that cannot change, so the kitchen screen, the receipt and the order can all hold the same line safely. A new quantity is a new line, swapped into the order's private list, and the kitchen's old ticket keeps saying what it said.

\`Order\` is the only object that changes, and only through named methods. Each status method checks where the order is before it moves, so an order cannot skip a step, go backwards or be cancelled once it is ready. With the setters gone, those rules live in one class, and no caller can get around them.`,
  testLessons: {
    'dailygrind.kitchen.OrderTest': 'minimizing-mutability',
    'dailygrind.kitchen.OrderHiddenTest': 'minimizing-mutability',
    'dailygrind.kitchen.MutabilityDesignTest': 'minimizing-mutability',
  },
  diagram: {
    classes: [
      {
        id: 'order',
        name: 'Order',
        kind: 'class',
        x: 2,
        y: 2,
        fields: [
          { visibility: '-', name: 'lines', type: 'List<OrderLine>', isFinal: true },
          { visibility: '-', name: 'status', type: 'OrderStatus' },
        ],
        methods: [
          { visibility: '+', name: 'add', params: 'line: OrderLine', returns: 'void' },
          { visibility: '+', name: 'changeQuantity', params: 'drink: String, quantity: int', returns: 'void' },
          { visibility: '+', name: 'lines', params: '', returns: 'List<OrderLine>' },
          { visibility: '+', name: 'startBrewing', params: '', returns: 'void' },
          { visibility: '+', name: 'markReady', params: '', returns: 'void' },
          { visibility: '+', name: 'collect', params: '', returns: 'void' },
          { visibility: '+', name: 'cancel', params: '', returns: 'void' },
        ],
      },
      {
        id: 'line',
        name: 'OrderLine',
        kind: 'record',
        x: 60,
        y: 2,
        fields: [
          { visibility: '-', name: 'drink', type: 'String', isFinal: true },
          { visibility: '-', name: 'quantity', type: 'int', isFinal: true },
        ],
        methods: [{ visibility: '+', name: 'withQuantity', params: 'newQuantity: int', returns: 'OrderLine' }],
      },
      {
        id: 'status',
        name: 'OrderStatus',
        kind: 'enum',
        x: 60,
        y: 20,
        fields: [],
        methods: [],
        constants: ['PLACED', 'BREWING', 'READY', 'COLLECTED', 'CANCELLED'],
      },
    ],
    relations: [
      { id: 'r-lines', from: 'order', to: 'line', kind: 'aggregation', label: 'lines', toMultiplicity: '*' },
      { id: 'r-status', from: 'order', to: 'status', kind: 'association', navigable: true, label: 'status', toMultiplicity: '1' },
    ],
  },
};

export default minimizingMutabilityOrderLinesExercise;
