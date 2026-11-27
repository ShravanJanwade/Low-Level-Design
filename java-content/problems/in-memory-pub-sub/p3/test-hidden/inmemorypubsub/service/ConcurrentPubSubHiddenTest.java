package inmemorypubsub.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.junit.jupiter.api.Assertions.fail;

import inmemorypubsub.ManualClock;
import inmemorypubsub.model.Message;
import inmemorypubsub.repository.InMemoryOffsetStore;
import inmemorypubsub.repository.OffsetStore;
import inmemorypubsub.strategy.PartitionAssignor;
import inmemorypubsub.strategy.RoundRobinAssignor;
import java.time.Clock;
import java.time.Instant;
import java.time.ZoneId;
import java.time.ZoneOffset;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Queue;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ConcurrentLinkedQueue;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import java.util.function.BooleanSupplier;
import java.util.stream.IntStream;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Tag;
import org.junit.jupiter.api.Test;

@DisplayName("Broker, part 3, hidden concurrent cases")
class ConcurrentPubSubHiddenTest {
    private static final Instant NINE_AM = Instant.parse("2026-03-02T09:00:00Z");

    /** Every thread this class has started, in every run so far. */
    private static final Set<Thread> STARTED = ConcurrentHashMap.newKeySet();

    @Tag("concurrency")
    @Test
    @DisplayName("two threads polling the same member at once never get the same message")
    void twoPollsOneMember() throws InterruptedException {
        failIfAnEarlierRunIsStuck();
        Gate gate = new Gate();
        Broker broker = new Broker(new ManualClock(NINE_AM), new GatedStore(gate), new RoundRobinAssignor());
        broker.createTopic("orders", 1);
        for (int n = 0; n < 6; n++) {
            broker.publish("orders", "ana", "order " + n);
        }
        Consumer worker = broker.join("billing", "worker-1", "orders");
        Queue<String> problems = new ConcurrentLinkedQueue<>();
        Queue<Message> delivered = new ConcurrentLinkedQueue<>();
        List<Thread> threads = new ArrayList<>();
        gate.arm();
        try {
            threads.add(startDaemon(() -> delivered.addAll(worker.poll(10)), problems));
            waitUntil(() -> gate.holds(threads.get(0)), "the first poll should be reading the group's position");
            threads.add(startDaemon(() -> delivered.addAll(worker.poll(10)), problems));
            waitUntil(() -> gate.settled(threads), "the second poll should be reading too, or waiting for a lock");
        } finally {
            gate.open();
        }
        awaitFinished(threads);

        assertEquals(List.of(), List.copyOf(problems));
        assertEquals(List.of(0L, 1L, 2L, 3L, 4L, 5L), delivered.stream().map(Message::offset).sorted().toList(),
                "each message should be delivered exactly once");
    }

    @Tag("concurrency")
    @Test
    @DisplayName("two members joining at once both get partitions, and every partition keeps exactly one reader")
    void twoJoinsAtOnce() throws InterruptedException {
        failIfAnEarlierRunIsStuck();
        Gate gate = new Gate();
        Broker broker = new Broker(new ManualClock(NINE_AM), new InMemoryOffsetStore(), new GatedAssignor(gate));
        broker.createTopic("orders", 4);
        Consumer first = broker.join("billing", "worker-0", "orders");
        Queue<String> problems = new ConcurrentLinkedQueue<>();
        Map<String, Consumer> joined = new ConcurrentHashMap<>();
        List<Thread> threads = new ArrayList<>();
        gate.arm();
        try {
            threads.add(startDaemon(() -> joined.put("worker-1", broker.join("billing", "worker-1", "orders")), problems));
            waitUntil(() -> gate.holds(threads.get(0)), "worker-1 should be inside the assignor");
            threads.add(startDaemon(() -> joined.put("worker-2", broker.join("billing", "worker-2", "orders")), problems));
            waitUntil(() -> gate.settled(threads), "worker-2 should be inside the assignor or waiting for a lock");
        } finally {
            gate.open();
        }
        awaitFinished(threads);

        assertEquals(List.of(), List.copyOf(problems));
        assertEquals(List.of(0, 3), first.assignment());
        assertEquals(List.of(1), joined.get("worker-1").assignment());
        assertEquals(List.of(2), joined.get("worker-2").assignment());
    }

    @Tag("concurrency")
    @Test
    @DisplayName("producers and two groups run at once, and each group receives every message exactly once, in partition order")
    void producersAndGroupsAtOnce() throws InterruptedException {
        failIfAnEarlierRunIsStuck();
        Gate gate = new Gate();
        gate.arm();
        Broker broker = new Broker(new GatedClock(gate), new InMemoryOffsetStore(), new RoundRobinAssignor());
        broker.createTopic("events", 2);
        Consumer audit = broker.join("audit", "a-1", "events");
        Consumer billingOne = broker.join("billing", "b-1", "events");
        Consumer billingTwo = broker.join("billing", "b-2", "events");
        Queue<String> problems = new ConcurrentLinkedQueue<>();
        CountDownLatch producersDone = new CountDownLatch(4);
        Queue<Message> audited = new ConcurrentLinkedQueue<>();
        Queue<Message> billedOne = new ConcurrentLinkedQueue<>();
        Queue<Message> billedTwo = new ConcurrentLinkedQueue<>();
        List<Thread> producers = new ArrayList<>();
        List<Thread> consumers = new ArrayList<>();
        try {
            consumers.add(startDaemon(() -> drain(audit, producersDone, audited, problems), problems));
            consumers.add(startDaemon(() -> drain(billingOne, producersDone, billedOne, problems), problems));
            consumers.add(startDaemon(() -> drain(billingTwo, producersDone, billedTwo, problems), problems));
            for (int p = 0; p < 4; p++) {
                String key = "k" + p;
                producers.add(startDaemon(() -> produce(broker, key, producersDone), problems));
            }
            waitUntil(() -> gate.settled(producers), "every producer should be inside publish or waiting for a lock");
        } finally {
            gate.open();
        }
        awaitFinished(producers);
        awaitFinished(consumers);

        assertEquals(List.of(), List.copyOf(problems));
        checkEveryMessageOnceInOrder(List.copyOf(audited), "audit");
        List<Message> billed = new ArrayList<>(billedOne);
        billed.addAll(billedTwo);
        checkEveryMessageOnceInOrder(billed, "billing");
    }

