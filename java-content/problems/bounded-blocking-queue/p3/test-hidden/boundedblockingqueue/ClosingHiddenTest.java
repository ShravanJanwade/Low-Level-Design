package boundedblockingqueue;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.junit.jupiter.api.Assertions.fail;

import java.util.ArrayList;
import java.util.Collections;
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
import java.util.concurrent.atomic.AtomicReference;
import java.util.function.BooleanSupplier;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Tag;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.Timeout;

@Timeout(10)
@DisplayName("BoundedBlockingQueue closing and stress, part 3, hidden cases")
class ClosingHiddenTest {
    private static final int PRODUCERS = 3;
    private static final int ITEMS_EACH = 200;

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
    @DisplayName("closing twice does no harm, and isClosed reports it")
    void closeTwice() {
        BoundedBlockingQueue<String> queue = new BoundedBlockingQueue<>(2);
        assertFalse(queue.isClosed());

        queue.close();
        queue.close();

        assertTrue(queue.isClosed());
        assertThrows(QueueClosedException.class, () -> queue.put("latte"));
    }

    @Test
    @DisplayName("consumers drain the items left at close before they see the queue closed")
    void consumersDrainFirst() throws InterruptedException {
        BoundedBlockingQueue<Integer> queue = new BoundedBlockingQueue<>(5);
        for (int i = 1; i <= 5; i++) {
            queue.put(i);
        }
        queue.close();
        List<Integer> taken = Collections.synchronizedList(new ArrayList<>());
        List<Thread> consumers = new ArrayList<>();
        for (int c = 0; c < 2; c++) {
            consumers.add(threads.start(() -> {
                try {
                    while (true) {
                        taken.add(queue.take());
                    }
                } catch (QueueClosedException closed) {
                    // drained
                }
            }));
        }

        threads.join(consumers);

        assertEquals(List.of(), threads.problems());
        List<Integer> sorted = new ArrayList<>(taken);
        Collections.sort(sorted);
        assertEquals(List.of(1, 2, 3, 4, 5), sorted);
    }

    @Tag("concurrency")
    @Test
    @DisplayName("a single consumer gets each producer's items in the order that producer put them")
    void perProducerOrder() throws InterruptedException {
        BoundedBlockingQueue<Integer> queue = new BoundedBlockingQueue<>(4);
        List<Integer> taken = Collections.synchronizedList(new ArrayList<>());
        CountDownLatch start = new CountDownLatch(1);
        List<Thread> producers = new ArrayList<>();
        for (int p = 0; p < PRODUCERS; p++) {
            int first = p * 1000;
            producers.add(threads.start(() -> {
                start.await();
                for (int i = 0; i < ITEMS_EACH; i++) {
                    queue.put(first + i);
                }
            }));
        }
        Thread consumer = threads.start(() -> {
            try {
                while (true) {
                    taken.add(queue.take());
                }
            } catch (QueueClosedException closed) {
                // every producer has finished
            }
        });

        start.countDown();
        threads.join(producers);
        queue.close();
        threads.join(List.of(consumer));

        assertEquals(List.of(), threads.problems());
        assertEquals(PRODUCERS * ITEMS_EACH, taken.size());
        int[] next = new int[PRODUCERS];
        for (int item : List.copyOf(taken)) {
            int producer = item / 1000;
            assertEquals(next[producer], item % 1000, "producer " + producer + "'s items came out of order");
            next[producer]++;
        }
    }

    @Tag("concurrency")
    @Test
    @DisplayName("a consumer waiting in poll wakes at close and gets empty long before its timeout")
    void closeWakesPoll() throws InterruptedException {
        BoundedBlockingQueue<String> queue = new BoundedBlockingQueue<>(2);
        AtomicBoolean asking = new AtomicBoolean();
        AtomicReference<Optional<String>> polled = new AtomicReference<>();
        Thread consumer = threads.start(() -> {
            asking.set(true);
            polled.set(queue.poll(30, TimeUnit.SECONDS));
        });
        waitUntil(() -> (asking.get() && parked(consumer)) || !consumer.isAlive(),
                "the consumer should wait inside poll() while the queue is empty");

        queue.close();

        threads.join(List.of(consumer));
        assertEquals(List.of(), threads.problems());
        assertEquals(Optional.empty(), polled.get());
    }

    @Tag("concurrency")
    @Test
    @DisplayName("a producer waiting in offer wakes at close and gets QueueClosedException")
    void closeWakesOffer() throws InterruptedException {
        BoundedBlockingQueue<String> queue = new BoundedBlockingQueue<>(1);
        queue.put("latte");
        AtomicBoolean asking = new AtomicBoolean();
        AtomicReference<String> outcome = new AtomicReference<>();
        Thread producer = threads.start(() -> {
            asking.set(true);
            try {
                outcome.set("offered " + queue.offer("mocha", 30, TimeUnit.SECONDS));
            } catch (QueueClosedException closed) {
                outcome.set("closed");
            }
        });
        waitUntil(() -> (asking.get() && parked(producer)) || !producer.isAlive(),
                "the producer should wait inside offer() while the queue is full");

        queue.close();

        threads.join(List.of(producer));
        assertEquals(List.of(), threads.problems());
        assertEquals("closed", outcome.get());
        assertEquals(1, queue.size());
    }

    private static boolean parked(Thread thread) {
        Thread.State state = thread.getState();
        return state == Thread.State.WAITING || state == Thread.State.TIMED_WAITING || state == Thread.State.BLOCKED;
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

    private interface Work {
        void run() throws Exception;
    }

    /** Starts daemon helper threads, remembers them, and interrupts the ones still running after each test. */
    private static final class Threads {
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

        static void failIfEarlierThreadsAreStuck() {
            EVERY_THREAD.removeIf(thread -> !thread.isAlive());
            if (!EVERY_THREAD.isEmpty()) {
                fail("Threads from an earlier test are still stuck in the queue: do put and take end when interrupted?");
            }
        }
    }
}
