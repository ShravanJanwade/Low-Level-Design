import type { PatternEntry } from '../types';
import { unitFiles } from '../java';
import { observerDiagram } from '../lessons/observer';

export const observerPattern: PatternEntry = {
  id: 'observer',
  name: 'Observer',
  family: 'behavioral',
  intent: 'Let an object announce its changes to a list of subscribers behind one interface, so any number of listeners can react without the object depending on them.',
  analogy: 'Subscribers to a video channel get an alert for every upload, and the channel never needs to know who they are or what they do with it.',
  lessonId: 'observer',
  diagram: observerDiagram,
  skeleton: unitFiles('lessons/lesson-7-2-observer/example', { only: ['StockListener.java', 'StockRoom.java', 'MenuBoard.java'] }),
  useWhen: [
    'Several objects must react when one object changes, and the set of reactions keeps growing.',
    'The object that changes should not depend on the objects that react.',
    'Listeners join and leave at run time.',
  ],
  avoidWhen: [
    'There is one fixed reaction; a direct call is easier to follow.',
    'The reactions must run in a guaranteed order or all-or-nothing.',
    'Listeners would change the subject and notify each other in loops.',
  ],
  inTheJdk: [
    { api: '`java.beans.PropertyChangeSupport` and `PropertyChangeListener`', explanation: 'Listeners receive the old value, the new value and the source of every property change.' },
    { api: '`java.util.concurrent.Flow` and `SubmissionPublisher`', explanation: 'A standard publisher and subscriber pair, where subscribers ask for items at their own pace.' },
  ],
  lookAlikes: [
    { pattern: 'Mediator', difference: 'A Mediator is a hub that objects talk through in both directions; with Observer, each subject broadcasts to its own listeners.' },
    { pattern: 'Chain of Responsibility', difference: 'A chain passes one request along until one handler takes it; Observer delivers every change to every listener.' },
    { pattern: 'Strategy', difference: 'A strategy is one rule a class calls to get an answer; observers are any number of listeners that react to changes.' },
  ],
  problems: ['Library management', 'Coffee machine (Daily Grind)', 'Notification service', 'Food delivery', 'In-memory pub-sub', 'Online auction', 'In-process event bus'],
};

export default observerPattern;
