/** Terms from problem writer E's problems: tic-tac-toe, library management, snake and ladder, coffee machine, logger framework, shopping cart. */
import type { GlossaryTerm } from '../../types';

const terms: GlossaryTerm[] = [
  {
    id: 'anti-diagonal',
    term: 'anti-diagonal',
    aliases: ['anti-diagonals'],
    definition: 'The diagonal from the top-right corner to the bottom-left one. Its cells have row + column = N - 1 on an N-by-N board.',
    category: 'ood',
    lessons: [],
  },
];

export default terms;
