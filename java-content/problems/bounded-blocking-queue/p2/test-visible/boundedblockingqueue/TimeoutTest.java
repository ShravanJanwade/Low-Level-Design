package boundedblockingqueue;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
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
import java.util.concurrent.atomic.AtomicReference;
import java.util.function.BooleanSupplier;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Tag;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.Timeout;

/** Timeouts that should expire are short; timeouts that should not are five seconds, generous on a busy machine. */
@Timeout(10)
@DisplayName("BoundedBlockingQueue timeouts, part 2")
class TimeoutTest {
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
    @DisplayName("offer adds the item at once when there is room")
    void offerWithRoom() throws InterruptedException {
        BoundedBlockingQueue<String> queue = new BoundedBlockingQueue<>(2);

        assertTrue(queue.offer("latte", 0, TimeUnit.MILLISECONDS));

        assertEquals(1, queue.size());
        assertEquals("latte", queue.take());
    }

    @Test
    @DisplayName("offer returns false when the queue stays full past the timeout, and adds nothing")
    void offerTimesOut() throws InterruptedException {
        BoundedBlockingQueue<String> queue = new BoundedBlockingQueue<>(1);
        queue.put("latte");

        assertFalse(queue.offer("mocha", 20, TimeUnit.MILLISECONDS));

        assertEquals(1, queue.size());
        assertEquals("latte", queue.take());
    }

    @Test
    @DisplayName("poll returns empty when the queue stays empty past the timeout")
    void pollTimesOut() throws InterruptedException {
        BoundedBlockingQueue<String> queue = new BoundedBlockingQueue<>(2);

        assertEquals(Optional.empty(), queue.poll(20, TimeUnit.MILLISECONDS));
    }

    @Test
    @DisplayName("a zero timeout never waits: offer on a full queue and poll on an empty one return at once")
    void zeroTimeoutNeverWaits() throws InterruptedException {
        BoundedBlockingQueue<String> full = new BoundedBlockingQueue<>(1);
        full.put("latte");
        BoundedBlockingQueue<String> empty = new BoundedBlockingQueue<>(1);
        AtomicReference<Boolean> offered = new AtomicReference<>();
        AtomicReference<Optional<String>> polled = new AtomicReference<>();

        Thread caller = threads.start(() -> {
            offered.set(full.offer("mocha", 0, TimeUnit.SECONDS));
            polled.set(empty.poll(0, TimeUnit.SECONDS));
        });

        threads.join(caller);
        assertEquals(List.of(), threads.problems());
        assertEquals(false, offered.get());
        assertEquals(Optional.empty(), polled.get());
    }

    @Tag("concurrency")
    @Test
    @DisplayName("offer waits for room and succeeds when a take frees a slot in time")
    void offerWaitsForRoom() throws InterruptedException {
        BoundedBlockingQueue<String> queue = new BoundedBlockingQueue<>(1);
        queue.put("latte");
        AtomicBoolean asking = new AtomicBoolean();
        AtomicReference<Boolean> offered = new AtomicReference<>();
        Thread producer = threads.start(() -> {
            asking.set(true);
            offered.set(queue.offer("mocha", 5, TimeUnit.SECONDS));
        });
        waitUntil(() -> (asking.get() && parked(producer)) || !producer.isAlive(),
                "the producer should wait inside offer() while the queue is full");
        assertEquals(null, offered.get(), "offer() gave up long before its five seconds were up");

        assertEquals("latte", queue.take());

        threads.join(producer);
        assertEquals(List.of(), threads.problems());
        assertEquals(true, offered.get());
        assertEquals("mocha", queue.take());
    }

    @Tag("concurrency")
    @Test
    @DisplayName("poll waits for an item and returns it when a put arrives in time")
    void pollWaitsForAnItem() throws InterruptedException {
        BoundedBlockingQueue<String> queue = new BoundedBlockingQueue<>(1);
        AtomicBoolean asking = new AtomicBoolean();
        AtomicReference<Optional<String>> polled = new AtomicReference<>();
        Thread consumer = threads.start(() -> {
            asking.set(true);
            polled.set(queue.poll(5, TimeUnit.SECONDS));
        });
        waitUntil(() -> (asking.get() && parked(consumer)) || !consumer.isAlive(),
                "the consumer should wait inside poll() while the queue is empty");
        assertEquals(null, polled.get(), "poll() gave up long before its five seconds were up");

        queue.put("latte");

        threads.join(consumer);
        assertEquals(List.of(), threads.problems());
        assertEquals(Optional.of("latte"), polled.get());
        assertEquals(0, queue.size());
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

        /** Waits up to two seconds; a thread still inside the queue fails the test. */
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

        /** Fails at once, before the test starts a thread, if helpers from an earlier test are still stuck. */
        static void failIfEarlierThreadsAreStuck() {
            EVERY_THREAD.removeIf(thread -> !thread.isAlive());
            if (!EVERY_THREAD.isEmpty()) {
                fail("Threads from an earlier test are still stuck in the queue: do offer and poll end when interrupted?");
            }
        }
    }
}
