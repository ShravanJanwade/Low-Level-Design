import type { Exercise } from '../types';
import { exerciseBundle } from '../java';

const bundle = exerciseBundle('decorator-drink-add-ons');

export const decoratorDrinkAddOnsExercise: Exercise = {
  id: 'decorator-drink-add-ons',
  kind: 'extend',
  title: 'Price drink add-ons by wrapping',
  minutes: 15,
  openFirst: 'dailygrind/drinks/AddOn.java',
  lessonId: 'decorator',
  brief: `Daily Grind's register prices every drink through the \`Drink\` interface, and \`AddOn\` is the base class for anything that wraps a drink. Add three add-ons in the \`dailygrind.drinks\` package, each with a public constructor that takes the \`Drink\` it wraps:

- \`ExtraShot\` adds 75 cents and \`, extra shot\` to the description;
- \`CaramelDrizzle\` adds 50 cents and \`, caramel drizzle\`;
- \`StaffDiscount\` halves the price of everything it wraps, rounding down, and adds \` (staff)\` to the description.

Every add-on must work around any drink, including another add-on, so \`new ExtraShot(new ExtraShot(new Espresso()))\` costs 450 cents. Don't edit \`Drink\`, \`AddOn\`, \`Espresso\` or \`Latte\`; a design check compares them with the originals. Use **Add class** in the file tree to create each file.`,
  starter: bundle.starter,
  visibleTests: bundle.visibleTests,
  hiddenTests: bundle.hiddenTests,
  designChecks: bundle.designChecks,
  solution: bundle.solution,
  unchangedFiles: bundle.meta.unchangedFiles,
  mainClass: bundle.meta.mainClass ?? 'dailygrind.drinks.Main',
  hints: [
    'Each add-on has the same shape: `public final class ExtraShot extends AddOn`, a constructor `public ExtraShot(Drink inner) { super(inner); }`, and overrides of `priceCents()` and `description()`.',
    "Ask the wrapped drink first, through `super.priceCents()` and `super.description()`, then add this layer's part: `return super.priceCents() + PRICE_CENTS;` with `PRICE_CENTS` as a `private static final long`.",
    '`StaffDiscount` changes the price instead of adding to it: `return super.priceCents() / 2;`. Integer division on a `long` already rounds down, and because it divides whatever is inside it, the order of the layers decides what gets discounted.',
  ],
  solutionNotes: `Each add-on is a few lines because \`AddOn\` already does the wrapping: it holds the inner \`Drink\`, rejects \`null\`, and forwards both methods. An add-on overrides the two methods, asks \`super\` first, and adds its own part, so \`ExtraShot\` never knows whether it wraps an espresso, a latte or another add-on.

\`StaffDiscount\` shows why order matters. It halves everything inside it, so \`new StaffDiscount(new ExtraShot(new Espresso()))\` costs 187 cents, while \`new ExtraShot(new StaffDiscount(new Espresso()))\` costs 225: the shot outside the discount is charged in full. In a real register you would build these stacks in one place, so the order is decided once. None of the four original files changed, which is the Open/Closed Principle at work.`,
  testLessons: {
    'dailygrind.drinks.AddOnTest': 'decorator',
    'dailygrind.drinks.AddOnHiddenTest': 'decorator',
    'dailygrind.drinks.AddOnDesignTest': 'decorator',
  },
  diagram: {
    classes: [
      {
        id: 'drink',
        name: 'Drink',
        kind: 'interface',
        x: 30,
        y: 2,
        fields: [],
        methods: [
          { visibility: '+', name: 'priceCents', params: '', returns: 'long', isAbstract: true },
          { visibility: '+', name: 'description', params: '', returns: 'String', isAbstract: true },
        ],
      },
      { id: 'espresso', name: 'Espresso', kind: 'class', x: 2, y: 2, fields: [], methods: [] },
      { id: 'latte', name: 'Latte', kind: 'class', x: 2, y: 12, fields: [], methods: [] },
      {
        id: 'addon',
        name: 'AddOn',
        kind: 'abstract',
        x: 52,
        y: 24,
        fields: [{ visibility: '-', name: 'inner', type: 'Drink', isFinal: true }],
        methods: [],
      },
      { id: 'shot', name: 'ExtraShot', kind: 'class', x: 34, y: 42, fields: [], methods: [] },
      { id: 'caramel', name: 'CaramelDrizzle', kind: 'class', x: 52, y: 42, fields: [], methods: [] },
      { id: 'staff', name: 'StaffDiscount', kind: 'class', x: 72, y: 42, fields: [], methods: [] },
    ],
    relations: [
      { id: 'r-espresso', from: 'espresso', to: 'drink', kind: 'realization' },
      { id: 'r-latte', from: 'latte', to: 'drink', kind: 'realization' },
      { id: 'r-addon', from: 'addon', to: 'drink', kind: 'realization' },
      { id: 'wraps', from: 'addon', to: 'drink', kind: 'association', navigable: true, label: 'inner', toMultiplicity: '1', fromSide: 'top', toSide: 'right' },
      { id: 'r-shot', from: 'shot', to: 'addon', kind: 'inheritance' },
      { id: 'r-caramel', from: 'caramel', to: 'addon', kind: 'inheritance' },
      { id: 'r-staff', from: 'staff', to: 'addon', kind: 'inheritance' },
    ],
  },
};

export default decoratorDrinkAddOnsExercise;
