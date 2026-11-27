import type { PatternEntry } from '../types';
import { unitFiles } from '../java';
import { nullObjectDiagram } from '../lessons/null-object-optional';

export const nullObjectPattern: PatternEntry = {
  id: 'null-object',
  name: 'Null Object',
  family: 'behavioral',
  intent: 'Replace a missing collaborator with an object of the same interface whose behavior is neutral, so callers never need to check for null.',
  analogy: 'A place card at a wedding table holds an empty seat, so waiters serve the table without stopping to ask whether each seat is real.',
  lessonId: 'null-object-optional',
  diagram: nullObjectDiagram,
  skeleton: unitFiles('lessons/lesson-7-12-null-object-optional/example', { only: ['LoyaltyCard.java', 'NoCard.java', 'Customer.java', 'Checkout.java'] }),
  useWhen: [
    'A collaborator is often missing, and doing nothing is the right behavior.',
    'The same null check appears in several classes.',
    'You want the missing case to live in one place.',
  ],
  avoidWhen: [
    'Absence is an error that must be reported; fail fast instead.',
    'Callers need to react differently to absence; return Optional.',
  ],
  inTheJdk: [
    { api: '`OutputStream.nullOutputStream()` and `Writer.nullWriter()`', explanation: 'Streams that accept every write and discard it, available since Java 11.' },
    { api: '`Collections.emptyList()`', explanation: 'An empty list instead of null, so callers can loop without a check.' },
  ],
  lookAlikes: [
    { pattern: 'Strategy', difference: 'A null object is often one more strategy, the one that does nothing; Strategy is about choosing among real behaviors.' },
    { pattern: 'Singleton', difference: 'A stateless null object can be shared as one instance, but Singleton is about guaranteeing one instance, not about standing in for absence.' },
    { pattern: 'Proxy', difference: 'A proxy stands in front of a real object and forwards to it; a null object stands in for no object and forwards nothing.' },
  ],
  problems: ['Shopping cart and discounts', 'Logger framework'],
};

export default nullObjectPattern;
