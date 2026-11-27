/** Module 7 terms from lessons 7.4 to 7.8: State, Template Method, Chain of Responsibility, Iterator, Mediator. */
import type { GlossaryTerm } from '../../types';

const TM = 'template-method';
const COR = 'chain-of-responsibility';
const IT = 'iterator';
const MED = 'mediator';

const terms: GlossaryTerm[] = [
  {
    id: 'mediator-pattern',
    term: 'Mediator pattern',
    aliases: ['Mediator', 'mediators'],
    definition: 'Objects send messages through one central object, the mediator, instead of referring to each other, so their coordination rules live in one place.',
    example: 'hub.drinkDone(12);',
    category: 'patterns',
    lessons: [MED],
  },
  {
    id: 'colleague',
    term: 'colleague',
    aliases: ['colleagues'],
    definition: 'In the Mediator pattern, one of the objects that talk through the mediator. It knows the mediator and none of the other colleagues.',
    category: 'patterns',
    lessons: [MED],
  },
  {
    id: 'iterator-pattern',
    term: 'Iterator pattern',
    aliases: ['Iterator', 'iterators'],
    definition: 'A separate object walks a collection one element at a time, so callers can visit every element without knowing how they are stored.',
    example: 'for (Ticket ticket : rail) { ... }',
    category: 'patterns',
    lessons: [IT, 'collections'],
  },
  {
    id: 'iterable',
    term: 'Iterable',
    aliases: ['Iterable<T>'],
    definition: 'The Java interface whose one abstract method, iterator(), lets any class that implements it be walked with a for-each loop.',
    example: 'public final class TicketRail implements Iterable<Ticket>',
    category: 'java',
    lessons: [IT],
  },
  {
    id: 'cursor',
    term: 'cursor',
    aliases: ['cursors'],
    definition: 'The position an iterator keeps between calls, such as the index of the next element, so each call to next() moves one step on.',
    category: 'patterns',
    lessons: [IT],
  },
  {
    id: 'chain-of-responsibility',
    term: 'Chain of Responsibility pattern',
    aliases: ['Chain of Responsibility', 'chain of responsibility'],
    definition: 'A request passes along a chain of handlers; each one handles it or passes it on, so the sender never picks the receiver.',
    example: 'head.then(new StockCheck(soldOut)).then(new Kitchen());',
    category: 'patterns',
    lessons: [COR],
  },
  {
    id: 'handler',
    term: 'handler',
    aliases: ['handlers'],
    definition: 'An object that receives a request, an event or an error and deals with it; in a chain, it answers or passes the request on.',
    category: 'patterns',
    lessons: [COR],
  },
  {
    id: 'middleware',
    term: 'middleware',
    definition: 'Code that sits in a pipeline between a request and its final handler, doing one concern such as logging or checks, then passing it on.',
    category: 'patterns',
    lessons: [COR],
  },
  {
    id: 'hook-method',
    term: 'hook method',
    aliases: ['hook', 'hooks', 'hook methods'],
    definition: 'A step in a template method with a default body, often empty, that subclasses may override to add or change behavior at that point.',
    example: 'protected boolean wantsMilk() { return false; }',
    category: 'patterns',
    lessons: [TM],
  },
  {
    id: 'hollywood-principle',
    term: 'Hollywood Principle',
    aliases: ["don't call us, we'll call you"],
    definition: '"Don’t call us, we’ll call you": a base class or framework calls your code at fixed points, instead of your code calling it.',
    category: 'patterns',
    lessons: [TM],
  },
];

export default terms;
