import type { PatternEntry } from '../types';
import { unitFiles } from '../java';
import { objectPoolDiagram } from '../lessons/object-pool';

export const objectPoolPattern: PatternEntry = {
  id: 'object-pool',
  name: 'Object Pool',
  family: 'creational',
  intent: 'Keep a fixed set of expensive objects and lend them out one caller at a time, so they are reused instead of recreated and never more are out than the pool holds.',
  analogy: 'A library lends you one of the books on its shelf instead of printing a new copy, and when every copy is out, you wait.',
  lessonId: 'object-pool',
  diagram: objectPoolDiagram,
  skeleton: unitFiles('lessons/lesson-5-7-object-pool/example', { only: ['ConnectionPool.java', 'Till.java', 'LoyaltyConnection.java'] }),
  useWhen: [
    'Creating the object is slow or limited outside your program, such as a connection, a thread or a paired device.',
    'You must cap how many exist at once.',
    'Callers use an object briefly and can hand it back in a clean state.',
  ],
  avoidWhen: [
    'The object is cheap to create; a pool only adds locking and leak bugs.',
    'The object is immutable; share one instance instead.',
    'Callers cannot be relied on to give objects back, or state is hard to reset between users.',
  ],
  inTheJdk: [
    { api: '`ThreadPoolExecutor`, behind `Executors.newFixedThreadPool(4)`', explanation: 'A fixed set of worker threads reused for every submitted task.' },
    { api: '`java.util.concurrent.Semaphore`', explanation: 'Hands out a fixed number of permits, the usual way a pool caps how many objects are out.' },
    { api: '`ForkJoinPool.commonPool()`', explanation: 'Shared worker threads used by parallel streams and `CompletableFuture`.' },
  ],
  lookAlikes: [
    { pattern: 'Flyweight', difference: 'A flyweight is immutable and shared by many users at the same time. A pooled object is lent to one user at a time and comes back.' },
    { pattern: 'Singleton', difference: 'A singleton is one instance that everyone uses at once. A pool is a fixed set of instances, each used by one caller at a time.' },
    { pattern: 'Proxy', difference: 'A proxy stands in for another object. Pools often hand out a proxy whose close() gives the real object back.' },
  ],
  problems: ['Connection pool', 'Thread pool from scratch'],
};

export default objectPoolPattern;
