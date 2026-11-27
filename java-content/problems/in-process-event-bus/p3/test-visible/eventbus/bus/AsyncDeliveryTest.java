package eventbus.bus;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.junit.jupiter.api.Assertions.fail;

import eventbus.events.OrderPlaced;
import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Deque;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.CopyOnWriteArrayList;
import java.util.concurrent.CountDownLatch;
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

/** Ordering tests run on an executor that the test drives and that runs the newest task first; races use a real pool. */
@Timeout(10)
@DisplayName("EventBus asynchronous delivery, from part 2")
class AsyncDeliveryTest {
    private static final int PUBLISHERS = 4;
    private static final int EVENTS_EACH = 200;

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
    @DisplayName("publish returns before any handler runs, and the executor runs the deliveries")
    void publishDoesNotWait() {
        EventBus bus = new EventBus(manual, RetryPolicy.never());
        bus.subscribe("inventory", OrderPlaced.class, placed -> heard.add(placed.orderId()));

        bus.publish(new OrderPlaced("A-17", 1250));

        assertEquals(List.of(), List.copyOf(heard), "publish must hand the delivery to the executor, not run it");
        manual.runAll();
        assertEquals(List.of("A-17"), List.copyOf(heard));
    }

    @Test
    @DisplayName("events reach a subscriber in the order they were published, even when the executor runs newer tasks first")
    void orderPerSubscriber() {
        EventBus bus = new EventBus(manual, RetryPolicy.never());
        bus.subscribe("inventory", OrderPlaced.class, placed -> heard.add(placed.orderId()));

        for (int n = 1; n <= 5; n++) {
            bus.publish(new OrderPlaced("A-" + n, n));
        }
        manual.runAll();

        assertEquals(List.of("A-1", "A-2", "A-3", "A-4", "A-5"), List.copyOf(heard),
                "give each subscriber a lane that runs its deliveries one at a time, in order");
    }

    @Test
    @DisplayName("a cancelled subscriber gets none of the events still queued for it")
    void cancelDropsQueuedEvents() {
        EventBus bus = new EventBus(manual, RetryPolicy.never());
        Subscription inventory = bus.subscribe("inventory", OrderPlaced.class, placed -> heard.add(placed.orderId()));
        bus.publish(new OrderPlaced("A-1", 1));
        bus.publish(new OrderPlaced("A-2", 2));

        inventory.cancel();
        manual.runAll();

        assertEquals(List.of(), List.copyOf(heard), "check the subscription is still active when each delivery runs");
    }

    @Test
    @DisplayName("a handler that throws still receives the subscriber's next event")
    void failureKeepsTheLaneGoing() {
        EventBus bus = new EventBus(manual, RetryPolicy.never());
        bus.subscribe("mailer", OrderPlaced.class, placed -> {
            heard.add(placed.orderId());
            if (placed.orderId().equals("A-1")) {
                throw new IllegalStateException("the mail server is down");
            }
        });

        bus.publish(new OrderPlaced("A-1", 1));
        bus.publish(new OrderPlaced("A-2", 2));
        manual.runAll();

        assertEquals(List.of("A-1", "A-2"), List.copyOf(heard));
    }

    @Tag("concurrency")
    @Test
    @DisplayName("a slow subscriber never holds up another subscriber")
    void slowSubscriberIsolated() throws InterruptedException {
        EventBus bus = new EventBus(pool(2), RetryPolicy.never());
        CountDownLatch slowStarted = new CountDownLatch(1);
        CountDownLatch release = new CountDownLatch(1);
        CountDownLatch quickGotIt = new CountDownLatch(1);
        bus.subscribe("slow", OrderPlaced.class, placed -> {
            slowStarted.countDown();
            awaitQuietly(release);
        });
        bus.subscribe("quick", OrderPlaced.class, placed -> quickGotIt.countDown());
        try {
            bus.publish(new OrderPlaced("A-17", 1250));
            assertTrue(slowStarted.await(5, TimeUnit.SECONDS), "the slow subscriber should start its delivery");

            assertTrue(quickGotIt.await(5, TimeUnit.SECONDS),
                    "the quick subscriber waited for the slow one: give every subscriber a lane of its own");
        } finally {
            release.countDown();
        }
    }

    @Tag("concurrency")
    @Test
    @DisplayName("four threads publish two hundred events each: every subscriber gets each event once, and each publisher's events in order")
    void manyPublishers() throws InterruptedException {
        EventBus bus = new EventBus(pool(4), RetryPolicy.never());
        Map<String, List<Integer>> received = new ConcurrentHashMap<>();
        CountDownLatch delivered = new CountDownLatch(2 * PUBLISHERS * EVENTS_EACH);
        for (String name : List.of("inventory", "mailer")) {
            List<Integer> mine = new CopyOnWriteArrayList<>();
            received.put(name, mine);
            bus.subscribe(name, OrderPlaced.class, placed -> {
                mine.add((int) placed.totalCents());
                delivered.countDown();
            });
        }
        CountDownLatch start = new CountDownLatch(1);
        List<Thread> publishers = new ArrayList<>();
        for (int p = 0; p < PUBLISHERS; p++) {
            int first = p * 1000;
            publishers.add(startDaemon(() -> {
                awaitQuietly(start);
                for (int i = 0; i < EVENTS_EACH; i++) {
                    bus.publish(new OrderPlaced("P" + first, first + i));
                }
            }));
        }

        start.countDown();

        assertTrue(delivered.await(5, TimeUnit.SECONDS), "every event should reach both subscribers");
        for (Thread publisher : publishers) {
            publisher.join(2_000);
        }
        for (List<Integer> mine : received.values()) {
            assertEquals(PUBLISHERS * EVENTS_EACH, mine.size());
            int[] next = new int[PUBLISHERS];
            for (int value : mine) {
                int publisher = value / 1000;
                assertEquals(next[publisher], value % 1000, "one publisher's events arrived out of order");
                next[publisher]++;
            }
        }
    }

    private ExecutorService pool(int threads) {
        AtomicInteger count = new AtomicInteger();
        ExecutorService pool = Executors.newFixedThreadPool(threads, work -> {
            Thread thread = new Thread(work, "bus-test-" + count.incrementAndGet());
            thread.setDaemon(true);
            EVERY_THREAD.add(thread);
            return thread;
        });
        pools.add(pool);
        return pool;
    }

    private static Thread startDaemon(Runnable work) {
        Thread thread = new Thread(work);
        thread.setDaemon(true);
        EVERY_THREAD.add(thread);
        thread.start();
        return thread;
    }

    private static void awaitQuietly(CountDownLatch latch) {
        try {
            latch.await(5, TimeUnit.SECONDS);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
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
