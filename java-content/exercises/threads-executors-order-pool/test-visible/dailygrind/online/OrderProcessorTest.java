package dailygrind.online;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.junit.jupiter.api.Assertions.fail;

import java.lang.reflect.Field;
import java.lang.reflect.Modifier;
import java.util.ArrayList;
import java.util.List;
import java.util.Queue;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ConcurrentLinkedQueue;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.concurrent.atomic.AtomicReference;
import java.util.function.BooleanSupplier;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Tag;
import org.junit.jupiter.api.Test;

@DisplayName("OrderProcessor")
class OrderProcessorTest {
    /** The till thread of the previous repeated run, so a stuck one fails fast instead of piling up. */
    private static Thread previousTill;

    private final List<OrderProcessor> processors = new ArrayList<>();

    @Test
    @DisplayName("returns one ticket per order, in the order given")
    void ticketsInOrder() throws InterruptedException {
        OrderProcessor processor = track(new OrderProcessor(new MenuKitchen(), 2));
        try {
            List<String> tickets =
                    processor.processAll(
                            List.of(new Order(1, "latte"), new Order(2, "tea"), new Order(3, "mocha")));

            assertEquals(List.of("#1 latte", "#2 tea", "#3 mocha"), tickets);
        } finally {
            processor.shutdown();
        }
    }

    @Test
    @DisplayName("an order that fails comes back as a failure, and the other orders still arrive")
    void failedOrderIsReported() throws InterruptedException {
        OrderProcessor processor = track(new OrderProcessor(new MenuKitchen(), 2));
        try {
            List<String> tickets =
                    processor.processAll(
                            List.of(
                                    new Order(1, "latte"),
                                    new Order(2, "unicorn frappe"),
                                    new Order(3, "tea")));

            assertEquals(
                    List.of("#1 latte", "#2 failed: No recipe for unicorn frappe", "#3 tea"),
                    tickets);
        } finally {
            processor.shutdown();
        }
    }

    @Test
    @DisplayName("the same two barista threads serve every batch")
    void sameTeamEveryBatch() throws InterruptedException {
        RecordingKitchen kitchen = new RecordingKitchen();
        OrderProcessor processor = track(new OrderProcessor(kitchen, 2));
        try {
            processor.processAll(orders(4));
            processor.processAll(orders(4));
        } finally {
            processor.shutdown();
        }

        int threads = kitchen.threads.size();
        assertTrue(
                threads <= 2,
                threads + " threads prepared two batches; two baristas means two threads, started once");
    }

    @Tag("concurrency")
    @Test
    @DisplayName("two baristas prepare four orders two at a time, on two threads")
    void twoAtATime() throws InterruptedException {
        if (previousTill != null && previousTill.isAlive()) {
            fail("processAll() from an earlier run never returned; does every order finish, and does"
                    + " shutdown() stop the pool?");
        }
        GatedKitchen kitchen = new GatedKitchen();
        OrderProcessor processor = track(new OrderProcessor(kitchen, 2));
        AtomicReference<List<String>> tickets = new AtomicReference<>();
        Queue<String> problems = new ConcurrentLinkedQueue<>();
        Thread till = startDaemon(() -> tickets.set(processor.processAll(orders(4))), problems);
        previousTill = till;
        try {
            waitUntil(() -> kitchen.inProgress.get() >= 2, "two orders should be in progress at once");
        } finally {
            kitchen.gate.countDown();
            till.join(5_000);
            till.interrupt();
        }
        processor.shutdown();

        assertFalse(till.isAlive(), "processAll never returned");
        assertEquals(List.of(), List.copyOf(problems));
        assertEquals(List.of("#1 latte", "#2 latte", "#3 latte", "#4 latte"), tickets.get());
        assertEquals(
                2,
                kitchen.threads.size(),
                kitchen.threads.size() + " threads prepared four orders; a pool of two baristas uses two");
        assertEquals(2, kitchen.mostAtOnce.get(), "two baristas means at most two orders at once");
    }

    /** Stops every pool a test created, even when the test failed or shutdown() is unfinished. */
    @AfterEach
    void stopEveryPool() throws Exception {
        for (OrderProcessor processor : processors) {
            for (Field field : OrderProcessor.class.getDeclaredFields()) {
                boolean isPool = ExecutorService.class.isAssignableFrom(field.getType());
                if (isPool && !Modifier.isStatic(field.getModifiers())) {
                    field.setAccessible(true);
                    ExecutorService pool = (ExecutorService) field.get(processor);
                    if (pool != null) {
                        pool.shutdownNow();
                        pool.awaitTermination(1, TimeUnit.SECONDS);
                    }
                }
            }
        }
    }

    private OrderProcessor track(OrderProcessor processor) {
        processors.add(processor);
        return processor;
    }

    static List<Order> orders(int count) {
        List<Order> orders = new ArrayList<>();
        for (int number = 1; number <= count; number++) {
            orders.add(new Order(number, "latte"));
        }
        return orders;
    }

    /** Notes which threads prepare orders. */
    static final class RecordingKitchen implements Kitchen {
        final Set<Thread> threads = ConcurrentHashMap.newKeySet();

        @Override
        public String prepare(Order order) {
            threads.add(Thread.currentThread());
            return "#" + order.number() + " " + order.drink();
        }
    }

    /** Holds every order at a gate until the test opens it, counting how many wait at once. */
    static final class GatedKitchen implements Kitchen {
        final CountDownLatch gate = new CountDownLatch(1);
        final AtomicInteger inProgress = new AtomicInteger();
        final AtomicInteger mostAtOnce = new AtomicInteger();
        final Set<Thread> threads = ConcurrentHashMap.newKeySet();

        @Override
        public String prepare(Order order) {
            threads.add(Thread.currentThread());
            mostAtOnce.accumulateAndGet(inProgress.incrementAndGet(), Math::max);
            try {
                if (!gate.await(5, TimeUnit.SECONDS)) {
                    throw new IllegalStateException("the test never opened the gate");
                }
                return "#" + order.number() + " " + order.drink();
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
                throw new IllegalStateException("interrupted at the gate", e);
            } finally {
                inProgress.decrementAndGet();
            }
        }
    }

    /** Work for a helper thread, which may throw; anything it throws is recorded as a problem. */
    interface Work {
        void run() throws Exception;
    }

    static Thread startDaemon(Work work, Queue<String> problems) {
        Thread thread =
                new Thread(
                        () -> {
                            try {
                                work.run();
                            } catch (Exception e) {
                                problems.add(e.toString());
                            }
                        });
        thread.setDaemon(true);
        thread.start();
        return thread;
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
}
