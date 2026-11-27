import type { Problem, SequenceSpec, UmlDiagram } from '../../types';
import { unitFiles } from '../../java';
import { demoOutput, pickFiles, problemPart } from '../helpers';

const EXT = 'problems/shopping-cart-and-discounts';

/** The cart and its discounts, one stage per part. */
const diagram: UmlDiagram = {
  classes: [
    {
      id: 'cart',
      name: 'Cart',
      kind: 'class',
      x: 2,
      y: 2,
      fields: [{ visibility: '-', name: 'itemBySku', type: 'Map<String, LineItem>', isFinal: true }],
      methods: [
        { visibility: '+', name: 'add', params: 'product, quantity', returns: '' },
        { visibility: '+', name: 'changeQuantity', params: 'sku, quantity', returns: '' },
        { visibility: '+', name: 'remove', params: 'sku', returns: '' },
        { visibility: '+', name: 'items', params: '', returns: 'List<LineItem>' },
        { visibility: '+', name: 'itemCount', params: '', returns: 'int' },
        { visibility: '+', name: 'subtotalCents', params: '', returns: 'long' },
      ],
    },
    {
      id: 'lineItem',
      name: 'LineItem',
      kind: 'record',
      x: 6,
      y: 36,
      fields: [
        { visibility: '-', name: 'product', type: 'Product', isFinal: true },
        { visibility: '-', name: 'quantity', type: 'int', isFinal: true },
      ],
      methods: [{ visibility: '+', name: 'totalCents', params: '', returns: 'long' }],
    },
    {
      id: 'product',
      name: 'Product',
      kind: 'record',
      x: 6,
      y: 64,
      fields: [
        { visibility: '-', name: 'sku', type: 'String', isFinal: true },
        { visibility: '-', name: 'name', type: 'String', isFinal: true },
        { visibility: '-', name: 'category', type: 'Category', isFinal: true },
        { visibility: '-', name: 'priceCents', type: 'long', isFinal: true },
      ],
      methods: [],
    },
    {
      id: 'checkout',
      name: 'Checkout',
      kind: 'class',
      x: 52,
      y: 2,
      fields: [{ visibility: '-', name: 'discount', type: 'Discount', isFinal: true }],
      methods: [{ visibility: '+', name: 'total', params: 'cart: Cart', returns: 'Receipt' }],
    },
    {
      id: 'receipt',
      name: 'Receipt',
      kind: 'record',
      x: 52,
      y: 26,
      fields: [
        { visibility: '-', name: 'items', type: 'List<LineItem>', isFinal: true },
        { visibility: '-', name: 'subtotalCents', type: 'long', isFinal: true },
        { visibility: '-', name: 'savings', type: 'List<Saving>', isFinal: true },
      ],
      methods: [
        { visibility: '+', name: 'savedCents', params: '', returns: 'long' },
        { visibility: '+', name: 'totalCents', params: '', returns: 'long' },
      ],
    },
    {
      id: 'saving',
      name: 'Saving',
      kind: 'record',
      x: 56,
      y: 58,
      fields: [
        { visibility: '-', name: 'name', type: 'String', isFinal: true },
        { visibility: '-', name: 'cents', type: 'long', isFinal: true },
      ],
      methods: [],
    },
    {
      id: 'discount',
      name: 'Discount',
      kind: 'interface',
      x: 104,
      y: 2,
      fields: [{ visibility: '+', name: 'NONE', type: 'Discount', isStatic: true, isFinal: true }],
      methods: [{ visibility: '+', name: 'savingsOn', params: 'items', returns: 'List<Saving>', isAbstract: true }],
    },
    {
      id: 'percentOff',
      name: 'PercentOff',
      kind: 'class',
      x: 88,
      y: 30,
      fields: [
        { visibility: '-', name: 'percent', type: 'int', isFinal: true },
        { visibility: '-', name: 'thresholdCents', type: 'long', isFinal: true },
        { visibility: '-', name: 'appliesTo', type: 'ProductSpec', isFinal: true },
      ],
      methods: [],
    },
    {
      id: 'bogo',
      name: 'BuyOneGetOne',
      kind: 'class',
      x: 118,
      y: 30,
      fields: [{ visibility: '-', name: 'appliesTo', type: 'ProductSpec', isFinal: true }],
      methods: [],
    },
    {
      id: 'allOf',
      name: 'AllOf',
      kind: 'class',
      x: 148,
      y: 30,
      fields: [{ visibility: '-', name: 'parts', type: 'List<Discount>', isFinal: true }],
      methods: [],
    },
    {
      id: 'bestOf',
      name: 'BestOf',
      kind: 'class',
      x: 176,
      y: 30,
      fields: [{ visibility: '-', name: 'choices', type: 'List<Discount>', isFinal: true }],
      methods: [],
    },
    {
      id: 'spec',
      name: 'ProductSpec',
      kind: 'interface',
      x: 96,
      y: 58,
      fields: [],
      methods: [
        { visibility: '+', name: 'isSatisfiedBy', params: 'product', returns: 'boolean', isAbstract: true },
        { visibility: '+', name: 'and', params: 'other', returns: 'ProductSpec' },
        { visibility: '+', name: 'or', params: 'other', returns: 'ProductSpec' },
        { visibility: '+', name: 'not', params: '', returns: 'ProductSpec' },
        { visibility: '+', name: 'any', params: '', returns: 'ProductSpec', isStatic: true },
        { visibility: '+', name: 'inCategory', params: 'category', returns: 'ProductSpec', isStatic: true },
        { visibility: '+', name: 'sku', params: 'sku', returns: 'ProductSpec', isStatic: true },
      ],
    },
  ],
  relations: [
    { id: 'r-lines', from: 'cart', to: 'lineItem', kind: 'composition', label: 'itemBySku', toMultiplicity: '0..*', field: 'itemBySku' },
    { id: 'r-product', from: 'lineItem', to: 'product', kind: 'association', navigable: true, toMultiplicity: '1', field: 'product' },
    { id: 'r-totals', from: 'checkout', to: 'cart', kind: 'dependency', label: 'totals' },
    { id: 'r-discount', from: 'checkout', to: 'discount', kind: 'association', navigable: true, label: 'discount', toMultiplicity: '1', field: 'discount' },
    { id: 'r-creates', from: 'checkout', to: 'receipt', kind: 'dependency', label: 'creates' },
    { id: 'r-savings', from: 'receipt', to: 'saving', kind: 'association', navigable: true, label: 'savings', toMultiplicity: '0..*', field: 'savings' },
    { id: 'r-percent', from: 'percentOff', to: 'discount', kind: 'realization' },
    { id: 'r-bogo', from: 'bogo', to: 'discount', kind: 'realization' },
    { id: 'r-spec-percent', from: 'percentOff', to: 'spec', kind: 'association', navigable: true, label: 'appliesTo', toMultiplicity: '1', field: 'appliesTo' },
    { id: 'r-spec-bogo', from: 'bogo', to: 'spec', kind: 'association', navigable: true, toMultiplicity: '1', field: 'appliesTo' },
    { id: 'r-allof', from: 'allOf', to: 'discount', kind: 'realization' },
    { id: 'r-bestof', from: 'bestOf', to: 'discount', kind: 'realization' },
  ],
  stages: [
    {
      caption: 'Part 1: a Cart keeps one immutable LineItem per product, in the order first added, and totals in long cents.',
      add: ['cart', 'lineItem', 'product', 'r-lines', 'r-product'],
      focus: ['cart'],
    },
    {
      caption: 'Part 2: every coupon rule is a Discount, each picks its items with a ProductSpec, and Checkout knows only the interface.',
      add: ['checkout', 'receipt', 'saving', 'discount', 'percentOff', 'bogo', 'spec', 'r-totals', 'r-discount', 'r-creates', 'r-savings', 'r-percent', 'r-bogo', 'r-spec-percent', 'r-spec-bogo'],
      focus: ['discount', 'spec'],
    },
    {
      caption: 'Part 3: AllOf and BestOf are Discounts that hold a List<Discount>, so stacks and choices nest, and Checkout does not change.',
      add: ['allOf', 'bestOf', 'r-allof', 'r-bestof'],
      focus: ['allOf', 'bestOf'],
    },
  ],
};

