package inmemorypubsub.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.fail;

import inmemorypubsub.ManualClock;
import inmemorypubsub.model.Message;
import inmemorypubsub.repository.InMemoryOffsetStore;
import inmemorypubsub.repository.OffsetStore;
import inmemorypubsub.strategy.RoundRobinAssignor;
import java.time.Clock;
import java.time.Instant;
import java.time.ZoneId;
import java.time.ZoneOffset;
import java.util.ArrayList;
import java.util.List;
import java.util.Queue;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ConcurrentLinkedQueue;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import java.util.function.BooleanSupplier;
import java.util.stream.IntStream;
import java.util.stream.LongStream;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Tag;
import org.junit.jupiter.api.Test;

@DisplayName("Broker, part 3: producers and consumers at once")
class ConcurrentPubSubTest {
    private static final Instant NINE_AM = Instant.parse("2026-03-02T09:00:00Z");

    /** Every thread this class has started, in every run so far. */
    private static final Set<Thread> STARTED = ConcurrentHashMap.newKeySet();

    @Tag("concurrency")
    @Test
    @DisplayName("four producers publish to one partition at once: offsets run 0 to 99 with no gaps or repeats, and each producer's order is kept")
    void producersShareOnePartition() throws InterruptedException {
        failIfAnEarlierRunIsStuck();
        GatedClock clock = new GatedClock();
        Broker broker = new Broker(clock, new InMemoryOffsetStore(), new RoundRobinAssignor());
        broker.createTopic("events", 1);
        Queue<String> problems = new ConcurrentLinkedQueue<>();
        List<Thread> producers = new ArrayList<>();
        try {
            for (int p = 0; p < 4; p++) {
                String key = "p" + p;
                producers.add(startDaemon(() -> publishMany(broker, "events", key, 25), problems));
            }
            waitUntil(() -> clock.settled(producers), "every producer should be inside publish or waiting for a lock");
        } finally {
            clock.open();
        }
        awaitFinished(producers);

        assertEquals(List.of(), List.copyOf(problems));
        List<Message> log = broker.subscribe("reader", "events").poll(1_000);
        assertEquals(LongStream.range(0, 100).boxed().toList(), log.stream().map(Message::offset).toList(),
                "the offsets must run 0 to 99, each exactly once");
        for (int p = 0; p < 4; p++) {
            String key = "p" + p;
            List<String> sent = IntStream.range(0, 25).mapToObj(n -> key + "-" + n).toList();
            List<String> stored = log.stream().filter(m -> m.key().equals(key)).map(Message::value).toList();
            assertEquals(sent, stored, key + "'s messages were lost, repeated or reordered");
        }
    }

    @Tag("concurrency")
    @Test
    @DisplayName("a member that joins while another is polling never receives the same messages")
    void joinDuringPoll() throws InterruptedException {
        failIfAnEarlierRunIsStuck();
        GatedStore store = new GatedStore();
        Broker broker = new Broker(new ManualClock(NINE_AM), store, new RoundRobinAssignor());
        broker.createTopic("orders", 1);
        publishMany(broker, "orders", "ana", 4);
        Consumer polling = broker.join("billing", "worker-2", "orders");
        Queue<String> problems = new ConcurrentLinkedQueue<>();
        Queue<Message> delivered = new ConcurrentLinkedQueue<>();
        List<Thread> threads = new ArrayList<>();
        store.arm();
        try {
            threads.add(startDaemon(() -> delivered.addAll(polling.poll(10)), problems));
            waitUntil(() -> store.holds(threads.get(0)), "worker-2 should be inside poll, reading the group's position");
            threads.add(startDaemon(() -> delivered.addAll(broker.join("billing", "worker-1", "orders").poll(10)), problems));
            waitUntil(() -> store.settled(threads), "worker-1 should be polling or waiting for a lock");
        } finally {
            store.open();
        }
        awaitFinished(threads);

        assertEquals(List.of(), List.copyOf(problems));
        assertEquals(List.of(0L, 1L, 2L, 3L), delivered.stream().map(Message::offset).sorted().toList(),
                "each message should reach the group exactly once");
    }

