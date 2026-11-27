import type { Exercise } from '../types';
import { exerciseBundle } from '../java';

const bundle = exerciseBundle('srp-split-invoice');

export const srpSplitInvoiceExercise: Exercise = {
  id: 'srp-split-invoice',
  kind: 'refactor',
  title: 'Split Invoice into calculation, formatting and storage',
  minutes: 15,
  openFirst: 'dailygrind/invoices/Invoice.java',
  lessonId: 'srp',
  brief: `Daily Grind sends catering invoices to offices, and \`Invoice\` does three jobs: it prices itself (\`subtotalCents\`, \`taxCents\`, \`totalCents\`), lays itself out (\`format\`) and saves itself (\`saveTo\`). The accountant, the designer and whoever runs storage all edit the same file. Give each job its own class:

- implement \`InvoiceCalculator\`: the subtotal, 8% tax rounded to the nearest cent, and the total;
- implement \`InvoiceFormatter\`: the same text \`Invoice.format()\` prints today, with every number taken from the calculator it is given;
- implement \`InvoiceRepository\`: \`save\`, \`findByNumber\` and \`count\`, keeping invoices in memory;
- remove the pricing, formatting and saving methods from \`Invoice\`, so it holds only its number, customer and lines, and update \`Main\` to use the three new classes.

The visible tests check each new class. The design checks confirm that \`Invoice\` keeps only its data and that each new class stays out of the others' jobs.`,
  starter: bundle.starter,
  visibleTests: bundle.visibleTests,
  hiddenTests: bundle.hiddenTests,
  designChecks: bundle.designChecks,
  solution: bundle.solution,
  mainClass: bundle.meta.mainClass ?? 'dailygrind.invoices.Main',
  hints: [
    'Start with `InvoiceCalculator`: cut `subtotalCents`, `taxCents` and `totalCents` out of `Invoice`, paste them in, give each an `Invoice invoice` parameter, and move the `TAX_PERCENT` constant with them.',
    'Move `format()` and `money()` into `InvoiceFormatter`. Where the old code called `subtotalCents()`, ask the calculator instead: `calculator.subtotalCents(invoice)`. Give `InvoiceRepository` a private `Map<String, Invoice>` keyed by invoice number.',
    'Delete `saveTo` and the other moved methods from `Invoice`, then fix `Main`: one calculator, a formatter that uses it, and a repository. If you like, turn `Invoice` into a record; its accessors are exactly `number()`, `customer()` and `lines()`.',
  ],
  solutionNotes: `Each class now has one reason to change. A new tax rule edits \`InvoiceCalculator\`, a new layout edits \`InvoiceFormatter\`, and moving to a database rewrites \`InvoiceRepository\`. \`Invoice\` is plain data, so the solution makes it a record; a final class with getters works just as well.

The formatter asks the calculator for every number instead of keeping its own copy of the tax rule, so the printed total and the calculated total can never disagree. Some teams keep the plain subtotal on \`Invoice\`, since it needs nothing but the invoice's own lines; the tax rules are what the accountant changes, so they get their own class either way.`,
  testLessons: {
    'dailygrind.invoices.InvoiceTest': 'srp',
    'dailygrind.invoices.InvoiceHiddenTest': 'srp',
    'dailygrind.invoices.InvoiceDesignTest': 'srp',
  },
  diagram: {
    classes: [
      {
        id: 'formatter',
        name: 'InvoiceFormatter',
        kind: 'class',
        x: 2,
        y: 2,
        fields: [{ visibility: '-', name: 'calculator', type: 'InvoiceCalculator', isFinal: true }],
        methods: [{ visibility: '+', name: 'format', params: 'invoice: Invoice', returns: 'String' }],
      },
      {
        id: 'calculator',
        name: 'InvoiceCalculator',
        kind: 'class',
        x: 58,
        y: 2,
        fields: [{ visibility: '-', name: 'TAX_PERCENT', type: 'int', isStatic: true, isFinal: true }],
        methods: [
          { visibility: '+', name: 'subtotalCents', params: 'invoice: Invoice', returns: 'long' },
          { visibility: '+', name: 'taxCents', params: 'invoice: Invoice', returns: 'long' },
          { visibility: '+', name: 'totalCents', params: 'invoice: Invoice', returns: 'long' },
        ],
      },
      {
        id: 'invoice',
        name: 'Invoice',
        kind: 'record',
        x: 2,
        y: 28,
        fields: [
          { visibility: '-', name: 'number', type: 'String', isFinal: true },
          { visibility: '-', name: 'customer', type: 'String', isFinal: true },
          { visibility: '-', name: 'lines', type: 'List<InvoiceLine>', isFinal: true },
        ],
        methods: [],
      },
      {
        id: 'repository',
        name: 'InvoiceRepository',
        kind: 'class',
        x: 58,
        y: 28,
        fields: [{ visibility: '-', name: 'invoices', type: 'Map<String, Invoice>', isFinal: true }],
        methods: [
          { visibility: '+', name: 'save', params: 'invoice: Invoice', returns: 'void' },
          { visibility: '+', name: 'findByNumber', params: 'number: String', returns: 'Optional<Invoice>' },
          { visibility: '+', name: 'count', params: '', returns: 'int' },
        ],
      },
      {
        id: 'line',
        name: 'InvoiceLine',
        kind: 'record',
        x: 2,
        y: 54,
        fields: [
          { visibility: '-', name: 'description', type: 'String', isFinal: true },
          { visibility: '-', name: 'unitPriceCents', type: 'long', isFinal: true },
          { visibility: '-', name: 'quantity', type: 'int', isFinal: true },
        ],
        methods: [{ visibility: '+', name: 'amountCents', params: '', returns: 'long' }],
      },
    ],
    relations: [
      { id: 'r-calculator', from: 'formatter', to: 'calculator', kind: 'association', navigable: true, label: 'calculator', toMultiplicity: '1' },
      { id: 'r-invoices', from: 'repository', to: 'invoice', kind: 'association', navigable: true, label: 'invoices', toMultiplicity: '*' },
      { id: 'r-lines', from: 'invoice', to: 'line', kind: 'composition', toMultiplicity: '*' },
    ],
  },
};

export default srpSplitInvoiceExercise;
