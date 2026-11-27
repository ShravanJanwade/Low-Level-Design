import type { Exercise } from '../types';
import { exerciseBundle } from '../java';

const bundle = exerciseBundle('requirements-to-objects-ordering');

export const requirementsToObjectsOrderingExercise: Exercise = {
  id: 'requirements-to-objects-ordering',
  kind: 'kata',
  title: 'Pick the classes for pastry pre-orders',
  minutes: 15,
  openFirst: 'dailygrind/preorders/Main.java',
  lessonId: 'requirements-to-objects',
  brief: `Daily Grind is starting pastry pre-orders. Here are the requirements:

*A customer places a pre-order with their name and a pickup time. A pre-order holds one or more items; each item is a pastry and a quantity. Every pastry on the menu has a name and a price in cents. The shop marks a pre-order ready when it is packed, and collected when the customer picks it up. A pre-order shows its total.*

Underline the nouns and verbs, sort them, and create the model in \`dailygrind.preorders\`. You decide which nouns become classes, records, enums or plain fields. The tests talk to your code through these names:

- \`Pastry(String name, long priceCents)\`, rejecting a negative price;
- \`PreOrderItem(Pastry pastry, int quantity)\` with \`long subtotalCents()\`, rejecting a quantity below 1;
- \`PreOrder(String customerName, LocalTime pickupTime)\` with \`add(Pastry pastry, int quantity)\`, \`long totalCents()\`, \`markReady()\`, \`markCollected()\`, \`pickupTime()\` and \`status()\`;
- \`status()\` returns \`PreOrderStatus\`: \`WAITING\`, then \`READY\`, then \`COLLECTED\`. Collecting a pre-order that is not ready throws \`IllegalStateException\`.

Use **Add class**, **Add record** or **Add enum** in the file tree, then run the tests. The design checks tell you when a noun ended up as the wrong kind of thing.`,
  starter: bundle.starter,
  visibleTests: bundle.visibleTests,
  hiddenTests: bundle.hiddenTests,
  designChecks: bundle.designChecks,
  solution: bundle.solution,
  mainClass: bundle.meta.mainClass ?? 'dailygrind.preorders.Main',
  hints: [
    'Sort the nouns first. Name, price, quantity and pickup time are single values, so they are fields. Waiting, ready and collected are a fixed set. The customer and the shop are actors.',
    '`Pastry` and `PreOrderItem` never change once made, so make them records and validate in compact constructors. `PreOrderStatus` is an enum, and `PreOrder` is a class, because its status changes.',
    '`PreOrder` keeps a `List<PreOrderItem>` and a `PreOrderStatus status = PreOrderStatus.WAITING`. `add` creates a `PreOrderItem`; `totalCents` sums `subtotalCents()`; `markCollected` throws `IllegalStateException` unless the status is `READY`.',
  ],
  solutionNotes: `Four types survive the noun list. \`Pastry\` and \`PreOrderItem\` are values that never change, so they are records, each validating its input in a compact constructor. \`PreOrderStatus\` is a closed set, so it is an enum. \`PreOrder\` changes over time, so it is a class.

Everything else is an attribute or nothing at all: the customer is only a \`String\` name, the pickup time a \`LocalTime\`, the price and quantity are numbers, and the total is a method. The shop is the system itself. The design checks confirm each of those choices, so a \`Price\` or \`Customer\` class would fail them.`,
  testLessons: {
    'dailygrind.preorders.PreOrderTest': 'requirements-to-objects',
    'dailygrind.preorders.PreOrderHiddenTest': 'requirements-to-objects',
    'dailygrind.preorders.PreOrderDesignTest': 'requirements-to-objects',
  },
};

export default requirementsToObjectsOrderingExercise;
