import type { Exercise } from '../types';
import { exerciseBundle } from '../java';

const bundle = exerciseBundle('abstract-factory-payment-provider');

export const abstractFactoryPaymentProviderExercise: Exercise = {
  id: 'abstract-factory-payment-provider',
  kind: 'extend',
  title: 'Add a matching wallet provider: client, validator and refunder',
  minutes: 15,
  openFirst: 'dailygrind/payments/PaymentProvider.java',
  lessonId: 'abstract-factory',
  brief: `Daily Grind takes payments through a \`PaymentProvider\`, an abstract factory that hands out three parts that must work together: a \`PaymentClient\` that charges, a \`PaymentValidator\` that checks account ids, and a \`Refunder\`. \`CardProvider\` is the only family so far. Add mobile wallets as a second family, in the \`dailygrind.payments\` package:

- \`WalletValidator\`: a wallet id is the letter \`W\` followed by eight digits, such as \`W12345678\`;
- \`WalletClient\`: charging \`W12345678\` 450 cents returns \`WAL-W12345678-450\`, and a charge below 1 cent throws \`IllegalArgumentException\`, as the card client does;
- \`WalletRefunder\`: refunding \`WAL-W12345678-450\` returns \`Refunded 450 cents to wallet for WAL-W12345678-450\`, and any id that does not start with \`WAL-\` throws \`IllegalArgumentException\`;
- \`WalletProvider\`, which implements \`PaymentProvider\` and returns those three parts.

Don't edit \`PaymentDesk.java\` or \`PaymentProvider.java\`; a check compares them with the originals. Use **Add class** in the file tree for each new file, and copy the shape of the card family.`,
  starter: bundle.starter,
  visibleTests: bundle.visibleTests,
  hiddenTests: bundle.hiddenTests,
  designChecks: bundle.designChecks,
  solution: bundle.solution,
  unchangedFiles: bundle.meta.unchangedFiles,
  mainClass: bundle.meta.mainClass ?? 'dailygrind.payments.Main',
  hints: [
    'Open `CardProvider`, `CardClient`, `CardValidator` and `CardRefunder`. The wallet family has exactly the same shape: one class per part, plus a provider that returns them.',
    'In `WalletValidator`, return `accountId != null && accountId.matches("W\\\\d{8}")`. In `WalletClient`, guard against a charge below 1 cent, then return `"WAL-" + accountId + "-" + amountCents`.',
    'Give `WalletRefunder` a `PREFIX` of `"WAL-"` and throw when the id does not start with it. Then write `public final class WalletProvider implements PaymentProvider` whose three methods return a new `WalletClient`, `WalletValidator` and `WalletRefunder`.',
  ],
  solutionNotes: `The wallet family is four new classes and not a single edit. \`PaymentDesk\` already works with any \`PaymentProvider\`, so handing it a \`WalletProvider\` gives it a wallet client, a wallet validator and a wallet refunder in one move, and it can never end up checking a card number with wallet rules or refunding a wallet charge through the card network.

That is the point of Abstract Factory: the parts that must match are created by one object, and the client takes all of them from it. The design check keeps the families apart, so no wallet class depends on a card class.

Notice what would cost more: a fourth kind of part, say a dispute handler, would add a method to \`PaymentProvider\` and an edit in every provider. New families are cheap; new kinds of part are not.`,
  testLessons: {
    'dailygrind.payments.WalletProviderTest': 'abstract-factory',
    'dailygrind.payments.WalletProviderHiddenTest': 'abstract-factory',
    'dailygrind.payments.WalletProviderDesignTest': 'abstract-factory',
  },
  diagram: {
    classes: [
      {
        id: 'provider',
        name: 'PaymentProvider',
        kind: 'interface',
        x: 30,
        y: 2,
        fields: [],
        methods: [
          { visibility: '+', name: 'client', params: '', returns: 'PaymentClient', isAbstract: true },
          { visibility: '+', name: 'validator', params: '', returns: 'PaymentValidator', isAbstract: true },
          { visibility: '+', name: 'refunder', params: '', returns: 'Refunder', isAbstract: true },
        ],
      },
      { id: 'card', name: 'CardProvider', kind: 'class', x: 6, y: 22, fields: [], methods: [] },
      { id: 'wallet', name: 'WalletProvider', kind: 'class', x: 60, y: 22, fields: [], methods: [] },
      {
        id: 'desk',
        name: 'PaymentDesk',
        kind: 'class',
        x: 76,
        y: 2,
        fields: [{ visibility: '-', name: 'provider', type: 'PaymentProvider', isFinal: true }],
        methods: [],
      },
    ],
    relations: [
      { id: 'r-card', from: 'card', to: 'provider', kind: 'realization' },
      { id: 'r-wallet', from: 'wallet', to: 'provider', kind: 'realization' },
      { id: 'uses', from: 'desk', to: 'provider', kind: 'association', navigable: true, label: 'provider', toMultiplicity: '1' },
    ],
  },
};

export default abstractFactoryPaymentProviderExercise;
