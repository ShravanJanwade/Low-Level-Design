/**
 * The five round styles (spec section 7). These come from candidate reports, and formats vary by
 * team, level and year, so the app shows them with a "last reviewed" date and never claims that a
 * company asks a specific question. Each style links to the lessons that prepare for it.
 */
import type { RoundStyle } from '../types';

export const ROUND_STYLES_LAST_REVIEWED = 'November 22, 2026';

export type RoundStyleInfo = {
  id: RoundStyle;
  name: string;
  what: string;
  length: string;
  reportedAt: string;
  /** Lesson ids that prepare for this style, most useful first. */
  lessons: string[];
};

export const ROUND_STYLES: RoundStyleInfo[] = [
  {
    id: 'OOD',
    name: 'OOD discussion',
    what: 'Clarify, draw the class diagram, write the key classes and methods; working code is a bonus',
    length: '45–60 min',
    reportedAt: 'Amazon, Microsoft, Bloomberg, Adobe, Salesforce and many others',
    lessons: ['clarifying', 'entities-live', 'uml-class-diagrams', 'explaining-choices'],
  },
  {
    id: 'MC',
    name: 'Machine coding',
    what: 'Build a modular, runnable solution in an IDE with a demo or tests; judged on correctness, extensibility and readability',
    length: '90–120 min',
    reportedAt: "Indian product companies such as Flipkart, Swiggy, PhonePe and Razorpay; Uber's India offices",
    lessons: ['time-pressure', 'layers', 'service-layer', 'testing-demoing'],
  },
  {
    id: 'CD',
    name: 'Code design',
    what: 'Design and implement a component, then extend it as new requirements arrive',
    length: 'About 60 min',
    reportedAt: 'Atlassian',
    lessons: ['new-requirements', 'designing-api', 'extension-points', 'encapsulate-what-varies'],
  },
  {
    id: 'PM',
    name: 'Practical multi-part',
    what: 'A realistic problem in parts that build on each other; clean, extensible code matters as much as passing cases',
    length: '45–60 min',
    reportedAt: 'Stripe, Databricks, Rippling, Coinbase',
    lessons: ['new-requirements', 'time-pressure', 'refactoring-safely', 'testing-design'],
  },
  {
    id: 'DS',
    name: 'Data-structure design',
    what: 'Implement a class with performance guarantees, such as O(1) operations, and explain the choices',
    length: 'About 45 min',
    reportedAt: 'Google, Meta, Amazon and others, inside coding rounds',
    lessons: ['collections', 'generics', 'designing-api', 'thread-safe-classes'],
  },
];

export const roundStyle = (id: RoundStyle): RoundStyleInfo => ROUND_STYLES.find((s) => s.id === id) ?? ROUND_STYLES[0]!;
