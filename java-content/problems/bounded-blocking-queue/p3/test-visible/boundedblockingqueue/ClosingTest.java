package boundedblockingqueue;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.junit.jupiter.api.Assertions.fail;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.Queue;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ConcurrentLinkedQueue;
import java.util.concurrent.CopyOnWriteArrayList;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.concurrent.atomic.AtomicIntegerArray;
import java.util.concurrent.atomic.AtomicReference;
import java.util.function.BooleanSupplier;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Tag;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.Timeout;

/** The wake-up races park several threads in put() or take() first, then close the queue under them. */
@Timeout(10)
@DisplayName("BoundedBlockingQueue closing and stress, part 3")
class ClosingTest {
    private static final int PRODUCERS = 4;
    private static final int ITEMS_EACH = 250;
    private static final int CONSUMERS = 3;
    private static final int CAPACITY = 8;

    private final Threads threads = new Threads();

    @BeforeEach
    void noThreadsLeftOver() {
        Threads.failIfEarlierThreadsAreStuck();
    }

    @AfterEach
    void stopThreads() throws InterruptedException {
        threads.stopAll();
    }

    @Test
    @DisplayName("items put before close can still be taken, then take throws QueueClosedException")
    void drainAfterClose() throws InterruptedException {
        BoundedBlockingQueue<String> queue = new BoundedBlockingQueue<>(3);
        queue.put("latte");
        queue.put("mocha");

        queue.close();

        assertEquals("latte", queue.take());
        assertEquals("mocha", queue.take());
        AtomicReference<String> outcome = new AtomicReference<>();
        Thread consumer = threads.start(() -> {
            try {
                outcome.set("took " + queue.take());
            } catch (QueueClosedException closed) {
                outcome.set("closed");
            }
        });
        threads.join(List.of(consumer));
        assertEquals("closed", outcome.get(), "take on a closed, empty queue should throw QueueClosedException");
    }

    @Test
    @DisplayName("put and offer after close throw QueueClosedException, even when there is room")
    void refusesAfterClose() {
        BoundedBlockingQueue<String> queue = new BoundedBlockingQueue<>(3);

        queue.close();

        assertThrows(QueueClosedException.class, () -> queue.put("latte"));
        assertThrows(QueueClosedException.class, () -> queue.offer("latte", 1, TimeUnit.SECONDS));
        assertEquals(0, queue.size());
    }

    @Test
    @DisplayName("poll on a closed, empty queue returns empty without waiting out its timeout")
    void pollOnClosedQueue() throws InterruptedException {
        BoundedBlockingQueue<String> queue = new BoundedBlockingQueue<>(2);
        queue.close();
        AtomicReference<Optional<String>> polled = new AtomicReference<>();

        Thread consumer = threads.start(() -> polled.set(queue.poll(5, TimeUnit.SECONDS)));

        threads.join(List.of(consumer));
        assertEquals(List.of(), threads.problems());
        assertEquals(Optional.empty(), polled.get());
    }

    @Tag("concurrency")
    @Test
    @DisplayName("close wakes every consumer waiting on an empty queue, and each gets QueueClosedException")
    void closeWakesConsumers() throws InterruptedException {
        BoundedBlockingQueue<String> queue = new BoundedBlockingQueue<>(2);
        Queue<String> outcomes = new ConcurrentLinkedQueue<>();
        List<AtomicBoolean> asking = List.of(new AtomicBoolean(), new AtomicBoolean(), new AtomicBoolean());
        List<Thread> consumers = new ArrayList<>();
        for (AtomicBoolean asked : asking) {
            consumers.add(threads.start(() -> {
                asked.set(true);
                try {
                    outcomes.add("took " + queue.take());
                } catch (QueueClosedException closed) {
                    outcomes.add("closed");
                }
            }));
        }
        waitUntil(() -> allParked(consumers, asking), "all three consumers should wait inside take()");

        queue.close();

        threads.join(consumers);
        assertEquals(List.of(), threads.problems());
        assertEquals(List.of("closed", "closed", "closed"), List.copyOf(outcomes));
    }

    @Tag("concurrency")
    @Test
    @DisplayName("close wakes every producer waiting on a full queue, and each gets QueueClosedException")
    void closeWakesProducers() throws InterruptedException {
        BoundedBlockingQueue<String> queue = new BoundedBlockingQueue<>(1);
        queue.put("latte");
        Queue<String> outcomes = new ConcurrentLinkedQueue<>();
        List<AtomicBoolean> asking = List.of(new AtomicBoolean(), new AtomicBoolean(), new AtomicBoolean());
        List<Thread> producers = new ArrayList<>();
        for (AtomicBoolean asked : asking) {
            producers.add(threads.start(() -> {
                asked.set(true);
                try {
                    queue.put("mocha");
                    outcomes.add("put");
                } catch (QueueClosedException closed) {
                    outcomes.add("closed");
                }
            }));
        }
        waitUntil(() -> allParked(producers, asking), "all three producers should wait inside put()");

        queue.close();

        threads.join(producers);
        assertEquals(List.of(), threads.problems());
        assertEquals(List.of("closed", "closed", "closed"), List.copyOf(outcomes));
        assertEquals("latte", queue.take(), "an item put before close can still be taken");
    }

