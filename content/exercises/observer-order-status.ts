import type { Exercise } from '../types';
import { exerciseBundle } from '../java';

const bundle = exerciseBundle('observer-order-status');

export const observerOrderStatusExercise: Exercise = {
  id: 'observer-order-status',
  kind: 'kata',
  title: 'Notify the kitchen and the customer when an order changes',
  minutes: 15,
  openFirst: 'dailygrind/orders/Order.java',
  lessonId: 'observer',
  brief: `A Daily Grind order moves through \`PLACED\`, \`PAID\`, \`BREWING\`, \`READY\` and \`COLLECTED\`, one step at a time, but nobody hears about it. Make \`Order\` a subject and write two listeners, all in \`dailygrind.orders\`:

- in \`Order\`, keep the listeners in a collection of \`OrderListener\`. \`subscribe\` adds one (rejecting \`null\`, and ignoring a listener that is already subscribed), and \`unsubscribe\` removes one;
- after \`advanceTo\` changes the status, call \`statusChanged(order, from, to)\` on every listener, in the order they subscribed. An illegal move still throws and notifies nobody, and a listener may unsubscribe while it is being notified;
- \`KitchenScreen\` adds \`#42 Latte\` to its queue when an order becomes \`PAID\`, and removes it when the order becomes \`READY\`;
- \`CustomerApp\` adds \`Your Latte is being made\` when an order starts \`BREWING\`, and \`Order 42 is ready at the counter\` when it is \`READY\`. Other statuses add nothing.

Leave \`OrderListener\` and \`OrderStatus\` unchanged. \`Order\` must not mention either screen.`,
  starter: bundle.starter,
  visibleTests: bundle.visibleTests,
  hiddenTests: bundle.hiddenTests,
  designChecks: bundle.designChecks,
  solution: bundle.solution,
  unchangedFiles: bundle.meta.unchangedFiles,
  mainClass: bundle.meta.mainClass ?? 'dailygrind.orders.Main',
  hints: [
    'Give `Order` a field such as `private final Set<OrderListener> listeners = new LinkedHashSet<>();`. A `LinkedHashSet` keeps the subscription order and ignores a listener added twice, so `subscribe` and `unsubscribe` become one line each.',
    'In `advanceTo`, remember the old status in a local variable before you assign the new one. Then loop over `List.copyOf(listeners)`, not the set itself, so a listener that unsubscribes during the loop cannot break it.',
    'Each listener checks `to`. `KitchenScreen` builds the line `"#" + order.number() + " " + order.drink()` and adds it for `PAID` or removes it for `READY`; `CustomerApp` adds its message for `BREWING` and for `READY` and ignores everything else.',
  ],
  solutionNotes: `\`Order\` is the subject: it keeps a \`LinkedHashSet<OrderListener>\`, so listeners hear about changes in the order they subscribed and a duplicate subscription is ignored. It changes its status first and notifies afterwards, so a listener that reads \`order.status()\` sees the new value, and an illegal move throws before anyone is told. Looping over \`List.copyOf(listeners)\` lets a listener unsubscribe in the middle of a notification without a \`ConcurrentModificationException\`.

Each listener decides for itself what a change means. The kitchen cares about paid and ready orders, the customer cares about brewing and ready, and \`Order\` knows neither of them: a third screen, such as a loyalty stamp counter, is a new class plus one \`subscribe\` call. The listener gets both pushed facts (\`from\` and \`to\`) and the order itself to pull from, which is why the kitchen can read the drink's name.`,
  testLessons: {
    'dailygrind.orders.OrderNotificationsTest': 'observer',
    'dailygrind.orders.OrderNotificationsHiddenTest': 'observer',
    'dailygrind.orders.ObserverDesignTest': 'observer',
  },
};

export default observerOrderStatusExercise;
