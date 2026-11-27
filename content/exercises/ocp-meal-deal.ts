import type { Exercise } from '../types';
import { exerciseBundle } from '../java';

const bundle = exerciseBundle('ocp-meal-deal');

export const ocpMealDealExercise: Exercise = {
  id: 'ocp-meal-deal',
  kind: 'extend',
  title: 'Add a meal deal without editing a single existing class',
  minutes: 12,
  openFirst: 'dailygrind/discounts/Discount.java',
  lessonId: 'ocp',
  brief: `Daily Grind wants a meal deal: a drink with a pastry gets 100 cents off. \`Checkout\` already applies every \`Discount\` it is given, so the design is open for this change. Prove it:

- add a class \`MealDealDiscount\` in the \`dailygrind.discounts\` package that implements \`Discount\`;
- name it \`"meal deal"\`, and take 100 cents off for every drink-and-pastry pair: count quantities, not lines, so two lattes and one croissant make one deal;
- plug it into the checkout in \`Main\`, the composition root.

Do not edit any other file. \`Checkout\`, \`Discount\`, \`Order\`, \`OrderLine\`, \`Category\` and both existing discounts are compared with the originals, byte for byte. Use **Add class** in the file tree to create the new file.`,
  starter: bundle.starter,
  visibleTests: bundle.visibleTests,
  hiddenTests: bundle.hiddenTests,
  designChecks: bundle.designChecks,
  solution: bundle.solution,
  unchangedFiles: bundle.meta.unchangedFiles,
  mainClass: bundle.meta.mainClass ?? 'dailygrind.discounts.Main',
  hints: [
    '`MealDealDiscount` has the same shape as `HappyHourDiscount`: a `name()` and an `amountOffCents(Order order)`. Open that file and compare.',
    '`Order` already answers the question you need: `order.quantityOf(Category.DRINK)` and `order.quantityOf(Category.PASTRY)` count items, quantities included.',
    'The number of deals is the smaller of the two counts: `Math.min(drinks, pastries)`. Multiply it by a `CENTS_OFF_PER_DEAL` constant of 100, then add `new MealDealDiscount()` to the list in `Main`.',
  ],
  solutionNotes: `The whole feature is one new class and one line of wiring. \`Checkout\` keeps working because it depends only on \`Discount\`, so it never needs to know \`MealDealDiscount\` exists; it also prints the new receipt line, "meal deal -100", through the \`name()\` every discount supplies.

That is the Open/Closed Principle at work: open to a new discount, closed to edits in the code that already works. The design checks confirm that the class implements \`Discount\`, keeps no mutable state, and that every existing file except \`Main\` is unchanged. \`Main\` is the composition root, the one place where choosing which objects to create is supposed to change.`,
  testLessons: {
    'dailygrind.discounts.MealDealDiscountTest': 'ocp',
    'dailygrind.discounts.MealDealDiscountHiddenTest': 'ocp',
    'dailygrind.discounts.MealDealDesignTest': 'ocp',
  },
  diagram: {
    classes: [
      {
        id: 'checkout',
        name: 'Checkout',
        kind: 'class',
        x: 2,
        y: 2,
        fields: [{ visibility: '-', name: 'discounts', type: 'List<Discount>', isFinal: true }],
        methods: [
          { visibility: '+', name: 'totalCents', params: 'order: Order', returns: 'long' },
          { visibility: '+', name: 'discountLines', params: 'order: Order', returns: 'List<String>' },
        ],
      },
      {
        id: 'discount',
        name: 'Discount',
        kind: 'interface',
        x: 58,
        y: 2,
        fields: [],
        methods: [
          { visibility: '+', name: 'name', params: '', returns: 'String', isAbstract: true },
          { visibility: '+', name: 'amountOffCents', params: 'order: Order', returns: 'long', isAbstract: true },
        ],
      },
      { id: 'staff', name: 'StaffDiscount', kind: 'class', x: 40, y: 26, fields: [], methods: [] },
      { id: 'happy', name: 'HappyHourDiscount', kind: 'class', x: 62, y: 26, fields: [], methods: [] },
      { id: 'deal', name: 'MealDealDiscount', kind: 'class', x: 88, y: 26, fields: [], methods: [] },
    ],
    relations: [
      { id: 'r-discounts', from: 'checkout', to: 'discount', kind: 'association', navigable: true, label: 'discounts', toMultiplicity: '*' },
      { id: 'r-staff', from: 'staff', to: 'discount', kind: 'realization' },
      { id: 'r-happy', from: 'happy', to: 'discount', kind: 'realization' },
      { id: 'r-deal', from: 'deal', to: 'discount', kind: 'realization' },
    ],
  },
};

export default ocpMealDealExercise;
