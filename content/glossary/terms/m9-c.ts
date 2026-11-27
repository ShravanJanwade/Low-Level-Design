/** Module 9 terms from lessons 9.9 to 9.11: producer–consumer, deadlock and coordination tools. */
import type { GlossaryTerm } from '../../types';

const PRC = 'producer-consumer';
const DLK = 'deadlock';
const CRD = 'coordination-tools';

const terms: GlossaryTerm[] = [
  {
    id: 'producer-consumer',
    term: 'producer–consumer',
    aliases: ['producer-consumer pattern', 'producer–consumer pattern', 'producers and consumers'],
    definition: 'A design where producer threads put work into a shared queue and consumer threads take it out, so each side runs at its own pace.',
    example: 'Order next = counter.take();',
    category: 'concurrency',
    lessons: [PRC],
  },
  {
    id: 'poison-pill',
    term: 'poison pill',
    aliases: ['poison pills'],
    definition: 'A special item a producer puts on a queue last. A consumer that takes it stops, after every item placed before it.',
    example: 'counter.put(Order.CLOSED);',
    category: 'concurrency',
    lessons: [PRC],
  },
  {
    id: 'backpressure',
    term: 'backpressure',
    aliases: ['back pressure', 'back-pressure'],
    definition: 'A full queue or busy consumer slowing its producers down, so work cannot pile up faster than it is done.',
    example: 'counter.put(order); // waits while the counter is full',
    category: 'concurrency',
    lessons: [PRC],
  },
  {
    id: 'wait-notify',
    term: 'wait and notify',
    aliases: ['wait()', 'notify()', 'notifyAll()', 'wait/notify'],
    definition: 'Object methods for hand-rolled waiting: inside synchronized, wait() releases the lock and parks until another thread calls notify() or notifyAll() on that object.',
    example: 'while (rail.isEmpty()) { rail.wait(); }',
    category: 'concurrency',
    lessons: [PRC],
  },
  {
    id: 'deadlock',
    term: 'deadlock',
    aliases: ['deadlocks', 'deadlocked'],
    definition: 'Two or more threads each holding a lock another one needs and waiting for it, so none of them can ever continue.',
    category: 'concurrency',
    lessons: [DLK],
  },
  {
    id: 'livelock',
    term: 'livelock',
    aliases: ['livelocks'],
    definition: 'Threads that keep reacting to each other, backing off and retrying in step, so they stay busy but none makes progress.',
    category: 'concurrency',
    lessons: [DLK],
  },
  {
    id: 'starvation',
    term: 'starvation',
    aliases: ['starved', 'starve'],
    definition: 'A thread that waits indefinitely because others keep getting the lock or the processor first, even though the program as a whole moves on.',
    category: 'concurrency',
    lessons: [DLK],
  },
  {
    id: 'lock-ordering',
    term: 'lock ordering',
    aliases: ['consistent lock ordering', 'lock order'],
    definition: 'Taking locks in one agreed global order, such as by card number, so no two threads can each hold a lock the other wants.',
    example: 'GiftCard first = a.number() < b.number() ? a : b;',
    category: 'concurrency',
    lessons: [DLK],
  },
  {
    id: 'count-down-latch',
    term: 'CountDownLatch',
    aliases: ['countdown latch', 'latch', 'latches'],
    definition: 'A one-shot gate: threads calling await() wait until other threads have called countDown() a set number of times. It cannot be reset.',
    example: 'CountDownLatch ready = new CountDownLatch(3);',
    category: 'concurrency',
    lessons: [CRD],
  },
  {
    id: 'cyclic-barrier',
    term: 'CyclicBarrier',
    aliases: ['cyclic barrier', 'barrier'],
    definition: 'A meeting point for a fixed number of threads: each await() waits until all have arrived, then all continue together. It can be reused.',
    example: 'CyclicBarrier table = new CyclicBarrier(4);',
    category: 'concurrency',
    lessons: [CRD],
  },
  {
    id: 'phaser',
    term: 'Phaser',
    aliases: ['phasers'],
    definition: 'A reusable barrier whose number of parties can change: threads register and deregister, and each phase ends when every registered party arrives.',
    example: 'phaser.arriveAndAwaitAdvance();',
    category: 'concurrency',
    lessons: [CRD],
  },
];

export default terms;
