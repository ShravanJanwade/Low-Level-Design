import type { Exercise } from '../types';
import { exerciseBundle } from '../java';

const bundle = exerciseBundle('encapsulation-balance-invariant');

export const encapsulationBalanceInvariantExercise: Exercise = {
  id: 'encapsulation-balance-invariant',
  kind: 'refactor',
  title: "Keep a meal card's balance from going negative",
  minutes: 15,
  openFirst: 'dailygrind/staff/MealCard.java',
  lessonId: 'encapsulation',
  brief: `Every barista at Daily Grind has a \`MealCard\`. The café adds a weekly allowance, and baristas spend it at the staff till. Today the card's fields are public, it has a setter, and \`StaffTill\` subtracts prices straight from the field, so a balance can go negative.

Make the balance impossible to break:

- make the fields of \`MealCard\` private, and make \`owner\` final;
- remove \`setBalanceCents\`, and implement \`spend(long cents)\` and \`topUp(long cents)\` instead;
- refuse amounts of 0 or less, a purchase larger than the balance, and a negative opening balance, each with an \`IllegalArgumentException\`; refuse a missing owner with \`Objects.requireNonNull\`;
- change \`StaffTill\` and \`WeeklyAllowance\` so they use the new methods.

Once the fields are private, the compiler will point at every line that still touches them.`,
  starter: bundle.starter,
  visibleTests: bundle.visibleTests,
  hiddenTests: bundle.hiddenTests,
  designChecks: bundle.designChecks,
  solution: bundle.solution,
  mainClass: bundle.meta.mainClass ?? 'dailygrind.staff.Main',
  hints: [
    'Start in `MealCard`: change `public` to `private` on both fields, add `final` to `owner`, and delete the setter. Then press Run tests and read the compile errors.',
    'Each compile error points at a line in `StaffTill` or `WeeklyAllowance` that wrote a field directly. Replace it with `card.spend(priceCents)` or `card.topUp(ALLOWANCE_CENTS)`.',
    'In `spend`, check first and change last: throw an `IllegalArgumentException` if `cents <= 0` or `cents > balanceCents`, and only then subtract. `topUp` needs the same check for `cents <= 0`.',
  ],
  solutionNotes: `With private fields, \`MealCard\` is the only class that can change a balance, so its rules live in exactly one place. \`spend\` checks the amount before it subtracts, which means a refused purchase leaves the card exactly as it was.

Deleting the setter mattered as much as hiding the fields: \`setBalanceCents\` accepted any number, including a negative one. \`StaffTill\` and \`WeeklyAllowance\` now say what happened, \`spend\` and \`topUp\`, and let the card decide whether it is allowed. The design checks confirm that no class in the package has public mutable fields, that the card has no setters, and that its owner is final.`,
  testLessons: {
    'dailygrind.staff.MealCardTest': 'encapsulation',
    'dailygrind.staff.MealCardHiddenTest': 'encapsulation',
    'dailygrind.staff.MealCardDesignTest': 'encapsulation',
  },
  diagram: {
    classes: [
      {
        id: 'card',
        name: 'MealCard',
        kind: 'class',
        x: 2,
        y: 2,
        fields: [
          { visibility: '-', name: 'owner', type: 'String', isFinal: true },
          { visibility: '-', name: 'balanceCents', type: 'long' },
        ],
        methods: [
          { visibility: '+', name: 'MealCard', params: 'owner: String, openingCents: long', returns: '' },
          { visibility: '+', name: 'spend', params: 'cents: long', returns: 'void' },
          { visibility: '+', name: 'topUp', params: 'cents: long', returns: 'void' },
          { visibility: '+', name: 'balanceCents', params: '', returns: 'long' },
        ],
      },
      {
        id: 'till',
        name: 'StaffTill',
        kind: 'class',
        x: 62,
        y: 2,
        fields: [],
        methods: [{ visibility: '+', name: 'charge', params: 'card: MealCard, priceCents: long', returns: 'void' }],
      },
      {
        id: 'allowance',
        name: 'WeeklyAllowance',
        kind: 'class',
        x: 62,
        y: 18,
        fields: [{ visibility: '+', name: 'ALLOWANCE_CENTS', type: 'long', isStatic: true, isFinal: true }],
        methods: [{ visibility: '+', name: 'payOut', params: 'cards: List<MealCard>', returns: 'void' }],
      },
    ],
    relations: [
      { id: 'spends', from: 'till', to: 'card', kind: 'dependency', label: 'spend' },
      { id: 'tops-up', from: 'allowance', to: 'card', kind: 'dependency', label: 'topUp' },
    ],
  },
};

export default encapsulationBalanceInvariantExercise;
