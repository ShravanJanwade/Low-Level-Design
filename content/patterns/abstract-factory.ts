import type { PatternEntry } from '../types';
import { unitFiles } from '../java';
import { abstractFactoryDiagram } from '../lessons/abstract-factory';

export const abstractFactoryPattern: PatternEntry = {
  id: 'abstract-factory',
  name: 'Abstract Factory',
  family: 'creational',
  intent: 'Create families of related objects that must be used together, without naming their concrete classes.',
  analogy: 'Furniture sold as matching collections: buy the table, the chairs and the shelf from one collection, and they always go together.',
  lessonId: 'abstract-factory',
  diagram: abstractFactoryDiagram,
  skeleton: unitFiles('lessons/lesson-5-4-abstract-factory/example', { only: ['ServingKit.java', 'TakeawayKit.java', 'Cup.java', 'PaperCup.java', 'Barista.java'] }),
  useWhen: [
    'Several parts must come from the same family, such as a payment client, validator and refunder from one provider.',
    'The family is chosen once, from configuration or per station, and the rest of the code should not know which.',
    'New families arrive more often than new kinds of part.',
  ],
  avoidWhen: [
    'There is only one kind of product; a simple factory or Factory Method is enough.',
    'New kinds of part keep arriving, since each one changes the interface and every factory.',
    'The parts never need to match; create each one on its own.',
  ],
  inTheJdk: [
    { api: '`java.sql.Connection`', explanation: "Each driver's connection creates `Statement`, `PreparedStatement` and `Blob` objects that belong to that driver." },
    { api: '`java.nio.file.FileSystem`', explanation: 'Each file system creates its own matching `Path`, `PathMatcher` and `WatchService` objects.' },
  ],
  lookAlikes: [
    { pattern: 'Factory Method', difference: 'Factory Method is one overridable method that makes one product; an abstract factory is an object with a creation method for each part of a family.' },
    { pattern: 'Builder', difference: 'Builder assembles one complex object step by step; Abstract Factory hands out several finished objects that belong together.' },
    { pattern: 'Prototype', difference: 'Prototype makes new objects by copying an example; a concrete factory can hold prototypes and clone them instead of calling new.' },
  ],
  problems: ['Payment flow', 'Notification service'],
};

export default abstractFactoryPattern;
