import type { Problem, SequenceSpec, UmlDiagram } from '../../types';
import { unitFiles } from '../../java';
import { demoOutput, pickFiles, problemPart } from '../helpers';

const EXT = 'problems/coffee-machine';

/** The coffee machine's classes, one stage per part. Members a later part adds carry `since`. */
const diagram: UmlDiagram = {
  classes: [
    {
      id: 'builder',
      name: 'Recipe.Builder',
      kind: 'class',
      x: 2,
      y: 2,
      fields: [],
      methods: [
        { visibility: '+', name: 'priceCents', params: 'cents', returns: 'Builder' },
        { visibility: '+', name: 'add', params: 'ingredient, amount', returns: 'Builder' },
        { visibility: '+', name: 'build', params: '', returns: 'Recipe' },
      ],
    },
    {
      id: 'recipe',
      name: 'Recipe',
      kind: 'class',
      x: 2,
      y: 24,
      fields: [
        { visibility: '-', name: 'name', type: 'String', isFinal: true },
        { visibility: '-', name: 'priceCents', type: 'long', isFinal: true },
        { visibility: '-', name: 'ingredients', type: 'Map<Ingredient, Integer>', isFinal: true },
      ],
      methods: [{ visibility: '+', name: 'builder', params: 'name', returns: 'Builder', isStatic: true }],
    },
    {
      id: 'machine',
      name: 'CoffeeMachine',
      kind: 'class',
      x: 60,
      y: 2,
      fields: [
        { visibility: '-', name: 'inventory', type: 'Inventory', isFinal: true },
        { visibility: '-', name: 'recipeByName', type: 'Map<String, Recipe>', isFinal: true },
        { visibility: '-', name: 'thresholdByIngredient', type: 'Map<Ingredient, Integer>', isFinal: true, since: 2 },
        { visibility: '-', name: 'listeners', type: 'List<StockListener>', isFinal: true, since: 2 },
      ],
      methods: [
        { visibility: '+', name: 'addRecipe', params: 'recipe', returns: '' },
        { visibility: '+', name: 'menu', params: '', returns: 'List<String>' },
        { visibility: '+', name: 'refill', params: 'ingredient, amount', returns: '' },
        { visibility: '+', name: 'stockOf', params: 'ingredient', returns: 'int' },
        { visibility: '+', name: 'brew', params: 'recipeName', returns: 'Cup' },
        { visibility: '+', name: 'drinkFor', params: 'recipeName', returns: 'Drink', since: 1 },
        { visibility: '+', name: 'brew', params: 'drink', returns: 'Cup', since: 1 },
        { visibility: '+', name: 'setLowStockThreshold', params: 'ingredient, threshold', returns: '', since: 2 },
        { visibility: '+', name: 'addStockListener', params: 'listener', returns: '', since: 2 },
        { visibility: '+', name: 'removeStockListener', params: 'listener', returns: '', since: 2 },
      ],
    },
    {
      id: 'inventory',
      name: 'Inventory',
      kind: 'class',
      x: 124,
      y: 2,
      fields: [{ visibility: '-', name: 'stock', type: 'Map<Ingredient, Integer>', isFinal: true }],
      methods: [
        { visibility: '+', name: 'refill', params: 'ingredient, amount', returns: '' },
        { visibility: '+', name: 'amountOf', params: 'ingredient', returns: 'int' },
        { visibility: '+', name: 'shortfall', params: 'needs', returns: 'Map<Ingredient, Integer>' },
        { visibility: '+', name: 'take', params: 'needs', returns: '' },
      ],
    },
    {
      id: 'cup',
      name: 'Cup',
      kind: 'record',
      x: 150,
      y: 30,
      fields: [
        { visibility: '-', name: 'name', type: 'String', isFinal: true },
        { visibility: '-', name: 'priceCents', type: 'long', isFinal: true },
      ],
      methods: [],
    },
    {
      id: 'drink',
      name: 'Drink',
      kind: 'interface',
      x: 60,
      y: 50,
      fields: [],
      methods: [
        { visibility: '+', name: 'name', params: '', returns: 'String', isAbstract: true },
        { visibility: '+', name: 'priceCents', params: '', returns: 'long', isAbstract: true },
        { visibility: '+', name: 'ingredients', params: '', returns: 'Map<Ingredient, Integer>', isAbstract: true },
      ],
    },
    {
      id: 'base',
      name: 'BaseDrink',
      kind: 'class',
      x: 2,
      y: 50,
      fields: [{ visibility: '-', name: 'recipe', type: 'Recipe', isFinal: true }],
      methods: [],
    },
    {
      id: 'addon',
      name: 'AddOn',
      kind: 'abstract',
      x: 94,
      y: 72,
      fields: [{ visibility: '-', name: 'drink', type: 'Drink', isFinal: true }],
      methods: [
        { visibility: '#', name: 'label', params: '', returns: 'String', isAbstract: true },
        { visibility: '#', name: 'extraCents', params: '', returns: 'long', isAbstract: true },
        { visibility: '#', name: 'adjust', params: 'ingredients', returns: '', isAbstract: true },
      ],
    },
    { id: 'shot', name: 'ExtraShot', kind: 'class', x: 76, y: 96, fields: [], methods: [] },
    { id: 'caramel', name: 'CaramelSyrup', kind: 'class', x: 96, y: 96, fields: [], methods: [] },
    { id: 'oat', name: 'OatMilk', kind: 'class', x: 116, y: 96, fields: [], methods: [] },
    {
      id: 'listener',
      name: 'StockListener',
      kind: 'interface',
      x: 124,
      y: 50,
      fields: [],
      methods: [{ visibility: '+', name: 'onLowStock', params: 'alert', returns: '', isAbstract: true }],
    },
    {
      id: 'panel',
      name: 'AlertPanel',
      kind: 'class',
      x: 124,
      y: 72,
      fields: [{ visibility: '-', name: 'lines', type: 'List<String>', isFinal: true }],
      methods: [
        { visibility: '+', name: 'onLowStock', params: 'alert', returns: '' },
        { visibility: '+', name: 'messages', params: '', returns: 'List<String>' },
      ],
    },
    {
      id: 'alert',
      name: 'LowStockAlert',
      kind: 'record',
      x: 158,
      y: 50,
      fields: [
        { visibility: '-', name: 'ingredient', type: 'Ingredient', isFinal: true },
        { visibility: '-', name: 'amountLeft', type: 'int', isFinal: true },
        { visibility: '-', name: 'threshold', type: 'int', isFinal: true },
      ],
      methods: [{ visibility: '+', name: 'describe', params: '', returns: 'String' }],
    },
  ],
  relations: [
    { id: 'r-builds', from: 'builder', to: 'recipe', kind: 'dependency', label: 'builds' },
    { id: 'r-recipes', from: 'machine', to: 'recipe', kind: 'association', navigable: true, label: 'recipeByName', toMultiplicity: '0..*', field: 'recipeByName' },
    { id: 'r-inventory', from: 'machine', to: 'inventory', kind: 'association', navigable: true, label: 'inventory', toMultiplicity: '1', field: 'inventory' },
    { id: 'r-cup', from: 'machine', to: 'cup', kind: 'dependency', label: 'returns' },
    { id: 'r-brews', from: 'machine', to: 'drink', kind: 'dependency', label: 'brews' },
    { id: 'r-base', from: 'base', to: 'drink', kind: 'realization' },
    { id: 'r-base-recipe', from: 'base', to: 'recipe', kind: 'association', navigable: true, label: 'recipe', toMultiplicity: '1', field: 'recipe' },
    { id: 'r-addon', from: 'addon', to: 'drink', kind: 'realization' },
    {
      id: 'r-wraps',
      from: 'addon',
      to: 'drink',
      kind: 'association',
      navigable: true,
      label: 'drink',
      toMultiplicity: '1',
      fromSide: 'top',
      toSide: 'right',
      field: 'drink',
    },
    { id: 'r-shot', from: 'shot', to: 'addon', kind: 'inheritance' },
    { id: 'r-caramel', from: 'caramel', to: 'addon', kind: 'inheritance' },
    { id: 'r-oat', from: 'oat', to: 'addon', kind: 'inheritance' },
    { id: 'r-listeners', from: 'machine', to: 'listener', kind: 'association', navigable: true, label: 'listeners', toMultiplicity: '0..*', field: 'listeners' },
    { id: 'r-panel', from: 'panel', to: 'listener', kind: 'realization' },
    { id: 'r-alert', from: 'listener', to: 'alert', kind: 'dependency', label: 'receives' },
  ],
  stages: [
    {
      caption: 'Part 1: CoffeeMachine is the one front. Inventory keeps the numbers, and every Recipe comes out of its Builder complete and immutable.',
      add: ['builder', 'recipe', 'machine', 'inventory', 'cup', 'r-builds', 'r-recipes', 'r-inventory', 'r-cup'],
      focus: ['machine', 'builder'],
    },
    {
      caption: 'Part 2: Drink is what the machine brews. BaseDrink is a plain recipe, and each add-on extends AddOn: a Drink that wraps a Drink.',
      add: ['drink', 'base', 'addon', 'shot', 'caramel', 'oat', 'r-brews', 'r-base', 'r-base-recipe', 'r-addon', 'r-wraps', 'r-shot', 'r-caramel', 'r-oat'],
      focus: ['drink', 'addon'],
    },
    {
      caption: 'Part 3: the machine tells every StockListener when a brew takes an ingredient below its threshold. AlertPanel is the first listener.',
      add: ['listener', 'panel', 'alert', 'r-listeners', 'r-panel', 'r-alert'],
      focus: ['listener', 'panel'],
    },
  ],
};

