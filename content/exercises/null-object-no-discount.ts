import type { Exercise } from '../types';
import { exerciseBundle } from '../java';

const bundle = exerciseBundle('null-object-no-discount');

export const nullObjectNoDiscountExercise: Exercise = {
  id: 'null-object-no-discount',
  kind: 'refactor',
  title: 'Replace null discounts with NoDiscount',
  minutes: 15,
  openFirst: 'dailygrind/discounts/OrderDesk.java',
  lessonId: 'null-object-optional',
  brief: `Daily Grind's \`OrderDesk\` looks up each promo code, and when the café does not know the code it attaches \`null\` as the order's discount, with \`orElse(null)\`. So \`Checkout\` and \`Receipt\` both start with a null check. Every test passes today. Refactor so no order ever holds null:

- create \`NoDiscount\` in \`dailygrind.discounts\`, a final class with a public no-argument constructor that implements \`Discount\`: it saves 0 cents, and its label is \`none\`;
- make \`OrderDesk.place\` attach a \`NoDiscount\` when the code is unknown, instead of \`orElse(null)\`;
- make \`Order\` reject a null discount with \`Objects.requireNonNull\`;
- delete the null checks from \`Checkout\` and \`Receipt\`, so each simply asks the order's discount.

Keep the receipt text the same: an order without a discount still prints \`Discount: none\`.`,
  starter: bundle.starter,
  visibleTests: bundle.visibleTests,
  hiddenTests: bundle.hiddenTests,
  designChecks: bundle.designChecks,
  solution: bundle.solution,
  mainClass: bundle.meta.mainClass ?? 'dailygrind.discounts.Main',
  hints: [
    'Create `NoDiscount.java` with `public final class NoDiscount implements Discount`. `savingsCents` returns `0`, and `label` returns `"none"`, so `"Discount: " + label()` prints the same line the null check printed.',
    'In `OrderDesk.place`, replace `orElse(null)` with `orElseGet(NoDiscount::new)`. In `Order`’s compact constructor, add `Objects.requireNonNull(discount, "discount");` and import `java.util.Objects`.',
    'Now every order has a discount, so the null checks are dead code. `Checkout.totalCents` becomes one line, `order.subtotalCents() - order.discount().savingsCents(order.subtotalCents())`, and `Receipt.discountLine` becomes `"Discount: " + order.discount().label()`.',
  ],
  solutionNotes: `The decision about orders without a promotion now lives in one class: \`NoDiscount\` takes nothing off and calls itself none. \`Checkout\` and \`Receipt\` lost their null checks and treat every discount the same, which the design check confirms by making sure neither one even mentions \`NoDiscount\`; checking for it by type would just be the null check under another name.

The lookup itself was already right. \`PromoCodes.find\` returns \`Optional<Discount>\`, which tells the caller a code may be unknown, and the bug was \`orElse(null)\`, which threw that reminder away. \`orElseGet(NoDiscount::new)\` converts the empty case once, at the edge, and \`Order\` now fails fast if anyone tries to sneak a null back in. \`orElseGet\` rather than \`orElse\` builds a \`NoDiscount\` only when one is needed.`,
  testLessons: {
    'dailygrind.discounts.NoDiscountTest': 'null-object-optional',
    'dailygrind.discounts.NoDiscountHiddenTest': 'null-object-optional',
    'dailygrind.discounts.NullObjectDesignTest': 'null-object-optional',
  },
  diagram: {
    classes: [
      {
        id: 'discount',
        name: 'Discount',
        kind: 'interface',
        x: 30,
        y: 2,
        fields: [],
        methods: [
          { visibility: '+', name: 'savingsCents', params: 'long', returns: 'long', isAbstract: true },
          { visibility: '+', name: 'label', params: '', returns: 'String', isAbstract: true },
        ],
      },
      { id: 'percent', name: 'PercentOff', kind: 'record', x: 16, y: 22, fields: [], methods: [] },
      { id: 'none', name: 'NoDiscount', kind: 'class', x: 42, y: 22, fields: [], methods: [] },
      { id: 'order', name: 'Order', kind: 'record', x: 70, y: 2, fields: [{ visibility: '-', name: 'discount', type: 'Discount', isFinal: true }], methods: [] },
      { id: 'desk', name: 'OrderDesk', kind: 'class', x: 70, y: 22, fields: [], methods: [{ visibility: '+', name: 'place', params: 'long, String', returns: 'Order' }] },
    ],
    relations: [
      { id: 'r-percent', from: 'percent', to: 'discount', kind: 'realization' },
      { id: 'r-none', from: 'none', to: 'discount', kind: 'realization' },
      { id: 'holds', from: 'order', to: 'discount', kind: 'association', navigable: true, label: 'discount', toMultiplicity: '1' },
      { id: 'builds', from: 'desk', to: 'order', kind: 'dependency', label: 'builds' },
    ],
  },
};

export default nullObjectNoDiscountExercise;
