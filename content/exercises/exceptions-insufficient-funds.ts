import type { Exercise } from '../types';
import { exerciseBundle } from '../java';

const bundle = exerciseBundle('exceptions-insufficient-funds');

export const exceptionsInsufficientFundsExercise: Exercise = {
  id: 'exceptions-insufficient-funds',
  kind: 'kata',
  title: 'Add InsufficientFundsException and catch it in the till',
  minutes: 15,
  openFirst: 'dailygrind/payments/InsufficientFundsException.java',
  lessonId: 'exceptions',
  brief: `Daily Grind's prepaid cards return false from \`charge\` when the balance is too low, \`CheckoutService\` ignores it, and a short card still gets its latte. Fix it with an exception:

- finish \`InsufficientFundsException\`: store how many cents are missing, return it from \`shortfallCents()\`, and put that number in the message;
- make \`PrepaidCard.charge\` throw it and leave the balance unchanged, and fail fast: reject a charge of zero or less, and a negative opening balance, with \`IllegalArgumentException\`;
- catch it in \`Till.pay\`, the only layer that talks to customers, and return \`Card declined: add 150 cents for your latte\`, with the real numbers;
- leave \`CheckoutService.java\` exactly as it is. The exception passes straight through it, and a design check confirms that only the till catches it.`,
  starter: bundle.starter,
  visibleTests: bundle.visibleTests,
  hiddenTests: bundle.hiddenTests,
  designChecks: bundle.designChecks,
  solution: bundle.solution,
  unchangedFiles: bundle.meta.unchangedFiles,
  mainClass: bundle.meta.mainClass ?? 'dailygrind.payments.Main',
  hints: [
    'Start in `InsufficientFundsException`: add a `private final long shortfallCents` field, set it to `amountCents - balanceCents` in the constructor, and include it in the message you pass to `super`.',
    'In `PrepaidCard.charge`, change the return type to `void` and replace `return false` with `throw new InsufficientFundsException(balanceCents, amountCents);`. Check the amount and the opening balance first, throwing `IllegalArgumentException`.',
    'In `Till.pay`, wrap the checkout call in `try { ... } catch (InsufficientFundsException e) { ... }` and build the message from `e.shortfallCents()`. `CheckoutService` needs no change: once `charge` throws, the sale is never recorded.',
  ],
  solutionNotes: `The exception carries exactly what the till needs, the shortfall, so the till can explain the problem without knowing anything about balances. \`charge\` checks its inputs first and throws before it touches the balance, so a failed charge leaves the card as it was.

\`CheckoutService\` never changed. When \`charge\` throws, \`sales.add\` simply never runs, and the exception carries on to the till, the one layer that can tell the customer. The design checks confirm that the exception is unchecked, that only \`Till\` catches it, and that \`CheckoutService.java\` is byte-for-byte the original.`,
  testLessons: {
    'dailygrind.payments.InsufficientFundsTest': 'exceptions',
    'dailygrind.payments.InsufficientFundsHiddenTest': 'exceptions',
    'dailygrind.payments.InsufficientFundsDesignTest': 'exceptions',
  },
  diagram: {
    classes: [
      {
        id: 'till',
        name: 'Till',
        kind: 'class',
        x: 2,
        y: 2,
        fields: [{ visibility: '-', name: 'checkout', type: 'CheckoutService', isFinal: true }],
        methods: [{ visibility: '+', name: 'pay', params: 'card: PrepaidCard, drink: String, priceCents: long', returns: 'String' }],
      },
      {
        id: 'service',
        name: 'CheckoutService',
        kind: 'class',
        x: 2,
        y: 22,
        fields: [{ visibility: '-', name: 'sales', type: 'List<String>', isFinal: true }],
        methods: [
          { visibility: '+', name: 'checkout', params: 'card: PrepaidCard, drink: String, priceCents: long', returns: 'void' },
          { visibility: '+', name: 'salesCount', params: '', returns: 'int' },
        ],
      },
      {
        id: 'card',
        name: 'PrepaidCard',
        kind: 'class',
        x: 2,
        y: 44,
        fields: [
          { visibility: '-', name: 'id', type: 'String', isFinal: true },
          { visibility: '-', name: 'balanceCents', type: 'long' },
        ],
        methods: [{ visibility: '+', name: 'charge', params: 'amountCents: long', returns: 'void' }],
      },
      {
        id: 'runtime',
        name: 'RuntimeException',
        kind: 'class',
        x: 80,
        y: 24,
        fields: [],
        methods: [],
      },
      {
        id: 'funds',
        name: 'InsufficientFundsException',
        kind: 'class',
        x: 76,
        y: 44,
        fields: [{ visibility: '-', name: 'shortfallCents', type: 'long', isFinal: true }],
        methods: [{ visibility: '+', name: 'shortfallCents', params: '', returns: 'long' }],
      },
    ],
    relations: [
      { id: 'uses-service', from: 'till', to: 'service', kind: 'association', navigable: true, label: 'checkout' },
      { id: 'charges', from: 'service', to: 'card', kind: 'dependency', label: 'charges' },
      { id: 'throws', from: 'card', to: 'funds', kind: 'dependency', label: 'throws' },
      { id: 'is-unchecked', from: 'funds', to: 'runtime', kind: 'inheritance' },
    ],
  },
};

export default exceptionsInsufficientFundsExercise;
