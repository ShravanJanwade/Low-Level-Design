import type { PatternEntry } from '../types';
import { unitFiles } from '../java';
import { singletonDiagram } from '../lessons/singleton';

export const singletonPattern: PatternEntry = {
  id: 'singleton',
  name: 'Singleton',
  family: 'creational',
  intent: 'Make sure a class has exactly one instance, and give every caller one way to reach it.',
  analogy: 'An airport has one control tower, and every pilot talks to that same tower, because two towers giving orders could send two planes onto one runway.',
  lessonId: 'singleton',
  diagram: singletonDiagram,
  skeleton: unitFiles('lessons/lesson-5-2-singleton/example', { only: ['OrderNumbers.java', 'Register.java'] }),
  useWhen: [
    'Two instances would be a real bug, such as two counters handing out the same order number.',
    'The object is costly to build and shared, mostly for reading, by the whole program.',
    'There is no startup code where you could create one instance and pass it on.',
  ],
  avoidWhen: [
    'Tests need a fresh instance or a fake; create one instance at startup and inject it instead.',
    '"Exactly one" is only true today, such as one shop or one database.',
    'Many threads would change its state, and that state is not thread-safe.',
  ],
  inTheJdk: [
    { api: '`Runtime.getRuntime()`', explanation: 'Returns the one `Runtime` of the running Java Virtual Machine; its constructor is private.' },
    { api: '`java.nio.file.FileSystems.getDefault()`', explanation: "Returns the same default file system on every call; OpenJDK's source builds it lazily with the holder idiom." },
    { api: '`java.util.logging.LogManager.getLogManager()`', explanation: 'Returns the single global `LogManager` that holds the logging configuration.' },
  ],
  lookAlikes: [
    { pattern: 'Object Pool', difference: 'A pool manages several reusable instances that callers borrow and return; a singleton has exactly one that everyone shares.' },
    { pattern: 'Flyweight', difference: 'Flyweight shares many small immutable objects, one per distinct value; Singleton limits a class to a single instance.' },
    { pattern: 'Facade', difference: 'A facade is often the one entry point to a subsystem, but nothing stops a second one; Singleton enforces exactly one.' },
  ],
  problems: ['Parking lot', 'Logger framework', 'Connection pool'],
};

export default singletonPattern;
