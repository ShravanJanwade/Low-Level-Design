import type { Exercise } from '../types';
import { exerciseBundle } from '../java';

const bundle = exerciseBundle('entities-value-objects-money');

export const entitiesValueObjectsMoneyExercise: Exercise = {
  id: 'entities-value-objects-money',
  kind: 'refactor',
  title: 'Replace double prices with a Money value object',
  minutes: 15,
  openFirst: 'dailygrind/menu/Money.java',
  lessonId: 'entities-value-objects',
  brief: `Daily Grind's menu still prices drinks as \`double\`, and three espressos at $1.10 come to 3.3000000000000003. Replace every \`double\` price with a \`Money\` value object:

- implement \`Money\`: \`ofCents\`, \`plus\`, \`times\`, and \`toString\` in the form \`$4.50\`; reject a negative amount in the compact constructor;
- change \`MenuItem\` to take and return \`Money\` instead of \`double\`;
- change \`Order\` to keep its lines as \`Money\` and to return \`Money\` from \`total()\`;
- update \`Main\` to build the espresso with \`Money.ofCents(110)\`.

Keep money as a \`long\` count of cents. A design check makes sure no \`double\` or \`float\` is left in \`MenuItem\`, \`Order\` or \`Money\`.`,
  starter: bundle.starter,
  visibleTests: bundle.visibleTests,
  hiddenTests: bundle.hiddenTests,
  designChecks: bundle.designChecks,
  solution: bundle.solution,
  mainClass: bundle.meta.mainClass ?? 'dailygrind.menu.Main',
  hints: [
    'Start with `Money`. It is a record, so equals and hashCode already compare cents. Add a compact constructor, `public Money { ... }`, that throws `IllegalArgumentException` when `cents` is negative.',
    'Each operation returns a new Money, such as `return new Money(cents + other.cents);`, and `times` multiplies the same way. For `toString`, use `String.format("$%d.%02d", cents / 100, cents % 100)`.',
    'Then change the types: `MenuItem(String name, Money price)` with `Money price()`; in `Order`, a `List<Money>`, `item.price().times(quantity)`, and a `total()` that starts at `Money.ofCents(0)` and adds each line with `plus`.',
  ],
  solutionNotes: `With a \`long\` of cents, three espressos are 110 × 3 = 330 cents exactly, so the total prints as $3.30 and equals \`Money.ofCents(330)\`. The rounding error came from the type, so changing the type removes it everywhere at once.

\`Money\` is a record, which gives it final fields and value equality for free; the compact constructor adds the one rule every amount obeys. \`MenuItem\` and \`Order\` no longer do arithmetic on numbers: they ask \`Money\` to add and multiply, which is where money rules belong. The design checks confirm that no \`double\` or \`float\` survives.`,
  testLessons: {
    'dailygrind.menu.MoneyTest': 'entities-value-objects',
    'dailygrind.menu.MoneyHiddenTest': 'entities-value-objects',
    'dailygrind.menu.MoneyDesignTest': 'entities-value-objects',
  },
  diagram: {
    classes: [
      {
        id: 'money',
        name: 'Money',
        kind: 'record',
        x: 46,
        y: 2,
        fields: [{ visibility: '-', name: 'cents', type: 'long', isFinal: true }],
        methods: [
          { visibility: '+', name: 'ofCents', params: 'cents: long', returns: 'Money', isStatic: true },
          { visibility: '+', name: 'plus', params: 'other: Money', returns: 'Money' },
          { visibility: '+', name: 'times', params: 'quantity: int', returns: 'Money' },
          { visibility: '+', name: 'toString', params: '', returns: 'String' },
        ],
      },
      {
        id: 'item',
        name: 'MenuItem',
        kind: 'class',
        x: 2,
        y: 2,
        fields: [
          { visibility: '-', name: 'name', type: 'String', isFinal: true },
          { visibility: '-', name: 'price', type: 'Money', isFinal: true },
        ],
        methods: [{ visibility: '+', name: 'price', params: '', returns: 'Money' }],
      },
      {
        id: 'order',
        name: 'Order',
        kind: 'class',
        x: 2,
        y: 22,
        fields: [{ visibility: '-', name: 'lineTotals', type: 'List<Money>', isFinal: true }],
        methods: [
          { visibility: '+', name: 'add', params: 'item: MenuItem, quantity: int', returns: 'void' },
          { visibility: '+', name: 'total', params: '', returns: 'Money' },
        ],
      },
    ],
    relations: [
      { id: 'r-price', from: 'item', to: 'money', kind: 'association', navigable: true, label: 'price', toMultiplicity: '1' },
      { id: 'r-lines', from: 'order', to: 'money', kind: 'association', navigable: true, label: 'lineTotals', toMultiplicity: '*' },
      { id: 'r-uses', from: 'order', to: 'item', kind: 'dependency' },
    ],
  },
};

export default entitiesValueObjectsMoneyExercise;
