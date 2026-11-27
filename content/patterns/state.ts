import type { PatternEntry } from '../types';
import { unitFiles } from '../java';
import { orderStateDiagram } from '../lessons/state';

export const statePattern: PatternEntry = {
  id: 'state',
  name: 'State',
  family: 'behavioral',
  intent: 'Give each stage of an object its own class, so the object hands every request to its current stage, which decides what happens and which stage comes next.',
  analogy: 'A phone handles the same incoming call by ringing, buzzing or logging a missed call, depending on its mode; you switch the mode, and the mode decides.',
  lessonId: 'state',
  diagram: orderStateDiagram,
  skeleton: unitFiles('lessons/lesson-7-4-state/example', { only: ['OrderState.java', 'Placed.java', 'Paid.java', 'Order.java'] }),
  useWhen: [
    'An object reacts to the same request differently at each stage of its life.',
    'Several methods switch on the same status field, and new stages keep arriving.',
    'Some stages carry data of their own, such as a payment to refund.',
  ],
  avoidWhen: [
    'There are two or three stages with almost no behavior; an enum and a few checks are clearer.',
    'Stages differ only in which moves they allow; a transition table in an EnumMap says it in one place.',
    'The caller picks the behavior once and it never changes on its own; use Strategy.',
  ],
  inTheJdk: [
    { api: '`Thread.start()` and `Thread.State`', explanation: 'A thread moves through the Thread.State enum, and start() on a thread that already started throws IllegalThreadStateException.' },
    { api: '`Iterator.remove()`', explanation: 'It works only right after next(); otherwise it throws IllegalStateException, because the iterator tracks which stage it is in.' },
  ],
  lookAlikes: [
    { pattern: 'Strategy', difference: 'With Strategy, the caller chooses the behavior from outside and it stays put. With State, the object swaps its own behavior as events arrive.' },
    { pattern: 'Flyweight', difference: 'States with no fields are often shared like flyweights, but Flyweight is about saving memory, while State is about behavior that changes by stage.' },
  ],
  problems: [
    'Vending machine',
    'Traffic signal controller',
    'Elevator system',
    'Movie ticket booking',
    'ATM',
    'Food delivery',
    'Online auction',
    'Payment flow',
  ],
};

export default statePattern;
