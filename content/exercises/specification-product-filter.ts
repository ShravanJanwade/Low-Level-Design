import type { Exercise } from '../types';
import { exerciseBundle } from '../java';

const bundle = exerciseBundle('specification-product-filter');

export const specificationProductFilterExercise: Exercise = {
  id: 'specification-product-filter',
  kind: 'kata',
  title: 'Filter products with composed rules, then from text',
  minutes: 15,
  openFirst: 'dailygrind/shop/Specification.java',
  lessonId: 'specification-interpreter',
  brief: `Daily Grind's web shop sells brewing gear, and shoppers filter it by brand and price. \`InStock\` is a finished rule; finish the rest:

- in \`Specification\`, make \`and(other)\`, \`or(other)\` and \`not()\` return **new** rules that combine this rule with the other one, leaving both unchanged;
- make \`PriceBelow\` accept a product that costs less than \`limitCents\`;
- make \`BrandIs\` accept a product of its brand, ignoring capitals.

Then run the tests: \`RuleParser\` (already written, and not to be changed) reads \`price < 100 AND brand = "Northside"\` into a tree of your rule objects, with prices in whole dollars, and \`Shop\` filters by whatever rule it is given.`,
  starter: bundle.starter,
  visibleTests: bundle.visibleTests,
  hiddenTests: bundle.hiddenTests,
  designChecks: bundle.designChecks,
  unchangedFiles: bundle.meta.unchangedFiles,
  solution: bundle.solution,
  mainClass: bundle.meta.mainClass ?? 'dailygrind.shop.Main',
  hints: [
    'Start with the two leaf rules, modeled on `InStock`: `PriceBelow` returns `product.priceCents() < limitCents`, and `BrandIs` returns `product.brand().equalsIgnoreCase(brand)`.',
    '`Specification` has a single abstract method, so a lambda is a specification. In `and`, return `candidate -> isSatisfiedBy(candidate) && other.isSatisfiedBy(candidate)`; inside a default method, `isSatisfiedBy` is called on the rule that `and` was called on.',
    '`or` is the same with `||`, and `not` returns `candidate -> !isSatisfiedBy(candidate)`. None of them changes a field; each builds a new rule, which is why combining rules leaves the originals unchanged.',
  ],
  solutionNotes: `Each combinator returns a lambda that captures the rules it combines, so \`and\`, \`or\` and \`not\` build a tree of small rule objects without changing any of them. Because they are default methods on the interface, every rule, including ones written next year, can be combined without extra code.

\`RuleParser\` never needed to change: it builds the tree by calling your \`PriceBelow\`, \`BrandIs\` and the combinators, which is the Interpreter pattern at work. Each leaf is a terminal expression, each combination a nonterminal one, and calling \`isSatisfiedBy\` on the root evaluates the whole sentence. Notice that AND binds tighter than OR in the text because the parser handles it one level deeper. Named classes such as \`And\` with a \`toString\` would let each rule explain itself, which is the main thing a lambda gives up.`,
  testLessons: {
    'dailygrind.shop.ProductRulesTest': 'specification-interpreter',
    'dailygrind.shop.ProductRulesHiddenTest': 'specification-interpreter',
    'dailygrind.shop.SpecificationDesignTest': 'specification-interpreter',
  },
  diagram: {
    classes: [
      {
        id: 'spec',
        name: 'Specification',
        kind: 'interface',
        typeParams: 'T',
        x: 26,
        y: 0,
        fields: [],
        methods: [
          { visibility: '+', name: 'isSatisfiedBy', params: 'T', returns: 'boolean', isAbstract: true },
          { visibility: '+', name: 'and', params: 'other', returns: 'Specification<T>' },
          { visibility: '+', name: 'or', params: 'other', returns: 'Specification<T>' },
          { visibility: '+', name: 'not', params: '', returns: 'Specification<T>' },
        ],
      },
      { id: 'price', name: 'PriceBelow', kind: 'record', x: 2, y: 24, fields: [{ visibility: '-', name: 'limitCents', type: 'long', isFinal: true }], methods: [] },
      { id: 'brand', name: 'BrandIs', kind: 'record', x: 28, y: 24, fields: [{ visibility: '-', name: 'brand', type: 'String', isFinal: true }], methods: [] },
      { id: 'stock', name: 'InStock', kind: 'record', x: 52, y: 24, fields: [], methods: [] },
      {
        id: 'parser',
        name: 'RuleParser',
        kind: 'class',
        x: 66,
        y: 2,
        fields: [],
        methods: [{ visibility: '+', name: 'parse', params: 'String', returns: 'Specification<Product>', isStatic: true }],
      },
    ],
    relations: [
      { id: 'r-price', from: 'price', to: 'spec', kind: 'realization' },
      { id: 'r-brand', from: 'brand', to: 'spec', kind: 'realization' },
      { id: 'r-stock', from: 'stock', to: 'spec', kind: 'realization' },
      { id: 'builds', from: 'parser', to: 'spec', kind: 'dependency', label: 'builds' },
    ],
  },
};

export default specificationProductFilterExercise;
