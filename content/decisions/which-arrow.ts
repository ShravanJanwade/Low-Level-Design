import type { DecisionNode } from '../types';

/** Choosing the arrow between two classes in a class diagram. Reusable by any lesson. */
export const whichArrowTree: DecisionNode = {
  id: 'kind-of',
  question: 'Is one class a kind of the other?',
  options: [
    {
      label: 'Yes',
      next: {
        id: 'parent-interface',
        question: 'Is the parent an interface?',
        options: [
          {
            label: 'Yes',
            next: {
              id: 'realization',
              recommendation: 'Realization',
              reason: 'A dashed line with a hollow triangle at the interface. In Java this is `implements`.',
            },
          },
          {
            label: 'No',
            next: {
              id: 'inheritance',
              recommendation: 'Inheritance',
              reason: 'A solid line with a hollow triangle at the parent class. In Java this is `extends`.',
            },
          },
        ],
      },
    },
    {
      label: 'No',
      next: {
        id: 'keeps-field',
        question: 'Does one keep the other in a field?',
        options: [
          {
            label: 'No',
            next: {
              id: 'dependency',
              recommendation: 'Dependency',
              reason: 'It only uses the other class inside a method: a parameter, a local variable or a return type. A dashed line with an open arrowhead.',
            },
          },
          {
            label: 'Yes',
            next: {
              id: 'ownership',
              question: 'Who owns the object in that field?',
              options: [
                {
                  label: 'The whole',
                  next: {
                    id: 'composition',
                    recommendation: 'Composition',
                    reason: 'The whole creates the part, and the part lives and dies with it. A filled diamond at the whole.',
                  },
                },
                {
                  label: 'Shared',
                  next: {
                    id: 'aggregation',
                    recommendation: 'Aggregation',
                    reason: 'The whole holds parts that were made elsewhere and can outlive it or be shared. A hollow diamond at the whole.',
                  },
                },
                {
                  label: 'Neither',
                  next: {
                    id: 'association',
                    recommendation: 'Association',
                    reason: 'The class simply knows the other one through a field. A solid line, with an open arrowhead when only one side knows the other.',
                  },
                },
              ],
            },
          },
        ],
      },
    },
  ],
};
