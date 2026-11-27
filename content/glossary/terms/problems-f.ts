/** Terms from problem writer F's problems: task manager, traffic signal controller, notification service, hit counter, LFU cache and ATM. */
import type { GlossaryTerm } from '../../types';

const terms: GlossaryTerm[] = [
  {
    id: 'stable-sort',
    term: 'stable sort',
    aliases: ['stable sorting', 'stable sorts'],
    definition: 'A sort that keeps items it ranks equal in their original order. List.sort and sorting an ordered stream are both stable in Java.',
    category: 'java',
    lessons: ['collections'],
  },
  {
    id: 'circular-buffer',
    term: 'circular buffer',
    aliases: ['circular buffers', 'ring buffer', 'ring buffers'],
    definition: 'A fixed-size array whose index wraps from the last slot back to the first, so new data overwrites the oldest.',
    example: 'int slot = Math.floorMod(second, buckets.length);',
    category: 'java',
    lessons: ['collections'],
  },
];

export default terms;
