package eventbus.bus;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertSame;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.junit.jupiter.api.Assertions.fail;

import eventbus.events.OrderPlaced;
import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Deque;
import java.util.List;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.Executor;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicInteger;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Tag;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.Timeout;

/** Ordering tests run on an executor the test drives, newest task first; the races use a real pool. */
@Timeout(10)
@DisplayName("EventBus retries and dead letters, part 3")
class RetryTest {
    private static final int SUBSCRIBERS = 4;
    private static final int EVENTS = 200;

    /** Every pool thread this class has made, in every run so far. */
    private static final Set<Thread> EVERY_THREAD = ConcurrentHashMap.newKeySet();

    private final NewestFirstExecutor manual = new NewestFirstExecutor();
    private final List<ExecutorService> pools = new ArrayList<>();
    private final List<String> heard = Collections.synchronizedList(new ArrayList<>());

    @BeforeEach
    void noThreadsLeftOver() {
        EVERY_THREAD.removeIf(thread -> !thread.isAlive());
        if (!EVERY_THREAD.isEmpty()) {
            fail("Pool threads from an earlier test are still running: is a handler stuck?");
        }
    }

    @AfterEach
    void shutDownPools() throws InterruptedException {
        for (ExecutorService pool : pools) {
            pool.shutdownNow();
            assertTrue(pool.awaitTermination(2, TimeUnit.SECONDS), "a pool thread is stuck inside a handler");
        }
    }

    @Test
    @DisplayName("a handler that fails twice and then succeeds is tried three times, and leaves no dead letter")
    void retriedUntilSuccess() {
        EventBus bus = new EventBus(manual, RetryPolicy.upTo(3));
        AtomicInteger attempts = new AtomicInteger();
        bus.subscribe("inventory", OrderPlaced.class, placed -> {
            if (attempts.incrementAndGet() < 3) {
                throw new IllegalStateException("the stock database is busy");
            }
        });

        bus.publish(new OrderPlaced("A-17", 1250));
        manual.runAll();

        assertEquals(3, attempts.get());
        assertEquals(List.of(), bus.deadLetters());
    }

    @Test
    @DisplayName("a delivery that keeps failing becomes a dead letter with its event, subscriber, attempts and last failure")
    void deadLetterRecorded() {
        EventBus bus = new EventBus(manual, RetryPolicy.upTo(3));
        IllegalStateException down = new IllegalStateException("no mail server");
        OrderPlaced placed = new OrderPlaced("A-17", 1250);
        bus.subscribe("mailer", OrderPlaced.class, event -> {
            throw down;
        });

        bus.publish(placed);
        manual.runAll();

        assertEquals(1, bus.deadLetters().size());
        DeadLetter dead = bus.deadLetters().get(0);
        assertEquals(placed, dead.event());
        assertEquals("mailer", dead.subscriber());
        assertEquals(3, dead.attempts());
        assertSame(down, dead.lastFailure());
    }

    @Test
    @DisplayName("retries finish before the subscriber's next event is delivered")
    void retriesKeepTheOrder() {
        EventBus bus = new EventBus(manual, RetryPolicy.upTo(3));
        AtomicInteger firstEventAttempts = new AtomicInteger();
        bus.subscribe("inventory", OrderPlaced.class, placed -> {
            heard.add(placed.orderId());
            if (placed.orderId().equals("A-1") && firstEventAttempts.incrementAndGet() < 3) {
                throw new IllegalStateException("busy");
            }
        });

        bus.publish(new OrderPlaced("A-1", 1));
        bus.publish(new OrderPlaced("A-2", 2));
        manual.runAll();

        assertEquals(List.of("A-1", "A-1", "A-1", "A-2"), List.copyOf(heard),
                "retry inside the subscriber's lane, before its next event starts");
    }

    @Test
    @DisplayName("with RetryPolicy.never(), the first failure goes straight to the dead letters")
    void neverRetries() {
        EventBus bus = new EventBus(manual, RetryPolicy.never());
        AtomicInteger attempts = new AtomicInteger();
        bus.subscribe("mailer", OrderPlaced.class, placed -> {
            attempts.incrementAndGet();
            throw new IllegalStateException("no mail server");
        });

        bus.publish(new OrderPlaced("A-17", 1250));
        manual.runAll();

        assertEquals(1, attempts.get());
        assertEquals(1, bus.deadLetters().get(0).attempts());
    }

    @Tag("concurrency")
    @Test
    @DisplayName("subscribers failing on four threads at once all reach the dead-letter list")
    void deadLettersFromManyThreads() throws InterruptedException {
        ExecutorService pool = pool(4);
        EventBus bus = new EventBus(pool, RetryPolicy.never());
        for (int s = 0; s < SUBSCRIBERS; s++) {
            bus.subscribe("subscriber-" + s, OrderPlaced.class, placed -> {
                throw new IllegalStateException("always fails");
            });
        }

        for (int n = 0; n < EVENTS; n++) {
            bus.publish(new OrderPlaced("A-" + n, n));
        }
        pool.shutdown();
        assertTrue(pool.awaitTermination(5, TimeUnit.SECONDS), "every lane should drain");

        assertEquals(SUBSCRIBERS * EVENTS, bus.deadLetters().size(), "a dead letter was lost: keep them in a thread-safe list");
    }

    @Tag("concurrency")
    @Test
    @DisplayName("one subscriber's dead letters keep the order its events were published")
    void deadLetterOrder() throws InterruptedException {
        ExecutorService pool = pool(4);
        EventBus bus = new EventBus(pool, RetryPolicy.upTo(2));
        bus.subscribe("mailer", OrderPlaced.class, placed -> {
            throw new IllegalStateException("no mail server");
        });
        bus.subscribe("inventory", OrderPlaced.class, placed -> heard.add(placed.orderId()));

        for (int n = 0; n < EVENTS; n++) {
            bus.publish(new OrderPlaced("A-" + n, n));
        }
        pool.shutdown();
        assertTrue(pool.awaitTermination(5, TimeUnit.SECONDS), "every lane should drain");

        List<String> deadOrders = bus.deadLetters().stream().map(dead -> ((OrderPlaced) dead.event()).orderId()).toList();
        List<String> published = new ArrayList<>();
        for (int n = 0; n < EVENTS; n++) {
            published.add("A-" + n);
        }
        assertEquals(published, deadOrders);
        assertEquals(published, List.copyOf(heard));
    }

    private ExecutorService pool(int threads) {
        ExecutorService pool = Executors.newFixedThreadPool(threads, work -> {
            Thread thread = new Thread(work);
            thread.setDaemon(true);
            EVERY_THREAD.add(thread);
            return thread;
        });
        pools.add(pool);
        return pool;
    }

    /** An executor the test drives: execute only queues a task, and runAll runs the newest task first. */
    static final class NewestFirstExecutor implements Executor {
        private final Deque<Runnable> tasks = new ArrayDeque<>();

        @Override
        public synchronized void execute(Runnable task) {
            tasks.push(task);
        }

        /** Runs queued tasks, newest first, until none are left, including tasks they queue. */
        void runAll() {
            for (Runnable task = next(); task != null; task = next()) {
                task.run();
            }
        }

        private synchronized Runnable next() {
            return tasks.poll();
        }
    }
}
