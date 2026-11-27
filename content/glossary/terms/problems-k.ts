/** Terms from the problem bank: the ATM and the shopping cart with discounts. */
import type { GlossaryTerm } from '../../types';

const terms: GlossaryTerm[] = [
  {
    id: 'denomination',
    term: 'denomination',
    aliases: ['denominations', 'note denomination'],
    definition: 'The face value of a note or coin, such as a $20 note. An ATM holds a stock of each denomination it pays out.',
    example: 'enum Denomination { FIFTY, TWENTY, TEN }',
    category: 'ood',
    lessons: [],
  },
  {
    id: 'joint-account',
    term: 'joint account',
    aliases: ['joint accounts'],
    definition: 'One bank account with two or more cards, so two people can spend the same money, under the same limits, at the same time.',
    category: 'ood',
    lessons: [],
  },
  {
    id: 'backtracking',
    term: 'backtracking',
    aliases: ['backtrack', 'backtracks'],
    definition: 'Searching by trying a choice and, when it leads nowhere, undoing it and trying the next one, until something works or nothing is left.',
    category: 'ood',
    lessons: [],
  },
  {
    id: 'sku',
    term: 'stock-keeping unit (SKU)',
    aliases: ['SKU', 'SKUs', 'stock-keeping unit', 'stock keeping unit'],
    definition: 'The code a shop gives each product it sells, such as BAK-CRO for a croissant, so two products never share an identity.',
    example: 'new Product("BAK-CRO", "Croissant", Category.BAKERY, 325)',
    category: 'ood',
    lessons: [],
  },
  {
    id: 'round-half-up',
    term: 'round half up',
    aliases: ['half up', 'half-up', 'half-up rounding', 'rounding half up'],
    definition: 'A rounding rule: a value exactly halfway between two whole units goes to the larger one, so 199.5 cents becomes 200.',
    example: 'long cents = (matchingCents * percent + 50) / 100;',
    category: 'java',
    lessons: [],
  },
  {
    id: 'discount-stacking',
    term: 'discount stacking',
    aliases: ['stacking', 'stacked discounts', 'stack discounts', 'stacks discounts'],
    definition: 'Giving a customer several discounts on one order and adding up their savings, instead of choosing only the best one.',
    category: 'ood',
    lessons: [],
  },
];

export default terms;