/** Pricing the demo cart with the shop's rule: the deals together, or 10% off, whichever saves more. */
const checkoutSequence: SequenceSpec = {
  participants: [
    { id: 'till', label: 'till', kind: 'actor' },
    { id: 'checkout', label: 'checkout: Checkout' },
    { id: 'rule', label: 'rule: BestOf' },
    { id: 'deals', label: 'deals: AllOf' },
    { id: 'bakery', label: 'bakery: BuyOneGetOne' },
    { id: 'ten', label: 'tenPercent: PercentOff' },
  ],
  messages: [
    {
      from: 'till',
      to: 'checkout',
      label: 'total(cart)',
      kind: 'sync',
      caption: 'The till asks for a receipt. Checkout reads the cart’s lines and its subtotal, 3,470 cents, and changes nothing in the cart.',
    },
    {
      from: 'checkout',
      to: 'rule',
      label: 'savingsOn(items)',
      kind: 'sync',
      caption: 'Checkout knows only the Discount interface. The object it holds is the shop’s whole rule: the deals together, or 10% off.',
    },
    {
      from: 'rule',
      to: 'deals',
      label: 'savingsOn(items)',
      kind: 'sync',
      caption: 'BestOf asks its first choice, the stack of deals, for its savings.',
    },
    {
      from: 'deals',
      to: 'bakery',
      label: 'savingsOn(items)',
      kind: 'sync',
      caption: 'AllOf asks each of its parts in turn, always with the original prices. The bakery deal frees one of the three croissants.',
    },
    {
      from: 'bakery',
      to: 'deals',
      label: 'Bakery deal: 325',
      kind: 'return',
      caption: 'It answers with one named saving. The stack then asks the drinks deal the same way, and gets 285 cents, 20% of the lattes.',
    },
    {
      from: 'deals',
      to: 'rule',
      label: '325 + 285',
      kind: 'return',
      caption: 'The two savings come to 610 cents, well under the subtotal, so the stack trims nothing.',
    },
    {
      from: 'rule',
      to: 'ten',
      label: 'savingsOn(items)',
      kind: 'sync',
      caption: 'BestOf asks its second choice, the 10% coupon.',
    },
    {
      from: 'ten',
      to: 'rule',
      label: '10% off: 347',
      kind: 'return',
      caption: 'Every product matches, and 3,470 cents is over the $25.00 threshold, so the coupon saves 347 cents.',
    },
    {
      from: 'rule',
      to: 'checkout',
      label: '325 + 285',
      kind: 'return',
      caption: '610 beats 347, so BestOf returns the stack’s two savings. Had they tied, the first choice would have won.',
    },
    {
      from: 'checkout',
      to: 'till',
      label: 'receipt: total 2,860',
      kind: 'return',
      caption: 'Checkout checks that the savings fit inside the subtotal and returns the receipt: $34.70, less $6.10, is $28.60.',
    },
  ],
};

