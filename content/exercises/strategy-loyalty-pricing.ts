import type { Exercise } from '../types';
import { exerciseBundle } from '../java';
import { strategyDiagram } from '../lessons/strategy';

const bundle = exerciseBundle('strategy-loyalty-pricing');

export const strategyLoyaltyPricingExercise: Exercise = {
  id: 'strategy-loyalty-pricing',
  kind: 'extend',
  title: 'Add loyalty pricing without touching Checkout',
  minutes: 10,
  openFirst: 'dailygrind/pricing/PricingStrategy.java',
  lessonId: 'strategy',
  brief: `Loyalty members get 10% off, rounded down, but that rule is still stuck in the old if/else calculator. Move it into the new design:

- add a class \`LoyaltyPricing\` in the \`dailygrind.pricing\` package that implements \`PricingStrategy\`;
- take 10% off and round down: 1,000 cents becomes 900, and 999 becomes 899;
- don't edit \`Checkout.java\` at all. A design check compares it with the original.

Use **Add class** in the file tree to create the file, then run the tests.`,
  starter: bundle.starter,
  visibleTests: bundle.visibleTests,
  hiddenTests: bundle.hiddenTests,
  designChecks: bundle.designChecks,
  solution: bundle.solution,
  unchangedFiles: bundle.meta.unchangedFiles,
  mainClass: bundle.meta.mainClass ?? 'dailygrind.pricing.Main',
  hints: [
    '`LoyaltyPricing` has the same shape as `HappyHourPricing`. Open that file and compare.',
    'Declare `public final class LoyaltyPricing implements PricingStrategy` and override `long apply(long subtotalCents)`.',
    'Return `subtotalCents * 90 / 100`. Integer division rounds down, which is exactly the rule.',
  ],
  solutionNotes: `The whole feature is one new class. \`Checkout\` keeps working because it depends only on \`PricingStrategy\`, so it never needs to know \`LoyaltyPricing\` exists.

That is the Open/Closed Principle in practice: the design is open to a new pricing rule and closed to edits in the checkout code. The design checks confirm that the class implements the interface, holds no mutable state, and that \`Checkout.java\` is unchanged, byte for byte.`,
  testLessons: {
    'dailygrind.pricing.LoyaltyPricingTest': 'strategy',
    'dailygrind.pricing.LoyaltyPricingHiddenTest': 'strategy',
    'dailygrind.pricing.LoyaltyPricingDesignTest': 'strategy',
  },
  diagram: strategyDiagram,
};

export default strategyLoyaltyPricingExercise;
