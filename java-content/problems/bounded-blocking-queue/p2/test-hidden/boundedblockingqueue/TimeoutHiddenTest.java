package boundedblockingqueue;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.junit.jupiter.api.Assertions.fail;

import java.util.List;
import java.util.Optional;
import java.util.Queue;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ConcurrentLinkedQueue;
import java.util.concurrent.CopyOnWriteArrayList;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.function.BooleanSupplier;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Tag;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.Timeout;

@Timeout(10)
@DisplayName("BoundedBlockingQueue timeouts, part 2, hidden cases")
class TimeoutHiddenTest {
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
    @DisplayName("offer rejects a null item")
    void offerRejectsNull() {
        BoundedBlockingQueue<String> queue = new BoundedBlockingQueue<>(2);

        assertThrows(NullPointerException.class, () -> queue.offer(null, 1, TimeUnit.SECONDS));
        assertEquals(0, queue.size());
    }

    @Test
    @DisplayName("a negative timeout behaves like zero: offer returns false and poll returns empty at once")
    void negativeTimeout() throws InterruptedException {
        BoundedBlockingQueue<String> queue = new BoundedBlockingQueue<>(1);

        assertEquals(Optional.empty(), queue.poll(-5, TimeUnit.SECONDS));
        queue.put("latte");
        assertFalse(queue.offer("mocha", -5, TimeUnit.SECONDS));
    }

    @Test
    @DisplayName("poll with a timeout takes items oldest first when they are already there")
    void pollKeepsOrder() throws InterruptedException {
        BoundedBlockingQueue<String> queue = new BoundedBlockingQueue<>(3);
        queue.put("latte");
        queue.put("mocha");

        assertEquals(Optional.of("latte"), queue.poll(1, TimeUnit.SECONDS));
        assertEquals(Optional.of("mocha"), queue.poll(1, TimeUnit.SECONDS));
    }

    @Tag("concurrency")
    @Test
    @DisplayName("an interrupted poll throws InterruptedException")
    void interruptedPoll() throws InterruptedException {
        BoundedBlockingQueue<String> queue = new BoundedBlockingQueue<>(1);
        AtomicBoolean asking = new AtomicBoolean();
        AtomicBoolean interrupted = new AtomicBoolean();
        Thread consumer = threads.start(() -> {
            asking.set(true);
            try {
                queue.poll(5, TimeUnit.SECONDS);
            } catch (InterruptedException e) {
                interrupted.set(true);
            }
        });
        waitUntil(() -> (asking.get() && parked(consumer)) || !consumer.isAlive(),
                "the consumer should wait inside poll() while the queue is empty");

        consumer.interrupt();
        threads.join(consumer);

        assertTrue(interrupted.get(), "poll() should throw InterruptedException when interrupted while waiting");
    }

    @Tag("concurrency")
    @Test
    @DisplayName("an interrupted offer throws InterruptedException and adds nothing")
    void interruptedOffer() throws InterruptedException {
        BoundedBlockingQueue<String> queue = new BoundedBlockingQueue<>(1);
        queue.put("latte");
        AtomicBoolean asking = new AtomicBoolean();
        AtomicBoolean interrupted = new AtomicBoolean();
        Thread producer = threads.start(() -> {
            asking.set(true);
            try {
                queue.offer("mocha", 5, TimeUnit.SECONDS);
            } catch (InterruptedException e) {
                interrupted.set(true);
            }
        });
        waitUntil(() -> (asking.get() && parked(producer)) || !producer.isAlive(),
                "the producer should wait inside offer() while the queue is full");

        producer.interrupt();
        threads.join(producer);

        assertTrue(interrupted.get(), "offer() should throw InterruptedException when interrupted while waiting");
        assertEquals(1, queue.size());
        assertEquals("latte", queue.take());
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

        void join(Thread thread) throws InterruptedException {
            thread.join(2_000);
            assertFalse(thread.isAlive(), "a thread is still waiting inside the queue after two seconds");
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
                fail("Threads from an earlier test are still stuck in the queue: do offer and poll end when interrupted?");
            }
        }
    }
}
