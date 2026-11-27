package boundedblockingqueue;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.fail;

import java.util.ArrayList;
import java.util.List;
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

/** Each race parks threads inside put() or take() first, then makes the move that should wake them. */
@Timeout(10)
@DisplayName("BoundedBlockingQueue, part 1")
class BoundedBlockingQueueTest {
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
    @DisplayName("items come out in the order they were put")
    void firstInFirstOut() throws InterruptedException {
        BoundedBlockingQueue<String> queue = new BoundedBlockingQueue<>(3);

        queue.put("latte");
        queue.put("mocha");
        queue.put("flat white");

        assertEquals("latte", queue.take());
        assertEquals("mocha", queue.take());
        assertEquals("flat white", queue.take());
    }

    @Test
    @DisplayName("size counts the items waiting, and capacity is the bound")
    void sizeAndCapacity() throws InterruptedException {
        BoundedBlockingQueue<String> queue = new BoundedBlockingQueue<>(3);
        queue.put("latte");
        queue.put("mocha");

        assertEquals(2, queue.size());
        assertEquals(3, queue.capacity());
    }

    @Test
    @DisplayName("twenty puts and takes through a queue of three keep their order as the buffer wraps around")
    void wrapsAround() throws InterruptedException {
        BoundedBlockingQueue<Integer> queue = new BoundedBlockingQueue<>(3);
        List<Integer> out = new ArrayList<>();
        queue.put(0);
        queue.put(1);

        for (int next = 2; next < 20; next++) {
            queue.put(next);
            out.add(queue.take());
        }
        out.add(queue.take());
        out.add(queue.take());

        List<Integer> expected = new ArrayList<>();
        for (int i = 0; i < 20; i++) {
            expected.add(i);
        }
        assertEquals(expected, out);
        assertEquals(0, queue.size());
    }

    @Tag("concurrency")
    @Test
    @DisplayName("take waits on an empty queue until another thread puts an item")
    void takeWaitsForAnItem() throws InterruptedException {
        BoundedBlockingQueue<String> queue = new BoundedBlockingQueue<>(2);
        AtomicBoolean asking = new AtomicBoolean();
        Queue<String> got = new ConcurrentLinkedQueue<>();
        Thread consumer = threads.start(() -> {
            asking.set(true);
            got.add(queue.take());
        });
        waitUntil(() -> (asking.get() && parked(consumer)) || !consumer.isAlive(),
                "the consumer should wait inside take() while the queue is empty");
        assertEquals(List.of(), List.copyOf(got), "take() returned from an empty queue");

        queue.put("latte");

        threads.join(consumer);
        assertEquals(List.of(), threads.problems());
        assertEquals(List.of("latte"), List.copyOf(got));
        assertEquals(0, queue.size());
    }

    @Tag("concurrency")
    @Test
    @DisplayName("put waits on a full queue until another thread takes an item")
    void putWaitsForRoom() throws InterruptedException {
        BoundedBlockingQueue<String> queue = new BoundedBlockingQueue<>(1);
        queue.put("latte");
        AtomicBoolean asking = new AtomicBoolean();
        AtomicBoolean done = new AtomicBoolean();
        Thread producer = threads.start(() -> {
            asking.set(true);
            queue.put("mocha");
            done.set(true);
        });
        waitUntil(() -> (asking.get() && parked(producer)) || !producer.isAlive(),
                "the producer should wait inside put() while the queue is full");
        assertFalse(done.get(), "put() added an item to a full queue");

        assertEquals("latte", queue.take());

        threads.join(producer);
        assertEquals(List.of(), threads.problems());
        assertEquals(1, queue.size());
        assertEquals("mocha", queue.take());
    }

    @Tag("concurrency")
    @Test
    @DisplayName("two consumers waiting on an empty queue each get one of the next two items")
    void twoWaitingConsumers() throws InterruptedException {
        BoundedBlockingQueue<String> queue = new BoundedBlockingQueue<>(2);
        Queue<String> got = new ConcurrentLinkedQueue<>();
        List<AtomicBoolean> asking = List.of(new AtomicBoolean(), new AtomicBoolean());
        List<Thread> consumers = new ArrayList<>();
        for (AtomicBoolean asked : asking) {
            consumers.add(threads.start(() -> {
                asked.set(true);
                got.add(queue.take());
            }));
        }
        waitUntil(() -> allParked(consumers, asking), "both consumers should wait inside take()");

        queue.put("latte");
        queue.put("mocha");

        threads.join(consumers);
        assertEquals(List.of(), threads.problems());
        assertEquals(Set.of("latte", "mocha"), Set.copyOf(got));
        assertEquals(2, got.size(), "each item should go to exactly one consumer");
    }

    @Tag("concurrency")
    @Test
    @DisplayName("two producers waiting on a full queue both finish as items are taken")
    void twoWaitingProducers() throws InterruptedException {
        BoundedBlockingQueue<String> queue = new BoundedBlockingQueue<>(1);
        queue.put("latte");
        List<AtomicBoolean> asking = List.of(new AtomicBoolean(), new AtomicBoolean());
        List<String> drinks = List.of("mocha", "cortado");
        List<Thread> producers = new ArrayList<>();
        for (int i = 0; i < 2; i++) {
            AtomicBoolean asked = asking.get(i);
            String drink = drinks.get(i);
            producers.add(threads.start(() -> {
                asked.set(true);
                queue.put(drink);
            }));
        }
        waitUntil(() -> allParked(producers, asking), "both producers should wait inside put()");

        List<String> taken = new CopyOnWriteArrayList<>();
        Thread consumer = threads.start(() -> {
            for (int i = 0; i < 3; i++) {
                taken.add(queue.take());
            }
        });

        threads.join(consumer);
        threads.join(producers);
        assertEquals(List.of(), threads.problems());
        assertEquals("latte", taken.get(0));
        assertEquals(Set.of("mocha", "cortado"), Set.copyOf(taken.subList(1, 3)));
        assertEquals(0, queue.size());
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

        void join(Thread thread) throws InterruptedException {
            join(List.of(thread));
        }

        /** Waits up to two seconds in all; a thread still inside the queue fails the test. */
        void join(List<Thread> threads) throws InterruptedException {
            long deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(2);
            for (Thread thread : threads) {
                thread.join(Math.max(1, TimeUnit.NANOSECONDS.toMillis(deadline - System.nanoTime())));
                assertFalse(thread.isAlive(), "a thread is still waiting inside the queue: was it ever woken?");
            }
        }

        /** Interrupts every helper still running, then waits up to two seconds in all for them to end. */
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
