import type { PatternEntry } from '../types';
import { unitFiles } from '../java';
import { specificationDiagram } from '../lessons/specification-interpreter';

export const specificationPattern: PatternEntry = {
  id: 'specification',
  name: 'Specification',
  family: 'behavioral',
  intent: 'Turn each business rule into a small object with one yes-or-no method, so rules can be named, reused and combined with and, or and not.',
  analogy: 'Shop filters such as "brand is Northside" and "price under $100" are separate rules that you tick to combine; nobody builds a page for every combination.',
  lessonId: 'specification-interpreter',
  diagram: specificationDiagram,
  skeleton: unitFiles('lessons/lesson-7-11-specification-interpreter/example', { only: ['Specification.java', 'And.java', 'Not.java', 'PriceBelow.java'] }),
  useWhen: [
    'Filter or eligibility rules combine in many ways.',
    'The same rule is needed for filtering, validating and explaining.',
    'New rules keep arriving and should not edit existing code.',
  ],
  avoidWhen: [
    'There is one fixed filter in one place; a lambda is enough.',
    'Rules never combine; a plain method reads better.',
  ],
  inTheJdk: [
    { api: '`java.util.function.Predicate`', explanation: 'One yes-or-no method, `test`, with `and`, `or`, `negate` and `Predicate.not` to combine predicates.' },
    { api: '`Collection.removeIf` and `Stream.filter`', explanation: 'Both take a predicate built from smaller ones, so the rule is chosen at the call site.' },
  ],
  lookAlikes: [
    { pattern: 'Strategy', difference: 'A strategy is one swappable algorithm; a specification is a yes-or-no rule designed to be combined with others.' },
    { pattern: 'Composite', difference: 'And, Or and Not specifications are Composite applied to rules; Specification adds the meaning of each rule and the combinators.' },
    { pattern: 'Interpreter', difference: 'Interpreter reads rules from text into a tree; Specification is the tree of rule objects, which code can also build directly.' },
  ],
  problems: ['Shopping cart and discounts', 'Rule engine', 'Task manager', 'Library management', 'Food delivery', 'In-memory file system', 'In-memory database'],
};

export default specificationPattern;
