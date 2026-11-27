package dailygrind.online;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.lang.reflect.Field;
import java.lang.reflect.Modifier;
import java.util.ArrayList;
import java.util.List;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.RejectedExecutionException;
import java.util.concurrent.TimeUnit;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Tag;
import org.junit.jupiter.api.Test;

@DisplayName("OrderProcessor, hidden cases")
class OrderProcessorHiddenTest {
    private final List<OrderProcessor> processors = new ArrayList<>();

    @Test
    @DisplayName("rejects a team of fewer than one barista")
    void needsABarista() {
        assertThrows(IllegalArgumentException.class, () -> track(new OrderProcessor(new MenuKitchen(), 0)));
    }

    @Test
    @DisplayName("after shutdown(), a new batch is rejected")
    void rejectsAfterShutdown() throws InterruptedException {
        OrderProcessor processor = track(new OrderProcessor(new MenuKitchen(), 1));

        processor.shutdown();

        assertThrows(
                RejectedExecutionException.class,
                () -> processor.processAll(List.of(new Order(1, "tea"))));
    }

    @Test
    @DisplayName("shutdown() lets the barista threads finish and end")
    void shutdownEndsThreads() throws InterruptedException {
        Set<Thread> threads = ConcurrentHashMap.newKeySet();
        OrderProcessor processor =
                track(
                        new OrderProcessor(
                                order -> {
                                    threads.add(Thread.currentThread());
                                    return "#" + order.number() + " " + order.drink();
                                },
                                2));
        processor.processAll(orders(3));

        processor.shutdown();

        for (Thread barista : threads) {
            barista.join(5_000);
            assertFalse(barista.isAlive(), "a barista thread is still running after shutdown()");
        }
    }

    @Tag("concurrency")
    @Test
    @DisplayName("tickets come back in order even when the first order finishes last")
    void orderKeptWhenFinishingOutOfOrder() throws InterruptedException {
        CountDownLatch secondReady = new CountDownLatch(1);
        Kitchen kitchen =
                order -> {
                    if (order.number() == 1) {
                        awaitOrFail(secondReady);
                    }
                    String ticket = "#" + order.number() + " " + order.drink();
                    if (order.number() == 2) {
                        secondReady.countDown();
                    }
                    return ticket;
                };
        OrderProcessor processor = track(new OrderProcessor(kitchen, 2));
        List<String> tickets;
        try {
            tickets = processor.processAll(orders(3));
        } finally {
            processor.shutdown();
        }

        assertEquals(List.of("#1 latte", "#2 latte", "#3 latte"), tickets);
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

    private static void awaitOrFail(CountDownLatch latch) {
        try {
            if (!latch.await(5, TimeUnit.SECONDS)) {
                throw new IllegalStateException("order #2 never ran while order #1 waited");
            }
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new IllegalStateException("interrupted", e);
        }
    }

    private static List<Order> orders(int count) {
        List<Order> orders = new ArrayList<>();
        for (int number = 1; number <= count; number++) {
            orders.add(new Order(number, "latte"));
        }
        return orders;
    }
}
