import type { Exercise } from '../types';
import { exerciseBundle } from '../java';

const bundle = exerciseBundle('memento-cart-history');

export const mementoCartHistoryExercise: Exercise = {
  id: 'memento-cart-history',
  kind: 'kata',
  title: 'Save and restore a cart, with a history limit',
  minutes: 15,
  openFirst: 'dailygrind/cart/Cart.java',
  lessonId: 'memento',
  brief: `Daily Grind's cart counts cups per drink and holds a tip. Customers want undo, but the history should keep only the most recent changes. Make the cart save itself, and give the history a limit:

- give \`Cart.Snapshot\` private final fields for the cups and the tip, set through its private constructor;
- make \`Cart.save()\` return a snapshot holding a **copy** of the cups, so later changes to the cart cannot reach it, and make \`Cart.restore(snapshot)\` put the cups and the tip back (reject a null snapshot);
- make \`CartHistory\` keep snapshots on a stack: \`save(cart)\` pushes \`cart.save()\` and drops the oldest snapshot once there are more than \`limit\`, \`undo(cart)\` restores the newest one and returns \`false\` when there is none, and \`size()\` says how many are kept.

\`CartHistory\` may call only \`save()\` and \`restore()\` on the cart; the design checks confirm that no class outside \`Cart\` can read a snapshot.`,
  starter: bundle.starter,
  visibleTests: bundle.visibleTests,
  hiddenTests: bundle.hiddenTests,
  designChecks: bundle.designChecks,
  solution: bundle.solution,
  mainClass: bundle.meta.mainClass ?? 'dailygrind.cart.Main',
  hints: [
    'Start with the snapshot. Give `Snapshot` two fields, `private final Map<String, Integer> cups` and `private final long tipCents`, and a private constructor that takes both. `Cart` can call that constructor and read those fields, because the class is nested inside it.',
    '`save()` must copy the map: `return new Snapshot(Map.copyOf(cups), tipCents);`. In `restore`, call `Objects.requireNonNull(snapshot, "snapshot")`, then `cups.clear()`, `cups.putAll(snapshot.cups)` and copy the tip, so restoring never shares the snapshot’s map with the cart.',
    'In `CartHistory`, keep a `Deque<Cart.Snapshot>` such as an `ArrayDeque`. `save` calls `push(cart.save())`, then `removeLast()` while the size is above the limit; `undo` returns `false` when the deque is empty, else calls `cart.restore(snapshots.pop())` and returns `true`; `size` returns the deque’s size.',
  ],
  solutionNotes: `The cart is the originator: \`save()\` copies its own state into a \`Snapshot\`, and \`restore()\` reads it back. \`Map.copyOf\` gives the snapshot an unmodifiable copy, so adding cups after a save cannot change it, and \`restore\` copies the entries into the cart's own \`TreeMap\` instead of adopting the snapshot's map, which is why the same snapshot can be restored twice.

\`CartHistory\` is the caretaker. It never reads a snapshot, which the design checks prove: \`Snapshot\` has only private members, and the history calls nothing on \`Cart\` but \`save()\` and \`restore()\`. A new cart field, say a pickup time, would change \`Cart\` and its snapshot and nothing else. The limit uses the deque from both ends: \`push\` adds the newest snapshot at the front, and \`removeLast\` drops the oldest from the back in constant time.`,
  testLessons: {
    'dailygrind.cart.CartHistoryTest': 'memento',
    'dailygrind.cart.CartHistoryHiddenTest': 'memento',
    'dailygrind.cart.MementoDesignTest': 'memento',
  },
  diagram: {
    classes: [
      {
        id: 'cart',
        name: 'Cart',
        kind: 'class',
        x: 2,
        y: 2,
        fields: [
          { visibility: '-', name: 'cups', type: 'Map<String, Integer>', isFinal: true },
          { visibility: '-', name: 'tipCents', type: 'long' },
        ],
        methods: [
          { visibility: '+', name: 'save', params: '', returns: 'Snapshot' },
          { visibility: '+', name: 'restore', params: 'snapshot: Snapshot', returns: '' },
        ],
      },
      {
        id: 'snapshot',
        name: 'Cart.Snapshot',
        kind: 'class',
        x: 52,
        y: 2,
        fields: [
          { visibility: '-', name: 'cups', type: 'Map<String, Integer>', isFinal: true },
          { visibility: '-', name: 'tipCents', type: 'long', isFinal: true },
        ],
        methods: [],
      },
      {
        id: 'history',
        name: 'CartHistory',
        kind: 'class',
        x: 52,
        y: 24,
        fields: [
          { visibility: '-', name: 'limit', type: 'int', isFinal: true },
          { visibility: '-', name: 'snapshots', type: 'Deque<Snapshot>', isFinal: true },
        ],
        methods: [
          { visibility: '+', name: 'save', params: 'cart: Cart', returns: '' },
          { visibility: '+', name: 'undo', params: 'cart: Cart', returns: 'boolean' },
          { visibility: '+', name: 'size', params: '', returns: 'int' },
        ],
      },
    ],
    relations: [
      { id: 'creates', from: 'cart', to: 'snapshot', kind: 'dependency', label: 'creates and reads' },
      { id: 'keeps', from: 'history', to: 'snapshot', kind: 'association', navigable: true, label: 'snapshots', toMultiplicity: '0..limit' },
      { id: 'asks', from: 'history', to: 'cart', kind: 'dependency', label: 'save() and restore()' },
    ],
  },
};

export default mementoCartHistoryExercise;
