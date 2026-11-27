package dailygrind.pipeline;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.junit.jupiter.api.Assertions.fail;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Queue;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ConcurrentLinkedQueue;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.function.BooleanSupplier;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Tag;
import org.junit.jupiter.api.Test;

@DisplayName("OrderPipeline")
class OrderPipelineTest {
    @Test
    @DisplayName("one worker makes every order in the order it was submitted")
    void oneWorkerKeepsOrder() throws InterruptedException {
        Recorder recorder = new Recorder(false);
        OrderPipeline pipeline = OrderPipeline.start(4, 1, recorder::handle);
        try {
            for (int number = 1; number <= 3; number++) {
                pipeline.submit(order(number));
            }
            waitUntil(() -> recorder.count() == 3, "the worker should make all three orders");
        } finally {
            shutdownWithin(pipeline);
        }

        assertEquals(List.of(1, 2, 3), recorder.numbers());
    }

    @Test
    @DisplayName("trySubmit gives up after the timeout when the queue stays full")
    void trySubmitTimesOut() throws InterruptedException {
        Recorder recorder = new Recorder(true);
        OrderPipeline pipeline = OrderPipeline.start(1, 1, recorder::handle);
        boolean accepted;
        try {
            pipeline.submit(order(1));
            recorder.awaitHolding();
            pipeline.submit(order(2));
            accepted = pipeline.trySubmit(order(3), 20, TimeUnit.MILLISECONDS);
        } finally {
            recorder.letGo();
            shutdownWithin(pipeline);
        }

        assertFalse(accepted, "the worker is busy and the one space is taken, so order 3 must be refused");
    }

    @Tag("concurrency")
    @Test
    @DisplayName("submit waits while the queue is full, then goes through when a worker takes an order")
    void submitWaitsWhileFull() throws InterruptedException {
        Recorder recorder = new Recorder(true);
        OrderPipeline pipeline = OrderPipeline.start(2, 1, recorder::handle);
        Queue<String> problems = new ConcurrentLinkedQueue<>();
        AtomicBoolean asking = new AtomicBoolean();
        AtomicBoolean accepted = new AtomicBoolean();
        boolean acceptedWhileFull;
        Thread till = null;
        try {
            pipeline.submit(order(1));
            recorder.awaitHolding();
            pipeline.submit(order(2));
            pipeline.submit(order(3));
            Thread fourth =
                    startDaemon(
                            () -> {
                                asking.set(true);
                                pipeline.submit(order(4));
                                accepted.set(true);
                            },
                            problems);
            till = fourth;
            waitUntil(
                    () -> accepted.get() || (asking.get() && parked(fourth)) || !fourth.isAlive(),
                    "the fourth submit should either return or wait inside submit()");
            acceptedWhileFull = accepted.get();
        } finally {
            recorder.letGo();
        }
        till.join(5_000);
        shutdownWithin(pipeline);

        assertFalse(acceptedWhileFull, "submit() should wait while the worker is busy and the queue is full");
        assertTrue(accepted.get(), "the waiting submit should go through once a space frees up");
        assertEquals(List.of(), List.copyOf(problems));
        assertEquals(List.of(1, 2, 3, 4), recorder.numbers());
    }

    @Tag("concurrency")
    @Test
    @DisplayName("shutdown lets the workers finish every order already submitted, then stops them")
    void shutdownFinishesQueuedOrders() throws InterruptedException {
        Recorder recorder = new Recorder(true);
        OrderPipeline pipeline = OrderPipeline.start(4, 1, recorder::handle);
        Queue<String> problems = new ConcurrentLinkedQueue<>();
        Thread closer = null;
        try {
            pipeline.submit(order(1));
            recorder.awaitHolding();
            for (int number = 2; number <= 5; number++) {
                pipeline.submit(order(number));
            }
            Thread shutdown = startDaemon(pipeline::shutdown, problems);
            closer = shutdown;
            waitUntil(
                    () -> parked(shutdown) || !shutdown.isAlive(),
                    "shutdown() should either return or wait for the workers");
        } finally {
            recorder.letGo();
        }
        closer.join(5_000);

        assertFalse(closer.isAlive(), "shutdown() should return once every worker has stopped");
        assertEquals(List.of(), List.copyOf(problems));
        assertEquals(
                List.of(1, 2, 3, 4, 5),
                recorder.numbers(),
                "every order submitted before shutdown() should still be made");
        for (Thread worker : recorder.threads()) {
            assertFalse(worker.isAlive(), "every worker should have stopped when shutdown() returns");
        }
    }

    static Order order(int number) {
        return new Order(number, "latte");
    }

    /** A handler that records each order and can hold the first one until the test lets it go. */
    static final class Recorder {
        private final List<Order> handled = Collections.synchronizedList(new ArrayList<>());
        private final Set<Thread> threads = ConcurrentHashMap.newKeySet();
        private final CountDownLatch holding = new CountDownLatch(1);
        private final CountDownLatch release;

        Recorder(boolean holdFirst) {
            this.release = new CountDownLatch(holdFirst ? 1 : 0);
        }

        void handle(Order order) {
            handled.add(order);
            threads.add(Thread.currentThread());
            holding.countDown();
            try {
                release.await(5, TimeUnit.SECONDS);
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
            }
        }

        void awaitHolding() throws InterruptedException {
            if (!holding.await(5, TimeUnit.SECONDS)) {
                fail("no worker picked up the first order");
            }
        }

        void letGo() {
            release.countDown();
        }

        int count() {
            return handled.size();
        }

        List<Integer> numbers() {
            synchronized (handled) {
                return handled.stream().map(Order::number).toList();
            }
        }

        Set<Thread> threads() {
            return Set.copyOf(threads);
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

    static void shutdownWithin(OrderPipeline pipeline) throws InterruptedException {
        Queue<String> problems = new ConcurrentLinkedQueue<>();
        Thread closer = startDaemon(pipeline::shutdown, problems);
        closer.join(5_000);
        assertFalse(closer.isAlive(), "shutdown() did not return; does every worker get a poison pill?");
        assertEquals(List.of(), List.copyOf(problems));
    }

    static boolean parked(Thread thread) {
        Thread.State state = thread.getState();
        return state == Thread.State.WAITING || state == Thread.State.TIMED_WAITING;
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
