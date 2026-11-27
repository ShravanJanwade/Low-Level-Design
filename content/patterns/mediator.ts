import type { PatternEntry } from '../types';
import { unitFiles } from '../java';
import { floorHubDiagram } from '../lessons/mediator';

export const mediatorPattern: PatternEntry = {
  id: 'mediator',
  name: 'Mediator',
  family: 'behavioral',
  intent: 'Let a group of objects communicate through one mediator instead of referring to each other, so the rules of their interaction live in one place.',
  analogy: 'Planes never radio each other; each pilot talks to the control tower, which decides who lands next.',
  lessonId: 'mediator',
  diagram: floorHubDiagram,
  skeleton: unitFiles('lessons/lesson-7-8-mediator/example', { only: ['FloorHub.java', 'Till.java', 'EspressoMachine.java'] }),
  useWhen: [
    'Several objects must react to each other, and their direct references are turning into a web.',
    'The rules for who tells whom change more often than the objects themselves.',
    'Each part should be built and tested on its own.',
  ],
  avoidWhen: [
    'Two or three objects with one simple interaction; call directly.',
    'Every listener should hear every event with no rules; use Observer.',
    'The hub would know everything about everyone; split it first.',
  ],
  inTheJdk: [
    { api: '`javax.swing.ButtonGroup`', explanation: 'Radio buttons never reference each other; the group deselects the old choice when a new one is selected.' },
    { api: '`java.util.concurrent.ExecutorService`', explanation: 'Submitters and worker threads never talk to each other; the executor decides which thread runs which task.' },
  ],
  lookAlikes: [
    { pattern: 'Observer', difference: 'An Observer subject broadcasts every event to every listener; a mediator decides who hears each message, and its colleagues talk to it.' },
    { pattern: 'Facade', difference: 'A facade is a front door to a subsystem that never knows it; colleagues know their mediator and send messages to it.' },
  ],
  problems: ['Traffic signal controller', 'Elevator system', 'Online auction', 'In-process event bus'],
};

export default mediatorPattern;
