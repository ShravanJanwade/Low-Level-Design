import type { Exercise } from '../types';
import { exerciseBundle } from '../java';

const bundle = exerciseBundle('immutability-records-money');

export const immutabilityRecordsMoneyExercise: Exercise = {
  id: 'immutability-records-money',
  kind: 'refactor',
  title: 'Make Money immutable and validated',
  minutes: 15,
  openFirst: 'dailygrind/money/Money.java',
  lessonId: 'immutability-records',
  brief: `Adding an extra shot to a latte changes the latte's price on Daily Grind's menu. \`Money.plus\` changes the object it is called on, and \`Menu\` hands out its \`Money\` objects without copying them. Run the program to see it happen.

Make \`Money\` immutable and validated:

- \`plus\` returns a new \`Money\` and leaves both amounts unchanged;
- \`cents\` must not be negative, and the currency must be three capital letters, such as \`USD\`; break either rule and the constructor throws \`IllegalArgumentException\`;
- a \`null\` currency throws \`NullPointerException\`;
- adding amounts in different currencies throws \`IllegalArgumentException\`;
- two amounts with the same cents and currency are equal and have equal hash codes;
- no setters, and no subclass can add state that changes.

Don't edit \`Menu.java\`: once \`Money\` can't change, the menu needs no copies. Turning \`Money\` into a record is the shortest route.`,
  starter: bundle.starter,
  visibleTests: bundle.visibleTests,
  hiddenTests: bundle.hiddenTests,
  designChecks: bundle.designChecks,
  solution: bundle.solution,
  unchangedFiles: bundle.meta.unchangedFiles,
  mainClass: bundle.meta.mainClass ?? 'dailygrind.money.Main',
  hints: [
    'Look at `plus`: which object does it change, and which one does it return? The latte price on the menu is the object it changes.',
    'The quickest route is a record: `public record Money(long cents, String currency)`. Its fields are private and final, a record is implicitly final, and `equals` and `hashCode` come free. Delete `setCents` and keep the `toString` override.',
    'Put the checks in a compact constructor: `public Money { Objects.requireNonNull(currency, "currency"); if (cents < 0) throw new IllegalArgumentException(...); if (!currency.matches("[A-Z]{3}")) throw new IllegalArgumentException(...); }`. Then make `plus` check that the currencies match and return `new Money(cents + other.cents, currency)`.',
  ],
  solutionNotes: `The starter's \`plus\` added to its own field and returned \`this\`, so \`latte.plus(shot)\` turned the menu's latte into 5.25. Because \`Menu\` shares its \`Money\` objects, every later lookup saw the damage.

The solution is a record. Its fields are private and final, it is implicitly final, and it gets \`equals\` and \`hashCode\` from its components. The compact constructor rejects a missing currency, negative cents and anything but three capital letters, so no invalid \`Money\` can exist. \`plus\` checks the currencies and returns a new record; \`Math.addExact\` throws instead of silently overflowing on absurd totals.

\`Menu.java\` never changed. An immutable value can be stored and handed out freely, which is the whole point.`,
  testLessons: {
    'dailygrind.money.MoneyTest': 'immutability-records',
    'dailygrind.money.MoneyHiddenTest': 'immutability-records',
    'dailygrind.money.MoneyDesignTest': 'immutability-records',
  },
  diagram: {
    classes: [
      {
        id: 'menu',
        name: 'Menu',
        kind: 'class',
        x: 2,
        y: 2,
        fields: [{ visibility: '-', name: 'prices', type: 'Map<String, Money>', isFinal: true }],
        methods: [
          { visibility: '+', name: 'setPrice', params: 'item: String, price: Money', returns: 'void' },
          { visibility: '+', name: 'priceOf', params: 'item: String', returns: 'Optional<Money>' },
        ],
      },
      {
        id: 'money',
        name: 'Money',
        kind: 'record',
        x: 2,
        y: 24,
        fields: [
          { visibility: '-', name: 'cents', type: 'long', isFinal: true },
          { visibility: '-', name: 'currency', type: 'String', isFinal: true },
        ],
        methods: [
          { visibility: '+', name: 'plus', params: 'other: Money', returns: 'Money' },
          { visibility: '+', name: 'toString', params: '', returns: 'String' },
        ],
      },
    ],
    relations: [{ id: 'prices', from: 'menu', to: 'money', kind: 'association', navigable: true, label: 'prices', toMultiplicity: '*', fromSide: 'bottom', toSide: 'top' }],
  },
};

export default immutabilityRecordsMoneyExercise;
