import type { PatternEntry } from '../types';
import { unitFiles } from '../java';
import { drinkRecipeDiagram } from '../lessons/template-method';

export const templateMethodPattern: PatternEntry = {
  id: 'template-method',
  name: 'Template Method',
  family: 'behavioral',
  intent: 'Write the steps of an algorithm once, in a final method of a base class, and let subclasses fill in the steps that differ, plus optional hooks.',
  analogy: 'A pie recipe fixes the order, crust, filling, bake, topping, and leaves a blank for the filling; apple and cherry pies follow the same card.',
  lessonId: 'template-method',
  diagram: drinkRecipeDiagram,
  skeleton: unitFiles('lessons/lesson-7-5-template-method/example', { only: ['DrinkRecipe.java', 'Americano.java', 'Mocha.java'] }),
  useWhen: [
    'Several classes run the same steps in the same order, and only a few steps differ.',
    'The order of the steps must not drift, such as validating before saving.',
    'You write a base class that others extend at fixed points.',
  ],
  avoidWhen: [
    'The varying step must change at run time or be chosen by configuration; use Strategy.',
    'Variants mix and match several steps, which would need one subclass per combination.',
    'There is only one variant, or the shared part is a single line.',
  ],
  inTheJdk: [
    { api: '`java.util.AbstractList`', explanation: 'Implement get(int) and size(), and AbstractList builds iterator(), indexOf, contains, equals and hashCode on them.' },
    { api: '`AbstractQueuedSynchronizer.acquire(int)`', explanation: 'A final template method that calls the tryAcquire hook, which subclasses such as the lock inside ReentrantLock override.' },
  ],
  lookAlikes: [
    { pattern: 'Strategy', difference: 'Template Method varies steps through inheritance, fixed when the class is chosen. Strategy varies them through composition, so they can be swapped at run time.' },
    { pattern: 'Factory Method', difference: 'A factory method is one overridable step whose job is creating an object, and it often sits inside a template method.' },
  ],
  problems: ['Coffee machine (Daily Grind)', 'Snake and ladder', 'Chess'],
};

export default templateMethodPattern;
