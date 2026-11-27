import type { Exercise } from '../types';
import { exerciseBundle } from '../java';

const bundle = exerciseBundle('lambdas-streams-order-filter');

export const lambdasStreamsOrderFilterExercise: Exercise = {
  id: 'lambdas-streams-order-filter',
  kind: 'refactor',
  title: 'Replace anonymous classes and filter orders with a stream',
  minutes: 12,
  openFirst: 'dailygrind/reports/OrderReports.java',
  lessonId: 'lambdas-streams',
  brief: `The manager's end-of-day reports in \`OrderReports\` were written before Java 8. Bring them up to date:

- replace the anonymous \`Comparator\` in \`biggestFirst\` and the anonymous \`Predicate\` in \`paidOrders\` with lambdas or method references;
- write \`customersToChase(long minCents)\` as one stream pipeline: the names of customers with an unpaid order of at least \`minCents\`, each name once, from A to Z;
- keep the behavior the same. The tests for \`biggestFirst\` and \`paidOrders\` already pass, so keep them green.

\`Order\` is a record, so its accessors are \`customer()\`, \`drink()\`, \`totalCents()\` and \`paid()\`.`,
  starter: bundle.starter,
  visibleTests: bundle.visibleTests,
  hiddenTests: bundle.hiddenTests,
  designChecks: bundle.designChecks,
  solution: bundle.solution,
  mainClass: bundle.meta.mainClass ?? 'dailygrind.reports.Main',
  hints: [
    'Start with `paidOrders`. The anonymous class only says `order.paid()`. Which method reference means "call paid() on each order"?',
    '`orders.stream().filter(Order::paid).toList()` replaces both the anonymous class and the `select` loop. For the sort, `Comparator.comparingLong(Order::totalCents).reversed()` means biggest total first.',
    'For `customersToChase`: `orders.stream().filter(order -> !order.paid()).filter(order -> order.totalCents() >= minCents).map(Order::customer).distinct().sorted().toList()`.',
  ],
  solutionNotes: `Each anonymous class wrapped one line of logic in five lines of ceremony. As a method reference or a lambda, only the logic is left: \`Order::paid\`, and \`Comparator.comparingLong(Order::totalCents).reversed()\`.

\`customersToChase\` reads top to bottom like the requirement: keep the unpaid orders, keep the big enough ones, take the names, drop duplicates, sort. \`sorted\` on a stream is stable, so \`biggestFirst\` still keeps equal totals in their original order. The design checks confirm that no anonymous class is left and that the pipeline uses \`Stream.filter\`.`,
  testLessons: {
    'dailygrind.reports.OrderReportsTest': 'lambdas-streams',
    'dailygrind.reports.OrderReportsHiddenTest': 'lambdas-streams',
    'dailygrind.reports.OrderReportsDesignTest': 'lambdas-streams',
  },
  diagram: {
    classes: [
      {
        id: 'reports',
        name: 'OrderReports',
        kind: 'class',
        x: 2,
        y: 2,
        fields: [{ visibility: '-', name: 'orders', type: 'List<Order>', isFinal: true }],
        methods: [
          { visibility: '+', name: 'biggestFirst', params: '', returns: 'List<Order>' },
          { visibility: '+', name: 'paidOrders', params: '', returns: 'List<Order>' },
          { visibility: '+', name: 'customersToChase', params: 'minCents: long', returns: 'List<String>' },
        ],
      },
      {
        id: 'order',
        name: 'Order',
        kind: 'record',
        x: 2,
        y: 26,
        fields: [
          { visibility: '-', name: 'customer', type: 'String', isFinal: true },
          { visibility: '-', name: 'drink', type: 'String', isFinal: true },
          { visibility: '-', name: 'totalCents', type: 'long', isFinal: true },
          { visibility: '-', name: 'paid', type: 'boolean', isFinal: true },
        ],
        methods: [],
      },
    ],
    relations: [{ id: 'orders', from: 'reports', to: 'order', kind: 'association', navigable: true, toMultiplicity: '*', label: 'orders' }],
  },
};

export default lambdasStreamsOrderFilterExercise;
