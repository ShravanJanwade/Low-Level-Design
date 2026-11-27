/** Module 9 terms from lessons 9.12 to 9.15: thread-safe class design, optimistic locking, CompletableFuture, testing concurrent code. */
import type { GlossaryTerm } from '../../types';

const TSC = 'thread-safe-classes';
const OPL = 'optimistic-pessimistic';
const CFU = 'completable-future';
const TCC = 'testing-concurrency';

const terms: GlossaryTerm[] = [
  {
    id: 'thread-confinement',
    term: 'thread confinement',
    aliases: ['confinement', 'confined', 'thread-confined'],
    definition: 'Keeping an object reachable by only one thread at a time, so it needs no lock, like a counter owned by one till thread.',
    category: 'concurrency',
    lessons: [TSC],
  },
  {
    id: 'lock-granularity',
    term: 'lock granularity',
    aliases: ['granularity', 'coarse-grained lock', 'fine-grained lock', 'fine-grained locking'],
    definition: 'How much state one lock covers: one lock for a whole service is coarse; one lock per show or account is fine-grained.',
    category: 'concurrency',
    lessons: [TSC],
  },
  {
    id: 'lock-striping',
    term: 'lock striping',
    aliases: ['striped locks', 'striped lock', 'striping'],
    definition: 'A fixed array of locks, with each key guarded by the lock its hash code picks, so many keys share few locks.',
    example: 'Object lock = locks[Math.floorMod(customer.hashCode(), locks.length)];',
    category: 'concurrency',
    lessons: [TSC],
  },
  {
    id: 'pessimistic-locking',
    term: 'pessimistic locking',
    aliases: ['pessimistic lock', 'pessimistic'],
    definition: 'Locking data before you change it and holding the lock until you finish, so nobody else can change it meanwhile.',
    category: 'concurrency',
    lessons: [OPL],
  },
  {
    id: 'optimistic-locking',
    term: 'optimistic locking',
    aliases: ['optimistic concurrency', 'optimistic update', 'optimistic'],
    definition: 'Changing data without a lock, then saving only if nobody else saved in between, usually by checking a version number.',
    category: 'concurrency',
    lessons: [OPL],
  },
  {
    id: 'version-number',
    term: 'version number',
    aliases: ['version numbers', 'version field', 'version check'],
    definition: 'A counter stored with the data that goes up on every save. A save that names an old version knows it would overwrite someone.',
    example: 'record Board(long version, Map<String, Long> prices) {}',
    category: 'concurrency',
    lessons: [OPL],
  },
  {
    id: 'lost-update',
    term: 'lost update',
    aliases: ['lost updates'],
    definition: 'When two writers both start from the same old value and the second save silently overwrites the first one.',
    category: 'concurrency',
    lessons: [OPL, TCC],
  },
  {
    id: 'completable-future',
    term: 'CompletableFuture',
    aliases: ['CompletableFutures', 'completable future', 'completable futures'],
    definition: 'A java.util.concurrent future you can chain: thenApply, thenCompose and allOf build a pipeline that runs as results arrive, without blocking.',
    example: 'roaster.quote(bean).thenCompose(roaster::order).thenApply(Receipt::text)',
    category: 'concurrency',
    lessons: [CFU],
  },
  {
    id: 'stress-test',
    term: 'stress test',
    aliases: ['stress tests', 'stress testing'],
    definition: 'A test that runs many threads at once against shared code, many times, to make rare interleavings likely enough to catch.',
    category: 'testing',
    lessons: [TCC],
  },
  {
    id: 'flaky-test',
    term: 'flaky test',
    aliases: ['flaky tests', 'flaky'],
    definition: 'A test that passes on some runs and fails on others with no code change, often because it depends on thread timing.',
    category: 'testing',
    lessons: [TCC],
  },
];

export default terms;
