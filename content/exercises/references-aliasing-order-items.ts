import type { Exercise } from '../types';
import { exerciseBundle } from '../java';

const bundle = exerciseBundle('references-aliasing-order-items');

export const referencesAliasingOrderItemsExercise: Exercise = {
  id: 'references-aliasing-order-items',
  kind: 'bugHunt',
  title: 'Stop outside code from changing an order',
  minutes: 15,
  openFirst: 'dailygrind/orders/Order.java',
  lessonId: 'references-aliasing',
  brief: `Daily Grind's end-of-day report reuses the list it gets from \`Order.getItems()\` as scratch space, and Ana's receipt comes out empty. Run the program to see it happen.

Find the aliasing bug and fix \`Order\` so that:

- changing the list that \`getItems()\` returns never changes the order (returning a copy or an unmodifiable list are both fine);
- changing the list you passed to the constructor never changes the order either;
- \`addItem\` stays the only way to add an item, and an order built from \`List.of(...)\` can still take more items;
- a \`null\` item list is rejected with a \`NullPointerException\`.

Keep both fields private and final.`,
  starter: bundle.starter,
  visibleTests: bundle.visibleTests,
  hiddenTests: bundle.hiddenTests,
  designChecks: bundle.designChecks,
  solution: bundle.solution,
  mainClass: bundle.meta.mainClass ?? 'dailygrind.orders.Main',
  hints: [
    "Count the remotes. After `new Order(\"Ana\", basket)` and one call to `getItems()`, how many references point at the order's list, and who holds each one?",
    '`getItems()` returns the field itself, so every caller gets the order\'s own list. Return `List.copyOf(items)` instead: a new list that cannot be changed.',
    'The constructor has the same problem in the other direction. Store `new ArrayList<>(Objects.requireNonNull(items, "items"))`, a copy the order owns, and import `java.util.ArrayList`.',
  ],
  solutionNotes: `The starter shared one list three ways: the caller kept the list it passed in, the order stored that same list, and \`getItems()\` handed it to anyone who asked. Any of them could change the order without going through \`addItem\`.

The fix closes both doors. The constructor copies into a new \`ArrayList\` that only the order can reach, which also lets callers pass an unmodifiable \`List.of(...)\`. \`getItems()\` returns \`List.copyOf(items)\`, a snapshot that throws if anyone tries to change it. \`Collections.unmodifiableList(items)\` would pass the tests too: it is a cheaper read-only view that also shows items added later.`,
  testLessons: {
    'dailygrind.orders.OrderTest': 'references-aliasing',
    'dailygrind.orders.OrderHiddenTest': 'references-aliasing',
    'dailygrind.orders.OrderDesignTest': 'references-aliasing',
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
          { visibility: '-', name: 'items', type: 'List<String>', isFinal: true },
        ],
        methods: [
          { visibility: '+', name: 'Order', params: 'customer: String, items: List<String>', returns: '' },
          { visibility: '+', name: 'getItems', params: '', returns: 'List<String>' },
          { visibility: '+', name: 'addItem', params: 'item: String', returns: 'void' },
          { visibility: '+', name: 'itemCount', params: '', returns: 'int' },
        ],
      },
      {
        id: 'list',
        name: 'List<String>',
        kind: 'interface',
        x: 2,
        y: 30,
        fields: [],
        methods: [
          { visibility: '+', name: 'add', params: 'item: String', returns: 'boolean', isAbstract: true },
          { visibility: '+', name: 'size', params: '', returns: 'int', isAbstract: true },
        ],
      },
    ],
    relations: [{ id: 'owns', from: 'order', to: 'list', kind: 'composition', label: 'items', fromMultiplicity: '1', toMultiplicity: '1', fromSide: 'bottom', toSide: 'top' }],
  },
};

export default referencesAliasingOrderItemsExercise;
