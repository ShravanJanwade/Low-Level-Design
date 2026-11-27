import type { DecisionNode } from '../types';

/** A first guess at a pattern, from what the design is struggling with. Reusable by any lesson. */
export const whichPatternTree: DecisionNode = {
  id: 'struggle',
  question: 'What is the design struggling with?',
  options: [
    {
      label: 'Creating objects',
      next: {
        id: 'creating',
        question: 'What makes creating it hard?',
        options: [
          {
            label: 'Many options',
            next: {
              id: 'builder',
              recommendation: 'Builder',
              reason: 'A drink with a size, milk, shots and syrups would need a constructor for every combination. A builder collects the parts one call at a time and checks them once, in build().',
            },
          },
          {
            label: 'Choosing a class',
            next: {
              id: 'factory-method',
              recommendation: 'Factory Method',
              reason: 'Callers should not name concrete classes, so one method decides which class to create. When a whole family must match, such as cups, lids and sleeves of one brand, group those methods into an Abstract Factory.',
            },
          },
        ],
      },
    },
    {
      label: 'Wrapping objects',
      next: {
        id: 'wrapping',
        question: 'What should the wrapper do?',
        options: [
          {
            label: 'Change the interface',
            next: {
              id: 'adapter',
              recommendation: 'Adapter',
              reason: 'A supplier’s class has the wrong methods for your code. The adapter translates each call into theirs, and each answer back into yours.',
            },
          },
          {
            label: 'Add behavior',
            next: {
              id: 'decorator',
              recommendation: 'Decorator',
              reason: 'Extra behavior, such as a surcharge on a price, wraps the object behind the same interface, and layers can stack in any order.',
            },
          },
          {
            label: 'Control access',
            next: {
              id: 'proxy',
              recommendation: 'Proxy',
              reason: 'Same interface and same answers, but the proxy decides whether and when the real object is called: caching, lazy loading or a permission check.',
            },
          },
        ],
      },
    },
    {
      label: 'Varying behavior',
      next: {
        id: 'behavior',
        question: 'What should the behavior depend on?',
        options: [
          {
            label: 'The caller’s choice',
            next: {
              id: 'strategy',
              recommendation: 'Strategy',
              reason: 'The caller or the configuration picks a rule, such as this week’s promotion, and hands it in. The object never switches rules by itself.',
            },
          },
          {
            label: 'The object’s state',
            next: {
              id: 'state',
              recommendation: 'State',
              reason: 'The object switches its own behavior as events arrive, such as an order going from placed to paid to ready.',
            },
          },
          {
            label: 'A queued request',
            next: {
              id: 'command',
              recommendation: 'Command',
              reason: 'Each request becomes an object that can wait in a queue, run later, be logged, or be undone.',
            },
          },
        ],
      },
    },
  ],
};
