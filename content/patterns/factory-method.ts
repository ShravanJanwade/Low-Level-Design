import type { PatternEntry } from '../types';
import { unitFiles } from '../java';
import { factoryMethodDiagram } from '../lessons/factory-method';

export const factoryMethodPattern: PatternEntry = {
  id: 'factory-method',
  name: 'Factory Method',
  family: 'creational',
  intent: 'Let subclasses decide which class to create, through a creation method that their parent class calls.',
  analogy: 'You order "a margherita" at the counter, and the kitchen decides how that type of pizza is made; the counter takes every order the same way.',
  lessonId: 'factory-method',
  diagram: factoryMethodDiagram,
  skeleton: unitFiles('lessons/lesson-5-3-factory-method/example', { only: ['Receipt.java', 'EmailReceipt.java', 'Checkout.java', 'AppCheckout.java'] }),
  useWhen: [
    'A parent class runs shared steps, and one step makes an object whose class varies by subclass.',
    'Each subclass holds what its own product needs, such as an email address only one channel has.',
    'Callers should depend on the product interface, never on a concrete product class.',
  ],
  avoidWhen: [
    'There is one product class and no sign of a second; call the constructor.',
    'You would subclass only to pick the product; pass in a lambda or a factory object instead.',
    'The class is chosen from input such as a type code; a simple factory with one switch is clearer.',
  ],
  inTheJdk: [
    { api: '`Collection.iterator()`', explanation: 'Callers ask any collection for an `Iterator`; `ArrayList` and `LinkedList` each create their own iterator class.' },
    { api: '`java.util.concurrent.ThreadFactory.newThread(Runnable)`', explanation: 'An executor asks its factory for each thread instead of calling `new Thread` itself.' },
  ],
  lookAlikes: [
    { pattern: 'Abstract Factory', difference: 'Abstract Factory is an object with several creation methods for a family of matching products; Factory Method is one overridable method for one product.' },
    { pattern: 'Template Method', difference: 'Template Method lets subclasses fill in steps of an algorithm; Factory Method is the special case where the step is "make an object", and it is often called from one.' },
    { pattern: 'Builder', difference: 'Builder assembles one complex object step by step before handing it over; Factory Method only decides which class gets created.' },
  ],
  problems: ['Parking lot', 'Notification service', 'Snake and ladder', 'Payment flow'],
};

export default factoryMethodPattern;
