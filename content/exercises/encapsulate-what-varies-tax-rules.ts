import type { Exercise } from '../types';
import { exerciseBundle } from '../java';

const bundle = exerciseBundle('encapsulate-what-varies-tax-rules');

export const encapsulateWhatVariesTaxRulesExercise: Exercise = {
  id: 'encapsulate-what-varies-tax-rules',
  kind: 'refactor',
  title: 'Isolate tax rules that differ by country',
  minutes: 20,
  openFirst: 'dailygrind/tax/Checkout.java',
  lessonId: 'encapsulate-what-varies',
  brief: `Daily Grind's online shop sells mugs and grinders to Germany, the UK and the US. \`Checkout\` totals an order and writes the receipt's tax line, and every country's tax rule is mixed into two switches. Japan is next. Isolate what varies:

- implement \`TaxRules.forCountry(String)\`: return a \`TaxRule\` for "DE", "UK" and "US" that matches what \`Checkout\` does today, and throw \`IllegalArgumentException\` for any other code;
- add Japan, "JP": a 10% consumption tax that is already inside the shelf price, labeled "includes consumption tax 10%";
- give \`Checkout\` a public constructor that takes a \`TaxRule\`, keep the rule in a field, and delegate to it, so \`Checkout\` names no country and no concrete rule;
- keep \`new Checkout("DE")\` working: it should look the rule up once and keep the rule, not the code.

Leave \`TaxRule.java\` as it is. Rates are simplified: real VAT has reduced rates, and US sales tax depends on the state and city.`,
  starter: bundle.starter,
  visibleTests: bundle.visibleTests,
  hiddenTests: bundle.hiddenTests,
  designChecks: bundle.designChecks,
  unchangedFiles: bundle.meta.unchangedFiles,
  solution: bundle.solution,
  mainClass: bundle.meta.mainClass ?? 'dailygrind.tax.Main',
  hints: [
    'Look at what really differs between the countries. Germany, the UK and Japan all have a tax that is already inside the price, at different rates; the US adds its tax on top. That is two behaviors and four rates, not four behaviors.',
    'Write two small classes that implement `TaxRule`: `IncludedTax(String name, int percent)` and `AddedTax(String name, int basisPoints)`. Move the `includedTax` and `addedTax` arithmetic from `Checkout` into them. Then `TaxRules` can keep an unmodifiable `Map<String, TaxRule>` from country code to rule.',
    'In `Checkout`, replace the `countryCode` field with `private final TaxRule rule`. The new constructor stores it; the old one becomes `this(TaxRules.forCountry(countryCode))`. `totalCents` returns `rule.totalCents(...)`, and `taxLine` builds `rule.label() + ": " + rule.taxCents(...) + " cents"`.',
  ],
  solutionNotes: `The knowledge that varies by country now has exactly one home. Each kind of tax is a small class behind \`TaxRule\`: \`IncludedTax\` for VAT-style taxes already inside the price, and \`AddedTax\` for sales tax added at checkout. The rates are data, so Germany, the UK and Japan share one class with different numbers, and \`TaxRules\` is the only place that maps country codes to rules.

\`Checkout\` kept only the stable part: it asks its rule for the numbers and formats the tax line the same way for every country. Japan was one line in \`TaxRules\`, and the design checks confirm that any \`TaxRule\` plugs into \`Checkout\` without it knowing a single country.`,
  testLessons: {
    'dailygrind.tax.TaxRulesTest': 'encapsulate-what-varies',
    'dailygrind.tax.TaxRulesHiddenTest': 'encapsulate-what-varies',
    'dailygrind.tax.TaxRuleDesignTest': 'encapsulate-what-varies',
  },
  diagram: {
    classes: [
      {
        id: 'checkout',
        name: 'Checkout',
        kind: 'class',
        x: 2,
        y: 5,
        fields: [{ visibility: '-', name: 'rule', type: 'TaxRule', isFinal: true }],
        methods: [
          { visibility: '+', name: 'totalCents', params: 'shelfPriceCents: long', returns: 'long' },
          { visibility: '+', name: 'taxLine', params: 'shelfPriceCents: long', returns: 'String' },
        ],
      },
      {
        id: 'rules',
        name: 'TaxRules',
        kind: 'class',
        x: 58,
        y: 2,
        fields: [],
        methods: [{ visibility: '+', name: 'forCountry', params: 'code: String', returns: 'TaxRule', isStatic: true }],
      },
      {
        id: 'rule',
        name: 'TaxRule',
        kind: 'interface',
        x: 26,
        y: 18,
        fields: [],
        methods: [
          { visibility: '+', name: 'taxCents', params: 'shelfPriceCents: long', returns: 'long', isAbstract: true },
          { visibility: '+', name: 'totalCents', params: 'shelfPriceCents: long', returns: 'long', isAbstract: true },
          { visibility: '+', name: 'label', params: '', returns: 'String', isAbstract: true },
        ],
      },
      {
        id: 'included',
        name: 'IncludedTax',
        kind: 'class',
        x: 2,
        y: 36,
        fields: [{ visibility: '-', name: 'percent', type: 'int', isFinal: true }],
        methods: [],
      },
      {
        id: 'added',
        name: 'AddedTax',
        kind: 'class',
        x: 50,
        y: 36,
        fields: [{ visibility: '-', name: 'basisPoints', type: 'int', isFinal: true }],
        methods: [],
      },
    ],
    relations: [
      { id: 'r-rule', from: 'checkout', to: 'rule', kind: 'association', navigable: true, label: 'rule', toMultiplicity: '1' },
      { id: 'r-lookup', from: 'rules', to: 'rule', kind: 'dependency', label: 'creates' },
      { id: 'r-included', from: 'included', to: 'rule', kind: 'realization' },
      { id: 'r-added', from: 'added', to: 'rule', kind: 'realization' },
    ],
  },
};

export default encapsulateWhatVariesTaxRulesExercise;
