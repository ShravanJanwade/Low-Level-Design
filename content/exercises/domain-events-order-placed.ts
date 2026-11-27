import type { Exercise } from '../types';
import { exerciseBundle } from '../java';

const bundle = exerciseBundle('domain-events-order-placed');

export const domainEventsOrderPlacedExercise: Exercise = {
  id: 'domain-events-order-placed',
  kind: 'refactor',
  title: 'Publish OrderPlaced and handle it in two listeners',
  minutes: 15,
  openFirst: 'dailygrind/orders/OrderService.java',
  lessonId: 'domain-events',
  brief: `Daily Grind's \`OrderService\` takes orders at the till. After each order it calls \`KitchenQueue\` to queue the drink and \`LoyaltyStamps\` to stamp the customer's card, so every new reaction to an order would edit it. Press Run: the kitchen and the stamps work, but nothing is ever heard on the café's bus.

Turn the direct calls into an event:

- \`placeOrder\` checks its arguments, numbers the order, and publishes one \`OrderPlaced\` with the order's number, customer and drink on the bus; it no longer calls the listeners;
- \`KitchenQueue\` and \`LoyaltyStamps\` each get a handler, \`onOrderPlaced(OrderPlaced event)\`, that does what \`add\` and \`addStamp\` did;
- \`Cafe.open()\`, the composition root, subscribes both handlers and gives \`OrderService\` the bus instead of the listeners.

\`OrderPlaced\`, \`DomainEvent\` and \`EventBus\` are written for you; leave them as they are. A design check makes sure \`OrderService\` depends on neither listener.`,
  starter: bundle.starter,
  visibleTests: bundle.visibleTests,
  hiddenTests: bundle.hiddenTests,
  designChecks: bundle.designChecks,
  solution: bundle.solution,
  mainClass: bundle.meta.mainClass ?? 'dailygrind.orders.Main',
  unchangedFiles: bundle.meta.unchangedFiles,
  hints: [
    'Start in `OrderService`: replace the two listener fields with one `EventBus events` field and a constructor that takes only the bus. In `placeOrder`, after the checks and the new number, call `events.publish(new OrderPlaced(number, customer, drink))`.',
    'Turn `KitchenQueue.add` into `onOrderPlaced(OrderPlaced event)` and build the ticket from `event.number()` and `event.drink()`. Do the same in `LoyaltyStamps`, stamping `event.customer()`.',
    'In `Cafe.open()`, subscribe the handlers and then build the service: `events.subscribe(OrderPlaced.class, kitchen::onOrderPlaced);`, the same for `loyalty`, then `new OrderService(events)`.',
  ],
  solutionNotes: `\`OrderService\` now has one collaborator, the bus. It still checks its arguments and numbers the order, because those are its own rules, and only then publishes \`OrderPlaced\`, so a rejected order announces nothing. The kitchen and the loyalty stamps each handle the event, and neither knows who published it.

The wiring moved to \`Cafe.open()\`, the composition root. A third reaction, such as a sales report, is now a new class and one more \`subscribe\` line there, while \`OrderService.java\` stays as it is. The cost is the one the lesson names: to see everything an order sets off, you read the subscriptions in \`Cafe\` instead of one method.`,
  testLessons: {
    'dailygrind.orders.OrderEventsTest': 'domain-events',
    'dailygrind.orders.OrderEventsHiddenTest': 'domain-events',
    'dailygrind.orders.EventDesignTest': 'domain-events',
  },
  diagram: {
    classes: [
      {
        id: 'service',
        name: 'OrderService',
        kind: 'class',
        x: 2,
        y: 2,
        fields: [{ visibility: '-', name: 'events', type: 'EventBus', isFinal: true }],
        methods: [{ visibility: '+', name: 'placeOrder', params: 'customer, drink', returns: 'String' }],
      },
      {
        id: 'bus',
        name: 'EventBus',
        kind: 'class',
        x: 50,
        y: 2,
        fields: [],
        methods: [
          { visibility: '+', name: 'subscribe', params: 'type, handler', returns: 'void' },
          { visibility: '+', name: 'publish', params: 'event: DomainEvent', returns: 'void' },
        ],
      },
      {
        id: 'placed',
        name: 'OrderPlaced',
        kind: 'record',
        x: 22,
        y: 20,
        fields: [
          { visibility: '+', name: 'number', type: 'String' },
          { visibility: '+', name: 'customer', type: 'String' },
          { visibility: '+', name: 'drink', type: 'String' },
        ],
        methods: [],
      },
      {
        id: 'kitchen',
        name: 'KitchenQueue',
        kind: 'class',
        x: 2,
        y: 40,
        fields: [],
        methods: [{ visibility: '+', name: 'onOrderPlaced', params: 'e: OrderPlaced', returns: 'void' }],
      },
      {
        id: 'loyalty',
        name: 'LoyaltyStamps',
        kind: 'class',
        x: 48,
        y: 40,
        fields: [],
        methods: [{ visibility: '+', name: 'onOrderPlaced', params: 'e: OrderPlaced', returns: 'void' }],
      },
    ],
    relations: [
      { id: 'r-events', from: 'service', to: 'bus', kind: 'association', navigable: true, label: 'events', toMultiplicity: '1' },
      { id: 'r-publishes', from: 'service', to: 'placed', kind: 'dependency', label: 'publishes' },
      { id: 'r-kitchen', from: 'kitchen', to: 'placed', kind: 'dependency', label: 'handles' },
      { id: 'r-loyalty', from: 'loyalty', to: 'placed', kind: 'dependency', label: 'handles' },
    ],
  },
};

export default domainEventsOrderPlacedExercise;