    @Tag("concurrency")
    @Test
    @DisplayName("four producers and three consumers pass a thousand items through a queue of eight, losing none and repeating none")
    void stress() throws InterruptedException {
        BoundedBlockingQueue<Integer> queue = new BoundedBlockingQueue<>(CAPACITY);
        AtomicIntegerArray seen = new AtomicIntegerArray(PRODUCERS * ITEMS_EACH);
        AtomicInteger largestSize = new AtomicInteger();
        CountDownLatch start = new CountDownLatch(1);
        List<Thread> producers = new ArrayList<>();
        for (int p = 0; p < PRODUCERS; p++) {
            int first = p * ITEMS_EACH;
            producers.add(threads.start(() -> {
                start.await();
                for (int item = first; item < first + ITEMS_EACH; item++) {
                    queue.put(item);
                    largestSize.accumulateAndGet(queue.size(), Math::max);
                }
            }));
        }
        List<Thread> consumers = new ArrayList<>();
        for (int c = 0; c < CONSUMERS; c++) {
            consumers.add(threads.start(() -> {
                start.await();
                consumeUntilClosed(queue, seen, largestSize);
            }));
        }

        start.countDown();
        threads.join(producers);
        queue.close();
        threads.join(consumers);

        assertEquals(List.of(), threads.problems());
        for (int item = 0; item < PRODUCERS * ITEMS_EACH; item++) {
            assertEquals(1, seen.get(item), "item " + item + " was taken " + seen.get(item) + " times");
        }
        assertTrue(largestSize.get() <= CAPACITY, "the queue held " + largestSize.get() + " items; its bound is 8");
        assertEquals(0, queue.size());
    }

    private static void consumeUntilClosed(BoundedBlockingQueue<Integer> queue, AtomicIntegerArray seen,
            AtomicInteger largestSize) throws InterruptedException {
        while (true) {
            int item;
            try {
                item = queue.take();
            } catch (QueueClosedException closed) {
                return;
            }
            seen.incrementAndGet(item);
            largestSize.accumulateAndGet(queue.size(), Math::max);
        }
    }

    static boolean allParked(List<Thread> waiting, List<AtomicBoolean> asking) {
        for (int i = 0; i < waiting.size(); i++) {
            Thread thread = waiting.get(i);
            if (thread.isAlive() && !(asking.get(i).get() && parked(thread))) {
                return false;
            }
        }
        return true;
    }

    static boolean parked(Thread thread) {
        Thread.State state = thread.getState();
        return state == Thread.State.WAITING || state == Thread.State.TIMED_WAITING || state == Thread.State.BLOCKED;
    }

    static void waitUntil(BooleanSupplier condition, String message) throws InterruptedException {
        long deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(5);
        while (!condition.getAsBoolean()) {
            if (System.nanoTime() > deadline) {
                fail(message);
            }
            Thread.sleep(1);
        }
    }

    /** Work for a helper thread; anything it throws is recorded as a problem. */
    interface Work {
        void run() throws Exception;
    }

    /** Starts daemon helper threads, remembers them, and interrupts the ones still running after each test. */
    static final class Threads {
        /** Every helper thread any test in this class has started, in every run so far. */
        private static final Set<Thread> EVERY_THREAD = ConcurrentHashMap.newKeySet();

        private final List<Thread> started = new CopyOnWriteArrayList<>();
        private final Queue<String> problems = new ConcurrentLinkedQueue<>();

        Thread start(Work work) {
            Thread thread = new Thread(() -> {
                try {
                    work.run();
                } catch (Exception e) {
                    problems.add(e.toString());
                }
            });
            thread.setDaemon(true);
            started.add(thread);
            EVERY_THREAD.add(thread);
            thread.start();
            return thread;
        }

        List<String> problems() {
            return List.copyOf(problems);
        }

        /** Waits up to two seconds in all; a thread still inside the queue fails the test. */
        void join(List<Thread> threads) throws InterruptedException {
            long deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(2);
            for (Thread thread : threads) {
                thread.join(Math.max(1, TimeUnit.NANOSECONDS.toMillis(deadline - System.nanoTime())));
                assertFalse(thread.isAlive(), "a thread is still waiting inside the queue: did close wake every waiter?");
            }
        }

        void stopAll() throws InterruptedException {
            started.forEach(Thread::interrupt);
            long deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(2);
            for (Thread thread : started) {
                thread.join(Math.max(1, TimeUnit.NANOSECONDS.toMillis(deadline - System.nanoTime())));
            }
        }

        /** Fails at once, before the test starts a thread, if helpers from an earlier test are still stuck. */
        static void failIfEarlierThreadsAreStuck() {
            EVERY_THREAD.removeIf(thread -> !thread.isAlive());
            if (!EVERY_THREAD.isEmpty()) {
                fail("Threads from an earlier test are still stuck in the queue: do put and take end when interrupted?");
            }
        }
    }
}