    private static void publishMany(Broker broker, String topic, String key, int count) {
        for (int n = 0; n < count; n++) {
            broker.publish(topic, key, key + "-" + n);
        }
    }

    /**
     * A fixed clock that holds each thread's first call inside publish until the test opens it. A
     * broker that does not guard "take the next offset, then append" lets every held producer take
     * the same offset.
     */
    static final class GatedClock extends Clock {
        private final Set<Thread> arrived = ConcurrentHashMap.newKeySet();
        private final CountDownLatch gate = new CountDownLatch(1);

        @Override
        public Instant instant() {
            if (gate.getCount() > 0 && arrived.add(Thread.currentThread())) {
                await(gate);
            }
            return NINE_AM;
        }

        /** True once every thread has reached the clock, is waiting for a lock, or has stopped. */
        boolean settled(List<Thread> threads) {
            return threads.stream().allMatch(t -> arrived.contains(t) || waiting(t) || !t.isAlive());
        }

        void open() {
            gate.countDown();
        }

        @Override
        public ZoneId getZone() {
            return ZoneOffset.UTC;
        }

        @Override
        public Clock withZone(ZoneId zone) {
            return this;
        }
    }

    /**
     * An offset store that, once armed, reads a position and then holds the reading thread until the
     * test opens it. A group that does not guard "read the position, read, save" lets two readers
     * start from the same offset.
     */
    static final class GatedStore implements OffsetStore {
        private final OffsetStore positions = new InMemoryOffsetStore();
        private final Set<Thread> arrived = ConcurrentHashMap.newKeySet();
        private final CountDownLatch gate = new CountDownLatch(1);
        private volatile boolean armed;

        @Override
        public long position(String group, String topic, int partition) {
            long position = positions.position(group, topic, partition);
            if (armed && gate.getCount() > 0 && arrived.add(Thread.currentThread())) {
                await(gate);
            }
            return position;
        }

        @Override
        public void save(String group, String topic, int partition, long offset) {
            positions.save(group, topic, partition, offset);
        }

        void arm() {
            armed = true;
        }

        boolean holds(Thread thread) {
            return arrived.contains(thread);
        }

        /** True once every thread has read a position, is waiting for a lock, or has stopped. */
        boolean settled(List<Thread> threads) {
            return threads.stream().allMatch(t -> arrived.contains(t) || waiting(t) || !t.isAlive());
        }

        void open() {
            gate.countDown();
        }
    }

    private static void await(CountDownLatch gate) {
        try {
            gate.await(5, TimeUnit.SECONDS);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    }

    private static boolean waiting(Thread thread) {
        Thread.State state = thread.getState();
        return state == Thread.State.BLOCKED || state == Thread.State.WAITING || state == Thread.State.TIMED_WAITING;
    }

    private static Thread startDaemon(Runnable work, Queue<String> problems) {
        Thread thread = new Thread(() -> {
            try {
                work.run();
            } catch (RuntimeException e) {
                problems.add(e.toString());
            }
        });
        thread.setDaemon(true);
        STARTED.add(thread);
        thread.start();
        return thread;
    }

    /** Fails at once, starting no threads, if threads from an earlier run are still stuck. */
    private static void failIfAnEarlierRunIsStuck() {
        STARTED.removeIf(thread -> !thread.isAlive());
        if (!STARTED.isEmpty()) {
            fail("Threads from an earlier run are still stuck inside the broker: fix that first");
        }
    }

    private static void waitUntil(BooleanSupplier condition, String message) throws InterruptedException {
        long deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(5);
        while (!condition.getAsBoolean()) {
            if (System.nanoTime() > deadline) {
                fail(message);
            }
            Thread.sleep(1);
        }
    }

    private static void awaitFinished(List<Thread> threads) throws InterruptedException {
        long deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(2);
        for (Thread thread : threads) {
            thread.join(Math.max(1, TimeUnit.NANOSECONDS.toMillis(deadline - System.nanoTime())));
            if (thread.isAlive()) {
                fail("A thread is still inside the broker two seconds after the race ended: is a lock never released?");
            }
        }
    }
}
