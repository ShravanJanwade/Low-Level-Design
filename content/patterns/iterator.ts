import type { PatternEntry } from '../types';
import { unitFiles } from '../java';
import { ticketRailDiagram } from '../lessons/iterator';

export const iteratorPattern: PatternEntry = {
  id: 'iterator',
  name: 'Iterator',
  family: 'behavioral',
  intent: 'Let callers walk a collection one element at a time through a separate cursor object, without seeing how the elements are stored.',
  analogy: 'A remote’s next-channel button gives you the next channel without showing how the channels are stored, and every remote keeps its own place.',
  lessonId: 'iterator',
  diagram: ticketRailDiagram,
  skeleton: unitFiles('lessons/lesson-7-7-iterator/example', { only: ['TicketRail.java', 'Ticket.java'] }),
  useWhen: [
    'You write your own collection, such as a ring buffer, a tree or a playlist.',
    'The storage may change later, and callers should not notice.',
    'Items should arrive one at a time instead of all at once.',
  ],
  avoidWhen: [
    'A List already holds the items; return an unmodifiable view instead.',
    'Callers need indexes, a size or random access.',
    'Callers mostly filter and transform; offer a stream instead.',
  ],
  inTheJdk: [
    { api: '`Iterable` and the for-each loop', explanation: 'The compiler turns a for-each loop over any Iterable into iterator(), hasNext() and next() calls.' },
    { api: '`ArrayList.iterator()`', explanation: 'A fail-fast iterator: change the list other than through the iterator and the next call throws ConcurrentModificationException.' },
  ],
  lookAlikes: [
    { pattern: 'Composite', difference: 'A Composite is a tree of objects; an iterator is often how you walk that tree, one node at a time.' },
    { pattern: 'Visitor', difference: 'A visitor applies an operation to every element of a structure; an iterator only hands the elements out and leaves the work to the caller.' },
  ],
  problems: ['LRU cache', 'In-memory pub-sub', 'In-memory file system'],
};

export default iteratorPattern;
