import type { PatternEntry } from '../types';
import { unitFiles } from '../java';
import { bridgeDiagram } from '../lessons/bridge';

export const bridgePattern: PatternEntry = {
  id: 'bridge',
  name: 'Bridge',
  family: 'structural',
  intent: 'Split a class that varies in two independent ways into two hierarchies, an abstraction and an implementor joined by one field, so each side can grow without multiplying the other.',
  analogy: 'Any style of remote works with any brand of TV, because both sides agree on a few signals: power, channel and volume.',
  lessonId: 'bridge',
  diagram: bridgeDiagram,
  skeleton: unitFiles('lessons/lesson-6-6-bridge/example', { only: ['Report.java', 'SalesReport.java', 'ReportFormat.java', 'CsvFormat.java'] }),
  useWhen: [
    'A class varies in two independent ways, such as what a message says and how it is delivered.',
    'Both dimensions keep growing, so one class per pair would multiply.',
    'You want to choose the implementation at run time or keep platform code out of client-facing classes.',
  ],
  avoidWhen: [
    'Only one dimension varies; an interface with implementations, or Strategy, is enough.',
    'The pairs are few, fixed and unlikely to grow.',
    'Each abstraction needs special methods on the implementor, so the two sides are not really independent.',
  ],
  inTheJdk: [
    { api: '`java.util.logging.Handler` and `Formatter`', explanation: 'Any handler, such as `ConsoleHandler` or `FileHandler`, takes any formatter, such as `SimpleFormatter` or `XMLFormatter`, through `setFormatter`.' },
    { api: '`Collections.newSetFromMap(Map)`', explanation: 'One set abstraction on top of whichever map implementation you pass in.' },
    { api: '`java.sql.Connection` and `DriverManager`', explanation: 'Application code uses the Java Database Connectivity (JDBC) interfaces; each vendor’s driver implements them.' },
  ],
  lookAlikes: [
    { pattern: 'Strategy', difference: 'Strategy pulls one varying algorithm out of a class; Bridge splits a whole hierarchy in two so both sides can grow.' },
    { pattern: 'Adapter', difference: 'Adapter makes an existing class fit an interface after the fact; Bridge is designed in from the start.' },
    { pattern: 'Abstract Factory', difference: 'Abstract Factory creates families of matching objects; it is often the place that pairs an abstraction with the right implementor.' },
  ],
  problems: ['Notification service', 'Logger framework'],
};

export default bridgePattern;
