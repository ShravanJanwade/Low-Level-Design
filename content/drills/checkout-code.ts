import type { UmlBuilderTask } from '../types';
import strategyLesson, { strategyDiagram } from '../lessons/strategy';

/** Code to diagram, members included, using the Strategy lesson's verified checkout code. */
const drill: UmlBuilderTask = {
  id: 'drill-checkout-code',
  title: 'Draw the diagram for the checkout code',
  prompt:
    'Read the four classes below and draw their class diagram, members included. Write members in UML style, one per line: `- pricing: PricingStrategy` for a field and `+ apply(subtotalCents: long): long` for a method. A constructor has no return type.',
  given: strategyLesson.beforeAfter.after.filter((f) => !f.path.endsWith('Test.java')),
  checkMembers: true,
  target: { classes: strategyDiagram.classes, relations: strategyDiagram.relations },
  hints: {
    holds: 'Checkout keeps its PricingStrategy in a field and uses it on every call: an association.',
    strategy: 'PricingStrategy is declared with `interface`, so its card is an interface.',
  },
};

export default drill;
