import type { Exercise } from '../types';
import { exerciseBundle } from '../java';

const bundle = exerciseBundle('adapter-legacy-payment');

export const adapterLegacyPaymentExercise: Exercise = {
  id: 'adapter-legacy-payment',
  kind: 'kata',
  title: 'Adapt a LegacyPaymentGateway to PaymentProcessor',
  minutes: 15,
  openFirst: 'dailygrind/checkout/LegacyGatewayAdapter.java',
  lessonId: 'adapter',
  brief: `Daily Grind's \`Checkout\` takes card payments through the \`PaymentProcessor\` interface: \`charge(cardToken, amountCents)\` returns a \`PaymentReceipt\` or throws \`PaymentDeclinedException\`. The old provider's client, \`LegacyPaymentGateway\`, does the same job in its own way: \`submit(currency, dollars, cardToken)\` takes the amount as text such as \`"4.50"\` and returns a number code, and \`lastReference()\` gives the reference of the last approved payment.

Finish \`LegacyGatewayAdapter\` so that \`Checkout\` can use the gateway:

- keep the gateway in a private final field;
- reject a zero or negative amount with \`IllegalArgumentException\`, before calling the gateway;
- send the currency \`"USD"\`, the amount in dollars with exactly two decimals (450 cents is \`"4.50"\`, 5 cents is \`"0.05"\`), and the card token;
- turn \`APPROVED\` into a \`PaymentReceipt\` with the gateway's reference and the amount in cents;
- turn \`DECLINED\` and \`CARD_EXPIRED\` into \`PaymentDeclinedException\`, with a reason that says which;
- turn any other code into \`IllegalStateException\`, so a provider error is never taken for an approval.

Do not edit \`Checkout\`, \`PaymentProcessor\` or \`LegacyPaymentGateway\`: making them fit without changing either side is the point.`,
  starter: bundle.starter,
  visibleTests: bundle.visibleTests,
  hiddenTests: bundle.hiddenTests,
  designChecks: bundle.designChecks,
  solution: bundle.solution,
  mainClass: bundle.meta.mainClass ?? 'dailygrind.checkout.Main',
  unchangedFiles: bundle.meta.unchangedFiles,
  hints: [
    'Add `private final LegacyPaymentGateway gateway;` and set it in the constructor with `Objects.requireNonNull`. In `charge`, check the amount first, then call `gateway.submit(...)` with the arguments in the gateway\'s order: currency, dollars, card token.',
    'Cents to dollars without rounding trouble: `BigDecimal.valueOf(amountCents, 2).toPlainString()` turns 450 into "4.50" and 5 into "0.05", whatever the locale.',
    'Translate the result code with a `switch` on `int result`: `case LegacyPaymentGateway.APPROVED -> new PaymentReceipt(gateway.lastReference(), amountCents);`, a `throw new PaymentDeclinedException(...)` for the two refusal codes, and `default -> throw new IllegalStateException(...)`.',
  ],
  solutionNotes: `\`LegacyGatewayAdapter\` implements the interface \`Checkout\` already knows and keeps the old gateway in a private final field, so neither side changes: \`Checkout\` never learns that the gateway exists, and the gateway never learns about receipts. Every difference between the two is translated in one place, on the way in and on the way out.

On the way in, the adapter checks the amount, turns cents into dollar text with \`BigDecimal.valueOf(cents, 2)\`, and passes the arguments in the gateway's order. On the way out, a \`switch\` turns each number code into our own result: a receipt, a \`PaymentDeclinedException\` with a clear reason, or an \`IllegalStateException\` for anything unexpected, so a provider error can never be mistaken for an approval. Swapping providers later means writing one more adapter, not editing \`Checkout\`.`,
  testLessons: {
    'dailygrind.checkout.LegacyGatewayAdapterTest': 'adapter',
    'dailygrind.checkout.LegacyGatewayAdapterHiddenTest': 'adapter',
    'dailygrind.checkout.AdapterDesignTest': 'adapter',
  },
  diagram: {
    classes: [
      {
        id: 'checkout',
        name: 'Checkout',
        kind: 'class',
        x: 2,
        y: 2,
        fields: [{ visibility: '-', name: 'processor', type: 'PaymentProcessor', isFinal: true }],
        methods: [{ visibility: '+', name: 'pay', params: 'String, long', returns: 'String' }],
      },
      {
        id: 'target',
        name: 'PaymentProcessor',
        kind: 'interface',
        x: 44,
        y: 2,
        fields: [],
        methods: [{ visibility: '+', name: 'charge', params: 'String, long', returns: 'PaymentReceipt', isAbstract: true }],
      },
      {
        id: 'adapter',
        name: 'LegacyGatewayAdapter',
        kind: 'class',
        x: 2,
        y: 24,
        fields: [{ visibility: '-', name: 'gateway', type: 'LegacyPaymentGateway', isFinal: true }],
        methods: [{ visibility: '+', name: 'charge', params: 'String, long', returns: 'PaymentReceipt' }],
      },
      {
        id: 'gateway',
        name: 'LegacyPaymentGateway',
        kind: 'class',
        x: 44,
        y: 24,
        fields: [],
        methods: [
          { visibility: '+', name: 'submit', params: 'String, String, String', returns: 'int' },
          { visibility: '+', name: 'lastReference', params: '', returns: 'String' },
        ],
      },
    ],
    relations: [
      { id: 'r-processor', from: 'checkout', to: 'target', kind: 'association', navigable: true, label: 'processor', toMultiplicity: '1' },
      { id: 'r-implements', from: 'adapter', to: 'target', kind: 'realization' },
      { id: 'r-gateway', from: 'adapter', to: 'gateway', kind: 'association', navigable: true, label: 'gateway', toMultiplicity: '1' },
    ],
  },
};

export default adapterLegacyPaymentExercise;