/** Brew 4 of the demo: a latte with an extra shot takes the coffee below its threshold. */
const brewSequence: SequenceSpec = {
  participants: [
    { id: 'barista', label: 'barista', kind: 'actor' },
    { id: 'machine', label: 'machine: CoffeeMachine' },
    { id: 'shot', label: 'drink: ExtraShot' },
    { id: 'inventory', label: 'inventory: Inventory' },
    { id: 'panel', label: 'panel: AlertPanel' },
  ],
  messages: [
    { from: 'barista', to: 'machine', label: 'brew(drink)', kind: 'sync', caption: 'Brew 4 of the demo: a latte with an extra shot. The machine sees only a Drink.' },
    {
      from: 'machine',
      to: 'shot',
      label: 'ingredients()',
      kind: 'sync',
      caption: 'The machine asks the drink what it takes. ExtraShot asks the latte inside, then adds 9 g of coffee to a copy.',
    },
    { from: 'shot', to: 'machine', label: 'COFFEE 27, WATER 30, MILK 150', kind: 'return', caption: "The latte's ingredients plus the extra coffee, in a new read-only map." },
    { from: 'machine', to: 'inventory', label: 'shortfall(needs)', kind: 'sync', caption: 'Check everything before taking anything.' },
    { from: 'inventory', to: 'machine', label: '{}', kind: 'return', caption: 'Nothing is missing, so the brew can go ahead.' },
    { from: 'machine', to: 'inventory', label: 'take(needs)', kind: 'sync', caption: 'Now the stock goes down: coffee from 66 g to 39 g, and milk from 180 ml to 30 ml.' },
    {
      from: 'machine',
      to: 'panel',
      label: 'onLowStock(COFFEE, 39, 50)',
      kind: 'sync',
      caption: 'Coffee went from at or above 50 g to below it, so the panel hears about it. Milk was already below 300 ml before this brew, so it sends nothing.',
    },
    { from: 'machine', to: 'barista', label: 'Cup(Latte + extra shot, 410)', kind: 'return', caption: 'The cup carries the name and the price of the whole drink: $4.10.' },
  ],
};

