import type { PatternEntry } from '../types';
import { unitFiles } from '../java';
import { prototypeDiagram } from '../lessons/prototype';

export const prototypePattern: PatternEntry = {
  id: 'prototype',
  name: 'Prototype',
  family: 'creational',
  intent: 'Make new objects by copying a ready-made instance, the prototype, with the copying kept inside the class so the copy shares nothing mutable.',
  analogy: 'Photocopying a filled-in catering form and changing a few fields, while the master stays clean for the next event.',
  lessonId: 'prototype',
  diagram: prototypeDiagram,
  skeleton: unitFiles('lessons/lesson-5-6-prototype/example', { only: ['CateringOrder.java', 'CateringLine.java', 'CateringPackages.java'] }),
  useWhen: [
    'New objects start out almost the same as an existing one.',
    'Setting an object up from scratch is slow or fiddly, and copying is easier.',
    'You keep ready-made configurations and hand out copies from a registry.',
  ],
  avoidWhen: [
    'The object is immutable; share it instead.',
    'A constructor, builder or factory makes a fresh object just as easily.',
    'The object holds something that must not be duplicated, such as an open connection or a unique ID.',
  ],
  inTheJdk: [
    { api: '`new ArrayList<>(collection)`', explanation: 'A collection copy constructor: a shallow copy that holds the same element objects.' },
    { api: '`ArrayList.clone()` and `HashMap.clone()`', explanation: 'Documented as shallow copies; the elements are not cloned.' },
    { api: '`Object.clone()` and `Cloneable`', explanation: 'The built-in copy mechanism: field by field, shallow, and without running a constructor.' },
  ],
  lookAlikes: [
    { pattern: 'Builder', difference: 'A builder starts from defaults and adds each option by name. A prototype starts from a finished object and changes what differs.' },
    { pattern: 'Memento', difference: 'A memento is a private snapshot kept so an object can roll back. A prototype copy is a new, independent object that lives on its own.' },
    { pattern: 'Flyweight', difference: 'Flyweight shares one immutable object among many users. Prototype gives each user a separate copy it may change.' },
  ],
  problems: ['Meeting room scheduler'],
};

export default prototypePattern;
