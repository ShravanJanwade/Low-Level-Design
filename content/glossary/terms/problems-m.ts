/** Terms from the problem bank: hotel booking, car rental, food delivery and ride sharing (problems 22 to 25). */
import type { GlossaryTerm } from '../../types';

const terms: GlossaryTerm[] = [
  {
    id: 'overbooking',
    term: 'overbooking',
    aliases: ['overbook', 'overbooked', 'overbooking limit', 'overbooking limits'],
    definition: 'Selling a few more rooms or seats than exist, betting that some guests cancel. A limit caps how many extra may be sold.',
    example: 'sellable.put(type, count + overbookingLimit);',
    category: 'ood',
    lessons: [],
  },
];

export default terms;
