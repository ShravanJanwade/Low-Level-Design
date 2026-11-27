import type { Exercise } from '../types';
import { exerciseBundle } from '../java';

const bundle = exerciseBundle('facade-checkout');

export const facadeCheckoutExercise: Exercise = {
  id: 'facade-checkout',
  kind: 'refactor',
  title: 'Put a CheckoutFacade in front of the kiosk',
  minutes: 15,
  openFirst: 'dailygrind/checkout/Kiosk.java',
  lessonId: 'facade',
  brief: `Daily Grind's self-service \`Kiosk\` runs every checkout step itself: it reserves the item in \`Inventory\`, charges the card through \`PaymentGateway\`, and messages the customer through \`Notifier\`. It also has a bug: when a card is declined, the reserved item never goes back on the shelf. Move the steps behind a facade:

- fill in \`CheckoutFacade\`: keep the three parts in final fields, and make \`placeOrder\` reserve the item, charge the card, send \`your <item> is being made\` and return a \`Receipt\`;
- a sold-out item throws \`OutOfStockException\` before any charge; a declined card puts the item back and rethrows \`PaymentDeclinedException\`, with no message sent;
- change \`Kiosk\` to take a \`CheckoutFacade\` in its constructor and order through it, keeping its replies the same, then update \`Main\`.

Don't edit \`Inventory\`, \`PaymentGateway\`, \`Notifier\`, \`Receipt\` or the two exceptions; a check compares them with the originals.`,
  starter: bundle.starter,
  visibleTests: bundle.visibleTests,
  hiddenTests: bundle.hiddenTests,
  designChecks: bundle.designChecks,
  solution: bundle.solution,
  unchangedFiles: bundle.meta.unchangedFiles,
  mainClass: bundle.meta.mainClass ?? 'dailygrind.checkout.Main',
  hints: [
    'Start with the constructor: three `private final` fields, each set with `Objects.requireNonNull(..., "name")`. Then copy the steps from `Kiosk.order` into `placeOrder`: reserve, charge, notify, return `new Receipt(paymentId, item, priceCents)`.',
    '`inventory.reserve(item)` already throws `OutOfStockException` when the item is sold out, so call it first and let it fly. Wrap only `payments.charge(...)` in a `try`, and in `catch (PaymentDeclinedException e)` call `inventory.release(item)` and then `throw e;`.',
    'In `Kiosk`, replace the three fields with one `CheckoutFacade checkout`. `order` becomes a `try` around `checkout.placeOrder(...)` that returns `"Paid " + receipt.paymentId()`, with one `catch` per exception returning the old messages. In `Main`, build the facade from the three parts and pass it to the kiosk.',
  ],
  solutionNotes: `\`CheckoutFacade.placeOrder\` is now the one place that knows the steps and their order: reserve, charge, notify. It handles the failure between two parts, putting the item back when the card is declined, which is exactly the kind of coordination a facade is for. The rules themselves stay where they were: \`Inventory\` still decides what is sold out, and \`PaymentGateway\` still decides what is declined.

\`Kiosk\` shrank to one field and a translation from exceptions to friendly replies, and the design checks confirm it no longer depends on the three parts. A mobile app or a phone-order screen can now reuse the same facade, so a new step, such as a loyalty stamp after payment, is one edit in \`CheckoutFacade\` instead of one per screen.`,
  testLessons: {
    'dailygrind.checkout.CheckoutFacadeTest': 'facade',
    'dailygrind.checkout.CheckoutFacadeHiddenTest': 'facade',
    'dailygrind.checkout.CheckoutDesignTest': 'facade',
  },
  diagram: {
    classes: [
      { id: 'kiosk', name: 'Kiosk', kind: 'class', x: 2, y: 14, fields: [], methods: [] },
      {
        id: 'facade',
        name: 'CheckoutFacade',
        kind: 'class',
        x: 24,
        y: 12,
        fields: [],
        methods: [{ visibility: '+', name: 'placeOrder', params: 'customer, item, priceCents, card', returns: 'Receipt' }],
      },
      { id: 'inventory', name: 'Inventory', kind: 'class', x: 84, y: 2, fields: [], methods: [] },
      { id: 'payments', name: 'PaymentGateway', kind: 'class', x: 84, y: 14, fields: [], methods: [] },
      { id: 'notifier', name: 'Notifier', kind: 'class', x: 84, y: 26, fields: [], methods: [] },
    ],
    relations: [
      { id: 'r-kiosk', from: 'kiosk', to: 'facade', kind: 'association', navigable: true, label: 'checkout' },
      { id: 'r-inventory', from: 'facade', to: 'inventory', kind: 'association', navigable: true },
      { id: 'r-payments', from: 'facade', to: 'payments', kind: 'association', navigable: true },
      { id: 'r-notifier', from: 'facade', to: 'notifier', kind: 'association', navigable: true },
    ],
  },
};

export default facadeCheckoutExercise;
