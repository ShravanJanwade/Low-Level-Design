package eventbus.bus;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.junit.jupiter.api.Assertions.fail;

import eventbus.events.OrderEvent;
import eventbus.events.OrderPlaced;
import eventbus.events.PaymentFailed;
import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Deque;
import java.util.List;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.Executor;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicReference;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Tag;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.Timeout;

@Timeout(10)
@DisplayName("EventBus asynchronous delivery, from part 2, hidden cases")
class AsyncDeliveryHiddenTest {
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
    @DisplayName("rejects a null executor")
    void rejectsNullExecutor() {
        assertThrows(NullPointerException.class, () -> new EventBus(null, RetryPolicy.never()));
    }

    @Test
    @DisplayName("an event published from inside a handler reaches each subscriber after the event being handled")
    void publishFromHandler() {
        EventBus bus = new EventBus(manual, RetryPolicy.never());
        bus.subscribe("audit", OrderEvent.class, event -> heard.add("audit " + event.getClass().getSimpleName()));
        bus.subscribe("payments", OrderPlaced.class, placed -> bus.publish(new PaymentFailed(placed.orderId(), "declined")));

        bus.publish(new OrderPlaced("A-17", 1250));
        manual.runAll();

        assertEquals(List.of("audit OrderPlaced", "audit PaymentFailed"), List.copyOf(heard));
    }

    @Test
    @DisplayName("on a direct executor, every delivery is done before publish returns")
    void directExecutorIsSynchronous() {
        EventBus bus = new EventBus(Runnable::run, RetryPolicy.never());
        bus.subscribe("inventory", OrderPlaced.class, placed -> heard.add(placed.orderId()));

        bus.publish(new OrderPlaced("A-17", 1250));

        assertEquals(List.of("A-17"), List.copyOf(heard));
    }

    @Tag("concurrency")
    @Test
    @DisplayName("a subscriber cancelled while its handler runs receives none of its queued events")
    void cancelDuringDelivery() throws InterruptedException {
        ExecutorService pool = pool(2);
        EventBus bus = new EventBus(pool, RetryPolicy.never());
        CountDownLatch started = new CountDownLatch(1);
        CountDownLatch release = new CountDownLatch(1);
        AtomicReference<Subscription> inventory = new AtomicReference<>();
        inventory.set(bus.subscribe("inventory", OrderPlaced.class, placed -> {
            heard.add(placed.orderId());
            if (placed.orderId().equals("A-1")) {
                started.countDown();
                awaitQuietly(release);
            }
        }));
        try {
            bus.publish(new OrderPlaced("A-1", 1));
            assertTrue(started.await(5, TimeUnit.SECONDS), "the first delivery should start");
            bus.publish(new OrderPlaced("A-2", 2));
            bus.publish(new OrderPlaced("A-3", 3));

            inventory.get().cancel();
        } finally {
            release.countDown();
        }

        pool.shutdown();
        assertTrue(pool.awaitTermination(5, TimeUnit.SECONDS), "the lane should drain and stop");
        assertEquals(List.of("A-1"), List.copyOf(heard), "events queued before the cancel must be dropped");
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

    private static void awaitQuietly(CountDownLatch latch) {
        try {
            latch.await(5, TimeUnit.SECONDS);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    }

    /** An executor the test drives: execute only queues a task, and runAll runs the newest task first. */
    private static final class NewestFirstExecutor implements Executor {
        private final Deque<Runnable> tasks = new ArrayDeque<>();

        @Override
        public synchronized void execute(Runnable task) {
            tasks.push(task);
        }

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
