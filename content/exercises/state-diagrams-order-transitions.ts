import type { Exercise } from '../types';
import { exerciseBundle } from '../java';

const bundle = exerciseBundle('state-diagrams-order-transitions');

export const stateDiagramsOrderTransitionsExercise: Exercise = {
  id: 'state-diagrams-order-transitions',
  kind: 'kata',
  title: 'Implement Order transitions from a state diagram',
  minutes: 15,
  openFirst: 'dailygrind/orders/Order.java',
  lessonId: 'state-diagrams',
  brief: `Daily Grind's \`Order\` knows its states, but none of its events work yet. Implement the four event methods so the order follows its state diagram (fire events at it in the lesson's Try it section first):

- \`pay(cents)\`: PLACED to PAID, only if \`cents\` covers the price; record the payment in \`paidCents\`.
- \`brew()\`: PAID to READY, only if the pantry has beans; use one portion of beans, then call the customer's name on the pickup screen.
- \`collect()\`: READY to COLLECTED.
- \`cancel()\`: PLACED to CANCELLED.

Any other event is rejected with an \`IllegalStateException\` whose message names the event and the current state, such as \`Cannot brew an order that is PLACED\`. A payment that doesn't cover the price throws \`IllegalArgumentException\`, and brewing with an empty pantry throws \`IllegalStateException\`.

A rejected event changes nothing: no new state, no payment recorded, no beans used, no name called. Keep the state in the one \`status\` field.`,
  starter: bundle.starter,
  visibleTests: bundle.visibleTests,
  hiddenTests: bundle.hiddenTests,
  designChecks: bundle.designChecks,
  solution: bundle.solution,
  mainClass: bundle.meta.mainClass ?? 'dailygrind.orders.Main',
  hints: [
    'Write one private helper, `requireStatus(Status expected, String event)`, that throws `IllegalStateException` when `status` is not `expected`. Start every event method by calling it.',
    'Then check the guard: in `pay`, compare `cents` with `priceCents`; in `brew`, ask `pantry.hasBeans()`. Throw before you change anything.',
    'Run the action, then move: `paidCents = cents; status = Status.PAID;` in `pay`, and `pantry.useBeans(); screen.call(customer); status = Status.READY;` in `brew`.',
  ],
  solutionNotes: `Each event method reads like its arrow on the diagram: check the state, check the guard, run the action, move. Because both checks come first and throw, a rejected event can never leave the order half-changed, which is what the hidden tests probe with an empty pantry and a short payment.

The design checks confirm that the order's state lives in one \`Status\` field, with no boolean flags and no public setters, so the event methods are the only way in. COLLECTED and CANCELLED are the diagram's end states: no method accepts them, so every event fired at a finished order throws. Lesson 7.4 turns the same diagram into the State pattern.`,
  testLessons: {
    'dailygrind.orders.OrderTest': 'state-diagrams',
    'dailygrind.orders.OrderHiddenTest': 'state-diagrams',
    'dailygrind.orders.OrderDesignTest': 'state-diagrams',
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
          { visibility: '-', name: 'customer', type: 'String', isFinal: true },
          { visibility: '-', name: 'priceCents', type: 'long', isFinal: true },
          { visibility: '-', name: 'status', type: 'Status' },
          { visibility: '-', name: 'paidCents', type: 'long' },
        ],
        methods: [
          { visibility: '+', name: 'pay', params: 'cents: long', returns: 'void' },
          { visibility: '+', name: 'brew', params: '', returns: 'void' },
          { visibility: '+', name: 'collect', params: '', returns: 'void' },
          { visibility: '+', name: 'cancel', params: '', returns: 'void' },
          { visibility: '+', name: 'status', params: '', returns: 'Status' },
        ],
      },
      { id: 'status', name: 'Order.Status', kind: 'enum', x: 40, y: 2, fields: [], methods: [], constants: ['PLACED', 'PAID', 'READY', 'COLLECTED', 'CANCELLED'] },
      {
        id: 'pantry',
        name: 'Pantry',
        kind: 'class',
        x: 40,
        y: 22,
        fields: [],
        methods: [
          { visibility: '+', name: 'hasBeans', params: '', returns: 'boolean' },
          { visibility: '+', name: 'useBeans', params: '', returns: 'void' },
        ],
      },
      {
        id: 'screen',
        name: 'PickupScreen',
        kind: 'class',
        x: 2,
        y: 38,
        fields: [],
        methods: [{ visibility: '+', name: 'call', params: 'customer: String', returns: 'void' }],
      },
    ],
    relations: [
      { id: 'r-status', from: 'order', to: 'status', kind: 'association', navigable: true, label: 'status', toMultiplicity: '1' },
      { id: 'r-pantry', from: 'order', to: 'pantry', kind: 'association', navigable: true, label: 'pantry', toMultiplicity: '1' },
      { id: 'r-screen', from: 'order', to: 'screen', kind: 'association', navigable: true, label: 'screen', toMultiplicity: '1' },
    ],
  },
};

export default stateDiagramsOrderTransitionsExercise;
