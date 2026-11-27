/** Terms from the problem bank: the parking lot, the vending machine and the elevator system. */
import type { GlossaryTerm } from '../../types';

const terms: GlossaryTerm[] = [
  {
    id: 'best-fit',
    term: 'best fit',
    aliases: ['best-fit', 'best-fit allocation', 'best fit allocation'],
    definition: 'An allocation rule that gives each request the smallest free slot it fits, so larger slots stay free for larger requests.',
    example: 'freeSpots.stream().filter(spot -> type.fits(spot.size())).min(BY_SIZE);',
    category: 'ood',
    lessons: [],
  },
  {
    id: 'snapshot',
    term: 'snapshot',
    aliases: ['snapshots'],
    definition: 'A copy of some state taken at one moment, safe to read or send later while the original keeps changing.',
    example: 'FreeSpots update = freeSpotsNow(); // taken inside the lock',
    category: 'concurrency',
    lessons: [],
  },
  {
    id: 'look-scheduling',
    term: 'LOOK scheduling',
    aliases: ['LOOK', 'LOOK algorithm', 'LOOK scheduler'],
    definition: 'An elevator rule: keep serving stops in the current direction, and turn back only when none are left ahead.',
    category: 'ood',
    lessons: [],
  },
  {
    id: 'scan-scheduling',
    term: 'SCAN scheduling',
    aliases: ['SCAN', 'SCAN algorithm', 'elevator algorithm'],
    definition: 'An elevator rule: sweep to the end of the shaft in one direction, serving stops on the way, then sweep back.',
    category: 'ood',
    lessons: [],
  },
  {
    id: 'simulation-tick',
    term: 'tick',
    aliases: ['ticks', 'simulation tick'],
    definition: 'One step of a simulated clock. Code that moves time only in ticks behaves the same on every run, so its tests are exact.',
    example: 'building.step(); // one tick: every car moves a floor or works its doors',
    category: 'testing',
    lessons: [],
  },
];

export default terms;