const parts = [
  problemPart('coffee-machine', 1, diagram, {
    requirement: 'Part 1: the machine knows recipes, keeps a stock of ingredients, and brews a drink only when the stock covers all of it.',
    brief: `Build \`Recipe\` in \`coffeemachine.model\`, and \`Inventory\` and \`CoffeeMachine\` in \`coffeemachine.service\`. \`Ingredient\`, \`Cup\` and the two exceptions are given; the tests call:

- \`Recipe.builder(String name)\`, then \`priceCents(long)\`, \`add(Ingredient, int amount)\` and \`build()\`. A blank name, a negative price, an amount below 1, the same ingredient twice, no price or no ingredients throw \`IllegalArgumentException\`. A built recipe never changes, and \`ingredients()\` is read-only.
- \`addRecipe(Recipe)\`, which refuses a second recipe with the same name, and \`List<String> menu()\`, the names in alphabetical order.
- \`refill(Ingredient, int amount)\`, at least 1, and \`int stockOf(Ingredient)\`, which starts at 0.
- \`boolean canBrew(String recipeName)\` and \`Cup brew(String recipeName)\`. Brewing takes every ingredient of the recipe and returns a \`Cup\` with the drink's name and price in cents.

An unknown name throws \`UnknownRecipeException\`. When the stock is short of anything, \`brew\` throws \`NotEnoughIngredientsException\` with the exact shortfall of each ingredient, and takes nothing at all. Design checks make sure every field of \`Recipe\` is private and final, and that \`CoffeeMachine\` keeps its fields private.`,
    hints: [
      'A builder collects the parts in a mutable map, checks everything in `build()`, and passes itself to a private constructor, which copies the map into an unmodifiable `EnumMap`.',
      'Check the whole drink before taking anything: work out what is missing for every ingredient first, and take from the stock only when nothing is.',
      'Keep the stock in its own `Inventory` class with `refill`, `amountOf`, `shortfall` and `take`, so `CoffeeMachine` stays a short front that only coordinates.',
    ],
    solutionNotes:
      'A recipe can only be made through its builder, which checks it once, so every recipe the machine holds is complete and can never change. `Inventory` owns the numbers and `CoffeeMachine` coordinates, which keeps the check-then-take rule in one method: work out the shortfall, and take nothing unless it is empty. The menu comes from a `TreeMap`, so it is sorted for free.',
    openFirst: 'coffeemachine/model/Recipe.java',
  }),
  problemPart('coffee-machine', 2, diagram, {
    requirement: 'Part 2: drinks take priced add-ons, an extra shot, caramel syrup or oat milk, stacked in any order.',
    brief: `\`Drink\` is given: a name, a price in cents, and the ingredients one cup takes. Add to \`CoffeeMachine\`:

- \`Drink drinkFor(String recipeName)\`, the plain drink for a recipe, and \`Cup brew(Drink drink)\`, which checks and takes the drink's own ingredients. \`brew(String)\` keeps working and makes the plain drink.

Then write three add-ons in \`coffeemachine.addon\`. Each one is a \`Drink\` whose constructor takes the \`Drink\` it wraps:

- \`ExtraShot\`: 60 cents more and 9 g more \`COFFEE\`, named like \`Latte + extra shot\`.
- \`CaramelSyrup\`: 50 cents more and 15 ml more \`CARAMEL\`, named like \`Latte + caramel\`.
- \`OatMilk\`: 70 cents more, and the drink's \`MILK\` becomes the same amount of \`OAT_MILK\`, named like \`Latte + oat milk\`. A drink with no milk throws \`IllegalArgumentException\`.

Add-ons stack in any order, and the same one may appear twice. Wrapping a drink never changes the drink inside, and \`ingredients()\` stays read-only. A design check makes sure \`CoffeeMachine\` never names an add-on class.`,
    hints: [
      'Each add-on holds the `Drink` it wraps and answers every question by asking that drink first, then adding its own part. That is the Decorator pattern: a `Drink` that has a `Drink`.',
      'The three add-ons have the same shape: the name plus a label, the price plus an extra, the ingredients plus one change. An abstract `AddOn` can fix that shape in final methods and leave three small hooks to each add-on.',
      'Copy the wrapped drink\'s ingredients into a new `EnumMap` before changing them, and return the copy unmodifiable. `brew(Drink)` is then the part 1 brew with the drink\'s numbers in place of the recipe\'s.',
    ],
    solutionNotes:
      '`AddOn` is a `Drink` that has a `Drink`, so add-ons stack in any order and the machine brews all of them through one method. Its three final methods are a template: each add-on fills in a label, an extra price and one change to a copy of the ingredients. `CoffeeMachine` never names an add-on, so a new one is a new class and no edit to the machine.',
    openFirst: 'coffeemachine/addon/ExtraShot.java',
  }),
  problemPart('coffee-machine', 3, diagram, {
    requirement: 'Part 3: the shop sets a low-stock threshold per ingredient, and listeners hear when a brew takes an ingredient below it.',
    brief: `\`StockListener\` and \`LowStockAlert\` are given in \`coffeemachine.alert\`. Add to \`CoffeeMachine\`:

- \`setLowStockThreshold(Ingredient, int threshold)\`: at least 1, and a new threshold replaces the old one.
- \`addStockListener(StockListener)\` and \`removeStockListener(StockListener)\`.

After a successful brew, tell every listener about each ingredient the brew took from at or above its threshold to below it, with the amount left. That is once per crossing: more brews while the stock stays low send nothing, and a refill back to the threshold lets the next crossing alert again. A refused brew sends nothing.

Then write \`AlertPanel\`, a listener that keeps each alert's \`describe()\` line and returns the lines oldest first, read-only, from \`messages()\`. A listener may remove itself while it hears an alert, and the others must still hear it. A design check makes sure \`CoffeeMachine\` never names a concrete listener.`,
    hints: [
      'Keep the thresholds in an `EnumMap` and the listeners in a list. The machine is the subject of the Observer pattern, so it knows only the `StockListener` interface.',
      'After taking the stock, an ingredient crossed its threshold when what is left is below it and what was there before, the amount left plus the amount taken, was at or above it. No extra state is needed.',
      'Loop over a copy of the listener list, such as `List.copyOf(listeners)`, so a listener that removes itself mid-alert cannot make the loop skip the next one.',
    ],
    solutionNotes:
      'The machine is the subject and knows only `StockListener`, so a panel, a log or a reorder service subscribes without any edit to it. The crossing rule needs no flags: below now and at or above before means this brew crossed, which gives one alert per crossing. Alerts go out after the stock is taken, over a copy of the listener list, so listeners see the new amounts and may unsubscribe safely.',
    openFirst: 'coffeemachine/service/CoffeeMachine.java',
  }),
];