const parts = [
  problemPart('shopping-cart-and-discounts', 1, diagram, {
    requirement: 'Part 1: a cart holds products and their quantities, and adds up its subtotal in cents.',
    brief: `Build \`Cart\` in \`shoppingcart.cart\` and finish the \`LineItem\` record in \`shoppingcart.model\`. \`Product\`, a record of a [[sku|stock-keeping unit (SKU)]], a name, a \`Category\` and a price in cents, is given along with \`Category\`; leave both as they are. The tests call:

- \`new LineItem(Product product, int quantity)\`: a quantity below 1 throws \`IllegalArgumentException\`, and a null product throws \`NullPointerException\`. \`long totalCents()\` is the price times the quantity: 3 croissants at 325 cents are 975.
- \`new Cart()\`, then \`add(Product product, int quantity)\`: a new product gets a new line, and the same product again adds to its line's quantity. A quantity below 1, or a different product with a SKU already in the cart, throws \`IllegalArgumentException\` and changes nothing.
- \`changeQuantity(String sku, int quantity)\` replaces the quantity, and zero removes the line. \`remove(String sku)\` takes the line out. Both throw \`IllegalArgumentException\` for a SKU that is not in the cart, and a negative quantity is refused too.
- \`List<LineItem> items()\`: the lines in the order their products were first added, as a list callers cannot change.
- \`int itemCount()\`, every unit counted, and \`long subtotalCents()\`, every line's total added up.

Totals never wrap around: a price times a quantity, or a sum, too large for a \`long\` throws \`ArithmeticException\`, which \`Math.multiplyExact\` and \`Math.addExact\` do for you. Design checks make sure no money is a \`float\` or a \`double\` and that every field of \`Cart\` is private.`,
    hints: [
      'One map from SKU to `LineItem` answers most of these questions in a single lookup. Which `Map` remembers the order in which its keys were first added?',
      '`LineItem` is a record, so a line never changes: to add units, build a new `LineItem` with the new quantity and put it back under the same SKU. Check the quantity in the record’s compact constructor, and the cart gets that check for free.',
      'A `LinkedHashMap` keeps insertion order, and `put` on an existing key keeps the key’s place. Return `List.copyOf(map.values())` from `items()`, and add up totals with `Math.addExact` so an overflow throws.',
    ],
    solutionNotes:
      '`Cart` keeps one `LinkedHashMap` from SKU to `LineItem`: a lookup finds a product’s line, and the map’s insertion order is the order the receipt prints. Lines are immutable records, so a new quantity replaces the line rather than changing it, and `items()` hands out a copy. Money stays in `long` cents, and `Math.multiplyExact` and `Math.addExact` turn an overflow into an exception instead of a wrong total.',
    openFirst: 'shoppingcart/cart/Cart.java',
  }),
  problemPart('shopping-cart-and-discounts', 2, diagram, {
    requirement: 'Part 2: the shop runs coupon rules: a percentage off once the qualifying items reach a threshold, and buy one get one free.',
    brief: `Discounts arrive. Two types are given, and you leave them as they are: \`Discount\`, whose one method is \`List<Saving> savingsOn(List<LineItem> items)\` and whose constant \`Discount.NONE\` saves nothing, and \`Saving\`, a record of a name and at least one cent.

\`ProductSpec\`, \`PercentOff\`, \`BuyOneGetOne\`, \`Checkout\` and \`Receipt\` have stubs. The tests call:

- \`ProductSpec\`, a rule about products: \`isSatisfiedBy(Product)\`, the combinators \`and\`, \`or\` and \`not\`, and the factories \`any()\`, \`inCategory(Category)\` and \`sku(String)\`. "Bakery, but not sourdough" is \`inCategory(BAKERY).and(sku("BAK-SOU").not())\`.
- \`new PercentOff(String name, int percent, long thresholdCents, ProductSpec appliesTo)\`: once the matching lines come to at least the threshold, it saves that percentage of their total, rounded to the nearest cent, [[round-half-up|half up]]: 10% of 1,995 cents is 200, and 10% of 1,994 is 199. The percent must be from 1 to 100 and the threshold at least 0, or \`IllegalArgumentException\`.
- \`new BuyOneGetOne(String name, ProductSpec appliesTo)\`: every second unit of each matching product is free. Units pair within one product only, so a croissant and a loaf never pair, and an odd unit pays full price.
- A discount answers with one \`Saving\` under its own name, or with an empty list when it saves nothing, including a saving that rounds to zero.
- \`new Checkout(Discount discount)\` and \`Receipt total(Cart cart)\`: the receipt holds the cart's lines, the subtotal and the discount's savings, with \`savedCents()\` and \`totalCents()\`. Its lists cannot be changed, the cart stays as it was, and a discount that claims more than the subtotal throws \`IllegalStateException\`.

A design check makes sure \`Checkout\` names only the \`Discount\` interface, never \`PercentOff\` or \`BuyOneGetOne\`, because the shop chooses the offer when it builds the checkout. The part 1 rules still hold.`,
    hints: [
      'Write the combinators of `ProductSpec` as lambdas: `and` returns `product -> isSatisfiedBy(product) && other.isSatisfiedBy(product)`. The three factories are one-line lambdas too.',
      'In `PercentOff`, add up the totals of the matching lines first, because that one number decides both the threshold and the saving. Half-up rounding in whole cents is `(matching * percent + 50) / 100`.',
      '`BuyOneGetOne` saves `quantity / 2` units at the product’s price on every matching line. In `Checkout.total`, build the `Receipt` from `cart.items()`, `cart.subtotalCents()` and `discount.savingsOn(items)`, then refuse savings above the subtotal; the receipt’s compact constructor copies its lists.',
    ],
    solutionNotes:
      'Each coupon rule is a class behind `Discount`, the [[strategy-pattern|Strategy pattern]], and `Checkout` holds whichever rule the shop chose, with `Discount.NONE` as a [[null-object-pattern|null object]] when no offer runs. Rules pick their items with a `ProductSpec`, the [[specification-pattern|Specification pattern]], so "bakery, but not sourdough" is a combination of small rules rather than an if inside a discount. A rule answers with named `Saving`s, which is exactly what the receipt prints.',
    openFirst: 'shoppingcart/discount/PercentOff.java',
  }),
  problemPart('shopping-cart-and-discounts', 3, diagram, {
    requirement: 'Part 3: some campaigns stack their discounts, others give only the best one, and the shop wants to mix the two.',
    brief: `Two rules that combine rules arrive with stubs: \`AllOf\` and \`BestOf\` in \`shoppingcart.discount\`. Both implement \`Discount\` and hold their parts as \`Discount\`s, so either one can sit inside the other. \`Checkout\` must not change. The tests call:

- \`new AllOf(List<Discount> parts)\` stacks: every saving of every part, in order, each worked out on the cart's own prices, not on prices another part already cut. The savings never add up to more than the subtotal: the saving that would pass it is trimmed to what is left, and any after it are dropped.
- \`new BestOf(List<Discount> choices)\` gives only the savings of the choice that saves the most in all. A tie goes to the choice listed first, and when nothing applies it saves nothing.
- An empty \`AllOf\` or \`BestOf\` saves nothing. Each keeps a copy of its list, so changing the list afterwards changes nothing, and a null list or a null element throws \`NullPointerException\`.

Take 3 croissants, a sourdough loaf, 3 lattes and 2 bottles of milk, $34.70 in all. Stacking 10% off ($3.47), the bakery deal ($3.25) and 20% off drinks ($2.85) saves $9.57, the best of the three saves $3.47, and \`BestOf\` of an \`AllOf(bakery, drinks)\` and the 10% coupon saves $6.10. A design check makes sure both composites implement \`Discount\` and keep their parts as \`Discount\`s.`,
    hints: [
      'Both classes are a `Discount` that holds `Discount`s, so a part can itself be an `AllOf` or a `BestOf`. Keep the parts with `List.copyOf(parts)`, which also refuses nulls.',
      '`BestOf` asks each choice for its savings, adds them up, and keeps the first choice with the largest total. Compare with `>` rather than `>=`, and the first choice wins a tie.',
      'In `AllOf`, start with the subtotal of the lines as the room left. Add each part’s savings in order, trimming a saving to the room left with `Math.min`, and stop once the room reaches zero, since a `Saving` must be at least one cent.',
    ],
    solutionNotes:
      '`AllOf` and `BestOf` are the [[composite-pattern|Composite pattern]]: each is a `Discount` made of `Discount`s, so a campaign is a tree of rules, and `Checkout` still sees one `Discount`. Stacking adds up savings worked out on the same prices and trims at the subtotal, so a receipt can never go below zero. Choosing compares whole stacks, which is how "the deals together, or 10% off, whichever is better" becomes one nested object.',
    openFirst: 'shoppingcart/discount/AllOf.java',
  }),
];

