import type { Exercise } from '../types';
import { exerciseBundle } from '../java';

const bundle = exerciseBundle('enums-order-status');

export const enumsOrderStatusExercise: Exercise = {
  id: 'enums-order-status',
  kind: 'kata',
  title: 'Build OrderStatus with allowed transitions',
  minutes: 15,
  openFirst: 'dailygrind/orders/OrderStatus.java',
  lessonId: 'enums-with-behavior',
  brief: `Daily Grind's full order flow has seven statuses, and \`Order.moveTo\` accepts any move at all, even from COLLECTED back to PAID. Teach \`OrderStatus\` its rules:

- PLACED can move to PAID or CANCELLED;
- PAID can move to BREWING or REFUNDED;
- BREWING can move to READY, and READY to COLLECTED;
- COLLECTED, CANCELLED and REFUNDED are final: nothing follows them.

Implement \`allowedNext()\` with an \`EnumSet\` (changing the returned set must not change the rules), \`canMoveTo(next)\` (false for null) and \`isFinal()\`. Then make \`Order.moveTo\` throw an \`IllegalStateException\` that names both statuses, and keep the old status, whenever a move is not allowed.`,
  starter: bundle.starter,
  visibleTests: bundle.visibleTests,
  hiddenTests: bundle.hiddenTests,
  designChecks: bundle.designChecks,
  solution: bundle.solution,
  mainClass: bundle.meta.mainClass ?? 'dailygrind.orders.Main',
  hints: [
    'Start with `allowedNext()`. Which statuses may follow PLACED? Write that one case, run the tests, then add the rest.',
    "A switch expression over `this` works well: `case PLACED -> EnumSet.of(PAID, CANCELLED);`. Group the three final statuses into one case that returns `EnumSet.noneOf(OrderStatus.class)`. Passing `EnumSet.of(PAID)` to PLACED's constructor won't work, because PAID doesn't exist yet at that point.",
    '`canMoveTo` is `allowedNext().contains(next)` and `isFinal` is `allowedNext().isEmpty()`. In `Order.moveTo`, check `status.canMoveTo(next)` first and throw `new IllegalStateException(status + " cannot move to " + next)` before you change the field.',
  ],
  solutionNotes: `The rules live in one method, on the enum they describe, as a switch expression with no \`default\`. Add an eighth status and the compiler points at the missing case. Each call builds a fresh \`EnumSet\`, so a caller that adds to the returned set changes only its own copy, and \`EnumSet.contains(null)\` is simply false, which covers \`canMoveTo(null)\`.

\`Order\` no longer decides anything: it asks its status and throws before touching its field, so a rejected move leaves the order exactly as it was. That is failing fast, and the rule exists in exactly one place.`,
  testLessons: {
    'dailygrind.orders.OrderStatusTest': 'enums-with-behavior',
    'dailygrind.orders.OrderStatusHiddenTest': 'enums-with-behavior',
    'dailygrind.orders.OrderStatusDesignTest': 'enums-with-behavior',
  },
  diagram: {
    classes: [
      {
        id: 'status',
        name: 'OrderStatus',
        kind: 'enum',
        x: 2,
        y: 2,
        constants: ['PLACED', 'PAID', 'BREWING', 'READY', 'COLLECTED', 'CANCELLED', 'REFUNDED'],
        fields: [{ visibility: '-', name: 'label', type: 'String', isFinal: true }],
        methods: [
          { visibility: '+', name: 'label', params: '', returns: 'String' },
          { visibility: '+', name: 'allowedNext', params: '', returns: 'Set<OrderStatus>' },
          { visibility: '+', name: 'canMoveTo', params: 'next: OrderStatus', returns: 'boolean' },
          { visibility: '+', name: 'isFinal', params: '', returns: 'boolean' },
        ],
      },
      {
        id: 'order',
        name: 'Order',
        kind: 'class',
        x: 56,
        y: 2,
        fields: [
          { visibility: '-', name: 'id', type: 'String', isFinal: true },
          { visibility: '-', name: 'status', type: 'OrderStatus' },
        ],
        methods: [
          { visibility: '+', name: 'status', params: '', returns: 'OrderStatus' },
          { visibility: '+', name: 'moveTo', params: 'next: OrderStatus', returns: 'void' },
        ],
      },
    ],
    relations: [{ id: 'has-status', from: 'order', to: 'status', kind: 'association', navigable: true, label: 'status', toMultiplicity: '1' }],
  },
};

export default enumsOrderStatusExercise;
