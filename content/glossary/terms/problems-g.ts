/** Terms from problem writer G's problems: chess, snake game, hotel booking, car rental, food delivery and ride sharing. */
import type { GlossaryTerm } from '../../types';

const terms: GlossaryTerm[] = [
  {
    id: 'algebraic-notation',
    term: 'standard algebraic notation',
    aliases: ['algebraic notation', 'chess notation'],
    definition: 'The usual way to write chess moves: a piece letter, an x for a capture and the target square, such as Nf3, exd5 or Qxf7#.',
    category: 'ood',
    lessons: [],
  },
  {
    id: 'pin',
    term: 'pin',
    aliases: ['pinned', 'pinned piece', 'pins'],
    definition: 'In chess, a piece that may not leave the line between an enemy attacker and its own king, because moving would expose the king.',
    category: 'ood',
    lessons: [],
  },
];

export default terms;
