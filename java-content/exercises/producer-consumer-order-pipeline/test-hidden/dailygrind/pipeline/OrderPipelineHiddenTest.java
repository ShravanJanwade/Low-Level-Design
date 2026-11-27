package dailygrind.pipeline;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.junit.jupiter.api.Assertions.fail;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Queue;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ConcurrentLinkedQueue;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import java.util.function.BooleanSupplier;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Tag;
import org.junit.jupiter.api.Test;

@DisplayName("OrderPipeline, hidden cases")
class OrderPipelineHiddenTest {
    private static final OrderHandler IGNORE = order -> {};

    @Test
    @DisplayName("rejects a capacity or a worker count below one")
    void rejectsBadSizes() {
        assertThrows(IllegalArgumentException.class, () -> OrderPipeline.start(0, 1, IGNORE));
        assertThrows(IllegalArgumentException.class, () -> OrderPipeline.start(1, 0, IGNORE));
    }

    @Test
    @DisplayName("turns new orders away once it is shut down")
    void rejectsAfterShutdown() throws InterruptedException {
        OrderPipeline pipeline = OrderPipeline.start(2, 1, IGNORE);
        shutdownWithin(pipeline);

        assertThrows(IllegalStateException.class, () -> pipeline.submit(new Order(1, "tea")));
    }

    @Test
    @DisplayName("trySubmit hands an order over at once when there is room")
    void trySubmitWhenRoom() throws InterruptedException {
        Map<Integer, Integer> made = new ConcurrentHashMap<>();
        OrderPipeline pipeline =
                OrderPipeline.start(2, 1, order -> made.merge(order.number(), 1, Integer::sum));
        boolean accepted;
        try {
            accepted = pipeline.trySubmit(new Order(7, "chai"), 0, TimeUnit.MILLISECONDS);
            waitUntil(() -> made.containsKey(7), "the worker should make the accepted order");
        } finally {
            shutdownWithin(pipeline);
        }

        assertTrue(accepted);
    }

    @Tag("concurrency")
    @Test
    @DisplayName("four tills and three workers: four hundred orders, each made exactly once")
    void manyTillsManyWorkers() throws InterruptedException {
        Map<Integer, Integer> made = new ConcurrentHashMap<>();
        OrderPipeline pipeline =
                OrderPipeline.start(8, 3, order -> made.merge(order.number(), 1, Integer::sum));
        Queue<String> problems = new ConcurrentLinkedQueue<>();
        CountDownLatch start = new CountDownLatch(1);
        List<Thread> tills = new ArrayList<>();
        for (int till = 0; till < 4; till++) {
            int first = till * 100 + 1;
            tills.add(
                    startDaemon(
                            () -> {
                                start.await();
                                for (int number = first; number < first + 100; number++) {
                                    pipeline.submit(new Order(number, "latte"));
                                }
                            },
                            problems));
        }

        start.countDown();
        joinAll(tills);
        shutdownWithin(pipeline);

        assertEquals(List.of(), List.copyOf(problems));
        assertEquals(400, made.size(), "every order submitted before shutdown() should be made");
        assertTrue(made.values().stream().allMatch(times -> times == 1), "no order should be made twice");
    }

    /** Work for a helper thread, which may throw; anything it throws is recorded as a problem. */
    private interface Work {
        void run() throws Exception;
    }

    private static Thread startDaemon(Work work, Queue<String> problems) {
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

    private static void shutdownWithin(OrderPipeline pipeline) throws InterruptedException {
        Queue<String> problems = new ConcurrentLinkedQueue<>();
        Thread closer = startDaemon(pipeline::shutdown, problems);
        closer.join(5_000);
        assertFalse(closer.isAlive(), "shutdown() did not return; does every worker get a poison pill?");
        assertEquals(List.of(), List.copyOf(problems));
    }

    private static void joinAll(List<Thread> threads) throws InterruptedException {
        long deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(5);
        for (Thread thread : threads) {
            thread.join(Math.max(1, TimeUnit.NANOSECONDS.toMillis(deadline - System.nanoTime())));
            assertFalse(thread.isAlive(), "a till is stuck in submit(); do the workers keep taking orders?");
        }
    }

    private static void waitUntil(BooleanSupplier condition, String message)
            throws InterruptedException {
        long deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(5);
        while (!condition.getAsBoolean()) {
            if (System.nanoTime() > deadline) {
                fail(message);
            }
            Thread.sleep(1);
        }
    }
}
