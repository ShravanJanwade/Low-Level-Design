import type { Exercise } from '../types';
import { exerciseBundle } from '../java';

const bundle = exerciseBundle('code-smells-loyalty-tiers');

export const codeSmellsLoyaltyTiersExercise: Exercise = {
  id: 'code-smells-loyalty-tiers',
  kind: 'refactor',
  title: 'Remove three smells from the loyalty till',
  minutes: 15,
  openFirst: 'dailygrind/tiers/Till.java',
  lessonId: 'code-smells',
  brief: `Daily Grind's \`Till\` works out loyalty discounts by pulling a \`String\` tier ("GOLD", "SILVER" or "NONE") and a visit count out of \`Customer\` and switching on the tier, and a second switch on the same codes picks the badge. Remove three smells without changing what the code does:

- **primitive obsession**: replace the \`String\` tier with an enum named \`Tier\` in package \`dailygrind.tiers\`, with \`GOLD\`, \`SILVER\` and \`NONE\`, where each tier carries its discount and badge, read through \`discountPercent()\` and \`badge()\`;
- **switch statements**: delete both switches; the enum's own data replaces them;
- **feature envy**: give \`Customer\` a \`discountPercent()\` method (the tier's discount plus 5% at 50 visits or more) and a \`badge()\` method, and make \`Till\` call those instead of the getters.

Keep the static factories \`Customer.gold\`, \`Customer.silver\` and \`Customer.regular\`: the tests create customers through them, and they pass now and must keep passing.`,
  starter: bundle.starter,
  visibleTests: bundle.visibleTests,
  hiddenTests: bundle.hiddenTests,
  designChecks: bundle.designChecks,
  solution: bundle.solution,
  mainClass: bundle.meta.mainClass ?? 'dailygrind.tiers.Main',
  hints: [
    'Create the enum first: `GOLD(15, "Gold member")`, `SILVER(5, "Silver member")` and `NONE(0, "Welcome")`, with two private final fields, a constructor and the two accessors. Then change the type of `Customer.tier` to `Tier` and update the three factories.',
    'Move the discount rule to the data it reads. In `Customer`, `discountPercent()` returns `tier.discountPercent()` plus 5 when `visits >= 50`, and `badge()` returns `tier.badge()`. Name the 50 and the 5 as constants while you are there.',
    'Now `Till.totalCents` needs only `customer.discountPercent()`, and `Till.badge` returns `customer.badge()`. Delete the private `discountPercent` method with its switch, and the getters nobody calls any more, then run the design checks.',
  ],
  solutionNotes: `Three smells are gone, and each left for its own reason. The tier is a \`Tier\` enum, so "GLD" or "gold" can no longer slip in, and the compiler knows every legal value: that was the primitive obsession. Each tier carries its discount and its badge, so both switches disappeared: a new tier is one new constant, not a hunt for every switch on the codes.

The feature envy is cured by moving the rule to the data it reads: \`Customer.discountPercent()\` combines the tier's discount with the visit bonus, and \`Till\` just asks. The design checks confirm all three on the compiled classes: an enum-typed tier field, no \`tableswitch\` or \`lookupswitch\` in \`Till\` or \`Customer\`, and a \`Till\` that calls only \`discountPercent()\` and \`badge()\` on a customer.`,
  testLessons: {
    'dailygrind.tiers.TillTest': 'code-smells',
    'dailygrind.tiers.TillHiddenTest': 'code-smells',
    'dailygrind.tiers.SmellsDesignTest': 'code-smells',
  },
  diagram: {
    classes: [
      {
        id: 'till',
        name: 'Till',
        kind: 'class',
        x: 2,
        y: 1,
        fields: [],
        methods: [
          { visibility: '+', name: 'totalCents', params: 'customer: Customer, subtotalCents: long', returns: 'long' },
          { visibility: '+', name: 'badge', params: 'customer: Customer', returns: 'String' },
        ],
      },
      {
        id: 'customer',
        name: 'Customer',
        kind: 'class',
        x: 2,
        y: 16,
        fields: [
          { visibility: '-', name: 'name', type: 'String', isFinal: true },
          { visibility: '-', name: 'tier', type: 'Tier', isFinal: true },
          { visibility: '-', name: 'visits', type: 'int', isFinal: true },
        ],
        methods: [
          { visibility: '+', name: 'gold', params: 'name: String, visits: int', returns: 'Customer', isStatic: true },
          { visibility: '+', name: 'discountPercent', params: '', returns: 'int' },
          { visibility: '+', name: 'badge', params: '', returns: 'String' },
        ],
      },
      {
        id: 'tier',
        name: 'Tier',
        kind: 'enum',
        x: 44,
        y: 16,
        constants: ['GOLD', 'SILVER', 'NONE'],
        fields: [
          { visibility: '-', name: 'discountPercent', type: 'int', isFinal: true },
          { visibility: '-', name: 'badge', type: 'String', isFinal: true },
        ],
        methods: [
          { visibility: '+', name: 'discountPercent', params: '', returns: 'int' },
          { visibility: '+', name: 'badge', params: '', returns: 'String' },
        ],
      },
    ],
    relations: [
      { id: 'r-till-customer', from: 'till', to: 'customer', kind: 'dependency', label: 'asks' },
      { id: 'r-customer-tier', from: 'customer', to: 'tier', kind: 'association', navigable: true, label: 'tier', toMultiplicity: '1' },
    ],
  },
};

export default codeSmellsLoyaltyTiersExercise;