    private static void produce(Broker broker, String key, CountDownLatch done) {
        try {
            for (int n = 0; n < 25; n++) {
                broker.publish("events", key, key + "-" + n);
            }
        } finally {
            done.countDown();
        }
    }

    /** Polls until the producers have finished and a poll comes back empty, or two seconds pass. */
    private static void drain(Consumer consumer, CountDownLatch producersDone, Queue<Message> into, Queue<String> problems) {
        long deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(2);
        while (true) {
            boolean finished = producersDone.getCount() == 0;
            List<Message> batch = consumer.poll(7);
            into.addAll(batch);
            if (batch.isEmpty() && finished) {
                return;
            }
            if (System.nanoTime() > deadline) {
                problems.add("a consumer was still waiting for messages after two seconds");
                return;
            }
        }
    }

    /** Every one of the 100 messages arrived once, each partition in offset order, each key in send order. */
    private static void checkEveryMessageOnceInOrder(List<Message> received, String group) {
        assertEquals(100, received.size(), group + " should receive all 100 messages");
        assertEquals(100, new HashSet<>(received).size(), group + " received a message twice");
        for (int partition = 0; partition < 2; partition++) {
            int p = partition;
            List<Long> offsets = received.stream().filter(m -> m.partition() == p).map(Message::offset).toList();
            for (int i = 1; i < offsets.size(); i++) {
                assertTrue(offsets.get(i) > offsets.get(i - 1), group + " read partition " + p + " out of order");
            }
        }
        for (int k = 0; k < 4; k++) {
            String key = "k" + k;
            List<String> values = received.stream().filter(m -> m.key().equals(key)).map(Message::value).toList();
            assertEquals(IntStream.range(0, 25).mapToObj(n -> key + "-" + n).toList(), values, group + " got " + key + " out of order");
        }
    }

    /** Holds each thread's first call to a gated collaborator, once armed, until the test opens it. */
    static final class Gate {
        private final Set<Thread> arrived = ConcurrentHashMap.newKeySet();
        private final CountDownLatch latch = new CountDownLatch(1);
        private volatile boolean armed;

        void pass() {
            if (armed && latch.getCount() > 0 && arrived.add(Thread.currentThread())) {
                try {
                    latch.await(5, TimeUnit.SECONDS);
                } catch (InterruptedException e) {
                    Thread.currentThread().interrupt();
                }
            }
        }

        void arm() {
            armed = true;
        }

        boolean holds(Thread thread) {
            return arrived.contains(thread);
        }

        /** True once every thread is held at the gate, is waiting for a lock, or has stopped. */
        boolean settled(List<Thread> threads) {
            return threads.stream().allMatch(t -> arrived.contains(t) || waiting(t) || !t.isAlive());
        }

        void open() {
            latch.countDown();
        }
    }

    /** A fixed clock whose callers wait at the gate: publish calls it between taking an offset and appending. */
    static final class GatedClock extends Clock {
        private final Gate gate;

        GatedClock(Gate gate) {
            this.gate = gate;
        }

        @Override
        public Instant instant() {
            gate.pass();
            return NINE_AM;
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

    /** An offset store that reads a position, then waits at the gate before handing it back. */
    static final class GatedStore implements OffsetStore {
        private final OffsetStore positions = new InMemoryOffsetStore();
        private final Gate gate;

        GatedStore(Gate gate) {
            this.gate = gate;
        }

        @Override
        public long position(String group, String topic, int partition) {
            long position = positions.position(group, topic, partition);
            gate.pass();
            return position;
        }

        @Override
        public void save(String group, String topic, int partition, long offset) {
            positions.save(group, topic, partition, offset);
        }
    }

    /** Deals round-robin, but waits at the gate first, while the joining member is not yet counted. */
    static final class GatedAssignor implements PartitionAssignor {
        private final PartitionAssignor dealer = new RoundRobinAssignor();
        private final Gate gate;

        GatedAssignor(Gate gate) {
            this.gate = gate;
        }

        @Override
        public Map<String, List<Integer>> assign(List<String> members, int partitionCount) {
            gate.pass();
            return dealer.assign(members, partitionCount);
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
        long deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(3);
        for (Thread thread : threads) {
            thread.join(Math.max(1, TimeUnit.NANOSECONDS.toMillis(deadline - System.nanoTime())));
            if (thread.isAlive()) {
                fail("A thread is still inside the broker after the race ended: is a lock never released?");
            }
        }
    }
}
