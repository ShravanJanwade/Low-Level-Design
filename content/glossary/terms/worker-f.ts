/** Module 2 terms from lessons 2.7 to 2.11: state diagrams, cohesion and coupling, value objects, Demeter, APIs. */
import type { GlossaryTerm } from '../../types';

const SD = 'state-diagrams';
const CC = 'cohesion-coupling';
const EV = 'entities-value-objects';
const TD = 'tell-dont-ask';

const terms: GlossaryTerm[] = [
  { id: 'initial-state', term: 'initial state', aliases: ['start state', 'initial pseudostate'], definition: 'The filled dot in a state diagram, with an arrow to the state every new object starts in.', category: 'uml', lessons: [SD] },
  { id: 'final-state', term: 'final state', aliases: ['end state', 'final states', 'end states', 'bullseye'], definition: "The bullseye in a state diagram. Once the object gets there, its life cycle is over and no event moves it again.", category: 'uml', lessons: [SD] },
  { id: 'self-transition', term: 'self-transition', aliases: ['self-transitions'], definition: 'A transition that leaves a state and comes straight back to it, usually to run an action.', category: 'uml', lessons: [SD] },
  { id: 'life-cycle', term: 'life cycle', aliases: ['lifecycle', 'life cycles'], definition: 'The states an object passes through from creation to its end, and the events that move it along.', category: 'ood', lessons: [SD] },
  { id: 'illegal-state-exception', term: 'IllegalStateException', definition: "Java's unchecked exception for a call made at the wrong time, such as an event the object's current state does not allow.", example: 'throw new IllegalStateException("Cannot brew an order that is PLACED");', category: 'java', lessons: [SD, 'public-api'] },
  { id: 'shotgun-surgery', term: 'shotgun surgery', definition: 'A smell where one change forces small edits in many classes, because one concern is spread across them.', category: 'ood', lessons: [CC, 'code-smells'] },
  { id: 'dependency-graph', term: 'dependency graph', aliases: ['dependency graphs'], definition: 'A picture of which classes use which: one box per class, and one arrow from each class to every class it uses.', category: 'ood', lessons: [CC] },
  { id: 'floating-point', term: 'floating point', aliases: ['floating-point', 'double', 'float'], definition: 'How double and float store numbers: in binary, so most decimal fractions, such as 0.1, are slightly off. Never use them for money.', example: 'System.out.println(1.10 + 1.10 + 1.10); // 3.3000000000000003', category: 'java', lessons: [EV] },
  { id: 'big-decimal', term: 'BigDecimal', definition: "Java's immutable type for exact decimal numbers, with rounding you choose. Build it from a String, not from a double.", example: 'new BigDecimal("1.10").setScale(2, RoundingMode.HALF_EVEN)', category: 'java', lessons: [EV] },
  { id: 'delegation', term: 'delegation', aliases: ['delegate', 'delegates', 'delegating'], definition: 'Handing a job to another object, usually one you hold in a field, instead of doing it yourself.', example: 'public void pay(long cents) { wallet.take(cents); }', category: 'ood', lessons: [TD] },
  { id: 'fluent-interface', term: 'fluent interface', aliases: ['fluent API', 'fluent APIs', 'fluent interfaces'], definition: 'An API whose calls return an object meant for the next call, so they read as one chain, like a stream pipeline.', example: 'orders.stream().filter(Order::isPaid).count()', category: 'java', lessons: [TD] },
  { id: 'public-surface', term: 'public surface', aliases: ['API surface', 'surface area'], definition: 'Everything a class makes public for other code to use. Each public method is a promise you must keep, so keep the surface small.', category: 'ood', lessons: ['public-api'] },
];

export default terms;