const solution = parts[parts.length - 1]!.solution;

const problem: Problem = {
  id: 'shopping-cart-and-discounts',
  number: 8,
  title: 'Shopping cart and discounts',
  tier: 1,
  flagship: false,
  styles: ['CD', 'PM'],
  minutes: 60,
  prompt: 'Build the shopping cart for an online shop, and the discounts it runs. Customers add and remove items, and checkout shows what they pay after any money off.',
  askTheInterviewer: [
    {
      q: 'How should money be stored, and how do percentages round?',
      answer: 'Whole cents. Round a percentage saving to the nearest cent, half up.',
      importance: 'mustAsk',
      why: 'It rules out [[floating-point|floating point]] and fixes one rounding rule, so every amount is `long` cents and the half-up rule lives in one place.',
    },
    {
      q: 'Which discounts do you run today?',
      answer: 'A percentage off once the qualifying items reach a threshold, and buy one get one free. Marketing will invent more.',
      importance: 'mustAsk',
      why: 'Two rules now and "more will come" mark a [[variation-point|variation point]]: a `Discount` interface with one class per rule.',
    },
    {
      q: 'Can a customer get several discounts on one order?',
      answer: 'Some campaigns stack their discounts, and others give only the best one. Marketing decides per campaign, and sometimes mixes the two.',
      importance: 'mustAsk',
      why: 'Stacking and best-of are rules made of rules, and they must nest, which is what the [[composite-pattern|Composite pattern]] gives you.',
    },
    {
      q: 'Which items does a discount apply to?',
      answer: 'A category, a single product, or combinations such as "bakery, but not sourdough".',
      importance: 'mustAsk',
      why: 'Product rules that combine with and, or and not are the [[specification-pattern|Specification pattern]], so each discount takes a rule instead of its own filtering code.',
    },
    {
      q: 'When discounts stack, does each one apply to the price the others left?',
      answer: 'No. Every discount works on the original prices, and the savings add up.',
      importance: 'useful',
      why: 'It keeps each rule independent of the order of the others, so a stack is a sum with a cap rather than a sequence.',
    },
    {
      q: 'Can the savings ever be more than the order costs?',
      answer: 'Never. The total stops at zero.',
      importance: 'useful',
      why: 'A stack must trim its last saving at the subtotal, and the checkout should refuse any rule that claims more.',
    },
    {
      q: 'Does buy one get one pair different products?',
      answer: 'No: two of the same product. A croissant and a loaf do not pair.',
      importance: 'useful',
      why: 'It fixes the arithmetic: `quantity / 2` free units on each line, so an odd unit pays full price.',
    },
    {
      q: 'Is a threshold on the whole cart, or on the items the discount covers?',
      answer: 'On the items it covers: 20% off drinks over $10.00 counts only the drinks.',
      importance: 'useful',
      why: 'One filtered total then drives both the threshold and the saving, so a big bakery order cannot unlock a drinks deal.',
    },
    {
      q: 'What should the receipt show?',
      answer: 'Every line, the subtotal, each saving by name, and the total.',
      importance: 'useful',
      why: 'It makes a saving a named [[value-object|value object]], so a discount answers with savings rather than a bare number.',
    },
    {
      q: 'What happens when the same product is added twice?',
      answer: 'Its line’s quantity grows. The cart keeps one line per product, in the order each was first added.',
      importance: 'useful',
      why: 'One map keyed by SKU that remembers insertion order, a [[linked-hash-map|LinkedHashMap]], answers both rules.',
    },
    {
      q: 'Do customers share a cart, or check out at the same time?',
      answer: 'Each customer has their own cart, but many checkouts run at once.',
      importance: 'useful',
      why: 'A cart is not shared, so it needs no lock. The discount rules are shared by every checkout, which is safe only while they are [[immutable]].',
    },
    {
      q: 'What colour should the checkout button be?',
      answer: 'Any colour you like.',
      importance: 'irrelevant',
      why: 'The button is presentation. Nothing in the cart or the discounts depends on it.',
    },
  ],
  parts,
  walkthrough: {
    requirements: {
      functional: [
        'Add products to a cart, change quantities and remove lines, keeping one line per product in the order each was first added.',
        'Total the cart in whole cents, refusing a total too large for a `long`.',
        'Apply coupon rules, a percentage off matching items above a threshold and buy one get one free, each choosing its items with product rules.',
        'Stack several discounts, or give only the best one, and nest the two, without the savings ever passing the subtotal.',
        'Print a receipt with every line, the subtotal, each saving by name and the total.',
      ],
      nonFunctional: [
        'Extensible: a new coupon rule is a new `Discount` class and a new way of combining rules is a new composite, while `Checkout` never changes.',
        'Money is `long` cents everywhere, with one rounding rule: half up, to the cent.',
        'In-memory, with immutable values and rules, so receipts can be kept and rules shared, and the tests repeat exactly.',
      ],
      outOfScope: [
        'Taking payment, taxes and shipping.',
        'Coupon codes that customers type, customer accounts, and limits on how often a coupon is used.',
        'Stock levels, and keeping carts across sessions.',
      ],
    },
    useCases: [
      'A customer adds three croissants and a latte, changes the latte to three, and sees the subtotal.',
      'The shop runs 10% off orders of $25.00 or more, and a $34.70 basket saves $3.47.',
      'A campaign stacks the bakery deal and 20% off drinks, and the receipt lists both savings.',
      'The shop’s rule gives the deals together or 10% off, whichever saves more, and the customer gets $6.10 off.',
    ],
    api: [
      {
        signature: 'void add(Product product, int quantity)',
        description: 'Adds units to the product’s line, or a new line. Throws IllegalArgumentException for a quantity below 1 or a different product with the same SKU.',
      },
      {
        signature: 'void changeQuantity(String sku, int quantity)',
        description: 'Replaces a line’s quantity, and zero removes the line. Throws IllegalArgumentException for a SKU not in the cart or a negative quantity.',
      },
      { signature: 'long subtotalCents()', description: 'Every line’s total added up. Throws ArithmeticException rather than wrap around.' },
      { signature: 'List<Saving> savingsOn(List<LineItem> items)', description: "Discount's one method: the named savings a rule gives on these lines, or an empty list." },
      {
        signature: 'Receipt total(Cart cart)',
        description: "Checkout's method: the lines, the subtotal and the savings, with the cart unchanged. Throws IllegalStateException if the discount claims more than the subtotal.",
      },
      { signature: 'boolean isSatisfiedBy(Product product)', description: "ProductSpec's one rule; and, or and not combine rules into new ones." },
      { signature: 'AllOf(List<Discount> parts)', description: 'A stack: every part’s savings, worked out on the same prices, capped at the subtotal.' },
      { signature: 'BestOf(List<Discount> choices)', description: 'Only the savings of the choice that saves the most; a tie goes to the first one listed.' },
    ],
    entities: [
      { name: 'Cart', why: 'One line per product, in the order each was first added. It owns the subtotal.' },
      { name: 'LineItem', why: 'An immutable product and quantity, with its own total.' },
      { name: 'Product', why: 'A SKU, a name, a category and a price in cents.' },
      { name: 'Checkout', why: 'Prices a cart with the one `Discount` the shop chose.' },
      { name: 'Receipt', why: 'The lines, the subtotal and the named savings, with the total worked out.' },
      { name: 'Discount', why: 'The variation point: one method from lines to savings. `Discount.NONE` is the rule for no offer.' },
      { name: 'Saving', why: 'One named amount off, as the receipt prints it.' },
      { name: 'ProductSpec', why: 'A rule about products that combines with and, or and not, so discounts can pick their items.' },
      { name: 'PercentOff', why: 'A percentage off the matching items once they reach a threshold.' },
      { name: 'BuyOneGetOne', why: 'Every second unit of a matching product free.' },
      { name: 'AllOf', why: 'A stack of discounts, capped at the subtotal.' },
      { name: 'BestOf', why: 'The best of several discounts, by total saving.' },
    ],
    diagram,
    patternsUsed: [
      {
        pattern: 'Strategy',
        why: 'Every coupon rule is a class behind `Discount`, and `Checkout` holds whichever one the shop chose. A new rule, such as the mix-and-match extension, is a new class, and a design check keeps `Checkout` from naming any of them.',
      },
      {
        pattern: 'Specification',
        why: '`ProductSpec` turns "which items count" into an object with one yes-or-no method, plus `and`, `or` and `not`. Discounts take a spec instead of filtering lines themselves, so "bakery, but not sourdough" needs no new code.',
      },
      {
        pattern: 'Composite',
        why: '`AllOf` and `BestOf` are `Discount`s made of `Discount`s, so stacks and choices nest to any depth while `Checkout` still sees one object. The shop’s rule, the deals together or 10% off, is one tree of five `Discount` objects.',
      },
      {
        pattern: 'Null Object',
        why: '`Discount.NONE` saves nothing, so a checkout with no offer running needs no null check, and an empty `AllOf` or `BestOf` behaves the same way.',
      },
      {
        pattern: 'Value Object',
        why: '`Product`, `LineItem`, `Saving` and `Receipt` are immutable [[record|records]], so a receipt can be kept and printed later, and one cart’s lines can go through any number of rules without copies.',
      },
      {
        pattern: 'Static Factory Method',
        why: '`ProductSpec.inCategory(BAKERY)` and `ProductSpec.sku("BAK-SOU")` say what they build and hide the lambdas behind them.',
      },
    ],
    patternsNotUsed: [
      {
        pattern: 'Decorator',
        why: 'A coupon that ends at midnight, or a cap on one coupon, would wrap a discount in another with the same interface. Nothing in the three parts needs that; the expiring-coupon extension adds it.',
      },
      {
        pattern: 'Chain of Responsibility',
        why: 'Applying discounts one after another, each on the price the last one left, would be a chain. The shop works every rule out on the original prices, so a stack is a sum, not a chain.',
      },
      {
        pattern: 'Singleton',
        why: 'Rules and checkouts are small immutable objects. A static instance would stop the tests, and the shop, from running different campaigns side by side.',
      },
      {
        pattern: 'Builder',
        why: 'A fluent builder could assemble a campaign, but `new AllOf(List.of(...))` already reads as the rule it is, and every rule has at most four constructor arguments.',
      },
    ],
    sequence: checkoutSequence,
    solution,
    solutionNotes: {
      'shoppingcart/cart/Cart.java:12': 'A LinkedHashMap: one lookup finds a product’s line, and its insertion order is the receipt’s order.',
      'shoppingcart/cart/Cart.java:28': 'Lines are immutable records, so adding units replaces the line, and put keeps the line in its original place.',
      'shoppingcart/cart/Cart.java:52': 'A copy callers cannot change, so nobody edits the cart behind its back.',
      'shoppingcart/model/LineItem.java:17': 'multiplyExact throws instead of wrapping around to a negative total.',
      'shoppingcart/discount/Discount.java:10': 'A null object: the rule for no offer is a real discount that saves nothing, so Checkout never checks for null.',
      'shoppingcart/discount/PercentOff.java:32': 'The spec chooses the items, so the same class serves the whole cart or one shelf.',
      'shoppingcart/discount/PercentOff.java:36': 'One filtered total decides both the threshold and the saving.',
      'shoppingcart/discount/PercentOff.java:39': 'Half-up rounding in whole cents: add 50 before dividing by 100, with exact arithmetic so nothing overflows quietly.',
      'shoppingcart/discount/BuyOneGetOne.java:23': 'Integer division pairs the units of one line, so an odd unit pays full price.',
      'shoppingcart/spec/ProductSpec.java:14': 'A combinator returns a new spec, so rules compose without new classes.',
      'shoppingcart/checkout/Checkout.java:12': 'One Discount, whatever the campaign: a single rule, a stack, or a tree of both.',
      'shoppingcart/checkout/Checkout.java:23': 'The checkout checks the rule’s answer, so a buggy rule cannot produce a negative total.',
      'shoppingcart/checkout/Receipt.java:11': 'The compact constructor copies the lists, so a receipt stays as it was printed.',
      'shoppingcart/discount/AllOf.java:12': 'The parts are Discounts, so a part can itself be a stack or a best-of.',
      'shoppingcart/discount/AllOf.java:23': 'Every part sees the same lines at their original prices, so the order of the parts decides only which saving gets trimmed.',
      'shoppingcart/discount/AllOf.java:27': 'The cap: a saving is trimmed to the room left under the subtotal.',
      'shoppingcart/discount/BestOf.java:24': 'A strict comparison, so on a tie the choice listed first keeps its place.',
      'shoppingcart/Main.java:38': 'The shop’s real rule as one object: the best of a stack and a single coupon.',
    },
    demoOutput: demoOutput('shopping-cart-and-discounts-p3'),
    concurrency: `**What is shared.** Nothing in the three parts runs on more than one thread. A cart belongs to one customer, so it needs no lock, and a checkout is a calculation over the cart's lines that changes nothing it reads.

**What would be shared.** The shop's rules: one \`Checkout\` and its tree of discounts serve every customer at once. They are safe to share because they are [[immutable]]: every field is \`final\`, the composites keep [[defensive-copy|defensive copies]] of their lists, and \`savingsOn\` writes nothing but its own local variables, so two threads can price two carts through the same rules at the same moment.

**What would need a guard.** A cart shared by two devices on one account, such as a phone and a laptop, would be [[shared-mutable-state|shared mutable state]]. Guard its map with one lock per cart, and have \`items()\` copy the lines under that lock, so a checkout always prices a consistent [[snapshot]]. A coupon that may be used only a fixed number of times would need an [[atomicity|atomic]] check-and-decrement, because two checkouts could both see the last use left.`,
    edgeCases: [
      'The same product added twice: one line, with the quantities added.',
      'A different product with a SKU already in the cart: IllegalArgumentException, and the cart is unchanged.',
      'A quantity changed to zero removes the line, and a negative one is refused.',
      'Percent off below its threshold, or a saving that rounds to zero cents: no saving at all, rather than a line of zero.',
      'Buy one get one with one croissant and one loaf: nothing is free, because units pair only within a product.',
      'Stacked savings that would pass the subtotal: the last one is trimmed, and the total is exactly zero.',
      'Two choices that save the same: the one listed first wins.',
      'A discount that claims more than the subtotal: IllegalStateException from the checkout.',
      'A total too large for a long: ArithmeticException instead of a wrong number.',
    ],
    testsExplained: [
      {
        test: 'stacking adds up the savings of every discount that applies',
        proves: 'A stack collects every part’s saving, in order and by name, so the receipt lists all three offers.',
      },
      {
        test: 'best-of keeps only the discount that saves the most',
        proves: 'A choice compares totals and returns one rule’s savings, never a mix of several.',
      },
      {
        test: 'stacked savings never take the total below zero',
        proves: 'The cap holds: 60% and 50% off a $6.50 order save exactly $6.50.',
      },
      {
        test: 'the cap trims the last saving so the receipt still adds up',
        proves: 'The saving that crosses the subtotal is cut to what is left and later ones are dropped, so the savings on the receipt add up to its subtotal.',
      },
      {
        test: 'composites nest: the best of a stack and a single offer',
        proves: 'A `BestOf` can hold an `AllOf`, because both are just `Discount`s, and the shop’s real rule prices correctly.',
      },
      {
        test: 'a tie goes to the discount listed first',
        proves: 'The tie-break is deterministic, so the same cart always gets the same receipt.',
      },
      {
        test: 'a percentage saving is rounded to the nearest cent, half up',
        proves: 'The rounding rule is exact in whole cents: 1,995 cents at 10% saves 200, and 1,994 saves 199.',
      },
      {
        test: 'buy one get one pairs units of the same product only',
        proves: 'A croissant and a loaf do not make a pair, so the rule counts units per line.',
      },
      {
        test: "a composite's parts cannot change after it is built",
        proves: 'Both composites copy their lists, so clearing the caller’s list later cannot change a campaign that is already running.',
      },
      {
        test: 'Checkout names only the Discount interface, never a concrete discount',
        proves: 'An ArchUnit rule shows new offers plug in without editing `Checkout`.',
      },
      {
        test: 'AllOf and BestOf are Discounts that hold their parts as Discounts, so they nest',
        proves: 'A reflection check that the composites implement `Discount` and keep `Discount` fields, the shape that makes nesting possible.',
      },
    ],
    extensions: [
      {
        whatIf: 'What if the bakery deal becomes mix and match: any two bakery items, the cheaper one free?',
        change:
          'Add one class, `CheapestFree`, another `Discount`. It sorts the matching lines from the dearest unit down and makes every second unit free, or every third for "3 for 2", so a loaf and a croissant now pair. `Main` builds it in place of `BuyOneGetOne`, and `Checkout`, `AllOf` and `BestOf` take it as they are, which is the [[open-closed-principle|Open/Closed Principle]] at work. In the demo, the bakery saving grows from $3.25 to $6.50, and the shop’s rule now gives $9.35 off.',
        before: pickFiles(solution, ['shoppingcart/Main.java']),
        after: unitFiles(`${EXT}/ext-cheapest-free`, { only: ['CheapestFree.java', 'Main.java'] }),
      },
      {
        whatIf: 'What if the 10% coupon runs only until midnight on November 30?',
        change:
          'Wrap it. `Expiring` is a `Discount` that holds another `Discount`, an end instant and a `Clock`, and it saves what the wrapped rule saves until the clock reaches the end. That is the [[decorator-pattern|Decorator pattern]], and the injected [[clock]] lets the demo and the tests choose the moment. No rule changes, and after midnight `BestOf` falls back to the next best offer, the bakery deal.',
        before: pickFiles(solution, ['shoppingcart/Main.java']),
        after: unitFiles(`${EXT}/ext-expiring`, { only: ['Expiring.java', 'Main.java'] }),
      },
    ],
    complexity: [
      { operation: 'add, changeQuantity and remove', time: 'O(1) on average: one LinkedHashMap lookup', space: 'O(1)' },
      { operation: 'subtotalCents and items, with L lines', time: 'O(L)', space: 'O(L) for the copy that items returns' },
      { operation: 'checkout through a tree of D discounts', time: 'O(D × L): every rule scans the lines once', space: 'O(D) for the savings' },
    ],
    mistakes: [
      'Money as `double` dollars. Most decimal fractions are not exact in binary, so totals drift by a cent; keep `long` cents and one rounding rule.',
      'An if-else chain over coupon types inside `Checkout`. Every new campaign then edits the checkout and its tests.',
      'Applying stacked discounts one after another on reduced prices when the shop means the original prices, or the other way round. Ask, then make the rule explicit.',
      'Letting stacked savings pass the subtotal, so a receipt shows a negative total.',
      'Pairing buy-one-get-one units across different products, so a loaf comes free with a croissant.',
      'Returning the cart’s own map or list, so a caller can change a line behind the cart’s back.',
      'Checking `product.category()` inside each discount instead of taking a `ProductSpec`, so every new combination of items means new code.',
    ],
    levelSignals: [
      {
        level: 'entry',
        signals: [
          'The cart totals in `long` cents, merges a repeated product into one line and refuses bad quantities with clear exceptions.',
          'Both coupon rules work, and the rounding matches the rule the interviewer gave.',
        ],
      },
      {
        level: 'mid',
        signals: [
          'Discounts sit behind one interface, `Checkout` never names a concrete rule, and items are chosen with product rules that combine.',
          'Asks whether discounts stack or compete, and whether they work on the original or the reduced prices.',
        ],
      },
      {
        level: 'senior',
        signals: [
          'Makes stacking and best-of composites of the same interface, so campaigns nest, and caps the savings at the subtotal.',
          'Explains why the immutable rules are safe for every checkout at once, and where a coupon with limited uses would need an atomic update.',
        ],
      },
    ],
  },
  followUps: [
    {
      q: 'How would you add a new kind of coupon, such as three for the price of two?',
      a: 'Write one new class that implements `Discount`, and wire it in `Main`. `Checkout`, `AllOf` and `BestOf` never change, because they know only the interface; the mix-and-match extension does exactly this.',
    },
    {
      q: 'What if one discount should apply to the price another one left, such as 10% off after the bakery deal?',
      a: 'Then order matters, and a stack becomes a sequence. Give each rule what the earlier rules already took, for example a `Sequence` composite that passes the running total along, and make the order part of the campaign. Tell the interviewer you are changing the contract of `Discount`, because every rule now sees more than the lines.',
    },
    {
      q: 'Two checkouts price two carts with the same rules at the same moment. Is that safe?',
      a: 'Yes, because every rule is immutable: final fields, copied lists, and a `savingsOn` that writes only its own local variables. Nothing shared is written, so nothing can race. A coupon limited to a number of uses would change that, and its counter would need an atomic update.',
    },
    {
      q: 'How would you make a coupon expire?',
      a: 'Wrap it in an `Expiring` discount with an end instant and an injected `Clock`, the Decorator pattern. The coupon’s own rule does not change, and the tests choose the time.',
    },
    {
      q: 'How would you cap a coupon at $5.00 off?',
      a: 'Another wrapper: a `Capped` discount trims the savings of the rule it holds to the cap, the same way `AllOf` trims at the subtotal.',
    },
    {
      q: 'Why is `Discount.NONE` better than passing null?',
      a: 'A null discount makes every caller check for it, and one forgotten check is a `NullPointerException` at the till. `NONE` is a real discount that saves nothing, so `Checkout` has one path.',
    },
    {
      q: 'How would the receipt explain why a discount did not apply?',
      a: 'Let rules answer with a richer result, savings plus reasons such as "drinks come to $4.75, under the $10.00 threshold", and let the composites pass the reasons up. The till can then print them under the total.',
    },
  ],
  rubric: [
    { area: 'correctness', item: 'Totals, both coupon rules, the rounding, stacking with its cap, and best-of with its tie-break behave as the parts describe.', weight: 25, lessonId: 'testing-demoing' },
    { area: 'extensibility', item: 'A new coupon rule or way of combining rules is a new class, and `Checkout` names only the `Discount` interface.', weight: 15, lessonId: 'encapsulate-what-varies' },
    { area: 'patterns', item: 'Strategy for the rules, Specification for choosing items and Composite for stacking and best-of, each for a reason the parts give.', weight: 15, lessonId: 'composite' },
    { area: 'validation', item: 'Bad quantities, SKU clashes, bad percentages and an over-generous discount fail fast with clear exceptions.', weight: 10, lessonId: 'error-handling' },
    { area: 'encapsulation', item: 'The cart’s map is private, `items()` and the receipt hand out copies, and lines and savings are immutable records.', weight: 10, lessonId: 'encapsulation' },
    { area: 'responsibilities', item: 'The cart holds lines, each rule works out only its own savings, and `Checkout` assembles the receipt.', weight: 10, lessonId: 'responsibilities' },
    { area: 'naming', item: 'Names such as `savingsOn`, `PercentOff` and `AllOf` read like the shop’s own rules.', weight: 5, lessonId: 'naming' },
    { area: 'tests', item: 'Tests pin the rounding, the cap and the tie-break in exact cents, and `Main` prints a receipt for every rule.', weight: 10, lessonId: 'testing-demoing' },
  ],
};

export default problem;
