import type { Exercise } from '../types';
import { exerciseBundle } from '../java';
import { placeOrderExerciseDiagram } from '../lessons/sequence-diagrams';

const bundle = exerciseBundle('sequence-diagrams-place-order');

export const sequenceDiagramsPlaceOrderExercise: Exercise = {
  id: 'sequence-diagrams-place-order',
  kind: 'kata',
  title: 'Implement place order from its sequence diagram',
  minutes: 12,
  openFirst: 'dailygrind/ordering/OrderService.java',
  lessonId: 'sequence-diagrams',
  brief: `The team agreed on this sequence diagram for place order, numbered message by message:

1. \`inventory.reserve(drink)\`. If it returns false, stop and return \`OUT_OF_STOCK\`; no other message is sent.
2. \`payments.charge(customer, cents)\`. If it returns false, send \`inventory.release(drink)\` so the portion goes back, and return \`PAYMENT_DECLINED\`.
3. \`kitchen.queue(drink, customer)\`.
4. \`notifier.orderPlaced(customer, drink)\`, an asynchronous message: send it and move on.
5. Return \`PLACED\`.

Implement \`OrderService.placeOrder\` so it sends exactly these messages, in this order, and no others. The tests replace every collaborator with a recording fake that logs each call, then compare the log with the diagram.`,
  starter: bundle.starter,
  visibleTests: bundle.visibleTests,
  hiddenTests: bundle.hiddenTests,
  designChecks: bundle.designChecks,
  solution: bundle.solution,
  mainClass: bundle.meta.mainClass ?? 'dailygrind.ordering.Main',
  hints: [
    'Each numbered message is one line of `placeOrder`, read top to bottom. The two "if it returns false" branches are early returns.',
    'Start with `if (!inventory.reserve(drink)) { return OrderResult.OUT_OF_STOCK; }`. The declined-card branch looks the same, but sends `inventory.release(drink)` before returning.',
    'After both checks: `kitchen.queue(drink, customer);`, then `notifier.orderPlaced(customer, drink);`, then `return OrderResult.PLACED;`. Watch the argument order: queue takes the drink first, orderPlaced takes the customer first.',
  ],
  solutionNotes: `\`placeOrder\` is the sequence diagram written as code: each message is one line, and each alternative path is an early return. Reserving before charging means a sold-out drink never touches the card, and releasing on a declined card keeps the two steps consistent, so the portion is there for the next customer.

The notifier call is the asynchronous message. \`OrderService\` sends it and returns at once; making it truly asynchronous is the notifier's job, for example by handing the text to an executor. Because every collaborator is an interface, the tests can pass one recording fake for all four and check the exact order of the calls, which is how a sequence diagram becomes a test.`,
  testLessons: {
    'dailygrind.ordering.OrderServiceTest': 'sequence-diagrams',
    'dailygrind.ordering.OrderServiceHiddenTest': 'sequence-diagrams',
    'dailygrind.ordering.OrderServiceDesignTest': 'sequence-diagrams',
  },
  diagram: placeOrderExerciseDiagram,
};

export default sequenceDiagramsPlaceOrderExercise;
