package boundedblockingqueue;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.junit.jupiter.api.Assertions.fail;

import java.util.ArrayList;
import java.util.List;
import java.util.Queue;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ConcurrentLinkedQueue;
import java.util.concurrent.CopyOnWriteArrayList;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.concurrent.atomic.AtomicIntegerArray;
import java.util.function.BooleanSupplier;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Tag;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.Timeout;

@Timeout(10)
@DisplayName("BoundedBlockingQueue, part 1, hidden cases")
class BoundedBlockingQueueHiddenTest {
    private static final int ITEMS = 200;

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
    @DisplayName("rejects a capacity below one")
    void rejectsBadCapacity() {
        assertThrows(IllegalArgumentException.class, () -> new BoundedBlockingQueue<String>(0));
        assertThrows(IllegalArgumentException.class, () -> new BoundedBlockingQueue<String>(-3));
    }

    @Test
    @DisplayName("put rejects a null item")
    void rejectsNull() {
        BoundedBlockingQueue<String> queue = new BoundedBlockingQueue<>(2);

        assertThrows(NullPointerException.class, () -> queue.put(null));
        assertEquals(0, queue.size());
    }

    @Test
    @DisplayName("a queue of capacity one alternates put and take")
    void capacityOne() throws InterruptedException {
        BoundedBlockingQueue<Integer> queue = new BoundedBlockingQueue<>(1);

        for (int i = 0; i < 5; i++) {
            queue.put(i);
            assertEquals(1, queue.size());
            assertEquals(i, queue.take());
        }
        assertEquals(0, queue.size());
    }

    @Tag("concurrency")
    @Test
    @DisplayName("an interrupted take throws InterruptedException and leaves the queue unchanged")
    void interruptedTake() throws InterruptedException {
        BoundedBlockingQueue<String> queue = new BoundedBlockingQueue<>(2);
        AtomicBoolean asking = new AtomicBoolean();
        AtomicBoolean interrupted = new AtomicBoolean();
        Thread consumer = threads.start(() -> {
            asking.set(true);
            try {
                queue.take();
            } catch (InterruptedException e) {
                interrupted.set(true);
            }
        });
        waitUntil(() -> (asking.get() && parked(consumer)) || !consumer.isAlive(),
                "the consumer should wait inside take() while the queue is empty");

        consumer.interrupt();
        threads.join(consumer);

        assertTrue(interrupted.get(), "take() should throw InterruptedException when interrupted while waiting");
        queue.put("latte");
        assertEquals(1, queue.size(), "the interrupted consumer must not take a later item");
    }

    @Tag("concurrency")
    @Test
    @DisplayName("an interrupted put throws InterruptedException and adds nothing")
    void interruptedPut() throws InterruptedException {
        BoundedBlockingQueue<String> queue = new BoundedBlockingQueue<>(1);
        queue.put("latte");
        AtomicBoolean asking = new AtomicBoolean();
        AtomicBoolean interrupted = new AtomicBoolean();
        Thread producer = threads.start(() -> {
            asking.set(true);
            try {
                queue.put("mocha");
            } catch (InterruptedException e) {
                interrupted.set(true);
            }
        });
        waitUntil(() -> (asking.get() && parked(producer)) || !producer.isAlive(),
                "the producer should wait inside put() while the queue is full");

        producer.interrupt();
        threads.join(producer);

        assertTrue(interrupted.get(), "put() should throw InterruptedException when interrupted while waiting");
        assertEquals(1, queue.size());
        assertEquals("latte", queue.take());
        assertEquals(0, queue.size(), "the interrupted put must not add its item");
    }

    @Tag("concurrency")
    @Test
    @DisplayName("two producers and two consumers move two hundred items through a queue of two, each arriving once")
    void producersAndConsumers() throws InterruptedException {
        BoundedBlockingQueue<Integer> queue = new BoundedBlockingQueue<>(2);
        AtomicIntegerArray seen = new AtomicIntegerArray(ITEMS);
        CountDownLatch start = new CountDownLatch(1);
        List<Thread> workers = new ArrayList<>();
        for (int p = 0; p < 2; p++) {
            int first = p * (ITEMS / 2);
            workers.add(threads.start(() -> {
                start.await();
                for (int item = first; item < first + ITEMS / 2; item++) {
                    queue.put(item);
                }
            }));
        }
        for (int c = 0; c < 2; c++) {
            workers.add(threads.start(() -> {
                start.await();
                for (int i = 0; i < ITEMS / 2; i++) {
                    seen.incrementAndGet(queue.take());
                }
            }));
        }

        start.countDown();

        threads.join(workers);
        assertEquals(List.of(), threads.problems());
        for (int item = 0; item < ITEMS; item++) {
            assertEquals(1, seen.get(item), "item " + item + " arrived " + seen.get(item) + " times");
        }
        assertEquals(0, queue.size());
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

        void join(Thread thread) throws InterruptedException {
            join(List.of(thread));
        }

        void join(List<Thread> threads) throws InterruptedException {
            long deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(2);
            for (Thread thread : threads) {
                thread.join(Math.max(1, TimeUnit.NANOSECONDS.toMillis(deadline - System.nanoTime())));
                assertFalse(thread.isAlive(), "a thread is still waiting inside the queue: was it ever woken?");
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
