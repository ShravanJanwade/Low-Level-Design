import type { PatternEntry } from '../types';
import { unitFiles } from '../java';
import { strategyDiagram } from '../lessons/strategy';

export const strategyPattern: PatternEntry = {
  id: 'strategy',
  name: 'Strategy',
  family: 'behavioral',
  intent: 'Put each version of an algorithm in its own class behind one interface, so callers can swap versions without editing the code that uses them.',
  analogy: 'A maps app offers the fastest, the shortest and a no-tolls route for the same trip, and you pick the rule at the last moment.',
  lessonId: 'strategy',
  diagram: strategyDiagram,
  skeleton: unitFiles('lessons/lesson-7-1-strategy/example', { only: ['PricingStrategy.java', 'HappyHourPricing.java', 'Checkout.java'] }),
  useWhen: [
    'One job has several versions, and more are coming.',
    'The caller or configuration should choose the version at run time.',
    'Each version deserves its own tests.',
  ],
  avoidWhen: [
    'There is only one version and no sign of a second.',
    'Versions differ only by a number; pass the number in.',
    'The object should change its own behavior as its state changes; use State.',
  ],
  inTheJdk: [
    { api: '`Comparator`, passed to `List.sort`', explanation: 'The sort is fixed; the comparison rule is swapped in.' },
    { api: '`RejectedExecutionHandler`, given to a `ThreadPoolExecutor`', explanation: 'Abort, caller-runs and discard are interchangeable policies for a full pool.' },
  ],
  lookAlikes: [
    { pattern: 'State', difference: 'With State, the object switches its own behavior as events arrive. With Strategy, the caller chooses the behavior from outside.' },
    { pattern: 'Template Method', difference: 'Template Method varies steps through inheritance and overriding. Strategy varies the whole algorithm through composition and injection.' },
    { pattern: 'Command', difference: 'A Command is a request turned into an object, usually run once, queued or undone. A Strategy is a rule a context keeps and calls repeatedly.' },
  ],
  problems: ['Parking lot', 'Splitwise', 'Rate limiter', 'Elevator system', 'Shopping cart and discounts', 'Ride sharing'],
};

export default strategyPattern;