const solution = parts[parts.length - 1]!.solution;

const problem: Problem = {
  id: 'coffee-machine',
  number: 6,
  title: 'Coffee machine (Daily Grind)',
  tier: 1,
  flagship: false,
  styles: ['OOD', 'MC'],
  minutes: 90,
  prompt: 'Design the coffee machine for Daily Grind, a small coffee shop. It knows recipes, keeps a stock of ingredients, and brews drinks with priced add-ons such as an extra shot or oat milk. The shop also wants to hear when an ingredient runs low.',
  askTheInterviewer: [
    {
      q: 'What happens when the stock cannot cover a drink?',
      answer: 'The machine refuses it, says what is missing, and takes nothing. A half-made drink is not an option.',
      importance: 'mustAsk',
      why: 'It sets the rule of the whole round: work out the full shortfall first, then take everything or nothing.',
    },
    {
      q: 'How should prices be stored?',
      answer: 'In whole cents.',
      importance: 'mustAsk',
      why: 'Whole cents in a `long` add up exactly, where a `double` would drift by fractions of a cent.',
    },
    {
      q: 'Can a drink have several add-ons, and the same one twice?',
      answer: 'Yes to both: a latte with an extra shot and caramel, or an espresso with two extra shots.',
      importance: 'mustAsk',
      why: 'Stacking in any order is what makes add-ons [[decorator-pattern|decorators]] rather than boolean flags or one subclass per combination.',
    },
    {
      q: 'When exactly should a low-stock alert fire?',
      answer: 'When a brew takes an ingredient below the level the shop sets for it. Once, not on every drink after that.',
      importance: 'mustAsk',
      why: 'It is the one rule of part 3. Stated as a crossing, at or above before and below after, it needs no flags.',
    },
    {
      q: 'Who needs to hear about low stock?',
      answer: 'The screen on the machine today. Perhaps the back office or a supplier later.',
      importance: 'useful',
      why: 'Several listeners, with more to come, is the case for [[observer-pattern|Observer]]: the machine tells an interface, not a screen.',
    },
    {
      q: 'Are the recipes fixed, or does the shop add its own drinks?',
      answer: 'The shop adds them when it sets the machine up.',
      importance: 'useful',
      why: 'Recipes become data made with a [[builder-pattern|builder]], not one class per drink.',
    },
    {
      q: 'Can a recipe change once the machine knows it?',
      answer: 'No. Treat a recipe as fixed once it is built.',
      importance: 'useful',
      why: 'An [[immutable]] recipe can be shared by every drink made from it, with no copies and no surprises.',
    },
    {
      q: 'What units are the ingredients measured in?',
      answer: 'Grams for coffee and chocolate, millilitres for the liquids, in whole numbers.',
      importance: 'useful',
      why: 'Whole numbers keep the stock arithmetic exact, and the unit can live on the `Ingredient` enum for messages.',
    },
    {
      q: 'Does oat milk replace the milk or add to it?',
      answer: 'It replaces it, the same amount, and only a drink with milk can take it.',
      importance: 'useful',
      why: 'It shows that an add-on can change the ingredients, not only add to them, and that it may have a rule of its own.',
    },
    {
      q: 'Does the machine take payment?',
      answer: 'No. It hands over the cup with its price, and the till takes the money.',
      importance: 'useful',
      why: 'It keeps payment, change and refunds out of the round.',
    },
    {
      q: 'Which beans does the shop buy?',
      answer: 'That does not matter today.',
      importance: 'irrelevant',
      why: 'Nothing in the model depends on it.',
    },
    {
      q: 'How hot should the water be?',
      answer: 'Not your concern today.',
      importance: 'irrelevant',
      why: 'Temperature belongs to the hardware, not to the object model.',
    },
  ],
  parts,
  walkthrough: {
    requirements: {
      functional: [
        'The machine holds recipes, each with a name, a price in cents and the ingredients one cup takes, built and checked once.',
        'Brewing takes every ingredient of a drink from the stock, or refuses with the exact shortfall and takes nothing.',
        'Drinks take priced add-ons, an extra shot, caramel or oat milk, stacked in any order.',
        'A brew that takes an ingredient below its threshold tells every listener, once per crossing.',
      ],
      nonFunctional: [
        'Extensible: a new add-on or a new listener is a new class, and the machine never changes.',
        'Exact money: every price is whole cents in a `long`.',
        'In memory and single-threaded, with immutable recipes and read-only views of every map.',
      ],
      outOfScope: [
        'Payment, change and receipts.',
        'Hardware: grinding, heating and the cup dispenser.',
        'Two baristas brewing on one machine at the same moment; the concurrency notes discuss it.',
      ],
    },
    useCases: [
      'The shop sets up recipes for an espresso, a latte and a mocha, and fills the machine.',
      'A barista brews a latte with an extra shot and caramel, and the till charges $4.60.',
      'A mocha is refused because the milk is short, and nothing is taken from the stock.',
      'The screen shows a low-milk line when a brew takes the milk below 300 ml, and not again until the milk has been refilled.',
    ],
    api: [
      {
        signature: 'Recipe.Builder add(Ingredient ingredient, int amount)',
        description: 'Adds one ingredient to the recipe being built; build() then checks for a price and at least one ingredient.',
      },
      {
        signature: 'Drink drinkFor(String recipeName)',
        description: 'The plain drink for a recipe, ready to wrap in add-ons. Throws UnknownRecipeException for a name the machine does not know.',
      },
      {
        signature: 'Cup brew(Drink drink)',
        description: 'Checks the stock for every ingredient of the drink, add-ons included, takes them and returns the cup. Throws NotEnoughIngredientsException with the shortfall, and takes nothing.',
      },
      {
        signature: 'void setLowStockThreshold(Ingredient ingredient, int threshold)',
        description: 'Tells the listeners whenever a brew takes this ingredient from at or above the threshold to below it.',
      },
      { signature: 'void addStockListener(StockListener listener)', description: 'Subscribes any listener; removeStockListener unsubscribes it.' },
    ],
    entities: [
      { name: 'CoffeeMachine', why: 'The one front: recipes, stock, brewing and alerts behind a few methods.' },
      { name: 'Inventory', why: 'How much of each ingredient is left, the shortfall for a drink, and taking it.' },
      { name: 'Recipe', why: 'A drink the machine knows: a name, a price and its ingredients, immutable once built.' },
      { name: 'Recipe.Builder', why: 'Collects a recipe step by step and checks it once.' },
      { name: 'Cup', why: 'What a brew hands over: the drink name and the price in cents.' },
      { name: 'Drink', why: 'What the machine brews: a plain drink or one wrapped in add-ons.' },
      { name: 'BaseDrink', why: 'A plain recipe, seen as a Drink.' },
      { name: 'AddOn', why: 'A Drink that wraps a Drink, with the shape every add-on shares.' },
      { name: 'ExtraShot', why: 'More coffee, for 60 cents.' },
      { name: 'CaramelSyrup', why: 'Caramel, for 50 cents.' },
      { name: 'OatMilk', why: 'Oat milk in place of the milk, for 70 cents.' },
      { name: 'StockListener', why: 'Anything that wants to hear about low stock.' },
      { name: 'AlertPanel', why: 'The screen on the machine: the first listener.' },
      { name: 'LowStockAlert', why: 'Which ingredient crossed, how much is left, and the threshold.' },
    ],
    diagram,
    patternsUsed: [
      {
        pattern: 'Builder',
        why: '`Recipe.Builder` collects the price and the ingredients step by step and checks them once in `build()`, so every recipe the machine holds is complete and immutable.',
      },
      {
        pattern: 'Decorator',
        why: 'Each add-on is a `Drink` that wraps a `Drink` and adds its own price and ingredients on top. Add-ons stack in any order, and `brew(Drink)` handles all of them without knowing which are inside.',
      },
      {
        pattern: 'Template Method',
        why: '`AddOn` fixes how every add-on answers in three final methods, the wrapped drink first and then its own part, and leaves three [[hook-method|hooks]]: `label`, `extraCents` and `adjust`. A new add-on fills in three short methods and cannot get the stacking wrong.',
      },
      {
        pattern: 'Observer',
        why: '`CoffeeMachine` is the [[subject]]: it keeps a list of `StockListener`s and tells each one when a brew crosses a threshold. The panel is the first listener, and the second extension adds a reorder service with no edit to the machine.',
      },
      {
        pattern: 'Facade',
        why: '`CoffeeMachine` is the one front the shop talks to. Behind it, `Inventory` keeps the numbers, recipes are looked up by name and alerts go out, so callers never coordinate those parts themselves.',
      },
      {
        pattern: 'Value Object',
        why: '`Cup` and `LowStockAlert` are immutable records, so a test compares them with `equals` and a listener cannot change what another one hears.',
      },
    ],
    patternsNotUsed: [
      {
        pattern: 'Strategy',
        why: 'Nothing here is an algorithm the caller swaps: each recipe and add-on has a fixed price. If prices changed with the time of day, a pricing strategy passed to the machine would be the next step.',
      },
      {
        pattern: 'State',
        why: 'The machine has no modes in these three parts: each call brews or refuses. State earns its place when the machine has phases, such as idle, brewing and out of water, that change what each button does.',
      },
      {
        pattern: 'Singleton',
        why: 'A shop might own one machine, but nothing needs one global instance: every test builds a fresh machine, and a second machine is one more `new`.',
      },
    ],
    sequence: brewSequence,
    solution,
    solutionNotes: {
      'coffeemachine/model/Recipe.java:14': 'The only constructor is private and takes the builder, so a recipe cannot exist without passing build().',
      'coffeemachine/model/Recipe.java:17': 'The ingredients are copied into an unmodifiable EnumMap, so nobody can change a recipe after it is built.',
      'coffeemachine/model/Recipe.java:73': 'build() checks the whole recipe once: a price, and at least one ingredient.',
      'coffeemachine/service/Inventory.java:25': 'shortfall answers the whole question before anything is taken: how much more of each ingredient the drink needs.',
      'coffeemachine/service/CoffeeMachine.java:21': 'The machine is a facade over its parts: the stock, the recipes, the thresholds and the listeners are all private.',
      'coffeemachine/service/CoffeeMachine.java:65': 'One brew for every drink: the machine asks the Drink for its ingredients and never knows which add-ons are inside.',
      'coffeemachine/service/CoffeeMachine.java:69': 'Check, then take: a short drink throws before the stock is touched, so a refusal changes nothing.',
      'coffeemachine/service/CoffeeMachine.java:73': 'Alerts go out after the stock is taken, so a listener that reads the stock sees the new amount.',
      'coffeemachine/service/CoffeeMachine.java:102': 'The crossing rule: below now, and at or above before this brew. No flags, and one alert per crossing.',
      'coffeemachine/service/CoffeeMachine.java:107': 'A copy of the listener list, so a listener that unsubscribes while it hears an alert cannot make the loop skip the next one.',
      'coffeemachine/addon/AddOn.java:15': 'An AddOn is a Drink and has a Drink: the two arrows of a decorator.',
      'coffeemachine/addon/AddOn.java:32': "A final template method: copy the wrapped drink's ingredients, let the subclass adjust the copy, and hand back a read-only map.",
      'coffeemachine/addon/OatMilk.java:13': 'Oat milk has a rule of its own: it refuses a drink with no milk to swap, as soon as it is made.',
    },
    demoOutput: demoOutput('coffee-machine-p3'),
    concurrency: `**What would be shared.** Nothing in these three parts: one machine serves one barista at a time. If two baristas brewed on one machine at once, both could check the shortfall, both could see enough milk, and both could take it, leaving the stock below zero. That is a [[check-then-act]] [[race-condition|race]] across \`shortfall\` and \`take\`.

**How you would guard it.** Make the check and the take one atomic step, with a lock around the whole of \`brew\`, since a brew takes microseconds. Send the alerts after the lock is released, so a slow listener cannot hold up the next brew. Recipes are immutable and add-ons never change, so any number of threads can share them freely.`,
    edgeCases: [
      'A drink the stock cannot cover is refused with the exact shortfall of each ingredient, and nothing is taken.',
      'Brewing the last of an ingredient leaves exactly zero, and the next drink that needs it is refused.',
      'Oat milk on a drink with no milk is refused when the add-on is made, before anyone tries to brew it.',
      'The same add-on twice counts twice, and the order of add-ons changes the name but not the price.',
      'A brew that leaves an ingredient exactly at its threshold sends no alert; the alert fires only below it.',
      'A threshold set while the stock is already below it waits for the next crossing. Say so out loud: a shop that wants an instant alert needs a check when the threshold is set.',
      'A listener that unsubscribes while it hears an alert must not stop the others hearing it.',
    ],
    testsExplained: [
      { test: 'a drink the stock cannot cover is refused, and nothing is taken', proves: 'Check, then take: the refusal happens before the stock is touched.' },
      { test: 'add-ons stack, and each one adds its own price', proves: 'Decorators compose: each wrapper adds its part on top of the drink inside.' },
      { test: 'wrapping a drink never changes the drink inside', proves: 'Each add-on works on a copy, so one plain drink can be wrapped in several ways.' },
      {
        test: 'the alert comes once per crossing, not on every brew while the stock is low',
        proves: 'The crossing rule: an alert when the stock goes below the threshold, not every time it is below.',
      },
      { test: 'a refill back to the threshold lets the next crossing alert again', proves: 'The rule needs no flag to reset: the next brew that crosses alerts again.' },
      {
        test: 'a listener that removes itself during an alert does not stop the others hearing it',
        proves: 'The machine loops over a copy of its listeners, so unsubscribing mid-alert is safe.',
      },
      { test: 'CoffeeMachine never names an add-on class', proves: 'An ArchUnit rule shows that the machine brews any Drink, so a new add-on never edits it.' },
      {
        test: 'CoffeeMachine never names a concrete listener: it tells every StockListener',
        proves: 'An ArchUnit rule shows that the machine depends on the listener interface only.',
      },
    ],
    extensions: [
      {
        whatIf: 'What if drinks come in sizes, and a large one costs 80 cents more with half as much again of each liquid?',
        change:
          'A size could be one more decorator, but sizes do not stack: a "large large latte" means nothing. So the size goes on the plain drink: a `Size` enum with an extra price and a rule for liquids, chosen once in `drinkFor(name, size)`. The add-ons wrap the sized drink exactly as before, and none of them change.',
        before: pickFiles(solution, ['coffeemachine/model/BaseDrink.java']),
        after: unitFiles(`${EXT}/ext-sizes`, { only: ['Size.java', 'BaseDrink.java'] }),
      },
      {
        whatIf: 'What if the shop wants stock reordered automatically when it runs low?',
        change:
          'Write one more listener: a `ReorderService` that orders enough from an injected `Supplier` to bring the ingredient back to its par level. The shop subscribes it next to the panel, and `CoffeeMachine` does not change at all. That is what part 3 bought: the machine tells an interface, so a new reaction to low stock is a new class.',
        before: pickFiles(solution, ['coffeemachine/alert/AlertPanel.java']),
        after: unitFiles(`${EXT}/ext-reorder`, { only: ['ReorderService.java', 'Supplier.java'] }),
      },
    ],
    complexity: [
      {
        operation: 'brew, for a drink with A add-ons and I ingredients',
        time: 'O(A * I): each add-on copies the map once, and I is at most the six kinds of ingredient',
        space: 'O(A * I) for the copies',
      },
      { operation: 'the low-stock check after a brew, with L listeners', time: 'O(I + alerts * L)', space: 'O(L) for the copy of the listener list' },
      { operation: 'drinkFor, with R recipes', time: 'O(log R): one lookup in the TreeMap', space: 'O(1)' },
      { operation: 'menu', time: 'O(R): the TreeMap keeps the names sorted', space: 'O(R)' },
    ],
    mistakes: [
      'One subclass per combination, such as `LatteWithCaramelAndExtraShot`. Three add-ons already make dozens of classes; decorators make three.',
      'Boolean flags on the drink, such as `hasCaramel`. They cannot count a double shot, and every new add-on edits the drink and the price logic.',
      'Taking each ingredient as it is checked. A drink that runs short halfway leaves the stock half-taken; check the whole shortfall first.',
      'Prices in `double`. 0.1 + 0.2 is not 0.3 in floating point; keep whole cents in a `long`.',
      'An add-on that changes the map of the drink it wraps. The plain drink, and every other wrapper around it, changes too; work on a copy.',
      'Alerting on every brew while the stock is low, so the screen fills with the same line. Alert on the crossing.',
      'The machine calling the panel directly. Every new reaction to low stock then edits the machine; tell a `StockListener` instead.',
    ],
    levelSignals: [
      {
        level: 'entry',
        signals: [
          'Recipes, stock and brewing work, including the refusal that takes nothing and reports the exact shortfall.',
          'Prices are whole cents, and a recipe is built and checked in one place.',
        ],
      },
      {
        level: 'mid',
        signals: [
          'Add-ons are decorators that stack in any order, and the machine brews any `Drink`.',
          'Low-stock alerts go through a listener interface, and the candidate states the crossing rule before coding it.',
        ],
      },
      {
        level: 'senior',
        signals: [
          'Explains why a size is not a decorator, and how the template in `AddOn` keeps every add-on correct.',
          'Discusses alerts after the stock is taken, unsubscribing mid-alert, a listener that throws, and two baristas brewing at once.',
        ],
      },
    ],
  },
  followUps: [
    {
      q: 'How would you add whipped cream?',
      a: 'A new class that extends AddOn with a label, a price and one change to the ingredients. The machine and the other add-ons do not change, and a design check proves the machine never names it.',
    },
    {
      q: 'Why not one subclass per combination of drink and add-ons?',
      a: 'Three add-ons, each optional and stackable, already make dozens of combinations, and every new add-on multiplies them. Decorators need one class per add-on, combined at run time.',
    },
    {
      q: 'How would sizes work?',
      a: 'As a property of the plain drink, not as another add-on, because a drink has exactly one size. A Size enum chosen in drinkFor scales the liquids and adds to the price, and the add-ons wrap the sized drink unchanged.',
    },
    {
      q: 'What happens if a listener throws an exception?',
      a: 'In this design the exception escapes from brew after the stock is taken, so the barista gets no cup and the later listeners hear nothing. A safer machine catches the failure for each listener, logs it, and carries on. Then one broken screen cannot stop the others or the brew.',
    },
    {
      q: 'Two baristas brew on the same machine at once. What can go wrong?',
      a: 'Both can pass the shortfall check before either takes the stock, so the milk can go below zero. Make the check and the take one atomic step with a lock around brew, and send the alerts after releasing it.',
    },
    {
      q: 'Should the machine alert when a threshold is set while the stock is already low?',
      a: 'With the crossing rule it waits for the next crossing, which may not come before the stock runs out. A check when the threshold is set fixes that. Either way, it is a choice to state out loud.',
    },
  ],
  rubric: [
    { area: 'correctness', item: 'Recipes, brewing, add-on prices and ingredients, and the once-per-crossing alerts behave as the parts describe.', weight: 20, lessonId: 'testing-demoing' },
    { area: 'patterns', item: 'A builder for recipes, decorators with a template for add-ons, and a listener list for alerts, each where it earns its place.', weight: 20, lessonId: 'decorator' },
    { area: 'extensibility', item: 'A new add-on or a new listener is a new class, and `CoffeeMachine` names neither.', weight: 15, lessonId: 'ocp' },
    { area: 'responsibilities', item: '`Inventory` owns the numbers, recipes own their parts, add-ons own their changes, and the machine coordinates.', weight: 10, lessonId: 'responsibilities' },
    { area: 'validation', item: 'Bad recipes fail when built, a short drink takes nothing, and oat milk refuses a drink with no milk.', weight: 10, lessonId: 'error-handling' },
    { area: 'encapsulation', item: 'Recipes are immutable, maps leave their classes read-only, and money is whole cents.', weight: 10, lessonId: 'minimizing-mutability' },
    { area: 'tests', item: 'Tests cover the shortfall, the stacking order, the threshold edge and a listener that leaves mid-alert.', weight: 10, lessonId: 'testing-design' },
    { area: 'time', item: 'Plain recipes brewing end to end before the add-ons and the alerts.', weight: 5, lessonId: 'time-pressure' },
  ],
};

export default problem;
