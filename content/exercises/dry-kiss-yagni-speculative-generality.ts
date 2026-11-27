import type { Exercise } from '../types';
import { exerciseBundle } from '../java';

const bundle = exerciseBundle('dry-kiss-yagni-speculative-generality');

export const dryKissYagniSpeculativeGeneralityExercise: Exercise = {
  id: 'dry-kiss-yagni-speculative-generality',
  kind: 'refactor',
  title: 'Remove speculative generality from an over-built loyalty card',
  minutes: 15,
  openFirst: 'dailygrind/loyalty/LoyaltyCard.java',
  lessonId: 'dry-kiss-yagni',
  brief: `Daily Grind's loyalty rule is the only one marketing has ever asked for: one stamp per drink, and ten stamps earn a free drink. The \`LoyaltyCard\` that implements it was built for every program anyone could imagine: a \`RewardRule\` interface with one implementation, a factory that builds one class, \`LoyaltyOptions\` for tiers nobody offers, and a \`LoyaltyListener\` nothing implements. Worse, the made-up "standard" tier asks for 12 stamps, so customers wait two drinks too long.

Simplify it:

- make \`LoyaltyCard\` a plain class that counts its stamps, with one constant for the ten stamps a free drink costs;
- keep its public methods: \`buy(int drinks)\`, \`stamps()\`, \`hasFreeDrink()\` and \`redeemFreeDrink()\`, with the same checks;
- delete \`RewardRule\`, \`OneStampPerDrink\`, \`RewardRuleFactory\`, \`LoyaltyOptions\` and \`LoyaltyListener\`, along with the constructor and the \`addListener\` method that use them.

The tests for each drink earning a stamp already pass; keep them green while you simplify, and the two that fail will pass once ten stamps really earn a free drink.`,
  starter: bundle.starter,
  visibleTests: bundle.visibleTests,
  hiddenTests: bundle.hiddenTests,
  designChecks: bundle.designChecks,
  solution: bundle.solution,
  mainClass: bundle.meta.mainClass ?? 'dailygrind.loyalty.Main',
  hints: [
    'List what the card really does: add one stamp per drink, say whether there are ten, and take ten away. Everything else in the package exists for programs nobody has asked for. Which types does that leave?',
    'Inline the rule: `rule.stampsFor(drinks)` is just `drinks`. Replace `options.stampsPerFreeDrink()` with `private static final int STAMPS_PER_FREE_DRINK = 10;`. Then delete the `listeners` list, the loop over it and `addListener`.',
    'Remove both constructors; the default constructor that Java writes for you is all a card needs. Delete the five unused files, run the tests, and check that `LoyaltyCard` has only one instance field, `int stamps`.',
  ],
  solutionNotes: `The card is now one short class: an \`int\` of stamps, a constant for the free drink, and four methods. Every speculative piece is gone: an interface with one implementation, a factory for one product, options for tiers nobody offers and a listener nobody implements. Each of them had to be read, tested and kept compiling, and the guessed "standard" tier even changed the one rule Daily Grind actually has.

If marketing one day asks for a second reward scheme, extracting an interface from this class takes a few minutes, and by then you will know what the two schemes really share. That is YAGNI: you aren't gonna need it until a requirement says you do.`,
  testLessons: {
    'dailygrind.loyalty.LoyaltyCardTest': 'dry-kiss-yagni',
    'dailygrind.loyalty.LoyaltyCardHiddenTest': 'dry-kiss-yagni',
    'dailygrind.loyalty.SpeculativeGeneralityDesignTest': 'dry-kiss-yagni',
  },
  diagram: {
    classes: [
      {
        id: 'card',
        name: 'LoyaltyCard',
        kind: 'class',
        x: 2,
        y: 2,
        fields: [
          { visibility: '-', name: 'STAMPS_PER_FREE_DRINK', type: 'int', isStatic: true, isFinal: true },
          { visibility: '-', name: 'stamps', type: 'int' },
        ],
        methods: [
          { visibility: '+', name: 'buy', params: 'drinks: int', returns: 'void' },
          { visibility: '+', name: 'stamps', params: '', returns: 'int' },
          { visibility: '+', name: 'hasFreeDrink', params: '', returns: 'boolean' },
          { visibility: '+', name: 'redeemFreeDrink', params: '', returns: 'void' },
        ],
      },
    ],
    relations: [],
  },
};

export default dryKissYagniSpeculativeGeneralityExercise;
